// ===== geometry kernel: model → batched triangles, classed edges, sprites, labels =====
const P3 = (x, y, z) => [x, z, y]; // plan (x,y) + elevation z → three (X, Y-up, Z)
const SC = 1000;
const toC = (poly) => poly.map(([x, y]) => ({ X: Math.round(x * SC), Y: Math.round(y * SC) }));
const fromC = (path) => path.map((p) => [p.X / SC, p.Y / SC]);
const sarea = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return a / 2; };
const rgbCache = new Map();
function rgb(h) { let v = rgbCache.get(h); if (!v) { v = hex2rgb(h); rgbCache.set(h, v); } return v; }

function clipperOp(subjects, clips, type) {
  const CL = globalThis.ClipperLib; if (!CL) return subjects.map(p => ({ outer: p, holes: [] }));
  const c = new CL.Clipper();
  c.AddPaths(subjects.map(toC), CL.PolyType.ptSubject, true);
  if (clips && clips.length) c.AddPaths(clips.map(toC), CL.PolyType.ptClip, true);
  const tree = new CL.PolyTree();
  c.Execute(type === 'union' ? CL.ClipType.ctUnion : type === 'diff' ? CL.ClipType.ctDifference : CL.ClipType.ctIntersection, tree, CL.PolyFillType.pftNonZero, CL.PolyFillType.pftNonZero);
  const out = []; const walk = (node) => { for (const ch of node.Childs()) { out.push({ outer: fromC(ch.Contour()), holes: ch.Childs().map(h => fromC(h.Contour())) }); for (const h of ch.Childs()) walk(h); } };
  walk(tree); return out;
}
function sectionFn(sec) { if (!sec || !sec.on) return null; return sec.axis === 'x' ? (p) => p[0] - sec.pos : (p) => sec.pos - p[1]; }
function sectionRect(sec) { const B = 1e3; return sec.axis === 'x' ? rectP(sec.pos, -B, B, B) : rectP(-B, -B, B, sec.pos); }
function clipHP(poly, f) {
  const out = []; const n = poly.length;
  for (let i = 0; i < n; i++) { const A = poly[i], B = poly[(i + 1) % n], fa = f(A), fb = f(B); if (fa >= -1e-9) out.push(A); if ((fa >= -1e-9) !== (fb >= -1e-9)) { const t = fa / (fa - fb); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]); } }
  const cut = new Set(); for (let i = 0; i < out.length; i++) if (Math.abs(f(out[i])) < 1e-6 && Math.abs(f(out[(i + 1) % out.length])) < 1e-6) cut.add(i);
  return { poly: out, cut };
}

class Builder {
  constructor(o) { this.o = o; this.st = o.st; this.ents = []; this.cur = null; this.E = { beyond: [], cut: [], fine: [], ctx: [] }; this.glass = []; this.dash = []; this.circ = []; this.sprites = []; this.labels = []; this.dots = []; this.floors = []; this.caps = []; this.misc = null; }
  begin(ref, lv) { this.cur = { ref, lv, pos: [], col: [], edges: [] }; this.ents.push(this.cur); return this.cur; }
  end() { this.cur = null; }
  tgt() { if (this.cur) return this.cur; if (!this.misc) { this.misc = { ref: null, lv: null, pos: [], col: [], edges: [] }; this.ents.push(this.misc); } return this.misc; }
  tri(a, b, c, col) { const t = this.tgt(); t.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); const [r, g, bb] = rgb(col); t.col.push(r, g, bb, r, g, bb, r, g, bb); }
  quad(a, b, c, d, col) { this.tri(a, b, c, col); this.tri(a, c, d, col); }
  gtri(a, b, c) { this.glass.push(...a, ...b, ...c); }
  edge(a, b, cls = 'beyond') { this.E[cls].push(a[0], a[1], a[2], b[0], b[1], b[2]); if (this.cur) this.cur.edges.push(a[0], a[1], a[2], b[0], b[1], b[2]); }

  // Extruded polygon (optionally with holes). o: {tones, top, cutSet, cutCol, edgeCls, topCls, smooth, glass, holes, noVert}
  prism(poly, z0, z1, o = {}) {
    if (poly.length < 3 || z1 - z0 < 1e-5) return;
    const T = o.tones || tonesFor(); const cls = o.edgeCls || 'beyond';
    const contours = [{ pts: poly, hole: false, cut: o.cutSet || new Set() }, ...(o.holes || []).map(h => ({ pts: h, hole: true, cut: o.holeCut ? o.holeCut(h) : new Set() }))];
    const L = [-0.45, 0.89];
    for (const ct of contours) {
      const p = ct.pts, n = p.length, sa = sarea(p) * (ct.hole ? -1 : 1);
      for (let i = 0; i < n; i++) {
        const A = p[i], B = p[(i + 1) % n]; let nx = B[1] - A[1], ny = -(B[0] - A[0]); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (sa < 0) { nx = -nx; ny = -ny; }
        const isCut = ct.cut.has(i);
        if (o.glass) { this.gtri(P3(A[0], A[1], z0), P3(B[0], B[1], z0), P3(B[0], B[1], z1)); this.gtri(P3(A[0], A[1], z0), P3(B[0], B[1], z1), P3(A[0], A[1], z1)); }
        else { const t = 0.5 + 0.5 * (nx * L[0] + ny * L[1]); const col = isCut ? o.cutCol : mix(T.b, T.a, t); this.quad(P3(A[0], A[1], z0), P3(B[0], B[1], z0), P3(B[0], B[1], z1), P3(A[0], A[1], z1), col); }
        const ec = isCut ? 'cut' : cls;
        if (o.top !== false) this.edge(P3(A[0], A[1], z1), P3(B[0], B[1], z1), isCut ? 'cut' : (o.topCls || cls));
        if (!o.noBottom) this.edge(P3(A[0], A[1], z0), P3(B[0], B[1], z0), ec);
        if (!o.smooth && !o.noVert) {
          const Z = p[(i - 1 + n) % n]; const cr = (A[0] - Z[0]) * (B[1] - A[1]) - (A[1] - Z[1]) * (B[0] - A[0]);
          if (Math.abs(cr) > 1e-6) this.edge(P3(A[0], A[1], z0), P3(A[0], A[1], z1), (isCut || ct.cut.has((i - 1 + n) % n)) ? 'cut' : cls);
        }
      }
    }
    if (o.top !== false) {
      const v2 = (q) => new THREE.Vector2(q[0], q[1]);
      const contour = poly.map(v2), holes = (o.holes || []).map(h => h.map(v2));
      const tris = THREE.ShapeUtils.triangulateShape(contour, holes); const all = [...poly, ...(o.holes || []).flat()];
      const col = o.topCol || T.top;
      for (const [a, b, c] of tris) { const A = all[a], B = all[b], C = all[c]; if (o.glass) this.gtri(P3(A[0], A[1], z1), P3(B[0], B[1], z1), P3(C[0], C[1], z1)); else this.tri(P3(A[0], A[1], z1), P3(B[0], B[1], z1), P3(C[0], C[1], z1), col); }
    }
  }

  // Solid respecting horizontal cut + vertical section. o: {cutZ, pocheCut, capByUnion, noCut, ...prism opts}
  solid(poly, z0, z1, o = {}) {
    const V = this.o.view; let capped = false;
    if (!o.noCut && o.cutZ != null) { if (z0 >= o.cutZ - 1e-6) return; if (z1 > o.cutZ) { z1 = o.cutZ; capped = true; } }
    let cutSet = new Set(); const f = o.noSection ? null : sectionFn(V.section);
    if (f) { const r = clipHP(poly, f); if (r.poly.length < 3) return; poly = r.poly; cutSet = o.pocheCut || o.sectionPoche ? r.cut : new Set(); }
    const off = o.off || 0; const st = this.st;
    const opts = Object.assign({}, o, { cutSet, cutCol: st.poche });
    if (capped) {
      if (o.capByUnion) { opts.top = false; this.caps.push({ poly, z: z1 + off, lv: o.lv }); }
      else if (o.pocheCut) { opts.topCol = st.poche; opts.topCls = 'cut'; }
    }
    this.prism(poly, z0 + off, z1 + off, opts);
  }
}

// ---------- per-level helpers ----------
function levelIndex(rp, id) { return rp.levels.findIndex(l => l.id === id); }
function wallTop(rp, lv, w) {
  const zb = lv.elevation + (w.z0 || 0);
  if (w.h) return zb + w.h; if (w.type === 'parapet') return zb + 1.0; if (w.type === 'low') return zb + 1.0;
  const i = levelIndex(rp, lv.id), nx = rp.levels[i + 1]; return lv.elevation + lv.height - (nx ? (nx.slab || 0.3) : 0);
}
function wallFrame(w) { const [ax, ay] = w.a, [bx, by] = w.b; const L = Math.hypot(bx - ax, by - ay) || 1e-6; const u = [(bx - ax) / L, (by - ay) / L]; return { L, u, n: [-u[1], u[0]], a: w.a }; }
function wallPieces(rp, lv, w) {
  const F = wallFrame(w), t = w.t || 0.15, ext = w.type === 'glass' ? 0 : t / 2, zb = lv.elevation + (w.z0 || 0), zt = wallTop(rp, lv, w);
  const ops = lv.openings.filter(o => o.wall === w.id).sort((a, b) => a.at - b.at);
  const pcs = []; let s = -ext;
  for (const o of ops) {
    const a = o.at - o.w / 2, b = o.at + o.w / 2; if (a > s + 1e-4) pcs.push({ s0: s, s1: a, z0: zb, z1: zt });
    const sill = o.sill || 0, head = zb + sill + (o.h || 2.1);
    if (sill > 1e-3) pcs.push({ s0: a, s1: b, z0: zb, z1: zb + sill, sub: 'sill' });
    if (head < zt - 1e-3) pcs.push({ s0: a, s1: b, z0: head, z1: zt, sub: 'head' });
    s = b;
  }
  pcs.push({ s0: s, s1: F.L + ext, z0: zb, z1: zt });
  return pcs.map(pc => Object.assign(pc, { poly: segPoly(F, pc.s0, pc.s1, t / 2, -t / 2) }));
}
function segPoly(F, s0, s1, o0, o1) { const [ax, ay] = F.a, [ux, uy] = F.u, [nx, ny] = F.n; const pt = (s, o) => [ax + ux * s + nx * o, ay + uy * s + ny * o]; return [pt(s0, o1), pt(s1, o1), pt(s1, o0), pt(s0, o0)]; }
function outerSide(lv, w) { const F = wallFrame(w); const o = lv.outline || [[0, 0], [1, 0], [1, 1]]; let cx = 0, cy = 0; for (const [x, y] of o) { cx += x; cy += y; } cx /= o.length; cy /= o.length; const mx = (w.a[0] + w.b[0]) / 2, my = (w.a[1] + w.b[1]) / 2; return ((mx - cx) * F.n[0] + (my - cy) * F.n[1]) > 0 ? 1 : -1; }

// plan cut (for 2D sheets): union of wall pieces crossing z
function planCut(rp, lv, cutH = 1.2) {
  const z = lv.elevation + cutH, polys = [];
  for (const w of lv.walls) { if (w.type === 'glass' || w.type === 'curtain') continue; for (const pc of wallPieces(rp, lv, w)) if (pc.z0 < z && pc.z1 > z) polys.push(pc.poly); }
  return clipperOp(polys, [], 'union');
}

// ---------- the scene build ----------
function buildModel(rp, o) {
  const st = o.st, V = o.view, B = new Builder(o), lay = V.layers;
  const idxUp = levelIndex(rp, V.upTo), shown = rp.levels.filter((l, i) => (o.solo ? l.id === o.solo : i <= (idxUp < 0 ? rp.levels.length - 1 : idxUp)));
  const offOf = (lv) => (o.solo ? 0 : V.explode * levelIndex(rp, lv.id));
  const sel = o.sel;
  for (const lv of shown) buildLevel(B, rp, lv, offOf(lv), o);
  // exploded projection lines between consecutive shown levels
  if (V.explode > 0.05 && !o.solo) {
    for (let i = 1; i < shown.length; i++) {
      const a = shown[i - 1], b = shown[i]; const zA = a.elevation + a.height - (b.slab || 0.3) + offOf(a), zB = b.elevation - (b.slab || 0.3) + offOf(b);
      for (const [x, y] of (b.outline || [])) B.dash.push(...P3(x, y, zA), ...P3(x, y, zB));
    }
  }
  // roofs
  const cutting = V.cut || V.section.on; const top = shown[shown.length - 1];
  if (lay.roof && top && top.id === rp.levels[rp.levels.length - 1].id && (!cutting || V.explode > 0.4) && !o.solo) {
    const rOff = offOf(top) + (V.explode > 0.4 ? V.explode : 0);
    for (const r of (rp.roofs || [])) buildRoof(B, r, rOff, st);
    if (V.explode > 0.4) for (const r of (rp.roofs || [])) { const [x0, y0, x1, y1] = r.rect; for (const [x, y] of [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]) B.dash.push(...P3(x, y, r.base + offOf(top)), ...P3(x, y, r.base + rOff)); }
  }
  // context
  if (lay.context && !o.solo && !o.thumb) buildContext(B, rp, st, lay);
  // annotations
  if (lay.annotations && !o.thumb) for (const a of (rp.annotations || [])) {
    const lv = a.level === 'roof' ? top : shown.find(l => l.id === a.level); if (!lv) continue; if (a.level === 'roof' && (cutting && V.explode < 0.4 || !lay.roof)) continue;
    const off = a.level === 'roof' ? offOf(top) + (V.explode > 0.4 ? V.explode : 0) : offOf(lv);
    B.labels.push({ kind: 'anno', n: a.n, title: a.title, body: a.body, p: P3(a.at[0], a.at[1], a.at[2] + (a.level === 'roof' ? 0 : 0) + off) });
  }
  return B;
}

function buildLevel(B, rp, lv, off, o) {
  const st = o.st, V = o.view, lay = V.layers; const cutZ = V.cut ? lv.elevation + V.cutHeight : null; const sec = V.section;
  const isSel = (kind, id) => o.sel && o.sel.kind === kind && o.sel.id === id && o.sel.lv === lv.id;
  const selTone = (kind, id, base) => (isSel(kind, id) && st.highlightSelection) ? tonesFor(st.accent) : base;
  // slab (outline − voids) with section clip
  const slabT = lv.slab || 0.3;
  let slabPolys = clipperOp([lv.outline], lv.voids || [], 'diff');
  if (sec.on) slabPolys = slabPolys.flatMap(sp => clipperOp([sp.outer, ...sp.holes], [sectionRect(sec)], 'int'));
  B.begin({ kind: 'slab', id: lv.id }, lv.id);
  const f = sectionFn(sec);
  for (const sp of slabPolys) {
    const onCut = (pts) => { const s = new Set(); if (!f) return s; for (let i = 0; i < pts.length; i++) if (Math.abs(f(pts[i])) < 1e-3 && Math.abs(f(pts[(i + 1) % pts.length])) < 1e-3) s.add(i); return s; };
    B.prism(sp.outer, lv.elevation - slabT + off, lv.elevation + off, { tones: tonesFor(st.materials ? '#CFCDC8' : null), holes: sp.holes, cutSet: onCut(sp.outer), holeCut: onCut, cutCol: st.poche, topCol: st.faceTop });
  }
  B.end();
  // floors (finish per room)
  for (const r of lv.rooms) {
    let poly = r.polygon; const ff = f ? clipHP(poly, f).poly : poly; if (ff.length < 3) continue;
    const fin = (S.tokens.finishes || {})[r.finish] || st.faceTop; let col = st.faceTop;
    if (st.floorMode === 'material') col = fin; else if (st.floorMode === 'dark') col = st.faceTop;
    if (st.zoneTint > 0 && st.zoneColors && st.zoneColors[r.zone]) col = mix(st.faceTop, st.zoneColors[r.zone], st.zoneTint);
    if (r.zone === 'outdoor' && st.floorMode !== 'dark' && !st.zoneColors) col = mix(st.faceTop, (S.tokens.finishes || {})[r.finish] || '#A9BE8F', st.materials ? 1 : 0.18);
    if (isSel('room', r.id)) col = mix(col, st.accent, 0.35);
    B.begin({ kind: 'room', id: r.id }, lv.id);
    B.prism(ff, lv.elevation + off, lv.elevation + 0.012 + off, { tones: { top: col, a: col, b: col }, topCol: col, edgeCls: 'fine', noVert: true, noBottom: true });
    if (['tile', 'material', 'timber-lines'].includes(st.floorMode)) floorPattern(B, ff, r.finish, lv.elevation + 0.014 + off, st.floorMode);
    B.end();
    if (lay.rooms || o.thumb) { const bb = AC.bbox(ff); B.labels.push({ kind: 'room', text: r.name, p: P3((bb.x0 + bb.x1) / 2, (bb.y0 + bb.y1) / 2, lv.elevation + 0.05 + off), lv: lv.id }); }
  }
  // walls
  for (const w of lv.walls) {
    const glass = w.type === 'glass'; const mat = st.materials ? (S.tokens.materials || {})[w.material] : null;
    const tones = selTone('wall', w.id, tonesFor(mat || null));
    B.begin({ kind: 'wall', id: w.id }, lv.id);
    for (const pc of wallPieces(rp, lv, w)) {
      if (glass) { glassPane(B, pc, w, lv, off, cutZ, st); continue; }
      B.solid(pc.poly, pc.z0, pc.z1, { cutZ, off, tones, pocheCut: true, capByUnion: true, lv: lv.id });
    }
    if (st.brickLines && w.type === 'exterior') brickLines(B, rp, lv, w, off, cutZ);
    B.end();
  }
  // union caps for cut walls
  const caps = B.caps.filter(c => c.lv === lv.id); B.caps = B.caps.filter(c => c.lv !== lv.id);
  if (caps.length) {
    const z = caps[0].z; const u = clipperOp(caps.map(c => c.poly), [], 'union');
    B.begin({ kind: 'cap', id: lv.id }, lv.id);
    for (const sp of u) B.prism(sp.outer, z - 0.001, z, { holes: sp.holes, topCol: st.poche, tones: { top: st.poche, a: st.poche, b: st.poche }, topCls: 'cut', edgeCls: 'cut', noBottom: true, noVert: true, cutSet: new Set() });
    B.end();
  }
  // openings
  for (const op of lv.openings) { const w = lv.walls.find(x => x.id === op.wall); if (w) buildOpening(B, rp, lv, w, op, off, cutZ, st, isSel('opening', op.id)); }
  // stairs
  for (const s of lv.stairs) buildStair(B, lv, s, off, cutZ, st, isSel('stair', s.id));
  // furniture
  if (lay.furniture) for (const fu of lv.furniture) {
    B.begin({ kind: 'furn', id: fu.id }, lv.id);
    const hl = isSel('furn', fu.id) && st.highlightSelection;
    for (const p of furnParts(fu)) {
      if (p.line) { if (!p.plan) { const [a, b] = p.line; if (cutZ != null && Math.max(a[2], b[2]) > cutZ) continue; if (f && (f(a) < 0 || f(b) < 0)) continue; B.edge(P3(a[0], a[1], a[2] + lv.elevation + off), P3(b[0], b[1], b[2] + lv.elevation + off), 'fine'); } continue; }
      if (fu.type === 'tree-small' && p.c === 'green') continue;
      const tn = hl ? tonesFor(st.accent) : partTones(p.c, st);
      if (p.c === 'glass') { B.solid(p.poly, lv.elevation + p.z[0], lv.elevation + p.z[1], { cutZ, off, glass: true, edgeCls: 'fine' }); continue; }
      B.solid(p.poly, lv.elevation + p.z[0], lv.elevation + p.z[1], { cutZ, off, tones: tn, edgeCls: 'fine', smooth: p.smooth });
    }
    B.end();
    if (fu.type === 'tree-small' && lay.trees && !(f && f([fu.x, fu.y]) < 0)) B.sprites.push({ kind: 'tree', p: P3(fu.x, fu.y, lv.elevation + 0.35 + off), h: 4.2, seed: hash(fu.id) });
  }
  // people
  if (lay.people) for (const pe of lv.people) { if (f && f([pe.x, pe.y]) < 0) continue; B.sprites.push({ kind: 'person', pose: pe.pose || 'stand', p: P3(pe.x, pe.y, lv.elevation + (pe.pose === 'sit' ? 0.0 : 0) + off), seed: hash(pe.x + ',' + pe.y) }); }
  // circulation
  if (lay.circulation) for (const path of (lv.circulation || [])) {
    for (let i = 1; i < path.length; i++) B.circ.push(...P3(path[i - 1][0], path[i - 1][1], lv.elevation + 0.06 + off), ...P3(path[i][0], path[i][1], lv.elevation + 0.06 + off));
    const [a, b] = [path[path.length - 2], path[path.length - 1]]; const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const s of [-1, 1]) { const q = [b[0] - Math.cos(d + s * 0.5) * 0.35, b[1] - Math.sin(d + s * 0.5) * 0.35]; B.circ.push(...P3(b[0], b[1], lv.elevation + 0.06 + off), ...P3(q[0], q[1], lv.elevation + 0.06 + off)); }
  }
  // zone flags
  if (lay.flags && !o.thumb) for (const fl of (lv.flags || [])) { const z0 = lv.elevation + off, z1 = z0 + 2.6; B.edge(P3(fl.x, fl.y, z0), P3(fl.x, fl.y, z1), 'beyond'); B.labels.push({ kind: 'flag', text: fl.text, p: P3(fl.x, fl.y, z1) }); }
  // level label anchor (west-front corner)
  if (!o.thumb) { const bb = AC.bbox(lv.outline); B.labels.push({ kind: 'level', lv: lv.id, name: lv.name, use: lv.use, elev: lv.elevation, p: P3(bb.x0 - 1.2, bb.y1 + 0.6, lv.elevation + off + 0.1) }); }
}

function partTones(c, st) {
  const fu = st.furniture;
  switch (c) {
    case 'soft': return tonesFor(mix(fu, st.faceB, 0.28));
    case 'soft2': return tonesFor(mix(fu, st.faceTop, 0.5));
    case 'dark': return tonesFor(mix(st.furnitureEdge, fu, 0.35));
    case 'wood': return tonesFor(st.materials ? '#C9A27A' : mix(fu, st.faceB, 0.12));
    case 'green': return tonesFor(st.treeMode === 'solid' ? st.tree : mix(fu, st.treeEdge, 0.08));
    case 'accent': return tonesFor(st.accent);
    case 'rug': return tonesFor(st.materials ? '#D8CFC1' : mix(fu, st.faceB, 0.45));
    case 'water': return tonesFor(st.materials ? '#BFD3DA' : mix(fu, st.glass, 0.6));
    case 'metal': return tonesFor(st.materials ? '#2B2B2B' : mix(st.furnitureEdge, fu, 0.55));
    default: return tonesFor(fu);
  }
}
function hash(s) { s = String(s); let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }

function floorPattern(B, poly, finish, z, mode) {
  const bb = AC.bbox(poly); const step = { tile: [0.6, 0.6], stone: [0.6, 0.4], timber: [0, 0.18], deck: [0, 0.14], tatami: [0.9, 1.8], concrete: [1.2, 1.2], carpet: null, grass: null, earth: null }[mode === 'tile' ? 'tile' : finish];
  if (!step) return; const inside = (x, y) => AC.inside([x, y], poly);
  const seg = (a, b) => { // clip segment to polygon by sampling (rect rooms are typical)
    const n = 24; let start = null; for (let i = 0; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; const ins = inside(x, y); if (ins && !start) start = [x, y]; if ((!ins || i === n) && start) { const e = ins ? [x, y] : [a[0] + (b[0] - a[0]) * (i - 1) / n, a[1] + (b[1] - a[1]) * (i - 1) / n]; B.edge(P3(start[0], start[1], z), P3(e[0], e[1], z), 'fine'); start = null; } }
  };
  if (step[0]) for (let x = bb.x0 + step[0]; x < bb.x1 - 1e-3; x += step[0]) seg([x, bb.y0 + 0.01], [x, bb.y1 - 0.01]);
  if (step[1]) for (let y = bb.y0 + step[1]; y < bb.y1 - 1e-3; y += step[1]) seg([bb.x0 + 0.01, y], [bb.x1 - 0.01, y]);
}

function glassPane(B, pc, w, lv, off, cutZ, st) {
  const F = wallFrame(w); let z1 = pc.z1; if (cutZ != null) { if (pc.z0 >= cutZ) return; z1 = Math.min(z1, cutZ); }
  const f = sectionFn(B.o.view.section);
  const pane = segPoly(F, pc.s0, pc.s1, 0.012, -0.012); B.solid(pane, pc.z0, z1, { off, glass: true, noCut: true, edgeCls: 'fine', top: false });
  // mullions + rails
  const tone = tonesFor(st.materials ? '#1E1E1E' : mix(st.edge, st.faceTop, 0.55));
  const L = pc.s1 - pc.s0, n = Math.max(1, Math.round(L / 1.3));
  for (let i = 0; i <= n; i++) { const s = pc.s0 + i * L / n; B.solid(segPoly(F, s - 0.025, s + 0.025, 0.04, -0.04), pc.z0, z1, { off, tones: tone, noCut: true, edgeCls: 'fine' }); }
  if (!f || f(segPoly(F, pc.s0, pc.s1, 0, 0)[0]) >= 0) { B.solid(segPoly(F, pc.s0, pc.s1, 0.04, -0.04), pc.z0, pc.z0 + 0.06, { off, tones: tone, noCut: true, edgeCls: 'fine' }); if (cutZ == null) B.solid(segPoly(F, pc.s0, pc.s1, 0.04, -0.04), z1 - 0.06, z1, { off, tones: tone, noCut: true, edgeCls: 'fine' }); }
}

function brickLines(B, rp, lv, w, off, cutZ) {
  const F = wallFrame(w), t = w.t / 2 + 0.002, side = outerSide(lv, w), zb = lv.elevation, zt = Math.min(wallTop(rp, lv, w), cutZ ?? 1e9);
  const ops = lv.openings.filter(o => o.wall === w.id);
  const f = sectionFn(B.o.view.section);
  for (let z = zb + 0.3; z < zt - 0.05; z += 0.3) {
    let segs = [[-w.t / 2, F.L + w.t / 2]];
    for (const o of ops) { const s0 = o.at - o.w / 2, s1 = o.at + o.w / 2, sill = zb + (o.sill || 0), head = sill + (o.h || 2.1); if (z > sill && z < head) segs = segs.flatMap(([a, b]) => (s1 <= a || s0 >= b) ? [[a, b]] : [[a, s0], [s1, b]].filter(([x, y]) => y - x > 0.02)); }
    for (const [a, b] of segs) { const p = segPoly(F, a, b, side * t, side * t); let A = p[0], Bp = p[1]; if (f) { if (f(A) < 0 && f(Bp) < 0) continue; } B.edge(P3(A[0], A[1], z + off), P3(Bp[0], Bp[1], z + off), 'fine'); }
  }
}

function buildOpening(B, rp, lv, w, op, off, cutZ, st, sel) {
  const F = wallFrame(w), t = (w.t || 0.15), zb = lv.elevation + (op.sill || 0), zh = zb + (op.h || 2.1), a = op.at - op.w / 2, b = op.at + op.w / 2;
  const frameT = tonesFor(st.materials ? (w.material === 'timber' || op.type === 'lattice' ? '#8A6A48' : '#2A2A2A') : (sel ? st.accent : mix(st.edge, st.faceTop, 0.5)));
  const fr = 0.05, d = Math.min(0.08, t * 0.5);
  B.begin({ kind: 'opening', id: op.id }, lv.id);
  const solid = (s0, s1, o0, o1, z0, z1, tn = frameT) => B.solid(segPoly(F, s0, s1, o0, o1), z0, z1, { cutZ, off, tones: tn, edgeCls: 'fine' });
  const pane = (s0, s1, z0, z1, o = 0) => B.solid(segPoly(F, s0, s1, o + 0.01, o - 0.01), z0, z1, { cutZ, off, glass: true, edgeCls: 'fine', top: false });
  if (['window', 'glazing', 'lattice'].includes(op.type)) {
    solid(a, b, d, -d, zb, zb + fr); solid(a, b, d, -d, zh - fr, zh); solid(a, a + fr, d, -d, zb, zh); solid(b - fr, b, d, -d, zb, zh);
    const n = op.type === 'glazing' ? Math.max(2, Math.round(op.w / 1.0)) : op.w > 1.4 ? 2 : 1;
    for (let i = 1; i < n; i++) { const s = a + i * op.w / n; solid(s - 0.025, s + 0.025, d, -d, zb, zh); }
    pane(a + fr, b - fr, zb + fr, zh - fr);
    if (op.sill) solid(a - 0.05, b + 0.05, t / 2 + 0.05, -t / 2, zb - 0.04, zb, tonesFor(mix(st.faceTop, st.faceB, 0.3)));
    if (op.type === 'lattice') { const side = outerSide(lv, w), o = side * (t / 2 + 0.03); const lt = tonesFor(st.materials ? '#7B5B3B' : st.furniture); for (let s = a + 0.06; s < b - 0.04; s += 0.09) solid(s - 0.016, s + 0.016, o + 0.025, o - 0.025, zb, zh, lt); solid(a, b, o + 0.03, o - 0.03, zh - 0.04, zh, lt); solid(a, b, o + 0.03, o - 0.03, zb, zb + 0.04, lt); }
  } else if (op.type === 'door' || op.type === 'double') {
    const leaves = op.type === 'double' ? [[a, 1], [b, -1]] : [[op.swing && op.swing.startsWith('right') ? b : a, op.swing && op.swing.startsWith('right') ? -1 : 1]];
    const lw = op.type === 'double' ? op.w / 2 : op.w; const out = op.swing && op.swing.endsWith('out') ? -1 : 1;
    const ang = 72 * deg;
    for (const [hs, dir] of leaves) {
      const H = [F.a[0] + F.u[0] * hs + F.n[0] * out * t / 2, F.a[1] + F.u[1] * hs + F.n[1] * out * t / 2];
      const dx = F.u[0] * dir * Math.cos(ang) + F.n[0] * out * Math.sin(ang), dy = F.u[1] * dir * Math.cos(ang) + F.n[1] * out * Math.sin(ang);
      const E = [H[0] + dx * lw * 0.97, H[1] + dy * lw * 0.97]; const px = -dy * 0.02, py = dx * 0.02;
      B.solid([[H[0] + px, H[1] + py], [E[0] + px, E[1] + py], [E[0] - px, E[1] - py], [H[0] - px, H[1] - py]], zb, zh - 0.02, { cutZ, off, tones: tonesFor(st.materials ? '#B08D68' : (sel ? st.accent : st.furniture)), edgeCls: 'fine' });
    }
    solid(a - 0.04, a, t / 2 + 0.01, -t / 2 - 0.01, zb, zh); solid(b, b + 0.04, t / 2 + 0.01, -t / 2 - 0.01, zb, zh); solid(a - 0.04, b + 0.04, t / 2 + 0.01, -t / 2 - 0.01, zh, zh + 0.05);
  } else if (op.type === 'sliding') {
    const m = (a + b) / 2; pane(a, m + 0.05, zb, zh, 0.02); pane(m - 0.05, b, zb, zh, -0.02);
    solid(a, m + 0.05, 0.045, 0.0, zh - 0.05, zh); solid(m - 0.05, b, 0, -0.045, zh - 0.05, zh); solid(m - 0.02, m + 0.05, 0.045, 0, zb, zh); solid(m - 0.05, m + 0.02, 0, -0.045, zb, zh);
  }
  B.end();
}

function buildStair(B, lv, s, off, cutZ, st, sel) {
  const n = s.risers || 18, rz = lv.height / n; const accent = st.signalStairs ? st.accent : st.highlightStairs ? st.accent : null;
  const tn = tonesFor(sel ? st.accent : accent || (st.materials ? '#C9A27A' : st.furniture));
  B.begin({ kind: 'stair', id: s.id }, lv.id);
  if (s.type === 'spiral') {
    const r = s.r || 1, r0 = 0.09, a0 = (s.start || 0) * deg, sw = (s.sweep || 360) * deg;
    B.solid(circP(s.x, s.y, r0, 10), lv.elevation, lv.elevation + lv.height + 0.9, { cutZ, off, tones: tonesFor(mix(st.edge, st.furniture, 0.5)), smooth: true, edgeCls: 'fine' });
    const rail = [];
    for (let i = 0; i < n - 1; i++) {
      const t0 = a0 + sw * i / (n - 1), t1 = a0 + sw * (i + 1) / (n - 1) + 0.04; const z1 = lv.elevation + rz * (i + 1), z0 = z1 - 0.05;
      const poly = [[s.x + Math.cos(t0) * r0, s.y + Math.sin(t0) * r0]]; for (let k = 0; k <= 3; k++) { const t = t0 + (t1 - t0) * k / 3; poly.push([s.x + Math.cos(t) * r, s.y + Math.sin(t) * r]); }
      poly.push([s.x + Math.cos(t1) * r0, s.y + Math.sin(t1) * r0]);
      B.solid(poly, z0, z1, { cutZ, off, tones: tn, edgeCls: 'fine' });
      rail.push([s.x + Math.cos(t0) * r, s.y + Math.sin(t0) * r, z1 + 0.9]);
      if (i % 2 === 0) { const p = [s.x + Math.cos(t0) * (r - 0.03), s.y + Math.sin(t0) * (r - 0.03)]; const ztop = z1 + 0.9; if (!(cutZ != null && z1 > cutZ) && !(sectionFn(B.o.view.section) && sectionFn(B.o.view.section)(p) < 0)) B.edge(P3(p[0], p[1], z1 + off), P3(p[0], p[1], Math.min(ztop, cutZ ?? 1e9) + off), 'fine'); }
    }
    const f = sectionFn(B.o.view.section);
    for (let i = 1; i < rail.length; i++) { const A = rail[i - 1], C = rail[i]; if (cutZ != null && (A[2] > cutZ || C[2] > cutZ)) continue; if (f && (f(A) < 0 || f(C) < 0)) continue; B.edge(P3(A[0], A[1], A[2] + off), P3(C[0], C[1], C[2] + off), 'beyond'); }
  } else {
    const len = s.len || (n - 1) * 0.27, w = s.w || 1.0, go = len / (n - 1);
    for (let i = 0; i < n - 1; i++) {
      const y0 = i * go, poly = rotP(rectP(s.x - w / 2, s.y + y0, s.x + w / 2, s.y + y0 + go + 0.03), s.x, s.y, s.rot || 0);
      B.solid(poly, lv.elevation + rz * i, lv.elevation + rz * (i + 1), { cutZ, off, tones: tn, edgeCls: 'fine', pocheCut: true });
    }
  }
  B.end();
}

function buildRoof(B, r, off, st) {
  const [x0, y0, x1, y1] = r.rect, ov = r.overhang || 0, base = r.base + off, mat = st.materials ? (S.tokens.materials || {})[r.material] : null;
  const T = tonesFor(mat || st.roof); const p = (r.pitch || 25) * deg;
  B.begin({ kind: 'roof', id: r.id }, null);
  if (r.type === 'flat') {
    const outer = rectP(x0, y0, x1, y1), pt = 0.15; B.prism(outer, base, base + 0.25, { tones: T, topCol: T.top });
    if (r.parapet) { B.prism(rectP(x0, y0, x1, y0 + pt), base + 0.25, base + 0.25 + r.parapet, { tones: T }); B.prism(rectP(x0, y1 - pt, x1, y1), base + 0.25, base + 0.25 + r.parapet, { tones: T }); }
    if (r.skylight) { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; B.prism(rectP(cx - 0.8, cy - 0.8, cx + 0.8, cy + 0.8), base + 0.25, base + 0.55, { glass: true }); B.prism(rectP(cx - 0.85, cy - 0.85, cx + 0.85, cy + 0.85), base + 0.25, base + 0.32, { tones: tonesFor(mix(st.edge, st.faceTop, 0.5)) }); }
  } else if (r.type === 'gable' || r.type === 'shed') {
    const alongX = r.ridge !== 'y'; const span = alongX ? (y1 - y0) : (x1 - x0); const half = r.type === 'shed' ? span : span / 2; const rise = half * Math.tan(p); const drop = ov * Math.tan(p); const zr = base + rise;
    const V = (s, t, z) => alongX ? P3(s, t, z) : P3(t, s, z); // s along ridge, t across
    const s0 = (alongX ? x0 : y0) - ov, s1 = (alongX ? x1 : y1) + ov, ta = alongX ? y0 : x0, tb = alongX ? y1 : x1, tm = r.type === 'shed' ? tb : (ta + tb) / 2;
    const slope = (te, tt) => { const eav = te + (te < tt ? -ov : ov); const A = V(s0, eav, base - drop), Bq = V(s1, eav, base - drop), C = V(s1, tt, zr), D = V(s0, tt, zr); const th = 0.12; const Cd = [C[0], C[1] - th, C[2]];
      B.quad(A, Bq, C, D, T.top); B.quad(V(s0, eav, base - drop - th), V(s1, eav, base - drop - th), Bq, A, T.b);
      B.edge(A, Bq, 'beyond'); B.edge(C, D, 'beyond'); B.edge(A, D, 'beyond'); B.edge(Bq, C, 'beyond'); B.edge(V(s0, eav, base - drop - th), V(s1, eav, base - drop - th), 'beyond');
      if (st.roofLines) { const n = Math.round((s1 - s0) / 0.3); for (let i = 1; i < n; i++) { const s = s0 + i * (s1 - s0) / n; B.edge(V(s, eav, base - drop + 0.002), V(s, tt, zr + 0.002), 'fine'); } }
      void Cd; };
    slope(ta, tm); if (r.type === 'gable') slope(tb, tm);
    // gable end infill triangles
    for (const s of [alongX ? x0 : y0, alongX ? x1 : y1]) { const a = V(s, ta, base), b = V(s, tb, base), c = V(s, tm, zr - 0.05); const col = mix(T.a, T.b, 0.4); B.tri(a, b, c, col); B.edge(a, c, 'beyond'); B.edge(b, c, 'beyond'); B.edge(a, b, 'beyond'); }
  } else if (r.type === 'hip') {
    const rise = Math.min(x1 - x0, y1 - y0) / 2 * Math.tan(p), zr = base + rise, alongX = (x1 - x0) >= (y1 - y0); const inset = Math.min(x1 - x0, y1 - y0) / 2;
    const e = [[x0 - ov, y0 - ov], [x1 + ov, y0 - ov], [x1 + ov, y1 + ov], [x0 - ov, y1 + ov]].map(([x, y]) => P3(x, y, base - ov * Math.tan(p)));
    const r1 = alongX ? P3(x0 + inset, (y0 + y1) / 2, zr) : P3((x0 + x1) / 2, y0 + inset, zr), r2 = alongX ? P3(x1 - inset, (y0 + y1) / 2, zr) : P3((x0 + x1) / 2, y1 - inset, zr);
    const faces = alongX ? [[e[0], e[1], r2, r1], [e[1], e[2], r2], [e[2], e[3], r1, r2], [e[3], e[0], r1]] : [[e[0], e[1], r1], [e[1], e[2], r2, r1], [e[2], e[3], r2], [e[3], e[0], r1, r2]];
    faces.forEach((fc, i) => { const col = [T.top, T.a, mix(T.top, T.b, 0.5), T.b][i]; if (fc.length === 4) B.quad(fc[0], fc[1], fc[2], fc[3], col); else B.tri(fc[0], fc[1], fc[2], col); for (let k = 0; k < fc.length; k++) B.edge(fc[k], fc[(k + 1) % fc.length], 'beyond'); });
  }
  B.end();
}

function buildContext(B, rp, st, lay) {
  const T = { top: st.context, a: mix(st.context, st.contextEdge, 0.12), b: mix(st.context, st.contextEdge, 0.25) };
  for (const c of (rp.site.context || [])) {
    if (c.type === 'building') {
      B.prism(c.footprint, 0, c.height, { tones: T, edgeCls: 'ctx' });
      if (c.roof === 'gable') { const bb = AC.bbox(c.footprint); const along = bb.w > bb.h; const rise = Math.min(bb.w, bb.h) / 2 * Math.tan(24 * deg); const z = c.height;
        const V = (s, t, zz) => along ? P3(s, t, zz) : P3(t, s, zz); const s0 = along ? bb.x0 : bb.y0, s1 = along ? bb.x1 : bb.y1, ta = along ? bb.y0 : bb.x0, tb = along ? bb.y1 : bb.x1, tm = (ta + tb) / 2;
        B.quad(V(s0, ta, z), V(s1, ta, z), V(s1, tm, z + rise), V(s0, tm, z + rise), T.top); B.quad(V(s0, tb, z), V(s1, tb, z), V(s1, tm, z + rise), V(s0, tm, z + rise), T.a);
        B.tri(V(s0, ta, z), V(s0, tb, z), V(s0, tm, z + rise), T.b); B.tri(V(s1, ta, z), V(s1, tb, z), V(s1, tm, z + rise), T.b);
        for (const [a, b] of [[V(s0, tm, z + rise), V(s1, tm, z + rise)], [V(s0, ta, z), V(s0, tm, z + rise)], [V(s0, tb, z), V(s0, tm, z + rise)], [V(s1, ta, z), V(s1, tm, z + rise)], [V(s1, tb, z), V(s1, tm, z + rise)]]) B.edge(a, b, 'ctx'); }
      // façade lines: floor bands
      for (let z = 3; z < c.height - 0.5; z += 3) { const fp = c.footprint; for (let i = 0; i < fp.length; i++) { const A = fp[i], Bq = fp[(i + 1) % fp.length]; B.edge(P3(A[0], A[1], z), P3(Bq[0], Bq[1], z), 'ctx'); } }
    } else if (c.type === 'street') {
      const [x0, y0, x1, y1] = c.rect, fp = c.footpath || 1.2, col = mix(st.ground, st.contextEdge, 0.22);
      B.prism(rectP(x0, y0 + fp, x1, y1), -0.04, -0.02, { tones: { top: col, a: col, b: col }, edgeCls: 'ctx', noVert: true });
      B.prism(rectP(x0, y0, x1, y0 + fp), -0.04, 0.1, { tones: { top: mix(st.ground, st.context, 0.5), a: mix(st.ground, st.contextEdge, 0.2), b: col }, edgeCls: 'ctx', noVert: true });
      const ym = (y0 + fp + y1) / 2; for (let x = x0 + 1; x < x1 - 2; x += 3) B.edge(P3(x, ym, -0.015), P3(x + 1.5, ym, -0.015), 'ctx');
    } else if (c.type === 'tree' && lay.trees) B.sprites.push({ kind: 'tree', p: P3(c.x, c.y, 0), h: c.h || 5, seed: hash(c.x * 7 + c.y) });
    else if (c.type === 'person' && lay.people) B.sprites.push({ kind: 'person', pose: c.pose || 'walk', p: P3(c.x, c.y, 0), seed: hash(c.x + ':' + c.y) });
  }
}
