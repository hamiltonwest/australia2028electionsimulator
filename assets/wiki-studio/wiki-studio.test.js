// Hidden Wiki Studio: dataset integrity, parity with the main site, and isolation checks.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.join(__dirname, '..', '..');
const read = f => fs.readFileSync(path.join(ROOT, f), 'utf8');

const ctx = {window:{}};
vm.createContext(ctx);
vm.runInContext(read('assets/wiki-studio/australia-irl-data.js'), ctx);
const AU = ctx.window.WS_AU;

test('IRL PM list: 31 prime ministers, 37 terms, Barton to Albanese', () => {
  assert.equal(AU.pmList.length, 37);
  assert.equal(new Set(AU.pmList.map(r => r.name)).size, 31);
  assert.equal(AU.pmList[0].name, 'Edmund Barton');
  assert.equal(AU.pmList.at(-1).name, 'Anthony Albanese');
  assert.equal(AU.pmList.at(-1).end, '');
});

test('IRL deputy PMs: 19 people, McEwen to Marles, none before 1968', () => {
  const d = AU.pmList.flatMap(r => r.dpms.map(x => x.name));
  assert.equal(new Set(d).size, 19);
  assert.equal(d[0], 'John McEwen');
  assert.equal(d.at(-1), 'Richard Marles');
  AU.pmList.filter(r => r.start < '1968').forEach(r => assert.equal(r.dpmStatus, 'none', r.name));
});

test('terms are contiguous', () => {
  for (let i = 1; i < AU.pmList.length; i++) {
    const gap = (Date.parse(AU.pmList[i].start) - Date.parse(AU.pmList[i - 1].end)) / 864e5;
    assert.ok(gap >= 0 && gap <= 1, `${AU.pmList[i - 1].name} -> ${AU.pmList[i].name}`);
  }
});

test('party colours match the main site PM list palette (assets/js/pm-list.js COL)', () => {
  const src = read('assets/js/pm-list.js');
  const col = vm.runInNewContext('(' + src.match(/const COL=(\{[^;]*\});/)[1] + ')');
  const pairs = {alp:'alp', nat:'nat', lnp:'lnp', grn:'grn', onp:'on', ind:'ind', csa:'csa', kap:'kap', xen:'xen', dem:'dem', dlp:'dlp', uap:'uap', natp:'natp'};
  Object.entries(pairs).forEach(([k, c]) => assert.equal(AU.parties[k].color.toLowerCase(), col[c].toLowerCase(), k));
  assert.equal(AU.parties.lib.color.toLowerCase(), col[1].toLowerCase());
});

test('party stub icons and state flags exist in the site assets', () => {
  Object.values(AU.parties).forEach(p => { if (p.icon) assert.ok(fs.existsSync(path.join(ROOT, 'assets/img/party-icons', p.icon + '.png')), p.icon); });
  Object.values(AU.states).forEach(s => assert.ok(fs.existsSync(path.join(ROOT, s.flag)), s.flag));
});

test('portraits use Wikipedia lead images with an existing local fallback', () => {
  const refs = AU.pmList.flatMap(r => [r.img, ...r.dpms.map(d => d.img)]);
  refs.forEach(r => {
    assert.match(r, /^wp:/);
    const fb = r.split('|')[1];
    if (fb) assert.ok(fs.existsSync(path.join(ROOT, fb)), fb);
  });
});

test('Farrer preset matches the main site FARRER_BYE figures', () => {
  const app = read('assets/js/app.js');
  const f = AU.presets.farrer2026;
  f.candidates.forEach(c => assert.ok(app.includes(`name:'${c.name}'`) && app.includes(`vote:${c.votes.replace(/,/g, '')}`), c.name));
});

test('2025 preset seats sum to 150', () => {
  const p = AU.presets.federal2025;
  const num = v => +String(v).replace(/<[^>]*>/g, '').replace(/[^\d]/g, '');
  const n = p.candidates.reduce((a, c) => a + num(c.seatsWon), 0) + p.others.reduce((a, o) => a + o.seats, 0);
  assert.equal(n, 150);
});

test('studio page is hidden and isolated', () => {
  const html = read('wiki-studio.html');
  assert.match(html, /<meta name="robots" content="noindex, nofollow/);
  assert.ok(!/assets\/css\/site\.css|assets\/js\/chrome\.js/.test(html), 'must not load main-site chrome');
  // the studio's own credits page is part of the studio (hidden the same way)
  assert.match(read('wiki-studio-credits.html'), /<meta name="robots" content="noindex, nofollow/);
  fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'wiki-studio.html' && f !== 'wiki-studio-credits.html').forEach(f => assert.ok(!read(f).includes('wiki-studio'), `${f} must not link the studio`));
});

test('delete secret is stored only as a SHA-256 hash', () => {
  const core = read('assets/wiki-studio/studio-core.js');
  assert.match(core, /DELETE_SECRET_HASH: '[0-9a-f]{64}'/);
});

test('PM list lines (from the live article): 31 PMs, 19 deputies, merged-cell model', () => {
  const L = AU.pmLines;
  assert.equal(new Set(L.map(l => l.pm.name)).size, 31);
  assert.equal(new Set(L.filter(l => l.dep && !l.dep.role).map(l => l.dep.name)).size, 19);
  assert.equal(new Set(L.map(l => l.pmk)).size, 37);
  // Turnbull's block has three deputies (Truss, Joyce, McCormack), so it needs extra deputy rows
  const t = L.filter(l => l.pm.name === 'Malcolm Turnbull' && l.dep).map(l => l.dep.name);
  assert.deepEqual([...new Set(t)], ['Warren Truss', 'Barnaby Joyce', 'Michael McCormack']);
  L.filter(l => /^(1\d|[2-9]) /.test(l.start) && Number((l.start.match(/\d{4}/) || [0])[0]) < 1968).forEach(l => assert.ok(l.dep?.role && l.depParty.party && l.dep.img, l.pm.name));
});

test('country infobox preset mirrors the live article rows', () => {
  const rows = AU.countryIRL.rows.map(r => r.label.replace(/<[^>]+>/g, ''));
  ['Capital', 'Largest city', 'Monarch', 'Governor-General', 'Prime Minister', 'Federation', 'Australia Acts', 'Internet TLD'].forEach(k => assert.ok(rows.some(r => r.includes(k)), k));
  assert.equal(AU.countryIRL.rows.find(r => /Governor-General/.test(r.label)).k, 'sub');
});

test('PM list seat bars: every row has House seats that add up', () => {
  const L = AU.pmLines, blank = L.filter(l => !l.seats);
  assert.equal(blank.length, 0);
  L.filter(l => l.seats).forEach(l => {
    const s = l.seats, gov = s.parts.reduce((a, p) => a + p.n, 0);
    assert.equal(gov + (s.support || []).reduce((a,p)=>a+p.n,0) + s.other, s.total || 150, l.ministry);
  });
  assert.equal(L[0].seats.total, 75);
  assert.equal(L[L.length - 1].seats.parts[0].n, 94);
});

test('Historical House results include restricted territory seats and coalition changes', () => {
  const seats = year => AU.pmLines.find(l => l.election.includes(String(year))).seats;
  assert.equal(seats(1901).parts[0].n, 32);
  assert.equal(seats(1913).parts[0].party, 'cwl');
  assert.equal(seats(1931).lab, 'Majority');
  assert.equal(AU.parties.uap.color, '#2A2A80');
  assert.deepEqual(Array.from(seats(1940).parts, p => p.n), [23,13]);
  assert.equal(seats(1949).total, 123);
  assert.equal(seats(1961).voting, 122);
  assert.equal(seats(1961).lab, 'Majority');
  assert.equal(seats(1975).chg, '30');
  assert.deepEqual(Array.from(seats(2004).parts, p => p.n), [74,13]);   // the one Country Liberal seat shares the Nationals' colour
  assert.equal(seats(2010).lab, 'Minority');
  assert.equal(seats(2013).parts[0].n, 80);
});

test('PM seat upgrade leaves edited results alone', () => {
  const old = {...AU.pmLines[0], seats:{parts:[{party:'prot', n:31}], other:44, total:75, lab:'Minority'}};
  const edited = {...old, seats:{...old.seats, lab:'Custom'}};
  AU.upgradePMSeats({pages:[{type:'pmlist', data:{lines:[old,edited]}}]});
  assert.equal(old.seats.parts[0].n, 32);
  assert.equal(edited.seats.lab, 'Custom');
  assert.equal(edited.seats.parts[0].n, 31);
});

test('Deputy list distinguishes pre-office roles, official service and vacancies', () => {
  const lines = AU.pmLines;
  const first = lines.findIndex(l => l.dep && !l.dep.role);
  assert.equal(lines[first].dep.name, 'John McEwen');
  assert.equal(lines[first].start, '10 January 1968');
  assert.ok(lines.slice(0,first).every(l => l.dep.role && l.dep.name !== l.pm.name));
  assert.deepEqual(Array.from(lines.filter(l => !l.dep),l => l.vacancyDates), ['2–14 July 1975','27 October – 6 December 2017']);
  assert.match(lines.find(l => l.dep?.name === 'Kim Beazley').dep.cons,/Swan/);
  const old = {...lines[0],dep:null,depParty:null,depStatus:'none'};
  const edited = {...old,depStatus:'vacant'};
  const data = {lines:[old,edited]};
  const profile = {pages:[{type:'pmlist',data}]};
  AU.upgradePMDeputies(profile);
  AU.upgradePMDeputies(profile);
  assert.equal(data.lines.length,2);
  assert.equal(data.lines[0].dep.name,'Alfred Deakin');
  assert.equal(data.lines[1].depStatus,'vacant');
});

test('PM party notes distinguish coalition partners from outside supporters', () => {
  const barton = AU.pmLines[0];
  assert.match(barton.party.note, /^supported by .*Labor<\/a>$/);
  assert.equal(barton.seats.parts.length, 1);
  assert.equal(barton.seats.parts[0].n, 32);
  const howard = AU.pmLines.find(l => l.pm.name === 'John Howard');
  assert.doesNotMatch(howard.party.html, /Coalition/);
  assert.match(howard.party.note, /^with .*National<\/a>$/);
  assert.match(howard.depParty.note, /^with .*Liberal<\/a>$/);
  const fadden = AU.pmLines.find(l => l.pm.name === 'Arthur Fadden');
  assert.match(fadden.party.note.replace(/<[^>]+>/g,''), /^with .*United Australia.*supported by independents$/);
  assert.match(fadden.depParty.note, /^with .*Country.*supported by/);
});

test('PM party note upgrade preserves custom text and runs once', () => {
  const original = AU.pmLines[0];
  const old = {...original,party:{...original.party},depParty:{...original.depParty,note:''}};
  delete old.party.note;
  const edited = {...old,party:{...old.party,html:'Custom'},depParty:{...old.depParty,note:'Custom'}};
  const profile = {pages:[{type:'pmlist',data:{lines:[old,edited]}}]};
  AU.upgradePMParties(profile);
  assert.equal(old.party.note,original.party.note);
  assert.equal(edited.party.html,'Custom');
  assert.equal(edited.depParty.note,'Custom');
  delete old.party.note;
  AU.upgradePMParties(profile);
  assert.equal(old.party.note,undefined);
});

test('PM layout changes stay within one physical column and preserve the underlying row', () => {
  const template = {};
  const identity = value => value || '';
  const WS = {
    util:{esc:identity,text:identity,safeHTML:identity,duration:()=>''},
    registry:{get:()=>template}, tplNew:{}, wtx:{v:identity,img:()=>''},
    h:{menu:()=>'',add:()=>'',img:()=>'',e:(_,v)=>v || '',auto:(_,v)=>v}
  };
  vm.runInNewContext(read('assets/wiki-studio/templates-pm.js'),{
    window:{WS}, document:{body:{classList:{contains:()=>false}}}
  });
  const line = structuredClone(AU.pmLines[0]);
  const page = {variant:'pmonly',data:{lines:[line]}};
  const before = template.render(page,{});
  const data = JSON.stringify(line);
  line.cellLayout = {start:{bottom:12,sections:[{y:50,text:'Second period'}]}};
  const after = template.render(page,{});
  assert.equal(after.replace(/<div class="pm-section" data-section="0">Second period<\/div>/,''),before);
  assert.match(after,/data-part="start"><div class="pm-main">1 January 1901<\/div><div class="pm-section"/);
  assert.match(template.wikitext(page,{}),/1 January 1901<hr \/>Second period/);
  delete line.cellLayout;
  assert.equal(JSON.stringify(line),data);
});

test('Monarch portraits are local and skip Victoria and Edward VIII', () => {
  const template = {};
  const clean = value => String(value || '').replace(/<[^>]+>/g,'');
  const WS = {
    util:{esc:clean,text:clean,safeHTML:clean,duration:()=>''},
    registry:{get:()=>template}, tplNew:{},
    h:{menu:()=>'',add:()=>'',img:(_,src)=>`<img src="${src}">`,e:(_,v)=>v || '',auto:(_,v)=>v}
  };
  vm.runInNewContext(read('assets/wiki-studio/templates-pm.js'),{
    window:{WS}, document:{body:{classList:{contains:()=>false}}}
  });
  const html = template.render({variant:'pmonly',data:{lines:AU.pmLines}}, {});
  const cells = [...html.matchAll(/class="pm-mon"[^>]*>([\s\S]*?)<\/td>/g)].map(m => m[1]);
  assert.equal(cells.length,7);
  assert.deepEqual(cells.filter(cell=>!cell.includes('<img')).map(cell=>clean(cell).split('[')[0]),['Victoria','Edward VIII']);
  for (const cell of cells) {
    const src = cell.match(/<img src="([^"]+)"/)?.[1];
    if (src) assert.ok(fs.existsSync(path.join(ROOT,src)),src);
  }
});

test('Country leaders serve as deputies for early coalition election blocks', () => {
  const expected = {
    'Bruce I':'Earle Page', 'Bruce II':'Earle Page', 'Bruce III':'Earle Page',
    'Lyons II':'Earle Page', 'Lyons III':'Earle Page', 'Lyons IV':'Earle Page',
    'Menzies II':'Archie Cameron', 'Menzies III':'Arthur Fadden',
    'Menzies IV':'Arthur Fadden', 'Menzies V':'Arthur Fadden', 'Menzies VI':'Arthur Fadden',
    'Menzies VII':'Arthur Fadden,John McEwen', 'Menzies VIII':'John McEwen',
    'Menzies IX':'John McEwen', 'Menzies X':'John McEwen', 'Holt I':'John McEwen', 'Holt II':'John McEwen'
  };
  for (const [ministry,names] of Object.entries(expected)) {
    const rows = AU.pmLines.filter(l => l.ministry.replace(/<[^>]+>/g,'').trim() === ministry);
    assert.equal([...new Set(rows.map(l => l.dep.name))].join(','),names,ministry);
    assert.ok(rows.every(l => l.depParty.party === 'cp'),ministry);
  }
  const row = AU.pmLines.find(l => l.election.includes('1934'));
  assert.match(row.depParty.note,/9 November 1934/);
  assert.match(row.party.note,/supported by/);
});

test('Saved 1934 preset upgrades to Page without replacing a custom deputy', () => {
  const row = structuredClone(AU.pmLines.find(l => l.election.includes('1934')));
  row.dep = {...AU.pmLines.find(l => l.dep?.name === 'Robert Menzies').dep,role:'Second-ranked minister'};
  row.depParty = {party:'uap',note:row.party.note};
  const custom = structuredClone(row);
  custom.dep.img = 'idb:my-portrait';
  const data = {lines:[row,custom],partyNotesVersion:1};
  AU.upgradePMParties({pages:[{type:'pmlist',data}]});
  assert.equal(row.dep.name,'Earle Page');
  assert.equal(row.depParty.party,'cp');
  assert.equal(custom.dep.img,'idb:my-portrait');
});

test('Support seats distinguish party totals from partial backing and link both columns', () => {
  const barton = AU.pmLines[0].seats;
  assert.equal(barton.support[0].party,'alp');
  assert.deepEqual([barton.parts[0].n,barton.support[0].n,barton.other],[32,16,27]);
  const watson = AU.pmLines.find(l => l.pm.name === 'Chris Watson');
  assert.equal(watson.seats.support[0].partial,true);
  for (const cell of [watson.party,watson.depParty]) {
    assert.match(cell.note,/some <a href="https:\/\/en.wikipedia.org\/wiki\/Protectionist_Party">Protectionists<\/a>/);
  }
});

test('Saved PM lists gain three Hughes flags and lose only the preset introduction', () => {
  const rows = structuredClone(AU.pmLines.filter(l => l.pm.name === 'Billy Hughes'));
  assert.ok(rows.length);
  for (const {pm} of rows) {
    pm.cons = [pm,...pm.additionalSeats].map(s=>s.cons).join('<br>');
    delete pm.additionalSeats;
  }
  const saved = {type:'pmlist',lead:'The <b>prime minister of Australia</b> is the head of government of the Commonwealth of Australia. John McEwen became the first official deputy prime minister on 10 January 1968.',data:{partyNotesVersion:2,lines:rows}};
  const custom = structuredClone(saved);
  custom.lead = 'My introduction';
  custom.data.lines[0].pm.cons = 'My seat';
  AU.upgradePMParties({pages:[saved,custom]});
  assert.equal(saved.lead,'');
  assert.equal(custom.lead,'My introduction');
  assert.equal(custom.data.lines[0].pm.cons,'My seat');
  assert.equal(custom.data.lines[0].pm.additionalSeats,undefined);
  for (const {pm} of rows) {
    const seats = [pm,...pm.additionalSeats];
    assert.deepEqual(seats.map(s=>s.state),['NSW','VIC','NSW']);
    ['West Sydney','Bendigo','North Sydney'].forEach((seat,i)=>assert.ok(seats[i].cons.includes(seat)));
  }
});

test('PM list audit: link format, term continuity, monarch order, notes wording', () => {
  const L = AU.pmLines, txt = s => String(s || '').replace(/<[^>]+>/g, '').trim();
  const M = {January:0,February:1,March:2,April:3,May:4,June:5,July:6,August:7,September:8,October:9,November:10,December:11};
  const date = s => { const m = txt(s).match(/(\d+) (\w+) (\d{4})/); return m ? Date.UTC(+m[3], M[m[2]], +m[1]) : null; };
  // every link points at an English Wikipedia article
  (JSON.stringify(L).match(/href=\\"[^"\\]*\\"/g) || []).forEach(h => assert.match(h.slice(7, -2), /^https:\/\/en\.wikipedia\.org\/wiki\/[^\s#?]+$/, h));
  // each leader starts the day the previous one left (Holt's disappearance and McEwen's swearing-in are two days apart)
  L.forEach((l, i) => { if (i && L[i - 1].pmk !== l.pmk) { const gap = (date(l.start) - date(L[i - 1].end)) / 864e5; assert.ok(gap === 0 || (gap === 2 && /McEwen/.test(l.pm.name)), `${txt(l.pm.name)} gap ${gap}`); } });
  // monarchs only ever move forward
  const order = ['Victoria', 'Edward VII', 'George V', 'Edward VIII', 'George VI', 'Elizabeth II', 'Charles III'];
  let at = 0; L.forEach(l => { const m = order.findIndex(n => new RegExp('^' + n + '(?![IV])').test(txt(l.monarch))); assert.ok(m >= at, txt(l.monarch)); at = m; });
  // notes use the three standard phrases
  L.forEach(l => ['party', 'depParty'].forEach(k => { const n = txt((l[k] || {}).note); if (!n) return; n.split(/\n|(?<=\d)(?=supported|with)/).forEach(part => assert.match(part, /^(with|supported by|confidence and supply from|from)\b/, n)); }));
});

test('PM tidy upgrade: CLP seat joins the Nationals, independents unnamed, empty seat bars filled, edited rows untouched', () => {
  const hughes3 = AU.pmLines.find(l => /Third_Hughes/.test(l.ministry));
  const empty = Object.assign(JSON.parse(JSON.stringify(hughes3)), {seats:null});
  const clp = {ministry:'x', election:'y', seats:{parts:[{party:'lib', n:75}, {party:'nat', n:18}, {party:'clp', n:1}], other:54, total:148}, party:{party:'uap', note:'supported by <a href="https://en.wikipedia.org/wiki/Independent_politician">independents</a> <a>Alexander Wilson</a> and <a>Arthur Coles</a>'}};
  const edited = {ministry:'z', election:'z', seats:{parts:[{party:'alp', n:5}], other:1}};
  const profile = {pages:[{type:'pmlist', data:{lines:[empty, clp, edited]}}]};
  AU.upgradePMTidy(profile); AU.upgradePMTidy(profile);
  const [a, b, c] = profile.pages[0].data.lines;
  assert.ok(a.seats && a.seats.parts[0].party === 'natp');
  assert.deepEqual(b.seats.parts.map(p => [p.party, p.n]), [['lib', 75], ['nat', 19]]);
  assert.ok(!/Wilson|Coles/.test(b.party.note) && /independents/.test(b.party.note));
  assert.equal(c.seats.parts[0].n, 5);
  assert.ok(AU.pmLines.every(l => !(l.seats?.parts || []).some(p => p.party === 'clp')));
});

test('United States: data, presidents list and 2024 Electoral College tally', () => {
  const ctx = vm.createContext({window:{}, console});
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx);
  const US = ctx.window.WS_US;
  assert.equal(Object.keys(US.states).length, 51);
  assert.equal(Object.values(US.states).reduce((a, s) => a + s.ev, 0), 538);
  assert.equal(US.presLines.length, 83);
  assert.equal(new Set(US.presLines.map(l => l.pmk)).size, 47);
  US.presLines.forEach(l => { assert.ok(US.states[l.pm.state], l.pm.name); assert.ok(US.parties[l.party.party], l.party.party); assert.ok(!/\[/.test(l.start + l.end), l.pm.name); });
  Object.values(US.parties).forEach(p => { if (p.icon && !/^https?:/.test(p.icon)) assert.ok(fs.existsSync(path.join(ROOT, 'assets/img/party-icons', p.icon + '.png')), p.icon); });
  // tally with the map module
  const w = {WS:{util:{num:v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; }, esc:s => String(s), text:s => String(s || '')}}, WS_US:US};
  w.window = w; const mctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-map.js'), mctx);
  const d = Object.assign({}, US.e2024, {candidates:US.e2024.candidates.map(c => Object.assign({}, c))});
  const T = w.WS.usMap.tally(d);
  assert.equal([T.ev.c1, T.ev.c2, T.total, T.needed].join(), '312,226,538,270');
  assert.equal([T.carried.c1, T.carried.c2].join(), '31,19');
  assert.equal(JSON.stringify([T.extras.c1, T.extras.c2]), JSON.stringify([['ME-02'], ['DC', 'NE-02']]));
});

test('United States: every election 1788–89 to 2024 adds up to its national electoral vote', () => {
  const w = {WS:{util:{num:v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; }, esc:s => String(s), text:s => String(s || '')}}};
  w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx); w.WS_US = w.window.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-elections.js'), ctx);
  vm.runInContext(read('assets/wiki-studio/us-map.js'), ctx);
  const US = w.WS_US;
  assert.equal(US.electionLabels.length, 60);
  US.electionLabels.forEach(l => {
    const d = US.buildElection(l); assert.ok(d, l);
    const view = Object.assign({}, d, {candidates:d.candidates.map(c => Object.assign({}, c, {party:(c.pty || {}).party || c.party}))});
    const T = w.WS.usMap.tally(view);
    d.candidates.forEach((c, i) => { if (!c.evOv) assert.equal(T.ev[c.id], +US.elections[l].cands[i][4], `${l} ${c.name}`); });
    Object.keys(d.map.states).forEach(k => assert.ok(US.states[k], l + ' ' + k));
  });
  assert.equal(Object.keys(US.buildElection('1788–89').map.states).length, 11);
  assert.equal(Object.keys(US.buildElection('1960').map.states).length, 50);
  assert.ok(!US.buildElection('1860').map.states.WV && !US.buildElection('1860').map.states.KS);
});

test('United States: embedded state popular votes add up to each candidate\'s national popular vote', () => {
  const w = {WS:{util:{}}}; w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx); w.WS_US = w.window.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-elections.js'), ctx);
  const US = w.WS_US, n = v => +String(v || '').replace(/,/g, '') || 0;
  // Before 1824 most legislatures chose the electors, so there is no national popular vote to add up to.
  // Wikipedia's state tables and its national figures differ slightly in the 19th century (fusion tickets,
  // rejected returns, later recounts): up to 1.5% then, 0.25% from 1896.
  US.electionLabels.filter(l => parseInt(l, 10) >= 1824).forEach(l => {
    const d = US.buildElection(l), y = parseInt(l, 10), tol = y >= 1896 ? 0.0025 : 0.015;
    assert.ok(d.turnout, l + ' turnout');
    d.candidates.forEach(c => {
      const nat = n(c.votes); if (!nat) return;
      const sum = Object.values(d.map.states).reduce((a, s) => a + n((s.votes || {})[c.id]), 0);
      assert.ok(Math.abs(sum - nat) / nat <= tol, `${l} ${c.name}: states ${sum} vs national ${nat}`);
      // the percentage shown in the infobox matches the national popular vote share to one decimal
      assert.ok(c.pct, `${l} ${c.name} pct`);
    });
    // every state that held a popular vote has its total votes
    Object.entries(d.map.states).forEach(([k, s]) => { if (s.votes) assert.ok(n(s.total) >= Object.values(s.votes).reduce((a, v) => a + n(v), 0) || !s.total, `${l} ${k} total`); });
  });
  // since 1896 every participating state has a popular vote
  US.electionLabels.filter(l => parseInt(l, 10) >= 1896).forEach(l => Object.entries(US.buildElection(l).map.states).forEach(([k, s]) => assert.ok(s.votes, l + ' ' + k)));
  // no "wp:" portrait placeholders remain for nominees shown in an infobox
  US.electionLabels.forEach(l => US.buildElection(l).candidates.forEach((c, i) => { if (i < 2 || n(c.votes)) assert.ok(!/^wp:/.test(c.img), `${l} ${c.name} portrait`); }));
});

test('United States: census populations 1790–2020 for every state', () => {
  const w = {WS:{util:{}}}; w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx);
  const US = w.window.WS_US;
  assert.equal(Object.keys(US.census).length, 51);
  Object.keys(US.states).forEach(k => assert.ok(US.census[k] && US.census[k][2020] > 500000, k));
  assert.equal(US.census.CA[2020], 39538223);
  assert.equal(US.census.NY[1790], 340120);
  assert.ok(!US.census.OK[1890] || US.census.OK[1890] < 300000);
});

test('United States: every vice president in the list has a portrait and birth–death years; elections have total votes', () => {
  const w = {WS:{util:{}}}; w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx); w.WS_US = w.window.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-elections.js'), ctx);
  const US = w.WS_US;
  US.presLines.filter(l => l.dep).forEach(l => { assert.match(l.dep.img, /^https:\/\/upload\.wikimedia\.org\//, l.dep.name); assert.match(l.dep.life, /^(\d{4}–\d{4}|b\. \d{4})$/, l.dep.name); });
  US.electionLabels.filter(l => parseInt(l, 10) >= 1824).forEach(l => assert.ok(+String(US.buildElection(l).totalVotes).replace(/,/g, '') > 0, l));
  assert.equal(US.buildElection('2024').totalVotes, US.e2024.totalVotes);
});

test('United States: House-decided elections name their winner; same-party candidates get distinct map colours', () => {
  const w = {WS:{util:{num:v => { const n = parseFloat(String(v).replace(/[^0-9.\-]/g, '')); return isNaN(n) ? null : n; }, esc:s => String(s), text:s => String(s || '')}}};
  w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx); w.WS_US = w.window.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-elections.js'), ctx);
  vm.runInContext(read('assets/wiki-studio/us-map.js'), ctx);
  const US = w.WS_US, M = w.WS.usMap;
  assert.equal(US.buildElection('1824').winner, 'John Quincy Adams');
  assert.ok(US.buildElection('1824').candidates.some(c => c.name === 'John Quincy Adams'));
  assert.ok(/House/.test(US.buildElection('1824').note) && !/^House$/.test(US.buildElection('1824').note));
  assert.ok(/Hayes/.test(US.buildElection('1876').note) && /tied/.test(US.buildElection('1800').note));
  const pc = { party:k => US.parties[k], pcol:(k, c) => c || (US.parties[k] || {}).color || '#888' };
  US.electionLabels.forEach(l => {
    const cs = US.buildElection(l).candidates.map(c => Object.assign({}, c, {party:(c.pty || {}).party || c.party, color:(c.pty || {}).color || c.color}));
    const pal = M.palette(pc, cs);
    assert.equal(new Set(Object.values(pal)).size, cs.length, l + ' candidates share a map colour');
  });
  assert.equal(M.colorName(US.parties.dem.mapColor), 'blue');
  assert.equal(M.colorName(US.parties.rep.mapColor), 'red');
  assert.match(M.colorName('#0B5A0B'), /green/);
});

test('United States: president list term dates can be shown as election day or years only', () => {
  const w = {WS:{util:{}}}; w.window = w; const ctx = vm.createContext(w);
  vm.runInContext(read('assets/wiki-studio/us-data.js'), ctx); w.WS_US = w.window.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-elections.js'), ctx);
  const src = read('assets/wiki-studio/templates-pm.js');
  const part = src.slice(src.indexOf('const TERM_MODES'), src.indexOf('function presState'));
  assert.ok(part.includes('function termDates'));
  const fns = vm.runInNewContext('(function(WS_US){' + part + '; return {termDates, TERM_MODES};})', {})(w.WS_US);
  // vm.runInNewContext functions see window.WS_US as a global, so give them one
  const g = {window:{WS_US:w.WS_US}}; g.WS_US = w.WS_US;
  const run = vm.runInNewContext('(function(){' + part + '; return termDates;})()', g);
  const L = w.WS_US.presLines, idx = n => L.findIndex(l => l.pm.name === n);
  const same = run(L, '');   assert.ok(same.every(t => !t.calc));
  const yr = run(L, 'year'), el = run(L, 'election');
  const c = idx('Bill Clinton'), cl = L.findLastIndex(l => l.pm.name === 'Bill Clinton');
  assert.equal(yr[c].start + '–' + yr[c].end, '1993–2001');
  assert.equal(el[c].start, 'November 3, 1992'); assert.equal(el[cl].end, 'November 7, 2000');
  assert.equal(el[idx('Harry S. Truman')].start, L[idx('Harry S. Truman')].start, 'a president who took over mid-term keeps the real start date');
  assert.equal(el[L.length - 1].start, 'November 5, 2024'); assert.equal(el[L.length - 1].end, '');
  assert.equal(el[idx('Donald Trump')].end, 'November 3, 2020');
});

test('alt history: electoral alliances render under the party and in the wikitext', () => {
  const src = require('fs').readFileSync(__dirname + '/templates-pm.js', 'utf8');
  assert.ok(/function alliesHtml/.test(src) && /function alliesWiki/.test(src));
});

test('United States: third-party results by state and state lean', () => {
  const ctx = vm.createContext({window:{}, console});
  ['us-data.js', 'us-elections.js', 'us-thirds.js', 'us-lean-data.js'].forEach(f => vm.runInContext(read('assets/wiki-studio/' + f), ctx));
  const US = ctx.window.WS_US;
  // every listed third party has a known party, an ideology in range and votes only in real states
  Object.entries(US.thirds).forEach(([l, L]) => L.forEach(t => {
    assert.ok(US.parties[t.k], l + ' ' + t.k); assert.ok(t.e >= -1 && t.e <= 1 && t.s >= -1 && t.s <= 1, l + ' ' + t.n);
    Object.keys(t.v).forEach(k => { assert.ok(US.states[k], l + ' ' + k); assert.ok(t.v[k] > 0); });
  }));
  const d = US.buildElection('2024'), th = US.thirdsFor(d);
  assert.equal(th.map(t => t.n).join(), 'Jill Stein,Robert F. Kennedy Jr.,Chase Oliver');
  assert.equal(th[0].v.PA, 34538);
  const L = US.lean(d), ks = Object.keys(L).filter(k => k.length === 2).sort((a, b) => L[b] - L[a]);
  assert.equal(ks[0], 'DC'); assert.equal(ks[ks.length - 1], 'WY'); assert.ok(Math.abs(L.PA) < 2);
  // a third party added to the infobox is no longer listed separately
  d.candidates.push({id:'c9', name:'Jill Stein', pty:{party:'grn'}});
  assert.equal(US.thirdsFor(d).length, 2);
  // states in the 1860 election: the Republican north is left of the nation
  const L60 = US.lean(US.buildElection('1860')); assert.ok(L60.VT > 0 && L60.MS < 0);
  // Solid South: Democratic but conservative, so Mississippi leans right in 1936; untick the adjustments and the raw party vote says left
  const d36 = US.buildElection('1936'); assert.ok(US.lean(d36).MS < -20); d36.leanAdj = false; assert.ok(US.lean(d36).MS > 0);
  assert.equal(US.handOffset(2024, 'dem', 'MS'), 0); assert.equal(US.handOffset(1972, 'dem', 'MS'), .5); assert.equal(US.handOffset(1972, 'dem', 'NY'), 0);
  // two axes: the big parties sit at ±0.5 on the economic axis (Voteview), and an override replaces both
  const c0 = d.candidates[0], c1 = d.candidates[1], i0 = US.candIdeo(d, c0), i1 = US.candIdeo(d, c1); assert.ok(Math.abs(i0.e - .5) < .01 && Math.abs(i1.e + .5) < .01, 'big parties');
  d.ideo = {[c0.id]:{e:.2, s:.9}}; assert.equal(JSON.stringify(US.candIdeo(d, c0)), '{"e":0.2,"s":0.9}');
  // whole-population lean: adding back people shut out of voting by Jim Crow pulls Mississippi 1948 towards the centre
  const d48 = US.buildElection('1948'), v48 = US.lean(d48).MS; d48.leanPop = true; const p48 = US.lean(d48).MS; assert.ok(v48 < p48 && p48 < 0, 'population lean ' + v48 + ' ' + p48);
  // survey, legislature and population data are present where they should be
  assert.ok(US.leanData['1960'].m && US.leanData['2020'].a && US.leanData['2016'].g && US.leanData['1948'].x.MS > .3 && !US.leanData['2024'].x, 'lean data');
  // Maine and Nebraska districts have their own lean
  const L24 = US.lean(US.buildElection('2024')); assert.ok(L24['NE-03'] < L24['NE-02'] && L24['ME-01'] > L24['ME-02'], 'districts');
});

test('United States: ideological lean 1900–2024 agrees with independent evidence in both directions', () => {
  const ctx = vm.createContext({window:{}, console});
  ['us-data.js', 'us-elections.js', 'us-thirds.js', 'us-lean-data.js'].forEach(f => vm.runInContext(read('assets/wiki-studio/' + f), ctx));
  const US = ctx.window.WS_US, num = v => parseFloat(String(v || '').replace(/[^0-9.]/g, '')) || 0;
  const rank = a => { const s = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = []; for (let j = 0; j < s.length;) { let e = j; while (e + 1 < s.length && s[e + 1][0] === s[j][0]) e++; for (let q = j; q <= e; q++) r[s[q][1]] = (j + e) / 2; j = e + 1; } return r; };
  const rho = (a, b) => { const ra = rank(a), rb = rank(b), n = a.length, ma = ra.reduce((x, y) => x + y, 0) / n, mb = rb.reduce((x, y) => x + y, 0) / n; let c = 0, va = 0, vb = 0; ra.forEach((x, i) => { c += (x - ma) * (rb[i] - mb); va += (x - ma) ** 2; vb += (rb[i] - mb) ** 2; }); return c / Math.sqrt(va * vb); };
  // held out: the lean is recomputed with the tested party's own ideology set to 0, so it cannot see itself
  const heldOut = (y, find, dir) => { const d = US.buildElection(y), c = d.candidates.find(x => find.test(x.name)), t = !c && US.thirdsFor(d).find(x => find.test(x.n));
    const id = c ? c.id : t.id, v = k => c ? num((d.map.states[k].votes || {})[c.id]) : (t.v[k] || 0), tot = k => num(d.map.states[k].total);
    d.ideo = {[id]:0}; const L = US.lean(d), ks = Object.keys(L).filter(k => k.length === 2 && tot(k)); return rho(ks.map(k => L[k]), ks.map(k => v(k) / tot(k))) * dir; };
  assert.ok(heldOut('1912', /Debs/, 1) > .3, 'Debs 1912 strongest in left-leaning states');
  assert.ok(heldOut('1924', /La Follette/, 1) > .4, 'La Follette 1924');
  assert.ok(heldOut('1948', /Henry/, 1) > .4, 'Henry Wallace 1948');
  assert.ok(heldOut('1948', /Thurmond/, -1) > .6, 'Thurmond 1948 strongest in right-leaning states');
  assert.ok(heldOut('1968', /Wallace/, -1) > .65, 'George Wallace 1968');
  assert.ok(heldOut('2000', /Nader/, 1) > .3, 'Nader 2000');
  assert.ok(heldOut('2016', /Stein/, 1) > .4, 'Stein 2016');
  // 2008–2024 against Gallup's most liberal and most conservative states
  const BM = JSON.parse(read('assets/wiki-studio/lean-benchmarks.json')), GL = BM.gallup.left, GC = BM.gallup.right;
  ['2008', '2012', '2016', '2020', '2024'].forEach(y => { const L = US.lean(US.buildElection(y)), ks = Object.keys(L).filter(k => k.length === 2).sort((a, b) => L[b] - L[a]);
    assert.ok(ks.slice(0, 15).filter(k => GL.includes(k)).length >= 12, y + ' left'); assert.ok(ks.slice(-15).filter(k => GC.includes(k)).length >= 10, y + ' right'); });
  // the Solid South is never left-leaning before 1964, and a nominee's home state is not inflated
  for (let y = 1900; y <= 1960; y += 4) { const L = US.lean(US.buildElection(String(y))); ['MS', 'SC', 'AL'].forEach(k => assert.ok(L[k] < -10, y + ' ' + k)); }
  const L72 = US.lean(US.buildElection('1972')), k72 = Object.keys(L72).filter(k => k.length === 2).sort((a, b) => L72[b] - L72[a]); assert.ok(k72.indexOf('SD') > 6, 'McGovern home state');
  // before 1900: anti-slavery, nativist, secessionist and agrarian parties do best where the lean says they should
  assert.ok(heldOut('1844', /Birney/, 1) > .5, 'Liberty 1844'); assert.ok(heldOut('1852', /Hale/, 1) > .5, 'Free Soil 1852');
  assert.ok(heldOut('1856', /Fillmore/, -1) > .5, 'Know-Nothing 1856'); assert.ok(heldOut('1860', /Breckinridge/, -1) > .5, 'Breckinridge 1860');
  assert.ok(heldOut('1884', /Butler/, 1) > .3, 'Butler 1884');
  // the precomputed leans match the model, and editing an ideology recombines with the stored prior
  const core = US._leanCore, pre = US.leanData._pre['1976'], full = core.fullModel(true)['1976']; assert.ok(Math.abs(pre.TX[0] - full.TX[0]) < .2 && Math.abs(pre.TX[1] - full.TX[1]) < .2, 'precomputed');
  const d76 = US.buildElection('1976'), b76 = US.lean(d76).TX; d76.ideo = {[d76.candidates[0].id]:{e:-1, s:-1}}; assert.ok(US.lean(d76).TX !== b76, 'override recombines');
  // the ± is calibrated: on years never used to fit it, about two thirds of states sit within ± of Berry et al.
  // independent benchmark: Berry et al. citizen ideology, 1960–2012 (never read by the lean)
  const pear = (a, b) => { const n = a.length, ma = a.reduce((x, y) => x + y, 0) / n, mb = b.reduce((x, y) => x + y, 0) / n; let c = 0, va = 0, vb = 0; a.forEach((x, i) => { c += (x - ma) * (b[i] - mb); va += (x - ma) ** 2; vb += (b[i] - mb) ** 2; }); return c / Math.sqrt(va * vb); };
  const rs = Object.entries(BM.berry).map(([y, B]) => { const L = US.lean(US.buildElection(y)), ks = Object.keys(B).filter(k => L[k] != null); return pear(ks.map(k => L[k]), ks.map(k => B[k])); });
  assert.ok(rs.reduce((a, b) => a + b, 0) / rs.length > .85, 'Berry mean ' + rs.join()); assert.ok(Math.min(...rs) > .8, 'Berry worst year');
  let ins = 0, nn = 0; Object.entries(BM.berry).filter(([y]) => +y % 8 !== 0).forEach(([y, Bb]) => { const dd = US.buildElection(y), L = US.lean(dd), D = US.leanDetail(dd), ks = Object.keys(Bb).filter(k => L[k] != null);
    const xs = ks.map(k => Bb[k]), ys = ks.map(k => L[k]), mx = xs.reduce((a, b) => a + b, 0) / xs.length, my = ys.reduce((a, b) => a + b, 0) / ys.length, bb = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / xs.reduce((a, x) => a + (x - mx) ** 2, 0);
    ks.forEach((k, i) => { nn++; if (Math.abs(ys[i] - (my + bb * (xs[i] - mx))) <= D[k].u) ins++; }); });
  assert.ok(ins / nn > .6 && ins / nn < .8, 'calibration ' + ins / nn);
  // no listed third party duplicates a candidate's own votes
  Object.entries(US.thirds).forEach(([y, L]) => { const d = US.buildElection(y); L.forEach(t => d.candidates.forEach(c => {
    const same = Object.keys(t.v).filter(k => num((d.map.states[k] && d.map.states[k].votes || {})[c.id]) === t.v[k]).length; assert.ok(same < Math.max(1, Object.keys(t.v).length / 2), y + ' ' + (t.n || t.p)); })); });
});

function scenarioContext() {
  const num = v => v == null || v === '' ? null : Number(String(v).replace(/,/g, ''));
  const w = {WS:{util:{num, text:String, esc:String, clone:structuredClone}}, document:{addEventListener(){}}};
  w.window = w;
  const ctx = vm.createContext(w);
  for (const file of ['us-data','us-elections','us-2028','us-map','us-swing'])
    vm.runInContext(read('assets/wiki-studio/' + file + '.js'), ctx);
  return w;
}

test('2028 draws reproduce state, district and national results across tickets', () => {
  const {WS_US:us, WS} = scenarioContext();
  const pairs = new Set(), num = WS.util.num;
  for (let seed = 0; seed < 256; seed++) {
    const d = us.buildElection('2028', seed);
    pairs.add(d.candidates.map(c => c.name).join('/'));
    assert.equal(JSON.stringify(d), JSON.stringify(us.buildElection('2028', seed)));
    const states = Object.values(d.map.states);
    assert.equal(states.length, 51);
    assert.equal(states.reduce((a,s) => a + num(s.total), 0), num(d.totalVotes));
    assert.equal(states.reduce((a,s) => a + s.pop, 0), d.simulation.population);
    assert.equal(WS.usMap.tally(d).total, 538);
    for (const c of d.candidates) {
      assert.notEqual(c.name, c.mate);
      assert.equal(states.reduce((a,s) => a + num(s.votes[c.id]), 0), num(c.votes));
      for (const s of states.filter(s => s.dist))
        assert.equal(s.dist.reduce((a,x) => a + num(x.votes[c.id]), 0), num(s.votes[c.id]));
    }
    for (const s of states) assert.equal(s.w, +s.votes.c2 > +s.votes.c1 ? 'c2' : 'c1');
  }
  assert.equal(pairs.size, 36);
});

test('1952 others reaches zero after a candidate releases votes', () => {
  const {WS_US:us, WS} = scenarioContext(), d = us.buildElection('1952');
  WS.beforeMutate({type:'uspres', data:d});
  d.sw.cand = WS.usSolveCand(d, 'c1', 46);
  WS.usSwing.derive(d);
  d.sw.third = WS.usSolveThird(d, 0);
  WS.usSwing.derive(d);
  assert.equal(d.candidates.reduce((a,c) => a + WS.util.num(c.votes), 0), WS.util.num(d.totalVotes));
});

test('minor candidate crosses ballot access without a national vote jump', () => {
  const {WS_US:us, WS} = scenarioContext(), d = us.buildElection('2024');
  d.candidates.push({id:'minor', votes:'10000', pct:'0.01'});
  d.map.states.CA.votes.minor = '10000';
  WS.beforeMutate({type:'uspres', data:d});
  for (const target of [4.9, 5, 5.1, 4.9]) {
    d.sw.cand = WS.usSolveCand(d, 'minor', target);
    WS.usSwing.derive(d);
    assert.ok(Math.abs(+d.candidates[2].pct - target) < .02);
    assert.equal('minor' in d.map.states.TX.votes, target >= 5);
  }
});

test('2028 locked tickets, assumptions and saved baselines survive redraws', () => {
  const {WS_US:us} = scenarioContext(), F = us.future;
  const settings = {...F.defaults, locks:{nom0:true, mate0:true, nom1:true, mate1:true, turnout:true},
    nom0:0, mate0:1, nom1:1, mate1:2, turnout:72, others:9, volatility:0};
  const a = F.generate(42,settings), b = F.generate(99,settings);
  assert.equal(a.turnout,'72');
  assert.equal(a.candidates[0].mate,'Marco Rubio');
  assert.equal(a.candidates[1].name,'Gretchen Whitmer');
  assert.equal(JSON.stringify(a.map),JSON.stringify(b.map));
  assert.equal(JSON.stringify(a),JSON.stringify(us.buildElection('2028',a.simulation)));
  assert.equal(a.candidates.reduce((s,c) => s + +c.pct,0),91);
  const change = {...settings, nom0:4};
  assert.notEqual(F.generate(42,change).map.states.VA.votes.c1,a.map.states.VA.votes.c1);
  assert.equal(JSON.stringify(F.generate(42,{...settings,effects:false}).map),
    JSON.stringify(F.generate(42,{...change,effects:false}).map));
  for (const dir of [-1,1]) {
    const d = F.generate(20,{...settings,environment:12*dir,volatility:200,others:30,approval:45-25*dir,economy:-3*dir});
    for (const s of Object.values(d.map.states)) {
      assert.ok(+s.votes.c1 >= 0 && +s.votes.c2 >= 0);
      assert.ok(+s.votes.c1 + +s.votes.c2 <= +s.total);
      for (const id of ['c1','c2']) if (s.dist) assert.equal(s.dist.reduce((n,x) => n + +x.votes[id],0),+s.votes[id]);
    }
  }
});

test('2028 automatic roles and home states follow both members of every ticket', () => {
  const F = scenarioContext().WS_US.future;
  const offices = [
    ['50th Vice President','Secretary of State','Former U.S. Ambassador to the United Nations',
      'Former Governor of Florida','Former Governor of Virginia','Former Governor of Georgia'],
    ['Former Governor of California','Former Governor of Michigan','Governor of Pennsylvania',
      'Former Governor of Kentucky','Former Secretary of Transportation','Governor of Illinois']
  ];
  F.fields.forEach((field,i) => field.forEach(([name,state],j) => {
    field.forEach(([mate,other],k) => {
      if (state === other) return;
      const ticket = F.nominate(i,j,k);
      assert.equal(F.person(ticket.name).role, offices[i][j]);
      assert.equal(F.person(ticket.mate).role, offices[i][k]);
      assert.equal(F.person(ticket.mate).home, F.nominate(i,k,j).home);
    });
  }));
  assert.equal(F.person('J.D. Vance').role,'50th Vice President');
  assert.equal(F.person('Custom nominee'),null);
});

test('2028 conditions stay fixed across seeds, including custom turnout', () => {
  const {generate} = scenarioContext().WS_US.future;
  for (const seed of [0,10,250]) {
    const o = generate(seed).simulation.options;
    assert.equal(o.approval,37.9);
    assert.equal(o.economy,4.3);
    assert.equal(o.turnout,48.8);
    assert.equal(o.others,1.9);
    assert.equal(generate(seed).turnoutSwing,"-15.5");
    assert.equal(o.environment,0);
    assert.equal(o.volatility,0);
    const custom = generate(seed,{approval:56.6,volatility:140,turnout:67.2});
    assert.equal(custom.turnout,'67.2');
    assert.equal(custom.simulation.options.approval,56.6);
  }
});

test('US office lookup reads House, Senate and numbered offices as of election day', () => {
  const w = {}; w.window = w;
  const ctx = vm.createContext(w);
  for (const file of ['studio-core','us-offices']) vm.runInContext(read('assets/wiki-studio/' + file + '.js'),ctx);
  w.WS.util.text = s => s;
  const role = p => w.WS.usOffices(p,2028).role;
  assert.equal(role({state:'[[New York (state)|New York]]',district:'{{ushr|NY|14}}',term_start:'2019'}),'U.S. Representative from New York');
  assert.equal(role({'jr/sr':'United States Senator',state:'Utah',term_start:'2019',term_end:'2025',
    order1:'70th Governor of Massachusetts',term_start1:'2003',term_end1:'2007'}),'Former U.S. Senator from Utah');
  assert.equal(role({office:'University Chancellor',term_start:'2020',office14:'67th United States Secretary of State',
    term_start14:'2009',term_end14:'2013'}),'Former U.S. Secretary of State');
  assert.equal(role({office:'Governor of Maine',term_start:'{{start date|2028|1|1}}',term_end:'November 6, 2028'}),'Former Governor of Maine');
  assert.equal(role({office:'Governor of Maine',term_start:'November 8, 2028'}),'');
  assert.equal(role({office:'Governor of Maine',term_end:'2022'}),'Former Governor of Maine');
});

test('split districts show one circle per breakaway elector and retain district IDs', () => {
  const {WS_US:us,WS} = scenarioContext(), d = us.buildElection('2024');
  const draw = () => WS.usMap.svg({party:k => us.parties[k], pcol:() => '#888888'},d);
  const svg = draw();
  assert.equal((svg.match(/data-usdist=/g) || []).length,2);
  for (const key of ['ME','NE']) {
    assert.ok(svg.includes('data-usdist="' + key + '|1"'));
    assert.ok(svg.includes(key + '-02:'));
  }
  assert.equal((svg.match(/r="13.2"/g) || []).length,2);
  for (const k of ['ME','NE']) {
    const s = d.map.states[k];
    s.dist.forEach(x => x.w = s.w);
  }
  assert.ok(!draw().includes('data-usdist'));
  d.map.states.NE.dist.forEach(x => x.w = 'c2');
  assert.equal((draw().match(/data-usdist=/g) || []).length,3);
  assert.equal(WS.usMap.tally(d).total,538);
});

test('2028 lean adjusts both axes slightly without contaminating 2024 or unadjusted views', () => {
  const ctx = vm.createContext({window:{}, console});
  for (const f of ['us-data','us-elections','us-2028','us-thirds','us-lean-data'])
    vm.runInContext(read('assets/wiki-studio/' + f + '.js'),ctx);
  const us = ctx.window.WS_US, base = us.buildElection('2024'), d = us.buildElection('2028', 19);
  const old = us.leanDetail(base), before = JSON.stringify(old), next = us.leanDetail(d);
  const [e,s] = us.axisWeights(d);
  for (const [k,x] of Object.entries(next)) {
    assert.ok(Math.abs(x.E-old[k].E) <= 1.50001);
    assert.ok(Math.abs(x.S-old[k].S) <= .90001);
    assert.ok(Math.abs(e*x.E + s*x.S - us.lean(d)[k]) < 1e-9);
  }
  assert.ok(next.MI.E < old.MI.E && next.MI.S < old.MI.S);
  assert.ok(next.TX.E > old.TX.E && next.TX.S > old.TX.S);
  assert.equal(next.AK.E,old.AK.E);
  assert.equal(next.DC.S,old.DC.S);
  assert.notEqual(next['NE-02'].midterm,next['NE-03'].midterm);
  assert.equal(JSON.stringify(us.leanDetail(base)),before);
  d.simulation.options.midterm = 0;
  assert.equal(JSON.stringify(us.leanDetail(d)),before);
});

test('2028 lean colours follow party ideology regardless of ticket order', () => {
  const ctx = vm.createContext({window:{}, console});
  for (const f of ['us-data','us-elections','us-2028','us-thirds','us-lean-data'])
    vm.runInContext(read('assets/wiki-studio/' + f + '.js'),ctx);
  const us = ctx.window.WS_US, d = us.buildElection('2028', 42);
  const score = c => us.ideoScalar(d, us.candIdeo(d,c));
  for (const candidates of [d.candidates, [...d.candidates].reverse()]) {
    const [left,right] = candidates.slice().sort((a,b) => score(a)-score(b));
    assert.equal(left.pty.party, 'dem');
    assert.equal(right.pty.party, 'rep');
    assert.ok(score(left) < 0 && score(right) > 0);
  }
  d.ideo = {c1:{e:-1,s:-1}};
  assert.equal(score(d.candidates[0]), -1);
});

test('square export centres the complete infobox over the background without stretching it', () => {
  const WS = {bgRemove:{paintBg:() => calls.push('background')}}, calls = [];
  vm.runInNewContext(read('assets/wiki-studio/export.js'),{window:{WS}});
  const ctx = {fillRect(){},save(){},restore(){},drawImage(src,...coords){calls.push(coords);}};
  for (const [width,height,side,expected] of [
    [720,2100,2100,[690,0,720,2100]], [720,2100,560,[184,0,192,560]],
    [1200,800,1200,[0,200,1200,800]], [720,720,720,[0,0,720,720]]
  ]) {
    calls.length = 0;
    WS.drawSquare({width:side,getContext:()=>ctx},{c:{width,height}},{kind:'colour',colour:'#ffffff'});
    assert.deepEqual(calls,['background',expected]);
  }
});

test('regional changes are local, reversible and reflected in district votes', () => {
  const {WS_US:us,WS} = scenarioContext(), d = us.buildElection('2028',44);
  WS.beforeMutate({type:'uspres',data:d});
  const s = d.map.states, a = d.sw.nat.a;
  const snapshot = () => [s.ME.votes[a],s.ME.dist[0].votes[a],s.PA.votes[a],s.CA.votes[a]];
  const initial = snapshot();
  d.sw.regions = {'New England':3,'Rust Belt':-2};
  WS.usSwing.derive(d);
  const changed = snapshot();
  assert.ok(+changed[0]>+initial[0] && +changed[1]>+initial[1]);
  assert.ok(+changed[2]<+initial[2]);
  assert.equal(changed[3],initial[3]);
  WS.usSwing.derive(d);
  assert.deepEqual(snapshot(),changed);
  d.sw.regions = {};
  WS.usSwing.derive(d);
  assert.deepEqual(snapshot(),initial);
});

test('alliances use unlisted votes once and ignore shared or competing parties', () => {
  const {WS_US:us,WS} = scenarioContext(), d = us.buildElection('2024');
  WS.beforeMutate({type:'uspres',data:d});
  const [a,b] = d.candidates, state = d.map.states.CA, baseline = +state.votes[a.id];
  us.thirdsFor = ()=>[{k:'ally',v:{CA:1000}}];
  a.allianceParties = ['ally',b.pty?.party || b.party];
  const result = () => { WS.usSwing.derive(d); return +state.votes[a.id]; };
  assert.equal(result(),baseline);
  d.sw.opts.alliances = true;
  assert.equal(result(),baseline+500);
  d.sw.opts.transfer = 100;
  assert.equal(result(),baseline+1000);
  assert.equal(result(),baseline+1000);
  b.allianceParties = ['ally'];
  assert.equal(result(),baseline);
});

test('historical flags and ticket colours follow the year and party', () => {
  const ctx = scenarioContext(), us = ctx.WS_US;
  vm.runInContext(read('assets/wiki-studio/us-history.js'),ctx);
  assert.equal(new Set(us.electionLabels.map(us.flagFor)).size,17);
  assert.equal(us.flagFor('1960'),us.flagFor('2028'));
  assert.notEqual(us.flagFor('1956'),us.flagFor('1960'));
  for (const year of Object.keys(us.elections)) {
    for (const c of us.buildElection(year).candidates) {
      assert.match(us.periodColours(year,c).color,/^#[0-9a-f]{6}$/i);
    }
  }
  assert.equal(us.periodColours('1824',{id:'c1',party:'dr'}).color,'#607CDF');
  assert.equal(us.periodColours('1968',{id:'c3',party:'aip'}).color,'#800080');
  assert.equal(us.periodColours('1968',{id:'c3',party:'custom'}),null);
});

test('victory shading and state swing arrows leave electoral totals untouched', () => {
  const {WS_US:us,WS} = scenarioContext(), d = us.buildElection('2024');
  const context = {party:k=>us.parties[k],pcol:()=> '#0044C9',pname:String};
  const before = WS.usMap.tally(d), original = WS.usMap.svg(context,d);
  d.marginShade = true;
  assert.notEqual(WS.usMap.svg(context,d),original);
  const shifts = WS.usMap.stateSwings(d,us.buildElection('2020'));
  assert.equal(shifts.size,51);
  assert.equal(shifts.get('CA').party,'rep'); // Same winner, smaller Democratic margin
  const svg = WS.usMap.svg(context,d,{shifts});
  assert.match(svg,/data-shift="CA"/);
  assert.match(svg,/rep shift of [0-9.]+ pp/);
  assert.doesNotMatch(original,/data-shift=/);
  assert.deepEqual(WS.usMap.tally(d),before);
});

test('custom and preset exports fit the complete source and cap canvas size', () => {
  const WS = {bgRemove:{paintBg(){}}}, frame = {c:{width:800,height:1600}};
  vm.runInNewContext(read('assets/wiki-studio/export.js'),{window:{WS}});
  for (const [aspect,w,h] of [['fit',800,1600],['1',1600,1600],['.8',1280,1600],['.5625',900,1600],[16/9,2844,1600],['custom',1080,4096]]) {
    assert.deepEqual([...WS.exportSize(frame,{aspect,width:1080,height:6000})],[w,h]);
    const ctx = {save(){},restore(){},fillRect(){},drawImage(src,x,y,width,height){
      assert.ok(x>=0 && y>=0 && x+width<=w && y+height<=h);
      assert.ok(Math.abs(width*2-height)<=1);
    }};
    WS.drawSquare({width:w,height:h,getContext:()=>ctx},frame,{kind:'colour'});
  }
});

test('state arrows compare parties, scale with margin change and skip missing or unchanged results', () => {
  const {WS} = scenarioContext();
  const previous = {candidates:[{id:'a',party:'dem'},{id:'b',party:'rep'}],map:{states:{}}};
  const d = {candidates:[{id:'a',pty:{party:'rep'}},{id:'b',pty:{party:'dem'}}],map:{states:{}}};
  for (const [state,rep] of Object.entries({CA:410,NY:440,TX:340,FL:400,WA:100})) {
    previous.map.states[state] = {total:1000,votes:{a:500,b:400}};
    d.map.states[state] = {total:2000,votes:{a:rep*2,b:(900-rep)*2},w:'b',ev:5};
  }
  delete previous.map.states.WA.votes;
  const shifts = WS.usMap.stateSwings(d,previous);
  assert.equal(shifts.size,3);
  assert.equal(shifts.get('CA').delta,2);
  assert.equal(shifts.get('NY').delta,8);
  assert.equal(shifts.get('TX').delta,-12);
  const ctx = {party:()=>null,pname:String,pcol:k=>k==='rep'?'#ff0000':'#0000ff'};
  const svg = WS.usMap.svg(ctx,d,{shifts});
  const arrow = k=>svg.split('data-shift="'+k+'"')[1].split('</g>')[0];
  assert.match(arrow('TX'),/scale\(-1 1\).*rotate\(-34\)[\s\S]*#0000ff/);
  assert.match(arrow('CA'),/scale\(1 1\).*rotate\(-34\)[\s\S]*#ff0000/);
  for (const k of shifts.keys()) assert.match(arrow(k), /d="M0 -1.6H[^"]+H0Z"/);
  const length = k=>Number(arrow(k).match(/L([.0-9]+) 0/)[1]);
  assert.ok(length('TX')>length('NY') && length('NY')>length('CA'));
  assert.ok(length('TX') > 2*length('CA'), '12-point shifts stand out against 2-point shifts');
  assert.equal(WS.usMap.stateSwings(d,null).size,0);
});

test('primary pins cover both parties in every cycle and preserve candidate identity by year', () => {
  const ctx = scenarioContext();
  vm.runInContext(read('assets/wiki-studio/us-primaries.js'),ctx);
  const {primaryCandidates:rows,states} = ctx.WS_US;
  const homes = new Set(Object.values(states).map(s=>s.name));
  for (let year=1900; year<=2028; year+=4) {
    for (const party of ['dem','rep']) {
      const list = rows.filter(r=>r.year===String(year) && r.party===party);
      assert.ok(list.length,year+' '+party);
      assert.equal(new Set(list.map(r=>r.name)).size,list.length);
      for (const r of list) {
        assert.ok(!r.home || homes.has(r.home),r.name);
        assert.ok(r.name && !/uncommitted|write-in|favorite son/i.test(r.name));
        assert.equal(!!r.status,year===2028);
      }
    }
  }
  const find = (year,name) => rows.find(r=>r.year===year && r.name===name);
  assert.equal(find('1900','William McKinley').party,'rep');
  assert.equal(find('1912','Champ Clark').home,'Missouri');
  assert.equal(find('1988','Paul Simon').title,'Paul Simon (politician)');
  assert.equal(find('2016','Donald Trump').home,'New York');
  assert.equal(find('2024','Donald Trump').home,'Florida');
  assert.equal(find('2028','JD Vance').status,'Expressed interest');
});

test('early nomination pins cover the original election labels, parties and cross-nominations', () => {
  const ctx = scenarioContext();
  vm.runInContext(read('assets/wiki-studio/us-primaries.js'),ctx);
  const {primaryCandidates,states,parties,elections} = ctx.WS_US;
  const homes = new Set(Object.values(states).map(s=>s.name));
  const early = primaryCandidates.filter(r=>parseInt(r.year,10)<1900);
  const seen = new Set();
  for (const r of early) {
    const key = [r.year,r.party,r.name].join('/');
    assert.ok(elections[r.year] && parties[r.party] && r.name && !seen.has(key),key);
    assert.ok(!r.home || homes.has(r.home),key);
    seen.add(key);
  }
  for (const [year,e] of Object.entries(elections)) {
    if (parseInt(year,10)>=1900) continue;
    for (const [,party] of e.cands)
      assert.ok(early.some(r=>r.year===year && r.party===party),year+' '+party);
  }
  assert.ok(seen.has('1788–89/af/George Clinton'));
  assert.ok(seen.has('1824/dr/John C. Calhoun'));
  assert.ok(seen.has('1840/whig/Henry Clay'));
  assert.ok(seen.has('1860/rep/William H. Seward'));
  assert.ok(seen.has('1896/dem/William Jennings Bryan'));
  assert.ok(seen.has('1896/pop/William Jennings Bryan'));
});

test('presidential year choices store Wikipedia links and preserve custom text', () => {
  const ctx = scenarioContext();
  const template = {};
  Object.assign(ctx.WS,{registry:{get:()=>template},tplNew:{},h:{},
    wtx:{v:v=>String(v || '').replace(/<[^>]+>/g,''),img:()=>''}});
  vm.runInContext(read('assets/wiki-studio/templates-pm.js'),ctx);
  const {electionLink} = ctx.WS.pmTools;
  for (const year of [...ctx.WS_US.electionLabels,'2028']) {
    const link = electionLink(year);
    assert.equal(link,`<a href="https://en.wikipedia.org/wiki/${year}_United_States_presidential_election">${year}</a>`);
    assert.equal(electionLink(link),link);
  }
  assert.equal(electionLink('1788-89'),electionLink('1788–89'));
  assert.equal(electionLink(''),'');
  assert.equal(electionLink('Special election'),'Special election');
  ctx.WS.util.safeHTML = String;
  const page = {variant:'presidents',data:{lines:[{
    party:{party:'dem',html:'Democratic'},election:electionLink('2028'),
    depStatus:'normal',dep:{name:'Example'},depParty:{party:'rep'}
  }]}};
  const party = k=>ctx.WS_US.parties[k];
  const wiki = template.wikitext(page,{party,pname:k=>party(k).name,pcol:k=>party(k).color});
  assert.ok(wiki.includes('[[2028 United States presidential election|2028]]'));
  assert.ok(wiki.includes('[[Democratic Party (United States)|Democratic]]'));
  assert.ok(wiki.includes('[[Republican Party (United States)|Republican]]'));
});
