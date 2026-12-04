# Decision log

## 2026-12-04: Bench redesign

| # | Decision | Why |
| --- | --- | --- |
| 1 | Cobalt accent, `#2457C5` light and `#7AA2FF` dark, with neutral greys and hairline borders | One accent keeps verdict colours readable; hairlines replace shadows except on overlays. |
| 2 | Six setup domains, with "Platform & Media" as the sixth | Covers every active tool without a catch-all "Other" bucket. |
| 3 | New schema fields `domain`, `overlapsWith` and bilingual `overlap`; an active entry must have a domain | The My Setup page and overlap notes come from data, not hand-written UI copy. Links are checked across entries in tests and the build. |
| 4 | Radar is a Node script plus a weekly Actions workflow that uploads an artifact | Discovery stays automatic while every catalogue change stays a human, reviewed step. No commits, no pull requests, no site imports. |
| 5 | System fonts only | No network font loading, which keeps the strict CSP and the offline behaviour. |
| 6 | One verdict per entry, plus AG/CC/CX fit marks | The verdict answers "should I use it"; fit marks answer "where does it run". |
| 7 | Compare holds two entries; a third replaces the oldest and says so | A two-column table stays readable on phones; the notice avoids a silent change. |
| 8 | Facet filters are multi-select and stored in the URL as comma lists | Links stay shareable; older single-value links still parse. |
| 9 | Home is My Setup; links that carry only filters open the Library | The landing answers "what am I running" while keeping existing shared links working. |
| 10 | Motion is native only: View Transitions, `@starting-style`, scroll-driven animation, `:has()` | No JavaScript animation library; everything sits behind `prefers-reduced-motion: no-preference`. |
