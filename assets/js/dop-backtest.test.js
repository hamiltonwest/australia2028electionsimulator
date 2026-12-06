const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const engine = require('./engine');

// Replays every 2025 division from its 2025 first preferences and compares the engine's final two and result with the AEC's distribution of preferences.
const COA = ['LP', 'LNP', 'NP', 'CLP'];
const cls = p => p === 'ALP' ? 0 : COA.includes(p) ? 1 : (p === 'GRN' || p === 'GVIC') ? 2 : p === 'ON' ? 3 : 4;

test('engine reproduces the 2025 final two and winner in nearly every division', () => {
  const w = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), { window: w });
  const dopWin = {};
  vm.runInNewContext(fs.readFileSync(require.resolve('./dop-2025'), 'utf8'), { window: dopWin });
  const DOP = dopWin.DOP2025, D = engine.prepare(w.SIM.DATA);
  assert.equal(Object.keys(DOP).length, 150);
  const fl0 = { coaON: D.coaON, dCoa: 0, dLG: 0 };
  let pairs = 0, wins = 0, abs = 0, n = 0; const wrong = [];
  D.seats.forEach(s => {
    const q = DOP[s.n === "O'Donoghue" ? 'Grey' : s.n]; assert.ok(q, s.n);
    const c = engine.count(s.b, s.lead, s.k, D, fl0, false, s.lc);
    const finalists = [q.w, q.r].map(j => ({ c: cls(q.c[j][1]), v: q.t[[q.w, q.r].indexOf(j)] })).sort((a, b) => b.v - a.v);
    const rc = finalists.map(x => x.c).sort(), ec = [c.lo, c.hi].map(j => j >= 4 ? 4 : j).sort();
    if (rc[0] === ec[0] && rc[1] === ec[1]) {
      pairs++;
      const hiClass = c.hi >= 4 ? 4 : c.hi, real = finalists.find(x => x.c === hiClass).v / (finalists[0].v + finalists[1].v);
      abs += Math.abs(c.share - real); n++;
      if ((c.share > 0.5) === (real > 0.5)) wins++; else wrong.push(s.n);
    } else wrong.push(s.n);
  });
  const mae = abs / n * 100;
  assert.ok(pairs >= 143, `final pair matched in ${pairs} of 150 divisions`);
  assert.ok(wins >= 142, `winner matched in ${wins} of 150 divisions (missed: ${wrong.join(', ')})`);
  assert.ok(mae < 1.4, `average final-count error ${mae.toFixed(2)} points`);
});
