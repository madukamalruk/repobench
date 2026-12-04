# RepoBench — Implementation Plan (Vertical Slices)

## Progress

- [x] Slice 1 — Repo, safety, and tooling setup
- [x] Slice 2 — Data schema, taxonomy, and seeded entries
- [x] Slice 3 — Catalog UI, language toggle, and filtering
- [x] Slice 4 — Detail dialog, setup commands, and shareable URLs
- [x] Slice 5 — GitHub Pages workflow and Antigravity workspace skill

All 5 slices are complete and verified. `.agents/skills/analyze-and-add-repo/SKILL.md` is placed in the workspace skills directory.

## Bench redesign (branch `feat/bench-redesign`)

- [x] Schema: `domain`, `overlapsWith` and bilingual `overlap`, with cross-entry link validation in tests and the build
- [x] Library: Matrix, Buckets and Cards views, multi-select pills, sort, compare tray
- [x] Detail drawer (J/K stepping, overlaps, add to compare), Compare page, command palette
- [x] My Setup home: platform coverage, domain coverage map, overlap watch, conditional and ready-to-adopt panels
- [x] Bench tokens and stylesheet, mobile bottom sheet, native motion behind `prefers-reduced-motion`
- [x] Radar: `scripts/radar.ts` and a weekly workflow that uploads an artifact only
- [ ] Owner review of the overlap backfill (three pairs) before merge

Decisions are recorded in [`decisions.md`](decisions.md).

## Slice 1 — Repo, Safety & Tooling Setup
- **Goal:** Initialize git, security/privacy `.gitignore`, Vite + React + TypeScript + Tailwind CSS v4 + Vitest + Zod, and verify a passing smoke test + build.
- **Files:** `.gitignore`, `.env.example`, `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/__tests__/smoke.test.ts`
- **Verification:** `git check-ignore -v .env .claude/settings.local.json`, `npm run test`, `npm run build`.
- **Size:** Small

## Slice 2 — Data Schema, Taxonomy & Seeded Real Entries
- **Goal:** Define the Zod schema (`src/data/schema.ts`), bilingual taxonomy (`src/data/taxonomy.ts`), loader (`src/data/index.ts`), and 4 real analyzed entries (`agent-reach`, `omnivoice`, `sherlock`, `higgsfield`) sanitized for a public repo.
- **Files:** `src/data/schema.ts`, `src/data/taxonomy.ts`, `src/data/index.ts`, `src/data/repos/*.json`, `src/__tests__/repos-schema.test.ts`
- **Verification:** `npm run test` validates every JSON entry against Zod schema and checks bilingual completeness; `npm run build` succeeds.
- **Size:** Medium

## Slice 3 — Core Catalog UI, Bilingual Toggle & Multi-Facet Filtering
- **Goal:** Build the clean engineering catalog UI: Header with `EN` / `සිංහල + EN` toggle (persisted + URL-synced), Summary Stats Strip, Search + Category + Platform + Verdict + Status filters, and responsive `RepoCard` grid.
- **Files:** `src/components/Header.tsx`, `src/components/StatsStrip.tsx`, `src/components/FilterBar.tsx`, `src/components/RepoCard.tsx`, `src/hooks/useRepoFilters.ts`, `src/App.tsx`
- **Verification:** `npm run test` (filter & language toggle tests), `npm run build`, and live visual check via `browser` subagent.
- **Size:** Medium

## Slice 4 — Repo Detail Modal, Install Commands & Shareable URLs
- **Goal:** Add `RepoDetailModal` with full bilingual breakdown (`What it actually is`, `Verdict`, `Capabilities`, `Best For`, `Watch Out For`), per-platform install/setup command blocks with one-click copy, and `?repo=<slug>` URL deep-linking.
- **Files:** `src/components/RepoDetailModal.tsx`, `src/components/CopyCommandButton.tsx`, `src/App.tsx`
- **Verification:** `npm run test`, `npm run build`, and interactive `browser` subagent verification (open modal, switch `EN` ↔ `සිංහල + EN`, copy command, reload deep-link URL).
- **Size:** Medium

## Slice 5 — GitHub Pages Deployment Workflow & Earned Project Skill
- **Goal:** Add `.github/workflows/deploy.yml` for GitHub Pages, configure `vite.config.ts` `base` path for `repobench`, add `README.md` with workflow guide, and create `.agents/skills/analyze-and-add-repo/SKILL.md` so future Instagram/YouTube repo links follow a consistent analysis & privacy-safe publishing pipeline.
- **Files:** `.github/workflows/deploy.yml`, `vite.config.ts`, `README.md`, `.agents/skills/analyze-and-add-repo/SKILL.md`
- **Verification:** `npm run test`, `npm run build` (with production base path), secret scan on staged diff, and ready for user-approved `git push`.
- **Size:** Small

---

## Risks & Open Questions
- **GitHub Pages base path** defaults to `/` for local work and switches to `/repobench/` when the workflow sets `GITHUB_PAGES=true`.
- **Public repo privacy** requires relative or generic paths and public metadata in every entry.
