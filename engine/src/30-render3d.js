// ===== 3D renderer: orthographic axo, classed fat lines, entourage sprites, labels, picking, drag =====
const V3 = { renderer: null, scene: null, camera: null, controls: null, root: null, pick: [], lineMats: [], w: 1, h: 1, dirty: true, labels: [], selObj: null, center: new THREE.Vector3(), ground: null, sun: null, texCache: new Map(), anim: null };
const PRESETS = {
  'iso-sw': { d: [-1, 1], el: 35.264 }, 'iso-se': { d: [1, 1], el: 35.264 }, 'iso-ne': { d: [1, -1], el: 35.264 }, 'iso-nw': { d: [-1, -1], el: 35.264 },
  'plano': { d: [-1, 1], el: 50 }, 'top': { d: [0, 1], el: 89.9 }, 'front': { d: [0, 1], el: 0 }, 'side': { d: [-1, 0], el: 0 }
};

function init3d() {
  const host = $('#c3d');
  const r = V3.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1)); r.setClearColor(0x000000, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  host.appendChild(r.domElement);
  V3.scene = new THREE.Scene();
  V3.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -2000, 2000);
  const c = V3.controls = new OrbitControls(V3.camera, r.domElement);
  c.enableDamping = true; c.dampingFactor = 0.14; c.screenSpacePanning = true; c.zoomToCursor = true; c.minZoom = 0.2; c.maxZoom = 40; c.maxPolarAngle = Math.PI / 2;
  c.addEventListener('change', () => { V3.dirty = true; }); c.addEventListener('start', () => { V3.userMoved = true; });
  new ResizeObserver(() => resize3d()).observe(host);
  resize3d();
  r.setAnimationLoop(tick);
  bindPick(r.domElement);
}
function resize3d() {
  const host = $('#c3d'); const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight); V3.w = w; V3.h = h;
  V3.renderer.setSize(w, h, false); const a = w / h, s = 14; const cam = V3.camera; cam.left = -s * a; cam.right = s * a; cam.top = s; cam.bottom = -s; cam.updateProjectionMatrix();
  for (const m of V3.lineMats) m.resolution.set(w, h); V3.dirty = true;
  if (V3.fitted && !V3.userMoved && !V3.anim) { clearTimeout(V3._rf); V3._rf = setTimeout(() => setCamera(S.view.camera || 'iso-sw', false), 60); }
}
function tick(t) {
  if (V3.anim) { const k = clamp((t - V3.anim.t0) / V3.anim.dur, 0, 1), e = 1 - Math.pow(1 - k, 3); V3.camera.position.lerpVectors(V3.anim.p0, V3.anim.p1, e); V3.controls.target.lerpVectors(V3.anim.q0, V3.anim.q1, e); V3.camera.zoom = V3.anim.z0 + (V3.anim.z1 - V3.anim.z0) * e; V3.camera.updateProjectionMatrix(); if (k >= 1) V3.anim = null; V3.dirty = true; }
  const moved = V3.controls.update();
  if ((moved || V3.dirty) && !$('#c3d').hidden) { V3.renderer.render(V3.scene, V3.camera); updateLabels(); V3.dirty = false; }
}

// ---------- canvas textures for entourage ----------
function personTex(pose, fill, edge, seed) {
  const key = ['p', pose, fill, edge, Math.floor(seed * 4)].join('|'); if (V3.texCache.has(key)) return V3.texCache.get(key);
  const W = 160, H = 256, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = edge ? '#ffffff' : fill; g.strokeStyle = edge || fill; g.lineWidth = edge ? 4 : 1; g.lineJoin = 'round'; g.lineCap = 'round';
  const v = seed * 10; const body = (x, s = 1, h0 = 0) => {
    g.save(); g.translate(x, h0); g.scale(s, s);
    g.beginPath(); g.arc(0, 26, 15, 0, Math.PI * 2); g.fill(); if (edge) g.stroke();
    g.beginPath(); g.moveTo(-22, 50); g.quadraticCurveTo(0, 42, 22, 50); g.lineTo(18 + (v % 3), 140); g.lineTo(-18, 140); g.closePath(); g.fill(); if (edge) g.stroke();
    if (pose === 'walk') { g.beginPath(); g.moveTo(-14, 136); g.lineTo(-30, 246); g.lineTo(-18, 248); g.lineTo(-2, 150); g.lineTo(8, 150); g.lineTo(24, 248); g.lineTo(36, 244); g.lineTo(16, 136); g.closePath(); g.fill(); if (edge) g.stroke(); g.lineWidth = 11; g.strokeStyle = edge || fill; g.beginPath(); g.moveTo(-20, 56); g.lineTo(-34, 128); g.moveTo(20, 56); g.lineTo(36, 120); g.stroke(); }
    else { g.beginPath(); g.moveTo(-17, 136); g.lineTo(-16, 248); g.lineTo(-3, 248); g.lineTo(0, 152); g.lineTo(3, 248); g.lineTo(16, 248); g.lineTo(17, 136); g.closePath(); g.fill(); if (edge) g.stroke(); g.lineWidth = 11; g.strokeStyle = edge || fill; g.beginPath(); g.moveTo(-20, 56); g.lineTo(-27, 132); g.moveTo(20, 56); g.lineTo(pose === 'wave' ? 34 : 27, pose === 'wave' ? 4 : 132); g.stroke(); }
    g.restore();
  };
  if (pose === 'sit') {
    g.save(); g.translate(W / 2, 70);
    g.beginPath(); g.arc(0, 26, 15, 0, Math.PI * 2); g.fill(); if (edge) g.stroke();
    g.beginPath(); g.moveTo(-22, 50); g.quadraticCurveTo(0, 42, 22, 50); g.lineTo(18, 128); g.lineTo(-18, 128); g.closePath(); g.fill(); if (edge) g.stroke();
    g.beginPath(); g.moveTo(-18, 122); g.lineTo(34, 120); g.lineTo(36, 186); g.lineTo(22, 186); g.lineTo(22, 138); g.lineTo(-18, 138); g.closePath(); g.fill(); if (edge) g.stroke();
    g.lineWidth = 10; g.strokeStyle = edge || fill; g.beginPath(); g.moveTo(-18, 58); g.lineTo(-6, 112); g.lineTo(26, 108); g.stroke(); g.restore();
  } else if (pose === 'child') body(W / 2, 0.62, H - 0.62 * 250);
  else if (pose === 'dog') { body(W / 2 - 26, 0.92, H - 0.92 * 250); g.beginPath(); g.ellipse(W / 2 + 46, 214, 24, 11, 0, 0, Math.PI * 2); g.fill(); g.fillRect(W / 2 + 26, 216, 5, 32); g.fillRect(W / 2 + 60, 216, 5, 32); g.beginPath(); g.arc(W / 2 + 72, 200, 9, 0, Math.PI * 2); g.fill(); g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 54, 130); g.lineTo(W / 2 + 66, 200); g.stroke(); }
  else if (pose === 'bike') { g.lineWidth = 6; g.strokeStyle = edge || fill; g.beginPath(); g.arc(28, 218, 30, 0, Math.PI * 2); g.arc(132, 218, 30, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.moveTo(28, 218); g.lineTo(70, 150); g.lineTo(120, 150); g.lineTo(132, 218); g.moveTo(70, 150); g.lineTo(84, 218); g.lineTo(120, 150); g.stroke(); g.save(); g.translate(80, 0); g.beginPath(); g.arc(8, 40, 14, 0, Math.PI * 2); g.fill(); g.beginPath(); g.moveTo(-6, 56); g.lineTo(18, 60); g.lineTo(0, 140); g.lineTo(-18, 138); g.closePath(); g.fill(); g.lineWidth = 10; g.beginPath(); g.moveTo(4, 64); g.lineTo(36, 140); g.moveTo(-10, 138); g.lineTo(8, 184); g.lineTo(4, 214); g.stroke(); g.restore(); }
  else body(W / 2);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; V3.texCache.set(key, tex); return tex;
}
function treeTex(mode, fill, edge, seed) {
  const key = ['t', mode, fill, edge, Math.floor(seed * 6)].join('|'); if (V3.texCache.has(key)) return V3.texCache.get(key);
  const W = 256, H = 320, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  let s = seed * 9301 + 49297; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  g.strokeStyle = edge; g.lineCap = 'round';
  // trunk and branches
  const br = (x, y, a, len, w, d) => { if (d > 5 || len < 8) return; const x2 = x + Math.sin(a) * len, y2 = y - Math.cos(a) * len; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(x2, y2); g.stroke(); br(x2, y2, a - 0.35 - rnd() * 0.35, len * 0.72, w * 0.68, d + 1); br(x2, y2, a + 0.3 + rnd() * 0.35, len * 0.7, w * 0.68, d + 1); };
  br(W / 2, H - 2, 0, 96, 6, 0);
  const blobs = []; for (let i = 0; i < 16; i++) { const a = rnd() * Math.PI * 2, r = rnd() * 62; blobs.push([W / 2 + Math.cos(a) * r * 1.15, 118 + Math.sin(a) * r * 0.95, 26 + rnd() * 26]); }
  if (mode === 'dots') { g.fillStyle = fill; for (let i = 0; i < 900; i++) { const b = blobs[i % blobs.length], a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * b[2]; g.globalAlpha = 0.45 + rnd() * 0.55; g.fillRect(b[0] + Math.cos(a) * r, b[1] + Math.sin(a) * r, 2.2, 2.2); } g.globalAlpha = 1; }
  else {
    g.lineWidth = 5; g.strokeStyle = edge; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = fill; for (const [x, y, r] of blobs) { g.beginPath(); g.arc(x, y, r - 1, 0, Math.PI * 2); g.fill(); }
    g.lineWidth = 1.4; g.globalAlpha = 0.55; for (let i = 0; i < 26; i++) { const b = blobs[Math.floor(rnd() * blobs.length)]; const x = b[0] + (rnd() - 0.5) * b[2], y = b[1] + (rnd() - 0.5) * b[2]; g.beginPath(); g.arc(x, y, 6 + rnd() * 8, Math.PI * (0.1 + rnd() * 0.3), Math.PI * (0.7 + rnd() * 0.3)); g.stroke(); } g.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; V3.texCache.set(key, tex); return tex;
}
function groundTex(st) {
  const key = ['g', st.ground, st.groundPattern, st.groundInk].join('|'); if (V3.texCache.has(key)) return V3.texCache.get(key);
  const N = 512, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'); g.fillStyle = st.ground; g.fillRect(0, 0, N, N); g.fillStyle = st.groundInk; g.strokeStyle = st.groundInk;
  let s = 7; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  if (st.groundPattern === 'dots') for (let y = 8; y < N; y += 16) for (let x = 8 + (y / 16 % 2) * 8; x < N; x += 16) { g.beginPath(); g.arc(x + (rnd() - 0.5) * 3, y + (rnd() - 0.5) * 3, 1.3, 0, Math.PI * 2); g.fill(); }
  if (st.groundPattern === 'stipple') for (let i = 0; i < 5200; i++) g.fillRect(rnd() * N, rnd() * N, 1.6, 1.6);
  if (st.groundPattern === 'speckle') for (let i = 0; i < 900; i++) { g.save(); g.translate(rnd() * N, rnd() * N); g.rotate(rnd() * 6); g.fillRect(0, 0, 4, 1.4); g.restore(); }
  if (st.groundPattern === 'contours') { const c = contourCanvas(1024, 1024, st.ground, st.groundInk, 11, 26, 1.4); V3.texCache.set(key, c.tex || (c.tex = Object.assign(new THREE.CanvasTexture(c), { colorSpace: THREE.SRGBColorSpace, anisotropy: 8 }))); return V3.texCache.get(key); }
  if (st.groundPattern === 'grid') { g.lineWidth = 1; for (let i = 0; i <= N; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, N); g.moveTo(0, i); g.lineTo(N, i); g.stroke(); } }
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; V3.texCache.set(key, tex); return tex;
}

// Topographic contour field (R19): smooth noise → marching squares isolines
function contourCanvas(W, H, bg, ink, seed = 7, levels = 22, lw = 1.2, accent) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
  let s = seed; const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
  const bumps = Array.from({ length: 14 }, () => [rnd() * W, rnd() * H, (0.06 + rnd() * 0.18) * W, rnd() * 2 - 0.6]);
  const N = 96, cw = W / N, ch = H / N; const F = (x, y) => { let v = 0; for (const [bx, by, r, a] of bumps) { const d = ((x - bx) ** 2 + (y - by) ** 2) / (r * r); v += a * Math.exp(-d); } return v + 0.15 * Math.sin(x / W * 7 + y / H * 3) + 0.1 * Math.cos(y / H * 9 - x / W * 2); };
  const vals = []; for (let j = 0; j <= N; j++) { vals.push([]); for (let i = 0; i <= N; i++) vals[j].push(F(i * cw, j * ch)); }
  let mn = 1e9, mx = -1e9; for (const r of vals) for (const v of r) { mn = Math.min(mn, v); mx = Math.max(mx, v); }
  g.strokeStyle = ink; g.lineWidth = lw; g.lineCap = 'round';
  for (let k = 1; k < levels; k++) {
    const iso = mn + (mx - mn) * k / levels; g.globalAlpha = 0.55 + 0.45 * (k % 5 === 0 ? 1 : 0.45); g.beginPath();
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const a = vals[j][i], b = vals[j][i + 1], c = vals[j + 1][i + 1], d = vals[j + 1][i]; const idx = (a > iso) | ((b > iso) << 1) | ((c > iso) << 2) | ((d > iso) << 3); if (idx === 0 || idx === 15) continue;
      const x = i * cw, y = j * ch; const L = (p, q) => (iso - p) / (q - p || 1e-9);
      const T = [x + cw * L(a, b), y], Rr = [x + cw, y + ch * L(b, c)], Bm = [x + cw * L(d, c), y + ch], Lf = [x, y + ch * L(a, d)];
      const seg = { 1: [Lf, T], 2: [T, Rr], 3: [Lf, Rr], 4: [Rr, Bm], 5: [Lf, T, Rr, Bm], 6: [T, Bm], 7: [Lf, Bm], 8: [Lf, Bm], 9: [T, Bm], 10: [Lf, Rr, T, Bm], 11: [Rr, Bm], 12: [Lf, Rr], 13: [T, Rr], 14: [Lf, T] }[idx];
      for (let m = 0; m < seg.length; m += 2) { g.moveTo(seg[m][0], seg[m][1]); g.lineTo(seg[m + 1][0], seg[m + 1][1]); }
    }
    g.stroke();
  }
  g.globalAlpha = 1;
  if (accent) { g.strokeStyle = accent; g.fillStyle = accent; g.lineWidth = lw * 1.6; for (let p = 0; p < 2; p++) { let x = W * (0.45 + p * 0.22), y = 0; g.beginPath(); g.moveTo(x, y); const pts = []; while (y < H * 0.7) { x += (rnd() - 0.5) * W * 0.07; y += H * 0.05; g.lineTo(x, y); if (rnd() > 0.6) pts.push([x, y]); } g.stroke(); for (const [px, py] of pts) { g.beginPath(); g.arc(px, py, lw * 3, 0, Math.PI * 2); g.fill(); } } }
  return cv;
}

// ---------- B → THREE objects ----------
function lineObj(arr, color, width, dashed, dash) {
  if (!arr.length) return null;
  const geo = new LineSegmentsGeometry(); geo.setPositions(new Float32Array(arr));
  const mat = new LineMaterial({ color: new THREE.Color(color), linewidth: width, worldUnits: false, dashed: !!dashed, dashSize: dash ? dash[0] : 0.2, gapSize: dash ? dash[1] : 0.15, dashScale: 1 });
  mat.resolution.set(V3.w, V3.h); V3.lineMats.push(mat);
  const o = new LineSegments2(geo, mat); if (dashed) o.computeLineDistances(); return o;
}
function objectsFrom(B, st, opts = {}) {
  const g = new THREE.Group(); const pick = [];
  const faceMat = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 1.2, polygonOffsetUnits: 1.2 });
  for (const e of B.ents) {
    if (!e.pos.length) continue; const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(e.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(e.col, 3)); geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, faceMat); m.userData.ent = e; m.castShadow = true; g.add(m); if (e.ref) pick.push(m);
  }
  if (B.glass.length) { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(B.glass, 3)); g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: st.glass, transparent: true, opacity: st.glassOpacity, side: THREE.DoubleSide, depthWrite: false }))); }
  const k = opts.lineScale || 1;
  const L = [[B.E.ctx, st.contextEdge, st.lw * 0.7], [B.E.fine, st.furnitureEdge || st.edge, Math.max(0.5, st.lw * 0.62)], [B.E.beyond, st.edge, st.lw], [B.E.cut, st.edgeCut, st.lwCut]];
  for (const [arr, col, w] of L) { const o = lineObj(arr, col, w * k); if (o) g.add(o); }
  const d = lineObj(B.dash, st.edge, 1 * k, true, [0.3, 0.22]); if (d) g.add(d);
  const c = lineObj(B.circ, st.circulation, 2.4 * k, true, [0.12, 0.16]); if (c) { c.renderOrder = 5; g.add(c); }
  for (const s of B.sprites) {
    let tex, h, w;
    if (s.kind === 'person') { tex = personTex(s.pose, st.people, st.peopleEdge, s.seed); h = s.pose === 'child' ? 1.75 : s.pose === 'sit' ? 1.75 : 1.75; w = h * 160 / 256; }
    else { tex = treeTex(st.treeMode, st.tree, st.treeEdge, s.seed); h = s.h; w = h * 0.8; }
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, alphaTest: 0.05 })); sp.center.set(0.5, 0); sp.scale.set(w, h, 1); sp.position.set(...s.p); g.add(sp);
  }
  return { g, pick };
}

function stageVars(st) {
  const el = $('#stage'); const font = { mono: 'var(--f-mono)', display: 'var(--f-display)', serif: "'IBM Plex Serif',Georgia,serif", ui: 'var(--f-ui)' }[st.labelFont] || 'var(--f-ui)';
  el.style.setProperty('--stage', st.bg); el.style.background = st.bg2 && st.bg2 !== st.bg ? `linear-gradient(180deg, ${st.bg} 0%, ${st.bg2} 62%)` : st.bg;
  el.style.setProperty('--slab', st.label); el.style.setProperty('--slink', st.link || (lum(st.bg) < 0.35 ? '#78A9FF' : '#0F62FE')); el.style.setProperty('--sf', font); el.style.setProperty('--sbg', st.bg);
  const dark = lum(st.bg) < 0.35; el.style.setProperty('--sflag', dark ? st.label : st.label); el.style.setProperty('--sflagfg', st.bg2 || st.bg);
  el.style.setProperty('--scard', dark ? mix(st.bg, '#ffffff', 0.06) : mix(st.bg, '#ffffff', 0.6)); el.style.setProperty('--sline', mix(st.bg, st.label, 0.25));
  $('#sky').innerHTML = st.sky === 'clouds' ? cloudsSVG(mix(st.bg, '#ffffff', 0.42)) : '';
}
function cloudsSVG(c) {
  const cl = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><ellipse cx="0" cy="0" rx="60" ry="14"/><ellipse cx="-22" cy="-9" rx="26" ry="14"/><ellipse cx="14" cy="-13" rx="30" ry="18"/><ellipse cx="44" cy="-4" rx="22" ry="11"/></g>`;
  return `<svg width="100%" height="100%" viewBox="0 0 1000 600" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${cl(140, 120, 1.6)}${cl(520, 70, 1.1)}${cl(820, 150, 1.8)}${cl(330, 230, 1.0)}${cl(690, 260, 1.3)}<path d="M90 60 q8 -8 16 0 q8 -8 16 0" stroke="${c}" stroke-width="3" fill="none"/><path d="M130 82 q6 -6 12 0 q6 -6 12 0" stroke="${c}" stroke-width="3" fill="none"/></svg>`;
}

// ---------- main build ----------
R.build3d = function build3d() {
  const st = ST(); stageVars(st);
  if (V3.root) { V3.scene.remove(V3.root); V3.root.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material && !o.material.map) o.material.dispose?.(); }); }
  V3.lineMats = [];
  const B = buildModel(S.rp, { st, view: S.view, sel: S.sel });
  const { g, pick } = objectsFrom(B, st); V3.root = g; V3.pick = pick; V3.B = B;
  // ground
  const gt = groundTex(st); if (st.groundPattern === 'contours') gt.repeat.set(1, 1); else gt.repeat.set(40, 40);
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshBasicMaterial({ map: gt, polygonOffset: true, polygonOffsetFactor: 4, polygonOffsetUnits: 4 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(4, -0.06, 10); g.add(ground);
  // sun & shadows
  const sunOn = st.shadow || S.sun.on;
  if (sunOn) {
    const sp = sunPosition(); const sh = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.ShadowMaterial({ opacity: st.shadowOpacity ?? (st.shadow ? 0.2 : 0.26), color: new THREE.Color(st.shadowColor || (st.shadow ? '#000000' : mix(st.poche, '#000000', 0.35))) }));
    sh.rotation.x = -Math.PI / 2; sh.position.set(4, -0.05, 10); sh.receiveShadow = true; g.add(sh);
    if (sp.el > 0) {
      const dl = new THREE.DirectionalLight(0xffffff, 1); const dir = sunDir3(sp); dl.position.set(4 + dir.x * 60, dir.y * 60, 10 + dir.z * 60); dl.target.position.set(4, 0, 10); dl.castShadow = true;
      dl.shadow.mapSize.set(2048, 2048); const cam = dl.shadow.camera; cam.left = -40; cam.right = 40; cam.top = 40; cam.bottom = -40; cam.near = 1; cam.far = 200; dl.shadow.bias = -0.0008; g.add(dl, dl.target);
    }
  }
  V3.scene.add(g);
  buildLabels(B, st);
  updateSelLines();
  if (!V3.fitted) { setCamera(S.view.camera || 'iso-sw', false); V3.fitted = true; }
  if (S.afterBuild) { const f = S.afterBuild; S.afterBuild = null; f(); }
  V3.dirty = true;
};

function modelBox() { const b = new THREE.Box3(); for (const m of V3.pick) { m.geometry.computeBoundingBox(); b.union(m.geometry.boundingBox); } if (b.isEmpty()) b.set(new THREE.Vector3(0, 0, 0), new THREE.Vector3(10, 10, 10)); return b; }
function setCamera(name, animate = true) {
  const p = typeof name === 'object' ? name : (PRESETS[name] || PRESETS['iso-sw']); if (typeof name === 'string') S.view.camera = name;
  const box = modelBox(); const ctr = box.getCenter(new THREE.Vector3());
  const hl = Math.hypot(p.d[0], p.d[1]) || 1, el = p.el * deg; const dir = new THREE.Vector3(p.d[0] / hl * Math.cos(el), Math.sin(el), p.d[1] / hl * Math.cos(el));
  const pos = ctr.clone().add(dir.clone().multiplyScalar(300));
  const cam = V3.camera; const up = name === 'top' ? new THREE.Vector3(0, 0, -1) : new THREE.Vector3(0, 1, 0);
  // fit: project box corners onto camera basis
  const fwd = dir.clone().negate(), right = new THREE.Vector3().crossVectors(fwd, up).normalize(), upv = new THREE.Vector3().crossVectors(right, fwd).normalize();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (let i = 0; i < 8; i++) { const c = new THREE.Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).sub(ctr); const a = c.dot(right), b = c.dot(upv); x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); }
  const aspect = V3.w / V3.h, margin = 1.04; const hud = $('#hud'); const film = document.body.classList.contains('film'); const tilesH = film ? 0 : (hud && !hud.hidden ? (hud.offsetHeight || 132) : 0) + 20; const topH = film ? 0 : V3.w > 760 ? 150 : 90;
  const hero = $('#titleBoard'); const wide = V3.w > 760 && !film; const heroW = wide && hero && !hero.hidden ? Math.min(V3.w * 0.3, 300) : 0; const cardW = !film && S.tab === 'axo' && V3.w > 1100 && S.view.layers.annotations ? 250 : 0;
  const freeW = Math.max(0.4, (V3.w - heroW * 0.4 - cardW) / V3.w), freeH = Math.max(0.35, (V3.h - tilesH - topH) / V3.h);
  let zoom = Math.min((cam.right - cam.left) * freeW / ((x1 - x0) * margin), (cam.top - cam.bottom) * freeH / ((y1 - y0) * margin));
  const unitPx = V3.h / ((cam.top - cam.bottom) / zoom); const lift = (tilesH - topH) / 2 / unitPx; const slide = (heroW * 0.55 - cardW) / 2 / unitPx;
  const off = right.clone().multiplyScalar((x0 + x1) / 2 - slide).add(upv.clone().multiplyScalar((y0 + y1) / 2 - lift)); const tgt = ctr.clone().add(off); pos.add(off);
  cam.up.copy(up); void aspect;
  if (S.zoomMul && typeof name === 'string') zoom *= S.zoomMul;
  V3.lastFit = { zoom, tgt: tgt.clone(), pos: pos.clone() };
  if (animate) V3.anim = { t0: performance.now(), dur: 420, p0: cam.position.clone(), p1: pos, q0: V3.controls.target.clone(), q1: tgt, z0: cam.zoom, z1: zoom };
  else { cam.position.copy(pos); V3.controls.target.copy(tgt); cam.zoom = zoom; cam.updateProjectionMatrix(); }
  V3.dirty = true;
}

// ---------- labels & callouts ----------
function buildLabels(B, st) {
  const host = $('#labels'); host.innerHTML = ''; V3.labels = [];
  const lay = S.view.layers; const v = new THREE.Vector3();
  for (const L of B.labels) {
    if (L.kind !== 'level' && !lay.labels && L.kind !== 'anno') continue;
    if (L.kind === 'level' && !lay.labels) continue;
    const el = document.createElement('div'); el.className = 'lab ' + L.kind;
    if (L.kind === 'level') el.innerHTML = `<b>${esc(L.name.toUpperCase())} &nbsp;${L.elev >= 0 ? '+' : ''}${fmt(L.elev, 3)}</b>${esc(L.use || '')}`;
    else if (L.kind === 'anno') el.textContent = L.n;
    else el.textContent = L.text;
    host.appendChild(el); V3.labels.push({ L, el, v: v.clone().set(...L.p) });
    if (L.kind === 'anno') { const card = document.createElement('div'); card.className = 'callout'; card.innerHTML = `<b><i>${String(L.n).padStart(2, '0')}</i>${esc(L.title)}</b><p>${esc(L.body)}</p>`; host.appendChild(card); V3.labels[V3.labels.length - 1].card = card; }
  }
  const tb = $('#titleBoard'); const m = S.project.meta; const loc = (S.project.site || {}).location || {};
  const coord = loc.lat != null ? `${Math.abs(loc.lat).toFixed(4)}° ${loc.lat >= 0 ? 'N' : 'S'}, ${Math.abs(loc.lon).toFixed(4)}° ${loc.lon >= 0 ? 'E' : 'W'}` : '';
  tb.innerHTML = S.tab === 'axo' || S.tab === 'section' ? `<div class="coord">${esc(coord)}</div><h2>${esc(m.name || '')}${m.subtitle ? ` <span>${esc(m.subtitle)}</span>` : ''}</h2><p>${esc(S.tab === 'section' ? 'Section A–A through the spiral stair, looking east. Cut faces in poché, levels at FFL.' : (loc.name ? loc.name + '. ' : '') + (m.revision || ''))}</p><a id="heroLink">${S.tab === 'section' ? 'Back to the axonometric' : 'View site details'}</a>` : '';
  tb.classList.toggle('compact', S.tab === 'section');
  const hl = $('#heroLink'); if (hl) hl.onclick = () => setTab(S.tab === 'section' ? 'axo' : 'site');
  const lb = $('#legendbar');
  lb.innerHTML = S.tab === 'axo' ? `<span>Style: ${esc(st.name)}</span>${S.view.cut ? `<span><i style="background:${st.poche}"></i>Cut at +${fmt(S.view.cutHeight, 2)}</span>` : ''}${lay.circulation ? `<span><i style="background:${st.circulation}"></i>Circulation</span>` : ''}<span><i style="background:${st.glass}"></i>Glazing</span>${S.view.section.on ? `<span><i style="background:${st.edgeCut}"></i>Section ${S.view.section.axis.toUpperCase()} ${fmt(S.view.section.pos, 2)}</span>` : ''}` : '';
}
function toScreen(v) { const p = v.clone().project(V3.camera); return [(p.x + 1) / 2 * V3.w, (1 - p.y) / 2 * V3.h]; }
function updateLabels() {
  const ov = $('#ov'); let svg = ''; const st = ST(); const cards = [];
  for (const it of V3.labels) { const [x, y] = toScreen(it.v); it.el.style.left = x + 'px'; it.el.style.top = y + 'px'; it.sx = x; it.sy = y; if (it.card) cards.push(it); }
  // callout cards stacked on the right, ordered by anchor height
  const showCards = V3.w > 1100 && S.tab === 'axo' && $('#assist').hidden; cards.sort((a, b) => a.sy - b.sy); let cy = 48; const cx = V3.w - 238; const maxY = V3.h - ($('#hud').offsetHeight || 0) - 16;
  for (const it of cards) { it.card.hidden = !showCards || cy + 70 > maxY; if (it.card.hidden) continue; it.card.style.left = cx + 'px'; it.card.style.top = cy + 'px'; const ch = it.card.offsetHeight || 60; svg += `<polyline points="${it.sx + 9},${it.sy} ${cx - 24},${cy + 14} ${cx},${cy + 14}" fill="none" stroke="${st.label}" stroke-width="0.8" opacity=".7"/>`; cy += ch + 10; }
  // title leader (R01): from title board to highest point
  if (S.tab === 'axo' && V3.pick.length) { const tb = $('#titleBoard'); const box = modelBox(); const top = new THREE.Vector3((box.min.x + box.max.x) / 2, box.max.y, (box.min.z + box.max.z) / 2); const [x, y] = toScreen(top); const r = tb.getBoundingClientRect(), s = $('#stage').getBoundingClientRect(); const lx = r.left - s.left + Math.min(r.width, 320) * 0.9, ly = r.bottom - s.top + 6; if (y > ly + 10) svg += `<line x1="${lx}" y1="${ly}" x2="${lx}" y2="${y - 6}" stroke="${st.label}" stroke-width="0.8"/><circle cx="${lx}" cy="${y - 6}" r="2" fill="${st.label}"/>`; }
  ov.innerHTML = svg;
}

// ---------- selection highlight ----------
function updateSelLines() {
  if (V3.selObj) { V3.scene.remove(V3.selObj); V3.selObj.geometry.dispose(); V3.selObj = null; }
  if (!S.sel || !V3.B) return; const ent = V3.B.ents.find(e => e.ref && e.ref.kind === S.sel.kind && e.ref.id === S.sel.id && e.lv === S.sel.lv);
  if (!ent || !ent.edges.length) return; const st = ST();
  const o = lineObj(ent.edges, st.accent === st.bg ? '#FF4D00' : (st.accent2 || st.accent), 2.6); o.material.depthTest = false; o.renderOrder = 10; V3.selObj = o; V3.scene.add(o); V3.dirty = true;
}

// ---------- picking & 3D drag ----------
function bindPick(dom) {
  const ray = new THREE.Raycaster(); let down = null, drag = null;
  const ndc = (e) => { const r = dom.getBoundingClientRect(); return new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  const hit = (e) => { ray.setFromCamera(ndc(e), V3.camera); const h = ray.intersectObjects(V3.pick, false); return h.length ? h[0] : null; };
  const planeHit = (e, y) => { ray.setFromCamera(ndc(e), V3.camera); const pl = new THREE.Plane(new THREE.Vector3(0, 1, 0), -y); const p = new THREE.Vector3(); return ray.ray.intersectPlane(pl, p) ? p : null; };
  dom.addEventListener('pointerdown', (e) => {
    down = { x: e.clientX, y: e.clientY };
    if (!S.sel || S.sel.kind !== 'furn' || e.button !== 0) return; const h = hit(e); if (!h) return; const ent = h.object.userData.ent;
    if (ent.ref.kind === 'furn' && ent.ref.id === S.sel.id && ent.lv === S.sel.lv) {
      const lv = lvById(ent.lv); const off = S.view.explode * levelIndex(S.rp, lv.id); const y = lv.elevation + off; const p0 = planeHit(e, y); const f = findEnt(S.sel);
      if (p0 && f) { drag = { mesh: h.object, p0, y, f0: [f.x, f.y], d: [0, 0] }; V3.controls.enabled = false; dom.setPointerCapture(e.pointerId); }
    }
  });
  dom.addEventListener('pointermove', (e) => {
    if (!drag) return; const p = planeHit(e, drag.y); if (!p) return; const snap = e.shiftKey ? 0.01 : 0.05;
    const dx = Math.round((p.x - drag.p0.x) / snap) * snap, dz = Math.round((p.z - drag.p0.z) / snap) * snap; drag.d = [dx, dz];
    drag.mesh.position.set(dx, 0, dz); if (V3.selObj) V3.selObj.position.set(dx, 0, dz); V3.dirty = true;
  });
  dom.addEventListener('pointerup', (e) => {
    if (drag) { const d = drag.d; const sel = S.sel; drag.mesh.position.set(0, 0, 0); if (V3.selObj) V3.selObj.position.set(0, 0, 0); V3.controls.enabled = true; drag = null; if (Math.abs(d[0]) + Math.abs(d[1]) > 0) moveFurn(sel, d[0], d[1]); down = null; return; }
    if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 5) { down = null; return; } down = null;
    const h = hit(e); const ref = h && h.object.userData.ent.ref;
    if (ref && ['furn', 'wall', 'room', 'opening', 'stair'].includes(ref.kind)) select({ kind: ref.kind, id: ref.id, lv: h.object.userData.ent.lv }); else select(null);
  });
}
function select(sel) {
  S.sel = sel; if (sel && sel.lv) S.level = sel.lv; S.rtab = sel ? 'inspect' : S.rtab;
  if (ST().highlightSelection) R.build3d(); else updateSelLines();
  if (S.tab === 'plan') R.plan(); R.panels();
}
function moveFurn(sel, dx, dy) { const f = findEnt(sel); if (!f) return; commit('Move ' + (LIB[f.type]?.name || f.type), () => { const o = srcObj(f._src); o.x = +(o.x + dx).toFixed(3); o.y = +(o.y + dy).toFixed(3); }); }

// ---------- sun ----------
function sunPosition() {
  const loc = (S.project.site && S.project.site.location) || { lat: 35, lon: 135, timezone: 9 };
  const m = S.sun.month, day = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][m - 1] + 21, hr = S.sun.hour;
  const g = 2 * Math.PI / 365 * (day - 1 + (hr - 12) / 24);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const tst = hr * 60 + eq + 4 * loc.lon - 60 * (loc.timezone ?? 0); const ha = (tst / 4 - 180) * deg, lat = loc.lat * deg;
  const cz = Math.sin(lat) * Math.sin(dec) + Math.cos(lat) * Math.cos(dec) * Math.cos(ha); const zen = Math.acos(clamp(cz, -1, 1));
  let az = Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(lat) - Math.tan(dec) * Math.cos(lat)) / deg + 180; az = (az + 360) % 360;
  return { el: 90 - zen / deg, az, dec: dec / deg };
}
function sunDir3(sp) {
  const na = ((S.project.site && S.project.site.northAngle) || 0) * deg; const n = [Math.sin(na), -Math.cos(na)]; const a = sp.az * deg;
  const h = [n[0] * Math.cos(a) - n[1] * Math.sin(a), n[0] * Math.sin(a) + n[1] * Math.cos(a)]; const el = sp.el * deg;
  return new THREE.Vector3(h[0] * Math.cos(el), Math.sin(el), h[1] * Math.cos(el)).normalize();
}

// ---------- thumbnails for alternatives ----------
let _thumbR = null;
function renderThumb(rpAlt, levelId, roomPoly) {
  const W = 540, H = 360; if (!_thumbR) { _thumbR = new THREE.WebGLRenderer({ antialias: true, alpha: false, preserveDrawingBuffer: true }); _thumbR.setSize(W, H, false); }
  const st = ST(); const view = Object.assign({}, S.view, { cut: true, cutHeight: Math.min(S.view.cutHeight || 2.2, 2.4), explode: 0, section: { on: false }, layers: Object.assign({}, S.view.layers, { roof: false, context: false, labels: false, flags: false, annotations: false, circulation: false }) });
  const prevW = V3.w, prevH = V3.h; V3.w = W; V3.h = H; const saveMats = V3.lineMats; V3.lineMats = [];
  const B = buildModel(rpAlt, { st, view, solo: levelId, thumb: true }); const { g } = objectsFrom(B, st, { lineScale: 0.9 });
  V3.w = prevW; V3.h = prevH; V3.lineMats = saveMats;
  const sc = new THREE.Scene(); sc.background = new THREE.Color(st.bg2 || st.bg); sc.add(g);
  const lv = rpAlt.levels.find(l => l.id === levelId); const bb = AC.bbox(roomPoly);
  const ctr = new THREE.Vector3((bb.x0 + bb.x1) / 2, lv.elevation + 0.8, (bb.y0 + bb.y1) / 2); const cam = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -500, 500);
  const el = 42 * deg; cam.position.copy(ctr).add(new THREE.Vector3(-Math.cos(el) * 0.7071, Math.sin(el), Math.cos(el) * 0.7071).multiplyScalar(100)); cam.lookAt(ctr);
  const span = Math.max(bb.w, bb.h) * 1.12; cam.zoom = Math.min(W, H) / span * 0.95; cam.updateProjectionMatrix();
  _thumbR.render(sc, cam); const url = _thumbR.domElement.toDataURL('image/png');
  g.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  return url;
}
