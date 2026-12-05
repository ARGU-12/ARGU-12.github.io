# FX risk on a payables book (personal project)

How much could a weaker złoty cost a Polish company that owes suppliers in EUR, USD, GBP and CHF? This model estimates it with Value at Risk and Expected Shortfall, three ways, and checks itself with a backtest.

- `fx_var.py`: the model in Python (numpy, pandas, scipy). Run `python fx_var.py`, or `python fx_var.py --refresh` to download fresh rates from the NBP API. Options: `--conf 0.99 --window 250`.
- `fx-var-model.xlsx`: the same model in plain Excel formulas (PERCENTILE, STDEV, NORMSINV, COUNTIFS). Change the exposures, confidence level or window on the Model sheet and everything recalculates.
- `nbp_fx_2020_2026.csv`: daily mid rates for EUR, USD, GBP and CHF in PLN, 2 Jan 2020 to 4 Dec 2026 (1,751 fixing days).

Methods: historical simulation, variance-covariance (normal) and EWMA (RiskMetrics, λ = 0.94); 1-day and 10-day horizons; Kupiec test and Basel traffic light on the backtest; stress replays of the March 2020 COVID crash, the 2022 invasion of Ukraine and the September 2022 sell-off.

The exposures are a made-up example. The rates are real.

Source of the rates: Narodowy Bank Polski, Table A mid rates, https://api.nbp.pl.
