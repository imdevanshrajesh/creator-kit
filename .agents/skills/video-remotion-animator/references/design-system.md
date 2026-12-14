# Remotion Architectural Editorial Design System

See the full specification in `video-storyboard/references/design-system.md`. Use these exact code-level tokens and reusable templates from `templates/design-system/` in every Remotion scene project.

## Design Tokens

```ts
export const DESIGN_TOKENS = {
  colors: {
    ink: "#171916",
    bone: "#EEECE4",
    stone: "#A5A69A",
    limestone: "#D5D0C4",
    terracotta: "#B65E40",
    moss: "#64745D",
    ochre: "#C3A66B",
    slate: "#82969A",
  },
  typography: {
    display: "'Geist', 'Geist Sans', system-ui, sans-serif",
    technical: "'IBM Plex Mono', ui-monospace, monospace",
  },
  canvas: { width: 1920, height: 1080, fps: 30 },
  geometry: { strokeWidth: 3, cornerRadius: 4, gridColumns: 12 },
  motion: { quick: 350, standard: 750, complex: 1400 },
  materials: { roughness: 0.78, metalness: 0.05 },
};
```

## Reusable Engine Architecture (`scenes/shared/`)

Build each project with a shared visual engine before authoring individual scenes:
1. `tokens.ts` — Mineral & Ink palette, Geist + IBM Plex Mono, geometry & motion durations.
2. `Geometry.tsx` — Logo-derived primitives (`CircularArc`, `QuarterCircle`, `ParallelBands`, `ArchitecturalPlane`, `ConstructionLine`, `ConcentricRings`).
3. `Motion.tsx` — Smooth cubic/linear presets (`DrawPath`, `EditorialReveal`, `Assemble`, `Separate`, `FontLoader` loading `Geist` + `IBM Plex Mono`).
4. `SceneTemplates.tsx` — Editorial Intro, Conceptual Canvas, Technical Breakdown, Comparison, Data & Statistics.
5. `AnimatedLogo.tsx` — Deterministic SVG stroke-draw logo stinger for intro/outro only (never a repeated watermark on every scene).

## Rules Summary
- Default background is **Bone (`#EEECE4`)** (~65% of video); use **Ink (`#171916`)** full canvas for deliberate dark contrast scenes (~25%), plus 1–2 restrained mineral accents (`Terracotta`, `Moss`, `Ochre`, `Slate`, `Stone`, `Limestone`).
- Do **not** render visible wireframe grids, corner crosshairs, 3D dot-meshes, dashboard chrome, neon glows, or elastic bounce.
- Use sentence case in `Geist` for headlines/body (`76–112px` headline, `48–64px` section, `28–36px` body) and `IBM Plex Mono` (`14–24px`) for technical labels and annotations.
- Keep small transitions `250–450ms` (`8–14` frames) and shape transforms `600–1000ms` (`18–30` frames) using smooth cubic easing (`Easing.bezier(0.22, 1, 0.36, 1)`).
