# AGENTS.md — RepoBench

Public, bilingual (`EN` | `සිංහල + EN`) curated catalog of AI skills, GitHub repos, MCP servers, and AI characters/personas, with high-signal engineering verdicts.

## Tech Stack (Pinned)
- **Build & UI:** Vite 6+ + React 19+ + TypeScript 5+
- **Styling:** Plain CSS design system in `src/design-system/` (`reset.css`, `tokens.css`, `bench.css`); no Tailwind
- **Validation:** Zod (schema validation for `src/data/repos/*.json`)
- **Testing:** Vitest + Testing Library (unit & data schema validation)
- **Hosting:** GitHub Pages via GitHub Actions (static build, no Vercel)

## Commands
- `npm run dev` — Start local Vite dev server
- `npm run build` — Type-check (`tsc -b` / `tsc --noEmit`) and build production bundle
- `npm run test` — Run Vitest unit tests + Zod schema validation on all `src/data/repos/*.json`
- `npm run lint` — Run ESLint / formatting checks

## Architecture
- `src/data/schema.ts` — Zod schema & TypeScript types for repo entries, categories, platforms, verdicts, and bilingual fields
- `src/data/repos/*.json` — One JSON file per analyzed repo/skill/MCP/character (auto-loaded via `import.meta.glob`)
- `src/data/taxonomy.ts` — Category definitions, platform badges, verdict & status metadata (bilingual)
- `src/components/` — Focused UI components (Header + LanguageToggle, FilterBar, RepoCard, RepoDetailModal, StatsStrip)
- `docs/prd.md` · `docs/plan.md` · `docs/decisions.md` — Project specs, vertical-slice plan, and decision log

## Coding & Data Standards
- Keep components small, single-purpose, and accessible (keyboard navigation, `aria-*` labels).
- Every `src/data/repos/*.json` MUST include complete `en` and `si` (Sinhala + English technical mix) sections.
- Keep technical terms, CLI commands, file paths, and identifiers in English inside `si` text.

## Never Do (Strict)
- **NEVER** commit secrets, API keys, `.env` files, or `.claude/settings.local.json`.
- **NEVER** include personal local machine paths (e.g., `C:\Users\maduk\...`) or private/internal notes in `src/data/repos/*.json` (this is a public repo).
- **NEVER** run `git push` without explicit user approval.
- **NEVER** claim build/test success without running `npm run test` and `npm run build` after the final edit.
