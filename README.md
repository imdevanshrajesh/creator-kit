# Model to Method (MTM) Creator Kit

An AI-assisted, checkpoint-driven YouTube video production pipeline for educational AI and technology videos—taking a natural-language idea from research and scriptwriting through storyboarding, animation (Manim, Remotion, Blender), audio production, DaVinci Resolve assembly, quality control, and Obsidian archiving.

---

## How It Works

MTM is organized as an **Agent Skill suite** inside `.agents/skills/` backed by Python automation in `scripts/` and configuration in `config/mtm.config.json`:

- **Coordinator:** `mtm-orchestrator` (`.agents/skills/mtm-orchestrator/SKILL.md`)
- **Specialist skills:** `mtm-research`, `mtm-scriptwriter`, `mtm-storyboard`, `mtm-manim-animator`, `mtm-remotion-animator`, `mtm-blender-animator`, `mtm-audio-producer`, `mtm-video-assembler`, `mtm-quality-control`, `mtm-obsidian-archivist`

You interact in **natural language**. The orchestrator invokes the MTM CLI scripts, creates project files, validates outputs, and pauses at every major stage for your explicit approval.

---

## Quick Start

### 1. Open or Install the Skill

- **Inside this repo (zero setup):** Open `~/MTM-Creator-Kit` in Antigravity, OpenAI Codex CLI, Cursor, or any Agent-Skills-compatible tool—`.agents/skills/` and `AGENTS.md` are discovered automatically.
- **Globally across any workspace:** Link the skills into your tool's global skills directory (see [Installing & Accessing Across AI Tools](#installing--accessing-across-ai-tools) below).

### 2. Run First-Time Setup

Ask your AI assistant:

> "Run MTM first-run setup and check my configuration."

Or run the readiness check directly:

```bash
python3 .agents/skills/mtm-orchestrator/scripts/mtm_configure.py --status
```

First-run setup walks you through:
- Configuring your Obsidian vault path (`paths.obsidian_vault_path`)
- Inspecting installed vs missing production tools (`ffmpeg`, `ffprobe`, `manim`, `blender`, `DaVinci Resolve`, `Audacity`, `Obsidian`)
- Reviewing defaults (`1920x1080`, `30` fps, `16:9`, `48000` Hz audio)
- Confirming cost safety (`allow_paid_api_calls: false`, `$10/mo` cap) and MacBook M1 (8 GB RAM) sequential rendering rules

### 3. Start a Video

Give your AI assistant a video idea in natural language:

> "Start a new MTM video about how KV caching speeds up LLM inference for intermediate developers, around 8 minutes."

Or resume an existing project:

> "Continue MTM project `2026-12-13-how-ai-agents-work`."

---

## Installing & Accessing Across AI Tools

MTM follows the standard `SKILL.md` Agent Skills format (`name` + YAML `description` + `scripts/` + `references/`), so the same skills work across tools.

### Automated Installer (Recommended)

Use `install_skills.py` to symlink (default, stays synced with updates in this repo) or copy all 11 MTM skills (`mtm-orchestrator` + 10 specialists) into your tool's global skills directory.

Preview with `--dry-run` first:

```bash
python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target antigravity --dry-run
```

Install for one or more tools:

| Tool | Command | Destination |
|---|---|---|
| **Antigravity** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target antigravity` | `~/.gemini/config/skills/` |
| **Shared Agent Skills** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target agents` | `~/.agents/skills/` |
| **Claude Code** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target claude` | `~/.claude/skills/` |
| **OpenAI Codex CLI** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target codex` | `~/.codex/skills/` |
| **Gemini CLI** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target gemini` | `~/.gemini/skills/` |
| **Cursor** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target cursor` | `~/.cursor/skills/` |
| **All of the above** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target all` | All targets above |
| **Any other tool** | `python3 ~/MTM-Creator-Kit/.agents/skills/mtm-orchestrator/scripts/install_skills.py --target custom --dest /path/to/skills` | Custom directory |

Options:
- `--mode copy` — Copy files instead of symlinking (useful if your tool blocks symlinks outside its config dir).
- `--only-orchestrator` — Link/copy only `mtm-orchestrator`.
- `--force` — Replace existing skill entries at the destination.
- `--uninstall` — Remove symlinks pointing to this repository.

### Manual Installation (Any Tool)

1. **Workspace-local:** Copy or symlink `~/MTM-Creator-Kit/.agents/skills/mtm-*` into your workspace's `.agents/skills/`, `.claude/skills/`, `.gemini/skills/`, or `.cursor/skills/` folder.
2. **Global:** Symlink or copy `~/MTM-Creator-Kit/.agents/skills/mtm-*` into your tool's global skills folder.
3. **Outside-repo invocation:** When running from a different working directory, ensure the agent can access `~/MTM-Creator-Kit` (or set `export MTM_ROOT="$HOME/MTM-Creator-Kit"`).

### How to Trigger the Skill

- **Automatic (model-invoked):** Mention MTM or a video idea (e.g. *"Start an MTM video on..."*, *"Configure MTM"*, *"Check MTM project status"*).
- **Explicit:** Invoke `mtm-orchestrator` directly by name (e.g. `/mtm-orchestrator` or *"Use the mtm-orchestrator skill to..."* depending on your tool).

---

## Configuration & First-Run Setup

All settings live in `config/mtm.config.json`. You can configure MTM conversationally through `mtm-orchestrator` or via CLI:

```bash
# Inspect readiness and missing tools/settings
python3 .agents/skills/mtm-orchestrator/scripts/mtm_configure.py --status

# Configure Obsidian vault path
python3 .agents/skills/mtm-orchestrator/scripts/mtm_configure.py --vault "/path/to/your/ObsidianVault"

# Update owner, timezone, resolution, frame rate, or tool toggles
python3 .agents/skills/mtm-orchestrator/scripts/mtm_configure.py \
  --set system.owner="your-name" \
  --set system.timezone="Asia/Dubai" \
  --set production.default_resolution=1920x1080 \
  --set production.default_frame_rate=30

# Validate config and paths
python3 scripts/mtm.py config check
python3 scripts/mtm.py tools
```

### Installing Optional Production Tools (macOS)

Depending on which scenes and audio workflows you use, you may want to install:
- **Media inspection & assembly previews:** `ffmpeg` / `ffprobe` (e.g. `brew install ffmpeg`)
- **Math & technical animations:** `manim` (Manim Community Edition)
- **Motion graphics:** `node` / `npm` + Remotion (per scene `remotion/` package)
- **3D scenes:** `blender`
- **Audio & editing:** `Audacity`, `DaVinci Resolve`
- **Knowledge archive:** `Obsidian`

The orchestrator checks installed tools via `scripts/mtm_tools.py` and will never install software or spend paid API credits without your explicit approval.

---

## Production Stages & Approval Gates

MTM enforces a strict 10-stage sequence with user approval checkpoints between stages:

1. **Initialize project** (`mtm new "Title"`, brief from `templates/video-brief.md`)
2. **Research** (`mtm-research` → `research/research.md`, `sources.md`, `claims.md`, `research-brief.md`)
3. **Script** (`mtm-scriptwriter` → `script/outline.md`, `script.md`, `narration.md`)
4. **Storyboard** (`mtm-storyboard` + `mtm scenes` → `storyboard/*`, `scenes/scenes.json`)
5. **Animation** (`mtm-manim-animator` / `mtm-remotion-animator` / `mtm-blender-animator`, low-res previews first, sequential renders for 8 GB M1 RAM)
6. **Audio** (`mtm-audio-producer` + `mtm audio` → narration cleanup, licensed music/SFX, stems)
7. **Assembly** (`mtm-video-assembler` → DaVinci Resolve-ready scene exports, stems, `edit/edit-decision-list.md`)
8. **Quality control** (`mtm-quality-control` → `logs/quality-report.md`, `logs/release-checklist.md`)
9. **Final user review** (`ready_for_review` → manual DaVinci Resolve polish & user sign-off; never auto-published)
10. **Archive** (`mtm-obsidian-archivist` + `mtm archive archive PROJECT_ID` → non-destructive copy to Obsidian)

---

## Repository Structure

```text
MTM-Creator-Kit/
├── AGENTS.md                  # Global agent rules and workflow constraints
├── README.md                  # Setup, cross-tool installation, and usage guide
├── bin/mtm                    # Shell wrapper for scripts/mtm.py
├── config/mtm.config.json     # Paths, defaults, tool toggles, budget, approval gates
├── templates/video-brief.md   # Video production brief template
├── projects/                  # Active & archived video project directories
├── exports/                   # Top-level exports directory
├── logs/                      # Top-level logs directory
├── scripts/                   # Core MTM CLI modules (mtm.py, mtm_*.py)
└── .agents/skills/            # mtm-orchestrator + 10 specialist MTM skills
```
