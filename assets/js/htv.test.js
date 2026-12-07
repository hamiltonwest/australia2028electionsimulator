const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = require('./engine');

const w = {}; vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), { window: w });
const D = engine.prepare(w.SIM.DATA); engine.calibrate(D);
const run = htv => { const r = engine.simulate(D, { trials: 600, days: 365, seed: 9, errScale: 1, bigP: 0, onBias: 0, flowScale: 1, coaON: D.coaON, split: true, d: [0, 0, 0, 0, 0], pf: { htv } }); return r.likely.filter(g => g === 0).length; };

test('an untouched how-to-vote card changes nothing; a card that flips the order moves seats the expected way', () => {
  const o = engine.htvDefault(D);
  assert.equal(o[2][0], 0, 'Greens preferences run to Labor first');
  assert.equal(o[3][0], 1, 'One Nation preferences run to the Coalition first');
  const base = run({});
  assert.equal(run({ 2: { o: o[2], o0: o[2], f: 0.2, f0: 0.2 } }), base);
  assert.ok(run({ 2: { o: [1, 0, 3, 4, 5], o0: o[2], f: 0.5, f0: 0.2 } }) < base - 5, 'Greens card to the Coalition costs Labor seats');
  assert.ok(run({ 3: { o: [0, 1, 2, 4, 5], o0: o[3], f: 0.4, f0: 0.1 } }) > base + 5, 'One Nation card to Labor wins Labor seats');
});
