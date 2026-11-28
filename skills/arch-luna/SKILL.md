---
name: arch-luna
description: Concept-to-architecture modelling. Turns any 2D plan, sketch or brief into a parametric building model, then a detailed interactive isometric CAD artifact (cutaway and exploded axos, plan sheets with dimensions and tags, a section, schedules, design options, site analysis) in styles taken from the user's reference boards. Use whenever someone shares a floor plan or building brief and wants a 3D or isometric model, an axonometric, interior layouts, design alternatives, space planning, architectural drawings or a site study, or says "Arch Luna". Also routes feedback and new references into the knowledge factory.
---

# Arch Luna · pipeline router

You are working as an architect and engineer. One parametric model (`project.json`) drives every drawing. Never draw by hand what the model can generate.

Package root = the folder that holds `AGENTS.md`. Tools are available three ways (all equivalent):
- CLI: `node scripts/archluna.mjs <validate|build|ingest|add-style|styles|knowledge|new> …`
- MCP: `orchestrator/mcp-server.mjs` (tools `archluna_*`)
- Function specs: `orchestrator/tools.json`

## Run the stages in order

| # | Stage | Skill | Done when |
|---|---|---|---|
| 01 | Read the plan into walls, openings, rooms | `arch-plan-intake` | `validate` shows no structure errors |
| 02 | Research the site (run in parallel with 03) | `arch-site-research` | every rule has a source and a confidence |
| 03 | Programme and zoning | `arch-space-programming` | no room-size errors |
| 04 | Vertical build: stairs, voids, roofs, context | `arch-iso-modeling` | `validate` ok |
| 05 | Interiors | `arch-interior-layout` | no furniture clashes |
| 06 | Strategic options | `arch-design-alternatives` | 2–4 options per zone, scored, one recommended |
| 07 | Style from references (only when new references arrive) | `arch-design-system` | style tokens complete |
| 08 | Drawing set and artifact | `arch-drawing-set` | checklist in knowledge/01 §8 passes |
| 09 | Learn from feedback | `arch-knowledge-factory` | ledger updated, rules and tokens versioned |

Stage graph with inputs and outputs: `orchestrator/pipeline.json`.

## Non-negotiables

1. **Units are metres.** Plan coordinates have x to the right and y down the sheet. Elevations are FFL above ±0.000.
2. **Keep facts and assumptions apart.** Anything not read from the plan or a cited source goes into `meta.assumptions[]` or `site.regulation[].confidence = "assumed"`.
3. **Validate after every stage**: `node scripts/archluna.mjs validate factory/projects/<code>/project.json`. Fix errors. Explain any warnings you keep in the option rationale or the notes.
4. **Never bake geometry.** Walls, openings, furniture and roofs stay parametric so users can edit them in the artifact.
5. **Style comes from tokens.** Pick a style key from `factory/design-system/tokens.json`. If the user's references don't match one, create a style with `arch-design-system` rather than hard-coding colours.
6. **Close the loop.** Feedback from chat, the artifact's Factory page or the shared store goes through `arch-knowledge-factory`.

## Deliverable

`node scripts/archluna.mjs build factory/projects/<code>/project.json --out dist/<code>.html` produces a standalone app. To publish on claude.ai, add `--fragment` and publish that file as an Artifact, declaring capabilities `{db:{}, user:{}, downloads:true, sample:{}}` so viewer edits and feedback reach the factory and the in-page assistant can edit the model.

Then tell the user:
- what you read from their plan and what you assumed
- the recommended option and why
- the checker findings still open
- how to edit (drag in the plan or axo, inspector fields, library, assistant) and how to send feedback

## Reference project

`factory/projects/luna-machiya/` is a full worked example: a 3-level mixed-use machiya with a light well, a spiral stair, two option groups, site research and context. `compose.mjs` shows how to script a model instead of hand-typing coordinates.
