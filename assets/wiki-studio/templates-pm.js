/* Hidden Wikipedia Studio — PM & Deputy PM list, rebuilt on the live article's table and the sandbox's
   merged-cell layout (assets/js/pm-list.js).
   Data: page.data.lines — one entry per table line. A leader's block is the run of lines with the same
   pmk; an election/parliament, a monarch change or a deputy change each add a line. When drawn,
   identical neighbouring cells merge into one rowspan cell (always within a leader's block; across
   leaders per column, as the sandbox merges party and deputy columns). Editing a merged cell writes
   every line it covers (WS.also). line.brk[col] = true keeps that line's cell from merging upward. */
(function(){
'use strict';
const WS = window.WS, U = WS.util, esc = U.esc, H = WS.h;
const PREFIX = 'data.lines';
const ST_ABBR = {NSW:'NSW', VIC:'Vic', QLD:'Qld', SA:'SA', WA:'WA', TAS:'Tas', ACT:'ACT', NT:'NT'};
WS.also = {};

const newUSLine = (o = {}) => Object.assign({pmk:'pm' + U.uid(), pm:{no:'', img:'', name:'New president', link:'', life:'b. 1970', state:'', note:''}, start:'', end:'', party:{party:'dem', color:'', html:'<a href="https://en.wikipedia.org/wiki/Democratic_Party_(United_States)">Democratic</a>'}, election:'', ministry:'', dep:{name:'New vice president'}, depParty:{party:'dem', color:''}, depStatus:'normal', vacText:''}, o);
const newAULine = (o = {}) => Object.assign({pmk:'pm' + U.uid(), pm:{no:'', img:'', name:'New leader', life:'b. 1970', cons:'MP for <a>Seat</a>, NSW', state:'NSW'}, start:'', end:'', party:{party:'alp', color:'', html:'<a>Labor</a>'}, election:'', ministry:'', monarch:'', ref:'', seats:null, dep:null, depParty:null, depStatus:'vacant'}, o);
const newLine = (o = {}) => (WS.curCountry === 'US' ? newUSLine : newAULine)(o);
WS.tplNew.pmline = () => newLine();
const newDep = () => WS.curCountry === 'US' ? {dep:{name:'New vice president', life:'', img:''}, depParty:{party:'dem', color:''}, depStatus:'normal'} : ({dep:{name:'New deputy', life:'', cons:'MP for <a>Seat</a>, NSW', state:'NSW', img:''}, depParty:{party:'alp', note:''}, depStatus:'normal'});

/* sandbox seat bar (pm-list.js seatsCell): coloured government parts, grey rest, majority marker, bracket */
/* black or white seat numbers, whichever reads better on the segment colour (WCAG contrast) */
const inkFor = c => {
  let h = String(c || '').trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&');
  if (!/^[0-9a-f]{6}$/i.test(h)) return '#fff';
  const lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
  const L = .2126 * lin(parseInt(h.slice(0, 2), 16)) + .7152 * lin(parseInt(h.slice(2, 4), 16)) + .0722 * lin(parseInt(h.slice(4, 6), 16));
  return 1.05 / (L + .05) >= (L + .05) / (.0152 + .05) ? '#fff' : '#202122';
};
WS.pmInkFor = inkFor;
const SMALL = new Set(['a','an','and','as','at','but','by','for','in','nor','of','on','or','the','to','with','via']);
const titleCase = t => String(t ?? '').replace(/[A-Za-z][A-Za-z’']*/g, (w, i) => (i > 0 && SMALL.has(w.toLowerCase())) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1));
function seatBar(ctx, s, total = 150) {
  if (!s) return '';
  total = U.num(s.total) || total;          // House size at that election (75 in 1901 … 150 now)
  // Use the same drawing coordinates for every House, including small early parliaments.
  const scale = 150 / total;
  const parts = s.parts || [], gov = parts.reduce((a, p) => a + (U.num(p.n) || 0), 0);
  const voting = U.num(s.voting) || total, maj = Math.floor(voting / 2) + 1;
  const marker = maj * scale;
  let x = 0, rects = '', txt = '';
  const supporters = [];
  function segment(n, color, label, support) {
    const width = n * scale;
    let fill = esc(color), title = label + ': ' + n;
    if (support) {
      const id = 'support-' + U.uid();
      const partial = support.partial;
      title = partial ? label + ': Partial Support (' + n + ' Party Seats)' : label + (support.kind === 'cs' ? ' Confidence and Supply: ' : ' Support: ') + n;
      supporters.push(title);
      const pattern = partial
        ? `<circle cx="1.5" cy="1.5" r="1.05" fill="${fill}"/><circle cx="4.5" cy="4.5" r="1.05" fill="${fill}"/>`
        : `<path d="M-1 1l2-2M0 5l5-5M4 6l2-2" stroke="${fill}" stroke-width="2.5"/>`;
      const bg = partial ? `<path d="M0 0h6v6H0z" fill="white"/><path d="M0 0h6v6H0z" fill="${fill}" fill-opacity=".2"/>` : '<path d="M0 0h5v5H0z" fill="white"/>';
      const size = partial ? 6 : 5;
      rects += `<defs><pattern id="${id}" width="${size}" height="${size}" patternUnits="userSpaceOnUse">${bg}${pattern}</pattern></defs>`;
      fill = `url(#${id})`;
    }
    rects += `<rect x="${x}" y="16" width="${width}" height="24" fill="${fill}"><title>${esc(title)}</title></rect>`;
    if (support?.partial) rects += `<rect x="${x + .5}" y="16.5" width="${Math.max(0, width - 1)}" height="23" fill="none" stroke="${esc(color)}" stroke-width="1" stroke-dasharray="2.5 1.5"/>`;
    if (width >= 12) {
      const ink = support ? '#202122' : inkFor(color);
      txt += `<text x="${x + width/2}" y="32" font-size="${width < 16 ? 9 : 11}" text-anchor="middle" fill="${ink}"${support ? ' stroke="white" stroke-width="3" paint-order="stroke"' : ''}>${support?.partial ? '?' : n}</text>`;
    }
    x += width;
  }
  parts.forEach(p => segment(U.num(p.n) || 0, ctx.pcol(p.party, p.color), ctx.pname(p.party)));
  let remaining = Math.max(0,total-gov);
  for (const p of s.support || []) {
    const n = Math.min(remaining,Math.max(0,U.num(p.n) || 0));
    if (!n) continue;
    segment(n,ctx.pcol(p.party,p.color),ctx.pname(p.party),p);
    remaining -= n;
  }
  segment(remaining, '#e0e0e0', 'Other seats');
  const details = esc(supporters.join(' · '));
  const svg = `<svg class="pmbar" viewBox="0 0 150 50" role="img" aria-label="${gov} seats of ${total}, ${maj} for a majority${details ? ', ' + details : ''}">${rects}${txt}<path d="M0.5 43v4h${Math.max(1, gov * scale - 1)}v-4" fill="none" stroke="#202122" stroke-width="1.2"></path><line x1="${marker}" x2="${marker}" y1="8" y2="42" stroke="#202122" stroke-width="1"></line><path d="M${marker - 4} 2h8l-4 6z" fill="#202122"></path><text x="${marker + 7}" y="9" font-size="10" fill="#202122">majority</text></svg>`;
  const ch = U.num(s.chg);
  const chg = s.chg !== undefined && s.chg !== '' && ch != null ? `<span style="font-size:85%;color:${ch >= 0 ? '#14866d' : '#d33'}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch)}</span><br>` : '';
  return `${svg}${details ? `<div class="pm-support">${details}</div>` : ''}${chg}<span style="font-size:85%"><i>${esc(titleCase(s.lab || (gov >= maj ? 'Majority' : 'Minority')))}</i></span>`;
}
WS.pmSeatBar = seatBar;

const stateSet = () => WS.statesFor ? WS.statesFor() : WS_AU.states;
const flagImg = st => { const S = stateSet(); return st && S[st] ? ` <img class="pmflag" src="${esc(S[st].flag)}" alt="">` : ''; };
const icon = (ctx, k, col) => { const s = ctx.picon(k); if (!s) return ''; const P = ctx.party(k) || {}; col = col || (P.tintIcon ? ctx.pcol(k) : ''); return col && H.tintImg ? H.tintImg('pmico', esc(s), P.iconColor || P.color, col) : ` <img class="pmico" src="${esc(s)}" alt="">`; };
function constituencies(path, person, flags) {
  return [person,...(person.additionalSeats || [])].map((seat,i) => {
    const base = i ? path + '.additionalSeats.' + (i-1) : path;
    const flag = flags ? `<span data-state="${base}">${flagImg(seat.state) || '<span class="ws-edit-only"> ⚑</span>'}</span>` : '';
    return H.e(base + '.cons', seat.cons, {ph:'MP for …'}) + flag;
  }).join('<br>');
}
// Stub icons for every party named in a note ("with X", "supported by some Y", ...), in reading order.
function noteBadges(ctx, note, partner) {
  const text = U.text(String(note || '').replace(/<br\s*\/?>/gi, ' ')); if (!text) return '';
  const all = WS.parties.all(ctx.profile), found = [];
  let rest = text;
  Object.keys(all).filter(k => !['ind', 'oth'].includes(k) && all[k].name && ctx.picon(k)).sort((a, b) => all[b].name.length - all[a].name.length).forEach(k => {
    const re = new RegExp('(^|[^A-Za-z])' + all[k].name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(s|ists)?(?![A-Za-z])', 'i');
    const m = re.exec(rest); if (!m) return;
    found.push([m.index, k]); rest = rest.slice(0, m.index) + ' '.repeat(m[0].length) + rest.slice(m.index + m[0].length);
  });
  if (partner && !found.some(f => f[1] === partner) && new RegExp('^with ' + ctx.pname(partner) + '\\b').test(text)) found.push([0, partner]);
  return found.sort((a, b) => a[0] - b[0]).map(f => icon(ctx, f[1])).join('');
}
function partyNote(ctx, path, party, icons) {
  if (!party?.note && !S_EDIT()) return '';
  const badge = icons ? noteBadges(ctx, party?.note, party?.partner) : '';
  return `<br><span style="font-size:85%">${H.e(path + '.note', party?.note || '', {ph:'with …'})}${badge}</span>`;
}

/* Alt-history: electoral alliances / coalition support shown under the party */
function alliesList(ln) { return Array.isArray(ln.party && ln.party.allies) ? ln.party.allies.filter(Boolean) : []; }
function allyName(ctx, k) { const nm = esc(ctx.pname(k) || k), art = ctx.party(k) && ctx.party(k).article; return art ? `<a class="ws-wl" href="https://en.wikipedia.org/wiki/${esc(art)}">${nm}</a>` : nm; }
function alliesHtml(ctx, ln, o, path) {
  if (!o.allies) return '';
  const a = alliesList(ln); if (!a.length) return '';
  return `<br><span class="pm-allies" style="font-size:85%" data-allies="${esc(path)}">with ${a.map(k => `${o.icons && ctx.picon(k) ? icon(ctx, k).trim() + ' ' : ''}<span class="pm-ally${o.us ? ' ws-wl' : ''}">${allyName(ctx, k)}</span>`).join(', ')}</span>`;
}
function alliesWiki(ctx, ln, o, W) {
  if (!o.allies) return '';
  const a = alliesList(ln); if (!a.length) return '';
  return `<br /><span style="font-size: 85%;">with ${a.map(k => { const p = ctx.party(k); return p && p.full ? `[[${W(p.full)}|${W(ctx.pname(k))}]]` : W(ctx.pname(k) || k); }).join(', ')}</span>`;
}


// Match the sandbox portraits. Victoria and Edward VIII have short, text-only cells.
// Public-domain Wikimedia Commons thumbnails are served locally for offline exports.
const portraits = new Map([
  ['Edward VII', ['edward-vii','King-Edward-VII (cropped) (b).jpg']],
  ['George V', ['george-v','King George 1923 LCCN2014715558 (cropped).jpg']],
  ['George VI', ['george-vi','King George VI LOC matpc.14736 A (cropped).jpg']],
  ['Elizabeth II', ['elizabeth-ii']],
  ['Charles III', ['charles-iii']]
]);
const monarchText = l => l.monOv || l.monarch || WS.monarchOf(l.start,l.end);
function monarchPortrait(line) {
  const name = U.text(monarchText(line).split(/<br\s*\/?>|<sup|\n/i)[0]).trim();
  const entry = portraits.get(name);
  if (!entry) return null;
  return {name,src:line.monImg ?? `assets/img/members/${entry[0]}.jpg`,file:line.monImg == null ? entry[1] : null};
}

/* one election cell per parliament, even when the leader changes mid-term: lines are grouped by "(36th)" */
const parliamentOf = e => { const s = String(e || '').replace(/<[^>]+>/g, ' '); const m = s.match(/\(\s*(\d+)\s*(?:st|nd|rd|th)\s*\)/); return m ? 'P' + m[1] : s; };

/* the columns, in order; each has a key (cells merge when keys match) and a group of lines it belongs to */
function columns(page, o) {
  const cols = [
    {id:'pm', across:false, key:L => L.pmk, cells:['no', 'pic', 'name', 'start', 'end', 'dur']},
    {id:'party', key:L => JSON.stringify(L.party), cells:['pbar', 'party']},
    {id:'election', key:L => parliamentOf(L.election), cells:['election'], alwaysAcross:true}
  ];
  if (o.seats) cols.push({id:'seats', key:L => JSON.stringify(L.seats || null), cells:['seats']});
  cols.push({id:'ministry', key:L => L.ministry, cells:['ministry']});
  if (o.deputy) {
    cols.push({id:'dep', key:L => L.depStatus === 'normal' ? JSON.stringify(L.dep) : L.depStatus, cells:['dpic', 'dname']});
    cols.push({id:'depParty', key:L => L.depStatus === 'normal' ? JSON.stringify(L.depParty) : L.depStatus, cells:['dbar', 'dparty']});
  }
  if (o.monarch) cols.push({id:'monarch', key:L => JSON.stringify([monarchText(L),L.monImg]), cells:['monarch'], alwaysAcross:true});
  if (o.ref) cols.push({id:'ref', key:L => L.pmk + '|' + L.ref, cells:['ref']});
  return cols;
}
/* spans[colId][i] = rowspan for the cell starting at line i (0 = covered by a cell above) */
function spans(lines, cols, across) {
  const out = {};
  cols.forEach(c => {
    const a = new Array(lines.length).fill(0), acr = c.alwaysAcross || (c.across !== false && across[c.id]);
    for (let i = 0; i < lines.length;) {
      let j = i + 1; const k = c.key(lines[i]);
      while (j < lines.length && c.key(lines[j]) === k && !(lines[j].brk || {})[c.id] && (acr || lines[j].pmk === lines[i].pmk)) j++;
      a[i] = j - i; i = j;
    }
    out[c.id] = a;
  });
  return out;
}
const lineRange = (i, n) => Array.from({length:n}, (_, k) => i + k);
const reg = (i, n, field) => { const base = `${PREFIX}.${i}.${field}`; WS.also[base] = lineRange(i + 1, n - 1).map(k => `${PREFIX}.${k}.${field}`); return base; };

// The table owns the natural column widths and row heights. Layout edits are
// local to a single physical cell, including individual cells of a PM block.
function cellLayout(html, col, line, index) {
  let part = 0;
  return html.replace(/<(td|th)([^>]*)>([\s\S]*?)<\/\1>/g, (_, tag, attrs, content) => {
    const key = col.cells[part++];
    const sections = line.cellLayout?.[key]?.sections || [];
    const extra = sections.map((section,j) => {
      const path = `${PREFIX}.${index}.cellLayout.${key}.sections.${j}.text`;
      return `<div class="pm-section" data-section="${j}">${H.e(path,section.text,{ph:'Add text…'})}</div>`;
    }).join('');
    return `<${tag}${attrs} data-part="${key}"><div class="pm-main">${content}</div>${extra}</${tag}>`;
  });
}

function render(page, ctx) {
  const d = page.data, v = page.variant;
  if (v === 'presidents') return renderPres(page, ctx);
  if (!d.lines) migrate(d);
  WS.also = {};
  const isP = v === 'premier', o = {seats:v === 'combined' && d.showSeats !== false, deputy:v !== 'pmonly' && d.showDeputy !== false, monarch:!isP && d.showMonarch !== false, ref:v === 'pmonly' && d.showRef !== false, flags:v !== 'pmonly' && d.showFlags !== false, icons:v !== 'pmonly' && d.showIcons !== false};
  const across = Object.assign(v === 'pmonly' ? {} : {party:true, election:true, seats:true, dep:true, depParty:true}, d.mergeAcross || {});
  const L = d.lines || [], cols = columns(page, o), sp = spans(L, cols, across);
  const depT = isP ? 'Deputy Premier' : 'Deputy Prime Minister';
  const depHeading = isP ? depT : depT + '<br><small>(or closest equivalent)</small>';
  if (d.compact) return tools(d, v, o, across) + cards(page, ctx, o, depT);
  const head = `<tr><th scope="col" rowspan="2"><abbr title="Number">No.</abbr></th><th scope="col" rowspan="2">Portrait</th><th scope="col" rowspan="2">Name<br><span style="font-size: 85%;">(Birth–Death)<br>Constituency</span></th><th scope="col" colspan="3">Term of office</th><th scope="col" colspan="2" rowspan="2">Political<br>party${o.deputy ? '<br><span style="font-size: 85%;">Coalition partner</span>' : ''}</th><th scope="col" rowspan="2">Election<br><span style="font-size: 85%;">(Parliament)</span></th>${o.seats ? '<th scope="col" rowspan="2">Seats</th>' : ''}<th scope="col" rowspan="2">Ministry</th>${o.deputy ? `<th scope="col" rowspan="2">Portrait</th><th scope="col" rowspan="2">${depHeading}<br><span style="font-size: 85%;">(Birth–Death)<br>Constituency</span></th><th scope="col" colspan="2" rowspan="2">Political<br>party<br><span style="font-size: 85%;">Coalition partner</span></th>` : ''}${o.monarch ? '<th scope="col" rowspan="2">Monarch(s)</th>' : ''}${o.ref ? '<th scope="col" rowspan="2"><abbr title="Reference(s)">Ref.</abbr></th>' : ''}</tr><tr><th>Took office</th><th>Left office</th><th>Time in office</th></tr>`;
  let body = '';
  L.forEach((ln, i) => {
    let tr = '';
    cols.forEach(c => {
      const n = sp[c.id][i]; if (!n) return;
      const rs = ` data-pm-col="${c.id}" rowspan="${n}"`;
      tr += cellLayout(cell(c.id, ln, i, n, rs, ctx, o), c, ln, i);
    });
    body += `<tr class="pm-line" data-line="${i}">${tr}</tr>`;
  });
  const ncols = 10 + (o.seats ? 1 : 0) + (o.deputy ? 4 : 0) + (o.monarch ? 1 : 0) + (o.ref ? 1 : 0);
  body += `<tr class="ws-edit-only"><td colspan="${ncols}" class="pm-addrow">${H.add(PREFIX, 'pmline', isP ? 'Premier' : 'Prime minister')}</td></tr>`;
  const legend = o.seats && d.showLegend !== false ? `<details class="pm-legend"><summary>Seat Bar Key</summary><ul>
    <li><span class="pm-sw" style="background:#1C4F9C"></span> Government Party (a Second Colour Beside It Is Its Coalition Partner)</li>
    <li><span class="pm-sw pm-sw-support"></span> Parliamentary Support, Including Confidence and Supply</li>
    <li><span class="pm-sw pm-sw-partial"></span> Partial Support (Some of That Party’s Members)</li>
    <li><span class="pm-sw" style="background:#e0e0e0"></span> Opposition and Other Members</li>
    <li><span class="pm-sw pm-sw-maj"></span> Majority Marker: Half the Voting Seats Plus One (the House Has Grown from 75 to 150 Seats)</li></ul></details>` : '';
  return tools(d, v, o, across) + `<div class="ws-pm-scroll pmlist${d.stickyHead ? ' pm-sticky-head' : ''}"><table class="wikitable ws-pmt" data-export="table"><tbody>${head}${body}</tbody></table></div>${legend}`;
}

/* ===== United States: List of presidents (same line model, merging, borders and menus as the PM list) =====
   Columns follow the article: No. | Portrait | Name (birth–death) | Term | Party (bar + name) | Election | Vice President.
   A president's home state (state of primary affiliation) and its flag sit under the name. */
function presColumns() {
  return [
    {id:'pm', across:false, key:L => L.pmk, cells:['no', 'pic', 'name', 'term']},
    {id:'party', key:L => JSON.stringify(L.party), cells:['pbar', 'party']},
    {id:'election', key:L => L.election, cells:['election']},
    {id:'dep', key:L => L.depStatus === 'normal' && L.dep ? JSON.stringify(L.dep) : 'v|' + (L.vacText || ''), cells:['dpic', 'dname']},
    {id:'depParty', key:L => L.depStatus === 'normal' && L.dep ? JSON.stringify(L.depParty) : 'v', cells:['dbar', 'dparty']}
  ];
}

/* ---- term dates for the list of presidents: inauguration day (as entered), election day, or years only ---- */
const TERM_MODES = [['', 'Inauguration day'], ['election', 'Election day'], ['year', 'Years only']];
const yr4 = s => { const m = String(s || '').replace(/<[^>]+>/g, '').match(/\d{4}/); return m ? m[0] : ''; };
function electionDateOf(year) {   // "November 3, 1992" for the election held in that year (last day of a range)
  const E = window.WS_US && WS_US.elections, labels = (window.WS_US && WS_US.electionLabels) || [];
  const label = labels.find(l => l.startsWith(String(year))); if (!E || !label || !E[label]) return '';
  const m = String(E[label].date || '').match(/([A-Z][a-z]+ \d{1,2}, \d{4})\s*$/); return m ? m[1] : '';
}
function termDates(L, mode) {
  const plain = s => String(s || '');
  const out = L.map(ln => ({start:plain(ln.start), end:plain(ln.end), calc:false}));
  if (!mode) return out;
  L.forEach((ln, i) => {
    const t = out[i]; t.calc = true;
    if (mode === 'year') { t.start = yr4(ln.start); t.end = ln.end ? yr4(ln.end) : 'Incumbent'; return; }
    // election day: starts the day they were elected, ends on the election that replaced them
    const first = L.find(x => x.pmk === ln.pmk), fy = yr4(first.election), sy = yr4(first.start);
    if (fy && sy && (+sy === +fy + 1 || sy === fy)) t.start = electionDateOf(fy) || plain(ln.start);
    let j = i; while (L[j + 1] && L[j + 1].pmk === ln.pmk) j++;
    const nx = L[j + 1];
    if (nx && ln.end && plain(nx.start) === plain(ln.end)) { const ny = yr4(nx.election), ey = yr4(ln.end); if (ny && (+ey === +ny + 1 || ey === ny)) t.end = electionDateOf(ny) || plain(ln.end); }
  });
  return out;
}

/* ---- date picker for term start / end: real inauguration and hand-over dates, so nothing has to be looked up ---- */
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = (y, m, d) => `${MONTHS[m]} ${d}, ${y}`;
const dateKey = s => { const t = Date.parse(String(s || '').replace(/<[^>]+>/g, '') + ' 12:00 UTC'); return isNaN(t) ? null : t; };
function standardInauguration(year) {   // regular inauguration day in that year, or ''
  if (year === 1789) return 'April 30, 1789';
  if (year >= 1793 && year <= 1933 && (year - 1789) % 4 === 0) return fmtDate(year, 2, 4);
  if (year >= 1937 && (year - 1937) % 4 === 0) return fmtDate(year, 0, 20);
  return '';
}
function realDates(L) {   // every start / end date already in the list, with who took or left office
  const map = new Map();
  const add = (date, kind, name) => { const s = String(date || '').replace(/<[^>]+>/g, '').trim(); if (!s || dateKey(s) == null) return; const e = map.get(s) || {date:s, starts:[], ends:[]}; if (!e[kind].includes(name)) e[kind].push(name); map.set(s, e); };
  const seen = new Set();
  L.forEach(ln => { if (seen.has(ln.pmk)) return; seen.add(ln.pmk); const nm = U.text((ln.pm || {}).name); add(ln.start, 'starts', nm); });
  const last = {}; L.forEach(ln => { last[ln.pmk] = ln; });
  Object.values(last).forEach(ln => add(ln.end, 'ends', U.text((ln.pm || {}).name)));
  return [...map.values()].sort((a, b) => dateKey(a.date) - dateKey(b.date)).map(e => Object.assign(e, {label:e.ends.length && e.starts.length ? `${e.ends.join(', ')} → ${e.starts.join(', ')}` : e.starts.length ? `${e.starts.join(', ')} takes office` : `${e.ends.join(', ')} leaves office`}));
}
function openTermPicker(i, which) {
  const ui = WS.ui, pg = ui.page(), L = pg.data.lines, ln = L[i]; if (!ln) return;
  const idx = L.map((l, k) => l.pmk === ln.pmk ? k : -1).filter(k => k >= 0), first = idx[0], lastI = idx[idx.length - 1];
  const prev = L[first - 1], next = L[lastI + 1], cur = which === 'start' ? ln.start : ln.end;
  const name = U.text((ln.pm || {}).name), dates = realDates(L);
  const sug = [];
  if (which === 'start') {
    if (prev) sug.push([`${U.text((prev.pm || {}).name)}'s term ended`, prev.end]);
    const ey = yr4(ln.election), std = ey ? standardInauguration(+ey + 1) || standardInauguration(+ey) : '';
    if (std) sug.push([`Inauguration after the ${ey} election`, std]);
  } else {
    if (next) sug.push([`${U.text((next.pm || {}).name)}'s term starts`, next.start]);
    const sy = yr4(ln.start), std = sy ? standardInauguration(+sy + 4) || standardInauguration(+sy + 8) : '';
    if (std) sug.push(['Four years after the start', standardInauguration(+sy + 4)]);
    sug.push(['Still in office', '']);
  }
  const years = []; for (let y = 1789; y <= 2037; y++) if (standardInauguration(y) || dates.some(d => d.date.endsWith(String(y)))) years.push(y);
  const body = ui.modal(`${name} · ${which === 'start' ? 'took office' : 'left office'}`, `
    <div class="pm-dp-cur">Now: <b>${esc(cur || (which === 'end' ? 'Incumbent' : '—'))}</b></div>
    <div class="pm-dp-sug">${sug.map(([l, d], k) => `<button type="button" class="ws-btn" data-pick="${esc(d)}" data-s="${k}"${d === undefined ? ' disabled' : ''}>${esc(l)}${d ? `<small>${esc(d)}</small>` : ''}</button>`).join('')}</div>
    <label class="pm-dp-row">Standard inauguration day for <select data-year>${years.map(y => `<option>${y}</option>`).join('')}</select> <button type="button" class="ws-btn" data-std></button></label>
    <input class="ws-in pm-dp-find" data-find type="search" placeholder="Search real dates or presidents…" aria-label="Search dates">
    <div class="pm-dp-list" data-list></div>
    <label class="pm-dp-row">Any other date <input type="date" class="ws-in" data-custom> <button type="button" class="ws-btn" data-cust>Use</button></label>
    <label class="pm-dp-keep"><input type="checkbox" data-keep checked> Move the neighbouring term to match</label>`);
  const list = body.querySelector('[data-list]'), find = body.querySelector('[data-find]'), ysel = body.querySelector('[data-year]'), stdb = body.querySelector('[data-std]');
  const draw = () => { const q = find.value.trim().toLowerCase();
    list.innerHTML = dates.filter(d => !q || (d.date + ' ' + d.label).toLowerCase().includes(q)).map(d => `<button type="button" data-pick="${esc(d.date)}"><b>${esc(d.date)}</b><span>${esc(d.label)}</span></button>`).join('') || '<i>No matching dates</i>'; };
  const cursorY = yr4(cur) || String(which === 'start' ? yr4(ln.election) || '' : yr4(ln.start) || ''); if (cursorY && years.includes(+cursorY)) ysel.value = cursorY;
  const std = () => { const s = standardInauguration(+ysel.value); stdb.textContent = s || 'No inauguration this year'; stdb.disabled = !s; stdb.dataset.pick = s; };
  ysel.addEventListener('change', std); std(); find.addEventListener('input', draw); draw();
  const apply = value => {
    const keep = body.querySelector('[data-keep]').checked, old = cur || '';
    ui.commit(p => {
      const D = p.data.lines, set = (k, f, v) => { D[k][f] = v; };
      idx.forEach(k => set(k, which, value));
      if (keep && old) { const nb = which === 'start' ? D[first - 1] : D[lastI + 1]; if (nb && (which === 'start' ? nb.end : nb.start) === old) { const f = which === 'start' ? 'end' : 'start', pm = nb.pmk; D.forEach(l => { if (l.pmk === pm) l[f] = value; }); } }
    });
    ui.closeLayer(); ui.toast(value ? `${which === 'start' ? 'Start' : 'End'} set to ${value}` : 'Set to Incumbent', 1800);
  };
  body.addEventListener('click', e => { const b = e.target.closest('[data-pick]'); if (b && !b.disabled) return apply(b.dataset.pick); if (e.target.closest('[data-cust]')) { const v = body.querySelector('[data-custom]').value; if (!v) return; const [y, m, d] = v.split('-').map(Number); apply(fmtDate(y, m - 1, d)); } });
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => { const b = e.target.closest('[data-pm-date]'); if (!b || !WS.ui) return; e.preventDefault(); const [i, w] = b.dataset.pmDate.split('|'); openTermPicker(+i, w); });
function presState(b, p, flags) {
  if (!flags) return '';
  const S = stateSet(), st = S[p.state];
  const name = st ? `<a href="https://en.wikipedia.org/wiki/${esc(st.article)}">${esc(st.name)}</a>` : '';
  return `<br><span class="pm-st" data-state="${b}">${name}${flagImg(p.state) || '<span class="ws-edit-only"> ⚑ state</span>'}</span>`;
}
// Keep the Wikipedia target for wikitext, but never navigate from this column.
const electionYears = () => WS_US.electionLabels.concat(WS_US.future ? ['2028'] : []);
function electionLink(value) {
  const year = String(value || '').trim().replace('1788-89','1788–89');
  if (!electionYears().includes(year)) return value;
  return `<a href="https://en.wikipedia.org/wiki/${esc(WS_US.electionTitle(year).replace(/ /g,'_'))}">${esc(year)}</a>`;
}
function changeElection(path) {
  const ui = WS.ui, current = U.text(U.get(ui.page(),path) || '').trim();
  const body = ui.picker('Change election year', `
    <div class="pm-years">${electionYears().map(year =>
      `<button type="button" data-pick-year="${esc(year)}" aria-pressed="${year===current}">${esc(year)}</button>`
    ).join('')}</div>
    <button type="button" class="ws-btn" data-pick-year="">No election (–)</button>`);
  const grid = body.querySelector('.pm-years');
  const selected = grid.querySelector('[aria-pressed=true]') || grid.lastElementChild;
  grid.scrollTop = selected.offsetTop - (grid.clientHeight-selected.offsetHeight)/2;
  body.addEventListener('click', e => {
    const button = e.target.closest('[data-pick-year]');
    if (!button) return;
    const year = button.dataset.pickYear;
    ui.closeLayer();
    const value = electionLink(year);
    if (value !== U.get(ui.page(),path)) ui.setPath(path,value);
  });
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('click', e => {
  const button = e.target.closest('[data-pm-year]');
  if (button && S_EDIT()) changeElection(button.dataset.pmYear);
});

// Saved election fields may contain Wikipedia anchors. Keep formatting, but
// render the year as an inert label in both the table and the card layout.
function presElection(path, value, ph) {
  const label = document.createElement('div');
  label.innerHTML = U.safeHTML(value);
  label.querySelectorAll('a').forEach(a => a.replaceWith(...a.childNodes));
  return H.e(path,value,{ph,cls:yr4(value) ? 'ws-wl' : '',html:label.innerHTML})
    + `<button type="button" class="ws-edit-only pm-change-year" data-pm-year="${path}" aria-label="Change election year${value ? ' '+esc(label.textContent) : ''}">Change</button>`;
}
// Party swaps, imports and bulk edits may supply either a name or rich text.
function presParty(ctx, record, deputy = false) {
  const key = record?.party;
  const text = U.safeHTML((deputy ? record?.name : record?.html) || (key ? esc(ctx.pname(key)) : ''));
  const article = key && ctx.party(key)?.article;
  if (!article || !text || /<a\b/i.test(text)) return text;
  return `<a href="https://en.wikipedia.org/wiki/${esc(article)}">${text}</a>`;
}
function presPartyField(ctx, path, record, deputy = false) {
  const html = presParty(ctx,record,deputy);
  return H.e(path,html,{cls:'ws-wl',ph:'Party',html});
}
function presCell(id, ln, i, n, rs, ctx, o) {
  const p = ln.pm || {};
  const menu = col => H.menu('pmcell', `${PREFIX}.${i}|${col}|${n}`);
  switch (id) {
    case 'pm': {
      const b = reg(i, n, 'pm'); ['start', 'end'].forEach(f => reg(i, n, f));
      const link = p.link ? ` href="https://en.wikipedia.org/wiki/${esc(p.link)}"` : '';
      const img = `<span class="mw-default-size">${H.img(b + '.img', p.img || '', {q:p.name, alt:p.name})}</span>`;
      return `<th scope="row"${rs} class="pm-no">${H.e(b + '.no', p.no, {ph:'#'})}${H.menu('pmblock', `${PREFIX}.${i}`)}</th><td${rs} class="pm-pic">${img}</td>`
        + `<td${rs} class="pm-name"><b><span data-pol="${b}">${H.e(b + '.name', p.name, {fmt:'text', html:`<a class="ws-wl"${link}>${U.safeHTML(p.name)}</a>`})}</span></b><br>(${H.e(b + '.life', p.life, {ph:'b. 19xx'})})${p.note || S_EDIT() ? `<br>${H.e(b + '.note', p.note || '', {ph:'(note)'})}` : ''}${presState(b, p, o.flags)}</td>`
        + `<td${rs} class="pm-term">` + (o.terms && o.terms[i] && o.terms[i].calc
          ? `<span class="nowrap pm-calc" title="Calculated from the Term dates option. Choose Inauguration day in Options to edit the dates.">${esc(o.terms[i].start)}</span><br>–<br><span class="nowrap pm-calc">${esc(o.terms[i].end || 'Incumbent')}</span></td>`
          : `<span class="nowrap">${H.e(`${PREFIX}.${i}.start`, ln.start, {ph:'Took office'})}</span><button type="button" class="ws-edit-only pm-datebtn" data-pm-date="${i}|start" title="Pick the start date from real inauguration dates" aria-label="Pick start date">📅</button><br>–<br><span class="nowrap">${H.e(`${PREFIX}.${i}.end`, ln.end || '', {ph:'Incumbent', html:ln.end ? U.safeHTML(ln.end) : 'Incumbent'})}</span><button type="button" class="ws-edit-only pm-datebtn" data-pm-date="${i}|end" title="Pick the end date from real inauguration dates" aria-label="Pick end date">📅</button></td>`);
    }
    case 'party': {
      const b = reg(i, n, 'party'), pa = ln.party || {}, col = pa.color || ctx.pcol(pa.party);
      return `<td${rs} style="--pm-fill:${esc(col)};" data-party="${b}" class="pm-bar"></td><td${rs} class="pm-party"><span data-pol="${b}#party">${presPartyField(ctx,b + '.html',pa)}${o.icons ? `<span data-party="${b}">${icon(ctx, pa.party, pa.color)}</span>` : ''}</span>${H.swatch ? H.swatch(b + '.color', col, pa.party) : ''}${alliesHtml(ctx, ln, o, b)}${menu('party')}</td>`;
    }
    case 'election': {
      const b = reg(i, n, 'election');
      const label = ln.election || S_EDIT() ? presElection(b, ln.election, '–') : '<span style="color:gray">–</span>';
      return `<td${rs}>${label}${menu('election')}</td>`;
    }
    case 'dep': {
      ['dep', 'depStatus', 'vacText'].forEach(f => reg(i, n, f));
      if (!(ln.depStatus === 'normal' && ln.dep)) return `<td${rs} colspan="4" class="pm-vp"><i>${H.e(`${PREFIX}.${i}.vacText`, ln.vacText || 'Vacant', {ph:'Vacant'})}</i>${menu('dep')}</td>`;
      const vb = `${PREFIX}.${i}.dep`, x = ln.dep, vname = U.text(x.name || '');
      return `<td${rs} class="pm-pic pm-vpic"><span class="mw-default-size">${H.img(vb + '.img', x.img || '', {q:vname, alt:vname})}</span></td>`
        + `<td${rs} class="pm-vp"><span data-pol="${vb}">${H.e(vb + '.name', x.name, {ph:'Vice President'})}</span>${x.life || S_EDIT() ? `<br>(${H.e(vb + '.life', x.life || '', {ph:'b. 19xx'})})` : ''}${menu('dep')}</td>`;
    }
    case 'depParty': {
      if (!(ln.depStatus === 'normal' && ln.dep)) return '';
      const b = reg(i, n, 'depParty'), q = ln.depParty || {}, col = q.color || ctx.pcol(q.party);
      return `<td${rs} style="--pm-fill:${esc(col)};" data-party="${b}" class="pm-bar"></td><td${rs} class="pm-party"><span data-pol="${b}#party"><span class="ws-wl">${presParty(ctx,q,true)}</span>${o.icons ? `<span data-party="${b}">${icon(ctx, q.party, q.color)}</span>` : ''}</span>${H.swatch ? H.swatch(b + '.color', col, q.party) : ''}</td>`;
    }
  }
  return '';
}
const VP_PARTY_FIX = [[/^John Adams/, 'fed', 'George Washington'], [/^Thomas Jefferson/, 'dr', 'John Adams'], [/^John C\. Calhoun/, 'dr', 'John Quincy Adams']];
function presRenderFix(d) {
  if (d.vpPartyFix) return; d.vpPartyFix = 1;
  (d.lines || []).forEach(l => { if (!l.dep || !l.depParty || l.depParty.color || l.depParty.party !== (l.party || {}).party) return;
    const pn = U.text((l.pm || {}).name), vn = U.text(l.dep.name).replace(/&nbsp;/g, ' ');
    VP_PARTY_FIX.forEach(([re, party, pres]) => { if (re.test(vn) && pn.includes(pres)) l.depParty.party = party; }); });
}
function renderPres(page, ctx) {
  const d = page.data;
  if (!d.vpPartySeeded) { (d.lines || []).forEach(l => { if (l.dep && !l.depParty) l.depParty = {party:(l.party || {}).party || 'dem', color:''}; }); d.vpPartySeeded = 1; }
  presRenderFix(d);
  if (!d.vpSeeded && window.WS_US && WS_US.presLines) {
    const byName = {}; WS_US.presLines.forEach(l => { if (l.dep) byName[U.text(l.dep.name)] = l.dep; });
    (d.lines || []).forEach(l => { const z = l.dep && byName[U.text(l.dep.name)]; if (!z) return; if (!l.dep.img && z.img) l.dep.img = z.img; if (!l.dep.life && z.life) l.dep.life = z.life; });
    d.vpSeeded = 1;
  }
  WS.also = {};
  const o = {flags:d.showFlags !== false, icons:d.showIcons !== false, deputy:true, seats:false, monarch:false, us:true, allies:true};
  const across = Object.assign({}, d.mergeAcross || {});
  o.terms = termDates(d.lines || [], d.termMode);
  const L = d.lines || [], cols = presColumns(), sp = spans(L, cols, across);
  if (d.compact) return presTools(d, across) + cards(page, ctx, o, 'Vice President');
  const head = `<tr><th scope="col"><abbr title="Number">No.</abbr></th><th scope="col">Portrait</th><th scope="col">Name<br>(birth–death)</th><th scope="col">Term</th><th scope="col" colspan="2">Party</th><th scope="col">Election</th><th scope="col">Portrait</th><th scope="col">Vice President<br>(birth–death)</th><th scope="col" colspan="2">Party</th></tr>`;
  let body = '';
  L.forEach((ln, i) => {
    let tr = '';
    cols.forEach(c => { const n = sp[c.id][i]; if (!n) return; tr += cellLayout(presCell(c.id, ln, i, n, ` data-pm-col="${c.id}" rowspan="${n}"`, ctx, o), c, ln, i); });
    body += `<tr class="pm-line" data-line="${i}">${tr}</tr>`;
  });
  body += `<tr class="ws-edit-only"><td colspan="11" class="pm-addrow">${H.add(PREFIX, 'pmline', 'President')}</td></tr>`;
  return presTools(d, across) + `<div class="ws-pm-scroll pmlist pmlist-us${d.stickyHead ? ' pm-sticky-head' : ''}"><table class="wikitable ws-pmt ws-prest" data-export="table"><tbody>${head}${body}</tbody></table></div>`;
}
function presTools(d, across) {
  const cb = (path, on, label) => `<label><input type="checkbox" data-set-bool="${path}"${on ? ' checked' : ''}> ${label}</label>`;
  const layout = d.compact ? '' : `<button type="button" class="ws-btn" data-pm-add-line aria-pressed="false">＋ Add line</button>
    <label title="Snap to nearby lines"><input type="checkbox" data-pm-snap checked> Snap</label>
    <span class="ws-note" data-pm-hint>Drag a cell’s bottom edge to move it. Hold Alt for free placement.</span>`;
  const display = [cb('data.compact', d.compact, 'Card view'), cb('data.showFlags', d.showFlags !== false, 'State flags'), cb('data.showIcons', d.showIcons !== false, 'Party icons'), cb('data.stickyHead', !!d.stickyHead, 'Sticky header')].join('');
  const termSel = `<label class="pm-termmode">Term dates <select data-set="data.termMode">${TERM_MODES.map(([v, l]) => `<option value="${v}"${(d.termMode || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>`;
  const merge = Object.entries({party:'Party', election:'Election', dep:'Vice President', depParty:'VP party'}).map(([k, label]) => cb('data.mergeAcross.' + k, !!across[k], label)).join('');
  return `<div class="ws-pm-tools ws-edit-only"><div class="pm-layout">${layout}
    <button type="button" class="ws-btn" data-pm-options aria-controls="pm-settings" aria-expanded="false">Options ▾</button>
    <div id="pm-settings" hidden><div class="pm-checks">${display}</div>
      <strong>Term dates</strong><div class="pm-checks">${termSel}</div>
      <strong>Merge across presidents</strong><div class="pm-checks">${merge}</div>
      <strong>Layout</strong><div class="pm-checks pm-acts"><button type="button" class="ws-btn" data-pm-reset="column">Reset column layout…</button><button type="button" class="ws-btn" data-pm-reset="all">Reset entire layout</button><button type="button" class="ws-btn" data-pm-full>Full-screen editing</button></div>
    </div></div></div>`;
}
function presWikitext(page, ctx) {
  const d = page.data, L = d.lines || [], cols = presColumns(), sp = spans(L, cols, d.mergeAcross || {}), W = WS.wtx.v;
  const R = n => n > 1 ? `rowspan="${n}" | ` : '';
  const TD = termDates(L, d.termMode);
  const file = ref => { const f = WS.wtx.img(ref); return f ? `[[File:${f}|upright=0.5]]` : ''; };
  let s = '{| class="wikitable sortable sticky-header" style="text-align:center;margin:0 auto;"\n! scope="col" | <abbr title="Number">No.</abbr>\n! scope="col" class="unsortable" | Portrait\n! scope="col" | Name<br />(birth–death)\n! scope="col" class="unsortable" | Term\n! scope="col" colspan="2" | Party\n! scope="col" class="unsortable" | Election\n! scope="col" class="unsortable" | Portrait\n! scope="col" | Vice President<br />(birth–death)\n! scope="col" colspan="2" | Party\n';
  L.forEach((ln, i) => {
    s += '|-\n';
    cols.forEach(c => { const n = sp[c.id][i]; if (!n) return; const r = R(n), p = ln.pm || {};
      if (c.id === 'pm') s += `! scope="row" ${r}${W(p.no)}\n| ${r}${file(p.img)}\n| ${r}'''[[${p.link ? p.link.replace(/_/g, ' ') + '|' : ''}${W(p.name)}]]'''<br />(${W(p.life)})${p.note ? '<br />' + W(p.note) : ''}\n| ${r}{{nowrap|${W(TD[i].start)}}}<br />–<br />{{nowrap|${W(TD[i].end) || 'Incumbent'}}}\n`;
      if (c.id === 'party') s += `| ${r}style="background-color:${(ln.party || {}).color || ctx.pcol((ln.party || {}).party)}" |\n| ${r}${partyWiki(presParty(ctx,ln.party), W)}${alliesWiki(ctx, ln, {allies:true}, W)}\n`;
      if (c.id === 'election') s += `| ${r}${ln.election ? partyWiki(ln.election, W) : '{{gray|–}}'}\n`;
      if (c.id === 'dep') s += ln.depStatus === 'normal' && ln.dep ? `| ${r}${file(ln.dep.img)}\n| ${r}${partyWiki(ln.dep.name, W)}${ln.dep.life ? `<br />(${W(ln.dep.life)})` : ''}\n` : `| ${r}colspan="4" | ''${W(ln.vacText || 'Vacant')}''\n`;
      if (c.id === 'depParty' && ln.depStatus === 'normal' && ln.dep) { const q = ln.depParty || {}; s += `| ${r}style="background-color:${q.color || ctx.pcol(q.party)}" |\n| ${r}${partyWiki(presParty(ctx,q,true), W)}\n`; }
    });
  });
  return s + '|}';
}
function tools(d, v, o, across) {
  const cb = (path, on, label) => `<label><input type="checkbox" data-set-bool="${path}"${on ? ' checked' : ''}> ${label}</label>`;
  const layout = d.compact ? '' : `<button type="button" class="ws-btn" data-pm-add-line aria-pressed="false">＋ Add line</button>
    <label title="Snap to nearby lines"><input type="checkbox" data-pm-snap checked> Snap</label>
    <span class="ws-note" data-pm-hint>Drag a cell’s bottom edge to move it. Hold Alt for free placement.</span>`;
  const display = [
    cb('data.compact', d.compact, 'Card view'),
    v === 'combined' && cb('data.showSeats', o.seats, 'Seats'),
    v !== 'pmonly' && cb('data.showDeputy', o.deputy, 'Deputies'),
    v !== 'pmonly' && cb('data.showFlags', o.flags, 'Flags'),
    v !== 'pmonly' ? cb('data.showIcons', o.icons, 'Party icons') : cb('data.showRef', o.ref, 'References'),
    v !== 'premier' && cb('data.showMonarch', o.monarch, 'Monarch'),
    v === 'combined' && cb('data.showLegend', d.showLegend !== false, 'Seat bar key'),
    cb('data.stickyHead', !!d.stickyHead, 'Sticky header')
  ].filter(Boolean).join('');
  const merge = Object.entries({party:'Party', election:'Election', dep:'Deputy'})
    .filter(([k]) => k !== 'dep' || o.deputy)
    .map(([k,label]) => cb('data.mergeAcross.' + k, !!across[k], label)).join('');
  return `<div class="ws-pm-tools ws-edit-only"><div class="pm-layout">${layout}
    <button type="button" class="ws-btn" data-pm-options aria-controls="pm-settings" aria-expanded="false">Options ▾</button>
    <div id="pm-settings" hidden><div class="pm-checks">${display}</div>
      <strong>Merge across leaders</strong><div class="pm-checks">${merge}</div>
      <strong>Layout</strong><div class="pm-checks pm-acts"><button type="button" class="ws-btn" data-pm-reset="column">Reset column layout…</button><button type="button" class="ws-btn" data-pm-reset="all">Reset entire layout</button><button type="button" class="ws-btn" data-pm-full>Full-screen editing</button></div>
    </div></div></div>`;

}
function cell(id, ln, i, n, rs, ctx, o) {
  const p = ln.pm || {};
  const menu = col => H.menu('pmcell', `${PREFIX}.${i}|${col}|${n}`);
  switch (id) {
    case 'pm': {
      const b = reg(i, n, 'pm');
      ['start', 'end', 'durOv'].forEach(f => reg(i, n, f));
      const endT = U.text(ln.end).trim(), dur = U.duration(U.text(ln.start), /^incumbent$/i.test(endT) ? '' : endT);
      const img = p.img ? `<span class="mw-default-size">${H.img(b + '.img', p.img, {q:p.name, alt:p.name})}</span>` : `<span class="mw-default-size">${H.img(b + '.img', '', {q:p.name})}</span>`;
      return `<th scope="row"${rs} class="pm-no">${H.e(b + '.no', p.no, {ph:'#'})}${H.menu('pmblock', `${PREFIX}.${i}`)}</th><td${rs} class="pm-pic">${img}</td><td${rs} class="pm-name"><span data-pol="${b}">${H.e(b + '.name', p.name, {fmt:'text', html:`<a class="ws-wl">${U.safeHTML(p.name)}</a>`})}</span><br><span style="font-size: 85%;">(${H.e(b + '.life', p.life, {ph:'b. 19xx'})})</span><br><span style="font-size: 85%;">${constituencies(b, p, o.flags)}</span></td>`
        + `<td${rs}>${H.e(`${PREFIX}.${i}.start`, ln.start, {ph:'Took office'})}</td><td${rs}>${H.e(`${PREFIX}.${i}.end`, ln.end || '', {ph:'Incumbent', html:ln.end ? U.safeHTML(ln.end) : 'Incumbent'})}</td><td${rs}>${H.auto(`${PREFIX}.${i}.durOv`, dur, ln.durOv)}</td>`;
    }
    case 'party': {
      const b = reg(i, n, 'party'), pa = ln.party || {}, col = pa.color || ctx.pcol(pa.party);
      return `<th${rs} style="background:${esc(col)};" data-party="${b}" class="pm-bar"></th><td${rs} class="pm-party"><span data-pol="${b}#party">${H.e(b + '.html', pa.html, {ph:'Party'})}${o.icons ? `<span data-party="${b}">${icon(ctx, pa.party, pa.color)}</span>` : ''}</span>${H.swatch ? H.swatch(b + '.color', col, pa.party) : ''}${partyNote(ctx,b,pa,o.icons)}${menu('party')}</td>`;
    }
    case 'election': { const b = reg(i, n, 'election'); return `<td${rs}>${H.e(b, ln.election, {ph:'—'})}${menu('election')}</td>`; }
    case 'seats': { reg(i, n, 'seats'); return `<td${rs} style="text-align:center;" class="pm-seats" data-seats="${PREFIX}.${i}.seats">${ln.seats ? seatBar(ctx, ln.seats) : '<span class="ws-edit-only ws-note">+ seats</span>'}${menu('seats')}</td>`; }
    case 'ministry': { const b = reg(i, n, 'ministry'); return `<td${rs}>${H.e(b, ln.ministry, {ph:'—'})}${menu('ministry')}</td>`; }
    case 'dep': {
      ['dep', 'depParty', 'depStatus'].forEach(f => reg(i, n, f));
      if (ln.depStatus !== 'normal' || !ln.dep) return `<td${rs} colspan="4" class="pm-badge"><i>${ln.depStatus === 'none' ? 'Office did not exist' : ln.vacancyDates ? 'Vacant (' + esc(ln.vacancyDates) + ')' : 'Vacant'}</i>${menu('dep')}</td>`;
      const b = `${PREFIX}.${i}.dep`, x = ln.dep;
      return `<td${rs} class="pm-pic pm-dpic"><span class="mw-default-size dp">${H.img(b + '.img', x.img, {q:x.name, alt:x.name})}</span></td><td${rs} class="pm-name"><span data-pol="${b}">${H.e(b + '.name', x.name, {fmt:'text', html:`<a class="ws-wl">${U.safeHTML(x.name)}</a>`})}</span><br><span style="font-size: 85%;">(${H.e(b + '.life', x.life, {ph:'b. 19xx'})})</span><br><span style="font-size: 85%;">${constituencies(b, x, o.flags)}</span>${menu('dep')}</td>`;
    }
    case 'depParty': {
      if (ln.depStatus !== 'normal' || !ln.dep) return '';
      const b = reg(i, n, 'depParty'), q = ln.depParty || {}, col = q.color || ctx.pcol(q.party);
      const article = q.party === 'uap' ? 'United_Australia_Party' : ctx.party(q.party)?.article;
      const href = article && !q.name ? ` href="https://en.wikipedia.org/wiki/${esc(article)}"` : '';
      return `<th${rs} style="background:${esc(col)};" data-party="${b}" class="pm-bar"></th><td${rs} class="pm-party"><a class="ws-wl"${href}>${H.e(b + '.name', q.name || ctx.pname(q.party))}</a>${o.icons ? `<span data-party="${b}">${icon(ctx, q.party, q.color)}</span>` : ''}${partyNote(ctx,b,q,o.icons)}</td>`;
    }
    case 'monarch': {
      const b = reg(i,n,'monOv'), path = reg(i,n,'monImg');
      reg(i,n,'monarch');
      const auto = ln.monarch || WS.monarchOf(ln.start,ln.end);
      const portrait = monarchPortrait(ln);
      const pic = portrait?.src ? `<span class="mw-default-size dp">${H.img(path,portrait.src,{q:portrait.name,alt:portrait.name})}</span>` : '';
      return `<td${rs} class="pm-mon">${pic}${H.auto(b,auto,ln.monOv,U.safeHTML(ln.monOv || auto))}${menu('monarch')}</td>`;
    }
    case 'ref': { const b = reg(i, n, 'ref'); return `<td${rs}>${H.e(b, ln.ref, {ph:''})}</td>`; }
  }
  return '';
}
const S_EDIT = () => typeof document !== 'undefined' && !!document.body && document.body.classList.contains('ws-editing');
function cards(page, ctx, o, depT) {
  const L = page.data.lines || [], sep = '<span class="pmc-sep">·</span>';
  return `<div class="ws-pmcards" data-export="table">${L.map((ln, i) => {
    const b = `${PREFIX}.${i}`, p = ln.pm || {}, pa = ln.party || {}, first = !i || L[i - 1].pmk !== ln.pmk, col = esc(pa.color || ctx.pcol(pa.party));
    const calc = o.terms && o.terms[i] && o.terms[i].calc;
    const term = calc ? `<span class="pm-calc">${esc(o.terms[i].start)} – ${esc(o.terms[i].end || 'Incumbent')}</span>` : `${H.e(b + '.start', ln.start, {ph:'Start'})} – ${H.e(b + '.end', ln.end || '', {ph:'Incumbent'})}`;
    const head = first ? `<div class="pmc-h"><span class="pmc-no">${H.e(b + '.pm.no', p.no, {ph:'#'})}</span><div class="pmc-pic">${H.img(b + '.pm.img', p.img, {q:p.name, w:56})}</div><div class="pmc-who"><b class="pmc-name" data-pol="${b}.pm">${H.e(b + '.pm.name', p.name)}</b><span class="pm-sm">${H.e(b + '.pm.life', p.life)}${o.us ? presState(b + '.pm', p, o.flags).replace(/^<br>/, p.state ? ' · ' : '') : ' · ' + constituencies(b + '.pm', p, o.flags)}</span><span class="pmc-term">${term}</span></div>${H.menu('pmblock', b)}</div>` : '';
    const bits = [`<span class="pmc-pn">${o.us ? presPartyField(ctx,b + '.party.html',pa) : H.e(b + '.party.html', pa.html)}${o.icons && ln.party ? icon(ctx, pa.party, pa.color) : ''}${partyNote(ctx, b + '.party', ln.party, o.icons)}</span>`];
    if (ln.election || S_EDIT()) bits.push(`<span class="pmc-el">${o.us && !S_EDIT() ? 'Elected ' : ''}${o.us ? presElection(b + '.election', ln.election, 'Election') : H.e(b + '.election', ln.election, {ph:'Election'})}</span>`);
    if (!o.us && (ln.ministry || S_EDIT())) bits.push(H.e(b + '.ministry', ln.ministry, {ph:'Ministry'}));
    const dp = ln.depParty && (ln.depParty.name || ln.depParty.party) ? (o.us ? presPartyField(ctx,b + '.depParty.name',ln.depParty,true) : H.e(b + '.depParty.name', ln.depParty.name || ctx.pname(ln.depParty.party))) : '';
    const dep = o.deputy ? `<div class="pmc-g pmc-dep"><span class="pmc-dl">${depT}</span> ${ln.depStatus === 'normal' && ln.dep ? `<span data-pol="${b}.dep">${H.e(b + '.dep.name', ln.dep.name)}</span>${ln.dep.life ? ` <span class="pm-sm">(${esc(ln.dep.life)})</span>` : ''}${dp ? ' ' + sep + ' ' + dp : ''}${partyNote(ctx, b + '.depParty', ln.depParty, o.icons)}` : `<i>${ln.depStatus === 'none' ? 'Office did not exist' : ln.vacancyDates ? 'Vacant (' + esc(ln.vacancyDates) + ')' : 'Vacant'}</i>`} ${H.menu('pmcell', `${b}|dep|1`)}</div>` : '';
    return `<div class="pmc${first ? '' : ' pmc-cont'}" style="--pc:${col}"${H.L(PREFIX, i)}>${head}<div class="pmc-g pmc-party"><span class="pmc-bar" data-party="${b}.party" style="background:${col}"></span>${bits.join(' ' + sep + ' ')}</div>${o.allies && alliesList(ln).length ? `<div class="pmc-allies">${alliesHtml(ctx, ln, o, b + '.party').replace(/^<br>/, '')}</div>` : ''}${dep}</div>`;
  }).join('')}${H.add(PREFIX, 'pmline', 'Leader')}</div>`;
}
/* profiles saved before the line model: rows -> lines */
function migrate(d) {
  d.lines = [];
  (d.rows || []).forEach(r => {
    const base = {pmk:'pm' + U.uid(), pm:{no:r.no, img:r.img, name:r.name, life:r.life, cons:`MP for ${r.seat}${r.state ? ', ' + (ST_ABBR[r.state] || r.state) : ''}`, state:r.state}, start:r.start ? U.fmtDate(r.start) : '', end:r.end ? U.fmtDate(r.end) : '', party:{party:r.party, color:r.color || '', html:`<a>${r.partyName || ''}</a>`}, election:r.elections || '', ministry:r.ministry || '', monarch:'', ref:'', seats:null};
    if (r.dpmStatus === 'normal' && r.dpms && r.dpms.length) r.dpms.forEach(x => d.lines.push(Object.assign(U.clone(base), {dep:{name:x.name, life:x.life, cons:`MP for ${x.seat}`, state:x.state, img:x.img}, depParty:{party:x.party, note:''}, depStatus:'normal'})));
    else d.lines.push(Object.assign(base, {dep:null, depParty:null, depStatus:r.dpmStatus === 'none' ? 'none' : 'vacant'}));
  });
  delete d.rows;
}
/* wikitext: the same merged grid, with rowspans */
// Preserve Wikipedia destinations and display names when exporting party cells.
function partyWiki(value, W) {
  return String(value || '').split(/(<a\b[^>]*>[\s\S]*?<\/a>)/gi).map(piece => {
    const match = piece.match(/^<a\b[^>]*href=["']https:\/\/en\.wikipedia\.org\/wiki\/([^"'?#]+)["']/i);
    if (!match) return piece.trim() ? piece.replace(piece.trim(),()=>W(piece)) : piece;
    const title = match[1].replace(/_/g,' ');
    return '[[' + title + '|' + W(piece) + ']]';
  }).join('');
}
function wikitext(page, ctx) {
  if (page.variant === 'presidents') return presWikitext(page, ctx);
  const d = page.data, v = page.variant, o = {seats:false, deputy:v !== 'pmonly' && d.showDeputy !== false, monarch:v !== 'premier' && d.showMonarch !== false, ref:v === 'pmonly' && d.showRef !== false};
  const across = Object.assign(v === 'pmonly' ? {} : {party:true, election:true, seats:true, dep:true, depParty:true}, d.mergeAcross || {});
  const L = d.lines || [], cols = columns(page, o), sp = spans(L, cols, across), W = WS.wtx.v;
  const R = n => n > 1 ? `rowspan="${n}" | ` : '';
  let s = `{| class="wikitable" style="text-align:center"\n! scope="col" rowspan="2" | <abbr title="Number">No.</abbr>\n! scope="col" rowspan="2" | Portrait\n! scope="col" rowspan="2" | Name<br /><span style="font-size: 85%;">(Birth–Death)<br />Constituency</span>\n! scope="col" colspan="3" | Term of office\n! scope="col" colspan="2" rowspan="2" | Political<br />party\n! scope="col" rowspan="2" | Election<br /><span style="font-size: 85%;">(Parliament)</span>\n! scope="col" rowspan="2" | Ministry\n${o.deputy ? `! scope="col" colspan="4" rowspan="2" | ${v === 'premier' ? 'Deputy Premier' : 'Deputy Prime Minister (or closest equivalent)'}\n` : ''}${o.monarch ? '! scope="col" rowspan="2" | Monarch(s)\n' : ''}${o.ref ? '! scope="col" rowspan="2" | <abbr title="Reference(s)">Ref.</abbr>\n' : ''}|-\n! Took office !! Left office !! Time in office\n`;
  const file = ref => { const f = WS.wtx.img(ref); return f ? `[[File:${f}|upright=0.4]]` : ''; };
  L.forEach((ln, i) => {
    s += '|-\n';
    cols.forEach(c => { const n = sp[c.id][i]; if (!n) return; const r = R(n), p = ln.pm || {}, before = s.length;
      if (c.id === 'pm') s += `! scope="row" ${r}${W(p.no)}\n| ${r}${file(p.img)}\n| ${r}[[${W(p.name)}]]<br /><span style="font-size: 85%;">(${W(p.life)})</span><br /><span style="font-size: 85%;">${[p,...(p.additionalSeats || [])].map(seat=>W(seat.cons)).join('<br />')}</span>\n| ${r}${W(ln.start)}\n| ${r}${W(ln.end) || 'Incumbent'}\n| ${r}${W(ln.durOv || U.duration(U.text(ln.start), /^incumbent$/i.test(U.text(ln.end).trim()) ? '' : U.text(ln.end)))}\n`;
      if (c.id === 'party') s += `! ${r}style="background:${(ln.party || {}).color || ctx.pcol((ln.party || {}).party)};" |\n| ${r}${partyWiki((ln.party || {}).html,W)}${ln.party?.note ? `<br /><span style="font-size: 85%;">${partyWiki(ln.party.note,W)}</span>` : ''}\n`;
      if (c.id === 'election') s += `| ${r}${W(ln.election)}\n`;
      if (c.id === 'ministry') s += `| ${r}${W(ln.ministry)}\n`;
      if (c.id === 'dep') s += ln.depStatus === 'normal' && ln.dep ? `| ${r}${file(ln.dep.img)}\n| ${r}[[${W(ln.dep.name)}]]<br /><span style="font-size: 85%;">(${W(ln.dep.life)})<br />${W(ln.dep.cons)}</span>\n` : `| ${r}colspan="4" | ''${ln.depStatus === 'none' ? 'Office did not exist' : ln.vacancyDates ? 'Vacant (' + esc(ln.vacancyDates) + ')' : 'Vacant'}''\n`;
      if (c.id === 'depParty' && ln.depStatus === 'normal' && ln.dep) s += `! ${r}style="background:${(ln.depParty || {}).color || ctx.pcol((ln.depParty || {}).party)};" |\n| ${r}[[${W(ctx.party((ln.depParty || {}).party) ? ctx.party(ln.depParty.party).full : '')}|${W(ctx.pname((ln.depParty || {}).party))}]]${ln.depParty && ln.depParty.note ? `<br /><span style="font-size: 85%;">${partyWiki(ln.depParty.note,W)}</span>` : ''}\n`;
      if (c.id === 'monarch') {
        const portrait = monarchPortrait(ln);
        const pic = portrait?.file ? file('File:' + portrait.file) : file(portrait?.src);
        s += `| ${r}${pic ? pic + '<br />' : ''}${W(monarchText(ln))}\n`;
      }
      if (c.id === 'ref') s += `| ${r}${W(ln.ref)}\n`;
      // Wikitext can carry section text and rules, but has no pixel offsets.
      if (ln.cellLayout && s.length > before) {
        let part = 0;
        s = s.slice(0,before) + s.slice(before).replace(/\n(?=[|!] |$)/g, () => {
          const extra = ln.cellLayout[c.cells[part++]]?.sections || [];
          return extra.map(section => '<hr />' + W(section.text)).join('') + '\n';
        });
      }
    });
  });
  return s + '|}';
}

const m = WS.registry.get('AU', 'pmlist');
m.render = render;
m.wikitext = wikitext;
m.create = function(ctx, o) {
  if (o.variant === 'premier') {
    const st = o.state || 'NSW', s = ctx.data.states[st];
    return {title:`List of premiers of ${s.name}`, lead:`The <b>premier of ${s.name}</b> is the head of government of the state of ${s.name}.`, data:{state:st, lines:[newLine({pm:{no:'1', img:s.leader.img, name:s.leader.name, life:'', cons:'MLA', state:st}, party:{party:s.leader.party, color:'', html:`<a>${ctx.pname(s.leader.party)}</a>`}})]}};
  }
  const lines = o.irl === false ? [newLine()] : U.clone(ctx.data.pmLines);
  return {title:'List of prime ministers of Australia', lead:'', data:{lines, seatVersion:1, deputyVersion:1, partyNotesVersion:3, showMonarch:true, compact:false}};
};
WS.pmTools = {electionLink, newLine, newUSLine, newDep, spans, columns, presColumns, PREFIX};
})();
