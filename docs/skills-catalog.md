# 📚 Agent Skills Catalog

Single source of truth: [`catalog/skills.json`](../catalog/skills.json) (**141 verified skills** across **17 curated packs**).

For usage recipes, exact prompts, and pro skill pairings, read **[`docs/skills-guide.md`](skills-guide.md)**.

## Supported Agent Harnesses

| Agent Harness | Tier | Project Path | Global Path | CLI Flag |
| :--- | :--- | :--- | :--- | :--- |
| **Google Antigravity** (App, IDE, CLI) | **Primary** | `.agents/skills/` | `~/.gemini/config/skills/` | `--agent antigravity` |
| **OpenAI Codex** | Secondary | `.agents/skills/` | `~/.agents/skills/` | `--agent codex` |
| **OpenCode** | Secondary | `.opencode/skills/` | `~/.config/opencode/skills/` | `--agent opencode` |
| **Claude Code** | Secondary | `.claude/skills/` | `~/.claude/skills/` | `--agent claude-code` |

## Reliability & Safety Guarantees

- **Post-install `SKILL.md` verification**: `creator-kit install` verifies `<skillsDir>/<id>/SKILL.md` actually exists (and copies from fallback paths if an upstream installer writes elsewhere) before recording the skill in `.creator-kit-manifest.json`.
- **Self-healing Doctor (`creator-kit repair`)**: Automatically materializes symlinked/nested skills into real copies and cleans broken manifest entries.
- **Zero silent overwrites**: Existing unmanaged skills in target directories are never overwritten or deleted.
- **Batched repo installs**: Installing a pack (`--pack superpowers` or `--pack marketingskills`) batches all skills from that repo into a single clone.

## Curated Skill Packs (17 Packs · 141 Skills)

| Pack ID | Skills | Category Focus | Source | Quick Install |
| :--- | :---: | :--- | :--- | :--- |
| `autopilot` | 2 | AI Auto-Discovery & Stack Advisor | Local (`skills/autopilot/`) | `creator-kit install --pack autopilot --scope global` |
| `superpowers` | 15 | Planning & Engineering | [obra/superpowers](https://github.com/obra/superpowers) | `creator-kit install --pack superpowers` |
| `anthropics` | 14 | Office, Docs, Skills, MCP & UI | [anthropics/skills](https://github.com/anthropics/skills) | `creator-kit install --pack anthropics` |
| `ui-ux-pro-max` | 7 | Design Systems & UX | [nextlevelbuilder/ui-ux-pro-max-skill](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `creator-kit install --pack ui-ux-pro-max` |
| `taste-skill` | 2 | Art Direction & Copy | [Leonxlnx/taste-skill](https://github.com/Leonxlnx/taste-skill) | `creator-kit install --pack taste-skill` |
| `hallmark` | 1 | Anti-Slop Design QA | [Nutlope/hallmark](https://github.com/Nutlope/hallmark) | `creator-kit install --pack hallmark` |
| `caveman` | 14 | Token Compression & Surgical Coding | [JuliusBrussee/caveman](https://github.com/JuliusBrussee/caveman) | `creator-kit install --pack caveman` |
| `archify` | 2 | Interactive Architecture & PR Diagrams | [tt-a1i/archify](https://github.com/tt-a1i/archify) | `creator-kit install --pack archify` |
| `last30days` | 1 | 30-Day Social & Trend Research | [mvanhorn/last30days-skill](https://github.com/mvanhorn/last30days-skill) | `creator-kit install --pack last30days` |
| `humanizer` | 1 | Human-Grade Writing Polish | [blader/humanizer](https://github.com/blader/humanizer) | `creator-kit install --pack humanizer` |
| `marketingskills` | 53 | Copy, CRO, SEO, Ads & Growth | [coreyhaines31/marketingskills](https://github.com/coreyhaines31/marketingskills) | `creator-kit install --pack marketingskills` |
| `planning-core` | 3 | Spec Grilling & Domain Modeling | [mattpocock/skills](https://github.com/mattpocock/skills) | `creator-kit install --pack planning-core` |
| `security` | 1 | Six-Phase Security Audit | [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill) | `creator-kit install --pack security` |
| `documentation` | 1 | Codebase-Grounded Docs | Local (`skills/documentation/`) | `creator-kit install --pack documentation` |
| `animation` | 2 | Manim CE & Remotion | Local + [remotion-dev/skills](https://github.com/remotion-dev/skills) | `creator-kit install --pack animation` |
| `blender-3d` | 11 | Blender 3D Craft & Web GPU | [remi-kailli](https://github.com/remi-kailli/blender-procedural-animation-skill) + Local | `creator-kit install --pack blender-3d` |
| `video-pipeline` | 11 | 10-Stage Video Studio | Local (`.agents/skills/`) | `creator-kit install --pack video-pipeline` |

> Launch `creator-kit` to browse, search, multi-select, install, or inspect every individual skill inside the interactive TUI.
