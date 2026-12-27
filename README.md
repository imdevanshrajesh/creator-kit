<div align="center">

<picture>
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/brand/creatorkit-studio-hero-static.svg" />
  <img src="assets/brand/creatorkit-studio-hero-animated.svg" alt="CreatorKit Studio — Video Pipeline, Agent Skills, Tool Plugins & Developer Stack" width="100%" />
</picture>

<br />

<p>
  <img src="https://img.shields.io/badge/Video_Pipeline-10_Stage_Gated-B65E40?style=for-the-badge" alt="10 Stage Video Pipeline" />
  <img src="https://img.shields.io/badge/Agent_Skills-39_Verified-64745D?style=for-the-badge" alt="39 Verified Agent Skills" />
  <img src="https://img.shields.io/badge/Tool_Plugins-13_YAML_Manifests-82969A?style=for-the-badge" alt="13 Tool Plugins" />
  <img src="https://img.shields.io/badge/License-MIT-171916?style=for-the-badge" alt="MIT License" />
</p>

**One unified studio for AI-assisted video production, verified agent skills, cross-platform system tool plugins, MCP integrations, and a Next.js companion web app.**

[Quick Start](#quick-start) · [Core Pillars](#four-pillars) · [CLI Cheat Sheet](#cli-cheat-sheet) · [Documentation Hub](#documentation-hub) · [Brand Assets](#brand-assets)

</div>

---

## Four Pillars

| Pillar | What It Provides | Deep Documentation |
| :--- | :--- | :--- |
| **1. Video Production Pipeline** | 10-stage checkpoint-driven pipeline (research → script → storyboard → Manim / Remotion / Blender → audio → DaVinci Resolve → QC → Obsidian archive) backed by 11 `video-*` skills and `scripts/creator.py`. | [Video Production Guide](docs/video-pipeline.md) · [Design System](newdesign.md) |
| **2. Agent Skills & Dev Stack** | 39 verified `SKILL.md` skills across 7 categories (`video`, `planning`, `design`, `engineering`, `security`, `documentation`, `animation`), 4 coding agent adapters (Antigravity, Codex, OpenCode, Claude Code), MCP servers, and Docker Sandboxes (`sbx`). | [Skills Catalog](docs/skills-catalog.md) · [Tools & MCP](docs/tools-and-mcp.md) |
| **3. Cross-Platform Tool Plugins** | 13 declarative YAML manifests (`plugins/*.yaml`) for installing and running system tools (FFmpeg, Docker, Git, Node, Python, Obsidian, Ollama, VSCode, etc.) via `./creator-kit plugin` or the native Go CLI (`cmd/`). | [Tool Plugins & Go CLI](docs/plugins.md) |
| **4. Companion Website** | Vercel-ready Next.js 15 App Router web app (`apps/web`) rendering all skills, tool plugins, MCP configs, Docker Sandboxes, and 27 curated applications directly from validated shared catalogs. | [Website & Vercel Guide](docs/website.md) |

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
./creator-kit verify             # Validate environment, catalogs & skills
npm install && npm run dev       # Start companion Next.js website (http://localhost:3000)
```

> Install only the core video skills via Vercel Skills CLI: `npx skills add https://github.com/imdevanshrajesh/creator-kit -g`

---

## CLI Cheat Sheet

```bash
# Video Production Pipeline (10-stage gated workflow)
./creator-kit new "Video Title"                       # Create a new video project
./creator-kit workflow status PROJECT_ID              # Inspect current stage & approval gates
./creator-kit tools && ./creator-kit config check     # Check Manim, Blender, FFmpeg, Resolve & config

# Agent Skills & Stack Manager
./creator-kit install --all --dry-run                 # Preview installing all 39 verified skills
./creator-kit install --category video --scope global # Install all 11 video production skills
./creator-kit docker-sandbox status                   # Inspect Docker Sandboxes (sbx) prerequisites

# Cross-Platform System Tool Plugins (shared with Go CLI in cmd/)
./creator-kit plugin list                             # List all 13 YAML tool plugins
./creator-kit plugin run git version                  # Run a plugin-defined command
./creator-kit plugin install ffmpeg,obsidian --dry-run
```

---

## Documentation Hub

Everything is modularized into focused guides so this README stays clean and scannable:

| Topic | Document |
| :--- | :--- |
| 10-Stage Video Pipeline & CLI Reference | [docs/video-pipeline.md](docs/video-pipeline.md) |
| Complete 39-Skill Catalog & Agent Matrix | [docs/skills-catalog.md](docs/skills-catalog.md) |
| Cross-Platform Tool Plugins & Go CLI | [docs/plugins.md](docs/plugins.md) |
| Security Scanners, Dev Tools, MCP & Workflows | [docs/tools-and-mcp.md](docs/tools-and-mcp.md) |
| System Architecture & Shared Packages | [docs/architecture.md](docs/architecture.md) |
| Installation, Scopes & Symlink Rules | [docs/installation.md](docs/installation.md) |
| Docker Sandboxes (`sbx` CLI) | [docs/docker-sandboxes.md](docs/docker-sandboxes.md) |
| Companion Website & Vercel Deployment | [docs/website.md](docs/website.md) |
| Agent Compatibility Matrix | [docs/compatibility.md](docs/compatibility.md) |
| Security Policies & Supply-Chain Mitigations | [docs/security.md](docs/security.md) |
| Global Agent Rules & Guardrails | [AGENTS.md](AGENTS.md) |
| MTM Animation Design System | [newdesign.md](newdesign.md) |
| Contributing, Changelog & Notices | [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md) · [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) |

---

## Repository Structure

```text
creator-kit/
├── assets/brand/        # Custom static & animated CreatorKit Studio SVGs
├── creator-kit          # Unified interactive CLI (.cmd / .ps1 for Windows)
├── bin/creator-kit      # Video production & stack CLI wrapper
├── cmd/ internal/ pkg/  # Cross-platform Go Tool Manager CLI (module creatorkit-studio)
├── plugins/             # 13 cross-platform YAML tool plugin manifests
├── .agents/skills/      # 11 core CreatorKit Studio video-* skills
├── skills/              # Custom skills (manim, blender-web-gpu, scroll-showcase, docs)
├── catalog/             # Single-source-of-truth JSON registries (skills, tools, mcp, apps)
├── packages/            # Shared @creator-kit/{catalogue,adapters,core} packages
├── apps/web/            # Vercel-ready Next.js App Router companion website
├── scripts/             # creator.py video CLI + creator_stack.mjs + Bash fallbacks
├── config/ templates/   # creator-kit.config.json & project/video templates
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

Third-party skills, tools, MCP servers, and applications remain licensed by their upstream authors ([THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)). CreatorKit Studio's own CLIs, video pipeline, Go tool manager, plugins, templates, workflows, and custom skills are licensed under the [MIT License](LICENSE).
