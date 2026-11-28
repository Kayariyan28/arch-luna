---
name: arch-interior-layout
description: Arranges interiors in an Arch Luna model, placing furniture, fixtures, people and circulation with real clearances and sightlines, using the parametric furniture library. Use when the user asks how to furnish or arrange a space, wants an interior layout, or edits furniture and needs it checked.
---

# Interior layout

Rules: `factory/knowledge/06-alternatives-and-interiors.md` (arrangement) and `07-furniture-library.md` (types, sizes, clearances).

## Placement math

- An item is `{id, type, x, y, rot}`. `x,y` is the centre in metres. `rot` is in degrees clockwise. At rot 0 the item's **front faces +y** (down the sheet).
  - Against a wall on the north (top) side, facing into the room: rot 0, `y = wallY + t/2 + d/2`.
  - Against the south wall, facing north: rot 180. Against the west wall, facing east: rot 270. Against the east wall, facing west: rot 90.
- Tables with `chairs` (dining, long-table, café, round, desk-bench, bar-counter) already include their chairs or stools. Leave 0.75 m behind the chairs.
- Clearance zones (`clear` in the library) must stay free in front of each item.

## Arrange

1. Anchor first: beds, sofas and kitchen runs go on solid walls, not under west glazing.
2. Keep a clear 0.9 m path door to door through every room (1.2 m in public rooms).
3. Group by activity, as in knowledge/06.
4. Add 1–4 `people` per room with a pose (stand, walk, sit, child, dog, bike) that shows use and scale.
5. Add `circulation` polylines from the entrance.

## Check

Run `validate`. Fix `FURN_OVERLAP`, `FURN_WALL_CLASH` and `FURN_OUTSIDE_ROOM`. `FURN_CLEARANCE` is a note: fix it if a door or path is involved.

In the artifact, users drag items in the plan sheet or the axo, edit fields in the inspector, place items from the library, or ask the assistant. Their edits come back through the shared store (see `arch-knowledge-factory`).
