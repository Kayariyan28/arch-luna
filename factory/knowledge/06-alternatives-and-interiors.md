# 06 · Design Alternatives & Interior Strategy

## Alternatives (option groups)

An **option group** targets one zone (a room, a level, or a polygon region) and offers 2–4 complete schemes.
Each option is a full fit-out: furniture, partitions, room re-labelling, and a metrics block. The engine swaps them live
and renders thumbnails side by side.

Generate options along *different strategic axes*, not cosmetic variations:

| Axis | Option examples |
|---|---|
| Programme | café ↔ co-working ↔ gallery ↔ retail |
| Openness | open plan ↔ cellular ↔ flexible (sliding/curtain partitions) |
| Density | max covers/desks ↔ comfort/premium |
| Circulation | central spine ↔ perimeter loop ↔ split-level |
| Light | courtyard ↔ skylight/void ↔ glazed façade |
| Phasing / cost | minimal intervention ↔ full refit |

### Metrics every option reports (0–5 scale + raw numbers)

- `capacity` (seats/desks/beds) – raw count
- `daylight` – share of seats within 2.5 × head height of glazing
- `flow` – circulation clarity (crossings, dead-ends)
- `privacy` – visual separation of private uses
- `flex` – reconfigurability
- `cost` – relative fit-out cost index (1 cheap – 5 expensive)
- plus option-specific notes and the design drivers it serves

Recommend one option with a one-paragraph rationale tied to the site drivers (04-E).

## Interior arrangement rules

1. **Zone first** – public → semi-public → private, front-to-back (or bottom-to-top). Services (wet rooms, kitchen) stacked vertically.
2. **Anchor walls** – beds, sofas and kitchen runs on solid walls, not under windows facing west.
3. **Sightlines** – entrance should frame a view (courtyard, garden, window), never a WC door.
4. **Furniture groups** – arrange in conversational groups (sofa + chairs within 2.4–3.0 m), dining near kitchen, desks perpendicular to windows (no glare).
5. **Clearances** – run 03 checks; keep a 0.9 m minimum path through every room door to door.
6. **Storage** – 10% of residential NIA as storage/joinery.
7. **Light** – task near windows, rest deep; bathrooms can borrow light via clerestory.
8. **Materials** – one floor finish per zone; change finish to signal threshold.

## Writing furniture into the model

```json
{"id":"f12","type":"dining-table-6","x":3.2,"y":8.4,"rot":90,"label":"Shared table"}
```
`x,y` = centre in plan metres; `rot` degrees clockwise; dimensions default from the library (see 07), override with `w`,`d`,`h`.
