# 03 · Space Planning Standards & Clearances

Default rules the checker enforces (`factory/rules/rules.json` overrides these values; learned rules land there).
Figures are typical international practice (Neufert, Metric Handbook, ADA/ICC A117.1, IBC egress basics, Japanese BSL rules of thumb).
**Always confirm against the local code of the site's jurisdiction.**

## Circulation

| Item | Min | Preferred |
|---|---|---|
| Corridor, residential | 0.90 m | 1.05–1.20 m |
| Corridor, public / egress | 1.20 m | 1.50 m (two wheelchairs 1.80) |
| Wheelchair turning circle | Ø1.50 m | |
| Door clear width, interior | 0.80 m | 0.90 m |
| Door clear width, entrance/accessible | 0.85 m | 0.90–1.00 m |
| Door height | 2.03 m | 2.10 m |
| Clear space in front of a door (push side) | 1.20 m deep | 1.50 m |

## Stairs

- Riser R 150–190 mm (domestic ≤ 200; public ≤ 180); tread G 250–300 mm.
- Blondel rule: 600 ≤ 2R + G ≤ 650 mm.
- Clear width: domestic 0.80–0.90 m, public 1.10–1.20 m. Spiral: Ø ≥ 1.40 m domestic (≥1.60 comfortable).
- Headroom ≥ 2.00 m; landing depth ≥ stair width; max 16 risers per flight (public 12–16).
- Guard height 0.90 m (domestic) / 1.10 m (public, voids, terraces).

## Rooms (minimum net areas & dimensions)

| Room | Min area | Min short side |
|---|---|---|
| Double bedroom | 11.5 m² | 2.75 m |
| Single bedroom | 7.5 m² | 2.15 m |
| Living | 13 m² | 3.00 m |
| Kitchen (separate) | 6 m² | 1.80 m (galley aisle ≥ 1.20) |
| Bathroom with tub | 4.0 m² | 1.70 m |
| Shower room / WC | 2.5 m² / 1.2 m² | 1.20 m / 0.80 m |
| Accessible WC | 2.2 × 1.5 m | |
| Home office | 6 m² | 2.10 m |
| Café seating | 1.1–1.4 m² per seat | |
| Restaurant dining | 1.4–1.9 m² per cover | |
| Co-working desk | 4–6 m² per desk (incl. circulation) | |
| Gallery | 3–5 m² per visitor at peak | |

## Furniture clearances

| Item | Clearance |
|---|---|
| Bed side access | 0.60–0.70 m both sides (double), 0.90 m at foot |
| Wardrobe front | 0.90 m |
| Dining chair push-back | 0.75 m behind table edge (0.90 passing) |
| Sofa → coffee table | 0.40–0.45 m |
| Kitchen work aisle | 1.05–1.20 m (single cook), 1.20–1.50 m (two) |
| Kitchen triangle (sink–hob–fridge) | each leg 1.2–2.7 m, total 4.0–7.9 m |
| WC front | 0.60 m; side 0.20 m to wall from centreline 0.40 m |
| Basin front | 0.70 m |
| Desk chair zone | 0.90–1.00 m |
| Bar counter stool spacing | 0.60 m c/c; 0.45 m knee recess |

## Daylight & ventilation

- Habitable room glazing ≥ 1/7–1/10 of floor area (Japan BSL: 1/7 for living rooms); openable ≥ 1/20.
- Rooms deeper than 2.5 × window head height need a second light source (courtyard, skylight, clerestory).

## Fire & egress (screening only)

- Travel distance to an exit/stair: residential ≤ 30–45 m; assembly ≤ 30–45 m depending on sprinklers.
- Two exits when occupant load > 49 (assembly) or a single storey > ~200 m² of assembly.
- Occupant load factors: assembly standing 0.5 m²/p, tables & chairs 1.4 m²/p, business 9.3 m²/p, residential 18.6 m²/p.

## Accessibility

- Step-free entrance on at least one route; ramp ≤ 1:12 (8.3%), landings every 9 m rise 0.75 m.
- Accessible WC on public floors; counters ≤ 0.86 m with a 0.76 m knee section.

## How the checker applies these

`ArchLunaChecks.run(project, rules)` returns `{level:"error"|"warn"|"info", code, msg, ref}` items:
`ROOM_MIN_AREA`, `ROOM_MIN_SIDE`, `DOOR_WIDTH`, `STAIR_BLONDEL`, `STAIR_RISER`, `STAIR_WIDTH`, `FURN_OUTSIDE_ROOM`,
`FURN_OVERLAP`, `FURN_CLEARANCE`, `FURN_WALL_CLASH`, `DAYLIGHT_RATIO`, `OCCUPANCY`, `EGRESS_EXITS`, `HEIGHT_LIMIT`, `OPENING_FIT`.
