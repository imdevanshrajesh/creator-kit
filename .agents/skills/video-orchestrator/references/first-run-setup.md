# First-Run Startup & Configuration Guide

Use this guide when:
- Running Creator Kit for the first time (`first_run_needed: true`).
- The user asks to set up, configure, or customize Creator Kit (Obsidian vault, tools, resolution/FPS, owner, timezone, API budget, or cross-tool installation).

## 1. Inspect Current Configuration & Environment

Resolve `$CREATOR_KIT_ROOT` (`~/creator-kit` unless overridden) and run:

```bash
python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" --status --json
python3 "$CREATOR_KIT_ROOT/scripts/creator.py" config show
python3 "$CREATOR_KIT_ROOT/scripts/creator_tools.py" --json
```

Present a concise readiness summary to the user:
1. **Obsidian vault:** configured vs `NOT CONFIGURED`.
2. **Production defaults:** aspect ratio, resolution, frame rate, audio sample rate, video/audio formats.
3. **Tool availability:** which CLI tools (`ffmpeg`, `ffprobe`, `manim`, `blender`, `python3`, `node`, `npm`) and desktop apps (`DaVinci Resolve`, `Audacity`, `Obsidian`) are installed vs missing.
4. **AI & cost policy:** `allow_paid_api_calls` (`false` by default) and `monthly_api_budget_usd` (`10` by default).

## 2. Guided Setup Decisions (Ask Before Modifying)

Walk through only the items that need input or confirmation:

1. **Obsidian Vault (for Stage 10 archiving):**
   - Ask for the local path to their Obsidian vault (or let them defer it for later).
   - Once provided, apply and verify:
     ```bash
     python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" --vault "/path/to/vault"
     python3 "$CREATOR_KIT_ROOT/scripts/creator.py" archive check
     ```
2. **Owner, Timezone & Obsidian Subfolder (optional):**
   - Defaults: `system.owner = "creator"`, `system.timezone = "Asia/Dubai"`, `paths.obsidian_folder = "CreatorKit"`.
   - Update only requested fields:
     ```bash
     python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" \
       --set system.owner="..." \
       --set system.timezone="..." \
       --set paths.obsidian_folder="..."
     ```
3. **Production Defaults (optional):**
   - Defaults: `16:9`, `1920x1080`, `30` fps, `48000` Hz.
   - Update only if the user requests different defaults:
     ```bash
     python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" \
       --set production.default_resolution=1920x1080 \
       --set production.default_frame_rate=30
     ```
4. **Missing Tools (`ffmpeg`, `ffprobe`, `manim`, `blender`, `DaVinci Resolve`, `Audacity`):**
   - Never install software automatically.
   - Offer the user two choices for any missing tool:
     - **Keep enabled & install later:** provide exact install instructions (for example on macOS with Homebrew: `brew install ffmpeg`, `brew install --cask blender`, etc.) and run only if they explicitly authorize installation.
     - **Disable unused tools in config:** e.g. if they won't use Blender:
       ```bash
       python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" --set tools.blender.enabled=false
       ```
5. **AI & Paid API Policy:**
   - Confirm keeping `ai.allow_paid_api_calls=false` (recommended) unless the user explicitly chooses to enable it within `ai.monthly_api_budget_usd`.
6. **Global Skill Access (optional):**
   - Ask if they want the Creator Kit skills linked into global tool directories (`Antigravity`, `Claude Code`, `Codex`, `Gemini CLI`, `Cursor`). See [installation-and-access.md](./installation-and-access.md).

## 3. Final Verification

After any configuration edit, verify:

```bash
python3 "$CREATOR_KIT_ROOT/scripts/creator.py" config check
python3 "$CREATOR_KIT_ROOT/.agents/skills/video-orchestrator/scripts/creator_configure.py" --status
```

Report the updated settings and confirm Creator Kit is ready for a video idea.
