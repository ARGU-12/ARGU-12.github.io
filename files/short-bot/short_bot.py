"""
Short-only BTC bot: the trading logic
=====================================
This file only decides and keeps the simulated account. It never connects to an
exchange and never places a real order.

The rules, once per closed hourly candle
1. Trend filter: only look for shorts while BTC is below its long moving average.
2. Entry: the candle closes below the lowest price of the previous N hours.
   The short is opened at the next candle's open.
3. Exit: a stop-loss sits a few ATRs (average hourly ranges) above the entry.
   When the price falls the stop follows it down. It never moves up.
4. Size: a stopped-out trade costs a fixed share of the account, costs included,
   and the position is never bigger than max_exposure times the account.
5. Kill switch: if the account falls max_drawdown below its peak, the bot closes
   the position and stops trading.

The simulated account follows the BTC futures on Revolut X (run by One Trading):
taker fee 0.04%, funding every 4 hours, liquidation when the account is worth
less than 5% of the position, 3% liquidation fee.

Only the Python standard library is needed here.
"""
from __future__ import annotations

from collections import deque
from dataclasses import dataclass
from typing import NamedTuple

HOUR = 3_600_000  # milliseconds


class Bar(NamedTuple):
    """One hourly candle. t is the opening time in Unix milliseconds (UTC)."""
    t: int
    open: float
    high: float
    low: float
    close: float


@dataclass(frozen=True)
class Config:
    # When to short
    trend_ema: int = 1200         # hours (50 days); only short below this moving average
    breakdown: int = 72           # hours (3 days); short a close below the lowest low of this many candles
    atr_period: int = 24          # hours; how the usual hourly range is measured
    # When to get out
    stop_atr: float = 6.0         # stop distance in ATRs, at entry and while trailing
    # How much to risk
    risk_per_trade: float = 0.01  # share of the account lost if the stop is hit
    max_exposure: float = 1.0     # position value / account value (1.0 = no borrowed exposure)
    max_drawdown: float = 0.15    # kill switch, measured from the account's peak
    # What trading costs
    taker_fee: float = 0.0004
    slippage: float = 0.0005      # every fill is this much worse than the quoted price
    liquidation_margin: float = 0.05
    liquidation_fee: float = 0.03
    qty_step: float = 0.00001     # BTC
    min_order: float = 10.0       # USD

    def __post_init__(self):
        if min(self.trend_ema, self.breakdown, self.atr_period) < 1:
            raise ValueError("lookback periods must be at least 1 hour")
        if self.stop_atr <= 0:
            raise ValueError("stop_atr must be positive: this bot never trades without a stop")
        if not 0 < self.risk_per_trade <= 0.1:
            raise ValueError("risk_per_trade must be above 0 and at most 0.1 (10%)")
        if not 0 < self.max_exposure <= 10:
            raise ValueError("max_exposure must be above 0 and at most 10 (the Revolut X limit)")
        if not 0 < self.max_drawdown <= 1:
            raise ValueError("max_drawdown must be above 0 and at most 1")


@dataclass
class Position:
    qty: float
    entry: float
    entry_t: int
    stop: float
    lowest: float
    risk: float           # USD lost if the first stop is hit
    cash_before: float    # the account just before the trade
    fees: float = 0.0
    funding: float = 0.0  # positive = received


class Trade(NamedTuple):
    entry_t: int
    exit_t: int
    qty: float
    entry: float
    exit: float
    fees: float
    funding: float
    net: float            # USD gained or lost by the account, after fees and funding
    r: float              # net result in units of the risk taken
    reason: str           # "stop", "liquidated", "kill switch" or "end of test"


class Signals:
    """Indicators, updated one closed candle at a time, so they cannot see the future."""

    def __init__(self, cfg: Config):
        self.cfg = cfg
        self.n = 0
        self.ema = self.atr = None
        self._ema_seed = self._atr_seed = 0.0
        self._prev_close = None
        self._lows = deque(maxlen=cfg.breakdown)

    def update(self, bar: Bar) -> bool:
        """Take in a closed candle. Returns True when it is a signal to go short."""
        c = self.cfg
        self.n += 1

        if self.n <= c.trend_ema:               # the average starts as a simple mean
            self._ema_seed += bar.close
            if self.n == c.trend_ema:
                self.ema = self._ema_seed / c.trend_ema
        else:
            self.ema += (bar.close - self.ema) * 2 / (c.trend_ema + 1)

        prev = bar.close if self._prev_close is None else self._prev_close
        true_range = max(bar.high, prev) - min(bar.low, prev)
        if self.n <= c.atr_period:
            self._atr_seed += true_range
            if self.n == c.atr_period:
                self.atr = self._atr_seed / c.atr_period
        else:
            self.atr += (true_range - self.atr) / c.atr_period
        self._prev_close = bar.close

        ready = self.ema is not None and self.atr is not None and len(self._lows) == c.breakdown
        signal = ready and bar.close < self.ema and bar.close < min(self._lows)
        self._lows.append(bar.low)              # added last: a candle is never compared with itself
        return signal


class Bot:
    """Holds the account and applies the rules. Feed it closed candles in order with on_bar()."""

    def __init__(self, cfg: Config = Config(), cash: float = 1000.0):
        self.cfg = cfg
        self.signals = Signals(cfg)
        self.cash = cash                 # the open position's profit is not included
        self.peak = cash
        self.position: Position | None = None
        self.pending: str | None = None  # "short" or "close": done at the next candle's open
        self.halted = False
        self.trades: list[Trade] = []
        self.last_t: int | None = None

    # ------------------------------------------------------------ account
    def equity(self, price: float) -> float:
        p = self.position
        return self.cash if p is None else self.cash + p.qty * (p.entry - price)

    def liquidation_price(self) -> float | None:
        p = self.position
        if p is None:
            return None
        return (self.cash + p.qty * p.entry) / (p.qty * (1 + self.cfg.liquidation_margin))

    def loss_per_btc(self, entry: float, stop: float) -> float:
        """What a stop-out costs per BTC sold, with slippage on the stop and both fees."""
        stop_fill = stop * (1 + self.cfg.slippage)
        return (stop_fill - entry) + self.cfg.taker_fee * (entry + stop_fill)

    def size(self, entry: float, stop: float) -> float:
        """BTC to sell so that a stop-out costs risk_per_trade of the account."""
        c = self.cfg
        qty = min(self.cash * c.risk_per_trade / self.loss_per_btc(entry, stop), self.cash * c.max_exposure / entry)
        qty = int(qty / c.qty_step + 1e-9) * c.qty_step
        return qty if qty * entry >= c.min_order else 0.0

    # ------------------------------------------------------------ orders
    def _open_short(self, bar: Bar) -> None:
        c = self.cfg
        entry = bar.open * (1 - c.slippage)  # selling: a worse price is a lower one
        stop = entry + c.stop_atr * self.signals.atr
        qty = self.size(entry, stop)
        if qty == 0:
            return
        fee = qty * entry * c.taker_fee
        self.position = Position(qty, entry, bar.t, stop, lowest=entry, risk=qty * self.loss_per_btc(entry, stop),
                                 cash_before=self.cash, fees=fee)
        self.cash -= fee

    def _close(self, t: int, price: float, reason: str, fee_rate: float | None = None) -> None:
        p = self.position
        fee = p.qty * price * (self.cfg.taker_fee if fee_rate is None else fee_rate)
        gross = p.qty * (p.entry - price)
        # Negative balance protection: the account cannot go below zero.
        fee = min(fee, max(0.0, self.cash + gross))
        self.cash = max(0.0, self.cash + gross - fee)
        net = self.cash - p.cash_before
        self.trades.append(Trade(p.entry_t, t, p.qty, p.entry, price, p.fees + fee, p.funding, net, net / p.risk, reason))
        self.position = None

    # ------------------------------------------------------------ one candle
    def _check_order(self, bar: Bar) -> None:
        if self.last_t is not None and bar.t <= self.last_t:
            raise ValueError("candles must arrive in time order, each one once")
        self.last_t = bar.t

    def warm_up(self, bar: Bar) -> None:
        """Show the bot an old candle: the indicators learn from it, nothing is traded."""
        self._check_order(bar)
        self.signals.update(bar)

    def on_bar(self, bar: Bar, funding_rate: float = 0.0) -> None:
        """Process one closed candle.

        funding_rate is the rate settled at the candle's opening time (0 if none).
        A positive rate is paid by longs to shorts, so this bot receives it.
        """
        self._check_order(bar)
        c = self.cfg

        # 1. Funding goes to whoever held a position before this candle opened.
        if self.position and funding_rate:
            amount = self.position.qty * bar.open * funding_rate
            self.cash += amount
            self.position.funding += amount

        # 2. Orders decided at the previous close are filled at this open.
        if self.pending == "close" and self.position:
            self._close(bar.t, bar.open * (1 + c.slippage), "kill switch")
        elif self.pending == "short" and not self.position:
            self._open_short(bar)
        self.pending = None

        # 3. During the candle: whichever is nearer, the stop or the liquidation price.
        #    A price that jumps past both at the open counts as a liquidation.
        p = self.position
        if p:
            liquidation = self.liquidation_price()
            if bar.high >= p.stop and max(bar.open, p.stop) < liquidation:
                self._close(bar.t, max(bar.open, p.stop) * (1 + c.slippage), "stop")
            elif bar.high >= liquidation:
                self._close(bar.t, max(bar.open, liquidation), "liquidated", c.liquidation_fee)

        # 4. At the close: move the stop, look for a signal, check the kill switch.
        signal = self.signals.update(bar)
        if self.position:
            p = self.position
            p.lowest = min(p.lowest, bar.low)
            p.stop = min(p.stop, p.lowest + c.stop_atr * self.signals.atr)
        equity = self.equity(bar.close)
        self.peak = max(self.peak, equity)
        if equity <= self.peak * (1 - c.max_drawdown):
            self.halted = True
        if self.halted:
            self.pending = "close" if self.position else None
        elif signal and not self.position:
            self.pending = "short"

    def finish(self, bar: Bar) -> None:
        """Close whatever is still open at the last candle's close (end of a backtest)."""
        if self.position:
            self._close(bar.t + HOUR, bar.close * (1 + self.cfg.slippage), "end of test")
        self.pending = None
