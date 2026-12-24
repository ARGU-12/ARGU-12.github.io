# BTC trend bot (personal project)

Own BTC while it is rising, hold cash while it is not. Once a day, 19 simple checks vote on whether BTC is rising (is it above its 50-day average, is it higher than 60 days ago, and so on). The share of yes votes is the share of the money in BTC. No shorts and no borrowed money.

- `trend_bot.py`: the rules, the test and a practice mode with fake money.
  - `python trend_bot.py` runs the test on past prices.
  - `python trend_bot.py --practice 2026-12-24` follows live Revolut X prices with $1,000 of fake money from that day. No API key needed, and it never places a real order.
- `test_trend_bot.py`: run `pytest`.
- `btc_daily.csv`: daily BTC-USDT prices from Binance, 17 August 2017 to 23 December 2026.

| $1,000 from January 2022 to 23 December 2026 | Ends at | Per year | Worst drop |
|---|---|---|---|
| Trend bot | $1,825 | 12.9% | −29% |
| Buying BTC and holding it | $1,017 | 0.3% | −67% |

Fees (0.09%) and slippage (0.05%) are included, taxes are not.

How it was chosen: about 40 bot types were compared on 2018 to 2021. Bots that own BTC in uptrends came out on top, and 15 of the 19 trend rules then also beat holding in 2022 to 2026. The best single rule on the older years (higher than 60 days ago) turned $1,000 into $1,805 in the later years, with a worst drop of 50%. Letting all 19 vote was decided after seeing that, because the result is the same with a smaller drop.

What can go wrong:
- It needs long rises. 2023 and 2024 made all the profit; 2022, 2025 and 2026 lost money.
- Most months lose a little: 25 of 60 made money. Without its two best months, February and November 2024, the $1,825 would be $994.
- The same trades moved to random dates did as well 7% of the time, so luck is not ruled out.

Needs numpy and pandas, and pytest for the tests. Source: Binance public data archive, https://data.binance.vision.
