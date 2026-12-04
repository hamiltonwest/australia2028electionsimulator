const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = require('./engine');

test('House map results come from the last recorded transfer in each seat', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), {window});
  const model = engine.prepare(window.SIM.DATA);
  engine.calibrate(model);
  const result = engine.simulate(model, {
    trials: 5, days: 180, seed: 17, errScale: 1, bigP: 0, onBias: 0,
    flowScale: 1, coaON: model.coaON, split: true, d: [0, 0, 0, 0, 0]
  });
  result.seatCounts.forEach(({rounds, groups, winner, runner}, i) => {
    const final = rounds.at(-1).t;
    assert.equal(result.likely[i], groups[winner]);
    assert.equal(result.margin[i].r, groups[runner]);
    assert.ok(final[winner] >= final[runner]);
    assert.ok(Math.abs(final[winner] - (50 + result.margin[i].m)) < 1e-6);
    for (const round of rounds.slice(1)) {
      assert.ok(round.ex >= 0);
      assert.ok(Math.abs(round.gain.reduce((sum, v) => sum + v, 0) - round.pile) < 1e-6);
    }
  });
});
