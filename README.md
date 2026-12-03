# RepoBench

> **Cut through social-media hype with high-signal engineering verdicts.**  
> A curated, bilingual (**EN** | **සිංහල + EN**) catalog of AI repositories, agent skills, MCP servers, tools, and personas — built for **Antigravity**, **Claude Code**, **Codex**, **Cursor**, **Windsurf**, and CLI workflows.

🌐 **Live Catalog:** [madukamalruk.github.io/repobench](https://madukamalruk.github.io/repobench/)

RepoBench එකෙන් Instagram, YouTube, සහ GitHub හරහා හමුවෙන AI tools, skills, සහ repos ඇත්තටම කරන දේ, ගැළපෙන platforms, සහ install කරන්න කලින් සැලකිලිමත් විය යුතු කරුණු **English** හෝ **සිංහල + EN** වලින් බලන්න පුළුවන්.

---

## Key Features

- **Bilingual Toggle (`EN` ↔ `සිංහල + EN`):** Instant client-side language switching persisted in `localStorage` and shareable via `?lang=si`.
- **High-Signal Verdicts:** Every entry gets a clear engineering verdict (`Install`, `Conditional`, `Skip`, or `Reference`) with practical caveats (disk usage, hardware requirements, cookie/security risks).
- **Multi-Facet Filtering:** Instant search + filters for **Category**, **Platform**, **Entry Type**, **Verdict**, and **Status** synced with URL query parameters.
- **Shareable Deep Links:** Open any entry directly in either language (e.g., `?repo=agent-reach&lang=si`).
- **Schema-Validated Catalog:** Every entry in `src/data/repos/*.json` is validated at test and build time via [Zod](src/data/schema.ts).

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
