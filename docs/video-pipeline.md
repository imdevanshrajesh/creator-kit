# Video & 3D Creation Skills and Tools

CreatorKit Studio provides **guiding Agent Skills**, **MCP integrations**, and **media tool plugins** for technical explainers, motion graphics, and 3D video creation—without forcing a built-in project manager.

When your workspace contains Manim scenes, Remotion configs, `.blend` files, storyboards, or media assets (or when you ask your AI agent to create a video), `creator-kit-autopilot` and `creator-kit recommend` automatically detect the video/3D workflow and install the required skills.

## Guiding Video & 3D Skills

| Pack | Skills | Focus |
| :--- | :--- | :--- |
| **`video-pipeline`** | `video-orchestrator`, `video-research`, `video-scriptwriter`, `video-storyboard`, `video-manim-animator`, `video-remotion-animator`, `video-blender-animator`, `video-audio-producer`, `video-assembler`, `video-quality-control`, `video-obsidian-archivist` | Step-by-step guidance from topic research, scriptwriting, and storyboarding to animation, audio stems, DaVinci Resolve assembly, QC, and Obsidian archiving |
| **`animation`** | `manim-development`, `remotion-best-practices` | Manim Community Edition Python animations and React/TypeScript Remotion motion graphics |
| **`blender-3d`** | `procedural-blender-animation`, 9 `three-d-*` craft skills, `blender-web-gpu` | Scripted 3D scenes, lighting/materials, and headless GPU rendering |

## Media Tools & MCP Integrations

- **FFmpeg plugin**: `./creator-kit plugin install ffmpeg` (and `./creator-kit plugin run ffmpeg version`)
- **Official Blender MCP**: `./creator-kit mcp install blender-mcp`
- **Obsidian plugin**: `./creator-kit plugin install obsidian`

Install all video guiding skills manually or let `creator-kit-autopilot` auto-install them on demand:

```bash
creator-kit install --category video --scope global
creator-kit install --pack animation --scope global
creator-kit install --pack blender-3d --scope global
```
