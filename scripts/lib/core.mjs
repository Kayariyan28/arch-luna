// Arch Luna toolkit core — shared by the CLI (scripts/archluna.mjs) and the MCP server (orchestrator/mcp-server.mjs).
// Zero dependencies. Node ≥ 18.
import { readFileSync, writeFileSync, existsSync, readdirSync, mkdirSync, appendFileSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
export const P = {
  tokens: join(ROOT, 'factory/design-system/tokens.json'),
  rules: join(ROOT, 'factory/rules/rules.json'),
  ledger: join(ROOT, 'factory/feedback/ledger.jsonl'),
  knowledge: join(ROOT, 'factory/knowledge'),
  projects: join(ROOT, 'factory/projects'),
  template: join(ROOT, 'engine/template.html'),
  src: join(ROOT, 'engine/src'),
  dist: join(ROOT, 'dist'),
  checks: join(ROOT, 'engine/src/checks.js'),
  schema: join(ROOT, 'factory/schemas/project.schema.json')
};
const readJSON = (p) => JSON.parse(readFileSync(p, 'utf8'));
const writeJSON = (p, o) => writeFileSync(p, JSON.stringify(o, null, 2) + '\n');

let _checks = null;
export function checks() {
  if (_checks) return _checks;
  const ctx = {}; vm.createContext(ctx); vm.runInContext(readFileSync(P.checks, 'utf8'), ctx, { filename: 'checks.js' });
  return (_checks = ctx.ArchLunaChecks);
}

// ---------- structural validation (schema essentials, no external validator) ----------
export function validateStructure(p) {
  const errs = []; const need = (cond, msg) => { if (!cond) errs.push(msg); };
  need(p && typeof p === 'object', 'Project must be an object.'); if (!p) return errs;
  need(p.schema === 'arch-luna/1.0', 'schema must be "arch-luna/1.0".');
  need(p.meta && p.meta.name, 'meta.name is required.');
  need(Array.isArray(p.levels) && p.levels.length, 'levels[] must have at least one level.');
  const ids = new Set();
  const pt = (v) => Array.isArray(v) && v.length === 2 && v.every(Number.isFinite);
  const poly = (v) => Array.isArray(v) && v.length >= 3 && v.every(pt);
  for (const [li, lv] of (p.levels || []).entries()) {
    const at = `levels[${li}] (${lv.id})`;
    need(lv.id && lv.name, `${at}: id and name are required.`);
    need(Number.isFinite(lv.elevation) && Number.isFinite(lv.height) && lv.height > 0, `${at}: elevation and a positive height are required.`);
    need(poly(lv.outline), `${at}: outline must be a polygon of [x,y] points.`);
    const wallIds = new Set();
    for (const w of lv.walls || []) { need(w.id && pt(w.a) && pt(w.b), `${at}: wall ${w.id || '?'} needs id, a, b.`); if (ids.has(w.id)) errs.push(`${at}: duplicate id ${w.id}.`); ids.add(w.id); wallIds.add(w.id); }
    for (const o of lv.openings || []) { need(o.id && o.wall && Number.isFinite(o.at) && Number.isFinite(o.w), `${at}: opening ${o.id || '?'} needs id, wall, at, w.`); if (o.wall && !wallIds.has(o.wall)) errs.push(`${at}: opening ${o.id} references missing wall ${o.wall}.`); }
    for (const r of lv.rooms || []) need(r.id && r.name && poly(r.polygon), `${at}: room ${r.id || '?'} needs id, name, polygon.`);
    for (const f of lv.furniture || []) need(f.type && Number.isFinite(f.x) && Number.isFinite(f.y), `${at}: furniture ${f.id || '?'} needs type, x, y.`);
  }
  for (const g of p.alternatives || []) { need(g.id && g.level && Array.isArray(g.options) && g.options.length, `alternatives ${g.id || '?'}: needs id, level, options.`); need((p.levels || []).some(l => l.id === g.level), `alternatives ${g.id}: level ${g.level} not found.`); }
  return errs;
}

export function validate(projectPath, { active } = {}) {
  const p = readJSON(projectPath); const structure = validateStructure(p);
  if (structure.length) return { ok: false, structure, issues: [], stats: null };
  const C = checks(); const rules = readJSON(P.rules); const rp = C.resolve(p, active || {}); const issues = C.run(rp, rules); const s = C.stats(rp);
  const optionReports = [];
  for (const g of p.alternatives || []) for (const o of g.options) { const r = C.run(C.resolve(p, { [g.id]: o.id }), rules).filter(i => i.lv === g.level && i.level !== 'info'); optionReports.push({ group: g.id, option: o.id, name: o.name, issues: r.map(i => `${i.level} ${i.code}: ${i.msg}`) }); }
  return { ok: !issues.some(i => i.level === 'error'), structure, issues, stats: { gfa: +s.gfa.toFixed(2), nia: +s.nia.toFixed(2), efficiency: +s.efficiency.toFixed(3), seats: s.seats, desks: s.desks, beds: s.beds, height: +s.height.toFixed(2), levels: s.levels.map(l => ({ id: l.id, gfa: +l.gfa.toFixed(2), nia: +l.nia.toFixed(2) })) }, options: optionReports };
}

// ---------- build the engine into one self-contained HTML ----------
const jsonScript = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
export function build(projectPath, outPath, { style, fragment = false } = {}) {
  const project = readJSON(projectPath); if (style) project.view = Object.assign({}, project.view, { style });
  const tokens = readJSON(P.tokens), rules = readJSON(P.rules);
  const files = readdirSync(P.src).filter(f => /^\d\d-.*\.js$/.test(f)).sort();
  const app = files.map(f => `// ---- ${f} ----\n` + readFileSync(join(P.src, f), 'utf8')).join('\n');
  let html = readFileSync(P.template, 'utf8');
  const put = (marker, value) => { const i = html.indexOf(marker); if (i < 0) throw new Error('Template marker missing: ' + marker); html = html.slice(0, i) + value + html.slice(i + marker.length); };
  put('/*@@PROJECT@@*/', jsonScript(project)); put('/*@@TOKENS@@*/', jsonScript(tokens)); put('/*@@RULES@@*/', jsonScript(rules));
  put('/*@@CHECKS@@*/', readFileSync(P.checks, 'utf8').replace(/<\/script/gi, '<\\/script'));
  put('/*@@APP@@*/', app.replace(/<\/script/gi, '<\\/script'));
  if (!fragment) html = `<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n</head>\n<body>\n${html}\n</body>\n</html>\n`;
  const out = outPath || join(P.dist, (project.meta.code || basename(projectPath, '.json')) + '.html');
  mkdirSync(dirname(out), { recursive: true }); writeFileSync(out, html);
  return { out, bytes: Buffer.byteLength(html), modules: files };
}

// ---------- knowledge factory: feedback → rules/tokens ----------
function setPath(obj, path, value) { const ks = path.split('.'); let o = obj; for (let i = 0; i < ks.length - 1; i++) { o[ks[i]] = o[ks[i]] ?? {}; o = o[ks[i]]; } const prev = o[ks[ks.length - 1]]; o[ks[ks.length - 1]] = value; return prev; }
export function ingestFeedback(inputPath, { apply = false } = {}) {
  const raw = readFileSync(inputPath, 'utf8').trim(); const recs = raw.startsWith('[') ? JSON.parse(raw) : raw.split('\n').filter(Boolean).map(l => JSON.parse(l));
  const known = existsSync(P.ledger) ? new Set(readFileSync(P.ledger, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).id)) : new Set();
  const added = [], applied = [], pending = [];
  const tokens = readJSON(P.tokens), rules = readJSON(P.rules); let touchedT = false, touchedR = false;
  for (const r of recs) {
    if (!r.id || !r.text) continue;
    if (!known.has(r.id)) { appendFileSync(P.ledger, JSON.stringify(Object.assign({ status: 'new' }, r)) + '\n'); added.push(r.id); }
    if (r.proposal && apply) {
      for (const [path, value] of Object.entries(r.proposal)) {
        if (path.startsWith('tokens.')) { const prev = setPath(tokens, path.slice(7), value); touchedT = true; applied.push({ id: r.id, path, prev, value }); }
        else if (path.startsWith('rules.')) { const prev = setPath(rules, path.slice(6), value); touchedR = true; rules.learned = rules.learned || []; rules.learned.push({ rule: r.text.slice(0, 120), path, value, prev, source: r.id, why: r.text, date: new Date().toISOString().slice(0, 10) }); applied.push({ id: r.id, path, prev, value }); }
      }
    } else if (!r.proposal) pending.push({ id: r.id, category: r.category, text: r.text });
  }
  if (touchedT) { tokens.version = (tokens.version || 1) + 1; writeJSON(P.tokens, tokens); }
  if (touchedR) { rules.version = (rules.version || 1) + 1; writeJSON(P.rules, rules); }
  return { read: recs.length, added: added.length, applied, needsAgentReview: pending };
}

export function addStyle(stylePath) {
  const incoming = readJSON(stylePath); const tokens = readJSON(P.tokens); const required = ['bg', 'faceTop', 'faceA', 'faceB', 'edge', 'edgeCut', 'poche', 'accent', 'label'];
  const added = [];
  for (const [key, st] of Object.entries(incoming.styles || incoming)) {
    const missing = required.filter(k => !st[k]); if (missing.length) throw new Error(`Style ${key} is missing tokens: ${missing.join(', ')}`);
    const base = tokens.styles['monograph']; tokens.styles[key] = Object.assign({}, base, st, { name: st.name || key }); added.push(key);
  }
  tokens.version = (tokens.version || 1) + 1; writeJSON(P.tokens, tokens); return { added, total: Object.keys(tokens.styles).length };
}
export function listStyles() { const t = readJSON(P.tokens); return Object.entries(t.styles).map(([k, s]) => ({ key: k, name: s.name, refs: s.refs, description: s.description })); }
export function knowledge(topic) {
  const files = readdirSync(P.knowledge).filter(f => f.endsWith('.md')).sort();
  if (!topic) return files.map(f => ({ file: f, title: readFileSync(join(P.knowledge, f), 'utf8').split('\n')[0].replace(/^#\s*/, '') }));
  const f = files.find(x => x.includes(topic)); if (!f) throw new Error('No knowledge file matches ' + topic); return { file: f, text: readFileSync(join(P.knowledge, f), 'utf8') };
}
export function newProject(code, name) {
  const dir = join(P.projects, code); if (existsSync(dir)) throw new Error('Project folder exists: ' + dir); mkdirSync(dir, { recursive: true });
  const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
  const p = { schema: 'arch-luna/1.0', meta: { name, code, date: new Date().toISOString().slice(0, 10), revision: 'P01 · Intake', scale: '1:100', assumptions: ['Replace this starter shell with the traced plan (knowledge/05).'], notes: ['All dimensions in millimetres unless noted.'] }, site: { location: { name: 'Set location', lat: 0, lon: 0, timezone: 0 }, northAngle: 0, boundary: rect(-1, -1, 11, 9), context: [], regulation: [], drivers: [], sources: [] }, grid: { x: [{ id: 'A', pos: 0 }, { id: 'B', pos: 10 }], y: [{ id: '1', pos: 0 }, { id: '2', pos: 8 }] },
    levels: [{ id: 'L0', name: 'Level 01', use: 'To be planned', elevation: 0, height: 3.0, slab: 0.3, outline: rect(0, 0, 10, 8), voids: [], walls: [{ id: 'S', a: [0, 8], b: [10, 8], t: 0.25, type: 'exterior', material: 'brick' }, { id: 'E', a: [10, 0], b: [10, 8], t: 0.25, type: 'exterior', material: 'brick' }, { id: 'N', a: [0, 0], b: [10, 0], t: 0.25, type: 'exterior', material: 'brick' }, { id: 'W', a: [0, 0], b: [0, 8], t: 0.25, type: 'exterior', material: 'brick' }], openings: [{ id: 'D01', wall: 'S', type: 'door', at: 2, w: 0.9, h: 2.1, tag: 'D01' }, { id: 'W01', wall: 'S', type: 'window', at: 6.5, w: 2.4, sill: 0.9, h: 1.4, tag: 'W01' }], rooms: [{ id: 'R001', no: '001', name: 'Main space', use: 'living', zone: 'private', finish: 'timber', polygon: rect(0, 0, 10, 8) }], furniture: [], stairs: [], people: [] }],
    roofs: [{ id: 'RF1', type: 'gable', rect: [0, 0, 10, 8], base: 3.0, pitch: 30, ridge: 'x', overhang: 0.4 }], alternatives: [], annotations: [], view: { style: 'carbon-console', camera: 'iso-sw' } };
  writeJSON(join(dir, 'project.json'), p); return { dir, project: join(dir, 'project.json') };
}

// ---------- STYLE-RECIPES.md from tokens.json (the written, image-free design system) ----------
export function recipes() {
  const t = readJSON(P.tokens); const out = [];
  out.push('# Style Recipes', '', '_Generated from `tokens.json` by `node scripts/archluna.mjs recipes`. Do not edit by hand. Edit the tokens and regenerate._', '',
    'Every Arch Luna drawing style is fully specified in words and numbers: colour tokens, line weights, a view preset, and rules for composition, entourage, type and layout. Any agent can reproduce a style **without seeing the reference it came from**. Specimen renders produced by the engine are in `docs/images/style-<key>.png`.', '',
    '| Style | Use it for | View preset |', '|---|---|---|');
  for (const [k, s] of Object.entries(t.styles)) { const r = s.recipe || {}; const v = r.view || {}; out.push(`| [${s.name}](#${k}) | ${r.use || ''} | \`${v.camera || 'iso-sw'}\` · cut ${v.cut ? `+${v.cutHeight}` : 'off'} · explode ${v.explode || 0} m${v.section && v.section.on ? ` · section ${v.section.axis}@${v.section.pos}` : ''} |`); }
  out.push('');
  const swatch = (h) => `\`${h}\``;
  for (const [k, s] of Object.entries(t.styles)) {
    const r = s.recipe || {}; out.push(`## ${s.name}`, `<a id="${k}"></a>`, '', `**Key** \`${k}\` · **Specimen** \`docs/images/style-${k}.png\``, '', `> ${r.intent || s.description}`, '');
    for (const [label, key] of [['Use it for', 'use'], ['Composition', 'composition'], ['Linework', 'linework'], ['Fills', 'fills'], ['Entourage', 'entourage'], ['Type', 'type'], ['Board layout', 'board']]) if (r[key]) out.push(`- **${label}.** ${r[key]}`);
    if (r.do) out.push(`- **Do.** ${r.do.join('; ')}.`); if (r.dont) out.push(`- **Don't.** ${r.dont.join('; ')}.`);
    out.push('', '| Role | Token | Value |', '|---|---|---|');
    const roles = [['Background / sky', 'bg', 'bg2'], ['Ground + pattern', 'ground', 'groundPattern', 'groundInk'], ['Faces top / light / dark', 'faceTop', 'faceA', 'faceB'], ['Edges beyond / cut', 'edge', 'edgeCut'], ['Line weight px (beyond / cut)', 'lw', 'lwCut'], ['Poché', 'poche'], ['Glass (opacity)', 'glass', 'glassOpacity'], ['Furniture fill / line', 'furniture', 'furnitureEdge'], ['Floors', 'floorMode'], ['People', 'people', 'peopleEdge'], ['Trees', 'treeMode', 'tree', 'treeEdge'], ['Accent / circulation', 'accent', 'accent2', 'circulation'], ['Labels', 'label', 'labelFont'], ['Context', 'context', 'contextEdge'], ['Roof (lines)', 'roof', 'roofLines']];
    for (const [role, ...keys] of roles) { const vals = keys.filter(x => s[x] !== undefined).map(x => typeof s[x] === 'string' && s[x].startsWith('#') ? swatch(s[x]) : `\`${s[x]}\``); if (vals.length) out.push(`| ${role} | ${keys.filter(x => s[x] !== undefined).join(' / ')} | ${vals.join(' / ')} |`); }
    const flags = ['zoneTint', 'zoneFlags', 'brickLines', 'keynotes', 'highlightStairs', 'signalStairs', 'highlightSelection', 'materials', 'shadow', 'sky', 'preferExplode'].filter(x => s[x] && s[x] !== 'none'); if (flags.length) out.push(`| Grammar flags | ${flags.join(', ')} | on |`);
    if (r.view) out.push('', 'View preset (`project.view`):', '', '```json', JSON.stringify(Object.assign({ style: k }, r.view)), '```');
    out.push('');
  }
  out.push('## Interface (all styles)', '', `Source: ${t.ui.source}. Square corners, 1 px dividers, IBM Plex Sans/Mono, light-weight headline numerals. Components:`, '');
  for (const [k, v] of Object.entries(t.ui.components || {})) out.push(`- **${k}.** ${v}`);
  out.push('', '| Token | Dark | Light |', '|---|---|---|'); for (const k of Object.keys(t.ui.dark)) out.push(`| ${k} | \`${t.ui.dark[k]}\` | \`${t.ui.light[k] || ''}\` |`);
  const file = join(ROOT, 'factory/design-system/STYLE-RECIPES.md'); writeFileSync(file, out.join('\n') + '\n'); return { file, styles: Object.keys(t.styles).length };
}
