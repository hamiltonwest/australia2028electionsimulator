/* Hidden Wikipedia Studio — UI: chrome, inline editing, drag & drop, sheets, pickers, cropper,
   Wikipedia importer, profiles, exports, undo/redo. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const S = WS.state = {profile:null, page:null, mode:'read', hist:new WS.History(), sel:null, focusPath:null};
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => { if (k === 'class') e.className = v; else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }); if (html) e.innerHTML = html; return e; };
const toast = (msg, ms = 2400) => { const t = el('div', {class:'ws-toast', role:'status'}, esc(msg)); document.body.appendChild(t); setTimeout(() => t.remove(), ms); };
WS.toast = toast;
const ctx = () => WS.ctx(S.profile);
const mod = (pg = S.page) => WS.registry.get(S.profile.country, pg.type);

/* =================== saving =================== */
const saveEl = () => $('#ws-save');
let saving = false;
const saveNow = async () => {
  if (!S.profile) return;
  try { saving = true; await WS.profiles.save(S.profile); saveEl().textContent = (await WS.store.persistent()) ? 'Saved' : 'Saved (session only)'; saveEl().className = 'vh-tool ws-save'; }
  catch (e) { saveEl().textContent = 'Save failed'; saveEl().className = 'vh-tool ws-save err'; console.error(e); }
  finally { saving = false; }
};
const saveSoon = U.debounce(saveNow, 450);
const markDirty = () => { saveEl().textContent = 'Saving…'; saveEl().className = 'vh-tool ws-save dirty'; saveSoon(); };
window.addEventListener('beforeunload', () => { if (S.profile) WS.profiles.save(S.profile); });

/* =================== commits & history =================== */
const snap = () => ({title:S.page.title, lead:S.page.lead, variant:S.page.variant, data:S.page.data});
const apply = s => { S.page.title = s.title; S.page.lead = s.lead; S.page.variant = s.variant; S.page.data = s.data; };
/* merged PM-list cells: WS.also maps a cell's base path to the other lines it covers */
function mirror(pg, path) {
  if (!path || !WS.also) return;
  Object.entries(WS.also).forEach(([key, alts]) => {
    if (!alts.length) return;
    if (path === key || path.startsWith(key + '.') || key.startsWith(path + '.')) { const v = U.get(pg, key); alts.forEach(a => U.set(pg, a, U.clone(v))); }
  });
}
let lastMerge = null;
function commit(fn, o = {}) {
  // repeated changes from the same control within a few seconds (adjusting a slider) make one undo step
  const now = Date.now(), same = o.merge && lastMerge && lastMerge.key === o.merge && lastMerge.page === S.page.id && now - lastMerge.t < 1500;
  if (!same) S.hist.push(S.page.id, U.clone(snap())); else { const h = S.hist.s(S.page.id); h.r = []; }
  lastMerge = o.merge ? {key:o.merge, page:S.page.id, t:now} : null;
  const pre = WS.beforeMutate ? WS.beforeMutate(S.page) : null;
  fn(S.page);
  if (WS.afterMutate) try { WS.afterMutate(S.page, pre); } catch (e) { console.error('vote engine', e); }
  if (o.mirror) mirror(S.page, o.mirror);
  S.page.updated = new Date().toISOString();
  markDirty();
  if (!o.noRender) renderAll();
  else updateUR();
}
WS.commit = commit;
WS.statesFor = () => { const c = WS.countries[(S.profile && S.profile.country) || WS.curCountry || 'AU']; return ((c && c.data && c.data()) || {}).states || {}; };
const setPath = (path, v, o) => commit(pg => U.set(pg, path, v), Object.assign({mirror:path}, o || {}));
function undo() { const s = S.hist.undo(S.page.id, U.clone(snap())); if (s) { apply(s); markDirty(); renderAll(); } }
function redo() { const s = S.hist.redo(S.page.id, U.clone(snap())); if (s) { apply(s); markDirty(); renderAll(); } }
function updateUR() { const c = S.hist.can(S.page.id); ['#ws-undo', '#ws-t-undo'].forEach(s => { const b = $(s); if (b) b.disabled = !c.u; }); ['#ws-redo', '#ws-t-redo'].forEach(s => { const b = $(s); if (b) b.disabled = !c.r; }); }
const arrOf = path => { const k = path.lastIndexOf('.'); return {arr:path.slice(0, k), idx:+path.slice(k + 1)}; };

/* =================== rendering =================== */
function renderNav() {
  const groups = {}; const order = ['Country Infoboxes', 'Federal Elections', 'Presidential Elections', 'By-Elections', 'State Elections', 'PM / DPM Lists', 'President Lists', 'Officeholders', 'Legislatures', 'Custom & Imported'];
  const hidden = ['State Elections', 'Legislatures']; // hidden for now; pages stay in the profile
  S.profile.pages.forEach((p, i) => { const m = mod(p); if (!m || hidden.includes(m.group)) return; (groups[m.group] = groups[m.group] || []).push([p, i]); });
  $('#ws-nav').innerHTML = order.filter(g => groups[g]).map(g => `<div class="vside-g">${esc(g)}</div>` + groups[g].map(([p, i]) => `<a href="#" data-page="${p.id}" class="${p.id === S.page.id ? 'cur' : ''}">${esc(U.text(p.title) || 'Untitled')}</a>`).join('')).join('');
  $('#ws-side-prof').textContent = S.profile.name;
}
function renderTitle() {
  const t = U.text(S.page.title) || 'Untitled';
  $('#ws-title').innerHTML = `<span class="ws-e" data-e="title">${U.safeHTML(S.page.title)}</span>`;
  document.title = `${t} – Wikipedia`;
  $('#ws-profile-name').textContent = S.profile.name;
  const d = new Date(S.page.updated || S.page.created || Date.now());
  $('#ws-foot-date').textContent = `${d.getDate()} ${U.MON[d.getMonth()]} ${d.getFullYear()}, at ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  const m = mod(); $('#ws-variant').innerHTML = Object.entries(m.variants).map(([k, v]) => `<option value="${k}"${k === S.page.variant ? ' selected' : ''}>${esc(v.label)}</option>`).join('');
}
/* sideways-scrolling parts of the page (the elections grid on phones, wide tables, tab strips) keep their place when the page is redrawn */
const HSCROLL = ['.usg', '.usr-scroll', '.usg-res-in', '.ws-pm-scroll', '.ws-tabs', '.us-scen-jump'];
const saveH = () => HSCROLL.map(q => $$(q).map(el => el.scrollLeft));
const restoreH = saved => HSCROLL.forEach((q, i) => $$(q).forEach((el, k) => { const v = saved[i][k]; if (v) { const sn = el.style.scrollSnapType; el.style.scrollSnapType = 'none'; el.scrollLeft = v; requestAnimationFrame(() => { el.style.scrollSnapType = sn; }); } }));
function renderArticle() { const hs = saveH(); try { renderArticle0(); } finally { restoreH(hs); } }
function renderArticle0() {
  const m = mod(), c = ctx(), pg = S.page;
  WS.also = {};
  const box = m.render(pg, c);
  const lead = pg.type === 'pmlist' && !pg.lead ? '' : `<p class="ws-lead">${`<span class="ws-e" data-e="lead" data-ph="Lead paragraph…">${U.safeHTML(pg.lead || '')}</span>`}</p>`;
  const secs = (pg.sections || []).map((s, i) => `<div${WS.h.L('sections', i)}><h2>${WS.h.e(`sections.${i}.heading`, s.heading)}${WS.h.menu('row', `sections.${i}`)}</h2><p>${WS.h.e(`sections.${i}.body`, s.body, {ph:'Section text…'})}</p></div>`).join('');
  const addSec = `<p class="ws-edit-only">${WS.h.add('sections', 'artsec', 'Article section')}</p>`;
  const isTable = pg.type === 'pmlist' || pg.type === 'table';
  const previous = $('#ws-article .ws-pm-scroll');
  const keepOptions = $('#ws-article [data-pm-options]')?.dataset.pageId === pg.id && $('#pm-settings')?.hidden === false;
  const scrollLeft = previous?.dataset.pageId === pg.id ? previous.scrollLeft : 0;
  // Pages show only their infobox / list: the lead paragraph and article sections are hidden (their data is kept).
  $('#ws-article').innerHTML = box;
  const options = $('[data-pm-options]');
  if (options) {
    options.dataset.pageId = pg.id;
    const toggle = open => {
      $('#pm-settings').hidden = !open;
      options.setAttribute('aria-expanded', String(open));
      options.textContent = open ? 'Options ▴' : 'Options ▾';
    };
    toggle(keepOptions);
    options.onclick = () => toggle($('#pm-settings').hidden);
  }
  resolveImages($('#ws-article'));
  fixLinks($('#ws-main'));
  decorate();
  const scroller = $('#ws-article .ws-pm-scroll');
  if (scroller) {
    scroller.dataset.pageId = pg.id;
    scroller.scrollLeft = scrollLeft;
  }
}
/* every link in the article looks and hovers like a Wikipedia link: give href-less anchors a real target */
function fixLinks(root) {
  $$('a:not([href])', root).forEach(a => {
    if (a.closest('sup.reference')) { a.setAttribute('href', '#cite_note-' + encodeURIComponent(a.textContent.replace(/[\[\]]/g, ''))); return; }
    const t = a.textContent.trim(); if (t) a.setAttribute('href', 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_')));
  });
}
function renderAll() {
  const y = window.scrollY;
  renderNav(); renderTitle(); renderArticle(); updateUR();
  if (!slideDrag) renderSliders();
  window.scrollTo(0, y);
  if (S.focusPath) { const f = $(`[data-e="${CSS.escape(S.focusPath)}"]`); S.focusPath = null; if (f) { f.focus(); placeCaretEnd(f); } }
}
WS.renderAll = renderAll;
function resolveImages(root) {
  $$('img[data-ref]', root).forEach(im => {
    const ref = im.getAttribute('data-ref'), c = WS.images.cached(ref);
    const set = src => { if (src) { im.src = src; if (/^https?:/.test(src) && !src.startsWith(location.origin)) im.crossOrigin = null; } else { const w = im.closest('.ws-img'); if (w && w.dataset.ratio && w.dataset.ratio !== 'portrait') { im.remove(); if (!w.querySelector('.ws-imgph')) w.insertAdjacentHTML('beforeend', `<span class="ws-imgph">${w.dataset.ratio === 'flag' ? 'Flag' : w.dataset.ratio === 'square' ? 'Image' : 'Map / image'}</span>`); } else if (w && !w.querySelector('.ws-sil')) { im.remove(); w.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 120 150" class="ws-sil"><rect width="120" height="150" fill="#c8ccd1"/><circle cx="60" cy="56" r="26" fill="#a2a9b1"/><path d="M12 150c4-40 24-58 48-58s44 18 48 58z" fill="#a2a9b1"/></svg>'); } } };
    im.loading = 'lazy'; im.decoding = 'async';
    let tries = 0;
    im.onerror = () => {
      const cur = im.getAttribute('src') || '';
      if (tries++ < 2 && /^https?:/.test(cur)) { setTimeout(() => { im.src = cur.replace(/([?&])_r=\d+/, '').replace(/$/, (/\?/.test(cur) ? '&' : '?') + '_r=' + tries); }, 800 * tries); return; }
      const fb = (ref.split('|')[1] || ''); if (/^wp:/.test(ref) && fb && cur !== fb) { tries = 9; im.src = fb; return; }
      set('');
    };
    if (c !== undefined) set(c);
    else im._resolved = WS.images.resolve(ref).then(set,()=>set(''));
  });
}
const placeCaretEnd = n => { try { const r = document.createRange(); r.selectNodeContents(n); r.collapse(false); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) {} };

/* edit-mode decoration: contenteditable, drag handles, swap buttons, selection */
function decorate() {
  const editing = S.mode === 'edit';
  $$('[data-e]').forEach(n => { if (editing) { n.setAttribute('contenteditable', 'true'); n.setAttribute('spellcheck', 'false'); } else n.removeAttribute('contenteditable'); });
  $$('.ws-handle,.ws-swap').forEach(n => n.remove());
  if (!editing) { setupPMEdges(); addLineMode(false); hideItemBar(); return; }
  $$('#ws-article [data-list]').forEach(n => {
    const axis = n.dataset.axis || 'y';
    let host = n;
    if (n.tagName === 'TR') host = n.querySelector('th,td');
    else if (n.tagName === 'TBODY') host = n.querySelector('th,td');
    if (!host) return;
    const h = el('span', {class:`ws-handle ws-handle-${axis}`, 'aria-label':'Drag to reorder', title:'Drag to reorder'}, '⋮⋮');
    h._item = n; if (getComputedStyle(host).position === 'static') host.style.position = 'relative'; host.appendChild(h);
  });
  $$('#ws-article [data-pol]').forEach(n => {
    const label = n.dataset.swapLabel || 'Swap ' + (n.textContent.trim() || 'politician');
    const btn = el('button', {type:'button', class:'ws-swap', 'aria-label':label, title:label, 'data-swap':n.dataset.pol},
      '<svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h14l-3.5-3.5M17 14H3l3.5 3.5"/></svg>');
    n.appendChild(btn);
  });
  setupPMEdges();
  if (S.sel) { const it = findItem(S.sel); if (it) selectItem(it, true); else hideItemBar(); }
}
const findItem = sel => $$(`#ws-article [data-list="${CSS.escape(sel.arr)}"][data-idx="${sel.idx}"]`).find(n => n.offsetParent !== null);

/* =================== mode switching =================== */
function setMode(m) {
  S.mode = m;
  document.body.classList.toggle('ws-editing', m === 'edit');
  document.body.classList.toggle('ws-reading', m !== 'edit');
  $$('.vtabs [data-mode],.ws-sidetab [data-mode]').forEach(b => b.classList.toggle('sel', b.dataset.mode === m));
  $('#ws-thumb').hidden = !(m === 'edit' && U.isMobile());
  if (m !== 'edit') S.sel = null;
  if (S.page && (S.page.type === 'uspres' || S.page.variant === 'presidents') && WS.renderAll) WS.renderAll();
  if (m === 'edit' && WS.seatModel && S.page.type === 'federal' && WS.modelOK && WS.modelOK(S.page).ok) WS.seatModel.load().catch(() => {});
  decorate();
}

/* =================== inline editing =================== */
const article = () => $('#ws-main');
let editStart = null;
function rawForEdit(n) {
  if (n.hasAttribute('data-auto') && n.classList.contains('ws-autof')) return n.dataset.raw || n.dataset.auto || '';
  if (n.hasAttribute('data-fmt')) return n.dataset.raw || '';
  return null;
}
document.addEventListener('focusin', e => {
  const n = e.target.closest && e.target.closest('[data-e]');
  if (!n || S.mode !== 'edit') return;
  const raw = rawForEdit(n);
  if (raw !== null) n.textContent = raw;
  editStart = {path:n.dataset.e, html:n.innerHTML};
});
const valueOf = n => {
  if (n.hasAttribute('data-fmt') || n.classList.contains('ws-autof')) return n.textContent.replace(/ /g, ' ').trim();
  let h = n.innerHTML.replace(/&nbsp;/g, ' ').replace(/<div>/gi, '<br>').replace(/<\/div>/gi, '').replace(/(<br\s*\/?>\s*)+$/i, '').trim();
  return U.safeHTML(h);
};
function commitField(n, rerender = true) {
  if (!editStart || editStart.path !== n.dataset.e) return false;
  const path = n.dataset.e; let v = valueOf(n);
  editStart = null;
  if (n.hasAttribute('data-auto')) {
    const norm = s => U.text(String(s).replace(/<br\s*\/?>/gi, '\n')).replace(/\s+/g, ' ').trim();
    if (!v || norm(v) === norm(n.dataset.auto)) v = '';
  }
  if (S.page.variant === 'presidents' && /^data\.lines\.\d+\.election$/.test(path)) v = WS.pmTools.electionLink(v);
  const cur = U.get(S.page, path);
  if (String(cur == null ? '' : cur) === String(v)) { if (rerender) renderAll(); return false; }
  const linkedField = WS.rebalance && /^data\.candidates\.\d+\.(primaryVotes|primaryPct|tpp|votes|pct|tcpPct|tcp|seatsWon)$/.test(path);
  commit(pg => { const before = linkedField ? U.clone(pg.data) : null; U.set(pg, path, v); if (linkedField) WS.rebalance(pg, path, before); }, {noRender:!rerender && !linkedField, mirror:path});
  return true;
}
document.addEventListener('focusout', e => {
  const n = e.target.closest && e.target.closest('[data-e]');
  if (!n || S.mode !== 'edit' || !editStart) return;
  setTimeout(() => { if (document.activeElement && document.activeElement.closest && document.activeElement.closest('[data-e]') === n) return; commitField(n); }, 0);
});
document.addEventListener('keydown', e => {
  const n = e.target.closest && e.target.closest('[data-e]');
  if (n && S.mode === 'edit') {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); n.blur(); return; }
    if (e.key === 'Escape') { e.preventDefault(); if (editStart) n.innerHTML = editStart.html; editStart = null; n.blur(); renderAll(); return; }
    if (e.key === 'Tab') {
      e.preventDefault();
      const all = $$('#ws-main [data-e]').filter(x => x.offsetParent !== null); const i = all.indexOf(n); const nx = all[i + (e.shiftKey ? -1 : 1)];
      S.focusPath = nx ? nx.dataset.e : null;
      if (!commitField(n)) { renderAll(); }
      return;
    }
    return; // native undo inside a field
  }
  const mod = e.ctrlKey || e.metaKey;
  if (mod && !e.altKey && $('.ws-modal,.ws-pop') == null) {
    if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) { e.preventDefault(); redo(); }
  }
  if (e.key === 'Escape') { closeLayer(); hideItemBar(); }
});
document.addEventListener('paste', e => {
  const n = e.target.closest && e.target.closest('[data-e]');
  if (!n || S.mode !== 'edit') return;
  e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text/plain'); document.execCommand('insertText', false, t);
});

/* =================== click delegation (edit tools) =================== */
document.addEventListener('click', e => {
  const t = e.target;
  const lk = t.closest('#ws-main a[href]');
  if (lk && !lk.closest('.ws-grab,.vtabs') && (S.mode === 'edit' || !(e.ctrlKey || e.metaKey || e.shiftKey))) e.preventDefault();
  if (S.mode !== 'edit' && t.closest('#ws-article img') && !t.closest('.ws-thumb')) { const im = t.closest('img'); if (viewable(im)) { e.preventDefault(); return openViewer(im); } }
  if (S.mode !== 'edit' || !t.closest('#ws-article')) return;
  if (t.closest('.ws-handle')) return;
  let b;
  if ((b = t.closest('[data-add]'))) { e.preventDefault(); return addItem(b.dataset.add, b.dataset.tpl); }
  if ((b = t.closest('[data-flip]'))) { e.preventDefault(); return setPath(b.dataset.flip, !U.get(S.page, b.dataset.flip)); }
  if ((b = t.closest('[data-set-str]'))) { e.preventDefault(); const [pp, vv] = b.dataset.setStr.split('|'); return setPath(pp, vv); }
  if ((b = t.closest('[data-set-true]'))) { e.preventDefault(); return setPath(b.dataset.setTrue, true); }
  if ((b = t.closest('[data-senate]'))) { e.preventDefault(); return commit(pg => { const yr = (U.text(pg.title).match(/\d{4}/) || [''])[0]; pg.data.senate = Object.assign({title:`${yr} Australian Senate election`.trim(), scope:'40 of the 76 seats in the Australian Senate', rows:[{party:'alp', before:25, after:29}, {party:'coa', label:'Coalition', before:30, after:27}, {party:'grn', before:11, after:10}, {party:'onp', before:2, after:4}, {party:'ind', label:'Others', before:8, after:6}]}, pg.data.senate || {}, {visible:true}); }); }
  if ((b = t.closest('[data-toggle]'))) { e.preventDefault(); const p = b.dataset.toggle; return setPath(p, U.get(S.page, p) === false ? true : false); }
  if ((b = t.closest('[data-menu]'))) { e.preventDefault(); return rowMenu(b.dataset.menu, b.dataset.path, b); }
  if ((b = t.closest('[data-swap]'))) { e.preventDefault(); return polSearch(b.dataset.swap, b); }
  if ((b = t.closest('[data-tbl]'))) { e.preventDefault(); return tableAct(b.dataset.tbl); }
  if (t.closest('[data-e]')) return;
  if ((b = t.closest('[data-seats]'))) { e.preventDefault(); return seatsEditor(b.dataset.seats, b); }
  if ((b = t.closest('[data-img]'))) { e.preventDefault(); const pc = b.closest('.wpic,[style*="border-bottom"]'); return imagePicker(b.dataset.img, b.dataset.ratio, b.dataset.q, $('img[data-ref]',b)?.dataset.ref, pc ? getComputedStyle(pc).borderBottomColor : ''); }
  if ((b = t.closest('[data-party]')) && b.dataset.party) { e.preventDefault(); return partyPicker(b.dataset.party, b, b.dataset.hexonly ? {headerOnly:true, key:'color'} : {}); }
  if ((b = t.closest('[data-state]'))) { e.preventDefault(); return flagPicker(b.dataset.state, b); }
  if ((b = t.closest('[data-list]')) && !t.closest('select,input,button,label')) { selectItem(b); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-set]')) { const v = t.value; setPath(t.dataset.set, /^\d+$/.test(v) ? +v : v); }
  if (t.matches('[data-set-bool]')) setPath(t.dataset.setBool, t.checked);
});

function addItem(path, tpl) {
  if (tpl === 'artsec') return commit(pg => { (pg.sections = pg.sections || []).push({heading:'New section', body:''}); });
  const make = WS.tplNew[tpl]; if (!make) return;
  const it = make();
  commit(pg => {
    let a = U.get(pg, path); if (!Array.isArray(a)) { a = []; U.set(pg, path, a); }
    if (tpl === 'dpm') { const row = U.get(pg, path.replace(/\.dpms$/, '')); row.dpmStatus = 'normal'; }
    if (tpl === 'pmrow' && a.length) { const last = a[a.length - 1]; it.no = String((U.num(last.no) || a.length) + 1); it.start = last.end || ''; }
    a.push(it);
  });
  toast('Added');
}
function moveItem(arr, from, to) {
  if (from === to) return;
  commit(pg => { if (arr === 'data.candidates') pg.data.autoOrder = false; const a = U.get(pg, arr); if (!a || to < 0 || to >= a.length) return; const [x] = a.splice(from, 1); a.splice(to, 0, x); });
  if (S.sel && S.sel.arr === arr) { S.sel.idx = to; const it = findItem(S.sel); if (it) selectItem(it, true); }
}
function dupItem(arr, i) { commit(pg => { const a = U.get(pg, arr); const c = U.clone(a[i]); if (c && c.id) c.id = 'r' + U.uid(); a.splice(i + 1, 0, c); }); }
function delItem(arr, i) {
  commit(pg => {
    const a = U.get(pg, arr); const [x] = a.splice(i, 1);
    if (arr === 'data.candidates' && pg.data.customRows) {/* custom cells live on the candidate, nothing else to clean */}
    if (/\.dpms$/.test(arr) && !a.length) { const row = U.get(pg, arr.replace(/\.dpms$/, '')); row.dpmStatus = 'vacant'; }
  });
  S.sel = null; hideItemBar(); toast('Deleted — Undo to restore');
}

/* =================== item selection + edit bar =================== */
const bar = () => $('#ws-itembar');
function selectItem(n, quiet) {
  $$('.ws-sel').forEach(x => x.classList.remove('ws-sel'));
  n.classList.add('ws-sel');
  S.sel = {arr:n.dataset.list, idx:+n.dataset.idx};
  const x = n.dataset.axis === 'x', len = U.get(S.page, S.sel.arr).length;
  const b = bar(); b.hidden = false;
  b.innerHTML = `<button type="button" data-ib="prev" aria-label="Move ${x ? 'left' : 'up'}" ${S.sel.idx === 0 ? 'disabled' : ''}>${x ? '←' : '↑'}</button><button type="button" data-ib="next" aria-label="Move ${x ? 'right' : 'down'}" ${S.sel.idx >= len - 1 ? 'disabled' : ''}>${x ? '→' : '↓'}</button><button type="button" data-ib="dup" aria-label="Duplicate" title="Duplicate">⧉</button><button type="button" data-ib="del" aria-label="Delete" title="Delete">🗑</button><button type="button" data-ib="close" aria-label="Done">✓</button>`;
  placeBar(n);
}
function placeBar(n) {
  const b = bar(); if (b.hidden) return;
  if (U.isMobile()) { b.style.left = '50%'; b.style.transform = 'translateX(-50%)'; b.style.top = 'auto'; b.style.bottom = (S.mode === 'edit' ? 70 : 12) + 'px'; return; }
  const r = n.getBoundingClientRect(), bw = b.offsetWidth || 240;
  b.style.transform = 'none'; b.style.bottom = 'auto';
  b.style.left = Math.max(8, Math.min(innerWidth - bw - 8, r.left + r.width / 2 - bw / 2)) + 'px';
  b.style.top = (r.top > 64 ? r.top - 56 : r.bottom + 8) + 'px';
}
function hideItemBar() { const b = bar(); if (b) b.hidden = true; $$('.ws-sel').forEach(x => x.classList.remove('ws-sel')); }
document.addEventListener('scroll', () => { if (S.sel) { const n = findItem(S.sel); if (n) placeBar(n); } }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-ib]'); if (!b || !S.sel) return;
  const {arr, idx} = S.sel, a = b.dataset.ib;
  if (a === 'prev') moveItem(arr, idx, idx - 1);
  else if (a === 'next') moveItem(arr, idx, idx + 1);
  else if (a === 'dup') dupItem(arr, idx);
  else if (a === 'del') delItem(arr, idx);
  else { S.sel = null; hideItemBar(); }
});

/* =================== drag & drop (pointer events; touch waits for a short press) =================== */
let drag = null;
document.addEventListener('pointerdown', e => {
  const h = e.target.closest('.ws-handle'); if (!h || S.mode !== 'edit') return;
  e.preventDefault();
  const item = h._item; const start = {x:e.clientX, y:e.clientY};
  const begin = () => {
    const arr = item.dataset.list, sibs = $$(`#ws-article [data-list="${CSS.escape(arr)}"]`).filter(s => s.dataset.axis === item.dataset.axis && s.offsetParent !== null);
    drag = {item, arr, from:+item.dataset.idx, sibs, axis:item.dataset.axis || 'y', to:+item.dataset.idx, pid:e.pointerId, mark:el('div', {class:'ws-dropmark'})};
    document.body.appendChild(drag.mark); item.classList.add('ws-dragging'); document.body.classList.add('ws-dragmode');
    if (navigator.vibrate && e.pointerType === 'touch') navigator.vibrate(10);
    try { h.setPointerCapture(e.pointerId); } catch (x) {}
  };
  if (e.pointerType === 'touch') {
    const timer = setTimeout(begin, 160);
    const cancel = ev => { if (Math.hypot(ev.clientX - start.x, ev.clientY - start.y) > 10 && !drag) { clearTimeout(timer); off(); } };
    const up = () => { clearTimeout(timer); off(); if (!drag) selectItem(item); };
    const off = () => { document.removeEventListener('pointermove', cancel); document.removeEventListener('pointerup', up); };
    document.addEventListener('pointermove', cancel); document.addEventListener('pointerup', up, {once:true});
  } else begin();
});
document.addEventListener('pointermove', e => {
  if (!drag) return; e.preventDefault();
  const x = e.clientX, y = e.clientY;
  if (y < 60) window.scrollBy(0, -12); else if (y > innerHeight - 60) window.scrollBy(0, 12);
  let best = null, bd = Infinity;
  drag.sibs.forEach((s, i) => {
    const r = s.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const d = drag.axis === 'x' ? Math.hypot(x - cx, (y - cy) * 2) : Math.abs(y - cy) + (x < r.left || x > r.right ? 400 : 0);
    if (d < bd) { bd = d; best = {i:+s.dataset.idx, r, after:drag.axis === 'x' ? x > cx : y > cy}; }
  });
  if (!best) return;
  let to = best.i + (best.after ? 1 : 0); if (to > drag.from) to--;
  drag.to = Math.max(0, Math.min(drag.sibs.length - 1, to));
  const m = drag.mark.style, r = best.r;
  if (drag.axis === 'x') { m.left = (best.after ? r.right : r.left) - 2 + 'px'; m.top = r.top + 'px'; m.width = '4px'; m.height = r.height + 'px'; }
  else { m.left = r.left + 'px'; m.top = (best.after ? r.bottom : r.top) - 2 + 'px'; m.width = r.width + 'px'; m.height = '4px'; }
}, {passive:false});
const endDrag = () => {
  if (!drag) return; const d = drag; drag = null;
  d.mark.remove(); d.item.classList.remove('ws-dragging'); document.body.classList.remove('ws-dragmode');
  if (d.to !== d.from) { S.sel = {arr:d.arr, idx:d.to}; moveItem(d.arr, d.from, d.to); } else selectItem(d.item);
};
document.addEventListener('pointerup', endDrag); document.addEventListener('pointercancel', endDrag);

/* =================== layer: popovers (desktop) / bottom sheets (mobile) / modals =================== */
function closeLayer() { $$('#ws-layer > *').forEach(n => { n.onLayerClose?.(); if (n.classList.contains('ws-sheet')) { n.classList.remove('on'); setTimeout(() => n.remove(), 220); } else n.remove(); }); }
WS.closeLayer = closeLayer;
function sheet(title, body, anchor, o = {}) {
  closeLayer();
  const layer = $('#ws-layer'), mob = U.isMobile() || o.sheet;
  const scrim = el('div', {class:'ws-scrim'}); scrim.addEventListener('click', closeLayer);
  const p = el('div', {class:'ws-pop' + (mob ? ' ws-sheet' + (o.top ? ' ws-sheet-top' : '') : ''), role:'dialog', 'aria-label':title});
  p.innerHTML = `<div class="ws-pop-h"><span>${esc(title)}</span><button type="button" class="ws-x" aria-label="Close">✕</button></div>`;
  const b = el('div', {class:'ws-pop-b'}); typeof body === 'string' ? b.innerHTML = body : b.appendChild(body); p.appendChild(b);
  p.querySelector('.ws-x').addEventListener('click', closeLayer);
  if (mob) { layer.appendChild(scrim); requestAnimationFrame(() => scrim.classList.add('on')); }
  layer.appendChild(p);
  if (mob) requestAnimationFrame(() => p.classList.add('on'));
  else {
    const r = anchor ? anchor.getBoundingClientRect() : {left:innerWidth / 2 - 160, bottom:120, top:100};
    const pw = p.offsetWidth, ph = p.offsetHeight;
    p.style.left = Math.max(8, Math.min(innerWidth - pw - 8, r.left)) + 'px';
    p.style.top = (r.bottom + ph + 8 < innerHeight ? r.bottom + 6 : Math.max(8, r.top - ph - 6)) + 'px';
    setTimeout(() => document.addEventListener('pointerdown', function off(ev) { if (!p.isConnected) return document.removeEventListener('pointerdown', off, true); if (!p.contains(ev.target) && !ev.target.closest('.ws-modal')) { closeLayer(); document.removeEventListener('pointerdown', off, true); } }, true), 0);
  }
  const f = b.querySelector('input:not([type=color]):not([type=checkbox]),select'); if (f && !U.isMobile()) setTimeout(() => f.focus(), 30);
  return b;
}
/* every "change …" / "swap …" picker opens the same way: a centred dialog on a computer, pinned to the top of the
   screen on a phone (so the keyboard never covers the search box or the results) */
function picker(title, body) { return modal(title, body, {top:true}); }
function modal(title, body, o = {}) {
  closeLayer();
  const layer = $('#ws-layer');
  const scrim = el('div', {class:'ws-scrim on'}); if (!o.locked) scrim.addEventListener('click', closeLayer);
  const p = el('div', {class:'ws-modal' + (o.small ? ' sm' : '') + (o.top ? ' ws-modal-top' : ''), role:'dialog', 'aria-modal':'true', 'aria-label':title});
  p.innerHTML = `<div class="ws-pop-h"><span>${esc(title)}</span><button type="button" class="ws-x" aria-label="Close">✕</button></div>`;
  const b = el('div', {class:'ws-pop-b'}); typeof body === 'string' ? b.innerHTML = body : b.appendChild(body); p.appendChild(b);
  p.querySelector('.ws-x').addEventListener('click', closeLayer);
  layer.appendChild(scrim); layer.appendChild(p);
  if (WS.syncVV) { WS.syncVV(); requestAnimationFrame(WS.syncVV); }
  return b;
}
const confirmBox = (title, html, okLabel, danger) => new Promise(res => {
  const b = modal(title, `<div>${html}</div><div class="ws-row" style="justify-content:flex-end;margin-top:14px"><button type="button" class="ws-btn" data-no>Cancel</button><button type="button" class="ws-btn ${danger ? 'ws-danger' : 'ws-primary'}" data-ok>${esc(okLabel)}</button></div>`, {small:true});
  b.querySelector('[data-no]').onclick = () => { closeLayer(); res(false); };
  b.querySelector('[data-ok]').onclick = () => { closeLayer(); res(true); };
  const x = b.parentNode.querySelector('.ws-x'); x.onclick = () => { closeLayer(); res(false); };
});
const promptBox = (title, label, val) => new Promise(res => {
  const b = modal(title, `<label>${esc(label)}<input class="ws-in" data-v value="${esc(val || '')}"></label><div class="ws-row" style="justify-content:flex-end;margin-top:12px"><button type="button" class="ws-btn" data-no>Cancel</button><button type="button" class="ws-btn ws-primary" data-ok>OK</button></div>`, {small:true});
  const i = b.querySelector('[data-v]'); setTimeout(() => { i.focus(); i.select(); }, 30);
  const ok = () => { const v = i.value.trim(); closeLayer(); res(v || null); };
  b.querySelector('[data-ok]').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); };
  b.querySelector('[data-no]').onclick = () => { closeLayer(); res(null); };
});

/* =================== row action menus =================== */
function rowMenu(kind, path, anchor) {
  const {arr, idx} = arrOf(path), a = U.get(S.page, arr) || [], item = a[idx];
  const acts = [];
  acts.push(['@arrowU Move up', () => moveItem(arr, idx, idx - 1), idx === 0], ['@arrowD Move down', () => moveItem(arr, idx, idx + 1), idx >= a.length - 1]);
  if (kind === 'pmblock') return pmBlockMenu(path, anchor);
  if (kind === 'uscand') return WS.usCandMenu(path, anchor);
  if (kind === 'pmcell') return pmCellMenu(path, anchor);
  if (kind === 'pmrow') {
    const rows = a, nm = U.text(item.name), above = idx, below = rows.length - idx - 1;
    acts.push(['Insert row above', () => commit(pg => U.get(pg, arr).splice(idx, 0, WS.tplNew.pmrow()))], ['Insert row below', () => commit(pg => U.get(pg, arr).splice(idx + 1, 0, WS.tplNew.pmrow()))], ['@copy Duplicate row', () => dupItem(arr, idx)]);
    if (S.page.variant !== 'pmonly') acts.push(['@add Add deputy', () => addItem(path + '.dpms', 'dpm')], ['Deputy: Vacant', () => setPath(path + '.dpmStatus', 'vacant')], ['Deputy: Office did not exist', () => setPath(path + '.dpmStatus', 'none')], ['Deputy: Show deputies', () => setPath(path + '.dpmStatus', 'normal'), !item.dpms.length]);
    if (item.durOv) acts.push(['@reset Auto-calculate time in office', () => setPath(path + '.durOv', '')]);
    acts.push(['@swap Swap politician', () => polSearch(path, anchor)]);
    acts.push(['@trash Delete this row', () => delItem(arr, idx)]);
    acts.push([`@trash Delete all rows above this leader (${above})`, () => bulkDelete(arr, idx, 'above'), above === 0, true]);
    acts.push([`@trash Delete all rows below this leader (${below})`, () => bulkDelete(arr, idx, 'below'), below === 0, true]);
  } else if (kind === 'dpm') {
    acts.push(['@swap Swap politician', () => polSearch(path, anchor)], ['@trash Remove deputy', () => delItem(arr, idx)]);
  } else if (kind === 'crow') {
    const K = {row:'Row (label / value)', sub:'Bulleted sub-row', header:'Header', full:'Full-width text'};
    Object.entries(K).filter(([k]) => k !== item.k).forEach(([k, l]) => acts.push(['Make ' + l, () => commit(pg => { const r = U.get(pg, path); r.k = k; delete r.m; if (k === 'header') delete r.value; else if (r.value == null) r.value = ''; })]));
    acts.push(['@reset Auto row borders', () => setPath(path + '.m', undefined), !item.m], [item.party !== undefined ? 'Remove party icon' : 'Add party icon', () => setPath(path + '.party', item.party !== undefined ? undefined : 'alp')], [item.state !== undefined ? 'Remove state flag' : 'Add state flag', () => setPath(path + '.state', item.state !== undefined ? undefined : 'NSW')], ['Insert row below', () => commit(pg => U.get(pg, arr).splice(idx + 1, 0, {k:item.k === 'header' ? 'sub' : item.k, label:'Label', value:'Value'}))], ['@copy Duplicate', () => dupItem(arr, idx)], ['@trash Delete', () => delItem(arr, idx)]);
  } else if (kind === 'trow') {
    acts.push(['Insert row below', () => commit(pg => { const r = U.get(pg, arr); r.splice(idx + 1, 0, r[idx].map(() => ({h:false, text:''}))); })], ['Toggle header row', () => commit(pg => U.get(pg, arr)[idx].forEach(c => c.h = !c.h))], ['@copy Duplicate', () => dupItem(arr, idx)], ['@trash Delete row', () => delItem(arr, idx)]);
  } else {
    if (kind === 'row' && item && typeof item === 'object' && 'label' in item) acts.push([item.party !== undefined ? 'Remove party icon' : 'Add party icon', () => setPath(path + '.party', item.party !== undefined ? undefined : 'alp')], [item.state !== undefined ? 'Remove state flag' : 'Add state flag', () => setPath(path + '.state', item.state !== undefined ? undefined : 'NSW')]);
    if (kind === 'section') acts.push([item && item.header == null ? 'Add section header' : 'Remove section header', () => setPath(path + '.header', item && item.header == null ? 'Section' : null)]);
    if (kind === 'office') acts.push([item.state !== undefined ? 'Remove state flag' : 'Add state flag', () => setPath(path + '.state', item.state !== undefined ? undefined : 'NSW')], ['Header colour…', () => partyPicker(path, anchor, {headerOnly:true})]);
    acts.push(['@copy Duplicate', () => dupItem(arr, idx)], ['@trash Delete', () => delItem(arr, idx)]);
  }
  const ul = el('ul', {class:'ws-list'});
  acts.forEach(([label, fn, dis, danger]) => { let ic = '', txt = String(label), hint = ''; const m = /^@(\w+) /.exec(txt); if (m) { ic = WS.icon ? WS.icon(m[1]) : ''; txt = txt.slice(m[0].length); } const nl = txt.indexOf('\n'); if (nl >= 0) { hint = txt.slice(nl + 1); txt = txt.slice(0, nl); } const li = el('li', {tabindex:'0', role:'button', class:'ws-mi' + (ic ? ' ws-mi-ic' : '') + (danger ? ' ws-mi-danger' : '')}, `${ic || (acts.some(a => /^@\w+ /.test(String(a[0]))) ? '<span class="ws-i ws-i-sp"></span>' : '')}<span class="ws-mi-t">${esc(txt)}${hint ? `<small>${esc(hint)}</small>` : ''}</span>`); if (dis) { li.setAttribute('aria-disabled', 'true'); li.style.pointerEvents = 'none'; } li.onclick = () => { closeLayer(); fn(); }; ul.appendChild(li); });
  sheet(kind === 'pmrow' ? U.text(item.name) || 'Row' : 'Actions', ul, anchor);
}
async function bulkDelete(arr, idx, dir) {
  const rows = U.get(S.page, arr), me = rows[idx], range = dir === 'above' ? rows.slice(0, idx) : rows.slice(idx + 1);
  if (!range.length) return;
  const nm = U.text(me.name), first = U.text(range[0].name), last = U.text(range[range.length - 1].name);
  const ok1 = await confirmBox('Delete rows', `<p>Delete <b>${range.length}</b> row${range.length === 1 ? '' : 's'} ${dir} <b>${esc(nm)}</b> (${esc(first)} to ${esc(last)})?</p>`, 'Continue', false);
  if (!ok1) return;
  const ok2 = await confirmBox('Confirm deletion', `<p>This removes ${range.length} leader row${range.length === 1 ? '' : 's'} from the list. You can still Undo in this session.</p>`, `Delete ${range.length} row${range.length === 1 ? '' : 's'}`, true);
  if (!ok2) return;
  commit(pg => { const r = U.get(pg, arr); if (dir === 'above') r.splice(0, idx); else r.splice(idx + 1); });
  toast(`Deleted ${range.length} rows — Undo to restore`);
}
function tableAct(a) {
  commit(pg => { const rows = pg.data.rows; const n = Math.max(1, ...rows.map(r => r.length));
    if (a === 'addrow') rows.push(Array.from({length:n}, () => ({h:false, text:''})));
    if (a === 'addcol') rows.forEach((r, i) => r.push({h:i === 0 && r.every(c => c.h), text:i === 0 && r.every(c => c.h) ? 'Column ' + (n + 1) : ''}));
    if (a === 'delcol' && n > 1) rows.forEach(r => r.pop());
  });
}

/* =================== PM list: leader blocks and merged cells =================== */
let snapLines = true, pmObserver;
const pmCellData = cell => S.page.data.lines[+cell.parentElement.dataset.line].cellLayout?.[cell.dataset.part];
const clampLine = (y,lo,hi) => Math.max(lo, Math.min(hi,y));
function setupPMEdges() {
  pmObserver?.disconnect();
  const table = $('.ws-pmt');
  if (!table) return;
  const snap = $('[data-pm-snap]');
  if (snap) snap.checked = snapLines;
  const cells = $$('[data-part]',table);
  const columns = new Map();
  for (const cell of cells) {
    const key = cell.dataset.part;
    if (!columns.has(key)) columns.set(key,[]);
    columns.get(key).push(cell);
  }
  // Several terms by one president share merged president / party / VP cells. The table gives all the
  // extra height of those merged cells to the last row, so share the group's height out equally instead.
  const equaliseTerms = () => {
    const rows = [...table.rows];
    rows.forEach(r => { r.style.height = ''; });
    // Nested merged cells (a vice president serving two terms inside a four-term president) need
    // another pass once the outer group is levelled, so repeat until nothing is uneven.
    for (let pass = 0; pass < 5; pass++) {
      let changed = false;
      for (let i = 0; i < rows.length;) {
        const n = Math.min(rows.length - i, Math.max(1, ...[...rows[i].cells].map(c => c.rowSpan || 1)));
        if (n > 1) {
          const group = rows.slice(i, i + n), hs = group.map(r => r.getBoundingClientRect().height);
          if (Math.max(...hs) - Math.min(...hs) > 1) {
            const each = pass ? Math.max(...hs) : hs.reduce((a, b) => a + b, 0) / n;  // first the average, then settle on the tallest
            group.forEach(r => { r.style.height = each + 'px'; });
            changed = true;
          }
        }
        i += n;
      }
      if (!changed) break;
    }
  };
  const layout = () => {
    equaliseTerms();
    // Measure before writing. No added line or border changes table geometry.
    for (const cell of cells) {
      const box = cell.getBoundingClientRect();
      const main = cell.firstElementChild.getBoundingClientRect();
      cell._height = box.height;
      cell._pres = table.classList.contains('ws-prest');
      cell._portrait = cell.matches('.pm-pic');
      cell._min = Math.min(box.height,cell._portrait ? 44 : Math.max(12,main.height+4));
      cell._natural = cell.firstElementChild.offsetHeight;
      cell._top = 0;
      cell._bottom = box.height;
    }
    for (const column of columns.values()) column.forEach((cell,i) => {
      const next = column[i+1];
      // Do not move a single-column edge through a multi-column vacancy badge.
      cell._next = next && next.parentElement.rowIndex === cell.parentElement.rowIndex + cell.rowSpan
        && next.colSpan === cell.colSpan ? next : null;
      const data = pmCellData(cell);
      const room = cell._height - (cell._top + cell._min);
      const min = -Math.max(0,room);
      if (cell._next) {
        const shift = clampLine(Number(data?.bottom) || 0,min,Math.max(0,next._height-next._min));
        cell._bottom += shift;
        next._top = shift;
      }
      const sections = data?.sections || [];
      const gap = Math.min(26,Math.max(0,(cell._bottom-cell._top-cell._min)/Math.max(1,sections.length)));
      const cuts = [];
      for (let j=0; j<sections.length; j++) {
        const lo = j ? cuts[j-1]+gap : cell._top+cell._min;
        cuts.push(clampLine(sections[j].y,lo,cell._bottom-(sections.length-j)*gap));
      }
      cell._cuts = [cell._top,...cuts,cell._bottom];
    });
    for (const cell of cells) cell.classList.remove('pm-nobt','pm-nob');
    for (const column of columns.values()) column.forEach(cell => {
      const off = !!pmCellData(cell)?.noBottom && !!cell._next;
      cell.classList.toggle('pm-nob', off);
      if (off) cell._next.classList.add('pm-nobt');
    });
    for (const cell of cells) paintPMCell(cell);
    const h1 = table.rows[0]?.offsetHeight; if (h1) table.style.setProperty('--pm-h1', h1 + 'px');
    applyPMSel();
  };
  layout();
  pmObserver = new ResizeObserver(layout);
  pmObserver.observe(table);
}
function paintPMCell(cell) {
  const cuts = cell._cuts, h = cell._height;
  const main = cell.firstElementChild;
  main.style.top = ((cuts[0]+cuts[1]-h)/2)+'px';
  if (cell._portrait && cell._natural) {
    main.style.transform = 'scale(' + Math.min(1,Math.max(.1,(cuts[1]-cuts[0]-4)/cell._natural)) + ')';
  }
  const sections = $$('.pm-section',cell);
  sections.forEach((section,i) => {
    section.style.top = (cuts[i+1]-(cell._pres ? 0 : .5))+'px';
    section.style.height = (cuts[i+2]-cuts[i+1])+'px';
  });
  const count = sections.length + (cell._next ? 1 : 0);
  const shift = cell._bottom-h;
  let patch = $('.pm-patch',cell);
  if (cell._pres) {
    // The absolutely positioned fill starts inside the right and bottom borders.
    // Both neighbours use the same cut during a drag and after restoring a layout.
    cell.classList.toggle('pm-shifted', !!shift);
    if (cell.matches('.pm-bar,.pm-no')) {
      cell.style.setProperty('--pm-start', cuts[0]+'px');
      cell.style.setProperty('--pm-end', (-shift - (cell.classList.contains('pm-nob') ? 1 : 0))+'px');
    }
  } else if (shift) {
    if (!patch) { patch = el('span',{class:'pm-patch'}); cell.appendChild(patch); }
    const fill = shift>0 ? cell : cell._next;
    patch.style.background = fill.style.backgroundColor || (fill.tagName === 'TH' ? 'var(--pm-head)' : 'var(--pm-surf)');
    patch.style.top = (Math.min(h,cell._bottom)-1.5)+'px';
    patch.style.height = (Math.abs(shift)+2)+'px';
  } else patch?.remove();
  const edges = $$('.pm-edge',cell);
  for (let j=0; j<count; j++) {
    const edge = edges[j] || el('span',{class:'pm-edge','data-edge':j,title:'Drag to move line'});
    if (!edges[j]) cell.appendChild(edge);
    edge.style.top = (cuts[j+1]-1)+'px';
    edge.classList.toggle('pm-moved',(j<sections.length || !!shift) && !(j === sections.length && cell.classList.contains('pm-nob')));
    edge.classList.toggle('pm-off',j === sections.length && cell.classList.contains('pm-nob'));
  }
  edges.slice(count).forEach(edge=>edge.remove());
}
function addLineMode(enabled) {
  const btn = $('[data-pm-add-line]');
  if (!btn) return;
  btn.setAttribute('aria-pressed', String(enabled));
  $('.ws-pmt').classList.toggle('pm-placing',enabled);
  $('[data-pm-hint]').textContent = enabled
    ? 'Click where you want to split a cell. Type in the new section. Esc cancels.'
    : 'Drag a cell’s bottom edge to move it. Hold Alt for free placement.';
}
document.addEventListener('change', e => {
  if (e.target.matches('[data-pm-snap]')) snapLines = e.target.checked;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && $('.pm-placing')) addLineMode(false);
});
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-pm-add-line]');
  if (btn) addLineMode(btn.getAttribute('aria-pressed') !== 'true');
  if (S.mode === 'edit' && e.target.closest('.pm-edge,.pm-placing [data-pm-col]')) e.stopPropagation();
},true);

/* ---- keep popups inside the visible screen, including when the on-screen keyboard is open ---- */
if (window.visualViewport) {
  const syncVV = () => {
    const v = visualViewport, r = document.documentElement.style;
    r.setProperty('--vvh', v.height + 'px'); r.setProperty('--vvt', v.offsetTop + 'px');
    r.setProperty('--kb', Math.max(0, innerHeight - v.height - v.offsetTop) + 'px');
  };
  visualViewport.addEventListener('resize', syncVV); visualViewport.addEventListener('scroll', syncVV); syncVV();
  WS.syncVV = syncVV; window.addEventListener('pageshow', syncVV); window.addEventListener('orientationchange', () => setTimeout(syncVV, 300));
}
document.addEventListener('focusin', e => {
  if (!e.target.closest('#ws-layer') || !e.target.matches('input,textarea,select,[contenteditable=true]')) return;
  setTimeout(() => { try { e.target.scrollIntoView({block:'center', behavior:'smooth'}); } catch (x) {} }, 320);
});

/* ---- selected cell: controls appear only on the cell you are working in ---- */
let pmSel = null;
const selKey = c => c.parentElement.dataset.line + '|' + c.dataset.part;
function applyPMSel() {
  $$('.ws-pmt .pm-sel').forEach(n => n.classList.remove('pm-sel'));
  if (!pmSel) return;
  const c = $$('.ws-pmt [data-part]').find(n => selKey(n) === pmSel);
  if (c) c.classList.add('pm-sel'); else pmSel = null;
}
document.addEventListener('pointerdown', e => {
  if (S.mode !== 'edit' || e.target.closest('#ws-layer,.ws-pop,.ws-modal')) return;
  const c = e.target.closest('.ws-pmt [data-part]');
  const k = c ? selKey(c) : null;
  if (k !== pmSel) { pmSel = k; applyPMSel(); }
}, true);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pmSel && !$('.pm-placing') && !$('#ws-layer > *')) { pmSel = null; applyPMSel(); } });

/* ---- layout resets (borders and extra sections only; merged cells and text are never touched) ---- */
const PM_COLS = [['Number', ['no']], ['Portrait', ['pic']], ['Name', ['name']], ['Dates', ['start', 'end', 'dur']], ['Party', ['pbar', 'party']], ['Election', ['election']], ['Seats', ['seats']], ['Ministry', ['ministry']], ['Deputy portrait', ['dpic']], ['Deputy', ['dname']], ['Deputy party', ['dbar', 'dparty']], ['Monarch', ['monarch']], ['References', ['ref']]];
async function resetPMLayout(label, keys) {
  const lines = S.page.data.lines || [];
  const n = lines.reduce((a, l) => a + Object.keys(l.cellLayout || {}).filter(k => !keys || keys.includes(k)).length, 0);
  if (!n) return toast('No custom borders to reset' + (label ? ' in ' + label : ''));
  const ok = await confirmBox(keys ? `Reset ${label} layout?` : 'Reset entire layout?', keys ? `Moves ${n} border${n > 1 ? 's' : ''} in the <b>${esc(label)}</b> column back to the natural row edges and removes extra sections you added there. Text elsewhere and merged cells are kept.` : `Moves every custom border (${n}) back to the natural row edges and removes the extra sections you added. Your text and merged cells are kept. You can undo this.`, 'Reset layout', true);
  if (!ok) return;
  commit(pg => pg.data.lines.forEach(l => {
    if (!l.cellLayout) return;
    Object.keys(l.cellLayout).forEach(k => { if (!keys || keys.includes(k)) delete l.cellLayout[k]; });
    if (!Object.keys(l.cellLayout).length) delete l.cellLayout;
  }));
  toast('Layout reset — Undo to restore');
}
function setFull(on) {
  document.body.classList.toggle('ws-full', on);
  let bar = $('#ws-fullbar');
  if (on && !bar) {
    bar = el('div', {id:'ws-fullbar'}, '<button type="button" data-full-undo aria-label="Undo">↶</button><button type="button" data-full-redo aria-label="Redo">↷</button><button type="button" data-full-exit>✕ Exit full screen</button>');
    document.body.appendChild(bar);
  }
  if (!on) bar?.remove();
  if (on && S.mode !== 'edit') setMode('edit');
  try { on ? document.documentElement.requestFullscreen?.().then(() => { S.fullViaApi = true; }).catch(() => {}) : document.fullscreenElement && document.exitFullscreen?.(); } catch (e) {}
  if (on) renderAll(); else setupPMEdges();
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('ws-full') && S.fullViaApi) setFull(false); });
document.addEventListener('click', e => {
  let b;
  if ((b = e.target.closest('[data-pm-reset]'))) {
    if (b.dataset.pmReset === 'all') return resetPMLayout('', null);
    return menuSheet('Reset column layout', PM_COLS.map(([label, keys]) => [label, () => resetPMLayout(label, keys)]), b);
  }
  if ((b = e.target.closest('[data-ib-coll]'))) { const c = b.closest('.ib-coll'); const open = !c.classList.contains('open'); c.classList.toggle('open', open); b.textContent = open ? 'hide' : 'show'; return; }
  if ((b = e.target.closest('[data-oh-toggle]'))) { const t = b.closest('table'); const open = !t.classList.contains('ib-pv-open'); t.classList.toggle('ib-pv-open', open); t.querySelectorAll('[data-oh-toggle]').forEach(x => { x.textContent = open ? 'hide' : 'show'; }); return; }
  if ((b = e.target.closest('[data-oh-prev]'))) { setPath('data.offices.' + b.dataset.ohPrev + '.prev', b.checked || undefined); return; }
  if (e.target.closest('[data-pm-full]')) { S.fullViaApi = false; return setFull(true); }
  if (e.target.closest('[data-full-exit]')) return setFull(false);
  if (e.target.closest('[data-full-undo]')) return $('#ws-undo').click();
  if (e.target.closest('[data-full-redo]')) return $('#ws-redo').click();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.body.classList.contains('ws-full') && !$('#ws-layer > *') && !$('.pm-placing')) setFull(false); });

/* Touch and pen: a cell border only moves after a deliberate press-and-hold (so scrolling or swiping across
   a border just scrolls the page). Mouse keeps the immediate drag. */
let pmHold = null;
function pmHoldGate(e) {
  const edge = e.target.closest('.pm-edge');
  pmHoldOff();
  const sx = e.clientX, sy = e.clientY, id = e.pointerId;
  const h = pmHold = {edge, e};
  edge.classList.add('pm-arming');
  const move = ev => { if (ev.pointerId === id && Math.hypot(ev.clientX-sx, ev.clientY-sy) > 6) pmHoldOff(); };
  const up = ev => {
    if (ev.pointerId !== id) return;
    pmHoldOff();
    if (!pmHintShown) { pmHintShown = true; toast('Press and hold a border, then drag, to move it.'); }
  };
  const menu = ev => ev.preventDefault();
  h.off = () => {
    clearTimeout(h.timer);
    edge.classList.remove('pm-arming');
    document.removeEventListener('pointermove', move, true);
    document.removeEventListener('pointerup', up, true);
    document.removeEventListener('pointercancel', h.off, true);
    document.removeEventListener('contextmenu', menu, true);
    window.removeEventListener('scroll', h.off, true);
  };
  h.timer = setTimeout(() => {
    h.off(); pmHold = null;
    if (!edge.isConnected || S.mode !== 'edit') return;
    try { navigator.vibrate && navigator.vibrate(12); } catch (_) {}
    // From here the finger is committed to the border: block page scrolling until the touch ends.
    const lock = ev => ev.preventDefault();
    const unlock = () => { document.removeEventListener('touchmove', lock, {capture:true}); document.removeEventListener('touchend', unlock, true); document.removeEventListener('touchcancel', unlock, true); };
    document.addEventListener('touchmove', lock, {capture:true, passive:false});
    document.addEventListener('touchend', unlock, true);
    document.addEventListener('touchcancel', unlock, true);
    startPMDrag(e, true);
  }, 380);
  document.addEventListener('pointermove', move, true);
  document.addEventListener('pointerup', up, true);
  document.addEventListener('pointercancel', h.off, true);
  document.addEventListener('contextmenu', menu, true);
  window.addEventListener('scroll', h.off, true);
}
function pmHoldOff() { if (pmHold) { pmHold.off(); pmHold = null; } }
let pmHintShown = false;

function startPMDrag(e, armed) {
  if (S.mode !== 'edit' || e.button !== 0) return;
  const cell = e.target.closest('.ws-pmt [data-pm-col]');
  if (!cell) return;
  const table = cell.closest('table'), adding = table.classList.contains('pm-placing');
  if (!adding && !e.target.closest('.pm-edge')) return;
  if (!adding && !armed && e.pointerType && e.pointerType !== 'mouse') return pmHoldGate(e);
  if (!armed) e.preventDefault();
  e.stopPropagation();
  const active = document.activeElement.closest('[data-e]');
  if (active && editStart) { commitField(active,false); active.blur(); }
  const first = +cell.parentElement.dataset.line, key = cell.dataset.part;
  if (adding && (key === 'pbar' || key === 'dbar')) return toast('Choose a text cell beside the colour strip.');
  const box = cell.getBoundingClientRect(), cuts = cell._cuts.slice();
  const start = e.clientY-box.top;
  const j = adding ? cuts.slice(1).findIndex(y => y >= start) : +e.target.closest('.pm-edge').dataset.edge;
  if (j < 0) return;
  const external = !adding && j === cuts.length-2;
  const next = external && cell._next;
  const preview = top => {
    if (adding) return;
    cell._cuts[j+1] = top;
    if (external) {
      cell._bottom = top;
      next._cuts[0] = top - cell._height;
      paintPMCell(next);
    }
    paintPMCell(cell);
  };
  const lo = cuts[j]+(j === 0 ? cell._min : 26);
  // Stop at the next section or its native cell limit, whichever comes first.
  // This keeps the same offset valid after a reload or a second adjacent drag.
  const hi = external
    ? cell._height + Math.min(next._height, next._cuts[1]) - next._min
    : cuts[j+(adding?1:2)]-26;
  if (hi < lo && adding) return toast('There is no space here without moving another border. Try a taller cell.');
  const candidates = [];
  for (const other of $$('[data-part]',table)) {
    if (other.dataset.part === key) continue;
    const r = other.getBoundingClientRect();
    if (r.right < box.left-220 || r.left > box.right+220) continue;
    for (const cut of other._cuts.slice(1)) {
      const y = r.top + cut - box.top;
      if (y >= lo && y <= hi) candidates.push(y);
    }
  }
  const guide = el('div',{class:'pm-guide'});
  document.body.appendChild(guide);
  const update = ev => {
    const raw = ev.clientY-box.top + (adding ? 0 : cuts[j+1]-start);
    const y = hi < lo ? cuts[j+1] : clampLine(raw,lo,hi);
    const nearest = candidates.reduce((best,c) => Math.abs(c-y)<Math.abs(best-y)?c:best,Infinity);
    const snapped = snapLines && !ev.altKey && Math.abs(nearest-y)<=8;
    const top = snapped ? nearest : y;
    guide.classList.toggle('snapped',snapped);
    Object.assign(guide.style,{top:box.top+top+'px',left:box.left+'px',width:box.width+'px'});
    return top;
  };
  const stop = () => {
    guide.remove();
    preview(cuts[j+1]);
    document.removeEventListener('pointermove',move,true);
    document.removeEventListener('pointerup',finish,true);
    document.removeEventListener('pointercancel',stop,true);
    document.removeEventListener('keydown',cancel,true);
    window.removeEventListener('scroll',stop,true);
    window.removeEventListener('blur',stop);
  };
  const move = ev => { if (ev.pointerId === e.pointerId) preview(update(ev)); };
  const cancel = ev => { if (ev.key === 'Escape') stop(); };
  const finish = ev => {
    if (ev.pointerId !== e.pointerId) return;
    const top = update(ev);
    stop();
    if (!table.isConnected || S.mode !== 'edit') return;
    if (!adding && Math.abs(ev.clientY-e.clientY)<2) {
      const acts = [['@add Add line', () => addLineMode(true)]];
      const edit = fn => commit(pg => { const lay = pg.data.lines[first].cellLayout ||= {}; fn(lay[key] ||= {sections:[]}); });
      if (!external) acts.push(['Remove line and its text', () => commit(pg => {
        pg.data.lines[first].cellLayout[key].sections.splice(j,1);
      })]);
      else {
        const hidden = !!pmCellData(cell)?.noBottom;
        acts.push([hidden ? 'Restore this border' : 'Remove this border', () => edit(d => { d.noBottom = !hidden; })]);
        acts.push(['@reset Reset border position', () => edit(d => { delete d.bottom; }), !pmCellData(cell)?.bottom]);
      }
      acts.push(['@reset Reset this column’s layout', () => resetPMLayout((PM_COLS.find(c => c[1].includes(key)) || [key])[0], (PM_COLS.find(c => c[1].includes(key)) || [0, [key]])[1])]);
      menuSheet('Cell divider',acts,e.target.closest('.pm-edge'));
      return;
    }
    if (!adding && Math.abs(top-cuts[j+1])<.5) return;
    commit(pg => {
      const layout = pg.data.lines[first].cellLayout ||= {};
      const data = layout[key] ||= {sections:[]};
      if (adding) {
        data.sections.splice(j,0,{y:top,text:''});
        S.focusPath = `data.lines.${first}.cellLayout.${key}.sections.${j}.text`;
      } else if (external) data.bottom = top-cell._height;
      else data.sections[j].y = top;
    }, {noRender:!adding});
    preview(top);
  };
  update(e);
  document.addEventListener('pointermove',move,true);
  document.addEventListener('pointerup',finish,true);
  document.addEventListener('pointercancel',stop,true);
  document.addEventListener('keydown',cancel,true);
  window.addEventListener('scroll',stop,true);
  window.addEventListener('blur',stop);
}
document.addEventListener('pointerdown',startPMDrag,true);

const blocksOf = lines => { const out = []; lines.forEach((l, i) => { if (!i || lines[i - 1].pmk !== l.pmk) out.push({s:i, e:i, pmk:l.pmk}); else out[out.length - 1].e = i; }); return out; };
const COLF = {party:['party'], election:['election'], seats:['seats'], ministry:['ministry'], dep:['dep', 'depParty', 'depStatus'], monarch:['monarch', 'monOv', 'monImg']};
function pmBlockMenu(path, anchor) {
  const P = WS.pmTools.PREFIX, i = +path.split('.').pop(), L = U.get(S.page, P), B = blocksOf(L), bi = B.findIndex(b => b.s === i), blk = B[bi];
  const nm = U.text(L[i].pm.name), above = B.slice(0, bi), below = B.slice(bi + 1);
  const moveBlock = dir => commit(pg => { const l = U.get(pg, P), bb = blocksOf(l), x = bb[bi], y = bb[bi + dir]; if (!y) return; const seg = l.splice(x.s, x.e - x.s + 1); const at = dir < 0 ? y.s : y.s - seg.length + (y.e - y.s + 1); l.splice(at, 0, ...seg); });
  const cloneLast = mod => commit(pg => { const l = U.get(pg, P), c = U.clone(l[blk.e]); delete c.brk; mod(c); l.splice(blk.e + 1, 0, c); });
  const acts = [
    ['@arrowU Move leader up', () => moveBlock(-1), bi === 0], ['@arrowD Move leader down', () => moveBlock(1), bi === B.length - 1],
    ['Insert leader above', () => commit(pg => U.get(pg, P).splice(blk.s, 0, WS.pmTools.newLine()))],
    ['Insert leader below', () => commit(pg => U.get(pg, P).splice(blk.e + 1, 0, WS.pmTools.newLine()))],
    ['@copy Duplicate leader', () => commit(pg => { const l = U.get(pg, P), k = 'pm' + U.uid(); l.splice(blk.e + 1, 0, ...U.clone(l.slice(blk.s, blk.e + 1)).map(x => (x.pmk = k, x))); })],
    ['@add Add election row', () => cloneLast(c => { c.election = ''; c.ministry = ''; c.seats = null; })],
    ['@add Add deputy row (deputy changes mid-term)', () => cloneLast(c => Object.assign(c, WS.pmTools.newDep()))],
    ['@swap Swap politician', () => polSearch(`${P}.${i}.pm`, anchor)]
  ];
  if (L[i].durOv) acts.push(['@reset Auto time in office', () => setPath(`${P}.${i}.durOv`, '')]);
  acts.push(['@trash Delete this leader', () => { commit(pg => U.get(pg, P).splice(blk.s, blk.e - blk.s + 1)); toast('Deleted — Undo to restore'); }, B.length < 2]);
  acts.push([`@trash Delete all rows above this leader (${above.length})`, () => bulkBlocks(blk, above, 'above', nm), !above.length, true]);
  acts.push([`@trash Delete all rows below this leader (${below.length})`, () => bulkBlocks(blk, below, 'below', nm), !below.length, true]);
  menuSheet(nm, acts, anchor);
}
async function bulkBlocks(blk, range, dir, nm) {
  const P = WS.pmTools.PREFIX, L = U.get(S.page, P), names = range.map(b => U.text(L[b.s].pm.name));
  const ok1 = await confirmBox('Delete rows', `<p>Delete <b>${range.length}</b> row${range.length === 1 ? '' : 's'} ${dir} <b>${esc(nm)}</b> (${esc(names[0])} to ${esc(names[names.length - 1])})?</p>`, 'Continue', false); if (!ok1) return;
  const ok2 = await confirmBox('Confirm deletion', `<p>This removes ${range.length} leader${range.length === 1 ? '' : 's'} from the list. You can still Undo in this session.</p>`, `Delete ${range.length} row${range.length === 1 ? '' : 's'}`, true); if (!ok2) return;
  commit(pg => { const l = U.get(pg, P); if (dir === 'above') l.splice(0, blk.s); else l.splice(blk.e + 1); });
  toast(`Deleted ${range.length} rows — Undo to restore`);
}
function pmCellMenu(spec, anchor) {
  const [path, col, nStr] = spec.split('|'), n = +nStr, P = WS.pmTools.PREFIX, i = +path.split('.').pop(), F = COLF[col] || [col];
  const L = U.get(S.page, P), last = i + n - 1;
  const acts = [];
  if (anchor.closest('.ws-pmt')) acts.push(['@add Add line in this cell', () => {
    addLineMode(true);
    toast('Click or tap where the new line should go. Esc cancels.');
  }]);
  if (n > 1) acts.push(['Split into separate rows', () => commit(pg => { for (let k = i + 1; k <= last; k++) { const l = U.get(pg, `${P}.${k}`); l.brk = Object.assign({}, l.brk, {[col]:true}); } })]);
  if (i > 0) acts.push(['Merge with the cell above', () => commit(pg => { const l = U.get(pg, P); for (let k = i; k <= last; k++) { F.forEach(f => { l[k][f] = U.clone(l[i - 1][f]); }); if (l[k].brk) delete l[k].brk[col]; } })]);
  if (col === 'dep') {
    acts.push(['@add Add deputy row below', () => commit(pg => { const l = U.get(pg, P), c = U.clone(l[last]); delete c.brk; Object.assign(c, WS.pmTools.newDep()); l.splice(last + 1, 0, c); })]);
    if (L[i].depStatus === 'normal') acts.push(['@swap Swap deputy', () => polSearch(`${P}.${i}.dep`, anchor)]);
    acts.push(['Deputy: Vacant', () => commit(pg => { for (let k = i; k <= last; k++) U.set(pg, `${P}.${k}.depStatus`, 'vacant'); })], ['Deputy: Office did not exist', () => commit(pg => { for (let k = i; k <= last; k++) U.set(pg, `${P}.${k}.depStatus`, 'none'); })]);
    if (L[i].depStatus !== 'normal') acts.push(['Deputy: add a deputy here', () => commit(pg => { for (let k = i; k <= last; k++) Object.assign(U.get(pg, `${P}.${k}`), WS.pmTools.newDep()); })]);
  }
  if (col === 'seats') acts.push(['Edit seats…', () => seatsEditor(`${P}.${i}.seats`, anchor)], ['Remove seats', () => setPath(`${P}.${i}.seats`, null)]);
  if (col === 'monarch' && L[i].monImg != null) acts.push(['Restore monarch portrait', () => setPath(`${P}.${i}.monImg`,null)]);
  if (col === 'monarch' && L[i].monOv) acts.push(['@reset Auto monarch', () => setPath(`${P}.${i}.monOv`, '')]);
  if (col === 'party' && S.page.type === 'pmlist' && WS.curCountry === 'US') {
    const cur = (L[i].party && L[i].party.allies) || [], c0 = ctx();
    acts.push(['@add Add allied party…', () => allyPicker(P, i, last, anchor)]);
    cur.forEach(k => acts.push(['@close Remove ally: ' + (c0.pname(k) || k), () => commit(pg => { for (let q = i; q <= last; q++) { const pa = U.get(pg, `${P}.${q}.party`); if (pa && pa.allies) pa.allies = pa.allies.filter(x => x !== k); } })]));
    if (cur.length > 1) acts.push(['Clear all allies', () => commit(pg => { for (let q = i; q <= last; q++) { const pa = U.get(pg, `${P}.${q}.party`); if (pa) pa.allies = []; } })]);
  }
  acts.push(['Insert table row below', () => commit(pg => { const l = U.get(pg, P), c = U.clone(l[last]); delete c.brk; l.splice(last + 1, 0, c); })]);
  const blkLines = L.filter(x => x.pmk === L[i].pmk).length;
  acts.push([`@trash Delete ${n > 1 ? 'these ' + n + ' table rows' : 'this table row'}`, () => commit(pg => U.get(pg, P).splice(i, n)), n >= blkLines && L.length - n < 1]);
  menuSheet({party:'Party', election:'Election', seats:'Seats', ministry:'Ministry', dep:'Deputy', monarch:'Monarch'}[col] || 'Cell', acts, anchor);
}
function allyPicker(P, i, last, anchor) {
  const c = ctx(), parties = WS.parties.all(S.profile), main = (U.get(S.page, `${P}.${i}.party`) || {}).party;
  const keys = Object.keys(parties).filter(k => k !== main && !['ind', 'oth'].includes(k));
  const wrap = el('div');
  wrap.innerHTML = '<input class="ws-in" data-q placeholder="Search parties…" aria-label="Search parties"><ul class="ws-list" data-plist></ul>';
  const list = wrap.querySelector('[data-plist]'), q = wrap.querySelector('[data-q]');
  const draw = () => { const s = q.value.trim().toLowerCase(); list.innerHTML = keys.filter(k => !s || (parties[k].name + ' ' + (parties[k].full || '') + ' ' + (parties[k].short || '')).toLowerCase().includes(s)).map(k => `<li tabindex="0" data-k="${esc(k)}"><span class="sw" style="background:${esc(c.pcol(k))}"></span> ${esc(parties[k].name)}</li>`).join('') || '<li><i>No match</i></li>'; };
  draw(); q.addEventListener('input', draw);
  list.addEventListener('click', e => { const li = e.target.closest('[data-k]'); if (!li) return; const k = li.dataset.k;
    commit(pg => { for (let n = i; n <= last; n++) { const pa = U.get(pg, `${P}.${n}.party`); if (!pa) continue; pa.allies = (pa.allies || []).filter(x => x !== k).concat(k); } }); closeLayer(); });
  picker('Allied party', wrap);
}
function menuSheet(title, acts, anchor) {
  const ul = el('ul', {class:'ws-list'});
  acts.forEach(([label, fn, dis, danger]) => { let ic = '', txt = String(label), hint = ''; const m = /^@(\w+) /.exec(txt); if (m) { ic = WS.icon ? WS.icon(m[1]) : ''; txt = txt.slice(m[0].length); } const nl = txt.indexOf('\n'); if (nl >= 0) { hint = txt.slice(nl + 1); txt = txt.slice(0, nl); } const li = el('li', {tabindex:'0', role:'button', class:'ws-mi' + (ic ? ' ws-mi-ic' : '') + (danger ? ' ws-mi-danger' : '')}, `${ic || (acts.some(a => /^@\w+ /.test(String(a[0]))) ? '<span class="ws-i ws-i-sp"></span>' : '')}<span class="ws-mi-t">${esc(txt)}${hint ? `<small>${esc(hint)}</small>` : ''}</span>`); if (dis) { li.setAttribute('aria-disabled', 'true'); li.style.pointerEvents = 'none'; } li.onclick = () => { closeLayer(); fn(); }; ul.appendChild(li); });
  sheet(title, ul, anchor);
}
function seatsEditor(path, anchor) {
  const cur = U.clone(U.get(S.page, path)) || {parts:[{party:'alp', n:76}], other:74, chg:'', lab:'Majority'};
  const parties = WS.parties.all(S.profile);
  const w = el('div');
  cur.support ||= [];
  const allParts = () => [...cur.parts,...cur.support];
  const row = (p,k,support) => `<div class="ws-row">
    <select class="ws-in" style="flex:1;min-width:0" data-pk="${k}" aria-label="Party">${Object.entries(parties).map(([key,x]) => `<option value="${esc(key)}"${key === p.party ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</select>
    <input class="ws-in" type="number" min="0" style="width:70px" data-pn="${k}" aria-label="Party seats" value="${esc(p.n)}">
    <button type="button" class="ws-btn" data-px="${k}" aria-label="Remove party">✕</button>
    ${support ? `<label class="ws-note"><input type="checkbox" data-partial="${k}"${p.partial ? ' checked' : ''}> Partial support (enter full party size)</label>` : ''}
  </div>`;
  const draw = () => { w.innerHTML = `<strong>Government</strong>
    ${cur.parts.map((p,k)=>row(p,k,false)).join('')}
    <button type="button" class="ws-btn" data-padd>+ Government party</button>
    <hr><strong>Parliamentary support</strong>
    ${cur.support.map((p,k)=>row(p,cur.parts.length+k,true)).join('')}
    <button type="button" class="ws-btn" data-sadd>+ Supporting party</button><hr>
    <div class="ws-row"><label>Other seats <input class="ws-in" type="number" style="width:90px" data-o value="${esc(cur.other)}"></label><label>House size <input class="ws-in" type="number" style="width:80px" data-t value="${esc(cur.total || 150)}"></label>${cur.voting ? `<label>Voting seats <input class="ws-in" type="number" min="1" style="width:80px" data-voting value="${esc(cur.voting)}"></label>` : ''}<label>Change <input class="ws-in" style="width:80px" data-c value="${esc(cur.chg || '')}" placeholder="+9 / -14"></label></div><div class="ws-row"><label style="flex:1">Label <input class="ws-in" data-l value="${esc(cur.lab || '')}" placeholder="Majority / Minority, c&amp;s"></label></div><div class="ws-row" style="justify-content:flex-end"><button type="button" class="ws-btn ws-primary" data-ok>Save</button></div>`; };
  draw();
  const sync = () => {
    $$('[data-pk]', w).forEach(s => {
      const part = allParts()[+s.dataset.pk];
      if (part.party !== s.value) delete part.color;
      part.party = s.value;
    });
    $$('[data-pn]', w).forEach(s => allParts()[+s.dataset.pn].n = +s.value || 0);
    $$('[data-partial]', w).forEach(s => {
      const part = allParts()[+s.dataset.partial];
      if (s.checked) part.partial = true;
      else delete part.partial;
    });
    cur.total = +$('[data-t]', w).value || 150;
    if ($('[data-voting]', w)) cur.voting = +$('[data-voting]', w).value || cur.total;
    cur.other = +$('[data-o]', w).value || 0;
    cur.chg = $('[data-c]', w).value.replace('+', '').trim();
    cur.lab = $('[data-l]', w).value.trim();
  };
  const allocated = () => allParts().reduce((sum,p) => sum + p.n, 0);
  w.addEventListener('input', e => {
    sync();
    if (e.target.matches('[data-pn],[data-t]')) $('[data-o]', w).value = cur.total - allocated();
    if (e.target.matches('[data-o]')) $('[data-t]', w).value = allocated() + cur.other;
  });
  w.addEventListener('click', e => {
    const t = e.target;
    if (!t.matches('[data-padd],[data-sadd],[data-px],[data-ok]')) return;
    sync();
    if (t.matches('[data-padd]')) cur.parts.push({party:'nat', n:0});
    if (t.matches('[data-sadd]')) cur.support.push({party:'ind',n:0});
    if (t.matches('[data-px]')) {
      const k = +t.dataset.px;
      if (k < cur.parts.length) cur.parts.splice(k,1);
      else cur.support.splice(k-cur.parts.length,1);
    }
    cur.other = cur.total - allocated();
    if (!t.matches('[data-ok]')) return draw();
    const counts = [cur.total, cur.other, cur.voting ?? cur.total, ...allParts().map(p => p.n)];
    if (counts.some(n => !Number.isInteger(n) || n < 0) || cur.total < 1 || cur.voting > cur.total) {
      return toast('Check the House size and seat counts.');
    }
    if (!cur.support.length) delete cur.support;
    closeLayer();
    setPath(path, cur);
  });
  sheet('Seats', w, anchor);
}

/* =================== party / colour picker =================== */
WS.recent = (kind,value) => {
  const key = 'ws.recent.' + S.profile.id + '.' + kind;
  try {
    const items = JSON.parse(localStorage.getItem(key)||'[]');
    if (value && !String(value).startsWith('data:')) {
      const id = x => x.name || x;
      localStorage.setItem(key, JSON.stringify([value,...items.filter(x=>id(x)!==id(value))].slice(0,6)));
    }
    return items;
  } catch { return []; }
};
function partyPicker(path, anchor, o = {}) {
  const obj = U.get(S.page, path) || {}; const c = ctx();
  const hk = o.key || 'headerColor'; const cur = o.headerOnly ? (obj[hk] || '#ddddff') : c.pcol(obj.party, obj.color);
  const parties = WS.parties.all(S.profile);
  const keys = Object.keys(parties);
  const wrap = el('div');
  wrap.innerHTML = `<div class="ws-hex"><input type="color" value="${esc(normHex(cur))}" aria-label="Colour"><input type="text" class="ws-in" value="${esc(normHex(cur).toUpperCase())}" maxlength="7" aria-label="Hex colour" spellcheck="false"><button type="button" class="ws-btn" data-copy title="Copy hex">Copy</button></div>
  ${o.headerOnly ? '' : `<div class="ws-row"><label style="font-size:13px"><input type="checkbox" data-global> Apply colour to <b>${esc(c.pname(obj.party) || 'this party')}</b> everywhere in this profile</label></div><button type="button" class="ws-mini" data-reset>↺ Reset to party colour</button>`}
  <div class="ws-note">Party swatches</div><div class="ws-swatches">${keys.filter(k => !parties[k].historical || k === 'cp').slice(0, 24).map(k => `<button type="button" data-sw="${esc(c.pcol(k))}" style="background:${esc(c.pcol(k))}" title="${esc(parties[k].name)} ${esc(c.pcol(k))}"></button>`).join('')}</div>
  ${o.headerOnly ? '' : `<input class="ws-in" data-q placeholder="Search parties…" aria-label="Search parties"><ul class="ws-list" data-plist></ul><button type="button" class="ws-btn" data-custom style="margin-top:8px">+ Custom party</button>`}`;
  const colIn = wrap.querySelector('input[type=color]'), hexIn = wrap.querySelector('input[type=text]');
  const applyColor = U.debounce(v => {
    if (!/^#[0-9a-f]{6}$/i.test(v)) return;
    if (o.headerOnly) return setPath(path + '.' + hk, v, {noRender:false});
    const g = wrap.querySelector('[data-global]');
    if (g && g.checked && obj.party) commit(pg => { S.profile.customParties = S.profile.customParties || {}; const base = Object.assign({}, WS.parties.get(S.profile, obj.party)); base.color = v; base.wiki = v; S.profile.customParties[obj.party] = base; U.set(pg, path + '.color', ''); });
    else setPath(path + '.color', v);
  }, 120);
  colIn.addEventListener('input', () => { hexIn.value = colIn.value.toUpperCase(); applyColor(colIn.value); });
  hexIn.addEventListener('input', () => { let v = hexIn.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(x => x + x).join(''); if (/^#[0-9a-f]{6}$/i.test(v)) { colIn.value = v; applyColor(v); } });
  wrap.querySelector('[data-copy]').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(hexIn.value.toUpperCase()).then(() => toast('Copied ' + hexIn.value.toUpperCase())); };
  wrap.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => { colIn.value = normHex(b.dataset.sw); hexIn.value = colIn.value.toUpperCase(); applyColor(colIn.value); });
  if (!o.headerOnly) {
    wrap.querySelector('[data-reset]').onclick = () => { setPath(path + '.color', ''); closeLayer(); };
    const recent = WS.recent('parties');
    const rank = k => recent.includes(k) ? recent.indexOf(k) : recent.length;
    keys.sort((a,b)=>rank(a)-rank(b));
    const list = wrap.querySelector('[data-plist]'), q = wrap.querySelector('[data-q]');
    const draw = () => { const s = q.value.trim().toLowerCase(); list.innerHTML = keys.filter(k => !s || (parties[k].name + ' ' + parties[k].full + ' ' + parties[k].short).toLowerCase().includes(s)).map(k => `<li tabindex="0" data-k="${esc(k)}"><span class="sw" style="background:${esc(c.pcol(k))}"></span>${c.picon(k) ? `<img src="${esc(c.picon(k))}" alt="" style="width:20px;height:20px;object-fit:contain;flex:0 0 20px;background:none">` : ''}<span>${esc(parties[k].name)}<small>${recent.includes(k)?"Recent · ":""}${esc(parties[k].full)}${parties[k].historical ? ' (historical)' : ''}</small></span>${partyTools(k)}</li>`).join(''); };
    draw(); q.addEventListener('input', draw);
    list.addEventListener('click', e => { const li = e.target.closest('[data-k]'); if (!li) return; WS.recent('parties',li.dataset.k); commit(pg => { const t = U.get(pg, path); const k = li.dataset.k, P = WS.parties.get(S.profile, k) || {}; t.party = k; t.color = ''; if ('partyName' in t) t.partyName = ''; if ('name' in t && !('pm' in t)) t.name = ''; if ('html' in t) t.html = S.page.variant === 'presidents' && !P.article ? esc(P.name || k) : `<a href="https://en.wikipedia.org/wiki/${P.article || encodeURIComponent((P.full || P.name || '').replace(/ /g, '_'))}">${esc(P.name || k)}</a>`; }, {mirror:path}); closeLayer(); });
    wrap.querySelector('[data-custom]').onclick = () => customParty(path);
  }
  picker(o.headerOnly ? (o.key === 'color' ? 'Colour' : 'Header colour') : 'Party & colour', wrap);
}
const normHex = v => { const t = WS.util.text(v || '').trim(); if (/^#[0-9a-f]{6}$/i.test(t)) return t; if (/^#[0-9a-f]{3}$/i.test(t)) return '#' + t.slice(1).split('').map(x => x + x).join(''); return '#a2a9b1'; };
/* create, or edit, a party of your own (kept in the profile, so it syncs) */
function customParty(path, editKey) {
  const E = editKey && (S.profile.customParties || {})[editKey], isUS = S.profile.country === 'US' && window.WS_US, id0 = (E && E.ideo) || {e:0, s:0};
  const sl = (k, v, lo, hi, lab) => `<label class="ws-cp-ideo"><span>${lab}</span><small>${lo}</small><input type="range" min="-1" max="1" step="0.05" value="${+v || 0}" data-${k}><small>${hi}</small></label>`;
  const b = modal(E ? 'Edit party' : 'Custom party', `<label>Name<input class="ws-in" data-n placeholder="e.g. Australian Republican Party" value="${esc(E ? E.name : '')}"></label><label>Short name<input class="ws-in" data-s placeholder="ARP" maxlength="6" value="${esc(E ? E.short : '')}"></label><div class="ws-row"><label>Colour <input type="color" data-c value="${esc(E ? normHex(E.color) : '#7b3fbf')}"></label><button type="button" class="ws-btn" data-icon>Party stub icon…</button><span data-iconprev>${E && E.iconImg ? `<img src="${E.iconImg}" style="height:24px"> <button type="button" class="ws-mini" data-noicon>Remove</button>` : ''}</span></div>
    ${isUS ? `<fieldset class="ws-cp-lean"><legend>Ideological lean</legend><p class="ws-note">Where the party sits, so its votes grow faster in states that suit it. 0 is the centre.</p>${sl('ie', id0.e, 'Left', 'Right', 'Economic')}${sl('is', id0.s, 'Progressive', 'Conservative', 'Social')}<p class="ws-note" data-ideo-out></p></fieldset>` : ''}
    <div class="ws-row" style="justify-content:space-between">${E ? '<button type="button" class="ws-btn ws-danger" data-del>Delete party</button>' : '<span></span>'}<button type="button" class="ws-btn ws-primary" data-ok>${E ? 'Save changes' : 'Add party'}</button></div>`, {small:true});
  let iconImg = E ? E.iconImg || '' : '';
  const out = b.querySelector('[data-ideo-out]'), word = v => Math.abs(v) < .15 ? 'centre' : (Math.abs(v) > .6 ? 'strongly ' : '') + (v < 0 ? 'left' : 'right'), sword = v => Math.abs(v) < .15 ? 'centre' : (Math.abs(v) > .6 ? 'strongly ' : '') + (v < 0 ? 'progressive' : 'conservative');
  const showIdeo = () => { if (out) out.textContent = `Economically ${word(+b.querySelector('[data-ie]').value)}, socially ${sword(+b.querySelector('[data-is]').value)}.`; };
  if (out) { b.querySelectorAll('[data-ie],[data-is]').forEach(r => r.oninput = showIdeo); showIdeo(); }
  b.querySelector('[data-icon]').onclick = () => { const f = el('input', {type:'file', accept:'image/*'}); f.onchange = async () => { if (!f.files[0]) return; iconImg = await U.blobToDataURL(await downscale(f.files[0], 96)); b.querySelector('[data-iconprev]').innerHTML = `<img src="${iconImg}" style="height:24px">`; }; f.click(); };
  b.addEventListener('click', e => { if (e.target.closest('[data-noicon]')) { iconImg = ''; b.querySelector('[data-iconprev]').innerHTML = ''; } });
  b.querySelector('[data-ok]').onclick = () => {
    const n = b.querySelector('[data-n]').value.trim(); if (!n) return;
    const k = editKey || 'c_' + U.uid(), col = b.querySelector('[data-c]').value;
    const rec = Object.assign({}, E || {}, {name:n, full:E && E.full && E.full !== E.name ? E.full : n, short:b.querySelector('[data-s]').value.trim() || n.slice(0, 3).toUpperCase(), color:col, wiki:col, icon:E ? E.icon || '' : '', iconImg, custom:true});
    if (isUS) rec.ideo = {e:+b.querySelector('[data-ie]').value, s:+b.querySelector('[data-is]').value};
    commit(pg => { S.profile.customParties = Object.assign({}, S.profile.customParties, {[k]:rec});
      if (path && !E) { let t = U.get(pg, path); if (!t || typeof t !== 'object') { U.set(pg, path, {}); t = U.get(pg, path); } t.party = k; t.color = ''; if ('partyName' in t) t.partyName = ''; if ('html' in t) t.html = n; } });
    if (window.WS_US && WS_US.leanReset) { try { WS_US.leanReset(); renderAll(); } catch (x) {} }
    closeLayer(); toast(E ? 'Party updated' : 'Party added');
  };
  const del = b.querySelector('[data-del]');
  if (del) del.onclick = () => deleteParty(editKey);
}
/* remove a party of your own; anything using it becomes Independent */
async function deleteParty(k) {
  const P = (S.profile.customParties || {})[k]; if (!P) return;
  const uses = (JSON.stringify(S.profile.pages).match(new RegExp(`"party":"${k}"`, 'g')) || []).length;
  closeLayer();
  const ok = await confirmBox('Delete party', `<p>Delete <b>${esc(P.name)}</b>?</p>${uses ? `<p>It is used ${uses} time${uses > 1 ? 's' : ''} across your pages; ${uses > 1 ? 'those' : 'that'} will become <b>Independent</b>.</p>` : '<p>No page uses it.</p>'}`, 'Delete party', true);
  if (!ok) return;
  const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o.party === k) { o.party = 'ind'; if ('color' in o) o.color = ''; } Object.values(o).forEach(walk); };
  commit(pg => { S.profile.pages.forEach(p => { if (p !== pg) walk(p); }); walk(pg); const C = Object.assign({}, S.profile.customParties); delete C[k]; S.profile.customParties = C; });
  if (window.WS_US && WS_US.leanReset) { try { WS_US.leanReset(); renderAll(); } catch (x) {} }
  toast(`${P.name} deleted`);
}
const partyTools = k => (S.profile.customParties || {})[k] && (S.profile.customParties[k] || {}).custom !== false && /^c_/.test(k) ? `<span class="ws-ptools"><button type="button" class="ws-mini" data-pedit="${esc(k)}" aria-label="Edit party">${WS.icon ? WS.icon('edit') || 'Edit' : 'Edit'}</button><button type="button" class="ws-mini ws-pdel" data-pdel="${esc(k)}" aria-label="Delete party">${WS.icon ? WS.icon('trash') || 'Delete' : 'Delete'}</button></span>` : '';
document.addEventListener('click', e => { const ed = e.target.closest('[data-pedit]'), dl = e.target.closest('[data-pdel]'); if (!ed && !dl) return; e.preventDefault(); e.stopPropagation(); if (ed) { closeLayer(); customParty(null, ed.dataset.pedit); } else deleteParty(dl.dataset.pdel); }, true);

/* =================== flag picker =================== */
function flagPicker(path, anchor) {
  const sts = WS.statesFor();
  const w = el('div', {class:'ws-flags'}, Object.entries(sts).map(([k, s]) => `<button type="button" data-st="${k}"><img src="${esc(s.flag)}" alt="">${k}</button>`).join('') + `<button type="button" data-st=""><span style="font-size:20px;line-height:24px">∅</span>None</button>`);
  w.onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; setPath(path + '.state', b.dataset.st); closeLayer(); };
  picker('State flag', w);
}

/* =================== politician quick-search & swap =================== */
let roster = null;
const PCODE = {ALP:'alp', LIB:'lib', LP:'lib', NAT:'nat', NP:'nat', LNP:'lnp', CLP:'clp', GRN:'grn', ON:'onp', ONP:'onp', IND:'ind', KAP:'kap', XEN:'xen', CA:'xen', CSA:'csa'};
const PNAME = {Labor:'alp', Liberal:'lib', Nationals:'nat', National:'nat', Greens:'grn', 'One Nation':'onp', Independent:'ind', 'Community Strong':'csa', Coalition:'coa'};
async function loadRoster() {
  if (roster) return roster;
  const list = new Map(); const add = (o) => { if (o.img && !o.img.startsWith('wp:')) o.img = 'wp:' + o.name.replace(/ /g, '_') + '|' + o.img; else if (!o.img) o.img = 'wp:' + o.name.replace(/ /g, '_'); const k = o.name.toLowerCase(); if (!list.has(k)) list.set(k, o); else Object.keys(o).forEach(x => { if (o[x] && !list.get(k)[x]) list.get(k)[x] = o[x]; }); };
  WS_AU.pmLines.forEach(({dep,depParty}) => {
    if (dep?.role) add({name:dep.name, img:dep.img, party:depParty.party, seat:U.text(dep.cons).replace(/^MP for /,'').split(',')[0], state:dep.state, life:dep.life, src:"PM list"});
  });
  WS_AU.pmList.forEach(r => { add({name:r.name, img:r.img, party:r.party, seat:r.seat.replace(/<br>.*/, ''), state:r.state, life:r.life, src:'PM list'}); r.dpms.forEach(d => add({name:d.name, img:d.img, party:d.party, seat:d.seat, state:d.state, life:d.life, src:'DPM list'})); });
  try {
    if (!window.SIM) await new Promise((res, rej) => { const s = el('script', {src:'assets/js/sim-data.js'}); s.onload = res; s.onerror = rej; document.head.appendChild(s); });
    const D = window.SIM.DATA, PH = window.SIM.PHOTOS || {};
    D.seats.forEach(s => { if (s.mem) add({name:s.mem, img:PH[s.mem] || '', party:PCODE[s.inc] || 'ind', seat:s.n, state:s.st, src:'House roster'}); });
    (D.leaders || []).forEach(l => add({name:l.name, img:PH[l.name] || '', party:PNAME[l.party] || 'ind', seat:l.seat || '', state:(D.seats.find(s => s.n === l.seat) || {}).st || '', src:'Leaders'}));
    Object.keys(PH).filter(n => !n.startsWith('_') && /\s/.test(n)).forEach(n => add({name:n, img:PH[n], src:'Site photos'}));
  } catch (e) { console.warn('roster', e); }
  roster = [...list.values()];
  return roster;
}
function partySwap(path0, anchor) {
  const recent = WS.recent('parties');
  const path = path0.replace(/#party$/, ''), cur = (U.get(S.page, path) || {}).party;
  const b = picker('Swap party', '<input class="ws-in" data-q placeholder="Search parties…" aria-label="Search parties"><ul class="ws-list" data-r></ul><button type="button" class="ws-btn" data-new style="margin-top:8px">+ Create a new party</button>');
  const q = $('[data-q]', b), R = $('[data-r]', b), all = WS.parties.all(S.profile), c = ctx();
  $('[data-new]', b).onclick = () => { closeLayer(); customParty(path); };
  const draw = () => { const s = q.value.trim().toLowerCase(); R.innerHTML = Object.keys(all).sort((x, y) => Number(recent.includes(y))-Number(recent.includes(x)) || (/^c_/.test(y) ? 1 : 0) - (/^c_/.test(x) ? 1 : 0)).filter(k => !s || all[k].name.toLowerCase().includes(s) || (all[k].short || '').toLowerCase() === s).map(k => `<li tabindex="0" data-k="${esc(k)}"><span><i style="display:inline-block;width:1.3em;height:.9em;vertical-align:-1px;background:${esc(c.pcol(k))};border:1px solid #888"></i> ${k === cur ? '<b>' + esc(all[k].name) + '</b>' : esc(all[k].name)}${recent.includes(k)?'<small>Recent</small>':''}</span>${partyTools(k)}</li>`).join('') || '<li class="ws-note">No match — use “Create a new party” below</li>'; };
  q.addEventListener('input', draw); draw(); setTimeout(() => q.focus(), 30);
  R.addEventListener('click', e => { const li = e.target.closest('[data-k]'); if (!li) return; const k = li.dataset.k; WS.recent('parties',k); closeLayer(); commit(pg => { let t = U.get(pg, path); if (!t || typeof t !== 'object') { U.set(pg, path, {party:k, color:''}); return; } t.party = k; t.color = ''; if ('html' in t) t.html = all[k].name; if ('name' in t) t.name = all[k].name; }); toast('Party set to ' + all[k].name); });
}
function polSearch(path, anchor) {
  if (/#party$/.test(path)) return partySwap(path, anchor);
  if (S.page.type === 'uspres' && WS.usSwap) return WS.usSwap(path, anchor);
  const obj = U.get(S.page, path) || {};
  const w = el('div');
  w.innerHTML = `<input class="ws-in" data-q value="${esc(U.text(obj.name || ''))}" placeholder="Search politicians…" aria-label="Search politicians"><div class="ws-note">Site roster</div><ul class="ws-list" data-r></ul><div class="ws-note">Wikipedia</div><ul class="ws-list" data-w><li style="cursor:default;color:#72777d">Type to search…</li></ul>`;
  const q = w.querySelector('[data-q]'), R = w.querySelector('[data-r]'), Wl = w.querySelector('[data-w]');
  let seq = 0; const US = S.profile.country === 'US' && !!WS.usRosterAll;
  // never rebuild a list while a finger is on it (results arriving late made taps land on the wrong row)
  let touching = false; const pending = new Map();
  const renderSafe = (box, html) => { if (box.dataset.h === html) return; if (touching) { pending.set(box, html); return; } box.dataset.h = html; box.innerHTML = html; if (box === R) resolveImages(R); };
  w.addEventListener('pointerdown', () => { touching = true; }, true);
  const release = () => setTimeout(() => { touching = false; pending.forEach((h, box) => renderSafe(box, h)); pending.clear(); }, 350);
  w.addEventListener('pointerup', release, true); w.addEventListener('pointercancel', release, true);
  const initials = n => U.text(n || '').split(/\s+/).filter(Boolean).map(x => x[0]).slice(0, 2).join('').toUpperCase();
  const personish = d => /\b(1[6-9]\d\d|20\d\d)\b|born|politician|president|senator|governor|representative|congress|lawyer|businessman|businesswoman|activist|general|judge|statesman|diplomat|author|journalist|officer|mayor|minister/i.test(d || '');
  const placeish = d => /\b(county|city|town|village|borough|river|lake|film|album|song|book|novel|ship|school|university|college|company|band|episode|fictional)\b/i.test(d || '');
  const run = U.debounce(async () => {
    const s = q.value.trim().toLowerCase(), my = ++seq;
    const ro = US ? WS.usRosterAll() : await loadRoster(); if (my !== seq) return;
    const hits = s ? ro.filter(r => r.name.toLowerCase().includes(s)).slice(0, 8) : [];
    renderSafe(R, hits.length ? hits.map(r => `<li tabindex="0" data-ri="${ro.indexOf(r)}">${r.img ? `<img data-ref="${esc(r.img || '')}" alt="">` : `<i class="ws-ini">${esc(initials(r.name))}</i>`}<span>${esc(r.name)}<small>${esc([WS.parties.name(S.profile, r.party), r.seat, r.state || r.home, r.src || r.year].filter(Boolean).join(' · '))}</small></span></li>`).join('') : '<li style="cursor:default;color:#72777d">No match</li>');
    if (s.length < 2) return;
    try {
      const res = await WS.wiki.search(q.value.trim(), 7); if (my !== seq) return;
      const sm = await WS.wiki.summaries(res.map(r => r.title)).catch(() => ({}));
      const dsc = r => (sm[r.title] || {}).desc || r.desc || '', score = r => (personish(dsc(r)) ? 2 : 0) - (placeish(dsc(r) + ' ' + r.title) ? 2 : 0);
      const sorted = res.map((r, k) => [r, k]).sort((a, z) => score(z[0]) - score(a[0]) || a[1] - z[1]).map(x => x[0]);
      renderSafe(Wl, sorted.length ? sorted.map(r => { const im = (sm[r.title] || {}).img; return `<li tabindex="0" data-wt="${esc(r.title)}"${score(r) < 0 ? ' class="ws-dim"' : ''}>${im ? `<img src="${esc(im)}" alt="" loading="lazy">` : `<i class="ws-ini">${esc(initials(r.title.replace(/\s*\(.*\)$/, '')))}</i>`}<span>${esc(r.title)}<small>${esc(dsc(r))}</small></span></li>`; }).join('') : '<li style="cursor:default;color:#72777d">No results</li>');
    } catch (e) { Wl.innerHTML = `<li style="cursor:default" class="ws-err">Wikipedia search unavailable (${esc(e.message)})</li>`; }
  }, 220);
  q.addEventListener('input', run); run();
  R.addEventListener('click', e => { const li = e.target.closest('[data-ri]'); if (!li) return;
    if (US) { const r = WS.usRosterAll()[+li.dataset.ri]; closeLayer(); return usPick(r.title || r.name, r); }
    fillPerson(path, roster[+li.dataset.ri]); closeLayer(); });
  Wl.addEventListener('click', async e => {
    const li = e.target.closest('[data-wt]'); if (!li) return; const t = li.dataset.wt; closeLayer(); toast('Fetching ' + t + '…');
    if (S.page.type === 'pmlist' && S.profile.country === 'US' && WS.usPerson) return usPick(t);
    const o = {name:t.replace(/\s*\(.*\)$/, ''), img:'wp:' + t.replace(/ /g, '_')};
    try {
      const ib = WS.wt.infobox(await WS.wiki.wikitext(t));
      if (ib) { const P = ib.params; const party = WS.wt.clean(P.party || ''); o.party = matchParty(party); const cons = WS.wt.clean(P.constituency_mp || P.constituency_mp1 || P.constituency1 || P.constituency || ''); if (cons) { o.seat = cons.replace(/^Division of /, '').replace(/<[^>]*>/g, ''); } const blob = U.text(P.constituency_mp || P.constituency_mp1 || P.state || P.state1 || ''); o.state = Object.keys(WS_AU.states).find(k => blob.includes(WS_AU.states[k].name) || new RegExp(`\\b${k}\\b`).test(blob)) || ''; if (!o.state && o.seat) { const s = (window.SIM && window.SIM.DATA.seats.find(x => x.n === o.seat)); if (s) o.state = s.st; } const by = (P.birth_date || '').match(/(\d{4})/), dy = (P.death_date || '').match(/(\d{4})/); if (by) o.life = dy ? `${by[1]}–${dy[1]}` : `b. ${by[1]}`; }
    } catch (x) { /* name + portrait are still filled */ }
    fillPerson(path, o);
  });
  async function usPick(t, pre) {
    const line = path.replace(/\.(pm|dep)$/, ''), isDep = /\.dep$/.test(path), L0 = U.get(S.page, line) || {}, yr = (String(L0.start || '').match(/\b(1[789]\d\d|20\d\d)\b/) || [])[0];
    let L = {}; if (!pre?.unlinked) { toast('Fetching ' + t + '…'); try { L = await WS.usPerson(t, yr); } catch (x) {} }
    if (pre) { if (pre.party && !L.party) L.party = pre.party; if (pre.home && !L.code) { const k = Object.keys(window.WS_US.states).find(k => window.WS_US.states[k].name === pre.home); if (k) L.code = k; } }
    const name = t.replace(/\s*\(.*\)$/, ''), all = WS.parties.all(S.profile);
    commit(pg => { const p = U.get(pg, path), ln = U.get(pg, line); p.name = name; p.img = pre?.unlinked ? '' : 'wp:' + t.replace(/ /g, '_'); if (L.code) p.state = L.code; if (L.life && 'life' in p) p.life = L.life; if (p.link != null) p.link = pre?.unlinked ? '' : t.replace(/ /g, '_');
      if (L.party && all[L.party]) { const k = isDep ? 'depParty' : 'party'; ln[k] = Object.assign({}, ln[k], {party:L.party, color:'', html:all[L.party].name}); } }, {mirror:path});
    toast('Swapped in ' + name + (L.party && L.code ? '' : ' — check ' + [L.party ? '' : 'party', L.code ? '' : 'state'].filter(Boolean).join(' and ')));
  }
  w.querySelector('.ws-note').textContent = US ? 'Presidents, vice presidents and candidates' : 'Site roster';
  picker('Swap politician', w);
}
function matchParty(name) {
  const s = U.text(name).toLowerCase(); if (!s) return '';
  const all = WS.parties.all(S.profile);
  const order = Object.keys(all).sort((a, b) => (all[b].full || '').length - (all[a].full || '').length);
  return order.find(k => s.includes((all[k].full || '').toLowerCase()) && all[k].full) || order.find(k => s.includes(all[k].name.toLowerCase())) || (/labor|labour/.test(s) ? 'alp' : /liberal/.test(s) ? 'lib' : /national|country/.test(s) ? 'nat' : /green/.test(s) ? 'grn' : /independent/.test(s) ? 'ind' : '');
}
function fillPerson(path, p) {
  commit(pg => {
    const t = U.get(pg, path);
    if (t.name !== p.name || p.seat) delete t.additionalSeats;
    t.name = p.name;
    if (p.img !== undefined) t.img = p.img || '';
    if (p.party) { t.party = p.party; t.color = ''; if ('partyName' in t) t.partyName = ''; }
    if (p.seat) { if ('leaderSeat' in t) t.leaderSeat = p.seat; else if ('seat' in t || pg.type === 'pmlist') t.seat = p.seat; }
    if (p.state && ('state' in t || pg.type === 'pmlist' || pg.type === 'federal' || pg.type === 'state')) t.state = p.state;
    if (p.life && ('life' in t)) t.life = p.life;
    if ('cons' in t && p.seat) t.cons = `MP for <a href="https://en.wikipedia.org/wiki/Division_of_${encodeURIComponent(p.seat.replace(/ /g, '_'))}">${esc(p.seat)}</a>${p.state ? ', ' + ({NSW:'NSW', VIC:'Vic', QLD:'Qld', SA:'SA', WA:'WA', TAS:'Tas', ACT:'ACT', NT:'NT'}[p.state] || p.state) : ''}`;
  }, {mirror:path});
  toast('Swapped in ' + p.name);
}

/* =================== unified image picker + crop/frame tool =================== */
const PRESETS = {portrait:['Portrait 4:5', 4 / 5, 400, 500], portrait34:['Portrait 3:4', 3 / 4, 390, 520], flag:['Flag 2:1', 2, 600, 300], square:['Square 1:1', 1, 500, 500], free:['Freeform', 0, 0, 0]};
function downscale(file, max) { return new Promise(res => { const i = new Image(); i.onload = () => { const s = Math.min(1, max / Math.max(i.width, i.height)); const c = document.createElement('canvas'); c.width = Math.round(i.width * s); c.height = Math.round(i.height * s); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); c.toBlob(res, 'image/png'); }; i.src = URL.createObjectURL(file); }); }
/* background-remover settings for finished images, kept in the profile so they travel with GitHub sync and exports */
const tplUrl = ref => 'assets/img/bg-presidential/' + String(ref).slice(4).replace(/[^a-z0-9-]/gi, '') + '.webp';
const bgMeta = ref => { if (!ref) return null; const m = S.profile && S.profile.bgMeta && S.profile.bgMeta[ref]; if (m) return m; try { return JSON.parse(localStorage.getItem('wsbg:' + ref) || 'null'); } catch (e) { return null; } };
const setBgMeta = (ref, m) => { if (!S.profile || !ref) return; S.profile.bgMeta = Object.assign({}, S.profile.bgMeta, {[ref]:m}); markDirty(); };
const pruneBgMeta = refs => { if (!S.profile || !S.profile.bgMeta) return; const used = JSON.stringify(S.profile.pages); let ch = false; refs.forEach(r => { if (r && S.profile.bgMeta[r] && !used.includes(r)) { delete S.profile.bgMeta[r]; ch = true; } try { localStorage.removeItem('wsbg:' + r); } catch (e) {} }); if (ch) markDirty(); };
const needBgJs = () => WS.bgRemove ? Promise.resolve() : new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = (document.querySelector('script[src*="ui.js"]') || {src:''}).src.replace(/ui\.js(\?.*)?$/, 'bg-remove.js$1'); sc.onload = res; sc.onerror = () => rej(new Error('script')); document.head.appendChild(sc); });
WS.matchPortraits = async button => {
  const data = S.page.data, changes = new Map();
  button.disabled = true;
  try {
    await needBgJs();
    for (const [i,c] of data.candidates.entries()) {
      if (!button.isConnected || S.page.data!==data) return;
      button.textContent = 'Checking portrait '+(i+1)+' of '+data.candidates.length+'…';
      if (!c.img) continue;
      try {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.src = await WS.images.resolve(c.img);
        await img.decode();
        const face = await WS.bgRemove.face(img);
        if (!face) continue;
        const r = WS.bgRemove.frameFor(face,.75);
        const k = Math.min(1,img.width/r.sw,img.height/r.sh), w = r.sw*k, h = r.sh*k;
        const x = Math.max(0,Math.min(img.width-w,face.cx-w/2));
        const y = Math.max(0,Math.min(img.height-h,face.eyeY-h*.4));
        const canvas = el('canvas',{width:450,height:600});
        canvas.getContext('2d').drawImage(img,x,y,w,h,0,0,450,600);
        const blob = await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
        if (blob) changes.set(c.id,{original:c.img,ref:await WS.images.save(blob)});
      } catch { /* Keep unavailable or inaccessible portraits intact. */ }
    }
    if (!button.isConnected || S.page.data!==data) return;
    if (!changes.size) return toast('No faces detected or portraits unavailable.');
    commit(pg=>pg.data.candidates.forEach(c=>{
      const change = changes.get(c.id);
      if (change && change.original===c.img) c.img = change.ref;
    }));
    toast('Matched '+changes.size+' of '+data.candidates.length+' portraits');
  } catch { toast('Face detection could not load.'); }
  finally { button.disabled = false; button.textContent = 'Match portrait framing'; }
};
function commonsPicker(w, pick) {
  let cmOff = 0;
  const cmRun = async off => {
    const g = $('[data-cmg]', w); g.innerHTML = '<span class="ws-note">Searching…</span>'; cmOff = off;
    try { const r = await WS.wiki.commonsSearch($('[data-cmq]', w).value, 24, off); const pg = Math.floor(off / 24) + 1;
      g.innerHTML = (r.length ? r.map(x => `<button type="button" data-u="${esc(x.big || x.thumb)}" data-file="${esc(x.title)}" title="${esc(x.title)}"><img src="${esc(x.thumb)}" crossorigin="anonymous" alt="" loading="lazy"></button>`).join('') : '<span class="ws-note">No results</span>')
        + (r.length && (off > 0 || r.more) ? `<div class="ws-cmpager"><button type="button" class="ws-mini" data-cmprev${off > 0 ? '' : ' disabled'}>‹ Prev</button><span class="ws-note">Page ${pg}</span><button type="button" class="ws-mini" data-cmnext${r.more ? '' : ' disabled'}>Next ›</button></div>` : '');
      g.scrollTop = 0; }
    catch (x) { g.innerHTML = `<span class="ws-err">Commons search failed: ${esc(x.message)}</span>`; }
  };
  $('[data-cmf]', w).onsubmit = e => { e.preventDefault(); cmRun(0); };
  $('[data-cmg]', w).addEventListener('click', e => { if (e.target.closest('[data-cmprev]')) { e.stopPropagation(); cmRun(Math.max(0, cmOff - 24)); } else if (e.target.closest('[data-cmnext]')) { e.stopPropagation(); cmRun(cmOff + 24); } }, true);
  $('[data-cmg]', w).onclick = e => { const bt = e.target.closest('[data-u]'); if (bt) pick(bt.dataset.u, bt.dataset.file || bt.dataset.u, bt); };
}
function imagePicker(path, ratio, q, shownRef, edgeColour) {
  const preset = ratio === 'flag' ? 'flag' : ratio === 'square' ? 'square' : ratio === 'free' ? 'free' : 'portrait';
  const current = U.get(S.page,path) ?? shownRef;
  const w = el('div',{class:'ws-image-picker'});
  const upload = `<button type="button" class="ws-drop" data-drop>
    <svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5"/></svg>
    <strong>Choose an image</strong><span>Or drop one here or paste from your clipboard</span>
  </button><input type="file" accept="image/*" hidden data-file>
  <div class="ws-image-row"><input class="ws-in" data-url aria-label="Image URL" placeholder="Paste an image URL"><button type="button" class="ws-btn" data-urlgo>Load</button></div>`;
  w.innerHTML = `<div class="ws-tabs" role="group" aria-label="Image source">
    <button type="button" class="sel" data-tab="up">Upload</button>
    <button type="button" data-tab="cm" title="Wikimedia Commons">Commons</button>
    <button type="button" data-tab="gg">Google Images</button>
  </div>
  <div data-pane="up">${upload}</div>
  <div data-pane="cm" hidden><form class="ws-image-row" data-cmf><input class="ws-in" data-cmq value="${esc(q || '')}" placeholder="Search Wikimedia Commons" aria-label="Search Wikimedia Commons"><button class="ws-btn ws-primary">Search</button></form><div class="ws-grid" data-cmg></div></div>
  <div data-pane="gg" hidden><div class="ws-image-row"><input class="ws-in" data-ggq value="${esc(q || '')}" placeholder="Search Google Images" aria-label="Search Google Images"><button type="button" class="ws-btn" data-gggo>Search ↗</button></div>
    <p class="ws-note">Copy an image or its link from the new window, then paste it here.</p>${upload}</div>
  <div data-crop hidden class="ws-cx">
    <div class="ws-cx-view">
      <div class="ws-crop"><canvas></canvas></div>
      <div class="ws-cx-under">
        <label class="ws-zoom">Zoom <input type="range" min="0.05" max="6" step="0.01" data-zoom></label>
        <div class="ws-presets" role="group" aria-label="Crop ratio">${Object.entries(PRESETS).map(([k,p]) => `<button type="button" data-pre="${k}" title="${p[0]}">${p[0].split(' ').pop()}</button>`).join('')}</div>
        <div data-freeratio hidden><label>Width <input type="number" class="ws-in" data-fw value="4" min="1"></label><label>Height <input type="number" class="ws-in" data-fh value="3" min="1"></label></div>
        <button type="button" class="ws-mini" data-bg-hold hidden title="Hold to compare with the original">Hold to compare</button>
      </div>
    </div>
    <div class="ws-cx-side">
      <p class="ws-note ws-cx-st" role="status" data-bg-st></p>
      <section class="ws-cx-sec">
        <h4>Framing</h4>
        <div class="ws-cx-btns"><button type="button" class="ws-btn" data-face title="Zoom and centre so the head sits like a Wikipedia portrait">Auto-frame face</button><label class="ws-cx-chk"><input type="checkbox" data-bg-bw> Black &amp; white</label></div>
      </section>
      <section class="ws-cx-sec ws-bgrm" data-bgrm>
        <h4>Background</h4>
        <div class="ws-cx-btns"><button type="button" class="ws-btn ws-primary" data-bg-go>Remove background</button><label class="ws-cx-chk" title="Sharper hair; slower, and a 45 MB download the first time"><input type="checkbox" data-bg-hq> High quality</label></div>
        <small class="ws-cx-hint" data-bg-hqnote>High quality gives sharper hair but is slower (45 MB the first time).</small>
        <div data-bg-opts hidden>
          <div class="ws-bg-sw" role="group" aria-label="New background">
          <button type="button" data-bgk="none" aria-pressed="false"><i class="ws-bg-chk"></i>None</button>
          <button type="button" data-bgk="party" aria-pressed="false" hidden><i data-bg-partysw></i>Party</button>
          <button type="button" data-bgk="grey" aria-pressed="false"><i style="background:linear-gradient(#eaecf0,#a2a9b1)"></i>Grey</button>
          <button type="button" data-bgk="studio" aria-pressed="false"><i style="background:radial-gradient(circle at 50% 35%,#d5d8dc,#8d939b 45%,#3b3f45)"></i>Studio</button>
          <button type="button" data-bgk="stage" aria-pressed="false"><i style="background:radial-gradient(circle at 50% 25%,#3d5a8a,#16233d 50%,#070b14)"></i>Stage</button>
          <button type="button" data-bgk="flag" aria-pressed="false"><i class="ws-bg-flag"></i>Flag</button>
          <label data-bgk="colour" aria-pressed="false" role="button"><i data-bg-colsw style="background:#ffffff"></i>Colour<input type="color" value="#ffffff" data-bg-col aria-label="Background colour"></label>
          <button type="button" data-bgk="blur" aria-pressed="false"><i class="ws-bg-blur"></i>Blur</button>
          <button type="button" data-bgk="pres" aria-pressed="false" aria-expanded="false"><i class="ws-bg-pres"></i>Presidential</button>
          <button type="button" data-bgk="image" aria-pressed="false"><i class="ws-bg-pic"></i>Picture</button><input type="file" accept="image/*" hidden data-bg-file>
        </div>
          <div class="ws-bg-tpl" data-bg-tpl hidden><div class="ws-bg-tplg" role="group" aria-label="Presidential backgrounds">${Array.from({length:18}, (_, i) => { const id = 'p' + String(i + 1).padStart(2, '0'); return `<button type="button" data-tpl="${id}" aria-label="Presidential background ${i + 1}" aria-pressed="false"><img src="assets/img/bg-presidential/${id}-t.webp" alt="" loading="lazy"></button>`; }).join('')}</div>
          <label class="ws-bg-row"><input type="checkbox" data-bg-flip> Flip left to right</label></div>
          <div class="ws-cx-row" data-bg-blurrow hidden><span>Blur</span><input type="range" min="0" max="24" step="1" value="8" data-bg-blur aria-label="Blur the background picture"></div>
          <div class="ws-cx-row" data-bg-tintrow hidden><span data-bg-tintlab>Party colour</span><input type="range" min="0" max="90" step="5" value="0" data-bg-tint aria-label="Colour over the background picture"></div>
          <div class="ws-bg-presets" data-bg-presets aria-label="Saved backgrounds"></div>
          <div class="ws-cx-btns"><button type="button" class="ws-mini" data-bg-off>Keep original background</button></div>
        </div>
      </section>
      <section class="ws-cx-sec" data-bg-more hidden>
        <h4>Finish</h4>
        <div class="ws-cx-row"><span>Edges</span><input type="range" min="-1" max="1" step="0.05" value="0" data-bg-edge aria-label="Edges, loose to tight"><small>loose · tight</small></div>
        <div class="ws-cx-row"><span>Lighting</span><input type="range" min="0" max="100" step="5" value="20" data-bg-light aria-label="Match the person's lighting to the background"><small>match</small></div>
        <div class="ws-cx-row ws-cx-fx"><label>Effect <select class="ws-in" data-bg-fx><option value="">None</option><option value="shadow">Shadow</option><option value="glow">Glow</option></select></label><input type="range" min="0" max="100" step="5" value="50" data-bg-fxamt aria-label="Effect strength" hidden><label class="ws-cx-glow" data-bg-fxcolw hidden title="Glow colour"><input type="color" value="#ffffff" data-bg-fxcol aria-label="Glow colour"><span>Colour</span></label></div>
        <label class="ws-cx-chk"><input type="checkbox" data-bg-hair> Fine hair <small>keeps thin strands see-through</small></label>
      </section>
      <section class="ws-cx-sec" data-bg-touchd hidden>
        <h4>Touch up</h4>
        <small class="ws-cx-hint">Choose a brush, then drag on the picture. Two fingers or the mouse wheel zoom.</small>
        <div class="ws-cx-btns ws-bg-tools" role="group" aria-label="Brush"><button type="button" class="ws-mini" data-tool="erase" aria-pressed="false">Erase</button><button type="button" class="ws-mini" data-tool="restore" aria-pressed="false">Restore</button><label>Size <input type="range" min="4" max="60" step="1" value="18" data-brush aria-label="Brush size"></label><button type="button" class="ws-mini" data-tundo disabled>Undo</button></div>
      </section>
      <section class="ws-cx-sec" data-bg-allsec hidden>
        <h4>Other portraits</h4>
        <div class="ws-cx-btns"><button type="button" class="ws-btn" data-bg-all>Apply to all portraits</button><label class="ws-cx-chk"><input type="checkbox" data-bg-match checked> Match head size</label></div>
      </section>
    </div>
    <div class="ws-cx-foot">
      <div class="ws-err" role="status" data-cerr></div>
      <div class="ws-image-actions"><button type="button" class="ws-btn" data-back>← Back</button><button type="button" class="ws-btn" data-asis hidden>Use original</button><button type="button" class="ws-btn ws-primary" data-save>Use image</button></div>
    </div>
  </div>
  <div data-current class="ws-current" hidden><span class="ws-note" role="status">Loading current image…</span><img hidden alt=""><button type="button" class="ws-btn" data-recrop hidden>Crop current image</button><button type="button" class="ws-btn" data-rebg hidden>Remove background</button><button type="button" class="ws-btn" data-remove>Remove</button></div>`;
  const b = picker(current ? 'Change image' : 'Add image', w);
  const dialog = b.closest('.ws-modal');
  dialog.classList.add('ws-image-dialog');
  const recent = el('div',{class:'ws-recent',hidden:''},'Recent images');
  $('[data-pane=up]',w).append(recent);
  WS.recent('images').forEach(async ref=>{
    const src = await WS.images.resolve(ref).catch(()=>null);
    if (!src) return;
    const button = el('button',{class:'ws-mini',type:'button'});
    const thumb = el('img',{src,alt:'Reuse image'});
    thumb.onload = ()=>{ recent.hidden = false; };
    thumb.onerror = ()=>button.remove();
    button.append(thumb); button.onclick = ()=>showCrop(src,ref);
    recent.append(button);
  });
  const currentRow = $('[data-current]',w), recrop = $('[data-recrop]',w);
  if (current) {
    currentRow.hidden = false;
    const status = $('[role=status]',currentRow);
    const unavailable = () => { status.textContent = 'Current image unavailable'; };
    WS.images.resolve(current).then(src => {
      if (!w.isConnected) return;
      if (!src) return unavailable();
      const thumb = $('img',currentRow);
      const rebg = $('[data-rebg]',w), meta = bgMeta(current);
      if (meta) rebg.textContent = 'Edit background';
      thumb.onload = () => { status.hidden = true; thumb.hidden = recrop.hidden = rebg.hidden = false; };
      rebg.onclick = async () => {
        if (meta) { const o = await WS.images.resolve(meta.orig).catch(() => null); if (o) { showCrop(o, meta.orig, {bg:meta, orig:meta.orig}); $('[data-asis]',w).hidden = true; return; } toast('The original photo is no longer on this device — starting from the current image'); }
        showCrop(src, current, {bg:true}); $('[data-asis]',w).hidden = true; };
      thumb.onerror = unavailable;
      thumb.src = src;
      recrop.onclick = () => { showCrop(src,current); $('[data-asis]',w).hidden = true; };
    }).catch(unavailable);
  }
  const panes = $$('[data-pane]', w), crop = $('[data-crop]', w);
  $$('[data-tab]', w).forEach(t => t.onclick = () => { $$('[data-tab]', w).forEach(x => { x.classList.toggle('sel', x === t); x.setAttribute('aria-pressed', String(x === t)); }); panes.forEach(p => p.hidden = p.dataset.pane !== t.dataset.tab); crop.hidden = true; if (t.dataset.tab === 'cm' && !$('[data-cmg]', w).children.length) $('[data-cmf]', w).requestSubmit(); });
  $('[data-tab=up]', w).click();
  let disposeCrop;
  const setCropping = active => {
    currentRow.hidden = active || !current;
    dialog.classList.toggle('ws-cropping', !!active);
    const title = active ? 'Crop image' : current ? 'Change image' : 'Add image';
    $('.ws-pop-h span',dialog).textContent = title;
    dialog.setAttribute('aria-label',title);
    b.scrollTop = 0;
  };
  const showCrop = (src, srcUrl, bgo) => { setCropping(true); panes.forEach(p => p.hidden = true); $('.ws-tabs', w).hidden = true; crop.hidden = false; disposeCrop?.(); disposeCrop = cropper(crop, src, preset, path, srcUrl, edgeColour, bgo); };
  const loadFile = f => { if (f && f.type.startsWith('image/')) showCrop(URL.createObjectURL(f)); };
  $$('[data-file]', w).forEach(i => i.onchange = () => { loadFile(i.files[0]); i.value = ''; });
  $$('[data-drop]', w).forEach(d => { d.onclick = () => d.nextElementSibling.click(); d.ondragover = e => { e.preventDefault(); d.classList.add('over'); }; d.ondragleave = () => d.classList.remove('over'); d.ondrop = e => { e.preventDefault(); d.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) return loadFile(f); const u = e.dataTransfer.getData('text/uri-list') || e.dataTransfer.getData('text/plain'); if (u) showCrop(u, u); }; });
  $$('[data-urlgo]', w).forEach(btn => btn.onclick = () => { const u = btn.previousElementSibling.value.trim(); if (u) showCrop(u, u); });
  const onPaste = e => { if (!w.isConnected) return document.removeEventListener('paste', onPaste); const it = [...(e.clipboardData || {}).items || []].find(x => x.type.startsWith('image/')); if (it) { e.preventDefault(); loadFile(it.getAsFile()); } else { const t = e.clipboardData.getData('text'); if (/^https?:\/\/\S+$/.test(t) && !e.target.closest('input')) showCrop(t, t); } };
  document.addEventListener('paste', onPaste);
  dialog.onLayerClose = () => {
    document.removeEventListener('paste',onPaste);
    disposeCrop?.();
  };
  $('[data-gggo]', w).onclick = () => window.open('https://www.google.com/search?tbm=isch&q=' + encodeURIComponent($('[data-ggq]', w).value), 'wsgoogle', 'width=1000,height=760');
  commonsPicker(w, (src,title) => showCrop(src,title));
  $('[data-back]', w).onclick = () => { setCropping(false); disposeCrop?.(); crop.hidden = true; $('.ws-tabs', w).hidden = false; $$('[data-tab]', w).find(x => x.classList.contains('sel')).click(); };
  $('[data-remove]', w).onclick = () => { setPath(path, ''); closeLayer(); };
}
function cropper(root, src, preset, path, srcUrl, edgeColour, bgo) {
  const cv = $('canvas', root), box = $('.ws-crop', root), err = $('[data-cerr]', root), zoom = $('[data-zoom]', root);
  const btn = $('[data-save]', root), asIs = $('[data-asis]', root);
  btn.disabled = true;
  btn.textContent = 'Use image';
  asIs.hidden = !srcUrl || srcUrl === U.get(S.page,path);
  const selectPreset = key => $$('[data-pre]', root).forEach(button => {
    const active = button.dataset.pre === key;
    button.classList.toggle('sel',active);
    button.setAttribute('aria-pressed',String(active));
  });
  selectPreset(preset);
  $('[data-fw]',root).value = 4;
  $('[data-fh]',root).value = 3;
  err.textContent = '';
  cv.width = cv.width;
  const img = new Image();
  if (/^(https?:)?\/\//i.test(src)) img.crossOrigin = 'anonymous';
  let st = {s:1, x:0, y:0, pre:preset, fw:4, fh:3}, frame = null, tainted = false;
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const ratio = () => st.pre === 'free' ? (st.fw / st.fh) : PRESETS[st.pre][1];
  const layout = () => { const W = box.clientWidth, Hh = box.clientHeight; cv.width = W * dpr; cv.height = Hh * dpr; const r = ratio(); let fw = W * .8, fh = fw / r; if (fh > Hh * .8) { fh = Hh * .8; fw = fh * r; } frame = {x:(W - fw) / 2, y:(Hh - fh) / 2, w:fw, h:fh, W, H:Hh}; };
  const fit = () => { st.s = Math.max(frame.w / img.width, frame.h / img.height); st.x = frame.W / 2 - img.width * st.s / 2; st.y = frame.H / 2 - img.height * st.s / 2; zoom.min = (Math.min(frame.w / img.width, frame.h / img.height) * .5).toFixed(3); zoom.max = (st.s * 8).toFixed(3); zoom.value = st.s; };
  const draw = () => { const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, frame.W, frame.H); if (st.under) st.under(x); x.drawImage(pix(), st.x, st.y, img.width * st.s, img.height * st.s); x.fillStyle = 'rgba(0,0,0,.55)'; x.beginPath(); x.rect(0, 0, frame.W, frame.H); x.rect(frame.x + frame.w, frame.y, -frame.w, frame.h); x.fill('evenodd'); x.strokeStyle = '#fff'; x.lineWidth = 1.5; x.strokeRect(frame.x, frame.y, frame.w, frame.h); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 1; for (let k = 1; k < 3; k++) { x.beginPath(); x.moveTo(frame.x + frame.w * k / 3, frame.y); x.lineTo(frame.x + frame.w * k / 3, frame.y + frame.h); x.moveTo(frame.x, frame.y + frame.h * k / 3); x.lineTo(frame.x + frame.w, frame.y + frame.h * k / 3); x.stroke(); } if (st.overlay) st.overlay(x); };
  const zoomAt = (ns, cx, cy) => { ns = Math.max(+zoom.min, Math.min(+zoom.max, ns)); st.x = cx - (cx - st.x) * ns / st.s; st.y = cy - (cy - st.y) * ns / st.s; st.s = ns; zoom.value = ns; draw(); };
  /* the last framing used for each source image is remembered on this device */
  const memKey = 'wscrop:' + (srcUrl || src).replace(/[?#].*$/, ''), canRemember = !/^(blob|data):/.test(srcUrl || src);
  const recall = () => { try { return canRemember ? JSON.parse(localStorage.getItem(memKey) || 'null') : null; } catch (e) { return null; } };
  const remember = (sx, sy, sw) => { if (!canRemember) return; try { localStorage.setItem(memKey, JSON.stringify({pre:st.pre, fw:st.fw, fh:st.fh, cx:(sx + sw / 2) / img.width, cy:(sy + frame.h / st.s / 2) / img.height, cw:sw / img.width})); } catch (e) {} };
  img.onload = () => {
    const m = recall();
    if (m && PRESETS[m.pre]) { st.pre = m.pre; if (m.pre === 'free') { st.fw = m.fw || 4; st.fh = m.fh || 3; $('[data-fw]', root).value = st.fw; $('[data-fh]', root).value = st.fh; $('[data-freeratio]', root).hidden = false; } selectPreset(m.pre); }
    layout(); fit();
    if (m && m.cw > 0 && m.cw <= 4) {
      const ns = Math.max(+zoom.min, Math.min(+zoom.max, frame.w / (m.cw * img.width)));
      st.s = ns; st.x = frame.x + frame.w / 2 - m.cx * img.width * ns; st.y = frame.y + frame.h / 2 - m.cy * img.height * ns; zoom.value = ns;
    }
    draw(); btn.disabled = tainted;
    if (bgo) startBg(bgo.bg);
  };
  img.onerror = () => {
    if (img.crossOrigin && srcUrl) {
      tainted = true;
      img.removeAttribute('crossorigin');
      img.src = src;
      err.textContent = 'This site blocks cropping. Save the image to your device and upload it to crop it here.';
    } else err.textContent = 'Could not load that image. Try another, or upload your own.';
  };
  img.src = src;
  const pts = new Map(); let pinch = null;
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.offsetX, y:e.offsetY}); if (st.brush) st.brush('down', e, pts.size); if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a.x - b.x, a.y - b.y), s:st.s}; } };
  cv.onpointermove = e => { if (!pts.has(e.pointerId)) return; if (!bg.tool) st.moved = true; const p = pts.get(e.pointerId), nx = e.offsetX, ny = e.offsetY;
    if (st.brush && st.brush('move', e, pts.size)) { pts.set(e.pointerId, {x:nx, y:ny}); return; }
    if (pts.size === 1) { st.x += nx - p.x; st.y += ny - p.y; pts.set(e.pointerId, {x:nx, y:ny}); draw(); }
    else { pts.set(e.pointerId, {x:nx, y:ny}); const [a, b] = [...pts.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); if (pinch) zoomAt(pinch.s * d / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); } };
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (st.brush) st.brush('up', e, pts.size); }; cv.onpointerup = up; cv.onpointercancel = up;
  cv.onpointerover = cv.onmousemove = e => { if (st.brush && !pts.size) st.brush('hover', e, 0); };
  cv.onwheel = e => { e.preventDefault(); st.moved = true; zoomAt(st.s * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.offsetX, e.offsetY); };
  zoom.oninput = () => { st.moved = true; if (frame) zoomAt(+zoom.value, frame.W / 2, frame.H / 2); };
  $$('[data-pre]', root).forEach(b => b.onclick = () => { if (!frame) return; selectPreset(b.dataset.pre); st.pre = b.dataset.pre; $('[data-freeratio]', root).hidden = st.pre !== 'free'; layout(); fit(); draw(); });
  $('[data-freeratio]', root).hidden = st.pre !== 'free';
  $$('[data-fw],[data-fh]', root).forEach(i => i.oninput = () => { st.fw = Math.max(1, +$('[data-fw]', root).value || 1); st.fh = Math.max(1, +$('[data-fh]', root).value || 1); layout(); fit(); draw(); });
  $('[data-asis]', root).onclick = () => { WS.recent('images',srcUrl || src); setPath(path, srcUrl || src); closeLayer(); toast('Image added'); };
  btn.onclick = async () => {
    if (!frame || tainted || !img.naturalWidth) return;
    const p = PRESETS[st.pre]; let ow = p[2], oh = p[3];
    const sx = (frame.x - st.x) / st.s, sy = (frame.y - st.y) / st.s, sw = frame.w / st.s, sh = frame.h / st.s;
    if (!ow) { const m = Math.min(800, Math.max(sw, sh)); ow = Math.round(sw >= sh ? m : m * sw / sh); oh = Math.round(sw >= sh ? m * sh / sw : m); }
    remember(sx, sy, sw);
    const clear = !!(bg.comp && bg.o.bg.kind === 'none');   // background removed and left see-through: keep the transparency
    const c = document.createElement('canvas'); c.width = ow; c.height = oh; const x = c.getContext('2d'); if (!clear) { x.fillStyle = '#fff'; x.fillRect(0, 0, ow, oh); }
    if (bg.comp && !clear && (sx < 0 || sy < 0 || sx + sw > img.width || sy + sh > img.height)) {   // framed beyond the photo: the new background fills the gap
      const kd = bg.o.bg.kind; if (kd === 'blur' || kd === 'image') { x.filter = 'blur(12px)'; const k = Math.max(ow / bg.comp.width, oh / bg.comp.height); x.drawImage(bg.comp, (ow - bg.comp.width * k) / 2, (oh - bg.comp.height * k) / 2, bg.comp.width * k, bg.comp.height * k); x.filter = 'none'; } else WS.bgRemove.paintBg(x, ow, oh, bg.o); }
    x.imageSmoothingQuality = 'high'; x.drawImage(pix(), sx, sy, sw, sh, 0, 0, ow, oh);
    btn.disabled = true;
    btn.textContent = 'Saving…';
    let ref;
    try {
      const blob = await new Promise(resolve => c.toBlob(resolve, 'image/webp', .86));
      if (!blob) throw new Error('Could not encode crop');
      // Keep the cropped pixels in the profile if separate blob storage fails or stalls.
      let timer;
      try {
        ref = await Promise.race([WS.images.save(blob), new Promise((_, reject) => {
          timer = setTimeout(reject, 5000);
        })]);
      } catch {
        ref = clear ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .88);
        if (!ref.startsWith('data:image/')) throw new Error('Invalid crop');
      } finally { clearTimeout(timer); }
    } catch {
      err.textContent = 'Could not save this crop. Try uploading a local copy of the image.';
      btn.disabled = false;
      btn.textContent = 'Use image';
      return;
    }
    if (!root.isConnected || root.hidden || disposed) return;
    const extra = btn._extra || []; btn._extra = null;
    let meta = null; if (bg.comp) try { meta = await bgSaveMeta(sx / img.width, sy / img.height, sw / img.width, sh / img.height); } catch (e) { console.warn('background settings', e); }
    const old = U.get(S.page, path);
    WS.recent('images',ref);
    commit(pg => { U.set(pg, path, ref); extra.forEach(([p, r]) => U.set(pg, p, r)); }, {mirror:path});
    if (meta) setBgMeta(ref, meta); extra.forEach(([, r, m]) => m && setBgMeta(r, m)); pruneBgMeta([old]);
    closeLayer();
    toast(extra.length ? `Background applied to ${extra.length + 1} portraits` : bg.comp ? 'Image applied with its new background' : 'Crop applied');
  };
  /* ---- background remover ---- */
  const B$ = q => $(q, root), bg = {mask:null, comp:null, hold:false, tool:'', undo:[], o:{edge:0, hair:false, light:20, fx:{kind:'', amt:50}, bg:{kind:'grey'}}};
  const pix = () => (bg.comp && !bg.hold) ? bg.comp : (bg.o.bw && !bg.comp && !bg.hold) ? bwImg() : img;
  let bwC = null; const bwImg = () => { if (!bwC) { bwC = document.createElement('canvas'); bwC.width = img.naturalWidth; bwC.height = img.naturalHeight; const x = bwC.getContext('2d', {willReadFrequently:true}); x.drawImage(img, 0, 0); try { (WS.bgRemove ? WS.bgRemove.bw : bwPlain)(x, bwC.width, bwC.height); } catch (e) { return img; } } return bwC; };
  const bwPlain = (x, W, H) => { const id = x.getImageData(0, 0, W, H), d = id.data; for (let i = 0; i < d.length; i += 4) { let v = d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114; v = (v - 128) * 1.08 + 128; d[i] = d[i + 1] = d[i + 2] = v; } x.putImageData(id, 0, 0); };
  const hex = c => { const m = String(c || '').match(/\d+/g); return m && m.length >= 3 ? '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('') : ''; };
  const realCol = c => c && !/^#(ffffff|000000)$/i.test(c);
  const partyCol = hex(edgeColour), bgSt = B$('[data-bg-st]'), opts = B$('[data-bg-opts]'), go = B$('[data-bg-go]');
  // the background tools appear once the background is removed; everything else stays put so nothing jumps while you slide
  const setBgUI = on => { opts.hidden = !on; go.hidden = on; ['[data-bg-more]', '[data-bg-touchd]', '[data-bg-allsec]', '[data-bg-hold]'].forEach(q => { const e = B$(q); if (e) e.hidden = !on; }); if (!on && bg.tool) setTool(''); };
  if (realCol(partyCol)) { B$('[data-bgk=party]').hidden = false; B$('[data-bg-partysw]').style.background = partyCol; bg.o.bg = {kind:'party', colour:partyCol}; }
  else B$('[data-bgk=party]').hidden = true;
  setBgUI(false); go.disabled = false; bgSt.textContent = ''; B$('[data-bg-blurrow]').hidden = B$('[data-bg-tintrow]').hidden = true;
  B$('[data-bg-edge]').value = 0; B$('[data-bg-hair]').checked = false; B$('[data-bg-light]').value = 20; B$('[data-bg-fx]').value = ''; B$('[data-bg-fxamt]').hidden = true; B$('[data-bg-fxcolw]').hidden = true; B$('[data-bg-fxcol]').value = '#ffffff'; B$('[data-face]').disabled = false;
  $$('details.ws-bg-more', root).forEach(d => { d.open = false; }); B$('[data-bg-bw]').checked = B$('[data-bg-flip]').checked = false; B$('[data-bg-tpl]').hidden = true;
  try { B$('[data-bg-hq]').checked = localStorage.getItem('ws-bg-hq') === '1'; } catch (e) {}
  const isTpl = () => bg.o.bg.kind === 'image' && /^tpl:/.test(bg.o.bg.ref || '');
  const markBg = () => { $$('[data-bgk]', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.bgk === 'pres' ? isTpl() : b.dataset.bgk === 'image' ? bg.o.bg.kind === 'image' && !isTpl() : b.dataset.bgk === bg.o.bg.kind)));
    $$('[data-tpl]', root).forEach(b => b.setAttribute('aria-pressed', String(isTpl() && bg.o.bg.ref === 'tpl:' + b.dataset.tpl))); };
  const recompose = () => { if (!bg.mask) return; bg.comp = WS.bgRemove.compose(img, bg.mask, bg.o); markBg(); const pic = bg.o.bg.kind === 'image' || bg.o.bg.kind === 'blur'; B$('[data-bg-blurrow]').hidden = B$('[data-bg-tintrow]').hidden = !pic; if (frame) draw(); };
  const tintCol = () => realCol(partyCol) ? partyCol : B$('[data-bg-col]').value;
  B$('[data-bg-tintlab]').textContent = realCol(partyCol) ? 'Party colour' : 'Colour tint';
  const picOpts = () => ({blur:+B$('[data-bg-blur]').value, tint:+B$('[data-bg-tint]').value, colour:tintCol()});
  let rafC = 0; const later = () => { cancelAnimationFrame(rafC); rafC = requestAnimationFrame(recompose); };

  const whyFailed = e => { const t = String(e && (e.name + ' ' + e.message + ' ' + (e.code || ''))); console.error('background remover', e);
    return /Security|taint/i.test(t) ? 'This site blocks editing its pictures. Save the image to your device and upload it here.'
      : /nowasm/.test(t) ? 'This browser cannot run the background remover. Update iOS or try another browser.'
      : /memory|RangeError|Aborted/i.test(t) ? 'This device ran out of memory. Close other tabs, or crop a smaller part of the picture first, and try again.'
      : 'The background remover could not load. Check your connection and try again.'; };
  /* settings as stored: no images, only references */
  const settingsNow = () => { const b0 = bg.o.bg; return {hq:B$('[data-bg-hq]').checked, edge:bg.o.edge, hair:!!bg.o.hair, light:bg.o.light, bw:!!bg.o.bw, fx:Object.assign({}, bg.o.fx), bg:{kind:b0.kind, colour:b0.colour, blur:b0.blur, tint:b0.tint, ref:b0.ref, flip:!!b0.flip}}; };
  const setControls = o => { if (o.hq != null) B$('[data-bg-hq]').checked = !!o.hq; B$('[data-bg-bw]').checked = !!o.bw; B$('[data-bg-flip]').checked = !!(o.bg && o.bg.flip); bg.o = {edge:+o.edge || 0, hair:!!o.hair, bw:!!o.bw, light:o.light == null ? 20 : +o.light, fx:Object.assign({kind:'', amt:50}, o.fx || {}), bg:Object.assign({}, o.bg || {kind:'grey'})};
    B$('[data-bg-edge]').value = bg.o.edge; B$('[data-bg-hair]').checked = bg.o.hair; B$('[data-bg-light]').value = bg.o.light; B$('[data-bg-fx]').value = bg.o.fx.kind || ''; B$('[data-bg-fxamt]').value = bg.o.fx.amt; B$('[data-bg-fxcol]').value = bg.o.fx.colour || '#ffffff'; B$('[data-bg-fxamt]').hidden = !bg.o.fx.kind; B$('[data-bg-fxcolw]').hidden = bg.o.fx.kind !== 'glow';
    const b0 = bg.o.bg; if (b0.blur != null) B$('[data-bg-blur]').value = b0.blur; if (b0.tint != null) B$('[data-bg-tint]').value = b0.tint;
    if (b0.kind === 'colour' && b0.colour) { B$('[data-bg-col]').value = b0.colour; B$('[data-bg-colsw]').style.background = b0.colour; }
    if (b0.kind === 'party') b0.colour = realCol(partyCol) ? partyCol : b0.colour || '#3366cc';
    if (b0.kind === 'party' && !realCol(partyCol)) b0.kind = 'colour';
    if ((b0.kind === 'image' || b0.kind === 'blur') && b0.tint && realCol(partyCol)) b0.colour = partyCol; };
  const loadPic = async ref => { const u = /^tpl:/.test(ref || '') ? tplUrl(ref) : await WS.images.resolve(ref).catch(() => ''); if (!u) return null; const I = new Image(); I.src = u; try { await I.decode(); return I; } catch (e) { return null; } };
  const ensurePic = async () => { const b0 = bg.o.bg; if (b0.kind === 'image' && !b0.img) { const I = b0.ref && await loadPic(b0.ref); if (I) { b0.img = bg.lastPic = I; } else { bg.o.bg = Object.assign({kind:'blur'}, picOpts()); } } };
  const startBg = async b => {
    if (b && b.o) setControls(b.o); else if (b && b.bg) setControls(b);
    await go.onclick();
    if (b && b.touch && bg.mask) { const T = await loadPic(b.touch); if (T) { WS.bgRemove.touchFrom(bg.mask, T); } }
    if (b && b.crop && frame && img.width) { const c = b.crop; st.s = Math.max(+zoom.min, Math.min(+zoom.max, frame.w / (c.w * img.width))); st.x = frame.x - c.x * img.width * st.s; st.y = frame.y - c.y * img.height * st.s; st.moved = true; zoom.value = st.s; }
    await ensurePic(); recompose(); B$('.ws-bgrm').scrollIntoView({block:'nearest', behavior:'smooth'}); };
  go.onclick = async () => {
    if (!img.naturalWidth) return;
    if (tainted) { bgSt.textContent = 'This site blocks editing its pictures. Save the image to your device and upload it to remove the background.'; return; }
    go.disabled = true; bgSt.textContent = WS.bgRemove && WS.bgRemove.ready() ? 'Finding the person…' : 'Loading the background remover (first time only, about 11 MB)…';
    const hq = B$('[data-bg-hq]').checked;
    if (hq) bgSt.textContent = WS.bgRemove && WS.bgRemove.hqReady() ? 'Finding the person (high quality, up to 20 seconds)…' : 'Loading the high-quality remover (first time only, 45 MB)…';
    try { await needBgJs(); if (hq) await WS.bgRemove.loadHQ(p => { bgSt.textContent = `Loading the high-quality remover… ${Math.round(p * 100)}%`; }); if (hq) bgSt.textContent = 'Finding the person (high quality, up to 20 seconds)…';
      const m = await WS.bgRemove.mask(img, {hq}); if (disposed) return; bg.mask = m; bg.undo = []; B$('[data-tundo]').disabled = true; await ensurePic(); recompose(); setBgUI(true); bgSt.textContent = hq ? 'Background removed (high quality). Pick a new one below.' : 'Background removed. Pick a new one below.'; }
    catch (e) { go.disabled = false; bgSt.textContent = whyFailed(e); }
  };
  $$('[data-bgk]', root).forEach(b => b.onclick = e => { const k = b.dataset.bgk;
    if (k === 'pres') { const g = B$('[data-bg-tpl]'); g.hidden = !g.hidden; b.setAttribute('aria-expanded', String(!g.hidden)); if (!g.hidden && !isTpl()) B$('[data-tpl=p01]').click(); return; }
    if (k === 'image') { if (bg.lastPic && bg.o.bg.kind !== 'image') { bg.o.bg = Object.assign({kind:'image', img:bg.lastPic, ref:bg.lastPicRef}, picOpts()); later(); } else B$('[data-bg-file]').click(); return; }
    if (k === 'colour' && e.target.matches('[data-bg-col]')) return;
    if (k === 'blur') { bg.o.bg = Object.assign({kind:'blur'}, picOpts()); later(); return; }
    bg.o.bg = k === 'party' ? {kind:'party', colour:partyCol} : k === 'colour' ? {kind:'colour', colour:B$('[data-bg-col]').value} : {kind:k}; later(); });
  B$('[data-bg-col]').oninput = e => { B$('[data-bg-colsw]').style.background = e.target.value; bg.o.bg = {kind:'colour', colour:e.target.value}; later(); };
  B$('[data-bg-file]').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const I = new Image();
    I.onload = async () => { bg.lastPic = I; bg.o.bg = Object.assign({kind:'image', img:I}, picOpts()); later();
      try { const blob = await downscale(f, 1600); bg.lastPicRef = bg.o.bg.ref = await WS.images.save(blob); } catch (x) {} };   // kept so the background can be edited again
    I.src = URL.createObjectURL(f); };
  B$('[data-bg-blur]').oninput = B$('[data-bg-tint]').oninput = () => { if (bg.o.bg.kind === 'image' || bg.o.bg.kind === 'blur') { bg.o.bg = Object.assign({}, bg.o.bg, picOpts()); later(); } };
  B$('[data-bg-edge]').oninput = e => { bg.o.edge = +e.target.value; later(); };
  $$('[data-tpl]', root).forEach(b => b.onclick = async () => { const ref = 'tpl:' + b.dataset.tpl, I = await loadPic(ref); if (!I || disposed) return;
    if (!isTpl()) B$('[data-bg-blur]').value = 0;   // these are already soft
    bg.o.bg = Object.assign({kind:'image', img:I, ref, flip:B$('[data-bg-flip]').checked}, picOpts()); later(); });
  B$('[data-bg-flip]').onchange = e => { if (bg.o.bg.kind === 'image') { bg.o.bg = Object.assign({}, bg.o.bg, {flip:e.target.checked}); later(); } };
  B$('[data-bg-hq]').onchange = async e => { try { localStorage.setItem('ws-bg-hq', e.target.checked ? '1' : '0'); } catch (x) {}
    if (!bg.mask || disposed) return; const keep = bg.mask.touch; await go.onclick(); if (bg.mask && keep && keep.length === bg.mask.touch.length) { bg.mask.touch.set(keep); recompose(); } };
  B$('[data-bg-bw]').onchange = e => { if (tainted) { e.target.checked = false; bgSt.textContent = 'This site blocks editing its pictures. Save the image to your device and upload it here.'; return; } bg.o.bw = e.target.checked; if (bg.comp) later(); else if (frame) draw(); };
  B$('[data-bg-hair]').onchange = e => { bg.o.hair = e.target.checked; if (e.target.checked) bgSt.textContent = 'Fine hair works best where the hair stands out from the old background.'; later(); };
  B$('[data-bg-light]').oninput = e => { bg.o.light = +e.target.value; later(); };
  const fxNow = () => ({kind:B$('[data-bg-fx]').value, amt:+B$('[data-bg-fxamt]').value, colour:B$('[data-bg-fxcol]').value});
  const fxShow = () => { const k = B$('[data-bg-fx]').value; B$('[data-bg-fxamt]').hidden = !k; B$('[data-bg-fxcolw]').hidden = k !== 'glow'; };
  B$('[data-bg-fx]').onchange = e => { if (e.target.value === 'glow' && B$('[data-bg-fxcol]').value === '#ffffff' && realCol(partyCol)) B$('[data-bg-fxcol]').value = partyCol;   // a glow starts in the party colour
    bg.o.fx = fxNow(); fxShow(); later(); };
  B$('[data-bg-fxcol]').oninput = () => { bg.o.fx = fxNow(); later(); };
  B$('[data-bg-fxamt]').oninput = () => { bg.o.fx = fxNow(); later(); };
  const hold = on => { bg.hold = on; if (frame) draw(); }, hb = B$('[data-bg-hold]');
  hb.onpointerdown = e => { e.preventDefault(); hold(true); }; hb.onpointerup = hb.onpointerleave = hb.onpointercancel = () => hold(false);
  B$('[data-bg-off]').onclick = () => { bg.mask = bg.comp = null; setTool(''); setBgUI(false); go.disabled = false; bgSt.textContent = ''; draw(); };
  /* touch-up brush */
  const setTool = t => { bg.tool = bg.tool === t ? '' : t; $$('[data-tool]', root).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tool === bg.tool))); box.classList.toggle('ws-painting', !!bg.tool); if (!bg.tool) { bg.cursor = null; if (frame) draw(); } };
  $$('[data-tool]', root).forEach(b => b.onclick = () => setTool(b.dataset.tool));
  B$('[data-tundo]').onclick = () => { const u = bg.undo.pop(); if (u && bg.mask) { bg.mask.touch.set(u); later(); } B$('[data-tundo]').disabled = !bg.undo.length; };
  let last = null;
  const toMask = e => ({x:(e.offsetX - st.x) / st.s * bg.mask.w / img.width, y:(e.offsetY - st.y) / st.s * bg.mask.h / img.height, r:+B$('[data-brush]').value / st.s * bg.mask.w / img.width});
  st.brush = (kind, e, n) => {
    if (!bg.tool || !bg.mask) return false;
    bg.cursor = {x:e.offsetX, y:e.offsetY};
    if (kind === 'hover') { draw(); return false; }
    if (kind === 'down') { if (n === 1) { bg.undo.push(Float32Array.from(bg.mask.touch)); if (bg.undo.length > 20) bg.undo.shift(); B$('[data-tundo]').disabled = false; last = toMask(e); WS.bgRemove.paint(bg.mask, last.x, last.y, last.r, bg.tool === 'restore' ? 1 : -1); later(); } else last = null; return true; }
    if (kind === 'move') { if (n !== 1 || !last) { draw(); return false; } const p = toMask(e), d = Math.hypot(p.x - last.x, p.y - last.y), steps = Math.max(1, Math.ceil(d / Math.max(1, p.r / 3)));
      for (let k = 1; k <= steps; k++) WS.bgRemove.paint(bg.mask, last.x + (p.x - last.x) * k / steps, last.y + (p.y - last.y) * k / steps, p.r, bg.tool === 'restore' ? 1 : -1);
      last = p; later(); return true; }
    if (kind === 'up') { last = null; return false; }
    return false; };
  st.under = x => { if (!bg.comp || bg.hold) return; const kd = bg.o.bg.kind; if (kd === 'none') return;
    if (kd === 'blur' || kd === 'image') { x.save(); x.filter = 'blur(12px)'; x.drawImage(bg.comp, st.x - img.width * st.s * .5, st.y - img.height * st.s * .5, img.width * st.s * 2, img.height * st.s * 2); x.restore(); }
    else WS.bgRemove.paintBg(x, frame.W, frame.H, bg.o); };
  st.overlay = x => { if (!bg.tool || !bg.cursor) return; x.strokeStyle = bg.tool === 'restore' ? '#14866d' : '#d73333'; x.lineWidth = 2; x.beginPath(); x.arc(bg.cursor.x, bg.cursor.y, +B$('[data-brush]').value, 0, Math.PI * 2); x.stroke(); };
  /* automatic framing: face width and eye height as on Wikipedia portraits */
  const frameFace = async (quiet) => {
    await needBgJs(); const F = await WS.bgRemove.face(img); if (!F) { if (!quiet) bgSt.textContent = 'No face found in this picture.'; return false; }
    const r = WS.bgRemove.frameFor(F, frame.w / frame.h), IW = img.naturalWidth, IH = img.naturalHeight;
    if (!bg.comp) { const k = Math.min(1, IW / r.sw, IH / r.sh); if (k < 1) { const cx = r.sx + r.sw / 2, ey = r.sy + r.sh * .4; r.sw *= k; r.sh *= k; r.sx = cx - r.sw / 2; r.sy = ey - r.sh * .4; }   // keep inside the photo when nothing fills beyond it
      r.sx = Math.max(0, Math.min(IW - r.sw, r.sx)); r.sy = Math.max(0, Math.min(IH - r.sh, r.sy)); }
    const ns = frame.w / r.sw; zoom.max = Math.max(+zoom.max, ns * 1.5); zoom.min = Math.min(+zoom.min, ns * .5);
    st.s = ns; st.x = frame.x - r.sx * ns; st.y = frame.y - r.sy * ns; st.moved = true; zoom.value = ns; draw(); return true; };
  B$('[data-face]').onclick = async e => { const b = e.currentTarget; if (!img.naturalWidth || tainted) return; b.disabled = true; const prev = bgSt.textContent; bgSt.textContent = WS.bgRemove && WS.bgRemove.ready() ? 'Finding the face…' : 'Loading the face finder (first time only)…';
    try { if (await frameFace()) bgSt.textContent = prev || 'Framed to match a Wikipedia portrait.'; } catch (x) { bgSt.textContent = whyFailed(x); } b.disabled = false; };
  /* saved background presets (kept in the profile, so they sync) */
  const drawPresets = () => { const L = (S.profile.bgPresets || []);
    B$('[data-bg-presets]').innerHTML = (L.length ? '<span class="ws-note">Saved:</span>' : '') + L.map((p, i) => `<span class="ws-bg-chip"><button type="button" data-bgp="${i}">${esc(p.name)}</button><button type="button" class="ws-bg-chipx" data-bgpx="${i}" aria-label="Delete ${esc(p.name)}">×</button></span>`).join('')
      + `<button type="button" class="ws-mini" data-bgpsave>+ Save these settings</button><span class="ws-bg-pname" hidden><input class="ws-in" data-bgpname maxlength="30" placeholder="Name, e.g. Blue blur" aria-label="Preset name"><button type="button" class="ws-mini" data-bgpok>Save</button></span>`; };
  B$('[data-bg-presets]').onclick = async e => { const t = e.target.closest('button'); if (!t) return;
    if (t.matches('[data-bgpsave]')) { t.hidden = true; const w = B$('.ws-bg-pname'); w.hidden = false; B$('[data-bgpname]').focus(); return; }
    if (t.matches('[data-bgpok]')) { const n = B$('[data-bgpname]').value.trim(); if (!n) return; const o = settingsNow(); if (o.bg.kind === 'party') o.bg.colour = ''; S.profile.bgPresets = (S.profile.bgPresets || []).filter(p => p.name !== n).concat({name:n, o}); markDirty(); drawPresets(); toast(`Saved “${n}”`); return; }
    if (t.matches('[data-bgpx]')) { S.profile.bgPresets.splice(+t.dataset.bgpx, 1); markDirty(); drawPresets(); return; }
    if (t.matches('[data-bgp]')) { const p = S.profile.bgPresets[+t.dataset.bgp]; if (!p) return; setControls(JSON.parse(JSON.stringify(p.o))); await ensurePic(); recompose(); } };
  B$('[data-bg-presets]').onkeydown = e => { if (e.key === 'Enter' && e.target.matches('[data-bgpname]')) { e.preventDefault(); B$('[data-bgpok]').click(); } };
  drawPresets();
  /* what is kept with a finished image: the untouched photo, the settings, the crop and any touch-up */
  const bgSaveMeta = async (cx, cy, cw, ch) => {
    let orig = bgo && bgo.orig || (/^(https?:|idb:|File:)/i.test(srcUrl || '') ? srcUrl : /^(https?:|File:)/i.test(src) ? src : null);
    if (!orig) orig = await WS.images.save(await (await fetch(src)).blob());
    const tb = await WS.bgRemove.touchToBlob(bg.mask), touch = tb ? await WS.images.save(tb) : null;
    return {orig, o:settingsNow(), crop:{x:cx, y:cy, w:cw, h:ch}, pre:st.pre, touch};
  };
  /* apply these settings to the other portraits in the same infobox, each with its own party colour */
  B$('[data-bg-all]').onclick = async () => {
    if (!bg.mask || disposed) return; const all = B$('[data-bg-all]'), match = B$('[data-bg-match]').checked; all.disabled = btn.disabled = true;
    const pat = p => p.replace(/\.\d+(?=\.|$)/g, '.#'), me = pat(path), seen = new Set([path]);
    const targets = [...document.querySelectorAll('#ws-page [data-img], .ws-page [data-img], [data-img]')].filter(t => { const p = t.dataset.img; if (seen.has(p) || pat(p) !== me || t.dataset.ratio === 'flag') return false; seen.add(p); return true; });
    const extra = [], ratioNow = frame.w / frame.h, P0 = PRESETS[st.pre] || PRESETS.portrait;
    let ow = P0[2] || 400, oh = P0[3] || Math.round(400 / ratioNow);
    try {
      if (match) await frameFace(true);
      for (let i = 0; i < targets.length; i++) { const t = targets[i], tp = t.dataset.img; bgSt.textContent = `Working on portrait ${i + 2} of ${targets.length + 1}…`;
        try {
          const cur = U.get(S.page, tp) ?? $('img[data-ref]', t)?.dataset.ref; if (!cur) continue;
          const m0 = bgMeta(cur), source = m0 ? m0.orig : cur, u = await WS.images.resolve(source); if (!u) continue;
          const I = new Image(); if (/^(https?:)?\/\//i.test(u)) I.crossOrigin = 'anonymous'; I.src = u; await I.decode();
          const M = await WS.bgRemove.mask(I, {hq:B$('[data-bg-hq]').checked}), pc = t.closest('.wpic,[style*="border-bottom"]'), pcol = pc ? hex(getComputedStyle(pc).borderBottomColor) : '';
          const o = JSON.parse(JSON.stringify(settingsNow())); o.bg.img = bg.o.bg.img; if (realCol(pcol)) { if (o.bg.kind === 'party' || o.bg.tint) o.bg.colour = pcol; } else if (o.bg.kind === 'party') o.bg.kind = 'grey';
          const comp = WS.bgRemove.compose(I, M, o); let r;
          const F = match ? await WS.bgRemove.face(I) : null;
          if (F) { const q = WS.bgRemove.frameFor(F, ratioNow); r = {x:q.sx, y:q.sy, w:q.sw, h:q.sh}; }
          else if (m0 && m0.crop) r = {x:m0.crop.x * I.naturalWidth, y:m0.crop.y * I.naturalHeight, w:m0.crop.w * I.naturalWidth, h:m0.crop.h * I.naturalHeight};
          else { const W0 = I.naturalWidth, H0 = I.naturalHeight; let w = W0, h = w / ratioNow; if (h > H0) { h = H0; w = h * ratioNow; } r = {x:(W0 - w) / 2, y:(H0 - h) * .15, w, h}; }
          const c = document.createElement('canvas'); c.width = ow; c.height = oh; const x = c.getContext('2d'), clear = o.bg.kind === 'none';
          // anything outside the photo (when framing zooms out) gets the same background
          if (!clear) { if (o.bg.kind === 'blur' || o.bg.kind === 'image') { x.filter = 'blur(12px)'; const k = Math.max(ow / comp.width, oh / comp.height); x.drawImage(comp, (ow - comp.width * k) / 2, (oh - comp.height * k) / 2, comp.width * k, comp.height * k); x.filter = 'none'; } else WS.bgRemove.paintBg(x, ow, oh, o); }
          x.imageSmoothingQuality = 'high'; x.drawImage(comp, r.x, r.y, r.w, r.h, 0, 0, ow, oh);
          const blob = await new Promise(res => c.toBlob(res, clear ? 'image/png' : 'image/webp', .88)); const ref = await WS.images.save(blob).catch(() => c.toDataURL(clear ? 'image/png' : 'image/jpeg', .88));
          extra.push([tp, ref, {orig:source, o:Object.assign(o, {bg:Object.assign({}, o.bg, {img:undefined})}), crop:{x:r.x / I.naturalWidth, y:r.y / I.naturalHeight, w:r.w / I.naturalWidth, h:r.h / I.naturalHeight}, pre:st.pre, touch:null}]);
        } catch (x) { console.warn('apply to all', tp, x); }
      }
      btn._extra = extra; btn.disabled = false; await btn.onclick();
      const missed = targets.length - extra.length; if (missed > 0) setTimeout(() => toast(`${missed} portrait${missed > 1 ? 's' : ''} could not be changed (the picture's site blocks editing — upload a copy)`), 1600);
    } catch (x) { bgSt.textContent = whyFailed(x); all.disabled = btn.disabled = false; }
  };
  let disposed = false;
  // the window changing size (it widens into two columns on a computer) refits the picture until you've moved or zoomed it yourself
  const observer = new ResizeObserver(() => { if (img.complete && img.width) { const old = frame; layout(); if (!st.moved) fit(); else if (old) { st.x += (frame.W - old.W) / 2; st.y += (frame.H - old.H) / 2; } draw(); } });
  observer.observe(box);
  return () => {
    disposed = true;
    observer.disconnect();
    if (!srcUrl && src.startsWith('blob:')) URL.revokeObjectURL(src);
    img.onload = img.onerror = null;
  };
}

/* =================== image viewer (Wikipedia's MediaViewer: full-screen, zoom, pan, next/previous) =================== */
const viewable = im => im && im.naturalWidth > 0 && im.getBoundingClientRect().width >= 36 && !im.closest('.ws-chamber');
const hiRes = src => {
  if (!src) return src;
  if (/Special:FilePath/.test(src)) return src.replace(/([?&])width=\d+/, '$1width=1600');
  return src.replace(/\/(\d+)px-([^/]+)$/, (m, w, f) => `/${Math.max(1280, +w)}px-${f}`);
};
const caption = im => { const a = im.getAttribute('alt'); if (a) return a; const s = decodeURIComponent((im.currentSrc || im.src).split('?')[0].split('/').pop() || '').replace(/^\d+px-/, '').replace(/_/g, ' '); return s.replace(/\.(jpe?g|png|svg|webp|gif)(\.png)?$/i, ''); };
function openViewer(start) {
  const imgs = $$('#ws-article img').filter(viewable);
  let i = Math.max(0, imgs.indexOf(start)), z = 1, x = 0, y = 0;
  const ov = el('div', {class:'ws-mv', role:'dialog', 'aria-label':'Image viewer', tabindex:'-1'});
  ov.innerHTML = `<div class="ws-mv-top"><span class="ws-mv-t"></span><span class="ws-mv-tools"><button type="button" data-z="-1" aria-label="Zoom out">−</button><button type="button" data-z="0" aria-label="Reset zoom">1:1</button><button type="button" data-z="1" aria-label="Zoom in">+</button><button type="button" data-x aria-label="Close">✕</button></span></div><div class="ws-mv-stage"><img alt=""></div><button type="button" class="ws-mv-nav prev" aria-label="Previous image">‹</button><button type="button" class="ws-mv-nav next" aria-label="Next image">›</button><div class="ws-mv-cap"><b class="ws-mv-c"></b><span class="ws-mv-n"></span></div>`;
  document.body.appendChild(ov); document.body.classList.add('ws-mv-open');
  const img = $('.ws-mv-stage img', ov), stage = $('.ws-mv-stage', ov);
  const apply = (anim) => { img.style.transition = anim ? 'transform .18s ease' : 'none'; img.style.transform = `translate(${x}px,${y}px) scale(${z})`; stage.classList.toggle('zoomed', z > 1.01); };
  const zoomAt = (nz, cx, cy, anim) => { nz = Math.max(1, Math.min(8, nz)); const r = stage.getBoundingClientRect(), ox = cx - r.left - r.width / 2, oy = cy - r.top - r.height / 2; x = ox - (ox - x) * nz / z; y = oy - (oy - y) * nz / z; z = nz; if (z === 1) { x = 0; y = 0; } apply(anim); };
  const show = k => { i = (k + imgs.length) % imgs.length; const s = imgs[i]; z = 1; x = 0; y = 0; apply(); img.src = s.currentSrc || s.src; const hr = hiRes(img.src); if (hr !== img.src) { const pre = new Image(); pre.onload = () => { if (imgs[i] === s) img.src = hr; }; pre.src = hr; } const c = caption(s); $('.ws-mv-t', ov).textContent = c; $('.ws-mv-c', ov).textContent = c; $('.ws-mv-n', ov).textContent = imgs.length > 1 ? `${i + 1} of ${imgs.length}` : ''; $$('.ws-mv-nav', ov).forEach(b => b.hidden = imgs.length < 2); };
  const close = () => { ov.remove(); document.body.classList.remove('ws-mv-open'); document.removeEventListener('keydown', key, true); };
  const key = e => { if (e.key === 'Escape') { e.stopPropagation(); close(); } else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1); else if (e.key === '+' || e.key === '=') zoomAt(z * 1.5, innerWidth / 2, innerHeight / 2, 1); else if (e.key === '-') zoomAt(z / 1.5, innerWidth / 2, innerHeight / 2, 1); };
  document.addEventListener('keydown', key, true);
  $('[data-x]', ov).onclick = close;
  $('.prev', ov).onclick = () => show(i - 1); $('.next', ov).onclick = () => show(i + 1);
  $$('[data-z]', ov).forEach(b => b.onclick = () => { const d = +b.dataset.z; zoomAt(d ? z * (d > 0 ? 1.6 : 1 / 1.6) : 1, innerWidth / 2, innerHeight / 2, 1); });
  stage.addEventListener('wheel', e => { e.preventDefault(); zoomAt(z * (e.deltaY < 0 ? 1.15 : 1 / 1.15), e.clientX, e.clientY); }, {passive:false});
  stage.addEventListener('dblclick', e => zoomAt(z > 1.01 ? 1 : 2.5, e.clientX, e.clientY, 1));
  const pts = new Map(); let pinch = null, moved = false, tapT = 0;
  stage.addEventListener('pointerdown', e => { stage.setPointerCapture(e.pointerId); pts.set(e.pointerId, {x:e.clientX, y:e.clientY}); moved = false; if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = {d:Math.hypot(a.x - b.x, a.y - b.y), z}; } });
  stage.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const p = pts.get(e.pointerId), nx = e.clientX, ny = e.clientY; if (Math.hypot(nx - p.x, ny - p.y) > 3) moved = true;
    if (pts.size === 1 && z > 1.01) { x += nx - p.x; y += ny - p.y; apply(); }
    pts.set(e.pointerId, {x:nx, y:ny});
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()]; zoomAt(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2); } });
  const up = e => { const p = pts.get(e.pointerId); pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
    if (!moved && e.pointerType !== 'mouse' && p) { const now = Date.now(); if (now - tapT < 300) zoomAt(z > 1.01 ? 1 : 2.5, p.x, p.y, 1); tapT = now; }
    if (!moved && e.pointerType === 'mouse' && e.target === stage) close(); };
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  let sx = null; stage.addEventListener('touchstart', e => { sx = e.touches.length === 1 && z <= 1.01 ? e.touches[0].clientX : null; }, {passive:true});
  stage.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 60) show(i + (dx < 0 ? 1 : -1)); sx = null; });
  show(i); ov.focus();
}
WS.openViewer = openViewer;

/* =================== result sliders (Edit mode, election pages) =================== */
const SL = {federal:{v:'primaryVotes', p:'primaryPct', t:'tpp', lab:'TPP'}, state:{v:'primaryVotes', p:'primaryPct', t:'tpp', lab:'TPP'}, byelection:{v:'votes', p:'pct', t:'tcpPct', lab:'TCP'}};
let slideDrag = null;
function renderSliders() {
  const box = $('#ws-sliders'); if (!box) return;
  const K = SL[S.page.type];
  if (!K || S.page.variant === 'super' || S.page.variant === 'halfsenate') { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  const d = S.page.data, c = ctx(), cs = d.candidates || [];
  const pr = cs.map((x, i) => ({x, i, p:WS.effPct(d, x, K.v, K.p)})).filter(o => o.p != null);
  const tp = cs.map((x, i) => ({x, i, t:U.num(x[K.t])})).filter(o => o.t != null && (S.page.type !== 'byelection' || o.x.finalist));
  const name = x => U.text(x.partyName || c.pname(x.party)) || U.text(x.name);
  const one = (path, i, val, min, max, label, col, extra = '') => `<div class="ws-sl"><label for="sl-${path}"><i style="background:${esc(col)}"></i>${esc(label)}</label><input id="sl-${path}" type="range" min="${min}" max="${max}" step="0.01" value="${val}" data-sl="${path}" style="accent-color:${esc(col)}"><output data-out="${path}">${val.toFixed(2)}%</output>${extra}</div>`;
  let h = `<div class="ws-sl-h"><b>Results sliders</b><span class="ws-note">Drag to change; other parties rebalance${S.page.type === 'federal' && d.seatModel !== false && WS.modelOK && WS.modelOK(S.page).ok ? ' and seats follow the vote' : ' (seats are not modelled for this election)'}.</span><button type="button" class="ws-mini" data-slx>${box.classList.contains('min') ? 'Show' : 'Hide'}</button></div><div class="ws-sl-b">`;
  if (pr.length) h += `<div class="ws-sl-g"><div class="ws-sl-t">Primary vote</div>${pr.map(o => one(`data.candidates.${o.i}.${K.p}`, o.i, o.p, 0, 70, name(o.x), c.pcol(o.x.party, o.x.color), o.x.lock ? ' 🔒' : '')).join('')}</div>`;
  if (tp.length >= 1) { const o = tp[0]; h += `<div class="ws-sl-g"><div class="ws-sl-t">${K.lab}${tp[1] ? ` · ${esc(name(o.x))} v ${esc(name(tp[1].x))}` : ''}</div>${one(`data.candidates.${o.i}.${K.t}`, o.i, o.t, 25, 75, name(o.x), c.pcol(o.x.party, o.x.color))}${S.page.type === 'federal' && d.seatModel !== false && WS.modelOK && WS.modelOK(S.page).ok ? `<div class="ws-note" data-seatsout></div>` : ''}</div>`; }
  if (!pr.length && !tp.length) h += '<p class="ws-note">Enter percentages (or votes and Formal votes) to use the sliders.</p>';
  box.innerHTML = h + '</div>';
  seatNote();
}
function seatNote() {
  const n = $('#ws-sliders [data-seatsout]'); if (!n) return;
  const cs = S.page.data.candidates || [], seats = cs.filter(c => U.num(c.seatsWon) != null).slice(0, 2).map(c => `${U.text(c.partyName || WS.parties.name(S.profile, c.party))} ${U.num(c.seatsWon)}`);
  n.textContent = seats.length ? 'Seats: ' + seats.join(' · ') : '';
}
let slPending = null;
document.addEventListener('input', e => {
  const r = e.target.closest && e.target.closest('[data-sl]'); if (!r) return;
  if (!slPending) requestAnimationFrame(() => { const x = slPending; slPending = null; if (x) slideStep(x); });
  slPending = r;
});
function slideStep(r) {
  const path = r.dataset.sl;
  if (!slideDrag || slideDrag.path !== path) { S.hist.push(S.page.id, U.clone(snap())); slideDrag = {path, base:U.clone(S.page.data)}; }
  S.page.data = U.clone(slideDrag.base);
  (S.page.data.candidates || []).forEach((c, k) => c._i = k);
  U.set(S.page, path, (+r.value).toFixed(2));
  WS.rebalance(S.page, path, slideDrag.base);
  renderArticle();
  // keep the panel (the thumb is mid-drag): just move the other sliders and read-outs
  $$('#ws-sliders [data-sl]').forEach(x => { const K = SL[S.page.type], m = /candidates\.(\d+)\.(\w+)$/.exec(x.dataset.sl), cnd = (S.page.data.candidates || []).find(c => c._i === +m[1]) || {}; const v = m[2] === K.p ? WS.effPct(S.page.data, cnd, K.v, K.p) : U.num(cnd[m[2]]); if (v != null) { if (x !== r) x.value = v; const o = $(`#ws-sliders [data-out="${CSS.escape(x.dataset.sl)}"]`); if (o) o.textContent = v.toFixed(2) + '%'; } });
  seatNote();
}
document.addEventListener('change', e => {
  if (!e.target.closest || !e.target.closest('[data-sl]')) return;
  if (slPending) { const x = slPending; slPending = null; slideStep(x); }
  (S.page.data.candidates || []).forEach(c => delete c._i);
  slideDrag = null; S.page.updated = new Date().toISOString(); markDirty(); renderAll();
});
document.addEventListener('click', e => { if (e.target.closest('[data-slx]')) { const b = $('#ws-sliders'); b.classList.toggle('min'); renderSliders(); } });

/* =================== live Wikipedia importer ("Grab & Edit") =================== */
function openGrab(q) { const g = $('#ws-grab'); g.hidden = false; const i = $('#ws-grab-in'); if (q) { i.value = q; grabSearch(); } setTimeout(() => i.focus(), 20); }
async function grabSearch() {
  const q = $('#ws-grab-in').value.trim(), R = $('#ws-grab-res'); if (!q) return;
  R.innerHTML = '<p class="ws-note">Searching Wikipedia…</p>';
  try { const r = await WS.wiki.search(q, 8); R.innerHTML = r.length ? `<ul class="ws-list">${r.map(x => `<li tabindex="0" data-t="${esc(x.title)}"><span>${esc(x.title)}<small>${esc(x.desc)}</small></span></li>`).join('')}</ul>` : '<p class="ws-note">No articles found.</p>'; }
  catch (e) { R.innerHTML = `<p class="ws-err">Wikipedia is unreachable: ${esc(e.message)}</p>`; }
}
async function grabArticle(title) {
  const R = $('#ws-grab-res'); R.innerHTML = `<p class="ws-note">Fetching “${esc(title)}”…</p>`;
  let src; try { src = await WS.wiki.wikitext(title); } catch (e) { R.innerHTML = `<p class="ws-err">${esc(e.message)}</p>`; return; }
  const ib = WS.wt.infobox(src), tb = WS.wt.wikitable(src);
  if (!ib && !tb) { R.innerHTML = '<p class="ws-note">No infobox or wikitable found in that article.</p>'; return; }
  R.innerHTML = `<div class="ws-row">${ib ? `<button type="button" class="ws-btn ws-primary" data-imp="ib">Import {{${esc(ib.name)}}}</button>` : ''}${tb ? `<button type="button" class="ws-btn" data-imp="tb">Import first wikitable (${tb.rows.length} rows)</button>` : ''}</div>`;
  R.querySelector('[data-imp="ib"]') && (R.querySelector('[data-imp="ib"]').onclick = () => importInfobox(title, ib));
  R.querySelector('[data-imp="tb"]') && (R.querySelector('[data-imp="tb"]').onclick = () => importTable(title, tb));
}
const C = v => WS.wt.clean(v), F = v => WS.wt.file(v);
const leadFrom = title => `<b>${esc(title)}</b> — imported from Wikipedia. Edit this lead paragraph.`;
function addPage(pg) { S.profile.pages.push(pg); S.profile.activePageId = pg.id; S.page = pg; markDirty(); renderAll(); window.scrollTo(0, 0); }
function importInfobox(title, ib) {
  const P = ib.params, n = ib.name.toLowerCase(), p = S.profile;
  let pg;
  const colorOf = v => v ? '#' + String(v).replace(/^#/, '').trim() : '';
  if (/election|referendum/.test(n)) {
    const isBy = /by-election|by election/i.test(title);
    const AUST = Object.entries(WS_AU.states).find(([k, s]) => title.includes(s.name));
    const type = isBy ? 'byelection' : AUST ? 'state' : 'federal';
    pg = WS.pages.make(p, type, type === 'byelection' ? 'nonclassic' : type === 'state' ? (WS_AU.states[AUST[0]].house === 'unicameral' ? 'unicameral' : 'bicameral') : 'standard', {irl:false, state:AUST && AUST[0]});
    const d = pg.data; pg.title = C(P.election_name) || title; pg.lead = leadFrom(title);
    d.prev = C(P.previous_election || P.previous_year); d.next = C(P.next_election || P.next_year); d.date = C(P.election_date); d.registered = C(P.registered); d.turnout = C(P.turnout);
    if (P.seats_for_election) d.scope = C(P.seats_for_election);
    const cands = [];
    for (let i = 1; i <= 12; i++) {
      const nm = C(P['leader' + i] || P['candidate' + i] || P['nominee' + i]); if (!nm && !P['party' + i]) continue;
      const party = C(P['party' + i]); const k = matchParty(party) || 'ind';
      const base = type === 'byelection' ? WS.tplNew.bycand() : WS.tplNew.candidate();
      Object.assign(base, {name:nm, party:k, color:colorOf(P['colour' + i] || P['color' + i]), img:F(P['image' + i]), partyName:party && WS.parties.name(p, k) !== party ? party : ''});
      if (type === 'byelection') Object.assign(base, {votes:C(P['popular_vote' + i]), pct:C(P['percentage' + i]).replace('%', ''), swing:C(P['swing' + i]).replace(/[^\d.\-−▲▼]/g, '').replace('▲', '').replace('▼', '-'), tcpPct:C(P['2pp' + i] || P['tcp' + i]).replace('%', ''), finalist:!!(P['2pp' + i] || P['tcp' + i])});
      else Object.assign(base, {leaderSince:C(P['leader_since' + i]), leaderSeat:C(P['leaders_seat' + i]), lastElection:C(P['last_election' + i]), seatsBefore:C(P['seats_before' + i]), seatsWon:C(P['seats' + i]), primaryVotes:C(P['popular_vote' + i]), primaryPct:C(P['percentage' + i]).replace('%', ''), primarySwing:swingNum(P['swing' + i]), tpp:C(P['2pp' + i] || P['tpp' + i]).replace('%', ''), tppSwing:swingNum(P['2pp_swing' + i] || P['tpp_swing' + i])});
      cands.push(base);
    }
    if (cands.length) { d.candidates = cands; d.candidates[0].won = !isBy; }
    d.others = [];
    d.before = {name:C(P.before_election), party:matchParty(C(P.before_party)) || 'ind'}; d.after = {name:C(P.after_election), party:matchParty(C(P.after_party)) || 'ind'};
    if (d.map) { d.map.caption = C(P.map_caption); if (P.map_image || P.map) d.map.customImage = F(P.map_image || P.map); }
  } else if (/officeholder|politician|prime minister|president|royalty|monarch|governor|minister|senator|member of parliament|mp/.test(n)) {
    pg = WS.pages.make(p, 'officeholder', /royalty|monarch|governor/.test(n) ? 'monarch' : 'pm', {});
    const d = pg.data; pg.title = title.replace(/\s*\(.*\)$/, ''); pg.lead = leadFrom(pg.title);
    Object.assign(d, {honPre:C(P['honorific-prefix'] || P.honorific_prefix), name:C(P.name) || pg.title, honSuf:C(P['honorific-suffix'] || P.honorific_suffix), img:F(P.image), caption:C(P.caption), party:matchParty(C(P.party))});
    d.offices = [];
    for (let i = 0; i <= 15; i++) {
      const s = i ? String(i) : ''; const t = C(P['office' + s] || P['title' + s]) || (P['constituency_mp' + s] ? 'Member of the Australian Parliament for ' + C(P['constituency_mp' + s]) : '');
      if (!t) continue; const rows = [];
      [['monarch', 'Monarch'], ['governor_general', 'Governor-General'], ['primeminister', 'Prime Minister'], ['premier', 'Premier'], ['deputy', 'Deputy'], ['predecessor', 'Preceded by'], ['successor', 'Succeeded by']].forEach(([k, l]) => { if (P[k + s]) rows.push({label:l, value:C(P[k + s])}); });
      d.offices.push({title:t, start:C(P['term_start' + s]), end:C(P['term_end' + s]), party:d.party, rows});
    }
    const pr = []; [['birth_name', 'Born'], ['birth_date', 'Born'], ['birth_place', 'Birthplace'], ['death_date', 'Died'], ['death_place', 'Place of death'], ['party', 'Political party'], ['spouse', 'Spouse'], ['children', 'Children'], ['alma_mater', 'Alma mater'], ['education', 'Education'], ['occupation', 'Occupation'], ['profession', 'Profession'], ['signature', null]].forEach(([k, l]) => { if (P[k] && l) pr.push(Object.assign({label:l, value:C(P[k])}, k === 'party' ? {party:d.party} : {})); });
    d.secs = [{header:'Personal details', rows:pr}];
  } else if (/country|former country|sovereign state/.test(n)) {
    pg = WS.pages.make(p, 'country', 'commonwealth', {});
    const d = pg.data; pg.title = C(P.common_name) || title; pg.lead = leadFrom(title);
    Object.assign(d, {longName:C(P.conventional_long_name) || title, shortName:C(P.common_name), flag:F(P.image_flag), coat:F(P.image_coat || P.symbol), motto:C(P.national_motto), anthem:C(P.national_anthem), map:F(P.image_map), mapCaption:C(P.map_caption)});
    const gov = [{label:'', value:C(P.government_type)}]; for (let i = 1; i <= 8; i++) if (P['leader_title' + i]) gov.push({label:C(P['leader_title' + i]), value:C(P['leader_name' + i])});
    d.secs = [{header:null, rows:[['capital', 'Capital'], ['largest_city', 'Largest city'], ['official_languages', 'Official languages'], ['demonym', 'Demonym']].filter(([k]) => P[k]).map(([k, l]) => ({label:l, value:C(P[k])}))}, {header:'Government', rows:gov}, {header:'Legislature', rows:[['legislature', 'Legislature'], ['upper_house', 'Upper house'], ['lower_house', 'Lower house']].filter(([k]) => P[k]).map(([k, l]) => ({label:l, value:C(P[k])}))}, {header:null, rows:[['area_km2', 'Area (km²)'], ['population_estimate', 'Population'], ['gdp_nominal', 'GDP (nominal)'], ['currency', 'Currency'], ['time_zone', 'Time zone'], ['drives_on', 'Driving side'], ['calling_code', 'Calling code'], ['cctld', 'Internet TLD']].filter(([k]) => P[k]).map(([k, l]) => ({label:l, value:C(P[k])}))}];
  } else if (/legislature|parliament/.test(n)) {
    pg = WS.pages.make(p, 'legislature', 'house', {});
    const d = pg.data; pg.title = C(P.name) || title; pg.lead = leadFrom(title);
    Object.assign(d, {name:C(P.name) || title, sub:C(P.legislature || P.native_name), type:C(P.house_type || P.type), total:C(P.members), logo:F(P.logo || P.coa_pic)});
    d.leaders = []; for (let i = 1; i <= 8; i++) if (P['leader' + i]) { const L = C(P['leader' + i]); d.leaders.push({title:C(P['leader' + i + '_type']), name:L.replace(/,.*$/, ''), party:matchParty(L) || 'ind', since:C(P['election' + i])}); }
    d.groups = [{header:'Political groups', parties:[]}];
    d.secs = [{header:'Elections', rows:[['voting_system1', 'Voting system'], ['last_election1', 'Last election'], ['next_election1', 'Next election']].filter(([k]) => P[k]).map(([k, l]) => ({label:l, value:C(P[k])}))}, {header:'Political groups (imported)', rows:[{label:'', value:C(P.political_groups1 || P.political_groups)}]}];
  } else {
    pg = WS.pages.make(p, 'generic', 'standard', {});
    const d = pg.data; pg.title = title; pg.lead = leadFrom(title);
    d.above = C(P.name || P.title || P.above) || title; d.img = F(P.image || P.image1 || P.logo); d.caption = C(P.caption);
    d.secs = [{header:null, rows:Object.entries(P).filter(([k, v]) => v && !/^(name|title|above|image\d*|caption|logo|.*_size|imagesize|alt)$/.test(k) && C(v)).map(([k, v]) => ({label:k.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase()), value:C(v)}))}];
  }
  $('#ws-grab').hidden = true; addPage(pg); setMode('edit'); toast('Imported — now editable');
}
const swingNum = v => { const s = String(v || ''); const n = U.num(WS.wt.clean(s).replace(/[▲▼]/g, '')); if (n == null) return ''; return /decrease|▼|down/i.test(s) ? String(-Math.abs(n)) : String(Math.abs(n)); };
function importTable(title, tb) {
  const pg = WS.pages.make(S.profile, 'table', 'standard', {}); pg.title = title; pg.lead = leadFrom(title);
  const n = Math.max(...tb.rows.map(r => r.length)); pg.data = {caption:tb.caption, rows:tb.rows.map(r => r.concat(Array.from({length:n - r.length}, () => ({h:false, text:''}))))};
  $('#ws-grab').hidden = true; addPage(pg); toast('Table imported');
}

/* =================== export (PNG / wikitext) =================== */
async function squareDialog(scale,group=false) {
  const slider = (id,label,min,max,value,unit='') => `<label class="ws-cx-row">${label}
    <input type="range" data-opt="${id}" min="${min}" max="${max}" value="${value}">
    <output data-unit="${unit}">${value}${unit}</output></label>`;
  const b = modal('Infobox layout', `<div class="ws-square">
    <div class="sq-view"><canvas width="560" height="560" aria-label="Export preview"></canvas>
      <div role="status" class="ws-note">Preparing infobox…</div></div>
    <div class="sq-tools">
      <label class="sq-kind">Canvas<select class="ws-in" data-aspect>
        <option value="1">Square · 1:1</option><option value=".8">Portrait · 4:5</option>
        <option value=".5625">Story · 9:16</option><option value="1.7777777778">Landscape · 16:9</option>
        <option value="fit"${group?' selected':''}>Fit to content</option><option value="custom">Custom pixels</option>
      </select></label>
      <div class="sq-sources" data-size hidden><input class="ws-in" type="number" min="1" max="4096" data-width value="1080" aria-label="Width in pixels">×
        <input class="ws-in" type="number" min="1" max="4096" data-height value="1350" aria-label="Height in pixels"></div>
      <label class="sq-kind">Background<select class="ws-in" data-kind>
        <option value="colour">Solid colour</option><option value="party">Colour gradient</option>
        <option value="mirror">Blurred infobox</option><option value="image">Picture</option>
        <option value="grey">Grey gradient</option><option value="stage">Stage</option><option value="flag">Flag</option>
      </select></label>
      <div class="sq-sources"><button type="button" class="ws-btn" data-upload>Upload picture</button>
      <input hidden type="file" accept="image/*" data-picture>
      <button type="button" class="ws-btn" data-commons>Search Commons</button></div>
      <div data-credit class="ws-note"></div>
      <details><summary>Favourite backgrounds</summary>
        <button class="ws-mini" data-fav disabled>Save current picture</button>
        <div class="ws-recent" data-bg-library></div></details>
      <div class="ws-recent" data-samples hidden>Portrait colours</div>
      <label class="ws-cx-row" data-colour-row><span data-colour-label>Colour</span><input type="color" value="#ffffff" data-colour></label>
      <div data-picture-tools hidden>
        ${slider('blur','Blur',0,24,0)}
        ${slider('tint','Colour tint',0,100,0,'%')}
        <details><summary>Zoom and position</summary>
          ${slider('zoom','Zoom',100,300,100,'%')}
          ${slider('horizontal','Horizontal',0,100,50,'%')}
          ${slider('vertical','Vertical',0,100,50,'%')}
        </details>
      </div>
      <details><summary>Infobox glow</summary>
        ${slider('glow','Strength',0,100,0,'%')}
        <label class="ws-cx-row">Colour <input type="color" value="#3366cc" data-glow-colour></label>
      </details>
    </div>
    <div class="sq-footer"><div class="ws-err" role="alert"></div>
      <button class="ws-mini" data-return>Back</button>
      <button class="ws-btn" data-save-square="pdf" disabled>Save PDF</button>
      <button class="ws-btn ws-primary" data-save-square="png" disabled>Save PNG</button></div>
    </div>
    <div class="sq-gallery" data-search hidden>
      <form data-cmf><button type="button" class="ws-mini" data-exit>Back</button>
        <input type="search" class="ws-in" data-cmq required placeholder="Search Wikimedia Commons" aria-label="Search Wikimedia Commons">
        <button class="ws-btn ws-primary">Search</button></form>
      <div data-cmg class="ws-grid"><p class="ws-note">Search for a place, a flag or a landmark. Tap a photo to see the full image.</p></div>
    </div>
    <div class="sq-gallery" data-inspect hidden>
      <div class="sq-sources"><button class="ws-btn" data-results>Back to results</button>
      <button class="ws-btn ws-primary" data-use>Use picture</button></div>
      <figure><img alt=""><figcaption></figcaption></figure>
    </div>`);
  b.closest('.ws-modal').classList.add('ws-square-dialog');
  const get = s => $(s,b), preview = get('canvas'), kind = get('[data-kind]'), status = get('[role=status]');
  const error = get('[role=alert]'), credit = get('[data-credit]'), search = get('[data-search]');
  const buttons = $$('[data-save-square]',b);
  let frame, name, image, pending = false, saving = false, raf, request = 0;
  const options = () => {
    const opts = {aspect:get('[data-aspect]').value,width:get('[data-width]').value,height:get('[data-height]').value,
      kind:kind.value, colour:get('[data-colour]').value, glowColour:get('[data-glow-colour]').value, image};
    for (const input of $$('[data-opt]',b)) opts[input.dataset.opt] = +input.value;
    opts.zoom /= 100;
    return opts;
  };
  function update() {
    const pic = kind.value === 'image', textured = pic || kind.value === 'mirror';
    get('[data-picture-tools]').hidden = !textured;
    get('[data-colour-row]').hidden = !textured && !['colour','party'].includes(kind.value);
    credit.hidden = !pic;
    get('[data-colour-label]').textContent = textured ? 'Tint colour' : 'Colour';
    get('[data-size]').hidden = get('[data-aspect]').value !== 'custom';
    get('[data-fav]').disabled = pending || !pic || !image;
    buttons.forEach(btn => btn.disabled = !frame || pending || saving || (pic && !image));
    if (!frame) return;
    const [w,h] = WS.exportSize(frame,options()), k = 560/Math.max(w,h);
    preview.width = Math.max(1,Math.round(w*k)); preview.height = Math.max(1,Math.round(h*k));
    status.textContent = saving ? 'Saving…' : pending ? 'Loading picture…' : pic && !image ? 'Upload a picture or search Commons.' : w + ' × ' + h + ' px';
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      if (b.isConnected) WS.drawSquare(preview,frame,options());
    });
  }
  b.oninput = e => {
    if (e.target.matches('[data-opt]')) {
      const out = e.target.nextElementSibling;
      out.textContent = e.target.value + out.dataset.unit;
    }
    update();
  };
  const blur = get('[data-opt=blur]');
  const blurValues = {image:0,mirror:8};
  let previous = kind.value;
  kind.onchange = () => {
    blurValues[previous] = +blur.value;
    previous = kind.value;
    blur.value = blurValues[previous] || 0;
    blur.nextElementSibling.textContent = blur.value;
    update();
  };
  async function loadPicture(src,title) {
    const id = ++request;
    pending = true; error.textContent = ''; update();
    try {
      const img = new Image();
      if (title) img.crossOrigin = 'anonymous';
      img.src = src; await img.decode();
      if (id !== request || !b.isConnected) return;
      image = img; kind.value = 'image'; kind.onchange();
      credit.replaceChildren();
      if (title) {
        const link = el('a',{href:'https://commons.wikimedia.org/wiki/'+encodeURIComponent(title.replace(/ /g,'_')),target:'_blank',rel:'noopener'});
        link.textContent = 'View source and licence ↗'; link.title = title;
        credit.appendChild(link);
      }
    } catch (e) {
      if (id === request) error.textContent = 'Could not load that picture. Try another image or upload a copy.';
    } finally {
      if (!title) URL.revokeObjectURL(src);
      if (id === request) { pending = false; update(); }
    }
  }
  const libraryKey = 'backgrounds:'+S.profile.id, library = get('[data-bg-library]');
  let saved = await WS.store.get('kv',libraryKey).catch(()=>[]) || [];
  async function storeLibrary(next) {
    try { await WS.store.put('kv',libraryKey,next); saved = next; drawLibrary(); }
    catch { error.textContent = 'Could not save backgrounds on this device.'; }
  }
  function drawLibrary() {
    library.replaceChildren();
    if (!saved.length) library.textContent = 'Choose a picture to save it on this device.';
    saved.forEach(({src,title},i)=>{
      const pair = el('div'), use = el('button',{class:'ws-mini',title:title || 'Use saved picture'});
      const remove = el('button',{class:'ws-mini','aria-label':'Remove saved picture'},'×');
      use.appendChild(el('img',{src,alt:'Saved picture '+(i+1)}));
      use.onclick = ()=>loadPicture(src,title);
      remove.onclick = ()=>storeLibrary(saved.filter((_,j)=>i!==j));
      pair.append(use,remove); library.append(pair);
    });
  }
  drawLibrary();
  get('[data-fav]').onclick = () => {
    const c = document.createElement('canvas'), k = Math.min(1,1600/Math.max(image.width,image.height));
    c.width = image.width*k; c.height = image.height*k;
    c.getContext('2d').drawImage(image,0,0,c.width,c.height);
    const src = c.toDataURL('image/png'), title = credit.querySelector('a')?.title;
    storeLibrary([{src,title},...saved.filter(x=>x.src!==src)]);
  };
  async function samples() {
    const row = get('[data-samples]');
    for (const img of $$(group ? '.usg .portrait img' : '[data-export="infobox"] .portrait img')) {
      await img._resolved;
      if (!img.naturalWidth) await img.decode().catch(()=>{});
      if (!b.isConnected) return;
      if (!img.naturalWidth || row.childElementCount>=8) continue;
      const c = document.createElement('canvas'), x = c.getContext('2d');
      c.width = c.height = 16;
      try {
        x.drawImage(img,0,0,16,16);
        const pixels = x.getImageData(0,0,16,16).data, rgb = [0,0,0];
        let weight = 0;
        for (let i=0;i<pixels.length;i+=4) {
          const p = pixels.slice(i,i+3), w = pixels[i+3]*(1+Math.max(...p)-Math.min(...p));
          p.forEach((v,j)=>rgb[j]+=v*w); weight+=w;
        }
        if (!weight) continue;
        const colour = '#'+rgb.map(n=>Math.round(n/weight).toString(16).padStart(2,'0')).join('');
        const sw = el('button',{class:'ws-mini',title:img.alt+' '+colour,'aria-label':'Use '+colour});
        sw.style.background = colour;
        sw.onclick = ()=>{ get('[data-colour]').value = colour; kind.value = 'party'; kind.onchange(); };
        row.hidden = false; row.append(sw);
      } catch { /* Cross-origin images may disallow sampling. */ }
    }
  }
  get('[data-upload]').onclick = () => get('[data-picture]').click();
  get('[data-picture]').onchange = e => {
    const file = e.target.files[0]; e.target.value = '';
    if (file) loadPicture(URL.createObjectURL(file));
  };
  const editor = get('.ws-square'), inspect = get('[data-inspect]'), full = get('figure img');
  const heading = $('.ws-pop-h span',b.closest('.ws-modal'));
  function screen(active) {
    for (const panel of [editor,search,inspect]) panel.hidden = panel !== active;
    heading.textContent = active === editor ? 'Infobox layout' : active === search ? 'Wikimedia Commons' : 'Preview picture';
    b.closest('.ws-modal').setAttribute('aria-label',heading.textContent);
  }
  get('[data-commons]').onclick = () => { screen(search); get('[data-cmq]').focus(); };
  get('[data-cmf]').addEventListener('submit', () => get('[data-cmq]').blur());
  get('[data-exit]').onclick = () => { screen(editor); get('[data-commons]').focus(); };
  let selected;
  get('[data-results]').onclick = () => { screen(search); selected?.focus({preventScroll:true}); };
  commonsPicker(search,(src,title,button) => {
    selected = button;
    screen(inspect);
    const use = get('[data-use]'), caption = get('figcaption');
    caption.textContent = 'Loading…'; use.disabled = true;
    full.alt = title;
    full.crossOrigin = 'anonymous';
    full.onload = () => { caption.textContent = title.replace(/^File:/,''); use.disabled = false; };
    full.onerror = () => { caption.textContent = 'Unable to load this picture. Choose another result.'; };
    full.src = src;
    use.onclick = () => { screen(editor); loadPicture(src,title); };
    get('[data-results]').focus();
  });
  get('[data-return]').onclick = () => { exportDialog(); $('[data-scale]').value = scale; };
  buttons.forEach(btn => btn.onclick = async () => {
    const fmt = btn.dataset.saveSquare;
    saving = true; error.textContent = ''; update();
    try {
      await WS.saveSquare(frame,options(),name.replace(/\.png$/, (options().aspect==='1'?'_square.':'_layout.') + fmt),fmt === 'pdf');
      if (b.isConnected) toast(fmt.toUpperCase() + ' saved');
    } catch (e) { error.textContent = e.message; }
    finally { saving = false; update(); }
  });
  b.closest('.ws-modal').onLayerClose = () => {
    request++; cancelAnimationFrame(raf);
    if (frame) frame.c.width = 0;
    image = null;
  };
  try {
    await needBgJs();
    if (!b.isConnected) return;
    samples();
    ({frame,name} = await capture(group?'comparison':'infobox','square',scale));
    if (!b.isConnected) { frame.c.width = 0; return; }

    update();
  } catch (e) { status.textContent = ''; error.textContent = 'Preview unavailable. ' + e.message; }
}
function exportDialog() {
  const hasIB = !!$('#ws-article [data-export="infobox"]'), hasT = !!$('#ws-article [data-export="table"]');
  const w = el('div');
  w.innerHTML = `<p><b>Image / PDF</b> <span class="ws-note">(taken from Read mode, so it matches exactly)</span></p><div class="ws-row"><label>Resolution <select class="ws-in" data-scale><option value="2">2× standard</option><option value="3">3× high</option><option value="4">4× print</option></select></label></div><div class="ws-row"><b style="min-width:42px">PNG</b><button type="button" class="ws-btn ws-primary" data-png="infobox" ${hasIB ? '' : 'disabled'}>Infobox only</button><button type="button" class="ws-btn ws-primary" data-png="table" ${hasT ? '' : 'disabled'}>Table only</button><button type="button" class="ws-btn ws-primary" data-png="page">Full page</button></div><div class="ws-row"><b style="min-width:42px">PDF</b><button type="button" class="ws-btn" data-pdf="infobox" ${hasIB ? '' : 'disabled'}>Infobox only</button><button type="button" class="ws-btn" data-pdf="table" ${hasT ? '' : 'disabled'}>Table only</button><button type="button" class="ws-btn" data-pdf="page">Full page</button></div><div class="ws-err" data-perr></div>
  <p style="margin-top:16px"><b>MediaWiki wikitext</b></p><textarea class="ws-pre" readonly data-wt></textarea><div class="ws-row"><button type="button" class="ws-btn" data-copy>Copy wikitext</button></div>
  <p style="margin-top:16px"><b>Profile</b></p><div class="ws-row"><button type="button" class="ws-btn" data-pjson>Export profile (.json)</button></div>`;
  if (hasIB) {
    const square = el('button',{type:'button',class:'ws-btn','data-square':''},'Infobox layout…');
    $('[data-scale]',w).closest('.ws-row').appendChild(square);
    if ($$('.usg .wpib-us').length>1) {
      const all = el('button',{type:'button',class:'ws-btn','data-group':''},'All infoboxes together…');
      square.after(all);
      all.onclick = ()=>squareDialog(+$('[data-scale]',w).value,true);
    }
    square.onclick = () => squareDialog(+$('[data-scale]',w).value);
  }
  modal('Export', w);
  let wt = ''; try { wt = mod().wikitext(S.page, ctx()); } catch (e) { wt = '<!-- wikitext export failed: ' + e.message + ' -->'; }
  $('[data-wt]', w).value = wt;
  $('[data-copy]', w).onclick = () => navigator.clipboard.writeText(wt).then(() => toast('Wikitext copied'));
  $('[data-pjson]', w).onclick = () => exportProfile(S.profile.id);
  $$('[data-png],[data-pdf]', w).forEach(b => b.onclick = async () => { const label = b.textContent; b.disabled = true; b.textContent = 'Rendering…'; try { await capture(b.dataset.png || b.dataset.pdf, b.dataset.pdf ? 'pdf' : 'png', +$('[data-scale]', w).value || 2); closeLayer(); } catch (e) { $('[data-perr]', w).textContent = e.message; b.disabled = false; b.textContent = label; } });
}
async function capture(kind, fmt = 'png', scale = 2) {
  const prevMode = S.mode;
  if (fmt !== 'square') closeLayer();
  if (kind === 'comparison') document.body.classList.add('ws-group-shot');
  setMode('read'); document.body.classList.add('ws-capture'); renderAll();
  await new Promise(r => setTimeout(r, 60));
  // An img with no src yet reports complete while its Wikipedia lookup is pending.
  const ready = $$('#ws-main img').map(async img => {
    img.loading = 'eager';
    await img._resolved;
    if (img.src) await img.decode().catch(()=>{});
  });
  await Promise.race([Promise.all(ready),new Promise(resolve=>setTimeout(resolve,12000))]);
  let target, tmp;
  if (kind === 'page') {
    tmp = el('div', {class:'ws-shot'}); tmp.style.cssText = 'background:#fff;padding:12px 24px 24px;width:' + Math.min(1100, $('#ws-main').clientWidth + 48) + 'px;position:absolute;left:-99999px;top:0';
    tmp.innerHTML = `<div class="vtitlebar">${$('.vtitlebar').innerHTML}</div><div class="vtabs"><div class="vtabs-l"><a class="vtab sel">Article</a><a class="vtab">Talk</a></div><div class="vtabs-r"><a class="vtab sel">Read</a><a class="vtab">Edit</a><a class="vtab">View history</a></div></div><div class="vsub" style="display:block">From Wikipedia, the free encyclopedia</div><article class="vbody">${$('#ws-article').innerHTML}</article>`;
    $('#ws-main').appendChild(tmp); target = tmp;
  } else target = $(`#ws-article [data-export="${kind}"]`);
  const name = (U.text(S.page.title) || 'wikipedia').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') + (kind === 'page' ? '' : '_' + kind) + (S.page.type === 'uspres' && WS.usMap && WS.usMap.leanView ? '_' + ({v:'Ideological_lean', E:'Economic_lean', S:'Social_lean', dv:'Change_in_lean'}[WS.usMap.leanView] || 'lean') : '') + '.png';
  try {
    if (kind === 'comparison') return {frame:await WS.prepareGroup($$('#ws-article .usg .wpib-us'),scale),name};
    if (fmt === 'square') return {frame:await WS.prepareSquare(target, scale), name};
    if (fmt === 'pdf') { await WS.exportPDF(target, name.replace(/\.png$/, '.pdf'), scale); toast('PDF saved'); }
    else { await WS.exportPNG(target, name, scale); toast(WS.lastExportScale < scale - .01 ? `PNG saved at ${WS.lastExportScale.toFixed(1)}× (the largest your browser allows for this size)` : 'PNG saved'); }
  }
  finally { if (tmp) tmp.remove(); document.body.classList.remove('ws-capture','ws-group-shot'); setMode(prevMode); renderAll(); }
}

/* =================== profiles =================== */
const baselineName = c => c === 'US' ? 'IRL Baseline (USA)' : 'IRL Baseline (2026)';
async function switchCountry(c) {
  if (S.profile && S.profile.country === c) return;
  await saveNow();
  const list = (await WS.profiles.list()).filter(p => p.country === c);
  const last = await WS.store.get('kv', 'activeProfile:' + c);
  const p = list.find(x => x.id === last) || list[0] || await WS.profiles.create(c, baselineName(c), true);
  document.body.classList.remove('ws-drawer');
  await switchProfile(p.id);
}
async function switchProfile(id) {
  const p = await WS.profiles.get(id); if (!p) return;
  WS.curCountry = p.country;
  if (p.country === 'AU') {
    window.WS_AU.upgradePMSeats(p);
    window.WS_AU.upgradePMDeputies(p);
    window.WS_AU.upgradePMParties(p);
    window.WS_AU.upgradePMTidy(p);
    WS.upgradeOfficeholder(p);
    window.WS_AU.upgradeFarrer(p);
  }
  S.profile = p; S.page = p.pages.find(x => x.id === p.activePageId) || p.pages[0];
  if (!S.page) { S.page = WS.pages.make(p, 'federal', 'standard', {irl:false}); p.pages.push(S.page); }
  p.activePageId = S.page.id; await WS.store.put('kv', 'activeProfile', id); await WS.store.put('kv', 'activeProfile:' + p.country, id);
  const cs = $('#ws-country'); if (cs) cs.value = p.country; S.sel = null; renderAll();
}
async function exportProfile(id) {
  const json = await WS.profiles.exportJSON(id), p = await WS.profiles.get(id);
  const a = el('a', {href:URL.createObjectURL(new Blob([json], {type:'application/json'})), download:(p.name.replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '_') || 'profile') + '.wikistudio.json'}); document.body.appendChild(a); a.click(); a.remove();
  toast('Profile exported');
}
async function profileMenu(anchor) {
  const list = await WS.profiles.list();
  const w = el('div');
  const mine = list.filter(p => p.country === S.profile.country);
  w.innerHTML = `<ul class="ws-list">${mine.map(p => `<li tabindex="0" data-pid="${p.id}"><span style="width:16px">${p.id === S.profile.id ? '●' : ''}</span><span>${esc(p.name)}<small>${p.pages.length} page${p.pages.length === 1 ? '' : 's'} · ${esc(WS.countries[p.country].name)}</small></span></li>`).join('')}</ul>
  <div class="ws-row"><button type="button" class="ws-btn ws-primary" data-new>+ New profile</button><button type="button" class="ws-btn" data-ren>Rename</button><button type="button" class="ws-btn" data-dup>Duplicate</button></div>
  <div class="ws-row"><button type="button" class="ws-btn" data-exp>Export .json</button><button type="button" class="ws-btn" data-imp>Import .json</button><button type="button" class="ws-btn ws-danger" data-del>Delete…</button></div>
  <div class="ws-row"><span class="ws-note">Party colours</span><span class="ws-seg"><button type="button" data-cs="site" class="${S.profile.colourScheme !== 'wiki' ? 'sel' : ''}">Site</button><button type="button" data-cs="wiki" class="${S.profile.colourScheme === 'wiki' ? 'sel' : ''}">Wikipedia</button></span></div>`;
  w.querySelector('.ws-list').onclick = e => { const li = e.target.closest('[data-pid]'); if (li) { closeLayer(); switchProfile(li.dataset.pid); } };
  w.querySelector('[data-new]').onclick = () => newProfile();
  w.querySelector('[data-ren]').onclick = async () => { const n = await promptBox('Rename profile', 'Name', S.profile.name); if (n) { S.profile.name = n; await saveNow(); renderAll(); } };
  w.querySelector('[data-dup]').onclick = async () => { const n = await promptBox('Duplicate profile', 'Name for the copy', S.profile.name + ' (copy)'); if (n) { await saveNow(); const p = await WS.profiles.duplicate(S.profile.id, n); switchProfile(p.id); toast('Duplicated'); } };
  w.querySelector('[data-exp]').onclick = () => { closeLayer(); exportProfile(S.profile.id); };
  w.querySelector('[data-imp]').onclick = () => { const f = el('input', {type:'file', accept:'.json,application/json'}); f.onchange = async () => { try { const p = await WS.profiles.importJSON(await f.files[0].text()); closeLayer(); switchProfile(p.id); toast('Profile imported'); } catch (e) { toast(e.message, 4000); } }; f.click(); };
  w.querySelector('[data-del]').onclick = () => deleteProfile();
  $$('[data-cs]', w).forEach(b => b.onclick = () => { S.profile.colourScheme = b.dataset.cs; markDirty(); closeLayer(); renderAll(); });
  sheet('Profiles', w, anchor);
}
function newProfile() {
  const b = modal('New profile', `<label>Name<input class="ws-in" data-n value="2028 Alt-History"></label><div class="ws-row"><label><input type="radio" name="wsnp" value="irl" checked> Start from the built-in IRL ${S.profile.country === 'US' ? 'United States' : 'Australian'} dataset</label></div><div class="ws-row"><label><input type="radio" name="wsnp" value="blank"> Start blank</label></div><div class="ws-row" style="justify-content:flex-end"><button type="button" class="ws-btn ws-primary" data-ok>Create</button></div>`, {small:true});
  b.querySelector('[data-ok]').onclick = async () => { const n = b.querySelector('[data-n]').value.trim() || 'Untitled profile'; const irl = b.querySelector('input[name=wsnp]:checked').value === 'irl'; const p = await WS.profiles.create(S.profile.country, n, irl); closeLayer(); switchProfile(p.id); toast('Profile created'); };
}
function deleteProfile() {
  const b = modal('Delete profile', `<p>Deleting <b>${esc(S.profile.name)}</b> cannot be undone. Enter the secret code to continue.</p><input class="ws-in" type="password" data-code autocomplete="off" placeholder="Secret code" aria-label="Secret code"><div class="ws-err" data-e2></div><div class="ws-row" style="justify-content:flex-end"><button type="button" class="ws-btn ws-danger" data-ok>Delete profile</button></div>`, {small:true});
  const go = async () => {
    const all = await WS.profiles.list();
    const ok = await WS.profiles.remove(S.profile.id, b.querySelector('[data-code]').value);
    if (!ok) { b.querySelector('[data-e2]').textContent = 'Incorrect secret code.'; return; }
    closeLayer(); toast('Profile deleted');
    const cc = S.profile.country, rest = all.filter(p => p.id !== S.profile.id && p.country === cc);
    if (rest.length) switchProfile(rest[0].id); else { const p = await WS.profiles.create(cc, baselineName(cc), true); switchProfile(p.id); }
  };
  b.querySelector('[data-ok]').onclick = go; b.querySelector('[data-code]').onkeydown = e => { if (e.key === 'Enter') go(); };
  setTimeout(() => b.querySelector('[data-code]').focus(), 30);
}

/* =================== pages =================== */
function newPageDialog() {
  const mods = WS.registry.list(S.profile.country).filter(m => !['State Elections', 'Legislatures'].includes(m.group));
  const w = el('div');
  w.innerHTML = `<label>Template<select class="ws-in" data-m>${mods.map(m => `<option value="${m.type}">${esc(m.icon || '')} ${esc(m.label)}</option>`).join('')}</select></label><label>Variant<select class="ws-in" data-v></select></label><label data-stw>State / territory<select class="ws-in" data-st>${Object.entries(WS_AU.states).map(([k, s]) => `<option value="${k}">${esc(s.name)}</option>`).join('')}</select></label><div class="ws-row"><label><input type="radio" name="wsnpg" value="irl" checked> IRL preset where available</label><label><input type="radio" name="wsnpg" value="blank"> Blank</label></div><div class="ws-row" style="justify-content:flex-end"><button type="button" class="ws-btn ws-primary" data-ok>Create page</button></div>`;
  modal('New page', w, {small:true});
  const m = $('[data-m]', w), v = $('[data-v]', w), stw = $('[data-stw]', w);
  const sync = () => { const md = WS.registry.get(S.profile.country, m.value); v.innerHTML = Object.entries(md.variants).map(([k, x]) => `<option value="${k}"${k === md.defaultVariant ? ' selected' : ''}>${esc(x.label)}</option>`).join(''); stw.hidden = S.profile.country !== 'AU' || !(m.value === 'state' || (m.value === 'pmlist' && v.value === 'premier') || (m.value === 'country' && v.value === 'state')); };
  m.onchange = sync; v.onchange = sync; sync();
  $('[data-ok]', w).onclick = () => { const irl = $('input[name=wsnpg]:checked', w).value === 'irl'; const pg = WS.pages.make(S.profile, m.value, v.value, {irl, state:$('[data-st]', w).value}); closeLayer(); addPage(pg); };
}
function pageMenu(id, anchor) {
  const i = S.profile.pages.findIndex(p => p.id === id); const pg = S.profile.pages[i];
  const ul = el('ul', {class:'ws-list'});
  [['Duplicate page', () => { const c = U.clone(pg); c.id = 'pg_' + U.uid(); c.title = pg.title + ' (copy)'; S.profile.pages.splice(i + 1, 0, c); addPage(c); }],
   ['Delete page', async () => { if (S.profile.pages.length < 2) return toast('A profile needs at least one page'); if (await confirmBox('Delete page', `Delete “${esc(U.text(pg.title))}”?`, 'Delete', true)) { S.profile.pages.splice(i, 1); if (S.page.id === id) S.page = S.profile.pages[Math.max(0, i - 1)]; S.profile.activePageId = S.page.id; markDirty(); renderAll(); } }]
  ].forEach(([l, fn]) => { const li = el('li', {tabindex:'0'}, esc(l)); li.onclick = () => { closeLayer(); fn(); }; ul.appendChild(li); });
  sheet(U.text(pg.title), ul, anchor);
}
function addMenu(anchor) {
  const btns = $$('#ws-article .ws-add').filter(b => b.offsetParent !== null);
  const seen = new Set(), ul = el('ul', {class:'ws-list'});
  btns.forEach(b => { const k = b.textContent.trim() + '|' + (b.dataset.add || b.dataset.toggle || ''); if (seen.has(k) || seen.size > 14) return; seen.add(k); const li = el('li', {tabindex:'0'}, esc(b.textContent.trim())); li.onclick = () => { closeLayer(); b.click(); }; ul.appendChild(li); });
  const li = el('li', {tabindex:'0'}, '+ New page'); li.onclick = () => { closeLayer(); newPageDialog(); }; ul.appendChild(li);
  sheet('Add', ul, anchor, {sheet:true});
}

/* =================== chrome wiring =================== */
function placePersonal() {
  const tools = $('#ws-personal'), mob = U.isMobile();
  const target = mob ? $('.vside-mobtools') : $('.vh-logo').parentNode;
  if (mob && tools.parentNode !== target) target.appendChild(tools);
  if (!mob && tools.parentNode !== $('.vh')) $('.vh').appendChild(tools);
  $('#ws-thumb').hidden = !(S.mode === 'edit' && mob);
}
function wire() {
  $('#ws-country').innerHTML = Object.entries(WS.countries).map(([k, c]) => `<option value="${k}"${c.ready ? '' : ' disabled'}>${esc(c.name)}${c.ready ? '' : ' (Coming soon)'}</option>`).join('');
  $('#ws-country').onchange = e => { const c = e.target.value; if (!WS.countries[c].ready) { e.target.value = S.profile.country; toast('Coming soon'); return; } switchCountry(c); };
  $('#ws-burger').onclick = () => { if (U.isMobile()) document.body.classList.toggle('ws-drawer'); else document.body.classList.toggle('ws-noside'); $('#ws-burger').setAttribute('aria-expanded', String(document.body.classList.contains('ws-drawer') || !document.body.classList.contains('ws-noside'))); };
  $('#ws-scrim').onclick = $('#ws-side-close').onclick = () => document.body.classList.remove('ws-drawer');
  $('#ws-home').onclick = e => { e.preventDefault(); const c = S.profile.pages.find(p => p.type === 'country') || S.profile.pages[0]; goPage(c.id); };
  $('#ws-nav').onclick = e => { const a = e.target.closest('[data-page]'); if (!a) return; e.preventDefault(); goPage(a.dataset.page); };
  $('#ws-nav').oncontextmenu = e => { const a = e.target.closest('[data-page]'); if (!a) return; e.preventDefault(); pageMenu(a.dataset.page, a); };
  let lp; $('#ws-nav').addEventListener('touchstart', e => { const a = e.target.closest('[data-page]'); if (!a) return; lp = setTimeout(() => { lp = 'done'; pageMenu(a.dataset.page, a); }, 550); }, {passive:true});
  $('#ws-nav').addEventListener('touchend', e => { if (lp === 'done') { e.preventDefault(); } clearTimeout(lp); lp = null; });
  $('#ws-newpage').onclick = () => { document.body.classList.remove('ws-drawer'); newPageDialog(); };
  $('#ws-profile-btn').onclick = e => profileMenu(e.currentTarget);
  $('#ws-undo').onclick = undo; $('#ws-redo').onclick = redo; $('#ws-t-undo').onclick = undo; $('#ws-t-redo').onclick = redo;
  $('#ws-t-save').onclick = async e => { const b = e.currentTarget; b.disabled = true; try { await saveNow(); if (WS.cloud && WS.cloud.on && WS.cloud.on()) await WS.cloud.saveNow(); else toast('Saved on this device'); } finally { b.disabled = false; } };
  $('#ws-thumb-x').onclick = () => { const t = $('#ws-thumb'); t.classList.toggle('collapsed'); $('#ws-thumb-x').textContent = t.classList.contains('collapsed') ? '▴' : '▾'; };
  // pop-out side tab: opens from the right edge, closes after an action or a tap elsewhere
  { const tab = $('#ws-sidetab'), head = $('#ws-sidetab-h');
    const setOpen = o => { tab.classList.toggle('open', o); head.setAttribute('aria-expanded', o); };
    head.addEventListener('click', () => setOpen(!tab.classList.contains('open')));
    tab.addEventListener('click', e => { if (e.target.closest('.ws-sidetab-p [data-mode],.ws-sidetab-p [data-act]')) setTimeout(() => setOpen(false), 0); });
    document.addEventListener('pointerdown', e => { if (tab.classList.contains('open') && !e.target.closest('#ws-sidetab')) setOpen(false); }, true);
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); }); }
  document.addEventListener('click', e => { const m = e.target.closest('[data-mode]'); if (m && !m.closest('#ws-article')) { setMode(m.dataset.mode); if (m.dataset.mode === 'read') toast('Read mode — clean screenshot view', 1600); } const a = e.target.closest('[data-act]'); if (a) { if (a.dataset.act === 'import') openGrab(); else exportDialog(); } });
  $('#ws-variant').onchange = e => { const v = e.target.value; commit(pg => { pg.variant = v; if (pg.type === 'byelection' && v === 'super' && !pg.data.contests) pg.data.contests = [WS.tplNew.contest(), WS.tplNew.contest()]; if (pg.type === 'byelection' && v !== 'super' && !pg.data.candidates) Object.assign(pg.data, WS.registry.get('AU', 'byelection').create(ctx(), {variant:v}).data); if (pg.type === 'pmlist' && v === 'premier' && !pg.data.state) pg.data.state = 'NSW'; }); };
  $('#ws-grab-form').onsubmit = e => { e.preventDefault(); grabSearch(); };
  $('#ws-grab-x').onclick = () => { $('#ws-grab').hidden = true; };
  $('#ws-grab-res').onclick = e => { const li = e.target.closest('[data-t]'); if (li) grabArticle(li.dataset.t); };
  $('#ws-search').onsubmit = e => { e.preventDefault(); const q = $('#ws-search-in').value.trim(); $('#ws-search').classList.remove('open'); openGrab(q); };
  $('#ws-search svg').onclick = () => { if (U.isMobile()) { $('#ws-search').classList.toggle('open'); if ($('#ws-search').classList.contains('open')) $('#ws-search-in').focus(); } else $('#ws-search').requestSubmit(); };
  matchMedia(`(max-width:${WS.config.MOBILE_BP - 0.02}px)`).addEventListener('change', () => { document.body.classList.remove('ws-drawer'); placePersonal(); });
  window.addEventListener('resize', U.debounce(() => { if (S.sel) { const n = findItem(S.sel); if (n) placeBar(n); } }, 100));
}
function goPage(id) {
  const pg = S.profile.pages.find(p => p.id === id); if (!pg) return;
  S.page = pg; S.profile.activePageId = id; S.sel = null; hideItemBar(); markDirty();
  document.body.classList.remove('ws-drawer'); renderAll(); window.scrollTo(0, 0);
}

/* =================== boot =================== */
async function boot() {
  wire();
  let list = await WS.profiles.list();
  if (!list.length) { await WS.profiles.create('AU', 'IRL Baseline (2026)', true); list = await WS.profiles.list(); }
  const last = await WS.store.get('kv', 'activeProfile');
  const p = list.find(x => x.id === last) || list[0];
  $('#ws-boot').remove(); $('#ws-app').hidden = false;
  await switchProfile(p.id);
  placePersonal(); setMode('read');
  saveEl().textContent = (await WS.store.persistent()) ? 'Saved' : 'Session only';
  const hm = location.hash.match(/edit/); if (hm) setMode('edit');
}
WS.ui = {rerender:() => renderAll(), picker, page:() => S.page, profile:() => S.profile, goPage, modal, sheet, closeLayer, commit, setPath, menuSheet, promptBox, confirmBox, toast, partyPicker, moveItem};
boot().catch(e => { console.error(e); const b = $('#ws-boot'); if (b) b.textContent = 'Could not start: ' + e.message; });
})();


/* A portrait or flag that fails to load (Wikimedia throttling, offline) is retried once, then replaced by a neat initials tile instead of a broken-image box */
(function () {
  const tile = (t, w, h) => { const ini = (String(t || '?').replace(/<[^>]+>/g, '').match(/\b[A-Za-z]/g) || ['?']).slice(0, 2).join('').toUpperCase(); return 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="100%" height="100%" fill="#e3e6ea"/><text x="50%" y="52%" text-anchor="middle" dominant-baseline="middle" font-family="Georgia,'Times New Roman',serif" font-size="${Math.round(Math.min(w, h) * .38)}" fill="#7a828c">${ini}</text></svg>`); };
  document.addEventListener('error', e => {
    const img = e.target; if (!img || img.tagName !== 'IMG' || !/^https?:\/\/(upload|commons)\.wikimedia\.org/.test(img.src) || img.dataset.fb === '2') return;
    if (img.dataset.fb !== '1') { img.dataset.fb = '1'; const src = img.src; setTimeout(() => { img.src = ''; img.src = src; }, 3500); return; }
    img.dataset.fb = '2';
    const w = Math.max(40, img.width || img.naturalWidth || 100), h = Math.max(40, img.height || Math.round(w * 4 / 3));
    img.removeAttribute('srcset'); img.src = tile(img.alt || img.title, w, h);
  }, true);
})();
