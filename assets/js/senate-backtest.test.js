const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const engine = require('./engine');

// Replays each 2025 Senate contest from its real first preferences and compares the elected groups with the AEC count.
// The 2025 contests include several seats decided by a fraction of a quota, so a single deterministic replay swings on one or two seats.
// The test therefore also replays each state 200 times with small random errors in every party's vote and checks the expected number of seats right.
test('Senate count reproduces the 2025 result in at least 38 of 40 seats, and 37 on average under small vote errors', () => {
  const w = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), { window: w });
  const S2 = engine.prepare(w.SIM.DATA).sen2;
  const real = JSON.parse(fs.readFileSync(path.join(__dirname, '../../scripts/fixtures/senate-2025-real.json'), 'utf8')).states;
  let right = 0, total = 0; const missed = [];
  S2.states.forEach(st => {
    const r = real[st], res = engine.senCount(r.share, r.seats, S2), won = {};
    res.won.forEach((n, g) => { if (n) won[S2.groups[g].k] = n; });
    const keys = new Set([...Object.keys(won), ...Object.keys(r.elected)]);
    let diff = 0; keys.forEach(k => { diff += Math.abs((won[k] || 0) - (r.elected[k] || 0)); });
    const ok = r.seats - diff / 2; right += ok; total += r.seats; if (diff) missed.push(`${st}: model ${JSON.stringify(won)} v real ${JSON.stringify(r.elected)}`);
  });
  assert.equal(total, 40);
  assert.ok(right >= 38, `${right} of 40 seats matched; ${missed.join('; ')}`);
  let a = 7; const u = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gauss = () => { let x, y, s; do { x = u() * 2 - 1; y = u() * 2 - 1; s = x * x + y * y; } while (s === 0 || s >= 1); return x * Math.sqrt(-2 * Math.log(s) / s); };
  let expected = 0; const K = 200;
  S2.states.forEach(st => {
    const r = real[st];
    for (let k = 0; k < K; k++) {
      const sh = r.share.map(v => v > 0 ? v * Math.exp(gauss() * 0.12) : 0), t = sh.reduce((x, y) => x + y, 0), won = {};
      engine.senCount(sh.map(v => v / t), r.seats, S2).won.forEach((n, g) => { if (n) won[S2.groups[g].k] = n; });
      let d = 0; new Set([...Object.keys(won), ...Object.keys(r.elected)]).forEach(x => { d += Math.abs((won[x] || 0) - (r.elected[x] || 0)); });
      expected += (r.seats - d / 2) / K;
    }
  });
  assert.ok(expected >= 37, `expected seats right under noise: ${expected.toFixed(1)} of 40`);
});
