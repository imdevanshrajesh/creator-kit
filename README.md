<div align="center">

# 🎬 Creator Kit

**An AI-assisted, checkpoint-driven video production pipeline for educational, technical, and explainer videos.**

From a single natural-language idea through verified research, scriptwriting, storyboarding, modular animation, audio preparation, DaVinci Resolve assembly, quality control, and Obsidian archiving.

<p>
  <img src="https://img.shields.io/badge/Agent_Skills-11_Skills-6366F1?style=for-the-badge" alt="11 Agent Skills" />
  <img src="https://img.shields.io/badge/Workflow-10_Stage_Gated-10B981?style=for-the-badge" alt="10 Stage Gated Workflow" />
  <img src="https://img.shields.io/badge/Paid_APIs-Disabled_by_Default-F59E0B?style=for-the-badge" alt="Paid APIs Disabled by Default" />
</p>

<p>
  <img src="https://img.shields.io/badge/Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" />
  <img src="https://img.shields.io/badge/Manim-CE-E85D04?style=flat-square&logo=python&logoColor=white" alt="Manim CE" />
  <img src="https://img.shields.io/badge/Remotion-React-0B84F3?style=flat-square&logo=react&logoColor=white" alt="Remotion" />
  <img src="https://img.shields.io/badge/Blender-3D-EA7600?style=flat-square&logo=blender&logoColor=white" alt="Blender" />
  <img src="https://img.shields.io/badge/DaVinci_Resolve-Editing-233A51?style=flat-square&logo=davinciresolve&logoColor=white" alt="DaVinci Resolve" />
  <img src="https://img.shields.io/badge/Audacity-Audio-0000CC?style=flat-square&logo=audacity&logoColor=white" alt="Audacity" />
  <img src="https://img.shields.io/badge/FFmpeg-Media-007808?style=flat-square&logo=ffmpeg&logoColor=white" alt="FFmpeg" />
  <img src="https://img.shields.io/badge/Obsidian-Archive-7C3AED?style=flat-square&logo=obsidian&logoColor=white" alt="Obsidian" />
</p>

</div>

---

## ⚡ Install via `npx skills`

Install all 11 Creator Kit skills globally across **Antigravity**, **Claude Code**, **Codex**, **Gemini CLI**, **Cursor**, and other Agent-Skills-compatible tools:

```bash
npx skills add https://github.com/imdevanshrajesh/creator-kit -g
```

> **Note:** Clone this repository to `~/creator-kit` as your local production workspace and CLI backend:
> ```bash
> git clone https://github.com/imdevanshrajesh/creator-kit.git ~/creator-kit
> ```

<details>
<summary>Alternative: install specific skills, preview, or link via bundled Python installer</summary>

```bash
# List available skills without installing
npx skills add https://github.com/imdevanshrajesh/creator-kit --list

# Install only the orchestrator
npx skills add https://github.com/imdevanshrajesh/creator-kit -g -s video-orchestrator

# Or symlink directly from your local clone using the bundled installer
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity claude --dry-run
python3 ~/creator-kit/.agents/skills/video-orchestrator/scripts/install_skills.py --target antigravity claude
```

Supported `--target` values in `install_skills.py`: `antigravity`, `agents`, `claude`, `codex`, `gemini`, `cursor`, `all`, or `custom --dest /path/to/skills`.

</details>

---

## 🧭 How the Pipeline Works

Creator Kit enforces a **strict 10-stage workflow**. Every major stage requires your explicit approval before advancing—no silent skips, no unverified claims, and no automatic publishing.

```mermaid
flowchart LR
  S1["1. Init"] --> S2["2. Research"]
  S2 --> S3["3. Script"]
  S3 --> S4["4. Storyboard"]
  S4 --> S5["5. Animation"]
  S5 --> S6["6. Audio"]
  S6 --> S7["7. Assembly"]
  S7 --> S8["8. QC"]
  S8 --> S9["9. Review"]
  S9 --> S10["10. Archive"]
```

| Stage | Skill | Key Deliverables | Approval Gate |
|---|---|---|---|
| **1. Initialize** | `video-orchestrator` | `project.json`, `logs/video-brief.md` | Brief & project setup |
| **2. Research** | `video-research` | `research.md`, `sources.md`, `claims.md`, `research-brief.md` | Verified sources & claims |
| **3. Script** | `video-scriptwriter` | `outline.md`, `script.md`, `narration.md` | Title, outline & narration |
| **4. Storyboard** | `video-storyboard` | `storyboard.md`, `scenes.json`, `asset-manifest.md` | Scene plan & tool routing |
| **5. Animation** | `video-manim-animator` / `remotion` / `blender` | Per-scene code, low-res previews, `exports/scenes/` | Preview & final renders |
| **6. Audio** | `video-audio-producer` | `audio-plan.md`, stems, `asset-licence-register.md` | Licences & audio mix |
| **7. Assembly** | `video-assembler` | `edit-decision-list.md`, `assembly-manifest.json`, preview | DaVinci Resolve package |
| **8. Quality Control** | `video-quality-control` | `logs/quality-report.md`, `logs/release-checklist.md` | QC sign-off |
| **9. Final Review** | `video-orchestrator` | `ready_for_review` → manual Resolve polish | Creator sign-off |
| **10. Archive** | `video-obsidian-archivist` | Non-destructive copy to `<vault>/<obsidian_folder>/` | Archived record |

---

## 🛠️ Production Stack & Tools

Creator Kit detects available CLI tools and macOS apps automatically (`bin/creator-kit tools`) without installing anything unless you approve it.

| Icon | Tool | Role in Pipeline | Install / Notes (macOS) |
|---|---|---|---|
| <img src="https://img.shields.io/badge/-Python-3776AB?style=flat-square&logo=python&logoColor=white" alt="Python" /> | **Python 3** | Core CLI, project state, workflow & gates | Built-in / Homebrew |
| <img src="https://img.shields.io/badge/-Manim-E85D04?style=flat-square&logo=python&logoColor=white" alt="Manim" /> | **Manim CE** | Mathematical equations, graphs, architecture diagrams | `pip install manim` / `brew` |
| <img src="https://img.shields.io/badge/-Remotion-0B84F3?style=flat-square&logo=react&logoColor=white" alt="Remotion" /> | **Remotion** | Animated typography, charts, timelines, UI demos | Node.js + per-scene `remotion/` |
| <img src="https://img.shields.io/badge/-Blender-EA7600?style=flat-square&logo=blender&logoColor=white" alt="Blender" /> | **Blender** | 3D environments, spatial scenes, camera motion | `brew install --cask blender` |
| <img src="https://img.shields.io/badge/-FFmpeg-007808?style=flat-square&logo=ffmpeg&logoColor=white" alt="FFmpeg" /> | **FFmpeg & FFprobe** | Media validation, resolution/FPS checks, previews | `brew install ffmpeg` |
| <img src="https://img.shields.io/badge/-Audacity-0000CC?style=flat-square&logo=audacity&logoColor=white" alt="Audacity" /> | **Audacity** | Optional narration cleanup & noise reduction | `brew install --cask audacity` |
| <img src="https://img.shields.io/badge/-Resolve-233A51?style=flat-square&logo=davinciresolve&logoColor=white" alt="DaVinci Resolve" /> | **DaVinci Resolve** | Final timeline editing & Fairlight audio mixing | Manual install |
| <img src="https://img.shields.io/badge/-Obsidian-7C3AED?style=flat-square&logo=obsidian&logoColor=white" alt="Obsidian" /> | **Obsidian** | Long-term knowledge base & project archiving | `brew install --cask obsidian` |

---

## 🤖 The 11-Skill Agent Suite

All skills live in [`.agents/skills/`](./.agents/skills/) and follow the open Agent Skills `SKILL.md` standard:

- 🎯 **`video-orchestrator`** — Main production coordinator, gatekeeper, setup & installer
- 🔎 **`video-research`** — Primary-source research, claim verification & citation register
- ✍️ **`video-scriptwriter`** — Outlines, conversational narration (~130–150 wpm) & visual cues
- 🎨 **`video-storyboard`** — Scene breakdown, timing, asset planning & structured `scenes.json`
- 📐 **`video-manim-animator`** — Modular Manim Community Edition Python scenes
- ⚡ **`video-remotion-animator`** — Deterministic React/TypeScript motion graphics
- 🧊 **`video-blender-animator`** — Scripted 3D Blender scenes & Eevee/Cycles renders
- 🎙️ **`video-audio-producer`** — Voiceover cleanup, licence checks & separated audio stems
- 🎞️ **`video-assembler`** — Compatible H.264/WAV packaging & DaVinci Resolve EDL handoff
- ✅ **`video-quality-control`** — Independent file, media, licence & claim verification
- 🗂️ **`video-obsidian-archivist`** — Non-destructive Obsidian vault archiving & wikilinks

---

## 🚀 Quick Start

### 1. Run First-Time Setup

Open `~/creator-kit` (or invoke `video-orchestrator` from any workspace) and ask your AI assistant:

> *"Run Creator Kit first-run setup and check my configuration."*

Or inspect readiness directly in the terminal:

```bash
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --status
./bin/creator-kit config check
./bin/creator-kit tools
```

### 2. Start or Resume a Video

Give your AI assistant a natural-language prompt:

> *"Start a new video about how KV caching speeds up LLM inference for intermediate developers, around 8 minutes."*

Or resume an existing project:

> *"Continue video project `2026-12-13-how-ai-agents-work`."*

---

## 💻 CLI & Configuration Reference

All defaults live in [`config/creator-kit.config.json`](./config/creator-kit.config.json) (`1920x1080`, `30` fps, `16:9`, `48000` Hz WAV, `mp4`/`h264`).

<details>
<summary>View CLI commands & configuration options</summary>

```bash
# Projects
./bin/creator-kit new "Video Title"
./bin/creator-kit projects
./bin/creator-kit status PROJECT_ID

# Workflow & Approval Gates
./bin/creator-kit workflow status PROJECT_ID
./bin/creator-kit workflow can-start PROJECT_ID STAGE
./bin/creator-kit workflow start PROJECT_ID STAGE
./bin/creator-kit approve status PROJECT_ID
./bin/creator-kit approve approve PROJECT_ID STAGE
./bin/creator-kit approve reject PROJECT_ID STAGE "Reason"

# Scenes, Assets & Rendering
./bin/creator-kit scenes init PROJECT_ID
./bin/creator-kit scenes add PROJECT_ID --title "..." --description "..." --tool manim|remotion|blender --duration 10
./bin/creator-kit scenes list PROJECT_ID
./bin/creator-kit scenes check PROJECT_ID
./bin/creator-kit render PROJECT_ID SC01 --quality low --class-name MainScene --execute
./bin/creator-kit assets init PROJECT_ID
./bin/creator-kit assets list PROJECT_ID
./bin/creator-kit assets check PROJECT_ID

# Audio, Media & Obsidian Archiving
./bin/creator-kit audio init PROJECT_ID
./bin/creator-kit audio list PROJECT_ID
./bin/creator-kit audio check PROJECT_ID
./bin/creator-kit media /path/to/video.mp4
./bin/creator-kit archive configure /path/to/ObsidianVault
./bin/creator-kit archive check
./bin/creator-kit archive archive PROJECT_ID

# Configuration Helper
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --vault "/path/to/ObsidianVault"
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py \
  --set system.owner="your-name" \
  --set system.timezone="Asia/Dubai" \
  --set production.default_resolution=1920x1080 \
  --set production.default_frame_rate=30
```

</details>

---

## 🛡️ Guardrails & Hardware Constraints

- **Human-in-the-loop:** Every stage gate, file overwrite/deletion, software install, and paid API toggle requires explicit user approval. Never auto-publishes.
- **Cost safety:** `allow_paid_api_calls: false` by default with a `$10/mo` configurable cap (`ai.monthly_api_budget_usd`).
- **Low-memory friendly:** Tuned for Apple MacBook M1 (8 GB unified memory, 256 GB SSD)—renders one scene sequentially with low-resolution previews before final renders.
- **Voice integrity:** Uses your own recorded narration; never clones or synthesizes voice without explicit permission.

---

## 📁 Repository Structure

```text
creator-kit/
├── AGENTS.md                        # Global agent rules and workflow constraints
├── README.md                        # Overview, npx skills install, and CLI guide
├── bin/creator-kit                  # Shell wrapper for scripts/creator.py
├── config/creator-kit.config.json   # Paths, defaults, tool toggles, budget, approval gates
├── templates/video-brief.md         # Video production brief template
├── projects/                        # Active & archived video project directories
├── exports/                         # Top-level exports directory
├── logs/                            # Top-level logs directory
├── scripts/                         # Core CLI modules (creator.py, creator_*.py)
└── .agents/skills/                  # video-orchestrator + 10 specialist video-* skills
```
