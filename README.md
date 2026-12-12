# Arda Güven · Portfolio

One-page portfolio with interactive case studies: Excel VBA automation and AI agents in Accounts Payable, risk models built on real public data, Power BI, R, SQL and corporate finance. Every chart and demo runs in the browser.

Live at **https://argu-12.github.io/**

## Publish on GitHub Pages

1. Use a repository named `ARGU-12.github.io`.
2. Upload everything in this folder: `index.html`, `404.html`, `.nojekyll`, `README.md` and the `files/` folder.
3. In **Settings → Pages**, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, and save.
4. After a minute the site is live at `https://argu-12.github.io/`.

## What's inside

- `index.html`: the whole site (HTML, CSS and JavaScript in one file). Nothing loads from other servers: the fonts and Chart.js are in `files/`, and Chart.js only loads when you scroll near the work section.
- `404.html`: the page shown for a wrong link.
- `favicon.ico`, `site.webmanifest`, `robots.txt`, `sitemap.xml`: browser icons and search engine files.
- `files/`: downloads linked from the case studies.
  - `fx-risk/`: FX Value at Risk model. `fx_var.py` (Python), `fx-var-model.xlsx` (the same model in Excel formulas) and `nbp_fx_2020_2026.csv` (NBP daily EUR, USD, GBP and CHF rates, January 2020 to December 2026).
  - `credit-scorecard/`: credit scorecard. `credit_scorecard.py` (Python), `scorecard.csv` (the points table) and `german_credit.csv` (the public data set).
  - `BoomBit-corporate-finance-analysis.pdf`: full report (student ID numbers removed).
  - `linear_ordering_banks.R`, `banks_financial_2023.csv`, `ranking_results.csv`: bank ranking project.
  - `gdp_ols_model.R`, `turkey_provinces_gdp.csv`: econometric model.
  - `northwind-sales-analysis.pbix`: Power BI report.
  - `fintech-in-turkey.pdf`: research paper.
  - `Arda-Guven-CV.pdf`, `arda-guven.jpg` and `arda-guven.webp` (portrait), `og-card.jpg` (link preview image).
  - `icons/`: favicon and home screen icons.
  - `fonts/`: Inter, Inter Tight and JetBrains Mono (SIL Open Font License, see `LICENSE-OFL.txt`).
  - `vendor/chart.umd.min.js`: Chart.js 4.4.1 (MIT License).

## Handy details

- Direct links open a case study, e.g. `/#fx`, `/#credit`, `/#ap`, `/#banks`, `/#boombit`, `/#gdp`.
- Press `Ctrl K` (or `⌘ K`, or `/`) to search the page.
- Printing the page (Ctrl P) gives a clean summary without the demos.
- Light and dark themes. The page also follows "reduce motion" in the system settings.
- The intro plays once per browser session and never on a direct link. Click or press any key to skip it.
- English, Turkish and Polish: use the EN / TR / PL switch in the top bar (or the menu on phones), or link straight to `/?lang=tr` or `/?lang=pl`. The choice is remembered. English is the source text in `index.html`; the translations live in `files/i18n/tr.js` and `files/i18n/pl.js`, keyed by the English text, and anything without a translation falls back to English.

## Data sources

- Exchange rates: Narodowy Bank Polski, Table A mid rates (api.nbp.pl).
- Credit data: Statlog (German Credit Data), H. Hofmann (1994), UCI Machine Learning Repository, CC BY 4.0, https://doi.org/10.24432/C5NC77.
