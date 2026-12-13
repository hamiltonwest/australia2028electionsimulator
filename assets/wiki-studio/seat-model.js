/* Hidden Wikipedia Studio — seat model, borrowed from the main sandbox.
   Loads the sandbox's own data and engine (assets/js/sim-data.js, engine.js, flows-2025.js) on first use and runs
   its central count: all 150 divisions, every party, full preference flows. The engine is steered to any national
   primary vote the way the sandbox checks itself against 2025 (nudge each party's national shift until the
   modelled national vote matches), and the national two-party-preferred is the sandbox's twoPP().

   Anchoring: seats = actual 2025 result + (model at the new vote − model at the 2025 vote), and likewise for TPP.
   At the 2025 vote this gives exactly 94 / 43 / 1 / 1 / 1 / 10 and 55.22%; any change moves seats for every party,
   including minor parties and independents, by the amount the sandbox's model says it should.
   State elections reuse the same responsiveness, scaled to the size of the chamber (an estimate: the main site has
   no state seat data). */
(function(root){
'use strict';
const SM = {};
let loading = null, M = null;

/* studio party key -> sandbox group key (groups: alp coa grn on ind afp ffp hmp xen kap csa ltp grpf ajp auc asp sal vns cec sopa iap imo aud gap nafd nat oth) */
const KEYMAP = {alp:'alp', coa:'coa', lib:'coa', lnp:'coa', clp:'coa', nat:'coa', cp:'coa', grn:'grn', onp:'on', ind:'ind', teal:'ind', csa:'csa', xen:'xen', kap:'kap', ffp:'ffp', hmp:'hmp', ltp:'ltp', ajp:'ajp', asp:'asp', vns:'vns', dem:'aud', uapp:'afp', oth:'oth'};
SM.KEYMAP = KEYMAP;

const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src)); document.head.appendChild(s); });
SM.load = function() {
  if (M) return Promise.resolve(M);
  if (loading) return loading;
  loading = (async () => {
    if (!root.SIM) await loadScript('assets/js/sim-data.js');
    if (!root.FLOWS2025) await loadScript('assets/js/flows-2025.js').catch(() => {});
    if (!root.ENGINE) await loadScript('assets/js/engine.js');
    return init(root.SIM.DATA, root.ENGINE, root.FLOWS2025);
  })();
  return loading;
};
function init(DATA, ENGINE, FLOWS) {
  const D = ENGINE.prepare(DATA);
  if (FLOWS) D.seats.forEach(s => { const f = FLOWS[s.n === "O'Donoghue" ? 'Grey' : s.n]; if (f && f.lf) s.lf = f.lf; });
  ENGINE.calibrate(D);
  const NG = DATA.groups.length, gi = {}; DATA.groups.forEach((g, i) => gi[g.k] = i);
  const S0 = {d:{g:new Array(NG).fill(0), oth:0}, coaON:DATA.coaON, errScale:1, localSd:1, afpK:0.6, senGamma:1, flowScale:1, bigP:0.1, bigX:2, days:DATA.days, trials:1, seed:1, onBias:0, mrpW:+DATA.mix.toFixed(2), regFlows:true, split:false, demo:[], pf:{htv:{}}, seatAdj:[], senD:{}, dd:false, called:{}, libD:0, natD:0, senBoost:{}, seeds:{}, lcOv:{}, dfac:[], centralOnly:true, historicalYear:0, pErr:{on:1, grn:1, ind:1}};
  const natOf = r => { const t = new Array(NG).fill(0); let W = 0; D.seats.forEach((s, i) => { W += s.fv; r.base[i].forEach((v, j) => t[DATA.colG[j]] += v * s.fv); }); return t.map(v => v / W); };
  const tppOf = (r, s) => {   // the sandbox's twoPP().a: Labor's share against the Coalition, seat by seat, weighted by formal votes
    const X = ENGINE.adjustFlows(D, s.pf), c = s.coaON; let a = 0, W = 0;
    const rowOf = (j, k) => X.colRow && X.colRow[j] ? X.colRow[j][k] : X.MMR[k * 5 + DATA.colT[j]];
    D.seats.forEach((st, i) => { const p = r.base[i], k = st.k; let ac = p[0], tot = 0; p.forEach(v => tot += v);
      ac += p[3] * X.MC[2][0] / (X.MC[2][0] + X.MC[2][1]) + p[4] * X.MC[3][0] / (X.MC[3][0] + X.MC[3][1]);
      for (let j = 5; j < p.length; j++) { if (!p[j]) continue; const rr = rowOf(j, k); ac += p[j] * rr[0] / (rr[0] + rr[1]); }
      a += ac / tot * st.fv; W += st.fv; });
    return a / W * 100;
  };
  const run = target => {   // target: national primary share (0..1) per group
    const s = JSON.parse(JSON.stringify(S0)); let r;
    for (let it = 0; it < 4; it++) { r = ENGINE.simulate(D, s); const nc = natOf(r); target.forEach((v, j) => { s.d.g[j] += (v * 100 - nc[j]); }); }
    r = ENGINE.simulate(D, s);
    return {seats:r.cenCount.slice(), tpp:tppOf(r, s)};
  };
  const base = run(DATA.prim25);
  M = {DATA, gi, NG, run, base, last:DATA.last.slice(), prim:DATA.prim25.slice(), cache:new Map()};
  return M;
}
SM.ready = () => !!M;

/* national shares for the engine from an infobox's candidates: shown parties take their percentage; parties the
   infobox does not show keep their 2025 shares, scaled to fill what is left */
SM.targetFrom = function(parts) {   // parts: [{party, pct}]
  const t = M.prim.slice(), fixed = new Array(M.NG).fill(false);
  const byG = {};
  parts.forEach(o => { const k = KEYMAP[o.party]; if (!k || o.pct == null) return; (byG[k] = byG[k] || []).push(o.pct / 100); });
  Object.entries(byG).forEach(([k, arr]) => {
    const v = arr.reduce((a, b) => a + b, 0);
    if (k === 'ind') { const a = M.prim[M.gi.ind], b = M.prim[M.gi.csa]; t[M.gi.ind] = v * a / (a + b); t[M.gi.csa] = v * b / (a + b); fixed[M.gi.ind] = fixed[M.gi.csa] = true; }
    else { t[M.gi[k]] = v; fixed[M.gi[k]] = true; }
  });
  const used = t.reduce((a, v, j) => a + (fixed[j] ? v : 0), 0), free = t.reduce((a, v, j) => a + (fixed[j] ? 0 : v), 0), left = Math.max(0, 1 - used);
  return t.map((v, j) => fixed[j] ? v : (free > 0 ? v * left / free : 0));
};
SM.evaluate = function(target) {
  const key = target.map(v => v.toFixed(4)).join(',');
  if (M.cache.has(key)) return M.cache.get(key);
  const r = M.run(target);
  const seats = r.seats.map((n, j) => M.last[j] + n - M.base.seats[j]);
  // independents: the sandbox splits them between "Independents" and "Community Strong"; the studio shows them as one
  seats[M.gi.ind] += seats[M.gi.csa]; seats[M.gi.csa] = 0;
  const fix = seats.map(n => Math.max(0, Math.round(n))), tot = fix.reduce((a, b) => a + b, 0);
  if (tot !== 150) { const big = fix.indexOf(Math.max(...fix)); fix[big] += 150 - tot; }
  const out = {seats:fix, tpp:55.22 + r.tpp - M.base.tpp};
  if (M.cache.size > 400) M.cache.clear();
  M.cache.set(key, out);
  return out;
};
SM.seatsOf = (res, party) => { const k = KEYMAP[party]; return k ? res.seats[M.gi[k]] || 0 : 0; };
SM.groupKeys = () => M ? M.DATA.groups.map(g => g.k) : [];
root.WS = root.WS || {};
root.WS.seatModel = SM;
})(this);
