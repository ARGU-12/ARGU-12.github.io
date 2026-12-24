"""
BTC trend bot: own BTC while it is rising, hold cash while it is not
====================================================================
Once a day, when the daily candle closes (00:00 UTC), 19 simple checks vote on
whether BTC is rising. The share of "yes" votes is the share of the money that
belongs in BTC. The bot trades only when it is at least 10 points away from that
share, to save fees.

It never shorts and never borrows. It only buys BTC and sells BTC it owns.

    python trend_bot.py                          test it on btc_daily.csv, 2018 to 2026
    python trend_bot.py --practice 2026-12-24    fake money at live Revolut X prices since that day

This file never places a real order and never asks for an API key.
"""
from __future__ import annotations

import argparse
import json
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path
from typing import NamedTuple

import numpy as np
import pandas as pd

DATA = Path(__file__).parent / "btc_daily.csv"
LIVE = "https://revx.revolut.com/api/1.0/public/candles/BTC-USD?interval=1440&region=EEA"

FEE = 0.0009         # Revolut X fee for an order that fills at once
SLIPPAGE = 0.0005    # every fill is this much worse than the quoted price
STEP = 0.10          # trade only when the BTC share is at least this far from its target
WARM_UP = 200        # days of prices the longest check needs

CHOSEN = ("2018-03-05", "2021-12-31")   # the years used to choose this kind of bot
TEST = ("2022-01-01", None)             # the years kept aside until it was chosen


# ---------------------------------------------------------------- the rules
def votes(candles: pd.DataFrame) -> pd.Series:
    """Share of the 19 checks that say BTC is rising, at each daily close.

    Every check looks only at that close and the days before it.
    """
    close, high, low = candles["close"], candles["high"], candles["low"]

    def average(n: int) -> pd.Series:
        return close.rolling(n).mean()

    # The price is above its average of the last n days.
    checks = [close > average(n) for n in (10, 20, 50, 100, 150, 200)]
    # The price is higher than n days ago.
    checks += [close > close.shift(n) for n in (7, 14, 28, 60, 90, 180)]
    # The short average is above the long one.
    checks += [average(a) > average(b) for a, b in ((10, 50), (20, 100), (50, 200))]
    # The last breakout was upwards (above the n-day high), not downwards (below the n/2-day low).
    for n in (20, 40, 55, 100):
        up = close > high.shift(1).rolling(n).max()
        down = close < low.shift(1).rolling(n // 2).min()
        last = pd.Series(np.nan, index=close.index).mask(up, 1.0).mask(down, 0.0).ffill()
        checks.append(last == 1.0)
    return pd.concat(checks, axis=1).mean(axis=1)


# ---------------------------------------------------------------- the account
class Trade(NamedTuple):
    day: pd.Timestamp
    side: str        # "buy" or "sell"
    btc: float
    price: float     # after slippage
    fee: float       # USD
    share: float     # part of the account in BTC after the trade


class Account(NamedTuple):
    value: pd.Series     # USD at the end of each day
    trades: list[Trade]
    cash: float
    btc: float


def simulate(candles: pd.DataFrame, target: pd.Series, start=None, end=None, money: float = 1000.0,
             fee: float = FEE, slippage: float = SLIPPAGE, step: float = STEP) -> Account:
    """Follow the target share. A close decides, the trade happens at the next day's open."""
    wanted = target.shift(1).loc[start:end]
    days = candles.loc[start:end]
    cash, btc, trades, value = money, 0.0, [], []
    for day, price, close, want in zip(days.index, days["open"], days["close"], wanted):
        total = cash + btc * price
        gap = want * total - btc * price                  # USD of BTC to buy (+) or sell (-)
        if abs(gap) >= step * total or (want == 0 and btc > 0):
            if gap > 0:
                spend = min(gap, cash)
                fill, cost = price * (1 + slippage), spend * fee
                bought = (spend - cost) / fill
                btc, cash = btc + bought, cash - spend
                trades.append(Trade(day, "buy", bought, fill, cost, btc * price / (cash + btc * price)))
            else:
                sold = btc if want == 0 else min(btc, -gap / price)
                fill = price * (1 - slippage)
                cost = sold * fill * fee
                btc, cash = btc - sold, cash + sold * fill - cost
                trades.append(Trade(day, "sell", sold, fill, cost, btc * price / (cash + btc * price)))
        value.append(cash + btc * close)
    return Account(pd.Series(value, index=days.index), trades, cash, btc)


def buy_and_hold(candles: pd.DataFrame, start=None, end=None, money: float = 1000.0) -> pd.Series:
    """The comparison: put everything in BTC on the first day and do nothing else."""
    days = candles.loc[start:end]
    return money * (1 - FEE) / (days["open"].iloc[0] * (1 + SLIPPAGE)) * days["close"]


def worst_drop(value: pd.Series, money: float = 1000.0) -> float:
    """Largest fall from an earlier high, e.g. -0.30 for 30%."""
    return float((value / value.cummax().clip(lower=money) - 1).min())


def yearly(value: pd.Series, money: float = 1000.0) -> float:
    return float((value.iloc[-1] / money) ** (365.25 / len(value)) - 1)


# ---------------------------------------------------------------- prices
def load(path: Path = DATA) -> pd.DataFrame:
    return pd.read_csv(path, index_col="date", parse_dates=["date"])


def live_candles(url: str = LIVE, days: int = 1000) -> pd.DataFrame:
    """Daily BTC-USD candles from Revolut X's public prices. The last one is today's and still open."""
    since = int((time.time() - days * 86400) * 1000)
    request = urllib.request.Request(f"{url}&since={since}", headers={"User-Agent": "trend-bot", "Accept": "application/json"})
    with urllib.request.urlopen(request, timeout=20) as reply:
        rows = json.load(reply)["data"]
    frame = pd.DataFrame(rows)
    frame.index = pd.to_datetime(frame.pop("start"), unit="ms").dt.normalize().rename("date")
    frame = frame[["open", "high", "low", "close"]].astype(float).sort_index()
    if len(frame) <= WARM_UP or frame.index.has_duplicates or (frame.index.to_series().diff().dropna() != pd.Timedelta(days=1)).any():
        raise ValueError("the price history has gaps or is too short, so the votes would be wrong")
    return frame


# ---------------------------------------------------------------- reports
def luck(candles: pd.DataFrame, target: pd.Series, start, end, tries: int = 1000) -> float:
    """How often the same buying and selling, moved to random dates, ends at least as high."""
    days = candles.loc[start:end].index
    wanted = target.shift(1).loc[days]
    real = simulate(candles, target, start, end).value.iloc[-1]
    rng, wins = np.random.default_rng(1), 0
    for shift in rng.integers(30, len(days) - 30, tries):
        moved = pd.Series(np.roll(wanted.to_numpy(), shift), index=days).shift(-1)
        wins += simulate(candles.loc[days], moved, days[1], None).value.iloc[-1] >= real
    return wins / tries


def report(candles: pd.DataFrame) -> None:
    target = votes(candles)
    print(f"BTC trend bot, {candles.index[0]:%d %b %Y} to {candles.index[-1]:%d %b %Y}. Every line starts with $1,000.\n")
    print(f"{'':34}{'ends at':>10}{'per year':>10}{'worst drop':>12}{'trades':>8}")
    for title, (start, end) in (("Years used to choose it, 2018-2021", CHOSEN), ("Years kept aside, 2022 to now", TEST)):
        bot, hold = simulate(candles, target, start, end), buy_and_hold(candles, start, end)
        print(title)
        for name, value, trades in (("  trend bot", bot.value, len(bot.trades)), ("  buy BTC and hold", hold, 1)):
            print(f"{name:34}{value.iloc[-1]:>10,.0f}{yearly(value):>10.1%}{worst_drop(value):>12.0%}{trades:>8}")

    bot, hold = simulate(candles, target, *TEST).value, buy_and_hold(candles, *TEST)
    print("\nYear by year      " + "".join(f"{y:>8}" for y in sorted(set(bot.index.year))))
    for name, value in (("  trend bot", bot), ("  hold", hold)):
        ends = value.groupby(value.index.year).last()
        gains = ends / ends.shift(1).fillna(1000.0) - 1
        print(f"{name:18}" + "".join(f"{g:>8.0%}" for g in gains))

    print("\nIf you had started on a random day since 2022 and stopped later")
    for label, n in (("after 30 days", 30), ("after 1 year", 365), ("after 2 years", 730)):
        b, h = (bot / bot.shift(n) - 1).dropna(), (hold / hold.shift(n) - 1).dropna()
        print(f"  {label:15} bot made money {(b > 0).mean():>4.0%} of the time, worst {b.min():>4.0%}"
              f"   |   holding {(h > 0).mean():>4.0%}, worst {h.min():>4.0%}")
    print(f"\nLuck check: the same trades on random dates did as well {luck(candles, target, *TEST):.0%} of the time.")
    print(f"Last close: {target.iloc[-1] * 19:.0f} of 19 checks say BTC is rising, so {target.iloc[-1]:.0%} belongs in BTC.")


def practice(candles: pd.DataFrame, start: str, money: float) -> None:
    """Replays the bot from the start date on live prices, so there is nothing to save between runs."""
    first = pd.Timestamp(start)
    if first < candles.index[0] + pd.Timedelta(days=WARM_UP) or first > candles.index[-1]:
        raise ValueError(f"choose a start date from {candles.index[0] + pd.Timedelta(days=WARM_UP):%Y-%m-%d} to {candles.index[-1]:%Y-%m-%d}")
    target = votes(candles)
    bot, price, vote = simulate(candles, target, first, money=money), candles["close"].iloc[-1], target.iloc[-2]
    now = bot.value.iloc[-1]
    print(f"PRACTICE, no real money. BTC is ${price:,.0f}.\n")
    print(f"At the last daily close {vote * 19:.0f} of 19 checks said BTC is rising, so {vote:.0%} belongs in BTC.")
    print(f"${money:,.2f} on {first:%d %b %Y} is now ${now:,.2f} ({now / money - 1:+.1%}): ${bot.cash:,.2f} cash and {bot.btc:.8f} BTC.")
    print(f"Holding BTC instead: ${buy_and_hold(candles, first, money=money).iloc[-1]:,.2f}.\n")
    print("Trades so far:" if bot.trades else "No trades yet.")
    for t in bot.trades:
        print(f"  {t.day:%d %b %Y}  {t.side:4} {t.btc:.8f} BTC at ${t.price:,.0f}, fee ${t.fee:.2f}, then {t.share:.0%} in BTC")


def main() -> None:
    parser = argparse.ArgumentParser(description="BTC trend bot: a test on past prices, or practice with fake money.")
    parser.add_argument("--practice", metavar="DATE", help="fake money at live Revolut X prices since this day, e.g. 2026-12-24")
    parser.add_argument("--money", type=float, default=1000.0, help="fake USD to start with (default 1000)")
    args = parser.parse_args()
    if not args.practice:
        return report(load())
    try:
        practice(live_candles(), args.practice, args.money)
    except (urllib.error.URLError, ValueError, KeyError) as error:
        sys.exit(f"Practice mode could not run: {error}")


if __name__ == "__main__":
    main()
