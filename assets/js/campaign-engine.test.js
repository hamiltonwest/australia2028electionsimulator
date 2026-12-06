// Engine rules that the cards rely on: party fit, the promise ledger, headlines and the national mood.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const noop = () => null;
const ctx = { console, setTimeout, clearTimeout, localStorage: { getItem: noop, setItem: noop, removeItem: noop },
  document: { addEventListener: noop, querySelector: noop, querySelectorAll: () => [], getElementById: noop, createElement: () => ({ style: {} }) } };
ctx.window = ctx; vm.createContext(ctx);
['traits', 'campaign-economy', 'campaign-data', 'campaign-data2', 'campaign-data3', 'campaign-data4', 'campaign-data5', 'tierlist-data', 'campaign-photos', 'campaign-vault', 'campaign-achievements', 'campaign-engine']
  .forEach(f => vm.runInContext(fs.readFileSync(path.join(__dirname, f + '.js'), 'utf8'), ctx, { filename: f }));
const C = ctx.CAMPAIGN_DATA, E = ctx.CAMPAIGN;
const run = (party, extra) => ({ party, phase: 'CAMPAIGN', spirits: C.startSpirits.concat(C.startSuite[C.PARTIES[party].gov ? 'gov' : 'opp']), flags: [], stances: {}, ...extra });
const card = id => C.cards.find(c => c.id === id);
const J = x => JSON.parse(JSON.stringify(x));   // objects from the engine's context, compared by value

test('an answer is off-brand three or more steps from the party’s home ground', () => {
  assert.equal(E.offBrand('GRN', { lean: 1 }), true);
  assert.equal(E.offBrand('GRN', { lean: 0 }), false);
  assert.equal(E.offBrand('ALP', { lean: 2 }), true);
  assert.equal(E.offBrand('ONP', { lean: -1 }), true);
  assert.equal(E.offBrand('LNP', { lean: -2 }), true);
  assert.equal(E.offBrand('LNP', { lean: -1 }), false);
  assert.equal(E.offBrand('DEM', { lean: 2 }), false);
  assert.equal(E.offBrand('ALP', { x: 'No lean.' }), false);
});

test('a promise costs the amount it names, the same for every party', () => {
  assert.equal(E.statedBn('Commit $3 billion to rail.'), 3);
  assert.equal(E.statedBn('Fund $400 million for change rooms and $150 vouchers.'), 0.4);
  assert.equal(E.statedBn('Fund $1 billion here and $500 million there.'), 1.5);
  assert.equal(E.statedBn('Offer a $3,500 battery rebate.'), 0);
  const c = card('CAMP_B2_01'), o = { ...c.opts[0], x0: c.opts[0].x };
  const gov = E.promiseOf(run('ALP'), c, { ...o, x: E.promiseFor('ALP', o.x, c, o) }), opp = E.promiseOf(run('LNP'), c, { ...o, x: E.promiseFor('LNP', o.x, c, o) });
  assert.equal(gov, 3); assert.equal(opp, 3);
});

test('the government acts; everyone else promises', () => {
  const c = card('CAMP_B4_30'), o = c.opts[1];
  assert.equal(E.promiseFor('ALP', o.x, c, o), o.x);
  assert.match(E.promiseFor('LNP', o.x, c, o), /^Promise to scrap /);
  assert.equal(E.promiseFor('LNP', 'Commit $3 billion to rail.', card('CAMP_B2_01'), {}), 'Pledge $3 billion to rail.');
  assert.equal(E.promiseFor('LNP', 'Offer tax rebates for upgrades.', card('CAMP_B4_02'), {}), 'Promise tax rebates for upgrades.');
  assert.equal(E.headlineFor('ALP', '{surname} scraps green-hydrogen subsidies', c, o), '{surname} scraps green-hydrogen subsidies');
  assert.equal(E.headlineFor('LNP', '{surname} scraps green-hydrogen subsidies', c, o), '{surname} pledges to scrap green-hydrogen subsidies');
  assert.equal(E.headlineFor('LNP', '{surname} halts water buybacks, backs Bass Strait gas', c, o), '{surname} pledges to halt water buybacks, back Bass Strait gas');
  assert.equal(E.headlineFor('LNP', 'Fuel excise cut to ease grocery bills', c, o), 'Fuel excise cut to ease grocery bills');
});

test('each side starts with its own moods, and only the government moves the policy outcomes', () => {
  const g = run('ALP'), o = run('ONP');
  assert.ok(g.spirits.includes('THIRD_TERM_ITCH') && !g.spirits.includes('MOOD_FOR_CHANGE'));
  assert.ok(o.spirits.includes('MOOD_FOR_CHANGE') && !o.spirits.includes('THIRD_TERM_ITCH'));
  assert.equal(E.moodFor(o, 'STEADY_HANDS'), false);
  assert.equal(E.moodFor(g, 'STEADY_HANDS'), true);
  assert.deepEqual(J(E.moodPath(g, 'THIRD_TERM_ITCH')), { better: 'STEADY_HANDS', worse: 'VOTERS_STOP_LISTENING' });
  assert.deepEqual(J(E.moodPath(o, 'MOOD_FOR_CHANGE')), { better: 'ITS_TIME', worse: 'BETTER_THE_DEVIL' });
  const rate = { e: { sp: [['REDUCE', 'RBA_485_SQUEEZE']] } };
  assert.equal(E.moodPreview(g, rate)[0].to, 'Rate Relief on the Horizon');
  assert.equal(E.moodPreview(run('LNP'), rate)[0].locked, true);
});

test('what a mood does is written from its numbers', () => {
  const g = run('ALP');
  assert.deepEqual(J(E.moodFx(g, 'RBA_485_SQUEEZE')), ['Cost-of-living news swings ×1.35 for everyone', 'You (the government) lose 0.15 points a turn']);
  assert.equal(E.moodFx(run('LNP'), 'RBA_485_SQUEEZE')[1], 'The government loses 0.15 points a turn');
  assert.deepEqual(J(E.moodFx(g, 'THIRD_TERM_ITCH')), ['Your good news lands at 95%']);
  Object.keys(C.spirits).forEach(id => assert.ok(E.moodFx(g, id).length > 0 || C.spirits[id].fxText, `${id} does nothing`));
});
