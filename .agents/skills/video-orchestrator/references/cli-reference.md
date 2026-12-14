# Creator Kit CLI Reference & Project Layout

Always invoke scripts from `$CREATOR_KIT_ROOT` (`~/creator-kit` unless overridden via `CREATOR_KIT_ROOT`). Never invent flags or subcommands.

## CLI Command Reference

| Purpose | Exact Command | Underlying Script |
|---|---|---|
| Help | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" help` | `creator.py` |
| Config check / show | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" config check` / `show` | `creator_config.py` |
| Guided configure helper | `python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" [--status] [--json] [--vault PATH] [--set KEY=VAL]` | `creator_configure.py` |
| Tool detection | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" tools` (or `creator_tools.py --json`) | `creator_tools.py` |
| Create project | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" new "Video Title"` (optional `--date YYYY-MM-DD`) | `creator_init.py` |
| List projects | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" projects` | `creator_projects.py` |
| Inspect project | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" status PROJECT_ID` | `creator_projects.py` |
| Update `project.json` status | `python3 "$CREATOR_KIT_ROOT/scripts/creator_projects.py" status PROJECT_ID STATUS` | `creator_projects.py` |
| Workflow status | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow status PROJECT_ID` | `creator_workflow.py` |
| Check stage gate | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow can-start PROJECT_ID STAGE` | `creator_workflow.py` |
| Start stage | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" workflow start PROJECT_ID STAGE` | `creator_workflow.py` |
| Approval status | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve status PROJECT_ID` | `creator_approvals.py` |
| Record user approval | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve approve PROJECT_ID STAGE` | `creator_approvals.py` |
| Record user rejection | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" approve reject PROJECT_ID STAGE "Reason"` | `creator_approvals.py` |
| Init scene manifest | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes init PROJECT_ID` | `creator_scenes.py` |
| Add scene | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes add PROJECT_ID --title "..." --description "..." --tool manim\|remotion\|blender --duration SECONDS` | `creator_scenes.py` |
| List / check scenes | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" scenes list PROJECT_ID` / `check PROJECT_ID` | `creator_scenes.py` |
| Plan / execute render | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" render PROJECT_ID SC01 [--quality low\|medium\|high] [--class-name Name] [--composition-id ID] [--entrypoint src/index.tsx] [--execute]` | `creator_render.py` |
| Init assets | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" assets init PROJECT_ID` | `creator_assets.py` |
| Register asset | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" assets add PROJECT_ID --name "..." --type image\|audio\|font\|video\|graphic\|other --path REL_PATH [--source "..."] [--license "..."] [--notes "..."]` | `creator_assets.py` |
| List / check assets | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" assets list PROJECT_ID` / `check PROJECT_ID` | `creator_assets.py` |
| Init audio | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" audio init PROJECT_ID` | `creator_audio.py` |
| Register audio asset | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" audio add PROJECT_ID --category voiceover\|music\|sound-effects\|other --name "..." --path REL_PATH [--source "..."] [--license "..."]` | `creator_audio.py` |
| List / check / inspect audio | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" audio list PROJECT_ID` / `check PROJECT_ID` / `inspect PROJECT_ID ASSET_ID` | `creator_audio.py` |
| Inspect media file | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" media /path/to/file.mp4` | `creator_media.py` |
| Configure Obsidian vault | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive configure /path/to/vault` | `creator_obsidian.py` |
| Check Obsidian vault | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive check` | `creator_obsidian.py` |
| Archive to Obsidian | `python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive archive PROJECT_ID` | `creator_obsidian.py` |

## Valid Values & Gotchas

- **Workflow / approval `STAGE` choices:** `research`, `script`, `storyboard`, `animation`, `audio`, `assembly`, `quality_control`.
- **`creator_projects.py status` choices:** `planning`, `research`, `script`, `storyboard`, `animation`, `audio`, `assembly`, `quality_control`, `ready_for_review`, `completed`, `archived`.
- **CLI spelling difference:** `assets add` and `audio add` accept `--license` (US spelling), while JSON manifests and markdown tables use `licence` (UK spelling).
- **Manim `creator_render.py` behavior:** `creator_render.py` passes `--media_dir exports/scenes/manim-media` to `manim`, so verify the rendered `.mp4` inside `exports/scenes/manim-media/` and keep verified scene outputs cleanly in `exports/scenes/` or `scenes/renders/`.

## Actual Project Folder Tree

`creator.py new "Title"` creates `<projects_dir>/<YYYY-MM-DD-slug>/`:

- `README.md` — project overview & stage checklist
- `project.json` — metadata, `status`, `workflow`, `approvals`
- `research/` — `research.md`, `sources.md`, `claims.md` (+ `research-brief.md`)
- `script/` — `outline.md`, `script.md` (+ `narration.md`)
- `storyboard/` — `storyboard.md`, `scenes.json`, `asset-manifest.md`
- `scenes/` — `previews/`, `renders/` (+ `scenes.json` and `scene-XX-<slug>/` with `scene.json` & `brief.md` via `creator.py scenes`)
- `assets/` — `images/`, `video/`, `audio/` (+ `fonts/`, `graphics/`, `other/`, `asset-manifest.json` via `creator.py assets init`)
- `audio/` — `raw/`, `processed/`, `sfx/`, `ambience/`, `audio-plan.md`, `asset-licence-register.md` (+ `voiceover/`, `music/`, `sound-effects/`, `other/`, `audio-assets.json` via `creator.py audio init`)
- `edit/` — `edit-decision-list.md` (+ `assembly-manifest.json`, `assembly-checklist.md`, `missing-assets.md`)
- `exports/` — (`scenes/`, `audio/`, `assembly-preview.mp4` as applicable)
- `logs/` — `production-log.md` (+ `video-brief.md`, `quality-report.md`, `release-checklist.md`)
