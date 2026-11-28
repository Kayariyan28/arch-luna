---
name: arch-drawing-set
description: Produces and checks the architectural drawing set from an Arch Luna model (isometric and exploded axos, true-scale plan sheets with grid, dimensions, door and window tags, room tags, legend and title block, section, schedules) and publishes the interactive artifact. Use when the user wants drawings, plans, sections, schedules, a presentation board, or the final interactive model.
---

# Drawing set

Standards and the pre-publish checklist: `factory/knowledge/01-drawing-standards.md` (§8 is the gate).

## What the engine generates from the model

| View | Contents |
|---|---|
| Axo | Cutaway, section, exploded, level labels `LEVEL 02 +3.600 Use`, zone flags, numbered callout cards, circulation, entourage, title leader |
| Plan sheet (A-10n) | True scale 1:100 in metres: union poché at a 1.20 m cut, door swings, window triple lines, lattice ticks, spiral stair with UP/DN and riser note, three dimension chains, grid bubbles at both ends, room tags (name, number, area, finish), D/W tags, FFL datum, section markers A and B, floor-finish hatches, voids, eaves overhead, title block, north arrow, scale bar, legend, notes, keynotes, checker summary |
| Section A–A | Vertical clip through the stair with poché and level labels |
| Schedules | Area summary, room, door and window, furniture, checker |

## Steps

1. Validate. Resolve errors. Every remaining warning gets a line in the rationale or the notes.
2. Fill `meta` completely: name, subtitle (local script welcome), code, revision, date, scale, notes.
3. Build: `node scripts/archluna.mjs build <project.json> --out dist/<code>.html`.
4. **Look at it** in a browser at desktop and phone width. Confirm the model is framed, labels don't collide and the plan sheet text is legible.
5. Publish on claude.ai with `--fragment`, capabilities `{db:{}, user:{}, downloads:true, sample:{}}`, then read back the shared store once (see `arch-knowledge-factory`).

## Writing the handover

Say what was read and what was assumed, name the recommended option and why, list the open checker items, and explain how to edit and give feedback. Keep it short. The artifact carries the detail.
