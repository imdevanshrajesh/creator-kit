# 📚 Agent Skills Catalog

Single source of truth: [`catalog/skills.json`](../catalog/skills.json) (**39 verified skills** across 7 categories).

## Supported Agent Harnesses

| Agent Harness | Tier | Project Path | Global Path | CLI Flag |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** (App, IDE, CLI) | **Primary** | `.agents/skills/` | `~/.gemini/config/skills/` | `--agent antigravity` |
| **OpenAI Codex** | Secondary | `.agents/skills/` | `~/.agents/skills/` | `--agent codex` |
| **OpenCode** | Secondary | `.opencode/skills/` | `~/.config/opencode/skills/` | `--agent opencode` |
| **Claude Code** | Secondary | `.claude/skills/` | `~/.claude/skills/` | `--agent claude-code` |

## Safety Guarantees

- **Zero silent overwrites**: Existing unmanaged skills in target directories are never overwritten or deleted.
- **Manifest tracking**: Managed installs are recorded in `.creator-kit-manifest.json` for clean updates and uninstalls.
- **Symlink protection**: Always passes `--copy` so Antigravity IDE discovers skills reliably.
- **Strict separation**: Security scanners, dev tools, and MCP servers are rejected if passed to `install --skill`.

## Video Production (`--category video` · 11 Skills)

Maintained in [`.agents/skills/`](../.agents/skills/) — see [Video Production Pipeline](video-pipeline.md) for full details:

`video-orchestrator` · `video-research` · `video-scriptwriter` · `video-storyboard` · `video-manim-animator` · `video-remotion-animator` · `video-blender-animator` · `video-audio-producer` · `video-assembler` · `video-quality-control` · `video-obsidian-archivist`

## Developer, Design, Security & 3D Skills (28 Skills)

| Skill | Category | Source / License | Quick Install |
| :--- | :--- | :--- | :--- |
| **Grill Me** (`grill-me`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill grill-me` |
| **Brainstorming** (`brainstorming`) | Planning | [obra/superpowers](https://github.com/obra/superpowers) · `MIT` | `creator-kit install --skill brainstorming` |
| **Domain Modeling** (`domain-modeling`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill domain-modeling` |
| **Research** (`research`) | Planning | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill research` |
| **Frontend Design** (`frontend-design`) | Design | [anthropics/skills](https://github.com/anthropics/skills) · `Apache-2.0` | `creator-kit install --skill frontend-design` |
| **UI UX Pro Max** (`ui-ux-pro-max`) | Design | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) · `MIT` | `creator-kit install --skill ui-ux-pro-max` |
| **Impeccable** (`impeccable`) | Design | [pbakaus/impeccable](https://github.com/pbakaus/impeccable) · `Apache-2.0` | `creator-kit install --skill impeccable` |
| **Scroll Product Showcase** (`scroll-product-showcase`) | Design | [Local Custom Skill](../skills/design/scroll-product-showcase) · `MIT` | `creator-kit install --skill scroll-product-showcase` |
| **TDD** (`tdd`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill tdd` |
| **Code Review** (`code-review`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill code-review` |
| **Diagnosing Bugs** (`diagnosing-bugs`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill diagnosing-bugs` |
| **Improve Codebase Architecture** (`improve-codebase-architecture`) | Engineering | [mattpocock/skills](https://github.com/mattpocock/skills) · `MIT` | `creator-kit install --skill improve-codebase-architecture` |
| **Cloudflare Security Audit** (`security-audit`) | Security | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) · `MIT` | `creator-kit install --skill security-audit` |
| **CreatorKit Studio Project Documentation** (`creator-kit-project-documentation`) | Documentation | [Local Custom Skill](../skills/documentation/creator-kit-project-documentation) · `MIT` | `creator-kit install --skill creator-kit-project-documentation` |
| **Remotion Best Practices** (`remotion-best-practices`) | Animation | [remotion-dev/skills](https://github.com/remotion-dev/skills) · `Unverified` | `creator-kit install --skill remotion-best-practices` |
| **Manim Development** (`manim-development`) | Animation | [Local Custom Skill](../skills/animation/manim-development) · `MIT` | `creator-kit install --skill manim-development` |
| **Procedural Blender Animation (Pilot)** (`procedural-blender-animation`) | Animation | [remi-kailli/blender-procedural-animation-skill](https://github.com/remi-kailli/blender-procedural-animation-skill) · `MIT` | `creator-kit install --skill procedural-blender-animation` |
| **3D Craft Suite** (`three-d-modeling`, `three-d-rigging`, `three-d-body-animation`, `three-d-hands-contacts`, `three-d-staging`, `three-d-mise-en-scene`, `three-d-lookdev`, `three-d-quality-review`, `three-d-finishing`) | Animation | [remi-kailli/blender-procedural-animation-skill](https://github.com/remi-kailli/blender-procedural-animation-skill) · `MIT` | `creator-kit install --category animation` |
| **GPT 3D Skill** (`gpt-3d-skill`) | Animation | [grapeot/gpt_3d_skill](https://github.com/grapeot/gpt_3d_skill) · `UNSPECIFIED` | `creator-kit install --skill gpt-3d-skill` |
| **Blender Web GPU** (`blender-web-gpu`) | Animation | [Local Custom Skill](../skills/animation/blender-web-gpu) · `MIT` | `creator-kit install --skill blender-web-gpu` |
