/* Fictional presidential scenarios. Keep the historical series separate. */
(function (US) {
'use strict';
const fields = [
  [['JD Vance','OH'], ['Marco Rubio','FL'], ['Nikki Haley','SC'], ['Ron DeSantis','FL'], ['Glenn Youngkin','VA'], ['Brian Kemp','GA']],
  [['Gavin Newsom','CA'], ['Gretchen Whitmer','MI'], ['Josh Shapiro','PA'], ['Andy Beshear','KY'], ['Pete Buttigieg','MI'], ['JB Pritzker','IL']]
];
// Offices on the assumed November 2028 timeline, shared by both ticket positions.
const offices = new Map([
  ['JD Vance','50th Vice President'],
  ['Marco Rubio','Secretary of State'],
  ['Nikki Haley','Former U.S. Ambassador to the United Nations'],
  ['Ron DeSantis','Former Governor of Florida'],
  ['Glenn Youngkin','Former Governor of Virginia'],
  ['Brian Kemp','Former Governor of Georgia'],
  ['Gavin Newsom','Former Governor of California'],
  ['Gretchen Whitmer','Former Governor of Michigan'],
  ['Josh Shapiro','Governor of Pennsylvania'],
  ['Andy Beshear','Former Governor of Kentucky'],
  ['Pete Buttigieg','Former Secretary of Transportation'],
  ['JB Pritzker','Governor of Illinois']
]);
function person(name) {
  const key = String(name).replace(/\./g, '').replace(/\s+/g, ' ').trim().toLowerCase();
  const entry = fields.flat().find(([n]) => n.toLowerCase() === key);
  if (!entry) return null;
  return {role:offices.get(entry[0]), home:US.states[entry[1]].name};
}
const link = name => name.replace(/ /g, '_');
function nominate(i, index, mateIndex) {
  const field = fields[i], [name, state] = field[index];
  const home = US.states[state].name;
  while (field[mateIndex][1] === state) mateIndex = (mateIndex + 1) % field.length;
  const running = field[mateIndex][0];
  return {name, link:link(name), img:'wp:' + link(name), home, homeLink:link(home), mate:running, mateLink:link(running)};
}
// 2020 Census, https://en.wikipedia.org/wiki/Urbanization_in_the_United_States
const urban = {AL:57.7, AK:64.9, AZ:89.3, AR:55.5, CA:94.2, CO:86, CT:86.3, DE:82.6, DC:100.0, FL:91.5, GA:74.1, HI:86.1, ID:69.2, IL:86.9, IN:71.2, IA:63.2, KS:72.3, KY:58.7, LA:71.5, ME:38.6, MD:85.6, MA:91.3, MI:73.5, MN:71.9, MS:46.3, MO:69.5, MT:53.4, NE:73.0, NV:94.1, NH:58.3, NJ:93.8, NM:74.5, NY:87.4, NC:66.7, ND:61.0, OH:76.3, OK:64.6, OR:80.5, PA:76.5, RI:91.1, SC:67.9, SD:57.2, TN:66.2, TX:83.7, UT:89.8, VT:35.1, VA:75.6, WA:83.4, WV:44.6, WI:67.1, WY:62.0};
const regions = ['ME NH VT MA RI CT NY NJ PA','OH IN IL MI WI','MN IA MO ND SD NE KS',
  'DE MD DC VA WV NC SC GA FL','KY TN AL MS','AR LA OK TX','MT ID WY CO NM AZ UT NV','WA OR CA AK HI'];
const region = key => regions.findIndex(r => r.split(' ').includes(key));
// Fictional ratings in field order. Ideology, popularity, campaigning, regional appeal, urban appeal.
const ratings = [
  [[-7,0,1,3,-3],[-5,1,1,2,1],[-3,0,0,1,2],[-8,-1,1,2,-1],[-4,1,0,2,1],[-6,1,1,3,-1]],
  [[8,-1,2,2,3],[5,1,1,3,0],[4,1,1,2,0],[2,1,0,3,-3],[5,0,2,1,2],[7,0,1,2,1]]
];
// Dated starting values. GDP is the annualised quarterly growth rate.
// UF Election Lab voting-eligible turnout and 2026 House votes outside the two major parties.
const house2026 = {total:119851942, dem:67260538, rep:50318121};
const otherShare = 100 * (house2026.total - house2026.dem - house2026.rep) / house2026.total;
// 2026 House district results and Cook PVI, retrieved 16 Dec 2026:
// https://en.wikipedia.org/wiki/2026_United_States_House_of_Representatives_elections
// [median Democratic two-party share minus (50 + signed D PVI), district count].
// Include races with both parties and >=85% combined. The 413-district median
// is +6.76. Subtract the common wave and shrink small samples toward zero.
const houseLean = {
  AL:[9.50,7],
  AZ:[7.15,8],
  AR:[5.62,4],
  CA:[6.15,42],
  CO:[6.51,8],
  CT:[5.22,5],
  DE:[6.36,1],
  FL:[4.80,27],
  GA:[6.50,14],
  HI:[8.66,2],
  ID:[4.92,2],
  IL:[8.00,17],
  IN:[10.75,9],
  IA:[6.03,4],
  KS:[7.17,4],
  KY:[9.26,6],
  LA:[4.89,4],
  ME:[4.10,2],
  MD:[5.12,8],
  MA:[5.77,5],
  MI:[4.01,13],
  MN:[4.05,8],
  MS:[8.41,4],
  MO:[7.46,8],
  MT:[3.87,2],
  NE:[4.50,3],
  NV:[9.87,4],
  NH:[6.63,2],
  NJ:[8.78,11],
  NM:[8.70,3],
  NY:[5.58,26],
  NC:[9.07,14],
  ND:[6.98,1],
  OH:[6.50,15],
  OK:[8.33,5],
  OR:[1.98,6],
  PA:[7.40,16],
  RI:[8.73,2],
  SC:[6.49,7],
  SD:[1.00,1],
  TN:[9.10,9],
  TX:[8.15,38],
  UT:[10.52,4],
  VT:[0.85,1],
  VA:[6.78,11],
  WA:[4.31,10],
  WV:[11.77,2],
  WI:[3.95,7],
  WY:[11.20,1],
};
const districtLean = {'ME-01':5, 'ME-02':3.2, 'NE-01':4.5, 'NE-02':5.32, 'NE-03':-1.02};
const signal = ([value,n]) => Math.max(-4, Math.min(4,(value - 6.76)*n/(n+2)));
const entries = Object.entries(houseLean);
const weighted = entries.reduce((a,[k,x]) => a + signal(x)*Number(US.e2024.map.states[k].total),0);
const centre = weighted / entries.reduce((a,[k]) => a + Number(US.e2024.map.states[k].total),0);
US.midtermLean = (key, weight) => {
  const state = houseLean[key.slice(0,2)];
  if (!state) return 0;
  let shift = signal(state) - centre;
  if (districtLean[key] != null) shift += .25 * (districtLean[key] - state[0]);
  return Math.max(-1.5,Math.min(1.5,shift * weight / 100));
};
const defaults = {version:3, environment:0, economy:4.3, approval:37.9, turnout:48.8, others:+otherShare.toFixed(1),
  volatility:0, midterm:25, rural:0, suburban:0, city:0, effects:true, ratings, locks:{}};
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
function strength(i, j, key, options) {
  const home = fields[i][j][1], [ideology,popularity,campaign,regional,metro] = options.ratings[i][j];
  const urbanity = (urban[key] - 80) / 40;
  return .35 * popularity + .22 * campaign - .12 * (Math.abs(ideology) - 5)
    + .45 * metro * urbanity + (home === key ? 2 : 0) + (region(home) === region(key) ? .45 * regional : 0);
}
function generate(seed = Math.floor(Math.random() * 4294967296), settings = {}) {
  let n = seed;
  // Mulberry32 gives reproducible draws even for neighbouring seeds.
  const random = () => {
    let t = n = (n + 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const noise = () => random() + random() - 1;
  const d = US.buildElection('2024');
  // Null settings replay profiles created before the configurable generator.
  const legacy = settings === null;
  const o = JSON.parse(JSON.stringify({...defaults, ...settings}));
  if (legacy) Object.assign(o,{economy:0,approval:45,volatility:100});
  const previous = legacy || settings?.version === 1;
  const volatility = o.volatility / 100;
  const turnoutDraw = noise(), nationalDraw = noise();
  const turnout = previous && !o.locks.turnout ? +(64.3 + 4 * turnoutDraw * volatility).toFixed(1) : o.turnout;
  o.turnout = turnout;
  // https://en.wikipedia.org/wiki/2026_United_States_House_of_Representatives_elections
  const house = house2026.dem / (house2026.dem + house2026.rep), base = 75017613 / (75017613 + 77302580);
  const economyEffect = previous ? .75 * o.economy : .35 * (o.economy - 2);
  const national = o.midterm / 100 * (house - base) + .055 * nationalDraw * volatility
    + (o.environment - economyEffect - .12 * (o.approval - 45)) / 100;
  const simulation = {seed, population:0, swing:+(national * 100).toFixed(2)};
  if (!legacy) simulation.options = o;
  Object.assign(d, {simulation, year:'2028', votesSeeded:3, title:US.electionTitle('2028'),
    date:'November 7, 2028', prev:US.L('2024','2024_United_States_presidential_election'),
    next:US.L('2032','2032_United_States_presidential_election'), polls:US.L('Opinion&nbsp;polls','Nationwide_opinion_polling_for_the_2028_United_States_presidential_election'), turnout:String(turnout), turnoutSwing:(turnout - 64.3).toFixed(1),
    before:{name:'Donald Trump', link:'Donald_Trump', pty:{party:'rep'}}, after:{name:'', pty:{party:''}}});
  d.candidates = fields.map((field, i) => {
    const pick = () => Math.floor(random() * field.length);
    const a = pick(), b = pick(), n = 'nom' + i, m = 'mate' + i;
    o[n] = o.locks[n] ? o[n] : a;
    o[m] = o.locks[m] ? o[m] : b;
    const adjust = o.locks[m] && !o.locks[n] ? n : m;
    while (field[o[n]][1] === field[o[m]][1]) o[adjust] = (o[adjust] + 1) % field.length;
    return {id:'c' + (i + 1), pty:{party:i ? 'dem' : 'rep', color:''}, ...nominate(i, o[n], o[m])};
  });
  const regional = legacy ? [] : regions.map(() => .018 * volatility * noise());
  const prior = US.buildElection('2020').map.states;
  function local(key, share) {
    if (legacy) return 0;
    const v = prior[key].votes, trend = share - +v.c1 / (+v.c1 + +v.c2);
    const ticket = i => strength(i, o['nom'+i], key, o) + .3 * strength(i, o['mate'+i], key, o);
    // Three approximate bands, not separate counts of city and suburban residents.
    const density = clamp((urban[key] - 75) / 20, -1, 1);
    const demographic = (1 - Math.abs(density)) * o.suburban + Math.abs(density) * (density < 0 ? o.rural : o.city);
    return regional[region(key)] + .2 * (trend + .03) +
      (demographic + (o.effects ? ticket(1) - ticket(0) : 0)) / 100;
  }
  let total = 0, red = 0, blue = 0;
  for (const [key, state] of Object.entries(d.map.states)) {
    const pop = US.census[key], rate = pop[2020] / pop[2010];
    state.pop = Math.round(pop[2020] * rate ** .8);
    state.popYear = "2028 estimate";
    simulation.population += state.pop;
    const scale = rate ** .4 * turnout / 64.3;

    const r = +state.votes.c1, b = +state.votes.c2;
    const swing = national + local(key, b / (r+b)) + .026 * noise() * volatility;
    const t = Math.round(state.total * scale);
    const major = legacy ? Math.round((r+b)*scale) : Math.round(t * (1 - o.others / 100));
    const dem = Math.round(major * Math.min(.999, Math.max(.001, b / (r + b) + swing)));
    const rep = major - dem;
    total += t; red += rep; blue += dem;
    const write = (s, a, b) => { s.votes = {c1:String(a), c2:String(b)}; s.w = b > a ? 'c2' : 'c1'; };
    write(state, rep, dem);
    state.total = String(t);
    // Preserve district differences and allocate the exact statewide totals.
    if (state.dist) {
      const parts = state.dist.map(x => {
        const shift = (+x.votes.c1 + +x.votes.c2) * (swing + (legacy ? 0 : .025 * volatility * noise()));
        return [Math.max(1, x.votes.c1 - shift), Math.max(1, +x.votes.c2 + shift)];
      });
      const allocate = (j, votes) => {
        const sum = parts.reduce((a, p) => a + p[j], 0);
        let cumulative = 0, used = 0;
        return parts.map(p => {
          cumulative += p[j];
          const next = Math.round(votes * cumulative / sum), count = next - used;
          used = next;
          return count;
        });
      };
      const a = allocate(0, rep), b = allocate(1, dem);
      state.dist.forEach((x, i) => write(x, a[i], b[i]));
    }
  }
  d.totalVotes = total.toLocaleString('en-US');
  [red, blue].forEach((v, i) => Object.assign(d.candidates[i], {votes:v.toLocaleString('en-US'), pct:(100 * v / total).toFixed(legacy ? 2 : 1)}));
  return d;
}
US.future = {generate, fields, nominate, defaults, person};
const historical = US.buildElection;
US.buildElection = (year, seed) => year !== '2028' ? historical(year) :
  seed && typeof seed === 'object' ? generate(seed.seed, seed.options ? {version:1, ...seed.options} : null) : generate(seed);
})(window.WS_US);
