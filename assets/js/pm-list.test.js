const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function loadContext({ fixedSalt = false } = {}) {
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
  const senDecl = appSrc.match(/const SENATE=\[[\s\S]*?\)\);/)[0];
  const frontCtx = {};
  vm.runInNewContext(`${cabDecl.replace(/^const /, 'var ')}\n${shdDecl.replace(/^const /, 'var ')}\n${senDecl.replace(/^const /, 'var ')}`, frontCtx);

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
    SENATE: frontCtx.SENATE,
    HELDBY: {},
    phOf: n => `assets/img/members/${String(n || '').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.jpg`,
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  if (fixedSalt) vm.runInContext("Math.random = () => 0.5", ctx);
  vm.runInContext(fs.readFileSync(require.resolve('./pm-list'), 'utf8'), ctx);
  return { ctx, render: ctx.window.pmListHTML, DATA, P, NATI, DLPI, fac };
}

// Verify every HTML <tr> in tbody resolves to the exact column count of the header (16), returning grid[r][col]
function assertTableGeometry(html) {
  const tbody = html.match(/<tbody>([\s\S]*)<\/tbody>/)[1];
  const rows = [...tbody.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => m[1]);
  assert.ok(rows.length >= 6, `expected >= 6 rows, got ${rows.length}`);
  const active = new Array(16).fill(null);
  const grid = [];
  rows.forEach((rowHtml, rIdx) => {
    const cells = [...rowHtml.matchAll(/<(th|td)([^>]*)>([\s\S]*?)<\/\1>/g)];
    const row = new Array(16).fill(null);
    let col = 0;
    const nextFree = () => {
      while (col < 16 && active[col] && active[col].rem > 0) {
        row[col] = active[col].obj;
        col++;
      }
    };
    for (const c of cells) {
      nextFree();
      assert.ok(col < 16, `row ${rIdx} overflowed 16 columns`);
      const attrs = c[2];
      const rs = Number((attrs.match(/rowspan="(\d+)"/) || [])[1] || 1);
      const cs = Number((attrs.match(/colspan="(\d+)"/) || [])[1] || 1);
      assert.ok(col + cs <= 16, `row ${rIdx} cell colspan=${cs} at col=${col} exceeded 16`);
      const obj = { r0: rIdx, rs, cs, attrs, html: c[3].replace(/<svg[\s\S]*?<\/svg>/g, '<SVG>'), rawHtml: c[3] };
      for (let k = 0; k < cs; k++) {
        row[col + k] = obj;
        active[col + k] = { obj, rem: rs };
      }
      col += cs;
    }
    nextFree();
    assert.equal(col, 16, `row ${rIdx} ended at col=${col} instead of 16`);
    grid.push(row);
    for (let k = 0; k < 16; k++) {
      if (active[k] && active[k].rem > 0) active[k].rem--;
    }
  });
  assert.deepEqual(active.map(x => (x ? x.rem : 0)), new Array(16).fill(0), 'dangling rowspans left at bottom of table');
  return grid;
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
  const nextPmIdx = tail28.indexOf('>33<');
  const yr31Idx = tail28.indexOf('>2031<');
  const end28 = [nextPmIdx, yr31Idx].filter(i => i > 0).reduce((a, b) => Math.min(a, b), tail28.length);
  const row32 = tail28.slice(0, end28);
  assert.match(row32, /supported by <a[^>]+National/);
  assert.doesNotMatch(row32, /with <a[^>]+National/);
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
    const hGrid = assertTableGeometry(html);
    for (let r = 3; r < hGrid.length; r++) {
      if (hGrid[r][6] !== hGrid[r - 1][6]) {
        const curK = hGrid[r][6].attrs.match(/background:([^;]+)/)?.[1] + '|' + hGrid[r][7].html;
        const prevK = hGrid[r - 1][6].attrs.match(/background:([^;]+)/)?.[1] + '|' + hGrid[r - 1][7].html;
        assert.notEqual(curK, prevK, `historical ${c.historicalYear} (${c.name}) unmerged PM party at row=${r}: ${curK}`);
      }
      if (hGrid[r][13] !== hGrid[r - 1][13]) {
        const curDK = hGrid[r][13].attrs.match(/background:([^;]+)/)?.[1] + '|' + hGrid[r][14].html;
        const prevDK = hGrid[r - 1][13].attrs.match(/background:([^;]+)/)?.[1] + '|' + hGrid[r - 1][14].html;
        assert.notEqual(curDK, prevDK, `historical ${c.historicalYear} (${c.name}) unmerged Deputy party at row=${r}: ${curDK}`);
      }
    }
    assert.doesNotMatch(html, />-\d+<\/span>|2028|2031|2034|undefined|NaN/);
    assert.doesNotMatch(html, /— \(<a[^>]+>45th<\/a>\)/);
    if (c.historicalYear <= 2022) assert.doesNotMatch(html, /Charles III/);
    if (c.historicalYear === 2019 && c.name === 'Scott Morrison') assert.doesNotMatch(html, /Albanese/);
    if (c.historicalYear === 2022 && c.name === 'Scott Morrison') {
      assert.equal(html.match(/Barnaby Joyce<\/a>/g)?.length || 0, 2); // Turnbull II + Morrison II/III merged
    }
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

test('Sandbox pre-2028 Labor PM change (e.g. Chalmers Coup loss & win) syncs exact infobox date, uses campaign-card mates, and never duplicates cells', () => {
  const { ctx, render } = loadContext();
  const chgDate = new Date(2026, 11, 8);

  // Case 1: Chalmers Coup -> Andrew Hastie wins 2028 -> Chalmers I has Katy Gallagher (campaign-card mate)
  const coupLose = render({
    name: 'Andrew Hastie',
    real: true,
    g: 1,
    nat: false,
    seat: 'Canning',
    st: 'WA',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    prePM: { name: 'Jim Chalmers', real: true, seat: 'Rankin', st: 'QLD', chamber: 'mp', date: chgDate },
    sc: { a: 79, b: 0 },
    keep: [['Jim Chalmers', 0, 'Rankin', 'QLD'], ['Richard Marles', 0, 'Corio', 'VIC'], ['David Littleproud', 'N', 'Maranoa', 'QLD']],
    lost: [],
    pt: null,
    dep: 'David Littleproud',
  });
  const coupGrid = assertTableGeometry(coupLose);
  assert.doesNotMatch(coupLose, /Albanese III|undefined|NaN|>-\d+<\/span>/);
  assert.doesNotMatch(coupLose, /— \(<a[^>]+>4[5-9]th<\/a>\)|— \(<a[^>]+>5\dth<\/a>\)/);
  assert.match(coupLose, /Anthony Albanese[\s\S]*23 May 2022<\/td><td[^>]*>8 December 2026<\/td>/);
  const coupAlb = coupGrid.findIndex(r => /Anthony Albanese/.test(r[2].html));
  assert.equal(coupGrid[coupAlb][12], coupGrid[coupAlb + 1][12]);
  assert.ok(coupGrid[coupAlb][12].rs >= 2 && /Richard Marles/.test(coupGrid[coupAlb][12].html));
  assert.match(coupLose, /<td rowspan="2"><a[^>]+>2025<\/a> \(<a[^>]+>48th<\/a>\)(?: <button[^>]*class="pmopp"[\s\S]*?<\/button>)?<\/td><td rowspan="2"[^>]*><svg class="pmbar"[^>]*aria-label="94 seats of 150/);
  assert.match(coupLose, />32<\/th>[\s\S]*Jim Chalmers[\s\S]*Rankin[\s\S]*8 December 2026<\/td><td[^>]*>30 May 2028<\/td>[\s\S]*Chalmers<\/a><\/td>[\s\S]*Katy Gallagher/);
  assert.match(coupLose, />33<\/th>[\s\S]*Andrew Hastie[\s\S]*30 May 2028<\/td>[\s\S]*2028/);
  assert.equal(coupLose.match(/Jim Chalmers<\/a><br><span/g)?.length || 0, 1);

  // Case 2: Replacement PM (Tanya Plibersek) wins 2028 while Jason Clare loses Blaxland -> Plibersek I has Jason Clare, Plibersek II changes to 2028 deputy
  const chgDate2 = new Date(2027, 6, 14);
  const plibWin = render({
    name: 'Tanya Plibersek',
    real: true,
    g: 0,
    nat: false,
    seat: 'Sydney',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    prePM: { name: 'Tanya Plibersek', real: true, seat: 'Sydney', st: 'NSW', chamber: 'mp', date: chgDate2 },
    sc: { a: 84, b: 0 },
    keep: [['Tanya Plibersek', 0, 'Sydney', 'NSW'], ['Mark Butler', 0, 'Hindmarsh', 'SA']],
    lost: ['Jason Clare'],
    pt: null,
    dep: 'Mark Butler',
  });
  const plibGrid = assertTableGeometry(plibWin);
  assert.doesNotMatch(plibWin, /Albanese III|undefined|NaN|>-\d+<\/span>/);
  assert.doesNotMatch(plibWin, /— \(<a[^>]+>4[5-9]th<\/a>\)|— \(<a[^>]+>5\dth<\/a>\)/);
  assert.match(plibWin, /Anthony Albanese[\s\S]*14 July 2027<\/td>/);
  const plibAlb = plibGrid.findIndex(r => /Anthony Albanese/.test(r[2].html));
  assert.equal(plibGrid[plibAlb][12], plibGrid[plibAlb + 1][12]);
  assert.ok(plibGrid[plibAlb][12].rs >= 2 && /Richard Marles/.test(plibGrid[plibAlb][12].html));
  assert.match(plibWin, />32<\/th>[\s\S]*Tanya Plibersek[\s\S]*14 July 2027<\/td>[\s\S]*Plibersek I<\/a><\/td>[\s\S]*Jason Clare[\s\S]*2028[\s\S]*Plibersek II[\s\S]*Mark Butler/);
  assert.doesNotMatch(plibWin.slice(0, plibWin.indexOf('</table>')), />33<\/th>[\s\S]*2028/);

  // Case 3: Replacement PM (Tanya Plibersek) wins 2028 AND Jason Clare keeps Blaxland -> Jason Clare merges across Plibersek I & II
  const plibKeepClare = render({
    name: 'Tanya Plibersek',
    real: true,
    g: 0,
    nat: false,
    seat: 'Sydney',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    prePM: { name: 'Tanya Plibersek', real: true, seat: 'Sydney', st: 'NSW', chamber: 'mp', date: chgDate2 },
    sc: { a: 84, b: 0 },
    keep: [['Tanya Plibersek', 0, 'Sydney', 'NSW'], ['Jason Clare', 0, 'Blaxland', 'NSW'], ['Mark Butler', 0, 'Hindmarsh', 'SA']],
    lost: [],
    pt: null,
    dep: '',
  });
  assertTableGeometry(plibKeepClare);
  assert.match(plibKeepClare, /<td rowspan="2">.*?Jason Clare/);
  assert.equal(plibKeepClare.slice(0, plibKeepClare.indexOf('>33<')).match(/Jason Clare<\/a>/g)?.length || 0, 1);

  // Case 4: Richard Marles as pre-2028 PM gets Pat Conroy (campaign-card mate, not Marles himself) as 48th Deputy PM
  ctx.RUNNO = 2;
  const marlesPre = render({
    name: 'Angus Taylor',
    real: true,
    g: 1,
    nat: false,
    seat: 'Hume',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    prePM: { name: 'Richard Marles', real: true, seat: 'Corio', st: 'VIC', chamber: 'mp', date: chgDate },
    sc: { a: 78, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: 'Matt Canavan',
  });
  assertTableGeometry(marlesPre);
  const row32 = marlesPre.slice(marlesPre.indexOf('>32<'), marlesPre.indexOf('>33<'));
  assert.match(row32, /Richard Marles[\s\S]*Marles<\/a>[\s\S]*Pat Conroy/);
});

test('Anthony Albanese never reappears as PM or Deputy PM across any simulated post-removal terms, and no mid-table em-dash parliaments or duplicate adjacent deputies occur', () => {
  const { ctx, render, DATA } = loadContext();
  const chgDate = new Date(2026, 11, 8);
  const configs = [
    { name: 'Andrew Hastie', g: 1, seat: 'Canning', st: 'WA', dep: 'David Littleproud', prePM: { name: 'Jim Chalmers', real: true, seat: 'Rankin', st: 'QLD', chamber: 'mp', date: chgDate } },
    { name: 'Jim Chalmers', g: 0, seat: 'Rankin', st: 'QLD', dep: 'Katy Gallagher', prePM: { name: 'Jim Chalmers', real: true, seat: 'Rankin', st: 'QLD', chamber: 'mp', date: chgDate } },
    { name: 'Tanya Plibersek', g: 0, seat: 'Sydney', st: 'NSW', dep: 'Mark Butler', prePM: { name: 'Jim Chalmers', real: true, seat: 'Rankin', st: 'QLD', chamber: 'mp', date: chgDate } },
    { name: 'Angus Taylor', g: 1, seat: 'Hume', st: 'NSW', dep: 'David Littleproud', prePM: null },
  ];
  const allKeep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, 0, s.n, s.st]);
  for (const cfg of configs) {
    for (let seed = 1; seed <= 30; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: cfg.name,
        real: true,
        g: cfg.g,
        nat: false,
        seat: cfg.seat,
        st: cfg.st,
        chamber: 'mp',
        date: new Date(2028, 4, 20),
        historicalYear: 0,
        split: false,
        prePM: cfg.prePM,
        sc: { a: 80, b: 0 },
        keep: allKeep,
        lost: ['Chris Bowen', 'Tony Burke', 'Jason Clare'],
        pt: null,
        dep: cfg.dep,
      });
      const grid = assertTableGeometry(html);
      // After #31 Albanese, Anthony Albanese must NEVER appear again in any cell
      const after31 = html.slice(html.indexOf('>32<'));
      assert.doesNotMatch(after31, /Anthony Albanese/, `Anthony Albanese reappeared in seed=${seed}, cfg=${cfg.name}`);
      // No mid-table em-dash parliaments (44th in Turnbull I is the only allowed one)
      const emDashes = html.match(/<td>— \(<a[^>]+>\d+th<\/a>\)<\/td>/g) || [];
      assert.equal(emDashes.length, 1, `unexpected mid-table em-dash parliament in seed=${seed}: ${emDashes.join(', ')}`);
      // No adjacent unmerged duplicate Deputy PM cells in sequential data rows (rows 2+)
      for (let r = 3; r < grid.length; r++) {
        if (grid[r][12] !== grid[r - 1][12]) {
          assert.notEqual(grid[r][12].html, grid[r - 1][12].html, `adjacent duplicate deputy cell at row=${r} in seed=${seed}, cfg=${cfg.name}`);
        }
      }
    }
  }
});

test('Nationals never leave the Coalition into confidence-and-supply or replacement while in government', () => {
  const { ctx, render } = loadContext();
  for (let seed = 1; seed <= 40; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Angus Taylor',
      real: true,
      g: 1,
      nat: false,
      seat: 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 60, b: 0 },
      keep: [['Angus Taylor', 1, 'Hume', 'NSW'], ['Matt Canavan', 'N', 'Queensland', 'QLD']],
      lost: [],
      pt: { g: 3, n: 18, co: false },
      dep: 'Michael McCormack',
    });
    assertTableGeometry(html);
    assert.doesNotMatch(html, /supported by\s*(?:<[^>]+>\s*)*National\b/i);
    assert.doesNotMatch(html, /with\s*(?:<[^>]+>\s*)*One Nation\b/i);
  }
});

test('One Nation wins make Barnaby Joyce PM and Pauline Hanson Deputy PM, never swap party mid-term, and always lose next election within 1.5-2.0 years', () => {
  const { ctx, render, DATA } = loadContext();
  const parseD = s => {
    const clean = s.replace(/<[^>]+>/g, '').trim();
    return new Date(clean);
  };
  const lostAllNat = DATA.leaders.filter(l => l.party === 'Nationals').map(l => l.name);
  for (let seed = 1; seed <= 60; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Pauline Hanson',
      real: true,
      g: 3,
      nat: false,
      seat: 'Queensland',
      st: 'QLD',
      chamber: 'sen',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      hansonRetired: false,
      sc: { a: 80, b: 0 },
      keep: [],
      lost: lostAllNat,
      pt: null,
      dep: 'Pauline Hanson',
    });
    const grid = assertTableGeometry(html);
    assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)|>-\d+<\/span>/);
    const pm32 = html.slice(html.indexOf('>32<'), html.indexOf('>33<'));
    assert.match(pm32, /Barnaby Joyce/);
    assert.match(pm32, /Pauline Hanson/);
    assert.doesNotMatch(pm32, /Incumbent/);
    assert.match(pm32, /<td[^>]*>30 May 2028<\/td><td[^>]*>([^<]+)(?:<sup[\s\S]*?<\/sup>)?<\/td>/);
    const left32 = parseD(pm32.match(/<td[^>]*>30 May 2028<\/td><td[^>]*>([^<]+)(?:<sup[\s\S]*?<\/sup>)?<\/td>/)[1]);
    const days = Math.round((left32 - new Date(2028, 4, 20)) / 864e5) - 10;
    assert.ok(days >= 550 && days <= 725, `seed=${seed}: expected ON election interval in 550..725 days (1.5-2.0y), got ${days}`);
    // Ensure subsequent PMs (Coalition/Labor/One Nation even after 2028 wipeout of Nationals) all have a valid Deputy PM (no —)
    for (let r = 4; r < grid.length; r++) {
      const mainPty = grid[r][7].html.split('<br>')[0];
      if (/Labor|Liberal|National|One Nation/.test(mainPty)) {
        assert.notEqual(grid[r][12].html.trim(), '—', `seed=${seed} row=${r} had missing deputy (—) for ${mainPty}`);
      }
    }
  }

  // Hanson retired scenario falls back cleanly without breaking Joyce PM or 1.5-2.0y defeat
  ctx.RUNNO = 7;
  const retHtml = render({
    name: 'Barnaby Joyce',
    real: true,
    g: 3,
    nat: false,
    seat: 'New South Wales',
    st: 'NSW',
    chamber: 'sen',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    hansonRetired: true,
    sc: { a: 79, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: 'Malcolm Roberts',
  });
  assertTableGeometry(retHtml);
  const pm32r = retHtml.slice(retHtml.indexOf('>32<'), retHtml.indexOf('>33<'));
  assert.match(pm32r, /Barnaby Joyce/);
  assert.match(pm32r, /Malcolm Roberts/);
  assert.doesNotMatch(pm32r, /Pauline Hanson/);
});

test('Coalition PMs (including Tim Wilson post-2028 and split Nationals coalition) and post-2028 Labor PMs (Chalmers) always get proper deputies', () => {
  const { ctx, render, DATA, NATI } = loadContext();
  const lostAllNat = DATA.leaders.filter(l => l.party === 'Nationals').map(l => l.name);

  // Tim Wilson winning 2028 when all House Nationals MPs lost their seats still gets Nationals deputy via Senators/seats
  for (let seed = 1; seed <= 30; seed++) {
    ctx.RUNNO = seed;
    const wHtml = render({
      name: 'Tim Wilson',
      real: true,
      g: 1,
      nat: false,
      seat: 'Goldstein',
      st: 'VIC',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 79, b: 0 },
      keep: [['Tim Wilson', 1, 'Goldstein', 'VIC'], ['Pat Conroy', 0, 'Shortland', 'NSW']],
      lost: lostAllNat,
      pt: null,
      dep: '',
    });
    const grid = assertTableGeometry(wHtml);
    for (let r = 4; r < grid.length; r++) {
      const mainPty = grid[r][7].html.split('<br>')[0];
      if (/Labor|Liberal|National|One Nation/.test(mainPty)) {
        assert.notEqual(grid[r][12].html.trim(), '—', `Wilson run seed=${seed} row=${r} missing deputy for ${mainPty}`);
      }
    }
  }

  // Split Coalition: Liberal PM with Nationals formal coalition gets a Nationals deputy (never Liberal)
  ctx.RUNNO = 3;
  const splitCoHtml = render({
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
    keep: [['Angus Taylor', 1, 'Hume', 'NSW'], ['Julian Leeser', 1, 'Berowra', 'NSW']],
    lost: [],
    pt: { g: NATI, n: 14, co: true },
    dep: 'David Littleproud',
  });
  const sGrid = assertTableGeometry(splitCoHtml);
  const tailIdx = splitCoHtml.search(/<th[^>]*>32<\/th>/);
  const nxtPm = tailIdx >= 0 ? splitCoHtml.slice(tailIdx + 1).search(/<th[^>]*>33<\/th>/) : -1;
  const row32 = splitCoHtml.slice(tailIdx, nxtPm > 0 ? tailIdx + 1 + nxtPm : undefined);
  assert.match(row32, /David Littleproud/);
  assert.ok(sGrid.length >= 6);

  // Post-2028 Chalmers win (when Albanese held until 2028 and lost) uses depFor(), not forced Katy Gallagher every time
  const postChalmersDeps = new Set();
  for (let seed = 1; seed <= 80; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Angus Taylor',
      real: true,
      g: 1,
      nat: false,
      seat: 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 78, b: 0 },
      keep: [],
      lost: [],
      pt: null,
      dep: 'David Littleproud',
    });
    assertTableGeometry(html);
    const m = html.match(/Jim Chalmers[\s\S]*?<\/tr>/);
    if (m) {
      const dm = m[0].match(/class="mw-file-description"><img[^>]+><\/a><\/span><\/td><td[^>]*><a[^>]+>([^<]+)<\/a>/);
      if (dm) postChalmersDeps.add(dm[1]);
    }
  }
  assert.ok(!postChalmersDeps.has('Anthony Albanese'));
  if (postChalmersDeps.size > 0) {
    assert.ok([...postChalmersDeps].some(n => n !== 'Katy Gallagher'), `expected normal depFor() diversity post-2028, only got ${[...postChalmersDeps]}`);
  }
});

test('Every leader and campaign-card deputy mate resolves with valid birth/links and table geometry', () => {
  const { ctx, render } = loadContext();
  const mates = ctx.window.PM_CARD_MATES;
  for (const [leader, list] of Object.entries(mates)) {
    const dep = list[0];
    if (!dep || dep === 'Anthony Albanese') continue;
    const html = render({
      name: leader === 'Anthony Albanese' ? 'Anthony Albanese' : leader,
      real: true,
      g: 0,
      nat: false,
      seat: 'Grayndler',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 80, b: 0 },
      keep: [],
      lost: [],
      pt: null,
      dep,
    });
    assertTableGeometry(html);
    assert.doesNotMatch(html, /MP for —|Division_of_—|undefined|NaN|\(b\. 0\)/, `bad output for ${leader} -> ${dep}`);
  }
});

test('Party column merges across consecutive identical PMs, Incumbent tracks 10y from 2028 election day, zero party/seat-bar color mismatches, Greens/minors get deputies, and Labor Split DLP works end-to-end', () => {
  const { ctx, render, DATA, NATI, DLPI, fac } = loadContext();
  const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const parseAus = s => new Date(s.replace(/<[^>]+>/g, '').trim());
  const durStr = (a, b) => {
    let y = b.getFullYear() - a.getFullYear();
    const m = new Date(a);
    m.setFullYear(a.getFullYear() + y);
    if (m > b) { y--; }
    m.setFullYear(a.getFullYear() + y);
    const d = Math.round((b - m) / 864e5);
    return `${y} year${y === 1 ? '' : 's'}, ${d} day${d === 1 ? '' : 's'}`;
  };

  // All Labor LDR lose in 2028 Coalition landslide -> post-2028 Labor return MUST still pick a Labor MP/Senator (NEVER a Liberal in red!)
  const lostAllAlpLdr = DATA.leaders.filter(l => l.party === 'Labor' && l.name !== 'Anthony Albanese').map(l => l.name);
  const keepSomeAlpBackbench = DATA.seats.filter(s => s.inc === 'ALP' && !lostAllAlpLdr.includes(s.mem)).slice(0, 15).map(s => [s.mem, 0, s.n, s.st]);
  const keepDlpAll = DATA.seats.filter(s => s.inc === 'ALP' && fac[s.mem] === 'LR').map(s => [s.mem, DLPI, s.n, s.st]);
  const keepGrn = [['Elizabeth Watson-Brown', 2, 'Ryan', 'QLD']];

  const scenarios = [
    { name: 'Anthony Albanese', g: 0, seat: 'Grayndler', st: 'NSW', dep: 'Richard Marles', keep: keepSomeAlpBackbench, lost: [] },
    { name: 'Angus Taylor', g: 1, seat: 'Hume', st: 'NSW', dep: 'David Littleproud', keep: keepSomeAlpBackbench, lost: lostAllAlpLdr, sc: { a: 121, b: 0 } },
    { name: 'Elizabeth Watson-Brown', g: 2, seat: 'Ryan', st: 'QLD', dep: '', keep: keepGrn, lost: [], sc: { a: 45, b: 0 }, pt: { g: 0, n: 35, co: true } },
    { name: 'Bob Katter', g: 9, seat: 'Kennedy', st: 'QLD', dep: '', keep: [['Bob Katter', 9, 'Kennedy', 'QLD']], lost: [], sc: { a: 42, b: 0 }, pt: { g: 1, n: 38, co: true } },
    { name: 'Richard Marles', g: DLPI, seat: 'Corio', st: 'VIC', dep: 'Chris Bowen', keep: keepDlpAll, lost: [], laborSplit: true, dlpG: DLPI, sc: { a: 82, b: 0 } },
    { name: 'Tanya Plibersek', g: 0, seat: 'Sydney', st: 'NSW', dep: 'Mark Butler', keep: DATA.seats.filter(s => s.inc === 'ALP' && fac[s.mem] !== 'LR').map(s => [s.mem, 0, s.n, s.st]), lost: [], laborSplit: true, dlpG: DLPI, sc: { a: 80, b: 0 } },
    { name: 'Angus Taylor', g: 1, seat: 'Hume', st: 'NSW', dep: 'Jane Hume', keep: [['Angus Taylor', 1, 'Hume', 'NSW'], ['Julian Leeser', 1, 'Berowra', 'NSW']], lost: [], split: true, sc: { a: 79, b: 0 } },
  ];

  const eDate = new Date(2028, 4, 20);
  const horizon = new Date(2038, 4, 20);

  for (const cfg of scenarios) {
    for (let seed = 1; seed <= 40; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: cfg.name,
        real: true,
        g: cfg.g,
        nat: false,
        seat: cfg.seat,
        st: cfg.st,
        chamber: 'mp',
        date: eDate,
        historicalYear: 0,
        split: !!cfg.split,
        laborSplit: !!cfg.laborSplit,
        dlpG: cfg.dlpG ?? DLPI,
        sc: cfg.sc || { a: 80, b: 0 },
        keep: cfg.keep || [],
        lost: cfg.lost || [],
        pt: cfg.pt || null,
        dep: cfg.dep || '',
      });
      const grid = assertTableGeometry(html);
      assert.doesNotMatch(html, /MP for —|Division_of_—|undefined|NaN|\(b\. 0\)|>-\d+<\/span>/);

      // 1. Every PM and Deputy PM row from Turnbull onward (row 2+) merges adjacent identical Party swatch+label cells
      for (let r = 3; r < grid.length; r++) {
        if (grid[r][6] !== grid[r - 1][6]) {
          const curK = grid[r][6].attrs.match(/background:([^;]+)/)?.[1] + '|' + grid[r][7].html;
          const prevK = grid[r - 1][6].attrs.match(/background:([^;]+)/)?.[1] + '|' + grid[r - 1][7].html;
          assert.notEqual(curK, prevK, `unmerged adjacent identical PM party cell at row=${r} seed=${seed} (${cfg.name}): ${curK}`);
        }
        if (grid[r][13] !== grid[r - 1][13]) {
          const curDK = grid[r][13].attrs.match(/background:([^;]+)/)?.[1] + '|' + grid[r][14].html;
          const prevDK = grid[r - 1][13].attrs.match(/background:([^;]+)/)?.[1] + '|' + grid[r - 1][14].html;
          assert.notEqual(curDK, prevDK, `unmerged adjacent identical Deputy party cell at row=${r} seed=${seed} (${cfg.name}): ${curDK}`);
        }
      }

      // 2. Primary Party swatch color MUST match the first SVG rect fill in Seats column (zero blue Libs with red bars, etc.)
      for (let r = 5; r < grid.length; r++) {
        const swCol = (grid[r][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase();
        const barSvg = grid[r][9].rawHtml.replace(/<defs>[\s\S]*?<\/defs>/, '');
        const firstRectCol = (barSvg.match(/<rect[^>]*fill="(#[0-9a-fA-F]+)"/) || [])[1]?.toLowerCase();
        if (swCol && firstRectCol) {
          assert.equal(firstRectCol, swCol, `seat bar color mismatch at row=${r} seed=${seed} (${cfg.name}): party=${swCol} bar=${firstRectCol} (${grid[r][2].html.slice(0, 60)})`);
        }
      }

      // 3. Incumbent duration MUST equal E + 10y (20 May 2038) - startDate
      const incRow = grid.find(r => r[4] && r[4].html.trim() === 'Incumbent');
      assert.ok(incRow, `missing Incumbent row for seed=${seed} (${cfg.name})`);
      const startD = parseAus(incRow[3].html);
      if (horizon > startD) {
        const expectedDur = durStr(startD, horizon);
        const actualDur = incRow[5].html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
        assert.equal(actualDur, expectedDur, `Incumbent duration mismatch for seed=${seed} (${cfg.name})`);
      }

      // 4. Every PM row MUST have a non-empty Deputy PM (even Greens, minors, solo Lib/Nat, DLP, PLP)
      for (let r = 5; r < grid.length; r++) {
        assert.notEqual(grid[r][12].html.trim(), '—', `missing Deputy PM (—) at row=${r} seed=${seed} (${cfg.name}) for ${grid[r][7].html}`);
      }
    }
  }
  assert.ok(MON.length === 12 && NATI >= 0);
});

test('Greens exclude Jordon Steele-John, use equally weighted House MPs/returning 2025 MPs as PM, always appoint a Greens Senator as Deputy PM, play 2028 Greens majorities normally, and cap post-2028 1st-term Greens wins at <=38 with Labor while allowing 2nd-term solo majorities', () => {
  const { ctx, render } = loadContext();
  const laborNames = ['Labor', ...ctx.PM_PARTIES.labor.map(([,name]) => name)].join('|');
  const laborPartner = new RegExp('with <a[^>]+>(' + laborNames + ')</a>');
  const laborLead = new RegExp('>(' + laborNames + ')</a>');
  const grnSens = new Set(['David Shoebridge', 'Larissa Waters', 'Sarah Hanson-Young', 'Mehreen Faruqi', 'Penny Allman-Payne', 'Steph Hodgins-May', 'Barbara Pocock', 'Vanessa Bleyer', 'Nick McKim']);
  const grnHousePool = new Set(['Elizabeth Watson-Brown', 'Adam Bandt', 'Max Chandler-Mather', 'Stephen Bates']);
  const pmCounts = new Map();

  // 1. 2028 Greens majority victory plays out normally (e.g. 80 seats Majority without 38-seat cap or forced Labor coalition), while leader rules still apply
  for (let seed = 1; seed <= 240; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: seed % 2 === 0 ? 'David Shoebridge' : 'Jordon Steele-John',
      real: true,
      g: 2,
      nat: false,
      seat: 'New South Wales',
      st: 'NSW',
      chamber: 'sen',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 80, b: 0 },
      keep: [['Elizabeth Watson-Brown', 2, 'Ryan', 'QLD']],
      lost: [],
      pt: null,
      dep: 'Jordon Steele-John',
    });
    const grid = assertTableGeometry(html);
    assert.doesNotMatch(html, /Jordon Steele-John|Jordan Steele-John/, `Jordon Steele-John appeared in Greens seed=${seed}`);
    assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/);

    const greensRows = [];
    for (let r = 5; r < grid.length; r++) {
      if (/Greens<\/a>/.test(grid[r][7].html.split('<br>')[0])) greensRows.push(r);
    }
    assert.ok(greensRows.length >= 1, `expected >=1 Greens PM row in seed=${seed}`);

    for (let idx = 0; idx < greensRows.length; idx++) {
      const r = greensRows[idx];
      const pmName = grid[r][2].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
      assert.ok(grnHousePool.has(pmName), `expected Greens House PM in seed=${seed} row=${r}, got ${pmName}`);
      if (idx === 0) pmCounts.set(pmName, (pmCounts.get(pmName) || 0) + 1);

      const depName = grid[r][12].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
      const isGrnLabCo = grid[r][7].html.match(laborPartner);
      if (isGrnLabCo) {
        assert.equal(grid[r][14].html.match(laborLead)?.[1], isGrnLabCo[1], `expected Labor Deputy PM in Greens-Labor coalition in seed=${seed} row=${r}`);
      } else {
        assert.ok(grnSens.has(depName), `expected Greens Senator Deputy PM in seed=${seed} row=${r}, got ${depName}`);
        assert.match(grid[r][12].html, /Senator for <a[^>]+Australian_Senate/, `Deputy ${depName} missing Senator title in seed=${seed}`);
      }

      if (idx === 0) {
        assert.match(grid[r][9].rawHtml, /aria-label="80 seats of 150/, `2028 Greens majority should play out at 80 seats normally in seed=${seed}`);
        assert.match(grid[r][9].rawHtml, /<i>Majority<\/i>/);
        assert.doesNotMatch(grid[r][7].html, laborPartner, `2028 Greens majority should not be forced into Labor coalition in seed=${seed}`);
      }
    }
  }

  for (const cand of grnHousePool) {
    const cnt = pmCounts.get(cand) || 0;
    assert.ok(cnt >= 35 && cnt <= 85, `expected ~equal weight (~60/240) for Greens PM ${cand}, got ${cnt}`);
  }

  // 2. When another party wins 2028 and Greens+Labor form an official coalition, the bigger party gets PM and smaller party gets Deputy PM; 2nd Greens win can form a >=76 solo majority
  let post28FirstGrnWins = 0;
  let post28SecondSoloMajority = 0;
  for (let seed = 1; seed <= 2500; seed++) {
    ctx.RUNNO = seed;
    const html = render({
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
      sc: { a: 78, b: 0 },
      keep: [['Elizabeth Watson-Brown', 2, 'Ryan', 'QLD']],
      lost: [],
      pt: null,
      dep: 'Richard Marles',
    });
    const grid = assertTableGeometry(html);
    assert.doesNotMatch(html, /Jordon Steele-John|Jordan Steele-John/);
    let termIdx = 0;
    for (let r = 5; r < grid.length; r++) {
      const pHtml = grid[r][7].html;
      const isGrnPM = /Greens<\/a>/.test(pHtml.split('<br>')[0]);
      const isLabGrnCo = laborLead.test(pHtml.split('<br>')[0]) && /with <a[^>]+>Greens<\/a>/.test(pHtml);
      if (!isGrnPM && !isLabGrnCo) continue;
      if (isLabGrnCo) {
        post28FirstGrnWins++;
        assert.match(grid[r][14].html, /Greens<\/a>/, `Labor+Greens coalition must give Deputy PM to Greens`);
        termIdx++;
        continue;
      }
      const pmName = grid[r][2].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
      const depName = grid[r][12].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
      assert.ok(grnHousePool.has(pmName), `post-2028 Greens PM must be House rep, got ${pmName}`);
      if (laborPartner.test(pHtml)) {
        assert.equal(grid[r][14].html.match(laborLead)?.[1], pHtml.match(laborPartner)[1], `Greens+Labor coalition must give Deputy PM to Labor`);
      } else {
        assert.ok(grnSens.has(depName), `post-2028 solo Greens Deputy must be Senator, got ${depName}`);
      }
      const barSvg = grid[r][9].rawHtml.replace(/<defs>[\s\S]*?<\/defs>/, '');
      const grnSeats = Number((barSvg.match(/<text[^>]*fill="#fff"[^>]*>(\d+)<\/text>/) || [])[1] || 0);
      if (termIdx === 0) {
        post28FirstGrnWins++;
        assert.match(pHtml, laborPartner);
      } else if (grnSeats >= 76 && !/with |supported by /.test(pHtml)) {
        post28SecondSoloMajority++;
      }
      termIdx++;
    }
  }
  assert.ok(post28FirstGrnWins >= 10, `expected multiple post-2028 Greens wins across 800 seeds, got ${post28FirstGrnWins}`);
  assert.ok(post28SecondSoloMajority >= 1, 'expected post-2028 Greens to be able to form a solo majority (>=76) on a second win');
});

test('Coalition out of power >=8.5 years (including Albanese years since May 2022) can return as unified LNP (#2E8FD9) or reformed UAP (#2A2A80) with Nationals merged, Liberal PM, and Nationals Deputy', () => {
  const { ctx, render, DATA } = loadContext();
  const libs = new Set(DATA.leaders.filter(l => l.party === 'Coalition').map(l => l.name)
    .concat(DATA.seats.filter(s => s.inc === 'LNP' && !s.nr).map(s => s.mem)));
  const nats = new Set(DATA.leaders.filter(l => l.party === 'Nationals').map(l => l.name)
    .concat(DATA.seats.filter(s => s.inc === 'LNP' && s.nr).map(s => s.mem))
    .concat(['Bridget McKenzie', 'Susan McDonald', 'Ross Cadell']));

  let lnpCount = 0;
  let uapCount = 0;

  for (const splitMode of [false, true]) {
    for (let seed = 1; seed <= 120; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: 'Anthony Albanese',
        real: true,
        g: 0,
        nat: false,
        seat: 'Grayndler',
        st: 'NSW',
        chamber: 'mp',
        date: new Date(2028, 4, 20),
        historicalYear: 0,
        split: splitMode,
        sc: { a: 84, b: 0 },
        keep: [],
        lost: [],
        pt: null,
        dep: 'Richard Marles',
      });
      const grid = assertTableGeometry(html);
      assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/);

      for (let r = 5; r < grid.length; r++) {
        const pColHex = (grid[r][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toUpperCase();
        if (pColHex !== '#2E8FD9' && pColHex !== '#2A2A80') continue;

        if (pColHex === '#2E8FD9') {
          lnpCount++;
          assert.match(grid[r][7].html, /Liberal–National<\/a> <img class="pmico" src="assets\/img\/party-icons\/lnp\.png"/);
          assert.match(grid[r][14].html, /Liberal–National<\/a> <img class="pmico" src="assets\/img\/party-icons\/lnp\.png"/);
        } else {
          uapCount++;
          assert.match(grid[r][7].html, /United Australia<\/a> <img class="pmico" src="assets\/img\/party-icons\/uap\.png"/);
          assert.match(grid[r][14].html, /United Australia<\/a> <img class="pmico" src="assets\/img\/party-icons\/uap\.png"/);
        }

        // Nationals are merged into the unified party (never "with National")
        assert.doesNotMatch(grid[r][7].html, /with <a[^>]+>National/);
        assert.doesNotMatch(grid[r][14].html, /with <a[^>]+>Liberal|with <a[^>]+>National/);
        assert.equal((grid[r][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toUpperCase(), pColHex);

        // Seat bar color matches LNP / UAP color with zero Nationals green split bar
        const barSvg = grid[r][9].rawHtml.replace(/<defs>[\s\S]*?<\/defs>/, '');
        const firstRectCol = (barSvg.match(/<rect[^>]*fill="(#[0-9a-fA-F]+)"/) || [])[1]?.toUpperCase();
        assert.equal(firstRectCol, pColHex);
        assert.doesNotMatch(barSvg, /fill="#006644"/i, 'Nationals green segment should be merged in unified LNP/UAP');

        // PM is always Liberal, Deputy PM is always National
        const pmName = grid[r][2].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
        const depName = grid[r][12].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
        assert.ok(libs.has(pmName) && !nats.has(pmName), `expected Liberal PM in ${pColHex}, got ${pmName}`);
        assert.ok(nats.has(depName), `expected Nationals Deputy PM in ${pColHex}, got ${depName}`);
      }
    }
  }
  assert.ok(lnpCount >= 5, `expected multiple unified LNP returns across seeds, got ${lnpCount}`);
  assert.ok(uapCount >= 5, `expected multiple reformed UAP returns across seeds, got ${uapCount}`);

  // When Coalition already wins in 2028 (out only 6y since 2022) and holds office, it must NOT immediately return as LNP/UAP in 2028
  ctx.RUNNO = 1;
  const immediateWin = render({
    name: 'Angus Taylor',
    real: true,
    g: 1,
    nat: false,
    seat: 'Hume',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    sc: { a: 80, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: 'David Littleproud',
  });
  const row32 = immediateWin.slice(immediateWin.indexOf('>32<'), immediateWin.indexOf('>33<') > 0 ? immediateWin.indexOf('>33<') : undefined);
  assert.doesNotMatch(row32, /#2E8FD9|#2A2A80/);
});

test('Labor Split renders pre-2028 splintering (#E03A40 -> #ef7d84 pmbx 48-seat minority without DLP c&s), reunifies 2028 solo/coalition wins into United Labor (#E03A40), and credits post-2028 wins to United Labor', () => {
  const { ctx, render, DATA, DLPI, fac } = loadContext();
  const appCode = fs.readFileSync(require.resolve('./app'), 'utf8');
  assert.match(appCode, /labCo28=.*c\[0\]\+c\[DLPI\]>=76/);
  assert.match(appCode, /splitOther:isLaborSplit\(\)/);
  assert.match(appCode, /splitLeftLdr:isLaborSplit\(\)/);
  assert.match(appCode, /splitRightLdr:isLaborSplit\(\)/);

  const eDate = new Date(2028, 4, 20);
  const keepLeft = DATA.seats.filter(s => s.inc === 'ALP' && fac[s.mem] !== 'LR').map(s => [s.mem, 0, s.n, s.st]);
  const keepRight = DATA.seats.filter(s => s.inc === 'ALP' && fac[s.mem] === 'LR').map(s => [s.mem, DLPI, s.n, s.st]);

  const checkPreSplit48 = (splitRow, contextLabel) => {
    assert.equal((splitRow[6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#ef7d84', `${contextLabel}: expected #ef7d84 swatch`);
    assert.match(splitRow[7].html, /class="pmico pmbx".*?alps\.png/, `${contextLabel}: expected pmbx alps.png`);
    assert.doesNotMatch(splitRow[7].html, /supported by|Democratic Labor|dlp\.png/, `${contextLabel}: expected rump Labor without DLP c&s`);
    assert.match(splitRow[9].rawHtml, /aria-label="48 seats of 150/, `${contextLabel}: expected 48-seat rump Labor bar`);
    assert.match(splitRow[9].rawHtml, />48</, `${contextLabel}: expected 48 Left Labor seats`);
    assert.match(splitRow[9].html, /<i>Minority<\/i>/, `${contextLabel}: expected Minority label without c&s`);
    assert.equal((splitRow[13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#ef7d84', `${contextLabel}: expected #ef7d84 deputy swatch`);
    const depName = splitRow[12].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
    assert.notEqual(fac[depName], 'LR', `${contextLabel}: pre-2028 Left Labor split deputy must not be LR (${depName})`);
  };

  // 1. Non-Labor 2028 win (Angus Taylor): Albanese shows pre-2028 splintering in 48th, post-2028 Labor wins go to United Labor (#E03A40, alp.png, LL+LR pool, zero DLP post-2028)
  let post28UnitedLaborCount = 0;
  let post28RightInUnitedLabor = 0;
  for (let seed = 1; seed <= 80; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Angus Taylor',
      real: true,
      g: 1,
      nat: false,
      seat: 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: eDate,
      historicalYear: 0,
      split: false,
      laborSplit: true,
      dlpG: DLPI,
      splitOther: 12,
      splitLeftLdr: 'Tanya Plibersek',
      splitRightLdr: 'Richard Marles',
      sc: { a: 82, b: 0 },
      keep: [],
      lost: [],
      pt: null,
      dep: 'David Littleproud',
    });
    const grid = assertTableGeometry(html);
    assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/);
    // 2022 (47th) and 2025 (48th) pre-split are normal Labor (#E03A40), followed by 48th splintering (#ef7d84)
    const r47 = grid.findIndex((r, idx) => idx >= 2 && />2022<\/a>.*>47th<\/a>/.test(r[8].html));
    assert.ok(r47 >= 7, 'expected 2022 (47th) row');
    assert.equal((grid[r47][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
    assert.match(grid[r47][7].html, /Labor<\/a> <img class="pmico" src="assets\/img\/party-icons\/alp\.png"/);
    const rSplit = r47 + 2;
    checkPreSplit48(grid[rSplit], `non-Labor 2028 seed=${seed}`);
    for (let r = rSplit + 1; r < grid.length; r++) {
      assert.doesNotMatch(grid[r][7].html, /Democratic Labor|alps\.png/, `post-2028 DLP should not win/split after non-Labor 2028 in seed=${seed} row=${r}`);
      if (/United Labor<\/a>/.test(grid[r][7].html)) {
        post28UnitedLaborCount++;
        assert.equal((grid[r][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
        assert.match(grid[r][7].html, /United Labor<\/a> <img class="pmico" src="assets\/img\/party-icons\/alp\.png"/);
        const pmName = grid[r][2].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
        const depName = grid[r][12].html.match(/<a[^>]+>([^<]+)<\/a>/)?.[1] || '';
        assert.notEqual(depName, '—');
        if (fac[pmName] === 'LR' || fac[depName] === 'LR') post28RightInUnitedLabor++;
      }
    }
  }
  assert.ok(post28UnitedLaborCount >= 10, `expected multiple post-2028 United Labor rows, got ${post28UnitedLaborCount}`);
  assert.ok(post28RightInUnitedLabor >= 2, `expected combined LL+LR pool in post-2028 United Labor, got ${post28RightInUnitedLabor}`);

  // 2. Solo Left Labor 2028 win (with Albanese staying, AND with prePM Plibersek winning/losing)
  for (const scCase of [
    { label: 'Albanese wins 2028 solo', name: 'Anthony Albanese', prePM: null, dep: 'Tanya Plibersek', keep: keepLeft },
    { label: 'PrePM Plibersek wins 2028 solo', name: 'Tanya Plibersek', prePM: { name: 'Tanya Plibersek', real: true, seat: 'Sydney', st: 'NSW', chamber: 'mp', date: new Date(2026, 5, 1) }, dep: 'Mark Butler', keep: keepLeft },
    { label: 'PrePM Plibersek replaced before 2028, Butler wins', name: 'Mark Butler', prePM: { name: 'Tanya Plibersek', real: true, seat: 'Sydney', st: 'NSW', chamber: 'mp', date: new Date(2026, 5, 1) }, dep: 'Anika Wells', keep: keepLeft },
  ]) {
    for (let seed = 1; seed <= 10; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: scCase.name,
        real: true,
        g: 0,
        nat: false,
        seat: scCase.name === 'Anthony Albanese' ? 'Grayndler' : 'Sydney',
        st: 'NSW',
        chamber: 'mp',
        date: eDate,
        historicalYear: 0,
        split: false,
        laborSplit: true,
        dlpG: DLPI,
        splitOther: 11,
        splitLeftLdr: 'Tanya Plibersek',
        splitRightLdr: 'Richard Marles',
        prePM: scCase.prePM,
        sc: { a: 78, b: 0 },
        keep: scCase.keep,
        lost: [],
        pt: null,
        dep: scCase.dep,
      });
      const grid = assertTableGeometry(html);
      assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/);
      const r47 = grid.findIndex((r, idx) => idx >= 2 && />2022<\/a>.*>47th<\/a>/.test(r[8].html));
      const rSplit = r47 + 2;
      checkPreSplit48(grid[rSplit], `${scCase.label} seed=${seed}`);
      const r28 = grid.findIndex((r, idx) => idx >= 2 && />2028<\/a>.*>49th<\/a>/.test(r[8].html));
      assert.equal(r28, rSplit + 1, `${scCase.label}: 2028 row follows pre-2028 48th split row`);
      assert.equal((grid[r28][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#ef7d84');
      assert.match(grid[r28][8].html, />2028<\/a>.*>49th<\/a>/);
      assert.match(grid[r28][9].rawHtml, /aria-label="78 seats of 150/);
      // Quick reunification sub-row in the same 49th parliament absorbing 11 DLP MPs (78 + 11 = 89)
      const rReun = r28 + 1;
      assert.equal(grid[rReun][8], grid[r28][8], 'reunification row must share 2028 (49th) election cell');
      assert.equal((grid[rReun][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
      assert.match(grid[rReun][7].html, /United Labor<\/a> <img class="pmico" src="assets\/img\/party-icons\/alp\.png"/);
      assert.match(grid[rReun][9].rawHtml, /aria-label="89 seats of 150/);
      assert.match(grid[rReun][9].rawHtml, /fill="#E03A40"/);
      assert.equal((grid[rReun][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
    }
  }

  // 3. Left Labor + DLP Coalition AND DLP + Left Labor Coalition -> starts as coalition with partner Deputy, quickly forms United Labor
  for (const coCase of [
    { label: 'Left Labor + DLP Coalition', name: 'Tanya Plibersek', g: 0, seat: 'Sydney', st: 'NSW', scA: 64, ptG: DLPI, ptN: 16, expSw: '#ef7d84', expPartSw: '#b3202a', expDepName: 'Richard Marles' },
    { label: 'DLP + Left Labor Coalition', name: 'Richard Marles', g: DLPI, seat: 'Corio', st: 'VIC', scA: 62, ptG: 0, ptN: 18, expSw: '#b3202a', expPartSw: '#ef7d84', expDepName: 'Tanya Plibersek' },
    { label: 'Solo DLP 2028 win', name: 'Richard Marles', g: DLPI, seat: 'Corio', st: 'VIC', scA: 81, ptG: null, ptN: 0, expSw: '#b3202a', expPartSw: null, expDepName: 'Chris Bowen' },
  ]) {
    for (let seed = 1; seed <= 12; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: coCase.name,
        real: true,
        g: coCase.g,
        nat: false,
        seat: coCase.seat,
        st: coCase.st,
        chamber: 'mp',
        date: eDate,
        historicalYear: 0,
        split: false,
        laborSplit: true,
        dlpG: DLPI,
        splitOther: coCase.ptN || 9,
        splitLeftLdr: 'Tanya Plibersek',
        splitRightLdr: 'Richard Marles',
        sc: { a: coCase.scA, b: 0 },
        keep: coCase.g === DLPI ? keepRight : keepLeft,
        lost: [],
        pt: coCase.ptG != null ? { g: coCase.ptG, n: coCase.ptN, co: true } : null,
        dep: coCase.expDepName,
      });
      const grid = assertTableGeometry(html);
      assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/);
      const r47 = grid.findIndex((r, idx) => idx >= 2 && />2022<\/a>.*>47th<\/a>/.test(r[8].html));
      const rSplit = r47 + 2;
      checkPreSplit48(grid[rSplit], `${coCase.label} seed=${seed}`);
      const r28 = rSplit + 1, rReun = rSplit + 2;
      assert.equal((grid[r28][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), coCase.expSw);
      if (coCase.ptG != null) {
        assert.match(grid[r28][7].html, coCase.g === 0 ? /with <a[^>]+>Democratic Labor<\/a>/ : /with <a[^>]+>Labor<\/a>/);
        assert.equal((grid[r28][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), coCase.expPartSw);
        assert.ok(grid[r28][12].html.includes(coCase.expDepName), `expected coalition partner deputy ${coCase.expDepName}`);
        assert.match(grid[r28][9].rawHtml, /<path d="M0\.5 43v4/, 'coalition bar bracket expected');
        assert.match(grid[r28][9].rawHtml, /aria-label="80 seats of 150/);
        // Partner stays as United Labor deputy with merged person cell across 2028 & reunification rows, party cell shifts to #E03A40
        assert.equal(grid[rReun][12], grid[r28][12], 'coalition deputy person cell should merge into United Labor');
      }
      assert.equal(grid[rReun][8], grid[r28][8], 'reunification row shares 49th Parliament');
      assert.equal((grid[rReun][6].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
      assert.match(grid[rReun][7].html, /United Labor<\/a> <img class="pmico" src="assets\/img\/party-icons\/alp\.png"/);
      assert.equal((grid[rReun][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#e03a40');
      assert.match(grid[rReun][14].html, /United Labor<\/a> <img class="pmico" src="assets\/img\/party-icons\/alp\.png"/);
      const expectedTot = coCase.scA + (coCase.ptN || 9);
      assert.match(grid[rReun][9].rawHtml, new RegExp(`aria-label="${expectedTot} seats of 150`));
    }
  }
});

test('Labor Split snap election places the leadership spill 40 days before the March 2027 election in both infobox and PM list', () => {
  const { ctx, render, DLPI } = loadContext();
  const appCode = fs.readFileSync(require.resolve('./app'), 'utf8');
  assert.match(appCode, /s\.ev\['Election timing'\]='Snap election \(March 2027\)'/);
  assert.match(appCode, /const laborSplitDate=\(\)=>\{const d=new Date\(elDate\(\)\);d\.setDate\(d\.getDate\(\)-40\)/);
  assert.match(appCode, /if\(isLaborSplit\(\)&&\(j===0\|\|j===DLPI\)\)return laborSplitDate\(\)\.toLocaleDateString\('en-AU'/);

  const eDate = new Date(2027, 2, 20);
  const spillDate = new Date(2027, 1, 8);
  ctx.RUNNO = 7;
  const html = render({
    name: 'Angus Taylor',
    real: true,
    g: 1,
    nat: false,
    seat: 'Hume',
    st: 'NSW',
    chamber: 'mp',
    date: eDate,
    historicalYear: 0,
    split: false,
    laborSplit: true,
    dlpG: DLPI,
    splitOther: 12,
    splitLeftLdr: 'Tanya Plibersek',
    splitRightLdr: 'Richard Marles',
    prePM: { name: 'Tanya Plibersek', real: true, seat: 'Sydney', st: 'NSW', chamber: 'mp', date: spillDate },
    sc: { a: 82, b: 0 },
    keep: [],
    lost: [],
    pt: null,
    dep: 'David Littleproud',
  });
  const grid = assertTableGeometry(html);
  const r47 = grid.findIndex((r, idx) => idx >= 2 && />2022<\/a>.*>47th<\/a>/.test(r[8].html));
  assert.ok(r47 >= 7);
  assert.match(grid[r47][4].html, /8 February 2027/);
  const rPre = r47 + 2;
  assert.match(grid[rPre][2].html, /Tanya Plibersek/);
  assert.match(grid[rPre][3].html, /8 February 2027/);
  assert.match(grid[rPre][4].html, /30 March 2027/);
  assert.match(grid[rPre][5].html, /50.*days/);
  assert.doesNotMatch(grid[rPre][7].html, /supported by|Democratic Labor/);
  assert.match(grid[rPre][9].rawHtml, /aria-label="48 seats of 150/);
  assert.match(grid[rPre][9].html, /<i>Minority<\/i>/);
  const rSnap = rPre + 1;
  assert.match(grid[rSnap][8].html, />2027<\/a>.*>49th<\/a>/);
});

test('Green Communities Alliance (Greens + Community Strong) preserves chosen leaders, picks coalition partner Deputy PM, and maintains coalition in PM list and infobox', () => {
  const { ctx, render, P } = loadContext();
  const csaG = P.findIndex(x => x.ab === 'CSA');
  assert.ok(csaG >= 4, 'expected CSA party index');

  const appCode = fs.readFileSync(require.resolve('./app'), 'utf8');
  assert.match(appCode, /greensCSA:!!S\.greensCSA,csaG:GI\('CSA'\),grnLeader:ld\(2\)\|\|'',csaLeader:ld\(GI\('CSA'\)\)\|\|''/);
  assert.match(appCode, /\(F&&F\.arr==='coalition'&&F\.part>=0\)\?` <span class="pmp">\(coalition with \$\{boxParty\(F\.part\)\}\)<\/span>`/);

  const cases = [
    {
      label: 'Greens House PM + CSA House Deputy (2028)',
      g: 2,
      name: 'Elizabeth Watson-Brown',
      seat: 'Ryan',
      st: 'QLD',
      chamber: 'mp',
      scA: 42,
      ptG: csaG,
      ptN: 36,
      dep: 'Monique Ryan',
      grnLeader: 'Elizabeth Watson-Brown',
      csaLeader: 'Monique Ryan',
      expParty: /Greens<\/a>.*with <a[^>]+>Community Strong<\/a>/,
      expDepSw: '#0fa3b1',
      expDepName: /Monique Ryan/,
    },
    {
      label: 'Greens Senator PM + David Pocock Deputy (2028)',
      g: 2,
      name: 'Larissa Waters',
      seat: 'Queensland',
      st: 'QLD',
      chamber: 'sen',
      scA: 40,
      ptG: csaG,
      ptN: 38,
      dep: 'David Pocock',
      grnLeader: 'Larissa Waters',
      csaLeader: 'David Pocock',
      expParty: /Greens<\/a>.*with <a[^>]+>Community Strong<\/a>/,
      expDepSw: '#0fa3b1',
      expDepName: /David Pocock/,
    },
    {
      label: 'CSA Senator PM (David Pocock) + Greens House Deputy (2028)',
      g: csaG,
      name: 'David Pocock',
      seat: 'Australian Capital Territory',
      st: 'ACT',
      chamber: 'sen',
      scA: 41,
      ptG: 2,
      ptN: 37,
      dep: 'Elizabeth Watson-Brown',
      grnLeader: 'Elizabeth Watson-Brown',
      csaLeader: 'David Pocock',
      expParty: /Community Strong<\/a>.*with <a[^>]+>Greens<\/a>/,
      expDepSw: '#10c25b',
      expDepName: /Elizabeth Watson-Brown/,
    },
  ];

  for (const c of cases) {
    for (let seed = 1; seed <= 25; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: c.name,
        real: true,
        g: c.g,
        nat: false,
        seat: c.seat,
        st: c.st,
        chamber: c.chamber,
        date: new Date(2028, 4, 20),
        historicalYear: 0,
        split: false,
        greensCSA: true,
        csaG,
        grnLeader: c.grnLeader,
        csaLeader: c.csaLeader,
        sc: { a: c.scA, b: 0 },
        keep: [
          ['Elizabeth Watson-Brown', 2, 'Ryan', 'QLD'],
          ['Monique Ryan', csaG, 'Kooyong', 'VIC'],
          ['Allegra Spender', csaG, 'Wentworth', 'NSW'],
          ['Zali Steggall', csaG, 'Warringah', 'NSW'],
        ],
        lost: [],
        pt: { g: c.ptG, n: c.ptN, co: true },
        dep: c.dep,
      });
      const grid = assertTableGeometry(html);
      assert.doesNotMatch(html, /undefined|NaN|\(b\. 0\)/, `${c.label} seed=${seed}`);
      const r28 = grid.findIndex((r, idx) => idx >= 2 && />2028<\/a>.*>49th<\/a>/.test(r[8].html));
      assert.ok(r28 >= 8, `${c.label} seed=${seed}: expected 2028 row`);
      assert.ok(grid[r28][2].html.includes(c.name), `${c.label} seed=${seed}: expected PM ${c.name}`);
      assert.match(grid[r28][7].html, c.expParty, `${c.label} seed=${seed}: expected alliance party cell`);
      assert.match(grid[r28][9].rawHtml, /<path d="M0\.5 43v4/, `${c.label} seed=${seed}: expected coalition bracket`);
      assert.match(grid[r28][12].html, c.expDepName, `${c.label} seed=${seed}: expected deputy ${c.expDepName}`);
      assert.equal((grid[r28][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), c.expDepSw, `${c.label} seed=${seed}: expected deputy swatch ${c.expDepSw}`);
      for (let r = r28; r < grid.length; r++) {
        const pHtml = grid[r][7].html;
        if (/^<a[^>]+>Greens<\/a>/.test(pHtml)) {
          assert.match(pHtml, /with <a[^>]+>Community Strong<\/a>/, `${c.label} seed=${seed} row=${r}: Greens must stay with CSA (${pHtml})`);
          assert.equal((grid[r][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#0fa3b1');
        }
        if (/^<a[^>]+>Community Strong<\/a>/.test(pHtml)) {
          assert.match(pHtml, /with <a[^>]+>Greens<\/a>/, `${c.label} seed=${seed} row=${r}: CSA must stay with Greens (${pHtml})`);
          assert.equal((grid[r][13].attrs.match(/background:(#[0-9a-fA-F]+)/) || [])[1]?.toLowerCase(), '#10c25b');
        }
      }
    }
  }
});

test('Emergent Green Communities Alliance appears rarely in non-alliance scenarios only when both Greens and CSA perform well in 2028', () => {
  const { ctx, render, P } = loadContext({ fixedSalt: true });
  const csaG = P.findIndex(x => x.ab === 'CSA');
  const countEmergent = (grnSeats, csaSeats, seeds = 400) => {
    let hits = 0;
    for (let seed = 1; seed <= seeds; seed++) {
      ctx.RUNNO = seed;
      const html = render({
        name: 'Anthony Albanese',
        real: true,
        g: 0,
        nat: false,
        seat: 'Grayndler',
        st: 'NSW',
        chamber: 'mp',
        date: new Date('2028-05-20T00:00:00Z'),
        historicalYear: 0,
        split: false,
        greensCSA: false,
        csaG,
        grnSeats,
        csaSeats,
        sc: { a: 78, b: 0 },
        keep: [
          ['Elizabeth Watson-Brown', 2, 'Ryan', 'QLD'],
          ['Monique Ryan', csaG, 'Kooyong', 'VIC'],
          ['Allegra Spender', csaG, 'Wentworth', 'NSW'],
        ],
        lost: [],
        pt: null,
        dep: 'Richard Marles',
      });
      const grid = assertTableGeometry(html);
      const hasAlliance = grid.some((r, idx) => idx >= 5 && (
        (/Green Communities Alliance/.test(r[7].html)) ||
        (/Greens<\/a>.*with <a[^>]+>Community Strong<\/a>/.test(r[7].html)) ||
        (/Community Strong<\/a>.*with <a[^>]+>Greens<\/a>/.test(r[7].html))
      ));
      if (hasAlliance) hits++;
    }
    return hits;
  };
  assert.equal(countEmergent(1, 2, 150), 0, 'baseline Greens+CSA should not trigger emergent alliance');
  const midHits = countEmergent(6, 8, 800);
  const strongHits = countEmergent(15, 15, 500);
  assert.ok(midHits >= 1, `expected rare emergent alliance when Greens+CSA win 6+8 seats, got ${midHits}`);
  assert.ok(strongHits > (midHits * 500) / 800, `expected stronger 2028 Greens+CSA result (15+15 -> ${strongHits}) to trigger more often than 6+8 (${midHits})`);
});

test('PM list depth features: natRealign Liberal–One Nation pact, footnotes (.pmnotes), double dissolution, and era summary (.pmsum)', () => {
  const { ctx, render, DATA } = loadContext();
  let sawPact = false;
  let sawPactTag = false;
  let sawNotes = false;
  let sawDD = false;
  let sawSum = false;
  const keep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, s.g ?? 0, s.n, s.st]);
  for (let seed = 1; seed <= 150; seed++) {
    ctx.RUNNO = seed;
    const html = render({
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
      natRealign: true,
      onSeats: 16,
      sc: { a: 64, b: 10 },
      keep,
      lost: ['David Littleproud'],
      pt: 'Liberal–One Nation',
      dep: 'Pauline Hanson',
    });
    assertTableGeometry(html);
    if (/class="pmsum"/.test(html) && /class="pmsum-hd"/.test(html)) sawSum = true;
    if (/Liberal–One Nation pact/.test(html)) sawPactTag = true;
    if (/One Nation<\/a>/.test(html)) sawPact = true;
    if (/<ol class="pmnotes">/.test(html) && /<li id="pmnote-/.test(html)) sawNotes = true;
    if (/Double dissolution/.test(html) || /double dissolution/i.test(html)) sawDD = true;
  }
  assert.ok(sawSum, 'expected .pmsum era summary strip');
  assert.ok(sawPactTag, 'expected Liberal–One Nation pact tag in .pmsum when natRealign is active');
  assert.ok(sawPact, 'expected One Nation coalition partner in table when natRealign is active');
  assert.ok(sawNotes, 'expected .pmnotes footnotes to be generated across runs');
  assert.ok(sawDD, 'expected at least one double dissolution across 80 runs');
});

test('Wikipedia-style timeline bar, filter chips, historic milestones, by-election erosion, and C&S collapse / GG commission', () => {
  const { ctx, render, DATA } = loadContext();
  const keep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, s.g ?? 0, s.n, s.st]);
  let sawTl = false, sawFlt = false, sawBye = false, sawGG = false, sawMile = false;
  for (let seed = 1; seed <= 200; seed++) {
    ctx.RUNNO = seed;
    const isMinSeed = seed % 2 === 1;
    const isSlimSeed = !isMinSeed && seed % 4 === 0;
    const html = render({
      name: (isMinSeed || isSlimSeed) ? 'Jim Chalmers' : 'Anthony Albanese',
      real: true,
      g: 0,
      nat: false,
      seat: (isMinSeed || isSlimSeed) ? 'Rankin' : 'Grayndler',
      st: (isMinSeed || isSlimSeed) ? 'QLD' : 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: isMinSeed ? 68 : 76, b: 0 },
      keep,
      lost: [],
      pt: null,
      dep: (isMinSeed || isSlimSeed) ? 'Tanya Plibersek' : 'Richard Marles',
    });
    assertTableGeometry(html);
    if (/class="pmtl-bar"/.test(html) && /class="pmtl-seg/.test(html)) sawTl = true;
    if (/class="pmflt"/.test(html) && /data-pmflt="spill"/.test(html) && /<tr data-pmf="spill">[\s\S]*Malcolm Turnbull/.test(html)) sawFlt = true;
    if (/by-election defeat/.test(html)) sawBye = true;
    if (/Governor-General commissioned/.test(html)) sawGG = true;
    if (/First (Australian Greens|One Nation|Community Strong|independent) Prime Minister/.test(html)) sawMile = true;
  }
  assert.ok(sawTl, 'expected Wikipedia-style .pmtl-bar governing timeline');
  assert.ok(sawFlt, 'expected .pmflt highlight filter chips');
  assert.ok(sawBye, 'expected slim-majority by-election erosion across 120 runs');
  assert.ok(sawGG, 'expected Governor-General commission without election across 120 runs');
  assert.ok(sawMile, 'expected historic firsts milestone footnote across 120 runs');
});

test('Coalition Nationals Deputy PMs stay across Liberal PM spills and change independently across Coalition terms', () => {
  const { ctx, render, DATA } = loadContext();
  const keep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, s.g ?? 0, s.n, s.st]);
  let sawKeptAcrossLibSpill = false;
  let sawIndepNatChange = false;
  for (let seed = 1; seed <= 150; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Angus Taylor',
      real: true,
      g: 1,
      nat: false,
      seat: 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 66, b: 14 },
      keep,
      lost: [],
      pt: null,
      dep: 'David Littleproud',
    });
    const grid = assertTableGeometry(html);
    if (/National Party leadership change;/.test(html)) sawIndepNatChange = true;
    for (let r = 6; r < grid.length; r++) {
      if (grid[r][2] !== grid[r - 1][2] && />Liberal<\/a>/.test(grid[r][7].html.split('<br>')[0]) && />Liberal<\/a>/.test(grid[r - 1][7].html.split('<br>')[0])) {
        const isMidTermSpill = grid[r][8] === grid[r - 1][8];
        if (isMidTermSpill && />National<\/a>/.test(grid[r - 1][14].html)) {
          assert.equal(grid[r][12], grid[r - 1][12], `Nationals Deputy PM swapped alongside Liberal spill in seed=${seed} row=${r}`);
          sawKeptAcrossLibSpill = true;
        }
      }
    }
  }
  assert.ok(sawKeptAcrossLibSpill, 'expected sitting Nationals Deputy PM to stay in office across a Liberal PM spill');
  assert.ok(sawIndepNatChange, 'expected independent Nationals Deputy PM leadership changes across Coalition terms');
});

test('Nationals never take Coalition leadership unless the player won 2028 as Nationals, in which case they can win ongoing', () => {
  const { ctx, render, DATA } = loadContext();
  const keep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, s.g ?? 0, s.n, s.st]);
  const natNames = new Set(DATA.leaders.filter(l => l.party === 'Nationals').map(l => l.name)
    .concat(DATA.seats.filter(s => s.inc === 'LNP' && s.nr).map(s => s.mem)));
  // 1. Non-Nationals 2028 win -> Nationals must NEVER appear as PM
  for (let seed = 1; seed <= 100; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: seed % 2 === 0 ? 'Anthony Albanese' : 'Angus Taylor',
      real: true,
      g: seed % 2 === 0 ? 0 : 1,
      nat: false,
      seat: seed % 2 === 0 ? 'Grayndler' : 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 80, b: 0 },
      keep,
      lost: [],
      pt: null,
      dep: seed % 2 === 0 ? 'Richard Marles' : 'David Littleproud',
    });
    const grid = assertTableGeometry(html);
    for (let r = 6; r < grid.length; r++) {
      const pmName = grid[r][2].html.replace(/<[^>]+>/g, ' ').trim();
      const leadParty = grid[r][7].html.split('<br>')[0];
      if (!/One Nation<\/a>/.test(leadParty)) {
        for (const nn of natNames) {
          assert.ok(!pmName.startsWith(nn), `Nationals leader ${nn} unexpectedly became PM in seed=${seed}`);
        }
      }
      assert.doesNotMatch(leadParty, />National<\/a>/, `Nationals unexpectedly led government in seed=${seed}`);
    }
  }
  // 2. Player wins 2028 as Nationals -> Nationals can win ongoing elections
  let sawOngoingNatPM = false;
  for (let seed = 1; seed <= 60; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'David Littleproud',
      real: true,
      g: 1,
      nat: true,
      seat: 'Maranoa',
      st: 'QLD',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 18, b: 64 },
      keep,
      lost: [],
      pt: { g: 1, n: 64, co: true },
      dep: 'Angus Taylor',
    });
    const grid = assertTableGeometry(html);
    for (let r = 6; r < grid.length; r++) {
      if (/>203\d<\/a>/.test(grid[r][8].html) && /National<\/a>/.test(grid[r][7].html.split('<br>')[0])) {
        sawOngoingNatPM = true;
      }
    }
  }
  assert.ok(sawOngoingNatPM, 'expected Nationals PM to be able to win ongoing 2030s elections after 2028 player Nationals win');
});

test('Hostile-Senate double dissolutions, non-consecutive comeback PMs, and all-time records navbox (.pmrec)', () => {
  const { ctx, render, DATA } = loadContext();
  const store = {};
  ctx.localStorage = { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; } };
  const keep = DATA.seats.filter(s => s.mem && s.mem !== '—').slice(0, 12).map(s => [s.mem, s.g ?? 0, s.n, s.st]);
  let sawSenDD = false, sawComeback = false, sawRec = false, sawNoNumeral = false;
  for (let seed = 1; seed <= 320; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Angus Taylor',
      real: true,
      g: 1,
      nat: false,
      seat: 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      sc: { a: 66, b: 14 },
      keep,
      lost: [],
      pt: null,
      dep: 'David Littleproud',
    });
    const grid = assertTableGeometry(html);
    if (grid.some((r, idx) => idx >= 10 && />[A-Za-z'-]+<\/a>/.test(r[10].html))) sawNoNumeral = true;
    if (/Double dissolution election called to resolve Senate deadlock\./.test(html)) sawSenDD = true;
    if (/Returned for a non-consecutive term as Prime Minister\./.test(html)) sawComeback = true;
    if (/<details class="pmrec"><summary>Simulator records \(across \d+ runs?\)<\/summary>/.test(html)) sawRec = true;
    if (seed === 1) {
      const mOpp = html.match(/data-opp="([^"]+)"/g) || [];
      assert.ok(mOpp.length >= 2, 'expected opposition pills');
      for (const attr of mOpp) {
        const obj = JSON.parse(attr.slice(10, -1).replace(/&quot;/g, '"'));
        assert.ok(obj.why, 'expected opposition initial reason (why)');
        assert.ok(obj.out, 'expected opposition term outcome (out)');
        assert.ok(Array.isArray(obj.parl) && obj.parl.reduce((a, b) => a + b[1], 0) === 150, 'expected 150-seat House breakdown');
      }
    }
  }
  assert.ok(sawNoNumeral, 'expected single-cabinet PMs to omit Roman numeral');
  assert.ok(sawSenDD, 'expected hostile-Senate double dissolution across 320 majority runs');
  assert.ok(sawComeback, 'expected at least one non-consecutive comeback PM across 320 runs');
  assert.ok(sawRec, 'expected .pmrec records navbox when localStorage is present');
});

test('Labor staying in power throughout abolishes the monarchy and proclaims a republic in its final term', () => {
  let sawRep = false;
  let sawNonRep = false;
  for (let seed = 1; seed <= 80 && (!sawRep || !sawNonRep); seed++) {
    const { ctx, render } = loadContext();
    ctx.RUNNO = seed;
    const html = render({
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
      counts: [96, 40, 2, 1, 11],
      pt: null,
      dep: 'Richard Marles',
    });
    const grid = assertTableGeometry(html);
    const hasCoalOrThird = grid.some((r, idx) => idx >= 10 && /Liberal|Greens|One Nation|National/.test(r[6].html) && !/Anthony Albanese/.test(r[2].html));
    if (/Australian Republic \(203\d\)/.test(html)) {
      sawRep = true;
      assert.match(html, /<th[^>]*>Monarch<\/th>/);
      assert.match(html, /r\. 2022–203\d/);
      assert.doesNotMatch(html, /r\. 2022–present/);
      const lastCell = grid[grid.length - 1][15].rawHtml;
      assert.match(lastCell, /<div class="pmpres-hd">President<\/div>/);
      assert.match(lastCell, /t\. 203\d–present/);
      const imgM = lastCell.match(/assets\/img\/members\/([a-z0-9-]+\.jpg)/);
      assert.ok(imgM, 'expected President portrait path');
      assert.ok(fs.existsSync(require('path').join(__dirname, '../img/members', imgM[1])), `missing portrait file ${imgM[1]}`);
      assert.match(lastCell, /data-hos="([^"]+)"/);
      const hosObj = JSON.parse(lastCell.match(/data-hos="([^"]+)"/)[1].replace(/&quot;/g, '"'));
      assert.ok(hosObj.bio && hosObj.mod && Number(hosObj.pct) >= 50 && Number(hosObj.st) >= 4, 'expected valid .pmhos referendum metadata');
      assert.match(html, /Australian Republic proclaimed on .*? after a constitutional referendum carried with \d+\.\d+% nationally across [456] of 6 states; .*? took office as inaugural President/);
      assert.ok(!hasCoalOrThird, 'republic must only trigger when Labor never loses government');
    } else {
      sawNonRep = true;
      assert.match(html, /<th[^>]*>Monarch\(s\)<\/th>/);
      assert.match(html, /r\. 2022–present/);
    }
  }
  assert.ok(sawRep, 'expected at least one 10-year continuous Labor run to abolish monarchy and declare a republic');
  assert.ok(sawNonRep, 'expected runs where Labor loses power to retain the monarchy');

  const { ctx, render } = loadContext();
  ctx.RUNNO = 5;
  const coaHtml = render({
    name: 'Angus Taylor',
    real: true,
    g: 1,
    nat: false,
    seat: 'Hume',
    st: 'NSW',
    chamber: 'mp',
    date: new Date(2028, 4, 20),
    historicalYear: 0,
    split: false,
    counts: [52, 82, 2, 2, 12],
    pt: null,
    dep: 'David Littleproud',
  });
  assertTableGeometry(coaHtml);
  assert.doesNotMatch(coaHtml, /Australian Republic/);
  assert.match(coaHtml, /Monarch\(s\)/);
  assert.match(coaHtml, /r\. 2022–present/);
});

test('Interactive Ministry cabinets, C&S House tags, and constitutional footnotes', () => {
  const { ctx, render } = loadContext();
  let sawCab = false, sawCSParl = false, sawConstNote = false;
  for (let seed = 1; seed <= 200; seed++) {
    ctx.RUNNO = seed;
    const isMin = seed % 2 === 0;
    const html = render({
      name: isMin ? 'Anthony Albanese' : 'Angus Taylor',
      real: true,
      g: isMin ? 0 : 1,
      nat: false,
      seat: isMin ? 'Grayndler' : 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      counts: isMin ? [72, 58, 4, 2, 14] : [60, 74, 2, 2, 12],
      pt: isMin ? { g: 2, n: 4, co: false } : { g: 4, n: 4, co: false },
      dep: isMin ? 'Richard Marles' : 'David Littleproud',
    });
    assertTableGeometry(html);
    const mins = html.match(/data-min="([^"]+)"/g) || [];
    if (mins.length) {
      sawCab = true;
      for (const attr of mins) {
        const cab = JSON.parse(attr.slice(10, -1).replace(/&quot;/g, '"'));
        assert.ok(cab.mn && cab.pm && Array.isArray(cab.rows) && cab.rows.length >= 3, 'expected cabinet portfolios');
        assert.ok(cab.pmSt, `expected pmSt for ${cab.mn}`);
        if (cab.dp && cab.dp !== '—') assert.ok(cab.dpSt, `expected dpSt for ${cab.mn}`);
        if (cab.ico) assert.ok(fs.existsSync(path.join(__dirname, '..', '..', cab.ico)), `missing cabinet icon ${cab.ico}`);
        const rowNames = cab.rows.map(r => r[1]).filter(x => x && x !== '—');
        assert.ok(!rowNames.includes(cab.pm), `PM ${cab.pm} should not also hold a subordinate row in ${cab.mn}`);
        assert.equal(new Set(rowNames).size, rowNames.length, `duplicate minister in ${cab.mn}: ${rowNames.join(', ')}`);
      }
    }
    const opps = html.match(/data-opp="([^"]+)"/g) || [];
    for (const attr of opps) {
      const opp = JSON.parse(attr.slice(10, -1).replace(/&quot;/g, '"'));
      assert.equal(opp.dl, undefined, 'expected no Deputy Opposition Leader in opposition popup');
      if (Array.isArray(opp.parl) && opp.parl.some(p => p[3] === 1)) sawCSParl = true;
    }
    if (/High Court Section 44 ruling|Speaker exercised a casting vote|Republic referendum failed/.test(html)) sawConstNote = true;
  }
  assert.ok(sawCab, 'expected simulated .pmmin cabinet popovers');
  assert.ok(sawCSParl, 'expected c&s marker inside House parl breakdown on minority governments');
  assert.ok(sawConstNote, 'expected rare constitutional/parliamentary milestone footnotes across 200 runs');
});

test('Pre-2028 ministries, consecutive minister retention, rising/backbench weighting, and coalition partners', () => {
  const { ctx, render, P } = loadContext();
  const csaIdx = P.findIndex(g => g.ab === 'CSA');
  const FB = new Set([...ctx.CABINET, ...ctx.SHADOW].map(r => r[0]));
  const preList = ['Turnbull I', 'Turnbull II', 'Morrison I', 'Morrison II', 'Albanese I', 'Albanese II'];

  let retTotal = 0, retHits = 0, nonFbPicks = 0, totalFresh = 0, depHoldCount = 0, alb3MarlesDef = 0;
  for (let seed = 1; seed <= 80; seed++) {
    ctx.RUNNO = seed;
    const isLab = seed % 2 === 0;
    const lost = isLab ? ['Tim Wilson'] : ['Jim Chalmers'];
    const html = render({
      name: isLab ? 'Anthony Albanese' : 'Angus Taylor',
      real: true,
      g: isLab ? 0 : 1,
      nat: false,
      seat: isLab ? 'Grayndler' : 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      counts: isLab ? [86, 48, 3, 2, 11] : [54, 80, 3, 2, 11],
      pt: null,
      lost,
      dep: isLab ? 'Richard Marles' : 'David Littleproud',
    });
    const mins = (html.match(/data-min="([^"]+)"/g) || []).map(a => JSON.parse(a.slice(10, -1).replace(/&quot;/g, '"')));
    if (seed === 1) {
      for (const lbl of preList) assert.ok(mins.some(c => c.mn === lbl), `expected pre-2028 ministry popover for ${lbl}`);
      const m2 = mins.find(c => c.mn === 'Morrison II');
      assert.ok(m2.pt.includes('National') && m2.rows.some(r => r[3] === 'Nat'), 'expected Morrison II to include Nationals partner');
      for (const albLbl of ['Albanese I', 'Albanese II']) {
        const ac = mins.find(c => c.mn === albLbl);
        assert.ok(ac.rows.some(r => r[0] === 'Defence' && r[1] === 'Richard Marles'), `expected Richard Marles as Defence in ${albLbl}`);
      }
    }
    for (let i = 6; i < mins.length; i++) {
      const cur = mins[i], prev = mins[i - 1];
      const yrM = cur.rng.match(/\d{4}/);
      const yr0 = yrM ? +yrM[0] : 2031;
      const prevNames = new Set(prev.rows.map(r => r[1]));
      const sameSide = (/Labor/.test(prev.pt) && /Labor/.test(cur.pt)) || (/Liberal|National|Coalition|United Australia|Conservatives/.test(prev.pt) && /Liberal|National|Coalition|United Australia|Conservatives/.test(cur.pt));
      if (cur.dp && cur.dp !== '—' && cur.rows.some(r => r[1] === cur.dp)) depHoldCount++;
      if (cur.mn === 'Albanese III' && cur.dp === 'Richard Marles' && cur.rows.some(r => r[0] === 'Defence' && r[1] === 'Richard Marles')) alb3MarlesDef++;
      if (sameSide && prev.dp && prev.dp !== '—' && prev.dp !== cur.pm && prev.dp !== cur.dp) {
        assert.ok(!cur.rows.some(r => r[1] === prev.dp), `removed Deputy PM ${prev.dp} must not appear in ${cur.mn} cabinet`);
      }
      for (const [, nm] of cur.rows) {
        assert.ok(!['Josh Frydenberg', 'Malcolm Turnbull', 'Robbie Katter', 'Jordon Steele-John', 'Anthony Albanese'].includes(nm), `unexpected non-parliamentary/blocked cabinet minister ${nm} in ${cur.mn}`);
        if (yr0 === 2028) assert.ok(!lost.includes(nm), `2028 loser ${nm} must not appear in ${cur.mn}`);
        if (sameSide) {
          retTotal++;
          if (prevNames.has(nm)) retHits++;
        }
        if (!sameSide || !prevNames.has(nm)) {
          totalFresh++;
          if (!FB.has(nm)) nonFbPicks++;
        }
      }
      if (/Liberal \+ National/.test(cur.pt)) {
        assert.ok(cur.rows.some(r => r[3] === 'Nat') && cur.rows.some(r => r[3] === 'Lib'), `expected Lib + Nat badges in ${cur.mn}`);
      }
    }
  }
  assert.ok(alb3MarlesDef >= 30, `expected Albanese III to retain Marles in Defence frequently, got ${alb3MarlesDef}/40`);
  assert.ok(depHoldCount >= 40, `expected deputies to regularly hold a cabinet portfolio, got ${depHoldCount}`);
  assert.ok(retTotal > 100 && retHits / retTotal >= 0.75, `expected high retention (>=75%) across consecutive same-side ministries, got ${retHits}/${retTotal}`);
  assert.ok(totalFresh > 100 && nonFbPicks / totalFresh >= 0.75, `expected >=75% rising MPs/backbenchers among fresh cabinet picks, got ${nonFbPicks}/${totalFresh}`);

  // External coalition partners (Liberal + One Nation, Greens + CSA, historical 2025)
  ctx.RUNNO = 7;
  const onCoaHtml = render({
    name: 'Angus Taylor', real: true, g: 1, nat: false, seat: 'Hume', st: 'NSW', chamber: 'mp',
    date: new Date(2028, 4, 20), historicalYear: 0, split: true, natRealign: true,
    counts: [52, 68, 2, 16, 12], pt: { g: 3, n: 16, co: true }, dep: 'Pauline Hanson',
  });
  const onMin = onCoaHtml.match(/data-min="([^"]+)"/g).map(a => JSON.parse(a.slice(10, -1).replace(/&quot;/g, '"'))).find(c => /^Taylor/.test(c.mn));
  assert.ok(onMin && onMin.pt.includes('One Nation') && onMin.rows.some(r => r[3] === 'ON'), 'expected One Nation coalition partner in Taylor cabinet');

  const gcaHtml = render({
    name: 'Elizabeth Watson-Brown', real: true, g: 2, nat: false, seat: 'Ryan', st: 'QLD', chamber: 'mp',
    date: new Date(2028, 4, 20), historicalYear: 0, split: false, greensCSA: true,
    counts: [58, 52, 22, 2, 16], pt: { g: csaIdx, n: 12, co: true }, dep: 'Allegra Spender',
  });
  const gcaMin = gcaHtml.match(/data-min="([^"]+)"/g).map(a => JSON.parse(a.slice(10, -1).replace(/&quot;/g, '"'))).find(c => /Watson-Brown/.test(c.mn));
  assert.ok(gcaMin && gcaMin.pt.includes('Community Strong') && gcaMin.rows.some(r => r[3] === 'CSA'), 'expected CSA coalition partner in Greens+CSA cabinet');

  const hy25Html = render({
    name: 'Anthony Albanese', real: true, g: 0, nat: false, seat: 'Grayndler', st: 'NSW', chamber: 'mp',
    date: new Date(2025, 4, 3), historicalYear: 2025, split: false, counts: [94, 43, 1, 0, 12], pt: null, dep: 'Richard Marles',
  });
  const hy25Mins = (hy25Html.match(/data-min="([^"]+)"/g) || []).map(a => JSON.parse(a.slice(10, -1).replace(/&quot;/g, '"')).mn);
  for (const lbl of preList) assert.ok(hy25Mins.includes(lbl), `expected historical 2025 recreation to include ${lbl} cabinet popover`);
});

test('Rebranded party wins sync previous term opposition popup with winning leader and party switch', () => {
  const { ctx, render } = loadContext();
  const rebrands = ['Liberal National', 'United Australia', 'Conservatives', 'New Labor', 'Social Democratic', 'Progressive Labor', 'Australian Democrats'];
  let wonChecks = 0, rebrandWins = 0;
  for (let seed = 1; seed <= 200; seed++) {
    ctx.RUNNO = seed;
    const isLab = seed % 2 === 0;
    const html = render({
      name: isLab ? 'Anthony Albanese' : 'Angus Taylor',
      real: true,
      g: isLab ? 0 : 1,
      nat: false,
      seat: isLab ? 'Grayndler' : 'Hume',
      st: 'NSW',
      chamber: 'mp',
      date: new Date(2028, 4, 20),
      historicalYear: 0,
      split: false,
      counts: isLab ? [86, 48, 3, 2, 11] : [54, 80, 3, 2, 11],
      pt: null,
      dep: isLab ? 'Richard Marles' : 'David Littleproud',
    });
    const rows = [...html.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/g)].map(m => m[1]);
    const elRows = [];
    for (const r of rows) {
      const oM = r.match(/data-opp="([^"]+)"/), mM = r.match(/data-min="([^"]+)"/);
      if (oM || mM) elRows.push({ opp: oM ? JSON.parse(oM[1].replace(/&quot;/g, '"')) : null, min: mM ? JSON.parse(mM[1].replace(/&quot;/g, '"')) : null });
    }
    for (let i = 0; i < elRows.length; i++) {
      const opp = elRows[i].opp;
      if (!opp || !/^Won \d{4} election/.test(opp.out || '')) continue;
      let nextMin = null;
      for (let j = i + 1; j < elRows.length; j++) {
        if (elRows[j].opp && elRows[j].min) { nextMin = elRows[j].min; break; }
      }
      if (!nextMin) continue;
      wonChecks++;
      const finalOppLdr = (opp.chg && opp.chg.length) ? opp.chg[opp.chg.length - 1].l : opp.l;
      assert.equal(finalOppLdr, nextMin.pm, `seed=${seed} opp final leader ${finalOppLdr} !== winning PM ${nextMin.pm}`);
      const reb = rebrands.find(rb => nextMin.pt.includes(rb));
      if (reb) {
        rebrandWins++;
        assert.ok(opp.n.includes(reb), `seed=${seed} expected previous opp party "${opp.n}" to show "${reb}"`);
        const priorOrCurOpps = elRows.slice(0, i + 1).map(x => x.opp).filter(Boolean);
        assert.ok(priorOrCurOpps.some(o => /Switched from/.test(o.co || '') || (o.chg && o.chg.some(c => /Switched to|Liberal National|United Australia|Conservatives|New Labor|Social Democratic|Progressive Labor|Australian Democrats|National/.test(c.tag || '')))), `seed=${seed} expected switch note/tag in opposition history for ${reb}`);
      }
    }
  }
  assert.ok(wonChecks >= 200, `expected >=200 winning opposition transitions, got ${wonChecks}`);
  assert.ok(rebrandWins >= 10, `expected >=10 rebranded party wins across 200 seeds, got ${rebrandWins}`);
});



test('Crossbench leaders stay after House gains against the current Parliament', () => {
  const { render, P } = loadContext();
  const csa = P.findIndex(p => p.ab === 'CSA');
  const green = { g: 2, name: 'Elizabeth Watson-Brown', party: 'Greens', current: 1 };
  const teal = { g: csa, name: 'Zali Steggall', party: 'Community Strong', current: 2 };
  const on = { g: 3, name: 'Barnaby Joyce', party: 'One Nation', current: 2 };
  const projection = (grn, cs, extra = {}) => {
    const html = render({
      name: 'Anthony Albanese', real: true, g: 0, seat: 'Grayndler', st: 'NSW', chamber: 'mp',
      date: new Date(2028, 4, 20), sc: { a: 80, b: 0 }, dep: 'Richard Marles',
      opp28: { g: 1, name: 'Coalition', ldr: 'Angus Taylor', n: 50 },
      seats28: { 0: 80, 1: 50, 2: grn, 3: 3, 4: 17 - grn - cs, [csa]: cs },
      minorLeaders28: [green, teal, on], ...extra
    });
    const terms = [...html.matchAll(/data-opp="([^"]+)"/g)].map(m => JSON.parse(m[1].replace(/&quot;/g, '"')));
    const term = terms.find(t => t.rng?.startsWith('20 May 2028'));
    assert.ok(term);
    return (term.crossbench || []).map(r => [r.name, r.won]);
  };
  assert.deepEqual(projection(2, 3), [[green.name, 2], [teal.name, 3], [on.name, 3]]);
  assert.deepEqual(projection(3, 2), [[green.name, 3], [on.name, 3]]);
  assert.deepEqual(projection(1, 3, { minorLeaders28: [green, { ...teal, current: 4 }] }), []);
  assert.deepEqual(projection(2, 3, { lost: [green.name, teal.name] }), [[on.name, 3]]);
  assert.deepEqual(projection(2, 3, { pt: { g: 2, n: 2, co: true } }), [[teal.name, 3], [on.name, 3]]);
  assert.deepEqual(projection(2, 3, { pt: { g: 2, n: 2, co: false } }), [[green.name, 2], [teal.name, 3], [on.name, 3]]);
  assert.deepEqual(projection(2, 3, { opp28: { g: 2, n: 5, name: 'Green Communities', gca: true, ldr: teal.name } }), [[on.name, 3]]);
});

test('Retained crossbench leaders can lead the next elected government', () => {
  const { ctx, render, P } = loadContext({ fixedSalt: true });
  const csa = P.findIndex(p => p.ab === 'CSA');
  // This timeline brings the Green Communities Alliance to office in 2031.
  ctx.RUNNO = 104;
  const grnLeader = 'Elizabeth Watson-Brown', csaLeader = 'Zali Steggall';
  const html = render({
    name: 'Anthony Albanese', real: true, g: 0, seat: 'Grayndler', st: 'NSW', chamber: 'mp',
    date: new Date('2028-05-20T00:00:00Z'), sc: { a: 80, b: 0 }, dep: 'Richard Marles',
    opp28: { g: 1, name: 'Coalition', ldr: 'Angus Taylor', n: 50 },
    seats28: { 0: 80, 1: 50, 2: 2, 3: 3, 4: 12, [csa]: 3 },
    greensCSA: true, grnLeader, csaLeader,
    minorLeaders28: [
      { g: 2, name: grnLeader, party: 'Greens', current: 1 },
      { g: csa, name: csaLeader, party: 'Community Strong', current: 2 }
    ]
  });
  const cabinets = [...html.matchAll(/data-min="([^"]+)"/g)].map(m => JSON.parse(m[1].replace(/&quot;/g, '"')));
  const next = cabinets.find(c => c.rng.startsWith('2031 '));
  assert.equal(next.pm, grnLeader);
  assert.equal(next.dp, csaLeader);
});

function challengerProjection(render, g, settings = {}) {
  const grnLeader = 'Elizabeth Watson-Brown', csaLeader = 'Zali Steggall';
  const [name, ldr] = {
    2: ['Greens', grnLeader], 3: ['One Nation', 'Barnaby Joyce'], 10: ['Community Strong', csaLeader]
  }[g];
  const html = render({
    name: 'Anthony Albanese', real: true, g: 0, seat: 'Grayndler', st: 'NSW', chamber: 'mp',
    date: new Date('2028-05-20T00:00:00Z'), sc: { a: 80, b: 0 }, dep: 'Richard Marles',
    opp28: { g, name, ldr, n: 45 },
    seats28: { 0: 80, 1: 15, 2: 2, 3: 2, 4: 6, 10: 2, [g]: 45 },
    grnLeader, csaLeader, csaG: 10, grnSeats: g === 2 ? 45 : 2,
    csaSeats: g === 10 ? 45 : 2, onSeats: g === 3 ? 45 : 2, ...settings
  });
  const read = pattern => [...html.matchAll(pattern)].map(m => JSON.parse(m[1].replace(/&quot;/g, '"')));
  const all = read(/data-opp="([^"]+)"/g);
  const first = all.findIndex(t => t.rng?.startsWith('20 May 2028'));
  assert.ok(first > 0);
  return { html, terms: all.slice(first), cabinets: read(/data-min="([^"]+)"/g) };
}

test('Large third-party oppositions can grow, decline and govern across consecutive 150-seat elections', () => {
  const { ctx, render } = loadContext({ fixedSalt: true });
  for (const g of [2, 3, 10]) {
    const outcomes = new Set();
    for (let seed = 1; seed <= 40; seed++) {
      ctx.RUNNO = seed;
      const { terms } = challengerProjection(render, g);
      const moves = terms.slice(1).flatMap(t => t.moves || []);
      assert.equal(moves[0].from, 45);
      assert.ok(moves[0].to >= 23 && moves[0].to <= 67, JSON.stringify(moves[0]));
      outcomes.add(Math.sign(moves[0].to - 45));
      for (const t of terms) assert.equal(t.parl.reduce((n, row) => n + row[1], 0), 150);
      for (const m of moves) outcomes.add(m.role);
    }
    assert.ok(outcomes.has(1) && outcomes.has(-1) && outcomes.has('Official opposition'));
    assert.ok(outcomes.has('Out of the House'));
    if (g === 10) {
      assert.ok(outcomes.has('Majority government'));
      assert.ok(outcomes.has('Coalition with the Nationals'));
    }
  }
});

test('Sandbox names persist through elections, lock Coalition splits and preserve earlier ministries', () => {
  const { ctx, render } = loadContext({ fixedSalt: true });
  const { coalition, labor, csa } = ctx.PM_PARTIES;
  ctx.RUNNO = 5; // Without the lock CSA takes office with the Nationals.
  const pact = challengerProjection(render, 10, { cname: 4 });
  assert.match(pact.html, /New Centre–Nationals coalition/);
  assert.ok(pact.cabinets.some(c => c.pt === 'New Centre + National'));
  for (let i = 0; i < coalition.length; i++) {
    const [coalName, coalitionLabel] = coalition[i], [laborName, laborLabel] = labor[i];
    const csaLabel = csa[i + 1][1];
    const { terms, cabinets } = challengerProjection(render, 10, {
      coalName, laborName, cname: i + 1, split: true, natRealign: true
    });
    assert.equal(cabinets.find(c => c.rng.startsWith('13 May 2025')).pt, 'Labor');
    assert.equal(cabinets.find(c => c.rng.startsWith('20 May 2028')).pt, laborLabel);
    assert.equal(terms[0].n, csaLabel);
    for (const t of terms) {
      const names = t.parl.map(row => row[4] || row[0]);
      assert.ok(!names.includes('Nat') && !names.includes('Lib'));
      for (const label of [coalitionLabel, laborLabel, csaLabel]) assert.ok(names.includes(label), label);
    }
  }
});

test('seat changes compare election results for the party and exclude confidence-and-supply seats', () => {
  const { ctx, render } = loadContext({ fixedSalt: true });
  for (let seed = 1; seed <= 30; seed++) {
    ctx.RUNNO = seed;
    const html = render({
      name: 'Anthony Albanese', real: true, g: 0, seat: 'Grayndler', st: 'NSW', chamber: 'mp',
      date: new Date('2028-04-29T00:00:00Z'), sc: { a: 73, b: 0 }, dep: 'Richard Marles',
      pt: { g: 4, n: 3, co: false },
      opp28: { g: 1, name: 'Coalition', ldr: 'Angus Taylor', n: 44 },
      seats28: { 0: 73, 1: 44, 2: 2, 3: 21, 4: 10 },
    });
    const grid = assertTableGeometry(html);
    const seatBar = parliament => {
      const row = grid.find(cells => cells.some(cell =>
        cell.html.includes(parliament + '_Parliament_of_Australia') && !cell.html.includes('pmbar')));
      return row?.find(cell => cell.rawHtml.includes('class="pmbar"'))?.rawHtml;
    };
    const before = seatBar('49th');
    assert.match(before, /ALP .*▼ 21/);
    assert.doesNotMatch(before, /Oth .*▼/);
    const next = seatBar('50th');
    const labor = next?.match(/<text [^>]*fill="#fff">(\d+)<\/text>/g);
    if (next?.includes('fill="#E03A40"') && labor?.length === 1 && next.includes('<i>Majority</i>')) {
      const nextSeats = Number(labor[0].match(/>(\d+)</)[1]);
      assert.match(next, new RegExp('▲ ' + (nextSeats - 73) + '<'));
      return;
    }
  }
  assert.fail('Expected a following Labor majority in the fixed timelines');
});
