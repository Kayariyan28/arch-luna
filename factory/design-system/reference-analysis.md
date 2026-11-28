# Style Provenance (image-free)

Arch Luna's styles were distilled from 23 reference boards. **The images are not stored in this package and are not needed.** Each board was translated into words, tokens and a view preset (see [STYLE-RECIPES.md](STYLE-RECIPES.md) and `tokens.json → styles.<key>.recipe`). This file records what each board taught, as a written description, so the reasoning stays auditable.

| ID | Board, as a written description | Drawing type | What it contributed | Style / capability |
|---|---|---|---|---|
| R01 | Three-storey café house cut open lengthwise on a blush-pink sky with soft clouds; street, trees and cyclist in front | Sectional axo with context | Rose poché on every cut face; rose silhouettes; white line trees; dot-stippled ground; title with local-script subtitle on a leader | `blush-section` · vertical section clip, sky, title leader |
| R02 | Restaurant on three floors pulled apart vertically, each level drawn in 3D above its own plan, legend in two languages | Exploded axo | Greyscale with solid black poché; dotted corner projection lines; red dotted circulation line; `LEVEL 02 +2.600 Use` labels | `exploded-mono` · explode, projection lines, circulation |
| R03 | Long narrow apartment as a low-wall planometric, with zone flags and framed vignettes linked by ochre leaders | Programme axo | White and black only, with one sage tint for semi-open space; flags on poles; labels along the iso axes | `gallery-zones` · zone tint, flags, callouts |
| R04 | Two-storey concrete and brick house with a black steel pergola and planting, soft shadow | Material massing | Material colours and sun shadow | `material-render` · materials, shadows |
| R05 | L-shaped brick house as a dark solid on pale grey, terrace with chairs, children playing | Solid axo | Charcoal masses; white brick coursing; white figures and line trees | `noir-solid` · brick lines |
| R06 | House with a hipped roof lifted off, on black with line-drawn neighbours | Exploded axo with context | White hairlines on black; dashed projections; dot-cloud trees | `blueprint-night` · roof explode, dot trees |
| R07 | Book spread: roof plan and floor plan with dashed sightlines on the left, white model photo on black on the right | Monograph plans | Hatched roof planes; sparse grotesk captions; generous margins | `monograph` · roof hatching, plan sheet layout |
| R08 | A-frame cabin on a large timber deck with exposed joists and trusses | Structural axo | Fine lines; exposed structure; speckled deck; outline people | `structural-line` |
| R09 | Library insertion drawn on yellow trace with an orange stair and a dashed-box inset section | Design-development sheet | Yellow wash; single orange highlight; mono labels | `trace-overlay` · highlight stairs |
| R10 | Coastal viewing tower in section with a numbered keynote list and a 0–1–2–5 m scale bar | Technical section | Keynotes; scale bar; dashed ground strata | keynotes + scale bar on all sheets |
| R11 | Campus of black building masses with white structure lines, on stippled ground full of people | Masterplan axo | Black masses; white poché; stipple; crowds; italic serif legend; stepped scale bar; north disc | `mass-noir` |
| R12 | Urban infill between heritage buildings, black and white volumes, dark stippled courtyard | Figure-ground axo | Contrast volumes; quiet line context | `mass-noir` variant |
| R13 | Small flat where only a curtain and a bed niche are drawn in electric blue | Interior planometric | One highlighted element with a blue caption | `blue-accent` · selection highlight |
| R14 | Two crops of a coworking lobby: black reception desk, yellow stair, orange landing, round A/B badges | Signage iso | Black and graphite volumes, white floors, yellow and orange signal surfaces | `signal-iso` · signal stairs |
| R15 | Editorial page: huge grotesk headline over an asymmetric grid of iso crops with pill tags | Editorial layout | Headline scale, pill tags, letter badges | UI chrome |
| R16 | The same lobby on a black page with capsule cards | Editorial dark | Dark editorial variant | UI chrome (dark) |
| R17 | Product spec sheet: black panel on grey, thin rules, small captions | Spec layout | Hairline rules; small mono captions | UI panels, tables |
| R18 | Analytics dashboard with metric tiles and contour lines | Data UI | Metric tiles; contour field | tiles, contour ground |
| R19 | Dark enterprise dashboard on a monitor: grey coordinates over a 300-weight place name, purple paths on contour lines, filter strip ending in a blue button, square metric tiles, floating assistant panel | Product UI | The whole interface direction | **Interface chrome** (`ui` tokens) + `carbon-console` |
| R20 | Studio site menu: a white list of large nav words with arrows, the active row inverted black, beside a black panel with a wordmark, address and a big © year | Product UI | List-plus-panel menu, inverted active row | Film end card, section nav |
| R21 | Services page: a 2×2 grid of rounded grey cards with large grotesk words, the active card black with a ↗ arrow, others ↘, a plain list at the right | Product UI | Card grid with one active card and arrow glyphs | Options and capabilities grids |
| R22 | Black page with a grainy monochrome landscape collage inside a dotted frame, thin white leader lines with tick ends, serif italic verbs ('Approaching', 'Tracing'), small black label boxes, X marks, a spaced italic chapter title | Annotated photo essay | Serif-italic annotation verbs on leaders, dotted frames, X marks | `supernova-wire` annotation grammar |
| R23 | Product landing page: a white wireframe drone on near-black, a yellow-lime headline, a grey info card with a bracketed mono label, mono caps tagline and a lime X | Product site | White dense wireframe on dark, one lime accent, bracketed mono labels | `supernova-wire` |

## Shared grammar (true for every style)

1. **Cut = poché.** The section cut is always the strongest graphic signal.
2. **Three-tone faces** keyed to orientation, never gradients.
3. **Entourage is flat**: silhouettes, line or dot trees, no photo textures (the material style is the only exception).
4. **One accent per board.** Circulation, highlights and selection use it.
5. **Typography**: grotesk titles in light or regular weights, tracked caps for level labels, mono for technical keys.
6. **Annotations sit on leaders** anchored to geometry.
7. **Context is quieter** than the subject.

## Adding a new reference without storing it

Describe the board in one row above, write the full recipe (`arch-design-system` skill), add the style, render a specimen with `sh scripts/screenshots.sh --styles-only`, and discard the image. A user can also describe a look in words only. The recipe template is the questionnaire.
