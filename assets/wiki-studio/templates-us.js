/* Hidden Wikipedia Studio — United States pages.
   country   : Template:Infobox country, the same editor as Australia's (rows, sub-rows, headers, flags,
               map switcher), plus the US article's seal switcher and collapsible "other mottos".
   pmlist    : List of presidents — the PM list engine (templates-pm.js, variant "presidents").
   uspres    : Presidential election infobox (Template:Infobox election) with an editable Electoral
               College map (us-map.js). The map is the source of truth for electoral votes and states
               carried: changing a state, a district or a faithless elector updates the infobox. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc, H = WS.h;
const R = (t, d) => WS.registry.register('US', t, d);
const S_EDIT = () => document.body.classList.contains('ws-editing');
const wl = (txt, art) => H.wl(txt, art);
const TRI = u => `<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="${u ? 'Increase' : 'Decrease'}"><path d="${u ? 'M5.5 1 10.6 10H.4z' : 'M5.5 10 10.6 1H.4z'}" fill="${u ? '#58c848' : '#e8301f'}"/></svg>`;
const B = (on, x) => on ? `<b>${x}</b>` : x;
const fmtInt = v => { const n = U.num(v); return n == null ? U.safeHTML(v || '') : U.fmtInt(n); };

/* ---------------- country ---------------- */
const auCountry = WS.registry.get('AU', 'country');
R('country', {
  label:'Country Infobox', group:'Country Infoboxes', icon:'🌎',
  variants:{usa:{label:'United States of America'}}, defaultVariant:'usa',
  create(ctx) { return {title:'United States', lead:'', data:U.clone(ctx.data.countryIRL)}; },
  render:auCountry.render, wikitext:auCountry.wikitext
});

/* ---------------- list of presidents ---------------- */
const auList = WS.registry.get('AU', 'pmlist');
R('pmlist', {
  label:'List of Presidents', group:'President Lists', icon:'🏛',
  variants:{presidents:{label:'List of presidents of the United States'}}, defaultVariant:'presidents',
  create(ctx, o) {
    const lines = o.irl === false ? [WS.pmTools.newUSLine()] : U.clone(ctx.data.presLines);
    return {title:'List of presidents of the United States', lead:'', data:{lines, compact:false, showFlags:true, showIcons:true}};
  },
  render:auList.render, wikitext:auList.wikitext
});

/* ---------------- presidential election ---------------- */
WS.tplNew.uscand = () => ({id:'c' + U.uid(), name:'New candidate', link:'', pty:{party:'ind', color:''}, img:'', home:'', homeLink:'', mate:'', mateLink:'', votes:'', pct:''});
const PTY = c => (c && c.pty) || {};
const toPty = c => { if (c && !c.pty) { c.pty = {party:c.party || 'ind', color:c.color || ''}; delete c.party; delete c.color; } return c; };
/* the map module reads candidate.party: give it a view with the party resolved */
const mapView = d => Object.assign({}, d, {candidates:(d.candidates || []).map(c => Object.assign({}, c, {party:PTY(c).party, color:PTY(c).color}))});

function freshData(ctx, irl) {
  if (irl === false) {
    const states = {};
    Object.entries(ctx.data.states).forEach(([k, s]) => { states[k] = {ev:s.ev, w:''}; if (k === 'ME') Object.assign(states[k], {split:true, dist:[{w:''}, {w:''}]}); if (k === 'NE') Object.assign(states[k], {split:true, dist:[{w:''}, {w:''}, {w:''}]}); });
    return {usVersion:1, prev:'', next:'', date:'', polls:'', turnout:'', turnoutSwing:'',
      candidates:[Object.assign(WS.tplNew.uscand(), {id:'c1', name:'Republican nominee', pty:{party:'rep', color:''}}), Object.assign(WS.tplNew.uscand(), {id:'c2', name:'Democratic nominee', pty:{party:'dem', color:''}})],
      map:{visible:true, states, faithless:{}}, before:{name:'', link:'', pty:{party:'rep'}}, after:{name:'', pty:{party:''}}};
  }
  const d = U.clone(ctx.data.e2024);
  d.candidates.forEach(toPty);
  ['before', 'after'].forEach(k => { if (d[k]) d[k].pty = {party:d[k].party || ''}; delete d[k].party; });
  return d;
}

const linkOr = (path, v, art, ph) => art && !S_EDIT() ? wl(U.safeHTML(v), art) : H.e(path, v, {ph});

function capAuto(ctx, d, T) {
  const cs = (d.candidates || []).filter(c => T.ev[c.id] > 0).sort((a, b) => T.ev[b.id] - T.ev[a.id]);
  const last = s => U.text(s || '').trim().split(/\s+/).pop();
  const parts = cs.map((c, i) => { const p = ctx.party(PTY(c).party) || {}; const col = c.mapColorName || p.colorName || 'shaded'; const who = last(c.name) + (c.mate ? '/' + last(c.mate) : ''); return i ? `${col} denotes those won by ${who}` : `${col[0].toUpperCase() + col.slice(1)} denotes states won by ${who}`; });
  let s = 'Presidential election results map. ' + (parts.length ? parts.join(' and ') + '. ' : '') + 'Numbers indicate electoral votes cast by each state and the District of Columbia.';
  const other = Object.entries(T.other); if (other.length) s += ' ' + other.map(([n, v]) => `${v} faithless elector${v > 1 ? 's' : ''} voted for ${n}.`).join(' ');
  return s;
}

function presRender(page, ctx) {
  const d = page.data;
  (d.candidates || []).forEach(toPty);
  d.map = d.map || {visible:true, states:{}, faithless:{}};
  const T = WS.usMap.tally(mapView(d));
  const cs = d.candidates || [];
  const order = cs.map((c, i) => i);
  if (d.autoOrder !== false) order.sort((a, b) => (T.ev[cs[b].id] - T.ev[cs[a].id]) || a - b);
  const top = order[0], won = i => i === top && T.ev[cs[i].id] > 0;
  const nominee = i => `${i}`;
  const grp = (g, gi) => {
    const cols = g.concat(new Array(2 - g.length).fill(-1));
    const Rw = (lab, fn) => `<tr><th>${lab}</th>${cols.map(i => i < 0 ? '<td></td>' : `<td>${fn(cs[i], `data.candidates.${i}`, i)}</td>`).join('')}</tr>`;
    return (gi ? '<tr><td colspan="3"><hr></td></tr>' : '')
      + `<tr><td style="width:27%"></td>${cols.map(() => '<td style="width:36.5%"></td>').join('')}</tr>`
      + `<tr><td></td>${cols.map(i => i < 0 ? '<td></td>' : `<td class="wpic" style="border-bottom:6px solid ${esc(ctx.pcol(PTY(cs[i]).party, PTY(cs[i]).color))}"${H.L('data.candidates', i, 'x')}><div class="portrait">${H.img(`data.candidates.${i}.img`, cs[i].img, {q:cs[i].name, alt:cs[i].name})}</div>${H.menu('uscand', `data.candidates.${i}`)}</td>`).join('')}</tr>`
      + Rw('Nominee', (c, cp, i) => `<span data-pol="${cp}">${B(won(i), linkOr(cp + '.name', c.name, c.link, 'Name'))}</span>`)
      + Rw('Party', (c, cp) => { const p = PTY(c), P = ctx.party(p.party) || {}; return `<span data-party="${cp}.pty">${wl(esc(ctx.pname(p.party)), P.article || ctx.pname(p.party))}</span>`; })
      + Rw('Home&nbsp;state', (c, cp) => linkOr(cp + '.home', c.home, c.homeLink || (c.home ? U.text(c.home).replace(/ /g, '_') : ''), 'Home state'))
      + Rw('Running&nbsp;mate', (c, cp, i) => B(won(i), linkOr(cp + '.mate', c.mate, c.mateLink || (c.mate ? U.text(c.mate).replace(/ /g, '_') : ''), 'Running mate')))
      + Rw('Electoral&nbsp;vote', (c, cp, i) => B(won(i), H.auto(cp + '.evOv', String(T.ev[c.id] || 0), c.evOv)))
      + Rw('States&nbsp;carried', (c, cp, i) => B(won(i), H.auto(cp + '.carriedOv', carriedText(c, T), c.carriedOv, c.carriedOv ? U.safeHTML(c.carriedOv) : carriedHTML(c, T))))
      + Rw('Popular&nbsp;vote', (c, cp, i) => B(won(i), H.e(cp + '.votes', c.votes, {fmt:'int', html:fmtInt(c.votes), ph:'–'})))
      + Rw('Percentage', (c, cp, i) => B(won(i), pctCell(d, c, cp)));
  };
  const gs = []; for (let k = 0; k < order.length; k += 2) gs.push(order.slice(k, k + 2));
  let h = `<div class="ws-qf"><div class="seatbox"><table class="wpib wpib-us" data-export="infobox"><caption>${H.e('title', page.title)}</caption><tbody>`;
  h += `<tr><td colspan="2" class="wsub wflagrow"><img class="wflagtop" src="assets/img/us/flag.png" alt="" width="23" height="12"><hr></td></tr>`;
  h += `<tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${H.e('data.prev', d.prev, {ph:'prev'})}</div><div><b>${H.e('data.date', d.date, {ph:'date'})}</b></div><div>${H.e('data.next', d.next || '', {ph:'next'})}&nbsp;→</div></div></td></tr>`;
  h += `<tr><th colspan="2" class="whdr"><hr>${H.auto('data.membersOv', `${T.total} members of the Electoral College`, d.membersOv, d.membersOv ? U.safeHTML(d.membersOv) : `${T.total} members of the ${wl('Electoral College', 'United_States_Electoral_College')}`)}<br>${H.auto('data.neededOv', `${T.needed} electoral votes needed to win`, d.neededOv)}</th></tr>`;
  if (d.polls || S_EDIT()) h += `<tr><td colspan="2" class="wfull">${H.e('data.polls', d.polls || '', {ph:'Opinion polls link'})}</td></tr>`;
  h += `<tr><th class="wlab">Turnout</th><td class="wdat">${H.e('data.turnout', d.turnout, {fmt:'pct', html:d.turnout ? esc(String(d.turnout).replace(/%$/, '')) + '%' : '', ph:'–'})}${d.turnoutSwing ? ` (${TRI(U.num(d.turnoutSwing) >= 0)} ${H.e('data.turnoutSwing', d.turnoutSwing, {fmt:'int', html:Math.abs(U.num(d.turnoutSwing)).toFixed(1)})} ${wl('pp', 'Percentage_point')})` : `<span class="ws-edit-only"> ${H.e('data.turnoutSwing', '', {ph:'± pp'})}</span>`}</td></tr>`;
  h += `<tr class="ws-edit-only"><th class="wlab"><i style="font-weight:normal">Total votes</i></th><td class="wdat">${H.e('data.totalVotes', d.totalVotes || '', {fmt:'int', ph:'all votes cast, for auto %'})}</td></tr>`;
  h += `<tr><td colspan="2" class="wfull"><table class="wpp"><tbody>${gs.map(grp).join('')}</tbody></table></td></tr>`;
  h += `<tr class="ws-edit-only"><td colspan="2" class="wfull">${H.add('data.candidates', 'uscand', 'Candidate')}<details class="ws-opts"><summary>⚙ Infobox options</summary><label><input type="checkbox" data-set-bool="data.autoOrder"${d.autoOrder !== false ? ' checked' : ''}> Order candidates by electoral votes</label></details></td></tr>`;
  if (d.map.visible !== false) {
    const paint = WS.usMap.paint || '';
    h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><div class="usmap-tools"><label>Tap a state: <select data-usmap-paint><option value=""${paint ? '' : ' selected'}>Open its menu</option>${cs.map(c => `<option value="${esc(c.id)}"${paint === c.id ? ' selected' : ''}>Give to ${esc(WS.usMap.surname(c))}</option>`).join('')}<option value="-"${paint === '-' ? ' selected' : ''}>Mark undecided</option></select></label> <button type="button" class="ws-mini" data-usmap-reset>Reset to 2024</button> <button type="button" class="ws-mini" data-toggle="data.map.visible">Hide map</button></div></td></tr>`;
    h += `<tr><td colspan="2" class="wfull usmap-cell"><hr><div class="usmap-wrap">${WS.usMap.svg(ctx, mapView(d))}</div><div class="usmap-cap">${H.auto('data.mapCapOv', capAuto(ctx, d, T), d.mapCapOv)}</div></td></tr>`;
  } else h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-toggle="data.map.visible">+ Show Electoral College map</button></td></tr>`;
  const b = d.before || {}, a = d.after || {}, w = top != null && cs[top] && T.ev[cs[top].id] >= T.needed ? cs[top] : null;
  const pl = (p) => { const P = ctx.party(p) || {}; return p ? wl(esc(ctx.pname(p)), P.article || ctx.pname(p)) : ''; };
  const aName = a.name || (w ? w.name : ''), aLink = a.name ? a.link : (w ? w.link : ''), aParty = (a.pty || {}).party || (w ? PTY(w).party : '');
  h += `<tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>President before election</b><br><p><span data-pol="data.before">${linkOr('data.before.name', b.name, b.link, 'Name')}</span><br><span data-party="data.before.pty">${pl((b.pty || {}).party) || '<span class="ws-edit-only">party</span>'}</span></p></td><td class="wpmr"><b>Elected President</b> <br><p><span data-pol="data.after">${aLink && !S_EDIT() ? wl(U.safeHTML(aName), aLink) : H.e('data.after.name', a.name || '', {ph:aName || 'Name', html:a.name ? undefined : (aName ? U.safeHTML(aName) : undefined)})}</span><br><span data-party="data.after.pty">${pl(aParty) || '<span class="ws-edit-only">party</span>'}</span></p></td></tr></tbody></table></td></tr>`;
  return h + '</tbody></table></div></div>';
}
function carriedParts(c, T) { return {n:T.carried[c.id] || 0, x:(T.extras[c.id] || [])}; }
function carriedText(c, T) { const p = carriedParts(c, T); return [String(p.n), ...p.x].join(' + '); }
const EXTRA_ART = x => x === 'DC' ? 'Washington,_D.C.' : `${({ME:'Maine', NE:'Nebraska'})[x.slice(0, 2)] || x.slice(0, 2)}'s_${({1:'1st', 2:'2nd', 3:'3rd'})[+x.slice(3)] || (+x.slice(3)) + 'th'}_congressional_district`;
function carriedHTML(c, T) { const p = carriedParts(c, T); return [String(p.n), ...p.x.map(x => wl(x, EXTRA_ART(x)))].join(' + '); }
function pctCell(d, c, cp) {
  const tot = U.num(d.totalVotes), v = U.num(c.votes);
  const auto = tot && v != null ? (v / tot * 100).toFixed(1) : '';
  const shown = c.pct || auto;
  return H.e(cp + '.pct', c.pct || '', {fmt:'pct', html:shown ? esc(String(shown).replace(/%$/, '')) + '%' : '', ph:auto ? auto + '%' : '–'});
}
function presWikitext(page, ctx) {
  const d = page.data, T = WS.usMap.tally(mapView(d)), WT = WS.wtx;
  const p = [['election_name', WT.v(page.title)], ['country', 'United States'], ['type', 'presidential'], ['previous_election', WT.v(d.prev)], ['next_election', WT.v(d.next)], ['election_date', WT.v(d.date)], ['votes_for_election', `${T.total} members of the [[United States Electoral College|Electoral College]]`], ['needed_votes', `${T.needed} electoral`], ['turnout', d.turnout ? WT.v(d.turnout) + '%' : '']];
  (d.candidates || []).forEach((c, i) => { const n = i + 1; p.push([`image${n}`, WT.img(c.img)], [`nominee${n}`, `[[${WT.v(c.name)}]]`], [`party${n}`, WT.v(ctx.pname(PTY(c).party))], [`home_state${n}`, WT.v(c.home)], [`running_mate${n}`, `[[${WT.v(c.mate)}]]`], [`electoral_vote${n}`, WT.v(c.evOv || T.ev[c.id] || 0)], [`states_carried${n}`, WT.v(c.carriedOv || carriedText(c, T))], [`popular_vote${n}`, WT.v(c.votes)], [`percentage${n}`, c.pct ? WT.v(c.pct) + '%' : '']); });
  p.push(['map_image', 'ElectoralCollege2024.svg'], ['map_caption', WT.v(d.mapCapOv || capAuto(ctx, d, T))], ['title', 'President'], ['before_election', WT.v((d.before || {}).name)], ['before_party', WT.v(ctx.pname(((d.before || {}).pty || {}).party))]);
  return WT.tpl('Infobox election', p);
}
R('uspres', {
  label:'Presidential Election', group:'Presidential Elections', icon:'🗳',
  variants:{standard:{label:'Presidential election (Electoral College map)'}}, defaultVariant:'standard',
  create(ctx, o) {
    const irl = o.irl !== false, d = freshData(ctx, irl);
    return {title:irl ? '2024 United States presidential election' : '2028 United States presidential election', lead:'', data:d};
  },
  render:presRender, wikitext:presWikitext
});

/* ---------------- map editing (Edit mode) ---------------- */
const ui = () => WS.ui;
function stateMenu(k, anchor) {
  const u = ui(), pg = u.page(), d = pg.data, s = (d.map.states || {})[k]; if (!s) return;
  const nm = (WS_US.states[k] || {}).name || k, cs = d.candidates || [], base = `data.map.states.${k}`;
  const acts = cs.map(c => [`${s.w === c.id ? '● ' : ''}Won by ${U.text(c.name)}`, () => u.commit(p => { const x = U.get(p, base); x.w = c.id; if (x.split && x.dist) x.dist.forEach(dd => { dd.w = c.id; }); })]);
  acts.push([`${!s.w ? '● ' : ''}Undecided`, () => u.commit(p => { const x = U.get(p, base); x.w = ''; if (x.split && x.dist) x.dist.forEach(dd => { dd.w = ''; }); })]);
  acts.push([`Electoral votes (${U.num(s.ev) || 0})…`, async () => { const v = await u.promptBox('Electoral votes', `Electoral votes for ${nm}`, String(s.ev)); if (v == null) return; const n = Math.max(0, Math.round(U.num(v) || 0)); u.commit(p => { const x = U.get(p, base); x.ev = n; if (x.split && x.dist && x.dist.length > n) x.dist.length = Math.max(0, n); }); }]);
  if (s.split && s.dist) {
    s.dist.forEach((x, i) => { const who = cs.find(c => c.id === x.w); acts.push([`${WS.usMap.distLabel(k, i)}: ${who ? U.text(who.name) : 'Undecided'} — change…`, () => distMenu(k, i, anchor)]); });
    acts.push(['Remove district split (winner takes all)', () => u.commit(p => { const x = U.get(p, base); delete x.split; delete x.dist; })]);
  } else acts.push(['Split by congressional district…', async () => { const v = await u.promptBox('District split', `Number of congressional districts in ${nm} (its other 2 electors go to the statewide winner)`, String(Math.max(1, (U.num(s.ev) || 3) - 2))); if (v == null) return; const n = Math.max(1, Math.min((U.num(s.ev) || 3) - 2, Math.round(U.num(v) || 1))); u.commit(p => { const x = U.get(p, base); x.split = true; x.dist = Array.from({length:n}, () => ({w:x.w})); }); }]);
  const f = s.faithless;
  acts.push([f && U.num(f.n) > 0 ? `Faithless electors (${f.n})…` : 'Faithless electors…', () => faithless(k, anchor)]);
  if (f && U.num(f.n) > 0) acts.push(['Clear faithless electors', () => u.commit(p => { delete U.get(p, base).faithless; })]);
  u.menuSheet(nm, acts, anchor);
}
function distMenu(k, i, anchor) {
  const u = ui(), d = u.page().data, cs = d.candidates || [], path = `data.map.states.${k}.dist.${i}.w`;
  u.menuSheet(WS.usMap.distLabel(k, i), [...cs.map(c => [`Won by ${U.text(c.name)}`, () => u.setPath(path, c.id)]), ['Undecided', () => u.setPath(path, '')]], anchor);
}
async function faithless(k, anchor) {
  const u = ui(), d = u.page().data, s = d.map.states[k], cs = d.candidates || [], nm = (WS_US.states[k] || {}).name || k;
  const cur = s.faithless || {};
  const v = await u.promptBox('Faithless electors', `How many of ${nm}'s electors did not vote for the statewide winner?`, String(cur.n || 1)); if (v == null) return;
  const n = Math.max(0, Math.min(U.num(s.ev) || 0, Math.round(U.num(v) || 0)));
  if (!n) return u.commit(p => { delete p.data.map.states[k].faithless; });
  const set = (to, toName) => u.commit(p => { p.data.map.states[k].faithless = {n, to, toName}; });
  u.menuSheet('Their votes went to', [...cs.filter(c => c.id !== s.w).map(c => [U.text(c.name), () => set(c.id, '')]), ['Someone else…', async () => { const t = await u.promptBox('Faithless electors', 'Who received their votes?', cur.toName || ''); if (t) set('', t); }]], anchor);
}
document.addEventListener('click', e => {
  if (!document.body.classList.contains('ws-editing') || !WS.ui) return;
  const r = e.target.closest('.wpib-us [data-usmap-reset]');
  if (r) { e.preventDefault(); const u = ui(); u.commit(p => { p.data.map.states = U.clone(WS_US.e2024.map.states); }); u.toast('Map reset to the 2024 result — Undo to restore'); return; }
  const dd = e.target.closest('.usmap [data-usdist]');
  if (dd) { e.preventDefault(); const [k, i] = dd.dataset.usdist.split('|'); return distMenu(k, +i, dd); }
  const st = e.target.closest('.usmap [data-usst]'); if (!st) return;
  e.preventDefault();
  const k = st.dataset.usst, paint = WS.usMap.paint || '';
  if (paint) { const u = ui(), w = paint === '-' ? '' : paint; return u.commit(p => { const x = p.data.map.states[k]; if (!x) return; x.w = w; if (x.split && x.dist) x.dist.forEach(z => { z.w = w; }); }); }
  stateMenu(k, st);
});
document.addEventListener('change', e => { const s = e.target.closest('[data-usmap-paint]'); if (s) WS.usMap.paint = s.value; });

/* candidate menu */
WS.usCandMenu = (path, anchor) => {
  const u = ui(), pg = u.page(), {arr, idx} = (p => { const k = p.lastIndexOf('.'); return {arr:p.slice(0, k), idx:+p.slice(k + 1)}; })(path);
  const a = U.get(pg, arr) || [], c = a[idx];
  const acts = [['Party & colour…', () => u.partyPicker(path + '.pty', anchor)], ['Map colour…', () => u.partyPicker(path, anchor, {headerOnly:true, key:'mapColor'})]];
  if (c.mapColor) acts.push(['↺ Party map colour', () => u.setPath(path + '.mapColor', undefined)]);
  if (c.evOv) acts.push(['↺ Electoral votes from the map', () => u.setPath(path + '.evOv', '')]);
  if (c.carriedOv) acts.push(['↺ States carried from the map', () => u.setPath(path + '.carriedOv', '')]);
  acts.push(['← Move left', () => u.moveItem(arr, idx, idx - 1), idx === 0], ['→ Move right', () => u.moveItem(arr, idx, idx + 1), idx >= a.length - 1]);
  acts.push(['🗑 Remove candidate', () => { const id = c.id; u.commit(p => { const L = U.get(p, arr); L.splice(idx, 1); Object.values(p.data.map.states || {}).forEach(s => { if (s.w === id) s.w = ''; (s.dist || []).forEach(z => { if (z.w === id) z.w = ''; }); if (s.faithless && s.faithless.to === id) delete s.faithless; }); }); }, a.length < 2, true]);
  u.menuSheet(U.text(c.name) || 'Candidate', acts, anchor);
};
})();
