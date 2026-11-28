---
name: arch-space-programming
description: Turns a brief into a spatial programme on the Arch Luna model, covering room uses, zones (public to private), finishes, target capacities and stacking, and checks areas against space standards. Use when assigning functions to rooms, when the brief changes, or when the checker reports room-size or occupancy problems.
---

# Space programming

Standards: `factory/knowledge/03-space-planning-standards.md`. The checker thresholds live in `factory/rules/rules.json`, which wins over the knowledge file when they differ.

1. **List the brief** as rows: use, target area, capacity (seats, desks, beds), adjacency, privacy and daylight need.
2. **Zone the plan.** Public at the street or ground, semi-public in the middle, private at the back or top. Stack the service zones (kitchens, WCs, baths) vertically on one riser.
3. **Assign rooms.** Set `use`, `zone` and `finish` on each room. The finish signals the threshold: stone or concrete at the entry, timber or tatami in living spaces, tile in wet rooms.
4. **Capacity.** Café 1.1–1.4 m² per seat, dining 1.4–1.9 m² per cover, co-working 4–6 m² per desk, gallery 3–5 m² per visitor. Note the occupant load. Above 49 people on one floor you need two independent exits, so plan the second route early.
5. **Flex zones.** Any room whose use is uncertain becomes an option group (see `arch-design-alternatives`). Give it `group: "G<n>"`.
6. **Validate** and fix every `ROOM_MIN_AREA` and `ROOM_MIN_SIDE` error. Keep a `DAYLIGHT_RATIO` warning only when you have a stated reason.

Output: rooms fully attributed, plus a short programme table in your reply (room, use, area, target, delta).
