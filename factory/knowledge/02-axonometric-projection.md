# 02 · Axonometric & Isometric Projection

## Projections

| Projection | Axis angles to horizontal | Scale | Use |
|---|---|---|---|
| Isometric | 30° / 30° | 1:1:1 (true iso 0.816) | Default building axo. Camera azimuth 45°, elevation 35.264° (atan(1/√2)). |
| Dimetric (2:1 pixel) | 26.565° / 26.565° | 1 : 1 : 0.5 | Pixel-clean presentation, signage isos (Catch reference) |
| Planometric / military | 45° / 45° | plan true | Plan rotated 45°, verticals true. Good for interiors (blue-accent reference) |
| Cavalier/oblique | plan or elevation true | | Quick sketches |

Arch Luna uses a true orthographic camera; presets:
- `iso-sw` azimuth 225°, `iso-se` 135°, `iso-ne` 45°, `iso-nw` 315°, elevation 35.264°
- `plano` elevation 45° azimuth 45°
- `top` elevation 90° (plan), `front` elevation 0° (elevation/section)

## Coordinate convention

- Model units: metres.
- Plan coordinates `[x, y]`: x → right (east when `northAngle = 0`), y → down the sheet (south). This matches SVG, so a plan SVG overlays directly.
- 3D: three.js `(x, z_up, y)` i.e. `X = x`, `Y = elevation`, `Z = y`.
- Levels: `elevation` is finished floor level (FFL) in metres above ±0.000 datum.

## Cutaway rules

1. **Horizontal cut** – walls are truncated at `cutHeight` above each level's FFL (default 1.20 m for plans, 2.0–2.4 m for axo cutaways). The truncated top face is the *cut face* and receives the poché colour.
2. **Vertical section** – a plane `x = c` or `y = c` clips every prism; faces lying on the plane are cut faces (poché).
3. **Roof** removed or lifted (explode) whenever any cut is active.
4. Upper levels above the cut level may be hidden ("show up to level").

## Exploded axo rules

- Offset each level by `explode × (index)` metres in Y.
- Draw dashed projection lines from the corners of each slab to the corresponding corners below (reference 2 and 6).
- Label each level at the left with `LEVEL 0n  +elev  Use`.
- Roof floats above the top level with its own projection lines.

## Hidden-line & tone rules (from references)

- Faces: three tones by orientation – top (lightest), left/front (mid), right/side (darkest). Computed from a fixed light vector so the read is stable when orbiting.
- Edges: crease threshold ~20° so tessellation never shows; cut edges heavier than beyond edges.
- Glass: 15–30% opacity tint, frame edges still drawn.
- Entourage never casts heavy shadows; when sun study is on, shadows are soft and the same hue as the poché, not black.

## Geometry kernel (what agents should generate)

Everything is a **prism**: a 2D polygon extruded from `z0` to `z1`. Walls are quads from their centreline `a→b` offset ±t/2. Openings split walls into piers, sill pieces and lintel pieces. Slabs are level outlines minus voids. Roofs are explicit faces (gable/hip/shed/flat+parapet). Furniture is assembled from boxes/cylinders in the furniture library. Keep geometry *parametric in JSON* – never bake meshes into the project file.
