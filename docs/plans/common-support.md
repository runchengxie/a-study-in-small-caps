# Common support implementation

Approved scope: nine fixed capitalization × ADV cells; thresholds 1/50/150 compare both markets' minimum daily identifier counts. Zero-observation days retain their meaning. Default cell (1,1). Existing navigation and historical return/exposure evidence stay unchanged.

1. Test and implement pure lookup/classifier with synthetic boundaries, missing/duplicate/invalid evidence rejection.
2. Test and implement the component with synthetic data passed only by tests. Keep all nine cells, bilingual labels, visible common-date denominator, selected two-market min/median/zero-day table. Reuse existing locale state.
3. After merged provider identity arrives, import only reviewed aggregate allowlist; bind pinned provenance, add INV-001 instrument and narrow atlas count projection. Never publish synthetic values as empirical evidence.
4. Run npm test/build/e2e with an isolated port and external artifacts, privacy/source checks and diff check; submit draft for root acceptance.

Provider admitted: quant-market-research e29d6e79c2267ec2d572ed4641422a883c25f711, aggregate SHA-256 dd70de565516cff373514f5cb8d17ebbf0cdc070352716f3c685a2f4796a9290. The importer preserves exact reviewed bytes; source metadata distinguishes the provider edition from calculation revision.
