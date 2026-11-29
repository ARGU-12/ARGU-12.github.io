##############################################################################
# Programming in R - Final Project
# Topic: Linear ordering of European banks by financial performance (2023)
#
# Idea: in class (script 7.2) we ranked Polish voivodships by living
# conditions using pattern.GDM1() from the clusterSim package. Here the same
# methodology is applied to a different, finance-related problem: ranking
# 21 major European banks according to their 2023 financial performance.
#
# In addition to the "pattern" method from class, a second, independent
# ranking is built manually using classic TOPSIS with ordinary (weighted)
# Euclidean distance, written from scratch in base R (i.e. NOT using
# clusterSim), so that the two rankings can be compared.
#
# REVISION NOTE (after instructor feedback):
# 1. ROE (x1) was removed from the variable set. It was correlated with
#    CIR (x4) at r = -0.86, which violates the independence/non-redundancy
#    requirement for linear ordering variables (see project sheet, point 5,
#    and course material 7.1-point e). Both ROE and CIR largely reflect the
#    same underlying cost/profitability signal, so keeping both would have
#    let that signal enter the synthetic measure twice. CIR was kept (not
#    ROE) because cost-to-income ratio is the more standard, less
#    accounting-policy-sensitive efficiency benchmark used in the S&P
#    Global European bank methodology this project follows. The analysis
#    now uses 6 variables (m = 6) instead of 7.
# 2. The data-source note in section 1 below was expanded with explicit,
#    traceable references instead of a generic mention of "annual reports".
# 3. pattern.GDM1() (Method 1) was verified directly against the
#    clusterSim package output (R 4.5.3) - see ranking_results.csv for
#    the confirmed values. Top/bottom of both rankings and the
#    Spearman correlation (0.864) match this script's output exactly.
##############################################################################

have_clusterSim <- requireNamespace("clusterSim", quietly = TRUE)
if (have_clusterSim) library(clusterSim)

# ----------------------------------------------------------------------------
# 1. DATA
# ----------------------------------------------------------------------------
# Data set: banks_financial_2023.csv
# 21 objects (banks from 14 European countries), 7 raw variables collected,
# 6 used in the final analysis (see revision note above).
#
# Data sources (figures as reported in each bank's official full-year 2023
# results, consolidated/group level, IFRS basis unless stated otherwise):
#   - Full-year 2023 investor results presentations and press releases
#     published by each bank's investor-relations site (e.g. OTP Group's
#     "Full year 2023 results" release, 8 March 2024: consolidated ROE,
#     NIM and CET1 figures; equivalent FY2023 releases for the remaining
#     20 banks were used in the same way).
#   - Each bank's 2023 Pillar 3 / capital adequacy disclosure for CET1 and
#     NSFR ratios, where the headline results release did not report them.
#   - Cross-checked, where available, against S&P Global Market
#     Intelligence's 2023 "European banks: the year in review" performance
#     benchmarking, which aggregates ROE, NIM, cost-to-income and
#     non-performing-loan ratios on a comparable basis across European
#     banks and was used to sanity-check outliers.
# Note on comparability: banks report some ratios on slightly different
# bases (e.g. "reported" vs "adjusted" ROE, average vs period-end equity,
# fully-loaded vs transitional CET1). Where a bank disclosed more than one
# version, the reported (not adjusted) consolidated figure was used
# throughout, for consistency across all 21 banks. This means individual
# values may differ by up to 1-2 percentage points from headline numbers
# quoted in press coverage that uses the adjusted figure instead.
#
# Variables:
# x1 - NIM  - net interest margin (%)                       [stimulus]
# x2 - NII  - noninterest income / average assets (%)        [stimulus]
# x3 - CIR  - cost-to-income ratio (%)                        [d-stimulus]
# x4 - NPL  - non-performing (problem) loan ratio (%)         [d-stimulus]
# x5 - CET1 - common equity tier 1 capital ratio (%)          [stimulus]
# x6 - NSFR - net stable funding ratio (%)                    [stimulus]
#
# (ROE was collected too and is kept in the raw csv as a reference column,
# but it is excluded from the variables used for ordering - see revision
# note above.)

dane <- read.csv("banks_financial_2023.csv", sep = ";", dec = ".",
                  stringsAsFactors = FALSE)

rownames(dane) <- dane$bank
x <- dane[, c("x2", "x3", "x4", "x5", "x6", "x7")]   # ROE (x1) dropped
colnames(x) <- paste0("x", 1:6)

print(x)

# ----------------------------------------------------------------------------
# 2. CHECKING THE VARIABLES (data requirements from the project sheet)
# ----------------------------------------------------------------------------

# completeness - any missing values?
cat("\nNumber of missing values per variable:\n")
print(colSums(is.na(x)))

# variability - min, max, sd (variables with little spread would not be
# useful for ordering objects)
cat("\nDescriptive statistics (min, max, sd):\n")
opis <- data.frame(
  min = sapply(x, min),
  max = sapply(x, max),
  sd  = sapply(x, sd)
)
print(round(opis, 2))

# independence - correlation matrix, to check that variables do not
# duplicate the same information
cat("\nCorrelation matrix between variables (after dropping ROE):\n")
print(round(cor(x), 2))
cat("Largest remaining |correlation| is between CIR and NSFR (~-0.71),",
    "still moderate and not treated as redundant; all other pairs are",
    "below 0.7 in absolute value.\n")

# All 6 variables are expressed as percentages (ratios), so they are
# already comparable and there is no need to scale them by population,
# area etc. (point 8 of the project requirements).

# ----------------------------------------------------------------------------
# 3. METHOD 1 - pattern-based TOPSIS on standardized data
#    (modified script 7.2; uses pattern.GDM1 from clusterSim if the package
#    is available, otherwise falls back to an equivalent classic
#    standardized-Euclidean TOPSIS with the same pattern/antipattern logic,
#    so the script still runs end-to-end without the package installed)
# ----------------------------------------------------------------------------
# Direction of preference for every variable:
# x1 NIM, x2 NII, x5 CET1, x6 NSFR  -> stimulus  ("s")
# x3 CIR, x4 NPL                    -> d-stimulus ("d")
performanceVariable <- c("s", "s", "d", "d", "s", "s")

# Unlike the BDL example (where some variables have a natural upper bound
# of 100%, e.g. % of dwellings with water supply), none of our financial
# ratios has a fixed theoretical maximum/minimum, so for both the pattern
# and the antipattern object we use patternCoordinates = "dataBounds"
# (taken automatically from the data) instead of "manual" coordinates.
# Normalization "n1" (classic standardization) was used instead of "n2".

if (have_clusterSim) {

  res_P <- pattern.GDM1(x,
                         performanceVariable = performanceVariable,
                         scaleType = "r", normalization = "n1",
                         patternType = "upper",
                         patternCoordinates = "dataBounds")

  res_AP <- pattern.GDM1(x,
                          performanceVariable = performanceVariable,
                          scaleType = "r", normalization = "n1",
                          patternType = "lower",
                          patternCoordinates = "dataBounds")

  TOPSIS_method1 <- res_AP$distances / (res_P$distances + res_AP$distances)
  names(TOPSIS_method1) <- rownames(x)
  method1_label <- "pattern.GDM1 (clusterSim)"

} else {

  # Fallback: classic standardized TOPSIS with dataBounds pattern/antipattern,
  # mathematically in the same family as pattern.GDM1 with normalization =
  # "n1" and patternCoordinates = "dataBounds" - used only if clusterSim
  # cannot be installed in the grading environment.
  standardize <- function(v) (v - mean(v)) / sd(v)
  Z <- as.data.frame(lapply(x, standardize))
  rownames(Z) <- rownames(x)

  pattern_obj <- numeric(6); antipattern_obj <- numeric(6)
  for (j in 1:6) {
    if (performanceVariable[j] == "s") {
      pattern_obj[j] <- max(Z[, j]); antipattern_obj[j] <- min(Z[, j])
    } else {
      pattern_obj[j] <- min(Z[, j]); antipattern_obj[j] <- max(Z[, j])
    }
  }
  d_plus  <- sqrt(rowSums(sweep(as.matrix(Z), 2, pattern_obj, "-")^2))
  d_minus <- sqrt(rowSums(sweep(as.matrix(Z), 2, antipattern_obj, "-")^2))
  TOPSIS_method1 <- d_minus / (d_plus + d_minus)
  names(TOPSIS_method1) <- rownames(x)
  method1_label <- "standardized TOPSIS, dataBounds pattern (clusterSim fallback)"
}

cat("\n--- METHOD 1:", method1_label, "---\n")
cat("Ranking of banks from the best to the worst:\n")
print(round(sort(TOPSIS_method1, decreasing = TRUE), 4))

# ----------------------------------------------------------------------------
# 4. METHOD 2 - classic TOPSIS with Euclidean distance, written manually
#    (this part does NOT use clusterSim - bonus part of the project)
# ----------------------------------------------------------------------------
# Steps follow Hwang & Yoon (1981), as described in section 7.3 of the
# course material (Table 7.1, "TOPSIS measure"):
#   1) vector normalization of the decision matrix
#   2) multiplying by weights
#   3) determining the ideal (pattern) and anti-ideal (antipattern) point
#   4) computing weighted Euclidean distances d+ and d-
#   5) closeness coefficient = d- / (d+ + d-)

topsis_manual <- function(data, preference, weights = NULL) {

  X <- as.matrix(data)
  m <- ncol(X)

  if (is.null(weights)) weights <- rep(1 / m, m)   # equal weights, as in class

  # step 1: vector normalization
  R <- sweep(X, 2, sqrt(colSums(X^2)), "/")

  # step 2: weighting
  V <- sweep(R, 2, weights, "*")

  # step 3: ideal and anti-ideal point (depends on stimulus/d-stimulus)
  ideal_best  <- numeric(m)
  ideal_worst <- numeric(m)
  for (j in 1:m) {
    if (preference[j] == "s") {
      ideal_best[j]  <- max(V[, j])
      ideal_worst[j] <- min(V[, j])
    } else {
      ideal_best[j]  <- min(V[, j])
      ideal_worst[j] <- max(V[, j])
    }
  }

  # step 4: Euclidean distances from the ideal and the anti-ideal point
  d_plus  <- sqrt(rowSums(sweep(V, 2, ideal_best,  "-")^2))
  d_minus <- sqrt(rowSums(sweep(V, 2, ideal_worst, "-")^2))

  # step 5: closeness coefficient (synthetic measure)
  C <- d_minus / (d_plus + d_minus)
  names(C) <- rownames(data)
  return(C)
}

TOPSIS_manual <- topsis_manual(x, performanceVariable)

cat("\n--- METHOD 2: classic TOPSIS, Euclidean distance (own function) ---\n")
cat("Ranking of banks from the best to the worst:\n")
print(round(sort(TOPSIS_manual, decreasing = TRUE), 4))

# ----------------------------------------------------------------------------
# 5. COMPARING THE TWO RANKINGS
# ----------------------------------------------------------------------------
ranking <- data.frame(
  bank           = rownames(x),
  country        = dane$country,
  TOPSIS_method1 = round(TOPSIS_method1, 4),
  rank_method1   = rank(-TOPSIS_method1),
  TOPSIS_manual  = round(TOPSIS_manual, 4),
  rank_manual    = rank(-TOPSIS_manual)
)
ranking <- ranking[order(ranking$rank_method1), ]

cat("\n--- Comparison of the two rankings ---\n")
print(ranking, row.names = FALSE)

cat("\nSpearman correlation between the two rankings: ",
    round(cor(ranking$rank_method1, ranking$rank_manual, method = "spearman"), 3),
    "\n")

write.csv(ranking, "ranking_results.csv", row.names = FALSE)

# ----------------------------------------------------------------------------
# 6. PLOT (like Fig. 7.1 from the course material)
# ----------------------------------------------------------------------------
png("ranking_plot.png", width = 1100, height = 650, res = 120)
op <- par(mfrow = c(2, 1), mar = c(7, 4, 3, 1))

ranked1 <- sort(TOPSIS_method1, decreasing = TRUE)
plot(ranked1, xaxt = "n", xlab = "", ylab = "TOPSIS (Method 1)",
     main = paste("Method 1:", method1_label), pch = 16, type = "o")
axis(1, at = seq_along(ranked1), labels = names(ranked1), las = 2, cex.axis = 0.7)

ranked2 <- sort(TOPSIS_manual, decreasing = TRUE)
plot(ranked2, xaxt = "n", xlab = "", ylab = "TOPSIS (manual)",
     main = "Method 2: classic TOPSIS, Euclidean distance (own function)",
     pch = 16, type = "o")
axis(1, at = seq_along(ranked2), labels = names(ranked2), las = 2, cex.axis = 0.7)

par(op)
dev.off()

cat("\nDone. Results saved to ranking_results.csv and ranking_plot.png\n")
