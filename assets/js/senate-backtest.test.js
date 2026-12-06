const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const engine = require('./engine');

// Replays each 2025 Senate contest from its real first preferences and compares the elected groups with the AEC count.
test('Senate count reproduces the 2025 result in at least 39 of 40 seats', () => {
  const w = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), { window: w });
  const S2 = w.SIM.DATA.sen2;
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
  assert.ok(right >= 39, `${right} of 40 seats matched; ${missed.join('; ')}`);
});
