/* Fictional presidential scenarios. Keep the historical series separate. */
(function (US) {
'use strict';
const fields = [
  [['JD Vance','OH'], ['Marco Rubio','FL'], ['Nikki Haley','SC'], ['Ron DeSantis','FL'], ['Glenn Youngkin','VA'], ['Brian Kemp','GA']],
  [['Gavin Newsom','CA'], ['Gretchen Whitmer','MI'], ['Josh Shapiro','PA'], ['Andy Beshear','KY'], ['Pete Buttigieg','MI'], ['JB Pritzker','IL']]
];
const link = name => name.replace(/ /g, '_');
function nominate(i, index, mateIndex) {
  const field = fields[i], [name, state] = field[index];
  const home = US.states[state].name;
  while (field[mateIndex][1] === state) mateIndex = (mateIndex + 1) % field.length;
  const running = field[mateIndex][0];
  return {name, link:link(name), img:'wp:' + link(name), home, homeLink:link(home), mate:running, mateLink:link(running)};
}
function generate(seed = Math.floor(Math.random() * 4294967296)) {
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
  const turnout = +(64.3 + 4 * noise()).toFixed(1);
  // https://en.wikipedia.org/wiki/2026_United_States_House_of_Representatives_elections
  // Carry a quarter of the change in two-party share into the presidential cycle.
  const national = .25 * (67260538 / (67260538 + 50318121) - 75017613 / (75017613 + 77302580)) + .055 * noise();
  const simulation = {seed, population:0, swing:+(national * 100).toFixed(2)};
  Object.assign(d, {simulation, year:'2028', votesSeeded:3, title:US.electionTitle('2028'),
    date:'November 7, 2028', prev:US.L('2024','2024_United_States_presidential_election'),
    next:'2032', polls:'', turnout:String(turnout), turnoutSwing:(turnout - 64.3).toFixed(1),
    before:{name:'Donald Trump', link:'Donald_Trump', pty:{party:'rep'}}, after:{name:'', pty:{party:''}}});
  d.candidates = fields.map((field, i) => ({
    id:'c' + (i + 1), pty:{party:i ? 'dem' : 'rep', color:''},
    ...nominate(i, Math.floor(random() * field.length), Math.floor(random() * field.length))
  }));
  let total = 0, red = 0, blue = 0;
  for (const [key, state] of Object.entries(d.map.states)) {
    const pop = US.census[key], rate = pop[2020] / pop[2010];
    state.pop = Math.round(pop[2020] * rate ** .8);
    state.popYear = "2028 estimate";
    simulation.population += state.pop;
    const scale = rate ** .4 * turnout / 64.3;
    const swing = national + .026 * noise();
    const r = +state.votes.c1, b = +state.votes.c2;
    const t = Math.round(state.total * scale), major = Math.round((r + b) * scale);
    const dem = Math.round(major * Math.min(.999, Math.max(.001, b / (r + b) + swing)));
    const rep = major - dem;
    total += t; red += rep; blue += dem;
    const write = (s, a, b) => { s.votes = {c1:String(a), c2:String(b)}; s.w = b > a ? 'c2' : 'c1'; };
    write(state, rep, dem);
    state.total = String(t);
    // Preserve district differences and allocate the exact statewide totals.
    if (state.dist) {
      const parts = state.dist.map(x => {
        const shift = (+x.votes.c1 + +x.votes.c2) * swing;
        return [Math.max(0, x.votes.c1 - shift), Math.max(0, +x.votes.c2 + shift)];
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
  [red, blue].forEach((v, i) => Object.assign(d.candidates[i], {votes:v.toLocaleString('en-US'), pct:(100 * v / total).toFixed(2)}));
  return d;
}
US.future = {generate, fields, nominate};
const historical = US.buildElection;
US.buildElection = (year, seed) => year === '2028' ? generate(seed) : historical(year);
})(window.WS_US);
