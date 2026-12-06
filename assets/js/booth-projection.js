// Projects each polling place’s 2025 result to the 2028 forecast for its seat.
// Each place keeps its own 2025 pattern and moves with the seat: first preferences are scaled party by party so the places add up to the seat’s forecast,
// and the two-candidate result is shifted in log-odds by one common amount so the places add up to the seat’s forecast result (less the late votes counted after the booths).
(function (root) {
  const sig = z => 1 / (1 + Math.exp(-z)), logit = p => { p = Math.min(0.99, Math.max(0.01, p)); return Math.log(p / (1 - p)); };
  // find the common shift c so that the vote-weighted mean of sig(z + c) equals the target (a proportion)
  function calibrate(z, w, target) {
    const W = w.reduce((a, b) => a + b, 0) || 1; let lo = -9, hi = 9;
    for (let k = 0; k < 60; k++) { const c = (lo + hi) / 2, m = z.reduce((a, v, i) => a + w[i] * sig(v + c), 0) / W; if (m < target) lo = c; else hi = c; }
    return (lo + hi) / 2;
  }
  // o.b: polling places [lat, lon, two-candidate votes, share of the 2025 winner x1000, type, name, swing, first preferences [votes, swing]..., [Labor, Coalition] two-party votes]
  // o.c: candidates [surname, party]; o.f: the 2025 finalists [[surname, party], ...] winner first; o.grp(party) -> group index
  // o.g28: the seat’s forecast first-preference share by group (percent); o.w, o.r: forecast finalist groups; o.target: forecast share of o.w (percent);
  // o.late: points the late votes add for o.w; o.tpp: forecast Labor two-party share (percent) or null
  function project(o) {
    const NG = o.g28.length, N = o.b.length;
    const gp = o.b.map(x => { const g = new Array(NG).fill(0); let T = 0; if (x[7]) o.c.forEach((c, j) => { const v = x[7][2 * j] || 0; g[o.grp(c[1])] += v; T += v; }); return { g, T }; });
    const g25 = gp.map(({ g, T }) => g.map(v => (T ? v / T * 100 : 0)));
    const wt = gp.map(p => p.T), WT = wt.reduce((a, b) => a + b, 0) || 1;
    let g = g25.map(r => r.slice());
    for (let it = 0; it < 6; it++) {
      const mean = new Array(NG).fill(0); g.forEach((r, i) => r.forEach((v, k) => { mean[k] += v * wt[i] / WT; }));
      g = g.map(r => { const n = r.map((v, k) => (o.g28[k] <= 0 ? 0 : mean[k] > 1e-9 ? v * o.g28[k] / mean[k] : o.g28[k])); const s = n.reduce((a, b) => a + b, 0) || 1; return n.map(v => v * 100 / s); });
    }
    const gw25 = o.grp(o.f[0][1]), gr25 = o.grp(o.f[1][1]), same = (gw25 === o.w && gr25 === o.r) || (gw25 === o.r && gr25 === o.w);
    const base = o.b.map(x => (gw25 === o.w ? x[3] / 1000 : 1 - x[3] / 1000));
    const z = same ? base.map(logit) : g.map(r => 0.9 * Math.log((r[o.w] + 0.5) / (r[o.r] + 0.5)));
    const z25 = same ? null : g25.map(r => 0.9 * Math.log((r[o.w] + 0.5) / (r[o.r] + 0.5)));
    const votes = o.b.map(x => x[2]), c = calibrate(z, votes, (o.target - o.late) / 100);
    let tz = null, c2 = 0;
    const hasT = o.tpp != null && o.b.some(x => x[8]);
    if (hasT) { tz = o.b.map(x => (x[8] ? logit(x[8][0] / (x[8][0] + x[8][1])) : 0)); c2 = calibrate(tz, o.b.map((x, i) => (x[8] ? x[2] : 0)), o.tpp / 100); }
    return o.b.map((x, i) => ({
      a: sig(z[i] + c) * 100, d: same ? (sig(z[i] + c) - base[i]) * 100 : (sig(z[i] + c) - sig(z25[i] + c)) * 100,
      fp: g[i].map((v, k) => [k, v, v - g25[i][k]]).filter(t => t[1] > 0.05).sort((p, q) => q[1] - p[1]),
      tpp: hasT && x[8] ? sig(tz[i] + c2) * 100 : null, tppd: hasT && x[8] ? (sig(tz[i] + c2) - x[8][0] / (x[8][0] + x[8][1])) * 100 : null
    }));
  }
  const api = { project, calibrate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.BOOTHPROJ = api;
})(typeof window !== 'undefined' ? window : globalThis);
