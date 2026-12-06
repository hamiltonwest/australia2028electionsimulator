// Campaign mode content, round 9: 34 additional regular leaders across Labor, the Coalition,
// the Nationals and the Greens. Each leader receives campaign perks, a signature and a cursed
// milestone answer, a personal card, comeback baggage where applicable, by-election seats,
// spill registration, and a unique Honour.
// All game content: options describe what the player chooses to do; nothing is presented as a quote from a real person.
(() => {
  const C = window.CAMPAIGN_DATA; if (!C) return;
  const E = (x, h, e, st) => ({ x, h, e, ...(st ? { st } : {}) });
  const G = (x, h, k, min, ok, no, st) => ({ x, h, rng: { k, min, ok, no }, ...(st ? { st } : {}) });
  const NEW = [], LO = [], ACH = [];

  const CAT = {
    ALP: 'Labor Leaders',
    LNP: 'Coalition Leaders',
    NAT: 'Nationals Leaders',
    GRN: 'Greens Leaders'
  };
  const S = (r, p) => (r && r.seats[p]) || 0;
  const won = (st, r) => !!r && r.gov === st.party;
  const maj = (st, r) => S(r, st.party) >= 76;
  const ST = (r, s, p) => (r && r.st[s] && r.st[s][p]) || 0;
  const lo = (st, id) => (st.lo || []).includes(id);

  const ICONS = {
    globe: '<circle class="k" cx="12" cy="12" r="8"/><path class="k" d="M4 12h16M12 4a11 11 0 0 1 0 16M12 4a11 11 0 0 0 0 16"/>',
    ledger: '<path class="k" d="M5.5 4.5h13v15h-13zM9 4.5v15M11.5 9h4.5M11.5 13h4.5"/>',
    chart: '<path class="k" d="M4.5 19.5h15M6.5 16l3.5-4.5 3.5 2.5 4.5-7M15.5 7h2.5v2.5"/>',
    tower: '<path class="k" d="M12 4.5v15M8.5 19.5h7M9 8.5a4.5 4.5 0 0 1 6 0M6.5 6.5a8 8 0 0 1 11 0"/>',
    storm: '<path class="k" d="M6.5 14.5h11a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6-1.5A3.5 3.5 0 0 0 6.5 14.5zM12 14.5l-2 5 4.5-3.5h-2.5l1.5-1.5"/>',
    gavel: '<path class="k" d="M5 19.5h8M11 6.5l6.5 6.5-2.5 2.5-6.5-6.5zM12.5 12.5l-6 6"/>',
    coin: '<circle class="k" cx="12" cy="12" r="7.5"/><path class="k" d="M12 7.5v9M9.5 10c0-1 1.1-1.5 2.5-1.5s2.5.5 2.5 1.5-1.1 1.5-2.5 1.8-2.5.8-2.5 1.7 1.1 1.5 2.5 1.5 2.5-.5 2.5-1.5"/>',
    bridge: '<path class="k" d="M3.5 17.5h17M5.5 17.5c2-6 11-6 13 0M8 17.5v-4.5M12 17.5v-5.5M16 17.5v-4.5"/>',
    shield: '<path class="k" d="M12 3.5l7 3v5.5c0 4.2-3 7-7 8.5-4-1.5-7-4.3-7-8.5V6.5z"/>',
    compass: '<circle class="k" cx="12" cy="12" r="8"/><path class="k" d="M15.5 8.5l-2.2 5.2-5.2 2.2 2.2-5.2z"/>',
    flame: '<path class="k" d="M12 3.5c3.5 4 5.5 6.8 5.5 10a5.5 5.5 0 1 1-11 0c0-2.2 1-4.2 2.5-6 .2 1.8 1.2 2.8 2 3 .2-2.5 1-5 1-7z"/>',
    clock: '<circle class="k" cx="12" cy="12" r="8"/><path class="k" d="M12 7.5V12l3.5 2"/>',
    brief: '<path class="k" d="M4.5 8.5h15v10h-15zM9 8.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v2.5M4.5 12.5h15"/>',
    chess: '<path class="k" d="M7.5 19.5h9M8.5 16.5h7l-1-6.5h-5zM9 10l-1.5-3.5 3 1.5L12 5l1.5 3 3-1.5L15 10"/>',
    anchor: '<circle class="k" cx="12" cy="6.5" r="2"/><path class="k" d="M12 8.5v11M8 11.5h8M5.5 14.5a6.5 6.5 0 0 0 13 0"/>',
    bolt: '<path class="k" d="M13 3.5L5.5 13h5.5l-1 7.5 8.5-10h-5.5z"/>',
    sun: '<circle class="k" cx="12" cy="12" r="3.5"/><path class="k" d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M6 18l1.4-1.4M16.6 7.4L18 6"/>',
    leaf: '<path class="k" d="M5 19c1-8 6-13 14-14-1 8-6 13-14 14zM5 19l7-7"/>',
    water: '<path class="k" d="M12 4s5.5 6.2 5.5 10a5.5 5.5 0 1 1-11 0C6.5 10.2 12 4 12 4z"/>',
    star: '<path class="k" d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5L12 16l-4.9 2.7.9-5.5-4-3.9 5.5-.8z"/>',
    pick: '<path class="k" d="M4.5 19.5l9-9M8.5 5.5a9 9 0 0 1 10 10M11.5 8.5l4 4"/>',
    wheat: '<path class="k" d="M12 20V5M12 8c-3 0-4.5-1.5-4.5-3.5 2 0 3.5 1 4.5 3.5zM12 12c-3 0-4.5-1.5-4.5-3.5 2 0 3.5 1 4.5 3.5zM12 10c3 0 4.5-1.5 4.5-3.5-2 0-3.5 1-4.5 3.5zM12 14c3 0 4.5-1.5 4.5-3.5-2 0-3.5 1-4.5 3.5z"/>',
    ship: '<path class="k" d="M3.5 15.5l2 3.5h13l2-3.5-8.5-2zM6.5 14V9.5h11V14M9.5 9.5V6.5h5v3"/>',
    house: '<path class="k" d="M4.5 11L12 4.5l7.5 6.5M6.5 9.5v10h11v-10M10 19.5v-5h4v5"/>',
    cross: '<path class="k" d="M9.5 4.5h5v5h5v5h-5v5h-5v-5h-5v-5h5z"/>',
    cart: '<path class="k" d="M3.5 5.5h2.5l2 9.5h9.5l2-7H7M9.5 18.5a1 1 0 1 0 0 .01M16.5 18.5a1 1 0 1 0 0 .01"/>',
    tree: '<path class="k" d="M12 20v-4M12 4l-5.5 7h3L6 16h12l-3.5-5h3z"/>'
  };

  function LD(L, sig, cur, card, ach) {
    L.mates = L.mates || []; L.more = true; NEW.push(L);
    const [m1, x1, h1, e1, t1, s1] = sig, [m2, x2, h2, r2, t2, s2] = cur;
    LO.push({ mile: m1, only: L.id, x: x1, h: h1, e: e1, ...(t1 ? { tag: t1 } : {}), ...(s1 ? { st: s1 } : {}) });
    LO.push({ mile: m2, only: L.id, cursed: true, x: x2, h: h2, rng: { k: r2[0], min: r2[1], ok: r2[2], no: r2[3] }, ...(t2 ? { tag: t2 } : {}), ...(s2 ? { st: s2 } : {}) });
    const [t, q, tag, opts] = card;
    C.cards.push({ id: 'LDR_' + L.id.toUpperCase(), party: L.party, only: L.id, minTurn: 4, ...(tag ? { tag } : {}), t, q, opts });
    const [aid, title, d, chk, iconKey, why] = ach;
    ACH.push({
      id: aid,
      title,
      cat: CAT[L.sb === 'Nationals' ? 'NAT' : L.party],
      leader: L.id,
      d,
      svg: ICONS[iconKey] || ICONS.star,
      why,
      check: (st, r) => st.leader === L.id && !!chk(st, r)
    });
  }

  // ================= Labor (10 new regular leaders) =================
  LD({ id: 'penny_wong', name: 'Penny Wong', party: 'ALP', inc: false, mates: ['Mark Butler'], deb: 2, pp: 1, unityAdj: 2,
      debTag: { NATIONAL_SECURITY: 1, CLIMATE: 1 }, pos: { all: 1.05, tag: { NATIONAL_SECURITY: 1.3 } }, pf: { grn: 2 },
      neg: { all: 0.95, tag: { COST_OF_LIVING: 1.25 }, r: { RUR: 1.25 } },
      plus: ['Diplomatic Authority', 'Debate skill 2; +2 unity; +1 Political Power a turn; security gains +30%; Greens preferences +2. Senate-leader authority: your gains land 5% harder and setbacks hit 5% softer.'],
      minus: ['Senate Seat and Left Label', 'Cost-of-living and rural setbacks hit 25% harder.'] },
    [4, 'Turn the national debate onto Pacific stability, regional alliances and disciplined government.', 'Wong commands the debate on foreign affairs', { o: 0.7, r: { IN: 0.6 }, s: { SA: 0.8 }, m: 2 }, 'NATIONAL_SECURITY'],
    [1, 'Launch in Adelaide with a long, measured speech on global supply shocks and grocery prices.', 'Wong lectures voters on global shocks', ['d', 3, { o: 0.4, m: 1 }, { o: -1.0, r: { OUT: -0.9 }, m: -2 }], 'COST_OF_LIVING'],
    ['The Senate Seat Question', 'Critics argue a prime minister cannot govern from the Senate and demand to know which South Australian MP will step aside.', 'CRISIS', [
      E('Commit to contesting a safe Adelaide lower-house seat within three months.', 'Wong maps out a House transition', { o: 0.4, s: { SA: 0.6 }, u: 3 }),
      G('Remind voters that John Gorton governed from the Senate while he moved across.', 'Wong cites the Gorton precedent', 'd', 2, { o: 0.5, m: 1 }, { o: -0.5, u: -2 }),
      E('Keep the focus squarely on foreign policy and regional jobs.', 'Wong pivots to the region', { o: 0.2, r: { IN: 0.4 } })]],
    ['SENATE_TO_THE_LODGE', 'From the Red Chamber', 'As Penny Wong, win a Labor majority and hold at least 7 South Australian seats.', (st, r) => maj(st, r) && ST(r, 'SA', 'ALP') >= 7, 'globe', (st, r) => `Labor won ${S(r, 'ALP')} seats including ${ST(r, 'SA', 'ALP')} in South Australia.`]);

  LD({ id: 'katy_gallagher', name: 'Katy Gallagher', party: 'ALP', inc: false, mates: ['Penny Wong'], deb: 0, pp: 1, unityAdj: -2,
      debTag: { ECONOMY: 1 }, pos: { all: 1.3, tag: { ECONOMY: 1.15 } },
      neg: { all: 0.77, r: { OUT: 1.35, RUR: 1.35 }, tag: { COST_OF_LIVING: 1.25 } }, disc: { DEC_MEDIA_BLITZ: 1.3 },
      plus: ['Finance Minister Discipline', '+1 Political Power a turn; +1 on economy checks; economy choices land 15% harder. Finance-minister steadiness: your gains land 30% harder and setbacks hit 23% softer.'],
      minus: ['Canberra Insider Tag', 'Starts with 2 less unity; outer-suburban, rural and cost-of-living setbacks hit harder; media blitzes cost 30% more.'] },
    [2, 'Deliver the cleanest, most tightly audited campaign costings launch in twenty years.', 'Gallagher nails the campaign costings', { o: 0.4, r: { IN: 0.3, OUT: 0.2 }, u: 1 }, 'ECONOMY'],
    [3, 'Spend the mid-campaign spotlight defending public-service headcount increases in Canberra.', 'Gallagher defends Canberra staffing levels', ['d', 3, { o: 0.4, s: { ACT: 1.2 } }, { o: -0.9, r: { OUT: -0.8, RUR: -0.7 } }], 'ECONOMY'],
    ['The Public-Service Squeeze', 'The opposition promises 40,000 Canberra job cuts to fund mortgage relief. Suburban talkback likes the sound of smaller government.', 'ECONOMY', [
      E('Show which Medicare, Centrelink and veterans staff would vanish under cuts.', 'Gallagher links staffing to frontline services', { o: 0.3, r: { OUT: 0.3, PROV: 0.3 } }),
      E('Freeze executive bonuses and cap external consultants to show restraint.', 'Gallagher trims consultants and bonuses', { o: 0.3, u: 2 }),
      G('Turn the attack back on the opposition for threatening regional service centres.', 'Gallagher hits back on regional services', 'd', 2, { o: 0.5, r: { PROV: 0.5 } }, { o: -0.5 })]],
    ['BALANCED_BOOKS', 'The Finance Minister’s Majority', 'As Katy Gallagher, win a Labor majority without letting caucus unity drop below 65.', (st, r) => maj(st, r) && (st.unity || 0) >= 65, 'ledger', (st, r) => `Labor won ${S(r, 'ALP')} seats with unity on ${Math.round(st.unity || 0)}.`]);

  LD({ id: 'andrew_leigh', name: 'Andrew Leigh', party: 'ALP', inc: false, mates: ['Katy Gallagher'], deb: 0, pp: 0, unityAdj: -8, unityDrift: -0.5,
      debTag: { ECONOMY: 1 }, pos: { all: 1.15, tag: { ECONOMY: 1.15 } }, pf: { ind: 1 },
      neg: { all: 0.87, r: { OUT: 1.3, RUR: 1.35 }, tag: { COST_OF_LIVING: 1.3 } }, disc: { DEC_MEDIA_BLITZ: 1.35 },
      plus: ['Competition Reformer', '+1 on economy checks; economy choices land 15% harder; teal preferences +1. Policy-wonk depth: your gains land 15% harder and setbacks hit 13% softer.'],
      minus: ['Professorial Delivery', 'Starts with 8 less unity (−0.5 a turn); cost-of-living, outer-metro and rural setbacks hit harder; media blitzes cost 35% more.'] },
    [2, 'Pair the costings launch with a sweeping competition package targeting supermarkets, airlines and non-compete clauses.', 'Leigh unveils competition and grocery reforms', { o: 0.4, r: { IN: 0.4, OUT: 0.2 } }, 'ECONOMY'],
    [4, 'Cite three randomised controlled trials and an OECD working paper during the leaders’ debate.', 'Leigh turns the debate into an economics seminar', ['d', 3, { r: { IN: 0.8 }, o: 0.4 }, { o: -0.9, r: { OUT: -0.8 }, m: -2 }], 'ECONOMY'],
    ['Busting the Duopolies', 'Supermarket giants and domestic airlines warn your competition laws will drive up compliance costs.', 'COST_OF_LIVING', [
      E('Back strict merger reform and mandatory unit-pricing enforcement.', 'Leigh tightens merger and pricing laws', { o: 0.3, r: { OUT: 0.3, IN: 0.3 } }),
      E('Take aim at airline slot hoarding at Sydney and Melbourne airports.', 'Leigh opens up airport slots', { r: { IN: 0.4, PROV: 0.3 } }),
      G('Challenge the supermarket chief executives to a live televised forum.', 'Leigh summons grocery bosses to a forum', 'd', 2, { o: 0.5, m: 1 }, { o: -0.5, m: -1 })]],
    ['THE_COMPETITION_TEST', 'The Randomised Majority', 'As Andrew Leigh, win a Labor majority and take at least two debate questions.', (st, r) => maj(st, r) && (st.debWins || 0) >= 2, 'chart', (st, r) => `Labor won ${S(r, 'ALP')} seats with ${st.debWins || 0} debate wins.`]);

  LD({ id: 'michelle_rowland', name: 'Michelle Rowland', party: 'ALP', inc: false, mates: ['Jason Clare'], deb: 1, pp: 1, unityAdj: 2,
      debTag: { COST_OF_LIVING: 1 }, pos: { all: 0.7, r: { OUT: 1.25 } },
      neg: { all: 1.43, tag: { CRISIS: 1.25, CLIMATE: 1.2 } },
      plus: ['Western Sydney Roots', '+2 unity; +1 Political Power a turn; outer-suburban gains land 25% harder.'],
      minus: ['Communications Scars', 'Crisis setbacks hit 25% harder; climate setbacks hit 20% harder. Communications-scar drag: your gains land 30% weaker and setbacks hit 43% harder.'] },
    [1, 'Launch in Blacktown with young families, promising cheaper childcare, faster regional fibre and safer phones for kids.', 'Rowland launches in Western Sydney', { s: { NSW: 0.9 }, r: { OUT: 1.0 }, m: 1 }, 'COST_OF_LIVING'],
    [3, 'Use the mid-campaign spotlight to announce strict new licensing rules on streaming platforms and podcasts.', 'Rowland floats sweeping media rules', ['d', 3, { o: 0.4, r: { OUT: 0.4 } }, { o: -1.0, r: { IN: -0.8 }, m: -2 }]],
    ['Telco Outage in Week Four', 'A major mobile network goes down across regional NSW and outer Sydney for fourteen hours, reviving memories of past outages.', 'CRISIS', [
      E('Enforce automatic customer compensation and roaming mandates during emergencies.', 'Rowland mandates emergency roaming and rebates', { o: 0.5, r: { RUR: 0.6, OUT: 0.5 } }),
      G('Haul the telco chief executive before an urgent parliamentary hearing.', 'Rowland hauls telco bosses before Parliament', 'm', 2, { o: 0.5, m: 2 }, { o: -0.4, m: -1 }),
      E('Fund backup batteries for regional mobile towers.', 'Rowland funds regional tower resilience', { r: { RUR: 0.5, PROV: 0.4 }, pp: -4 })]],
    ['GREENWAY_TO_CANBERRA', 'Voice of the West', 'As Michelle Rowland, win a Labor majority with at least 26 New South Wales seats.', (st, r) => maj(st, r) && ST(r, 'NSW', 'ALP') >= 26, 'tower', (st, r) => `Labor won ${S(r, 'ALP')} seats including ${ST(r, 'NSW', 'ALP')} in NSW.`]);

  LD({ id: 'murray_watt', name: 'Murray Watt', party: 'ALP', inc: false, mates: ['Jim Chalmers'], deb: 2, pp: 1, unityAdj: -4,
      debTag: { IR: 1, CRISIS: 1 }, pos: { all: 0.8, tag: { IR: 1.25, CRISIS: 1.2 } },
      neg: { all: 1.25, r: { RUR: 1.35, PROV: 1.25 } },
      plus: ['Troubleshooter', 'Debate skill 2; +1 Political Power a turn; workplace and crisis choices land 20–25% harder.'],
      minus: ['Farm-Gate Backlash', 'Starts with 4 less unity; rural setbacks hit 35% harder and provincial setbacks 25% harder. Live-export anger: your gains land 20% weaker and setbacks hit 25% harder.'] },
    [4, 'Go toe-to-toe in the debate on cyclone recovery, wages and keeping construction sites clean.', 'Watt presses hard in the national debate', { o: 0.6, s: { QLD: 1.1 }, m: 2 }, 'IR'],
    [3, 'Tour regional Western Australia to defend the live-sheep export phase-out in front of angry growers.', 'Watt defends the live-export phase-out in WA', ['d', 3, { r: { IN: 0.5 }, o: 0.3 }, { s: { WA: -1.2 }, r: { RUR: -1.0 }, m: -2 }]],
    ['Union Standards Showdown', 'Construction-union disputes flare up again on major highway projects. The Coalition demands the return of the building watchdog.', 'IR', [
      E('Keep the union under strict independent administration with zero tolerance for standover tactics.', 'Watt holds the line on union administration', { o: 0.6, r: { OUT: 0.5, IN: 0.4 }, u: -3 }),
      E('Back state-level safety and wage panels to settle the dispute quietly.', 'Watt pushes dispute to state panels', { o: 0.2, u: 4 }),
      G('Challenge the opposition to explain how they would stop wage theft on worksites.', 'Watt flips the fight onto wage theft', 'd', 2, { o: 0.5, r: { OUT: 0.6 } }, { o: -0.5 })]],
    ['THE_CLEANER', 'The Fixer from Queensland', 'As Murray Watt, win a Labor majority with at least 14 Queensland seats.', (st, r) => maj(st, r) && ST(r, 'QLD', 'ALP') >= 14, 'storm', (st, r) => `Labor won ${S(r, 'ALP')} seats including ${ST(r, 'QLD', 'ALP')} in Queensland.`]);

  LD({ id: 'julia_gillard', name: 'Julia Gillard', party: 'ALP', inc: false, cb: true, again: true, votes0: 36,
      mates: ['Wayne Swan'], deb: 2, pp: 2, unityAdj: -6,
      debTag: { HEALTH: 1, IR: 1 }, pos: { all: 0.85, tag: { HEALTH: 1.25, IR: 1.25 } }, pf: { ind: 2 },
      neg: { all: 1.18, tag: { ENERGY: 1.35, COST_OF_LIVING: 1.25 } },
      plus: ['Parliamentary Closer', 'Debate skill 2; +2 Political Power a turn; health and workplace choices land 25% harder; teal preferences +2.'],
      minus: ['Carbon-Price Scars', 'Starts with 6 less unity; energy setbacks hit 35% harder; cost-of-living setbacks hit 25% harder. Carbon-tax scar: your gains land 15% weaker and setbacks hit 18% harder.'] },
    [4, 'Deliver a forensic, unblinking debate performance on schools, the NDIS and standing up to bullies.', 'Gillard dominates the leaders’ debate', { o: 0.8, r: { IN: 0.7, OUT: 0.5 }, m: 2 }, 'HEALTH'],
    [2, 'Use the costings launch to float an economy-wide carbon price for heavy industry.', 'Gillard revisits carbon pricing at costings', ['d', 4, { r: { IN: 0.9 }, o: 0.4 }, { o: -1.3, r: { OUT: -1.1, RUR: -0.8 }, m: -3 }], 'ENERGY', 'carbon+'],
    ['The Minority-Government Playbook', 'Polls tighten and reporters ask whether you could negotiate another hung parliament if Labor falls short of 76.', 'HEALTH', [
      E('Point to the hundreds of laws passed from 2010 to 2013, including the NDIS and Gonski.', 'Gillard campaigns on legislative delivery', { o: 0.5, r: { IN: 0.5 }, u: 3 }),
      E('Rule out any formal coalition and campaign solely for a clear majority.', 'Gillard rules out deals and hunts a majority', { r: { OUT: 0.7 }, m: 1 }),
      G('Turn the question onto Coalition instability and three Liberal leaders in one term.', 'Gillard skewers Coalition chaos', 'd', 2, { o: 0.6, m: 2 }, { o: -0.5 })]],
    ['NO_LECTURES', 'Not Now, Not Ever', 'As Julia Gillard, return through Lalor and win a Labor majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'gavel', (st, r) => `Won Lalor and delivered ${S(r, 'ALP')} seats for Labor.`]);

  LD({ id: 'wayne_swan', name: 'Wayne Swan', party: 'ALP', inc: false, cb: true, votes0: 34,
      mates: ['Jim Chalmers'], deb: 1, pp: 2, unityAdj: 2,
      debTag: { ECONOMY: 1, TAX: 1 }, pos: { all: 1.1, tag: { ECONOMY: 1.25, TAX: 1.25 } },
      neg: { all: 0.91, tag: { CRISIS: 1.2 }, r: { IN: 1.25 } },
      plus: ['Battlers’ Treasurer', '+2 unity; +2 Political Power a turn; economy and tax choices land 25% harder. World-treasurer credentials: your gains land 10% harder and setbacks hit 9% softer.'],
      minus: ['Inner-City Ceiling', 'Inner-metro setbacks hit 25% harder; crisis setbacks hit 20% harder.'] },
    [2, 'Frame the costings around working families, superannuation fairness and taxing windfall mining profits.', 'Swan pitches working-family economics', { o: 0.6, s: { QLD: 1.0 }, r: { OUT: 0.8 }, m: 1 }, 'TAX'],
    [3, 'Revive a headline super-profits tax on coal and iron ore in the middle of a Queensland swing tour.', 'Swan revives the mining tax in Queensland', ['d', 3, { r: { IN: 0.6 }, o: 0.5 }, { s: { QLD: -1.3, WA: -1.3 }, o: -0.9, m: -2 }], 'TAX', 'tax+'],
    ['The Stimulus Verdict', 'The opposition blames your old stimulus era for every dollar of federal debt, while economists credit it with avoiding recession.', 'ECONOMY', [
      E('Own the record: keeping Australians in work always beats ideology.', 'Swan owns the GFC jobs record', { o: 0.5, r: { OUT: 0.6 }, m: 1 }),
      E('Pair the pitch with a strict spending cap and superannuation boost.', 'Swan pairs fairness with a spending cap', { o: 0.4, u: 3 }),
      G('Take on the mining and banking lobbies directly on evening television.', 'Swan takes on big miners and banks', 'm', 2, { o: 0.6, r: { OUT: 0.7 } }, { o: -0.5, r: { RUR: -0.5 } })]],
    ['WORLD_TREASURER', 'The Working Families Majority', 'As Wayne Swan, return through Lilley and win a Labor majority with 15+ Queensland seats.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'QLD', 'ALP') >= 15, 'coin', (st, r) => `Won Lilley and delivered ${S(r, 'ALP')} seats (${ST(r, 'QLD', 'ALP')} in Queensland).`]);

  LD({ id: 'chris_minns', name: 'Chris Minns', party: 'ALP', inc: false, cb: true, votes0: 37,
      mates: ['Jason Clare'], deb: 2, pp: 1, unityAdj: 0,
      debTag: { HOUSING: 1, COST_OF_LIVING: 1 }, pos: { all: 0.95, tag: { HOUSING: 1.3 }, s: { NSW: 1.3 } },
      neg: { all: 1.05, r: { IN: 1.25 } }, pfMinus: { grn: -2 },
      plus: ['Build-More-Homes Premier', 'Debate skill 2; +1 Political Power a turn; housing and NSW gains land 30% harder.'],
      minus: ['Left-Flank Friction', 'Greens preferences 2 points weaker; inner-metro setbacks hit 25% harder. Federal-novice nerves: your gains land 5% weaker and setbacks hit 5% harder.'] },
    [1, 'Launch at a Sydney train station with a national density-around-transit housing blitz.', 'Minns launches transit-oriented housing plan', { s: { NSW: 1.2 }, r: { OUT: 0.9 }, m: 2 }, 'HOUSING', 'supply+'],
    [3, 'Pick a public fight with inner-city councils and public-sector unions over wage caps and zoning.', 'Minns clashes with unions and councils', ['d', 3, { r: { OUT: 0.8 }, o: 0.5 }, { r: { IN: -1.0 }, u: -6, m: -2 }], 'IR'],
    ['The Toll-Road and Density Trade-Off', 'Outer Sydney wants toll relief yesterday; leafy inner suburbs are furious about six-storey apartments near stations.', 'HOUSING', [
      E('Back both: federal toll caps alongside mandatory station-precinct housing targets.', 'Minns pairs toll relief with transit housing', { s: { NSW: 0.9 }, r: { OUT: 0.8, IN: -0.3 } }, 'supply+'),
      E('Focus on outer-suburban roads, schools and toll caps first.', 'Minns focuses on outer-suburban relief', { r: { OUT: 0.9 }, u: 2 }),
      G('Tell NIMBY councils on breakfast TV that young people deserve a roof.', 'Minns takes on NIMBY councils live', 'd', 2, { o: 0.7, m: 2 }, { r: { IN: -0.7 }, u: -3 })]],
    ['MACQUARIE_TO_CAPITAL_HILL', 'Premier to Prime Minister', 'As Chris Minns, win Banks and deliver at least 28 New South Wales seats in a Labor majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'NSW', 'ALP') >= 28, 'bridge', (st, r) => `Won Banks and delivered ${S(r, 'ALP')} seats (${ST(r, 'NSW', 'ALP')} in NSW).`]);

  LD({ id: 'peter_malinauskas', name: 'Peter Malinauskas', party: 'ALP', inc: false, cb: true, votes0: 37,
      mates: ['Mark Butler'], deb: 2, pp: 1, unityAdj: 0,
      debTag: { HEALTH: 1, NATIONAL_SECURITY: 1 }, pos: { all: 0.9, s: { SA: 1.35 }, tag: { HEALTH: 1.2 } },
      neg: { all: 1.11, s: { NSW: 1.3, VIC: 1.3 } },
      plus: ['Adelaide Powerhouse', 'Debate skill 2; +1 Political Power a turn; SA gains +35% and health choices +20%.'],
      minus: ['Eastern-Seaboard Gap', 'Setbacks in NSW and Victoria hit 30% harder. State-leader inexperience: your gains land 10% weaker and setbacks hit 11% harder.'] },
    [1, 'Launch at the Osborne naval shipyard with a national pitch on AUKUS manufacturing, ambulances and clean steel.', 'Malinauskas launches at Osborne shipyards', { s: { SA: 1.6 }, r: { OUT: 0.7, PROV: 0.6 }, m: 2 }, 'NATIONAL_SECURITY'],
    [4, 'Spend half the debate talking up Adelaide events and South Australian hydrogen while east-coast voters tune out.', 'Malinauskas overplays the Adelaide pitch', ['m', 3, { s: { SA: 1.4 }, o: 0.4 }, { s: { NSW: -0.8, VIC: -0.8 }, o: -0.7, m: -2 }]],
    ['Ramping and Hospital Waits', 'Emergency-department waits dominate headlines across the country. Opponents ask if your state record proves fixing hospitals is harder than promising to.', 'HEALTH', [
      E('Commit federal funding for 2,000 new acute beds and urgent-care clinics nationwide.', 'Malinauskas pledges 2,000 hospital beds', { o: 0.6, r: { OUT: 0.6, PROV: 0.5 } }),
      E('Tie new state hospital dollars directly to ambulance-ramping reductions.', 'Malinauskas ties hospital funding to wait times', { o: 0.4, u: 2 }),
      G('Tour emergency wards in Sydney and Melbourne to introduce yourself east of the border.', 'Malinauskas takes his health pitch east', 'd', 2, { s: { NSW: 0.6, VIC: 0.6 }, m: 1 }, { o: -0.4 })]],
    ['SOUTH_AUSSIE_SWEEP', 'From North Terrace to The Lodge', 'As Peter Malinauskas, win Adelaide, claim a Labor majority and take at least 8 South Australian seats.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'SA', 'ALP') >= 8, 'shield', (st, r) => `Won Adelaide and delivered ${S(r, 'ALP')} seats (${ST(r, 'SA', 'ALP')} in SA).`]);

  LD({ id: 'roger_cook', name: 'Roger Cook', party: 'ALP', inc: false, cb: true, votes0: 34,
      mates: ['Madeleine King'], deb: 1, pp: 1, unityAdj: 0,
      debTag: { HEALTH: 1, ENERGY: 1 }, pos: { s: { WA: 1.35 }, tag: { HEALTH: 1.2 } },
      neg: { s: { NSW: 1.35, VIC: 1.35 } }, disc: { DEC_MEDIA_BLITZ: 1.2 },
      plus: ['West Australian Anchor', '+1 Political Power a turn; WA gains +35% and health choices +20%.'],
      minus: ['Low Eastern-States Profile', 'Setbacks in NSW and Victoria hit 35% harder; media blitzes cost 20% more.'] },
    [1, 'Launch in Perth with a pitch built on critical minerals, GST fairness and practical health delivery.', 'Cook launches in Perth on resources and health', { s: { WA: 1.5 }, r: { OUT: 0.6, PROV: 0.5 }, m: 1 }, 'ECONOMY'],
    [4, 'Insist during the leaders’ debate that the WA GST floor is non-negotiable while east-coast premiers fume.', 'Cook digs in on the WA GST floor', ['d', 3, { s: { WA: 1.5 }, o: 0.3 }, { s: { NSW: -0.9, VIC: -0.9 }, o: -0.7, m: -2 }], 'ECONOMY'],
    ['The Gas and Critical-Minerals Balancing Act', 'Eastern cities want faster coal and gas exits; Western Australia wants gas reservation and mining certainty.', 'ENERGY', [
      E('Back domestic gas reservation alongside big battery and critical-minerals subsidies.', 'Cook backs gas reservation and critical minerals', { s: { WA: 0.8 }, r: { PROV: 0.5, OUT: 0.4 } }),
      E('Promise rapid approvals for lithium, nickel and green-iron processing.', 'Cook speeds up green-iron approvals', { s: { WA: 0.7 }, r: { IN: 0.3 } }),
      E('Lean into eastern-state renewables targets to shore up Melbourne and Sydney.', 'Cook pivots to east-coast renewables', { s: { VIC: 0.5, NSW: 0.5, WA: -0.6 } })]],
    ['SANDGROPER_MAJORITY', 'West Is Best', 'As Roger Cook, win Burt, hold at least 11 WA seats and secure a Labor majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'WA', 'ALP') >= 11, 'compass', (st, r) => `Won Burt and delivered ${S(r, 'ALP')} seats (${ST(r, 'WA', 'ALP')} in WA).`]);

  // ================= Coalition / Liberals (11 new regular leaders) =================
  LD({ id: 'jacinta_nampijinpa_price', name: 'Jacinta Nampijinpa Price', party: 'LNP', inc: false, mates: ['Andrew Hastie', 'Matt Canavan'], deb: 2, pp: 2, unityAdj: -6,
      debTag: { COST_OF_LIVING: 1, NATIONAL_SECURITY: 1 }, pos: { all: 0.75, r: { RUR: 1.3, OUT: 1.2 } }, pf: { on: 3 }, pfMinus: { ind: -3 },
      neg: { all: 1.33, r: { IN: 1.45 }, tag: { CLIMATE: 1.3 } },
      plus: ['Talkback Juggernaut', 'Debate skill 2; +2 Political Power a turn; rural and outer-suburban gains +20–30%; One Nation preferences +3.'],
      minus: ['Polarising Lightning Rod', 'Starts with 6 less unity; inner-metro setbacks hit 45% harder; teal preferences 3 points weaker. Controversy-magnet exposure: your gains land 25% weaker and setbacks hit 33% harder.'] },
    [1, 'Launch in Alice Springs with a blunt pitch on law and order, practical outcomes and scrapping Canberra bureaucracy.', 'Price launches in Alice Springs', { s: { NT: 2.5, QLD: 0.8 }, r: { RUR: 1.1, OUT: 0.7 }, m: 2 }],
    [4, 'Spend the leaders’ debate fighting culture-war headlines instead of mortgage rates.', 'Price turns the debate into a culture war', ['m', 3, { r: { RUR: 1.0, OUT: 0.6 }, n: { ONP: -0.6 }, m: 2 }, { o: -1.1, r: { IN: -1.1 }, m: -3 }]],
    ['Senate Seat and Party-Room Tension', 'Liberal moderates warn a Northern Territory senator cannot win back Sydney and Melbourne, while country branches rally behind you.', 'CRISIS', [
      E('Put urban moderates front and centre on cost-of-living and housing policy.', 'Price balances the ticket with urban moderates', { r: { IN: 0.5, OUT: 0.4 }, u: 4 }),
      G('Take the fight straight to One Nation in regional Queensland and WA.', 'Price takes on One Nation in the bush', 'm', 2, { r: { RUR: 1.1 }, n: { ONP: -0.8 }, m: 2 }, { r: { IN: -0.6 }, u: -4 }),
      E('Commit to finding a lower-house seat immediately after polling day.', 'Price pledges an early move to the House', { o: 0.3, u: 2 })]],
    ['OUTBACK_BREAKTHROUGH', 'From the Red Centre', 'As Jacinta Nampijinpa Price, hold One Nation below 12 seats and win a Coalition majority.', (st, r) => maj(st, r) && S(r, 'ONP') < 12, 'flame', (st, r) => `Coalition won ${S(r, 'LNP')} seats while holding One Nation to ${S(r, 'ONP')}.`]);

  LD({ id: 'jane_hume', name: 'Jane Hume', party: 'LNP', inc: false, mates: ['Tim Wilson', 'Bridget McKenzie'], deb: 2, pp: 1, unityAdj: -2,
      debTag: { ECONOMY: 1, TAX: 1 }, pos: { all: 0.7, tag: { ECONOMY: 1.25, TAX: 1.2 } }, pf: { ind: 2 },
      neg: { all: 1.43, tag: { IR: 1.35, COST_OF_LIVING: 1.2 } },
      plus: ['Media-Savvy Economist', 'Debate skill 2; +1 Political Power a turn; economy and tax choices land 20–25% harder; teal preferences +2.'],
      minus: ['Workplace-Policy Scars', 'Starts with 2 less unity; workplace setbacks hit 35% harder; cost-of-living setbacks hit 20% harder. Superannuation-stumble memory: your gains land 30% weaker and setbacks hit 43% harder.'] },
    [2, 'Deliver a polished superannuation, tax-bracket indexation and small-business costings launch.', 'Hume unveils tax indexation and super reforms', { o: 0.7, r: { IN: 0.6, OUT: 0.5 }, m: 1 }, 'ECONOMY'],
    [3, 'Revive a mandatory five-day return-to-office rule for all federal employees mid-campaign.', 'Hume revives the return-to-office mandate', ['d', 3, { o: 0.4, r: { RUR: 0.4 } }, { o: -1.1, r: { OUT: -1.0, IN: -0.7 }, m: -2 }], 'IR'],
    ['Super for a Deposit', 'Allowing first-home buyers to draw down $50,000 from super divides economists. Young buyers are split; super funds run attack ads.', 'HOUSING', [
      E('Back super-for-housing alongside a strict supply-side infrastructure fund.', 'Hume pairs super access with housing supply', { r: { OUT: 0.8, IN: 0.4 }, m: 1 }, 'supply+'),
      E('Limit the scheme to newly built homes to answer the price-inflation critique.', 'Hume limits super access to new builds', { o: 0.5, r: { IN: 0.4 } }),
      E('Drop super-for-housing and campaign on stamp-duty relief instead.', 'Hume pivots to stamp-duty reform', { r: { IN: 0.5 }, u: -4 })]],
    ['SUPER_MAJORITY', 'The Finance Ticket', 'As Jane Hume, win at least two debate questions and deliver a Coalition majority.', (st, r) => maj(st, r) && (st.debWins || 0) >= 2, 'brief', (st, r) => `Coalition won ${S(r, 'LNP')} seats with ${st.debWins || 0} debate wins.`]);

  LD({ id: 'michaelia_cash', name: 'Michaelia Cash', party: 'LNP', inc: false, mates: ['Andrew Hastie', 'David Littleproud'], deb: 2, pp: 1, unityAdj: -2,
      debTag: { IR: 1, ECONOMY: 1 }, pos: { all: 0.8, tag: { IR: 1.3 }, s: { WA: 1.25 } }, pf: { on: 2 },
      neg: { all: 1.25, r: { IN: 1.35 }, tag: { CRISIS: 1.25 } },
      plus: ['Industrial-Relations Brawler', 'Debate skill 2; +1 Political Power a turn; workplace gains +30% and WA gains +25%; One Nation preferences +2.'],
      minus: ['Sharp-Edged Brand', 'Starts with 2 less unity; inner-metro setbacks hit 35% harder; crisis setbacks hit 25% harder. Staffer-saga baggage: your gains land 20% weaker and setbacks hit 25% harder.'] },
    [4, 'Prosecute Labor on small-business red tape, union militancy and Western Australian resource jobs in the debate.', 'Cash prosecutes Labor on red tape and unions', { o: 0.6, s: { WA: 1.1 }, r: { OUT: 0.6 }, m: 2 }, 'IR'],
    [3, 'Stage an ambush press conference outside a union office that descends into a shouting match.', 'Cash’s union-office stunt sparks a shouting match', ['m', 3, { r: { OUT: 0.7 }, n: { ONP: -0.5 }, m: 2 }, { o: -1.0, r: { IN: -0.9 }, m: -2 }], 'IR'],
    ['Small-Business Deregulation', 'Peak employer groups demand an immediate repeal of multi-employer bargaining and casual-worker laws.', 'IR', [
      E('Promise targeted small-business exemptions without touching penalty rates.', 'Cash pledges small-business carve-outs', { o: 0.6, r: { OUT: 0.6, PROV: 0.5 } }),
      E('Restore the building-industry watchdog on day one.', 'Cash vows to restore the building watchdog', { r: { OUT: 0.5, RUR: 0.5 }, u: 3 }),
      G('Take on the ACTU head-on in a live national television debate.', 'Cash debates the ACTU live on air', 'd', 2, { o: 0.6, m: 2 }, { o: -0.6, r: { OUT: -0.5 } })]],
    ['WEST_COAST_COALITION', 'Law, Order and Enterprise', 'As Michaelia Cash, win a Coalition majority with at least 8 Western Australian seats.', (st, r) => maj(st, r) && ST(r, 'WA', 'LNP') >= 8, 'shield', (st, r) => `Coalition won ${S(r, 'LNP')} seats (${ST(r, 'WA', 'LNP')} in WA).`]);

  LD({ id: 'alex_hawke', name: 'Alex Hawke', party: 'LNP', inc: false, mates: ['Angus Taylor', 'Michael McCormack'], deb: 1, pp: 1, unityAdj: 2,
      pos: { all: 0.75, s: { NSW: 1.2 } }, pf: { on: 1 },
      neg: { all: 1.33, tag: { CRISIS: 1.35 }, r: { IN: 1.25 } }, disc: { DEC_MEDIA_BLITZ: 1.25 },
      plus: ['Numbers Man', '+2 unity; +1 Political Power a turn; NSW gains land 20% harder; One Nation preferences +1.'],
      minus: ['Backroom Baggage', 'Crisis setbacks hit 35% harder; inner-metro setbacks hit 25% harder; media blitzes cost 25% more. Machine-man mistrust: your gains land 25% weaker and setbacks hit 33% harder.'] },
    [1, 'Launch in north-western Sydney with a disciplined family-tax and mortgage-belt pitch.', 'Hawke launches in north-western Sydney', { s: { NSW: 0.9 }, r: { OUT: 0.8 }, u: 4 }, 'COST_OF_LIVING'],
    [3, 'Get drawn into a bitter NSW Liberal preselection feud on live radio during week three.', 'Hawke embroiled in NSW preselection row', ['d', 3, { u: 5, o: 0.2 }, { o: -1.0, s: { NSW: -0.8 }, m: -2 }], 'CRISIS'],
    ['The NSW Division Rebuild', 'Factional warfare over preselections in Sydney marginals threatens to spill onto the front pages.', 'CRISIS', [
      E('Broker a clean peace deal giving local branches open plebiscites.', 'Hawke backs local branch plebiscites', { s: { NSW: 0.6 }, u: 5, pp: -5 }),
      E('Keep tight central control to make sure star candidates get the toughest seats.', 'Hawke installs central-office candidates', { r: { OUT: 0.5 }, u: -4 }),
      E('Hand campaign-chair duties to a respected moderate to widen the appeal.', 'Hawke shares the stage with moderates', { r: { IN: 0.5 }, u: 3 })]],
    ['THE_NUMBERS_GAME', 'Master of the Party Room', 'As Alex Hawke, win a Coalition majority while finishing with at least 70 party-room unity.', (st, r) => maj(st, r) && (st.unity || 0) >= 70, 'chess', (st, r) => `Coalition won ${S(r, 'LNP')} seats with unity on ${Math.round(st.unity || 0)}.`]);

  LD({ id: 'zoe_mckenzie', name: 'Zoe McKenzie', party: 'LNP', inc: false, mates: ['Tim Wilson', 'Darren Chester'], deb: 2, pp: 2, unityAdj: 2,
      debTag: { ECONOMY: 1, CLIMATE: 1 }, pos: { all: 0.75, r: { IN: 1.25 }, s: { VIC: 1.2 } }, pf: { ind: 3 },
      neg: { all: 1.33, tag: { CRISIS: 1.25 }, r: { RUR: 1.25 } },
      plus: ['Next-Generation Moderate', 'Debate skill 2; +2 unity; +2 Political Power a turn; inner-metro +25% and Victoria +20%; teal preferences +3.'],
      minus: ['Untested Profile', 'Crisis and rural setbacks hit 25% harder. New-member anonymity: your gains land 25% weaker and setbacks hit 33% harder.'] },
    [1, 'Launch on the Mornington Peninsula with a modern pitch on trade, skills and clean technology.', 'McKenzie launches on the Mornington Peninsula', { s: { VIC: 1.0 }, r: { IN: 0.8, OUT: 0.5 }, m: 1 }, 'ECONOMY'],
    [4, 'Spend too much debate time hedging between Net Zero targets and coal-seat MPs.', 'McKenzie hedges on energy in the debate', ['d', 3, { r: { IN: 0.5, OUT: 0.3 } }, { o: -0.9, u: -4, m: -2 }], 'ENERGY'],
    ['Winning Back the Bayside Belt', 'Victorian business leaders want a clear path back into Kooyong, Goldstein and Chisholm, while regional MPs demand roads and power-bill relief.', 'CLIMATE', [
      E('Back pragmatic clean-tech incentives paired with gas firming for industry.', 'McKenzie pitches clean tech and gas firming', { r: { IN: 0.7, OUT: 0.5 }, s: { VIC: 0.6 } }),
      E('Put women, small business and childcare affordability at the centre of the campaign.', 'McKenzie focuses on families and enterprise', { r: { IN: 0.6, OUT: 0.6 }, m: 1 }),
      E('Let the Nationals lead the regional energy pitch while you own the cities.', 'McKenzie splits the city and country pitch', { r: { IN: 0.7, RUR: 0.3 }, u: -3 })]],
    ['BAYSIDE_REVIVAL', 'Peninsula to Parliament', 'As Zoe McKenzie, win a Coalition majority with at least 16 Victorian seats.', (st, r) => maj(st, r) && ST(r, 'VIC', 'LNP') >= 16, 'anchor', (st, r) => `Coalition won ${S(r, 'LNP')} seats (${ST(r, 'VIC', 'LNP')} in Victoria).`]);

  LD({ id: 'peter_dutton', name: 'Peter Dutton', party: 'LNP', inc: false, cb: true, again: true, votes0: 38,
      mates: ['Angus Taylor', 'David Littleproud'], deb: 2, pp: 2, unityAdj: -4,
      debTag: { NATIONAL_SECURITY: 1, ENERGY: 1 }, pos: { all: 0.8, tag: { NATIONAL_SECURITY: 1.3 }, r: { OUT: 1.25 } }, pf: { on: 3 }, pfMinus: { ind: -3 },
      neg: { all: 1.25, r: { IN: 1.4 }, tag: { CLIMATE: 1.25 } },
      plus: ['Law-and-Order Comeback', 'Debate skill 2; +2 Political Power a turn; security +30% and outer-suburban +25%; One Nation preferences +3.'],
      minus: ['2025 Defeat Shadow', 'Starts with 4 less unity; inner-metro setbacks hit 40% harder; climate +25%; teal preferences 3 points weaker. Polarising-image ceiling: your gains land 20% weaker and setbacks hit 25% harder.'] },
    [1, 'Launch back in outer Brisbane with a stark message on borders, power bills and restoring suburban confidence.', 'Dutton launches a comeback in outer Brisbane', { s: { QLD: 1.2 }, r: { OUT: 1.0, RUR: 0.6 }, m: 1 }, 'NATIONAL_SECURITY'],
    [2, 'Put seven government-funded nuclear reactors back at the top of the campaign costings sheet.', 'Dutton revives the seven-reactor nuclear plan', ['d', 4, { r: { RUR: 0.8, OUT: 0.6 }, o: 0.4 }, { o: -1.3, r: { IN: -1.2, OUT: -0.8 }, m: -3 }], 'ENERGY', 'nuclear+'],
    ['Lessons from 2025', 'Every interviewer asks what has changed since Labor’s 2025 landslide, when you lost Dickson.', 'CRISIS', [
      E('Acknowledge the mistakes on work-from-home and big promises, and run a leaner campaign.', 'Dutton owns the 2025 lessons plainly', { o: 0.6, r: { OUT: 0.7 }, u: 3 }),
      E('Keep the focus squarely on borders, defence and cost of living.', 'Dutton hammers borders and living costs', { r: { OUT: 0.7, RUR: 0.6 }, n: { ONP: -0.5 } }),
      G('Challenge Labor on why families still feel worse off three years later.', 'Dutton turns the spotlight onto Labor', 'm', 2, { o: 0.6, m: 2 }, { o: -0.5, r: { IN: -0.5 } })]],
    ['DICKSON_REDEMPTION', 'Back from Dickson', 'As Peter Dutton, reclaim Dickson and lead the Coalition to a majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'shield', (st, r) => `Won Dickson and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'peter_costello', name: 'Peter Costello', party: 'LNP', inc: false, cb: true, votes0: 41,
      mates: ['Josh Frydenberg', 'John Anderson'], deb: 3, pp: 3, unityAdj: 6,
      debTag: { ECONOMY: 1, TAX: 1 }, pos: { all: 0.8, tag: { ECONOMY: 1.35, TAX: 1.3 } }, pf: { ind: 3 },
      neg: { all: 1.25, r: { OUT: 1.2 }, tag: { COST_OF_LIVING: 1.25 } },
      plus: ['Master of the Dispatch Box', 'Debate skill 3; +6 unity; +3 Political Power a turn; economy and tax gains +30–35%; teal preferences +3.'],
      minus: ['Long Out of the House', 'Cost-of-living setbacks hit 25% harder; outer-suburban setbacks hit 20% harder. Never-was-leader regret: your gains land 20% weaker and setbacks hit 25% harder.'] },
    [2, 'Deliver a ruthless, line-by-line economic indictment of deficits and bracket creep at the costings launch.', 'Costello turns costings into an economic clinic', { o: 0.9, r: { IN: 0.7, OUT: 0.6 }, m: 2 }, 'ECONOMY'],
    [4, 'Use the debate to float lifting the GST rate to fund company and income tax cuts.', 'Costello floats a GST increase in the debate', ['d', 4, { o: 0.6, r: { IN: 0.5 } }, { o: -1.4, r: { OUT: -1.3, PROV: -0.9 }, m: -3 }], 'TAX', 'tax+'],
    ['The Future Fund Pitch', 'Business cheers your return, while opponents claim you are offering 1999 economics for 2028 mortgages.', 'ECONOMY', [
      E('Promise a debt-retirement rule and automatic income-tax bracket indexation.', 'Costello pledges bracket indexation and debt rules', { o: 0.7, r: { OUT: 0.6, IN: 0.6 } }),
      E('Create a dedicated housing-infrastructure arm inside the Future Fund.', 'Costello puts the Future Fund into housing', { r: { OUT: 0.8, IN: 0.5 }, m: 1 }, 'supply+'),
      G('Mock the Treasurer’s budget forecasts in a stinging press-club address.', 'Costello skewers Labor at the Press Club', 'd', 2, { o: 0.7, m: 2 }, { o: -0.5 })]],
    ['FINALLY_THE_LODGE', 'His Turn at Last', 'As Peter Costello, win Chisholm, take at least two debate questions and deliver a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && (st.debWins || 0) >= 2 && maj(st, r), 'coin', (st, r) => `Won Chisholm, ${st.debWins || 0} debate wins, and ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'mike_baird', name: 'Mike Baird', party: 'LNP', inc: false, cb: true, votes0: 36,
      mates: ['Gladys Berejiklian', 'Kevin Hogan'], deb: 1, pp: 2, unityAdj: 0,
      debTag: { ECONOMY: 1, HOUSING: 1 }, pos: { all: 0.85, r: { IN: 1.3 }, s: { NSW: 1.25 } }, pf: { ind: 3 },
      neg: { all: 1.18, r: { RUR: 1.3 }, tag: { CRISIS: 1.25 } },
      plus: ['Northern Beaches Appeal', '+2 Political Power a turn; inner-metro gains +30% and NSW gains +25%; teal preferences +3.'],
      minus: ['Regional Scepticism', 'Rural setbacks hit 30% harder; crisis setbacks hit 25% harder. Gone-to-the-bank fade: your gains land 15% weaker and setbacks hit 18% harder.'] },
    [1, 'Launch on Sydney’s northern beaches with an optimistic infrastructure and hospital-building pitch.', 'Baird launches on the northern beaches', { s: { NSW: 1.1 }, r: { IN: 1.0, OUT: 0.5 }, m: 2 }, 'ECONOMY'],
    [3, 'Propose a sudden national ban on greyhound racing without consulting country MPs.', 'Baird’s sudden ban sparks regional backlash', ['m', 3, { r: { IN: 0.6 }, o: 0.3 }, { r: { RUR: -1.3, PROV: -0.9 }, u: -6, m: -2 }]],
    ['Asset Recycling 2.0', 'You built Sydney’s metro by leasing state assets. Labor runs ads warning you will privatise federal services next.', 'ECONOMY', [
      E('Rule out selling Medicare or Australia Post and back public-private rail partnerships.', 'Baird rules out health sales and pitches rail', { o: 0.5, s: { NSW: 0.6 }, r: { OUT: 0.5 } }),
      E('Focus on community hospitals, ferries and suburban commuter car parks.', 'Baird campaigns on commuter infrastructure', { r: { OUT: 0.7, IN: 0.4 } }),
      G('Go surfing at dawn with local small-business owners to reset the week.', 'Baird’s dawn beach presser wins the cameras', 'm', 2, { o: 0.5, m: 2 }, { o: -0.4, r: { RUR: -0.4 } })]],
    ['NORTHERN_BEACHES_RETURN', 'Back on the Board', 'As Mike Baird, reclaim Mackellar and win a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'anchor', (st, r) => `Won Mackellar and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'matt_kean', name: 'Matt Kean', party: 'LNP', inc: false, cb: true, votes0: 38,
      mates: ['Tim Wilson', 'Sam Birrell'], deb: 2, pp: 3, unityAdj: -4, unityDrift: 0,
      debTag: { CLIMATE: 1, ENERGY: 1 }, pos: { tag: { CLIMATE: 1.35, ENERGY: 1.3 }, r: { IN: 1.35 } }, pf: { ind: 4 }, pfMinus: { on: -3 },
      neg: { r: { RUR: 1.35 } },
      plus: ['Teal-Belt Magnet', 'Debate skill 2; +3 Political Power a turn; climate and inner-metro gains +35%; teal preferences +4.'],
      minus: ['Party-Room Friction', 'Starts with 4 less unity; rural setbacks hit 35% harder; One Nation preferences 3 points weaker.'] },
    [1, 'Launch in northern Sydney promising cheaper clean power, grid upgrades and a modern Liberal Party.', 'Kean launches a clean-energy Liberal campaign', { r: { IN: 1.3 }, s: { NSW: 0.8 }, m: 2 }, 'CLIMATE'],
    [3, 'Call out the Coalition’s own coal-seat MPs on national television for living in the past.', 'Kean blasts his own party room on climate', ['d', 3, { r: { IN: 1.1 }, m: 2 }, { u: -10, r: { RUR: -1.1 }, o: -0.7 }], 'CLIMATE'],
    ['The Clean-Energy Revolt', 'Nationals MPs and conservative talkback threaten open rebellion over your renewable-energy zones and 2035 emissions target.', 'ENERGY', [
      E('Offer regional transmission royalties directly to farmers and shire councils.', 'Kean pays farmers hosting grid lines', { r: { RUR: 0.7, IN: 0.5 }, u: 4 }),
      E('Hold firm on the target and dare the conservative wing to split.', 'Kean holds firm on 2035 targets', { r: { IN: 0.9, RUR: -0.5 }, u: -6, m: 2 }),
      E('Pair renewables with new peaking gas plants to bring the party room aboard.', 'Kean adds gas firming to calm the room', { o: 0.4, u: 6, r: { IN: -0.2 } })]],
    ['GREEN_AND_BLUE', 'The Teal Killer', 'As Matt Kean, win Berowra and deliver a Coalition majority while keeping party-room unity above 50.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && (st.unity || 0) >= 50, 'bolt', (st, r) => `Won Berowra and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'david_crisafulli', name: 'David Crisafulli', party: 'LNP', inc: false, cb: true, votes0: 40,
      mates: ["Ted O'Brien", 'David Littleproud'], deb: 2, pp: 3, unityAdj: 6, unityDrift: 0.5,
      debTag: { COST_OF_LIVING: 1, ECONOMY: 1 }, pos: { all: 0.6, s: { QLD: 1.35 }, r: { OUT: 1.25 } }, pf: { on: 2 },
      neg: { all: 1.67, s: { VIC: 1.25 }, r: { IN: 1.2 } },
      plus: ['Disciplined Queensland Winner', 'Debate skill 2; +6 unity (+0.5 a turn); +3 Political Power a turn; Queensland +35% and outer-suburban +25%.'],
      minus: ['Southern-State Gap', 'Setbacks in Victoria hit 25% harder; inner-metro setbacks hit 20% harder. Rookie-in-Canberra shock: your gains land 40% weaker and setbacks hit 67% harder.'] },
    [1, 'Launch in suburban Brisbane with a tight four-point plan on crime, health, housing and living costs.', 'Crisafulli launches disciplined four-point plan', { s: { QLD: 1.3 }, r: { OUT: 0.9, PROV: 0.6 }, u: 4, m: 1 }, 'COST_OF_LIVING'],
    [5, 'Stick so rigidly to scripted slogans on the final day that voters accuse you of hiding policy detail.', 'Crisafulli sticks strictly to the script', ['m', 3, { o: 0.5, u: 4 }, { o: -0.8, r: { IN: -0.6 }, m: -2 }]],
    ['Taking Queensland Discipline Nationwide', 'Southern journalists press you on culture wars and abortion laws, trying to break your tight cost-of-living script.', 'CRISIS', [
      E('Shut the issue down on day one: no social-policy changes, full focus on budgets and crime.', 'Crisafulli locks down social issues immediately', { o: 0.6, r: { IN: 0.5, OUT: 0.5 }, u: 3 }),
      E('Keep hammering youth-crime bail laws and suburban safety across every state.', 'Crisafulli campaigns hard on law and order', { r: { OUT: 0.8, PROV: 0.6 }, s: { QLD: 0.6 } }),
      G('Tour regional Victoria and western Sydney to prove the brand travels south.', 'Crisafulli takes the campaign south', 'd', 2, { s: { VIC: 0.7, NSW: 0.6 }, m: 1 }, { o: -0.4 })]],
    ['SUNSHINE_BLUE_WAVE', 'Brisbane to Canberra', 'As David Crisafulli, win Fadden, claim at least 22 Queensland seats and deliver a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'QLD', 'LNP') >= 22, 'sun', (st, r) => `Won Fadden and delivered ${S(r, 'LNP')} Coalition seats (${ST(r, 'QLD', 'LNP')} in QLD).`]);

  LD({ id: 'jeff_kennett', name: 'Jeff Kennett', party: 'LNP', inc: false, cb: true, votes0: 35,
      mates: ['Dan Tehan', 'Anne Webster'], deb: 2, pp: 3, unityAdj: -8, unityDrift: -0.5,
      debTag: { ECONOMY: 1 }, pos: { all: 0.75, tag: { ECONOMY: 1.3 }, s: { VIC: 1.3 } },
      neg: { all: 1.33, tag: { HEALTH: 1.35, IR: 1.35 } },
      plus: ['Shock-Therapy Campaigner', 'Debate skill 2; +3 Political Power a turn; economy and Victoria gains land 30% harder.'],
      minus: ['Austerity Ghosts and Temper', 'Starts with 8 less unity (−0.5 a turn); health and workplace setbacks hit 35% harder. Cuts-and-closures memory: your gains land 25% weaker and setbacks hit 33% harder.'] },
    [1, 'Launch in Melbourne promising big-bang debt repair, major events and getting Canberra out of business’s way.', 'Kennett launches big-bang reform pitch in Melbourne', { s: { VIC: 1.3 }, r: { IN: 0.6, OUT: 0.6 }, m: 2 }, 'ECONOMY'],
    [4, 'Tell a debate audience that public-sector unions have had it too good for too long and need a haircut.', 'Kennett targets public-sector unions live on air', ['m', 3, { o: 0.7, m: 3 }, { o: -1.3, r: { OUT: -1.0, PROV: -0.9 }, m: -3 }], 'IR'],
    ['The 1990s Cuts Replay', 'Labor floods Victoria with ads showing shuttered schools and regional train lines from thirty years ago.', 'HEALTH', [
      E('Argue boldly that tough budgets saved Victoria from bankruptcy and funded modern growth.', 'Kennett defends his 1990s turnaround', { s: { VIC: 0.5 }, r: { IN: 0.4 }, m: 1 }),
      E('Rule out any cuts to schools or hospitals and focus on waste and infrastructure.', 'Kennett rules out frontline cuts', { o: 0.5, r: { OUT: 0.5 } }),
      G('Turn up at a Hawthorn training session and steal the evening news cycle.', 'Kennett steals the news at footy training', 'm', 2, { s: { VIC: 0.7 }, m: 2 }, { o: -0.4, m: -1 })]],
    ['THE_PREMIER_RETURNS', 'Grand Final Day', 'As Jeff Kennett, reclaim Menzies, take at least 18 Victorian seats and win a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'VIC', 'LNP') >= 18, 'star', (st, r) => `Won Menzies and delivered ${S(r, 'LNP')} Coalition seats (${ST(r, 'VIC', 'LNP')} in Victoria).`]);

  // ================= Nationals (8 new regular leaders) =================
  LD({ id: 'anne_webster', name: 'Anne Webster', party: 'LNP', sb: 'Nationals', inc: false, mates: ['Sam Birrell', 'Dan Tehan'], deb: 1, pp: 1, unityAdj: 2,
      debTag: { HEALTH: 1 }, pos: { all: 0.65, tag: { HEALTH: 1.3 }, r: { RUR: 1.25 } },
      neg: { all: 1.54, r: { IN: 1.35 } },
      plus: ['Regional Health Champion', '+2 unity; +1 Political Power a turn; health gains +30% and rural gains +25%.'],
      minus: ['Country-Only Brand', 'Inner-metro setbacks hit 35% harder. Newcomer’s anonymity: your gains land 35% weaker and setbacks hit 54% harder.'] },
    [1, 'Launch in Mildura promising regional doctor incentives, mobile black spot towers and fairer water buybacks.', 'Webster launches regional health plan in Mildura', { r: { RUR: 1.1, PROV: 0.6 }, s: { VIC: 0.7 }, m: 1 }, 'HEALTH'],
    [3, 'Spend the mid-campaign spotlight attacking city hospital spending while Melbourne commuters bristle.', 'Webster blasts city hospital funding', ['d', 3, { r: { RUR: 0.9 } }, { r: { IN: -0.9, OUT: -0.7 }, o: -0.6 }], 'HEALTH'],
    ['Doctors for the Bush', 'Country towns are losing obstetric wards and GPs. City Liberals warn the Coalition needs an urban health message too.', 'HEALTH', [
      E('Fund 1,500 rural medical training places alongside suburban bulk-billing clinics.', 'Webster pairs country doctors with suburban clinics', { o: 0.5, r: { RUR: 0.8, OUT: 0.4 }, pact: 4 }),
      E('Wipe HECS debts for doctors and nurses who serve five years in the bush.', 'Webster wipes HECS for rural medicos', { r: { RUR: 1.0, PROV: 0.6 } }),
      E('Put regional telehealth and mobile-coverage upgrades at the top of the ticket.', 'Webster funds regional telehealth and towers', { r: { RUR: 0.7 }, u: 3 })]],
    ['MALLEE_MEDICARE', 'Country Doctor', 'As Anne Webster, win a Coalition majority while keeping the Coalition pact above 55.', (st, r) => maj(st, r) && (st.pact || 0) >= 55, 'cross', (st, r) => `Coalition won ${S(r, 'LNP')} seats with pact on ${Math.round(st.pact || 0)}.`]);

  LD({ id: 'perin_davey', name: 'Perin Davey', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 34,
      mates: ['Michael McCormack', 'Sussan Ley'], deb: 1, pp: 1, unityAdj: 0,
      debTag: { ENERGY: 1 }, pos: { all: 0.7, r: { RUR: 1.3 }, s: { NSW: 1.2 } },
      neg: { all: 1.43, tag: { CRISIS: 1.35 }, r: { IN: 1.35 } },
      plus: ['Murray-Darling Defender', '+1 Political Power a turn; rural gains +30% and NSW gains +20%.'],
      minus: ['Scandal Vulnerability', 'Crisis and inner-metro setbacks hit 35% harder. Murray-basin controversy: your gains land 30% weaker and setbacks hit 43% harder.'] },
    [3, 'Turn the mid-campaign spotlight onto basin water security, irrigators and keeping country towns alive.', 'Davey rallies Murray–Darling Basin communities', { r: { RUR: 1.2, PROV: 0.6 }, s: { NSW: 0.7 } }],
    [4, 'Get bogged down in a testy exchange over South Australian river flows during the national debate.', 'Davey clashes over Murray–Darling flows', ['d', 3, { r: { RUR: 0.8 } }, { s: { SA: -1.1 }, r: { IN: -0.7 }, o: -0.6 }]],
    ['Water Buybacks Showdown', 'Federal water buybacks divide upstream NSW and Victorian irrigators from South Australian Liberals.', 'CRISIS', [
      E('Halt compulsory buybacks and fund efficient irrigation upgrades instead.', 'Davey halts buybacks for irrigation upgrades', { r: { RUR: 1.0 }, s: { SA: -0.3 }, pact: 3 }),
      E('Negotiate a basin-wide compact backed by both NSW farmers and SA Liberals.', 'Davey brokers a basin-wide water compact', { o: 0.4, r: { RUR: 0.5 }, pact: 6 }),
      E('Make scrapping water buybacks the centrepiece of the campaign.', 'Davey campaigns against all buybacks', { r: { RUR: 1.1 }, s: { SA: -0.8 }, pact: -5 })]],
    ['BASIN_CHAMPION', 'Water for the West', 'As Perin Davey, win Riverina and lead the Coalition to a majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'water', (st, r) => `Won Riverina and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'pat_conaghan', name: 'Pat Conaghan', party: 'LNP', sb: 'Nationals', inc: false, mates: ['Kevin Hogan', 'Julian Leeser'], deb: 1, pp: 1, unityAdj: 4,
      debTag: { NATIONAL_SECURITY: 1 }, pos: { all: 0.6, r: { PROV: 1.25, RUR: 1.2 }, s: { NSW: 1.2 } },
      neg: { all: 1.67, r: { IN: 1.3 } }, disc: { DEC_MEDIA_BLITZ: 1.2 },
      plus: ['Former Detective and Magistrate', '+4 unity; +1 Political Power a turn; provincial gains +25%; rural and NSW gains +20%.'],
      minus: ['Low National Profile', 'Inner-metro setbacks hit 30% harder; media blitzes cost 20% more. Backbench obscurity: your gains land 40% weaker and setbacks hit 67% harder.'] },
    [1, 'Launch in Coffs Harbour with a plain-spoken pitch on regional crime, scam protection and highway upgrades.', 'Conaghan launches law-and-order pitch in Coffs Harbour', { s: { NSW: 0.9 }, r: { PROV: 0.9, RUR: 0.8 }, u: 3 }, 'NATIONAL_SECURITY'],
    [4, 'Treat the leaders’ debate like a courtroom cross-examination that misses the human story.', 'Conaghan cross-examines rivals in the debate', ['d', 3, { o: 0.5, m: 1 }, { o: -0.8, r: { IN: -0.6 }, m: -2 }]],
    ['Regional Crime and Scam Wave', 'Regional towns want tougher bail laws while families lose billions to online banking scams.', 'NATIONAL_SECURITY', [
      E('Force banks and tech platforms to reimburse scam victims alongside federal policing grants.', 'Conaghan backs mandatory bank scam refunds', { o: 0.6, r: { OUT: 0.6, PROV: 0.6, RUR: 0.5 } }),
      E('Fund 500 extra regional police officers and youth-diversion programs.', 'Conaghan funds regional policing and diversion', { r: { PROV: 0.8, RUR: 0.8 } }),
      E('Focus on coastal road upgrades and flood resilience.', 'Conaghan pledges coastal highway upgrades', { s: { NSW: 0.6 }, r: { PROV: 0.6 }, pact: 3 })]],
    ['THE_DETECTIVE', 'Case Closed', 'As Pat Conaghan, win a Coalition majority and hold One Nation under 14 seats.', (st, r) => maj(st, r) && S(r, 'ONP') < 14, 'shield', (st, r) => `Coalition won ${S(r, 'LNP')} seats with One Nation on ${S(r, 'ONP')}.`]);

  LD({ id: 'keith_pitt', name: 'Keith Pitt', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 38,
      mates: ['Matt Canavan', "Ted O'Brien"], deb: 2, pp: 2, unityAdj: -2,
      debTag: { ENERGY: 1 }, pos: { all: 0.55, tag: { ENERGY: 1.3 }, r: { RUR: 1.3 }, s: { QLD: 1.25 } }, pf: { on: 3 }, pfMinus: { ind: -3 },
      neg: { all: 1.82, r: { IN: 1.45 }, tag: { CLIMATE: 1.35 } },
      plus: ['Resources Hawk', 'Debate skill 2; +2 Political Power a turn; energy and rural gains +30%; Queensland +25%; One Nation preferences +3.'],
      minus: ['City Climate Friction', 'Starts with 2 less unity; inner-metro setbacks hit 45% harder; teal preferences 3 points weaker. Sidelined-minister frost: your gains land 45% weaker and setbacks hit 82% harder.'] },
    [1, 'Launch in Bundaberg promising baseload coal, gas approvals and cheaper power bills for regional industry.', 'Pitt launches baseload energy pitch in Bundaberg', { s: { QLD: 1.2 }, r: { RUR: 1.1, PROV: 0.7 }, m: 1 }, 'ENERGY', 'fossil+'],
    [2, 'Call for a moratorium on all new wind and solar subsidies at the campaign costings launch.', 'Pitt calls for a renewables freeze', ['d', 3, { r: { RUR: 1.0 }, n: { ONP: -0.6 } }, { o: -1.1, r: { IN: -1.2 }, pact: -8 }], 'ENERGY', 'fossil+'],
    ['Coal, Gas and the Liberal Moderates', 'Urban Liberals beg you to keep Net Zero on the books, while central Queensland branches demand a clean break.', 'ENERGY', [
      E('Keep a long-term technology goal while fast-tracking new gas and coal life extensions.', 'Pitt balances gas approvals with technology targets', { r: { RUR: 0.8, OUT: 0.4 }, pact: 5 }),
      E('Scrap Net Zero outright and campaign hard on cheap baseload power.', 'Pitt scraps Net Zero for baseload power', { r: { RUR: 1.2 }, n: { ONP: -0.7 }, pact: -10 }, 'fossil+'),
      E('Focus on fuel excise cuts and regional manufacturing zones.', 'Pitt cuts fuel excise for regional towns', { r: { OUT: 0.6, RUR: 0.7 }, u: 2 })]],
    ['BASELOAD_VICTORY', 'Keep the Lights On', 'As Keith Pitt, win Hinkler and deliver a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'pick', (st, r) => `Won Hinkler and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'sam_birrell', name: 'Sam Birrell', party: 'LNP', sb: 'Nationals', inc: false, mates: ['Darren Chester', 'Jane Hume'], deb: 1, pp: 1, unityAdj: 4,
      debTag: { ECONOMY: 1, ENERGY: 1 }, pos: { all: 0.6, r: { RUR: 1.2, PROV: 1.2 }, s: { VIC: 1.2 } }, pf: { ind: 1 },
      neg: { all: 1.67, tag: { CRISIS: 1.2 } }, disc: { DEC_MEDIA_BLITZ: 1.2 },
      plus: ['Pragmatic Regional Bridge', '+4 unity; +1 Political Power a turn; rural, provincial and Victoria gains +20%; teal preferences +1.'],
      minus: ['Quiet National Profile', 'Crisis setbacks hit 20% harder; media blitzes cost 20% more. First-term inexperience: your gains land 40% weaker and setbacks hit 67% harder.'] },
    [3, 'Use the mid-campaign spotlight in Shepparton to pitch food manufacturing, regional rail and practical emissions tech.', 'Birrell pitches regional manufacturing in Shepparton', { s: { VIC: 0.9 }, r: { RUR: 0.9, PROV: 0.7 }, pact: 4 }, 'ECONOMY'],
    [4, 'Give a cautious, polite debate answer that lets your opponent frame the night’s headline.', 'Birrell plays too safe in the debate', ['d', 3, { o: 0.4, u: 3 }, { o: -0.8, m: -2 }]],
    ['Bridging City and Bush', 'Regional exporters need stable climate rules for European markets, while local farmers hate heavy-handed regulation.', 'CLIMATE', [
      E('Back soil-carbon credits and on-farm energy grants that reward farmers voluntarily.', 'Birrell backs voluntary farm carbon rewards', { r: { RUR: 0.8, IN: 0.4 }, pact: 5 }),
      E('Invest in Goulburn Valley food processing and regional freight rail.', 'Birrell funds regional freight and food hubs', { s: { VIC: 0.7 }, r: { PROV: 0.7, RUR: 0.6 } }),
      E('Let Liberal colleagues lead the urban climate pitch while you own regional trade.', 'Birrell focuses on regional trade', { r: { RUR: 0.6 }, u: 3 })]],
    ['GOULBURN_VALLEY_PM', 'The Bridge Builder', 'As Sam Birrell, win a Coalition majority with Coalition pact at 60 or higher.', (st, r) => maj(st, r) && (st.pact || 0) >= 60, 'wheat', (st, r) => `Coalition won ${S(r, 'LNP')} seats with pact on ${Math.round(st.pact || 0)}.`]);

  LD({ id: 'john_anderson', name: 'John Anderson', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 36,
      mates: ['Mark Vaile', 'Peter Costello'], deb: 2, pp: 2, unityAdj: 6, unityDrift: 0.5,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { all: 0.55, r: { RUR: 1.3 }, tag: { ECONOMY: 1.2 } },
      neg: { all: 1.82, r: { IN: 1.3 }, tag: { HOUSING: 1.25 } },
      plus: ['Elder Statesman of the Bush', 'Debate skill 2; +6 unity (+0.5 a turn); +2 Political Power a turn; rural gains +30% and economy +20%.'],
      minus: ['Generational Gap', 'Inner-metro setbacks hit 30% harder; housing setbacks hit 25% harder. Out-of-office fade: your gains land 45% weaker and setbacks hit 82% harder.'] },
    [1, 'Launch in Tamworth calling for civic renewal, water infrastructure and a serious Coalition built to last.', 'Anderson launches a civic-renewal pitch in Tamworth', { r: { RUR: 1.1, PROV: 0.7 }, u: 5, pact: 6 }, 'ECONOMY'],
    [4, 'Deliver a long philosophical reflection on Western civilisation when voters are asking about rent.', 'Anderson goes philosophical on rent questions', ['d', 3, { o: 0.5, r: { RUR: 0.6 } }, { o: -1.0, r: { IN: -0.9, OUT: -0.7 }, m: -2 }], 'HOUSING'],
    ['The Broad Coalition Compact', 'Younger MPs ask whether a former Deputy Prime Minister from the Howard era can rebuild the Coalition for 2028.', 'ECONOMY', [
      E('Pair veteran cabinet discipline with younger Liberals in Treasury and Housing.', 'Anderson pairs veteran steadiness with young talent', { o: 0.5, r: { OUT: 0.5 }, pact: 6, u: 4 }),
      E('Put Inland Rail, regional dams and farm-export security at the heart of the budget.', 'Anderson backs Inland Rail and regional dams', { r: { RUR: 1.0, PROV: 0.6 } }),
      G('Host a calm long-form town hall answering tough questions from university students.', 'Anderson fronts a student town hall', 'd', 2, { r: { IN: 0.6, OUT: 0.4 }, m: 2 }, { o: -0.5 })]],
    ['THE_STATESMAN', 'A Steady Hand from Parkes', 'As John Anderson, win Parkes and deliver a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'wheat', (st, r) => `Won Parkes and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'mark_vaile', name: 'Mark Vaile', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 35,
      mates: ['John Anderson', 'Angus Taylor'], deb: 1, pp: 2, unityAdj: 4,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { all: 0.5, tag: { ECONOMY: 1.25 }, r: { RUR: 1.25, PROV: 1.2 } },
      neg: { all: 2.0, r: { IN: 1.3 }, tag: { CLIMATE: 1.3 } },
      plus: ['Trade-Deal Broker', '+4 unity; +2 Political Power a turn; economy and rural gains +25%; provincial gains +20%.'],
      minus: ['Coal-Board Baggage', 'Inner-metro and climate setbacks hit 30% harder. Long-retired remove: your gains land 50% weaker and setbacks hit 100% harder.'] },
    [2, 'Present a trade-and-export costings plan backed by farm groups, port operators and regional chambers.', 'Vaile pitches an export-led recovery', { o: 0.6, r: { RUR: 0.9, PROV: 0.8 }, s: { NSW: 0.6 } }, 'ECONOMY'],
    [3, 'Defend your corporate coal-company chairmanship in a combative breakfast interview.', 'Vaile clashes over his coal-board record', ['d', 3, { r: { RUR: 0.7 } }, { o: -1.0, r: { IN: -1.0 }, m: -2 }], 'CLIMATE'],
    ['Export Markets Under Pressure', 'Global tariffs threaten Australian beef, wheat and mineral exports. Voters want to know how Canberra protects regional jobs.', 'ECONOMY', [
      E('Promise rapid new trade pacts across South-East Asia and India alongside port upgrades.', 'Vaile pledges new Asian trade corridors', { o: 0.6, r: { RUR: 0.8, PROV: 0.6 }, pact: 4 }),
      E('Back domestic coastal shipping and regional export-credit guarantees.', 'Vaile backs export credit for regional firms', { r: { PROV: 0.8, OUT: 0.4 } }),
      E('Keep the pitch focused on cheaper freight, diesel and regional highways.', 'Vaile campaigns on freight and fuel costs', { r: { RUR: 0.9, OUT: 0.5 } })]],
    ['TRADE_ROUTE_MAJORITY', 'The Trade Minister’s Return', 'As Mark Vaile, win Lyne and lead the Coalition to a majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'ship', (st, r) => `Won Lyne and delivered ${S(r, 'LNP')} Coalition seats.`]);

  LD({ id: 'dugald_saunders', name: 'Dugald Saunders', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 34,
      mates: ['Kevin Hogan', 'Dominic Perrottet'], deb: 1, pp: 2, unityAdj: 2,
      debTag: { COST_OF_LIVING: 1 }, pos: { all: 0.6, s: { NSW: 1.25 }, r: { RUR: 1.25, PROV: 1.2 } },
      neg: { all: 1.67, s: { VIC: 1.2, WA: 1.2 }, r: { IN: 1.3 } },
      plus: ['Country Broadcaster', '+2 unity; +2 Political Power a turn; NSW and rural gains +25%; provincial gains +20%.'],
      minus: ['State-Politics Newcomer', 'Setbacks in Victoria and WA hit 20% harder; inner-metro setbacks hit 30% harder. State-politics tag: your gains land 40% weaker and setbacks hit 67% harder.'] },
    [1, 'Launch in Dubbo and Orange with a plain-speaking regional roads, health and cost-of-living blitz.', 'Saunders launches in central-west NSW', { s: { NSW: 1.1 }, r: { RUR: 1.0, PROV: 0.7 }, m: 1 }, 'COST_OF_LIVING'],
    [4, 'Spend too much debate time fighting NSW state politics while interstate voters ask who you are.', 'Saunders gets stuck on NSW state rows', ['m', 3, { s: { NSW: 0.9 }, o: 0.3 }, { s: { VIC: -0.7, QLD: -0.6 }, o: -0.8, m: -2 }]],
    ['Reclaiming Calare from the Crossbench', 'Country independents argue the Nationals stopped listening to central-west communities. Your own seat battle is the test.', 'COST_OF_LIVING', [
      E('Guarantee dedicated regional road and hospital funding audited by local councils.', 'Saunders guarantees audited regional grants', { s: { NSW: 0.7 }, r: { RUR: 0.9 }, pact: 4 }),
      E('Take on supermarket pricing and regional fuel margins directly.', 'Saunders targets regional fuel and grocery gaps', { o: 0.5, r: { RUR: 0.8, OUT: 0.5 } }),
      G('Tour country radio stations from Dubbo to Toowoomba in a five-day blitz.', 'Saunders dominates country talkback', 'm', 2, { r: { RUR: 1.0, PROV: 0.6 }, m: 2 }, { o: -0.4 })]],
    ['CALARE_RECLAIMED', 'Central West to Canberra', 'As Dugald Saunders, reclaim Calare and deliver a Coalition majority.', (st, r) => !!st.by && st.by.res >= 50 && maj(st, r), 'wheat', (st, r) => `Won Calare and delivered ${S(r, 'LNP')} Coalition seats.`]);

  // ================= Greens (5 new regular leaders) =================
  LD({ id: 'nick_mckim', name: 'Nick McKim', party: 'GRN', inc: false, mates: ['Larissa Waters'], deb: 2, pp: 2, unityAdj: 2,
      debTag: { COST_OF_LIVING: 1, ECONOMY: 1 }, pos: { all: 0.95, tag: { COST_OF_LIVING: 1.3, ECONOMY: 1.25 }, s: { TAS: 1.3 } },
      neg: { all: 1.05, r: { RUR: 1.3 } },
      plus: ['Supermarket Inquisitor', 'Debate skill 2; +2 unity; +2 Political Power a turn; cost-of-living and Tasmania gains +30%.'],
      minus: ['Regional Pushback', 'Rural setbacks hit 30% harder. Dusted-off-retread problem: your gains land 5% weaker and setbacks hit 5% harder.'] },
    [2, 'Turn the costings launch into a full-bore price-gouging and RBA-reform pitch aimed at mortgage holders and renters.', 'McKim targets supermarkets and bank profits', { o: 0.8, r: { IN: 0.6, OUT: 0.6 }, s: { TAS: 1.1 }, m: 2 }, 'COST_OF_LIVING'],
    [3, 'Threaten to override Reserve Bank independence on live television during a rates spike.', 'McKim pushes to override the Reserve Bank', ['d', 3, { r: { OUT: 0.8 }, o: 0.5 }, { o: -1.1, r: { IN: -0.7 }, m: -2 }], 'ECONOMY'],
    ['The Supermarket Inquiry', 'Your Senate grilling of supermarket executives went viral. Labor says divestiture powers could cost retail jobs.', 'COST_OF_LIVING', [
      E('Demand mandatory divestiture laws and criminal penalties for price gouging.', 'McKim demands supermarket break-up powers', { o: 0.6, r: { OUT: 0.7, IN: 0.5 }, m: 1 }),
      E('Pair grocery reforms with a super-profits tax on big banks to fund dental in Medicare.', 'McKim taxes bank profits for dental care', { o: 0.5, r: { IN: 0.6, OUT: 0.4 } }),
      E('Focus on protecting Tasmanian native forests alongside cost-of-living relief.', 'McKim pairs forest protection with living costs', { s: { TAS: 1.2 }, r: { IN: 0.4 }, u: 3 })]],
    ['CHECKOUT_REVOLT', 'Aisle Five Majority', 'As Nick McKim, lead the Greens to at least 6 House seats.', (st, r) => S(r, 'GRN') >= 6, 'cart', (st, r) => `The Greens won ${S(r, 'GRN')} House seats.`]);

  LD({ id: 'steph_hodgins_may', name: 'Steph Hodgins-May', party: 'GRN', inc: false, mates: ['Sarah Hanson-Young'], deb: 1, pp: 2, unityAdj: 4,
      debTag: { CLIMATE: 1, HEALTH: 1 }, pos: { all: 0.9, tag: { CLIMATE: 1.25 }, s: { VIC: 1.25 }, r: { IN: 1.2 } },
      neg: { all: 1.11, r: { RUR: 1.3 }, tag: { CRISIS: 1.2 } },
      plus: ['Fresh Victorian Organiser', '+4 unity; +2 Political Power a turn; climate and Victoria gains +25%; inner-metro +20%.'],
      minus: ['Low National Profile', 'Rural setbacks hit 30% harder; crisis setbacks hit 20% harder. Overnight-newcomer risk: your gains land 10% weaker and setbacks hit 11% harder.'] },
    [1, 'Launch in inner Melbourne with young parents and climate volunteers promising free childcare and clean energy.', 'Hodgins-May launches in inner Melbourne', { s: { VIC: 1.1 }, r: { IN: 0.9, OUT: 0.4 }, m: 1 }, 'CLIMATE'],
    [4, 'Spend the debate reciting party-platform slogans instead of landing a sharp contrast with Labor.', 'Hodgins-May sticks too closely to party script', ['d', 3, { o: 0.4, u: 3 }, { o: -0.9, m: -2 }]],
    ['Free Early Learning and Climate Law', 'Families in inner Melbourne and Brisbane want free childcare and tougher emissions laws, while Labor warns both blow the budget.', 'CLIMATE', [
      E('Pay for free universal childcare by ending diesel fuel rebates for miners.', 'Hodgins-May funds childcare from fuel rebates', { o: 0.6, r: { IN: 0.8, OUT: 0.5, RUR: -0.5 } }),
      E('Make blocking new coal and gas approvals your single non-negotiable condition.', 'Hodgins-May draws a red line on new coal and gas', { r: { IN: 0.9, RUR: -0.5 }, u: 4 }),
      E('Target Melbourne, Wills and Macnamara with a focused Victorian field blitz.', 'Hodgins-May concentrates volunteers in Melbourne', { s: { VIC: 1.1 }, r: { IN: 0.6 }, pp: -4 })]],
    ['MELBOURNE_GREEN_WAVE', 'Next Generation Green', 'As Steph Hodgins-May, win at least 5 Greens House seats including at least 2 in Victoria.', (st, r) => S(r, 'GRN') >= 5 && ST(r, 'VIC', 'GRN') >= 2, 'leaf', (st, r) => `The Greens won ${S(r, 'GRN')} seats (${ST(r, 'VIC', 'GRN')} in Victoria).`]);

  LD({ id: 'max_chandler_mather', name: 'Max Chandler-Mather', party: 'GRN', inc: false, cb: true, votes0: 35,
      mates: ['Elizabeth Watson-Brown'], deb: 2, pp: 3, unityAdj: -4,
      debTag: { HOUSING: 1, COST_OF_LIVING: 1 }, pos: { all: 0.95, tag: { HOUSING: 1.35 }, r: { IN: 1.3 }, s: { QLD: 1.25 } },
      neg: { all: 1.05, r: { OUT: 1.3, RUR: 1.35 } },
      plus: ['Door-Knocking Dynamo', 'Debate skill 2; +3 Political Power a turn; housing +35%, inner-metro +30% and Queensland +25%.'],
      minus: ['Obstruction Backlash', 'Starts with 4 less unity; outer-suburban setbacks hit 30% harder; rural setbacks hit 35% harder. Brisbane-bubble remove: your gains land 5% weaker and setbacks hit 5% harder.'] },
    [1, 'Launch on the streets of south Brisbane with thousands of renters demanding a rent freeze and a public developer.', 'Chandler-Mather rallies renters in Brisbane', { s: { QLD: 1.2 }, r: { IN: 1.1 }, m: 2 }, 'HOUSING'],
    [3, 'Refuse to budge on a federal housing bill in the Senate while Labor runs ads accusing you of blocking homes.', 'Chandler-Mather digs in on housing standoff', ['m', 3, { r: { IN: 1.0 }, m: 2 }, { o: -1.1, r: { OUT: -1.0 }, u: -4 }], 'HOUSING'],
    ['The Rent-Freeze Battle', 'Labor points out you lost Griffith in 2025 after months of Senate housing standoffs. Renters still love the fight; homeowners are wary.', 'HOUSING', [
      E('Double down on a national two-year rent cap and a public home builder.', 'Chandler-Mather doubles down on rent caps', { r: { IN: 1.0, OUT: -0.3 }, m: 2 }, 'supply+'),
      E('Pair renter rights with capping mortgage-rate hikes for first-home buyers.', 'Chandler-Mather pitches to renters and mortgage holders', { o: 0.5, r: { OUT: 0.6, IN: 0.6 } }),
      G('Knock on 20,000 doors across Griffith and Brisbane in ten days.', 'Chandler-Mather leads mega door-knock blitz', 'm', 2, { s: { QLD: 1.3 }, m: 2 }, { o: -0.4 })]],
    ['GRIFFITH_RECLAIMED', 'Renters’ Revenge', 'As Max Chandler-Mather, win back Griffith and lead the Greens to at least 6 House seats.', (st, r) => !!st.by && st.by.res >= 50 && S(r, 'GRN') >= 6, 'house', (st, r) => `Won Griffith and took the Greens to ${S(r, 'GRN')} House seats.`]);

  LD({ id: 'richard_di_natale', name: 'Richard Di Natale', party: 'GRN', inc: false, cb: true, votes0: 36,
      mates: ['Nick McKim'], deb: 2, pp: 2, unityAdj: 4,
      debTag: { HEALTH: 1, CLIMATE: 1 }, pos: { all: 0.95, tag: { HEALTH: 1.3 }, r: { IN: 1.2, OUT: 1.2 } }, pf: { ind: 2 },
      neg: { all: 1.05, tag: { CRISIS: 1.2 } },
      plus: ['Mainstream GP Appeal', 'Debate skill 2; +4 unity; +2 Political Power a turn; health gains +30% and metro +20%; teal preferences +2.'],
      minus: ['Left-Wing Restlessness', 'Crisis setbacks hit 20% harder. Quit-the-Senate hangover: your gains land 5% weaker and setbacks hit 5% harder.'] },
    [4, 'Deliver a calm, pragmatic debate performance presenting the Greens as a ready-to-govern party of Medicare and climate.', 'Di Natale pitches mainstream Greens governance', { o: 0.8, r: { IN: 0.7, OUT: 0.6 }, u: 3, m: 2 }, 'HEALTH'],
    [3, 'Float a pragmatic preference and policy deal with moderate Liberals that sparks a revolt in Greens branches.', 'Di Natale’s pragmatic olive branch sparks branch revolt', ['d', 3, { r: { IN: 0.7 }, o: 0.5 }, { u: -10, o: -0.8, m: -2 }]],
    ['Pragmatism versus Protest', 'Party activists want sharper confrontation with Labor; swinging suburban voters like your measured doctor’s bedside manner.', 'HEALTH', [
      E('Keep the focus squarely on dental in Medicare, mental health and clean energy.', 'Di Natale stays on Medicare and clean energy', { o: 0.6, r: { IN: 0.6, OUT: 0.5 } }),
      E('Promise to negotiate constructively in a hung parliament without grandstanding.', 'Di Natale pledges constructive negotiation', { o: 0.5, r: { OUT: 0.5 }, u: -3 }),
      E('Energise the branches with a bold billionaire tax and university funding pitch.', 'Di Natale rallies the Greens membership', { r: { IN: 0.7 }, u: 5 })]],
    ['DOCTOR_IN_THE_HOUSE', 'The Doctor’s Mandate', 'As Richard Di Natale, win Wills and take the Greens to at least 6 House seats.', (st, r) => !!st.by && st.by.res >= 50 && S(r, 'GRN') >= 6, 'cross', (st, r) => `Won Wills and delivered ${S(r, 'GRN')} Greens seats.`]);

  LD({ id: 'christine_milne', name: 'Christine Milne', party: 'GRN', inc: false, cb: true, votes0: 34,
      mates: ['Nick McKim'], deb: 1, pp: 2, unityAdj: 0,
      debTag: { CLIMATE: 1, ENERGY: 1 }, pos: { all: 0.95, tag: { CLIMATE: 1.35 }, s: { TAS: 1.35 } },
      neg: { all: 1.05, r: { RUR: 1.35, OUT: 1.25 } },
      plus: ['Climate-Architect Tenacity', '+2 Political Power a turn; climate choices and Tasmania gains land 35% harder.'],
      minus: ['Hard-Line Carbon Baggage', 'Rural setbacks hit 35% harder; outer-suburban setbacks hit 25% harder. Out-of-time distance: your gains land 5% weaker and setbacks hit 5% harder.'] },
    [1, 'Launch in Hobart demanding an immediate end to native-forest logging and a legislated carbon budget.', 'Milne launches in Hobart on forests and climate', { s: { TAS: 1.4 }, r: { IN: 0.8 }, m: 1 }, 'CLIMATE'],
    [2, 'Insist at the costings launch on bringing back a fixed-price carbon tax with zero industry exemptions.', 'Milne calls for a fixed carbon tax', ['d', 3, { r: { IN: 0.8 }, o: 0.4 }, { o: -1.1, r: { OUT: -1.0, RUR: -0.9 }, m: -2 }], 'CLIMATE', 'carbon+'],
    ['The Climate Emergency Pitch', 'Severe bushfires and marine heatwaves put climate back on the front page. Opponents warn your targets will hit regional jobs.', 'CLIMATE', [
      E('Fund a massive clean-manufacturing transition package for regional timber and coal towns.', 'Milne backs regional clean-industry jobs', { o: 0.5, r: { PROV: 0.6, IN: 0.5 } }),
      E('Refuse to compromise on 2030 emissions cuts and native-forest protection.', 'Milne holds firm on forests and emissions', { s: { TAS: 1.1 }, r: { IN: 0.8 }, u: 4 }),
      E('Point to the clean-energy finance agency your 2011 negotiations built.', 'Milne campaigns on the Clean Energy Finance Corporation', { o: 0.4, r: { IN: 0.5 } })]],
    ['TASMANIAN_TIGRESS', 'Climate Architect', 'As Christine Milne, win Clark and take the Greens to at least 5 House seats.', (st, r) => !!st.by && st.by.res >= 50 && S(r, 'GRN') >= 5, 'tree', (st, r) => `Won Clark and delivered ${S(r, 'GRN')} Greens seats.`]);

  // ---- By-election seats for all 19 new comeback / out-of-Parliament regular leaders
  C.byElect = C.byElect || {};
  Object.assign(C.byElect, {
    julia_gillard: ['Lalor', 'VIC', 'h'],
    wayne_swan: ['Lilley', 'QLD', 'h'],
    chris_minns: ['Banks', 'NSW', 'h'],
    peter_malinauskas: ['Adelaide', 'SA', 'h'],
    roger_cook: ['Burt', 'WA', 'h'],
    peter_dutton: ['Dickson', 'QLD', 'c'],
    peter_costello: ['Chisholm', 'VIC', 'c'],
    mike_baird: ['Mackellar', 'NSW', 'c'],
    matt_kean: ['Berowra', 'NSW', 'h'],
    david_crisafulli: ['Fadden', 'QLD', 'h'],
    jeff_kennett: ['Menzies', 'VIC', 'c'],
    perin_davey: ['Riverina', 'NSW', 'h'],
    keith_pitt: ['Hinkler', 'QLD', 'h'],
    john_anderson: ['Parkes', 'NSW', 'h'],
    mark_vaile: ['Lyne', 'NSW', 'h'],
    dugald_saunders: ['Calare', 'NSW', 'c'],
    max_chandler_mather: ['Griffith', 'QLD', 'c'],
    richard_di_natale: ['Wills', 'VIC', 'c'],
    christine_milne: ['Clark', 'TAS', 'c']
  });

  // ---- Comeback baggage cards (one per comeback leader)
  const O = (x, h, e) => ({ x, h, e });
  const R = (x, h, k, min, ok, no) => ({ x, h, rng: { k, min, ok, no } });
  const BAG = [
    ['julia_gillard', 'ALP', 'The Carbon-Price Replay', 'Coalition ads replay your 2010 election pledge on carbon pricing across every mortgage-belt radio station.', [
      O('Own the mistake plainly and point to the clean-energy laws that lasted.', 'Gillard owns the 2010 pledge plainly', { o: 0.3, r: { IN: 0.4 } }),
      R('Turn the attack straight back onto Coalition energy chaos.', 'Gillard hits back on Coalition energy chaos', 'd', 2, { o: 0.5, m: 2 }, { o: -0.6, r: { OUT: -0.5 } }),
      O('Pivot to schools, Medicare and the NDIS.', 'Gillard pivots to health and schools', { o: 0.2, u: 2 })]],
    ['wayne_swan', 'ALP', 'The Surplus Promise', 'Opponents dig up old clips of your promised 2013 budget surplus that never arrived.', [
      O('Point out Australia avoided recession while the rest of the world slumped.', 'Swan defends his jobs record', { o: 0.4, r: { OUT: 0.4 } }),
      O('Commit to independent Parliamentary Budget Office scrutiny on every dollar.', 'Swan backs strict PBO costings', { o: 0.3, u: 2 }),
      O('Shrug it off and hammer corporate tax avoidance.', 'Swan pivots to multinational tax', { r: { OUT: 0.3 }, m: 1 })]],
    ['chris_minns', 'ALP', 'State Union Disputes', 'Nurses, rail workers and teachers from New South Wales run ads saying you kept wages too tight as premier.', [
      O('Point to the abolition of the old wages cap and record frontline hiring.', 'Minns defends his NSW wage settlements', { s: { NSW: 0.4 }, u: 2 }),
      O('Promise a new federal funding boost for state hospitals and public schools.', 'Minns pledges federal hospital and school funding', { o: 0.3, r: { OUT: 0.4 }, pp: -4 }),
      R('Say governing means balancing taxpayers’ money with fair pay rises.', 'Minns defends fiscal discipline', 'd', 2, { o: 0.5, r: { OUT: 0.5 } }, { u: -4, r: { IN: -0.4 } })]],
    ['peter_malinauskas', 'ALP', 'Who Is He East of the Border?', 'A street vox pop in Western Sydney shows four in five commuters cannot name you.', [
      O('Spend a full week campaigning across Parramatta, Penrith and Geelong.', 'Malinauskas blitzes NSW and Victoria', { s: { NSW: 0.5, VIC: 0.4 }, pp: -4 }),
      O('Lean into it: a fresh premier who gets things built, not a Canberra insider.', 'Malinauskas pitches himself as an outsider', { o: 0.3, m: 1 }),
      O('Send senior NSW and Victorian ministers out alongside you.', 'Malinauskas leans on east-coast lieutenants', { u: 3, s: { NSW: 0.2 } })]],
    ['roger_cook', 'ALP', 'The Cultural-Heritage Backflip', 'Opponents revive the 2023 Western Australian heritage-law uproar to paint you as clumsy under pressure.', [
      O('Say you listened to farmers, fixed the law quickly and learned the lesson.', 'Cook says he listened and fixed it', { s: { WA: 0.4 }, r: { RUR: 0.3 } }),
      O('Pivot to WA’s strong budget surpluses and jobs growth.', 'Cook points to WA surpluses', { s: { WA: 0.5 }, o: 0.1 }),
      O('Ignore the old state row and stick to Medicare.', 'Cook sticks to Medicare', { o: 0.1 })]],
    ['peter_dutton', 'LNP', 'The 2025 Landslide Ads', 'Labor floods social media with clips from your 2025 election-night concession in Dickson.', [
      O('Say voters sent a clear message and this campaign is sharper and more humble.', 'Dutton acknowledges the 2025 verdict', { o: 0.4, r: { OUT: 0.4 } }),
      R('Ask voters whether three more years of Labor left them any better off.', 'Dutton turns the verdict onto Labor', 'm', 2, { o: 0.5, m: 2 }, { o: -0.6, r: { IN: -0.5 } }),
      O('Keep the focus squarely on borders and national security.', 'Dutton pivots to borders and defence', { r: { OUT: 0.3, RUR: 0.4 } })]],
    ['peter_costello', 'LNP', 'Why Didn’t You Run in 2007?', 'Reporters keep asking why the man who waited eleven years for John Howard suddenly wants the job twenty years later.', [
      R('Reply with a dry one-liner that leaves the press pack laughing.', 'Costello disarms the gallery with dry wit', 'd', 2, { o: 0.6, m: 2 }, { o: -0.5 }),
      O('Say the country needs serious budget repair right now, not history lessons.', 'Costello pivots to debt and inflation', { o: 0.4, r: { OUT: 0.3 } }),
      O('Campaign alongside younger Liberal MPs to show renewal.', 'Costello showcases younger Liberals', { u: 4, r: { IN: 0.3 } })]],
    ['mike_baird', 'LNP', 'The Greyhound and Lockout Years', 'Opponents compile your NSW council mergers, lockout laws and greyhound backflip into a slick attack reel.', [
      O('Laugh at yourself and say you always listened when voters pushed back.', 'Baird owns the NSW backflips lightly', { o: 0.3, s: { NSW: 0.4 } }),
      O('Point to the Sydney Metro, WestConnex and hospitals your government built.', 'Baird points to NSW infrastructure', { s: { NSW: 0.5 }, r: { OUT: 0.4 } }),
      O('Move on quickly to federal housing and small business.', 'Baird moves on to housing', { o: 0.1 })]],
    ['matt_kean', 'LNP', 'A Teal in Liberal Clothing?', 'Conservative commentators run nightly segments accusing you of abandoning the Liberal base.', [
      O('Remind voters that John Howard and Robert Menzies backed sensible science and strong markets.', 'Kean invokes Menzies and free markets', { r: { IN: 0.5 }, u: 3 }),
      O('Put hard-headed small-business tax cuts at the top of your stump speech.', 'Kean doubles down on enterprise tax cuts', { r: { OUT: 0.5 }, u: 4 }),
      R('Take on the critics directly and argue the party cannot win from the fringes.', 'Kean confronts his right-wing critics', 'd', 2, { r: { IN: 0.7 }, m: 2 }, { u: -6, r: { RUR: -0.5 } })]],
    ['david_crisafulli', 'LNP', 'The State Honeymoon Test', 'Labor scrutinises your Queensland government’s early budget decisions and asks why you left Brisbane so quickly.', [
      O('Point to falling youth-crime numbers and disciplined Queensland budgets.', 'Crisafulli defends his Queensland record', { s: { QLD: 0.5 }, o: 0.2 }),
      O('Say federal cost-of-living and power prices can only be fixed in Canberra.', 'Crisafulli says the real fight is in Canberra', { o: 0.3, r: { OUT: 0.4 } }),
      O('Keep your answers short and stay strictly on the national four-point plan.', 'Crisafulli sticks to the script', { u: 3 })]],
    ['jeff_kennett', 'LNP', 'The Jeffed Generation', 'Victorian unions revive 1990s protests, warning federal voters not to hand you the national treasury.', [
      O('Remind voters you turned a basket-case state economy into a jobs engine.', 'Kennett defends his economic record', { s: { VIC: 0.4 }, r: { IN: 0.3 } }),
      O('Guarantee no school closures, no hospital sales and full Medicare funding.', 'Kennett guarantees frontline services', { o: 0.4, r: { OUT: 0.4 } }),
      R('Tell union bosses on morning TV that Australia needs backbone, not excuses.', 'Kennett takes on union bosses live', 'm', 2, { o: 0.5, m: 2 }, { s: { VIC: -0.6 }, r: { OUT: -0.5 } })]],
    ['perin_davey', 'LNP', 'The Senate Estimates Clip', 'An old viral clip from a late-night Senate committee hearing is replayed across attack ads.', [
      O('Own it plainly, apologise once and get straight back to country issues.', 'Davey owns the clip and moves on', { o: 0.3, u: 2 }),
      O('Focus on rural health, water and roads in Riverina and beyond.', 'Davey sticks to country issues', { r: { RUR: 0.5 } }),
      O('Refuse to indulge gotcha politics.', 'Davey brushes off the ads', { o: -0.2 })]],
    ['keith_pitt', 'LNP', 'The Resignation Row', 'Reporters recall your resignations from the ministry over energy and budget disputes.', [
      O('Say standing on principle when power bills are rising is a strength.', 'Pitt defends standing on principle', { r: { RUR: 0.6 }, m: 1 }),
      O('Emphasise team unity alongside senior Liberal colleagues.', 'Pitt stresses Coalition unity', { pact: 5, u: 3 }),
      O('Turn the interview straight onto electricity prices.', 'Pitt pivots to power bills', { r: { OUT: 0.4 } })]],
    ['john_anderson', 'LNP', 'Twenty Years Out of Parliament', 'Commentators question whether someone who left Canberra in 2007 knows modern suburban life.', [
      O('Tour outer-suburban mortgage belts listening to young families all week.', 'Anderson tours the outer suburbs', { r: { OUT: 0.5 }, pp: -4 }),
      O('Say sound judgment and character never go out of date.', 'Anderson runs on experience and judgment', { o: 0.3, u: 2 }),
      O('Put younger regional and urban MPs front and centre beside you.', 'Anderson puts the next generation forward', { pact: 4, u: 3 })]],
    ['mark_vaile', 'LNP', 'The Coal-Chairman Attacks', 'Inner-city ads brand you a fossil-fuel lobbyist trying to run the country.', [
      O('Point out Australian exports pay for every hospital and school in the cities.', 'Vaile defends Australian exports', { r: { RUR: 0.6, PROV: 0.5 } }),
      O('Highlight your clean-tech trade deals and farm-export record.', 'Vaile highlights trade credentials', { o: 0.3, pact: 3 }),
      O('Ignore the inner-city ads and focus on regional seats.', 'Vaile focuses on the regions', { r: { RUR: 0.4, IN: -0.3 } })]],
    ['dugald_saunders', 'LNP', 'The State-Opposition Detour', 'Critics ask why voters should back a former state Nationals leader who never won government in Macquarie Street.', [
      O('Point out you held regional NSW together through floods, droughts and bushfires.', 'Saunders defends his regional record', { s: { NSW: 0.5 }, r: { RUR: 0.5 } }),
      O('Campaign on practical federal delivery for country towns.', 'Saunders focuses on federal delivery', { r: { RUR: 0.4, PROV: 0.4 } }),
      O('Take on One Nation directly in regional NSW.', 'Saunders targets One Nation in NSW', { s: { NSW: 0.4 }, n: { ONP: -0.4 } })]],
    ['max_chandler_mather', 'GRN', 'The 2025 Griffith Defeat', 'Labor mocks your comeback, saying Griffith voters already rejected Senate obstruction once.', [
      O('Say rents kept rising after 2025 and Griffith knows who fought for tenants.', 'Chandler-Mather points to rising rents', { s: { QLD: 0.5 }, r: { IN: 0.5 } }),
      O('Admit you should have communicated compromises more clearly.', 'Chandler-Mather strikes a softer tone', { o: 0.3, r: { OUT: 0.3 }, u: -2 }),
      R('Challenge Labor to match your public-housing target on the spot.', 'Chandler-Mather dares Labor on public housing', 'd', 2, { o: 0.5, m: 2 }, { o: -0.5 })]],
    ['richard_di_natale', 'GRN', 'The Farm-au-Pair Headlines', 'Old stories about the au pair who worked on your family farm resurface on conservative talkback.', [
      O('Address it briefly, show the paperwork was cleared and pivot to Medicare.', 'Di Natale clears the air and pivots to Medicare', { o: 0.3 }),
      O('Put your GP background and public-health record front and centre.', 'Di Natale leans on medical credibility', { o: 0.3, r: { IN: 0.4 } }),
      O('Laugh it off as ancient history.', 'Di Natale brushes off old headlines', { m: 1 })]],
    ['christine_milne', 'GRN', 'The 2013 Carbon-Deal Scars', 'Labor and the Coalition both replay the bitter end of the 2010 to 2013 carbon-pricing era.', [
      O('Remind voters that emissions actually fell when the carbon price was in place.', 'Milne defends the carbon price’s record', { r: { IN: 0.5 }, s: { TAS: 0.5 } }),
      O('Focus on future clean-industry jobs and lower power bills from batteries.', 'Milne pitches batteries and clean jobs', { o: 0.3, r: { OUT: 0.3 } }),
      O('Attack both major parties for approving new gas fields.', 'Milne attacks both majors on gas', { r: { IN: 0.5 }, u: 3 })]]
  ];
  BAG.forEach(([id, party, t, q, opts]) => C.cards.push({ id: 'BAG_' + id.toUpperCase(), party, only: id, minTurn: 8, tag: 'CRISIS', t, q, opts }));

  // ---- Register leaders, LO answers, spills, and Honours
  C.leaders.push(...NEW);

  LO.forEach(o => { o.lo = o.only + ':m' + o.mile; });
  if (!(window.CAMPAIGN_TUNE || {}).noLO) {
    C.cards.forEach(c => {
      LO.forEach(o => {
        if (c.mile === o.mile) {
          const { mile, ...opt } = o;
          c.opts.push({ tag: 'GENERAL', ...opt });
        }
      });
    });
  }
  const seenLO = {};
  (C.LO || []).forEach(o => { if (o.lo) seenLO[o.lo] = o; });
  LO.forEach(o => { if (o.lo && !seenLO[o.lo]) seenLO[o.lo] = o; });
  C.LO = Object.values(seenLO);

  // Register comeback & Nationals leaders into the existing spill decks
  const alpCbIds = ['julia_gillard', 'wayne_swan', 'chris_minns', 'peter_malinauskas', 'roger_cook'];
  const libCbIds = ['peter_dutton', 'peter_costello', 'mike_baird', 'matt_kean', 'david_crisafulli', 'jeff_kennett'];
  const natIds = ['anne_webster', 'perin_davey', 'pat_conaghan', 'keith_pitt', 'sam_birrell', 'john_anderson', 'mark_vaile', 'dugald_saunders'];
  (C.spill || []).forEach(sp => {
    if (/^ALP_CB_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      alpCbIds.forEach(id => { if (!sp.cands.includes(id)) sp.cands.push(id); });
    }
    if (/^LIB_CB_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      libCbIds.forEach(id => { if (!sp.cands.includes(id)) sp.cands.push(id); });
    }
    if (/^NAT_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      natIds.forEach(id => { if (!sp.cands.includes(id)) sp.cands.push(id); });
    }
  });

  // Extra faction lookups for mates if needed
  C.FACX = Object.assign(C.FACX || {}, {
    'Simon Birmingham': 'LM',
    'Ben Morton': 'CR',
    'Julia Gillard': 'LL',
    'Wayne Swan': 'LR',
    'Chris Minns': 'LR',
    'Peter Malinauskas': 'LR',
    'Roger Cook': 'LL',
    'Peter Dutton': 'NR',
    'Peter Costello': 'LM',
    'Mike Baird': 'LM',
    'Matt Kean': 'LM',
    'David Crisafulli': 'CR',
    'Jeff Kennett': 'LM',
    'Perin Davey': 'N_NSW',
    'Keith Pitt': 'N_QLD',
    'John Anderson': 'N_NSW',
    'Mark Vaile': 'N_NSW',
    'Dugald Saunders': 'N_NSW'
  });

  C.extraAch = C.extraAch || [];
  C.extraAch.push(...ACH);
})();

// ---- the platform in the campaign: stances for every platform policy, existing answers that take a side on them,
// and questions that put each promise under pressure (only dealt when your platform holds that promise)
(function () {
  const C = window.CAMPAIGN_DATA; if (!C) return;
  Object.assign(C.stanceNames, { buyers: 'help for first-home buyers', smallbiz: 'the small-business write-off', tafe: 'free TAFE', fuel: 'the fuel excise', integrity: 'donation caps', regions: 'the regional fund', defence: 'defence spending', nuclear: 'nuclear power' });
  // an answer can take more than one side: stances are kept as a space-separated list
  const add = (ref, s) => { const [id, i] = ref.split('#'), c = C.cards.find(x => x.id === id), o = c && c.opts[+i]; if (!o) return; const cur = (o.st || '').split(' ').filter(Boolean); if (!cur.some(x => x.slice(0, -1) === s.slice(0, -1))) { cur.push(s); o.st = cur.join(' '); } };
  const LINK = {
    'buyers+': 'CAMP_HOUS_02#1 CAMP_B2_43#0 CAMP_B4_18#0 CAMP_B4_50#1 CAMP_B3_03#1 CAMP_B3_03#2',
    'smallbiz+': 'CAMP_B2_20#0 LDR_JIM_CHALMERS#2 CAMP_B3_46#1',
    'tafe+': 'CAMP_B3_08#0 LDR_JASON_CLARE#0 LDR_MEHREEN_FARUQI#2 CAMP_M12_PRESS_CLUB#33 CAMP_B2_17#33 CAMP_B3_03#33', 'tafe-': 'CAMP_B3_08#1',
    'fuel+': 'CAMP_ECON_02#1 INTL_OIL#0 LDR_WARREN_TRUSS#0 CAMP_B3_02#2 CAMP_B4_78#1 CAMP_B4_20#1 CAMP_M01_LAUNCH#1', 'fuel-': 'INTL_OIL#1',
    'integrity+': 'IND_FUNDS#1 CAMP_B4_53#0 CAMP_B4_53#2 LDR_KRISTINA_KENEALLY#1', 'integrity-': 'CAMP_B2_31#2',
    'regions+': 'CAMP_B3_47#2 CAMP_B3_18#1',
    'defence+': 'CAMP_B2_29#0', 'defence-': 'CAMP_B2_29#2',
    'nuclear+': 'CAMP_B2_25#0 CAMP_LNP_01#0 CAMP_ENER_01#1 CAMP_B4_37#2', 'nuclear-': 'CAMP_B2_25#1' };
  Object.entries(LINK).forEach(([s, refs]) => refs.split(' ').forEach(r => add(r, s)));
  // promises under pressure: one answer keeps the promise, one breaks it, one dodges
  const P = (id, plat, tag, t, q, keep, brk, dodge) => C.cards.push({ id, plat, tag, t, q, opts: [
    { x: keep[0], e: keep[1], st: plat, h: keep[2] }, { x: brk[0], e: brk[1], st: plat.slice(0, -1) + (plat.slice(-1) === '+' ? '-' : '+'), h: brk[2] }, { x: dodge[0], e: dodge[1], h: dodge[2] }] });
  P('PLAT_BUYERS', 'buyers+', 'HOUSING', 'Deposit Scheme Blamed for Prices', 'Economists say first-home deposit guarantees are pushing up prices in the outer suburbs.',
    ['Stand by the deposit guarantee: young buyers need a foot in the door.', { r: { OUT: 0.8, IN: -0.4 } }, 'Deposit guarantee stays, {surname} insists'],
    ['Scrap the guarantee and put the money into building homes.', { r: { IN: 0.6, OUT: -0.3 } }, 'Deposit guarantee dumped'],
    ['Promise a review after the election.', { o: -0.15 }, '{surname} punts deposit scheme to a review']);
  P('PLAT_SMALLBIZ', 'smallbiz+', 'ECONOMY', 'Write-Off Used for Luxury Utes', 'A report says the instant asset write-off is being used to buy luxury utes.',
    ['Defend the write-off: tradies and small firms rely on it.', { r: { OUT: 0.6, RUR: 0.4, IN: -0.3 } }, 'Hands off the write-off'],
    ['Cap the write-off and close the ute loophole.', { r: { IN: 0.5 }, o: 0.1 }, 'Write-off capped after ute report'],
    ['Say the rules are a matter for the Tax Office.', { o: -0.1 }, '{surname} passes the buck to the ATO']);
  P('PLAT_REGIONS', 'regions+', 'COST_OF_LIVING', 'City Callers Want Their Share', 'Suburban talkback callers want to know why congestion money is going to country roads.',
    ['Back the regional fund: the bush builds the nation’s wealth.', { r: { RUR: 0.9, PROV: 0.4, IN: -0.5 } }, 'Regional fund stays, bush cheers'],
    ['Move part of the fund to busting city congestion.', { r: { OUT: 0.6, RUR: -0.6 } }, 'Regional money diverted to the cities'],
    ['Promise more for everyone without saying where it comes from.', { o: 0.05, ledger: 3 }, 'A promise for everyone, costings to come']);
  P('PLAT_DEFENCE', 'defence+', 'NATIONAL_SECURITY', 'Defence or the Household Budget', 'Treasury says 3% of GDP on defence means about $20 billion more a year.',
    ['Hold the line: security comes first in a dangerous region.', { r: { RUR: 0.4, PROV: 0.4, IN: -0.4 }, o: 0.1 }, '{surname} holds firm on defence'],
    ['Phase it in more slowly and put the difference into cost-of-living relief.', { r: { OUT: 0.6 } }, 'Defence boost slowed for household relief'],
    ['Say the defence review will set the timetable.', { o: -0.1 }, 'Defence timetable left to a review']);
  P('PLAT_NUCLEAR', 'nuclear+', 'ENERGY', 'Reactor Town Revolt', 'Locals near a proposed reactor site pack a public meeting against it.',
    ['Go to the meeting and make the case for nuclear in person.', { r: { RUR: 0.5, PROV: 0.3, IN: -0.6 } }, '{surname} fronts the reactor town'],
    ['Drop the site and say nuclear only goes where communities want it.', { r: { IN: 0.5, PROV: 0.2 } }, 'Reactor site dumped'],
    ['Send a junior minister.', { o: -0.1 }, '{surname} a no-show at reactor meeting']);
  P('PLAT_HOMES', 'supply+', 'HOUSING', 'Neighbours Against the Towers', 'Residents in a marginal seat are fighting a medium-density project your homes plan would fund.',
    ['Back the homes: the next generation needs somewhere to live.', { r: { IN: 0.6, OUT: 0.3 } }, '{surname} backs the new homes'],
    ['Side with the residents and promise to protect neighbourhood character.', { r: { OUT: 0.5, IN: -0.4 } }, 'Homes plan bends to the residents'],
    ['Say it is a matter for the local council.', { o: -0.1 }, '{surname} leaves it to council']);
  P('PLAT_MIGRATION', 'migration+', 'MIGRATION', 'Builders Warn of Worker Shortages', 'Builders and hospitals say a lower migration cap will leave them short of workers.',
    ['Hold the cap and train Australians instead.', { r: { OUT: 0.5, RUR: 0.4, IN: -0.6 } }, 'Migration cap holds'],
    ['Lift the cap for builders and nurses.', { r: { IN: 0.5, PROV: 0.2 } }, 'Migration cap loosened for key workers'],
    ['Promise an independent review of the numbers.', { o: -0.1 }, 'Migration numbers sent to a review']);
  P('PLAT_FUEL', 'fuel+', 'COST_OF_LIVING', 'Will the Excise Cut Reach the Bowser?', 'Economists say halving the fuel excise costs $6 billion and much of it never reaches drivers.',
    ['Keep the cut: drivers in the suburbs and the bush need it.', { r: { OUT: 0.6, RUR: 0.6, IN: -0.4 } }, 'Fuel cut stays'],
    ['Drop the cut and put the money into public transport.', { r: { IN: 0.6, OUT: -0.4 } }, 'Fuel excise cut scrapped'],
    ['Get the ACCC to watch petrol prices.', { o: 0 }, 'ACCC told to watch the bowser']);
  P('PLAT_TAFE', 'tafe+', 'COST_OF_LIVING', 'Free TAFE Places Left Empty', 'A report finds many fee-free TAFE places went unfilled last year.',
    ['Back free TAFE: fix the courses and keep the promise.', { r: { OUT: 0.5, PROV: 0.4 } }, 'Free TAFE stays'],
    ['Means-test the free places and target only shortage trades.', { o: 0.1, r: { IN: 0.2 } }, 'Free TAFE wound back'],
    ['Blame the states, which run TAFE.', { o: -0.1 }, '{surname} blames the states for TAFE']);
  P('PLAT_INTEGRITY', 'integrity+', 'CRISIS', 'Minor Parties Attack Donation Caps', 'Small parties say your donation caps will lock out newcomers and favour the big parties.',
    ['Keep the caps: big money is the problem.', { r: { IN: 0.6 } }, 'Donation caps stay'],
    ['Water the caps down to win crossbench support.', { o: 0.05, u: 2 }, 'Donation caps softened'],
    ['Send the detail to a parliamentary committee.', { o: -0.1 }, 'Donation caps sent to committee']);
})();

// ---- more Vault Legend moments: one more for each legend (two for the three with only one), dealt from week 3
(() => {
  const C = window.CAMPAIGN_DATA; if (!C || !C.cards) return;
  const V = (id, only, party, tag, t, q, a, b, c, minTurn) => C.cards.push({ id, party, only, minTurn: minTurn || 10, tag, t, q, opts: [a, b, c] });
  V('LEG_BROWN_FRANKLIN', 'bob_brown', 'GRN', 'ENERGY', 'A Dam on a Wild River', 'A state government wants to dam a wild river for pumped hydro. Your old campaigners are already packing their raincoats.',
    { x: 'Lead the blockade yourself, as you did on the Franklin.', rng: { k: 'm', min: 1, ok: { o: 0.5, r: { IN: 0.9 }, m: 2 }, no: { o: -0.2, r: { OUT: -0.4 }, m: -1 } }, h: 'Brown back on the river' },
    { x: 'Back renewables but demand the dam goes somewhere less precious.', e: { o: 0.3, r: { IN: 0.4, PROV: 0.2 } }, st: 'fossil-', h: 'Brown: build the storage, spare the river' },
    { x: 'Stay out of a state fight.', e: { u: -3, m: -1 }, h: 'Brown silent on the dam, and the base notices' });
  V('LEG_KEATING_BANANA', 'paul_keating', 'ALP', 'ECONOMY', 'A Bad Trade Number', 'The current account blows out and the markets wobble. Reporters want the old Keating line on the economy.',
    { x: 'Give them a vivid warning about where the economy is heading.', rng: { k: 'd', min: 2, ok: { o: 0.4, m: 2 }, no: { o: -0.6, m: -2 } }, h: 'Keating warns of an economic wake-up call' },
    { x: 'Lay out a reform plan in detail.', e: { o: 0.3, r: { IN: 0.4 }, pp: -6 }, h: 'Keating unveils a reform blueprint' },
    { x: 'Mock the Opposition’s costings instead.', e: { o: 0.1, m: 1, u: 1 }, h: 'Keating savages the other side’s numbers' });
  V('LEG_HOWARD_GST', 'john_howard', 'LNP', 'TAX', 'Tax Reform, Again', 'Business wants you to go to the election with a broader GST and income tax cuts, as you did in 1998.',
    { x: 'Take tax reform to the people, in full.', rng: { k: 'd', min: 2, ok: { o: 0.5, r: { OUT: 0.5 }, m: 2 }, no: { o: -0.7, r: { OUT: -0.6 }, m: -2 } }, st: 'tax-', h: 'Howard bets the election on tax reform' },
    { x: 'Promise tax cuts, rule out touching the GST.', e: { o: 0.3, r: { OUT: 0.3 } }, st: 'tax-', h: 'Howard rules out a GST change' },
    { x: 'Say it is a second-term issue.', e: { o: -0.05, u: 2 }, h: 'Howard parks tax reform' });
  V('LEG_WHITLAM_ITSTIME', 'gough_whitlam', 'ALP', 'GENERAL', 'Time for a Big Launch', 'Your team wants a launch in the grand style: a crowd, a choir and one simple slogan.',
    { x: 'Go big: a rally the country remembers.', rng: { k: 'm', min: 1, ok: { o: 0.6, m: 3 }, no: { o: 0.1, m: -1 } }, h: 'Whitlam lights up the campaign launch' },
    { x: 'Launch a thick policy book, chapter by chapter.', e: { o: 0.3, r: { IN: 0.5 }, pp: -5 }, h: 'Whitlam’s policy book lands' },
    { x: 'Keep it modest and costed.', e: { o: 0.15, u: 2 }, h: 'A restrained Whitlam launch' });
  V('LEG_MENZIES_FORGOTTEN', 'robert_menzies', 'LNP', 'COST_OF_LIVING', 'The Forgotten People', 'Your speechwriters want a radio address to the middle class: the savers, the small-business owners, the people nobody speaks for.',
    { x: 'Give the address on radio, word for word, in your own voice.', e: { o: 0.5, r: { OUT: 0.6, PROV: 0.3 }, m: 1 }, h: 'Menzies speaks to the forgotten middle' },
    { x: 'Turn it into a policy: a savings bonus for working families.', e: { o: 0.3, r: { OUT: 0.4 }, ledger: 4 }, h: 'Menzies unveils a savers’ bonus' },
    { x: 'Leave the speeches to your candidates.', e: { o: -0.1 }, h: 'Menzies goes quiet' });
  V('LEG_KATTER_HATS', 'bob_katter', 'KAP', 'COST_OF_LIVING', 'The Banks Are Closing Branches', 'Another bank shuts its last branch in a north Queensland town. Locals want you on the steps.',
    { x: 'Hold a fiery press conference on the bank’s steps.', rng: { k: 'm', min: 0, ok: { o: 0.4, r: { RUR: 1.0 }, m: 2 }, no: { o: 0.1, m: 0 } }, h: 'Katter takes on the banks' },
    { x: 'Promise a people’s bank in every country town.', e: { r: { RUR: 0.8, PROV: 0.3 }, ledger: 3 }, h: 'Katter: a people’s bank for the bush' },
    { x: 'Write a stern letter.', e: { o: -0.05 }, h: 'Katter writes to the bank' }, 6);
  V('LEG_KATTER_SUGAR', 'bob_katter', 'KAP', 'ECONOMY', 'Sugar Prices Crash', 'Cane growers say cheap imports are killing them. They want a floor price.',
    { x: 'Demand a floor price and tariffs.', e: { r: { RUR: 0.9 }, o: -0.1 }, h: 'Katter: a floor price for sugar' },
    { x: 'Push an ethanol mandate to soak up the crop.', e: { r: { RUR: 0.6, PROV: 0.3 }, o: 0.1 }, h: 'Katter backs an ethanol mandate' },
    { x: 'Say markets set prices.', e: { r: { RUR: -0.6 }, u: -3 }, h: 'Katter shrugs at the cane growers' });
  V('LEG_HAWKE_SUMMIT', 'bob_hawke', 'ALP', 'IR', 'Everyone Around One Table', 'Unions and business are at war over wages. Your old instinct says: call a summit.',
    { x: 'Call a national summit in Parliament House.', rng: { k: 'd', min: 1, ok: { o: 0.5, m: 2, u: 3 }, no: { o: -0.2, m: -1 } }, h: 'Hawke calls a national summit' },
    { x: 'Side with the unions on wages.', e: { r: { OUT: 0.4 }, o: 0.1, u: 2 }, h: 'Hawke backs a pay rise' },
    { x: 'Side with business on productivity.', e: { r: { IN: 0.3 }, o: 0.1, u: -3 }, h: 'Hawke backs business' });
  V('LEG_HAWKE_PUB', 'bob_hawke', 'ALP', 'GENERAL', 'A Pub Full of Fans', 'A Sydney pub crowd chants your name and someone hands you a beer.',
    { x: 'Sink it to a roar.', rng: { k: 'm', min: 0, ok: { o: 0.4, m: 3 }, no: { o: -0.2, m: -1 } }, h: 'Hawke brings the house down' },
    { x: 'Shout the bar and talk footy.', e: { o: 0.2, m: 1, pp: -3 }, h: 'Hawke shouts the bar' },
    { x: 'Politely decline: it is a work day.', e: { o: 0.05 }, h: 'Hawke keeps a clear head' }, 14);
  V('LEG_CURTIN_RADIO', 'john_curtin', 'ALP', 'NATIONAL_SECURITY', 'A Crisis in the Region', 'A regional crisis has the country on edge. The networks offer you a national broadcast.',
    { x: 'Speak to the nation calmly, without notes.', e: { o: 0.5, m: 2, u: 2 }, h: 'Curtin steadies the nation' },
    { x: 'Turn to Washington publicly for support.', rng: { k: 'd', min: 1, ok: { o: 0.4, r: { OUT: 0.3 } }, no: { o: -0.3 } }, h: 'Curtin looks to America' },
    { x: 'Leave it to the defence minister.', e: { o: -0.15, m: -1 }, h: 'Curtin stays off air' });
  V('LEG_CHIFLEY_LIGHT', 'ben_chifley', 'ALP', 'GENERAL', 'The Light on the Hill', 'The party conference wants a speech about what Labor is for.',
    { x: 'Give the speech about striving for the greater good.', e: { o: 0.4, u: 5, m: 1 }, h: 'Chifley lights the way' },
    { x: 'Keep it practical: jobs, homes and roads.', e: { o: 0.3, r: { OUT: 0.4 } }, h: 'Chifley sticks to the practical' },
    { x: 'Skip the conference to door-knock.', e: { r: { OUT: 0.3 }, u: -2 }, h: 'Chifley skips conference' });
  V('LEG_FRASER_REFUGEES', 'malcolm_fraser', 'LNP', 'MIGRATION', 'Boats on the Horizon', 'Refugees fleeing a regional war are heading south. Your party room wants a hard line.',
    { x: 'Take them in, as you did after Vietnam.', rng: { k: 'u', min: 60, ok: { o: 0.3, r: { IN: 0.8 } }, no: { o: -0.4, r: { OUT: -0.6 }, u: -4 } }, st: 'migration-', h: 'Fraser opens the door to refugees' },
    { x: 'Process them offshore.', e: { r: { OUT: 0.5, IN: -0.6 }, u: 2 }, st: 'migration+', h: 'Fraser takes the hard line' },
    { x: 'Call for a regional solution with neighbours.', e: { o: 0.15 }, h: 'Fraser seeks regional deal' });
  V('LEG_GORTON_NATIONALIST', 'john_gorton', 'LNP', 'ECONOMY', 'Foreign Takeovers', 'A foreign giant bids for an Australian icon. Your instincts are nationalist; your party is not.',
    { x: 'Block it in the national interest.', e: { o: 0.4, r: { OUT: 0.4, RUR: 0.3 }, u: -3 }, h: 'Gorton blocks the takeover' },
    { x: 'Wave it through: capital is welcome.', e: { r: { IN: 0.2 }, u: 2, o: -0.1 }, h: 'Gorton approves the bid' },
    { x: 'Attach tough conditions.', e: { o: 0.2 }, h: 'Gorton sets conditions' });
  V('LEG_HOLT_BEACH', 'harold_holt', 'LNP', 'GENERAL', 'A Photo Shoot at the Beach', 'Your press secretary wants a photo of you in your spearfishing gear at Portsea.',
    { x: 'Do it: show you are fit and relaxed.', rng: { k: 'm', min: 0, ok: { o: 0.3, m: 2 }, no: { o: -0.2, m: -1 } }, h: 'Holt hits the beach' },
    { x: 'Do a suit-and-tie interview instead.', e: { o: 0.1, u: 1 }, h: 'Holt keeps it formal' },
    { x: 'Skip the beach: the jokes write themselves.', e: { u: 1 }, h: 'Holt stays on dry land' });
  V('LEG_MCEWEN_TARIFF', 'john_mcewen', 'LNP', 'ECONOMY', 'Protect the Factories', 'Manufacturers want tariffs back on imported steel and cars. The Liberals hate the idea.',
    { x: 'Back the tariffs: Black Jack protects jobs.', e: { r: { OUT: 0.6, PROV: 0.5 }, u: -4 }, h: 'McEwen backs tariffs' },
    { x: 'Offer subsidies instead of tariffs.', e: { r: { PROV: 0.4 }, ledger: 3 }, h: 'McEwen offers factory subsidies' },
    { x: 'Follow the Liberal line on free trade.', e: { r: { RUR: -0.3 }, u: 3 }, h: 'McEwen backs free trade' });
  V('LEG_ANTHONY_RURAL', 'doug_anthony', 'LNP', 'COST_OF_LIVING', 'Drought Declared', 'Half the state is declared in drought. Farmers want help now.',
    { x: 'Announce drought payments today.', e: { r: { RUR: 1.0 }, ledger: 4 }, h: 'Anthony announces drought aid' },
    { x: 'Fund water infrastructure for the long term.', e: { r: { RUR: 0.6, PROV: 0.3 }, pp: -6 }, h: 'Anthony backs new dams and pipes' },
    { x: 'Say states handle drought relief.', e: { r: { RUR: -0.8 } }, h: 'Anthony passes drought to the states' });
  V('LEG_FISCHER_TRAINS', 'tim_fischer', 'LNP', 'ECONOMY', 'The Inland Railway', 'Your love of trains is famous. Engineers say Inland Rail is billions over budget.',
    { x: 'Ride the line and back it to the hilt.', rng: { k: 'm', min: 0, ok: { o: 0.3, r: { RUR: 0.7 }, m: 2 }, no: { o: -0.3, r: { IN: -0.3 } } }, h: 'Fischer rides Inland Rail' },
    { x: 'Order a review and finish the useful stretches.', e: { o: 0.2, r: { RUR: 0.3 } }, h: 'Fischer orders a rail review' },
    { x: 'Shelve it.', e: { r: { RUR: -0.6 }, u: -3 }, h: 'Fischer shelves Inland Rail' });
  V('LEG_JOH_ROADS', 'joh_bjelke_petersen', 'LNP', 'COST_OF_LIVING', 'Roads for the North', 'Queensland wants a highway duplicated. Your answer to every question is usually a road.',
    { x: 'Promise the highway, all of it.', e: { s: { QLD: 0.9 }, ledger: 6 }, h: 'Joh promises the highway' },
    { x: 'Tell reporters not to worry about the cost.', rng: { k: 'm', min: 1, ok: { s: { QLD: 0.6 }, m: 2 }, no: { o: -0.4, m: -2 } }, h: 'Joh waves off the cost' },
    { x: 'Fund the worst sections only.', e: { s: { QLD: 0.3 }, o: 0.1 }, h: 'Joh funds the black spots' });
  V('LEG_CHIPP_BASTARDS', 'don_chipp', 'DEM', 'GENERAL', 'Keep Them Honest', 'A big-party scandal breaks. Your old slogan about keeping the major parties honest is trending again.',
    { x: 'Revive the slogan in a national ad.', rng: { k: 'm', min: 0, ok: { o: 0.6, m: 3 }, no: { o: 0.1 } }, h: 'Chipp revives his famous slogan' },
    { x: 'Release a full integrity package.', e: { o: 0.4, r: { IN: 0.4 } }, st: 'integrity+', h: 'Democrats release integrity plan' },
    { x: 'Stay above the fray.', e: { o: -0.05 }, h: 'Chipp keeps his powder dry' }, 6);
  V('LEG_CHIPP_SENATE', 'don_chipp', 'DEM', 'GENERAL', 'Balance of Power', 'Polls say you could hold the Senate balance of power. Voters want to know what you would block.',
    { x: 'Promise to block any bill that breaks an election promise.', e: { o: 0.4, m: 1 }, h: 'Chipp: no broken promises get through' },
    { x: 'Promise to pass every budget, with amendments.', e: { o: 0.2, r: { IN: 0.3 } }, h: 'Chipp promises a constructive Senate' },
    { x: 'Refuse to say.', e: { o: -0.15 }, h: 'Chipp coy on Senate plans' });
  V('LEG_NSD_YOUNG', 'natasha_stott_despoja', 'DEM', 'HOUSING', 'The Youth Vote', 'A youth-turnout drive is building. Students want a leader who will turn up to their campus.',
    { x: 'Tour every big campus in a week.', rng: { k: 'm', min: 0, ok: { o: 0.5, r: { IN: 0.8 }, m: 2 }, no: { o: 0.1 } }, h: 'Stott Despoja’s campus tour' },
    { x: 'Promise to cap student debt indexation.', e: { o: 0.3, r: { IN: 0.5 } }, st: 'spending+', h: 'Democrats target student debt' },
    { x: 'Focus on older swing voters instead.', e: { r: { OUT: 0.3 } }, h: 'Stott Despoja courts the suburbs' }, 6);
  V('LEG_NSD_GENE', 'natasha_stott_despoja', 'DEM', 'HEALTH', 'A Privacy Scandal', 'A health app leaks millions of medical records. You campaigned on genetic privacy years ago.',
    { x: 'Push your privacy bill again, today.', e: { o: 0.4, r: { IN: 0.4 } }, h: 'Stott Despoja revives privacy bill' },
    { x: 'Call for a royal commission.', e: { o: 0.25, m: 1 }, h: 'Democrats demand a royal commission' },
    { x: 'Leave it to the regulator.', e: { o: -0.1 }, h: 'Stott Despoja defers to regulator' });
})();

// news headlines for answers that did not have one ({surname} is the leader's surname); written 30 November 2026
(() => {
  const C = window.CAMPAIGN_DATA, H = {
    CAMP_B2_01: ["$3 billion for south-east Queensland roads and rail", "{surname} moves Olympic money to country highways", "{surname} offers flood-insurance relief for the north"],
    CAMP_B2_02: ["{surname} fast-tracks Bowen Basin coal and gas", "$2 billion critical minerals fund for Townsville and Gladstone", "{surname} rules out new thermal coal"],
    CAMP_B2_03: ["{surname} locks in WA’s GST deal", "{surname} backs tougher federal green approvals", "Pilbara gets its own infrastructure fund"],
    CAMP_B2_04: ["{surname} would scrap the live sheep ban on day one", "Live sheep ban stays, with money for local processing", "Live sheep ban delayed four years"],
    CAMP_B2_05: ["$60-a-week toll cap for Western Sydney", "{surname} backs round-the-clock freight at the new airport", "{surname} promises a night curfew at Badgerys Creek"],
    CAMP_B2_06: ["{surname} scraps offshore wind for Hunter gas and coal", "Wind turbines pushed further out to sea", "{surname} pushes ahead with offshore wind"],
    CAMP_B2_07: ["{surname} pulls funding from the Suburban Rail Loop", "{surname} backs the Rail Loop and airport rail", "Rail Loop sent to an independent review"],
    CAMP_B2_08: ["{surname} halts water buybacks, backs Bass Strait gas", "Irrigation upgrades and Latrobe Valley batteries funded", "Voluntary water buybacks continue"],
    CAMP_B2_09: ["{surname} guarantees Whyalla steel and shipyard jobs", "{surname} opens submarine builds to overseas yards", "Whyalla rescue paired with SA grid upgrades"],
    CAMP_B2_10: ["15 urgent-care clinics promised for Adelaide", "Power-bill rebates for South Australians", "{surname} demands an audit of SA hospitals"],
    CAMP_B2_11: ["{surname} backs salmon jobs, caps stadium money", "{surname} backs the Hobart stadium", "Federal inquiry into Bass Strait ferries"],
    CAMP_B2_12: ["“Tasmanians First” power-price cap promised", "{surname} scraps Marinus Link", "Marinus Link goes ahead as planned"],
    CAMP_B2_13: ["{surname} protects Canberra jobs, cuts consultants", "Agencies to move out of Canberra", "Public service trimmed by attrition"],
    CAMP_B2_14: ["{surname} backs Darwin port, gas and remote housing", "Middle Arm money moved to remote microgrids", "{surname} brings back the cashless welfare card"],
    CAMP_B2_15: ["{surname} launches on the household-budget test", "{surname} takes on the banks and supermarkets", "{surname} launches on manufacturing and small business"],
    CAMP_B2_16: ["{surname} sets a binding spending rule", "Windfall tax on gas and tech giants", "{surname} targets aid and climate funds for cuts"],
    CAMP_B2_17: ["{surname} lays out a detailed housing plan", "Two-year migration pause headlines housing pitch", "{surname} backs a public builder for 100,000 homes"],
    CAMP_B2_18: ["{surname} pitches solar and batteries to undecideds", "{surname} promises to keep coal and gas running", "Power-bill rebates win the room"],
    CAMP_B2_19: ["Final day: the mortgage belt", "{surname} makes an emotional closing pitch", "Final day: big rallies in the heartland"],
    CAMP_B2_20: ["Instant asset write-off made permanent", "Power-bill grants for cafes and tradies", "Big business told to pay small suppliers faster"],
    CAMP_B2_21: ["Low- and middle-income tax offset returns", "{surname} promises to index tax brackets", "Across-the-board tax cut promised"],
    CAMP_B2_22: ["Three days of childcare guaranteed", "Income splitting for single-income families", "Grants for home-based and country childcare"],
    CAMP_B2_23: ["International students capped to new housing", "Regional unis spared from student caps", "{surname} scraps student caps"],
    CAMP_B2_24: ["{surname} backs apartments near stations", "Councils get their heritage vetoes back", "Housing grants tied to townhouses"],
    CAMP_B2_25: ["{surname} names coal sites for reactors", "{surname} calls nuclear a $600 billion distraction", "{surname} lifts the nuclear ban, lets the market decide"],
    CAMP_B2_26: ["{surname} waters down the “ute tax”", "{surname} defends vehicle standards", "Rebates for hybrid utes"],
    CAMP_B2_27: ["{surname} caps NDIS growth at 8%", "Royal commission into NDIS waste", "{surname} expands disability supports"],
    CAMP_B2_28: ["Bonuses to keep nurses in country aged care", "24/7 nurse rule stays", "Staffing rules eased for small rural homes"],
    CAMP_B2_29: ["Defence to 2.5% of GDP", "{surname} sticks to the AUKUS timeline", "{surname} puts diplomacy and coastal defence first"],
    CAMP_B2_30: ["{surname} blocks foreign farm takeovers", "Tougher screening for state-owned buyers", "{surname} keeps the door open to green investment"],
    CAMP_B2_31: ["Total gambling-ad ban and truth-in-advertising laws", "Gambling ads out of children’s viewing hours", "{surname} opposes donation caps"],
    CAMP_B2_32: ["Spending cuts to calm the bond market", "{surname} defends the relief package", "{surname} tells ratings agencies to butt out"],
    CAMP_B2_33: ["Visa carve-outs for doctors and farm workers", "{surname} wears business attacks as a badge", "{surname} softens tone, calls business roundtable"],
    CAMP_B2_34: ["Cash rules and big fines after outage", "Cyber shield with banks and telcos", "{surname} blames foreign hackers"],
    CAMP_B2_35: ["Federal biosecurity surge against fire ants", "{surname} demands a federal takeover on fire ants", "Dollar-for-dollar fire ant grants"],
    CAMP_B2_36: ["{surname} rules out deals with the crossbench", "{surname} open to talks with the teals", "{surname} brands teals “inner-city elites”"],
    CAMP_B2_37: ["{surname} asks voters to break the Senate deadlock", "{surname} threatens a double dissolution", "Senate preference deals to build a majority"],
    CAMP_B2_38: ["{surname} pushes for more aid to Gaza", "{surname} puts community safety first", "Cabinet issues a united statement"],
    CAMP_B2_39: ["Penalty rates to be written into law", "Four-day week trials for public servants", "{surname} rules out a four-day week mandate"],
    CAMP_B2_40: ["Former premiers join an advisory panel", "{surname} brushes off the old premiers", "{surname} pivots to bold tax and climate reform"],
    CAMP_B2_41: ["City Liberals free to run their own message", "{surname} enforces one national message", "Women frontbenchers lead on childcare"],
    CAMP_B2_42: ["Coalition backs a big-tech levy for the bush", "$1 billion for satellite black spot grants", "{surname} rules out new digital taxes"],
    CAMP_B2_43: ["{surname} doubles down on super for housing", "Super withdrawals limited to new homes", "{surname} pivots to tax-deductible mortgages"],
    CAMP_B2_44: ["{surname} backs Joyce’s professional campaign teams", "Branches keep the say on preselections", "Hanson and Joyce share candidate vetting"],
    CAMP_B2_45: ["One Nation signs a micro-party preference pact", "{surname} calls micro-parties “spoilers”", "{surname} ignores the micro-parties"],
    CAMP_B3_01: ["{surname} launches on manufacturing and the regions", "{surname} launches on spending restraint", "{surname} launches against “Canberra elites”"],
    CAMP_B3_02: ["Costings released line by line", "Windfall profits tax on the table", "Tax cuts funded by bureaucracy cuts"],
    CAMP_B3_03: ["{surname} pitches a housing accord with the states", "Super for deposits, migration cut to 150,000", "Shared equity and a renters’ charter"],
    CAMP_B3_04: ["{surname} backs storage and green jobs", "{surname} pitches more coal and gas", "Bill rebates win the debate night"],
    CAMP_B3_05: ["Booth army sent to the marginals", "{surname} closes on a unifying note", "{surname} closes with a rallying cry"],
    CAMP_B3_06: ["Big fines for platforms, no compulsory digital ID", "{surname} backs age checks online", "{surname} would scrap age verification"],
    CAMP_B3_07: ["Workers to be consulted on AI layoffs", "Tax breaks for Australian AI start-ups", "No subsidies for firms automating jobs away"],
    CAMP_B3_08: ["More free TAFE and a cap on HECS indexation", "Free TAFE narrowed to apprenticeships", "{surname} abolishes HECS indexation"],
    CAMP_B3_09: ["Full Gonski funding tied to phonics", "{surname} backs school choice", "Housing allowances for country teachers"],
    CAMP_B3_10: ["Deeming rates frozen for two years", "Pensioners can earn $400 a fortnight", "Dental vouchers for seniors"],
    CAMP_B3_11: ["Justice grants tied to tougher bail laws", "{surname} backs “adult crime, adult time”", "{surname} invests in youth mental health"],
    CAMP_B3_12: ["5,000 emergency refuge homes", "Shelters plus monitoring of high-risk offenders", "Domestic violence grants to be audited"],
    CAMP_B3_13: ["Super on parental leave locked in", "$10,000 newborn bonus", "Small business spared parental-leave paperwork"],
    CAMP_B3_14: ["ABC and SBS funding guaranteed", "ABC overheads trimmed for regional news", "{surname} would cut the ABC and sell SBS"],
    CAMP_B3_15: ["AFP taskforce on illicit tobacco gangs", "{surname} would tax vapes and freeze tobacco excise", "Tobacco excise and vape rules stay"],
    CAMP_B3_16: ["Money for remote enterprises and rangers", "Welfare tied to school attendance", "10,000 remote apprenticeships with miners"],
    CAMP_B3_17: ["A paid gap year in disaster and defence service", "Pay rises to keep ADF personnel", "{surname} rejects national service"],
    CAMP_B3_18: ["Inland Rail to go all the way to Brisbane", "Inland Rail stops at Parkes", "Forensic audit of Inland Rail"],
    CAMP_B3_19: ["Tunnelling starts on Sydney–Newcastle fast rail", "{surname} shelves fast rail for highways", "Super funds to help upgrade regional rail"],
    CAMP_B3_20: ["Sydney Airport slots: use them or lose them", "Foreign airlines allowed on domestic routes", "Cash compensation for delayed flights"],
    CAMP_B3_21: ["Diesel rebate guaranteed in full", "Big miners’ diesel rebate capped", "{surname} phases down fuel tax credits"],
    CAMP_B3_22: ["Carbon injection banned under the Artesian Basin", "Scientists to check carbon capture first", "{surname} backs carbon capture"],
    CAMP_B3_23: ["{surname} backs regional forestry", "Logging bans stay, with $500 million for towns", "Carbon credits for farm forestry"],
    CAMP_B3_24: ["Big-four bank levy to save country banking", "A People’s Post Office Bank", "Tax breaks to keep country branches open"],
    CAMP_B3_25: ["Truck charges frozen for two years", "Safe pay rates for owner-drivers", "Truck charge rises go ahead"],
    CAMP_B3_26: ["Solar and wind banned on prime farmland", "Neighbour payments for solar farms", "{surname} speeds up renewable approvals"],
    CAMP_B3_27: ["HECS wiped for country doctors and nurses", "Overseas GPs fast-tracked for the bush", "More nurse practitioners and telehealth"],
    CAMP_B3_28: ["Steady trade with China, minerals kept with allies", "{surname} orders audit of Darwin and Newcastle ports", "{surname} pushes farm and wine exports to Asia"],
    CAMP_B3_29: ["More Pacific policing and work visas", "Pacific aid refocused on security", "Seasonal worker visas capped"],
    CAMP_B3_30: ["{surname} builds onshore fuel reserves", "{surname} pushes the switch to electric vehicles", "Fuel importers told to hold more stock"],
    CAMP_B3_31: ["Security vetting for university partnerships", "{surname} balances security and academic freedom", "Grants cut for unis that fail transparency audits"],
    CAMP_B3_32: ["$1 billion fund for space and drones", "{surname} prefers off-the-shelf allied kit", "50% local content on drones and missiles"],
    CAMP_B3_33: ["{surname} enforces the global minimum tax", "Digital services levy on tech giants", "{surname} keeps company tax competitive"],
    CAMP_B3_34: ["{surname} sticks with offshore deterrence", "{surname} would close offshore detention", "Humanitarian visas frozen to clear backlog"],
    CAMP_B3_35: ["More staff to clear veterans’ claims", "A Veterans’ Inspector-General", "Jobs priority for departing ADF members"],
    CAMP_B3_36: ["{surname} guarantees Medicare and pensions", "{surname} turns on rivals’ uncosted promises", "{surname} dismisses “hidden cuts” claim"],
    CAMP_B3_37: ["{surname} owns the leak and moves on", "{surname} blames rogue staffers", "{surname} attacks “palace intrigue” coverage"],
    CAMP_B3_38: ["{surname} freezes non-essential spending", "Emergency relief on power bills and rent", "{surname} blames price gouging for inflation"],
    CAMP_B3_39: ["Emergency regional flights underwritten", "No bailout for the collapsed airline", "Government takes a stake to keep planes flying"],
    CAMP_B3_40: ["{surname} laughs off the hot-mic gaffe", "“Taken out of context,” says {surname}", "{surname} goes to ground after gaffe"],
    CAMP_B3_41: ["Every promise to be offset, says {surname}", "“Families can’t wait,” says {surname}", "{surname} dismisses the economists"],
    CAMP_B3_42: ["Seat-by-seat preference deals in the outer suburbs", "{surname} warns of hung-parliament chaos", "{surname} adopts independents’ local projects"],
    CAMP_B3_43: ["Grants to be merit-assessed from now on", "Local packages fast-tracked through the states", "Local grants on hold until the budget"],
    CAMP_B3_44: ["Labor rules out wealth and coal taxes", "Family-trust loopholes closed for social housing", "Labor backs a windfall levy on gas and coal"],
    CAMP_B3_45: ["Visa caps tightened, power rebates extended", "Labor stays on Medicare and wages", "Ministers blitz the mortgage belt"],
    CAMP_B3_46: ["{surname} sides with families over lobbyists", "Tax write-offs to win back business", "Business and energy summit called"],
    CAMP_B3_47: ["Nationals free to run their own campaign", "One Coalition message, {surname} insists", "Coalition unveils a regional water guarantee"],
    CAMP_B3_48: ["Fuel and small-business relief from bureaucracy cuts", "{surname} puts debt reduction first", "Income-tax cuts from 1 July"],
    CAMP_B3_49: ["One Nation trades preferences for bush wins", "Hanson’s line holds: no deals", "One Nation preferences against every sitting MP"],
    CAMP_B3_50: ["One Nation backs citizen-initiated referendums", "One Nation sticks to bills and migration", "Joyce tours the bush on property rights"],
    CAMP_B4_01: ["Mortgage exit fees banned", "Temporary levy on bank super-profits", "Smaller banks helped to compete"],
    CAMP_B4_02: ["Insurance stamp duty scrapped", "Rebates for storm- and fire-proofing homes", "ACCC to watch insurance prices"],
    CAMP_B4_03: ["{surname} backs a real wage rise", "Wage rises linked to productivity", "A moderate wage rise with help for employers"],
    CAMP_B4_04: ["Minimum pay and insurance for gig workers", "{surname} would repeal gig-economy rules", "Portable injury cover for gig workers"],
    CAMP_B4_05: ["Incentives for states to lift payroll-tax thresholds", "Paperwork cut for small business", "A free bookkeeping portal for small firms"],
    CAMP_B4_06: ["Super stays at 12%", "Lower earners can take part of super as cash", "Super funds to invest in affordable housing"],
    CAMP_B4_07: ["Buy-now-pay-later lenders reined in", "{surname} leaves buy-now-pay-later to the regulator", "Payday lenders in the sights"],
    CAMP_B4_08: ["Trust accounts to protect home buyers", "Building code frozen for five years", "Loans to finish stranded homes"],
    CAMP_B4_09: ["Alcohol excise frozen for two years", "Draught beer tax cut for pubs", "Alcohol excise stays, says {surname}"],
    CAMP_B4_10: ["ACCC to police toll-road pricing", "Toll credits for shift workers", "Busways and rail instead of toll relief"],
    CAMP_B4_11: ["More childcare inspections and a fee cap", "Tax credits for grandparent care", "New childcare centres for underserved suburbs"],
    CAMP_B4_12: ["Medicine stockpiles to end shortages", "Pharmacists to treat common conditions", "Rare-disease medicines fast-tracked"],
    CAMP_B4_13: ["Health insurers told to pay back more", "Private health rebate back to 30%", "Insurance subsidies moved to public surgery"],
    CAMP_B4_14: ["Dental phased into Medicare", "More child dental and mobile clinics", "Dental care waits for a surplus"],
    CAMP_B4_15: ["Power-bill relief extended", "{surname} targets network charges", "Free insulation for renters"],
    CAMP_B4_16: ["No negative gearing for short-stay rentals", "Tax breaks to turn holiday lets into homes", "{surname} backs owners and new coastal land"],
    CAMP_B4_17: ["50,000 public homes promised", "Developer taxes cut for first homes", "Federal land turned into key-worker housing"],
    CAMP_B4_18: ["5% deposit guarantee for new homes", "Mortgage interest deductible on new builds", "Buyer grants scrapped for infrastructure"],
    CAMP_B4_19: ["Money for modular home factories", "Trade visas fast-tracked", "{surname} would ban foreign trade visas"],
    CAMP_B4_20: ["No EV road tax yet, says {surname}", "EV road charge and petrol excise cut", "More fast chargers in the regions"],
    CAMP_B4_21: ["500 electric buses and station car parks", "Road widening for the outer suburbs", "50-cent fares nationwide"],
    CAMP_B4_22: ["$3 billion to connect 100,000 new lots", "Councils told to approve or lose funding", "Infill favoured over new estates"],
    CAMP_B4_23: ["Foreign buyers banned from existing homes", "Land-banking levy on developers", "No new property taxes, says {surname}"],
    CAMP_B4_24: ["$500 million to cool the western suburbs", "Subsidised cooling for outer-suburban homes", "{surname} rejects tree mandates"],
    CAMP_B4_25: ["Federal money for regional airport security", "Council grants tied to rate caps", "Security rules eased at small airports"],
    CAMP_B4_26: ["Downsizers spared the pension asset test", "Bigger super downsizer caps", "Pension asset test stays"],
    CAMP_B4_27: ["40 more urgent-care clinics", "After-hours GP incentives tripled", "Hospital money tied to wait-time targets"],
    CAMP_B4_28: ["$3,500 battery rebate", "Neighbourhood batteries for renters", "{surname} would end solar and battery subsidies"],
    CAMP_B4_29: ["{surname} bans the “sun tax”", "Existing solar homes exempted", "{surname} backs solar export charges"],
    CAMP_B4_30: ["Green-manufacturing tax credits for industrial towns", "{surname} scraps green-hydrogen subsidies", "Industry grants for minerals and defence only"],
    CAMP_B4_31: ["Carbon tariff on imported steel and cement", "Safeguard penalties suspended", "Tougher industrial emissions caps"],
    CAMP_B4_32: ["Federal EPA, without a climate trigger", "Nature laws with a climate trigger", "{surname} would scrap the federal EPA"],
    CAMP_B4_33: ["Grants for farmers to protect the reef", "Runoff caps and bigger marine parks", "Reef runoff audits scrapped"],
    CAMP_B4_34: ["Wildlife bridges, and the estates go ahead", "Clearing banned in koala habitat", "Housing first, says {surname}"],
    CAMP_B4_35: ["Fishing access guaranteed", "{surname} backs no-take sanctuary zones", "Fishers get a veto on lockouts"],
    CAMP_B4_36: ["Tax credit to keep critical-minerals mines open", "Allied stockpile deals for lithium and nickel", "No mining bailouts, says {surname}"],
    CAMP_B4_37: ["Power-line hosts paid, nearby towns’ bills halved", "Power lines to go underground near towns", "{surname} pauses new transmission lines"],
    CAMP_B4_38: ["Supermarkets made to fund recycling", "Regional recycling plants funded", "No packaging mandates, says {surname}"],
    CAMP_B4_39: ["Snowy 2.0 to be finished under tight oversight", "Snowy 2.0 audit, with batteries and gas next", "{surname} attacks Snowy 2.0 blowouts"],
    CAMP_B4_40: ["No methane tax on livestock", "Feed supplements to cut cattle methane", "Big feedlots brought under emissions caps"],
    CAMP_B4_41: ["$800 million for the Central Coast", "M1 widening and GP incentives for the Coast", "Federal fund against coastal erosion"],
    CAMP_B4_42: ["No water buybacks, more for country hospitals", "A clean-energy and ag-tech zone for regional NSW", "{surname} sticks to the national message in the bush"],
    CAMP_B4_43: ["Geelong rail duplication funded", "Clean manufacturing for Geelong", "Princes Highway upgrades funded"],
    CAMP_B4_44: ["New trains and cancer centres for Ballarat and Bendigo", "Payroll-tax help for regional Victoria", "{surname} demands a state infrastructure audit"],
    CAMP_B4_45: ["80:20 Bruce Highway funding restored", "Bruce Highway to be flood-proofed", "Highway funding stays at 50:50"],
    CAMP_B4_46: ["Flights, roads and cyclone cover for the far north", "Reef and green-tourism grants", "Tax relief for Far North Queensland"],
    CAMP_B4_47: ["Joondalup and Midland hospitals expanded", "Temporary migration cut to ease Perth rents", "Modular homes and trade training for Perth"],
    CAMP_B4_48: ["Lithium refining and batteries for the South-West", "Collie keeps its coal and gas backup", "Bigger forest and marine reserves in the South-West"],
    CAMP_B4_49: ["Defence tech college for northern Adelaide", "Bill relief and bulk-billing for northern Adelaide", "Torrens-to-Darlington fully funded"],
    CAMP_B4_50: ["Derwent ferries and housing for Hobart", "Deposit help and tax relief for Tasmanians", "Antarctic works frozen for hospitals"],
    CAMP_B4_51: ["Cross-border health money for Canberra and Queanbeyan", "Canberra Airport curfew promised", "ACT health spending to be audited"],
    CAMP_B4_52: ["Tindal contracts for local NT firms", "Solar microgrids to replace diesel in the bush", "Federal money focused on defence airfields"],
    CAMP_B4_53: ["More public hearings for the corruption commission", "Corruption hearings stay mostly private", "Corruption commission to audit grants and lobbying"],
    CAMP_B4_54: ["FOI fees scrapped, ministers’ diaries published", "Faster routine FOI requests", "FOI rules stay as they are"],
    CAMP_B4_55: ["Strict monitoring for released detainees", "{surname} would override the High Court", "Courts to decide case by case"],
    CAMP_B4_56: ["Tough penalties for hate symbols and doxxing", "Uni funding tied to anti-harassment codes", "{surname} defends free speech on campus"],
    CAMP_B4_57: ["Faith schools protected, students too", "School exemptions removed", "Religious Discrimination Act promised"],
    CAMP_B4_58: ["Banks and platforms to repay scam victims", "SMS sender register and big fines for platforms", "{surname} relies on scam awareness"],
    CAMP_B4_59: ["$1.5 billion to make medicines here", "Hospitals to buy Australian-made supplies", "Cheapest global suppliers stay"],
    CAMP_B4_60: ["Indo-Pacific trade and security pact", "New trade deals for beef, grain and wine", "{surname} puts border sovereignty first"],
    CAMP_B4_61: ["Women’s change rooms and junior sport vouchers", "Sport grants to be merit-assessed", "Olympic legacy money for regional hubs"],
    CAMP_B4_62: ["Streamers must screen Australian drama", "Bigger tax breaks for film studios", "No streaming quotas, says {surname}"],
    CAMP_B4_63: ["Promises trimmed after revenue hole", "Every relief promise stays, says {surname}", "Hiring delays to cover the revenue hole"],
    CAMP_B4_64: ["Right to sue over privacy breaches", "Free ID replacements after the breach", "No new data laws, says {surname}"],
    CAMP_B4_65: ["{surname} shouts pies at the roadhouse", "{surname} flies off, press pack stranded", "{surname} turns the breakdown into a roads pitch"],
    CAMP_B4_66: ["{surname} thanks the old titan and moves on", "{surname} fires back at party elder", "{surname} adopts the elder’s big idea"],
    CAMP_B4_67: ["Volunteers flood pre-poll as relief is brought forward", "Every pre-poll booth staffed", "{surname} keeps powder dry for polling day"],
    CAMP_B4_68: ["No concessions to the Greens", "{surname} signs an accord with the Greens", "{surname} chases a clear majority"],
    CAMP_B4_69: ["{surname} signs up to Katter’s wish list", "{surname} refuses Katter’s demands", "Roads and dams for the north, no pact"],
    CAMP_B4_70: ["Signs pulled and apology made", "{surname} defends the signs", "Posters quietly replaced"],
    CAMP_B4_71: ["$2.5 billion for hospital beds", "Hospital funding caps stay", "Hospital money tied to wait times"],
    CAMP_B4_72: ["Labor backs gas beyond 2050", "Labor would phase down gas", "Gas for industry and the grid only"],
    CAMP_B4_73: ["Incentives for states to cap rents", "Labor rejects rent freezes", "National ban on no-grounds evictions"],
    CAMP_B4_74: ["Non-government school funding locked in", "Money moved from rich private schools", "Shared STEM hubs for every school"],
    CAMP_B4_75: ["{surname} stays on the cost of living", "Coalition goes “anti-woke”", "Public service audited, regional ABC protected"],
    CAMP_B4_76: ["Coalition matches Labor on parental leave", "Tax-deductible childcare", "{surname} sticks to tax cuts"],
    CAMP_B4_77: ["Farmers get a veto on power lines", "Landowner compensation tripled", "Power lines to go underground in farm valleys"],
    CAMP_B4_78: ["Dams and fuel relief from scrapping Net Zero", "One Nation leads with a 20% flat tax", "Joyce leads a water blitz"],
    CAMP_B4_79: ["One Nation audits every candidate", "One Nation candidates speak freely", "Only the leaders speak for One Nation"],
    CAMP_B4_80: ["Joyce targets Nationals seats", "One Nation goes after Labor’s heartland", "Joyce in the bush, Hanson in the suburbs"]
  };
  C.cards.forEach(c => { const hs = H[c.id]; if (!hs) return; c.opts.forEach((o, i) => { if (!o.h && !o.only && hs[i]) o.h = hs[i]; }); });
})();
