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
  icon(profile, key) { const p = this.get(profile, key); if (!p) return ''; if (p.iconImg) return p.iconImg; return p.icon ? (/^(https?:|data:)/.test(p.icon) ? p.icon : 'assets/img/party-icons/' + p.icon + '.png?v=20261217z') : ''; }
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

/* ---- shared interface icons (outline, 20×20, currentColor — in the spirit of Wikimedia Codex icons) ---- */
(function () {
const WS = window.WS = window.WS || {};
const gear = (() => { let p = ''; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2 - Math.PI / 16, r = i % 2 ? 5.6 : 7.4; p += (i ? 'L' : 'M') + (10 + r * Math.cos(a)).toFixed(2) + ' ' + (10 + r * Math.sin(a)).toFixed(2); } return p + 'Z'; })();
const P = {
  calendar:'<rect x="3" y="4.5" width="14" height="12.5" rx="1.5"/><path d="M3 8.5h14M7 2.5v4M13 2.5v4"/>',
  settings:`<path d="${gear}"/><circle cx="10" cy="10" r="2.4"/>`,
  chart:'<path d="M2.5 17.5h15M5 15v-5M10 15V4.5M15 15V8"/>',
  search:'<circle cx="8.5" cy="8.5" r="5.3"/><path d="m12.5 12.5 4.5 4.5"/>',
  history:'<path d="M3.6 10a6.4 6.4 0 1 0 1.9-4.5"/><path d="M3.2 3.4v3.3h3.3M10 6.5V10l2.6 1.6"/>',
  cloud:'<path d="M6 15.5h8.3a3.4 3.4 0 0 0 .4-6.8 5 5 0 0 0-9.6 1.4A2.7 2.7 0 0 0 6 15.5z"/>',
  download:'<path d="M10 3v9.5M6 8.5l4 4 4-4M3.5 14.5V17h13v-2.5"/>',
  upload:'<path d="M10 12.5V3M6 7l4-4 4 4M3.5 14.5V17h13v-2.5"/>',
  check:'<circle cx="10" cy="10" r="7"/><path d="m6.6 10.2 2.3 2.3 4.6-4.8"/>',
  tick:'<path d="m4 10.5 4 4 8-9"/>',
  template:'<rect x="3" y="3" width="14" height="14" rx="1"/><path d="M3 7.5h14M8 7.5V17"/>',
  palette:'<path d="M10 3a7 7 0 1 0 0 14c1 0 1.5-.7 1.5-1.4 0-1.2-1-1.4-1-2.3 0-.8.7-1.3 1.5-1.3H14a3 3 0 0 0 3-3C17 5.8 13.9 3 10 3z"/><circle cx="6.3" cy="9.3" r=".9"/><circle cx="8.8" cy="6.2" r=".9"/><circle cx="12.6" cy="6.6" r=".9"/>',
  edit:'<path d="M13.3 3.6l3.1 3.1L7 16.1H3.9V13z"/><path d="m11.4 5.5 3.1 3.1"/>',
  quote:'<path fill="currentColor" stroke="none" d="M3.5 5.5h5v5c0 2.6-1.4 4.3-4 5l-.6-1.3c1.6-.6 2.4-1.7 2.5-3.2H3.5zM11.5 5.5h5v5c0 2.6-1.4 4.3-4 5l-.6-1.3c1.6-.6 2.4-1.7 2.5-3.2h-2.9z"/>',
  a11y:'<circle cx="10" cy="3.8" r="1.3"/><path d="M4 7.3l6 1.3 6-1.3M10 8.6v3.6l-3 5.3M10 12.2l3 5.3"/>',
  tools:'<path d="M12.6 3.2a4 4 0 0 0-4.7 5.3L3.4 13a1.6 1.6 0 0 0 2.3 2.3l4.5-4.5a4 4 0 0 0 5.3-4.7l-2.4 2.4-2.1-.5-.6-2.2z"/>',
  add:'<path d="M10 4v12M4 10h12"/>',
  swap:'<path d="M3 6h14l-3.5-3.5M17 14H3l3.5 3.5"/>',
  sliders:'<path d="M3 6h14M3 14h14"/><circle cx="12.5" cy="6" r="1.9" fill="#fff"/><circle cx="7.5" cy="14" r="1.9" fill="#fff"/>',
  trash:'<path d="M4 6h12M8 6V4h4v2M5.6 6l.8 10.5h7.2L14.4 6"/>',
  reset:'<path d="M4.4 9A6 6 0 1 1 4.6 12.8"/><path d="M4 4.5V9h4.5"/>',
  arrowL:'<path d="M16 10H4M8.5 5.5 4 10l4.5 4.5"/>',
  arrowR:'<path d="M4 10h12M11.5 5.5 16 10l-4.5 4.5"/>',
  arrowU:'<path d="M10 16V4M5.5 8.5 10 4l4.5 4.5"/>',
  arrowD:'<path d="M10 4v12M5.5 11.5 10 16l4.5-4.5"/>',
  copy:'<rect x="7" y="7" width="10" height="10" rx="1"/><path d="M13 7V3H3v10h4"/>',
  chevL:'<path d="M12.5 4.5 7 10l5.5 5.5"/>',
  chevR:'<path d="M7.5 4.5 13 10l-5.5 5.5"/>',
  chevD:'<path d="m5 7.5 5 5 5-5"/>',
  close:'<path d="m5 5 10 10M15 5 5 15"/>',
  page:'<path d="M5 2.5h6.5L15 6v11.5H5z"/><path d="M11.5 2.5V6H15M10 9.5v5M7.5 12h5"/>',
  map:'<path d="M2.5 5 7 3l6 2 4.5-2v12L13 17l-6-2-4.5 2z"/><path d="M7 3v12M13 5v12"/>',
  person:'<circle cx="10" cy="6.5" r="3.2"/><path d="M3.8 17c.6-3.5 3-5.3 6.2-5.3s5.6 1.8 6.2 5.3"/>',
  flag:'<path d="M4.5 17.5V3M4.5 3.5h10l-2 3.5 2 3.5h-10"/>',
  dots:'<circle cx="5" cy="10" r="1.2"/><circle cx="10" cy="10" r="1.2"/><circle cx="15" cy="10" r="1.2"/>',
  link:'<path d="M8.5 11.5a3 3 0 0 0 4.2 0l3-3a3 3 0 0 0-4.2-4.2l-1 1M11.5 8.5a3 3 0 0 0-4.2 0l-3 3a3 3 0 0 0 4.2 4.2l1-1"/>'
};
WS.icon = (name, cls) => P[name] ? `<svg class="ws-i${cls ? ' ' + cls : ''}" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[name]}</svg>` : '';
WS.iconNames = Object.keys(P);
})();
