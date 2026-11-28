---
name: arch-design-system
description: Maintains the Arch Luna design system. It turns architectural reference boards (images or written descriptions of axonometrics, sections, plan sheets, dashboards) into complete written style recipes and tokens that reproduce the look with no image, adds them to the catalogue, and applies a style's composition to a project. Use when the user shares new reference images, describes a look in words, asks for a model to look like a reference, wants a new drawing style, or says the look is wrong.
---

# Design system

Sources of truth: `factory/design-system/tokens.json` (tokens + `recipe` per style), `STYLE-RECIPES.md` (generated, human-readable), `DESIGN-SYSTEM.md` (field meanings) and `reference-analysis.md` (written provenance R01–R19).

**The knowledge must stand on its own.** Reference images are never stored or needed. Everything a reference teaches goes into tokens plus a written recipe, so any user of these skills gets the same output from words alone.

## Analyse a new reference

For each board, fill one row of `reference-analysis.md` (`R20…`) with the drawing type, the graphic grammar, the style it maps to and the engine capability it needs. Then decide the tokens:

| Look at | Token |
|---|---|
| Background / sky gradient | `bg`, `bg2`, `sky` (`clouds` or `none`) |
| Site plane and its texture | `ground`, `groundPattern` (`none`, `dots`, `stipple`, `speckle`, `grid`, `contours`), `groundInk` |
| Faces lit top, left and right | `faceTop`, `faceA`, `faceB` (three tones, no gradients) |
| Linework | `edge`, `lw` (px), `edgeCut`, `lwCut` |
| Cut fill | `poche` (the strongest signal on the board) |
| Glass | `glass`, `glassOpacity` |
| Furniture | `furniture`, `furnitureEdge`, `floorMode` (`white`, `tile`, `material`, `dark`, `timber-lines`) |
| Entourage | `people` (+ `peopleEdge` for outline figures), `treeMode` (`line`, `dots`, `solid`), `tree`, `treeEdge` |
| The single accent | `accent`, `accent2`, `circulation` |
| Type | `label`, `labelFont` (`ui`, `mono`, `display`, `serif`) |
| Context | `context`, `contextEdge` |
| Roof | `roof`, `roofLines` |
| Special grammar | `zoneTint` + `zoneColors`, `brickLines`, `highlightStairs`, `signalStairs`, `highlightSelection`, `materials`, `shadow` |

Then write the **recipe** (all fields are required; see DESIGN-SYSTEM.md §4): `intent`, `use`, `view` {camera, cut, cutHeight, explode, section, layers}, `composition`, `linework`, `fills`, `entourage`, `type`, `board`, `do[]`, `dont[]`. Write it so someone who never saw the image could redraw it.

Write the style as `{ "<key>": { name, refs:["R20"], description, …tokens, recipe:{…} } }`. Then run:
1. `node scripts/archluna.mjs add-style <file.json>`
2. `node scripts/archluna.mjs recipes` (regenerates STYLE-RECIPES.md)
3. Rebuild, then `sh scripts/screenshots.sh --styles-only` to render the specimen `docs/images/style-<key>.png`
4. Add a written row to `reference-analysis.md`, then discard the image. Never commit it.

Users can also tune colours live in the artifact (Factory, then Style lab) and export the JSON. If a user only describes a look ("pencil-on-kraft, warm, one teal accent"), fill the same recipe from the description.

Interface direction lives under `ui` in tokens.json. It currently follows R19 (IBM Carbon Gray-100: 48 px header, filter-cell strip with a blue primary action, a 300-weight hero over a contour field, square metric tiles, a floating assistant). Change `engine/template.html` CSS variables together with `ui` so the two never drift.

## Apply

Set `project.view` to the style's `recipe.view` plus `style:<key>` (or press **Use this style's composition** in the app), or pass `--style <key>` to `build`. Test every new style on the demo project: axo, plan sheet and section must stay legible (cut faces must contrast with faces and paper).
