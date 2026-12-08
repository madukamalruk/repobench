# RepoBench

> **Personal AI Tooling Bench & Bilingual Setup Radar (`EN` | `සිංහල + EN`)**  
> A lean, schema-validated workbench for auditing AI repositories, agent skills, MCP servers, and hardware/EE tools against a real **Antigravity + Claude Code + Codex** setup — cutting through social-media hype before anything bloats context windows or disk space.

🌐 **Live Site:** [www.madukamalruk.com.lk/repobench](https://www.madukamalruk.com.lk/repobench) · **GitHub Pages Mirror:** [madukamalruk.github.io/repobench](https://madukamalruk.github.io/repobench/)

RepoBench එකෙන් Instagram, YouTube, සහ GitHub හරහා හමුවෙන AI tools, skills, සහ MCP servers ඇත්තටම කරන දේ, **Token / Bloat cost** එක, දැනට තියෙන tools එක්ක overlap වෙනවද කියන එක, සහ install කරන්න කලින් පරිස්සම් වෙන්න ඕන කරුණු **English** හෝ **සිංහල + EN** වලින් බලාගන්න පුළුවන්.

---

## Core Views

- **Setup (Home):** Platform coverage across **Antigravity**, **Claude Code**, and **Codex**, a 6-domain coverage map highlighting gaps, **Overlap watch** pairs, **Token & bloat budget** (`On-demand`, `Zero context`, `Always-on`, `Skipped bloat`), conditional on-demand tools, and **Ready to adopt** commands.
- **Library:** Switch cleanly between **Matrix** (verdict-grouped with AG/CC/CX fit marks, token cost, and overlap notes), **Buckets** (by category with verdict distribution bars), and **Cards**, powered by multi-select pills and URL-synced search/sorting.
- **Detail Drawer:** Verdict rationale, full overview, capabilities, best-fit, caveats, token-cost chip, recorded overlaps, `J`/`K` keyboard stepping, and 1-click **Add to compare** (renders as a bottom sheet on mobile).
- **Compare:** Side-by-side comparison of any two entries with differing rows highlighted, an **Only differences** toggle, and **Copy as Markdown**.
- **Radar (Daily Automated Feed):** Dedicated unreviewed trending feed populated automatically by GitHub Actions ([`radar.yml`](.github/workflows/radar.yml)) with `stars/day` velocity, license/spike/thin-description flags, topic filters, and 1-click **Copy audit prompt** to vet candidates before adding them to the Library.
- **Command Palette (`Ctrl K` or `/`):** Instant jump to any entry or tab, plus token filters (`verdict:install on:cx cat:security-osint status:active`).

---

## Verdict & Token Budget System

| Verdict | Meaning |
| --- | --- |
| **Install** | Fits the workflow cleanly with acceptable setup/token cost and permissions. |
| **Conditional** | Useful under explicit limits (e.g., on-demand only, isolated non-system drive venv, no cookie copying). |
| **Skip** | Context bloat, duplicate overlap, weak fit, or mismatched cluster/hardware requirements. |
| **Reference** | Zero-context study or architecture reference — do not install into agent config. |

| Token Cost | Context Impact |
| --- | --- |
| **Zero context** | Standalone CLI, external binary, or reference repo (0 agent prompt tokens). |
| **On-demand** | Lazy-loaded skill or disabled-by-default plugin triggered only when needed. |
| **Always-on** | Loaded on every turn (kept strictly minimal). |
| **Heavy bloat** | Large multi-skill bundle or noisy schema footprint (intentionally skipped). |

---

## Automated Daily Radar

[`.github/workflows/radar.yml`](.github/workflows/radar.yml) runs [`scripts/radar.ts`](scripts/radar.ts) daily at `03:00 UTC` (and on manual `workflow_dispatch`):

1. Searches GitHub for fast-moving repos across agent-tooling topics (`mcp`, `mcp-server`, `claude-code`, `claude-skills`, `agent-skills`, `codex`, `ai-agents`).
2. Deduplicates against both the curated Library (`src/data/repos/*.json`) and previously archived Radar dates — keeping each repo under its original `discoveredDate` while refreshing live star counts (up to 40 new discoveries per day, 30-day rolling history).
3. Flags `star-spike`, `no-license`, and `thin-description` noise, groups candidates day-by-day in [`src/data/radar-candidates.json`](src/data/radar-candidates.json), and runs `npm ci`, tests, lint, and `GITHUB_PAGES=true npm run build` to deploy the refreshed **Radar** tab automatically.

Run Radar manually with Node 22.18+:

```bash
node scripts/radar.ts src/data/radar-candidates.json
```

---

## Dev Pulse Telegram Bot

[`.github/workflows/devpulse.yml`](.github/workflows/devpulse.yml) runs [`scripts/devpulse-bot.ts`](scripts/devpulse-bot.ts) twice daily (`04:00 UTC` / 9:30 AM IST and `14:00 UTC` / 7:30 PM IST). It selects up to 5 clean, unposted trending repos from `radar-candidates.json`, fetches their README excerpts, generates a natural Sinhala + English overview and feature bullets via **Gemini 3.5 Flash-Lite**, and posts them to the **Dev Pulse** Telegram channel while recording sent IDs in [`src/data/devpulse-posted.json`](src/data/devpulse-posted.json) so duplicates never occur.

Required **GitHub Repository Secrets** (**Settings → Secrets and variables → Actions**):
- `GEMINI_API_KEY` — Google AI Studio API key
- `TELEGRAM_BOT_TOKEN` — Telegram Bot token from `@BotFather` (bot added as Channel Admin)
- `TELEGRAM_CHAT_ID` — Channel username (e.g. `@devpulse_channel`) or numeric `-100...` chat ID

Preview locally without posting:

```bash
node scripts/devpulse-bot.ts --dry-run
```

---

## Run & Verify Locally

Requires **Node.js 22+**.

```bash
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start local Vite dev server. |
| `npm run test` | Run Vitest unit & UI integration tests + Zod schema validation across all `src/data/repos/*.json` and `radar-candidates.json`. |
| `npm run lint` | Run ESLint across the codebase. |
| `npm run build` | Type-check (`tsc --noEmit`) and build the static bundle into `dist/`. |

---

## Adding or Updating a Curated Entry

Each vetted entry lives at `src/data/repos/<id>.json` (filename must match `id`) and is validated against [the Zod schema](src/data/schema.ts) and [the taxonomy](src/data/taxonomy.ts). Use the workspace skill [`.agents/skills/analyze-and-add-repo/SKILL.md`](.agents/skills/analyze-and-add-repo/SKILL.md) (or copy an audit prompt directly from the **Radar** tab):

1. Inspect the upstream repo for actual capability, token/disk cost, and setup overlap.
2. Write complete `bilingual.en` and natural conversational `bilingual.si` sections (keeping CLI commands and identifiers in English).
3. Never commit personal local machine paths, secrets, or tokens.
4. Verify with `npm run test`, `npm run lint`, and `$env:GITHUB_PAGES = 'true'; npm run build`.
