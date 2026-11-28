# 07 · Furniture & Fixture Library

Every `type` the engine can draw in plan (symbol) and in 3D (parametric mesh). Dimensions in metres: width (x) × depth (y) × height.
`clear` = required clearance zone in front (checked by `FURN_CLEARANCE`). NCS layer in brackets.

| type | w × d × h | clear | Notes |
|---|---|---|---|
| `bed-double` | 1.60 × 2.05 × 0.50 | 0.60 sides | headboard + pillows [A-FURN] |
| `bed-single` | 0.95 × 2.05 × 0.50 | 0.60 | |
| `wardrobe` | 1.20 × 0.60 × 2.20 | 0.90 | doors drawn as diagonals in plan |
| `nightstand` | 0.45 × 0.40 × 0.55 | – | |
| `sofa-3` | 2.10 × 0.90 × 0.80 | 0.45 | |
| `sofa-2` | 1.60 × 0.90 × 0.80 | 0.45 | |
| `armchair` | 0.80 × 0.80 × 0.80 | 0.45 | |
| `coffee-table` | 1.10 × 0.60 × 0.40 | – | |
| `rug` | 2.40 × 1.70 × 0.01 | – | |
| `tv-unit` | 1.80 × 0.45 × 0.50 | – | |
| `dining-table-4` | 1.20 × 0.80 × 0.75 | 0.75 | chairs included |
| `dining-table-6` | 1.80 × 0.90 × 0.75 | 0.75 | chairs included |
| `long-table` | 3.60 × 0.90 × 0.75 | 0.75 | communal, 10 chairs |
| `cafe-table-2` | 0.70 × 0.70 × 0.75 | 0.60 | 2 chairs |
| `round-table-4` | Ø0.90 × 0.75 | 0.75 | 4 chairs |
| `bar-counter` | 3.00 × 0.60 × 1.05 | 1.00 | stools on customer side |
| `stool` | 0.40 × 0.40 × 0.75 | – | |
| `desk` | 1.40 × 0.70 × 0.75 | 1.00 | with chair |
| `desk-bench-4` | 2.80 × 1.40 × 0.75 | 1.00 | 4 desks + chairs |
| `bookshelf` | 1.20 × 0.35 × 2.00 | 0.80 | |
| `display-shelf` | 2.40 × 0.40 × 2.20 | 0.90 | showing stand |
| `display-plinth` | 0.60 × 0.60 × 0.90 | 1.00 | gallery |
| `kitchen-run` | 3.00 × 0.65 × 0.90 | 1.20 | base units + sink + hob + upper cabinets |
| `kitchen-island` | 2.20 × 1.00 × 0.90 | 1.05 | |
| `fridge` | 0.70 × 0.70 × 1.85 | 1.00 | |
| `wc` | 0.40 × 0.70 × 0.40 | 0.60 | |
| `basin` | 0.60 × 0.45 × 0.85 | 0.70 | vanity |
| `bathtub` | 1.70 × 0.75 × 0.55 | 0.70 | |
| `shower` | 0.90 × 0.90 × 2.10 | 0.70 | glass screen |
| `washer` | 0.60 × 0.60 × 0.85 | 0.90 | |
| `plant` | Ø0.50 × 1.20 | – | potted |
| `tree-small` | Ø2.00 × 4.00 | – | courtyard tree (line style) |
| `planter` | 1.20 × 0.50 × 0.45 | – | |
| `bench` | 1.80 × 0.45 × 0.45 | 0.60 | |
| `piano` | 1.50 × 0.60 × 1.20 | 0.90 | |
| `reception-desk` | 2.40 × 0.80 × 1.05 | 1.20 | L-shaped |
| `counter-display` | 2.00 × 0.70 × 1.00 | 1.00 | pastry/showcase |
| `curtain` | L × 0.10 × 2.60 | – | soft partition (blue-accent reference) |

Add a new type: append a row here, add the `FURN[type]` builder (3D) and `SYM[type]` (plan) in `engine/arch-luna.html`, and a test project item.
