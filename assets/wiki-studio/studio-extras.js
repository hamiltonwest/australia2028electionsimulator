/* Hidden Wikipedia Studio — extras: Tools menu (find, versions, backup, wikitext check, templates,
   shared party table, bulk edit, swing scenarios, citations, accessibility). Loaded after ui.js. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc, S = WS.state, UI = WS.ui;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const el = (tag, attrs = {}, html = '') => { const e = document.createElement(tag); Object.entries(attrs).forEach(([k, v]) => e.setAttribute(k, v)); e.innerHTML = html; return e; };
const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };
const fmtTime = iso => { const d = new Date(iso); return d.toLocaleString('en-AU', {day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'}); };
const download = (text, name, type = 'application/json') => { const a = el('a', {download:name, href:URL.createObjectURL(new Blob([text], {type}))}); document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); };
const pickFile = accept => new Promise(res => { const f = el('input', {type:'file', accept}); f.onchange = async () => res(f.files[0] ? await f.files[0].text() : null); f.click(); });
const rerender = () => UI.goPage(S.page.id);
const DEVICE = (() => { let d = LS.get('ws-device', ''); if (!d) { d = 'd' + U.uid(); LS.set('ws-device', d); } return d; })();

/* ============ 13. shared party table (all profiles, all countries) ============ */
const SP_KEY = 'ws-shared-parties';
WS.sharedParties = LS.get(SP_KEY, {});
const baseAll = WS.parties.all.bind(WS.parties);
WS.parties.all = function (profile) {
  const out = baseAll(profile), sh = WS.sharedParties[profile.country] || {}, mine = profile.customParties || {};
  Object.keys(sh).forEach(k => { if (!mine[k]) out[k] = Object.assign({}, out[k] || {}, sh[k]); });
  /* a recoloured built-in party drops its built-in map shade and colour word, so the map and caption follow the new colour */
  const base = (WS.countries[profile.country].data() || {}).parties || {};
  Object.keys(out).forEach(k => { const o = out[k], b = base[k]; if (!o || !b || !b.mapColor || String(o.color || '').toLowerCase() === String(b.color || '').toLowerCase()) return;
    if (o.mapColor === b.mapColor || o.colorName === b.colorName) { const c = Object.assign({}, o); if (c.mapColor === b.mapColor) delete c.mapColor; if (c.colorName === b.colorName) delete c.colorName; out[k] = c; } });
  return out;
};
const saveShared = () => LS.set(SP_KEY, WS.sharedParties);
const countryBase = c => ((WS.countries[c] && WS.countries[c].data && WS.countries[c].data()) || {}).parties || {};

/* WCAG contrast */
const lum = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return null; const v = [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16) / 255).map(c => c <= .03928 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const ratio = (a, b) => { const x = lum(a), y = lum(b); if (x == null || y == null) return null; const hi = Math.max(x, y), lo = Math.min(x, y); return (hi + .05) / (lo + .05); };
const bestText = bg => { const w = ratio(bg, '#ffffff'), k = ratio(bg, '#000000'); return w == null ? '' : (w >= k ? '#ffffff' : '#000000'); };

function partiesDialog(country) {
  country = country || S.profile.country;
  const b = UI.modal('Shared party table', '<div></div>');
  const draw = () => {
    const base = countryBase(country), sh = WS.sharedParties[country] = WS.sharedParties[country] || {};
    const keys = Object.keys(Object.assign({}, base, sh));
    b.innerHTML = `<p class="ws-note">Changes here apply to every profile for this country (profiles with their own custom version of a party keep it).</p>
    <div class="ws-row"><label>Country <select class="ws-in" data-c>${Object.entries(WS.countries).filter(([, c]) => c.ready).map(([k, c]) => `<option value="${k}"${k === country ? ' selected' : ''}>${esc(c.name)}</option>`).join('')}</select></label><input class="ws-in" data-q placeholder="Filter parties…" aria-label="Filter parties"></div>
    <ul class="ws-list ws-ptable">${keys.map(k => { const p = Object.assign({}, base[k], sh[k]), changed = !!sh[k], col = p.color || '#a2a9b1', r = ratio(col, bestText(col));
      return `<li data-k="${esc(k)}" data-n="${esc((p.name || k).toLowerCase())}"><input type="color" value="${esc(/^#[0-9a-f]{6}$/i.test(col) ? col : '#a2a9b1')}" data-col aria-label="Colour for ${esc(p.name || k)}"><input class="ws-in" data-name value="${esc(p.name || k)}" aria-label="Party name"><span class="ws-note" title="Contrast of the best text colour on this fill">${r ? r.toFixed(1) + ':1' + (r < 4.5 ? ' ⚠' : '') : ''}</span>${changed ? `<button type="button" class="ws-mini" data-reset title="Reset to default">↺</button>` : ''}${!base[k] ? '<button type="button" class="ws-mini" data-del title="Delete">✕</button>' : ''}</li>`; }).join('')}</ul>
    <div class="ws-row"><button type="button" class="ws-btn" data-add>+ New shared party</button></div>`;
  };
  draw();
  b.addEventListener('change', e => {
    if (e.target.matches('[data-c]')) { country = e.target.value; return draw(); }
    const li = e.target.closest('li[data-k]'); if (!li) return; const k = li.dataset.k, sh = WS.sharedParties[country];
    const base = countryBase(country)[k] || {};
    const cur = Object.assign({}, sh[k] || {});
    if (e.target.matches('[data-col]')) { cur.color = e.target.value; cur.wiki = e.target.value; }
    if (e.target.matches('[data-name]')) { const n = e.target.value.trim(); if (n) { cur.name = n; if (!base.full) cur.full = n; } }
    sh[k] = cur; saveShared(); rerender(); draw();
  });
  b.addEventListener('input', e => { if (e.target.matches('[data-q]')) { const q = e.target.value.toLowerCase(); $$('li[data-k]', b).forEach(li => li.hidden = q && !li.dataset.n.includes(q)); } });
  b.addEventListener('click', async e => {
    const li = e.target.closest('li[data-k]');
    if (e.target.closest('[data-reset]')) { delete WS.sharedParties[country][li.dataset.k]; saveShared(); rerender(); draw(); }
    if (e.target.closest('[data-del]')) { delete WS.sharedParties[country][li.dataset.k]; saveShared(); rerender(); draw(); }
    if (e.target.closest('[data-add]')) { const n = await UI.promptBox('New shared party', 'Party name', ''); if (!n) return; const k = 'x' + U.uid(); WS.sharedParties[country][k] = {name:n, full:n, short:n.slice(0, 3).toUpperCase(), color:'#888888', wiki:'#888888'}; saveShared(); UI.modal && partiesDialog(country); }
  });
}

/* ============ 2. autosave indicator + versions ============ */
(function saveStamp() {
  const n = $('#ws-save'); if (!n) return; let busy = false;
  new MutationObserver(() => {
    if (busy) return; const t = n.textContent;
    if (/^Saved( \(session only\))?$/.test(t)) { busy = true; const hm = new Date().toLocaleTimeString('en-AU', {hour:'2-digit', minute:'2-digit'}); n.textContent = t + ' ' + hm; n.title = 'Last saved ' + new Date().toLocaleString('en-AU'); busy = false; }
  }).observe(n, {childList:true, characterData:true, subtree:true});
})();
const snapKey = () => 'snaps:' + S.profile.id;
const getSnaps = async () => (await WS.store.get('kv', snapKey())) || [];
async function takeSnap(name, auto) {
  const list = await getSnaps(), json = JSON.stringify(S.profile);
  if (auto && list.length && list[0].json === json) return;
  list.unshift({id:'v' + U.uid(), t:new Date().toISOString(), name:name || (auto ? 'Automatic' : 'Version'), auto:!!auto, json});
  let autos = 0; const keep = list.filter(s => !s.auto || ++autos <= 12).slice(0, 40);
  await WS.store.put('kv', snapKey(), keep);
}
setInterval(() => { if (S.profile) takeSnap('Automatic', true).catch(() => {}); }, 10 * 60 * 1000);
setTimeout(() => { if (S.profile) takeSnap('Opened', true).catch(() => {}); }, 20000);
async function versionsDialog() {
  const b = UI.modal('Versions', '<p class="ws-note">Loading…</p>');
  const draw = async () => {
    const list = await getSnaps();
    b.innerHTML = `<p class="ws-note">Snapshots of this profile. The studio also saves one automatically every 10 minutes if something changed. Restoring first saves your current state, so it can be undone from here too.</p>
    <div class="ws-row"><button type="button" class="ws-btn ws-primary" data-save>Save a named version</button></div>
    <ul class="ws-list">${list.map(s => `<li data-id="${s.id}"><span>${esc(s.name)} <small class="ws-note">${esc(fmtTime(s.t))}${s.auto ? ' · auto' : ''}</small></span><span><button type="button" class="ws-mini" data-restore>Restore</button> <button type="button" class="ws-mini" data-x aria-label="Delete version">✕</button></span></li>`).join('') || '<li class="ws-note">No versions yet.</li>'}</ul>`;
  };
  await draw();
  b.addEventListener('click', async e => {
    const li = e.target.closest('li[data-id]');
    if (e.target.closest('[data-save]')) { const n = await UI.promptBox('Save version', 'Version name', new Date().toLocaleDateString('en-AU')); if (n == null) return; await takeSnap(n || 'Version', false); UI.toast('Version saved'); versionsDialog(); }
    if (!li) return; const list = await getSnaps(), s = list.find(x => x.id === li.dataset.id); if (!s) return;
    if (e.target.closest('[data-x]')) { await WS.store.put('kv', snapKey(), list.filter(x => x !== s)); draw(); }
    if (e.target.closest('[data-restore]')) {
      if (!(await UI.confirmBox('Restore version', `Replace the current profile with “${esc(s.name)}” (${esc(fmtTime(s.t))})? Your current state is saved as a version first.`, 'Restore'))) return;
      await takeSnap('Before restore', false);
      const p = JSON.parse(s.json); const id = S.profile.id; Object.keys(S.profile).forEach(k => delete S.profile[k]); Object.assign(S.profile, p, {id});
      S.page = S.profile.pages.find(x => x.id === S.profile.activePageId) || S.profile.pages[0]; UI.closeLayer(); rerender(); UI.toast('Version restored');
    }
  });
}

/* ============ 3. backup / restore everything ============ */
async function buildBackup() {
  const profs = await WS.profiles.list(), out = [];
  for (const p of profs) out.push(JSON.parse(await WS.profiles.exportJSON(p.id)));
  return {format:'wiki-studio-backup', version:1, exported:new Date().toISOString(), device:DEVICE, profiles:out, sharedParties:WS.sharedParties, templates:await WS.store.get('kv', 'templates') || []};
}
async function backupAll() {
  const text = JSON.stringify(await buildBackup());
  download(text, `wiki-studio-backup-${new Date().toISOString().slice(0, 10)}.json`); LS.set('ws-last-backup', Date.now()); UI.toast(`Backed up ${out.length} profile${out.length === 1 ? '' : 's'}`);
}
async function restoreAll() {
  const text = await pickFile('.json,application/json'); if (!text) return;
  let j; try { j = JSON.parse(text); } catch (e) { return UI.toast('That file is not valid JSON'); }
  try {
    if (j.format === 'wiki-studio-profile') { await WS.profiles.importJSON(text); UI.toast('Profile imported — find it in the profile menu'); return; }
    if (j.format !== 'wiki-studio-backup') throw new Error('This is not a Wiki Studio backup.');
    for (const p of j.profiles) await WS.profiles.importJSON(JSON.stringify(p));
    if (j.sharedParties) { Object.keys(j.sharedParties).forEach(c => { WS.sharedParties[c] = Object.assign({}, WS.sharedParties[c], j.sharedParties[c]); }); saveShared(); }
    if (j.templates && j.templates.length) { const have = await WS.store.get('kv', 'templates') || []; await WS.store.put('kv', 'templates', have.concat(j.templates.filter(t => !have.some(h => h.id === t.id)))); }
    UI.toast(`Restored ${j.profiles.length} profile${j.profiles.length === 1 ? '' : 's'} (added as copies marked “imported”)`);
  } catch (e) { UI.toast(e.message || 'Restore failed'); }
}
setTimeout(() => { const last = LS.get('ws-last-backup', 0); if (S.profile && Date.now() - last > 14 * 864e5) { if (!last) LS.set('ws-last-backup', Date.now() - 7 * 864e5); else UI.toast('Tip: Tools → Back up everything (last backup was over 2 weeks ago)', 5000); } }, 6000);


/* ============ ☁ save to GitHub (commits a backup file to a branch of your repo) ============ */
const GH_KEY = 'ws-gh', GH = () => Object.assign({repo:'hamiltonwest/australia2028electionsimulator', branch:'studio-data', path:'wiki-studio/backup.json', auto:true, token:''}, LS.get(GH_KEY, {}));
const ghOn = () => { const g = GH(); return !!(g.token && g.repo); };
async function gh(method, url, body, accept) {
  const g = GH(), r = await fetch('https://api.github.com' + url + (method === 'GET' ? (url.includes('?') ? '&' : '?') + '_=' + Date.now() : ''), {method, cache:'no-store', headers:Object.assign({Authorization:'Bearer ' + g.token, Accept:accept || 'application/vnd.github+json', 'X-GitHub-Api-Version':'2022-11-28'}, body ? {'Content-Type':'application/json'} : {}), body:body ? JSON.stringify(body) : undefined});
  if (!r.ok) { const t = await r.text().catch(() => ''); const e = new Error(`GitHub ${r.status}: ${(t.match(/"message":"([^"]+)/) || [])[1] || r.statusText}`); e.status = r.status; throw e; }
  return accept && accept.includes('raw') ? r.text() : r.status === 204 ? null : r.json();
}
const b64 = str => { const b = new TextEncoder().encode(str); let bin = ''; for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(bin); };
const enc = p => p.split('/').map(encodeURIComponent).join('/');
async function ghEnsureBranch() {
  const g = GH();
  try { await gh('GET', `/repos/${g.repo}/git/ref/heads/${encodeURIComponent(g.branch)}`); return; } catch (e) { if (e.status !== 404) throw e; }
  const repo = await gh('GET', `/repos/${g.repo}`), ref = await gh('GET', `/repos/${g.repo}/git/ref/heads/${encodeURIComponent(repo.default_branch)}`);
  await gh('POST', `/repos/${g.repo}/git/refs`, {ref:'refs/heads/' + g.branch, sha:ref.object.sha});
}
async function ghSha() { const g = GH(); try { return (await gh('GET', `/repos/${g.repo}/contents/${enc(g.path)}?ref=${encodeURIComponent(g.branch)}`)).sha; } catch (e) { if (e.status === 404) return null; throw e; } }
let ghBusy = false, ghAgain = false;
async function ghPush(manual) {
  if (!ghOn()) return; if (ghBusy) { ghAgain = true; return; } ghBusy = true; setCloud('☁ syncing…');
  try {
    const g = GH(), data = await buildBackup(), content = b64(JSON.stringify(data));
    const put = async sha => { const r = await gh('PUT', `/repos/${g.repo}/contents/${enc(g.path)}`, Object.assign({message:`Wiki Studio save ${data.exported}`, content, branch:g.branch}, sha ? {sha} : {})); if (r && r.content && r.content.sha) LS.set('ws-gh-sha', g.repo + '|' + g.branch + '|' + g.path + '|' + r.content.sha); return r; };
    const known = () => { const k = String(LS.get('ws-gh-sha', '')), pre = g.repo + '|' + g.branch + '|' + g.path + '|'; return k.startsWith(pre) ? k.slice(pre.length) : null; };
    let sha = known(); if (!sha) sha = await ghSha();
    for (let attempt = 0; ; attempt++) {
      try { await put(sha); break; }
      catch (e) {
        if (e.status === 404 && attempt === 0) { await ghEnsureBranch(); sha = await ghSha(); continue; }
        if ((e.status === 409 || e.status === 422) && attempt < 3) { await new Promise(r => setTimeout(r, 600 * (attempt + 1))); sha = await ghSha(); continue; }
        throw e;
      }
    }
    LS.set('ws-gh-last', data.exported); setCloud('☁ ' + new Date().toLocaleTimeString('en-AU', {hour:'2-digit', minute:'2-digit'}), 'Saved to GitHub ' + new Date().toLocaleString('en-AU'));
    if (manual) UI.toast('Saved to GitHub');
  } catch (e) { setCloud('☁ save failed — tap to retry', e.message, true); if (manual) UI.toast('GitHub save failed: ' + e.message, 5000); }
  finally { ghBusy = false; ghLastAt = Date.now(); if (ghAgain) { ghAgain = false; ghPushSoon(); } }
}
/* schedule: at most once per interval while editing, and always when you leave the page */
let ghDirty = false, ghTimer = null, ghLastAt = 0;
const ghEvery = () => { const g = GH(); if (g.auto === false) return -1; return g.every == null ? 5 : +g.every; };   // minutes; 0 = only on leave; -1 = manual
const ghPushNow = () => { clearTimeout(ghTimer); ghTimer = null; if (!ghDirty) return; ghDirty = false; ghLastAt = Date.now(); ghPush(false); };
function ghPushSoon() {
  ghDirty = true; const ev = ghEvery(); if (ev <= 0 || ghTimer) return;
  const wait = Math.max(8000, ghLastAt + ev * 60000 - Date.now());
  ghTimer = setTimeout(ghPushNow, wait);
}
const ghLeave = () => { if (ghDirty && ghOn() && ghEvery() >= 0) ghPushNow(); };
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ghLeave(); });
window.addEventListener('pagehide', ghLeave);
function setCloud(t, title, bad) { let n = $('#ws-cloud'); const sv = $('#ws-save'); if (!sv) return; if (!n) { n = el('span', {id:'ws-cloud', class:'ws-cloud'}); sv.after(n); } n.textContent = t; n.title = title || ''; n.classList.toggle('bad', !!bad); }
async function ghFetch() { const g = GH(); return JSON.parse(await gh('GET', `/repos/${g.repo}/contents/${enc(g.path)}?ref=${encodeURIComponent(g.branch)}`, null, 'application/vnd.github.raw+json')); }
async function ghRestore(j) {
  for (const pj of j.profiles || []) {
    const map = {}; for (const [ref, data] of Object.entries(pj.images || {})) if (data) map[ref] = await WS.images.fromDataURL(data);
    let t = JSON.stringify(pj.profile); Object.entries(map).forEach(([a, b]) => { t = t.split(a).join(b); });
    await WS.store.put('profiles', pj.profile.id, JSON.parse(t));
  }
  if (j.sharedParties) { WS.sharedParties = j.sharedParties; saveShared(); }
  if (j.templates) await WS.store.put('kv', 'templates', j.templates);
  LS.set('ws-gh-last', j.exported); ghLoading = true; location.reload();
}
let ghLoading = false;
const baseSave = WS.profiles.save.bind(WS.profiles);
WS.profiles.save = async p => { const r = await baseSave(p); if (ghOn() && !ghLoading) ghPushSoon(); return r; };
setTimeout(async () => {
  if (!ghOn()) return; setCloud('☁ checking…');
  try {
    const j = await ghFetch(), mine = LS.get('ws-gh-last', '');
    if (j.exported && j.exported > mine && j.device !== DEVICE) {
      if (await UI.confirmBox('Newer save on GitHub', `GitHub has a save from ${esc(fmtTime(j.exported))} made on another device. Load it? This replaces the matching profiles on this device (download a backup first if unsure).`, 'Load it')) return ghRestore(j);
    }
    setCloud('☁ ' + (mine ? fmtTime(mine) : 'on'), 'GitHub sync is on');
  } catch (e) { setCloud(e.status === 404 ? '☁ on' : '☁ offline', e.message); }
}, 2500);
function ghDialog() {
  const g = GH(), b = UI.modal('Save to GitHub', '');
  b.innerHTML = `<div class="us-scen">
  <p>Your work is committed to <code>${esc(g.path)}</code> on the <code>${esc(g.branch)}</code> branch of your repo, so you can open it on any device. That branch doesn't trigger site rebuilds.</p>
  <h3>1. Make a token</h3>
  <ol class="ws-note"><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained token</a>.</li><li>Repository access: <b>Only select repositories</b> → this site's repo.</li><li>Permissions → Repository → <b>Contents: Read and write</b>.</li><li>Generate, copy, and paste it below.</li></ol>
  <h3>2. Connect</h3>
  <label class="us-opt" style="cursor:default"><span><b>Token</b><small>Kept only in this browser; sent only to GitHub</small></span></label><input class="ws-in" type="password" data-tok placeholder="github_pat_…" value="${g.token ? '••••••••' : ''}" autocomplete="off" style="width:100%">
  <details class="us-scen-d"><summary>Repo and file</summary><table class="us-scen-set"><tr><th>Repo</th><td><input class="ws-in" data-repo value="${esc(g.repo)}"></td></tr><tr><th>Branch</th><td><input class="ws-in" data-br value="${esc(g.branch)}"></td></tr><tr><th>File</th><td><input class="ws-in" data-path value="${esc(g.path)}"></td></tr></table></details>
  <label class="us-opt"><span><b>Save to GitHub</b><small>Always also saves when you leave or close the page</small></span><select class="ws-in" data-every style="width:auto">${[[1, 'Every minute'], [5, 'Every 5 minutes'], [15, 'Every 15 minutes'], [0, 'Only when I leave'], [-1, 'Manual only']].map(([v, t]) => `<option value="${v}"${v === (g.auto === false ? -1 : (g.every == null ? 5 : +g.every)) ? ' selected' : ''}>${t}</option>`).join('')}</select></label>
  <p class="ws-note" data-st>${ghOn() ? 'Connected. Last GitHub save: ' + esc(LS.get('ws-gh-last', '') ? fmtTime(LS.get('ws-gh-last', '')) : 'none yet') : 'Not connected.'}</p>
  <div class="us-opt-btns"><button type="button" class="ws-btn ws-primary" data-go>${ghOn() ? 'Save now' : 'Connect and save'}</button>${ghOn() ? '<button type="button" class="ws-btn" data-load>Load from GitHub</button><button type="button" class="ws-btn ws-danger" data-off>Disconnect</button>' : ''}</div>
  <p class="ws-note">If the repo is public, the saved file is public too.</p></div>`;
  const read = () => { const t = $('[data-tok]', b).value.trim(), cur = GH(); return Object.assign(cur, {token:t && !/^•+$/.test(t) ? t : cur.token, repo:$('[data-repo]', b).value.trim().replace(/^https:\/\/github.com\//, '').replace(/\/$/, ''), branch:$('[data-br]', b).value.trim() || 'studio-data', path:$('[data-path]', b).value.trim().replace(/^\//, '') || 'wiki-studio/backup.json', auto:+$('[data-every]', b).value !== -1, every:Math.max(0, +$('[data-every]', b).value)}); };
  b.addEventListener('change', () => { if (ghOn()) LS.set(GH_KEY, read()); });
  b.addEventListener('click', async e => {
    const st = $('[data-st]', b);
    if (e.target.closest('[data-go]')) { const c = read(); if (!c.token) return UI.toast('Paste a token first'); LS.set(GH_KEY, c); st.textContent = 'Connecting…';
      try { await gh('GET', `/repos/${c.repo}`); await ghEnsureBranch(); await ghPush(true); st.textContent = 'Connected and saved.'; setTimeout(ghDialog, 400); }
      catch (x) { st.textContent = 'Could not connect: ' + x.message; } }
    if (e.target.closest('[data-load]')) { st.textContent = 'Loading…'; try { const j = await ghFetch(); if (await UI.confirmBox('Load from GitHub', `Replace the matching profiles on this device with the GitHub save from ${esc(fmtTime(j.exported))}?`, 'Load')) ghRestore(j); } catch (x) { st.textContent = x.status === 404 ? 'No save on GitHub yet.' : x.message; } }
    if (e.target.closest('[data-off]')) { const c = GH(); c.token = ''; LS.set(GH_KEY, c); setCloud(''); UI.toast('Disconnected — token removed from this browser'); UI.closeLayer(); }
  });
}
WS.cloud = {push:ghPush, dialog:ghDialog, fetch:ghFetch, on:ghOn, saveNow:() => { ghDirty = false; clearTimeout(ghTimer); ghTimer = null; ghLastAt = Date.now(); return ghPush(true); }};

/* save status: a small fixed label at the bottom of the screen */
(function statusDock() {
  const sv = $('#ws-save'); if (!sv) return;
  const dock = el('div', {id:'ws-status', class:'ws-status', role:'status', 'aria-live':'polite'}); document.body.appendChild(dock); dock.appendChild(sv);
  new MutationObserver(() => { const c = $('#ws-cloud'); if (c && c.parentNode !== dock) dock.appendChild(c); }).observe(document.body, {childList:true, subtree:true});
  dock.addEventListener('click', e => { if (e.target.closest('#ws-cloud.bad')) ghPush(true); });
})();

/* ============ 6. wikitext validator ============ */
function checkWikitext(wt) {
  const issues = [], lines = wt.split('\n');
  const count = (re) => (wt.match(re) || []).length;
  const bal = (o, c, name) => { const a = count(o), b = count(c); if (a !== b) issues.push({sev:'error', msg:`Unbalanced ${name}: ${a} opening vs ${b} closing.`}); };
  bal(/\{\{/g, /\}\}/g, '{{ }} template braces'); bal(/\[\[/g, /\]\]/g, '[[ ]] links');
  bal(/<ref\b[^>/]*>/gi, /<\/ref>/gi, '<ref> tags');
  ['span', 'small', 'sup', 'sub', 'div', 'b', 'i', 'center'].forEach(t => bal(new RegExp('<' + t + '\\b[^>/]*>', 'gi'), new RegExp('</' + t + '>', 'gi'), `<${t}> tags`));
  lines.forEach((l, i) => {
    const m = /^\|\s*([^=|]+?)\s*=\s*$/.exec(l); if (m && !/^(image|caption|alt|footnotes|map|map_caption|map_alt)/i.test(m[1]) && /^(party|name|nominee|running_mate|candidate|ev|votes|percentage|date)/i.test(m[1])) issues.push({sev:'warn', msg:`Line ${i + 1}: “${m[1]}” is empty.`});
    if (/<span style="[^"]*"[^>]*$/.test(l)) issues.push({sev:'error', msg:`Line ${i + 1}: unfinished <span> tag.`});
    if (/\|\s*[^|=\n]*=\s*(undefined|null|NaN)\b/.test(l) || /\b(undefined|NaN)\b/.test(l)) issues.push({sev:'error', msg:`Line ${i + 1}: contains “undefined/NaN”.`});
    if (/\[\s*ref:/i.test(l)) issues.push({sev:'warn', msg:`Line ${i + 1}: an unconverted [ref: …] citation marker.`});
    if (/File:[^|\]\n]*\s{2,}/.test(l)) issues.push({sev:'warn', msg:`Line ${i + 1}: file name contains double spaces.`});
    if (/https?:\/\/[^\s|}\]]*\|/.test(l) && /\{\{(cite|URL)/i.test(l) === false && /\[https?:/.test(l) === false && /\|\s*\w+\s*=\s*https?:\/\//.test(l) === false) issues.push({sev:'warn', msg:`Line ${i + 1}: a bare URL followed by “|” may break a template.`});
  });
  const refs = [...wt.matchAll(/<ref name="?([^"\/>]+)"?\s*\/>/g)].map(m => m[1]);
  refs.forEach(n => { if (!new RegExp('<ref name="?' + n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"?\\s*>').test(wt)) issues.push({sev:'error', msg:`Reference “${n}” is used but never defined.`}); });
  if (/<ref\b/i.test(wt) && !/\{\{reflist|<references/i.test(wt)) issues.push({sev:'warn', msg:'Has <ref> citations but no {{reflist}}.'});
  if (!wt.trim()) issues.push({sev:'error', msg:'No wikitext was produced for this page.'});
  return issues;
}
function wikitextDialog() {
  let wt = ''; try { wt = WS.registry.get(S.profile.country, S.page.type).wikitext(S.page, WS.ctx(S.profile)); } catch (e) { wt = ''; var err = e.message; }
  const issues = err ? [{sev:'error', msg:'Export failed: ' + err}] : checkWikitext(wt);
  const b = UI.modal('Wikitext check', '');
  b.innerHTML = issues.length ? `<p><b>${issues.filter(i => i.sev === 'error').length} error(s), ${issues.filter(i => i.sev === 'warn').length} warning(s)</b> in the export for “${esc(S.page.title)}”.</p><ul class="ws-list">${issues.map(i => `<li class="ws-note" style="color:${i.sev === 'error' ? '#d33' : '#a66500'}">${i.sev === 'error' ? '✖' : '⚠'} ${esc(i.msg)}</li>`).join('')}</ul>` : `<p>✔ No problems found in ${wt.split('\n').length} lines of wikitext.</p>`;
  b.insertAdjacentHTML('beforeend', '<p class="ws-note">Checks braces, links, tags, empty key fields and citations. It cannot check that templates exist on Wikipedia.</p>');
}

/* ============ 10. template library ============ */
const getTpls = async () => (await WS.store.get('kv', 'templates')) || [];
async function templatesDialog() {
  const b = UI.modal('Template library', '');
  const draw = async () => {
    const list = await getTpls();
    b.innerHTML = `<p class="ws-note">Save a page (including its layout options) and reuse it in any profile.</p>
    <div class="ws-row"><button type="button" class="ws-btn ws-primary" data-save>Save this page as a template</button></div>
    <ul class="ws-list">${list.map(t => `<li data-id="${t.id}"><span>${esc(t.name)} <small class="ws-note">${esc(WS.countries[t.country] ? WS.countries[t.country].name : t.country)} · ${esc(t.type)}</small></span><span><button type="button" class="ws-mini" data-new>New page</button> ${t.type === S.page.type && t.country === S.profile.country ? '<button type="button" class="ws-mini" data-apply>Apply here</button>' : ''} <button type="button" class="ws-mini" data-x aria-label="Delete template">✕</button></span></li>`).join('') || '<li class="ws-note">No templates yet.</li>'}</ul>`;
  };
  await draw();
  b.addEventListener('click', async e => {
    if (e.target.closest('[data-save]')) {
      const n = await UI.promptBox('Save template', 'Template name', S.page.title); if (!n) return;
      const list = await getTpls(); list.unshift({id:'t' + U.uid(), name:n, country:S.profile.country, type:S.page.type, variant:S.page.variant, page:U.clone({title:S.page.title, lead:S.page.lead, data:S.page.data})});
      await WS.store.put('kv', 'templates', list); UI.toast('Template saved'); return templatesDialog();
    }
    const li = e.target.closest('li[data-id]'); if (!li) return; const list = await getTpls(), t = list.find(x => x.id === li.dataset.id); if (!t) return;
    if (e.target.closest('[data-x]')) { await WS.store.put('kv', 'templates', list.filter(x => x !== t)); return draw(); }
    if (t.country !== S.profile.country) return UI.toast(`This template is for ${WS.countries[t.country].name}. Switch country first.`);
    if (e.target.closest('[data-new]')) {
      const pg = Object.assign(U.clone(t.page), {id:'pg_' + U.uid(), type:t.type, variant:t.variant, title:t.page.title + ' (from template)'});
      S.profile.pages.push(pg); S.page = pg; S.profile.activePageId = pg.id; UI.closeLayer(); rerender(); UI.toast('Page added');
    }
    if (e.target.closest('[data-apply]')) { UI.commit(p => { p.data = U.clone(t.page.data); p.lead = t.page.lead; p.variant = t.variant; }); UI.closeLayer(); UI.toast('Template applied — Undo to revert'); }
  });
}

/* ============ 11. scenario swing (US election pages) ============ */
function swingDialog() {
  if (WS.usSwing) return WS.usSwing.open();
  const d = S.page.data, cs = d.candidates || [];
  if (S.page.type !== 'uspres' || cs.length < 2) return UI.toast('Open a US presidential election page first');
  const A = cs[0], B = cs[1], name = c => U.text(c.name || c.id);
  const byId = Object.fromEntries(cs.map(c => [c.id, c]));
  const calc = sw => {
    const states = U.clone(d.map.states);
    Object.values(states).forEach(s => {
      const shift = (v, tot) => { const a = U.num(v.votes && v.votes[A.id]), b = U.num(v.votes && v.votes[B.id]); if (a == null || b == null) return; const t = U.num(tot) || cs.reduce((x, c) => x + (U.num(v.votes[c.id]) || 0), 0), mv = Math.round(t * sw / 200); const m = Math.max(-b, Math.min(a, mv)) ; v.votes[A.id] = String(a - m); v.votes[B.id] = String(b + m); return (b + m) > (a - m) ? B.id : (b + m) < (a - m) ? A.id : null; };
      if (s.votes && !s.nv) { const was = s.w, topIsAB = was === A.id || was === B.id; const nw = shift(s, s.total); if (nw && (topIsAB || !was)) s.w = nw; }
      if (s.split && s.dist) s.dist.forEach(x => { if (x.votes) { const nw = shift(x, null); if (nw && (x.w === A.id || x.w === B.id || !x.w)) x.w = nw; } });
    });
    return states;
  };
  const tally = states => { const t = {}; cs.forEach(c => t[c.id] = 0); Object.values(states).forEach(s => { if (s.nv) return; const o = WS.usMap.stateAlloc(s, byId).out; Object.keys(o).forEach(k => { t[k] = (t[k] || 0) + (o[k] || 0); }); }); return t; };
  const b = UI.modal('Swing scenario', `<p class="ws-note">Shift the national vote between the top two candidates and see which states flip. State vote counts move by the same number of points in every state.</p>
    <div class="ws-sl"><label>← ${esc(name(A))} · swing (points) · ${esc(name(B))} →</label><input type="range" min="-15" max="15" step="0.5" value="0" data-sw style="width:100%"></div>
    <div class="ws-row"><b data-out></b></div><div class="ws-note" data-flips></div>
    <div class="ws-row" style="justify-content:flex-end"><button type="button" class="ws-btn" data-reset>Reset</button><button type="button" class="ws-btn ws-primary" data-apply>Apply to map and results</button></div>`);
  const upd = () => {
    const sw = +$('[data-sw]', b).value, st = calc(sw), t = tally(st), flips = Object.keys(st).filter(k => st[k].w !== d.map.states[k].w);
    $('[data-out]', b).textContent = `Swing ${sw > 0 ? '+' : ''}${sw} → ${cs.slice(0, 3).map(c => `${name(c).split(' ').pop()} ${t[c.id] || 0}`).join(' · ')}`;
    $('[data-flips]', b).textContent = flips.length ? 'Flipped: ' + flips.map(k => `${k} (${name(byId[st[k].w] || {name:'?'}).split(' ').pop()})`).join(', ') : 'No states flip.';
  };
  b.addEventListener('input', e => { if (e.target.matches('[data-sw]')) upd(); });
  b.addEventListener('click', e => {
    if (e.target.closest('[data-reset]')) { $('[data-sw]', b).value = 0; upd(); }
    if (e.target.closest('[data-apply]')) {
      const sw = +$('[data-sw]', b).value; if (!sw) return UI.closeLayer();
      UI.commit(p => { const st = calc(sw); p.data.map.states = st; p.data.autoOrder = true; });
      UI.closeLayer(); UI.toast('Swing applied — Undo to revert');
    }
  });
  upd();
}

/* ============ 12. bulk edit (president / PM lists) ============ */
function bulkDialog() {
  if (S.page.type !== 'pmlist') return UI.toast('Open a list of leaders first');
  const L = S.page.data.lines || [], parties = WS.parties.all(S.profile), sel = new Set();
  const b = UI.modal('Bulk edit lines', '');
  const draw = () => {
    b.innerHTML = `<p class="ws-note">Tick lines, then change them together. Or paste rows from a spreadsheet (name, party, start, end).</p>
    <div class="ws-row"><button type="button" class="ws-mini" data-all>All</button><button type="button" class="ws-mini" data-none>None</button><span class="ws-note">${sel.size} selected</span></div>
    <div class="ws-bulklist">${L.map((l, i) => `<label class="ws-bl"><input type="checkbox" data-i="${i}"${sel.has(i) ? ' checked' : ''}> <b>${esc(U.text((l.pm || {}).name || ''))}</b> <small>${esc(U.text(l.start || ''))}–${esc(U.text(l.end || ''))} · ${esc(U.text((l.party || {}).html || (l.party || {}).party || ''))}</small></label>`).join('')}</div>
    <div class="ws-row"><select class="ws-in" data-party aria-label="Party"><option value="">Party…</option>${Object.entries(parties).map(([k, p]) => `<option value="${esc(k)}">${esc(p.name)}</option>`).join('')}</select><button type="button" class="ws-btn" data-setparty>Set party</button></div>
    <div class="ws-row"><input class="ws-in" data-start placeholder="Start date" aria-label="Start date"><input class="ws-in" data-end placeholder="End date" aria-label="End date"><button type="button" class="ws-btn" data-setdates>Set dates</button></div>
    <div class="ws-row"><button type="button" class="ws-btn" data-cut>Clear end dates</button><button type="button" class="ws-btn ws-danger" data-del>Delete selected</button></div>
    <p><b>Paste from spreadsheet</b></p><textarea class="ws-pre" data-paste rows="4" placeholder="Name&#9;Party&#9;Start&#9;End"></textarea>
    <div class="ws-row"><button type="button" class="ws-btn" data-upd>Update selected rows in order</button><button type="button" class="ws-btn" data-app>Append as new lines</button></div>`;
  };
  draw();
  const find = n => { n = String(n || '').trim().toLowerCase(); return Object.keys(parties).find(k => parties[k].name.toLowerCase() === n || (parties[k].short || '').toLowerCase() === n || k === n) || null; };
  const setParty = (l, k) => { l.party = Object.assign({}, l.party, {party:k, color:'', html:parties[k].name}); };
  const rows = () => (($('[data-paste]', b) || {}).value || '').split('\n').map(r => r.split('\t')).filter(r => r.some(x => x.trim()));
  b.addEventListener('change', e => { if (e.target.matches('[data-i]')) { const i = +e.target.dataset.i; e.target.checked ? sel.add(i) : sel.delete(i); } });
  b.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) return; const ix = [...sel].sort((a, c) => a - c);
    if (t.matches('[data-all]')) { L.forEach((_, i) => sel.add(i)); return draw(); }
    if (t.matches('[data-none]')) { sel.clear(); return draw(); }
    const need = () => ix.length ? true : (UI.toast('Tick some lines first'), false);
    if (t.matches('[data-setparty]')) { const k = $('[data-party]', b).value; if (!k || !need()) return; UI.commit(p => ix.forEach(i => setParty(p.data.lines[i], k))); UI.toast(`Party set on ${ix.length} line(s)`); draw(); }
    if (t.matches('[data-setdates]')) { const s = $('[data-start]', b).value.trim(), en = $('[data-end]', b).value.trim(); if (!(s || en) || !need()) return; UI.commit(p => ix.forEach(i => { if (s) p.data.lines[i].start = s; if (en) p.data.lines[i].end = en; })); UI.toast('Dates set'); draw(); }
    if (t.matches('[data-cut]')) { if (!need()) return; UI.commit(p => ix.forEach(i => { p.data.lines[i].end = ''; })); UI.toast('End dates cleared'); draw(); }
    if (t.matches('[data-del]')) { if (!need()) return; UI.confirmBox('Delete lines', `Delete ${ix.length} selected line(s)? You can undo this.`, 'Delete', true).then(ok => { if (!ok) return; UI.commit(p => { p.data.lines = p.data.lines.filter((_, i) => !sel.has(i)); }); UI.closeLayer(); }); }
    if (t.matches('[data-upd]')) { const r = rows(); if (!r.length || !need()) return; UI.commit(p => ix.forEach((i, n) => { const x = r[n]; if (!x) return; const l = p.data.lines[i]; if (x[0] && x[0].trim()) l.pm = Object.assign({}, l.pm, {name:x[0].trim()}); const k = find(x[1]); if (k) setParty(l, k); if (x[2] && x[2].trim()) l.start = x[2].trim(); if (x[3] != null && x[3].trim()) l.end = x[3].trim(); })); UI.toast(`Updated ${Math.min(r.length, ix.length)} line(s)`); draw(); }
    if (t.matches('[data-app]')) { const r = rows(); if (!r.length) return; UI.commit(p => r.forEach(x => { const l = U.clone(p.data.lines[p.data.lines.length - 1]); const nl = Object.assign(U.clone(l), {pmk:'pm' + U.uid(), start:(x[2] || '').trim(), end:(x[3] || '').trim()}); nl.pm = Object.assign({}, l.pm, {name:(x[0] || '').trim() || 'New', no:'', img:'', life:'', link:''}); const k = find(x[1]); if (k) setParty(nl, k); p.data.lines.push(nl); })); UI.toast(`Added ${r.length} line(s)`); UI.closeLayer(); }
  });
}

/* ============ 14. citations: type [ref: text] in any text field ============ */
(function citations() {
  let last = null;
  document.addEventListener('focusin', e => { if (e.target.isContentEditable) last = e.target; });
  const refRe = /\[ref:\s*([^\]]+)\]/gi;
  const origV = WS.wtx.v; let seen;
  WS.wtx.v = s => {
    const refs = []; const t = String(s == null ? '' : s).replace(refRe, (m, x) => { refs.push(x.trim()); return `\u0001${refs.length - 1}\u0002`; });
    const out = origV(t); if (!refs.length) return out;
    return out.replace(/\u0001(\d+)\u0002/g, (m, i) => { const x = refs[+i]; seen = seen || new Map(); if (!seen.has(x)) { seen.set(x, 'r' + (seen.size + 1)); return `<ref name="${seen.get(x)}">${x}</ref>`; } return `<ref name="${seen.get(x)}" />`; });
  };
  Object.values(WS.registry.modules).forEach(mc => Object.values(mc).forEach(m => { if (!m.wikitext || m.__refwrap) return; const f = m.wikitext; m.__refwrap = 1; m.wikitext = function () { seen = null; let out = f.apply(this, arguments); if (seen && seen.size && !/\{\{reflist|<references/i.test(out)) out += '\n\n== References ==\n{{reflist}}'; seen = null; return out; }; }));
  const pass = () => {
    const art = $('#ws-article'); if (!art || S.mode !== 'read') { $$('.ws-reflist').forEach(n => n.remove()); return; }
    obs.disconnect();
    const list = []; const w = document.createTreeWalker(art, NodeFilter.SHOW_TEXT); const nodes = []; for (let n; (n = w.nextNode());) if (/\[ref:/i.test(n.nodeValue) && !n.parentElement.closest('.ws-reflist,script,style')) nodes.push(n);
    nodes.forEach(n => { const frag = document.createDocumentFragment(); let i = 0; const v = n.nodeValue; v.replace(refRe, (m, x, off) => { frag.appendChild(document.createTextNode(v.slice(i, off))); let k = list.indexOf(x.trim()); if (k < 0) { list.push(x.trim()); k = list.length - 1; } const s = el('sup', {class:'ws-ref', id:'wsr' + k, title:x.trim()}, `<a href="#wsn${k}">[${k + 1}]</a>`); frag.appendChild(s); i = off + m.length; return m; }); frag.appendChild(document.createTextNode(v.slice(i))); n.replaceWith(frag); });
    $$('.ws-reflist').forEach(n => n.remove());
    if (list.length) art.appendChild(el('div', {class:'ws-reflist'}, `<h2>References</h2><ol>${list.map((x, k) => `<li id="wsn${k}"><a href="#wsr${k}" aria-label="Back to text">↑</a> ${esc(x)}</li>`).join('')}</ol>`));
    arm();
  };
  const obs = new MutationObserver(U.debounce(pass, 120)); const arm = () => { const a = $('#ws-article'); if (a) obs.observe(a, {childList:true, subtree:true, characterData:true}); };
  arm(); setTimeout(pass, 1500);
  WS.citeDialog = () => {
    const b = UI.modal('Add citation', `<p class="ws-note">Citations are written into any text as <code>[ref: your source]</code>. In Read mode they show as numbered footnotes; the wikitext export turns them into <code>&lt;ref&gt;</code> tags plus a {{reflist}}.</p>
    <textarea class="ws-in" data-t rows="3" placeholder="e.g. Smith, J. (2024). Title. Publisher. https://example.org" style="width:100%"></textarea>
    <div class="ws-row"><button type="button" class="ws-btn ws-primary" data-ins>${last ? 'Insert at cursor' : 'Copy marker'}</button></div>`);
    b.addEventListener('click', e => { if (!e.target.closest('[data-ins]')) return; const t = $('[data-t]', b).value.trim().replace(/\]/g, ')'); if (!t) return; const m = `[ref: ${t}]`; UI.closeLayer();
      if (last && document.contains(last)) { last.focus(); document.execCommand('insertText', false, m); UI.toast('Citation inserted'); } else { navigator.clipboard && navigator.clipboard.writeText(m); UI.toast('Marker copied — paste it into a text field'); } });
  };
})();

/* ============ 15. accessibility ============ */
const A11Y_KEY = 'ws-a11y', A = Object.assign({big:false, contrast:false, motion:false}, LS.get(A11Y_KEY, {}));
const applyA11y = () => { document.body.classList.toggle('ws-a11y-big', !!A.big); document.body.classList.toggle('ws-a11y-contrast', !!A.contrast); document.body.classList.toggle('ws-a11y-still', !!A.motion); };
applyA11y();
(function a11yAuto() {
  if (!$('#ws-skip')) { const a = el('a', {href:'#ws-article', id:'ws-skip', class:'ws-skip'}, 'Skip to article'); document.body.prepend(a); a.addEventListener('click', e => { e.preventDefault(); const t = $('#ws-article'); t.setAttribute('tabindex', '-1'); t.focus(); }); }
  const fix = () => {
    const art = $('#ws-article'); if (!art) return;
    $$('img:not([alt])', art).forEach(i => i.setAttribute('alt', i.title || ''));
    $$('svg.usmap', art).forEach(m => { if (m.getAttribute('role')) return; m.setAttribute('role', 'img'); try { const d = S.page.data, cs = d.candidates || [], byId = Object.fromEntries(cs.map(c => [c.id, c])), t = {}; Object.values(d.map.states).forEach(s => { if (s.nv) return; const o = WS.usMap.stateAlloc(s, byId).out; Object.keys(o).forEach(k => t[k] = (t[k] || 0) + o[k]); }); m.setAttribute('aria-label', `Electoral College map for ${S.page.title}. ` + cs.map(c => `${U.text(c.name)}: ${t[c.id] || 0} electoral votes`).join('; ') + '.'); } catch (e) { m.setAttribute('aria-label', 'Electoral College map'); } });
    $$('button:not([aria-label]):empty', document).forEach(b => { if (!b.title) return; b.setAttribute('aria-label', b.title); });
  };
  new MutationObserver(U.debounce(fix, 300)).observe(document.body, {childList:true, subtree:true}); fix();
})();
function a11yDialog() {
  const b = UI.modal('Accessibility', '');
  const draw = () => {
    const c = WS.ctx(S.profile), used = new Set(); try { JSON.stringify(S.page.data, (k, v) => { if (k === 'party' && typeof v === 'string') used.add(v); if (k === 'party' && v && typeof v === 'object' && v.party) used.add(v.party); return v; }); } catch (e) {}
    const rows = [...used].map(k => { const p = WS.parties.get(S.profile, k); if (!p) return null; const col = WS.parties.color(S.profile, k), r = ratio(col, bestText(col)); return {name:p.name, col, r, txt:bestText(col)}; }).filter(Boolean).sort((a, z) => (a.r || 99) - (z.r || 99));
    b.innerHTML = `<label class="ws-row"><input type="checkbox" data-o="big"${A.big ? ' checked' : ''}> Larger tap targets and text spacing</label>
    <label class="ws-row"><input type="checkbox" data-o="contrast"${A.contrast ? ' checked' : ''}> Stronger outlines and focus rings</label>
    <label class="ws-row"><input type="checkbox" data-o="motion"${A.motion ? ' checked' : ''}> Turn off animations</label>
    <p><b>Colour contrast on this page</b></p><p class="ws-note">Party fill vs the best text colour (WCAG AA needs 4.5:1 for normal text).</p>
    <ul class="ws-list">${rows.map(r => `<li><span><i style="display:inline-block;width:1.4em;height:1em;vertical-align:-2px;background:${esc(r.col)};border:1px solid #888"></i> ${esc(r.name)}</span><span class="ws-note" style="color:${r.r < 4.5 ? '#a66500' : 'inherit'}">${r.r ? r.r.toFixed(1) + ':1 · ' + (r.txt === '#ffffff' ? 'white text' : 'black text') + (r.r < 4.5 ? ' ⚠' : ' ✔') : ''}</span></li>`).join('') || '<li class="ws-note">No parties on this page.</li>'}</ul>`;
  };
  draw();
  b.addEventListener('change', e => { const o = e.target.dataset && e.target.dataset.o; if (!o) return; A[o] = e.target.checked; LS.set(A11Y_KEY, A); applyA11y(); });
}

/* ============ 1(old). find: pages, elections, candidates, leaders ============ */
function findDialog() {
  const b = UI.modal('Find', `<input class="ws-in" data-q placeholder="Search pages, election years, candidates, leaders…" aria-label="Search" style="width:100%" autocomplete="off"><ul class="ws-list" data-res></ul>`);
  const q0 = $('[data-q]', b); setTimeout(() => q0.focus(), 30);
  const US = window.WS_US;
  const run = () => {
    const q = q0.value.trim().toLowerCase(), out = []; if (q.length < 2) return $('[data-res]', b).innerHTML = '<li class="ws-note">Type at least 2 letters.</li>';
    S.profile.pages.forEach(pg => { if ((pg.title || '').toLowerCase().includes(q)) out.push({label:pg.title, sub:'Page', go:() => UI.goPage(pg.id)}); });
    S.profile.pages.filter(pg => pg.type === 'pmlist').forEach(pg => (pg.data.lines || []).forEach((l, i) => { const n = U.text((l.pm || {}).name || ''); if (n.toLowerCase().includes(q)) out.push({label:n, sub:`${pg.title} · line ${i + 1}`, go:() => { UI.goPage(pg.id); setTimeout(() => { const t = $$('#ws-article [data-e]').find(x => x.textContent.trim() === n); if (t) t.scrollIntoView({block:'center'}); }, 300); }}); }));
    const up = S.profile.pages.find(p => p.type === 'uspres');
    if (US && US.elections && up) Object.entries(US.elections).forEach(([lab, e]) => {
      const names = (e.cands || []).map(c => c[0]).concat((e.cands || []).map(c => c[2] || ''));
      const hit = lab.toLowerCase().includes(q) ? 'Election' : (names.find(n => n && n.toLowerCase().includes(q)) ? 'Candidate: ' + names.find(n => n && n.toLowerCase().includes(q)) : '');
      if (hit) out.push({label:`${lab} presidential election`, sub:hit, go:() => { UI.goPage(up.id); setTimeout(() => WS.usSwitchYear && WS.usSwitchYear(lab), 120); }});
    });
    Object.entries(WS.countries).forEach(([k, c]) => { if (c.ready && c.name.toLowerCase().includes(q) && k !== S.profile.country) out.push({label:c.name, sub:'Country (switch)', go:() => { const s = $('#ws-country'); s.value = k; s.dispatchEvent(new Event('change', {bubbles:true})); }}); });
    const seen = new Set(); const uniq = out.filter(o => { const key = o.label + o.sub; if (seen.has(key)) return false; seen.add(key); return true; }).slice(0, 40);
    const R = $('[data-res]', b); R.innerHTML = uniq.map((o, i) => `<li tabindex="0" role="button" data-i="${i}"><span>${esc(o.label)} <small class="ws-note">${esc(o.sub)}</small></span></li>`).join('') || '<li class="ws-note">No matches.</li>';
    R._items = uniq;
  };
  q0.addEventListener('input', run);
  b.addEventListener('click', e => { const li = e.target.closest('li[data-i]'); if (!li) return; const it = $('[data-res]', b)._items[+li.dataset.i]; UI.closeLayer(); it.go(); });
  b.addEventListener('keydown', e => { if (e.key === 'Enter') { const li = $('[data-res] li[data-i]', b); if (li) li.click(); } });
}

/* ============ dock a dialog beside the infobox on wide screens ============ */
WS.dockPanel = b => {
  if (window.innerWidth < 1000) return; const p = b.closest('.ws-modal'), layer = $('#ws-layer'); if (!p) return;
  const box = $('.usg-cell.on .wpib-us') || $('#ws-article .wpib'), W = 380, gap = 16;
  let left = window.innerWidth - W - gap;
  if (box) { const r = box.getBoundingClientRect(), right = window.innerWidth - r.right, lft = r.left; left = right >= W + gap * 2 ? r.right + gap : lft >= W + gap * 2 ? r.left - gap - W : (right >= lft ? window.innerWidth - W - gap : gap); }
  p.classList.add('ws-dock'); p.style.left = Math.round(left) + 'px'; layer.classList.add('ws-docked');
  const off = () => { layer.classList.remove('ws-docked'); }; p.onLayerClose = off;
};

/* ============ party colour panel (H.swatch buttons) ============ */
const RC_KEY = 'ws-recent-colors', CP_KEY = 'ws-color-all';
const recentColors = () => LS.get(RC_KEY, []);
const pushRecent = h => { const r = recentColors().filter(x => x.toLowerCase() !== h.toLowerCase()); r.unshift(h); LS.set(RC_KEY, r.slice(0, 14)); };
function applyColor(path, hex, party, all) {
  UI.commit(pg => {
    U.set(pg, path, hex);
    if (!all || !party) return;
    const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk);
      if (o.party === party && ('color' in o || 'html' in o || Object.keys(o).length <= 3)) o.color = hex;
      Object.keys(o).forEach(k => { if (k === 'archive' || k === 'grid' || k === 'sw') return; walk(o[k]); }); };
    walk(pg.data);
  });
}
function colorPanel(btn) {
  const path = btn.dataset.colorpath, party = btn.dataset.colorparty || '', cur = btn.dataset.colorhex || '#888888', c = WS.ctx(S.profile);
  const pname = party ? c.pname(party) : '', def = party ? WS.parties.color(S.profile, party) : '';
  const scope = S.page.type === 'uspres' ? 'this infobox' : 'this page';
  const cm = S.page.type === 'uspres' && /^data\.candidates\.(\d+)\./.exec(path), cpath = cm ? 'data.candidates.' + cm[1] : '', cand = cm ? U.get(S.page, cpath) : null;
  const autoName = hex => { try { const n = WS.usMap.colorName(WS.usMap.candColor(c, {party, color:hex})); return n.charAt(0).toUpperCase() + n.slice(1); } catch (e) { return ''; } };
  const b = UI.modal('Colour', '', {small:true, top:true});
  b.innerHTML = `<div class="ws-cpanel">
    <div class="ws-cp-top"><input type="color" data-c value="${esc(cur)}" aria-label="Colour"><input class="ws-in" data-hex value="${esc(cur.toUpperCase())}" maxlength="7" aria-label="Hex colour" spellcheck="false"></div>
    ${party ? `<label class="us-opt"><span><b>Apply to every ${esc(pname)} colour in ${scope}</b><small>${cand ? 'Party cells, portrait and vote bars, sliders and the map' : 'Party cells, portrait bars and the map'}</small></span><input type="checkbox" data-all${LS.get(CP_KEY, true) ? ' checked' : ''}></label>` : ''}
    ${cand ? `<label class="us-opt" style="cursor:default"><span><b>Name in map caption</b><small>e.g. “Crimson denotes states won by…”. Leave blank for automatic.</small></span></label><input class="ws-in" data-cname value="${esc(U.text(cand.mapColorName || ''))}" placeholder="${esc(autoName(cur))}" aria-label="Colour name in map caption" style="width:100%;margin-bottom:8px">` : ''}
    ${def ? `<button type="button" class="ws-mini" data-def>↺ ${esc(pname)} default (${esc(String(def).toUpperCase())})</button>` : ''}
    <div class="ws-cp-h">Recent</div><div class="ws-cp-recent">${recentColors().map(h => `<button type="button" data-rc="${esc(h)}" title="${esc(h)}" style="background:${esc(h)}"></button>`).join('') || '<span class="ws-note">Colours you pick will appear here.</span>'}</div>
    <div class="us-scen-foot" style="justify-content:flex-end"><button type="button" class="ws-btn ws-primary" data-ok>Done</button></div></div>`;
  const ci = $('[data-c]', b), hi = $('[data-hex]', b), all = () => { const x = $('[data-all]', b); return !!(x && x.checked); };
  let last = cur;
  const set = U.debounce(h => { if (!/^#[0-9a-f]{6}$/i.test(h) || h.toLowerCase() === last.toLowerCase()) return; last = h; applyColor(path, h, party, all()); }, 160);
  ci.addEventListener('input', () => { hi.value = ci.value.toUpperCase(); set(ci.value); });
  const cn = $('[data-cname]', b);
  if (cn) { const setName = U.debounce(() => UI.commit(pg => { const t = U.get(pg, cpath); if (t) t.mapColorName = cn.value.trim(); }), 300); cn.addEventListener('input', setName);
    const refresh = () => { if (!cn.value) cn.placeholder = autoName(ci.value); }; ci.addEventListener('input', refresh); hi.addEventListener('input', refresh); }
  hi.addEventListener('input', () => { let v = hi.value.trim(); if (!v.startsWith('#')) v = '#' + v; if (/^#[0-9a-f]{3}$/i.test(v)) v = '#' + v.slice(1).split('').map(x => x + x).join(''); if (/^#[0-9a-f]{6}$/i.test(v)) { ci.value = v; set(v); } });
  b.addEventListener('change', e => { if (e.target.matches('[data-all]')) { LS.set(CP_KEY, e.target.checked); if (e.target.checked && last.toLowerCase() !== cur.toLowerCase()) applyColor(path, last, party, true); } });
  b.addEventListener('click', e => {
    const r = e.target.closest('[data-rc]'); if (r) { ci.value = r.dataset.rc; hi.value = r.dataset.rc.toUpperCase(); set(r.dataset.rc); return; }
    if (e.target.closest('[data-def]')) { UI.commit(pg => { U.set(pg, path, ''); if (all() && party) { const walk = o => { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) return o.forEach(walk); if (o.party === party && 'color' in o) o.color = ''; Object.keys(o).forEach(k => { if (k !== 'archive' && k !== 'grid' && k !== 'sw') walk(o[k]); }); }; walk(pg.data); } }); UI.closeLayer(); return; }
    if (e.target.closest('[data-ok]')) UI.closeLayer();
  });
  b.closest('.ws-modal').onLayerClose = () => { if (last.toLowerCase() !== cur.toLowerCase()) pushRecent(last); };
}
document.addEventListener('click', e => { const t = e.target.closest('.ws-colorpick[data-colorpath]'); if (!t) return; e.preventDefault(); e.stopPropagation(); colorPanel(t); }, true);

/* no long-press menus or selection inside the image picker / cropper */
['contextmenu', 'selectstart', 'dragstart'].forEach(ev => document.addEventListener(ev, e => { const t = e.target; if (t.closest && t.closest('.ws-image-picker') && !t.closest('input,textarea')) e.preventDefault(); }, true));

/* ============ Tools menu ============ */
function toolsMenu() {
  const isUS = S.page.type === 'uspres', isList = S.page.type === 'pmlist';
  UI.menuSheet('Tools', [
    ['@search Find…\nPages, years and candidates (Ctrl+K)', findDialog],
    ['@history Versions and restore', versionsDialog],
    ['@cloud Save to GitHub\n' + (ghOn() ? 'Sync is on' : 'Off — set up automatic saving'), ghDialog],
    ['@download Back up everything\nDownload a backup file', backupAll],
    ['@upload Restore from backup file', restoreAll],
    ['@check Check wikitext\nFind problems on this page', wikitextDialog],
    ['@template Template library', templatesDialog],
    ['@palette Shared party table\nNames, colours and icons', () => partiesDialog()],
    ['@chart Scenario and swing\n' + (isUS ? 'Vote shares, turnout and presets' : 'Open a presidential election page to use'), swingDialog, !isUS],
    ['@edit Bulk edit lines\n' + (isList ? 'Edit many rows at once' : 'Open a list page to use'), bulkDialog, !isList],
    ['@quote Add citation', WS.citeDialog],
    ['@a11y Accessibility', a11yDialog],
    ['@chart Ideological lean accuracy\nBenchmarks, held-out tests and calibration', () => WS.usLeanAccuracy && WS.usLeanAccuracy()],
    ['@quote Credits & data sources\nWikipedia, Voteview, MIT Election Lab and more', () => { location.href = 'wiki-studio-credits.html'; }]
  ]);
}
WS.tools = {open:toolsMenu, find:findDialog, versions:versionsDialog, backup:backupAll, restore:restoreAll, check:checkWikitext, parties:partiesDialog, swing:swingDialog, bulk:bulkDialog};
const addBtn = (host, cls, before) => { if (!host || $('[data-tools]', host)) return; const b = el('button', {type:'button', class:cls, 'data-tools':'1'}, (WS.icon ? WS.icon('tools') : '') + '<span>Tools</span>'); b.addEventListener('click', toolsMenu); before ? host.insertBefore(b, before) : host.appendChild(b); };
addBtn($('#ws-sidetab-p'), '', $('#ws-sidetab-us'));
addBtn($('#ws-side'), 'vside-new');
document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); if (S.profile) findDialog(); } });
})();
