# 05 · Reading a 2D Plan into the Model

Input may be: a raster image/PDF of a plan, a hand sketch, a DXF/SVG, a written brief with dimensions, or a photo of a drawing.

## Procedure

1. **Establish scale.** Use a printed dimension chain or scale bar. Otherwise calibrate from a standard element (door leaf 0.80–0.90 m, WC 0.70 m deep, stair tread ~0.27 m, single bed 0.90 × 2.00 m). Record `meta.scaleSource`.
2. **Set origin.** Bottom-left corner of the site boundary or grid A/1 = `[0,0]`; x right, y down.
3. **Grid.** If the plan has a column grid, transcribe it; else derive one from the main structural walls (every 3.0–6.0 m).
4. **Walls.** Trace centrelines as segments; snap endpoints to 0.05 m; classify: `exterior` (t 0.20–0.35), `interior` (0.12–0.20), `partition` (0.08–0.12), `glass`, `parapet`, `low` (≤1.1 m). Join collinear pieces.
5. **Openings.** For each gap/door symbol: host wall id, centre offset from wall start (`at`), width, type (`door`, `double`, `sliding`, `window`, `glazing`, `opening`), swing side, sill/head.
6. **Rooms.** Closed polygons from wall faces (or centrelines – state which); name, use, zone, floor finish. Compute area; compare to labels on the source drawing (±3% tolerance), flag mismatches.
7. **Vertical elements.** Stairs (type, direction, riser count), lifts, shafts, voids/double-heights.
8. **Levels.** Floor-to-floor heights from sections or assume 3.0 (residential) / 3.3–3.6 (commercial ground) / 3.0 (upper). Record as assumption.
9. **Fixed items.** Kitchen runs, sanitaryware, built-in joinery.
10. **Unknowns list.** Anything ambiguous goes to `meta.assumptions[]` – the engine shows them in the Notes panel.

## Quality gates

- Walls form closed envelopes per level (no gaps > 0.05 m except openings).
- Openings fit within host wall length with ≥ 0.10 m piers.
- Room polygons don't overlap; sum of room areas ≈ NIA.
- Stair landing at top aligns with an opening in the upper slab (`voids`).
- `node scripts/archluna.mjs validate <project.json>` passes with zero errors.
