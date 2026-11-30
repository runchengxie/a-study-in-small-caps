# Evidence and transaction-cost map

[简体中文](evidence-cost-map.zh-CN.md)

INV-012 compares the existing 134-date exposure diagnostic, 86-period controlled gross-return sample, 135-period actual-capitalization study and separate 136-period historical comparison. The table preserves differences in support, clocks, missingness and evidence stage. It introduces no empirical estimates. The existing exposure and size/turnover explorers remain the numerical instruments.

INV-007 adds a measurement table covering direct fees, spread/slippage, temporary/permanent impact, delay, unfinished opportunity cost and liquidity/capacity/funding. Its single-parent-order shortfall identity fixes side, decision/arrival clocks, unchanged quantity and one horizon. It is an accounting specification, not a causal impact estimator. Delays and partial fills change holdings; arbitrary bp deductions cannot bound realized net returns.

`src/data/evidence-map-ui.json` holds bilingual table content. The source registry links immutable public QMR methods at `9d21dea5a9eb309efa3272f8784b9b8044fb3409`, existing aggregate hashes and publicly checked primary methods. CFA access is limited to its public summary; the Almgren–Chriss December 2000 manuscript is a public mirror and only its abstract/impact-definition sections were checked. No tariff rates are asserted. Private data, strategy parameters and result paths are excluded.

The next empirical acceptance is a matched benchmark/exclusion/tilt share/cash ledger with dated corporate actions and fees, continuous marks and failed-order inventory. Factor-return attribution must reconcile to that interval before residuals are interpreted. A future risk model additionally requires past-only covariance/specific-risk forecasts and later realized-risk checks. No current evidence is promoted to calibrated alpha, licensed Barra equivalence or deployable capacity.
