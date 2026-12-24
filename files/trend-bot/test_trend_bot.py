"""Tests for trend_bot.py. Run them with: pytest"""
import json
import threading
import time
from http.server import BaseHTTPRequestHandler, HTTPServer

import numpy as np
import pandas as pd
import pytest

import trend_bot as tb

DATA = tb.load()
VOTES = tb.votes(DATA)
DAY = 86_400_000


def frame(opens, closes=None, start="2024-01-01"):
    opens = np.asarray(opens, dtype=float)
    closes = np.append(opens[1:], opens[-1]) if closes is None else np.asarray(closes, dtype=float)
    return pd.DataFrame({"open": opens, "high": np.maximum(opens, closes), "low": np.minimum(opens, closes), "close": closes},
                        index=pd.date_range(start, periods=len(opens), name="date"))


def target(values, start="2024-01-01"):
    return pd.Series(values, dtype=float, index=pd.date_range(start, periods=len(values), name="date"))


# ---------------------------------------------------------------- the votes
def test_all_checks_say_yes_in_a_steady_rise_and_no_in_a_steady_fall():
    assert tb.votes(frame(100 * 1.01 ** np.arange(300))).iloc[-1] == 1.0
    assert tb.votes(frame(100 * 0.99 ** np.arange(300))).iloc[-1] == 0.0


def votes_by_hand(c, h, l, i):
    """The 19 checks again in plain Python, written separately from the bot."""
    avg = lambda n: sum(c[i - n + 1:i + 1]) / n
    yes = [c[i] > avg(n) for n in (10, 20, 50, 100, 150, 200)]
    yes += [c[i] > c[i - n] for n in (7, 14, 28, 60, 90, 180)]
    yes += [avg(10) > avg(50), avg(20) > avg(100), avg(50) > avg(200)]
    for n in (20, 40, 55, 100):
        answer = False
        for j in range(i, n - 1, -1):                 # walk back to the most recent breakout
            if c[j] > max(h[j - n:j]):
                answer = True
                break
            if c[j] < min(l[j - n // 2:j]):
                break
        yes.append(answer)
    assert len(yes) == 19
    return sum(yes) / 19


def test_votes_match_a_separate_calculation():
    c, h, l = (DATA[k].tolist() for k in ("close", "high", "low"))
    for i in np.random.default_rng(3).integers(250, len(DATA), 150):
        assert VOTES.iloc[i] == pytest.approx(votes_by_hand(c, h, l, int(i)))


@pytest.mark.parametrize("cut", [260, 900, 1777, 2600, 3300])
def test_votes_never_change_when_later_prices_arrive(cut):
    pd.testing.assert_series_equal(tb.votes(DATA.iloc[:cut]), VOTES.iloc[:cut])


# ---------------------------------------------------------------- the account
def test_a_close_decides_and_the_next_open_trades():
    account = tb.simulate(frame([100, 110, 120, 130]), target([0, 1, 1, 1]))
    assert [(t.day.day, t.side) for t in account.trades] == [(3, "buy")]
    assert account.trades[0].price == pytest.approx(120 * 1.0005)


def test_accounting_by_hand():
    # Half in BTC at 100, then BTC doubles and everything is sold.
    account = tb.simulate(frame([100, 100, 200], [100, 200, 200]), target([0.5, 0, 0]), money=1000)
    btc = 500 * (1 - 0.0009) / (100 * 1.0005)
    assert account.trades[0].btc == pytest.approx(btc)
    assert account.value.tolist() == pytest.approx([1000, 500 + btc * 200, 500 + btc * 200 * 0.9995 * 0.9991])
    assert account.btc == 0 and account.cash == pytest.approx(account.value.iloc[-1])


def test_small_gaps_are_left_alone_and_larger_ones_are_traded():
    # 50% in BTC. +30% moves the share to about 57%, +60% to about 62%.
    assert len(tb.simulate(frame([100, 100, 130, 130]), target([0.5] * 4)).trades) == 1
    trades = tb.simulate(frame([100, 100, 160, 160]), target([0.5] * 4)).trades
    assert [t.side for t in trades] == ["buy", "sell"]
    assert trades[1].share == pytest.approx(0.5, abs=0.001)


def test_a_zero_target_sells_everything_even_a_small_rest():
    account = tb.simulate(frame([100, 100, 40, 40]), target([0.15, 0, 0, 0]))
    assert account.btc == 0 and account.trades[-1].side == "sell"


def test_never_borrows_never_shorts_and_every_cent_is_accounted_for():
    account = tb.simulate(DATA, VOTES, "2018-03-05")
    cash, btc = 1000.0, 0.0
    for t in account.trades:
        if t.side == "buy":
            cash, btc = cash - t.btc * t.price - t.fee, btc + t.btc
        else:
            cash, btc = cash + t.btc * t.price - t.fee, btc - t.btc
        assert cash > -1e-6 and btc > -1e-9 and t.fee > 0 and t.btc > 0
    assert (cash, btc) == (pytest.approx(account.cash), pytest.approx(account.btc))
    assert account.value.iloc[-1] == pytest.approx(cash + btc * DATA["close"].iloc[-1])


def test_costs_make_the_result_worse():
    free = tb.simulate(DATA, VOTES, *tb.TEST, fee=0, slippage=0).value.iloc[-1]
    normal = tb.simulate(DATA, VOTES, *tb.TEST).value.iloc[-1]
    double = tb.simulate(DATA, VOTES, *tb.TEST, fee=2 * tb.FEE, slippage=2 * tb.SLIPPAGE).value.iloc[-1]
    assert free > normal > double


def test_results_do_not_change_when_later_prices_arrive():
    whole = tb.simulate(DATA, VOTES, "2022-01-01").value
    early = DATA.loc[:"2024-06-30"]
    pd.testing.assert_series_equal(tb.simulate(early, tb.votes(early), "2022-01-01").value, whole.loc[:"2024-06-30"])


# ---------------------------------------------------------------- the numbers in the report
def test_measures_by_hand():
    value = pd.Series([900.0, 1200.0, 600.0, 1500.0])
    assert tb.worst_drop(value) == pytest.approx(-0.5)
    assert tb.worst_drop(pd.Series([900.0, 950.0])) == pytest.approx(-0.1)      # a drop below the starting money counts
    assert tb.yearly(pd.Series(np.linspace(1000, 2000, 1461))) == pytest.approx(2 ** 0.25 - 1)
    hold = tb.buy_and_hold(frame([100, 150, 200]))
    assert hold.iloc[-1] == pytest.approx(1000 * 0.9991 / 100.05 * 200)


def test_luck_check_tells_good_timing_from_no_timing():
    days = pd.date_range("2024-01-01", periods=400, name="date")
    price = 100 * np.exp(np.cumsum(np.where(np.arange(400) % 100 < 50, 0.01, -0.01)))       # 50 days up, 50 days down
    prices = pd.DataFrame({k: price for k in ("open", "high", "low", "close")}, index=days)
    perfect = pd.Series((np.arange(1, 401) % 100 < 50).astype(float), index=days)
    assert tb.luck(prices, perfect, days[0], days[-1], tries=200) < 0.1
    assert tb.luck(prices, pd.Series(1.0, index=days), days[0], days[-1], tries=50) == 1.0  # always in: dates don't matter


def test_price_file_is_complete():
    assert (DATA.index.to_series().diff().dropna() == pd.Timedelta(days=1)).all()
    assert (DATA["high"] >= DATA[["open", "close"]].max(axis=1)).all() and (DATA["low"] <= DATA[["open", "close"]].min(axis=1)).all()


def test_numbers_quoted_in_the_readme():
    bot = tb.simulate(DATA, VOTES, "2022-01-01", "2026-12-23").value
    hold = tb.buy_and_hold(DATA, "2022-01-01", "2026-12-23")
    assert round(bot.iloc[-1]) == 1825 and round(hold.iloc[-1]) == 1017
    assert round(tb.worst_drop(bot), 2) == -0.29 and round(tb.worst_drop(hold), 2) == -0.67


# ---------------------------------------------------------------- practice mode
@pytest.fixture
def exchange():
    """A local stand-in for Revolut X that answers in the format of the real API."""
    class Handler(BaseHTTPRequestHandler):
        rows, seen = [], []

        def do_GET(self):
            Handler.seen.append(self.path)
            body = json.dumps({"data": Handler.rows, "metadata": {"region": "EEA", "timestamp": 0}}).encode()
            self.send_response(200)
            self.end_headers()
            self.wfile.write(body)

        def log_message(self, *args):
            pass

    server = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    Handler.url = f"http://127.0.0.1:{server.server_port}/api/1.0/public/candles/BTC-USD?interval=1440&region=EEA"
    yield Handler
    server.shutdown()


def reply_rows(days=400):
    part = DATA.iloc[-days:]
    return [{"start": int(t.timestamp() * 1000), "open": str(r.open), "high": str(r.high), "low": str(r.low),
             "close": str(r.close), "volume": "1.0"} for t, r in part.iterrows()]


def test_live_prices_are_read_like_the_file(exchange):
    exchange.rows = reply_rows()[::-1]                 # any order must work
    pd.testing.assert_frame_equal(tb.live_candles(exchange.url), DATA.iloc[-400:], check_freq=False, check_index_type=False)
    assert "interval=1440" in exchange.seen[-1]
    since = int(exchange.seen[-1].split("since=")[1])
    assert abs(since - (time.time() * 1000 - 1000 * DAY)) < 60_000


def test_live_prices_with_a_gap_or_too_few_days_are_refused(exchange):
    for rows in (reply_rows()[:100] + reply_rows()[101:], reply_rows(150)):
        exchange.rows = rows
        with pytest.raises(ValueError, match="gaps or is too short"):
            tb.live_candles(exchange.url)


def test_practice_is_the_same_bot_as_the_test(capsys):
    recent = DATA.iloc[-500:]
    tb.practice(recent, "2026-11-01", 1000.0)
    text = capsys.readouterr().out
    account = tb.simulate(recent, tb.votes(recent), "2026-11-01")
    assert f"is now ${account.value.iloc[-1]:,.2f}" in text and "no real money" in text
    assert text.count(" BTC at $") == len(account.trades) > 0


def test_todays_unfinished_candle_never_decides_anything(capsys):
    recent, jump = DATA.iloc[-500:], DATA.iloc[-500:].copy()
    jump.iloc[-1, jump.columns.get_indexer(["high", "close"])] = 500_000.0
    assert tb.votes(jump).iloc[-1] > 0.8 and tb.votes(recent).iloc[-2] < 0.3   # today's jump would swing the vote
    a, b = (tb.simulate(x, tb.votes(x), "2026-11-01") for x in (recent, jump))
    assert a.trades == b.trades
    tb.practice(jump, "2026-11-01", 1000.0)
    assert f"{tb.votes(recent).iloc[-2] * 19:.0f} of 19 checks" in capsys.readouterr().out


def test_practice_needs_a_sensible_start_date():
    for day in ("2027-06-01", "2018-01-01"):
        with pytest.raises(ValueError, match="choose a start date"):
            tb.practice(DATA.iloc[-500:], day, 1000.0)
