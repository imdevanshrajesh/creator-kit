# MTM CLI Reference & Project Layout

Always invoke scripts from `$MTM_ROOT` (`~/MTM-Creator-Kit` unless overridden via `MTM_ROOT`). Never invent flags or subcommands.

## CLI Command Reference

| Purpose | Exact Command | Underlying Script |
|---|---|---|
| Help | `python3 "$MTM_ROOT/scripts/mtm.py" help` | `mtm.py` |
| Config check / show | `python3 "$MTM_ROOT/scripts/mtm.py" config check` / `show` | `mtm_config.py` |
| Guided configure helper | `python3 "$MTM_ROOT/.agents/skills/mtm-orchestrator/scripts/mtm_configure.py" [--status] [--json] [--vault PATH] [--set KEY=VAL]` | `mtm_configure.py` |
| Tool detection | `python3 "$MTM_ROOT/scripts/mtm.py" tools` (or `mtm_tools.py --json`) | `mtm_tools.py` |
| Create project | `python3 "$MTM_ROOT/scripts/mtm.py" new "Video Title"` (optional `--date YYYY-MM-DD`) | `mtm_init.py` |
| List projects | `python3 "$MTM_ROOT/scripts/mtm.py" projects` | `mtm_projects.py` |
| Inspect project | `python3 "$MTM_ROOT/scripts/mtm.py" status PROJECT_ID` | `mtm_projects.py` |
| Update `project.json` status | `python3 "$MTM_ROOT/scripts/mtm_projects.py" status PROJECT_ID STATUS` | `mtm_projects.py` |
| Workflow status | `python3 "$MTM_ROOT/scripts/mtm.py" workflow status PROJECT_ID` | `mtm_workflow.py` |
| Check stage gate | `python3 "$MTM_ROOT/scripts/mtm.py" workflow can-start PROJECT_ID STAGE` | `mtm_workflow.py` |
| Start stage | `python3 "$MTM_ROOT/scripts/mtm.py" workflow start PROJECT_ID STAGE` | `mtm_workflow.py` |
| Approval status | `python3 "$MTM_ROOT/scripts/mtm.py" approve status PROJECT_ID` | `mtm_approvals.py` |
| Record user approval | `python3 "$MTM_ROOT/scripts/mtm.py" approve approve PROJECT_ID STAGE` | `mtm_approvals.py` |
| Record user rejection | `python3 "$MTM_ROOT/scripts/mtm.py" approve reject PROJECT_ID STAGE "Reason"` | `mtm_approvals.py` |
| Init scene manifest | `python3 "$MTM_ROOT/scripts/mtm.py" scenes init PROJECT_ID` | `mtm_scenes.py` |
| Add scene | `python3 "$MTM_ROOT/scripts/mtm.py" scenes add PROJECT_ID --title "..." --description "..." --tool manim\|remotion\|blender --duration SECONDS` | `mtm_scenes.py` |
| List / check scenes | `python3 "$MTM_ROOT/scripts/mtm.py" scenes list PROJECT_ID` / `check PROJECT_ID` | `mtm_scenes.py` |
| Plan / execute render | `python3 "$MTM_ROOT/scripts/mtm.py" render PROJECT_ID SC01 [--quality low\|medium\|high] [--class-name Name] [--composition-id ID] [--entrypoint src/index.tsx] [--execute]` | `mtm_render.py` |
| Init assets | `python3 "$MTM_ROOT/scripts/mtm.py" assets init PROJECT_ID` | `mtm_assets.py` |
| Register asset | `python3 "$MTM_ROOT/scripts/mtm.py" assets add PROJECT_ID --name "..." --type image\|audio\|font\|video\|graphic\|other --path REL_PATH [--source "..."] [--license "..."] [--notes "..."]` | `mtm_assets.py` |
| List / check assets | `python3 "$MTM_ROOT/scripts/mtm.py" assets list PROJECT_ID` / `check PROJECT_ID` | `mtm_assets.py` |
| Init audio | `python3 "$MTM_ROOT/scripts/mtm.py" audio init PROJECT_ID` | `mtm_audio.py` |
| Register audio asset | `python3 "$MTM_ROOT/scripts/mtm.py" audio add PROJECT_ID --category voiceover\|music\|sound-effects\|other --name "..." --path REL_PATH [--source "..."] [--license "..."]` | `mtm_audio.py` |
| List / check / inspect audio | `python3 "$MTM_ROOT/scripts/mtm.py" audio list PROJECT_ID` / `check PROJECT_ID` / `inspect PROJECT_ID ASSET_ID` | `mtm_audio.py` |
| Inspect media file | `python3 "$MTM_ROOT/scripts/mtm.py" media /path/to/file.mp4` | `mtm_media.py` |
| Configure Obsidian vault | `python3 "$MTM_ROOT/scripts/mtm.py" archive configure /path/to/vault` | `mtm_obsidian.py` |
| Check Obsidian vault | `python3 "$MTM_ROOT/scripts/mtm.py" archive check` | `mtm_obsidian.py` |
| Archive to Obsidian | `python3 "$MTM_ROOT/scripts/mtm.py" archive archive PROJECT_ID` | `mtm_obsidian.py` |

## Valid Values & Gotchas

- **Workflow / approval `STAGE` choices:** `research`, `script`, `storyboard`, `animation`, `audio`, `assembly`, `quality_control`.
- **`mtm_projects.py status` choices:** `planning`, `research`, `script`, `storyboard`, `animation`, `audio`, `assembly`, `quality_control`, `ready_for_review`, `completed`, `archived`.
- **CLI spelling difference:** `assets add` and `audio add` accept `--license` (US spelling), while JSON manifests and markdown tables use `licence` (UK spelling).
- **Manim `mtm_render.py` behavior:** `mtm_render.py` passes `--media_dir exports/scenes/manim-media` to `manim`, so verify the rendered `.mp4` inside `exports/scenes/manim-media/` and keep verified scene outputs cleanly in `exports/scenes/` or `scenes/renders/`.

## Actual Project Folder Tree

`mtm new "Title"` creates `<projects_dir>/<YYYY-MM-DD-slug>/`:

- `README.md` — project overview & stage checklist
- `project.json` — metadata, `status`, `workflow`, `approvals`
- `research/` — `research.md`, `sources.md`, `claims.md` (+ `research-brief.md`)
- `script/` — `outline.md`, `script.md` (+ `narration.md`)
- `storyboard/` — `storyboard.md`, `scenes.json`, `asset-manifest.md`
- `scenes/` — `previews/`, `renders/` (+ `scenes.json` and `scene-XX-<slug>/` with `scene.json` & `brief.md` via `mtm scenes`)
- `assets/` — `images/`, `video/`, `audio/` (+ `fonts/`, `graphics/`, `other/`, `asset-manifest.json` via `mtm assets init`)
- `audio/` — `raw/`, `processed/`, `sfx/`, `ambience/`, `audio-plan.md`, `asset-licence-register.md` (+ `voiceover/`, `music/`, `sound-effects/`, `other/`, `audio-assets.json` via `mtm audio init`)
- `edit/` — `edit-decision-list.md` (+ `assembly-manifest.json`, `assembly-checklist.md`, `missing-assets.md`)
- `exports/` — (`scenes/`, `audio/`, `assembly-preview.mp4` as applicable)
- `logs/` — `production-log.md` (+ `video-brief.md`, `quality-report.md`, `release-checklist.md`)
