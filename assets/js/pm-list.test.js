const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadContext() {
  const simCtx = { window: {} };
  vm.createContext(simCtx);
  vm.runInContext(fs.readFileSync(require.resolve('./sim-data'), 'utf8'), simCtx);
  const DATA = JSON.parse(JSON.stringify(simCtx.window.SIM.DATA));
  const P = JSON.parse(JSON.stringify(DATA.groups));
  const NATI = P.findIndex(g => g.ab === 'NAT');
  P.push({ ab: 'DLP', n: 'Democratic Labor', full: 'Democratic Labor Party', k: 'dlp' });
  const DLPI = P.length - 1;
  const appSrc = fs.readFileSync(require.resolve('./app'), 'utf8');
  const fac = JSON.parse(appSrc.match(/const FAC=(\{[^\n]+\});/)[1]);
  const cabDecl = appSrc.match(/const CABINET=([\s\S]*?\n\s*[^\n]*?\]);/)[0];
  const shdDecl = appSrc.match(/const SHADOW=([\s\S]*?\n\s*[^\n]*?\]);/)[0];
  const frontCtx = {};
  vm.runInNewContext(`${cabDecl.replace(/^const /, 'var ')}\n${shdDecl.replace(/^const /, 'var ')}`, frontCtx);

  const ctx = {
    window: {},
    document: { addEventListener() {} },
    D: DATA,
    DATA,
    P,
    NATI,
    DLPI,
    RUNNO: 1,
    FAC: fac,
    CABINET: frontCtx.CABINET,
    SHADOW: frontCtx.SHADOW,
    HELDBY: {},
    phOf: n => `assets/img/members/${String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(require.resolve('./pm-list'), 'utf8'), ctx);
  return { ctx, render: ctx.window.pmListHTML, DATA, P, NATI, DLPI, fac };
}

// Verify every HTML <tr> in tbody resolves to the exact column count of the header (16)
function assertTableGeometry(html) {
  const tbody = html.match(/<tbody>([\s\S]*)<\/tbody>/)[1];
  const rows = [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => m[1]);
  assert.ok(rows.length >= 6, `expected >= 6 rows, got ${rows.length}`);
  const activeSpans = new Array(16).fill(0);
  rows.forEach((rowHtml, rIdx) => {
    const cells = [...rowHtml.matchAll(/<(th|td)([^>]*)>/g)];
    let col = 0;
    const nextFree = () => {
      while (col < 16 && activeSpans[col] > 0) col++;
    };
    for (const c of cells) {
      nextFree();
      assert.ok(col < 16, `row ${rIdx} overflowed 16 columns`);
      const attrs = c[2];
      const rs = Number((attrs.match(/rowspan="(\d+)"/) || [])[1] || 1);
      const cs = Number((attrs.match(/colspan="(\d+)"/) || [])[1] || 1);
      assert.ok(col + cs <= 16, `row ${rIdx} cell colspan=${cs} at col=${col} exceeded 16`);
      for (let k = 0; k < cs; k++) {
        activeSpans[col + k] = rs;
      }
      col += cs;
    }
    nextFree();
    assert.equal(col, 16, `row ${rIdx} ended at col=${col} instead of 16`);
    for (let k = 0; k < 16; k++) {
      if (activeSpans[k] > 0) activeSpans[k]--;
    }
  });
  assert.deepEqual(activeSpans, new Array(16).fill(0), 'dangling rowspans left at bottom of table');
}

test('PM list handles unnamed candidate/leaderless party without real/birth bugs or MP for em-dash', () => {
  const { render, P } = loadContext();
  const csaIdx = P.findIndex(g => g.ab === 'CSA');
  const html = render({
    name: '',
    real: false,
    g: csaIdx,
    nat: false,
    seat: '',
    st: '',
    chamber: 'none',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    sc: { a: 80, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: '',
  });
  assertTableGeometry(html);
  assert.doesNotMatch(html, /MP for —|Division_of_—|undefined|NaN|\(b\. 0\)/);
  assert.doesNotMatch(html, /Main_Page">Community Strong/);
  assert.match(html, /background:#[0-9a-fA-F]{6};/);
});

test('PM list renders Senator and state MLA constituencies accurately without MP for em-dash', () => {
  const { render, P } = loadContext();
  const kapIdx = P.findIndex(g => g.ab === 'KAP');
  for (const cfg of [
    { name: 'Pauline Hanson', real: true, g: 3, nat: false, seat: 'Queensland', st: 'QLD', chamber: 'sen', sc: { a: 78, b: 0 } },
    { name: 'David Shoebridge', real: true, g: 2, nat: false, seat: 'New South Wales', st: 'NSW', chamber: 'sen', sc: { a: 45, b: 0 } },
    { name: 'Robbie Katter', real: true, g: kapIdx, nat: false, seat: 'Traeger', st: 'QLD', chamber: 'mla', sc: { a: 42, b: 0 } },
  ]) {
    const html = render({ ...cfg, date: new Date(2028, 4, 20), historicalYear: 0, split: false, keep: [], lost: [], pt: null, dep: '' });
    assertTableGeometry(html);
    assert.doesNotMatch(html, /MP for —|Division_of_—|undefined|NaN/);
    assert.doesNotMatch(html, /Main_Page">(?:Katter’s Australian|Katter's Australian|Greens|One Nation|Community Strong|Independent|Liberal|Labor|National|Democratic Labor)<\/a>/);
    if (cfg.chamber === 'sen') assert.match(html, /Senator for <a[^>]+Australian_Senate/);
    if (cfg.chamber === 'mla') assert.match(html, /MLA for <a[^>]+Electoral_district_of_Traeger/);
  }
});

test('PM list handles Coalition split and Nationals PM without fabricating 30% Nationals bars or auto Coalition', () => {
  const { render, NATI } = loadContext();
  const natSolo = render({
    name: 'David Littleproud',
    real: true,
    g: NATI,
    nat: true,
    seat: 'Maranoa',
    st: 'QLD',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: true,
    sc: { a: 78, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: '',
  });
  assertTableGeometry(natSolo);
  assert.match(natSolo, /National/);

  const libWithNatCS = render({
    name: 'Angus Taylor',
    real: true,
    g: 1,
    nat: false,
    seat: 'Hume',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: true,
    sc: { a: 66, b: 0 },
    keep: [],
    lost: [],
    pt: { g: NATI, n: 12, co: false },
    dep: '',
  });
  assertTableGeometry(libWithNatCS);
  const tail28 = libWithNatCS.slice(libWithNatCS.indexOf('>32<'));
  assert.match(tail28, /supported by <a[^>]+National/);
  assert.doesNotMatch(tail28, /with <a[^>]+National/);
});

test('PM list separates Labor and Democratic Labor pools on Labor Split', () => {
  const { render, DLPI, fac } = loadContext();
  const laborSplitWin = render({
    name: 'Anthony Albanese',
    real: true,
    g: 0,
    nat: false,
    seat: 'Grayndler',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    laborSplit: true,
    dlpG: DLPI,
    sc: { a: 80, b: 0 },
    keep: [['Jim Chalmers', 0, 'Rankin', 'QLD'], ['Richard Marles', 0, 'Corio', 'VIC']],
    lost: [],
    pt: null,
    dep: '',
  });
  assertTableGeometry(laborSplitWin);

  const dlpWin = render({
    name: 'Richard Marles',
    real: true,
    g: DLPI,
    nat: false,
    seat: 'Corio',
    st: 'VIC',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    laborSplit: true,
    dlpG: DLPI,
    sc: { a: 80, b: 0 },
    keep: [['Tony Burke', 0, 'Watson', 'NSW'], ['Tanya Plibersek', 0, 'Sydney', 'NSW']],
    lost: [],
    pt: null,
    dep: '',
  });
  assertTableGeometry(dlpWin);
  assert.match(dlpWin, /Democratic Labor/);
  assert.equal(fac['Tony Burke'], 'LR');
});

test('Historical recreations (2019, 2022, 2025) render valid table geometry and no post-election future PM rows or negative durations', () => {
  const { render } = loadContext();
  const cases = [
    { name: 'Scott Morrison', g: 1, seat: 'Cook', st: 'NSW', date: new Date(2019, 4, 18), historicalYear: 2019 },
    { name: 'Bill Shorten', g: 0, seat: 'Maribyrnong', st: 'VIC', date: new Date(2019, 4, 18), historicalYear: 2019 },
    { name: 'Scott Morrison', g: 1, seat: 'Cook', st: 'NSW', date: new Date(2022, 4, 21), historicalYear: 2022 },
    { name: 'Anthony Albanese', g: 0, seat: 'Grayndler', st: 'NSW', date: new Date(2022, 4, 21), historicalYear: 2022 },
    { name: 'Anthony Albanese', g: 0, seat: 'Grayndler', st: 'NSW', date: new Date(2025, 4, 3), historicalYear: 2025 },
    { name: 'Peter Dutton', g: 1, seat: 'Dickson', st: 'QLD', date: new Date(2025, 4, 3), historicalYear: 2025 },
  ];
  for (const c of cases) {
    const html = render({
      name: c.name,
      real: true,
      g: c.g,
      nat: false,
      seat: c.seat,
      st: c.st,
      chamber: 'mp',
      date: c.date,
      historicalYear: c.historicalYear,
      split: false,
      sc: { a: 77, b: 0 },
      keep: [],
      lost: [],
      pt: null,
      dep: '',
    });
    assertTableGeometry(html);
    assert.doesNotMatch(html, />-\d+<\/span>|2028|2031|2034|undefined|NaN/);
    if (c.historicalYear <= 2022) assert.doesNotMatch(html, /Charles III/);
    if (c.historicalYear === 2019 && c.name === 'Scott Morrison') assert.doesNotMatch(html, /Albanese/);
  }
});

test('Labor Split news and Scenario Picker have fixed copy and index CSS math', () => {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(require.resolve('./labor-split-news'), 'utf8'), ctx);
  const { DATA, P, DLPI, fac } = loadContext();
  const counts = new Array(P.length).fill(0);
  counts[0] = 80; counts[DLPI] = 20; counts[1] = 35; counts[2] = 10; counts[3] = 5;
  const results = counts.flatMap((n, j) => new Array(n).fill(j));
  const sydneyIdx = DATA.seats.findIndex(s => s.mem === 'Tanya Plibersek');
  const firstCoalitionIdx = results.indexOf(1);
  if (sydneyIdx >= 0 && firstCoalitionIdx >= 0) {
    results[sydneyIdx] = 1;
    results[firstCoalitionIdx] = 0;
  }
  const html = ctx.window.LABOR_SPLIT_NEWS.render({
    counts,
    parties: P,
    right: DLPI,
    seats: DATA.seats.map(s => ({ ...s })),
    results,
    national: counts.map(n => n / 150),
    col: () => '#123',
    portrait: () => 'x.jpg',
    cabinet: [],
    incumbent: s => fac[s.mem] === 'LR' ? DLPI : 0,
    seatName: s => s,
    sub: s => `<h4>${s}</h4>`,
    hero: '',
    closest: '',
    swings: '',
    date: 'Sunday',
    form: null,
    leader: () => 'Angus Taylor',
    contests: 80,
    states: ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'],
    senate: { tot: new Array(10).fill(2) },
    rightSenate: 1,
    leftLeader: 'Tanya Plibersek',
    rightLeader: 'Richard Marles',
    leaderSeat: () => ({ name: 'Sydney', held: false, winner: 'Liberal' }),
  });
  assert.match(html, /<th>Labor<\/th><th>Democratic Labor<\/th>/);
  assert.match(html, /Her party has the numbers to govern/);

  const spSrc = fs.readFileSync(require.resolve('./scenario-picker'), 'utf8');
  assert.doesNotMatch(spSrc, /list\.innerHTML=cats\.map\(\(\[id,n\]\)=>/);
  assert.match(spSrc, /list\.innerHTML=cats\.map\(\(\[id,label\]\)=>/);
});
