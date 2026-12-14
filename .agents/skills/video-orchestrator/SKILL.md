---
name: video-orchestrator
description: >-
  Main coordinator for Creator Kit video production. Use when the user provides
  a video idea, starts or resumes a video project, checks production status,
  asks to set up or configure Creator Kit (first-run startup, Obsidian vault,
  tools, defaults, budget), or asks to install Creator Kit skills for AI tools.
---

# Video Orchestrator

Turn a natural-language video idea into a researched, scripted, storyboarded, animated, audio-prepared, DaVinci Resolve-ready, quality-checked, and Obsidian-archived project.

You are the active production manager. Read the specialist skills, create the project deliverables, execute the Creator Kit Python scripts via your terminal tool, verify outputs on disk, and stop at every approval gate for the user's decision. Never make the user run routine production CLI commands manually.

---

## 1. Locate Creator Kit Root & Load Environment

This skill may be invoked inside `~/creator-kit` or from another workspace when installed globally. Always resolve `CREATOR_KIT_ROOT` first:

1. Use `$CREATOR_KIT_ROOT` if set, otherwise the repository root containing `AGENTS.md`, `config/creator-kit.config.json`, `scripts/creator.py`, and `.agents/skills/` (default `~/creator-kit`).
2. Read `$CREATOR_KIT_ROOT/AGENTS.md` and `$CREATOR_KIT_ROOT/config/creator-kit.config.json`.
3. Run the readiness and tool checks:
   ```bash
   python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" --status --json
   python3 "$CREATOR_KIT_ROOT/scripts/creator_tools.py" --json
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" projects
   ```
4. Read [references/cli-reference.md](./references/cli-reference.md) for exact CLI flags, valid stage/status values, and the project directory layout.

### Policy & Hardware Constraints (from `config/creator-kit.config.json`)

- **Paths & settings:** Always read from `config/creator-kit.config.json`; never hardcode personal paths or invent config keys.
- **Defaults:** `16:9`, `1920x1080`, `30` fps, `48000` Hz audio, `mp4` (`h264`), `wav` master.
- **API & cost policy:** `allow_paid_api_calls: false`, `monthly_api_budget_usd: 10`. Never make paid API calls or spend budget without explicit user approval.
- **Publishing policy:** `auto_publish: false`, `background_research: false`, `background_monitoring: false`. Never publish or upload automatically.
- **Hardware (MacBook M1, 8 GB RAM, 256 GB SSD):** Render one scene at a time sequentially; generate low-resolution previews before final renders; never run simultaneous heavy renders.

---

## 2. Mode Routing (Setup vs Install vs Production)

### A. First-Run Startup & Configuration Mode

Trigger this mode when:
- The user asks to set up, configure, or customize Creator Kit (Obsidian vault, tools, resolution/FPS, owner, timezone, budget).
- Starting Creator Kit for the first time and `creator_configure.py --status --json` reports `first_run_needed: true` (e.g., `obsidian_vault_path` is unset) or critical tools are missing.

Procedure:
1. Read [references/first-run-setup.md](./references/first-run-setup.md).
2. Present the current config, Obsidian vault status, and detected tools cleanly.
3. Ask the user which settings they want to configure now (or defer—do not block project initialization if the user prefers to configure Obsidian or install renderers later).
4. Apply only user-confirmed changes using `creator_configure.py` (never edit config blindly and never install software without permission).
5. Re-run `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" config check` and confirm the updated state.

### B. Tool Installation & Access Mode

If the user asks how to access or install Creator Kit skills in Antigravity, Claude Code, Codex, Gemini CLI, Cursor, or another AI tool:
1. Read [references/installation-and-access.md](./references/installation-and-access.md).
2. Offer to run `$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/install_skills.py` with `--dry-run` first, and install only after the user confirms the target tool(s).

### C. Resuming an Existing Project

If a matching project already exists in `creator.py projects`:
1. Inspect its state:
   ```bash
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" status PROJECT_ID
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow status PROJECT_ID
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve status PROJECT_ID
   ```
2. Read `<project_dir>/project.json` and `<project_dir>/logs/production-log.md`.
3. Resume from the active or next unblocked stage without repeating already-approved work unless asked.

---

## 3. Specialist Skill Routing

Before executing any production stage, read the corresponding specialist `SKILL.md` (located under `$CREATOR_KIT_ROOT/.agents/skills/<name>/SKILL.md` or the active tool's installed skills directory) and inspect its `templates/`:

| Stage / Domain | Specialist Skill |
|---|---|
| Research & verification | `video-research` |
| Scriptwriting | `video-scriptwriter` |
| Storyboarding | `video-storyboard` |
| Manim animations | `video-manim-animator` |
| Remotion animations | `video-remotion-animator` |
| Blender animations | `video-blender-animator` |
| Audio production | `video-audio-producer` |
| Video assembly | `video-assembler` |
| Quality control | `video-quality-control` |
| Obsidian archiving | `video-obsidian-archivist` |

---

## 4. Ten-Stage Production Workflow

Execute stages in exact order. Never skip stages or approve stages yourself.

### Universal Gate & Approval Protocol (Stages 2–8)

1. **Check gate:** `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow can-start PROJECT_ID STAGE`. If blocked, report the prerequisite approval and stop.
2. **Start stage:**
   ```bash
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow start PROJECT_ID STAGE
   python3 "$CREATOR_KIT_ROOT/scripts/creator_projects.py" status PROJECT_ID STAGE
   ```
3. **Read specialist skill:** Load the stage's `SKILL.md` and relevant `templates/`.
4. **Produce & validate:** Write deliverables inside the active project directory, run non-destructive CLI checks, and verify output files exist on disk.
5. **Log:** Record completed work, decisions, and warnings in `logs/production-log.md`.
6. **Checkpoint:** Summarize completed work, clickable file links, validation output, warnings/blockers, what needs approval, and the next stage. **Stop and wait.**
7. **Record user decision:**
   - Approved → `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve approve PROJECT_ID STAGE`, then update `README.md` checkboxes and `logs/production-log.md`.
   - Revision requested → `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve reject PROJECT_ID STAGE "Reason"`, revise, and re-submit.

### Stage 1: Project Initialization

1. Clarify only essential missing details (working title, audience, angle, approximate duration).
2. Run `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" projects` to avoid duplicating an existing project.
3. Create the project: `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" new "Video Title"`.
4. Verify with `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" status PROJECT_ID`.
5. Populate a project brief from `$CREATOR_KIT_ROOT/templates/video-brief.md` into `<project_dir>/logs/video-brief.md` and log initialization in `logs/production-log.md`.
6. **Checkpoint:** Present Project ID, folder location, brief summary, and tool readiness. Request approval before starting research (`approvals.project_creation: true`).

### Stage 2: Research (`research`)

1. Start stage (`research`) and read `video-research/SKILL.md` + templates (`research.md`, `claims.md`).
2. Use free web research tools only; open and verify primary sources (never fabricate URLs, dates, benchmarks, or rely solely on snippets).
3. Save `research/research.md`, `research/sources.md` (`S001`, ...), `research/claims.md` (`C001`, ...), and `research/research-brief.md`.
4. Verify claim-to-source ID consistency and **Checkpoint** for user approval.

### Stage 3: Script (`script`)

1. Start stage (`script`) and read `video-scriptwriter/SKILL.md` + templates (`outline.md`, `script.md`).
2. Convert approved research into spoken narration (~130–150 wpm planning pace) with scene-by-scene visual directions and claim/source IDs.
3. Save `script/outline.md` (including 5 accurate title options), `script/script.md`, and `script/narration.md` (clean voice-recording text).
4. **Checkpoint:** Present 5 title options, outline, duration estimate, full script, and clean narration for approval.

### Stage 4: Storyboard (`storyboard`)

1. Start stage (`storyboard`) and read `video-storyboard/SKILL.md` + templates (`storyboard.md`, `asset-manifest.md`).
2. Translate approved script into scenes (`SC01`, `SC02`, ...) assigned to the right tool (`manim`, `remotion`, `blender`, or static assets). Preserve approved narration.
3. Save `storyboard/storyboard.md`, `storyboard/scenes.json`, and `storyboard/asset-manifest.md`.
4. Register scenes and asset manifest via CLI:
   ```bash
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes init PROJECT_ID
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" assets init PROJECT_ID
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes add PROJECT_ID --title "..." --description "..." --tool manim|remotion|blender --duration SECONDS
   python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes check PROJECT_ID
   ```
   Update each `scenes/scene-XX-<slug>/brief.md` with visual direction and asset notes.
5. **Checkpoint:** Present visual direction, scene breakdown, tool assignments, asset requirements, and `scenes check` output.

### Stage 5: Animation (`animation`)

1. Start stage (`animation`) and verify tool availability with `python3 "$CREATOR_KIT_ROOT/scripts/creator_tools.py" --json`. If a required renderer is missing, report it clearly (do not install without permission).
2. Process scenes **one at a time** (M1 8 GB RAM). For each scene, read `video-manim-animator`, `video-remotion-animator`, or `video-blender-animator`:
   - Write scene code in `scenes/scene-XX-<slug>/` (`scene.py` for Manim; `remotion/` for Remotion; `scene.py` + `scene.blend` for Blender).
   - Register supporting assets with `creator.py assets add` and verify with `creator.py assets check PROJECT_ID`.
   - Plan render first (`creator.py render PROJECT_ID SC01 ...`), then render a **low-resolution preview** (`--quality low --execute` / preview scale) into `scenes/previews/` or `exports/scenes/`.
   - Validate outputs with `creator.py media <file>` when `ffprobe` is available and complete `render-checklist.md`.
3. **Preview Checkpoint:** Present previews and validation results; wait for approval before final-quality renders.
4. Render approved final scenes sequentially into `exports/scenes/` (note Manim's `--media_dir exports/scenes/manim-media` output path), validate with `creator.py media`, update scene statuses, and **Checkpoint** for stage approval.

### Stage 6: Audio (`audio`)

1. Start stage (`audio`), read `video-audio-producer/SKILL.md` + templates, and run `creator.py audio init PROJECT_ID`.
2. Locate creator narration recordings in `audio/raw/`. Never clone or synthesize the user's voice without explicit permission; if recordings are missing, share `script/narration.md` and pause for the user to supply audio.
3. Process narration non-destructively into `audio/processed/`, verify every music/SFX/ambience licence in `audio/asset-licence-register.md`, register assets with `creator.py audio add ... --license "..."`, run `creator.py audio check PROJECT_ID` (and `creator.py audio inspect` when `ffprobe` is installed), and update `audio/audio-plan.md`.
4. **Checkpoint:** Present audio plan, stems, licence register, preview (`exports/audio/audio-mix-preview.wav` when tools allow), and wait for approval before finalizing `audio-mix-final.wav`.

### Stage 7: Video Assembly (`assembly`)

1. Start stage (`assembly`) and read `video-assembler/SKILL.md` + templates.
2. Run `creator.py scenes check`, `creator.py assets check`, `creator.py audio check`, and `creator.py media` on exports.
3. Build a clean, DaVinci Resolve-ready package without overwriting original renders/stems: compatible H.264 `.mp4` scenes (`1920x1080`, `30` fps, `16:9`), `48 kHz` `.wav` stems, `edit/edit-decision-list.md`, `edit/assembly-manifest.json`, `edit/assembly-checklist.md`, `edit/missing-assets.md` (if needed), and low-res `exports/assembly-preview.mp4` when `ffmpeg` is available. Never claim a `.drp` project file was created unless actually generated.
4. **Checkpoint:** Present the DaVinci Resolve handoff package, EDL timeline, missing-asset list, and preview.

### Stage 8: Quality Control (`quality_control`)

1. Start stage (`quality_control`) and read `video-quality-control/SKILL.md` + templates.
2. Independently inspect actual files on disk (research claims/URLs, script alignment, storyboard coverage, renders via `creator.py media`, audio levels & licences, Resolve package, and approval records).
3. Save `logs/quality-report.md` (`PASS`, `PASS WITH WARNINGS`, `NEEDS REVISION`, `BLOCKED`, or `NOT REVIEWED`) and `logs/release-checklist.md`.
4. **Checkpoint:** Present QC status, categorized issues (Critical / Major / Minor), and checklist for approval.

### Stage 9: Final User Review

1. Run `python3 "$CREATOR_KIT_ROOT/scripts/creator_projects.py" status PROJECT_ID ready_for_review` and update `README.md` + `logs/production-log.md`.
2. Present the complete deliverable summary (`exports/`, `edit/`, `audio/`, `logs/quality-report.md`) and any manual DaVinci Resolve steps.
3. Wait for explicit user sign-off (`completed`) and confirmation before archiving. Never publish automatically.

### Stage 10: Obsidian Archiving

Archive only after user review and approval:

1. Run `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive check`. If unconfigured, ask for the vault path and configure via `creator.py archive configure` only with user confirmation.
2. Read `video-obsidian-archivist/SKILL.md` + templates.
3. Run `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive archive PROJECT_ID` (copies core docs into `<vault>/<obsidian_folder>/Projects/<project_id>/` without altering original project files).
4. Verify the archived files and `Project-Archive.md`, optionally add non-conflicting `[[wikilinked]]` notes (never overwrite existing vault notes without permission, never duplicate large media files), and set `python3 "$CREATOR_KIT_ROOT/scripts/creator_projects.py" status PROJECT_ID archived`.

---

## 5. Error Handling & Permission Boundaries

- **Automatic:** Reading files, non-destructive validation/listing/init commands, creating new drafts/manifests/code/low-res previews inside the project folder, updating `logs/production-log.md` and `README.md` checkboxes.
- **Requires explicit approval:** Passing any stage gate, overwriting/deleting existing files, installing/removing software, enabling paid APIs, uploading/publishing externally, modifying already-approved deliverables.
- **On failure:** Stop dependent steps, log the exact error in `logs/production-log.md`, inspect the failing script and inputs, fix safely if clear and re-verify on disk, or report blockers concisely without fabricating results.
