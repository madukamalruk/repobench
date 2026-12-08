---
name: analyze-and-add-repo
description: Analyze an AI repository, skill, MCP server, tool, or character against the user's actual Antigravity/Claude/Codex setup, add or update its bilingual RepoBench entry, and provide a setup-ready summary. Use when the user shares a GitHub, Instagram, YouTube, or other discovery link to catalog in RepoBench.
---

# Analyze and Add a RepoBench Entry (Personalized to User's Setup)

## 1. Resolve & Compare Against the User's Actual Setup
- Read `AGENTS.md`, `src/data/schema.ts`, `src/data/taxonomy.ts`, and scan existing `src/data/repos/*.json` (especially `status: "active"` and `verdict: "install"` / `"conditional"` entries) to know what is **already installed** in the user's Antigravity + Claude Code + Codex workflow.
- Inspect the upstream repo (`gh api` / README / releases / code) to verify what it **actually** does beneath social-media hype: stars, license, version, dependencies, disk/GPU footprint, and supported platforms (`antigravity`, `claude-code`, `codex`, `cursor`, `windsurf`, `cli`, `web-library`).
- Compare directly against the user's stack and hardware constraints:
  - Does it **overlap or duplicate** an already-installed skill/MCP (e.g., `superpowers`, `impeccable`, `security-audit-skill`, `agent-reach`, `context7`, `chrome-devtools-mcp`, `KiCAD-MCP-Server`, `stm32-mcp`, etc.)?
  - Is it **bloat / irrelevant** to coding, web, EE/robotics, or academic workflows?
  - Should the user install the **whole thing**, use it **conditionally** (e.g., standalone on a non-system drive for multi-GB weights, lean mode without cookie copying), or **cherry-pick only specific ideas/patterns**?

## 2. Classify & Write Bilingual Content (`en` + Natural `si`)
- Assign `category`, `entryType` (`skill`, `repo`, `mcp`, `character`, `tool`), `verdict` (`install`, `conditional`, `skip`, `reference`), `status` (`active`, `tried`, `saved`, `archived`), and optional `tokenCost` (`zero` | `on-demand` | `always-on` | `heavy`) to track context-window and bloat impact.
- An `active` entry also needs a `domain` (`agent-workflows`, `ui-design`, `security`, `hardware-ee`, `research`, `platform-media`); the My Setup page groups coverage by it.
- When the entry duplicates or overlaps something already in the catalog, add `overlapsWith: [{ "id": "<other-id>", "kind": "duplicate" | "overlap" | "partial" }]` and write `overlap` in both `en` and `si` saying which one to keep. The id must exist; tests reject unknown or self links.
- **`bilingual.en`:** Crisp, no-BS engineering verdict grounded in workflow fit, overlap, resource cost, and security.
- **`bilingual.si`:** Write **natural, conversational Sinhala + English technical mix** (matching how Sri Lankan engineers speak — NOT stiff machine-translated Sinhala). Keep all technical terms, CLI commands, identifiers, and concepts in English (e.g., *"දැනටමත් security-audit skill එක තියෙන නිසා මේක duplicate bloat එකක් — skip කරන්න"*, *"සම්පූර්ණ repo එකම දාන්න එපා, වැදගත් pattern ටික විතරක් ගත්තම ඇති"*).
- Complete `tagline`, `overview`, `verdictReason`, `capabilities`, `bestFor`, and `watchOutFor` in both `en` and `si`, plus `install` blocks only when actually recommended.

## 3. Public-Repo Privacy Sanitization (Strict)
- Even though the verdict is tailored to the user's setup, **NEVER** put personal local machine paths (e.g., `C:\Users\maduk\...`, personal drive letters), private usernames, API keys, tokens, or internal/unpublished project details into `src/data/repos/*.json`.
- Express environment/storage advice generically in the JSON (e.g., *"Use a dedicated non-system drive venv (~3 GB weights)"*, *"Overlaps with existing security-audit workflow"*).

## 4. Save, Verify & Deliver Setup-Chat Summary
1. Save as `src/data/repos/<id>.json` (filename matching `id`).
2. Run `npm run test`, `npm run lint`, and `npm run build` (`$env:GITHUB_PAGES = 'true'; npm run build`).
3. Scan staged/modified diffs for secrets or personal paths.
4. In the chat reply to the user:
   - Summarize in natural Sinhala+English: **What it actually is**, **Comparison with your current setup** (overlap/bloat/value), **Verdict**, and **Whether to install / cherry-pick / skip**.
   - If it's worth installing or cherry-picking, include a **copy-paste-ready prompt/instruction block** the user can paste straight into their **Antigravity Setup chat** to install/configure it cleanly.
   - Ask for explicit approval before running `git push`.
