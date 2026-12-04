# RepoBench design system

## Install and preview

Copy this directory into `src/design-system/` and copy `public/favicon.svg` into your Vite app's `public/` directory. React and Tailwind CSS v4 provide the existing runtime and build tooling. The design system adds no packages or network-loaded assets.

Use this order at the top of `src/index.css`. Import `index.css` once from `src/main.tsx`.

```css
@import "tailwindcss";
@import "./design-system/tokens.css";
@import "./design-system/backgrounds.css";
@import "./design-system/components.css";
@import "./design-system/animations.css";

body {
  background: var(--rb-bg-canvas);
  color: var(--rb-text-primary);
  font-family: var(--rb-font-body);
  line-height: var(--rb-leading-body);
}

:where([lang]) { font-family: var(--rb-font-body); }
:where(code, pre, kbd, samp) { font-family: var(--rb-font-mono); }
:focus-visible { outline: 2px solid var(--rb-border-focus); outline-offset: 3px; }
```

Add the favicon inside the document head. Vite resolves `%BASE_URL%` for local development and the `/repobench/` GitHub Pages deployment. The favicon follows the browser's color scheme.

```html
<link rel="icon" type="image/svg+xml" href="%BASE_URL%favicon.svg" />
```

Run `npm run dev` to see the design system in the live catalog. Use `npm run build` to produce the static site.

## Theme and type

Set `data-theme` on `<html>`. RepoBench's `ThemeToggle` reads the system preference and persists a manual choice in `localStorage`.

```ts
export function applyTheme(theme: 'light' | 'dark') {
  document.documentElement.dataset.theme = theme
}
```

Set `document.documentElement.lang` to `'en'` or `'si'` when the language changes. Use `lang="en"` on English-only fragments in Sinhala mode. `:lang(si)` applies the Sinhala-first fallback stack, looser tracking, and taller line heights. On an offline device, Sinhala text uses the installed fonts and the browser's script fallback. Give labels room to wrap and use `min-height` on controls with bilingual text.

| Use | Tokens and classes |
| --- | --- |
| Canvas, card, raised control, translucent header | `bg-rb-canvas`, `bg-rb-surface`, `bg-rb-elevated`, `bg-rb-glass` |
| Dividers and borders | `border-rb-line`, `--rb-border-strong`, `--rb-border-focus` |
| Body, quiet copy, code | `font-rb-body`, `text-rb-secondary`, `text-rb-muted`, `font-rb-mono` |
| Section and display type | `--rb-text-section`, `--rb-text-hero`, `--rb-leading-heading` |
| Verdict | Add `data-verdict="install"`, `"conditional"`, `"skip"`, or `"reference"`. Use `--rb-verdict-bg`, `--rb-verdict-border`, and `--rb-verdict-text` on that element or its children. |

## Component recipes

### Header and hero

```tsx
import { RepoBenchLogo } from '../design-system/BrandAssets'
import { EditorialHero } from '../design-system/EditorialHero'

export function CatalogMasthead() {
  return (
    <>
      <header className="site-header" id="top">
        <div className="page-width header-inner">
          <a className="brand" href="#top"><RepoBenchLogo variant="full" size={30} /></a>
          <nav className="header-nav"><a href="#catalog-heading">Catalog</a></nav>
        </div>
      </header>
      <main className="page-width catalog-main">
        <EditorialHero
          eyebrow="The open-source field guide"
          title="Find the tools"
          emphasis="worth running."
          description="A bilingual guide to AI repositories, agent skills, MCP servers, and personas."
          action="Explore the catalog"
          href="#catalog-heading"
        />
        <section className="catalog" aria-labelledby="catalog-heading">
          <h2 id="catalog-heading" tabIndex={-1}>Catalog</h2>
        </section>
      </main>
    </>
  )
}
```

Use `variant="mark"` for a logo without the wordmark. `RepoBenchIcon` provides the matching control and catalog icons. `EditorialHero` includes the wallpaper and SVG artwork. To build your own composition, place `.rb-bg-grid` and `.rb-bg-spotlight` on separate decorative layers and apply `.rb-bg-noise` to the parent. The grid and spotlight are both `background-image` utilities.

### FilterBar and RepoCard

Use `aria-pressed` for quick filters and share the value with the associated select. Use `.rb-card-enter` and `.rb-card-interactive` on the card and retain the native button for keyboard interaction. In RepoBench, the existing `useRepoFilters` hook drives both controls and preserves query-string deep links.

```tsx
export function InstallQuickFilter({ active, toggle }: { active: boolean; toggle: () => void }) {
  return (
    <button className="rb-story-pill" type="button" data-verdict="install" aria-pressed={active} onClick={toggle}>
      <span className="verdict-dot" aria-hidden="true" /> Install
    </button>
  )
}

export function CatalogCard({ name, tagline, open }: { name: string; tagline: string; open: () => void }) {
  return (
    <article className="repo-card rb-card-enter rb-card-interactive">
      <h3><button className="card-button" type="button" aria-haspopup="dialog" onClick={open}>{name}</button></h3>
      <p className="card-tagline">{tagline}</p>
    </article>
  )
}
```

The first eight `.repo-card` siblings get a capped stagger. For another group, set `--rb-stagger-index` in CSS on the relevant children. Add `.rb-copy-pop` to the confirmation label only after copying succeeds. Give that label a new React key on each successful copy to replay it while keeping focus on the button.

### RepoDetailModal

RepoBench uses both motion classes on its shared native dialog. `showModal()` places it in the top layer and makes the page underneath inert. The modal wrapper restores focus on close. The CSS uses a centered panel above `36rem` and a bottom sheet at smaller sizes.

```tsx
import { useEffect, useId, useRef, type ReactNode } from 'react'

export function RepositoryDialog({ title, children, onDismiss }: {
  title: string
  children: ReactNode
  onDismiss: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current!
    const opener = document.activeElement
    element.showModal()
    heading.current?.focus()
    return () => {
      element.close()
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus()
    }
  }, [])

  return (
    <dialog
      ref={dialog}
      className="repo-dialog rb-modal-backdrop rb-modal-panel"
      aria-labelledby={titleId}
      onCancel={(event) => { event.preventDefault(); onDismiss() }}
      onClick={(event) => { if (event.target === event.currentTarget) onDismiss() }}
    >
      <div className="dialog-content">
        <div className="dialog-controls"><button className="secondary-button" type="button" onClick={onDismiss}>Close</button></div>
        <h2 className="dialog-title" id={titleId} ref={heading} tabIndex={-1}>{title}</h2>
        {children}
      </div>
    </dialog>
  )
}
```

Mount the dialog when selected and unmount it in `onDismiss`. Motion uses opacity and transforms, and `prefers-reduced-motion: reduce` disables both entry and exit effects. The production CSP permits the compiled CSS and SVG favicon via `'self'` and the embedded grain via `img-src 'self' data:`. The bundled catalog and design render from a local copy of the build without an internet connection.
