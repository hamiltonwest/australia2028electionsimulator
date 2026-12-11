// Campaign mode engine: run state, the card deck, effects, national spirits, polling, and the bridge to the simulator.
// Campaign effects become an ordinary sandbox state (national swings, state, seat-type and seat rules, preference flows, the chosen
// leader), so the seat projection each turn and the full count on election night use the same model as the rest of the site.
window.CAMPAIGN = (() => {
  const C = window.CAMPAIGN_DATA, A = window.CAMPAIGN_ACH;
  const RUNKEY = 'es2028_campaign_run_v2', HOFKEY = 'es2028_campaign_hof_v1', DAILYKEY = 'es2028_campaign_daily_v1';
  const GRP = { ALP: 0, LNP: 1, GRN: 2, ONP: 3, IND: 4 };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // Balance. Card and decision vote effects are scaled; spirit drifts are halved; the campaign’s accumulated swings fade a little each
  // turn; and the rivals answer back: each card’s average option is taken off your vote, so a choice only gains on balance if it beats
  // the typical answer. Good picks build a lead, bad picks dig a hole, and an average run lands near the starting polls.
  const TUNE = Object.assign({ v: 0.85, dv: 0.225, d: 0.5, fade: 0.025, k: 1, mom: 0.03, onp: 1.7, grn: 0.69, ind: 0.68, kap: 2.48, dem: 1.99 }, window.CAMPAIGN_TUNE || {});
  const VSCALE = TUNE.v, DSCALE = TUNE.d, FADE = TUNE.fade;
  // difficulty: how hard the rivals answer back, how far the polls can be wrong, how hard rivals respond to your milestones, Political Power
  const DIFF = { easy: { n: 'Easy', k: 0.6, pe: 0, rival: 0.5, pp: 1.3, score: 0.7 }, std: { n: 'Standard', k: 1, pe: 1, rival: 1, pp: 1, score: 1 }, hard: { n: 'Hard', k: 1.25, pe: 1.4, rival: 1.5, pp: 0.8, score: 1.35 } };
  const dOf = st => DIFF[st.diff] || DIFF.std;
  const RGW = { IN: 37 / 150, OUT: 58 / 150, PROV: 18 / 150, RUR: 37 / 150 }, STW = { NSW: 46, VIC: 38, QLD: 30, WA: 16, SA: 10, TAS: 5, ACT: 3, NT: 2 };
  // a choice’s value to the player, in points of their own national vote (seat-type and state shifts weighted by seats)
  function worth(e, own) { if (!e) return 0; let v = (e.o || 0); const n = e.n || {};
    Object.entries(n).forEach(([p, x]) => { v += p === own ? x : (['ALP', 'LNP', 'ONP'].includes(p) ? -0.5 * x : 0); });
    Object.entries(e.r || {}).forEach(([k, x]) => { if (typeof x === 'number') v += x * RGW[k]; else Object.entries(x).forEach(([p, y]) => { v += (p === own ? y : ['ALP', 'LNP', 'ONP'].includes(p) ? -0.5 * y : 0) * RGW[k]; }); });
    Object.entries(e.s || {}).forEach(([k, x]) => { const w = (STW[k] || 0) / 150; if (typeof x === 'number') v += x * w; else Object.entries(x).forEach(([p, y]) => { v += (p === own ? y : -0.5 * y) * w; }); });
    Object.values(e.seat || {}).forEach(x => { v += (typeof x === 'number' ? x : 0) / 150; });
    const pf = e.pf || {}; v += 0.05 * ((own === 'ALP' ? (pf.grn || 0) : own === 'LNP' ? (pf.on || 0) : -(pf.on || 0)) + (pf.ind || 0)) + 0.05 * (e.prefDeal || 0);
    v += 0.04 * (e.m || 0) + 0.1 * (e.attack || 0);
    return v; }
  // party fit: each policy answer carries a lean from -2 (hard left) to +2 (hard right); three or more steps from your party’s home ground is off-brand
  const PARTY_LEAN = { GRN: -2, ALP: -1, IND: -1, DEM: 0, LNP: 1, KAP: 1, ONP: 2 }, OFF_K = 0.6, OFF_U = 2;
  function offBrand(party, o) { return !!o && typeof o.lean === 'number' && PARTY_LEAN[party] != null && Math.abs(o.lean - PARTY_LEAN[party]) >= 3; }
  const offWho = p => ({ ALP: 'Labor', LNP: 'the Coalition', ONP: 'One Nation', GRN: 'the Greens', IND: 'an independent', KAP: 'Katter’s party', DEM: 'the Democrats' })[p] || p;
  const fitW = (party, o, v) => v > 0 && offBrand(party, o) ? v * OFF_K : v;
  function optWorth(st, o, tag) { if (o.rng) { const p = chance(st, o.rng, tag); return fitW(st.party, o, p * worth(o.rng.ok, st.party) + (1 - p) * worth(o.rng.no, st.party)); } return fitW(st.party, o, worth(o.e, st.party)); }
  const clone = x => JSON.parse(JSON.stringify(x));
  const ldrOf = st => C.leaders.find(l => l.id === st.leader);
  const incOf = party => C.leaders.find(l => l.party === party && l.inc);
  const spirit = id => C.spirits[id];
  let CSA = -2, KAPG = -2, KAPC = -2, DEMG = -2, DEMC = -2;
  const csa = () => { if (CSA === -2) CSA = window.APP ? window.APP.P.findIndex(p => p.ab === 'CSA') : -1; return CSA; };
  const kapG = () => { if (KAPG === -2) KAPG = window.APP && window.APP.P ? window.APP.P.findIndex(p => p.ab === 'KAP') : -1; return KAPG; };
  const kapCol = () => { if (KAPC === -2) { const g = kapG(); KAPC = g >= 0 && window.APP && window.APP.DATA && window.APP.DATA.colG ? window.APP.DATA.colG.indexOf(g) : -1; } return KAPC; };
  const demG = () => { if (DEMG === -2) DEMG = window.APP && window.APP.P ? window.APP.P.findIndex(p => p.ab === 'AUD') : -1; return DEMG; };
  const demCol = () => { if (DEMC === -2) { const g = demG(); DEMC = g >= 0 && window.APP && window.APP.DATA && window.APP.DATA.colG ? window.APP.DATA.colG.indexOf(g) : -1; } return DEMC; };
  const grpOf = p => p === 'KAP' ? kapG() : p === 'DEM' ? demG() : GRP[p];
  const keyOf = g => { const N = window.APP.NATI; return g === 0 ? 'ALP' : (g === 1 || g === N) ? 'LNP' : g === 2 ? 'GRN' : g === 3 ? 'ONP' : (g === 4 || g === csa()) ? 'IND' : (kapG() >= 0 && g === kapG()) ? 'KAP' : (demG() >= 0 && g === demG()) ? 'DEM' : 'OTH'; };
  const sname = st => ldrOf(st).name.split(' ').slice(-1)[0];
  // the other majors in the order they are shown: Labor and the Coalition always above One Nation
  const RIV_ORD = { ALP: ['LNP', 'ONP'], LNP: ['ALP', 'ONP'], ONP: ['ALP', 'LNP'] };
  const rivals = st => (RIV_ORD[st.party] || ['ALP', 'LNP', 'ONP']).filter(p => p !== st.party && incOf(p));
  // your main opponent, the one you debate: the first of those, locked in once the campaign is built so it never swaps mid-campaign
  function rivalOf(st) { if (st.riv) return st.riv; if (st.rivT && st.rivT.party) return st.rivT.party; return rivals(st)[0] || (st.party === 'ALP' ? 'LNP' : 'ALP'); }
  const special = id => (C.special || {})[id];

  // ---- seeded randomness, so a daily challenge deals everyone the same campaign
  function rnd(st) { st.rs = (st.rs + 0x6D2B79F5) | 0; let t = st.rs; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const gauss = st => { let u = 0, v = 0; while (!u) u = rnd(st); while (!v) v = rnd(st); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
  const pick = (st, arr) => arr[Math.floor(rnd(st) * arr.length)];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h | 0; };

  function poolFor(party) { return C.cards.filter(c => !c.mile && (!c.party || c.party === party)); }
  function milestoneTurns(T) { return [1, Math.round(T * 0.24), Math.round(T * 0.48), Math.round(T * 0.72), T]; }

  // a by-election count: first preferences for each candidate, then the final two after preferences
  function byTable(st) { const b = st.by, me = st.party, opp = b.opp && b.opp !== me ? b.opp : (me === 'LNP' ? 'ALP' : 'LNP'), res = b.res;
    const W = { ALP: 30, LNP: 30, GRN: 12, ONP: 10, IND: 8, OTH: 6 }, others = ['ALP', 'LNP', 'GRN', 'ONP', 'IND', 'OTH'].filter(p => p !== me && p !== opp).slice(0, 4);
    const mine = clamp(res - 7 - rnd(st) * 5 - (C.PARTIES[me].cross ? 5 : 0), 15, 60), theirs = clamp(100 - res - 6 - rnd(st) * 5, 12, 58), left = Math.max(4, 100 - mine - theirs);
    const tw = others.reduce((a, p) => a + W[p], 0), rows = [[me, mine, res], [opp, theirs, 100 - res]].concat(others.map(p => [p, left * W[p] / tw, null]));
    const tot = rows.reduce((a, r) => a + r[1], 0); rows.forEach(r => { r[1] = +(r[1] * 100 / tot).toFixed(1); }); b.tab = rows; }
  function newRun(id, opt) {
    opt = opt || {}; if (opt.daily) id = dailyLeader().id; const L = C.leaders.find(l => l.id === id); if (!L) throw new Error('No leader ' + id);
    const daily = !!opt.daily, seed = daily ? hash('es2028-' + today()) : (Math.random() * 2 ** 31) | 0;
    // the daily challenge also deals everyone the same opening scenario
    const scen = daily ? C.scenarios[(seed >>> 0) % C.scenarios.length].id : (opt.scen && scenOf(opt.scen) ? opt.scen : 'std');
    const T = 25, BY = (C.byElect || {})[id], st = { v: 2, leader: id, party: L.party, inc: L.inc, phase: BY ? 'BYELECTION' : L.inc ? 'CAMPAIGN' : 'SPILL', turn: 1, T, diff: opt.diff || 'std', daily: daily ? today() : null, rs: seed, seed,
      votes: L.votes0 || 39, unity: L.inc ? L.unity : 60, minUnity: 100, mom: 0, pp: 15, spirits: C.startSpirits.concat((C.startSuite || {})[C.PARTIES[L.party].gov ? 'gov' : 'opp'] || []), flags: [], flagTurn: {},
      acc: { n: {}, r: {}, s: {}, seat: {}, pf: { grn: 0, on: 0, ind: 0 } }, used: [], cur: null, dec: {}, nextBonus: 0, shield: 0, revolt: false, queue: [],
      stamina: 100, nats: L.party === 'LNP' && L.sb !== 'Nationals' ? 65 : null, tour: [], tourHard: false, base: { OUT: 0, RUR: 0, IN: 0 }, baseRun: { OUT: 0, RUR: 0, IN: 0 },
      internal: 0, hist: [], log: [], spillWon: false, result: null, started: Date.now(), scen, scnFx: { n: {}, r: {} }, iron: !!opt.iron };
    if (BY) { const m0 = C.byStart(L.party, BY[2]) + (((seed >>> 0) % 1000) / 1000 - 0.5) * 2; st.by = { seat: BY[0], st: BY[1], t: BY[2], m0: +m0.toFixed(1), m: +m0.toFixed(1), res: null }; }
    ens(st);
    applyScen(st);
    const miles = {}; milestoneTurns(T).forEach((t, k) => { miles[t] = pick(st, C.cards.filter(c => c.mile === k + 1)).id; }); st.miles = miles;
    // a hidden polling miss for the whole run, capped so it cannot misstate any big party by more than about 15 seats
    st.pe = drawErr(st, dOf(st).pe); st.late = drawErr(st, 0.55);
    if (rnd(st) < 0.35) st.spirits.push('POLL_HERDING');
    if (st.phase === 'CAMPAIGN') startCampaign(st);
    st.cur = drawCard(st);
    const pr = project(st); st.seats = pr.seats; st.nat = pr.nat; st.central = pr.central; st.seats0 = pr.seats; st.nat0 = pr.nat;
    if (st.by) { const i = window.APP.D.seats.findIndex(x => x.n === st.by.seat), M = (pr.margin || [])[i];
      if (M) { const L2 = ldrOf(st), me = g => keyOf(g) === st.party, base = st.party === 'DEM' ? C.byStart('DEM', st.by.t) : me(M.w) ? 50 + M.m : me(M.r) ? 50 - M.m : 46 - M.m / 2;
        const starLift = L2 && L2.craftOnly ? 2.0 : 0, floor = L2 && L2.id === 'mark_latham' ? 42 : st.by.t === 'h' ? 49.5 : 48.2;
        const m0 = +clamp(base + starLift + (st.party === 'ALP' ? -2 : 0) + (((seed >>> 0) % 1000) / 1000 - 0.5) * 2, floor, 60).toFixed(1); st.by.m0 = m0; st.by.m = m0; st.by.held = me(M.w); st.by.opp = keyOf(me(M.w) ? M.r : M.w); } }
    st.spot = pickSpots(st, pr);
    capErr(st); runPolls(st, true); st.poll0 = st.poll.seats; st.pollNat0 = st.poll.nat; histPush(st, 0); targetDue(st);
    return st;
  }

  // ---- the platform: five to eight policies chosen before the campaign. Each moves your vote in the kinds of seats it speaks to
  // (measures as in the sandbox’s leader traits, points per standard deviation), costs money on the promises ledger, and sits
  // well or badly with your party: on-brand policies lift caucus unity, off-brand ones cost it and land a little softer.
  const POLICIES = [
    { id: 'homes', st: 'supply+', n: 'Build 1.2 million homes', cat: 'Housing', cost: 10, d: 'A national housing build, with states paid per home approved.', fit: { ALP: 1, GRN: 0, LNP: 0 }, fx: [['rent', 0.5], ['young', 0.4], ['mstress', 0.3]] },
    { id: 'gearing', st: 'tax+', n: 'Wind back negative gearing', cat: 'Housing', cost: -8, d: 'Limit negative gearing to new builds from next July.', fit: { GRN: 1, ALP: 0, LNP: -1, ONP: -1, KAP: -1 }, fx: [['rent', 0.6], ['young', 0.5], ['hiinc', -0.5], ['inc', -0.3]], ex: 'firsthome' },
    { id: 'firsthome', st: 'buyers+', n: 'First-home deposit guarantee', cat: 'Housing', cost: 4, d: 'Buy with a 5% deposit and no mortgage insurance.', fit: { LNP: 1, ALP: 1, ONP: 0 }, fx: [['mort', 0.5], ['fam', 0.4], ['young', 0.3]], ex: 'gearing' },
    { id: 'taxcut', st: 'tax-', n: 'Income tax cuts', cat: 'Economy', cost: 18, d: 'Lower the middle tax rate and lift the top threshold.', fit: { LNP: 1, ALP: 0, ONP: 1, GRN: -1 }, fx: [['mort', 0.4], ['prof', 0.4], ['hiinc', 0.5]], ex: 'superprofits' },
    { id: 'superprofits', st: 'tax+', n: 'Super-profits tax on gas and mining', cat: 'Economy', cost: -12, d: 'A windfall levy on export gas and iron ore above a profit threshold.', fit: { GRN: 1, ALP: 0, LNP: -1, ONP: -1, KAP: -1 }, fx: [['lowinc', 0.4], ['young', 0.4], ['mine', -0.7], ['hiinc', -0.3]], ex: 'taxcut' },
    { id: 'smallbiz', st: 'smallbiz+', n: 'Instant asset write-off', cat: 'Economy', cost: 3, d: 'Small businesses write off equipment up to $30,000 straight away.', fit: { LNP: 1, DEM: 1, KAP: 1, ALP: 0 }, fx: [['tradie', 0.4], ['constr', 0.3], ['inc', 0.2]] },
    { id: 'bulkbill', st: 'spending+', n: 'Bulk-billing guarantee', cat: 'Health and care', cost: 8, d: 'Every GP visit bulk-billed for concession holders and children.', fit: { ALP: 1, GRN: 1, IND: 0 }, fx: [['old', 0.5], ['care', 0.4], ['lowinc', 0.4]] },
    { id: 'dental', st: 'spending+', n: 'Dental into Medicare', cat: 'Health and care', cost: 12, d: 'Basic dental care covered by Medicare, phased in over four years.', fit: { GRN: 1, ALP: 0, DEM: 1, LNP: -1 }, fx: [['lowinc', 0.6], ['old', 0.3], ['young', 0.3]] },
    { id: 'aged', st: 'spending+', n: 'Aged-care pay rise', cat: 'Health and care', cost: 6, d: 'A 15% pay rise for aged-care and disability workers.', fit: { ALP: 1, GRN: 1, IND: 0 }, fx: [['care', 0.5], ['old', 0.4]] },
    { id: 'childcare', st: 'spending+', n: 'Universal childcare', cat: 'Families', cost: 9, d: 'Three free days a week of childcare for every family.', fit: { ALP: 1, GRN: 1, IND: 1, LNP: -1 }, fx: [['fam', 0.7], ['prof', 0.3]] },
    { id: 'tafe', st: 'tafe+', n: 'Free TAFE and apprenticeships', cat: 'Skills', cost: 5, d: 'No fees for TAFE courses in areas of skill shortage.', fit: { ALP: 1, ONP: 0, LNP: 0, KAP: 1 }, fx: [['tradie', 0.5], ['cert', 0.5], ['young', 0.3]] },
    { id: 'hecs', st: 'spending+', n: 'Cut student debt by a fifth', cat: 'Skills', cost: 9, d: 'Wipe 20% off every HECS-HELP balance.', fit: { GRN: 1, ALP: 1, LNP: -1, ONP: -1 }, fx: [['help', 0.8], ['young', 0.5], ['deg', 0.2]] },
    { id: 'renewables', st: 'fossil-', n: 'Renewables superpower', cat: 'Energy', cost: 10, d: 'Transmission, storage and green-metals plants in the regions.', fit: { ALP: 1, GRN: 1, IND: 1, LNP: -1, ONP: -1 }, fx: [['deg', 0.5], ['young', 0.5], ['mine', -0.5]], ex: 'nuclear' },
    { id: 'nuclear', st: 'nuclear+', n: 'Nuclear power stations', cat: 'Energy', cost: 12, d: 'Seven nuclear plants on the sites of closing coal stations.', fit: { LNP: 1, ONP: 1, ALP: -1, GRN: -1, IND: -1 }, fx: [['mine', 0.4], ['farm', 0.2], ['deg', -0.5], ['young', -0.4]], ex: 'renewables' },
    { id: 'gasres', st: 'fossil+', n: 'Domestic gas reservation', cat: 'Energy', cost: 1, d: 'A share of all export gas set aside for Australian homes and factories.', fit: { ONP: 1, KAP: 1, LNP: 0, ALP: 0 }, fx: [['lab', 0.4], ['mstress', 0.3], ['mine', -0.3]] },
    { id: 'fuel', st: 'fuel+', n: 'Halve the fuel excise', cat: 'Cost of living', cost: 6, d: 'Cut fuel excise in half for twelve months.', fit: { LNP: 1, ONP: 1, KAP: 1, GRN: -1 }, fx: [['farm', 0.4], ['tradie', 0.4], ['mine', 0.3], ['deg', -0.2]] },
    { id: 'migration', st: 'migration+', n: 'Cut permanent migration', cat: 'Community', cost: 0, d: 'Lower the permanent intake to 130,000 a year.', fit: { ONP: 1, LNP: 0, KAP: 1, ALP: -1, GRN: -1, IND: -1 }, fx: [['old', 0.4], ['lab', 0.3], ['ovs', -0.6], ['lote', -0.5]] },
    { id: 'integrity', st: 'integrity+', n: 'Truth in political ads and donation caps', cat: 'Community', cost: 0, d: 'Caps on political donations and penalties for false advertising.', fit: { IND: 1, GRN: 1, DEM: 1, ALP: 0, LNP: -1 }, fx: [['deg', 0.4], ['hiinc', 0.2], ['norel', 0.2]] },
    { id: 'regions', st: 'regions+', n: 'Regional infrastructure fund', cat: 'Community', cost: 7, d: 'Roads, water and phone towers for country towns.', fit: { KAP: 1, LNP: 1, ONP: 1, ALP: 0 }, fx: [['farm', 0.5], ['mine', 0.3], ['unemp', 0.2]] },
    { id: 'defence', st: 'defence+', n: 'Defence spending to 3% of GDP', cat: 'Security', cost: 14, d: 'Lift defence spending to 3% of GDP within the decade.', fit: { LNP: 1, ONP: 1, ALP: 0, GRN: -1 }, fx: [['old', 0.3], ['chr', 0.2], ['young', -0.2]] }];
  // the stance each policy commits you to, in the campaign’s own stance system (see C.stanceNames)
  const STANCE_L = { 'fossil+': 'for coal and gas', 'fossil-': 'against coal and gas', 'tax+': 'for new taxes', 'tax-': 'against new taxes', 'spending+': 'for more spending', 'spending-': 'for spending restraint',
    'migration+': 'for lower migration', 'migration-': 'against migration cuts', 'supply+': 'for building more homes', 'supply-': 'against forcing new housing', 'border+': 'for tough borders', 'border-': 'for softer borders', 'rba+': 'for an independent Reserve Bank', 'rba-': 'for pressure on the Reserve Bank',
    'buyers+': 'for helping first-home buyers', 'buyers-': 'against first-home buyer schemes', 'smallbiz+': 'for the small-business write-off', 'smallbiz-': 'for capping the write-off', 'tafe+': 'for free TAFE', 'tafe-': 'against free TAFE for all',
    'fuel+': 'for cutting the fuel excise', 'fuel-': 'for keeping the fuel excise', 'integrity+': 'for donation caps', 'integrity-': 'against donation caps', 'regions+': 'for the regional fund', 'regions-': 'for moving regional money to the cities',
    'defence+': 'for higher defence spending', 'defence-': 'against a faster defence build-up', 'nuclear+': 'for nuclear power', 'nuclear-': 'against nuclear power' };
  const issOf = x => x ? x.slice(0, -1) : null;
  // two policies clash if one rules the other out, or they take opposite sides of the same issue
  function clashOf(p, ids) { const ps = POLICIES.filter(x => ids.includes(x.id) && x.id !== p.id); return ps.find(x => x.id === p.ex || x.ex === p.id || (p.st && x.st && issOf(p.st) === issOf(x.st) && p.st !== x.st)) || null; }
  const PLAT_K = 0.35, PLAT_MIN = 5, PLAT_MAX = 8, PLAT_FREE = 5, PLAT_PP = 4;
  const fitOf = (p, party) => (p.fit && p.fit[party] != null ? p.fit[party] : 0);
  function policiesFor(st) { return POLICIES.map(p => ({ ...p, fitK: fitOf(p, st.party), stL: p.st ? STANCE_L[p.st] : null })); }
  // the platform’s cost before you commit: unity, Political Power and the promises ledger
  function platformCost(st, ids) { const ps = POLICIES.filter(p => ids.includes(p.id)); let u = 0; ps.forEach(p => { const f = fitOf(p, st.party); u += f > 0 ? 1 : f < 0 ? -4 : 0; });
    return { u, pp: Math.max(0, ps.length - PLAT_FREE) * PLAT_PP, bn: ps.reduce((a, p) => a + p.cost, 0), n: ps.length }; }

  // ---- the ticket: a deputy and a treasurer (or shadow treasurer). Each brings their own sandbox traits at a third of their strength,
  // good and bad, nationally and in the seats each trait speaks to. The deputy steadies or unsettles the party room by faction,
  // the treasurer adds a point of Political Power a turn, and each can be sent out once the campaign starts.
  // Who you can pick: your leader’s usual ticket, the cards of your party you own, and running mates who have no card of their
  // own once you have won a campaign with them as deputy to the leader they usually serve.
  const TEAM_K = 0.33;
  const homeOf = n => { const APP = window.APP; if (!APP) return null; const s = APP.D.seats.find(x => x.mem === n || (APP.HELDBY || {})[x.n] === n); if (s) return s.st;
    const l = (APP.DATA.leaders || []).find(x => x.name === n), m = l && /\((NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\)/i.exec(l.seat || ''); if (m) return m[1].toUpperCase(); const sn = (APP.SENATE || []).find(x => x.n === n); return sn ? sn.st : null; };
  const LEAD_ONLY = ['hansonless', 'senate_only', 'revolving_door', 'no_pm'];   // traits about leading the party, which do not follow someone onto a ticket as deputy
  function traitsOf(n, party) { const T = window.TRAITS; if (!T) return []; const P = C.PARTIES[party] || {}; const ids = (T.A[n + '|' + (P.ldr || '')] || T.A[n] || []).filter(id => !LEAD_ONLY.includes(id)); return ids.map(id => T.L[id] ? { id, n: T.L[id][0], tier: T.L[id][1], nat: T.L[id][3] || 0, rules: T.L[id][4] || [] } : null).filter(Boolean); }
  const facKey = n => { const F = (window.APP && window.APP.FAC) || {}; return F[n] || (C.FACX || {})[n] || null; };
  function mateInfo(st, n, role) { const L = ldrOf(st), card = C.leaders.find(l => l.name === n), tr = traitsOf(n, st.party);
    const fx = [], nat = +(tr.reduce((a, t) => a + t.nat, 0) * TEAM_K).toFixed(2);
    tr.forEach(t => t.rules.forEach(([m, v]) => fx.push([m, +(v * TEAM_K).toFixed(2)])));
    let u = 0, uWhy = ''; if (role === 'dep') { const a = facKey(L.name), b = facKey(n); if (a && b) { u = a === b ? -2 : 2; uWhy = a === b ? 'Same faction as you: the other side feels shut out' : 'From the other faction: a balanced ticket'; } else { u = 1; uWhy = 'A steady deputy'; } }
    return { n, role, party: partyOf(n), card: card ? card.id : null, traits: tr.map(t => ({ n: t.n, tier: t.tier })), fx, nat, u, uWhy, home: homeOf(n), fac: facKey(n), pp: role === 'tre' ? 1 : 0 }; }
  // running mates with no card of their own, and the party they belong to (from the leaders they serve)
  function mateOnly() { const out = {}; C.leaders.forEach(l => (l.mates || []).forEach(m => { if (!C.leaders.some(x => x.name === m)) (out[m] = out[m] || { party: l.party, with: [] }).with.push(l); })); return out; }
  // each party’s sitting treasurer or economic spokesperson (re-checked 30 November 2026: Chalmers, Wilson, McKim, Joyce): the usual treasurer on every ticket, always open
  const TRE_USUAL = { ALP: 'Jim Chalmers', LNP: 'Tim Wilson', GRN: 'Nick McKim', ONP: 'Barnaby Joyce' };
  // everyone on a ticket has their own party, not the leader’s: a Coalition ticket is one Liberal and one National
  const PTY = { ALP: ['Labor', 'alp'], LIB: ['Liberal', 'coa'], NAT: ['Nationals', 'nat'], ONP: ['One Nation', 'on'], GRN: ['Greens', 'grn'], IND: ['Independent', 'ind'], KAP: ['Katter’s Australian', 'kap'], DEM: ['Democrats', 'dem'], OTH: ['Other', 'oth'] };
  const PTY_RAW = { ALP: 'ALP', LNP: 'LIB', COA: 'LIB', LIB: 'LIB', NAT: 'NAT', NATS: 'NAT', ON: 'ONP', ONP: 'ONP', GRN: 'GRN', IND: 'IND', KAP: 'KAP', DEM: 'DEM' };
  function partyOf(n) { const APP = window.APP || {}, nat = () => /^N_/.test(facKey(n) || ''); let k = null;
    const card = C.leaders.find(l => l.name === n);
    if (card) k = card.party === 'LNP' ? (card.sb === 'Nationals' ? 'NAT' : 'LIB') : card.party;
    else { const seat = APP.D && APP.D.seats.find(x => x.mem === n), sen = (APP.SENATE || []).find(x => x.n === n); k = PTY_RAW[seat ? seat.inc : sen ? sen.k : null] || null;
      if (k === 'LIB' && nat()) k = 'NAT';
      if (!k) { const o = mateOnly()[n]; if (o) k = o.party === 'LNP' ? (nat() ? 'NAT' : 'LIB') : (PTY[o.party] ? o.party : PTY_RAW[o.party] || null); } }
    k = PTY[k] ? k : 'OTH'; return { k, n: PTY[k][0], col: 'var(--' + PTY[k][1] + ')' }; }
  const isNat = n => partyOf(n).k === 'NAT';
  const isLegend = L => !!(L && (L.vaultOnly || L.secretVault || L.craftOnly));
  // Coalition rule: the deputy is always from the other party, the treasurer always from the leader’s own. Nationals leaders' usual treasurer is Bridget McKenzie
  // (a legend keeps their own era’s same-party mate instead).
  const TRE_NAT = 'Bridget McKenzie';
  function treUsual(L) { if (!L) return null; if (L.party !== 'LNP') return TRE_USUAL[L.party] || null;
    const nat = L.sb === 'Nationals', same = (L.mates || []).filter(n => n !== L.name && isNat(n) === nat), dflt = nat ? TRE_NAT : TRE_USUAL.LNP, dep = coalitionMate(L);
    return (isLegend(L) ? same.concat(dflt) : [dflt].concat(same)).find(n => n !== L.name && n !== dep) || null; }
  // who may fill which job: on a Coalition ticket the deputy must come from the other party and the treasurer from the leader’s own
  function roleOk(L, n, role) { if (!L || L.party !== 'LNP' || !n) return true; const nat = L.sb === 'Nationals'; return role === 'dep' ? isNat(n) !== nat : isNat(n) === nat; }
  function teamPool(st, owned, mates) { const L = ldrOf(st), MO = mateOnly(), seen = new Set(), out = [];
    const add = (n, how) => { if (!n || n === L.name || seen.has(n) || /^No /.test(n)) return; seen.add(n); const card = (C.leaders.find(l => l.name === n) || {}).id || null;
      // today’s challenge is the same for everyone, so nobody’s Binder decides who they can pick
      const lock = st.daily ? false : how === 'card' ? !(owned && owned[card]) : how === 'mate' ? !(mates && mates[n]) : false;
      const why = how === 'card' ? 'Collect this card in the Binder' : how === 'mate' ? `Win a campaign as ${MO[n].with.map(x => x.name).join(' or ')} with ${n} as deputy` : '';
      out.push({ n, def: how === 'def', how, card, lock, why, dep: mateInfo(st, n, 'dep'), tre: mateInfo(st, n, 'tre') }); };
    const cm = coalitionMate(L); if (cm) add(cm, 'def');
    (L.mates || []).forEach(n => add(n, 'def'));
    const ut0 = treUsual(L); if (ut0) add(ut0, 'def');
    out.forEach(x => { x.utre = x.n === ut0; });
    { const ud = out.find(x => x.def && !x.utre) || out.find(x => x.def); if (ud) ud.udep = true; }
    Object.entries(MO).forEach(([n, o]) => { if (o.party === st.party) add(n, 'mate'); });
    C.leaders.forEach(l => { if (l.party === st.party && !l.vaultOnly && !l.secretVault) add(l.name, 'card'); });
    // a ticket needs two people: if fewer than two are open, the party’s first cards stand in until you collect more
    let open = out.filter(x => !x.lock).length; out.forEach(x => { if (open < 2 && x.lock && x.how === 'card') { x.lock = false; x.how = 'stand'; x.why = ''; open++; } });
    return out.sort((a, b) => a.lock - b.lock || b.def - a.def); }
  // a won campaign unlocks the running mate who stood beside you, if they have no card of their own
  function mateUnlock(st) { if (!st.team || !st.team.dep || !st.result) return null; const L = ldrOf(st), MO = mateOnly(), won = (st.tier && st.tier.k === 0) || st.result.gov === st.party;
    if (!won || !MO[st.team.dep] || !(L.mates || []).includes(st.team.dep)) return null;
    try { const ck = 'es2028_campaign_cards_v1', raw = JSON.parse(localStorage.getItem(ck) || '{}') || {}; raw.mates = raw.mates && typeof raw.mates === 'object' ? raw.mates : {};
      if (raw.mates[st.team.dep]) return null; raw.mates[st.team.dep] = Date.now(); localStorage.setItem(ck, JSON.stringify(raw)); return st.team.dep; } catch (e) { return null; } }
  // each party’s most likely platform: what it would actually take to an election (clashes and the Power budget checked, topped up with on-brand picks)
  const LIKELY = { ALP: ['homes', 'firsthome', 'bulkbill', 'tafe', 'hecs', 'renewables'], LNP: ['nuclear', 'fuel', 'firsthome', 'gasres', 'defence', 'smallbiz'],
    NAT: ['regions', 'nuclear', 'fuel', 'gasres', 'smallbiz'], ONP: ['migration', 'nuclear', 'fuel', 'gasres', 'taxcut', 'regions'],
    GRN: ['gearing', 'superprofits', 'dental', 'childcare', 'hecs', 'renewables'], IND: ['integrity', 'renewables', 'childcare', 'homes', 'bulkbill'],
    KAP: ['regions', 'gasres', 'fuel', 'migration', 'smallbiz', 'tafe'], DEM: ['integrity', 'renewables', 'dental', 'smallbiz', 'tafe'] };
  function likelyPlatform(st, party, nat, budget) { party = party || st.party; const out = [], has = id => POLICIES.some(p => p.id === id);
    (LIKELY[nat ? 'NAT' : party] || []).forEach(id => { const p = POLICIES.find(x => x.id === id); if (has(id) && !clashOf(p, out) && out.length < PLAT_MAX) out.push(id); });
    POLICIES.slice().sort((a, b) => fitOf(b, party) - fitOf(a, party) || b.fx.reduce((t, [, v]) => t + v, 0) - a.fx.reduce((t, [, v]) => t + v, 0))
      .forEach(p => { if (out.length < PLAT_MIN && fitOf(p, party) >= 0 && !out.includes(p.id) && !clashOf(p, out)) out.push(p.id); });
    if (budget !== false) while (out.length > PLAT_MIN && platformCost(st, out).pp > st.pp) out.pop();
    return out; }
  // the card’s usual ticket: its running mates as deputy, the party’s treasurer (or economic spokesperson) as treasurer
  function likelyTeam(st, pool) { const L = ldrOf(st), open = n => pool.some(x => x.n === n && !x.lock), us = [coalitionMate(L)].concat(L.mates || []).filter(n => n && n !== L.name && open(n)), ut = treUsual(L), ok = r => n => roleOk(L, n, r);
    const free = pool.filter(x => !x.lock).map(x => x.n), dep = us.filter(ok('dep')).find(n => n !== ut) || us.filter(ok('dep'))[0] || free.filter(ok('dep'))[0] || null;
    const tre = (ut && ut !== L.name && open(ut) && ut !== dep && roleOk(L, ut, 'tre') ? ut : null) || us.filter(ok('tre')).find(n => n !== dep) || free.filter(ok('tre')).find(n => n !== dep) || (L.party === 'LNP' ? null : dep); return { dep, tre }; }
  // a mid-campaign reshuffle: once per campaign, swap your deputy or treasurer. The swap itself is a bad day of press
  // (Political Power, unity, momentum and a national dip); the newcomer’s traits replace the outgoing one’s from the next projection,
  // and a new deputy’s faction balance replaces the old one’s. Dropping someone from your usual ticket costs extra in the party room.
  const RESHUFFLE = { pp: 8, u: -4, m: -2, o: -0.2, usual: -2 };
  function reshuffle(st, role, n, owned, mates) { if (st.phase !== 'CAMPAIGN' || st.reshuffled || !st.team || (role !== 'dep' && role !== 'tre')) return null;
    if (st.pp < RESHUFFLE.pp) return null; const L = ldrOf(st), old = st.team[role]; if (!n || n === old || n === L.name) return null;
    const pool = teamPool(st, owned, mates); if (!pool.some(x => x.n === n && !x.lock) || !roleOk(L, n, role)) return null;
    const usual = (L.mates || []).includes(old) || treUsual(L) === old;
    const fx = apply(st, { pp: -RESHUFFLE.pp, u: RESHUFFLE.u + (usual ? RESHUFFLE.usual : 0), m: RESHUFFLE.m, o: RESHUFFLE.o }, { gaffe: true });
    const T = st.team, both = T.dep === T.tre;
    if (role === 'dep') { const was = mateInfo(st, old, 'dep'), now = mateInfo(st, n, 'dep'); const du = now.u - was.u; if (du) { st.unity = clamp(st.unity + du, 0, 100); fx.push(['Faction balance', du, du > 0, 'u']); } T.dep = n; T.depSt = now.home; }
    else { T.tre = n; T.treSt = mateInfo(st, n, 'tre').home; }
    // traits: one person in both jobs counts once
    const d = mateInfo(st, T.dep, 'dep'), t = T.tre === T.dep ? { fx: [], nat: 0 } : mateInfo(st, T.tre, 'tre');
    T.fx = { dep: d.fx, tre: t.fx }; T.nat = +(d.nat + t.nat).toFixed(2);
    T.syn = ticketSynergy(st, T.dep, T.tre);
    st.reshuffled = { role, out: old, in: n, turn: st.turn, both };
    const pr = project(st); st.seats = pr.seats; st.nat = pr.nat; st.central = pr.central; save(st);
    return { fx, out: old, in: n, role, usual }; }
  // ---- ticket synergies & anti-synergies: structural bonuses/penalties plus iconic Australian leader pairings
  function ticketSynergy(st, depName, treName) {
    if (!st || !depName || !treName) return [];
    const L = ldrOf(st); if (!L) return [];
    const d = mateInfo(st, depName, 'dep'), t = treName === depName ? d : mateInfo(st, treName, 'tre');
    const lHome = homeOf(L.name), lFac = facKey(L.name), lPty = partyOf(L.name).k;
    const ticket = [L.name, depName, treName];
    const has = n => ticket.includes(n);
    const hasPair = (a, b) => has(a) && has(b);
    const out = [];
    let hasFeud = false;
    const addFeud = item => { hasFeud = true; out.push(item); };

    // 1. Broad Church / Coalition Compact
    if (st.party === 'LNP' && d.party.k !== lPty && ((lHome && d.home && lHome !== d.home) || (d.home && t.home && d.home !== t.home))) {
      out.push({ id: 'coalition_compact', name: 'Coalition compact', kind: 'good',
        desc: 'Liberal and Nationals wings paired across states.',
        fxLabel: '+2 launch unity, +0.18 rural & +0.15 outer metro',
        launchU: 2, r: { RUR: 0.18, OUT: 0.15 } });
    } else if (st.party === 'ALP' && lFac && d.fac && lFac !== d.fac) {
      out.push({ id: 'broad_church', name: 'Broad church balance', kind: 'good',
        desc: 'Left and Right share the front two spots.',
        fxLabel: '+2 launch unity, +0.15 inner & +0.18 outer metro',
        launchU: 2, r: { IN: 0.15, OUT: 0.18 } });
    }
    // 2. Economic Heavyweights
    const econCred = t.traits.some(tr => /econom|credib|budget|treasur|fiscal/i.test(tr.n)) || treUsual(L) === treName;
    if (econCred) {
      out.push({ id: 'econ_heavy', name: 'Economic heavyweights', kind: 'good',
        desc: `${treName} anchors economic credibility.`,
        fxLabel: '+0.18 outer metro, −3 PP & 20% ledger trim on economic statement',
        r: { OUT: 0.18 }, treDisc: 3, treTrim: 0.20 });
    }
    // 3. National Reach (multi-state ticket)
    const homes = [...new Set([lHome, d.home, t.home].filter(Boolean))];
    const extraStates = [d.home, t.home].filter((h, idx, arr) => h && h !== lHome && arr.indexOf(h) === idx);
    if (homes.length >= 3 || (extraStates.length >= 1 && homes.some(h => !['NSW', 'VIC'].includes(h)))) {
      const sFx = {}; extraStates.forEach(h => { sFx[h] = 0.25; });
      out.push({ id: 'national_reach', name: 'National reach', kind: 'good',
        desc: `Ticket spans ${homes.join(', ')}.`,
        fxLabel: `${extraStates.length ? `+0.25 in ${extraStates.join(' & ')}, ` : ''}−2 PP on deputy road trip`,
        s: sFx, depDisc: 2 });
    }

    // ---- Party-specific & iconic leader pairings ----
    if (st.party === 'ALP') {
      if (hasPair('Bob Hawke', 'Paul Keating')) {
        out.push({ id: 'hawke_keating', name: 'Hawke–Keating reform engine', kind: 'good',
          desc: 'Populist warmth paired with razor-sharp economic authority.',
          fxLabel: '+0.25 outer metro, +0.20 inner metro, −2 PP on economic statement',
          r: { OUT: 0.25, IN: 0.20 }, treDisc: 2 });
        out.push({ id: 'kirribilli_tension', name: 'Kirribilli tension', kind: 'warn',
          desc: 'Two towering egos eyeing the top job keep the caucus on edge.',
          fxLabel: '−3 launch unity',
          launchU: -3 });
      }
      if (hasPair('John Curtin', 'Ben Chifley')) {
        out.push({ id: 'curtin_chifley', name: 'Wartime partnership', kind: 'good',
          desc: 'Curtin and Chifley project unmatched institutional steadiness.',
          fxLabel: '+4 launch unity, +0.20 provincial & +0.15 outer metro',
          launchU: 4, r: { PROV: 0.20, OUT: 0.15 } });
      }
      if (hasPair('Gough Whitlam', 'Lance Barnard')) {
        out.push({ id: 'whitlam_barnard', name: 'The duumvirate', kind: 'good',
          desc: 'Whitlam and Barnard move as a fast, disciplined reform blitz.',
          fxLabel: '+4 starting Political Power, +0.20 inner metro',
          launchPP: 4, r: { IN: 0.20 } });
      }
      if (hasPair('Anthony Albanese', 'Penny Wong')) {
        out.push({ id: 'albo_wong', name: 'Senate–House anchor', kind: 'good',
          desc: 'Albanese and Wong project calm seniority across the frontbench.',
          fxLabel: '+2 launch unity, +0.18 inner metro & +0.20 in SA',
          launchU: 2, r: { IN: 0.18 }, s: { SA: 0.20 } });
      }
      if (hasPair('Julia Gillard', 'Wayne Swan') && !has('Kevin Rudd')) {
        out.push({ id: 'gillard_swan', name: 'Steady hand at Treasury', kind: 'good',
          desc: 'Gillard and Swan run a tight, disciplined parliamentary machine.',
          fxLabel: '+2 launch unity, −2 PP on economic statement',
          launchU: 2, treDisc: 2 });
      }
      if (hasPair('Jim Chalmers', 'Paul Keating')) {
        out.push({ id: 'keating_protege', name: 'Treasury lineage', kind: 'good',
          desc: 'Master and protege sharpen Labor’s economic narrative.',
          fxLabel: '+0.22 outer metro, −3 PP on economic statement',
          r: { OUT: 0.22 }, treDisc: 3 });
      }
      const premiers = { 'Daniel Andrews': 'VIC', 'Mark McGowan': 'WA', 'Annastacia Palaszczuk': 'QLD', 'Peter Malinauskas': 'SA', 'Chris Minns': 'NSW', 'Roger Cook': 'WA' };
      const matchedPrem = [...new Set(ticket.filter(n => premiers[n]))];
      if (matchedPrem.length >= 2) {
        const stList = [...new Set(matchedPrem.map(n => premiers[n]))];
        const sFx = {}; stList.forEach(h => { sFx[h] = 0.22; });
        out.push({ id: 'state_juggernaut', name: 'State machine juggernaut', kind: 'good',
          desc: 'Battle-tested Labor premiers bring ruthless campaign discipline.',
          fxLabel: `+3 starting Political Power, +0.22 in ${stList.join(' & ')}`,
          launchPP: 3, s: sFx });
      }
      if (hasPair('Kevin Rudd', 'Julia Gillard')) {
        addFeud({ id: 'rudd_gillard', name: 'Rudd–Gillard civil war', kind: 'warn',
          desc: 'The ghosts of 2010–2013 hang over every press conference and caucus room.',
          fxLabel: '−6 launch unity, −0.22 outer metro & −0.18 provincial',
          launchU: -6, r: { OUT: -0.22, PROV: -0.18 } });
      }
      if (hasPair('Kevin Rudd', 'Bill Shorten')) {
        addFeud({ id: 'rudd_shorten', name: 'Faceless-men grudge', kind: 'warn',
          desc: 'Old leadership-spill scars keep the Right and the leader’s office at war.',
          fxLabel: '−4 launch unity, +2 PP on deputy road trip',
          launchU: -4, depDisc: -2 });
      }
      if (hasPair('Anthony Albanese', 'Bill Shorten')) {
        addFeud({ id: 'albo_shorten', name: '2013 leadership rivalry', kind: 'warn',
          desc: 'Two former rivals for the Labor crown keep factional tensions simmering.',
          fxLabel: '−3 launch unity, −0.12 outer metro',
          launchU: -3, r: { OUT: -0.12 } });
      }
      if (hasPair('Kevin Rudd', 'Stephen Conroy')) {
        addFeud({ id: 'rudd_conroy', name: 'Factional bad blood', kind: 'warn',
          desc: 'Deep bitterness from the Rudd era poisons cabinet discipline.',
          fxLabel: '−4 launch unity',
          launchU: -4 });
      }
      if (hasPair('Anthony Albanese', 'Tanya Plibersek')) {
        out.push({ id: 'albo_plibersek', name: 'Inner-Sydney Left rivalry', kind: 'warn',
          desc: 'Neighbouring Sydney Left heavyweights crowd the same progressive turf.',
          fxLabel: '−2 launch unity, −0.15 rural',
          launchU: -2, r: { RUR: -0.15 } });
      }
      if (hasPair('Paul Keating', 'Gough Whitlam')) {
        out.push({ id: 'keating_whitlam', name: 'Clash of Labor titans', kind: 'warn',
          desc: 'Two larger-than-life visionaries compete for the microphone.',
          fxLabel: '−3 launch unity, +2 PP on economic statement',
          launchU: -3, treDisc: -2 });
      }
    } else if (st.party === 'LNP') {
      if (hasPair('John Howard', 'Peter Costello')) {
        out.push({ id: 'howard_costello', name: 'Howard–Costello economy', kind: 'good',
          desc: 'Surplus-era economic authority reassures mortgage-belt suburbs.',
          fxLabel: '+0.25 outer metro, −3 PP on economic statement',
          r: { OUT: 0.25 }, treDisc: 3 });
        out.push({ id: 'costello_succession', name: 'Succession friction', kind: 'warn',
          desc: 'Unresolved handover whispers nag at the party room.',
          fxLabel: '−2 launch unity',
          launchU: -2 });
      }
      if (hasPair('John Howard', 'Tim Fischer') || hasPair('John Howard', 'John Anderson')) {
        out.push({ id: 'howard_fischer', name: 'Country–city bedrock', kind: 'good',
          desc: 'A classic Coalition partnership bridging metropolitan suburbs and the bush.',
          fxLabel: '+3 launch unity, +0.25 rural & +0.15 outer metro',
          launchU: 3, r: { RUR: 0.25, OUT: 0.15 } });
      }
      if (hasPair('Robert Menzies', 'John McEwen')) {
        out.push({ id: 'menzies_mcewen', name: 'Founding Coalition titans', kind: 'good',
          desc: 'Post-war Coalition stability anchors both city and country seats.',
          fxLabel: '+4 launch unity, +0.20 rural & +0.18 inner metro',
          launchU: 4, r: { RUR: 0.20, IN: 0.18 } });
      }
      if (hasPair('Robert Menzies', 'Harold Holt')) {
        out.push({ id: 'menzies_holt', name: 'Smooth Liberal succession', kind: 'good',
          desc: 'Mentor and heir present an effortless, confident Liberal front.',
          fxLabel: '+3 launch unity, +0.20 inner metro',
          launchU: 3, r: { IN: 0.20 } });
      }
      if (hasPair('Malcolm Fraser', 'Doug Anthony')) {
        out.push({ id: 'fraser_anthony', name: 'Rural powerhouse', kind: 'good',
          desc: 'A formidable country-minded Coalition command.',
          fxLabel: '+2 launch unity, +0.25 rural & +0.15 provincial',
          launchU: 2, r: { RUR: 0.25, PROV: 0.15 } });
      }
      if (hasPair('Gladys Berejiklian', 'John Barilaro')) {
        out.push({ id: 'nsw_coa_machine', name: 'NSW Coalition machine', kind: 'good',
          desc: 'Macquarie Street’s city–bush partnership mobilises New South Wales.',
          fxLabel: '+0.30 in NSW, +2 starting Political Power',
          s: { NSW: 0.30 }, launchPP: 2 });
      }
      if (hasPair('Josh Frydenberg', 'Julie Bishop') || hasPair('Josh Frydenberg', 'Matt Kean')) {
        out.push({ id: 'blue_ribbon_revival', name: 'Blue-ribbon revival', kind: 'good',
          desc: 'Moderate star power helps win back teal-belt voters.',
          fxLabel: '+0.25 inner metro',
          r: { IN: 0.25 } });
      }
      if (hasPair('Scott Morrison', 'Josh Frydenberg')) {
        out.push({ id: 'morrison_frydenberg', name: 'JobKeeper frontbench', kind: 'good',
          desc: 'Morrison and Frydenberg run a disciplined suburban-focused campaign.',
          fxLabel: '+0.20 outer metro, −2 PP on economic statement',
          r: { OUT: 0.20 }, treDisc: 2 });
      }
      if (hasPair('Tony Abbott', 'Scott Morrison')) {
        addFeud({ id: 'abbott_morrison', name: 'Cabinet backstabbing', kind: 'warn',
          desc: 'Old cabinet rivalries turn every huddle into a turf war.',
          fxLabel: '−5 launch unity, −0.15 outer metro',
          launchU: -5, r: { OUT: -0.15 } });
      }
      if (hasPair('Peter Dutton', 'Scott Morrison')) {
        addFeud({ id: 'dutton_morrison', name: '2018 spill fallout', kind: 'warn',
          desc: 'The challenger who triggered the spill and the rival who took the prize.',
          fxLabel: '−5 launch unity, −0.18 inner metro',
          launchU: -5, r: { IN: -0.18 } });
      }
      if (hasPair('Tony Abbott', 'Julie Bishop')) {
        addFeud({ id: 'abbott_bishop', name: '2015 spill scars', kind: 'warn',
          desc: 'Deep mistrust between the conservative leader and moderate deputy leaks to the press.',
          fxLabel: '−4 launch unity, −0.15 inner metro',
          launchU: -4, r: { IN: -0.15 } });
      }
      if (hasPair('Peter Dutton', 'Julie Bishop')) {
        addFeud({ id: 'dutton_bishop', name: 'WA moderate freeze-out', kind: 'warn',
          desc: '2018 ballot bitterness leaves moderate Liberals alienated.',
          fxLabel: '−4 launch unity, −0.18 inner metro',
          launchU: -4, r: { IN: -0.18 } });
      }
      if (hasPair('Tony Abbott', 'Christopher Pyne')) {
        addFeud({ id: 'abbott_pyne', name: 'Factional oil and water', kind: 'warn',
          desc: 'Hardline conservatives and South Australian moderates openly undercut each other.',
          fxLabel: '−4 launch unity',
          launchU: -4 });
      }
      if (hasPair('John Gorton', 'John McEwen')) {
        addFeud({ id: 'gorton_mcewen', name: 'Coalition veto clash', kind: 'warn',
          desc: 'Black Jack’s iron grip collides with Gorton’s centralist instincts.',
          fxLabel: '−4 launch unity, −0.15 rural',
          launchU: -4, r: { RUR: -0.15 } });
      }
      if (has('Joh Bjelke-Petersen') && ticket.some(n => partyOf(n).k === 'LIB')) {
        addFeud({ id: 'joh_for_canberra', name: 'Joh for Canberra backlash', kind: 'warn',
          desc: 'Bjelke-Petersen’s crusade splits metropolitan Liberals wide open.',
          fxLabel: '−5 launch unity, −0.25 inner metro',
          launchU: -5, r: { IN: -0.25 } });
      }
      if (hasPair('Matt Canavan', 'Matt Kean') || hasPair('Tony Abbott', 'Matt Kean') || hasPair('Peter Dutton', 'Matt Kean')) {
        addFeud({ id: 'coalition_climate_war', name: 'Climate wars revival', kind: 'warn',
          desc: 'Coal-country champions and climate moderates clash publicly over energy policy.',
          fxLabel: '−4 launch unity, −0.18 inner metro',
          launchU: -4, r: { IN: -0.18 } });
      }
      if (hasPair('Michael McCormack', 'David Littleproud') || hasPair('Michael McCormack', 'Matt Canavan')) {
        addFeud({ id: 'nats_turf_war', name: 'Nationals leadership friction', kind: 'warn',
          desc: 'Rival Nationals factions pull the bush campaign in opposite directions.',
          fxLabel: '−3 launch unity, −0.15 rural',
          launchU: -3, r: { RUR: -0.15 } });
      }
      if (hasPair('Angus Taylor', 'Sussan Ley')) {
        out.push({ id: 'taylor_ley', name: 'Post-2025 shadow rivalry', kind: 'warn',
          desc: 'Competing visions for the Liberal rebuild keep the party room edgy.',
          fxLabel: '−3 launch unity',
          launchU: -3 });
      }
    } else if (st.party === 'GRN') {
      if (hasPair('Bob Brown', 'Christine Milne')) {
        out.push({ id: 'brown_milne', name: 'Tasmanian founders', kind: 'good',
          desc: 'Environmental movement pioneers rally the Greens heartland.',
          fxLabel: '+3 launch unity, +0.30 in TAS & +0.18 inner metro',
          launchU: 3, s: { TAS: 0.30 }, r: { IN: 0.18 } });
      }
      const bandtMcm = hasPair('Adam Bandt', 'Max Chandler-Mather');
      if (bandtMcm) {
        out.push({ id: 'bandt_mcm', name: 'Brisbane–Melbourne housing blitz', kind: 'good',
          desc: 'Relentless renter-focused campaigning fires up inner-city youth.',
          fxLabel: '+0.25 inner metro, +2 starting Political Power',
          r: { IN: 0.25 }, launchPP: 2 });
      }
      if (hasPair('Adam Bandt', 'Larissa Waters')) {
        out.push({ id: 'bandt_waters', name: 'Parliamentary cohesion', kind: 'good',
          desc: 'Experienced House and Senate leadership keeps the party room tight.',
          fxLabel: '+3 launch unity, +0.20 in QLD',
          launchU: 3, s: { QLD: 0.20 } });
      }
      const grnHouse = ['Adam Bandt', 'Max Chandler-Mather', 'Elizabeth Watson-Brown'];
      const hasGrnHouse = grnHouse.some(has);
      if (hasGrnHouse && !bandtMcm && treName !== depName && homes.length >= 2) {
        out.push({ id: 'grn_ground_game', name: 'Grassroots ground game', kind: 'good',
          desc: 'Lower-house campaigners paired with Senate reach lift inner-city turnouts.',
          fxLabel: '+0.18 inner metro, −2 PP on deputy road trip',
          r: { IN: 0.18 }, depDisc: 2 });
      }
      if (!hasGrnHouse && treName !== depName) {
        out.push({ id: 'grn_senate_echo', name: 'Senate-only echo chamber', kind: 'warn',
          desc: 'Without a House campaigner on the ticket, lower-house target seats are harder to crack.',
          fxLabel: '−0.15 inner metro, +2 PP on deputy road trip',
          r: { IN: -0.15 }, depDisc: -2 });
      }
      if (hasPair('Richard Di Natale', 'Max Chandler-Mather') || hasPair('Richard Di Natale', 'Mehreen Faruqi') || hasPair('Christine Milne', 'Max Chandler-Mather')) {
        addFeud({ id: 'grn_purity_rift', name: 'Pragmatist–activist split', kind: 'warn',
          desc: 'Establishment Greens and insurgent activists clash over campaign strategy.',
          fxLabel: '−3 launch unity, −0.15 inner metro',
          launchU: -3, r: { IN: -0.15 } });
      }
    } else if (st.party === 'ONP') {
      if (hasPair('Pauline Hanson', 'Barnaby Joyce')) {
        out.push({ id: 'hanson_joyce', name: 'Bush populist double-act', kind: 'good',
          desc: 'Two headline magnets dominate regional talkback and country halls.',
          fxLabel: '+0.28 rural & +0.18 provincial',
          r: { RUR: 0.28, PROV: 0.18 } });
        out.push({ id: 'hanson_joyce_ego', name: 'Two alphas on one bus', kind: 'warn',
          desc: 'Neither leader takes direction easily, rattling party discipline.',
          fxLabel: '−3 launch unity',
          launchU: -3 });
      }
      if (hasPair('Pauline Hanson', 'Malcolm Roberts')) {
        out.push({ id: 'hanson_roberts', name: 'Queensland base loyalists', kind: 'good',
          desc: 'Disciplined Senate backing keeps the One Nation core locked in.',
          fxLabel: '+2 launch unity, +0.25 in QLD',
          launchU: 2, s: { QLD: 0.25 } });
      }
      if (hasPair('Pauline Hanson', 'Mark Latham')) {
        addFeud({ id: 'hanson_latham', name: 'Explosive fallout', kind: 'warn',
          desc: 'Volatile egos and scorched-earth history trigger constant media fires.',
          fxLabel: '−5 launch unity, −0.20 outer metro',
          launchU: -5, r: { OUT: -0.20 } });
      }
      if (hasPair('Cory Bernardi', 'Mark Latham')) {
        addFeud({ id: 'bernardi_latham', name: 'Culture-war overload', kind: 'warn',
          desc: 'All outrage and no regional ground game alienates undecided voters.',
          fxLabel: '−3 launch unity, −0.18 provincial',
          launchU: -3, r: { PROV: -0.18 } });
      }
      if (!has('Pauline Hanson')) {
        out.push({ id: 'onp_no_hanson', name: 'Hanson-free One Nation', kind: 'warn',
          desc: 'Running One Nation without its founder on the ticket confuses loyal voters.',
          fxLabel: '−3 launch unity, −0.20 rural & −0.18 in QLD',
          launchU: -3, r: { RUR: -0.20 }, s: { QLD: -0.18 } });
      }
    } else if (st.party === 'IND') {
      const teals = ['Zali Steggall', 'Allegra Spender', 'Monique Ryan', 'Zoe Daniel'];
      if (treName !== depName && [...new Set(ticket.filter(n => teals.includes(n)))].length >= 2) {
        out.push({ id: 'teal_wave', name: 'Teal-belt network', kind: 'good',
          desc: 'Coordinated community independents amplify momentum across blue-ribbon suburbs.',
          fxLabel: '+0.24 inner metro, +2 starting Political Power',
          r: { IN: 0.24 }, launchPP: 2 });
      }
      if (hasPair('Cathy McGowan', 'Helen Haines')) {
        out.push({ id: 'indi_playbook', name: 'The Indi playbook', kind: 'good',
          desc: 'Kitchen-table organising brings proven regional independent appeal.',
          fxLabel: '+3 launch unity, +0.28 rural & +0.25 in VIC',
          launchU: 3, r: { RUR: 0.28 }, s: { VIC: 0.25 } });
      }
      if (hasPair('Malcolm Turnbull', 'Simon Holmes à Court')) {
        out.push({ id: 'turnbull_shac', name: 'Climate 200 war chest', kind: 'good',
          desc: 'High-profile backing supercharges fundraising and metropolitan media reach.',
          fxLabel: '+4 starting Political Power, +0.20 inner metro',
          launchPP: 4, r: { IN: 0.20 } });
      }
      if (has('Simon Holmes à Court')) {
        out.push({ id: 'ind_funding_spotlight', name: 'Donor-backed attack line', kind: 'warn',
          desc: 'Rivals paint the movement as centrally funded rather than grassroots.',
          fxLabel: '−0.18 rural & −0.12 outer metro',
          r: { RUR: -0.18, OUT: -0.12 } });
      }
      if (has('Malcolm Turnbull') && (has('Cathy McGowan') || has('Helen Haines'))) {
        addFeud({ id: 'ind_ex_pm_clash', name: 'Harbourside vs country split', kind: 'warn',
          desc: 'A former Liberal prime minister sits awkwardly beside regional grassroots independents.',
          fxLabel: '−3 launch unity, −0.15 rural',
          launchU: -3, r: { RUR: -0.15 } });
      }
    } else if (st.party === 'KAP') {
      if (hasPair('Bob Katter', 'Robbie Katter')) {
        out.push({ id: 'katter_dynasty', name: 'North Queensland dynasty', kind: 'good',
          desc: 'Father-and-son bush machine owns the Kennedy corridor.',
          fxLabel: '+3 launch unity, +0.35 rural & +0.30 in QLD',
          launchU: 3, r: { RUR: 0.35 }, s: { QLD: 0.30 } });
      }
    } else if (st.party === 'DEM') {
      if (hasPair('Don Chipp', 'Natasha Stott Despoja')) {
        out.push({ id: 'dem_torch', name: 'Keep the bastards honest', kind: 'good',
          desc: 'Founder and modern reformer revive the Democrats’ cross-generational appeal.',
          fxLabel: '+3 launch unity, +0.22 inner metro & +0.25 in SA',
          launchU: 3, r: { IN: 0.22 }, s: { SA: 0.25 } });
      }
    }

    // 4. Factional Lock-in (ALP/LNP all three from exact same faction)
    const lockIn = (st.party === 'ALP' || st.party === 'LNP') && lFac && d.fac && t.fac && lFac === d.fac && lFac === t.fac;
    if (lockIn) {
      out.push({ id: 'factional_lockin', name: 'Factional lock-in', kind: 'warn',
        desc: 'Leader, deputy and treasurer all hail from the same wing.',
        fxLabel: '−3 launch unity, −0.15 outer metro',
        launchU: -3, r: { OUT: -0.15 } });
    }
    // 5. Disciplined Frontbench / Coordinated Ticket (suppressed if the ticket has an active personal feud)
    const netTrait = (d.nat || 0) + (treName === depName ? 0 : (t.nat || 0));
    if (!lockIn && !hasFeud && treName !== depName && (netTrait >= 0 || !['ALP', 'LNP'].includes(st.party))) {
      out.push({ id: 'disciplined_front', name: ['ALP', 'LNP'].includes(st.party) ? 'Disciplined frontbench' : 'Coordinated ticket', kind: 'good',
        desc: 'Distinct deputy and economic lead pulling in the same direction.',
        fxLabel: '+3 starting Political Power, +1 launch unity',
        launchPP: 3, launchU: 1 });
    }
    // 6. General structural anti-synergies (warn)
    if (treName === depName) {
      out.push({ id: 'stretched_thin', name: 'Stretched thin', kind: 'warn',
        desc: `${depName} is pulling double duty as deputy and economic lead.`,
        fxLabel: '−2 launch unity, +3 PP on deputy & economic statements',
        launchU: -2, depDisc: -3, treDisc: -3 });
    }
    if (homes.length === 1 && lHome && d.home === lHome && t.home === lHome) {
      out.push({ id: 'one_state_bubble', name: 'One-state bubble', kind: 'warn',
        desc: `The entire leadership ticket comes from ${lHome}.`,
        fxLabel: '−0.12 rural & −0.12 provincial',
        r: { RUR: -0.12, PROV: -0.12 } });
    }
    if (st.party === 'LNP' && d.party.k === lPty) {
      out.push({ id: 'coalition_rift', name: 'Coalition rift', kind: 'warn',
        desc: `Both top jobs sit with the ${lPty === 'NAT' ? 'Nationals' : 'Liberals'}, sidelining the junior partner.`,
        fxLabel: '−4 launch unity, −0.20 rural',
        launchU: -4, r: { RUR: -0.20 } });
    }
    if (!econCred && t.nat < 0) {
      out.push({ id: 'econ_weak', name: 'Economic vulnerability', kind: 'warn',
        desc: `${treName} lacks economic credentials on the frontbench.`,
        fxLabel: '−0.18 outer metro, +3 PP on economic statement',
        r: { OUT: -0.18 }, treDisc: -3 });
    }
    if (!lockIn && !hasFeud && treName !== depName && netTrait < -0.35) {
      out.push({ id: 'ticket_baggage', name: 'Ticket baggage', kind: 'warn',
        desc: 'Heavy electoral baggage across the deputy and economic slots.',
        fxLabel: '−2 launch unity, −0.12 outer metro',
        launchU: -2, r: { OUT: -0.12 } });
    }
    return out;
  }
  function activeSynergies(st) {
    if (!st || !st.team) return [];
    return ticketSynergy(st, st.team.dep, st.team.tre);
  }
  // ---- dynamic opponent weekly tours: deterministic 2-state rival tour weighted by battlegrounds
  const TOUR_STATES = ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'];
  function rivalTourFor(st, week) {
    const riv = rivalOf(st);
    const w = Math.max(1, Math.min(5, week || 1));
    const prev = st.prevRivTour || [];
    const baseW = { NSW: 4.5, VIC: 4.0, QLD: 3.8, WA: 2.6, SA: 2.0, TAS: 1.3, ACT: 0.6, NT: 0.7 };
    if (riv === 'LNP' || riv === 'ONP') { baseW.QLD += 1.2; baseW.WA += 0.6; }
    if (riv === 'ALP') { baseW.VIC += 0.9; baseW.NSW += 0.7; }
    if (riv === 'GRN') { baseW.VIC += 1.4; baseW.QLD += 1.0; baseW.NSW += 0.8; }
    (st.spot || []).forEach(x => { if (baseW[x.st] != null) baseW[x.st] += 1.4; });
    prev.forEach(s => { if (baseW[s] != null) baseW[s] *= 0.45; });
    const seed0 = ((st.seed || 1) ^ hash(riv + ':tour:' + w)) >>> 0;
    let x = seed0 || 1337;
    const prng = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
    const pool = TOUR_STATES.slice(), picked = [];
    for (let k = 0; k < 2 && pool.length; k++) {
      const tot = pool.reduce((a, s) => a + (baseW[s] || 1), 0);
      let r = prng() * tot, hit = pool[pool.length - 1];
      for (const s of pool) { r -= (baseW[s] || 1); if (r <= 0) { hit = s; break; } }
      picked.push(hit);
      pool.splice(pool.indexOf(hit), 1);
    }
    return picked;
  }
  // your opponent’s ticket and platform: their card’s usual deputy, their party’s treasurer and its most likely promises
  // the Coalition’s deputy is the other party’s leader, not the Liberal deputy: the Nationals leader under a Liberal, the Liberal leader under a National (checked 30 November 2026)
  const COALITION_PARTNER = { Liberal: 'Matt Canavan', Nationals: 'Angus Taylor' };
  // a Coalition leader’s usual running mate is the partner party’s leader (the Coalition deputy); legends keep their own era’s mates
  function coalitionMate(L) { if (!L || L.party !== 'LNP' || !C.leaders.some(l => l.id === L.id)) return null; const nat = L.sb === 'Nationals'; if (isLegend(L)) return (L.mates || []).find(n => n !== L.name && isNat(n) !== nat) || null; const n = COALITION_PARTNER[nat ? 'Nationals' : 'Liberal']; return n && n !== L.name ? n : null; }
  function rivalTicket(st, rv) { const riv = rv || rivalOf(st), R = incOf(riv); if (!R) return null; const ut = treUsual(R);
    const cp = riv === 'LNP' ? COALITION_PARTNER[R.sb === 'Nationals' ? 'Nationals' : 'Liberal'] : null;
    const dep = (cp && cp !== R.name ? cp : null) || (R.mates || []).find(n => n !== R.name && n !== ut) || (R.mates || [])[0] || null, tre = ut && ut !== R.name ? ut : (R.mates || []).find(n => n !== dep) || dep;
    const pol = likelyPlatform(st, riv, R.sb === 'Nationals', false), sts = {}; pol.forEach(id => { const p = POLICIES.find(x => x.id === id); if (p.st) sts[issOf(p.st)] = p.st.slice(-1); });
    return { party: riv, who: R.name, id: R.id, dep, tre, pol, sts }; }
  function setup(st, ch) { if (!st.needSetup) return null;
    // today’s challenge: everyone runs the same ticket and platform, so the leaderboard stays level
    if (st.daily) ch = { ...ch, ...likelyTeam(st, teamPool(st, {}, {})), pol: likelyPlatform(st, st.party, ldrOf(st).sb === 'Nationals') };
    const ids = [...new Set(ch.pol || [])].filter(id => POLICIES.some(p => p.id === id));
    if (!ch.dep || !ch.tre || ch.dep === ldrOf(st).name || ch.tre === ldrOf(st).name || ids.length < PLAT_MIN || ids.length > PLAT_MAX) return null;
    if (ids.some(id => clashOf(POLICIES.find(x => x.id === id), ids))) return null;
    const cost = platformCost(st, ids); if (cost.pp > st.pp) return null;
    const pool = teamPool(st, ch.owned, ch.mates), okN = n => pool.some(x => x.n === n && !x.lock); if (!okN(ch.dep) || !okN(ch.tre) || !roleOk(ldrOf(st), ch.dep, 'dep') || !roleOk(ldrOf(st), ch.tre, 'tre')) return null;
    // one person can hold both jobs (a deputy who is also treasurer): their traits count once, and both jobs' perks apply
    const dep = mateInfo(st, ch.dep, 'dep'), tre = ch.tre === ch.dep ? { ...mateInfo(st, ch.tre, 'tre'), fx: [], nat: 0 } : mateInfo(st, ch.tre, 'tre');
    const syn = ticketSynergy(st, dep.n, tre.n);
    const synU = syn.reduce((a, s) => a + (s.launchU || 0), 0);
    const synM = syn.reduce((a, s) => a + (s.launchM || 0), 0);
    const synPP = syn.reduce((a, s) => a + (s.launchPP || 0), 0);
    st.team = { dep: dep.n, tre: tre.n, depSt: dep.home, treSt: tre.home, fx: { dep: dep.fx, tre: tre.fx }, nat: +(dep.nat + tre.nat).toFixed(2), syn };
    st.platform = ids; st.unity = clamp(st.unity + cost.u + dep.u + synU, 0, 100); st.mom = clamp(st.mom + synM, -10, 10); st.pp = Math.max(0, st.pp - cost.pp + synPP);
    // the platform commits you to stances: answers that match land harder; one that contradicts it is a backflip that sinks the platform
    st.platSt = {}; ids.forEach(id => { const p = POLICIES.find(x => x.id === id); if (p.st) { st.platSt[issOf(p.st)] = p.st.slice(-1); st.stances[issOf(p.st)] = p.st.slice(-1); } });
    st.platOn = true; st.platU = Math.max(0, cost.u);
    st.ledger.bn = Math.max(0, (st.ledger.bn || 0) + cost.bn); st.ledger.n += ids.filter(id => POLICIES.find(p => p.id === id).cost > 0).length;
    // the platform is the costed baseline: the rivals' attacks and the late black-hole stories count only what you promise on top of it
    st.ledger.plat = Math.max(0, cost.bn);
    st.riv = rivalOf(st); st.rivT = rivalTicket(st);
    st.rivTour = rivalTourFor(st, 1);
    st.needSetup = 0; const pr = project(st); st.seats = pr.seats; st.nat = pr.nat; st.central = pr.central; runPolls(st, false); save(st);
    return { cost, dep, tre, syn }; }

  // ---- your opponent’s style: how the rival leader campaigns between the milestones and how they answer them
  const AI = {
    attack: { n: 'Attack dog', d: 'Goes negative often. Each turn there is a chance of attack ads that cost you votes; they answer milestones by hitting you too.' },
    small: { n: 'Small target', d: 'Says little and gains a little every day. Hard to land a blow on; their milestone answers are cautious.' },
    populist: { n: 'Populist', d: 'Big promises to the outer suburbs and the bush. Big swings, and every so often a gaffe that costs them.' },
    wonk: { n: 'Policy wonk', d: 'Releases a costed policy at the end of each week. Steady, detailed and hard to rattle in a debate.' } };
  const AI_BY = { anthony_albanese: 'small', angus_taylor: 'attack', pauline_hanson: 'populist', david_shoebridge: 'wonk', zali_steggall: 'wonk', allegra_spender: 'wonk', bob_katter: 'populist', robbie_katter: 'populist', matt_canavan: 'attack', barnaby_joyce: 'populist', peter_dutton: 'attack', jim_chalmers: 'wonk', sussan_ley: 'small' };
  const AI_PARTY = { ALP: 'wonk', LNP: 'attack', ONP: 'populist', GRN: 'wonk', IND: 'small', KAP: 'populist', DEM: 'wonk' };
  function rivalAI(st, rv) { const riv = rv || rivalOf(st), R = incOf(riv), k = (R && AI_BY[R.id]) || AI_PARTY[riv] || 'wonk'; return { k, ...AI[k], riv, who: R ? R.name : C.PARTIES_N(riv), id: R ? R.id : null }; }
  function rivalTurn(st) { if (st.phase !== 'CAMPAIGN' || !st.platform) return []; const out = [], a = st.acc, ai = rivalAI(st), rv = ai.riv, own = st.party, k = dOf(st).rival, nm = ai.who.split(' ').slice(-1)[0], wk = st.T / 5;
    if (ai.k === 'attack' && rnd(st) < 0.2) { addPty(a.n, own, -0.22 * VSCALE * k); addPty(a.n, rv, 0.06 * VSCALE * k); out.push(`${nm} runs attack ads against you.`); }
    else if (ai.k === 'small') { addPty(a.n, rv, 0.035 * VSCALE * k); if (st.turn % wk === 0) out.push(`${nm} keeps a small target: another day of saying very little, and the polls drift their way.`); }
    else if (ai.k === 'populist') { const r = rnd(st); if (r < 0.18) { const g = rnd(st) < 0.5 ? 'OUT' : 'RUR', o = a.r[g] = a.r[g] || {}; addPty(o, rv, 0.3 * VSCALE * k); out.push(`${nm} makes a big promise to ${g === 'OUT' ? 'the outer suburbs' : 'the bush'}.`); }
      else if (r < 0.26) { addPty(a.n, rv, -0.25 * VSCALE); out.push(`${nm} makes a gaffe on live radio, and it costs them.`); } }
    else if (ai.k === 'wonk' && st.turn % wk === wk - 1) { addPty(a.n, rv, 0.16 * VSCALE * k); out.push(`${nm} releases another fully costed policy.`); }
    return out; }
  // ---- opening scenarios: a different starting position for replays. Vote shifts sit outside the campaign’s own swings, so they do not fade
  const scenOf = id => (C.scenarios || []).find(x => x.id === id);
  // today’s challenge: one leader for everyone, drawn from standard Series One leaders (excluding craft-only Vault Legends)
  function dailyLeader() { const pool = C.leaders.filter(l => !l.craftOnly && !l.secretVault); return pool[(hash('es2028-leader-' + today()) >>> 0) % pool.length]; }
  function applyScen(st) { const sc = scenOf(st.scen); if (!sc || !sc.e) return; const e = sc.e;
    (e.sp || []).filter(([from, to]) => moodFor(st, from) && (!to || moodFor(st, to))).forEach(([from, to]) => { const k = st.spirits.indexOf(from); if (k >= 0) { if (to) st.spirits[k] = to; else st.spirits.splice(k, 1); } else if (to && !st.spirits.includes(to)) st.spirits.push(to); });
    Object.assign(st.scnFx.n, e.n || {}); Object.entries(e.r || {}).forEach(([k, o]) => { st.scnFx.r[k] = { ...o }; });
    if (e.u != null) st.unity = clamp(e.u, 0, 100); if (e.m) st.mom = clamp(st.mom + e.m, -10, 10); if (e.pp) st.pp = Math.max(0, st.pp + e.pp); }
  // fields added in later rounds, filled in for runs saved before them
  // promises made on the trail, on top of the launch platform
  const LEDGER = { attack: 20, ugly: 35 };
  const newBn = st => { const L = st.ledger || {}; return Math.max(0, (L.bn || 0) - (L.plat || 0)); };
  function pinPolls(st) {
    if (st.pollBaseline && Array.isArray(st.pollBaseline.average) && st.pollBaseline.average.length === 5 &&
        st.pollBaseline.average.every(x => Number.isFinite(x) && x >= 0 && x <= 100)) return false;
    const { average, cutoff, history } = window.NATIONAL_POLLS;
    st.pollBaseline = { average: average.slice(), cutoff, id: history[history.length - 1].id };
    return true;
  }
  function ens(st) { pinPolls(st); if (Array.isArray(st.spirits)) st.spirits = st.spirits.filter(id => spirit(id)); const d = { stances: {}, backflips: 0, ledger: { n: 0, bn: 0 }, debWins: null, debTotal: null, doors: { n: 0, t: 0, used: [] }, endorse: [], targets: [], target: null, ppEarned: 0, lo: [], specWarn: false };
    Object.entries(d).forEach(([k, v]) => { if (st[k] === undefined) st[k] = v; }); const L = C.leaders.find(l => l.id === st.leader); if (L && L.sb === 'Nationals') { st.nats = null; if (st.pact == null) st.pact = 60; } else if (st.pact === undefined) st.pact = null;
    if (st.phase === 'CAMPAIGN' && (!Array.isArray(st.rivTour) || !st.rivTour.length)) { const wk = st.T ? Math.min(5, Math.ceil((st.turn || 1) / (st.T / 5))) : 1; st.rivTour = rivalTourFor(st, wk); }
    return st; }
  function histPush(st, t) { st.hist.push({ t, s: st.poll.seats[st.party], v: st.poll.nat[st.party], pp: st.pp, c: st.seats[st.party], u: Math.round(st.unity), m: st.mom });
    (st.spot || []).forEach(x => { x.h.push({ t, v: x.v }); }); }
  function startCampaign(st) { st.minUnity = st.unity; const g = ppGain(st); st.pp += g; st.ppEarned = (st.ppEarned || 0) + g; st.queue.push('VENUE'); st.needTour = 1; st.needTarget = 1; st.rivTour = rivalTourFor(st, 1); if (!st.platform) st.needSetup = 1; }

  // ---- sandbox bridge
  function addPty(obj, p, v) { obj[p] = (obj[p] || 0) + v; }
  function buildS(st, base, shift) {
    const APP = window.APP, L = ldrOf(st), x = clone(base || APP.BASE), P = C.PARTIES[st.party];
    x.pollBaseline = st.pollBaseline;
    const leads = (st.phase !== 'SPILL' && !(st.phase === 'BYELECTION' && !st.inc)) || st.spillWon;
    if (st.party === 'KAP') x.cont = { ...(x.cont || {}), KAP: 2 };
    if (st.party === 'DEM') x.cont = { ...(x.cont || {}), AUD: 2 };
    // a leader from another sandbox party (a Nationals leader running the Coalition campaign, a named teal) changes that party’s leader
    if (L.sb) { if (leads) { x.ldr[L.sb] = L.name; if (L.sb === 'Nationals' && st.party === 'LNP') x.ldr['Coalition'] = L.name; } } else if (P.ldr && P.setLdr !== false) x.ldr[P.ldr] = leads ? L.name : incOf(st.party).name;
    if (x.ldr['Nationals'] === 'Barnaby Joyce' && x.ldr['One Nation'] === 'Barnaby Joyce') x.ldr['Nationals'] = 'Matt Canavan';
    APP.withS(x, () => APP.ldrCands());
    const a = st.acc, kc = kapCol(), dc = demCol();
    const pushDemo = (spec, p, amt) => {
      if (!amt) return;
      if (p === 'KAP') { if (kc >= 0) x.demo.push({ ...spec, col: kc, amt }); }
      else if (p === 'DEM') { if (dc >= 0) x.demo.push({ ...spec, col: dc, amt }); }
      else if (GRP[p] != null) x.demo.push({ ...spec, party: GRP[p], amt });
    };
    Object.entries(a.n).forEach(([p, v]) => { const g = grpOf(p); if (g != null && g >= 0) x.d[g] = +((x.d[g] || 0) + v).toFixed(3); });
    if (shift) Object.entries(shift).forEach(([p, v]) => { const g = grpOf(p); if (g != null && g >= 0) x.d[g] = +((x.d[g] || 0) + v).toFixed(3); });
    const sf = st.scnFx || { n: {}, r: {} };
    Object.entries(sf.n).forEach(([p, v]) => { const g = grpOf(p); if (g != null && g >= 0) x.d[g] = +((x.d[g] || 0) + v).toFixed(3); });
    Object.entries(sf.r).forEach(([k, o]) => Object.entries(o).forEach(([p, v]) => { pushDemo({ rg: C.RG[k] }, p, v); }));
    Object.entries(a.r).forEach(([k, o]) => Object.entries(o).forEach(([p, v]) => { if (v) pushDemo({ rg: C.RG[k] }, p, +v.toFixed(3)); }));
    Object.entries(a.s).forEach(([k, o]) => Object.entries(o).forEach(([p, v]) => { if (v) pushDemo({ st: k }, p, +v.toFixed(3)); }));
    Object.entries(a.seat || {}).forEach(([n, o]) => { const i = APP.D.seats.findIndex(s => s.n === n); if (i >= 0) Object.entries(o).forEach(([p, v]) => { const g = grpOf(p); if (v && g != null && g >= 0) x.seatAdj.push({ i, g, amt: +v.toFixed(3) }); }); });
    // the platform and the ticket: demographic shifts for your party
    if (leads && (st.platform || st.team)) { const M = (window.TRAITS || {}).M || {}, add = (m, v) => { if (!v) return; if (m.startsWith('st:')) pushDemo({ st: m.slice(3) }, st.party, v); else if (M[m] != null) pushDemo({ f: M[m] }, st.party, v); };
      (st.platOn === false ? [] : st.platform || []).forEach(id => { const p = POLICIES.find(x => x.id === id); if (!p) return; const k = PLAT_K * (fitOf(p, st.party) < 0 ? 0.8 : 1); p.fx.forEach(([m, v]) => add(m, +(v * k).toFixed(3))); });
      if (st.team && st.team.fx) [...(st.team.fx.dep || []), ...(st.team.fx.tre || [])].forEach(([m, v]) => add(m, v));
      if (st.team && st.team.nat) { const g = grpOf(st.party); if (g != null && g >= 0) x.d[g] = +((x.d[g] || 0) + st.team.nat).toFixed(3); }
      activeSynergies(st).forEach(sy => {
        if (sy.r) Object.entries(sy.r).forEach(([k, v]) => pushDemo({ rg: C.RG[k] }, st.party, v));
        if (sy.s) Object.entries(sy.s).forEach(([k, v]) => pushDemo({ st: k }, st.party, v));
      }); }
    // preference flows: campaign shifts, spirits and the leader’s perk; static spirit effects count relative to the starting set
    const pf = { ...a.pf }, sgn = (ids, w) => ids.forEach(id => { const s = spirit(id); if (s && s.pf) Object.entries(s.pf).forEach(([k, v]) => pf[k] = (pf[k] || 0) + w * v); });
    sgn(st.spirits, 1); sgn(C.startSpirits, -1);
    if (leads) [L.pf, L.pfMinus].forEach(o => o && Object.entries(o).forEach(([k, v]) => pf[k] = (pf[k] || 0) + v));
    if (pf.on) x.pf.onCoa = +clamp(x.pf.onCoa + pf.on / 100, 0.4, 0.95).toFixed(3);
    if (pf.grn) x.pf.grnAlp = +clamp(x.pf.grnAlp + pf.grn / 100, 0.5, 0.95).toFixed(3);
    if (pf.ind) { const g = P.g[0]; APP.D.seats.forEach((s, i) => { if (s.inc === 'IND') x.seatAdj.push({ i, g, amt: +(pf.ind * 0.12).toFixed(3) }); }); }
    let floor = 0; st.spirits.forEach(id => { const s = spirit(id); if (s && s.floor) floor += s.floor; }); C.startSpirits.forEach(id => { const s = spirit(id); if (s && s.floor) floor -= s.floor; });
    if (floor) x.d[4] = +(x.d[4] + floor * 0.5).toFixed(3);
    if (st.spirits.includes('THREE_CORNERED_CONTESTS')) x.split = 1;   // Liberals and Nationals both stand in Coalition-held regional seats
    x.preset = 'Campaign mode'; x.campaign = { leader: st.leader, party: st.party };
    return x;
  }
  function seatsBy(central) { const c = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, IND: 0, KAP: 0, DEM: 0, OTH: 0 }; central.forEach(w => { c[keyOf(w)]++; }); return c; }
  function natBy(nat) { const N = window.APP.NATI, k = csa(), kg = kapG(), dg = demG(); return { ALP: nat[0], LNP: nat[1] + (N >= 0 ? nat[N] : 0), GRN: nat[2], ONP: nat[3], IND: nat[4] + (k >= 0 ? nat[k] : 0), KAP: kg >= 0 ? (nat[kg] || 0) : 0, DEM: dg >= 0 ? (nat[dg] || 0) : 0 }; }
  const PROJ_CACHE = new Map();
  function project(st, shift) {
    const s = buildS(st, null, shift);
    const k = (st.historicalYear || '') + '|' + (st.party || '') + '|' + JSON.stringify(s);
    const hit = PROJ_CACHE.get(k);
    if (hit) return { central: hit.central, seats: { ...hit.seats }, nat: { ...hit.nat }, margin: hit.margin };
    const r = window.APP.project(s);
    const res = { central: r.central, seats: seatsBy(r.central), nat: natBy(r.nat), margin: r.margin };
    if (PROJ_CACHE.size >= 24) PROJ_CACHE.delete(PROJ_CACHE.keys().next().value);
    PROJ_CACHE.set(k, res);
    return { central: res.central, seats: { ...res.seats }, nat: { ...res.nat }, margin: res.margin };
  }
  function senWorkability(party, o) {
    const lg = (o.ALP || 0) + (o.GRN || 0), co = (o.LNP || 0) + (o.ONP || 0);
    if (party === 'ALP') {
      if (o.ALP >= 39) return { label: 'Clear Labor control', cls: 'up', detail: `Labor holds ${o.ALP} of 76 seats outright.` };
      if (lg >= 39) return { label: 'Workable progressive Senate', cls: 'up', detail: `Labor + Greens reach ${lg} seats (39 needed to pass bills).` };
      if (co >= 39) return { label: 'Hostile Senate', cls: 'dn', detail: `Coalition + One Nation hold ${co} seats and can block legislation.` };
      return { label: 'Balance of power crossbench', cls: 'mid', detail: `Labor + Greens sit on ${lg}: crossbench holds the deciding ${39 - lg} vote${39 - lg === 1 ? '' : 's'}.` };
    }
    if (party === 'LNP') {
      if (o.LNP >= 39) return { label: 'Clear Coalition control', cls: 'up', detail: `Coalition holds ${o.LNP} of 76 seats outright.` };
      if (co >= 39) return { label: 'Workable right-wing Senate', cls: 'up', detail: `Coalition + One Nation reach ${co} seats (39 needed).` };
      if (lg >= 39) return { label: 'Hostile Senate', cls: 'dn', detail: `Labor + Greens hold ${lg} seats and can block your agenda.` };
      return { label: 'Balance of power crossbench', cls: 'mid', detail: `Coalition + One Nation sit on ${co}: crossbench holds the deciding ${39 - co} vote${39 - co === 1 ? '' : 's'}.` };
    }
    if (party === 'GRN') {
      if (lg >= 39 && o.ALP < 39) return { label: 'Greens hold balance of power', cls: 'up', detail: `Labor (${o.ALP}) needs the Greens (${o.GRN}) to pass bills (${lg} combined).` };
      if (o.ALP >= 39) return { label: 'Labor outright control', cls: 'mid', detail: `Labor reaches ${o.ALP} seats without needing Greens votes.` };
      return { label: co >= 39 ? 'Conservative majority' : 'Fragmented crossbench', cls: co >= 39 ? 'dn' : 'mid', detail: `Labor + Greens hold ${lg}; Coalition + One Nation hold ${co}.` };
    }
    if (party === 'ONP') {
      if (co >= 39 && o.LNP < 39) return { label: 'One Nation holds leverage', cls: 'up', detail: `Coalition (${o.LNP}) needs One Nation (${o.ONP}) to reach ${co} seats.` };
      return { label: lg >= 39 ? 'Progressive majority' : 'Split Senate', cls: lg >= 39 ? 'dn' : 'mid', detail: `Coalition + One Nation hold ${co}; Labor + Greens hold ${lg}.` };
    }
    return { label: lg >= 39 ? 'Labor + Greens control' : co >= 39 ? 'Coalition + One Nation control' : 'Crossbench balance of power', cls: lg < 39 && co < 39 ? 'up' : 'mid', detail: `Crossbench holds ${o.OTH} seats (Labor+Greens ${lg}, Coalition+ON ${co}).` };
  }
  function formatSenate(st, tot, contArr, wonArr) {
    const APP = window.APP, SK = APP.SK || [], nm = APP.senNames || [];
    const o = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, OTH: 0 }, cont = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, OTH: 0 }, won = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, OTH: 0 }, cross = [];
    SK.forEach((k, i) => {
      const q = k === 'COA' || k === 'NAT' ? 'LNP' : k === 'ON' ? 'ONP' : ['ALP', 'GRN'].includes(k) ? k : 'OTH';
      const v = tot[i] || 0; o[q] += v;
      if (contArr) cont[q] += contArr[i] || 0;
      if (wonArr) won[q] += wonArr[i] || 0;
      if (q === 'OTH' && v > 0) cross.push([nm[i] || k, v]);
    });
    const side = st.party === 'ALP' || st.party === 'GRN' ? o.ALP + o.GRN : st.party === 'LNP' || st.party === 'ONP' ? o.LNP + o.ONP : null;
    const w = senWorkability(st.party, o);
    return { ...o, cont, won, cross, side, ctl: side != null && side >= 39, verdict: w.label, verdictCls: w.cls, verdictDetail: w.detail };
  }
  function projectSenate(st) {
    const APP = window.APP;
    if (!APP || !APP.projectSenate) return null;
    try {
      const raw = APP.projectSenate(buildS(st));
      const f = formatSenate(st, raw.tot, raw.cont, raw.won);
      return { ...f, dd: !!raw.dd, contested: raw.dd ? 76 : 40, continuing: raw.dd ? 0 : 36 };
    } catch (e) { return null; }
  }
  // ---- seats to watch: three close seats for your party, one you hold, one you are chasing and the next closest, each with its own local poll
  const mineG = (st, g) => keyOf(g) === st.party;
  function pickSpots(st, pr) {
    const D = window.APP.D, M = pr.margin || [], c = D.seats.map((s, i) => ({ i, m: M[i] ? M[i].m : 99, w: M[i] && mineG(st, M[i].w), r: M[i] && mineG(st, M[i].r) })).filter(x => x.w || x.r).sort((a, b) => a.m - b.m);
    const out = [], add = x => { if (x && !out.includes(x)) out.push(x); };
    add(c.find(x => x.w)); add(c.find(x => x.r)); c.forEach(x => { if (out.length < 3) add(x); });
    return out.slice(0, 3).map(x => { const s = D.seats[x.i]; return { i: x.i, n: s.n, st: s.st, inc: s.inc, mem: s.mem, h: [], v: null, noise: 0 }; }); }
  // a local poll: your two-candidate share in the seat, from the poll average plus small-sample noise; null when you are not in the top two
  function seatPolls(st, fresh) { const pr = st.poll; if (!st.spot || !pr || !pr.margin) return;
    st.spot.forEach(x => { if (fresh) x.noise = +(gauss(st) * 1.8).toFixed(2); const M = pr.margin[x.i]; if (!M) { x.v = null; return; }
      x.lead = M.w; x.v = mineG(st, M.w) ? +clamp(50 + M.m + x.noise, 50.1, 80).toFixed(1) : mineG(st, M.r) ? +clamp(50 - M.m + x.noise, 20, 49.9).toFixed(1) : null; }); }

  // ---- polling: what the campaign sees is never the truth. A hidden systematic miss for the run, a house lean for each pollster,
  // and sampling noise. Herding shrinks the leans and noise, so the polls agree, and are all wrong together.
  const PERR = { ALP: 1.8, LNP: 1.8, ONP: 2.4, GRN: 1, IND: 1, KAP: 2.0, DEM: 2.0 };
  function drawErr(st, sd) { const o = {}; Object.entries(PERR).forEach(([p, s]) => { o[p] = +(gauss(st) * s * sd).toFixed(2); }); return o; }
  function capErr(st) { for (let k = 0; k < 6; k++) { const p = project(st, st.pe), bad = ['ALP', 'LNP', 'ONP'].some(q => Math.abs(p.seats[q] - st.seats[q]) > 15); if (!bad) return; Object.keys(st.pe).forEach(q => { st.pe[q] = +(st.pe[q] * 0.7).toFixed(2); }); } }
  function runPolls(st, fresh) {
    const herd = st.spirits.includes('POLL_HERDING'), before = st.poll ? st.poll.seats[st.party] : null;
    const pkeys = st.party === 'KAP' ? ['ALP', 'LNP', 'ONP', 'GRN', 'KAP'] : st.party === 'DEM' ? ['ALP', 'LNP', 'ONP', 'GRN', 'DEM'] : ['ALP', 'LNP', 'ONP', 'GRN'];
    if (fresh || !st.pubs) { const ps = C.pollsters.slice(); for (let i = ps.length - 1; i > 0; i--) { const j = Math.floor(rnd(st) * (i + 1)); [ps[i], ps[j]] = [ps[j], ps[i]]; }
      st.pubs = ps.slice(0, 2 + (rnd(st) < 0.5 ? 1 : 0)).map(p => { const sh = {}; pkeys.forEach(q => { sh[q] = +((p.lean[q] || 0) * (herd ? 0.3 : 1) + gauss(st) * p.moe * (herd ? 0.35 : 1) * 0.5).toFixed(2); }); return { n: p.n, note: p.note, sh }; });
      st.inSh = {}; pkeys.forEach(q => { st.inSh[q] = +(gauss(st) * 0.25).toFixed(2); }); }
    const tot = q => (st.pe[q] || 0);
    st.polls = st.pubs.map(p => { const sh = {}; Object.keys(p.sh).forEach(q => { sh[q] = tot(q) + p.sh[q]; }); const r = project(st, sh); return { n: p.n, note: p.note, seats: r.seats, nat: r.nat }; });
    if (st.internal >= st.turn) { const sh = {}; Object.keys(st.inSh).forEach(q => { sh[q] = tot(q) * 0.3 + st.inSh[q]; }); const r = project(st, sh); st.polls.push({ n: 'Your internal polling', internal: true, seats: r.seats, nat: r.nat }); }
    const avg = {}; pkeys.forEach(q => { avg[q] = tot(q) + st.pubs.reduce((a, p) => a + (p.sh[q] || 0), 0) / st.pubs.length; });
    st.poll = project(st, avg); seatPolls(st, fresh);
    return before == null ? 0 : st.poll.seats[st.party] - before;
  }

  // ---- deck
  function spillCard(st) {
    const own = C.spill.filter(c => c.party === st.party && c.turn === st.turn);
    return (own.find(c => c.cands && c.cands.includes(st.leader)) || own.find(c => !c.cands)).id;
  }
  // the same issue should not come round again too soon, or too often: each topic has a cap per campaign and a gap in turns
  const TOPIC = {}; Object.entries(C.topics || {}).forEach(([k, o]) => o.ids.forEach(id => { TOPIC[id] = k; }));
  function topicOK(c, st) { const k = TOPIC[c.id]; if (!k || c.req) return true; const o = C.topics[k], u = (st.topics || {})[k];
    return !u || (u.n < o.cap && st.turn - u.last >= o.cd); }
  function eligible(c, st) {
    const L = ldrOf(st);
    return topicOK(c, st) && !c.mile && (!c.minTurn || st.turn >= c.minTurn) && (!c.party || c.party === st.party) && (!c.notParty || !c.notParty.includes(st.party)) && (!c.only || c.only === L.id) && !st.used.includes(c.id) && (!c.mate || !!((st.team && st.team.dep) || (L.mates && L.mates.length))) && (!c.plat || (st.platOn && st.platSt && st.platSt[c.plat.slice(0, -1)] === c.plat.slice(-1)))
      && (st.nats != null || !['NATS_SEATS', 'NATS_CLIMATE', 'CAMP_B3_47', 'FU_NATS_PACT'].includes(c.id))
      && (!c.pactOnly || (st.pact != null && st.nats == null))
      && (!c.req || c.req.every(f => st.flags.includes(f) && st.turn >= (st.flagTurn[f] || 0) + (c.after || 0))) && (!c.not || !c.not.some(f => st.flags.includes(f)));
  }
  function drawCard(st) {
    if (st.phase === 'BYELECTION') return 'BY' + st.turn;
    if (st.phase === 'SPILL') return spillCard(st);
    if (st.queue.length) return st.queue[0];
    if (st.revolt) return 'REVOLT';
    if (st.miles[st.turn] && !st.used.includes(st.miles[st.turn])) return st.miles[st.turn];
    // consequences come first when they are due
    const pool = C.cards.filter(c => eligible(c, st)), due = pool.filter(c => c.req && c.after);
    if (due.length && rnd(st) < 0.7) return pick(st, due).id;
    // a leader’s own card comes round once the campaign is under way
    const own = pool.filter(c => c.only); if (own.length && st.turn >= 6 && rnd(st) < 0.3) return pick(st, own).id;
    // your platform’s promises come under pressure from the second week
    const pl = pool.filter(c => c.plat); if (pl.length && st.turn >= 6 && rnd(st) < 0.25) return pick(st, pl).id;
    // and not two cards on the same broad issue back to back, if there is any choice
    const prev = st.lastTag, fresh = prev ? pool.filter(c => c.tag !== prev) : pool;
    const from = fresh.length >= 5 ? fresh : pool;
    if (!from.length) return 'QUIET';
    // each opening scenario deals more of its own kind of card
    const w = (scenOf(st.scen) || {}).w; let c;
    if (w) { const ws = from.map(x => w[x.tag] || 1), tot = ws.reduce((a, b) => a + b, 0); let r = rnd(st) * tot; c = from[from.length - 1]; for (let i = 0; i < from.length; i++) { r -= ws[i]; if (r <= 0) { c = from[i]; break; } } }
    else c = pick(st, from);
    if (c.id === 'DISENDORSE' && !st.disSeat) st.disSeat = disSeat(st);
    return c.id;
  }
  // a seat your party holds or is chasing closely, for the disendorsement card
  function disSeat(st) { const D = window.APP.D, M = (st.poll && st.poll.margin) || [], spots = new Set((st.spot || []).map(x => x.i));
    const c = D.seats.map((s, i) => ({ i, m: M[i] ? M[i].m : 99, w: M[i] && mineG(st, M[i].w), r: M[i] && mineG(st, M[i].r) })).filter(x => !spots.has(x.i) && (x.w || x.r)).sort((a, b) => a.m - b.m);
    const x = c.find(y => y.w && y.m > 3) || c[0]; return x ? D.seats[x.i].n : (D.seats[Math.floor(rnd(st) * D.seats.length)] || {}).n; }
  const REVOLT = { id: 'REVOLT', t: 'Caucus revolt', k: 'Emergency', q: 'Caucus unity has collapsed. Backbenchers are counting numbers for a spill motion and the leaks are daily. You have to act now.', opts: [
    { x: 'Spend 50 Political Power on a peace deal: promotions, seats and promises.', cost: 50, e: { u: 22, pp: -50 }, h: 'Peace deal quells backbench revolt' },
    { x: 'Ride it out and hope the story moves on.', e: { o: -3, u: 12, m: -2 }, h: 'Revolt leaves campaign reeling' }] };
  const QUIET = { id: 'QUIET', t: 'A quiet day on the trail', q: 'No crisis today. How do you use it?', opts: [
    { x: 'Door-knock in the marginals.', e: { r: { OUT: 0.3 } }, h: 'Leader hits the doors' },
    { x: 'Rest the team.', e: { u: 4, sta: 10 }, h: 'Campaign takes a breather' },
    { x: 'Work the donor phones.', e: { pp: 10 }, h: 'Fundraising day' }] };
  const INTERRUPT = new Set(['REVOLT', 'VENUE', 'PREP', 'SPEC', 'DEB1', 'DEB2', 'DEB3', 'DOOR', 'RECOVER', 'MONEY', 'WORLD', 'LATE']);
  // the leaders' debate: opening forum question plus three tactical exchanges, built for this run when the debate comes round
  // which platform stances a debate topic touches, and whether your promises and your rival’s clash there
  const DEB_ISS = { 'the cost of living': ['fuel', 'tax', 'spending'], housing: ['supply', 'buyers', 'tax'], 'energy prices': ['fossil', 'nuclear'], 'the economy': ['tax', 'smallbiz', 'spending'],
    'trust in government': ['integrity'], health: ['spending'], 'national security': ['defence', 'migration'], 'the leadership': [] };
  const isDebOpener = (st, c) => !!(st && st.deb && st.deb.opener && c && c.id === st.deb.opener);
  function debClash(st, top) { const mine = st.platOn ? st.platSt || {} : {}, theirs = (st.rivT || {}).sts || {}, iss = DEB_ISS[top] || [];
    const cl = iss.find(i => mine[i] && theirs[i] && mine[i] !== theirs[i]), onlyThem = !cl && iss.find(i => theirs[i] && !mine[i]), onlyMe = !cl && !onlyThem && iss.find(i => mine[i] && !theirs[i]);
    return cl ? { k: 'clash', iss: cl } : onlyThem ? { k: 'them', iss: onlyThem } : onlyMe ? { k: 'me', iss: onlyMe } : null; }
  function debCard(st, n) { const d = st.deb, D = C.debate, top = d.topics[n - 1], tell = d.tell[n - 1];
    const hasOp = !!d.opener, qn = hasOp ? n + 1 : n, tot = d.total || (hasOp ? 4 : 3), cl = debClash(st, top);
    return { id: 'DEB' + n, k: `The leaders’ debate · exchange ${qn} of ${tot}`, t: top.charAt(0).toUpperCase() + top.slice(1), deb: qn, debEx: n, debTotal: tot,
      q: `The moderator turns to ${top}. ${D.tell[tell]}${!cl ? '' : cl.k === 'clash' ? ` Your platforms clash here: you are ${STANCE_L[cl.iss + st.platSt[cl.iss]] || ''}, they are ${STANCE_L[cl.iss + st.rivT.sts[cl.iss]] || ''}. A win lands harder.` : cl.k === 'them' ? ` They have a promise on this and you do not: a loss stings more.` : ` You have a promise on this and they do not: a win lands harder.`}`, clash: cl, opts: ['a', 'd', 'z'].map(k => ({ x: D.styles[k].replace('{topic}', top), deb: k, tag: 'GENERAL' })) }; }
  function doorCard(st) { const q = C.doorstops[st.doors.cur || 0]; return { id: 'DOOR', k: 'Doorstop · ten seconds to answer', t: q.t, q: q.q, door: true, opts: q.opts.concat([C.doorTimeout]) }; }
  function cardById(id, st) { if (st && id === 'WORLD' && C.world) { const w = C.world[st.worldI || 0], g = st.party === 'ALP'; return { id, k: 'World news · ' + (g ? 'the government responds' : 'you respond'), t: w.t, q: w.q, tag: w.tag, photo: w.photo, opts: g ? w.gov : w.opp }; }
    if (st && /^BY[1-5]$/.test(id) && st.by) { const b = C.byCards[+id[2] - 1]; return { id, k: 'By-election · ' + st.by.seat + ' · question ' + id[2] + ' of 5', t: b.t, q: b.q || (st.by.t === 'h' ? b.qh : b.qc), opts: b.opts, by: true }; }
    if (st && /^DEB[123]$/.test(id) && st.deb) return debCard(st, +id[3]); if (st && id === 'DOOR') return doorCard(st);
    return id === 'REVOLT' ? REVOLT : id === 'QUIET' ? QUIET : special(id) || C.cards.find(c => c.id === id) || C.spill.find(c => c.id === id); }
  // your job: Labor governs; the Coalition is the Opposition; One Nation sits on the crossbench
  function role(st) { return st.phase === 'BYELECTION' ? 'Candidate' : st.phase === 'SPILL' && !st.spillWon ? 'Challenger' : st.party === 'ALP' ? 'Prime Minister' : st.party === 'LNP' ? 'Opposition Leader' : st.party === 'KAP' ? 'KAP leader' : st.party === 'DEM' ? 'Democrats leader' : 'Crossbench leader'; }
  // out of government you can only promise: shared cards' government actions read as promises for the Opposition and crossbench
  const ACTS = new Set(['commit', 'fund', 'guarantee', 'enforce', 'expand', 'ban', 'freeze', 'cut', 'halt', 'repeal', 'restore', 'abolish', 'lift', 'build', 'inject', 'open', 'underwrite', 'introduce', 'mandate', 'extend', 'co-fund', 'co-invest', 'phase', 'scrap', 'exempt', 'tie', 'allow', 'deny', 'double', 'triple', 'reinstate', 'proceed', 'protect', 'uphold', 'lower', 'complete', 'redirect', 'block', 'raise', 'halve', 'wipe', 'boost', 'establish', 'accelerate', 'fast-track', 'cap', 'impose', 'lock', 'enshrine', 'legislate', 'tighten', 'curb', 'offer', 'pair', 'convert', 'subsidise', 'audit', 'match', 'maintain', 'focus', 'prioritise', 'emphasise', 'invest', 'regulate', 'create', 'deliver', 'provide', 'require', 'launch', 'set', 'strengthen', 'write', 'streamline', 'replace', 'remove', 'enact', 'support', 'roll', 'order', 'bring', 'shelve', 'ease', 'crack', 'link', 'include', 'defer', 'suspend', 'refocus', 'balance', 'partner', 'carve', 'grant', 'move', 'press', 'trim', 'rationalise', 'underground', 'offset', 'close', 'appoint', 'empower', 'index']);
  function promiseFor(party, x, c, o) { if (party === 'ALP' || c.party || !/^CAMP_/.test(c.id) || c.mile === 1 || c.mile === 5 || (o && (o.only || o.noPromise)) || /\b(promise|pitch|speech|rallies|rallying)\b/i.test(x)) return x; const w = x.split(' '), v = w[0].toLowerCase();
    if (v === 'double' && w[1] === 'down') return x;   // a figure of speech, not a commitment
    if (v === 'commit') return 'Pledge ' + w.slice(1).join(' ');   // “Commit $3 billion to …” becomes “Pledge $3 billion to …”
    if (v === 'offer') return 'Promise ' + w.slice(1).join(' ');   // “Offer rebates …” becomes “Promise rebates …”
    return ACTS.has(v) ? 'Promise to ' + v + ' ' + w.slice(1).join(' ') : x; }
  const promiseText = (st, x, c, o) => promiseFor(st.party, x, c, o);
  // the headline to match: when the government acts, the news reports it done; when anyone else would act, it reports a pledge
  function headlineFor(party, h, c, o) { if (!h || party === 'ALP' || c.party || !/^CAMP_/.test(c.id) || c.mile === 1 || c.mile === 5 || (o && (o.only || o.noPromise))) return h;
    const m = h.match(/^\{surname\} ([a-z-]+s) (.*)$/); if (!m) return h; const w = m[1];
    const base = [w.replace(/ies$/, 'y'), w.replace(/es$/, ''), w.replace(/s$/, '')].find(v => v !== w && ACTS.has(v));
    if (!base || base === 'offer' || base === 'commit') return h;
    const rest = m[2].replace(/, ([a-z-]+s) /g, (all, v) => { const b = [v.replace(/ies$/, 'y'), v.replace(/es$/, ''), v.replace(/s$/, '')].find(x => x !== v && (ACTS.has(x) || HL_VERBS.has(x))); return b ? `, ${b} ` : all; });   // “…, backs gas” becomes “…, back gas”
    return `{surname} pledges to ${base} ${rest}`; }
  function cardFor(st) { const c = cardById(st.cur, st); if (!c) return null;
    const L = ldrOf(st), mate = (st.team && st.team.dep) || (L.mates || [])[0] || 'Your deputy', riv = incOf(rivalOf(st)), rn = riv ? riv.name.split(' ').slice(-1)[0] : 'your rival';
    const fill = s => typeof s === 'string' ? s.replace(/\{mate\}/g, mate).replace(/\{leader\}/g, L.name).replace(/\{seat\}/g, st.disSeat || 'a marginal seat').replace(/\{bn\}/g, Math.round((st.ledger || {}).bn || 0)).replace(/\{rival\}/g, rn).replace(/\{surname\}/g, sname(st)).replace(/\{byseat\}/g, (st.by || {}).seat || 'the seat').replace(/\{again\}/g, L.again ? ' again' : '') : s;
    const opener = isDebOpener(st, c), tot = opener ? (st.deb.total || 4) : c.debTotal;
    const cl = opener && c.tag === 'ENERGY' ? debClash(st, 'energy prices') : c.clash;
    const clashLine = opener && cl && cl.k === 'clash' ? ` Your platforms clash on energy: you are ${STANCE_L[cl.iss + st.platSt[cl.iss]] || ''}, they are ${STANCE_L[cl.iss + st.rivT.sts[cl.iss]] || ''}.` : '';
    const debMeta = opener ? { k: `The leaders’ debate · question 1 of ${tot}`, deb: 1, debOpener: true, debTotal: tot, clash: cl } : {};
    return { ...c, ...debMeta, role: role(st), t: fill(c.t), q: fill(c.q) + clashLine, opts: c.opts.map((o, i) => ({ ...o, x0: fill(o.x), x: promiseText(st, fill(o.x), c, o), h: fill(headlineFor(st.party, o.h, c, o)), i })).filter(o => !o.only || o.only === L.id) }; }

  // ---- checks
  function debate(st, tag) { const L = ldrOf(st); let d = L.deb + ((L.debTag || {})[tag] || 0) + (st.unity >= 75 ? 1 : 0) - (st.stamina < 30 ? 1 : 0);
    st.spirits.forEach(id => (spirit(id).deb || []).forEach(([who, b, t]) => { if (t && t !== tag) return; if (who === st.party || who === 'ME' || (who === 'INC' && C.PARTIES[st.party].gov)) d += b; }));
    return d; }
  function chance(st, rng, tag) {
    let p = rng.k === 'u' ? 0.55 + (st.unity - rng.min) / 50 : 0.55 + 0.13 * ((rng.k === 'd' ? debate(st, tag) : st.mom) + (st.nextBonus || 0) - rng.min);
    if (st.unity < 40) p -= 0.15; else if (st.unity >= 75) p += 0.05;   // a divided team fumbles; a united one lands the risky calls
    return clamp(p, 0.1, 0.92); }

  // ---- effects
  function multFor(st, ctx, party, amt, rg, sta) {
    let m = 1;
    if (ctx.tag) st.spirits.forEach(id => { const s = spirit(id); if (s.mult && s.mult[ctx.tag]) m *= s.mult[ctx.tag]; });
    if (amt < 0 && party === st.party) {
      const L = ldrOf(st), n = L.neg || {}, leads = (st.phase !== 'SPILL' && !(st.phase === 'BYELECTION' && !st.inc)) || st.spillWon;
      if (leads) { if (n.all) m *= n.all; if (ctx.tag && n.tag && n.tag[ctx.tag]) m *= n.tag[ctx.tag]; if (rg && n.r && n.r[rg]) m *= n.r[rg]; if (sta && n.st && n.st[sta]) m *= n.st[sta];
        if (ctx.tag && rg && n.tagR && n.tagR[ctx.tag] && n.tagR[ctx.tag][rg]) m *= n.tagR[ctx.tag][rg]; }
      if (ctx.gaffe || ctx.tag === 'CRISIS') { st.spirits.forEach(id => { const s = spirit(id); if (s.gaffe) m *= s.gaffe; }); if (st.shield > st.turn) m *= 0.3; }
    }
    if (amt > 0 && party === st.party) st.spirits.forEach(id => { const s = spirit(id); if (s && s.gain) m *= s.gain; });   // the mood: how well your good news lands
    if (amt > 0 && party === st.party && ctx.onMsg) m *= 1.1;   // on message: an answer that matches your platform
    if (amt > 0 && party === st.party && ctx.offBrand) m *= OFF_K;   // off-brand: voters doubt you mean it
    if (amt > 0 && party === st.party) { const p = ldrOf(st).pos || {}; if (p.all) m *= p.all; if (ctx.tag && p.tag && p.tag[ctx.tag]) m *= p.tag[ctx.tag]; if (rg && p.r && p.r[rg]) m *= p.r[rg]; const ps = p.s || p.st; if (sta && ps && ps[sta]) m *= ps[sta]; }
    if (sta && party === st.party && st.tour.includes(sta) && st.phase === 'CAMPAIGN') m *= 1.5;   // you are touring there this week
    return m;
  }
  // final week: pre-poll is open, so each day’s news reaches fewer undecided voters
  function banked(st) { return st.phase === 'CAMPAIGN' && st.turn > st.T - 5 ? Math.min(0.5, (st.turn - (st.T - 5)) * 0.1) : 0; }
  function mutate(st, act, id, target) {
    const k = st.spirits.indexOf(id), cur = spirit(id);
    if (act === 'ADD') { if (k < 0 && cur) st.spirits.push(id); return k < 0; }
    if (k < 0 || !cur) return false;
    if (act === 'REMOVE') { if (!cur.removable) return false; st.spirits.splice(k, 1); return true; }
    if (act === 'FORCE') { st.spirits.splice(k, 1); return true; }
    if (act === 'EXPAND') { if (!cur.expandTo) return false; st.spirits[k] = cur.expandTo; return true; }
    if (act === 'REDUCE') { if (cur.reduceTo) { st.spirits[k] = cur.reduceTo; return true; } if (cur.removable) { st.spirits.splice(k, 1); return true; } return false; }
    if (act === 'TRANSFORM') { if (!target || !spirit(target)) return false; st.spirits[k] = target; return true; }
    return false;
  }
  function setFlag(st, f) { if (!st.flags.includes(f)) { st.flags.push(f); st.flagTurn[f] = st.turn; } }
  // apply an effect; returns a list of [label, value, good?, kind] for the clipping
  function apply(st, e, ctx) {
    ctx = ctx || {}; const out = [], own = st.party, a = st.acc, bk = 1 - banked(st), dim = ctx.dim || 1;
    const scale = () => (ctx.decision ? TUNE.dv * dim : VSCALE) * bk;
    const vote = (scope, key, p, v) => { const rg = scope === 'r' ? key : null, sa = scope === 's' ? key : null;
      const amt = v * scale() * (p === 'ONP' && own === 'ONP' ? TUNE.onp : p === 'GRN' && own === 'GRN' ? TUNE.grn : p === 'IND' && own === 'IND' ? TUNE.ind : p === 'KAP' && own === 'KAP' ? TUNE.kap : p === 'DEM' && own === 'DEM' ? TUNE.dem : 1) * (p === own ? (ldrOf(st).damp || 1) : 1) * (p === own && v < 0 && st.bank ? Math.max(0.3, 1 - banked(st) - st.bank) / Math.max(0.3, 1 - banked(st)) : 1) * multFor(st, ctx, p, v, rg, sa);   // insurgents swing harder, both ways; Greens and teal seats scale tighter
      if (scope === 'n') addPty(a.n, p, amt); else { const o = a[scope][key] = a[scope][key] || {}; addPty(o, p, amt); }
      out.push([(scope === 'n' ? 'National' : scope === 'r' ? RGL[key] : scope === 'seat' ? key : key) + ' · ' + C.PARTIES_N(p), amt, p === own ? amt > 0 : amt < 0, 'v']); };
    if (e.o) vote('n', null, own, e.o);
    if (e.seatSelf && st.disSeat) vote('seat', st.disSeat, own, e.seatSelf);
    if (e.ledger) { const L = st.ledger; if (e.ledger > 0) { L.n++; L.bn += e.ledger; out.push(['Promises', e.ledger, false, 'lg']); } else { const cut = Math.round(L.bn * -e.ledger); L.bn -= cut; out.push(['Promises', -cut, true, 'lg']); } }
    if (e.n) Object.entries(e.n).forEach(([p, v]) => vote('n', null, p, v));
    ['r', 's', 'seat'].forEach(sc => e[sc] && Object.entries(e[sc]).forEach(([k, v]) => { if (typeof v === 'number') vote(sc, k, own, v); else Object.entries(v).forEach(([p, w]) => vote(sc, k, p, w)); }));
    if (own === 'LNP' && (st.nats != null || st.pact != null) && e.r) { const g = x => typeof x === 'number' ? x : (x && x.LNP) || 0; const dn = 4 * (g(e.r.RUR) - g(e.r.IN));
      if (st.nats != null && Math.abs(dn) >= 1) { st.nats = clamp(st.nats + dn, 0, 100); out.push(['Nationals goodwill', Math.round(dn), dn > 0, 'nt']); }
      else if (st.pact != null) { const dp = -0.8 * dn; if (Math.abs(dp) >= 1) { st.pact = clamp(st.pact + dp, 0, 100); out.push(['Coalition agreement', Math.round(dp), dp > 0, 'nt']); } } }
    if (e.pf) Object.entries(e.pf).forEach(([k, v]) => { a.pf[k] = (a.pf[k] || 0) + v; out.push([PFL[k], v, pfGood(k, own, v), 'pf']); });
    if (e.prefDeal) { const k = own === 'ALP' ? 'grn' : 'on'; a.pf[k] += e.prefDeal; out.push([PFL[k], e.prefDeal, pfGood(k, own, e.prefDeal), 'pf']);
      if (ctx.decision && e.prefDeal > 0) {
        if (own === 'LNP') {
          ['THREE_WAY_RIGHT_FRACTURE', 'RIGHT_WING_CIVIL_WAR', 'CONSERVATIVE_TRUCE'].forEach(id => { if (mutate(st, 'FORCE', id)) out.push(['Ended: ' + spirit(id).n, 0, true, 'sp']); });
          vote('r', 'IN', 'LNP', -0.55); st.unity = clamp(st.unity - 4, 0, 100); out.push(['Caucus unity (moderate friction)', -4, false, 'u']);
        } else if (own === 'ALP') {
          vote('r', 'OUT', 'ALP', -0.45); vote('r', 'RUR', 'ALP', -0.4); st.unity = clamp(st.unity - 3, 0, 100); out.push(['Caucus unity (suburban & bush unease)', -3, false, 'u']);
        } else {
          vote('n', null, own, -0.35); st.unity = clamp(st.unity - 3, 0, 100); out.push(['Caucus unity (base friction)', -3, false, 'u']);
        }
      } }
    if (e.attack) { const riv = rivalOf(st);
      addPty(a.n, riv, -e.attack * scale()); out.push(['National · ' + C.PARTIES_N(riv), -e.attack * scale(), true, 'v']); if (st.unity < 50) { st.unity -= 5; out.push(['Caucus unity', -5, false, 'u']); } }
    if (e.u) { st.unity = clamp(st.unity + e.u, 0, 100); out.push(['Caucus unity', e.u, e.u > 0, 'u']); }
    if (e.m) { const m = e.m + (e.m > 0 && st.unity >= 75 ? 1 : 0); st.mom = clamp(st.mom + m, -10, 10); out.push(['Momentum', m, m > 0, 'm']); }
    if (e.pp) { st.pp = Math.max(0, st.pp + e.pp); out.push(['Political Power', e.pp, e.pp > 0, 'pp']); }
    if (e.v) { st.votes = clamp(st.votes + e.v, 0, 100); out.push(['Caucus votes', e.v, e.v > 0, 'cv']); }
    if (e.bank) { const b0 = st.bank || 0; st.bank = Math.min(0.24, b0 + e.bank); out.push(['Your vote banked early', Math.round((st.bank - b0) * 100), true, 'pf']); }
    if (e.pact && st.pact != null) { st.pact = clamp(st.pact + e.pact, 0, 100); out.push(['Coalition agreement', e.pact, e.pact > 0, 'nt']); }
    if (e.nats && st.nats != null) { st.nats = clamp(st.nats + e.nats, 0, 100); out.push(['Nationals goodwill', e.nats, e.nats > 0, 'nt']); }
    if (e.sta) { st.stamina = clamp(st.stamina + e.sta, 0, 100); out.push(['Stamina', e.sta, e.sta > 0, 'sta']); }
    if (e.internal) { st.internal = st.turn + e.internal; out.push(['Internal polling', e.internal, true, 'ip']); }
    if (e.f) e.f.forEach(f => setFlag(st, f));
    if (e.shield) { st.shield = st.turn + e.shield; out.push(['Scandal shield', e.shield, true, 'sh']); }
    if (e.nextBonus) { st.nextBonus = (st.nextBonus || 0) + e.nextBonus; out.push(['Next check', e.nextBonus, true, 'nb']); }
    if (e.sp) e.sp.forEach(([act, id, tgt, only]) => { if (only && only !== own) return; if (st.spirits.includes(id) && !canMove(st, act, id, tgt)) { out.push(['Out of your hands: ' + spirit(id).n, 0, null, 'sp']); return; } const before = st.spirits.slice(); if (mutate(st, act, id, tgt)) {
      const now = st.spirits.find(s => !before.includes(s)); out.push([now ? spirit(id).n + ' → ' + spirit(now).n : 'Cleared: ' + spirit(id).n, 0, spGood(st, id, now), 'sp']); } });
    return out;
  }
  const stName = k => ({ NSW: 'New South Wales', VIC: 'Victoria', QLD: 'Queensland', WA: 'Western Australia', SA: 'South Australia', TAS: 'Tasmania', ACT: 'the ACT', NT: 'the Northern Territory' })[k] || k;
  const RGL = { IN: 'Inner metro', OUT: 'Outer metro', PROV: 'Provincial', RUR: 'Rural' };
  const PFL = { grn: 'Greens preferences to Labor', on: 'One Nation preferences to the Coalition', ind: 'Teal-seat preferences to you' };
  C.PARTIES_N = p => ({ ALP: 'Labor', LNP: 'Coalition', ONP: 'One Nation', GRN: 'Greens', IND: 'Independents', KAP: 'Katter’s Australian Party', DEM: 'Australian Democrats' })[p] || p;
  const pfGood = (k, own, v) => k === 'ind' ? v > 0 : k === 'grn' ? (own === 'ALP' ? v > 0 : v < 0) : (own === 'LNP' ? v > 0 : v < 0);
  function spGood(st, from, to) { const a = tierFor(st, from), b = to ? tierFor(st, to) : 0; return to ? b >= a : a < 0; }
  // how a spirit sits for the side you are playing: the national mood helps one side and hurts another
  function tierFor(st, id) { const s = spirit(id); if (!s) return 0; if (s.own || s.side) return s.tier; const t = (C.spiritSide || {})[id]; return t && t[st.party] != null ? t[st.party] : s.tier; }
  // whether a mood can appear in this run: shared moods always; the government’s suite only in government, the other suite only out of it
  const sideOf = st => C.PARTIES[st.party].gov ? 'gov' : 'opp';
  function moodFor(st, id) { const s = spirit(id); return !!s && (!s.side || s.side === sideOf(st)); }
  // where a mood can go next for your side: the better and the worse state, by how each sits for you
  function moodPath(st, id) { const s = spirit(id); if (!s) return {}; const opts = [s.expandTo, s.reduceTo].filter(Boolean), t = tierFor(st, id);
    return { better: opts.filter(x => tierFor(st, x) > t).sort((a, b) => tierFor(st, b) - tierFor(st, a))[0] || null, worse: opts.filter(x => tierFor(st, x) < t).sort((a, b) => tierFor(st, a) - tierFor(st, b))[0] || null }; }
  // move a whole issue one step better or worse for your side; returns the line for the news, or null
  function moodStep(st, grp, dir, why) { const id = st.spirits.find(x => spirit(x).grp === grp); if (!id) return null; const to = moodPath(st, id)[dir]; if (!to) return null;
    st.spirits[st.spirits.indexOf(id)] = to; return `${why}: ${spirit(id).n} → ${spirit(to).n}.`; }
  // what an answer would do to the national mood, before you pick it: each move, and whether it is out of your hands
  function moodPreview(st, o) { const e = o.e || (o.rng && o.rng.ok) || {}, out = [], sp = st.spirits.slice();
    (e.sp || []).forEach(([act, id, tgt, only]) => { if (only && only !== st.party) return; if (!sp.includes(id)) return;
      if (!canMove(st, act, id, tgt)) { out.push({ locked: true, n: spirit(id).n }); return; }
      const tmp = { ...st, spirits: sp.slice() }; if (!mutate(tmp, act, id, tgt)) return; const now = tmp.spirits.find(x => !sp.includes(x));
      out.push({ from: spirit(id).n, to: now ? spirit(now).n : null, good: spGood(st, id, now), risky: !o.e && !!o.rng }); sp.splice(0, sp.length, ...tmp.spirits); });
    return out; }
  // what a mood does, written out from its effects so the words always match the numbers
  const MOOD_TAG = { COST_OF_LIVING: 'cost-of-living', HOUSING: 'housing', MIGRATION: 'migration', ENERGY: 'energy', NATIONAL_SECURITY: 'security', ECONOMY: 'economy', HEALTH: 'health', CRISIS: 'crisis' };
  const MOOD_RG = { IN: 'inner-metro', OUT: 'outer-metro', PROV: 'provincial', RUR: 'rural' };
  function moodFx(st, id) { const s = spirit(id); if (!s) return []; const gov = C.PARTIES[st.party].gov, out = [], n2 = v => (Math.round(v * 100) / 100).toString(), list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0];
    const who = w => w === 'ME' ? 'you' : w === 'INC' ? (gov ? 'you (the government)' : 'the government') : w === 'MAJ' ? 'Labor and the Coalition' : w === st.party ? 'you' : ({ ALP: 'Labor', LNP: 'the Coalition', ONP: 'One Nation', GRN: 'the Greens', IND: 'the teals', KAP: 'Katter’s party', DEM: 'the Democrats' })[w] || w;
    const verb = (w, v) => (who(w).startsWith('you') ? (v > 0 ? 'gain' : 'lose') : (v > 0 ? 'gains' : 'loses'));
    const byF = {}; Object.entries(s.mult || {}).forEach(([t, f]) => { (byF[f] = byF[f] || []).push(MOOD_TAG[t] || t.toLowerCase()); });
    Object.entries(byF).forEach(([f, ts]) => { const w = list(ts); out.push(`${w[0].toUpperCase() + w.slice(1)} news swings ×${f} for everyone`); });
    (s.drift || []).forEach(([w, v, rg]) => out.push(`${who(w)[0].toUpperCase() + who(w).slice(1)} ${verb(w, v)} ${n2(Math.abs(v * DSCALE))} points a turn${rg ? ' in ' + MOOD_RG[rg] + ' seats' : ''}`));
    (s.deb || []).forEach(([w, b, t]) => out.push(`${b > 0 ? '+' : '−'}${Math.abs(b)} debate skill on ${MOOD_TAG[t] || 'every'} calls for ${who(w)}`));
    Object.entries(s.pf || {}).forEach(([k, v]) => out.push(`${({ on: 'One Nation preferences to the Coalition', grn: 'Greens preferences to Labor', ind: 'Teal-seat preferences' })[k]} ${n2(Math.abs(v))} points ${v > 0 ? 'stronger' : 'weaker'}`));
    if (s.gaffe) out.push(`Scandals hit ×${s.gaffe}`);
    if (s.floor) out.push(`Independents and minor parties ${s.floor} points harder to shift`);
    if (s.gain) out.push(`Your good news lands at ${Math.round(s.gain * 100)}%`);
    if (s.pp) out.push(`${s.pp > 0 ? '+' : '−'}${Math.abs(s.pp)} Political Power a turn`);
    (s.fxText || []).forEach(x => out.push(x));
    return out; }
  // only the government can move the policy outcomes: the cash rate, the grid, Medicare and defence, and fixing the housing shortfall.
  // Oppositions and the crossbench can still stoke the mood: housing anger, tax, the right’s split and cynicism, and win the energy argument.
  const LEVER = ['RBA', 'GRID', 'MEDICARE', 'AUKUS'];
  function canMove(st, act, id, tgt) { const s = spirit(id); if (!s || s.own || C.PARTIES[st.party].gov) return true;
    if (s.grp === 'GRID' && act === 'TRANSFORM' && tgt === 'ENERGY_ABUNDANCE_RESET') return true;
    if (LEVER.includes(s.grp)) return false;
    if (s.grp === 'HOUSING') return act === 'EXPAND' && id !== 'HOUSING_ACCORD_TRACTION';
    return true; }
  function lever(st, id) { const s = spirit(id); return !!s && !s.own && !C.PARTIES[st.party].gov && LEVER.includes(s.grp); }

  // ---- turn flow
  // Political Power is deliberately scarce: about 8–12 a turn
  function ppGain(st) { const L = ldrOf(st); let g = 6 + Math.floor(st.unity / 20) + Math.ceil((L.pp || 0) / 2) + (st.unity >= 75 ? 2 : 0);
    Object.entries(L.ppSpirit || {}).forEach(([id, v]) => { if (st.spirits.includes(id)) g += Math.ceil(v / 2); }); st.spirits.forEach(id => { const s = spirit(id); if (s && s.pp) g += s.pp; }); if (st.team && st.team.tre) g += 1; return Math.round(g * dOf(st).pp); }
  function drift(st) {
    const out = [], a = st.acc, gov = 'ALP', own = st.party;
    const fade = o => Object.keys(o).forEach(p => { o[p] *= 1 - FADE; });
    fade(a.n); Object.values(a.r).forEach(fade); Object.values(a.s).forEach(fade); Object.values(a.seat).forEach(fade);
    st.spirits.forEach(id => (spirit(id).drift || []).forEach(([who, v, rg]) => {
      const ps = who === 'INC' ? [gov] : who === 'MAJ' ? ['ALP', 'LNP'] : who === 'ME' ? [own] : [who];
      ps.forEach(p => { if (rg) { const o = a.r[rg] = a.r[rg] || {}; addPty(o, p, v * DSCALE); } else addPty(a.n, p, v * DSCALE); }); }));
    if (st.mom) { addPty(a.n, own, TUNE.mom * st.mom); st.mom -= Math.sign(st.mom); }   // the news cycle moves on: momentum fades a point a turn
    if ((own === 'ALP' || own === 'LNP') && st.seats && (st.seats[own] || 0) >= 92) { addPty(a.n, own, -clamp((st.seats[own] - 90) * 0.016, 0.04, 0.36)); }   // frontrunner scrutiny in landslide territory
    if ((own === 'KAP' || own === 'DEM') && st.seats && (st.seats[own] || 0) >= 65) { addPty(a.n, own, -clamp((st.seats[own] - 63) * 0.028, 0.06, 0.55)); }   // establishment pushback near 76 seats so majority is a razor-thin ceiling
    const L = ldrOf(st); st.unity = clamp(st.unity - 1 + (L.unityDrift || 0), 0, 100);   // campaign fatigue
    if (st.unity < 40 && st.unity >= 20) { addPty(a.n, own, -0.4 * VSCALE); st.mom = clamp(st.mom - 1, -10, 10); out.push('Frontbench leaks to the press gallery cost you votes and a point of momentum.'); }
    // the tour: touring states get a daily lift; a hard tour builds momentum and burns stamina
    st.tour.forEach(s => { const o = a.s[s] = a.s[s] || {}; addPty(o, own, st.tourHard ? 0.15 : 0.1); });
    // dynamic opponent weekly tour: contest their states to blunt their gain, or leave them uncontested
    const riv = rivalOf(st), rt = st.rivTour || [];
    if (rt.length) {
      const rk = dOf(st).rival, matched = [];
      rt.forEach(s => {
        const o = a.s[s] = a.s[s] || {};
        if (st.tour.includes(s)) { addPty(o, riv, 0.04 * rk); addPty(o, own, 0.04); matched.push(s); }
        else addPty(o, riv, 0.11 * rk);
      });
      const wkLen = st.T / 5;
      if ((st.turn - 1) % wkLen === 0) {
        const R = incOf(riv), rName = R ? R.name.split(' ').slice(-1)[0] : C.PARTIES_N(riv);
        if (matched.length) out.push(`Head-to-head with ${rName} in ${matched.join(' and ')}: your presence blunts their tour push.`);
        else out.push(`${rName} campaigns uncontested in ${rt.join(' and ')} while you target ${st.tour.join(' and ')}.`);
      }
    }
    if (st.tourHard) st.mom = clamp(st.mom + 1, -10, 10);
    st.stamina = clamp(st.stamina - (st.tourHard ? 7 : 3), 0, 100);
    if (st.stamina < 30 && rnd(st) < 0.3) { addPty(a.n, own, -0.4 * VSCALE); st.mom = clamp(st.mom - 1, -10, 10); out.push('A tired leader fluffs a line on live television (stamina is low).'); }
    // the Greens and teals move on their own
    if (rnd(st) < 0.22) { const sg = pick(st, C.surges); Object.entries(sg.e.r || {}).forEach(([k, o]) => Object.entries(o).forEach(([p, v]) => { const x = a.r[k] = a.r[k] || {}; addPty(x, p, v * VSCALE); }));
      Object.entries(sg.e.n || {}).forEach(([p, v]) => addPty(a.n, p, v * VSCALE)); out.push(sg.t + '.'); }
    // the Nationals
    if (st.nats != null) { if (st.nats < 25 && !st.spirits.includes('THREE_CORNERED_CONTESTS')) { st.spirits.push('THREE_CORNERED_CONTESTS'); out.push('The Nationals have had enough: they will run against Liberals in regional seats.'); }
      else if (st.nats >= 45 && (st.pact == null || st.pact >= 45) && mutate(st, 'FORCE', 'THREE_CORNERED_CONTESTS')) out.push('Peace in the Coalition: one candidate per seat again.'); }
    // a Nationals-led Coalition: the Liberal party room has its own patience
    if (st.pact != null) {
      if (st.pact < 25) { st.unity = clamp(st.unity - 2, 0, 100); out.push('The Coalition agreement is fraying: Liberal MPs brief against you (unity −2).');
        if (!st.spirits.includes('THREE_CORNERED_CONTESTS')) { st.spirits.push('THREE_CORNERED_CONTESTS'); out.push('The Liberals will run their own candidates against Nationals in regional seats.'); } }
      else {
        if (st.pact >= 45 && mutate(st, 'FORCE', 'THREE_CORNERED_CONTESTS')) out.push('Peace in the Coalition: one candidate per seat again.');
        if (st.pact >= 75 && st.turn % 5 === 0) { st.pp += 5; out.push('The Liberal machine is all in: +5 Political Power.'); }
      }
    }
    if (st.turn === st.T - 1 && newBn(st) >= LEDGER.ugly && !st.flags.includes('PASSED_PBO_CLEAN')) { addPty(a.n, own, -0.4 * VSCALE); out.push('Stories about a costings black hole dog the final days.'); }
    // a late swing the polls will not see
    if (st.turn === st.T - 2 && st.late && !st.lateDone) { Object.entries(st.late).forEach(([p, v]) => { addPty(a.n, p, v); st.pe[p] = +((st.pe[p] || 0) - v).toFixed(2); }); st.lateDone = true; }
    // your base: hold a strong position in a seat type for three turns and it delivers
    Object.keys(st.base).forEach(k => { const v = ((a.r[k] || {})[own] || 0) + 0.5 * (a.n[own] || 0); st.base[k] = +v.toFixed(2);
      st.baseRun[k] = v >= 2 ? st.baseRun[k] + 1 : 0; if (st.baseRun[k] >= 3 && !st.flags.includes('BASE_' + k)) { setFlag(st, 'BASE_' + k); out.push(`Your ${RGL[k].toLowerCase()} base is rock solid: it has something to offer.`); } });
    return out;
  }
  function autoSpirits(st, pr) {
    const out = [], has = id => st.spirits.includes(id), fl = f => st.flags.includes(f), mt = milestoneTurns(st.T);
    const rm = (ids, why) => ids.forEach(id => { if (has(id) && mutate(st, 'FORCE', id)) out.push(why + ': ' + spirit(id).n + ' cleared.'); });
    const gov = sideOf(st) === 'gov', G = gov ? { voice: 'TERM', money: 'BUDGET' } : { voice: 'CHANGE', money: 'PLAN' };
    st.moodDone = st.moodDone || []; const once = k => !st.moodDone.includes(k) && !!st.moodDone.push(k), say = x => { if (x) out.push(x); };
    // only the government can move the cash rate and the housing shortfall
    if (gov && st.turn === mt[2] && fl('PASSED_PBO_CLEAN') && st.unity >= 65) rm(['RBA_485_SQUEEZE', 'RBA_RATE_RELIEF_HORIZON'], 'Clean costings and a united team');
    if (gov && fl('PRESS_CLUB_HOUSING') && fl('MORTGAGE_BLITZ')) rm(['HOUSING_SHORTFALL_400K', 'HOUSING_ACCORD_TRACTION', 'HOUSING_REVOLT'], 'Housing compact plus the suburbs blitz');
    // your side’s own moods. In government: the third term and the budget. Out of it: the mood for change and your plan
    [['M12_WIN', 'The Press Club landed'], ['M18_WIN', 'You won the debate']].forEach(([f, why]) => { if (fl(f) && once('win:' + f)) say(moodStep(st, G.voice, 'better', why)); });
    if (st.unity < 35 && once('divided')) say(moodStep(st, G.voice, 'worse', 'A divided team'));
    if (fl('PASSED_PBO_CLEAN') && once('costed')) say(moodStep(st, G.money, 'better', 'Clean costings'));
    if (!fl('PASSED_PBO_CLEAN') && newBn(st) >= LEDGER.attack && once('uncosted')) say(moodStep(st, G.money, 'worse', `$${Math.round(newBn(st))} billion in promises and no clean costings`));
    if (st.party !== 'ALP' && fl('PASSED_PBO_CLEAN') && st.turn >= mt[1] && !fl('MEDICARE_AUDITED')) { setFlag(st, 'MEDICARE_AUDITED'); rm(['MEDICARE_JULY_PACKAGE', 'MEDICARE_GAP_STRAIN'], 'Your costings audit of Labor’s spending'); }
    const gain = pr && st.nat0 ? (pr.nat[st.party] - st.nat0[st.party]) : 0;
    if (!has('CAMPAIGN_WAVE') && st.mom >= 6 && gain >= 1.5) { mutate(st, 'FORCE', 'CAMPAIGN_FREEFALL'); st.spirits.push('CAMPAIGN_WAVE'); out.push('Your campaign has caught a wave: sustained momentum now adds to your vote every turn.'); }
    else if (has('CAMPAIGN_WAVE') && st.mom <= 2) { mutate(st, 'FORCE', 'CAMPAIGN_WAVE'); out.push('The wave has broken: momentum has stalled.'); }
    if (!has('CAMPAIGN_FREEFALL') && st.mom <= -5 && gain <= -1.5) { mutate(st, 'FORCE', 'CAMPAIGN_WAVE'); st.spirits.push('CAMPAIGN_FREEFALL'); out.push('Your campaign is in freefall: bad news now costs you votes every turn.'); say(moodStep(st, G.voice, 'worse', 'The freefall')); }
    else if (has('CAMPAIGN_FREEFALL') && st.mom >= -1) { mutate(st, 'FORCE', 'CAMPAIGN_FREEFALL'); out.push('The freefall has stopped.'); }
    if (has('ANTI_ESTABLISHMENT_CYNICISM') && st.unity < 35) { mutate(st, 'EXPAND', 'ANTI_ESTABLISHMENT_CYNICISM'); out.push('A divided team feeds the mood: Canberra cynicism becomes “throw the bums out”.'); }
    if (st.turn === mt[3] && fl('M12_WIN') && fl('M18_WIN') && st.unity >= 60) rm(['ANTI_ESTABLISHMENT_CYNICISM', 'CAUTIOUS_REENGAGEMENT'], 'Two big wins with a united team');
    if (pr && pr.nat.ONP > pr.nat.LNP + 3 && pr.seats.ONP > pr.seats.LNP && !has('NEW_RIGHT_REALIGNMENT')) {
      const k = st.spirits.findIndex(id => spirit(id).grp === 'RIGHT'); if (k >= 0) { st.spirits[k] = 'NEW_RIGHT_REALIGNMENT'; out.push('One Nation has overtaken the Coalition: the right realigns.'); } }
    return out;
  }
  // a headline for cards that came without one: the leader’s surname and the option, turned into a news verb
  const HL_IRR = { have: 'has', do: 'does', go: 'goes', be: 'is' };
  const HL_VERBS = new Set([...ACTS, 'back', 'keep', 'hold', 'put', 'scale', 'promise', 'target', 'take', 'warn', 'deflect', 'defend', 'attack', 'champion', 'deploy', 'avoid', 'reject', 'oppose', 'ignore', 'let', 'run', 'rule', 'signal', 'urge', 'threaten', 'brush', 'pivot', 'blame', 'accuse', 'wear', 'soften', 'convene', 'reassure', 'stand', 'insist', 'embrace', 'split', 'blitz', 'restrict', 'pull', 'replace', 'buy', 'charter', 'thank', 'fire', 'adopt', 'surge', 'stay', 'lead', 'crack', 'front', 'claim', 'point', 'dismiss', 'tailor', 'counter-attack', 'demand', 'seek', 'send', 'wait', 'make', 'release', 'turn', 'process', 'have', 'do', 'go', 'shout', 'talk', 'skip', 'cook', 'bring', 'play', 'hang', 'complain', 'correct', 'laugh', 'accept', 'decline', 'agree', 'refuse', 'give', 'drop', 'find', 'name', 'say', 'concede', 'tell', 'unveil', 'announce', 'deliver', 'spend', 'pour', 'call', 'end', 'start', 'pass', 'stop', 'join', 'water', 'rely', 'stick', 'rein', 'broker', 'crush', 'pause', 'reward', 'publish', 'use', 'pitch', 'win', 'issue', 'invite', 'denounce', 'propose', 'pursue', 'argue', 'direct', 'negotiate', 'delay', 'reserve', 'relocate', 'train', 'apologise', 'privatise', 'slash', 'tax', 'deport', 'seal', 'upgrade', 'speed', 'ring-fence', 'fix']);
  const HL_CONJ = v => { const lc = v.toLowerCase(); if (HL_IRR[lc]) return HL_IRR[lc]; return /(s|sh|ch|x|z|o)$/.test(lc) ? lc + 'es' : /[^aeiou]y$/.test(lc) ? lc.slice(0, -1) + 'ies' : lc + 's'; };
  const HL_KEEP_CAP = /^(ACCC|AFP|AI|AUKUS|ABC|SBS|ACT|ADF|APS|CPI|DEM|DVA|EPA|EV|FBT|FOI|GDP|GP|GST|HECS|ID|IR|KAP|LNP|M1|NACC|NDIS|NSW|NT|ONP|PALM|PBO|PBS|QLD|RBA|SA|TAFE|TAS|WA|Australian|Indo-Pacific|Torrens|Canberra|Geelong|Darwin|Brisbane|Adelaide|Perth|Hobart|Sydney|Melbourne|Medicare|CopperString|Snowy|Marinus|Whyalla|Collie|Kemerton|Derwent|Bruce|Princes|Western|Far|Northern|South-West|Great|Pacific|Asia|Labor|Coalition|Nationals|Greens|Teals|Democrats|Joyce|Hanson|Future|National|People’s|Your|Fee-Free)\b/;
  const HL_NOUNY = new Set(['support', 'water', 'fire', 'lower', 'lead', 'use', 'point', 'claim', 'demand', 'signal', 'pitch', 'pass', 'cut', 'cap', 'tax', 'fund', 'grant', 'boost', 'lift', 'lock', 'link', 'match', 'stand', 'turn', 'call', 'scale', 'offset', 'trim', 'drop', 'rule', 'blame', 'play', 'name', 'run', 'focus', 'open', 'close', 'press', 'pause', 'set', 'stay', 'end', 'start', 'stop', 'back', 'build', 'put', 'roll', 'rein', 'wait', 'talk', 'hang', 'give', 'find', 'say']);
  function headline(st, x) {
    const sn = ldrOf(st).name.split(' ').slice(-1)[0];
    const clean = x.replace(/\.$/, '').trim();
    const w = clean.split(' '), v = w[0], lc = v.toLowerCase();
    if (/^[A-Z][a-z'’-]+$/.test(v) && HL_VERBS.has(lc)) {
      let rest = w.slice(1).join(' ').replace(/\byour\b/g, 'their');
      // conjugate clear second/third imperative verbs after " and " or ", " (skipping hyphenated modifiers and noun-phrase tails)
      if (lc !== 'promise') {
        const conjClause = (m, lead, sep, v2, next) => {
          if (!HL_VERBS.has(v2)) return m;
          const phrasal = (v2 === 'focus' && next === 'on') || (v2 === 'lock' && next === 'in') || (v2 === 'rule' && next === 'out') || (v2 === 'crack' && next === 'down') || (v2 === 'roll' && next === 'out') || (v2 === 'press' && next === 'ahead') || (v2 === 'fire' && next === 'back') || (v2 === 'brush' && next === 'off') || (v2 === 'back' && next === 'down') || (v2 === 'stand' && /^(with|by|firm)$/.test(next)) || (v2 === 'run' && /^(a|an|open|targeted)$/.test(next)) || (v2 === 'open' && /^(up|routes|the|a|\d)/.test(next)) || (v2 === 'close' && /^(offshore|family|the|a)/.test(next));
          if (v2 === 'fund') {
            if (/^(and|or|for|of|in|to|on|with|from|by|at|as)$/i.test(next)) return m;
            return lead + sep + HL_CONJ(v2);
          }
          if (!phrasal && HL_NOUNY.has(v2) && /^(and|or|for|of|in|to|on|with|from|by|at|as|into|without|while|until|over|under|through|across|before|after|interest|rates|cuts|caps|grants|funds|rules|laws|reform|relief|offsets|credits|incentives|levies|taxes|charges|prices|bills|hubs|plans|deals|targets|schemes|programs|standards|mandates|settings|permits|approvals|upgrades|projects|services|jobs|homes|places|training|measures|powers|checks|audits|reviews|inquiries|subsidies|rebates|reserves|corridors|estates|zones|stations|lines|plants|networks|systems|markets|sectors|exports|imports|stocks|works|sites|centres|clinics|beds|wards|schools|loans|fees|fines|penalties|tests|checks|caps|limits|quotas|targets|bonuses|payments|packages|programs|initiatives|reforms|strategies|agreements|compacts|accords|pacts|policies|legislation|bills|acts|laws|rules|codes|guidelines|benchmarks|targets|thresholds|exemptions|carve-outs|safeguards|protections|guarantees|commitments|promises|pledges|proposals|measures|steps|actions|efforts|drives|pushes|campaigns|blitzes|tours|rallies|events|forums|summits|roundtables|panels|committees|commissions|inquiries|audits|reviews|reports|studies|trials|pilots|tests|checks)$/i.test(next)) return m;
          return lead + sep + HL_CONJ(v2);
        };
        rest = rest.replace(/(^| )(and )([a-z-]+)(?= ([A-Za-z0-9$“‘][A-Za-z0-9’'-]*))/g, conjClause);
        rest = rest.replace(/(, )([a-z-]+) (?=[^,]*and )/g, (m, sep, v2) => {
          if (!HL_VERBS.has(v2) || (HL_NOUNY.has(v2) && !/^(boost|speed|apologise)$/.test(v2))) return m;
          return sep + HL_CONJ(v2) + ' ';
        });
      }
      return `${sn} ${HL_CONJ(v)} ${rest}`.replace(/\s+/g, ' ').trim();
    }
    const body = HL_KEEP_CAP.test(clean) ? clean : clean.charAt(0).toLowerCase() + clean.slice(1);
    return `${sn} backs ${body}`;
  }

  // the clipping’s colour follows the seat change it reports; only when the seats do not move does it judge the pick against the card’s typical answer
  const tone = (pd, net) => pd > 0 ? 'up' : pd < 0 ? 'dn' : net > 0.15 ? 'up' : net < -0.15 ? 'dn' : 'flat';
  // choose an option on the current card
  // a spending promise: an answer that funds, subsidises, rebates or cuts a tax adds a rough cost to the ledger
  // what a promise costs, in billions: the amount the answer names, or a rough $2–6 billion when it names none.
  // Read from the answer as written for everyone (x0), so a promise costs the same whoever makes it
  const statedBn = x => { let t = 0; (x || '').replace(/\$(\d+(?:\.\d+)?)\s*(billion|million)\b/gi, (m, v, u) => { t += u.toLowerCase() === 'billion' ? +v : +v / 1000; return m; }); return t ? Math.max(0.1, Math.round(t * 10) / 10) : 0; };
  const promiseBn = o => statedBn(o.x0 || o.x) || 2 + ((hash(o.x0 || o.x) >>> 0) % 5);
  // a full card: a turn of its own. Interruptions are not, except the debate’s opening question; the debate’s closing exchange never is
  function fullOf(st, c) { const camp = st.phase === 'CAMPAIGN', op = camp && isDebOpener(st, c), fin = camp && c.id === 'DEB3' && !!(st.deb && st.deb.opener); return (!INTERRUPT.has(c.id) || op) && !fin; }
  // policy cards: full cards, and the one interruption that asks for policy (world news). Their promises go on the ledger, and their answers get a kind
  const policyCard = (st, c) => st.phase === 'CAMPAIGN' && (fullOf(st, c) || c.id === 'WORLD');
  // a new spending promise goes on the ledger: the same rule for the card’s label and for the choice itself
  function promiseOf(st, c, o) { return policyCard(st, c) && C.isPromise(o) ? promiseBn(o) : 0; }
  // what kind of answer this is: a promise (with its rough cost), a position on an issue, or a campaign tactic. Null off the campaign trail and on interruptions other than world news
  function kindOf(st, c, o) { if (!policyCard(st, c)) return null; const bn = promiseOf(st, c, o);
    return bn ? { k: 'promise', bn, stated: !!statedBn(o.x0 || o.x) } : (typeof o.lean === 'number' || o.st) ? { k: 'position' } : { k: 'tactic' }; }
  function choose(st, i) {
    ens(st);
    const c = cardFor(st), o = c && c.opts.find(x => x.i === i); if (!o) return null;
    if (o.cost && st.pp < o.cost) return null;
    const kd = kindOf(st, c, o), prBn = promiseOf(st, c, o), sts = (o.st || '').split(' ').filter(Boolean), onMsg = st.phase === 'CAMPAIGN' && st.platOn && st.platSt && sts.some(x => st.platSt[issOf(x)] === x.slice(-1)) && !sts.some(x => st.platSt[issOf(x)] && st.platSt[issOf(x)] !== x.slice(-1));
    const camp = st.phase === 'CAMPAIGN', debOpener = camp && isDebOpener(st, c), debFinish = camp && c.id === 'DEB3' && !!(st.deb && st.deb.opener);
    const off = st.phase === 'CAMPAIGN' && offBrand(st.party, o), ctx = { tag: o.tag || c.tag, gaffe: c.gaffe, onMsg, offBrand: off }, u0 = st.unity, interrupt = (INTERRUPT.has(c.id) || debOpener) && !debFinish, s0 = (st.seats || {})[st.party] || 0, extra = {};
    let ok = null, e = o.e || {};
    if (o.rng) { const p = chance(st, o.rng, ctx.tag); ok = rnd(st) < p; e = ok ? o.rng.ok : o.rng.no; if (!debOpener) st.nextBonus = 0; }
    if (debOpener && st.deb) {
      const openWin = o.rng ? !!ok : (o.only && !o.cursed) ? true : rnd(st) < chance(st, { k: 'd', min: o.cursed ? 2 : 1 }, ctx.tag);
      const cl = c.clash || null, tot = c.debTotal || st.deb.total || 4;
      st.deb.wins += openWin ? 1 : 0; st.deb.openWin = openWin;
      extra.deb = { n: 1, ex: 0, opener: true, total: tot, win: openWin, rival: st.deb.rival, clash: cl ? cl.k : null, how: o.rng ? (openWin ? 'rng_ok' : 'rng_no') : (o.only && !o.cursed ? 'sig' : 'steady') };
    } else if (o.deb) {   // a debate exchange: attack beats a one-liner, calm beats attack, a one-liner beats calm; a mirror comes down to skill
      const ex = c.debEx || c.deb, qn = c.deb, tot = c.debTotal || (st.deb && st.deb.total) || 3;
      const theirs = st.deb.styles[ex - 1], beats = { a: 'z', d: 'a', z: 'd' };
      ok = o.deb === theirs ? rnd(st) < chance(st, { k: 'd', min: 1 }, 'GENERAL') : beats[o.deb] === theirs;
      const cl = c.clash; e = ok ? { o: 0.35 + (cl && cl.k !== 'them' ? (cl.k === 'clash' ? 0.15 : 0.08) : 0), m: 1 } : { o: -0.3 - (cl && cl.k === 'them' ? 0.12 : 0), m: -1 };
      st.deb.wins += ok ? 1 : 0; extra.deb = { n: qn, ex, total: tot, mine: o.deb, theirs, win: ok, rival: st.deb.rival, clash: cl ? cl.k : null };
      if (ex === 3) { st.debWins = st.deb.wins; st.debTotal = tot; st.nextBonus = 0; if (st.debWins >= Math.ceil((tot + 1) / 2)) setFlag(st, 'M18_WIN'); } }
    let fx;
    // a by-election is local: only the seat, unity and Political Power move (momentum here counts as half a point in the seat)
    if (st.phase === 'BYELECTION') { const { u, m, pp } = e, b = (e.b || 0) + (m || 0) * 0.5; fx = apply(st, { u, pp }, ctx);
      if (b) { st.by.m = +(st.by.m + b).toFixed(1); fx.unshift(['Your vote in ' + st.by.seat, b, b > 0, 'pf']); } extra.bym = st.by.m; }
    // a leadership spill moves caucus votes, unity and Power only; its effect on the polls comes once, when it ends
    else if (st.phase === 'SPILL') { const { v, u, pp, f, nats, pact } = e; fx = apply(st, { v, u, pp, f, nats, pact }, ctx); }
    else fx = apply(st, e, ctx);
    if (extra.deb && extra.deb.opener && extra.deb.clash === 'clash' && extra.deb.win) fx.push(['Platforms clashed on energy: the contrast cut through', 0, true, 'sp']);
    else if (extra.deb && !extra.deb.opener && extra.deb.clash && (extra.deb.win ? extra.deb.clash !== 'them' : extra.deb.clash === 'them')) fx.push([extra.deb.clash === 'clash' ? 'Platforms clashed: the contrast cut through' : extra.deb.clash === 'me' ? 'Your promise on the topic gave you the edge' : 'Their promise on the topic gave them the edge', 0, extra.deb.win, 'sp']);
    if (off) { extra.offBrand = true; st.offBrands = (st.offBrands || 0) + 1; fx.push(['Off-brand for ' + offWho(st.party) + ': voters doubt you mean it', 0, false, 'sp']); const du = Math.min(OFF_U, st.unity); if (du) { st.unity -= du; fx.push(['Caucus unity', -du, false, 'u']); } }
    if (o.flag) setFlag(st, o.flag);   // a named flag on the answer itself, so follow-up cards survive reordering
    // leader-only answers go into the collection
    if (o.lo) { if (!st.lo.includes(o.lo)) st.lo.push(o.lo); loAdd(o.lo); }
    // a backflip: taking the other side of an issue you have already taken a side on
    if (sts.length && camp) sts.forEach(stc => { const [iss, sg] = [stc.slice(0, -1), stc.slice(-1)], prev = st.stances[iss];
      if (prev && prev !== sg) { st.backflips++; extra.backflip = iss; fx.push(['Backflip on ' + (C.stanceNames[iss] || iss), 0, false, 'sp'], ...apply(st, { o: -0.35, m: -2, u: -3 }, { gaffe: true }));
        // breaking the platform: every bonus it gave is gone (its costs stay on the ledger)
        if (st.platOn && st.platSt && st.platSt[iss] && st.platSt[iss] !== sg) { st.platOn = false; st.platBroke = iss; extra.platBroke = iss; const du = Math.min(st.platU || 0, st.unity); st.unity -= du;
          fx.push(['Platform broken: its vote and unity bonuses are gone', 0, false, 'sp']); if (du) fx.push(['Caucus unity', -du, false, 'u']); } }
      else if (onMsg && st.platSt[iss] === sg) { fx.push(['On message: matches your platform (+10%)', 0, true, 'sp']); st.platHits = st.platHits || {}; st.platHits[iss] = (st.platHits[iss] || 0) + 1; }
      st.stances[iss] = sg; });
    const fullCard = (!interrupt || debOpener) && !debFinish;
    // the promise ledger
    if (prBn) { st.ledger.n++; st.ledger.bn = Math.round((st.ledger.bn + prBn) * 10) / 10; extra.promise = prBn; if (statedBn(o.x0 || o.x)) extra.promiseStated = true; }
    if (c.id === 'LATE' && (banked(st) + (st.bank || 0)) > 0) extra.banked = Math.round((banked(st) + (st.bank || 0)) * 100);
    if (c.id === 'DOOR') { st.doors.n++; if (o.timeout) st.doors.t++; extra.door = o.timeout ? 'timeout' : 'answered'; }
    if (c.id === 'RECOVER' && o.recover === 'double' && ok) setFlag(st, 'DOUBLED_DOWN');
    const p1 = camp ? project(st).seats[st.party] : null; let p2 = p1;
    if (st.phase === 'CAMPAIGN' && fullCard && c.id !== 'QUIET') {
      const ws = c.opts.filter(x => !x.cost || st.pp >= x.cost).map(x => optWorth(st, x, x.tag || c.tag)), mean = ws.reduce((a, b) => a + b, 0) / ws.length;
      const back = -TUNE.k * dOf(st).k * mean * VSCALE * (1 - banked(st)) * (st.party === 'ONP' ? TUNE.onp : (st.party === 'KAP' || st.party === 'DEM') ? 1.15 : 1); if (back) { addPty(st.acc.n, st.party, back); if (Math.abs(back) >= 0.02) fx.push(['Rivals answer back', back, back > 0, 'v']); }
      p2 = project(st).seats[st.party]; }
    if (fullCard && c.id !== 'QUIET') { st.used.push(c.id); st.lastTag = c.tag || null; const k = TOPIC[c.id];
      if (k) { st.topics = st.topics || {}; const u = st.topics[k] = st.topics[k] || { n: 0, last: -99 }; u.n++; u.last = st.turn; } }
    if (st.leader === 'tim_wilson' && /PBO|B2_16|B3_02/.test(c.id) && c.mile === 2 && ((o.e || {}).f || []).includes('PASSED_PBO_CLEAN')) {   // clean costings: Wilson’s home ground
      st.mom = clamp(st.mom + 2, -10, 10); fx.push(['Momentum', 2, true, 'm']); }
    const notes = [], entry = { phase: st.phase, turn: st.turn, card: c.id, t: c.t, opt: o.x, h: o.h || (c.id.startsWith('CAMP_') || c.id.startsWith('SEAT_') ? headline(st, o.x) : c.t), ok, fx, interrupt, kind: kd ? kd.k : null, ...extra };
    const rivalMile = (rivalNotes) => {
      const riv = rivalOf(st), base = cardById(c.id), wf = x => fitW(riv, x, x.rng ? 0.55 * worth(x.rng.ok, riv) + 0.45 * worth(x.rng.no, riv) : worth(x.e, riv));
      // your rival plays the same milestone, picking what suits them best (with a little noise)
      // their personality shapes the pick: a populist reaches for the edges and big promises, a small target stays in the centre and spends little, a wonk prefers the sure thing
      const ai = st.platform ? rivalAI(st) : { k: '' }, lean = x => typeof x.lean === 'number' ? Math.abs(x.lean) : 1;
      const bias = x => ai.k === 'populist' ? 0.05 * lean(x) + (C.isPromise(x) ? 0.03 : 0) : ai.k === 'small' ? -0.05 * lean(x) - (C.isPromise(x) ? 0.03 : 0) : ai.k === 'wonk' ? (x.rng ? -0.04 : 0.02) : 0;
      const best = base.opts.filter(x => !x.only && !x.cost).map(x => [x, wf(x) + bias(x) + gauss(st) * 0.15]).sort((a, b) => b[1] - a[1])[0];
      const sm = ai.k === 'small' ? 0.75 : ai.k === 'wonk' ? 1.1 : ai.k === 'populist' ? (rnd(st) < 0.25 ? -0.6 : 1.35) : 0.9;
      const amt = +clamp(Math.max(0.05, wf(best[0])) * 0.55 * VSCALE * dOf(st).rival * Math.abs(sm), 0.05, 0.9).toFixed(2) * Math.sign(sm); addPty(st.acc.n, riv, amt);
      if (ai.k === 'attack') { const hit = +(Math.abs(amt) * 0.35).toFixed(2); addPty(st.acc.n, st.party, -hit);
        if (!rivalNotes || !rivalNotes.length) notes.push(`${ai.who.split(' ').slice(-1)[0]} takes aim at you in the response.`); }
      if (sm < 0) notes.push(`${ai.who.split(' ').slice(-1)[0]} overreaches with the response, and it backfires.`);
      const R = incOf(riv); entry.rival = { p: riv, who: R ? R.name : C.PARTIES_N(riv), x: promiseFor(riv, best[0].x, base, best[0]), amt, t: pick(st, C.rival[riv] || ['']) };
      if (c.mile === 3 || c.mile === 5) { const ex = { fx: [], notes: [], endorse: [] }; endorse(st, ex); if (ex.endorse.length) { entry.endorse = ex.endorse; fx.push(...ex.fx); notes.push(...ex.notes); } }
    };
    if (extra.backflip) notes.push(`XYZ News: ${sname(st)} backflips on ${C.stanceNames[extra.backflip] || extra.backflip}.`);
    if (extra.platBroke) notes.push(`Your platform is in tatters: the backflip on ${C.stanceNames[extra.platBroke] || extra.platBroke} breaks a promise you took to the election, and every vote and unity bonus from the platform is gone.`);
    if (extra.deb && (extra.deb.ex === 3 || (!extra.deb.ex && extra.deb.n === 3))) { const tot = extra.deb.total || 3; notes.push(`The worm: you won ${st.deb.wins} of ${tot} ${tot === 4 ? 'questions' : 'exchanges'}.`); }
    if (extra.promise && newBn(st) >= LEDGER.attack && st.turn >= 8 && !st.flags.includes('MONEY_DONE')) { setFlag(st, 'MONEY_DONE'); st.queue.push('MONEY'); notes.push(`Your rivals are adding up your promises: about $${Math.round(st.ledger.bn)} billion.`); }
    if (st.phase === 'BYELECTION') {
      if (st.turn >= 5) { const L = ldrOf(st), res = +clamp(st.by.m + gauss(st) * 1.2, 30, 75).toFixed(1), sw = +(res - st.by.m0).toFixed(1); st.by.res = res; st.by.sw = sw;
        byTable(st);
        if (res < 50) { st.phase = 'FAILED'; st.failWhy = 'by'; entry.notes = [`You lose the ${st.by.seat} by-election, ${res.toFixed(1)}% to ${(100 - res).toFixed(1)}%. The comeback is over before it starts.`]; entry.by = st.by; entry.ach = A.check(st, null); st.log.push(entry); save(st); return entry; }
        notes.push(`You win ${st.by.seat}: ${res.toFixed(1)}% to ${(100 - res).toFixed(1)}% after preferences.`); entry.by = st.by;
        const swl = `a swing of ${sw >= 0 ? '+' : '−'}${Math.abs(sw).toFixed(1)} points ${sw >= 0 ? 'to' : 'against'} you from a start of ${st.by.m0.toFixed(1)}%`;
        // the reward is measured from where the seat started, not from 50%
        if (st.inc) { const pb = clamp(Math.round(sw * 3), 0, 20); st.pp += pb;
          notes.push(`${swl[0].toUpperCase() + swl.slice(1)}: ${pb ? `+${pb} Political Power for the campaign` : 'no bonus'}.`); st.phase = 'CAMPAIGN'; st.turn = 1; startCampaign(st); notes.push('The general election campaign begins.'); }
        else { const vb = L && L.id === 'mark_latham' ? clamp(Math.round(sw * 1.1), 0, 6) : clamp(Math.round(sw * 1.1), 0, 7); st.by.vb = vb; st.votes = clamp(st.votes + vb, 0, 100);
          notes.push(vb ? `${swl[0].toUpperCase() + swl.slice(1)}: +${vb} caucus votes for your challenge.` : `${swl[0].toUpperCase() + swl.slice(1)}: nobody in the party room is impressed, so no extra caucus votes.`);
          st.phase = 'SPILL'; st.turn = 1; notes.push('Now for the leadership.'); }
      } else st.turn++;
    } else if (st.phase === 'SPILL') {
      if (c.ballot && st.votes < 50) { st.phase = 'FAILED'; st.failWhy = 'spill'; entry.notes = ['The spill motion fails. You are banished to the backbench.']; entry.ach = A.check(st, null); st.log.push(entry); save(st); return entry; }
      if (st.turn >= 5) { st.spillWon = true; const L = ldrOf(st);
        // the change of leader reaches the polls once, now: a decisive win brings a lift, a bloodied one costs votes
        const shift = st.votes >= 60 ? 0.6 : st.votes > 53 ? 0.3 : -0.5; addPty(st.acc.n, st.party, shift * VSCALE); entry.shift = shift;
        if (st.votes <= 53) { st.unity -= 10; notes.push(`A bloodied win on ${Math.round(st.votes)}%: unity −10, and the change of leader costs you votes.`); }
        else notes.push(`A ${st.votes >= 60 ? 'decisive' : 'clear'} win on ${Math.round(st.votes)}%: the change of leader gives you a ${st.votes >= 60 ? 'strong' : 'small'} lift in the polls.`);
        let adj = L.unityAdj || 0; if (L.schism && st.flags.includes('SPILL_HANSON_BLESSING')) adj += L.schism; st.unity = clamp(st.unity + adj, 0, 100);
        if (adj) notes.push(`${L.minus[0]}: unity ${adj > 0 ? '+' : ''}${adj}.`);
        st.phase = 'CAMPAIGN'; st.turn = 1; startCampaign(st); notes.push(`You are the new ${C.PARTIES[st.party].n} leader. The campaign begins.`);
      } else st.turn++;
    } else if (interrupt) {
      st.queue = st.queue.filter(q => q !== c.id);
      if (debOpener && c.mile) rivalMile([]);
      if (c.id === 'REVOLT') { st.revolt = false; notes.push('The revolt is dealt with, for now.'); }
      if (c.id === 'SPEC' && e.spec === 'lost') { st.phase = 'FAILED'; st.failWhy = 'rolled'; entry.notes = ['You lose the party-room vote. Your party changes leader in the middle of the campaign.']; entry.ach = A.check(st, null); st.log.push(entry); save(st); return entry; }
      if (c.id === 'SPEC' && ok) notes.push('You win the snap vote. The speculation is over.');
    } else {
      if (debFinish) st.queue = st.queue.filter(q => q !== c.id);
      notes.push(...drift(st));
      const rivalNotes = rivalTurn(st);
      notes.push(...rivalNotes);
      const L = ldrOf(st), wk = st.T / 5, mt = milestoneTurns(st.T);
      if (L.clash && st.turn % wk === 0 && rnd(st) < L.clash) { addPty(st.acc.n, st.party, -0.4 * VSCALE); st.mom = clamp(st.mom - 1, -10, 10); notes.push('Off-message clash on the trail: the two big names contradict each other on camera.'); entry.clash = true; }
      // after each milestone a rival answers, visibly
      if (c.mile) rivalMile(rivalNotes);
      const pr = project(st); notes.push(...autoSpirits(st, pr));
      st.minUnity = Math.min(st.minUnity, st.unity);
      if (st.unity < 20) { st.revolt = true; notes.push('Unity has fallen below 20: a caucus revolt is coming.'); }
      else if (st.unity < 30 && !st.flags.includes('SPEC_DONE')) {
        if (st.specWarn) { setFlag(st, 'SPEC_DONE'); st.specWarn = false; st.queue.push('SPEC'); notes.push('Leadership whispers have boiled over: backbenchers are moving a snap spill motion.'); }
        else { st.specWarn = true; notes.push('Warning: caucus unity is under 30. Lift unity to 30+ on your next turn or face a leadership spill.'); }
      } else if (st.unity >= 30 && st.specWarn) { st.specWarn = false; notes.push('Caucus nerves steady: leadership talk subsides for now.'); }
      if (st.turn % wk === 0 && st.turn < st.T) { st.review = st.turn / wk; st.needTour = 1; st.prevRivTour = (st.rivTour || []).slice(); st.rivTour = rivalTourFor(st, st.review + 1); }
      // after a backfire, a gaffe or a clash, the morning-after card
      if (((debFinish ? (st.debWins != null && st.debWins <= 1) : ok === false) || entry.clash || notes.some(n => /fluffs a line/.test(n))) && rnd(st) < 0.6 && st.turn - (st.lastRecover || -9) >= 3 && !st.queue.includes('RECOVER')) { st.queue.push('RECOVER'); st.lastRecover = st.turn; }
      st.turn++;
      if (st.worldT == null && C.world) { st.worldT = 11 + Math.floor(rnd(st) * 9); st.worldI = Math.floor(rnd(st) * C.world.length); }
      if (st.turn === st.worldT && !st.flags.includes('WORLD_DONE') && st.turn !== mt[3]) { setFlag(st, 'WORLD_DONE'); st.queue.push('WORLD'); }
      if (st.turn === st.T - 1 && C.special.LATE && !st.flags.includes('LATE_DONE') && rnd(st) < 0.6) { setFlag(st, 'LATE_DONE'); st.queue.push('LATE'); }
      if (st.turn === mt[3]) { const opener = st.miles[mt[3]] || null; setDebate(st, opener); st.queue.push('PREP'); if (opener) st.queue.push(opener); st.queue.push('DEB1', 'DEB2', 'DEB3'); }
      // a doorstop: up to three a campaign, never on a milestone day
      else if (st.turn >= 3 && st.turn < st.T && !st.miles[st.turn] && st.doors.n < 3 && !st.queue.includes('DOOR') && rnd(st) < 0.16) {
        const left = C.doorstops.map((_, k) => k).filter(k => !st.doors.used.includes(k)); if (left.length) { st.doors.cur = pick(st, left); st.doors.used.push(st.doors.cur); st.queue.push('DOOR'); } }
      if (st.turn > st.T) st.phase = 'ELECTION';
      else { const g = ppGain(st); st.pp += g; st.ppEarned = (st.ppEarned || 0) + g; }
    }
    entry.notes = (entry.notes || []).concat(notes);
    const pr = project(st); entry.seatsBefore = st.seats; st.seats = pr.seats; st.nat = pr.nat; st.central = pr.central; entry.seats = pr.seats;
    const prevC = st.poll && st.poll.central ? st.poll.central.slice() : null;
    // the polls do not move during a by-election or a spill; they catch up when the campaign begins
    entry.pd = st.phase === 'SPILL' || st.phase === 'BYELECTION' ? 0 : runPolls(st, !interrupt);
    whyOf(st, entry, s0, p1, p2, pr.seats[st.party], camp && !interrupt); rippleOf(st, entry, prevC);
    if (camp && !interrupt && entry.turn % (st.T / 5) === 0) checkTarget(st, entry.notes);
    if (camp && !interrupt && entry.turn === 3 * (st.T / 5) && !st.audit) costings(st, entry);
    targetDue(st);
    if (!interrupt && st.phase !== 'SPILL' && entry.phase !== 'BYELECTION' && entry.phase !== 'SPILL') histPush(st, entry.turn);
    // the clipping’s tone: did this pick beat the card’s typical answer?
    { const sc = x => ((x.e || {}).v || 0) + ((x.e || {}).u || 0) / 3 + ((x.e || {}).o || 0) * 2;
      let net;
      if (entry.phase === 'BYELECTION') { const bb = x => x.rng ? 0.5 * ((x.rng.ok.b || 0) + (x.rng.no.b || 0)) : ((x.e || {}).b || 0), all = c.opts.map(bb), m = all.reduce((a, b) => a + b, 0) / all.length; net = ((e.b || 0) - m) / 2; }
      else if (entry.phase === 'SPILL') { const all = c.opts.map(sc), m = all.reduce((a, b) => a + b, 0) / all.length; net = (sc(o) - m) / 3; }
      else { const all = c.opts.map(x => optWorth(st, x, x.tag || c.tag)), m = all.reduce((a, b) => a + b, 0) / all.length; net = fitW(st.party, o, worth(e, st.party)) - m + (st.unity - u0) / 60; }
      entry.dn = net; entry.tone = tone(entry.phase === 'SPILL' || entry.phase === 'BYELECTION' ? 0 : entry.pd, net);
      if (extra.deb && entry.pd === 0 && entry.tone === 'flat') entry.tone = extra.deb.win ? 'up' : 'dn'; }
    if (st.phase === 'CAMPAIGN' || st.phase === 'SPILL' || st.phase === 'BYELECTION') st.cur = drawCard(st);
    entry.ach = A.check(st, null);
    st.log.push(entry); save(st); return entry;
  }
  // the weekly tour: two states, normal or hard pace
  function setTour(st, states, hard) {
    const week = Math.ceil(st.turn / (st.T / 5));
    st.tourWeeks = { ...st.tourWeeks, [week]: states.slice(0, 2) };
    st.tour = states.slice(0, 2); st.tourHard = !!hard; st.needTour = 0; st.review = 0; st.needTarget = 1; targetDue(st); st.cur = drawCard(st); save(st); }
  // ---- the pieces around a pick
  // why the seat count moved: your choice, the rivals answering back, the rest of the day’s news, and the polls themselves
  function whyOf(st, entry, s0, p1, p2, p3, full) { if (entry.phase === 'SPILL' || entry.phase === 'BYELECTION') return;
    entry.why = full ? { choice: p1 - s0, back: p2 - p1, news: p3 - p2, polls: entry.pd - (p3 - s0) } : { choice: p3 - s0, polls: entry.pd - (p3 - s0) }; }
  // the seats whose poll leader changed, so the map can flash them (gained for you, lost by you, or changed between others)
  function rippleOf(st, entry, prevC) { if (!prevC || !st.poll || !st.poll.central) return; const out = [];
    st.poll.central.forEach((g, i) => { const f = prevC[i]; if (f === g) return; out.push([i, mineG(st, g) ? 1 : mineG(st, f) ? -1 : 0]); }); entry.rip = out.slice(0, 40); }
  // the debate is set the day it comes round: the rival, the milestone opener, three further topics, how the rival will play each exchange, and a tip that is usually right
  function setDebate(st, opener) { const riv = rivalOf(st), R = incOf(riv), D = C.debate, lean = (R && D.lean[R.id]) || { a: 0.4, d: 0.35, z: 0.25 };
    const topics = (opener ? D.topics.filter(t => t !== 'energy prices') : D.topics).slice();
    for (let i = topics.length - 1; i > 0; i--) { const j = Math.floor(rnd(st) * (i + 1)); [topics[i], topics[j]] = [topics[j], topics[i]]; }
    const style = () => { let r = rnd(st); for (const k of ['a', 'd', 'z']) { r -= lean[k]; if (r <= 0) return k; } return 'z'; };
    const styles = [style(), style(), style()], tell = styles.map(x => rnd(st) < 0.7 ? x : pick(st, ['a', 'd', 'z'].filter(y => y !== x)));
    st.deb = { rival: riv, topics: topics.slice(0, 3), styles, tell, wins: 0, total: opener ? 4 : 3, opener: opener || null }; }
  // endorsements: each group scores your campaign; two points or more and they endorse you
  function endorse(st, out) { const got = st.endorse, cand = [];
    (C.endorsers || []).forEach(x => { if (got.includes(x.id) || (x.rival && got.includes(x.rival))) return; let sc = (x.base || {})[st.party] || 0;
      Object.entries(x.st || {}).forEach(([iss, [pl, mi]]) => { const v = st.stances[iss]; if (v === '+') sc += pl; else if (v === '-') sc += mi; });
      Object.entries(x.flags || {}).forEach(([f, v]) => { if (st.flags.includes(f)) sc += v; });
      if (x.nats && (st.nats != null ? st.nats >= x.nats : ldrOf(st).sb === 'Nationals')) sc += 1;
      if (x.lead) { const sp = (st.poll || st).seats, top = ['ALP', 'LNP', 'ONP', 'GRN', 'IND', 'KAP', 'DEM'].sort((a, b) => (sp[b] || 0) - (sp[a] || 0))[0]; if (top === st.party) sc += x.lead + (st.mom > 0 ? 1 : 0); }
      if (sc >= 2) cand.push([x, sc]); });
    // the strongest backers first; a rival only if its opposite number is not coming out too; two at most today
    cand.sort((a, b) => b[1] - a[1]).forEach(([x, sc]) => { if (out.endorse.length >= 2) return; const r = x.rival && cand.find(([y]) => y.id === x.rival);
      if (r && (r[1] > sc || (r[1] === sc && got.includes(r[0].id)))) return; if (x.rival && got.includes(x.rival)) return;
      got.push(x.id); out.fx.push(...apply(st, x.fx, {})); out.notes.push(`${x.n} endorse${x.plural ? '' : 's'} you.`); out.endorse.push(x.n); }); }
  // weekly targets: one goal a week, judged on the Friday; meeting it is worth Political Power and a point of momentum
  function targetDue(st) { if (!st.needTarget || st.phase !== 'CAMPAIGN' || !st.poll) return; st.needTarget = 0;
    const big = ['ALP', 'LNP', 'ONP'].includes(st.party), ks = ['seats', 'vote']; if (st.mom < 3) ks.push('mom'); if (st.unity < 75) ks.push('unity');
    const k = pick(st, ks), w = Math.min(5, Math.ceil(st.turn / (st.T / 5)));
    const v = k === 'seats' ? (st.poll.seats[st.party] || 0) + (big ? 3 : (st.party === 'KAP' || st.party === 'DEM') ? 2 : 1) : k === 'vote' ? +((st.poll.nat[st.party] || 0) + 0.5).toFixed(1) : k === 'mom' ? 3 : Math.max(50, Math.round(st.unity) - 5);
    st.target = { w, k, v }; }
  // the costings: at the end of week 3, Treasury and the Budget Office cost your promises. A funded platform earns trust; a black hole costs you.
  // A treasurer known for economic credibility halves the damage and lifts the reward.
  // the Budget Office grades the whole bill, platform included: a typical major-party platform is $40-50bn
  const AUDIT = { ok: 55, bad: 85 };
  function costings(st, entry) { const bn = Math.round((st.ledger || {}).bn || 0), T = st.team, tr = T ? mateInfo(st, T.tre, 'tre').traits : [], cred = tr.some(t => /econom|credib|budget|treasur|fiscal/i.test(t.n)) ? 1 : 0;
    const k = bn <= AUDIT.ok ? 'ok' : bn <= AUDIT.bad ? 'mid' : 'bad'; let e;
    if (k === 'ok') e = { o: 0.2 * (1 + 0.5 * cred), m: 1 }; else if (k === 'mid') e = { o: cred ? 0.05 : -0.05 }; else e = { o: -0.35 * (cred ? 0.5 : 1), m: cred ? -1 : -2, u: cred ? -1 : -3 };
    const fx = apply(st, e, { gaffe: k === 'bad' }); st.audit = { bn, k, cred: !!cred };
    entry.fx = (entry.fx || []).concat([[k === 'ok' ? `Costings: $${bn}bn and fully funded` : k === 'mid' ? `Costings: $${bn}bn, a stretch but credible` : `Costings: a $${bn}bn black hole`, 0, k !== 'bad', 'sp'], ...fx]);
    entry.notes = (entry.notes || []).concat([k === 'ok' ? `The Budget Office has costed your promises at $${bn}bn: fully funded.${cred ? ` ${T.tre}'s credibility helped it land.` : ''}` : k === 'mid' ? `The Budget Office has costed your promises at $${bn}bn. Economists call it a stretch.` : `The Budget Office has costed your promises at $${bn}bn and your rivals are calling it a black hole.${cred ? ` ${T.tre} limits the damage.` : ''}`]); }
  function checkTarget(st, notes) { const t = st.target; if (!t) return;
    const cur = t.k === 'seats' ? st.poll.seats[st.party] : t.k === 'vote' ? +st.poll.nat[st.party].toFixed(1) : t.k === 'mom' ? st.mom : Math.round(st.unity), ok = cur >= t.v;
    st.targets.push({ ...t, ok, got: cur }); st.target = null;
    if (ok) { st.pp += 10; st.mom = clamp(st.mom + 1, -10, 10); notes.push('Weekly target met: +10 Political Power and a point of momentum.'); } else notes.push('Weekly target missed.'); }
  function decisionsFor(st) {
    const L = ldrOf(st), syns = activeSynergies(st);
    const depDisc = syns.reduce((a, s) => a + (s.depDisc || 0), 0);
    const treDisc = syns.reduce((a, s) => a + (s.treDisc || 0), 0);
    const treTrim = syns.reduce((m, s) => Math.max(m, s.treTrim || 0), 0.15);
    const depNote = depDisc > 0 ? ` (${depDisc} PP synergy discount applied.)` : depDisc < 0 ? ` (+${-depDisc} PP anti-synergy penalty.)` : '';
    const treNote = treDisc > 0 ? ` (${treDisc} PP synergy discount applied.)` : treDisc < 0 ? ` (+${-treDisc} PP anti-synergy penalty.)` : '';
    const T = st.team, mates = T ? [
      { id: 'DEC_TEAM_DEP', cat: 'ticket', n: `Send ${T.dep} on the road`, d: `+0.6 in ${T.depSt ? stName(T.depSt) : 'their home state'} and +1 momentum: your deputy works the marginals at home.${depNote}`, cost: Math.max(12, 20 - depDisc), cd: 4, max: 3, e: { s: { [T.depSt || 'NSW']: 0.6 }, m: 1 } },
      { id: 'DEC_TEAM_TRE', cat: 'ticket', n: `${T.tre}’s economic statement`, d: `Trims ${Math.round(treTrim * 100)}% off the promises ledger, +0.3 in outer metro seats and +1 momentum.${treNote}`, cost: Math.max(15, 25 - treDisc), cd: 5, max: 2, e: { ledger: -treTrim, r: { OUT: 0.3 }, m: 1 } }] : [];
    const prefDesc = st.party === 'LNP'
      ? '+2.5 points of One Nation preferences to the Coalition and ends the split on the right. Friction: −0.55 in inner metro and −4 unity as moderates bristle.'
      : st.party === 'ALP'
        ? '+2.5 points of Greens preferences to Labor. Friction: −0.45 in outer metro, −0.4 in rural seats and −3 unity.'
        : '+2.5 points of preference flow on your flank. Friction: −0.35 national primary and −3 unity among purists.';
    return C.decisions.concat(mates).filter(d => (!d.party || d.party === st.party) && (!d.side || d.side === sideOf(st)) && (!d.rally || L.rally || (L.id === 'barnaby_joyce' && st.flags.includes('SPILL_HANSON_BLESSING')))).map(d => {
      const u = st.dec[d.id] || { n: 0, last: -99 }; let cost = st.party === 'ONP' && d.costONP ? d.costONP : d.cost; if (L.disc && L.disc[d.id]) cost = Math.round(cost * L.disc[d.id]);
      const wait = Math.max(0, u.last + d.cd - st.turn, (d.from || 0) - st.turn), left = d.max - u.n, eff = Math.pow(0.6, u.n);
      const natCoa = d.id === 'DEC_NATS_PEACE' && st.pact != null && st.nats == null;
      const prefOv = d.id === 'DEC_PREFERENCE_DEAL' ? { d: prefDesc } : {};
      return { ...d, ...(natCoa ? { d: '+20 Coalition agreement; +4 unity.', e: { pact: 20, u: 4 } } : {}), ...prefOv, cost, wait, left, eff, can: st.phase === 'CAMPAIGN' && !st.revolt && !st.queue.length && st.pp >= cost && !wait && left > 0 }; });
  }
  function enact(st, id) {
    const d = decisionsFor(st).find(x => x.id === id); if (!d || !d.can) return null;
    ens(st); const nat0 = st.nat[st.party], u0 = st.unity, s0 = st.seats[st.party]; st.pp -= d.cost; const u = st.dec[id] = st.dec[id] || { n: 0, last: -99 }; u.n++; u.last = st.turn;
    const fx = apply(st, d.e, { decision: true, dim: d.eff }); fx.unshift(['Political Power', -d.cost, false, 'pp']);
    const pr = project(st), notes = autoSpirits(st, pr), entry = { phase: st.phase, turn: st.turn, dec: id, t: d.n, fx, notes, seatsBefore: st.seats, seats: pr.seats, eff: d.eff };
    st.seats = pr.seats; st.nat = pr.nat; st.central = pr.central; const prevC = st.poll && st.poll.central ? st.poll.central.slice() : null; entry.pd = runPolls(st, false);
    whyOf(st, entry, s0, null, null, pr.seats[st.party], false); rippleOf(st, entry, prevC);
    entry.dn = pr.nat[st.party] - nat0 + (st.unity - u0) / 40 + (d.e.sta || d.e.internal ? 0.1 : 0); entry.tone = tone(entry.pd, entry.dn);
    entry.ach = A.check(st, null); st.log.push(entry); save(st); return entry;
  }

  // ---- election night: the full count with the campaign’s sandbox state
  function election(st, done) {
    const APP = window.APP; if (!st.saved) st.saved = clone(APP.getS());
    st.pollFinal = st.poll ? { seats: st.poll.seats, nat: st.poll.nat } : null;
    const x = buildS(st, APP.BASE); APP.setS(x); if (APP.setSeed) APP.setSeed(st.seed); APP.sync();
    APP._after = () => { st.result = resultOf(st);
      if (st.result.hung) { negSetup(st); if (st.neg.mode === 'watch') { negotiate(st, {}); finalize(st); } else { st.phase = 'HUNG'; save(st); } } else finalize(st);
      done && done(st); };
    APP.go();
  }
  function finalize(st) { st.phase = 'ENDED'; st.tier = tierOf(st); st.ach = A.check(st, st.result);
    if (st.party === 'KAP' && st.result && (st.result.seats.KAP || 0) >= 76) {
      try {
        const ck = 'es2028_campaign_cards_v1', raw = JSON.parse(localStorage.getItem(ck) || '{}') || {};
        raw.secrets = raw.secrets && typeof raw.secrets === 'object' ? raw.secrets : {};
        if (!raw.secrets.dem) { raw.secrets.dem = Date.now(); localStorage.setItem(ck, JSON.stringify(raw)); st.secretUnlock = 'DEM'; }
      } catch (e) {}
    }
    st.mateUnlock = mateUnlock(st);
    st.score = scoreOf(st); hallAdd(st); save(st);
    // tell the leaderboards (campaign-board.js) about the finished run
    try { window.dispatchEvent(new CustomEvent('cmp:finished', { detail: { leader: st.leader, party: st.party, tier: st.tier.n, k: st.tier.k, seats: st.result.seats[st.party], score: st.score || 0, diff: st.diff, daily: !!st.daily, iron: !!st.iron, day: today() } })); } catch (e) {} }
  // ---- a hung parliament. The two biggest of Labor, the Coalition and One Nation contend; everyone else is a bloc that can back either.
  // If you contend, you make offers; if you hold crossbench seats, you pick a side and a price; otherwise you watch.
  function blocKey(g) { const k = keyOf(g); if (k !== 'OTH') return k; const ab = window.APP.P[g].ab; return ab === 'KAP' || ab === 'XEN' ? ab : ab === 'AUD' ? 'DEM' : 'OTH'; }
  function negSetup(st) { const r = st.result, cnt = {}; (r.likely || []).forEach(g => { const k = blocKey(g); cnt[k] = (cnt[k] || 0) + 1; });
    const [A, B] = ['ALP', 'LNP', 'ONP', 'KAP', 'DEM'].sort((p, q) => (cnt[q] || 0) - (cnt[p] || 0));
    const blocs = Object.keys(cnt).filter(k => k !== A && k !== B && cnt[k] > 0).map(k => { const b = C.blocs[k] || C.blocs.OTH, lean = { ...b.lean };
      if (k === 'IND' && (A === 'LNP' || B === 'LNP')) { const L = st.party === 'LNP' ? st.leader : 'angus_taylor'; lean.LNP = (lean.LNP || 0) + (['josh_frydenberg', 'tim_wilson'].includes(L) ? 0.2 : L === 'andrew_hastie' ? -0.15 : 0); }
      return { k, n: b.n, seats: cnt[k], lean: { [A]: lean[A] || 0, [B]: lean[B] || 0 }, ask: b.ask }; }).sort((a, b) => b.seats - a.seats);
    const me = st.party, mode = me === A || me === B ? 'form' : (cnt[me] || 0) > 0 ? 'king' : 'watch';
    st.neg = { mode, A, B, me, sA: cnt[A] || 0, sB: cnt[B] || 0, mine: cnt[me] || 0, blocs }; }
  // settle it. form: offers {bloc: 0|1|2}; king: {back: A|B|null, ask: 1|2}
  function negotiate(st, ch) { const n = st.neg, r = st.result, me = n.me, offers = ch.offers || {}, rival = n.mode === 'form' ? (me === n.A ? n.B : n.A) : null;
    const backers = {}; let uCost = 0, kingOk = null;
    n.blocs.forEach(b => { if (n.mode === 'king' && b.k === me) return;
      const eff = { ...b.lean };
      if (n.mode === 'form') { const of = C.offers[offers[b.k] || 0]; if (of.b) { eff[me] += of.b * (b.lean[me] >= 0.2 ? 1 : 0.4); uCost += of.u; }
        if (b.lean[rival] >= 0.3) eff[rival] += 0.08 + rnd(st) * 0.17; }
      const vA = eff[n.A] + gauss(st) * 0.08, vB = eff[n.B] + gauss(st) * 0.08, top = vA >= vB ? n.A : n.B, tv = Math.max(vA, vB);
      backers[b.k] = tv >= 0.45 ? top : null; });
    if (n.mode === 'king' && ch.back) { const need = 76 - (ch.back === n.A ? n.sA : n.sB), pivotal = n.mine >= need - 4;
      kingOk = rnd(st) < (ch.ask === 2 ? 0.55 + (pivotal ? 0.3 : 0) : 0.92); backers[me] = kingOk ? ch.back : null; }
    if (uCost) st.unity = clamp(st.unity + Math.max(-20, uCost), 0, 100);
    const seatsOf = k => (n.blocs.find(b => b.k === k) || {}).seats || (k === me ? n.mine : 0);
    const tot = side => (side === n.A ? n.sA : n.sB) + Object.entries(backers).filter(([, v]) => v === side).reduce((a, [k]) => a + seatsOf(k), 0);
    const tA = tot(n.A), tB = tot(n.B);
    const gov = tA >= 76 && tA >= tB ? n.A : tB >= 76 ? n.B : tA > tB ? n.A : tB > tA ? n.B : (n.A === 'ALP' || n.B === 'ALP' ? 'ALP' : n.A);
    n.out = { backers, tA, tB, gov, offers, back: ch.back || null, ask: ch.ask || 0, kingOk, floor: (gov === n.A ? tA : tB) >= 76, full: Object.values(offers).filter(v => v === 2).length };
    r.gov = gov; save(st); return n.out; }
  function settle(st, ch) { if (st.phase !== 'HUNG') return null; const out = negotiate(st, ch); finalize(st); return out; }
  function resultOf(st) {
    const APP = window.APP, R = APP.getR(), D = APP.D, key = keyOf;
    const seats = { ALP: 0, LNP: 0, GRN: 0, ONP: 0, IND: 0, KAP: 0, DEM: 0, OTH: 0 }, stt = {}, rg = {};
    Object.values(C.RG).forEach(k => rg[k] = { total: 0 });
    R.likely.forEach((g, i) => { const k = key(g), s = D.seats[i]; seats[k]++; (stt[s.st] = stt[s.st] || {})[k] = (stt[s.st][k] || 0) + 1; rg[s.rg].total++; rg[s.rg][k] = (rg[s.rg][k] || 0) + 1; });
    const L = ldrOf(st), seat = (APP.DATA.leaders.find(l => l.name === L.name && l.party === (L.sb || C.PARTIES[st.party].ldr)) || {}).seat || '';
    const sn = st.by ? st.by.seat : seat.replace(/ \(.*$/, ''), si = D.seats.findIndex(s => s.n === sn);
    const leaderSeatWon = si < 0 ? null : key(R.likely[si]) === st.party;
    const hung = Object.keys(seats).every(k => seats[k] < 76);
    let gov = Object.keys(seats).find(k => seats[k] >= 76) || null;
    if (!gov) { const left = seats.ALP + seats.GRN, right = seats.LNP + seats.ONP; gov = right > left ? (seats.ONP > seats.LNP ? 'ONP' : 'LNP') : 'ALP'; }
    const tealLNP = C.TEAL.filter(n => { const i = D.seats.findIndex(s => s.n === n); return i >= 0 && key(R.likely[i]) === 'LNP'; }).length;
    const nat = project(st).nat;
    const spots = (st.spot || []).map(x => ({ n: x.n, st: x.st, inc: x.inc, poll: x.v, margin: R.margin?.[x.i]?.w === R.likely[x.i] ? R.margin[x.i].m : null, win: key(R.likely[x.i]), mine: key(R.likely[x.i]) === st.party }));
    // the Senate, from the same full count: Labor and the Greens on the left, the Coalition and One Nation on the right; 39 controls it
    let sen = null; try { const tot = R.senCentral.tot, S2 = APP.D && APP.D.sen2, dd = !!(APP.getS() && APP.getS().dd);
      const contArr = dd ? null : (S2 && S2.cont ? S2.cont : null);
      const wonArr = contArr ? tot.map((v, i) => Math.max(0, v - (contArr[i] || 0))) : tot;
      const f = formatSenate(st, tot, contArr, wonArr);
      sen = { ...f, dd, contested: dd ? 76 : 40, continuing: dd ? 0 : 36 }; } catch (e) { sen = null; }
    let close = null; try { (R.margin || []).forEach((m, i) => { if (m && (!close || m.m < close.m)) close = { m: m.m, n: D.seats[i].n, st: D.seats[i].st, w: key(m.w) }; }); } catch (e) {}
    const dis = st.disSeat && st.flags.includes('DISENDORSED') ? (() => { const i = D.seats.findIndex(s => s.n === st.disSeat); return i < 0 ? null : { n: st.disSeat, won: key(R.likely[i]) === st.party }; })() : null;
    return { seats, st: stt, rg, hung, gov, spots, sen, close, dis, tpp: +(APP.tpp() * 100).toFixed(1), nat, leaderSeat: si < 0 ? null : sn, leaderSeatWon, tealLNP, pA: R.pA, pC: R.pC, pH: R.pH, likely: R.likely.slice() };
  }
  function tierOf(st) { const t = C.tiers[st.party], k = t.findIndex(([, f]) => f(st.result)); return { k, n: t[k][0] }; }
  function scoreOf(st) { return Math.round((st.result.seats[st.party] * 10 + [400, 250, 100, 0][st.tier.k] + (st.ach || []).reduce((a, x) => a + (x.hard ? 25 : 10), 0)) * dOf(st).score * ((scenOf(st.scen) || {}).sc || 1) * (st.iron ? 1.5 : 1)); }
  // hand the finished campaign to the sandbox: the run ends, but the sandbox keeps the campaign’s settings to explore
  function release(st) { const APP = window.APP, x = APP.getS(); if (x) { x.preset = 'From your campaign'; delete x.campaign; } clear(); }
  // Ironman: walking away is recorded as a loss
  function abandon(st) { if (st && st.iron && st.phase !== 'ENDED') { try { const h = hall(); h.unshift({ at: Date.now(), leader: st.leader, party: st.party, tier: 'Abandoned', k: 3, seats: 0, score: 0, diff: st.diff, scen: st.scen, iron: true, ab: true }); localStorage.setItem(HOFKEY, JSON.stringify(h.slice(0, 60))); } catch (e) {} } clear(); }
  function exit(st) { const APP = window.APP; const s = st && st.saved ? st.saved : clone(APP.BASE); APP.setS(s); if (APP.setSeed) APP.setSeed(1); APP.sync(); APP.go(); clear(); }

  // ---- hall of fame and daily bests (this browser only)
  function hall() { try { return JSON.parse(localStorage.getItem(HOFKEY) || '[]') || []; } catch (e) { return []; } }
  function hallAdd(st) { try { const h = hall(); h.unshift({ at: Date.now(), leader: st.leader, party: st.party, tier: st.tier.n, k: st.tier.k, seats: st.result.seats[st.party], score: st.score, diff: st.diff, daily: st.daily, scen: st.scen, iron: !!st.iron, gov: st.result.gov === st.party });
    localStorage.setItem(HOFKEY, JSON.stringify(h.slice(0, 60)));
    if (st.daily) { const d = daily(); if (!d[st.daily] || d[st.daily].score < st.score) { d[st.daily] = { score: st.score, leader: st.leader, seats: st.result.seats[st.party] }; localStorage.setItem(DAILYKEY, JSON.stringify(d)); } } } catch (e) {} }
  // leader mastery: each leader’s best tier across finished campaigns (0 is the top tier)
  function mastery() { const m = {}; hall().forEach(x => { if (x.ab) return; if (m[x.leader] == null || x.k < m[x.leader]) m[x.leader] = x.k; }); return m; }
  // the leader-only answers you have tried, across every campaign
  const LOKEY = 'es2028_campaign_lo_v1';
  function loGet() { try { return JSON.parse(localStorage.getItem(LOKEY) || '{}') || {}; } catch (e) { return {}; } }
  function loAdd(id) { try { const g = loGet(); if (!g[id]) { g[id] = Date.now(); localStorage.setItem(LOKEY, JSON.stringify(g)); } } catch (e) {} }
  function daily() { try { return JSON.parse(localStorage.getItem(DAILYKEY) || '{}') || {}; } catch (e) { return {}; } }

  // ---- persistence
  function saveForm(st) { const x = { ...st }; delete x.central; if (x.poll) x.poll = { seats: x.poll.seats, nat: x.poll.nat }; if (x.result) { x.result = { ...x.result }; delete x.result.likely; } return x; }
  function save(st) { try { localStorage.setItem(RUNKEY, JSON.stringify(saveForm(st))); } catch (e) {} }
  // run codes: a campaign in progress, compressed into text you can paste on another device (not for Ironman runs)
  const b64u = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const unb64u = t => { const s = atob(t.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((t.length + 3) % 4)); const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
  async function exportCode(st) { if (!st || st.iron) return null; const json = JSON.stringify(saveForm(st));
    try { const buf = await new Response(new Blob([json]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer(); return 'ES28-' + b64u(new Uint8Array(buf)); }
    catch (e) { return 'ES28U-' + b64u(new TextEncoder().encode(json)); } }
  async function importCode(code) { const m = String(code || '').replace(/\s+/g, '').match(/^ES28(U?)-([A-Za-z0-9_-]+)$/); if (!m) return null;
    try { const bytes = unb64u(m[2]); const json = m[1] ? new TextDecoder().decode(bytes) : await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
      const s = JSON.parse(json); if (!s || s.v !== 2 || !ldrOf(s) || s.iron || ['ENDED', 'FAILED'].includes(s.phase)) return null; localStorage.setItem(RUNKEY, JSON.stringify(s)); return load(); } catch (e) { return null; } }
  function load() { try { const s = JSON.parse(localStorage.getItem(RUNKEY) || 'null'); if (!s || s.v !== 2 || !ldrOf(s)) return null; if (pinPolls(s)) save(s); ens(s);
    if (s.phase === 'CAMPAIGN' || s.phase === 'SPILL' || s.phase === 'BYELECTION' || s.phase === 'ELECTION') { const pr = project(s); s.central = pr.central; runPolls(s, false); } return s; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(RUNKEY); } catch (e) {} }

  return { headlineFor, promiseFor, statedBn, moodFor, moodPath, moodPreview, moodFx, sideOf, offBrand, offWho, OFF_K, OFF_U, PARTY_LEAN, kindOf, tierFor, lever, newRun, role, cardFor, choose, chance, debate, decisionsFor, enact, setTour, election, exit, load, clear, save, project, projectSenate, buildS, ldrOf, ppGain, milestoneTurns, spirit, banked, hall, daily, today, DIFF, dOf, release, scenOf,
    settle, abandon, mastery, coalitionMate, newBn, LEDGER, AUDIT_T: AUDIT, policiesFor, platformCost, TRE_USUAL, treUsual, partyOf, roleOk, LIKELY, likelyPlatform, likelyTeam, rivalTicket, ticketSynergy, activeSynergies, rivalTourFor, reshuffle, RESHUFFLE, AUDIT, teamPool, mateInfo, mateOnly, setup, clashOf: (id, ids) => { const p = POLICIES.find(x => x.id === id); return p ? clashOf(p, ids) : null; }, STANCE_L, promiseOf, platOn: st => !!(st.platform && st.platOn !== false), rivalAI, PLAT: { min: PLAT_MIN, max: PLAT_MAX, free: PLAT_FREE, pp: PLAT_PP }, AI, loGet, exportCode, importCode, rivalOf, rivals, incOf, keyOf, dailyScen: () => C.scenarios[(hash('es2028-' + today()) >>> 0) % C.scenarios.length], dailyLeader };
})();
