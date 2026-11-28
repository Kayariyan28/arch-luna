# 01 · Architectural Drawing Standards

What a professional plan set must carry, and how Arch Luna renders each item. Sources: common practice
in the US National CAD Standard (NCS: AIA CAD Layer Guidelines, Uniform Drawing System, Plotting Guidelines),
ISO 128 / ISO 7519 / ISO 4157 (line types, general arrangement drawings, designation of buildings),
BS 1192 / ISO 19650 (naming), and university facilities CAD standards
(e.g. UMD "Understanding Floor Plans", University of Calgary Drawing Standard 8.1, Columbia CAD deliverable guidelines).

## 1. Sheet anatomy (every sheet)

| Element | Contents | Arch Luna |
|---|---|---|
| Title block (lower-right or right strip) | Project name, address, client, firm, sheet title, sheet number (A-101), scale, date, revision table, drawn/checked/approved by, north arrow | `meta.*` → `TitleBlock` in Plan view |
| Drawing title | Drawing number in bubble, name, scale ("1 / LEVEL 01 PLAN / 1:100") | auto per level |
| North arrow | True north (and project north if rotated) | `site.northAngle` |
| Graphic scale bar | 0–1–2–5 m (metric) so the sheet survives reprints | always drawn |
| Key plan | Small plan of whole building with current area hatched | optional |
| General notes | Dimension basis, datum, "do not scale" | `meta.notes[]` |
| Legend / symbol key | Hatches, tags, line types, colour codes used on the sheet | auto from used finishes/zones |

## 2. Floor plan content (cut at ~1.2 m above finished floor)

1. **Structural grid** – lettered one way (A, B, C… skip I and O), numbered the other (1, 2, 3…), bubbles at both ends, grid dimension chain.
2. **Walls** – cut walls drawn with the heaviest line weight and poché (solid or hatched fill by material). Elements beyond the cut drawn lighter; elements above the cut (bulkheads, roof edge, upper-floor overhang) drawn dashed.
3. **Openings** – doors with leaf + 90° swing arc (thin), sliding doors with offset leaves and arrow, windows as 3 parallel lines (frame + glass) in the wall thickness, sill line projecting.
4. **Tags** – door tags (circle/hex, D01…), window tags (W01…), room tags (name / number / area m² / floor finish), wall-type tags, finish tags.
5. **Dimensions** – three chains on each exterior side: (a) openings and piers, (b) wall offsets / grid, (c) overall. Interior dims to wall centreline or face (state which in notes). Metric: millimetres on construction drawings, metres with 2-3 decimals on design drawings. Arch Luna uses metres, 2 decimals.
6. **Levels / datums** – finished floor level markers (FFL +0.000) on each level and on sections; change-of-level arrows; ramps with gradient.
7. **Stairs** – treads drawn, break line at cut height (diagonal double line), arrow with "UP"/"DN" from the level being shown, riser count & size note (e.g. "17R @ 176").
8. **Section & elevation markers** – section line with arrowheads showing view direction and bubble "A / A-301"; elevation markers (four-way target) in plan.
9. **Fixed equipment & furniture** – kitchen runs, sanitaryware, built-ins (solid line); loose furniture (lighter line, often on its own layer N/F).
10. **Spaces** – room boundaries, zone colouring (optional), area takeoff.
11. **Circulation** – egress paths, accessible routes (in presentation plans: dotted "channel line").
12. **Annotations** – leader notes, keynotes (numbered with a keynote list), revision clouds.

## 3. Line-weight hierarchy (pen widths at 1:100, ISO 128 series)

| Class | mm | Use |
|---|---|---|
| Extra heavy | 0.70 | Section cut outline of structure, site boundary |
| Heavy | 0.50 | Cut walls, cut slabs |
| Medium | 0.35 | Elements in elevation beyond the cut, door leaves, stair outlines |
| Light | 0.25 | Furniture, fixtures, glazing, dimension text |
| Fine | 0.18 / 0.13 | Hatching, dimension lines, grid lines, swing arcs |

Line types: continuous (visible), dashed (hidden/above), chain/dash-dot (centre/grid lines), dotted (overhead, demolition or circulation in presentation drawings).

## 4. Sections & elevations

- Cut through the most informative route (stairs, double heights, openings).
- Cut elements heavy + poché; beyond in medium; distance in light.
- Show: levels with datum markers, floor-to-floor and clear heights, slab/roof build-up, foundations, ground line (extra heavy) with earth hatch, people for scale, keynotes.
- Elevations: material indications (brick coursing, cladding lines), opening tags, levels, overall height vs. height limit envelope.

## 5. Presentation axonometrics (what the references do)

- **Sectional axo / cutaway** – horizontal cut at ~1.2 m or a vertical slice; cut faces coloured (poché) to read the section.
- **Exploded axo** – levels separated vertically with dashed/dotted projection lines at corners; level labels ("LEVEL 02 +3.300 Dining space").
- **Programme axo** – zones tinted, zone flags, room labels laid along the iso axes.
- **Callout vignettes** – framed close-ups linked by leaders to an anchor.
- **Entourage** – flat silhouettes (scale + use), line trees, stippled ground, context in thin lines.

## 6. Schedules (tables that must reconcile with drawings)

- Room schedule: no., name, level, area, finish (floor/wall/ceiling), zone.
- Door schedule: tag, size W×H, type, swing, material, fire rating, hardware.
- Window schedule: tag, size W×H, sill height, type, glazing.
- Area summary: GFA per level, NIA, circulation %, efficiency ratio.
- Furniture / FF&E schedule: code, item, qty, dims.

## 7. Naming conventions

- Sheets: discipline + type + sequence → A-101 (A = architecture, 1 = plans, 01 = level). 0 general, 1 plans, 2 elevations, 3 sections, 4 large-scale, 5 details, 6 schedules, 9 3D.
- Layers (NCS): `A-WALL`, `A-WALL-PATT`, `A-DOOR`, `A-GLAZ`, `A-FLOR-STRS`, `A-FURN`, `A-AREA-IDEN`, `A-ANNO-DIMS`, `A-ANNO-TEXT`, `A-GRID`, `S-COLS`.
- Arch Luna maps every entity type to an NCS layer (see `engine` layer panel) so exports stay legible to CAD users.

## 8. Checklist an agent must pass before publishing a plan

- [ ] Title block complete, scale stated, north arrow, scale bar
- [ ] Grid on, bubbles both ends, grid dims
- [ ] Every room tagged with name + area; every door/window tagged and in schedule
- [ ] Three dimension chains on exterior; key interior dims
- [ ] Stairs: UP arrow, riser count, break line
- [ ] FFL markers on every level
- [ ] Section markers referencing existing section views
- [ ] Legend covers every hatch/colour used
- [ ] Clearance & code checks run (see 03) with zero errors or justified warnings
