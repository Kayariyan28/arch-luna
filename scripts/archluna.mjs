#!/usr/bin/env node
// Arch Luna CLI — orchestrator-agnostic entry point. Every command prints JSON to stdout.
//   node scripts/archluna.mjs validate <project.json> [--active G1=B,G2=A]
//   node scripts/archluna.mjs build <project.json> [--out dist/x.html] [--style key] [--fragment  (body-only, for claude.ai artifacts)]
//   node scripts/archluna.mjs ingest <feedback.jsonl|json> [--apply]
//   node scripts/archluna.mjs add-style <style.json>
//   node scripts/archluna.mjs styles
//   node scripts/archluna.mjs recipes            (regenerates factory/design-system/STYLE-RECIPES.md)
//   node scripts/archluna.mjs knowledge [topic]
//   node scripts/archluna.mjs new <code> "<name>"
import * as core from './lib/core.mjs';

const [cmd, ...rest] = process.argv.slice(2);
const flags = {}; const args = [];
for (let i = 0; i < rest.length; i++) { if (rest[i].startsWith('--')) { const k = rest[i].slice(2); const v = rest[i + 1] && !rest[i + 1].startsWith('--') ? rest[++i] : true; flags[k] = v; } else args.push(rest[i]); }
const out = (o) => process.stdout.write(JSON.stringify(o, null, 2) + '\n');
try {
  switch (cmd) {
    case 'validate': { const active = flags.active ? Object.fromEntries(String(flags.active).split(',').map(s => s.split('='))) : {}; const r = core.validate(args[0], { active }); out(r); process.exit(r.ok ? 0 : 1); }
    case 'build': out(core.build(args[0], flags.out, { style: flags.style, fragment: !!flags.fragment })); break;
    case 'ingest': out(core.ingestFeedback(args[0], { apply: !!flags.apply })); break;
    case 'add-style': out(core.addStyle(args[0])); break;
    case 'styles': out(core.listStyles()); break;
    case 'recipes': out(core.recipes()); break;
    case 'knowledge': out(core.knowledge(args[0])); break;
    case 'new': out(core.newProject(args[0], args[1] || args[0])); break;
    default: process.stderr.write('Commands: validate | build | ingest | add-style | styles | recipes | knowledge | new\n'); process.exit(2);
  }
} catch (e) { out({ error: e.message }); process.exit(1); }
