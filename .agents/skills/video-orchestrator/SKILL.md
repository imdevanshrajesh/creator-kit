---
name: video-orchestrator
description: >-
  Main guide and coordinator for CreatorKit video creation workflows. Use when
  the user provides a video idea, wants to produce an explainer or technical
  video, or asks how to coordinate research, scriptwriting, storyboarding,
  Manim/Remotion/Blender animation, audio, DaVinci Resolve assembly, QC, and
  Obsidian archiving using local tools.
---

# Video Orchestrator (Production Guide)

Guide the user cleanly from a natural-language video idea through research, scriptwriting, storyboarding, Manim/Remotion/Blender animation, audio production, DaVinci Resolve assembly, quality control, and optional Obsidian archiving—using CreatorKit Studio's specialist skills and media tools directly without a separate project-manager CLI.

## Policy & Hardware Constraints

- **Human approval gates**: Present completed research, script, storyboard, scene previews, audio mix, and final assembly to the user for review before moving to the next stage.
- **Technical defaults**: Target `16:9` (`1920x1080`), `30` fps, `48000` Hz WAV audio stems, and H.264 `.mp4` renders unless the user specifies otherwise.
- **API & publishing safety**: Never make paid API calls or publish/upload externally without explicit user approval.
- **Low-memory workflow**: Render one scene at a time sequentially and generate low-resolution previews before final renders.

## Specialist Skill Routing

Load the matching specialist `SKILL.md` for each stage (or auto-install missing skills via `creator-kit-autopilot` / `creator-kit install --category video`):

| Stage / Domain | Specialist Skill |
|---|---|
| Research & verification | `video-research` |
| Scriptwriting | `video-scriptwriter` |
| Storyboarding | `video-storyboard` |
| Manim animations | `video-manim-animator`, `manim-development` |
| Remotion animations | `video-remotion-animator`, `remotion-best-practices` |
| Blender 3D animations | `video-blender-animator`, `procedural-blender-animation`, `blender-web-gpu` |
| Audio production | `video-audio-producer` |
| Video assembly | `video-assembler` |
| Quality control | `video-quality-control` |
| Obsidian archiving | `video-obsidian-archivist` |

## Media Tools & MCPs

Check or install needed local tools via CreatorKit Studio:
- FFmpeg / media CLI: `creator-kit plugin install ffmpeg` (and `ffmpeg -version`)
- Official Blender MCP: `creator-kit mcp install blender-mcp`
- Obsidian: `creator-kit plugin install obsidian`

## Ten-Stage Production Workflow

Follow these stages in order inside the user's chosen working folder, pausing at each stage for user feedback:

1. **Brief & Folder Setup**: Clarify title, audience, angle, and target duration; create clean folders (`research/`, `script/`, `storyboard/`, `scenes/`, `audio/`, `exports/`).
2. **Research**: Follow `video-research` to gather verified primary sources and claims.
3. **Script**: Follow `video-scriptwriter` (optionally paired with `humanizer`) to draft outline and ~140 wpm narration.
4. **Storyboard**: Follow `video-storyboard` to break the script into scenes (`scenes.json`) and assign tools (`manim`, `remotion`, `blender`).
5. **Animation**: Build and preview each scene modularly using `manim`, `remotion`, or `blender` before final renders.
6. **Audio**: Follow `video-audio-producer` to prepare 48 kHz WAV voiceover, music, and SFX stems with license records.
7. **Assembly**: Follow `video-assembler` to package scenes, audio stems, and an Edit Decision List (EDL) for DaVinci Resolve.
8. **Quality Control**: Follow `video-quality-control` to verify media specs, asset licenses, and factual alignment.
9. **Final Review**: Hand off to the user for final creative review.
10. **Archive (Optional)**: Follow `video-obsidian-archivist` to copy non-destructive production notes into the user's Obsidian vault.
