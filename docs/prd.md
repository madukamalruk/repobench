# RepoBench — Product Requirements Document (PRD)

## 1. Problem Statement & Goals
Developers and AI engineers discover dozens of GitHub repositories, AI agent skills, MCP servers, and AI character/persona prompts daily via Instagram, YouTube, and developer feeds. Most are hyped in short-form videos without clear context on:
- What the repo *actually* does beneath the marketing hype.
- Whether it fits a real multi-agent workflow (**Antigravity**, **Claude Code**, **Codex**, **Cursor**, **CLI**).
- Whether it is safe, lightweight, and worth installing—or bloat/irrelevant to skip.

**RepoBench** solves this by providing a **public, bilingual (`EN` ↔ `සිංහල + EN`) curated repository & skill benchmark catalog** hosted on GitHub Pages. Whenever a link is shared in chat with Antigravity, Antigravity performs a deep engineering analysis and adds a schema-validated JSON entry to the repo, which auto-deploys to GitHub Pages upon `git push`.

### Core Goals
1. **High-Signal Engineering Verdicts:** Cut through social media hype with clear verdicts (`✅ INSTALL`, `⚠️ CONDITIONAL`, `❌ SKIP`, `🔖 REFERENCE`), star/license metadata, and practical caveats (disk usage, hardware requirements, security/cookie risks).
2. **Bilingual Clarity (`EN` | `සිංහල + EN`):** Every entry has both clean English-only text and natural Sinhala + English technical explanations, switchable site-wide via a single toggle.
3. **Structured Categorization & Multi-Platform Mapping:** Filter by Category (10 domains), Target Platform (`Antigravity`, `Claude Code`, `Codex`, `Cursor`, `Windsurf`, `CLI`, `Web/Library`), Entry Type (`Skill`, `Repo`, `MCP`, `Character`, `Tool`), Verdict, and Personal Status (`Active`, `Tried`, `Saved`, `Archived`).
4. **Zero-Friction Maintenance:** Adding a new analyzed repo requires only adding a single validated JSON file in `src/data/repos/<slug>.json`—no database or CMS required.

---

## 2. Target Users & Operating Environment
- **Primary Maintainer:** Maduka (UoM EE Undergraduate, Embedded/Robotics & Full-Stack Builder) using Antigravity / Claude Code / Codex to analyze and log discovered repos.
- **Public Visitors:** Developers, students, and Sri Lankan tech learners browsing curated AI skills, repos, and Sinhala+English technical breakdowns.
- **Hosting:** Public GitHub repository (`repobench`) + **GitHub Pages** (static SPA deployed via GitHub Actions).

---

## 3. v1 Scope & Acceptance Criteria

| Feature | Acceptance Criteria |
|---|---|
| **Bilingual Language Toggle (`EN` / `සිංහල + EN`)** | Header toggle switches all UI labels and entry content (`tagline`, `verdictReason`, `capabilities`, `bestFor`, `watchOutFor`) instantly without page reload; preference persists in `localStorage`. |
| **Schema-Validated Repo Data** | Every entry in `src/data/repos/*.json` is validated against a strict Zod schema in `npm run test` and `npm run build`; invalid entries fail fast with clear error messages. |
| **Catalog Search & Multi-Facet Filters** | Instant client-side search across name, tagline, capabilities, and tags; filterable by Category, Platform, Entry Type, Verdict, and Status; filters sync with URL query params. |
| **Repo Verdict Cards & Detail Drawer/View** | Cards display Repo Name, Stars, License, Category, Platform badges, Verdict badge, Status badge, and bilingual tagline. Clicking opens a full detail view with capabilities, "Best For", "Watch Out For", source repo link, and one-click copy install commands. |
| **Seeded Real-World Entries** | Includes 4 initial real analyzed entries (`Panniantong/agent-reach`, `k2-fsa/OmniVoice`, `sherlock-project/sherlock`, `higgsfield-ai/higgsfield`) demonstrating `CONDITIONAL`, `SKIP`, and `INSTALL`/`REFERENCE` patterns. |
| **GitHub Pages CI/CD** | GitHub Actions workflow builds (`vite build` with correct base path) and deploys to GitHub Pages on push to `main`. |

---

## 4. Explicit Non-Goals (Out of Scope for v1)
- Automated scraping of Instagram, YouTube, or X links.
- User authentication, login, or public user submissions.
- Backend database or server-side API.
- Automated live GitHub API polling on every page load (metadata is captured at analysis time to avoid rate limits and keep the site 100% static).

---

## 5. Non-Functional Requirements (Security, Privacy & Performance)
- **Public Repo Privacy Hygiene:** Because `repobench` is public, **never** store personal machine paths (e.g., `C:\Users\maduk\...`), local usernames, private credentials, API keys, or internal/unpublished org notes in `src/data/repos/*.json` or anywhere in the repo.
- **Secrets Hygiene:** `.gitignore` must ignore `.env*` (except `!.env.example`) and `.claude/settings.local.json`. Pre-commit secret scan required.
- **Performance & A11y:** Static bundle with fast initial render, keyboard-accessible filters/modals, and crisp responsive layout on desktop and mobile.
- **Design Quality:** Clean, high-contrast engineering catalog aesthetic (following `impeccable` UI standards—no generic SaaS/AI slop).

---

## 6. Risks, Assumptions & Open Questions
- **Risk — GitHub Pages SPA Routing:** Direct links to subpaths on GitHub Pages can 404 without HashRouter or query-param state. *Mitigation:* Use query-parameter state (`?repo=<slug>&lang=si&cat=...`) on the root index so every shareable URL works natively on GitHub Pages with zero 404s.
- **Open Question (TBD):** Confirm exact GitHub username (`madukamalruk`) and whether a custom domain will be attached later (defaults to `https://madukamalruk.github.io/repobench/`).
