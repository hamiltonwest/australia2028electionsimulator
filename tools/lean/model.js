// Fits the lean model: measurement noise per source, era and axis by EM; drift and landslide factor by a grid scored on
// the tuning elections; calibration of ± against Berry et al. Then precomputes every election's default lean.
global.window = {}; const P = '/home/claude/repo/assets/wiki-studio/', fs = require('fs');
const DATA = P + 'us-lean-data.js'; let src = fs.readFileSync(DATA, 'utf8');
// start from a clean data file (no previous model or precomputed leans)
const strip = js => js.replace(/\nwindow\.WS_US\.leanData\._model = [^\n]*;\n/, '\n').replace(/\nwindow\.WS_US\.leanData\._pre = [^\n]*;\n/, '\n');
src = strip(src); fs.writeFileSync(DATA, src);
['us-data.js', 'us-elections.js', 'us-thirds.js', 'us-lean-data.js'].forEach(f => require(P + f));
const US = window.WS_US, core = US._leanCore, Ls = US.electionLabels, BM = require(P + 'lean-benchmarks.json');
const {score} = require('/tmp/sweep.js');
const C = {}; Ls.forEach(l => { C[l] = core.components(l, null, true); });
const yr = l => parseInt(l, 10);
function em(q, ls, iters) {
  let sig = {};
  for (let it = 0; it < iters; it++) {
    US.leanCfg = {model:{q, ls, k:1, sig}}; core.resetModel(); const F = core.fullModel(true);
    const acc = {};
    Ls.forEach(l => { const b = core.bucket(yr(l)), c = C[l], f = F[l]; if (!c) return;
      Object.keys(c).forEach(k => { if (k.length > 2 || !f[k]) return; const r = f[k];
        Object.keys(c[k]).forEach(t => { for (let ax = 0; ax < 2; ax++) { let e = c[k][t][ax] - r[ax], v = r[2 + ax];
          if (t === 'p' && core.isLandslide(l)) { e /= ls; v /= ls * ls; }
          const a = acc[b + t + ax] = acc[b + t + ax] || [0, 0]; a[0] += e * e + v; a[1]++; } }); }); });
    const ns = {}; Object.keys(acc).forEach(key => { const b = key[0], t = key[1], ax = +key[2]; ns[b] = ns[b] || {}; ns[b][t] = ns[b][t] || [9, 9]; ns[b][t][ax] = Math.max(1.5, Math.sqrt(acc[key][0] / acc[key][1])); });
    sig = ns;
  }
  return sig;
}
let best = null;
for (const q of [1, 2, 3, 4, 6]) for (const ls of [1, 1.5]) {
  const sig = em([q, q], ls, 8); US.leanCfg = {model:{q:[q, q], ls, k:1, sig}}; US.leanReset(); Ls.forEach(l => { C[l] && 0; });
  const t = score('tune'); console.log('q', q, 'ls', ls, 'TUNE', JSON.stringify(t)); if (!best || t.total > best.t.total) best = {q, ls, sig, t};
}
// calibration: on the tuning years, how far the lean is from Berry et al. (after a linear fit) relative to the model's ±
US.leanCfg = {model:{q:[best.q, best.q], ls:best.ls, k:1, sig:best.sig}}; US.leanReset();
const zs = []; Object.entries(BM.berry).filter(([y]) => +y % 8 === 0).forEach(([y, B]) => { const d = US.buildElection(y), L = US.lean(d), D = US.leanDetail(d), ks = Object.keys(B).filter(k => L[k] != null);
  const xs = ks.map(k => B[k]), ys = ks.map(k => L[k]), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length;
  const bb = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
  ks.forEach((k, i) => zs.push(Math.abs(ys[i] - (my + bb * (xs[i] - mx))) / D[k].u)); });
zs.sort((a, b) => a - b); const kc = +(zs[zs.length >> 1] / .6745).toFixed(2);
const model = {q:[best.q, best.q], ls:best.ls, k:kc, sig:{}};
Object.entries(best.sig).forEach(([b, o]) => { model.sig[b] = {}; Object.entries(o).forEach(([t, v]) => { model.sig[b][t] = [+v[0].toFixed(2), +v[1].toFixed(2)]; }); });
console.log('MODEL', JSON.stringify(model));
// precompute every election's default lean
US.leanCfg = {model}; US.leanReset(); const F = core.fullModel(true), pre = {};
Ls.forEach(l => { pre[l] = {}; Object.entries(F[l] || {}).forEach(([k, r]) => { pre[l][k] = r.map((v, i) => i === 2 || i === 3 || i === 5 || i === 7 ? +v.toFixed(2) : +v.toFixed(1)); }); });
src = strip(fs.readFileSync(DATA, 'utf8'));
src += `window.WS_US.leanData._model = ${JSON.stringify(model)};\nwindow.WS_US.leanData._pre = ${JSON.stringify(pre)};\n`;
fs.writeFileSync(DATA, src); console.log('wrote', Math.round(src.length / 1024), 'KB');
