# Changelog

All notable changes to **CreatorKit Studio** are documented in this file.

## [2.1.0] - 2026-12-27

### Added
- Rebranded the unified platform to **CreatorKit Studio** with custom architectural-editorial static and animated SVGs (`assets/brand/` and `apps/web/public/`).
- Merged the cross-platform **Tool & Plugin Manager** (originally OneApp):
  - Go CLI (`go.mod` module `creatorkit-studio`, `main.go`, `cmd/*.go`, `internal/*`, `pkg/*`) and 13 YAML tool manifests under `plugins/*.yaml` (`curl`, `docker`, `ffmpeg`, `git`, `github-cli`, `java`, `node`, `obsidian`, `ollama`, `postman`, `python`, `vim`, `vscode`).
  - Native zero-Go Node.js plugin runner (`packages/core/plugins.mjs`) exposed via `./creator-kit plugin list|info|run|install|cleanup|clear-failed`.
  - Tool Plugins section surfaced in the Next.js companion website (`/integrations`, `/stack`, `/docs`).
- Modularized documentation hub under `docs/` (`video-pipeline.md`, `skills-catalog.md`, `plugins.md`, `tools-and-mcp.md`) linked from a clean root `README.md`.

## [2.0.0] - 2026-12-27

### Added
- Merged the complete AI Developer Stack into **Creator Kit**:
  - Unified cross-platform CLI (`creator-kit`, `creator-kit.cmd`, `creator-kit.ps1`, `scripts/creator_stack.mjs`) supporting both the 10-stage video production pipeline (`scripts/creator.py`) and the full skill/MCP/tool/sandbox stack.
  - Shared workspace packages (`@creator-kit/catalogue`, `@creator-kit/adapters`, `@creator-kit/core`) and 5 validated JSON catalogs (`catalog/skills.json` with 39 verified skills including all 11 core `video-*` skills, `tools.json`, `mcp-servers.json`, `compatibility.json`, `applications.json`).
  - Vercel-ready companion Next.js App Router website (`apps/web/`).
  - Zero-clone standalone CLI installers (`install.sh`, `install.ps1`) excluding `apps/web/`.
  - Docker Sandboxes (`sbx` CLI) management (`creator-kit docker-sandbox install|verify|status`).
  - Official Blender MCP, Chrome DevTools MCP, Playwright MCP configs (`mcp/`), local security scanners (`tools/security/`), 8 engineering workflows (`workflows/`), and project documentation templates (`templates/`).
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-21

### Added
- Added all 10 skills from `remi-kailli/blender-procedural-animation-skill` (`procedural-blender-animation` pilot + 9 `three-d-*` craft skills) under the `animation` category.
- Added `gpt-3d-skill` (`grapeot/gpt_3d_skill`) under the `animation` category with new `git-clone` installer support in `scripts/creator_stack.mjs` and `scripts/install.sh` (clones upstream, strips `.git`, and generates a root `SKILL.md` router entrypoint across all 4 supported agents).
- Added `mcp/3d-animation/README.md` and `mcp/3d-animation/mcp_config.example.json` for Official Blender MCP (`projects.blender.org/lab/blender_mcp`).

### Changed
- Updated `blender-mcp` in `catalog/mcp-servers.json` to the **Official Blender MCP (Blender Lab)** (`https://projects.blender.org/lab/blender_mcp`, `GPL-3.0-or-later`, `uvx --from git+https://projects.blender.org/lab/blender_mcp.git#subdirectory=mcp blender-mcp`).
- Updated `install.sh` and `install.ps1` standalone installers to include `mcp/` templates alongside `catalog/`, `packages/`, `scripts/`, and `skills/`.

## [1.1.0] - 2026-12-20

### Added
- Zero-clone standalone CLI installers (`install.sh` for macOS/Linux and `install.ps1` for Windows PowerShell) installing only the CLI, catalogs, shared packages, and custom skills into `~/.creator-kit/` (excluding `apps/web/`).
- Cross-platform CLI (`creator-kit`, `creator-kit.cmd`, `creator-kit.ps1`, `scripts/creator_stack.mjs`) with `self-update` and `self-uninstall` subcommands.
- Shared modular packages (`packages/catalogue`, `packages/adapters`, `packages/core`) with strict JSON schema validation.
- First-class OpenCode support (`.opencode/skills`, `~/.config/opencode/skills`) alongside Antigravity, Codex, and Claude Code.
- Docker Sandboxes (`sbx` CLI) integration (`creator-kit docker-sandbox install|verify|status`) with OS/architecture/prerequisite checks for macOS Sonoma 14+ (Apple Silicon), Windows 11, and Ubuntu 24.04+ (KVM).
- Blender MCP integration (`ahujasid/mcp-for-blender` and Blender Lab MCP notes) in `catalog/mcp-servers.json`.
- Curated 27-app Applications Directory (`catalog/applications.json`) with verified platform metadata.
- Vercel-ready Linear-inspired public companion website in `apps/web` (`Home`, `Development Stack`, `Skills`, `Integrations`, `Applications`, `Documentation`, and `⌘K` command menu).
- Architecture, Docker Sandboxes, and Website/Vercel documentation (`docs/architecture.md`, `docs/docker-sandboxes.md`, `docs/website.md`).

### Changed
- Verified `research` skill upstream in `mattpocock/skills` and added non-interactive `-y` flags across `catalog/skills.json`.
- Hardened `.gitignore` and `.gitattributes` for clean cross-platform GitHub pushes.

## [1.0.0] - 2026-12-20

### Added
- Verified JSON catalogs (`catalog/skills.json`, `catalog/tools.json`, `catalog/mcp-servers.json`, `catalog/compatibility.json`).
- Phase 1 repository verification report (`docs/research-report.md`) auditing all 20 core entries and supporting stack tools.
- Custom Creator Kit Agent Skills:
  - `skills/documentation/creator-kit-project-documentation/SKILL.md`
  - `skills/animation/manim-development/SKILL.md` (targeting Manim Community Edition `v0.22.1+`).
- macOS-compatible installation manager (`scripts/install.sh`, `scripts/update.sh`, `scripts/uninstall.sh`, `scripts/verify.sh`) with `.creator-kit-manifest.json` state tracking, `--dry-run`, Antigravity `--copy` safety, and strict separation of skills vs. tools/MCP servers.
- Independent security tooling scripts (`tools/security/install-security-tools.sh`, `tools/security/run-local-audit.sh`) and GitHub Actions workflow (`.github/workflows/security.yml`) integrating Semgrep, OSV-Scanner, Betterleaks (Gitleaks successor), Trivy (`>=v0.36.0` / `>=v0.70.0`), and CodeQL (`v4`).
- Eight reusable development workflows (`workflows/*.md`) and three project documentation templates (`templates/*.md`).
- Isolated temporary-environment test suite (`tests/run_tests.sh`).
