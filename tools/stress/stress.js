/* in-page stress test for the US vote engine. window.STRESS(label, seed, nOps) -> {label, ops:[...], errors:[...], acc:{...}} */
(function () {
const U = WS.util, num = v => { const n = U.num(v); return n == null ? 0 : n; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const page = () => WS.ui.page(), D = () => page().data;
const live = () => new Set((D().candidates || []).map(c => c.id));
const panel = () => document.querySelector('.us-scen');
async function openPanel() { if (!panel()) { WS.usSwing.open(); await sleep(150); } return panel(); }
async function setRange(sel, v) { const p = await openPanel(); const r = p && p.querySelector(sel); if (!r) return false; r.value = v; r.dispatchEvent(new Event('input', {bubbles:true})); r.dispatchEvent(new Event('change', {bubbles:true})); await sleep(30); return true; }
async function setSelect(sel, v) { const p = await openPanel(); const r = p && p.querySelector(sel); if (!r) return false; r.value = String(v); if (r.value !== String(v)) { const o = document.createElement('option'); o.value = v; r.appendChild(o); r.value = v; } r.dispatchEvent(new Event('change', {bubbles:true})); await sleep(30); return true; }
const snapVotes = d => JSON.stringify(Object.fromEntries(Object.entries(d.map.states).map(([k, s]) => [k, [s.w, s.votes, s.total, (s.dist || []).map(z => [z.w, z.votes])]])));

/* ---------- invariants ---------- */
let OFF = {}, QUIRK = new Set();
function check(tag, errs) {
  const d = D(), S = d.map.states, ids = live(), cs = d.candidates || [], sw = d.sw || {};
  const E = m => errs.push(tag + ': ' + m);
  let totS = 0; const sums = {}; cs.forEach(c => { sums[c.id] = 0; });
  Object.entries(S).forEach(([k, s]) => {
    if (s.nv) return;
    const V = s.votes || {}, T = num(s.total); totS += T;
    let vs = 0; Object.entries(V).forEach(([id, v]) => { const n = U.num(v); if (n == null || !isFinite(n)) E(`${k} votes[${id}] not a number (${v})`); else { if (n < 0) E(`${k} votes[${id}] negative ${n}`); vs += n; if (id in sums) sums[id] += n; } });
    if (T && vs > T * 1.0005 + 2) E(`${k} candidate votes ${Math.round(vs)} exceed total ${T}`);
    if (s.w && !ids.has(s.w)) E(`${k} won by a candidate not in the infobox (${s.w})`);
    const flipped = sw.flips && (k in sw.flips), forced = s.faithless || s.split;
    if (!flipped && !forced && s.w) { let best = null; Object.keys(V).forEach(id => { if (ids.has(id) && (best == null || num(V[id]) > num(V[best]))) best = id; });
      if (best && best !== s.w && num(V[best]) - num(V[s.w]) > 1) { if (tag === 'start') QUIRK.add(k + s.w); else if (!QUIRK.has(k + s.w)) E(`${k} winner ${s.w} (${V[s.w]}) but ${best} leads (${V[best]})`); } }
    if (!s.w && !flipped && Object.keys(V).some(id => ids.has(id) && num(V[id]) > 0)) E(`${k} has votes but no winner`);
  });
  cs.forEach(c => { const v = num(c.votes); if (tag === 'start') OFF[c.id] = v - sums[c.id]; if (Math.abs(v - sums[c.id] - (OFF[c.id] || 0)) > 60) E(`${U.text(c.name)} votes ${v} ≠ state sum ${Math.round(sums[c.id])}`);
    const p = num(c.pct), tv = num(d.totalVotes) || totS; if (tv && Math.abs(p - v / tv * 100) > 0.06) E(`${U.text(c.name)} pct ${p} ≠ ${(v / tv * 100).toFixed(2)}`);
    if (!isFinite(p) || p < 0 || p > 100) E(`${U.text(c.name)} pct out of range ${c.pct}`); });
  if (tag === 'start' && OFF.tv == null) OFF.tv = num(d.totalVotes) - totS;
  if (num(d.totalVotes) && Math.abs(num(d.totalVotes) - totS - (OFF.tv || 0)) > Math.max(50, totS * 0.0005) && Math.abs(num(d.totalVotes) - totS) > 50) E(`totalVotes ${d.totalVotes} ≠ state totals ${totS}`);
  if (tag === 'start') OFF.tv = num(d.totalVotes) - totS;
  const pctSum = cs.reduce((a, c) => a + num(c.pct), 0); if (pctSum > 100 + 0.05 * cs.length) E(`candidate % add to ${pctSum.toFixed(2)}`);
  const T = WS.usMap.tally(d), evSum = Object.values(T.ev).reduce((a, b) => a + b, 0);
  if (evSum > T.total) E(`EV ${evSum} > total ${T.total}`);
  // what the infobox shows
  cs.forEach(c => { if (c.evOv) return; if (num(c.ev) !== T.ev[c.id] && c.ev != null && c.ev !== '') E(`${U.text(c.name)} infobox EV ${c.ev} ≠ map ${T.ev[c.id]}`); });
  const html = document.querySelector('#ws-article') ? document.querySelector('#ws-article').innerHTML : '';
  if (/NaN|undefined%|Infinity/.test(html.replace(/data-[\w-]+="[^"]*"/g, ''))) E('page shows NaN/undefined/Infinity');
}

/* ---------- operations ---------- */
async function run(label, seed, nOps) {
  const R = rng(seed), pick = a => a[Math.floor(R() * a.length)], errs = [], ops = [], acc = {cand:[], nat:[], turn:[], third:[], ideo:[]};
  OFF = {}; QUIRK = new Set(); await WS.usSwitchYear(label); await sleep(200); WS.ui.closeLayer && WS.ui.closeLayer();
  WS.ui.commit(p => { const a = p.data.archive; p.data = WS_US.buildElection(label); p.data.archive = a; }); await sleep(200);
  const real = snapVotes(WS_US.buildElection(label));
  if (snapVotes(D()) !== real) errs.push('fresh page differs from the real result before any change');
  check('start', errs);
  const cands = () => D().candidates || [];
  const doOp = async (name, fn, multi) => { const undoTest = !multi && R() < 0.2; if (undoTest) await sleep(1600); const before = JSON.stringify(D()); ops.push(name + (undoTest ? ' [undo test]' : '')); try { await fn(); } catch (e) { errs.push(`${name}: threw ${e && e.message}`); } await sleep(20); check(name, errs);
    if (undoTest) { // undo then redo: undo must restore exactly
      WS.ui.closeLayer && WS.ui.closeLayer(); document.querySelector('#ws-undo, [data-act=undo], #ws-t-undo') && document.querySelector('#ws-undo, [data-act=undo], #ws-t-undo').click(); await sleep(60);
      const after = JSON.stringify(D()); if (after !== before) { const a = JSON.parse(after), b = JSON.parse(before); const diff = Object.keys(Object.assign({}, a, b)).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])); errs.push(`${name}: undo did not restore (${diff.join(',')})`); }
      document.querySelector('#ws-redo, [data-act=redo], #ws-t-redo') && document.querySelector('#ws-redo, [data-act=redo], #ws-t-redo').click(); await sleep(60); check(name + ' (redo)', errs); } };
  for (let i = 0; i < nOps * 2; i++) {
    const phaseA = i < nOps, cs = cands(); let r = R(); if (phaseA && r >= 0.79 && r < 0.95) r = 0.5 + R() * 0.25;
    if (i === nOps) { // end of phase A: neutral settings must give the real result back exactly
      WS.ui.closeLayer && WS.ui.closeLayer(); WS.ui.commit(p => { const sw = p.data.sw; if (sw) { sw.cand = {}; sw.nat.s = 0; sw.turn = {f:1}; sw.third = null; sw.flips = {}; } p.data.ideo = {}; }); await sleep(40);
      const a = JSON.parse(snapVotes(D())), b = JSON.parse(real), bad = Object.keys(b).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
      if (bad.length) errs.push(`neutral settings after phase A changed ${bad.length} states (${bad.slice(0, 5).join(',')}): e.g. ${bad[0]} ${JSON.stringify(a[bad[0]]).slice(0, 160)} vs real ${JSON.stringify(b[bad[0]]).slice(0, 160)}`); ops.push('--- neutral check ---'); }
    if (r < 0.22) { // one candidate to a target vote share
      const c = pick(cs), base = num(c.pct), tgt = Math.max(0.3, Math.min(70, base + (R() * 16 - 6)));
      await doOp(`cand ${U.text(c.name)} → ${tgt.toFixed(1)}%`, async () => { if (!(await setRange(`[data-cand="${c.id}"] [data-cpct]`, tgt.toFixed(1)))) throw new Error('no slider');
        const got = num(cands().find(x => x.id === c.id).pct); acc.cand.push(Math.abs(got - tgt)); if (Math.abs(got - tgt) > 0.25) errs.push(`cand ${U.text(c.name)} asked ${tgt.toFixed(1)} got ${got}`); });
    } else if (r < 0.32) { // several candidates' shares at once
      const k = Math.min(cs.length, 2 + Math.floor(R() * 2)), set = cs.slice().sort(() => R() - .5).slice(0, k), tg = set.map(c => Math.max(0.3, num(c.pct) + (R() * 8 - 4)));
      await doOp(`multi ${set.map((c, j) => last(c) + '→' + tg[j].toFixed(1)).join(', ')}`, async () => { for (let j = 0; j < k; j++) await setRange(`[data-cand="${set[j].id}"] [data-cpct]`, tg[j].toFixed(1));
        const got = set.map(c => num(cands().find(x => x.id === c.id).pct)); const lastErr = Math.abs(got[k - 1] - tg[k - 1]); acc.cand.push(lastErr);
        const drift = set.slice(0, k - 1).map((c, j) => Math.abs(got[j] - tg[j])); if (Math.max(0, ...drift) > 3) ops.push(`  note: earlier targets drifted by up to ${Math.max(...drift).toFixed(2)} pts after setting the last one`); }, true);
    } else if (r < 0.40) { // mix
      const c = pick(cs), m = Math.round(R() * 100);
      await doOp(`mix ${last(c)} ${m}`, async () => { await setRange(`[data-cand="${c.id}"] [data-cmix]`, m); });
    } else if (r < 0.52) { // national swing between the top two
      const s = Math.round((R() * 16 - 8) * 10) / 10;
      await doOp(`national swing ${s}`, async () => { const d0 = D(), a = d0.sw && d0.sw.nat && d0.sw.nat.a, b = d0.sw && d0.sw.nat && d0.sw.nat.b;
        const ma = c => num((cands().find(x => x.id === c) || {}).pct); const m0 = ma(a) - ma(b), s0 = +(d0.sw.nat.s || 0);
        await setRange('[data-s]', s); const m1 = ma(a) - ma(b); if (a && b) acc.nat.push({want:2 * (s - s0), got:m1 - m0}); });
    } else if (r < 0.58) { // turnout
      const f = 0.7 + R() * 0.6;
      await doOp(`turnout ×${f.toFixed(2)}`, async () => { const p = await openPanel(), t = p.querySelector('[data-turn]'); if (!t) return; const v = Math.max(+t.min, Math.min(+t.max, (+t.value) * f)); const tv0 = num(D().totalVotes); await setRange('[data-turn]', v.toFixed(1));
        acc.turn.push(num(D().totalVotes) / (tv0 || 1)); });
    } else if (r < 0.65) { // others block
      const p = await openPanel(), t = p && p.querySelector('[data-third]'); if (!t) { i--; continue; }
      const v = Math.max(+t.min, Math.min(+t.max, R() * Math.min(+t.max, 25)));
      await doOp(`others → ${v.toFixed(1)}%`, async () => { await setRange('[data-third]', v.toFixed(1)); const now = cands().reduce((a, c) => a - num(c.pct), 100); acc.third.push(Math.abs(now - v)); if (Math.abs(now - v) > 0.3) errs.push(`others asked ${v.toFixed(1)} got ${now.toFixed(2)} [third=${D().sw.third} cand=${JSON.stringify(D().sw.cand)} nat=${JSON.stringify(D().sw.nat)} turn=${JSON.stringify(D().sw.turn)} slider=${t.min}-${t.max}]`); });
    } else if (r < 0.75) { // ideology change (candidate or a third party)
      const p = await openPanel(), sels = p ? [...p.querySelectorAll('[data-ideo]')] : []; if (!sels.length) { i--; continue; }
      const s = pick(sels), id = s.dataset.ideo, ax = s.dataset.ax, v = pick(WS_US.IDEO_STEPS);
      await doOp(`ideology ${id}.${ax} = ${v}`, async () => { await setSelect(`[data-ideo="${id}"][data-ax="${ax}"]`, v);
        const got = (D().ideo || {})[id]; if (!got || Math.abs(got[ax] - v) > 1e-9) errs.push(`ideology ${id}.${ax} not stored (${JSON.stringify(got)})`); });
    } else if (r < 0.79) { // remove an ideology override
      const io = Object.keys(D().ideo || {}); if (!io.length) { i--; continue; } const id = pick(io);
      await doOp(`reset ideology ${id}`, async () => { WS.ui.commit(p => { const o = Object.assign({}, p.data.ideo); delete o[id]; p.data.ideo = o; }); });
    } else if (r < 0.86) { // add a real third-party candidate
      const T = (WS_US.thirdsFor(D()) || []).filter(t => t.n); if (!T.length || cs.length >= 6) { i--; continue; } const t = pick(T);
      await doOp(`add ${t.n}`, async () => { WS.ui.closeLayer && WS.ui.closeLayer(); WS.usAddThird(t.id); await sleep(80); if (!cands().some(c => U.text(c.name).includes(t.n.split(' ').pop()))) errs.push(`add ${t.n}: not in infobox`); });
    } else if (r < 0.90) { // add a made-up candidate and give them a share
      if (cs.length >= 6) { i--; continue; }
      await doOp('add hand-made candidate', async () => { WS.ui.closeLayer && WS.ui.closeLayer(); const id = 'cx' + i; WS.ui.commit(p => { p.data.candidates.push(Object.assign(WS.tplNew.uscand(), {id, name:'Test Person ' + i, pty:{party:'ind', color:''}})); }); await sleep(60);
        const tgt = 3 + R() * 8; await setRange(`[data-cand="${id}"] [data-cpct]`, tgt.toFixed(1)); const got = num((cands().find(x => x.id === id) || {}).pct); acc.cand.push(Math.abs(got - tgt)); if (Math.abs(got - tgt) > 0.3) errs.push(`hand-made asked ${tgt.toFixed(1)} got ${got}`); }, true);
    } else if (r < 0.95) { // remove a candidate (never below two)
      if (cs.length <= 2) { i--; continue; } const c = pick(cs.slice(1)), idx = cs.indexOf(c);
      await doOp(`remove ${U.text(c.name)}`, async () => { WS.ui.closeLayer && WS.ui.closeLayer(); WS.usCandMenu(`data.candidates.${idx}`, document.body); await sleep(60); const b = [...document.querySelectorAll('button,li')].filter(x => /Remove candidate/.test(x.textContent)).pop(); if (!b) throw new Error('no remove'); b.click(); await sleep(80);
        if (cands().some(x => x.id === c.id)) errs.push('remove: still there'); });
    } else { // clear several per-candidate swings at once
      const ids = Object.keys((D().sw || {}).cand || {}); if (!ids.length) { i--; continue; }
      await doOp(`clear ${ids.length} candidate swings`, async () => { WS.ui.commit(p => { p.data.sw.cand = {}; }); });
    }
  }
  // lean test: a small left candidate gains more in left states, a right one in right states
  const LN = WS_US.lean ? WS_US.lean(D()) : null, small = cands().slice().sort((a, z) => num(a.pct) - num(z.pct))[0];
  if (LN && small && cands().length > 2) {
    for (const e of [-.8, .8]) {
      WS.ui.commit(p => { p.data.sw.cand = Object.assign({}, p.data.sw.cand, {[small.id]:{d:0}}); p.data.ideo = Object.assign({}, p.data.ideo, {[small.id]:{e, s:e}}); }); await sleep(40);
      const before = Object.fromEntries(Object.entries(D().map.states).map(([k, s]) => [k, num((s.votes || {})[small.id]) / (num(s.total) || 1)]));
      WS.ui.commit(p => { p.data.sw.cand = Object.assign({}, p.data.sw.cand, {[small.id]:{d:5}}); }); await sleep(40);
      const ks = Object.keys(LN).filter(k => k.length === 2 && D().map.states[k] && !D().map.states[k].nv && ((D().map.states[k].votes || {})[small.id] != null));
      const g = ks.map(k => num((D().map.states[k].votes || {})[small.id]) / (num(D().map.states[k].total) || 1) - before[k]), l = ks.map(k => LN[k]);
      const m = a => a.reduce((x, y) => x + y, 0) / a.length, mg = m(g), ml = m(l); let cv = 0, vg = 0, vl = 0; g.forEach((x, j) => { cv += (x - mg) * (l[j] - ml); vg += (x - mg) ** 2; vl += (l[j] - ml) ** 2; });
      const corr = cv / Math.sqrt(vg * vl || 1); acc.ideo.push({e, corr:+corr.toFixed(2), n:ks.length, who:U.text(small.name), id:small.id, pct:small.pct, ideo:JSON.stringify(WS_US.candIdeo(D(), cands().find(c => c.id === small.id))), bigs:cands().map(c => c.id + ':' + c.pct).join(' '), g:g.slice(0, 6).map(x => +(x * 100).toFixed(2))});
      if (ks.length > 8 && (e < 0 ? corr < 0.1 : corr > -0.1)) errs.push(`lean: ${U.text(small.name)} at ${e} gained ${corr.toFixed(2)} correlated with state left-lean (expected ${e < 0 ? 'positive' : 'negative'})`);
    }
  }
  return {label, ops, errors:[...new Set(errs)], acc};
}
const last = c => U.text(c.name).split(' ').pop();
window.STRESS = run;
})();
