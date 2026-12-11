# RepoBench design system: Bench

Bench is a quiet, data-first system: hairline borders instead of shadows, one cobalt accent, system Latin with a self-hosted Sinhala face, and verdicts that use shape as well as colour.

## Files

| File | Holds |
| --- | --- |
| `reset.css` | A small reset in `@layer reset`, so every unlayered rule wins over it |
| `tokens.css` | The "RB Sinhala" `@font-face`, colour, radius, spacing, type-role and motion tokens for light (`:root`) and dark (`:root[data-theme="dark"]`), with per-script type values for `[lang|="en"]` and `[lang|="si"]` |
| `bench.css` | Every component style, the responsive rules, forced-colours support and all motion |
| `BrandAssets.tsx` | `RepoBenchLogo` and the `RepoBenchIcon` set |

`src/index.css` imports them in this order and is imported once from `src/main.tsx`:

```css
@import "./design-system/reset.css";
@import "./design-system/tokens.css";
@import "./design-system/bench.css";
```

Nothing loads from another origin. The Sinhala font is bundled from `src/assets/fonts/` and served from the site itself, so the strict CSP in `index.html` (`style-src 'self'`, `font-src 'self'`) stays as it is. Bar widths are set through React's `style` prop, which writes through the CSSOM and is allowed by that CSP.

## Tokens

| Role | Light | Dark |
| --- | --- | --- |
| Canvas / surface / elevated | `#F7F7F5` / `#FFFFFF` / `#F1F1EE` | `#0B0B0C` / `#121214` / `#19191C` |
| Border subtle (hairlines) / control (inputs, off marks) | `#E3E3DE` / `#8A8A83` | `#26262A` / `#6C6C75` |
| Text 1 / 2 / 3 | `#141412` / `#4A4A45` / `#63635C` | `#EDEDEE` / `#B6B6BC` / `#8F8F97` |
| Accent / accent soft | `#2457C5` / `#EAF0FC` | `#7AA2FF` / `#172036` |
| Radar text / bg / border (unreviewed) | `#4C2C99` / `#F1EEFB` / `#8B78D6` | `#C8B8FF` / `#1E1830` / `#7E6BC4` |

Radii by role: chip 5, control 8, panel 12, sheet 16 and pill 999 px (`--rb-radius-sm/md/lg` remain as aliases). The only shadow is `--rb-shadow-overlay`, used by overlays (drawer, palette, compare tray).

## Verdicts

Put `data-verdict="install" | "conditional" | "reference" | "skip"` on an element and use `--verdict-bg`, `--verdict-border` and `--verdict-text` inside it. `VerdictGlyph` draws the shape: install is filled, conditional is half, reference is a ring, skip is a cross. `FitMarks` shows AG / CC / CX, filled when the entry lists that platform.

## Type

Set type with a role, never a raw px size: `font: var(--rb-type-label)`. Follow it with `font-variant-numeric: tabular-nums` where figures must align, because the `font` shorthand resets it.

| Role | Use | EN size / line | සිංහල size / line | Weight EN / SI |
| --- | --- | --- | --- | --- |
| `caption` | counts, meta, hints | 12 / 16 | 13 / 22 | 500 / 500 |
| `label` | pills, buttons, tabs, table heads | 13 / 18 | 14 / 24 | 550 / 550 |
| `body-sm` | panel notes, table cells | 13 / 20 | 14 / 24 | 400 / 400 |
| `body` | running text | 14 / 22 | 15 / 27 | 400 / 400 |
| `lede` | page intros, detail tagline | 16 / 26 | 17 / 30 | 400 / 400 |
| `title-sm` | panel and section heads | 15 / 22 | 16 / 26 | 650 / 600 |
| `title` | card titles, dialog title | 20 / 26 | 21 / 30 | 650 / 600 |
| `display` | page h1 | clamp(28, 3.2vw, 36) / 1.15 | clamp(26, 3vw, 32) / 1.4 | 650 / 600 |
| `mono` | slugs, commands, `kbd`, ids | 12 / 18 | never carries Sinhala | 500 |

For emphasis inside a role use `--rb-weight-strong` (650, or 600 in Sinhala) or `--rb-weight-semibold` (600). Roles are rebuilt at every `[lang]` boundary, so an English island on a Sinhala page keeps English metrics.

Sinhala rules: 13 px minimum, no letter-spacing, no uppercase, no italic, headings at 600 at most. Mono is for Latin identifiers only; counts and meta lines use `.meta` (sans, tabular figures). Keep technical terms in English inside Sinhala strings.

Sinhala glyphs come from "RB Sinhala", a subset of Noto Sans Sinhala (SIL OFL 1.1) limited to U+0D80-0DFF and U+200C-200D, so Latin always renders in the system face. A Sinhala label on an English page (the language switch) uses `--rb-font-system`, so English readers never download the font.

## Targets and focus

Controls are 40 px tall on desktop and 44 px on coarse pointers; pills are 32 px (40 px on touch, 44 px on small screens). Focus is a 2 px accent ring with a 2 px offset.

## Motion

All motion is native CSS and sits inside `@media (prefers-reduced-motion: no-preference)`:

- Dialogs enter with `@starting-style` and leave with an `rb-out-*` animation that `Modal` waits for before closing. With reduced motion there is no animation, so it closes at once.
- Tab, view and sort changes run inside `document.startViewTransition` (see `useAppState`), with `main` named `rb-content`.
- The header hairline fades in with a scroll-driven animation where `animation-timeline` is supported.
- Coverage bars, the compare tray and disclosure panels use `@starting-style` entries.

No JavaScript animation library is used.

## Small screens

Under 720 px the detail drawer becomes a bottom sheet, filter pills become one horizontally scrolling strip, and the Library matrix hides the stars and description columns (the drawer carries them).
