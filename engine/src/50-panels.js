// ===== interface: header, overview strip, rail, inspector, tiles, pages =====
const ICON = {
  info: '<svg class="i" viewBox="0 0 16 16" style="width:14px;height:14px"><circle cx="8" cy="8" r="6"/><path d="M8 7v4M8 5v.01"/></svg>',
  arrow: '<svg class="i" viewBox="0 0 16 16"><path d="M3 8h10M9 4l4 4-4 4"/></svg>',
  chat: '<svg class="i" viewBox="0 0 16 16"><path d="M2 3h12v8H7l-3 3v-3H2z"/><path d="M5 7h6"/></svg>',
  left: '<svg class="i" viewBox="0 0 16 16"><path d="M10 3L5 8l5 5"/></svg>', right: '<svg class="i" viewBox="0 0 16 16"><path d="M6 3l5 5-5 5"/></svg>',
  min: '<svg class="i" viewBox="0 0 16 16"><path d="M3 8h10"/></svg>', pop: '<svg class="i" viewBox="0 0 16 16"><rect x="2" y="5" width="9" height="9"/><path d="M5 5V2h9v9h-3"/></svg>',
  ai: '<svg class="i" viewBox="0 0 16 16"><rect x="1.5" y="1.5" width="13" height="13"/><text x="8" y="11" font-size="7" text-anchor="middle" fill="currentColor" stroke="none" font-family="IBM Plex Mono">AI</text></svg>'
};
const TAB_HELP = { axo: 'Axonometric model', plan: 'Plan sheet', section: 'Section A–A', schedules: 'Schedules', options: 'Design options', site: 'Site analysis', factory: 'Knowledge factory' };

function renderTabs() { $('#tabs').innerHTML = TABS.map(([k, l]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${l}</button>`).join(''); }
function setTab(t) {
  const prev = S.tab; if (prev === t) return; S.tab = t;
  if (t === 'section') { S.prevView = { section: Object.assign({}, S.view.section), cut: S.view.cut, camera: S.view.camera, explode: S.view.explode, layers: Object.assign({}, S.view.layers) }; Object.assign(S.view, { cut: false, explode: 0, section: { on: true, axis: 'x', pos: 1.6 } }); S.view.layers = Object.assign({}, S.view.layers, { context: false, annotations: false, flags: false, circulation: false }); S.afterBuild = () => setCamera('side'); }
  if (prev === 'section' && S.prevView) { Object.assign(S.view, S.prevView); S.afterBuild = () => setCamera(S.view.camera || 'iso-sw'); S.prevView = null; }
  const is3d = t === 'axo' || t === 'section';
  $('#c3d').hidden = !is3d; $('#ov').style.display = is3d ? '' : 'none'; $('#labels').hidden = !is3d; $('#planWrap').hidden = t !== 'plan'; $('#page').hidden = is3d || t === 'plan';
  $('#hud').hidden = !is3d; $('#toolbar').hidden = !is3d && t !== 'plan'; $('#sky').hidden = !is3d; $('#titleBoard').hidden = !is3d; $('#legendbar').hidden = t !== 'axo';
  renderTabs(); if (t === 'plan') { R.plan(); }
  refresh(prev === 'section' || t === 'section' ? { all: true } : { uiOnly: true }); V3.dirty = true;
  if (is3d) setTimeout(() => { resize3d(); }, 0);
}

// ---------- overview strip + tiles ----------
function renderStrip() {
  const errs = S.issues.filter(i => i.level === 'error').length, warns = S.issues.filter(i => i.level === 'warn').length;
  const status = errs ? `<span class="dot err">Checker: <b>${errs} error${errs > 1 ? 's' : ''}</b></span>` : warns ? `<span class="dot warn">Checker: <b>${warns} warning${warns > 1 ? 's' : ''}</b></span>` : `<span class="dot">Checker: <b>Passed</b></span>`;
  const lv = lvById(S.level);
  $('#strip').innerHTML = `<h1>${esc(TAB_HELP[S.tab])} · ${esc(S.project.meta.code || '')} ${esc(S.project.meta.name || '')}</h1>
  <div class="cells"><span class="lead">${esc(lv ? lv.name : '')} <span class="muted" style="font-weight:400">${esc(lv ? lv.use || '' : '')}</span></span>${status}
  <span>Levels: <b>${S.rp.levels.length}</b></span><span>Rooms: <b>${S.stats.rooms}</b></span><span>Openings: <b>${S.stats.doors + S.stats.windows}</b></span><span>Options: <b>${(S.project.alternatives || []).length}</b></span><span>Height: <b>${fmt(S.stats.height, 2)} m</b></span>
  <span class="grow"></span><button class="nav" id="lvPrev" aria-label="Previous level">${ICON.left}</button><button class="nav" id="lvNext" aria-label="Next level">${ICON.right}</button>
  <button class="cta" id="aiB">Launch AI assistant ${ICON.chat}</button></div>`;
  const step = (d) => { const L = S.rp.levels; const i = (L.findIndex(l => l.id === S.level) + d + L.length) % L.length; S.level = L[i].id; if (S.tab === 'axo') setView({ upTo: L[i].id }); else refresh({ uiOnly: true }); if (S.tab === 'plan') R.plan(); };
  $('#lvPrev').onclick = () => step(-1); $('#lvNext').onclick = () => step(1); $('#aiB').onclick = toggleAssist;
}
function renderTiles() {
  const st = S.stats; const errs = S.issues.filter(i => i.level === 'error').length, warns = S.issues.filter(i => i.level === 'warn').length;
  const conf = errs ? 'Low' : warns > 2 ? 'Review' : warns ? 'Good' : 'High';
  const occ = S.issues.filter(i => i.code === 'OCCUPANCY' || i.code === 'EGRESS_EXITS').map(i => +((i.msg.match(/≈ (\d+)/) || [])[1] || 0)); const peak = Math.max(0, ...occ); const over = peak > ((S.rules.occupancy || {}).assemblyTwoExits ?? 49);
  const T = (t, sub, v, trend, cls = '', ai = false) => `<div class="tile ${cls}"><div class="t">${t} ${ICON.info}${ai ? '<span class="ai">AI</span>' : ''}</div><div class="s">${sub}</div><div class="v">${v}${trend ? `<span class="${trend}"></span>` : ''}</div></div>`;
  $('#hud').innerHTML = T('Key metric', 'Checker confidence', conf, errs ? 'dn' : 'up', 'key', true)
    + T('Gross floor area', `${S.rp.levels.length} levels, outline minus voids`, `${fmt(st.gfa, 0)}<em>m²</em>`, 'up')
    + T('Net efficiency', 'NIA ÷ GFA', `${Math.round(st.efficiency * 100)}<em>%</em>`, st.efficiency > 0.8 ? 'up' : 'dn')
    + T('Peak occupancy', over ? 'Over single-exit limit: needs a second exit' : 'Design load on the busiest level', `${peak}<em>persons</em>`, over ? 'dn' : 'up', over ? 'alert' : '', true)
    + T('Capacity', 'Seats · desks · beds', `${st.seats}<em>· ${st.desks} · ${st.beds}</em>`, 'up');
  const tb = $('#toolbar'); tb.style.bottom = (($('#hud').hidden ? 0 : $('#hud').offsetHeight) + 12) + 'px';
}
function renderToolbar() {
  const tb = $('#toolbar');
  if (S.tab === 'plan') tb.innerHTML = `<button class="btn sm" data-act="fitplan">Fit sheet</button><button class="btn sm" data-act="svg">Export SVG</button><button class="btn sm" data-act="lvdown">Level ▼</button><button class="btn sm" data-act="lvup">Level ▲</button>`;
  else tb.innerHTML = `<button class="btn sm" data-act="fit">Fit</button><button class="btn sm" data-act="rooms">${S.view.layers.rooms ? 'Hide' : 'Show'} room names</button><button class="btn sm" data-act="sun">${S.sun.on ? 'Shadows on' : 'Shadows off'}</button><button class="btn sm" data-act="png">Export PNG</button>`;
}

// ---------- left rail ----------
function renderLeft() {
  const v = S.view; const ob = AC.bbox(S.project.levels[0].outline);
  const types = Object.keys(LIB);
  $('#left').innerHTML = `
  <div class="sec"><h3>Drawing style <small>${Object.keys(allStyles()).length} systems</small></h3><select id="styleSel" aria-label="Drawing style"></select><button class="btn sm" id="recipeB" title="Apply the camera, cut, explode, section and layers this style is designed for">Use this style's composition</button><div class="muted" id="recipeNote" style="font-size:12px"></div></div>
  <div class="sec"><h3>Camera <small id="camName"></small></h3>
    <div class="seg" id="camA">${['iso-sw', 'iso-se', 'iso-ne', 'iso-nw'].map(c => `<button data-cam="${c}">${c.slice(4).toUpperCase()}</button>`).join('')}</div>
    <div class="seg" id="camB">${[['plano', 'Plano'], ['top', 'Top'], ['front', 'Front'], ['side', 'Side']].map(([c, l]) => `<button data-cam="${c}">${l}</button>`).join('')}</div></div>
  <div class="sec"><h3>Cut &amp; explode</h3>
    <label class="tog">Horizontal cut <input type="checkbox" id="cutT"></label>
    <div class="row"><label for="cutH">Cut height</label><input type="range" id="cutH" min="0.6" max="3.2" step="0.05"><output id="cutHo"></output></div>
    <label class="tog">Vertical section <input type="checkbox" id="secT"></label>
    <div class="seg" style="grid-template-columns:1fr 1fr" id="secAx"><button data-ax="x">Long (X)</button><button data-ax="y">Cross (Y)</button></div>
    <div class="row"><label for="secP">Section at</label><input type="range" id="secP" min="${ob.x0}" max="${ob.y1}" step="0.05"><output id="secPo"></output></div>
    <div class="row"><label for="expl">Explode</label><input type="range" id="expl" min="0" max="8" step="0.1"><output id="explo"></output></div>
    <div class="row"><label for="upTo">Show up to</label><select id="upTo">${S.project.levels.map(l => `<option value="${l.id}">${esc(l.name)}</option>`).join('')}</select></div></div>
  <div class="sec"><h3>Levels <small>active for plan &amp; edits</small></h3><div class="lvl" id="lvls"></div></div>
  <div class="sec"><h3>Layers</h3><div class="chk" id="layers">${Object.keys(DEFAULT_LAYERS).map(k => `<label><input type="checkbox" data-layer="${k}"> ${k[0].toUpperCase() + k.slice(1)}</label>`).join('')}</div></div>
  <div class="sec"><h3>Library <small>click to place</small></h3><div class="lib">${types.map(t => `<button data-add="${t}" title="${esc(LIB[t].name)}">${libIcon(t)}<span>${esc(LIB[t].name)}</span></button>`).join('')}</div></div>`;
  const L = $('#left');
  L.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.cam) { setCamera(b.dataset.cam); if (S.tab !== 'axo' && S.tab !== 'section') setTab('axo'); syncLeft(); }
    else if (b.dataset.ax) setView({ section: Object.assign({}, S.view.section, { axis: b.dataset.ax, on: true, pos: b.dataset.ax === 'x' ? 1.6 : 10.2 }) });
    else if (b.dataset.lv) { S.level = b.dataset.lv; if (S.tab === 'axo') setView({ upTo: b.dataset.lv }); else refresh({ uiOnly: true }); if (S.tab === 'plan') R.plan(); }
    else if (b.dataset.add) addFurniture(b.dataset.add);
  });
  $('#cutT').onchange = (e) => setView({ cut: e.target.checked });
  $('#cutH').oninput = (e) => setView({ cutHeight: +e.target.value, cut: true });
  $('#secT').onchange = (e) => setView({ section: Object.assign({}, S.view.section, { on: e.target.checked }) });
  $('#secP').oninput = (e) => setView({ section: Object.assign({}, S.view.section, { pos: +e.target.value, on: true }) });
  $('#expl').oninput = (e) => setView({ explode: +e.target.value });
  $('#upTo').onchange = (e) => setView({ upTo: e.target.value });
  $('#layers').onchange = (e) => { const k = e.target.dataset.layer; if (k) { S.view.layers[k] = e.target.checked; refresh(); } };
  renderStyleSelect(); $('#styleSel').onchange = (e) => { setView({ style: e.target.value }); lsSet('style', e.target.value); };
  $('#recipeB').onclick = () => { applyRecipe(S.view.style); toast('Applied the ' + ST().name + ' composition'); };
  syncLeft();
}
function syncLeft() {
  const v = S.view; if (!$('#cutT')) return;
  $$('#camA button,#camB button').forEach(b => b.classList.toggle('on', b.dataset.cam === v.camera)); $('#camName').textContent = v.camera;
  $('#cutT').checked = v.cut; $('#cutH').value = v.cutHeight; $('#cutHo').textContent = '+' + fmt(v.cutHeight, 2);
  $('#secT').checked = v.section.on; $$('#secAx button').forEach(b => b.classList.toggle('on', b.dataset.ax === v.section.axis));
  const ob = AC.bbox(S.project.levels[0].outline); const sp = $('#secP'); sp.min = v.section.axis === 'x' ? ob.x0 : ob.y0; sp.max = v.section.axis === 'x' ? ob.x1 : ob.y1; sp.value = v.section.pos; $('#secPo').textContent = fmt(v.section.pos, 2);
  $('#expl').value = v.explode; $('#explo').textContent = fmt(v.explode, 1) + ' m'; $('#upTo').value = v.upTo;
  $('#lvls').innerHTML = S.rp.levels.map((l, i) => `<button data-lv="${l.id}" class="${l.id === S.level ? 'on' : ''}"><span class="no">L${String(i + 1).padStart(2, '0')}</span><span>${esc(l.name)}<br><small>${esc(l.use || '')}</small></span><small>${l.elevation >= 0 ? '+' : ''}${fmt(l.elevation, 3)}</small></button>`).join('');
  $$('#layers input').forEach(i => { i.checked = !!v.layers[i.dataset.layer]; });
  const sel = $('#styleSel'); if (sel) sel.value = v.style;
  const rc = ST().recipe; const rn = $('#recipeNote'); if (rn) rn.textContent = rc ? rc.use : ''; const rb = $('#recipeB'); if (rb) rb.hidden = !rc;
}
// Apply a style's written recipe (tokens.json → styles.<key>.recipe.view): camera, cut, explode, section, layers
function applyRecipe(key) {
  const st = allStyles()[key]; const rv = st && st.recipe && st.recipe.view; S.view.style = key; if (!rv) { refresh(); return; }
  const v = S.view; if (rv.cut != null) v.cut = rv.cut; if (rv.cutHeight != null) v.cutHeight = rv.cutHeight; if (rv.explode != null) v.explode = rv.explode;
  v.section = Object.assign({}, v.section, rv.section || { on: false }); if (rv.layers) v.layers = Object.assign({}, v.layers, rv.layers);
  if (rv.camera) { v.camera = rv.camera; S.afterBuild = () => setCamera(rv.camera); }
  if (S.tab !== 'axo') setTab('axo'); refresh();
}

// ---------- editing helpers ----------
function roomAt(lv, x, y) { return lv.rooms.find(r => AC.inside([x, y], r.polygon)); }
function addFurniture(type, at) {
  const lv = lvById(S.level); let cx, cy, room = null;
  if (at) [cx, cy] = at; else if (S.sel && S.sel.kind === 'room' && S.sel.lv === S.level) { room = findEnt(S.sel); const b = AC.bbox(room.polygon); cx = (b.x0 + b.x1) / 2; cy = (b.y0 + b.y1) / 2; }
  else { const b = AC.bbox(lv.outline); cx = (b.x0 + b.x1) / 2; cy = (b.y0 + b.y1) / 2; }
  room = room || roomAt(lv, cx, cy); const id = uid('f');
  const item = { id, type, x: +cx.toFixed(2), y: +cy.toFixed(2), rot: 0 };
  commit('Add ' + (LIB[type]?.name || type), (p) => {
    const g = room && room._alt ? p.alternatives.find(x => x.id === room._alt.group) : null;
    if (g) g.options.find(o => o.id === room._alt.option).furniture = [...(g.options.find(o => o.id === room._alt.option).furniture || []), item];
    else p.levels.find(l => l.id === S.level).furniture.push(item);
  });
  S.sel = { kind: 'furn', id, lv: S.level }; toast(`Placed ${LIB[type]?.name || type}. Drag it in the plan or the axo.`);
}
function delSel() {
  const e = findEnt(S.sel); if (!e || !e._src) return; const kind = S.sel.kind;
  if (kind === 'room' || (kind === 'wall' && e.type === 'exterior')) { toast('Exterior walls and rooms are kept. Edit them instead of deleting.'); return; }
  commit('Delete ' + kind, () => { const arr = srcArray(e._src); arr.splice(arr.indexOf(srcObj(e._src)), 1); if (kind === 'wall') { const lvl = S.project.levels.find(l => l.id === S.sel.lv); lvl.openings = lvl.openings.filter(o => o.wall !== e.id); } });
  S.sel = null;
}
function dupSel() { const e = findEnt(S.sel); if (!e || S.sel.kind !== 'furn') return; const id = uid('f'); commit('Duplicate', () => { const arr = srcArray(e._src); const c = JSON.parse(JSON.stringify(srcObj(e._src))); c.id = id; c.x = +(c.x + 0.4).toFixed(2); c.y = +(c.y + 0.4).toFixed(2); arr.push(c); }); S.sel = { kind: 'furn', id, lv: S.sel.lv }; }
function rotSel(d) { const e = findEnt(S.sel); if (!e || !['furn', 'stair'].includes(S.sel.kind)) return; commit('Rotate', () => { const o = srcObj(e._src); o.rot = (((o.rot || 0) + d) % 360 + 360) % 360; }); }
function nudgeSel(dx, dy) { const e = findEnt(S.sel); if (!e || S.sel.kind !== 'furn') return; commit('Nudge', () => { const o = srcObj(e._src); o.x = +(o.x + dx).toFixed(3); o.y = +(o.y + dy).toFixed(3); }); }
function setField(e, key, val, kind) {
  commit('Edit ' + key, (p) => {
    if (kind === 'room' && e._alt && ['name', 'use', 'finish'].includes(key)) { const o = p.alternatives.find(g => g.id === e._alt.group).options.find(o => o.id === e._alt.option); o[{ name: 'roomName', use: 'roomUse', finish: 'finish' }[key]] = val; return; }
    const o = srcObj(e._src); if (val === '' || val === null || (typeof val === 'number' && isNaN(val))) delete o[key]; else o[key] = val;
  });
}

// ---------- right rail ----------
R.panels = function panels() {
  renderStrip(); renderTiles(); renderToolbar(); syncLeft();
  $('#undoB').disabled = !S.undo.length; $('#redoB').disabled = !S.redo.length;
  const errs = S.issues.filter(i => i.level !== 'info').length;
  let h = `<div class="rtabs"><button data-r="inspect" class="${S.rtab === 'inspect' ? 'on' : ''}">Inspector</button><button data-r="checks" class="${S.rtab === 'checks' ? 'on' : ''}">Checks (${errs})</button></div>`;
  h += S.rtab === 'checks' ? checksHTML() : inspectorHTML();
  const R_ = $('#right'); R_.innerHTML = h;
  R_.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { S.rtab = b.dataset.r; R.panels(); });
  R_.querySelectorAll('[data-f]').forEach(inp => inp.onchange = () => { const e = findEnt(S.sel); if (!e) return; const num = inp.type === 'number'; setField(e, inp.dataset.f, num ? (inp.value === '' ? '' : +inp.value) : inp.value, S.sel.kind); });
  R_.querySelectorAll('[data-do]').forEach(b => b.onclick = () => doAction(b.dataset.do, b.dataset.arg));
  R_.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => gotoIssue(JSON.parse(b.dataset.goto)));
};
function doAction(a, arg) {
  const e = findEnt(S.sel);
  if (a === 'rot') rotSel(+arg); else if (a === 'dup') dupSel(); else if (a === 'del') delSel(); else if (a === 'desel') select(null);
  else if (a === 'add-op' && e) { const L = AC.wallLen(e); const id = uid(arg === 'door' ? 'D' : 'W'); const w = arg === 'door' ? 0.9 : Math.min(1.4, L - 0.4); commit('Add ' + arg, (p) => { const op = { id, wall: e.id, type: arg, at: +(L / 2).toFixed(2), w, h: arg === 'door' ? 2.1 : 1.4, sill: arg === 'door' ? 0 : 0.9, tag: id, swing: 'left' }; if (e._src.kind === 'alt') { const o = p.alternatives.find(g => g.id === e._src.group).options.find(o => o.id === e._src.option); (o.openings = o.openings || []).push(op); } else p.levels.find(l => l.id === S.sel.lv).openings.push(op); }); S.sel = { kind: 'opening', id, lv: S.sel.lv }; }
  else if (a === 'add-here' && e) addFurniture($('#addType').value);
  else if (a === 'opt') { const [g, o] = arg.split(':'); commit('Option ' + o, (p) => { p.alternatives.find(x => x.id === g).active = o; }); }
  else if (a === 'tab') setTab(arg);
}
function gotoIssue(it) {
  if (!it.lv) return; S.level = it.lv; const lv = lvById(it.lv); const kinds = [['furn', 'furniture'], ['room', 'rooms'], ['opening', 'openings'], ['stair', 'stairs'], ['wall', 'walls']];
  for (const [k, c] of kinds) if ((lv[c] || []).some(x => x.id === it.ref)) { S.rtab = 'inspect'; select({ kind: k, id: it.ref, lv: it.lv }); if (S.tab === 'axo') setView({ upTo: it.lv }); return; }
  refresh({ uiOnly: true });
}
function checksHTML() {
  const by = { error: 0, warn: 0, info: 0 }; S.issues.forEach(i => by[i.level]++);
  let h = `<div class="sec"><div class="row" style="gap:6px;flex-wrap:wrap"><span class="pill dot err">${by.error} errors</span><span class="pill dot warn">${by.warn} warnings</span><span class="pill dot info">${by.info} notes</span></div><div class="muted" style="font-size:12px">Rules v${S.rules.version} · ${(S.rules.learned || []).length} learned from feedback. Select an item to jump to it.</div></div><div class="sec" style="gap:0">`;
  const order = { error: 0, warn: 1, info: 2 };
  for (const it of S.issues.slice().sort((a, b) => order[a.level] - order[b.level])) {
    const lv = it.lv ? lvById(it.lv) : null;
    h += `<div class="issue" data-goto='${esc(JSON.stringify({ lv: it.lv, ref: it.ref }))}'><span class="pill dot ${it.level === 'error' ? 'err' : it.level}">${it.level === 'error' ? 'Error' : it.level === 'warn' ? 'Warn' : 'Note'}</span><div class="t">${esc(it.msg)}<small>${esc(it.code)}${lv ? ' · ' + esc(lv.name) : ''}</small></div></div>`;
  }
  return h + '</div>';
}
function inspectorHTML() {
  const e = findEnt(S.sel);
  if (!e) {
    const st = S.stats;
    let h = `<div class="sec"><div class="ttl">${esc(S.project.meta.name)}</div><div class="muted" style="font-size:13px">${esc(S.project.meta.description || '')}</div>
    <div class="metrics"><div><small>GFA</small><b>${fmt(st.gfa, 0)}<em>m²</em></b></div><div><small>NIA</small><b>${fmt(st.nia, 0)}<em>m²</em></b></div><div><small>Height</small><b>${fmt(st.height, 2)}<em>m</em></b></div><div><small>Efficiency</small><b>${Math.round(st.efficiency * 100)}<em>%</em></b></div></div></div>`;
    h += `<div class="sec"><h3>Levels</h3><div class="tw"><table><tr><th>Level</th><th>GFA</th><th>Seats</th></tr>${st.levels.map(l => `<tr><td>${esc(l.name)}</td><td class="n">${fmt(l.gfa, 1)}</td><td class="n">${l.seats + l.desks + l.beds}</td></tr>`).join('')}</table></div></div>`;
    h += `<div class="sec"><h3>Active options</h3>${(S.project.alternatives || []).map(g => { const o = g.options.find(x => x.id === (g.active || g.options[0].id)); return `<div class="row"><span class="badge on">${o.id}</span><span style="flex:1">${esc(o.name)}<br><small class="muted">${esc(g.title)}</small></span><button class="btn sm ghost" data-do="tab" data-arg="options">Compare</button></div>`; }).join('')}</div>`;
    h += `<div class="sec"><h3>Editing</h3><div class="muted" style="font-size:12px;line-height:1.6">Click any wall, door, room, stair or piece of furniture in the axo or the plan sheet. Drag selected furniture to move it (Shift for 10 mm snap).<br><span class="mono">R</span> rotate 90° · <span class="mono">Shift R</span> 15° · <span class="mono">D</span> duplicate · <span class="mono">Del</span> delete · arrows nudge 50 mm · <span class="mono">Ctrl Z</span> undo</div></div>`;
    return h;
  }
  const kind = S.sel.kind; const lv = lvById(S.sel.lv); const src = e._src && e._src.kind === 'alt' ? `<span class="pill purple dot">Option ${e._src.option} · ${esc(S.project.alternatives.find(g => g.id === e._src.group).options.find(o => o.id === e._src.option).name)}</span>` : '';
  const num = (k, v, step = 0.05) => `<input class="inp" type="number" step="${step}" data-f="${k}" value="${v ?? ''}">`;
  const sel = (k, v, opts) => `<select data-f="${k}">${opts.map(o => `<option${o === v ? ' selected' : ''}>${o}</option>`).join('')}</select>`;
  const txt = (k, v) => `<input class="inp" data-f="${k}" value="${esc(v ?? '')}">`;
  let title = '', kv = '', acts = '';
  if (kind === 'furn') {
    const L = LIB[e.type] || {}; const D = AC.dims(e); title = e.label || L.name || e.type;
    kv = `<span>Type</span>${sel('type', e.type, Object.keys(LIB))}<span>Label</span>${txt('label', e.label)}<span>X (m)</span>${num('x', e.x)}<span>Y (m)</span>${num('y', e.y)}<span>Rotation °</span>${num('rot', e.rot || 0, 15)}<span>Width</span>${num('w', e.w, 0.05)}<span>Depth</span>${num('d', e.d, 0.05)}<span>Size</span><span class="mono">${fmt(D.w, 2)} × ${fmt(D.d, 2)} × ${fmt(D.h, 2)} m</span><span>Clearance</span><span class="mono">${fmt(D.clear, 2)} m in front</span>`;
    acts = `<button class="btn sm" data-do="rot" data-arg="90">Rotate 90°</button><button class="btn sm" data-do="dup">Duplicate</button><button class="btn sm" data-do="del">Delete</button>`;
  } else if (kind === 'wall') {
    title = `Wall ${e.id}`; kv = `<span>Type</span>${sel('type', e.type, ['exterior', 'interior', 'partition', 'glass', 'parapet', 'low', 'screen'])}<span>Material</span>${sel('material', e.material, ['brick', 'concrete', 'plaster', 'timber', 'glass', 'screen', 'steel', 'render'])}<span>Thickness</span>${num('t', e.t, 0.01)}<span>Height</span>${num('h', e.h, 0.05)}<span>Length</span><span class="mono">${fmt(AC.wallLen(e), 2)} m</span><span>Openings</span><span class="mono">${lv.openings.filter(o => o.wall === e.id).map(o => o.tag).join(', ') || 'none'}</span>`;
    acts = `<button class="btn sm" data-do="add-op" data-arg="window">Add window</button><button class="btn sm" data-do="add-op" data-arg="door">Add door</button>${e.type !== 'exterior' ? '<button class="btn sm" data-do="del">Delete</button>' : ''}`;
  } else if (kind === 'opening') {
    title = `${e.tag || e.id} · ${e.type}`; kv = `<span>Tag</span>${txt('tag', e.tag)}<span>Type</span>${sel('type', e.type, ['door', 'double', 'sliding', 'window', 'glazing', 'lattice', 'opening'])}<span>Position</span>${num('at', e.at)}<span>Width</span>${num('w', e.w)}<span>Height</span>${num('h', e.h)}<span>Sill</span>${num('sill', e.sill || 0)}<span>Swing</span>${sel('swing', e.swing || 'left', ['left', 'right', 'left-out', 'right-out'])}<span>Host wall</span><span class="mono">${esc(e.wall)}</span>`;
    acts = `<button class="btn sm" data-do="del">Delete</button>`;
  } else if (kind === 'room') {
    title = e.name; const a = AC.area(e.polygon); const occ = (S.rules.occupancy || {})[e.use];
    kv = `<span>Name</span>${txt('name', e.name)}<span>Number</span>${txt('no', e.no)}<span>Use</span>${sel('use', e.use, ['cafe', 'dining', 'kitchen', 'living', 'bedroom', 'bath', 'wc', 'office', 'gallery', 'store', 'circulation', 'outdoor', 'retail'])}<span>Zone</span>${sel('zone', e.zone, ['public', 'private', 'service', 'circulation', 'outdoor'])}<span>Finish</span>${sel('finish', e.finish, ['timber', 'tile', 'concrete', 'carpet', 'grass', 'deck', 'stone', 'tatami', 'earth'])}<span>Area</span><span class="mono">${fmt(a, 2)} m²</span>${occ ? `<span>Occupancy</span><span class="mono">≈ ${Math.round(a / occ)} persons @ ${occ} m²/p</span>` : ''}<span>Furniture</span><span class="mono">${lv.furniture.filter(f => AC.inside([f.x, f.y], e.polygon)).length} items</span>`;
    acts = `<select id="addType">${Object.keys(LIB).map(t => `<option value="${t}">${esc(LIB[t].name)}</option>`).join('')}</select><button class="btn sm pri" data-do="add-here">Place in room</button>`;
  } else if (kind === 'stair') {
    const n = e.risers || 18; title = `Stair ${e.id}`; kv = `<span>Type</span>${sel('type', e.type, ['spiral', 'straight'])}<span>Risers</span>${num('risers', n, 1)}<span>Radius</span>${num('r', e.r, 0.05)}<span>Riser</span><span class="mono">${mm(lv.height / n)} mm</span><span>Rise</span><span class="mono">${fmt(lv.height, 2)} m to ${esc(e.to || '')}</span>`;
  }
  const iss = S.issues.filter(i => i.ref === e.id && i.lv === S.sel.lv);
  return `<div class="sec"><div class="row"><div style="flex:1;min-width:0"><div class="muted" style="font-size:12px">${esc(kind === 'furn' ? 'Furniture' : kind[0].toUpperCase() + kind.slice(1))} · ${esc(lv.name)}</div><div class="ttl">${esc(title)}</div></div><button class="btn sm ghost" data-do="desel">Close</button></div>${src}</div>
  <div class="sec insp"><div class="kv">${kv}</div>${acts ? `<div class="row" style="flex-wrap:wrap;gap:6px">${acts}</div>` : ''}</div>
  ${iss.length ? `<div class="sec" style="gap:0"><h3>Checker</h3>${iss.map(it => `<div class="issue"><span class="pill dot ${it.level === 'error' ? 'err' : it.level}">${it.level}</span><div class="t">${esc(it.msg)}<small>${it.code}</small></div></div>`).join('')}</div>` : ''}`;
}

// ---------- pages ----------
R.page = function page() {
  if (!['schedules', 'options', 'site', 'factory'].includes(S.tab)) return;
  const el = $('#page'); const fn = { schedules: pageSchedules, options: pageOptions, site: pageSite, factory: pageFactory }[S.tab];
  const keepScroll = el.scrollTop; el.innerHTML = `<div class="pg">${fn()}</div>`; el.scrollTop = keepScroll;
  el.querySelectorAll('[data-do]').forEach(b => b.onclick = () => doAction(b.dataset.do, b.dataset.arg));
  el.querySelectorAll('[data-goto]').forEach(b => b.onclick = () => { setTab('axo'); gotoIssue(JSON.parse(b.dataset.goto)); });
  el.querySelectorAll('canvas[data-contour]').forEach(cv => { const r = cv.parentElement.getBoundingClientRect(); const c = contourCanvas(Math.max(200, r.width | 0), Math.max(120, r.height | 0), null, getComputedStyle(document.documentElement).getPropertyValue('--line2').trim() || '#525252', +cv.dataset.contour, 18, 1, getComputedStyle(document.documentElement).getPropertyValue('--purple').trim()); cv.width = c.width; cv.height = c.height; cv.getContext('2d').drawImage(c, 0, 0); });
  if (S.tab === 'factory') bindFactory(); if (S.tab === 'site') bindSite(); if (S.tab === 'options') fillThumbs();
};
const head = (kicker, title, p) => `<div class="contour-bg" style="padding:8px 0 4px"><canvas data-contour="${title.length}"></canvas><div class="kicker">${esc(kicker)}</div><h2>${esc(title)}</h2>${p ? `<p style="margin:12px 0 0;color:var(--fg2);max-width:70ch">${esc(p)}</p>` : ''}</div>`;

function pageSchedules() {
  const rp = S.rp; let h = head(`${S.project.meta.code} · ${S.project.meta.revision}`, 'Schedules', 'Every table is computed from the model, so it always matches the drawings. Select a row to open that element in the axo.');
  h += `<div class="card"><h4>Area summary <small>m² · occupancy from the rules file</small></h4><div class="tw"><table><tr><th>Level</th><th>FFL</th><th>GFA</th><th>NIA</th><th>Outdoor</th><th>Efficiency</th><th>Seats</th><th>Desks</th><th>Beds</th></tr>${S.stats.levels.map(l => `<tr><td>${esc(l.name)}</td><td class="n">${fmt(lvById(l.id).elevation, 3)}</td><td class="n">${fmt(l.gfa, 1)}</td><td class="n">${fmt(l.nia, 1)}</td><td class="n">${fmt(l.outdoor, 1)}</td><td class="n">${Math.round(l.efficiency * 100)}%</td><td class="n">${l.seats}</td><td class="n">${l.desks}</td><td class="n">${l.beds}</td></tr>`).join('')}<tr><td><b>Total</b></td><td></td><td class="n"><b>${fmt(S.stats.gfa, 1)}</b></td><td class="n"><b>${fmt(S.stats.nia, 1)}</b></td><td></td><td class="n">${Math.round(S.stats.efficiency * 100)}%</td><td class="n">${S.stats.seats}</td><td class="n">${S.stats.desks}</td><td class="n">${S.stats.beds}</td></tr></table></div></div>`;
  h += `<div class="card"><h4>Room schedule</h4><div class="tw"><table><tr><th>No.</th><th>Room</th><th>Level</th><th>Use</th><th>Zone</th><th>Floor</th><th>Area m²</th></tr>${rp.levels.flatMap(l => l.rooms.map(r => `<tr class="click" data-goto='${esc(JSON.stringify({ lv: l.id, ref: r.id }))}'><td class="mono">${esc(r.no || '')}</td><td>${esc(r.name)}${r._alt ? ` <span class="pill purple">option ${r._alt.option}</span>` : ''}</td><td>${esc(l.name)}</td><td>${esc(r.use)}</td><td>${esc(r.zone)}</td><td>${esc(r.finish)}</td><td class="n">${fmt(AC.area(r.polygon), 2)}</td></tr>`)).join('')}</table></div></div>`;
  h += `<div class="card"><h4>Door &amp; window schedule</h4><div class="tw"><table><tr><th>Tag</th><th>Type</th><th>Level</th><th>Wall</th><th>W × H mm</th><th>Sill mm</th><th>Swing</th></tr>${rp.levels.flatMap(l => l.openings.slice().sort((a, b) => (a.tag || '').localeCompare(b.tag || '')).map(o => `<tr class="click" data-goto='${esc(JSON.stringify({ lv: l.id, ref: o.id }))}'><td class="mono">${esc(o.tag || o.id)}</td><td>${esc(o.type)}</td><td>${esc(l.name)}</td><td class="mono">${esc(o.wall)}</td><td class="n">${mm(o.w)} × ${mm(o.h || 2.1)}</td><td class="n">${mm(o.sill || 0)}</td><td>${esc(o.swing || '')}</td></tr>`)).join('')}</table></div></div>`;
  const ff = {}; for (const l of rp.levels) for (const f of l.furniture) { const k = f.type; ff[k] = ff[k] || { n: 0, lv: new Set() }; ff[k].n++; ff[k].lv.add(l.name); }
  h += `<div class="grid2"><div class="card"><h4>Furniture schedule</h4><div class="tw"><table><tr><th>Item</th><th>Qty</th><th>Size m</th><th>Levels</th></tr>${Object.entries(ff).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => `<tr><td>${esc(LIB[k]?.name || k)}</td><td class="n">${v.n}</td><td class="n">${fmt(LIB[k]?.w || 0, 2)} × ${fmt(LIB[k]?.d || 0, 2)}</td><td>${[...v.lv].map(esc).join(', ')}</td></tr>`).join('')}</table></div></div>`;
  h += `<div class="card"><h4>Checker <small>${S.issues.length} results</small></h4><div class="tw"><table><tr><th>Level</th><th>Code</th><th>Finding</th></tr>${S.issues.filter(i => i.level !== 'info').map(i => `<tr class="click" data-goto='${esc(JSON.stringify({ lv: i.lv, ref: i.ref }))}'><td><span class="pill dot ${i.level === 'error' ? 'err' : 'warn'}">${i.level}</span></td><td class="mono">${i.code}</td><td style="white-space:normal">${esc(i.msg)}</td></tr>`).join('') || '<tr><td colspan="3">No errors or warnings.</td></tr>'}</table></div></div></div>`;
  return h;
}

function optionMetrics(g, opt) {
  const act = Object.assign(activeOptions(), { [g.id]: opt.id }); const rp = AC.resolve(S.project, act); const lv = rp.levels.find(l => l.id === g.level); const room = lv.rooms.find(r => r.id === g.room);
  let seats = 0, desks = 0, beds = 0; for (const f of (opt.furniture || [])) { const L = LIB[f.type] || {}; seats += L.seats || 0; desks += L.desks || 0; beds += L.beds || 0; }
  const iss = AC.run(rp, S.rules).filter(i => i.lv === g.level && i.level !== 'info');
  const occ = (S.rules.occupancy || {})[opt.roomUse || room.use]; const load = occ ? Math.round(AC.area(room.polygon) / occ) : 0;
  return { rp, room, seats, desks, beds, issues: iss, load };
}
function pageOptions() {
  let h = head('Strategic planning', 'Design options', 'Each option is a complete fit-out of one zone. Capacity, load and checker results are computed live from the model. Scores come from the design rationale.');
  for (const g of (S.project.alternatives || [])) {
    const active = g.active || g.options[0].id; h += `<div style="display:grid;gap:12px"><div class="row" style="align-items:flex-end;flex-wrap:wrap"><div style="flex:1;min-width:260px"><h4 style="margin:0">${esc(g.title)}</h4><p class="muted" style="margin:6px 0 0;max-width:80ch;font-size:13px">${esc(g.rationale || '')}</p></div><span class="pill ok dot">Recommended: option ${esc(g.recommended || '')}</span></div><div class="grid3">`;
    const rows = [];
    for (const o of g.options) {
      const m = optionMetrics(g, o); const sc = o.scores || {}; rows.push([o, m]);
      h += `<div class="opt ${o.id === active ? 'on' : ''}"><div class="hd"><span class="badge ${o.id === active ? 'on' : ''}">${o.id}</span><b>${esc(o.name)}</b></div><img data-thumb="${g.id}:${o.id}" alt="Axonometric thumbnail of option ${o.id}"><div style="font-size:13px;color:var(--fg2)">${esc(o.summary || '')}</div>
      <div class="bars">${['daylight', 'flow', 'privacy', 'flex'].map(k => `<span>${k}</span><i style="--v:${(sc[k] || 0) * 20}%"></i><span class="mono">${sc[k] ?? '–'}/5</span>`).join('')}<span>cost</span><i style="--v:${(sc.cost || 0) * 20}%"></i><span class="mono">${sc.cost ?? '–'}/5</span></div>
      <div class="row" style="flex-wrap:wrap;gap:6px"><span class="pill">${m.seats} seats</span>${m.desks ? `<span class="pill">${m.desks} desks</span>` : ''}${m.beds ? `<span class="pill">${m.beds} beds</span>` : ''}<span class="pill">≈ ${m.load} persons</span>${m.issues.length ? `<span class="pill warn dot">${m.issues.length} check${m.issues.length > 1 ? 's' : ''}</span>` : '<span class="pill ok dot">clean</span>'}</div>
      ${m.issues.map(i => `<div class="muted" style="font-size:12px">${esc(i.code)}: ${esc(i.msg)}</div>`).join('')}
      <button class="btn ${o.id === active ? '' : 'pri'}" data-do="opt" data-arg="${g.id}:${o.id}" ${o.id === active ? 'disabled' : ''}>${o.id === active ? 'Applied to model' : 'Apply to model'}</button></div>`;
    }
    h += `</div><div class="card tw"><table><tr><th>Option</th><th>Room name</th><th>Seats</th><th>Desks</th><th>Beds</th><th>Load</th><th>Daylight</th><th>Flow</th><th>Privacy</th><th>Flex</th><th>Cost</th><th>Checks</th></tr>${rows.map(([o, m]) => `<tr><td><b>${o.id}</b> ${esc(o.name)}</td><td>${esc(o.roomName || '')}</td><td class="n">${m.seats}</td><td class="n">${m.desks}</td><td class="n">${m.beds}</td><td class="n">${m.load}</td>${['daylight', 'flow', 'privacy', 'flex', 'cost'].map(k => `<td class="n">${(o.scores || {})[k] ?? '–'}</td>`).join('')}<td class="n">${m.issues.length}</td></tr>`).join('')}</table></div></div>`;
  }
  return h;
}
function fillThumbs() {
  const imgs = $$('#page img[data-thumb]'); let i = 0;
  const next = () => { const img = imgs[i++]; if (!img) return; const [gid, oid] = img.dataset.thumb.split(':'); const key = gid + oid + S.view.style;
    if (!S.thumbs[key]) { const g = S.project.alternatives.find(x => x.id === gid); const o = g.options.find(x => x.id === oid); const m = optionMetrics(g, o); try { S.thumbs[key] = renderThumb(m.rp, g.level, m.room.polygon); } catch (e) { console.warn(e); } }
    if (S.thumbs[key]) img.src = S.thumbs[key]; requestAnimationFrame(next); };
  next();
}

function sunPathSVG() {
  const loc = S.project.site.location || {}; const save = { ...S.sun }; const cx = 150, cy = 150, R0 = 120; const P = (az, el) => { const r = R0 * (90 - el) / 90, a = (az - 90) * deg; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
  let s = `<svg viewBox="0 0 300 300" style="width:100%;max-width:340px;display:block;margin:auto" role="img" aria-label="Sun path diagram">`;
  for (const el of [0, 30, 60]) s += `<circle cx="${cx}" cy="${cy}" r="${R0 * (90 - el) / 90}" fill="none" stroke="var(--line2)" stroke-width="1"/><text x="${cx + 3}" y="${cy - R0 * (90 - el) / 90 + 11}" font-size="9" fill="var(--fg3)" font-family="IBM Plex Mono">${el}°</text>`;
  for (const [a, l] of [[0, 'N'], [90, 'E'], [180, 'S'], [270, 'W']]) { const [x, y] = P(a, -8); s += `<text x="${x}" y="${y + 3}" font-size="11" fill="var(--fg)" text-anchor="middle" font-family="IBM Plex Sans">${l}</text>`; const [x2, y2] = P(a, 0); s += `<line x1="${cx}" y1="${cy}" x2="${x2}" y2="${y2}" stroke="var(--line)"/>`; }
  for (const [m, c, lab] of [[6, 'var(--warn)', 'Jun 21'], [3, 'var(--fg2)', 'Mar / Sep 21'], [12, 'var(--link)', 'Dec 21']]) { const pts = []; for (let h = 4; h <= 20; h += 0.25) { S.sun.month = m; S.sun.hour = h; const p = sunPosition(); if (p.el > 0) pts.push(P(p.az, p.el)); } if (pts.length) { s += `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="1.6"/>`; const q = pts[Math.floor(pts.length / 2)]; s += `<text x="${q[0]}" y="${q[1] - 6}" font-size="9" fill="${c}" text-anchor="middle" font-family="IBM Plex Mono">${lab}</text>`; } }
  Object.assign(S.sun, save); const now = sunPosition(); if (now.el > 0) { const [x, y] = P(now.az, now.el); s += `<circle cx="${x}" cy="${y}" r="6" fill="var(--purple)"/>`; }
  void loc; return s + '</svg>';
}
function pageSite() {
  const si = S.project.site, loc = si.location || {}, cl = si.climate || {}; const sp = sunPosition();
  let h = head(`${Math.abs(loc.lat).toFixed(4)}° ${loc.lat >= 0 ? 'N' : 'S'}, ${Math.abs(loc.lon).toFixed(4)}° ${loc.lon >= 0 ? 'E' : 'W'}`, loc.name || 'Site', 'Site research drives the design. Every regulation line carries its source and a confidence level, and assumed values are flagged for verification.');
  h += `<div class="grid2"><div class="card"><h4>Climate</h4><div class="tw"><table>${Object.entries(cl).map(([k, v]) => `<tr><td class="muted">${esc(k)}</td><td style="white-space:normal">${esc(v)}</td></tr>`).join('')}</table></div></div>
  <div class="card"><h4>Sun study <small>${['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][S.sun.month]} 21, ${String(Math.floor(S.sun.hour)).padStart(2, '0')}:${String(Math.round(S.sun.hour % 1 * 60)).padStart(2, '0')} · altitude ${fmt(sp.el, 1)}° · azimuth ${fmt(sp.az, 0)}°</small></h4>${sunPathSVG()}
    <div class="row"><label for="sunM">Month</label><input type="range" id="sunM" min="1" max="12" step="1" value="${S.sun.month}"><output>${S.sun.month}</output></div>
    <div class="row"><label for="sunH">Hour</label><input type="range" id="sunH" min="5" max="19" step="0.25" value="${S.sun.hour}"><output>${fmt(S.sun.hour, 2)}</output></div>
    <label class="tog">Cast shadows in the axo <input type="checkbox" id="sunOn" ${S.sun.on ? 'checked' : ''}></label>
    <div class="muted" style="font-size:12px">Solar position from the NOAA equations, using latitude ${loc.lat}, longitude ${loc.lon}, UTC+${loc.timezone}. Solstice noon altitudes: ${fmt(90 - loc.lat + 23.44, 1)}° in June and ${fmt(90 - loc.lat - 23.44, 1)}° in December.</div></div></div>`;
  h += `<div class="card"><h4>Regulation</h4><div class="tw"><table><tr><th>Rule</th><th>Value</th><th>Source</th><th>Confidence</th></tr>${(si.regulation || []).map(r => `<tr><td>${esc(r.rule)}</td><td style="white-space:normal">${esc(r.value)}</td><td style="white-space:normal" class="muted">${esc(r.source)}</td><td><span class="pill dot ${r.confidence === 'verified' ? 'ok' : r.confidence === 'published' ? 'info' : 'warn'}">${esc(r.confidence)}</span></td></tr>`).join('')}</table></div></div>`;
  h += `<div><h4>Design drivers <small>evidence → move</small></h4><div class="grid3">${(si.drivers || []).map(d => `<div class="card"><div class="mono muted" style="font-size:11px">${esc(d.id)}</div><div style="font:400 18px/1.3 var(--f-ui);margin:4px 0 8px">${esc(d.title)}</div><div class="muted" style="font-size:13px">${esc(d.evidence)}</div><div style="font-size:13px;margin-top:8px">→ ${esc(d.move)}</div></div>`).join('')}</div></div>`;
  h += `<div class="grid2"><div class="card"><h4>Vernacular cues</h4><div class="row" style="flex-wrap:wrap;gap:6px">${(si.vernacular || []).map(v => `<span class="pill">${esc(v)}</span>`).join('')}</div></div><div class="card"><h4>Assumptions to verify</h4>${(S.project.meta.assumptions || []).map(a => `<div style="font-size:13px;padding:4px 0;border-bottom:1px solid var(--line)">${esc(a)}</div>`).join('')}</div></div>`;
  h += `<div class="card"><h4>Sources</h4>${(si.sources || []).map(s => `<div style="font-size:13px;padding:3px 0">${/^https:\/\//.test(s.url) ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title)}</a>` : esc(s.title)}</div>`).join('')}</div>`;
  return h;
}
function bindSite() {
  const m = $('#sunM'), hh = $('#sunH'), on = $('#sunOn'); if (!m) return;
  m.oninput = () => { S.sun.month = +m.value; R.page(); if (S.sun.on) R.build3d(); };
  hh.oninput = () => { S.sun.hour = +hh.value; R.page(); if (S.sun.on) R.build3d(); };
  on.onchange = () => { S.sun.on = on.checked; R.build3d(); };
}

const STYLE_KEYS = ['bg', 'bg2', 'ground', 'groundInk', 'faceTop', 'faceA', 'faceB', 'edge', 'edgeCut', 'poche', 'glass', 'furniture', 'furnitureEdge', 'people', 'tree', 'treeEdge', 'accent', 'circulation', 'label', 'context', 'contextEdge', 'roof'];
function pageFactory() {
  const st = ST(); const all = allStyles(); const fb = [...(S.feedbackShared || []), ...S.feedback.filter(f => !(S.feedbackShared || []).some(x => x.id === f.id))].sort((a, b) => (b.ts || '').localeCompare(a.ts || ''));
  let h = head('Self-improving pipeline', 'Knowledge factory', 'Skills, standards, styles and rules that any agent or orchestrator can run. Feedback and edits made here go to the shared store, where the factory ingests them into rules and tokens.');
  h += `<div class="pipeline">${[['01 Intake', 'arch-plan-intake', '2D plan → model JSON'], ['02 Site', 'arch-site-research', 'climate, rules, context'], ['03 Programme', 'arch-space-programming', 'brief, areas, zoning'], ['04 Model', 'arch-iso-modeling', 'levels, walls, roofs'], ['05 Interiors', 'arch-interior-layout', 'furniture, clearances'], ['06 Options', 'arch-design-alternatives', 'schemes and scoring'], ['07 Drawings', 'arch-drawing-set', 'plans, sections, schedules'], ['08 Style', 'arch-design-system', 'reference → tokens'], ['09 Learn', 'arch-knowledge-factory', 'feedback → rules']].map(([a, b, c]) => `<div><b>${a}</b><code>${b}</code><br>${c}</div>`).join('')}</div>`;
  h += `<div><h4>Drawing styles <small>${Object.keys(all).length} from ${Object.keys(S.tokens.styles).length} reference systems${Object.keys(S.custom).length ? ` + ${Object.keys(S.custom).filter(k => k !== '__draft').length} custom` : ''}</small></h4><div class="stylecards">${Object.entries(all).filter(([k]) => k !== '__draft').map(([k, s]) => `<button data-style="${k}" class="${k === S.view.style ? 'on' : ''}"><div class="chips"><i style="background:${s.bg}"></i><i style="background:${s.faceA}"></i><i style="background:${s.poche}"></i><i style="background:${s.edge}"></i><i style="background:${s.accent}"></i></div><span>${esc(s.name)}</span><small>${esc((s.refs || ['custom']).join(' · '))}</small></button>`).join('')}</div></div>`;
  const rc = st.recipe; if (rc) h += `<div class="card"><h4>${esc(st.name)} recipe <small>written, so no reference image is needed</small></h4><div class="tw"><table>${[['Intent', rc.intent], ['Use for', rc.use], ['Composition', rc.composition], ['Linework', rc.linework], ['Fills', rc.fills], ['Entourage', rc.entourage], ['Type', rc.type], ['Board', rc.board], ['Do', (rc.do || []).join(' · ')], ['Don\'t', (rc.dont || []).join(' · ')]].map(([k, v]) => `<tr><td class="muted">${k}</td><td style="white-space:normal">${esc(v || '')}</td></tr>`).join('')}</table></div><div class="row" style="margin-top:10px"><button class="btn pri" id="applyRecipe">Apply this composition</button></div></div>`;
  h += `<div class="grid2"><div class="card"><h4>Style lab <small>edit ${esc(st.name)} live, then save it as a new style</small></h4><div class="sw">${STYLE_KEYS.map(k => `<label><input type="color" data-tok="${k}" value="${/^#[0-9a-f]{6}$/i.test(st[k] || '') ? st[k] : '#888888'}">${k}</label>`).join('')}</div>
    <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><input class="inp" id="styleName" placeholder="New style name" style="flex:1"><button class="btn pri" id="saveStyle">Save style</button><button class="btn" id="exportStyle">Export JSON</button></div></div>
  <div class="card"><h4>Feedback <small>becomes rules, tokens and skill updates</small></h4><div class="insp"><div class="kv"><span>Category</span><select id="fbCat">${['layout', 'style', 'geometry', 'drawing', 'standards', 'alternatives', 'site', 'ui', 'reference'].map(c => `<option>${c}</option>`).join('')}</select><span>About</span><input class="inp" id="fbTarget" value="${esc(S.sel ? `${S.sel.lv}/${S.sel.id}` : 'style:' + S.view.style)}"><span>Rating</span><select id="fbRate"><option value="5">5 Matches the intent</option><option value="4">4</option><option value="3" selected>3</option><option value="2">2</option><option value="1">1 Wrong</option></select></div><textarea class="inp" id="fbText" placeholder="What should change? For example: corridors in co-working should be at least 1.2 m, or poché should be warmer."></textarea><div class="row"><span class="muted" style="font-size:12px;flex:1">${S.db ? 'Saved to the shared store, where Claude can read it.' : 'Saved in this browser. Export as JSONL for the factory.'}</span><button class="btn pri" id="fbSend">Send feedback</button></div></div>
    <div style="margin-top:10px;max-height:220px;overflow:auto">${fb.slice(0, 30).map(f => `<div class="issue" style="cursor:default"><span class="pill">${esc(f.category)}</span><div class="t">${esc(f.text)}<small>${esc(f.target || '')} · ${esc((f.ts || '').slice(0, 16).replace('T', ' '))} · ${esc(f.status || 'new')}</small></div></div>`).join('') || '<div class="muted" style="font-size:13px">No feedback yet.</div>'}</div></div></div>`;
  h += `<div class="grid2"><div class="card"><h4>Model store</h4><div style="font-size:13px;color:var(--fg2)">${S.db ? `Edits save automatically to the shared store as <span class="mono">models/${esc(S.project.meta.code)}</span>. ${S.sharedAt ? 'Last saved ' + S.sharedAt.toLocaleTimeString() + '.' : 'Not saved yet in this session.'}` : 'No shared store here, so edits stay in this page. Export the model JSON to hand it back to the factory.'}</div>
    <div class="row" style="margin-top:12px;gap:8px;flex-wrap:wrap"><button class="btn pri" id="shareB" ${S.db ? '' : 'disabled'}>Save model now</button><button class="btn" id="expJ">Export model JSON</button><button class="btn" id="expF">Export feedback JSONL</button><label class="btn" for="impJ">Import model JSON</label><input type="file" id="impJ" accept=".json,application/json" hidden></div></div>
  <div class="card"><h4>Rules <small>v${S.rules.version}</small></h4><div class="tw"><table><tr><th>Rule</th><th>Value</th></tr><tr><td>Door clear width</td><td class="n">${mm(S.rules.door.minWidth)} mm</td></tr><tr><td>Public riser max</td><td class="n">${mm(S.rules.stair.riserMaxPublic)} mm</td></tr><tr><td>Spiral going at walkline</td><td class="n">${mm(S.rules.stair.spiralTreadMin)} mm</td></tr><tr><td>Daylight ratio</td><td class="n">1/${Math.round(1 / S.rules.daylight.habitableRatio)}</td></tr><tr><td>Single-exit occupant limit</td><td class="n">${S.rules.occupancy.assemblyTwoExits}</td></tr>${(S.rules.learned || []).map(l => `<tr><td style="white-space:normal">${esc(l.rule)}</td><td class="n">${esc(JSON.stringify(l.value))}</td></tr>`).join('')}</table></div></div></div>`;
  return h;
}
function bindFactory() {
  $$('#page [data-style]').forEach(b => b.onclick = () => { setView({ style: b.dataset.style }); lsSet('style', b.dataset.style); toast('Style: ' + ST().name); });
  $$('#page [data-tok]').forEach(inp => inp.oninput = () => { const base = ST(); const d = Object.assign({}, base, { name: (base.name || 'Style').replace(/ \(edited\)$/, '') + ' (edited)', refs: ['custom'] }); d[inp.dataset.tok] = inp.value; S.custom.__draft = d; S.view.style = '__draft'; R.build3d(); });
  $('#saveStyle').onclick = async () => { const nm = $('#styleName').value.trim(); if (!nm) { toast('Name the style first.'); return; } const key = nm.toLowerCase().replace(/[^a-z0-9]+/g, '-'); const d = Object.assign({}, ST(), { name: nm, refs: ['custom'] }); S.custom[key] = d; delete S.custom.__draft; S.view.style = key; lsSet('styles', S.custom); lsSet('style', key); if (S.db) { try { await S.db.doc('styles/' + key).set({ json: JSON.stringify(d), savedAt: new Date().toISOString() }); } catch { /* read-only viewer */ } } refresh(); toast('Saved style ' + nm); };
  $('#exportStyle').onclick = () => saveFile(`style-${S.view.style}.json`, JSON.stringify({ [S.view.style === '__draft' ? 'custom-style' : S.view.style]: ST() }, null, 2), 'application/json');
  $('#fbSend').onclick = async () => { const text = $('#fbText').value.trim(); if (!text) { toast('Write the feedback first.'); return; } const rec = { id: 'fb-' + Date.now().toString(36), ts: new Date().toISOString(), project: S.project.meta.code, category: $('#fbCat').value, target: $('#fbTarget').value, rating: +$('#fbRate').value, text, status: 'new', source: 'artifact' }; S.feedback.unshift(rec); lsSet('feedback', S.feedback); if (S.db) { try { await S.db.collection('feedback').doc(rec.id).set(rec); } catch { toast('Saved locally. The shared store refused the write.'); } } toast('Feedback recorded'); R.page(); };
  const ar = $('#applyRecipe'); if (ar) ar.onclick = () => applyRecipe(S.view.style);
  $('#shareB').onclick = () => shareModel(true);
  $('#expJ').onclick = () => saveFile(`${S.project.meta.code || 'model'}.json`, JSON.stringify(cleanProject(), null, 1), 'application/json');
  $('#expF').onclick = () => { const fb = [...(S.feedbackShared || []), ...S.feedback]; saveFile('feedback.jsonl', fb.map(f => JSON.stringify(f)).join('\n') || '\n', 'application/json'); };
  $('#impJ').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; try { const obj = JSON.parse(await f.text()); if (!obj.levels || !obj.meta) throw new Error('Not an Arch Luna model: it has no levels or meta.'); loadProject(obj); toast('Loaded ' + (obj.meta.name || 'model')); } catch (err) { toast(err.message); } };
}
function loadProject(obj) { S.undo.push(snapshot()); S.project = obj; initView(); V3.fitted = false; S.sel = null; renderLeft(); refresh({ all: true }); }
