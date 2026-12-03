# Three-calendar-year endpoint diagnostic

[简体中文](three-year-holding.zh-CN.md)

INV005 displays reviewed outcomes from the unchanged public 400-name rule NAV,
2015-01-05–2026-09-04, SHA-256
`9d8a7366a0d5fe6ea98d1f082ece15d95f586d49505b7ba117dc98779ba9bf3e`.
Its original QMR source revision is `6c4a09f26041cb7d47cf176e15cfc7a1181e2734`.
This is a before-cost reconstructed curve, not an investor account.

The protocol adds three calendar years to every observed entry date. February 29
clips to February 28 when the target year is not leap, matching pandas
`DateOffset(years=3)`. Use the first retained observation on or after that anniversary;
never use an earlier point, interpolate a price or discard a large offset.
The reviewed offsets are 0–10 calendar days.

All 2,838 entries remain in the downloadable table: 2,111 complete and 727 censored.
A censored endpoint, return and loss flag remain null. The negative-terminal-return
fraction is 0/2,111; the lowest completed terminal return is +22.5930%, for
2019-04-23 → anniversary 2022-04-23 → observed endpoint 2022-04-25.
Completed entry dates end on 2023-09-04. These overlapping historical windows are
not independent trials or a future loss probability. Terminal gains do not mean
there were no losses along the way, nor do they establish protection in the future.
Underlying reconstruction, rights, historical data and account limitations remain.

Reproduce the public verification from the repository root:

```bash
node scripts/verify-three-year-holding.mjs
npm test
```

The script checks the original NAV hash and protocol hash, independently scans
forward for every anniversary endpoint, and verifies every return, null, count and
offset against the reviewed assets. It does not run a portfolio, compute first
recovery, add fees or compare other horizons/accounts/K values. Source hashes are
registered in the source catalog. Publication review date and NAV cutoff stay separate.
The interface selects reviewed rows; it does not recalculate returns in the browser.
