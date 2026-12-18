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
let FORCE_READ = false;
const S_EDIT = () => !FORCE_READ && document.body.classList.contains('ws-editing');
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
const PTY = c => c?.pty || c || {};
// Resolve the ticket colour once for charts, portrait borders and slider accents.
WS.usPartyColor = (ctx,d,c) => {
  if (!c) return '#72777d';
  const p = PTY(c);
  const period = d.historic && WS_US.periodColours(curYear(d),c);
  return ctx.pcol(p.party,period?.color || p.color);
};
/* the party's logo after its name (Wikipedia-style small round icon) */
const pico = (ctx, k, col) => { const u = k && ctx.picon ? ctx.picon(k) : ''; if (!u) return ''; const P = ctx.party(k) || {}; col = col || (P.tintIcon ? ctx.pcol(k) : ''); return col && H.tintImg ? H.tintImg('usico', esc(u), P.iconColor || P.color, col) : ` <img class="usico" src="${esc(u)}" alt="">`; };
const toPty = c => { if (c && !c.pty) { c.pty = {party:c.party || 'ind', color:c.color || ''}; delete c.party; delete c.color; } return c; };
/* the map module reads candidate.party: give it a view with the party resolved */
const mapView = d => Object.assign({}, d, {candidates:(d.candidates || []).map(c => Object.assign({}, c, {party:PTY(c).party, color:PTY(c).color}, d.historic && WS_US.periodColours(curYear(d),c)))});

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

const homeState = name => { const n = U.text(name || '').trim().toLowerCase().replace(/^washington,? d\.?c\.?$/, 'district of columbia'); return n ? Object.values(WS.statesFor ? WS.statesFor() : {}).find(s => s.name.toLowerCase() === n) : null; };
const sflag = name => { const s = homeState(name); return s && s.flag ? `<img class="pmflag usflag" src="${esc(s.flag)}" alt="" loading="lazy"> ` : ''; };

/* Previous role / running mate details: seeded from us-roles.js (by election label and candidate order), overridable */
const ordinal = n => { n = +n; const s = ['th', 'st', 'nd', 'rd'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };
const nameKey = s => { const w = U.text(String(s || '').replace(/&nbsp;/g, ' ')).replace(/[^A-Za-z ]/g, ' ').toLowerCase().split(/\s+/).filter(x => x && !/^(jr|sr|ii|iii|i)$/.test(x)); return w.length ? w[0] + ' ' + w[w.length - 1] : ''; };
let PRESIDX = null, VPIDX = null;
function presIndex() {
  if (PRESIDX) return PRESIDX; PRESIDX = new Map(); VPIDX = new Map(); let nv = 0;
  ((window.WS_US && WS_US.presLines) || []).forEach(l => {
    const k = nameKey(l.pm && l.pm.name), y = parseInt((String(l.start).match(/\d{4}/) || [])[0], 10);
    if (k && !PRESIDX.has(k)) PRESIDX.set(k, {no:parseInt(l.pm.no, 10), y});
    const vk = l.dep && nameKey(l.dep.name);
    if (vk && !VPIDX.has(vk)) { const el = parseInt((String(l.election || '').match(/\d{4}/) || [])[0], 10), vy = vk === 'gerald ford' ? 1973 : vk === 'nelson rockefeller' ? 1974 : el ? el + 1 : y; VPIDX.set(vk, {no:++nv, y:vy}); }   // a vice president's own start year (not the president's)
  });
  return PRESIDX;
}
const prevOffice = (name, year) => { presIndex(); const k = nameKey(name), y = parseInt(year, 10), p = PRESIDX.get(k), v = VPIDX.get(k); if (p && p.y < y) return ordinal(p.no) + ' President'; if (v && v.y <= y) return ordinal(v.no) + ' Vice President'; return ''; };
const futurePerson = (year, name) => year === '2028' && WS_US.future?.person(U.text(name || ''));
function roleSeed(d, c, field) {
  const person = futurePerson(curYear(d), field === 'role' ? c.name : c.mate);
  if (person) return field === 'mateHome' ? person.home : person.role;
  const row = (((window.WS_US && WS_US.roles) || {})[curYear(d)] || [])[(parseInt(String(c.id).replace(/^c/, ''), 10) || 0) - 1];
  const v = row && row[field === 'role' ? 0 : field === 'mateRole' ? 1 : 2];
  // the stored line belongs to the real nominee in that slot: a different person typed or swapped in gets their own
  const real = (((window.WS_US && WS_US.elections) || {})[curYear(d)] || {}).cands, ri = (parseInt(String(c.id).replace(/^c/, ''), 10) || 0) - 1, rr = real && real[ri];
  const same = !rr || nameKey(field === 'role' ? c.name : c.mate) === nameKey(rr[field === 'role' ? 0 : 2]);
  if (v && same) return v;
  if (field === 'role') return prevOffice(c.name, curYear(d));
  if (field === 'mateRole') return prevOffice(c.mate, curYear(d));
  return '';
}
const inList = name => { presIndex(); const k = nameKey(name); return !!k && (PRESIDX.has(k) || VPIDX.has(k)); };
const listLink = name => false && name && inList(name) && !S_EDIT() ? ` <a class="usx us-xl" data-uslist="${esc(U.text(name))}" title="Show in the list of presidents">↗</a>` : '';
const dispNote = (path, v) => v || S_EDIT() ? ` <small>(${H.e(path, v || '', {ph:'+n disputed'})})</small>` : '';
function roleLine(d,c,cp,field) {
  const mate = field === 'mateRole', name = U.text((mate ? c.mate : c.name) || '').trim();
  const auto = roleSeed(d,c,field), ov = c[field], hidden = ov === ' ';
  const editable = S_EDIT() && name;
  if (!editable && (hidden || !(ov || auto))) return '';
  const swap = editable ? ` data-pol="${cp}#${field}" data-swap-label="Swap position for ${esc(name)}"` : '';
  return `<div class="us-role"${swap}>${H.auto(cp+'.'+field,auto,ov,hidden ? '' : undefined)}</div>`;
}
const linkOr = (path, v, art, ph) => art && !S_EDIT() ? wl(U.safeHTML(v), art) : H.e(path, v, {ph});

const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
const numWord = n => NUMW[n] || String(n);
/* Faithless electors: pledged totals vs. cast totals, with the party of the defecting electors */
function faithlessInfo(ctx, d, T) {
  const S = (d.map || {}).states || {}, cs = d.candidates || [], byId = Object.fromEntries(cs.map(c => [c.id, c]));
  const moved = {}, parties = {}; let n = 0;
  Object.values(S).forEach(s => { const f = s.faithless, m = f && U.num(f.n) || 0; if (!(m > 0) || !s.w || !byId[s.w]) return;
    n += m; moved[s.w] = (moved[s.w] || 0) + m; if (f.to && byId[f.to]) moved[f.to] = (moved[f.to] || 0) - m;
    const pn = ctx.pname(PTY(byId[s.w]).party); parties[pn] = (parties[pn] || 0) + m; });
  if (!n) return null;
  return {n, night:Object.fromEntries(cs.map(c => [c.id, (T.ev[c.id] || 0) + (moved[c.id] || 0)])), parties};
}
/* how accurate the ideological lean is: independent benchmarks, held-out third parties and the calibration of the ± */
WS.usLeanAccuracy = async () => {
  const u = ui(), b = u.modal('Ideological lean accuracy', '<p class="ws-note">Working it out…</p>');
  if (!WS_US.leanData) { WS_US.ensureLeanData(); for (let i = 0; i < 50 && !WS_US.leanData; i++) await new Promise(r => setTimeout(r, 100)); }
  let BM; try { BM = await (await fetch('assets/wiki-studio/lean-benchmarks.json', {cache:'no-cache'})).json(); } catch (e) { b.innerHTML = '<p class="ws-note">The benchmark file could not be loaded.</p>'; return; }
  await new Promise(r => setTimeout(r, 20));
  const num = v => parseFloat(String(v || '').replace(/[^0-9.\-]/g, '')) || 0;
  const rank = a => { const s2 = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let j = 0; j < s2.length;) { let e = j; while (e + 1 < s2.length && s2[e + 1][0] === s2[j][0]) e++; for (let q = j; q <= e; q++) r[s2[q][1]] = (j + e) / 2; j = e + 1; } return r; };
  const pear = (a, c) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = c.reduce((x, y) => x + y, 0) / n; let cv = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { cv += (a[i] - ma) * (c[i] - mb); va += (a[i] - ma) ** 2; vb += (c[i] - mb) ** 2; } return cv / Math.sqrt(va * vb); };
  const L0 = y => { const d = WS_US.buildElection(y); return {d, L:WS_US.lean(d), D:WS_US.leanDetail(d)}; };
  // Berry et al., and the calibration of the ± on the years never used to fit it
  let ins = 0, nn = 0; const berry = Object.entries(BM.berry).map(([y, B]) => { const {L, D} = L0(y), ks = Object.keys(B).filter(k => L[k] != null), xs = ks.map(k => B[k]), ys = ks.map(k => L[k]), r = pear(ys, xs);
    if (+y % 8 !== 0) { const mx = xs.reduce((a, c) => a + c, 0) / xs.length, my = ys.reduce((a, c) => a + c, 0) / ys.length, bb = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0); ks.forEach((k, i) => { nn++; if (Math.abs(ys[i] - (my + bb * (xs[i] - mx))) <= D[k].u) ins++; }); }
    return [y, r, +y % 8 === 0]; });
  const gal = ['2016', '2020'].map(y => { const {L} = L0(y), ks = Object.keys(BM.gallupNum).filter(k => L[k] != null); return [y, pear(ks.map(k => L[k]), ks.map(k => -BM.gallupNum[k]))]; });
  const HO = [['1844', /Birney/, 1, 'Liberty (anti-slavery)'], ['1852', /Hale/, 1, 'Free Soil'], ['1856', /Fillmore/, -1, 'Know-Nothing'], ['1860', /Breckinridge/, -1, 'Southern Democrat'], ['1880', /Weaver/, 1, 'Greenback'], ['1888', /Streeter/, 1, 'Union Labor'], ['1892', /Weaver/, 1, 'Populist'], ['1912', /Debs/, 1, 'Socialist'], ['1924', /Follette/, 1, 'La Follette Progressive'], ['1948', /Henry/, 1, 'Henry Wallace Progressive'], ['1948', /Thurmond/, -1, 'Dixiecrat'], ['1968', /Wallace/, -1, 'George Wallace'], ['2000', /Nader/, 1, 'Nader (Green)'], ['2000', /Buchanan/, -1, 'Buchanan (Reform)'], ['2016', /Stein/, 1, 'Stein (Green)']];
  const ho = HO.map(([y, re, dir, nm]) => { const d = WS_US.buildElection(y), c = d.candidates.find(x => re.test(x.name)), t = !c && WS_US.thirdsFor(d).find(x => re.test(x.n || '')); if (!c && !t) return [y, nm, null, dir];
    const id = c ? c.id : t.id, v = k => c ? num((d.map.states[k].votes || {})[c.id]) : (t.v[k] || 0); d.ideo = {[id]:0}; const L = WS_US.lean(d), ks = Object.keys(L).filter(k => k.length === 2 && num(d.map.states[k].total));
    return [y, nm, pear(rank(ks.map(k => L[k])), rank(ks.map(k => v(k) / num(d.map.states[k].total)))) * dir, dir]; });
  const cov = nn ? ins / nn * 100 : 0, f2 = x => x == null ? '–' : x.toFixed(2), bar = (v, max) => `<span class="ula-bar"><i style="width:${Math.max(0, Math.min(1, v / max)) * 100}%"></i></span>`;
  const W2 = 560, H2 = 150, bw = W2 / berry.length;
  const chart = `<svg class="ula-chart" viewBox="0 0 ${W2} ${H2 + 20}" role="img" aria-label="Correlation with Berry et al. by election"><line x1="0" x2="${W2}" y1="${H2 * (1 - .8)}" y2="${H2 * (1 - .8)}" class="ula-ref"/><text x="${W2 - 2}" y="${H2 * (1 - .8) - 3}" text-anchor="end" class="ula-t">r = 0.8</text>${berry.map(([y, r, tune], i) => `<rect x="${i * bw + 3}" y="${H2 * (1 - Math.max(0, r))}" width="${bw - 6}" height="${H2 * Math.max(0, r)}" class="${tune ? 'ula-tune' : 'ula-test'}"><title>${y}: r = ${r.toFixed(2)}${tune ? ' (used for tuning)' : ' (held back)'}</title></rect><text x="${i * bw + bw / 2}" y="${H2 + 14}" text-anchor="middle" class="ula-t">${String(y).slice(2)}</text>`).join('')}</svg>`;
  b.innerHTML = `<div class="ula">
    <p class="ws-note">How well the lean agrees with measures it never sees. Grey bars are elections used to tune it; blue bars were held back and are the honest test.</p>
    <h3>Berry et al. citizen ideology, 1960–2012</h3>${chart}
    <p>Held-back years: <b>r = ${(berry.filter(x => !x[2]).reduce((a, x) => a + x[1], 0) / berry.filter(x => !x[2]).length).toFixed(2)}</b> · tuning years: r = ${(berry.filter(x => x[2]).reduce((a, x) => a + x[1], 0) / berry.filter(x => x[2]).length).toFixed(2)}</p>
    <h3>Gallup state ideology (2018 survey)</h3><p>${gal.map(([y, r]) => `${y}: <b>r = ${r.toFixed(2)}</b>`).join(' · ')}</p>
    <h3>Is the ± honest?</h3><p>On held-back years, <b>${cov.toFixed(0)}%</b> of states sat within their ± of the independent measure; the target is 68%. ${bar(cov, 100)}</p>
    <h3>Third parties left out of the calculation</h3><p class="ws-note">Each party's own votes are removed from the lean, then we check whether it still did best in the states the lean says suit it (rank correlation; 1 = perfectly).</p>
    <table class="wikitable ula-ho"><tr><th>Election</th><th>Party</th><th>Side</th><th>Agreement</th></tr>${ho.map(([y, nm, r, dir]) => `<tr><td>${y}</td><td>${esc(nm)}</td><td>${dir > 0 ? 'Left' : 'Right'}</td><td>${f2(r)} ${r != null ? bar(r, 1) : ''}</td></tr>`).join('')}</table>
    <p class="ws-note">Weakest: the agrarian parties of the 1880s–90s, when Democrats and Populists ran joint tickets in many states and the silver states swung sharply, so the parties' votes say little about ideology there. Full method on the Credits &amp; data sources page.</p></div>`;
};
/* a state's ideological lean across every election, and the readings behind this year's figure */
WS.usLeanHistory = k => {
  const u = ui(), d = u.page().data, H = WS_US.leanHistory(k, d.leanAdj !== false), nm = (WS_US.states[k] || {}).name || k, y0 = (String(d.title || '').match(/\d{4}/) || [''])[0];
  if (d.simulation) {
    const x = WS_US.leanDetail(d)?.[k];
    if (x) H.push(['2028', WS_US.lean(d)[k], x.u, x.E, x.S]);
  }
  if (!H.length) return u.toast('No ideological lean for ' + nm);
  const W = 640, Ht = 240, pl = 46, pr = 12, pt = 14, pb = 28, ys = H.map(h => parseInt(h[0], 10)), x0 = Math.min(...ys), x1 = Math.max(...ys);
  const lim = Math.max(15, ...H.map(h => Math.abs(h[1]) + h[2])), X = y => pl + (y - x0) / Math.max(1, x1 - x0) * (W - pl - pr), Y = v => pt + (1 - (v + lim) / (2 * lim)) * (Ht - pt - pb);
  const band = H.map(h => `${X(parseInt(h[0], 10)).toFixed(1)},${Y(h[1] + h[2]).toFixed(1)}`).concat(H.slice().reverse().map(h => `${X(parseInt(h[0], 10)).toFixed(1)},${Y(h[1] - h[2]).toFixed(1)}`)).join(' ');
  const line = (i, cls) => `<polyline class="${cls}" points="${H.map(h => `${X(parseInt(h[0], 10)).toFixed(1)},${Y(h[i]).toFixed(1)}`).join(' ')}"/>`;
  const ticks = []; for (let t = Math.ceil(x0 / 20) * 20; t <= x1; t += 20) ticks.push(`<line x1="${X(t)}" x2="${X(t)}" y1="${pt}" y2="${Ht - pb}" class="ulh-grid"/><text x="${X(t)}" y="${Ht - 8}" text-anchor="middle">${t}</text>`);
  const yt = [-lim, -lim / 2, 0, lim / 2, lim].map(v => `<text x="${pl - 6}" y="${Y(v) + 4}" text-anchor="end">${v === 0 ? 'Even' : WS_US.leanLabel(v).replace(/\.\d$/, '')}</text>`).join('');
  const cur = H.find(h => h[0].slice(0, 4) === y0);
  const chart = `<svg class="ulh" viewBox="0 0 ${W} ${Ht}" role="img" aria-label="${esc(nm)}: ideological lean in every election"><rect x="${pl}" y="${pt}" width="${W - pl - pr}" height="${(Ht - pt - pb) / 2}" class="ulh-l"/><rect x="${pl}" y="${pt + (Ht - pt - pb) / 2}" width="${W - pl - pr}" height="${(Ht - pt - pb) / 2}" class="ulh-r"/>${ticks.join('')}<line x1="${pl}" x2="${W - pr}" y1="${Y(0)}" y2="${Y(0)}" class="ulh-zero"/><polygon points="${band}" class="ulh-band"/>${line(3, 'ulh-e')}${line(4, 'ulh-s')}${line(1, 'ulh-v')}${cur ? `<circle cx="${X(parseInt(cur[0], 10))}" cy="${Y(cur[1])}" r="4.5" class="ulh-cur"/>` : ''}${yt}<text x="${pl + 4}" y="${pt + 12}" class="ulh-tag">Left</text><text x="${pl + 4}" y="${Ht - pb - 5}" class="ulh-tag">Right</text></svg>`;
  // this year's readings: each source's figure and how much it counts, plus the neighbouring elections
  const SRC = {p:'Presidential vote', c:'Congressional delegation (Voteview)', d:'Senate and House vote', m:'Opinion polls (Caughey & Warshaw)', a:'Survey ideology (American Ideology Project)', g:'State legislature (Shor & McCarty)'};
  const B = WS_US.leanBreakdown(d, k), D = (WS_US.leanDetail(d) || {})[k], L = (WS_US.lean(d) || {})[k], pre = WS_US.leanData?._pre?.[d.simulation ? '2024' : d.year]?.[k], w = WS_US.axisWeights(d);
  const precs = B.map(b => 1 / (b.sd * b.sd)), pp = pre ? 1 / (w[0] * w[0] * pre[5] + w[1] * w[1] * pre[7]) : 0, tot = precs.reduce((a, b) => a + b, 0) + pp;
  const rows = B.map((b, i) => `<tr><td>${esc(SRC[b.t] || b.t)}</td><td>${esc(WS_US.leanLabel(b.v))}</td><td>${Math.round(precs[i] / tot * 100)}%</td></tr>`).join('')
    + (pre ? `<tr><td>Neighbouring elections <span class="ws-note">(the trend before and after)</span></td><td>${esc(WS_US.leanLabel(w[0] * pre[4] + w[1] * pre[6]))}</td><td>${Math.round(pp / tot * 100)}%</td></tr>` : '');
  const body = `<div class="ulh-wrap"><p class="ws-note">Points left or right of the nation in every election. The shaded band is the model's ±; the thin lines are the economic (dashed) and social (dotted) axes.</p>${chart}
    ${L != null && D ? `<h3>${esc(y0)}: ${esc(WS_US.leanLabel(L))} <span class="ws-note">± ${D.u.toFixed(1)} · economic ${esc(WS_US.leanLabel(D.E))}, social ${esc(WS_US.leanLabel(D.S))}</span></h3>` : ''}
    ${d.simulation ? `<p class="ws-note">2024 baseline evidence below. Estimated 2026 House adjustment to combined lean ${(D?.midterm || 0).toFixed(2)} pp (+ left, − right).</p>` : ''}
    ${B.length ? `<table class="wikitable ulh-t"><tr><th>Evidence</th><th>Reading</th><th>Counts for</th></tr>${rows}</table><p class="ws-note">Each source counts in proportion to how reliable it has proved in this era; landslides lean more on neighbouring elections. See Credits &amp; data sources for the method.</p>` : ''}</div>`;
  u.modal(nm + ' — ideological lean', body);
};
/* the map's ideological-lean view (chosen in the map tools; not saved with the page) */
const MAPV = [['', 'Results'], ['v', 'Ideological lean'], ['E', 'Economic lean'], ['S', 'Social lean'], ['dv', 'Change in lean']];
if (WS.usMap && WS.usMap.leanView == null) { try { WS.usMap.leanView = localStorage.getItem('ws-usmap-view') || ''; } catch (e) { WS.usMap.leanView = ''; } }
const mapViewPicker = () => `<div class="usmap-view ws-noexport"><label>Map shows <select data-usmap-view aria-label="What the map shows">${MAPV.map(([v, t]) => `<option value="${v}"${(WS.usMap.leanView || '') === v ? ' selected' : ''}>${t}</option>`).join('')}</select></label></div>`;
function leanView(ctx, d) {
  const m = WS.usMap.leanView; if (!m || !WS_US.lean) return null; const L = WS_US.lean(d), D = WS_US.leanDetail(d); if (!L || !D) return null;
  const y = (String(d.title || '').match(/\d{4}/) || [''])[0], Ls = WS_US.electionLabels || [], pl = d.simulation ? '2024' : Ls[Ls.indexOf(String(d.year || y)) - 1];
  let prev = null; if (m === 'dv') { if (!pl) return null; const P = WS_US.leanData._pre && WS_US.leanData._pre[pl]; if (!P) return null; const w = WS_US.axisWeights({year:pl}); prev = {}; Object.keys(P).forEach(k => { prev[k] = w[0] * P[k][0] + w[1] * P[k][1]; }); }
  const val = {}; Object.keys(L).forEach(k => { if (k.length !== 2) return; val[k] = m === 'v' ? L[k] : m === 'E' ? D[k].E : m === 'S' ? D[k].S : prev[k] != null ? L[k] - prev[k] : null; });
  const vs = Object.values(val).filter(v => v != null).map(Math.abs).sort((a, b) => a - b), max = Math.max(m === 'dv' ? 3 : 8, vs[Math.floor(vs.length * .9)] || 20);
  const cs = d.candidates || [], mv = (mapView(d).candidates || []), flat = c => mv.find(x => x.id === c.id) || c, sc = c => WS_US.ideoScalar(d, WS_US.candIdeo(d, c)), by = cs.slice().sort((a, b) => sc(a) - sc(b));
  // full-strength party colours, so the darkest states read clearly
  const strong = c => { const P = ctx.party((c.pty && c.pty.party) || c.party) || {}, h = (c.pty && c.pty.color) || P.color; return /^#[0-9a-f]{6}$/i.test(h || '') ? h : WS.usMap.candColor(ctx, flat(c)); };
  const left = by.length ? strong(by[0]) : '#3366cc', right = by.length > 1 ? strong(by[by.length - 1]) : '#cc3333';
  const nm = {v:'Ideological lean', E:'Economic lean', S:'Social lean', dv:'Change in lean'}[m];
  const caption = m === 'dv' ? `Change in ideological lean, ${pl} to ${y}: how far each state moved left or right compared with the nation. Darker moved further.`
    : `${nm} of the states${y ? ', ' + y : ''}: how far left or right of the nation each state stood, by the ideology of the candidates, parties and representatives it backed. Darker is further from the centre.`;
  return {val, max, left, right, title:m === 'dv' ? `Shift since ${pl}` : nm, caption, labels:m === 'dv' ? ['Moved left', 'Moved right'] : ['Left', 'Right']};
}
function capAuto(ctx, d, T, mode = 0) {
  if (WS_US.ensureLeanData && !WS_US.leanData) WS_US.ensureLeanData();   // mode 0 plain text, 1 HTML with coloured names, 2 wikitext
  const cs = (d.candidates || []).filter(c => T.ev[c.id] > 0).sort((a, b) => T.ev[b.id] - T.ev[a.id]);
  const last = s => U.text(s || '').trim().split(/\s+/).pop();
  const mv = mapView(d), pal = WS.usMap.palette(ctx, mv.candidates);
  const seen = new Set(), uniq = n => { let x = n; if (seen.has(x)) x = /^dark /.test(n) ? 'very ' + n : /^light /.test(n) ? 'very ' + n : 'dark ' + n; if (seen.has(x)) x = 'light ' + n.replace(/^(very )?(dark|light) /, ''); seen.add(x); return x; };
  const paint = (txt, hex) => mode === 1 ? `<span style="color:${esc(hex)}">${esc(txt)}</span>` : mode === 2 ? `<span style="color:${hex};">${txt}</span>` : txt;
  const plain = s => mode === 1 ? esc(s) : s;
  const parts = cs.map((c, i) => { const p = ctx.party(PTY(c).party) || {}, mc = mv.candidates.find(x => x.id === c.id), hex = pal[c.id]; const col = uniq(!d.historic && c.mapColorName || (mc && (!d.historic || p.mapColor === hex) && hex === WS.usMap.candColor(ctx, mc) && !(PTY(c).color && String(PTY(c).color).toLowerCase() !== String(p.color || '').toLowerCase()) && p.colorName) || WS.usMap.colorName(hex)); const who = last(c.name) + (c.mate && !c.mateVarious ? '/' + last(c.mate) : ''); return i ? `${paint(col, hex)} ${plain('denotes those won by ' + who)}` : `${paint(col[0].toUpperCase() + col.slice(1), hex)} ${plain('denotes states won by ' + who)}`; });
  let s = plain('Presidential election results map. ') + (parts.length ? parts.join(plain(' and ')) + plain('. ') : '') + plain('Numbers indicate electoral votes cast by each state and the District of Columbia.');
  if (d.marginShade) s += plain(' Lighter shades indicate closer results.');
  if (d.flipArrows && swingArrows(d).size) {
    const years = YEARS(), prev = years[years.indexOf(curYear(d))-1];
    s += plain(' Arrows point towards the party gaining ground since '+prev+'. Longer arrows show larger shifts in the vote margin.');
  }
  if (d.note) s += plain(' ' + d.note);
  const fi = faithlessInfo(ctx, d, T);
  if (fi) {
    const top = cs.slice(0, 2), y = parseInt(curYear(d), 10);
    const brk = Object.entries(fi.parties).sort((a, b) => b[1] - a[1]).map(([p, v]) => `${numWord(v)} ${p}`).join(' and ');
    s += plain(` ${y >= 1948 ? 'On election night' : 'As pledged'}, ${top.map((c, i) => `${last(c.name)} ${i ? '' : 'won '}${fi.night[c.id]}${i ? '' : ' electors'}`.replace(/^(\S+) (\d+)$/, '$1 $2')).join(' and ')}. However, because of ${numWord(fi.n)} faithless elector${fi.n > 1 ? 's' : ''} (${brk}), ${top.map((c, i) => `${last(c.name)} received ${T.ev[c.id]}${i ? '' : ' votes'}`).join(' and ')}.`);
  }
  const other = Object.entries(T.other); if (other.length && !fi) s += plain(' ' + other.map(([n, v]) => `${v} faithless elector${v > 1 ? 's' : ''} voted for ${n}.`).join(' '));
  return s;
}

const rolesWiki = (seed, ov) => { const r = U.text(ov != null && ov !== '' ? ov : seed || '').trim(); return r ? `<small><i>${r}</i></small><br />` : ''; };
function mateExtra(ctx, d, c) {
  let s = '';
  if (d.showMateParty !== false) { const p = c.matePty || PTY(c); s += `<br /><small>${WT.v(ctx.pname(p.party))}</small>`; }
  if (d.showMateHome !== false) { const mh = c.mateHome != null && c.mateHome !== '' ? c.mateHome : roleSeed(d, c, 'mateHome'); if (mh) s += `<br /><small>${WT.v(mh)}</small>`; }
  return s;
}

/* ---- contingent elections (House for president, Senate for vice president) ---- */
const WT = {v: s => WS.wtx.v(s)};
const clone = o => JSON.parse(JSON.stringify(o));
function contSeed(d) { return (window.WS_US && WS_US.contingent && WS_US.contingent[curYear(d)]) || null; }
function contOf(d) { if (d.contingent === undefined) { const s = contSeed(d); if (s) d.contingent = clone(s); } return d.contingent || null; }
const pct1 = (v, t) => { const a = U.num(v), b = U.num(t); return a != null && b ? (Math.round(a / b * 10000) / 100).toFixed(2).replace(/0$/, '').replace(/\.0$/, '') + '%' : ''; };
function contHTML(ctx, d) {
  const c = contOf(d), edit = S_EDIT(); if (!c) return '';
  const base = 'data.contingent';
  const yr = parseInt(curYear(d), 10) + (parseInt(curYear(d), 10) % 4 === 0 ? 1 : 1);
  const bal = (b, bi) => { const bp = `${base}.ballots.${bi}`; return `<table class="us-cbal"><caption>${H.e(bp + '.label', b.label, {ph:'Ballot'})} <span class="us-cdate">${H.e(bp + '.date', b.date, {ph:'Date'})}</span>${edit ? ` <button type="button" class="ws-mini" data-uscont="rmballot" data-b="${bi}">✕ ballot</button>` : ''}</caption><tbody>`
    + (b.rows || []).map((r, ri) => { const rp = `${bp}.rows.${ri}`, P = r.pty && r.pty.party; return `<tr class="${r.win ? 'us-cwin' : ''}"><td class="us-cn">${r.win ? '✓ ' : ''}${P ? `<span data-party="${rp}.pty" class="us-cp">${pico(ctx, P).trim()}</span> ` : edit && !r.other ? `<span data-party="${rp}.pty" class="us-cp ws-edit-only">⚑</span> ` : ''}${B(r.win, H.e(rp + '.name', r.name, {ph:'Candidate'}))}</td><td class="us-cv">${B(r.win, H.e(rp + '.votes', r.votes, {ph:'0'}))}</td><td class="us-cpc">${pct1(r.votes, b.total)}${edit ? ` <button type="button" class="ws-mini" data-uscont="rmrow" data-b="${bi}" data-r="${ri}">✕</button>` : ''}</td></tr>`; }).join('')
    + `<tr class="us-ctot"><td>Total votes</td><td class="us-cv">${H.e(bp + '.total', b.total, {ph:'0'})}</td><td></td></tr><tr class="us-ctot"><td>Votes necessary</td><td class="us-cv">${H.e(bp + '.needed', b.needed, {ph:'0'})}</td><td></td></tr>`
    + (edit ? `<tr class="ws-edit-only"><td colspan="3"><button type="button" class="ws-mini" data-uscont="addrow" data-b="${bi}">＋ candidate</button> <label>Winner <select data-uscont-win="${bi}"><option value="">–</option>${(b.rows || []).map((r, ri) => `<option value="${ri}"${r.win ? ' selected' : ''}>${esc(U.text(r.name))}</option>`).join('')}</select></label></td></tr>` : '')
    + '</tbody></table>'; };
  return `<tr class="us-cont"><td colspan="2" class="wfull"><hr><b>Contingent election</b> <span class="us-csub">${H.e(base + '.office', c.office, {ph:'President'})} · ${H.e(base + '.chamber', c.chamber, {ph:'Chamber'})} voting by ${H.e(base + '.unit', c.unit, {ph:'state delegations'})}</span>`
    + (c.ballots || []).map(bal).join('')
    + (c.note || edit ? `<p class="us-cnote">${H.e(base + '.note', c.note || '', {ph:'Note'})}</p>` : '')
    + (edit ? `<p><button type="button" class="ws-mini" data-uscont="addballot">＋ ballot</button> <button type="button" class="ws-mini" data-uscont="rm">🗑 Remove contingent election</button></p>` : '')
    + '</td></tr>';
}
function contWiki(d) {
  const c = contOf(d); if (!c) return '';
  let s = `\n\n==Contingent election==\n${WT.v(c.note || '')}\n`;
  (c.ballots || []).forEach(b => { s += `\n{| class="wikitable"\n|+ ${WT.v(b.label)}${b.date ? ' (' + WT.v(b.date) + ')' : ''}\n! Candidate !! Votes !! %\n` + (b.rows || []).map(r => `|-\n| ${r.win ? "'''" + WT.v(r.name) + "'''" : WT.v(r.name)} || ${WT.v(r.votes)} || ${pct1(r.votes, b.total)}`).join('\n') + `\n|-\n| Total votes || ${WT.v(b.total)} ||\n|-\n| Votes necessary || ${WT.v(b.needed)} ||\n|}\n`; });
  return s;
}
document.addEventListener('click', e => {
  const x = e.target.closest('[data-uscont]'); if (!x || !WS.ui) return; e.preventDefault();
  const u = ui(), a = x.dataset.uscont, b = +x.dataset.b, r = +x.dataset.r, P = 'data.contingent';
  u.commit(p => {
    const dd = p.data;
    if (a === 'add') { const T = WS.usMap.tally(mapView(dd)), top = (dd.candidates || []).slice().sort((m, n) => (T.ev[n.id] || 0) - (T.ev[m.id] || 0)).slice(0, 3);
      dd.contingent = {office:'President', chamber:'House of Representatives', unit:'state delegations', note:'', ballots:[{label:'First ballot', date:'', total:'', needed:'', rows:top.map(c => ({name:c.name, pty:{party:PTY(c).party, color:''}, votes:''}))}]}; }
    else if (a === 'rm') dd.contingent = null;
    else if (a === 'addballot') { const L = dd.contingent.ballots, last = L[L.length - 1] || {rows:[]}; L.push({label:'Next ballot', date:'', total:last.total || '', needed:last.needed || '', rows:(last.rows || []).map(q => Object.assign({}, clone(q), {votes:'', win:false}))}); }
    else if (a === 'rmballot') dd.contingent.ballots.splice(b, 1);
    else if (a === 'addrow') dd.contingent.ballots[b].rows.push({name:'Candidate', pty:{party:'ind', color:''}, votes:''});
    else if (a === 'rmrow') dd.contingent.ballots[b].rows.splice(r, 1);
  });
});
document.addEventListener('change', e => {
  const s = e.target.closest('[data-uscont-win]'); if (!s || !WS.ui) return;
  const bi = +s.dataset.uscontWin, ri = s.value === '' ? -1 : +s.value;
  ui().commit(p => { const c = p.data.contingent, rows = c.ballots[bi].rows; rows.forEach((q, k) => { q.win = k === ri; });
    if (ri >= 0 && c.office === 'President') { const nm = U.text(rows[ri].name), cand = (p.data.candidates || []).find(z => U.text(z.name) === nm); if (cand) p.data.winner = cand.id; } if (ri >= 0) c.winner = U.text(rows[ri].name); });
});
function simulationControls(d) {
  if (!d.simulation || FORCE_READ) return '';
  return `<div class="ws-edit-only us-future"><button class="ws-mini" data-model>Simulate 2028</button>
    <button class="ws-mini" data-library>Saved scenarios (${d.saved2028?.length || 0})</button></div>`;
}
function replaceDraw(p, draw) {
  const {archive, grid, saved2028} = p.data;
  for (const key of ['historic','marginShade','flipArrows','evBar','popBar','resultsBars','showMateHome','showMateParty','showAlliance','autoOrder'])
    if (!(key in draw) && key in p.data) draw[key] = p.data[key];
  p.data = Object.assign(draw, {archive, grid, saved2028});
}
function modelPanel() {
  const u = ui(), d = u.page().data, F = WS_US.future, sim = d.simulation;
  const o = U.clone(d.ticketSettings || sim.options || F.defaults);
  if (!o.version) {
    // Retain player adjustments from the earlier sliders, converting the old scale to GDP.
    if (o.approval === 45) o.approval = F.defaults.approval;
    o.economy = o.economy === 0 ? F.defaults.economy : +(2 + .75 * o.economy / .35).toFixed(1);
    if (o.volatility === 100) o.volatility = 0;
    if (!o.locks.turnout) o.turnout = F.defaults.turnout;
    if (o.others === 2) o.others = F.defaults.others;
    o.version = F.defaults.version;
  }
  if (o.version === 2) {
    if (o.turnout === 64.3 && !o.locks.turnout) o.turnout = F.defaults.turnout;
    o.version = F.defaults.version;
  }
  const check = b => b ? ' checked' : '';
  const lock = k => `<label class="uf-lock"><input type="checkbox" data-lock="${k}"${check(o.locks[k])}> Lock</label>`;
  const ctx = WS.ctx(u.profile());
  const ticketColour = party => WS.usPartyColor(ctx,d,d.candidates.find(c=>PTY(c).party===party) || {party,id:''});
  const tintSwing = input => {
    input.style.accentColor = +input.value === 0 ? '#72777d' : ticketColour(+input.value>0?'dem':'rep');
  };
  const tickets = F.fields.map((field,i) => {
    const c = d.candidates.find(c => c.id === 'c'+(i+1));
    return `<fieldset style="--ticket-colour:${esc(ticketColour(i?'dem':'rep'))}"><legend>${i ? 'Democratic' : 'Republican'} ticket</legend>` +
      ['nom','mate'].map((role,j) => {
        const key = role+i, idx = field.findIndex(([name]) => name === (j ? c?.mate : c?.name));
        o[key] = idx >= 0 ? idx : o[key] ?? j;
        return `<div class="uf-row"><label>${j ? 'Running mate' : 'Nominee'}<select class="ws-in" data-pick="${key}">
          ${field.map(([name,state],n) => `<option value="${n}"${n === o[key] ? ' selected' : ''}>${esc(name)} (${state})</option>`).join('')}</select></label>${lock(key)}</div>`;
      }).join('') + `<details><summary>Candidate strengths</summary><div data-ratings="${i}"></div></details></fieldset>`;
  }).join('');
  const range = (k,label,min,max,step=1) => `<label class="uf-range">${label} <output>${o[k]}</output>
    <input type="range" min="${min}" max="${max}" step="${step}" value="${o[k]}" data-param="${k}"></label>`;
  const b = u.modal('Simulate 2028', `<div class="uf-panel">
    <p>Choose tickets or leave them unlocked for a random draw. Selecting a person locks that choice.</p>
    <div class="uf-tickets">${tickets}</div>
    <label><input type="checkbox" data-effects${check(o.effects)}> Apply candidate strengths</label>
    <details open><summary>Election conditions</summary>
    <p>Conditions stay fixed between draws. Negative swings favour Republicans, positive swings favour Democrats.</p>
    <button class="ws-btn" data-baseline>Restore baseline</button>
    <button class="ws-btn" data-randomise>Randomise conditions</button>
    ${range('environment','National swing (pp)',-12,12,.5)}
    ${range('economy','Real GDP growth (annualised %)',-10,10,.1)}
    ${range('approval','Presidential approval (%)',20,80,.1)}
    ${range('turnout','Turnout (%)',40,90,.1)}
    ${range('others','Third parties (%)',0,30,.1)}
    ${range('volatility','Random variation (%)',0,200,10)}
    <p>Baseline from <a href="https://www.realclearpolling.com/polls/approval/donald-trump/approval-rating" target="_blank" rel="noopener">RealClearPolling</a> (37.9% approval, Nov 16–Dec 14, 2026) and
    <a href="https://www.bea.gov/data/gdp/gross-domestic-product" target="_blank" rel="noopener">BEA</a> (4.3% growth, Q3 2026 second estimate). The <a href="https://en.wikipedia.org/wiki/2026_United_States_House_of_Representatives_elections" target="_blank" rel="noopener">2026 midterms</a> supply turnout (48.8% of eligible voters) and the share of House votes outside the two major parties (1.9%, including independents and write-ins). Additional swing and variation start at zero.</p>
    </details><details><summary>State trends and assumptions</summary>
    ${range('midterm','2026 House vote weight (%)',0,100,5)}
    ${range('rural','More rural states (pp)',-8,8,.5)}
    ${range('suburban','Mixed and suburban states (pp)',-8,8,.5)}
    ${range('city','Highly urban states (pp)',-8,8,.5)}
    <p>Population estimate ${sim.population.toLocaleString('en-US')} from 2010–20 growth. State shifts use 2020–24 results, the national 2026 House vote and regional variation. Urban shares approximate the three groups. Higher approval and growth help the incumbent party.</p>
    <p>2028 lean starts from 2024. The House weight also adjusts economic lean by up to 1.5 points and social lean by up to 0.9, using local results relative to district partisanship and the national swing. Both are estimates. Set the weight to zero to remove this effect.</p>
    <p>Ratings are fictional. Home states and regions get a bonus. Running mates have 30% of a nominee’s effect. Zero variation removes random vote shifts.</p></details>
    <p>Recalculate keeps these tickets, turnout and the same random draw. New draw randomises unlocked choices. Both replace election edits. Undo restores them.</p>
    <div class="uf-actions"><button class="ws-btn" data-only>Keep votes, update tickets</button>
    <button class="ws-btn" data-calc>Recalculate</button><button class="ws-btn ws-primary" data-roll>New draw</button></div></div>`);
  function refresh(i) {
    const field = F.fields[i], a = o['nom'+i], m = 'mate'+i;
    while (field[a][1] === field[o[m]][1]) o[m] = (o[m]+1)%field.length;
    const select = b.querySelector('[data-pick="'+m+'"]');
    [...select.options].forEach((opt,j) => opt.disabled = field[j][1] === field[a][1]);
    select.value = o[m];
    b.querySelector('[data-ratings="'+i+'"]').innerHTML = [a,o[m]].map(j =>
      `<b>${esc(field[j][0])}</b>` + ['Ideology (R −10 to D +10)','Popularity','Campaigning','Regional appeal','Urban appeal'].map((label,k) =>
        `<label class="uf-range">${label} <output>${o.ratings[i][j][k]}</output><input type="range" min="${k ? -5 : -10}" max="${k ? 5 : 10}" value="${o.ratings[i][j][k]}" data-rating="${i}-${j}-${k}"></label>`).join('')).join('');
  }
  refresh(0); refresh(1);
  tintSwing(b.querySelector('[data-param="environment"]'));
  b.oninput = e => {
    const t = e.target, {param, rating} = t.dataset;
    if (!param && !rating) return;
    if (param === 'environment') tintSwing(t);
    t.parentNode.querySelector('output').textContent = t.value;
    if (rating) { const [i,j,k] = rating.split('-'); o.ratings[i][j][k] = +t.value; }
    else o[param] = +t.value;

  };
  b.onchange = e => {
    const t = e.target, key = t.dataset.pick;
    if (!key) return;
    o[key] = +t.value;
    b.querySelector('[data-lock="'+key+'"]').checked = true;
    refresh(+key.slice(-1));
  };
  b.onclick = e => {
    const button = e.target.closest('button'); if (!button) return;
    if (button.matches('[data-baseline],[data-randomise]')) {
      const random = button.hasAttribute('data-randomise');
      for (const k of ['environment','economy','approval','turnout','others','volatility']) {
        const input = b.querySelector('[data-param="'+k+'"]');
        const v = random ? +input.min + Math.random() * (input.max - input.min) : F.defaults[k];
        input.value = Math.round(v / input.step) * input.step;
        input.dispatchEvent(new Event('input',{bubbles:true}));
      }
      return;
    }
    b.querySelectorAll('[data-lock]').forEach(t => o.locks[t.dataset.lock] = t.checked);
    o.effects = b.querySelector('[data-effects]').checked;
    u.closeLayer();
    u.commit(p => {
      if (button.hasAttribute('data-only')) {
        F.fields.forEach((field,i) => {
          const c = p.data.candidates.find(c => c.id === 'c'+(i+1));
          if (!c) return;
          for (const k of ['role','mateRole','mateHome','mateVarious','matePty']) delete c[k];
          Object.assign(c, F.nominate(i,o['nom'+i],o['mate'+i]));
        });
        p.data.ticketSettings = o;
        return;
      }
      const same = button.hasAttribute('data-calc');
      const draw = F.generate(same ? sim.seed : undefined, same ? {...o,locks:{nom0:true,nom1:true,mate0:true,mate1:true,turnout:true}} : o);
      // A new draw changes people and votes. Keep local colours with their party.
      for (const c of draw.candidates) {
        const old = p.data.candidates.find(x=>PTY(x).party === c.pty.party);
        if (PTY(old).color) c.pty.color = PTY(old).color;
      }
      draw.ticketSettings = {...draw.simulation.options, locks:o.locks};
      replaceDraw(p,draw);
    });
  };
}
function scenarioLibrary() {
  const u = ui(), d = u.page().data, list = d.saved2028 || [];
  const result = x => {
    const T = WS.usMap.tally(mapView(x));
    return x.candidates.map(c => `<div>${esc(U.text(c.name))} · <b>${T.ev[c.id] || 0} EV</b> · ${esc(c.pct || '0')}%</div>`).join('');
  };
  const b = u.modal('2028 scenarios', `<div class="uf-panel"><b>Current election</b>${result(d)}
    <button class="ws-btn ws-primary" data-save>Save a copy</button>
    ${list.map(({name,data},i) => `<fieldset data-index="${i}"><legend>${esc(name)}</legend>${result(data)}
      ${['Load','Duplicate','Rename','Delete'].map(x => `<button class="ws-btn" data-task="${x}">${x}</button>`).join('')}</fieldset>`).join('')}
    <p>Loading replaces your current edits. Saved copies stay in this profile. Undo restores the previous election.</p></div>`);
  b.onclick = async e => {
    const button = e.target.closest('button'); if (!button) return;
    const task = button.dataset.task, index = +button.closest('fieldset')?.dataset.index, item = list[index];
    let name;
    if (task === 'Delete') {
      if (!await u.confirmBox('Delete scenario', 'Delete this saved copy?', 'Delete')) return scenarioLibrary();
    } else if (task !== 'Load') {
      name = (await u.promptBox('Scenario name','Name this election',item ? item.name + (task === 'Duplicate' ? ' copy' : '') : 'Scenario ' + (list.length+1)))?.trim();
      if (!name) return scenarioLibrary();
    }
    u.closeLayer();
    u.commit(p => {
      const saved = p.data.saved2028 ||= [];
      if (task === 'Load') return replaceDraw(p,U.clone(item.data));
      if (task === 'Rename') saved[index].name = name;
      else if (task === 'Delete') saved.splice(index,1);
      else {
        const {archive,grid,saved2028,...snapshot} = item?.data || p.data;
        saved.push({name,data:U.clone(snapshot)});
      }
    });
    if (task !== 'Load') scenarioLibrary();
  };
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-model]')) modelPanel();
  if (e.target.closest('[data-library]')) scenarioLibrary();
});
const hasAlliance = c => c.alliance || c.allianceParties?.length;
function allianceCell(ctx,c,cp) {
  const keys = c.allianceParties || [];
  const title = c.alliance || S_EDIT() ? H.e(cp + '.alliance',c.alliance || '',{ph:keys.length ? 'Alliance name' : '–'}) : '';
  const parties = keys.map(k => {
    const party = ctx.party(k);
    if (!party) return esc(k);
    const name = ctx.pname(k);
    return wl(esc(name),party.article || name) + pico(ctx,k);
  });
  const edit = S_EDIT() ? `<button type="button" class="ws-mini ws-edit-only" data-alliance="${cp}">${keys.length ? 'Edit parties' : '+ Add parties'}</button>` : '';
  return [title,...parties,edit].filter(Boolean).join('<br>');
}
document.addEventListener('click', e => {
  const button = e.target.closest('[data-alliance]');
  if (!button || !S_EDIT()) return;
  const u = ui(), path = button.dataset.alliance, c = U.get(u.page(),path);
  const parties = WS.parties.all(u.profile()), keys = new Set(c.allianceParties || []);
  const b = u.picker('Alliance parties', `<div class="us-alliance">
    <p class="ws-note">Choose parties for ${esc(U.text(c.name || 'this candidate'))}. They appear in selection order.</p>
    <div data-chosen></div>
    <input class="ws-in" type="search" placeholder="Search parties" aria-label="Search parties" data-filter>
    <div data-choices></div>
    <div class="ws-row"><button class="ws-mini" data-clear>Clear all</button>
    <button class="ws-btn ws-primary" data-apply>Apply</button></div></div>`);
  const filter = b.querySelector('[data-filter]'), list = b.querySelector('[data-choices]');
  function chosen() {
    b.querySelector('[data-chosen]').innerHTML = [...keys].map(k =>
      `<button type="button" class="ws-mini" data-remove-party="${esc(k)}" aria-label="Remove ${esc(parties[k]?.name || k)}">${esc(parties[k]?.name || k)} ×</button>`).join('');
  }
  function draw() {
    const q = filter.value.trim().toLowerCase();
    list.innerHTML = Object.entries(parties).filter(([k,p]) =>
      [k,p.name,p.full,p.short].join(' ').toLowerCase().includes(q)).map(([k,p]) =>
      `<label><input type="checkbox" value="${esc(k)}"${keys.has(k) ? ' checked' : ''}>
      <span class="sw" style="background:${esc(WS.parties.color(u.profile(),k))}"></span>${esc(p.name || k)}</label>`).join('') || '<p>No matching parties</p>';
    chosen();
  }
  draw();
  filter.oninput = draw;
  list.onchange = ({target}) => { if (target.checked) keys.add(target.value); else keys.delete(target.value); chosen(); };
  b.querySelector('[data-chosen]').onclick = e => { const t = e.target.closest('[data-remove-party]'); if (t) { keys.delete(t.dataset.removeParty); draw(); } };
  b.querySelector('[data-clear]').onclick = () => { keys.clear(); draw(); };
  b.querySelector('[data-apply]').onclick = () => {
    u.closeLayer();
    u.commit(p => { const t = U.get(p,path); if (keys.size) t.allianceParties = [...keys]; else delete t.allianceParties; });
  };
});
// Use a read-only view so switching palettes never overwrites custom parties.
function periodContext(ctx,d) {
  if (!d.historic) return ctx;
  const custom = Object.entries(ctx.profile.customParties || {}).filter(([k]) => !WS_US.parties[k]);
  return WS.ctx({...ctx.profile,customParties:Object.fromEntries(custom)});
}
function voteBars(ctx,d,T) {
  const cs = d.candidates || [], total = U.num(d.totalVotes) || cs.reduce((a,c)=>a+(U.num(c.votes)||0),0);
  function chart(ev) {
    const parts = cs.map(c => ({
      name:U.text(c.short || c.name).trim(),
      color:WS.usPartyColor(ctx,d,c),
      n:ev ? U.num(c.evOv) ?? T.ev[c.id] : U.num(c.pct) ?? (total ? 100*U.num(c.votes)/total : 0)
    })).filter(x=>x.n>0).sort((a,b)=>b.n-a.n);
    if (!parts.length) return '';
    const sum = parts.reduce((a,x)=>a+x.n,0), base = Math.max(sum,ev ? T.total : 100);
    if (base-sum > (ev ? 0 : .005*parts.length)) parts.push({name:ev?'Other or unassigned':'Others',color:'#a2a9b1',n:base-sum});
    const label = x => esc(x.name)+' '+(ev ? x.n+' · ' : '')+(100*x.n/base).toFixed(2)+'%';
    return `<section class="us-chart"><div><b>${ev?'Electoral vote':'Popular vote'}</b>${ev?'<small>'+T.needed+' needed to win</small>':''}</div>
      <div class="us-track">${parts.map(x=>`<span style="width:${100*x.n/base}%;background:${esc(x.color)}" title="${label(x)}"></span>`).join('')}
      ${ev?`<i style="left:${100*T.needed/base}%"></i>`:''}</div>
      <div class="us-chart-key">${parts.map(x=>`<span><i style="background:${esc(x.color)}"></i>${label(x)}</span>`).join('')}</div></section>`;
  }
  return (d.evBar ? chart(true) : '') + (d.popBar ? chart(false) : '');
}
function infoboxHTML(page, ctx) {
  ctx = periodContext(ctx,page.data);
  const d = page.data;
  (d.candidates || []).forEach(toPty);
  // Older automatic lookups stored a single space when the request failed.
  if (d.simulation && !d.simulation.officesReady) {
    for (const c of d.candidates || []) {
      if (c.role === ' ' && futurePerson('2028',c.name)) delete c.role;
      if (c.mateRole === ' ' && futurePerson('2028',c.mate)) delete c.mateRole;
    }
    d.simulation.officesReady = true;
  }
  d.map = d.map || {visible:true, states:{}, faithless:{}};
  if ((d.votesSeeded || 0) < 3) { const y = d.year || '2024', B = y === '2024' ? WS_US.e2024 : WS_US.buildElection(y);
    if (B) { const seed = B.map.states;
      Object.entries(d.map.states || {}).forEach(([k, st]) => { const z = seed[k]; if (!z) return; if (!st.votes && z.votes) st.votes = U.clone(z.votes); if (!st.total && z.total) st.total = z.total; if (st.dist && z.dist) st.dist.forEach((x, i) => { if (!x.votes && z.dist[i] && z.dist[i].votes) x.votes = U.clone(z.dist[i].votes); }); });
      if (!d.totalVotes && B.totalVotes) d.totalVotes = B.totalVotes;
      if (y !== '2024') { if (!d.turnout && B.turnout) d.turnout = B.turnout;
        (d.candidates || []).forEach(c => { const b = (B.candidates || []).find(x => x.name === c.name); if (!b) return; if (!c.votes && b.votes) c.votes = b.votes; if ((!c.img || /^wp:/.test(c.img)) && b.img && !/^wp:/.test(b.img)) c.img = b.img; }); } }
    d.votesSeeded = 3; }
  const view = mapView(d), T = WS.usMap.tally(view);
  const cs = d.candidates || [];
  if (d.showMateParty !== false) cs.forEach(c => { if (!c.matePty) c.matePty = {party:PTY(c).party, color:''}; });
  if (!d.infoSeeded) { const S = (window.WS_US && WS_US.infoSeeds) || {}, y = curYear(d); cs.forEach((c, i) => {
      if (c.alliance == null && S.alliance && S.alliance[y]) c.alliance = S.alliance[y][i] || '';
      const z = S.disputed && S.disputed[y] && S.disputed[y][i]; if (z) { if (!c.evOv) c.evOv = z.evOv; if (!c.carriedOv) c.carriedOv = z.carriedOv; if (c.evDisp == null) c.evDisp = z.evDisp; if (c.carDisp == null) c.carDisp = z.carDisp; } });
    d.infoSeeded = 1; }
  const order = cs.map((c, i) => i);
  const pv = c => { const v = U.num(c.votes); if (v != null) return v; const p = U.num(c.pct); return p != null ? p * 1e7 : 0; };
  if (d.autoOrder !== false) order.sort((a, b) => ((T.ev[cs[b].id] || 0) - (T.ev[cs[a].id] || 0)) || (pv(cs[b]) - pv(cs[a])) || a - b);
  const win = d.winner ? cs.findIndex(c => c.id === d.winner || U.text(c.name) === d.winner) : -1;
  if (win >= 0) { order.splice(order.indexOf(win), 1); order.unshift(win); }   // decided by the House: the winner leads the box
  const top = order[0], won = i => i === top && (win >= 0 || T.ev[cs[i].id] > 0);
  /* rows from Electoral vote down: bold the highest value in that row */
  const lead = vals => { const m = Math.max(...vals.map(v => v == null || isNaN(v) ? -Infinity : v)); return i => m > 0 && vals[i] === m; };
  const evN = c => { const o = U.num(c.evOv); return o != null ? o : (T.ev[c.id] || 0); };
  const carN = c => { const t = U.text(c.carriedOv ? c.carriedOv : carriedText(c, T)); const m = t.match(/\d+/); return m ? +m[0] : 0; };
  const vtN = c => U.num(c.votes);
  const totV = cs.reduce((a, c) => a + (U.num(c.votes) || 0), 0);
  const pcN = c => { const p = U.num(c.pct); return p != null ? p : (U.num(c.votes) != null && totV ? U.num(c.votes) / totV * 100 : null); };
  const topEv = lead(cs.map(evN)), topCar = lead(cs.map(carN)), topVt = lead(cs.map(vtN)), topPc = lead(cs.map(pcN));
  const nominee = i => `${i}`;
  const grp = (g, gi) => {
    const cols = g.concat(new Array(2 - g.length).fill(-1));
    const Rw = (lab, fn) => `<tr><th>${lab}</th>${cols.map(i => i < 0 ? '<td></td>' : `<td>${fn(cs[i], `data.candidates.${i}`, i)}</td>`).join('')}</tr>`;
    return (gi ? '<tr><td colspan="3"><hr></td></tr>' : '')
      + `<tr><td style="width:27%"></td>${cols.map(() => '<td style="width:36.5%"></td>').join('')}</tr>`
      + `<tr><td></td>${cols.map(i => i < 0 ? '<td></td>' : `<td class="wpic" style="border-bottom:6px solid ${esc(WS.usPartyColor(ctx,d,cs[i]))}"${H.L('data.candidates', i, 'x')}><div class="portrait">${H.img(`data.candidates.${i}.img`, cs[i].img, {q:cs[i].name, alt:cs[i].name})}</div>${H.menu('uscand', `data.candidates.${i}`)}</td>`).join('')}</tr>`
      + Rw('Nominee', (c, cp, i) => roleLine(d,c,cp,'role') + `<span data-pol="${cp}">${B(won(i), linkOr(cp + '.name', c.name, c.link, 'Name'))}</span>${listLink(c.name)}`)
      + Rw('Party', (c, cp, i) => { const p = view.candidates[i], P = ctx.party(p.party) || {}; return `<span data-pol="${cp}.pty#party"><span data-party="${cp}.pty">${wl(esc(ctx.pname(p.party)), P.article || ctx.pname(p.party))}${pico(ctx, p.party, p.color)}</span></span>${H.swatch && H.swatch(cp + '.pty.color', ctx.pcol(p.party, p.color), p.party)}`; })
      + Rw('Home&nbsp;state', (c, cp) => `<span data-pol="${cp}#home">` + sflag(c.home) + linkOr(cp + '.home', c.home, c.homeLink || (c.home ? U.text(c.home).replace(/ /g, '_') : ''), 'Home state') + '</span>')
      + Rw('Running&nbsp;mate', (c, cp, i) => c.mateVarious ? variousHTML(c, cp) : roleLine(d,c,cp,'mateRole') + `<span data-pol="${cp}#mate">` + B(won(i), linkOr(cp + '.mate', c.mate, c.mateLink || (c.mate ? U.text(c.mate).replace(/ /g, '_') : ''), 'Running mate')) + '</span>' + listLink(c.mate))
      + (d.showAlliance || cs.some(hasAlliance) ? Rw('Alliance', (c, cp) => allianceCell(ctx,c,cp)) : '')
      + (d.showMateParty !== false ? Rw('Party', (c, cp) => { if (c.mateVarious) return '<i>N/A</i>'; const p = {...(c.matePty || PTY(c))}, P = ctx.party(p.party) || {}; if (d.historic && WS_US.parties[p.party]) p.color = p.party===PTY(c).party ? WS_US.periodColours(curYear(d),c).color : P.color; return `<span data-pol="${cp}.matePty#party"><span data-party="${cp}.matePty">${wl(esc(ctx.pname(p.party)), P.article || ctx.pname(p.party))}${pico(ctx, p.party, p.color)}</span></span>${H.swatch && H.swatch(cp + '.matePty.color', ctx.pcol(p.party, p.color), p.party)}`; }) : '')
      + (d.showMateHome !== false ? Rw('Home&nbsp;state', (c, cp) => { if (c.mateVarious) return '<i>N/A</i>'; const mh = c.mateHome != null && c.mateHome !== '' ? c.mateHome : roleSeed(d, c, 'mateHome'), s = homeState(mh); return `<span data-pol="${cp}#mateHome">` + sflag(mh) + (S_EDIT() ? H.auto(cp + '.mateHome', roleSeed(d, c, 'mateHome'), c.mateHome) : (s ? wl(esc(mh), s.article) : esc(mh))) + '</span>'; }) : '')
      + Rw('Electoral&nbsp;vote', (c, cp, i) => B(topEv(i), H.auto(cp + '.evOv', String(T.ev[c.id] || 0), c.evOv)) + dispNote(cp + '.evDisp', c.evDisp))
      + Rw('States&nbsp;carried', (c, cp, i) => B(topCar(i), H.auto(cp + '.carriedOv', carriedText(c, T), c.carriedOv, c.carriedOv ? U.safeHTML(c.carriedOv) : carriedHTML(c, T))) + dispNote(cp + '.carDisp', c.carDisp))
      + Rw('Popular&nbsp;vote', (c, cp, i) => B(topVt(i), H.e(cp + '.votes', c.votes, {fmt:'int', html:fmtInt(c.votes), ph:'–'})))
      + Rw('Percentage', (c, cp, i) => B(topPc(i), pctCell(d, c, cp)) + TUNE('cand|' + c.id, 'Adjust ' + U.text(c.name) + '\'s vote share'));
  };
  const gs = []; for (let k = 0; k < order.length; k += 2) gs.push(order.slice(k, k + 2));
  const yearPick = `<div class="usyear ws-edit-only"><div class="usy-cell usy-year usy-yearnav">${(() => { const Y = YEARS(), i = Y.indexOf(curYear(d)); return `<button type="button" class="usy-arr" data-usyear-step="${esc(Y[i - 1] || '')}" aria-label="${Y[i - 1] ? 'Previous election, ' + esc(Y[i - 1]) : 'No earlier election'}"${Y[i - 1] ? '' : ' disabled'}>${WS.icon ? WS.icon('chevL') : '‹'}</button><label class="usy-ylab">${WS.icon ? WS.icon('calendar') : ''}<span class="usy-l">Year&nbsp;</span>${esc(curYear(d))} <span class="usy-caret">${WS.icon ? WS.icon('chevD') : ''}</span><select data-usyear aria-label="Election year">${Y.map(l => `<option value="${esc(l)}"${l === curYear(d) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label><button type="button" class="usy-arr" data-usyear-step="${esc(Y[i + 1] || '')}" aria-label="${Y[i + 1] ? 'Next election, ' + esc(Y[i + 1]) : 'No later election'}"${Y[i + 1] ? '' : ' disabled'}>${WS.icon ? WS.icon('chevR') : '›'}</button>`; })()}</div><button type="button" class="usy-cell" data-usopts aria-label="Infobox options">${WS.icon ? WS.icon('settings') : ''}<span class="usy-l">Infobox options</span><span class="usy-s">Options</span></button><button type="button" class="usy-cell${WS.usSwing && WS.usSwing.active(d) ? ' usy-on' : ''}" data-usscen aria-label="Scenario and swing${WS.usSwing && WS.usSwing.active(d) ? ' (scenario active)' : ''}">${WS.icon ? WS.icon('chart') : ''}<span class="usy-l">Scenario &amp; swing</span><span class="usy-s">Scenario</span>${WS.usSwing && WS.usSwing.active(d) ? '<span class="usy-dot" title="Scenario active: numbers differ from the real result"></span>' : ''}</button></div>`;
  let h = `<div class="ws-qf"><div class="seatbox">${yearPick}${simulationControls(d)}<table class="wpib wpib-us" data-export="infobox"><caption>${H.e('data.title', d.title || page.title)}</caption><tbody>`;
  h += `<tr><td colspan="2" class="wsub wflagrow"><img class="wflagtop" src="${WS_US.flagFor?.(curYear(d)) || 'assets/img/us/flag.png'}" alt="" width="50" height="26"><hr></td></tr>`;
  h += `<tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${H.e('data.prev', d.prev, {ph:'prev'})}</div><div><b>${H.e('data.date', d.date, {ph:'date'})}</b></div><div>${H.e('data.next', d.next || '', {ph:'next'})}&nbsp;→</div></div></td></tr>`;
  h += `<tr><th colspan="2" class="whdr"><hr>${H.auto('data.membersOv', `${T.total} members of the Electoral College`, d.membersOv, d.membersOv ? U.safeHTML(d.membersOv) : `${T.total} members of the ${wl('Electoral College', 'United_States_Electoral_College')}`)}<br>${H.auto('data.neededOv', `${T.needed} electoral votes needed to win`, d.neededOv)}</th></tr>`;
  if (d.simulation && d.polls === '' && !d.simulation.options && !d.simulation.pollsMigrated) {
    d.polls = WS_US.L('Opinion&nbsp;polls','Nationwide_opinion_polling_for_the_2028_United_States_presidential_election');
    d.simulation.pollsMigrated = true;
  }
  if (d.polls || S_EDIT()) h += `<tr><td colspan="2" class="wfull">${H.e('data.polls', d.polls || '', {ph:'Opinion polls link'})}</td></tr>`;
  h += `<tr><th class="wlab">Turnout</th><td class="wdat">${H.e('data.turnout', d.turnout, {fmt:'pct', html:d.turnout ? esc(String(d.turnout).replace(/%$/, '')) + '%' : '', ph:'–'})}${d.turnoutSwing ? ` (${TRI(U.num(d.turnoutSwing) >= 0)} ${H.e('data.turnoutSwing', d.turnoutSwing, {fmt:'int', html:Math.abs(U.num(d.turnoutSwing)).toFixed(1)})} ${wl('pp', 'Percentage_point')})` : `<span class="ws-edit-only"> ${H.e('data.turnoutSwing', '', {ph:'± pp'})}</span>`}${TUNE('turn', 'Adjust turnout and third parties')}</td></tr>`;
  h += `<tr class="ws-edit-only"><th class="wlab"><i style="font-weight:normal">Total votes</i></th><td class="wdat">${H.e('data.totalVotes', d.totalVotes || '', {fmt:'int', ph:'all votes cast, for auto %'})}</td></tr>`;
  h += `<tr><td colspan="2" class="wfull"><table class="wpp"><tbody>${gs.map(grp).join('')}</tbody></table></td></tr>`;
  const TPA = WS_US.thirdsFor ? WS_US.thirdsFor(d).filter(t => t.n) : [];
  h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><div class="us-addrow">${H.add('data.candidates', 'uscand', 'Candidate')}${TPA.length ? `<button type="button" class="ws-add" data-us-addreal aria-haspopup="menu">+ Real candidate (${TPA.length})</button>` : ''}</div></td></tr>`;
  if (d.map.visible !== false) {
    const paint = WS.usMap.paint || '';
    h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><div class="usmap-tools"><label>Tap a state: <select data-usmap-paint><option value=""${paint ? '' : ' selected'}>Open its menu</option>${cs.map(c => `<option value="${esc(c.id)}"${paint === c.id ? ' selected' : ''}>Give to ${esc(WS.usMap.surname(c))}</option>`).join('')}<option value="-"${paint === '-' ? ' selected' : ''}>Mark undecided</option></select></label> <button type="button" class="ws-mini" data-usmap-reset>Reset to original result</button> <button type="button" class="ws-mini" data-toggle="data.map.visible">Hide map</button></div></td></tr>`;
    h += `<tr><td colspan="2" class="wfull usmap-cell"><hr><div class="usmap-wrap" style="--usz:${WS.usMap.zoom || 1}">${WS.usMap.svg(ctx, mapView(d), {shifts:d.flipArrows ? swingArrows(d) : null, flips:WS.usMap.showFlips ? new Set(flipsOf(d).keys()) : null, lean:leanView(ctx, d)})}</div>${WS_US.leanData ? mapViewPicker() : ''}<div class="usmap-cap">${leanView(ctx, d) ? esc(leanView(ctx, d).caption) : H.auto('data.mapCapOv', capAuto(ctx, d, T), d.mapCapOv, d.mapCapOv ? U.safeHTML(d.mapCapOv) : capAuto(ctx, d, T, 1))}</div></td></tr>`;
  } else h += `<tr class="ws-edit-only"><td colspan="2" class="wfull"><button type="button" class="ws-add" data-toggle="data.map.visible">+ Show Electoral College map</button></td></tr>`;
  const bars = !d.resultsBars && voteBars(ctx,d,T);
  if (bars) h += `<tr><td colspan="2" class="wfull">${bars}</td></tr>`;
  const b = d.before || {}, a = d.after || {}, w = win >= 0 ? cs[win] : top != null && cs[top] && T.ev[cs[top].id] >= T.needed ? cs[top] : null;
  const pl = (p, col) => { const P = ctx.party(p) || {}; return p ? wl(esc(ctx.pname(p)), P.article || ctx.pname(p)) + pico(ctx, p, col) : ''; };
  const aName = a.name || (w ? w.name : ''), aLink = a.name ? a.link : (w ? w.link : ''), aParty = (a.pty || {}).party || (w ? PTY(w).party : '');
  h += contHTML(ctx, d);
  h += `<tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>President before election</b><br><p><span data-pol="data.before">${linkOr('data.before.name', b.name, b.link, 'Name')}</span><br><span data-party="data.before.pty">${pl((b.pty || {}).party, (b.pty || {}).color) || '<span class="ws-edit-only">party</span>'}</span></p></td><td class="wpmr"><b><a class="usx" data-uslist="${esc(U.text(aName))}">Elected President</a></b> <br><p><span data-pol="data.after">${aLink && !S_EDIT() ? wl(U.safeHTML(aName), aLink) : H.e('data.after.name', a.name || '', {ph:aName || 'Name', html:a.name ? undefined : (aName ? U.safeHTML(aName) : undefined)})}</span><br><span data-party="data.after.pty">${pl(aParty, (a.pty || {}).party ? (a.pty || {}).color : (w ? PTY(w).color : '')) || '<span class="ws-edit-only">party</span>'}</span></p></td></tr></tbody></table></td></tr>`;
  return h + '</tbody></table></div></div>';
}
/* elections grid: the focused election lives in page.data; the others sit in page.data.grid.cells (null marks the focused slot) */
const GENERAL = 'United States presidential elections';
const usgOpen = new Set();
const stripEdit = h => h.replace(/\s(?:data-(?!ref\b|ratio\b|usst\b|usdist\b|tint\b)[\w-]+|contenteditable|tabindex)="[^"]*"/g, '');
// Match wrapped rows across the elections on each line of the comparison grid.
let compareFrame;
function scheduleComparison() {
  if (compareFrame || typeof requestAnimationFrame !== 'function') return;
  compareFrame = requestAnimationFrame(() => {
    compareFrame = null;
    for (const grid of document.querySelectorAll('.usg-multi')) {
      const groups = new Map();
      const columns = Number(grid.style.getPropertyValue('--n')) || 1;
      grid.querySelectorAll('.wpib-us').forEach((box, i) => {
        const seen = new Map();
        for (const section of box.querySelectorAll('caption,.usmap-cap')) {
          const key = Math.floor(i/columns) + ':' + section.tagName;
          section.style.height = '';
          if (!groups.has(key)) groups.set(key,[]);
          groups.get(key).push(section);
        }
        for (const row of box.querySelectorAll('tr')) {
          const label = row.cells[0]?.tagName === 'TH' ? row.cells[0].textContent.trim() : '';
          if (!label || label.length > 20 || row.closest('.wpib-us') !== box) continue;
          const n = seen.get(label) || 0;
          seen.set(label,n+1);
          const key = Math.floor(i/columns) + ':' + label + ':' + n;
          if (!groups.has(key)) groups.set(key,[]);
          row.style.height = '';
          groups.get(key).push(row);
        }
      });
      const heights = [...groups.values()].filter(rows => rows.length > 1)
        .map(rows => [rows, Math.max(...rows.map(r => r.getBoundingClientRect().height))]);
      for (const [rows,h] of heights) if (h) rows.forEach(r => r.style.height = h + 'px');
    }
  });
}
window.addEventListener?.('resize', scheduleComparison);
function presRender(page, ctx) {
  const d = page.data;
  if (d.title == null) d.title = /presidential election$/.test(page.title || '') ? page.title : WS_US.electionTitle(curYear(d));
  if (/^\d{4}.*United States presidential election$/.test(page.title || '')) page.title = GENERAL;
  const g = d.grid || {cells:[null], at:0}, n = g.cells.length, cols = document.body?.classList.contains('ws-group-shot') ? n : Math.min(3,n);
  const drop = (j, inner) => `<details class="usg-res"${usgOpen.has(j) ? ' open' : ''} data-usgres="${j}"><summary><span class="usg-res-h">Results by state</span>${WS.icon ? WS.icon("chevD", "usg-res-chev") : ""}</summary><div class="usg-res-in">${inner}</div></details>`;
  const I = n => WS.icon ? WS.icon(n) : '';
  const bar = j => `<div class="usg-bar ws-edit-only"><button type="button" class="ws-mini usg-add" data-usg="add|${j}|left" title="Add an election to the left" aria-label="Add an election to the left">${I('chevL')}${I('add')}</button><span class="usg-mid">${j === g.at ? `<span class="usg-on">${I('edit')}Editing</span>` : `<button type="button" class="ws-mini" data-usg="focus|${j}">${I('edit')}Edit this</button>`}${n > 1 ? `<button type="button" class="ws-mini usg-rm" data-usg="rm|${j}" aria-label="Remove this election" title="Remove this election">${I('trash')}</button>` : ''}</span><button type="button" class="ws-mini usg-add" data-usg="add|${j}|right" title="Add an election to the right" aria-label="Add an election to the right">${I('add')}${I('chevR')}</button></div>`;
  let out = `<div class="usg${n > 1 ? ' usg-multi' : ''}" style="--n:${cols}">`;
  g.cells.forEach((cd, j) => {
    let inner;
    if (j === g.at) inner = infoboxHTML(page, ctx) + drop(j, resultsTable(ctx, d));
    else { FORCE_READ = true; try { if (cd.title == null) cd.title = WS_US.electionTitle(curYear(cd)); const fp = {data:cd, title:cd.title}; inner = stripEdit(infoboxHTML(fp, ctx) + `<div class="usg-res-wrap">${resultsTable(ctx, cd)}</div>`); } finally { FORCE_READ = false; }
      inner = inner.replace(/<div class="usg-res-wrap">([\s\S]*)<\/div>$/, (m, x) => drop(j, x)); }
    out += `<div class="usg-cell ${j === g.at ? 'on' : 'ro'}" data-usgcell="${j}">${bar(j)}${inner}</div>`;
  });
  if (n > 1) scheduleComparison();
  return out + '</div>';
}
WS.usGrid = (act, j, side) => {
  const u = ui(); j = +j;
  u.commit(p => {
    const d = p.data; if (!d.grid) d.grid = {cells:[null], at:0}; const g = d.grid, Y = YEARS();
    const focus = k => { if (k === g.at) return p.data; const nd = g.cells[k], cur = p.data; delete cur.grid; g.cells[g.at] = cur; g.cells[k] = null; g.at = k; nd.grid = g; p.data = nd; return nd; };
    if (act === 'focus') focus(j);
    if (act === 'add') {
      const src = j === g.at ? d : g.cells[j], yi = Y.indexOf(curYear(src)), ni = Math.max(0, Math.min(Y.length - 1, yi + (side === 'left' ? -1 : 1)));
      const lab = Y[ni], nd = WS_US.buildElection(lab); nd.year = lab; nd.title = WS_US.electionTitle(lab);
      const pos = side === 'left' ? j : j + 1; g.cells.splice(pos, 0, nd); if (pos <= g.at) g.at++;
    }
    if (act === 'rm' && g.cells.length > 1) { if (j === g.at) focus(j > 0 ? j - 1 : j + 1); const G = p.data.grid; G.cells.splice(j, 1); if (j < G.at) G.at--; }
  });
  if (act === 'focus') setTimeout(() => { const c = document.querySelector(`.usg-cell[data-usgcell="${j}"]`); if (c) c.scrollIntoView({behavior:'smooth', block:'nearest', inline:'center'}); }, 60);
};
function confirmRemove(j) {
  const u = ui(), d = u.page().data, g = d.grid || {cells:[null], at:0}, cd = +j === g.at ? d : g.cells[+j], t = U.text((cd && cd.title) || WS_US.electionTitle(curYear(cd || d)));
  const b = u.modal('Delete election', `<div class="us-scen"><p>Delete <b>${esc(t)}</b> from this page? Its candidates, results, scenario and any edits will be removed.</p>
    <label class="us-opt"><span><b>I understand this election and its edits will be deleted</b><small>You can still Undo straight afterwards</small></span><input type="checkbox" data-ok-tick></label>
    <div class="us-scen-foot"><button type="button" class="ws-btn" data-cancel>Cancel</button><button type="button" class="ws-btn ws-danger" data-del disabled>Delete election</button></div></div>`, {small:true});
  const del = b.querySelector('[data-del]');
  b.addEventListener('change', e => { if (e.target.matches('[data-ok-tick]')) del.disabled = !e.target.checked; });
  b.addEventListener('click', e => {
    if (e.target.closest('[data-cancel]')) return u.closeLayer();
    if (e.target.closest('[data-del]') && !del.disabled) { u.closeLayer(); WS.usGrid('rm', j); u.toast('Election deleted — Undo to restore'); }
  });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-usg]'); if (!b) return; e.preventDefault(); const [a, j, side] = b.dataset.usg.split('|'); if (a === 'rm') return confirmRemove(j); WS.usGrid(a, j, side); });
document.addEventListener('toggle', e => { const t = e.target; if (t.matches && t.matches('details[data-usgres]')) { const j = +t.dataset.usgres; t.open ? usgOpen.add(j) : usgOpen.delete(j); } }, true);
function carriedParts(c, T) { return {n:T.carried[c.id] || 0, x:(T.extras[c.id] || [])}; }
function carriedText(c, T) { const p = carriedParts(c, T); return [String(p.n), ...p.x].join(' + '); }
const EXTRA_ART = x => x === 'DC' ? 'Washington,_D.C.' : `${({ME:'Maine', NE:'Nebraska'})[x.slice(0, 2)] || x.slice(0, 2)}'s_${({1:'1st', 2:'2nd', 3:'3rd'})[+x.slice(3)] || (+x.slice(3)) + 'th'}_congressional_district`;
function carriedHTML(c, T) { const p = carriedParts(c, T); return [String(p.n), ...p.x.map(x => wl(x, EXTRA_ART(x)))].join(' + '); }
const TUNE = (key, label) => `<button type="button" class="us-tune ws-edit-only" data-ustune="${key}" title="${label}" aria-label="${label}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 5h8.2a2.5 2.5 0 0 1 4.6 0H17v1.5h-1.2a2.5 2.5 0 0 1-4.6 0H3zm0 8h1.2a2.5 2.5 0 0 1 4.6 0H17v1.5H8.8a2.5 2.5 0 0 1-4.6 0H3z"/></svg></button>`;
function pctCell(d, c, cp) {
  const tot = U.num(d.totalVotes), v = U.num(c.votes);
  const auto = tot && v != null ? (v / tot * 100).toFixed(1) : '';
  const shown = d.simulation && !d.simulation.options && auto && Math.abs(+c.pct - +auto) < .051 ? auto : c.pct || auto;
  return H.e(cp + '.pct', c.pct || '', {fmt:'pct', html:shown ? esc(String(shown).replace(/%$/, '')) + '%' : '', ph:auto ? auto + '%' : '–'});
}
function presWikitext(page, ctx) {
  const d = page.data, T = WS.usMap.tally(mapView(d)), WT = WS.wtx;
  const p = [['election_name', WT.v(d.title || page.title)], ['country', 'United States'], ['type', 'presidential'], ['previous_election', WT.v(d.prev)], ['next_election', WT.v(d.next)], ['election_date', WT.v(d.date)], ['votes_for_election', `${T.total} members of the [[United States Electoral College|Electoral College]]`], ['needed_votes', `${T.needed} electoral`], ['turnout', d.turnout ? WT.v(d.turnout) + '%' : '']];
  (d.candidates || []).forEach((c, i) => { const n = i + 1; p.push([`image${n}`, WT.img(c.img)], [`nominee${n}`, `${rolesWiki(roleSeed(d, c, 'role'), c.role)}[[${WT.v(c.name)}]]`], [`party${n}`, WT.v(ctx.pname(PTY(c).party))], [`home_state${n}`, WT.v(c.home)], [`running_mate${n}`, c.mateVarious ? `{{collapsible list|title=Various|${(c.mates || []).filter(m => m.name).map(m => `[[${WT.v(m.link ? U.text(m.link).replace(/_/g, ' ') + '|' + U.text(m.name) : m.name)}]]${m.states ? ` <small>(${WT.v(m.states)})</small>` : ''}`).join('|')}}}` : c.mate ? `${rolesWiki(roleSeed(d, c, 'mateRole'), c.mateRole)}[[${WT.v(c.mate)}]]${mateExtra(ctx, d, c)}` : ''], [`alliance${n}`, [WT.v(c.alliance || ''), ...(c.allianceParties || []).map(k => WT.v(ctx.pname(k) || k))].filter(Boolean).join('<br />')], [`electoral_vote${n}`, WT.v(c.evOv || T.ev[c.id] || 0) + (c.evDisp ? ` (${WT.v(c.evDisp)})` : '')], [`states_carried${n}`, WT.v(c.carriedOv || carriedText(c, T)) + (c.carDisp ? ` (${WT.v(c.carDisp)})` : '')], [`popular_vote${n}`, WT.v(c.votes)], [`percentage${n}`, c.pct ? WT.v(c.pct) + '%' : '']); });
  p.push(['map_image', 'ElectoralCollege2024.svg'], ['map_caption', (d.mapCapOv ? WT.v(d.mapCapOv) : capAuto(ctx, d, T, 2))], ['title', 'President'], ['before_election', WT.v((d.before || {}).name)], ['before_party', WT.v(ctx.pname(((d.before || {}).pty || {}).party))]);
  return WT.tpl('Infobox election', p) + contWiki(d);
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
  const acts = cs.map(c => [`${s.w === c.id ? '@tick ' : ''}Won by ${U.text(c.name)}${WS.usSwing && s.w !== c.id ? WS.usSwing.needLabel(d, k, c.id) : ''}`, () => u.commit(p => { const x = U.get(p, base); x.w = c.id; if (x.split && x.dist) x.dist.forEach(dd => { dd.w = c.id; }); })]);
  acts.push([`${!s.w ? '@tick ' : ''}Undecided`, () => u.commit(p => { const x = U.get(p, base); x.w = ''; if (x.split && x.dist) x.dist.forEach(dd => { dd.w = ''; }); })]);
  acts.push([`Electoral votes (${U.num(s.ev) || 0})…`, async () => { const v = await u.promptBox('Electoral votes', `Electoral votes for ${nm}`, String(s.ev)); if (v == null) return; const n = Math.max(0, Math.round(U.num(v) || 0)); u.commit(p => { const x = U.get(p, base); x.ev = n; if (x.split && x.dist && x.dist.length > n) x.dist.length = Math.max(0, n); }); }]);
  if (s.split && s.dist) {
    s.dist.forEach((x, i) => { const who = cs.find(c => c.id === x.w); acts.push([`${WS.usMap.distLabel(k, i)}: ${who ? U.text(who.name) : 'Undecided'} — change…`, () => distMenu(k, i, anchor)]); });
    acts.push(['Remove district split (winner takes all)', () => u.commit(p => { const x = U.get(p, base); delete x.split; delete x.dist; })]);
  } else acts.push(['Split by congressional district…', async () => { const v = await u.promptBox('District split', `Number of congressional districts in ${nm} (its other 2 electors go to the statewide winner)`, String(Math.max(1, (U.num(s.ev) || 3) - 2))); if (v == null) return; const n = Math.max(1, Math.min((U.num(s.ev) || 3) - 2, Math.round(U.num(v) || 1))); u.commit(p => { const x = U.get(p, base); x.split = true; x.dist = Array.from({length:n}, () => ({w:x.w})); }); }]);
  const f = s.faithless;
  acts.push([f && U.num(f.n) > 0 ? `Faithless electors (${f.n})…` : 'Faithless electors…', () => faithless(k, anchor)]);
  if (f && U.num(f.n) > 0) acts.push(['Clear faithless electors', () => u.commit(p => { delete U.get(p, base).faithless; })]);
  if (WS.usSwing) acts.push(['@chart Scenario & swing…', () => WS.usSwing.open()]);
  if (WS_US.leanData) acts.push(['@history Ideological lean history…\nEvery election, and what this year\'s figure is made of', () => WS.usLeanHistory(k)]);
  const LN = WS_US.lean ? WS_US.lean(d) : null, LR = LN && LN[k] != null ? WS_US.leanRank(d) : null;
  u.menuSheet(nm + (WS.usSwing ? WS.usSwing.vsReal(d, k) : '') + (LR ? ` · ideological lean ${WS_US.leanLabel(LN[k])} (${LR[k]} of ${LR.n} from the left)` : ''), acts, anchor);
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
  if (r) { e.preventDefault(); const u = ui(); const yr = curYear(u.page().data); u.commit(p => { const R = WS_US.buildElection(yr, p.data.simulation); p.data.map.states = R.map.states; (p.data.candidates || []).forEach(c => { const r = R.candidates.find(x => x.id === c.id); if (r) { c.votes = r.votes; c.pct = r.pct; } }); ['totalVotes', 'turnout', 'turnoutSwing'].forEach(k => { p.data[k] = R[k]; }); delete p.data.sw; }); u.toast(`Map reset to the ${yr} result — Undo to restore`); return; }
  // a state tapped on another election in the grid: make that election the one being edited, then open the state there
  const roCell = e.target.closest('.usg-cell.ro'), roHit = roCell && (e.target.closest('.usmap [data-usdist]') || e.target.closest('.usmap [data-usst]'));
  if (roHit) { e.preventDefault(); const dk = roHit.dataset.usdist, sk = roHit.dataset.usst, sx = window.scrollY; WS.usGrid('focus', roCell.dataset.usgcell);
    setTimeout(() => { window.scrollTo(0, sx); const el = document.querySelector(dk ? `.usg-cell.on .usmap [data-usdist="${CSS.escape(dk)}"]` : `.usg-cell.on .usmap [data-usst="${CSS.escape(sk)}"]`); if (el) el.dispatchEvent(new MouseEvent('click', {bubbles:true, cancelable:true})); }, 120); return; }
  const dd = e.target.closest('.usmap [data-usdist]');
  if (dd) { e.preventDefault(); const [k, i] = dd.dataset.usdist.split('|'); return distMenu(k, +i, dd); }
  const st = e.target.closest('.usmap [data-usst]'); if (!st) return;
  e.preventDefault();
  const k = st.dataset.usst, paint = WS.usMap.paint || '';
  if (paint) { const u = ui(), w = paint === '-' ? '' : paint; return u.commit(p => { const x = p.data.map.states[k]; if (!x) return; x.w = w; if (x.split && x.dist) x.dist.forEach(z => { z.w = w; }); }); }
  stateMenu(k, st);
});
document.addEventListener('change', e => { const s = e.target.closest('[data-usmap-paint]'); if (s) WS.usMap.paint = s.value;
  const v = e.target.closest('[data-usmap-view]'); if (v) { WS.usMap.leanView = v.value || ''; try { localStorage.setItem('ws-usmap-view', WS.usMap.leanView); } catch (er) {} ui().rerender(); } });
/* infobox options dialog */
WS.usOpts = () => {
  const u = ui(), d = u.page().data, ck = (path, on, label, help) => `<label class="us-opt"><span><b>${label}</b>${help ? `<small>${help}</small>` : ''}</span><input type="checkbox" data-set-bool="${path}"${on ? ' checked' : ''}></label>`;
  const b = u.modal('Infobox options', `<div class="us-scen">
    <h3>Rows</h3>
    ${ck('data.showMateParty', d.showMateParty !== false, 'Running mate party', 'Party row under each running mate')}
    ${ck('data.showMateHome', d.showMateHome !== false, 'Running mate home state', 'Home state row with flag')}
    ${ck('data.showAlliance', !!d.showAlliance, 'Alliance row', 'Shown automatically once any candidate has an alliance')}
    <h3>Layout</h3>
    ${ck('data.autoOrder', d.autoOrder !== false, 'Order candidates by electoral votes', 'Most electoral votes first; ties go to the popular vote')}
    ${ck('data.map.visible', (d.map || {}).visible !== false, 'Results map', 'Electoral College map and caption')}
    <h3>Appearance</h3>
    ${ck('data.historic', !!d.historic, 'Restore historical colours', 'Use period colours, names and icons for built-in parties. Switch off to return to your profile.')}
    ${ck('data.marginShade', !!d.marginShade, 'Shade by victory margin', 'Narrow victories appear lighter. Full colour at 20 points.')}
    ${ck('data.flipArrows', !!d.flipArrows, 'State swing arrows', 'Compare margins with the previous election, including states that stayed with the same party. ↖ Democratic · Republican ↗')}
    <button type="button" class="ws-btn" data-match>Match portrait framing</button>
    <p class="ws-note">Align head sizes and eye levels for detected faces. Undo restores the originals.</p>
    <h3>Vote bars</h3>
    ${ck('data.evBar',!!d.evBar,'Electoral vote','Includes the majority threshold')}
    ${ck('data.popBar',!!d.popBar,'Popular vote','Shown when votes are available')}
    ${ck('data.resultsBars',!!d.resultsBars,'Place bars in results','Otherwise shown below the infobox map')}
    <h3>Contingent election</h3>
    <p class="ws-note">${contOf(d) ? 'This election has a contingent election section below the infobox.' : 'Add a House/Senate contingent election for when no one wins a majority.'}</p>
    <div class="us-opt-btns">${contOf(d) ? '<button type="button" class="ws-btn" data-uscont="rm">Remove contingent election</button>' : '<button type="button" class="ws-btn" data-uscont="add">＋ Add contingent election</button>'}</div>
    <h3>Results</h3>
    <div class="us-opt-btns"><button type="button" class="ws-btn" data-usscen>${WS.icon ? WS.icon('chart') : ''}Scenario &amp; swing…</button></div>
    <div class="us-scen-foot" style="justify-content:flex-end"><button type="button" class="ws-btn ws-primary" data-optdone>Done</button></div></div>`);
  b.querySelector('[data-match]').onclick = e => WS.matchPortraits(e.currentTarget);
  if (WS.dockPanel) WS.dockPanel(b);
  b.addEventListener('click', e => { if (e.target.closest('[data-optdone]') || e.target.closest('[data-uscont]')) setTimeout(() => u.closeLayer(), 0); });
};
document.addEventListener('click', e => { if (e.target.closest('[data-usopts]')) { e.preventDefault(); WS.usOpts(); } });


/* ---------------- every election: year picker, results by state, Wikipedia import ---------------- */
const YEARS = () => (WS_US.electionLabels || ['2024']).concat(WS_US.future ? ['2028'] : []);
const curYear = d => d.year || '2024';
WS.usSwitchYear = label => {
  const u = ui();
  u.commit(p => {
    const d = p.data, arch = d.archive || {}, G = d.grid; delete d.grid; const snap = U.clone(d); delete snap.archive; arch[curYear(d)] = snap;
    const nd = arch[label] ? U.clone(arch[label]) : WS_US.buildElection(label);
    nd.archive = arch; if (G) nd.grid = G; nd.title = nd.title || WS_US.electionTitle(label); p.data = nd;
  });
};
const nameIdx = (() => { let m; return () => { if (m) return m; m = {}; Object.entries(WS_US.states).forEach(([k, s]) => { m[s.name.toLowerCase()] = k; }); Object.assign(m, {'washington, d.c.':'DC', 'd.c.':'DC', 'd. c.':'DC', 'd. c':'DC', 'washington d. c.':'DC', 'washington, d. c.':'DC', 'd.c':'DC', 'dc':'DC', 'district of columbia':'DC', 'washington d.c.':'DC'}); return m; }; })();
const clean = t => String(t || '').replace(/\[[^\]]*\]/g, '').replace(/[†‡*§#]/g, '').replace(/ /g, ' ').replace(/\s+/g, ' ').trim();
const fold = t => clean(t).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const cleanH = t => String(t || '').replace(/\[[^\]]*\]/g, '').replace(/[†‡*§]/g, '').replace(/\s+/g, ' ').trim();
const numOf = t => { const s = clean(t).replace(/[,\s+]/g, ''); if (!/^-?\d+(\.\d+)?%?$/.test(s)) return null; return parseFloat(s); };
function stateOf(t) {
  const s = fold(t).replace(/\(.*?\)/g, '').replace(/\bat[- ]?(large|lg\.?)\b/g, '').trim();
  const dm = s.match(/^(maine|nebraska)(?:'s)?\s*[-–]?\s*(\d)/) || s.match(/^(me|ne)\s*[-–]\s*0?(\d)(?!\d)/);
  if (dm) return {st:dm[1].startsWith('m') ? 'ME' : 'NE', dist:+dm[2]};
  const k = nameIdx()[s.replace(/[.,]$/, '')]; if (k) return {st:k};
  // a district or part of a state that chose electors by district ("Maryland–3", "Kentucky–Northern", "Tennessee 2nd district")
  const pm = s.match(/^(.+?)(?:'s)?\s*[-–]\s*(\d+|[a-z]+(?: [a-z]+)?)$/) || s.match(/^(.+?)(?:'s)?\s+(\d+)(?:st|nd|rd|th)?(?: congressional)? district$/);
  const pk = pm && nameIdx()[pm[1].trim()]; return pk && pk !== 'DC' ? {st:pk, part:pm[2]} : null;
}
function grid(table) {
  const rows = [...table.rows], G = [];
  rows.forEach((tr, r) => { G[r] = G[r] || []; let c = 0;
    [...tr.cells].forEach(td => { while (G[r][c]) c++; const cs = +td.colSpan || 1, rs = +td.rowSpan || 1;
      for (let i = 0; i < rs; i++) for (let j = 0; j < cs; j++) { G[r + i] = G[r + i] || []; G[r + i][c + j] = {td, top:i === 0 && j === 0, th:td.tagName === 'TH', cs}; } c += cs; }); });
  return G;
}
/* parse one election article (HTML from the parse API) against the page's candidates */
function parseArticle(html, d) {
  const doc = new DOMParser().parseFromString(String(html || '').replace(/<br\s*\/?>/gi, ' <br>'), 'text/html'), out = {cands:{}, states:{}, dists:{}};
  // hidden sort keys ("00013618 13,618") and footnote markers would corrupt the numbers
  doc.querySelectorAll('[style*="display:none"], [style*="display: none"], .sortkey, sup.reference, .mw-ref').forEach(n => n.remove());
  const cs = d.candidates || [];
  const matchCand = t => { const f = fold(t); return cs.find(c => { const sn = fold(WS.usMap.surname(c)); return sn && new RegExp('(^|[^a-z])' + sn.replace(/[^a-z]/g, '.') + '([^a-z]|$)').test(f); }); };
  // infobox: turnout and portraits
  const ib = doc.querySelector('table.infobox');
  if (ib) {
    [...ib.querySelectorAll('tr')].forEach(tr => { const th = tr.querySelector('th'); if (th && /^Turnout/.test(clean(th.textContent))) { const m = clean(tr.textContent).match(/([\d.]+)%/); if (m) out.turnout = m[1]; } });
    const trs = [...ib.querySelectorAll('tr')], ni = trs.findIndex(tr => tr.cells[0] && tr.cells[0].tagName === 'TH' && /^(Nominee|Candidate)$/.test(clean(tr.cells[0].textContent)));
    if (ni > 0) { const names = [...trs[ni].cells].filter(td => td.tagName === 'TD' && clean(td.textContent)); const pics = [...ib.querySelectorAll('td')].filter(td => /border-bottom/.test(td.getAttribute('style') || '') && td.querySelector('img'));
      names.forEach((td, i) => { const c = matchCand(td.textContent), img = pics[i] && pics[i].querySelector('img'); if (c && img) { let src = img.getAttribute('src') || ''; if (src.startsWith('//')) src = 'https:' + src; src = src.replace(/\/\d+px-/, '/330px-').replace(/\?.*$/, ''); (out.cands[c.id] = out.cands[c.id] || {}).img = src; } }); }
  }
  [...doc.querySelectorAll('table')].forEach(t => {
    const G = grid(t); if (G.length < 5) return;
    const cap = clean((t.caption || {}).textContent || '');
    // summary table: candidate, party, home state, count, percentage, EV
    if (/Electoral results/i.test(cap)) {
      G.forEach(row => { const first = row[0]; if (!first || first.th) return; const c = matchCand(first.td.textContent); if (!c) return; const vals = row.filter((x, i) => x && x.top && i > 0).map(x => clean(x.td.textContent)); const o = out.cands[c.id] = out.cands[c.id] || {};
        const cnt = vals.find(v => /^\d{1,3}(,\d{3})+$/.test(v)); const pc = vals.find(v => /%$/.test(v)); if (cnt) o.votes = cnt; if (pc) o.pct = pc.replace('%', ''); });
      return;
    }
    // results by state: first column holds state names
    const body = G.filter(r => r[0] && !r[0].th || (r[0] && r[0].th && stateOf(r[0].td.textContent)));
    const hits = body.filter(r => stateOf(r[0].td.textContent)).length; if (hits < 8) return;
    const firstBody = G.findIndex(r => r[0] && stateOf(r[0].td.textContent));
    const head = G.slice(0, Math.max(0, firstBody)).filter(r => r.every(x => !x || x.th)).slice(-3);
    const ncol = Math.max(...G.map(r => r.length)), colInfo = [];
    for (let c = 0; c < ncol; c++) { const parts = head.map(r => r[c] ? cleanH(r[c].td.textContent) : ''); const grp = head.map(r => r[c]).filter(x => x && x.cs > 1).pop(); const gt = grp ? cleanH(grp.td.textContent) : ''; const sub = parts.filter(x => x && x !== gt); colInfo[c] = {parts, grp:gt, last:sub[sub.length - 1] || ''}; }
    let evCol = -1, totCol = -1; const cmap = {};
    colInfo.forEach((ci, c) => {
      const L = ci.last.toLowerCase();
      if (ci.grp) { const cand = /^others?$|margin|^total|state total/i.test(ci.grp) ? null : matchCand(ci.grp);
        if (cand) { const m = cmap[cand.id] = cmap[cand.id] || {};
          if (/^(votes?(?: cast)?|#|count|no\.?|popular votes?)$/.test(L) && m.v == null) m.v = c; else if (/%/.test(L) && m.p == null) m.p = c; else if (/^(ev|e|electoral|electors|e\.v\.|elec)\b/.test(L) && m.e == null) m.e = c; return; } }
      const txt = ci.parts.join(' ').toLowerCase();
      if (/margin|swing/.test(txt) || /%/.test(L)) return;
      if (evCol < 0 && c > 0 && !ci.grp && /electoral|^ev\b|\bev$|^e\.?v\.?$|(^|\s)e$/.test(txt.trim()) && !/method/.test(txt)) evCol = c;
      if (/(^|\s)totals?\b/.test(txt) && totCol < 0) totCol = c;
    });
    if (!Object.keys(cmap).length) return;
    const tabState = {}, tabDist = {}, tabAgg = {}; let filled = 0;
    let totRec = null;
    G.forEach(r => { if (!r[0] || !/^totals?:?$/i.test(clean(r[0].td.textContent))) return; const val = c => c != null && c >= 0 && r[c] ? numOf(r[c].td.textContent) : null;
      totRec = {votes:{}}; Object.entries(cmap).forEach(([id, m]) => { const v = val(m.v); if (v != null) totRec.votes[id] = v; }); const tt = val(totCol); if (tt != null) totRec.total = tt; });
    body.forEach(r => { let so = stateOf(r[0].td.textContent); if (!so) return;
      const val = c => c != null && c >= 0 && r[c] ? numOf(r[c].td.textContent) : null;
      const rec = {votes:{}, evs:{}}; Object.entries(cmap).forEach(([id, m]) => { const v = val(m.v), e = val(m.e); if (v != null) rec.votes[id] = v; if (e != null) rec.evs[id] = e; });
      const ev = val(evCol), tot = val(totCol); if (ev != null) rec.ev = ev; if (tot != null) rec.total = tot;
      if (Object.keys(rec.votes).length || Object.keys(rec.evs).length) filled++;
      const S0 = (d.map || {}).states || {};
      if (so.dist && !(S0[so.st] && S0[so.st].split)) so.part = String(so.dist);
      if (so.part) { const a = tabAgg[so.st] = tabAgg[so.st] || {votes:{}, evs:{}, ev:0, total:0};
        Object.entries(rec.votes).forEach(([id, v]) => { a.votes[id] = (a.votes[id] || 0) + v; }); Object.entries(rec.evs).forEach(([id, v]) => { a.evs[id] = (a.evs[id] || 0) + v; });
        a.ev += rec.ev || 0; a.total += rec.total || 0; }
      else if (so.dist) (tabDist[so.st] = tabDist[so.st] || {})[so.dist] = rec; else if (!tabState[so.st]) tabState[so.st] = rec;
    });
    // states that chose electors by district: add the districts up (a statewide at-large row keeps its popular vote)
    Object.entries(tabAgg).forEach(([k, a]) => { if (!a.total) delete a.total; if (!a.ev) delete a.ev;
      const st = tabState[k]; if (!st) { tabState[k] = a; return; }
      Object.entries(a.evs).forEach(([id, v]) => { st.evs[id] = (st.evs[id] || 0) + v; }); if (st.ev != null && a.ev) st.ev += a.ev; });
    if (filled > (out._best || 0)) { out._best = filled; out.states = tabState; out.dists = tabDist; out.totals = totRec; }
  });
  return out;
}
function applyImport(d, R) {
  let n = 0; const cs = d.candidates || [];
  if (R.turnout && !d.turnout) d.turnout = R.turnout;
  Object.entries(R.cands).forEach(([id, o]) => { const c = cs.find(x => x.id === id); if (!c) return; if (o.votes) c.votes = o.votes; if (o.pct) c.pct = String(+(+o.pct).toFixed(1)); if (o.img && (!c.img || /^wp:/.test(c.img))) c.img = o.img; });
  Object.entries(R.states).forEach(([k, rec]) => {
    const s = d.map.states[k]; if (!s || s.nv) return; n++;
    if (Object.keys(rec.votes).length) { s.votes = Object.fromEntries(Object.entries(rec.votes).map(([a, b]) => [a, String(b)])); }
    if (rec.total != null) s.total = String(rec.total);
    const evs = Object.entries(rec.evs).filter(([, v]) => v > 0), sum = evs.reduce((a, [, v]) => a + v, 0);
    if (s.split && s.dist) { if (evs.length) s.w = evs.sort((a, b) => b[1] - a[1])[0][0]; }
    else if (evs.length === 1 && !s.faithless) { s.w = evs[0][0]; delete s.alloc; if (sum && !rec.ev) s.ev = sum; }
    else if (evs.length > 1) { s.alloc = Object.fromEntries(evs); s.w = evs.sort((a, b) => b[1] - a[1])[0][0]; }
    if (rec.ev && !s.split && !s.faithless && !(evs.length > 1 && sum < rec.ev)) s.ev = rec.ev;
  });
  Object.entries(R.dists).forEach(([k, ds]) => { const s = d.map.states[k]; if (!s || !s.split || !s.dist) return; Object.entries(ds).forEach(([i, rec]) => { const x = s.dist[i - 1]; if (!x) return; const e = Object.entries(rec.evs).find(([, v]) => v > 0); if (e) x.w = e[0]; if (Object.keys(rec.votes).length) x.votes = Object.fromEntries(Object.entries(rec.votes).map(([a, b]) => [a, String(b)])); }); });
  return n;
}
async function fetchArticle(label) {
  const j = await WS.wiki.q(WS.wiki.api, {action:'parse', page:WS_US.electionTitle(label), prop:'text', formatversion:'2', redirects:'1'});
  return (j.parse || {}).text || '';
}
function importProgress(total) {
  const box = document.createElement('div'); box.className = 'usr-prog';
  box.innerHTML = '<div class="usr-prog-t"></div><div class="usr-prog-b"><i></i></div><button type="button" class="ws-btn">Cancel</button>';
  document.body.appendChild(box);
  const st = {cancelled:false, step(n, label) { box.querySelector('.usr-prog-t').textContent = `Fetching from Wikipedia · ${n} of ${total}${label ? ' (' + label + ')' : ''}`; box.querySelector('i').style.width = (n / total * 100) + '%'; }, done() { box.remove(); }};
  box.querySelector('button').addEventListener('click', () => { st.cancelled = true; box.querySelector('.usr-prog-t').textContent = 'Cancelling…'; });
  st.step(0, '');
  return st;
}
WS.usImport = async (all) => {
  const u = ui(), d0 = u.page().data, list = all ? YEARS() : [curYear(d0)], got = {};
  let done = 0, fail = [];
  const prog = all ? importProgress(list.length) : null;
  if (!all) u.toast('Fetching from Wikipedia…', 2500);
  for (const label of list) {
    if (prog && prog.cancelled) break;
    try { got[label] = await fetchArticle(label); } catch (e) { fail.push(label); }
    done++; if (prog) prog.step(done, label);
  }
  const cancelled = prog && prog.cancelled; if (prog) prog.done();
  let filled = 0;
  u.commit(p => {
    const d = p.data, arch = d.archive = d.archive || {};
    Object.entries(got).forEach(([label, html]) => {
      let target = label === curYear(d) ? d : (arch[label] = arch[label] || WS_US.buildElection(label));
      try { filled += applyImport(target, parseArticle(html, target)); } catch (e) { fail.push(label); }
    });
  });
  u.toast(`${cancelled ? 'Cancelled — kept what was fetched. ' : ''}Filled ${filled} state results from Wikipedia${fail.length ? ` · could not read ${fail.join(', ')}` : ''}`, 4500);
};
/* census populations: built in (WS_US.census); this re-fetch is kept for the console only */
WS.usPop = null;
WS.usImportPop = async () => {
  const u = ui();
  try {
    u.toast('Fetching census populations from Wikipedia…', 2500);
    const j = await WS.wiki.q(WS.wiki.api, {action:'parse', page:'List of U.S. states by historical population', prop:'text', formatversion:'2', redirects:'1'});
    const doc = new DOMParser().parseFromString((j.parse || {}).text || '', 'text/html'), pop = {};
    [...doc.querySelectorAll('table')].forEach(t => { const G = grid(t); const head = G.find(r => r.filter(x => x && /^(1[789]\d0|20[0-2]0)$/.test(clean(x.td.textContent))).length >= 2); if (!head) return;
      const years = head.map(x => x && /^(1[789]\d0|20[0-2]0)$/.test(clean(x.td.textContent)) ? +clean(x.td.textContent) : null);
      G.forEach(r => { const so = r[0] && stateOf(r[0].td.textContent); if (!so || so.dist) return; years.forEach((y, c) => { if (!y || !r[c]) return; const n = numOf(r[c].td.textContent); if (n != null && n > 0) (pop[so.st] = pop[so.st] || {})[y] = n; }); }); });
    if (!Object.keys(pop).length) throw new Error('No population table found');
    WS.usPop = pop; await WS.store.put('kv', 'uspop', pop);
    u.toast(`Census populations loaded for ${Object.keys(pop).length} states`); WS.renderAll && WS.renderAll();
  } catch (e) { u.toast('Could not load populations: ' + e.message, 4000); }
};
const censusFor = (k, y) => { const P = (WS_US.census || {})[k]; if (!P) return null; const yrs = Object.keys(P).map(Number).filter(c => c <= y).sort((a, b) => b - a); return yrs.length ? {n:P[yrs[0]], y:yrs[0]} : null; };


/* states whose winning party differs from the previous election's */
function swingArrows(d) {
  const years = YEARS(), prev = years[years.indexOf(curYear(d))-1];
  return WS.usMap.stateSwings(mapView(d),prev && (d.archive?.[prev] || WS_US.buildElection(prev)));
}
function flipsOf(d) {
  const labels = YEARS(), i = labels.indexOf(curYear(d)), out = new Map(); if (i < 1) return out;
  const pl = labels[i - 1], pd = (d.archive && d.archive[pl]) || WS_US.buildElection(pl); if (!pd || !pd.map) return out;
  const partyOf = (dd, id) => { const c = (dd.candidates || []).find(x => x.id === id); return c ? PTY(c).party : ''; };
  const S = (d.map || {}).states || {}, P = pd.map.states || {};
  Object.keys(S).forEach(k => { const a = S[k], b = P[k]; if (!a || !b || a.nv || b.nv || !a.w || !b.w) return; const pa = partyOf(d, a.w), pb = partyOf(pd, b.w); if (pa && pb && pa !== pb) out.set(k, {from:pb, to:pa, prev:pl}); });
  return out;
}
function resultsTable(ctx, d) {
  ctx = periodContext(ctx,d);
  const cs = d.candidates || [], byId = Object.fromEntries(cs.map(c => [c.id, Object.assign({}, c, {party:PTY(c).party, color:PTY(c).color})]));
  const T = WS.usMap.tally(mapView(d)), S = d.map.states || {}, y = parseInt(curYear(d), 10), pal = WS.usMap.palette(ctx, mapView(d).candidates), flips = flipsOf(d);
  const order = cs.slice().sort((a, b) => (T.ev[b.id] - T.ev[a.id]) || ((U.num(b.pct) || 0) - (U.num(a.pct) || 0)));
  const last = s => U.text(s || '').trim().split(/\s+/).pop();
  const TH = WS_US.thirdsFor ? WS_US.thirdsFor(d) : [], LN = WS_US.lean ? WS_US.lean(d) : null, LR = LN ? WS_US.leanRank(d) : null;
  const ideo = c => WS_US.candIdeo ? WS_US.ideoScalar(d, WS_US.candIdeo(d, c)) : 0, byI = cs.slice().sort((a, b) => ideo(a) - ideo(b)), LDET = WS_US.leanDetail ? WS_US.leanDetail(d) : null;
  const lc = byI.length ? WS.usMap.candColor(ctx, byId[byI[0].id]) : '#36c', rc = byI.length > 1 ? WS.usMap.candColor(ctx, byId[byI[byI.length - 1].id]) : '#d33';
  const tcol = t => ctx.pcol ? ctx.pcol(t.k) : '#ccc';
  const leanCell = k => { if (!LN) return ''; const v = LN[k]; if (v == null) return '<td class="usr-lean"></td>'; const x = 50 - Math.max(-40, Math.min(40, v)) / 40 * 50, D = LDET && LDET[k], st = k.length === 2;
    const nm = st ? (WS_US.states[k] || {}).name || k : k, rk = st && LR[k] ? ` — ${LR[k]}${['th', 'st', 'nd', 'rd'][(LR[k] % 100 > 10 && LR[k] % 100 < 14) ? 0 : Math.min(LR[k] % 10, 4) % 4] || 'th'} most left of ${LR.n}` : '';
    const parts = D ? ` · economic ${WS_US.leanLabel(D.E)}, social ${WS_US.leanLabel(D.S)} · ±${D.u.toFixed(1)}` : '';
    return `<td class="usr-lean${D && D.u > 8 ? ' usr-lean-unsure' : ''}" title="${esc(`${nm}: ${Math.abs(v) < .05 ? 'even with the nation' : `${Math.abs(v).toFixed(1)} points ${v > 0 ? 'left' : 'right'} of the nation`}${rk}${parts}`)}"><span class="usr-lm" aria-hidden="true"><i style="left:${x.toFixed(1)}%"></i></span><span class="usr-lv">${WS_US.leanLabel(v)}</span></td>`; };
  const C = !!WS.usResCompact, THc = C ? [] : TH;
  const head1 = `<tr><th rowspan="2" class="usr-sort" data-ussort="name" title="Sort by state">State or<br>district</th><th rowspan="2" class="usr-sort" data-ussort="ev" title="Sort by electoral votes"><abbr title="Electoral votes">EV</abbr></th>${LN ? '<th rowspan="2" class="usr-sort" data-ussort="lean" title="Ideological lean: sort from most left- to most right-leaning (points against the nation)"><abbr title="Ideological lean — how far left or right of the nation each state voted, by the ideology of the candidates and parties it backed (not just which party won)">Ideological lean</abbr></th>' : ''}${order.map(c => `<th colspan="${C ? 1 : 3}">${esc(last(c.name))}${c.mate ? '/' + esc(last(c.mate)) : ''}<br>${esc(ctx.pname(PTY(c).party))}${pico(ctx, PTY(c).party)}</th>`).join('')}${THc.map(t => `<th colspan="2" class="usr-third">${t.n ? esc(last(String(t.n).replace(/,?\s+(Jr|Sr|II|III)\.?$/, ''))) + (t.m ? '/' + esc(last(t.m)) : '') + '<br>' : ''}${esc(t.p)}${pico(ctx, t.k)}</th>`).join('')}<th rowspan="2" class="usr-sort" data-ussort="tot" title="Sort by total votes">Total<br>votes</th>${C ? '' : '<th rowspan="2">Population<br><span class="nobold">(census)</span></th>'}</tr>`;
  const head2 = `<tr>${order.map(() => C ? '<th>Votes</th>' : '<th>Votes</th><th>%</th><th><abbr title="Electoral votes">EV</abbr></th>').join('')}${THc.map(() => '<th>Votes</th><th>%</th>').join('')}</tr>`;
  const tsum = {};
  // a published total smaller than the votes listed for the state (it happens in a few of Wikipedia's tables): flag it
  const short = (k, tot) => { const s = (d.map.states || {})[k] || {}, listed = Object.values(s.votes || {}).reduce((a, v) => a + (U.num(v) || 0), 0) + TH.reduce((a, t) => a + (t.now[k] || 0), 0);
    return tot && listed > tot + 5 ? `<sup class="usr-short" title="${esc(`The total published on Wikipedia (${U.fmtInt(tot)}) is ${U.fmtInt(listed - tot)} lower than the votes listed for this state, so percentages here add up to slightly over 100%.`)}">[note]</sup>` : ''; };
  const sum = {v:{}, e:{}, tot:0, ev:0};
  const keys = Object.keys(S).sort((a, b) => (WS_US.states[a] || {name:a}).name.localeCompare((WS_US.states[b] || {name:b}).name));
  const rows = keys.map(k => {
    const s = S[k], nm = (WS_US.states[k] || {}).name || k, base = `data.map.states.${k}`;
    const pop = s.pop ? {n:U.num(s.pop), y:s.popYear || ''} : censusFor(k, y);
    const popCell = C ? '' : `<td class="usr-n">${H.e(base + '.pop', s.pop || '', {fmt:'int', html:pop && pop.n ? U.fmtInt(pop.n) + (pop.y ? ` <small>(${pop.y})</small>` : '') : '', ph:'–'})}</td>`;
    if (s.nv && !s.votes) return `<tr data-usk="${k}" data-ev="${U.num(s.ev) || 0}" data-tot="0" data-pop="${pop && pop.n ? pop.n : 0}" data-lean="${LN && LN[k] != null ? LN[k].toFixed(2) : -999}"><th class="usr-st">${esc(nm)}</th><td>${U.num(s.ev) || ''}</td>${LN ? '<td class="usr-lean"></td>' : ''}<td colspan="${order.length * (C ? 1 : 3) + THc.length * 2 + 1}" class="usr-nv"><i>Did not vote</i></td>${popCell}</tr>`;
    const a = WS.usMap.stateAlloc(s, byId).out, votes = s.votes || {};
    const vsum = order.reduce((t, c) => t + (U.num(votes[c.id]) || 0), 0), tot = U.num(s.total) || vsum;
    if (!s.nv) sum.ev += U.num(s.ev) || 0; sum.tot += tot || 0;
    const cells = order.map(c => { const v = U.num(votes[c.id]), e = a[c.id] || 0, win = s.w === c.id;
      sum.v[c.id] = (sum.v[c.id] || 0) + (v || 0); sum.e[c.id] = (sum.e[c.id] || 0) + e;
      const bg = win ? ` style="background:${WS.usMap.lighten(pal[c.id] || WS.usMap.candColor(ctx, byId[c.id]), .55)}"` : '';
      return `<td class="usr-n"${bg}>${H.e(`${base}.votes.${c.id}`, votes[c.id] || '', {fmt:'int', html:v != null ? U.fmtInt(v) : '', ph:'–'})}</td>${C ? '' : `<td class="usr-n"${bg}>${v != null && tot ? (v / tot * 100).toFixed(2) + '%' : ''}</td><td${bg}>${e || (win || v != null ? '–' : '')}</td>`}`; }).join('');
    const tcells = THc.map(t => { const v = t.now[k]; if (v) tsum[t.id] = (tsum[t.id] || 0) + v; return `<td class="usr-n">${v ? U.fmtInt(v) : '–'}</td><td class="usr-n">${v && tot ? (v / tot * 100).toFixed(2) + '%' : ''}</td>`; }).join('');
    return `<tr data-usk="${k}" data-ev="${U.num(s.ev) || 0}" data-tot="${tot || 0}" data-pop="${pop && pop.n ? pop.n : 0}" data-lean="${LN && LN[k] != null ? LN[k].toFixed(2) : -999}"><th class="usr-st"><a href="https://en.wikipedia.org/wiki/${esc(y >= 1900 ? `${curYear(d).replace(/ /g, '_')}_United_States_presidential_election_in_${(WS_US.states[k] || {}).article || k}` : (WS_US.states[k] || {}).article || k)}">${esc(nm)}</a>${s.split ? '<sup>†</sup>' : ''}${flips.has(k) ? ` <span class="usr-flip" title="Flipped from ${esc(ctx.pname(flips.get(k).from))} in ${esc(flips.get(k).prev)}">⇄</span>` : ''}${s.nv ? ' <small><i>(electoral votes not counted)</i></small>' : ''}</th><td>${U.num(s.ev) || 0}</td>${leanCell(k)}${cells}${tcells}<td class="usr-n">${H.auto(base + '.total', vsum ? U.fmtInt(vsum) : '', s.total ? U.fmtInt(U.num(s.total)) : '', s.total ? U.fmtInt(U.num(s.total)) : (vsum ? U.fmtInt(vsum) : ''))}${short(k, tot)}</td>${popCell}</tr>`
      + (s.split && s.dist ? s.dist.map((x, i) => `<tr class="usr-dist"><th class="usr-st">${esc(WS.usMap.distLabel(k, i))}</th><td>1</td>${leanCell(`${k}-${String(i + 1).padStart(2, '0')}`)}${order.map(c => `<td class="usr-n">${x.votes && x.votes[c.id] ? U.fmtInt(U.num(x.votes[c.id])) : ''}</td>${C ? '' : `<td></td><td>${x.w === c.id ? '1' : ''}</td>`}`).join('')}${THc.map(() => '<td></td><td></td>').join('')}<td></td>${C ? '' : '<td></td>'}</tr>`).join('') : '');
  }).join('');
  const totRow = `<tr class="usr-tot"><th>Total</th><th>${sum.ev}</th>${LN ? '<th></th>' : ''}${order.map(c => `<th class="usr-n">${sum.v[c.id] ? U.fmtInt(sum.v[c.id]) : ''}</th>${C ? '' : `<th class="usr-n">${sum.v[c.id] && sum.tot ? (sum.v[c.id] / sum.tot * 100).toFixed(2) + '%' : ''}</th><th>${T.ev[c.id] || 0}</th>`}`).join('')}${THc.map(t => `<th class="usr-n">${tsum[t.id] ? U.fmtInt(tsum[t.id]) : ''}</th><th class="usr-n">${tsum[t.id] && sum.tot ? (tsum[t.id] / sum.tot * 100).toFixed(2) + '%' : ''}</th>`).join('')}<th class="usr-n">${sum.tot ? U.fmtInt(sum.tot) : ''}</th>${C ? '' : '<th></th>'}</tr>`;
  const tools = `<div class="usr-tools ws-edit-only"><button type="button" class="ws-btn" data-usimport="one">Fill ${esc(curYear(d))} from Wikipedia</button><button type="button" class="ws-btn" data-usimport="all">Fill every year from Wikipedia</button><span class="ws-note">Popular votes, totals and electoral votes by state come from each election’s Wikipedia article.${LN ? ' <b>Ideological lean</b> compares each state with the nation, weighting every candidate’s and party’s vote by its ideology (set these in Scenario &amp; swing).' : ''}</span></div>`;
  const compactBtn = `<div class="usr-view ws-noexport"><button type="button" class="ws-mini" data-usr-compact aria-pressed="${WS.usResCompact ? 'true' : 'false'}">${WS.usResCompact ? 'Show all columns' : 'Compact view'}</button><span class="ws-note">${WS.usResCompact ? 'Votes and lean only' : ''}</span></div>`;
  return `<div class="usres" data-export="table"><h2 class="usr-h">Results by state</h2>${d.resultsBars ? voteBars(ctx,d,T) : ''}${tools}${compactBtn}<div class="usr-scroll"><table class="wikitable usr-table${WS.usResCompact ? ' usr-compact' : ''}" style="--ul:${esc(lc)};--ur:${esc(rc)}"><tbody>${head1}${head2}${rows}${totRow}</tbody></table></div></div>`;
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-usimport]'); if (b) { e.preventDefault(); return WS.usImport(b.dataset.usimport === 'all'); }
  if (e.target.closest('[data-uspop]')) { e.preventDefault(); return WS.usImportPop(); }
});
document.addEventListener('change', e => { const s = e.target.closest('[data-usyear]'); if (s && s.value) WS.usSwitchYear(s.value); });
document.addEventListener('click', e => { const b = e.target.closest('[data-us-addreal]'); if (!b) return; e.preventDefault();
  const u = ui(), d = u.page().data, tot = U.num(d.totalVotes) || 0, ctx = WS.ctx(u.profile());
  const TH = (WS_US.thirdsFor(d) || []).filter(t => t.n).map(t => [t, Object.values(t.now || {}).reduce((a, x) => a + x, 0)]).sort((a, z) => z[1] - a[1]);
  u.menuSheet('Add a candidate from this election', TH.map(([t, n]) => ['@add ' + t.n + '\n' + [ctx.pname(t.k) || t.p, tot ? (n / tot * 100).toFixed(2) + '% of the vote' : '', Object.keys(t.now || {}).length + ' states'].filter(Boolean).join(' · '), () => WS.usAddThird(t.id)]), b); });
document.addEventListener('click', e => { const b = e.target.closest('[data-usyear-step]'); if (b && b.dataset.usyearStep) { e.preventDefault(); WS.usSwitchYear(b.dataset.usyearStep); } });
try { WS.usResCompact = localStorage.getItem('ws-usres-compact') === '1'; } catch (e) {}
document.addEventListener('click', e => { const b = e.target.closest('[data-usr-compact]'); if (!b) return; e.preventDefault(); WS.usResCompact = !WS.usResCompact; try { localStorage.setItem('ws-usres-compact', WS.usResCompact ? '1' : '0'); } catch (er) {} WS.ui.rerender(); });
WS.usTest = {parseArticle, applyImport, flipsOf};

/* ---- moving between elections: infobox ← → links, arrow keys, jumps from the list of presidents ---- */
const yearOfText = txt => { const s = String(txt || '').replace(/\s+/g, ' ').trim(); return YEARS().find(l => l === s || l === s.replace('-', '–')) || ''; };
document.addEventListener('click', e => {
  if (document.body.classList.contains('ws-editing') || !WS.ui) return;
  const a = e.target.closest('.wpib-us .wnav a'); if (a) { const l = yearOfText(a.textContent); if (l) { e.preventDefault(); WS.usSwitchYear(l); window.scrollTo(0, 0); } return; }
  const j = e.target.closest('[data-uselec]');
  if (j) { e.preventDefault(); const pg = ui().profile().pages.find(p => p.type === 'uspres'); if (!pg) return; const lab = yearOfText(j.dataset.uselec); ui().goPage(pg.id); if (lab) setTimeout(() => { if (curYear(ui().page().data) !== lab) WS.usSwitchYear(lab); }, 0); return; }
  const k = e.target.closest('[data-uslist]');
  if (k) { e.preventDefault(); const pg = ui().profile().pages.find(p => p.type === 'pmlist' && p.data && /president/i.test(p.title || '')) || ui().profile().pages.find(p => p.type === 'pmlist'); if (!pg) return; ui().goPage(pg.id); const nm = k.dataset.uslist; setTimeout(() => { const row = [...document.querySelectorAll('.ws-pmt tr[data-line]')].find(r => nm && r.textContent.includes(nm)); if (row) row.scrollIntoView({block:'center'}); }, 60); }
});
document.addEventListener('keydown', e => {
  if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
  if (!document.querySelector('.wpib-us') || e.target.closest('input,textarea,select,[contenteditable="true"],[contenteditable=""]') || document.querySelector('#ws-layer > *') || !WS.ui) return;
  const i = YEARS().indexOf(curYear(ui().page().data)), n = YEARS()[i + (e.key === 'ArrowLeft' ? -1 : 1)];
  if (n) { e.preventDefault(); WS.usSwitchYear(n); }
});

/* ---- results table: sort by state / EV / total votes (click again to reverse) ---- */
WS.usSort = null;
function applySort() {
  const sort = WS.usSort, tb = document.querySelector('.usr-table tbody'); if (!tb) return;
  tb.querySelectorAll('.usr-sort').forEach(h => h.removeAttribute('data-dir'));
  if (!sort) return;
  const head = tb.querySelector(`[data-ussort="${sort.key}"]`); if (head) head.dataset.dir = sort.dir > 0 ? 'asc' : 'desc';
  const groups = []; [...tb.children].forEach(r => { if (r.dataset.usk) groups.push([r]); else if (r.classList.contains('usr-dist') && groups.length) groups[groups.length - 1].push(r); });
  const tot = tb.querySelector('.usr-tot'), val = g => sort.key === 'name' ? g[0].querySelector('.usr-st').textContent.trim().toLowerCase() : +g[0].dataset[sort.key] || 0;
  groups.sort((a, b) => { const x = val(a), y = val(b); return (x < y ? -1 : x > y ? 1 : 0) * sort.dir; });
  groups.forEach(g => g.forEach(r => tb.insertBefore(r, tot)));
}
document.addEventListener('click', e => {
  const h = e.target.closest('.usr-sort'); if (!h || e.target.closest('a,[contenteditable]')) return;
  const key = h.dataset.ussort; WS.usSort = WS.usSort && WS.usSort.key === key ? {key, dir:-WS.usSort.dir} : {key, dir:key === 'name' ? 1 : -1};
  applySort();
});

/* ---- side tab extras for election pages: year jump, flipped-state outlines, map zoom ---- */
WS.usMap.zoom = 1; WS.usMap.showFlips = false;
document.addEventListener('click', e => {
  const f = e.target.closest('[data-usflips]'); if (f) { WS.usMap.showFlips = !WS.usMap.showFlips; f.setAttribute('aria-pressed', WS.usMap.showFlips); WS.renderAll && WS.renderAll(); return; }
  const z = e.target.closest('[data-uszoom]'); if (z) { const v = z.dataset.uszoom; WS.usMap.zoom = v === '0' ? 1 : Math.max(1, Math.min(4, WS.usMap.zoom + (v === '+' ? .5 : -.5))); document.querySelectorAll('.usmap-wrap').forEach(w => w.style.setProperty('--usz', WS.usMap.zoom)); }
});
function syncSide() {
  const box = document.getElementById('ws-sidetab-us'); if (!box) return;
  const on = !!document.querySelector('.wpib-us'); box.hidden = !on;
  if (on && WS.ui) { const sel = document.getElementById('ws-sidetab-year'); if (sel) { if (!sel.options.length) sel.innerHTML = YEARS().map(l => `<option>${esc(l)}</option>`).join(''); sel.value = curYear(ui().page().data); } const fb = box.querySelector('[data-usflips]'); if (fb) fb.setAttribute('aria-pressed', !!WS.usMap.showFlips); }
  applySort();
}
{ const art = document.getElementById('ws-article'); if (art) { let q = 0; new MutationObserver(() => { if (q) return; q = requestAnimationFrame(() => { q = 0; syncSide(); }); }).observe(art, {childList:true}); } }

/* candidate menu */

/* ---------------- swap buttons: nominee, running mate, home states ---------------- */

/* ---------------- look a person up on Wikipedia: party at a given year, home state, last office ---------------- */
const STNAMES = () => Object.entries(WS_US.states).map(([k, v]) => [k, v.name]).filter(([k]) => k !== 'DC').sort((a, b) => b[1].length - a[1].length);
const stateIn = t => { t = U.text(t || ''); for (const [k, n] of STNAMES()) if (new RegExp('\\b' + n.replace(/\./g, '\\.') + '\\b').test(t)) return k; return /Washington,? D\.?C\.?/.test(t) ? 'DC' : ''; };
function usPartyKey(str) {
  const all = WS.parties.all(ui().profile()), s = U.text(str || '').toLowerCase(); if (!s) return '';
  const keys = Object.keys(all).sort((a, b) => (all[b].name || '').length - (all[a].name || '').length);
  return keys.find(k => all[k].name && s.includes(all[k].name.toLowerCase())) || keys.find(k => all[k].full && s.includes(all[k].full.toLowerCase())) || (/independent/.test(s) ? 'ind' : '');
}
function partyAt(raw, year) {
  const parts = WS.wt.clean(raw || '').split(/<br>|;/).map(x => U.text(x).trim()).filter(Boolean); if (!parts.length) return '';
  const y = parseInt(year, 10) || 9999, rng = p => { const ys = (p.match(/\b(1[789]\d\d|20\d\d)\b/g) || []).map(Number); const pre = /\b(before|until|to)\b/i.test(p), post = /\b(after|since|from)\b/i.test(p), present = /present/i.test(p);
    if (!ys.length) return null; if (pre && ys.length === 1) return [0, ys[0]]; if ((post || present) && ys.length === 1) return [ys[0], 9999]; return [ys[0], ys[1] || (present ? 9999 : ys[0])]; };
  const hit = parts.find(p => { const r = rng(p); return r && y >= r[0] && y <= r[1]; }); if (hit) return usPartyKey(hit);
  const before = parts.map(p => [p, rng(p)]).filter(([, r]) => r && r[0] <= y).sort((a, b) => b[1][0] - a[1][0])[0];
  return usPartyKey(before ? before[0] : parts.find(p => usPartyKey(p)) || parts[0]);
}
// A dated roster entry can still supply a title when Wikipedia is unavailable.
function rosterRole(name, year) {
  const k = nameKey(name), y = parseInt(year,10);
  if (!k) return '';
  for (const label of [...WS_US.electionLabels].reverse()) {
    if (parseInt(label,10) > y) continue;
    const rows = WS_US.roles?.[label] || [], people = WS_US.elections[label]?.cands || [];
    for (let i = 0; i < people.length; i++) {
      for (const j of [0,1]) {
        const title = rows[i]?.[j];
        if (!title || nameKey(people[i][2*j]) !== k) continue;
        if (+label === y || /^Former /i.test(title)) return title;
        if (/Governor|Senator|Representative|Secretary|Mayor|Ambassador|Attorney General|Speaker/i.test(title)) return title + ' (' + label + ')';
      }
    }
  }
  return '';
}
WS.usPerson = async (title, year) => {
  const src = await WS.wiki.wikitext(title);
  // Some sitting officials have a scheduled departure recorded as a date-only comment.
  const dated = src.replace(/(\|\s*term[_ ]end\d*\s*=\s*)<!--\s*([A-Za-z]+ \d{1,2}, 20\d\d)\s*-->/gi,'$1$2');
  const ib = WS.wt.infobox(dated.replace(/<!--[\s\S]*?-->/g,''));
  if (!ib) return {};
  const P = ib.params, y = parseInt(year, 10) || 9999, out = {};
  out.party = partyAt(P.party, y);
  const {role,rows:prior} = WS.usOffices(P,y);
  out.role = role;
  out.offices = prior.map(o=>o.title);
  if (!role && !Object.keys(P).some(k => /^term[ _]?start/.test(k))) {
    const occupation = U.text(WS.wt.clean(P.occupation || P.profession || '').split(/<br>|;|,/)[0]).trim();
    if (occupation && occupation.length < 65 && !/^politician$/i.test(occupation))
      out.role = occupation[0].toUpperCase() + occupation.slice(1);
  }
  for (const o of prior) { const k = stateIn(o.t) || stateIn(o.j); if (k) { out.code = k; break; } }
  if (!out.code) out.code = stateIn(WS.wt.clean(P.state || '')) || stateIn(WS.wt.clean(P.residence || '')) || stateIn(WS.wt.clean(P.birth_place || ''));
  if (out.code) out.home = (WS_US.states[out.code] || {}).name || '';
  const by = (WS.wt.clean(P.birth_date || '').match(/\b(1[6789]\d\d|20\d\d)\b/) || [])[0], dy = (WS.wt.clean(P.death_date || '').match(/\b(1[6789]\d\d|20\d\d)\b/) || [])[0];
  if (by) out.life = dy ? `${by}–${dy}` : `b. ${by}`;
  return out;
};
WS.usRosterAll = () => { const fk = n => U.text(n).toLowerCase().replace(/\s+/g, ' ').trim(), base = usRoster().slice(), have = new Set(base.map(r => fk(r.name))), pg = (ui().profile().pages || []).find(p => p.type === 'pmlist');
  ((pg && pg.data.lines) || []).forEach(l => [[l.pm, l.party], [l.dep, l.depParty]].forEach(([p, pa]) => { const n = U.text((p || {}).name || ''); if (n && !have.has(fk(n))) { have.add(fk(n)); base.push({name:n, party:(pa || {}).party, home:((WS_US.states[(p || {}).state] || {}).name) || '', year:(String(l.start || '').match(/\d{4}/) || [''])[0]}); } }));
  return base.sort((a, z) => a.name.localeCompare(z.name)); };
let USROSTER = null;
function usRoster() {
  if (USROSTER) return USROSTER;
  const m = new Map(), put = (name, o) => { if (!name) return; const k = U.text(name).toLowerCase().replace(/\s+/g, ' ').trim(), cur = m.get(k); if (!cur) m.set(k, Object.assign({name}, o)); else Object.keys(o).forEach(x => { if (o[x] && !cur[x]) cur[x] = o[x]; }); };
  Object.entries(WS_US.elections || {}).forEach(([y, e]) => (e.cands || []).forEach((c, i) => {
    const row = (((WS_US.roles || {})[y]) || [])[i] || [];
    put(c[0], {party:c[1], home:c[3], year:y}); put(c[2], {party:c[1], home:row[2], year:y});
  }));
  // Preserve the general-election defaults for people who ran in several cycles.
  for (const r of WS_US.primaryCandidates) {
    if (!m.has(r.name.toLowerCase())) put(r.name,r);
  }
  return USROSTER = [...m.values()].sort((a, b) => a.name.localeCompare(b.name));
}
const wpImg = name => 'wp:' + name.replace(/ /g, '_');
WS.usSwap = (path, anchor) => {
  const u = ui(), [cp, what] = path.split('#'), pg = u.page(), d = pg.data, c = U.get(pg, cp); if (!c) return;
  if (what === 'role' || what === 'mateRole') return chooseOffice(cp,c,what === 'mateRole');
  if (what === 'home' || what === 'mateHome') {
    const field = what === 'home' ? 'home' : 'mateHome';
    const P = WS.usMap.PATHS, curN = U.text(c[field] || ''), names = Object.entries(WS_US.states);
    const b = u.picker(what === 'home' ? 'Swap home state' : 'Swap running mate home state', `<div class="us-pickmap"><svg viewBox="0 0 960 559" role="img" aria-label="Map of the United States: tap a state"><defs></defs><g class="usbase" fill="#dfe3e8" stroke="#fff" stroke-width="1" pointer-events="none">${Object.keys(P).filter(k => WS_US.states[k] || k === 'DC').map(k => `<path d="${P[k]}"/>`).join('')}</g><g class="usshapes" stroke="#fff" stroke-width="1" stroke-linejoin="round">${Object.keys(P).filter(k => WS_US.states[k] || k === 'DC').map(k => `<path data-k="${k}" d="${P[k]}" fill="transparent"><title>${esc((WS_US.states[k] || {}).name || k)}</title></path>`).join('')}</g></svg></div><div class="us-pickinfo ws-note" data-info>Tap a state</div><input class="ws-in" data-q placeholder="Search states…" aria-label="Search states"><ul class="us-chips" data-r></ul>`);
    const svg = b.querySelector('svg'), defs = svg.querySelector('defs'), q = b.querySelector('[data-q]'), R = b.querySelector('[data-r]'), info = b.querySelector('[data-info]');
    svg.querySelectorAll('path[data-k]').forEach(p => { const k = p.dataset.k, st = homeState((WS_US.states[k] || {}).name); if (!st || !st.flag) return; const bb = p.getBBox(); if (!bb.width) return;
      const pat = document.createElementNS('http://www.w3.org/2000/svg', 'pattern'); pat.setAttribute('id', 'pk-' + k); pat.setAttribute('patternUnits', 'userSpaceOnUse'); ['x', 'y', 'width', 'height'].forEach(a => pat.setAttribute(a, bb[a]));
      const im = document.createElementNS('http://www.w3.org/2000/svg', 'image'); im.setAttribute('href', st.flag); im.setAttribute('x', 0); im.setAttribute('y', 0); im.setAttribute('width', bb.width); im.setAttribute('height', bb.height); im.setAttribute('preserveAspectRatio', 'xMidYMid slice'); pat.appendChild(im); defs.appendChild(pat); p.setAttribute('fill', `url(#pk-${k})`); });
    const mark = () => svg.querySelectorAll('path[data-k]').forEach(p => { const n = (WS_US.states[p.dataset.k] || {}).name; p.setAttribute('stroke', n === curN ? '#c00' : ''); p.setAttribute('stroke-width', n === curN ? 3 : ''); });
    const draw = () => { const t = q.value.trim().toLowerCase(); R.innerHTML = names.filter(([k, v]) => !t || v.name.toLowerCase().includes(t) || k.toLowerCase() === t).map(([k, v]) => `<li tabindex="0" data-n="${esc(v.name)}" title="${esc(v.name)}" class="${v.name === curN ? 'on' : ''}">${sflag(v.name)}${k}</li>`).join('') || '<li class="ws-note">No match</li>'; svg.querySelectorAll('path[data-k]').forEach(p => { const v = WS_US.states[p.dataset.k]; p.style.opacity = !t || (v && (v.name.toLowerCase().includes(t) || p.dataset.k.toLowerCase() === t)) ? 1 : .25; }); };
    const pick = n => { u.closeLayer(); u.commit(p => { const t = U.get(p, cp); t[field] = n; if (field === 'home') t.homeLink = ''; }); u.toast('Set to ' + n); };
    svg.addEventListener('click', e => { const p = e.target.closest('path[data-k]'); if (!p) return; const n = (WS_US.states[p.dataset.k] || {}).name; if (n) pick(n); });
    svg.addEventListener('pointerover', e => { const p = e.target.closest('path[data-k]'); if (p) info.textContent = (WS_US.states[p.dataset.k] || {}).name || p.dataset.k; });
    R.addEventListener('click', e => { const li = e.target.closest('[data-n]'); if (li) pick(li.dataset.n); });
    q.addEventListener('input', draw); q.addEventListener('keydown', e => { if (e.key === 'Enter') { const li = R.querySelector('[data-n]'); if (li) pick(li.dataset.n); } });
    mark(); draw(); info.textContent = curN ? 'Current: ' + curN : 'Tap a state';
    return;
  }
  const mate = what === 'mate', yr = curYear(d);
  const current = U.text(mate ? c.mate : c.name) || '';
  const preferred = (mate && c.matePty?.party) || PTY(c).party;
  const pins = WS_US.primaryCandidates.filter(r => r.year === String(yr));
  const parties = [...new Set(pins.map(r => r.party))];
  const first = parties.indexOf(preferred);
  if (first > 0) parties.unshift(...parties.splice(first,1));
  const context = WS.ctx(u.profile());
  const year = parseInt(yr,10);
  const heading = year < 1804 ? 'electoral votes' : year < 1832 ? 'nominations' :
    year < 1912 ? 'conventions' : year === 2028 ? 'prospective field' : 'primaries';
  const pinned = pins.length ? `<div class="us-pins">
    <strong>Pinned candidates · ${esc(yr)} ${heading}</strong>
    ${parties.map((party,i) => `<details name="us-primary" ${i ? '' : 'open'}>
      <summary><span style="border-color:${esc(context.pcol(party))}">${esc(context.pname(party))}</span></summary>
      <div>${pins.map((r,j) => party !== r.party ? '' : `<button type="button" data-pin="${j}">${esc(r.name)}<small>${esc([r.home,r.status].filter(Boolean).join(' · '))}</small></button>`).join('')}</div>
    </details>`).join('')}
  </div>` : '';
  const b = u.picker(mate ? 'Swap running mate' : 'Swap nominee', `<input class="ws-in" data-q value="${pinned ? '' : esc(current)}" placeholder="Search people…" aria-label="Search people">
    ${pinned}<div data-local hidden><div class="ws-note">Candidates and running mates in the studio</div><ul class="ws-list" data-r></ul></div>
    <div data-online hidden><div class="ws-note">Wikipedia</div><ul class="ws-list" data-w></ul></div>`);
  // Search the active cycle first, including when a person changed parties or states.
  const roster = [...pins, ...usRoster().filter(r => !pins.some(p => p.name === r.name))];
  const q = b.querySelector('[data-q]'), R = b.querySelector('[data-r]'), W = b.querySelector('[data-w]'); let seq = 0;
  let touching = false; const pend = new Map(); const put = (box, html) => { if (box.dataset.h === html) return; if (touching) return pend.set(box, html); box.dataset.h = html; box.innerHTML = html; };
  b.addEventListener('pointerdown', () => { touching = true; }, true); const rel = () => setTimeout(() => { touching = false; pend.forEach((h, x) => put(x, h)); pend.clear(); }, 350); b.addEventListener('pointerup', rel, true); b.addEventListener('pointercancel', rel, true);
  const run = U.debounce(async () => {
    const s = q.value.trim().toLowerCase(), my = ++seq, ro = roster;
    const hits = s ? ro.filter(r => r.name.toLowerCase().includes(s)).slice(0, 10) : ro.filter(r => r.year === yr && !pins.includes(r)).slice(0, 10);
    R.parentElement.hidden = !s && !hits.length;
    W.parentElement.hidden = s.length < 2;
    put(R, hits.map(r => `<li tabindex="0" data-ri="${ro.indexOf(r)}"><span>${esc(r.name)} <small>${esc([context.pname(r.party), r.home, r.year].filter(Boolean).join(' · '))}</small></span></li>`).join('') || '<li class="ws-note">No match in the studio</li>');
    if (s.length < 2) { put(W, ''); return; }
    try { const res = await WS.wiki.search(q.value.trim(), 6); if (my !== seq) return; put(W, res.map(r => `<li tabindex="0" data-wt="${esc(r.title)}"><span>${esc(r.title)} <small>${esc(r.desc || '')}</small></span></li>`).join('') || '<li class="ws-note">No Wikipedia results</li>'); }
    catch (e) { W.innerHTML = `<li class="ws-err">Wikipedia search unavailable</li>`; }
  }, 220);
  const panel = b.querySelector('.us-pins');
  q.addEventListener('input', () => {
    if (panel) panel.hidden = !!q.value.trim();
    run();
  });
  run();
  if (!panel || !matchMedia('(pointer: coarse)').matches) setTimeout(() => { q.focus(); q.select(); }, 30);
  const recent = WS.recent('people');
  if (recent.length) {
    const row = document.createElement('div');
    row.className = 'ws-recent';
    row.innerHTML = 'Recent '+recent.map((x,i)=>`<button class="ws-mini" data-person="${i}">${esc(x.name)}</button>`).join('');
    row.onclick = e => { if (e.target.dataset.person) apply(recent[e.target.dataset.person]); };
    (panel || q).after(row);
  }
  const apply = async (p0) => {
    WS.recent('people',{name:p0.name,title:p0.title,party:p0.party,home:p0.home,unlinked:p0.unlinked});
    u.closeLayer();
    const known = futurePerson(yr, p0.name);
    if (known) p0 = {...p0, ...known};
    else if (!p0.unlinked && (!p0.party || !p0.home || !prevOffice(p0.name, yr))) { u.toast('Looking up ' + p0.name + '…'); try { const L = await WS.usPerson(p0.title || p0.name, yr); p0 = Object.assign({}, p0, {party:p0.party || L.party, home:p0.home || L.home, role:L.role}); } catch (x) {} }
    if (u.page()!==pg || U.get(pg,cp)!==c) return;
    u.commit(pp => {
      const t = U.get(pp, cp), link = p0.unlinked ? '' : (p0.title || p0.name).replace(/ /g, '_'), role = prevOffice(p0.name, yr) || p0.role || rosterRole(p0.name, yr) || ' ';
      if (mate) {
        t.mate = p0.name; t.mateLink = link; t.mateRole = role; t.mateHome = p0.home || ' ';
        if (p0.party) t.matePty = {party:p0.party, color:''};
      } else {
        t.name = p0.name; t.link = link; t.img = link ? wpImg(link) : ''; t.role = role; t.home = p0.home || ''; t.homeLink = '';
        if (p0.party) t.pty = {party:p0.party, color:''};
      }
    });
    u.toast('Swapped in ' + p0.name + (p0.party && p0.home ? '' : ' — check ' + [p0.party ? '' : 'party', p0.home ? '' : 'home state'].filter(Boolean).join(' and ')));
  };
  panel?.addEventListener('click', e => {
    const button = e.target.closest('[data-pin]');
    if (button) apply(pins[+button.dataset.pin]);
  });
  R.addEventListener('click', e => { const li = e.target.closest('[data-ri]'); if (li) apply(roster[+li.dataset.ri]); });
  W.addEventListener('click', e => { const li = e.target.closest('[data-wt]'); if (li) apply({name:li.dataset.wt.replace(/\s*\(.*\)$/, ''), title:li.dataset.wt}); });
};

/* "Various [show]" running mates: a Wikipedia-style collapsible list of running mates and the states that backed each */
function variousHTML(c, cp) {
  const ms = c.mates || [], ed = S_EDIT();
  const items = ms.map((m, k) => { const mp = `${cp}.mates.${k}`;
    return `<li>${ed ? H.e(mp + '.name', m.name, {ph:'Running mate'}) : linkOr(mp + '.name', m.name, m.link || (m.name ? U.text(m.name).replace(/ /g, '_') : ''), 'Running mate')}${ed || m.states ? ` <small>(${H.e(mp + '.states', m.states || '', {ph:'states'})})</small>` : ''}${ed ? ` <button type="button" class="ws-mini ws-edit-only" data-usvar="rm|${cp}|${k}" aria-label="Remove">✕</button>` : ''}</li>`; }).join('');
  return `<div class="us-var${ed ? ' open' : ''}"><span class="us-var-h">Various <a href="#" class="us-var-t" data-usvar-toggle>[${ed ? 'hide' : 'show'}]</a></span><ul class="us-var-l">${items || (ed ? '' : '<li>–</li>')}</ul>${ed ? `<button type="button" class="ws-add ws-edit-only" data-usvar="add|${cp}">+ Running mate</button>` : ''}</div>`;
}
document.addEventListener('click', e => {
  const t = e.target.closest('.us-var-t'); if (t) { e.preventDefault(); const box = t.closest('.us-var'); box.classList.toggle('open'); t.textContent = box.classList.contains('open') ? '[hide]' : '[show]'; return; }
  const b = e.target.closest('[data-usvar]'); if (!b) return; e.preventDefault(); const [act, cp, k] = b.dataset.usvar.split('|');
  ui().commit(p => { const c = U.get(p, cp); c.mates = c.mates || []; if (act === 'add') c.mates.push({name:'', states:''}); if (act === 'rm') c.mates.splice(+k, 1); });
});
async function chooseOffice(path,c,mate) {
  const u = ui(), d = u.page().data, year = curYear(d), field = mate?'mateRole':'role';
  const name = U.text(mate?c.mate:c.name), link = mate?c.mateLink:c.link;
  const b = u.modal('Position of '+esc(name),`<label>Position at the election<select class="ws-in" data-office></select></label>
    <p class="ws-note" role="status">Checking Wikipedia…</p><button class="ws-btn ws-primary" data-apply>Apply</button>`);
  const select = b.querySelector('select'), note = b.querySelector('[role=status]');
  function draw(info={}) {
    const best = roleSeed(d,c,field) || info.role || rosterRole(name,year);
    const items = [...new Set([best,c[field],info.role,...(info.offices || [])].filter(v=>v && v.trim()))];
    select.replaceChildren(...items.map(t=>new Option(U.text(t)+(t===best?' (recommended)':''),t)),new Option('Hide position',' '));
    if (c[field] && items.includes(c[field])) select.value = c[field];
    if (c[field] === ' ') select.value = ' ';
  }
  draw();
  select.onchange = () => select.dataset.changed = 1;
  b.querySelector('[data-apply]').onclick = () => {
    if (U.get(u.page(),path)===c) u.setPath(path+'.'+field,select.value);
    u.closeLayer();
  };
  try {
    const info = await WS.usPerson((link || name).replace(/_/g,' '),year);
    const chosen = select.value;
    draw(info);
    if (select.dataset.changed) select.value = chosen;
    note.textContent = 'Only positions held by the election date are included.';
  } catch { note.textContent = 'Wikipedia unavailable. Showing saved positions.'; }
}
WS.usCandMenu = (path, anchor) => {
  const u = ui(), pg = u.page(), {arr, idx} = (p => { const k = p.lastIndexOf('.'); return {arr:p.slice(0, k), idx:+p.slice(k + 1)}; })(path);
  const a = U.get(pg, arr) || [], c = a[idx];
  const acts = [['Party & colour…', () => u.partyPicker(path + '.pty', anchor)], ['Map colour…', () => u.partyPicker(path, anchor, {headerOnly:true, key:'mapColor'})]];
  for (const mate of [false,true]) if (mate ? c.mate && !c.mateVarious : c.name)
    acts.push(['Choose '+(mate?'running mate':'nominee')+' position…',()=>chooseOffice(path,c,mate)], ['@reset Refresh ' + (mate ? 'running mate' : 'nominee') + ' role', () => autoRole(pg.id, c.id, mate, true)]);
  if (c.mapColor) acts.push(['@reset Party map colour', () => u.setPath(path + '.mapColor', undefined)]);
  if (c.evOv) acts.push(['@reset Electoral votes from the map', () => u.setPath(path + '.evOv', '')]);
  if (c.carriedOv) acts.push(['@reset States carried from the map', () => u.setPath(path + '.carriedOv', '')]);
  if (c.role || c.mateRole || c.mateHome || c.matePty) acts.push(['@reset Reset roles, mate party & home state to defaults', () => u.commit(p => { const t = U.get(p, path); delete t.role; delete t.mateRole; delete t.mateHome; delete t.matePty; })]);
  acts.push([c.mateVarious ? 'Running mate: single person' : 'Running mate: Various (by state)', () => u.commit(p => { const t = U.get(p, path); if (t.mateVarious) { t.mateVarious = false; } else { t.mateVarious = true; if (!t.mates || !t.mates.length) t.mates = [{name:U.text(t.mate || ''), link:t.mateLink || '', states:''}, {name:'', states:''}]; } })]);
  acts.push(['@arrowL Move left', () => u.moveItem(arr, idx, idx - 1), idx === 0], ['@arrowR Move right', () => u.moveItem(arr, idx, idx + 1), idx >= a.length - 1]);
  acts.push(['@trash Remove candidate', () => { const id = c.id; u.commit(p => { const L = U.get(p, arr); L.splice(idx, 1); const live = L.map(x => x.id);
      // their votes leave with them (the state total stays, as other votes); a state they won goes to whoever now leads there
      const lead = v => live.filter(x => U.num((v || {})[x]) != null).sort((a, z) => U.num(v[z]) - U.num(v[a]))[0] || '';
      Object.values(p.data.map.states || {}).forEach(s => { if (s.votes && id in s.votes) { s.votes = Object.assign({}, s.votes); delete s.votes[id]; } if (s.w === id) s.w = lead(s.votes);
        (s.dist || []).forEach(z => { if (z.votes && id in z.votes) { z.votes = Object.assign({}, z.votes); delete z.votes[id]; } if (z.w === id) z.w = lead(z.votes); }); if (s.faithless && s.faithless.to === id) delete s.faithless; });
      if (p.data.sw && p.data.sw.cand) { p.data.sw.cand = Object.assign({}, p.data.sw.cand); delete p.data.sw.cand[id]; } }); }, a.length < 2, true]);
  u.menuSheet(U.text(c.name) || 'Candidate', acts, anchor);
};

/* ---------------- a nominee or running mate typed in by hand: look up the italic line above the name ---------------- */
const PLACEHOLDER = /^(new candidate|candidate|running mate|.*\bnominee)$/i;
const realSeedFor = (d, i, mate) => { const e = (WS_US.elections || {})[curYear(d)], row = e && (e.cands || [])[i]; return row ? nameKey(row[mate ? 2 : 0]) : ''; };
const ROLE_PENDING = new Set();
async function autoRole(pageId, cid, mate, refresh = false) {
  const current = ui().page()?.data;
  if (!current) return;
  const slot = current.candidates?.find(x => x.id === cid);
  const u = ui(), key = JSON.stringify([pageId,curYear(current),cid,mate,mate ? slot?.mate : slot?.name]); if (ROLE_PENDING.has(key)) return; ROLE_PENDING.add(key);
  try {
    const pg0 = u.page(); if (!pg0 || pg0.id !== pageId) return;
    const c0 = (pg0.data.candidates || []).find(c => c.id === cid); if (!c0) return;
    const name = U.text(mate ? c0.mate : c0.name).trim(), yr = curYear(pg0.data); if (!name || PLACEHOLDER.test(name)) return;
    const oldTitle = mate ? c0.mateRole : c0.role;
    const known = futurePerson(yr, name);
    let role = known?.role || prevOffice(name, yr), L = known || {};
    if (!role) { u.toast('Looking up ' + name + '…'); const lk = U.text((mate ? c0.mateLink : c0.link) || '').replace(/_/g, ' '); try { L = await WS.usPerson(lk && nameKey(lk.replace(/\s*\(.*\)$/, '')) === nameKey(name) ? lk : name, yr); } catch (e) {} role = L.role || rosterRole(name, yr); }
    if (!role && refresh) return u.toast('No verified role found. Existing title kept.');
    const pg = u.page(); if (!pg || pg.id !== pageId || curYear(pg.data) !== yr) return;
    const c = (pg.data.candidates || []).find(x => x.id === cid); if (!c || (mate ? c.mateRole : c.role) !== oldTitle || U.text(mate ? c.mate : c.name).trim() !== name) return;   // renamed again meanwhile
    u.commit(p => { const t = (p.data.candidates || []).find(x => x.id === cid); if (!t) return;
      const lk = U.text((mate ? t.mateLink : t.link) || '').replace(/_/g, ' ').replace(/\s*\(.*\)$/, ''); if (lk && nameKey(lk) !== nameKey(name)) { if (mate) t.mateLink = name.replace(/ /g, '_'); else t.link = name.replace(/ /g, '_'); }
      if (mate) { t.mateRole = role || ' '; if (L.home && !U.text(t.mateHome || '').trim()) t.mateHome = L.home; }
      else { t.role = role || ' '; if (L.home && !U.text(t.home || '').trim()) { t.home = L.home; t.homeLink = ''; } } }, {noRender:false});
    u.toast(role ? `${name}: ${role}` : `No earlier office found for ${name} — tap the line above the name to add one`);
  } finally { ROLE_PENDING.delete(key); }
}
WS.usAutoRole = autoRole;
const watchNames = () => {
  const before = WS.beforeMutate, after = WS.afterMutate;
  WS.beforeMutate = pg => ({inner:before ? before(pg) : null, snap:pg && pg.type === 'uspres' && pg.data ? {year:curYear(pg.data), c:(pg.data.candidates || []).map(c => [c.id, U.text(c.name || ''), U.text(c.mate || ''), c.role, c.mateRole])} : null});
  WS.afterMutate = (pg, pre) => {
    if (after) after(pg, pre && 'inner' in pre ? pre.inner : pre);
    const S0 = pre && pre.snap; if (!S0 || pg.type !== 'uspres' || curYear(pg.data) !== S0.year) return;
    const was = new Map(S0.c.map(r => [r[0], r]));
    (pg.data.candidates || []).forEach((c, i) => { const w = was.get(c.id); if (!w) return;
      [[false, U.text(c.name || ''), w[1], c.role, w[3]], [true, U.text(c.mate || ''), w[2], c.mateRole, w[4]]].forEach(([mate, now, old, r, rOld]) => {
        if (!now.trim() || now === old || r !== rOld || PLACEHOLDER.test(now.trim())) return;   // a swap sets the role itself
        if (!r && futurePerson(S0.year, now)) return; // local default follows the person, including redraws
        if (realSeedFor(pg.data, i, mate) === nameKey(now) && (r == null || r === '')) return;   // the real nominee is back: the stored line already fits
        setTimeout(() => autoRole(pg.id, c.id, mate), 0);
      }); });
  };
};
if (document.readyState === 'complete') watchNames(); else window.addEventListener('load', watchNames);
})();
