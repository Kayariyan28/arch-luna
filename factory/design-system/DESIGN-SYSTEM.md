# Arch Luna Design System

Two layers: **drawing styles** (how the building is drawn) and **interface chrome** (the software around it).
Machine-readable source of truth: [`tokens.json`](tokens.json). Human-readable recipes: [`STYLE-RECIPES.md`](STYLE-RECIPES.md) (generated). Provenance: [`reference-analysis.md`](reference-analysis.md).

**No reference images are required.** Every style is a complete written recipe: tokens for colour and line, a `recipe.view` preset (camera, cut, explode, section, layers), and rules for composition, entourage, type, board layout and do/don't. Applying the recipe to any model reproduces the look. Specimens rendered by the engine live in `docs/images/style-*.png`.

## 1. Drawing style tokens (per style)

| Token | Meaning |
|---|---|
| `bg`, `bg2` | Canvas colour, gradient end (sky) |
| `ground`, `groundPattern`, `groundInk` | Site plane colour and its pattern: `none · dots · stipple · speckle · grid` |
| `faceTop`, `faceA`, `faceB` | Three orientation tones (top, light side, dark side) |
| `edge`, `edgeCut`, `lw`, `lwCut` | Edge colours and pixel line weights (beyond vs cut) |
| `poche` | Fill of every cut face |
| `glass`, `glassOpacity` | Glazing tint |
| `floorMode` | `white · tile · material · dark · timber-lines` |
| `furniture`, `furnitureEdge` | Loose furniture fill / line |
| `people`, `peopleEdge`, `peopleAlt` | Silhouette fill (and outline-only variant) |
| `treeMode`, `tree`, `treeEdge` | `line · dots · solid` |
| `accent`, `accent2`, `circulation` | The single accent; channel-line colour |
| `label`, `labelFont` | Annotation colour; `ui · mono · display · serif` |
| `context`, `contextEdge` | Neighbour massing |
| `roof`, `roofLines` | Roof fill and seam/hatch lines |
| `zoneTint`, `zoneColors` | Programme tint strength + per-zone colour |
| `shadow`, `ambient`, `sun` | Lighting |
| flags | `preferExplode`, `zoneFlags`, `brickLines`, `keynotes`, `highlightStairs`, `signalStairs`, `highlightSelection`, `sky` |

## 2. Interface chrome

- Shell follows R17/R18: graphite panels, hairline dividers, IBM Plex Sans/Mono, metric tiles with light-weight numerals.
- Headlines follow R15/R16: Inter Tight, tight leading, all caps for sheet titles (`LOBBY — RECEPTION AREA` → `LEVEL 02 — DINING SPACE`).
- Pills (`01 floor`), round badges (`A`/`B` → option IDs), keyed legends.
- Light theme = monograph paper (R07); dark theme = console (R18). Both from `ui.light` / `ui.dark`.

## 3. Composition rules for a presentation board

1. Title block top-left: project name, subtitle (local script if relevant), leader to the building.
2. Main axo occupies 60–70% of the board; context bleeds off edges.
3. Level labels left-aligned on a vertical rhythm matching the exploded levels.
4. Legend bottom-left (keyed numbers or bilingual pairs); scale bar + north bottom-right.
5. Max one accent colour, used for: circulation, selection, highlights, option badges.

## 4. Recipe fields (per style, `styles.<key>.recipe`)

| Field | Content |
|---|---|
| `intent` | One sentence on what the drawing is for |
| `use` | When to choose it |
| `view` | Exact view preset: camera, cut, cutHeight, explode, section, layers |
| `composition` | Viewpoint, framing, where the title, labels and context go |
| `linework` | Edge colours and weights, and which edges are heavy |
| `fills` | Face tones, poché, glass, floors |
| `entourage` | People, trees, ground texture, context, paths |
| `type` | Fonts, weights, caps and tracking, legends |
| `board` | Sheet format and arrangement |
| `do` / `dont` | Guardrails that keep the look from drifting |

## 5. Adding a style (from an image or from words)

Use the `arch-design-system` skill. Fill every token and every recipe field, add a written row to `reference-analysis.md`, run `node scripts/archluna.mjs add-style <file.json>`, then `node scripts/archluna.mjs recipes`, then render a specimen. Never commit the source image: `.gitignore` blocks `factory/references/`. In the app, the left-rail button **Use this style's composition** and the Factory page's **Apply this composition** apply `recipe.view`.
