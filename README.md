# RepoBench

> **Cut through social-media hype with high-signal engineering verdicts.**  
> A curated, bilingual (**EN** | **සිංහල + EN**) catalog of AI repositories, agent skills, MCP servers, tools, and personas — built for **Antigravity**, **Claude Code**, **Codex**, **Cursor**, **Windsurf**, and CLI workflows.

🌐 **Live Catalog:** [madukamalruk.github.io/repobench](https://madukamalruk.github.io/repobench/)

RepoBench එකෙන් Instagram, YouTube, සහ GitHub හරහා හමුවෙන AI tools, skills, සහ repos ඇත්තටම කරන දේ, ගැළපෙන platforms, සහ install කරන්න කලින් සැලකිලිමත් විය යුතු කරුණු **English** හෝ **සිංහල + EN** වලින් බලන්න පුළුවන්.

---

## Key Features

- **My Setup (home):** What is active across Antigravity, Claude Code and Codex: platform coverage, a domain-by-platform coverage map with gaps, an overlap watch, conditional tools to run on demand, and Install verdicts not yet adopted.
- **Library:** Matrix (grouped by verdict, with AG/CC/CX fit marks and overlap notes), Buckets (by category, with a verdict distribution) and Cards. Multi-select pills, instant search and three sort orders, all synced to the URL.
- **Detail drawer:** Verdict reasoning, setup commands, recorded overlaps, J/K to step through the list, and Add to compare. Becomes a bottom sheet on phones.
- **Compare:** Two entries side by side with differing rows marked, an Only differences toggle, and Copy as Markdown.
- **Command palette (`Ctrl K` or `/`):** Jump to any entry, or narrow with tokens such as `verdict:install on:cx cat:security-osint status:active` and apply them to the Library.
- **Bilingual Toggle (`EN` ↔ `සිංහල + EN`):** Instant client-side language switching persisted in `localStorage` and shareable via `?lang=si`.
- **High-Signal Verdicts:** Every entry gets a clear engineering verdict (`Install`, `Conditional`, `Skip`, or `Reference`) with practical caveats (disk usage, hardware requirements, cookie/security risks).
- **Shareable Deep Links:** Open any entry directly in either language (e.g., `?repo=agent-reach&lang=si`); older filter-only links still land in the Library.
- **Schema-Validated Catalog:** Every entry in `src/data/repos/*.json` is validated at test and build time via [Zod](src/data/schema.ts), including cross-entry checks on `overlapsWith` links.

---

## Verdict System

| Verdict | Meaning |
| --- | --- |
| **Install** | Fits the agent/dev workflow cleanly with acceptable setup cost and permissions. |
| **Conditional** | Useful under explicit constraints (e.g., standalone venv, lean mode, no cookie copying). |
| **Skip** | High bloat, weak workflow fit, or mismatched hardware/cluster requirements. |
| **Reference** | Worth bookmarking for patterns, architecture ideas, or documentation. |

---

## Run Locally

Requires **Node.js 22+**.

```bash
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite development server. |
| `npm run test` | Run Vitest unit tests + Zod schema validation on all `src/data/repos/*.json`. |
| `npm run lint` | Run ESLint across the codebase. |
| `npm run build` | Type-check (`tsc --noEmit`) and build the production bundle into `dist/`. |

---

## Adding or Updating an Entry

Each catalog entry is a single JSON file at `src/data/repos/<id>.json` (filename must match `id`), auto-loaded by Vite and validated against [the Zod schema](src/data/schema.ts) and [the taxonomy](src/data/taxonomy.ts).

This workspace includes an Antigravity skill at [`.agents/skills/analyze-and-add-repo/SKILL.md`](.agents/skills/analyze-and-add-repo/SKILL.md):

1. Share an Instagram, YouTube, or GitHub link in chat.
2. Inspect the upstream project (actual purpose, stars, license, version, supported platforms, and security/resource caveats).
3. Write complete `bilingual.en` and `bilingual.si` sections (keeping CLI commands, paths, and technical identifiers in English).
4. Keep entries safe for a public repository (no personal machine paths, no secrets or tokens).
5. Run `npm run test`, `npm run lint`, and `npm run build`, then push to `main` to trigger automatic deployment.

---

## GitHub Pages Deployment

The workflow at [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) automatically tests, lints, builds (`GITHUB_PAGES=true`), and deploys `dist/` on every push to `main`.

In the GitHub repository, set **Settings → Pages → Build and deployment → Source** to **GitHub Actions**.

---

## Radar (trending candidates)

[`.github/workflows/radar.yml`](.github/workflows/radar.yml) runs [`scripts/radar.ts`](scripts/radar.ts) every Monday (or on demand). It searches GitHub for young, recently pushed repos on agent-tooling topics, drops forks, archived, stale and already-catalogued repos, flags thin descriptions, missing licenses and star spikes, and uploads `trending-candidates.json` as an Actions artifact. Every candidate is `"status": "unreviewed"`. The workflow never commits, opens pull requests or changes the site; adding an entry stays a human step.

Run it locally with Node 22.18 or newer (no install needed):

```bash
node scripts/radar.ts
```

The output goes to `radar-out/`, which is gitignored. Set `GITHUB_TOKEN` in your environment only if you hit the API rate limit.
