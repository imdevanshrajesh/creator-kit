# Installation Guide

## Standalone CLI & TUI Install (Recommended)

Install the CreatorKit Studio TUI, CLI, video pipeline scripts, shared catalogs, and custom skills into `~/.creator-kit/` and link `creator-kit` globally:

```bash
# macOS / Linux
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash

# Or install and run a command immediately
curl -fsSL https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.sh | bash -s -- install --pack superpowers --agent antigravity --scope global
```

```powershell
# Windows PowerShell
irm https://raw.githubusercontent.com/imdevanshrajesh/creator-kit/main/install.ps1 | iex
```

Once installed, run `creator-kit` from any project directory to open the interactive TUI.

To update CreatorKit Studio itself from GitHub later without re-installing:

```bash
creator-kit upgrade           # or: creator-kit self-update / creator-kit update --self
creator-kit upgrade --check   # check GitHub for updates without modifying files
```

You can also press **`U`** anywhere inside the `creator-kit` TUI (or select **Update CreatorKit Studio** in Home / Doctor). For git clones, it runs `git pull --ff-only`; for standalone `~/.creator-kit` installs, it refreshes the runtime from GitHub.

## Interactive Launcher (`creator-kit` / `./creator-kit`)

Use `./creator-kit` (macOS / Linux / Git Bash / PowerShell) or `creator-kit` (Windows CMD) for the guided Creator Kit menu, or pass subcommands directly:

```bash
./creator-kit
./creator-kit --dry-run
./creator-kit install --all --agent antigravity --scope project
./creator-kit docker-sandbox status
./creator-kit verify
```

## Prerequisites (macOS, Windows, Linux)

- **macOS** (Apple Silicon or Intel) with Bash 3.2+
- **Python 3** (`python3`, used for catalog parsing and UI UX Pro Max / Manim)
- **Git** (`git`)
- **Node.js >= 22.20** + `npx` (required by Vercel Skills CLI `v1.11.0`; Node `>= 20` for Playwright and Chrome DevTools MCP)
- **Homebrew** (for local security scanners and Manim system libraries)

Verify your environment first:
```bash
./scripts/verify.sh
```

## Antigravity Skill Directories

| Scope | Path | Behavior |
| :--- | :--- | :--- |
| **Project (Default)** | `<project>/.agents/skills/<skill>/SKILL.md` | Scoped to one repository; shareable via Git. |
| **Global** | `~/.gemini/config/skills/<skill>/SKILL.md` | Shared across Antigravity App, IDE, and CLI; takes precedence over `~/.agents/skills/`. |

> **Symlink Rule**: Always install skills as real file copies (`--copy`), never symlinks, to avoid Antigravity IDE discovery issues (`vercel-labs/skills#633`) and Cloudflare Security Audit mid-run drift.

## Installing Agent Skills

```bash
# Preview everything without modifying disk
./scripts/install.sh --all --dry-run

# Install all verified skills into the current project (.agents/skills/)
./scripts/install.sh --all

# Install all verified skills or filter by category
./scripts/install.sh --all
./scripts/install.sh --category security
./scripts/install.sh --category documentation

# Install an individual skill
./scripts/install.sh --skill grill-me
./scripts/install.sh --skill frontend-design
./scripts/install.sh --skill creator-kit-project-documentation

# Install globally for Antigravity (~/.gemini/config/skills/)
./scripts/install.sh --skill manim-development --scope global
```

## Updating, Verifying & Uninstalling

```bash
# Update all Creator Kit-managed skills in the current project
./scripts/update.sh

# Verify installed skills, frontmatter, and dependencies
./scripts/verify.sh

# Uninstall a single Creator Kit-managed skill (never touches unrelated skills)
./scripts/uninstall.sh --skill manim-development

# Uninstall all Creator Kit-managed skills in project scope
./scripts/uninstall.sh --all
```

## Installing Non-Skill Tools & MCP Servers

Security tools, testing tools, and MCP servers are intentionally **excluded** from `scripts/install.sh`:
- **Security Tools**: `./tools/security/install-security-tools.sh`
- **Playwright**: `npm init playwright@latest` (see `tools/testing/README.md`)
- **Chrome DevTools MCP**: Copy `mcp/browser/mcp_config.example.json` into `.agents/mcp_config.json` (see `mcp/browser/README.md`)
