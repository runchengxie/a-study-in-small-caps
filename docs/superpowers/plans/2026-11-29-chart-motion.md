# Shared chart motion design

Requested: charts feel alive on each viewport entry and have mouse-over feedback without a large animation dependency.

Use one progressive-enhancement module and CSS for chart SVGs only. IntersectionObserver triggers a brief whole-chart reveal on each genuine re-entry; chart geometry and values remain fixed. Pointer/focus feedback subtly emphasizes data marks with existing values/titles/cursors, never infers new values. Reuse existing chart-specific hover/readout/keyboard controls. No perpetual loop, counters or animation library. Respect runtime prefers-reduced-motion changes, no-JS, observer absence, hidden tabs and dynamically replaced SVGs. Do not disturb the homepage's existing scroll-linked clip/cursor story or decorative particle wave.

Implementation: explicit chart container selectors; one observer, delegated pointer/focus handling and bounded mutation observation for dynamically regenerated SVGs. Set animation state only on intersection (never pre-hide content). Animate opacity/translate over450ms; reduced-motion users get immediate static figures and retained hover focus. CSS mark transitions120ms, no point displacement. Replay count can be observed in browser tests. Keyboard already supported by each instrument; no indiscriminate tabindex on decorative paths.

Tests first: viewport exit/re-entry replays, reduced-motion disables/cancels without losing values, pointer/focus feedback with keyboard readout preserved, dynamic chart render enrolled, no-JS static figures. Existing complete browser suite and content/build checks before release. Research publication source pins added after provider merge; new animation is independent of evidence values.
