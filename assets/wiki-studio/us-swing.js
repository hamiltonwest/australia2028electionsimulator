/* Hidden Wikipedia Studio — US election vote engine.
   Flipping a state (any way: state menu, paint mode, swap) moves just enough votes for the new winner to win,
   nudges historically linked states, and recalculates national votes and percentages. A national swing slider
   shifts every state by its historical elasticity. Everything is recomputed from a saved baseline, so flipping
   back restores the exact real numbers. Loaded after templates-us.js. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc;
const num = v => { const n = U.num(v); return n == null || isNaN(n) ? null : n; };
const curYear = d => d.year || '2024';
// Non-overlapping groups make the slider contributions independent.
const regions = {
  'New England':'CT ME MA NH RI VT',
  'Mid-Atlantic':'DE DC MD NJ NY',
  'Rust Belt':'IL IN MI OH PA WI',
  'Plains':'IA KS MN MO NE ND SD',
  'Upper South':'AR KY NC TN VA WV',
  'Deep South':'AL GA LA MS SC',
  'Sun Belt':'AZ FL NV NM OK TX',
  'Mountain West':'CO ID MT UT WY',
  'Pacific':'AK CA HI OR WA'
};
function endorsements(d,W) {
  const party = c => c.pty?.party || c.party;
  const listed = new Set(d.candidates.map(party)), claims = new Map();
  for (const c of d.candidates) for (const key of c.allianceParties || []) {
    if (!listed.has(key)) claims.set(key, claims.has(key) ? null : c.id);
  }
  const results = WS_US.thirdsFor?.(d) || [];
  for (const [state,w] of Object.entries(W)) {
    const pool = Math.max(0,w.T - sum(w.V)), gains = {};
    for (const [key,id] of claims) {
      if (!id || w.V[id] == null) continue;
      const records = results.filter(t => t.k === key);
      const support = records.length ? records.reduce((a,t) => a + (+t.v[state] || 0),0) * w.T / d.sw.base.st[state].T : pool * .1;
      gains[id] = (gains[id] || 0) + support * (d.sw.opts.transfer ?? 50) / 100;
    }
    const factor = Math.min(1,pool/(sum(gains)||1));
    for (const [id,v] of Object.entries(gains)) {
      const gain = Math.floor(v*factor);
      w.V[id] += gain;
      for (const dist of w.dist || []) {
        if (dist?.V[id] == null || !pool) continue;
        dist.V[id] += Math.floor(Math.max(0,dist.T-sum(dist.V))*gain/pool);
      }
    }
  }
}
const DEF = {margin:0.5, ripple:1, third:'major', turnout:0, momentum:1, ballot:5};
const opts = d => Object.assign({}, DEF, (d.sw && d.sw.opts) || {});
const last = n => U.text(n || '').trim().split(' ').pop();

/* ---------------- history: elasticity, volatility and state links from all 60 elections ---------------- */
const LEFT = ['dem', 'dr'], RIGHT = ['rep', 'whig', 'fed', 'nr'];
let ROWS = null; const HC = {};
function rows() {
  if (ROWS) return ROWS; ROWS = [];
  const E = (window.WS_US || {}).elections || {};
  Object.keys(E).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).forEach(lab => {
    const e = E[lab], cs = e.cands || [];
    const ai = cs.findIndex(c => LEFT.includes(c[1])), bi = cs.findIndex(c => RIGHT.includes(c[1])); if (ai < 0 || bi < 0) return;
    const A = 'c' + (ai + 1), B = 'c' + (bi + 1), n = (num(cs[ai][5]) || 0) - (num(cs[bi][5]) || 0), m = {}, side = {}, ev = {};
    const sideOf = id => { const i = parseInt(String(id || '').slice(1), 10) - 1, p = cs[i] && cs[i][1]; return LEFT.includes(p) ? 'A' : RIGHT.includes(p) ? 'B' : ''; };
    Object.entries(e.states || {}).forEach(([k, s]) => { ev[k] = num(s.ev) || 0; side[k] = sideOf(s.w); });
    Object.entries(e.states || {}).forEach(([k, s]) => { const v = s.votes || {}, a = num(v[A]), b = num(v[B]); if (a == null || b == null) return; const T = num(s.total) || Object.values(v).reduce((x, y) => x + (num(y) || 0), 0); if (T > 0) m[k] = (a - b) / T * 100; });
    if (Object.keys(m).length > 3) ROWS.push({y:parseInt(lab, 10), n, m, side, ev, tev:Object.values(ev).reduce((x, v) => x + v, 0)});
  });
  return ROWS;
}
function hist(label) {
  const y = parseInt(label, 10) || 2024; if (HC[y]) return HC[y];
  const R = rows(), pairs = [];
  for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; if (b.y - a.y > 8 || Math.abs((a.y + b.y) / 2 - y) > 40) continue; const dn = b.n - a.n, ds = {}; Object.keys(b.m).forEach(k => { if (a.m[k] != null) ds[k] = b.m[k] - a.m[k]; }); pairs.push({dn, ds, near:Math.abs((a.y + b.y) / 2 - y) <= 20}); }
  // landslide build-up: national margin swing per share of the Electoral College that changed sides
  let fx = 0, ff = 0, fn = 0;
  for (let i = 1; i < R.length; i++) { const a = R[i - 1], b = R[i]; if (b.y - a.y > 8 || Math.abs((a.y + b.y) / 2 - y) > 40 || !b.tev) continue;
    let net = 0; Object.keys(b.side).forEach(k => { const p = a.side[k], q = b.side[k]; if (p && q && p !== q) net += q === 'A' ? b.ev[k] : -b.ev[k]; });
    const F = net / b.tev; if (!F) continue; fx += F * (b.n - a.n); ff += F * F; fn++; }
  const slope = fn >= 4 && ff > 0 ? Math.max(15, Math.min(80, fx / ff)) : 40;
  const e = {}, sig = {}, res = {};
  const keys = new Set(); pairs.forEach(p => Object.keys(p.ds).forEach(k => keys.add(k)));
  keys.forEach(k => {
    let sxy = 0, sxx = 0, n = 0, s1 = 0, s2 = 0; res[k] = [];
    pairs.forEach((p, i) => { const v = p.ds[k]; if (v == null) return; sxy += v * p.dn; sxx += p.dn * p.dn; res[k][i] = v - p.dn; if (p.near) { n++; s1 += v; s2 += v * v; } });
    const nn = pairs.filter(p => p.ds[k] != null).length;
    const b = sxx > 0 ? sxy / sxx : 1; e[k] = Math.max(0.4, Math.min(1.8, (b * nn + 4) / (nn + 4)));
    sig[k] = n > 2 ? Math.sqrt(Math.max(0, s2 / n - (s1 / n) * (s1 / n))) : 6;
  });
  const rc = {};
  const rho = (a, b) => {
    const key = a < b ? a + b : b + a; if (key in rc) return rc[key];
    const ra = res[a] || [], rb = res[b] || [], xs = [], ys = [];
    for (let i = 0; i < pairs.length; i++) if (ra[i] != null && rb[i] != null) { xs.push(ra[i]); ys.push(rb[i]); }
    const n = xs.length; if (n < 4) return rc[key] = 0;
    const mx = xs.reduce((s, v) => s + v, 0) / n, my = ys.reduce((s, v) => s + v, 0) / n;
    let c = 0, vx = 0, vy = 0; for (let i = 0; i < n; i++) { c += (xs[i] - mx) * (ys[i] - my); vx += (xs[i] - mx) ** 2; vy += (ys[i] - my) ** 2; }
    const r = vx && vy ? c / Math.sqrt(vx * vy) : 0;
    return rc[key] = Math.max(0, r * n / (n + 6));
  };
  return HC[y] = {e:k => e[k] || 1, sigma:k => sig[k] || 6, rho, pairs:pairs.length, slope};
}

/* ---------------- vote maps ---------------- */
const vmap = votes => { const V = {}; Object.entries(votes || {}).forEach(([id, v]) => { const n = num(v); if (n != null) V[id] = n; }); return V; };
const sum = V => Object.values(V).reduce((a, b) => a + b, 0);
const leader = V => { let b = null; Object.keys(V).forEach(k => { if (b == null || V[k] > V[b]) b = k; }); return b; };
const topOther = (V, not) => { let b = null; Object.keys(V).forEach(k => { if (k !== not && (b == null || V[k] > V[b])) b = k; }); return b; };
const rec = (s) => { const V = vmap(s.votes); if (!Object.keys(V).length) return null; const T = num(s.total); return {V, T:T || sum(V), hasT:T != null, keys:Object.keys(s.votes), w:s.w || '', lead:leader(V), alloc:s.alloc ? Object.assign({}, s.alloc) : null, faithless:s.faithless ? JSON.parse(JSON.stringify(s.faithless)) : null}; };
function snapBase(d) {
  const st = {}, c = {};
  let R = null; try { R = WS_US.buildElection(curYear(d), d.simulation); } catch (e) {}
  const liveIds = new Set((d.candidates || []).map(x => x.id));
  // a state whose winner isn't its vote leader is kept only when that is the real result (unpledged or faithless electors);
  // anything else is left over from an earlier scenario, and would otherwise pin the state to the wrong candidate
  const fix = (r, real) => { if (!r || r.w === r.lead || !r.lead || !liveIds.has(r.lead)) return r; const q = real && real.w === r.w && leader(vmap(real.votes)) !== real.w; if (!q) r.w = r.lead; return r; };
  Object.entries(d.map.states || {}).forEach(([k, s]) => { if (s.nv) return; const rs = R && R.map && R.map.states[k], r = fix(rec(s), rs); if (!r) return; if (Array.isArray(s.dist)) r.dist = s.dist.map((x, i) => fix(rec(x), rs && rs.dist && rs.dist[i])); st[k] = r; });
  (d.candidates || []).forEach(x => { const r = R && (R.candidates || []).find(y => y.id === x.id); c[x.id] = {v:num(x.votes), p:num(x.pct), vs:x.votes, ps:x.pct, pub:!!(r && String(r.pct) === String(x.pct) && String(r.votes) === String(x.votes))}; });
  return {st, c, tv:d.totalVotes, to:d.turnout, ts:d.turnoutSwing, ids:(d.candidates || []).map(x => x.id).join(',')};
}
const sig = d => JSON.stringify(Object.keys(d.map.states || {}).sort().map(k => { const s = d.map.states[k]; return [k, s.votes || 0, s.total || 0, (s.dist || []).map(x => x.votes || 0)]; }));
const work = r => r ? {V:Object.assign({}, r.V), T:r.T} : null;
const move = (wk, from, to, m) => { m = Math.max(0, Math.min(Math.round(m), wk.V[from] || 0)); if (!m) return 0; wk.V[from] -= m; wk.V[to] = (wk.V[to] || 0) + m; return m; };

/* least votes for `to` to win by the flip margin; returns points of the state's vote that moved */
function solve(wk, to, o) {
  const V = wk.V, T0 = wk.T, t = Math.max(0, Math.min(0.9, (o.turnout || 0) / 100)); let gain = 0;
  if (V[to] == null) V[to] = 0;
  for (let it = 0; it < 8; it++) {
    const R = topOther(V, to); if (!R) break;
    const mv = Math.max(1, Math.round(o.margin / 100 * wk.T));
    if (V[to] - V[R] >= mv) break;
    const others = Object.keys(V).filter(x => x !== to), O = others.reduce((a, x) => a + V[x], 0) || 1;
    const shareR = o.third === 'prop' ? V[R] / O : 1;
    const g = Math.ceil((V[R] - V[to] + mv) / (1 + (1 - t) * shareR)) + 1; if (g <= 0) break;
    const lose = (1 - t) * g;
    if (o.third === 'prop') others.forEach(x => { V[x] -= Math.min(V[x], Math.round(lose * V[x] / O)); });
    else V[R] -= Math.min(V[R], Math.round(lose));
    V[to] += g; wk.T += Math.round(t * g); gain += g;
  }
  return {g:gain, x:T0 ? gain / T0 * 100 : 0};
}
/* nudge votes without changing who leads the state */
function nudge(wk, from, to, pts, floor = 0.2) {
  const V = wk.V; if (V[from] == null || V[to] == null || pts <= 0) return 0;
  const T = wk.T, d = Math.round(T * floor / 100) + 1, L = leader(V); let allow;
  const mo = Math.max(0, ...Object.keys(V).filter(x => x !== from && x !== to).map(x => V[x]));
  if (L === from) allow = Math.min((V[from] - V[to] - d) / 2, V[from] - mo - d);
  else if (L === to) allow = V[from];
  else allow = V[L] - V[to] - d;
  const m = move(wk, from, to, Math.max(0, Math.min(T * pts / 100, Math.floor(allow))));
  return T ? m / T * 100 : 0;
}

/* where a candidate's extra votes come from by default: the big two take 80% from each other; anyone else
   takes from the major party nearer its ideology (a left party mostly from the left-hand major) */
/* the main candidates whose votes others are taken from: the top two, but only those with 15% of the vote or more */
/* each listed candidate's share of the vote at the baseline (from votes when no percentage was published) */
function baseShares(d) { const B = d.sw.base, TB = num(B.tv) || Object.values(B.c || {}).reduce((a, x) => a + (x.v || 0), 0) || 1;
  return (d.candidates || []).map(c => { const b = B.c[c.id]; return !b ? 0 : b.p != null ? b.p : (b.v || 0) / TB * 100; }); }
const baseOthers = d => Math.max(0, 100 - baseShares(d).reduce((a, p) => a + p, 0));
// Others is a final share, including any votes released by candidate edits.
function solveThird(d, want) { return Math.max(0, Math.min(100, want)); }
function bigsOf(d) { const B = d.sw.base, tot = Object.values(B.c || {}).reduce((a, x) => a + (x.v || 0), 0) || 1;
  return (d.candidates || []).slice().sort((a, z) => ((B.c[z.id] || {}).v || 0) - ((B.c[a.id] || {}).v || 0)).slice(0, 2).filter(c => ((B.c[c.id] || {}).v || 0) / (num(B.tv) || tot) >= .15).map(c => c.id); }
function defMix(d, id, bigs, o) {
  if (o && o.mix != null) return +o.mix; const big = bigs.includes(id); if (big) return .8; if (!WS_US.candIdeo || bigs.length < 2) return .5;
  const C = x => d.candidates.find(c => c.id === x), sc = x => WS_US.ideoScalar(d, WS_US.candIdeo(d, C(x))), ci = sc(id), i0 = sc(bigs[0]), i1 = sc(bigs[1]);
  const fl = Math.max(.1, Math.min(.9, .5 - .6 * ci)); return i0 <= i1 ? fl : 1 - fl;
}
/* put a third party into the infobox as a candidate, with its votes in every state it stood in */
function addThird(u, tid) {
  const d0 = u.page().data, t = (WS_US.thirdsFor(d0) || []).find(x => x.id === tid); if (!t) return;
  const id = 'c' + U.uid(), link = s => String(s || '').replace(/ /g, '_');
  let R = null; try { R = WS_US.buildElection(curYear(d0), d0.simulation); } catch (e) {}
  u.commit(p => { const d = p.data;
    d.candidates.push({id, name:t.n || t.p, link:t.n ? link(t.n) : '', pty:{party:t.k, color:''}, img:t.n ? 'wp:' + link(t.n) : '', home:'', homeLink:'', mate:t.m || '', mateLink:t.m ? link(t.m) : '', votes:'', pct:''});
    // their real result in every state: the real votes, or the real share of the state's vote if turnout has been changed;
    // room comes first from the vote nobody listed has, then evenly (in proportion) from the listed candidates
    let added = 0; const took = {};
    Object.entries(t.v || {}).forEach(([k, v0]) => { const st = d.map.states[k]; if (!st || !v0 || st.nv) return;
      const T = num(st.total), rT = num(((R && R.map.states[k]) || {}).total) || T, v = T && rT ? v0 * T / rT : v0;
      const V = Object.assign({}, st.votes), used = Object.values(V).reduce((a, x) => a + (num(x) || 0), 0);
      let short = T ? v - Math.max(0, T - used) : 0;
      if (short > 0 && used > 0) { const keep = Math.max(0, used - short) / used; Object.keys(V).forEach(c => { const n = num(V[c]); if (n) { const m = Math.round(n * keep); took[c] = (took[c] || 0) + n - m; V[c] = String(m); } }); }
      V[id] = String(Math.round(v)); st.votes = V; added += Math.round(v); });
    const tot = num(d.totalVotes) || 0, me = d.candidates.find(c => c.id === id);
    d.candidates.forEach(c => { if (!took[c.id]) return; const v = Math.max(0, (num(c.votes) || 0) - took[c.id]); c.votes = v.toLocaleString('en-US'); if (tot) c.pct = (v / tot * 100).toFixed(String(c.pct).split('.')[1] ? String(c.pct).split('.')[1].length : 1); });
    me.votes = added.toLocaleString('en-US'); me.pct = tot ? (added / tot * 100).toFixed(2) : '';
    if (t.ideo) d.ideo = Object.assign({}, d.ideo, {[id]:t.ideo});
  });
  u.toast(`${t.n || t.p} added with their real result — their vote share slider is under Candidates`);
}
WS.usAddThird = tid => addThird(WS.ui, tid);
/* ---------------- derive the scenario from the baseline ---------------- */
function derive(d) {
  if (d.sw && d.sw.base && !('to' in d.sw.base)) { d.sw.base.to = d.turnout; d.sw.base.ts = d.turnoutSwing; }
  const sw = d.sw, B = sw.base, S = d.map.states, o = opts(d), H = hist(curYear(d));
  const W = {}; Object.keys(B.st).forEach(k => { if (!S[k]) return; const r = B.st[k]; W[k] = work(r); if (r.dist) W[k].dist = r.dist.map(work); });
  // 0. turnout: every state's vote scales; new (or lost) voters can lean to one candidate
  const tf = +(sw.turn && sw.turn.f) || 1, lean = sw.turn && sw.turn.lean;
  if (tf !== 1) { const scale = wk => { if (!wk) return; const T = wk.T, D = T * (tf - 1), V = wk.V, O = Object.assign({}, V), tot = sum(O) || 1, ids = Object.keys(V);
      const ls = lean && O[lean] != null ? Math.min(1, O[lean] / tot + 0.15) : null;
      let short = 0; ids.forEach(c => { const sh = ls == null ? O[c] / tot : c === lean ? ls : (O[c] / Math.max(1, tot - O[lean])) * (1 - ls), v = O[c] + D * (tot / T) * sh; if (v < 0) { short += -v; V[c] = 0; } else V[c] = v; });
      if (short > 0) { const pos = ids.filter(c => V[c] > 0), ps = pos.reduce((a, c) => a + V[c], 0); if (ps > 0) pos.forEach(c => { V[c] = Math.max(0, V[c] - short * V[c] / ps); }); }
      wk.T = Math.max(1, T + D); };
    Object.values(W).forEach(wk => { scale(wk); (wk.dist || []).forEach(scale); }); }
  // 0b. third parties (two-candidate elections): move a share of every state's vote between the listed candidates and everyone else

  const LN = WS_US.lean ? WS_US.lean(d) : null, LF = (ideo, k) => WS_US.leanFactorFor ? WS_US.leanFactorFor(d, ideo, k) : 1;
  // weights that sum (vote-weighted) to 1 across states: g(k, wk) → normalised factor per state
  const norm = g => { let a = 0, t = 0; const out = {}; Object.entries(W).forEach(([k, wk]) => { const v = Math.max(0, g(k, wk)); out[k] = v; a += v * wk.T; t += wk.T; }); const m = a && t ? a / t : 1; Object.keys(out).forEach(k => { out[k] = m ? out[k] / m : 1; }); return out; };
  // 0c. per-candidate vote share: a candidate gains (or loses) d points of every state's vote, taken from two sources by a mix
  // the two main candidates — but a minor candidate left after a main one is removed stays minor (15% of the vote or more)
  const bigs = bigsOf(d);
  if (bigs.length) Object.entries(sw.cand || {}).forEach(([id, o]) => {
    const dl = +(o && o.d) || 0; if (!dl || !(d.candidates || []).some(c => c.id === id)) return;
    const big = bigs.includes(id), A = big ? (bigs.find(x => x !== id) || '*') : bigs[0], Bs = big ? '*' : (bigs[1] || '*'), cand = d.candidates.find(c => c.id === id);
    const ci = !big && WS_US.candIdeo ? WS_US.candIdeo(d, cand) : null;
    const mix = defMix(d, id, bigs, o);
    // a smaller candidate's gain is spread by its existing strength and by how each state's lean suits its ideology
    let bv = 0, bt = 0; Object.keys(W).forEach(k => { const r = B.st[k]; if (!r) return; bv += (r.V[id] || 0); bt += r.T; }); const natS = bt ? bv / bt : 0;
    // where they already do well counts for less when their ideology has been moved away from where they really stood
    let w0 = .5; if (!big && ci && d.ideo && d.ideo[id] && WS_US.candIdeo) { const c0 = WS_US.candIdeo(Object.assign({}, d, {ideo:{}}), cand), far = Math.hypot(ci.e - c0.e, ci.s - c0.s); w0 = .5 + .45 * Math.min(1, far / 1.2); }
    const G = big ? null : norm((k, wk) => { const r = B.st[k], sh = natS && r ? (r.V[id] || 0) / (r.T || 1) / natS : 1; return dl >= 0 ? (natS ? w0 + (1 - w0) * sh : 1) * LF(ci, k) : sh; });
    const everywhere = !Object.values(W).some(wk => wk.V[id] != null);   // a candidate added by hand: on the ballot in every state, starting from zero
    // ballot access: once a candidate's national share passes the threshold (Settings), they get on the ballot in the states
    // that left them off, starting from the national share adjusted for how each state's lean suits them
    const thr = +(opts(d).ballot || 0), target = o.t ?? (natS * 100 + dl), joins = !big && !everywhere && thr > 0 && dl > 0 && target >= thr;
    // Divide one national gain among eligible states, including new ballot states.
    const eligible = !big && !everywhere && dl > 0 ? norm((k, wk) =>
      wk.V[id] != null ? G[k] : joins ? LF(ci, k) : 0) : G;
    const apply = (wk, f, k) => { if (!wk) return; let m;
      if (wk.V[id] == null) { if (!everywhere && !joins) return; wk.V[id] = 0; m = dl / 100 * wk.T * (f == null ? 1 : f); }
      else m = dl / 100 * wk.T * (f == null ? 1 : f);
      const V = wk.V;
      const others = Object.keys(V).filter(x => x !== id && !bigs.includes(x));
      const takeFrom = (src, amt) => { if (amt <= 0) return 0; if (src === '*') { const room = Math.max(0, wk.T - sum(V)), pool = others.reduce((a, x) => a + V[x], 0) + room; if (!pool) return 0; const a = Math.min(amt, pool); others.forEach(x => { V[x] -= a * V[x] / pool; }); return a; } if (V[src] == null) return 0; const a = Math.min(amt, V[src]); V[src] -= a; return a; };
      const giveTo = (src, amt) => { if (src !== '*' && V[src] != null) V[src] += amt; };
      if (m > 0) { let g = 0; const tk = (src, amt) => { const x = takeFrom(src, amt); V[id] += x; g += x; };   // add as it goes: the free room is worked out from the current votes
        tk(A, m * mix); tk(Bs, m * (1 - mix)); if (g < m - 0.5) { tk(A, m - g); if (g < m - 0.5) tk(Bs, m - g); } }
      else { const L = Math.min(-m, V[id]); V[id] -= L; giveTo(A, L * mix); giveTo(Bs, L * (1 - mix)); } };
    Object.entries(W).forEach(([k, wk]) => { const f = eligible ? eligible[k] : 1; apply(wk, f, k); (wk.dist || []).forEach(x => apply(x, f, k)); });
  });
  if (o.alliances) endorsements(d,W);
  if (sw.third != null && d.candidates.length >= 2) {
    const states = Object.values(W);
    const total = states.reduce((a, w) => a + w.T, 0);
    const room = states.reduce((a, w) => a + Math.max(0, w.T - sum(w.V)), 0);
    const delta = total * sw.third / 100 - room;
    const shift = w => {
      if (!w) return;
      const listed = sum(w.V);
      if (!listed) return;
      const change = delta >= 0 ? delta * w.T / total : delta * Math.max(0, w.T - listed) / room;
      const factor = Math.max(0, 1 - change / listed);
      for (const id of Object.keys(w.V)) w.V[id] *= factor;
    };
    states.forEach(w => { shift(w); (w.dist || []).forEach(shift); });
  }
  // 1. national swing slider: candidate A gains s points from B, scaled by each state's elasticity
  const n = sw.nat || {};
  if (n.s && n.a && n.b && n.a !== n.b) Object.entries(W).forEach(([k, wk]) => {
    const e = H.e(k), f = n.s > 0 ? n.b : n.a, t = n.s > 0 ? n.a : n.b, p = Math.abs(n.s) * e;
    if (wk.V[f] != null && wk.V[t] != null) move(wk, f, t, wk.T * p / 100);
    (wk.dist || []).forEach(x => { if (x && x.V[f] != null && x.V[t] != null) move(x, f, t, x.T * p / 100); });
  });
  if (n.a && n.b && n.a !== n.b) for (const [region,v] of Object.entries(sw.regions || {})) {
    if (!v || !regions[region]) continue;
    const [from,to] = v > 0 ? [n.b,n.a] : [n.a,n.b];
    for (const key of regions[region].split(' ')) {
      const w = W[key]; if (!w) continue;
      for (const part of [w,...(w.dist || [])]) if (part && part.V[from] != null && part.V[to] != null)
        move(part,from,to,part.T*Math.abs(v)/100);
    }
  }
  // 1b. landslide build-up: flipped electoral votes imply a national swing, spread over every state (no state changes hands from this alone)
  sw.mom = null;
  if (o.momentum > 0) {
    const pair = {}; let tev = 0; Object.values(S).forEach(x => { if (!x.nv) tev += num(x.ev) || 0; });
    Object.keys(sw.flips || {}).forEach(key => { if (key.includes('|')) return; const to = sw.flips[key], r = B.st[key]; if (!r || !to || !r.w || to === r.w) return; const p = r.w + '>' + to; pair[p] = (pair[p] || 0) + (num(S[key].ev) || 0); });
    Object.keys(pair).forEach(p => { const [f, t] = p.split('>'), net = pair[p] - (pair[t + '>' + f] || 0); if (net <= 0 || !tev) return;
      const pts = Math.min(15, H.slope * net / tev / 2 * o.momentum);
      Object.entries(W).forEach(([j, wj]) => { nudge(wj, f, t, pts * H.e(j), 1); });
      sw.mom = {f, t, ev:net, pts}; });
  }
  // the state's winner: the base winner unless someone else now leads; only candidates still in the infobox can win
  const live = new Set((d.candidates || []).map(c => c.id)), leadLive = V => { let b = null; Object.keys(V).forEach(c => { if (live.has(c) && (b == null || V[c] > V[b])) b = c; }); return b; };
  const natural = (k, wk) => { const r = B.st[k], L = leadLive(wk.V); if (!live.has(r.w)) return L || ''; return L !== r.lead ? L : r.w; };
  // 2. user flips, in the order made
  const rip = {}, info = {}, warn = [];
  Object.keys(sw.flips || {}).forEach(key => {
    const to = sw.flips[key], [k, di] = key.split('|'), wk = W[k]; if (!wk) { delete sw.flips[key]; return; }
    if (di != null) {
      const x = wk.dist && wk.dist[+di], r = B.st[k].dist && B.st[k].dist[+di]; if (!x) return;
      if (to && x.V[to] != null && leader(x.V) !== to) { const before = Object.assign({}, x.V); solve(x, to, o); Object.keys(x.V).forEach(c => { const dv = x.V[c] - (before[c] || 0); if (wk.V[c] != null || dv > 0) wk.V[c] = Math.max(0, (wk.V[c] || 0) + dv); }); }
      else if (to === (leader(x.V) !== r.lead ? leader(x.V) : r.w)) { delete sw.flips[key]; return; }
      x.force = to; return;
    }
    if (!to || wk.V[to] == null) { wk.force = to; return; }
    const L = leader(wk.V);
    if (L === to) { if (natural(k, wk) === to) delete sw.flips[key]; else wk.force = to; return; }
    const r = solve(wk, to, o); wk.force = to; info[key] = {x:r.x, g:r.g, from:L};
    if (r.x * 2 > Math.max(2 * H.sigma(k), 8)) warn.push(key);
    if (o.ripple > 0) Object.entries(W).forEach(([j, wj]) => {
      if (j === k) return; const rho = H.rho(k, j); if (rho < 0.05) return;
      const amt = Math.min(r.x * rho * (H.e(j) / H.e(k)) * o.ripple, 8 - (rip[j] || 0)); if (amt <= 0.01) return;
      rip[j] = (rip[j] || 0) + nudge(wj, L, to, amt);
    });
  });
  // 3. write states
  Object.entries(W).forEach(([k, wk]) => {
    const s = S[k], r = B.st[k];
    s.votes = Object.fromEntries(Object.keys(Object.assign({}, Object.fromEntries(r.keys.map(x => [x, 1])), wk.V)).filter(c => wk.V[c] != null).map(c => [c, String(Math.round(wk.V[c]))]));
    if (r.hasT) s.total = String(Math.round(wk.T));
    s.w = 'force' in wk ? wk.force : natural(k, wk);
    // electors split between candidates (a faithless elector, as in Tennessee 1948): the winner's slate goes to whoever now wins;
    // an elector who broke away still votes as they did
    if (r.alloc) { const a = Object.assign({}, r.alloc); if (s.w && s.w !== r.w && r.w && a[r.w]) { a[s.w] = (num(a[s.w]) || 0) + (num(a[r.w]) || 0); delete a[r.w]; } s.alloc = a; }
    // faithless electors were the real winner's: they only break away while that candidate still wins the state
    if (r.faithless) { if (s.w === r.w) s.faithless = JSON.parse(JSON.stringify(r.faithless)); else delete s.faithless; }
    if (Array.isArray(s.dist) && wk.dist) s.dist.forEach((x, i) => { const z = wk.dist[i], rz = r.dist[i]; if (!z || !rz) return; x.votes = Object.fromEntries(Object.keys(z.V).map(c => [c, String(Math.round(z.V[c]))])); x.w = 'force' in z ? z.force : (() => { const L = leadLive(z.V); return !live.has(rz.w) ? L || '' : L !== rz.lead ? L : rz.w; })(); });
  });
  // 4. national totals: real national figure + change in the state sums (keeps Wikipedia's numbers when nothing moved)
  const sB = {}, sN = {}; let TBs = 0, TNs = 0;
  Object.entries(W).forEach(([k, wk]) => { const r = B.st[k]; TBs += r.T; TNs += wk.T; Object.keys(r.V).forEach(c => sB[c] = (sB[c] || 0) + r.V[c]); Object.keys(wk.V).forEach(c => sN[c] = (sN[c] || 0) + wk.V[c]); });
  const TB = num(B.tv) || Object.values(B.c).reduce((a, x) => a + (x.v || 0), 0);
  // Wikipedia's national figures don't always match its state tables; never let the candidates add up to more than the total
  let TN = TB + (TNs - TBs); { let cv = 0, room = 0; (d.candidates || []).forEach(c => { const b = B.c[c.id]; if (b) cv += (b.v || 0) + ((sN[c.id] || 0) - (sB[c.id] || 0)); });
    Object.values(W).forEach(wk => { room += Math.max(0, wk.T - sum(wk.V)); }); if (TN !== TB) TN = Math.max(TN, cv + room); }
  if (d.simulation) TN = Object.values(S).reduce((a, s) => a + num(s.total), 0);
  (d.candidates || []).forEach(c => {
    const b = B.c[c.id]; if (!b || (sw.lock || {})[c.id]) return;
    if (b.v == null && !(sN[c.id] > 0)) { c.votes = b.vs || ''; c.pct = b.ps || ''; return; }   // nothing recorded and nothing gained: back to blank
    const bv = b.v == null ? 0 : b.v, nv = d.simulation
      ? Object.values(S).reduce((a, s) => a + (num(s.votes[c.id]) || 0), 0)
      : bv + ((sN[c.id] || 0) - (sB[c.id] || 0));
    c.votes = nv === b.v ? b.vs : (b.v == null || /,/.test(String(b.vs)) || /,/.test(String(B.tv || '')) ? Math.round(nv).toLocaleString('en-US') : String(Math.round(nv)));
    if ((b.p != null || b.v == null) && TN) { const dec = b.p != null ? (((String(b.ps).replace('%', '').split('.')[1]) || '').length || 1) : 1, exact = 100 * nv / TN;
      // keep the published figure only when nothing moved and it agrees with the votes; otherwise use votes ÷ total so the two rows always agree
      const keep = nv === b.v && TN === TB && (b.pub || Math.abs(b.p - 100 * b.v / TB) < 0.06); c.pct = keep ? b.ps : exact.toFixed(dec); }
  });
  if (B.tv && TN !== TB) d.totalVotes = /,/.test(String(B.tv)) ? Math.round(TN).toLocaleString('en-US') : String(Math.round(TN)); else if (B.tv) d.totalVotes = B.tv;
  const bto = num(B.to);
  if (bto != null) {
    const nt = Math.min(100, bto * tf); d.turnout = tf === 1 ? B.to : nt.toFixed(1);
    if (tf === 1) { if ('ts' in B) d.turnoutSwing = B.ts; }
    else { let sw0 = num(B.ts);
      if (sw0 == null) { const L = (WS_US.electionLabels || []), i = L.indexOf(curYear(d)), pe = i > 0 && (WS_US.elections || {})[L[i - 1]], pt = pe && num(pe.turnout); if (pt != null) sw0 = bto - pt; }
      if (sw0 != null) d.turnoutSwing = (sw0 + (nt - bto)).toFixed(1); }
  }
  sw.info = info; sw.warn = warn;
  record(d);
}
function record(d) {
  const sw = d.sw; sw.outW = {}; sw.outC = {};
  Object.entries(d.map.states || {}).forEach(([k, s]) => { sw.outW[k] = s.w || ''; (s.dist || []).forEach((x, i) => { sw.outW[k + '|' + i] = x.w || ''; }); });
  (d.candidates || []).forEach(c => { sw.outC[c.id] = [c.votes, c.pct]; });
  sw.sig = sig(d);
}
function init(d) {
  const old = d.sw; d.sw = {on:old ? old.on !== false : true, base:snapBase(d), flips:{}, nat:{a:'', b:'', s:0}, opts:old ? old.opts : Object.assign({}, DEF), lock:{}, info:{}, warn:[]};
  const cs = (d.candidates || []).slice().sort((a, b) => (num(b.votes) || 0) - (num(a.votes) || 0));
  d.sw.nat.a = (cs[1] || cs[0] || {}).id || ''; d.sw.nat.b = (cs[0] || {}).id || '';
  record(d);
}
const usable = pg => pg && pg.type === 'uspres' && pg.data && pg.data.map && pg.data.map.states;

/* ---------------- commit hooks (called from ui.js commit) ---------------- */
WS.beforeMutate = pg => { if (!usable(pg)) return null; const d = pg.data; if (!d.sw) init(d); return {year:curYear(d)}; };
WS.afterMutate = (pg, pre) => {
  if (!usable(pg)) return; const d = pg.data;
  if (!d.sw || !pre || pre.year !== curYear(d)) { if (!d.sw) init(d); return; }
  const sw = d.sw; if (sw.on === false) return;
  if ((d.candidates || []).map(x => x.id).join(',') !== sw.base.ids) { init(d); try { derive(d); record(d); } catch (e) { console.error(e); } return; }   // re-check every state's winner against the new line-up
  if (sig(d) !== sw.sig) { init(d); setTimeout(() => WS.ui.toast('Vote numbers edited — they are now the starting point for flips'), 60); return; }
  (d.candidates || []).forEach(c => { const o = sw.outC[c.id]; if (o && (o[0] !== c.votes || o[1] !== c.pct)) { sw.lock = sw.lock || {}; sw.lock[c.id] = 1; } });
  const flips = sw.flips = sw.flips || {};
  Object.entries(d.map.states).forEach(([k, s]) => {
    if (!sw.base.st[k]) return;
    if ((s.w || '') !== sw.outW[k]) { delete flips[k]; flips[k] = s.w || ''; }
    (s.dist || []).forEach((x, i) => { const key = k + '|' + i; if ((x.w || '') !== sw.outW[key]) { delete flips[key]; flips[key] = x.w || ''; } });
  });
  const before = new Set(sw.warn || []);
  derive(d);
  const nw = (sw.warn || []).find(k => !before.has(k));
  if (nw) { const [k] = nw.split('|'), i = sw.info[nw], c = (d.candidates || []).find(x => x.id === flips[nw]); setTimeout(() => WS.ui.toast(`Unlikely flip: ${(WS_US.states[k] || {}).name || k} needed a ${(i.x * 2).toFixed(1)}-point swing to ${last(c && c.name)}`, 4500), 60); }
};

/* ---------------- helpers for menus ---------------- */
const fmt = n => Math.round(n).toLocaleString('en-US');
function needLabel(d, k, cid) {
  const s = d.map.states[k]; if (!s || s.nv) return ''; const r = rec(s); if (!r || r.V[cid] == null || leader(r.V) === cid) return '';
  const wk = work(r), x = solve(wk, cid, opts(d));
  const H = hist(curYear(d)), odd = x.x * 2 > Math.max(2 * H.sigma(k), 8);
  return ` — needs ${fmt(x.g)} votes (${(x.x * 2).toFixed(1)}-pt swing)${odd ? ' ⚠' : ''}`;
}
function vsReal(d, k) {
  const sw = d.sw, r = sw && sw.base.st[k], s = d.map.states[k]; if (!r || !s) return '';
  const n = sw.nat || {}, A = n.a, Bc = n.b, V = vmap(s.votes); if (r.V[A] == null || r.V[Bc] == null) return '';
  const T = num(s.total) || sum(V), dm = ((V[A] - V[Bc]) / T - (r.V[A] - r.V[Bc]) / r.T) * 100;
  if (Math.abs(dm) < 0.05) return '';
  const c = (d.candidates || []).find(x => x.id === (dm > 0 ? A : Bc));
  return ` (vs real: ${last(c && c.name)} +${Math.abs(dm).toFixed(1)})`;
}

/* ---------------- scenario panel ---------------- */
const preview = (d, patch) => { const p = Object.assign({}, d, {candidates:U.clone(d.candidates), map:Object.assign({}, d.map, {states:U.clone(d.map.states)}), sw:U.clone(d.sw), ideo:U.clone(d.ideo || {}), archive:undefined, grid:undefined}); patch(p.sw); derive(p); return p; };
function tipping(p) {
  const T = WS.usMap.tally(p), cs = (p.candidates || []).slice().sort((a, b) => (T.ev[b.id] || 0) - (T.ev[a.id] || 0)); const L = cs[0], C = cs[1]; if (!L || !C) return null;
  const H = hist(curYear(p)), byId = Object.fromEntries(p.candidates.map(c => [c.id, c])), list = [];
  Object.entries(p.map.states).forEach(([k, s]) => { if (s.nv || s.w !== L.id) return; const V = vmap(s.votes); if (V[L.id] == null || V[C.id] == null || topOther(V, L.id) !== C.id) return; const Tt = num(s.total) || sum(V); list.push({k, need:(V[L.id] - V[C.id]) / 2 / Tt * 100 / H.e(k), ev:(WS.usMap.stateAlloc(s, byId).out[L.id] || 0)}); });
  list.sort((a, b) => a.need - b.need); let ev = T.ev[C.id] || 0;
  if (ev >= T.needed) return {L, C, done:true};
  for (const x of list) { ev += x.ev; if (ev >= T.needed) return {L, C, k:x.k, need:x.need}; }
  return {L, C, none:true};
}
/* the real third-party share for this election: 100% minus the real shares of the candidates shown */
function realThird(d) {
  try { const R = WS_US.buildElection(curYear(d), d.simulation), ids = (d.candidates || []).map(c => c.id), ps = ids.map(id => { const c = (R.candidates || []).find(x => x.id === id); return c ? num(c.pct) : null; });
    return ps.some(p => p == null) ? null : Math.max(0, 100 - ps.reduce((a, p) => a + p, 0)); } catch (e) { return null; }
}
/* ---------------- presets: searched on this election's own swing curve ---------------- */
const PC = {};
function presets(d) {
  const key = JSON.stringify([curYear(d), d.sw.regions, d.sw.opts, d.candidates.map(c=>c.allianceParties), d.sw.base.ids, d.sw.base.tv, d.sw.base.to, d.sw.turn || null, d.sw.third == null ? null : +d.sw.third, d.sw.cand || null, d.sw.base.c, Object.keys(d.sw.base.st).length]); if (PC[key]) return PC[key];
  const base = preview(d, sw => { sw.flips = {}; sw.nat.s = 0; }), T0 = WS.usMap.tally(base);
  const rank = base.candidates.slice().sort((x, y) => (T0.ev[y.id] || 0) - (T0.ev[x.id] || 0) || (num(y.votes) || 0) - (num(x.votes) || 0));
  const W = rank[0], R = rank[1]; if (!W || !R) return PC[key] = {list:[]};
  const memo = new Map();
  const at = sv => { sv = Math.round(sv * 100) / 100; if (memo.has(sv)) return memo.get(sv); const p = preview(d, sw => { sw.flips = {}; sw.nat = {a:R.id, b:W.id, s:sv}; }), T = WS.usMap.tally(p);
    const pc = id => { const c = p.candidates.find(x => x.id === id); return num(c.pct) != null ? num(c.pct) : (num(c.votes) || 0) / (num(p.totalVotes) || 1) * 100; };
    const r = {s:sv, w:T.ev[W.id] || 0, r:T.ev[R.id] || 0, max:Math.max(...Object.values(T.ev)), need:T.needed, total:T.total, pw:pc(W.id), pr:pc(R.id), hasPv:num(W.votes) != null && num(R.votes) != null}; memo.set(sv, r); return r; };
  const bis = (lo, hi, ok) => { if (!ok(at(hi))) return null; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (ok(at(m))) hi = m; else lo = m; } return Math.ceil(hi * 100) / 100; };
  const scan = (lo, hi, ok, score) => { let best = null; for (let v = lo; v <= hi + 1e-9; v += 0.1) { const r = at(v); if (ok(r) && (!best || score(r) < score(best) || (score(r) === score(best) && Math.abs(r.s) < Math.abs(best.s)))) best = r; } return best; };
  const r0 = at(0), list = [], add = (id, title, help, r) => { if (r) list.push({id, title, help, r}); };
  let rr = r0; try { const Rr = WS_US.buildElection(curYear(d), d.simulation), Tr = WS.usMap.tally({candidates:Rr.candidates, map:Rr.map}), pc = id => { const c = Rr.candidates.find(x => x.id === id); return c ? num(c.pct) : null; }; if (Rr.candidates.some(x => x.id === W.id) && Rr.candidates.some(x => x.id === R.id)) rr = Object.assign({}, r0, {w:Tr.ev[W.id] || 0, r:Tr.ev[R.id] || 0, pw:pc(W.id) != null ? pc(W.id) : r0.pw, pr:pc(R.id) != null ? pc(R.id) : r0.pr}); } catch (e) {}
  add('real', 'Real Result', 'The election exactly as it happened', rr);
  const sf = bis(0, 25, x => x.r >= x.need); if (sf != null) add('flip', 'Closest Realistic Flip', `Smallest swing for ${last(R.name)} to win`, at(sf));
  const sh = sf != null ? bis(-25, sf, x => x.w < x.need) : null;
  const hold = sf != null ? (() => { let v = sf - 0.01; while (v > -1 && at(v).w < at(v).need) v -= 0.01; return at(v); })() : null; add('hold', 'Knife-Edge Hold', `${last(W.name)} wins by the narrowest margin`, hold && hold.w >= hold.need ? hold : null);
  scan(-12, 12, () => true, () => 0); const closeLater = () => { let best = null; memo.forEach(x => { const g = Math.abs(x.w - x.r); if (!best || g < Math.abs(best.w - best.r) || (g === Math.abs(best.w - best.r) && Math.abs(x.s) < Math.abs(best.s))) best = x; }); return best; };
  if (r0.hasPv) {
    const tie = bis(-25, 25, x => x.pr >= x.pw); add('pvtie', 'Popular Vote Tie', 'Both candidates on the same national share', tie != null ? at(tie) : null);
    add('split', 'Split Decision', 'One wins the popular vote, the other the Electoral College', scan(-12, 12, x => x.max >= x.need && (x.pr > x.pw) !== (x.r > x.w) && x.w !== x.r, x => Math.abs(x.s)));
    const mir = bis(-25, 25, x => x.pr - x.pw >= (r0.pw - r0.pr)); add('mirror', 'Mirror Result', `${last(R.name)} wins by ${last(W.name)}'s real margin`, mir != null ? at(mir) : null);
  }
  const lw = bis(0, 25, x => at(-x.s).w >= 0.75 * x.total); add('lw', `${last(W.name)} Landslide`, '75% of the Electoral College', lw != null ? at(-lw) : null);
  const lr = bis(0, 25, x => x.r >= 0.75 * x.total); add('lr', `${last(R.name)} Landslide`, '75% of the Electoral College', lr != null ? at(lr) : null);
  if (rank.length > 2) add('cont', 'No Majority', 'Goes to a contingent election in the House', scan(-12, 12, x => x.max < x.need, x => Math.abs(x.s)));
  const cl = closeLater(); if (cl) list.splice(Math.min(3, list.length), 0, {id:'close', title:'Closest Electoral College', help:'Smallest electoral-vote gap', r:cl});
  return PC[key] = {W, R, list:list.filter(x => x.id === 'real' || x.r.s !== 0)};
}

/* ---------------- scenario panel ---------------- */
function open() {
  const u = WS.ui, pg = u.page();
  if (!usable(pg)) return u.toast('Open a US presidential election page first');
  if (!pg.data.sw || !('to' in pg.data.sw.base)) u.commit(() => {});
  const b = u.modal('Scenario & swing', '<div class="us-scen" data-body></div>'), body = b.querySelector('[data-body]');
  if (WS.dockPanel) WS.dockPanel(b);
  let P = null;
  const draw = () => {
    const d = u.page().data, sw = d.sw, o = opts(d), cs = d.candidates || [], T = WS.usMap.tally(d), nm = id => last((cs.find(c => c.id === id) || {}).name);
    const ctx = WS.ctx(u.profile()), col = c => WS.usPartyColor(ctx,d,c);
    const opt = sel => cs.map(c => `<option value="${c.id}"${c.id === sel ? ' selected' : ''}>${esc(last(c.name))}</option>`).join('');
    const tp = tipping(d), H = hist(curYear(d));
    const changed = Object.keys(sw.base.st).map(k => [k, vsReal(d, k)]).filter(x => x[1]);
    const sel = o2 => o2.map(([v, t]) => `<option value="${v}"`).join('');
    const pr = P ? P.list.map(x => `<button type="button"${stale ? ' disabled' : ''} class="us-pre${x.id === sw.preset ? ' on' : ''}" data-pre="${x.id}"><b>${esc(x.title)}</b><small>${esc(x.help)}</small><span>${esc(last(P.W.name))} ${x.r.w} – ${x.r.r} ${esc(last(P.R.name))}${x.r.hasPv ? ` · ${x.r.pw.toFixed(1)}–${x.r.pr.toFixed(1)}%` : ''}</span></button>`).join('') : '<p class="ws-note">Working out presets…</p>';
    body.innerHTML = `
    <table class="wikitable us-scen-sum"><tr><th></th><th>Candidate</th><th>Popular vote</th><th>EV</th></tr>${cs.map(c => `<tr><td style="background:${esc(col(c))};width:6px;padding:0"></td><td>${esc(U.text(c.name))}</td><td>${esc(String(c.pct || '–'))}%</td><td><b>${T.ev[c.id] || 0}</b></td></tr>`).join('')}</table>
    <h3>Presets</h3><div class="us-pres">${pr}</div>
    <h3>National swing</h3>
    <div class="us-scen-line"><select class="ws-in" data-a aria-label="Candidate gaining">${opt(sw.nat.a)}</select> gains from <select class="ws-in" data-b aria-label="Candidate losing">${opt(sw.nat.b)}</select></div>
    <input type="range" min="-20" max="20" step="0.1" value="${sw.nat.s || 0}" data-s aria-label="National swing in points" class="us-scen-range">
    <div class="us-scen-line"><span class="ws-note" data-sv>${(+sw.nat.s || 0) > 0 ? '+' : ''}${(+sw.nat.s || 0).toFixed(1)} pts of vote share</span><span class="us-scen-tgt">Target <input class="ws-in" data-target type="number" step="0.1" aria-label="Target national percentage for ${esc(nm(sw.nat.a))}" value="${esc(String((cs.find(c => c.id === sw.nat.a) || {}).pct || ''))}">% <button type="button" class="ws-mini" data-settarget>Set</button></span></div>
    <details class="us-scen-d" data-regions${body.querySelector('[data-regions]')?.open ? ' open' : ''}><summary>Regional swings</summary>
      <p class="ws-note">Additional percentage points for ${esc(nm(sw.nat.a))} from ${esc(nm(sw.nat.b))}. Negative values reverse the transfer.</p>
      ${Object.entries(regions).map(([name,states]) => {
        const v = sw.regions?.[name] || 0;
        return `<label class="us-region"><span>${name}<small>${states}</small></span>
          <input type="range" min="-20" max="20" step=".1" value="${v}" data-region="${name}"><output>${v.toFixed(1)}</output></label>`;
      }).join('')}
      <button class="ws-mini" data-clear-regions>Reset regional swings</button>
    </details>
    ${cs.length >= 2 ? (() => { const bigs = bigsOf(d);
      let R = null; try { R = WS_US.buildElection(curYear(d), d.simulation); } catch (e) {}
      const o2 = opts(d);
      return `<h3>Candidates</h3>` + cs.map(c => { const o = (sw.cand || {})[c.id] || {}, big = bigs.includes(c.id), A = big ? (bigs.find(x => x !== c.id) || '') : bigs[0], Bn = big || bigs.length < 2 ? 'Other candidates' : nm(bigs[1]), mix = defMix(d, c.id, bigs, o);
        const r = R && (R.candidates || []).find(x => x.id === c.id), rp = r ? num(r.pct) : null, cur = num(c.pct) || 0;
        return `<div class="us-cand" data-cand="${c.id}"><div class="us-cand-h"><i style="background:${esc(col(c))}"></i><b>${esc(U.text(c.name))}</b><span class="ws-note" data-cv>${cur.toFixed(1)}%${rp != null ? ` (original ${rp.toFixed(1)}%)` : ''}</span>${o.d ? '<button type="button" class="ws-mini" data-cand-reset aria-label="Reset">↺</button>' : ''}</div>
        <input type="range" class="us-scen-range" data-cpct style="accent-color:${esc(col(c))}" min="0" max="${Math.max(60, Math.ceil(cur + 15))}" step="0.1" value="${cur.toFixed(1)}" aria-label="${esc(U.text(c.name))} vote share">
        <div class="us-cand-mix"><span>◀ ${esc(nm(A))}</span><input type="range" data-cmix min="0" max="100" step="5" value="${Math.round(mix * 100)}" aria-label="Where ${esc(U.text(c.name))}'s votes come from"><span>${esc(Bn)} ▶</span></div>
        <div class="ws-note us-cand-mixv" data-mv>Takes ${Math.round(mix * 100)}% from ${esc(nm(A))}, ${100 - Math.round(mix * 100)}% from ${esc(Bn)}</div>${(() => {
          // ballot access: states the candidate was left off, and whether they have now qualified there
          const BS = (sw.base && sw.base.st) || {}, onSome = Object.values(BS).some(b => b.V && b.V[c.id] != null); if (big || !onSome) return '';
          const off = Object.keys(BS).filter(k => BS[k].V && BS[k].V[c.id] == null), joined = off.filter(k => +(((d.map.states[k] || {}).votes || {})[c.id] || 0) > 0), thr = +(o2.ballot || 0);
          if (!off.length) return ''; return `<div class="ws-note us-cand-ballot">${joined.length ? `On the ballot everywhere: passed ${thr}% nationally, so added in ${joined.length} state${joined.length === 1 ? '' : 's'} (${esc(joined.slice(0, 8).join(', '))}${joined.length > 8 ? '…' : ''})` : thr ? `Not on the ballot in ${off.length} state${off.length === 1 ? '' : 's'} — added everywhere at ${thr}% nationally` : `Not on the ballot in ${off.length} state${off.length === 1 ? '' : 's'}`}</div>`; })()}</div>`; }).join(''); })() : ''}
    <h3>Turnout</h3>
    ${(() => { const bto = num(sw.base.to), f = +(sw.turn && sw.turn.f) || 1, realTo = (() => { try { return num(WS_US.buildElection(curYear(d), d.simulation).turnout); } catch (e) { return null; } })(); return `<input type="range" class="us-scen-range" data-turn min="${bto ? Math.max(10, Math.round(bto * 0.5)) : 50}" max="${bto ? Math.min(98, Math.round(bto * 1.5)) : 150}" step="0.5" value="${bto ? (bto * f).toFixed(1) : Math.round(f * 100)}" aria-label="Turnout">
    <div class="us-scen-line"><span class="ws-note" data-tv>${bto ? `Turnout ${(bto * f).toFixed(1)}%${realTo != null ? ` (original ${realTo}%)` : ''}` : `Votes cast ${Math.round(f * 100)}% of real`}</span>${bto && realTo != null && Math.abs(bto * f - realTo) > 0.05 ? `<button type="button" class="ws-mini" data-turn-real="${realTo}">↺ Reset to original</button>` : ''}<span>New voters lean <select class="ws-in" data-lean aria-label="New voters lean to"><option value="">Evenly</option>${opt((sw.turn || {}).lean || 'x')}</select></span></div>`; })()}
    ${cs.length >= 2 ? (() => { const o0 = baseOthers(d), cur = sw.third != null ? +sw.third : o0;
      const irl = realThird(d), now = cs.reduce((a, c) => a - (num(c.pct) || 0), 100);
      return `<h3>Other candidates</h3><p class="ws-note">Everyone not in the infobox, as one unseen block. Raising it takes votes from the listed candidates in proportion to their vote in each state, so their combined share falls but how they split it between them doesn't change.</p><input type="range" class="us-scen-range" data-third min="0" max="${Math.max(30, Math.ceil(Math.max(o0, irl || 0) + 10))}" step="0.1" value="${Math.max(0, now).toFixed(1)}" aria-label="Share of the vote for other candidates">
      <div class="us-scen-line"><span class="ws-note" data-thv>Others ${Math.max(0, now).toFixed(1)}% · ${esc(cs.length === 2 ? cs.map(c => last(c.name)).join(" and ") : "the listed candidates")} together ${(100 - Math.max(0, now)).toFixed(1)}%${irl != null ? ` (original others ${irl.toFixed(1)}%)` : ''}</span>${irl != null && Math.abs(now - irl) > 0.05 ? `<button type="button" class="ws-mini" data-third-real="${irl.toFixed(2)}">↺ Reset to original</button>` : ''}</div>`; })() : ''}
    ${WS_US.lean ? (() => { const TH = WS_US.thirdsFor(d), LN = WS_US.lean(d), tot = num(d.totalVotes) || num(sw.base.tv) || 0;
      const sg = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(1), opt = (v, x) => `<option value="${x}"${Math.abs(x - v) < .05 ? ' selected' : ''}>${sg(x)} ${esc(WS_US.ideoLabel(x))}</option>`;
      const sel1 = (id, ax, v) => `<select class="ws-in us-ideo-sel" data-ideo="${id}" data-ax="${ax}" aria-label="${ax === 'e' ? 'Economic' : 'Social'} ideology">${WS_US.IDEO_STEPS.map(x => opt(v, x)).join('')}${WS_US.IDEO_STEPS.some(x => Math.abs(x - v) < .05) ? '' : `<option value="${v}" selected>${(v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(2)} ${esc(WS_US.ideoLabel(v))}</option>`}</select>`;
      const isel = (id, x) => `<td>${sel1(id, 'e', x.e)}</td><td>${sel1(id, 's', x.s)}</td>`;
      const tpct = t => { const n = Object.values(t.now).reduce((a, b) => a + b, 0); return tot ? (n / tot * 100) : null; };
      const ks = LN ? Object.keys(LN).filter(k => k.length === 2).sort((a, b) => LN[b] - LN[a]) : [], sl = k => `<span class="us-lean-chip" title="${esc((WS_US.states[k] || {}).name || k)}">${esc(k)} <b>${esc(WS_US.leanLabel(LN[k]))}</b></span>`;
      return `<h3>Ideology and third parties</h3>
      <table class="wikitable us-ideo"><tr><th>Candidate or party</th><th>Vote</th><th><abbr title="Economic: taxes, spending, regulation, trade">Economic</abbr></th><th><abbr title="Social: civil rights, religion, morality, immigration — the race divide in much of US history">Social</abbr></th></tr>
      ${cs.map(c => `<tr><td><i class="us-sw" style="background:${esc(col(c))}"></i>${esc(U.text(c.name))}</td><td>${esc(String(c.pct || '–'))}%</td>${isel(c.id, WS_US.candIdeo(d, c))}</tr>`).join('')}
      ${TH.map(t => { const p = tpct(t), rp = tot ? t.pv / (num(sw.base.tv) || tot) * 100 : null; return `<tr><td><i class="us-sw" style="background:${esc(ctx.pcol(t.k))}"></i>${t.n ? esc(t.n) : '<i>No candidate</i>'}<small class="us-ideo-p">${esc(t.p)}</small></td><td>${p != null ? p.toFixed(2) + '%' : '–'}${rp != null && p != null && Math.abs(p - rp) > .005 ? `<small class="us-ideo-p">real ${rp.toFixed(2)}%</small>` : ''}</td>${isel(t.id, t.ideo)}</tr>`; }).join('')}
      </table>
      <p class="ws-note">Ideology has two axes, from −1 (left) to +1 (right). The big parties start where their members of Congress voted (Voteview); third parties start from where they won their votes. ${TH.length ? 'Third parties grow most where they are already strong and where the state’s ideological lean suits them. ' : 'No third-party results by state are recorded for this election. '}Added candidates gain most in states that suit their ideology and take most of their votes from the nearer major party.</p>
      ${LN ? `<details class="us-scen-d"><summary>Ideological lean of the states, ${esc(curYear(d))} (${ks.length})</summary><div class="us-lean-row"><span class="ws-note">Most left</span>${ks.slice(0, 6).map(sl).join('')}</div><div class="us-lean-row"><span class="ws-note">Most right</span>${ks.slice(-6).reverse().map(sl).join('')}</div><p class="ws-note">Points against the national result, from each candidate’s and party’s vote weighted by ideology — ¾ this election, ¼ the one before. This is ideological lean, not party lean: a state that votes for a conservative Democrat counts as right-leaning. Hover a state in the Ideological lean column for its economic and social parts and how sure the figure is. The full list is in the Ideological lean column of Results by state.</p>${(WS_US.leanData && WS_US.leanData[curYear(d)] && WS_US.leanData[curYear(d)].x) ? `<div class="us-lean-pop" role="radiogroup" aria-label="Whose lean"><span class="ws-note">Lean of</span><label><input type="radio" name="leanpop" data-leanpop="0"${d.leanPop ? '' : ' checked'}> Voters</label><label><input type="radio" name="leanpop" data-leanpop="1"${d.leanPop ? ' checked' : ''}> Whole adult population <span class="ws-note">(estimate: adds back people shut out of voting by slavery and Jim Crow)</span></label></div>` : ''}<label class="us-lean-adj"><input type="checkbox" data-leanadj${d.leanAdj !== false ? ' checked' : ''}> Use congressional, down-ballot and regional data <span class="ws-note">(Voteview, MIT Election Lab, the Solid South adjustment; untick for the presidential vote alone)</span></label></details>` : ''}`; })() : ''}
    <h3>Outlook</h3>
    <ul class="us-scen-out">${tp && !tp.done && !tp.none ? `<li>${esc(last(tp.C.name))} needs a <b>${(tp.need * 2).toFixed(1)}-point</b> swing in margin; tipping point <b>${esc((WS_US.states[tp.k] || {}).name || tp.k)}</b>.</li>` : tp && tp.none ? `<li>${esc(last(tp.C.name))} cannot reach a majority with a two-way swing.</li>` : ''}${sw.mom ? `<li>Landslide build-up: ${sw.mom.ev} flipped EV add a <b>${(sw.mom.pts * 2).toFixed(1)}-point</b> swing to ${esc(nm(sw.mom.t))}.</li>` : ''}<li>${Object.keys(sw.flips || {}).length} state${Object.keys(sw.flips || {}).length === 1 ? '' : 's'} flipped by hand${(sw.warn || []).length ? `, <b>${sw.warn.length}</b> unlikely` : ''}.</li></ul>
    <details class="us-scen-d"${changed.length && changed.length <= 12 ? ' open' : ''}><summary>Changes from the original result (${changed.length})</summary>
    ${changed.length ? `<table class="wikitable us-scen-tbl"><tr><th>State</th><th>Swing</th><th></th></tr>${changed.map(([k, t]) => `<tr><td>${esc((WS_US.states[k] || {}).name || k)}</td><td>${esc(t.replace(/^ \(vs real: |\)$/g, ''))}</td><td>${sw.flips && sw.flips[k] != null ? 'flipped' : ''}${(sw.warn || []).includes(k) ? ' ⚠' : ''}</td></tr>`).join('')}</table>` : '<p class="ws-note">None yet.</p>'}</details>
    <details class="us-scen-d" data-settings${body.querySelector('[data-settings]')?.open ? ' open' : ''}><summary>Settings</summary>
    <label class="us-opt"><span><b>Alliance vote transfers</b><small>Shared endorsements and parties with nominees are excluded.</small></span><input type="checkbox" data-alliances${o.alliances ? ' checked' : ''}></label>
    <label class="us-opt">Support transferred <select class="ws-in" data-o="transfer">${[25,50,75,100].map(v=>`<option value="${v}"${v === (o.transfer ?? 50) ? ' selected' : ''}>${v}%</option>`).join('')}</select></label>
    <p class="ws-note">Based on each allied party’s recorded state vote. Without records, each ally is assigned 10% of unlisted votes. A fixed Others target redistributes the remaining vote.</p>
    <table class="us-scen-set">
      <tr><th><label for="usx-on">Recalculate votes on flips</label></th><td><input type="checkbox" id="usx-on" data-on${sw.on !== false ? ' checked' : ''}></td></tr>
      <tr><th>Flipped state wins by</th><td><input class="ws-in" type="number" min="0.1" max="20" step="0.1" data-o="margin" value="${o.margin}" aria-label="Winning margin in points"> pts</td></tr>
      <tr><th>Linked states move</th><td><select class="ws-in" data-o="ripple">${[[0, 'Off'], [0.5, 'A little'], [1, 'Normal'], [1.5, 'A lot']].map(([v, t]) => `<option value="${v}"${+o.ripple === v ? ' selected' : ''}>${t}</option>`).join('')}</select></td></tr>
      <tr><th>Landslide build-up</th><td><select class="ws-in" data-o="momentum">${[[0, 'Off'], [0.5, 'Gentle'], [1, 'Historical'], [1.5, 'Strong']].map(([v, t]) => `<option value="${v}"${+o.momentum === v ? ' selected' : ''}>${t}</option>`).join('')}</select></td></tr>
      <tr><th>Votes come from</th><td><select class="ws-in" data-o="third"><option value="major"${o.third === 'major' ? ' selected' : ''}>State leader</option><option value="prop"${o.third === 'prop' ? ' selected' : ''}>All others</option></select></td></tr>
      <tr><th>Join every state's ballot at</th><td><select class="ws-in" data-o="ballot">${[[0, 'Never'], [1, '1% nationally'], [2.5, '2.5% nationally'], [5, '5% nationally'], [10, '10% nationally'], [15, '15% nationally']].map(([v, t]) => `<option value="${v}"${+(o.ballot == null ? 5 : o.ballot) === v ? ' selected' : ''}>${t}</option>`).join('')}</select></td></tr>
      <tr><th>From new voters</th><td><input class="ws-in" type="number" min="0" max="80" step="5" data-o="turnout" value="${o.turnout}" aria-label="Share from new voters"> %</td></tr>
    </table><p class="ws-note">State sensitivity, links and the build-up rate (${H.slope.toFixed(0)} pts of margin per Electoral College) come from ${H.pairs} pairs of elections around ${esc(curYear(d))}.</p></details>
    <div class="us-scen-foot"><span style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="ws-btn" data-reset title="Clear flips and sliders">Reset scenario</button><button type="button" class="ws-btn" data-realall title="Restore the original vote totals">Restore original result</button></span><button type="button" class="ws-btn ws-primary" data-done>Done</button></div>`;
    const gains = col(cs.find(c=>c.id===sw.nat.a)), losses = col(cs.find(c=>c.id===sw.nat.b));
    for (const input of body.querySelectorAll('[data-s],[data-region]')) {
      input.oninput = () => { input.style.accentColor = +input.value === 0 ? '#72777d' : +input.value > 0 ? gains : losses; };
      input.oninput();
    }
    // jump links to each section (the panel is long on a phone)
    const hs = [...body.querySelectorAll('h3, details.us-scen-d > summary')].filter(h => !h.closest('.us-scen-jump'));
    if (hs.length > 3) { const nav = document.createElement('nav'); nav.className = 'us-scen-jump'; nav.setAttribute('aria-label', 'Sections');
      const short = t => t.replace(/^Ideology and third parties$/, 'Ideology').replace(/^Other candidates$/, 'Others').replace(/^National swing$/, 'Swing').replace(/^Changes from the original result.*/, 'Changes').replace(/^Ideological lean of the states.*/, 'Lean').replace(/\s*\(.*$/, '');
      hs.forEach(h => { const a = document.createElement('button'); a.type = 'button'; a.textContent = short(h.textContent.trim()); a.onclick = () => { const det = h.closest('details'); if (det && !det.open) det.open = true; h.scrollIntoView({behavior:'smooth', block:'start'}); }; nav.appendChild(a); });
      body.prepend(nav); }
  };
  let pTimer = null;
  let stale = false;
  const refreshPresets = () => { clearTimeout(pTimer); stale = true; pTimer = setTimeout(() => { if (!document.contains(body)) return; try { P = presets(u.page().data); } catch (e) {} stale = false; draw(); }, 60); };
  const setSw = (fn, key) => { u.commit(p => { fn(p.data.sw); }, key ? {merge:'usw:' + key} : {}); draw(); refreshPresets(); };
  const restoreReal = () => { u.commit(p => { const d = p.data, R = WS_US.buildElection(curYear(d), d.simulation); d.map.states = R.map.states; (d.candidates || []).forEach(c => { const r = R.candidates.find(x => x.id === c.id); if (r) { c.votes = r.votes; c.pct = r.pct; delete c.evOv; delete c.carriedOv; } }); ['totalVotes', 'turnout', 'turnoutSwing'].forEach(k => { d[k] = R[k]; }); delete d.sw; }); u.commit(() => {}); P = null; draw(); setTimeout(() => { P = presets(u.page().data); draw(); }, 30); };
  draw();
  setTimeout(() => { try { P = presets(u.page().data); } catch (e) { console.error(e); P = {list:[]}; } draw(); }, 30);
  const onHist = e => { if (!e.target.closest || !e.target.closest('#ws-undo,#ws-redo,#ws-t-undo,#ws-t-redo')) return; setTimeout(() => { if (!document.contains(body) || !usable(u.page())) return; if (!u.page().data.sw) u.commit(() => {}); draw(); refreshPresets(); }, 30); };
  const onKey = e => { if ((e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key)) onHist({target:document.getElementById('ws-undo')}); };
  document.addEventListener('click', onHist, true); document.addEventListener('keydown', onKey, true);
  const modalEl = b.closest('.ws-modal'), prevClose = modalEl.onLayerClose; modalEl.onLayerClose = () => { document.removeEventListener('click', onHist, true); document.removeEventListener('keydown', onKey, true); if (prevClose) prevClose(); };
  body.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-target]')) { e.preventDefault(); body.querySelector('[data-settarget]').click(); } });
  /* the slider shows the share as it is now; the engine works from the scenario's starting point, so convert */
  const thirdTarget = want => solveThird(u.page().data, want);
  const turnF = v => { const bto = num(u.page().data.sw.base.to); return bto ? v / bto : v / 100; };
  const candDelta = (id, want) => { const d = u.page().data, o = (d.sw.cand || {})[id] || {}; let dl = +o.d || 0; const now = num((d.candidates.find(c => c.id === id) || {}).pct) || 0; dl += want - now;
    for (let k = 0; k < 5; k++) { const p = preview(d, w => { w.cand = Object.assign({}, w.cand, {[id]:Object.assign({}, o, {d:dl, t:want})}); }), got = num((p.candidates.find(c => c.id === id) || {}).pct) || 0; if (Math.abs(got - want) < 0.03) break; dl += want - got; }
    return Math.round(dl * 1000) / 1000; };
  body.addEventListener('input', e => {
    if (e.target.matches('[data-cmix]')) { const box = e.target.closest('[data-cand]'), v = +e.target.value, sp = box.querySelectorAll('.us-cand-mix span'); box.querySelector('[data-mv]').textContent = `Takes ${v}% from ${sp[0].textContent.replace('◀ ', '')}, ${100 - v}% from ${sp[1].textContent.replace(' ▶', '')}`; return; }
    if (e.target.matches('[data-cpct]')) { const id = e.target.closest('[data-cand]').dataset.cand, v = +e.target.value, d = u.page().data, dl = candDelta(id, v), p = preview(d, w => { w.cand = Object.assign({}, w.cand, {[id]:Object.assign({}, (w.cand || {})[id], {d:dl, t:v})}); }), T = WS.usMap.tally(p);
      e.target.closest('[data-cand]').querySelector('[data-cv]').textContent = `${v.toFixed(1)}% — release to apply`;
      body.querySelectorAll('.us-scen-sum tr').forEach((tr, i) => { const c = p.candidates[i - 1]; if (!c) return; tr.cells[2].textContent = (c.pct || '–') + '%'; tr.cells[3].innerHTML = `<b>${T.ev[c.id] || 0}</b>`; }); return; }
    if (e.target.matches('[data-third]')) { const v = +e.target.value, d = u.page().data, tg = thirdTarget(v), p = preview(d, sw => { sw.third = tg; }), T = WS.usMap.tally(p);
      body.querySelector('[data-thv]').textContent = `Others ${v.toFixed(1)}% · together ${(100 - v).toFixed(1)}% — release to apply`;
      body.querySelectorAll('.us-scen-sum tr').forEach((tr, i) => { const c = p.candidates[i - 1]; if (!c) return; tr.cells[2].textContent = (c.pct || '–') + '%'; tr.cells[3].innerHTML = `<b>${T.ev[c.id] || 0}</b>`; }); return; }
    if (e.target.matches('[data-turn]')) { const v = +e.target.value, f = turnF(v), d = u.page().data, p = preview(d, sw => { sw.turn = Object.assign({}, sw.turn, {f}); }), T = WS.usMap.tally(p), bto = num(d.sw.base.to);
      body.querySelector('[data-tv]').textContent = (bto ? `Turnout ${v.toFixed(1)}%` : `Votes cast ${Math.round(v)}% of real`) + ' — release to apply';
      body.querySelectorAll('.us-scen-sum tr').forEach((tr, i) => { const c = p.candidates[i - 1]; if (!c) return; tr.cells[2].textContent = (c.pct || '–') + '%'; tr.cells[3].innerHTML = `<b>${T.ev[c.id] || 0}</b>`; }); return; }
    if (e.target.matches('[data-region]')) { e.target.nextElementSibling.textContent = (+e.target.value).toFixed(1); return; }
    if (!e.target.matches('[data-s]')) return; const v = +e.target.value, d = u.page().data;
    const p = preview(d, sw => { sw.nat.s = v; }), T = WS.usMap.tally(p);
    body.querySelector('[data-sv]').textContent = `${v > 0 ? '+' : ''}${v.toFixed(1)} pts — release to apply`;
    body.querySelectorAll('.us-scen-sum tr').forEach((tr, i) => { const c = p.candidates[i - 1]; if (!c) return; tr.cells[2].textContent = (c.pct || '–') + '%'; tr.cells[3].innerHTML = `<b>${T.ev[c.id] || 0}</b>`; });
  });
  body.addEventListener('change', e => {
    const t = e.target;
    if (t.matches('[data-region]')) return setSw(sw => { sw.regions = {...sw.regions,[t.dataset.region]:+t.value}; unpin(sw); sw.preset = ''; },t.dataset.region);
    if (t.matches('[data-alliances]')) return setSw(sw => { sw.opts = {...sw.opts,alliances:t.checked}; unpin(sw); });
    if (t.matches('[data-on]')) return setSw(sw => { if (t.checked) { sw.on = true; sw.reinit = 1; } else sw.on = false; });
    if (t.matches('[data-s]')) return setSw(sw => { sw.nat.s = +t.value; sw.preset = ''; unpin(sw); }, 's');
    if (t.matches('[data-turn]')) { const f = turnF(+t.value); return setSw(sw => { sw.turn = Object.assign({}, sw.turn, {f:Math.abs(f - 1) < 0.002 ? 1 : f}); unpin(sw); }, 'turn'); }
    if (t.matches('[data-third]')) { const want = +t.value; setSw(sw => { sw.third = thirdTarget(want); unpin(sw); }, 'third'); othersReach(want); return; }
    if (t.matches('[data-cpct]')) { const id = t.closest('[data-cand]').dataset.cand, c = solveCand(u.page().data, id, +t.value); return setSw(sw => { sw.cand = c; }, 'c' + id); }
    if (t.matches('[data-cmix]')) { const id = t.closest('[data-cand]').dataset.cand, mx = +t.value / 100; return setSw(sw => { sw.cand = Object.assign({}, sw.cand); sw.cand[id] = Object.assign({}, sw.cand[id], {mix:mx}); unpin(sw); }, 'm' + id); }
    if (t.matches('[data-leanpop]')) { const on = t.dataset.leanpop === '1'; u.commit(p => { if (on) p.data.leanPop = true; else delete p.data.leanPop; }); draw(); refreshPresets(); body.querySelector('.us-scen-d [data-leanpop]')?.closest('details')?.setAttribute('open', ''); return; }
    if (t.matches('[data-leanadj]')) { const on = t.checked; u.commit(p => { if (on) delete p.data.leanAdj; else p.data.leanAdj = false; }); draw(); refreshPresets(); body.querySelector('.us-scen-d [data-leanadj]')?.closest('details')?.setAttribute('open', ''); return; }
    if (t.matches('[data-ideo]')) { const id = t.dataset.ideo, ax = t.dataset.ax, v = +t.value, d0 = u.page().data;
      const c = (d0.candidates || []).find(x => x.id === id), th = !c && WS_US.thirdsFor(d0).find(x => x.id === id), cur = c ? WS_US.candIdeo(d0, c) : th ? th.ideo : {e:0, s:0};
      u.commit(p => { p.data.ideo = Object.assign({}, p.data.ideo, {[id]:Object.assign({}, cur, {[ax]:v})}); if (p.data.sw) unpin(p.data.sw); }); draw(); refreshPresets(); return; }
    if (t.matches('[data-lean]')) return setSw(sw => { sw.turn = Object.assign({f:1}, sw.turn, {lean:t.value}); });
    if (t.matches('[data-a]')) return setSw(sw => { sw.nat.a = t.value; sw.preset = ''; });
    if (t.matches('[data-b]')) return setSw(sw => { sw.nat.b = t.value; sw.preset = ''; });
    if (t.matches('[data-o]')) { const k = t.dataset.o, v = k === 'third' ? t.value : Math.max(0, +t.value || 0); return setSw(sw => { sw.opts = Object.assign({}, DEF, sw.opts, {[k]:v}); }); }
  });
  body.addEventListener('click', e => {
    const pb = e.target.closest('[data-pre]');
    if (pb && pb.dataset.pre === 'real') { restoreReal(); u.toast('Original result restored — Undo to go back'); return; }
    if (pb && P) { const x = P.list.find(y => y.id === pb.dataset.pre); if (!x) return; setSw(sw => { sw.flips = {}; sw.lock = {}; sw.nat = {a:P.R.id, b:P.W.id, s:x.r.s}; sw.preset = x.id; }); u.toast(x.title + ' applied — Undo to go back'); return; }
    const cr = e.target.closest('[data-cand-reset]'); if (cr) { const id = cr.closest('[data-cand]').dataset.cand; return setSw(sw => { sw.cand = Object.assign({}, sw.cand); delete sw.cand[id]; }); }
    const tu = e.target.closest('[data-turn-real]'); if (tu) { const bto = num(u.page().data.sw.base.to); if (bto) return setSw(sw => { sw.turn = Object.assign({}, sw.turn, {f:+tu.dataset.turnReal / bto}); }); }
    if (e.target.closest('[data-realall]')) { return u.confirmBox('Restore original result', 'Restore the starting result for this election? Flips, sliders and any vote numbers you typed for this election are cleared. Candidates you swapped in stay.', 'Restore').then(ok => { if (!ok) return; restoreReal(); u.closeLayer(); u.toast('Original result restored — Undo to go back'); }); }
    const tr = e.target.closest('[data-third-real]'); if (tr) return setSw(sw => { sw.third = thirdTarget(+tr.dataset.thirdReal); });
    const ta = e.target.closest('[data-tp-add]'); if (ta) { addThird(u, ta.dataset.tpAdd); draw(); refreshPresets(); return; }
    if (e.target.closest('[data-done]')) return u.closeLayer();
    if (e.target.closest('[data-clear-regions]')) return setSw(sw => { sw.regions = {}; });
    if (e.target.closest('[data-reset]')) return setSw(sw => { sw.regions = {}; sw.opts = {...sw.opts,alliances:false}; sw.flips = {}; sw.nat.s = 0; sw.lock = {}; sw.preset = ''; sw.turn = {f:1, lean:''}; sw.third = null; sw.cand = {}; });
    if (e.target.closest('[data-settarget]')) {
      const d = u.page().data, want = parseFloat(body.querySelector('[data-target]').value); if (isNaN(want)) return;
      const at = v => num((preview(d, sw => { sw.nat.s = v; }).candidates.find(c => c.id === d.sw.nat.a) || {}).pct);
      let lo = -20, hi = 20; if (at(lo) == null) return u.toast('No national percentage to aim for');
      for (let i = 0; i < 28; i++) { const m = (lo + hi) / 2; if (at(m) < want) lo = m; else hi = m; }
      const v = Math.round((lo + hi) / 2 * 100) / 100; setSw(sw => { sw.nat.s = v; sw.preset = ''; });
      if (Math.abs(at(v) - want) > 0.2) u.toast('That target is outside what a ±20-point swing can reach');
    }
  });
}

/* ---------------- quick controls beside the infobox values (edit mode) ---------------- */
const UIu = () => WS.ui;
/* the per-candidate change that gives `want`% for one candidate (secant steps: the response isn't one-to-one once ballot
   access or empty states kick in); shares already set for other candidates are re-solved so they stay where they were put */
/* forget the shares set for candidates once something else moves them (their changes stay, their targets go) */
/* say so when the other-candidates block can't reach the share asked for (a candidate's own change is feeding it) */
function othersReach(want) { const d = UIu().page().data, now = (d.candidates || []).reduce((a, c) => a - (num(c.pct) || 0), 100);
  if (Math.abs(now - want) > 0.3) WS.ui.toast(`Other candidates can only reach ${Math.max(0, now).toFixed(1)}% with the candidate changes you've made — reset those to go further`); }
function unpin(sw) { if (!sw || !sw.cand) return; const c = {}; Object.entries(sw.cand).forEach(([k, o]) => { c[k] = Object.assign({}, o); delete c[k].t; }); sw.cand = c; }
function solveCand(d, id, want) {
  const base = U.clone((d.sw && d.sw.cand) || {});
  let pinned = Object.keys(base).filter(x => x !== id && base[x] && base[x].t != null && (d.candidates || []).some(c => c.id === x));
  if (pinned.reduce((a, x) => a + base[x].t, 0) + want > 99.5) pinned = [];   // can't all hold: just move this one
  const got = (c, x) => num(((preview(d, w => { w.cand = c; })).candidates.find(y => y.id === x) || {}).pct) || 0;
  const one = (c, x, tgt) => { const o = c[x] = Object.assign({}, c[x], {t:tgt}); let a = +o.d || 0, ga = got(c, x); if (Math.abs(ga - tgt) < 0.02) return a; let b = a + (tgt - ga), gb;
    let best = a, bestErr = Math.abs(ga - tgt);
    for (let k = 0; k < 8; k++) { c[x] = Object.assign({}, o, {d:b}); gb = got(c, x); const er = Math.abs(gb - tgt); if (er < bestErr) { bestErr = er; best = b; } if (er < 0.02) break;
      const sl = (gb - ga) / ((b - a) || 1e-9); if (Math.abs(gb - ga) < 0.005 && k > 0) break;   // no longer responding: the target is out of reach
      const st = Math.max(0.3, Math.min(5, sl > 0 ? sl : 1)), nb = Math.max(-100, Math.min(100, b + Math.max(-25, Math.min(25, (tgt - gb) / st)))); a = b; ga = gb; b = nb; }
    c[x] = Object.assign({}, o, {d:best}); return Math.round(best * 1000) / 1000; };
  const c = base; c[id] = Object.assign({}, c[id], {d:one(c, id, want), t:want});
  for (let round = 0; round < 2 && pinned.length; round++) { pinned.forEach(x => { c[x] = Object.assign({}, c[x], {d:one(c, x, c[x].t)}); }); c[id] = Object.assign({}, c[id], {d:one(c, id, want)}); }
  return c;
}
WS.usSolveCand = solveCand; WS.usSolveThird = (d, w) => solveThird(d, w);
function candDeltaG(id, want) { const d = UIu().page().data, o = (d.sw.cand || {})[id] || {}; let dl = +o.d || 0; const now = num((d.candidates.find(c => c.id === id) || {}).pct) || 0; dl += want - now;
  for (let k = 0; k < 5; k++) { const p = preview(d, w => { w.cand = Object.assign({}, w.cand, {[id]:Object.assign({}, o, {d:dl, t:want})}); }), got = num((p.candidates.find(c => c.id === id) || {}).pct) || 0; if (Math.abs(got - want) < 0.03) break; dl += want - got; }
  return Math.round(dl * 1000) / 1000; }
function thirdTargetG(want) { return solveThird(UIu().page().data, want); }
function mini(kind, id) {
  const u = UIu(), pg = u.page(); if (!usable(pg)) return;
  if (!pg.data.sw || !('to' in pg.data.sw.base)) u.commit(() => {});
  const d0 = u.page().data, c0 = (d0.candidates || []).find(c => c.id === id);
  const b = u.modal(kind === 'cand' ? (U.text(c0 && c0.name) || 'Candidate') : 'Turnout & other candidates', '<div class="us-scen us-mini" data-body></div>', {small:true});
  if (WS.dockPanel) WS.dockPanel(b);
  const body = b.querySelector('[data-body]');
  const summary = p => { const T = WS.usMap.tally(p); return p.candidates.map(c => `${esc(last(c.name))} ${esc(String(c.pct || '–'))}% · ${T.ev[c.id] || 0} EV`).join(' &nbsp;|&nbsp; '); };
  const draw = () => {
    const d = u.page().data, sw = d.sw, cs = d.candidates || [], nm = x => last((cs.find(c => c.id === x) || {}).name);
    let h = `<div class="us-scen-read" data-sum>${summary(d)}</div>`;
    if (kind === 'cand') {
      const c = cs.find(x => x.id === id); if (!c) { body.innerHTML = '<p class="ws-note">Candidate not found.</p>'; return; }
      const bigs = bigsOf(d);
      const o = (sw.cand || {})[id] || {}, big = bigs.includes(id), A = big ? (bigs.find(x => x !== id) || '') : bigs[0], Bn = big || bigs.length < 2 ? 'Other candidates' : nm(bigs[1]), mix = defMix(d, id, bigs, o);
      let R = null; try { R = WS_US.buildElection(curYear(d), d.simulation); } catch (e) {} const r = R && (R.candidates || []).find(x => x.id === id), rp = r ? num(r.pct) : null, cur = num(c.pct) || 0;
      h += cs.length < 2 ? '<p class="ws-note">Needs at least two candidates.</p>' : `<h3>Vote share</h3><input type="range" class="us-scen-range" data-cpct style="accent-color:${esc(WS.usPartyColor(WS.ctx(u.profile()),d,c))}" min="0" max="${Math.max(60, Math.ceil(cur + 15))}" step="0.1" value="${cur.toFixed(1)}" aria-label="Vote share">
        <div class="us-scen-line"><span class="ws-note" data-cv>${cur.toFixed(1)}%${rp != null ? ` (original ${rp.toFixed(1)}%)` : ''}</span>${o.d ? '<button type="button" class="ws-mini" data-cand-reset>↺ Reset</button>' : ''}</div>
        <h3>Takes votes from</h3><div class="us-cand-mix"><span>◀ ${esc(nm(A))}</span><input type="range" data-cmix min="0" max="100" step="5" value="${Math.round(mix * 100)}" aria-label="Where the votes come from"><span>${esc(Bn)} ▶</span></div>
        <div class="ws-note" data-mv>${Math.round(mix * 100)}% from ${esc(nm(A))}, ${100 - Math.round(mix * 100)}% from ${esc(Bn)}</div>`;
    } else {
      const bto = num(sw.base.to), f = +(sw.turn && sw.turn.f) || 1; let realTo = null; try { realTo = num(WS_US.buildElection(curYear(d), d.simulation).turnout); } catch (e) {}
      h += `<h3>Turnout</h3><input type="range" class="us-scen-range" data-turn min="${bto ? Math.max(10, Math.round(bto * 0.5)) : 50}" max="${bto ? Math.min(98, Math.round(bto * 1.5)) : 150}" step="0.5" value="${bto ? (bto * f).toFixed(1) : Math.round(f * 100)}" aria-label="Turnout">
        <div class="us-scen-line"><span class="ws-note" data-tv>${bto ? `${(bto * f).toFixed(1)}%${realTo != null ? ` (original ${realTo}%)` : ''}` : `Votes cast ${Math.round(f * 100)}% of real`}</span>${bto && realTo != null && Math.abs(bto * f - realTo) > 0.05 ? `<button type="button" class="ws-mini" data-turn-real="${realTo}">↺ Reset</button>` : ''}</div>
        <div class="us-scen-line"><span>New voters lean</span><select class="ws-in" data-lean aria-label="New voters lean to"><option value="">Evenly</option>${cs.map(c => `<option value="${c.id}"${(sw.turn || {}).lean === c.id ? ' selected' : ''}>${esc(last(c.name))}</option>`).join('')}</select></div>`;
      if (cs.length >= 2) { const irl = realThird(d), now = Math.max(0, cs.reduce((a, c) => a - (num(c.pct) || 0), 100));
        h += `<h3>Other candidates</h3><input type="range" class="us-scen-range" data-third min="0" max="${Math.max(30, Math.ceil(now + 10))}" step="0.1" value="${now.toFixed(1)}" aria-label="Share of the vote for other candidates">
        <div class="us-scen-line"><span class="ws-note" data-thv>${now.toFixed(1)}% of the vote${irl != null ? ` (original ${irl.toFixed(1)}%)` : ''}</span>${irl != null && Math.abs(now - irl) > 0.05 ? `<button type="button" class="ws-mini" data-third-real="${irl.toFixed(2)}">↺ Reset</button>` : ''}</div>`; }
    }
    h += `<div class="us-scen-foot"><button type="button" class="ws-btn" data-full>All scenario controls…</button><button type="button" class="ws-btn ws-primary" data-done>Done</button></div>`;
    body.innerHTML = h;
  };
  const setSw = (fn, key) => { u.commit(p => { fn(p.data.sw); }, key ? {merge:'usw:' + key} : {}); draw(); };
  const onHistM = e => { if (!e.target.closest || !e.target.closest('#ws-undo,#ws-redo,#ws-t-undo,#ws-t-redo')) return; setTimeout(() => { if (document.contains(body) && usable(u.page())) { if (!u.page().data.sw) u.commit(() => {}); draw(); } }, 30); };
  document.addEventListener('click', onHistM, true);
  { const me = b.closest('.ws-modal'), pc = me.onLayerClose; me.onLayerClose = () => { document.removeEventListener('click', onHistM, true); if (pc) pc(); }; }
  const prevSum = patch => { const d = u.page().data, p = preview(d, patch); body.querySelector('[data-sum]').innerHTML = summary(p) + ' <small>(release to apply)</small>'; };
  draw();
  body.addEventListener('input', e => { const t = e.target;
    if (t.matches('[data-cpct]')) { const dl = candDeltaG(id, +t.value); body.querySelector('[data-cv]').textContent = (+t.value).toFixed(1) + '%'; prevSum(w => { w.cand = Object.assign({}, w.cand, {[id]:Object.assign({}, (w.cand || {})[id], {d:dl, t:+t.value})}); }); }
    if (t.matches('[data-cmix]')) { const sp = body.querySelectorAll('.us-cand-mix span'); body.querySelector('[data-mv]').textContent = `${t.value}% from ${sp[0].textContent.replace('◀ ', '')}, ${100 - t.value}% from ${sp[1].textContent.replace(' ▶', '')}`; }
    if (t.matches('[data-turn]')) { const bto = num(u.page().data.sw.base.to), f = bto ? +t.value / bto : +t.value / 100; body.querySelector('[data-tv]').textContent = bto ? `${(+t.value).toFixed(1)}%` : `Votes cast ${t.value}% of real`; prevSum(w => { w.turn = Object.assign({}, w.turn, {f}); }); }
    if (t.matches('[data-third]')) { const tg = thirdTargetG(+t.value); body.querySelector('[data-thv]').textContent = `${(+t.value).toFixed(1)}% of the vote`; prevSum(w => { w.third = tg; }); }
  });
  body.addEventListener('change', e => { const t = e.target;
    if (t.matches('[data-cpct]')) { const c = solveCand(UIu().page().data, id, +t.value); return setSw(sw => { sw.cand = c; }, 'c' + id); }
    if (t.matches('[data-cmix]')) return setSw(sw => { sw.cand = Object.assign({}, sw.cand); sw.cand[id] = Object.assign({}, sw.cand[id], {mix:+t.value / 100}); unpin(sw); }, 'm' + id);
    if (t.matches('[data-turn]')) { const bto = num(u.page().data.sw.base.to), f = bto ? +t.value / bto : +t.value / 100; return setSw(sw => { sw.turn = Object.assign({}, sw.turn, {f:Math.abs(f - 1) < 0.002 ? 1 : f}); unpin(sw); }, 'turn'); }
    if (t.matches('[data-lean]')) return setSw(sw => { sw.turn = Object.assign({f:1}, sw.turn, {lean:t.value}); });
    if (t.matches('[data-third]')) { const want = +t.value; setSw(sw => { sw.third = thirdTargetG(want); unpin(sw); }, 'third'); othersReach(want); return; }
  });
  body.addEventListener('click', e => {
    if (e.target.closest('[data-done]')) return u.closeLayer();
    if (e.target.closest('[data-full]')) { u.closeLayer(); return open(); }
    if (e.target.closest('[data-cand-reset]')) return setSw(sw => { sw.cand = Object.assign({}, sw.cand); delete sw.cand[id]; });
    const tu = e.target.closest('[data-turn-real]'); if (tu) { const bto = num(u.page().data.sw.base.to); if (bto) return setSw(sw => { sw.turn = Object.assign({}, sw.turn, {f:+tu.dataset.turnReal / bto}); }); }
    const tr = e.target.closest('[data-third-real]'); if (tr) return setSw(sw => { sw.third = thirdTargetG(+tr.dataset.thirdReal); });
  });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-ustune]'); if (!b) return; e.preventDefault(); e.stopPropagation(); const [k, id] = b.dataset.ustune.split('|'); mini(k, id); }, true);
/* re-enable: take the page as it is now as the starting point */
const prevAfter = WS.afterMutate;
WS.afterMutate = (pg, pre) => { if (usable(pg) && pg.data.sw && pg.data.sw.reinit) { const on = pg.data.sw.on; delete pg.data.sw.reinit; init(pg.data); pg.data.sw.on = on; return; } prevAfter(pg, pre); };

document.addEventListener('click', e => { const b = e.target.closest('[data-usscen]'); if (b) { e.preventDefault(); open(); } });
const active = d => { const sw = d && d.sw; if (!sw) return false; return !!(sw.opts?.alliances || Object.values(sw.regions || {}).some(Boolean) || Object.keys(sw.flips || {}).length || (sw.nat && +sw.nat.s) || (sw.turn && (+sw.turn.f !== 1 && sw.turn.f != null || sw.turn.lean)) || sw.third != null || Object.values(sw.cand || {}).some(o => o && +o.d)); };
WS.usSwing = {active, open, mini, needLabel, vsReal, hist, derive, solve};
})();
