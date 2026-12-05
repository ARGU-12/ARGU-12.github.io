# Credit scorecard on 1,000 real loan applications (personal project)

A points-based scorecard, the kind banks use to approve loans, built step by step: coarse classing, Weight of Evidence and Information Value, logistic regression, scaling to points (600 points = 30:1 odds, 20 points to double the odds), then validation on a 30% test split and an approval cutoff chosen with the data set's own cost matrix.

- `credit_scorecard.py`: the full model in Python (pandas, statsmodels, scikit-learn). Run `python credit_scorecard.py` next to the CSV.
- `scorecard.csv`: the finished points table (variable, bin, share, bad rate, WoE, points).
- `german_credit.csv`: the data set, with decoded category labels.

Results on the test split: AUC 0.80 (Gini 0.60), slightly ahead of a random-forest benchmark (0.78). Sex, marital status, age and the foreign-worker flag are left out on purpose.

Data: Statlog (German Credit Data), H. Hofmann (1994), UCI Machine Learning Repository, licensed CC BY 4.0, https://doi.org/10.24432/C5NC77.
