"""Tests for short_bot.py and backtest.py. Run them with: pytest"""
import random
from dataclasses import replace

import pandas as pd
import pytest

import backtest as bt
from short_bot import HOUR, Bar, Bot, Config, Signals

FREE = Config(trend_ema=3, breakdown=2, atr_period=2, stop_atr=2.0, taker_fee=0, slippage=0)
COSTS = replace(FREE, taker_fee=0.001, slippage=0.01)
FLAT = [(100, 101, 99, 100)] * 4
SIGNAL = (100, 100, 95, 96)              # closes below the average and below the last two lows


def bars(rows, first=0):
    return [Bar((first + i) * HOUR, *map(float, row)) for i, row in enumerate(rows)]


def feed(cfg, rows, funding=None, cash=1000.0):
    bot = Bot(cfg, cash)
    for bar in bars(rows):
        bot.on_bar(bar, (funding or {}).get(bar.t // HOUR, 0.0))
    return bot


REAL = {name: bt.load_bars(file) for name, file in bt.SOURCES.items()}
FUNDING = bt.load_funding()


# ---------------------------------------------------------------- when it trades
def test_signal_opens_a_short_at_the_next_open_not_before():
    assert feed(FREE, FLAT + [SIGNAL]).position is None
    bot = feed(FREE, FLAT + [SIGNAL, (90, 91, 89, 90)])
    assert bot.position.entry == 90 and bot.position.entry_t == 5 * HOUR


def test_no_short_above_the_average_or_without_a_new_low():
    rising = [(100 + i, 101 + i, 99 + i, 100 + i) for i in range(12)]
    assert not feed(FREE, rising).trades and feed(FREE, rising).position is None
    assert feed(FREE, FLAT * 5).position is None


def test_a_new_low_above_the_long_average_is_not_a_signal():
    signals = Signals(Config(trend_ema=20, breakdown=2, atr_period=2))
    calm = [(100, 100, 100, 100)] * 20 + [(100, 150, 150, 150)] * 3
    for bar in bars(calm):
        signals.update(bar)
    assert signals.update(bars([(150, 150, 140, 140)], 23)[0]) is False and signals.ema < 140      # still in an uptrend
    assert signals.update(bars([(140, 140, 90, 90)], 24)[0]) is True                               # now below the average


def test_indicators_match_pandas():
    rows, price, rng = [], 100.0, random.Random(5)
    for _ in range(400):
        close = price * (1 + rng.gauss(0, 0.01))
        rows.append((price, max(price, close) * 1.002, min(price, close) * 0.998, close))
        price = close
    cfg = Config(trend_ema=50, breakdown=20, atr_period=14)
    signals, frame = Signals(cfg), pd.DataFrame(rows, columns=["open", "high", "low", "close"])
    fired = [signals.update(b) for b in bars(rows)]

    def smooth(x, n, alpha):                              # starts as the mean of the first n values
        return pd.concat([pd.Series([x[:n].mean()], index=[n - 1]), x[n:]]).ewm(alpha=alpha, adjust=False).mean()

    previous = frame.close.shift(1).fillna(frame.close)
    true_range = pd.concat([frame.high, previous], axis=1).max(axis=1) - pd.concat([frame.low, previous], axis=1).min(axis=1)
    ema, atr = smooth(frame.close, 50, 2 / 51), smooth(true_range, 14, 1 / 14)
    assert signals.ema == pytest.approx(ema.iloc[-1]) and signals.atr == pytest.approx(atr.iloc[-1])
    expected = (frame.close < ema.reindex(frame.index)) & (frame.close < frame.low.shift(1).rolling(20).min())
    assert fired == expected.tolist() and any(fired)


@pytest.mark.parametrize("name", REAL)
def test_later_prices_never_change_earlier_trades(name):
    cut = bt.ms("2026-12-10T00:00Z")
    whole = bt.run(Bot(), REAL[name], FUNDING)
    early = Bot()
    for bar in REAL[name]:
        if bar.t < bt.ms(bt.START):
            early.warm_up(bar)
        elif bar.t < cut:
            early.on_bar(bar, FUNDING.get(bar.t, 0.0))
    assert early.trades == [t for t in whole.trades if t.exit_t < cut] and len(early.trades) == 4


# ---------------------------------------------------------------- money
def test_profit_fees_and_slippage_by_hand():
    bot = feed(COSTS, FLAT + [SIGNAL, (90, 90, 88, 88)])
    qty, entry = bot.position.qty, 90 * 0.99
    assert bot.position.entry == pytest.approx(entry)
    bot.finish(bars([(90, 90, 80, 80)], 6)[0])
    exit_ = 80 * 1.01
    net = qty * (entry - exit_) - 0.001 * qty * (entry + exit_)
    assert bot.trades[0].net == pytest.approx(net) and bot.cash == pytest.approx(1000 + net) and net > 0


def test_a_positive_funding_rate_pays_the_short():
    rows = FLAT + [SIGNAL, (90, 90, 89, 90), (90, 90, 89, 90)]
    got = feed(FREE, rows, {6: 0.001})
    assert got.cash - 1000 == pytest.approx(got.position.qty * 90 * 0.001)
    assert feed(FREE, rows, {5: 0.001}).cash == 1000        # opened at that very moment: nothing yet
    assert feed(FREE, rows, {6: -0.001}).cash < 1000


def test_a_stopped_trade_costs_one_percent_with_costs_included():
    bot = feed(COSTS, FLAT + [SIGNAL, (90, 91, 90, 90.5)])
    first_stop = bot.position.entry + 2.0 * feed(COSTS, FLAT + [SIGNAL]).signals.atr
    assert bot.position.stop <= first_stop
    bot.position.stop = first_stop
    bot.on_bar(bars([(91, 200, 91, 150)], 6)[0])
    assert bot.trades[0].reason == "stop" and bot.trades[0].net == pytest.approx(-10, abs=0.01)
    assert bot.trades[0].r == pytest.approx(-1)


def test_a_jump_over_the_stop_fills_at_the_worse_price():
    rows = FLAT + [SIGNAL, (90, 91, 89, 90)]
    stop = feed(FREE, rows).position.stop
    normal, jump = feed(FREE, rows + [(90, 120, 90, 110)]), feed(FREE, rows + [(115, 120, 110, 112)])
    assert normal.trades[0].exit == pytest.approx(stop) and jump.trades[0].exit == 115


def test_the_stop_follows_the_price_down_and_never_goes_up():
    bot, stops = feed(FREE, FLAT + [SIGNAL, (90, 90, 89, 89)]), []
    for i, low in enumerate([86, 82, 78, 77, 77, 77]):
        bot.on_bar(bars([(low + 1, low + 2, low, low + 1)], 6 + i)[0])
        stops.append(bot.position.stop)
    assert stops == sorted(stops, reverse=True) and stops[-1] < stops[0]


def test_orders_below_the_minimum_are_skipped():
    rows = FLAT + [SIGNAL, (90, 91, 90, 90)]
    assert feed(replace(FREE, stop_atr=50), rows).position is None      # a stop this wide leaves about $6 to sell
    assert feed(replace(FREE, stop_atr=50, min_order=0), rows).position is not None


def test_position_never_exceeds_the_exposure_limit():
    bot = feed(replace(FREE, max_exposure=0.05), FLAT + [SIGNAL, (90, 91, 90, 90)])
    assert bot.position.qty * 90 == pytest.approx(50, rel=1e-3)


def test_liquidation_at_ten_times_leverage():
    bot = feed(replace(FREE, risk_per_trade=0.1, max_exposure=10, stop_atr=50, max_drawdown=1), FLAT + [SIGNAL, (90, 90, 89, 90)])
    bot.position.qty, bot.position.stop = 1000 * 10 / 90, 500.0
    price = bot.liquidation_price()
    assert price / 90 - 1 == pytest.approx(0.0476, abs=0.0001)          # 10x: a rise of 4.8% is enough
    assert bot.equity(price) == pytest.approx(0.05 * bot.position.qty * price)
    bot.on_bar(bars([(90, 95, 90, 95)], 6)[0])
    assert bot.trades[0].reason == "liquidated" and bot.cash == pytest.approx(1000 - 790, abs=2)


def test_the_account_never_goes_below_zero():
    bot = feed(replace(FREE, max_drawdown=1), FLAT + [SIGNAL, (90, 90, 89, 90)])
    bot.position.qty = 1000 * 10 / 90
    bot.on_bar(bars([(200, 210, 190, 200)], 6)[0])
    assert bot.cash == 0 and bot.trades[0].net == -1000


def test_kill_switch_closes_the_position_and_stops_for_good():
    bot = feed(replace(FREE, max_drawdown=0.02, stop_atr=50, min_order=0), FLAT + [SIGNAL, (90, 90, 89, 90)])
    bot.position.qty = 5.0
    bot.on_bar(bars([(90, 95, 90, 95)], 6)[0])                          # down 25 of 1,000
    assert bot.halted and bot.pending == "close"
    for bar in bars([(95, 95, 94, 95)] + FLAT + [SIGNAL] + FLAT, 7):
        bot.on_bar(bar)
    assert [t.reason for t in bot.trades] == ["kill switch"] and bot.position is None


@pytest.mark.parametrize("name", REAL)
def test_trades_add_up_to_the_account(name):
    for bot in (bt.run(Bot(), REAL[name], FUNDING), bt.run(bt.AllIn(Config(), 10), REAL[name], FUNDING)):
        assert 1000 + sum(t.net for t in bot.trades) == pytest.approx(bot.cash)


# ---------------------------------------------------------------- guard rails
@pytest.mark.parametrize("bad", [{"stop_atr": 0}, {"risk_per_trade": 0.5}, {"risk_per_trade": 0}, {"max_exposure": 11},
                                 {"max_drawdown": 0}, {"trend_ema": 0}])
def test_unsafe_settings_are_refused(bad):
    with pytest.raises(ValueError):
        Config(**bad)


def test_candles_out_of_order_are_refused():
    bot = feed(FREE, FLAT)
    with pytest.raises(ValueError):
        bot.on_bar(bars(FLAT)[0])


# ---------------------------------------------------------------- the numbers in the README
def test_published_results():
    def result(name, bot=None, start=bt.START):
        return round(bt.run(bot or Bot(), REAL[name], FUNDING, start).cash - 1000, 2)

    assert (result("One Trading"), result("Binance")) == (12.40, -2.62)
    assert (result("One Trading", start=bt.LAUNCH), result("Binance", start=bt.LAUNCH)) == (-1.54, -8.13)
    assert round(bt.short_and_hold(REAL["One Trading"], FUNDING, Config())) == 233
    assert [round(result(n, bt.AllIn(Config(), 10))) for n in REAL] == [-327, -952]


def test_coin_flip_bots_change_only_the_entry():
    never = bt.coin_flips(REAL["Binance"], FUNDING, Config(), tries=2, chance=0.0)
    some = bt.coin_flips(REAL["Binance"], FUNDING, Config(), tries=20)
    assert never == [0, 0] and len(set(some)) > 10
