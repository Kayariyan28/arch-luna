# Style Recipes

_Generated from `tokens.json` by `node scripts/archluna.mjs recipes`. Do not edit by hand. Edit the tokens and regenerate._

Every Arch Luna drawing style is fully specified in words and numbers: colour tokens, line weights, a view preset, and rules for composition, entourage, type and layout. Any agent can reproduce a style **without seeing the reference it came from**. Specimen renders produced by the engine are in `docs/images/style-<key>.png`.

| Style | Use it for | View preset |
|---|---|---|
| [Supernova Wire](#supernova-wire) | Launch films, project pages, hero renders and night presentations. | `iso-sw` · cut +2.4 · explode 0 m |
| [Carbon Console](#carbon-console) | Default presentation, dashboards, client portals, night-mode reviews. | `iso-sw` · cut +2.2 · explode 0 m |
| [Blush Section](#blush-section) | Narrative presentation of mixed-use or residential sections. Competition boards. | `iso-sw` · cut off · explode 0 m · section x@2.6 |
| [Exploded Mono](#exploded-mono) | Restaurants, retail, multi-level programmes, wayfinding studies. | `iso-sw` · cut +2.4 · explode 4.5 m |
| [Gallery Zones](#gallery-zones) | Homes and galleries where the narrative is about zones, sequences and semi-open spaces. | `plano` · cut +1.8 · explode 0 m |
| [Material Render](#material-render) | Client approvals, planning submissions, façade material studies. | `iso-sw` · cut off · explode 0 m |
| [Noir Solid](#noir-solid) | Brick or masonry houses, courtyards, portfolio covers. | `iso-sw` · cut off · explode 0 m |
| [Blueprint Night](#blueprint-night) | Roof and structure explanations, renovations that lift the roof, competition night boards. | `iso-sw` · cut +2.4 · explode 4.5 m |
| [Monograph](#monograph) | Portfolios, publications, plan-led explanations. | `iso-sw` · cut off · explode 0 m |
| [Structural Line](#structural-line) | Pavilions, A-frames, timber and steel structures, wind or viewing towers. | `iso-sw` · cut +2.6 · explode 0 m |
| [Trace Overlay](#trace-overlay) | Work-in-progress reviews, structure and stair studies, studio crits. | `iso-sw` · cut off · explode 0 m · section x@2.6 |
| [Mass Noir](#mass-noir) | Campus and masterplan diagrams, civic buildings in context. | `iso-sw` · cut +3 · explode 0 m |
| [Blue Accent](#blue-accent) | Explaining an intervention (a curtain, a bed niche, a joinery piece) in a small flat. | `plano` · cut +2 · explode 0 m |
| [Signal Iso](#signal-iso) | Lobbies, reception areas, signage and branded interiors. | `iso-se` · cut +3 · explode 0 m |

## Supernova Wire
<a id="supernova-wire"></a>

**Key** `supernova-wire` · **Specimen** `docs/images/style-supernova-wire.png`

> A product-launch wireframe: the building as a precise white line object on a dark stage, with the one yellow signal on every cut.

- **Use it for.** Launch films, project pages, hero renders and night presentations.
- **Composition.** Large object filling 60–75% of the frame on a near-black ground with faint topographic contours. Short serif-italic verbs ('Tracing', 'Slicing') on thin white leader lines with tick ends name what is happening. A dotted rectangle frames the working area. The title sits top-left in a light grotesk with one Supernova word.
- **Linework.** Every edge in white hairline (0.9 px), dense: floor tiles, roof seams, furniture parts. Cut edges in Supernova at 1.8 px.
- **Fills.** Faces nearly the ground colour (#121314 / #101112 / #0C0D0E) so the lines carry the form. Cut faces solid Supernova #F0F757. Glass a faint 10% grey-blue.
- **Entourage.** White silhouettes. White line-drawn trees. Neighbours as dark masses with grey edges. Circulation as a dotted Supernova path.
- **Type.** Grotesk (Space Grotesk or Inter) light for titles, mono caps in square brackets for labels ([ ABOUT ARCH LUNA ]), serif italic (IBM Plex Serif) for annotation verbs.
- **Board layout.** Dark stage, a grey #2A2B2E info card with a bracketed mono label, nav and menu as a white list beside a black panel, and services as a 2×2 card grid with one black active card and arrow glyphs.
- **Do.** Yellow only on cut faces, paths and one word; Keep labels on leader lines; Let the wireframe density show.
- **Don't.** No glow or bloom; No second accent colour; No filled bright faces.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#0E0F10` / `#0E0F10` |
| Ground + pattern | ground / groundPattern / groundInk | `#0E0F10` / `contours` / `#24262A` |
| Faces top / light / dark | faceTop / faceA / faceB | `#121314` / `#101112` / `#0C0D0E` |
| Edges beyond / cut | edge / edgeCut | `#E6E8EB` / `#F0F757` |
| Line weight px (beyond / cut) | lw / lwCut | `0.9` / `1.8` |
| Poché | poche | `#F0F757` |
| Glass (opacity) | glass / glassOpacity | `#AEB6C0` / `0.1` |
| Furniture fill / line | furniture / furnitureEdge | `#131416` / `#AEB2B8` |
| Floors | floorMode | `tile` |
| People | people | `#F4F4F4` |
| Trees | treeMode / tree / treeEdge | `line` / `#0E0F10` / `#C9CCD1` |
| Accent / circulation | accent / accent2 / circulation | `#F0F757` / `#F0F757` / `#F0F757` |
| Labels | label / labelFont | `#F4F4F4` / `ui` |
| Context | context / contextEdge | `#0E0F10` / `#34373C` |
| Roof (lines) | roof / roofLines | `#121314` / `true` |

View preset (`project.view`):

```json
{"style":"supernova-wire","camera":"iso-sw","cut":true,"cutHeight":2.4,"explode":0,"section":{"on":false},"layers":{"circulation":true,"labels":false,"flags":false,"annotations":false,"people":true,"trees":true,"context":true}}
```

## Carbon Console
<a id="carbon-console"></a>

**Key** `carbon-console` · **Specimen** `docs/images/style-carbon-console.png`

> Product-grade console look: the building as a data object on a dark operations screen.

- **Use it for.** Default presentation, dashboards, client portals, night-mode reviews.
- **Composition.** Isometric from the south-west. The model sits lower-right of centre. Top-left holds a 300-weight place-name headline over grey coordinates. The bottom edge carries a row of square metric tiles.
- **Linework.** Hairline grey edges (0.8 px) on every face edge. Cut tops are near-white at 1.7 px. Furniture lines are a dimmer grey at 0.5 px.
- **Fills.** Graphite faces in three close tones (#262626, #202020, #1A1A1A). Pale grey poché. Glazing is translucent Carbon blue at 20%. Floors stay the same graphite.
- **Entourage.** White silhouettes. Dot-cloud trees in mid grey. Neighbours as dark masses with faint edges. The ground is a topographic contour field. Circulation is a dotted purple path.
- **Type.** IBM Plex Sans 300 for the headline, Plex Sans 400 for labels, Plex Mono for flags and level datums.
- **Board layout.** 48 px header with tabs and search, a strip of filter cells ending in a blue primary action, a left control rail, a right inspector, and a floating assistant panel.
- **Do.** Keep exactly one chromatic accent family (blue for interaction, purple for paths); Use square corners and 1 px dividers; Put numbers in light-weight type.
- **Don't.** No drop shadows on drawing elements; No gradients on faces; No colour other than blue or purple in the model.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#161616` / `#161616` |
| Ground + pattern | ground / groundPattern / groundInk | `#161616` / `contours` / `#3D3D3D` |
| Faces top / light / dark | faceTop / faceA / faceB | `#262626` / `#202020` / `#1A1A1A` |
| Edges beyond / cut | edge / edgeCut | `#A8A8A8` / `#F4F4F4` |
| Line weight px (beyond / cut) | lw / lwCut | `0.8` / `1.7` |
| Poché | poche | `#C6C6C6` |
| Glass (opacity) | glass / glassOpacity | `#4589FF` / `0.2` |
| Furniture fill / line | furniture / furnitureEdge | `#2A2A2A` / `#8D8D8D` |
| Floors | floorMode | `dark` |
| People | people | `#F4F4F4` |
| Trees | treeMode / tree / treeEdge | `dots` / `#A8A8A8` / `#6F6F6F` |
| Accent / circulation | accent / accent2 / circulation | `#4589FF` / `#A56EFF` / `#A56EFF` |
| Labels | label / labelFont | `#F4F4F4` / `ui` |
| Context | context / contextEdge | `#161616` / `#4D4D4D` |
| Roof (lines) | roof / roofLines | `#262626` / `true` |

View preset (`project.view`):

```json
{"style":"carbon-console","camera":"iso-sw","cut":true,"cutHeight":2.2,"explode":0,"section":{"on":false},"layers":{"circulation":true,"flags":true,"annotations":true,"people":true,"trees":true,"context":true}}
```

## Blush Section
<a id="blush-section"></a>

**Key** `blush-section` · **Specimen** `docs/images/style-blush-section.png`

> A warm, nostalgic sectional cutaway that reads the life inside a building.

- **Use it for.** Narrative presentation of mixed-use or residential sections. Competition boards.
- **Composition.** Long-axis vertical section cut toward the viewer, with the street and footpath in the foreground. A pale blush sky with soft cloud shapes and two small birds. The project title sits top-centre-left with a thin leader dropping to the roof.
- **Linework.** Warm grey-brown hairlines (1 px). Cut outlines are darker brown at 2.2 px.
- **Fills.** Pure white masses with very light warm greys for the side faces. Every cut face (walls, slabs, stair) is a dusty rose poché (#D6A398), the strongest colour on the board.
- **Entourage.** People are flat rose silhouettes, about 6 on the board, doing things (sitting at tables, walking, cycling, walking a dog). Trees are white canopies with grey outlines. The ground is a fine dot stipple. Cars and context are outline-only white masses.
- **Type.** Clean geometric sans for the title, set in caps with generous tracking. The subtitle can be in a local script. A small studio wordmark sits bottom-left.
- **Board layout.** Square-ish board. The sky fills the top 40% and the ground plane the lower 60%. The building runs diagonally from mid-left to the right edge, with the neighbour bleeding off the right.
- **Do.** Cut through stairs and double heights; Show furniture in use; Keep people the same rose as the poché.
- **Don't.** No black fills; No more than one accent hue; Don't show the roof over the cut.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#E8D2CF` / `#F1E3E1` |
| Ground + pattern | ground / groundPattern / groundInk | `#E6E3E0` / `dots` / `#B7B1AD` |
| Faces top / light / dark | faceTop / faceA / faceB | `#FFFFFF` / `#F3F0EE` / `#E4E0DD` |
| Edges beyond / cut | edge / edgeCut | `#7D7573` / `#5A4A47` |
| Line weight px (beyond / cut) | lw / lwCut | `1` / `2.2` |
| Poché | poche | `#D6A398` |
| Glass (opacity) | glass / glassOpacity | `#E9EEF0` / `0.45` |
| Furniture fill / line | furniture / furnitureEdge | `#FFFFFF` / `#8F8784` |
| Floors | floorMode | `white` |
| People | people | `#D29A8D` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#A8A09D` |
| Accent / circulation | accent / circulation | `#C76C5D` / `#C76C5D` |
| Labels | label / labelFont | `#3A302E` / `ui` |
| Context | context / contextEdge | `#F7F4F2` / `#CFC8C5` |
| Roof (lines) | roof / roofLines | `#F6F3F1` / `true` |
| Grammar flags | sky | on |

View preset (`project.view`):

```json
{"style":"blush-section","camera":"iso-sw","cut":false,"explode":0,"section":{"on":true,"axis":"x","pos":2.6},"layers":{"context":true,"trees":true,"people":true,"roof":false,"flags":false}}
```

## Exploded Mono
<a id="exploded-mono"></a>

**Key** `exploded-mono` · **Specimen** `docs/images/style-exploded-mono.png`

> An analytical exploded axonometric: levels pulled apart, each with its plan and the circulation threaded through.

- **Use it for.** Restaurants, retail, multi-level programmes, wayfinding studies.
- **Composition.** Portrait board. The levels stack vertically, 4–5 m apart, with dotted vertical projection lines at the slab corners. Each level label sits to the left: 'LEVEL 02  +3.600' over a lighter use name.
- **Linework.** Near-black hairlines (0.9 px). Cut walls are solid black with black outlines (1.6 px). Projection lines are dotted.
- **Fills.** Greyscale only: faces #F7F7F7 / #DCDCDC / #BDBDBD. Solid black poché. Floors show a light tile grid.
- **Entourage.** Small black silhouettes in motion. No trees and no context.
- **Type.** Bilingual keyed legend (number, local name, English name) in a small sans. Level labels in caps.
- **Board layout.** Exploded stack on the centre-left, legend blocks aligned to each level on the left, and a red legend entry for 'Channel line'.
- **Do.** Red dotted channel line from the entrance through every level; Number the rooms and key them in the legend.
- **Don't.** No colour except the red channel line; No shadows.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#F2F2F2` / `none` / `#CCCCCC` |
| Faces top / light / dark | faceTop / faceA / faceB | `#F7F7F7` / `#DCDCDC` / `#BDBDBD` |
| Edges beyond / cut | edge / edgeCut | `#3C3C3C` / `#000000` |
| Line weight px (beyond / cut) | lw / lwCut | `0.9` / `1.6` |
| Poché | poche | `#111111` |
| Glass (opacity) | glass / glassOpacity | `#D9DDE0` / `0.35` |
| Furniture fill / line | furniture / furnitureEdge | `#EDEDED` / `#4A4A4A` |
| Floors | floorMode | `tile` |
| People | people | `#111111` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#555555` |
| Accent / circulation | accent / circulation | `#C0281E` / `#C0281E` |
| Labels | label / labelFont | `#111111` / `ui` |
| Context | context / contextEdge | `#FFFFFF` / `#BBBBBB` |
| Roof (lines) | roof / roofLines | `#EFEFEF` / `true` |
| Grammar flags | preferExplode | on |

View preset (`project.view`):

```json
{"style":"exploded-mono","camera":"iso-sw","cut":true,"cutHeight":2.4,"explode":4.5,"section":{"on":false},"layers":{"circulation":true,"labels":true,"flags":false,"context":false,"trees":false}}
```

## Gallery Zones
<a id="gallery-zones"></a>

**Key** `gallery-zones` · **Specimen** `docs/images/style-gallery-zones.png`

> A programme diagram that explains zones and spatial experiences.

- **Use it for.** Homes and galleries where the narrative is about zones, sequences and semi-open spaces.
- **Composition.** Long planometric cutaway on a diagonal with low walls. Flags on poles name the zones (PRIVATE, FUNCTIONAL, GATHERING ZONE). Room names lie flat on the floor along the iso axes. Three or four framed vignette boxes connect to their anchors by thin ochre leaders.
- **Linework.** Black lines at 1 px. Walls cut low and solid black.
- **Fills.** White everywhere except one sage-green translucent tint (#B9CFB2) on semi-open or outdoor spaces.
- **Entourage.** Black silhouettes performing activities (reading, playing piano, watching). A few outline trees in courts.
- **Type.** Small bold caption headings with regular body text. Leader lines in ochre (#C9A227) with small square icons.
- **Board layout.** Square board, model in the middle, vignettes in the corners.
- **Do.** Tint only the outdoor and semi-open zones; Name zones with flags.
- **Don't.** No tinting of private rooms; No more than four callouts.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#FFFFFF` / `none` / `#DDDDDD` |
| Faces top / light / dark | faceTop / faceA / faceB | `#FFFFFF` / `#F2F2F2` / `#E3E3E3` |
| Edges beyond / cut | edge / edgeCut | `#222222` / `#000000` |
| Line weight px (beyond / cut) | lw / lwCut | `1` / `1.8` |
| Poché | poche | `#141414` |
| Glass (opacity) | glass / glassOpacity | `#C9DCC6` / `0.5` |
| Furniture fill / line | furniture / furnitureEdge | `#FFFFFF` / `#333333` |
| Floors | floorMode | `white` |
| People | people | `#141414` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#444444` |
| Accent / circulation | accent / circulation | `#C9A227` / `#C9A227` |
| Labels | label / labelFont | `#141414` / `ui` |
| Context | context / contextEdge | `#FFFFFF` / `#CCCCCC` |
| Roof (lines) | roof / roofLines | `#FFFFFF` / `false` |
| Grammar flags | zoneTint, zoneFlags | on |

View preset (`project.view`):

```json
{"style":"gallery-zones","camera":"plano","cut":true,"cutHeight":1.8,"explode":0,"section":{"on":false},"layers":{"flags":true,"labels":true,"rooms":true,"annotations":true,"circulation":false}}
```

## Material Render
<a id="material-render"></a>

**Key** `material-render` · **Specimen** `docs/images/style-material-render.png`

> A realistic-lite massing that communicates materials and light.

- **Use it for.** Client approvals, planning submissions, façade material studies.
- **Composition.** Single object isometric on white with no context except the footpath, kerb and a street tree. A soft sun shadow falls to the lower right.
- **Linework.** Very light (0.6 px), only enough to separate planes.
- **Fills.** Material colours: board-marked concrete #BEBCB7, brick #B5654A, black steel frames, timber, green planting, dark glazing.
- **Entourage.** One or two people in muted colour, small trees with green canopies, climbing plants on frames.
- **Type.** None on the image; captions go outside the render.
- **Board layout.** Centred object with generous white margins.
- **Do.** Turn on shadows; Show the pergola and frame elements as thin black solids.
- **Don't.** No poché; No labels on the render.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#E9E7E3` / `none` / `#CFCCC6` |
| Faces top / light / dark | faceTop / faceA / faceB | `#D9D7D2` / `#C7C5C0` / `#AFADA8` |
| Edges beyond / cut | edge / edgeCut | `#7B7975` / `#4B4946` |
| Line weight px (beyond / cut) | lw / lwCut | `0.6` / `1` |
| Poché | poche | `#8E8B86` |
| Glass (opacity) | glass / glassOpacity | `#2E3A40` / `0.7` |
| Furniture fill / line | furniture / furnitureEdge | `#E9E6E1` / `#6E6B67` |
| Floors | floorMode | `material` |
| People | people | `#2F5C6B` |
| Trees | treeMode / tree / treeEdge | `solid` / `#7E9C5C` / `#4E6638` |
| Accent / circulation | accent / circulation | `#B5654A` / `#B5654A` |
| Labels | label / labelFont | `#222222` / `ui` |
| Context | context / contextEdge | `#F2F1EE` / `#D2D0CC` |
| Roof (lines) | roof / roofLines | `#D3D1CC` / `false` |
| Grammar flags | materials, shadow | on |

View preset (`project.view`):

```json
{"style":"material-render","camera":"iso-sw","cut":false,"explode":0,"section":{"on":false},"layers":{"roof":true,"context":false,"trees":true,"people":true,"flags":false,"annotations":false}}
```

## Noir Solid
<a id="noir-solid"></a>

**Key** `noir-solid` · **Specimen** `docs/images/style-noir-solid.png`

> A moody object study with dark masses and white linework.

- **Use it for.** Brick or masonry houses, courtyards, portfolio covers.
- **Composition.** Square board on pale grey. A charcoal building on a charcoal ground plate that floats on the grey. A terrace with furniture and a couple of figures.
- **Linework.** White hairlines including brick coursing every 0.3 m on exterior walls.
- **Fills.** Charcoal #2E2E2E / #262626 / #1D1D1D faces with near-black poché.
- **Entourage.** White figures (adults, children playing ball). White line trees at the edges.
- **Type.** Minimal: a round logo bottom-right and an avatar dot bottom-left.
- **Board layout.** Diamond-shaped ground plate centred on the board.
- **Do.** Keep brick lines; Light the scene with no shadows.
- **Don't.** No colour at all.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#D9D9D9` / `#DEDEDE` |
| Ground + pattern | ground / groundPattern / groundInk | `#2B2B2B` / `grid` / `#3A3A3A` |
| Faces top / light / dark | faceTop / faceA / faceB | `#2E2E2E` / `#262626` / `#1D1D1D` |
| Edges beyond / cut | edge / edgeCut | `#CFCFCF` / `#FFFFFF` |
| Line weight px (beyond / cut) | lw / lwCut | `0.8` / `1.4` |
| Poché | poche | `#0D0D0D` |
| Glass (opacity) | glass / glassOpacity | `#3C3C3C` / `0.6` |
| Furniture fill / line | furniture / furnitureEdge | `#2A2A2A` / `#E6E6E6` |
| Floors | floorMode | `dark` |
| People | people | `#FFFFFF` |
| Trees | treeMode / tree / treeEdge | `line` / `#2B2B2B` / `#F2F2F2` |
| Accent / circulation | accent / circulation | `#FFFFFF` / `#FFFFFF` |
| Labels | label / labelFont | `#111111` / `ui` |
| Context | context / contextEdge | `#CFCFCF` / `#B5B5B5` |
| Roof (lines) | roof / roofLines | `#2A2A2A` / `false` |
| Grammar flags | brickLines | on |

View preset (`project.view`):

```json
{"style":"noir-solid","camera":"iso-sw","cut":false,"explode":0,"section":{"on":false},"layers":{"roof":true,"context":false,"trees":true,"people":true,"flags":false,"annotations":false}}
```

## Blueprint Night
<a id="blueprint-night"></a>

**Key** `blueprint-night` · **Specimen** `docs/images/style-blueprint-night.png`

> A technical night drawing with white hairlines on black and an exploded roof.

- **Use it for.** Roof and structure explanations, renovations that lift the roof, competition night boards.
- **Composition.** The building is exploded vertically with the hipped or gabled roof floating highest. Dashed projection lines run down from the roof and slab corners. Neighbouring houses appear as white line massing and the street as single lines.
- **Linework.** White and light grey hairlines at 0.7 px, cut at 1.6 px.
- **Fills.** Faces are black (#0C0C0C). Poché is white.
- **Entourage.** Small white figures. Trees are clouds of white dots on thin stems.
- **Type.** Mono, sparse.
- **Board layout.** Full-bleed black with the model at the centre.
- **Do.** Explode the roof; Use dotted trees.
- **Don't.** No grey fills; No accents.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#050505` / `#0A0A0A` |
| Ground + pattern | ground / groundPattern / groundInk | `#050505` / `none` / `#333333` |
| Faces top / light / dark | faceTop / faceA / faceB | `#0C0C0C` / `#0A0A0A` / `#080808` |
| Edges beyond / cut | edge / edgeCut | `#D8D8D8` / `#FFFFFF` |
| Line weight px (beyond / cut) | lw / lwCut | `0.7` / `1.6` |
| Poché | poche | `#FFFFFF` |
| Glass (opacity) | glass / glassOpacity | `#1A1A1A` / `0.4` |
| Furniture fill / line | furniture / furnitureEdge | `#0E0E0E` / `#CFCFCF` |
| Floors | floorMode | `dark` |
| People | people | `#FFFFFF` |
| Trees | treeMode / tree / treeEdge | `dots` / `#FFFFFF` / `#BBBBBB` |
| Accent / circulation | accent / circulation | `#FFFFFF` / `#FFFFFF` |
| Labels | label / labelFont | `#FFFFFF` / `mono` |
| Context | context / contextEdge | `#050505` / `#8A8A8A` |
| Roof (lines) | roof / roofLines | `#0B0B0B` / `true` |
| Grammar flags | preferExplode | on |

View preset (`project.view`):

```json
{"style":"blueprint-night","camera":"iso-sw","cut":true,"cutHeight":2.4,"explode":4.5,"section":{"on":false},"layers":{"roof":true,"context":true,"trees":true,"people":true,"flags":false}}
```

## Monograph
<a id="monograph"></a>

**Key** `monograph` · **Specimen** `docs/images/style-monograph.png`

> Book-page restraint: drawings as they'd be printed in an architecture monograph.

- **Use it for.** Portfolios, publications, plan-led explanations.
- **Composition.** Plan sheet and roof plan on the left page, a single model view on a black right page. Large white margins. Dashed diagonal sightlines across plan rooms.
- **Linework.** Black hairlines (0.8 px). Roof planes hatched with parallel lines following the slope.
- **Fills.** White, with black poché.
- **Entourage.** None.
- **Type.** Helvetica-like grotesk at a single size: 'House  No. 4  Studio' header and a caption with place, years, status and area.
- **Board layout.** Two-page spread.
- **Do.** Hatch roof planes; Use few words.
- **Don't.** No colour; No people.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#F7F7F5` / `#F7F7F5` |
| Ground + pattern | ground / groundPattern / groundInk | `#F7F7F5` / `none` / `#DDDDDD` |
| Faces top / light / dark | faceTop / faceA / faceB | `#FFFFFF` / `#FFFFFF` / `#F3F3F3` |
| Edges beyond / cut | edge / edgeCut | `#111111` / `#000000` |
| Line weight px (beyond / cut) | lw / lwCut | `0.8` / `1.6` |
| Poché | poche | `#1A1A1A` |
| Glass (opacity) | glass / glassOpacity | `#FFFFFF` / `0.2` |
| Furniture fill / line | furniture / furnitureEdge | `#FFFFFF` / `#222222` |
| Floors | floorMode | `white` |
| People | people | `#111111` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#333333` |
| Accent / circulation | accent / circulation | `#111111` / `#111111` |
| Labels | label / labelFont | `#111111` / `display` |
| Context | context / contextEdge | `#FFFFFF` / `#BBBBBB` |
| Roof (lines) | roof / roofLines | `#FFFFFF` / `true` |

View preset (`project.view`):

```json
{"style":"monograph","camera":"iso-sw","cut":false,"explode":0,"section":{"on":false},"layers":{"roof":true,"context":false,"people":false,"trees":false,"flags":false,"annotations":false}}
```

## Structural Line
<a id="structural-line"></a>

**Key** `structural-line` · **Specimen** `docs/images/style-structural-line.png`

> An engineering axonometric that explains how a thing is built.

- **Use it for.** Pavilions, A-frames, timber and steel structures, wind or viewing towers.
- **Composition.** Single object, structure exposed: joists, trusses and frames drawn individually. The deck has a speckle texture. A numbered keynote list in caps sits top-right and a 0–1–2–5 m scale bar bottom-right.
- **Linework.** Fine black lines (0.7 px), cut at 1.4 px.
- **Fills.** White and very pale greys (#F4F4F4, #E6E6E6).
- **Entourage.** Outline-only people (white fill, black edge).
- **Type.** Monospaced caps keynotes, numbers in the drawing.
- **Board layout.** Portrait A3 sheet with a title at the bottom ('Tower Section. Scale 1:50') and a firm wordmark.
- **Do.** Number every component; Draw the ground with dashed strata.
- **Don't.** No fills darker than 10% grey.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#FFFFFF` / `speckle` / `#9A9A9A` |
| Faces top / light / dark | faceTop / faceA / faceB | `#FFFFFF` / `#F4F4F4` / `#E6E6E6` |
| Edges beyond / cut | edge / edgeCut | `#1C1C1C` / `#000000` |
| Line weight px (beyond / cut) | lw / lwCut | `0.7` / `1.4` |
| Poché | poche | `#2A2A2A` |
| Glass (opacity) | glass / glassOpacity | `#F2F2F2` / `0.25` |
| Furniture fill / line | furniture / furnitureEdge | `#FFFFFF` / `#2A2A2A` |
| Floors | floorMode | `timber-lines` |
| People | people / peopleEdge | `#FFFFFF` / `#222222` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#333333` |
| Accent / circulation | accent / circulation | `#111111` / `#666666` |
| Labels | label / labelFont | `#111111` / `mono` |
| Context | context / contextEdge | `#FFFFFF` / `#CCCCCC` |
| Roof (lines) | roof / roofLines | `#FFFFFF` / `true` |
| Grammar flags | keynotes | on |

View preset (`project.view`):

```json
{"style":"structural-line","camera":"iso-sw","cut":true,"cutHeight":2.6,"explode":0,"section":{"on":false},"layers":{"annotations":true,"people":true,"trees":false,"context":false,"flags":false}}
```

## Trace Overlay
<a id="trace-overlay"></a>

**Key** `trace-overlay` · **Specimen** `docs/images/style-trace-overlay.png`

> A design-development sheet: trace paper over a line axo, with highlights and hand notes.

- **Use it for.** Work-in-progress reviews, structure and stair studies, studio crits.
- **Composition.** Large axo with a translucent yellow wash over the masses. The stair or key element is in saturated orange. A small inset section sits in a dashed box top-right, and the title is 'AXO E 1:50'.
- **Linework.** Dark sepia lines (0.8 px).
- **Fills.** Butter-yellow tones (#F7EBC4 → #E7D298). Orange accent (#E8862A) on stairs.
- **Entourage.** Black silhouette figures reaching and climbing.
- **Type.** Mono labels plus handwritten-style notes.
- **Board layout.** Portrait sheet with paragraphs of explanatory text top-right.
- **Do.** Highlight one element in orange.
- **Don't.** No pure white backgrounds.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FBF6E8` / `#FBF6E8` |
| Ground + pattern | ground / groundPattern / groundInk | `#F3E6BE` / `none` / `#D9C68E` |
| Faces top / light / dark | faceTop / faceA / faceB | `#F7EBC4` / `#F1E0AE` / `#E7D298` |
| Edges beyond / cut | edge / edgeCut | `#4A4436` / `#2B261C` |
| Line weight px (beyond / cut) | lw / lwCut | `0.8` / `1.5` |
| Poché | poche | `#C8B27A` |
| Glass (opacity) | glass / glassOpacity | `#FFFFFF` / `0.3` |
| Furniture fill / line | furniture / furnitureEdge | `#FFF8E2` / `#5A5240` |
| Floors | floorMode | `white` |
| People | people | `#141414` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFF8E2` / `#6A604A` |
| Accent / circulation | accent / circulation | `#E8862A` / `#E8862A` |
| Labels | label / labelFont | `#2B261C` / `mono` |
| Context | context / contextEdge | `#FBF6E8` / `#C9B98F` |
| Roof (lines) | roof / roofLines | `#F7EBC4` / `true` |
| Grammar flags | highlightStairs | on |

View preset (`project.view`):

```json
{"style":"trace-overlay","camera":"iso-sw","cut":false,"explode":0,"section":{"on":true,"axis":"x","pos":2.6},"layers":{"annotations":true,"people":true,"flags":false,"context":false}}
```

## Mass Noir
<a id="mass-noir"></a>

**Key** `mass-noir` · **Specimen** `docs/images/style-mass-noir.png`

> Urban figure-ground: black building masses in a busy stippled public realm.

- **Use it for.** Campus and masterplan diagrams, civic buildings in context.
- **Composition.** High iso over a whole site. Black masses with white structure lines and rooms cut open. A stippled ground, paths, lawns and water. Crowds of figures (black and white). Numbered rooms keyed in an italic serif legend bottom-left. A stepped scale bar and north disc bottom-right.
- **Linework.** White lines on black masses, black lines on white ground.
- **Fills.** Black masses (#141414), white poché, white ground with a grey stipple.
- **Entourage.** Many people (both polarities) and line trees.
- **Type.** Italic serif legend title, roman body.
- **Board layout.** Landscape A3.
- **Do.** Populate generously; Use a stepped scale bar.
- **Don't.** No colour.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#FFFFFF` / `stipple` / `#7A7A7A` |
| Faces top / light / dark | faceTop / faceA / faceB | `#141414` / `#0E0E0E` / `#060606` |
| Edges beyond / cut | edge / edgeCut | `#F0F0F0` / `#FFFFFF` |
| Line weight px (beyond / cut) | lw / lwCut | `0.6` / `1.2` |
| Poché | poche | `#FFFFFF` |
| Glass (opacity) | glass / glassOpacity | `#2A2A2A` / `0.6` |
| Furniture fill / line | furniture / furnitureEdge | `#1A1A1A` / `#EDEDED` |
| Floors | floorMode | `dark` |
| People | people | `#FFFFFF` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#222222` |
| Accent / circulation | accent / circulation | `#111111` / `#FFFFFF` |
| Labels | label / labelFont | `#111111` / `serif` |
| Context | context / contextEdge | `#FFFFFF` / `#555555` |
| Roof (lines) | roof / roofLines | `#121212` / `true` |

View preset (`project.view`):

```json
{"style":"mass-noir","camera":"iso-sw","cut":true,"cutHeight":3,"explode":0,"section":{"on":false},"layers":{"context":true,"people":true,"trees":true,"flags":false,"annotations":true}}
```

## Blue Accent
<a id="blue-accent"></a>

**Key** `blue-accent` · **Specimen** `docs/images/style-blue-accent.png`

> Interior storytelling where one element is the protagonist.

- **Use it for.** Explaining an intervention (a curtain, a bed niche, a joinery piece) in a small flat.
- **Composition.** Planometric interior with grey hairlines and white planes. The selected element is drawn in electric blue (#1F4BFF). A blue heading such as 'Resting' sits bottom-left with a short paragraph.
- **Linework.** Grey hairlines (0.8 px).
- **Fills.** White, with very light grey poché.
- **Entourage.** None.
- **Type.** Grotesk heading in the accent blue, small grey body.
- **Board layout.** Portrait card.
- **Do.** Select one element to highlight; Write one sentence about why.
- **Don't.** Never highlight two things.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#FFFFFF` / `#FFFFFF` |
| Ground + pattern | ground / groundPattern / groundInk | `#FFFFFF` / `none` / `#E6E6E6` |
| Faces top / light / dark | faceTop / faceA / faceB | `#FFFFFF` / `#FFFFFF` / `#F5F5F5` |
| Edges beyond / cut | edge / edgeCut | `#8C8C8C` / `#5C5C5C` |
| Line weight px (beyond / cut) | lw / lwCut | `0.8` / `1.2` |
| Poché | poche | `#E9E9E9` |
| Glass (opacity) | glass / glassOpacity | `#FFFFFF` / `0.2` |
| Furniture fill / line | furniture / furnitureEdge | `#FFFFFF` / `#8C8C8C` |
| Floors | floorMode | `white` |
| People | people | `#BDBDBD` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#9A9A9A` |
| Accent / circulation | accent / circulation | `#1F4BFF` / `#1F4BFF` |
| Labels | label / labelFont | `#1F4BFF` / `display` |
| Context | context / contextEdge | `#FFFFFF` / `#DDDDDD` |
| Roof (lines) | roof / roofLines | `#FFFFFF` / `false` |
| Grammar flags | highlightSelection | on |

View preset (`project.view`):

```json
{"style":"blue-accent","camera":"plano","cut":true,"cutHeight":2,"explode":0,"section":{"on":false},"layers":{"people":false,"trees":false,"context":false,"flags":false,"annotations":false}}
```

## Signal Iso
<a id="signal-iso"></a>

**Key** `signal-iso` · **Specimen** `docs/images/style-signal-iso.png`

> Wayfinding and brand isometric: bold volumes and signal colours.

- **Use it for.** Lobbies, reception areas, signage and branded interiors.
- **Composition.** Close-up iso crops of single spaces (reception desk, stair, entrance) at a large scale. Floors are white, volumes black or graphite. Stairs or plinths are in signal yellow (#FFD400) or orange (#FF4D00). Circular A/B badges sit in the corners.
- **Linework.** Black outlines (1.2 px) on all edges, as in a vector illustration.
- **Fills.** Black #0A0A0A, graphite #3A3A3A and #1E1E1E, white floors.
- **Entourage.** None.
- **Type.** Huge grotesk headline ('LOBBY — RECEPTION AREA'), pill tags ('01 floor'), round letter badges.
- **Board layout.** Editorial grid of crops with captions.
- **Do.** Colour the stairs as signals; Crop tight.
- **Don't.** No people; No texture.

| Role | Token | Value |
|---|---|---|
| Background / sky | bg / bg2 | `#F5F5F5` / `#F5F5F5` |
| Ground + pattern | ground / groundPattern / groundInk | `#F5F5F5` / `none` / `#DDDDDD` |
| Faces top / light / dark | faceTop / faceA / faceB | `#F7F7F7` / `#3A3A3A` / `#1E1E1E` |
| Edges beyond / cut | edge / edgeCut | `#000000` / `#000000` |
| Line weight px (beyond / cut) | lw / lwCut | `1.2` / `2` |
| Poché | poche | `#0A0A0A` |
| Glass (opacity) | glass / glassOpacity | `#4A4A4A` / `0.55` |
| Furniture fill / line | furniture / furnitureEdge | `#151515` / `#000000` |
| Floors | floorMode | `white` |
| People | people | `#0A0A0A` |
| Trees | treeMode / tree / treeEdge | `line` / `#FFFFFF` / `#111111` |
| Accent / circulation | accent / accent2 / circulation | `#FFD400` / `#FF4D00` / `#FF4D00` |
| Labels | label / labelFont | `#0A0A0A` / `display` |
| Context | context / contextEdge | `#FFFFFF` / `#BBBBBB` |
| Roof (lines) | roof / roofLines | `#1E1E1E` / `false` |
| Grammar flags | signalStairs | on |

View preset (`project.view`):

```json
{"style":"signal-iso","camera":"iso-se","cut":true,"cutHeight":3,"explode":0,"section":{"on":false},"layers":{"people":false,"trees":false,"context":false,"flags":true,"annotations":false}}
```

## Interface (all styles)

Source: R19 IBM Carbon dashboard (Gray 100 dark / White light), with R15–R17 editorial cues. Square corners, 1 px dividers, IBM Plex Sans/Mono, light-weight headline numerals. Components:

- **header.** 48px, hamburger, product name, nav tabs with 3px blue underline, search field with scope selector, icon buttons, avatar
- **overviewStrip.** title + row of 40px filter cells on layer colour, status dot cell, count cells, chevron nav, blue primary action at the end
- **hero.** light-grey coordinates (300 weight) over a 300-weight headline 48–72px, one-line description, blue text link
- **tiles.** row of square metric tiles: label + info icon, grey sublabel, 300-weight 44px value, green ▲ / amber ▼ trend, optional AI tag, blue glow on the alerting tile
- **assistant.** floating panel with icon header, greeting, illustration card, quick-starter buttons with arrows, input row with blue send

| Token | Dark | Light |
|---|---|---|
| bg | `#161616` | `#FFFFFF` |
| layer | `#262626` | `#F4F4F4` |
| layer2 | `#393939` | `#E0E0E0` |
| line | `#393939` | `#E0E0E0` |
| line2 | `#525252` | `#C6C6C6` |
| fg | `#F4F4F4` | `#161616` |
| fg2 | `#C6C6C6` | `#525252` |
| fg3 | `#8D8D8D` | `#6F6F6F` |
| fg4 | `#6F6F6F` | `#8D8D8D` |
| accent | `#0F62FE` | `#0F62FE` |
| accentHover | `#0353E9` | `#0353E9` |
| link | `#78A9FF` | `#0F62FE` |
| purple | `#A56EFF` | `#8A3FFC` |
| ok | `#42BE65` | `#198038` |
| warn | `#F1C21B` | `#B28600` |
| err | `#FA4D56` | `#DA1E28` |
