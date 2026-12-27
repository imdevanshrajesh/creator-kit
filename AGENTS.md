# CreatorKit Studio — Agent Instructions

## 1. Project Identity

This repository is **CreatorKit Studio** — a unified, checkpoint-driven video production pipeline, AI developer skill stack, and cross-platform system tool plugin manager.

The user is the final decision-maker. The agent is a production assistant.

## 2. Before Starting Work

1. Read this file.
2. Read `config/creator-kit.config.json`.
3. Identify the current project using the user's instructions.
4. Read the relevant skill in `.agents/skills/`.
5. Check existing project files before creating or modifying anything.

Do not assume a project exists. Use the project manager to check.

## 3. Available Commands

Use the main CLI from the repository root:

```bash
python3 scripts/creator.py help
```

Common commands:

```bash
python3 scripts/creator.py new "Video Title"
python3 scripts/creator.py projects
python3 scripts/creator.py status PROJECT_ID
python3 scripts/creator.py tools
python3 scripts/creator.py workflow status PROJECT_ID
python3 scripts/creator.py scenes list PROJECT_ID
python3 scripts/creator.py assets list PROJECT_ID
python3 scripts/creator.py audio list PROJECT_ID
python3 scripts/creator.py archive check
python3 scripts/creator.py archive archive PROJECT_ID
```

For command-specific options, inspect the relevant script or its help output.

### Developer Stack, Tool Plugins, Skills & Website Commands

CreatorKit Studio also bundles a cross-platform skills/stack & tool-plugin CLI (`./creator-kit`), a Go plugin CLI (`cmd/`, `plugins/*.yaml`), validated catalogs (`catalog/*.json`), shared workspace packages (`packages/*`), local security scripts (`tools/security/`), engineering workflows (`workflows/`), and a Vercel-ready companion Next.js site (`apps/web/`):

```bash
./creator-kit                                 # Interactive CreatorKit Studio menu
./creator-kit install --all --dry-run         # Preview installing verified skills
./creator-kit verify                          # Validate host deps, catalogs & skills
./creator-kit plugin list                     # List all 13 YAML system tool plugins
./creator-kit plugin run git version          # Run a plugin command
./creator-kit docker-sandbox status           # Check Docker Sandboxes (sbx)
npm run validate:catalogue                    # Validate all 5 JSON catalogs
npm run dev                                   # Run companion Next.js site (apps/web)
npm run build                                 # Production Next.js build
./tests/run_tests.sh                          # Run isolated automated test suite
```

Use the Python interpreter through `sys.executable` when writing Python automation that invokes other Creator Kit scripts.

Do not use shell command construction with untrusted input. Prefer argument lists and `subprocess.run()`.

## 4. Skill Selection

Use the relevant skill for each production stage.

| Production task | Skill |
|---|---|
| Coordinate complete production | video-orchestrator |
| Research and source verification | video-research |
| Script writing | video-scriptwriter |
| Storyboard and scene planning | video-storyboard |
| Manim animations | video-manim-animator |
| Remotion animations | video-remotion-animator |
| Blender animations | video-blender-animator |
| Voiceover, music and sound | video-audio-producer |
| Video assembly | video-assembler |
| Obsidian archiving | video-obsidian-archivist |
| Quality checks | video-quality-control |

Read the complete `SKILL.md` before executing a skill.

Use only the skills relevant to the current task.

## 5. Production Workflow

Follow this order:

1. Project creation
2. Research
3. Script
4. Storyboard
5. Animation
6. Audio
7. Assembly
8. Quality control
9. Final user review
10. Archiving

Do not silently skip stages.

Each major production stage requires user approval before proceeding to the next stage.

Never approve a stage on the user's behalf.

## 6. File Management

- Keep every video's working files inside its project directory.
- Use the provided templates whenever applicable.
- Keep scene source files separate from rendered outputs.
- Keep assets registered in their relevant manifests.
- Save intermediate outputs in the appropriate project folders.
- Do not overwrite existing work without permission.
- Do not delete project files unless explicitly authorised.
- Use descriptive, consistent filenames.
- Keep logs of important production operations.

## 7. Research Standards

- Research only when the user starts a video project or requests research.
- Do not run background research or monitoring.
- Prefer primary sources and reputable publications.
- Verify factual claims before they enter a script.
- Keep source links and publication details.
- Clearly identify uncertainty and conflicting evidence.
- Never fabricate sources, statistics, quotations or citations.

## 8. Animation Standards

- Generate animations as individual scenes.
- Prefer Manim or Remotion for explanatory motion graphics.
- Use Blender when 3D work is genuinely necessary.
- Keep animations modular and reusable.
- Use low-resolution previews before final rendering.
- Avoid running multiple heavy renders simultaneously.
- Do not render an entire video when individual scenes can be rendered separately.

## 9. Hardware Constraints

Primary production machine:

- Apple MacBook M1
- 8 GB unified memory
- 256 GB SSD

Work within these constraints.

Prefer lightweight workflows, individual scene rendering, reduced preview resolution and limited background processes.

Do not assume large local AI models can run efficiently.

## 10. API and Cost Policy

- Paid API calls are disabled by default.
- Current configured monthly API budget: $10.
- Prefer free models and local tools where practical.
- Never exceed the configured budget.
- Never activate paid API usage without explicit user approval.
- Avoid unnecessary repeated model calls.

## 11. Approval and Safety Rules

Always request approval before:

- Moving to the next major production stage.
- Overwriting or deleting existing files.
- Installing or removing software.
- Uploading files to external services.
- Spending money or enabling paid APIs.
- Publishing or scheduling content.

Safe, reversible local operations may be performed automatically when consistent with the user's instructions.

Never publish a video automatically.

## 12. Obsidian

The Obsidian vault location must come from:

`config/creator-kit.config.json`

Never hardcode a vault path.

Archive only after the user has reviewed the project.

Do not modify original project files during archiving.

## 13. Communication

- Be concise and practical.
- Explain what operation is being performed.
- Give the user meaningful approval points.
- Do not ask for information already available in project files.
- Report errors instead of silently ignoring them.
- Do not claim a render, export, upload or archive succeeded without verifying the result.

## 14. Core Principle

Creator Kit should behave like a controlled video production pipeline, not an autonomous publishing system.

The agent prepares, executes approved tasks, verifies outputs and waits for the user's decisions.
