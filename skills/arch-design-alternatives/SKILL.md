---
name: arch-design-alternatives
description: Generates strategic design options for zones of an Arch Luna model, such as programme, openness, density, circulation, light or cost alternatives. Each option is a full fit-out with metrics, scores, checker results and a recommendation. Use when the user asks what else could go in a space, wants alternatives, options, scenarios or a comparison, or a room's use is undecided.
---

# Design alternatives

Method: `factory/knowledge/06-alternatives-and-interiors.md`.

## Structure

```json
{"id":"G1","title":"Level 02 front room · programme","level":"L1","room":"R101","active":"A","recommended":"A","rationale":"…",
 "options":[{"id":"A","name":"Dining Hall","roomName":"Dining Hall","roomUse":"dining","finish":"timber","summary":"…",
   "scores":{"daylight":4,"flow":4,"privacy":2,"flex":2,"cost":2},
   "furniture":[…],"walls":[…],"openings":[…],"people":[…]}]}
```

- Base-level furniture must not stand in the option's room. The option supplies it.
- Options can add partitions (`walls`) and doors (`openings` hosted on those walls).
- `roomName`, `roomUse` and `finish` relabel the room while the option is active.

## Generate well

1. Vary a **strategic axis** (programme, openness, density, circulation, light, phasing), not the colour of the chairs.
2. Make 2–4 options per group. Each must be buildable within the existing structure unless the option is explicitly "structural".
3. Score 0–5 against the site drivers. `cost` is relative fit-out cost, so higher means more expensive.
4. Validate every option: `node scripts/archluna.mjs validate <project> --active G1=B`. The `options` block in the output lists each option's issues.
5. Write the `rationale`: the recommendation, which drivers it serves, and how any warning (for example EGRESS_EXITS) would be resolved.

The artifact's Options page renders a thumbnail axo per option, score bars, computed capacity and occupant load, live checker results and an "Apply to model" button.
