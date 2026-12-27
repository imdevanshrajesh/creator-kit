<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/brand/creatorkit-studio-hero-static.svg" />
  <img src="assets/brand/creatorkit-studio-hero-animated.svg" alt="CreatorKit Studio — AI Support for Creator & Developer Apps, Agent Skills, Tool Plugins & MCP" width="100%" />
</picture>

<br />

<p>
  <img src="https://img.shields.io/badge/Agent_Skills-39_Verified-64745D?style=for-the-badge" alt="39 Verified Agent Skills" />
  <img src="https://img.shields.io/badge/Tool_Plugins-13_YAML_Manifests-82969A?style=for-the-badge" alt="13 Tool Plugins" />
  <img src="https://img.shields.io/badge/Curated_Apps-27_Supported-B65E40?style=for-the-badge" alt="27 Supported Apps" />
  <img src="https://img.shields.io/badge/License-MIT-171916?style=for-the-badge" alt="MIT License" />
</p>

**One unified toolkit for connecting and using your creator & developer apps with AI — featuring 39 verified agent skills, MCP integrations, cross-platform tool plugins, studio project utilities, and a Next.js companion web app.**

[Quick Start](#quick-start) · [What It Supports](#what-it-supports) · [CLI Cheat Sheet](#cli-cheat-sheet) · [Documentation Hub](#documentation-hub) · [Brand Assets](#brand-assets)

</div>

---

## What It Supports

Use AI coding agents (Google Antigravity, OpenAI Codex, OpenCode, Claude Code) smoothly alongside your everyday creative, media, 3D, and engineering apps:

| Capability | Supported Apps & Workflows | Deep Documentation |
| :--- | :--- | :--- |
| **1. AI Agent Skills & Stack** | 39 verified `SKILL.md` skills across planning, UI/UX design, engineering, security, documentation, 3D/animation, and media apps — installed safely with `--copy` and manifest tracking. | [Skills Catalog](docs/skills-catalog.md) · [Compatibility](docs/compatibility.md) |
| **2. AI Support for Creative & Media Apps** | Structured skills, templates, and CLI utilities (`scripts/creator.py`) for working with **Blender**, **Manim CE**, **Remotion**, **FFmpeg**, **Audacity**, **DaVinci Resolve**, and **Obsidian** from your AI agent with explicit human checkpoints. | [Creative & Media App Guide](docs/video-pipeline.md) · [Design System](newdesign.md) |
| **3. Cross-Platform Tool Plugins** | 13 declarative YAML manifests (`plugins/*.yaml`) to install and run system apps & runtimes (**FFmpeg**, **Docker**, **Git**, **GitHub CLI**, **Node**, **Python**, **Java**, **Obsidian**, **Ollama**, **Postman**, **Curl**, **Vim**, **VS Code**) via `./creator-kit plugin` or the Go CLI (`cmd/`). | [Tool Plugins & Go CLI](docs/plugins.md) |
| **4. MCP Servers, Sandboxes & Web App** | Pre-configured MCP templates (**Official Blender MCP**, **Chrome DevTools MCP**, **Playwright MCP**), **Docker Sandboxes (`sbx`)**, security scanners, 27 curated apps, and a Vercel-ready Next.js site (`apps/web`). | [Tools & MCP](docs/tools-and-mcp.md) · [Website Guide](docs/website.md) |

---

## Quick Start

### Standalone CLI Install (Recommended — Excludes `apps/web`)

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash

# Windows PowerShell
irm https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.ps1 | iex
```

### Full Repository Clone (Includes Companion Website & Go CLI)

```bash
git clone https://github.com/imdevanshrajesh/creator-kit.git ~/creator-kit
cd ~/creator-kit

./creator-kit                    # Launch interactive CreatorKit Studio menu
./creator-kit verify             # Validate environment, catalogs & installed skills
npm install && npm run dev       # Start companion Next.js website (http://localhost:3000)
```

> Install the bundled creative app skills directly via Vercel Skills CLI: `npx skills add https://github.com/imdevanshrajesh/creator-kit -g`

---

## CLI Cheat Sheet

```bash
# Agent Skills & AI Environment Manager
./creator-kit install --all --dry-run                 # Preview installing all 39 verified skills
./creator-kit install --category animation            # Install Blender, Manim & Remotion skills
./creator-kit install --category video --scope global # Install creative/media app workflow skills
./creator-kit docker-sandbox status                   # Inspect Docker Sandboxes (sbx) prerequisites

# Cross-Platform System Tool Plugins (shared with Go CLI in cmd/)
./creator-kit plugin list                             # List all 13 YAML tool plugins
./creator-kit plugin run git version                  # Run a plugin-defined command
./creator-kit plugin install ffmpeg,obsidian --dry-run

# Creative App Project & Tool Utilities (Manim, Remotion, Blender, Resolve, Obsidian)
./creator-kit tools && ./creator-kit config check     # Check installed local apps & studio config
./creator-kit new "Project Title"                     # Scaffold a structured creative project
./creator-kit workflow status PROJECT_ID              # Inspect project stages & approval gates
```

---

## Documentation Hub

Detailed reference guides live under `docs/` so this README stays clean and scannable:

| Topic | Document |
| :--- | :--- |
| Complete 39-Skill Catalog & Agent Matrix | [docs/skills-catalog.md](docs/skills-catalog.md) |
| Creative & Media App Workflows (Blender, Manim, Remotion, Resolve, Obsidian) | [docs/video-pipeline.md](docs/video-pipeline.md) |
| Cross-Platform Tool Plugins & Go CLI | [docs/plugins.md](docs/plugins.md) |
| Security Scanners, Dev Tools, MCP Servers & Workflows | [docs/tools-and-mcp.md](docs/tools-and-mcp.md) |
| System Architecture & Shared Packages | [docs/architecture.md](docs/architecture.md) |
| Installation, Scopes & Symlink Rules | [docs/installation.md](docs/installation.md) |
| Docker Sandboxes (`sbx` CLI) | [docs/docker-sandboxes.md](docs/docker-sandboxes.md) |
| Companion Website & Vercel Deployment | [docs/website.md](docs/website.md) |
| Agent Compatibility Matrix | [docs/compatibility.md](docs/compatibility.md) |
| Security Policies & Supply-Chain Mitigations | [docs/security.md](docs/security.md) |
| Global Agent Rules & Guardrails | [AGENTS.md](AGENTS.md) |
| MTM Visual & Motion Design System | [newdesign.md](newdesign.md) |
| Contributing, Changelog & Notices | [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md) · [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

---

## Repository Structure

```text
creator-kit/
├── assets/brand/        # Custom static & animated CreatorKit Studio SVGs
├── creator-kit          # Unified interactive CLI (.cmd / .ps1 for Windows)
├── bin/creator-kit      # Creative project & stack CLI wrapper
├── cmd/ internal/ pkg/  # Cross-platform Go Tool Manager CLI (module creatorkit-studio)
├── plugins/             # 13 cross-platform YAML tool plugin manifests
├── .agents/skills/      # 11 bundled creative & media app skills
├── skills/              # Custom skills (manim, blender-web-gpu, scroll-showcase, docs)
├── catalog/             # Single-source-of-truth JSON registries (skills, tools, mcp, apps)
├── packages/            # Shared @creator-kit/{catalogue,adapters,core} packages
├── apps/web/            # Vercel-ready Next.js App Router companion website
├── scripts/             # creator.py studio CLI + creator_stack.mjs + Bash fallbacks
├── config/ templates/   # creator-kit.config.json & project templates
├── tools/ mcp/ workflows/ docs/ tests/
```

---

## Brand Assets

Custom architectural-editorial SVGs (Mineral & Ink palette, `prefers-reduced-motion` aware) live in [`assets/brand/`](assets/brand/) and [`apps/web/public/`](apps/web/public/):

- **Animated Banner**: [`creatorkit-studio-hero-animated.svg`](assets/brand/creatorkit-studio-hero-animated.svg) · **Static Banner**: [`creatorkit-studio-hero-static.svg`](assets/brand/creatorkit-studio-hero-static.svg)
- **Animated Emblem**: [`creatorkit-studio-mark-animated.svg`](assets/brand/creatorkit-studio-mark-animated.svg) · **Static Emblem**: [`creatorkit-studio-mark.svg`](assets/brand/creatorkit-studio-mark.svg)

---

## Testing & Licensing

Run the isolated automated test suite (never modifies `~/.gemini`):

```bash
npm run validate:catalogue
./tests/run_tests.sh
npm run build
```

Third-party skills, tools, MCP servers, and applications remain licensed by their upstream authors ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). CreatorKit Studio's own CLIs, Go tool manager, plugins, templates, workflows, and custom skills are licensed under the [MIT License](LICENSE).
