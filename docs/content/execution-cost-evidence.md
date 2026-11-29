# Historical execution-cost panel

[简体中文](execution-cost-evidence.zh-CN.md)

The homepage retains its hypothetical spread calculator and adds a separate historical evidence panel. The same panel appears in the liquidity and exit investigations. It reuses the existing SVG growth, native controls and locale catalogs, with a server-rendered default table and chart.

The whitelist importer accepts exactly two reviewed public QMR editions. Their immutable URLs and SHA-256 values are embedded in `public/evidence/execution-costs.json`; `SRC-EXECUTION-COSTS` registers the projected asset's exact bytes. The static projection keeps eight side/notional rows from ten selected dates, 306,483 valid security-minute books and 1,317 security-days. P50/P90/P95 condition on full ten-level coverage; each row shows that coverage and the cost observation count. Quantiles are sample statistics, not independent-stock estimates or population confidence intervals.

The expandable snapshot comparison keeps six side/mode groups for twelve selected Shenzhen securities on 2021-01-04. Each requests 10,000 shares over 300 seconds. Component CNY medians, total bp medians and completion-duration medians retain their own observation counts. Component medians are never added. Equal shares imply different cash notionals, and negative shortfall can include market movement. Fees are excluded in this scenario.

Static cost already contains spread and depth. Adding another spread charge would double count. These observations are not calibrated to the 400-stock NAV, and the site does not deduct or annualize them. Real-order fees, latency, passive queues and causal own impact still require their own evidence. Historical membership and lot constraints also remain unverified.

Existing QMR work provides eighteen reviewed minute-account simulations and an actual-order measurement protocol. The minute accounts use separate 40-stock samples and a bar-execution model. The real-order pipeline has a synthetic integration check but lacks supplied broker logs. The panel links those studies and keeps their evidence stages separate. No provider or raw-data changes were made here.
