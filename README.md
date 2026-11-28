# Arch Luna

**From a 2D floor plan to a detailed, editable, isometric architecture model, plus the research, standards, design options and drawing set around it.**

Arch Luna is a skill system and knowledge factory that lets any AI agent or orchestrator work like an architect. Give it a plan, a sketch or a brief. It reads the geometry, researches the site, programmes the spaces, builds a parametric 3D model, furnishes the interiors, proposes strategic alternatives, and publishes an interactive CAD-style app where people can explore and change everything. Their feedback flows back into the factory, so the system improves with use.

![Arch Luna: axonometric model in the Carbon Console style](docs/images/01-axo-carbon.png)

<sub>Demo project: **Luna Machiya** (ALM-001), a three-storey mixed-use townhouse on a deep, narrow Kyoto-style lot.</sub>

---

## Contents

- [What it does](#what-it-does)
- [Interface tour](#interface-tour)
- [How it works](#how-it-works)
- [The skills](#the-skills)
- [The knowledge factory](#the-knowledge-factory)
- [The design system (no reference images required)](#the-design-system)
- [The engine](#the-engine)
- [The project model](#the-project-model)
- [Quick start](#quick-start)
- [Using it with agents and orchestrators](#using-it-with-agents-and-orchestrators)
- [The learning loop](#the-learning-loop)
- [Repository structure](#repository-structure)
- [Standards and sources](#standards-and-sources)
- [Roadmap](#roadmap)
- [Author](#author)

---

## What it does

| Capability | Details |
|---|---|
| **Plan intake** | Reads a raster, PDF, DXF or SVG plan, a sketch or a dimensioned brief into walls, openings, rooms, levels and a grid. Calibrates scale from standard elements when no scale bar exists, and records every assumption. |
| **Site research** | Location, climate, computed sun path, zoning and height rules, landscape and heritage overlays, context massing and vernacular. Every regulation line carries a source and a confidence (`verified`, `published` or `assumed`). |
| **Space programming** | Room uses, zones from public to private, finishes and capacities, checked against space standards. |
| **3D modelling** | Parametric walls split around openings, slabs with voids, spiral and straight stairs, gable, hip, shed and flat roofs, context buildings and streets. |
| **Interior layout** | 38 parametric furniture types with real dimensions and clearance zones, plus people, trees and circulation paths. |
| **Strategic alternatives** | 2–4 complete fit-out options per zone (programme, openness, density, circulation, light, cost), scored and checked, with a written recommendation. |
| **Drawing set** | Cutaway, exploded and section axonometrics, true-scale 1:100 plan sheets with every standard annotation, a section, and schedules. |
| **Checks** | Room sizes, door widths, opening fit, stair risers and goings, furniture overlaps and wall clashes, clearances, daylight ratio, occupancy and egress, height limit. One checker runs in both the browser and Node. |
| **Interactive editing** | Drag furniture in 3D or on the plan, edit any wall, door, room or stair in the inspector, place items from the library, switch options and styles, use undo and redo, keyboard shortcuts and search. |
| **AI assistant** | A side panel that can move, add and remove furniture, apply options, change views and styles, run the checker and record lessons for the factory. |
| **Self-improvement** | Feedback and edits become versioned rule and token changes, knowledge updates or skill edits, and every rebuilt artifact inherits them. |
| **Orchestrator-agnostic** | CLI, a zero-dependency MCP server, JSON-Schema tool specs and a stage DAG. Works with Claude Code, Codex, Cursor, LangGraph, CrewAI or plain scripts. |

---

## Interface tour

The interface follows a dark enterprise console: a 48 px header with search, an overview strip of filter cells ending in a blue primary action, a light-weight hero headline over a contour field, square metric tiles, and a floating assistant. Light and dark themes are both supported.

### Axonometric views

| Exploded axo | Sectional cutaway (Blush Section style) |
|---|---|
| ![Exploded levels with projection lines](docs/images/02-exploded.png) | ![Vertical section with rose poché](docs/images/03-blush-section.png) |
| Levels pulled apart 4.6 m, with dashed projection lines, `LEVEL 02 +3.600` labels, zone flags and a purple circulation path. | Long-axis section cut toward the viewer. Every cut face is filled with poché. Silhouettes, line trees and a stippled ground. |

### Plan sheets (true scale 1:100)

| Monograph style | Console style |
|---|---|
| ![Level 01 plan sheet](docs/images/04-plan-sheet.png) | ![Level 02 plan sheet in dark style](docs/images/05-plan-sheet-dark.png) |

Each sheet carries:
- Union poché at a 1.20 m cut, door swings, window triple lines and lattice ticks
- A spiral stair with UP/DN arrow and riser note
- Three dimension chains, and grid bubbles at both ends
- Room tags (name, number, area, finish) and door and window tags
- Floor-finish hatches, voids and dashed eaves overhead
- FFL datum and section markers A and B
- North arrow, scale bar, legend, notes, keynotes, checker summary and a full title block

Sheets export as SVG.

### Section, options, site, schedules, factory

| Section A–A | Design options |
|---|---|
| ![Section through the spiral stair](docs/images/06-section.png) | ![Options with thumbnails and scores](docs/images/07-options.png) |
| **Site analysis** | **Schedules** |
| ![Site analysis with sun path](docs/images/08-site.png) | ![Area, room, door and window schedules](docs/images/09-schedules.png) |
| **Knowledge factory console** | **AI assistant** |
| ![Pipeline, style gallery, recipe, style lab, feedback](docs/images/10-factory.png) | ![Assistant panel with quick starters](docs/images/11-assistant.png) |
| **Inspector and selection** | **Light theme** |
| ![Selected sofa highlighted in blue with editable fields](docs/images/12-inspector.png) | ![Light theme with the exploded monograph style](docs/images/13-light-theme.png) |

---

## How it works

```mermaid
flowchart LR
  A[2D plan / sketch / brief] --> B[01 Plan intake]
  B --> C[02 Site research]
  B --> D[03 Space programming]
  C --> E[04 3D modelling]
  D --> E
  E --> F[05 Interior layout]
  F --> G[06 Design alternatives]
  H[References or written style] --> I[07 Design system]
  G --> J[08 Drawing set + app]
  I --> J
  J --> K[Users explore, edit, comment]
  K --> L[09 Knowledge factory]
  L -->|rules, tokens, knowledge, skills| B
```

One file, `project.json`, is the single source of truth. Every drawing, table and check is generated from it, so nothing drifts. Each stage ends with a gate:

```bash
node scripts/archluna.mjs validate factory/projects/<code>/project.json
```

---

## The skills

Ten `SKILL.md` files in [`skills/`](skills). Each has YAML front-matter (`name`, `description`) so skill-aware agents load it automatically, and plain-Markdown steps any agent can follow.

| Skill | What it does | Done when |
|---|---|---|
| [`arch-luna`](skills/arch-luna/SKILL.md) | Router. Runs the pipeline and sets the rules: metres, the coordinate system, facts versus assumptions, validate after every stage | The handover is complete |
| [`arch-plan-intake`](skills/arch-plan-intake/SKILL.md) | Turns a 2D plan into walls, openings, rooms, levels, grid and assumptions | No structure errors |
| [`arch-site-research`](skills/arch-site-research/SKILL.md) | Climate, sun, zoning, height, heritage, context and design drivers, all cited | Every rule has a source and a confidence |
| [`arch-space-programming`](skills/arch-space-programming/SKILL.md) | Uses, zones, finishes, capacities, stacking | No room-size errors |
| [`arch-iso-modeling`](skills/arch-iso-modeling/SKILL.md) | Stairs, voids, roofs, context, annotations, default view | `validate` ok |
| [`arch-interior-layout`](skills/arch-interior-layout/SKILL.md) | Furniture with clearances and sightlines, people, circulation | No clashes |
| [`arch-design-alternatives`](skills/arch-design-alternatives/SKILL.md) | 2–4 strategic options per zone, scored, with a recommendation | Each option is validated and explained |
| [`arch-drawing-set`](skills/arch-drawing-set/SKILL.md) | Axo, plans, section, schedules, build and publish | The drawing-standards checklist passes |
| [`arch-design-system`](skills/arch-design-system/SKILL.md) | Turns references (images or words) into written style recipes and tokens | The recipe is complete and a specimen is rendered |
| [`arch-knowledge-factory`](skills/arch-knowledge-factory/SKILL.md) | Turns feedback and edits into versioned changes | Every change is logged with why and source |

---

## The knowledge factory

Everything the system knows lives in plain files, so it is reviewable, diffable and portable:

| Layer | Location | Contents |
|---|---|---|
| Standards | [`factory/knowledge/`](factory/knowledge) | Drawing conventions (sheet anatomy, line weights, tags, dimensions, naming), axonometric projection, space-planning clearances, site-research protocol, plan intake, alternatives, furniture library, structure and materials |
| Rules | [`factory/rules/rules.json`](factory/rules/rules.json) | Checker thresholds, versioned, with a `learned[]` history of every change: what changed, why and from which feedback |
| Design system | [`factory/design-system/`](factory/design-system) | `tokens.json` (14 styles, each with a written recipe, plus interface tokens), the generated `STYLE-RECIPES.md`, `DESIGN-SYSTEM.md`, and the written provenance |
| Schemas | [`factory/schemas/`](factory/schemas) | `project.schema.json` (the building model) and `feedback.schema.json` |
| Feedback | [`factory/feedback/ledger.jsonl`](factory/feedback) | Every piece of feedback received, with its status |
| Projects | [`factory/projects/`](factory/projects) | One folder per project: model, site notes and an optional compose script |

---

## The design system

**No reference images are stored or required.** The 14 drawing styles were distilled from 23 reference boards. Each one is captured as a complete written recipe, so any agent using these skills reproduces the look from words and numbers alone. A recipe contains:

- **Tokens**: three face tones, edge colours and pixel weights for beyond and cut, poché, glass, floors, furniture, people, trees, ground pattern, accent, label font, context and roof.
- **A view preset**: camera, horizontal cut, explode, vertical section and layers.
- **Rules**: composition, linework, fills, entourage, typography, board layout, and do/don't guardrails.

Every specimen below was rendered by the engine from its recipe alone:

![All 14 drawing styles rendered from their written recipes](docs/images/styles-grid.png)

| Style | Use it for |
|---|---|
| Carbon Console | Default presentation, dashboards and client portals |
| Blush Section | Narrative sectional cutaways |
| Exploded Mono | Multi-level programmes with a circulation channel line |
| Gallery Zones | Zoning and spatial-experience diagrams |
| Material Render | Material and light studies with sun shadows |
| Noir Solid | Moody masonry object studies |
| Blueprint Night | Roof and structure explanations, exploded roofs |
| Monograph | Publication-quality plans and models |
| Structural Line | Exposed-structure engineering axos |
| Trace Overlay | Design-development crits with one highlighted element |
| Mass Noir | Urban figure-ground and masterplans |
| Blue Accent | Interior stories with one protagonist element |
| Signal Iso | Wayfinding and branded interiors |
| Supernova Wire | Launch films, project pages, hero renders and night presentations |

Full specifications: [`STYLE-RECIPES.md`](factory/design-system/STYLE-RECIPES.md). To add a style from an image or a written description, follow the [`arch-design-system`](skills/arch-design-system/SKILL.md) skill. The image is distilled into a recipe and never committed (`.gitignore` enforces this). In the app, **Use this style's composition** applies a style's full view preset in one click.

---

## The engine

A single self-contained HTML app compiled from [`engine/`](engine). It uses Three.js for the orthographic 3D view, Clipper for polygon unions and section clipping, and hand-built SVG for the plan sheets.

**Geometry kernel**
- Everything is an extruded polygon. Walls split into piers, sills and lintels around openings.
- Horizontal cuts cap walls with a merged poché outline.
- Vertical sections clip every solid and fill the cut faces.
- Slabs subtract voids, roofs are generated from parameters, and furniture is built from parametric parts.

**Rendering**
- Classed fat lines: beyond, cut, fine and context.
- Three-tone faces keyed to orientation.
- Canvas-drawn silhouettes and trees.
- Dot, stipple, speckle, grid or topographic-contour grounds.
- NOAA solar-position shadows.

**Views**
- Axo with 8 camera presets, cut, section, explode and per-level display.
- Plan sheet for each level.
- Section A–A, schedules, options, site and factory pages.

**Editing**
- Selection in 3D and on the plan, drag to move with snap, inspector fields, furniture library, undo and redo.
- Keys: `R` rotate, `D` duplicate, `Del` delete, arrows to nudge, `/` to search.

**Exports**: model JSON, plan SVG, axo PNG, feedback JSONL and style JSON.

**Deep links**: `?tab=plan&style=monograph&level=L1`, `?explode=4.5`, `?section=x:2.6`, `?recipe=1`, `?theme=dark`, `?select=furn:L2:f46`.

**Embed and film mode**: `?film=1` hides every panel and leaves only the drawing, for embeds and video capture. Add `spin=1` (with `spinSpeed`) for a slow turntable, `nozoom=1` to stop the wheel from zooming a page that scrolls, `zoom=0.62` to frame the model smaller, and `layers=context:0,labels:0` to switch layers off. For example: `?film=1&style=supernova-wire&spin=1&nozoom=1&zoom=0.62&theme=dark`.

**Scripting API**: `globalThis.ArchLuna` exposes the state and a synchronous build and render for capture scripts, orchestrators and tests: `build()`, `render()`, `cam(dx, dy, elevation, zoomMul, pan)`, `edit(label, fn)` (undoable), `select(sel)`, `findFurn(level, id)`, `planSVG(level)`, `screen(x, y, z)`, `applyRecipe`, `allStyles`, plus `S`, `V3`, `setView`, `setTab` and `derive`.

**When published as a claude.ai artifact**, the app can also use a shared database (model edits, feedback, styles), viewer downloads, and an in-page model call for the assistant. Run outside claude.ai, everything else works and the assistant shows a fallback message.

---

## The project model

Units are metres. Plan `x` runs right and `y` runs down the sheet. Elevations are finished floor levels. Full schema: [`project.schema.json`](factory/schemas/project.schema.json).

```json
{
  "schema": "arch-luna/1.0",
  "meta": { "name": "Luna Machiya", "code": "ALM-001", "scale": "1:100", "assumptions": ["…"] },
  "site": { "location": { "lat": 34.9985, "lon": 135.7588 }, "regulation": [{ "rule": "…", "source": "…", "confidence": "published" }], "drivers": [], "context": [] },
  "levels": [{
    "id": "L0", "elevation": 0, "height": 3.6, "outline": [[0,0],[7.2,0],[7.2,20],[0,20]], "voids": [],
    "walls":    [{ "id": "L0S", "a": [0,20], "b": [7.2,20], "t": 0.25, "type": "exterior", "material": "timber" }],
    "openings": [{ "id": "D01", "wall": "L0S", "type": "double", "at": 1.6, "w": 1.4, "h": 2.4 }],
    "rooms":    [{ "id": "R001", "name": "Café", "use": "cafe", "zone": "public", "finish": "concrete", "polygon": [] }],
    "furniture":[{ "id": "f01", "type": "bar-counter", "x": 5.2, "y": 13.0, "rot": 0 }],
    "stairs":   [{ "id": "ST1", "type": "spiral", "x": 1.6, "y": 10.2, "r": 1.1, "risers": 20, "to": "L1" }]
  }],
  "roofs": [{ "type": "gable", "rect": [0,11.6,7.2,20], "base": 9.9, "pitch": 25, "ridge": "x" }],
  "alternatives": [{ "id": "G1", "level": "L1", "room": "R101", "options": [{ "id": "A", "name": "Dining Hall", "furniture": [], "scores": {} }] }]
}
```

### Demo: Luna Machiya (ALM-001)

A 7.2 × 20 m building on a narrow lot:
- **Level 01**: café with a kitchen stack.
- **Level 02**: a flexible programme floor with three options: Dining Hall, Co-working Studio, or Gallery & Tea Salon.
- **Level 03**: the owner's residence, with two options for the rear suite.

A 4.0 × 3.6 m tsubo-niwa light well and an Ø 2.2 m spiral stair (20 risers at 180 mm) bring light and air into the deep plan. Twin 25° gables run parallel to the street.

The checker raises one real issue. The Dining Hall option puts about 72 people on Level 02 with only one stair, which triggers `EGRESS_EXITS`. The option's rationale explains how to resolve it. The geometry is scripted in [`compose.mjs`](factory/projects/luna-machiya/compose.mjs) as an example of generating a model programmatically.

---

## Quick start

Requirements: Node 18 or later. Python 3 or any static server for previewing.

```bash
git clone https://github.com/Kayariyan28/arch-luna.git
cd arch-luna
node scripts/archluna.mjs validate factory/projects/luna-machiya/project.json
node scripts/archluna.mjs build factory/projects/luna-machiya/project.json --out dist/arch-luna.html
python3 -m http.server 8765 --directory dist
# open http://localhost:8765/arch-luna.html
```

A prebuilt `dist/arch-luna.html` is included.

### CLI

| Command | Purpose |
|---|---|
| `validate <project.json> [--active G1=B]` | Schema essentials and architectural checks, with a report per option |
| `build <project.json> [--out f.html] [--style key] [--fragment]` | Compile the app (`--fragment` emits a body-only page for claude.ai artifacts) |
| `new <CODE> "<Name>"` | Scaffold a valid starter project |
| `styles` / `recipes` | List styles, and regenerate `STYLE-RECIPES.md` |
| `add-style <file.json>` | Add or replace styles |
| `ingest <feedback.jsonl> [--apply]` | Append feedback to the ledger, and with `--apply` write proposals into rules and tokens |
| `knowledge [topic]` | List or read the knowledge base |

`sh scripts/screenshots.sh` regenerates every image in `docs/images` with headless Chrome.

---

## Using it with agents and orchestrators

| Mechanism | How |
|---|---|
| **Skills** | `sh scripts/install-skills.sh` links `skills/*` into `~/.claude/skills`. They also load from `.claude/skills/` inside this repo. |
| **MCP** | Register `node orchestrator/mcp-server.mjs` (stdio, no dependencies). Tools: `archluna_skill`, `archluna_knowledge`, `archluna_new_project`, `archluna_validate`, `archluna_build`, `archluna_list_styles`, `archluna_add_style`, `archluna_ingest_feedback`. |
| **Function calling** | [`orchestrator/tools.json`](orchestrator/tools.json) holds JSON-Schema tool specs; execute them through the CLI. |
| **DAG** | [`orchestrator/pipeline.json`](orchestrator/pipeline.json) lists the 9 stages with dependencies, inputs, outputs and gates. Site research and programming run in parallel. |
| **Any agent** | [`AGENTS.md`](AGENTS.md) is the operating contract. |

MCP client config example:

```json
{ "mcpServers": { "arch-luna": { "command": "node", "args": ["/absolute/path/to/arch-luna/orchestrator/mcp-server.mjs"] } } }
```

---

## The learning loop

```mermaid
flowchart TB
  U[Viewer edits, comments, assistant notes, chat] --> S[(Shared store or JSONL export)]
  S --> I["archluna ingest"]
  I --> R{Kind of lesson}
  R -->|measurable| RU[rules.json + learned log]
  R -->|visual| TK[tokens.json style recipe]
  R -->|regional fact| KN[knowledge/*.md]
  R -->|procedural| SK[skills/*/SKILL.md]
  R -->|project-specific| PJ[project.json]
  RU & TK & KN & SK & PJ --> B[Rebuild + republish]
  B --> U
```

Example. A practice rule such as *"public corridors at least 1.5 m"* arrives with the proposal `{"rules.corridor.public": 1.5}`. Running `ingest --apply` updates `rules.json`, bumps its version, logs the before and after values with the reason, and every future model is checked against the new value. Visual notes without a machine proposal are queued for agent review. Life-safety thresholds can never be lowered below the code minimum through feedback.

---

## Repository structure

```
arch-luna/
├── AGENTS.md                     agent operating contract
├── skills/                       10 SKILL.md files
├── factory/
│   ├── knowledge/                8 standards documents
│   ├── design-system/            tokens.json · STYLE-RECIPES.md · DESIGN-SYSTEM.md · reference-analysis.md
│   ├── rules/rules.json          checker thresholds + learned history
│   ├── schemas/                  project + feedback JSON schemas
│   ├── feedback/ledger.jsonl     feedback ledger
│   └── projects/luna-machiya/    demo model + compose script
├── engine/
│   ├── template.html             shell, Carbon-style CSS
│   └── src/                      checks · core · geometry · furniture · renderer · plan · panels · main
├── scripts/                      archluna.mjs CLI · lib/core.mjs · screenshots.sh · install-skills.sh
├── orchestrator/                 mcp-server.mjs · tools.json · pipeline.json
├── docs/images/                  interface screenshots + style specimens
└── dist/arch-luna.html           prebuilt app
```

---

## Standards and sources

The knowledge base draws on common professional practice:
- **Drawing standards**: the US National CAD Standard (AIA layer guidelines, Uniform Drawing System), ISO 128 / 7519 / 4157 and ISO 19650 naming.
- **Space planning and clearances**: Neufert, the Metric Handbook, ICC A117.1 accessibility and IBC egress basics.
- **Sun position**: NOAA solar-position equations.

Demo site research cites the [UNESCO note on Kyoto landscape policy](https://whc.unesco.org/document/116517), [Kyoto City's Kyo-machiya pages](https://kyomachiya.city.kyoto.lg.jp/en/about/), [CTBUH](https://www.ctbuh.org/news/kyoto-may-relax-height-limits) and [Kyoto Journal](https://kyotojournal.org/kyoto-notebook/urban-renewal-in-kyoto/). Assumed values are flagged in the model.

> Arch Luna is a concept-design tool. Its checks are screening aids, not code compliance. Always verify with the local authority and a licensed professional.

---

## Roadmap

- DXF and IFC export of the parametric model
- Curved and non-orthogonal walls in the plan generator
- Automatic tracing of raster plans into walls and openings
- Multi-sheet PDF drawing sets
- More furniture types and per-region rule packs

---

## Author

Created by **Karan Chandra Dey** ([@Kayariyan28](https://github.com/Kayariyan28)).
