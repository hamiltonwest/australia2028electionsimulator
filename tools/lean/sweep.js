// Scores era configurations on a tuning set and an untouched test set.
global.window = global.window || {}; const P = '/home/claude/repo/assets/wiki-studio/';
['us-data.js', 'us-elections.js', 'us-thirds.js', 'us-lean-data.js'].forEach(f => require(P + f));
const US = window.WS_US, BM = require(P + 'lean-benchmarks.json');
const num = v => parseFloat(String(v || '').replace(/[^0-9.]/g, '')) || 0;
const rank = a => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let j = 0; j < s.length;) { let e = j; while (e + 1 < s.length && s[e + 1][0] === s[j][0]) e++; for (let q = j; q <= e; q++) r[s[q][1]] = (j + e) / 2; j = e + 1; } return r; };
const pear = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return c / Math.sqrt(va * vb); };
const rho = (a, b) => pear(rank(a), rank(b));
const HO = [['1904', /Debs/, 1], ['1908', /Debs/, 1], ['1912', /Debs/, 1], ['1916', /Benson/, 1], ['1920', /Debs/, 1], ['1924', /Follette/, 1], ['1932', /Thomas/, 1], ['1936', /Thomas/, 1], ['1948', /Henry/, 1], ['1948', /Thurmond/, -1], ['1956', /Andrews/, -1], ['1968', /Wallace/, -1], ['1980', /Commoner/, 1], ['1996', /Nader/, 1], ['2000', /Nader/, 1], ['2000', /Buchanan/, -1], ['2004', /Peroutka/, -1], ['2012', /Stein/, 1], ['2016', /Stein/, 1], ['2020', /Hawkins/, 1], ['2024', /Stein/, 1]];
const G = BM.gallupNum;
function score(set) {
  // tuning set: elections whose year is divisible by 8; test set: the others
  const inSet = y => (+y % 8 === 0) === (set === 'tune');
  const br = Object.entries(BM.berry).filter(([y]) => inSet(y)).map(([y, B]) => { const L = US.lean(US.buildElection(y)), ks = Object.keys(B).filter(k => L[k] != null); return pear(ks.map(k => L[k]), ks.map(k => B[k])); });
  const ho = HO.filter(([y]) => inSet(y)).map(([y, re, dir]) => { const d = US.buildElection(y), c = d.candidates.find(x => re.test(x.name)), t = !c && US.thirdsFor(d).find(x => re.test(x.n || '')); if (!c && !t) return null;
    const id = c ? c.id : t.id, v = k => c ? num((d.map.states[k].votes || {})[c.id]) : (t.v[k] || 0); d.ideo = {[id]:0}; const L = US.lean(d), ks = Object.keys(L).filter(k => k.length === 2 && num(d.map.states[k].total));
    return rho(ks.map(k => L[k]), ks.map(k => v(k) / num(d.map.states[k].total))) * dir; }).filter(v => v != null);
  const gy = ['2016', '2020'].filter(inSet).concat(set === 'test' ? ['2020'] : ['2016']);
  const ga = [...new Set(gy)].map(y => { const L = US.lean(US.buildElection(y)), ks = Object.keys(G).filter(k => L[k] != null); return pear(ks.map(k => L[k]), ks.map(k => -G[k])); });
  const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  let s = 0, n = 0; for (let y = 1900; y <= 1960; y += 4) { if (!inSet(String(y))) continue; const L = US.lean(US.buildElection(String(y))); ['MS', 'SC', 'AL', 'GA', 'LA'].forEach(k => { n++; if (L[k] < 0) s++; }); }
  return {berry:+avg(br).toFixed(3), heldOut:+avg(ho).toFixed(3), gallup:+avg(ga).toFixed(3), south:s + '/' + n, total:+(avg(br) + avg(ho) + avg(ga) + (n ? s / n : 1) * .5).toFixed(3)};
}
module.exports = {US, score};
if (require.main === module) { const cfgs = process.argv[2] ? JSON.parse(require('fs').readFileSync(process.argv[2], 'utf8')) : [null];
  cfgs.forEach((c, i) => { US.leanCfg = c ? {eras:c} : undefined; US.leanReset(); const t = score('tune'); US.leanReset(); const te = score('test'); console.log(i, 'TUNE', JSON.stringify(t), ' TEST', JSON.stringify(te)); }); }
