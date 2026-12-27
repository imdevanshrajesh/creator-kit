# 🎬 Video Production Pipeline

CreatorKit Studio enforces a **checkpoint-driven 10-stage workflow** for educational, technical, and explainer videos. Every major stage requires explicit creator approval before advancing—no silent skips, no fabricated sources, and no automatic publishing.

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

## 10-Stage Workflow

| Stage | Skill | Key Deliverables | Approval Gate |
| :--- | :--- | :--- | :--- |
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

## The 11 Core Video Skills

All 11 skills live in [`.agents/skills/`](../.agents/skills/) and follow the open Agent Skills `SKILL.md` specification:

- **`video-orchestrator`** — Main production coordinator, gatekeeper, setup & installer
- **`video-research`** — Primary-source research, claim verification & citation register
- **`video-scriptwriter`** — Outlines, conversational narration (~130–150 wpm) & visual cues
- **`video-storyboard`** — Scene breakdown, timing, asset planning & structured `scenes.json`
- **`video-manim-animator`** — Modular Manim Community Edition Python scenes
- **`video-remotion-animator`** — Deterministic React/TypeScript motion graphics
- **`video-blender-animator`** — Scripted 3D Blender scenes & Eevee/Cycles renders
- **`video-audio-producer`** — Voiceover cleanup, licence checks & separated 48 kHz WAV stems
- **`video-assembler`** — Compatible H.264/WAV packaging & DaVinci Resolve EDL handoff
- **`video-quality-control`** — Independent file, media, licence & claim verification
- **`video-obsidian-archivist`** — Non-destructive Obsidian vault archiving & wikilinks

Install all 11 video skills into any supported agent:

```bash
./creator-kit install --category video --agent antigravity --scope global
# Or via Vercel Skills CLI:
npx skills add https://github.com/imdevanshrajesh/creator-kit -g
```

## CLI Reference

Both `./creator-kit` and `./bin/creator-kit` invoke [`scripts/creator.py`](../scripts/creator.py) for all video production operations:

```bash
# Projects
./creator-kit new "Video Title"
./creator-kit projects
./creator-kit status PROJECT_ID

# Workflow & Approval Gates
./creator-kit workflow status PROJECT_ID
./creator-kit workflow can-start PROJECT_ID STAGE
./creator-kit workflow start PROJECT_ID STAGE
./creator-kit approve status PROJECT_ID
./creator-kit approve approve PROJECT_ID STAGE
./creator-kit approve reject PROJECT_ID STAGE "Reason"

# Scenes, Assets & Rendering
./creator-kit scenes init PROJECT_ID
./creator-kit scenes add PROJECT_ID --title "..." --description "..." --tool manim|remotion|blender --duration 10
./creator-kit scenes list PROJECT_ID
./creator-kit scenes check PROJECT_ID
./creator-kit render PROJECT_ID SC01 --quality low --class-name MainScene --execute
./creator-kit assets init PROJECT_ID
./creator-kit assets list PROJECT_ID
./creator-kit assets check PROJECT_ID

# Audio, Media & Obsidian Archiving
./creator-kit audio init PROJECT_ID
./creator-kit audio list PROJECT_ID
./creator-kit audio check PROJECT_ID
./creator-kit media /path/to/video.mp4
./creator-kit archive configure /path/to/ObsidianVault
./creator-kit archive check
./creator-kit archive archive PROJECT_ID

# System & Configuration
./creator-kit tools
./creator-kit config check
./creator-kit config show
python3 .agents/skills/video-orchestrator/scripts/creator_configure.py --status
```

## Configuration & Guardrails

Defaults are stored in [`config/creator-kit.config.json`](../config/creator-kit.config.json):

- **Media defaults**: `1920x1080`, `30` FPS, `16:9`, H.264 MP4, `48000` Hz WAV stems.
- **Cost safety**: `allow_paid_api_calls: false` by default with a `$10/mo` configurable cap (`ai.monthly_api_budget_usd`).
- **Low-memory tuning**: Designed for Apple MacBook M1 (8 GB unified memory, 256 GB SSD) — sequential per-scene low-resolution previews before full renders.
- **Visual Design System**: See [`newdesign.md`](../newdesign.md) for the Mineral & Ink architectural-editorial motion design specification.
- **Obsidian safety**: Vault location is read strictly from `config/creator-kit.config.json`; archiving never modifies source project files.
