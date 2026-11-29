# Execution cost evidence implementation plan

> Use superpowers:executing-plans. Implement inline with one fresh whole-branch review at the end.

Goal is a homepage historical cost comparison grounded in reviewed QMR aggregates.
Architecture uses one whitelist import, one selection helper, one Astro component and locale catalog. Existing calculator/story ownership stays unchanged. No dependencies or provider edits.
Spec is ../specs/2026-11-29-execution-cost-evidence.md.

1. Write node regressions for exact source hashes, 8 static rows/6 event rows, conditional counts, missingness and safe selection. Observe missing-module RED. Implement scripts/import-execution-cost-evidence.py and src/lib/execution-cost-evidence.ts, generate public/evidence/execution-costs.json. Commit aggregate/importer separately so source record can pin immutable exact bytes. Register source/hash in research.json. Green tests.
2. Browser RED for homepage panel, exact buy P50=9.26784059314345/coverage99.68154840562119% at100k, sell/quantile selection, event count and medians, fixed axis, bilingual/mobile/reduced motion, and no-JS static table. Implement ExecutionCostEvidence.astro and execution-cost-ui.json, homepage and investigation integration. Preserve unknown and conditional counts; never add medians. Green focused suite.
3. Independent scalar/source-identity review, prose checks, full required tests/check/build/browser. One fresh whole-branch reviewer, one test-first important-fix pass. Verify current main, push PR to user repository, wait checks, merge exact head, verify deployed controls/source hash, retain task records, retire own caches/worktree/branches and fast-forward clean primary.

Ruling: retain the hypothetical calculator and add a distinct evidence section. Static book and snapshot paths describe bounded costs/completion, so no observed per-side number is silently applied to the 400-stock NAV. Cost is a longer homepage and no single calibrated net-return output.
