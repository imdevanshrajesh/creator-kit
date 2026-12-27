# CreatorKit Studio Architecture

## Overview

CreatorKit Studio unites a **10-stage checkpoint-driven video production pipeline** (`bin/creator-kit`, `scripts/creator*.py`, `.agents/skills/video-*`, `config/creator-kit.config.json`), a **cross-platform YAML tool plugin manager & Go CLI** (`plugins/*.yaml`, `cmd/`, `internal/`, `pkg/`, `packages/core/plugins.mjs`), **declarative developer ecosystem metadata** (`catalog/*.json`), **shared runtime modules** (`packages/*`), **local execution CLIs** (`creator-kit`, `scripts/*`), and the **public companion website** (`apps/web`).

## Directory Map

```text
creator-kit/
├── assets/brand/            # Custom static & animated CreatorKit Studio SVGs
├── creator-kit / .cmd / .ps1# Unified cross-platform CLI launchers (stack + plugins + video)
├── bin/creator-kit          # Video production & stack CLI wrapper
├── cmd/ internal/ pkg/      # Native Go Tool Manager CLI (module creatorkit-studio)
├── plugins/                 # 13 cross-platform YAML tool manifests (brew / apt / snap / winget)
├── config/                  # creator-kit.config.json (production defaults, approval gates, budget)
├── .agents/skills/          # 11 core CreatorKit Studio video-* production skills
├── apps/
│   └── web/                 # Vercel-ready Next.js App Router website
├── packages/
│   ├── catalogue/           # Single-source-of-truth JSON loader & schema validator
│   ├── adapters/            # Agent path & CLI adapters (Antigravity, Codex, OpenCode, Claude Code)
│   └── core/                # Manifest helpers, YAML plugin runner & Docker Sandboxes (sbx)
├── catalog/                 # Validated JSON registries (skills, tools, mcp, compatibility, applications)
├── skills/                  # Category references + custom CreatorKit Studio SKILL.md bundles
├── tools/                   # Security, testing, code-quality, performance & animation docs/scripts
├── mcp/                     # MCP configuration templates
├── workflows/               # Reusable engineering workflows
├── templates/               # Video brief & project documentation templates
├── scripts/                 # creator.py video CLI + creator_stack.mjs + Bash 3.2+ fallback scripts
├── tests/                   # Isolated automated test suite
└── docs/                    # Modular documentation hub
```

## Shared Catalogue & Separation of Concerns

- **Website vs. CLI boundary**: `apps/web` pre-renders every skill, tool, integration, and application statically from `catalog/*.json` via `packages/catalogue`. The website never executes installations; `./creator-kit` handles all local mutations.
- **Strict entity types**: Agent Skills, MCP Servers, CLI Tools, Frameworks/Libraries, and Desktop Applications are modeled separately. Passing a tool or MCP server ID to `./creator-kit install --skill` is explicitly rejected.
- **Validation**: `packages/catalogue/validate.mjs` verifies required fields, unique IDs, HTTP/HTTPS URLs, and verified application platforms (`macOS`, `Windows`, `Linux`, `Web`).
