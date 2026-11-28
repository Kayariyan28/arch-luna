# AGENTS.md · Arch Luna

Instructions for any coding or design agent (Claude Code, Codex, Cursor, LangGraph, CrewAI and others) working in this package.

## What this package is

A **knowledge factory** plus an **engine** for concept-to-architecture modelling:

```
skills/                 10 SKILL.md files: the procedure (router + one per stage)
factory/knowledge/      standards: drawing conventions, projection, space planning, site research, intake, options, furniture, structure
factory/design-system/  tokens.json (19 references → 13 drawing styles + Carbon UI), DESIGN-SYSTEM.md, reference-analysis.md
factory/rules/          rules.json: checker thresholds, versioned, with a learned[] history
factory/schemas/        project.schema.json (the model), feedback.schema.json
factory/feedback/       ledger.jsonl: every piece of feedback ever received
factory/projects/       one folder per project (project.json, site-analysis.md, compose.mjs)
engine/                 template.html + src/*.js → compiled into one HTML app; src/checks.js is shared with Node
scripts/                archluna.mjs CLI + lib/core.mjs
orchestrator/           mcp-server.mjs, tools.json (function specs), pipeline.json (stage graph)
dist/                   built apps
```

## How to run a job

1. Load `skills/arch-luna/SKILL.md`. It routes to the stage skills in order.
2. Model in `factory/projects/<code>/project.json`. Validate after every stage:
   `node scripts/archluna.mjs validate factory/projects/<code>/project.json`
3. Build: `node scripts/archluna.mjs build factory/projects/<code>/project.json --out dist/<code>.html`
4. Open the build in a browser and look at it before handing over. Run `python3 -m http.server --directory dist`, because ES modules need http, not file://.
5. Route feedback through `skills/arch-knowledge-factory`.

## Contracts

- Units are metres. Plan x runs right and y runs down the sheet. Furniture `rot` is degrees clockwise, with the item's front facing +y at 0.
- Assumptions go in `meta.assumptions[]`. Regulations always carry `source` and `confidence`.
- The engine reads `tokens.json` and `rules.json` at build time, so factory changes reach every rebuilt artifact automatically.
- `engine/src/checks.js` is the single source of truth for checks (browser and Node).
- Never lower life-safety thresholds from feedback (see the guardrails in arch-knowledge-factory).

## Orchestrator integration

| Mechanism | Use |
|---|---|
| MCP | `node orchestrator/mcp-server.mjs` (stdio). Tools: `archluna_skill`, `archluna_knowledge`, `archluna_new_project`, `archluna_validate`, `archluna_build`, `archluna_list_styles`, `archluna_add_style`, `archluna_ingest_feedback` |
| Function calling | `orchestrator/tools.json` (JSON Schema). Execute through the CLI |
| DAG | `orchestrator/pipeline.json`: stages, dependencies, inputs, outputs, gates. Stages 02 and 03 run in parallel |
| Claude Code skills | `sh scripts/install-skills.sh` links `skills/*` into `~/.claude/skills` |

## Editing the engine

Modules are concatenated in filename order into one `<script type="module">`: core → geometry → furniture → renderer → plan → panels → main. Add a furniture type in three places: `LIB` (checks.js), `FURN` (20-furniture.js) and knowledge/07. After any engine edit, rebuild and syntax-check the module.
