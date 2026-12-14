/* Hidden Wikipedia Studio — templates (Australia, Phase 1).
   Each module registers {label, variants, create(), render(), wikitext()} with WS.registry.
   Render contract (read by ui.js):
     data-e="path"        inline-editable text (path is relative to the page object)
     data-fmt="kind"      shown formatted (pct, swing, int, date) but edited raw
     data-auto="value"    auto-calculated value; editing stores a manual override at data-e
     data-img="path"      image slot (opens the Unified Image Picker) with data-ratio / data-q
     data-party="path"    object at path has {party, color}; opens the party/colour picker
     data-state="path"    object at path has {state}; opens the flag picker
     data-pol="path"      object at path is a person; opens Politician Quick-Search & Swap
     data-list="path" data-idx="i" data-axis="x|y"   reorderable item
     data-add="path" data-tpl="kind"                 edit-only add button
     data-menu="kind" data-path="path"               edit-only row action menu */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc, R = (c, t, d) => WS.registry.register('AU', t, d);
const S_EDIT = () => document.body.classList.contains('ws-editing');

/* ---------------- small render helpers ---------------- */
const H = WS.h = {};
H.e = (path, v, o = {}) => `<span class="ws-e${o.cls ? ' ' + o.cls : ''}" data-e="${path}"${o.fmt ? ` data-fmt="${o.fmt}" data-raw="${esc(v == null ? '' : v)}"` : ''}${o.ph ? ` data-ph="${esc(o.ph)}"` : ''}>${o.html != null ? o.html : U.safeHTML(v == null ? '' : v)}</span>`;
H.auto = (path, autoVal, ov, shown) => {
  const has = ov != null && String(ov).trim() !== '';
  return `<span class="ws-e ws-autof${has ? ' ws-ov' : ''}" data-e="${path}" data-auto="${esc(autoVal == null ? '' : autoVal)}" data-raw="${esc(has ? ov : '')}">${shown != null ? shown : U.safeHTML(has ? ov : autoVal)}</span>`;
};
const SIL = `<svg viewBox="0 0 120 150" class="ws-sil" aria-hidden="true"><rect width="120" height="150" fill="#c8ccd1"/><circle cx="60" cy="56" r="26" fill="#a2a9b1"/><path d="M12 150c4-40 24-58 48-58s44 18 48 58z" fill="#a2a9b1"/></svg>`;
/* party icons recoloured to match a custom party colour (white stays white; the coloured parts take the new colour) */
const TINT = new Map(), TINTQ = new Set();
const hexRGB = h => { const m = /^#?([0-9a-f]{6})$/i.exec(h || ''); return m ? [0, 2, 4].map(i => parseInt(m[1].substr(i, 2), 16)) : null; };
H.tint = (url, base, target) => {
  const B = hexRGB(base), T = hexRGB(target); if (!url || !B || !T || base.toLowerCase() === target.toLowerCase()) return {src:url};
  const key = url + '|' + target.toLowerCase(); if (TINT.has(key)) return {src:TINT.get(key)};
  if (!TINTQ.has(key)) { TINTQ.add(key); const im = new Image(); if (/^https?:/.test(url) && !url.startsWith(location.origin)) im.crossOrigin = 'anonymous'; im.onload = () => { try {
      const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
      const d = x.getImageData(0, 0, c.width, c.height), p = d.data, Lb = .299 * B[0] + .587 * B[1] + .114 * B[2];
      for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const L = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2], t = Math.max(0, Math.min(1, (255 - L) / Math.max(1, 255 - Lb)));
        for (let k = 0; k < 3; k++) p[i + k] = Math.round(255 * (1 - t) + T[k] * t); }
      x.putImageData(d, 0, 0); const u = c.toDataURL('image/png'); TINT.set(key, u);
      document.querySelectorAll('img[data-tint]').forEach(n => { if (n.getAttribute('data-tint') === key) n.src = u; });
    } catch (e) { TINT.set(key, url); } }; im.onerror = () => TINT.set(key, url); im.src = url; }
  return {src:url, key};
};
H.tintImg = (cls, url, base, target) => { const r = H.tint(url, base, target); return ` <img class="${cls}" src="${r.src}"${r.key ? ` data-tint="${r.key.replace(/"/g, '&quot;')}"` : ''} alt="">`; };
H.swatch = (path, hex, party) => { const h = /^#[0-9a-f]{6}$/i.test(hex || '') ? hex : '#888888'; return `<button type="button" class="ws-colorpick ws-edit-only" title="Change colour" aria-label="Change colour" data-colorpath="${path}" data-colorparty="${party || ''}" data-colorhex="${h}" style="background:${h}"></button>`; };
H.img = (path, ref, o = {}) => `<span class="ws-img ${o.cls || ''}" data-img="${path}" data-ratio="${o.ratio || 'portrait'}" data-q="${esc(o.q || '')}"${o.w ? ` style="width:${o.w}px"` : ''}>${ref ? `<img data-ref="${esc(ref)}" alt="${esc(o.alt || '')}"${o.w ? ` width="${o.w}"` : ''}>` : (o.empty != null ? o.empty : SIL)}</span>`;
H.flag = (path, st, o = {}) => {
  const SS = WS.statesFor ? WS.statesFor() : WS_AU.states, f = st && SS[st]; const src = (o.custom) || (f && f.flag);
  return `<span class="ws-flagw" data-state="${path}" title="${esc(f ? f.name : 'Set state flag')}">${src ? `<img class="ws-flag" src="${esc(src)}" alt="${esc(st || '')}">` : '<span class="ws-flag ws-flag-none ws-edit-only">⚑</span>'}</span>`;
};
H.stub = (ctx, k, cls = '') => { const s = ctx.picon(k); return s ? `<img class="ws-stub ${cls}" src="${esc(s)}" alt="">` : ''; };
H.stubBox = (ctx, k, col) => { const s = ctx.picon(k); return s ? `<span class="ws-stubbox" style="background:${esc(col)}"><img src="${esc(s)}" alt=""></span>` : ''; };
H.add = (path, tpl, label, extra = '') => `<button type="button" class="ws-add ws-edit-only" data-add="${path}" data-tpl="${tpl}"${extra}>+ ${esc(label)}</button>`;
H.L = (path, i, axis = 'y') => ` data-list="${path}" data-idx="${i}" data-axis="${axis}"`;
H.menu = (kind, path) => `<button type="button" class="ws-menu ws-edit-only" data-menu="${kind}" data-path="${path}" aria-label="Row actions">⋯</button>`;
H.wl = (txt, art) => { let a = String(art || U.text(txt)).replace(/ /g, '_'); try { a = decodeURIComponent(a); } catch (e) {} return `<a href="https://en.wikipedia.org/wiki/${encodeURIComponent(a).replace(/%23/g, '#')}" class="ws-wl" tabindex="-1">${txt}</a>`; };
H.tri = up => `<svg class="ws-tri" width="11" height="11" viewBox="0 0 11 11" aria-label="${up ? 'Increase' : 'Decrease'}"><path d="${up ? 'M5.5 1 10.6 10H.4z' : 'M5.5 10 10.6 1H.4z'}" fill="${up ? '#00a000' : '#d00'}"/></svg>`;
H.steady = `<svg class="ws-tri" width="11" height="11" viewBox="0 0 11 11" aria-label="Steady"><rect x="0" y="4" width="11" height="3" fill="#1e90ff"/></svg>`;
H.fmt = {
  pct: v => { const n = U.num(v); return v === '' || v == null ? '' : (n == null ? U.safeHTML(v) : `${String(v).replace(/%$/, '')}%`); },
  swing: (v, unit = ' pp') => { const n = U.num(v); if (v === '' || v == null) return ''; if (n == null) return U.safeHTML(v); return `${n === 0 ? H.steady : H.tri(n > 0)} ${Math.abs(n).toFixed(String(v).split('.')[1] ? String(v).split('.')[1].length : 0)}${unit}`; },
  change: v => { const n = U.num(v); if (v === '' || v == null) return ''; if (n == null) return U.safeHTML(v); return `${n === 0 ? H.steady : H.tri(n > 0)}${Math.abs(n)}`; },
  int: v => { const n = U.num(v); return n == null ? U.safeHTML(v || '') : U.fmtInt(n); },
  date: v => esc(U.fmtDate(v))
};
H.f = (path, v, kind, o = {}) => H.e(path, v, Object.assign({fmt:kind, html:H.fmt[kind](v)}, o));

/* Election Results Map Slot — swap-ready props {jurisdiction, electionType, resultsData, customImage, caption, visible} */
WS.ElectionMapSlot = (path, p = {}) => {
  if (p.visible === false) return `<tr class="ws-edit-only"><td colspan="2" class="ib-c"><button type="button" class="ws-add" data-toggle="${path}.visible">+ Show results map</button></td></tr>`;
  const img = p.customImage
    ? H.img(path + '.customImage', p.customImage, {ratio:'free', q:`${p.jurisdiction || ''} ${p.electionType || ''} election results map`, cls:'ws-map-img', alt:'Results map'})
    : `<span class="ws-img ws-map-ph" data-img="${path}.customImage" data-ratio="free" data-q="${esc((p.jurisdiction || '') + ' election map')}"><svg viewBox="0 0 220 150" aria-hidden="true"><rect width="220" height="150" fill="#f8f9fa" stroke="#c8ccd1"/><path d="M40 70c10-30 50-40 80-35s55 5 62 25-2 45-25 55-55 10-75 2-50-17-42-47z" fill="#eaecf0" stroke="#a2a9b1"/><path d="M150 125l8 12 10-4" fill="none" stroke="#a2a9b1"/></svg><span class="ws-map-ph-t">Results Map — Interactive Map Coming Soon</span></span>`;
  return `<tr class="ws-map-row" data-map-slot data-jurisdiction="${esc(p.jurisdiction || '')}" data-election-type="${esc(p.electionType || '')}"><td colspan="2" class="ib-c ib-map">${img}<div class="ib-mapcap">${H.e(path + '.caption', p.caption, {ph:'Map caption'})}</div><button type="button" class="ws-mini ws-edit-only" data-toggle="${path}.visible">Hide map</button></td></tr>`;
};

/* Seat bar with majority line */
H.seatBar = (segs, total, majority, label, cap) => {
  total = total || segs.reduce((a, s) => a + (s.seats || 0), 0) || 1;
  const used = segs.reduce((a, s) => a + (s.seats || 0), 0);
  const bars = segs.filter(s => s.seats > 0).map(s => `<span class="sb-seg" style="flex:${s.seats} 0 0;background:${esc(s.color)}" title="${esc(U.text(s.label))}: ${s.seats}"></span>`).join('');
  const rest = total - used > 0 ? `<span class="sb-seg sb-empty" style="flex:${total - used} 0 0"></span>` : '';
  const pos = Math.min(100, Math.max(0, majority / total * 100));
  return `<div class="ws-seatbar" role="img" aria-label="${esc(label || 'Seats')}"><div class="sb-track">${bars}${rest}<i class="sb-maj" style="left:${pos}%"></i></div><div class="sb-cap">${cap != null ? cap : `${esc(majority)} / ${esc(total)}${label ? ' · ' + esc(label) : ''}`}</div></div>`;
};
H.legend = (ctx, items, path) => `<div class="sb-leg">${items.map((o, i) => `<span class="sb-li"${path ? H.L(path, i, 'x') : ''}><i data-party="${path ? path + '.' + i : ''}" style="background:${esc(ctx.pcol(o.party, o.color))}"></i>${path ? H.e(path + '.' + i + '.label', o.label || ctx.pname(o.party)) : esc(o.label || ctx.pname(o.party))} ${path ? H.e(path + '.' + i + '.seats', o.seats, {fmt:'int', html:H.fmt.int(o.seats)}) : esc(o.seats)}</span>`).join('')}${path ? H.add(path, 'other', 'Party') : ''}</div>`;

/* generic label/value sections (country, officeholder personal details, legislature, custom infobox) */
H.sections = (path, secs, ctx) => (secs || []).map((s, si) => {
  const sp = `${path}.${si}`;
  const head = s.header != null ? `<tr class="ws-sec"${H.L(path, si)}><th colspan="2" class="ib-header">${H.e(sp + '.header', s.header, {ph:'Section header'})}${H.menu('section', sp)}</th></tr>` : '';
  const rows = (s.rows || []).map((r, ri) => `<tr${s.header != null ? ' class="ib-subrow"' : ''}${H.L(sp + '.rows', ri)}><th scope="row" class="ib-label">${H.e(`${sp}.rows.${ri}.label`, r.label, {ph:'Label'})}</th><td class="ib-data">${r.party !== undefined ? `<span class="ws-pp" data-party="${sp}.rows.${ri}">${H.stub(ctx, r.party)}</span> ` : ''}${r.state !== undefined ? H.flag(`${sp}.rows.${ri}`, r.state) + ' ' : ''}${H.e(`${sp}.rows.${ri}.value`, r.value, {ph:'Value'})}${H.menu('row', `${sp}.rows.${ri}`)}</td></tr>`).join('');
  return head + rows + `<tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add(sp + '.rows', 'row', 'Row')}</td></tr>`;
}).join('') + `<tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add(path, 'section', 'Section header')}</td></tr>`;

const nav = (base, d) => `<tr><td colspan="2" class="ib-nav"><div class="ib-navw"><span>← ${H.e(base + '.prev', d.prev, {ph:'prev'})}</span><span><b>${H.e(base + '.date', d.date, {ph:'date'})}</b></span><span>${H.e(base + '.next', d.next, {ph:'next'})} →</span></div></td></tr>`;
const lines = v => U.safeHTML(String(v || '').replace(/\n/g, '<br>'));
const majority = n => Math.floor((U.num(n) || 0) / 2) + 1;

/* ---------- candidate grid (Template:Infobox election) ---------- */
function candGrid(ctx, page, rows, opts = {}) {
  const d = page.data, cs = d.candidates || [], per = d.perRow || opts.perRow || 3, P = 'data.candidates';
  const groups = []; for (let i = 0; i < cs.length; i += per) groups.push(cs.slice(i, i + per).map((c, k) => [c, i + k]));
  const w = Math.floor(100 / per * 100) / 100;
  let h = '';
  groups.forEach((g, gi) => {
    const cols = g.concat(new Array(per - g.length).fill(null));
    if (gi) h += `<tr><td colspan="${per + 1}" class="ib-hr"><hr></td></tr>`;
    h += `<tr class="ib-pics"><td class="ib-lab0"></td>${cols.map(x => {
      if (!x) return `<td style="width:${w}%"></td>`;
      const [c, i] = x, cp = `${P}.${i}`;
      const sub = opts.coalition && c.sub && c.sub.length ? c.sub : null;
      const strip = sub ? `<div class="ib-strips">${sub.map((s, si) => `<i data-party="${cp}.sub.${si}" style="background:${esc(ctx.pcol(s.party, s.color))}"></i>`).join('')}</div>` : `<div class="ib-strip" data-party="${cp}" style="background:${esc(ctx.pcol(c.party, c.color))}"></div>`;
      return `<td class="ib-cand" style="width:${w}%"${H.L(P, i, 'x')}>${H.img(cp + '.img', c.img, {q:c.name, alt:c.name})}${strip}</td>`;
    }).join('')}</tr>`;
    rows.forEach(r => {
      if (r.when && !r.when(d)) return;
      if (!g.some(([c]) => r.has ? r.has(c) : true) && !opts.edit) return;
      h += `<tr class="ib-crow"><th scope="row">${r.label}</th>${cols.map(x => x ? `<td>${r.cell(x[0], `${P}.${x[1]}`, x[1])}</td>` : '<td></td>').join('')}</tr>`;
    });
    (d.customRows || []).forEach((cr, ri) => {
      h += `<tr class="ib-crow ws-custom"${H.L('data.customRows', ri)}><th scope="row">${H.e(`data.customRows.${ri}.label`, cr.label, {ph:'Row label'})}${H.menu('customRow', `data.customRows.${ri}`)}</th>${cols.map(x => x ? `<td>${H.e(`${P}.${x[1]}.custom.${cr.id}`, (x[0].custom || {})[cr.id], {ph:'—'})}</td>` : '<td></td>').join('')}</tr>`;
    });
  });
  h += `<tr class="ws-edit-only"><td colspan="${per + 1}" class="ib-c">${H.add(P, opts.candTpl || 'candidate', 'Candidate column')} ${H.add('data.customRows', 'customRow', 'Custom row')} <label class="ws-mini">per row <select data-set="data.perRow">${[1,2,3,4].map(n => `<option${n === per ? ' selected' : ''}>${n}</option>`).join('')}</select></label></td></tr>`;
  return `<tr><td colspan="2" class="ib-c"><table class="ib-cands"><tbody>${h}</tbody></table></td></tr>`;
}
const leaderCell = (c, cp) => `<span data-pol="${cp}">${c.won ? '<b>' : ''}${H.e(cp + '.name', c.name, {ph:'Name'})}${c.won ? '</b>' : ''}</span>`;
const partyCell = ctx => (c, cp) => `<span class="ws-pp" data-party="${cp}">${H.stub(ctx, c.party)}</span> ${H.e(cp + '.partyName', c.partyName || ctx.pname(c.party), {ph:'Party'})}`;
const seatChange = (c, cp, kA = 'seatsWon', kB = 'seatsBefore', kO = 'seatChangeOv') => {
  const a = U.num(c[kA]), b = U.num(c[kB]); const auto = a != null && b != null ? String(a - b) : '';
  const v = c[kO] != null && c[kO] !== '' ? c[kO] : auto;
  return H.auto(cp + '.' + kO, auto, c[kO], H.fmt.change(v));
};
const coalitionSeats = (ctx, c, cp) => c.sub && c.sub.length ? `<div class="ib-sub">${c.sub.map((s, si) => `<span${H.L(cp + '.sub', si, 'x')}><span data-party="${cp}.sub.${si}">${esc(ctx.party(s.party) ? ctx.party(s.party).short : s.party)}</span> ${H.e(`${cp}.sub.${si}.seats`, s.seats)}</span>`).join(', ')}${H.add(cp + '.sub', 'sub', 'Sub-party')}</div>` : `<div class="ws-edit-only">${H.add(cp + '.sub', 'sub', 'Sub-party')}</div>`;

const beforeAfter = (ctx, d, label, labelAfter) => {
  const cell = (k, lab) => { const o = d[k] || {}; return `<td class="ib-ba-${k}"><b>${lab}</b><br><span data-pol="data.${k}">${H.e(`data.${k}.name`, o.name, {ph:'Name'})}</span><br><span class="ws-pp" data-party="data.${k}">${H.stub(ctx, o.party)}</span> ${H.e(`data.${k}.partyName`, o.partyName || ctx.pname(o.party), {ph:'Party'})}</td>`; };
  return `<tr><td colspan="2" class="ib-c"><hr class="ib-sep"><table class="ib-ba"><tbody><tr>${cell('before', label + ' before election')}${cell('after', labelAfter || ('Subsequent ' + label))}</tr></tbody></table></td></tr>`;
};
const seatBarRow = (ctx, d, segsFrom, total, maj, label, opts = {}) => {
  if (d.seatBar === false) return `<tr class="ws-edit-only"><td colspan="2" class="ib-c"><button type="button" class="ws-add" data-toggle="data.seatBar">+ Show seat bar</button></td></tr>`;
  return `<tr class="ib-sbrow"><td colspan="2" class="ib-c">${H.seatBar(segsFrom, total, maj, label)}${opts.legend ? H.legend(ctx, d.others || [], 'data.others') : ''}<button type="button" class="ws-mini ws-edit-only" data-toggle="data.seatBar">Hide seat bar</button></td></tr>`;
};
const candSegs = (ctx, d, key = 'seatsWon', coalition = false) => {
  const segs = [];
  (d.candidates || []).forEach(c => {
    if (coalition && c.sub && c.sub.length) c.sub.forEach(s => segs.push({seats:U.num(s.seats) || 0, color:ctx.pcol(s.party, s.color), label:ctx.pname(s.party)}));
    else segs.push({seats:U.num(c[key]) || 0, color:ctx.pcol(c.party, c.color), label:c.partyName || ctx.pname(c.party)});
  });
  (d.others || []).forEach(o => segs.push({seats:U.num(o[key === 'seatsWon' ? 'seats' : key]) || 0, color:ctx.pcol(o.party, o.color), label:o.label || ctx.pname(o.party)}));
  return segs;
};

/* ---------- wikitext helpers ---------- */
const WT = WS.wtx = {};
WT.v = s => U.text(String(s == null ? '' : s).replace(/<br\s*\/?>/gi, '\n')).replace(/\n/g, '<br />').trim();
WT.img = ref => { if (!ref) return ''; if (/^File:/i.test(ref)) return ref.slice(5); const m = String(ref).match(/\/([^/?#]+\.(?:jpe?g|png|svg|webp|gif))(?:[?#]|$)/i); return m && /wiki/.test(ref) ? decodeURIComponent(m[1]).replace(/^\d+px-/, '') : (ref.startsWith('wp:') ? '' : ''); };
WT.tpl = (name, params) => `{{${name}\n${params.filter(p => p && p[1] !== undefined && p[1] !== null && p[1] !== '').map(([k, v]) => `| ${k} = ${v}`).join('\n')}\n}}`;
WT.swing = v => { const n = U.num(v); return n == null ? WT.v(v) : `${n > 0 ? '{{increase}}' : n < 0 ? '{{decrease}}' : '{{steady}}'} ${Math.abs(n)} pp`; };
WT.change = v => { const n = U.num(v); return n == null ? WT.v(v) : `${n > 0 ? '{{increase}}' : n < 0 ? '{{decrease}}' : '{{steady}}'}${Math.abs(n)}`; };
WT.sections = (secs, start = 1) => { const out = []; let n = start; (secs || []).forEach(s => { if (s.header) out.push([`header${n++}`, WT.v(s.header)]); (s.rows || []).forEach(r => { out.push([`label${n}`, WT.v(r.label)]); out.push([`data${n++}`, WT.v(r.value)]); }); }); return out; };

/* =====================================================================
   1. FEDERAL ELECTION
   ===================================================================== */
const fedCand = (o = {}) => Object.assign({name:'', img:'', party:'ind', color:'', leaderSince:'', leaderSeat:'', state:'', lastElection:'', seatsBefore:'', seatsWon:'', primaryVotes:'', primaryPct:'', primarySwing:'', tpp:'', tppSwing:'', senateWon:'', senateBefore:'', senateTotal:'', custom:{}}, o);
WS.tplNew = {
  candidate: () => fedCand({name:'New leader'}),
  bycand: () => ({name:'New candidate', party:'ind', img:'', votes:'', pct:'', swing:''}),
  other: () => ({party:'ind', seats:1}),
  sub: () => ({party:'nat', seats:0}),
  row: () => ({label:'Label', value:'Value'}),
  section: () => ({header:'New section', rows:[{label:'Label', value:'Value'}]}),
  customRow: () => ({id:'r' + U.uid(), label:'Custom row'}),
  office: () => ({title:'New office', start:'', end:'', party:'', rows:[{label:'Preceded by', value:''}, {label:'Succeeded by', value:''}]}),
  leader: () => ({title:'Speaker', name:'', party:'ind', since:''}),
  group: () => ({header:'New group', parties:[{party:'ind', seats:1}]}),
  gparty: () => ({party:'ind', seats:1}),
  contest: () => ({seat:'New seat', state:'NSW', before:{name:'', party:'lib'}, after:{name:'', party:'alp'}, result:'gain', pct:''}),
  trow: () => null,
  crow: () => ({k:'row', label:'Label', value:'Value'}),
  csub: () => ({k:'sub', label:'Label', value:'Value'}),
  cheader: () => ({k:'header', label:'Header'}),
  switch: () => 'Show map',
  legend: () => ({color:'#8DC78C', label:'Legend'}),
  pmrow: () => ({no:'', name:'New leader', life:'b. 1970', seat:'', state:'', party:'alp', partyNote:'', img:'', start:'', end:'', elections:'—', ministry:'', dpms:[], dpmStatus:'vacant'}),
  dpm: () => ({name:'New deputy', life:'', seat:'', state:'', party:'alp', img:''})
};

R('AU', 'federal', {
  label:'Federal Election', group:'Federal Elections', icon:'🗳',
  variants:{standard:{label:'Standard'}, coalition:{label:'Coalition Display Mode'}, dd:{label:'Double Dissolution'}, hung:{label:'Hung Parliament / Minority Gov'}, halfsenate:{label:'Half-Senate Only'}},
  defaultVariant:'standard',
  create(ctx, o) {
    const irl = o.irl ? U.clone(ctx.data.presets.federal2025) : null;
    const d = irl ? {
      prev:irl.prev, next:irl.next, date:irl.date, scope:'', houseSeats:150, senateSeats:76, memOut:irl.memOut, memIn:irl.memIn,
      registered:irl.registered, registeredSwing:irl.registeredSwing, registeredNote:irl.registeredNote, turnout:irl.turnout, turnoutSwing:irl.turnoutSwing,
      candidates:irl.candidates.map(c => fedCand(c)), others:irl.others, before:irl.before, after:irl.after,
      map:{visible:true, customImage:irl.mapImage || '', caption:irl.mapCaption}, customRows:[], perRowDesk:3
    } : {prev:'2025', next:'', date:'2028', scope:'', houseSeats:150, senateSeats:76, registered:'', turnout:'', candidates:[fedCand({name:'Anthony Albanese', party:'alp', img:WS_AU.pic('anthony-albanese')}), fedCand({name:'Angus Taylor', party:'coa', img:WS_AU.pic('angus-taylor'), sub:[{party:'lib', seats:0}, {party:'nat', seats:0}]})], others:[], before:{name:'Anthony Albanese', party:'alp'}, after:{name:'', party:'alp'}, map:{visible:true, customImage:'', caption:'Results by electoral division'}, customRows:[], perRowDesk:3};
    if (irl) d.candidates[0].won = true;
    return {title:irl ? irl.title : 'Next Australian federal election', lead:irl ? `The <b>2025 Australian federal election</b> was held on Saturday, 3 May 2025 to elect all 150 members of the House of Representatives and 40 of the 76 senators. The incumbent Labor government, led by Prime Minister Anthony Albanese, was re-elected with an increased majority.` : `The <b>next Australian federal election</b> will be held on or before 2028 to elect members of the 49th Parliament of Australia.`, data:d};
  },
  render(page, ctx) {
    const d = page.data, v = page.variant, isS = v === 'halfsenate', coal = v === 'coalition' || v === 'hung';
    const house = U.num(d.houseSeats) || 150, sen = U.num(d.senateSeats) || 76;
    const scopeAuto = isS ? `40 of the ${sen} seats in the Senate` : v === 'dd' ? `All ${house} seats in the House of Representatives\nAll ${sen} seats in the Senate` : `All ${house} seats in the House of Representatives`;
    const majAuto = isS ? `${majority(sen)} seats needed for a majority` : `${majority(house)} seats needed for a majority`;
    const rows = [
      {label:'Leader', cell:(c, cp) => leaderCell(c, cp)},
      {label:'Party', cell:partyCell(ctx)},
      {label:'Leader since', cell:(c, cp) => H.e(cp + '.leaderSince', c.leaderSince, {ph:'—'})},
      {label:'Leader’s seat', cell:(c, cp) => `${H.flag(cp, c.state)} ${H.e(cp + '.leaderSeat', c.leaderSeat, {ph:'—'})}`},
      {label:'Last election', cell:(c, cp) => H.e(cp + '.lastElection', c.lastElection, {ph:'—'})},
    ].concat(isS ? [
      {label:'Seats before', cell:(c, cp) => H.e(cp + '.senateBefore', c.senateBefore, {ph:'—'})},
      {label:'Seats won', cell:(c, cp) => H.e(cp + '.senateWon', c.senateWon, {ph:'—'})},
      {label:'Seats after', cell:(c, cp) => H.e(cp + '.senateTotal', c.senateTotal, {ph:'—'})},
      {label:'Seat change', cell:(c, cp) => seatChange(c, cp, 'senateTotal', 'senateBefore', 'senChangeOv')},
    ] : [
      {label:'Seats before', cell:(c, cp) => H.e(cp + '.seatsBefore', c.seatsBefore, {ph:'—'})},
      {label:'Seats won', cell:(c, cp) => `${c.won ? '<b>' : ''}${H.e(cp + '.seatsWon', c.seatsWon, {ph:'—'})}${c.won ? '</b>' : ''}${coal ? coalitionSeats(ctx, c, cp) : ''}`},
      {label:'Seat change', cell:(c, cp) => seatChange(c, cp)},
    ]).concat(v === 'dd' ? [
      {label:'Senate seats won', cell:(c, cp) => H.e(cp + '.senateWon', c.senateWon, {ph:'—'})},
      {label:'Senate change', cell:(c, cp) => seatChange(c, cp, 'senateWon', 'senateBefore', 'senChangeOv')},
    ] : []).concat([
      {label:isS ? 'Popular vote (Senate)' : 'Popular vote', cell:(c, cp) => H.f(cp + '.primaryVotes', c.primaryVotes, 'int', {ph:'—'})},
      {label:'Percentage', cell:(c, cp) => H.f(cp + '.primaryPct', c.primaryPct, 'pct', {ph:'—'})},
      {label:'Swing', cell:(c, cp) => H.f(cp + '.primarySwing', c.primarySwing, 'swing', {ph:'—'})},
    ]).concat(isS ? [] : [
      {label:H.wl('<abbr title="Two-party-preferred">TPP</abbr>', 'Two-party-preferred vote'), cell:(c, cp) => H.f(cp + '.tpp', c.tpp, 'pct', {ph:'—'})},
      {label:'TPP swing', cell:(c, cp) => H.f(cp + '.tppSwing', c.tppSwing, 'swing', {ph:'—'})},
    ]);
    const segs = candSegs(ctx, d, isS ? 'senateTotal' : 'seatsWon', coal);
    let h = `<table class="infobox ws-ib ws-election" data-export="infobox"><caption class="ib-cap">${H.e('title', page.title)}</caption><tbody>`;
    h += nav('data', d);
    h += `<tr><td colspan="2" class="ib-c ib-scope"><span class="ws-e" data-e="data.scope" data-auto="${esc(scopeAuto)}">${lines(d.scope || scopeAuto)}</span><br>${H.auto('data.majorityOv', majAuto, d.majorityOv)}${v === 'hung' ? `<br><b>${H.e('data.hungNote', d.hungNote || 'Hung parliament', {})}</b>` : ''}</td></tr>`;
    if (d.registered || d.edit !== false) h += `<tr><th class="ib-label">Registered</th><td class="ib-data">${H.f('data.registered', d.registered, 'int', {ph:'—'})}</td></tr>`;
    h += `<tr><th class="ib-label">Turnout</th><td class="ib-data">${H.e('data.turnout', d.turnout, {ph:'—'})}${d.turnoutSwing ? ` (${H.f('data.turnoutSwing', d.turnoutSwing, 'swing', {ph:''}).replace(' pp', '')})` : `<span class="ws-edit-only"> ${H.e('data.turnoutSwing', '', {ph:'swing'})}</span>`}</td></tr>`;
    h += candGrid(ctx, page, rows, {coalition:coal});
    h += seatBarRow(ctx, d, segs, isS ? sen : house, isS ? majority(sen) : majority(house), isS ? 'Senate' : 'House of Representatives', {legend:true});
    if (v === 'dd') h += seatBarRow(ctx, {seatBar:d.seatBar, others:[]}, candSegs(ctx, {candidates:d.candidates, others:(d.others || []).map(o => ({party:o.party, seatsWon:0, senateWon:o.senate || 0}))}, 'senateWon'), sen, majority(sen), 'Senate');
    h += WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:'Australia', electionType:'federal'}, d.map || {}));
    (d.footRows || []).forEach((r, i) => { h += `<tr${H.L('data.footRows', i)}><th class="ib-label">${H.e(`data.footRows.${i}.label`, r.label)}</th><td class="ib-data">${H.e(`data.footRows.${i}.value`, r.value)}${H.menu('row', `data.footRows.${i}`)}</td></tr>`; });
    h += `<tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add('data.footRows', 'row', 'Footer row')}</td></tr>`;
    if (!isS) h += beforeAfter(ctx, d, 'Prime Minister', v === 'hung' ? `Prime Minister after election <span class="ib-note">${H.e('data.minorityNote', d.minorityNote || '(minority government)')}</span>` : null);
    if (v === 'hung') h += `<tr><th class="ib-label">Confidence &amp; supply</th><td class="ib-data">${H.e('data.cs', d.cs || '', {ph:'e.g. Greens, Independents'})}</td></tr>`;
    return h + '</tbody></table>';
  },
  wikitext(page, ctx) {
    const d = page.data, p = [['election_name', WT.v(page.title)], ['country', 'Australia'], ['type', 'parliamentary'], ['ongoing', 'no'], ['previous_election', WT.v(d.prev)], ['previous_year', WT.v(d.prev)], ['next_election', WT.v(d.next)], ['next_year', WT.v(d.next)], ['seats_for_election', WT.v(d.scope)], ['majority_seats', String(majority(page.variant === 'halfsenate' ? d.senateSeats : d.houseSeats))], ['election_date', WT.v(d.date)], ['registered', WT.v(d.registered)], ['turnout', WT.v(d.turnout)]];
    (d.candidates || []).forEach((c, i) => { const n = i + 1; p.push([`image${n}`, WT.img(c.img)], [`leader${n}`, WT.v(c.name)], [`party${n}`, WT.v(c.partyName || ctx.pname(c.party))], [`colour${n}`, ctx.pcol(c.party, c.color).replace('#', '')], [`leader_since${n}`, WT.v(c.leaderSince)], [`leaders_seat${n}`, WT.v(c.leaderSeat)], [`last_election${n}`, WT.v(c.lastElection)], [`seats_before${n}`, WT.v(c.seatsBefore)], [`seats${n}`, WT.v(c.seatsWon)], [`seat_change${n}`, WT.change(c.seatChangeOv || (U.num(c.seatsWon) - U.num(c.seatsBefore)))], [`popular_vote${n}`, WT.v(c.primaryVotes)], [`percentage${n}`, c.primaryPct ? WT.v(c.primaryPct) + '%' : ''], [`swing${n}`, WT.swing(c.primarySwing)], [`2pp${n}`, c.tpp ? WT.v(c.tpp) + '%' : ''], [`2pp_swing${n}`, WT.swing(c.tppSwing)]); });
    p.push(['map_caption', WT.v((d.map || {}).caption)], ['title', 'Prime Minister'], ['before_election', WT.v((d.before || {}).name)], ['before_party', WT.v(ctx.pname((d.before || {}).party))], ['after_election', WT.v((d.after || {}).name)], ['after_party', WT.v(ctx.pname((d.after || {}).party))]);
    return WT.tpl('Infobox election', p);
  }
});

/* =====================================================================
   2. BY-ELECTION (ported from the main site's seatBox in assets/js/app.js)
   ===================================================================== */
R('AU', 'byelection', {
  label:'By-Election', group:'By-Elections', icon:'📍',
  variants:{classic:{label:'Classic 2PP (ALP vs Coalition)'}, nonclassic:{label:'Non-Classic 2CP'}, super:{label:'Multi-By-Election (Super Saturday)'}},
  defaultVariant:'nonclassic',
  create(ctx, o) {
    if (o.variant === 'super') return {title:'2028 Australian by-elections', lead:'A series of <b>by-elections</b> were held on the same day ("Super Saturday").', data:{prev:'', next:'', date:'', contests:[WS.tplNew.contest(), WS.tplNew.contest()], map:{visible:false, caption:''}}};
    const f = o.irl ? U.clone(ctx.data.presets.farrer2026) : null;
    if (f) return {title:f.title, lead:'The <b>2026 Farrer by-election</b> was held on 9 May 2026 to elect the member for Farrer in the House of Representatives, following the resignation of former Liberal leader Sussan Ley. One Nation’s David Farley won the seat, the party’s first House seat won at an election.', data:Object.assign(f, {map:Object.assign({visible:true}, f.map || {customImage:'', caption:f.mapCaption})})};
    return {title:'2027 Division by-election', lead:'A <b>by-election</b> was held to elect the member for the Division.', data:{prev:'2025', next:'', date:'', seat:'Seat', state:'NSW', registered:'', turnout:'', turnoutSwing:'', reason:'Resignation of the sitting member', candidates:[{name:'Candidate A', party:'alp', img:'', votes:'', pct:'', swing:'', tcp:'', tcpPct:'', tcpSwing:'', finalist:true}, {name:'Candidate B', party:'lib', img:'', votes:'', pct:'', swing:'', tcp:'', tcpPct:'', tcpSwing:'', finalist:true}], before:{name:'', party:'lib'}, after:{name:'', party:'alp'}, map:{visible:true, customImage:'', caption:'Results by polling place'}}};
  },
  render(page, ctx) {
    const d = page.data, v = page.variant;
    if (v === 'super') return superBox(page, ctx);
    const tl = v === 'classic' ? ['TPP', 'Two-party-preferred'] : ['TCP', 'Two-candidate-preferred'];
    const st = WS_AU.states[d.state];
    const rows = [
      {label:'Candidate', cell:(c, cp) => `<span data-pol="${cp}">${c === d.candidates[0] ? '<b>' : ''}${H.e(cp + '.name', c.name, {ph:'Name'})}${c === d.candidates[0] ? '</b>' : ''}</span>`},
      {label:'Party', cell:partyCell(ctx)},
      {label:`${H.wl('Primary', 'Primary vote')}&nbsp;vote`, cell:(c, cp) => H.f(cp + '.votes', c.votes, 'int', {ph:'–'})},
      {label:'Percentage', cell:(c, cp) => H.f(cp + '.pct', c.pct, 'pct', {ph:'–'})},
      {label:'Swing', cell:(c, cp) => H.f(cp + '.swing', c.swing, 'swing', {ph:'N/A'})},
      {label:H.wl(`<abbr title="${tl[1]}">${tl[0]}</abbr>`, tl[1]), has:c => c.finalist, cell:(c, cp) => c.finalist ? H.f(cp + '.tcp', c.tcp, 'int', {ph:'–'}) : ''},
      {label:`${tl[0]}&nbsp;%`, has:c => c.finalist, cell:(c, cp) => c.finalist ? H.f(cp + '.tcpPct', c.tcpPct, 'pct', {ph:'–'}) : ''},
      {label:`${tl[0]} swing`, has:c => c.finalist, cell:(c, cp) => c.finalist ? H.f(cp + '.tcpSwing', c.tcpSwing, 'swing', {ph:'–'}) : ''}
    ];
    const w = d.candidates[0] || {}, b = d.before || {};
    const gainAuto = w.party && b.party ? (w.party === b.party ? `${ctx.pname(w.party)} hold` : `${ctx.pname(w.party)} gain from ${ctx.pname(b.party)}`) : '';
    let h = `<div class="ws-seatbox"><table class="infobox ws-ib ws-election ws-bye" data-export="infobox"><caption class="ib-cap">${H.e('title', page.title)}</caption><tbody>`;
    h += nav('data', d);
    h += `<tr><th colspan="2" class="ib-c ib-whdr"><hr><span class="ib-divlink">Division of ${H.e('data.seat', d.seat)}</span> <span class="ib-nw">(${esc(st ? ({NSW:'NSW', VIC:'Vic', QLD:'Qld', SA:'SA', WA:'WA', TAS:'Tas', ACT:'ACT', NT:'NT'})[d.state] : '')}&nbsp;${H.flag('data', d.state)})</span> in the ${H.wl('House of Representatives', 'Australian House of Representatives')}</th></tr>`;
    h += `<tr><th class="ib-label">Cause</th><td class="ib-data">${H.e('data.reason', d.reason, {ph:'Vacancy reason'})}</td></tr>`;
    h += `<tr><th class="ib-label">Registered</th><td class="ib-data">${H.f('data.registered', d.registered, 'int', {ph:'—'})}</td></tr>`;
    h += `<tr><th class="ib-label">Turnout</th><td class="ib-data">${H.f('data.turnout', d.turnout, 'pct', {ph:'—'})}${` (${H.f('data.turnoutSwing', d.turnoutSwing, 'swing', {ph:'swing'}).replace(' pp', '')})`}</td></tr>`;
    d.perRow = d.perRow || 2;
    h += candGrid(ctx, page, rows, {candTpl:'bycand', perRow:2});
    const fin = (d.candidates || []).filter(c => c.finalist);
    if (fin.length === 2) h += `<tr class="ib-sbrow"><td colspan="2" class="ib-c">${H.seatBar(fin.map(c => ({seats:Math.round((U.num(c.tcpPct) || 0) * 10), color:ctx.pcol(c.party, c.color), label:c.name})), 1000, 500, tl[1], fin.map(c => `${esc(U.text(c.name))} ${esc(c.tcpPct)}%`).join(' – ') + ' · ' + tl[1])}</td></tr>`;
    h += WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:d.seat, electionType:'by-election'}, d.map || {}));
    h += `<tr><td colspan="2" class="ib-c"><hr class="ib-sep"><table class="ib-ba"><tbody><tr><td><b>Member before election</b><br><span data-pol="data.before">${H.e('data.before.name', b.name, {ph:'Name'})}</span><br><span class="ws-pp" data-party="data.before">${H.stub(ctx, b.party)}</span> ${H.e('data.before.partyName', b.partyName || ctx.pname(b.party))}</td><td><b>Member after election</b><br><span data-pol="data.after">${H.e('data.after.name', (d.after || {}).name || w.name, {ph:'Name'})}</span><br><span class="ws-pp" data-party="data.after">${H.stub(ctx, (d.after || {}).party || w.party)}</span> ${H.e('data.after.partyName', (d.after || {}).partyName || ctx.pname((d.after || {}).party || w.party))}</td></tr></tbody></table></td></tr>`;
    h += `<tr><td colspan="2" class="ib-c ib-gain" style="background:${esc(ctx.pcol(w.party, w.color))}">${H.auto('data.gainOv', gainAuto, d.gainOv)}</td></tr>`;
    return h + '</tbody></table></div>';
  },
  wikitext(page, ctx) {
    const d = page.data;
    if (page.variant === 'super') return WT.tpl('Infobox election', [['election_name', WT.v(page.title)], ['country', 'Australia'], ['election_date', WT.v(d.date)], ['seats_for_election', (d.contests || []).map(c => WT.v(c.seat)).join(', ')]]);
    const p = [['election_name', WT.v(page.title)], ['country', 'Australia'], ['type', 'parliamentary'], ['previous_election', WT.v(d.prev)], ['next_election', WT.v(d.next)], ['election_date', WT.v(d.date)], ['seats_for_election', `[[Division of ${WT.v(d.seat)}]] in the [[Australian House of Representatives]]`], ['registered', WT.v(d.registered)], ['turnout', d.turnout ? WT.v(d.turnout) + '%' : '']];
    (d.candidates || []).forEach((c, i) => { const n = i + 1; p.push([`image${n}`, WT.img(c.img)], [`candidate${n}`, WT.v(c.name)], [`party${n}`, WT.v(c.partyName || ctx.pname(c.party))], [`colour${n}`, ctx.pcol(c.party, c.color).replace('#', '')], [`popular_vote${n}`, WT.v(c.votes)], [`percentage${n}`, c.pct ? WT.v(c.pct) + '%' : ''], [`swing${n}`, WT.swing(c.swing)]); if (c.finalist) p.push([`2pp${n}`, c.tcpPct ? WT.v(c.tcpPct) + '%' : ''], [`2pp_swing${n}`, WT.swing(c.tcpSwing)]); });
    p.push(['title', 'Member'], ['before_election', WT.v((d.before || {}).name)], ['before_party', WT.v(ctx.pname((d.before || {}).party))], ['after_election', WT.v((d.after || {}).name)], ['after_party', WT.v(ctx.pname((d.after || {}).party))]);
    return WT.tpl('Infobox election', p);
  }
});
function superBox(page, ctx) {
  const d = page.data;
  let h = `<table class="infobox ws-ib ws-election" data-export="infobox"><caption class="ib-cap">${H.e('title', page.title)}</caption><tbody>${nav('data', d)}`;
  h += `<tr><td colspan="2" class="ib-c"><table class="ib-super"><thead><tr><th>Division</th><th>Before</th><th>After</th><th>Result</th></tr></thead><tbody>`;
  (d.contests || []).forEach((c, i) => {
    const cp = `data.contests.${i}`, gain = c.before && c.after && c.before.party !== c.after.party;
    h += `<tr${H.L('data.contests', i)}><td>${H.flag(cp, c.state)} ${H.e(cp + '.seat', c.seat)}</td><td><span class="ib-sw" data-party="${cp}.before" style="background:${esc(ctx.pcol(c.before.party, c.before.color))}"></span><span data-pol="${cp}.before">${H.e(cp + '.before.name', c.before.name, {ph:'MP'})}</span></td><td><span class="ib-sw" data-party="${cp}.after" style="background:${esc(ctx.pcol(c.after.party, c.after.color))}"></span><span data-pol="${cp}.after">${H.e(cp + '.after.name', c.after.name, {ph:'MP'})}</span></td><td>${H.auto(cp + '.resultOv', `${ctx.pname(c.after.party)} ${gain ? 'gain' : 'hold'}`, c.resultOv)}${H.menu('row', cp)}</td></tr>`;
  });
  h += `</tbody></table>${H.add('data.contests', 'contest', 'By-election')}</td></tr>`;
  h += WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:'Australia', electionType:'by-elections'}, d.map || {}));
  return h + '</tbody></table>';
}

/* =====================================================================
   3. STATE / TERRITORY ELECTION
   ===================================================================== */
const stateDefaults = (ctx, st, variant) => {
  const s = ctx.data.states[st]; const L = s.leader;
  return {state:st, prev:'2022', next:'', date:'', lowerSeats:s.lower.seats, upperSeats:s.upper ? s.upper.seats : '', upperEnabled:variant === 'bicameral' || (!!s.upper && variant !== 'unicameral'),
    candidates:[fedCand({name:L.name, party:L.party, img:L.img, state:st}), fedCand({name:'Opposition leader', party:L.party === 'alp' ? 'lib' : 'alp', state:st})], others:[], before:{name:L.name, party:L.party}, after:{name:'', party:L.party}, map:{visible:true, customImage:'', caption:'Results by electoral district'}, customRows:[], perRow:2};
};
R('AU', 'state', {
  label:'State / Territory Election', group:'State Elections', icon:'🏛',
  variants:{bicameral:{label:'Bicameral (NSW, VIC, WA, SA, TAS)'}, unicameral:{label:'Unicameral (QLD, ACT, NT)'}, hareclark:{label:'Hare-Clark Proportional (TAS & ACT)'}},
  defaultVariant:'bicameral',
  create(ctx, o) {
    const st = o.state || (o.variant === 'unicameral' ? 'QLD' : o.variant === 'hareclark' ? 'TAS' : 'VIC');
    const d = stateDefaults(ctx, st, o.variant || 'bicameral');
    const s = ctx.data.states[st];
    if (o.irl && st === 'VIC') { d.prev = '2022'; d.next = '2030'; d.date = '28 November 2026'; d.candidates[0] = fedCand({name:'Jess Wilson', party:'lib', img:'wp:Jess_Wilson_(politician)', state:'VIC', won:true}); d.candidates[1] = fedCand({name:'Ben Carroll', party:'alp', img:'wp:Ben_Carroll', state:'VIC', leaderSeat:'Niddrie (lost)'}); d.before = {name:'Ben Carroll', party:'alp'}; d.after = {name:'Jess Wilson', party:'lib'}; }
    return {title:`${o.irl && st === 'VIC' ? '2026' : 'Next'} ${s.name} state election`, lead:`The <b>${o.irl && st === 'VIC' ? '2026' : 'next'} ${s.name} state election</b> ${o.irl && st === 'VIC' ? 'was held on 28 November 2026. The Liberal–National Coalition led by Jess Wilson defeated the Labor government of Premier Ben Carroll, ending twelve years of Labor government.' : 'will elect members of the ' + s.lower.name + '.'}`, data:d};
  },
  render(page, ctx) {
    const d = page.data, v = page.variant, s = WS_AU.states[d.state] || WS_AU.states.NSW, hc = v === 'hareclark';
    const lower = U.num(d.lowerSeats) || s.lower.seats, upper = U.num(d.upperSeats) || (s.upper ? s.upper.seats : 0);
    const bic = v === 'bicameral' || (hc && d.upperEnabled && upper);
    const title = s.title;
    const scopeAuto = `All ${lower} seats in the ${s.lower.name}${hc ? (d.state === 'ACT' ? ' (5 electorates of 5 members)' : ' (5 divisions of 7 members)') : ''}` + (bic && upper ? `\n${d.upperScope || (d.state === 'TAS' ? 'Periodic Legislative Council elections' : `Half of the ${upper} seats in the ${s.upper ? s.upper.name : 'upper house'}`)}` : '');
    const rows = [
      {label:'Leader', cell:(c, cp) => leaderCell(c, cp)},
      {label:'Party', cell:partyCell(ctx)},
      {label:'Leader since', cell:(c, cp) => H.e(cp + '.leaderSince', c.leaderSince, {ph:'—'})},
      {label:'Leader’s seat', cell:(c, cp) => H.e(cp + '.leaderSeat', c.leaderSeat, {ph:'—'})},
      {label:'Last election', cell:(c, cp) => H.e(cp + '.lastElection', c.lastElection, {ph:'—'})},
      {label:'Seats before', cell:(c, cp) => H.e(cp + '.seatsBefore', c.seatsBefore, {ph:'—'})},
      {label:'Seats won', cell:(c, cp) => `${c.won ? '<b>' : ''}${H.e(cp + '.seatsWon', c.seatsWon, {ph:'—'})}${c.won ? '</b>' : ''}`},
      {label:'Seat change', cell:(c, cp) => seatChange(c, cp)}
    ].concat(bic ? [{label:'Upper house seats', cell:(c, cp) => H.e(cp + '.senateWon', c.senateWon, {ph:'—'})}] : []).concat([
      {label:'Popular vote', cell:(c, cp) => H.f(cp + '.primaryVotes', c.primaryVotes, 'int', {ph:'—'})},
      {label:'Percentage', cell:(c, cp) => H.f(cp + '.primaryPct', c.primaryPct, 'pct', {ph:'—'})},
      {label:'Swing', cell:(c, cp) => H.f(cp + '.primarySwing', c.primarySwing, 'swing', {ph:'—'})}
    ]).concat(hc ? [{label:'Quotas', cell:(c, cp) => H.e(cp + '.quotas', c.quotas, {ph:'—'})}] : [
      {label:H.wl('<abbr title="Two-party-preferred">TPP</abbr>', 'Two-party-preferred vote'), cell:(c, cp) => H.f(cp + '.tpp', c.tpp, 'pct', {ph:'—'})},
      {label:'TPP swing', cell:(c, cp) => H.f(cp + '.tppSwing', c.tppSwing, 'swing', {ph:'—'})}
    ]);
    let h = `<table class="infobox ws-ib ws-election" data-export="infobox"><caption class="ib-cap">${H.e('title', page.title)}</caption><tbody>`;
    h += nav('data', d);
    h += `<tr><td colspan="2" class="ib-c ib-flaghead">${H.flag('data', d.state)}</td></tr>`;
    h += `<tr><td colspan="2" class="ib-c ib-scope"><span class="ws-e" data-e="data.scope" data-auto="${esc(scopeAuto)}">${lines(d.scope || scopeAuto)}</span><br>${H.auto('data.majorityOv', `${majority(lower)} seats needed for a majority`, d.majorityOv)}</td></tr>`;
    h += `<tr><th class="ib-label">Registered</th><td class="ib-data">${H.f('data.registered', d.registered, 'int', {ph:'—'})}</td></tr><tr><th class="ib-label">Turnout</th><td class="ib-data">${H.e('data.turnout', d.turnout, {ph:'—'})}</td></tr>`;
    h += candGrid(ctx, page, rows, {});
    h += seatBarRow(ctx, d, candSegs(ctx, d), lower, majority(lower), s.lower.name, {legend:true});
    if (bic && upper) h += seatBarRow(ctx, {seatBar:d.seatBar}, candSegs(ctx, {candidates:d.candidates, others:(d.others || []).map(o => ({party:o.party, senateWon:o.upper || 0}))}, 'senateWon'), upper, majority(upper), s.upper ? s.upper.name : 'Upper house');
    h += WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:d.state, electionType:'state'}, d.map || {}));
    h += beforeAfter(ctx, d, title);
    return h + '</tbody></table>';
  },
  wikitext(page, ctx) { return WS.registry.get('AU', 'federal').wikitext(Object.assign({}, page, {variant:'standard', data:Object.assign({}, page.data, {houseSeats:page.data.lowerSeats})}), ctx).replace('| country = Australia', `| country = ${WS_AU.states[page.data.state].name}`).replace('| title = Prime Minister', `| title = ${WS_AU.states[page.data.state].title}`); }
});

/* =====================================================================
   4. PM & DEPUTY PM LIST (matches the main site's PM list, assets/js/pm-list.js)
   ===================================================================== */
const monarchOf = (a, b) => {
  const s = U.parseDate(a), e = b ? U.parseDate(b) : U.today(); if (!s) return '';
  let prevEnd = new Date(Date.UTC(1800, 0, 1)); const out = [];
  WS_AU.monarchs.forEach(m => { const end = m.end ? U.parseDate(m.end) : new Date(Date.UTC(9999, 0, 1)); if (end > s && prevEnd < (e || s)) out.push(m.name); prevEnd = end; });
  return out.join('<br>');
};
WS.monarchOf = monarchOf;
const personCells = (ctx, o, p, dep) => {
  const col = ctx.pcol(o.party, o.color);
  return [
    `<td class="pm-pic${dep ? ' pm-dpic' : ''}">${H.img(p + '.img', o.img, {q:o.name, w:dep ? 70 : 80, alt:o.name})}</td>`,
    `<td class="pm-name${dep ? '' : ' pm-sticky2'}"><span data-pol="${p}"><b>${H.e(p + '.name', o.name, {ph:'Name'})}</b></span><br><span class="pm-sm">(${H.e(p + '.life', o.life, {ph:'b. 19xx'})})</span><br><span class="pm-sm">MP for ${H.e(p + '.seat', o.seat, {ph:'Seat'})}${o.state ? ', ' + esc(o.state) : ''}${H.flag(p, o.state)}</span></td>`,
    `<td class="pm-bar" data-party="${p}" style="background:${esc(col)}"></td>`,
    `<td class="pm-party"><span class="ws-pp" data-party="${p}">${H.stubBox(ctx, o.party, col)}</span> ${H.e(p + '.partyName', o.partyName || ctx.pname(o.party))}${o.partyNote !== undefined ? `<br><span class="pm-sm">${H.e(p + '.partyNote', o.partyNote, {ph:'note'})}</span>` : ''}</td>`
  ];
};
R('AU', 'pmlist', {
  label:'PM & Deputy PM List', group:'PM / DPM Lists', icon:'📜',
  variants:{combined:{label:'Combined PM + Deputy PM List'}, pmonly:{label:'PM-Only Classic Wikipedia View'}, premier:{label:'State Premier List'}},
  defaultVariant:'combined',
  create(ctx, o) {
    if (o.variant === 'premier') {
      const st = o.state || 'NSW', s = ctx.data.states[st];
      return {title:`List of premiers of ${s.name}`, lead:`The <b>premier of ${s.name}</b> is the head of government of the state of ${s.name}.`, data:{state:st, showMonarch:false, compact:false, rows:[Object.assign(WS.tplNew.pmrow(), {no:'1', name:s.leader.name, party:s.leader.party, img:s.leader.img, state:st, life:'', start:'', end:'', elections:'', dpms:[], dpmStatus:'vacant'})]}};
    }
    const rows = o.irl === false ? [WS.tplNew.pmrow()] : U.clone(ctx.data.pmList).map(r => (r.no = String(r.no), r));
    return {title:'List of prime ministers of Australia', lead:'The <b>prime minister of Australia</b> is the head of government of the Commonwealth of Australia. Thirty-one people have served as prime minister since Federation in 1901, together with nineteen deputy prime ministers since the office was formally created in 1968.', data:{showMonarch:true, compact:false, rows}};
  },
  render(page, ctx) {
    const d = page.data, v = page.variant, dep = v !== 'pmonly', isP = v === 'premier';
    const depT = isP ? 'Deputy Premier' : 'Deputy Prime Minister', mon = d.showMonarch !== false && !isP;
    const head = `<tr><th rowspan="2" class="pm-sticky0"><abbr title="Number">No.</abbr></th><th rowspan="2" class="pm-sticky1">Portrait</th><th rowspan="2" class="pm-sticky2">Name<br><span class="pm-sm">(Birth–Death)<br>Constituency</span></th><th colspan="3">Term of office</th><th colspan="2" rowspan="2">Political<br>party</th><th rowspan="2">Election<br><span class="pm-sm">(Parliament)</span></th><th rowspan="2">Ministry</th>${dep ? `<th rowspan="2">Portrait</th><th rowspan="2">${depT}<br><span class="pm-sm">(Birth–Death)<br>Constituency</span></th><th colspan="2" rowspan="2">Political<br>party</th>` : ''}${mon ? '<th rowspan="2">Monarch(s)</th>' : ''}</tr><tr><th>Took office</th><th>Left office</th><th>Time in office</th></tr>`;
    if (d.compact) return cardList(page, ctx, dep, depT);
    let body = '';
    const rows = d.rows || [];
    const ncols = 10 + (dep ? 4 : 0) + (mon ? 1 : 0);
    // merge consecutive "office did not exist" rows into one DPM cell, as Wikipedia does
    const noneSpan = []; for (let i = 0; i < rows.length; i++) { if (rows[i].dpmStatus === 'none' && (i === 0 || rows[i - 1].dpmStatus !== 'none')) { let j = i; while (j + 1 < rows.length && rows[j + 1].dpmStatus === 'none') j++; noneSpan[i] = j - i + 1; } }
    rows.forEach((r, i) => {
      const p = `data.rows.${i}`, n = dep && r.dpmStatus === 'normal' && r.dpms.length ? r.dpms.length : 1, rs = n > 1 ? ` rowspan="${n}"` : '';
      const dur = U.duration(r.start, r.end);
      const pc = personCells(ctx, r, p, false).map(c => c.replace('<td', `<td${rs}`));
      const monAuto = monarchOf(r.start, r.end);
      let tr = `<tr class="pm-row" data-row="${i}"${H.L('data.rows', i)}><th scope="row"${rs} class="pm-no pm-sticky0">${H.e(p + '.no', r.no, {ph:'#'})}${H.menu('pmrow', p)}</th>${pc[0].replace('pm-pic', 'pm-pic pm-sticky1')}${pc[1]}`
        + `<td${rs}>${H.f(p + '.start', r.start, 'date', {ph:'Start date'})}</td><td${rs}>${r.end ? H.f(p + '.end', r.end, 'date') : `<span class="ws-e" data-e="${p}.end" data-fmt="date" data-raw="">Incumbent</span>`}</td><td${rs} class="pm-dur">${H.auto(p + '.durOv', dur, r.durOv)}</td>`
        + `${pc[2]}${pc[3]}<td${rs}>${H.e(p + '.elections', r.elections, {ph:'—'})}</td><td${rs}>${H.e(p + '.ministry', r.ministry, {ph:'—'})}</td>`;
      const dcells = k => {
        if (r.dpmStatus === 'none') return noneSpan[i] ? `<td colspan="4" rowspan="${noneSpan[i]}" class="pm-badge"><i>Office did not exist</i></td>` : '';
        if (r.dpmStatus === 'vacant' || !r.dpms.length) return `<td colspan="4" class="pm-badge"${rs}><i>Vacant</i>${H.add(p + '.dpms', 'dpm', depT)}</td>`;
        const dp = `${p}.dpms.${k}`; const c = personCells(ctx, r.dpms[k], dp, true);
        return c[0].replace('<td', `<td${H.L(p + '.dpms', k)}`) + c[1].replace('</td>', `${H.menu('dpm', dp)}</td>`) + c[2] + c[3];
      };
      if (dep) tr += dcells(0);
      if (mon) tr += `<td${rs} class="pm-mon">${H.auto(p + '.monOv', monAuto, r.monOv)}</td>`;
      tr += '</tr>';
      if (dep && n > 1) for (let k = 1; k < n; k++) tr += `<tr class="pm-sub" data-row="${i}">${dcells(k)}</tr>`;
      body += tr;
    });
    body += `<tr class="ws-edit-only"><td colspan="${ncols}" class="pm-addrow">${H.add('data.rows', 'pmrow', isP ? 'Premier' : 'Prime minister')}</td></tr>`;
    return `<div class="ws-pm-tools ws-edit-only"><label><input type="checkbox" data-set-bool="data.compact"> Card/Compact edit</label>${!isP ? `<label><input type="checkbox" data-set-bool="data.showMonarch"${mon ? ' checked' : ''}> Monarch column</label>` : ''}</div><div class="ws-pm-scroll"><table class="wikitable ws-pmt" data-export="table"><tbody>${head}${body}</tbody></table></div>`;
  },
  wikitext(page, ctx) {
    const d = page.data, dep = page.variant !== 'pmonly';
    let s = `{| class="wikitable" style="text-align:center"\n! rowspan=2 | No. !! rowspan=2 | Portrait !! rowspan=2 | Name<br /><small>(Birth–Death)<br />Constituency</small> !! colspan=3 | Term of office !! colspan=2 rowspan=2 | Political party !! rowspan=2 | Election !! rowspan=2 | Ministry${dep ? ' !! rowspan=2 | Deputy' : ''}\n|-\n! Took office !! Left office !! Time in office\n`;
    (d.rows || []).forEach(r => {
      const img = WT.img(r.img);
      s += `|-\n! ${WT.v(r.no)}\n| ${img ? `[[File:${img}|80px]]` : ''}\n| '''[[${WT.v(r.name)}]]'''<br /><small>(${WT.v(r.life)})<br />MP for ${WT.v(r.seat)}</small>\n| ${WT.v(U.fmtDate(r.start))}\n| ${r.end ? WT.v(U.fmtDate(r.end)) : 'Incumbent'}\n| ${WT.v(r.durOv || U.duration(r.start, r.end))}\n| style="background:${ctx.pcol(r.party, r.color)}" |\n| [[${WT.v(ctx.party(r.party) ? ctx.party(r.party).full : r.party)}|${WT.v(r.partyName || ctx.pname(r.party))}]]\n| ${WT.v(r.elections)}\n| ${WT.v(r.ministry)}\n`;
      if (dep) s += `| ${r.dpmStatus === 'none' ? "''Office did not exist''" : r.dpmStatus === 'vacant' || !r.dpms.length ? "''Vacant''" : r.dpms.map(x => `[[${WT.v(x.name)}]] (${WT.v(ctx.pname(x.party))})`).join('<br />')}\n`;
    });
    return s + '|}';
  }
});
function cardList(page, ctx, dep, depT) {
  const d = page.data;
  return `<div class="ws-pm-tools ws-edit-only"><label><input type="checkbox" data-set-bool="data.compact" checked> Card/Compact edit</label></div><div class="ws-pmcards" data-export="table">${(d.rows || []).map((r, i) => { const p = `data.rows.${i}`; return `<div class="pmc"${H.L('data.rows', i)}><div class="pmc-h"><span class="pmc-no">${H.e(p + '.no', r.no, {ph:'#'})}</span>${H.img(p + '.img', r.img, {q:r.name, w:56})}<div><b data-pol="${p}">${H.e(p + '.name', r.name)}</b><br><span class="pm-sm">${H.e(p + '.life', r.life)} · ${H.e(p + '.seat', r.seat, {ph:'Seat'})} ${H.flag(p, r.state)}</span></div>${H.menu('pmrow', p)}</div><div class="pmc-g"><span class="pmc-bar" data-party="${p}" style="background:${esc(ctx.pcol(r.party, r.color))}"></span>${H.e(p + '.partyName', r.partyName || ctx.pname(r.party))}</div><div class="pmc-g"><span>${H.f(p + '.start', r.start, 'date', {ph:'Start'})} – ${r.end ? H.f(p + '.end', r.end, 'date') : `<span class="ws-e" data-e="${p}.end" data-fmt="date" data-raw="">Incumbent</span>`}</span> <i>(${H.auto(p + '.durOv', U.duration(r.start, r.end), r.durOv)})</i></div><div class="pmc-g">Election: ${H.e(p + '.elections', r.elections)} · Ministry: ${H.e(p + '.ministry', r.ministry)}</div>${dep ? `<div class="pmc-g pmc-dep">${depT}: ${r.dpmStatus === 'none' ? '<i>Office did not exist</i>' : r.dpms.length ? r.dpms.map((x, k) => `<span data-pol="${p}.dpms.${k}">${H.e(`${p}.dpms.${k}.name`, x.name)}</span> <span class="pmc-bar sm" data-party="${p}.dpms.${k}" style="background:${esc(ctx.pcol(x.party, x.color))}"></span>`).join(', ') : '<i>Vacant</i>'} ${H.add(p + '.dpms', 'dpm', 'Deputy')}</div>` : ''}</div>`; }).join('')}${H.add('data.rows', 'pmrow', 'Leader')}</div>`;
}

/* =====================================================================
   5. COUNTRY / STATE INFOBOX — mirrors Template:Infobox country (ib-country) on the live
   "Australia" article: merged rows, bulleted sub-rows, plain headers, flag/coat pair, anthem
   with audio player, map switcher + legend, reference markers.
   Row kinds: row (label/value), sub (bulleted, merged under the row/header above), header, full.
   Row merge style m: top | mid | bottom | plain (copied from the article); new rows compute it.
   ===================================================================== */
const WL = (t, a) => `<a href="https://en.wikipedia.org/wiki/${a || t.replace(/ /g, '_')}">${t}</a>`;
const countryRows = (ctx, v, st) => {
  const base = U.clone(ctx.data.countryIRL.rows), b = ctx.data.baseline;
  if (v === 'republic') {
    const gi = base.findIndex(r => /Politics_of_Australia/.test(r.label));
    base[gi].value = `${WL('Federal', 'Federalism')} parliamentary ${WL('republic', 'Parliamentary_republic')}`;
    base.splice(gi + 1, 3, {k:'sub', label:WL('President', 'President_of_Australia'), value:'', m:'mid'}, {k:'sub', label:WL('Prime Minister', 'Prime_Minister_of_Australia'), value:WL(b.pm.name, b.pm.name.replace(/ /g, '_')), m:'mid'});
    const hi = base.findIndex(r => r.k === 'header' && /Independence/.test(r.label));
    let j = hi + 1; while (base[j] && base[j].k === 'sub') j++;
    base[j - 1].m = 'mid'; base.splice(j, 0, {k:'sub', label:'Republic', value:'', m:'bottom'});
    return base;
  }
  if (v === 'state') {
    const s = ctx.data.states[st || 'NSW'];
    return [
      {k:'row', label:'Capital', value:'', m:'plain'},
      {k:'row', label:WL('Demonym'), value:'', m:'plain'},
      {k:'row', label:WL('Government', 'Government_of_' + s.name.replace(/ /g, '_')), value:WL('Constitutional monarchy'), m:'plain'},
      {k:'sub', label:WL('Monarch', 'Monarchy_of_Australia'), value:WL('Charles III', 'Charles_III'), m:'mid'},
      {k:'sub', label:'Governor', value:'', m:'mid'},
      {k:'sub', label:s.title, value:WL(s.leader.name, s.leader.name.replace(/ /g, '_')), party:s.leader.party, m:'bottom'},
      {k:'row', label:'Legislature', value:WL('Parliament of ' + s.name), m:'plain'},
      ...(s.upper ? [{k:'sub', label:WL('Upper house'), value:`${s.upper.name} (${s.upper.seats} seats)`, m:'mid'}] : []),
      {k:'sub', label:WL('Lower house'), value:`${s.lower.name} (${s.lower.seats} seats)`, m:'bottom'},
      {k:'header', label:WL('Federal representation', 'Parliament_of_Australia'), m:'top'},
      {k:'sub', label:'House seats', value:String(s.fedSeats), m:'mid'},
      {k:'sub', label:'Senate seats', value:/Territory/.test(s.name) ? '2' : '12', m:'bottom'},
      {k:'row', label:'Time zone', value:'', m:'plain'}
    ];
  }
  return base;
};
const autoMerge = (rows, i) => {
  const r = rows[i], nx = rows[i + 1];
  if (r.m) return r.m;
  if (r.k === 'header') return 'top';
  if (r.k === 'sub') return nx && nx.k === 'sub' && !nx.m ? 'mid' : (nx && nx.k === 'sub' ? 'mid' : 'bottom');
  return nx && nx.k === 'sub' ? 'top' : 'plain';
};
const M = {top:'mergedtoprow', mid:'mergedrow', bottom:'mergedbottomrow', plain:''};
const secsToRows = secs => { const out = []; (secs || []).forEach(s => { if (s.header) out.push({k:'header', label:s.header}); (s.rows || []).forEach(r => out.push(Object.assign({}, r, {k:s.header ? 'sub' : 'row'}))); }); return out; };
R('AU', 'country', {
  label:'Country / State Infobox', group:'Country Infoboxes', icon:'🌏',
  variants:{commonwealth:{label:'Commonwealth of Australia'}, republic:{label:'Australian Republic (President)'}, state:{label:'State / Territory Infobox'}},
  defaultVariant:'commonwealth',
  create(ctx, o) {
    const v = o.variant || 'commonwealth', I = ctx.data.countryIRL;
    if (v === 'state') { const st = o.state || 'NSW', s = ctx.data.states[st]; return {title:s.name, lead:`<b>${s.name}</b> is a state of Australia.`, data:{longName:s.name, flag:s.flag, flagCap:'Flag', coat:'', coatCap:'Coat of arms', anthem:'', audio:'', map:'', mapSwitch:[], legend:[], state:st, rows:countryRows(ctx, v, st)}}; }
    const d = U.clone(I); d.rows = countryRows(ctx, v); if (v === 'republic') d.longName = 'Australian Republic';
    return {title:'Australia', lead:'<b>Australia</b>, officially the <b>' + d.longName + '</b>, is a country comprising the mainland of the Australian continent, the island of Tasmania and numerous smaller islands.', data:d};
  },
  render(page, ctx) {
    const d = page.data;
    if (!d.rows) { d.rows = secsToRows(d.secs); delete d.secs; } // profiles saved before the exact-match rebuild
    const rows = d.rows;
    let h = `<table class="infobox ib-country ws-ib ws-country" data-export="infobox"><tbody>`;
    h += `<tr><th colspan="2" class="infobox-above">${H.e('data.longName', d.longName)}${d.native || S_EDIT() ? `<div class="ib-country-names">${H.e('data.native', d.native || '', {ph:'native / other name'})}</div>` : ''}</th></tr>`;
    h += `<tr><td colspan="2" class="infobox-image"><div class="ib-fcw"><div class="ib-fcc"><div class="ib-fcimg">${H.img('data.flag', d.flag, {ratio:'flag', q:'Flag of ' + U.text(page.title), cls:'ib-flagimg mw-image-border', empty:'<span class="ws-imgph">Flag</span>'})}</div><div>${H.e('data.flagCap', d.flagCap)}</div></div>${d.coat !== null ? `<div class="ib-fcc ib-fcc2"><div class="ib-fcimg">${H.img('data.coat', d.coat, {ratio:'square', q:'Coat of arms of ' + U.text(page.title), cls:'ib-coatimg', empty:'<span class="ws-imgph">Coat of arms</span>'})}</div><div>${H.e('data.coatCap', d.coatCap)}</div></div>` : ''}</div></td></tr>`;
    if (d.motto || S_EDIT()) h += `<tr${d.motto ? '' : ' class="ws-edit-only"'}><td colspan="2" class="infobox-full-data"><b>Motto:</b>&nbsp;${H.e('data.motto', d.motto, {ph:'none'})}</td></tr>`;
    if (d.mottoMore && (d.mottoMore.items || []).length) h += `<tr><td colspan="2" class="infobox-full-data ib-coll"><div class="ib-collh"><button type="button" class="ib-collt" data-ib-coll>show</button><span class="nobold">${H.e('data.mottoMore.title', d.mottoMore.title)}</span></div><div class="ib-collb">${d.mottoMore.items.map((t, k) => `<div>${H.e('data.mottoMore.items.' + k, t)}</div>`).join('')}</div></td></tr>`;
    if (d.anthem || S_EDIT()) h += `<tr${d.anthem ? '' : ' class="ws-edit-only"'}><td colspan="2" class="infobox-full-data anthem"><b>Anthem:</b>&nbsp;${H.e('data.anthem', d.anthem, {ph:'"Anthem"'})}${d.audio !== '' && d.audio != null ? `<br><div class="ib-audio-w"><span class="ib-audio"><span class="ib-audio-play"></span><span class="ib-audio-dur">${H.e('data.audio', d.audio)}</span></span></div>` : `<span class="ws-edit-only"> ${H.e('data.audio', '', {ph:'audio length, e.g. 0:55'})}</span>`}</td></tr>`;
    if (d.seal) { const sl = d.seal, nm = 'ws-seal-' + U.uid(); h += `<tr><td colspan="2" class="infobox-full-data ib-seal"><b>${H.e('data.seal.label', sl.label)}</b><br><div class="ib-sealsw"><div class="ib-sw-a">${H.img('data.seal.img', sl.img, {ratio:'square', q:'Seal', cls:'ib-sealimg'})}</div><div class="ib-sw-b">${H.img('data.seal.img2', sl.img2, {ratio:'square', q:'Seal reverse', cls:'ib-sealimg'})}</div>${(sl.switch || []).map((t, k) => `<label class="ib-switch"${k ? ' style="display:block"' : ''}><input type="radio" name="${nm}" value="${['a', 'b', 'both'][k] || 'a'}"${k ? '' : ' checked'}>${H.e('data.seal.switch.' + k, t)}</label>`).join('')}</div></td></tr>`; }
    h += `<tr><td colspan="2" class="infobox-full-data"><div class="ib-mapimg">${H.img('data.map', d.map, {ratio:'free', q:U.text(page.title) + ' orthographic projection', empty:'<span class="ws-imgph">Map</span>'})}</div>`;
    (d.mapSwitch || []).forEach((t, i) => { h += `<label class="ib-switch"${i ? ' style="display:block"' : ''}${H.L('data.mapSwitch', i)}><input type="radio" name="ws-sw" tabindex="-1">${H.e('data.mapSwitch.' + i, t)}${H.menu('row', 'data.mapSwitch.' + i)}</label>`; });
    if ((d.legend || []).length) h += `<div class="ib-country-map-caption">${d.legend.map((l, i) => `<div class="legend"${H.L('data.legend', i)}><span class="legend-color" data-party="data.legend.${i}" data-hexonly="1" style="background-color:${esc(l.color)}">&nbsp;</span>&nbsp;${H.e(`data.legend.${i}.label`, l.label)}${H.menu('row', 'data.legend.' + i)}</div>`).join('')}</div>`;
    if (d.mapCaption) h += `<div class="ib-country-map-caption">${H.e('data.mapCaption', d.mapCaption)}</div>`;
    h += `<div class="ws-edit-only">${H.add('data.mapSwitch', 'switch', 'Map switcher option')} ${H.add('data.legend', 'legend', 'Legend entry')}</div></td></tr>`;
    rows.forEach((r, i) => {
      const p = `data.rows.${i}`, cls = M[autoMerge(rows, i)] || '';
      const tr = `<tr${cls ? ` class="${cls}"` : ''}${H.L('data.rows', i)}>`;
      const extra = (r.party !== undefined ? `<span class="ws-pp" data-party="${p}">${H.stub(ctx, r.party)}</span> ` : '') + (r.state !== undefined ? H.flag(p, r.state) + ' ' : '');
      if (r.k === 'header') h += `${tr}<th colspan="2" class="infobox-header">${H.e(p + '.label', r.label, {ph:'Header'})}${H.menu('crow', p)}</th></tr>`;
      else if (r.k === 'full') h += `${tr}<td colspan="2" class="infobox-full-data">${extra}${H.e(p + '.value', r.value, {ph:'Text'})}${H.menu('crow', p)}</td></tr>`;
      else h += `${tr}<th scope="row" class="infobox-label">${r.k === 'sub' ? `<div class="ib-country-fake-li">•&nbsp;${H.e(p + '.label', r.label, {ph:'Label'})}</div>` : H.e(p + '.label', r.label, {ph:'Label'})}</th><td class="infobox-data">${extra}${H.e(p + '.value', r.value, {ph:'Value'})}${H.menu('crow', p)}</td></tr>`;
    });
    h += `<tr class="ws-edit-only"><td colspan="2" class="infobox-full-data">${H.add('data.rows', 'crow', 'Row')} ${H.add('data.rows', 'csub', 'Bulleted sub-row')} ${H.add('data.rows', 'cheader', 'Header')}</td></tr>`;
    return h + '</tbody></table>';
  },
  wikitext(page) {
    const d = page.data, p = [['conventional_long_name', WT.v(d.longName)], ['common_name', WT.v(page.title)], ['image_flag', WT.img(d.flag)], ['image_coat', WT.img(d.coat)], ['national_motto', WT.v(d.motto)], ['national_anthem', WT.v(d.anthem)], ['image_map', WT.img(d.map)]];
    const key = {capital:'capital', 'largest city':'largest_city', 'national language':'national_languages', demonyms:'demonym', government:'government_type', legislature:'legislature', 'upper house':'upper_house', 'lower house':'lower_house', currency:'currency', 'time zone':'time_zone', 'date format':'date_format', 'calling code':'calling_code', 'iso 3166 code':'iso3166code', 'internet tld':'cctld'};
    let li = 1, ei = 1, sect = '';
    (d.rows || []).forEach(r => {
      const L = U.text(r.label).replace(/\s+/g, ' ').trim().toLowerCase();
      if (r.k === 'header' || (r.k === 'row' && /^gdp/.test(L))) { sect = L; if (/^independence/.test(L)) p.push(['sovereignty_type', WT.v(r.label)]); return; }
      if (r.k === 'sub' && /monarch|governor|minister|president|premier/.test(L)) { p.push([`leader_title${li}`, `[[${U.text(r.label)}]]`], [`leader_name${li++}`, WT.v(r.value)]); return; }
      if (r.k === 'sub' && /^independence/.test(sect)) { p.push([`established_event${ei}`, WT.v(r.label)], [`established_date${ei++}`, WT.v(r.value)]); return; }
      if (key[L]) p.push([key[L], WT.v(r.value)]);
    });
    return WT.tpl('Infobox country', p);
  }
});

/* =====================================================================
   6. OFFICEHOLDER
   ===================================================================== */
/* Anthony Albanese, matched to the live article's infobox (December 2026). */
WS.ohVersion = 2;
WS.albaneseOH = b => {
  const L = (t, a) => `<a href="https://en.wikipedia.org/wiki/${a || t.replace(/ /g, '_')}">${t}</a>`;
  const rudd = L('Kevin Rudd'), gillard = L('Julia Gillard');
  return {ohVersion:2, honPre:L('The Honourable','The_Honourable'), name:'Anthony Albanese', honSuf:L('MP','Member_of_parliament#Australia'), img:b.pm.img, caption:'Official portrait, 2022', party:'alp', offices:[
    {title:'31st ' + L('Prime Minister of Australia'), start:'23 May 2022', end:'', party:'alp', rows:[{label:'Monarchs', value:L('Elizabeth II') + '<br>' + L('Charles III')}, {label:'Governors General', value:L('David Hurley') + '<br>' + L('Sam Mostyn')}, {label:L('Deputy','Deputy_Prime_Minister_of_Australia'), value:L('Richard Marles')}, {label:'Preceded by', value:L('Scott Morrison')}]},
    {title:'21st ' + L('Leader of the Labor Party','Leaders_of_the_Australian_Labor_Party#Leader'), start:'30 May 2019', end:'', party:'alp', rows:[{label:'Deputy', value:L('Richard Marles')}, {label:'Preceded by', value:L('Bill Shorten')}]},
    {prev:true, title:L('Leader of the Opposition','Leader_of_the_Opposition_(Australia)'), start:'30 May 2019', end:'23 May 2022', party:'alp', rows:[{label:'Prime Minister', value:L('Scott Morrison')}, {label:'Deputy', value:L('Richard Marles')}, {label:'Preceded by', value:L('Bill Shorten')}, {label:'Succeeded by', value:L('Peter Dutton')}]},
    {prev:true, title:L('Deputy Prime Minister of Australia'), start:'27 June 2013', end:'18 September 2013', party:'alp', rows:[{label:'Prime Minister', value:rudd}, {label:'Preceded by', value:L('Wayne Swan')}, {label:'Succeeded by', value:L('Warren Truss')}]},
    {prev:true, title:L('Deputy Leader of the Labor Party'), start:'26 June 2013', end:'13 October 2013', party:'alp', rows:[{label:'Leader', value:rudd}, {label:'Preceded by', value:L('Wayne Swan')}, {label:'Succeeded by', value:L('Tanya Plibersek')}]},
    {prev:true, title:L('Minister for Infrastructure and Transport','Minister_for_Infrastructure,_Transport_and_Regional_Development'), start:'3 December 2007', end:'18 September 2013', party:'alp', rows:[{label:'Prime Minister', value:rudd + '<br>' + gillard + '<br>' + rudd}, {label:'Preceded by', value:L('Mark Vaile')}, {label:'Succeeded by', value:L('Warren Truss')}]},
    {prev:true, title:L('Leader of the House','Leader_of_the_House_(Australia)'), start:'3 December 2007', end:'18 September 2013', party:'alp', rows:[{label:'Prime Minister', value:rudd + '<br>' + gillard + '<br>' + rudd}, {label:'Deputy', value:L('Stephen Smith','Stephen_Smith_(Australian_politician)')}, {label:'Preceded by', value:L('Tony Abbott')}, {label:'Succeeded by', value:L('Christopher Pyne')}]},
    {prev:true, title:L('Minister for Broadband, Communications and the Digital Economy','Minister_for_Communications_(Australia)'), start:'1 July 2013', end:'18 September 2013', party:'alp', rows:[{label:'Prime Minister', value:rudd}, {label:'Preceded by', value:L('Stephen Conroy')}, {label:'Succeeded by', value:L('Malcolm Turnbull') + ' <small>(as Minister for Communications)</small>'}]},
    {prev:true, title:L('Minister for Regional Development and Local Government','Minister_for_Regional_Development,_Local_Government_and_Territories'), start:'25 March 2013', end:'1 July 2013', party:'alp', rows:[{label:'Prime Minister', value:gillard + '<br>' + rudd}, {label:'Preceded by', value:L('Simon Crean')}, {label:'Succeeded by', value:L('Catherine King','Catherine_King_(politician)')}]},
    {prev:true, title:'', start:'3 December 2007', end:'14 September 2010', party:'alp', rows:[{label:'Prime Minister', value:rudd + '<br>' + gillard}, {label:'Preceded by', value:L('Jim Lloyd','Jim_Lloyd_(politician)')}, {label:'Succeeded by', value:L('Simon Crean')}]},
    {prev:true, title:L('Manager of Opposition Business','Manager_of_Opposition_Business_(Australia)'), start:'10 December 2006', end:'3 December 2007', party:'alp', rows:[{label:'Leader', value:rudd}, {label:'Preceded by', value:gillard}, {label:'Succeeded by', value:L('Joe Hockey')}]},
    {title:'Member of the ' + L('Australian Parliament','Australian_House_of_Representatives') + '<br>for ' + L('Grayndler','Division_of_Grayndler'), start:'2 March 1996', end:'', party:'alp', state:'NSW', rows:[{label:'Preceded by', value:L('Jeannette McHugh')}]}],
    secs:[{header:'Personal details', rows:[
      {label:'Born', value:'Anthony Norman Albanese<br>2 March 1963 (age&nbsp;63)<br>' + L('Darlinghurst') + ', New South Wales, Australia'},
      {label:L('Party','Political_party'), value:L('Labor','Australian_Labor_Party')},
      {label:'Spouses', value:L('Carmel Tebbutt') + ' (<abbr title="married">m.</abbr>&nbsp;2000; <abbr title="divorced">div.</abbr>&nbsp;2019)<br>' + L('Jodie Haydon') + ' (<abbr title="married">m.</abbr>&nbsp;<span title="29 November 2025">2025</span>)'},
      {label:'Children', value:'1'},
      {label:'Education', value:L('University of Sydney') + ' (' + L('BEc','Bachelor_of_Economics') + ')'},
      {label:'Cabinet', value:L('I','First_Albanese_ministry#Cabinet') + ' · ' + L('II','Second_Albanese_ministry#Cabinet')},
      {label:'Signature', value:'<img class="ib-sig" src="https://upload.wikimedia.org/wikipedia/commons/thumb/' + 'e/e1/Anthony_Albanese_signature.svg/250px-Anthony_Albanese_signature.svg.png' + '" alt="Anthony Albanese\'s signature">'},
      {label:'Website', value:'<a href="https://anthonyalbanese.com.au">Personal website</a><br><a href="https://www.pm.gov.au/">Government website</a>'},
      {label:'Nickname', value:'Albo'}]}],
    audio:{title:L('Anthony Albanese\'s voice','File:An_address_by_Opposition_Leader_Anthony_Albanese.ogg'), length:'1:58', desc:'Albanese speaking about his party\'s foreign policy and the legacy of Prime Minister ' + L('John Curtin') + '<br>Recorded 4 March 2022'}};
};
/* Saved profiles: refresh the untouched default Albanese page to the article-matched version. */
WS.upgradeOfficeholder = profile => {
  let changed = false;
  (profile.pages || []).forEach(pg => {
    const d = pg.data || {};
    if (pg.type !== 'officeholder' || d.ohVersion >= 2 || U.text(d.name) !== 'Anthony Albanese') return;
    if (d.caption === 'Albanese in 2022' && (d.offices || []).length === 3) { pg.data = WS.albaneseOH(WS.countries.AU.data().baseline); changed = true; }
    else { d.ohVersion = 2; }
  });
  return changed;
};
const prevRange = offs => {
  const yrs = offs.flatMap(o => [o.start, o.end].map(x => +(String(U.text(x || '')).match(/\d{4}/) || [])[0]).filter(Boolean));
  return yrs.length ? Math.min(...yrs) + '–⁠' + Math.max(...yrs) : '';
};
R('AU', 'officeholder', {
  label:'Officeholder Infobox', group:'Officeholders', icon:'👤',
  variants:{pm:{label:'PM / Cabinet Minister'}, monarch:{label:'Monarch / Governor-General'}, mp:{label:'MP / Senator'}},
  defaultVariant:'pm',
  create(ctx, o) {
    const v = o.variant || 'pm', b = ctx.data.baseline;
    if (v === 'monarch') return {title:'Sam Mostyn', lead:'<b>Samantha Joy Mostyn</b> is an Australian businesswoman and the 28th governor-general of Australia.', data:{honPre:'Her Excellency', name:'Sam Mostyn', honSuf:'AC', img:b.gg.img, caption:'Mostyn in 2024', party:'', offices:[{title:'28th Governor-General of Australia', start:'1 July 2024', end:'', party:'', rows:[{label:'Monarch', value:'Charles III'}, {label:'Prime Minister', value:'Anthony Albanese'}, {label:'Preceded by', value:'David Hurley'}]}], secs:[{header:'Personal details', rows:[{label:'Born', value:'Samantha Joy Mostyn<br>1965 (age 61)<br>Canberra, Australia'}, {label:'Spouse', value:'Simeon Beckett'}, {label:'Alma mater', value:'Australian National University'}]}]}};
    if (v === 'mp') return {title:'David Farley', lead:'<b>David Farley</b> is an Australian politician who has been the member for Farrer since the 2026 by-election.', data:{honPre:'', name:'David Farley', honSuf:'MP', img:WS_AU.pic('david-farley'), caption:'', party:'onp', offices:[{title:'Member of the Australian Parliament for Farrer', start:'9 May 2026', end:'', party:'onp', state:'NSW', rows:[{label:'Preceded by', value:'Sussan Ley'}, {label:'Margin', value:'7.5% (2CP vs IND)'}]}], secs:[{header:'Personal details', rows:[{label:'Political party', value:'One Nation', party:'onp'}]}]}};
    return {title:'Anthony Albanese', lead:'<b>Anthony Norman Albanese</b> is an Australian politician who has served as the 31st prime minister of Australia since 2022.', data:WS.albaneseOH(b)};
  },
  render(page, ctx) {
    const d = page.data;
    let h = `<table class="infobox ws-ib ws-office" data-export="infobox"><tbody><tr><th colspan="2" class="ib-above ib-person"><div class="ib-hon">${H.e('data.honPre', d.honPre, {ph:'Honorific'})}</div><div class="ib-fn" data-pol="data">${H.e('data.name', d.name)}</div><div class="ib-hon">${H.e('data.honSuf', d.honSuf, {ph:'Post-nominals'})}</div></th></tr>`;
    h += `<tr><td colspan="2" class="ib-c">${H.img('data.img', d.img, {q:d.name, cls:'ib-portrait', alt:d.name})}<div class="ib-sm ib-cap">${H.e('data.caption', d.caption, {ph:'Caption'})}</div></td></tr></tbody>`;
    const offs = d.offices || [];
    const block = (o, i) => {
      const op = `data.offices.${i}`, col = o.party ? ctx.pcol(o.party, o.color) : '';
      let t = `<tbody class="ib-office${o.prev ? ' ib-prevo' : ''}"${H.L('data.offices', i)}>`;
      t += `<tr><th colspan="2" class="ib-header ib-ohead"${o.headerColor ? ` style="background:${esc(o.headerColor)}"` : ''}><span class="ib-obar ws-edit-only" data-party="${op}" style="background:${esc(col || '#eaecf0')}" title="Party colour"></span>${H.e(op + '.title', o.title, {ph:'Office'})}${H.menu('office', op)}</th></tr>`;
      if (!o.end) t += `<tr><td colspan="2" class="ib-c ib-inc"><div><b>${H.wl('Incumbent')}</b></div></td></tr>`;
      t += `<tr><td colspan="2" class="ib-c ib-term"><b class="nowrap">${o.end ? 'In office' : 'Assumed office'}</b><br>${H.e(op + '.start', o.start, {ph:'Start date'})}${o.end ? `&nbsp;– ${H.e(op + '.end', o.end)}` : `<span class="ws-edit-only"> – ${H.e(op + '.end', '', {ph:'end'})}</span>`}</td></tr>`;
      (o.rows || []).forEach((r, ri) => { t += `<tr${H.L(op + '.rows', ri)}><th scope="row" class="ib-label">${H.e(`${op}.rows.${ri}.label`, r.label)}</th><td class="ib-data">${H.e(`${op}.rows.${ri}.value`, r.value, {ph:'—'})}${H.menu('row', `${op}.rows.${ri}`)}</td></tr>`; });
      return t + `<tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add(op + '.rows', 'row', 'Row')} <label class="ib-prevchk"><input type="checkbox" data-oh-prev="${i}"${o.prev ? ' checked' : ''}> Previous office</label></td></tr></tbody>`;
    };
    for (let i = 0; i < offs.length; i++) {
      if (!offs[i].prev) { h += block(offs[i], i); continue; }
      let j = i; while (j < offs.length && offs[j].prev) j++;
      const grp = offs.slice(i, j), range = d.prevTitle || prevRange(grp);
      h += `<tbody class="ib-prev${d.prevOpen ? ' open' : ''}"><tr><td colspan="2" class="ib-prevh"><button type="button" class="ib-prevt" data-oh-toggle>${d.prevOpen ? 'hide' : 'show'}</button><div class="ib-prevtitle">Previous offices <span class="nobold">${esc(range)}</span></div></td></tr></tbody>`;
      for (let k = i; k < j; k++) h += block(offs[k], k);
      i = j - 1;
    }
    h += `<tbody><tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add('data.offices', 'office', 'Office block')}</td></tr>`;
    h += H.sections('data.secs', d.secs, ctx);
    if (d.audio) h += `<tr><td colspan="2" class="ib-c ib-voice"><div class="ib-listen"><div class="ib-lh">${H.e('data.audio.title', d.audio.title)}</div><div class="ib-player"><span class="ib-play" aria-hidden="true"></span><span class="ib-dur">${H.e('data.audio.length', d.audio.length, {ph:'0:00'})}</span></div><div class="ib-ld">${H.e('data.audio.desc', d.audio.desc, {ph:'Description'})}</div></div></td></tr>`;
    return h + '</tbody></table>';
  },
  wikitext(page) {
    const d = page.data, p = [['honorific-prefix', WT.v(d.honPre)], ['name', WT.v(d.name)], ['honorific-suffix', WT.v(d.honSuf)], ['image', WT.img(d.img)], ['caption', WT.v(d.caption)]];
    (d.offices || []).forEach((o, i) => { const n = i + 1; p.push([`office${n}`, WT.v(o.title)], [`term_start${n}`, WT.v(o.start)], [`term_end${n}`, WT.v(o.end)]); (o.rows || []).forEach(r => { const k = U.text(r.label).toLowerCase(); const key = /preceded/.test(k) ? 'predecessor' : /succeeded/.test(k) ? 'successor' : /monarch/.test(k) ? 'monarch' : /prime minister/.test(k) ? 'primeminister' : /deputy/.test(k) ? 'deputy' : /governor/.test(k) ? 'governor_general' : null; if (key) p.push([key + n, WT.v(r.value)]); }); });
    (d.secs || []).forEach(s => (s.rows || []).forEach(r => { const k = U.text(r.label).toLowerCase(); const key = /born/.test(k) ? 'birth_date' : /died/.test(k) ? 'death_date' : /party/.test(k) ? 'party' : /spouse/.test(k) ? 'spouse' : /alma/.test(k) ? 'alma_mater' : /profession|occupation/.test(k) ? 'occupation' : null; if (key) p.push([key, WT.v(r.value)]); }));
    return WT.tpl('Infobox officeholder', p);
  }
});

/* =====================================================================
   7. LEGISLATURE (with SVG hemicycle or bar)
   ===================================================================== */
WS.hemicycle = (groups, total) => {
  // Parliament diagram: seats laid on concentric arcs, filled left to right by group order
  const seats = groups.reduce((a, g) => a + g.n, 0) || 1; total = Math.max(total || seats, seats);
  let rows = Math.max(2, Math.ceil(Math.sqrt(total / 2.6)));
  const R0 = 1, Rin = 0.38, rowsR = Array.from({length:rows}, (_, i) => Rin + (R0 - Rin) * (i + .5) / rows);
  const len = rowsR.reduce((a, r) => a + r, 0); let counts = rowsR.map(r => Math.round(total * r / len));
  let diff = total - counts.reduce((a, b) => a + b, 0); counts[counts.length - 1] += diff;
  const pts = []; rowsR.forEach((r, i) => { const n = counts[i]; for (let k = 0; k < n; k++) { const a = Math.PI * (n === 1 ? .5 : k / (n - 1)); pts.push({a, x:-Math.cos(a) * r, y:-Math.sin(a) * r}); } });
  pts.sort((p, q) => p.a - q.a || q.x - p.x);
  const cols = []; groups.forEach(g => { for (let k = 0; k < g.n; k++) cols.push(g.color); }); while (cols.length < pts.length) cols.push('#eaecf0');
  const rad = (R0 - Rin) / rows * .42;
  return `<svg class="ws-hemi" viewBox="-1.06 -1.06 2.12 1.14" role="img" aria-label="Seat diagram">${pts.map((p, i) => `<circle cx="${p.x.toFixed(4)}" cy="${p.y.toFixed(4)}" r="${rad.toFixed(4)}" fill="${cols[i]}"/>`).join('')}<text x="0" y="-0.04" text-anchor="middle" font-size="0.22" font-family="sans-serif" font-weight="bold" fill="#202122">${seats}</text></svg>`;
};
const legData = (ctx, v) => {
  if (v === 'senate') return {name:'Australian Senate', sub:'48th Parliament', total:76, type:'Upper house', leaders:[{title:'President', name:'Sue Lines', party:'alp', since:'26 July 2022'}, {title:'Leader of the Government', name:'Penny Wong', party:'alp', since:'1 June 2022'}, {title:'Leader of the Opposition', name:'Michaelia Cash', party:'lib', since:'2025'}],
    groups:[{header:'Government', parties:[{party:'alp', seats:29}]}, {header:'Opposition', parties:[{party:'lib', seats:21}, {party:'nat', seats:6}]}, {header:'Crossbench', parties:[{party:'grn', seats:10}, {party:'onp', seats:4}, {party:'ind', seats:6}]}],
    secs:[{header:'Elections', rows:[{label:'Voting system', value:'Single transferable vote'}, {label:'Last election', value:'3 May 2025'}, {label:'Next election', value:'2028'}]}, {header:'Meeting place', rows:[{label:'', value:'Senate chamber, Parliament House, Canberra'}]}]};
  if (v === 'state') { const s = ctx.data.states.NSW; return {name:`Parliament of ${s.name}`, sub:s.lower.name, total:s.lower.seats, type:'Lower house', leaders:[{title:'Speaker', name:'', party:'alp', since:''}, {title:s.title, name:s.leader.name, party:s.leader.party, since:''}], groups:[{header:'Government', parties:[{party:'alp', seats:45}]}, {header:'Opposition', parties:[{party:'lib', seats:25}, {party:'nat', seats:11}]}, {header:'Crossbench', parties:[{party:'grn', seats:3}, {party:'ind', seats:9}]}], secs:[{header:'Elections', rows:[{label:'Voting system', value:'Optional preferential voting'}, {label:'Last election', value:'25 March 2023'}, {label:'Next election', value:'28 March 2027'}]}]}; }
  return {name:'Australian House of Representatives', sub:'48th Parliament', total:150, type:'Lower house', leaders:[{title:'Speaker', name:'Milton Dick', party:'alp', since:'26 July 2022'}, {title:'Prime Minister', name:'Anthony Albanese', party:'alp', since:'23 May 2022'}, {title:'Leader of the Opposition', name:'Angus Taylor', party:'lib', since:'2026'}],
    groups:[{header:'Government', parties:[{party:'alp', seats:94}]}, {header:'Opposition', parties:[{party:'lib', seats:28}, {party:'nat', seats:15}]}, {header:'Crossbench', parties:[{party:'onp', seats:1}, {party:'grn', seats:1}, {party:'xen', seats:1}, {party:'kap', seats:1}, {party:'ind', seats:9}]}],
    secs:[{header:'Elections', rows:[{label:'Voting system', value:'Full-preference instant-runoff voting'}, {label:'Last election', value:'3 May 2025'}, {label:'Next election', value:'2028'}]}, {header:'Meeting place', rows:[{label:'', value:'House of Representatives chamber, Parliament House, Canberra'}]}]};
};
R('AU', 'legislature', {
  label:'Legislature Infobox', group:'Legislatures', icon:'🏛',
  variants:{house:{label:'House of Representatives (150)'}, senate:{label:'Senate (76)'}, state:{label:'State Parliament'}},
  defaultVariant:'house',
  create(ctx, o) { const d = Object.assign(legData(ctx, o.variant || 'house'), {diagram:'hemicycle', logo:'', chamberImg:''}); return {title:d.name, lead:`The <b>${d.name}</b> is a chamber of the Parliament.`, data:d}; },
  render(page, ctx) {
    const d = page.data, total = U.num(d.total) || 0;
    const segs = []; (d.groups || []).forEach(g => (g.parties || []).forEach(p => segs.push({n:U.num(p.seats) || 0, seats:U.num(p.seats) || 0, color:ctx.pcol(p.party, p.color), label:ctx.pname(p.party)})));
    let h = `<table class="infobox ws-ib ws-leg" data-export="infobox"><tbody><tr><th colspan="2" class="ib-above">${H.e('data.name', d.name)}<div class="ib-native">${H.e('data.sub', d.sub, {ph:'Parliament'})}</div></th></tr>`;
    h += `<tr><td colspan="2" class="ib-c">${H.img('data.logo', d.logo, {ratio:'square', q:d.name + ' logo', cls:'ib-logo', empty:'<span class="ws-imgph ws-edit-only">Logo</span>'})}</td></tr>`;
    h += `<tr><th colspan="2" class="ib-header">Type</th></tr><tr><th class="ib-label">Type</th><td class="ib-data">${H.e('data.type', d.type)}</td></tr>`;
    h += `<tr><th colspan="2" class="ib-header">Leadership</th></tr>`;
    (d.leaders || []).forEach((l, i) => { const lp = `data.leaders.${i}`; h += `<tr${H.L('data.leaders', i)}><th class="ib-label">${H.e(lp + '.title', l.title)}</th><td class="ib-data"><span data-pol="${lp}">${H.e(lp + '.name', l.name, {ph:'Name'})}</span>, <span class="ws-pp" data-party="${lp}">${H.stub(ctx, l.party)}</span> ${esc(ctx.pname(l.party))}<br><span class="ib-sm">since ${H.e(lp + '.since', l.since, {ph:'date'})}</span>${H.menu('row', lp)}</td></tr>`; });
    h += `<tr class="ws-edit-only"><td colspan="2" class="ib-c">${H.add('data.leaders', 'leader', 'Leader')}</td></tr>`;
    h += `<tr><th colspan="2" class="ib-header">Structure</th></tr><tr><th class="ib-label">Seats</th><td class="ib-data">${H.e('data.total', d.total)}</td></tr>`;
    h += `<tr><td colspan="2" class="ib-c">${d.diagram === 'bar' ? H.seatBar(segs, total, majority(total)) : WS.hemicycle(segs, total)}<div class="ws-edit-only ws-mini"><label>Diagram <select data-set="data.diagram"><option value="hemicycle"${d.diagram !== 'bar' ? ' selected' : ''}>Hemicycle</option><option value="bar"${d.diagram === 'bar' ? ' selected' : ''}>Seat bar</option></select></label></div></td></tr>`;
    h += `<tr><th class="ib-label">Political groups</th><td class="ib-data ib-groups">`;
    (d.groups || []).forEach((g, gi) => { const gp = `data.groups.${gi}`; const n = (g.parties || []).reduce((a, p) => a + (U.num(p.seats) || 0), 0);
      h += `<div class="ib-grp"${H.L('data.groups', gi)}><i>${H.e(gp + '.header', g.header)}</i> (${n})${H.menu('section', gp)}<ul>${(g.parties || []).map((p, pi) => `<li${H.L(gp + '.parties', pi)}><span class="ib-sw" data-party="${gp}.parties.${pi}" style="background:${esc(ctx.pcol(p.party, p.color))}"></span> ${esc(p.label || ctx.pname(p.party))} (${H.e(`${gp}.parties.${pi}.seats`, p.seats)})${H.menu('row', `${gp}.parties.${pi}`)}</li>`).join('')}</ul>${H.add(gp + '.parties', 'gparty', 'Party')}</div>`; });
    h += `${H.add('data.groups', 'group', 'Group')}</td></tr>`;
    h += H.sections('data.secs', d.secs, ctx);
    return h + '</tbody></table>';
  },
  wikitext(page, ctx) {
    const d = page.data, p = [['name', WT.v(d.name)], ['legislature', WT.v(d.sub)], ['house_type', WT.v(d.type)], ['members', WT.v(d.total)]];
    (d.leaders || []).forEach((l, i) => p.push([`leader${i + 1}_type`, WT.v(l.title)], [`leader${i + 1}`, `${WT.v(l.name)}, ${WT.v(ctx.pname(l.party))}`], [`election${i + 1}`, WT.v(l.since)]));
    p.push(['political_groups1', (d.groups || []).map(g => `'''${WT.v(g.header)}''' (${(g.parties || []).reduce((a, x) => a + (U.num(x.seats) || 0), 0)})<br />` + (g.parties || []).map(x => `{{Color box|${ctx.pcol(x.party, x.color)}|border=darkgray}} [[${WT.v(ctx.party(x.party) ? ctx.party(x.party).full : x.party)}|${WT.v(ctx.pname(x.party))}]] (${x.seats})`).join('<br />')).join('<br />')]);
    return WT.tpl('Infobox legislature', p);
  }
});

/* =====================================================================
   8 & 9. CUSTOM INFOBOX / CUSTOM TABLE (targets for the live Wikipedia importer)
   ===================================================================== */
R('AU', 'generic', {
  label:'Custom Infobox', group:'Custom & Imported', icon:'✎',
  variants:{standard:{label:'Label / value infobox'}}, defaultVariant:'standard',
  create() { return {title:'New article', lead:'<b>New article</b> is …', data:{above:'New article', img:'', caption:'', secs:[{header:null, rows:[{label:'Label', value:'Value'}]}]}}; },
  render(page, ctx) { const d = page.data; return `<table class="infobox ws-ib" data-export="infobox"><tbody><tr><th colspan="2" class="ib-above">${H.e('data.above', d.above)}</th></tr><tr><td colspan="2" class="ib-c">${H.img('data.img', d.img, {ratio:'free', q:d.above, empty:'<span class="ws-imgph ws-edit-only">Image</span>'})}<div class="ib-sm">${H.e('data.caption', d.caption, {ph:'Caption'})}</div></td></tr>${H.sections('data.secs', d.secs, ctx)}</tbody></table>`; },
  wikitext(page) { const d = page.data; return WT.tpl('Infobox', [['above', WT.v(d.above)], ['image', WT.img(d.img) ? `[[File:${WT.img(d.img)}|250px]]` : ''], ['caption', WT.v(d.caption)]].concat(WT.sections(d.secs))); }
});
R('AU', 'table', {
  label:'Custom Table', group:'Custom & Imported', icon:'▦',
  variants:{standard:{label:'wikitable'}}, defaultVariant:'standard',
  create() { return {title:'New table', lead:'', data:{caption:'', rows:[[{h:true, text:'Column 1'}, {h:true, text:'Column 2'}], [{h:false, text:''}, {h:false, text:''}]]}}; },
  render(page) {
    const d = page.data, ncol = Math.max(1, ...(d.rows || []).map(r => r.length));
    return `<div class="ws-pm-scroll"><table class="wikitable" data-export="table">${d.caption != null ? `<caption>${H.e('data.caption', d.caption, {ph:'Caption'})}</caption>` : ''}<tbody>${(d.rows || []).map((r, i) => `<tr${H.L('data.rows', i)}>${r.map((c, j) => `<${c.h ? 'th' : 'td'}>${H.e(`data.rows.${i}.${j}.text`, c.text)}</${c.h ? 'th' : 'td'}>`).join('')}<td class="ws-edit-only ws-tcell">${H.menu('trow', `data.rows.${i}`)}</td></tr>`).join('')}<tr class="ws-edit-only"><td colspan="${ncol + 1}"><button type="button" class="ws-add" data-tbl="addrow">+ Row</button> <button type="button" class="ws-add" data-tbl="addcol">+ Column</button> <button type="button" class="ws-add" data-tbl="delcol">− Last column</button></td></tr></tbody></table></div>`;
  },
  wikitext(page) { const d = page.data; return `{| class="wikitable"\n${d.caption ? `|+ ${WT.v(d.caption)}\n` : ''}` + (d.rows || []).map(r => '|-\n' + r.map(c => `${c.h ? '!' : '|'} ${WT.v(c.text)}`).join('\n')).join('\n') + '\n|}'; }
});
})();
