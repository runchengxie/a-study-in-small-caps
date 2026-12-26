# Visual design

[简体中文](visual-design.zh-CN.md)

The publication borrows the off-white paper, charcoal background and restrained red accents of [Filing Atlas](https://runchengxie.com/quant-alternative-data/). The title pairs a serif first line with italics on the second line in English. Chinese uses upright serif type on both lines. Copper marks the same date on the log NAV and linear drawdown plots. Shading spans the previous high to the selected date. Duration uses calendar days and the first return to or above the high. An open episode has no recovery date.

The book illustration uses ten equally sized slips, one for each visible bid level. It shows neither order sizes nor fill probabilities. The adjacent bars use the published aggregate coverage rates.

## Site review

The decorative particle wave fills one screen. Scrolling or following the reading link leads directly to the linked chart, which opens at the deepest drawdown. Pointer, range and keyboard input share one observation. The sell-order selector uses only the four reviewed static book aggregates. It cannot infer individual depth levels or actual fills.

Body text, muted text, card borders, form borders and callout surfaces now use the warm theme palette. The favicon and browser theme colour follow the same direction. Risk comparison bars and the NAV axis use theme tokens instead of fixed light-mode colours.

Charts retain their established positive/negative colour semantics, numerical labels and exact-data tables. Chinese defaults to red-positive and green-negative; English defaults to green-positive and red-negative. Readers can override this independently of language. Decorative surfaces use warm neutrals. No research values or evidence classifications changed.

## Checks and limits

Reviewed both cover palettes and a representative investigation page visually. Checked headings and 390-pixel viewport overflow on the investigation, evidence, atlas, literature, history and methods routes in both themes. Checked nine text/background token pairs per theme at a minimum contrast of 4.5:1. This checks the selected solid-colour combinations, not every pixel over the moving particle field or a full accessibility audit.

Browser checks cover language, theme, viewport size, linked dates, snapshot counts and reduced motion. The [wave source](particle-wave-source.md) is retained for attribution.

## Chart colour preferences

Each chart group exposes a compact legend and an expandable colour setting. `language` follows the selected locale; `red-up` and `green-up` persist independently in local storage. All visible selectors stay synchronized. If storage is unavailable, selection still works for the current page. The preference changes CSS tokens only and never data or calculations.

NAV levels, liquidity, turnover, coverage and diagnostic loss-frequency bars use a separate neutral series colour. In the atlas, annual returns use signed colours and maximum drawdown uses the loss colour regardless of how its magnitude is stored. Other atlas metrics remain neutral. Monthly returns include explicit positive signs; zero is neutral. Chart labels, keyboard readouts and exact tables remain available.

Browser checks cover locale defaults, manual override, restoration after navigation, synchronized selectors, dark-mode colours, invalid/blocked storage and neutral metric semantics.

## Reading layout shared with the personal site

Investigation articles use a centred 45rem reading column, approximately 17px serif body text and bold serif section headings. The title aligns with that column. The section navigation sits outside the column on wide screens and becomes an inline index on smaller screens. Interactive evidence remains full width.

The homepage investigation directory and the investigations index use rule-separated article rows. Each row preserves the stable investigation ID, evidence stage, current conclusion, date and chapter link. These replace boxed chapter cards while keeping key findings and evidence limitations visually distinct. This borrows reading conventions from the personal publication without introducing a runtime dependency.

## Opening comparison

The separate [motion lab](https://runchengxie.com/a-study-in-small-caps/motion-lab/) defaults to B. A1 preserves the original wave. The homepage uses A5, with depth shading, tap ripples and a scroll transition to the recovery chart. B and C project a decorative particle grid and use the same settings. C adds scroll-driven camera movement as the independently drawn historical chart enters. Pause or reduced motion removes the sticky sequence. The lab never writes a homepage preference.

D shows one point per published observation in the reconstructed portfolio, with no synthetic trading days. The spiral makes one turn per UTC calendar year. Angular position is elapsed fraction of the year, starting at twelve o'clock. Radius increases with time. Dot size encodes depth below the running high. Highlighting identifies the selected year. Playback advances one observation per 100 ms and pauses on interaction. No security-level positions or trade execution are implied.

Use the URL after tuning or pausing to reproduce a view, e.g. `?v=C&density=100&speed=60` or `?v=D&date=2015-07-07`. The data are the [published NAV series](../public/evidence/microcap_nav.json).
