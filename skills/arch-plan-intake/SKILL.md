---
name: arch-plan-intake
description: Reads a 2D architectural plan (image, PDF, DXF/SVG, hand sketch or dimensioned brief) into an Arch Luna project.json with levels, walls, openings, rooms, grid and assumptions. Use as the first step whenever a plan is provided, when correcting a traced plan, or when the user says the model doesn't match their drawing.
---

# Plan intake

Read `factory/knowledge/05-plan-intake.md` first, and `factory/schemas/project.schema.json` for field names.

## Steps

1. **Scaffold.** Run `node scripts/archluna.mjs new <CODE> "<Name>"`, or copy `factory/projects/luna-machiya/compose.mjs` when the plan is regular enough to script. Scripting is preferred for repeated walls and multi-level stacks.
2. **Scale.** Use a printed dimension or scale bar. Without one, calibrate from a standard element and record it, e.g. `meta.assumptions: ["Scale from door leaf = 0.90 m"]`.
3. **Origin and axes.** Grid A/1 or the lot's top-left corner is `[0,0]`, with x to the right and y down. If north is not up, set `site.northAngle` (degrees clockwise).
4. **Walls.** Trace centrelines and snap to 0.05 m. Set `t` by type: exterior 0.25–0.30, interior 0.15, partition 0.10, glass 0.08. Set `material` (brick, concrete, plaster, timber, glass). Every exterior run is one wall per straight segment.
5. **Openings.** For each door or window give the host `wall`, `at` (distance from `wall.a` to the centre), `w`, `h`, `sill`, `type` (door, double, sliding, window, glazing, lattice, opening), `swing` and a `tag`. Door tags D01… and window tags W01…, numbered per level.
6. **Rooms.** Use centreline polygons. Set `name`, `no` (level digit + 2 digits), `use`, `zone` and `finish`. Compare computed areas with any areas printed on the drawing (±3%) and list mismatches in assumptions.
7. **Levels.** Set `elevation`, `height` (floor to floor), `slab`, `outline` and `voids` (stair holes, double heights, courts). Every level above ground needs a void where the stair arrives.
8. **Grid.** Transcribe it, or derive one from the structural walls (A, B, C… skipping I and O; 1, 2, 3…).

## Gate

`node scripts/archluna.mjs validate <project.json>`: the `structure` list must be empty. `OPENING_FIT` and `ROOM_OVERLAP` errors usually mean a tracing mistake, so fix them here, not later.

## Reading tips

- Thick filled lines are cut walls. Thin parallel triple lines are windows. A quarter arc is a door swing, and the hinge sits at the arc's centre.
- Dashed lines are elements above the cut (bulkheads, eaves, upper floors). Don't model them as walls.
- Stairs: count the treads, find the UP arrow and the break line. Risers = floor-to-floor ÷ riser height.
- When a dimension conflicts with the drawn geometry, the dimension wins. Note the conflict.
