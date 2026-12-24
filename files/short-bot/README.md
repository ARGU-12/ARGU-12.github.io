# Short-only BTC bot (personal project)

BTC fell from $58,900 to $40,800 between 2 and 5 December 2026. Would a bot that only bets on falling prices have earned anything that month? **Practically nothing**: $1,000 became $1,012 on one exchange's prices and $997 on another's.

- `short_bot.py`: the rules and a simulated account. It shorts when BTC closes at a 3-day low below its 50-day average, risks 1% per trade, trails a stop-loss and stops for good if the account falls 15% from its peak. It never places a real order.
- `backtest.py`: the test month, 24 November to 24 December 2026. Run `python backtest.py`.
- `test_short_bot.py`: run `pytest`.
- `btc_futures_1h.csv`, `btc_binance_1h.csv`: hourly BTC futures prices since August 2026 from One Trading (the exchange behind Revolut X futures) and Binance. `btc_funding_4h.csv`: One Trading's funding rates.

| $1,000 for the month | One Trading prices | Binance prices |
|---|---|---|
| The bot | +$12 | −$3 |
| Starting on 9 December, when Revolut X launched futures | −$2 | −$8 |
| All the money in at 10x leverage | −$327 | −$952 |
| Bots shorting at random moments that did better | 56% | 74% |

The settings were chosen on Binance prices from January 2020 to 23 November 2026, where they made about 2% a year. The test month was not used to choose them.

Limits: on 17 December One Trading's price jumped 7% for one minute, and the bot's stop was inside that jump. The test assumes it filled at the stop price. A worse fill would cut the +$12 to about +$2. Taxes are not included.

Needs pandas, and pytest for the tests. Sources: One Trading public API; Binance public data archive, https://data.binance.vision.
