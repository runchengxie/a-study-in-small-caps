# Synchronized chart geometry and labels

User approved lightweight chart growth with changing labels, plus continued research.
Use one finite requestAnimationFrame controller per active opted-in SVG, shared with the existing viewport lifecycle. Do not animate every SVG numeric label by guessing its meaning. Charts explicitly bind geometry and a true numeric value/format. Static/no-JS/reduced-motion output remains final. Hover, focus, hiding, removal, replacement and locale changes settle exact final values and cancel frames. No dependencies.

Bar cohort: atlas comparisons (signed values, shared zero), risk-summary bars and cost-scenario bars. Width/position and labels use the same eased progress; missing data remain missing. Line cohort: evidence NAV chart has an explicit left-to-right reveal, marker and label at actual observed data points only; no interpolated historical values. Existing homepage scroll guide keeps exclusive ownership of its path/cursor. Final data tables and screen-reader chart descriptions always retain true final values. Runtime flags and transient label text are presentation only.

RED tests: signed bars zero and geometry/value consistency at sampled progress; exact restoration including zero/negative values, live reduced motion and focus; line progress uses actual supplied observations; dynamic replacement and re-entry. GREEN implementation; all content/check/build/browser validation; one fresh whole-branch review. Publish after provider research, verify live behavior and clean only owned task resources.
