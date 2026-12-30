# CreatorKit Studio Architecture

## Overview

CreatorKit Studio unites a **TUI-first interactive terminal manager** (`packages/tui/`), **16 curated Agent Skill packs (139 verified skills)** (`catalog/skills.json`), **1-click MCP integrations** (`catalog/mcp-servers.json`, `mcp/`), a **cross-platform YAML tool plugin manager & Go CLI** (`plugins/*.yaml`, `cmd/`, `internal/`, `pkg/`, `packages/core/plugins.mjs`), a **10-stage checkpoint-driven video production pipeline** (`bin/creator-kit`, `scripts/creator*.py`, `.agents/skills/video-*`, `config/creator-kit.config.json`), **shared runtime modules** (`packages/*`), and **reusable workflows & security tooling** (`workflows/`, `tools/`).

## Directory Map

```text
creator-kit/
├── assets/brand/            # Monochrome geometric CK SVGs (static & animated)
├── creator-kit / .cmd / .ps1# Unified cross-platform TUI & CLI launchers
├── bin/creator-kit          # Video production & stack CLI wrapper
├── cmd/ internal/ pkg/      # Native Go Tool Manager CLI (module creatorkit-studio)
├── plugins/                 # 13 cross-platform YAML tool manifests (brew / apt / snap / winget)
├── config/                  # creator-kit.config.json (production defaults, approval gates, budget)
├── .agents/skills/          # 11 core CreatorKit Studio video-* production skills
├── packages/
│   ├── tui/                 # Full-screen interactive ANSI TUI & skill playbooks
│   ├── catalogue/           # Single-source-of-truth JSON loader & schema validator
│   ├── adapters/            # Agent path & CLI adapters (Antigravity, Codex, OpenCode, Claude Code)
│   └── core/                # Manifest helpers, self-healing repair, MCP writer, YAML plugins & sbx
├── catalog/                 # Validated JSON registries (skills, tools, mcp, compatibility, applications)
├── skills/                  # Category references + custom CreatorKit Studio SKILL.md bundles
├── tools/                   # Security, testing, code-quality, performance & animation docs/scripts
├── mcp/                     # MCP configuration templates
├── workflows/               # Reusable engineering workflows
├── templates/               # Video brief & project documentation templates
├── scripts/                 # creator.py video CLI + creator_stack.mjs + Bash 3.2+ fallback scripts
├── tests/                   # Isolated automated test suite
└── docs/                    # Modular documentation & skills guide
```

## Shared Catalogue & Separation of Concerns

- **Strict entity types**: Agent Skills, MCP Servers, CLI Tools, Frameworks/Libraries, and Desktop Applications are modeled separately. Passing a tool or MCP server ID to `./creator-kit install --skill` is explicitly rejected.
- **Verified placement**: `packages/core` verifies that `<skillsDir>/<id>/SKILL.md` exists after upstream installs (copying from fallback directories if needed) and powers `creator-kit repair`.
- **Validation**: `packages/catalogue/validate.mjs` verifies required fields, unique IDs, HTTP/HTTPS URLs, and verified application platforms (`macOS`, `Windows`, `Linux`, `Web`).
