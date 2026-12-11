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

## 2026-12-11: Bench 2, slice 1 (token foundation)

| # | Decision | Why |
| --- | --- | --- |
| 11 | Self-host Noto Sans Sinhala as "RB Sinhala": variable woff2 (weight 400 to 700), subset to U+0D80-0DFF and U+200C-200D, `font-display: swap`, `size-adjust: 94%`, bundled from `src/assets/fonts/`. Reverses decision 5 for Sinhala only; Latin stays in the system face | Sinhala now looks the same on Windows, Android and macOS. `unicode-range` keeps the file off pages that draw no Sinhala, and the CSP already allows `font-src 'self'`. The OFL licence travels in the font's name table. |
| 12 | Type is set with role tokens (`caption`, `label`, `body-sm`, `body`, `lede`, `title-sm`, `title`, `display`, `mono`) that carry a size, line height and weight per script | Sinhala gets one step more size and taller lines everywhere, not only in body text. No component sets a raw px font size. |
| 13 | Mono is for Latin identifiers only (slugs, ids, `kbd`, commands, fit marks); counts and meta lines use `.meta` in the sans stack with tabular figures | Mono faces have no Sinhala glyphs, so Sinhala in mono fell back to a mismatched face. |
| 14 | Verdict labels stay English in both languages; the Sinhala meaning is the badge tooltip | Technical terms match the README and audit prompts, and badges keep one width. |
| 15 | Tailwind is removed; a layered reset in `reset.css` replaces its preflight | No utility classes were used. Computed styles were identical before and after across nine views. |
| 16 | `taxonomy.ts` holds labels only; colour lives in `tokens.css`. New roles: `--rb-border-control` (inputs and off marks, 3.47:1 light, 3.60:1 dark) and `--rb-radar-*` for unreviewed candidates | One source of colour, and form controls and off marks meet the 3:1 non-text contrast minimum. |
