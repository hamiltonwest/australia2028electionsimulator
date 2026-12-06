const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const CN = require('./count-night');

const w = {};
vm.runInNewContext(fs.readFileSync(require.resolve('./votetype-2025'), 'utf8'), { window: w });
const VT = w.VT2025, seats = Object.keys(VT.seats);
const dop = {};
vm.runInNewContext(fs.readFileSync(require.resolve('./dop-2025'), 'utf8'), { window: dop });

test('vote-type data covers all 150 divisions and matches the AEC first-preference totals', () => {
  assert.equal(seats.length, 150);
  seats.forEach(n => {
    const d = VT.seats[n], q = dop.DOP2025[n];
    assert.ok(q, `${n} has a distribution of preferences`);
    const totals = d.c.map(c => c.slice(2).reduce((a, b) => a + b, 0)).sort((a, b) => a - b);
    assert.equal(JSON.stringify(totals), JSON.stringify(Array.from(q.f).sort((a, b) => a - b)), `${n}: first preferences by vote type add up to the AEC totals`);
    const m = CN.mix(VT, n); assert.ok(Math.abs(m.reduce((a, b) => a + b, 0) - 1) < 1e-9);
    assert.ok(d.rec[3] <= d.iss[3] + 5, `${n}: postal votes received do not exceed those issued`);
  });
});

test('the late-vote lean explains part of how each seat moved between the ordinary count and the final result', () => {
  // for every seat, the 2025 final two: actual change in their first-preference margin once late votes were counted, against the national vote-type lean
  let ss0 = 0, ss1 = 0, n = 0;
  seats.forEach(name => {
    const d = VT.seats[name], q = dop.DOP2025[name], tot = c => c.slice(2).reduce((a, b) => a + b, 0);
    const W = d.c.find(c => tot(c) === q.f[q.w]), R = d.c.find(c => tot(c) === q.f[q.r]);
    const col = i => d.c.reduce((a, c) => a + c[2 + i], 0), N = d.c.reduce((a, c) => a + tot(c), 0);
    const actual = (tot(W) - tot(R)) / N * 100 - (W[2] - R[2]) / col(0) * 100;
    const pred = CN.late(VT, name, CN.partyGroup(W[1]), CN.partyGroup(R[1])) ;
    ss0 += actual * actual; ss1 += (actual - pred) * (actual - pred); n++;
  });
  assert.ok(Math.sqrt(ss1 / n) < Math.sqrt(ss0 / n) * 0.85, `rmse ${Math.sqrt(ss1 / n).toFixed(2)} v ${Math.sqrt(ss0 / n).toFixed(2)} with no adjustment`);
});

test('postal votes lean to the Coalition, absent votes to the Greens', () => {
  assert.ok(VT.lean.COA[4] > 3 && VT.lean.GRN[4] < -1);
  assert.ok(VT.lean.GRN[1] > 5 && VT.lean.COA[1] < -5);
});
