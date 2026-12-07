const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = require('./engine');

const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(require.resolve('./' + f), 'utf8'), { window: w }); return w; };

test('2025 preference flows by polling place cover every division, winner first', () => {
  const FL = load('flows-2025.js').FLOWS2025, DOP = load('dop-2025.js').DOP2025;
  assert.equal(Object.keys(FL).length, 150);
  const norm = x => x.toLowerCase().replace(/[^a-z]/g, '');
  for (const [k, v] of Object.entries(FL)) {
    const q = DOP[k]; assert.ok(q, k);
    assert.equal(norm(v.f[0][0]), norm(q.c[q.w][0]), k);
    v.p.forEach(r => assert.ok(r[3] >= 0 && r[3] <= 1000, k));
  }
  assert.ok(Object.values(FL).filter(v => v.lf).length >= 110);
});

test('seat preference leans keep the 2025 final-count error at or below the seat-type flows', () => {
  const SIM = load('sim-data.js').SIM, DOP = load('dop-2025.js').DOP2025, FL = load('flows-2025.js').FLOWS2025;
  const D = engine.prepare(SIM.DATA);
  const COA = ['LP', 'LNP', 'NP', 'CLP'], cls = p => p === 'ALP' ? 0 : COA.includes(p) ? 1 : (p === 'GRN' || p === 'GVIC') ? 2 : p === 'ON' ? 3 : 4;
  const RG = { 'Inner Metro': [0.04, 0.05], 'Outer Metro': [0, -0.015], 'Provincial': [0.015, -0.01], 'Rural': [-0.01, -0.01] };
  const cl = v => Math.min(0.97, Math.max(0.03, v)), on0 = D.MC[3][1] / (D.MC[3][0] + D.MC[3][1]), g0 = D.MC[2][0] / (D.MC[2][0] + D.MC[2][1] + D.MC[2][3]);
  const mae = lean => { let a = 0, n = 0; D.seats.forEach(s => {
    const k = s.n === "O'Donoghue" ? 'Grey' : s.n, q = DOP[k], lf = FL[k] && FL[k].lf; if (!lf) return; const r = RG[s.rg] || [0, 0];
    const on = lean && lf[1] != null ? 0.75 * r[0] + 0.25 * lf[1] / 1000 : r[0], g = lean && lf[0] != null ? 0.25 * r[1] + 0.75 * lf[0] / 1000 : r[1];
    const c = engine.count(s.b, s.lead, s.k, engine.adjustFlows(D, { onCoa: cl(on0 + on), grnAlp: cl(g0 + g), lg: D.lgShift || 0 }), { coaON: D.coaON, dCoa: 0, dLG: 0 }, false, s.lc);
    const fin = [q.w, q.r].map(j => ({ c: cls(q.c[j][1]), v: q.t[[q.w, q.r].indexOf(j)] }));
    const hc = c.hi >= 4 ? 4 : c.hi, m = fin.find(x => x.c === hc); if (!m) return;
    a += Math.abs(c.share - m.v / (fin[0].v + fin[1].v)); n++; }); return a / n * 100; };
  const before = mae(false), after = mae(true);
  assert.ok(after <= before, `seat leans ${after.toFixed(2)} v seat types ${before.toFixed(2)}`);
});
