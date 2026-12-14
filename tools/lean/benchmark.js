// usage: node metric.js <us-thirds path> [lean-data path] [cfg json]
global.window = {}; const P = '/home/claude/repo/assets/wiki-studio/';
require(P + 'us-data.js'); require(P + 'us-elections.js'); require(process.argv[2]); if (process.argv[3] && process.argv[3] !== '-') require(process.argv[3]);
const US = window.WS_US; if (process.argv[4]) US.leanCfg = JSON.parse(process.argv[4]);
const B = require('/home/claude/data/berry.json');
const num = v => parseFloat(String(v || '').replace(/[^0-9.]/g, '')) || 0;
const rank = a => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let j = 0; j < s.length;) { let e = j; while (e + 1 < s.length && s[e + 1][0] === s[j][0]) e++; for (let q = j; q <= e; q++) r[s[q][1]] = (j + e) / 2; j = e + 1; } return r; };
const pear = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let c = 0, va = 0, vb = 0; for (let i = 0; i < n; i++) { c += (a[i] - ma) * (b[i] - mb); va += (a[i] - ma) ** 2; vb += (b[i] - mb) ** 2; } return c / Math.sqrt(va * vb); };
const rho = (a, b) => pear(rank(a), rank(b));
const out = {};
// 1. Berry citizen ideology 1960–2016 (independent; not used in the lean)
const br = []; for (const y of Object.keys(B)) { const L = US.lean(US.buildElection(y)), ks = Object.keys(B[y]).filter(k => L[k] != null); br.push(pear(ks.map(k => L[k]), ks.map(k => B[y][k]))); }
out.berry = +(br.reduce((a, b) => a + b, 0) / br.length).toFixed(3); out.berryMin = +Math.min(...br).toFixed(2);
// 2. held-out third parties (the lean recomputed with the tested party's ideology at 0)
const HO = [['1904', /Debs/, 1], ['1912', /Debs/, 1], ['1916', /Benson/, 1], ['1920', /Debs/, 1], ['1924', /Follette/, 1], ['1932', /Thomas/, 1], ['1948', /Henry/, 1], ['1948', /Thurmond/, -1], ['1968', /Wallace/, -1], ['1996', /Nader/, 1], ['2000', /Nader/, 1], ['2000', /Buchanan/, -1], ['2016', /Stein/, 1], ['2024', /Stein/, 1]];
const ho = {}; HO.forEach(([y, re, dir]) => { const d = US.buildElection(y), c = d.candidates.find(x => re.test(x.name)), t = !c && US.thirdsFor(d).find(x => re.test(x.n || ''));
  if (!c && !t) { ho[y + re.source] = null; return; } const id = c ? c.id : t.id, v = k => c ? num((d.map.states[k].votes || {})[c.id]) : (t.v[k] || 0);
  d.ideo = {[id]:0}; const L = US.lean(d), ks = Object.keys(L).filter(k => k.length === 2 && num(d.map.states[k].total));
  ho[y + ' ' + re.source] = +(rho(ks.map(k => L[k]), ks.map(k => v(k) / num(d.map.states[k].total))) * dir).toFixed(2); });
const hv = Object.values(ho).filter(v => v != null); out.heldOut = +(hv.reduce((a, b) => a + b, 0) / hv.length).toFixed(3); out.ho = ho;
// 3. Gallup's most liberal / conservative states, 2008–2024
const GL = ['DC','VT','MA','HI','CT','RI','NY','OR','WA','CA','NJ','MD','DE','IL','CO'], GC = ['WY','MS','ID','AL','LA','MT','ND','SD','AR','TN','UT','OK','WV','KY','SC'];
let g = 0; ['2008', '2012', '2016', '2020', '2024'].forEach(y => { const L = US.lean(US.buildElection(y)), ks = Object.keys(L).filter(k => k.length === 2).sort((a, b) => L[b] - L[a]); g += ks.slice(0, 15).filter(k => GL.includes(k)).length + ks.slice(-15).filter(k => GC.includes(k)).length; });
out.gallup = g + '/150';
// 4. Deep South right of centre 1900–1960
let s = 0, n = 0; for (let y = 1900; y <= 1960; y += 4) { const L = US.lean(US.buildElection(String(y))); ['MS', 'SC', 'AL', 'GA', 'LA'].forEach(k => { n++; if (L[k] < 0) s++; }); } out.southRight = s + '/' + n;
console.log(JSON.stringify(out));
