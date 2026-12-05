"""
Credit scorecard on 1,000 real loan applications
=================================================
Personal project by Arda Güven (Wrocław).

Question: a bank must decide which loan applications to approve. Can a simple,
explainable points-based scorecard sort good borrowers from bad ones, and where
should the approval cutoff be?

Data: the Statlog (German Credit) data set, 1,000 real anonymised applications
from a German bank (Hofmann, 1994, UCI Machine Learning Repository, CC BY 4.0).
300 of the loans went bad. Amounts are in Deutsche Mark (DM).

Steps
1. Coarse classing: group each variable into a few bins that make business sense.
2. Weight of Evidence (WoE) and Information Value (IV) per bin, learned on the
   training split only, so the test split stays unseen.
3. Logistic regression on the WoE values.
4. Scaling to points: 600 points = 30:1 good:bad odds, +20 points doubles the odds.
5. Validation on the 30% test split: AUC, Gini, KS, bad rate by score band,
   a random-forest benchmark, and the cutoff that minimises the data set's own
   cost matrix (approving a bad loan costs 5, rejecting a good one costs 1).

Fairness: sex, marital status, age and the foreign-worker flag are left out of
the model on purpose.

Usage:  python credit_scorecard.py      (reads german_credit.csv next to it)
Needs:  Python 3.9+, numpy, pandas, scikit-learn, statsmodels
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
import pandas as pd
import statsmodels.api as sm
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import roc_auc_score, roc_curve
from sklearn.model_selection import train_test_split

HERE = Path(__file__).parent
SEED = 42
PDO, BASE_SCORE, BASE_ODDS = 20, 600, 30
FACTOR = PDO / np.log(2)
OFFSET = BASE_SCORE - FACTOR * np.log(BASE_ODDS)

# ------------------------------------------------------------------ coarse classing
# Each variable maps raw values to a few readable bins (label -> rule).
def checking(v):
    return {"... < 0 DM": "Overdrawn (below 0 DM)", "0 <= ... < 200 DM": "0 to 200 DM",
            "... >= 200 DM / salary assignments for at least 1 year": "200 DM or more, or salary account",
            "no checking account": "No checking account"}[v]

def duration(m):
    return "Up to 12 months" if m <= 12 else "13 to 24 months" if m <= 24 else "25 to 36 months" if m <= 36 else "Over 36 months"

def history(v):
    return {"no credits taken/ all credits paid back duly": "No loans, or all repaid",
            "all credits at this bank paid back duly": "No loans, or all repaid",
            "existing credits paid back duly till now": "Current loans paid on time",
            "delay in paying off in the past": "Late payments in the past",
            "critical account/ other credits existing (not at this bank)": "Critical account or loans elsewhere"}[v]

def purpose(v):
    if v in ("car (used)", "retraining"): return "Used car or retraining"
    if v == "radio/television": return "Radio or TV"
    if v in ("furniture/equipment", "domestic appliances", "business", "repairs"): return "Furniture, appliances, business, repairs"
    return "New car, education or other"

def amount(a):
    return "Up to 1,400 DM" if a <= 1400 else "1,401 to 4,000 DM" if a <= 4000 else "4,001 to 7,000 DM" if a <= 7000 else "Over 7,000 DM"

def savings(v):
    if v in ("... < 100 DM", "100 <= ... < 500 DM"): return "Under 500 DM"
    if v in ("500 <= ... < 1000 DM", "... >= 1000 DM"): return "500 DM or more"
    return "Unknown or none"

def employment(v):
    if v in ("unemployed", "... < 1 year"): return "Under 1 year or unemployed"
    if v == "1 <= ... < 4 years": return "1 to 4 years"
    return "4 years or more"

def prop(v):
    if v == "real estate": return "Real estate"
    if v == "unknown / no property": return "None known"
    return "Savings plan, insurance or car"

def plans(v):
    return "No other plans" if v == "none" else "At a bank or store"

def housing(v):
    return "Owns home" if v == "own" else "Rents or lives for free"

BINNING = {
    "Checking account": ("status_of_existing_checking_account", checking),
    "Loan duration": ("duration_in_month", duration),
    "Credit history": ("credit_history", history),
    "Purpose": ("purpose", purpose),
    "Loan amount": ("credit_amount", amount),
    "Savings": ("savings_account_and_bonds", savings),
    "Time in current job": ("present_employment_since", employment),
    "Property": ("property", prop),
    "Other instalment plans": ("other_installment_plans", plans),
    "Housing": ("housing", housing),
}
EXCLUDED = ["personal_status_and_sex", "age_in_years", "foreign_worker"]  # fairness


def load() -> pd.DataFrame:
    raw = pd.read_csv(HERE / "german_credit.csv")
    df = pd.DataFrame({name: raw[col].map(fn) for name, (col, fn) in BINNING.items()})
    df["bad"] = (raw["creditability"] == "bad").astype(int)
    return df


def woe_table(x: pd.Series, y: pd.Series) -> pd.DataFrame:
    t = pd.crosstab(x, y)
    t.columns = ["good", "bad"]
    g, b = t["good"] / t["good"].sum(), t["bad"] / t["bad"].sum()
    t["share"] = (t["good"] + t["bad"]) / len(x)
    t["bad_rate"] = t["bad"] / (t["good"] + t["bad"])
    t["woe"] = np.log(g / b)
    t["iv"] = (g - b) * t["woe"]
    return t


def ks(score, bad) -> float:
    fpr, tpr, _ = roc_curve(bad, -score)
    return float(np.max(np.abs(tpr - fpr)))


def main() -> dict:
    df = load()
    train, test = train_test_split(df, test_size=0.3, stratify=df["bad"], random_state=SEED)
    feats = list(BINNING)

    # WoE and IV learned on the training split only
    tables = {f: woe_table(train[f], train["bad"]) for f in feats}
    iv = {f: float(tables[f]["iv"].sum()) for f in feats}
    woe = lambda d: pd.DataFrame({f: d[f].map(tables[f]["woe"]) for f in feats})
    Xtr, Xte = woe(train), woe(test)

    # Logistic regression; drop variables that are not significant (p > 0.10), one at a time
    keep = feats.copy()
    while True:
        model = sm.Logit(train["bad"], sm.add_constant(Xtr[keep])).fit(disp=0)
        p = model.pvalues.drop("const")
        if p.max() <= 0.10:
            break
        keep.remove(p.idxmax())
    beta = model.params

    # Points per bin
    n = len(keep)
    rows = []
    for f in keep:
        for label, r in tables[f].iterrows():
            pts = -FACTOR * beta[f] * r["woe"] + (OFFSET - FACTOR * beta["const"]) / n
            rows.append({"variable": f, "bin": label, "share": round(r["share"], 3), "bad_rate": round(r["bad_rate"], 3),
                         "woe": round(r["woe"], 3), "points": int(round(pts))})
    card = pd.DataFrame(rows)
    pts = {(r.variable, r.bin): r.points for r in card.itertuples()}
    score = lambda d: sum(d[f].map(lambda b, f=f: pts[(f, b)]) for f in keep)
    s_tr, s_te = score(train), score(test)

    auc_tr = roc_auc_score(train["bad"], -s_tr)
    auc_te = roc_auc_score(test["bad"], -s_te)

    # Benchmark: random forest on the same bins (one-hot), same split
    oh = pd.get_dummies(df[feats])
    rf = RandomForestClassifier(n_estimators=500, min_samples_leaf=5, random_state=SEED)
    rf.fit(oh.loc[train.index], train["bad"])
    auc_rf = roc_auc_score(test["bad"], rf.predict_proba(oh.loc[test.index])[:, 1])

    # Cutoff: minimise the data set's cost matrix (bad approved = 5, good rejected = 1).
    # Chosen on the training split, then checked on the unseen test split.
    def cost(sc, y, c):
        return 5 * int(((sc >= c) & (y == 1)).sum()) + int(((sc < c) & (y == 0)).sum())
    ytr, str_ = train["bad"].values, s_tr.values
    grid = np.arange(int(str_.min()), int(str_.max()) + 2)
    best = int(grid[int(np.argmin([cost(str_, ytr, c) for c in grid]))])
    y, sc = test["bad"].values, s_te.values
    appr = sc >= best
    bands = []
    for lo in range(440, 640, 20):
        m = (sc >= lo) & (sc < lo + 20)
        if m.sum():
            bands.append({"band": f"{lo}-{lo + 19}", "loans": int(m.sum()), "bad_rate": round(float(y[m].mean()), 3)})

    out = {
        "n": len(df), "train": len(train), "test": len(test), "bad_rate": float(df["bad"].mean()),
        "kept": keep, "dropped": [f for f in feats if f not in keep], "excluded_for_fairness": EXCLUDED,
        "iv": {k: round(v, 3) for k, v in sorted(iv.items(), key=lambda kv: -kv[1])},
        "coef": {k: round(float(v), 3) for k, v in beta.items()},
        "pvalues": {k: round(float(v), 4) for k, v in model.pvalues.items()},
        "auc_train": round(auc_tr, 3), "auc_test": round(auc_te, 3), "gini_test": round(2 * auc_te - 1, 3),
        "ks_test": round(ks(sc, y), 3), "auc_random_forest": round(auc_rf, 3),
        "scaling": {"pdo": PDO, "base_score": BASE_SCORE, "base_odds": BASE_ODDS, "factor": round(FACTOR, 4), "offset": round(OFFSET, 4)},
        "cutoff": {"best": best, "cost_test": cost(sc, y, best), "cost_approve_all_test": int(5 * y.sum()),
                   "approval_rate": round(float(appr.mean()), 3), "bad_rate_approved": round(float(y[appr].mean()), 3),
                   "bads_rejected": round(float(1 - y[appr].sum() / y.sum()), 3)},
        "score_range": [int(sc.min()), int(sc.max())], "bands_test": bands,
    }
    card.to_csv(HERE / "scorecard.csv", index=False)
    pd.DataFrame({"score": sc, "bad": y}).to_csv(HERE / "test_scores.csv", index=False)
    return out


if __name__ == "__main__":
    print(json.dumps(main(), indent=2, ensure_ascii=False))
