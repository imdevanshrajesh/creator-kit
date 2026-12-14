# Creator Kit

An AI-assisted, checkpoint-driven video production pipeline for educational, technical, and explainer videos—taking a natural-language idea from research and scriptwriting through storyboarding, animation (Manim, Remotion, Blender), audio production, DaVinci Resolve assembly, quality control, and Obsidian archiving.

---

## How It Works

Creator Kit is organized as a universal **Agent Skill suite** inside `.agents/skills/` backed by Python automation in `scripts/` and configuration in `config/creator-kit.config.json`:

- **Coordinator:** `video-orchestrator` (`.agents/skills/video-orchestrator/SKILL.md`)
- **Specialist skills:** `video-research`, `video-scriptwriter`, `video-storyboard`, `video-manim-animator`, `video-remotion-animator`, `video-blender-animator`, `video-audio-producer`, `video-assembler`, `video-quality-control`, `video-obsidian-archivist`

You interact in **natural language**. The orchestrator invokes the Creator Kit CLI scripts, creates project files, validates outputs, and pauses at every major stage for your explicit approval.

---

## Quick Start

### 1. Open or Install the Skill

- **Inside this repo (zero setup):** Open `~/creator-kit` in Antigravity, OpenAI Codex CLI, Cursor, or any Agent-Skills-compatible tool—`.agents/skills/` and `AGENTS.md` are discovered automatically.
- **Globally across any workspace:** Link the skills into your tool's global skills directory (see [Installing & Accessing Across AI Tools](#installing--accessing-across-ai-tools) below).

### 2. Run First-Time Setup

Ask your AI assistant:

> "Run Creator Kit first-run setup and check my configuration."

Or run the readiness check directly:

```bash
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --status
```

First-run setup walks you through:
- Configuring your Obsidian vault path (`paths.obsidian_vault_path`)
- Inspecting installed vs missing production tools (`ffmpeg`, `ffprobe`, `manim`, `blender`, `DaVinci Resolve`, `Audacity`, `Obsidian`)
- Reviewing defaults (`1920x1080`, `30` fps, `16:9`, `48000` Hz audio)
- Confirming cost safety (`allow_paid_api_calls: false`, `$10/mo` cap) and MacBook M1 (8 GB RAM) sequential rendering rules

### 3. Start a Video

Give your AI assistant a video idea in natural language:

> "Start a new video about how KV caching speeds up LLM inference for intermediate developers, around 8 minutes."

Or resume an existing project:

> "Continue video project `2026-12-13-how-ai-agents-work`."

---

## Installing & Accessing Across AI Tools

Creator Kit follows the standard `SKILL.md` Agent Skills format (`name` + YAML `description` + `scripts/` + `references/`), so the same skills work across tools.

### Automated Installer (Recommended)

Use `install_skills.py` to symlink (default, stays synced with updates in this repo) or copy all 11 Creator Kit skills (`video-orchestrator` + 10 specialists) into your tool's global skills directory.

Preview with `--dry-run` first:

```bash
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity --dry-run
```

Install for one or more tools:

| Tool | Command | Destination |
|---|---|---|
| **Antigravity** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity` | `~/.gemini/config/skills/` |
| **Shared Agent Skills** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target agents` | `~/.agents/skills/` |
| **Claude Code** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target claude` | `~/.claude/skills/` |
| **OpenAI Codex CLI** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target codex` | `~/.codex/skills/` |
| **Gemini CLI** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target gemini` | `~/.gemini/skills/` |
| **Cursor** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target cursor` | `~/.cursor/skills/` |
| **All of the above** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target all` | All targets above |
| **Any other tool** | `python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target custom --dest /path/to/skills` | Custom directory |

Options:
- `--mode copy` — Copy files instead of symlinking (useful if your tool blocks symlinks outside its config dir).
- `--only-orchestrator` — Link/copy only `video-orchestrator`.
- `--force` — Replace existing skill entries at the destination.
- `--uninstall` — Remove symlinks pointing to this repository.

### Manual Installation (Any Tool)

1. **Workspace-local:** Copy or symlink `~/creator-kit/.agents/skills/video-*` into your workspace's `.agents/skills/`, `.claude/skills/`, `.gemini/skills/`, or `.cursor/skills/` folder.
2. **Global:** Symlink or copy `~/creator-kit/.agents/skills/video-*` into your tool's global skills folder.
3. **Outside-repo invocation:** When running from a different working directory, ensure the agent can access `~/creator-kit` (or set `export CREATOR_KIT_ROOT="$HOME/creator-kit"`).

### How to Trigger the Skill

- **Automatic (model-invoked):** Mention Creator Kit or a video idea (e.g. *"Start a video project on..."*, *"Configure Creator Kit"*, *"Check video project status"*).
- **Explicit:** Invoke `video-orchestrator` directly by name (e.g. `/video-orchestrator` or *"Use the video-orchestrator skill to..."* depending on your tool).

---

## Configuration & First-Run Setup

All settings live in `config/creator-kit.config.json`. You can configure Creator Kit conversationally through `video-orchestrator` or via CLI:

```bash
# Inspect readiness and missing tools/settings
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --status

# Configure Obsidian vault path
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --vault "/path/to/your/ObsidianVault"

# Update owner, timezone, resolution, frame rate, or tool toggles
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py \
  --set system.owner="your-name" \
  --set system.timezone="Asia/Dubai" \
  --set production.default_resolution=1920x1080 \
  --set production.default_frame_rate=30

# Validate config and paths
python3 scripts/creator.py config check
python3 scripts/creator.py tools
```

### Installing Optional Production Tools (macOS)

Depending on which scenes and audio workflows you use, you may want to install:
- **Media inspection & assembly previews:** `ffmpeg` / `ffprobe` (e.g. `brew install ffmpeg`)
- **Math & technical animations:** `manim` (Manim Community Edition)
- **Motion graphics:** `node` / `npm` + Remotion (per scene `remotion/` package)
- **3D scenes:** `blender`
- **Audio & editing:** `Audacity`, `DaVinci Resolve`
- **Knowledge archive:** `Obsidian`

The orchestrator checks installed tools via `scripts/creator_tools.py` and will never install software or spend paid API credits without your explicit approval.

---

## Production Stages & Approval Gates

Creator Kit enforces a strict 10-stage sequence with user approval checkpoints between stages:

1. **Initialize project** (`bin/creator-kit new "Title"`, brief from `templates/video-brief.md`)
2. **Research** (`video-research` → `research/research.md`, `sources.md`, `claims.md`, `research-brief.md`)
3. **Script** (`video-scriptwriter` → `script/outline.md`, `script.md`, `narration.md`)
4. **Storyboard** (`video-storyboard` + `creator-kit scenes` → `storyboard/*`, `scenes/scenes.json`)
5. **Animation** (`video-manim-animator` / `video-remotion-animator` / `video-blender-animator`, low-res previews first, sequential renders for 8 GB M1 RAM)
6. **Audio** (`video-audio-producer` + `creator-kit audio` → narration cleanup, licensed music/SFX, stems)
7. **Assembly** (`video-assembler` → DaVinci Resolve-ready scene exports, stems, `edit/edit-decision-list.md`)
8. **Quality control** (`video-quality-control` → `logs/quality-report.md`, `logs/release-checklist.md`)
9. **Final user review** (`ready_for_review` → manual DaVinci Resolve polish & user sign-off; never auto-published)
10. **Archive** (`video-obsidian-archivist` + `creator-kit archive archive PROJECT_ID` → non-destructive copy to Obsidian)

---

## Repository Structure

```text
creator-kit/
├── AGENTS.md                        # Global agent rules and workflow constraints
├── README.md                        # Setup, cross-tool installation, and usage guide
├── bin/creator-kit                  # Shell wrapper for scripts/creator.py
├── config/creator-kit.config.json   # Paths, defaults, tool toggles, budget, approval gates
├── templates/video-brief.md         # Video production brief template
├── projects/                        # Active & archived video project directories
├── exports/                         # Top-level exports directory
├── logs/                            # Top-level logs directory
├── scripts/                         # Core Creator Kit CLI modules (creator.py, creator_*.py)
└── .agents/skills/                  # video-orchestrator + 10 specialist video-* skills
```
