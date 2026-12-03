// Vault Legends & Katter's Australian Party (KAP): five rare craft-only leaders (No. 001–005),
// bespoke event decks, KAP Political Power decisions, sandbox traits, archival card art, and Honours.
// All game content: options describe what the player chooses to do; nothing is presented as a quote from a real person.
(() => {
  const C = window.CAMPAIGN_DATA;
  if (!C) return;

  const E = (x, h, e, st) => ({ x, h, e, ...(st ? { st } : {}) });
  const G = (x, h, k, min, ok, no, st) => ({ x, h, rng: { k, min, ok, no }, ...(st ? { st } : {}) });
  const S = (r, p) => (r && r.seats[p]) || 0;
  const won = (st, r) => !!r && r.gov === st.party;
  const maj = (st, r) => S(r, st.party) >= 76;
  const ST = (r, s, p) => (r && r.st[s] && r.st[s][p]) || 0;

  // ---- Katter's Australian Party (KAP) as a full playable party banner
  const kapG = window.APP && window.APP.P ? window.APP.P.findIndex(p => p.ab === 'KAP') : 9;
  C.PARTIES.KAP = {
    n: "Katter's Australian Party",
    short: 'KAP',
    ldr: "Katter's Australian",
    setLdr: true,
    g: [kapG >= 0 ? kapG : 9],
    c: 'kap'
  };
  C.tiers.KAP = [
    ['Majority government', r => S(r, 'KAP') >= 76],
    ['Kingmaker surge', r => S(r, 'KAP') >= 25 || (r.hung && S(r, 'KAP') >= 12)],
    ['Regional force', r => S(r, 'KAP') >= 5],
    ['Still just Kennedy', () => true]
  ];
  C.TIERNOTE = C.TIERNOTE || {};
  C.TIERNOTE.KAP = 'Starting from 1 seat (Kennedy) · Majority goal (76+)';

  C.blocs = C.blocs || {};
  if (!C.blocs.KAP) {
    C.blocs.KAP = {
      n: "Katter's Australian Party",
      lean: { ALP: 0.45, LNP: 0.45, ONP: 0.5 },
      ask: 'Dams, ethanol mandates, supermarket divestiture and north Queensland rail.'
    };
  }
  C.rival = C.rival || {};
  C.rival.KAP = [
    'Bob Katter holds a fiery press conference in Charters Towers.',
    'Katter’s Australian Party rolls out another convoy of regional candidates.'
  ];

  // ---- Australian Democrats (DEM): secret playable party unlocked by winning a KAP majority
  const audG = window.APP && window.APP.P ? window.APP.P.findIndex(p => p.ab === 'AUD') : 22;
  C.PARTIES.DEM = {
    n: 'Australian Democrats',
    short: 'Democrats',
    ldr: 'Australian Democrats',
    setLdr: true,
    g: [audG >= 0 ? audG : 22],
    c: 'dem',
    hiddenUntil: 'DEM'
  };
  C.tiers.DEM = [
    ['Majority government', r => S(r, 'DEM') >= 76],
    ['Balance of power', r => S(r, 'DEM') >= 25 || (r.hung && S(r, 'DEM') >= 8)],
    ['Parliamentary revival', r => S(r, 'DEM') >= 5],
    ['Still outside the House', () => true]
  ];
  C.TIERNOTE.DEM = 'Starting from 0 seats · Majority goal (76+)';
  C.blocs.DEM = {
    n: 'Australian Democrats',
    lean: { ALP: 0.55, LNP: 0.45, ONP: 0.1 },
    ask: 'Integrity laws, truth in political advertising, climate action and Senate accountability.'
  };
  C.rival.DEM = [
    'The Australian Democrats rally suburban moderates with a call to keep the major parties honest.',
    'Democrats volunteers pack town halls across Adelaide, Melbourne and Sydney.'
  ];

  // ---- Sandbox traits for all Vault Legends (used in Campaign Mode & Comparator)
  const T = window.TRAITS;
  if (T && T.L && T.A) {
    Object.assign(T.L, {
      vault_orator: ['Parliamentary Orator', 2, 'Commands the dispatch box and owns the evening news grab.', 0.7, [['prof', 0.5], ['deg', 0.4]]],
      vault_reformer: ['Economic Architect', 2, 'Floated the dollar, built super, and still dominates the economic argument.', 0.5, [['hiinc', 0.4], ['mort', 0.5]]],
      vault_arrogant: ['Acid Tongue', -1, 'Brilliantly quotable, occasionally alienates undecided suburban voters.', -0.3, [['farm', -0.5], ['old', -0.3]]],
      vault_battlers: ['Howard’s Battlers', 2, 'Speaks directly to outer-suburban mortgage belts and retirees.', 0.7, [['mort', 1.1], ['old', 0.7], ['fam', 0.5]]],
      vault_discipline: ['Iron Cabinet Discipline', 2, 'Eleven years in The Lodge taught him how to hold a coalition together.', 0.5, [['chr', 0.5]]],
      vault_workchoices: ['Ghost of WorkChoices', -2, 'Unions and younger voters still remember the workplace laws.', -0.5, [['young', -0.8], ['deg', -0.6], ['lab', -0.4]]],
      vault_crash_through: ['Crash Through or Crash', 2, 'Sweeping vision that rallies Medicare defenders, renters and students.', 0.8, [['care', 0.9], ['young', 0.7], ['rent', 0.6]]],
      vault_medibank: ['Father of Medicare', 2, 'Universal healthcare and free education are written into his name.', 0.5, [['care', 0.8], ['lowinc', 0.6]]],
      vault_supply: ['Loans Affair Shadows', -2, 'Opponents hammer economic management, inflation and budget discipline.', -0.7, [['hiinc', -0.7], ['mort', -0.6], ['mstress', -0.6]]],
      vault_forgotten: ['The Forgotten People', 2, 'Rallies middle-Australia homeowners and small business.', 1.0, [['old', 0.7], ['hiinc', 0.6], ['mort', 0.6]]],
      vault_founder_lib: ['Founder of the Liberals', 2, 'Unites every Liberal wing from leafy inner seats to the suburbs.', 0.5, [['deg', 0.5], ['prof', 0.5]]],
      vault_timewarp: ['Man of Another Era', -2, 'Under-40s struggle to connect with 1950s rhetoric.', -0.6, [['young', -0.9], ['rent', -0.6], ['norel', -0.4]]],
      vault_pig_iron: ['Pig Iron Bob', -1, 'Unions and port seats still throw the 1938 Dalfram dispute at him.', -0.3, [['lab', -0.9], ['tradie', -0.7], ['mine', -0.4]]],
      vault_kennedy: ['King of Kennedy', 2, 'Unmatched folk-hero authority across regional Queensland and farming seats.', 0.8, [['st:QLD', 3.4], ['farm', 1.8], ['mine', 1.4]]],
      vault_nationalist: ['Economic Nationalist', 2, 'Tariffs, dams and busting supermarket duopolies resonate in working-class towns.', 0.6, [['lab', 1.1], ['tradie', 1.0], ['lowinc', 0.7]]],
      vault_maverick: ['Wildcard Maverick', -2, 'Every press conference can veer off-script; inner-city voters recoil.', -0.8, [['apt', -1.2], ['deg', -1.0], ['hiinc', -0.7]]],
      vault_hawke_charm: ['Silver Bodgie', 2, 'Unrivalled common touch across pubs, sports grounds and outer suburbs.', 0.9, [['lab', 0.7], ['mort', 0.6], ['fam', 0.5]]],
      vault_accord: ['Consensus Builder', 2, 'Brings unions, business and swinging voters into the same room.', 0.5, [['prof', 0.4], ['tradie', 0.5]]],
      vault_hawke_tears: ['Kirribilli Shadows', -1, 'Factional rivals and old leadership promises still draw sharp questions.', -0.3, [['deg', -0.3]]],
      vault_wartime: ['Wartime Authority', 2, 'Commands instant trust when voters want steady national leadership.', 0.8, [['old', 0.7], ['lab', 0.6]]],
      vault_austere: ['Austere Moralist', -1, 'Spare, serious campaigning leaves little room for modern retail theatrics.', -0.3, [['young', -0.5]]],
      vault_light_hill: ['Light on the Hill', 2, 'Deep working-class moral authority that still stirs the Labor base.', 0.7, [['lab', 1.0], ['lowinc', 0.7], ['care', 0.5]]],
      vault_bank_nat: ['Bank Nationalisation Ghost', -2, 'Business lobbies and mortgage belts bristle at big-state intervention.', -0.6, [['hiinc', -0.8], ['mort', -0.6]]],
      vault_fraser_gravitas: ['Life Wasn’t Meant to Be Easy', 2, 'Towering institutional stature on foreign affairs and social cohesion.', 0.6, [['old', 0.6], ['farm', 0.8], ['ovs', 0.5]]],
      vault_dismissal_scar: ['1975 Shadows', -2, 'Labor and progressive voters mobilise instantly against the Dismissal.', -0.6, [['young', -0.6], ['lab', -0.8]]],
      vault_larrikin: ['Larrikin Nationalist', 2, 'Plain-spoken economic nationalism with surprising appeal in the suburbs.', 0.6, [['mort', 0.7], ['lab', 0.5]]],
      vault_centralist: ['Canberra Centralist', 1, 'Backs big federal projects even when state premiers complain.', 0.2, [['prof', 0.4]]],
      vault_party_revolt: ['Party-Room Mutiny', -2, 'Conservative colleagues never trusted his informal style or Cabinet discipline.', -0.7, [['chr', -0.5], ['hiinc', -0.4]]],
      vault_holt_modern: ['Modernising Liberal', 2, 'Optimistic trade and Asian-engagement pitch that plays well in metro seats.', 0.6, [['deg', 0.6], ['hiinc', 0.6], ['ovs', 0.5]]],
      vault_all_the_way: ['Foreign-Policy Hawk', -1, 'Critics accuse him of following Washington too closely on defence.', -0.3, [['young', -0.6], ['deg', -0.4]]],
      vault_black_jack: ['Black Jack', 2, 'Fierce protectionist who bends Canberra to the interests of regional producers.', 0.7, [['farm', 1.5], ['mine', 0.7], ['st:VIC', 1.4]]],
      vault_tariff_wall: ['Tariff Fortress', -2, 'City consumers and economists warn his protectionism pushes up prices.', -0.6, [['apt', -0.9], ['deg', -0.8]]],
      vault_country_dynasty: ['Country Party Dynasty', 2, 'Decades of Coalition craft and unmatched loyalty across rural NSW.', 0.6, [['farm', 1.3], ['st:NSW', 1.2]]],
      vault_two_minute: ['Two-Minute Tim', 2, 'Beloved regional campaigner who disarms critics with warmth and detail.', 0.6, [['farm', 1.2], ['old', 0.6]]],
      vault_gun_laws: ['Gun-Law Backlash', -1, 'Hardline rural voters still remember the 1996 firearm buyback.', -0.3, [['mine', -0.5], ['lab', -0.4]]],
      vault_joh_machine: ['Joh for Canberra', 2, 'Generates ferocious populist energy across Queensland and farming towns.', 0.7, [['st:QLD', 3.4], ['farm', 1.4], ['chr', 0.8]]],
      vault_joh_shadow: ['Fitzgerald Shadows', -2, 'Integrity scandals and hardline policing repel urban and southern voters.', -0.9, [['deg', -1.2], ['st:VIC', -1.2], ['st:NSW', -0.8]]],
      vault_bastards: ['Keep the Bastards Honest', 2, 'The sharpest anti-establishment integrity pitch in Australian politics.', 0.9, [['deg', 0.9], ['prof', 0.7], ['mort', 0.6]]],
      vault_chipp_reform: ['Small-l Centrist', 2, 'Pulls disillusioned moderates from both Labor and the Liberals at once.', 0.78, [['hiinc', 0.65], ['old', 0.55], ['st:VIC', 1.8]]],
      vault_youth_dem: ['Doc Martens Generation', 2, 'Electric appeal with graduates, young renters and South Australian voters.', 0.9, [['young', 1.3], ['deg', 1.0], ['st:SA', 3.0]]],
      vault_gst_shadow: ['GST Deal Scars', -1, 'Voters still argue over the 1999 tax compromise that split the party.', -0.4, [['lowinc', -0.6], ['lab', -0.5]]],
      vault_zero_base: ['Zero-Seat Climb', -2, 'Starting with zero House seats means fighting for every booth from scratch.', -0.7, [['farm', -0.7], ['mine', -0.6]]]
    });
    T.A['Paul Keating|Labor'] = ['vault_orator', 'vault_reformer', 'nsw_roots', 'vault_arrogant', 'old_news'];
    T.A['John Howard|Coalition'] = ['vault_battlers', 'vault_discipline', 'security_hawk', 'city_cold', 'vault_workchoices'];
    T.A['Gough Whitlam|Labor'] = ['vault_crash_through', 'vault_medibank', 'wsyd', 'old_news', 'vault_supply'];
    T.A['Robert Menzies|Coalition'] = ['vault_forgotten', 'vault_founder_lib', 'vic_roots', 'vault_pig_iron', 'vault_timewarp'];
    T.A["Bob Katter|Katter's Australian"] = ['vault_kennedy', 'vault_nationalist', 'bush_champ', 'vault_maverick'];
    T.A['Bob Katter'] = T.A["Bob Katter|Katter's Australian"];
    T.A['Bob Hawke|Labor'] = ['vault_hawke_charm', 'vault_accord', 'vic_roots', 'old_news', 'vault_hawke_tears'];
    T.A['John Curtin|Labor'] = ['vault_wartime', 'wa_hero', 'vault_austere', 'vault_timewarp'];
    T.A['Ben Chifley|Labor'] = ['vault_light_hill', 'bluecollar_hero', 'vault_bank_nat', 'vault_timewarp'];
    T.A['Malcolm Fraser|Coalition'] = ['vault_fraser_gravitas', 'bush_champ', 'old_news', 'vault_dismissal_scar'];
    T.A['John Gorton|Coalition'] = ['vault_larrikin', 'vault_centralist', 'loose_cannon', 'vault_party_revolt'];
    T.A['Harold Holt|Coalition'] = ['vault_holt_modern', 'vic_roots', 'vault_all_the_way', 'vault_timewarp'];
    T.A['John McEwen|Nationals'] = ['vault_black_jack', 'bush_champ', 'vault_tariff_wall', 'vault_timewarp'];
    T.A['Doug Anthony|Nationals'] = ['vault_country_dynasty', 'north_coast', 'old_news', 'city_cold'];
    T.A['Tim Fischer|Nationals'] = ['vault_two_minute', 'bush_champ', 'vault_gun_laws', 'old_news'];
    T.A['Joh Bjelke-Petersen|Nationals'] = ['vault_joh_machine', 'qld_own', 'polarising', 'vault_joh_shadow'];
    T.A['Don Chipp|Australian Democrats'] = ['vault_bastards', 'vault_chipp_reform', 'old_news', 'vault_zero_base'];
    T.A['Natasha Stott Despoja|Australian Democrats'] = ['vault_youth_dem', 'vault_bastards', 'vault_gst_shadow', 'vault_zero_base'];
  }

  // ---- Register historic Vault Legends in the sandbox party leader list (hidden until loaded)
  if (window.APP && window.APP.DATA && Array.isArray(window.APP.DATA.leaders)) {
    const vaultSandboxLeaders = [
      { party: 'Labor', name: 'Paul Keating', d: [0.4, -0.2, 0, -0.1, -0.1], sel: false, seat: 'Blaxland (NSW)', rk: 21, vaultOnly: true },
      { party: 'Coalition', name: 'John Howard', d: [-0.2, 0.5, 0, -0.2, -0.1], sel: false, seat: 'Bennelong (NSW)', rk: 21, vaultOnly: true },
      { party: 'Labor', name: 'Gough Whitlam', d: [0.5, -0.2, -0.2, -0.1, 0], sel: false, seat: 'Werriwa (NSW)', rk: 22, vaultOnly: true },
      { party: 'Coalition', name: 'Robert Menzies', d: [-0.3, 0.5, 0, -0.1, -0.1], sel: false, seat: 'Kooyong (Vic)', rk: 22, vaultOnly: true },
      { party: 'Labor', name: 'Bob Hawke', d: [0.5, -0.3, 0, -0.1, -0.1], sel: false, seat: 'Wills (Vic)', rk: 23, vaultOnly: true },
      { party: 'Labor', name: 'John Curtin', d: [0.4, -0.2, 0, -0.1, -0.1], sel: false, seat: 'Fremantle (WA)', rk: 24, vaultOnly: true },
      { party: 'Labor', name: 'Ben Chifley', d: [0.4, -0.2, 0, -0.1, -0.1], sel: false, seat: 'Macquarie (NSW)', rk: 25, vaultOnly: true },
      { party: 'Coalition', name: 'Malcolm Fraser', d: [-0.2, 0.4, 0, -0.1, -0.1], sel: false, seat: 'Wannon (Vic)', rk: 23, vaultOnly: true },
      { party: 'Coalition', name: 'John Gorton', d: [-0.2, 0.4, 0, -0.1, -0.1], sel: false, seat: 'Goldstein (Vic)', rk: 24, vaultOnly: true },
      { party: 'Coalition', name: 'Harold Holt', d: [-0.2, 0.4, 0, -0.1, -0.1], sel: false, seat: 'Macnamara (Vic)', rk: 25, vaultOnly: true },
      { party: 'Nationals', name: 'John McEwen', d: [0, 0.3, 0, -0.2, -0.1], sel: false, seat: 'Nicholls (Vic)', rk: 23, vaultOnly: true },
      { party: 'Nationals', name: 'Doug Anthony', d: [0, 0.3, 0, -0.2, -0.1], sel: false, seat: 'Richmond (NSW)', rk: 24, vaultOnly: true },
      { party: 'Nationals', name: 'Tim Fischer', d: [0, 0.3, 0, -0.2, -0.1], sel: false, seat: 'Farrer (NSW)', rk: 25, vaultOnly: true },
      { party: 'Nationals', name: 'Joh Bjelke-Petersen', d: [-0.1, 0.3, 0, -0.1, -0.1], sel: false, seat: 'Maranoa (Qld)', rk: 26, vaultOnly: true },
      { party: 'Australian Democrats', name: 'Don Chipp', d: [0, 0, 0, 0, 0], sel: false, seat: 'Not in Parliament', rk: 21, vaultOnly: true },
      { party: 'Australian Democrats', name: 'Natasha Stott Despoja', d: [0, 0, 0, 0, 0], sel: false, seat: 'Not in Parliament', rk: 22, vaultOnly: true }
    ];
    if (typeof window.APP.registerVaultLeaders === 'function') {
      window.APP.registerVaultLeaders(vaultSandboxLeaders);
    } else {
      vaultSandboxLeaders.forEach(entry => {
        if (!window.APP.DATA.leaders.some(x => x.name === entry.name && x.party === entry.party)) {
          window.APP.DATA.leaders.push(entry);
        }
      });
    }
  }

  // Ensure Vault Legend parliamentary portraits are registered on SIM.PHOTOS if present.
  if (window.SIM && window.SIM.PHOTOS) {
    Object.assign(window.SIM.PHOTOS, {
      'Paul Keating': 'assets/img/members/paul-keating.jpg',
      'John Howard': 'assets/img/members/john-howard.jpg',
      'Gough Whitlam': 'assets/img/members/gough-whitlam.jpg',
      'Robert Menzies': 'assets/img/members/robert-menzies.jpg'
    });
  }

  // NewPics portraits (deputy / ticket tiles).
  (function () {
    const ph = {
  "Jacinta Allan": "assets/img/members/jacinta-allan.jpg",
  "Mike Baird": "assets/img/members/mike-baird.jpg",
  "Lance Barnard": "assets/img/members/lance-barnard.jpg",
  "Ben Chifley": "assets/img/members/ben-chifley.jpg",
  "Roger Cook": "assets/img/members/roger-cook.jpg",
  "Peter Costello": "assets/img/members/peter-costello.jpg",
  "David Crisafulli": "assets/img/members/david-crisafulli.jpg",
  "John Curtin": "assets/img/members/john-curtin.jpg",
  "Peter Dutton": "assets/img/members/peter-dutton.jpg",
  "Julia Gillard": "assets/img/members/julia-gillard.jpg",
  "Bob Hawke": "assets/img/members/bob-hawke.jpg",
  "Matt Kean": "assets/img/members/matt-kean.jpg",
  "Jeff Kennett": "assets/img/members/jeff-kennett.jpg",
  "Peter Malinauskas": "assets/img/members/peter-malinauskas.jpg",
  "Steven Miles": "assets/img/members/steven-miles.jpg",
  "Chris Minns": "assets/img/members/chris-minns.jpg",
  "Wayne Swan": "assets/img/members/wayne-swan.jpg",
  "Carmel Tebbutt": "assets/img/members/carmel-tebbutt.jpg"
};
    const cr = {
  "Jacinta Allan": "Photo: Not credited by the source · Source: parliament.vic.gov.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Mike Baird": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Lance Barnard": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Ben Chifley": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background · colorized",
  "Roger Cook": "Photo: Not credited by the source · Source: wa.gov.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Peter Costello": "Photo: Not credited by the source · Source: michaelwest.com.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "David Crisafulli": "Photo: Not credited by the source · Source: cabinet.qld.gov.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "John Curtin": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background · colorized",
  "Peter Dutton": "Photo: Not credited by the source · Source: facebook.com · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Julia Gillard": "Photo: Not credited by the source · Source: kcl.ac.uk · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Bob Hawke": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Matt Kean": "Photo: Not credited by the source · Source: unglobalcompact.org.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Jeff Kennett": "Photo: Not credited by the source · Source: heraldsun.com.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Peter Malinauskas": "Photo: Not credited by the source · Source: commons.wikimedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Steven Miles": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Chris Minns": "Photo: Not credited by the source · Source: facebook.com · Licence: Not stated · Edit: portrait re-framed and matched to a studio background",
  "Wayne Swan": "Photo: Not credited by the source · Source: en.wikipedia.org · Licence: Not stated · Edit: portrait re-framed and matched to a studio background; lanyard removed",
  "Carmel Tebbutt": "Photo: Not credited by the source · Source: odysseyhouse.com.au · Licence: Not stated · Edit: portrait re-framed and matched to a studio background"
};
    if (window.SIM && window.SIM.PHOTOS) Object.keys(ph).forEach(n => { if (!window.SIM.PHOTOS[n]) window.SIM.PHOTOS[n] = ph[n]; });
    if (window.APP && window.APP.registerPhotos) window.APP.registerPhotos(ph, cr);
    else if (window.SIM && window.SIM.PHCREDIT) Object.assign(window.SIM.PHCREDIT, cr);
  })();

  // ---- Craft-Only Vault Legends
  const VAULT_LEADERS = [];
  const VAULT_LO = [];
  const VAULT_ACH = [];

  function addVault(L, sig, cur, card, bag, ach) {
    L.mates = L.mates || [];
    L.more = true;
    L.craftOnly = true;
    L.vault = true;
    VAULT_LEADERS.push(L);

    const [m1, x1, h1, e1, t1, s1] = sig;
    const [m2, x2, h2, r2, t2, s2] = cur;
    VAULT_LO.push({ mile: m1, only: L.id, x: x1, h: h1, e: e1, ...(t1 ? { tag: t1 } : {}), ...(s1 ? { st: s1 } : {}) });
    VAULT_LO.push({ mile: m2, only: L.id, cursed: true, x: x2, h: h2, rng: { k: r2[0], min: r2[1], ok: r2[2], no: r2[3] }, ...(t2 ? { tag: t2 } : {}), ...(s2 ? { st: s2 } : {}) });

    if (card) {
      const [t, q, tag, opts] = card;
      C.cards.push({ id: 'LDR_' + L.id.toUpperCase(), party: L.party, only: L.id, minTurn: 4, ...(tag ? { tag } : {}), t, q, opts });
    }
    if (bag) {
      const [bt, bq, bopts] = bag;
      C.cards.push({ id: 'BAG_' + L.id.toUpperCase(), party: L.party, only: L.id, minTurn: 8, tag: 'CRISIS', t: bt, q: bq, opts: bopts });
    }
    if (ach) {
      const [aid, title, d, chk, svg, why, hard] = ach;
      const cat = L.party === 'KAP' ? "Katter's Australian Party"
        : L.party === 'DEM' ? 'Australian Democrats'
        : L.sb === 'Nationals' ? 'Nationals leaders'
        : L.party === 'ALP' ? 'Labor leaders'
        : 'Coalition leaders';
      VAULT_ACH.push({
        id: aid,
        title,
        cat,
        leader: L.id,
        d,
        svg,
        why,
        hard: !!hard,
        ...(L.secretVault ? { hiddenUntil: L.secretVault } : {}),
        check: (st, r) => st.leader === L.id && !!chk(st, r)
      });
    }
  }

  // No. 001 — Paul Keating (ALP · Vault Legend)
  addVault(
    {
      id: 'paul_keating', name: 'Paul Keating', party: 'ALP', inc: false, cb: true, again: true, votes0: 40,
      mates: ['Jim Chalmers'], deb: 3, pp: 3, unityAdj: -4, unityDrift: -0.5,
      debTag: { ECONOMY: 1, TAX: 1 }, pos: { all: 1.2, tag: { ECONOMY: 1.3, TAX: 1.25 } },
      neg: { all: 0.83, tag: { COST_OF_LIVING: 1.2 }, r: { RUR: 1.25 } },
      plus: ['Plácido Domingo', 'Debate skill 3; economy and tax choices land 25–30% harder; +3 Political Power a turn. Big-picture swagger: your gains land 20% harder and setbacks hit 17% softer.'],
      minus: ['High-wire temper', 'Starts with 4 less unity (−0.5 a turn); cost-of-living (+20%) and rural (+25%) setbacks hit harder.']
    },
    [4, 'Turn the debate into a masterclass on productivity, superannuation and Australia’s place in Asia.', 'Keating turns the debate into an economic clinic', { o: 0.9, r: { IN: 0.7, OUT: 0.4 }, m: 2 }, 'ECONOMY'],
    [3, 'Use the mid-campaign spotlight to declare that a tough slowdown is the recession Australia had to have.', 'Keating revives his most infamous line', ['d', 4, { o: 0.7, m: 3 }, { o: -1.3, r: { OUT: -1.1 }, m: -3 }], 'ECONOMY'],
    ['The big picture', 'Business leaders want tax reform; the caucus wants a small target that protects marginals.', 'ECONOMY', [
      E('Unveil a bold productivity and super reform package.', 'Keating pitches the big picture', { o: 0.7, r: { IN: 0.6 }, u: -4, m: 2 }, 'tax+'),
      G('Challenge the opposition leader to a one-on-one economic debate.', 'Keating dares rivals to debate economics', 'd', 2, { o: 0.8, m: 2 }, { o: -0.5, u: -3 }),
      E('Keep the caucus happy and stick to cost-of-living relief.', 'Keating plays a smaller target', { r: { OUT: 0.5 }, u: 4 })
    ]],
    ['The 1996 ghosts', 'Opposition attack ads replay interest-rate headlines from the early nineties and call you yesterday’s arrogance.', [
      G('Mock the ads on live television and rattle off thirty years of super growth.', 'Keating demolishes the attack ads live', 'd', 2, { o: 0.6, m: 2 }, { o: -0.6, r: { OUT: -0.5 } }),
      E('Own the reforms and pivot to wages and housing.', 'Keating owns his record and pivots', { o: 0.3, u: 2 }),
      E('Let the Treasurer front the cameras for two days.', 'Keating hands the mic to Treasury', { u: 4, m: -1 })
    ]],
    [
      'SWEETEST_VICTORY', 'The Sweetest Victory of All',
      'As Paul Keating, win all four debate questions and lead Labor to a majority.',
      (st, r) => (st.debWins || 0) >= (st.debTotal || (st.deb && st.deb.total) || 4) && maj(st, r),
      '<path class="k" d="M5 19.5h14M7 19.5V11l5-6.5 5 6.5v8.5M10 19.5v-4.5h4v4.5M12 4.5v-2"/>',
      (st, r) => `${st.debWins || 4} debate wins and ${S(r, 'ALP')} seats for Labor.`, true
    ]
  );

  // No. 002 — John Howard (LNP · Vault Legend)
  addVault(
    {
      id: 'john_howard', name: 'John Howard', party: 'LNP', inc: false, cb: true, again: true, votes0: 42,
      mates: ['Peter Costello', 'Tim Fischer'], deb: 3, pp: 3, unityAdj: 8, unityDrift: 0.5,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { all: 0.95, tag: { ECONOMY: 1.25, NATIONAL_SECURITY: 1.25 } },
      pf: { on: 4 }, pfMinus: { ind: -2 }, neg: { all: 1.05, r: { IN: 1.3 } },
      plus: ['Broad-church discipline', 'Debate skill 3; +8 unity (+0.5 a turn); +3 Political Power a turn; economy and security +25%; One Nation preferences +4.'],
      minus: ['Inner-city headwind', 'Inner-metro setbacks hit 30% harder; teal-seat preferences 2 points weaker. GST-ghost drag: your gains land 5% weaker and setbacks hit 5% harder.']
    },
    [1, 'Launch in outer-suburban Sydney with a promise of lower interest rates, strong borders and family tax relief.', 'Howard rallies the outer-suburban battlers', { r: { OUT: 1.3, PROV: 0.5 }, m: 2 }, 'COST_OF_LIVING'],
    [2, 'Dust off a sweeping workplace deregulation overhaul in the middle of the costings launch.', 'Howard revives workplace deregulation', ['d', 3, { o: 0.6, r: { OUT: 0.5 } }, { o: -1.2, r: { OUT: -1.1 }, m: -3 }], 'IR'],
    ['The broad church', 'Conservatives want a tougher line on energy and migration; urban moderates warn the inner cities are slipping away.', 'ECONOMY', [
      E('Unite both wings behind an interest-rate and small-business crusade.', 'Howard unites the broad church on rates', { r: { OUT: 0.9 }, u: 6, m: 1 }),
      E('Court outer-suburban families with a home-buyer grant.', 'Howard targets mortgage-belt families', { r: { OUT: 1.1, IN: -0.4 } }),
      G('Hold an unscripted morning walk and radio blitz across Sydney and Melbourne.', 'Howard’s tracksuit walk dominates talkback', 'm', 1, { o: 0.5, m: 2 }, { o: -0.4 })
    ]],
    ['Bennelong 2007', 'Reporters remind voters that you lost your own seat in 2007 and ask whether the country has moved on.', [
      E('Walk the streets of Bennelong and make the campaign about household budgets.', 'Howard takes Bennelong street by street', { s: { NSW: 0.5 }, r: { OUT: 0.4 } }),
      G('Remind voters who left the nation debt-free and paid off Labor’s deficits.', 'Howard campaigns on debt-free surpluses', 'd', 2, { o: 0.6, m: 1 }, { o: -0.5, r: { IN: -0.5 } }),
      E('Keep the focus squarely on the team and the future.', 'Howard puts the team forward', { u: 5, o: 0.2 })
    ]],
    [
      'LAZARUS_WITH_A_TRIPLE_BYPASS', 'Lazarus with a Triple Bypass',
      'As John Howard, win Bennelong, take the leadership, and deliver a Coalition majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r),
      '<path class="k" d="M4.5 12h4l2-5 3 10 2-5h4M12 4a8 8 0 1 1 0 16"/>',
      (st, r) => `Won ${st.by ? st.by.seat : 'Bennelong'} and delivered ${S(r, 'LNP')} Coalition seats.`, true
    ]
  );

  // No. 003 — Gough Whitlam (ALP · Vault Legend)
  addVault(
    {
      id: 'gough_whitlam', name: 'Gough Whitlam', party: 'ALP', inc: false, cb: true, again: true, votes0: 39,
      mates: ['Lance Barnard'], deb: 3, pp: 3, unityAdj: -4,
      debTag: { HEALTH: 1, HOUSING: 1 }, pos: { all: 0.95, tag: { HEALTH: 1.3, HOUSING: 1.3 } },
      neg: { all: 1.05, tag: { ECONOMY: 1.3, TAX: 1.25, COST_OF_LIVING: 1.2 } },
      plus: ['It’s Time wave', 'Debate skill 3; +3 Political Power a turn; health and housing choices land 30% harder.'],
      minus: ['Supply and inflation', 'Starts with 4 less unity; economy (+30%), tax (+25%) and cost-of-living (+20%) setbacks hit harder. Dismissal shadow: your gains land 5% weaker and setbacks hit 5% harder.']
    },
    [1, 'Pack Blacktown Civic Centre and unveil a sweeping nation-building program for cities, health and universities.', 'Whitlam’s Blacktown rally electrifies the suburbs', { r: { OUT: 1.2, IN: 0.8 }, m: 3 }, 'HOUSING', 'spending+'],
    [2, 'Dismiss the Treasury costings warnings and promise to crash through with bold borrowing.', 'Whitlam vows to crash through on spending', ['m', 3, { o: 0.8, m: 3 }, { o: -1.4, m: -3, u: -6 }], 'ECONOMY', 'spending+'],
    ['Crash through or crash', 'Treasury warns your reform agenda will widen the deficit. Your base wants Medicare, dental and public housing all at once.', 'HEALTH', [
      E('Fund universal dental, free TAFE and a public housing blitz together.', 'Whitlam launches a sweeping social package', { r: { OUT: 0.9, IN: 0.7 }, m: 2, ledger: 12 }, 'spending+'),
      E('Stage the reforms over two terms to reassure the bond markets.', 'Whitlam stages his reform program', { o: 0.4, u: 3 }),
      G('Take on the Senate crossbench directly and threaten a double dissolution.', 'Whitlam dares the Senate to block supply', 'd', 2, { o: 0.7, m: 2 }, { o: -0.7, u: -5 })
    ]],
    ['The Dismissal shadow', 'Opponents warn a Whitlam comeback means runaway spending, constitutional chaos and a Senate supply standoff.', [
      G('Turn the attack into a thunderous rally speech on democracy and Medicare.', 'Whitlam turns 1975 into a rallying cry', 'd', 2, { o: 0.6, m: 2, r: { IN: 0.5 } }, { o: -0.6, r: { OUT: -0.5 } }),
      E('Publish an independent fiscal charter to calm middle Australia.', 'Whitlam releases a fiscal charter', { o: 0.3, r: { OUT: 0.4 }, pp: -5 }),
      E('Point to the hospitals, universities and suburbs your program built.', 'Whitlam points to lasting reforms', { o: 0.3, u: 2 })
    ]],
    [
      'MAINTAIN_YOUR_RAGE', 'It’s Time, Again',
      'As Gough Whitlam, win a Labor majority while finishing with Medicare as a national strength.',
      (st, r) => maj(st, r) && (st.spirits || []).some(s => /MEDICARE_(FORTRESS|JULY)/.test(s)),
      '<path class="k" d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5L12 16l-4.9 2.7.9-5.5-4-3.9 5.5-.8z"/>',
      (st, r) => `Labor won ${S(r, 'ALP')} seats with Medicare strong on polling day.`, true
    ]
  );

  // No. 004 — Robert Menzies (LNP · Vault Legend)
  addVault(
    {
      id: 'robert_menzies', name: 'Robert Menzies', party: 'LNP', inc: false, cb: true, again: true, votes0: 42,
      mates: ['Harold Holt', 'John McEwen'], deb: 3, pp: 3, unityAdj: 8, unityDrift: 0.5,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { all: 1.05, tag: { ECONOMY: 1.25, NATIONAL_SECURITY: 1.2 }, r: { IN: 1.2 } }, pf: { ind: 4 },
      neg: { all: 0.95, tag: { HOUSING: 1.2, ENERGY: 1.2 } },
      plus: ['The Forgotten People', 'Debate skill 3; +8 unity (+0.5 a turn); +3 Political Power a turn; economy (+25%), security (+20%) and inner-metro (+20%) gains land harder; teal preferences +4. Forgotten-people appeal: your gains land 5% harder and setbacks hit 5% softer.'],
      minus: ['Modern headwinds', 'Housing and energy setbacks hit 20% harder with younger voters.']
    },
    [3, 'Deliver a mid-campaign address for the Forgotten People: homeowners, savers and small enterprises.', 'Menzies invokes the Forgotten People', { r: { IN: 0.8, OUT: 0.9 }, u: 5, m: 2 }, 'ECONOMY'],
    [4, 'Treat a rowdy televised debate like a town-hall heckler and lecture the moderator on constitutional propriety.', 'Menzies spars with the debate moderator', ['d', 3, { o: 0.7, m: 2 }, { o: -1.1, r: { IN: -0.8 }, m: -2 }]],
    ['Rebuilding the Liberal tent', 'Teals hold Kooyong and Bradfield while One Nation bites at regional flanks. You founded this party to unite the non-Labor side.', 'ECONOMY', [
      E('Pitch home ownership, university excellence and enterprise to reclaim the teal belt.', 'Menzies rebuilds the blue-ribbon heartland', { r: { IN: 1.1, OUT: 0.4 }, pf: { ind: 2 } }),
      E('Lock in a joint Liberal-Nationals stability charter for regional infrastructure.', 'Menzies cements Coalition stability', { r: { RUR: 0.8, PROV: 0.5 }, u: 6 }),
      G('Take to regional radio and suburban halls to rebuild middle-Australia trust.', 'Menzies tours middle Australia', 'd', 2, { o: 0.6, m: 2 }, { o: -0.4 })
    ]],
    ['A relic of the fifties?', 'Younger voters and podcasters poke fun at a leader from another century trying to navigate 2028 politics.', [
      G('Turn the wit back on the press gallery in a sharp, self-deprecating interview.', 'Menzies disarms critics with dry wit', 'd', 2, { o: 0.6, m: 2 }, { o: -0.5, r: { IN: -0.4 } }),
      E('Let younger Liberal MPs front the housing and technology announcements.', 'Menzies showcases the next generation', { r: { OUT: 0.5 }, u: 4 }),
      E('Stand on timeless principles of thrift, defence and home ownership.', 'Menzies stands on timeless principles', { o: 0.2, u: 3 })
    ]],
    [
      'FORGOTTEN_PEOPLE_TRIUMPH', 'The Forgotten People Restored',
      'As Robert Menzies, reclaim Kooyong, win a Coalition majority and take 20+ Victorian seats.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'VIC', 'LNP') >= 20,
      '<path class="k" d="M4.5 19.5h15M6.5 19.5V9.5h11v10M4.5 9.5L12 4.5l7.5 5M9.5 19.5v-5h5v5"/>',
      (st, r) => `Kooyong won and ${S(r, 'LNP')} Coalition seats (${ST(r, 'VIC', 'LNP')} in Victoria).`, true
    ]
  );

  // No. 005 — Bob Katter (KAP · Own Banner · Vault Legend · Majority Government Challenge)
  addVault(
    {
      id: 'bob_katter', name: 'Bob Katter', party: 'KAP', inc: true,
      mates: ['Robbie Katter'], deb: 1, pp: 4, unity: 76, unityDrift: -1,
      debTag: { ENERGY: 1, COST_OF_LIVING: 1 }, pos: { all: 1.1, tag: { ENERGY: 1.3, COST_OF_LIVING: 1.25 }, r: { RUR: 1.2, PROV: 1.15 } },
      neg: { all: 0.91, tag: { CRISIS: 1.35 }, r: { IN: 1.3 } },
      plus: ['Akubra juggernaut', '150-seat KAP field; +4 Political Power a turn; energy, cost-of-living and regional gains land harder. Bush-battler theatre: your gains land 10% harder and setbacks hit 9% softer.'],
      minus: ['One seat to 76+', '76-seat goal from Kennedy; unity drifts down 1 a turn; inner-metro and scandal setbacks hit 30–35% harder.']
    },
    [1, 'Launch in Mount Isa under an Akubra banner: unveil a 150-seat Katter’s Australian Party crusade to take Canberra.', 'Katter launches 150-seat crusade from Mount Isa', { o: 2.2, s: { QLD: 3.5 }, r: { RUR: 2.2, PROV: 1.6 }, m: 3 }, 'ECONOMY'],
    [4, 'Spend half your leaders’ debate time pivoting from tax brackets straight to crocodile attacks in North Queensland.', 'Katter pivots the national debate to crocodiles', ['m', 3, { o: 2.4, m: 3, s: { QLD: 2.5 } }, { o: -1.6, r: { IN: -1.8 }, m: -3 }]],
    ['The crocodile clip', 'A fiery doorstop rant goes viral worldwide overnight. City commentators call it unhinged; regional talkback lights up.', 'CRISIS', [
      G('Double down in the Akubra and pivot straight to supermarket prices and fuel.', 'Katter turns viral rant into cost-of-living gold', 'm', 2, { o: 2.0, r: { OUT: 1.4, RUR: 1.8 }, m: 2 }, { o: -1.1, r: { IN: -1.2 }, m: -2 }),
      E('Keep the cameras rolling on local farmers and regional mechanics.', 'Katter puts farmers on camera', { r: { RUR: 1.8, PROV: 1.2 }, s: { QLD: 1.5 } }),
      E('Hand the next two interviews to Robbie Katter to calm the headlines.', 'Robbie Katter steadies the ship', { u: 6, r: { OUT: 0.6 } })
    ]],
    null,
    [
      'KATTER_MAJORITY', 'A Thousand Blossoms',
      'As Bob Katter, take Katter’s Australian Party from 1 seat (Kennedy) all the way to a 76-seat majority government.',
      (st, r) => S(r, 'KAP') >= 76,
      '<path class="k" d="M3.5 15.5c3.5-1.5 13.5-1.5 17 0M6.5 14.5l1.5-6.5c2-1 6-1 8 0l1.5 6.5M8 10.5h8M12 4.5v2"/>',
      (st, r) => `Katter’s Australian Party stunned Australia with ${S(r, 'KAP')} seats and a majority government.`, true
    ]
  );

  // No. 006: Bob Hawke (ALP · Vault Legend)
  addVault(
    {
      id: 'bob_hawke', name: 'Bob Hawke', party: 'ALP', inc: false, cb: true, again: true, votes0: 42,
      mates: ['Paul Keating'], deb: 3, pp: 3, unityAdj: 6, unityDrift: 0.5,
      debTag: { IR: 1, ECONOMY: 1 }, pos: { all: 0.75, tag: { IR: 1.3, ECONOMY: 1.25 }, r: { OUT: 1.25 } },
      neg: { all: 1.33, tag: { CRISIS: 1.3 } },
      plus: ['The Accord consensus', 'Debate skill 3; +6 unity (+0.5 a turn); +3 Political Power a turn; workplace +30%, economy and outer-suburban +25%.'],
      minus: ['Factional expectations', 'Crisis and scandal setbacks hit 30% harder. Larrikin liabilities: your gains land 25% weaker and setbacks hit 33% harder.']
    },
    [1, 'Call a National Economic Summit on day one, putting unions, employers and state premiers around the same table.', 'Hawke revives the National Economic Summit', { o: 0.9, r: { OUT: 1.0, IN: 0.5 }, u: 6, m: 2 }, 'IR'],
    [3, 'Promise in the mid-campaign spotlight that no Australian child will live in poverty within three years.', 'Hawke revives his famous child-poverty pledge', ['m', 3, { o: 0.8, m: 3 }, { o: -1.1, r: { OUT: -0.9 }, m: -2 }], 'COST_OF_LIVING'],
    ['The new Prices and Incomes Accord', 'Inflation is biting and business wants wage restraint while unions demand cost-of-living pay rises.', 'IR', [
      E('Broker a fresh Accord: wage growth tied to productivity plus Medicare and super boosts.', 'Hawke brokers a modern Prices and Incomes Accord', { o: 0.8, r: { OUT: 0.9 }, u: 5, m: 2 }),
      E('Back small-business tax relief alongside higher minimum wages.', 'Hawke pairs small-business relief with wage rises', { o: 0.5, r: { PROV: 0.5 } }),
      G('Turn up at the cricket and pull a beer with voters to steal the whole evening news.', 'Hawke works the crowd like nobody else', 'm', 2, { o: 0.7, m: 3 }, { o: -0.4, r: { IN: -0.4 } })
    ]],
    ['The Kirribilli shadow', 'Commentators remind caucus of the leadership deal that split your final term and ask who gets the keys next.', [
      E('Laugh warmly and say the caucus is united behind winning four more years.', 'Hawke disarms the Kirribilli questions', { u: 5, o: 0.3 }),
      G('Remind voters that Labor under Hawke won four elections on the trot.', 'Hawke runs on four straight wins', 'd', 2, { o: 0.6, m: 2 }, { o: -0.4 }),
      E('Campaign shoulder to shoulder with the Treasurer across Sydney and Melbourne.', 'Hawke campaigns alongside the Treasurer', { u: 6, r: { OUT: 0.4 } })
    ]],
    [
      'SILVER_BODGIE', 'Four More Years',
      'As Bob Hawke, win Wills and deliver a Labor landslide of 90 or more seats.',
      (st, r) => !!st.by && st.by.res >= 50 && S(r, 'ALP') >= 90,
      '<path class="k" d="M5 19.5h14M7 19.5v-8l5-6 5 6v8M10 14h4"/>',
      (st, r) => `Won Wills and delivered a ${S(r, 'ALP')}-seat Labor landslide.`, true
    ]
  );

  // No. 007: John Curtin (ALP · Vault Legend)
  addVault(
    {
      id: 'john_curtin', name: 'John Curtin', party: 'ALP', inc: false, cb: true, again: true, votes0: 41,
      mates: ['Ben Chifley'], deb: 2, pp: 3, unityAdj: 8, unityDrift: 0.5,
      debTag: { NATIONAL_SECURITY: 1, ECONOMY: 1 }, pos: { all: 0.95, tag: { NATIONAL_SECURITY: 1.35 }, s: { WA: 1.35 } },
      neg: { all: 1.05, tag: { HOUSING: 1.25 } }, disc: { DEC_MEDIA_BLITZ: 1.2 },
      plus: ['Sovereign resolve', 'Debate skill 2; +8 unity (+0.5 a turn); +3 Political Power a turn; security and WA gains +35%.'],
      minus: ['Spare retail style', 'Housing setbacks hit 25% harder; media blitzes cost 20% more. Frail health: your gains land 5% weaker and setbacks hit 5% harder.']
    },
    [4, 'Deliver a sober, unshakeable debate address on national self-reliance, Pacific alliances and shared sacrifice.', 'Curtin commands the debate on national resolve', { o: 0.9, s: { WA: 1.2 }, r: { OUT: 0.7 }, m: 2 }, 'NATIONAL_SECURITY'],
    [2, 'Call for temporary wartime-style rationing and higher income taxes to fund defence and hospitals.', 'Curtin pitches austerity and higher taxes', ['d', 4, { o: 0.6, u: 4 }, { o: -1.3, r: { OUT: -1.1 }, m: -3 }], 'TAX', 'tax+'],
    ['An independent Indo-Pacific line', 'Regional tensions spike and allies press Australia to commit forces before Parliament has voted.', 'NATIONAL_SECURITY', [
      E('Insist Australia decides its own defence priorities in our own region first.', 'Curtin puts Australia’s regional defence first', { o: 0.7, r: { OUT: 0.6, IN: 0.5 }, m: 2 }),
      E('Build domestic shipbuilding, fuel reserves and sovereign supply chains.', 'Curtin backs sovereign defence industry', { s: { WA: 0.9, SA: 0.8 }, r: { PROV: 0.6 } }),
      E('Seek bipartisan parliamentary approval before any overseas commitment.', 'Curtin insists on a parliamentary vote', { o: 0.4, u: 4 })
    ]],
    ['A leader from 1945?', 'Opponents ask whether an austere wartime premier belongs in the age of vertical video and 24-hour outrage.', [
      E('Tell voters the country has had enough theatre and needs serious leadership.', 'Curtin turns seriousness into his pitch', { o: 0.5, r: { OUT: 0.4 }, m: 1 }),
      E('Let younger Western Australian and suburban MPs run the digital blitz.', 'Curtin pairs gravitas with young campaigners', { u: 4, s: { WA: 0.5 } }),
      E('Deliver a single quiet radio address direct to households.', 'Curtin speaks directly to households on radio', { o: 0.4, m: 1 })
    ]],
    [
      'FREMANTLE_RESOLVE', 'Look to Our Own Region',
      'As John Curtin, win Fremantle, hold at least 11 WA seats and secure a Labor majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'WA', 'ALP') >= 11,
      '<path class="k" d="M12 3.5l7 3v5.5c0 4.2-3 7-7 8.5-4-1.5-7-4.3-7-8.5V6.5zM9.5 12l2 2 3.5-4"/>',
      (st, r) => `Won Fremantle and delivered ${S(r, 'ALP')} seats (${ST(r, 'WA', 'ALP')} in WA).`, true
    ]
  );

  // No. 008: Ben Chifley (ALP · Vault Legend)
  addVault(
    {
      id: 'ben_chifley', name: 'Ben Chifley', party: 'ALP', inc: false, cb: true, again: true, votes0: 40,
      mates: ['John Curtin'], deb: 2, pp: 3, unityAdj: 6,
      debTag: { ECONOMY: 1, IR: 1 }, pos: { all: 0.9, tag: { IR: 1.3, HOUSING: 1.25 }, r: { PROV: 1.25, OUT: 1.25 } },
      neg: { all: 1.11, tag: { TAX: 1.3 }, r: { IN: 1.25 } },
      plus: ['Light on the Hill', 'Debate skill 2; +6 unity; +3 Political Power a turn; workplace +30%, housing, provincial and outer-suburban +25%.'],
      minus: ['Big-state backlash', 'Tax setbacks hit 30% harder; inner-metro setbacks hit 25% harder. Postwar-fatigue drag: your gains land 10% weaker and setbacks hit 11% harder.']
    },
    [1, 'Launch in Bathurst with a post-war nation-building pitch: public housing, local car and rail factories, and full employment.', 'Chifley launches nation-building pitch in Bathurst', { r: { PROV: 1.1, OUT: 1.0 }, s: { NSW: 0.9 }, m: 2 }, 'HOUSING'],
    [2, 'Propose taking one of the major retail banks into public ownership during the costings launch.', 'Chifley floats public bank ownership at costings', ['d', 4, { r: { OUT: 0.8 }, o: 0.5 }, { o: -1.4, r: { IN: -1.1, OUT: -0.9 }, m: -3 }], 'ECONOMY'],
    ['The Snowy-scale nation-building fund', 'Economists warn that giant public infrastructure schemes risk overheating inflation, while regional towns cheer.', 'ECONOMY', [
      E('Fund a modern Snowy-scale hydro, rail and public-housing authority.', 'Chifley launches modern nation-building authority', { r: { PROV: 0.9, OUT: 0.8 }, m: 2, ledger: 10 }, 'spending+'),
      E('Create a public banking option through Australia Post branches.', 'Chifley backs a postal public bank', { r: { RUR: 0.8, PROV: 0.8, OUT: 0.6 } }),
      E('Pair full-employment guarantees with strict Treasury discipline.', 'Chifley pairs full employment with tight books', { o: 0.5, u: 4 })
    ]],
    ['The 1949 scare campaign', 'Business groups dust off 1949-style ads warning of socialism, red tape and bank nationalisation.', [
      E('Rule out nationalising private banks and focus on housing, wages and power.', 'Chifley rules out bank takeovers plainly', { o: 0.5, r: { OUT: 0.5 } }),
      G('Speak plainly about the Light on the Hill and why working people need a fair go.', 'Chifley’s plain-spoken reply wins hearts', 'd', 2, { o: 0.6, m: 2 }, { o: -0.5 }),
      E('Stand on your track record of building Australian manufacturing and the Snowy.', 'Chifley points to the Snowy and jobs', { r: { PROV: 0.6, OUT: 0.4 } })
    ]],
    [
      'VAULT_CHIFLEY_PM', 'Chifley’s Light on the Hill',
      'As Ben Chifley, win Macquarie and deliver a Labor majority with at least 26 NSW seats.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'NSW', 'ALP') >= 26,
      '<path class="k" d="M3.5 18.5l8.5-9 8.5 9M12 4v3M8 6.5l1.5 1.5M16 6.5L14.5 8"/>',
      (st, r) => `Won Macquarie and delivered ${S(r, 'ALP')} seats (${ST(r, 'NSW', 'ALP')} in NSW).`, true
    ]
  );

  // No. 009: Malcolm Fraser (LNP · Vault Legend)
  addVault(
    {
      id: 'malcolm_fraser', name: 'Malcolm Fraser', party: 'LNP', inc: false, cb: true, again: true, votes0: 40,
      mates: ['Dan Tehan', 'Doug Anthony'], deb: 2, pp: 3, unityAdj: 6,
      debTag: { NATIONAL_SECURITY: 1, ECONOMY: 1 }, pos: { all: 0.85, tag: { NATIONAL_SECURITY: 1.25 }, r: { RUR: 1.25, IN: 1.2 } }, pf: { ind: 4 },
      neg: { all: 1.18, tag: { IR: 1.25, COST_OF_LIVING: 1.2 } },
      plus: ['Broad-shoulder Liberalism', 'Debate skill 2; +6 unity; +3 Political Power a turn; security and rural gains +25%; teal preferences +4.'],
      minus: ['1975 backlash', 'Workplace setbacks hit 25% harder; cost-of-living setbacks hit 20% harder. Aloof-patrician problem: your gains land 15% weaker and setbacks hit 18% harder.']
    },
    [1, 'Launch in western Victoria with a disciplined pitch uniting country heartlands, multicultural Australia and fiscal restraint.', 'Fraser unites country and city liberals', { r: { RUR: 0.9, IN: 0.8 }, s: { VIC: 1.0 }, m: 2 }, 'ECONOMY'],
    [4, 'Tell struggling mortgage holders in the leaders’ debate that life was never meant to be easy.', 'Fraser revives his sternest line in the debate', ['d', 4, { o: 0.6, m: 2 }, { o: -1.3, r: { OUT: -1.2 }, m: -3 }], 'COST_OF_LIVING'],
    ['Multiculturalism and the Liberal right', 'Your record on refugees, SBS and anti-apartheid diplomacy thrills moderate suburbs, while hard-right MPs urge a tougher populist line.', 'NATIONAL_SECURITY', [
      E('Defend multicultural Australia proudly alongside firm budget and border discipline.', 'Fraser defends multicultural Liberalism', { r: { IN: 0.9, OUT: 0.5 }, pf: { ind: 2 }, u: -3 }),
      E('Focus the campaign on inflation, debt and small-business confidence.', 'Fraser narrows focus to inflation and debt', { o: 0.5, r: { OUT: 0.6 }, u: 4 }),
      E('Put regional exports and farm security at the centre of the week.', 'Fraser campaigns hard in the regions', { r: { RUR: 0.9, PROV: 0.5 } })
    ]],
    ['The Dismissal never fades', 'Labor runs relentless ads reminding voters of November 1975 and warning against handing you the Lodge again.', [
      E('Say 1975 belongs to historians and 2028 belongs to fixing living costs.', 'Fraser moves past 1975 to living costs', { o: 0.4, r: { OUT: 0.4 } }),
      G('Deliver a commanding press-club defence of constitutional accountability.', 'Fraser commands the Press Club', 'd', 2, { o: 0.6, m: 2 }, { o: -0.6, r: { OUT: -0.5 } }),
      E('Highlight your later years advocating for human rights and unity.', 'Fraser highlights his human-rights record', { r: { IN: 0.6 }, u: -2 })
    ]],
    [
      'WANNON_TO_THE_LODGE', 'Statesman of Wannon',
      'As Malcolm Fraser, win Wannon and deliver a Coalition majority with at least 18 Victorian seats.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'VIC', 'LNP') >= 18,
      '<path class="k" d="M12 4l7 3v5c0 4.5-3 7.5-7 8.5-4-1-7-4-7-8.5V7zM8.5 11.5h7"/>',
      (st, r) => `Won Wannon and delivered ${S(r, 'LNP')} Coalition seats (${ST(r, 'VIC', 'LNP')} in Victoria).`, true
    ]
  );

  // No. 010: John Gorton (LNP · Vault Legend)
  addVault(
    {
      id: 'john_gorton', name: 'John Gorton', party: 'LNP', inc: false, cb: true, again: true, votes0: 38,
      mates: ['Tim Wilson', 'John McEwen'], deb: 2, pp: 3, unityAdj: -4, unityDrift: 0,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { all: 1.05, r: { OUT: 1.25, PROV: 1.25 } }, pf: { ind: 3 },
      neg: { all: 0.95, tag: { CRISIS: 1.25 } },
      plus: ['Blunt economic nationalist', 'Debate skill 2; +3 Political Power a turn; outer-suburban and provincial gains +25%; teal preferences +3. Larrikin-leader appeal: your gains land 5% harder and setbacks hit 5% softer.'],
      minus: ['Restless party room', 'Starts with 4 less unity; crisis setbacks hit 25% harder.']
    },
    [3, 'Use the mid-campaign spotlight to back Australian ownership of strategic ports, grids and resources.', 'Gorton pitches blunt economic nationalism', { o: 0.8, r: { OUT: 0.9, PROV: 0.8 }, m: 2 }, 'ECONOMY'],
    [4, 'Ignore your speechwriters during the debate and pick a live fight with state Liberal premiers.', 'Gorton goes off-script against state premiers', ['m', 3, { o: 0.7, m: 3 }, { u: -10, o: -0.9, m: -2 }]],
    ['Canberra versus the states', 'Your plan to use federal powers for national infrastructure, housing and offshore resources infuriates state premiers.', 'ECONOMY', [
      E('Back Canberra taking charge of national energy and housing bottlenecks.', 'Gorton backs strong national leadership', { o: 0.6, r: { OUT: 0.7 }, u: -4 }),
      E('Cut a practical funding deal with state premiers to calm the party room.', 'Gorton brokers a funding deal with states', { o: 0.3, u: 6 }),
      G('Tell critics on live radio that Australia is one nation, not six fiefdoms.', 'Gorton’s one-nation radio blast goes viral', 'm', 2, { o: 0.7, m: 2 }, { u: -6, o: -0.5 })
    ]],
    ['The casting-vote ghosts', 'Reporters recall the 1971 party-room deadlock when you cast the deciding vote against yourself.', [
      E('Grin and say at least nobody can ever accuse you of clinging on unfairly.', 'Gorton disarms 1971 questions with humour', { o: 0.4, m: 2 }),
      E('Keep senior colleagues close on the campaign bus to project discipline.', 'Gorton puts cabinet discipline on display', { u: 6 }),
      E('Change the subject straight to Australian industry and defence.', 'Gorton pivots to industry and defence', { r: { OUT: 0.4 } })
    ]],
    [
      'THE_CASTING_VOTE', 'One Nation, One Mandate',
      'As John Gorton, win Goldstein and lead the Coalition to a majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r),
      '<path class="k" d="M12 3.5l2.5 5 5.5.8-4 3.9.9 5.5L12 16l-4.9 2.7.9-5.5-4-3.9 5.5-.8z"/>',
      (st, r) => `Won Goldstein and delivered ${S(r, 'LNP')} Coalition seats.`, true
    ]
  );

  // No. 011: Harold Holt (LNP · Vault Legend)
  addVault(
    {
      id: 'harold_holt', name: 'Harold Holt', party: 'LNP', inc: false, cb: true, again: true, votes0: 40,
      mates: ['Robert Menzies', 'John McEwen'], deb: 2, pp: 3, unityAdj: 6,
      debTag: { ECONOMY: 1, NATIONAL_SECURITY: 1 }, pos: { r: { IN: 1.3 }, tag: { ECONOMY: 1.25 } }, pf: { ind: 4 },
      neg: { tag: { NATIONAL_SECURITY: 1.2 }, r: { RUR: 1.15 } },
      plus: ['Modernising optimism', 'Debate skill 2; +6 unity; +3 Political Power a turn; inner-metro +30% and economy +25%; teal preferences +4.'],
      minus: ['Alliance scrutiny', 'Security setbacks hit 20% harder; rural setbacks hit 15% harder.']
    },
    [1, 'Launch in inner Melbourne with an optimistic pitch on Asian trade, modern currency and opening Australia to the world.', 'Holt pitches modern trade and optimism', { s: { VIC: 1.1 }, r: { IN: 1.0, OUT: 0.5 }, m: 2 }, 'ECONOMY'],
    [4, 'Declare unreserved, unconditional backing for Washington in every global flashpoint during the debate.', 'Holt revives an all-the-way alliance line', ['d', 3, { o: 0.5, r: { OUT: 0.4 } }, { o: -1.1, r: { IN: -1.0 }, m: -2 }], 'NATIONAL_SECURITY'],
    ['Rebuilding Melbourne’s blue ribbon', 'Inner-Melbourne seats have drifted away to Labor, teals and the Greens. Your sunny, reformist brand is built for bayside suburbs.', 'ECONOMY', [
      E('Campaign on trade openness, small-business innovation and multicultural inclusion.', 'Holt campaigns on open trade and inclusion', { r: { IN: 0.9, OUT: 0.4 }, s: { VIC: 0.7 } }),
      E('Pair urban enterprise with a big regional export-infrastructure fund.', 'Holt balances city enterprise with regional exports', { o: 0.5, r: { RUR: 0.6 }, u: 3 }),
      G('Host a sunlit bayside rally reminding voters of the 1966 landslide.', 'Holt rallies bayside Melbourne', 'm', 2, { s: { VIC: 1.0 }, m: 2 }, { o: -0.4 })
    ]],
    ['Stepping out of Menzies’ shadow', 'Commentators ask whether your easygoing charm can hold a fractious modern Coalition together under fire.', [
      E('Point to your 1966 landslide, the biggest Coalition win of its era.', 'Holt points to his 1966 election record', { o: 0.4, m: 1 }),
      E('Lock in a united front with the Nationals and senior Liberals.', 'Holt projects quiet cabinet unity', { u: 5 }),
      E('Keep the tone upbeat and focused on jobs and trade.', 'Holt keeps the campaign optimistic', { r: { IN: 0.4, OUT: 0.3 } })
    ]],
    [
      'DECIMAL_LANDSLIDE', 'The 1966 Touch',
      'As Harold Holt, win Macnamara and deliver a Coalition majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r),
      '<path class="k" d="M3 15c2 0 2-2 4.5-2s2.5 2 4.5 2 2-2 4.5-2 2.5 2 4.5 2M7 10a5 5 0 0 1 10 0"/>',
      (st, r) => `Won Macnamara and delivered ${S(r, 'LNP')} Coalition seats.`, true
    ]
  );

  // No. 012: John McEwen (Nationals / LNP · Vault Legend)
  addVault(
    {
      id: 'john_mcewen', name: 'John McEwen', party: 'LNP', sb: 'Nationals', inc: false, cb: true, again: true, votes0: 40,
      mates: ['Doug Anthony', 'Robert Menzies'], deb: 2, pp: 3, unityAdj: 4,
      debTag: { ECONOMY: 1, ENERGY: 1 }, pos: { all: 0.75, r: { RUR: 1.4, PROV: 1.3 }, tag: { ECONOMY: 1.25 } }, pf: { on: 3 },
      neg: { all: 1.33, r: { IN: 1.4 } },
      plus: ['Black Jack authority', 'Debate skill 2; +4 unity; +3 Political Power a turn; rural +40% and provincial +30%; One Nation preferences +3.'],
      minus: ['Protectionist city clash', 'Inner-metro setbacks hit 40% harder. Country-party obstinacy: your gains land 25% weaker and setbacks hit 33% harder.']
    },
    [1, 'Launch in the Goulburn Valley vowing to protect Australian farms, local factories and regional towns from foreign dumping.', 'McEwen launches protectionist crusade in Victoria', { r: { RUR: 1.4, PROV: 1.0 }, s: { VIC: 0.9 }, m: 2 }, 'ECONOMY'],
    [2, 'Unveil a sweeping wall of tariffs on imported goods at the costings launch while city retailers panic.', 'McEwen proposes sweeping import tariffs', ['d', 4, { r: { RUR: 1.2, PROV: 0.9 }, n: { ONP: -0.7 } }, { o: -1.3, r: { IN: -1.3 }, pact: -10 }], 'ECONOMY'],
    ['The Coalition iron fist', 'Liberal free-traders in Sydney and Melbourne revolt over your industry subsidies and tariff shields.', 'ECONOMY', [
      E('Stand your ground on regional manufacturing while offering urban small-business tax cuts.', 'McEwen pairs regional shields with metro tax cuts', { r: { RUR: 0.9, OUT: 0.6 }, pact: 5 }),
      E('Launch a sovereign Australian industry development bank.', 'McEwen launches an industry development bank', { r: { PROV: 0.9, OUT: 0.6 }, m: 1 }),
      E('Dare the Liberals to break the Coalition and lose regional Australia.', 'McEwen stares down Liberal free-traders', { r: { RUR: 1.1 }, u: 4, pact: -10 })
    ]],
    ['The 23-day Prime Minister', 'Critics joke you only held The Lodge for three weeks in 1967 and never won it in your own right.', [
      E('Reply dryly that this time you intend to stay for the full three years.', 'McEwen vows a full term this time', { o: 0.5, m: 2 }),
      E('Remind voters you forged the Japan trade treaty that built modern Australia.', 'McEwen points to his trade-treaty legacy', { r: { RUR: 0.7, PROV: 0.5 } }),
      E('Put Liberal and Nationals ministers side by side on regional freight.', 'McEwen steadies the Coalition front', { pact: 6, u: 3 })
    ]],
    [
      'BLACK_JACK_MANDATE', 'More Than Three Weeks',
      'As John McEwen, win Nicholls and lead the Coalition to a majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r),
      '<path class="k" d="M12 20V5M12 8c-3 0-4.5-1.5-4.5-3.5 2 0 3.5 1 4.5 3.5zM12 12c3 0 4.5-1.5 4.5-3.5-2 0-3.5 1-4.5 3.5z"/>',
      (st, r) => `Won Nicholls and delivered ${S(r, 'LNP')} Coalition seats.`, true
    ]
  );

  // No. 013: Doug Anthony (Nationals / LNP · Vault Legend)
  addVault(
    {
      id: 'doug_anthony', name: 'Doug Anthony', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 40,
      mates: ['John McEwen', 'Malcolm Fraser'], deb: 2, pp: 3, unityAdj: 6, unityDrift: 0.5,
      debTag: { ENERGY: 1, ECONOMY: 1 }, pos: { all: 0.75, r: { RUR: 1.35, PROV: 1.25 }, s: { NSW: 1.25 } }, pf: { on: 3 },
      neg: { all: 1.33, r: { IN: 1.3 } },
      plus: ['Coalition architect', 'Debate skill 2; +6 unity (+0.5 a turn); +3 Political Power a turn; rural +35%, provincial and NSW +25%; One Nation preferences +3.'],
      minus: ['Inner-city distance', 'Inner-metro setbacks hit 30% harder. Junior-partner squeeze: your gains land 25% weaker and setbacks hit 33% harder.']
    },
    [1, 'Launch in Murwillumbah calling for practical energy security, regional exports and a rock-solid Coalition partnership.', 'Anthony launches Coalition unity pitch on the North Coast', { s: { NSW: 1.1 }, r: { RUR: 1.1, PROV: 0.8 }, pact: 6, m: 1 }, 'ENERGY'],
    [4, 'Back big resource exports in the debate without offering a single line for inner-city climate voters.', 'Anthony brushes off inner-city climate questions', ['d', 3, { r: { RUR: 1.0, PROV: 0.6 } }, { o: -1.0, r: { IN: -1.1 }, m: -2 }], 'CLIMATE'],
    ['Holding the two-party coalition together', 'Modern Nationals want louder independence while city Liberals fear losing teal seats. You mastered this balance for twelve years.', 'ECONOMY', [
      E('Draft a formal ten-point Coalition charter protecting both regional and urban priorities.', 'Anthony locks in a ten-point Coalition charter', { o: 0.5, r: { RUR: 0.6, OUT: 0.5 }, pact: 8, u: 4 }),
      E('Invest heavily in regional export corridors, ports and agricultural research.', 'Anthony funds export ports and farm R&D', { r: { RUR: 1.0, PROV: 0.7 } }),
      E('Target One Nation seats directly across northern NSW and Queensland.', 'Anthony pushes back against One Nation', { s: { NSW: 0.7, QLD: 0.6 }, n: { ONP: -0.7 } })
    ]],
    ['A political dynasty?', 'Opponents mock the return of a three-generation political name as proof the Nationals are stuck in the past.', [
      E('Say regional families trust people who actually know the land and stay the course.', 'Anthony turns family roots into trust', { r: { RUR: 0.6 }, s: { NSW: 0.5 } }),
      E('Put first-term Nationals and Liberals at the front of every press conference.', 'Anthony spotlights new-generation MPs', { u: 4, pact: 4 }),
      E('Keep the spotlight on fuel, freight and regional hospitals.', 'Anthony sticks to regional bread and butter', { r: { RUR: 0.5, PROV: 0.4 } })
    ]],
    [
      'RICHMOND_RETURN', 'Steward of the Coalition',
      'As Doug Anthony, win Richmond and deliver a Coalition majority with Coalition pact at 65 or higher.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && (st.pact || 0) >= 65,
      '<path class="k" d="M4.5 17.5h15M6.5 17.5V9.5h11v8M9.5 9.5V6.5h5v3M12 12v5.5"/>',
      (st, r) => `Won Richmond and delivered ${S(r, 'LNP')} Coalition seats (pact ${Math.round(st.pact || 0)}).`, true
    ]
  );

  // No. 014: Tim Fischer (Nationals / LNP · Vault Legend)
  addVault(
    {
      id: 'tim_fischer', name: 'Tim Fischer', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 40,
      mates: ['John Anderson', 'John Howard'], deb: 2, pp: 3, unityAdj: 6, unityDrift: 0.5,
      debTag: { ECONOMY: 1, COST_OF_LIVING: 1 }, pos: { all: 0.7, r: { RUR: 1.35, PROV: 1.3 } }, pf: { ind: 3 },
      neg: { all: 1.43, tag: { CRISIS: 1.2 } },
      plus: ['Two-Minute Tim', 'Debate skill 2; +6 unity (+0.5 a turn); +3 Political Power a turn; rural +35% and provincial +30%; teal preferences +3.'],
      minus: ['Rural flank test', 'Crisis setbacks hit 20% harder. Small-party ceiling: your gains land 30% weaker and setbacks hit 43% harder.']
    },
    [1, 'Launch on a regional train platform in Albury with an Akubra and a blueprint for fast rail, trade and country towns.', 'Fischer launches fast-rail campaign in Albury', { r: { RUR: 1.1, PROV: 1.1 }, s: { NSW: 0.8 }, pact: 6, m: 2 }, 'ECONOMY'],
    [3, 'Spend an entire mid-campaign media doorstop debating regional rail timetables while cost-of-living headlines roll on.', 'Fischer gets sidetracked on train timetables', ['m', 3, { r: { PROV: 0.8 }, m: 2 }, { o: -0.9, r: { OUT: -0.7 }, m: -2 }]],
    ['Standing up to populism in the bush', 'One Nation is surging across regional Queensland and NSW, attacking your past support for tough national gun laws.', 'NATIONAL_SECURITY', [
      E('Stand squarely behind public safety and tell country towns the Nationals fight for real results, not slogans.', 'Fischer stands firm on safety and delivery', { o: 0.6, r: { IN: 0.6, PROV: 0.6 }, pact: 6, m: 1 }),
      E('Unveil a $10 billion regional rail, mobile-tower and drought-proofing fund.', 'Fischer commits $10bn to regional infrastructure', { r: { RUR: 1.1, PROV: 0.8 }, ledger: 10 }),
      G('Ride the XPT across regional NSW holding two-minute whistle-stop rallies at every station.', 'Fischer’s whistle-stop train tour delights voters', 'm', 2, { s: { NSW: 1.0 }, r: { RUR: 1.0 }, m: 2 }, { o: -0.4 })
    ]],
    ['The 1996 firearm-law ads', 'Fringe groups flood regional radio attacking the 1996 gun buyback you backed as Deputy Prime Minister.', [
      E('Defend it without flinching: keeping Australians safe was the right call then and now.', 'Fischer defends the 1996 laws without flinching', { o: 0.5, r: { IN: 0.6, OUT: 0.4 }, m: 1 }),
      E('Point to your lifetime fighting for farmers, veterans and regional rail.', 'Fischer points to his regional record', { r: { RUR: 0.6, PROV: 0.5 } }),
      E('Stay relentlessly focused on regional exports and cheaper freight.', 'Fischer pivots to exports and freight', { r: { RUR: 0.4 } })
    ]],
    [
      'BOY_FROM_BOREE_CREEK', 'The Boy from Boree Creek',
      'As Tim Fischer, reclaim Farrer and deliver a Coalition majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r),
      '<path class="k" d="M4.5 15.5h15M6.5 15.5V8.5h11v7M8.5 15.5l-2 3.5M15.5 15.5l2 3.5M9.5 11.5h5"/>',
      (st, r) => `Won Farrer and delivered ${S(r, 'LNP')} Coalition seats.`, true
    ]
  );

  // No. 015: Joh Bjelke-Petersen (Nationals / LNP · Vault Legend)
  addVault(
    {
      id: 'joh_bjelke_petersen', name: 'Joh Bjelke-Petersen', party: 'LNP', sb: 'Nationals', inc: false, cb: true, votes0: 38,
      mates: ['Matt Canavan', 'Andrew Hastie'], deb: 2, pp: 3, unityAdj: -6, unityDrift: -0.5,
      debTag: { TAX: 1, ENERGY: 1 }, pos: { all: 0.95, s: { QLD: 1.45 }, r: { RUR: 1.35 }, tag: { TAX: 1.3 } }, pf: { on: 4 }, pfMinus: { ind: -3 },
      neg: { all: 1.05, r: { IN: 1.45 }, s: { VIC: 1.25 }, tag: { CRISIS: 1.3 } },
      plus: ['Joh for Canberra', 'Debate skill 2; +3 Political Power a turn; Queensland +45%, rural +35% and tax +30%; One Nation preferences +4.'],
      minus: ['Southern and Coalition chaos', 'Starts with 6 less unity (−0.5 a turn); inner-metro +45%, crisis +30% and Victoria +25%; teal preferences 3 points weaker. Gerrymander baggage: your gains land 5% weaker and setbacks hit 5% harder.']
    },
    [1, 'Launch in Kingaroy with a flat-25%-tax crusade, zero death duties and an all-out war on Canberra red tape.', 'Bjelke-Petersen launches flat-tax crusade from Kingaroy', { s: { QLD: 1.8 }, r: { RUR: 1.3, OUT: 0.6 }, n: { ONP: -1.0 }, m: 2 }, 'TAX'],
    [4, 'Tell journalists during the debate not to worry about the detail and feed them vague slogans.', 'Bjelke-Petersen’s “don’t you worry about that” backfires', ['m', 3, { s: { QLD: 1.2 }, m: 2 }, { o: -1.4, r: { IN: -1.3 }, s: { VIC: -1.1 }, m: -3 }]],
    ['The flat-tax storm', 'Economists and southern Liberals warn a 25% flat tax blows a hole in the budget and wrecks Coalition discipline.', 'TAX', [
      E('Go all in on the flat-tax pitch and dare Canberra economists to stop you.', 'Bjelke-Petersen doubles down on flat tax', { s: { QLD: 1.2 }, r: { RUR: 1.1 }, n: { ONP: -0.9 }, pact: -10, m: 2 }, 'tax-'),
      E('Keep the slogan, soften the thresholds and fund it through deep Canberra cuts.', 'Bjelke-Petersen trims the flat-tax costings', { o: 0.5, r: { OUT: 0.6 }, pact: 3 }),
      E('Shift focus to fast-tracking dams, coal mines and highways across northern Australia.', 'Bjelke-Petersen pitches mega-projects', { s: { QLD: 1.0 }, r: { RUR: 0.9, PROV: 0.6 } })
    ]],
    ['The Fitzgerald inquiry replay', 'Every television network runs archival specials on the Fitzgerald inquiry and 1980s Queensland politics.', [
      E('Dismiss it as southern media bias and hammer living costs and power bills.', 'Bjelke-Petersen blasts southern media bias', { s: { QLD: 0.7 }, r: { RUR: 0.6, IN: -0.6 } }),
      E('Promise a lean, transparent federal cabinet with strict conflict rules.', 'Bjelke-Petersen promises cabinet transparency', { o: 0.3, pact: 4 }),
      G('Take your campaign plane straight to five regional Queensland towns in one day.', 'Bjelke-Petersen’s five-town blitz dominates QLD', 'm', 2, { s: { QLD: 1.2 }, m: 2 }, { s: { VIC: -0.7, NSW: -0.5 } })
    ]],
    [
      'JOH_FOR_CANBERRA', 'Joh for Canberra',
      'As Joh Bjelke-Petersen, win Maranoa, take at least 24 Queensland seats and win a Coalition majority.',
      (st, r) => !!st.by && st.by.res >= 50 && maj(st, r) && ST(r, 'QLD', 'LNP') >= 24,
      '<path class="k" d="M3.5 14.5l17-5-4 6.5 2 3.5-5-2-4.5 2.5 1-4.5z"/>',
      (st, r) => `Won Maranoa and delivered ${S(r, 'LNP')} Coalition seats (${ST(r, 'QLD', 'LNP')} in QLD).`, true
    ]
  );

  // No. 016: Don Chipp (Australian Democrats · Secret Vault Legend · 1000 Dust · Majority Challenge)
  addVault(
    {
      id: 'don_chipp', name: 'Don Chipp', party: 'DEM', inc: true, cb: true, craftCost: 1000, secretVault: 'DEM',
      mates: ['Natasha Stott Despoja'], deb: 3, pp: 4, unity: 80, unityDrift: -0.5,
      debTag: { ECONOMY: 1, CLIMATE: 1 }, pos: { all: 1.05, tag: { ECONOMY: 1.25, COST_OF_LIVING: 1.2, TAX: 1.2 }, r: { IN: 1.28, OUT: 1.18 } },
      neg: { all: 0.95, tag: { CRISIS: 1.4 }, r: { RUR: 1.35 } },
      plus: ['Keep the bastards honest', '150-seat Democrats field; Debate skill 3; +4 Political Power a turn; economy, tax, cost-of-living and metro gains land harder. Balance-of-power broker’s brand: your gains land 5% harder and setbacks hit 5% softer.'],
      minus: ['By-election, then 76+', 'Hotham by-election first; unity drifts down 0.5 a turn; crisis and rural setbacks hit 35–40% harder.']
    },
    [1, 'Pack Melbourne Town Hall and relaunch the Australian Democrats nationwide with one promise: keep the bastards honest.', 'Chipp packs Melbourne Town Hall for national relaunch', { o: 2.6, s: { VIC: 2.4, SA: 2.0 }, r: { IN: 2.4, OUT: 1.8 }, m: 3 }, 'ECONOMY'],
    [4, 'Turn the leaders’ debate into a scathing roast of both major-party machines, daring voters to walk out on two-party politics.', 'Chipp tears into both major-party machines live', ['d', 3, { o: 2.8, n: { ALP: -1.4, LNP: -1.4 }, m: 3 }, { o: -1.5, r: { OUT: -1.3 }, m: -3 }]],
    ['The broad middle revolt', 'Disillusioned Liberal moderates and frustrated Labor voters are flooding Democrat town halls, but activists argue over whether to lean left or stay strictly centrist.', 'ECONOMY', [
      E('Hold the pragmatic centre: clean politics, small-business fairness and climate sanity.', 'Chipp plants the Democrats firmly in the centre', { o: 2.4, r: { IN: 2.0, OUT: 1.8 }, u: 6, m: 2 }),
      G('Challenge both the Prime Minister and Opposition Leader to sign an anti-corruption pledge live on air.', 'Chipp corners both major leaders on integrity', 'd', 2, { o: 2.8, n: { ALP: -1.1, LNP: -1.1 }, m: 3 }, { o: -1.0, m: -2 }),
      E('Let every Democrat branch ballot its own policy priorities to showcase grassroots democracy.', 'Democrats hold open membership policy ballots', { o: 1.7, r: { IN: 1.6 }, u: 4 })
    ]],
    null,
    [
      'KEEP_THE_BASTARDS_HONEST', 'Keep the Bastards Honest',
      'As Don Chipp, take the Australian Democrats from zero House seats to a 76-seat majority government.',
      (st, r) => S(r, 'DEM') >= 76,
      '<path class="k" d="M12 4v15.5M7.5 19.5h9M5 8h14M5 8l-2.5 5.5h5zM19 8l-2.5 5.5h5z"/>',
      (st, r) => `Don Chipp’s Australian Democrats shocked the nation with ${S(r, 'DEM')} seats and a majority government.`, true
    ]
  );

  // No. 017: Natasha Stott Despoja (Australian Democrats · Secret Vault Legend · 1000 Dust · Majority Challenge)
  addVault(
    {
      id: 'natasha_stott_despoja', name: 'Natasha Stott Despoja', party: 'DEM', inc: true, cb: true, craftCost: 1000, secretVault: 'DEM',
      mates: ['Don Chipp'], deb: 3, pp: 4, unity: 78, unityDrift: -0.5,
      debTag: { CLIMATE: 1, HEALTH: 1 }, pos: { tag: { CLIMATE: 1.3, HOUSING: 1.25 }, r: { IN: 1.35 }, s: { SA: 1.4 } },
      neg: { tag: { TAX: 1.4 }, r: { RUR: 1.35 } },
      plus: ['Next-generation Democrats', '150-seat Democrats field; Debate skill 3; +4 Political Power a turn; SA +40%, inner-metro +35% and climate +30%.'],
      minus: ['By-election, then 76+', 'Boothby by-election first; unity drifts down 0.5 a turn; tax and rural setbacks hit 35–40% harder.']
    },
    [1, 'Launch in Adelaide with students, young families and teal-belt defectors: paid parental leave, clean energy and truth in advertising.', 'Stott Despoja launches Democrats revival in Adelaide', { o: 2.6, s: { SA: 3.4, VIC: 1.8 }, r: { IN: 2.5, OUT: 1.6 }, m: 3 }, 'CLIMATE'],
    [2, 'Face a hostile press pack at the costings launch asking whether the Democrats would ever strike another GST-style deal.', 'Stott Despoja confronts the ghost of the 1999 GST deal', ['d', 3, { o: 2.5, r: { IN: 2.0, OUT: 1.4 }, m: 3 }, { o: -1.6, u: -6, m: -3 }], 'TAX'],
    ['The Doc Martens comeback', 'Social media lights up as young voters discover the Democrats’ record on HECS, paid parental leave and privacy, while old-guard critics warn of party splits.', 'HOUSING', [
      E('Unveil a flagship youth package: HECS relief, paid parental leave and renters’ rights.', 'Stott Despoja unveils flagship generational package', { o: 2.4, r: { IN: 2.2, OUT: 1.8 }, m: 2 }),
      G('Turn up on youth radio, podcasts and morning TV in a 48-hour media blitz.', 'Stott Despoja owns the youth and suburban media cycle', 'm', 2, { o: 2.7, r: { IN: 2.0, OUT: 1.6 }, m: 3 }, { o: -1.0, m: -2 }),
      E('Unite party branches with a clear binding rule against ever backing regressive taxes.', 'Democrats lock in an anti-GST-repeat charter', { o: 1.8, u: 8 })
    ]],
    null,
    [
      'DEMOCRAT_RENAISSANCE', 'The Centre Holds',
      'As Natasha Stott Despoja, take the Australian Democrats from zero House seats to a 76-seat majority government.',
      (st, r) => S(r, 'DEM') >= 76,
      '<path class="k" d="M12 3.5l2.4 5 5.6.8-4 3.9 1 5.5L12 16l-5 2.7 1-5.5-4-3.9 5.6-.8z"/>',
      (st, r) => `Natasha Stott Despoja’s Australian Democrats swept to ${S(r, 'DEM')} seats and majority government.`, true
    ]
  );

  // ---- Bespoke KAP Campaign Deck (6 events exclusively for Bob Katter's majority run)
  const kapCard = (id, tag, t, q, opts) => ({ id, party: 'KAP', tag, t, q, opts });
  C.cards.push(
    kapCard('KAP_BRADFIELD', 'ECONOMY', 'The revised Bradfield Scheme', 'Your flagship nation-building dream: turn the northern rivers inland to irrigate drought-proof farmland and build hydro power.', [
      E('Commit $30 billion to build Bradfield, rail lines and northern hydro, with no half measures.', 'Katter pledges full Bradfield Scheme build', { o: 1.8, s: { QLD: 2.8, NSW: 1.0 }, r: { RUR: 2.2, PROV: 1.6 }, m: 2, ledger: 14 }, 'spending+'),
      G('Pitch Bradfield as a national food-security and cost-of-living breakthrough to suburban voters.', 'Katter sells Bradfield to the suburbs', 'd', 2, { o: 2.4, r: { OUT: 1.8, PROV: 1.2 }, m: 2 }, { o: -0.8, m: -1 }),
      E('Start with a $5 billion Stage One irrigation corridor to keep costings tighter.', 'Katter scales Bradfield to Stage One', { o: 0.9, s: { QLD: 1.5 }, u: 3 })
    ]),
    kapCard('KAP_SUPERMARKETS', 'COST_OF_LIVING', 'Busting the supermarket duopoly', 'Farmers are paid pennies while families in the suburbs pay record grocery bills. Both majors hesitate to force divestiture.', [
      E('Promise forced divestiture powers and a 20% market-share cap on supermarket chains.', 'Katter vows to smash supermarket duopoly', { o: 2.2, r: { OUT: 2.0, PROV: 1.6, RUR: 1.5 }, m: 2 }),
      G('Stage a live checkout price protest outside Parliament House with farmers and suburban families.', 'Katter’s trolley protest dominates evening news', 'm', 2, { o: 2.6, r: { OUT: 2.2, IN: 0.8 }, m: 3 }, { o: -0.9, m: -2 }),
      E('Propose a mandatory farm-gate pricing code enforced by the ACCC.', 'Katter backs farm-gate pricing code', { o: 1.1, r: { RUR: 1.4 }, u: 3 })
    ]),
    kapCard('KAP_ETHANOL', 'ENERGY', 'Fuel security and an ethanol mandate', 'Petrol spikes past $2.30 a litre and refineries are scarce. You have fought for Australian-made ethanol and local refining for thirty years.', [
      E('Mandate E10 Australian biofuels and underwrite two sovereign fuel refineries.', 'Katter backs sovereign refineries and ethanol', { o: 1.9, r: { OUT: 1.6, RUR: 2.0, PROV: 1.4 }, m: 1 }, 'fossil+'),
      E('Slash fuel excise in half and cap wholesale electricity for manufacturers.', 'Katter promises half-price fuel excise', { o: 2.1, r: { OUT: 1.8, RUR: 1.5 }, ledger: 10 }),
      E('Focus on coal and hydro baseload power to drive power bills down.', 'Katter pushes coal and hydro baseload', { o: 1.5, r: { RUR: 1.6, PROV: 1.2, IN: -0.7 } }, 'fossil+')
    ]),
    kapCard('KAP_CANDIDATES', 'PREFS', 'Fielding 150 candidates nationwide', 'Going from one Queensland seat to a 76-seat majority requires credible local candidates in suburban Sydney, Melbourne, Perth and Adelaide.', [
      G('Recruit independent mayors, nurses, mechanics and ex-soldiers across all 150 seats.', 'KAP unveils grassroots 150-seat ticket', 'u', 65, { o: 2.6, r: { OUT: 2.0, PROV: 1.6, IN: 1.0 }, m: 2, pp: -10 }, { o: -0.9, u: -8, m: -2 }),
      E('Focus your best candidates on regional Australia and the outer mortgage belts.', 'KAP targets the bush and outer suburbs', { o: 1.8, r: { RUR: 2.0, OUT: 1.6, PROV: 1.4 } }),
      E('Strike preference swaps with disaffected independents and One Nation branches.', 'KAP brokers populist preference pact', { o: 1.4, n: { LNP: -1.0, ONP: -0.8 }, u: -4 })
    ]),
    kapCard('KAP_TARIFFS', 'ECONOMY', 'Make it here again', 'Australian manufacturing is at historic lows. Economists warn tariffs raise prices; blue-collar towns cheer the fightback.', [
      E('Bring back strategic tariffs and a Commonwealth Development Bank for Australian factories.', 'Katter backs tariffs and a national development bank', { o: 2.0, r: { OUT: 1.8, PROV: 2.0, RUR: 1.4, IN: -0.5 }, m: 2 }),
      E('Mandate 75% Australian content on every federal rail, road and defence contract.', 'Katter demands 75% Australian-made contracts', { o: 1.7, r: { OUT: 1.5, PROV: 1.5 }, u: 4 }),
      E('Offer tax holidays to manufacturers relocating to regional hubs.', 'Katter pitches regional factory zones', { o: 1.2, r: { PROV: 1.4, RUR: 1.2 } })
    ]),
    kapCard('KAP_NORTHQLD', 'COST_OF_LIVING', 'The Canberra establishment hits back', 'Both Labor and the Coalition run coordinated ads warning a Katter government would spark economic chaos and wreck interest rates.', [
      G('Go on national prime-time and brand both majors “two heads of the same Canberra beast”.', 'Katter’s prime-time blitz shakes both majors', 'd', 2, { o: 2.5, n: { ALP: -1.2, LNP: -1.2 }, m: 3 }, { o: -1.2, m: -2 }),
      E('Release a full Commonwealth Bank and resource-royalty funding sheet.', 'KAP answers critics with royalty costings', { o: 1.6, r: { OUT: 1.2, IN: 0.6 }, u: 4 }),
      E('Rally 10,000 supporters in Townsville and broadcast it nationwide.', 'Townsville mega-rally broadcasts nationwide', { s: { QLD: 3.0 }, o: 1.3, m: 2 })
    ])
  );

  // ---- Bespoke Australian Democrats Campaign Deck (6 events exclusively for DEM majority runs)
  const demCard = (id, tag, t, q, opts) => ({ id, party: 'DEM', tag, t, q, opts });
  C.cards.push(
    demCard('DEM_BASTARDS', 'CRISIS', 'Truth in political advertising', 'Attack ads full of misleading claims saturate television and social media. Neither major party wants strict truth-in-advertising laws with real penalties.', [
      E('Make legally enforceable truth-in-advertising and real-time donation caps your number-one bill.', 'Democrats champion binding truth-in-advertising laws', { o: 2.4, r: { IN: 2.2, OUT: 1.8, PROV: 1.4 }, m: 2 }),
      G('Publish an open live tracker debunking both major parties’ ads every evening.', 'Democrats’ live ad-check goes viral nationwide', 'd', 2, { o: 2.8, n: { ALP: -1.2, LNP: -1.2 }, m: 3 }, { o: -1.0, m: -2 }),
      E('Demand public hearings and expanded powers for the National Anti-Corruption Commission.', 'Democrats push public anti-corruption hearings', { o: 1.8, r: { IN: 1.6, OUT: 1.2 }, u: 4 })
    ]),
    demCard('DEM_GST', 'TAX', 'Rewriting the tax bargain', 'Voters want genuine tax reform that eases bracket creep and funds hospitals without hurting low-income families.', [
      E('Pitch a clean tax-reform package: close corporate loopholes, cut income tax and keep essentials GST-free.', 'Democrats pitch fair tax reform with GST-free essentials', { o: 2.3, r: { IN: 2.0, OUT: 2.0, PROV: 1.4 }, m: 2 }),
      E('Use multinational resource royalties to wipe student debt and fund dental in Medicare.', 'Democrats fund dental and HECS relief from royalties', { o: 2.1, r: { IN: 2.2, OUT: 1.5 }, ledger: 10 }),
      E('Commit to a Productivity Commission tax summit before any change to rates.', 'Democrats promise an independent tax summit', { o: 1.4, u: 5 })
    ]),
    demCard('DEM_SENATE', 'ECONOMY', 'Beyond the Senate watchdog', 'Commentators say the Democrats were built to hold the balance of power in the Senate, not to run Treasury and Defence from the House.', [
      G('Unveil a full shadow ministry of respected economists, doctors, mayors and ex-diplomats.', 'Democrats unveil credible shadow cabinet', 'u', 65, { o: 2.8, r: { IN: 2.2, OUT: 2.0, PROV: 1.5 }, m: 2, pp: -10 }, { o: -1.0, u: -6, m: -2 }),
      E('Publish fully costed Parliamentary Budget Office figures two weeks early.', 'Democrats release early PBO costings', { o: 2.0, r: { IN: 1.8, OUT: 1.6 }, u: 4 }),
      E('Campaign openly as the grown-up governing centre that ends Canberra gridlock.', 'Democrats campaign as the governing centre', { o: 1.8, n: { ALP: -0.9, LNP: -0.9 }, m: 2 })
    ]),
    demCard('DEM_CLIMATE', 'CLIMATE', 'Clean energy without the culture war', 'Suburban families want lower power bills and credible climate action, but are exhausted by twenty years of Canberra energy brawls.', [
      E('Back household battery rebates, transmission investment and a predictable industrial carbon budget.', 'Democrats back household batteries and grid certainty', { o: 2.3, r: { IN: 2.2, OUT: 2.0, PROV: 1.5 }, m: 2 }),
      E('Pair rapid renewables with regional clean-manufacturing grants for coal and gas towns.', 'Democrats back clean-industry transition hubs', { o: 2.0, r: { PROV: 2.0, RUR: 1.6, IN: 1.4 } }),
      E('Legislate independent climate advice that neither major party can bury.', 'Democrats legislate independent climate reporting', { o: 1.6, r: { IN: 1.8 }, u: 3 })
    ]),
    demCard('DEM_CANDIDATES', 'PREFS', 'A 150-seat suburban and regional ticket', 'Winning 76 House seats from zero requires convincing teal voters, moderate Liberals and swing Labor suburbs to put a Democrat number one.', [
      E('Recruit local doctors, teachers, engineers and small-business owners across all 150 electorates.', 'Democrats field community ticket in all 150 seats', { o: 2.4, r: { IN: 2.0, OUT: 2.0, PROV: 1.6 }, m: 2 }),
      E('Coordinate open preference flows with community independents across metro Australia.', 'Democrats and independents align suburban preferences', { o: 2.0, n: { LNP: -1.2, ALP: -0.8 }, r: { IN: 2.2 } }),
      E('Concentrate your ground war in Adelaide, Melbourne, Sydney and Brisbane marginals.', 'Democrats blitz metro capital marginals', { s: { SA: 2.6, VIC: 2.0, NSW: 1.8, QLD: 1.6 }, o: 1.6 })
    ]),
    demCard('DEM_CENTRE', 'COST_OF_LIVING', 'The two-party machine strikes back', 'Both Labor and the Coalition warn that voting Democrat will cause chaos and split the vote in marginal seats.', [
      G('Go on prime-time television and ask Australians if the last twenty years of two-party politics felt stable.', 'Democrats flip the stability attack live on air', 'd', 2, { o: 2.7, n: { ALP: -1.3, LNP: -1.3 }, m: 3 }, { o: -1.1, m: -2 }),
      E('Point to preferential voting: voters can put Democrats first without wasting a single vote.', 'Democrats educate voters on preferential voting', { o: 2.1, r: { OUT: 1.8, IN: 1.8 }, u: 4 }),
      E('Stage simultaneous town halls in Adelaide, Melbourne, Sydney and Perth.', 'Four-city Democrats town-hall blitz hits the news', { s: { SA: 2.0, VIC: 1.6, NSW: 1.6, WA: 1.6 }, o: 1.5, m: 2 })
    ])
  );

  // ---- Bespoke KAP Political Power Decisions (essential levers for the hard 76-seat Majority quest)
  C.decisions.push(
    {
      id: 'DEC_KAP_NATIONAL_FIELD', n: '150-seat grassroots blitz', party: 'KAP', cost: 25, cd: 3, max: 4,
      d: 'Flood outer suburbs and provincial towns with KAP volunteers and local candidates: big national and suburban lift.',
      e: { o: 2.4, r: { OUT: 1.8, PROV: 1.6 }, m: 1, sta: -6 }
    },
    {
      id: 'DEC_KAP_BRADFIELD', n: 'Nation-building media tour', party: 'KAP', cost: 30, cd: 4, max: 3,
      d: 'Tour the Bradfield Scheme, supermarket divestiture and Australian manufacturing pitch on national talkback.',
      e: { o: 2.8, r: { RUR: 2.0, OUT: 1.4 }, s: { QLD: 2.0, NSW: 1.2, VIC: 1.0 }, m: 2 }
    },
    {
      id: 'DEC_KAP_BUSH_BLITZ', n: 'Akubra convoy and preference drive', party: 'KAP', cost: 20, cd: 3, max: 3,
      d: 'Rally regional halls from Kennedy to Tasmania, stealing disaffected voters straight off the Coalition and One Nation.',
      e: { o: 1.8, n: { LNP: -1.2, ONP: -1.4 }, r: { RUR: 2.2 }, u: 4 }
    },
    // ---- Bespoke DEM Political Power Decisions (essential levers for the secret 76-seat Democrats quest)
    {
      id: 'DEC_DEM_FIELD', n: '150-seat suburban revival blitz', party: 'DEM', cost: 25, cd: 3, max: 4,
      d: 'Deploy Democrat volunteers and community candidates across every capital city and provincial hub.',
      e: { o: 2.5, r: { IN: 2.0, OUT: 1.8, PROV: 1.4 }, m: 1, sta: -6 }
    },
    {
      id: 'DEC_DEM_WATCHDOG', n: 'Keep Them Honest media tour', party: 'DEM', cost: 30, cd: 4, max: 3,
      d: 'Hammer integrity, truth in advertising and practical tax reform across national TV and town halls.',
      e: { o: 2.9, r: { IN: 2.0, OUT: 1.6 }, s: { SA: 2.2, VIC: 1.6, NSW: 1.4 }, m: 2 }
    },
    {
      id: 'DEC_DEM_MODERATES', n: 'Centre-ground preference drive', party: 'DEM', cost: 20, cd: 3, max: 3,
      d: 'Win over disillusioned Liberal moderates, swinging Labor suburbs and teal voters directly.',
      e: { o: 2.0, n: { ALP: -1.3, LNP: -1.4 }, r: { IN: 1.8, OUT: 1.4 }, u: 4 }
    }
  );

  // ---- By-election seats for comeback Vault Legends (Bob Katter starts straight in Campaign Mode as sitting member for Kennedy)
  C.byElect = C.byElect || {};
  Object.assign(C.byElect, {
    paul_keating: ['Blaxland', 'NSW', 'h'],
    john_howard: ['Bennelong', 'NSW', 'c'],
    gough_whitlam: ['Werriwa', 'NSW', 'h'],
    robert_menzies: ['Kooyong', 'VIC', 'c'],
    bob_hawke: ['Wills', 'VIC', 'h'],
    john_curtin: ['Fremantle', 'WA', 'h'],
    ben_chifley: ['Macquarie', 'NSW', 'h'],
    malcolm_fraser: ['Wannon', 'VIC', 'h'],
    john_gorton: ['Goldstein', 'VIC', 'h'],
    harold_holt: ['Macnamara', 'VIC', 'c'],
    john_mcewen: ['Nicholls', 'VIC', 'h'],
    doug_anthony: ['Richmond', 'NSW', 'c'],
    tim_fischer: ['Farrer', 'NSW', 'c'],
    joh_bjelke_petersen: ['Maranoa', 'QLD', 'h'],
    don_chipp: ['Hotham', 'VIC', 'c'],
    natasha_stott_despoja: ['Boothby', 'SA', 'c']
  });

  // ---- Attach Vault Leaders, Milestone LO answers, Comeback Spill cands, and Honours
  C.leaders.push(...VAULT_LEADERS);

  VAULT_LO.forEach(o => { o.lo = o.only + ':m' + o.mile; });
  if (!(window.CAMPAIGN_TUNE || {}).noLO) {
    C.cards.forEach(c => {
      VAULT_LO.forEach(o => {
        if (c.mile === o.mile) {
          const { mile, ...opt } = o;
          c.opts.push({ tag: 'GENERAL', ...opt });
        }
      });
    });
  }
  const seenLO = {};
  (C.LO || []).forEach(o => { if (o.lo) seenLO[o.lo] = o; });
  VAULT_LO.forEach(o => { if (o.lo && !seenLO[o.lo]) seenLO[o.lo] = o; });
  C.LO = Object.values(seenLO);

  // Register historic Vault Legends into ALP / LIB / NAT comeback spill decks
  (C.spill || []).forEach(sp => {
    if (/^ALP_CB_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      ['paul_keating', 'gough_whitlam', 'bob_hawke', 'john_curtin', 'ben_chifley'].forEach(id => {
        if (!sp.cands.includes(id)) sp.cands.push(id);
      });
    }
    if (/^LIB_CB_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      ['john_howard', 'robert_menzies', 'malcolm_fraser', 'john_gorton', 'harold_holt'].forEach(id => {
        if (!sp.cands.includes(id)) sp.cands.push(id);
      });
    }
    if (/^NAT_SPILL_/.test(sp.id) && Array.isArray(sp.cands)) {
      ['john_mcewen', 'doug_anthony', 'tim_fischer', 'joh_bjelke_petersen'].forEach(id => {
        if (!sp.cands.includes(id)) sp.cands.push(id);
      });
    }
  });

  // Push Vault Honours so campaign-achievements.js includes them automatically
  C.extraAch = C.extraAch || [];
  C.extraAch.push(...VAULT_ACH);

  // ---- Tier-list benchmark entries for all Vault Legends (used in Comparator & Dossier)
  if (window.TIERLIST && Array.isArray(window.TIERLIST.leaders)) {
    const addTL = entry => {
      if (!window.TIERLIST.leaders.some(x => x.id === entry.id)) window.TIERLIST.leaders.push(entry);
    };
    addTL({"id":"paul_keating","name":"Paul Keating","party":"ALP","pn":"Labor","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"assets/img/members/paul-keating.jpg","score":1.3,"grade":"B","typ":"Lost government","top":"Landslide re-election","win":21,"fail":0,"seatsR":56,"seatsB":95,"rand":0.6,"best":2.6,"seatsBc":95,"seatsRc":58,"why":"Steady (2 of 6): strong\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 5 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 24 of 24 by-elections; won 24 of 24 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"john_howard","name":"John Howard","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"assets/img/members/john-howard.jpg","score":1.43,"grade":"A","typ":"Minority Coalition","top":"Blue-ribbon wave","win":8,"fail":17,"seatsR":40,"seatsB":98,"rand":0.58,"best":3,"seatsBc":98,"seatsRc":48,"why":"Easy (1 of 6): strongest pick\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 2 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 20 of 24 by-elections; won 20 of 20 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"gough_whitlam","name":"Gough Whitlam","party":"ALP","pn":"Labor","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"assets/img/members/gough-whitlam.jpg","score":1.43,"grade":"A","typ":"Majority government","top":"Landslide re-election","win":33,"fail":13,"seatsR":51,"seatsB":97,"rand":0.69,"best":2.8,"seatsBc":97,"seatsRc":65,"why":"Easy (1 of 6): strongest pick\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 8 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 22 of 24 by-elections; won 21 of 22 leadership spills reached.\nMid-campaign spill: rolled in 2 of 24 runs."});
    addTL({"id":"robert_menzies","name":"Robert Menzies","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"assets/img/members/robert-menzies.jpg","score":1.13,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":0,"seatsR":31,"seatsB":90,"rand":0.13,"best":3,"seatsBc":90,"seatsRc":31,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 24 of 24 by-elections; won 24 of 24 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"bob_katter","name":"Bob Katter","party":"KAP","pn":"Katter's Australian Party","cb":false,"fresh":false,"by":false,"spill":false,"vault":true,"ph":"assets/img/members/bob-katter.jpg","score":0.63,"grade":"E","typ":"Still just Kennedy","top":"Majority government","win":0,"fail":0,"seatsR":1,"seatsB":44,"rand":0,"best":1.8,"seatsBc":44,"seatsRc":1,"why":"Hard (5 of 6)\nSuccess means 25 or more seats, or balance of power with 12+.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 4 of 5.\nPre-campaign gate: starts directly in the campaign (no by-election or spill).\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"bob_hawke","name":"Bob Hawke","party":"ALP","pn":"Labor","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.84,"grade":"A","typ":"Majority government","top":"Landslide re-election","win":50,"fail":8,"seatsR":68,"seatsB":103,"rand":1.21,"best":3,"seatsBc":103,"seatsRc":74,"why":"Easy (1 of 6): strongest pick\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 12 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 22 of 24 by-elections; won 22 of 22 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"john_curtin","name":"John Curtin","party":"ALP","pn":"Labor","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.56,"grade":"A","typ":"Majority government","top":"Landslide re-election","win":38,"fail":17,"seatsR":59,"seatsB":98,"rand":1,"best":2.6,"seatsBc":98,"seatsRc":70,"why":"Easy (1 of 6): strongest pick\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 9 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 20 of 24 by-elections; won 20 of 20 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"ben_chifley","name":"Ben Chifley","party":"ALP","pn":"Labor","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.52,"grade":"A","typ":"Lost government","top":"Landslide re-election","win":29,"fail":4,"seatsR":59,"seatsB":102,"rand":0.73,"best":3,"seatsBc":102,"seatsRc":61,"why":"Easy (1 of 6): strongest pick\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 7 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 23 of 24 by-elections; won 23 of 23 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"malcolm_fraser","name":"Malcolm Fraser","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.13,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":4,"seatsR":27,"seatsB":88,"rand":0.23,"best":2.8,"seatsBc":88,"seatsRc":28,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 24 of 24 by-elections; won 23 of 24 leadership spills reached.\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"john_gorton","name":"John Gorton","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.01,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":8,"seatsR":12,"seatsB":98,"rand":-0.06,"best":3,"seatsBc":98,"seatsRc":14,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 24 of 24 by-elections; won 22 of 24 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"harold_holt","name":"Harold Holt","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":0.95,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":21,"seatsR":18,"seatsB":92,"rand":-0.04,"best":2.8,"seatsBc":92,"seatsRc":24,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 19 of 24 by-elections; won 19 of 19 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"john_mcewen","name":"John McEwen","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.28,"grade":"B","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":0,"seatsR":34,"seatsB":108,"rand":0.35,"best":3,"seatsBc":108,"seatsRc":36,"why":"Steady (2 of 6): strong\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 24 of 24 by-elections; won 24 of 24 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"doug_anthony","name":"Doug Anthony","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.16,"grade":"B","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":21,"seatsR":29,"seatsB":101,"rand":0.17,"best":3,"seatsBc":101,"seatsRc":39,"why":"Steady (2 of 6): strong\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 19 of 24 by-elections; won 19 of 19 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"tim_fischer","name":"Tim Fischer","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":1.13,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":21,"seatsR":25,"seatsB":102,"rand":0.13,"best":3,"seatsBc":102,"seatsRc":34,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 19 of 24 by-elections; won 19 of 19 leadership spills reached.\nMid-campaign spill: rolled in 1 of 24 runs."});
    addTL({"id":"joh_bjelke_petersen","name":"Joh Bjelke-Petersen","party":"LNP","pn":"Coalition","cb":true,"fresh":false,"by":true,"spill":true,"vault":true,"ph":"","score":0.98,"grade":"C","typ":"Opposition stagnation","top":"Blue-ribbon wave","win":0,"fail":13,"seatsR":16,"seatsB":86,"rand":0,"best":2.8,"seatsBc":86,"seatsRc":21,"why":"Fair (3 of 6): a real contest\nSuccess means a majority, 76+ seats.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gates: won 21 of 24 by-elections; won 21 of 21 leadership spills reached.\nMid-campaign spill: rolled in 3 of 24 runs."});
    addTL({"id":"don_chipp","name":"Don Chipp","party":"DEM","pn":"Australian Democrats","cb":true,"fresh":false,"by":true,"spill":false,"vault":true,"secretVault":"DEM","ph":"","score":0.67,"grade":"D","typ":"Still outside the House","top":"Balance of power","win":0,"fail":8,"seatsR":0,"seatsB":52,"rand":-0.04,"best":2,"seatsBc":52,"seatsRc":0,"why":"Tough (4 of 6)\nSuccess means 25 or more seats, or balance of power with 8+.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gate: won 22 of 24 by-elections (no leadership spill).\nMid-campaign spill: rolled in 0 of 24 runs."});
    addTL({"id":"natasha_stott_despoja","name":"Natasha Stott Despoja","party":"DEM","pn":"Australian Democrats","cb":true,"fresh":false,"by":true,"spill":false,"vault":true,"secretVault":"DEM","ph":"","score":0.67,"grade":"D","typ":"Still outside the House","top":"Balance of power","win":0,"fail":8,"seatsR":0,"seatsB":43,"rand":-0.04,"best":2,"seatsBc":43,"seatsRc":0,"why":"Tough (4 of 6)\nSuccess means 25 or more seats, or balance of power with 8+.\nSub-optimal selections succeeded in 0 of 24 runs; optimal selections in 5 of 5.\nPre-campaign gate: won 22 of 24 by-elections (no leadership spill).\nMid-campaign spill: rolled in 0 of 24 runs."});
  }
})();
