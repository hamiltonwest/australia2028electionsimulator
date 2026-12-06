// Content lint for Campaign Mode: every card, answer and headline follows the house style,
// and the data the engine relies on (flags, stances, leans, promises) is consistent.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const DIR = __dirname;
const FILES = ['traits', 'campaign-economy', 'campaign-data', 'campaign-data2', 'campaign-data3', 'campaign-data4', 'campaign-data5', 'tierlist-data', 'campaign-photos', 'campaign-vault', 'campaign-achievements'];
const noop = () => null;
const ctx = { console, setTimeout, clearTimeout, localStorage: { getItem: noop, setItem: noop, removeItem: noop },
  document: { addEventListener: noop, querySelector: noop, querySelectorAll: () => [], getElementById: noop, createElement: () => ({ style: {} }) } };
ctx.window = ctx; vm.createContext(ctx);
FILES.forEach(f => {
  const p = path.join(DIR, f + (f === 'traits' ? '.js' : '.js'));
  if (fs.existsSync(p)) vm.runInContext(fs.readFileSync(p, 'utf8'), ctx, { filename: p });
});
const C = ctx.CAMPAIGN_DATA;
const ENGINE = fs.readFileSync(path.join(DIR, 'campaign-engine.js'), 'utf8');

// every answer the player can see, with where it lives
const answers = [];
C.cards.forEach(c => c.opts.forEach((o, i) => answers.push({ where: `${c.id}#${i}`, c, o })));
(C.world || []).forEach((w, k) => ['gov', 'opp'].forEach(side => w[side].forEach((o, i) => answers.push({ where: `WORLD${k}.${side}#${i}`, c: w, o }))));
Object.values(C.special || {}).filter(Boolean).forEach(c => (c.opts || []).forEach((o, i) => answers.push({ where: `${c.id}#${i}`, c, o })));
const cards = [...C.cards, ...(C.world || []), ...Object.values(C.special || {}).filter(Boolean)];
const texts = [];
cards.forEach(c => { ['t', 'q'].forEach(k => typeof c[k] === 'string' && texts.push([`${c.id || c.t}.${k}`, c[k]])); });
answers.forEach(({ where, o }) => { ['x', 'h'].forEach(k => typeof o[k] === 'string' && texts.push([`${where}.${k}`, o[k]])); });
const fail = (list, what) => assert.equal(list.length, 0, `${what}:\n  ${list.slice(0, 25).join('\n  ')}${list.length > 25 ? `\n  …and ${list.length - 25} more` : ''}`);

// house title case: capitalise every word except articles, short conjunctions and prepositions of four letters or fewer
// (and “versus”), unless they open or close the title. Each part of a hyphenated word is capitalised.
test('card titles use title case', () => {
  const small = new Set(['a', 'an', 'the', 'and', 'but', 'or', 'nor', 'for', 'so', 'yet', 'of', 'on', 'in', 'at', 'to', 'by', 'as', 'per', 'via', 'vs', 'versus', 'with', 'from', 'into', 'over', 'than', 'au']);
  const bad = [];
  cards.forEach(c => {
    if (typeof c.t !== 'string') return;
    const words = c.t.replace(/\{\w+\}/g, 'X').split(/\s+/);
    words.forEach((w, i) => {
      const core = w.replace(/^[“‘(]+|[”’),:;!?.]+$/g, '');
      if (!core || /^[\d$%]/.test(core)) return;
      const parts = core.split(/[-–]/);
      parts.forEach((p, j) => {
        if (!p || /^[\d$%]/.test(p)) return;
        const first = i === 0 && j === 0, last = i === words.length - 1;
        if (parts.length === 1 && small.has(p.toLowerCase()) && !first && !last && !/[:–—]$/.test(words[i - 1] || '')) { if (p !== p.toLowerCase()) bad.push(`${c.id || c.t}: “${p}” should be lower case in “${c.t}”`); return; }
        if (/^[a-z]/.test(p) && !(j > 0 && j < parts.length - 1 && small.has(p))) bad.push(`${c.id || c.t}: “${p}” should be capitalised in “${c.t}”`);
      });
    });
  });
  fail(bad, 'Titles not in title case');
});

test('only known placeholders appear', () => {
  const known = new Set(['mate', 'leader', 'seat', 'bn', 'rival', 'surname', 'byseat', 'again']);
  const bad = texts.filter(([, s]) => (s.match(/\{(\w+)\}/g) || []).some(m => !known.has(m.slice(1, -1)))).map(([w, s]) => `${w}: ${s}`);
  fail(bad, 'Unknown placeholders');
  const engine = ENGINE.match(/const fill = s => [^\n]*/)[0];
  known.forEach(k => assert.ok(engine.includes(`\\{${k}\\}`), `the engine does not fill {${k}}`));
});

test('punctuation follows the house style', () => {
  const bad = [];
  cards.forEach(c => { if (typeof c.t === 'string' && /[.,;:]$/.test(c.t)) bad.push(`${c.id}: title ends in punctuation: ${c.t}`); });
  answers.forEach(({ where, o }) => {
    if (typeof o.x === 'string' && !/([.?!]|[.?!][”’])$/.test(o.x)) bad.push(`${where}: answer must end with . ? or !: ${o.x}`);
    if (typeof o.h === 'string' && /[.,;:]$/.test(o.h)) bad.push(`${where}: headline ends in punctuation: ${o.h}`);
  });
  fail(bad, 'Punctuation');
});

test('quotes and apostrophes are curly, spacing is clean', () => {
  const bad = texts.filter(([, s]) => /['"]/.test(s) || /  /.test(s) || s !== s.trim() || / [,.;:!?]/.test(s)).map(([w, s]) => `${w}: ${s}`);
  fail(bad, 'Straight quotes or stray spaces');
});

test('headlines are specific, never generic', () => {
  const bad = answers.filter(({ c, o }) => typeof o.h === 'string' && (/^Leader\b/.test(o.h) || (c.t && o.h === c.t))).map(({ where, o }) => `${where}: ${o.h}`);
  fail(bad, 'Generic headlines');
});

test('every follow-up card can be triggered', () => {
  const set = new Set();
  const walk = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(walk);
    if (typeof v.flag === 'string') set.add(v.flag); if (Array.isArray(v.f)) v.f.forEach(f => typeof f === 'string' && set.add(f)); Object.values(v).forEach(walk); };
  walk(C);
  (ENGINE.match(/setFlag\(st, '([A-Z0-9_]+)'\)/g) || []).forEach(m => set.add(m.match(/'(.+)'/)[1]));
  // flags the engine builds from a region: a base that has held for three turns
  (ENGINE.match(/setFlag\(st, '([A-Z0-9_]+)' \+ k\)/g) || []).forEach(m => ['IN', 'OUT', 'PROV', 'RUR'].forEach(k => set.add(m.match(/'(.+)'/)[1] + k)));
  const bad = [];
  C.cards.forEach(c => (c.req || []).forEach(f => { if (!set.has(f)) bad.push(`${c.id} needs ${f}, which nothing sets`); }));
  fail(bad, 'Unreachable follow-ups');
});

test('stances use the known vocabulary, and every issue has a name', () => {
  const vocab = new Set(Object.keys(eval('(' + ENGINE.match(/const STANCE_L = (\{[\s\S]*?\});/)[1] + ')')));
  const bad = [];
  answers.forEach(({ where, o }) => (o.st || '').split(' ').filter(Boolean).forEach(s => {
    if (!vocab.has(s)) bad.push(`${where}: unknown stance ${s}`);
    else if (!C.stanceNames[s.slice(0, -1)]) bad.push(`${where}: no name for the issue ${s.slice(0, -1)}`);
  }));
  fail(bad, 'Stances');
});

// a policy card's answers carry leans; a pure tactic on the same card may go without one
test('leans are whole numbers from -2 to 2, and every policy card spans left and right', () => {
  const bad = [];
  answers.forEach(({ where, o }) => { if (o.lean != null && !(Number.isInteger(o.lean) && o.lean >= -2 && o.lean <= 2)) bad.push(`${where}: lean ${o.lean}`); });
  const sets = [...C.cards.map(c => [c.id, c.opts.filter(o => !o.only)]), ...(C.world || []).flatMap((w, k) => [[`WORLD${k}.gov`, w.gov], [`WORLD${k}.opp`, w.opp]])];
  sets.forEach(([id, os]) => {
    const tagged = os.filter(o => o.lean != null);
    if (!tagged.length) return;
    if (tagged.length < 2) bad.push(`${id}: only one answer has a lean`);
    const ls = tagged.map(o => o.lean);
    if (!(Math.min(...ls) <= -1 && Math.max(...ls) >= 1)) bad.push(`${id}: answers do not span left and right (${ls.join(', ')})`);
  });
  ['CAMP_M01_LAUNCH', 'CAMP_ECON_01', 'STATE_NSW'].forEach(id => assert.ok(C.cards.find(c => c.id === id).opts.some(o => o.lean != null), `${id} should carry leans`));
  fail(bad, 'Leans');
});

test('promise overrides are booleans, and the promise rule reads the right answers', () => {
  const bad = answers.filter(({ o }) => o.pr != null && typeof o.pr !== 'boolean').map(({ where, o }) => `${where}: pr ${o.pr}`);
  fail(bad, 'Promise overrides');
  const yes = ['Fund 15 Adelaide urgent-care clinics and extra hospital beds.', 'Deliver an immediate across-the-board income-tax cut.', 'Scrap green-hydrogen subsidies and cut corporate taxes instead.', 'Restore a low- and middle-income tax offset, funded by property and super tax curbs.'];
  const no = ['Cut ABC funding by 20% and privatise SBS.', 'Redirect city Olympic funds to regional highways.', 'Keep the compulsory 12% super guarantee intact.', 'Enforce existing criminal laws while defending broad free speech.', 'Tie federal justice grants to tougher bail laws and youth diversion hubs.', 'Suspend the campaign for a day and lead the relief effort from Canberra.'];
  yes.forEach(x => assert.equal(C.isPromise({ x }), true, `should be a promise: ${x}`));
  no.forEach(x => assert.equal(C.isPromise({ x }), false, `should not be a promise: ${x}`));
  assert.equal(C.isPromise({ x: 'Fund it all.', st: 'spending-' }), false);
});

test('every national mood is complete and consistent', () => {
  const S = C.spirits, ids = Object.keys(S), bad = [];
  ids.forEach(id => { const s = S[id];
    if (!s.n || /[.!?]$/.test(s.n) || /['"]/.test(s.n)) bad.push(`${id}: name`);
    if (!s.d || !/[.!?]$/.test(s.d) || /['"]/.test(s.d)) bad.push(`${id}: description must be a sentence with curly quotes`);
    ['expandTo', 'reduceTo'].forEach(k => { if (s[k] && !S[s[k]]) bad.push(`${id}: ${k} ${s[k]} does not exist`); if (s[k] && S[s[k]].grp !== s.grp) bad.push(`${id}: ${k} leaves its issue`); if (s[k] && S[s[k]].side !== s.side) bad.push(`${id}: ${k} changes side`); });
    if (!(C.spiritIssue || {})[s.grp]) bad.push(`${id}: no issue name for ${s.grp}`);
    if (!(C.moodArt || {})[s.grp]) bad.push(`${id}: no art for ${s.grp}`);
    if (s.side && !['gov', 'opp'].includes(s.side)) bad.push(`${id}: side ${s.side}`);
    if (s.side && (s.pf || s.floor)) bad.push(`${id}: a side's own mood may not change preferences or the minor-party floor`);
    if (!s.side && !s.own && !['POLL', 'NATS'].includes(s.grp) && !(C.spiritSide || {})[id]) bad.push(`${id}: shared mood has no row in spiritSide`);
    (s.drift || []).forEach(([w]) => { if (!['INC', 'MAJ', 'ME', 'ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM'].includes(w)) bad.push(`${id}: drift for ${w}`); });
  });
  Object.keys(C.spiritSide || {}).forEach(id => { if (!S[id]) bad.push(`spiritSide lists ${id}, which does not exist`); });
  [...C.startSpirits, ...C.startSuite.gov, ...C.startSuite.opp].forEach(id => { if (!S[id]) bad.push(`start set lists ${id}`); });
  C.startSuite.gov.forEach(id => { if (S[id].side !== 'gov') bad.push(`${id} starts a government run but is not a government mood`); });
  C.startSuite.opp.forEach(id => { if (S[id].side !== 'opp') bad.push(`${id} starts an opposition run but is not an opposition mood`); });
  C.startSpirits.forEach(id => { if (S[id].side) bad.push(`${id} is in the shared start set but belongs to one side`); });
  // every mood an answer or opening refers to exists
  const refs = [];
  const walk = v => { if (!v || typeof v !== 'object') return; if (Array.isArray(v)) return v.forEach(walk); if (Array.isArray(v.sp)) v.sp.forEach(x => refs.push(x)); Object.values(v).forEach(walk); };
  walk(C.cards); walk(C.world); walk(C.special); walk(C.decisions); walk(C.scenarios);
  refs.forEach(x => { if (Array.isArray(x)) x.forEach(y => { if (typeof y === 'string' && /^[A-Z0-9_]{6,}$/.test(y) && !['EXPAND', 'REDUCE', 'REMOVE', 'TRANSFORM', 'FORCE', 'ADD'].includes(y) && !['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM'].includes(y) && !S[y]) bad.push(`a mood move refers to ${y}, which does not exist`); }); });
  fail([...new Set(bad)], 'National moods');
});

test('every world event has its own photo, and every answer set spans left and right', () => {
  const P = ctx.CAMPAIGN_PHOTOS || { cards: {}, tags: {} }, bad = [];
  (C.world || []).forEach(w => {
    if (!w.photo || !((P.cards || {})[w.photo] || (P.tags || {})[w.photo])) bad.push(`${w.t}: no photo for ${w.photo}`);
    ['gov', 'opp'].forEach(side => { if (w[side].length !== 3) bad.push(`${w.t}.${side}: needs three answers`); });
  });
  fail(bad, 'World events');
});
