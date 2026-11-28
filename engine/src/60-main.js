// ===== boot, search, keyboard, assistant, shared store =====
function renderStyleSelect() { const sel = $('#styleSel'); if (!sel) return; sel.innerHTML = Object.entries(allStyles()).filter(([k]) => k !== '__draft').map(([k, s]) => `<option value="${k}">${esc(s.name)}</option>`).join(''); sel.value = S.view.style; }

// ---------- search ----------
function searchIndex() {
  const out = [];
  for (const lv of S.rp.levels) {
    for (const r of lv.rooms) out.push({ t: r.name, d: `Room ${r.no || ''} · ${lv.name}`, sel: { kind: 'room', id: r.id, lv: lv.id } });
    for (const f of lv.furniture) out.push({ t: f.label || LIB[f.type]?.name || f.type, d: `${f.id} · ${lv.name}`, sel: { kind: 'furn', id: f.id, lv: lv.id } });
    for (const o of lv.openings) out.push({ t: `${o.tag || o.id} ${o.type}`, d: `${o.wall} · ${lv.name}`, sel: { kind: 'opening', id: o.id, lv: lv.id } });
    for (const s of lv.stairs) out.push({ t: `Stair ${s.id}`, d: `${s.type} · ${lv.name}`, sel: { kind: 'stair', id: s.id, lv: lv.id } });
  }
  for (const i of S.issues.filter(i => i.level !== 'info')) out.push({ t: i.code, d: i.msg, issue: i });
  for (const [k, s] of Object.entries(allStyles())) out.push({ t: s.name, d: 'Drawing style', style: k });
  return out;
}
function bindSearch() {
  const inp = $('#searchI'), box = $('#sres'); let hits = [], idx = 0;
  const go = (h) => { box.hidden = true; inp.value = ''; if (!h) return; if (h.style) { setView({ style: h.style }); lsSet('style', h.style); return; } if (S.tab !== 'axo' && S.tab !== 'plan') setTab('axo'); if (h.issue) gotoIssue({ lv: h.issue.lv, ref: h.issue.ref }); else { S.level = h.sel.lv; if (S.tab === 'axo') S.view.upTo = h.sel.lv; S.rtab = 'inspect'; select(h.sel); refresh(); } };
  const draw = () => { box.innerHTML = hits.map((h, i) => `<button data-i="${i}" class="${i === idx ? 'on' : ''}"><span>${esc(h.t)}</span><small>${esc(h.d.length > 46 ? h.d.slice(0, 44) + '…' : h.d)}</small></button>`).join(''); box.hidden = !hits.length; box.querySelectorAll('button').forEach(b => b.onmousedown = (e) => { e.preventDefault(); go(hits[+b.dataset.i]); }); };
  inp.oninput = () => { const q = inp.value.trim().toLowerCase(); idx = 0; hits = q ? searchIndex().filter(h => (h.t + ' ' + h.d).toLowerCase().includes(q)).slice(0, 12) : []; draw(); };
  inp.onkeydown = (e) => { if (e.key === 'ArrowDown') { idx = Math.min(hits.length - 1, idx + 1); draw(); e.preventDefault(); } else if (e.key === 'ArrowUp') { idx = Math.max(0, idx - 1); draw(); e.preventDefault(); } else if (e.key === 'Enter') go(hits[idx]); else if (e.key === 'Escape') { box.hidden = true; inp.blur(); } };
  inp.onblur = () => setTimeout(() => { box.hidden = true; }, 150);
  $('#scopeB').onclick = () => { inp.focus(); };
}

// ---------- keyboard ----------
function bindKeys() {
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('input,textarea,select,[contenteditable]')) return;
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); redo(); return; }
    if (mod || !S.sel) { if (e.key === '/') { e.preventDefault(); $('#searchI').focus(); } return; }
    const k = e.key; const step = e.shiftKey ? 0.25 : 0.05;
    if (k === 'Delete' || k === 'Backspace') { e.preventDefault(); delSel(); }
    else if (k === 'r' || k === 'R') rotSel(e.shiftKey ? 15 : 90);
    else if (k === 'd' || k === 'D') dupSel();
    else if (k === 'Escape') select(null);
    else if (k === 'ArrowLeft') { e.preventDefault(); nudgeSel(-step, 0); } else if (k === 'ArrowRight') { e.preventDefault(); nudgeSel(step, 0); }
    else if (k === 'ArrowUp') { e.preventDefault(); nudgeSel(0, -step); } else if (k === 'ArrowDown') { e.preventDefault(); nudgeSel(0, step); }
  });
}

// ---------- assistant (sample capability; model edits through page tools) ----------
const AS = { open: false, msgs: [], busy: false, ctl: null };
function toggleAssist() { AS.open = !AS.open; $('#assist').hidden = !AS.open; if (AS.open) { if (S.tab !== 'axo') setTab('axo'); renderAssist(); } V3.dirty = true; }
function modelBrief() {
  const rp = S.rp; return {
    project: { name: S.project.meta.name, code: S.project.meta.code, location: S.project.site.location?.name },
    levels: rp.levels.map(l => ({ id: l.id, name: l.name, use: l.use, elevation: l.elevation, height: l.height, rooms: l.rooms.map(r => ({ id: r.id, name: r.name, use: r.use, zone: r.zone, area: +AC.area(r.polygon).toFixed(1), bbox: AC.bbox(r.polygon) })), furniture: l.furniture.length })),
    options: (S.project.alternatives || []).map(g => ({ id: g.id, title: g.title, level: g.level, active: g.active, recommended: g.recommended, options: g.options.map(o => ({ id: o.id, name: o.name, summary: o.summary, scores: o.scores })) })),
    stats: { gfa: +S.stats.gfa.toFixed(1), nia: +S.stats.nia.toFixed(1), seats: S.stats.seats, desks: S.stats.desks, beds: S.stats.beds, height: +S.stats.height.toFixed(2) },
    issues: S.issues.filter(i => i.level !== 'info').map(i => ({ level: i.level, code: i.code, msg: i.msg, lv: i.lv, ref: i.ref })),
    styles: Object.keys(allStyles()).filter(k => k !== '__draft'), activeStyle: S.view.style, furnitureTypes: Object.keys(LIB)
  };
}
function assistTools() {
  const findF = (level, id) => { const lv = lvById(level); return lv && lv.furniture.find(f => f.id === id); };
  return [
    { name: 'get_model', description: 'Summary of the building model: levels, rooms with bounding boxes in metres, design options, stats, checker issues, styles and furniture types.', inputSchema: { type: 'object', properties: {} }, execute: () => modelBrief() },
    { name: 'list_furniture', description: 'Furniture on one level: id, type, centre x/y in metres (x right, y down the sheet), rotation in degrees clockwise, and the room it stands in.', inputSchema: { type: 'object', properties: { level: { type: 'string' } }, required: ['level'] }, execute: ({ level }) => { const lv = lvById(level); if (!lv) throw new Error('No level ' + level); return lv.furniture.map(f => ({ id: f.id, type: f.type, x: f.x, y: f.y, rot: f.rot || 0, room: (roomAt(lv, f.x, f.y) || {}).name || null })); } },
    { name: 'move_furniture', description: 'Move or rotate one furniture item. x and y are the new centre in metres.', inputSchema: { type: 'object', properties: { level: { type: 'string' }, id: { type: 'string' }, x: { type: 'number' }, y: { type: 'number' }, rot: { type: 'number' } }, required: ['level', 'id'] }, execute: ({ level, id, x, y, rot }) => { const f = findF(level, id); if (!f) throw new Error('No furniture ' + id); commit('Assistant move', () => { const o = srcObj(f._src); if (x != null) o.x = +x; if (y != null) o.y = +y; if (rot != null) o.rot = +rot; }); return { ok: true }; } },
    { name: 'add_furniture', description: 'Add a furniture item from the library at a centre point.', inputSchema: { type: 'object', properties: { level: { type: 'string' }, type: { type: 'string' }, x: { type: 'number' }, y: { type: 'number' }, rot: { type: 'number' }, label: { type: 'string' } }, required: ['level', 'type', 'x', 'y'] }, execute: ({ level, type, x, y, rot, label }) => { if (!LIB[type]) throw new Error('Unknown type ' + type); const prev = S.level; S.level = level; addFurniture(type, [x, y]); const it = findEnt(S.sel); if (it && (rot || label)) commit('Assistant edit', () => { const o = srcObj(it._src); if (rot) o.rot = rot; if (label) o.label = label; }); S.level = prev; return { ok: true, id: S.sel && S.sel.id }; } },
    { name: 'remove_furniture', description: 'Remove one furniture item.', inputSchema: { type: 'object', properties: { level: { type: 'string' }, id: { type: 'string' } }, required: ['level', 'id'] }, execute: ({ level, id }) => { const f = findF(level, id); if (!f) throw new Error('No furniture ' + id); commit('Assistant remove', () => { const arr = srcArray(f._src); arr.splice(arr.indexOf(srcObj(f._src)), 1); }); return { ok: true }; } },
    { name: 'set_option', description: 'Apply a design option for an option group.', inputSchema: { type: 'object', properties: { group: { type: 'string' }, option: { type: 'string' } }, required: ['group', 'option'] }, execute: ({ group, option }) => { const g = S.project.alternatives.find(x => x.id === group); if (!g || !g.options.some(o => o.id === option)) throw new Error('Unknown option'); commit('Option ' + option, () => { g.active = option; }); return { ok: true }; } },
    { name: 'set_view', description: 'Change the drawing: style key, horizontal cut, cut height, explode distance, section axis and position, camera preset (iso-sw, iso-se, iso-ne, iso-nw, plano, top, front, side).', inputSchema: { type: 'object', properties: { style: { type: 'string' }, cut: { type: 'boolean' }, cutHeight: { type: 'number' }, explode: { type: 'number' }, section: { type: 'string', enum: ['off', 'x', 'y'] }, sectionPos: { type: 'number' }, camera: { type: 'string' } } }, execute: (a) => { const p = {}; if (a.style && allStyles()[a.style]) p.style = a.style; if (a.cut != null) p.cut = a.cut; if (a.cutHeight != null) p.cutHeight = a.cutHeight; if (a.explode != null) p.explode = a.explode; if (a.section) p.section = Object.assign({}, S.view.section, { on: a.section !== 'off', axis: a.section === 'off' ? S.view.section.axis : a.section, pos: a.sectionPos ?? S.view.section.pos }); setView(p); if (a.camera) S.afterBuild = () => setCamera(a.camera); return { ok: true }; } },
    { name: 'run_checks', description: 'Run the architectural checker and return errors and warnings.', inputSchema: { type: 'object', properties: {} }, execute: () => { derive(); return S.issues.filter(i => i.level !== 'info'); } },
    { name: 'record_feedback', description: 'Record a learning for the knowledge factory, such as a preference or a rule the user stated.', inputSchema: { type: 'object', properties: { category: { type: 'string' }, text: { type: 'string' } }, required: ['category', 'text'] }, execute: async ({ category, text }) => { const rec = { id: 'fb-' + Date.now().toString(36), ts: new Date().toISOString(), project: S.project.meta.code, category, target: 'assistant', text, status: 'new', source: 'artifact' }; S.feedback.unshift(rec); lsSet('feedback', S.feedback); if (S.db) { try { await S.db.collection('feedback').doc(rec.id).set(rec); } catch { /* read-only */ } } return { ok: true }; } }
  ];
}
function renderAssist() {
  const el = $('#assist'); const img = V3.renderer ? V3.renderer.domElement.toDataURL('image/png') : '';
  const greet = `<div><div class="hello">Hello and welcome</div><div>Ask about this model or describe a change. I can move furniture, switch options and styles, and run the checker.</div></div>
    <div class="art">${img ? `<img src="${img}" alt="Current axonometric" style="width:100%;height:100%;object-fit:cover">` : ''}</div>
    <div class="qs"><b>Quick starters</b>${[['Summarize', 'Summarize the checker results and the next actions.'], ['Improve a room', 'Suggest and apply a better furniture layout for the Level 03 living room.'], ['Compare options', 'Compare the Level 02 options and recommend one with reasons.']].map(([t, q]) => `<button data-q="${esc(q)}">${t}<small>${esc(q)}</small><span>${ICON.arrow}</span></button>`).join('')}</div>`;
  el.innerHTML = `<header><span class="who">${ICON.ai} Arch Luna assistant ${S.sample ? '' : '· not connected'}</span><button id="asPop" title="Open the factory page" aria-label="Open the factory page">${ICON.pop}</button><button id="asMin" title="Close" aria-label="Close assistant">${ICON.min}</button></header>
  <div class="msgs" id="asMsgs">${greet}${AS.msgs.map(m => `<div class="m ${m.role === 'user' ? 'me' : ''}">${m.role === 'user' ? '' : `<small>Arch Luna · ${esc(m.time || '')}</small>`}${esc(m.content)}</div>`).join('')}${S.sample ? '' : '<div class="m muted" style="font-size:13px">The assistant answers when this page is open in Claude. Elsewhere, leave notes on the Factory page and they go to the knowledge factory.</div>'}</div>
  <form id="asForm"><input id="asIn" placeholder="${S.sample ? 'Ask or describe a change' : 'Assistant unavailable here'}" ${S.sample && !AS.busy ? '' : 'disabled'} aria-label="Message"><button aria-label="Send" ${S.sample && !AS.busy ? '' : 'disabled'}>${ICON.arrow}</button></form>`;
  $('#asMin').onclick = toggleAssist; $('#asPop').onclick = () => { toggleAssist(); setTab('factory'); };
  el.querySelectorAll('[data-q]').forEach(b => b.onclick = () => ask(b.dataset.q));
  $('#asForm').onsubmit = (e) => { e.preventDefault(); const v = $('#asIn').value.trim(); if (v) ask(v); };
  const m = $('#asMsgs'); m.scrollTop = m.scrollHeight;
}
async function ask(q) {
  if (!S.sample || AS.busy) { if (!S.sample) toast('The assistant needs this page to be open in Claude.'); return; }
  AS.msgs.push({ role: 'user', content: q }); const reply = { role: 'assistant', content: 'Thinking…', time: new Date().toTimeString().slice(0, 5) }; AS.msgs.push(reply); AS.busy = true; renderAssist();
  const sys = `You are the Arch Luna architectural assistant inside a parametric building model viewer. Units are metres. Plan coordinates: x to the right, y down the sheet; furniture rot is in degrees clockwise and the front of each item faces +y at rot 0. Keep furniture inside rooms, respect clearances (walkways 0.9 m minimum), and run run_checks after edits. Answer briefly and concretely, in plain prose. When the user states a lasting preference or rule, call record_feedback.\n\nCurrent model:\n${JSON.stringify(modelBrief())}`;
  const history = AS.msgs.slice(0, -1).slice(-10).map((m, i, a) => ({ role: m.role, content: i === a.length - 1 && m.role === 'user' ? sys + '\n\nUser: ' + m.content : m.content }));
  try {
    AS.ctl = new AbortController();
    const r = await S.sample(history, { tools: assistTools(), signal: AS.ctl.signal, cache: false, modelTier: 'default', onText: ({ text }) => { reply.content = text; const m = $('#asMsgs'); if (m && m.lastElementChild) { m.lastElementChild.lastChild.textContent = text; } } });
    reply.content = r.text || reply.content;
  } catch (e) { reply.content = e && e.code === 'rate_limited' ? 'Too many requests. Wait a moment and try again.' : e && e.code === 'not_granted' ? 'The assistant is turned off for this page.' : 'Something went wrong: ' + ((e && (e.message || e.code)) || 'unknown error'); if (e && e.code === 'not_granted') S.sample = null; }
  AS.busy = false; renderAssist();
}

// ---------- capabilities ----------
async function connect() {
  let tries = 0; while (!(window.claude && typeof window.claude.use === 'function') && tries++ < 15) await new Promise(r => setTimeout(r, 200));
  if (!(window.claude && window.claude.use)) return;
  const [db, user, dl, sample] = await Promise.all(['db', 'user', 'downloads', 'sample'].map(n => window.claude.use(n).catch(() => null)));
  S.dl = dl; S.user = user; S.sample = sample; if (AS.open) renderAssist();
  if (db) {
    S.db = db; S.autoShare = true;
    const code = (S.project.meta.code || 'model').replace(/[^\w-]/g, '_');
    const tmo = setTimeout(() => { }, 10000);
    try {
      const snap = await db.doc('models/' + code).get(); clearTimeout(tmo);
      if (snap.exists) { const d = snap.data(); if (d && d.json) { const obj = JSON.parse(d.json); if (obj.levels) { S.project = obj; initView(); V3.fitted = false; renderLeft(); renderStyleSelect(); S.sharedAt = new Date(d.savedAt || Date.now()); refresh({ all: true }); toast('Loaded the shared model, saved ' + new Date(d.savedAt).toLocaleString()); } } }
    } catch { /* store unavailable */ }
    try { db.collection('feedback').orderBy('ts', 'desc').limit(60).onSnapshot((qs) => { S.feedbackShared = qs.docs.map(d => d.data()); if (S.tab === 'factory') R.page(); }, () => { }); } catch { /* no listener */ }
    try { const st = await db.collection('styles').get(); for (const d of st.docs) { const v = d.data(); if (v && v.json) S.custom[d.id] = JSON.parse(v.json); } if (st.docs.length) renderStyleSelect(); } catch { /* no styles */ }
    if (S.tab === 'factory') R.page();
  }
}

// ---------- deep links: ?tab=plan&style=blush-section&explode=4&cut=0&section=x:2.6&camera=iso-se&level=L1&sun=6:14&assist=1 ----------
function applyDeepLink() {
  let q; try { q = new URLSearchParams(location.search); } catch { return; } if (![...q.keys()].length) return;
  const v = S.view;
  if (q.get('film') === '1') { document.body.classList.add('film'); S.film = true; }
  if (q.get('theme') === 'dark' || q.get('theme') === 'light') document.documentElement.dataset.theme = q.get('theme');
  if (q.get('style') && allStyles()[q.get('style')]) v.style = q.get('style');
  if (q.has('explode')) v.explode = +q.get('explode') || 0;
  if (q.has('cut')) v.cut = q.get('cut') !== '0';
  if (q.has('cutHeight')) v.cutHeight = +q.get('cutHeight');
  if (q.get('section')) { const [ax, pos] = q.get('section').split(':'); v.section = { on: ax !== 'off', axis: ax === 'y' ? 'y' : 'x', pos: +pos || v.section.pos }; }
  if (q.get('camera') && PRESETS[q.get('camera')]) v.camera = q.get('camera');
  if (q.get('level') && S.project.levels.some(l => l.id === q.get('level'))) { S.level = q.get('level'); v.upTo = q.has('upTo') ? q.get('upTo') : v.upTo; }
  if (q.get('upTo')) v.upTo = q.get('upTo');
  if (q.get('layers')) for (const kv of q.get('layers').split(',')) { const [k, val] = kv.split(':'); if (k in v.layers) v.layers[k] = val !== '0'; }
  if (q.get('sun')) { const [m, h] = q.get('sun').split(':'); S.sun = { month: +m || 6, hour: +h || 14, on: true }; }
  if (q.get('select')) { const [kind, lv, id] = q.get('select').split(':'); S.sel = { kind, lv, id }; S.level = lv; }
  if (q.get('rtab')) S.rtab = q.get('rtab');
  if (q.get('spin') === '1') { V3.controls.autoRotate = true; V3.controls.autoRotateSpeed = +(q.get('spinSpeed') || 0.55); }
  if (q.get('nozoom') === '1') V3.controls.enableZoom = false;
  if (q.get('zoom')) S.zoomMul = +q.get('zoom') || 1;
  if (q.get('recipe') === '1') { const rv = (ST().recipe || {}).view; if (rv) { if (rv.cut != null) v.cut = rv.cut; if (rv.cutHeight != null) v.cutHeight = rv.cutHeight; if (rv.explode != null) v.explode = rv.explode; v.section = Object.assign({}, v.section, rv.section || { on: false }); if (rv.layers) v.layers = Object.assign({}, v.layers, rv.layers); if (rv.camera) v.camera = rv.camera; } }
  const t = q.get('tab'); if (t && TABS.some(([k]) => k === t)) setTimeout(() => setTab(t), 50);
  if (q.get('assist') === '1') setTimeout(() => toggleAssist(), 400);
}

// ---------- boot ----------
function boot() {
  initView(); renderTabs(); renderStyleSelect(); derive(); renderLeft();
  $('#tabs').onclick = (e) => { const b = e.target.closest('[data-tab]'); if (b) setTab(b.dataset.tab); };
  $('#undoB').onclick = undo; $('#redoB').onclick = redo;
  $('#themeB').onclick = () => { const r = document.documentElement; const cur = r.dataset.theme || (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark'); r.dataset.theme = cur === 'light' ? 'dark' : 'light'; if (S.tab === 'site' || S.tab === 'factory' || S.tab === 'schedules' || S.tab === 'options') R.page(); };
  $('#hamB').onclick = () => { const l = $('#left'); const app = $('#app'); const hidden = l.hidden = !l.hidden; app.style.gridTemplateColumns = hidden ? (innerWidth > 980 ? '0 minmax(0,1fr) 320px' : '') : ''; setTimeout(resize3d, 0); };
  $('#toolbar').onclick = (e) => { const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'fit') setCamera(S.view.camera || 'iso-sw'); else if (a === 'rooms') { S.view.layers.rooms = !S.view.layers.rooms; refresh(); } else if (a === 'sun') { S.sun.on = !S.sun.on; refresh(); }
    else if (a === 'png') { V3.renderer.render(V3.scene, V3.camera); V3.renderer.domElement.toBlob((bl) => saveFile(`${S.project.meta.code}-axo.png`, bl, 'image/png')); }
    else if (a === 'fitplan') fitPlan(); else if (a === 'svg') saveFile(`${S.project.meta.code}-${S.level}-plan.svg`, planSVGString(), 'image/svg+xml');
    else if (a === 'lvup' || a === 'lvdown') { const L = S.rp.levels; const i = clamp(L.findIndex(l => l.id === S.level) + (a === 'lvup' ? 1 : -1), 0, L.length - 1); S.level = L[i].id; R.plan(); refresh({ uiOnly: true }); } };
  init3d(); bindPlan(); bindSearch(); bindKeys();
  $('#legendbar').hidden = false; $('#page').hidden = true;
  applyDeepLink();
  refresh({ all: true });
  for (const t of [300, 1200]) setTimeout(() => { if (!V3.userMoved) setCamera(S.view.camera || 'iso-sw', false); }, t);
  connect();
}
if (!globalThis.ClipperLib) console.warn('Clipper did not load: wall unions fall back to per-piece caps.');
boot();
// Scripting API (film capture, orchestrators, tests): synchronous build + render, free camera.
globalThis.ArchLuna = {
  S, V3, setCamera, refresh, setView, setTab, derive, applyRecipe, allStyles,
  build() { derive(); R.build3d(); },
  edit(label, fn) { commit(label, fn); derive(); R.build3d(); if (S.tab === 'plan') R.plan(); R.panels(); },
  select(sel) { select(sel); R.panels(); },
  findFurn(lv, id) { const f = findEnt({ kind: 'furn', lv, id }); return f ? srcObj(f._src) : null; },
  planSVG(level) { const prev = S.level; S.level = level; R.plan(); const s = planSVGString(); S.level = prev; return s; },
  screen(x, y, z) { const v = new THREE.Vector3(x, z, y); return toScreen(v); },
  render() { V3.renderer.render(V3.scene, V3.camera); updateLabels(); V3.dirty = false; },
  cam(dx, dy, el, zoomMul = 1, pan = [0, 0, 0]) { setCamera({ d: [dx, dy], el }, false); const c = V3.camera; c.zoom *= zoomMul; c.position.x += pan[0]; c.position.y += pan[1]; c.position.z += pan[2]; V3.controls.target.x += pan[0]; V3.controls.target.y += pan[1]; V3.controls.target.z += pan[2]; c.lookAt(V3.controls.target); c.updateProjectionMatrix(); }
};
