/* Arch Luna · shared model resolver + architectural checker.
   Classic script: defines globalThis.ArchLunaChecks. Loaded by the engine page and by scripts/lib (Node vm). */
(function (root) {
  'use strict';

  // Furniture library dimensions (w × d × h, clearance in front, capacity) — knowledge/07
  const LIB = {
    'bed-double': { w: 1.6, d: 2.05, h: 0.5, clear: 0.6, beds: 2, cat: 'sleep', name: 'Double bed' },
    'bed-single': { w: 0.95, d: 2.05, h: 0.5, clear: 0.6, beds: 1, cat: 'sleep', name: 'Single bed' },
    'wardrobe': { w: 1.2, d: 0.6, h: 2.2, clear: 0.9, cat: 'storage', name: 'Wardrobe' },
    'nightstand': { w: 0.45, d: 0.4, h: 0.55, clear: 0, cat: 'sleep', name: 'Nightstand' },
    'sofa-3': { w: 2.1, d: 0.9, h: 0.8, clear: 0.45, seats: 3, cat: 'living', name: 'Sofa, 3 seat' },
    'sofa-2': { w: 1.6, d: 0.9, h: 0.8, clear: 0.45, seats: 2, cat: 'living', name: 'Sofa, 2 seat' },
    'armchair': { w: 0.8, d: 0.8, h: 0.8, clear: 0.45, seats: 1, cat: 'living', name: 'Armchair' },
    'coffee-table': { w: 1.1, d: 0.6, h: 0.4, clear: 0, cat: 'living', name: 'Coffee table' },
    'rug': { w: 2.4, d: 1.7, h: 0.01, clear: 0, cat: 'living', name: 'Rug', soft: true },
    'tv-unit': { w: 1.8, d: 0.45, h: 0.5, clear: 0, cat: 'living', name: 'Media unit' },
    'dining-table-4': { w: 1.2, d: 0.8, h: 0.75, clear: 0.75, seats: 4, chairs: 'sides', cat: 'dining', name: 'Dining table, 4' },
    'dining-table-6': { w: 1.8, d: 0.9, h: 0.75, clear: 0.75, seats: 6, chairs: 'sides', cat: 'dining', name: 'Dining table, 6' },
    'long-table': { w: 3.6, d: 0.9, h: 0.75, clear: 0.75, seats: 10, chairs: 'sides', cat: 'dining', name: 'Communal table' },
    'cafe-table-2': { w: 0.7, d: 0.7, h: 0.75, clear: 0.6, seats: 2, chairs: 'pair', cat: 'dining', name: 'Café table, 2' },
    'round-table-4': { w: 0.9, d: 0.9, h: 0.75, clear: 0.75, seats: 4, chairs: 'round', round: true, cat: 'dining', name: 'Round table, 4' },
    'bar-counter': { w: 3.0, d: 0.6, h: 1.05, clear: 1.0, seats: 5, chairs: 'stools', cat: 'dining', name: 'Bar counter' },
    'stool': { w: 0.4, d: 0.4, h: 0.75, clear: 0, seats: 1, round: true, cat: 'dining', name: 'Stool' },
    'desk': { w: 1.4, d: 0.7, h: 0.75, clear: 1.0, desks: 1, chairs: 'desk', cat: 'work', name: 'Desk' },
    'desk-bench-4': { w: 2.8, d: 1.4, h: 0.75, clear: 1.0, desks: 4, chairs: 'bench', cat: 'work', name: 'Desk bench, 4' },
    'bookshelf': { w: 1.2, d: 0.35, h: 2.0, clear: 0.8, cat: 'storage', name: 'Shelving' },
    'display-shelf': { w: 2.4, d: 0.4, h: 2.2, clear: 0.9, cat: 'storage', name: 'Display wall' },
    'display-plinth': { w: 0.6, d: 0.6, h: 0.9, clear: 1.0, cat: 'gallery', name: 'Plinth' },
    'kitchen-run': { w: 3.0, d: 0.65, h: 0.9, clear: 1.2, cat: 'kitchen', name: 'Kitchen run' },
    'kitchen-island': { w: 2.2, d: 1.0, h: 0.9, clear: 1.05, cat: 'kitchen', name: 'Kitchen island' },
    'fridge': { w: 0.7, d: 0.7, h: 1.85, clear: 1.0, cat: 'kitchen', name: 'Fridge' },
    'wc': { w: 0.4, d: 0.7, h: 0.4, clear: 0.6, cat: 'wet', name: 'WC' },
    'basin': { w: 0.6, d: 0.45, h: 0.85, clear: 0.7, cat: 'wet', name: 'Basin' },
    'bathtub': { w: 1.7, d: 0.75, h: 0.55, clear: 0.7, cat: 'wet', name: 'Bathtub' },
    'shower': { w: 0.9, d: 0.9, h: 2.1, clear: 0.7, cat: 'wet', name: 'Shower' },
    'washer': { w: 0.6, d: 0.6, h: 0.85, clear: 0.9, cat: 'wet', name: 'Washer' },
    'plant': { w: 0.5, d: 0.5, h: 1.2, clear: 0, round: true, cat: 'green', name: 'Potted plant', soft: true },
    'tree-small': { w: 2.0, d: 2.0, h: 4.0, clear: 0, round: true, cat: 'green', name: 'Courtyard tree', soft: true },
    'planter': { w: 1.2, d: 0.5, h: 0.45, clear: 0, cat: 'green', name: 'Planter' },
    'bench': { w: 1.8, d: 0.45, h: 0.45, clear: 0.6, seats: 3, cat: 'living', name: 'Bench' },
    'piano': { w: 1.5, d: 0.6, h: 1.2, clear: 0.9, cat: 'living', name: 'Upright piano' },
    'reception-desk': { w: 2.4, d: 0.8, h: 1.05, clear: 1.2, cat: 'work', name: 'Reception desk' },
    'counter-display': { w: 2.0, d: 0.7, h: 1.0, clear: 1.0, cat: 'dining', name: 'Display counter' },
    'curtain': { w: 3.0, d: 0.1, h: 2.6, clear: 0, cat: 'partition', name: 'Curtain', soft: true }
  };

  const clone = (o) => JSON.parse(JSON.stringify(o));
  const area = (p) => { let a = 0; for (let i = 0; i < p.length; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % p.length]; a += x1 * y2 - x2 * y1; } return Math.abs(a) / 2; };
  const bbox = (p) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 }; };
  const inside = (pt, poly) => { let c = false; const [x, y] = pt; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi + 1e-12) + xi)) c = !c; } return c; };
  const dims = (f) => { const L = LIB[f.type] || { w: 1, d: 1, h: 1 }; return { w: f.w || L.w, d: f.d || L.d, h: f.h || L.h, clear: L.clear || 0 }; };

  // oriented rectangle corners; rot clockwise in plan (y down), local front = +y
  function obb(cx, cy, w, d, rot) {
    const r = (rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
    return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([x, y]) => [cx + x * c - y * s, cy + x * s + y * c]);
  }
  function satOverlap(A, B) { // returns penetration depth (0 if separated)
    let min = Infinity;
    for (const P of [A, B]) for (let i = 0; i < P.length; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; let nx = y1 - y2, ny = x2 - x1; const l = Math.hypot(nx, ny); nx /= l; ny /= l;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const [x, y] of A) { const v = x * nx + y * ny; a0 = Math.min(a0, v); a1 = Math.max(a1, v); }
      for (const [x, y] of B) { const v = x * nx + y * ny; b0 = Math.min(b0, v); b1 = Math.max(b1, v); }
      const o = Math.min(a1, b1) - Math.max(a0, b0); if (o <= 0) return 0; min = Math.min(min, o);
    }
    return min;
  }
  function wallRect(w) { const [ax, ay] = w.a, [bx, by] = w.b; const L = Math.hypot(bx - ax, by - ay) || 1e-6; const ux = (bx - ax) / L, uy = (by - ay) / L, nx = -uy, ny = ux, t = (w.t || 0.15) / 2; return [[ax + nx * t, ay + ny * t], [bx + nx * t, by + ny * t], [bx - nx * t, by - ny * t], [ax - nx * t, ay - ny * t]]; }
  // Furniture footprint including attached chairs/stools so overlap checks see the real envelope
  function envelope(f) {
    const L = LIB[f.type] || {}; const D = dims(f); let w = D.w, d = D.d;
    if (L.chairs === 'sides') d += 1.0; else if (L.chairs === 'pair') d += 1.0; else if (L.chairs === 'round') { w += 1.0; d += 1.0; }
    else if (L.chairs === 'desk') { return { poly: obb(...shift(f, 0, 0.3), w, d + 0.6, f.rot), w, d: d + 0.6 }; }
    else if (L.chairs === 'bench') d += 1.0; else if (L.chairs === 'stools') return { poly: obb(...shift(f, 0, 0.3), w, d + 0.6, f.rot), w, d: d + 0.6 };
    return { poly: obb(f.x, f.y, w, d, f.rot), w, d };
  }
  function shift(f, lx, ly) { const r = (f.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [f.x + lx * c - ly * s, f.y + lx * s + ly * c]; }

  // ---------- resolve alternatives into an effective model ----------
  function resolve(project, activeOverride) {
    const p = clone(project);
    const act = Object.assign({}, activeOverride || {});
    for (const lv of p.levels) {
      for (const k of ['walls', 'openings', 'rooms', 'furniture', 'stairs', 'people', 'circulation', 'flags']) lv[k] = lv[k] || [];
      for (const coll of ['furniture', 'walls', 'openings', 'rooms', 'stairs']) lv[coll].forEach((x, i) => { x._src = { kind: 'level', level: lv.id, coll, index: i }; });
    }
    for (const g of (p.alternatives || [])) {
      const optId = act[g.id] || g.active || (g.options[0] && g.options[0].id);
      const opt = g.options.find(o => o.id === optId) || g.options[0]; if (!opt) continue;
      const lv = p.levels.find(l => l.id === g.level); if (!lv) continue;
      const tag = (kind) => (x, i) => Object.assign(x, { _src: { kind: 'alt', group: g.id, option: opt.id, coll: kind, index: i } });
      (opt.furniture || []).forEach((f, i) => lv.furniture.push(tag('furniture')(f, i)));
      (opt.walls || []).forEach((w, i) => lv.walls.push(tag('walls')(w, i)));
      (opt.openings || []).forEach((o, i) => lv.openings.push(tag('openings')(o, i)));
      (opt.people || []).forEach((o) => lv.people.push(o));
      const room = lv.rooms.find(r => r.id === g.room);
      if (room) { if (opt.roomName) room.name = opt.roomName; if (opt.roomUse) room.use = opt.roomUse; if (opt.finish) room.finish = opt.finish; room._alt = { group: g.id, option: opt.id }; }
      g._active = opt.id;
    }
    p._resolved = true;
    return p;
  }

  function wallLen(w) { return Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]); }
  function openingPoint(w, at, off) { const L = wallLen(w), ux = (w.b[0] - w.a[0]) / L, uy = (w.b[1] - w.a[1]) / L; return [w.a[0] + ux * at - uy * off, w.a[1] + uy * at + ux * off]; }

  // ---------- stats ----------
  function stats(rp) {
    const out = { levels: [], gfa: 0, nia: 0, seats: 0, desks: 0, beds: 0, rooms: 0, doors: 0, windows: 0, furniture: 0 };
    for (const lv of rp.levels) {
      const g = area(lv.outline || [[0, 0], [1, 0], [1, 1]]) - (lv.voids || []).reduce((s, v) => s + area(v), 0);
      let nia = 0, outdoor = 0; for (const r of lv.rooms) { const a = area(r.polygon); if (r.zone === 'outdoor') outdoor += a; else nia += a; }
      // rooms are traced on wall centrelines: deduct the wall footprint inside the outline (exterior walls count half)
      let wallA = 0; for (const w of lv.walls) wallA += wallLen(w) * (w.t || 0.15) * (w.type === 'exterior' ? 0.5 : 1);
      nia = Math.max(0, nia - wallA * (nia / Math.max(1e-6, nia + outdoor)));
      let seats = 0, desks = 0, beds = 0; for (const f of lv.furniture) { const L = LIB[f.type] || {}; seats += L.seats || 0; desks += L.desks || 0; beds += L.beds || 0; }
      const doors = lv.openings.filter(o => ['door', 'double', 'sliding'].includes(o.type)).length;
      const windows = lv.openings.length - doors;
      out.levels.push({ id: lv.id, name: lv.name, gfa: g, nia, outdoor, seats, desks, beds, rooms: lv.rooms.length, doors, windows, furniture: lv.furniture.length, efficiency: g ? nia / g : 0 });
      out.gfa += g; out.nia += nia; out.seats += seats; out.desks += desks; out.beds += beds; out.rooms += lv.rooms.length; out.doors += doors; out.windows += windows; out.furniture += lv.furniture.length;
    }
    out.efficiency = out.gfa ? out.nia / out.gfa : 0;
    let top = 0; for (const lv of rp.levels) top = Math.max(top, lv.elevation + lv.height);
    for (const r of (rp.roofs || [])) { const [x0, y0, x1, y1] = r.rect; const span = r.ridge === 'y' ? (x1 - x0) : (y1 - y0); const rise = r.type === 'gable' || r.type === 'hip' ? (span / 2 + (r.overhang || 0)) * Math.tan((r.pitch || 25) * Math.PI / 180) - (r.overhang || 0) * Math.tan((r.pitch || 25) * Math.PI / 180) : r.type === 'shed' ? span * Math.tan((r.pitch || 10) * Math.PI / 180) : (r.parapet || 0); top = Math.max(top, (r.base || 0) + rise); }
    out.height = top;
    return out;
  }

  // ---------- checks ----------
  function run(project, rules, activeOverride) {
    const R = rules || {}; const rp = project._resolved ? project : resolve(project, activeOverride);
    const out = []; const push = (level, code, msg, ref, lv) => out.push({ level, code, msg, ref: ref || null, lv: lv || null });
    const rr = R.rooms || {}, door = R.door || {}, st = R.stair || {}, fu = R.furniture || {}, dl = R.daylight || {}, oc = R.occupancy || {};

    for (const lv of rp.levels) {
      const wallsById = Object.fromEntries(lv.walls.map(w => [w.id, w]));
      const isPublic = lv.rooms.some(r => r.zone === 'public');
      // rooms
      for (const r of lv.rooms) {
        const a = area(r.polygon), b = bbox(r.polygon), side = Math.min(b.w, b.h); const req = rr[r.use];
        if (req) {
          if (a < req.minArea) push('error', 'ROOM_MIN_AREA', `${r.name}: ${a.toFixed(1)} m² is below the ${req.minArea} m² minimum for ${r.use}.`, r.id, lv.id);
          if (side < req.minSide) push('warn', 'ROOM_MIN_SIDE', `${r.name}: shortest side ${side.toFixed(2)} m is under ${req.minSide} m.`, r.id, lv.id);
        }
      }
      for (let i = 0; i < lv.rooms.length; i++) for (let j = i + 1; j < lv.rooms.length; j++) {
        const A = lv.rooms[i].polygon, B = lv.rooms[j].polygon; if (satOverlap(A, B) > 0.05 && A.length === 4 && B.length === 4) push('error', 'ROOM_OVERLAP', `${lv.rooms[i].name} and ${lv.rooms[j].name} overlap.`, lv.rooms[i].id, lv.id);
      }
      // openings
      const byWall = {};
      for (const o of lv.openings) {
        const w = wallsById[o.wall]; if (!w) { push('error', 'OPENING_HOST', `${o.tag || o.id}: host wall ${o.wall} not found.`, o.id, lv.id); continue; }
        const L = wallLen(w), pier = door.pierMin ?? 0.1;
        if (o.at - o.w / 2 < pier - 1e-6 || o.at + o.w / 2 > L - pier + 1e-6) push('error', 'OPENING_FIT', `${o.tag || o.id} (${o.w.toFixed(2)} m) does not fit in wall ${w.id} with ${pier} m piers.`, o.id, lv.id);
        (byWall[o.wall] = byWall[o.wall] || []).push(o);
        if (['door', 'double', 'sliding'].includes(o.type)) {
          const min = w.type === 'exterior' ? (door.entranceMin ?? 0.85) : (door.minWidth ?? 0.8);
          if (o.w < min) push('error', 'DOOR_WIDTH', `${o.tag || o.id}: ${Math.round(o.w * 1000)} mm clear is under ${Math.round(min * 1000)} mm.`, o.id, lv.id);
          if ((o.h || 2.1) < (door.minHeight ?? 2.0)) push('warn', 'DOOR_HEIGHT', `${o.tag || o.id}: head height ${o.h} m is low.`, o.id, lv.id);
        }
      }
      for (const k in byWall) { const s = byWall[k].slice().sort((a, b) => a.at - b.at); for (let i = 1; i < s.length; i++) if (s[i].at - s[i].w / 2 < s[i - 1].at + s[i - 1].w / 2 + 0.05) push('error', 'OPENING_CLASH', `${s[i - 1].tag} and ${s[i].tag} overlap on wall ${k}.`, s[i].id, lv.id); }
      // stairs
      for (const s of lv.stairs) {
        const n = s.risers || 18, riser = lv.height / n, max = isPublic ? (st.riserMaxPublic ?? 0.18) : (st.riserMax ?? 0.19);
        if (riser > max + 1e-6) push('error', 'STAIR_RISER', `${s.id}: riser ${Math.round(riser * 1000)} mm exceeds ${Math.round(max * 1000)} mm${isPublic ? ' (public)' : ''}.`, s.id, lv.id);
        let going;
        if (s.type === 'spiral') {
          const dia = 2 * (s.r || 1); if (dia < (st.spiralDiaMin ?? 1.4)) push('error', 'STAIR_WIDTH', `${s.id}: spiral Ø${dia.toFixed(2)} m is under Ø${st.spiralDiaMin} m.`, s.id, lv.id);
          going = ((s.sweep || 360) * Math.PI / 180) * ((s.r || 1) * 0.6) / n;
        } else { going = (s.len || 4) / Math.max(1, n - 1); if ((s.w || 1) < (isPublic ? st.widthPublic ?? 1.1 : st.widthMin ?? 0.8)) push('error', 'STAIR_WIDTH', `${s.id}: clear width ${s.w} m is too narrow.`, s.id, lv.id); }
        const b = 2 * riser + going, tmin = s.type === 'spiral' ? (st.spiralTreadMin ?? 0.19) : (st.treadMin ?? 0.25);
        if (s.type !== 'spiral' && (b < (st.blondelMin ?? 0.6) - 0.005 || b > (st.blondelMax ?? 0.65) + 0.005)) push('warn', 'STAIR_BLONDEL', `${s.id}: 2R+G = ${Math.round(b * 1000)} mm (target 600–650).`, s.id, lv.id);
        if (going < tmin - 0.005) push('warn', 'STAIR_TREAD', `${s.id}: going ${Math.round(going * 1000)} mm at the walkline is under ${Math.round(tmin * 1000)} mm.`, s.id, lv.id);
        else push('info', 'STAIR_OK', `${s.id}: ${n} risers × ${Math.round(riser * 1000)} mm, going ${Math.round(going * 1000)} mm at the walkline.`, s.id, lv.id);
      }
      // furniture
      const envs = lv.furniture.map(f => ({ f, e: envelope(f), L: LIB[f.type] || {} }));
      for (const { f, L } of envs) {
        if (!LIB[f.type]) push('warn', 'FURN_UNKNOWN', `${f.id}: unknown furniture type “${f.type}”.`, f.id, lv.id);
        if (!lv.rooms.some(r => inside([f.x, f.y], r.polygon))) push('warn', 'FURN_OUTSIDE_ROOM', `${f.label || L.name || f.type} (${f.id}) is not inside any room.`, f.id, lv.id);
      }
      const tol = fu.overlapTolerance ?? 0.02;
      for (let i = 0; i < envs.length; i++) for (let j = i + 1; j < envs.length; j++) {
        const A = envs[i], B = envs[j]; if (A.L.soft || B.L.soft) continue;
        const o = satOverlap(A.e.poly, B.e.poly); if (o > tol) push('warn', 'FURN_OVERLAP', `${A.L.name || A.f.type} (${A.f.id}) and ${B.L.name || B.f.type} (${B.f.id}) overlap by ${Math.round(o * 1000)} mm.`, B.f.id, lv.id);
      }
      const wt = fu.wallTolerance ?? 0.03;
      for (const { f, L } of envs) {
        if (L.soft) continue; const D = dims(f); const body = obb(f.x, f.y, D.w, D.d, f.rot);
        for (const w of lv.walls) { if (w.type === 'low') continue; const o = satOverlap(body, wallRect(w)); if (o > wt) { push('warn', 'FURN_WALL_CLASH', `${L.name || f.type} (${f.id}) cuts into wall ${w.id} by ${Math.round(o * 1000)} mm.`, f.id, lv.id); break; } }
        if (fu.checkClearance !== false && D.clear > 0 && !L.chairs) {
          const [cx, cy] = shift(f, 0, D.d / 2 + D.clear / 2); const zone = obb(cx, cy, D.w * 0.8, D.clear * 0.9, f.rot);
          for (const w of lv.walls) { if (w.type === 'glass' || w.type === 'low') continue; if (satOverlap(zone, wallRect(w)) > 0.05) { push('info', 'FURN_CLEARANCE', `${L.name || f.type} (${f.id}): the ${D.clear} m access zone in front is blocked by wall ${w.id}.`, f.id, lv.id); break; } }
        }
      }
      // daylight
      for (const r of lv.rooms) {
        if (!(dl.habitableUses || []).includes(r.use)) continue; const a = area(r.polygon); let glaz = 0;
        for (const o of lv.openings) { if (!['window', 'glazing', 'lattice', 'sliding', 'double'].includes(o.type)) continue; const w = wallsById[o.wall]; if (!w) continue; const p1 = openingPoint(w, o.at, 0.3), p2 = openingPoint(w, o.at, -0.3); if (inside(p1, r.polygon) || inside(p2, r.polygon)) glaz += o.w * (o.h || 1.2) * (o.type === 'lattice' ? 0.6 : 1); }
        for (const w of lv.walls) { if (w.type !== 'glass') continue; const L = wallLen(w); const p1 = openingPoint(w, L / 2, 0.3), p2 = openingPoint(w, L / 2, -0.3); if (inside(p1, r.polygon) || inside(p2, r.polygon)) glaz += L * 2.2 * 0.8; }
        const ratio = glaz / a; const req = dl.habitableRatio ?? 0.142;
        if (ratio < req) push('warn', 'DAYLIGHT_RATIO', `${r.name}: glazing ${glaz.toFixed(1)} m² = 1/${(1 / Math.max(ratio, 1e-3)).toFixed(0)} of floor area; target ≥ 1/${(1 / req).toFixed(0)}.`, r.id, lv.id);
      }
      // occupancy & egress
      let load = 0; for (const r of lv.rooms) { const fct = oc[r.use]; if (fct) load += area(r.polygon) / fct; }
      const exits = lv.stairs.length + (lv.elevation === 0 ? lv.openings.filter(o => ['door', 'double'].includes(o.type) && wallsById[o.wall] && wallsById[o.wall].type === 'exterior').length : 0);
      const upper = rp.levels.filter(l => l.elevation < lv.elevation && (l.stairs || []).length).length;
      const routes = lv.elevation === 0 ? exits : Math.max(1, upper);
      if (load > (oc.assemblyTwoExits ?? 49) && routes < 2) push('warn', 'EGRESS_EXITS', `${lv.name}: occupant load ≈ ${Math.round(load)} needs two independent exits; only ${routes} found.`, null, lv.id);
      else if (load > 0) push('info', 'OCCUPANCY', `${lv.name}: design occupant load ≈ ${Math.round(load)} persons.`, null, lv.id);
    }
    const S = stats(rp); const hl = R.heightLimit || (project.site && project.site.heightLimit);
    if (hl && S.height > hl) push('error', 'HEIGHT_LIMIT', `Top of roof ${S.height.toFixed(2)} m exceeds the ${hl} m limit.`, null, null);
    return out;
  }

  root.ArchLunaChecks = { LIB, resolve, run, stats, area, bbox, inside, obb, satOverlap, dims, envelope, wallLen, openingPoint, clone };
})(typeof globalThis !== 'undefined' ? globalThis : this);
