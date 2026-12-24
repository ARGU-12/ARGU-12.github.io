"""
Would the short bot have earned anything in the BTC crash of December 2026?
===========================================================================
Runs the bot from 24 November to 24 December 2026 on two sets of real prices: the
BTC futures of One Trading (the exchange behind Revolut X futures) and of Binance.

    python backtest.py
"""
import copy
import random
from dataclasses import replace
from pathlib import Path

import pandas as pd

from short_bot import Bar, Bot, Config, Signals

HERE = Path(__file__).parent
START, END = "2026-11-24T00:00Z", "2026-12-24T00:00Z"
LAUNCH = "2026-12-09T00:00Z"          # the first day of futures on Revolut X
SOURCES = {"One Trading": "btc_futures_1h.csv", "Binance": "btc_binance_1h.csv"}


def ms(text: str) -> int:
    return int(pd.Timestamp(text).timestamp() * 1000)


def load_bars(name: str) -> list[Bar]:
    frame = pd.read_csv(HERE / name)
    return [Bar(ms(t), o, h, l, c) for t, o, h, l, c in frame.itertuples(index=False)]


def load_funding() -> dict[int, float]:
    frame = pd.read_csv(HERE / "btc_funding_4h.csv")
    return {ms(t): rate for t, rate in frame.itertuples(index=False)}


def run(bot: Bot, bars: list[Bar], funding: dict[int, float], start: str = START, end: str = END) -> Bot:
    """Older candles only warm up the indicators. Trading starts at `start`."""
    first, stop, last = ms(start), ms(end), None
    for bar in bars:
        if bar.t < first:
            bot.warm_up(bar)
        elif bar.t < stop:
            bot.on_bar(bar, funding.get(bar.t, 0.0))
            last = bar
    bot.finish(last)
    return bot


def short_and_hold(bars: list[Bar], funding: dict[int, float], cfg: Config, money: float = 1000.0) -> float:
    """Profit of one short of the full amount, opened on the first day and closed on the last."""
    month = [b for b in bars if ms(START) <= b.t < ms(END)]
    entry, exit_ = month[0].open * (1 - cfg.slippage), month[-1].close * (1 + cfg.slippage)
    qty = money / entry
    received = sum(qty * b.open * funding.get(b.t, 0.0) for b in month[1:])
    return qty * (entry - exit_) - qty * (entry + exit_) * cfg.taker_fee + received


class CoinFlip(Signals):
    """Goes short at random moments. Everything else (stops, size, costs) stays the same."""

    def __init__(self, signals: Signals, chance: float, seed: int):
        self.__dict__.update(copy.copy(signals).__dict__)
        self._lows = copy.copy(signals._lows)
        self.chance, self.random = chance, random.Random(seed)

    def update(self, bar: Bar) -> bool:
        super().update(bar)
        return self.random.random() < self.chance


def coin_flips(bars: list[Bar], funding: dict[int, float], cfg: Config, tries: int = 1000, chance: float = 0.012) -> list[float]:
    """Results of many coin-flip bots. The chance gives about as many trades as the real bot made."""
    warm = Signals(cfg)
    for bar in bars:
        if bar.t < ms(START):
            warm.update(bar)
    month, results = [b for b in bars if ms(START) <= b.t < ms(END)], []
    for seed in range(tries):
        bot = Bot(cfg)
        bot.signals = CoinFlip(warm, chance, seed)
        results.append(run(bot, month, funding).cash - 1000)
    return results


class AllIn(Bot):
    """Every trade uses the whole account times the leverage, and there is no kill switch."""

    def __init__(self, cfg: Config, leverage: float):
        super().__init__(replace(cfg, max_drawdown=1.0))
        self.leverage = leverage

    def size(self, entry: float, stop: float) -> float:
        return self.cash * self.leverage / entry if self.cash * self.leverage >= self.cfg.min_order else 0.0


def main() -> None:
    cfg, funding = Config(), load_funding()
    for name, file in SOURCES.items():
        bars = load_bars(file)
        bot = run(Bot(cfg), bars, funding)
        result = bot.cash - 1000
        print(f"\n=== {name} prices: $1,000 becomes ${bot.cash:,.2f} ({result:+.2f}) ===")
        for t in bot.trades:
            opened, closed = (pd.Timestamp(x, unit="ms").strftime("%d %b %H:%M") for x in (t.entry_t, t.exit_t))
            print(f"  short {opened} at {t.entry:>9,.0f}, closed {closed} at {t.exit:>9,.0f} ({t.reason}): {t.net:+7.2f}")
        flips = coin_flips(bars, funding, cfg)
        print(f"  Shorting everything on day one and waiting:  {short_and_hold(bars, funding, cfg):+.0f}")
        print(f"  Bots that short at random moments:           {sum(f > result for f in flips) / len(flips):.0%} did better than this one")
        print(f"  Starting on 9 December, the first real day:  {run(Bot(cfg), bars, funding, LAUNCH).cash - 1000:+.2f}")
        for risk in (0.05, 0.10):
            b = run(Bot(replace(cfg, risk_per_trade=risk, max_exposure=10)), bars, funding)
            print(f"  Risking {risk:.0%} per trade instead of 1%:       {b.cash - 1000:+8.0f}{'  (kill switch)' if b.halted else ''}")
        print(f"  All the money in at 10x leverage:            {run(AllIn(cfg, 10), bars, funding).cash - 1000:+8.0f}")


if __name__ == "__main__":
    main()
