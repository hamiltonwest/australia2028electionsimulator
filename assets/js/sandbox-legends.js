(() => {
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

})();
