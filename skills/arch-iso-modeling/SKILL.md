---
name: arch-iso-modeling
description: Completes the 3D parametric building in an Arch Luna model (stairs, voids, slabs, roofs, structure, context massing, annotations, default camera, cut and explode settings) so the engine renders detailed isometric, cutaway and exploded axonometrics. Use after intake and programming, or when the user wants the 3D model changed, a different roof or stair, or a different axo view.
---

# Isometric modelling

Read `factory/knowledge/02-axonometric-projection.md` (camera, cut and explode rules) and `08-structure-materials.md` (spans, build-ups, roof pitches).

## Build the vertical

- **Stairs** (`levels[].stairs[]`): `spiral` {x, y, r, risers, start, sweep, to} or `straight` {x, y, w, len, rot, risers, to}. Pick the riser count so floor-to-floor ÷ risers ≤ 0.18 m on public floors. Spiral going at the walkline (0.6 r) ≥ 0.19 m. Add a matching `void` in the slab above.
- **Voids**: courts, double heights and stair holes go into every slab above the opening.
- **Slab** thickness is 0.25–0.35 m. Walls stop under the next slab automatically.
- **Roofs** (`roofs[]`): `gable` and `shed` take {rect, base, pitch, ridge:"x"|"y", overhang}, `hip` takes {rect, base, pitch, overhang}, `flat` takes {rect, base, parapet, skylight}. `base` = top-level FFL + height. Match the vernacular from site research.
- **Context** (`site.context[]`): neighbouring masses with a gable or flat roof, the street with its footpath, trees and people. They are rendered as quiet linework.
- **Annotations** (`annotations[]`): 3–6 numbered callouts {n, title, body, level, at:[x,y,z]} on the moves that matter (court, stair, façade, structure). They become callout cards and plan keynotes.
- **Zone flags** (`levels[].flags[]`) {text, x, y}: PUBLIC, SERVICE and PRIVATE zones, as in reference R03.
- **Circulation** (`levels[].circulation[]`): polylines from the entrance to every key room. They are drawn as the dotted channel line (R02).

## Default view (`project.view`)

`{style, camera:"iso-sw"|…, cut:true, cutHeight:2.2, explode:0, upTo, layers:{…}}`. Use a cutaway for interiors, `explode` 3–5 m for stacked programmes, and a vertical `section` along the long axis for deep plans.

## Engine capabilities you can rely on

Wall splitting around openings, union poché on cut faces, a vertical section clip with poché, exploded levels with dashed projection lines, a floating exploded roof, window frames and mullions, kōshi lattice, glazing grids, door leaves left ajar, spiral and straight stairs with balusters and handrail, about 38 parametric furniture types, people and tree sprites, a contour, stipple or dot ground, and sun shadows.

Validate when done. Then build and look at the axo yourself in a browser before handing it over.
