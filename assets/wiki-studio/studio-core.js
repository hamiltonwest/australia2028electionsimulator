/* Hidden Wikipedia Studio — core: config, utilities, storage (IndexedDB), profiles, history, registries.
   Everything lives under window.WS so nothing leaks into the main site. */
(function(){
'use strict';
const WS = window.WS = window.WS || {};

/* ---------- config ---------- */
WS.config = {
  /* SHA-256 of the secret code that unlocks profile deletion. The raw code is never stored.
     To change it: printf '%s' 'your-new-code' | sha256sum   and paste the hex here. */
  DELETE_SECRET_HASH: 'b4acdec0b9cafaffbb9d2bbd6b6f1b3a3062533fa9e0fc5a3702d81d0aca09eb',
  DB_NAME: 'wiki-studio',
  DB_VERSION: 1,
  HISTORY_LIMIT: 120,
  MOBILE_BP: 768
};

/* ---------- countries (Phase 1: Australia; US/UK are registered as "coming soon") ---------- */
WS.countries = {
  AU: {name:'Australia', ready:true, data:() => window.WS_AU},
  US: {name:'USA', ready:true, data:() => window.WS_US},
  UK: {name:'UK', ready:false}
};

/* ---------- utilities ---------- */
const U = WS.util = {};
U.uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
U.clone = o => o == null ? o : JSON.parse(JSON.stringify(o));
U.esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
U.attr = U.esc;
/* rich text fields hold a small safe subset of HTML (b, i, br, a, sup, small, span, abbr) */
U.safeHTML = s => {
  s = String(s == null ? '' : s);
  if (!/[<&]/.test(s)) return s;
  const t = document.createElement('template'); t.innerHTML = s;
  const OK = {B:1,STRONG:1,I:1,EM:1,BR:1,A:1,SUP:1,SUB:1,SMALL:1,SPAN:1,ABBR:1,U:1,S:1,IMG:1};
  const walk = n => { [...n.childNodes].forEach(c => {
    if (c.nodeType === 1) {
      if (!OK[c.tagName]) { c.replaceWith(...c.childNodes); walk(n); return; }
      [...c.attributes].forEach(a => { const keep = (a.name === 'href' && /^https?:/i.test(a.value)) || a.name === 'title' || a.name === 'style' || (c.tagName === 'IMG' && ((a.name === 'src' && /^(https:|assets\/|data:image\/)/i.test(a.value)) || a.name === 'alt')) || (a.name === 'class' && /^(reference|nobold)$/.test(a.value)); if (!keep) c.removeAttribute(a.name); if (a.name === 'style' && /url\(|expression/i.test(a.value)) c.removeAttribute('style'); });
      walk(c);
    } else if (c.nodeType !== 3) c.remove();
  }); };
  walk(t.content);
  const d = document.createElement('div'); d.appendChild(t.content); return d.innerHTML;
};
U.text = s => { const d = document.createElement('div'); d.innerHTML = String(s || ''); return d.textContent; };
U.get = (o, path) => { if (!path) return o; return String(path).split('.').reduce((a, k) => a == null ? undefined : a[k], o); };
U.set = (o, path, v) => { const ks = String(path).split('.'); let a = o; for (let i = 0; i < ks.length - 1; i++) { const k = ks[i]; if (a[k] == null || typeof a[k] !== 'object') a[k] = /^\d+$/.test(ks[i+1]) ? [] : {}; a = a[k]; } a[ks[ks.length-1]] = v; };
U.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
U.num = v => { if (typeof v === 'number') return v; const t = String(v == null ? '' : v).replace(/<sup[\s\S]*?<\/sup>/gi, '').replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace('−', '-'); const n = parseFloat(t.replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; };
U.fmtInt = n => n == null ? '' : Math.round(n).toLocaleString('en-AU');
U.isMobile = () => window.innerWidth < WS.config.MOBILE_BP;
U.sha256 = async s => {
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
};

/* dates: accept ISO (1901-01-01), "3 May 2025", "May 3, 2025"; format as Wikipedia does ("3 May 2025") */
const MON = ['January','February','March','April','May','June','July','August','September','October','November','December'];
U.MON = MON;
U.parseDate = s => {
  s = U.text(s).trim(); if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (m) return new Date(Date.UTC(+m[1], +m[2]-1, +m[3]));
  m = s.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/); if (m) { const mi = MON.findIndex(x => x.toLowerCase().startsWith(m[2].toLowerCase().slice(0,3))); if (mi >= 0) return new Date(Date.UTC(+m[3], mi, +m[1])); }
  m = s.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/); if (m) { const mi = MON.findIndex(x => x.toLowerCase().startsWith(m[1].toLowerCase().slice(0,3))); if (mi >= 0) return new Date(Date.UTC(+m[3], mi, +m[2])); }
  return null;
};
U.fmtDate = s => { const d = U.parseDate(s); return d ? `${d.getUTCDate()} ${MON[d.getUTCMonth()]} ${d.getUTCFullYear()}` : (s || ''); };
U.today = () => { const n = new Date(); return new Date(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate())); };
/* "2 years, 343 days" (Wikipedia's {{age in years and days}}) */
U.duration = (a, b) => {
  const s = U.parseDate(a); let e = b ? U.parseDate(b) : U.today(); if (!s || !e) return '';
  let y = e.getUTCFullYear() - s.getUTCFullYear();
  let anniv = new Date(Date.UTC(s.getUTCFullYear() + y, s.getUTCMonth(), s.getUTCDate()));
  if (anniv > e) { y--; anniv = new Date(Date.UTC(s.getUTCFullYear() + y, s.getUTCMonth(), s.getUTCDate())); }
  const d = Math.round((e - anniv) / 864e5);
  const ys = y > 0 ? `${y} year${y === 1 ? '' : 's'}, ` : '';
  return `${ys}${d} day${d === 1 ? '' : 's'}`;
};

/* ---------- storage: IndexedDB with an in-memory fallback ---------- */
const mem = {profiles:new Map(), images:new Map(), kv:new Map()};
let dbp = null;
const openDB = () => dbp || (dbp = new Promise(res => {
  if (!('indexedDB' in window)) return res(null);
  let req; try { req = indexedDB.open(WS.config.DB_NAME, WS.config.DB_VERSION); } catch (e) { return res(null); }
  req.onupgradeneeded = () => { const db = req.result; ['profiles','images','kv'].forEach(n => { if (!db.objectStoreNames.contains(n)) db.createObjectStore(n); }); };
  req.onsuccess = () => res(req.result);
  req.onerror = () => res(null);
  req.onblocked = () => res(null);
}));
const tx = async (store, mode, fn) => {
  const db = await openDB();
  if (!db) return fn(null, mem[store]);
  return new Promise((res, rej) => {
    const t = db.transaction(store, mode), s = t.objectStore(store); let out;
    Promise.resolve(fn(s)).then(v => out = v);
    t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error);
  });
};
const reqP = r => new Promise((res, rej) => { r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); });
WS.store = {
  get: (store, key) => tx(store, 'readonly', (s, m) => m ? m.get(key) : reqP(s.get(key))),
  put: (store, key, val) => tx(store, 'readwrite', (s, m) => m ? (m.set(key, val), key) : reqP(s.put(val, key))),
  del: (store, key) => tx(store, 'readwrite', (s, m) => m ? m.delete(key) : reqP(s.delete(key))),
  keys: store => tx(store, 'readonly', (s, m) => m ? [...m.keys()] : reqP(s.getAllKeys())),
  all: store => tx(store, 'readonly', (s, m) => m ? [...m.values()] : reqP(s.getAll())),
  persistent: async () => !!(await openDB())
};

/* ---------- images: "idb:<id>" blobs, "wp:<Title>" lead images, URLs and data: URLs ---------- */
const urlCache = new Map();
/* Wikimedia only serves a fixed set of thumbnail widths quickly; odd sizes are rendered on demand and
   often arrive half-decoded (grey bottoms on iOS). Always ask for a standard step. */
const THUMB_STEPS = [20, 40, 60, 120, 250, 330, 500, 960, 1280, 1920];
WS.stdThumb = u => String(u || '').replace(/\/(\d+)px-/, (m, n) => '/' + (THUMB_STEPS.find(x => x >= +n) || +n) + 'px-');
WS.images = {
  async save(blob) { const id = 'img_' + U.uid(); await WS.store.put('images', id, blob); return 'idb:' + id; },
  async resolve(ref) {
    if (!ref) return '';
    if (urlCache.has(ref)) return urlCache.get(ref);
    let out = ref;
    if (ref.startsWith('idb:')) {
      const b = await WS.store.get('images', ref.slice(4));
      out = b ? URL.createObjectURL(b) : '';
    } else if (ref.startsWith('wp:')) {
      const [t, fb] = ref.slice(3).split('|');
      out = WS.stdThumb(await WS.wiki.leadImage(t)) || fb || '';
    } else if (/^File:/i.test(ref)) {
      out = 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(ref.slice(5).replace(/ /g, '_')) + '?width=500';
    }
    urlCache.set(ref, out); return out;
  },
  cached: ref => urlCache.get(ref),
  async toDataURL(ref) {
    if (!ref) return '';
    if (ref.startsWith('idb:')) { const b = await WS.store.get('images', ref.slice(4)); return b ? blobToDataURL(b) : ''; }
    return ref;
  },
  async fromDataURL(d) { const b = await (await fetch(d)).blob(); return WS.images.save(b); }
};
const blobToDataURL = b => new Promise(res => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
U.blobToDataURL = blobToDataURL;

/* ---------- Wikipedia / Commons API (CORS via origin=*) ---------- */
WS.wiki = {
  api: 'https://en.wikipedia.org/w/api.php',
  commons: 'https://commons.wikimedia.org/w/api.php',
  async q(base, params) {
    const u = new URL(base); Object.entries(Object.assign({format:'json', origin:'*'}, params)).forEach(([k, v]) => u.searchParams.set(k, v));
    const r = await fetch(u.toString()); if (!r.ok) throw new Error('Wikipedia request failed (' + r.status + ')'); return r.json();
  },
  async leadImage(title) {
    const key = 'wpimg:' + title; const c = await WS.store.get('kv', key); if (c !== undefined) return c;
    try {
      const j = await WS.wiki.q(WS.wiki.api, {action:'query', prop:'pageimages', piprop:'thumbnail', pithumbsize:'330', redirects:'1', titles:decodeURIComponent(title).replace(/_/g, ' ')});
      const p = Object.values((j.query || {}).pages || {})[0]; const src = p && p.thumbnail ? p.thumbnail.source : '';
      await WS.store.put('kv', key, src); return src;
    } catch (e) { return ''; }
  },
  async search(q, limit = 8) {
    const j = await WS.wiki.q(WS.wiki.api, {action:'opensearch', search:q, limit:String(limit), namespace:'0'});
    return (j[1] || []).map((t, i) => ({title:t, desc:(j[2] || [])[i] || ''}));
  },
  async summaries(titles) {
    if (!titles.length) return {};
    const j = await WS.wiki.q(WS.wiki.api, {action:'query', prop:'pageimages|description', piprop:'thumbnail', pithumbsize:'200', redirects:'1', titles:titles.join('|')});
    const out = {}; Object.values((j.query || {}).pages || {}).forEach(p => out[p.title] = {img:p.thumbnail ? p.thumbnail.source : '', desc:p.description || ''}); return out;
  },
  async wikitext(title) {
    const j = await WS.wiki.q(WS.wiki.api, {action:'query', prop:'revisions', rvprop:'content', rvslots:'main', redirects:'1', titles:title});
    const p = Object.values((j.query || {}).pages || {})[0];
    const r = p && p.revisions && p.revisions[0];
    return r ? (r.slots ? r.slots.main['*'] : r['*']) : '';
  },
  async commonsSearch(q, limit = 24, offset = 0) {
    const j = await WS.wiki.q(WS.wiki.commons, {action:'query', generator:'search', gsrsearch:'filetype:bitmap|drawing ' + q, gsrnamespace:'6', gsrlimit:String(limit), gsroffset:String(offset), prop:'imageinfo', iiprop:'url|size', iiurlwidth:'330'});
    const more = !!(j.continue && j.continue.gsroffset);
    // Wikimedia serves thumbnails only at standard widths (…250, 330, 500, 960, 1280…): grid at 330, cropper at 960
    const res = Object.values((j.query || {}).pages || {}).sort((a, b) => a.index - b.index).map(p => { const ii = p.imageinfo && p.imageinfo[0] || {}; const big = ii.thumburl ? (ii.width && ii.width <= 960 ? ii.url : ii.thumburl.replace(/\/330px-/, '/960px-')) : ii.url; return {title:p.title, thumb:ii.thumburl, url:ii.url, big}; }).filter(x => x.thumb);
    const out = res; out.more = more; out.offset = offset; return out;
  },
  filePath: name => 'https://commons.wikimedia.org/wiki/Special:FilePath/' + encodeURIComponent(String(name).replace(/^(File|Image):/i, '').trim().replace(/ /g, '_')) + '?width=500'
};

/* ---------- module/variant registry (country-scoped so US/UK can drop in later) ---------- */
WS.registry = {
  modules: {}, // modules[country][type] = {label, group, variants:{key:{label}}, defaultVariant, create(ctx, opts), render(page, ctx), wikitext(page, ctx)}
  register(country, type, def) { (this.modules[country] = this.modules[country] || {})[type] = Object.assign({type}, def); },
  get(country, type) { return (this.modules[country] || {})[type]; },
  list(country) { return Object.values(this.modules[country] || {}); }
};

/* ---------- parties (built-in registry + per-profile custom parties) ---------- */
WS.parties = {
  all(profile) {
    const base = (WS.countries[profile.country].data() || {}).parties || {};
    return Object.assign({}, base, profile.customParties || {});
  },
  get(profile, key) { return this.all(profile)[key] || null; },
  color(profile, key, override) {
    if (override) return override;
    const p = this.get(profile, key); if (!p) return '#a2a9b1';
    return profile.colourScheme === 'wiki' && p.wiki ? p.wiki : p.color;
  },
  name(profile, key, override) { if (override) return override; const p = this.get(profile, key); return p ? p.name : (key ? key : ''); },
  icon(profile, key) { const p = this.get(profile, key); if (!p) return ''; if (p.iconImg) return p.iconImg; return p.icon ? (/^(https?:|data:)/.test(p.icon) ? p.icon : 'assets/img/party-icons/' + p.icon + '.png?v=20261217e') : ''; }
};

/* ---------- profiles ---------- */
const now = () => new Date().toISOString();
WS.profiles = {
  async list() { const all = await WS.store.all('profiles'); return (all || []).sort((a, b) => (a.created || '').localeCompare(b.created || '')); },
  async get(id) { return WS.store.get('profiles', id); },
  async save(p) { p.updated = now(); await WS.store.put('profiles', p.id, p); return p; },
  blank(country, name) { return {id:'p_' + U.uid(), name:name || 'Untitled profile', country, created:now(), updated:now(), colourScheme:'site', customParties:{}, pages:[], activePageId:null}; },
  async create(country, name, fromIRL) {
    const p = this.blank(country, name);
    if (fromIRL) {
      const types = ['country', 'federal', 'uspres', 'byelection', 'state', 'pmlist', 'officeholder', 'legislature'];
      types.forEach(t => { const m = WS.registry.get(country, t); if (m) p.pages.push(WS.pages.make(p, t, m.defaultVariant, {irl:true})); });
    } else {
      p.pages.push(WS.pages.make(p, 'federal', 'standard', {irl:false}));
    }
    p.activePageId = p.pages[0] && p.pages[0].id;
    return this.save(p);
  },
  async duplicate(id, name) {
    const p = U.clone(await this.get(id)); p.id = 'p_' + U.uid(); p.name = name || (p.name + ' (copy)'); p.created = now();
    p.pages.forEach(pg => pg.id = 'pg_' + U.uid()); p.activePageId = p.pages[0] && p.pages[0].id; return this.save(p);
  },
  async remove(id, code) {
    const h = await U.sha256(String(code || ''));
    if (h !== WS.config.DELETE_SECRET_HASH) return false;
    await WS.store.del('profiles', id); return true;
  },
  /* export embeds stored images as data: URLs so the .json is self-contained */
  async exportJSON(id) {
    const p = U.clone(await this.get(id)); const imgs = {};
    const refs = new Set(); JSON.stringify(p, (k, v) => { if (typeof v === 'string' && v.startsWith('idb:')) refs.add(v); return v; });
    for (const r of refs) imgs[r] = await WS.images.toDataURL(r);
    return JSON.stringify({format:'wiki-studio-profile', version:1, exported:now(), profile:p, images:imgs}, null, 1);
  },
  async importJSON(text) {
    const j = JSON.parse(text);
    if (!j || j.format !== 'wiki-studio-profile' || !j.profile) throw new Error('This is not a Wiki Studio profile file.');
    const map = {};
    for (const [ref, data] of Object.entries(j.images || {})) if (data) map[ref] = await WS.images.fromDataURL(data);
    let s = JSON.stringify(j.profile); Object.entries(map).forEach(([a, b]) => { s = s.split(a).join(b); });
    const p = JSON.parse(s); p.id = 'p_' + U.uid(); p.name = p.name + ' (imported)'; p.created = now();
    return this.save(p);
  }
};

/* ---------- pages ---------- */
WS.pages = {
  make(profile, type, variant, opts) {
    const m = WS.registry.get(profile.country, type);
    const ctx = WS.ctx(profile);
    const pg = m.create(ctx, Object.assign({variant}, opts || {}));
    pg.id = 'pg_' + U.uid(); pg.type = type; pg.variant = variant || m.defaultVariant;
    pg.created = now();
    return pg;
  }
};

/* render context shared by templates */
WS.ctx = profile => ({
  profile,
  data: WS.countries[profile.country].data(),
  pcol: (k, o) => WS.parties.color(profile, k, o),
  pname: (k, o) => WS.parties.name(profile, k, o),
  picon: k => WS.parties.icon(profile, k),
  party: k => WS.parties.get(profile, k)
});

/* ---------- undo / redo (per page snapshots) ---------- */
WS.History = class {
  constructor() { this.stacks = {}; }
  s(id) { return this.stacks[id] || (this.stacks[id] = {u:[], r:[]}); }
  push(id, snap) { const s = this.s(id); const j = JSON.stringify(snap); if (s.u[s.u.length - 1] === j) return; s.u.push(j); if (s.u.length > WS.config.HISTORY_LIMIT) s.u.shift(); s.r = []; }
  undo(id, cur) { const s = this.s(id); if (!s.u.length) return null; s.r.push(JSON.stringify(cur)); return JSON.parse(s.u.pop()); }
  redo(id, cur) { const s = this.s(id); if (!s.r.length) return null; s.u.push(JSON.stringify(cur)); return JSON.parse(s.r.pop()); }
  can(id) { const s = this.s(id); return {u:s.u.length > 0, r:s.r.length > 0}; }
};

/* ---------- small wikitext parser (templates + wikitables) for the importer ---------- */
WS.wt = {
  /* find the first {{Infobox ...}} and return {name, params:{}} */
  infobox(src) {
    const i = src.search(/\{\{\s*Infobox/i); if (i < 0) return null;
    const body = WS.wt.matchBraces(src, i); if (!body) return null;
    return WS.wt.template(body);
  },
  matchBraces(src, i) {
    let d = 0;
    for (let j = i; j < src.length - 1; j++) {
      if (src[j] === '{' && src[j+1] === '{') { d++; j++; }
      else if (src[j] === '}' && src[j+1] === '}') { d--; j++; if (d === 0) return src.slice(i + 2, j - 1); }
    }
    return null;
  },
  splitTop(s, sep) {
    const out = []; let d = 0, b = 0, cur = '';
    for (let j = 0; j < s.length; j++) {
      const c = s[j], n = s[j+1];
      if (c === '{' && n === '{') { d++; cur += '{{'; j++; continue; }
      if (c === '}' && n === '}') { d--; cur += '}}'; j++; continue; }
      if (c === '[' && n === '[') { b++; cur += '[['; j++; continue; }
      if (c === ']' && n === ']') { b--; cur += ']]'; j++; continue; }
      if (c === sep && d === 0 && b === 0) { out.push(cur); cur = ''; continue; }
      cur += c;
    }
    out.push(cur); return out;
  },
  template(body) {
    const parts = WS.wt.splitTop(body, '|'); const name = parts.shift().trim(); const params = {}; let pos = 1;
    parts.forEach(p => { const k = p.indexOf('='); if (k > -1 && !/\{\{|\[\[/.test(p.slice(0, k))) params[p.slice(0, k).trim().toLowerCase()] = p.slice(k + 1).trim(); else params[String(pos++)] = p.trim(); });
    return {name, params};
  },
  /* wikitext -> plain-ish text with simple HTML (b/i/br) */
  clean(v) {
    if (v == null) return '';
    let s = String(v);
    s = s.replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '').replace(/<!--[\s\S]*?-->/g, '');
    for (let k = 0; k < 4; k++) s = s.replace(/\{\{\s*(?:nowrap|nobr|small|big)\s*\|([^{}]*)\}\}/gi, '$1')
      .replace(/\{\{\s*(?:increase|up)\s*\}\}/gi, '▲').replace(/\{\{\s*(?:decrease|down)\s*\}\}/gi, '▼').replace(/\{\{\s*steady\s*\}\}/gi, '▬')
      .replace(/\{\{\s*(?:start date|birth date|death date|start date and age|birth date and age|end date)[^|}]*\|\s*(?:df=y(?:es)?\s*\|)?\s*(\d{4})\s*\|\s*(\d{1,2})\s*\|\s*(\d{1,2})[^{}]*\}\}/gi, (m, y, mo, d) => `${+d} ${MON[+mo - 1]} ${y}`)
      .replace(/\{\{\s*(?:flag|flagicon)[^{}]*\}\}/gi, '')
      .replace(/\{\{\s*(?:plainlist|ubl|unbulleted list|hlist|flatlist)\s*\|([^{}]*)\}\}/gi, (m, a) => WS.wt.splitTop(a, '|').map(x => x.trim()).filter(Boolean).join('<br>'))
      .replace(/\{\{\s*(?:lang|langx)\s*\|[^|{}]*\|([^|{}]*)[^{}]*\}\}/gi, '$1');
    s = s.replace(/\{\{[^{}]*\}\}/g, '');
    s = s.replace(/\[\[(?:File|Image):[^\]]*\]\]/gi, '');
    s = s.replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, '$2').replace(/\[\[([^\]]*)\]\]/g, '$1');
    s = s.replace(/\[https?:\/\/\S+\s([^\]]*)\]/g, '$1');
    s = s.replace(/'''([^']*)'''/g, '<b>$1</b>').replace(/''([^']*)''/g, '<i>$1</i>');
    s = s.replace(/<br\s*\/?>/gi, '<br>').replace(/\n\*\s*/g, '<br>').replace(/^\*\s*/, '').replace(/\n/g, ' ');
    s = s.replace(/<(?!\/?(b|i|br)\b)[^>]*>/gi, '');
    return s.trim();
  },
  file(v) { if (!v) return ''; const m = String(v).match(/(?:File:|Image:)?\s*([^|\]\n]+\.(?:jpe?g|png|svg|gif|webp|tiff?))/i); return m ? 'File:' + m[1].trim() : ''; },
  /* first {| class="wikitable" |} -> {caption, rows:[[cells]]} with header rows flagged */
  wikitable(src) {
    const i = src.search(/\{\|[^\n]*wikitable/); if (i < 0) return null;
    const end = src.indexOf('\n|}', i); const t = src.slice(i, end < 0 ? undefined : end);
    const lines = t.split('\n').slice(1); const rows = []; let row = null, caption = '';
    const cells = (line, h) => line.slice(1).split(h ? /!!|\|\|/ : /\|\|/).map(c => { const parts = WS.wt.splitTop(c, '|'); const txt = parts.length > 1 && !/\[\[|\{\{/.test(parts[0]) ? parts.slice(1).join('|') : c; return {h, text:WS.wt.clean(txt)}; });
    lines.forEach(l => {
      if (/^\|\+/.test(l)) caption = WS.wt.clean(l.slice(2));
      else if (/^\|-/.test(l)) { row = []; rows.push(row); }
      else if (/^!/.test(l)) { if (!row) { row = []; rows.push(row); } row.push(...cells(l, true)); }
      else if (/^\|/.test(l)) { if (!row) { row = []; rows.push(row); } row.push(...cells(l, false)); }
      else if (row && row.length) row[row.length - 1].text += ' ' + WS.wt.clean(l);
    });
    return {caption, rows:rows.filter(r => r.length)};
  }
};
})();
