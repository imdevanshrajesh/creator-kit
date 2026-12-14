# Installing & Accessing MTM Skills Across Tools

MTM ships as a standard Agent Skills suite inside `~/MTM-Creator-Kit/.agents/skills/` (`mtm-orchestrator` plus the 10 specialist `mtm-*` skills).

## Option 1: Workspace Auto-Discovery (Zero Setup)

Open `~/MTM-Creator-Kit` directly in any tool that reads `.agents/skills/` and `AGENTS.md`:
- **Antigravity**
- **OpenAI Codex CLI**
- **Cursor**
- **Other Agent-Skills-compatible agents**

The orchestrator and all 10 specialist skills are discovered automatically.

## Option 2: Global Installation Across Tools

To invoke `mtm-orchestrator` from **any** workspace or directory, run the bundled installer script (symlinks keep skills synced with `~/MTM-Creator-Kit/.agents/skills/`):

```bash
# Preview first
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target antigravity --dry-run

# Install for specific tools
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target antigravity
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target claude
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target codex
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target gemini
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target cursor
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target agents

# Or install into a custom directory (copied instead of symlinked)
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target custom --dest /path/to/skills --mode copy
```

### Target Directory Mapping

| Tool | Global Skills Path | Project Skills Path |
|---|---|---|
| Antigravity | `~/.gemini/config/skills/` | `.agents/skills/` |
| Shared Agent Skills (`agents`) | `~/.agents/skills/` | `.agents/skills/` |
| Claude Code | `~/.claude/skills/` | `.claude/skills/` |
| OpenAI Codex CLI | `~/.codex/skills/` (or `~/.agents/skills/`) | `.agents/skills/` |
| Gemini CLI | `~/.gemini/skills/` | `.gemini/skills/` |
| Cursor | `~/.cursor/skills/` | `.cursor/skills/` (or `.agents/skills/`) |

### Note on Outside-Repo Usage

If you invoke `mtm-orchestrator` from another folder:
1. Ensure the agent has filesystem/terminal access to `~/MTM-Creator-Kit` (or set `MTM_ROOT=/path/to/MTM-Creator-Kit`).
2. Install all 11 `mtm-*` skills (the default of `install_skills.py`) so specialist skills are also discoverable anywhere.
