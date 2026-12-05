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

test('CSA can win Senate seats from House support despite having no 2025 Senate vote', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), {window});
  const model = engine.prepare(window.SIM.DATA);
  const senate = model.sen2;
  const csa = senate.groups.findIndex(g => g.k === 'CSA');
  const house = senate.groups[csa].h;
  const support = model.prim25.slice();
  support[house] = 0.2;
  for (let state = 0; state < senate.states.length; state++) {
    const shares = engine.senShares(model, {}, support, state, null, 0);
    assert.ok(shares[csa] > 0);
    assert.ok(Math.abs(shares.reduce((sum, v) => sum + v, 0) - 1) < 1e-9);
    const half = engine.senCount(shares, senate.seats[state], senate);
    const full = engine.senCount(shares, state < 6 ? 12 : 2, senate);
    assert.equal(half.won.reduce((sum, v) => sum + v, 0), senate.seats[state]);
    assert.equal(full.won.reduce((sum, v) => sum + v, 0), state < 6 ? 12 : 2);
    if (state < 6) assert.ok(half.won[csa] > 0);
    const noSupport = support.slice();
    noSupport[house] = 0;
    assert.equal(engine.senShares(model, {}, noSupport, state, null, 0)[csa], 0);
    assert.ok(engine.senShares(model, {senD: {[csa]: 5}}, noSupport, state, null, 0)[csa] > 0);
  }
});

test('Pocock joins the CSA Senate ticket only when the scenario enables the merger', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), {window});
  const model = engine.prepare(window.SIM.DATA);
  const senate = model.sen2;
  const act = senate.states.indexOf('ACT');
  const pocock = senate.groups.findIndex(g => g.k === 'POC');
  const csa = senate.groups.findIndex(g => g.k === 'CSA');
  const original = engine.senShares(model, {}, model.prim25, act, null, 0);
  const merged = engine.senShares(model, {pocockCSA: true}, model.prim25, act, null, 0);
  assert.equal(merged[pocock], 0);
  assert.ok(Math.abs(merged[csa] - original[csa] - original[pocock]) < 1e-9);
  const result = engine.senCount(merged, 2, senate);
  assert.equal(result.won[pocock], 0);
  assert.ok(result.won[csa] > 0);
  assert.deepEqual(engine.senShares(model, {}, model.prim25, act, null, 0), original);
});
