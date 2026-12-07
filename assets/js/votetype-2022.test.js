const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const load = f => { const w = {}; vm.runInNewContext(fs.readFileSync(require.resolve('./' + f), 'utf8'), { window: w }); return w; };

test('2022 first preferences by vote type cover every 2025 seat except the new one, and look like a real count', () => {
  const A = load('votetype-2022.js').VT2022.seats, B = load('votetype-2025.js').VT2025.seats;
  assert.equal(Object.keys(A).length, 151);
  assert.deepEqual(Object.keys(B).filter(k => !A[k]), ['Bullwinkel']);
  for (const [k, v] of Object.entries(A)) {
    const t = v.c.reduce((a, c) => a + c.slice(2).reduce((x, y) => x + y, 0), 0);
    assert.ok(t > 40000 && t < 130000, `${k} formal votes ${t}`);
    assert.ok(v.c.every(c => c.length === 7 && c.slice(2).every(n => n >= 0)), k);
  }
});
