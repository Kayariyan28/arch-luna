---
name: arch-site-research
description: Researches a building site (location, climate, sun path, zoning, height limits, heritage and landscape rules, context buildings, streets, vernacular) and writes cited findings and design drivers into the Arch Luna model. Use when a project has an address or location, when the user asks what fits a place, or before generating design options.
---

# Site research

Protocol: `factory/knowledge/04-site-research.md`. The output lands in `project.site` plus `factory/projects/<code>/site-analysis.md`.

## Do

1. **Locate.** Set `site.location {name, lat, lon, timezone, elevation}`. If you only have a city, use an illustrative lot and say so in the name ("… (illustrative lot)").
2. **Search** with the web search tool, sending several searches in one turn:
   - "<city> zoning height limit <district type>"
   - "<city> building coverage floor area ratio <zone>"
   - "<city> landscape / heritage ordinance"
   - "<city> climate normals" (Köppen class, temperature and rain ranges)
   - "<street or neighbourhood> typical building typology"
   Prefer the authority's own pages. Record each source in `site.sources[] {title, url}`.
3. **Regulation rows.** Write `site.regulation[] {rule, value, source, confidence}`, with confidence `verified` (read on the authority's page), `published` (secondary but reputable) or `assumed` (not found). Never upgrade a confidence level you didn't earn.
4. **Sun.** The engine computes the sun path from lat/lon (NOAA equations). Note the solstice noon altitudes `90 − lat ± 23.44` in the climate block and use them for shading depths.
5. **Context.** Add neighbours as `site.context[]` buildings (footprint, height, roof), plus streets (`rect`, `name`, `footpath`), street trees and a few people. Context stays thin and quiet in every style.
6. **Drivers.** Write 5–8 `site.drivers[] {id, title, evidence, move}`. Each links evidence to a design move. Drivers become the scoring logic for options.
7. **Height.** If a numeric height limit is verified, set `rules.heightLimit` (or `site.heightLimit`) so the checker enforces it.

## Don't

- Don't guess cadastral boundaries, ownership or occupants. Ask, or mark it as assumed.
- Don't paste long quotes from sources. Summarise.
- Don't include personal data about neighbours.

## Gate

Every regulation row has a source and a confidence. Assumed rows also appear in `meta.assumptions`, worded as "verify …".
