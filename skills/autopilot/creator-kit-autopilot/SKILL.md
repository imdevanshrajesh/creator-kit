---
name: creator-kit-autopilot
description: Automatically discovers, prompts to confirm, installs if missing, and runs required Agent Skills from CreatorKit Studio for the active project and task. Use whenever the user invokes CreatorKit Autopilot, starts work on a project, or asks for a capability (frontend UI, TDD/debugging, security audit, architecture diagrams, marketing/SEO, Office docs, or Manim/Remotion/Blender video) whose skills may need to be installed and executed.
---

# CreatorKit Autopilot — Ask, Install If Needed & Auto-Run Skills

You have access to **CreatorKit Studio**, a TUI-first toolkit of curated Agent Skills, MCP server configs, tool plugins, security scanners, and playbooks. When this skill is triggered, identify the exact skills required for the user's project and task, **ask the user to run those skills**, **install any that are missing** (and reuse any that are already installed), and **immediately run them** in the recommended order.

## When to Activate

- The user invokes `creator-kit-autopilot` (or asks CreatorKit to pick/run the right skills for their task).
- Starting work on a repository with detectable signals (React/Next.js/Tailwind, Python/Manim, Remotion, Blender `.blend`, video/audio assets, Docker/CI security, docs gaps).
- A task requires specialized capabilities (`ui-ux-pro-max`, `superpowers`, `security-audit`, `archify`, `humanizer`, `marketingskills`, `docx`/`xlsx`/`pptx`/`pdf`, `video-orchestrator`, etc.).

## Workflow (Discover -> Ask -> Install If Needed -> Run)

### Step 1 — Read User Defaults & Build the Skill Execution Plan

1. Read the user's saved TUI preferences (agent, default scope — `global` by default — and resolved `skillsDir`):
   ```bash
   creator-kit prefs --json
   ```
   (Fallback if `creator-kit` is not on `PATH`: `~/.creator-kit/creator-kit` on macOS/Linux, `%USERPROFILE%\.creator-kit\creator-kit.cmd` on Windows, or `./creator-kit`.)

2. Scan the current repository and match the user's task against CreatorKit Studio's catalog to get `executionPlan`:
   ```bash
   creator-kit recommend --project-dir . --query "<concise task keywords>" --json
   ```
   To browse additional skills, MCPs, tools, or playbooks by keyword:
   ```bash
   creator-kit catalog --query "<keyword>" --json
   ```

### Step 2 — Ask the User Before Running & Installing

Before executing or installing new skills, present the required skills clearly to the user in a short checklist:
- **Already installed (ready to run immediately)**: list `executionPlan.alreadyInstalled`
- **Needs install (will be auto-installed first)**: list `executionPlan.toInstall`
- **Recommended run order**: summarize the matching `recommendedPlaybooks` sequence (or skill order)

Ask concisely:
> *"Should I run these skills for this task? (I'll use the ones already installed, auto-install any missing ones, and follow their workflow.)"*

- If the user confirms (or already explicitly instructed you to auto-install and run without asking), continue to Step 3.
- If the user wants to add, remove, or skip specific skills, adjust the list accordingly.

### Step 3 — Install Missing Skills (Skip Already-Installed Ones)

- If `executionPlan.toInstall` (`missingSkillIds`) is **non-empty**, install only the missing verified skills into the user's configured agent & scope:
  ```bash
  creator-kit install --skill <comma-separated-missing-ids> --agent <agent> --scope <scope> [--project-dir .]
  ```
- If all required skills are already in `executionPlan.alreadyInstalled`, **skip installation** and go straight to Step 4.
- **Guardrails**:
  - Never pass MCP servers or system tools to `creator-kit install --skill` (use `creator-kit mcp install <id>` only when the user wants MCP setup).
  - CreatorKit uses `--copy` (never symlinks) and never overwrites unmanaged existing skills.
  - Never install `unverified` skills or enable paid APIs without explicit approval.

### Step 4 — Load & Run the Required Skills

1. Read each required skill's `SKILL.md` file using the `skillMdPath` entries from `executionPlan.steps` (e.g., `<skillsDir>/<skill-id>/SKILL.md`).
2. Follow the skills' instructions and the recommended playbook order (for example: `ui-ux-pro-max` -> `design-system` -> `design-taste-frontend` -> `hallmark` for frontend UI; `brainstorming` -> `writing-plans` -> `test-driven-development` -> `verification-before-completion` for software features; `video-orchestrator` -> specialist `video-*` skills for video creation).
3. Respect any stage/approval gates defined inside the executed skills and complete the user's task.
