# Homepage cost model implementation plan

Use superpowers:executing-plans inline, one fresh whole-branch review at the end.
Spec is ../specs/2026-11-30-home-cost-model.md.

1. RED node tests for exact public source bytes and case/window selection, modeled fee fraction and fixed bound. Implement src/lib/home-cost-model.ts, copy/register minute aggregate and test GREEN. Preserve frozen existing public bytes and stages.
2. RED browser tests for replacing homepage hypothetical headline controls, source values in2025/2024H2, daily/weekly/buffer scroll selection and motion, manual pause/resume, reduced/no-JS, three questions/Explore ordering and axis tick persistence. Implement HomeExecutionCosts.astro + locale catalog; update index/story copy, fuse historical/assumption details, guard legacy calculator events, add historical zero/bound ticks. Update intentional changed-contract homepage/scroll tests. Green focused suite.
3. Full node/type/build/browser gates, source/privacy/prose and visual checks. One fresh reviewer, one important-fix RED/GREEN pass if needed. PR against latestmain, requiredCI, exact-head merge, Pages/live source-hash/interaction/axis acceptance, retain records and clean only own resources.

Ruling: main figure uses modeled fees from three existing same-capital minute accounts — no calibrated broker-cost data is supplied — it answers the fee comparison while price/opportunity costs stay in the separate table/explanation. Different window lengths are not annualized or ranked as returns.
Ruling: preserve native details for deeper evidence and assumptions — keeps three initial questions and bounded sticky figure height — additional controls require expansion, and no daily cumulative cost curve is shown from total-only data.
