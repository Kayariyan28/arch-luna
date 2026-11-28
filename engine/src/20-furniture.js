// ===== furniture library: parametric parts → 3D solids + plan symbols =====
// Local frame: x across width, y depth, FRONT = +y, z up from floor. Parts: {poly, z:[z0,z1], c, np(no plan), smooth, glass} | {line:[[x,y,z],[x,y,z]], plan}
const rectP = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const circP = (cx, cy, r, n = 14, ry) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * (ry ?? r)]; });
const rotP = (poly, cx, cy, ang) => { const r = ang * deg, c = Math.cos(r), s = Math.sin(r); return poly.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]); };
const box = (x0, y0, x1, y1, z0, z1, c = 'main', extra) => Object.assign({ poly: rectP(x0, y0, x1, y1), z: [z0, z1], c }, extra);
const cyl = (cx, cy, r, z0, z1, c = 'main', extra) => Object.assign({ poly: circP(cx, cy, r), z: [z0, z1], c, smooth: true }, extra);
const ln = (a, b, plan = false) => ({ line: [a, b], plan });

function chairParts(cx, cy, ang, stool) {
  const R = (p) => rotP(p, cx, cy, ang); const out = [];
  if (stool) { out.push({ poly: circP(cx, cy, 0.18, 10), z: [0.7, 0.76], c: 'main', smooth: true }, { poly: circP(cx, cy, 0.03, 6), z: [0, 0.7], c: 'metal', smooth: true, np: true }, { poly: circP(cx, cy, 0.16, 10), z: [0, 0.02], c: 'metal', smooth: true, np: true }); return out; }
  const s = 0.21;
  out.push({ poly: R(rectP(cx - s, cy - s, cx + s, cy + s)), z: [0.42, 0.46], c: 'main' });
  out.push({ poly: R(rectP(cx - s, cy - s, cx + s, cy - s + 0.05)), z: [0.46, 0.84], c: 'main' });
  for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.push({ poly: R(rectP(cx + dx * (s - 0.03) - 0.016, cy + dy * (s - 0.03) - 0.016, cx + dx * (s - 0.03) + 0.016, cy + dy * (s - 0.03) + 0.016)), z: [0, 0.42], c: 'metal', np: true });
  return out;
}
function tableTop(w, d, h = 0.75, round = false) {
  const out = [];
  if (round) { out.push(cyl(0, 0, w / 2, h - 0.04, h, 'wood'), cyl(0, 0, 0.05, 0, h - 0.04, 'metal', { np: true }), cyl(0, 0, 0.25, 0, 0.03, 'metal', { np: true })); return out; }
  out.push(box(-w / 2, -d / 2, w / 2, d / 2, h - 0.04, h, 'wood'));
  const lx = w / 2 - 0.06, ly = d / 2 - 0.06;
  for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) out.push(box(sx * lx - 0.025, sy * ly - 0.025, sx * lx + 0.025, sy * ly + 0.025, 0, h - 0.04, 'wood', { np: true }));
  return out;
}
function sideChairs(w, d, n) { const out = []; const per = Math.max(1, Math.round(n / 2)); for (let i = 0; i < per; i++) { const x = -w / 2 + (i + 0.5) * w / per; out.push(...chairParts(x, d / 2 + 0.3, 180), ...chairParts(x, -d / 2 - 0.3, 0)); } return out; }
function shelving(w, d, h, shelves = 5) {
  const t = 0.025, out = [box(-w / 2, -d / 2, -w / 2 + t, d / 2, 0, h), box(w / 2 - t, -d / 2, w / 2, d / 2, 0, h), box(-w / 2, -d / 2, w / 2, -d / 2 + t, 0, h, 'soft', { np: true })];
  for (let i = 0; i <= shelves; i++) { const z = 0.05 + i * (h - 0.08) / shelves; out.push(box(-w / 2 + t, -d / 2 + t, w / 2 - t, d / 2, z, z + t, 'main', { np: i > 0 })); }
  return out;
}

const FURN = {
  'bed-double': (w, d) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, 0.28, 'wood'), box(-w / 2 + 0.03, -d / 2 + 0.06, w / 2 - 0.03, d / 2 - 0.03, 0.28, 0.5, 'soft2'), box(-w / 2, -d / 2, w / 2, -d / 2 + 0.06, 0, 0.95, 'wood'),
  box(-w / 2 + 0.1, -d / 2 + 0.1, -0.05, -d / 2 + 0.5, 0.5, 0.6, 'main'), box(0.05, -d / 2 + 0.1, w / 2 - 0.1, -d / 2 + 0.5, 0.5, 0.6, 'main'), box(-w / 2 + 0.02, -d / 2 + 0.75, w / 2 - 0.02, d / 2 - 0.02, 0.5, 0.53, 'soft')],
  'bed-single': (w, d) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, 0.28, 'wood'), box(-w / 2 + 0.03, -d / 2 + 0.06, w / 2 - 0.03, d / 2 - 0.03, 0.28, 0.5, 'soft2'), box(-w / 2, -d / 2, w / 2, -d / 2 + 0.06, 0, 0.9, 'wood'),
  box(-w / 2 + 0.1, -d / 2 + 0.1, w / 2 - 0.1, -d / 2 + 0.48, 0.5, 0.6, 'main'), box(-w / 2 + 0.02, -d / 2 + 0.7, w / 2 - 0.02, d / 2 - 0.02, 0.5, 0.53, 'soft')],
  'wardrobe': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'wood'), ln([0, d / 2, 0.05], [0, d / 2, h - 0.05]), ln([-w / 2, d / 2, 0.08], [0, d / 2 + 0.5, 0.08], true), ln([w / 2, d / 2, 0.08], [0, d / 2 + 0.5, 0.08], true)],
  'nightstand': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'wood'), cyl(0, -0.05, 0.08, h, h + 0.32, 'soft2', { np: true })],
  'sofa-3': (w, d) => sofa(w, d), 'sofa-2': (w, d) => sofa(w, d), 'armchair': (w, d) => sofa(w, d, 1),
  'coffee-table': (w, d, h) => tableTop(w, d, h),
  'rug': (w, d) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, 0.012, 'rug')],
  'tv-unit': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'wood'), box(-0.62, -d / 2 + 0.12, 0.62, -d / 2 + 0.16, h + 0.15, h + 0.85, 'metal', { np: true })],
  'dining-table-4': (w, d) => [...tableTop(w, d), ...sideChairs(w, d, 4)],
  'dining-table-6': (w, d) => [...tableTop(w, d), ...sideChairs(w, d, 6)],
  'long-table': (w, d) => [...tableTop(w, d), ...sideChairs(w, d, 10)],
  'cafe-table-2': (w, d) => [box(-w / 2, -d / 2, w / 2, d / 2, 0.71, 0.75, 'wood'), cyl(0, 0, 0.04, 0, 0.71, 'metal', { np: true }), cyl(0, 0, 0.2, 0, 0.02, 'metal', { np: true }), ...chairParts(0, d / 2 + 0.3, 180), ...chairParts(0, -d / 2 - 0.3, 0)],
  'round-table-4': (w) => { const o = tableTop(w, w, 0.75, true); for (let i = 0; i < 4; i++) { const a = i * 90 + 45, r = w / 2 + 0.32; o.push(...chairParts(Math.sin(a * deg) * -r, Math.cos(a * deg) * r, 180 + a)); } return o; },
  'bar-counter': (w, d, h) => { const o = [box(-w / 2, -d / 2, w / 2, d / 2 - 0.05, 0, h - 0.05, 'wood'), box(-w / 2 - 0.05, -d / 2 - 0.05, w / 2 + 0.05, d / 2 + 0.15, h - 0.05, h, 'main'), box(-w / 2 + 0.3, -d / 2 + 0.1, -w / 2 + 0.75, -d / 2 + 0.45, h, h + 0.42, 'metal', { np: true }), cyl(w / 2 - 0.5, -0.05, 0.12, h, h + 0.02, 'dark', { np: true })]; const n = Math.max(1, Math.floor(w / 0.6)); for (let i = 0; i < n; i++) o.push(...chairParts(-w / 2 + (i + 0.5) * w / n, d / 2 + 0.38, 0, true)); return o; },
  'stool': () => chairParts(0, 0, 0, true),
  'desk': (w, d) => [box(-w / 2, -d / 2, w / 2, d / 2, 0.71, 0.75, 'wood'), box(-w / 2, -d / 2, -w / 2 + 0.03, d / 2, 0, 0.71, 'wood', { np: true }), box(w / 2 - 0.03, -d / 2, w / 2, d / 2, 0, 0.71, 'wood', { np: true }), box(-0.3, -d / 2 + 0.06, 0.3, -d / 2 + 0.09, 0.85, 1.2, 'metal', { np: true }), box(-0.04, -d / 2 + 0.07, 0.04, -d / 2 + 0.13, 0.75, 0.85, 'metal', { np: true }), ...chairParts(0, d / 2 + 0.25, 180)],
  'desk-bench-4': (w, d) => { const o = [box(-w / 2, -d / 2, w / 2, d / 2, 0.71, 0.75, 'wood'), box(-w / 2 + 0.05, -0.02, w / 2 - 0.05, 0.02, 0.75, 1.15, 'soft'), box(-w / 2, -0.05, -w / 2 + 0.04, 0.05, 0, 0.71, 'metal', { np: true }), box(w / 2 - 0.04, -0.05, w / 2, 0.05, 0, 0.71, 'metal', { np: true }), box(-0.02, -0.05, 0.02, 0.05, 0, 0.71, 'metal', { np: true })]; for (const x of [-w / 4, w / 4]) { o.push(...chairParts(x, d / 2 + 0.3, 180), ...chairParts(x, -d / 2 - 0.3, 0)); o.push(box(x - 0.28, 0.08, x + 0.28, 0.1, 0.8, 1.12, 'metal', { np: true }), box(x - 0.28, -0.1, x + 0.28, -0.08, 0.8, 1.12, 'metal', { np: true })); } return o; },
  'bookshelf': (w, d, h) => shelving(w, d, h, 5),
  'display-shelf': (w, d, h) => [...shelving(w, d, h, 4), box(-w / 2 + 0.2, -d / 2 + 0.06, -w / 2 + 0.38, -d / 2 + 0.22, 0.6, 0.85, 'accent', { np: true }), cyl(0.3, 0, 0.08, 1.12, 1.4, 'soft', { np: true }), box(w / 2 - 0.5, -d / 2 + 0.06, w / 2 - 0.2, -d / 2 + 0.26, 1.64, 1.72, 'soft', { np: true })],
  'display-plinth': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h), cyl(0, 0, 0.12, h, h + 0.38, 'accent', { np: true })],
  'kitchen-run': (w, d, h) => { const o = [box(-w / 2, -d / 2, w / 2, d / 2 - 0.03, 0, h - 0.04, 'main'), box(-w / 2, -d / 2, w / 2, d / 2, h - 0.04, h, 'wood'), box(-w / 2, -d / 2, w / 2, -d / 2 + 0.35, 1.45, 2.2, 'main', { np: true }), box(-w / 2 + 0.55, -0.18, -w / 2 + 1.15, 0.2, h - 0.002, h + 0.002, 'dark')]; for (const [x, y] of [[0.75, -0.12], [1.05, -0.12], [0.75, 0.14], [1.05, 0.14]]) o.push(cyl(x, y, 0.09, h, h + 0.008, 'dark')); for (let i = 1; i < 5; i++) o.push(ln([-w / 2 + i * w / 5, d / 2 - 0.03, 0.08], [-w / 2 + i * w / 5, d / 2 - 0.03, h - 0.06])); return o; },
  'kitchen-island': (w, d, h) => [box(-w / 2 + 0.05, -d / 2 + 0.05, w / 2 - 0.05, d / 2 - 0.25, 0, h - 0.04, 'main'), box(-w / 2, -d / 2, w / 2, d / 2, h - 0.04, h, 'wood'), ...chairParts(-0.45, d / 2 + 0.2, 0, true), ...chairParts(0.45, d / 2 + 0.2, 0, true)],
  'fridge': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'main'), ln([-w / 2, d / 2, 1.15], [w / 2, d / 2, 1.15]), ln([w / 2 - 0.08, d / 2, 1.25], [w / 2 - 0.08, d / 2, 1.6])],
  'wc': (w, d) => [box(-w / 2, -d / 2, w / 2, -d / 2 + 0.18, 0, 0.8, 'main'), { poly: circP(0, 0.08, w / 2 - 0.01, 14, d / 2 - 0.1), z: [0, 0.4], c: 'main', smooth: true }],
  'basin': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h - 0.05, 'wood'), box(-w / 2, -d / 2, w / 2, d / 2, h - 0.05, h, 'main'), { poly: circP(0, 0.03, 0.2, 14, 0.14), z: [h, h + 0.004], c: 'dark', smooth: true }, box(-w / 2 + 0.05, -d / 2, w / 2 - 0.05, -d / 2 + 0.02, 1.15, 1.85, 'glass', { np: true })],
  'bathtub': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'main'), { poly: circP(0, 0, w / 2 - 0.1, 18, d / 2 - 0.08), z: [h, h + 0.004], c: 'water', smooth: true }],
  'shower': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, 0.05, 'main'), box(-w / 2, d / 2 - 0.02, w / 2, d / 2, 0.05, h, 'glass'), cyl(0, -d / 2 + 0.15, 0.1, h - 0.1, h - 0.08, 'metal', { np: true }), ln([-w / 2, -d / 2, 0.06], [w / 2, d / 2, 0.06], true), ln([w / 2, -d / 2, 0.06], [-w / 2, d / 2, 0.06], true)],
  'washer': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'main'), cyl(0, d / 2, 0.2, 0.3, 0.32, 'dark', { np: true })],
  'plant': (w) => [cyl(0, 0, w * 0.32, 0, 0.42, 'wood'), { poly: circP(0, 0, w / 2, 9), z: [0.42, 1.15], c: 'green', smooth: true, np: true }, { poly: circP(0.02, -0.03, w * 0.36, 9), z: [1.15, 1.3], c: 'green', smooth: true, np: true }],
  'tree-small': (w) => [cyl(0, 0, 0.55, 0, 0.35, 'main'), cyl(0, 0, 0.45, 0.35, 0.36, 'green', { np: true })],
  'planter': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'main'), box(-w / 2 + 0.04, -d / 2 + 0.04, w / 2 - 0.04, d / 2 - 0.04, h, h + 0.25, 'green', { np: true })],
  'bench': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, h - 0.05, h, 'wood'), box(-w / 2 + 0.1, -d / 2 + 0.05, -w / 2 + 0.15, d / 2 - 0.05, 0, h - 0.05, 'wood', { np: true }), box(w / 2 - 0.15, -d / 2 + 0.05, w / 2 - 0.1, d / 2 - 0.05, 0, h - 0.05, 'wood', { np: true })],
  'piano': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2 - 0.25, 0, h, 'metal'), box(-w / 2, d / 2 - 0.25, w / 2, d / 2, 0.68, 0.76, 'metal'), box(-w / 2 + 0.05, d / 2 - 0.24, w / 2 - 0.05, d / 2 - 0.08, 0.76, 0.78, 'main', { np: true }), box(-0.4, d / 2 + 0.15, 0.4, d / 2 + 0.5, 0.45, 0.5, 'wood', { np: true })],
  'reception-desk': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h, 'accent'), box(w / 2 - 0.6, d / 2, w / 2, d / 2 + 0.8, 0, h, 'accent'), box(-w / 2, -d / 2 - 0.05, w / 2, -d / 2 + 0.25, 0.72, 0.76, 'main', { np: true })],
  'counter-display': (w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h - 0.1, 'wood'), box(-w / 2, -d / 2, w / 2, d / 2, h - 0.1, h + 0.35, 'glass'), box(-w / 2 + 0.1, -0.15, w / 2 - 0.1, 0.15, h - 0.1 + 0.15, h - 0.1 + 0.17, 'main', { np: true })],
  'curtain': (w, d, h) => { const n = Math.max(6, Math.round(w / 0.25)); const pts = []; for (let i = 0; i <= n; i++) pts.push([-w / 2 + i * w / n, (i % 2 ? 1 : -1) * d / 2]); const poly = [...pts, ...pts.slice().reverse().map(([x, y]) => [x, y + 0.03])]; return [{ poly, z: [0.02, h], c: 'accent' }]; }
};
function sofa(w, d, single) {
  const arm = single ? 0.14 : 0.16; const o = [box(-w / 2, -d / 2, w / 2, d / 2, 0, 0.22, 'main'), box(-w / 2, -d / 2, w / 2, -d / 2 + 0.2, 0.22, 0.8, 'soft'), box(-w / 2, -d / 2, -w / 2 + arm, d / 2, 0.22, 0.62, 'soft'), box(w / 2 - arm, -d / 2, w / 2, d / 2, 0.22, 0.62, 'soft')];
  const n = single ? 1 : Math.max(2, Math.round((w - 2 * arm) / 0.62)); const cw = (w - 2 * arm) / n;
  for (let i = 0; i < n; i++) o.push(box(-w / 2 + arm + i * cw + 0.01, -d / 2 + 0.2, -w / 2 + arm + (i + 1) * cw - 0.01, d / 2 - 0.02, 0.22, 0.42, 'soft2'));
  return o;
}

// Transform furniture to plan space parts
function furnParts(f) {
  const L = LIB[f.type] || { w: 1, d: 1, h: 1 }; const D = AC.dims(f);
  const gen = FURN[f.type] || ((w, d, h) => [box(-w / 2, -d / 2, w / 2, d / 2, 0, h)]);
  const raw = gen(D.w, D.d, D.h);
  const r = (f.rot || 0) * deg, c = Math.cos(r), s = Math.sin(r);
  const T = ([x, y]) => [f.x + x * c - y * s, f.y + x * s + y * c];
  return raw.map((p) => p.line ? { line: p.line.map(([x, y, z]) => [...T([x, y]), z]), plan: p.plan } : Object.assign({}, p, { poly: p.poly.map(T) }));
}

// Plan symbol icon for the library palette (normalised SVG)
function libIcon(type) {
  const f = { type, x: 0, y: 0, rot: 0 }; const parts = furnParts(f).filter(p => p.poly && !p.np);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const p of parts) for (const [x, y] of p.poly) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); }
  const pad = 0.12, w = x1 - x0 + pad * 2, h = y1 - y0 + pad * 2, sw = Math.max(w, h) / 40;
  const paths = parts.map(p => `<path d="M${p.poly.map(q => q.map(v => v.toFixed(3)).join(' ')).join('L')}Z" fill="none" stroke="currentColor" stroke-width="${sw.toFixed(3)}"/>`).join('');
  return `<svg viewBox="${x0 - pad} ${y0 - pad} ${w} ${h}" aria-hidden="true">${paths}</svg>`;
}
