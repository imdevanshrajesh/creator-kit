# Installing & Accessing Creator Kit Skills Across Tools

Creator Kit ships as a standard Agent Skills suite inside `~/creator-kit/.agents/skills/` (`video-orchestrator` plus the 10 specialist `video-*` skills).

## Option 1: Workspace Auto-Discovery (Zero Setup)

Open `~/creator-kit` directly in any tool that reads `.agents/skills/` and `AGENTS.md`:
- **Antigravity**
- **OpenAI Codex CLI**
- **Cursor**
- **Other Agent-Skills-compatible agents**

The orchestrator and all 10 specialist skills are discovered automatically.

## Option 2: Global Installation via `npx skills` (Recommended)

Install all 11 skills directly from GitHub across supported agents:

```bash
# List available skills
npx skills add https://github.com/imdevanshrajesh/creator-kit --list

# Install all 11 skills globally
npx skills add https://github.com/imdevanshrajesh/creator-kit -g
```

## Option 3: Global Installation via Bundled Script (Local Symlinks)

To invoke `video-orchestrator` from **any** workspace or directory while keeping symlinks pointed at your local `~/creator-kit/.agents/skills/` clone:

```bash
# Preview first
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity --dry-run

# Install for specific tools
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target claude
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target codex
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target gemini
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target cursor
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target agents

# Or install into a custom directory (copied instead of symlinked)
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target custom --dest /path/to/skills --mode copy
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

If you invoke `video-orchestrator` from another folder:
1. Ensure the agent has filesystem/terminal access to `~/creator-kit` (or set `CREATOR_KIT_ROOT=/path/to/creator-kit`).
2. Install all 11 `video-*` skills (the default of `install_skills.py`) so specialist skills are also discoverable anywhere.
