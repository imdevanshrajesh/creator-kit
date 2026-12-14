# Architectural Editorial Design System (Mineral & Ink)

This specification governs visual identity, geometry, colour, typography, composition, camera behaviour, and motion across Creator Kit productions unless the creator explicitly selects a custom brand aesthetic.

> **Guiding principle:** Every visual element should look deliberately designed, constructed, and placed — never randomly generated.

---

## 1. Visual Disciplines & Feel

Combine three disciplines:
1. **Architecture:** Spatial relationships, structure, proportion, depth, and matte physical materiality.
2. **Editorial design:** Clean typography, deliberate negative space, clear hierarchy, and 12-column conceptual alignment.
3. **Mathematical geometry:** Circular arcs, quarter-circles, grids, parallel bands, and progressive construction.

Videos should feel **intelligent, minimal, technical, sophisticated, and calm**—like an architectural exhibition or editorial motion film, **not** a software dashboard or sci-fi HUD.

---

## 2. Colour System — Mineral & Ink

### Palette

| Token | Hex | Role |
|---|---|---|
| **Bone** | `#EEECE4` | Default background (primary canvas) |
| **Ink** | `#171916` | Primary text, outlines, and dark geometry (also used as full background for deliberate dark scenes) |
| **Stone** | `#A5A69A` | Secondary geometry and muted structural lines |
| **Limestone** | `#D5D0C4` | Subtle surface variation and cards |
| **Terracotta** | `#B65E40` | Important visual emphasis, errors, key warnings |
| **Moss** | `#64745D` | Secondary emphasis, verified/learned states |
| **Ochre** | `#C3A66B` | Occasional highlighting and active dials |
| **Slate** | `#82969A` | Technical information and annotations |

### Distribution & Rules
- Aim for ~**65% Bone** (light neutral backgrounds), ~**25% Ink** (dark geometry & type), ~**10% secondary mineral accents** combined across a video.
- **Never** cram all colours into one scene; use Bone + Ink plus 1–2 restrained mineral accents.
- Dark scenes are valid: use **Ink (`#171916`)** as the full canvas with **Bone (`#EEECE4`)** geometry and selective mineral accents.

### Strict Colour & Style Restrictions
**Never** use:
- Purple-blue AI gradients or neon cyan
- Glowing outlines or neon rim lighting
- 3D perspective dot-meshes / sci-fi wireframes
- Rainbow or unnecessary particle backgrounds
- Excessive glassmorphism or glossy chrome reflections
- Generic dashboard-style UI chrome or persistent grids/crosshairs/watermarks on every scene

---

## 3. Logo-Derived Geometric Grammar

Extract structural geometry rather than stamping a logo watermark on every frame:
- **Radial geometry:** Circular arcs, partial circles, quarter-circle segments, concentric rings
- **Layered information:** Repeated horizontal/vertical bands and architectural planes
- **Controlled construction:** Consistent stroke widths (`3px` baseline), `4px` subtle corner radius, progressive path drawing (`stroke-dashoffset`)
- **Intentional negative space:** Asymmetrical layouts aligned to a 12-column conceptual grid (conceptual guide only—do **not** render visible grid overlays or corner crosshairs on every scene)

Use the creator's animated brand logo sparingly (intro stinger / closing lockup), never as a repeated frame-by-frame watermark unless requested.

---

## 4. Typography System (`1920 × 1080`)

- **Display & explanatory text:** `Geist` (`'Geist Sans', 'Geist', system-ui, sans-serif`) — sentence case by default, generous breathing room, avoid excessive bold.
- **Technical labels & annotations:** `IBM Plex Mono` (`'IBM Plex Mono', ui-monospace, monospace`) — uppercase micro-labels, IDs, metrics.

| Element | Starting Size |
|---|---|
| Main headline | `76–112 px` |
| Section heading | `48–64 px` |
| Body text | `28–36 px` |
| Annotation | `18–24 px` |
| Technical label | `14–18 px` |

---

## 5. Motion, Timing & Camera Language

### Approved Motion Behaviours
`Draw` (lines/outlines) · `Extrude` (2D → 3D) · `Assemble` · `Separate` · `Rotate` · `Translate` · `Morph` · `Reveal` · `Flatten` (3D → 2D)

### Timing Principles (30 fps)

| Animation | Duration | Frames (30 fps) |
|---|---|---|
| Small transition | `250–450 ms` | `8–14` frames |
| Shape transformation | `600–1000 ms` | `18–30` frames |
| Object assembly | `1000–1800 ms` | `30–54` frames |
| Camera movement | `1200–2500 ms` | `36–75` frames |
| Major scene transition | `700–1200 ms` | `21–36` frames |

- Use smooth cubic easing (`cubic-bezier(0.22, 1, 0.36, 1)`), ease-out for arrivals, ease-in-out for transforms, linear for mathematical/mechanical motion.
- **Avoid** excessive bounce, elastic overshoot, and random jitter.
- **Camera:** Orthographic by default (or mild perspective / top-down / close-up only when purposeful). Prefer static cameras over gratuitous zooming or orbiting.

---

## 6. Six Reusable Scene Templates

1. **01 — Editorial introduction:** Large sentence-case headline, small mono metadata, one strong geometric composition.
2. **02 — Conceptual explanation:** One central object or geometric metaphor with restrained annotations.
3. **03 — Technical breakdown:** Exploded views, labelled components, connections, and layered bands.
4. **04 — Comparison:** Two balanced compositions, consistent scales, clear structural differences.
5. **05 — Data and statistics:** Flat geometric bars/proportions, restrained annotations, clear hierarchy.
6. **06 — Transition:** A shared arc, plane, or shape transforms into the next scene.

---

## 7. Unified 2D + 3D Rendering Rules

- **SVG / React (Remotion):** Composition, typography, timing, 2D constructed graphics, and scene orchestration.
- **Manim:** Mathematically precise construction, equations, graphs, and transformations.
- **Three.js / R3F / Blender:** Matte architectural 3D models (`roughness: 0.78`, `metalness: 0.05`; limestone, concrete, ceramic, paper, painted metal) under one soft key light + gentle fill light + subtle contact shadows.
- **Shared Geometry Rule:** 2D and 3D must share proportions, palette, and stroke/material logic so they feel like one system.

---

## 8. 10-Point Visual Quality Checklist

Every scene must pass all 10 checks before approval:
1. Uses the Mineral & Ink palette correctly (`#EEECE4` / `#171916` + restrained accents)
2. Follows architectural composition principles (asymmetry, negative space, 12-column alignment)
3. Uses consistent geometry and proportions
4. 2D and 3D elements look like one design system
5. Lighting and materials are restrained (matte, no neon bloom/chrome)
6. Typography follows the `Geist` + `IBM Plex Mono` hierarchy
7. Motion is deliberate, smooth, and free of bounce/slop
8. Every visual element serves an explanatory or compositional purpose
9. Scene transitions feel visually connected
10. Looks crisp and readable at `1920 × 1080`
