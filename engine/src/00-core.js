// ===== Arch Luna engine · core =====
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { LineSegments2 } from 'three/addons/lines/LineSegments2.js';
import { LineSegmentsGeometry } from 'three/addons/lines/LineSegmentsGeometry.js';
import { LineMaterial } from 'three/addons/lines/LineMaterial.js';

const AC = globalThis.ArchLunaChecks;
const LIB = AC.LIB;
const readJSON = (id) => JSON.parse(document.getElementById(id).textContent);
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = (n, d = 2) => (Math.round(n * 10 ** d) / 10 ** d).toFixed(d);
const mm = (m) => String(Math.round(m * 1000));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const deg = Math.PI / 180;
const lsGet = (k, d) => { try { const v = localStorage.getItem('archluna:' + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const lsSet = (k, v) => { try { localStorage.setItem('archluna:' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } };

const TABS = [['axo', 'Axo'], ['plan', 'Plan sheet'], ['section', 'Section'], ['schedules', 'Schedules'], ['options', 'Options'], ['site', 'Site'], ['factory', 'Factory']];
const DEFAULT_LAYERS = { furniture: true, people: true, trees: true, labels: true, flags: true, circulation: false, context: true, roof: true, annotations: true, dims: true, rooms: false };

const S = {
  project: readJSON('al-project'),
  tokens: readJSON('al-tokens'),
  rules: readJSON('al-rules'),
  rp: null, stats: null, issues: [],
  tab: 'axo', rtab: 'inspect',
  level: null, sel: null,
  undo: [], redo: [],
  custom: lsGet('styles', {}),
  feedback: lsGet('feedback', []),
  db: null, dl: null, user: null, sharedAt: null,
  thumbs: {}, sun: { month: 6, hour: 14, on: false },
};
function initView() {
  const v = Object.assign({ style: 'blush-section', camera: 'iso-sw', cut: false, cutHeight: 2.2, explode: 0, upTo: null, section: { on: false, axis: 'x', pos: 2.6 } }, S.project.view || {});
  v.layers = Object.assign({}, DEFAULT_LAYERS, (S.project.view || {}).layers || {});
  v.section = Object.assign({ on: false, axis: 'x', pos: 2.6 }, v.section || {});
  v.upTo = v.upTo || S.project.levels[S.project.levels.length - 1].id;
  S.view = v;
  S.level = S.level && S.project.levels.some(l => l.id === S.level) ? S.level : S.project.levels[0].id;
  const saved = lsGet('style', null); if (saved && allStyles()[saved]) S.view.style = saved;
}

// ---------- styles ----------
function allStyles() { return Object.assign({}, S.tokens.styles, S.custom); }
function ST() { const all = allStyles(); return all[S.view.style] || all['blush-section'] || Object.values(all)[0]; }

// ---------- colour helpers ----------
const _c = new THREE.Color();
function hex2rgb(h) { _c.set(h || '#ff00ff'); return [_c.r, _c.g, _c.b]; }
function mix(a, b, t) { const A = hex2rgb(a), B = hex2rgb(b); return '#' + new THREE.Color(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t).getHexString(); }
function lum(h) { const [r, g, b] = hex2rgb(h); return 0.2126 * r + 0.7152 * g + 0.0722 * b; }
function shade(h, f) { const [r, g, b] = hex2rgb(h); return '#' + new THREE.Color(r * f, g * f, b * f).getHexString(); }
function tonesFor(base) {
  const st = ST(); if (!base) return { top: st.faceTop, a: st.faceA, b: st.faceB };
  const dark = lum(base) < 0.25; return { top: base, a: dark ? mix(base, '#000', 0.25) : shade(base, 0.9), b: dark ? mix(base, '#000', 0.45) : shade(base, 0.76) };
}

// ---------- model access ----------
function lvById(id, src = S.rp) { return src.levels.find(l => l.id === id); }
function srcObj(src) {
  if (!src) return null;
  if (src.kind === 'level') { const lv = S.project.levels.find(l => l.id === src.level); return lv && lv[src.coll] ? lv[src.coll][src.index] : null; }
  if (src.kind === 'alt') { const g = (S.project.alternatives || []).find(x => x.id === src.group); const o = g && g.options.find(x => x.id === src.option); return o && o[src.coll] ? o[src.coll][src.index] : null; }
  return null;
}
function srcArray(src) {
  if (src.kind === 'level') return S.project.levels.find(l => l.id === src.level)[src.coll];
  const g = S.project.alternatives.find(x => x.id === src.group); return g.options.find(x => x.id === src.option)[src.coll];
}
function findEnt(sel) {
  if (!sel) return null; const lv = lvById(sel.lv); if (!lv) return null;
  const coll = { furn: 'furniture', wall: 'walls', room: 'rooms', opening: 'openings', stair: 'stairs' }[sel.kind];
  return coll ? (lv[coll] || []).find(x => x.id === sel.id) : null;
}
function uid(prefix) { const used = new Set(); const walk = (o) => { if (o && typeof o === 'object') { if (typeof o.id === 'string') used.add(o.id); for (const k in o) walk(o[k]); } }; walk(S.project); let i = 1; while (used.has(prefix + i)) i++; return prefix + i; }

// ---------- edit transaction ----------
function snapshot() { return JSON.stringify({ project: S.project, view: S.view }); }
function commit(label, fn, opts = {}) {
  S.undo.push(snapshot()); if (S.undo.length > 80) S.undo.shift(); S.redo = [];
  fn(S.project);
  S.dirty = true; S.lastEdit = label;
  refresh(opts);
}
function restore(str) { const o = JSON.parse(str); S.project = o.project; S.view = o.view; refresh({ all: true }); }
function undo() { if (!S.undo.length) return; S.redo.push(snapshot()); restore(S.undo.pop()); toast('Undone'); }
function redo() { if (!S.redo.length) return; S.undo.push(snapshot()); restore(S.redo.pop()); toast('Redone'); }
function setView(patch, opts = {}) { Object.assign(S.view, patch); S.project.view = Object.assign({}, S.project.view, { style: S.view.style }); refresh(opts); }

let _toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(_toastT); _toastT = setTimeout(() => t.classList.remove('on'), 2200); }

// ---------- derived state ----------
function activeOptions() { const o = {}; for (const g of (S.project.alternatives || [])) o[g.id] = g.active || g.options[0].id; return o; }
function derive() {
  S.rp = AC.resolve(S.project, activeOptions());
  S.stats = AC.stats(S.rp);
  S.issues = AC.run(S.rp, S.rules);
}

// ---------- refresh pipeline (set by later modules) ----------
const R = { build3d: () => { }, plan: () => { }, panels: () => { }, page: () => { } };
let _raf = 0, _pending = {};
function refresh(opts = {}) {
  Object.assign(_pending, opts.all ? { geo: 1, ui: 1 } : opts.uiOnly ? { ui: 1 } : { geo: 1, ui: 1 });
  if (_raf) return;
  _raf = requestAnimationFrame(() => {
    _raf = 0; const p = _pending; _pending = {};
    derive();
    if (p.geo) { S.thumbs = {}; R.build3d(); }
    if (S.tab === 'plan') R.plan();
    R.panels(); R.page();
    if (S.dirty) scheduleShare();
  });
}

// ---------- downloads (artifact capability, falls back to anchor download for local use) ----------
async function saveFile(filename, data, mime) {
  if (S.dl) {
    try { const r = await S.dl.save({ filename, data }); if (r.status === 'saved') toast('Saved ' + filename); return; }
    catch (e) { if (e && e.code === 'declined') return; if (!['unavailable', 'not_granted', 'capability_disabled', 'capability_removed', 'host_unavailable'].includes(e && e.code)) { toast('Could not save: ' + (e.message || e.code)); return; } }
  }
  try {
    const blob = data instanceof Blob ? data : new Blob([data], { type: mime || 'application/octet-stream' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  } catch { toast('Saving files is not available here.'); }
}
function cleanProject() { return JSON.parse(JSON.stringify(S.project, (k, v) => (k.startsWith('_') ? undefined : v))); }

// ---------- shared store (db capability): model edits + feedback reach the knowledge factory ----------
let _shareT = 0;
function scheduleShare() { if (!S.db || !S.autoShare) return; clearTimeout(_shareT); _shareT = setTimeout(shareModel, 1500); }
async function shareModel(manual) {
  if (!S.db) { if (manual) toast('Shared store not available here. Use Export instead.'); return; }
  try {
    const code = (S.project.meta.code || 'model').replace(/[^\w-]/g, '_');
    const uid_ = S.user ? await S.user.id().catch(() => null) : null;
    await S.db.doc('models/' + code).set({ json: JSON.stringify(cleanProject()), savedAt: new Date().toISOString(), by: uid_ || null, edit: S.lastEdit || 'manual save', name: S.project.meta.name });
    S.sharedAt = new Date(); S.dirty = false; if (manual) toast('Model saved to the shared store'); R.page();
  } catch (e) { if (manual) toast('Save failed: ' + (e.message || e.code)); }
}
