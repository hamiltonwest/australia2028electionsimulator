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

test('Nationals realignment changes outgoing and incoming preferences without changing the base model', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), {window});
  const model = engine.prepare(window.SIM.DATA);
  const changed = engine.adjustFlows(model, {natRealignment: 1});
  const flows = {coaON: 0.7, dCoa: 0, dLG: 0};
  const trace = (data, votes) => {
    const rounds = [];
    const p = Array(model.colG.length).fill(0);
    Object.entries(votes).forEach(([column, vote]) => { p[column] = vote; });
    engine.count(p, 1, 0, data, flows, false, 8, rounds);
    return rounds;
  };
  const outgoing = trace(model, {0:30, 2:10, 4:40, 8:20}).find(r => r.ex === 1);
  const outgoingChanged = trace(changed, {0:30, 2:10, 4:40, 8:20}).find(r => r.ex === 1);
  for (const candidate of [0, 4]) assert.ok(outgoingChanged.gain[candidate] > outgoing.gain[candidate]);
  const incoming = trace(model, {0:45, 2:30, 4:10, 8:15}).find(r => r.ex === 3);
  const incomingChanged = trace(changed, {0:45, 2:30, 4:10, 8:15}).find(r => r.ex === 3);
  assert.ok(incomingChanged.gain[1] < incoming.gain[1]);
  const mixed = trace(model, {0:30, 1:10, 2:30, 4:10, 8:20})[0];
  const mixedChanged = trace(changed, {0:30, 1:10, 2:30, 4:10, 8:20})[0];
  assert.ok(mixedChanged.t[1] < mixed.t[1]);
  const index = key => model.sen2.groups.findIndex(g => g.k === key);
  const nat = index('NAT');
  assert.equal(changed.sen2.flows[nat][index('ALP')], model.sen2.flows[nat][index('ALP')] * 1.5);
  assert.equal(changed.sen2.flows[index('COA')][nat], model.sen2.flows[index('COA')][nat] * 0.65);
  assert.equal(changed.sen2.flows[index('ON')][nat], model.sen2.flows[index('ON')][nat] * 0.65);
  assert.notEqual(changed.sen2.flows, model.sen2.flows);
});

test('historical recreations start from recorded 2025 primaries instead of forecast seat votes', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), {window});
  const model = engine.prepare(window.SIM.DATA);
  engine.calibrate(model);
  const result = engine.simulate(model, {
    historicalYear: 2025, centralOnly: true, days: 180, seed: 17,
    coaON: model.coaON, d: Array(model.NG).fill(0), mrpW: 0
  });
  result.base.forEach((votes, i) => {
    const recorded = model.seats[i].b;
    const total = recorded.reduce((sum, v) => sum + v, 0);
    votes.forEach((vote, column) => {
      assert.ok(Math.abs(vote - recorded[column] / total * 100) < 1e-6);
    });
  });
});

test('minor-party chaos rerolls competing minor parties while conserving votes and the recorded count',()=>{
  const window={};vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'),'utf8'),{window});
  const model=engine.prepare(window.SIM.DATA);engine.calibrate(model);
  const options={trials:5,days:180,seed:17,errScale:1,bigP:0,onBias:0,flowScale:1,coaON:model.coaON,d:[-9,-8,-2,-7,7]};
  const baseline=engine.simulate(model,options),first=engine.simulate(model,{...options,minorChaos:true}),repeat=engine.simulate(model,{...options,minorChaos:true}),next=engine.simulate(model,{...options,minorChaos:true,seed:18});
  assert.deepEqual(first.base,repeat.base);assert.deepEqual(first.central,repeat.central);
  assert.notDeepEqual(first.base,next.base);
  const sums=result=>{const totals=new Array(model.NG).fill(0);result.base.forEach(p=>p.forEach((v,j)=>totals[model.colG[j]]+=v));return totals;};
  const a=sums(first),b=sums(next);assert.ok(a.filter((v,g)=>g>=4&&Math.abs(v-b[g])>5).length>=3);
  first.base.forEach((p,i)=>{
    assert.ok(p.every(v=>Number.isFinite(v)&&v>=0));assert.ok(Math.abs(p.reduce((a,b)=>a+b,0)-100)<1e-8);
    for(let j=0;j<5;j++)assert.equal(p[j],baseline.base[i][j]);
    const count=first.seatCounts[i],final=count.rounds.at(-1).t;
    assert.equal(count.groups[count.winner],first.likely[i]);assert.ok(Math.abs(final[count.winner]-(50+first.margin[i].m))<1e-7);
  });
  assert.equal(first.likeCount.reduce((a,b)=>a+b,0),150);assert.equal(first.senCentral.tot.reduce((a,b)=>a+b,0),76);
  assert.deepEqual(engine.simulate(model,{...options,minorChaos:false}).base,baseline.base);
});

test('Nationals contesting options seed rural, semi-regional, and nationwide footprints and compete against Liberals when split', () => {
  const window = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), { window });
  const model = engine.prepare(window.SIM.DATA);
  engine.calibrate(model);
  const NATG = model.groups.findIndex(g => g.ab === 'NAT');
  const buildNatSeed = (lv, split) => {
    const f = [], a = [], from1 = [];
    model.seats.forEach(s => {
      let r = null;
      if (lv && !(s.st === 'QLD' && s.nr) && !(lv === 1 && s.rg !== 'Rural') && !(lv === 2 && s.rg !== 'Rural' && s.rg !== 'Provincial') && (split || (s.st !== 'QLD' && s.inc !== 'LNP')) && !(s.b[2] > 0 || s.p[2] > 0)) {
        r = s.rg === 'Rural' ? { f1: 0.42, a: split ? 1.8 : 1.2 }
          : s.rg === 'Provincial' ? { f1: 0.30, a: split ? 1.2 : 0.8 }
          : s.rg === 'Outer Metro' ? { f1: 0.15, a: split ? 0.6 : 0.4 }
          : { f1: 0.08, a: split ? 0.3 : 0.2 };
      }
      f.push(0); a.push(r ? r.a : 0); from1.push(r ? r.f1 : 0);
    });
    return [{ c: 2, f, a, from1 }];
  };
  const base = { trials: 5, centralOnly: true, days: 180, seed: 17, errScale: 1, bigP: 0, onBias: 0, flowScale: 1, coaON: model.coaON, d: Array(model.NG).fill(0) };
  // Level 1 unified: seeds non-Coalition Rural seats only, leaving Liberal-held Rural (e.g. Hume) and Metro untouched
  const u1 = engine.simulate(model, { ...base, split: false, seeds: buildNatSeed(1, false) });
  const eden = model.seats.findIndex(s => s.n === 'Eden-Monaro');
  const hume = model.seats.findIndex(s => s.n === 'Hume');
  const ballarat = model.seats.findIndex(s => s.n === 'Ballarat');
  const grayndler = model.seats.findIndex(s => s.n === 'Grayndler');
  assert.ok(u1.base[eden][2] > 5 && u1.base[eden][1] > 0);
  assert.equal(u1.base[hume][2], 0);
  assert.equal(u1.base[ballarat][2], 0);
  assert.equal(u1.base[grayndler][2], 0);
  // Level 2 split: runs against Liberals in both Rural and Provincial (semi-regional) seats including Hume & Ballarat, not Metro
  const s2 = engine.simulate(model, { ...base, split: true, seeds: buildNatSeed(2, true) });
  assert.ok(s2.base[hume][2] > 8 && s2.base[hume][1] > 8);
  assert.ok(s2.base[ballarat][2] > 5 && s2.base[ballarat][1] > 8);
  assert.equal(s2.base[grayndler][2], 0);
  // Level 3 split + Nationals swing: runs in every seat nationwide including Metro and can win split seats as NAT
  const s3 = engine.simulate(model, { ...base, centralOnly: false, split: true, natD: 6, seeds: buildNatSeed(3, true) });
  assert.ok(s3.base[grayndler][2] > 0.5 && s3.base[grayndler][1] > 5);
  assert.ok(s3.likeCount[NATG] > 15);
  assert.equal(s3.likeCount.reduce((x, y) => x + y, 0), 150);
});

