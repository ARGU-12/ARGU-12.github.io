"""
FX risk on a payables book: Value at Risk from NBP exchange rates
==================================================================
Personal project by Arda Güven (Wrocław).

Question: a company in Poland owes suppliers money in EUR, USD, GBP and CHF.
Until the invoices are paid, a weaker złoty makes them more expensive in PLN.
How much could that cost on a bad day, or over the 10 days before payment?

What the script does
1. Loads daily NBP Table A mid rates (2020 to today) from the bundled CSV,
   or refreshes them from the public NBP API with --refresh.
2. Turns rate moves into daily PLN profit and loss for the open book.
3. Estimates 1-day and 10-day Value at Risk and Expected Shortfall three ways:
   historical simulation, variance-covariance (normal) and EWMA (RiskMetrics, lambda 0.94).
4. Backtests each method on every day since 2021 and runs the Kupiec test
   and the Basel traffic light on the last 250 days.
5. Replays historical stress windows (COVID crash 2020, invasion of Ukraine 2022).

Exposures are a made-up example. The rates are real NBP fixings.
Usage:  python fx_var.py            (uses nbp_fx_2020_2026.csv)
        python fx_var.py --refresh  (downloads the rates again from api.nbp.pl)
Needs:  Python 3.9+, numpy, pandas, scipy
"""
from __future__ import annotations

import argparse
import json
from datetime import date, timedelta
from pathlib import Path
from urllib.request import urlopen

import numpy as np
import pandas as pd
from scipy.stats import chi2, norm

HERE = Path(__file__).parent
CSV = HERE / "nbp_fx_2020_2026.csv"
CURRENCIES = ["EUR", "USD", "GBP", "CHF"]

# Open supplier invoices in foreign currency (made-up example book).
EXPOSURE = {"EUR": 1_200_000, "USD": 450_000, "GBP": 150_000, "CHF": 100_000}

# Historical stress windows, replayed on today's book.
STRESS = {
    "COVID crash": ("2020-03-02", "2020-03-19"),
    "Invasion of Ukraine": ("2022-02-18", "2022-03-07"),
    "Autumn 2022 sell-off": ("2022-09-12", "2022-09-28"),
}


# ---------------------------------------------------------------- data
def fetch_nbp(code: str, start: date, end: date) -> pd.Series:
    """Daily NBP Table A mid rates for one currency. The API serves at most 93 days per call."""
    out = {}
    s = start
    while s <= end:
        e = min(s + timedelta(days=89), end)
        url = f"https://api.nbp.pl/api/exchangerates/rates/a/{code.lower()}/{s}/{e}/?format=json"
        with urlopen(url, timeout=30) as r:
            for row in json.load(r)["rates"]:
                out[row["effectiveDate"]] = row["mid"]
        s = e + timedelta(days=1)
    return pd.Series(out, name=code, dtype=float)


def load_rates(refresh: bool = False) -> pd.DataFrame:
    if refresh:
        df = pd.concat([fetch_nbp(c, date(2020, 1, 1), date.today()) for c in CURRENCIES], axis=1)
        df.index.name = "date"
        df.sort_index().to_csv(CSV, float_format="%.4f")
    df = pd.read_csv(CSV, parse_dates=["date"], index_col="date")
    return df[CURRENCIES].dropna()


# ---------------------------------------------------------------- risk maths
def daily_losses(rates: pd.DataFrame, pln_exposure: pd.Series) -> pd.Series:
    """Loss in PLN for each historical day, applied to today's book.
    We owe foreign currency, so a rise in the rate (weaker PLN) is a loss."""
    returns = rates.pct_change().dropna()
    return (returns * pln_exposure).sum(axis=1).rename("loss")


def hist_var_es(losses: np.ndarray, conf: float) -> tuple[float, float]:
    var = float(np.quantile(losses, conf))
    es = float(losses[losses >= var].mean())
    return var, es


def normal_var_es(sigma: float, conf: float) -> tuple[float, float]:
    z = norm.ppf(conf)
    return float(z * sigma), float(sigma * norm.pdf(z) / (1 - conf))


def ewma_sigma(returns: np.ndarray, w: np.ndarray, lam: float = 0.94) -> np.ndarray:
    """EWMA (RiskMetrics) portfolio volatility, known one day ahead for every day."""
    cov = np.cov(returns[:250].T)  # warm-up on the first year
    out = np.empty(len(returns))
    for t, r in enumerate(returns):
        out[t] = np.sqrt(w @ cov @ w)  # forecast for day t, made with data up to t-1
        cov = lam * cov + (1 - lam) * np.outer(r, r)
    return out


def kupiec(exceptions: int, days: int, conf: float) -> tuple[float, float]:
    """Kupiec proportion-of-failures test. Returns LR statistic and p-value."""
    p = 1 - conf
    x, t = exceptions, days
    phat = x / t
    ll0 = (t - x) * np.log(1 - p) + x * np.log(p)
    ll1 = (t - x) * np.log(1 - phat) + (x * np.log(phat) if x > 0 else 0.0)
    lr = -2 * (ll0 - ll1)
    return float(lr), float(1 - chi2.cdf(lr, 1))


def traffic_light(exceptions_250: int) -> str:
    """Basel traffic light for 250 days at 99 %."""
    return "green" if exceptions_250 <= 4 else "yellow" if exceptions_250 <= 9 else "red"


# ---------------------------------------------------------------- report
def main(refresh: bool = False, conf: float = 0.99, window: int = 250) -> dict:
    rates = load_rates(refresh)
    last = rates.iloc[-1]
    pln = pd.Series({c: EXPOSURE[c] * last[c] for c in CURRENCIES})
    returns = rates.pct_change().dropna()
    loss = daily_losses(rates, pln)
    w = pln.values
    r = returns.values

    # Today's numbers on the last `window` days
    recent = loss.values[-window:]
    h_var, h_es = hist_var_es(recent, conf)
    sigma = float(np.sqrt(w @ np.cov(r[-window:].T) @ w))
    p_var, p_es = normal_var_es(sigma, conf)
    e_sig = ewma_sigma(r, w)
    cov_now = np.cov(r[:250].T)
    for x in r:
        cov_now = 0.94 * cov_now + 0.06 * np.outer(x, x)
    e_var, e_es = normal_var_es(float(np.sqrt(w @ cov_now @ w)), conf)

    # Standalone vs portfolio: the diversification benefit (parametric)
    cov = np.cov(r[-window:].T)
    z = norm.ppf(conf)
    standalone = z * np.sqrt(np.diag(cov)) * np.abs(w)
    component = z * w * (cov @ w) / sigma

    # Backtest: every day after the first `window`, VaR from the days before it
    bt = []
    for t in range(window, len(loss)):
        past = loss.values[t - window:t]
        hv = np.quantile(past, conf)
        s = np.sqrt(w @ np.cov(r[t - window:t].T) @ w)
        bt.append((loss.index[t], loss.values[t], hv, z * s, z * e_sig[t]))
    bt = pd.DataFrame(bt, columns=["date", "loss", "hist", "normal", "ewma"]).set_index("date")
    tests = {}
    for m in ["hist", "normal", "ewma"]:
        exc = bt["loss"] > bt[m]
        lr, pv = kupiec(int(exc.sum()), len(bt), conf)
        tests[m] = {
            "days": len(bt), "exceptions": int(exc.sum()), "expected": round(len(bt) * (1 - conf), 1),
            "kupiec_lr": round(lr, 2), "p_value": round(pv, 3),
            "last250": int(exc[-250:].sum()), "traffic_light": traffic_light(int(exc[-250:].sum())),
        }

    # Stress windows replayed on today's book
    stress = {}
    for name, (a, b) in STRESS.items():
        move = rates.loc[b] / rates.loc[a] - 1
        stress[name] = {"from": a, "to": b, "loss_pln": round(float((move * pln).sum())),
                        "moves_pct": {c: round(float(move[c] * 100), 2) for c in CURRENCIES}}
    stress["PLN 10% weaker"] = {"loss_pln": round(float(pln.sum() * 0.10))}

    worst = loss.idxmax()
    out = {
        "as_of": str(rates.index[-1].date()), "days": len(rates), "conf": conf, "window": window,
        "book_pln": round(float(pln.sum())), "exposure_pln": {c: round(float(pln[c])) for c in CURRENCIES},
        "var_1d": {"hist": round(h_var), "normal": round(p_var), "ewma": round(e_var)},
        "es_1d": {"hist": round(h_es), "normal": round(p_es), "ewma": round(e_es)},
        "var_10d_sqrt": {k: round(v * np.sqrt(10)) for k, v in {"hist": h_var, "normal": p_var, "ewma": e_var}.items()},
        "diversification": {"sum_standalone": round(float(standalone.sum())), "portfolio": round(p_var),
                            "benefit_pct": round(float(1 - p_var / standalone.sum()) * 100, 1)},
        "component_var": {c: round(float(v)) for c, v in zip(CURRENCIES, component)},
        "correlation": pd.DataFrame(r, columns=CURRENCIES).corr().round(2).to_dict(),
        "backtest": tests, "stress": stress,
        "worst_day": {"date": str(worst.date()), "loss_pln": round(float(loss.max()))},
    }
    return out


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--refresh", action="store_true", help="download fresh rates from api.nbp.pl")
    ap.add_argument("--conf", type=float, default=0.99)
    ap.add_argument("--window", type=int, default=250)
    a = ap.parse_args()
    print(json.dumps(main(a.refresh, a.conf, a.window), indent=2, ensure_ascii=False))
