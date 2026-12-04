# RepoBench design system: Bench

Bench is a quiet, data-first system: hairline borders instead of shadows, one cobalt accent, system fonts, and verdicts that use shape as well as colour.

## Files

| File | Holds |
| --- | --- |
| `tokens.css` | Colour, radius, spacing, type and motion tokens for light (`:root`) and dark (`:root[data-theme="dark"]`), plus `:lang(si)` type rules |
| `bench.css` | Every component style, the responsive rules, forced-colours support and all motion |
| `BrandAssets.tsx` | `RepoBenchLogo` and the `RepoBenchIcon` set |

`src/index.css` imports them in this order and is imported once from `src/main.tsx`:

```css
@import "tailwindcss";
@import "./design-system/tokens.css";
@import "./design-system/bench.css";
```

No fonts, images or scripts load from the network, so the strict CSP in `index.html` (`style-src 'self'`) stays as it is. Bar widths are set through React's `style` prop, which writes through the CSSOM and is allowed by that CSP.

## Tokens

| Role | Light | Dark |
| --- | --- | --- |
| Canvas / surface / elevated | `#F7F7F5` / `#FFFFFF` / `#F1F1EE` | `#0B0B0C` / `#121214` / `#19191C` |
| Border subtle / strong | `#E3E3DE` / `#8A8A83` | `#26262A` / `#6C6C75` |
| Text 1 / 2 / 3 | `#141412` / `#4A4A45` / `#63635C` | `#EDEDEE` / `#B6B6BC` / `#8F8F97` |
| Accent / accent soft | `#2457C5` / `#EAF0FC` | `#7AA2FF` / `#172036` |

Radii are 5, 8, 12 and 999 px. The only shadow is `--rb-shadow-overlay`, used by overlays (drawer, palette, compare tray).

## Verdicts

Put `data-verdict="install" | "conditional" | "reference" | "skip"` on an element and use `--verdict-bg`, `--verdict-border` and `--verdict-text` inside it. `VerdictGlyph` draws the shape: install is filled, conditional is half, reference is a ring, skip is a cross. `FitMarks` shows AG / CC / CX, filled when the entry lists that platform.

## Type

System sans for text and system mono for identifiers, counts and slugs. Sinhala text uses 15 px with a 1.8 line height, no letter-spacing and no uppercase. Keep technical terms in English inside Sinhala strings.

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
