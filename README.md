<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark) and (prefers-reduced-motion: reduce)" srcset="assets/brand/creatorkit-studio-hero-static.svg" />
  <source media="(prefers-color-scheme: light) and (prefers-reduced-motion: reduce)" srcset="assets/brand/creatorkit-studio-hero-light.svg" />
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/creatorkit-studio-hero-animated.svg" />
  <source media="(prefers-color-scheme: light)" srcset="assets/brand/creatorkit-studio-hero-animated-light.svg" />
  <img src="assets/brand/creatorkit-studio-hero-animated.svg" alt="CreatorKit Studio — TUI-First AI Skill Packs, MCPs, System Plugins &amp; Creative Pipeline" width="100%" />
</picture>

<br />

<p>
  <img src="https://img.shields.io/badge/Skill_Packs-17_Curated-000000?style=for-the-badge" alt="17 Curated Skill Packs" />
  <img src="https://img.shields.io/badge/Verified_Skills-141_Skills-18181B?style=for-the-badge" alt="141 Verified Skills" />
  <img src="https://img.shields.io/badge/Tool_Plugins-13_YAML_Manifests-27272A?style=for-the-badge" alt="13 Tool Plugins" />
  <img src="https://img.shields.io/badge/License-GPLv3-3F3F46?style=for-the-badge" alt="GPL-3.0-or-later License" />
</p>

**A TUI-first toolkit for AI coding agents — bundling 17 curated skill packs (141 verified skills), AI auto-discovery (`creator-kit-autopilot`), 1-click MCP configs, 13 cross-platform tool plugins, local security scanners, and video/3D creation skills &amp; tools.**

[Install &amp; Launch TUI](#install--launch-tui) · [Skill Packs Overview](#skill-packs-overview) · [How to Pair Skills (Pro Playbooks)](#how-to-pair-skills-pro-playbooks) · [MCPs, Plugins &amp; Tools](#mcps-plugins--tools) · [Documentation Hub](#documentation-hub)

</div>

---

## Install & Launch TUI

Install `creator-kit` globally once, then launch the interactive full-screen TUI from any directory — no memorizing random CLI flags:

### Standalone Install (Recommended)

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash

# Windows PowerShell
irm https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.ps1 | iex
```

### Or Clone & Run Locally

```bash
git clone https://github.com/imdevanshrajesh/creator-kit.git ~/creator-kit
cd ~/creator-kit
./install.sh --local-source "$(pwd)"   # Installs global `creator-kit` command
```

### Launch the TUI

```bash
creator-kit
```

Inside the TUI:
- **First-Time Setup Wizard** automatically prompts for default install scope (**Global** by default or Project), AI agent (`antigravity` default, `codex`, `opencode`, `claude-code`), target directory, and optional `creator-kit-autopilot` installation (press `S` anytime to reconfigure)
- **`1`–`8`** jump between **Packs**, **Skills**, **Playbooks & Guide**, **MCPs**, **Tool Plugins & Security**, **Doctor & Repair**, **Apps**, and **Tools & Resources**
- **`Space`** multi-select skills or whole packs · **`Enter`** open or install · **`/`** live search
- **`a`** switch AI agent (`antigravity` · `codex` · `opencode` · `claude-code`) · **`s`** toggle `global` / `project` scope
- **`U`** update CreatorKit Studio directly from GitHub (`git pull --ff-only` for clones, or refreshes `~/.creator-kit`)
- **Doctor (`6`)** automatically catches and repairs broken installs, missing `SKILL.md` files, or symlinks

> Prefer direct commands for scripts/CI? `creator-kit install --pack autopilot --agent antigravity --scope global` (see [CLI Reference](#direct-cli-commands)).

---

## Skill Packs Overview

All 17 curated packs in [`catalog/skills.json`](catalog/skills.json) install cleanly via `--copy` (never symlinks) and verify `SKILL.md` placement automatically:

| Pack | Source | Count | What It Does | Best For |
| :--- | :--- | :---: | :--- | :--- |
| **`autopilot`** | [Local Core](skills/autopilot) | 2 | `creator-kit-autopilot` & `creator-kit-stack-advisor` — teaches AI agents to search CreatorKit Studio & auto-install needed skills per project | Automatic skill discovery & zero-manual setup |
| **`superpowers`** | [obra/superpowers](https://github.com/obra/superpowers) | 15 | Brainstorming, plans, subagents, worktrees, TDD, systematic debugging, code review & completion gates | End-to-end software engineering |
| **`anthropics`** | [anthropics/skills](https://github.com/anthropics/skills) | 14 | Official `docx`, `xlsx`, `pptx`, `pdf`, `skill-creator`, `mcp-builder`, `frontend-design`, `webapp-testing` | Office docs, custom skills & MCPs |
| **`ui-ux-pro-max`** | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | 7 | Searchable design palettes, font pairings, UX rules, design systems, slides & branding | Websites, dashboards & design tokens |
| **`taste-skill`** | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | 2 | Art direction & copywriting (`design-taste-frontend`, `taste-copywriting`) away from generic AI looks | High-craft frontend UI |
| **`hallmark`** | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | 1 | Anti-slop design discipline + automated browser viewport verification | Frontend polish & QA |
| **`caveman`** | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | 14 | Ultra-concise replies (`caveman`, `ultracave`, `megacave`), context compression & surgical edits | Cutting token cost 50–75% |
| **`archify`** | [tt-a1i/archify](https://github.com/tt-a1i/archify) | 2 | Turns plans, codebases, or PR diffs into standalone interactive HTML diagrams | Architecture & PR walkthroughs |
| **`last30days`** | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | 1 | Live 30-day trend research across Reddit, X, YouTube, HN, TikTok & GitHub | Research & trend briefs |
| **`humanizer`** | [blader/humanizer](https://github.com/blader/humanizer) | 1 | Removes AI writing clichés & robotic phrasing while preserving factual meaning | Writing, scripts & copy |
| **`marketingskills`** | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | 53 | Copywriting, CRO, technical & AI SEO, pricing, launch, paid ads, analytics, cold email & growth | Launches, GTM & marketing |
| **`planning-core`** | [mattpocock/skills](https://github.com/mattpocock/skills) | 3 | `grill-me` spec interrogation, `domain-modeling` (`GLOSSARY.md`/ADRs) & `improve-codebase-architecture` | Deep planning & refactoring |
| **`security`** | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | 1 | Multi-phase evidence-verified security review | Pre-release security audits |
| **`documentation`** | [Local Custom](skills/documentation/creator-kit-project-documentation) | 1 | `creator-kit-project-documentation` — codebase-grounded README/ARCHITECTURE/API docs | Repo documentation |
| **`animation`** | [Local](skills/animation/manim-development) · [remotion-dev/skills](https://github.com/remotion-dev/skills) | 2 | `manim-development` (Manim CE) & `remotion-best-practices` (React video) | Technical & motion graphics |
| **`blender-3d`** | [remi-kailli](https://github.com/remi-kailli/blender-procedural-animation-skill) · [Local](skills/animation/blender-web-gpu) | 11 | `procedural-blender-animation`, 9 `three-d-*` craft skills & `blender-web-gpu` (L4 OptiX) | 3D scenes & headless GPU renders |
| **`video-pipeline`** | [Local Core](.agents/skills) | 11 | `video-orchestrator` through `video-obsidian-archivist` (guiding skills for research, script, storyboard, Manim/Remotion/Blender, audio &amp; editing) | Video creation guidance |

---

## How to Pair Skills (Pro Playbooks)

Using skills individually helps; **chaining the right skills in order** gives professional-grade results without fighting conflicting instructions. See the full breakdown with exact prompts in **[`docs/skills-guide.md`](docs/skills-guide.md)**.

### 1. Shipping a Software Feature (Zero-Bug Loop)
```text
grill-me / brainstorming ─▶ writing-plans ─▶ archify ─▶ using-git-worktrees
  ─▶ test-driven-development ─▶ systematic-debugging (if stuck)
  ─▶ requesting-code-review ─▶ verification-before-completion ─▶ finishing-a-development-branch
```
- **Why this works**: `grill-me` + `brainstorming` resolve ambiguity before a single line is written; `archify` gives you a visual system check; `test-driven-development` + `verification-before-completion` prevent hallucinated "all tests pass" claims.

### 2. Building High-Craft Frontend UI (Zero AI Slop)
```text
ui-ux-pro-max (palette/type/UX rules) ─▶ design-system (tokens)
  ─▶ design-taste-frontend + frontend-design (components & layout)
  ─▶ taste-copywriting ─▶ humanizer (clean copy) ─▶ hallmark (visual & viewport audit)
```
- **Why this works**: `ui-ux-pro-max` locks the systematic tokens first so `design-taste-frontend` and `frontend-design` build cohesively instead of guessing random colors, and `hallmark` verifies the rendered result in a real browser.

### 3. Token-Efficient Coding Sessions
```text
caveman (or ultracave) + investigate-first ─▶ surgical-patch ─▶ verify-and-stop ─▶ caveman-commit
```
- **Rule of thumb**: Keep `caveman` on for coding, debugging, and terminal work (cuts output tokens 50–75% while keeping code exact). Turn it **off** for prose, marketing, or scripts — use `humanizer` there instead.

### 4. Live Research → Human Writing → Marketing Launch
```text
last30days ─▶ competitor-profiling + product-marketing ─▶ copywriting ─▶ humanizer
  ─▶ cro + seo-audit + ai-seo ─▶ launch + emails + social
```
- **Why this works**: `last30days` surfaces real current sentiment from Reddit/X/HN/YouTube; `product-marketing` anchors positioning; `humanizer` removes AI tells before `cro` and `seo-audit` polish conversion and search.

### 5. Office Deliverables, Diagrams & Extending Your Agent
```text
doc-coauthoring ─▶ docx / xlsx / pptx / pdf   (from anthropics)
archify / archify-pr + creator-kit-project-documentation
skill-creator / mcp-builder                   (build & benchmark new skills or MCPs)
```

### 6. CreatorKit 10-Stage Video & 3D Studio
```text
video-orchestrator ─▶ video-research + last30days ─▶ video-scriptwriter + humanizer
  ─▶ video-storyboard ─▶ manim-development / remotion-best-practices / procedural-blender-animation (+ blender-web-gpu)
  ─▶ video-audio-producer ─▶ video-assembler ─▶ video-quality-control ─▶ video-obsidian-archivist
```

---

## MCPs, Plugins & Tools

Manage everything from the **MCP** (`4`) and **Tools** (`5`) tabs inside `creator-kit`, or via CLI:

- **MCP Servers** ([`catalog/mcp-servers.json`](catalog/mcp-servers.json)):
  - `filesystem-mcp` — Scoped local repo filesystem access (`<PROJECT_DIR>`)
  - `git-mcp` — Local Git diffs, commits, branches & repo inspection (`uvx mcp-server-git`)
  - `github-mcp` — GitHub repos, issues & pull requests via Docker (`GITHUB_TOOLSETS=repos,issues,pull_requests`)
  - `context7-mcp` — Up-to-date library docs & code examples (`@upstash/context7-mcp`)
  - `playwright-mcp` — Browser automation, UI verification & console debugging
  - `sequential-thinking-mcp` — Multi-step debugging, architecture trade-offs & refactors
  - `chrome-devtools-mcp` — Browser debugging & live DOM/network inspection
  - `blender-mcp` — Official Blender Lab MCP (`projects.blender.org/lab/blender_mcp`) for Blender `>= 5.1.0`
  - `awwwards-mcp` — Search Awwwards sites, inspect screenshots & extract design DNA (`INSANE0777/Awwwards-mcp`)
  - Install in 1 command: `creator-kit mcp install awwwards-mcp --scope global`
- **13 Cross-Platform Tool Plugins** ([`plugins/*.yaml`](plugins/)):
  - `curl`, `docker`, `ffmpeg`, `git`, `github-cli`, `java`, `node`, `obsidian`, `ollama`, `postman`, `python`, `vim`, `vscode`
  - Run via Node.js (`creator-kit plugin list`) or native Go CLI (`go build -o creatorkit-studio .`)
- **Security Scanners & Sandboxes**:
  - `semgrep`, `osv-scanner`, `betterleaks`, `trivy`, `codeql` ([`tools/security/`](tools/security/))
  - Docker Sandboxes (`sbx`): `creator-kit docker-sandbox status`

---

## Direct CLI Commands

```bash
creator-kit                                          # Launch interactive TUI (runs first-time setup on initial launch)
creator-kit setup                                    # Re-run first-time setup (agent, global/project scope, autopilot skills)
creator-kit prefs --json                             # Show saved defaults & resolved skills/MCP paths
creator-kit recommend --project-dir . --install      # Auto-detect project stack & install missing recommended skills
creator-kit catalog --query "frontend" --json        # Search skills, packs, MCPs, tools & playbooks
creator-kit upgrade                                  # Update CreatorKit Studio from GitHub (alias: self-update)
creator-kit upgrade --check                          # Check if GitHub has newer commits without modifying files
creator-kit install --pack autopilot --scope global  # Install AI auto-discovery skills
creator-kit install --pack superpowers --scope global
creator-kit install --skill humanizer,archify --scope global
creator-kit update --scope global                    # Update installed CreatorKit-managed skills
creator-kit verify --scope global                    # Audit catalogs, deps & SKILL.md files
creator-kit repair --scope global                    # Auto-fix symlinks or missing SKILL.md copies
creator-kit mcp install chrome-devtools-mcp --scope global
creator-kit plugin list                              # List all 13 YAML tool plugins
```

---

## Documentation Hub

| Guide | What It Covers |
| :--- | :--- |
| **[Complete Skills & Pairing Guide](docs/skills-guide.md)** | How to use every skill (all 17 packs), exact prompts, pairings & anti-patterns |
| **[Skills Catalog Reference](docs/skills-catalog.md)** | Full index of all 141 verified skills & supported agent paths |
| **[Installation & Scopes](docs/installation.md)** | Standalone install, global vs project paths & `--copy` rules |
| **[Tools, MCPs & Workflows](docs/tools-and-mcp.md)** | Security scanners, MCP templates & engineering workflows |
| **[Tool Plugins & Go CLI](docs/plugins.md)** | All 13 YAML manifests & native Go CLI (`cmd/`) |
| **[Creative & Media Skills](docs/video-pipeline.md)** | Guiding skills & local media tools (Manim, Remotion, Blender, FFmpeg, Resolve) |
| **[Docker Sandboxes](docs/docker-sandboxes.md)** | Isolated `sbx` microVM setup for untrusted audits |
| **[Compatibility](docs/compatibility.md)** & **[Security](docs/security.md)** | Agent matrix (Antigravity, Codex, OpenCode, Claude Code) & supply-chain rules |
| **[Brand Assets](assets/brand/)** | Monochrome geometric `CK` SVG symbols & animated loops |

---

## Testing & Licensing

```bash
npm run validate:catalogue
./tests/run_tests.sh
```

Third-party skills, tools, and MCP servers remain licensed by their upstream authors ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). CreatorKit Studio's TUI, CLIs, Go plugin manager, templates, and custom skills are licensed under the [GNU General Public License v3.0 (GPL-3.0-or-later)](LICENSE).
