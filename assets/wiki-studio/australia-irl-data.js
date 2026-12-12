/* Hidden Wikipedia Studio — built-in IRL Australian dataset (Phase 1).
   Real-world figures as of December 2026. Party colours: `color` is the main site's palette
   (COL in assets/js/pm-list.js, checked by wiki-studio.test.js); `wiki` is the English Wikipedia
   party colour, used when a profile's colour scheme is set to "Wikipedia".
   Portraits: local site assets where the site already has them; "wp:Article_title" is resolved at
   runtime to the article's lead image through the Wikipedia API. */
(function(){
'use strict';
/* Portraits draw from each article's default Wikipedia lead image ("wp:Title"); the main site's local
   photo after "|" is used only if Wikipedia returns no image (or is unreachable). */
const TITLES = {'angus-taylor':'Angus_Taylor_(politician)', 'roger-cook':'Roger_Cook_(politician)', 'david-farley':'David_Farley_(politician)', 'charles-iii':'Charles_III',
  'sen-matthew-canavan':'Matt_Canavan', 'sen-david-shoebridge':'David_Shoebridge', 'malcolm-turnbull-commons':'Malcolm_Turnbull', 'michael-mccormack':'Michael_McCormack_(Australian_politician)'};
const titleOf = n => TITLES[n] || n.replace(/^sen-/, '').split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join('_').replace(/^Mc([a-z])/, (m, c) => 'Mc' + c.toUpperCase()).replace(/_Mc([a-z])/g, (m, c) => '_Mc' + c.toUpperCase());
const I = n => 'wp:' + titleOf(n) + '|assets/img/members/' + n + '.jpg';
const W = t => 'wp:' + t;

const parties = {
  alp:   {name:'Labor', full:'Australian Labor Party', short:'ALP', color:'#E03A40', wiki:'#DE3533', icon:'alp', article:'Australian_Labor_Party'},
  lib:   {name:'Liberal', full:'Liberal Party of Australia', short:'LIB', color:'#1C4F9C', wiki:'#0047AB', icon:'lib', article:'Liberal_Party_of_Australia'},
  nat:   {name:'National', full:'National Party of Australia', short:'NAT', color:'#006644', wiki:'#006644', icon:'nat', article:'National_Party_of_Australia'},
  cp:    {name:'Country', full:'Country Party', short:'CP', color:'#006644', wiki:'#006644', icon:'nat', article:'National_Party_of_Australia', historical:true},
  lnp:   {name:'Liberal National', full:'Liberal National Party of Queensland', short:'LNP', color:'#2E8FD9', wiki:'#1C4F9C', icon:'lnp', article:'Liberal_National_Party_of_Queensland'},
  clp:   {name:'Country Liberal', full:'Country Liberal Party', short:'CLP', color:'#F5821F', wiki:'#F58220', icon:'', article:'Country_Liberal_Party'},
  coa:   {name:'Coalition', full:'Liberal–National Coalition', short:'COA', color:'#1C4F9C', wiki:'#0047AB', icon:'lib', article:'Coalition_(Australia)', coalition:['lib','nat','lnp','clp']},
  grn:   {name:'Greens', full:'Australian Greens', short:'GRN', color:'#10C25B', wiki:'#10C25B', icon:'grn', article:'Australian_Greens'},
  onp:   {name:'One Nation', full:'Pauline Hanson’s One Nation', short:'ON', color:'#F47920', wiki:'#F36D24', icon:'onp', article:'Pauline_Hanson%27s_One_Nation'},
  ind:   {name:'Independent', full:'Independent', short:'IND', color:'#888888', wiki:'#AAAAAA', icon:'ind', article:'Independent_politician'},
  teal:  {name:'Teal independent', full:'Teal independents', short:'TEAL', color:'#0FA3B1', wiki:'#008080', icon:'ind', article:'Teal_independents'},
  csa:   {name:'Community Strong', full:'Community Strong Australia', short:'CSA', color:'#0FA3B1', wiki:'#0FA3B1', icon:'csa', article:'', fictional:true},
  kap:   {name:'Katter’s Australian', full:'Katter’s Australian Party', short:'KAP', color:'#8B2635', wiki:'#B50204', icon:'kap', article:'Katter%27s_Australian_Party'},
  xen:   {name:'Centre Alliance', full:'Centre Alliance', short:'CA', color:'#FFA24C', wiki:'#FF6300', icon:'xen', article:'Centre_Alliance'},
  dem:   {name:'Democrats', full:'Australian Democrats', short:'DEM', color:'#B88200', wiki:'#FFCC00', icon:'dem', article:'Australian_Democrats'},
  dlp:   {name:'Democratic Labour', full:'Democratic Labour Party', short:'DLP', color:'#B3202A', wiki:'#B3202A', icon:'dlp', article:'Democratic_Labour_Party_(Australia)'},
  uap:   {name:'United Australia', full:'United Australia Party (1931)', short:'UAP', color:'#091C39', wiki:'#091C39', icon:'uap', article:'United_Australia_Party_(1931)', historical:true},
  natp:  {name:'Nationalist', full:'Nationalist Party of Australia', short:'NAT', color:'#2B5B84', wiki:'#2B5B84', icon:'natp', article:'Nationalist_Party_of_Australia', historical:true},
  prot:  {name:'Protectionist', full:'Protectionist Party', short:'PROT', color:'#E8A33D', wiki:'#E8A33D', icon:'', article:'Protectionist_Party', historical:true},
  ft:    {name:'Free Trade', full:'Free Trade Party', short:'FT', color:'#2E64C2', wiki:'#2E64C2', icon:'', article:'Free_Trade_Party', historical:true},
  cwl:   {name:'Commonwealth Liberal', full:'Commonwealth Liberal Party', short:'CLP', color:'#4E6EB1', wiki:'#4E6EB1', icon:'', article:'Commonwealth_Liberal_Party', historical:true},
  nlab:  {name:'National Labor', full:'National Labor Party', short:'NL', color:'#E84A5F', wiki:'#E84A5F', icon:'', article:'National_Labor_Party', historical:true},
  ffp:   {name:'Family First', full:'Family First Party', short:'FFP', color:'#2B8FD6', wiki:'#2B8FD6', icon:'', article:'Family_First_Party_(2021)'},
  hmp:   {name:'Legalise Cannabis', full:'Legalise Cannabis Australia', short:'LCA', color:'#7AB51D', wiki:'#7AB51D', icon:'', article:'Legalise_Cannabis_Australia'},
  ajp:   {name:'Animal Justice', full:'Animal Justice Party', short:'AJP', color:'#0B7B5B', wiki:'#0B7B5B', icon:'', article:'Animal_Justice_Party'},
  ltp:   {name:'Libertarian', full:'Libertarian Party', short:'LBT', color:'#C4904A', wiki:'#C4904A', icon:'', article:'Libertarian_Party_(Australia)'},
  asp:   {name:'Shooters, Fishers and Farmers', full:'Shooters, Fishers and Farmers Party', short:'SFF', color:'#5A6B2B', wiki:'#5A6B2B', icon:'', article:'Shooters,_Fishers_and_Farmers_Party'},
  vns:   {name:'Victorian Socialists', full:'Victorian Socialists', short:'VS', color:'#E0457B', wiki:'#E0457B', icon:'', article:'Victorian_Socialists'},
  uapp:  {name:'Trumpet of Patriots', full:'Trumpet of Patriots', short:'TOP', color:'#FFD100', wiki:'#FFD100', icon:'', article:'Trumpet_of_Patriots'},
  oth:   {name:'Others', full:'Others', short:'OTH', color:'#8A7560', wiki:'#8A7560', icon:'', article:''}
};

const states = {
  NSW:{name:'New South Wales', flag:'assets/img/flags/nsw.png', fedSeats:46, house:'bicameral', lower:{name:'Legislative Assembly', seats:93}, upper:{name:'Legislative Council', seats:42}, title:'Premier', leader:{name:'Chris Minns', party:'alp', img:I('chris-minns')}},
  VIC:{name:'Victoria', flag:'assets/img/flags/vic.png', fedSeats:38, house:'bicameral', lower:{name:'Legislative Assembly', seats:88}, upper:{name:'Legislative Council', seats:40}, title:'Premier', leader:{name:'Jess Wilson', party:'lib', img:W('Jess_Wilson_(politician)')}},
  QLD:{name:'Queensland', flag:'assets/img/flags/qld.png', fedSeats:30, house:'unicameral', lower:{name:'Legislative Assembly', seats:93}, upper:null, title:'Premier', leader:{name:'David Crisafulli', party:'lnp', img:I('david-crisafulli')}},
  WA: {name:'Western Australia', flag:'assets/img/flags/wa.png', fedSeats:16, house:'bicameral', lower:{name:'Legislative Assembly', seats:59}, upper:{name:'Legislative Council', seats:37}, title:'Premier', leader:{name:'Roger Cook', party:'alp', img:I('roger-cook')}},
  SA: {name:'South Australia', flag:'assets/img/flags/sa.png', fedSeats:10, house:'bicameral', lower:{name:'House of Assembly', seats:47}, upper:{name:'Legislative Council', seats:22}, title:'Premier', leader:{name:'Peter Malinauskas', party:'alp', img:I('peter-malinauskas')}},
  TAS:{name:'Tasmania', flag:'assets/img/flags/tas.png', fedSeats:5, house:'bicameral', hareClark:true, lower:{name:'House of Assembly', seats:35}, upper:{name:'Legislative Council', seats:15}, title:'Premier', leader:{name:'Jeremy Rockliff', party:'lib', img:W('Jeremy_Rockliff')}},
  ACT:{name:'Australian Capital Territory', flag:'assets/img/flags/act.png', fedSeats:3, house:'unicameral', hareClark:true, lower:{name:'Legislative Assembly', seats:25}, upper:null, title:'Chief Minister', leader:{name:'Andrew Barr', party:'alp', img:W('Andrew_Barr')}},
  NT: {name:'Northern Territory', flag:'assets/img/flags/nt.png', fedSeats:2, house:'unicameral', lower:{name:'Legislative Assembly', seats:25}, upper:null, title:'Chief Minister', leader:{name:'Lia Finocchiaro', party:'clp', img:W('Lia_Finocchiaro')}}
};
Object.values(states).forEach(s => { s.lower.majority = Math.floor(s.lower.seats/2)+1; if (s.upper) s.upper.majority = Math.floor(s.upper.seats/2)+1; });

const monarchs = [
  {name:'Victoria', end:'1901-01-22'}, {name:'Edward VII', end:'1910-05-06'}, {name:'George V', end:'1936-01-20'},
  {name:'Edward VIII', end:'1936-12-11'}, {name:'George VI', end:'1952-02-06'}, {name:'Elizabeth II', end:'2022-09-08'}, {name:'Charles III', end:null}
];

/* Prime ministers: one entry per continuous term. [no, name, lifespan, seat, state, party, partyNote, img, start, end, elections, ministry, dpms]
   dpms: [] = office did not exist (before 1968); each dpm: [name, lifespan, seat, state, party, img] */
const D = {
  mcewen:['John McEwen','1900–1980','Murray','VIC','cp',W('John_McEwen')],
  anthony:['Doug Anthony','1929–2020','Richmond','NSW','cp',W('Doug_Anthony')],
  anthonyN:['Doug Anthony','1929–2020','Richmond','NSW','nat',W('Doug_Anthony')],
  barnard:['Lance Barnard','1919–1997','Bass','TAS','alp',I('lance-barnard')],
  cairns:['Jim Cairns','1914–2003','Lalor','VIC','alp',W('Jim_Cairns')],
  crean:['Frank Crean','1916–2008','Melbourne Ports','VIC','alp',W('Frank_Crean')],
  bowen:['Lionel Bowen','1922–2012','Kingsford Smith','NSW','alp',W('Lionel_Bowen')],
  keating:['Paul Keating','b. 1944','Blaxland','NSW','alp',I('paul-keating')],
  howe:['Brian Howe','b. 1936','Batman','VIC','alp',W('Brian_Howe')],
  beazley:['Kim Beazley','b. 1948','Brand','WA','alp',W('Kim_Beazley')],
  fischer:['Tim Fischer','1946–2019','Farrer','NSW','nat',W('Tim_Fischer')],
  anderson:['John Anderson','b. 1956','Gwydir','NSW','nat',W('John_Anderson_(Australian_politician)')],
  vaile:['Mark Vaile','b. 1956','Lyne','NSW','nat',W('Mark_Vaile')],
  gillard:['Julia Gillard','b. 1961','Lalor','VIC','alp',I('julia-gillard')],
  swan:['Wayne Swan','b. 1954','Lilley','QLD','alp',I('wayne-swan')],
  albanese:['Anthony Albanese','b. 1963','Grayndler','NSW','alp',I('anthony-albanese')],
  truss:['Warren Truss','b. 1948','Wide Bay','QLD','nat',I('warren-truss')],
  joyce:['Barnaby Joyce','b. 1967','New England','NSW','nat',I('barnaby-joyce')],
  mccormack:['Michael McCormack','b. 1964','Riverina','NSW','nat',I('michael-mccormack')],
  marles:['Richard Marles','b. 1967','Corio','VIC','alp',I('richard-marles')]
};
const PM = [
  [1,'Edmund Barton','1849–1920','Hunter','NSW','prot','',W('Edmund_Barton'),'1901-01-01','1903-09-24','1901','Barton',[]],
  [2,'Alfred Deakin','1856–1919','Ballaarat','VIC','prot','',W('Alfred_Deakin'),'1903-09-24','1904-04-27','1903','Deakin (1st)',[]],
  [3,'Chris Watson','1867–1941','Bland','NSW','alp','Labour',W('Chris_Watson'),'1904-04-27','1904-08-18','—','Watson',[]],
  [4,'George Reid','1845–1918','East Sydney','NSW','ft','',W('George_Reid_(Australian_politician)'),'1904-08-18','1905-07-05','—','Reid',[]],
  [2,'Alfred Deakin','1856–1919','Ballaarat','VIC','prot','',W('Alfred_Deakin'),'1905-07-05','1908-11-13','1906','Deakin (2nd)',[]],
  [5,'Andrew Fisher','1862–1928','Wide Bay','QLD','alp','Labour',W('Andrew_Fisher'),'1908-11-13','1909-06-02','—','Fisher (1st)',[]],
  [2,'Alfred Deakin','1856–1919','Ballaarat','VIC','cwl','',W('Alfred_Deakin'),'1909-06-02','1910-04-29','—','Deakin (3rd)',[]],
  [5,'Andrew Fisher','1862–1928','Wide Bay','QLD','alp','Labor',W('Andrew_Fisher'),'1910-04-29','1913-06-24','1910','Fisher (2nd)',[]],
  [6,'Joseph Cook','1860–1947','Parramatta','NSW','cwl','',W('Joseph_Cook'),'1913-06-24','1914-09-17','1913','Cook',[]],
  [5,'Andrew Fisher','1862–1928','Wide Bay','QLD','alp','',W('Andrew_Fisher'),'1914-09-17','1915-10-27','1914','Fisher (3rd)',[]],
  [7,'Billy Hughes','1862–1952','West Sydney (to 1917)<br>Bendigo','NSW','natp','Labor (to 1916)<br>National Labor (1916–17)',W('Billy_Hughes'),'1915-10-27','1923-02-09','1917<br>1919<br>1922','Hughes (1st–5th)',[]],
  [8,'Stanley Bruce','1883–1967','Flinders','VIC','natp','(<i>Coalition</i>)',W('Stanley_Bruce'),'1923-02-09','1929-10-22','1925<br>1928','Bruce (1st–3rd)',[]],
  [9,'James Scullin','1876–1953','Yarra','VIC','alp','',W('James_Scullin'),'1929-10-22','1932-01-06','1929','Scullin',[]],
  [10,'Joseph Lyons','1879–1939','Wilmot','TAS','uap','',W('Joseph_Lyons'),'1932-01-06','1939-04-07','1931<br>1934<br>1937','Lyons (1st–4th)',[]],
  [11,'Earle Page','1880–1961','Cowper','NSW','cp','(<i>Coalition</i>)',W('Earle_Page'),'1939-04-07','1939-04-26','—','Page',[]],
  [12,'Robert Menzies','1894–1978','Kooyong','VIC','uap','',I('robert-menzies'),'1939-04-26','1941-08-29','1940','Menzies (1st–3rd)',[]],
  [13,'Arthur Fadden','1894–1973','Darling Downs','QLD','cp','(<i>Coalition</i>)',W('Arthur_Fadden'),'1941-08-29','1941-10-07','—','Fadden',[]],
  [14,'John Curtin','1885–1945','Fremantle','WA','alp','',I('john-curtin'),'1941-10-07','1945-07-05','1943','Curtin (1st–2nd)',[]],
  [15,'Frank Forde','1890–1983','Capricornia','QLD','alp','',W('Frank_Forde'),'1945-07-06','1945-07-13','—','Forde',[]],
  [16,'Ben Chifley','1885–1951','Macquarie','NSW','alp','',I('ben-chifley'),'1945-07-13','1949-12-19','1946','Chifley (1st–2nd)',[]],
  [12,'Robert Menzies','1894–1978','Kooyong','VIC','lib','(<i>Coalition</i>)',I('robert-menzies'),'1949-12-19','1966-01-26','1949<br>1951<br>1954<br>1955<br>1958<br>1961<br>1963','Menzies (4th–10th)',[]],
  [17,'Harold Holt','1908–1967','Higgins','VIC','lib','(<i>Coalition</i>)',W('Harold_Holt'),'1966-01-26','1967-12-19','1966','Holt (1st–2nd)',[]],
  [18,'John McEwen','1900–1980','Murray','VIC','cp','(<i>Coalition</i>)',W('John_McEwen'),'1967-12-19','1968-01-10','—','McEwen',[]],
  [19,'John Gorton','1911–2002','Senator for Victoria (to 1968)<br>Higgins','VIC','lib','(<i>Coalition</i>)',W('John_Gorton'),'1968-01-10','1971-03-10','1969','Gorton (1st–2nd)',['mcewen','anthony']],
  [20,'William McMahon','1908–1988','Lowe','NSW','lib','(<i>Coalition</i>)',W('William_McMahon'),'1971-03-10','1972-12-05','—','McMahon',['anthony']],
  [21,'Gough Whitlam','1916–2014','Werriwa','NSW','alp','',I('gough-whitlam'),'1972-12-05','1975-11-11','1972<br>1974','Whitlam (1st–2nd)',['barnard','cairns','crean']],
  [22,'Malcolm Fraser','1930–2015','Wannon','VIC','lib','(<i>Coalition</i>)',W('Malcolm_Fraser'),'1975-11-11','1983-03-11','1975<br>1977<br>1980','Fraser (1st–4th)',['anthonyN']],
  [23,'Bob Hawke','1929–2019','Wills','VIC','alp','',I('bob-hawke'),'1983-03-11','1991-12-20','1983<br>1984<br>1987<br>1990','Hawke (1st–4th)',['bowen','keating','howe']],
  [24,'Paul Keating','b. 1944','Blaxland','NSW','alp','',I('paul-keating'),'1991-12-20','1996-03-11','1993','Keating (1st–2nd)',['howe','beazley']],
  [25,'John Howard','b. 1939','Bennelong','NSW','lib','(<i>Coalition</i>)',I('john-howard'),'1996-03-11','2007-12-03','1996<br>1998<br>2001<br>2004','Howard (1st–4th)',['fischer','anderson','vaile']],
  [26,'Kevin Rudd','b. 1957','Griffith','QLD','alp','',I('kevin-rudd'),'2007-12-03','2010-06-24','2007','Rudd (1st)',['gillard']],
  [27,'Julia Gillard','b. 1961','Lalor','VIC','alp','',I('julia-gillard'),'2010-06-24','2013-06-27','2010','Gillard (1st–2nd)',['swan']],
  [26,'Kevin Rudd','b. 1957','Griffith','QLD','alp','',I('kevin-rudd'),'2013-06-27','2013-09-18','—','Rudd (2nd)',['albanese']],
  [28,'Tony Abbott','b. 1957','Warringah','NSW','lib','(<i>Coalition</i>)',I('tony-abbott'),'2013-09-18','2015-09-15','2013','Abbott',['truss']],
  [29,'Malcolm Turnbull','b. 1954','Wentworth','NSW','lib','(<i>Coalition</i>)',I('malcolm-turnbull-commons'),'2015-09-15','2018-08-24','2016','Turnbull (1st–2nd)',['truss','joyce','mccormack']],
  [30,'Scott Morrison','b. 1968','Cook','NSW','lib','(<i>Coalition</i>)',I('scott-morrison'),'2018-08-24','2022-05-23','2019','Morrison (1st–2nd)',['mccormack','joyce']],
  [31,'Anthony Albanese','b. 1963','Grayndler','NSW','alp','',I('anthony-albanese'),'2022-05-23','','2022<br>2025','Albanese (1st–2nd)',['marles']]
];
const pmList = PM.map(r => ({no:r[0], name:r[1], life:r[2], seat:r[3], state:r[4], party:r[5], partyNote:r[6], img:r[7], start:r[8], end:r[9], elections:r[10], ministry:r[11],
  dpms:r[12].map(k => { const d = D[k]; return {name:d[0], life:d[1], seat:d[2], state:d[3], party:d[4], img:d[5]}; }),
  dpmStatus: r[12].length ? 'normal' : 'none'}));

const baseline = {
  asOf:'December 2026',
  monarch:{name:'Charles III', img:I('charles-iii'), title:'Monarch'},
  gg:{name:'Sam Mostyn', post:'AC', img:I('sam-mostyn'), title:'Governor-General'},
  pm:{name:'Anthony Albanese', party:'alp', seat:'Grayndler', state:'NSW', img:I('anthony-albanese')},
  dpm:{name:'Richard Marles', party:'alp', seat:'Corio', state:'VIC', img:I('richard-marles')},
  opp:{name:'Angus Taylor', party:'lib', seat:'Hume', state:'NSW', img:I('angus-taylor'), title:'Leader of the Opposition'},
  nat:{name:'Matt Canavan', party:'nat', seat:'Senator for Queensland', state:'QLD', img:I('sen-matthew-canavan'), title:'Leader of the Nationals'},
  grn:{name:'David Shoebridge', party:'grn', seat:'Senator for New South Wales', state:'NSW', img:I('sen-david-shoebridge'), title:'Leader of the Greens'},
  population:'27,536,874 (2025 estimate)', area:'7,688,287 km²', capital:'Canberra', largestCity:'Sydney',
  gdp:'A$2.7 trillion (2025)', currency:'Australian dollar (AUD)', anthem:'"Advance Australia Fair"', motto:'None (official)'
};

/* 2025 federal election (3 May 2025): AEC final figures. */
const federal2025 = {
  title:'2025 Australian federal election', prev:'2022', next:'2028', date:'3 May 2025',
  scope:'All 150 seats in the House of Representatives\n40 of the 76 seats in the Senate', houseSeats:150, senateSeats:76,
  registered:'18,098,797', turnout:'90.70%',
  candidates:[
    {name:'Anthony Albanese', img:I('anthony-albanese'), party:'alp', leaderSince:'30 May 2019', leaderSeat:'Grayndler', state:'NSW', lastElection:'77 seats, 32.58%', seatsBefore:77, seatsWon:94, primaryVotes:'5,354,138', primaryPct:'34.56', primarySwing:'1.98', tpp:'55.22', tppSwing:'3.09'},
    {name:'Peter Dutton', img:I('peter-dutton'), party:'coa', leaderSince:'30 May 2022', leaderSeat:'Dickson (lost)', state:'QLD', lastElection:'58 seats, 35.70%', seatsBefore:58, seatsWon:43, primaryVotes:'4,929,402', primaryPct:'31.82', primarySwing:'-3.88', tpp:'44.78', tppSwing:'-3.09',
      sub:[{party:'lib', seats:28}, {party:'nat', seats:15}]}
  ],
  others:[{party:'grn', seats:1}, {party:'xen', seats:1}, {party:'kap', seats:1}, {party:'ind', seats:10}],
  before:{name:'Anthony Albanese', party:'alp'}, after:{name:'Anthony Albanese', party:'alp'},
  mapCaption:'Results by electoral division'
};

/* 2026 Farrer by-election (9 May 2026): same figures as the main site's FARRER_BYE (assets/js/app.js). */
const farrer2026 = {
  title:'2026 Farrer by-election', prev:'2025', next:'', date:'9 May 2026', seat:'Farrer', state:'NSW',
  registered:'124,447', turnout:'87.50', turnoutSwing:'-6.55',
  reason:'Resignation of Sussan Ley', classic:false,
  candidates:[
    {name:'David Farley', party:'onp', img:I('david-farley'), votes:'39,978', pct:'39.5', swing:'32.9', tcp:'58,199', tcpPct:'57.5', tcpSwing:'57.5', finalist:true},
    {name:'Michelle Milthorpe', party:'ind', img:'', votes:'28,410', pct:'28.1', swing:'8.1', tcp:'42,941', tcpPct:'42.5', tcpSwing:'42.5', finalist:true},
    {name:'Raissa Butkowski', party:'lib', img:'', votes:'12,550', pct:'12.4', swing:'-31.0'},
    {name:'Brad Robertson', party:'nat', img:'', votes:'9,896', pct:'9.8', swing:'9.8'}
  ],
  before:{name:'Sussan Ley', party:'lib', img:I('sussan-ley')}, after:{name:'David Farley', party:'onp'},
  mapCaption:'Results by polling place'
};

window.WS_AU = { version:1, pic:I, parties, states, monarchs, pmList, baseline, presets:{federal2025, farrer2026} };
})();
