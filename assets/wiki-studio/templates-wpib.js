/* Hidden Wikipedia Studio — election infoboxes in the main site's sandbox layout.
   Markup mirrors the sandbox infobox in assets/js/app.js (table.wpib, wsub/wnav/wmem/whdr rows,
   the wpp candidate grid with 3:4 portraits on a 6px party border, wlab/wdat rows, the wpm
   before/after block) and the by-election seatBox; wpib.css is the sandbox's own stylesheet.
   This replaces the render() of the federal, state and by-election modules registered in templates.js. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc, H = WS.h;
const mod = t => WS.registry.get('AU', t);
const majority = n => Math.floor((U.num(n) || 0) / 2) + 1;
const lines = v => U.safeHTML(String(v || '').replace(/\n/g, '<br>'));

/* sandbox helpers: {{increase}}/{{decrease}} icons, the drawn Australian flag */
const TRI = u => `<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="${u ? 'Increase' : 'Decrease'}"><path d="${u ? 'M5.5 1 10.6 10H.4z' : 'M5.5 10 10.6 1H.4z'}" fill="${u ? '#58c848' : '#e8301f'}"/></svg>`;
const STEADY = '<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="Steady"><rect x="1" y="3.5" width="9" height="4" fill="#4a7fd4"/></svg>';
const FLAG = `<svg class="flag" viewBox="0 0 60 30" aria-label="Flag of Australia"><rect width="60" height="30" fill="#012169"/><path d="M0,0 30,15M30,0 0,15" stroke="#fff" stroke-width="3"/><path d="M0,0 30,15M30,0 0,15" stroke="#C8102E" stroke-width="1.2"/><path d="M15,0V15M0,7.5H30" stroke="#fff" stroke-width="5"/><path d="M15,0V15M0,7.5H30" stroke="#C8102E" stroke-width="3"/>${[[15,23,3.2],[45,24.5,1.7],[39,14,1.7],[45,5.5,1.7],[50.5,12,1.7],[48,17.5,0.9]].map(([x,y,r]) => { let p = ''; for (let k = 0; k < 14; k++) { const a = Math.PI / 7 * k - Math.PI / 2, rr = k % 2 ? r * 0.45 : r; p += (k ? 'L' : 'M') + (x + rr * Math.cos(a)).toFixed(2) + ',' + (y + rr * Math.sin(a)).toFixed(2); } return `<path d="${p}Z" fill="#fff"/>`; }).join('')}</svg>`;
const ST_ABBR = {NSW:'NSW', VIC:'Vic', QLD:'Qld', SA:'SA', WA:'WA', TAS:'Tas', ACT:'ACT', NT:'NT'};
const wl = (txt, art) => H.wl(txt, art);
/* formatted numbers, edited raw (data-fmt) */
const F = {
  swing: (v, link) => { const n = U.num(v); if (v === '' || v == null) return ''; if (n == null) return U.safeHTML(v); const dp = (String(v).split('.')[1] || '').replace(/\D/g, '').length || 2; return `${TRI(n >= 0)} ${Math.abs(n).toFixed(dp)} ${link ? wl('pp', 'Percentage point') : 'pp'}`; },
  change: v => { const n = U.num(v); if (v === '' || v == null) return ''; if (n == null) return U.safeHTML(v); return n > 0 ? `${TRI(1)} ${n}` : n < 0 ? `${TRI(0)} ${-n}` : STEADY; },
  pct: v => { const n = U.num(v); if (v === '' || v == null) return ''; return n == null ? U.safeHTML(v) : `${String(v).replace(/%$/, '')}%`; },
  pct2: v => { const n = U.num(v); if (v === '' || v == null) return ''; return n == null ? U.safeHTML(v) : `${n.toFixed(2)}%`; },
  int: v => { const n = U.num(v); return n == null ? U.safeHTML(v || '') : U.fmtInt(n); }
};
const f = (path, v, kind, o = {}) => H.e(path, v, Object.assign({fmt:kind === 'pct2' ? 'pct' : kind === 'change' ? 'int' : kind, html:F[kind](v, o.link)}, o));
const B = (on, x) => on ? `<b>${x}</b>` : x;
/* a value that is plain text is shown as a Wikipedia link (as the article links names, parties and seats);
   values that already hold markup (links, italics) are shown as written */
const hasMarkup = v => /</.test(String(v || ''));
const linked = (path, v, o = {}) => hasMarkup(v) ? H.e(path, v, o) : H.e(path, v, Object.assign({fmt:'text', html:v ? `<a class="ws-wl" href="https://en.wikipedia.org/wiki/${encodeURIComponent(U.text(o.article || v).replace(/ /g, '_'))}">${U.safeHTML(v)}</a>` : ''}, o));
const lastSeats = c => { const m = /^\s*(\d+)\s+seats?/.exec(U.text(c.lastElection)); return m ? +m[1] : null; };


/* ---- auto-calculated figures (each can be overridden by typing a value; clear it to go back to auto) ----
   Percentage = primary votes ÷ total formal votes (when the total is entered)
   Swing      = percentage − last election's percentage (read from "Last election", e.g. "77 seats, 32.58%")
   TPP swing  = TPP − last TPP;  by-elections: swing = % − previous %, TCP swing = TCP % − previous TCP %  */
const lastPct = c => { const m = /(-?\d+(?:\.\d+)?)\s*%/.exec(U.text(c.lastElection)); return m ? +m[1] : null; };
const fmt2 = n => (Math.round(n * 100) / 100).toFixed(2);
const pctOf = (d, c, votesKey = 'primaryVotes', pctKey = 'primaryPct') => {
  const ov = U.num(c[pctKey]); if (c[pctKey] !== '' && c[pctKey] != null && ov != null) return ov;
  const v = U.num(c[votesKey]), tot = U.num(d.formalVotes); return v != null && tot ? v / tot * 100 : null;
};
const autoPct = (d, c, cp, votesKey = 'primaryVotes', pctKey = 'primaryPct', dp = 2) => {
  const v = U.num(c[votesKey]), tot = U.num(d.formalVotes), auto = v != null && tot ? (v / tot * 100).toFixed(dp) : '';
  const has = c[pctKey] !== '' && c[pctKey] != null, val = has ? c[pctKey] : auto;
  return H.auto(cp + '.' + pctKey, auto, c[pctKey], val === '' ? '' : `${String(val).replace(/%$/, '')}%`);
};
const autoSwing = (cur, prev, c, cp, key, link, dp = 2) => {
  const auto = cur != null && prev != null ? (Math.round((cur - prev) * Math.pow(10, dp)) / Math.pow(10, dp)).toFixed(dp) : '';
  const has = c[key] !== '' && c[key] != null, val = has ? c[key] : auto;
  return H.auto(cp + '.' + key, auto, c[key], val === '' ? '' : F.swing(val, link));
};
const edRow = (label, cell, when) => ({label:`<span class="ws-edit-only" style="font-weight:normal;font-style:italic">${label}</span>`, edit:true, when, cell:(c, cp, first) => !when || when(c) ? `<span class="ws-edit-only">${cell(c, cp, first)}</span>` : ''});
const lockBtn = (c, cp) => `<button type="button" class="ws-lock ws-edit-only${c.lock ? ' on' : ''}" data-flip="${cp}.lock" title="${c.lock ? 'Share locked: other parties rebalance around it' : 'Lock this share'}" aria-pressed="${!!c.lock}">${c.lock ? '🔒' : '🔓'}</button>`;

/* party icons after the party name, as the sandbox's partyIcons() (Coalition shows Liberal + National) */
const ICONSET = {coa:['lib', 'nat']};
const partyIcons = (ctx, k) => {
  const keys = ICONSET[k] || [(ctx.party(k) || {}).icon].filter(Boolean);
  const custom = ctx.party(k) && ctx.party(k).iconImg;
  if (custom) return ` <span class="wpicos"><img class="wpico" src="${esc(custom)}" alt=""></span>`;
  return keys.length ? ` <span class="wpicos">${keys.map(x => `<img class="wpico ${x}" src="assets/img/party-icons/${x}.png" alt="">`).join('')}</span>` : '';
};
/* seat + (State) + flag kept together, as the sandbox's stFlag() */
const seatCell = (c, cp) => `${hasMarkup(c.leaderSeat) ? H.e(cp + '.leaderSeat', c.leaderSeat, {ph:'—'}) : linked(cp + '.leaderSeat', c.leaderSeat, {ph:'—', article:'Division of ' + U.text(c.leaderSeat)})}${c.state ? `<br><span class="wnw">(${esc(ST_ABBR[c.state] || c.state)}<span data-state="${cp}">&nbsp;<img class="wflag" src="${esc(WS_AU.states[c.state] ? WS_AU.states[c.state].flag : '')}" alt="" width="23" height="12"></span>)</span>` : `<span class="ws-edit-only" data-state="${cp}"> ⚑</span>`}${c.seatNote || S_EDIT() ? `<br>${H.e(cp + '.seatNote', c.seatNote || '', {ph:'(note)'})}` : ''}`;

/* header rows shared by every election box */
function head(page, d, o) {
  let h = `<tr><td colspan="2" class="wsub">${o.flagHTML != null ? o.flagHTML : FLAG}<hr></td></tr>`;
  h += `<tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${linked('data.prev', d.prev, {ph:'previous', article:o.prevArticle ? o.prevArticle(d.prev) : d.prev})}</div><div><b>${H.e('data.date', d.date, {ph:'date'})}</b>${d.dateNote || o.edit ? `<br>${H.e('data.dateNote', d.dateNote || '', {ph:'(e.g. House and half-Senate)'})}` : ''}</div><div><span class="wlk">${H.e('data.next', d.next || '', {ph:'Next', html:d.next ? U.safeHTML(d.next) : '<i>Next</i>'})}</span>&nbsp;→</div></div></td></tr>`;
  if (o.members !== false && d.showMembers !== false) h += `<tr><td colspan="2" class="wsub"><div class="wmem"><div>←&nbsp;${linked('data.memOut', d.memOut || 'outgoing members')}</div><div>${linked('data.memIn', d.memIn || 'elected members')}&nbsp;→</div></div><button type="button" class="ws-mini ws-edit-only" data-toggle="data.showMembers">Hide members row</button></td></tr>`;
  else h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-toggle="data.showMembers">+ Members row</button></td></tr>`;
  h += `<tr><th colspan="2" class="whdr"><hr><span class="ws-e" data-e="data.scope" data-auto="${esc(o.scopeAuto)}">${lines(d.scope || o.scopeAuto)}</span></th></tr>`;
  if (d.showPolls !== false) h += `<tr><td colspan="2" class="wfull"><a class="pollink ws-wl">${H.e('data.pollsLabel', d.pollsLabel || 'Opinion polls')}</a><button type="button" class="ws-mini ws-edit-only" data-toggle="data.showPolls">Hide</button></td></tr>`;
  else h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-toggle="data.showPolls">+ Opinion polls link</button></td></tr>`;
  h += `<tr><th class="wlab">Registered</th><td class="wdat">${f('data.registered', d.registered, 'int', {ph:'—'})} ${d.registeredSwing ? H.e('data.registeredSwing', d.registeredSwing, {fmt:'int', html:`${TRI(U.num(d.registeredSwing) >= 0)} ${String(d.registeredSwing).replace(/^[-+−]/, '')}%`}) : `<span class="ws-edit-only">${H.e('data.registeredSwing', '', {ph:'± %'})}</span>`}${d.registeredNote || S_EDIT() ? ' ' + H.e('data.registeredNote', d.registeredNote || '', {ph:'(note)'}) : ''}</td></tr>`;
  h += `<tr><th class="wlab">Turnout</th><td class="wdat">${d.turnoutVotes ? f('data.turnoutVotes', d.turnoutVotes, 'int', {ph:'votes cast'}) + ' (' : ''}${f('data.turnout', d.turnout, 'pct', {ph:'%'})}${d.turnoutVotes ? ')' : ''}${!d.turnoutVotes && S_EDIT() ? ` <span class="ws-edit-only">${f('data.turnoutVotes', '', 'int', {ph:'votes cast'})}</span>` : ''}${d.turnoutSwing ? `${d.turnoutVotes ? '<br>' : ' '}(${TRI(U.num(d.turnoutSwing) >= 0)} ${H.e('data.turnoutSwing', d.turnoutSwing, {fmt:'int', html:String(d.turnoutSwing).replace(/^[-+−]/, '')})} ${wl('pp', 'Percentage point')})` : `<span class="ws-edit-only"><br>${H.e('data.turnoutSwing', '', {ph:'turnout swing'})}</span>`}</td></tr>`;
  h += `<tr class="ws-edit-only"><th class="wlab"><i style="font-weight:normal">Formal votes</i></th><td class="wdat">${f('data.formalVotes', d.formalVotes || '', 'int', {ph:'total, for auto %'})}</td></tr>`;
  return h;
}
const S_EDIT = () => document.body.classList.contains('ws-editing');

/* the candidate table: both the 2-across (phones) and 3-across (desktop) groupings, as the sandbox's ptab() */
function ptab(ctx, d, rows, n, cls, o = {}) {
  const cs = d.candidates || [], LW = n === 2 ? 27 : 25, CW = ((100 - LW) / n).toFixed(3);
  const idx = cs.map((_, i) => i), groups = []; for (let k = 0; k < idx.length; k += n) groups.push(idx.slice(k, k + n));
  const body = groups.map((g, gi) => {
    const cols = g.concat(new Array(n - g.length).fill(-1));
    return (gi ? `<tr><td colspan="${n + 1}"><hr></td></tr>` : '')
      + `<tr><td style="width:${LW}%"></td>${cols.map(i => {
          if (i < 0) return `<td style="width:${CW}%"></td>`;
          const c = cs[i], cp = `data.candidates.${i}`;
          const sub = o.coalition && c.sub && c.sub.length > 1 ? c.sub : null;
          const border = sub ? '' : `border-bottom:6px solid ${esc(ctx.pcol(c.party, c.color))}`;
          const pic = c.img ? `<div class="portrait">${H.img(cp + '.img', c.img, {q:U.text(c.name), alt:U.text(c.name)})}</div>` : `<div class="portrait ind"><span class="ws-img" data-img="${cp}.img" data-ratio="portrait" data-q="${esc(U.text(c.name))}"><span class="indtxt">${esc((ctx.party(c.party) || {}).short || 'IND')}</span></span></div>`;
          return `<td class="wpic" style="width:${CW}%;${border}"${H.L('data.candidates', i, 'x')}>${pic}${sub ? `<div class="wpbar2">${sub.map((s, si) => `<i data-party="${cp}.sub.${si}" style="background:${esc(ctx.pcol(s.party, s.color))}"></i>`).join('')}</div>` : `<div class="wpbar ws-edit-only" data-party="${cp}" style="background:${esc(ctx.pcol(c.party, c.color))}" title="Party colour"></div>`}</td>`;
        }).join('')}</tr>`
      + rows.filter(r => !r.when || g.some(i => r.when(cs[i]))).map(r => `<tr${r.edit ? ' class="ws-edit-only"' : ''}><th>${r.label}</th>${cols.map((i, k) => i < 0 ? '<td></td>' : `<td>${r.cell(cs[i], `data.candidates.${i}`, gi === 0 && k === 0, i)}</td>`).join('')}</tr>`).join('')
      + (d.customRows || []).map((cr, ri) => `<tr${H.L('data.customRows', ri)}><th>${H.e(`data.customRows.${ri}.label`, cr.label, {ph:'Row label'})}${H.menu('customRow', `data.customRows.${ri}`)}</th>${cols.map(i => i < 0 ? '<td></td>' : `<td>${H.e(`data.candidates.${i}.custom.${cr.id}`, ((cs[i].custom) || {})[cr.id], {ph:'—'})}</td>`).join('')}</tr>`).join('');
  }).join('');
  return `<tr class="${cls}"><td colspan="2" class="wfull"><table class="wpp"><tbody>${body}</tbody></table></td></tr>`;
}
const optBox = (d, items, note) => `<details class="ws-opts"><summary>⚙ Infobox options</summary>${note ? `<label class="ws-opts-note">${U.esc(note)}</label>` : ''}${items.map(([path, on, label]) => `<label><input type="checkbox" data-set-bool="${path}"${on ? ' checked' : ''}> ${label}</label>`).join('')}${d.perRowDesk !== undefined || true ? `<label>Columns on desktop <select data-set="data.perRowDesk">${[2,3,4].map(n => `<option${n === (d.perRowDesk || 3) ? ' selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}</details>`;
const gridTools = (tpl, d, federal, note) => `<tr class="ws-edit-only"><td colspan="2" class="wfull"><div class="ws-tools">${H.add('data.candidates', tpl, 'Candidate column')} ${H.add('data.customRows', 'customRow', 'Custom row')}${optBox(d, [...(federal ? [['data.seatModel', d.seatModel !== false, 'Seats follow the vote (sandbox model)']] : []), ['data.autoOrder', d.autoOrder !== false, 'Order columns by seats won'], ['data.rebalance', d.rebalance !== false, 'Rebalance others when one vote changes']], note)}</div></td></tr>`;

/* the winner (bold figures): most seats, or first column */
const winnerOf = (d, key) => { let w = 0, best = -1; (d.candidates || []).forEach((c, i) => { const n = U.num(c[key]); if (n != null && n > best) { best = n; w = i; } }); return d.candidates && d.candidates[w]; };

function wpm(ctx, d, label, afterLabel, noteHTML) {
  const p = k => { const o = d[k] || {}, P = ctx.party(o.party) || {}; return `<span data-pol="data.${k}">${linked(`data.${k}.name`, o.name, {ph:'Name'})}</span><br><span data-party="data.${k}">${linked(`data.${k}.partyName`, o.partyName || ctx.pname(o.party), {ph:'Party', article:P.full || P.name})}</span>`; };
  return `<tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>${label} before election</b><br><p>${p('before')}</p></td><td class="wpmr"><b>${afterLabel || label + ' after election'}</b><br><p>${p('after')}${noteHTML || ''}</p></td></tr></tbody></table></td></tr>`;
}
const seatBarRow = (ctx, d, segs, total, maj, label) => d.seatBar === true
  ? `<tr><td colspan="2" class="wfull">${H.seatBar(segs, total, maj, label)}${H.legend(ctx, d.others || [], 'data.others')}<button type="button" class="ws-mini ws-edit-only" data-toggle="data.seatBar">Hide seat bar</button></td></tr>`
  : `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-set-true="data.seatBar">+ Seat bar &amp; other parties</button></td></tr>`;
const segsOf = (ctx, d, key, coalition) => {
  const s = [];
  (d.candidates || []).forEach(c => { if (coalition && c.sub && c.sub.length) c.sub.forEach(x => s.push({seats:U.num(x.seats) || 0, color:ctx.pcol(x.party, x.color), label:ctx.pname(x.party)})); else s.push({seats:U.num(c[key]) || 0, color:ctx.pcol(c.party, c.color), label:c.partyName || ctx.pname(c.party)}); });
  (d.others || []).forEach(o => s.push({seats:U.num(o.seats) || 0, color:ctx.pcol(o.party, o.color), label:o.label || ctx.pname(o.party)}));
  return s;
};
/* optional Senate block, as the sandbox draws it: hemicycle + before/after table */
function senateBlock(ctx, d, year) {
  const S = d.senate;
  if (!S || !S.visible) return `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-senate="1">+ Senate results</button></td></tr>`;
  const segs = (S.rows || []).map(r => ({n:U.num(r.after) || 0, color:ctx.pcol(r.party, r.color)}));
  return `<tr><td colspan="2" class="wfull wsen"><hr><b>${H.e('data.senate.title', S.title)}</b><br>${H.e('data.senate.scope', S.scope)}<br>39 seats needed for a majority${WS.hemicycle(segs, 76).replace('class="ws-hemi"', 'class="ibsenhemi ws-hemi"')}<button type="button" class="ws-mini ws-edit-only" data-toggle="data.senate.visible">Hide Senate</button></td></tr>`
    + `<tr><td colspan="2" class="wfull"><table class="ibsent ibsent2"><thead><tr><th colspan="3" class="ibpty">Party</th><th>Seats<br>before</th><th>Seats<br>after</th><th>Seat<br>change</th></tr></thead><tbody>${(S.rows || []).map((r, i) => { const p = `data.senate.rows.${i}`, ch = (U.num(r.after) || 0) - (U.num(r.before) || 0); return `<tr${r.sub ? ' class="ibsub"' : ''}${H.L('data.senate.rows', i)}><td class="ibsw" data-party="${p}" style="background:${esc(ctx.pcol(r.party, r.color))}"></td><td colspan="2">${H.e(p + '.label', r.label || ctx.pname(r.party))}${H.menu('row', p)}</td><td>${H.e(p + '.before', r.before)}</td><td>${B(!r.sub, H.e(p + '.after', r.after))}</td><td>${F.change(String(ch))}</td></tr>`; }).join('')}</tbody></table>${H.add('data.senate.rows', 'senrow', 'Senate party')}</td></tr>`;
}
WS.tplNew.senrow = () => ({party:'ind', before:0, after:0});


/* House seating chart — ported from the sandbox's chamber() (Fig. 1 on the main page): the Speaker, the two
   leaders at the dispatch boxes, government bench left to right, round the curve, opposition bench right to
   left; government fills from its start, opposition from its end, crossbench in between. Static (no seat data). */
WS.chamberChart = function(blocs, total, labels = {}) {
  total = Math.max(10, U.num(total) || 150);
  const sz = 11, st = 14.5, gap = 26, rows = 5;
  const cols = total === 150 ? 8 : Math.max(2, Math.round(total * 8 / 150));
  let ARC = [8, 11, 13, 16, 19];
  if (total !== 150) { const want = Math.max(5, total - 3 - 2 * rows * cols), sum = 67; ARC = ARC.map(n => Math.max(1, Math.round(n * want / sum))); ARC[ARC.length - 1] += want - ARC.reduce((a, b) => a + b, 0); }
  const gov = blocs.find(b => b.side === 'gov'), opp = blocs.find(b => b.side === 'opp');
  const govSeats = gov ? gov.parts.reduce((a, p) => a + p.n, 0) : 0, oppSeats = opp ? opp.parts.reduce((a, p) => a + p.n, 0) : 0;
  const x0 = 58, benchEnd = x0 + cols * st + Math.floor((cols - 1) / 4) * 5, cx = benchEnd + 4, cy = gap + rows * st + 30;
  const colX = k => x0 + k * st + Math.floor(k / 4) * 5;
  const path = [];
  for (let k = 0; k < cols; k++) for (let r = 0; r < rows; r++) path.push([colX(k), cy + gap + r * st]);
  const arc = []; ARC.forEach((n, r) => { const rad = gap + sz / 2 + r * st; for (let i = 0; i < n; i++) { const t = (i + 0.5) / n * Math.PI; arc.push([cx + rad * Math.sin(t) - sz / 2, cy + rad * Math.cos(t) - sz / 2, t, r]); } });
  arc.sort((a, b) => a[2] - b[2] || a[3] - b[3]).forEach(p => path.push(p));
  for (let k = cols - 1; k >= 0; k--) for (let r = 0; r < rows; r++) path.push([colX(k), cy - gap - sz - r * st]);
  const EMPTY = '#e0e0e0', seq = b => { const a = []; (b ? b.parts : []).forEach(p => { for (let k = 0; k < p.n; k++) a.push(p.color); }); return a; };
  const gq = seq(gov), oq = seq(opp), sq = []; const put = (p, c) => sq.push(`<rect x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="${sz}" height="${sz}" rx="2" fill="${c || EMPTY}"/>`);
  const tx = colX(3) + sz / 2;
  put([18, cy - sz / 2], gq.shift());               // the Speaker comes from the governing side
  put([tx - sz / 2, cy + 7], gq.shift());           // the two leaders face each other across the dispatch boxes
  put([tx - sz / 2, cy - 7 - sz], oq.shift());
  const fill = new Array(path.length).fill(null);
  gq.forEach((c, k) => { if (k < path.length) fill[k] = c; });
  oq.forEach((c, k) => { const q = path.length - 1 - k; if (q >= 0 && !fill[q]) fill[q] = c; });
  let q = gq.length; const cross = blocs.filter(b => b.side === 'cross'); let nCross = 0;
  cross.forEach(b => b.parts.forEach(p => { for (let k = 0; k < p.n; k++) { while (q < path.length && fill[q]) q++; if (q < path.length) { fill[q++] = p.color; nCross++; } } }));
  path.forEach((p, k) => put(p, fill[k]));
  const rowsA = ARC.length, W = cx + gap + rowsA * st + 86, Hh = cy * 2, tw = st * 4.6;
  const lbl = (t, x, y, a) => `<text x="${x}" y="${y}" font-size="11" fill="#202122"${a ? ` text-anchor="${a}"` : ''}>${esc(t)}</text>`;
  const gl = labels.gov || (gov ? `Government: ${gov.label} ${govSeats}` : 'Government'), ol = labels.opp || (opp ? `Opposition: ${opp.label} ${oppSeats}` : 'Opposition');
  return `<svg class="ws-chamber" viewBox="0 0 ${W.toFixed(0)} ${Hh.toFixed(0)}" role="img" aria-label="House seating chart">${sq.join('')}<g aria-hidden="true"><rect x="${(tx - tw / 2).toFixed(1)}" y="${cy - 4}" width="${tw.toFixed(1)}" height="8" rx="1" fill="#f3f3f3" stroke="#c8ccd1"/><rect x="${tx - 6}" y="${cy - 3}" width="12" height="2" fill="#a2a9b1"/><rect x="${tx - 6}" y="${cy + 1}" width="12" height="2" fill="#a2a9b1"/></g>${lbl('Speaker', 23, cy + 22, 'middle')}${lbl(gl, x0, cy + gap + rows * st + 14)}${lbl(ol, x0, cy - gap - rows * st - 6)}${lbl('Crossbench ' + nCross, cx + gap + rowsA * st + 6, cy + 4, 'start')}</svg>`;
};
/* blocs for the chart from an election box: government = the after-election party, opposition = next largest */
const chamberBlocs = (ctx, d, coalition) => {
  const bl = [];
  (d.candidates || []).forEach(c => {
    const n = U.num(c.seatsWon) || 0; if (!n) return;
    const parts = coalition && c.sub && c.sub.length ? c.sub.map((s, k) => ({n:U.num(s.seats) || 0, color:k ? shade(ctx.pcol(s.party, s.color)) : ctx.pcol(s.party, s.color)})) : [{n, color:ctx.pcol(c.party, c.color)}];
    bl.push({party:c.party, label:U.text(c.partyName || ctx.pname(c.party)), n, parts});
  });
  (d.others || []).forEach(o => { const n = U.num(o.seats) || 0; if (n) bl.push({party:o.party, label:U.text(o.label || ctx.pname(o.party)), n, parts:[{n, color:ctx.pcol(o.party, o.color)}]}); });
  const ok = b => b.party !== 'ind';
  const afterP = d.after && d.after.party, ranked = bl.filter(ok).sort((a, b) => b.n - a.n);
  const gov = bl.find(b => b.party === afterP) || ranked[0], opp = ranked.find(b => b !== gov);
  bl.forEach(b => b.side = b === gov ? 'gov' : b === opp ? 'opp' : 'cross');
  return bl;
};
const shade = hex => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return hex; const v = parseInt(m[1], 16); const f = x => Math.round(x * .62); return '#' + [f(v >> 16 & 255), f(v >> 8 & 255), f(v & 255)].map(x => x.toString(16).padStart(2, '0')).join(''); };
const chamberRow = (ctx, d, total, coalition, chamberName) => {
  if (d.mapMode === 'map') return WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:'Australia', electionType:'federal'}, d.map || {})).replace(/ib-c ib-map/, 'wfull ib-map').replace(/class="ib-c"/g, 'class="wfull"').replace('</td></tr>', '<button type="button" class="ws-mini ws-edit-only" data-set-str="data.mapMode|chamber">Use seating chart</button></td></tr>');
  if (d.chamberVisible === false) return `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-set-true="data.chamberVisible">+ Seating chart</button></td></tr>`;
  return `<tr><td colspan="2" class="wfull ib-map">${WS.chamberChart(chamberBlocs(ctx, d, coalition), total)}<div class="ib-mapcap">${H.e('data.chamberCaption', d.chamberCaption != null ? d.chamberCaption : `${chamberName} seating chart`, {ph:'Caption'})}</div><button type="button" class="ws-mini ws-edit-only" data-toggle="data.chamberVisible">Hide chart</button><button type="button" class="ws-mini ws-edit-only" data-set-str="data.mapMode|map">Use a map image instead</button></td></tr>`;
};

/* ========================== FEDERAL ========================== */
mod('federal').render = function(page, ctx) {
  const d = page.data, v = page.variant, isS = v === 'halfsenate', coal = v === 'coalition' || v === 'hung';
  const house = U.num(d.houseSeats) || 150, sen = U.num(d.senateSeats) || 76;
  const scopeAuto = isS ? `40 of the ${sen} seats in the Senate\n${majority(sen)} seats needed for a majority`
    : `${wl(`All ${house} seats`, 'Australian House of Representatives')} in the ${wl('House of Representatives', 'Australian House of Representatives')}\n${majority(house)} seats needed for a majority\n${wl(v === 'dd' ? `All ${sen} seats` : `40 of ${sen} seats`, 'Australian Senate')} in the ${wl('Senate', 'Australian Senate')}`;
  const key = isS ? 'senateTotal' : 'seatsWon', W = winnerOf(d, key);
  const rows = [
    {label:'Leader', cell:(c, cp) => `<span data-pol="${cp}">${linked(cp + '.name', c.name, {ph:'Name'})}</span>`},
    {label:'Party', cell:(c, cp) => `<span data-party="${cp}">${linked(cp + '.partyName', c.partyName || ctx.pname(c.party), {article:(ctx.party(c.party) || {}).article ? decodeURIComponent(ctx.party(c.party).article) : (ctx.party(c.party) || {}).full})}${partyIcons(ctx, c.party)}</span>`},
    {label:'Leader&nbsp;since', cell:(c, cp) => H.e(cp + '.leaderSince', c.leaderSince, {ph:'—'})},
    {label:'Leader’s&nbsp;seat', cell:(c, cp) => seatCell(c, cp)},
    {label:'Last&nbsp;election', cell:(c, cp) => H.e(cp + '.lastElection', c.lastElection, {ph:'—'})}
  ].concat(isS ? [
    {label:'Seats&nbsp;before', cell:(c, cp) => H.e(cp + '.senateBefore', c.senateBefore, {ph:'—'})},
    {label:'Seats&nbsp;won', cell:(c, cp) => B(c === W, H.e(cp + '.senateWon', c.senateWon, {ph:'—'}))},
    {label:'Seats&nbsp;after', cell:(c, cp) => B(c === W, H.e(cp + '.senateTotal', c.senateTotal, {ph:'—'}))},
    {label:'Seat&nbsp;change', cell:(c, cp) => autoChange(c, cp, 'senateTotal', 'senateBefore', 'senChangeOv')}
  ] : [
    {label:'Seats&nbsp;before', cell:(c, cp) => H.e(cp + '.seatsBefore', c.seatsBefore, {ph:'—'})},
    {label:'Seats&nbsp;won', cell:(c, cp) => B(c === W, H.e(cp + '.seatsWon', c.seatsWon, {ph:'—'})) + (coal ? subBreak(ctx, c, cp) : '')},
    {label:'Seat&nbsp;change', cell:(c, cp) => autoChange(c, cp, 'seatsWon', 'seatsBefore', 'seatChangeOv')}
  ]).concat(v === 'dd' ? [
    {label:'Senate&nbsp;seats', cell:(c, cp) => H.e(cp + '.senateWon', c.senateWon, {ph:'—'})}
  ] : []).concat([
    {label:`${wl('Primary', 'Primary vote')}&nbsp;vote`, cell:(c, cp) => B(c === W, f(cp + '.primaryVotes', c.primaryVotes, 'int', {ph:'—'}))},
    {label:'Percentage', cell:(c, cp) => B(c === W, autoPct(d, c, cp)) + lockBtn(c, cp)},
    {label:'Swing', cell:(c, cp, first) => autoSwing(pctOf(d, c), lastPct(c), c, cp, 'primarySwing', first)}
  ]).concat(isS ? [] : [
    {label:wl('TPP', 'Two-party-preferred vote'), when:c => c.tpp !== '' && c.tpp != null, cell:(c, cp) => c.tpp !== '' && c.tpp != null ? B(U.num(c.tpp) >= 50, f(cp + '.tpp', c.tpp, 'pct2')) : ''},
    {label:`${wl('TPP', 'Two-party-preferred vote')} swing`, when:c => c.tpp !== '' && c.tpp != null, cell:(c, cp, first) => c.tpp !== '' && c.tpp != null ? autoSwing(U.num(c.tpp), U.num(c.lastTpp), c, cp, 'tppSwing', first) : ''},
    edRow('Last TPP', (c, cp) => H.e(cp + '.lastTpp', c.lastTpp || '', {ph:'last TPP %'}), c => c.tpp !== '' && c.tpp != null)
  ]);
  let h = `<div class="ws-qf"><table class="wpib" data-export="infobox"><caption>${H.e('title', page.title)}</caption><tbody>`;
  h += head(page, d, {scopeAuto, edit:S_EDIT(), prevArticle:y => /^\d{4}$/.test(U.text(y).trim()) ? `${U.text(y).trim()} Australian federal election` : y});
  h += ptab(ctx, d, rows, 2, 'wg2', {coalition:coal}) + ptab(ctx, d, rows, Math.max(2, Math.min(4, d.perRowDesk || 3)), 'wg3', {coalition:coal});
  const mo = WS.modelOK ? WS.modelOK(page) : {ok:true};
  h += gridTools('candidate', d, mo.ok, mo.ok ? '' : mo.why);
  if (v === 'hung') h += `<tr><td colspan="2" class="wfull"><b>${H.e('data.hungNote', d.hungNote || 'Hung parliament')}</b></td></tr>`;
  h += seatBarRow(ctx, d, segsOf(ctx, d, key, coal), isS ? sen : house, isS ? majority(sen) : majority(house), isS ? 'Senate' : 'House of Representatives');
  h += isS ? WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:'Australia', electionType:'senate'}, d.map || {})).replace(/ib-c ib-map/, 'wfull ib-map').replace(/class="ib-c"/g, 'class="wfull"') : chamberRow(ctx, d, house, coal, 'House of Representatives');
  if (!isS) h += senateBlock(ctx, d);
  (d.footRows || []).forEach((r, i) => { h += `<tr${H.L('data.footRows', i)}><th class="wlab">${H.e(`data.footRows.${i}.label`, r.label)}</th><td class="wdat">${H.e(`data.footRows.${i}.value`, r.value)}${H.menu('row', `data.footRows.${i}`)}</td></tr>`; });
  h += `<tr class="ws-edit-only"><td colspan="2" class="wfull">${H.add('data.footRows', 'row', 'Footer row')}</td></tr>`;
  if (!isS) h += wpm(ctx, d, `${wl('Prime Minister', 'Prime Minister of Australia')}`, 'Prime Minister after election', v === 'hung' ? ` <span class="pmp">${H.e('data.minorityNote', d.minorityNote || '(minority government)')}</span>` : '');
  return h + '</tbody></table></div>';
};
function autoChange(c, cp, a, b, ov) {
  // Wikipedia measures the seat change from the last election (falling back to seats before)
  const x = U.num(c[a]), y = a === 'seatsWon' && lastSeats(c) != null ? lastSeats(c) : U.num(c[b]), auto = x != null && y != null ? String(x - y) : '';
  const val = c[ov] != null && c[ov] !== '' ? c[ov] : auto;
  return H.auto(cp + '.' + ov, auto, c[ov], F.change(val));
}
const subBreak = (ctx, c, cp) => c.sub && c.sub.length ? `<div class="wsubp">${c.sub.map((s, si) => `<span${H.L(cp + '.sub', si, 'x')}><span data-party="${cp}.sub.${si}">${esc((ctx.party(s.party) || {}).short || s.party)}</span>&nbsp;${H.e(`${cp}.sub.${si}.seats`, s.seats)}</span>`).join(', ')}</div>${H.add(cp + '.sub', 'sub', 'Sub-party')}` : `<div class="ws-edit-only">${H.add(cp + '.sub', 'sub', 'Sub-party')}</div>`;

/* ========================== STATE / TERRITORY ========================== */
mod('state').render = function(page, ctx) {
  const d = page.data, v = page.variant, s = WS_AU.states[d.state] || WS_AU.states.NSW, hc = v === 'hareclark';
  const lower = U.num(d.lowerSeats) || s.lower.seats, upper = U.num(d.upperSeats) || (s.upper ? s.upper.seats : 0);
  const bic = v === 'bicameral' || (hc && d.upperEnabled && upper);
  const scopeAuto = `All ${lower} seats in the ${s.lower.name}${hc ? (d.state === 'ACT' ? ' (5 electorates of 5 members)' : ' (5 divisions of 7 members)') : ''}\n${majority(lower)} seats needed for a majority` + (bic && upper ? `\n${d.state === 'TAS' ? 'Periodic' : 'Half of the ' + upper + ' seats in the'} ${s.upper ? s.upper.name : 'upper house'}` : '');
  const W = winnerOf(d, 'seatsWon');
  const rows = [
    {label:'Leader', cell:(c, cp) => `<span data-pol="${cp}">${linked(cp + '.name', c.name, {ph:'Name'})}</span>`},
    {label:'Party', cell:(c, cp) => `<span data-party="${cp}">${linked(cp + '.partyName', c.partyName || ctx.pname(c.party), {article:(ctx.party(c.party) || {}).article ? decodeURIComponent(ctx.party(c.party).article) : (ctx.party(c.party) || {}).full})}${partyIcons(ctx, c.party)}</span>`},
    {label:'Leader&nbsp;since', cell:(c, cp) => H.e(cp + '.leaderSince', c.leaderSince, {ph:'—'})},
    {label:'Leader’s&nbsp;seat', cell:(c, cp) => H.e(cp + '.leaderSeat', c.leaderSeat, {ph:'—'})},
    {label:'Last&nbsp;election', cell:(c, cp) => H.e(cp + '.lastElection', c.lastElection, {ph:'—'})},
    {label:'Seats&nbsp;before', cell:(c, cp) => H.e(cp + '.seatsBefore', c.seatsBefore, {ph:'—'})},
    {label:'Seats&nbsp;won', cell:(c, cp) => B(c === W, H.e(cp + '.seatsWon', c.seatsWon, {ph:'—'}))},
    {label:'Seat&nbsp;change', cell:(c, cp) => autoChange(c, cp, 'seatsWon', 'seatsBefore', 'seatChangeOv')}
  ].concat(bic ? [{label:'Upper&nbsp;house', cell:(c, cp) => H.e(cp + '.senateWon', c.senateWon, {ph:'—'})}] : []).concat([
    {label:`${wl('Primary', 'Primary vote')}&nbsp;vote`, cell:(c, cp) => B(c === W, f(cp + '.primaryVotes', c.primaryVotes, 'int', {ph:'—'}))},
    {label:'Percentage', cell:(c, cp) => B(c === W, autoPct(d, c, cp)) + lockBtn(c, cp)},
    {label:'Swing', cell:(c, cp, first) => autoSwing(pctOf(d, c), lastPct(c), c, cp, 'primarySwing', first)}
  ]).concat(hc ? [{label:'Quotas', cell:(c, cp) => H.e(cp + '.quotas', c.quotas, {ph:'—'})}] : [
    {label:wl('TPP', 'Two-party-preferred vote'), when:c => c.tpp !== '' && c.tpp != null, cell:(c, cp) => c.tpp !== '' && c.tpp != null ? B(U.num(c.tpp) >= 50, f(cp + '.tpp', c.tpp, 'pct2')) : ''},
    {label:`${wl('TPP', 'Two-party-preferred vote')} swing`, when:c => c.tpp !== '' && c.tpp != null, cell:(c, cp, first) => c.tpp !== '' && c.tpp != null ? autoSwing(U.num(c.tpp), U.num(c.lastTpp), c, cp, 'tppSwing', first) : ''},
    edRow('Last TPP', (c, cp) => H.e(cp + '.lastTpp', c.lastTpp || '', {ph:'last TPP %'}), c => c.tpp !== '' && c.tpp != null)
  ]);
  const flag = `<span data-state="data"><img src="${esc(s.flag)}" alt="" style="height:25px;width:auto;border:1px solid #eaecf0;vertical-align:middle"></span>`;
  let h = `<div class="ws-qf"><table class="wpib" data-export="infobox"><caption>${H.e('title', page.title)}</caption><tbody>`;
  h += head(page, d, {scopeAuto, flagHTML:flag, edit:S_EDIT()});
  h += ptab(ctx, d, rows, 2, 'wg2') + ptab(ctx, d, rows, Math.max(2, Math.min(4, d.perRowDesk || 3)), 'wg3');
  h += gridTools('candidate', d, false, 'Seats are not modelled for state elections; votes, swings and rebalancing still work');
  h += seatBarRow(ctx, d, segsOf(ctx, d, 'seatsWon'), lower, majority(lower), s.lower.name);
  h += chamberRow(ctx, d, lower, false, s.lower.name);
  h += wpm(ctx, d, s.title, s.title + ' after election');
  return h + '</tbody></table></div>';
};

/* ========================== BY-ELECTION (the sandbox seatBox) ========================== */
const byeRender = mod('byelection').render;
mod('byelection').render = function(page, ctx) {
  if (page.variant === 'super') return byeRender.call(this, page, ctx);
  const d = page.data, v = page.variant, tl = v === 'classic' ? ['TPP', 'Two-party-preferred'] : ['TCP', 'Two-candidate-preferred'];
  const cs = d.candidates || [], w = cs[0] || {}, b = d.before || {};
  const nf = (p, x) => f(p, x, 'int', {ph:'–'});
  const grp = (g, gi) => {
    const cols = g.concat(new Array(2 - g.length).fill(-1));
    const R_ = (lab, fn) => `<tr><th>${lab}</th>${cols.map(i => i < 0 ? '<td></td>' : `<td>${fn(cs[i], `data.candidates.${i}`, i)}</td>`).join('')}</tr>`;
    const anyT = g.some(i => cs[i].finalist);
    return (gi ? '<tr><td colspan="3"><hr></td></tr>' : '')
      + `<tr><td style="width:27%"></td>${cols.map(() => '<td style="width:36.5%"></td>').join('')}</tr>`
      + `<tr><td></td>${cols.map(i => i < 0 ? '<td></td>' : `<td class="wpic" style="border-bottom:6px solid ${esc(ctx.pcol(cs[i].party, cs[i].color))}"${H.L('data.candidates', i, 'x')}>${cs[i].img ? `<div class="portrait">${H.img(`data.candidates.${i}.img`, cs[i].img, {q:cs[i].name, alt:cs[i].name})}</div>` : `<div class="portrait ind"><span class="ws-img" data-img="data.candidates.${i}.img" data-ratio="portrait" data-q="${esc(cs[i].name)}"><span class="indtxt" style="color:${esc(ctx.pcol(cs[i].party, cs[i].color))}">${esc((ctx.party(cs[i].party) || {}).short || '')}</span></span></div>`}<div class="wpbar ws-edit-only" data-party="data.candidates.${i}" style="background:${esc(ctx.pcol(cs[i].party, cs[i].color))}"></div></td>`).join('')}</tr>`
      + R_('Candidate', (c, cp, i) => `<span data-pol="${cp}">${i === 0 ? '<b>' : ''}${c.link && !S_EDIT() ? wl(U.safeHTML(c.name), c.link) : H.e(cp + '.name', c.name, {ph:'Name'})}${i === 0 ? '</b>' : ''}</span>`)
      + R_('Party', (c, cp) => `<span data-party="${cp}">${wl(H.e(cp + '.partyName', c.partyName || ctx.pname(c.party)), (ctx.party(c.party) || {}).article || ctx.pname(c.party))}</span>`)
      + R_(`${wl('Primary', 'Primary vote')}&nbsp;vote`, (c, cp, i) => B(i === 0, nf(cp + '.votes', c.votes)))
      + R_('Percentage', (c, cp, i) => B(i === 0, autoPct(d, c, cp, 'votes', 'pct', 1)) + lockBtn(c, cp))
      + R_('Swing', (c, cp, i) => autoSwing(pctOf(d, c, 'votes', 'pct'), U.num(c.prevPct), c, cp, 'swing', i === 0, 1))
      + `<tr class="ws-edit-only"><th><i style="font-weight:normal">Previous %</i></th>${cols.map(i => i < 0 ? '<td></td>' : `<td>${H.e(`data.candidates.${i}.prevPct`, cs[i].prevPct || '', {ph:'last %'})}</td>`).join('')}</tr>`
      + (anyT ? R_(wl(tl[0], tl[1]), (c, cp, i) => c.finalist ? B(i === 0, nf(cp + '.tcp', c.tcp)) : '')
        + R_(`${wl(tl[0], tl[1])}&nbsp;%`, (c, cp, i) => c.finalist ? B(i === 0, f(cp + '.tcpPct', c.tcpPct, 'pct', {ph:'–'})) : '')
        + R_(`${wl(tl[0], tl[1])} swing`, (c, cp) => c.finalist ? autoSwing(U.num(c.tcpPct), U.num(c.prevTcp != null && c.prevTcp !== '' ? c.prevTcp : 0), c, cp, 'tcpSwing', false, 1) : '')
        + `<tr class="ws-edit-only"><th><i style="font-weight:normal">Previous ${tl[0]} %</i></th>${cols.map(i => i < 0 || !cs[i].finalist ? '<td></td>' : `<td>${H.e(`data.candidates.${i}.prevTcp`, cs[i].prevTcp || '', {ph:'0'})}</td>`).join('')}</tr>` : '');
  };
  const gs = []; for (let k = 0; k < cs.length; k += 2) gs.push(cs.slice(k, k + 2).map((_, j) => k + j));
  const st = d.state, flag = `<span class="ws-edit-only" data-state="data" title="Change state"> ⚑</span>`;
  const gainAuto = w.party && b.party ? (w.party === b.party ? `${ctx.pname(w.party)} hold` : `${ctx.pname(w.party)} gain from ${ctx.pname(b.party)}`) : '';
  let h = `<div class="ws-qf"><div class="seatbox"><table class="wpib" data-export="infobox"><caption>${H.e('title', page.title)}</caption><tbody>`;
  h += `<tr><td colspan="2" class="wsub wflagrow"><img class="wflagtop" src="assets/img/flags/au.png" alt="" width="50" height="25"><hr></td></tr>`;
  h += `<tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${H.e('data.prev', d.prev, {ph:'prev'})}</div><div><b>${H.e('data.date', d.date, {ph:'date'})}</b></div><div><span class="wlk">${H.e('data.next', d.next || '', {html:d.next ? U.safeHTML(d.next) : '<i>Next</i>'})}</span>&nbsp;→</div></div></td></tr>`;
  h += `<tr><th colspan="2" class="whdr"><hr>${wl('Division of ' + H.e('data.seat', d.seat), 'Division_of_' + U.text(d.seat || '').replace(/ /g, '_'))} <span class="wnw">(${st && WS_AU.states[st] ? wl(esc(ST_ABBR[st] || st), WS_AU.states[st].name.replace(/ /g, '_')) : ''}${flag})</span> in the ${wl('House of Representatives', 'Australian House of Representatives')}</th></tr>`;
  if (S_EDIT()) h += `<tr class="ws-edit-only"><th class="wlab">Cause</th><td class="wdat">${H.e('data.reason', d.reason, {ph:'Vacancy reason'})}</td></tr>`;
  h += `<tr><th class="wlab">Registered</th><td class="wdat">${nf('data.registered', d.registered)}</td></tr>`;
  h += `<tr class="ws-edit-only"><th class="wlab"><i style="font-weight:normal">Formal votes</i></th><td class="wdat">${f('data.formalVotes', d.formalVotes || '', 'int', {ph:'total, for auto %'})}</td></tr>`;
  h += `<tr><th class="wlab">Turnout</th><td class="wdat">${f('data.turnout', d.turnout, 'pct', {ph:'–'})}${d.turnoutSwing ? ` (${TRI(U.num(d.turnoutSwing) >= 0)}${H.e('data.turnoutSwing', d.turnoutSwing, {fmt:'int', html:Math.abs(U.num(d.turnoutSwing)).toFixed(2)})})` : `<span class="ws-edit-only"> ${H.e('data.turnoutSwing', '', {ph:'swing'})}</span>`}</td></tr>`;
  h += `<tr><td colspan="2" class="wfull"><table class="wpp"><tbody>${gs.map(grp).join('')}</tbody></table></td></tr>`;
  h += `<tr class="ws-edit-only"><td colspan="2" class="wfull">${H.add('data.candidates', 'bycand', 'Candidate')}<details class="ws-opts"><summary>⚙ Infobox options</summary><label><input type="checkbox" data-set-bool="data.rebalance"${d.rebalance !== false ? ' checked' : ''}> Rebalance others when one vote changes</label></details></td></tr>`;
  const mp = d.map || {};
  if (mp.altImage && mp.visible !== false) {
    const nm = 'wsw' + U.uid();
    h += `<tr class="ws-map-row"><td colspan="2" class="wfull"><hr><div class="wsw">`
      + `<div class="wsw-a">${H.img('data.map.customImage', mp.customImage, {ratio:'free', cls:'ws-map-img', alt:'Results map'})}</div>`
      + `<div class="wsw-b">${H.img('data.map.altImage', mp.altImage, {ratio:'free', cls:'ws-map-img', alt:'Division map'})}</div>`
      + `<label class="wsw-l"><input type="radio" name="${nm}" value="a" checked>${H.e('data.map.caption', mp.caption, {ph:'Map caption'})}</label>`
      + `<label class="wsw-l wsw-blk"><input type="radio" name="${nm}" value="b">${H.e('data.map.altCaption', mp.altCaption, {ph:'Second map caption'})}</label>`
      + `<label class="wsw-l wsw-blk"><input type="radio" name="${nm}" value="both">Show both</label></div></td></tr>`;
  } else h += WS.ElectionMapSlot('data.map', Object.assign({jurisdiction:d.seat, electionType:'by-election'}, mp)).replace(/ib-c ib-map/, 'wfull ib-map').replace(/class="ib-c"/g, 'class="wfull"');
  const a = d.after || {};
  h += `<tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>MP before election</b><br><p><span data-pol="data.before">${b.link && !S_EDIT() ? wl(U.safeHTML(b.name), b.link) : H.e('data.before.name', b.name, {ph:'Name'})}</span><br><span data-party="data.before">${wl(H.e('data.before.partyName', b.partyName || ctx.pname(b.party)), (ctx.party(b.party) || {}).article || ctx.pname(b.party))}</span></p></td><td class="wpmr"><b>Elected MP</b> <br><p><span data-pol="data.after">${(a.link || (!a.name && w.link)) && !S_EDIT() ? wl(U.safeHTML(a.name || w.name), a.link || w.link) : H.e('data.after.name', a.name || w.name, {ph:'Name'})}</span><br><span data-party="data.after">${wl(H.e('data.after.partyName', a.partyName || ctx.pname(a.party || w.party)), (ctx.party(a.party || w.party) || {}).article || ctx.pname(a.party || w.party))}</span></p></td></tr></tbody></table></td></tr>`;
  if (d.showGain === true) h += `<tr><td colspan="2" class="wgain" style="background:${esc(ctx.pcol(w.party, w.color))}">${H.auto('data.gainOv', gainAuto, d.gainOv)}<button type="button" class="ws-mini ws-edit-only" data-toggle="data.showGain" style="color:#fff">Hide</button></td></tr>`;
  else h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-set-true="data.showGain">+ Hold / gain banner</button></td></tr>`;
  return h + '</tbody></table></div></div>';
};
})();

/* ---- linked results: change one party's primary vote/percentage and the others rebalance so shares still
   add up to 100% (the parties not shown keep their share of the remainder, as the sandbox's poll sliders do);
   TPP/TCP pairs always add to 100. Swings and seat changes follow from the auto calculations above. ---- */
(function(){
  const W = window.WS, U = W.util;
  const KEYS = {federal:['primaryVotes', 'primaryPct', 'tpp', 'tpp'], state:['primaryVotes', 'primaryPct', 'tpp', 'tpp'], byelection:['votes', 'pct', 'tcpPct', 'tcp']};
  const eff = (d, c, vk, pk) => { const has = c[pk] !== '' && c[pk] != null && U.num(c[pk]) != null; if (has) return U.num(c[pk]); const v = U.num(c[vk]), t = U.num(d.formalVotes); return v != null && t ? v / t * 100 : null; };
  const fmtInt = n => Math.round(n).toLocaleString('en-AU');
  /* TPP -> seats: a uniform swing on the 2025 pendulum. Labor- and Coalition-held seats whose 2025 Labor TPP,
     moved by the swing, crosses 50% change hands; crossbench seats stay put. Coalition gains/losses go to
     its largest component when it is shown split (Liberal / National). */
  W.tppSeats = function(pg, i) {
    const d = pg.data, cs = d.candidates || [], PEN = (window.WS_AU || {}).pendulum2025; if (!PEN) return;
    const isCoa = p => ['coa', 'lib', 'lnp', 'nat', 'clp'].includes(p);
    const la = cs.findIndex(c => c.party === 'alp'), co = cs.findIndex(c => isCoa(c.party)); if (la < 0 || co < 0) return;
    const n = U.num(cs[i].tpp); if (n == null) return;
    const lab = i === la ? n : i === co ? 100 - n : null; if (lab == null) return;
    const swing = lab / 100 - 0.5523, maj = PEN.filter(r => r[2] !== 'X');
    const a = maj.filter(r => r[3] + swing >= 0.5).length, c = maj.length - a;
    const cOld = U.num(cs[co].seatsWon);
    cs[la].seatsWon = String(a); cs[co].seatsWon = String(c);
    if (cs[co].sub && cs[co].sub.length && cOld != null) { const big = cs[co].sub.reduce((m, x, k) => (U.num(x.seats) || 0) > (U.num(cs[co].sub[m].seats) || 0) ? k : m, 0); cs[co].sub[big].seats = Math.max(0, (U.num(cs[co].sub[big].seats) || 0) + c - cOld); }
    if (d.after) { if (a >= 76) d.after.party = cs[la].party; else if (c >= 76) d.after.party = cs[co].party; }
  };
  W.effPct = eff;
  W.rebalance = function(pg, path, before) {
    const K = KEYS[pg.type]; if (!K || pg.data.rebalance === false) return;
    const m = /^data\.candidates\.(\d+)\.(\w+)$/.exec(path); if (!m) return;
    if (m[2] === 'seatsWon') { if (W.autoOrder) W.autoOrder(pg); return; }
    const i = +m[1], key = m[2], [vk, pk, tk, tvk] = K, d = pg.data, cs = d.candidates || [], old = before.candidates || [];
    const dp = pg.type === 'byelection' ? 1 : 2;
    if (key === vk || key === pk) {
      const pOld = eff(before, old[i] || {}, vk, pk), pNew = key === pk ? U.num(cs[i][pk]) : eff(d, Object.assign({}, cs[i], {[pk]:''}), vk, pk);
      if (pOld == null || pNew == null || pNew < 0 || pNew > 100) return;
      if (key === vk && cs[i][pk] !== '' && cs[i][pk] != null && U.num(d.formalVotes)) cs[i][pk] = '';   // votes now drive this party's %
      if (key === pk && U.num(d.formalVotes) && U.num(cs[i][vk]) != null) { cs[i][vk] = fmtInt(pNew / 100 * U.num(d.formalVotes)); cs[i][pk] = ''; }
      const rest = 100 - pOld; if (rest <= 0) return;
      const f = (100 - pNew) / rest;
      cs.forEach((c, j) => {
        if (j === i || c.lock) return;
        const p = eff(before, old[j] || c, vk, pk); if (p == null) return;
        const np = p * f, tot = U.num(d.formalVotes);
        if (tot && U.num(c[vk]) != null && (c[pk] === '' || c[pk] == null)) c[vk] = fmtInt(np / 100 * tot);
        else { c[pk] = np.toFixed(dp); if (tot && U.num(c[vk]) != null) c[vk] = fmtInt(np / 100 * tot); }
      });
    }
    if (key === tk && pg.type === 'federal' && d.seatModel !== false && W.modelSeats) { const n = U.num(cs[i][tk]); if (n != null) { const la = cs.findIndex(c => c.party === 'alp'); if (W.modelSeats(pg, {tpp:i === la ? n : 100 - n})) return; } }
    if (key === tk && pg.type === 'federal' && d.tppSeats !== false && d.seatModel !== false && W.modelOK && W.modelOK(pg).ok) W.tppSeats(pg, i);
    if (key === tk) {   // two-party / two-candidate: the other finalist gets the rest
      const n = U.num(cs[i][tk]); if (n == null) return;
      const j = cs.findIndex((c, k) => k !== i && (pg.type === 'byelection' ? c.finalist : c[tk] !== '' && c[tk] != null));
      if (j < 0) return;
      cs[j][tk] = (100 - n).toFixed(dp);
      if (tvk !== tk) { const tot = (U.num((old[i] || {})[tvk]) || 0) + (U.num((old[j] || {})[tvk]) || 0); if (tot) { cs[i][tvk] = fmtInt(n / 100 * tot); cs[j][tvk] = fmtInt((100 - n) / 100 * tot); } }
    }
    if (pg.type === 'byelection' && key === tvk) {   // TCP votes edited: both TCP % follow
      const j = cs.findIndex((c, k) => k !== i && c.finalist); if (j < 0) return;
      const a = U.num(cs[i][tvk]), b = U.num(cs[j][tvk]); if (a == null || b == null || a + b <= 0) return;
      cs[i][tk] = (a / (a + b) * 100).toFixed(1); cs[j][tk] = (b / (a + b) * 100).toFixed(1);
    }
    if ((key === vk || key === pk) && W.modelSeats) W.modelSeats(pg);
  };
})();

/* ---- seats from the vote (sandbox model, seat-model.js) + auto ordering by seats won ---- */
(function(){
  const W = window.WS, U = W.util;
  const REV = {alp:'alp', coa:'coa', grn:'grn', on:'onp', ind:'ind', xen:'xen', kap:'kap', csa:'csa', ffp:'ffp', hmp:'hmp', ltp:'ltp', ajp:'ajp', asp:'asp', vns:'vns', aud:'dem', afp:'uapp'};
  const isInd = p => p === 'ind' || p === 'teal';
  const pctKeys = pg => pg.type === 'byelection' ? ['votes', 'pct'] : ['primaryVotes', 'primaryPct'];
  W.autoOrder = function(pg) {
    const d = pg.data; if (pg.type === 'byelection' || d.autoOrder === false || !d.candidates) return;
    const [vk, pk] = pctKeys(pg), pct = c => W.effPct(d, c, vk, pk) || 0;
    d.candidates.sort((a, b) => (isInd(a.party) - isInd(b.party)) || ((U.num(b.seatsWon) || 0) - (U.num(a.seatsWon) || 0)) || (pct(b) - pct(a)));
  };
  const lastSeatsOf = c => { const m = /^\s*(\d+)\s+seats?/.exec(U.text(c.lastElection)); return m ? +m[1] : (U.num(c.seatsBefore) || 0); };
  const lastPctOf = c => { const m = /(-?\d+(?:\.\d+)?)\s*%/.exec(U.text(c.lastElection)); return m ? +m[1] : null; };
  /* write a model result into the page */
  function apply(pg, opt = {}) {
    const SM = W.seatModel, d = pg.data, cs = d.candidates, [vk, pk] = pctKeys(pg);
    const parts = cs.map(c => ({party:c.party, pct:W.effPct(d, c, vk, pk)}));
    if (pg.type === 'federal') {
      let target = SM.targetFrom(parts);
      if (opt.tpp != null) {   // TPP set directly: move votes between Labor and the Coalition until the model gives that TPP
        const la = cs.findIndex(c => c.party === 'alp'), co = cs.findIndex(c => SM.KEYMAP[c.party] === 'coa');
        if (la >= 0 && co >= 0) {
          const at = k => { const p2 = parts.map((o, i) => ({party:o.party, pct:o.pct + (i === la ? k : i === co ? -k : 0)})); return SM.evaluate(SM.targetFrom(p2)).tpp; };
          let k0 = 0, f0 = at(0) - opt.tpp, k1 = -f0 * 1.1, f1 = at(k1) - opt.tpp;
          for (let it = 0; it < 3 && Math.abs(f1) > 0.02 && f1 !== f0; it++) { const k2 = k1 - f1 * (k1 - k0) / (f1 - f0); k0 = k1; f0 = f1; k1 = k2; f1 = at(k1) - opt.tpp; }
          const lp = (parts[la].pct || 0) + k1, cp = (parts[co].pct || 0) - k1;
          [[la, lp], [co, cp]].forEach(([i, v]) => { const c = cs[i]; if (U.num(d.formalVotes) && U.num(c[vk]) != null && (c[pk] === '' || c[pk] == null)) c[vk] = Math.round(v / 100 * U.num(d.formalVotes)).toLocaleString('en-AU'); else c[pk] = v.toFixed(2); });
          parts[la].pct = lp; parts[co].pct = cp; target = SM.targetFrom(parts);
        }
      }
      const res = SM.evaluate(target), groupOf = c => SM.KEYMAP[c.party];
      // share each group's seats among the columns in it (in proportion to what they held)
      const cols = cs.map((c, i) => ({i, g:groupOf(c)})).filter(o => o.g);
      const byG = {}; cols.forEach(o => (byG[o.g] = byG[o.g] || []).push(o.i));
      Object.entries(byG).forEach(([g, idx]) => {
        const n = res.seats[SM.groupKeys().indexOf(g)] || 0, old = idx.map(i => U.num(cs[i].seatsWon) || 0), ot = old.reduce((a, b) => a + b, 0);
        let left = n; idx.forEach((i, k) => { const v = k === idx.length - 1 ? left : Math.round(ot ? n * old[k] / ot : n / idx.length); cs[i].seatsWon = String(v); left -= v; });
      });
      // a party not shown that now wins seats gets its own column; model-added columns go when they win nothing
      SM.groupKeys().forEach((g, j) => {
        const n = res.seats[j]; if (byG[g] || !REV[g]) return;
        if (n > 0) { const pc = target[j] * 100, last = SM_last(j); cs.push(Object.assign(W.tplNew.candidate(), {name:'', party:REV[g], auto:true, seatsWon:String(n), seatsBefore:String(last), lastElection:`${last} seat${last === 1 ? '' : 's'}, ${(SM_prim(j) * 100).toFixed(2)}%`, primaryPct:pc.toFixed(2)})); }
      });
      for (let i = cs.length - 1; i >= 0; i--) if (cs[i].auto && !(U.num(cs[i].seatsWon) > 0)) cs.splice(i, 1);
      // Coalition split follows its total
      cs.forEach(c => { if (c.sub && c.sub.length) { const tot = c.sub.reduce((a, x) => a + (U.num(x.seats) || 0), 0), n = U.num(c.seatsWon) || 0; if (tot) { let left = n; c.sub.forEach((x, k) => { const v = k === c.sub.length - 1 ? left : Math.round(n * (U.num(x.seats) || 0) / tot); x.seats = v; left -= v; }); } } });
      (d.others || []).forEach(o => { const g = SM.KEYMAP[o.party]; if (g && !byG[g]) o.seats = res.seats[SM.groupKeys().indexOf(g)] || 0; });
      const la = cs.findIndex(c => c.party === 'alp'), co = cs.findIndex(c => SM.KEYMAP[c.party] === 'coa');
      if (la >= 0 && co >= 0 && (cs[la].tpp !== '' || cs[co].tpp !== '')) { cs[la].tpp = res.tpp.toFixed(2); cs[co].tpp = (100 - res.tpp).toFixed(2); }
      const w = cs.find(c => (U.num(c.seatsWon) || 0) >= 76); if (w && d.after) d.after.party = w.party;
    } else if (pg.type === 'state') {
      // same responsiveness as the federal model, scaled to the chamber: change from each party's last result
      const s = WS_AU.states[d.state] || {lower:{seats:93}}, size = U.num(d.lowerSeats) || s.lower.seats;
      const delta = cs.map(c => { const now = W.effPct(d, c, vk, pk), last = lastPctOf(c); return now != null && last != null ? now - last : 0; });
      const base = SM.targetFrom([]), shifted = base.slice();
      cs.forEach((c, i) => { const g = SM.groupKeys().indexOf(SM.KEYMAP[c.party]); if (g >= 0) shifted[g] = Math.max(0, shifted[g] + delta[i] / 100); });
      const sum = shifted.reduce((a, b) => a + b, 0), r1 = SM.evaluate(shifted.map(v => v / sum)), r0 = SM.evaluate(base);
      cs.forEach(c => { const g = SM.groupKeys().indexOf(SM.KEYMAP[c.party]); if (g < 0) return; const dn = (r1.seats[g] - r0.seats[g]) * size / 150; c.seatsWon = String(Math.max(0, Math.round(lastSeatsOf(c) + dn))); });
    }
    W.autoOrder(pg);
  }
  const SM_last = j => W.seatModel && W.seatModel.KEYMAP ? (window.SIM.DATA.last[j] || 0) : 0;
  const SM_prim = j => window.SIM.DATA.prim25[j] || 0;
  /* called from rebalance(): seats follow the vote (and TPP) when the model is on */
  /* the model is built on the 2025 House (150 divisions): only federal elections from 2025 on can use it */
  W.modelOK = function(pg) {
    if (pg.type !== 'federal') return {ok:false, why:'State elections: seats are not modelled (no state seat data)'};
    const d = pg.data, y = +((U.text(d.date) + ' ' + U.text(pg.title)).match(/\b(1[89]\d\d|20\d\d)\b/) || [0, 0])[1];
    if (y && y < 2025) return {ok:false, why:`Elections before 2025: seats are not modelled (the model uses the 2025 House)`};
    if (U.num(d.houseSeats) && U.num(d.houseSeats) !== 150) return {ok:false, why:'Seats are only modelled for a 150-seat House'};
    return {ok:true};
  };
  W.modelSeats = function(pg, opt) {
    if (!W.seatModel || pg.data.seatModel === false || !W.modelOK(pg).ok) return false;
    if (W.seatModel.ready()) { apply(pg, opt); return true; }
    W.seatModel.load().then(() => { if (W.state && W.state.page === pg) { apply(pg, opt); W.renderAll && W.renderAll(); } }).catch(e => console.warn('seat model', e));
    return true;
  };
})();
