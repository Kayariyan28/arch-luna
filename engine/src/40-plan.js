// ===== 2D plan sheet (true-scale SVG, metres; 1:100 → 1 m = 10 mm paper) =====
const PL = { vb: null, key: null };
const pathD = (poly) => 'M' + poly.map(([x, y]) => x.toFixed(3) + ' ' + y.toFixed(3)).join('L') + 'Z';
const ptsS = (poly) => poly.map(([x, y]) => x.toFixed(3) + ',' + y.toFixed(3)).join(' ');

R.plan = function drawPlan() {
  const svg = $('#plan'); const st = ST(); const rp = S.rp; const lv = lvById(S.level); if (!lv) return;
  const li = levelIndex(rp, lv.id);
  const paper = st.sky === 'clouds' ? mix(st.bg2, '#ffffff', 0.55) : (st.bg2 || st.bg), ink = st.planInk || st.edgeCut, thin = st.furnitureEdge || st.edge;
  const poche = Math.abs(lum(st.poche) - lum(paper)) < 0.12 ? ink : st.poche; const muted = mix(ink, paper, 0.55), faint = mix(ink, paper, 0.8);
  const font = { mono: "'IBM Plex Mono',monospace", display: "'Inter Tight',sans-serif", serif: "'IBM Plex Serif',serif", ui: "'IBM Plex Sans',sans-serif" }[st.labelFont] || "'IBM Plex Sans',sans-serif";
  const ob = AC.bbox(lv.outline); const win = { x0: ob.x0 - 4.6, y0: ob.y0 - 4.0, x1: ob.x1 + 3.2, y1: ob.y1 + 5.2 };
  const TW = 8.2, M = 0.8; const sheet = { x0: win.x0 - M, y0: win.y0 - M, x1: win.x1 + TW + M, y1: Math.max(win.y1 + M, win.y0 + 24) };
  const sw = (mmv) => (mmv / 10).toFixed(3); // paper mm → metres at 1:100
  const out = [];
  const T = (x, y, s, size = 0.22, o = {}) => `<text x="${x.toFixed(3)}" y="${y.toFixed(3)}" font-size="${size}" fill="${o.fill || ink}" font-family="${o.font || font}" font-weight="${o.w || 400}" text-anchor="${o.a || 'start'}"${o.rot ? ` transform="rotate(${o.rot} ${x.toFixed(3)} ${y.toFixed(3)})"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}>${esc(s)}</text>`;
  out.push(`<rect x="${sheet.x0}" y="${sheet.y0}" width="${sheet.x1 - sheet.x0}" height="${sheet.y1 - sheet.y0}" fill="${paper}"/>`);
  out.push(`<defs><clipPath id="dw"><rect x="${win.x0}" y="${win.y0}" width="${win.x1 - win.x0}" height="${win.y1 - win.y0}"/></clipPath>
    <pattern id="p-tile" width="0.6" height="0.6" patternUnits="userSpaceOnUse"><path d="M0.6 0V0.6M0 0.6H0.6" stroke="${faint}" stroke-width="${sw(0.13)}" fill="none"/></pattern>
    <pattern id="p-stone" width="0.6" height="0.8" patternUnits="userSpaceOnUse"><path d="M0 0.4H0.6M0 0.8H0.6M0.3 0V0.4M0 0.4V0.8" stroke="${faint}" stroke-width="${sw(0.13)}" fill="none"/></pattern>
    <pattern id="p-timber" width="1.8" height="0.18" patternUnits="userSpaceOnUse"><path d="M0 0.18H1.8M1.2 0V0.18" stroke="${faint}" stroke-width="${sw(0.1)}" fill="none"/></pattern>
    <pattern id="p-tatami" width="1.8" height="1.8" patternUnits="userSpaceOnUse"><path d="M0 0H1.8V1.8H0ZM0.9 0V0.9M0 0.9H1.8M0.9 0.9V1.8" stroke="${muted}" stroke-width="${sw(0.13)}" fill="none"/></pattern>
    <pattern id="p-grass" width="0.5" height="0.5" patternUnits="userSpaceOnUse"><path d="M0.1 0.2l0.05 -0.08l0.05 0.08M0.32 0.42l0.05 -0.08l0.05 0.08" stroke="${muted}" stroke-width="${sw(0.1)}" fill="none"/></pattern>
    <pattern id="p-concrete" width="0.9" height="0.9" patternUnits="userSpaceOnUse"><circle cx="0.2" cy="0.3" r="0.012" fill="${faint}"/><circle cx="0.62" cy="0.7" r="0.01" fill="${faint}"/><path d="M0.5 0.2l0.04 0.03l-0.05 0.02z" fill="${faint}"/></pattern>
    <pattern id="p-hatch" width="0.4" height="0.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V0.4" stroke="${faint}" stroke-width="${sw(0.13)}"/></pattern>
  </defs>`);
  out.push(`<rect x="${sheet.x0 + 0.25}" y="${sheet.y0 + 0.25}" width="${sheet.x1 - sheet.x0 - 0.5}" height="${sheet.y1 - sheet.y0 - 0.5}" fill="none" stroke="${ink}" stroke-width="${sw(0.5)}"/>`);
  out.push(`<g clip-path="url(#dw)">`);
  // context
  if (S.view.layers.context) {
    for (const c of (rp.site.context || [])) {
      if (c.type === 'building') out.push(`<path d="${pathD(c.footprint)}" fill="url(#p-hatch)" stroke="${muted}" stroke-width="${sw(0.18)}"/>`);
      if (c.type === 'street' && li === 0) { const [x0, y0, x1, y1] = c.rect, fp = c.footpath || 1.2; out.push(`<path d="M${x0} ${y0 + fp}H${x1}M${x0} ${y1}H${x1}" stroke="${muted}" stroke-width="${sw(0.25)}"/><path d="M${x0} ${(y0 + fp + y1) / 2}H${x1}" stroke="${faint}" stroke-width="${sw(0.18)}" stroke-dasharray="1.5 1"/>`); out.push(T((win.x0 + win.x1) / 2 - 2, (y0 + fp + y1) / 2 - 0.15, (c.name || 'STREET').toUpperCase(), 0.24, { fill: muted, ls: 0.06 })); }
    }
    if (rp.site.boundary) out.push(`<path d="${pathD(rp.site.boundary)}" fill="none" stroke="${muted}" stroke-width="${sw(0.25)}" stroke-dasharray="0.8 0.2 0.1 0.2"/>`);
  }
  // rooms (fill + pattern + zone tint)
  for (const r of lv.rooms) {
    const zc = st.zoneColors && st.zoneColors[r.zone]; const sel = S.sel && S.sel.kind === 'room' && S.sel.id === r.id;
    out.push(`<g data-k="room" data-id="${esc(r.id)}"><path d="${pathD(r.polygon)}" fill="${sel ? mix(paper, st.accent, 0.22) : zc ? mix(paper, zc, 0.35) : paper}"/>`);
    const pat = { tile: 'p-tile', stone: 'p-stone', timber: 'p-timber', deck: 'p-timber', tatami: 'p-tatami', grass: 'p-grass', concrete: 'p-concrete' }[r.finish];
    if (pat) out.push(`<path d="${pathD(r.polygon)}" fill="url(#${pat})" pointer-events="none"/>`);
    out.push(`</g>`);
  }
  // voids
  for (const v of (lv.voids || [])) { const b = AC.bbox(v); out.push(`<path d="${pathD(v)}" fill="${paper}" stroke="${muted}" stroke-width="${sw(0.18)}" stroke-dasharray="0.25 0.12"/><path d="M${b.x0} ${b.y0}L${b.x1} ${b.y1}M${b.x1} ${b.y0}L${b.x0} ${b.y1}" stroke="${faint}" stroke-width="${sw(0.13)}"/>`); out.push(T((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2 + 0.08, 'VOID', 0.2, { a: 'middle', fill: muted, ls: 0.08, font: "'IBM Plex Mono',monospace" })); }
  // overhead: roof eaves on top level (dashed)
  if (li === rp.levels.length - 1) for (const r of (rp.roofs || [])) { const [x0, y0, x1, y1] = r.rect, o = r.overhang || 0; out.push(`<rect x="${x0 - o}" y="${y0 - o}" width="${x1 - x0 + 2 * o}" height="${y1 - y0 + 2 * o}" fill="none" stroke="${muted}" stroke-width="${sw(0.18)}" stroke-dasharray="0.4 0.2"/>`); if (r.type === 'gable') { const m = r.ridge === 'y' ? `M${(x0 + x1) / 2} ${y0 - o}V${y1 + o}` : `M${x0 - o} ${(y0 + y1) / 2}H${x1 + o}`; out.push(`<path d="${m}" stroke="${faint}" stroke-width="${sw(0.18)}" stroke-dasharray="0.8 0.2 0.1 0.2"/>`); } }
  // stair from level below arriving here (DN)
  const below = rp.levels[li - 1]; if (below) for (const s of below.stairs.filter(s => s.to === lv.id)) out.push(stairPlan(s, below, ink, muted, faint, sw, T, true));
  // furniture
  if (S.view.layers.furniture) for (const f of lv.furniture) {
    const sel = S.sel && S.sel.kind === 'furn' && S.sel.id === f.id; const col = sel ? (st.accent2 || st.accent) : thin; const parts = furnParts(f);
    let g = `<g data-k="furn" data-id="${esc(f.id)}" class="fu" style="cursor:move">`;
    for (const p of parts) {
      if (p.line) { if (p.plan) g += `<path d="M${p.line[0][0]} ${p.line[0][1]}L${p.line[1][0]} ${p.line[1][1]}" stroke="${col}" stroke-width="${sw(0.1)}" stroke-dasharray="0.08 0.06"/>`; continue; }
      if (p.np) continue; const low = p.z[1] < 0.05;
      g += `<path d="${pathD(p.poly)}" fill="${low ? 'none' : (p.c === 'glass' ? 'none' : paper)}" fill-opacity="${low ? 0 : 0.92}" stroke="${col}" stroke-width="${sw(sel ? 0.35 : low ? 0.1 : 0.18)}"${low ? ' stroke-dasharray="0.12 0.08"' : ''}/>`;
    }
    if (f.type === 'tree-small') g += `<circle cx="${f.x}" cy="${f.y}" r="1.6" fill="none" stroke="${col}" stroke-width="${sw(0.18)}" stroke-dasharray="0.2 0.12"/>`;
    out.push(g + `<rect x="${f.x - 0.05}" y="${f.y - 0.05}" width="0.1" height="0.1" fill="transparent"/></g>`);
  }
  // stairs
  for (const s of lv.stairs) out.push(stairPlan(s, lv, ink, muted, faint, sw, T, false));
  // glass + low walls
  for (const w of lv.walls) {
    if (w.type !== 'glass') continue; const F = wallFrame(w);
    const a = segPoly(F, 0, F.L, 0.035, -0.035); out.push(`<g data-k="wall" data-id="${esc(w.id)}"><path d="M${a[0]}L${a[1]}M${a[3]}L${a[2]}" stroke="${ink}" stroke-width="${sw(0.18)}"/><path d="M${segPoly(F, 0, F.L, 0, 0)[0]}L${segPoly(F, 0, F.L, 0, 0)[1]}" stroke="${muted}" stroke-width="${sw(0.1)}"/>`);
    const n = Math.max(1, Math.round(F.L / 1.3)); for (let i = 0; i <= n; i++) { const q = segPoly(F, i * F.L / n - 0.025, i * F.L / n + 0.025, 0.05, -0.05); out.push(`<path d="${pathD(q)}" fill="${ink}"/>`); }
    out.push('</g>');
  }
  // poché (union of walls crossing 1.2 m cut)
  const cut = planCut(rp, lv, 1.2);
  for (const sp of cut) out.push(`<path d="${pathD(sp.outer)}${sp.holes.map(h => pathD(h)).join('')}" fill="${poche}" fill-rule="evenodd" stroke="${ink}" stroke-width="${sw(0.5)}"/>`);
  // wall hit targets (transparent) for selection
  for (const w of lv.walls) { if (w.type === 'glass') continue; const F = wallFrame(w); const sel = S.sel && S.sel.kind === 'wall' && S.sel.id === w.id; out.push(`<path data-k="wall" data-id="${esc(w.id)}" d="${pathD(segPoly(F, 0, F.L, (w.t || 0.15) / 2, -(w.t || 0.15) / 2))}" fill="transparent" stroke="${sel ? st.accent2 || st.accent : 'none'}" stroke-width="${sw(0.6)}"/>`); }
  // openings
  for (const op of lv.openings) { const w = lv.walls.find(x => x.id === op.wall); if (w) out.push(openingPlan(lv, w, op, ink, muted, paper, sw, S.sel && S.sel.kind === 'opening' && S.sel.id === op.id ? (st.accent2 || st.accent) : null)); }
  // circulation
  if (S.view.layers.circulation) for (const p of (lv.circulation || [])) out.push(`<polyline points="${ptsS(p)}" fill="none" stroke="${st.circulation}" stroke-width="${sw(0.5)}" stroke-dasharray="0.06 0.14" stroke-linecap="round"/>`);
  out.push('</g>');
  // grid
  const G = rp.grid || { x: [], y: [] }; const gy0 = ob.y0 - 3.2, gy1 = ob.y1 + 4.4, gx0 = ob.x0 - 3.7, gx1 = ob.x1 + 1.9;
  for (const g of G.x) { out.push(`<path d="M${g.pos} ${gy0 + 0.4}V${gy1 - 0.4}" stroke="${muted}" stroke-width="${sw(0.13)}" stroke-dasharray="0.8 0.15 0.1 0.15"/>`); for (const y of [gy0, gy1]) out.push(`<circle cx="${g.pos}" cy="${y}" r="0.4" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.25)}"/>` + T(g.pos, y + 0.12, g.id, 0.32, { a: 'middle', w: 600 })); }
  for (const g of G.y) { out.push(`<path d="M${gx0 + 0.4} ${g.pos}H${gx1 - 0.4}" stroke="${muted}" stroke-width="${sw(0.13)}" stroke-dasharray="0.8 0.15 0.1 0.15"/>`); for (const x of [gx0, gx1]) out.push(`<circle cx="${x}" cy="${g.pos}" r="0.4" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.25)}"/>` + T(x, g.pos + 0.12, g.id, 0.32, { a: 'middle', w: 600 })); }
  // dimensions
  if (S.view.layers.dims) {
    const ext = lv.walls.filter(w => w.type === 'exterior');
    const onLine = (axis, v) => ext.filter(w => Math.abs(w.a[axis] - v) < 0.01 && Math.abs(w.b[axis] - v) < 0.01);
    const opsPts = (walls, axis) => { const pts = []; for (const w of walls) { const F = wallFrame(w); for (const o of lv.openings.filter(o => o.wall === w.id)) for (const s of [o.at - o.w / 2, o.at + o.w / 2]) pts.push(w.a[axis] + F.u[axis] * s); } return pts; };
    const xs = (pts) => [...new Set([ob.x0, ob.x1, ...pts].map(v => +v.toFixed(3)))].sort((a, b) => a - b);
    const ys = (pts) => [...new Set([ob.y0, ob.y1, ...pts].map(v => +v.toFixed(3)))].sort((a, b) => a - b);
    out.push(dimChain(xs(opsPts(onLine(1, ob.y1), 0)), ob.y1 + 1.0, 'h', ob.y1 + 0.2, ink, sw, T));
    out.push(dimChain(xs(G.x.map(g => g.pos)), ob.y1 + 1.8, 'h', ob.y1 + 0.2, ink, sw, T));
    out.push(dimChain([ob.x0, ob.x1], ob.y1 + 2.6, 'h', ob.y1 + 0.2, ink, sw, T));
    out.push(dimChain(xs(opsPts(onLine(1, ob.y0), 0)), ob.y0 - 1.0, 'h', ob.y0 - 0.2, ink, sw, T));
    out.push(dimChain(ys(G.y.map(g => g.pos)), ob.x0 - 1.2, 'v', ob.x0 - 0.2, ink, sw, T));
    out.push(dimChain([ob.y0, ob.y1], ob.x0 - 2.0, 'v', ob.x0 - 0.2, ink, sw, T));
  }
  // tags
  for (const r of lv.rooms) {
    const b = AC.bbox(r.polygon); const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2; const k = clamp(Math.min(b.w, b.h) / 3, 0.62, 1);
    const fx = lv.furniture.some(f => Math.hypot(f.x - cx, f.y - cy) < 0.9) ? cy - Math.min(1.1, b.h / 2 - 0.5) : cy;
    out.push(`<g data-k="room" data-id="${esc(r.id)}" style="cursor:pointer">` + T(cx, fx - 0.1 * k, r.name.toUpperCase(), 0.25 * k, { a: 'middle', w: 600, ls: 0.03 }) + T(cx, fx + 0.22 * k, `${r.no || ''}  ·  ${fmt(AC.area(r.polygon), 1)} m²`, 0.19 * k, { a: 'middle', font: "'IBM Plex Mono',monospace" }) + T(cx, fx + 0.46 * k, (r.finish || '').toUpperCase(), 0.15 * k, { a: 'middle', fill: muted, ls: 0.06, font: "'IBM Plex Mono',monospace" }) + '</g>');
  }
  for (const op of lv.openings) {
    const w = lv.walls.find(x => x.id === op.wall); if (!w) continue; const F = wallFrame(w); const side = -outerSide(lv, w); const p = segPoly(F, op.at, op.at, side * 0.62, side * 0.62)[0];
    const isDoor = ['door', 'double', 'sliding'].includes(op.type);
    const shape = isDoor ? `<circle cx="${p[0]}" cy="${p[1]}" r="0.23" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.18)}"/>` : `<path d="${pathD([0, 1, 2, 3, 4, 5].map(i => [p[0] + Math.cos(i * Math.PI / 3) * 0.26, p[1] + Math.sin(i * Math.PI / 3) * 0.26]))}" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.18)}"/>`;
    out.push(`<g data-k="opening" data-id="${esc(op.id)}" style="cursor:pointer">${shape}${T(p[0], p[1] + 0.06, op.tag || op.id, 0.15, { a: 'middle', w: 600, font: "'IBM Plex Mono',monospace" })}</g>`);
  }
  // annotations keynotes
  for (const a of (rp.annotations || []).filter(a => a.level === lv.id)) out.push(`<circle cx="${a.at[0]}" cy="${a.at[1]}" r="0.24" fill="${ink}"/>` + T(a.at[0], a.at[1] + 0.07, String(a.n), 0.2, { a: 'middle', fill: paper, w: 600, font: "'IBM Plex Mono',monospace" }));
  // FFL datum
  const dp = [ob.x0 + 0.6, ob.y1 - 0.7]; out.push(`<circle cx="${dp[0]}" cy="${dp[1]}" r="0.18" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.18)}"/><path d="M${dp[0]} ${dp[1] - 0.18}A0.18 0.18 0 0 1 ${dp[0] + 0.18} ${dp[1]}L${dp[0]} ${dp[1]}Z M${dp[0]} ${dp[1] + 0.18}A0.18 0.18 0 0 1 ${dp[0] - 0.18} ${dp[1]}L${dp[0]} ${dp[1]}Z" fill="${ink}"/>` + T(dp[0] + 0.3, dp[1] + 0.07, `FFL ${lv.elevation >= 0 ? '+' : ''}${fmt(lv.elevation, 3)}`, 0.19, { font: "'IBM Plex Mono',monospace", w: 500 }));
  // section markers
  const secA = S.view.section.on && S.view.section.axis === 'x' ? S.view.section.pos : 1.6, secB = S.view.section.on && S.view.section.axis === 'y' ? S.view.section.pos : 10.2;
  out.push(secMarker([secA, ob.y0 - 2.4], [secA, ob.y1 + 3.4], 'A', [1, 0], ink, paper, sw, T), secMarker([ob.x0 - 2.9, secB], [ob.x1 + 1.2, secB], 'B', [0, -1], ink, paper, sw, T));
  // title block
  out.push(titleBlock({ x0: win.x1 + 0.3, y0: sheet.y0 + 0.25, x1: sheet.x1 - 0.25, y1: sheet.y1 - 0.25 }, lv, li, ink, muted, faint, paper, st, sw, T));
  svg.setAttribute('data-sheet', JSON.stringify(sheet));
  svg.innerHTML = out.join('');
  const key = lv.id + '|' + S.view.style; if (!PL.vb || PL.key !== lv.id) { PL.vb = [sheet.x0 - 0.5, sheet.y0 - 0.5, sheet.x1 - sheet.x0 + 1, sheet.y1 - sheet.y0 + 1]; PL.key = lv.id; } void key;
  svg.setAttribute('viewBox', PL.vb.join(' ')); svg.style.background = mix(paper, '#000000', 0.06);
};

function dimChain(pts, at, dir, from, ink, sw, T) {
  if (pts.length < 2) return ''; let s = '';
  const tick = (x, y) => `<path d="M${x - 0.12} ${y + 0.12}L${x + 0.12} ${y - 0.12}" stroke="${ink}" stroke-width="${sw(0.35)}"/>`;
  if (dir === 'h') {
    s += `<path d="M${pts[0] - 0.25} ${at}H${pts[pts.length - 1] + 0.25}" stroke="${ink}" stroke-width="${sw(0.13)}"/>`;
    for (const x of pts) s += `<path d="M${x} ${from}V${at + (at > from ? 0.2 : -0.2)}" stroke="${ink}" stroke-width="${sw(0.1)}"/>` + tick(x, at);
    for (let i = 1; i < pts.length; i++) { const d = pts[i] - pts[i - 1]; if (d < 0.05) continue; s += T((pts[i] + pts[i - 1]) / 2, at - 0.09, mm(d), d < 0.6 ? 0.13 : 0.18, { a: 'middle', font: "'IBM Plex Mono',monospace" }); }
  } else {
    s += `<path d="M${at} ${pts[0] - 0.25}V${pts[pts.length - 1] + 0.25}" stroke="${ink}" stroke-width="${sw(0.13)}"/>`;
    for (const y of pts) s += `<path d="M${from} ${y}H${at + (at > from ? 0.2 : -0.2)}" stroke="${ink}" stroke-width="${sw(0.1)}"/>` + tick(at, y);
    for (let i = 1; i < pts.length; i++) { const d = pts[i] - pts[i - 1]; if (d < 0.05) continue; s += T(at - 0.09, (pts[i] + pts[i - 1]) / 2, mm(d), d < 0.6 ? 0.13 : 0.18, { a: 'middle', rot: -90, font: "'IBM Plex Mono',monospace" }); }
  }
  return s;
}
function secMarker(a, b, id, dir, ink, paper, sw, T) {
  let s = `<path d="M${a[0]} ${a[1]}L${b[0]} ${b[1]}" stroke="${ink}" stroke-width="${sw(0.18)}" stroke-dasharray="1 0.2 0.15 0.2" opacity=".6"/>`;
  for (const p of [a, b]) { s += `<circle cx="${p[0]}" cy="${p[1]}" r="0.42" fill="${paper}" stroke="${ink}" stroke-width="${sw(0.35)}"/><path d="M${p[0] + dir[0] * 0.42 - dir[1] * 0.3} ${p[1] + dir[1] * 0.42 + dir[0] * 0.3}L${p[0] + dir[0] * 0.85} ${p[1] + dir[1] * 0.85}L${p[0] + dir[0] * 0.42 + dir[1] * 0.3} ${p[1] + dir[1] * 0.42 - dir[0] * 0.3}Z" fill="${ink}"/>` + T(p[0], p[1] - 0.02, id, 0.28, { a: 'middle', w: 700 }) + T(p[0], p[1] + 0.25, 'A-301', 0.12, { a: 'middle', font: "'IBM Plex Mono',monospace" }); }
  return s;
}
function openingPlan(lv, w, op, ink, muted, paper, sw, hl) {
  const F = wallFrame(w), t = w.t || 0.15, a = op.at - op.w / 2, b = op.at + op.w / 2; const col = hl || ink; let s = `<g data-k="opening" data-id="${esc(op.id)}">`;
  const P = (sv, o) => [F.a[0] + F.u[0] * sv + F.n[0] * o, F.a[1] + F.u[1] * sv + F.n[1] * o];
  const L = (p, q, wmm, extra = '') => `<path d="M${p[0].toFixed(3)} ${p[1].toFixed(3)}L${q[0].toFixed(3)} ${q[1].toFixed(3)}" stroke="${col}" stroke-width="${sw(wmm)}"${extra}/>`;
  if (['window', 'glazing', 'lattice'].includes(op.type)) {
    s += `<path d="${pathD([P(a, t / 2), P(b, t / 2), P(b, -t / 2), P(a, -t / 2)])}" fill="${paper}"/>`;
    s += L(P(a, t / 2), P(b, t / 2), 0.18) + L(P(a, -t / 2), P(b, -t / 2), 0.18) + L(P(a, 0.015), P(b, 0.015), 0.13) + L(P(a, -0.015), P(b, -0.015), 0.13) + L(P(a, t / 2), P(a, -t / 2), 0.25) + L(P(b, t / 2), P(b, -t / 2), 0.25);
    if (op.type === 'lattice') { const o = outerSide(lv, w) * (t / 2 + 0.05); for (let v = a + 0.06; v < b; v += 0.09) s += L(P(v, o - 0.03), P(v, o + 0.03), 0.13); s += L(P(a, o), P(b, o), 0.1); }
    if (op.sill) { const o = outerSide(lv, w) * (t / 2 + 0.06); s += L(P(a - 0.05, o), P(b + 0.05, o), 0.13); }
  } else if (op.type === 'door' || op.type === 'double') {
    const out = op.swing && op.swing.endsWith('out') ? -1 : 1; const leaves = op.type === 'double' ? [[a, 1], [b, -1]] : [[op.swing && op.swing.startsWith('right') ? b : a, op.swing && op.swing.startsWith('right') ? -1 : 1]]; const lw = op.type === 'double' ? op.w / 2 : op.w;
    s += L(P(a, t / 2), P(a, -t / 2), 0.25) + L(P(b, t / 2), P(b, -t / 2), 0.25);
    for (const [hs, dir] of leaves) { const H = P(hs, out * t / 2), E = [H[0] + F.n[0] * out * lw, H[1] + F.n[1] * out * lw], C = P(hs + dir * lw, out * t / 2); const cr = (E[0] - H[0]) * (C[1] - H[1]) - (E[1] - H[1]) * (C[0] - H[0]);
      s += L(H, E, 0.3) + `<path d="M${E[0].toFixed(3)} ${E[1].toFixed(3)}A${lw} ${lw} 0 0 ${cr > 0 ? 1 : 0} ${C[0].toFixed(3)} ${C[1].toFixed(3)}" fill="none" stroke="${col}" stroke-width="${sw(0.1)}"/>`; }
  } else if (op.type === 'sliding') {
    const m = (a + b) / 2; s += `<path d="${pathD([P(a, 0.035), P(m + 0.05, 0.035), P(m + 0.05, 0.005), P(a, 0.005)])}" fill="${paper}" stroke="${col}" stroke-width="${sw(0.18)}"/><path d="${pathD([P(m - 0.05, -0.005), P(b, -0.005), P(b, -0.035), P(m - 0.05, -0.035)])}" fill="${paper}" stroke="${col}" stroke-width="${sw(0.18)}"/>`;
    const q = P(m - 0.2, 0.18), r = P(m + 0.25, 0.18); s += L(q, r, 0.1) + L(r, P(m + 0.15, 0.24), 0.1) + L(r, P(m + 0.15, 0.12), 0.1);
  }
  void muted; return s + '</g>';
}
function stairPlan(s, lv, ink, muted, faint, sw, T, fromBelow) {
  const n = s.risers || 18, rz = lv.height / n; let o = `<g data-k="stair" data-id="${esc(s.id)}" opacity="${fromBelow ? 0.55 : 1}">`;
  if (s.type === 'spiral') {
    const r = s.r || 1, r0 = 0.09, a0 = (s.start || 0) * deg, swp = (s.sweep || 360) * deg; const cutI = Math.floor(1.2 / rz);
    o += `<circle cx="${s.x}" cy="${s.y}" r="${r}" fill="none" stroke="${ink}" stroke-width="${sw(0.25)}"/><circle cx="${s.x}" cy="${s.y}" r="${r0}" fill="${ink}"/>`;
    for (let i = 0; i < n; i++) { const a = a0 + swp * i / (n - 1); const dash = !fromBelow && i > cutI ? ' stroke-dasharray="0.1 0.08"' : ''; const show = fromBelow ? i > cutI : true; if (!show) continue; o += `<path d="M${s.x + Math.cos(a) * r0} ${s.y + Math.sin(a) * r0}L${s.x + Math.cos(a) * r} ${s.y + Math.sin(a) * r}" stroke="${ink}" stroke-width="${sw(0.13)}"${dash}/>`; }
    // break line + arrow on walkline
    const ab = a0 + swp * (cutI + 0.5) / (n - 1); o += `<path d="M${s.x + Math.cos(ab) * r0} ${s.y + Math.sin(ab) * r0}L${s.x + Math.cos(ab) * (r + 0.15)} ${s.y + Math.sin(ab) * (r + 0.15)}" stroke="${ink}" stroke-width="${sw(0.25)}"/>`;
    const rw = r * 0.6, pts = []; const aEnd = fromBelow ? a0 + swp : a0 + swp * Math.min(1, (cutI + 0.3) / (n - 1)); const aSt = fromBelow ? ab : a0; for (let k = 0; k <= 24; k++) { const a = aSt + (aEnd - aSt) * k / 24; pts.push([s.x + Math.cos(a) * rw, s.y + Math.sin(a) * rw]); }
    const [p1, p2] = [pts[pts.length - 2], pts[pts.length - 1]]; const d = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
    o += `<polyline points="${ptsS(pts)}" fill="none" stroke="${ink}" stroke-width="${sw(0.18)}"/><path d="M${p2[0]} ${p2[1]}L${p2[0] - Math.cos(d - 0.4) * 0.22} ${p2[1] - Math.sin(d - 0.4) * 0.22}L${p2[0] - Math.cos(d + 0.4) * 0.22} ${p2[1] - Math.sin(d + 0.4) * 0.22}Z" fill="${ink}"/>`;
    o += T(s.x, s.y + r + 0.32, fromBelow ? 'DN' : `UP  ${n}R @ ${mm(rz)}`, 0.18, { a: 'middle', w: 600, font: "'IBM Plex Mono',monospace" });
  } else {
    const len = s.len || (n - 1) * 0.27, w = s.w || 1.0, go = len / (n - 1);
    for (let i = 0; i < n; i++) { const p = rotP([[s.x - w / 2, s.y + i * go], [s.x + w / 2, s.y + i * go]], s.x, s.y, s.rot || 0); o += `<path d="M${p[0]}L${p[1]}" stroke="${ink}" stroke-width="${sw(0.13)}"/>`; }
    const outline = rotP(rectP(s.x - w / 2, s.y, s.x + w / 2, s.y + len), s.x, s.y, s.rot || 0); o += `<path d="${pathD(outline)}" fill="none" stroke="${ink}" stroke-width="${sw(0.25)}"/>`;
  }
  void muted; void faint; return o + '</g>';
}
function titleBlock(b, lv, li, ink, muted, faint, paper, st, sw, T) {
  const m = S.project.meta, w = b.x1 - b.x0; let s = `<path d="M${b.x0} ${b.y0}V${b.y1}" stroke="${ink}" stroke-width="${sw(0.35)}"/>`; let y = b.y0 + 0.9; const x = b.x0 + 0.45;
  const rule = () => { s += `<path d="M${b.x0} ${y}H${b.x1}" stroke="${ink}" stroke-width="${sw(0.18)}"/>`; y += 0.55; };
  s += T(x, y, 'ARCH LUNA', 0.42, { w: 800, font: "'Inter Tight',sans-serif", ls: 0.02 }); y += 0.42; s += T(x, y, 'KNOWLEDGE FACTORY · CONCEPT STUDIO', 0.15, { fill: muted, ls: 0.08, font: "'IBM Plex Mono',monospace" }); y += 0.5; rule();
  s += T(x, y, 'PROJECT', 0.13, { fill: muted, ls: 0.1, font: "'IBM Plex Mono',monospace" }); y += 0.5; s += T(x, y, (m.name || '').toUpperCase(), 0.4, { w: 700, font: "'Inter Tight',sans-serif" }); y += 0.42; if (m.subtitle) { s += T(x, y, m.subtitle, 0.3); y += 0.4; }
  s += T(x, y, (S.project.site.location || {}).name || '', 0.17, { fill: muted }); y += 0.4; rule();
  s += T(x, y, 'SHEET', 0.13, { fill: muted, ls: 0.1, font: "'IBM Plex Mono',monospace" }); y += 0.55;
  s += T(x, y, `${lv.name.toUpperCase()} PLAN`, 0.42, { w: 700, font: "'Inter Tight',sans-serif" }); y += 0.42; s += T(x, y, lv.use || '', 0.2, { fill: muted }); y += 0.55;
  const kv = [['Sheet no.', `A-1${String(li + 1).padStart(2, '0')}`], ['Scale', `${m.scale || '1:100'}`], ['Date', m.date || ''], ['Revision', m.revision || ''], ['Project no.', m.code || ''], ['Drawn', 'Arch Luna agent'], ['Checked', S.issues.filter(i => i.level === 'error').length ? 'Open errors' : 'Checker passed']];
  for (const [k, v] of kv) { s += T(x, y, k.toUpperCase(), 0.13, { fill: muted, ls: 0.08, font: "'IBM Plex Mono',monospace" }) + T(b.x1 - 0.45, y, v, 0.17, { a: 'end', font: "'IBM Plex Mono',monospace" }); y += 0.34; }
  y += 0.15; rule();
  // north arrow + scale bar
  const na = (S.project.site.northAngle || 0); const cx = x + 0.7, cy = y + 0.6;
  s += `<g transform="rotate(${na} ${cx} ${cy})"><circle cx="${cx}" cy="${cy}" r="0.55" fill="none" stroke="${ink}" stroke-width="${sw(0.18)}"/><path d="M${cx} ${cy - 0.75}L${cx + 0.22} ${cy + 0.25}L${cx} ${cy + 0.1}L${cx - 0.22} ${cy + 0.25}Z" fill="${ink}"/></g>` + T(cx, cy - 0.85, 'N', 0.22, { a: 'middle', w: 700 });
  const sx = x + 1.8, sy = cy + 0.35; const seg = [[0, 1], [1, 2], [2, 5]]; seg.forEach(([a, bb], i) => { s += `<rect x="${sx + a * 0.95}" y="${sy - 0.12}" width="${(bb - a) * 0.95}" height="0.12" fill="${i % 2 ? paper : ink}" stroke="${ink}" stroke-width="${sw(0.13)}"/>`; });
  for (const v of [0, 1, 2, 5]) s += T(sx + v * 0.95, sy + 0.32, String(v), 0.15, { a: 'middle', font: "'IBM Plex Mono',monospace" }); s += T(sx + 5 * 0.95 + 0.15, sy + 0.32, 'm', 0.15, { font: "'IBM Plex Mono',monospace" });
  s += T(sx, sy - 0.32, 'SCALE 1:100 (METRES, 1 m = 10 mm)', 0.12, { fill: muted, font: "'IBM Plex Mono',monospace" });
  y = cy + 1.2; rule();
  // legend
  s += T(x, y, 'LEGEND', 0.13, { fill: muted, ls: 0.1, font: "'IBM Plex Mono',monospace" }); y += 0.4;
  const pocheC = Math.abs(lum(st.poche) - lum(paper)) < 0.12 ? ink : st.poche;
  const lg = [[`<rect x="${x}" y="${y - 0.2}" width="0.5" height="0.22" fill="${pocheC}" stroke="${ink}" stroke-width="${sw(0.3)}"/>`, 'Wall cut at 1.20 m (poché)'], [`<path d="M${x} ${y - 0.12}H${x + 0.5}M${x} ${y - 0.05}H${x + 0.5}" stroke="${ink}" stroke-width="${sw(0.13)}"/>`, 'Glazing / glass partition'], [`<path d="M${x} ${y - 0.1}H${x + 0.5}" stroke="${muted}" stroke-width="${sw(0.18)}" stroke-dasharray="0.15 0.08"/>`, 'Overhead (eaves, void edge)'], [`<path d="M${x} ${y - 0.1}H${x + 0.5}" stroke="${muted}" stroke-width="${sw(0.13)}" stroke-dasharray="0.3 0.06 0.05 0.06"/>`, 'Grid / boundary line'], [`<circle cx="${x + 0.15}" cy="${y - 0.1}" r="0.13" fill="none" stroke="${ink}" stroke-width="${sw(0.18)}"/>`, 'Door tag  ·  hexagon = window tag']];
  const fins = [...new Set(lv.rooms.map(r => r.finish))].filter(Boolean);
  for (const f of fins) { const pat = { tile: 'p-tile', stone: 'p-stone', timber: 'p-timber', deck: 'p-timber', tatami: 'p-tatami', grass: 'p-grass', concrete: 'p-concrete' }[f]; lg.push([`<rect x="${x}" y="${y - 0.2}" width="0.5" height="0.24" fill="${pat ? `url(#${pat})` : paper}" stroke="${muted}" stroke-width="${sw(0.1)}"/>`, `Floor: ${f}`]); }
  for (const [sym, txt] of lg) { s += sym.replace(/y="[^"]*"/, (m0) => m0) + T(x + 0.75, y, txt, 0.15); y += 0.36; }
  y += 0.1; rule();
  s += T(x, y, 'NOTES', 0.13, { fill: muted, ls: 0.1, font: "'IBM Plex Mono',monospace" }); y += 0.38;
  for (const [i, n] of (m.notes || []).entries()) { s += T(x, y, `${i + 1}. ${n}`, 0.14); y += 0.3; }
  const kn = (S.rp.annotations || []).filter(a => a.level === lv.id);
  if (kn.length) { y += 0.15; for (const a of kn) { s += `<circle cx="${x + 0.1}" cy="${y - 0.05}" r="0.14" fill="${ink}"/>` + T(x + 0.1, y, String(a.n), 0.13, { a: 'middle', fill: paper, w: 600 }) + T(x + 0.35, y, a.title, 0.15, { w: 600 }); y += 0.3; } }
  const errs = S.issues.filter(i => i.lv === lv.id && i.level !== 'info');
  if (errs.length && y < b.y1 - 1) { y += 0.2; s += T(x, y, 'CHECKER', 0.13, { fill: muted, ls: 0.1, font: "'IBM Plex Mono',monospace" }); y += 0.34; for (const e of errs.slice(0, Math.floor((b.y1 - y - 0.3) / 0.3))) { s += T(x, y, `${e.level === 'error' ? '■' : '▲'} ${e.code}`, 0.14, { fill: e.level === 'error' ? '#DA1E28' : '#B28600', font: "'IBM Plex Mono',monospace" }); y += 0.28; } }
  void w; void faint; return s;
}

// ---------- plan interaction: pan, zoom, select, drag ----------
function bindPlan() {
  const wrap = $('#planWrap'), svg = $('#plan'); let pan = null, drag = null;
  const toM = (e) => { const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(svg.getScreenCTM().inverse()); return [q.x, q.y]; };
  wrap.addEventListener('wheel', (e) => { e.preventDefault(); const [mx, my] = toM(e); const k = Math.exp(e.deltaY * 0.0015); const vb = PL.vb; const nw = clamp(vb[2] * k, 2, 200), nh = vb[3] * nw / vb[2]; PL.vb = [mx - (mx - vb[0]) * nw / vb[2], my - (my - vb[1]) * nh / vb[3], nw, nh]; svg.setAttribute('viewBox', PL.vb.join(' ')); }, { passive: false });
  wrap.addEventListener('pointerdown', (e) => {
    const t = e.target.closest('[data-k]'); const [mx, my] = toM(e);
    if (t && t.dataset.k === 'furn') { const sel = { kind: 'furn', id: t.dataset.id, lv: S.level }; if (!S.sel || S.sel.id !== sel.id) select(sel); const f = findEnt(sel); drag = { el: svg.querySelector(`[data-k="furn"][data-id="${CSS.escape(sel.id)}"]`), m0: [mx, my], d: [0, 0], f, sel, moved: false }; wrap.setPointerCapture(e.pointerId); return; }
    pan = { x: e.clientX, y: e.clientY, vb: PL.vb.slice(), t, moved: false }; wrap.classList.add('drag'); wrap.setPointerCapture(e.pointerId);
  });
  wrap.addEventListener('pointermove', (e) => {
    if (drag) { const [mx, my] = toM(e); const sn = e.shiftKey ? 0.01 : 0.05; drag.d = [Math.round((mx - drag.m0[0]) / sn) * sn, Math.round((my - drag.m0[1]) / sn) * sn]; if (Math.abs(drag.d[0]) + Math.abs(drag.d[1]) > 0) drag.moved = true; if (drag.el) drag.el.setAttribute('transform', `translate(${drag.d[0]} ${drag.d[1]})`); return; }
    if (pan) { const r = svg.getBoundingClientRect(); const s = Math.max(PL.vb[2] / r.width, PL.vb[3] / r.height); const dx = (e.clientX - pan.x) * s, dy = (e.clientY - pan.y) * s; if (Math.abs(e.clientX - pan.x) + Math.abs(e.clientY - pan.y) > 4) pan.moved = true; PL.vb = [pan.vb[0] - dx, pan.vb[1] - dy, pan.vb[2], pan.vb[3]]; svg.setAttribute('viewBox', PL.vb.join(' ')); }
  });
  wrap.addEventListener('pointerup', () => {
    if (drag) { const d = drag; drag = null; if (d.moved) moveFurn(d.sel, d.d[0], d.d[1]); return; }
    if (pan) { const p = pan; pan = null; wrap.classList.remove('drag'); if (!p.moved) { const t = p.t; if (t) select({ kind: t.dataset.k, id: t.dataset.id, lv: S.level }); else select(null); } }
  });
}
function fitPlan() { const sh = JSON.parse($('#plan').getAttribute('data-sheet') || 'null'); if (!sh) return; PL.vb = [sh.x0 - 0.5, sh.y0 - 0.5, sh.x1 - sh.x0 + 1, sh.y1 - sh.y0 + 1]; $('#plan').setAttribute('viewBox', PL.vb.join(' ')); }
function planSVGString() { const svg = $('#plan').cloneNode(true); const sh = JSON.parse(svg.getAttribute('data-sheet')); svg.setAttribute('viewBox', `${sh.x0} ${sh.y0} ${sh.x1 - sh.x0} ${sh.y1 - sh.y0}`); svg.setAttribute('width', `${((sh.x1 - sh.x0) * 10).toFixed(1)}mm`); svg.setAttribute('height', `${((sh.y1 - sh.y0) * 10).toFixed(1)}mm`); svg.removeAttribute('style'); return '<?xml version="1.0" encoding="UTF-8"?>\n' + svg.outerHTML; }
