---
name: creator-kit-stack-advisor
description: Analyzes any repository or creative workspace, asks the user which recommended CreatorKit Studio packs/skills/MCPs to activate, installs missing ones, and guides execution across 17 packs, 9 MCP servers, 13 tool plugins, and playbooks.
---

# CreatorKit Stack Advisor — Project-to-Toolkit Mapping

Evaluate a repository's technology stack, recommend the exact CreatorKit Studio skills, MCP integrations, security scanners, and playbooks, confirm with the user, install missing items, and run or verify them.

## Workflow

### Step 1 — Gather Preferences & Build Recommendations

```bash
creator-kit prefs --json
creator-kit recommend --project-dir . --json
creator-kit catalog --mcps --tools --playbooks --json
```

### Step 2 — Present & Confirm the Stack Plan

Show the user:
1. **Detected project signals** (`project.signals` — e.g. `frontend`/`nextjs`, `video`/`blender`/`manim`, `security`/`docker`, `docs-gap`).
2. **Skills already installed** vs **Missing skills to install**.
3. **Recommended MCPs & local tools** (e.g., `chrome-devtools-mcp`, `playwright-mcp`, `awwwards-mcp`, `blender-mcp`, `semgrep`, `ffmpeg`).

Ask the user whether to install the missing skills and run the recommended workflow.

### Step 3 — Install Missing Skills, Verify & Execute

1. Install only missing verified skills:
   ```bash
   creator-kit install --skill <missing-ids> --agent <agent> --scope <scope> [--project-dir .]
   ```
2. Verify installation health (catches symlinks, double-nested folders, or missing `SKILL.md`):
   ```bash
   creator-kit verify --agent <agent> --scope <scope> [--project-dir .]
   ```
   If issues are found, run `creator-kit repair` with the same flags.
3. Read the `SKILL.md` files for the active skills (`executionPlan.steps[*].skillMdPath`) and execute them in playbook order.
