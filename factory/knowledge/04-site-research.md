# 04 · Site Research Protocol

Run before modelling. Output goes into `project.site` and a human-readable `site-analysis.md` next to the project.
Every fact carries a `source` and a `confidence` (`verified` · `published` · `assumed`). Never present an assumed figure as a fact.

## A. Locate

1. Address or coordinates → `site.location {name, lat, lon, timezone, elevation}`.
2. Lot geometry from the provided plan (boundary polygon in metres). If the plan has no scale, infer from a known dimension (door 0.9 m, stair tread 0.27 m, parking bay 2.5 m) and record the inference.
3. Orientation: `site.northAngle` (degrees clockwise from sheet-up to true north).

## B. Climate (searchable, then summarised)

- Köppen class, mean temp range, rainfall, humidity, prevailing winds by season, snow load if any.
- Sun path: computed in-engine from lat/lon (NOAA solar position). Record solstice noon altitudes: `90 − lat ± 23.44`.
- Design moves: shading depth for summer noon sun, winter sun access, cross-ventilation axis.

## C. Regulation (search the authority's own pages)

- Zoning district, permitted uses, height limit, FAR / building coverage ratio, setbacks, sky-exposure / slant-plane rules, parking, landscape or heritage overlays, fire zone (affects façade materials).
- Write each as `site.regulation[] {rule, value, source, confidence}`.
- If a rule cannot be verified, add it with `confidence:"assumed"` and a note "verify with authority".

## D. Context

- Neighbouring buildings (footprint, height, roof type) → `site.context[]` (rendered as thin-line massing).
- Street(s): name, width, traffic, footpath, trees.
- Access points, service access, views worth framing, noise sources, overlooking/privacy issues.
- Local vernacular: materials, proportion, roof form, typical openings – feeds style + façade choices.

## E. Synthesis → design drivers

Produce 5–8 **drivers**, each linking evidence to a move. Example:
> *Narrow 6.4 m frontage, deep 22 m lot (evidence: plan)* → *Light & air via a mid-plan courtyard (tsubo-niwa) plus a stair void (move)*.

Drivers become the scoring criteria for alternatives (06).

## Research hygiene

- Prefer primary sources (city/municipal, national code, met office). Cite URLs in `site.sources[]`.
- Record retrieval date. Regulations change.
- Do not guess cadastral data, ownership or personal information about occupants/neighbours.
