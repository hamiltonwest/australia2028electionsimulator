const DATA = window.SIM.DATA;
const FAC_NEW={'Stephen Conroy':'LR','Kristina Keneally':'LR','Daniel Andrews':'LL','Bill Shorten':'LR','Stephen Smith':'LR','Kevin Rudd':'LR','Annastacia Palaszczuk':'LR','Mark McGowan':'LR',
  'Julia Gillard':'LL','Wayne Swan':'LR','Chris Minns':'LR','Peter Malinauskas':'LR','Roger Cook':'LL',
  'Scott Morrison':'CR','Tony Abbott':'NR','Dominic Perrottet':'NR','Julie Bishop':'LM','Gladys Berejiklian':'LM','Christopher Pyne':'LM','Steven Marshall':'LM','Sussan Ley':'LM',
  'Peter Dutton':'NR','Peter Costello':'LM','Mike Baird':'LM','Matt Kean':'LM','David Crisafulli':'CR','Jeff Kennett':'LM',
  'Warren Truss':'N_QLD','John Barilaro':'N_NSW','Perin Davey':'N_NSW','Keith Pitt':'N_QLD','John Anderson':'N_NSW','Mark Vaile':'N_NSW','Dugald Saunders':'N_NSW'};
// comeback and outsider leaders (catalogue v15): vote effect comes from their traits (traits.js); h = enters at a pre-election by-election in a seat their party holds, c = contests a seat held by someone else, j = Joyce rejoins the Nationals
const NEWL={"Stephen Conroy": {"p": "Labor", "t": "h", "s": "Gellibrand", "st": "Vic", "inc": "Tim Watts"}, "Kristina Keneally": {"p": "Labor", "t": "h", "s": "Barton", "st": "NSW", "inc": "Ash Ambihaipahar"}, "Daniel Andrews": {"p": "Labor", "t": "h", "s": "Bruce", "st": "Vic", "inc": "Julian Hill"}, "Bill Shorten": {"p": "Labor", "t": "h", "s": "Maribyrnong", "st": "Vic", "inc": "Jo Briskey"}, "Stephen Smith": {"p": "Labor", "t": "h", "s": "Perth", "st": "WA", "inc": "Patrick Gorman"}, "Kevin Rudd": {"p": "Labor", "t": "h", "s": "Griffith", "st": "Qld", "inc": "Renee Coffey"}, "Annastacia Palaszczuk": {"p": "Labor", "t": "h", "s": "Oxley", "st": "Qld", "inc": "Milton Dick"}, "Mark McGowan": {"p": "Labor", "t": "h", "s": "Brand", "st": "WA", "inc": "Madeleine King"}, "Julia Gillard": {"p": "Labor", "t": "h", "s": "Lalor", "st": "Vic", "inc": "Joanne Ryan"}, "Wayne Swan": {"p": "Labor", "t": "h", "s": "Lilley", "st": "Qld", "inc": "Anika Wells"}, "Chris Minns": {"p": "Labor", "t": "h", "s": "Banks", "st": "NSW", "inc": "Zhi Soon"}, "Peter Malinauskas": {"p": "Labor", "t": "h", "s": "Adelaide", "st": "SA", "inc": "Steve Georganas"}, "Roger Cook": {"p": "Labor", "t": "h", "s": "Burt", "st": "WA", "inc": "Matt Keogh"}, "Scott Morrison": {"p": "Coalition", "t": "h", "s": "Cook", "st": "NSW", "inc": "Simon Kennedy"}, "Tony Abbott": {"p": "Coalition", "t": "c", "s": "Warringah", "st": "NSW", "inc": ""}, "Dominic Perrottet": {"p": "Coalition", "t": "c", "s": "Bradfield", "st": "NSW", "inc": ""}, "Julie Bishop": {"p": "Coalition", "t": "c", "s": "Curtin", "st": "WA", "inc": ""}, "Gladys Berejiklian": {"p": "Coalition", "t": "c", "s": "Bennelong", "st": "NSW", "inc": ""}, "Christopher Pyne": {"p": "Coalition", "t": "c", "s": "Sturt", "st": "SA", "inc": ""}, "Steven Marshall": {"p": "Coalition", "t": "c", "s": "Boothby", "st": "SA", "inc": ""}, "Campbell Newman": {"p": "Coalition", "t": "c", "s": "Brisbane", "st": "Qld", "inc": ""}, "Peter Dutton": {"p": "Coalition", "t": "c", "s": "Dickson", "st": "Qld", "inc": ""}, "Peter Costello": {"p": "Coalition", "t": "c", "s": "Chisholm", "st": "Vic", "inc": ""}, "Mike Baird": {"p": "Coalition", "t": "c", "s": "Mackellar", "st": "NSW", "inc": ""}, "Matt Kean": {"p": "Coalition", "t": "h", "s": "Berowra", "st": "NSW", "inc": "Julian Leeser"}, "David Crisafulli": {"p": "Coalition", "t": "h", "s": "Fadden", "st": "Qld", "inc": "Cameron Caldwell"}, "Jeff Kennett": {"p": "Coalition", "t": "c", "s": "Menzies", "st": "Vic", "inc": ""}, "Warren Truss": {"p": "Nationals", "t": "h", "s": "Wide Bay", "st": "Qld", "inc": "Llew O'Brien"}, "John Barilaro": {"p": "Nationals", "t": "c", "s": "Eden-Monaro", "st": "NSW", "inc": ""}, "Barnaby Joyce": {"p": "Nationals", "t": "x", "s": "New England", "st": "NSW", "inc": ""}, "Perin Davey": {"p": "Nationals", "t": "h", "s": "Riverina", "st": "NSW", "inc": "Michael McCormack"}, "Keith Pitt": {"p": "Nationals", "t": "h", "s": "Hinkler", "st": "Qld", "inc": "David Batt"}, "John Anderson": {"p": "Nationals", "t": "h", "s": "Parkes", "st": "NSW", "inc": "Jamie Chaffey"}, "Mark Vaile": {"p": "Nationals", "t": "h", "s": "Lyne", "st": "NSW", "inc": "Alison Penfold"}, "Dugald Saunders": {"p": "Nationals", "t": "c", "s": "Calare", "st": "NSW", "inc": ""}, "Cory Bernardi": {"p": "One Nation", "t": "c", "s": "Barker", "st": "SA", "inc": ""}, "Mark Latham": {"p": "One Nation", "t": "c", "s": "Hunter", "st": "NSW", "inc": ""}, "Bob Brown": {"p": "Greens", "t": "c", "s": "Franklin", "st": "Tas", "inc": ""}, "Adam Bandt": {"p": "Greens", "t": "c", "s": "Melbourne", "st": "Vic", "inc": ""}, "Max Chandler-Mather": {"p": "Greens", "t": "c", "s": "Griffith", "st": "Qld", "inc": ""}, "Richard Di Natale": {"p": "Greens", "t": "c", "s": "Wills", "st": "Vic", "inc": ""}, "Christine Milne": {"p": "Greens", "t": "c", "s": "Clark", "st": "Tas", "inc": ""}, "Cathy McGowan": {"p": "Community Strong", "t": "h", "s": "Indi", "st": "Vic", "inc": "Helen Haines"}, "Kerryn Phelps": {"p": "Community Strong", "t": "h", "s": "Wentworth", "st": "NSW", "inc": "Allegra Spender"}, "Simon Holmes à Court": {"p": "Community Strong", "t": "h", "s": "Kooyong", "st": "Vic", "inc": "Monique Ryan"}, "Sussan Ley": {"p": "Coalition", "t": "c", "s": "Farrer", "st": "NSW", "inc": ""}};
DATA.leaders.forEach(l=>{if(l.name==='Matt Canavan')l.seat='Capricornia (Qld)';if(l.name==='Barnaby Joyce')l.seat='New England (NSW)';});
DATA.leaders.push(...[{"party": "Labor", "name": "Stephen Conroy", "seat": "Gellibrand (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 60}, {"party": "Labor", "name": "Kristina Keneally", "seat": "Barton (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 61}, {"party": "Labor", "name": "Daniel Andrews", "seat": "Bruce (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 62}, {"party": "Labor", "name": "Bill Shorten", "seat": "Maribyrnong (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 63}, {"party": "Labor", "name": "Stephen Smith", "seat": "Perth (WA)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 64}, {"party": "Labor", "name": "Kevin Rudd", "seat": "Griffith (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 65}, {"party": "Labor", "name": "Annastacia Palaszczuk", "seat": "Oxley (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 66}, {"party": "Labor", "name": "Mark McGowan", "seat": "Brand (WA)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 67}, {"party": "Coalition", "name": "Scott Morrison", "seat": "Cook (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 68}, {"party": "Coalition", "name": "Tony Abbott", "seat": "Warringah (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 69}, {"party": "Coalition", "name": "Dominic Perrottet", "seat": "Bradfield (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 70}, {"party": "Coalition", "name": "Julie Bishop", "seat": "Curtin (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 71}, {"party": "Coalition", "name": "Gladys Berejiklian", "seat": "Bennelong (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 72}, {"party": "Coalition", "name": "Christopher Pyne", "seat": "Sturt (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 73}, {"party": "Coalition", "name": "Steven Marshall", "seat": "Boothby (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 74}, {"party": "Coalition", "name": "Campbell Newman", "seat": "Brisbane (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 75}, {"party": "Nationals", "name": "Warren Truss", "seat": "Wide Bay (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 77}, {"party": "Nationals", "name": "John Barilaro", "seat": "Eden-Monaro (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 78}, {"party": "Nationals", "name": "Barnaby Joyce", "seat": "New England (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 80}, {"party": "One Nation", "name": "Cory Bernardi", "seat": "Barker (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 82}, {"party": "One Nation", "name": "Mark Latham", "seat": "Hunter (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 83}, {"party": "Greens", "name": "Bob Brown", "seat": "Franklin (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 84}, {"party": "Greens", "name": "Adam Bandt", "seat": "Melbourne (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 86}, {"party": "Community Strong", "name": "Cathy McGowan", "seat": "Indi (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 87}, {"party": "Community Strong", "name": "Kerryn Phelps", "seat": "Wentworth (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 88}, {"party": "Community Strong", "name": "Simon Holmes à Court", "seat": "Kooyong (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 89},
  {"party": "Labor", "name": "Penny Wong", "seat": "Senator for South Australia", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 90},
  {"party": "Labor", "name": "Katy Gallagher", "seat": "Senator for the ACT", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 91},
  {"party": "Labor", "name": "Andrew Leigh", "seat": "Fenner (ACT)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 92},
  {"party": "Labor", "name": "Michelle Rowland", "seat": "Greenway (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 93},
  {"party": "Labor", "name": "Murray Watt", "seat": "Senator for Queensland", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 94},
  {"party": "Labor", "name": "Julia Gillard", "seat": "Lalor (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 95},
  {"party": "Labor", "name": "Wayne Swan", "seat": "Lilley (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 96},
  {"party": "Labor", "name": "Chris Minns", "seat": "Banks (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 97},
  {"party": "Labor", "name": "Peter Malinauskas", "seat": "Adelaide (SA)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 98},
  {"party": "Labor", "name": "Roger Cook", "seat": "Burt (WA)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 99},
  {"party": "Coalition", "name": "Jacinta Nampijinpa Price", "seat": "Senator for the NT", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 100},
  {"party": "Coalition", "name": "Jane Hume", "seat": "Senator for Victoria", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 101},
  {"party": "Coalition", "name": "Michaelia Cash", "seat": "Senator for WA", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 102},
  {"party": "Coalition", "name": "Alex Hawke", "seat": "Mitchell (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 103},
  {"party": "Coalition", "name": "Zoe McKenzie", "seat": "Flinders (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 104},
  {"party": "Coalition", "name": "Peter Dutton", "seat": "Dickson (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 105},
  {"party": "Coalition", "name": "Peter Costello", "seat": "Chisholm (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 106},
  {"party": "Coalition", "name": "Mike Baird", "seat": "Mackellar (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 107},
  {"party": "Coalition", "name": "Matt Kean", "seat": "Berowra (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 108},
  {"party": "Coalition", "name": "David Crisafulli", "seat": "Fadden (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 109},
  {"party": "Coalition", "name": "Jeff Kennett", "seat": "Menzies (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 110},
  {"party": "Nationals", "name": "Anne Webster", "seat": "Mallee (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 111},
  {"party": "Nationals", "name": "Perin Davey", "seat": "Riverina (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 112},
  {"party": "Nationals", "name": "Pat Conaghan", "seat": "Cowper (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 113},
  {"party": "Nationals", "name": "Keith Pitt", "seat": "Hinkler (Qld)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 114},
  {"party": "Nationals", "name": "Sam Birrell", "seat": "Nicholls (Vic)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 115},
  {"party": "Nationals", "name": "John Anderson", "seat": "Parkes (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 116},
  {"party": "Nationals", "name": "Mark Vaile", "seat": "Lyne (NSW)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 117},
  {"party": "Nationals", "name": "Dugald Saunders", "seat": "Calare (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 118},
  {"party": "Greens", "name": "Nick McKim", "seat": "Senator for Tasmania", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 119},
  {"party": "Greens", "name": "Steph Hodgins-May", "seat": "Senator for Victoria", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 120},
  {"party": "Greens", "name": "Max Chandler-Mather", "seat": "Griffith (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 121},
  {"party": "Greens", "name": "Richard Di Natale", "seat": "Wills (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 122},
  {"party": "Greens", "name": "Christine Milne", "seat": "Clark (candidate)", "d": [0, 0, 0, 0, 0], "sel": false, "rk": 123},
  {"party": "Australian Democrats", "name": "Leonie Green", "seat": "Not in Parliament", "d": [0, 0, 0, 0, 0], "sel": true, "rk": 124}]);
window.LABOR_SPLIT.install(DATA);
const DLPI=window.LABOR_SPLIT.group;
const D = ENGINE.prepare(DATA); if(window.FLOWS2025)D.seats.forEach(s=>{const f=FLOWS2025[s.n==="O'Donoghue"?'Grey':s.n];if(f&&f.lf)s.lf=f.lf;}); ENGINE.calibrate(D);
const P = DATA.groups;              // every party that stood in 2025: 0 ALP 1 COA 2 GRN 3 ON 4 IND, then minor parties
const NG = P.length, CG = DATA.colG;
const NATI = P.findIndex(g=>g.ab==='NAT');
const MINOR = P.map((_,j)=>j).filter(j=>j>=5&&j!==NATI).sort((a,b)=>DATA.prim25[b]-DATA.prim25[a]);
const ORD = [0,1,NATI,3,4,...MINOR,2],ORD0=ORD.slice();
const laborAdjacent=(ids,senate=false)=>LABOR_SPLIT_ON?window.LABOR_SPLIT.adjacent(ids,0,senate?window.LABOR_SPLIT.senate:DLPI):ids;
const the = g => g===4?'an independent':g===0&&LABOR_SPLIT_ON?'Labor':g===1?(SPLIT?'the Liberals':'the Coalition'):g===NATI?'the Nationals':g===2?'the Greens':P[g].n;
// ---- Coalition split: Liberals (group 1) and Nationals (NATI) become separate parties everywhere
let SPLIT=false, CIND_ON=false, LABOR_SPLIT_ON=false;
const P1=Object.assign({},P[1]), PRIM25=DATA.prim25.slice(), LAST0=DATA.last.slice(), CUR0=DATA.current.slice();
const CGS=DATA.colG.slice(), CGQ=DATA.colG.slice(); CGS[2]=NATI; CGQ[1]=NATI; CGQ[2]=NATI;
const cgFor=s=>!SPLIT?DATA.colG:(s.nr&&s.st==='QLD'?CGQ:CGS);
const CSAI=P.findIndex(g=>g.ab==='CSA');
function applyCind(on){CIND_ON=!!on;const k=P.findIndex(g=>g.ab==='CSA'),n=Object.keys(CINDS).length;DATA.current[k]=CUR0[k]+(on?n:0);DATA.current[4]=CUR0[4]-(on?n:0);}
function applyName(k){const n=CNAMES[k]||CNAMES[0];P[CSAI].n=n[0];P[CSAI].full=n[1];const sg=S2.groups.find(g=>g.k==='CSA');if(sg)sg.n=n[0];
  const sl=document.querySelector('label[for="s'+CSAI+'"] .sbx-lbl');if(sl)sl.textContent=n[0];}
function applySplit(on){
  SPLIT=!!on;
  P[1].n=on?'Liberal':P1.n; P[1].full=on?'Liberal Party of Australia':P1.full;
  {const sg=S2.groups.find(g=>g.k==='COA');if(sg)sg.n=on?'Liberal':'Coalition';}
  DATA.last=LAST0.slice(); DATA.current=CUR0.slice(); DATA.prim25=PRIM25.slice();
  if(on){DATA.last[1]=DATA.split.last[0];DATA.last[NATI]=DATA.split.last[1];DATA.current[1]=DATA.split.cur[0];DATA.current[NATI]=DATA.split.cur[1];
    let l=0,n=0;D.seats.forEach(s=>{const g=cgFor(s);s.b.forEach((v,j)=>{if(g[j]===1)l+=v*s.fv;else if(g[j]===NATI)n+=v*s.fv;});});
    DATA.prim25[NATI]=PRIM25[1]*n/(l+n); DATA.prim25[1]=PRIM25[1]*l/(l+n);}
  {const l1=document.querySelector('label[for="s1"] .sbx-lbl');if(l1)l1.textContent=on?'Liberal':'Coalition';
   const d1=$('s1')&&$('s1').closest('.ctl').querySelector('.desc');if(d1)d1.textContent=on?'Moves the Liberal vote only (Liberal and LNP members in the Liberal party room). The Nationals have their own slider while the Coalition is split.':DESC.s1;
   const sn=$('s'+NATI);if(sn){sn.closest('.ctl').hidden=!on;}}
  const ol=document.querySelector('.odd.coa .l'); if(ol) ol.textContent=on?'Liberal + National majority':'Coalition majority';
}
function applyLaborSplit(on){
  LABOR_SPLIT_ON=on;window.LABOR_SPLIT.apply(on,DATA,FAC,SENATE);
  document.documentElement.classList.toggle('labor-split',on);
  ORD.splice(0,ORD.length,...(on?window.LABOR_SPLIT.adjacent(ORD0):ORD0));
  document.querySelectorAll('#sandbox input[type="range"]').forEach(input=>{delete input.dataset.rc;});
  const label=document.querySelector('label[for="s0"] .sbx-lbl');if(label)label.textContent=P[0].n;
  const dl=$('s'+DLPI);if(dl)dl.closest('.ctl').hidden=!on;
  document.querySelectorAll('select option').forEach(option=>{
    if(option.value===String(DLPI)&&option.textContent==='Democratic Labor'){
      option.hidden=!on;option.disabled=!on;
      const sel=option.closest('select');
      if(!on&&sel&&sel.value===String(DLPI)){sel.value='0';sel.dispatchEvent(new Event('change',{bubbles:true}));}
    }
    if(option.value==='0'&&['Labor','Progressive Labor'].includes(option.textContent)){
      option.textContent=P[0].n;
      const sel=option.closest('select');
      const right=sel&&[...sel.options].find(o=>o.value===String(DLPI)&&o.textContent==='Democratic Labor');if(right)option.after(right);
    }
  });
  if(window.__syncSbx)window.__syncSbx();
}
// changes since the 2025 election (seat holders)
const HELD={'New England':'ON','Farrer':'ON','Wentworth':'CSA','Warringah':'CSA'}, HELDBY={'New England':'Barnaby Joyce','Farrer':'David Farley'};
const CHANGES=[['27 November 2025','New England','Barnaby Joyce resigns from the Nationals and later joins One Nation.','ON'],
  ['13 February 2026','—','Angus Taylor replaces Sussan Ley as Liberal leader and Leader of the Opposition.',null],
  ['10 March 2026','Maranoa','David Littleproud resigns as Nationals leader (stays MP for Maranoa).',null],
  ['9 May 2026','Farrer','One Nation’s David Farley wins the by-election after Sussan Ley resigns: the party’s first House seat won at an election.','ON'],
  ['25 June 2026','Warringah, Wentworth','Zali Steggall and Allegra Spender launch Community Strong Australia.','CSA'],
  ['30 September 2026','—','David Shoebridge replaces Larissa Waters as Greens leader.',null],
  ['2 June 2025','Senate (WA)','Senator Dorinda Cox leaves the Greens for Labor.','ALP'],
  ['13 May 2025','Senate (Vic)','Ralph Babet (United Australia) announces he will not recontest in 2028.',null],
  ['18 October 2025','Senate (Tas)','Peter Whish-Wilson (Greens) announces his retirement.',null],
  ['2026','Capricornia','Michelle Landry (LNP) will not recontest; Matt Canavan (Nationals) is the candidate.',null],
  ['2026','Grayndler','Hannah Ferguson announces she will run as an independent.',null],
  ['2026','Senate (SA)','Barbara Pocock (Greens) will retire; Isaac Astill heads the Greens ticket. Penny Wong and Don Farrell recontest for Labor.',null],
  ['2026','Senate (Tas)','Jonathon Duniam (Liberal) will retire; Sarah Courtney takes his place on the ticket.',null],
  ['2026','—','Trumpet of Patriots becomes the Australian Federation Party.',null]];
CHANGES.sort((a,b)=>new Date(/^\d{4}$/.test(a[0])?a[0]+'-12-31':a[0])-new Date(/^\d{4}$/.test(b[0])?b[0]+'-12-31':b[0]));
const gOf = s => {if(LABOR_SPLIT_ON&&s.inc==='ALP')return FAC[s.mem]==='LR'?DLPI:0;if(CIND_ON&&CINDS[s.n])return P.findIndex(g=>g.ab==='CSA');const g=HELD[s.n]?P.findIndex(g=>g.ab===HELD[s.n]) : s.inc==='IND'&&s.lc!==8 ? CG[s.lc] : INC[s.inc]; return g===1&&SPLIT&&s.nr?NATI:g;};
const col = i => getComputedStyle(document.documentElement).getPropertyValue('--'+P[i].k).trim();
const INC = {ALP:0,LNP:1,GRN:2,ON:3,IND:4};
const SL = P.map((g,j)=>[g.ab,g.n,j]).filter(r=>r[0]!=='OTH'||DATA.prim25[r[2]]>0);
const EV = window.SIM.EVENTS;
EV.forEach(e=>{e.opts[0]='Default';});   // the starting value of every event is the baseline (no change)
DATA.leaders.push(
  {party:'Coalition',name:'Anne Ruston',scenarioOnly:true,seat:'Senator for SA',d:[0,0,0,0,0],sel:false,rk:110},
  {party:'Coalition',name:'Andrew Bragg',scenarioOnly:true,seat:'Senator for NSW',d:[0,0,0,0,0],sel:false,rk:111}
);
DATA.leaders.push({party:'Community Strong',name:'David Pocock',scenarioOnly:true,seat:'Senator for ACT',d:[0,0,0,0,0],sel:false,rk:90});
const LP = ['Labor','Coalition','Nationals','One Nation','Greens','Community Strong',"Katter’s Australian",'Australian Democrats'];
// minor-party leaders (Wikipedia infoboxes, 2026); role shown when the party has no formal leader
const LEAD = {IND:{n:'N/A',na:1}, AFP:{n:'Suellen Wrightson'}, FFP:{n:'Lyle Shelton',r:'National director'}, HMP:{n:'Michael Balderstone',r:'President'},
  XEN:{n:'No leader',na:1}, CSA:{n:'No leader',na:1}, KAP:{n:'Robbie Katter'}, LTP:{n:'Anthony Bull',r:'President'}, GRPF:{n:'Gerard Rennick',s:'None (former senator)'},
  AJP:{n:'Bruce Poon',r:'President'}, AUC:{n:'Maryka Groenewald'}, ASP:{n:'Robert Borsak',r:'NSW leader',s:'NSW Legislative Council'}, SAL:{n:'Collective leadership'},
  VNS:{n:'Collective leadership'}, CEC:{n:'Craig Isherwood',r:'National leader'}, SOPA:{n:'Drew Wolfendale',r:'President'}, IAP:{n:'Owen Whyman',r:'Convenor'},
  IMO:{n:"Michael O'Neill"}, NAT:{n:'Matt Canavan',s:'Senator for Queensland'}, AUD:{n:'Leonie Green',r:'President'}, GAP:{n:'Rod Culleton'}, NAFD:{n:'—'}, OTH:{n:'—'}};
// Malcolm Turnbull as Community Strong leader stands in Wentworth (his seat 2004–2018) in place of the sitting member, with a local lift
const TB=()=>S.ldr&&S.ldr['Community Strong']==='Malcolm Turnbull';
function TBW(){const a=(S.seatAdj||[]).slice();
  // sitting MP retires: the party loses the member’s personal vote (about 2.5 points)
  Object.keys(S.retire||{}).forEach(n=>{const i=D.seats.findIndex(s=>s.n===n);if(i>=0)a.push({i,g:gOf(D.seats[i]),amt:-2.5});});
  // candidate quality: star candidate +3, strong local +1.5, scandal -4 for the chosen party
  Object.entries(S.cand||{}).forEach(([n,v])=>{const i=D.seats.findIndex(s=>s.n===n);if(i>=0&&v)a.push({i,g:v.g,amt:{star:3,local:1.5,scandal:-4}[v.q]||0});});if(TB()){const i=D.seats.findIndex(s=>s.n==='Wentworth');if(i>=0)a.push({i,g:P.findIndex(g=>g.ab==='CSA'),amt:4});}return a;}
// Prior federal leadership terms remain continuous when selected in the sandbox.
const ORIGINAL_LEADERSHIP={
  Labor:{
    'Anthony Albanese':{since:'30 May 2019'},
    'Bill Shorten':{since:'13 October 2013',seat:'Maribyrnong'}
  },
  Coalition:{
    'Sussan Ley':{since:'13 May 2025',seat:'Farrer'},
    'Scott Morrison':{since:'24 August 2018',seat:'Cook'},
    'Peter Dutton':{since:'30 May 2022',seat:'Dickson'},
    'Angus Taylor':{since:'13 February 2026'}
  },
  Nationals:{
    'Barnaby Joyce':{since:'11 February 2016',seat:'New England'},
    'Michael McCormack':{since:'26 February 2018',seat:'Riverina'},
    'David Littleproud':{since:'30 May 2022',seat:'Maranoa'}
  },
  Greens:{
    'Richard Di Natale':{since:'6 May 2015'},
    'Adam Bandt':{since:'4 February 2020',seat:'Melbourne'},
    'Larissa Waters':{since:'15 May 2025'},
    'Nick McKim':{since:'8 May 2025'},
    'David Shoebridge':{since:'30 September 2026'}
  },
  'One Nation':{'Pauline Hanson':{since:'18 November 2014'}},
  "Katter’s Australian":{'Bob Katter':{since:'5 June 2011'},'Robbie Katter':{since:'3 February 2020'}}
};
const originalLeadership=(party,name)=>S.campaign?null:ORIGINAL_LEADERSHIP[party]?.[name];
const originalIncumbent=(party,name)=>{
  if(!S.campaign&&S.incumbentFrydenberg&&party==='Coalition'&&name==='Josh Frydenberg')return 'Kooyong';
  return originalLeadership(party,name)?.seat;
};
const originalGroup=s=>{
  const g=HELD0[s.n]?P.findIndex(p=>p.ab===HELD0[s.n]):s.inc==='IND'&&s.lc!==8?CG[s.lc]:INC[s.inc];
  return g===1&&SPLIT&&s.nr?NATI:g;
};
function returningSeatCounts(){
  if(S.campaign)return;
  Object.entries(S.ldr||{}).forEach(([party,name])=>{
    const seat=originalIncumbent(party,name),s=D.seats.find(s=>s.n===seat);if(!s)return;
    const before=originalGroup(s),after=party==='Nationals'&&SPLIT?NATI:party==='Nationals'?1:SPG[party];
    if(before!==after&&before>=0&&after>=0){DATA.current[before]--;DATA.current[after]++;}
  });
}
const HELDBY0={...HELDBY},HELD0={...HELD};
function tbMember(){Object.keys(HELDBY).forEach(k=>delete HELDBY[k]);Object.assign(HELDBY,HELDBY0);Object.keys(HELD).forEach(k=>delete HELD[k]);Object.assign(HELD,HELD0);
  Object.keys(S.spec||{}).forEach(n=>{if(!S.spec[n])return;const r=NEWL[n];if(r&&r.t==='h')HELDBY[r.s]=n;else if(n==='Malcolm Turnbull')HELDBY['Wentworth']=n;});
  Object.entries(S.ldr||{}).forEach(([p,n])=>{const r=NEWL[n];if(!r||r.p!==p)return;if(r.t==='h')HELDBY[r.s]=n;if(r.t==='j')delete HELD[r.s];});
  if(TB())HELDBY['Wentworth']='Malcolm Turnbull';
  Object.entries(S.ldr||{}).forEach(([party,name])=>{
    const seat=originalIncumbent(party,name);if(!seat)return;
    HELDBY[seat]=name;
    HELD[seat]=party==='Nationals'?'NAT':P[SPG[party]].ab;
    if(party==='Nationals'&&!S.split)HELD[seat]='COA';
  });
}
// a challenger leader stands as a named candidate in their seat (no vote effect); an earlier one is removed
// speculative candidates: off by default, toggled in the sandbox; one tied to a leader is switched on when that leader is picked
const SPG={Labor:0,Coalition:1,Nationals:1,'One Nation':3,Greens:2};
const SPEC=(()=>{const out=[{s:'Kooyong',g:1,n:'Josh Frydenberg',pty:'Liberal',p:'Coalition',k:'c',note:'Former Treasurer; lost Kooyong in 2022.'}];
  Object.entries(NEWL).forEach(([n,r])=>{if(r.t!=='h'&&r.t!=='c')return;const g=r.p==='Community Strong'?'CSA':SPG[r.p];if(g==null)return;
    out.push({s:r.s,g,n,p:r.p,k:r.t,pty:r.p==='Coalition'?'Liberal':r.p,note:r.t==='h'?`Replaces ${r.inc} as the ${r.p} candidate.`:`Runs for ${r.s} (${r.st}).`});});
  out.push({s:'Wentworth',g:'CSA',n:'Malcolm Turnbull',p:'Community Strong',k:'h',pty:'Community Strong',note:'Replaces Allegra Spender as the Community Strong candidate.'});
  const ord=['Labor','Coalition','Nationals','One Nation','Greens','Community Strong'];return out.sort((a,b)=>ord.indexOf(a.p)-ord.indexOf(b.p));})();
const spG=x=>x.g==='CSA'?GI('CSA'):x.g;
function specOn(x){if(x.k==='h')return !!((S.spec||{})[x.n]||(S.ldr&&S.ldr[x.p]===x.n));const v=(S.cand||{})[x.s];return !!(v&&v.n===x.n);}
function specSet(x,on){S.cand={...(S.cand||{})};S.spec={...(S.spec||{})};
  if(x.k==='h'){if(on){SPEC.forEach(y=>{if(y!==x&&y.k==='h'&&y.s===x.s)delete S.spec[y.n];});S.spec[x.n]=1;}else delete S.spec[x.n];}
  else if(on)S.cand[x.s]={g:spG(x),q:'',n:x.n,top:1};else if(S.cand[x.s]&&S.cand[x.s].n===x.n)delete S.cand[x.s];}
function ldrCands(){S.cand={...(S.cand||{})};Object.keys(S.cand).forEach(k=>{if(S.cand[k]&&S.cand[k].auto)delete S.cand[k];});
  SPEC.forEach(x=>{if(x.k==='c'&&S.ldr&&S.ldr[x.p]===x.n&&!originalIncumbent(x.p,x.n)&&!S.cand[x.s])S.cand[x.s]={g:spG(x),q:'',n:x.n,top:1,auto:1};});
}
const GEO0 = window.SIM.GEO; let GEO = GEO0; const HEXR = window.SIM.HEX;
// hex cartogram: every seat the same size, grouped by state (geographic map kept as GEO0)
const HEXGEO=(()=>{const r=HEXR.r,cells={},key=(x,y)=>Math.round(x/4)+','+Math.round(y/4),at={},stOf={};DATA.seats.forEach(s=>stOf[s.n]=s.st);
  const V=(x,y,k)=>{const a=Math.PI/180*(60*k-30);return [x+r*Math.cos(a),y+r*Math.sin(a)];};
  for(const [n,[x,y]] of Object.entries(HEXR.pos)){let d='';for(let k=0;k<6;k++){const [vx,vy]=V(x,y,k);d+=(k?'L':'M')+vx.toFixed(1)+','+vy.toFixed(1);}cells[n]={d:d+'Z',c:[x,y],w:r*1.73};at[key(x,y)]=n;}
  // state outlines: an edge is drawn wherever the neighbour across it is missing or in another state
  let bord='';const sq=Math.sqrt(3)*r;
  for(const [n,[x,y]] of Object.entries(HEXR.pos))for(let k=0;k<6;k++){const th=Math.PI/180*(60*k);const nb=at[key(x+sq*Math.cos(th),y+sq*Math.sin(th))];
    if(!nb||stOf[nb]!==stOf[n]){const [ax,ay]=V(x,y,k),[bx,by]=V(x,y,(k+1)%6);bord+=`M${ax.toFixed(1)},${ay.toFixed(1)}L${bx.toFixed(1)},${by.toFixed(1)}`;}}
  const views={};for(const [v,b] of Object.entries(GEO0.views)){const ns=Object.keys(cells).filter(n=>{const c=GEO0.cells[n]&&GEO0.cells[n].c;return c&&c[0]>=b[0]&&c[0]<=b[0]+b[2]&&c[1]>=b[1]&&c[1]<=b[1]+b[3];});
    if(!ns.length)continue;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;ns.forEach(n=>{const [x,y]=HEXR.pos[n];x0=Math.min(x0,x);y0=Math.min(y0,y);x1=Math.max(x1,x);y1=Math.max(y1,y);});views[v]=[x0-2*r,y0-2*r,x1-x0+4*r,y1-y0+4*r];}
  return {w:GEO0.w,h:GEO0.h,cells,views,real:true,hex:true,hbord:bord,lab:{WA:[200,250],NT:[375,148],SA:[405,305],QLD:[480,82],NSW:[772,305],ACT:[778,542],VIC:[330,575],TAS:[462,748]}};})();
let MAPLAY='geo';
// when the poll list was last checked against new releases (update with each monthly refresh)
const nationalPolls = window.NATIONAL_POLLS;
const firstImportedPoll = nationalPolls.polls[nationalPolls.polls.length - 1].ts;
DATA.polls = nationalPolls.polls.concat(DATA.polls.filter(poll => poll.ts < firstImportedPoll - 86400));
// factional affiliations of sitting Labor and Coalition parliamentarians (Wikipedia faction pages, checked 16 Nov 2026). The Nationals have no formal factions, so they are grouped by state branch
const FAC={"Katy Gallagher":"LL","Jenny McAllister":"LL","Tim Ayres":"LL","Malarndirri McCarthy":"LL","Nita Green":"LL","Murray Watt":"LL","Penny Wong":"LL","Sue Lines":"LL","Carol Brown":"LL","Charlotte Walker":"LL","Karen Grogan":"LL","Jess Walsh":"LL","Lisa Darmanin":"LL","Ellie Whiteaker":"LL","Anthony Albanese":"LL","Pat Conroy":"LL","Sharon Claydon":"LL","Susan Templeman":"LL","Tanya Plibersek":"LL","Julie Collins":"LL","Mark Butler":"LL","Catherine King":"LL","Andrew Giles":"LL","Ged Kearney":"LL","Kate Thwaites":"LL","Julian Hill":"LL","Anne Aly":"LL","Patrick Gorman":"LL","Josh Wilson":"LL","Anne Stanley":"LL","Ash Ambihaipahar":"LL","Carol Berry":"LL","Fiona Phillips":"LL","Jerome Laxale":"LL","Zhi Soon":"LL","Marion Scrymgour":"LL","Ali France":"LL","Julie-Ann Campbell":"LL","Kara Cook":"LL","Madonna Jarrett":"LL","Matt Smith":"LL","Rowan Holzberger":"LL","Renee Coffey":"LL","Jess Teesdale":"LL","Anne Urquhart":"LL","Rebecca White":"LL","Tony Zappia":"LL","Louise Miller-Frost":"LL","Basem Abdo":"LL","Carina Garland":"LL","Jo Briskey":"LL","Joanne Ryan":"LR","Jodie Belyea":"LL","Libby Coker":"LL","Lisa Chesters":"LL","Mary Doyle":"LL","Sarah Witty":"LL","Gabriel Ng":"LL","Tom French":"LL","Zaneta Mascarenhas":"LL","Trish Cook":"LL","Richard Marles":"LR","Jim Chalmers":"LR","Tony Burke":"LR","Chris Bowen":"LR","Amanda Rishworth":"LR","Jason Clare":"LR","Michelle Rowland":"LR","Madeleine King":"LR","Ed Husic":"LR","Clare O'Neil":"LR","Matt Keogh":"LR","Anika Wells":"LR","Kristy McBain":"LR","Justine Elliot":"LR","Matt Thistlethwaite":"LR","Emma McBride":"LR","Tim Watts":"LR","Mark Dreyfus":"LR","Steve Georganas":"LR","Shayne Neumann":"LR","Alison Byrnes":"LR","Rob Mitchell":"LR","Peter Khalil":"LR","Milton Dick":"LR","Matt Burnell":"LR","Meryl Swanson":"LR","Luke Gosling":"LR","David Smith":"LR","Daniel Mulino":"LR","Josh Burns":"LR","Mike Freelander":"LR","Cassandra Fernando":"LR","Sam Rae":"LR","Andrew Charlton":"LR","Sally Sitou":"LR","Dan Repacholi":"LR","Tania Lawrence":"LR","Sam Lim":"LR","Gordon Reid":"LR","David Moncrieff":"LR","Emma Comer":"LR","Claire Clutterham":"LR","Matt Gregg":"LR","Alice Jordan-Baird":"LR","Don Farrell":"LR","Anthony Chisholm":"LR","Glenn Sterle":"LR","Deborah O'Neill":"LR","Helen Polley":"LR","Marielle Smith":"LR","Tony Sheldon":"LR","Jana Stewart":"LR","Varun Ghosh":"LR","Raff Ciccone":"LR","Richard Dowling":"LR","Corinne Mulholland":"LR","Michelle Ananda-Rajah":"LR","Andrew Leigh":"LU","Ted O'Brien":"LM","Angie Bell":"LM","Tim Wilson":"LM","Mary Aldred":"LM","Melissa Price":"LM","Julian Leeser":"LM","Maria Kovacic":"LM","Anne Ruston":"LM","Jane Hume":"LM","Richard Colbeck":"LM","Andrew Bragg":"LM","Paul Scarr":"LM","James McGrath":"LM","Dave Sharma":"LM","Kerrynne Liddle":"LM","Angus Taylor":"NR","Andrew Hastie":"NR","Garth Hamilton":"NR","Phillip Thompson":"NR","Tony Pasin":"NR","Rick Wilson":"NR","Henry Pike":"NR","Ben Small":"NR","Dan Tehan":"NR","Aaron Violi":"NR","Simon Kennedy":"NR","Tom Venning":"NR","Terry Young":"NR","Cameron Caldwell":"NR","Michaelia Cash":"NR","Alex Antic":"NR","James Paterson":"NR","Slade Brockman":"NR","Matt O'Sullivan":"NR","Jonathon Duniam":"NR","Claire Chandler":"NR","Jacinta Nampijinpa Price":"NR","Leah Blyth":"NR","Jessica Collins":"NR","Sarah Henderson":"NR","Alex Hawke":"CR","Melissa McIntosh":"CR","Scott Buchholz":"CR","Andrew McLachlan":"CR","Pat Conaghan":"N_NSW","Kevin Hogan":"N_NSW","Alison Penfold":"N_NSW","Michael McCormack":"N_NSW","Jamie Chaffey":"N_NSW","Sam Birrell":"N_VIC","Darren Chester":"N_VIC","Anne Webster":"N_VIC","Llew O'Brien":"N_QLD","David Batt":"N_QLD","Colin Boyce":"N_QLD","Michelle Landry":"N_QLD","Andrew Willcox":"N_QLD","David Littleproud":"N_QLD","Ross Cadell":"N_NSW","Bridget McKenzie":"N_VIC","Matt Canavan":"N_QLD","Susan McDonald":"N_QLD","Luke John Gosling":"LR","Anne Maree Stanley":"LL","Jacinta Price":"NR","Tracey Roberts":"LR","Alicia Payne":"LU","Josh Dolega":"LL","Dorinda Cox":"LL","Jason Wood":"LBU","Zoe McKenzie":"LBU","Leon Rebello":"LBU","Andrew Wallace":"LBU","Dean Smith":"LBU","Chris Gatenby":"LM","Josh Frydenberg":"LM"};
const FACORD={"LL":["Anthony Albanese","Penny Wong","Tanya Plibersek","Mark Butler","Katy Gallagher","Murray Watt","Catherine King","Julie Collins","Pat Conroy","Andrew Giles","Ged Kearney","Malarndirri McCarthy","Jenny McAllister","Tim Ayres","Sharon Claydon","Patrick Gorman","Nita Green","Sue Lines","Carol Brown","Charlotte Walker","Karen Grogan","Jess Walsh","Lisa Darmanin","Ellie Whiteaker","Susan Templeman","Kate Thwaites","Julian Hill","Anne Aly","Josh Wilson","Anne Stanley","Ash Ambihaipahar","Carol Berry","Fiona Phillips","Jerome Laxale","Zhi Soon","Marion Scrymgour","Ali France","Julie-Ann Campbell","Kara Cook","Madonna Jarrett","Matt Smith","Rowan Holzberger","Renee Coffey","Jess Teesdale","Anne Urquhart","Rebecca White","Tony Zappia","Louise Miller-Frost","Basem Abdo","Carina Garland","Jo Briskey","Jodie Belyea","Libby Coker","Lisa Chesters","Mary Doyle","Sarah Witty","Gabriel Ng","Tom French","Zaneta Mascarenhas","Trish Cook","Josh Dolega","Dorinda Cox"],"LR":["Richard Marles","Jim Chalmers","Tony Burke","Chris Bowen","Don Farrell","Jason Clare","Amanda Rishworth","Michelle Rowland","Madeleine King","Ed Husic","Clare O'Neil","Mark Dreyfus","Matt Keogh","Anika Wells","Kristy McBain","Justine Elliot","Matt Thistlethwaite","Emma McBride","Tim Watts","Steve Georganas","Shayne Neumann","Alison Byrnes","Rob Mitchell","Peter Khalil","Milton Dick","Matt Burnell","Meryl Swanson","Luke Gosling","David Smith","Daniel Mulino","Josh Burns","Mike Freelander","Cassandra Fernando","Sam Rae","Andrew Charlton","Sally Sitou","Dan Repacholi","Tania Lawrence","Sam Lim","Gordon Reid","David Moncrieff","Emma Comer","Claire Clutterham","Matt Gregg","Alice Jordan-Baird","Anthony Chisholm","Glenn Sterle","Deborah O'Neill","Helen Polley","Marielle Smith","Tony Sheldon","Jana Stewart","Varun Ghosh","Raff Ciccone","Richard Dowling","Corinne Mulholland","Michelle Ananda-Rajah","Tracey Roberts","Joanne Ryan"],"LM":["Josh Frydenberg","Ted O'Brien","Anne Ruston","Jane Hume","Tim Wilson","Julian Leeser","Andrew Bragg","Angie Bell","Melissa Price","Richard Colbeck","Paul Scarr","James McGrath","Mary Aldred","Maria Kovacic","Dave Sharma","Kerrynne Liddle","Chris Gatenby"],"NR":["Angus Taylor","Andrew Hastie","Michaelia Cash","James Paterson","Dan Tehan","Jonathon Duniam","Tony Pasin","Sarah Henderson","Jacinta Nampijinpa Price","Alex Antic","Garth Hamilton","Phillip Thompson","Rick Wilson","Henry Pike","Ben Small","Aaron Violi","Simon Kennedy","Tom Venning","Terry Young","Cameron Caldwell","Slade Brockman","Matt O'Sullivan","Claire Chandler","Leah Blyth","Jessica Collins"],"CR":["Alex Hawke","Melissa McIntosh","Scott Buchholz","Andrew McLachlan"],"N_NSW":["Kevin Hogan","Michael McCormack","Pat Conaghan","Alison Penfold","Jamie Chaffey","Ross Cadell"],"N_VIC":["Bridget McKenzie","Darren Chester","Anne Webster","Sam Birrell"],"N_QLD":["David Littleproud","Matt Canavan","Michelle Landry","Llew O'Brien","Colin Boyce","David Batt","Andrew Willcox","Susan McDonald"],"LU":["Alicia Payne"],"LBU":["Jason Wood","Zoe McKenzie","Leon Rebello","Andrew Wallace","Dean Smith"]};
const FACN={LL:['Labor Left','#b3202a'],LR:['Labor Right','#ef7d84'],LU:['Unaligned','#c9a3a6'],LBU:['Unaligned','#a9bcd8'],LM:['Moderates','#6a9be0'],NR:['National Right','#14336a'],CR:['Centre Right','#3a72c0'],N_NSW:['NSW Nationals','#2f8a55'],N_VIC:['Victorian Nationals','#7cbf86'],N_QLD:['Queensland LNP (Nationals)','#145c3a'],NONE:['No reported faction','#a2a9b1'],NEW:['New members','#d9d3c4']};
// Queensland LNP affiliation does not change the federal party room a member sits in.
const isNationalsMember=name=>(FAC[name]||'').startsWith('N_')
  || DATA.leaders.some(l=>l.name===name&&l.party==='Nationals')
  || SENATE.some(s=>s.n===name&&s.room==='N')
  || D.seats.some(s=>s.nr&&(HELDBY[s.n]||s.mem)===name);
const facOf=n=>LABOR_SPLIT_ON&&['LL','LR','LU'].includes(FAC[n])?null:FAC[n]||null, facTag=n=>{const k=facOf(n);return k?`<span class="factag" style="--fc:${FACN[k][1]}">${FACN[k][0]}</span>`:'';};
const SINCE={"Basem Abdo":2025,"Anthony Albanese":1996,"Mary Aldred":2025,"Anne Aly":2016,"Ash Ambihaipahar":2025,"David Batt":2025,"Angie Bell":2019,"Jodie Belyea":2024,"Carol Berry":2025,"Sam Birrell":2022,"Nicolette Boele":2025,"Chris Bowen":2004,"Colin Boyce":2022,"Jo Briskey":2025,"Scott Buchholz":2010,"Tony Burke":2004,"Matt Burnell":2022,"Josh Burns":2019,"Mark Butler":2007,"Alison Byrnes":2022,"Cameron Caldwell":2023,"Julie-Ann Campbell":2025,"Jamie Chaffey":2025,"Jim Chalmers":2013,"Kate Chaney":2022,"Andrew Charlton":2022,"Darren Chester":2008,"Lisa Chesters":2013,"Jason Clare":2007,"Sharon Claydon":2013,"Claire Clutterham":2025,"Renee Coffey":2025,"Libby Coker":2019,"Julie Collins":2007,"Emma Comer":2025,"Pat Conaghan":2019,"Pat Conroy":2013,"Kara Cook":2025,"Trish Cook":2025,"Milton Dick":2016,"Mary Doyle":2023,"Mark Dreyfus":2007,"Justine Elliot":2004,"David Farley":2026,"Cassandra Fernando":2022,"Ali France":2025,"Mike Freelander":2016,"Tom French":2025,"Carina Garland":2022,"Andrew Gee":2016,"Steve Georganas":2004,"Andrew Giles":2013,"Patrick Gorman":2018,"Luke Gosling":2016,"Matt Gregg":2025,"Helen Haines":2019,"Garth Hamilton":2020,"Andrew Hastie":2015,"Alex Hawke":2007,"Julian Hill":2016,"Kevin Hogan":2013,"Rowan Holzberger":2025,"Ed Husic":2010,"Madonna Jarrett":2025,"Alice Jordan-Baird":2025,"Barnaby Joyce":2013,"Bob Katter":1993,"Ged Kearney":2018,"Simon Kennedy":2024,"Matt Keogh":2016,"Peter Khalil":2016,"Catherine King":2001,"Madeleine King":2016,"Michelle Landry":2013,"Tania Lawrence":2022,"Jerome Laxale":2022,"Dai Le":2022,"Julian Leeser":2016,"Andrew Leigh":2010,"Sussan Ley":2001,"Sam Lim":2022,"David Littleproud":2016,"Richard Marles":2007,"Zaneta Mascarenhas":2022,"Kristy McBain":2020,"Emma McBride":2016,"Michael McCormack":2010,"Melissa McIntosh":2019,"Zoe McKenzie":2022,"Louise Miller-Frost":2022,"Rob Mitchell":2010,"David Moncrieff":2025,"Daniel Mulino":2019,"Shayne Neumann":2007,"Gabriel Ng":2025,"Llew O'Brien":2016,"Ted O'Brien":2016,"Clare O'Neil":2013,"Tony Pasin":2013,"Alicia Payne":2019,"Alison Penfold":2025,"Fiona Phillips":2019,"Henry Pike":2022,"Tanya Plibersek":1998,"Melissa Price":2013,"Sam Rae":2022,"Leon Rebello":2025,"Gordon Reid":2022,"Dan Repacholi":2022,"Amanda Rishworth":2007,"Tracey Roberts":2022,"Michelle Rowland":2010,"Joanne Ryan":2013,"Monique Ryan":2022,"Sophie Scamps":2022,"Marion Scrymgour":2022,"Rebekha Sharkie":2016,"Sally Sitou":2022,"Ben Small":2025,"David Smith":2019,"Matt Smith":2025,"Zhi Soon":2025,"Allegra Spender":2022,"Anne Stanley":2016,"Zali Steggall":2019,"Meryl Swanson":2016,"Angus Taylor":2013,"Jess Teesdale":2025,"Dan Tehan":2010,"Susan Templeman":2016,"Matt Thistlethwaite":2013,"Phillip Thompson":2019,"Kate Thwaites":2019,"Anne Urquhart":2025,"Tom Venning":2025,"Aaron Violi":2022,"Andrew Wallace":2016,"Elizabeth Watson-Brown":2022,"Tim Watts":2013,"Anne Webster":2019,"Anika Wells":2019,"Rebecca White":2025,"Andrew Willcox":2022,"Andrew Wilkie":2010,"Josh Wilson":2016,"Rick Wilson":2013,"Tim Wilson":2016,"Sarah Witty":2025,"Jason Wood":2004,"Terry Young":2019,"Tony Zappia":2007,"Penny Allman-Payne":2022,"Michelle Ananda-Rajah":2025,"Alex Antic":2019,"Wendy Askew":2019,"Tim Ayres":2019,"Ralph Babet":2022,"Sean Bell":2025,"Vanessa Bleyer":2026,"Leah Blyth":2025,"Andrew Bragg":2019,"Slade Brockman":2017,"Carol Brown":2005,"Ross Cadell":2022,"Matt Canavan":2014,"Michaelia Cash":2008,"Claire Chandler":2019,"Anthony Chisholm":2016,"Raff Ciccone":2019,"Richard Colbeck":2002,"Jessica Collins":2025,"Dorinda Cox":2021,"Lisa Darmanin":2024,"Josh Dolega":2025,"Richard Dowling":2025,"Jonathon Duniam":2016,"Don Farrell":2008,"Mehreen Faruqi":2018,"Katy Gallagher":2015,"Chris Gatenby":2026,"Varun Ghosh":2024,"Nita Green":2019,"Karen Grogan":2021,"Pauline Hanson":2016,"Sarah Hanson-Young":2008,"Sarah Henderson":2019,"Steph Hodgins-May":2024,"Jane Hume":2016,"Maria Kovacic":2023,"Jacqui Lambie":2014,"Kerrynne Liddle":2022,"Sue Lines":2013,"Jenny McAllister":2015,"Malarndirri McCarthy":2016,"Susan McDonald":2019,"James McGrath":2014,"Bridget McKenzie":2011,"Nick McKim":2015,"Andrew McLachlan":2020,"Corinne Mulholland":2025,"Deborah O'Neill":2013,"Matt O'Sullivan":2019,"James Paterson":2016,"Fatima Payman":2022,"Barbara Pocock":2022,"David Pocock":2022,"Helen Polley":2005,"Jacinta Nampijinpa Price":2022,"Malcolm Roberts":2016,"Anne Ruston":2012,"Paul Scarr":2019,"Dave Sharma":2023,"Tony Sheldon":2019,"David Shoebridge":2022,"Dean Smith":2012,"Marielle Smith":2019,"Warwick Stacey":2025,"Jordon Steele-John":2017,"Glenn Sterle":2005,"Jana Stewart":2022,"Lidia Thorpe":2020,"Tammy Tyrrell":2022,"Charlotte Walker":2025,"Jess Walsh":2019,"Larissa Waters":2011,"Murray Watt":2016,"Peter Whish-Wilson":2012,"Ellie Whiteaker":2025,"Tyron Whitten":2025,"Penny Wong":2002,"Jacinta Price":2022,"Luke John Gosling":2016,"Anne Maree Stanley":2016,"Matthew Canavan":2014,"Josh Frydenberg":2010};
const NOWY=2026, heldTxt=n=>{const y=SINCE[n];if(!y)return '';const k=NOWY-y;return `since ${y}${k>0?` · ${k} year${k>1?'s':''}`:''}`;};
const PHOTO = window.SIM.PHOTOS;
Object.entries(window.SIM.PHALIAS).forEach(([a,b])=>{if(PHOTO[b]&&!PHOTO[a])PHOTO[a]=PHOTO[b];});
// leader photos that change with the result (name|good, name|bad): switched off while the official portraits are used; set to true to bring them back
const MOODPICS=false;
// photo credits (official AUSPIC portraits): listed on about.html, no hover label
const PHCREDIT = window.SIM.PHCREDIT;
Object.entries(window.SIM.PHALIAS).forEach(([a,b])=>{if(PHCREDIT[b]&&!PHCREDIT[a])PHCREDIT[a]=PHCREDIT[b];});
const PHSRC=new Map();Object.entries(PHCREDIT).forEach(([n,c])=>{if(PHOTO[n])PHSRC.set(PHOTO[n],c);});

// generic placeholder portraits for leaders without a supplied photo
const PH_M='data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%2242%2060%20216%20288%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22d%22%20width%3D%227%22%20height%3D%227%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Ccircle%20cx%3D%223.5%22%20cy%3D%223.5%22%20r%3D%221.1%22%20fill%3D%22%23cfc3a6%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22h%22%20width%3D%224.5%22%20height%3D%224.5%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%2845%29%22%3E%3Crect%20width%3D%224.5%22%20height%3D%224.5%22%20fill%3D%22%23e2d8c2%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224.5%22%20stroke%3D%22%238a7d66%22%20stroke-width%3D%22.8%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22b%22%20width%3D%224%22%20height%3D%224%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%28-35%29%22%3E%3Crect%20width%3D%224%22%20height%3D%224%22%20fill%3D%22%238f8470%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224%22%20stroke%3D%22%232b2620%22%20stroke-width%3D%221.3%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22k%22%20width%3D%224%22%20height%3D%224%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%28-45%29%22%3E%3Crect%20width%3D%224%22%20height%3D%224%22%20fill%3D%22%233a342b%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%222%22/%3E%3C/pattern%3E%3CradialGradient%20id%3D%22v%22%20cx%3D%22.5%22%20cy%3D%22.42%22%20r%3D%22.7%22%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%23000%22%20stop-opacity%3D%220%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%235a4a2a%22%20stop-opacity%3D%22.22%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22%23efe8d8%22/%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22url%28%23d%29%22/%3E%3Cpath%20d%3D%22M38%20400c6-78%2046-118%20112-118s106%2040%20112%20118z%22%20fill%3D%22url%28%23b%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M126%20282l24%2036%2024-36z%22%20fill%3D%22%23efe8d8%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M145%20300h10l7%2066-12%2015-12-15z%22%20fill%3D%22url%28%23k%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Crect%20x%3D%22128%22%20y%3D%22236%22%20width%3D%2244%22%20height%3D%2252%22%20rx%3D%2214%22%20fill%3D%22url%28%23h%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cellipse%20cx%3D%22150%22%20cy%3D%22178%22%20rx%3D%2256%22%20ry%3D%2268%22%20fill%3D%22url%28%23h%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M94%20172c-2-50%2022-82%2058-82s58%2030%2056%2080c-8-26-22-40-56-44-36%204-50%2020-58%2046z%22%20fill%3D%22url%28%23k%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22url%28%23v%29%22/%3E%3Crect%20x%3D%2248%22%20y%3D%2266%22%20width%3D%22204%22%20height%3D%22276%22%20fill%3D%22none%22%20stroke%3D%22%232b2620%22%20stroke-width%3D%221%22%20opacity%3D%22.55%22/%3E%3C/svg%3E', PH_F='data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%2242%2060%20216%20288%22%3E%3Cdefs%3E%3Cpattern%20id%3D%22d%22%20width%3D%227%22%20height%3D%227%22%20patternUnits%3D%22userSpaceOnUse%22%3E%3Ccircle%20cx%3D%223.5%22%20cy%3D%223.5%22%20r%3D%221.1%22%20fill%3D%22%23cfc3a6%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22h%22%20width%3D%224.5%22%20height%3D%224.5%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%2845%29%22%3E%3Crect%20width%3D%224.5%22%20height%3D%224.5%22%20fill%3D%22%23e2d8c2%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224.5%22%20stroke%3D%22%238a7d66%22%20stroke-width%3D%22.8%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22b%22%20width%3D%224%22%20height%3D%224%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%28-35%29%22%3E%3Crect%20width%3D%224%22%20height%3D%224%22%20fill%3D%22%238f8470%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224%22%20stroke%3D%22%232b2620%22%20stroke-width%3D%221.3%22/%3E%3C/pattern%3E%3Cpattern%20id%3D%22k%22%20width%3D%224%22%20height%3D%224%22%20patternUnits%3D%22userSpaceOnUse%22%20patternTransform%3D%22rotate%28-45%29%22%3E%3Crect%20width%3D%224%22%20height%3D%224%22%20fill%3D%22%233a342b%22/%3E%3Cline%20x1%3D%220%22%20y1%3D%220%22%20x2%3D%220%22%20y2%3D%224%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%222%22/%3E%3C/pattern%3E%3CradialGradient%20id%3D%22v%22%20cx%3D%22.5%22%20cy%3D%22.42%22%20r%3D%22.7%22%3E%3Cstop%20offset%3D%22.55%22%20stop-color%3D%22%23000%22%20stop-opacity%3D%220%22/%3E%3Cstop%20offset%3D%221%22%20stop-color%3D%22%235a4a2a%22%20stop-opacity%3D%22.22%22/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22%23efe8d8%22/%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22url%28%23d%29%22/%3E%3Cpath%20d%3D%22M98%20140c-26%2060-22%20140-8%20180h120c14-40%2018-120-8-180z%22%20fill%3D%22url%28%23k%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M42%20400c6-74%2044-112%20108-112s102%2038%20108%20112z%22%20fill%3D%22url%28%23b%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M120%20290l30%2042%2030-42z%22%20fill%3D%22url%28%23h%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Crect%20x%3D%22130%22%20y%3D%22238%22%20width%3D%2240%22%20height%3D%2252%22%20rx%3D%2214%22%20fill%3D%22url%28%23h%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cellipse%20cx%3D%22150%22%20cy%3D%22180%22%20rx%3D%2252%22%20ry%3D%2264%22%20fill%3D%22url%28%23h%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Cpath%20d%3D%22M96%20196c-10-66%2014-106%2056-106s66%2036%2054%20104c-6-30-18-52-46-62-14%2018-38%2030-64%2034z%22%20fill%3D%22url%28%23k%29%22%20stroke%3D%22%231a1712%22%20stroke-width%3D%221.6%22%20stroke-linejoin%3D%22round%22/%3E%3Crect%20x%3D%2242%22%20y%3D%2260%22%20width%3D%22216%22%20height%3D%22288%22%20fill%3D%22url%28%23v%29%22/%3E%3Crect%20x%3D%2248%22%20y%3D%2266%22%20width%3D%22204%22%20height%3D%22276%22%20fill%3D%22none%22%20stroke%3D%22%232b2620%22%20stroke-width%3D%221%22%20opacity%3D%22.55%22/%3E%3C/svg%3E';
const FEM=new Set(['Tanya Plibersek','Pauline Hanson','Larissa Waters','Sarah Hanson-Young','Mehreen Faruqi','Sussan Ley',"Clare O'Neil",'Bridget McKenzie','Zali Steggall','Allegra Spender','Maryka Groenewald','Leonie Green','Jacqui Lambie','Julie Bishop','Gladys Berejiklian','Kristina Keneally','Annastacia Palaszczuk','Cathy McGowan','Kerryn Phelps','Anika Wells','Madeleine King','Penny Allman-Payne','Elizabeth Watson-Brown','Kate Chaney','Helen Haines','Monique Ryan','Sophie Scamps','Penny Wong','Katy Gallagher','Michelle Rowland','Julia Gillard','Jacinta Nampijinpa Price','Jane Hume','Michaelia Cash','Zoe McKenzie','Anne Webster','Perin Davey','Steph Hodgins-May','Christine Milne','Natasha Stott Despoja']);
const FFN=new Set('Ali Alice Alicia Alison Allegra Amanda Angie Anika Anne Bridget Carina Carol Cassandra Catherine Carmel Christine Claire Clare Dai Elizabeth Emma Fiona Helen Jacinta Jacqui Jess Jo Joanne Jodie Julie Julie-Ann Justine Kara Kate Kristy Larissa Leonie Libby Lisa Louise Madeleine Madonna Marion Mary Maryka Mehreen Melissa Meryl Michelle Monique Natasha Nicolle Nicolette Pauline Rebecca Rebekha Renee Sally Sarah Sharon Sophie Susan Sussan Tania Tanya Tracey Trish Zali Zaneta Zoe'.split(' '));
const isFem=n=>FEM.has(n)||FFN.has((n||'').split(' ')[0]);
const phOf=n=>PHOTO[n]||(n&&n!=='—'&&!/^(No |Collective|N\/A)/.test(n)?(isFem(n)?PH_F:PH_M):null);   // supplied by the site owner: leader photos by name, party images by abbreviation
const CF = DATA.census.f.map(f=>f.replace(/ \(.*$/,'').replace(' - ESTIMATE',''));
const DP = {'None':[], 'Graduates swing to the Greens and Labor':[{f:7,party:2,amt:1.2},{f:7,party:0,amt:0.8}], 'Mortgage-belt revolt':[{f:2,party:3,amt:2},{f:2,party:0,amt:-1.5}],
  'Older voters return to the Coalition':[{f:10,party:1,amt:1.5},{f:10,party:3,amt:-1}], 'Multicultural seats swing away from Labor':[{f:13,party:0,amt:-2},{f:13,party:4,amt:1.2}],
  'Farm seats swing to One Nation':[{f:15,party:3,amt:2},{f:15,party:1,amt:-1.5}], 'Renters swing to the Greens':[{f:5,party:2,amt:1.5},{f:5,party:0,amt:-0.7}],
  'Muslim communities protest against Labor':[{f:17,party:0,amt:-2},{f:17,party:4,amt:1.5}], 'Tradies swing to One Nation':[{f:23,party:3,amt:1.8},{f:23,party:0,amt:-1}],
  'Mining seats back One Nation':[{f:26,party:3,amt:2},{f:26,party:0,amt:-1}], 'Chinese-Australian voters return to the Liberals':[{f:20,party:1,amt:1.5},{f:20,party:0,amt:-1}],
  'Apartment renters go Green':[{f:30,party:2,amt:1.5},{f:30,party:0,amt:-0.8}], 'Custom':null};
// minor parties that stood in only a few seats in 2025 can be set to contest more: [share of the independent vote they take, extra starting share]
const TEALS=['Goldstein','Wannon','Cowper','Monash','Flinders','Groom','Farrer','Forrest',"O'Donoghue",'Fisher','McPherson','Fairfax','Berowra','Casey','Moncrieff','Bean','Fremantle','Franklin','Bennelong','Hughes','Menzies','Chisholm','Ryan','Brisbane','Tangney','Moore','Sturt','Boothby'];
const CONT={CSA:{opts:['Current: 2025 footprint (2 seats)','Target metropolitan seats (30)','All seats nationwide (150)'],seed:(lv,s)=>{if(s.inc==='IND'&&!['Wentworth','Warringah'].includes(s.n))return null;if(['Wentworth','Warringah'].includes(s.n))return null;
      if(lv>=1&&TEALS.includes(s.n))return [0.7,2.5];if(lv>=2)return [0.5,1.2+(s.rg==='Inner Metro'?1.8:s.rg==='Outer Metro'?0.6:0)];return null;}},
  XEN:{opts:['Current: 2025 footprint (Mayo)','All South Australian seats (10)','All seats nationwide (150)'],seed:(lv,s)=>{if(s.n==='Mayo')return null;if(s.st==='SA')return [0,3];if(lv>=2)return [0,0.8];return null;}},
  IND:{opts:['Current: 2025 footprint','Expanded metropolitan seats (~40 more)','All seats nationwide (150)'],seed:(lv,s)=>{if((s.b[8]||0)>3)return null;
      if(s.rg==='Inner Metro'||s.rg==='Outer Metro')return [0,lv>=2?6:5];if(lv>=2)return [0,3.5];return null;}},
  KAP:{opts:['Current: 2025 footprint (Kennedy)','Regional Queensland seats (16)','All seats nationwide (150)'],seed:(lv,s)=>{if(s.n==='Kennedy')return null;if(s.st==='QLD'&&(s.rg==='Rural'||s.rg==='Provincial'))return [0,4];if(lv>=2)return [0,0.8];return null;}},
  SAL:{opts:['Current: 2025 footprint','Inner-metropolitan seats (37)','All seats nationwide (150)'],seed:(lv,s)=>{const c=DATA.colG.indexOf(GI('SAL'));if(!lv||s.b[c]>0)return null;if(s.rg==='Inner Metro')return [0,1.5];if(lv>=2)return [0,s.rg==='Outer Metro'?1:0.6];return null;}},
  VNS:{opts:['Current: 2025 footprint (4 Vic seats)','All Victorian seats (38)'],seed:(lv,s)=>{const c=DATA.colG.indexOf(GI('VNS'));if(!lv||s.st!=='VIC'||s.b[c]>0)return null;return [0,s.rg==='Inner Metro'||s.rg==='Outer Metro'?1.5:0.8];}},
  AUD:{opts:['Current: 2025 footprint','Metropolitan & South Australian seats','All seats nationwide (150)'],seed:(lv,s)=>{if(s.st==='SA')return [0,3.5];if(lv>=1&&(s.rg==='Inner Metro'||s.rg==='Outer Metro'))return [0,2.2];if(lv>=2)return [0,1.0];return null;}},
  NAT:{opts:['Current: 2025 footprint','All rural seats (37)','All rural & provincial seats (55)','All seats nationwide (150)'],seed:(lv,s,st)=>{
    if(!lv)return null;
    if(s.st==='QLD'&&s.nr)return null;
    if(lv===1&&s.rg!=='Rural')return null;
    if(lv===2&&s.rg!=='Rural'&&s.rg!=='Provincial')return null;
    const sp=!!(st&&(st.split||(st.ev&&st.ev['Coalition']&&st.ev['Coalition'].startsWith('Coalition splits'))));
    if(!sp&&(s.st==='QLD'||s.inc==='LNP'))return null;
    if(s.b[2]>0||s.p[2]>0)return null;
    if(s.rg==='Rural')return {f1:0.42,a:sp?1.8:1.2};
    if(s.rg==='Provincial')return {f1:0.30,a:sp?1.2:0.8};
    if(s.rg==='Outer Metro')return {f1:0.15,a:sp?0.6:0.4};
    return {f1:0.08,a:sp?0.3:0.2};}}};
const partyNames=window.PM_PARTIES;
const majorBrand=(g,state=S)=>g===1?partyNames.coalition.find(([key])=>key===state.coalName):
  g===0&&!isLaborSplit(state)?partyNames.labor.find(([key])=>key===state.laborName):null;
function normalisePartyNames(){
  S.coalName=majorBrand(1)?.[0]||'';
  S.laborName=majorBrand(0)?.[0]||'';
  if(S.coalName){
    S.split=0;
    if(S.ev.Coalition?.startsWith('Coalition splits'))S.ev.Coalition=BASE.ev.Coalition;
    if(S.pf.natRealignment)S.pf.natRealignment=0;
  }
}
const CNAMES=[['Community Strong','Community Strong Australia','Community Strong'],['Teal Party','The Teal Party','the Teal Party'],['Community Independents','Community Independents Australia','Community Independents'],['Australian Voices','Australian Voices Party','the Australian Voices Party'],['New Centre','New Centre Party','the New Centre Party']];
// sitting community independents who can join the party
const CINDS={'Kooyong':'Monique Ryan','Mackellar':'Sophie Scamps','Curtin':'Kate Chaney','Indi':'Helen Haines','Bradfield':'Nicolette Boele'};
function lcOvFor(S){if(!S.cind)return null;const col=DATA.colG.indexOf(P.findIndex(g=>g.ab==='CSA')),o={};Object.keys(CINDS).forEach(n=>o[n]=col);return o;}
function seedsFor(S){const out=[];
  if(S.cind){const col=DATA.colG.indexOf(P.findIndex(g=>g.ab==='CSA'));out.push({c:col,f:D.seats.map(s=>CINDS[s.n]?1:0),a:D.seats.map(()=>0)});}Object.entries(CONT).forEach(([ab,c])=>{let lv=(S.cont||{})[ab]||0;if(ab==='CSA'&&S.ldr['Community Strong']==='Malcolm Turnbull')lv=Math.max(lv,1);if(!lv)return;
  const colIdx=ab==='NAT'?2:DATA.colG.indexOf(P.findIndex(g=>g.ab===ab));if(colIdx<0)return;const f=[],a=[],from1=[];D.seats.forEach((s,i)=>{const r=c.seed(lv,s,S);if(Array.isArray(r)){f.push(r[0]);a.push(r[1]);from1.push(0);}else if(r){f.push(r.f||0);a.push(r.a||0);from1.push(r.f1||0);}else{f.push(0);a.push(0);from1.push(0);}});out.push({c:colIdx,f,a,from1});});return out;}
const BASE = {htv:{},afpK:0.6,localSd:1,lateK:1,senK:1,laborSplit:0,incumbentFrydenberg:0,historicalYear:0,pocockCSA:0,greensCSA:0,spec:{}, pErr:{on:1,grn:1,ind:1}, retire:{Capricornia:1,'New England':1}, cand:{Capricornia:{g:1,q:'star',n:'Matt Canavan',top:1},Grayndler:{g:4,q:'',n:'Hannah Ferguson',top:1}}, form:{pm:-1,arr:'minority',part:-1}, regf:1, cont:{CSA:0,XEN:0,KAP:0,VNS:0,SAL:0,AUD:0,NAT:0}, cname:0, coalName:'', laborName:'', cind:0, called:{}, senD:{}, dd:0, d:new Array(NG).fill(0), coaON:D.coaON, trials:2000, ev:Object.fromEntries(EV.map(e=>[e.name,e.opts[0]])), mrpW:+DATA.mix.toFixed(2), split:0, err:1, big:0.1,
  demo:[{f:7,party:2,amt:0},{f:2,party:3,amt:0}], dpre:'None', dfac:DATA.dfac.map(()=>0), preset:'Current polls (baseline)', seatAdj:(()=>{const i=DATA.seats.findIndex(x=>x.n==='Capricornia');return i>=0?[{i,g:1,amt:8}]:[];})()  /* Matt Canavan’s personal vote, on top of his star-candidate +3: tuned so he is a slight favourite (about 57%) in Capricornia */,
  pf:{...window.LABOR_SPLIT.preferenceDefaults,onCoa:+(D.MC[3][1]/(D.MC[3][0]+D.MC[3][1])).toFixed(2), grnAlp:+(D.MC[2][0]/(D.MC[2][0]+D.MC[2][1]+D.MC[2][3])).toFixed(2), indAlp:+(D.MC[4][0]/(D.MC[4][0]+D.MC[4][1])).toFixed(2), lg:0, minorOn:1}, ldr:Object.fromEntries(LP.map(p=>[p,(DATA.leaders.find(l=>l.party===p&&l.sel)||DATA.leaders.find(l=>l.party===p)).name]))};
BASE.ldr.DemocraticLabor='Richard Marles';
const isLaborSplit=(state=S)=>!!state.laborSplit&&state.preset==='Labor splits'&&!state.campaign;
let S = JSON.parse(JSON.stringify(BASE)), R = null, sel = null, sortKey = 'pf', sortDir = 1, seatFilter = 'all';
const $ = id => document.getElementById(id);
// Australian style: press abbreviations for states, AEC demographic classes, en-AU numbers
const STN={NSW:'NSW',VIC:'Vic',QLD:'Qld',WA:'WA',SA:'SA',TAS:'Tas',ACT:'ACT',NT:'NT'}, stN=s=>STN[s]||s;
const RGN={'Inner Metro':'Inner metropolitan','Outer Metro':'Outer metropolitan','Provincial':'Provincial','Rural':'Rural'}, rgN=r=>RGN[r]||r;
const nf=v=>(+v).toLocaleString('en-AU');
DATA.leaders.forEach(l=>{if(l.seat)l.seat=l.seat.replace(/\((NSW|VIC|QLD|WA|SA|TAS|ACT|NT)\)/,(m,s)=>'('+stN(s)+')');});
const bandOf=m=>m<6?'Marginal':m<10?'Fairly safe':'Safe';
// ---- controls
{const mj=document.createElement('div');mj.className='stack';const mn=document.createElement('details');mn.className='sub';const minorSliders=MINOR.filter(j=>j!==DLPI&&j!==CSAI&&DATA.prim25[j]>0);
 const mnN=minorSliders.length;mn.innerHTML=`<summary><svg class="ic sbx-sub-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg><span>Minor Parties (${mnN})</span> <em class="chg" data-g="minor"></em></summary><div class="stack"></div>`;
 const mSt=mn.querySelector('.stack'),mbtn=document.createElement('button');mbtn.type='button';mbtn.className='ghost sbx-micro-btn';mn.appendChild(mbtn);
 let showAllMinor=false;
 $('sliders').append(mj,mn);
 const TOP_MIN=new Set(['KAP','XEN','AUD','AFP','FFP','HMP']);
 [0,DLPI,1,NATI,2,3,4,CSAI,...minorSliders].forEach(i=>{const big=i<5||i===NATI||i===DLPI, v25=DATA.prim25[i]*100, lo=big?-20:-Math.max(0.1,Math.round(v25*2)/2), hi=big?20:20;
  const d=document.createElement('div');d.className='ctl';if(i===DLPI){d.dataset.laborSplitOnly='';d.hidden=true;}
  const mainRow=big||i===CSAI; // Keep Community Strong’s existing range and 0.1-point steps.
  if(!mainRow&&v25<0.35&&!TOP_MIN.has(P[i].ab)){d.dataset.micro='1';d.dataset.pi=String(i);}
  d.innerHTML=`<label for="s${i}"><span class="sbx-pnm"><i class="sbx-psw" style="background:var(--${P[i].k})" aria-hidden="true"></i><span class="sbx-lbl">${P[i].n}</span>${big?'':` <span class="v25">${v25<0.01?'<0.01':v25.toFixed(v25<1?2:1)}% in 2025</span>`}</span> <output id="s${i}o"></output></label><input id="s${i}" type="range" min="${lo}" max="${hi}" step="${big?0.5:0.1}">`;
  (mainRow?mj:mSt).appendChild(d);
  if(P[i].ab==='AFP'&&$('afpK-ctl'))mSt.appendChild($('afpK-ctl'));
  d.querySelector('input').addEventListener('input',e=>{S.d[i]=+e.target.value;sync();schedule();});
  if(CONT[P[i].ab]){const c=CONT[P[i].ab],x=document.createElement('div');x.className='contest';x.style.marginTop='0';
    const CONTD={NAT:'Runs in non-Coalition seats in the chosen area, or against the Liberals across all those seats when split.',IND:'Seeds new local community independent campaigns across uncontested seats.',CSA:'Expands Community Strong candidates into Liberal-held metropolitan and target seats.',KAP:'Extends Katter’s Australian Party into regional Queensland or all divisions.',XEN:'Expands Centre Alliance beyond Mayo across South Australia or nationwide.',AUD:'Places the Australian Democrats on ballots across metropolitan centres or nationwide.',SAL:'Adds Socialist Alliance candidates to inner-metropolitan or all House ballots.',VNS:'Expands Victorian Socialists across every federal division in Victoria.'};
    x.innerHTML=`<label for="ct_${P[i].ab}"><span class="ev-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3" style="fill:var(--${P[i].k});stroke:none"/></svg></span><span>${P[i].ab==='IND'?'Community independents':P[i].n} seats contested</span></label><select id="ct_${P[i].ab}">${c.opts.map((o,k)=>`<option value="${k}">${o}</option>`).join('')}</select>`;
    const wrap=document.createElement('div');wrap.className='ctl evctl';if(P[i].ab==='NAT')wrap.id='nat-cont-ctl';wrap.appendChild(x);
    if(CONTD[P[i].ab]){const note=document.createElement('p');note.className='desc';note.textContent=CONTD[P[i].ab];wrap.appendChild(note);}
    const host=(P[i].ab==='NAT'?$('coal-nat'):['IND','CSA'].includes(P[i].ab)?$('coal-csa'):$('coal-min'))?.querySelector('.stack');
    (host||$('coalopts')||mj).appendChild(wrap);
    x.querySelector('select').addEventListener('change',e=>{S.cont[P[i].ab]=+e.target.value;sync();schedule();});}});
 const syncMinorVis=()=>{const micro=[...mn.querySelectorAll('.ctl[data-micro="1"]')];micro.forEach(c=>{const idx=+c.dataset.pi;c.classList.toggle('sbx-minor-micro',!showAllMinor&&!(S.d&&S.d[idx]));});mbtn.hidden=!micro.length;mbtn.textContent=showAllMinor?'− Show top minor parties only':`+ Show all ${mnN} minor parties (+${micro.length} micro)`;};
 window.__syncMinorVis=syncMinorVis;
 mbtn.addEventListener('click',()=>{showAllMinor=!showAllMinor;syncMinorVis();});
 syncMinorVis();}
const EVIC={Economy:'<path d="M4 18h16M6 15l4-4 3 3 5-6"/><path d="M15 8h3v3"/>',Government:'<path d="M4 19h16M5 10h14M12 4l8 5H4zM7 10v8M12 10v8M17 10v8"/>',Coalition:'<circle cx="9" cy="8" r="2.6"/><circle cx="16" cy="9" r="2.2"/><path d="M4 19c0-3 2.2-5.2 5-5.2S14 16 14 19M13.6 14.5c2.8-.8 6 .8 6 4.5"/>','One Nation':'<path d="M6 20V4M6 5h11l-2 4 2 4H6"/>','Greens and independents':'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>',Campaign:'<path d="M4 10v4l10 4V6zM14 9h3a3 3 0 0 1 0 6h-3"/>','Outside shock':'<path d="M12 4l9 15H3zM12 10v4M12 16.5v.3"/>','Preference climate':'<path d="M5 11h14v8H5zM8.5 11V5h7v6M10 8l1.3 1.2 2.4-2.6"/>','Polling environment':'<path d="M5 19h14M7 17v-5M11 17V8M15 17v-6M19 17V6"/>','Election timing':'<circle cx="12" cy="13" r="7"/><path d="M12 9v4l3 2M9 3h6"/>'};
EV.forEach((e,i)=>{const d=document.createElement('div');d.className='ctl evctl';d.innerHTML=`<label for="e${i}"><span class="ev-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${EVIC[e.name]||EVIC.Campaign}</svg></span>${e.name}<em class="ev-on-tag">On</em></label><select id="e${i}">${e.opts.map(o=>`<option>${o}</option>`).join('')}</select>`;$({'Economy':'ev-eco','Outside shock':'ev-eco','Preference climate':'ev-pref','Polling environment':'ev-unc','Election timing':'ev-time'}[e.name]||'ev-pol').appendChild(d);
  d.querySelector('select').addEventListener('change',ev=>{S.ev[e.name]=ev.target.value;if(e.name==='Preference climate')htvApplyScenario(S,ev.target.value);sync();schedule();});});
$('coa').addEventListener('input',e=>{S.coaON=+e.target.value;sync();schedule();});
const SPLIT_PREF_CONTROLS=[
  ['plpGreens','Labor voters: Greens ahead of Coalition'],
  ['plpDlp','Labor voters: Democratic Labor ahead of Coalition'],
  ['dlpCoalition','Democratic Labor voters: Coalition ahead of Greens'],
  ['dlpPlp','Democratic Labor voters: Labor ahead of Coalition'],
  ['greensPlp','Greens voters: Labor ahead of Democratic Labor'],
  ['coalitionDlp','Coalition voters: Democratic Labor ahead of Labor']
];
{const box=document.createElement('div');box.id='labor-split-preferences';box.dataset.laborSplitOnly='';box.className='stack';box.hidden=true;
box.innerHTML='<p class="sublbl">The Labor split</p><p class="desc">Pairwise preference shares when both named parties remain in the count. The surviving candidates determine how each transfer is distributed.</p>'+SPLIT_PREF_CONTROLS.map(([key,label])=>`<div class="ctl"><label for="pf_${key}">${label}<output id="pf_${key}O"></output></label><input id="pf_${key}" type="range" min="0.05" max="0.95" step="0.01"></div>`).join('');
$('g-pref').insertBefore(box,$('g-pref').querySelector('.stack'));
SPLIT_PREF_CONTROLS.forEach(([key])=>$('pf_'+key).addEventListener('input',e=>{S.pf[key]=+e.target.value;sync();schedule();}));}
$('pfReset')&&$('pfReset').addEventListener('click',()=>{S.pf={...BASE.pf};S.coaON=BASE.coaON;sync();schedule();});
[['pfOn','onCoa'],['pfGrn','grnAlp'],['pfInd','indAlp'],['pfLg','lg'],['pfMin','minorOn']].forEach(([id,k])=>$(id).addEventListener('input',e=>{S.pf[k]=+e.target.value;sync();schedule();}));
const GI=ab=>P.findIndex(g=>g.ab===ab);
const SEV=(s,opt)=>{const e=EV.find(x=>x.opts.includes(opt));if(e)s.ev[e.name]=opt;};
const DFS=(s,k,v)=>{const i=DATA.dfac.findIndex(f=>f.k===k);if(i>=0)s.dfac[i]=v;};
// Historical national vote targets are applied before the AEC-fitted local corrections.
// leaders replaced before the election ("X replaces Y as Greens leader" in the timeline): they don’t come back unless nobody else is left
const FORMER={Greens:['Larissa Waters'],Coalition:['Sussan Ley']};
const HIST=(s,t,k)=>{const gv=j=>s.historicalYear?DATA.prim25[j]*100:DATA.nat.reduce((a,v,c)=>a+(DATA.colG[c]===j?v:0),0)*100;Object.entries(t).forEach(([j,v])=>{s.d[+j]=+(v-gv(+j)+((k||[])[+j]||0)).toFixed(1);});s.mrpW=0;};
// Local House corrections fitted to the AEC’s elected-member and TCP downloads.
// https://results.aec.gov.au/24310/Website/HouseDownloadsMenu-24310-Csv.htm
// https://results.aec.gov.au/27966/Website/HouseDownloadsMenu-27966-Csv.htm
// https://results.aec.gov.au/31496/Website/HouseDownloadsMenu-31496-Csv.htm
// O'Donoghue uses Grey’s results. Bullwinkel uses Hasluck before 2025.
// Hawke did not exist in 2019: Higgins supplies a Victorian Coalition proxy
// to retain the historical majority on the current 150-seat map.
const HIST_LOCAL={
  2019:[
    ["Reid", "COA", 11.3232],
    ["Bennelong", "COA", 12.1875],
    ["Robertson", "COA", 8.877],
    ["Gilmore", "ALP", 5.6396],
    ["Warringah", "IND", 33.9551],
    ["Melbourne", "GRN", 30.9961],
    ["Hawke", "COA", 5.5225],
    ["Bendigo", "ALP", 15.249],
    ["Indi", "IND", 14.5605],
    ["Brisbane", "COA", 11.25],
    ["Dickson", "COA", 7.2363],
    ["Bonner", "COA", 11.6016],
    ["Leichhardt", "COA", 5.874],
    ["Swan", "COA", 16.9043],
    ["Hasluck", "COA", 19.3066],
    ["Pearce", "COA", 13.3887],
    ["Tangney", "COA", 15.7324],
    ["Boothby", "COA", 9.8877],
    ["Sturt", "COA", 11.8359],
    ["Bass", "COA", 1.3477],
    ["Solomon", "ALP", 8.9502],
  ],
  2022:[
    ["Banks", "COA", 6.7676],
    ["Hughes", "COA", 11.6016],
    ["Wentworth", "IND", 27.5098],
    ["Warringah", "IND", 36.8701],
    ["Melbourne", "GRN", 15.9375],
    ["Aston", "COA", 5.1416],
    ["Bendigo", "ALP", 16.2305],
    ["Menzies", "COA", 1.2158],
    ["Deakin", "COA", 2.124],
    ["Kooyong", "IND", 9.8145],
    ["Goldstein", "IND", 10.2539],
    ["Griffith", "GRN", 6.7822],
    ["Ryan", "GRN", 4.1895],
    ["Brisbane", "GRN", 7.251],
    ["Dickson", "COA", 8.8916],
    ["Bonner", "COA", 10.5762],
    ["Leichhardt", "COA", 7.6758],
    ["Bullwinkel", "ALP", 12.9199],
    ["Moore", "COA", 3.3105],
    ["Curtin", "IND", 3.3105],
    ["Sturt", "COA", 8.8184],
    ["Bass", "COA", 5.8887],
    ["Braddon", "COA", 11.3818],
    ["Solomon", "ALP", 14.3994],
  ],
  2025:[
    ["Calare", "IND", 13.125],
    ["Wentworth", "IND", 30.8057],
    ["Warringah", "IND", 23.0273],
    ["Goldstein", "COA", 2.1387],
    ["Ryan", "GRN", 1.9922],
    ["McPherson", "COA", 8.8037],
    ["Fremantle", "ALP", 3.1494],
    ["Bullwinkel", "ALP", 2.1533],
  ],
};
function historicalLocal(s){
  s.seatAdj=HIST_LOCAL[s.historicalYear].map(([name,party,amt])=>({i:D.seats.findIndex(seat=>seat.n===name),g:GI(party),amt}));
}
function historicalSetup(s,year){
  s.historicalYear=year;s.cand={};s.retire={};s.seatAdj=[];s.spec={};s.mrpW=0;
  s.ldr.Labor=year===2019?'Bill Shorten':'Anthony Albanese';
  s.ldr.Coalition=year===2025?'Peter Dutton':'Scott Morrison';
  s.ldr.Nationals=year===2019?'Michael McCormack':year===2022?'Barnaby Joyce':'David Littleproud';
  s.ldr.Greens=year===2019?'Richard Di Natale':'Adam Bandt';
  s.ldr['One Nation']='Pauline Hanson';
  s.ldr["Katter’s Australian"]=year===2019?'Bob Katter':'Robbie Katter';
  s.ldr['Community Strong']='No formal leader';
  s.ldr['Australian Democrats']='Leonie Green';
}
// Preference scenarios expressed as how-to-vote cards, so a deal is visible on (and editable from) the cards themselves.
// Each entry gives, per party card (0 Labor, 1 Coalition, 2 Greens, 3 One Nation), who moves to the top or bottom of the card and the share of voters following it.
// Follow shares were tuned so each scenario's seat results stay close to what the older hidden preference settings produced.
var HTV_SCEN_T={
  'Strong anti-One Nation preferencing':{1:{last:3,f:0.10}},
  'One Nation–Coalition preference swap':{1:{first:3,f:0.66},3:{first:1,f:0.42}},
  'Preferences scatter (less predictable)':{0:{f:0.27},1:{f:0.41},2:{f:0.18},3:{f:0.09}},
  'One Nation and Coalition swap preferences':{1:{first:3,f:0.64},3:{first:1,f:0.44}}
};
function HTV_WIRED(name){return !!HTV_SCEN_T[name];}
function htvApplyScenario(st,name){const D0=(typeof HTV_D!=='undefined'&&HTV_D)||(typeof ENGINE!=='undefined'&&ENGINE.htvDefault(D));if(!D0)return;
  const x={...(st.htv||{})};
  // switching Preference climate clears whatever an earlier climate option put on the cards
  if(name!=='One Nation and Coalition swap preferences')Object.keys(HTV_SCEN_T).forEach(k=>{if(k==='One Nation and Coalition swap preferences')return;Object.keys(HTV_SCEN_T[k]).forEach(e=>{if(x[e]&&x[e].scen)delete x[e];});});
  const T=HTV_SCEN_T[name];
  if(T)Object.entries(T).forEach(([e,t])=>{const o=D0[e].slice();if(t.first!=null){o.splice(o.indexOf(t.first),1);o.unshift(t.first);}if(t.last!=null){o.splice(o.indexOf(t.last),1);o.push(t.last);}
    x[e]={o,f:t.f,scen:name};});
  st.htv=x;}
const PRESETS={'Current polls (baseline)':s=>{},
  // past elections replayed on today’s seats: national first preferences set to that election’s result, seats swing uniformly from 2025
  'Recreate 2019: the Coalition’s surprise win':s=>{historicalSetup(s,2019);HIST(s,{0:33.34,1:41.44,2:10.40,3:3.08,4:3.37});historicalLocal(s);},
  'Recreate 2022: Labor returns, the teals arrive':s=>{historicalSetup(s,2022);HIST(s,{0:32.58,1:35.70,2:12.25,3:4.96,4:5.29});historicalLocal(s);},
  'Recreate 2025: Labor’s landslide':s=>{historicalSetup(s,2025);HIST(s,{0:34.56,1:31.82,2:12.20,3:6.40,4:7.27});historicalLocal(s);},
  // stress test: Victoria’s 28 November 2026 state result (VEC count at 1 December, Greens approximate) replayed nationally on federal seats with the
  // default preference flows; Victoria saw about 80% of Labor and Greens preferences favour the Coalition over One Nation (Antony Green, 12 seats) and
  // One Nation won very few seats on 20% because its vote was spread thinly
  'Stress test: Victoria 2026 result nationwide':s=>{HIST(s,{0:18.3,1:35.8,2:15.5,3:20.3});},
  'Cost-of-living election':s=>{SEV(s,'Cost-of-living crisis deepens');SEV(s,'Housing crisis worsens');DFS(s,'mort',2);DFS(s,'bluec',1);s.d[0]-=2;s.d[3]+=1.5;},
  'Recession hits':s=>{SEV(s,'Recession');DFS(s,'mort',1.5);DFS(s,'hard',1.5);s.d[0]-=3.5;s.d[1]+=1.5;s.d[3]+=2;},
  'Labor landslide':s=>{SEV(s,'Labor wins the campaign');SEV(s,'Hits a ceiling (soft vote drifts home)');s.d[0]+=4;s.d[3]-=4;s.d[1]-=1;},
  'Hung parliament':s=>{s.d[0]-=3;s.d[1]+=1;s.d[4]+=1.5;s.d[3]+=0.5;SEV(s,'Teal / community independent wave');},
  'Tradie revolt':s=>{DFS(s,'tradie',2);DFS(s,'bluec',1.5);DFS(s,'mining',1);s.d[3]+=2.5;s.d[0]-=2.5;},
  'Multicultural backlash against Labor':s=>{DFS(s,'muslim',-2);DFS(s,'sasia',-1.5);DFS(s,'chinese',-1);DFS(s,'multi',-1);s.d[0]-=2;s.d[4]+=1.5;s.d[1]+=0.5;},
  'Bush revolt':s=>{s.ldr.Coalition="Ted O'Brien";DFS(s,'rural',1.5);DFS(s,'mining',1.5);DFS(s,'first',0.5);s.d[3]+=2;s.d[1]-=1;},
  'Liberal moderates fight back':s=>{
    const moderates=DATA.leaders.filter(l=>l.party==='Coalition'&&FAC[l.name]==='LM'&&SHADOW.some(([name,,seat])=>name===l.name&&!seat.startsWith('S:')));
    s.ldr.Coalition=moderates[Math.floor(Math.random()*moderates.length)].name;
    s.ldr.Nationals='Sam Birrell';
    DFS(s,'edu',-1);DFS(s,'chinese',-1);DFS(s,'rich',-1);SEV(s,'Moves to the centre');s.d[1]+=2;s.d[4]-=1.5;s.d[3]-=1;},
  'One Nation implodes':s=>{s.ldr['One Nation']='Barnaby Joyce';SEV(s,'Pauline Hanson retires');SEV(s,'Strong anti-One Nation preferencing');s.d[3]-=15;s.d[1]+=4;s.d[0]+=2;},

  'Coalition recovers':s=>{s.ldr.Coalition='Josh Frydenberg';s.incumbentFrydenberg=1;s.d[1]+=4;s.d[3]-=4;DFS(s,'chinese',-1);DFS(s,'age',1);},
  "Turnbull’s teal revolt":s=>{DFS(s,'edu',1.5);DFS(s,'rich',1);s.pocockCSA=1;s.cind=1;[-6.5,-4,0,-11.5].forEach((v,j)=>s.d[j]+=v);s.d[GI('CSA')]+=12.9;s.ev['Coalition']=EV.find(e=>e.name==='Coalition').opts.find(o=>o.startsWith('Coalition splits'));s.ldr['Community Strong']='Malcolm Turnbull';},
  'One Nation surge':s=>{s.d[3]+=5;s.d[1]-=3;s.d[0]-=2;DFS(s,'tradie',1.5);DFS(s,'mining',1.5);DFS(s,'bluec',1);},
  'Labor slumps':s=>{s.d[0]-=5;s.d[2]+=2;s.d[3]+=2;s.d[1]+=1;DFS(s,'bluec',1);DFS(s,'muslim',-1.5);DFS(s,'mort',1);},
  'Greens breakthrough':s=>{
    const parliamentary=DATA.leaders.filter(l=>l.party==='Greens'&&!ldOut(l)&&!l.vaultOnly&&!l.scenarioOnly);
    s.ldr.Greens=parliamentary[Math.floor(Math.random()*parliamentary.length)].name;
    const laborRight=DATA.leaders.filter(l=>l.party==='Labor'&&FAC[l.name]==='LR'&&CABINET.some(([name,,seat])=>name===l.name&&!seat.startsWith('S:')));
    s.ldr.Labor=laborRight[Math.floor(Math.random()*laborRight.length)].name;s.ldr.Coalition='Andrew Hastie';
    SEV(s,'Greens surge');s.d[2]+=6;s.d[0]-=3.5;DFS(s,'flats',2);DFS(s,'rent',1.5);DFS(s,'edu',1);},
  'Teal wave 2.0':s=>{s.ldr['Community Strong']=['Monique Ryan','Allegra Spender','Zali Steggall'][Math.floor(Math.random()*3)];s.pocockCSA=1;s.cind=1;s.cont.IND=1;s.cont.CSA=1;s.d[GI('CSA')]+=8;s.d[1]-=3;s.d[0]-=1;DFS(s,'edu',1);DFS(s,'rich',1);},
  // every party's voters number the boxes exactly as their how-to-vote card says: each card's follow rate set to 100%
  'Every voter follows the how-to-vote card':s=>{const D0=(typeof HTV_D!=='undefined'&&HTV_D)||ENGINE.htvDefault(D);const x={...(s.htv||{})};Object.keys(D0).forEach(e=>{x[e]={o:(x[e]&&x[e].o||D0[e]).slice(),f:1,scen:'Every voter follows the how-to-vote card'};});s.htv=x;},
  'Labor splits':s=>{
    const frontbench=faction=>DATA.leaders.filter(l=>l.party==='Labor'&&FAC[l.name]===faction&&!l.vaultOnly&&!l.scenarioOnly&&CABINET.some(([name,,seat])=>name===l.name&&!seat.startsWith('S:')));
    const left=frontbench('LL'),right=frontbench('LR');
    s.laborSplit=1;s.ldr.Labor=left[Math.floor(Math.random()*left.length)].name;
    s.ldr.DemocraticLabor=right[Math.floor(Math.random()*right.length)].name;
    s.ev=s.ev||{};s.ev['Election timing']='Snap election (March 2027)';
  },
  'Coalition splits':s=>{s.split=1;s.ldr.Coalition='Sussan Ley';s.ldr.Nationals='David Littleproud';s.d[1]-=1.5;s.d[3]+=1.5;},
  'One Nation and Coalition swap preferences':s=>{s.split=1;s.pf.natRealignment=1;s.d[1]+=2;s.d[3]+=1;
    // a random National Right frontbencher from the House leads the Liberals out of the Coalition and towards One Nation
    const right=DATA.leaders.filter(l=>l.party==='Coalition'&&FAC[l.name]==='NR'&&!l.vaultOnly&&SHADOW.some(([name,,seat])=>name===l.name&&!seat.startsWith('S:')));
    s.ldr.Coalition=right.length?right[Math.floor(Math.random()*right.length)].name:'Dan Tehan';
    // part of the deal: One Nation stands aside in the new Liberal leader’s own seat, and most of its vote goes to the Liberals
    {const seat=(SHADOW.find(([name])=>name===s.ldr.Coalition)||[])[2],i=seat?D.seats.findIndex(x=>x.n===seat):-1;
     s.seatAdj=(s.seatAdj||[]).filter(a=>!a.standAside);if(i>=0)s.seatAdj.push({i,g:3,standAside:true,to:1,frac:0.7});}s.ldr.Nationals='David Littleproud';htvApplyScenario(s,'One Nation and Coalition swap preferences');},
  'Polls badly wrong (wider uncertainty)':s=>{s.err=1.5;s.big=0.3;},
  'Labor leadership spill mid-2027':s=>{s.ldr['Labor']='Jim Chalmers';s.ldr['Coalition']='Andrew Hastie';s.ev['Government']='Long-term government fatigue';s.d[0]-=1.5;s.d[3]+=1;},
  'Greens–teal alliance':s=>{
    PRESETS['Teal wave 2.0'](s);s.greensCSA=1;s.d[2]+=6;
    if(Math.random()<0.5){
      const senators=DATA.leaders.filter(l=>l.party==='Greens'&&/^Senator for /.test(l.seat));
      s.ldr.Greens=senators[Math.floor(Math.random()*senators.length)].name;
    }else{
      s.ldr['Community Strong']='David Pocock';
      s.ldr.Greens='Elizabeth Watson-Brown';
    }
    const ryan=D.seats.findIndex(seat=>seat.n==='Ryan');
    s.cand.Ryan={g:2,n:'Elizabeth Watson-Brown',q:'local'};
    const personal={i:ryan,g:2,amt:0},communityVote={i:ryan,g:GI('CSA'),amt:0};
    s.seatAdj.push(communityVote,personal);
    // Tune her personal vote against the same central preference count used by the map.
    let low=0,high=30;
    for(let step=0;step<14;step++){
      personal.amt=(low+high)/2;
      communityVote.amt=-personal.amt;
      const result=APP.project(s).margin[ryan],margin=result.w===2?result.m:-result.m;
      if(margin<0.5)low=personal.amt;else high=personal.amt;
    }
    personal.amt=high;communityVote.amt=-high;
  },
  'Minor party chaos':s=>{s.ldr["Katter’s Australian"]='Bob Katter';DFS(s,'bluec',1);DFS(s,'muslim',-1.5);[['AFP',6],['FFP',4],['HMP',4],['LTP',3],['GRPF',4],['KAP',5],['XEN',3],['AJP',1.5],['CSA',4],['SAL',1],['VNS',1.5]].forEach(([a,v])=>{const k=GI(a);if(k>=0)s.d[k]+=v;});s.d[4]+=7;s.d[0]-=9;s.d[1]-=8;s.d[3]-=7;s.d[2]-=2;s.cont={CSA:1,XEN:1,KAP:1,VNS:1,SAL:2};
    // minor parties break through where they are already strongest: their best few seats get a local surge
    [['AFP',4,22],['FFP',3,22],['HMP',3,14],['LTP',2,20],['GRPF',3,22],['AJP',1,18],['SAL',1,16],['VNS',1,20]].forEach(([ab,n,amt])=>{const g=GI(ab);if(g<0)return;
      D.seats.map((x,i)=>[x.p.reduce((t,v,j)=>t+(DATA.colG[j]===g?v:0),0),i]).sort((a,b)=>b[0]-a[0]).slice(0,n).forEach(([v,i])=>{if(v>0)s.seatAdj.push({i,g,amt});});});s.cont={...s.cont,CSA:1,XEN:1,KAP:1};s.ev['Greens and independents']='Minor-party fragmentation';s.ev['Preference climate']='Preferences scatter (less predictable)';},
  'Comeback election: every former leader runs':s=>{const keep=S;S=s;SPEC.forEach(x=>specSet(x,true));S=keep;},
  'Early double dissolution':s=>{s.dd=1;s.ev['Election timing']='Early election (October 2027)';s.ev['Government']='Broken election promise';s.d[0]-=1;}};
$('preset').innerHTML=['Current polls (baseline)'].concat(Object.keys(PRESETS).filter(k=>k!=='Current polls (baseline)').sort((a,b)=>a.replace(/^[^A-Za-z]+/,'').localeCompare(b.replace(/^[^A-Za-z]+/,''),'en'))).map(k=>`<option>${k}</option>`).join('');
$('preset').addEventListener('change',e=>{const k=e.target.value;S=JSON.parse(JSON.stringify(BASE));PRESETS[k](S);S.preset=k;sync();schedule();});
// scenario codes: only what differs from the baseline, as base64 JSON
const enc=()=>{const o={};Object.keys(S).forEach(k=>{if(JSON.stringify(S[k])!==JSON.stringify(BASE[k]))o[k]=S[k];});return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');};
const dec=c=>{const o=JSON.parse(decodeURIComponent(escape(atob(c.trim().replace(/^.*#s=/,'').replace(/-/g,'+').replace(/_/g,'/')))));const s=JSON.parse(JSON.stringify(BASE));Object.keys(o).forEach(k=>{if(k in s)s[k]=o[k];});s.pf={...BASE.pf,...s.pf};s.ldr={...BASE.ldr,...s.ldr};s.cont={...BASE.cont,...(s.cont||{})};if(s.d.length===NG-2)s.d.splice(NATI,0,0);if(s.d.length===NG-1)s.d.push(0);if(s.d.length!==NG)s.d=BASE.d.slice();EV.forEach(e=>{if(!e.opts.includes(s.ev[e.name]))s.ev[e.name]=e.opts[0];});if(!s.dfac||s.dfac.length!==DATA.dfac.length)s.dfac=BASE.dfac.slice();if(!s.senD)s.senD={};if(!s.called)s.called={};return s;};
const shareCopy=(txt,okMsg,fbMsg)=>{const done=m=>{$('shareMsg').textContent=m;};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(txt).then(()=>done(okMsg),()=>{$('code').select();done(fbMsg);});else{$('code').select();done(fbMsg);}};
$('copy').addEventListener('click',()=>{const c=enc();$('code').value=c;try{history.replaceState(null,'','#s='+c);}catch(e){}
  shareCopy(c,'Code copied. Paste it into Load on any copy of this page.','Select and copy the code above.');});
if($('copylink'))$('copylink').addEventListener('click',()=>{const c=enc(),link=location.href.split('#')[0]+'#s='+c;$('code').value=link;try{history.replaceState(null,'','#s='+c);}catch(e){}
  shareCopy(link,'Scenario link copied. Anyone opening it loads this exact setup.','Select and copy the link above.');});
$('load').addEventListener('click',()=>{try{S=dec($('code').value);sync();go();$('shareMsg').textContent='Scenario loaded.';}catch(e){$('shareMsg').textContent='That code could not be read.';}});
try{if(location.hash.startsWith('#s=')){S=dec(location.hash.slice(3));}}catch(e){}
const ldrChg=l=>{if(l.sel)return '(current)';const N=['Labor','Coalition','Greens','One Nation','others'],own=l.party==='Nationals'?1:Math.max(0,N.indexOf(l.party));
  if(l.dg){const e=Object.entries(l.dg).map(([ab,v])=>`${P[GI(ab)].n} ${v>0?'+':'−'}${Math.abs(v).toFixed(2)}`);if(l.sen)Object.entries(l.sen).forEach(([st,v])=>e.push(`${stN(st)} Senate ${Math.round(v*100)}%`));l.d.forEach((v,k)=>{if(Math.abs(v)>=0.05)e.push(`${N[k]} ${v>0?'+':'−'}${Math.abs(v).toFixed(1)}`);});return '('+e.join(', ')+')';}
  const ch=l.d.map((v,k)=>[v,k]).filter(x=>Math.abs(x[0])>=0.05).sort((a,b)=>(b[1]===own)-(a[1]===own)||Math.abs(b[0])-Math.abs(a[0])).slice(0,2);
  return ch.length?'('+ch.map(([v,k])=>`${N[k]} ${v>0?'+':'−'}${Math.abs(v).toFixed(1)}`).join(', ')+')':'(no change)';};
for(const [id,party,options,desc] of [
  ['coalName','Coalition',partyNames.coalition,'A new name unites the Liberals and Nationals. Restore Coalition to allow a split.'],
  ['laborName','Labor',partyNames.labor,'Use this name for Labor in the election infobox and PM list.']
]){
  const ctl=document.createElement('div');
  ctl.className='ctl evctl';
  ctl.innerHTML=`<label for="${id}"><span class="ev-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h11l5 5-5 5H4V7z"/><circle cx="9" cy="12" r="1.4" class="f"/></svg></span><span class="sbx-lbl">${party} party name</span></label>
    <select id="${id}"><option value="">Current: ${party}</option>${options.map(([key,name])=>`<option value="${key}">${name}</option>`).join('')}</select>
    <p class="desc">${desc}</p>`;
  $('coal-names').querySelector('.stack').append(ctl);
  $(id).addEventListener('change',e=>{S[id]=e.target.value;sync();schedule();});
}
{const d=document.createElement('div');d.className='ctl evctl';d.innerHTML=`<label for="cname"><span class="ev-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 7h11l5 5-5 5H4V7z"/><circle cx="9" cy="12" r="1.4" class="f"/></svg></span><span class="sbx-lbl">Community Strong: party name</span></label><select id="cname">${CNAMES.map((n,k)=>`<option value="${k}">${k?n[1]:'Current: '+n[0]}</option>`).join('')}</select><p class="desc">Renames Community Strong across tables, leader cards, and news reports.</p>`;
  const d2=document.createElement('div');d2.className='ctl evctl';d2.innerHTML=`<label for="cind"><span class="ev-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="2.6"/><circle cx="16" cy="9" r="2.2"/><path d="M4 19c0-3 2.2-5.2 5-5.2S14 16 14 19M13.6 14.5c2.8-.8 6 .8 6 4.5"/></svg></span><span class="sbx-lbl">Community independents</span></label><select id="cind"><option value="0">Current: stay independent</option><option value="1">Join Community Strong: Ryan, Scamps, Chaney, Haines, Boele</option></select><p class="desc">Brings the five sitting community independents under the Community Strong banner.</p>`;
  const csaStack=$('coal-csa')&&$('coal-csa').querySelector('.stack');
  const indCtl=$('ct_IND')&&$('ct_IND').closest('.ctl'),csaCtl=$('ct_CSA')&&$('ct_CSA').closest('.ctl');
  if(indCtl)indCtl.after(d2);else(csaStack||$('coalopts')||$('leaders')).append(d2);
  if(csaCtl)csaCtl.after(d);else(csaStack||$('coalopts')||$('leaders')).append(d);
  d.querySelector('select').addEventListener('change',e=>{S.cname=+e.target.value;sync();schedule();});
  d2.querySelector('select').addEventListener('change',e=>{S.cind=+e.target.value;if(!S.cind&&CINDL.includes(S.ldr['Community Strong']))S.ldr['Community Strong']='No formal leader';sync();schedule();});}
// Scamps, Ryan, Chaney and Haines can only lead Community Strong once they have joined it
const CINDL=['Monique Ryan'];
function csaLdrOpts(){const sel=$('l'+LP.indexOf('Community Strong'));if(!sel)return;[...sel.options].forEach(o=>{const hide=CINDL.includes(o.value)&&!S.cind;o.hidden=hide;o.disabled=hide;});}
Object.entries(FAC_NEW).forEach(([n,k])=>{if(!FAC[n])FAC[n]=k;});
const partyLogoSource=logo=>'assets/img/logos/'+(logo==='plp'?'alp':logo)+'.png';
const SBLOGO={ProgressiveLabor:'plp','Progressive Labor':'plp',DemocraticLabor:'dlp','Democratic Labor':'dlp','Community Strong':'csa','Labor':'alp','Coalition':'lnp','Greens':'grn','One Nation':'onp','Nationals':'nat',"Katter’s Australian":'kap','Australian Democrats':'dem'};
const LDCOL={DemocraticLabor:'var(--dlp)','Labor':'var(--alp)','Coalition':'var(--coa)','Greens':'var(--grn)','One Nation':'var(--on)','Nationals':'var(--nat,#2f8a55)','Community Strong':'var(--csa,#16a39a)',"Katter’s Australian":'var(--kap)','Australian Democrats':'var(--dem,#c59a28)'};
const ldOut=l=>/\(candidate\)|state seat/.test(l.seat||'')||(NEWL[l.name]&&NEWL[l.name].p===l.party&&NEWL[l.name].t!=='j')||l.name==='Malcolm Turnbull';
const ldEsc=t=>String(t).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const ldSur=(n,all)=>{if(/^No /.test(n))return 'No Leader';const w=n.split(' '),i=w.findIndex((x,k)=>k>0&&/^(à|de|van|von)$/.test(x)),sn=i>0?w.slice(i-1).join(' '):w[w.length-1];
  return all.filter(m=>m!==n&&ldSur0(m)===sn).length?`${w[0][0]}. ${sn}`:sn;};
const ldSur0=n=>{const w=n.split(' '),i=w.findIndex((x,k)=>k>0&&/^(à|de|van|von)$/.test(x));return i>0?w.slice(i-1).join(' '):w[w.length-1];};
// ---- trait cards
const TRT=window.TRAITS||{L:{},A:{},M:{},ML:{}};
const trRank=t=>t===2?0:t===1?1:t===-1?2:t===-2?3:4;
const trFx=(t,p)=>{const out=[],pn=p==='Coalition'?'the Coalition':p==='Nationals'?'the Nationals':p==='Greens'?'the Greens':p==='DemocraticLabor'?'Democratic Labor':p==='Labor'&&isLaborSplit()?'Labor':p,f=v=>(v>0?'+':'−')+Math.abs(v).toFixed(Math.abs(v)<1&&Math.round(Math.abs(v)*10)!==Math.abs(v)*10?2:1).replace(/\.0$/,'');
  if(t[3])out.push(`<span class="${t[3]>0?'up':'dn'}">${f(p==='Nationals'?t[3]*0.35:t[3])}</span> ${pn} nationally`);
  t[4].forEach(([m,v])=>out.push(`<span class="${v>0?'up':'dn'}">${f(v)}</span> in ${TRT.ML[m]||m.replace(/^st:/,'')}`));
  return out.length?out.join('<br>'):'<span class="nil">No effect on the vote</span>';};
const TIER={2:['▲▲','t2'],1:['▲','t1'],0:['●','t0'],'-1':['▼','tm1'],'-2':['▼▼','tm2']};
let ldPinned=false,ldPopTimer=null;
function ldPop(b,pin){clearTimeout(ldPopTimer);let el=$('ldpop');if(!el){el=document.createElement('div');el.id='ldpop';el.className='ldpop';el.setAttribute('role','dialog');el.setAttribute('aria-live','polite');document.body.appendChild(el);
    el.addEventListener('mouseenter',()=>clearTimeout(ldPopTimer));el.addEventListener('mouseleave',()=>ldPopHide(false));}
  if(pin)ldPinned=true;else if(ldPinned&&el.dataset.n!==b.dataset.n&&!el.hidden)return;
  const n=b.dataset.n,p=b.dataset.p,l=DATA.leaders.find(x=>x.name===n&&x.party===(p==='DemocraticLabor'?'Labor':p))||{},fk=facOf(n),ids=(TRT.A[n+'|'+p]||TRT.A[n]||[]).slice().sort((x,y)=>trRank(TRT.L[x]?TRT.L[x][1]:0)-trRank(TRT.L[y]?TRT.L[y][1]:0)),pic=/^No /.test(n)?null:phOf(n);
  const cur=DATA.leaders.find(x=>p==='DemocraticLabor'?x.name==='Richard Marles'&&x.party==='Labor':x.party===p&&x.sel);
  el.dataset.n=n;
  el.innerHTML=`<button type="button" class="lpx" aria-label="Close">×</button><div class="lph">${pic?`<img src="${pic}" alt="">`:'<i></i>'}<div><b>${ldEsc(n)}</b><small>${ldEsc(p==='DemocraticLabor'?'Democratic Labor':p==='Labor'&&isLaborSplit()?'Labor':p)}${fk&&FACN[fk]?` · <span style="color:${FACN[fk][1]}">${FACN[fk][0]}</span>`:''}</small><small>${ldOut(l)?'Extra-Parliamentary':'Parliamentary'}${l.sel?' · current leader':''}</small></div></div>
    <ul class="lptr">${ids.map(id=>{const t=TRT.L[id];if(!t)return '';const ti=TIER[t[1]]||TIER[0];return `<li class="${ti[1]}"><span class="lpi" aria-hidden="true">${ti[0]}</span><div><b>${ldEsc(t[0])}</b><em>${ldEsc(t[2])}</em><span class="lpfx">${trFx(t,p)}</span></div></li>`;}).join('')}</ul>
    <p class="lpn">${l.sel?'Choosing another leader removes these traits and adds theirs.':cur?`Replaces ${ldEsc(cur.name)}'s traits.`:''} Seat effects are points per standard deviation from the average seat.</p>`;
  el.hidden=false;el.classList.toggle('pinned',ldPinned);
  el.querySelector('.lpx').onclick=()=>ldPopHide(true);
  ldAnchor=b;ldPos();}
let ldAnchor=null;
function ldPos(){const el=$('ldpop'),b=ldAnchor;if(!el||el.hidden||!b)return;
  if(matchMedia('(max-width:700px)').matches){el.style.left='';el.style.top='';el.classList.add('sheet');return;}
  el.classList.remove('sheet');const r=b.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight,vw=innerWidth,vh=innerHeight;
  if(r.bottom<0||r.top>vh){ldPopHide(true);return;}
  const grid=b.closest('.ldtiles').getBoundingClientRect();
  let x=grid.right+10;
  if(x+w>vw-8)x=grid.left-w-10;
  if(x<8)x=Math.max(8,Math.min(vw-w-8,r.right+10));
  let y=Math.max(8,Math.min(vh-h-8,r.top-20));el.style.left=x+'px';el.style.top=y+'px';}
function ldPopHide(force){const el=$('ldpop');if(!el)return;if(force){ldPinned=false;el.hidden=true;return;}if(ldPinned)return;clearTimeout(ldPopTimer);ldPopTimer=setTimeout(()=>{el.hidden=true;},180);}
document.addEventListener('click',e=>{const el=$('ldpop');if(el&&!el.hidden&&!e.target.closest('#ldpop')&&!e.target.closest('.ldt'))ldPopHide(true);});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const el=$('ldpop'),was=el&&!el.hidden,a=ldAnchor;ldPopHide(true);if(was&&a&&a.isConnected&&(!document.activeElement||document.activeElement===document.body||el.contains(document.activeElement)))try{a.focus({preventScroll:true});}catch(_){}}});
{let ldRaf=0;const ldPosSoon=()=>{if(ldRaf)return;ldRaf=requestAnimationFrame(()=>{ldRaf=0;ldPos();});};addEventListener('scroll',ldPosSoon,{passive:true});addEventListener('resize',ldPosSoon);}
function ldTiles(){
  const labLabel=$('lh0');if(labLabel){if(!labLabel.dataset.original)labLabel.dataset.original=labLabel.innerHTML;labLabel.innerHTML=isLaborSplit()?`<span class="ldlogo lg-plp" style="background:var(--plp)" aria-hidden="true"><img src="${partyLogoSource('plp')}" alt=""></span><span class="ldpn">Labor</span>`:labLabel.dataset.original;}
  const splitLeader=$('dlp-leader');if(splitLeader)splitLeader.hidden=!isLaborSplit();
  if($('lDlp'))$('lDlp').value=S.ldr.DemocraticLabor||'Richard Marles';
  const demUnlocked=!!(window.CAMPAIGN_ECON&&typeof window.CAMPAIGN_ECON.browserUnlockedMap==='function'&&window.CAMPAIGN_ECON.browserUnlockedMap().DEM);
  document.querySelectorAll('.ldtiles').forEach(tw=>{const sel=$(tw.dataset.sel);if(!sel)return;
  const ctl=tw.closest('.ldctl'), party=ctl.dataset.p,sourceParty=party==='DemocraticLabor'?'Labor':party;
  if(party==='Australian Democrats'){const show=!!(window.APP&&APP.govOv!=null&&APP.cmpParty==='DEM');ctl.hidden=!show;}
  [...sel.options].forEach(o=>{const l=DATA.leaders.find(x=>x.name===o.value&&x.party===sourceParty);if(l){const wrongSide=isLaborSplit()&&party==='Labor'&&(FAC[l.name]==='LR'||ldOut(l));const hide=wrongSide||((l.vaultOnly||l.scenarioOnly)&&S.ldr[party]!==l.name);o.hidden=hide;o.disabled=hide;}});
  tw.querySelectorAll('.ldt').forEach(b=>{const fk=isLaborSplit()&&(party==='Labor'||party==='DemocraticLabor')?null:facOf(b.dataset.n),stripe=b.querySelector('.ldfac');b.setAttribute('aria-label',b.dataset.n+(fk?', '+FACN[fk][0]:''));if(stripe)stripe.style.background=fk?FACN[fk][1]:LDCOL[party]||'var(--ink)';const o=[...sel.options].find(o=>o.value===b.dataset.n),on=sel.value===b.dataset.n;b.hidden=!!(o&&o.hidden);const pp=b.dataset.p,oth=pp==='Nationals'?'One Nation':pp==='One Nation'?'Nationals':null,lock=!on&&b.dataset.n==='Barnaby Joyce'&&oth&&S.ldr[oth]==='Barnaby Joyce';b.classList.toggle('lock',!!lock);b.setAttribute('aria-disabled',lock?'true':'false');b.title=lock?'Leading '+oth+'. Pick someone else there first.':'';b.setAttribute('aria-checked',on?'true':'false');b.tabIndex=on?0:-1;});
  tw.querySelectorAll('.ldgrp').forEach(g=>{g.hidden=![...g.querySelectorAll('.ldt')].some(b=>!b.hidden);});
  const lc=$(tw.dataset.sel.replace('l','lc'));if(lc){const n=sel.value||S.ldr[party]||'',pic=/^No /.test(n)?(party==='Community Strong'&&PHOTO.CSA||null):phOf(n),cur=DATA.leaders.find(l=>l.name===n&&l.party===party);
    const swapped=lc.dataset.n&&lc.dataset.n!==n;lc.dataset.n=n;
    lc.innerHTML=`${pic?`<img src="${pic}" alt=""${swapped?' class="swap"':''}>`:''}<span${swapped?' class="swap"':''}>${ldEsc(ldDisp(n))}</span>${(party==='DemocraticLabor'?n==='Richard Marles':cur&&cur.sel)?'<em>current</em>':'<em class="chg1">changed</em>'}`;}});}
function registerVaultLeaders(entries){
  (entries||[]).forEach(entry=>{
    entry.vaultOnly=true;
    if(!DATA.leaders.some(x=>x.name===entry.name&&x.party===entry.party)) DATA.leaders.push(entry);
    const i=LP.indexOf(entry.party); if(i<0) return;
    const sel=$('l'+i), tw=sel&&sel.parentElement&&sel.parentElement.querySelector('.ldtiles');
    if(!sel||!tw) return;
    if(![...sel.options].some(o=>o.value===entry.name)){
      const opt=document.createElement('option'); opt.value=entry.name; opt.textContent=`${entry.name} ${ldrChg(entry)}`; opt.hidden=true; opt.disabled=true; sel.appendChild(opt);
    }
    if(!tw.querySelector(`.ldt[data-n="${CSS.escape(entry.name)}"]`)){
      const names=DATA.leaders.filter(l=>l.party===entry.party).map(l=>l.name);
      const fk=FAC[entry.name], c=fk&&FACN[fk]?FACN[fk][1]:(LDCOL[entry.party]||'var(--ink)'), pic=phOf(entry.name);
      let row=[...tw.querySelectorAll('.ldgrp')].find(g=>g.querySelector('.ldgh')&&g.querySelector('.ldgh').textContent==='Extra-Parliamentary');
      if(!row){row=document.createElement('div');row.className='ldgrp';row.innerHTML='<div class="ldgh">Extra-Parliamentary</div><div class="ldrow"></div>';tw.appendChild(row);}
      const btn=document.createElement('button');
      btn.type='button'; btn.className='ldt'; btn.setAttribute('role','radio'); btn.setAttribute('aria-checked','false');
      btn.dataset.n=entry.name; btn.dataset.p=entry.party; btn.hidden=true;
      btn.setAttribute('aria-label',`${entry.name}${fk&&FACN[fk]?', '+FACN[fk][0]:''}`);
      btn.innerHTML=`<span class="ldpic">${pic?`<img src="${pic}" alt="" loading="lazy" decoding="async">`:'<b aria-hidden="true">—</b>'}</span><i class="ldfac" style="background:${c}"></i><span class="ldn">${ldEsc(ldSur(entry.name,names))}</span>`;
      row.querySelector('.ldrow').appendChild(btn);
    }
  });
  ldTiles();
}
function registerPhotos(map,credits){
  Object.entries(map||{}).forEach(([n,src])=>{if(src)PHOTO[n]=src;});
  Object.entries(credits||{}).forEach(([n,cr])=>{if(cr){PHCREDIT[n]=cr;if(PHOTO[n])PHSRC.set(PHOTO[n],cr);}});
  document.querySelectorAll('.ldtiles .ldt').forEach(b=>{const src=map&&map[b.dataset.n];if(src){const p=b.querySelector('.ldpic');if(p)p.innerHTML=`<img src="${src}" alt="" loading="lazy" decoding="async">`;}});
  ldTiles();
  specPics();
}
// speculative candidates are listed before the campaign scripts register their portraits (campaign-vault.js) and card art (card-art.js):
// swap each placeholder for the portrait, or, for a candidate with no portrait, their Campaign trading-card photo framed on the face
function specPics(){document.querySelectorAll('#speccands img[data-n]').forEach(img=>{const n=img.dataset.n,ca=window.CARD_ART&&window.CARD_ART[n];
  const src=PHOTO[n]||(ca&&ca.src);if(!src||img.getAttribute('src')===src)return;img.src=src;img.style.objectPosition=PHOTO[n]?'':(ca.pos||'');});}
document.addEventListener('DOMContentLoaded',()=>specPics());
const LD_OOP=['Monique Ryan'];   // sitting independent, not (yet) a Community Strong member: shown in her own row
const ldDisp=n=>/^No /.test(n)?n.replace(/\b[a-z]/g,m=>m.toUpperCase()):n;
function createLeaderControl(p,i,pool){const d=document.createElement('div');d.className='ctl ldctl';d.dataset.p=p;const ls=pool||DATA.leaders.filter(l=>l.party===p),names=ls.map(l=>l.name);
  const tile=l=>{const fk=facOf(l.name),c=fk&&FACN[fk]?FACN[fk][1]:(LDCOL[p]||'var(--ink)'),pic=/^No /.test(l.name)?(p==='Community Strong'&&PHOTO.CSA||null):phOf(l.name),eff=ldrChg(l);
    return `<button type="button" class="ldt" role="radio" aria-checked="false" data-n="${ldEsc(l.name)}" data-p="${ldEsc(p)}" aria-label="${ldEsc(l.name)}${fk&&FACN[fk]?', '+FACN[fk][0]:''}"><span class="ldpic${/^No /.test(l.name)&&pic?' ldlogo-pic':''}">${pic?`<img src="${pic}" alt="" loading="lazy" decoding="async">`:'<b aria-hidden="true">—</b>'}</span><i class="ldfac" style="background:${c}"></i><span class="ldn">${ldEsc(ldSur(l.name,names))}</span></button>`;};
  const grp=(t,arr)=>arr.length?`<div class="ldgrp"><div class="ldgh">${t}</div><div class="ldrow">${arr.map(tile).join('')}</div></div>`:'';
  d.innerHTML=`<details class="ldd"><summary><span class="ldparty" id="lh${i}">${SBLOGO[p]?`<span class="ldlogo lg-${SBLOGO[p]}" style="background:${LDCOL[p]||'var(--ink)'}" aria-hidden="true"><img src="${partyLogoSource(SBLOGO[p])}" alt=""></span>`:''}<span class="ldpn">${p==='DemocraticLabor'?'Democratic Labor':p}</span></span><span class="ldcur" id="lc${i}"></span></summary><select id="l${i}" hidden aria-hidden="true" tabindex="-1">${ls.map(l=>`<option value="${ldEsc(l.name)}">${l.name} ${ldrChg(l)}</option>`).join('')}</select>
    <div class="ldtiles" role="radiogroup" aria-labelledby="lh${i}" data-sel="l${i}">${grp('Parliamentary',ls.filter(l=>!ldOut(l)&&!LD_OOP.includes(l.name)))}${grp('Parliamentary, Not in Party',ls.filter(l=>LD_OOP.includes(l.name)&&!ldOut(l)))}${grp('Extra-Parliamentary',ls.filter(ldOut))}</div></details>`;
  $('leaders').appendChild(d);
  const sel=d.querySelector('select'),tw=d.querySelector('.ldtiles');
  tw.addEventListener('click',e=>{const b=e.target.closest('.ldt');if(!b)return;
    const selected=b.getAttribute('aria-checked')==='true';
    ldPinned=false;
    ldPop(b,selected || !matchMedia('(hover:hover) and (min-width:701px)').matches);
    if(selected||b.classList.contains('lock'))return;sel.value=b.dataset.n;sel.dispatchEvent(new Event('change'));});
  tw.addEventListener('mouseover',e=>{const b=e.target.closest('.ldt');if(b&&matchMedia('(hover:hover)').matches)ldPop(b,false);});
  tw.addEventListener('mouseleave',()=>ldPopHide(false));
  tw.addEventListener('focusout',e=>{if(!tw.contains(e.relatedTarget))ldPopHide(false);});
  tw.addEventListener('focusin',e=>{const b=e.target.closest('.ldt');if(b&&b.matches(':focus-visible'))ldPop(b,false);});
  tw.addEventListener('keydown',e=>{if(!['ArrowRight','ArrowLeft','ArrowDown','ArrowUp'].includes(e.key))return;const bs=[...tw.querySelectorAll('.ldt')].filter(b=>!b.hidden && !b.classList.contains('lock')),k=bs.indexOf(document.activeElement);if(k<0)return;e.preventDefault();
    const nb=bs[(k+(e.key==='ArrowRight'||e.key==='ArrowDown'?1:bs.length-1))%bs.length];nb.focus();nb.click();});
  d.querySelector('select').addEventListener('change',e=>{S.ldr[p]=e.target.value;
    if(e.target.value==='Barnaby Joyce'){const other=p==='Nationals'?'One Nation':p==='One Nation'?'Nationals':null;if(other&&S.ldr[other]==='Barnaby Joyce')S.ldr[other]=other==='One Nation'?'Pauline Hanson':'Matt Canavan';}
    ldrCands();sync();schedule();});return d;}
LP.forEach((p,i)=>createLeaderControl(p,i));
{const d=createLeaderControl('DemocraticLabor','Dlp',window.LABOR_SPLIT.leaderPool(DATA,FAC,true).filter(l=>!ldOut(l)));d.id='dlp-leader';d.dataset.laborSplitOnly='';d.hidden=true;$('l0').closest('.ldctl').after(d);}
ldTiles();
{const box=$('speccands');if(box){let lastP='';box.innerHTML=SPEC.map((x,k)=>{const h=x.p!==lastP?`<p class="sublbl">${x.p}</p>`:'';lastP=x.p;const pic=phOf(x.n);return h+`<label class="ctl spec"><input type="checkbox" id="spec${k}">${pic?`<img src="${pic}" alt="" loading="lazy" data-n="${ldEsc(x.n)}">`:''}<span><b>${x.n}</b> <small>${x.pty}, ${x.s}</small><em>${x.note}</em></span></label>`;}).join('');
  SPEC.forEach((x,k)=>$('spec'+k).addEventListener('change',e=>{specSet(x,e.target.checked);
    if(!e.target.checked){if(S.ldr[x.p]===x.n){const cur=DATA.leaders.find(l=>l.party===x.p&&l.sel);S.ldr[x.p]=cur?cur.name:BASE.ldr[x.p];const i=LP.indexOf(x.p);if(i>=0)$('l'+i).value=S.ldr[x.p];}}
    ldrCands();sync();schedule();}));}}
const DFD={muslim:['Seats with large Muslim communities move further towards Labor.','Muslim communities turn away from Labor, towards independents and the Greens.'],
  chinese:['Seats with large Chinese-Australian communities move further to Labor and the Greens.','Chinese-Australian voters drift back to the Liberals.'],
  sasia:['South Asian communities move further to Labor.','South Asian communities swing to the Coalition and independents.'],
  first:['Seats with large First Nations populations follow their 2025 pattern more strongly.','First Nations seats swing towards Labor and the Greens.'],
  tradie:['Tradie-heavy seats move further to One Nation and the Coalition.','Tradies drift back to Labor and the Greens.'],
  mining:['Mining seats move further to One Nation and the Coalition.','Mining seats swing back to Labor.'],
  bluec:['Blue-collar seats move further to One Nation.','Blue-collar workers return to Labor.'],
  pubserv:['Public-service seats move further to Labor.','Public servants turn on Labor.'],
  flats:['Apartment-heavy seats move further to the Greens and Labor.','Apartment dwellers drift to the Coalition and One Nation.'],
  edu:['Graduate seats move further to the Greens and Labor; low-degree seats to One Nation and the Coalition.','The education gap narrows.'],
  age:['Young seats move further to Labor and the Greens; older seats to the Coalition and independents.','The age gap narrows.'],
  rent:['Renter-heavy seats move further to Labor and the Greens; owner-occupier seats to the Coalition.','The renter–owner gap narrows.'],
  mort:['Mortgage-belt seats (high repayments, families with mortgages) swing against Labor, mostly to One Nation. Only seats above average are affected.','Mortgage-belt seats swing to Labor.'],
  multi:['Multicultural seats move further to Labor; less diverse seats to the Coalition and One Nation.','Multicultural seats swing away from Labor (as in some 2025 western Sydney and Melbourne seats).'],
  rural:['Rural and farm seats move further to the Coalition, One Nation and country independents; cities to Labor.','The city–country gap narrows.'],
  rich:['Higher-income seats move further to Labor, the Greens and teals; lower-income seats to One Nation and the Coalition.','Lower-income seats swing back to Labor; wealthier seats to the right.'],
  sec:['More religious seats (often multicultural suburbs) move further to Labor; secular seats to the Greens, Coalition and independents.','Religious seats swing away from Labor.'],
  hard:['Seats with high unemployment and rental stress move further to Labor; comfortable seats to the Coalition.','Struggling seats swing away from Labor, mainly to One Nation and the Coalition.'],
  fam:['Family-heavy suburbs (couples with children) move further to Labor; seats with fewer families to the Coalition, independents and One Nation.','Family suburbs swing away from Labor.']};
{const DFGRPS=[
   ['Economy & Housing',['mort','rent','rich','hard','flats','fam'],'<path d="M4 11l8-7 8 7v9H4z"/><path d="M9.5 20v-6h5v6"/>'],
   ['Community & Society',['edu','age','sec','multi','muslim','chinese','sasia','first'],'<circle cx="12" cy="12" r="8"/><path d="M4 12h16M12 4c2.3 2.4 3.5 5.1 3.5 8s-1.2 5.6-3.5 8c-2.3-2.4-3.5-5.1-3.5-8S9.7 6.4 12 4z"/>'],
   ['Workforce & Regions',['rural','tradie','mining','bluec','pubserv'],'<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M8 7V4.5h8V7M3 13h18"/>']];
 const dfHosts={};
 DFGRPS.forEach(([title,keys,ic])=>{const box=document.createElement('details');box.className='sub';box.innerHTML=`<summary><svg class="ic sbx-sub-ic" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${ic}</svg><span>${title} (${keys.length})</span></summary><div class="stack"></div>`;$('dfacs').appendChild(box);const st=box.querySelector('.stack');keys.forEach(k=>dfHosts[k]=st);});
 DATA.dfac.forEach((f,k)=>{const d=document.createElement('div');d.className='ctl';
   d.innerHTML=`<label for="df_${k}"><span>${f.n}</span> <output id="df_${k}o"></output></label><input id="df_${k}" type="range" min="-5" max="5" step="0.5"><p class="desc"><b>+</b> ${DFD[f.k][0]} <b>−</b> ${DFD[f.k][1]}</p><p class="desc dfx" id="df_${k}x"></p>`;
   (dfHosts[f.k]||$('dfacs')).appendChild(d);d.querySelector('input').addEventListener('input',e=>{S.dfac[k]=+e.target.value;sync();schedule();dfPreview();});});}
const S2=DATA.sen2, SK=S2.groups.map(g=>g.k);
const SCOL={JLN:'#c2185b',POC:'var(--ind)',AV:'#5c6bc0',SPP:'#2e7d32',INDO:'var(--ind)',UAP:'#f2c200'};
const scol=g=>S2.groups[g].h>=0?col(S2.groups[g].h):(SCOL[S2.groups[g].k]||'var(--empty)');
const SSL=['ALP','COA','GRN','ON','JLN','POC','HMP','AFP','FFP','AV'];
SSL.forEach(k=>{const g=SK.indexOf(k),d=document.createElement('div');d.className='ctl';const st=k==='POC'?' (ACT)':k==='JLN'?' (strongest in Tas)':'';
  d.innerHTML=`<label for="ss_${k}"><span class="sbx-pnm"><i class="sbx-psw" style="background:${scol(g)}" aria-hidden="true"></i><span>${S2.groups[g].n}${st}</span></span> <output id="ss_${k}o"></output></label><input id="ss_${k}" type="range" min="-10" max="10" step="0.5">`;
  $('sensliders').appendChild(d);d.querySelector('input').addEventListener('input',e=>{const v=+e.target.value;if(v)S.senD[g]=v;else delete S.senD[g];sync();schedule();});});
$('dd').addEventListener('change',e=>{S.dd=+e.target.value;sync();schedule();});
$('dpre').innerHTML=Object.keys(DP).map(k=>`<option>${k}</option>`).join('');
[0,1].forEach(i=>{const d=document.createElement('div');d.className='ctl';
  d.innerHTML=`<label for="df${i}">Rule ${i+1}: where this is higher… <output id="da${i}o"></output></label><div class="demo"><select id="df${i}">${CF.map((f,j)=>`<option value="${j}">${f}</option>`).join('')}</select><select id="dp${i}">${P.slice(0,5).map((p,j)=>`<option value="${j}">${p.n}</option>`).join('')}</select></div><input id="da${i}" type="range" min="-3" max="3" step="0.25" aria-label="Points per standard deviation">`;
  $('demos').appendChild(d);
  const up=()=>{S.demo[i]={f:+$('df'+i).value,party:+$('dp'+i).value,amt:+$('da'+i).value};S.dpre='Custom';sync();schedule();dfPreview();};
  ['df','dp'].forEach(k=>$(k+i).addEventListener('change',up)); $('da'+i).addEventListener('input',up);});
$('dpre').addEventListener('change',e=>{S.dpre=e.target.value;const r=DP[S.dpre];if(r){S.demo=[0,1].map(i=>r[i]?{...r[i]}:{f:S.demo[i].f,party:S.demo[i].party,amt:0});}sync();schedule();dfPreview();});
$('mrp').addEventListener('input',e=>{S.mrpW=+e.target.value;sync();schedule();});
$('split').addEventListener('change',e=>{S.split=+e.target.value;sync();schedule();});
$('err').addEventListener('input',e=>{S.err=+e.target.value;sync();schedule();});
[['lsd','localSd'],['lateK','lateK'],['senK','senK'],['afpK','afpK']].forEach(([id,k])=>$(id).addEventListener('input',e=>{S[k]=+e.target.value;sync();schedule();}));
[['peOn','on'],['peGrn','grn'],['peInd','ind']].forEach(([id,k])=>$(id).addEventListener('input',e=>{S.pErr={...S.pErr,[k]:+e.target.value};sync();schedule();}));
$('big').addEventListener('input',e=>{S.big=+e.target.value;sync();schedule();});
$('trials').addEventListener('input',e=>{S.trials=+e.target.value;sync();schedule();});
$('run').addEventListener('click',()=>{if(!PENDING)seed++;go();});
try{$('skiplive').checked=localStorage.getItem('skiplive')==='1';}catch(e){}
$('skiplive').addEventListener('change',e=>{try{localStorage.setItem('skiplive',e.target.checked?'1':'0');}catch(x){}if(e.target.checked&&REPLAY)replaySkip();});
$('reset').addEventListener('click',()=>{S=JSON.parse(JSON.stringify(BASE));seed=1;sync();go();});
// randomise: each ticked part of the sandbox gets a plausible random setting
$('randbtn').addEventListener('click',()=>{const on=k=>$('g-rand').querySelector(`[data-r="${k}"]`).checked,rn=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);},
    pick=a=>a[Math.floor(Math.random()*a.length)],r1=v=>Math.round(v*2)/2;
  const X=on('chaos')?1:0,M=X?2.6:1;S=JSON.parse(JSON.stringify(BASE));S.preset=X?'Randomised (chaos)':'Randomised';
  if(on('prim')||X){const sd=[3.5,3.5,2,4,2];for(let j=0;j<5;j++)S.d[j]=r1(rn()*sd[j]*M);if(X)MINOR.forEach(j=>{if(Math.random()<0.25)S.d[j]=r1(Math.random()*6);});const m=(S.d[0]+S.d[1]+S.d[2]+S.d[3]+S.d[4])/2;S.d[0]=r1(S.d[0]-m);S.d[1]=r1(S.d[1]-m);}
  if(on('ldr')||X)LP.forEach(p=>{if(p==='Australian Democrats')return;const L=DATA.leaders.filter(l=>l.party===p&&!l.vaultOnly&&!l.scenarioOnly);if(L.length>1&&Math.random()<(X?0.85:0.45))S.ldr[p]=pick(L).name;});
  if(on('ev')||X)EV.forEach(e=>{if(Math.random()<(X?0.75:0.35))S.ev[e.name]=pick(e.opts.slice(1));});
  if(on('demo')||X){S.dfac=S.dfac.map(()=>Math.random()<(X?0.6:0.3)?Math.max(-5,Math.min(5,r1(rn()*2*M))):0);}
  if(on('pref')||X){S.pf.onCoa=+Math.min(0.9,Math.max(0.4,S.pf.onCoa+rn()*0.08)).toFixed(2);S.pf.grnAlp=+Math.min(0.92,Math.max(0.6,S.pf.grnAlp+rn()*0.05)).toFixed(2);S.coaON=+Math.min(0.9,Math.max(0.4,S.coaON+rn()*0.08)).toFixed(2);}
  if(on('unc')||X){S.err=X?+(1.4+Math.random()*0.8).toFixed(1):+(0.7+Math.random()*0.9).toFixed(1);S.big=+(Math.random()*0.25).toFixed(2);}
  if(on('cont')||X)Object.keys(CONT).forEach(ab=>{if(ab==='AUD')return;if(Math.random()<(X?0.7:0.3))S.cont[ab]=Math.min(CONT[ab].opts.length-1,1+(Math.random()<0.3?1:0));});
  sync();go();});
$('q').addEventListener('input',table);
if($('seatfilt'))$('seatfilt').addEventListener('click',e=>{const b=e.target.closest('button[data-f]');if(!b)return;seatFilter=b.dataset.f;$('seatfilt').querySelectorAll('button[data-f]').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',on?'true':'false');});table();});
document.querySelectorAll('th[data-s]').forEach(th=>th.addEventListener('click',()=>{const k=th.dataset.s;sortDir=sortKey===k?-sortDir:1;sortKey=k;table();}));
function syncLaborSplitControls(){
  const on=isLaborSplit();
  document.querySelectorAll('[data-labor-split-only]').forEach(element=>{element.hidden=!on;});
  $('dlp-odds').parentElement.classList.toggle('labor-split-odds',on);
  document.querySelectorAll('select option').forEach(option=>{if(option.value===String(DLPI)&&option.textContent==='Democratic Labor'){option.hidden=!on;option.disabled=!on;}});
  if(!on&&ldAnchor?.closest('#dlp-leader'))ldPopHide(true);
}
function sync(){
  normalisePartyNames();
  $('coalName').value=S.coalName;
  $('laborName').value=S.laborName;
  $('laborName').disabled=isLaborSplit();
  $('laborName').closest('.ctl').querySelector('.desc').textContent=isLaborSplit()
    ?'The Labor split scenario sets the party names until reunification.'
    :'Use this name for Labor in the election infobox and PM list.';
  $('split').disabled=!!S.coalName;
  const coalitionEvent=$('e'+EV.findIndex(e=>e.name==='Coalition'));
  if(coalitionEvent)for(const opt of coalitionEvent.options){
    if(opt.value.startsWith('Coalition splits'))opt.disabled=!!S.coalName;
  }
  syncLaborSplitControls();
  if(isLaborSplit()){for(const [party,right,fallback] of [['Labor',false,'Anthony Albanese'],['DemocraticLabor',true,'Richard Marles']]){const pool=window.LABOR_SPLIT.leaderPool(DATA,FAC,right).filter(l=>!ldOut(l));if(!pool.some(l=>l.name===S.ldr[party]))S.ldr[party]=fallback;}}

  if($('s'+DLPI))$('s'+DLPI).closest('.ctl').hidden=!isLaborSplit();
  const laborLabel=document.querySelector('label[for="s0"] .sbx-lbl');if(laborLabel)laborLabel.textContent=isLaborSplit()?'Labor':'Labor';
  $('labor-split-preferences').hidden=!isLaborSplit();
  for(const [key] of SPLIT_PREF_CONTROLS){const value=S.pf[key]??window.LABOR_SPLIT.preferenceDefaults[key];$('pf_'+key).value=value;$('pf_'+key+'O').textContent=Math.round(value*100)+'%';}
  $('pfReset').textContent=isLaborSplit()?'Reset preference flows':'Reset preferences to 2025 flows';

  P.forEach((_,i)=>{if(!$('s'+i))return;$('s'+i).value=S.d[i];$('s'+i+'o').textContent=(S.d[i]>0?'+':'')+S.d[i].toFixed(i<5?1:1);});
  EV.forEach((e,i)=>{$('e'+i).value=S.ev[e.name];});
  $('coa').value=S.coaON;$('coaO').textContent=Math.round(S.coaON*100)+'%'+(Math.abs(S.coaON-BASE.coaON)>1e-9?' (default '+Math.round(BASE.coaON*100)+'%)':'');
  $('preset').value=S.preset in PRESETS?S.preset:'Current polls (baseline)';window.SCENARIO_PICKER?.update();
  if(S.pf.indAlp==null)S.pf.indAlp=BASE.pf.indAlp;const y25=(v,b,f)=>f(v)+(Math.abs(v-b)>1e-9?' (2025 '+f(b)+')':''),pc=v=>Math.round(v*100)+'%';
  $('pfOn').value=S.pf.onCoa;$('pfOnO').textContent=y25(S.pf.onCoa,BASE.pf.onCoa,pc);$('pfGrn').value=S.pf.grnAlp;$('pfGrnO').textContent=y25(S.pf.grnAlp,BASE.pf.grnAlp,pc);if($('pfInd')){$('pfInd').value=S.pf.indAlp;$('pfIndO').textContent=y25(S.pf.indAlp,BASE.pf.indAlp,pc);}
  const lg0=D.MC[0][1]/(D.MC[0][1]+D.MC[0][3]);$('pfLg').value=S.pf.lg;$('pfLgO').textContent=y25(lg0+S.pf.lg,lg0+BASE.pf.lg,pc);$('pfMin').value=S.pf.minorOn;$('pfMinO').textContent=y25(S.pf.minorOn,BASE.pf.minorOn,v=>'×'+v.toFixed(2));
  LP.forEach((p,i)=>{$('l'+i).value=S.ldr[p];});
  Object.keys(CONT).forEach(ab=>{if($('ct_'+ab))$('ct_'+ab).value=(S.cont||{})[ab]||0;});if($('cname'))$('cname').value=S.cname||0;csaLdrOpts();ldTiles();if($('regf'))$('regf').value=S.regf===0?0:1;if($('cind')){$('cind').value=S.cind||0;$('cind').options[1].textContent=`Join ${P[CSAI].n}: Ryan, Scamps, Chaney, Haines, Boele`;}
  DATA.dfac.forEach((f,k)=>{$('df_'+k).value=S.dfac[k];$('df_'+k+'o').textContent=(S.dfac[k]>0?'+':'')+S.dfac[k].toFixed(1);});
  $('dpre').value=S.dpre;[0,1].forEach(i=>{$('df'+i).value=S.demo[i].f;$('dp'+i).value=S.demo[i].party;$('da'+i).value=S.demo[i].amt;$('da'+i+'o').textContent=(S.demo[i].amt>0?'+':'')+S.demo[i].amt.toFixed(2)+' pts';});
  $('mrp').value=S.mrpW;$('mrpO').textContent=Math.round(S.mrpW*100)+'%';$('split').value=S.split;
  $('err').value=S.err;$('errO').textContent='×'+S.err.toFixed(1);[['lsd','localSd'],['lateK','lateK'],['senK','senK'],['afpK','afpK']].forEach(([id,k])=>{$(id).value=S[k];$(id+'O').textContent='×'+S[k].toFixed(1);});[['peOn','on'],['peGrn','grn'],['peInd','ind']].forEach(([id,k])=>{const v=(S.pErr||{})[k];$(id).value=v;$(id+'O').textContent='×'+v.toFixed(1);});$('big').value=S.big;$('bigO').textContent=Math.round(S.big*100)+'%';
  $('trials').value=S.trials;$('trialsO').textContent=nf(S.trials);
  const mark=(id,on)=>{const e=$(id);if(e)e.closest('.ctl').classList.toggle('changed',!!on);};
  const cnt={prim:0,minor:0,coal:0,ldr:0,ev:0,demo:0,pref:0,unc:0,mod:0,sen:0,cand:0};
  SPLIT_PREF_CONTROLS.forEach(([key])=>{const changed=isLaborSplit()&&(S.pf[key]??BASE.pf[key])!==BASE.pf[key];mark('pf_'+key,changed);cnt.pref+=!!changed;});

  SPEC.forEach((x,k)=>{const e=$('spec'+k);if(!e)return;const on=specOn(x),lk=!!(x.p&&S.ldr[x.p]===x.n);e.checked=on;e.closest('.spec').classList.toggle('changed',on);e.closest('.spec').title=lk?'On because '+x.n+' leads the party. Turning it off restores the current leader.':'';cnt.cand+=on;});
  SSL.forEach(k=>{const g=SK.indexOf(k),v=S.senD[g]||0;$('ss_'+k).closest('.ctl').hidden=k==='POC'&&!!S.pocockCSA;$('ss_'+k).value=v;$('ss_'+k+'o').textContent=(v>0?'+':'')+v.toFixed(1);mark('ss_'+k,v);cnt.sen+=!!v;});
  $('dd').value=S.dd;mark('dd',S.dd);cnt.sen+=!!S.dd;
  P.forEach((_,i)=>{if(!$('s'+i))return;const c=S.d[i]!==0;mark('s'+i,c);cnt.prim+=c;if(MINOR.includes(i)&&i!==DLPI)cnt.minor+=c;});
  Object.keys(CONT).forEach(ab=>{const c=!!((S.cont||{})[ab]);mark('ct_'+ab,c);cnt.coal+=c;});
  for(const id of ['coalName','laborName']){mark(id,!!S[id]);cnt.coal+=Number(!!S[id]);}
  {const cc=!!S.cname,ic=!!S.cind;mark('cname',cc);mark('cind',ic);cnt.coal+=cc+ic;}
  LP.forEach((p,i)=>{const c=S.ldr[p]!==BASE.ldr[p];mark('l'+i,c);cnt.ldr+=c;});if(isLaborSplit()){const changed=S.ldr.DemocraticLabor!=='Richard Marles';mark('lDlp',changed);cnt.ldr+=changed;}
  const evg={'Economy':'ev','Outside shock':'ev','Preference climate':'pref','Polling environment':'unc','Election timing':'mod'};
  EV.forEach((e,i)=>{const c=S.ev[e.name]!==e.opts[0];mark('e'+i,c);cnt[evg[e.name]||'ev']+=c;});
  DATA.dfac.forEach((f,k)=>{const c=S.dfac[k]!==0;mark('df_'+k,c);cnt.demo+=c;});
  const dc=S.demo.some(r=>r.amt);mark('dpre',dc);[0,1].forEach(i=>mark('da'+i,S.demo[i].amt));cnt.demo+=dc;
  [['pfOn',S.pf.onCoa!==BASE.pf.onCoa,'pref'],['pfGrn',S.pf.grnAlp!==BASE.pf.grnAlp,'pref'],['pfInd',S.pf.indAlp!==BASE.pf.indAlp,'pref'],['pfLg',S.pf.lg!==BASE.pf.lg,'pref'],['pfMin',S.pf.minorOn!==BASE.pf.minorOn,'pref'],['coa',S.coaON!==BASE.coaON,'pref'],['split',S.split!==BASE.split,'coal'],['err',S.err!==BASE.err,'unc'],['lsd',S.localSd!==BASE.localSd,'unc'],['afpK',S.afpK!==BASE.afpK,'prim'],['senK',S.senK!==BASE.senK,'sen'],['lateK',S.lateK!==BASE.lateK,'mod'],['big',S.big!==BASE.big,'unc'],['mrp',S.mrpW!==BASE.mrpW,'mod'],['trials',S.trials!==BASE.trials,'mod']].forEach(([id,c,g])=>{mark(id,c);cnt[g]+=c;});
  cnt.htv=Object.keys(htvFor()).length;htvRender();
  document.querySelectorAll('.chg').forEach(e=>{const n=cnt[e.dataset.g];e.textContent=n?n+' changed':'';});
  if(window.__syncMinorVis)window.__syncMinorVis();
  sandboxEdits.refresh();
  if(window.__syncSbx)window.__syncSbx();
}
let seed=1, timer=null, LS=null, RUNNO=0; const BYSALT=(Math.random()*4294967296)>>>0;   // byline rotation: different reporters each visit and each run
// sandbox changes wait for "Run again": nothing re-simulates until the reader asks
let PENDING=false;
// the pop-out run button: "Run" while changes are waiting, "Run again" once a run has finished, off while one is calculating
function sbxRunState(){const b=$('sbx-run');if(!b)return;const again=!PENDING&&!calculating&&!!R,lab=PENDING?'Run with changes':again?'Run again':'Run';
  b.disabled=!(PENDING||again);b.classList.toggle('again',again);b.setAttribute('aria-label',lab);b.title=lab;
  b.innerHTML=again?'<span aria-hidden="true">↻</span><span>Run</span>':'<span aria-hidden="true">▶</span><span>Run</span>';}
function schedule(){
  PENDING=!!sandboxEdits.refresh();
  sbxRunState();
  $('run').classList.toggle('pending',PENDING);
  $('run').textContent=PENDING?'Run with changes':'Run again';
  $('pendmsg').hidden=!PENDING;
}
function settings(){
  const d={g:S.d.slice(),oth:0}; const add5=(v,f)=>{v.forEach((x,i)=>{if(i<4)d.g[i]+=x*f;else d.oth+=x*f;});}; let coa=S.coaON, err=S.err, bigP=S.big, bigX=2, days=DATA.days, flow=1, split=S.split;
  EV.forEach(e=>{const o=e.eff[S.ev[e.name]]; if(!o) return; const wired=e.name==='Preference climate'&&HTV_WIRED(S.ev[e.name]);
    if(o.d) add5(o.d,1); if(o.coa&&!wired) coa+=o.coa; if(o.err) err*=o.err; if(o.bigP!=null) bigP=o.bigP; if(o.bigX) bigX=o.bigX; if(o.days!=null) days=o.days; if(o.flow&&!wired) flow*=o.flow;});
  if(S.ev['Coalition']&&S.ev['Coalition'].startsWith('Coalition splits')) split=1;
  let libD=0,natD=0; d.g[NATI]=0; if(split){libD=S.d[1];natD=S.d[NATI];d.g[1]-=libD;}
  if(!S.historicalYear)add5((S.pollBaseline || nationalPolls).average.map((share, i) => share - D.nat5[i] * 100), 1);
  const fade=Math.pow(0.5,Math.max(0,days)/180);
  const senBoost={};
  // leader traits: the new leader’s traits count, and the current leader’s are taken away (the polls already reflect them)
  const TR=window.TRAITS||{L:{},A:{},M:{}},TCOL={Nationals:2,"Katter’s Australian":11,'Community Strong':26,'Australian Democrats':23},TPTY={Labor:0,Coalition:1,Greens:2,'One Nation':3},TGRP={Labor:0,Coalition:1,Greens:2,'One Nation':3,"Katter’s Australian":GI('KAP'),'Community Strong':GI('CSA'),'Australian Democrats':GI('AUD')},trRules=[];
  const trApply=(p,name,sg)=>{(TR.A[name+'|'+p]||TR.A[name]||[]).forEach(id=>{const t=TR.L[id];if(!t)return;const nat=t[3],rules=t[4];
    if(nat){if(p==='Nationals')d.g[1]+=nat*0.35*sg;else if(TGRP[p]!=null&&TGRP[p]>=0)d.g[TGRP[p]]+=nat*sg;}
    rules.forEach(([m,v])=>{const r={amt:v*sg};if(m.startsWith('st:'))r.st=m.slice(3);else r.f=TR.M[m];if(TCOL[p]!=null)r.col=TCOL[p];else if(TPTY[p]!=null)r.party=TPTY[p];else return;trRules.push(r);});});};
  if(!S.historicalYear)LP.forEach(p=>{if(isLaborSplit()&&p==='Labor')return;const l=DATA.leaders.find(x=>x.name===S.ldr[p]&&x.party===p); if(!l||l.sel) return; const f=1;   // traits are lasting, so they do not fade with time to the election
    const cur=DATA.leaders.find(x=>x.party===p&&x.sel); trApply(p,l.name,f); if(cur) trApply(p,cur.name,-f); if(l.sen) Object.entries(l.sen).forEach(([st,v])=>{const k=S2.states.indexOf(st);if(k>=0)(senBoost[k]=senBoost[k]||[]).push([SK.indexOf(l.party==='Community Strong'?'CSA':l.party),v]);});});
  const laborSplit=isLaborSplit()?window.LABOR_SPLIT.options(D,FAC):null;
  if(laborSplit){laborSplit.preferences=Object.fromEntries(SPLIT_PREF_CONTROLS.map(([key])=>[key,S.pf[key]??BASE.pf[key]]));laborSplit.leftShift=S.d[0];laborSplit.rightShift=S.d[DLPI];d.g[0]-=S.d[0];d.g[DLPI]=0;}
  if(laborSplit){
    laborSplit.rules=[];
    for(const [name,baseline,column,key] of [[S.ldr.Labor,'Anthony Albanese',0,'leftShift'],[S.ldr.DemocraticLabor,'Richard Marles',window.LABOR_SPLIT.column,'rightShift']]){
      for(const [who,sign] of [[name,1],[baseline,-1]])(TR.A[who+'|Labor']||TR.A[who]||[]).forEach(id=>{const t=TR.L[id];if(!t)return;laborSplit[key]+=(t[3]||0)*sign;t[4].forEach(([measure,value])=>{const rule={col:column,amt:value*sign};if(measure.startsWith('st:'))rule.st=measure.slice(3);else rule.f=TR.M[measure];laborSplit.rules.push(rule);});});
    }
  }
  return {minorChaos:S.preset==='Minor party chaos'&&!S.campaign,laborSplit,historicalYear:S.historicalYear||0,pocockCSA:!!S.pocockCSA, pErr:S.pErr, d, coaON:Math.min(0.95,Math.max(0.05,coa)), errScale:err, localSd:S.localSd, afpK:S.afpK, senGamma:S.senK, flowScale:flow, bigP, bigX, days, trials:S.trials, seed, onBias:0, mrpW:S.mrpW, regFlows:S.regf!==0, split:!!split, demo:S.demo.filter(r=>r.amt).concat(trRules), pf:{...S.pf,natRealignment:split?S.pf.natRealignment:0,htv:htvFor()}, seatAdj:TBW(), senD:S.senD, dd:!!S.dd, called:S.called, libD, natD, senBoost, seeds:seedsFor(S), lcOv:lcOvFor(S), dfac:DATA.dfac.map((f,k)=>({i:k,v:S.dfac[k],load:f.load,one:f.one})).filter(f=>f.v)};
}
let forecastId = 0, forecastWorker = null;
let sandboxVisible = !document.documentElement.classList.contains('fr-on') && !/^#(?:campaign$|play=)/.test(location.hash);
let deferredResult = false, calculating = false, skipRequested = false;
function displayForecast() {
  deferredResult = false;
  const anchor=document.elementFromPoint(innerWidth/2,innerHeight/3)?.closest('.wrap section[id],.wrap details[id],#seatcard');
  const top=anchor?.getBoundingClientRect().top, scroll=window.scrollY;
  render();
  if(anchor?.isConnected && scroll>0) window.scrollBy({top:anchor.getBoundingClientRect().top-top,behavior:'instant'});

  if (mapBuilt && !window.NOLIVE && !skipRequested && !$('skiplive').checked) replayStart(true);
}
function openSandbox() {
  sandboxVisible = true;
  if (deferredResult && R) displayForecast();
}
function runForecast(id, options, complete) {
  function fallback() {
    if (id !== forecastId) return;
    forecastWorker?.terminate();
    forecastWorker = null;
    complete(ENGINE.simulate(D, options));
  }
  try {
    const worker = new Worker('assets/js/forecast-worker.js');
    forecastWorker = worker;
    worker.onerror = fallback;
    worker.onmessageerror = fallback;
    worker.onmessage = ({ data }) => {
      if (data.id !== forecastId) return;
      worker.terminate();
      forecastWorker = null;
      complete(data.result);
    };
    worker.postMessage({ id, model: D, settings: options });
  } catch { fallback(); }
}
function go(){normalisePartyNames();tbMember();PENDING=false;$('sbx-skip').disabled=true;$('run').classList.remove('pending');$('run').textContent='Run again';$('pendmsg').hidden=true;if(REPLAY){cancelAnimationFrame(REPLAY.raf);REPLAY=null;$("replay").hidden=true;$("replaybtn").innerHTML=ICON("play")+" Replay results night";}
  $('status').textContent='Simulating '+nf(S.trials)+' elections...';
  const id = ++forecastId;
  calculating=true; skipRequested=false; sbxRunState();
  $('sbx-skip').disabled=false;
  $('sbx-skip').setAttribute('aria-label','Skip the count');
  const scenarioState=structuredClone(S), options=structuredClone(settings());
  sandboxEdits.submit(scenarioState);
  forecastWorker?.terminate();
  forecastWorker = null;
  const onComplete = window.APP?._after;
  if (onComplete) APP._after = null;
  requestAnimationFrame(() => setTimeout(() => {
    if (id !== forecastId) return;
    const t = performance.now();
    applySplit(options.split); applyCind(scenarioState.cind); returningSeatCounts(); applyLaborSplit(!!options.laborSplit); applyName(scenarioState.cname || 0);
    SENATE.find(s=>s.n==='David Pocock').k=scenarioState.pocockCSA?'CSA':'POC';
    runForecast(id, options, result => {
      calculating=false;
      $('sbx-skip').disabled=true;
      queueMicrotask(sbxRunState);
      $('sbx-skip').title='Skip the count';
      const editable = S;
      S = scenarioState;
      try {
        LS = options;
        R = result;
        R.scenarioState = scenarioState;
        RUNNO++;
        const baseline = JSON.stringify(S) === JSON.stringify(BASE);
        const scenario = baseline ? 'Current polls baseline' : S.preset && S.preset !== BASE.preset ? 'Your scenario · ' + (window.SCENARIO_PICKER?.title(S.preset) || S.preset) : 'Your scenario';
        R.forecastSource = scenario + ' · Baseline polls to ' + (S.pollBaseline || nationalPolls).cutoff;
        $('forecast-source').textContent = R.forecastSource;
        $('status').textContent=nf(S.trials)+' simulations in '+((performance.now()-t)/1000).toFixed(1)+' s'+(baseline?' · baseline':' · sandbox changes active');
        if (sandboxVisible || onComplete) displayForecast();
        else deferredResult = true;
      } finally { S = editable; }
      if (onComplete) onComplete();
    });
  }, 20));
}
const pct = v => v>=0.995?'>99%':v<0.005?'<1%':Math.round(v*100)+'%';
// figure numbers follow the order figures appear on the page
function renumberFigs(){[...document.querySelectorAll('span.fig')].filter(e=>/^Fig\./.test(e.textContent)&&!e.closest('#cmp')).forEach((e,k)=>{e.textContent='Fig. '+(k+1);});}
function render(){
  $('dlp-odds').hidden=!isLaborSplit();$('dlp-odds').parentElement.classList.toggle('labor-split-odds',!!isLaborSplit());
  const laborOdds=document.querySelector('.odd.alp [data-info]');if(laborOdds)laborOdds.textContent=isLaborSplit()?'Labor majority':'Labor majority';
  if(isLaborSplit())tickTo($('pD'),pct(R.pD||0));
  tickTo($('pA'),pct(R.pA));tickTo($('pC'),pct(R.pC));tickTo($('pH'),pct(R.pH));
  const cb=coaBreak(), cbTxt=g=>{const parts=Object.entries(cb[g]||{}).filter(([,v])=>v).sort((a,b)=>b[1]-a[1]);if(parts.length<2)return '';const N={LIB:'Liberal',NAT:'National',LNP:'LNP (Qld)',CLP:'CLP (NT)'},tot=parts.reduce((a,[,v])=>a+v,0);return `<span class="infotip lgtip" tabindex="0" role="button" aria-label="${P[g].n} seats by party"><span class="ii" aria-hidden="true">i</span><span class="tipbox" role="tooltip"><b>${P[g].n}: ${tot} seats</b>${parts.map(([k,v])=>`<span class="tiprow"><span>${N[k]}</span><span>${v}</span></span>`).join('')}</span></span>`;};
  $('legend').innerHTML=ORD.filter(j=>j<5||R.likeCount[j]>0).map(j=>`<span data-g="${j}" tabindex="0" role="button" aria-pressed="${HLG===j}" class="${HLG===j?'on':''}"><i class="sw" style="background:${col(j)}"></i><span class="lgn">${P[j].n}${j===1||j===NATI?cbTxt(j):''}</span><b class="num">${R.likeCount[j]}</b></span>`).join('');
  if(REPLAY){drawMap();liveRender();}else{chamber(); drawMap(); article();} dataTab();setTimeout(renumberFigs,0);
  // distributions
  $('dists').innerHTML=laborAdjacent([0,1,3,4,...MINOR].filter(j=>j<5||R.dist[j].p95>0)).map(j=>{const d=R.dist[j], h=new Array(151).fill(0); d.hist.forEach(v=>h[v]++);
    const mx=Math.max(...h), lo=Math.max(0,Math.min(...d.hist)-3), hi=Math.min(150,Math.max(...d.hist)+3), span=Math.max(10,hi-lo), w=420, ht=140;
    let bars=''; for(let v=lo;v<=hi;v++){const bh=h[v]/mx*(ht-18); bars+=`<rect x="${((v-lo)/span*(w-10)+5).toFixed(1)}" y="${(ht-14-bh).toFixed(1)}" width="${Math.max(1,(w-10)/span-0.6).toFixed(1)}" height="${bh.toFixed(1)}" fill="${col(j)}" opacity="${v>=76?1:0.75}"/>`;}
    const mk=(76>=lo&&76<=hi)?`<line x1="${((76-lo)/span*(w-10)+5).toFixed(1)}" x2="${((76-lo)/span*(w-10)+5).toFixed(1)}" y1="2" y2="${ht-14}" stroke="currentColor" stroke-dasharray="3 3"/><text x="${((76-lo)/span*(w-10)+8).toFixed(1)}" y="12" font-size="12" fill="currentColor">76 for majority</text>`:'';
    return `<div class="dist" style="--dc:${col(j)}"><div class="cap dtop"><span class="dpn">${P[j].n}</span><span>middle <b class="num">${d.med}</b></span></div><svg viewBox="0 0 ${w} ${ht}" role="img" aria-label="${P[j].n} seats: 90% between ${d.p5} and ${d.p95}">${bars}${mk}<text x="5" y="${ht-1}" font-size="12" fill="currentColor">${lo} ${lo===1?'seat':'seats'}</text><text x="${w-5}" y="${ht-1}" font-size="12" text-anchor="end" fill="currentColor">${hi}</text></svg><div class="cap num"><span>90% range: ${d.p5}–${d.p95}</span><span>${pct(d.hist.filter(v=>v>=76).length/d.hist.length)} reach a majority</span></div></div>`;}).join('');
  const G=R.gov, gl=[[isLaborSplit()?'Labor majority':'Labor majority',G.la,0],[isLaborSplit()?'Labor with the Greens':'Labor with the Greens',G.lg,2],...(isLaborSplit()?[['Democratic Labor majority',G.dr,DLPI],['The two Labor parties',G.ld,0],['Coalition with Democratic Labor',G.cd,DLPI]]:[]),['Independents and others decide',G.xd,4],['Coalition with One Nation',G.co,3],['Coalition majority',G.ca,1]];
  $('gov').innerHTML=gl.map(r=>`<div class="bar" style="grid-template-columns:190px minmax(0,1fr) 46px"><span>${r[0]}</span><span class="tr"><i style="width:${r[1]*100}%;background:${col(r[2])}"></i></span><span class="num">${pct(r[1])}</span></div>`).join('');
  $('opp').textContent=isLaborSplit()?'One Nation wins more seats than the Coalition in '+pct(G.onOpp)+' of simulations; either Labor party may also finish ahead.':'One Nation wins more seats than the Coalition (and would lead the opposition) in '+pct(G.onOpp)+' of simulations.';
  senate();
  {const c=R.likeCount,top=P.map((_,j)=>[c[j],j]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]);const s=`Updated forecast. ${top.slice(0,4).map(([v,j])=>P[j].n+' '+v+' seats').join(', ')}. ${P[0].n} majority in ${pct(R.pA)} of simulations, hung parliament ${pct(R.pH)}, Coalition majority ${pct(R.pC)}.`;if($('srsum').textContent!==s){clearTimeout(window._srt);window._srt=setTimeout(()=>{$('srsum').textContent=s;},800);}}
  seat(); chMini(); table(); watch(); pathTo(); dfEffects(); dfPreview(); night(); formUI(); cabinet(); senCountTrace(); pendulum(); swingometer(); states(); figs();
  [['dsub-watch','watchcap'],['dsub-path','pathsum'],['dsub-gov','govcap'],['dsub-dist','distcap']].forEach(([d,c])=>{const e=$(c);if(e&&$(d)){const s=e.textContent.replace(/^Fig\. \d+\s*/,'').split(/(?<=\.)\s/)[0];if(s)$(d).textContent=s;}});
}
// Follow the central vote through each exclusion, then show the reported seat forecast.
// the infobox shows one possible polling day: a random Saturday in the last two months before the latest date the House can be elected (23 September 2028), picked once per page load
const EL_RANDOM_DATE=(()=>{const d=new Date(2028,8,23);d.setDate(d.getDate()-7*Math.floor(Math.random()*9));return d.toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});})();
// enrolment and turnout for the infobox: the 2025 AEC totals (summed from the seat data) rolled forward with random noise, drawn once per simulation run
const EL_ENROL=new WeakMap();
function elEnrol(R){if(!R||typeof R!=='object')return null;if(EL_ENROL.has(R))return EL_ENROL.get(R);
  const F=window.FACTS2025;if(!F)return null;const all=Object.values(F),e0=all.reduce((a,x)=>a+x.e,0),t0=all.reduce((a,x)=>a+x.t*x.e,0)/e0;
  const nrm=()=>{let u=0,v=0;while(!u)u=Math.random();v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);};
  const rc=2.1+0.5*nrm(),reg=Math.round(e0*(1+rc/100)),el=Math.min(99.4,Math.max(96.5,98.3+0.35*nrm())),to=Math.min(94,Math.max(86,t0+0.5*nrm()));
  const o={reg,rc,el,to,tc:to-t0};EL_ENROL.set(R,o);return o;}
function elDate(){
  if(S.historicalYear===2019)return new Date(2019,4,18);
  if(S.historicalYear===2022)return new Date(2022,4,21);
  if(S.historicalYear===2025)return new Date(2025,4,3);
  const d=new Date(2028,4,20);
  d.setDate(d.getDate()+((typeof LS!=='undefined'&&LS&&LS.days!=null?LS.days:DATA.days)-DATA.days));
  return d;
}
const elYear=()=>elDate().getFullYear();
// The real 2025 count for a seat (AEC distribution of preferences), with flags for how fragile it was
const DOPKEY=n=>n==="O'Donoghue"?'Grey':n;
const DOPCOL=ab=>({ALP:'#d6322f',LP:'#1f5fa8',LNP:'#1f5fa8',NP:'#1f5fa8',CLP:'#1f5fa8',GRN:'#2c9a3f',GVIC:'#2c9a3f',ON:'#e8742a',KAP:'#b5321c',XEN:'#6b4fa1'})[ab]||'#8a8576';
const DOPPTY=ab=>({ALP:'Labor',LP:'Liberal',LNP:'Liberal National',NP:'Nationals',CLP:'Country Liberal',GRN:'Greens',GVIC:'Greens',ON:'One Nation',IND:'Independent',KAP:'Katter’s Australian',XEN:'Centre Alliance'})[ab]||ab;
const leanGrp=j=>COUNTNIGHT.groupOf(j===DLPI?'ALP':P[j].ab);
// seats where the first-preference leader on ordinary votes was not the leader once every vote was counted (postal, absent and provisional votes arrive later and lean differently)
const vtLate=s=>{const L=window.VT2025&&COUNTNIGHT.leaders(VT2025,DOPKEY(s.n));return L&&L.ord!==L.all?L:null;};
const dopFlags=s=>{const q=window.DOP2025&&DOP2025[DOPKEY(s.n)];if(!q)return [];const L=vtLate(s);return L?q.fl.concat([['late',L.ord[0],L.all[0]]]):q.fl;};
const dopFragile=s=>dopFlags(s).some(f=>f[0]==='close'||f[0]==='spot'||f[0]==='late');
// a per-seat Wikipedia-style infobox (Template:Infobox election, as on "2026 Farrer by-election"): four candidates, two to a row
const SEATBOX_FLAG={'New South Wales':'nsw','Victoria':'vic','Queensland':'qld','South Australia':'sa','Western Australia':'wa','Tasmania':'tas','Australian Capital Territory':'act','Northern Territory':'nt'};
const SEATBOX_ST={nsw:'NSW',vic:'Vic',qld:'Qld',sa:'SA',wa:'WA',tas:'Tas',act:'ACT',nt:'NT'};
// invented but stable names for candidates not yet chosen: the same seat and party get the same name for a whole run
const SEATBOX_STUB={ALP:'alp',LIB:'lib',LNP:'lnp',NAT:'nat',GRN:'grn',ON:'onp',IND:'ind',CSA:'csa',KAP:'kap',XEN:'xen',DLP:'dlp'};
Object.keys(SEATBOX_STUB).forEach(k=>SEATBOX_STUB[k]=`assets/img/party-icons/${SEATBOX_STUB[k]}.png`);
function seatGenName(seat,j,fresh){
  const FN=['Harriet','Sam','Priya','Tom','Mei','Jack','Olivia','Lachlan','Ruby','Daniel','Grace','Aaron','Isla','Nikhil','Chloe','Hamish','Aisha','Ben','Sienna','Matilda','Josh','Anika','Liam','Zara','Declan','Hannah','Callum','Leila','Oscar','Bridget','Tariq','Ella','Fergus','Yasmin','Ned','Georgia','Kai','Imogen','Dominic','Mia','Rhys','Talia','Hugo','Sophie','Arjun','Lucy','Finn','Nadia'];
  const LN=['Lowe','Okafor','Natarajan','Whitaker','Chau','Fennessy','Brandt','Murray','Castellano','Ngata','Pemberton','Kowalski','McTavish','Rao','Nguyen','Papadopoulos','Gallagher','Singh','Bellamy','Tran','Hollis','Mahmoud','Doyle','Fitzgerald','Kaur','Sorensen','Barlow','Haddad','Quinlan','Mendoza','Ashby','Petrovic','Chen','Donnelly','Ward','Ibrahim','Larkin','Moretti','Hughes','Tanaka','O\'Brien','Vella','Kerr','Abboud','Sutherland','Lim','Costa','Reid'];
  let h=2166136261;for(const ch of `${seat}|${j}|${fresh?Math.random():(typeof RUNNO==='number'?RUNNO:0)}`){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)>>>0;}
  return FN[h%FN.length]+' '+LN[(h>>>8)%LN.length];}
// the winner is linked to their own Wikipedia page when they are a real person, or to Wikipedia's home page when the name is invented
const seatWinLink=c=>c.real?`<a class="lk" href="https://en.wikipedia.org/wiki/${encodeURIComponent(c.name.replace(/ /g,'_'))}" target="_blank" rel="noopener">${c.name}</a>`:`<a class="lk" href="https://en.wikipedia.org/" target="_blank" rel="noopener">${c.name}</a>`;
function seatBox(o){
  // o: {title, prev, date, seat, st (flag key), reg, regTri, to, toTri, cands:[{name,party,col,img,ab,vote,pct,sw,tcp,tcpPct}]}
  const tri=u=>`<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="${u?'Increase':'Decrease'}"><path d="${u?'M5.5 1 10.6 10H.4z':'M5.5 10 10.6 1H.4z'}" fill="${u?'#58c848':'#e8301f'}"/></svg>`;
  const nf=n=>Math.round(n).toLocaleString('en-AU'),sw=v=>v==null?'<i>N/A</i>':`${tri(v>=0)} ${Math.abs(v).toFixed(1)} ${wl('pp','Percentage point')}`;
  const hasT=o.cands.some(c=>c.tcp!=null),ord=['First','Second','Third','Fourth'];
  const grp=(g,gi)=>{const cols=g.concat(new Array(2-g.length).fill(null));
    const R_=(lab,f)=>`<tr><th>${lab}</th>${cols.map(c=>c?`<td>${f(c)}</td>`:'<td></td>').join('')}</tr>`;
    return (gi?'<tr><td colspan="3"><hr></td></tr>':'')
    +`<tr><td style="width:27%"></td>${cols.map(()=>`<td style="width:36.5%"></td>`).join('')}</tr>`
    +`<tr><td></td>${cols.map(c=>c?`<td class="wpic" style="border-bottom:6px solid ${c.col}"><div class="portrait${c.img||c.stub?'':' ind'}">${c.img?`<img src="${c.img}"${/logo|placeholder/.test(c.img)?' data-logo':''} alt="${c.name||''}">`:c.stub?`<img src="${c.stub}" data-logo alt="${c.party}">`:`<span class="indtxt" style="color:${c.col}">${c.ab||''}</span>`}</div></td>`:'<td></td>').join('')}</tr>`
    +R_('Candidate',c=>c.name?(c.top?`<b>${seatWinLink(c)}</b>`:c.name):'<i>TBA</i>')+R_('Party',c=>wl(c.party,c.party))
    +R_(`${wl('Primary','Primary vote')}&nbsp;vote`,c=>c.vote==null?'–':c.top?`<b>${nf(c.vote)}</b>`:nf(c.vote))+R_('Percentage',c=>c.top?`<b>${c.pct.toFixed(1)}%</b>`:`${c.pct.toFixed(1)}%`)
    +R_('Swing',c=>sw(c.sw))
    +(g.some(c=>c.tcp!=null)?R_(wl('TCP','Two-candidate-preferred'),c=>c.tcp==null?'':nf(c.tcp))+R_(`${wl('TCP','Two-candidate-preferred')}&nbsp;%`,c=>c.tcp==null?'':c.top?`<b>${c.tcpPct.toFixed(1)}%</b>`:`${c.tcpPct.toFixed(1)}%`)+R_(`${wl('TCP','Two-candidate-preferred')} swing`,c=>c.tcp==null?'':sw(c.tcpSw)):'');};
  const gs=[];for(let k=0;k<o.cands.length;k+=2)gs.push(o.cands.slice(k,k+2));
  const flag=o.st?`&nbsp;<img class="wflag" src="assets/img/flags/${o.st}.png" alt="" width="23" height="12">`:'';
  return `<div class="seatbox"><table class="wpib"><caption>${o.title}</caption><tbody>
   <tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${wl(o.prev,o.prev)}</div><div><b>${o.date}</b></div><div><span class="wlk"><i>Next</i></span>&nbsp;→</div></div></td></tr>
   <tr><th colspan="2" class="whdr"><hr>${wl('Division of '+o.seat,'Division of '+o.seat)} <span class="wnw">(${wl(SEATBOX_ST[o.st]||'',SEATBOX_ST[o.st]||'')}${flag})</span> in the ${wl('House of Representatives')}</th></tr>
   ${o.reg?`<tr><th class="wlab">Registered</th><td class="wdat">${nf(o.reg)}${o.regTri==null?'':` ${tri(o.regTri>=0)} ${Math.abs(o.regPct).toFixed(2)}%`}</td></tr>`:''}
   ${o.to!=null?`<tr><th class="wlab">Turnout</th><td class="wdat">${o.to.toFixed(2)}%${o.toTri==null?'':` (${tri(o.toTri>=0)}${Math.abs(o.toTri).toFixed(2)})`}</td></tr>`:''}
   <tr><td colspan="2" class="wfull"><table class="wpp"><tbody>${gs.map(grp).join('')}</tbody></table></td></tr>
   ${o.before&&o.after?`<tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>Member before election</b><br><p>${o.before[0]==='—'?'—':`<a class="lk" href="https://en.wikipedia.org/wiki/${encodeURIComponent(o.before[0].replace(/ /g,'_'))}" target="_blank" rel="noopener">${o.before[0]}</a>`}<br>${wl(o.before[1],o.before[1])}</p></td><td class="wpmr"><b>Member after election</b><br><p>${o.afterHTML||o.after[0]}<br>${wl(o.after[1],o.after[1])}</p></td></tr></tbody></table></td></tr>`:''}</tbody></table></div>`;}
// the box for a by-election: the seat's central-estimate result, the two finalists first (with the two-candidate count), then the next two
function seatBoxHTML(i,o){
  o=o||{};const s=D.seats[i],base=R.base[i],q=window.FACTS2025&&FACTS2025[DOPKEY(s.n)],E=elEnrol(R);
  const cg=cgFor(s),gv=new Array(NG).fill(0);base.forEach((v,j)=>gv[cg[j]]+=v);
  const g25=grpV(referencePrimaries(s),s),sm=seatMargin(i),held=gOf(s),mem=HELDBY[s.n]||s.mem||'',cq=(S.cand||{})[s.n];
  const dT=o.turnoutDrop||0,reg=q?Math.round(q.e*(1+(E?E.rc:2.1)/100)):null,to=q?q.t+(E?E.tc:0)-dT:null,formal=reg&&to?reg*to/100*(1-(q.i||0)/100):null;
  const rows=gv.map((v,j)=>[v,j]).filter(r=>r[0]>0.05).sort((a,b)=>b[0]-a[0]),fin=[sm.w,sm.r];
  const f2=fin.map(j=>rows.find(r=>r[1]===j)).filter(Boolean),rest=rows.filter(r=>!fin.includes(r[1]));
  const top=f2.concat(rest).slice(0,4);
  // 2025 two-candidate-preferred shares in this seat, by party group: the swing is measured from these where a finalist was in the 2025 final two
  const dq=window.DOP2025&&DOP2025[DOPKEY(s.n)],tg=code=>code==='ALP'?0:['LP','LNP','NP','CLP'].includes(code)?1:['GRN','GVIC'].includes(code)?2:P.findIndex(x=>x.ab===code),old={};
  if(dq&&dq.t){const tot=dq.t[0]+dq.t[1];old[tg(dq.c[dq.w][1])]=dq.t[0]/tot*100;old[tg(dq.c[dq.r][1])]=dq.t[1]/tot*100;}
  const tswing=(j,share)=>{const o1=old[j],oth=fin.find(x=>x!==j),o2=old[oth];if(o1!=null)return share-o1;if(o2!=null)return share-(100-o2);return share;};
  const cands=top.map(([v,j],k)=>{const nm=o.leaderGroup===j&&o.leader?o.leader:cq&&cq.n&&cq.g===j?cq.n:seatGenName(s.n,j,k>0),isT=fin.includes(j);
    const share=isT?(j===sm.w?50+sm.m:50-sm.m):null,mn=mapName(s,j,base);
    const ab0=j===4?'IND':j===1?(/Liberal National/.test(mn)?'LNP':/National/.test(mn)&&!/Liberal/.test(mn)?'NAT':'LIB'):P[j].ab,real=nm&&(o.leaderGroup===j&&o.leader===nm||cq&&cq.n===nm);
    return {name:nm,party:mn,col:j===4?'#888888':mapCol(s,j,base),real,img:real?phOf(nm):null,stub:SEATBOX_STUB[ab0]||null,ab:j===4?'IND':j===1?(/Liberal National/.test(mn)?'LNP':/National/.test(mn)&&!/Liberal/.test(mn)?'NAT':'LIB'):P[j].ab,top:k===0,vote:formal?formal*v/100:null,pct:v,sw:v-(g25[j]||0),
      tcp:isT&&formal?formal*share/100:null,tcpPct:share,tcpSw:isT?tswing(j,share):null};});
  const st=SEATBOX_FLAG[stN(s.st)]||(SEATBOX_ST[String(s.st).toLowerCase()]?String(s.st).toLowerCase():null);
  const win=cands.find(c=>c.top),prevN=o.inc||mem||'—';
  return seatBox({before:[prevN,mapName(s,held,base)],after:[win.name||'—',win.party],afterHTML:win.name?seatWinLink(win):null,title:o.title||`${elYear()} ${s.n} by-election`,prev:'2025',date:o.date||new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'}),seat:s.n,st,reg,regTri:null,to,toTri:E?E.tc-dT:null,cands});}
// one box per leader who entered the House at a by-election this run (leaders picked from outside parliament)
function byeBoxesHTML(){
  const out=[],seen=new Set();
  Object.entries(S.ldr||{}).forEach(([p,n])=>{const r=NEWL[n];if(!(r&&r.p===p&&r.t==='h'&&!originalLeadership(p,n))||seen.has(n))return;seen.add(n);
    const i=D.seats.findIndex(x=>x.n===r.s);if(i<0||!R.base[i])return;
    const lg=P.findIndex(x=>x.n===p);
    out.push(seatBoxHTML(i,{title:`2027 ${r.s} by-election`,inc:r.inc,leader:n,leaderGroup:lg<0?null:lg,turnoutDrop:5}));});
  return out.join('');}
// the real Farrer by-election (9 May 2026), from Wikipedia
const FARRER_BYE=()=>seatBox({title:'2026 Farrer by-election',prev:'2025',date:'9 May 2026',seat:'Farrer',st:'nsw',reg:124447,to:87.50,toTri:-6.55,cands:[
  {name:'David Farley',party:'One Nation',col:'#f47920',ab:'ON',top:true,vote:39978,pct:39.5,sw:32.9,tcp:58199,tcpPct:57.5,tcpSw:57.5,img:PHOTO['David Farley']||null},
  {name:'Michelle Milthorpe',party:'Independent',col:'#888888',ab:'IND',vote:28410,pct:28.1,sw:8.1,tcp:42941,tcpPct:42.5,tcpSw:42.5,img:null},
  {name:'Raissa Butkowski',party:'Liberal',col:'#1c4f9c',ab:'LIB',vote:12550,pct:12.4,sw:-31.0,img:null},
  {name:'Brad Robertson',party:'National',col:'#006644',ab:'NAT',vote:9896,pct:9.8,sw:9.8,img:null}]});
function sankeyHTML(tr,nm,cl,win,run,s){if(tr.length<2)return '';const cv=sankeyHTML.cv||(sankeyHTML.cv=document.createElement('canvas').getContext('2d')),fitFs=(name,rest,avail)=>{cv.font='700 12px "Source Serif 4", Georgia, serif';const w1=cv.measureText(name).width;cv.font='400 12px "Source Serif 4", Georgia, serif';const w=w1+cv.measureText(' '+rest).width;return w>avail?Math.max(7.5,12*avail/w).toFixed(1):'';};const L0=122,RM=146,VW=L0+240+RM,VH=350,top=8,usable=VH-top-8,BW=14,GAP=5,R0=VW-RM,ncol=tr.length,cx=k=>L0+(R0-L0-BW)*k/(ncol-1);
    const order=tr[0].t.map((v,j)=>[v,j]).sort((a,b)=>b[0]-a[0]).map(z=>z[1]),pres=k=>order.filter(j=>tr[k].t[j]>0.05);
    const pos=tr.map((x,k)=>{const ps=pres(k),tot=ps.reduce((a,j)=>a+x.t[j],0),sc=(usable-GAP*(ps.length-1))/tot;let y=top;const o={};ps.forEach(j=>{o[j]={y,h:x.t[j]*sc};y+=x.t[j]*sc+GAP;});o.sc=sc;return o;});
    const band=(x1,y1,h1,x2,y2,h2,c)=>{const m=(x1+x2)/2;return `<path d="M${x1},${y1}C${m},${y1} ${m},${y2} ${x2},${y2}L${x2},${y2+h2}C${m},${y2+h2} ${m},${y1+h1} ${x1},${y1+h1}Z" fill="${c}" fill-opacity=".42"/>`;};
    let svg='';
    for(let k=0;k<ncol-1;k++){const A=pos[k],B=pos[k+1],nx=tr[k+1],ex=nx.ex,used={};
      pres(k+1).forEach(j=>{if(!A[j])return;const h1=tr[k].t[j]*A.sc,h2=tr[k].t[j]*B.sc;svg+=band(cx(k)+BW,A[j].y,h1,cx(k+1),B[j].y,h2,cl(j));used[j]=h2;});
      if(ex>=0&&A[ex]){let sy=A[ex].y;order.forEach(j=>{const g=nx.gain[j]||0;if(g<=0.05||!B[j])return;const h1=g*A.sc,h2=g*B.sc,ty=B[j].y+(used[j]||0);svg+=band(cx(k)+BW,sy,h1,cx(k+1),ty,h2,cl(ex));used[j]=(used[j]||0)+h2;sy+=h1;});}}
    pos.forEach((o,k)=>pres(k).forEach(j=>{svg+=`<rect x="${cx(k)}" y="${o[j].y}" width="${BW}" height="${Math.max(1,o[j].h)}" fill="${cl(j)}"><title>${nm(j)} ${tr[k].t[j].toFixed(1)}</title></rect>`;}));
    // First preferences on the left, reported two-candidate result on the right.
    pres(0).forEach(j=>{const o=pos[0][j];if(o.h<9)return;svg+=`<text x="${L0-8}" y="${o.y+o.h/2+4}" text-anchor="end" class="sk-l"${(f=>f?` style="font-size:${f}px"`:'')(fitFs(nm(j),tr[0].t[j].toFixed(1),L0-12))}><tspan font-weight="700" fill="${cl(j)}">${nm(j)}</tspan> ${tr[0].t[j].toFixed(1)}</text>`;});
    const last=ncol-1;
    for(const j of [win,run]){
      const o=pos[last][j]; if(!o)continue;
      svg+=`<text x="${R0+8}" y="${o.y+o.h/2+4}" class="sk-l"${(f=>f?` style="font-size:${f}px"`:'')(fitFs(nm(j),tr[last].t[j].toFixed(1)+'%'+(j===win?' ✓':''),RM-12))}><tspan font-weight="700" fill="${cl(j)}">${nm(j)}</tspan> ${tr[last].t[j].toFixed(1)}%${j===win?' ✓':''}</text>`;
    }
    const labels=tr.map((_,k)=>k===0?'1st':k===last?'Result':k+1);
    const hd=labels.map((label,k)=>`<text x="${cx(k)+BW/2}" y="${VH+14}" text-anchor="middle" class="sk-h">${label}</text>`).join('');
    return `<div class="sankey"><svg viewBox="0 0 ${VW} ${VH+20}" role="img" aria-label="Preference flows in ${s.n}">${svg}${hd}</svg></div>`;}
function dopHTML(s){
  const q=window.DOP2025&&DOP2025[DOPKEY(s.n)];if(!q)return '';
  const T=q.f.reduce((a,b)=>a+b,0),N=q.c.length,nm=j=>q.c[j][0],cl=j=>DOPCOL(q.c[j][1]),fmt=v=>v.toLocaleString('en-AU');
  const chips=q.fl.map(f=>f[0]==='prefs'?`<li><b>Won on Preferences.</b> ${f[1]} trailed ${f[2]} on first preferences and came from behind.</li>`
    :f[0]==='late'?`<li><b>Changed with the Late Count.</b> ${f[1]} led on first preferences among ordinary votes, but ${f[2]} led once postal, absent and provisional votes were counted.</li>`
    :f[0]==='close'?`<li><b>Close Finish.</b> The final margin was ${fmt(Math.abs(q.t[0]-q.t[1]))} votes (${(f[1]*2).toFixed(2)} points). A small shift in preferences would flip it.</li>`
    :`<li><b>Close Race for the Final Two.</b> ${f[1]} beat ${f[2]} for second place by ${fmt(f[4])} votes, so a slightly different exclusion order could have changed who made the final.</li>`).join('');
  const tot=q.f.slice(),bar=(t,w)=>{const al=t.map((v,j)=>[v,j]).filter(x=>x[0]>0).sort((x,y)=>y[0]-x[0]);return `<div class="ccbar">${al.map(([v,j])=>`<i style="width:${(v/T*100).toFixed(2)}%;background:${cl(j)}" title="${nm(j)} ${(v/T*100).toFixed(1)}"></i>`).join('')}<em></em></div><div class="cclab">${al.slice(0,4).map(([v,j])=>`<span><i style="background:${cl(j)}"></i>${nm(j)} <b>${(v/T*100).toFixed(1)}</b></span>`).join('')}</div>`;};
  const rt=[{t:q.f.map(v=>v/T*100),ex:-1,gain:[],pile:0}];{const cur=q.f.slice();q.s.forEach(([ex,tr])=>{const pile=cur[ex];tr.forEach((v,j)=>{cur[j]+=v;});cur[ex]=0;rt.push({t:cur.map(v=>v/T*100),ex,gain:tr.map(v=>v/T*100),pile:pile/T*100});});}
  const rsank=sankeyHTML(rt,nm,cl,q.w,q.r,s);
  let steps=`<li><div class="cchd"><span class="ccn">1</span>First Preferences<small>${fmt(T)} formal votes</small></div>${bar(tot)}</li>`;
  q.s.forEach(([ex,tr],k)=>{const pile=tot[ex];tr.forEach((v,j)=>{tot[j]+=v;});tot[ex]=0;
    const g=tr.map((v,j)=>[v,j]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,3);
    steps+=`<li><div class="cchd"><span class="ccn">${k+2}</span><span><b style="color:${cl(ex)}">${nm(ex)}</b> excluded (${fmt(pile)} votes)</span><small>${g.map(([v,j])=>`${nm(j)} +${fmt(v)}`).join(' · ')}</small></div>${bar(tot)}</li>`;});
  return `<div class="bars ccount dopreal"><strong>How 2025 Actually Went</strong>${rsank}${chips?`<ul class="dopflags">${chips}</ul>`:''}<details class="ccsteps"><summary>The Real Count, Step by Step</summary><ol>${steps}</ol></details></div>`;
}
// where each other candidate's votes ended up between the final two in 2025, seat-wide and the spread across booths (AEC flow of preferences by polling place)
const PFWPTY={FFPA:'Family First',CYA:'Trumpet of Patriots',HMP:'Legalise Cannabis',LTP:'Libertarian',GRPF:'People First',AJP:'Animal Justice',AUC:'Australian Christians',ASP:'Shooters, Fishers and Farmers',VNS:'Victorian Socialists',CEC:'Citizens Party',SAL:'Socialist Alliance',SOPA:'Sustainable Australia',IAP:'Indigenous-Aboriginal',IMO:'Independent',GAP:'Great Australian',AUD:'Australian Democrats'};
function pfwHTML(s){
  const f=window.FLOWS2025&&FLOWS2025[DOPKEY(s.n)];if(!f||!f.p.length)return '';
  const q=window.DOP2025&&DOP2025[DOPKEY(s.n)],nm=(sur,ab)=>{const k=sur.toLowerCase().replace(/[^a-z]/g,''),c=q&&q.c.find(c=>c[0].toLowerCase().replace(/[^a-z]/g,'')===k);return c?c[0]:sur;};
  const ty=ab=>PFWPTY[ab]||DOPPTY(ab),[A,B]=f.f,ca=DOPCOL(A[1]),cb=DOPCOL(B[1]),pc=v=>(v/10).toFixed(0)+'%';
  const rows=f.p.map(([sur,ab,n,sh,lo,hi,nb])=>`<li><div class="pfw-who"><b style="color:${DOPCOL(ab)}">${nm(sur,ab)}</b><small>${ty(ab)} · ${n.toLocaleString('en-AU')}</small></div>
    <div class="pfw-bar" role="img" aria-label="${pc(sh)} to ${nm(A[0],A[1])}, ${pc(1000-sh)} to ${nm(B[0],B[1])}"><i style="width:${sh/10}%;background:${ca}"></i><i style="background:${cb}"></i>${lo!=null&&nb>=3?`<em style="left:${lo/10}%;width:${Math.max(0.6,(hi-lo)/10)}%"></em>`:''}</div>
    <div class="pfw-n"><span style="color:${ca}">${pc(sh)}</span><span style="color:${cb}">${pc(1000-sh)}</span></div></li>`).join('');
  let lean='';
  if(f.lf){const bits=[];const[g,o]=f.lf;
    if(g!=null&&Math.abs(g)>=15)bits.push(`Greens preferences favoured Labor ${(Math.abs(g)/10).toFixed(1)} points ${g>0?'more':'less'} than across the country`);
    if(o!=null&&Math.abs(o)>=15)bits.push(`One Nation preferences favoured the Coalition ${(Math.abs(o)/10).toFixed(1)} points ${o>0?'more':'less'}`);
    if(bits.length)lean=`<p class="status pfw-lean">${bits.join('; ')}. The forecast carries half of this local lean into 2028.</p>`;}
  return `<div class="bars pfw"><strong>Where Preferences Went in 2025</strong>
    <div class="pfw-key"><span><i style="background:${ca}"></i>${nm(A[0],A[1])} <small>${DOPPTY(A[1])}</small></span><span>${nm(B[0],B[1])} <small>${DOPPTY(B[1])}</small><i style="background:${cb}"></i></span></div>
    <ul class="pfw-list">${rows}</ul>
    <p class="status pfw-note">Each candidate’s votes followed to the final two. The faint band marks the range across booths with 20 or more of their preferences.</p>${lean}</div>`;}
function vtHTML(s){
  const q=window.DOP2025&&DOP2025[DOPKEY(s.n)],d=window.VT2025&&COUNTNIGHT.seatOf(VT2025,s.n);if(!q||!d)return '';
  const fmt=v=>v.toLocaleString('en-AU'),tot=c=>c.slice(2).reduce((x,y)=>x+y,0),find=j=>d.c.find(c=>tot(c)===q.f[j]&&c[0].toLowerCase()===q.c[j][0].toLowerCase())||d.c.find(c=>tot(c)===q.f[j]);
  const W=find(q.w),Rn=find(q.r);if(!W||!Rn)return '';
  const m=COUNTNIGHT.mix(VT2025,s.n),N=d.c.reduce((a,c)=>a+tot(c),0),pct=(c,i)=>{const t=d.c.reduce((a,x)=>a+x[2+i],0);return t?(c[2+i]/t*100).toFixed(1):'–';};
  const V2=window.VT2022&&COUNTNIGHT.seatOf(VT2022,s.n),m2=V2&&COUNTNIGHT.mix(VT2022,s.n),PG=COUNTNIGHT.partyGroup;
  // the same party (or, for an independent or minor candidate, the same surname) in the seat's 2022 count: its share of first preferences within a type of vote
  const prev=(cn,i)=>{if(!V2)return null;const g=PG(cn[1]),cs=['ALP','COA','GRN','ON'].includes(g)?V2.c.filter(c=>PG(c[1])===g):V2.c.filter(c=>c[0].toLowerCase()===cn[0].toLowerCase()),t=V2.c.reduce((x,c)=>x+c[2+i],0);return cs.length&&t?cs.reduce((x,c)=>x+c[2+i],0)/t*100:null;};
  // 2022: a small signed change beside the figure and a tick on the bar where 2022 sat; the exact 2022 figure is in the tooltip
  const was=(now,old)=>old==null||!isFinite(old)?'':`<span class="vtd" title="2022: ${old.toFixed(1)}%">${Math.abs(now-old)<0.05?'±0.0':(now>old?'+':'−')+Math.abs(now-old).toFixed(1)}</span><u class="vtk" style="--x:${Math.min(100,Math.max(0,old)).toFixed(1)}" title="2022: ${old.toFixed(1)}%"></u>`;
  const rows=[[0,'Ordinary Votes','counted first'],[3,'Pre-Poll, from Another Division',''],[4,'Postal',`${fmt(d.rec[3])} returned of ${fmt(d.iss[3])} issued`],[1,'Absent',''],[2,'Provisional','']];
  const gap=i=>{const t=d.c.reduce((a,x)=>a+x[2+i],0);return t?(W[2+i]-Rn[2+i])/t*100:0;},gall=(W.slice(2).reduce((a,b)=>a+b,0)-Rn.slice(2).reduce((a,b)=>a+b,0))/N*100;
  const lateShare=(1-m[0])*100,go=gap(0),dir=v=>`${v>=0?W[0]:Rn[0]} led ${v>=0?Rn[0]:W[0]} by ${Math.abs(v).toFixed(1)} points`;
  return `<div class="bars vtype"><strong>How Each Type of Vote Went in 2025</strong><p class="status vtlede">${q.c[q.w][0]} (${DOPPTY(q.c[q.w][1])}) won ${fmt(q.t[0])} to ${fmt(q.t[1])} against ${q.c[q.r][0]} (${DOPPTY(q.c[q.r][1])}), from the AEC’s published distribution of preferences.</p>
    <dl class="vtfacts"><div><dt>Counted After Election Night</dt><dd>${lateShare.toFixed(0)}%</dd><small>Postal, absent, provisional and pre-poll votes from another division${m2?` · ${((1-m2[0])*100).toFixed(0)}% in 2022`:''}</small></div><div><dt>Ordinary Votes</dt><dd>${dir(go)}</dd><small>First preferences</small></div><div><dt>Every Vote</dt><dd>${dir(gall)}</dd><small>First preferences, once all were counted</small></div></dl>
    <table class="vtt vtt2"><thead><tr><th>Votes</th><th class="r">Share</th><th class="r vtc" style="--pc:${DOPCOL(W[1])}">${W[0]}<small>${DOPPTY(W[1])}</small></th><th class="r vtc" style="--pc:${DOPCOL(Rn[1])}">${Rn[0]}<small>${DOPPTY(Rn[1])}</small></th></tr></thead><tbody>${rows.map(([i,l,n])=>{const cell=(cn,k)=>{const v=pct(cn,i);return `<td class="r vtv" style="--pc:${DOPCOL(cn[1])}"><b>${v}%${was(+v,prev(cn,i))}</b><i style="width:${Math.min(100,+v||0)}%"></i></td>`;};return `<tr><td>${l}${n?`<small>${n}</small>`:''}</td><td class="r vts"><b>${(m[i]*100).toFixed(1)}%${m2?was(m[i]*100,m2[i]*100):''}</b><i style="width:${(m[i]*100).toFixed(1)}%"></i></td>${cell(W)}${cell(Rn)}</tr>`;}).join('')}</tbody></table><p class="status vtnote" style="margin:6px 0 0">The two candidate columns show each one’s share of first preferences within that type of vote.${m2?` Small figures are the change since 2022, and the tick on each bar marks where the same party stood then${['NSW','VIC','WA'].includes(s.st)?', before this state’s boundaries were redrawn':''}.`:''}</p></div>`;}
function factsHTML(s){
  const F=window.FACTS2025,q=F&&F[DOPKEY(s.n)];if(!q)return '';
  const all=Object.values(F),W=all.reduce((a,x)=>a+x.e,0),av=k=>all.reduce((a,x)=>a+x[k]*x.e,0)/W,fmt=v=>v.toLocaleString('en-AU'),
    rk=(k,desc)=>{const v=all.map(x=>x[k]).sort((a,b)=>desc?b-a:a-b);return v.indexOf(q[k])+1;},ord=n=>n+(['th','st','nd','rd'][(n%100>10&&n%100<14)?0:(n%10<4?n%10:0)]),
    sg=v=>`${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}`,
    tn=[...all].sort((a,b)=>b.n-a.n).findIndex(x=>x.n===q.n)+1;
  const h=q.h?(q.h[3]?`${q.h[1]} ${q.h[0].charAt(0)+q.h[0].slice(1).toLowerCase()} (${DOPPTY(q.h[2])}), who held the seat before the election, stood again and kept it.`:`${q.h[1]} ${q.h[0].charAt(0)+q.h[0].slice(1).toLowerCase()} (${DOPPTY(q.h[2])}), who held the seat before the election, stood again and lost it.`):'The member who held the seat before the election did not stand again.';
  return `<div class="bars vtype"><strong>Turnout and Informal Votes in 2025</strong><p class="status" style="margin:4px 0 6px">${h}</p>
    <table class="vtt"><thead><tr><th>Measure</th><th class="r">This Seat</th><th class="r">All Seats</th><th class="r">Rank of 150</th></tr></thead><tbody>
    <tr><td>Enrolled voters</td><td class="r">${fmt(q.e)}</td><td class="r">${fmt(Math.round(W/all.length))}</td><td class="r">${ord(rk('e',true))}</td></tr>
    <tr><td>Turnout<small>${sg(q.ts)} points on 2022</small></td><td class="r">${q.t.toFixed(1)}%</td><td class="r">${av('t').toFixed(1)}%</td><td class="r">${ord(rk('t',true))}</td></tr>
    <tr><td>Informal votes<small>${sg(q.is)} points on 2022</small></td><td class="r">${q.i.toFixed(1)}%</td><td class="r">${av('i').toFixed(1)}%</td><td class="r">${ord(rk('i',true))}</td></tr>
    <tr><td>Candidates</td><td class="r">${q.n}</td><td class="r">${(all.reduce((a,x)=>a+x.n,0)/all.length).toFixed(1)}</td><td class="r">${ord(tn)}</td></tr></tbody></table>
    <p class="status" style="margin:6px 0 0">Rank 1st is the highest. ${q.d} seat. Averages are weighted by enrolment.</p></div>`;}
// every candidate who stood in a seat in 2025, grouped by party, with the winner and the member the seat had going into the election marked
const ROSTER_PTY={AJP:'Animal Justice',AUC:'Australian Christians',AUD:'Australian Democrats',ASP:"Shooters, Fishers and Farmers",CEC:'Citizens Party',CYA:'Trumpet of Patriots (now the Australian Federation Party)',FFPA:'Family First',GAP:'Great Australian Party',GRPF:'Gerard Rennick People First',HMP:'Legalise Cannabis',IAP:'Indigenous-Aboriginal Party',IMO:'HEART Party',LTP:'Libertarian',SAL:'Socialist Alliance',SOPA:'FUSION',VNS:'Victorian Socialists',JLN:'Jacqui Lambie Network',IND:'Independent'};
function rosterHTML(s){
  const F=window.FACTS2025,q=F&&F[DOPKEY(s.n)];if(!q||!q.r)return '';
  const g={},order=[];q.r.forEach(c=>{const k=({GVIC:'GRN'})[c[2]]||c[2];if(!g[k]){g[k]=[];order.push(k);}g[k].push(c);});
  const nm=k=>ROSTER_PTY[k]||DOPPTY(k),mark=c=>c[3]?' <b class="rst-w">Elected</b>':'',sit=c=>c[4]?' <small>(sitting member)</small>':'';
  const rows=order.map(k=>`<tr><td>${nm(k)}</td><td>${g[k].map(c=>`${c[1]} ${c[0]}${mark(c)}${sit(c)}`).join('<br>')}</td></tr>`).join('');
  const has=a=>order.includes(a),notes=[];
  notes.push(has('CYA')?'The Trumpet of Patriots stood here in 2025. It is now the Australian Federation Party, and the forecast assumes it does worse without Clive Palmer funding it.':'');
  return `<div class="bars vtype"><strong>Who Stood in 2025</strong><p class="status" style="margin:4px 0 6px">${q.r.length} candidates stood in ${s.n}. Labor, the Coalition parties and the Greens are listed first, then One Nation, the other parties and independents.</p>
    <table class="vtt"><thead><tr><th>Party</th><th>Candidates</th></tr></thead><tbody>${rows}</tbody></table>${notes.join('')?`<p class="status" style="margin:6px 0 0">${notes.join(' ')}</p>`:''}</div>`;}
function boothLoad(){if(window.BOOTHS2025)return Promise.resolve();if(boothLoad.p)return boothLoad.p;
  return boothLoad.p=new Promise(ok=>{const e=document.createElement('script');e.src='assets/js/booths-2025.js';e.onload=ok;e.onerror=()=>{boothLoad.p=null;ok();};document.head.appendChild(e);});}
let BOOTH_YR='2028';
const boothNorm=g=>g===NATI?1:g, BOOTH_ON='#f2b100',boothBc=ab=>ab==='IND'?'#0f8f9e':ab==='ON'?BOOTH_ON:DOPCOL(ab);
const boothSg=v=>v==null?'':`<span class="${v>=0?'swu':'swd'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}</span>`;
function boothCan28(s){const i=D.seats.indexOf(s),q=window.BOOTHS2025&&BOOTHS2025[DOPKEY(s.n)];return !!(q&&R&&R.margin&&i>=0&&R.margin[i]&&R.likely[i]===R.margin[i].w&&R.base&&R.base[i]&&window.BOOTHPROJ);}
// one view of a seat’s polling places: A and B are the two finalists, sh the share of A at each place (percent), tip builds the popup
function boothView(s,yr){
  const q=window.BOOTHS2025&&BOOTHS2025[DOPKEY(s.n)];if(!q)return null;const b=q.b,fmt=v=>v.toLocaleString('en-AU');
  if(yr==='2028'&&boothCan28(s)){
    const i=D.seats.indexOf(s),M=seatMargin(i),bs=R.base[i],w=boothNorm(M.w),r=boothNorm(M.r),NG=P.length;
    const grpOf=ab=>{const m={ALP:0,LP:1,LNP:1,NP:1,CLP:1,GRN:2,GVIC:2,ON:3,IND:4}[ab];if(m!=null)return m;const k=P.findIndex(g=>g.ab===ab);return boothNorm(k>=0?k:P.findIndex(g=>g.ab==='OTH'));};
    const g28=new Array(NG).fill(0);bs.forEach((v,j)=>{g28[boothNorm(DATA.colG[j])]+=v;});const gt=g28.reduce((x,y)=>x+y,0)||1;for(let k=0;k<NG;k++)g28[k]=g28[k]*100/gt;
    const late=window.VT2025?COUNTNIGHT.late(VT2025,s.n,leanGrp(M.w),leanGrp(M.r))*(S.lateK==null?1:S.lateK):0,tpp=TPPS?TPPS[i]*100:null;
    const proj=BOOTHPROJ.project({b,c:q.c,f:q.f,grp:grpOf,g28,w,r,target:50+M.m,late,tpp}),party=g=>mapName(s,g,bs),col=g=>g===4?'#0f8f9e':g===3?BOOTH_ON:mapCol(s,g,bs);
    // the 2028 popup names parties only
    const lab=g=>`<i class="sw" style="background:${col(g)}"></i>${party(g)}`;
    const row=(g,v,d)=>`<tr><td>${lab(g)}</td><td><b>${v.toFixed(1)}%</b></td><td>${boothSg(d)}</td></tr>`,hd=t=>`<div class="tfc" style="margin-top:6px"><b style="display:inline;font-size:13px">${t}</b></div>`;
    const classic=(w===0&&r===1)||(w===1&&r===0),tip=k=>{const x=b[k],p=proj[k],lead=p.a>=50?w:r,top=p.fp.slice(0,4),oth=p.fp.slice(4),ov=oth.reduce((u,t)=>u+t[1],0);
      return `<div class="tiphead" style="margin-bottom:2px"><div><b>${x[5]}</b><span class="status" style="margin:0">${s.n} · 2028 projection · ${fmt(x[2])} votes in 2025</span><div><span style="color:${col(lead)};font-weight:700">${party(lead)}</span> projected to win here</div></div></div>
      ${hd('Projected First Preferences')}<table class="sttip">${top.map(([g,v,d])=>row(g,v,d)).join('')}${ov>0.05?`<tr><td>Other (${oth.length})</td><td><b>${ov.toFixed(1)}%</b></td><td></td></tr>`:''}</table>
      ${classic&&p.tpp!=null?`${hd('Projected Two-Party Preferred')}<table class="sttip"><tr><td><i class="sw" style="background:${col(0)}"></i>${party(0)}</td><td><b>${p.tpp.toFixed(1)}%</b></td><td>${boothSg(p.tppd)}</td></tr><tr><td><i class="sw" style="background:${col(1)}"></i>${party(1)}</td><td><b>${(100-p.tpp).toFixed(1)}%</b></td><td>${boothSg(-p.tppd)}</td></tr></table>`:!classic?`${hd('Projected Two-Party Preferred')}<table class="sttip"><tr><td><i class="sw" style="background:${col(w)}"></i>${party(w)}</td><td><b>${p.a.toFixed(1)}%</b></td><td>${boothSg(p.d)}</td></tr><tr><td><i class="sw" style="background:${col(r)}"></i>${party(r)}</td><td><b>${(100-p.a).toFixed(1)}%</b></td><td>${boothSg(p.d==null?null:-p.d)}</td></tr></table>`:''}`;};
    return {yr:'2028',A:{col:col(w),name:party(w)},B:{col:col(r),name:party(r)},sh:proj.map(p=>p.a),delta:proj.map(p=>p.d),tip,seat:{w:50+M.m,r:50-M.m,late}};}
  const [W,R_]=q.f;
  return {yr:'2025',A:{col:boothBc(W[1]),name:W[0]},B:{col:boothBc(R_[1]),name:R_[0]},sh:b.map(x=>x[3]/10),delta:b.map(x=>x[6]),tip:k=>boothTip(q,k,s.n)};}
function boothSeg(s,yr){const can=boothCan28(s);return `<div class="pgrp bseg" role="group" aria-label="Year shown"><button type="button" class="chip${yr==='2028'?' on':''}" data-byr="2028" aria-pressed="${yr==='2028'}"${can?'':' disabled title="No forecast result for this seat"'}>2028 Projection</button><button type="button" class="chip${yr==='2025'?' on':''}" data-byr="2025" aria-pressed="${yr==='2025'}">2025 Result</button></div>`;}
function boothBody(s,yr){
  const q=window.BOOTHS2025&&BOOTHS2025[DOPKEY(s.n)];if(!q)return '';yr=yr==='2028'&&boothCan28(s)?'2028':'2025';
  const V=boothView(s,yr),fmt=v=>v.toLocaleString('en-AU'),[W,R_]=q.f,pt=v=>(v/10).toFixed(1),b=q.b,tot=b.reduce((a,x)=>a+x[2],0),big=b.slice().sort((x,y)=>y[2]-x[2]),g=b.filter(x=>x[0]!=null&&x[1]!=null);let map='';
  if(g.length>=3){const xs=g.map(x=>x[1]).sort((a,c)=>a-c),ys=g.map(x=>x[0]).sort((a,c)=>a-c),pc=(a,f)=>a[Math.min(a.length-1,Math.floor(f*a.length))];
    const k=Math.cos(pc(ys,.5)*Math.PI/180),x0=pc(xs,.03),x1=pc(xs,.97),y0=pc(ys,.03),y1=pc(ys,.97),w=Math.max((x1-x0)*k,1e-3),h=Math.max(y1-y0,1e-3),VW=330,sc=Math.min(VW/w,260/h),VH=h*sc+24,mx=big[0][2];
    const dots=g.map(x=>[x,b.indexOf(x)]).filter(([x])=>x[1]>=x0&&x[1]<=x1&&x[0]>=y0&&x[0]<=y1).sort((a,c)=>c[0][2]-a[0][2]).map(([x,ix])=>{const d=(V.sh[ix]-50)/50,col=d>=0?V.A.col:V.B.col,r0=(2+7*Math.sqrt(x[2]/mx)).toFixed(1);
      return `<circle class="bdot" data-i="${ix}" data-r="${r0}" cx="${(12+(x[1]-x0)*k*sc).toFixed(1)}" cy="${(12+(y1-x[0])*sc).toFixed(1)}" r="${r0}" fill="${col}" fill-opacity="${(.3+.7*Math.min(1,Math.abs(d)*2.2)).toFixed(2)}" stroke="#fff" stroke-width=".5"><title>${x[5]}: ${V.sh[ix].toFixed(1)}% ${V.A.name}</title></circle>`;}).join('');
    const BW_=(w*sc+24).toFixed(0),BH_=VH.toFixed(0);map=`<div class="bmapl" data-k="${DOPKEY(s.n)}" hidden></div><div class="bwrap" data-k="${DOPKEY(s.n)}"><svg class="bmap" viewBox="0 0 ${BW_} ${BH_}" data-w="${BW_}" data-h="${BH_}" role="img" aria-label="Polling places in ${s.n}, coloured by who ${yr==='2028'?'is projected to win':'won'} the two-candidate vote there">${dots}</svg><div class="bzoom"><button type="button" data-bz="1" aria-label="Zoom in">+</button><button type="button" data-bz="-1" aria-label="Zoom out">−</button><button type="button" data-bz="0" aria-label="Reset map">⟲</button></div></div><div class="binfo" aria-live="polite">Tap a dot or a row for the polling place. Pinch, scroll or use + and − to zoom, drag to move.</div><div class="cclab"><span><i style="background:${V.A.col}"></i>${V.A.name} ahead</span><span><i style="background:${V.B.col}"></i>${V.B.name} ahead</span><span>Bigger dot = more votes</span></div>`;}
  const won=V.sh.filter(v=>v>50).length,sp=q.t,lab={a:'Absent',po:'Postal',pp:'Pre-Poll, Other Division',pv:'Provisional'},sh=a=>a[0]+a[1]?pt(a[0]/(a[0]+a[1])*1000):'–',sw=b.filter(x=>x[6]!=null);
  if(yr==='2028'){const S_=V.seat,pa=V.A.name,pb=V.B.name,dv=V.delta.some(v=>v!=null);
    return `<p class="status" style="margin:4px 0 6px">In the central forecast ${pa} leads at ${fmt(won)} of ${fmt(b.length)} polling places and ${pb} at the rest. Each place starts from its 2025 result and moves with the seat’s forecast, so this shows where the seat is strong, not surprises at single places. Votes shown are 2025 votes.</p>${map}
    <table class="vtt btab" data-k="${DOPKEY(s.n)}"><thead><tr><th>Biggest Polling Places</th><th class="r">Votes</th><th class="r">${pa}</th><th class="r">Since 2025</th></tr></thead><tbody>${big.slice(0,6).map(x=>{const ix=b.indexOf(x),d=V.delta[ix];return `<tr data-i="${ix}" tabindex="0"><td>${x[5]}</td><td class="r">${fmt(x[2])}</td><td class="r">${V.sh[ix].toFixed(1)}%</td><td class="r">${d==null?'–':(d>0?'+':'')+d.toFixed(1)}</td></tr>`;}).join('')}</tbody></table>
    <table class="vtt" style="margin-top:8px"><thead><tr><th>Forecast for the Seat</th><th class="r">Two-Candidate Share</th></tr></thead><tbody><tr><td><i class="sw" style="background:${V.A.col}"></i>${pa}</td><td class="r">${S_.w.toFixed(1)}%</td></tr><tr><td><i class="sw" style="background:${V.B.col}"></i>${pb}</td><td class="r">${S_.r.toFixed(1)}%</td></tr><tr><td>Late votes add<small>postal, absent, provisional and pre-poll</small></td><td class="r">${S_.late>=0?'+':'−'}${Math.abs(S_.late).toFixed(1)} for ${pa}</td></tr></tbody></table>
    <p class="status" style="margin:6px 0 0">Shares are of the two-candidate vote between the forecast final two${dv?'; the change is on the 2025 result at the same place':'; the final two differ from 2025, so the change is the modelled move in each place’s first-preference balance'}.</p>`;}
  return `<p class="status" style="margin:4px 0 6px">${W[0]} (${DOPPTY(W[1])}) won ${fmt(won)} of ${fmt(b.length)} polling places against ${R_[0]} (${DOPPTY(R_[1])}). ${sw.length?`Among them, Labor’s two-party vote moved ${(()=>{const m=sw.reduce((a,x)=>a+x[6]*x[2],0)/sw.reduce((a,x)=>a+x[2],0);return `${m>=0?'up':'down'} ${Math.abs(m).toFixed(1)} points on average`;})()} since 2022, with the booths ranging from ${Math.min(...sw.map(x=>x[6])).toFixed(1)} to ${Math.max(...sw.map(x=>x[6])).toFixed(1)}.`:''}</p>${map}
    <table class="vtt btab" data-k="${DOPKEY(s.n)}"><thead><tr><th>Biggest Polling Places</th><th class="r">Votes</th><th class="r">${W[0]}</th><th class="r">Swing</th></tr></thead><tbody>${big.slice(0,6).map(x=>`<tr data-i="${b.indexOf(x)}" tabindex="0"><td>${x[5]}</td><td class="r">${fmt(x[2])}</td><td class="r">${pt(x[3])}%</td><td class="r">${x[6]==null?'–':(x[6]>0?'+':'')+x[6].toFixed(1)}</td></tr>`).join('')}</tbody></table>
    <table class="vtt" style="margin-top:8px"><thead><tr><th>Where the Count Went</th><th class="r">Votes</th><th class="r">${W[0]}</th></tr></thead><tbody><tr><td>Polling Places (${fmt(b.length)})</td><td class="r">${fmt(tot)}</td><td class="r">${sh(sp.o)}%</td></tr>${Object.keys(lab).map(c=>`<tr><td>${lab[c]}</td><td class="r">${fmt(sp[c][0]+sp[c][1])}</td><td class="r">${sh(sp[c])}%</td></tr>`).join('')}</tbody></table>
    <p class="status" style="margin:6px 0 0">Shares are of the two-candidate vote between the final two.</p>`;}
function boothTip(q,i,divn){
  const x=q.b[i],[W,R]=q.f,fmt=v=>v.toLocaleString('en-AU'),bc=ab=>ab==='IND'?'#0f8f9e':DOPCOL(ab),sg=v=>v==null?'':`<span class="${v>=0?'swu':'swd'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}</span>`,
    nm=n=>n.toLowerCase().replace(/(^|[\s'-])\S/g,m=>m.toUpperCase()),w=Math.round(x[2]*x[3]/1000),lead=x[3]>=500?W:R;
  let fp='';
  if(x[7]&&q.c){const rows=q.c.map((c,j)=>({c,v:x[7][2*j],sw:x[7][2*j+1]})),T=rows.reduce((a,r)=>a+r.v,0);
    if(T>0){rows.sort((a,b)=>b.v-a.v);const top=rows.slice(0,4),oth=rows.slice(4),ov=oth.reduce((a,r)=>a+r.v,0);
      fp=`<div class="tfc" style="margin-top:6px"><b style="display:inline;font-size:13px">First Preferences</b> <span class="status" style="display:inline;margin:0">(${fmt(T)} votes)</span></div><table class="sttip">${top.map(r=>`<tr><td><i class="sw" style="background:${bc(r.c[1])}"></i>${nm(r.c[0])}<span class="status" style="display:block;margin:0 0 0 13px">${DOPPTY(r.c[1])}</span></td><td><b>${(r.v/T*100).toFixed(1)}%</b></td><td>${sg(r.sw==null?null:r.sw/10)}</td></tr>`).join('')}${ov?`<tr><td>Other (${oth.length})</td><td><b>${(ov/T*100).toFixed(1)}%</b></td><td></td></tr>`:''}</table>`;}}
  const t=x[8],tp=t?`<div class="tfc" style="margin-top:6px"><b style="display:inline;font-size:13px">Two-Party Preferred</b></div><table class="sttip"><tr><td><i class="sw" style="background:${DOPCOL('ALP')}"></i>Labor</td><td><b>${(t[0]/(t[0]+t[1])*100).toFixed(1)}%</b></td><td>${fmt(t[0])}</td><td>${sg(x[6])}</td></tr><tr><td><i class="sw" style="background:${DOPCOL('LP')}"></i>Coalition</td><td><b>${(t[1]/(t[0]+t[1])*100).toFixed(1)}%</b></td><td>${fmt(t[1])}</td><td></td></tr></table>`:'';
  return `<div class="tiphead" style="margin-bottom:2px"><div><b>${x[5]}</b><span class="status" style="margin:0">${divn} · ${fmt(x[2])} two-candidate votes</span><div><span style="color:${bc(lead[1])};font-weight:700">${nm(lead[0])} (${DOPPTY(lead[1])})</span> won here</div></div></div>
    <div class="tfc" style="margin-top:6px"><b style="display:inline;font-size:13px">Two-Candidate Result</b></div><table class="sttip"><tr><td><i class="sw" style="background:${bc(W[1])}"></i>${nm(W[0])}<span class="status" style="display:block;margin:0 0 0 13px">${DOPPTY(W[1])}</span></td><td><b>${(x[3]/10).toFixed(1)}%</b></td><td>${fmt(w)}</td></tr><tr><td><i class="sw" style="background:${bc(R[1])}"></i>${nm(R[0])}<span class="status" style="display:block;margin:0 0 0 13px">${DOPPTY(R[1])}</span></td><td><b>${((1000-x[3])/10).toFixed(1)}%</b></td><td>${fmt(x[2]-w)}</td></tr></table>${fp}${tp}`;}
(function(){
  const sel=(root,i)=>{const vt=root.closest('.vtype'),ss=vt&&D.seats[+vt.dataset.s],V=ss&&boothView(ss,vt.dataset.yr||'2025'),box=vt&&vt.querySelector('.binfo');if(!V||!box)return;
    box.innerHTML=V.tip(i);
    vt.querySelectorAll('.bdot').forEach(c=>{const on=+c.dataset.i===+i;c.setAttribute('stroke',on?'#111':'#fff');c.setAttribute('stroke-width',on?2:.5);if(on)c.parentNode.appendChild(c);});
    const mk=vt._mk;if(mk){mk.forEach(c=>c.setStyle({color:'#fff',weight:1}));if(mk[i]){mk[i].setStyle({color:'#111',weight:3}).bringToFront();mk[i].openPopup();}}};
  const view=sv=>sv._v||(sv._v=[0,0,+sv.dataset.w,+sv.dataset.h]);
  const apply=sv=>{const v=view(sv),W0=+sv.dataset.w,H0=+sv.dataset.h;v[2]=Math.min(W0,Math.max(W0/12,v[2]));v[3]=v[2]*H0/W0;v[0]=Math.min(W0-v[2],Math.max(0,v[0]));v[1]=Math.min(H0-v[3],Math.max(0,v[1]));
    sv.setAttribute('viewBox',v.map(n=>n.toFixed(1)).join(' '));const f=Math.sqrt(v[2]/W0);sv.querySelectorAll('.bdot').forEach(c=>c.setAttribute('r',(c.dataset.r*f).toFixed(2)));};
  const zoom=(sv,k,cx,cy)=>{const v=view(sv),nw=v[2]/k;v[0]+=(cx??.5)*(v[2]-nw);v[1]+=(cy??.5)*(v[3]-nw*v[3]/v[2]);v[3]=v[3]*nw/v[2];v[2]=nw;apply(sv);};
  const pts=new Map();let moved=0,pd=0;
  document.addEventListener('wheel',e=>{const sv=e.target.closest&&e.target.closest('.bmap');if(!sv)return;e.preventDefault();const r=sv.getBoundingClientRect();zoom(sv,e.deltaY<0?1.25:.8,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);},{passive:false});
  document.addEventListener('pointerdown',e=>{const sv=e.target.closest&&e.target.closest('.bmap');if(!sv)return;pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;pd=0;if(pts.size===2){const a=[...pts.values()];pd=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);}});
  document.addEventListener('pointermove',e=>{const sv=e.target.closest&&e.target.closest('.bmap')||document.querySelector('.bmap.bdrag');if(!sv||!pts.has(e.pointerId))return;const o=pts.get(e.pointerId),r=sv.getBoundingClientRect(),v=view(sv);
    if(pts.size===2){pts.set(e.pointerId,[e.clientX,e.clientY]);const a=[...pts.values()],d=Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1]);if(pd)zoom(sv,d/pd,((a[0][0]+a[1][0])/2-r.left)/r.width,((a[0][1]+a[1][1])/2-r.top)/r.height);pd=d;moved=9;return;}
    const dx=e.clientX-o[0],dy=e.clientY-o[1];moved+=Math.abs(dx)+Math.abs(dy);if(moved<6)return;sv.classList.add('bdrag');v[0]-=dx*v[2]/r.width;v[1]-=dy*v[3]/r.height;apply(sv);pts.set(e.pointerId,[e.clientX,e.clientY]);});
  const up=e=>{pts.delete(e.pointerId);document.querySelectorAll('.bmap.bdrag').forEach(x=>x.classList.remove('bdrag'));};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);
  document.addEventListener('click',e=>{const t=e.target,yb=t.closest&&t.closest('[data-byr]');
    if(yb){if(!yb.disabled){const vt=yb.closest('.vtype');BOOTH_YR=yb.dataset.byr;vt.dataset.yr=BOOTH_YR;boothRender(vt);}return;}
    const z=t.closest&&t.closest('[data-bz]');
    if(z){const sv=z.closest('.bwrap').querySelector('.bmap');if(z.dataset.bz==='0'){sv._v=null;apply(sv);}else zoom(sv,z.dataset.bz>0?1.6:1/1.6);return;}
    const d=t.closest&&t.closest('.bdot');if(d){if(moved<6)sel(d,d.dataset.i);return;}
    const r=t.closest&&t.closest('.btab tbody tr');if(r)sel(r,r.dataset.i);});
  document.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('.btab tbody tr');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();sel(r,r.dataset.i);}});
})();
function leafletLoad(){if(window.L)return Promise.resolve(true);if(leafletLoad.p)return leafletLoad.p;
  return leafletLoad.p=new Promise(ok=>{const c=document.createElement('link');c.rel='stylesheet';c.href='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css';document.head.appendChild(c);
    const e=document.createElement('script');e.src='https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js';e.onload=()=>ok(!!window.L);e.onerror=()=>{leafletLoad.p=null;ok(false);};document.head.appendChild(e);});}
function boothMap(id,s,tries){
  const vt=document.getElementById(id),q=window.BOOTHS2025&&BOOTHS2025[DOPKEY(s.n)];
  if(!vt){if((tries||0)<20)setTimeout(()=>boothMap(id,s,(tries||0)+1),150);return;}
  const box=vt.querySelector('.bmapl');if(!box||!q||vt._lm)return;
  leafletLoad().then(ok=>{if(!ok||vt._lm)return;const V=boothView(s,vt.dataset.yr||'2025');if(!V)return;
    const mx=Math.max(...q.b.map(x=>x[2]));
    box.hidden=false;const sv=vt.querySelector('.bwrap');if(sv)sv.hidden=true;const bi=vt.querySelector('.binfo');if(bi)bi.hidden=true;
    const m=vt._lm=L.map(box,{scrollWheelZoom:true,tap:true,zoomSnap:.25});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'}).addTo(m);
    vt._mk=[];const pts=[];
    q.b.forEach((x,i)=>{if(x[0]==null||x[1]==null)return;const d=(V.sh[i]-50)/50;
      const c=L.circleMarker([x[0],x[1]],{radius:4+11*Math.sqrt(x[2]/mx),color:'#fff',weight:1,fillColor:d>=0?V.A.col:V.B.col,fillOpacity:.35+.6*Math.min(1,Math.abs(d)*2.2)}).addTo(m);
      c.bindPopup(()=>V.tip(i),{className:'btip',maxWidth:300,minWidth:270,autoPanPadding:[8,8]});c.on('click',()=>sel(box,i));vt._mk[i]=c;pts.push([x[0],x[1]]);});
    const ys=pts.map(p=>p[0]).sort((a,b)=>a-b),xs=pts.map(p=>p[1]).sort((a,b)=>a-b),pc=(a,f)=>a[Math.min(a.length-1,Math.floor(f*a.length))];
    const fit=()=>{m.invalidateSize();m.fitBounds([[pc(ys,.03),pc(xs,.03)],[pc(ys,.97),pc(xs,.97)]],{padding:[14,14]});};
    let first=true;new ResizeObserver(()=>{if(box.clientWidth>0){if(first){first=false;fit();}else m.invalidateSize();}}).observe(box);
    // the electorate’s boundary (ABS approximation of the AEC 2025 divisions), drawn under the polling places
    cedOutline(DOPKEY(s.n)).then(gj=>{if(!gj||vt._lm!==m)return;const ink=getComputedStyle(document.documentElement).getPropertyValue('--ink').trim()||'#1a1814';
      L.geoJSON(gj,{interactive:false,style:{color:ink,weight:2.5,opacity:.85,fill:true,fillColor:ink,fillOpacity:.04}}).addTo(m).bringToBack();});});}
// electorate outlines come from the ABS geography service on demand, one seat at a time, and are cached for the visit
function cedOutline(name){const c=cedOutline.c||(cedOutline.c={});if(c[name])return c[name];
  const q=encodeURIComponent(`ced_name_2025='${String(name).replace(/'/g,"''")}'`);
  const u=`https://geo.abs.gov.au/arcgis/rest/services/ASGS2025/CED/MapServer/1/query?where=${q}&outFields=ced_name_2025&returnGeometry=true&outSR=4326&geometryPrecision=5&f=geojson`;
  return c[name]=fetch(u).then(r=>r.ok?r.json():null).then(j=>j&&j.features&&j.features.length?j:null).catch(()=>{delete c[name];return null;});}
const boothHead=y=>y==='2028'?'How Each Polling Place Could Vote in 2028':'How Each Polling Place Voted in 2025';
function boothRender(vt){const s=D.seats[+vt.dataset.s],yr=vt.dataset.yr;if(!s)return;if(vt._lm){vt._lm.remove();vt._lm=null;vt._mk=null;}
  vt.innerHTML=`<strong>${boothHead(yr)}</strong>${boothSeg(s,yr)}${boothBody(s,yr)}`;boothMap(vt.id,s,0);}
function boothHTML(s){
  if(boothHTML.last!==s.n){BOOTH_YR='2028';boothHTML.last=s.n;}
  const id='bt'+Math.random().toString(36).slice(2,8),idx=D.seats.indexOf(s),yr=BOOTH_YR==='2028'&&boothCan28(s)?'2028':'2025',h=boothBody(s,yr),open=`<div class="bars vtype" id="${id}" data-s="${idx}" data-yr="${yr}">`;
  if(h){boothMap(id,s);return `${open}<strong>${boothHead(yr)}</strong>${boothSeg(s,yr)}${h}</div>`;}
  if(!(window.DOP2025&&DOP2025[DOPKEY(s.n)]))return '';
  boothLoad().then(()=>{const e=document.getElementById(id);if(e&&boothBody(s,'2025')){e.dataset.yr=BOOTH_YR==='2028'&&boothCan28(s)?'2028':'2025';boothRender(e);}else if(e)e.remove();});
  return `${open}<strong>${boothHead(yr)}</strong><p class="status">Loading…</p></div>`;}
function countHTML(i){
  const count = R?.seatCounts?.[i];
  if (!count) return '';
  const s=D.seats[i], b=R.base[i], tr=count.rounds;
  if (R.likely[i] !== R.margin[i].w) return '<p class="status">Manual seat call. This override has no preference count.</p>';
  const nm=j=>mapName(s,count.groups[j],b), cl=j=>mapCol(s,count.groups[j],b);
  const bar=t=>{const al=t.map((v,j)=>[v,j]).filter(x=>x[0]>0.05).sort((x,y)=>y[0]-x[0]);return `<div class="ccbar">${al.map(([v,j])=>`<i style="width:${v.toFixed(2)}%;background:${cl(j)}" title="${nm(j)} ${v.toFixed(1)}"></i>`).join('')}<em></em></div>
    <div class="cclab">${al.map(([v,j])=>`<span><i style="background:${cl(j)}"></i>${nm(j)} <b>${v.toFixed(1)}</b></span>`).join('')}</div>`;};
  // preference flows (Sankey): one column per count, bands showing votes that stay and votes that move when a candidate is excluded
  const sank=sankeyHTML(tr,nm,cl,count.winner,count.runner,s);
  let h=`<div class="bars ccount"><strong>How the Count Could Go</strong>${sank}<details class="ccsteps"><summary>Step by Step</summary><ol>`;
  tr.forEach((x,k)=>{if(x.ex<0){h+=`<li><div class="cchd"><span class="ccn">1</span>First Preferences<small>the smallest candidates' votes already spread to the main contenders</small></div>${bar(x.t)}</li>`;return;}
    const g=x.gain.map((v,j)=>[v,j]).filter(y=>y[0]>0.05).sort((p,q)=>q[0]-p[0]);
    h+=`<li><div class="cchd"><span class="ccn">${k+1}</span><span><b style="color:${cl(x.ex)}">${nm(x.ex)}</b> excluded (${x.pile.toFixed(1)})</span><small>${g.map(([v,j])=>`${nm(j)} +${v.toFixed(1)}`).join(' · ')}</small></div>${bar(x.t)}</li>`;});
  h+='</ol></details></div>';
  return `<div class="ccpair">${h}${dopHTML(s)}</div>`+pfwHTML(s)+vtHTML(s);}
let CMP=-1;
function cmpHTML(a,b){const S_=[a,b].map(i=>{const s=D.seats[i],M=seatMargin(i),g=grpV(R.base[i],s),w=R.likely[i];return {i,s,M,g,w,mem:HELDBY[s.n]||s.mem||'—'};});
  const cell=f=>S_.map(x=>`<td>${f(x)}</td>`).join('');
  const parties=[0,1,2,3,4,...MINOR].filter(j=>S_.some(x=>x.g[j]>=3));
  const pc=v=>v.toFixed(1)+'%',cen=[[0,'Median age',v=>v.toFixed(0)],[1,'Weekly household income',v=>'$'+nf(Math.round(v))],[5,'Renting',pc],[30,'Apartments',pc],[7,'Bachelor degree+',pc],[23,'Tradies',pc],[26,'Mining',pc],[12,'Born overseas',pc],[13,'Other language at home',pc],[14,'No religion',pc],[16,'Christian',pc],[19,'First Nations',pc]];
  return `<div class="tablewrap"><table class="cmpt"><thead><tr><th></th>${S_.map(x=>`<th>${x.s.n}<small>${stN(x.s.st)} · ${rgN(x.s.rg)}</small></th>`).join('')}</tr></thead><tbody>
  <tr><th>Member</th>${cell(x=>x.mem)}</tr>
  <tr><th>Forecast</th>${cell(x=>`<b style="color:${mapCol(x.s,x.w,R.base[x.i])}">${mapName(x.s,x.w,R.base[x.i])}</b> ${pct(R.prob[x.i][x.w])}`)}</tr>
  <tr><th>Two-candidate</th>${cell(x=>x.M?`${mapName(x.s,x.M.w,R.base[x.i])} ${(50+x.M.m).toFixed(1)} v ${mapName(x.s,x.M.r,R.base[x.i])}`:'')}</tr>
  <tr><th>2025 2PP</th>${cell(x=>`Labor ${(x.s.b2*100).toFixed(1)}`)}</tr>
  ${parties.map(j=>`<tr><th><i class="sw" style="background:${col(j)}"></i>${P[j].n}</th>${cell(x=>`${x.g[j].toFixed(1)}%`)}</tr>`).join('')}
  ${cen.map(([k,l,f])=>`<tr><th>${l}</th>${cell(x=>f(x.s.cr[k]))}</tr>`).join('')}
  </tbody></table></div>`;}
let watchedSeats=new Set();
try { watchedSeats=new Set(JSON.parse(localStorage.getItem('sandbox-watched-seats')||'[]')); } catch {}
function watchStatus(i) {
  if(!REPLAY || !watchedSeats.has(D.seats[i].n))return '';
  return REPLAY.done.has(i)?'Called · '+P[R.likely[i]].n:'Awaiting call';
}
function updateWatchedCalls() {
  document.querySelectorAll('[data-watch-status]').forEach(node=>{
    const status=watchStatus(+node.dataset.watchStatus);
    if(node.textContent!==status)node.textContent=status;
  });
}
// Click an MP on the seating chart: a compact breakdown of that seat appears under the swingometer
let CHMINI=null,CMPREV=null;{const lg=document.getElementById('legend');if(lg&&window.ResizeObserver){const fit=()=>{const st=document.documentElement.style,pn=document.querySelector('.panel.lead'),nx=pn&&pn.nextElementSibling;st.setProperty('--lgh',lg.offsetHeight+'px');if(nx&&lg.offsetHeight){const d=Math.round(nx.getBoundingClientRect().top-lg.getBoundingClientRect().bottom);if(d>=0&&d<120)st.setProperty('--cmx',d+'px');}};new ResizeObserver(fit).observe(lg);addEventListener('resize',fit);addEventListener('load',fit);}}
function chMini(){const box=$('chmini');if(!box)return;
  const sil='<img src="assets/img/portrait-placeholder.png" alt="" decoding="async">';
  if(CHMINI==null||!D.seats[CHMINI]){box.className='chmini cm-empty';box.dataset.anim='in';CMPREV=null;
    box.innerHTML=`<div class="cm-head cm-a"><div class="cm-pw"><div class="mpic cm-pic">${sil}</div></div><div class="cm-id"><h3>Select an MP</h3><span class="cm-mem">Click a seat in Fig. 1 to see who holds it, their odds and the two-candidate count in this scenario.</span></div></div>
    <div class="cm-res cm-b"><div class="cm-two"><span>Two-candidate count</span></div><div class="seat-result-bar" aria-hidden="true" style="background:var(--line)"><i style="width:50%;background:var(--line)"></i></div></div>
    <div class="cm-foot cm-c"><span class="cm-note">Nothing selected</span><button type="button" class="cm-go" disabled tabindex="-1">Full seat details <i aria-hidden="true">→</i></button></div>`;return;}
  const i=CHMINI,s=D.seats[i],pr=R.prob[i],base=R.base[i],sm=seatMargin(i),w=sm.w,hd=gOf(s),share=50+sm.m;
  const mem=HELDBY[s.n]||s.mem||'',pic=phOf(mem),ini=mem.replace(/'/g,'').split(' ').filter(Boolean).map(x=>x[0]).join('').slice(0,2);
  const lost=w!==hd,verdict=lost?`${P[w].n} gain from ${P[hd].n==='Independents'?'independent':P[hd].n}`:`${P[w].n} retain`;
  const cw=mapCol(s,w,base),cr=mapCol(s,sm.r,base),manual=w!==R.margin[i].w;
  const pv=CMPREV,from=pv?pv.share:50;box.dataset.anim=pv?'swap':'in';
  box.className='chmini'+(lost?' cm-lost':'');
  box.innerHTML=`<div class="cm-head cm-a"><div class="cm-pw"><div class="mpic cm-pic" style="border-bottom-color:${mapCol(s,hd,base)}">${pic?`<img src="${pic}" alt="${mem}">`:`${sil}<span>${ini}</span>`}</div>${lost?'<b class="cm-stamp" role="img" aria-label="Lost their seat">Lost</b>':''}</div>
    <div class="cm-id"><h3>${s.n}</h3><span class="cm-mem">${mem||'Vacant'}${lost?' · loses the seat':''}</span><div class="cm-call"><b style="color:${cw}">${verdict}</b><small>${manual?'Manual call':pct(pr[w])+' win chance'}</small></div></div>
    <button type="button" class="cm-x" aria-label="Close seat snapshot">×</button></div>
    <div class="cm-res cm-b"><div class="cm-two"><span><i style="background:${cw}"></i>${mapName(s,w,base)} <b>${share.toFixed(1)}%</b></span><span>${mapName(s,sm.r,base)} <b>${(50-sm.m).toFixed(1)}%</b><i style="background:${cr}"></i></span></div>
    <div class="seat-result-bar" aria-hidden="true" style="background:${pv?pv.cr:cr}"><i data-w="${share}" data-c="${cw}" data-r="${cr}" style="width:${from}%;background:${pv?pv.cw:cw}"></i></div></div>
    <div class="cm-foot cm-c"><span class="cm-note">${stN(s.st)} · ${bandOf(sm.m)} · <span style="white-space:nowrap"><span style="white-space:nowrap">${Math.abs(sm.m).toFixed(1)}-pt margin</span></span></span><button type="button" class="cm-go">Full seat details <i aria-hidden="true">→</i></button></div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const f=box.querySelector('.seat-result-bar i[data-w]');if(f){f.style.width=f.dataset.w+'%';f.style.background=f.dataset.c;f.parentNode.style.background=f.dataset.r;}}));CMPREV={share,cw,cr};
  box.querySelector('.cm-x').onclick=()=>{CHMINI=null;chMini();};
  box.querySelector('.cm-go').onclick=()=>{sel=i;render();if(MAPZOOM)MAPZOOM(s.n);const t=$('seatcard')||$('h-map');t.scrollIntoView({behavior:ANIM?'smooth':'auto',block:'start'});};}
function seat(){
  const c=$('seatcard'); if(sel===null){c.innerHTML='<h2 id="h-seat">Select a Seat</h2><p class="sub">Choose a seat on the map, in Seats to watch or in the full list to see that seat’s odds and first-preference estimate.</p>';return;}
  const previousDetails = new Map();
  if(c.dataset.seat===String(sel)) {
    for(const detail of c.querySelectorAll('details')) previousDetails.set(detail.querySelector('summary')?.textContent,detail.open);
  }
  c.dataset.seat=sel;
  const s=D.seats[sel], pr=R.prob[sel], base=R.base[sel];
  const gv=new Array(NG).fill(0), cg=cgFor(s); base.forEach((v,j)=>gv[cg[j]]+=v);
  const g25=grpV(referencePrimaries(s),s), prim=gv.map((v,j)=>[j===4&&s.lc!==8?'Independents (other)':P[j].n,v,j]).filter(r=>r[1]>0.05).sort((a,b)=>b[1]-a[1]);
  const memName=HELDBY[s.n]||s.mem||'', memPic=phOf(memName), memIni=memName.replace(/'/g,'').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2);
  c.innerHTML=`<div class="seathead"><div class="mpic" style="border-bottom-color:${mapCol(s,gOf(s))}">${memPic?`<img src="${memPic}" alt="${memName}">`:`<svg viewBox="0 0 120 160" aria-hidden="true"><rect width="120" height="160" fill="#c8ccd1"/><circle cx="60" cy="60" r="26" fill="#a2a9b1"/><path d="M14 160c4-38 24-56 46-56s42 18 46 56z" fill="#a2a9b1"/></svg><span>${memIni}</span>`}</div><div><div class="kicker">${stN(s.st)} · ${rgN(s.rg)}</div><h2 id="h-seat">${s.n}</h2><p class="sub">Member: ${HELDBY[s.n]?HELDBY[s.n]+' ('+P[gOf(s)].n+')':(s.mem||'—')}${isLaborSplit()&&s.inc==='ALP'?' · '+P[gOf(s)].n:''}${facTag(HELDBY[s.n]||s.mem)} · ${isLaborSplit()&&s.inc==='ALP'?'Elected for Labor in 2025; joined '+P[gOf(s)].n:s.n==='Farrer'&&gOf(s)===3?'Won by One Nation at the May 2026 by-election':HELD[s.n]?'Changed party since 2025':'Won by '+the(gOf(s))+' in 2025'}</p></div></div>
   ${(()=>{const sm=seatMargin(sel),hd=gOf(s),w=sm.w,verdict=w===hd?`${P[w].n} retain`:`${P[w].n} gain from ${P[hd].n==='Independents'?'independent':P[hd].n}`;
     if(w!==R.margin[sel].w)return `<div class="seat-verdict"><span class="fig">Manual call</span><h3>${verdict}</h3></div>`;
     const share=50+sm.m;
     return `<div class="seat-verdict"><div class="seat-outcome"><div><span class="fig">Seat forecast</span><h3>${verdict}</h3></div><div class="seat-odds"><b>${pct(pr[w])}</b><small>win chance</small></div></div>
       <div class="seat-finalists"><span><small><i style="background:${mapCol(s,w,base)}"></i>${mapName(s,w,base)}</small><b>${share.toFixed(1)}%</b></span><span><small><i style="background:${mapCol(s,sm.r,base)}"></i>${mapName(s,sm.r,base)}</small><b>${(50-sm.m).toFixed(1)}%</b></span></div>
       <div class="seat-result-bar" aria-hidden="true" style="background:${mapCol(s,sm.r,base)}"><i style="width:${share}%;background:${mapCol(s,w,base)}"></i></div>
       <p class="seat-margin-note">${bandOf(sm.m)} seat · ${sm.m.toFixed(1)}-point margin</p></div>`;})()}
   <details class="seat-fold"><summary>Preferences and Win Chances</summary>
   <div class="bars"><strong>Chance of Winning</strong>${ORD.filter(j=>pr[j]>0.004||j<2).map(j=>`<div class="bar"><span>${P[j].n}</span><span class="tr"><i style="width:${pr[j]*100}%;background:${col(j)}"></i></span><span class="num">${pct(pr[j])}</span></div>`).join('')}</div>
   <div class="bars"><strong>First-Preference Vote: Now v ${isLaborSplit()?'2025 (Labor Vote Before the Split)':'2025'}</strong>${prim.map(r=>{const was=g25[r[2]]||0,dv=r[1]-was;return `<div class="bar pv"><span>${r[0]}</span><span class="tr pvt"><i style="width:${Math.min(100,r[1]*2)}%;background:${col(r[2])}"></i><i class="was" style="width:${Math.min(100,was*2)}%"></i></span><span class="num">${r[1].toFixed(1)}% <small class="${dv>=0?'up':'dn'}">${dv>=0?'+':'−'}${Math.abs(dv).toFixed(1)}</small></span></div>`;}).join('')}<span class="status">Thin grey bar = ${isLaborSplit()?'2025 result; PLP inherits Labor’s vote and DLP starts from zero':'2025 result'}. Figures are the central estimate.</span></div>
${countHTML(sel)}</details>${(()=>{const h=boothHTML(D.seats[sel]);return h?`<details class="seat-fold"><summary>Polling Booths</summary>${h}</details>`:'';})()}${(()=>{const h=rosterHTML(D.seats[sel]);return h?`<details class="seat-fold"><summary>Candidates in 2025</summary>${h}</details>`:'';})()}<details class="seat-fold"><summary>Candidates in 2028</summary><div id="candslot"></div></details>
   <details class="seat-fold"><summary>Electorate Profile and Comparisons</summary>
   ${(()=>{// who lives here: the seat’s 2021 Census profile, grouped, each bar showing how far it sits from the average seat
     const fmt=j=>{const v=s.cr[j];return j===1?'$'+nf(Math.round(v)):j===0?v.toFixed(0):v.toFixed(1)+'%';};
     const row=j=>{const z=Math.max(-3,Math.min(3,s.cz[j]));return `<span>${CF[j].replace(/ \(.*$/,'')}</span><span class="z" title="vs average seat"><i style="${z>=0?'left:50%':'right:50%'};width:${Math.abs(z)/3*50}%"></i></span><span class="num">${fmt(j)}</span>`;};
     const G=[['People',[0,9,10,6,19]],['Money and Housing',[1,33,32,5,2,3,30,31]],['Work and Education',[7,34,25,23,24,27,26,28,29,8]],['Background and Belief',[12,13,20,21,22,14,16,17,18]]];
     // the most similar seats across every Census measure
     const sim=D.seats.map((x,k)=>{if(k===sel)return null;let d=0;for(let j=0;j<s.cz.length;j++){const a=Math.max(-3,Math.min(3,s.cz[j])),b=Math.max(-3,Math.min(3,x.cz[j]));d+=(a-b)*(a-b);}return [k,d];}).filter(Boolean).sort((a,b)=>a[1]-b[1]).slice(0,5);
     return `<div class="bars"><strong>Who Lives Here (2021 Census)</strong>${G.map(([h,js],gi)=>`<details class="cengrp"${gi<2?' open':''}><summary>${h}</summary><div class="cen">${js.filter(j=>s.cr[j]!=null).map(row).join('')}</div></details>`).join('')}
       <span class="status">Bar = how far above or below the average seat (centre line).</span>
       <div class="simseats"><b>Most Similar Seats</b> ${sim.map(([k])=>`<button type="button" class="simbtn" data-k="${k}">${D.seats[k].n}</button>`).join('')}<span class="status">Closest match across all ${s.cz.length} Census measures. Select one to compare.</span></div></div>`;})()}<div id="seat-comparison"></div></details>${(()=>{const h=factsHTML(D.seats[sel]);return h?`<details class="seat-fold"><summary>Turnout and Informal Votes</summary>${h}</details>`:'';})()}`;
  const rank=D.seats.map((_,i)=>i).sort((a,b)=>seatMargin(a).m-seatMargin(b).m || D.seats[a].n.localeCompare(D.seats[b].n));
  const index=rank.indexOf(sel), watched=watchedSeats.has(s.n);
  const nav=document.createElement('div');
  nav.className='seat-tools';
  nav.innerHTML=`<button type="button" data-step="-1" ${index===0?'disabled':''}>← Prev. closest</button>
    <button type="button" data-watch aria-pressed="${watched}" aria-label="${watched?'Stop watching this seat':'Watch this seat'}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M12 2.8l2.78 6.07 6.62.69-4.95 4.45 1.4 6.5L12 17.2l-5.85 3.31 1.4-6.5L2.6 9.56l6.62-.69z" fill="${watched?'currentColor':'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg></button>
    <button type="button" data-step="1" ${index===rank.length-1?'disabled':''}>Next closest →</button>
    <span data-watch-status="${sel}">${watched?watchStatus(sel):''}</span>`;
  c.querySelector('.seat-verdict').after(nav);
  nav.querySelector('[data-watch]').onclick=()=>{
    if(watched)watchedSeats.delete(s.n);else watchedSeats.add(s.n);
    try{localStorage.setItem('sandbox-watched-seats',JSON.stringify([...watchedSeats]));}catch{}
    seat();watch();c.querySelector('[data-watch]').focus({preventScroll:true});
  };
  nav.querySelectorAll('[data-step]').forEach(button=>button.onclick=()=>{
    const step=+button.dataset.step;sel=rank[index+step];seat();drawMap();
    c.querySelector(`[data-step="${step}"]:enabled`)?.focus({preventScroll:true});
  });
  const held=gOf(s), mine=S.seatAdj.filter(a=>a.i===sel), opts=[0,1,2,3,4,...MINOR].filter(j=>j<5||gv[j]>0.3);
  const cq=(S.cand||{})[s.n]||{g:opts[0],q:''}, ret=!!(S.retire||{})[s.n], QN={star:'Star candidate +3',local:'Strong local profile +1.5',scandal:'Scandal −4'};
  const pn=g=>g===1?(coaSub(s,1,null)==='NAT'?'National':s.st==='QLD'?'LNP':s.st==='NT'?'CLP':'Liberal'):P[g].n;
  // candidates, retirements, candidate quality and local swings, together in one place
  const named=Object.entries(S.cand||{}).filter(([k,v])=>k===s.n&&v.n).map(([k,v])=>v);
  const candHTML=`<div class="bars seatcands"><strong>Candidates</strong>
    <div class="candlist">
${named.filter(v=>v.top).map(v=>`<div class="candrow"><i style="background:${mapCol(s,v.g)}"></i><div><b>${v.n}</b>${facTag(v.n)}<small>${pn(v.g)} · candidate${v.q?` · ${QN[v.q]}`:''}</small></div><span></span></div>`).join('')}
      <div class="candrow"><i style="background:${mapCol(s,held)}"></i><div><b>${memName||'Sitting member'}</b>${facTag(memName)}<small>${pn(held)} · sitting member${SINCE[memName]?' '+heldTxt(memName):''}${ret?' · <em>retiring</em>':''}</small></div>
        <label class="candret"><input type="checkbox" id="retChk"${ret?' checked':''}> Retires</label></div>
      ${named.filter(v=>!v.top).map(v=>`<div class="candrow"><i style="background:${mapCol(s,v.g)}"></i><div><b>${v.n}</b>${facTag(v.n)}<small>${pn(v.g)} · candidate${v.q?` · ${QN[v.q]}`:''}</small></div><span></span></div>`).join('')}
    </div>
    <span class="status">${named.length?'Other parties':'Parties'} have not finished preselecting candidates for the next election.</span>
    <div class="adjbox"><div class="adjh">Adjust this seat</div>
      <div class="adjrow"><span class="adjl">Candidate</span><select id="cqP" aria-label="Party">${opts.map(j=>`<option value="${j}"${j===cq.g?' selected':''}>${P[j].n}</option>`).join('')}</select>
        <select id="cqQ" aria-label="Candidate quality"><option value="">Ordinary candidate</option><option value="star"${cq.q==='star'?' selected':''}>Star candidate (+3)</option><option value="local"${cq.q==='local'?' selected':''}>Strong local profile (+1.5)</option><option value="scandal"${cq.q==='scandal'?' selected':''}>Scandal (−4)</option></select><button id="cqGo" type="button" class="ghost">Apply</button></div>
      <div class="adjrow"><span class="adjl">Local swing</span><select id="ovP" aria-label="Party">${opts.map(j=>`<option value="${j}">${P[j].n}</option>`).join('')}</select><span class="adjsl"><input id="ovA" type="range" min="-15" max="15" step="0.5" value="3" aria-label="Points"><output id="ovO">+3.0</output></span><button id="ovAdd" type="button" class="ghost">Apply</button></div>
      ${mine.length?`<div class="ovlist">${mine.map(a=>`<button type="button" data-g="${a.g}" title="Remove">${a.standAside?`${P[a.g].n} not standing`:`${P[a.g].n} ${a.amt>0?'+':''}${a.amt.toFixed(1)}`} ${ICON('close')}</button>`).join('')}</div>`:''}
      <span class="status">A retiring member costs their party about 2.5 points of personal vote. A local swing adds points to one party in this seat only.</span></div></div>`;
  const slot=c.querySelector('#candslot');if(slot)slot.outerHTML=candHTML;else c.insertAdjacentHTML('beforeend',candHTML);
  $('retChk').addEventListener('change',e=>{S.retire={...(S.retire||{})};if(e.target.checked)S.retire[s.n]=1;else delete S.retire[s.n];sync();go();});
  $('cqGo').addEventListener('click',()=>{S.cand={...(S.cand||{})};const q=$('cqQ').value,g=+$('cqP').value,o=S.cand[s.n],nm=o&&o.n&&o.g===g?o.n:null;if(q||nm)S.cand[s.n]={g,q,...(nm?{n:nm,prev:o.prev,top:o.top}:{})};else delete S.cand[s.n];sync();go();});
  $('ovA').addEventListener('input',e=>{const v=+e.target.value;$('ovO').textContent=(v>0?'+':'')+v.toFixed(1);});
  $('ovAdd').addEventListener('click',()=>{const g=+$('ovP').value,amt=+$('ovA').value;S.seatAdj=S.seatAdj.filter(a=>!(a.i===sel&&a.g===g));if(amt)S.seatAdj.push({i:sel,g,amt});sync();go();});
  c.querySelectorAll('.ovlist button').forEach(b=>b.addEventListener('click',()=>{const g=+b.dataset.g;S.seatAdj=S.seatAdj.filter(a=>!(a.i===sel&&a.g===g));sync();go();}));
  for(const detail of c.querySelectorAll('details')) {
    const label=detail.querySelector('summary')?.textContent;
    if(previousDetails.has(label)) detail.open=previousDetails.get(label);
  }
  // compare with another seat
  $('seat-comparison').innerHTML=`<div class="bars"><strong>Compare with Another Seat</strong><div class="ovr"><select id="cmpSel" aria-label="Seat to compare"><option value="-1">Choose a seat…</option>${D.seats.map((x,k)=>k===sel?'':`<option value="${k}"${k===CMP?' selected':''}>${x.n} (${stN(x.st)})</option>`).join('')}</select></div><div id="cmpOut">${CMP>=0&&CMP!==sel?cmpHTML(sel,CMP):''}</div></div>`;
  $('cmpSel').addEventListener('change',e=>{CMP=+e.target.value;$('cmpOut').innerHTML=CMP>=0?cmpHTML(sel,CMP):'';});
  c.querySelectorAll('.simbtn').forEach(b=>b.addEventListener('click',()=>{CMP=+b.dataset.k;$('cmpSel').value=CMP;$('cmpOut').innerHTML=cmpHTML(sel,CMP);$('cmpSel').scrollIntoView({behavior:'smooth',block:'nearest'});}));
}
function table(){
  const q=$('q').value.trim().toLowerCase();
  const all=D.seats.map((s,i)=>{const inc=gOf(s),fav=R.likely[i],M=seatMargin(i),flip=fav!==inc,close=!!(M&&M.m<2),nonclassic=!!(M&&!((M.w===0&&(M.r===1||M.r===NATI))||(M.r===0&&(M.w===1||M.w===NATI))));return {i,n:s.n,st:s.st,inc,fav,pf:R.prob[i][fav],flip,close,nonclassic,fragile:dopFragile(s)};});
  if($('seatfilt')){const cnt={all:all.length,flip:all.filter(r=>r.flip).length,close:all.filter(r=>r.close).length,nonclassic:all.filter(r=>r.nonclassic).length,fragile:all.filter(r=>r.fragile).length},lbl={all:'All',flip:'Changed hands',close:'Close (<2%)',nonclassic:'Non-classic 2CP',fragile:'Fragile 2025 count'};
    $('seatfilt').querySelectorAll('button[data-f]').forEach(b=>{const f=b.dataset.f;if(lbl[f])b.textContent=`${lbl[f]} (${cnt[f]})`;});}
  const rows=all.filter(r=>(seatFilter==='all'||r[seatFilter])&&(!q||r.n.toLowerCase().includes(q)||r.st.toLowerCase().includes(q)||stN(r.st).toLowerCase().includes(q)));
  rows.sort((a,b)=>{const k=sortKey;const va=a[k],vb=b[k];return (va<vb?-1:va>vb?1:0)*sortDir;});
  $('tbody').innerHTML=rows.length?rows.map(r=>{const pr=R.prob[r.i];return `<tr data-i="${r.i}" style="cursor:pointer"><td><strong>${r.n}</strong></td><td>${stN(r.st)}</td><td><span class="pill" style="background:${col(r.inc)}">${P[r.inc].n}</span></td><td><span class="pill" style="background:${col(r.fav)}">${P[r.fav].n}</span></td><td class="num">${pct(r.pf)}</td><td class="p"><div class="minibar">${ORD.map(j=>`<i style="width:${pr[j]*100}%;background:${col(j)}"></i>`).join('')}</div></td></tr>`;}).join(''):'<tr><td colspan="6" class="status">No seats match the current filter.</td></tr>';
  $('tbody').querySelectorAll('tr[data-i]').forEach(tr=>tr.addEventListener('click',()=>{sel=+tr.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));
}
// government formation: the reader’s choice only applies in a hung parliament (no party on 76 in the central forecast)
function formOK(){
  const seats=R&&R.likeCount,csa=GI('CSA');
  if(S.greensCSA&&seats&&seats[2]>0&&seats[csa]>0){
    const pm=seats[2]>=seats[csa]?2:csa,part=pm===2?csa:2,n=seats[2]+seats[csa];
    const others=seats.filter((_,g)=>g!==2&&g!==csa);
    if(n>=Math.max(...others)&&Math.max(...others)<76)return {pm,part,n,arr:'coalition'};
  }
  return null;}
function govSides(){const c=R.likeCount;const F=formOK();
  const csa=GI('CSA'),gca=!!S.greensCSA&&csa>=0,eff=j=>(gca&&j===csa)?(c[2]+c[csa]):c[j],isGM=j=>gca&&(j===2||j===csa);
  {const OV=window.APP&&APP.govOv;if(OV!=null&&c[OV]>0&&!REPLAY){const opp=P.map((_,j)=>j).filter(j=>j!==OV&&j!==4&&!(gca&&j===2)&&!(isGM(OV)&&isGM(j))).sort((a,b)=>eff(b)-eff(a))[0];return {gov:OV,opp,cross:P.map((_,j)=>j).filter(j=>j!==OV&&j!==opp&&!(isGM(OV)&&isGM(j))&&!(isGM(opp)&&isGM(j)))};}}
  if(F){const rk=P.map((_,j)=>j).filter(j=>j!==F.pm&&!(F.arr==='coalition'&&j===F.part)&&j!==4&&!(gca&&j===2)).sort((a,b)=>eff(b)-eff(a));const opp=rk[0];return {gov:F.pm,opp,cross:P.map((_,j)=>j).filter(j=>j!==F.pm&&j!==opp&&!(F.arr==='coalition'&&j===F.part)&&!(isGM(opp)&&isGM(j))),F};}
  const rk=P.map((_,j)=>j).filter(j=>!(gca&&j===2)).sort((a,b)=>eff(b)-eff(a)||[0,1,3,2].indexOf(b)-[0,1,3,2].indexOf(a));const gov=rk[0],opp=rk[1]===4?rk[2]:rk[1];return {gov,opp,cross:P.map((_,j)=>j).filter(j=>j!==gov&&j!==opp&&!(isGM(gov)&&isGM(j))&&!(isGM(opp)&&isGM(j)))};}
const ANIM=!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
function tickTo(el,txt){if(!el)return;const m=/^(<?)(\d+)(%)$/.exec(txt),o=/^(<?)(\d+)(%)$/.exec(el.textContent);
  if(!ANIM||!m||!o||m[1]||o[1]){el.textContent=txt;return;}const a=+o[2],b=+m[2];if(a===b){el.textContent=txt;return;}
  const t0=performance.now(),run=now=>{const k=Math.min(1,(now-t0)/600),e=1-Math.pow(1-k,3);el.textContent=Math.round(a+(b-a)*e)+'%';if(k<1)requestAnimationFrame(run);else el.textContent=txt;};requestAnimationFrame(run);}
function chamber(){
  // fixed chamber of 150 places: the Speaker plus 149 seats laid along one path (government bench left to right,
  // round the curve, opposition bench right to left). Government fills from its start, opposition from its end,
  // crossbench in between, so the government can roll round the curve and the places never move.
  const c=R.likeCount.slice(), sz=11, st=14.5, gap=26, rows=5, cols=8, ARC=[8,11,13,16,19];
  // independents (and non-affiliated MPs) are never drawn as the government or the opposition, however many seats
  // they hold: they always sit on the crossbench, and the largest parties take the two benches instead
  let {gov,opp}=govSides();
  const csa=GI('CSA'),gca=!!S.greensCSA&&csa>=0,isGM=j=>gca&&(j===2||j===csa);
  {const XB=new Set([4,GI('NAFD')]),ok=j=>j>=0&&!XB.has(j),PRI=[0,1,3,2];
   const rk=P.map((_,j)=>j).filter(j=>ok(j)&&!(gca&&j===2)).sort((a,b)=>(gca&&b===csa?c[2]+c[csa]:c[b])-(gca&&a===csa?c[2]+c[csa]:c[a])||PRI.indexOf(b)-PRI.indexOf(a));
   if(!ok(gov)){gov=rk[0];if(!ok(opp)||opp===gov)opp=rk.find(j=>j!==gov&&!(isGM(gov)&&isGM(j)));}
   else if(!ok(opp))opp=rk.find(j=>j!==gov&&!(isGM(gov)&&isGM(j)));}
  const cross=P.map((_,j)=>j).filter(j=>j!==gov&&j!==opp&&!(isGM(gov)&&isGM(j))&&!(isGM(opp)&&isGM(j)));
  const govSeats=isGM(gov)?(c[2]+c[csa]):c[gov],oppSeats=isGM(opp)?(c[2]+c[csa]):c[opp];
  const govN=Math.max(0,govSeats-2), oppN=Math.max(0,oppSeats-1), crossSeats=[]; cross.forEach(j=>{for(let k=0;k<c[j];k++) crossSeats.push(j);});
  const x0=58, benchEnd=x0+cols*st+Math.floor((cols-1)/4)*5, cx=benchEnd+4, cy=gap+rows*st+30;
  const colX=k=>x0+k*st+Math.floor(k/4)*5;
  const path=[];
  for(let k=0;k<cols;k++)for(let r=0;r<rows;r++)path.push([colX(k),cy+gap+r*st]);
  const arc=[];ARC.forEach((n,r)=>{const rad=gap+sz/2+r*st;for(let i=0;i<n;i++){const t=(i+0.5)/n*Math.PI;arc.push([cx+rad*Math.sin(t)-sz/2,cy+rad*Math.cos(t)-sz/2,t,r]);}});
  arc.sort((a,b)=>a[2]-b[2]||a[3]-b[3]).forEach(p=>path.push(p));
  for(let k=cols-1;k>=0;k--)for(let r=0;r<rows;r++)path.push([colX(k),cy-gap-sz-r*st]);
  const sq=[], fills=[]; const put=(p,j)=>{sq.push(`<rect class="chs" x="${p[0].toFixed(1)}" y="${p[1].toFixed(1)}" width="${sz}" height="${sz}" rx="2"/>`);fills.push(j<0?(REPLAY?'url(#chhatch)':'var(--empty)'):col(j));};
  put([18,cy-sz/2],c[gov]>0?gov:-1);   // the Speaker comes from the governing side
  // the two leaders sit apart from their benches, facing each other across the dispatch boxes
  const tx=colX(3)+sz/2;put([tx-sz/2,cy+7],c[gov]>1?gov:-1);put([tx-sz/2,cy-7-sz],c[opp]>0?opp:-1);
  const fill=new Array(path.length).fill(-1);
  if(isGM(gov)){const gA=gov===2?Math.max(0,c[2]-2):Math.max(0,c[csa]-2),pA=gov===2?csa:2;for(let k=0;k<govN&&k<path.length;k++)fill[k]=k<gA?gov:pA;}
  else for(let k=0;k<govN&&k<path.length;k++)fill[k]=gov;
  if(isGM(opp)){const oA=opp===2?Math.max(0,c[2]-1):Math.max(0,c[csa]-1),pO=opp===2?csa:2;for(let k=0;k<oppN;k++){const q=path.length-1-k;if(q>=0&&fill[q]<0)fill[q]=k<oA?opp:pO;}}
  else for(let k=0;k<oppN;k++){const q=path.length-1-k;if(q>=0&&fill[q]<0)fill[q]=opp;}
  {const F=formOK(),pt=F?F.part:-2;crossSeats.sort((a,b)=>(b===pt)-(a===pt)||ORD.indexOf(a)-ORD.indexOf(b));}
  let q=govN; crossSeats.forEach(j=>{while(q<path.length&&fill[q]>=0)q++; if(q<path.length)fill[q++]=j;});
  path.forEach((p,k)=>put(p,fill[k]));
  // who sits where: frontbenchers along the front row nearest the Speaker and the table (leaders first), backbenchers behind by state
  const seatAt=new Array(path.length+3).fill(-1);
  {const NB=40,PL=path.length,STO=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];
   // as in the real chamber, the leaders face each other across the dispatch boxes at the middle of the table, the frontbench spreading out from them on both sides
   // the front two rows fill outwards from the dispatch box; the back three rows fill column by column away from the Speaker, so a party bloc (the Nationals) ends up seated together
   const CO=[3,4,2,5,1,6,0,7],bp=(r,k)=>r<2?r*100+CO.indexOf(k):200+k*10+r,posPri=(q,j)=>{if(q<NB)return bp(q%5,Math.floor(q/5));if(q>=PL-NB){const o=q-(PL-NB);return bp(o%5,cols-1-Math.floor(o/5));}return 1000+(j===opp?PL-q:q);};
   const LDRS=new Set(Object.values(S.ldr||{}));
   // who leads in the House when the party leader is not there (a senator, or lost their seat): deputies and the party’s senior MP
   const HDEP=new Set(['Richard Marles','Andrew Hastie','Barnaby Joyce','Darren Chester','Allegra Spender','Bob Katter','Rebekha Sharkie','Elizabeth Watson-Brown']);
   const rankOf=i=>{const s=D.seats[i],mn=HELDBY[s.n]||s.mem||'',holds=R.likely[i]===gOf(s);
     if(holds){if(S.ldr&&S.ldr[P[R.likely[i]].n]===mn)return -2;if(LDRS.has(mn))return -1;if(HDEP.has(mn))return -0.5;let k=CABINET.findIndex(r=>r[0]===mn);if(k>=0)return k;k=SHADOW.findIndex(r=>r[0]===mn);if(k>=0)return k;}
     // backbench: Coalition MPs sit by party (Liberal, CLP, LNP, then the Nationals as one block), everyone else by state
     const sub=coaSub(s,R.likely[i],R.base[i]),sk=sub?(R.likely[i]===1&&(sub==='NAT'||(holds&&isNationalsMember(mn)))?4:['LIB','CLP','LNP','NAT'].indexOf(sub)):0;
     return 100+sk*2000+STO.indexOf(s.st)*200+(holds?0:100);};
   const done=i=>!REPLAY||REPLAY.done.has(i);
   const mine=j=>D.seats.map((_,i)=>i).filter(i=>R.likely[i]===j&&done(i)).sort((a,b)=>rankOf(a)-rankOf(b)||D.seats[a].n.localeCompare(D.seats[b].n));
   const groups=[...new Set(fill.filter(j=>j>=0))];
   groups.forEach(j=>{let ss=mine(j);
     if(j===gov&&ss.length){let sp=ss.findIndex(i=>D.seats[i].n==='Oxley');if(sp<0)sp=ss.length-1;seatAt[0]=ss[sp];ss.splice(sp,1);}
     if((j===gov||j===opp)&&ss.length)seatAt[j===gov?1:2]=ss.shift();
     const qs=fill.map((f,q)=>f===j?q:-1).filter(q=>q>=0).sort((a,b)=>posPri(a,j)-posPri(b,j));
     qs.forEach((q,k)=>{seatAt[q+3]=ss[k]!=null?ss[k]:-1;});});}
  const rowsA=ARC.length;
  const W=cx+gap+rowsA*st+10, H=cy*2;
  const lbl=(t,x,y,a)=>`<text x="${x}" y="${y}" font-size="11" fill="currentColor" font-family="var(--body)"${a?` text-anchor="${a}"`:''}>${t}</text>`;
  $('chamber').setAttribute('viewBox',`0 0 ${Math.max(W,300).toFixed(0)} ${H.toFixed(0)}`);
  const ch=$('chamber');
  if(!ch.querySelector('#chseats')){ch.innerHTML=`<defs><pattern id="chhatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="4" height="4" style="fill:var(--empty)"/><line x1="0" y1="0" x2="0" y2="4" style="stroke:var(--muted);stroke-width:1.6;stroke-opacity:.45"/></pattern></defs><g id="chseats">${sq.join('')}</g><g id="chlab"></g>`;}
  const rects=ch.querySelectorAll('#chseats rect'), prev=ch._fills||[];
  rects.forEach((el,k)=>{el.dataset.i=seatAt[k];});
  const natRoom=i=>{const s=D.seats[i];return coaSub(s,1,R.base[i])==='NAT'||(gOf(s)===1&&isNationalsMember(HELDBY[s.n]||s.mem||''));};
  // Nationals sitting within the Coalition: a darker shade of the Coalition colour so the party room shows
  seatAt.forEach((i,k)=>{if(i>=0&&R.likely[i]===1&&fills[k]===col(1)&&natRoom(i))fills[k]=`color-mix(in srgb,${col(1)} 62%,#000)`;});
  if(!ch._wired){ch._wired=1;const hide=()=>{$('chtip').hidden=true;};
    // a fingertip is wider than a seat: take the seat under the tap, or the nearest one within reach
    const seatAt2=e=>{const el=e.target;if(el&&el.tagName==='rect'&&el.dataset&&el.dataset.i>=0)return +el.dataset.i;let best=-1,bd=18*18;ch.querySelectorAll('#chseats rect').forEach(r=>{const q=r.getBoundingClientRect(),dx=e.clientX-(q.left+q.width/2),dy=e.clientY-(q.top+q.height/2),d=dx*dx+dy*dy;if(d<bd){bd=d;best=+r.dataset.i;}});return best;};
    ch.addEventListener('pointermove',e=>{if(e.pointerType&&e.pointerType!=='mouse')return;const i=e.target.tagName==='rect'&&e.target.dataset?+e.target.dataset.i:-1;if(i>=0)showTip(i,e.clientX,e.clientY,'chtip','chwrap');else hide();});
    ch.addEventListener('pointerleave',e=>{if(!e.pointerType||e.pointerType==='mouse')hide();});
    ch.addEventListener('click',e=>{const i=seatAt2(e);if(i>=0){CHMINI=i;sel=i;render();if(e.pointerType!=='mouse'){showTip(i,e.clientX,e.clientY,'chtip','chwrap');clearTimeout(window._ct);window._ct=setTimeout(hide,4000);}}});}
  rects.forEach((el,k)=>{const f=fills[k];if(prev[k]!==f){el.style.transitionDelay=(ANIM&&prev.length?Math.min(k*4,500):0)+'ms';el.style.fill=f;}});
  ch._fills=fills;
  if(HLG!=null){rects.forEach(e=>e.classList.toggle('hlon',e.dataset.i>=0&&hlMatch(+e.dataset.i)));ch.classList.add('hl');}else ch.classList.remove('hl');
  const tw=st*4.6;
  ch.querySelector('#chlab').innerHTML=`<g class="chtable" aria-hidden="true"><rect x="${(tx-tw/2).toFixed(1)}" y="${cy-4}" width="${tw.toFixed(1)}" height="8" rx="1"/><rect class="dbx" x="${tx-6}" y="${cy-3}" width="12" height="2"/><rect class="dbx" x="${tx-6}" y="${cy+1}" width="12" height="2"/></g>`+lbl('Speaker',23,cy+22,'middle')
    +lbl(c[gov]>0?'Government: '+P[gov].n+' '+c[gov]:'Government',x0,cy+gap+rows*st+14)+lbl(c[opp]>0?'Opposition: '+P[opp].n+' '+c[opp]:'Opposition',x0,cy-gap-rows*st-6)
    +lbl('Crossbench '+crossSeats.length,cx+gap+rowsA*st+6,cy+4,'start');
  $('chamber').setAttribute('viewBox',`0 0 ${(cx+gap+rowsA*st+86).toFixed(0)} ${H.toFixed(0)}`);
  $('chamber').setAttribute('aria-label',`House of Representatives seating chart: ${P.map((_,j)=>[c[j],j]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).map(([v,j])=>P[j].n+' '+v).join(', ')}. Government: ${P[gov].n}; Opposition: ${P[opp].n}.`);
  $('chamber-view').textContent = REPLAY ? 'House Seats Called on Election Night' : 'Winner of Each House Seat Count';
  if(REPLAY){const n=c.reduce((x,y)=>x+y,0);$('chamcap').textContent=`Live count: ${n} of 150 seats called`;$('lede').textContent=n===0?'Polls have closed. The count begins':c[gov]>=76?`${P[gov].n} wins: ${c[gov]} seats and counting`:`${P[gov].n} leads: ${c[gov]} of ${n} seats called`;return;}
  $('chamcap').textContent=(c[gov]>=76?P[gov].n+' majority':'No party reaches 76')+' in the central forecast';
  {const n=P[gov].n, s=c[gov], o=P[opp].n, so=c[opp];
   $('lede').textContent = s>=100 ? `${n} landslide: ${s} of 150 seats`
     : s>=76 ? (gov===0 ? `Labor returned with ${s} seats` : `${n} sweeps to power with ${s} seats`)
     : s>=70 ? `Hung parliament: ${n} ${76-s} short of a majority on ${s}`
     : `Hung parliament: ${n} largest party on ${s}, ${o} ${so}, crossbench holds the balance`;}
}
function hexPts(x,y,r){let p='';for(let i=0;i<6;i++){const a=Math.PI/180*(60*i-30);p+=(x+r*Math.cos(a)).toFixed(1)+','+(y+r*Math.sin(a)).toFixed(1)+' ';}return p;}
let VB=null, mapBuilt=false;
function showTip(i,x,y,tid,bid){const tip=$(tid||'maptip'),s=D.seats[i],w=R.likely[i],box=$(bid||'map').getBoundingClientRect();
  const extra=MM==='win'?'':MM==='tswing'?`<br>Two-party swing: <b>${(()=>{const v=mapVal(i);return (v>=0?'+':'−')+Math.abs(v).toFixed(1)+' to '+(v>=0?'Labor':'the Coalition');})()}</b> (2025: Labor ${(s.b2*100).toFixed(1)})`:MM==='chance'?`<br>${P[MP].n}: ${pct(R.prob[i][MP])} chance`:MM==='share'?`<br>${P[MP].n}: ${mapVal(i).toFixed(1)}% first preferences`:`<br>${P[MP].n}: ${(mapVal(i)>0?'+':'')+mapVal(i).toFixed(1)} pts since 2025`;
  const mn=HELDBY[s.n]||s.mem||'', mp=phOf(mn);
  const tv=TPPS?TPPS[i]*100:null, tn=g=>g===1&&SPLIT?'Liberal–National':P[g].n;
  const M=seatMargin(i), wv=M?50+M.m:null, b=R.base[i];
  const tpl=R.likely[i]!==R.margin[i].w?'<div class="ttpp">Manual seat call</div>':!M?'':`<div class="ttpp"><div class="ttl">Forecast two-candidate preferred</div><div class="tbar"><span style="width:${wv.toFixed(1)}%;background:${mapCol(s,M.w,b)}"></span><span style="width:${(50-M.m).toFixed(1)}%;background:${mapCol(s,M.r,b)}"></span></div><div class="tnum"><span><b style="color:${mapCol(s,M.w,b)}">${wv.toFixed(1)}</b> ${mapName(s,M.w,b)}</span><span>${mapName(s,M.r,b)} <b style="color:${mapCol(s,M.r,b)}">${(50-M.m).toFixed(1)}</b></span></div></div>`;
  const ini=mn.replace(/'/g,'').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2);
  // a named candidate (e.g. a former leader running here): shown under the sitting member, with a badge if they win
  const nc=(S.cand||{})[s.n],ncH=nc&&nc.n?(()=>{const pic=phOf(nc.n),won=w===nc.g||(nc.g===1&&(w===1||w===NATI)),pty=nc.g===1?(coaSub(s,1,null)==='NAT'?'National':s.st==='QLD'?'LNP':s.st==='NT'?'CLP':'Liberal'):P[nc.g].n;
    return `<div class="tiphead tcand"><div class="tpic" style="border-bottom-color:${mapCol(s,nc.g)}">${pic?`<img src="${pic}" alt="">`:''}</div><div>${won?'<span class="wonb">WON SEAT</span>':'<span class="status" style="margin:0">Candidate</span>'}<div>${nc.n}${facOf(nc.n)?' ('+FACN[FAC[nc.n]][0]+')':''} · <span style="color:${mapCol(s,nc.g)};font-weight:700">${pty}</span></div></div></div>`;})():'';
  tip.innerHTML=`<div class="tiphead"><div class="tpic" style="border-bottom-color:${mapCol(s,gOf(s))}">${mp?`<img src="${mp}" alt="">`:`<span>${ini||'?'}</span>`}</div><div><b>${s.n}</b><span class="status" style="margin:0">${stN(s.st)} · ${rgN(s.rg)}</span><div>${mn?mn+(facOf(mn)?' ('+FACN[FAC[mn]][0]+')':'')+' · ':''}<span style="color:${mapCol(s,gOf(s))};font-weight:700">${mapName(s,gOf(s))}</span>${SINCE[mn]?`<span class="status tsince">Member ${heldTxt(mn)}</span>`:''}</div></div></div>${ncH}${(()=>{const g0=gOf(s),ch=mapName(s,g0)!==mapName(s,w,R.base[i]);return `<div class="tchg${ch?' gain':''}"><span class="tch" style="--c:${mapCol(s,g0)}"><small>${isLaborSplit()?'Before election':'2025'}</small>${mapName(s,g0)}</span><span class="tarr" aria-hidden="true">→</span><span class="tch" style="--c:${mapCol(s,w,R.base[i])}"><small>2028</small>${mapName(s,w,R.base[i])}</span><em>${ch?'Gain':'Hold'}</em></div>`;})()}<div class="tfc"><i style="background:${mapCol(s,w,R.base[i])}"></i>Forecast: <b style="display:inline">${mapName(s,w,R.base[i])}</b> ${pct(R.prob[i][w])}${MM==='tpp'?'':extra}</div>${tpl}`;
  tip.hidden=false;const tw=tip.offsetWidth,th=tip.offsetHeight;let lx=x-box.left+14,ly=y-box.top+14;if(lx+tw>box.width-4)lx=x-box.left-tw-14;if(ly+th>box.height-4)ly=y-box.top-th-14;tip.style.left=Math.max(4,lx)+'px';tip.style.top=Math.max(4,ly)+'px';}
function buildMap(){
  const svg=$('mapsvg'); const ns='http://www.w3.org/2000/svg';
  let h='';
  if(GEO.real){ // AEC boundaries: each seat drawn with its own border
    h+=GEO.qmask?`<defs><clipPath id="qclip"><path d="${GEO.qmask}"/></clipPath></defs>`:'';
    const qc=n=>(GEO.qseats||[]).includes(n)?' clip-path="url(#qclip)"':'';
    h+='<g id="cellsg">'+D.seats.map((s,i)=>`<path class="cell rcell" data-i="${i}"${qc(s.n)} d="${GEO.cells[s.n].d}"><title>${s.n}</title></path>`).join('')+'<g id="selg"></g></g>';
  } else {
    const landD=GEO.land.join(' ');
    h+=`<defs><clipPath id="landclip"><path d="${landD}"/></clipPath></defs><path class="land" d="${landD}"/>`;
    h+='<g clip-path="url(#landclip)">'+D.seats.map((s,i)=>`<path class="cell" data-i="${i}" d="${GEO.cells[s.n].d}"><title>${s.n}</title></path>`).join('');
    h+=`<path class="bord" d="${GEO.borders||''}"/><g id="selg"></g></g>`;
    h+=(GEO.water||[]).map(d=>`<path class="water" d="${d}"/>`).join('');
    h+=`<path class="coast" d="${landD}"/>`;
  }
  if(GEO.hex){h=h.replace('<g id="selg"></g></g>',`<path class="hbord" d="${GEO.hbord}"/><g id="selg"></g></g>`);
    h+='<g id="hexst" aria-hidden="true">'+Object.entries(GEO.lab).map(([k,[x,y]])=>`<text class="hstate" x="${x}" y="${y}">${k}</text>`).join('')+'</g>';}
  h+='<g id="maplabs">'+D.seats.map((s,i)=>{const c=GEO.cells[s.n];return `<text class="mlab" data-i="${i}" x="${c.c[0]}" y="${c.c[1]}">${s.n}</text>`;}).join('')+'</g>';
  svg.innerHTML=h; svg.classList.toggle('hexmode',!!GEO.hex); VB=[0,0,GEO.w,GEO.h]; setVB(); mapBuilt=true;
  if(buildMap.wired){buildChips();return;} buildMap.wired=true;
  // pan and zoom
  const pts=new Map(); let moved=0, start=null;
  const scale=()=>svg.clientWidth/VB[2];
  const toSvg=(cx,cy)=>{const r=svg.getBoundingClientRect();return [VB[0]+(cx-r.left)/scale(),VB[1]+(cy-r.top)/scale()];};
  const zoomAt=(f,cx,cy)=>{const [x,y]=toSvg(cx,cy);const nw=Math.min(GEO.w*1.05,Math.max(GEO.w/60,VB[2]/f));const k=nw/VB[2];VB=[x-(x-VB[0])*k,y-(y-VB[1])*k,nw,VB[3]*k];setVB();};
  svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.25:0.8,e.clientX,e.clientY);},{passive:false});
  svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;start=[e.clientX,e.clientY];});
  svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;const prev=pts.get(e.pointerId);
    if(pts.size===1){const dx=e.clientX-prev[0],dy=e.clientY-prev[1];moved+=Math.abs(dx)+Math.abs(dy);VB[0]-=dx/scale();VB[1]-=dy/scale();setVB();}
    else if(pts.size===2){const [o]=[...pts.entries()].filter(([k])=>k!==e.pointerId);const d0=Math.hypot(prev[0]-o[1][0],prev[1]-o[1][1]),d1=Math.hypot(e.clientX-o[1][0],e.clientY-o[1][1]);
      if(d0>0) zoomAt(d1/d0,(e.clientX+o[1][0])/2,(e.clientY+o[1][1])/2); moved+=10;}
    pts.set(e.pointerId,[e.clientX,e.clientY]);});
  const end=e=>{if(pts.has(e.pointerId)&&pts.size===1&&moved<6){const el=document.elementFromPoint(e.clientX,e.clientY);const i=el&&el.dataset?el.dataset.i:null;if(REPLAY&&!(window.APP&&APP.noWhatIf)&&i!=null&&el.classList.contains('cell')){whatIf(+i,e.clientX,e.clientY);pts.delete(e.pointerId);return;}if(i!=null&&i!==undefined&&el.classList.contains('cell')&&sel===+i){sel=null;$('maptip').hidden=true;render();}else if(i!=null&&i!==undefined&&el.classList.contains('cell')){sel=+i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});if(e.pointerType!=='mouse'){showTip(sel,e.clientX,e.clientY);clearTimeout(window._tt);window._tt=setTimeout(()=>$('maptip').hidden=true,2500);}}}pts.delete(e.pointerId);};
  svg.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||pts.size)return;const el=e.target;if(el.classList&&el.classList.contains('cell'))showTip(+el.dataset.i,e.clientX,e.clientY);else $('maptip').hidden=true;});
  svg.addEventListener('pointerleave',()=>{$('maptip').hidden=true;});
  $('mparty').innerHTML=[0,1,2,3,4,...MINOR].filter(j=>DATA.prim25[j]>0).map(j=>`<option value="${j}">${P[j].n}</option>`).join('');$('mparty').value=MP;
  $('mmode').addEventListener('change',e=>{MM=e.target.value;drawMap();});$('mparty').addEventListener('change',e=>{MP=+e.target.value;drawMap();});
  svg.addEventListener('pointerup',end); svg.addEventListener('pointercancel',e=>pts.delete(e.pointerId));
  svg.addEventListener('dblclick',e=>zoomAt(2,e.clientX,e.clientY));
  $('zin').addEventListener('click',()=>{const r=svg.getBoundingClientRect();zoomAt(1.6,r.left+r.width/2,r.top+r.height/2);});
  $('zout').addEventListener('click',()=>{const r=svg.getBoundingClientRect();zoomAt(1/1.6,r.left+r.width/2,r.top+r.height/2);});
  buildChips();
}
function buildChips(){const svg=$('mapsvg');
  // regional quick links: the box around a group of seats, padded and fitted to the map’s shape
  const fit=box=>{const asp=svg.clientHeight/svg.clientWidth||GEO.h/GEO.w;let [x0,y0,w,h]=box;const pad=0.08;x0-=w*pad;y0-=h*pad;w*=1+2*pad;h*=1+2*pad;
    const cxv=x0+w/2,cyv=y0+h/2;if(h/w<asp)h=w*asp;else w=h/asp;VB=[cxv-w/2,cyv-h/2,w,h];setVB();};
  const boxOf=names=>{let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;names.forEach(n=>{const i=D.seats.findIndex(s=>s.n===n);if(i<0)return;const b=svg.querySelector(`.cell[data-i="${i}"]`).getBBox();x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height);});return [x0,y0,x1-x0,y1-y0];};
  const regs=Object.entries(REGIONS).filter(([,ns])=>ns.some(n=>GEO.cells[n]));
  const place=$('map-place');
  place.innerHTML='<option value="">City or region…</option><option value="national">All Australia</option>'
    + '<optgroup label="Cities">'+Object.keys(GEO.views).map(v=>`<option value="city:${v}">${v}</option>`).join('')+'</optgroup>'
    + '<optgroup label="Regions">'+regs.map(([r])=>`<option value="region:${r}">${r}</option>`).join('')+'</optgroup>';
  place.onchange=()=>{
    const choice=place.value;
    if(choice==='national'){VB=[0,0,GEO.w,GEO.h];setVB();}
    else if(choice.startsWith('city:'))fit(GEO.views[choice.slice(5)]);
    else if(choice.startsWith('region:'))fit(boxOf(REGIONS[choice.slice(7)]));
    place.selectedIndex=0;
  };
  MAPZOOM=(name)=>{let [x,y,w,h]=boxOf([name]);const m=Math.max(w,h,GEO.w*(GEO.hex?0.3:0.05));fit([x+w/2-m/2,y+h/2-m/2,m,m]);};
  // atlas-style inset maps of the four biggest cities (they mirror the main map’s colours)
  const INS=['Sydney','Melbourne','Brisbane','Perth'].filter(c=>GEO.views[c]);
  // each inset holds its own copy of the seats in view, so borders and hatching are drawn at the inset’s own scale
  const inView=(d,v)=>{const m=d.match(/-?\d+(\.\d+)?/g);if(!m)return false;let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;for(let k=0;k+1<m.length;k+=2){const x=+m[k],y=+m[k+1];if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y;}return x1>=v[0]&&x0<=v[0]+v[2]&&y1>=v[1]&&y0<=v[1]+v[3];};
  $('insets').innerHTML=INS.map(c=>{const v=GEO.views[c],sw=(v[2]/300).toFixed(4);return `<button type="button" class="inset" data-v="${c}" aria-label="Zoom the map to ${c}"><svg viewBox="${v.map(n=>n.toFixed(2)).join(' ')}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" data-k="${c}" data-sz="${(6*v[2]/300).toFixed(4)}"><defs></defs><g class="insg" style="stroke:var(--panel);stroke-width:${sw};stroke-linejoin:round">${D.seats.map((s,i)=>GEO.cells[s.n]&&inView(GEO.cells[s.n].d,v)?`<path class="icell" data-i="${i}" d="${GEO.cells[s.n].d}"/>`:'').join('')}</g></svg><span>${c}</span></button>`;}).join('');
  INSET_SYNC=syncInsets;syncInsets();
  $('insets').querySelectorAll('.inset').forEach(b=>b.addEventListener('click',()=>{const v=GEO.views[b.dataset.v];fit([v[0]+v[2]*0.08,v[1]+v[3]*0.08,v[2]*0.84,v[3]*0.84]);$('h-map').scrollIntoView({behavior:'smooth',block:'start'});}));
}
let MAPZOOM=null;
var INSET_SYNC;
// copy the main map’s fills into the city insets; hatching gets inset-sized stripes
function syncInsets(){const box=$('insets');if(!box)return;const main=$('mapsvg');if(!main)return;const fills={};main.querySelectorAll('.cell').forEach(e=>{fills[e.dataset.i]=[e.style.fill,e.style.fillOpacity];});
  box.querySelectorAll('svg[data-k]').forEach(sv=>{const defs=sv.querySelector('defs'),sz=sv.dataset.sz;
    sv.querySelectorAll('.icell').forEach(p=>{const f=fills[p.dataset.i];if(!f)return;let fill=f[0]||'';const m=fill.match(/url\(["']?#([\w-]+)["']?\)/);
      if(m){const id=m[1]+'_'+sv.dataset.k;if(!defs.querySelector('#'+id)){const src=main.querySelector('#'+m[1]);if(src){const pt=src.cloneNode(true);pt.id=id;pt.setAttribute('width',sz);pt.setAttribute('height',sz);const r=pt.querySelector('rect');if(r){r.setAttribute('width',sz);r.setAttribute('height',sz);}const l=pt.querySelector('line');if(l){l.setAttribute('y2',sz);l.style.strokeWidth=(sz*0.45).toFixed(4);}defs.appendChild(pt);}}fill=`url(#${id})`;}
      if(p._f!==fill+f[1]){p._f=fill+f[1];p.style.fill=fill;p.style.fillOpacity=f[1]||'1';}});});}
const REGIONS={'Western Sydney':['Blaxland','Chifley','Fowler','Greenway','Lindsay','Macarthur','McMahon','Parramatta','Werriwa','Mitchell'],
  'Central Coast and Hunter':['Robertson','Dobell','Shortland','Newcastle','Paterson','Hunter'],
  'Outer Melbourne':['Hawke','Lalor','Gorton','Fraser','Calwell','Scullin','McEwen','Holt','Bruce','La Trobe','Casey','Dunkley','Aston'],
  'Geelong and the Surf Coast':['Corio','Corangamite'],
  'South-east Queensland':['Brisbane','Griffith','Ryan','Lilley','Dickson','Petrie','Longman','Fisher','Fairfax','Bonner','Bowman','Forde','Rankin','Oxley','Moreton','Blair','Fadden','Moncrieff','McPherson','Wright'],
  'Perth outer suburbs':['Hasluck','Bullwinkel','Canning','Pearce','Burt'],
  'Tasmania':['Bass','Braddon','Clark','Franklin','Lyons']};
function setVB(){
  const svg=$('mapsvg'); svg.setAttribute('viewBox',VB.map(v=>v.toFixed(2)).join(' '));
  const sc=(svg.clientWidth||800)/VB[2];
  svg.style.setProperty('--fs',(11/sc).toFixed(3)+'px'); svg.style.setProperty('--sw',(1/sc).toFixed(3)+'px');
  svg.querySelectorAll('.mlab').forEach(t=>{const n=D.seats[+t.dataset.i].n,c=GEO.cells[n];
    if(GEO.hex){const full=c.w*sc>n.length*6.2*Math.min(1.6,Math.max(1,sc*0.9));const ab=n.replace(/^(Mc|Mac)/,'$1').slice(0,3);t.textContent=full?n:ab;t.style.display=c.w*sc>22?'':'none';}
    else t.style.display=c.w*sc>Math.max(30,n.length*6.2)?'':'none';});
  svg.classList.toggle('zoomed',VB[2]<GEO.w*0.98);
}
const grpV=(v,s)=>{const g=new Array(NG).fill(0),cg=s?cgFor(s):DATA.colG;v.forEach((x,j)=>g[cg[j]]+=x);return g;};
let MM='win', MP=3, TSW=null;
function mapVal(i){const s=D.seats[i];
  if(MM==='tpp')return seatMargin(i).m;
  if(MM==='tswing'){if(!TSW)TSW=tppSeats(0,1);return TSW[i]*100-s.b2*100;}
  if(MM==='chance')return R.prob[i][MP];
  if(MM==='share')return grpV(R.base[i],s)[MP];
  if(MM==='swing')return grpV(R.base[i],s)[MP]-grpV(s.b,s)[MP];
  return null;}
// diagonal hatching for seats still counting (party colour = who leads) or not yet reporting (grey)
function hatch(c,blank){const svg=$('mapsvg');let d=svg.querySelector('#hatchdefs');if(!d){d=document.createElementNS('http://www.w3.org/2000/svg','defs');d.id='hatchdefs';svg.prepend(d);}
  const id='hp'+[...(c+(blank?'b':''))].reduce((a,ch)=>(a*31+ch.charCodeAt(0))>>>0,7).toString(36),sz=(6*VB[2]/GEO.w).toFixed(3);
  let pt=d.querySelector('#'+id);if(!pt){pt=document.createElementNS('http://www.w3.org/2000/svg','pattern');pt.id=id;pt.setAttribute('patternUnits','userSpaceOnUse');pt.setAttribute('patternTransform','rotate(45)');
    pt.innerHTML=`<rect width="10" height="10" style="fill:${blank?'var(--empty)':c};fill-opacity:${blank?1:0.28}"/><line x1="0" y1="0" x2="0" y2="10" style="stroke:${c};stroke-opacity:${blank?0.35:1}"/>`;d.appendChild(pt);}
  if(pt.getAttribute('width')!==sz){pt.setAttribute('width',sz);pt.setAttribute('height',sz);const r=pt.querySelector('rect');r.setAttribute('width',sz);r.setAttribute('height',sz);const l=pt.querySelector('line');l.setAttribute('y2',sz);l.style.strokeWidth=(sz*0.45).toFixed(3);}
  return `url(#${id})`;}
// the map legend: hover or tap a party to light up every seat it holds
let HLG=null,RIPPLE=0;
function hlMatch(i){const w=REPLAY?(REPLAY.done.has(i)?REPLAY.R0.likely[i]:REPLAY.lead.get(i)):R.likely[i];if(w==null)return false;return w===HLG||(HLG===1&&!SPLIT&&w===NATI);}
// one party picked in the legend: every other seat greys out on the map and the seating chart.
// A tap or click pins the choice; hover and keyboard focus only preview it while nothing is pinned.
let HLPIN=null;
function setHL(g){HLG=g;$('mapsvg').querySelectorAll('.cell').forEach(e=>e.classList.toggle('hlon',g!=null&&hlMatch(+e.dataset.i)));$('mapsvg').classList.toggle('hl',g!=null);
  const ch=$('chamber');if(ch){ch.querySelectorAll('#chseats rect').forEach(e=>e.classList.toggle('hlon',g!=null&&e.dataset.i>=0&&hlMatch(+e.dataset.i)));ch.classList.toggle('hl',g!=null);}
  document.querySelectorAll('#legend [data-g]').forEach(x=>{const on=g!=null&&+x.dataset.g===g;x.classList.toggle('on',on);x.setAttribute('aria-pressed',HLPIN!=null&&on);});
  const lg=$('legend');if(lg)lg.classList.toggle('pinned',HLPIN!=null);}
{const lg=$('legend');if(lg){const fine=()=>matchMedia('(hover:hover)').matches;
  lg.addEventListener('mouseover',e=>{if(HLPIN!=null||!fine())return;const x=e.target.closest('[data-g]');if(x)setHL(+x.dataset.g);});
  lg.addEventListener('mouseleave',()=>{if(HLPIN==null)setHL(null);});
  lg.addEventListener('focusin',e=>{if(HLPIN!=null)return;const x=e.target.closest('[data-g]');if(x&&e.target.matches(':focus-visible'))setHL(+x.dataset.g);});
  lg.addEventListener('focusout',()=>{if(HLPIN==null)setHL(null);});
  lg.addEventListener('click',e=>{if(e.target.closest('.infotip'))return;const x=e.target.closest('[data-g]');if(!x)return;const g=+x.dataset.g;HLPIN=HLPIN===g?null:g;setHL(HLPIN);});
  lg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;if(e.target.closest('.infotip'))return;const x=e.target.closest('[data-g]');if(!x)return;e.preventDefault();x.click();});}}
// a ring spreads across the map when a run with events lands
function mapRipple(){if(!ANIM)return;const m=$('map');if(!m)return;const r=document.createElement('span');r.className='map-ripple';r.setAttribute('aria-hidden','true');r.innerHTML='<i></i><i></i><i></i>';m.appendChild(r);setTimeout(()=>r.remove(),2200);}
function drawMap(){
  if(!mapBuilt) buildMap();
  TPPT=tppTeams(); TPPS=tppSeats(TPPT[0],TPPT[1]); TSW=null;
  const vals=D.seats.map((_,i)=>mapVal(i)), mx=MM==='win'?1:Math.max(1e-9,...vals.map(v=>Math.abs(v)));
  $('mapsvg').querySelectorAll('.cell').forEach(e=>{const i=+e.dataset.i;
    if(REPLAY&&!REPLAY.done.has(i)){const l=REPLAY.lead.get(i);e.style.fill=hatch(l==null?'var(--muted)':mapCol(D.seats[i],l,R.base[i]),l==null);e.style.fillOpacity='1';}
    else if(MM==='win'||REPLAY){const w=R.likely[i],p=R.prob[i][w];e.style.fill=mapCol(D.seats[i],w,R.base[i]);e.style.fillOpacity=REPLAY?'1':(0.3+0.7*p).toFixed(2);}
    else if(MM==='tswing'){const v=vals[i];e.style.fill=v>=0?col(0):col(1);e.style.fillOpacity=(0.08+0.92*Math.min(1,Math.abs(v)/15)).toFixed(2);}
    else if(MM==='tpp'){const M=seatMargin(i),v=vals[i];e.style.fill=M?mapCol(D.seats[i],M.w,R.base[i]):'var(--empty)';e.style.fillOpacity=(0.12+0.88*Math.min(1,v/15)).toFixed(2);}
    else{const v=vals[i],k=MM==='chance'?v:Math.abs(v)/mx;e.style.fill=MM==='swing'&&v<0?'var(--muted)':col(MP);e.style.fillOpacity=(0.06+0.94*k).toFixed(2);}
    e.classList.toggle('sel',sel===i);e.classList.toggle('doubt',!!(REPLAY&&!REPLAY.done.has(i)&&REPLAY.lead.has(i)&&REPLAY.plan[i]&&REPLAY.plan[i].m<1.5));e.classList.toggle('hlon',HLG!=null&&hlMatch(i));});
  $('mapsvg').classList.toggle('hl',HLG!=null);
  if(INSET_SYNC)INSET_SYNC();
  if(RIPPLE){RIPPLE=0;mapRipple();}
  $('mparty').hidden=MM==='win'||MM==='tpp'||MM==='tswing';
  const tn=g=>g===1&&SPLIT?'Liberal–National':P[g].n;
  const ckey=' <span class="ckey">'+['LIB','NAT','LNP','CLP'].map(k=>`<span><i style="background:${COASUB[k][1]}"></i>${COASUB[k][0]}</span>`).join('')+'</span>';
  $('mapkey').innerHTML=MM==='tswing'?`Swing in the Labor v Coalition two-party vote since 2025, seat by seat. Red = towards Labor, blue = towards the Coalition; solid = 15+ points. National swing: ${(()=>{let v=0,W=0;D.seats.forEach((s,i)=>{v+=(mapVal(i))*s.fv;W+=s.fv;});v/=W;return (v>=0?'+':'−')+Math.abs(v).toFixed(1)+' to '+(v>=0?'Labor':'the Coalition');})()}.`:MM==='tpp'?`Forecast two-candidate preferred in each seat: the two finalists in the seat count. Colour = who leads; solid = 15+ points clear, pale = close to 50–50.${ckey}`:MM==='win'?'Colour = forecast winner; paler = less certain. The Coalition is shown by state party:'+ckey:MM==='chance'?`Darker = higher chance ${P[MP].n} wins the seat (pale = near 0%, solid = 100%).`
    :MM==='share'?`Darker = higher ${P[MP].n} first-preference vote (solid = ${mx.toFixed(1)}%, the highest seat).`
    :`Coloured = ${P[MP].n} up since 2025, grey = down; darker = bigger change (solid = ${mx.toFixed(1)} points).`;
  {const g=$('selg'); if(g) g.innerHTML=sel!=null&&sel>=0?`<path class="selo"${(GEO.qseats||[]).includes(D.seats[sel].n)?' clip-path="url(#qclip)"':''} d="${GEO.cells[D.seats[sel].n].d}"/>`:'';}
}
const fmt1=v=>(v*100).toFixed(1);
function referencePrimaries(s){return window.LABOR_SPLIT.referencePrimaries(s);}
function natCentral(){const t=new Array(NG).fill(0);let W=0;D.seats.forEach((s,i)=>{const b=R.base[i],cg=cgFor(s);W+=s.fv;b.forEach((v,j)=>t[cg[j]]+=v*s.fv);});return t.map(v=>v/W/100);}
// did Matt Canavan win Capricornia? (he runs there for the Nationals/LNP)
function canCap(){const i=D.seats.findIndex(x=>x.n==='Capricornia');if(i<0)return true;const w=R.likely[i];return w===1||w===NATI;}
function article(){
  const editable=S;
  S=(REPLAY?.R0 || R).scenarioState || editable;
  try { renderArticle(); } finally { S=editable; }
}
function renderArticle(){
  const nat=natCentral(), c=R.likeCount, order=ORD.slice().filter(j=>j<5||R.dist[j].p95>0||c[j]>0).sort((a,b)=>REPLAY?(c[b]-c[a]||DATA.current[b]-DATA.current[a]):(R.dist[b].med-R.dist[a].med||c[b]-c[a]||b-a));
  const alliance=!!S.greensCSA,allianceGroup=GI('CSA');
  const allianceColour=`color-mix(in srgb,${col(2)} 50%,${col(allianceGroup)})`;
  const boxBrand=j=>S.historicalYear?null:majorBrand(j);
  const boxParty=j=>boxBrand(j)?.[1]||P[j].n;
  const senateParty=i=>boxBrand(S2.groups[i].h)?.[1]||S2.groups[i].n;
  const boxCount=j=>alliance&&j===allianceGroup?c[2]+c[j]:c[j];
  const boxCurrent=j=>alliance&&j===allianceGroup?DATA.current[2]+DATA.current[j]:DATA.current[j];
  const boxVote=(values,j)=>values[j]+(alliance&&j===allianceGroup?values[2]:0);
  const boxOrder=laborAdjacent(alliance?order.filter(j=>j!==2).sort((a,b)=>boxCount(b)-boxCount(a)):order);
  const ord2=boxOrder.filter(j=>j!==4).concat([4]); const top=ord2.slice(0,3), rest=ord2.slice(3), rows3=[];for(let k=0;k<rest.length;k+=3)rows3.push(rest.slice(k,k+3));
  const ld=j=>({[DLPI]:S.ldr.DemocraticLabor||'Richard Marles',0:S.ldr['Labor'],1:S.ldr['Coalition'],2:S.ldr['Greens'],3:S.ldr['One Nation'],[NATI]:S.ldr['Nationals'],[GI('CSA')]:S.ldr['Community Strong']!=='No formal leader'?S.ldr['Community Strong']:null,[GI('KAP')]:S.ldr["Katter’s Australian"]}[j]||(LEAD[P[j].ab]||{n:'—'}).n);
  const noL=j=>j>=4&&LEAD[P[j].ab]&&LEAD[P[j].ab].na&&!(P[j].ab==='CSA'&&S.ldr['Community Strong']&&S.ldr['Community Strong']!=='No formal leader');
  const lseat=j=>{if(noL(j))return '<i>N/A</i>';const l=DATA.leaders.find(x=>x.name===ld(j));if(l)return l.seat;const m=LEAD[P[j].ab];return m&&m.s?m.s:'—';};
  const ini=n=>(n==='—'||n.startsWith('Collective'))?'':n.replace(/'/g,'').split(' ').map(w=>w[0]).join('').slice(0,2);
  const sg=v=>v>0?`<span class="up">▲ ${v}</span>`:v<0?`<span class="dn">▼ ${-v}</span>`:'0';
  const sw=v=>v>0?`<span class="up">▲ ${(v*100).toFixed(1)} pp</span>`:`<span class="dn">▼ ${(-v*100).toFixed(1)} pp</span>`;
  // ---- Wikipedia-style infobox (mirrors "Next Australian federal election")
  const SINCE={'Anthony Albanese':'30 May 2019','Angus Taylor':'13 February 2026','Pauline Hanson':'18 November 2014','David Shoebridge':'30 September 2026','Robbie Katter':'3 February 2020','Matt Canavan':'11 March 2026','Suellen Wrightson':'19 February 2025'};
  const STN={NSW:'New South Wales',Vic:'Victoria',VIC:'Victoria',Qld:'Queensland',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',Tas:'Tasmania',TAS:'Tasmania',ACT:'Australian Capital Territory',NT:'Northern Territory'};
  const CONTEST=['ALP','DLP','COA','NAT','GRN','ON','AFP','FFP','CSA'];
  const lk=(s,ti)=>wl(s,ti), na='<i>N/A</i>';
  const wSeat=j=>{if(noL(j))return na;
    if(S.historicalYear&&S.historicalYear<=2022&&ld(j)==='Barnaby Joyce')return `${lk('New England')} (NSW)`;
    if(ld(j)==='Malcolm Turnbull'){const wi=D.seats.findIndex(s=>s.n==='Wentworth'),won=wi>=0&&R.likely[wi]===j&&(!REPLAY||REPLAY.done.has(wi));const dec=!REPLAY||REPLAY.done.has(wi);
      return `${lk('Wentworth')} (NSW)<span class="ibnote" tabindex="0" aria-label="Note a">[a]<span class="ibtip" role="tooltip">Not the incumbent but stood for this seat${dec?` and ${won?'won':'lost'}`:''}.</span></span>${dec&&!won?'<br><i>(lost election)</i>':''}`;}
    const party=j===0?'Labor':j===1?'Coalition':j===2?'Greens':j===NATI?'Nationals':null,retained=party&&originalIncumbent(party,ld(j));
    if(retained){const i=D.seats.findIndex(s=>s.n===retained),seat=D.seats[i];return `${lk(retained)} (${stN(seat.st)})${R.likely[i]!==j&&(!REPLAY||REPLAY.done.has(i))?'<br><i>(lost re-election)</i>':''}`;}
    const l=DATA.leaders.find(x=>x.name===ld(j));
    const LOST='<br><i>(lost re-election)</i>';
    if(l&&l.seat){const m=l.seat.match(/^Senator for (.+)$|^Senate candidate \((.+)\)$/);if(m){const state=m[1]||m[2],sn=SENBY[l.name],F=sn?senFate(sn):null;return `${lk(STN[state]||state)} (${lk('Senate')})${F&&!F.cont&&!F.hold?LOST:''}`;}
      const sname=l.seat.replace(/ \([^)]*\)$/,''),i=D.seats.findIndex(x=>x.n===sname),s=D.seats[i];
      return `${lk(sname)}${s?' ('+stN(s.st)+')':l.seat!==sname?l.seat.slice(sname.length):''}${s&&R.likely[i]!==j&&(!REPLAY||REPLAY.done.has(i))?(/\(candidate\)/.test(l.seat)?'<br><i>(not elected)</i>':LOST):''}`;}
    const mm=LEAD[P[j].ab];return mm&&mm.s&&!/state seat|former/.test(mm.s)?mm.s:'<i>None</i>';};
  const TODAY=new Date().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});
  const laborSplitDate=()=>{const d=new Date(elDate());d.setDate(d.getDate()-40);const minD=new Date(2025,4,4);return d<minD?minD:d;};
  const wSince=j=>{if(isLaborSplit()&&(j===0||j===DLPI))return laborSplitDate().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'});if(noL(j))return na;const v=ld(j),party=j===0?'Labor':j===1?'Coalition':j===2?'Greens':j===3?'One Nation':j===NATI?'Nationals':P[j].ab==='KAP'?"Katter’s Australian":null;
    const previous=party&&originalLeadership(party,v);if(previous)return previous.since;
    if(j===1&&!SPLIT&&DATA.leaders.some(l=>l.name===v&&l.party==='Nationals'))return `${TODAY}`;if(DATA.leaders.some(l=>l.name===v&&!l.sel))return `${TODAY}`;if(SINCE[v])return ['Anthony Albanese','Angus Taylor','David Shoebridge'].includes(v)?lk(SINCE[v],WIKI[SINCE[v]]?SINCE[v]:v):SINCE[v];
    return j<4&&DATA.leaders.some(l=>l.name===v)?`${TODAY}`:'—';};
  const wLeader=j=>{if(noL(j))return `<i>${ld(j)}</i>`;const v=ld(j);return v==='—'||v.startsWith('Collective')?`<i>${v}</i>`:lk(v);};
  const wNeed=j=>{const cur=DATA.current[j];if(!CONTEST.includes(P[j].ab))return na;return cur>=76?'<span class="need0">–</span>':`<span class="up">▲ ${76-cur}</span>`;};
  const wLast=j=>isLaborSplit()&&j===DLPI?'<i>New party</i>':P[j].ab==='CSA'?'<i>Did not exist</i>':DATA.last[j]+(DATA.last[j]===1?' seat':' seats');
  // Albanese’s photo follows Labor’s projected seats (85+ cheerful, under 60 grim; same for Marles); Hanson’s switches when One Nation out-polls the Coalition in seats
  // Labor: happy at 85+ seats, normal at 76–84, sad without a majority. One Nation and the Liberals/Coalition: happy in government, normal in Opposition, sad otherwise
  const photoOf=j=>{const n=ld(j),GS=govSides(),pick=k=>k&&PHOTO[n+k]?PHOTO[n+k]:null;
    if(MOODPICS&&j===0&&(n==='Anthony Albanese'||n==='Richard Marles')){const r=pick(c[0]>=85?'|good':c[0]<76?'|bad':'');if(r)return r;}
    if(MOODPICS&&((j===1&&n==='Angus Taylor')||(j===3&&n==='Pauline Hanson'))){const r=pick(GS.gov===j?'|good':GS.opp===j?'':'|bad');if(r)return r;}
    return PHOTO[n]||PHOTO[P[j].ab]||PH_CAND;};
  // Prefer leader portraits, then party logos; use coloured initials only when both are unavailable.
  const minorInitials={AFP:'AFP',FFP:'FF',HMP:'LCA',XEN:'CA',KAP:'KAP',CSA:'CSA',LTP:'LP',GRPF:'PFP',AJP:'AJP',AUC:'AC',ASP:'SFF',SAL:'SA',VNS:'VS',CEC:'ACP',SOPA:'FUS',IAP:'IAP',IMO:'HEART',AUD:'AD',GAP:'GAP',NAFD:'NA',OTH:'OTH'};
  const pic=j=>j>=5&&j!==NATI&&j!==DLPI&&photoOf(j)===PH_CAND?`<div class="portrait ind party-initials" role="img" aria-label="${P[j].n}"><span class="indtxt" style="color:${col(j)}${minorInitials[P[j].ab]?.length>3?';font-size:20px':''}">${minorInitials[P[j].ab]||P[j].ab}</span></div>`:j===4?`<div class="portrait ind" aria-hidden="true"><span class="indtxt">IND</span></div>`:`<div class="portrait"><img src="${photoOf(j)}"${/logo|placeholder/.test(photoOf(j))?' data-logo':''} alt="${noL(j)?P[j].full:ld(j)}"></div>`;
  const singlePic=pic;
  const boxPic=j=>alliance&&j===allianceGroup?`<div class="portrait alliance-portrait" role="img" aria-label="${ld(2)} and ${ld(allianceGroup)}"><span><img src="${photoOf(2)}" alt=""></span><span><img src="${photoOf(allianceGroup)}" alt=""></span></div>`:singlePic(j);
  const boxLeader=j=>alliance&&j===allianceGroup?`${wLeader(2)}<br>&amp; ${wLeader(j)}`:wLeader(j);
  // the state or territory flag goes after the seat, as on Wikipedia
  const stFlag=h=>{const t=h.replace(/<[^>]*>/g,'');let k=(t.match(/\((NSW|Vic|Qld|SA|WA|Tas|ACT|NT)\b/)||[])[1];
    if(!k){const e=Object.entries({'New South Wales':'nsw','Victoria':'vic','Queensland':'qld','South Australia':'sa','Western Australia':'wa','Tasmania':'tas','Australian Capital Territory':'act','Northern Territory':'nt'}).find(([nm])=>t.startsWith(nm));k=e&&e[0];if(e)k=e[1];}
    else k=k.toLowerCase();
    if(!k||!/^(nsw|vic|qld|sa|wa|tas|act|nt)$/.test(k))return h;
    const img=`&nbsp;<img class="wflag" src="assets/img/flags/${k}.png" alt="" width="23" height="12">`,i=h.search(/<br>|<span class="ibnote"/);
    const cut=i<0?h.length:i,head=h.slice(0,cut),q=head.lastIndexOf('(');
    return (q<0?head+img:head.slice(0,q).replace(/\s+$/,'')+(/^\((NSW|Vic|Qld|SA|WA|Tas|ACT|NT)\)/.test(head.slice(q))?'<br>':' ')+'<span class="wnw">'+head.slice(q)+img+'</span>')+h.slice(cut);};
  const boxSeat=j=>alliance&&j===allianceGroup?`${stFlag(wSeat(2))}<br>${stFlag(wSeat(j))}`:stFlag(wSeat(j));
  // two-party preferred for the two biggest parties (the contest the two-party figures describe); swing only where 2025 had the same contest (Labor v Coalition)
  const tppTm=tppTeams(),tppA=(tppTm[0]===0&&tppTm[1]===1&&!isLaborSplit()?twoPP().a:tppPair(tppTm[0],tppTm[1]))*100;
  // Wikipedia's {{increase}}/{{decrease}}/{{steady}} icons: 11px images, the figure after them stays in the text colour
  const TRI=u=>`<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="${u?'Increase':'Decrease'}"><path d="${u?'M5.5 1 10.6 10H.4z':'M5.5 10 10.6 1H.4z'}" fill="${u?'#58c848':'#e8301f'}"/></svg>`;
  const STEADY='<svg class="wtri" width="11" height="11" viewBox="0 0 11 11" role="img" aria-label="Steady"><rect x="1" y="3.5" width="9" height="4" fill="#4a7fd4"/></svg>';
  const wsg=v=>v>0?`${TRI(1)} ${v}`:v<0?`${TRI(0)} ${-v}`:STEADY;
  const wsw=(v,link)=>`${TRI(v>=0)} ${Math.abs(v*100).toFixed(2)} ${link?lk('pp','Percentage point'):'pp'}`;
  const tppCell=(j,swing,first)=>{if(j!==tppTm[0]&&j!==tppTm[1])return '';const v=j===tppTm[0]?tppA:100-tppA;if(!swing)return v>=50?`<b>${v.toFixed(2)}%</b>`:`${v.toFixed(2)}%`;
    if(!((tppTm[0]===0&&tppTm[1]===1)||(tppTm[0]===1&&tppTm[1]===0))||isLaborSplit())return '';const d=(j===0?v-TPP25:v-(100-TPP25))/100;return wsw(d,first);};
  // TPP only where it is well defined: not after a Labor split; the swing only for a Labor v Coalition contest (the 2025 baseline)
  const tppSwingOK=(tppTm[0]===0&&tppTm[1]===1)||(tppTm[0]===1&&tppTm[1]===0);
  const WIN=[...P.map((_,k)=>k)].filter(k=>k!==4).sort((a,b)=>boxCount(b)-boxCount(a))[0], B=(j,x)=>j===WIN?`<b>${x}</b>`:x;
  const partyIcons=n=>{const brand=[boxBrand(0),boxBrand(1)].find(b=>b&&b[1]===n);
    if(brand||n===P[CSAI].n){
      const key=brand?(brand[3]||brand[0]):'csa';
      return ` <span class="wpicos"><img class="wpico ${key}" src="assets/img/party-icons/${key}.png" alt=""></span>`;
    }
    if(isLaborSplit()&&(n==='Labor'||n==='Progressive Labor'))return ` <span class="wpicos"><span class="wpico wpbx" style="background:var(--alp)"><img src="assets/img/party-icons/alps.png" alt=""></span></span>`;const m={'Labor':['alp'],'United Labor':['alp'],'Coalition':['lib','nat'],'Liberal':['lib'],'Nationals':['nat'],'National':['nat'],'Greens':['grn'],'One Nation':['onp'],'Community Strong':['csa'],'Green Communities Alliance':['grn','csa'],'Centre Alliance':['xen'],'Australian Democrats':['dem'],'Independents':['ind'],'Independent':['ind'],'Katter’s Australian':['kap'],'Katter’s Australian Party':['kap'],'Progressive Labor':['alp'],'Democratic Labor':['dlp']}[n];return m?` <span class="wpicos">${m.map(k=>`<img class="wpico ${k}" src="assets/img/party-icons/${k}.png" alt="">`).join('')}</span>`:'';};
  const ROWS=[['Leader',boxLeader],['Party',j=>alliance&&j===allianceGroup?lk('Green Communities','Teal independents')+'<br>'+lk('Alliance','Teal independents')+partyIcons('Green Communities Alliance'):lk(P[j].ab==='AFP'?'Federation Party':boxParty(j),P[j].n)+partyIcons(boxParty(j))],['Leader&nbsp;since',j=>alliance&&j===allianceGroup?TODAY:wSince(j)],["Leader’s&nbsp;seat",boxSeat],
    ['Last&nbsp;election',j=>{if(alliance&&j===allianceGroup)return '<i>New alliance</i>';const w=wLast(j);return /seats?$/.test(w)?`${w}, ${(boxVote(DATA.prim25,j)*100).toFixed(2)}%`:w;}],['Seats&nbsp;before',boxCurrent],
    ['Seats&nbsp;won',j=>B(j,boxCount(j))],REPLAY?['Leading',j=>{let n=0;REPLAY.lead.forEach(v=>{if(v===j||(alliance&&j===allianceGroup&&v===2))n++;});return n||'–';}]:['Seat&nbsp;change',j=>wsg(boxCount(j)-boxCurrent(j))],
    [`${lk('Primary','Primary vote')}&nbsp;vote`,j=>{const E=elEnrol(R);return E?B(j,Math.round(E.reg*E.to/100*boxVote(nat,j)).toLocaleString('en-AU')):'–';}],['Percentage',j=>B(j,(boxVote(nat,j)*100).toFixed(2)+'%')],
    ['Swing',(j,k)=>isLaborSplit()&&j===DLPI?'<i>New party</i>':wsw(boxVote(nat,j)-boxVote(DATA.prim25,j),k===0)],
    [lk('TPP','Two-party-preferred vote'),j=>tppCell(j,false)],[`${lk('TPP','Two-party-preferred vote')} swing`,(j,k)=>tppCell(j,true,k===0)]];
  // one table holds every party, in groups of n separated by a rule, as Template:Infobox election does
  const ptab=(groups,n,cls)=>{const LW=n===2?27:25,CW=((100-LW)/n).toFixed(3);return `<tr class="${cls}"><td colspan="2" class="wfull"><table class="wpp"><tbody>${groups.map((g,gi)=>{
      const cols=g.concat(new Array(n-g.length).fill(-1)),has=ROWS.length&&g.some(j=>j===tppTm[0]||j===tppTm[1]);
      return (gi?`<tr><td colspan="${n+1}"><hr></td></tr>`:'')
      +`<tr><td style="width:${LW}%"></td>${cols.map(j=>j<0?`<td style="width:${CW}%"></td>`:`<td class="wpic" style="width:${CW}%;border-bottom:6px solid ${j===4?'#888888':alliance&&j===allianceGroup?allianceColour:col(j)}">${boxPic(j)}</td>`).join('')}</tr>`
      +ROWS.filter(([lab])=>!/TPP/.test(lab)||(has&&!isLaborSplit()&&(!/swing/.test(lab)||tppSwingOK))).map(([lab,f])=>`<tr><th>${lab}</th>${cols.map((j,k)=>j<0?'<td></td>':`<td>${f(j,gi===0?k:-1)}</td>`).join('')}</tr>`).join('');}).join('')}</tbody></table></td></tr>`;}
  // columns follow the projection: most projected seats first (ties: projected vote), any party winning a seat or
  // holding one now is shown, independents always last
  const shown=P.map((_,j)=>j).filter(j=>j!==4&&(!alliance||j!==2)&&(j<4||c[j]>0||DATA.current[j]>0));
  shown.sort((a,b)=>boxCount(b)-boxCount(a)||nat[b]-nat[a]);
  const wcols=[...shown,4], groups3=[];for(let k=0;k<wcols.length;k+=2)groups3.push(wcols.slice(k,k+2));const groups3b=[];for(let k=0;k<wcols.length;k+=3)groups3b.push(wcols.slice(k,k+3));
  const flag=`<svg class="flag" viewBox="0 0 60 30" aria-label="Flag of Australia"><rect width="60" height="30" fill="#012169"/><path d="M0,0 30,15M30,0 0,15" stroke="#fff" stroke-width="3"/><path d="M0,0 30,15M30,0 0,15" stroke="#C8102E" stroke-width="1.2"/><path d="M15,0V15M0,7.5H30" stroke="#fff" stroke-width="5"/><path d="M15,0V15M0,7.5H30" stroke="#C8102E" stroke-width="3"/>
    ${[[15,23,3.2],[45,24.5,1.7],[39,14,1.7],[45,5.5,1.7],[50.5,12,1.7],[48,17.5,0.9]].map(([x,y,r])=>{let p='';for(let k=0;k<14;k++){const a=Math.PI/7*k-Math.PI/2,rr=k%2?r*0.45:r;p+=(k?'L':'M')+(x+rr*Math.cos(a)).toFixed(2)+','+(y+rr*Math.sin(a)).toFixed(2);}return `<path d="${p}Z" fill="#fff"/>`;}).join('')}</svg>`;
  const govOv=window.APP&&APP.govOv!=null&&c[APP.govOv]>0&&!REPLAY?APP.govOv:null;
  const govL=R.gov.la+R.gov.lg>=R.gov.ca+R.gov.co, rkP=P.map((_,j)=>j).sort((x,y)=>c[y]-c[x]);
  const labCo28=!formOK()&&govOv==null&&isLaborSplit()&&Math.max(...c)<76&&c[0]>0&&c[DLPI]>0&&c[0]+c[DLPI]>=76&&(rkP[0]===0||rkP[0]===DLPI||c[1]+c[3]<76||(R.gov.la+R.gov.lg+(R.gov.ld||0)>=R.gov.ca+R.gov.co));
  const govP=formOK()?formOK().pm:govOv!=null?govOv:labCo28?(c[DLPI]>c[0]?DLPI:0):[0,1,3].includes(rkP[0])||c[rkP[0]]<1?(govL?0:(c[3]>c[1]?3:1)):rkP[0];
  const prevY=S.historicalYear===2019?2016:S.historicalYear===2022?2019:S.historicalYear===2025?2022:2025;
  const dateHdr=S.historicalYear||(LS&&LS.days!=null&&LS.days!==DATA.days)?`${elDate().toLocaleDateString('en-AU',{day:'numeric',month:'long',year:'numeric'})}<br>(${S.dd?'Full House and Senate: double dissolution':'House and half-Senate'})`:EL_RANDOM_DATE;
  const prePMLdr=!S.historicalYear&&!noL(0)&&ld(0)&&ld(0)!=='—'?ld(0):'Anthony Albanese';
  const prePM=S.historicalYear&&S.historicalYear<=2022?`${lk('Scott Morrison')}<br>${lk('Coalition')}`:`${lk(prePMLdr)}<br>${lk(P[0].n)}`;
  const box=`<div class="qf">
   <table class="wpib"><caption>${elYear()} Australian Federal Election</caption><tbody>
    <tr><td colspan="2" class="wsub">${flag}<hr></td></tr>
    <tr><td colspan="2" class="wsub"><div class="wnav"><div>←&nbsp;${wl(String(prevY),prevY+' Australian federal election')}</div><div><b>${dateHdr}</b></div><div><span class="wlk"><i>Next</i></span>&nbsp;→</div></div></td></tr>
    <tr><td colspan="2" class="wsub"><div class="wmem"><div>←&nbsp;${wl('outgoing members','Members of the Australian House of Representatives, '+prevY+'–'+elYear())}</div><div><span class="wlk">elected members</span>&nbsp;→</div></div></td></tr>
    <tr><th colspan="2" class="whdr"><hr>${wl('All 150 seats','Australian House of Representatives')} in the ${lk('House of Representatives')}<br>76 seats needed for a majority<br>${wl(S.dd?'All 76 seats':'40 of 76 seats','Australian Senate')} in the ${lk('Senate')}</th></tr>
    <tr><td colspan="2" class="wfull"><a href="#data" class="pollink" title="Go to the Polls and data tab">Opinion&nbsp;polls</a></td></tr>
    ${(()=>{const E=elEnrol(R);if(!E)return '';const cast=Math.round(E.reg*E.to/100);return `<tr><th class="wlab">Registered</th><td class="wdat">${E.reg.toLocaleString('en-AU')} ${TRI(E.rc>=0)} ${Math.abs(E.rc).toFixed(2)}%</td></tr><tr><th class="wlab">Turnout</th><td class="wdat">${cast.toLocaleString('en-AU')} (${E.to.toFixed(2)}%)<br>(${TRI(E.tc>=0)}${Math.abs(E.tc).toFixed(2)} ${lk('pp','Percentage point')})</td></tr>`;})()}
    ${ptab(groups3,2,'wg2')}${ptab(groups3b,3,'wg3')}
    ${REPLAY?`<tr><td colspan="2" class="wfull wsen"><hr><b>Senate</b><br><i>The Senate count begins once the House results are in.</i></td></tr>`:(()=>{const T=R.senCentral.tot, ddm=!!S.dd, rows=laborAdjacent(S2.groups.map((_,g)=>g).filter(g=>(!S.pocockCSA||SK[g]!=='POC')&&(T[g]>0||S2.before[g]>0||(alliance&&['GRN','CSA'].includes(SK[g])))).sort((a,b)=>T[b]-T[a]||S2.before[b]-S2.before[a]),true);
      return `<tr><td colspan="2" class="wfull wsen"><hr><b>${elYear()} Australian Senate election</b><br>${ddm?'All 76 seats':'40 of the 76 seats'} in the ${wl('Australian Senate','Australian Senate')}${ddm?' (double dissolution)':''}<br>39 seats needed for a majority
      <svg class="ibsenhemi" viewBox="0 6 520 286">${senHemi(T,ddm?null:S2.cont,520,280,9.2,true)}</svg></td></tr>
      <tr><td colspan="2" class="wfull"><table class="ibsent ibsent2"><thead><tr><th colspan="3" class="ibpty">Party</th><th>Seats<br>before</th><th>Seats<br>after</th><th>Seat<br>change</th></tr></thead><tbody>${(()=>{
        // the Coalition broken into its parties, as in the House results
        const gC=SK.indexOf('COA'),subS=x=>x.st==='QLD'?'LNP':x.st==='NT'?'CLP':x.room==='N'?'NAT':'LIB',sb={},sa={};['LIB','LNP','NAT','CLP'].forEach(k=>{sb[k]=0;sa[k]=0;});
        SENATE.filter(x=>x.k==='COA').forEach(x=>{sb[subS(x)]++;const F=senFate(x);if(F.cont||F.hold)sa[subS(x)]++;});
        S2.states.forEach((st,k)=>{const w=R.senCentral.st[k].won[gC]||0,held=SENATE.filter(x=>x.st===st&&x.k==='COA'&&!senFate(x).cont&&senFate(x).hold).length;for(let i=held;i<w;i++)sa[st==='QLD'?'LNP':st==='NT'?'CLP':'LIB']++;});
        const subs=['LIB','LNP','NAT','CLP'].filter(k=>sb[k]||sa[k]);
        return rows.map(g=>{
          if(alliance&&['GRN','CSA'].includes(SK[g])){
            const partners=rows.filter(i=>['GRN','CSA'].includes(SK[i]));
            if(g!==partners[0])return '';
            const before=partners.reduce((n,i)=>n+S2.before[i],0),after=partners.reduce((n,i)=>n+T[i],0);
            return `<tr><td class="ibsw iballiance" style="background:${allianceColour}" rowspan="${partners.length+1}"></td><td colspan="2">${lk('Green Communities Alliance','Teal independents')}</td><td>${before}</td><td><b>${after}</b></td><td>${wsg(after-before)}</td></tr>`
              +partners.map(i=>`<tr class="ibsub"><td class="ibsw" style="background:${scol(i)}"></td><td>${lk(S2.groups[i].n)}</td><td>${S2.before[i]}</td><td>${T[i]}</td><td>${wsg(T[i]-S2.before[i])}</td></tr>`).join('');
          }
          const isC=g===gC&&subs.length>1&&!boxBrand(1);
          return `<tr><td class="ibsw" style="background:${scol(g)}"${isC?` rowspan="${subs.length+1}"`:''}></td><td colspan="2">${lk(senateParty(g),S2.groups[g].n)}</td><td>${S2.before[g]}</td><td><b>${T[g]}</b></td><td>${wsg(T[g]-S2.before[g])}</td></tr>`
            +(isC?subs.map(k=>`<tr class="ibsub"><td class="ibsw" style="background:${COASUB[k][1]}"></td><td>${lk(COASUB[k][0].replace(/ \(.*\)/,''))}</td><td>${sb[k]}</td><td>${sa[k]}</td><td>${wsg(sa[k]-sb[k])}</td></tr>`).join(''):'');}).join('');})()}</tbody></table></td></tr>`;})()}
    <tr><td colspan="2" class="wfull"><hr><table class="wpm" role="presentation"><tbody><tr><td class="wpml"><b>${lk('Prime Minister')} before election</b><br><p>${prePM}</p></td><td class="wpmr"><b>Prime Minister after election</b><br><p>${(()=>{const hansonRet=S.ev['One Nation']==='Pauline Hanson retires';const rawN=ld(govP);const pmN=(!S.historicalYear&&govP===3&&!hansonRet&&(rawN==='Pauline Hanson'||rawN==='Barnaby Joyce'||!rawN||rawN==='—'))?'Barnaby Joyce':rawN;return ([0,1,3].includes(govP)||(isLaborSplit()&&govP===DLPI))?lk(pmN):(noL(govP)||pmN==='—'||pmN.startsWith('Collective')?'<i>To be determined</i>':lk(pmN));})()}<br>${govP===1&&!SPLIT&&!boxBrand(1)?lk('Liberal–National Coalition'):lk(boxParty(govP),P[govP].n)}${(()=>{const F=formOK();return c[govP]>=76?'':labCo28?` <span class="pmp">(coalition with ${P[govP===0?DLPI:0].n})</span>`:(F&&F.arr==='coalition'&&F.part>=0)?` <span class="pmp">(coalition with ${boxParty(F.part)})</span>`:!(govOv!=null||F)?'':` <span class="pmp">(minority deal)</span>`;})()}</p></td></tr></tbody></table></td></tr>
   </tbody></table>
   ${byeBoxesHTML()}
   ${(()=>{const F=formOK(),hansonRet=S.ev['One Nation']==='Pauline Hanson retires',rawN=ld(govP),n=(!S.historicalYear&&govP===3&&!hansonRet&&(rawN==='Pauline Hanson'||rawN==='Barnaby Joyce'||!rawN||rawN==='—'))?'Barnaby Joyce':rawN,ok=n&&n!=='—'&&!n.startsWith('Collective')&&(!noL(govP)||(govP===3&&n==='Barnaby Joyce'));
     const L=ok&&(DATA.leaders.find(x=>x.name===n&&!x.vaultOnly&&(govP!==3||x.party==='One Nation'))||DATA.leaders.find(x=>x.name===n));
     const STABB={'New South Wales':'NSW','Victoria':'VIC','Queensland':'QLD','Western Australia':'WA','South Australia':'SA','Tasmania':'TAS','Australian Capital Territory':'ACT','Northern Territory':'NT'};
     const parseAusDate=str=>{const m=String(str||'').replace(/<[^>]*>/g,'').trim().match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);if(!m)return null;const mi=['january','february','march','april','may','june','july','august','september','october','november','december'].indexOf(m[2].toLowerCase());if(mi<0)return null;const d=new Date(+m[3],mi,+m[1]);return Number.isNaN(d.getTime())?null:d;};
     const resolveSeat=(nm,ldrRec,checkWin)=>{
       const raw=(ldrRec&&ldrRec.seat)||(nm&&NEWL&&NEWL[nm]&&NEWL[nm].s)||(nm==='Malcolm Turnbull'?'Wentworth (candidate)':'');
       let ch='none',sn='',st=(nm&&NEWL&&NEWL[nm]&&NEWL[nm].st)||'';
       if(nm&&raw&&!/Not in|former senator|Legislative Council/i.test(raw)){
         if(/state seat/i.test(raw)||nm==='Robbie Katter'){ch='mla';sn=(raw.match(/^([^(]+)/)||[])[1]?.trim()||'Traeger';st='QLD';}
         else{const sm=raw.match(/^Senator for (?:the )?(.+)$|^Senate candidate \(([^)]+)\)$/i);
           if(sm){ch='sen';const rawSt=(sm[1]||sm[2]||'').trim();st=STABB[rawSt]||rawSt.toUpperCase();sn=rawSt;}
           else{sn=raw.replace(/ \([^)]*\)$/,'');const si=D.seats.findIndex(x=>x.n===sn),sd=si>=0?D.seats[si]:null;
             if(sd){st=sd.st;if(checkWin){const won=R.likely[si]===govP||(govP===1&&!SPLIT&&R.likely[si]===NATI)||(SPLIT&&govP===NATI&&R.likely[si]===1);
                 ch=(won||(!/(candidate|former)/i.test(raw)&&!(NEWL&&NEWL[nm]&&NEWL[nm].t==='c')&&nm!=='Malcolm Turnbull'&&(!S.cand||!S.cand[sn]||S.cand[sn].n!==nm)))?(won?'mp':'none'):'none';
                 if(ch==='none')sn='';}else ch='mp';}else if(sn){ch='mp';}}}
       }
       return {seat:sn,st,chamber:ch};
     };
     const govSeat=resolveSeat(ok?n:'',L,true),sn=govSeat.seat,st=govSeat.st,ch=govSeat.chamber;
     const EXTRA_LIVE=new Set(['Jacinta Allan','Carmel Tebbutt','Steven Miles','Lance Barnard','Ben Morton','Simon Birmingham','Nicolle Flint','Tim Nicholls','Zoe Daniel']);
     const isParlAlive=(nm,targetG)=>{
       if(!nm||nm==='—'||nm==='Anthony Albanese')return false;
       const gT=targetG!=null?targetG:govP;
       if(NEWL&&NEWL[nm]){
         const r=NEWL[nm];
         if(r.t==='h'||r.t==='c'){
           const si0=D.seats.findIndex(x=>x.n===r.s);
           if(si0>=0){
             const w0=R.likely[si0];
             if(w0===gT||(gT===1&&!SPLIT&&w0===NATI)||(SPLIT&&gT===NATI&&w0===1))return true;
           }
         }
       }
       const matchL=x=>{
         const xg=x.party==='Labor'?0:x.party==='Coalition'?1:x.party==='Nationals'?(SPLIT?NATI:1):x.party==='Greens'?2:x.party==='One Nation'?3:P.findIndex(q=>q.n===x.party);
         return xg===gT||(gT===1&&!SPLIT&&xg===NATI)||(isLaborSplit()&&gT===DLPI&&xg===0);
       };
       const allL=DATA.leaders.filter(x=>x.name===nm);
       const ld0=allL.find(x=>!x.vaultOnly&&matchL(x))||allL.find(x=>!x.vaultOnly)||allL[0];
       if(ld0){
         const rawS=ld0.seat||'';
         if(/Not in|former senator|Legislative Council|state seat/i.test(rawS))return true;
         if(/Senat/i.test(rawS)){
           const sRec=SENBY[nm];
           if(!sRec)return true;
           const sf=senFate(sRec);
           return !!(sf.cont||sf.hold);
         }
         const sn0=rawS.replace(/ \([^)]*\)$/,'');
         if(sn0){
           const si0=D.seats.findIndex(x=>x.n===sn0);
           if(si0>=0){
             if(HELDBY[sn0]&&HELDBY[sn0]!==nm)return false;
             const w0=R.likely[si0];
             return w0===gT||(gT===1&&!SPLIT&&w0===NATI)||(SPLIT&&gT===NATI&&w0===1);
           }
         }
       }
       const sRec=SENBY[nm];
       if(sRec){const sf=senFate(sRec);return !!(sf.cont||sf.hold);}
       const seatRec=D.seats.find(x=>(HELDBY[x.n]||x.mem)===nm);
       if(seatRec){
         const si0=D.seats.indexOf(seatRec),w0=R.likely[si0];
         return w0===gT||(gT===1&&!SPLIT&&w0===NATI)||(SPLIT&&gT===NATI&&w0===1);
       }
       return EXTRA_LIVE.has(nm);
     };
     const lostArr=(()=>{try{return DATA.leaders.filter(l=>l.seat&&!/Senat|Not in|state seat|former senator|Legislative Council/.test(l.seat)).filter(l=>{const sn0=l.seat.replace(/ \([^)]*\)$/,''),i=D.seats.findIndex(x=>x.n===sn0);if(i<0)return false;const j=l.party==='Labor'?((isLaborSplit()&&FAC[l.name]==='LR')?DLPI:0):l.party==='Coalition'?1:l.party==='Nationals'?(SPLIT?NATI:1):l.party==='Greens'?2:l.party==='One Nation'?3:l.party==='Community Strong'?CSAI:P.findIndex(q=>q.n===l.party);return j>=0&&R.likely[i]!==j;}).map(l=>l.name);}catch(e){return [];}})();
     const prePMInfo=(()=>{if(S.historicalYear||!prePMLdr||prePMLdr==='Anthony Albanese')return null;
       const pL=DATA.leaders.find(x=>x.name===prePMLdr),ps=resolveSeat(prePMLdr,pL,false);
       const minD=new Date(2025,4,4),maxD=new Date(elDate());maxD.setDate(maxD.getDate()-1);
       const parsed=parseAusDate(wSince(0)),nowD=new Date();nowD.setHours(0,0,0,0);
       const d=(parsed&&parsed>=minD&&parsed<=maxD)?parsed:(nowD>=minD&&nowD<=maxD?nowD:minD);
       return {name:prePMLdr,real:!!pL||!!(typeof NEWL!=='undefined'&&NEWL[prePMLdr]),seat:ps.seat,st:ps.st,chamber:ps.chamber,date:d};})();
     window.__pmInfo={name:ok?n:'',real:!!L||!!(typeof NEWL!=='undefined'&&NEWL[n]),g:govP,nat:govP===NATI||(!SPLIT&&!!(L&&L.party==='Nationals')),seat:sn,st,chamber:ch,date:elDate(),historicalYear:S.historicalYear||0,split:!!SPLIT,laborSplit:isLaborSplit(),dlpG:isLaborSplit()?DLPI:-1,
       coalName:boxBrand(1)?.[0],laborName:boxBrand(0)?.[0],cname:S.cname||0,
       greensCSA:!!S.greensCSA,csaG:GI('CSA'),grnLeader:ld(2)||'',csaLeader:ld(GI('CSA'))||'',grnSeats:c[2]||0,csaSeats:c[GI('CSA')]||0,
       natRealign:!!(SPLIT&&S.pf&&S.pf.natRealignment),onSeats:c[3]||0,
       splitOther:isLaborSplit()?(govP===0?(c[DLPI]||0):govP===DLPI?(c[0]||0):0):0,
       splitLeftLdr:isLaborSplit()?(S.ldr.Labor||''):'',
       splitRightLdr:isLaborSplit()?(S.ldr.DemocraticLabor||''):'',
       hansonRetired:hansonRet,natLeader:S.ldr['Nationals']||'',libLeader:ld(1)||'',
       prePM:prePMInfo,
       sc:govP===1&&!SPLIT?{a:c[1]||0,b:0}:{a:c[govP]||0,b:0},
       keep:(()=>{try{return D.seats.map((s,i)=>{const mem=HELDBY[s.n]||s.mem;const g=gOf(s);return R.likely[i]===g&&mem&&mem!=='—'?[mem,(g===NATI||(FAC[mem]||'').startsWith('N_'))?'N':g,s.n,s.st]:null;}).filter(Boolean);}catch(e){return [];}})(),
       lost:lostArr,
       pt:(()=>{if(F&&F.pm===govP&&F.part>=0&&F.part!==govP&&(SPLIT||!(govP===1&&F.part===NATI)))return {g:F.part,n:c[F.part]||0,co:F.arr==='coalition'};if(F)return null;const tt=c[govP];if(tt>=76)return null;if(isLaborSplit()&&(govP===0||govP===DLPI)){const otherL=govP===0?DLPI:0;if(c[otherL]>0&&tt+c[otherL]>=76)return {g:otherL,n:c[otherL],co:true};}if(SPLIT&&S.pf&&S.pf.natRealignment&&govP===1&&c[3]>0&&(c[1]+c[3]>=76||R.gov.co>=R.gov.ca))return {g:3,n:c[3],co:true,repl:true};if(SPLIT&&govP===1&&c[NATI]>0&&c[1]+c[NATI]>=76)return {g:NATI,n:c[NATI],co:R.gov.co>=R.gov.ca};if(SPLIT&&govP===NATI&&c[1]>0&&c[1]+c[NATI]>=76)return {g:1,n:c[1],co:R.gov.co>=R.gov.ca};if(govP===1&&c[3]>0&&R.gov.co>=R.gov.ca)return {g:3,n:c[3],co:false};if(govP===0&&c[2]>0&&R.gov.lg>=R.gov.la)return {g:2,n:c[2],co:false};return null;})(),
       dep:(()=>{if(!ok)return '';const MATES=(typeof window!=='undefined'&&window.PM_CARD_MATES)||{};const mates=MATES[n]||[];
         if(govP===3){if(!hansonRet&&(n==='Pauline Hanson'||n==='Barnaby Joyce'))return isParlAlive('Pauline Hanson',3)?'Pauline Hanson':'';for(const m of mates){if(m!==n&&!(hansonRet&&m==='Pauline Hanson')&&isParlAlive(m,3))return m;}return '';}
         if(govP===0||(isLaborSplit()&&govP===DLPI)){
           const coLab=isLaborSplit()&&((F&&F.pm===govP&&F.arr==='coalition'&&(F.part===0||F.part===DLPI))||(!F&&c[govP]<76&&c[govP===0?DLPI:0]>0&&c[govP]+c[govP===0?DLPI:0]>=76));
           const depG=coLab?(govP===0?DLPI:0):govP;
           if(coLab){
             const partLdr=depG===DLPI?S.ldr.DemocraticLabor:S.ldr.Labor;
             if(partLdr&&partLdr!=='—'&&partLdr!==n&&partLdr!=='Anthony Albanese'&&isParlAlive(partLdr,depG))return partLdr;
           }
           const lpOk=cand=>!isLaborSplit()||(depG===0?FAC[cand]!=='LR':FAC[cand]==='LR');
           for(const m of mates){if(m!==n&&m!=='Anthony Albanese'&&lpOk(m)&&isParlAlive(m,depG))return m;}
           const altL=DATA.leaders.find(l=>l.party==='Labor'&&!l.vaultOnly&&!l.scenarioOnly&&l.name!==n&&l.name!=='Anthony Albanese'&&lpOk(l.name)&&isParlAlive(l.name,depG));
           if(altL)return altL.name;
           const altS=D.seats.find(s=>{const mn=HELDBY[s.n]||s.mem;return mn&&mn!==n&&mn!=='Anthony Albanese'&&s.inc==='ALP'&&lpOk(mn)&&isParlAlive(mn,depG);});
           if(altS)return HELDBY[altS.n]||altS.mem;
           if(isLaborSplit())return '';
           const fb=n==='Richard Marles'?'Jim Chalmers':'Richard Marles';
           return isParlAlive(fb,0)?fb:'';
         }
         if(govP===1){
           if(SPLIT&&S.pf&&S.pf.natRealignment&&c[1]<76&&c[3]>0){
             const onL=ld(3);if(onL&&onL!=='—'&&onL!==n&&isParlAlive(onL,3))return onL;
             if(!hansonRet&&isParlAlive('Pauline Hanson',3))return 'Pauline Hanson';
             if(isParlAlive('Barnaby Joyce',3))return 'Barnaby Joyce';
           }
           if(SPLIT&&!(F&&F.pm===1&&F.part===NATI&&F.arr==='coalition')){const m=mates[0];return m&&m!==n&&isParlAlive(m,1)?m:'';}
           const nl=S.ldr['Nationals'],ll=ld(1),x=(L&&L.party==='Nationals')?ll:nl;
           if(x&&x!==n&&x!=='—'&&isParlAlive(x,1))return x;
           const m=mates[1];return m&&m!==n&&isParlAlive(m,1)?m:'';
         }
         if(SPLIT&&govP===NATI){
           if(!(F&&F.pm===NATI&&F.part===1&&F.arr==='coalition')){const m=mates[0];return m&&m!==n&&isParlAlive(m,NATI)?m:'';}
           const ll=ld(1);
           if(ll&&ll!==n&&ll!=='—'&&isParlAlive(ll,NATI))return ll;
           const m=mates[1];return m&&m!==n&&isParlAlive(m,NATI)?m:'';
         }
         const csaG=GI('CSA');
         const isBlockedGrn=nm=>nm==='Jordon Steele-John'||nm==='Jordan Steele-John';
         const isGrnSenAlive=nm=>{const sr=SENBY[nm];return !isBlockedGrn(nm)&&!!sr&&sr.k==='GRN'&&isParlAlive(nm,2);};
         if(S.greensCSA&&F&&F.pm===govP&&F.arr==='coalition'&&((govP===2&&F.part===csaG)||(govP===csaG&&F.part===2))){
           if(govP===2){
             const csaL=ld(csaG);
             if(csaL&&csaL!=='—'&&csaL!==n&&isParlAlive(csaL,csaG))return csaL;
             for(const m of (MATES[csaL]||[])){if(m!==n&&isParlAlive(m,csaG))return m;}
             const csaSeat=D.seats.find((s,i)=>gOf(s)===csaG&&R.likely[i]===csaG&&(HELDBY[s.n]||s.mem)!==n);
             if(csaSeat)return HELDBY[csaSeat.n]||csaSeat.mem;
             const csaLd=DATA.leaders.find(l=>l.party==='Community Strong'&&!l.vaultOnly&&l.name!==n&&isParlAlive(l.name,csaG));
             if(csaLd)return csaLd.name;
             if(isParlAlive('David Pocock',csaG))return 'David Pocock';
           }else{
             const grnL=ld(2);
             if(grnL&&grnL!=='—'&&grnL!==n&&!isBlockedGrn(grnL)&&isParlAlive(grnL,2))return grnL;
             const grnSeat=D.seats.find((s,i)=>gOf(s)===2&&R.likely[i]===2&&(HELDBY[s.n]||s.mem)!==n&&!isBlockedGrn(HELDBY[s.n]||s.mem));
             if(grnSeat)return HELDBY[grnSeat.n]||grnSeat.mem;
             const altS=SENATE.find(s=>s.k==='GRN'&&s.n!==n&&!isBlockedGrn(s.n)&&isParlAlive(s.n,2));
             if(altS)return altS.n;
           }
         }
         if(govP===2){
           for(const m of mates){if(m!==n&&isGrnSenAlive(m))return m;}
           const altS=SENATE.find(s=>s.k==='GRN'&&s.n!==n&&!isBlockedGrn(s.n)&&isParlAlive(s.n,2));
           return altS?altS.n:'';
         }
         if(govP===csaG){
           for(const m of mates){if(m!==n&&isParlAlive(m,csaG))return m;}
           const csaSeat=D.seats.find((s,i)=>gOf(s)===csaG&&R.likely[i]===csaG&&(HELDBY[s.n]||s.mem)!==n);
           if(csaSeat)return HELDBY[csaSeat.n]||csaSeat.mem;
         }
         const m=mates[0];return m&&m!==n&&isParlAlive(m,govP)?m:'';
       })(),
       opp28:(()=>{
         const ptObj=(F&&F.pm===govP&&F.part>=0&&F.part!==govP&&(SPLIT||!(govP===1&&F.part===NATI)))?{g:F.part,co:F.arr==='coalition'}:null;
         const exCoalG=ptObj&&ptObj.co?ptObj.g:-1;
         const isInGov=j=>j===govP||j===exCoalG||(!SPLIT&&govP===1&&j===NATI);
         const csaG=GI('CSA');
         if(S.greensCSA&&csaG>=0&&!isInGov(2)&&!isInGov(csaG)){
           const gcaN=(c[2]||0)+(c[csaG]||0);
           let bestOther=0;
           for(let j=0;j<P.length;j++){if(j!==4&&j!==2&&j!==csaG&&!isInGov(j)&&(c[j]||0)>bestOther)bestOther=c[j]||0;}
           if(gcaN>bestOther&&gcaN>0){
             const ldr=(c[2]||0)>=(c[csaG]||0)?(ld(2)||ld(csaG)):(ld(csaG)||ld(2));
             return {g:2,name:'Green Communities',ldr:ldr||'—',n:gcaN,gca:true,lost:lostArr.includes(ldr)};
           }
         }
         let og=-1,best=-1;
         for(let j=0;j<P.length;j++){if(j!==4&&!isInGov(j)&&(c[j]||0)>best){best=c[j]||0;og=j;}}
         if(og<0)return null;
         const oLdr=ld(og)||'—';
         const oName=boxParty(og);
         return {g:og,name:oName,ldr:oLdr,n:best,gca:false,lost:lostArr.includes(oLdr),wasPM:oLdr===(prePMLdr||'Anthony Albanese')};
       })(),
       // Snapshot the pre-election numbers so PM-list rerolls use the same comparison
       // even after the player changes the independent or Coalition settings.
       minorLeaders28:P.flatMap((party,g)=>{
         if(S.historicalYear||g<2||g===4||g===DLPI||(g===NATI&&!SPLIT)||noL(g)||!c[g])return [];
         const role=LEAD[party.ab]?.r;
         if(role&&role!=='National leader')return [];
         const name=ld(g);
         if(!name||name==='—'||name==='Collective leadership'||(hansonRet&&name==='Pauline Hanson'))return [];
         if(SENBY[name]&&!isParlAlive(name,g))return [];
         return [{g,name,party:party.n,current:DATA.current[g]||0}];
       }),
       seats28:Object.fromEntries(P.map((_,j)=>[j,c[j]||0]))};return '';})()}
   <button type="button" class="ibdl" data-ibdl>Download infobox</button>
   </div>`;
  const lead=`<p>The <b>${elYear()} Australian federal election</b> ${S.historicalYear?'was held':'is expected'} to elect all 150 members of the House of Representatives and ${S.dd?'all 76 senators':'40 of the 76 senators'}. This page simulates it ${nf(S.trials)} times from current polling. In the central forecast ${P[order[0]].n} wins ${c[order[0]]} seats, ${P[order[1]].n} ${c[order[1]]} and ${P[order[2]].n} ${c[order[2]]}. ${P[0].n} forms a majority government in ${pct(R.pA)} of simulations; ${pct(R.pH)} end in a hung parliament.</p>
   <p>One Nation’s rise to about ${fmt1(nat[3])}% of the first-preference vote, from ${fmt1(DATA.prim25[3])}% in 2025, is the main source of change. It wins more seats than the Coalition in ${pct(R.gov.onOpp)} of simulations, which would make it the official opposition.</p>`;
  // ---- election-night summary (The Campaign Trail style): chosen by result, leaders and the crossbench
  const story0=REPLAY?'':(()=>{
    const GI=ab=>P.findIndex(g=>g.ab===ab), iCSA=GI('CSA'), iKAP=GI('KAP'), iXEN=GI('XEN'), iAUD=GI('AUD');
    const L=ld(0), C=ld(1), O=ld(3), G=ld(2);
    // a leader who has lost their own seat is spoken of as "whoever replaces them"
    const lostE=(n,j)=>{const l=DATA.leaders.find(x=>x.name===n);if(!l||!l.seat||/Senat|Not in|state seat/.test(l.seat))return null;const sn=l.seat.replace(/ \(.*\)$/,''),i=D.seats.findIndex(x=>x.n===sn);return i>=0&&R.likely[i]!==j?sn:null;};
    const lN=(n,j)=>{const s=lostE(n,j);const pn=j===0?'Labor':DATA.leaders.some(x=>x.name===n&&x.party==='Nationals')?'Coalition':'Liberal';return s?`whoever replaces ${n} (who lost ${s}) as ${pn} leader`:n;};
    const SHE={includes:isFem}; // pronouns follow the full FEM list + female first names
    // ---- XYZ News text (news-text.js): deterministic variant picker and token filler
    const XT=window.XYZT||{};
    const hsh=salt=>{let h=2166136261>>>0;const s0=c.join(',')+'|'+(S.preset||'')+'|'+salt;for(let i=0;i<s0.length;i++){h^=s0.charCodeAt(i);h=Math.imul(h,16777619)>>>0;}return h;};
    const pk=(p,salt)=>Array.isArray(p)?(p.length?p[hsh(salt)%p.length]:''):p;
    const fillT=(t,v)=>{if(t==null)return '';v=v||{};
      const res=s1=>{let out='',i=0;while(i<s1.length){const ch=s1[i];
        if(ch==='{'&&(s1[i+1]==='?'||s1[i+1]==='#')){let d=0,j=i;for(;j<s1.length;j++){if(s1[j]==='{')d++;else if(s1[j]==='}'){d--;if(!d)break;}}
          const body=s1.slice(i+2,j),ci=body.indexOf(':'),key=body.slice(0,ci),rest=body.slice(ci+1),parts=[];let dd=0,st=0;
          for(let k=0;k<rest.length;k++){if(rest[k]==='{')dd++;else if(rest[k]==='}')dd--;else if(rest[k]==='|'&&!dd){parts.push(rest.slice(st,k));st=k+1;}}parts.push(rest.slice(st));
          const cv=v[key];out+=res(s1[i+1]==='?'?(cv?parts[0]:(parts[1]||'')):(parts[Math.max(0,Math.min(parts.length-1,cv|0))]||''));i=j+1;continue;}
        out+=ch;i++;}return out;};
      let o=res(t).replace(/\{76−(\w+)\}/g,(m,k)=>v[k]!=null?76-(+v[k]||0):m);
      o=o.replace(/\{([^{}]+)\}/g,(m,k)=>{if(k in v&&v[k]!=null)return String(v[k]);try{console.warn('XYZ News: unfilled token',k);}catch(e){}return '';});
      o=o.replace(/\b(\d+|one|One|a|A|single) ([A-Za-z-]+)\(s\)/g,(m,n0,w)=>`${n0} ${(n0==='1'||/^(one|a|single)$/i.test(n0))?w:w+'s'}`).replace(/\(s\)/g,'s');
      o=o.replace(/\b1 (seat|MP|member|senator|recount|contest)s\b/g,'1 $1');
      return o.replace(/ +([,.;:])/g,'$1').replace(/ {2,}/g,' ').replace(/\.\./g,'.').trim();};
    const pv=n=>({Leader:n,leader:n,Surname:sur(n||''),surname:sur(n||''),'his/her':his(n),'he/she':he(n),'him/her':isFem(n)?'her':'him','His/Her':cap(his(n)),'He/She':cap(he(n))});
    const he=n=>SHE.includes(n)?'she':'he', his=n=>SHE.includes(n)?'her':'his', cap=s=>s[0].toUpperCase()+s.slice(1);
    const sur=n=>n.split(' ').slice(-1)[0];
    const a=c[0], co=c[1], on=c[3], gr=c[2], csa=c[iCSA], ind=c[4];
    const nums=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'][n]||String(n);
    const isCoaG=g=>g===1||g===NATI;
    const on2cp=D.seats.reduce((t,_,i)=>{const M=seatMargin(i);return t+(M&&(M.w===3||M.r===3)&&!((M.w===0&&isCoaG(M.r))||(M.r===0&&isCoaG(M.w)))?1:0);},0);
    const V0=()=>({a,co,on,gr,csa,ind,nt:c[NATI]||0,'Labor leader':L,'Coalition leader':C,'ON leader':O,'Greens leader':G,'Labor surname':sur(L),'Coalition surname':sur(C),'ON name':onName,wipe:(typeof fallTxt!=='undefined'?fallTxt:'').trim(),'crossbench list':xb.length?list(xb):'the crossbench'});
    // Labor’s worst state against 2025
    const STF={NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'the ACT',NT:'the Northern Territory'};
    const loss={};D.seats.forEach((s,i)=>{const was=gOf(s)===0,now=R.likely[i]===0;loss[s.st]=(loss[s.st]||0)+(was&&!now?1:0)-(!was&&now?1:0);});
    const worst=Object.entries(loss).sort((x,y)=>y[1]-x[1])[0];
    // leader framing
    const labLead=L==='Anthony Albanese'?'Anthony Albanese':`${L}, in ${his(L)} first election since replacing Anthony Albanese,`;
    const labShort=sur(L);
    const coaNew=C!=='Angus Taylor', onNew=O!=='Pauline Hanson';
    const onName=!S.campaign&&S.preset==='One Nation implodes'?'One Nation under Barnaby Joyce':onNew?`One Nation, without Pauline Hanson at the helm for the first time,`:`Pauline Hanson’s One Nation`;
    // crossbench described by name
    const xb=[];
    if(gr>0)xb.push(gr===1?'the Greens\' lone member':`the Greens (${gr})`);
    if(csa>0)xb.push(csa===1?'Community Strong’s sole MP':`Community Strong’s ${nums(csa)} members`);
    if(ind>0)xb.push(ind===1?'one independent':`${nums(ind)} independents`);
    if(c[iKAP]>0)xb.push('Katter’s Australian Party');
    if(iAUD>=0&&c[iAUD]>0)xb.push(c[iAUD]===1?'the Australian Democrats':'the Australian Democrats ('+c[iAUD]+')');
    if(c[iXEN]>0)xb.push('Centre Alliance');
    P.forEach((g,j)=>{if(j>=5&&![iCSA,iKAP,iXEN,iAUD].includes(j)&&c[j]>0)xb.push(`${g.n} (${c[j]})`);});
    const list=x=>x.length<2?x.join(''):x.slice(0,-1).join(', ')+' and '+x[x.length-1];
    const falls=[];
    if(gr===0&&DATA.current[2]>0)falls.push('the Greens are wiped out of the House');
    if(csa===0&&DATA.current[iCSA]>0)falls.push('Community Strong loses both its seats in its first election');
    else if(csa===1&&DATA.current[iCSA]===2)falls.push('Community Strong is cut to a single seat');
    const fallTxt=falls.length?` ${cap(list(falls))}.`:'';
    const kapK=iKAP>=0?c[iKAP]:0, isBobK=S.ldr["Katter’s Australian"]==='Bob Katter'&&!!XT.KAT_BOB;
    const audK=iAUD>=0?c[iAUD]:0, demLdr=S.ldr['Australian Democrats']||'', demTxt=XT.DEM&&XT.DEM[demLdr]?XT.DEM[demLdr]:null, isDemL=!!demTxt;
    const negOv=!REPLAY&&window.APP&&APP.negOv&&APP.negOv.out?APP.negOv:null;
    const RIGHTL=['KAP','AFP','FFP','LTP','GRPF','AUC','ASP','CEC','IMO','GAP'];
    const nonRight=a+gr+csa+ind+c[iXEN]+P.reduce((s,g,j)=>s+(j>=5&&![iCSA,iKAP,iXEN,NATI].includes(j)&&!RIGHTL.includes(g.ab)?c[j]:0),0);
    const rightMin=P.reduce((s,g,j)=>s+(RIGHTL.includes(g.ab)?c[j]:0),0), ntS=SPLIT?(c[NATI]||0):0, rightTot=co+ntS+on+rightMin;
    const hung=c.every(v=>v<76), leftOK=nonRight>=76, rightOK=rightTot>=76, leftNeedX=76-a-gr, leftShaky=leftOK&&leftNeedX>8;
    const labWithKap=nonRight+kapK, kapSwingLab=kapK>0&&(a+kapK>=76||(!leftOK&&labWithKap>=76));
    const P1=(cond,txt)=>cond?txt:'';
    let head, body;
    const sN=n=>n+(n===1?' seat':' seats');
    const gcaNews=!!S.greensCSA&&iCSA>=0,effN=j=>(gcaNews&&j===iCSA)?(c[2]+c[iCSA]):c[j];
    const rk=P.map((_,j)=>j).filter(j=>!(gcaNews&&j===2)).sort((x,y)=>effN(y)-effN(x)), top=rk[0], sec=rk[1], tn=effN(top), maj=tn>=76;
    const PN=j=>j===4?'the independents':j===1?'the Coalition':(gcaNews&&j===iCSA)?'the Green Communities Alliance':j===2?'the Greens':P[j].n;
    if(top===3&&maj){
      head='One Nation wins government';
      body=`The unthinkable has happened. ${onName} wins majority government in its own right with ${sN(on)}, a feat no minor party has achieved since Federation. ${(XT.ST.onGov||{})[O]||`${O} will be sworn in as Prime Minister, leading the party the major parties spent a generation trying to contain.`} ${a===0&&co===0?`Labor and the Coalition, which between them have governed Australia since 1910, are both wiped out of the House.`:a===0?`Labor is wiped out of the House altogether, and ${C}'s Coalition is reduced to ${sN(co)}.`:co===0?`The Coalition is wiped out of the House altogether, and Labor is reduced to ${sN(a)}.`:`Labor is reduced to ${sN(a)} and ${C}'s Coalition to ${sN(co)}.`}${fallTxt} Canberra, and the region, will be watching closely.`;
    } else if(top===2){
      head=maj?'The Greens win government':'The Greens top the count';
      body=maj?`The impossible has happened. The Greens, who for most of their history held a single lower-house seat, sweep to majority government with ${sN(gr)}. ${(XT.ST.grGov||{})[G]||`${G} will become the first Greens Prime Minister in Australian history, at the head of a party room full of first-time MPs.`} ${a===0&&co===0?'Labor and the Coalition are both wiped out of the House':a===0?`Labor is wiped out of the House and the Coalition reduced to a rump of ${sN(co)}`:co===0?`The Coalition is wiped out of the House and Labor reduced to a rump of ${sN(a)}`:`Labor (${a}) and the Coalition (${co}) are reduced to rumps`}, and every assumption about Australian politics goes with them.${fallTxt}`
        :`In the most extraordinary result in a generation, the Greens are the largest party in the House with ${sN(gr)}, ${76-gr} short of a majority. ${G} now has a claim on The Lodge that no Greens leader has ever had, and Labor’s ${sN(a)} make it the natural partner, if the old rivals can bury the hatchet.${fallTxt}`;
    } else if(top===4||P[top].ab==='CSA'){
      const csaT=P[top].ab==='CSA';
      head=csaT?(maj?'Community Strong wins government':'Community Strong tops the count'):(maj?'Independents win a majority':'Independents top the count');
      const CL0=S.ldr['Community Strong']||'No formal leader';
      body=csaT?`Two years after Zali Steggall and Allegra Spender launched it, Community Strong Australia ${maj?'wins majority government':'becomes the largest party in the House'} with ${sN(csa)}, the first new party to ${maj?'win government':'top a federal count'} since the Liberals in 1949. `+(CL0==='No formal leader'?`A party that promised not to choose a leader until it had ten MPs now has ${tn}, and must choose a Prime Minister${maj?'':' and find partners'} by the end of the week.`
          :CL0==='Malcolm Turnbull'?`Malcolm Turnbull, dumped by his own party room in 2018, ${maj?'returns as Prime Minister':'has the first claim on The Lodge'} at the head of a party built largely from the Liberals' former heartland.`
          :`${CL0} ${maj?'will be sworn in as Prime Minister':`has the first claim on The Lodge, and the hardest negotiation of ${his(CL0)} career`}.`)+fallTxt
        :`For the first time, independents outnumber every party in the House: ${sN(ind)} won by candidates with no party, no national leader and no shared platform. ${maj?'Together they hold a majority, but no one yet knows who will lead them, or whether they can agree to.':'The Governor-General faces a question no Australian vice-regal has faced: who, if anyone, can command the confidence of the House.'}${fallTxt}`;
    } else if(top===NATI&&SPLIT){
      const NLt=S.ldr['Nationals']||'Matt Canavan',ntt=c[NATI],inSt=/Senat/.test((DATA.leaders.find(l=>l.name===NLt&&l.party==='Nationals')||{}).seat||'');
      head=maj?'Nationals win government':'Nationals top the count';
      body=`A party founded more than a century ago to represent the bush has just rewritten Australian political history. Running separately from the Liberals after tearing up the Coalition agreement, the Nationals ${maj?'win majority government in their own right':'emerge as the largest party in the House'} with ${sN(ntt)}, sweeping regional Australia and picking off outer-suburban seats left behind by the Liberals. ${NLt} ${maj?'becomes the first Nationals Prime Minister since John McEwen in 1967–68, and the first ever elected to the office in their own right':'now has a claim to The Lodge no Nationals leader has held since John McEwen in 1967, if the Liberals and crossbench can be brought to the table'}.${inSt?` There is one catch: ${sur(NLt)} sits in the Senate and will need a House seat quickly.`:''}${fallTxt}`;
    } else if(top===iKAP&&S.ldr["Katter’s Australian"]==='Bob Katter'&&XT.KAT_BOB){
      head=maj?'Bob Katter wins government':'Katter’s Australian Party tops the count';
      const secLine=a===0&&co===0?'Labor and the Coalition, which governed Australia since 1910, are both wiped out of the House.':`${cap(PN(sec))} ${sec===4||sec===1||sec===2?'are':'is'} next on ${sN(c[sec])}.`;
      body=fillT(maj?XT.KAT_BOB.majLead:XT.KAT_BOB.minLead,{k:tn,n:nums(tn),secLine,wipe:fallTxt?' '+fallTxt.trim():''});
    } else if(top===iAUD&&isDemL){
      head=maj?'The Australian Democrats win government':'The Australian Democrats top the count';
      const secLine=a===0&&co===0?'Labor and the Coalition, which governed Australia since 1910, are both wiped out of the House.':`${cap(PN(sec))} ${sec===4||sec===1||sec===2?'are':'is'} next on ${sN(c[sec])}.`;
      body=fillT(maj?demTxt.majLead:demTxt.minLead,{k:tn,n:nums(tn),secLine,wipe:fallTxt?' '+fallTxt.trim():''});
    } else if(top>=5){
      head=maj?`${P[top].n} wins government`:`${P[top].n} tops the count`;
      const ld0=ld(top), led=ld0&&ld0!=='—'&&!noL(top)&&!ld0.startsWith('Collective');
      body=`Few would have believed it. ${P[top].full||P[top].n}, which won ${fmt1(DATA.prim25[top])}% of the vote in 2025, ${maj?'wins majority government':'is now the largest party in the House'} with ${sN(tn)}.${led?` ${ld0}${maj?' will be sworn in as Prime Minister':' has a genuine claim on The Lodge'}.`:''} ${PN(sec)==='the Coalition'||PN(sec)==='Labor'?cap(PN(sec)):cap(PN(sec))} ${sec===4||sec===1||sec===2?'are':'is'} next on ${sN(c[sec])}${maj?'':', and the negotiations will be like nothing Canberra has seen'}.${fallTxt}`;
    } else if(on>a&&on>co){
      head='One Nation tops the count';
      body=`${fillT(pk(XT.ST.onTop.open,'ontop'),V0())} With no party near 76, the question is no longer whether One Nation matters, but whether anyone can govern without it. A deal with ${C}'s Coalition (${co} seats) would break decades of convention; refusing one may hand ${labShort} minority government on Labor’s ${a}.${fallTxt} Australia’s political centre has shifted, and it will not shift back quickly.`;
    } else if(co>=76){
      const tier=co>=86?'coaLand':co>=79?'coaRet':'coaScr';
      head=co>=86?'A Coalition landslide':co>=79?'The Coalition returns':'Coalition scrapes home';
      const lab0=a===0?`For Labor it is not a defeat but an annihilation: a government that once looked unassailable leaves the House with no members at all.`:a<20?`For Labor the defeat ends a government that once looked unassailable: reduced to ${sN(a)}, it faces the long, bitter work of rebuilding from almost nothing.`:`For Labor the defeat ends a government that once looked unassailable: its ${a} seats are its lowest tally in years, and the post-mortem will be long and bitter.`;
      const end0={coaLand:`${sur(C)} arrives at The Lodge with a party room big enough to govern without looking over ${his(C)} shoulder.`,coaRet:`${sur(C)} arrives at The Lodge promising stability after one of the most volatile terms in modern memory.`,coaScr:`${sur(C)} will govern without a crossbench deal, but every absence in the House will be felt.`}[tier];
      body=`${fillT(pk(XT.ST[tier].open,tier),{...V0(),...pv(C),coaNew})} ${lab0}${fallTxt} ${end0}`;
    } else if(a>=90){
      head='A Labor landslide';
      body=`${fillT(pk(XT.ST.labLand.open,'labland'),{...V0(),...pv(L),albo:L==='Anthony Albanese'})} ${co===0?'':`For the Coalition it is a night of reckoning. Reduced to ${co} seats, ${C}'s party room faces questions about whether the Coalition can survive another term in its current form. `}${on>co?'':on===0?`${onName} is shut out of the House entirely, proof that a big poll lead can still collapse in the final week.`:`${onName} stalls at ${sN(on)}, proof that a big poll lead can still collapse in the final week.`}${fallTxt} ${labShort} returns to Canberra with a mandate few leaders have held, and the hardest job in politics: keeping it.`;
    } else if(a>=76){
      const comfy=a>=85;
      const razor=a<=77, slim=a<=80;
      head=comfy?'Labor wins comfortably':razor?'Labor scrapes home':slim?'Labor holds on':'Labor returned';
      body=`${comfy?`${labLead} wins clearly.`:razor?'It was closer than it should have been.':slim?'It was tighter than Labor hoped.':`${labLead} is returned, though not without a fight.`} Labor ${comfy?'secures':razor?'clings to':slim?'holds':'keeps'} majority government with ${a} seats${worst&&worst[1]>0?`, losing ${worst[1]} seat${worst[1]>1?'s':''} in ${STF[worst[0]]}`:''} but holding ${comfy?'firm in':slim?'just enough of':'most of'} its marginal outer-suburban seats.${comfy?'':slim?' The result is a warning as much as a win.':' The margin is workable, but the warning signs are there.'} ${fillT(pk(XT.ST.labMid,'labmid'),{x:fmt1(nat[3]),thin:comfy||!slim})}${fallTxt} ${fillT(pk(XT.ST.labEnd,'labend'),{'Labor surname':labShort}).replace(/\.$/,'')}${comfy?', with room to spare.':slim?', but every vote in the House will count.':', with a few seats to spare.'}`;
    } else if(a<60&&(co>a||on>a)){
      head='Labor routed';
      body=`${fillT(pk(XT.ST.labRout.open,'labrout'),V0())} Senior ministers lose their seats on live television${L==='Anthony Albanese'?', and the leadership will change hands within days':`, and ${L}'s gamble on a new leader has failed`}.${fallTxt} Who governs now depends on whether ${C}'s ${co} Coalition seats and ${O}'s ${on} One Nation members can find common ground: a partnership that would remake the Australian right.`;
    } else if(a>=co&&a>=on){
      const need=76-a, canXb=nonRight>=76;
      head='A hung parliament';
      body=`${fillT(pk(XT.ST.hungL.open,'hungl'),{...V0(),canXb,'crossbench list':xb.length?list(xb):'a handful of minor-party MPs'})}${fallTxt} ${canXb?`Each has a price, and integrity, climate and housing will dominate the negotiations.`:`${labShort} will need either One Nation or the Coalition to abstain to survive a confidence vote.`} ${co+on>=76?`On the other side, ${C}'s Coalition (${co}) and ${O}'s One Nation (${on}) together have the numbers for an alternative government, if they can stomach a deal.`:`The Coalition’s ${co} seats leave it unable to form an alternative, while ${onNew?'One Nation':'Pauline Hanson'}'s ${on} members arrive in Canberra as the loudest opposition voice in a generation.`} The next fortnight of negotiations will decide who governs.`;
    } else {
      head='A hung parliament, the Coalition ahead';
      body=`${fillT(pk(XT.ST.hungC.open,'hungc'),V0())}${fallTxt} Whoever governs will do so with the narrowest of footholds.`;
    }
    // ---- hung parliaments where the usual arithmetic breaks down
    {const coN=SPLIT?'the Liberals and Nationals':'the Coalition', rxb=rightMin?`, plus ${nums(rightMin)} conservative crossbencher${rightMin>1?'s':''},`:'';
     const lxb=xb.filter(s=>!/Katter|Federation|Family First|Libertarian|People First|Christians|Shooters|Citizens|HEART|Great Australian/.test(s)), leftList=lxb.length?list(lxb):'the crossbench';
     if(hung&&[0,1,3].includes(top)&&!rightOK&&(!leftOK||leftShaky)){
       const grand=a+co+ntS>=76, labOn=a+on>=76, coOnX=rightTot+gr+csa+ind+c[iXEN]>=76;
       head=grand?'Deadlock: grand coalition talk':'Deadlock: no path to 76';
       body=`There is no obvious government. `+(leftOK?`Labor has ${a} seats and could reach 76 only by holding together ${gr?'the Greens and ':''}${nums(leftNeedX)} ${gr?'other ':''}crossbenchers from across the spectrum (${leftList}) on every confidence vote, a government few in Canberra think could last a year. `:`Labor has ${a} seats and even with every progressive crossbencher reaches only ${nonRight}. `)+`${cap(coN)} (${co+ntS}) and One Nation (${on})${rxb} manage just ${rightTot}. ${leftOK?'Neither side has a stable path to 76.':'Neither side can count to 76.'}`
         +(grand?' '+fillT(pk(XT.ST.grand,'grand'),{right:coN,n:a+co+ntS,'Labor leader':cap(lN(L,0)),'Coalition leader':lN(C,1)}):'')
         +(labOn&&!grand?` The only two-party combination that reaches 76 is Labor (${a}) and One Nation (${on}), a partnership neither base would forgive.`:'')
         +' '+fillT(pk(XT.ST.deadClose,'deadclose'),{wipe:fallTxt.trim(),albSur:L==='Anthony Albanese'?'Albanese':labShort});
     } else if(hung&&top===0&&!leftOK&&rightOK){
       const onLead=on>co+ntS;
       if(kapSwingLab){
         const ak=a+kapK, rightNoKap=rightTot-kapK, otherR=rightMin-kapK, rxbNK=otherR>0?`, plus ${nums(otherR)} other conservative crossbencher${otherR>1?'s':''},`:'', kName=isBobK?'Bob Katter':(S.ldr["Katter’s Australian"]||"Katter’s Australian Party");
         head='Katter holds the balance of power';
         body=rightNoKap>=76
           ?`Labor has won the most seats (${a}), while ${coN} (${co+ntS}) and One Nation (${on})${rxbNK} hold ${rightNoKap} on paper—yet Katter’s Australian Party can still turn the floor upside down. With ${sN(kapK)}, ${kName} can tip Labor to ${ak>=76?ak:labWithKap} votes${ak>=76?' outright':' alongside the rest of the crossbench'} or put the conservative bloc beyond reach on ${rightTot}.${fallTxt} Both ${labShort} and ${sur(C)} will be making the pilgrimage to Mount Isa before the weekend is out.`
           :`Labor has won the most seats (${a}), while ${coN} (${co+ntS}) and One Nation (${on})${rxbNK} hold ${rightNoKap}—leaving neither side able to reach 76 without Katter’s Australian Party. With ${sN(kapK)}, ${kName} can tip Labor to ${ak>=76?ak:labWithKap} votes${ak>=76?' outright':' alongside the rest of the crossbench'} or put the conservative bloc over the line on ${rightTot}.${fallTxt} Both ${labShort} and ${sur(C)} will be making the pilgrimage to Mount Isa before the weekend is out.`;
       } else {
         head='Labor largest, but the right has the numbers';
         body=`Labor has won the most seats and may still lose government. On ${a}, it is ${76-a} short of a majority, and even every progressive crossbencher takes it only to ${nonRight}. ${cap(coN)} (${co+ntS}) and One Nation (${on})${rxb} together hold ${rightTot}, enough to govern if they can agree who leads.`
           +(onLead?` The awkward arithmetic: One Nation is the bigger partner, so the price of a deal could be ${O} as Prime Minister, a prospect no Liberal leader has ever had to weigh.`:` ${C} would be Prime Minister, but only with One Nation at the cabinet table or a confidence-and-supply deal that hands ${O} extraordinary leverage.`)
           +`${fallTxt} Convention gives ${labShort} the first chance to test the numbers on the floor of the House. The numbers, for now, are not there.`;
       }
     } else if(hung&&top===1&&!rightOK&&leftOK){
       head='Coalition largest, but Labor can govern';
       body=`${cap(coN)} won the most seats, ${co+ntS}, but cannot form government: even with One Nation’s ${on}${rxb} the conservative side reaches only ${rightTot}. Labor, on ${a}, can get to 76 with ${leftList}, and will spend the coming days doing exactly that.${fallTxt} ${C} will claim a moral victory. ${labShort} may claim the Lodge.`;
     } else if(hung&&top===3&&!rightOK&&leftOK){
       head='One Nation largest, but locked out';
       body=`${onName} is the largest party in the House with ${sN(on)}, and may still finish in Opposition. Together with ${coN} (${co+ntS})${rxb}, the right reaches only ${rightTot}, short of 76. Labor, on ${a}, can get there with ${leftList}.${fallTxt} ${O} will argue the biggest party deserves to govern; the Constitution only cares who can command the House.`;
     }}
    // ---- settled hung parliament deal from Campaign Mode negotiations
    const negDeal=hung&&negOv?(()=>{
      const no=negOv.out, govKey=no.gov, oppKey=govKey===negOv.A?negOv.B:negOv.A;
      const tGov=govKey===negOv.A?no.tA:no.tB, tOpp=govKey===negOv.A?no.tB:no.tA;
      const backers=Object.entries(no.backers||{}).filter(([,v])=>v===govKey).map(([k])=>k);
      const kLabel={ALP:'Labor',LNP:'the Coalition',ONP:'One Nation',GRN:'the Greens',IND:'the independents',KAP:"Katter’s Australian Party",DEM:'the Australian Democrats',XEN:'Centre Alliance',OTH:'other crossbenchers'};
      const govNm=kLabel[govKey]||govKey, oppNm=kLabel[oppKey]||oppKey;
      const kapBacked=backers.includes('KAP')&&kapK>0;
      const demBacked=backers.includes('DEM')&&audK>0;
      const otherB=backers.filter(k=>k!=='KAP'&&k!=='DEM').map(k=>kLabel[k]||k);
      const allB=backers.map(k=>kLabel[k]||k);
      return {no,govKey,oppKey,tGov,tOpp,backers,govNm,oppNm,kapBacked,demBacked,otherB,allB};
    })():null;
    if(negDeal){
      const otherBack=negDeal.otherB.length?` Backing from ${list(negDeal.otherB)} also helped seal the deal.`:'';
      const rightPaper=co+ntS+on>=76;
      const kv={...V0(),k:kapK,n:nums(kapK),tGov:negDeal.tGov,rightOK:rightPaper,otherBack,wipe:fallTxt?' '+fallTxt.trim():''};
      if(negDeal.kapBacked&&['ALP','LNP','ONP'].includes(negDeal.govKey)){
        const kmKey=negDeal.govKey==='ALP'?'kmLab':negDeal.govKey==='LNP'?'kmCoa':'kmOnp';
        if(isBobK){
          head=XT.KAT_BOB[kmKey+'Head'];
          body=fillT(XT.KAT_BOB[kmKey+'Lead'],kv);
        } else {
          head=negDeal.govKey==='ALP'?'Katter puts Labor in power':negDeal.govKey==='LNP'?'Katter puts the Coalition in power':'Katter backs One Nation for The Lodge';
          body=fillT(XT.KAT_ROBBIE[kmKey],kv)+(negDeal.govKey==='ALP'&&rightPaper?` Even with the Coalition (${co}) and One Nation (${on}) holding enough seats on paper to govern, the Labor–Katter deal commands ${negDeal.tGov} votes on the floor of the House and locks the conservative parties out of office.`:` Together the arrangement commands ${negDeal.tGov} votes on the floor of the House.`)+otherBack+(fallTxt||'');
        }
      } else if(negDeal.demBacked&&isDemL&&['ALP','LNP','ONP'].includes(negDeal.govKey)){
        const kmKey=negDeal.govKey==='ALP'?'kmLab':negDeal.govKey==='LNP'?'kmCoa':'kmOnp';
        const dv={...V0(),k:audK,n:nums(audK),tGov:negDeal.tGov,rightOK:rightPaper,otherBack,wipe:fallTxt?' '+fallTxt.trim():''};
        head=demTxt[kmKey+'Head'];
        body=fillT(demTxt[kmKey+'Lead'],dv);
      } else {
        const gwIdx=govSides().gov, pmNm=ld(gwIdx), hasPm=pmNm&&pmNm!=='—'&&!noL(gwIdx)&&!pmNm.startsWith('Collective');
        head=`${cap(negDeal.govNm)} forms minority government`;
        body=`After intense hung-parliament negotiations, ${hasPm?pmNm:cap(negDeal.govNm)} has secured the numbers to form a ${negDeal.govNm.replace(/^the /,'')} minority government on ${negDeal.tGov} votes${negDeal.allB.length?`, backed by ${list(negDeal.allB)}`:''}. ${cap(negDeal.oppNm)} finishes on ${negDeal.tOpp} votes and moves to the Opposition benches.${fallTxt}`;
      }
    }
    // personal lines: one per leader, chosen by how their party fared
    const PERS={
      'Anthony Albanese':{mid:['Albanese has been here before: as Leader of the House he kept the Gillard minority government alive in 2010. Now he must negotiate one of his own.','Few in Canberra know the crossbench better. Albanese spent the Gillard years counting votes as Leader of the House; now every one of those skills will be tested in his own name.','The Prime Minister who promised stability now has to buy it, one crossbench vote at a time.'],good:'The kid from the Camperdown council flats has done it again. Labor’s longest-serving member for Grayndler joins Hawke in the small club of Labor leaders who kept on winning, and the question in the corridors is no longer <i>if</i> he will be remembered, but <i>how</i>.',
        bad:'More than thirty years after first walking into Parliament, Albanese concedes in the same quiet, stubborn tone he always had. History will judge him kindly on policy. Tonight it judged him on the mood of the suburbs.'},
      'Jim Chalmers':{mid:'The Treasurer’s spreadsheets now have a new column: the price of every crossbench vote.',good:'Wayne Swan’s old chief of staff now holds the job his mentor never could. The Treasurer who spent years explaining inflation charts will now be judged on whether the numbers finally move.',
        bad:'The leader-in-waiting waited, then won the leadership, then lost the country. Logan stays loyal; Australia does not.'},
      'Tanya Plibersek':{mid:'Plibersek sat in Julia Gillard’s minority cabinet. She knows exactly how hard the next three years could be.',good:'Three decades after first winning Sydney, Tanya Plibersek becomes the second woman to hold the nation’s highest office. She will want this one to end very differently from the first.',
        bad:'Plibersek finally got her shot. It came at the worst possible moment, and the party will now debate for years whether it came too late.'},
      'Richard Marles':{mid:'Marles must now sell AUKUS to a crossbench that never much liked it.',good:'For the first time, Geelong sends a Prime Minister to Canberra. The Defence Minister who staked his career on AUKUS now commands the government that must pay for it.',
        bad:'Submarines, it turns out, do not win suburban marginals. Marles returns to Corio with his reputation intact and his ambitions in pieces.'},
      'Tony Burke':{mid:'If anyone can count to 76 on the floor of the House, it is Tony Burke. He is about to find out how many favours he is owed.',good:'Labor’s master of the House floor proves he can work a crowd as well as a chamber. Watson’s long-serving member walks into The Lodge with the confidence of someone who has seen every trick in the book.',
        bad:'No procedural manoeuvre could save this one. Burke, the government’s great fixer, finds there is no standing order for a landslide.'},
      'Chris Bowen':{mid:'Bowen’s net-zero agenda may survive after all: the crossbench is the one place it is popular.',good:'Nine years after the franking-credits campaign that haunted him, Chris Bowen gets his redemption, and a mandate for net zero he intends to use.',
        bad:'2019 all over again. For Bowen, the ghost of the "retiree tax" campaign has found a new costume, and it is wearing hi-vis.'},
      'Angus Taylor':{oppUp:'Taylor will not be Prime Minister, but he has stopped the bleeding: the Coalition gains seats, and the leader who rolled Ley has earned a second campaign.',oppDown:'Taylor promised to win back the voters drifting to One Nation. They kept drifting, and the Coalition goes backwards on his watch.',mid:'Taylor has stopped the bleeding, but not the haemorrhage. The road to The Lodge now runs through One Nation’s party room, a door the Liberals swore they would never knock on.',good:'After rolling Sussan Ley in February 2026, the Rhodes Scholar and member for Hume pulls off the comeback nobody priced in. The Liberals have their first prime minister since Morrison, and their first reason for optimism in years.',
        bad:['Taylor took the leadership promising to stop the bleeding. Instead the patient flatlined. By morning, the knives are already being counted.',
          'Taylor rolled Sussan Ley to win back the voters drifting to One Nation. They kept drifting. The party room that installed him in February is already sounding out who comes next.',
          'The Rhodes Scholar who promised to out-argue Labor on the economy ends election night out-polled on the right. His leadership is not expected to survive the week.'],
        rump:'Taylor took the leadership promising to stop the bleeding. There is almost nothing left to bleed. With {co} seats the Coalition is a rump, and nobody is counting knives tonight: there is no leadership worth fighting over, only the long, quiet question of whether the Liberal Party has a future at all.'},
      "Clare O'Neil":{mid:'O\'Neil spent the last term as Housing Minister promising more homes. Now she has to build a majority out of crossbenchers, one brick at a time.',good:'The member for Hotham, who once wrote a book about how Australia could be a fairer, bolder country, gets to test the theory from The Lodge. Labor’s generational change has arrived, and it has a mandate.',
        bad:'Labor gambled on a fresh face from the party’s next generation. The suburbs had already made up their minds, and the housing crisis O\'Neil was meant to fix got there first.'},
      'Jason Clare':{good:'Jason Clare, the education minister who made a career of explaining hard things simply, turns his first campaign as leader into a majority. Western Sydney has a Prime Minister of its own.',
        mid:'Clare inherits the job of finding a crossbench majority. The man the caucus trusted to sell its policies now has to sell its survival.',
        bad:'Clare was installed because he could talk to the suburbs. Tonight the suburbs did the talking.'},
      'Anika Wells':{good:'Anika Wells, from the Brisbane seat of Lilley, wins a majority and becomes one of the youngest Prime Ministers in the nation’s history. Queensland finally has a Labor leader to call its own.',
        mid:'Wells gets the generational change she promised and a hung parliament she did not. Her first big test is a negotiation, not a budget.',
        bad:'Labor gambled on youth and Queensland. Wells delivered neither the youth vote nor Queensland.'},
      'Mark Butler':{good:'Mark Butler, the South Australian powerbroker of the Left who rebuilt bulk-billing, takes Labor to a majority. The health minister has diagnosed the electorate correctly.',
        mid:'Butler, a creature of caucus deals, now needs deals outside it. Few in Labor are better at counting numbers; few have had so few to count.',
        bad:'The steady hand from Adelaide steadied nothing. Butler’s Labor slides, and the Left’s turn at the top may be brief.'},
      'Madeleine King':{good:'Madeleine King, the resources minister from Brand, delivers Labor a majority built on Western Australia. Perth has decided an election, and the West has the Prime Minister.',
        mid:'King’s Western Australian strength gets Labor close, but not over the line. The negotiations ahead will be run on Perth time.',
        bad:'King was meant to hold the West and the regions. Labor lost both.'},
      'Ed Husic':{good:'Ed Husic, the first Muslim elected to federal Parliament, becomes the first Muslim Prime Minister. The former industry minister from Chifley wins a majority on a promise of more jobs and fewer slogans.',
        mid:'Husic, blunt and unscripted, now has to charm a crossbench. It is not the part of politics he has ever enjoyed.',
        bad:'Husic’s plain-speaking pitch could not hold back the tide. Labor returns him to the backbench it once sent him to.'},
      'Josh Frydenberg':{good:'Josh Frydenberg, the Treasurer who lost Kooyong in 2022, wins it back and wins government in the same night. Few comebacks in Australian politics have been this complete.',
        mid:'Frydenberg is back in Kooyong and back at the centre of power. Whether he can build a majority from the crossbench is the question that will define his return.',
        bad:'The comeback could not bring the Coalition back with it. Frydenberg’s return ends with the Liberals further from office than when he started.',
        oppUp:'Frydenberg does not win, but he wins back ground. The former Treasurer leads a bigger Coalition into opposition and, for the first time in years, a credible path back to office.',
        oppDown:'Frydenberg’s return was meant to rescue the Liberals in the cities. The cities stayed away, and the party room is already asking whether nostalgia was a strategy.'},
      'Julian Leeser':{good:'Julian Leeser, who quit the frontbench over the Voice and came back to lead the party, wins government. The lawyer from Berowra has made principle look like good politics.',
        mid:'Leeser’s calm, lawyerly pitch gets the Coalition into the contest. Closing the deal with the crossbench will need more than a good brief.',
        bad:'Leeser was the Liberals\' bet on decency over aggression. The voters took the decency and voted elsewhere.',
        oppUp:'Leeser does not win, but the Coalition gains seats under the most moderate leader it has had in years, and the party’s right is quieter for it.',
        oppDown:'Leeser’s Coalition goes backwards, and the party room that chose him for his principles will now ask about his polling.'},
      'James Paterson':{good:'James Paterson becomes the first senator to lead his party to government since John Gorton. The Victorian’s sharp national-security pitch has carried the Coalition, and now he needs a seat in the House.',
        mid:'Paterson has the numbers to talk but no seat in the House to talk from. A by-election is the first deal he must do.',
        bad:'Leading from the Senate was always a gamble. Paterson’s Coalition loses ground, and the party is reminded why leaders usually sit in the House.',
        oppUp:'Paterson leads a bigger Coalition into opposition from the Senate, and now the hunt begins for a safe House seat to put him in.',
        oppDown:'A Senate leader of a shrinking party: Paterson’s experiment is unlikely to survive the summer.'},
      'Dan Tehan':{good:'Dan Tehan, the former diplomat from Wannon, wins government with a campaign built on the regions and the cost of living. The quiet Victorian has proved quiet can win.',
        mid:'Tehan gets the Coalition within reach. His diplomatic training will matter now more than it has in any portfolio he has held.',
        bad:'Tehan’s steady-as-she-goes pitch could not hold the line. The Coalition goes backwards again.',
        oppUp:'Tehan narrows the gap. The Coalition gains seats, and the man often described as a safe pair of hands has earned another go.',
        oppDown:'Tehan was chosen to stop the slide. The slide continued, and the party room is looking around again.'},
      'Elizabeth Watson-Brown':{good:'Elizabeth Watson-Brown, the architect who took Ryan from the Liberals in 2022, becomes the first Greens leader to sit in the House. She builds the party’s best lower-house result on the Brisbane template.',
        bad:'Watson-Brown was meant to show the Greens could win suburbs, not just inner cities. The suburbs had other ideas.'},
      'Penny Allman-Payne':{good:'Penny Allman-Payne, the Queensland senator and former teacher, takes the Greens to a record House haul. Her pitch on housing and schools reached well beyond the inner city.',
        bad:'Allman-Payne’s focus on the regions did not stop the losses in the cities. The Greens go backwards again.'},
      'Sussan Ley':{oppUp:['Sussan Ley will not be Prime Minister, but she has done what few thought possible after the turmoil of 2026: the Coalition gains ground. A leader twice written off now has a party room with more members than she started with, and a fair claim to stay.',
          'For Sussan Ley, a loss that feels like progress. The Coalition claws back seats it was expected to lose, and the leader who was rolled and then restored has earned herself a second campaign.'],
        oppDown:['Sussan Ley was restored to the leadership to steady the ship. It took on water anyway. With the Coalition shedding seats again, the party room that brought her back must decide whether a third Liberal leader in one term is a solution or another symptom.',
          'Another election, another retreat. Sussan Ley leads a smaller Coalition back into opposition, and the questions about whether the Liberals have a path back to government are getting louder.'],
        mid:'Ley, dumped for Taylor in February 2026 and then restored, has steadied the ship enough to be in the conversation. Whether the party room lets her steer it into a deal with One Nation is another question.',good:'Rolled once, written off twice, Sussan Ley becomes the first woman to lead the Liberals into government. The member for Farrer, a former crop-duster pilot, has landed the hardest approach in Australian politics.',
        bad:'Bringing Ley back was meant to calm the moderates and stop the bleeding. It did neither. The Liberals have now lost under three different leaders in a single term.',
        rump:'Bringing Ley back was meant to stop the bleeding. Instead she leads the smallest Coalition party room in living memory: {co} seats, barely enough to staff a shadow cabinet. Three leaders in one term, and the party has run out of people to blame.'},
      "Ted O'Brien":{oppUp:'O\'Brien’s Coalition gains seats despite the nuclear fight. Losing better is not winning, but it is a start.',oppDown:'O\'Brien leads the Coalition backwards, and the nuclear policy he championed is now the first thing on the chopping block.',mid:'O\'Brien’s nuclear-and-cost-of-living pitch found an audience, but not quite a majority. The Sunshine Coast’s favourite son now has to sell reactors to a crossbench.',good:'The architect of the Coalition’s nuclear plan becomes Prime Minister on the strength of it. Ted O\'Brien, member for Fairfax, turned the policy his own colleagues called a liability into a winning argument.',
        bad:'O\'Brien made the election a referendum on nuclear power. Australia voted, and the meltdown was political.',
        rump:'O\'Brien made the election a referendum on nuclear power, and the fallout has left the Coalition with {co} seats. The party that governed for most of the past eight decades now has to decide whether it is still a party of government, or just a memory of one.'},
      'Andrew Hastie':{oppUp:'Hastie loses, but the Coalition gains ground and wins back voters from One Nation. The former SAS captain looks like a leader with a future.',oppDown:'Hastie’s hard-edged pitch was meant to stop the drift to One Nation. The Coalition lost ground anyway.',mid:'Hastie has the numbers to try, and a One Nation party room that speaks his language more than it ever spoke any Liberal leader’s.',good:'The former SAS captain storms to victory on a platform as uncompromising as he is. His opponents called it a gamble; tonight it looks like a strategy.',
        bad:'Hastie went hard right to stop the drift to One Nation. The voters drifted anyway, and took the moderates with them.',
        rump:'Hastie promised to rebuild the Coalition from the ground up. The ground is all that is left: {co} seats, a remnant of the party Menzies built. The question tonight is not who leads it next, but whether there is anything left to lead.'},
      'Tim Wilson':{oppUp:'Wilson wins back seats in the cities, if not the election. The Goldstein MP’s bet on the teal heartland is starting to pay.',oppDown:'Wilson’s city strategy lost the regions without winning the suburbs. The Coalition goes backwards.',mid:'Wilson won back the suburbs but not the country, and the price of power may be a deal with the very party his wing of the Liberals can least abide.',good:'The man the teals once beat in Goldstein now leads the party back to power. Tim Wilson’s comeback is complete: from defeated MP to Prime Minister in six years.',
        bad:'Wilson bet the house on the city. The regions sent the bill, and it arrived in orange.',
        rump:'Wilson bet the house on the city and lost the lot. The regions went orange, the suburbs went elsewhere, and the broad church is down to {co} pews.'},
      'Pauline Hanson':{mid:'Hanson falls short of overtaking the Coalition, but with {on} seats she may hold the keys to The Lodge. For a party once dismissed as a protest vote, kingmaker is not a bad consolation prize.',good:['More than thirty years after her maiden speech shocked the nation, Pauline Hanson leads a genuine parliamentary force into Canberra. Whatever you think of her, she has rewritten Australian politics, and tonight there is no pretending otherwise.','For three decades the major parties treated One Nation as a protest to be waited out. Tonight Pauline Hanson arrives in Canberra with a party room big enough to change the way the House works.','The woman once disendorsed by the Liberals now leads one of the largest blocs in the House. Hanson spent the night quietly thanking volunteers in Ipswich; her party room will be anything but quiet.'],
        bad:'Another surge, another stall. Hanson has spent three decades proving the establishment wrong about her staying power, and right about her ceiling.'},
      'Barnaby Joyce':{mid:'Joyce spent a career negotiating with Liberals from inside the Coalition. Now he gets to do it from outside, holding most of the cards.',good:'Barnaby Joyce has led the Nationals twice, served as Deputy Prime Minister and finally walked out. Tonight he leads the insurgency that broke his old party’s grip on the bush.',
        bad:'The great defection fizzles. Joyce holds New England, and very little else.'},
      'Malcolm Roberts':{mid:'Roberts proves One Nation can survive without Hanson on the ballot, if not yet thrive.',good:'Long cast as Hanson’s lieutenant, Malcolm Roberts steps out of her shadow and into the history books.',
        bad:'Without the Hanson brand on the ballot, the movement proves less a party than a personality, and the personality is missing.'},
      'David Shoebridge':{good:'Barely a campaign into the job, David Shoebridge has turned a leadership transition into a breakthrough. The Greens no longer just hold the balance in the Senate; they are knocking on the door of the House.',
        bad:'A new leader, a new campaign, the same old wall. The Greens\' 2022 high tide has fully gone out.'},
      'Larissa Waters':{good:'Larissa Waters, Queensland’s first Greens senator, leads the party to its best House result in history. Not bad for someone once forced from the Senate over dual citizenship.',
        bad:'For Waters, the night is a cruel bookend. She was there for the Greens\' rise, and she is there for its retreat.'},
      'Sarah Hanson-Young':{good:'Once the Senate’s youngest member, Sarah Hanson-Young is now the face of the Greens\' lower-house breakthrough. Twenty years of being underestimated end tonight.',
        bad:'Hanson-Young has survived everything the Senate could throw at her. The House, it turns out, is a different beast.'},
      'Mehreen Faruqi':{good:'An engineer by training and a trailblazer by history, Mehreen Faruqi engineers the Greens\' best night ever in the lower house.',
        bad:'Faruqi fires up the base like no one else. Tonight, the base was all there was.'}};
    const CL=S.ldr['Community Strong']||'No formal leader', csaCur=DATA.current[iCSA];
    const tbIn=(()=>{const wi=D.seats.findIndex(s=>s.n==='Wentworth');return CL==='Malcolm Turnbull'&&wi>=0&&R.likely[wi]===iCSA;})();
    const CSAL={'No formal leader':{maj:n=>`Community Strong promised to do politics differently. Now it has to do government differently too: a party that refused to name a leader until it had ten MPs has ${nums(n)} of them, a majority, and no prime minister. The new party room meets on Monday with a whiteboard, a facilitator and a great many first-time MPs.`,
        min:n=>`The party that would not name a leader must now name a prime minister. Its ${nums(n)} MPs have days, not months, to decide whether one of the founders steps up, and whether the crossbench will trust a government chosen by committee.`,
        opp:n=>`Community Strong’s first decision as the Opposition is an awkward one: who sits in the Opposition Leader’s chair, since the party has never had a leader. Its ${nums(n)} MPs will choose one this week, many of them before they have even found their offices.`,
        good:n=>`Community Strong grows from ${nums(csaCur)} seats to ${nums(n)}. Not bad for a party that began as two independents, a shared volunteer list and a teal logo.`,
        bad:n=>`Community Strong’s experiment in leaderless politics ends with ${sN(n)}. Working out who takes the blame is harder when nobody was in charge.`,
        km:n=>`Community Strong, barely two years old, has ${n===1?'a single MP':`${nums(n)} MPs`} with the government’s fate in their hands. With no leader, every negotiation will be run by committee, which may be exactly how its members like it. Integrity and climate will be the price.`},
      'Monique Ryan':{maj:n=>`Monique Ryan, the paediatric neurologist who unseated Treasurer Josh Frydenberg, will be sworn in as Prime Minister, leading ${nums(n)} Community Strong MPs from Kooyong to The Lodge.`,
        min:n=>`Ryan leads the biggest party but not a majority. The Kooyong MP’s first job as leader is to find ${76-n} more votes.`,
        opp:n=>`Ryan becomes Leader of the Opposition, a remarkable rise for a community independent who first won Kooyong in 2022.`,
        good:n=>`Under Ryan, Community Strong grows to ${sN(n)}. The movement that won Kooyong has gone national.`,
        bad:n=>`Ryan’s Community Strong goes backwards to ${sN(n)}. Turning a local campaign into a national party is harder than it looked from Kooyong.`,
        km:n=>`Ryan, who won Kooyong as an independent, now leads a crossbench bloc of ${n===1?'one':nums(n)} that decides who governs.`},
      'Zali Steggall':{maj:n=>`Zali Steggall, the Olympic skier who ended Tony Abbott’s career in Warringah in 2019, will be sworn in as Prime Minister. From slalom gates to The Lodge in under a decade.`,
        min:n=>`Steggall has the most seats but not the numbers. The barrister who beat a former prime minister now has to out-negotiate two major parties that never quite took her seriously.`,
        opp:n=>`Steggall becomes Leader of the Opposition, taking the chair once held by the man she unseated in Warringah. The independent who promised to hold governments to account now has a shadow cabinet to do it with.`,
        good:n=>`Steggall’s gamble on turning a movement into a party pays off: ${sN(n)}, and a Warringah margin that now looks unassailable.`,
        bad:n=>`Steggall staked her reputation on proving independents could work as a team. Tonight the team got smaller.`,
        km:n=>`Steggall, who spent years telling the major parties what Warringah wanted, now gets to tell them what a government will cost. Her ${n===1?'vote':nums(n)+' votes'} could decide who governs.`},
      'Allegra Spender':{maj:n=>`Allegra Spender, whose grandfather Sir Percy Spender sat in Menzies' cabinet, will become Prime Minister at the head of a party built to win back exactly his kind of voter.`,
        min:n=>`Spender, a Liberal by inheritance and an independent by choice, holds the most seats and one of the weaker hands in the chamber. The economist will need every spreadsheet she owns.`,
        opp:n=>`Spender becomes Leader of the Opposition, three generations after her grandfather sat on the government benches under Menzies. The Liberals, once the family party, will be sitting behind her.`,
        good:n=>`Spender’s pitch, economically dry and green at heart, finds more takers than anyone expected: ${sN(n)}.`,
        bad:n=>`Spender’s business-friendly brand of independence could not travel beyond the harbour.`,
        km:n=>`Spender, the economist of the crossbench, will price every vote. Expect a tax reform package on the table before any confidence motion.`},
      'Malcolm Turnbull':{maj:n=>`It is the comeback of the century. Malcolm Turnbull, rolled by his own party room in August 2018, returns to The Lodge at the head of a party made largely of the Liberals' lost heartland. ${tbIn?'He wins back Wentworth too, the eastern-suburbs seat he held from 2004 until he quit Parliament in 2018.':'There is just one problem: he lost his own bid for Wentworth, and will need a by-election before he can sit in the House.'}`,
        min:n=>`Turnbull has the most seats and, characteristically, the most opinions about what to do with them. The man who lost the prime ministership in a party-room vote must now win it back on the floor of the House.`,
        opp:n=>`Malcolm Turnbull returns from political exile to lead the Opposition. Ten years after his own party room tore him down, he will sit across from the government at the head of ${nums(n)} MPs, while the party that removed him is reduced to ${sN(co)} and a place behind him on the crossbench. ${tbIn?'Back in Wentworth, the seat he quit in 2018, he will face the Prime Minister across the dispatch box himself.':'Having lost his own bid for Wentworth, he will lead from outside Parliament, leaving a deputy to face the Prime Minister across the dispatch box until a seat can be found.'}`,
        good:n=>`Turnbull’s star power turns Community Strong from a ${csaCur}-seat curiosity into ${/^(8|11|18)$/.test(String(n))?'an':'a'} ${n}-seat force, much of it carved out of the Liberal heartland that once called him its own. ${tbIn?'He wins back Wentworth too.':'His own bid to win back Wentworth, ironically, falls short.'} Revenge, it turns out, tastes faintly of harbour water.`,
        bad:n=>`Turnbull filled the town halls but not the ballot boxes. The former prime minister’s comeback tour ends with Community Strong on ${sN(n)}.`,
        km:n=>`From the crossbench, the former prime minister now holds the keys to The Lodge. Community Strong’s ${nums(n)} MPs answer to a man who spent his prime ministership bargaining with the crossbench for every vote; he knows exactly what a vote is worth. Turnbull has never been known to wait quietly to be asked.`}};
    {const csaF=t=>n=>fillT(t,{...pv(CL),n:nums(n),before:nums(csaCur),co});
      const TBS={maj:tbIn?' He wins back Wentworth too, the eastern-suburbs seat he held from 2004 until he quit Parliament in 2018.':' There is just one problem: he lost his own bid for Wentworth, and will need a by-election before he can sit in the House.',
        opp:tbIn?' Back in Wentworth, the seat he quit in 2018, he will face the Prime Minister across the dispatch box himself.':' Having lost his own bid for Wentworth, he will lead from outside Parliament, leaving a deputy to face the Prime Minister across the dispatch box until a seat can be found.',
        good:(tbIn?' He wins back Wentworth too.':' His own bid to win back Wentworth, ironically, falls short.')+' Revenge, it turns out, tastes faintly of harbour water.'};
      Object.entries(XT.CSA||{}).forEach(([nm,d])=>{const tg=CSAL[nm]||(CSAL[nm]={});Object.entries(d).forEach(([k,t])=>{tg[k]=nm==='Malcolm Turnbull'&&TBS[k]?(n=>csaF(t)(n)+TBS[k]):csaF(t);});});}
    const csaL=CSAL[CL]||CSAL._;
    const csaV=top===iCSA?(maj?'maj':'min'):maj&&sec===iCSA?'opp':csa>=csaCur+3&&csa>=4?'good':csa<csaCur&&csa>0?'bad':null;
    // a rump (15 seats or fewer) gets a bleaker line than an ordinary loss; leaders without their own get a generic one
    const RUMP={L:n=>`${sur(n)} leads what is left of Labor out of the tally room: just {a} seats, a rump that could hold its caucus meeting around a single table. There will be no leadership challenge tonight, because there is barely anyone left to mount one.`,
      C:n=>`With {co} seats, the Coalition is no longer a government-in-waiting but a rump. ${sur(n)} faces no challenge tonight, only the far grimmer question of whether the Liberal Party can survive as a national force at all.`};
    const sideOf=n=>{const l=DATA.leaders.find(x=>x.name===n);const p=l?l.party:'';return p==='Labor'?'L':(p==='Coalition'||p==='Nationals')?'C':p==='One Nation'?'O':p==='Greens'?'G':null;};
    const XTAB={L:XT.LAB,C:XT.COA,O:XT.ON,G:XT.GRN};
    const ALBO_OK=(i)=>!((i===1&&a<=94)||((i===2||i===3)&&a>=86));   // Albanese majority variants that only fit some sizes
    const pl=(n,ok,side)=>{const k=ok===true?'good':ok===false?'bad':ok,sd=side||sideOf(n),tb=XTAB[sd]||{};
      const party=sd==='L'?'Labor':sd==='C'?'Coalition':sd==='G'?'Greens':sd==='O'?'One Nation':null;
      const retained=party&&(originalIncumbent(party,n)||(originalLeadership(party,n)&&!DATA.leaders.some(l=>l.party===party&&l.name===n&&l.sel)));
      if(retained){
        const seats=sd==='L'?a:sd==='C'?co:sd==='G'?gr:on;
        const verdict=k==='good'||k==='goodN'||k==='goodB'?'wins government':k==='oppUp'?'gains ground in opposition':k==='mid'?'faces negotiations over the next government':'faces a difficult result';
        const since=originalLeadership(party,n)?.since;
        const profile=since?`who has led ${PN(party==='Labor'?0:party==='Coalition'?1:party==='Greens'?2:3)} since ${since}`:`the member for ${originalIncumbent(party,n)}`;
        return `¶${n}, ${profile}, ${verdict} with ${sN(seats)}.`;
      }
      if(!S.campaign&&S.preset==='One Nation implodes'&&sd==='O'&&n==='Barnaby Joyce'){
        return `¶Joyce contested the Senate in New South Wales while leading One Nation’s national campaign. The party finishes with ${sN(on)} in the House.`;
      }
      let t=tb[n]&&tb[n][k];
      if(!t&&(k==='goodN'||k==='goodB'))t=(tb[n]&&(tb[n].goodN||tb[n].goodB))||(PERS[n]&&PERS[n].good);
      if(!t)t=PERS[n]&&PERS[n][k==='narrow'?'bad':k];
      if(!t&&k==='rump')t=sd==='C'?(tb[n]&&tb[n].bad?null:XT.COA_RUMP):null;
      if(!t)t=(tb._&&(tb._[k]||(k==='narrow'?tb._.bad:null)||(k==='goodN'||k==='goodB'?tb._.goodN:null)))||(k==='rump'&&RUMP[sd]?RUMP[sd](n):null);
      if(Array.isArray(t)){let pool=t;if(n==='Anthony Albanese'&&k==='good'){const f=t.filter((_,i)=>ALBO_OK(i));if(f.length)pool=f;}t=pk(pool,n+'|'+k);}
      return t?'¶'+fillT(t,{...V0(),...pv(n),before:DATA.current[3],government:a>=76?'Labor':co>=76?'the Coalition':'the next government'}):'';};
    // good = majority (or One Nation out-polling the Coalition); bad = clear losses; hung-parliament leaders get no verdict yet
    // mid = short of a majority but in the contest (largest party, or kingmaker)
    const isCoaJ=g=>g===1||g===NATI;
    const jf=(()=>{
      if(originalIncumbent('Coalition',C)==='Kooyong'){
        const i=D.seats.findIndex(s=>s.n==='Kooyong'),m=seatMargin(i);
        return isCoaJ(R.likely[i])?`¶Frydenberg retains Kooyong${m?' by '+m.m.toFixed(1)+' points':''}.`:`¶Frydenberg loses Kooyong${m?' by '+m.m.toFixed(1)+' points':''}, leaving the Liberals needing a new parliamentary leader.`;
      }
      const v=(S.cand||{}).Kooyong;if(!v||v.n!=='Josh Frydenberg')return '';const i=D.seats.findIndex(x=>x.n==='Kooyong'),w=R.likely[i],M=seatMargin(i),hold=HELDBY0.Kooyong||D.seats[i].mem;
      if(C==='Josh Frydenberg')return isCoaJ(w)?`¶Frydenberg also wins back Kooyong${M?` by ${M.m.toFixed(1)} points`:''}, so the Liberal leader at least has a seat in the House again.`:`¶Worse for the Liberals, their leader loses his own contest: Frydenberg falls short in Kooyong${M?` by ${M.m.toFixed(1)} points`:''}, leaving the party led from outside the House.`;
      return isCoaJ(w)?`¶Josh Frydenberg is back. The former Treasurer, who lost Kooyong to ${hold} in 2022, wins it back for the Liberals${M?` by ${M.m.toFixed(1)} points`:''}, and walks straight into the conversation about who leads the party next.`
        :!M||M.m>0.9?'':`¶Josh Frydenberg’s comeback falls short. The former Treasurer, who lost Kooyong to ${hold} in 2022, fails to win it back${M?`, finishing ${M.m.toFixed(1)} points behind`:''}, and with him goes the moderates' best hope of a quick revival.`;})();
    let extra=a===0?'':a>=76?pl(L,true):negDeal?(negDeal.govKey==='ALP'?pl(L,'mid'):a<=15?pl(L,'rump','L'):pl(L,a>=60?'narrow':false)):a<=15?pl(L,'rump','L'):((a<60&&top!==0)||(co>a)||(on>a))?pl(L,a>=60?'narrow':false):pl(L,'mid');
    extra+=jf;
    // comeback candidates: who made it back and who did not (own section)
    let cbx='';
    {const on=SPEC.filter(x=>specOn(x)&&!originalLeadership(x.p,x.n));if(on.length>=4){
      const res=on.map(x=>{const i=D.seats.findIndex(z=>z.n===x.s);if(i<0)return null;const w=R.likely[i],g=spG(x),M=seatMargin(i),won=w===g||(g===1&&w===NATI);
        return {...x,i,won,m:M?M.m:null,by:won?null:mapName(D.seats[i],w,R.base[i]),lead:S.ldr[x.p]===x.n};}).filter(Boolean);
      const W=res.filter(r=>r.won).sort((a,b)=>(b.m||0)-(a.m||0)),Lz=res.filter(r=>!r.won).sort((a,b)=>(a.m||0)-(b.m||0));
      const pts=m=>m==null?'':` by ${m.toFixed(1)} point${m.toFixed(1)==='1.0'?'':'s'}`;
      const isCB=/^Comeback election/.test(S.preset||'');
      const open=isCB?pk([`It was sold as the election of the second act. ${cap(nums(res.length))} former prime ministers, premiers, party leaders and ministers put their names back on the ballot, and by the end of the count ${nums(W.length)} of them had a seat in the 49th Parliament.`,
          `Australian politics has rarely seen a homecoming like it: ${nums(res.length)} familiar names from parliaments past stood again, and voters let ${nums(W.length)} of them back in.`,
          `The comeback election delivered a split verdict. Of the ${nums(res.length)} former leaders, premiers and ministers who tried to return, ${nums(W.length)} won and ${nums(Lz.length)} did not.`],'cbopen')
        :`${cap(nums(res.length))} comeback candidates were on the ballot; ${nums(W.length)} won their seats and ${nums(Lz.length)} did not.`;
      cbx+='¶'+open;
      if(W.length)cbx+='¶'+`<b>Back in Parliament:</b> ${W.map(r=>`${r.n} (${r.s}, ${r.pty}${pts(r.m)})`).join('; ')}.`;
      if(Lz.length)cbx+='¶'+`<b>Not this time:</b> ${Lz.map(r=>`${r.n} (${r.s}, ${r.by?'lost to '+(r.by==='Independent'?'an independent':r.by):'lost'}${pts(r.m)})`).join('; ')}.`;
      // the story inside the numbers: which party’s old guard did best and worst, and the closest result
      const byP={};res.forEach(r=>{(byP[r.p]=byP[r.p]||{w:0,n:0});byP[r.p].n++;if(r.won)byP[r.p].w++;});
      const ps=Object.entries(byP).filter(([p,v])=>v.n>=2).map(([p,v])=>[p,v.w/v.n,v]).sort((a,b)=>b[1]-a[1]);
      const PNM={Coalition:'the Liberals',Labor:'Labor',Nationals:'the Nationals','One Nation':'One Nation',Greens:'the Greens','Community Strong':'Community Strong'};
      let tail='';
      if(ps.length>=2){const [bp,br,bv]=ps[0],[wp,wr,wv]=ps[ps.length-1];
        if(br>wr)tail+=`${cap(PNM[bp]||bp)} had the best night, returning ${nums(bv.w)} of ${nums(bv.n)}${br===1?', a clean sweep':''}; ${PNM[wp]||wp} fared worst, with ${wv.w?nums(wv.w)+' of '+nums(wv.n):'none of '+nums(wv.n)} getting back in.`;}
      const close=res.filter(r=>r.m!=null&&r.m<2).sort((a,b)=>a.m-b.m)[0];
      if(close)tail+=` The tightest contest was ${close.n}'s in ${close.s}, ${close.won?'won':'lost'} by just ${close.m.toFixed(1)} points.`;
      const lead=res.filter(r=>r.lead);lead.forEach(r=>{tail+=` ${r.n}, who led ${PNM[r.p]||r.p} into the campaign, ${r.won?'is among those back in the House':'is not, leaving the party led from outside Parliament'}.`;});
      if(tail.trim())cbx+='¶'+tail.trim();}}
    const seatShort=[];
    {const SI=n=>{const i=D.seats.findIndex(x=>x.n===n);return i<0?null:{i,w:R.likely[i],M:seatMargin(i),was:gOf(D.seats[i])};},mm=M=>M?M.m.toFixed(1):'a few';
     // Farrer: One Nation’s by-election seat
     {const f=SI('Farrer');if(f){const isCo=w=>w===1||w===NATI,leyIn=C==='Sussan Ley'&&((S.cand||{}).Farrer||{}).n==='Sussan Ley';
       if(originalIncumbent('Coalition',C)==='Farrer'){
         const text=isCo(f.w)?`Sussan Ley retains Farrer by ${mm(f.M)} points.`:`Sussan Ley loses Farrer by ${mm(f.M)} points, leaving the Liberals needing a new parliamentary leader.`;
         extra+='¶'+text;seatShort.push(text);
       }else if(leyIn){extra+='¶'+fillT(isCo(f.w)?XT.SEAT.farrerLeyWin:XT.SEAT.farrerLeyLose,{m:mm(f.M)});seatShort.push(isCo(f.w)?XT.SEAT.farrerShortWin:XT.SEAT.farrerShortLose);}
       else if(isCo(f.w))extra+='¶'+fillT(XT.SEAT.farrerLib,{m:mm(f.M)});
       else if(f.w===4||f.w===iCSA)extra+='¶'+fillT(XT.SEAT.farrerInd,{m:mm(f.M)});
       else if(f.w===3&&f.M&&f.M.m<5)extra+='¶'+fillT(XT.SEAT.farrerON,{m:mm(f.M)});}}
     // Dickson: Peter Dutton’s old seat
     {const f=SI('Dickson');if(f){if((f.w===1||f.w===NATI)&&f.was===0)extra+='¶'+fillT(XT.SEAT.dicksonLIB,{m:mm(f.M)});else if(f.w===0&&f.M&&f.M.m<3&&f.M.r===1)extra+='¶'+XT.SEAT.dicksonALP;}}
     // flagship teal seats
     {const FL=['Warringah','Goldstein','Mackellar','Curtin','Indi'],back=FL.map(SI).filter(f=>f&&(f.was===4||f.was===iCSA)&&(f.w===1||f.w===NATI)).map(f=>D.seats[f.i].n);
      if(back.length>=2)extra+='¶'+fillT(XT.SEAT.tealLib,{seat_list:list(back)});
      const CLs=(DATA.leaders.find(l=>l.name===CL&&l.party==='Community Strong')||{}).seat;
      if(CLs&&csa>=4){const sn=CLs.replace(/ \(.*\)$/,''),f=SI(sn);if(f&&f.w!==iCSA)extra+='¶'+fillT(XT.SEAT.tealLeader,{leader:CL,seat:sn,n:nums(csa)});}}
     // comeback and outsider leaders: by-election handovers and challengers
     {const PJ={Labor:[0],Coalition:[1,NATI],Nationals:[1,NATI],'One Nation':[3],Greens:[2],'Community Strong':[iCSA,4]},hoSeen=new Set(),hoIdx={w:0,n:0,l:0};
      const pickHo=(arr,k)=>Array.isArray(arr)?arr[(hsh('ho|'+k)+(hoIdx[k]++))%arr.length]:arr;
      Object.entries(S.ldr||{}).forEach(([p,n])=>{const r=NEWL[n];if(!r||r.p!==p||r.t==='j'||originalIncumbent(p,n)||n==='Sussan Ley'||hoSeen.has(n))return;hoSeen.add(n);const f=SI(r.s);if(!f)return;const won=(PJ[p]||[]).includes(f.w),m=mm(f.M),T=XT.SEAT,v={...pv(n),seat:r.s,Seat:r.s,m,incumbent:r.inc};
        let t='';
        if(r.t==='h')t=won?(f.M&&f.M.m<3&&T.handoverNarrow?pickHo(T.handoverNarrow,'n'):pickHo(T.handoverWin,'w')):pickHo(T.handoverLose,'l');
        else if(n==='Julie Bishop')t=won?T.bishopWin:T.bishopLose;
        else if(n==='Adam Bandt')t=won?T.bandtWin:T.bandtLose;
        else if(n==='Mark Latham')t=won?T.latham:'';
        else if(n==='Tony Abbott'||n==='Dominic Perrottet')t=won?T.abbPerWin.replace("Sydney’s northern beaches / North Shore",(r.s==='Mackellar'||r.s==='Warringah')?"Sydney’s northern beaches":"Sydney’s North Shore"):'';
        else if(n==='Gladys Berejiklian')t=won?T.gladysWin:T.gladysLose;
        else if(n==='Christopher Pyne'||n==='Steven Marshall')t=won?T.sawin:'';
        else if(n==='Campbell Newman')t=won?T.newman:'';
        if(t)extra+='¶'+fillT(t,v);});}
     // inner-city Greens seats
     {const GS=['Melbourne','Griffith','Brisbane','Ryan'].map(SI).filter(f=>f&&f.was===2&&f.w!==2).map(f=>D.seats[f.i].n);if(GS.length>=2)extra+='¶'+fillT(XT.SEAT.grnSeats,{lost_seats:list(GS)});}
    }
    // the Nationals running alone and finishing first: a Country Party prime minister for the first time since John McEwen
    if(SPLIT&&top===NATI&&false){const NLx=S.ldr['Nationals']||'Matt Canavan',nn=c[NATI],sn=sur(NLx),inS=/Senat/.test((DATA.leaders.find(l=>l.name===NLx)||{}).seat||'');
      extra+='¶'+(nn>=76?`For the first time in its history, the Nationals will govern in their own right. ${NLx} becomes the first Nationals Prime Minister since John McEwen held the job for three weeks in 1967–68, and the first ever to win the office at an election. ${inS?`There is one problem: ${sn} sits in the Senate, and will need a House seat quickly.`:`The party of the bush now has to govern the cities too.`}`
        :`The Nationals, running on their own for the first time, finish as the largest party in the House with ${nn} seats. ${NLx} now has a claim to The Lodge no Nationals leader has had since John McEwen in 1967, if the Liberals and the crossbench can be brought along. ${inS?`Leading from the Senate, ${sn} will need a House seat before facing a confidence vote.`:''}`);}
    else if(SPLIT&&govSides().gov===NATI&&!(c[NATI]>=76)){const NLx=S.ldr['Nationals']||'Matt Canavan';
      extra+='¶'+`Against every expectation, the path to government runs through the Nationals. ${NLx} is the most likely Prime Minister, at the head of a minority arrangement with the Liberals and the crossbench, the first Nationals-led government since 1968.`;}
    // the Nationals leader in a winning Coalition becomes Deputy Prime Minister — unless a Nationals leader already heads the Coalition
    const natLeadsCoa=!SPLIT&&DATA.leaders.some(l=>l.name===C&&l.party==='Nationals');
    if(co>=76){
      if(natLeadsCoa){
        const hi=D.seats.findIndex(x=>x.n==='Hume'),hHeld=hi>=0&&(R.likely[hi]===1||R.likely[hi]===NATI);
        const libDep=hHeld
          ?`With a Nationals leader heading to The Lodge, Liberal leader Angus Taylor takes the Deputy Prime Minister’s suite as the senior Coalition partner’s anchor in the cities and suburbs.`
          :`With a Nationals leader heading to The Lodge and Angus Taylor having lost Hume, the Liberal party room must choose a new leader to serve as Deputy Prime Minister and anchor the government in the cities.`;
        extra+=pl(C,co>=86?'goodB':'goodN','C')+'¶'+libDep;
      } else {
        const NLd=S.ldr['Nationals']||'Matt Canavan',nn=D.seats.filter((x,i)=>(R.likely[i]===1||R.likely[i]===NATI)&&coaSub(x,R.likely[i],R.base[i])==='NAT').length,sn=sur(NLd);
        const ND=(originalLeadership('Nationals',NLd)&&XT.SANDBOX_NATDPM?.[NLd])||XT.NATDPM[NLd]||XT.NATDPM._,NG=fillT((NLd==='Matt Canavan'&&!canCap()&&ND.dpmLost)||ND.dpm,{...pv(NLd),n:nums(nn)});
        extra+=pl(C,co>=86?'goodB':'goodN','C')+(!SPLIT||S.campaign?'¶'+NG:'');
      }
    }
    else if(co===0&&!SPLIT){} else if(co<=15) extra+=pl(C,'rump','C'); else if(negDeal) extra+=negDeal.govKey==='LNP'?pl(C,'mid','C'):(co<on||co<35)?pl(C,false,'C'):pl(C,co>(DATA.current[1]||0)?'oppUp':'oppDown','C'); else if(co<on||co<35) extra+=pl(C,false,'C'); else if(co+on>=76||co>=a) extra+=pl(C,'mid','C'); else extra+=pl(C,co>(DATA.current[1]||0)?'oppUp':'oppDown','C');
    if(!SPLIT&&!natLeadsCoa&&co>15&&co<76&&govSides().gov!==1){const NLo=S.ldr['Nationals']||'Matt Canavan',NO=(originalLeadership('Nationals',NLo)&&XT.SANDBOX_NATDPM?.[NLo])||XT.NATDPM[NLo]||XT.NATDPM._;extra+='¶'+fillT((NLo==='Matt Canavan'&&!canCap()&&NO.oppLost)||NO.opp,pv(NLo));}
    if(negDeal&&negDeal.govKey==='ONP') extra+=pl(O,true); else if(negDeal&&negDeal.backers.includes('ONP')) extra+=pl(O,'mid'); else if(on>co&&sec!==3&&!(top===3)) extra+='¶'+`${sur(O)==='Hanson'?'Hanson':O} has finally overtaken the Coalition, ${on} seats to ${co}, only to watch ${PN(sec)} take the Opposition benches One Nation had spent the campaign eyeing. It is a record night for the party, and somehow still a frustrating one.`; else if(on>co) extra+=pl(O,true); else if(on<10) extra+=pl(O,false); else if(!negDeal&&co<76&&a<76&&(co+on>=76||nonRight<76)) extra+=pl(O,'mid');   // only when One Nation’s seats decide who governs
    else {const govN=a>=76?'Labor':co>=76?'the Coalition':negDeal?negDeal.govNm:'the next government',cur=DATA.current[3],hn=sur(O)==='Hanson'?'Hanson':O,
      third=fillT(pk(XT.ON_THIRD[O]||XT.ON._.third,'onthird'),{...V0(),...pv(O),before:cur,government:govN});
      if(on>=10&&!(top===3||sec===3))extra+='¶'+(maj?third:`One Nation finishes with ${on} seats, ${S.campaign||on>cur?'up from '+cur+', its best result ever':on<cur?'down from '+cur:'matching its pre-election total'}. In a hung parliament those votes will matter: on legislation, if not on who governs, ${sur(O)==='Hanson'?'Hanson':O} will expect to be consulted.`);}
    if(!maj&&!formOK()&&!negDeal){const grandH=head==='Deadlock: grand coalition talk';
      extra+='¶'+fillT(pk(XT.CARETAKER,'caretaker'),{'Labor leader':L,notLost:!lostE(L,0)});
      if(grandH)extra+='¶'+`Inside both party rooms, the grand coalition idea is already dividing MPs. Labor’s left faction sees it as a betrayal of everything the party stands for; Coalition conservatives warn it would hand One Nation the Opposition benches and a decade of growth. Supporters on both sides argue it is the only way to give the country a stable government, and point to Germany, where grand coalitions have governed for years. The price would be a shared cabinet and a program both sides could sign.`;
      else if(co+on+(c[NATI]||0)>=76&&a<76&&!kapSwingLab)extra+='¶'+fillT(pk(XT.ST.coaON,'co_on'),{...V0(),'Coalition leader':lN(C,1)});}
    const senGr=R.senCentral?R.senCentral.tot[SK.indexOf('GRN')]:null;
    if(top===2) extra+='¶'+fillT(pk(XT.GRN_LARGEST,'grn_largest'),{...pv(G),tenure:(XT.GRN_TENURE[G]||XT.GRN_TENURE._),n:senGr!=null?senGr:'an uncertain number of'});
    else if(gr>=5) extra+=pl(G,true);
    else if(gr>=2) extra+='¶'+fillT(pk(XT.GRN_MID,'grn_mid'),{...pv(G),gr:nums(gr),n:senGr!=null?senGr:'its'});
    else if(gr===0&&DATA.current[2]>0) {}   // the Greens wipeout paragraph covers this
    else if(gr===1||gr<DATA.current[2]) extra+=pl(G,false);
    const kenI=D.seats.findIndex(x=>x.n==='Kennedy'),kenHeld=kenI>=0&&R.likely[kenI]===iKAP,kapShow=iKAP>=0&&(!kenHeld||kapK>=2||isBobK);
    if(top===iKAP&&isBobK){extra+='¶'+fillT(maj?XT.KAT_BOB.maj:XT.KAT_BOB.min,{k:kapK,n:nums(kapK)});}
    else if(!kapShow){}
    else if(isBobK){const k=kapK;
      if(k===1&&!kenHeld){const ks=D.seats[R.likely.findIndex(w=>w===iKAP)];extra+='¶'+fillT(XT.KAT_BOB.other,{seat:ks?ks.n:'another seat'});}
      else if(k>=12)extra+='¶'+fillT(XT.KAT_BOB.big,{k,n:nums(k)});
      else if(k>=2)extra+='¶'+fillT(XT.KAT_BOB.grow,{k,n:nums(k)});
      else if(k===1)extra+='¶'+XT.KAT_BOB.hold;
      else extra+='¶'+XT.KAT_BOB.zero;}
    else if(kapK===1){const ln=(S.ldr["Katter’s Australian"]||'Robbie Katter')==='Bob Katter'?'Bob Katter':'Robbie Katter';const ks=D.seats[R.likely.findIndex(w=>w===iKAP)];extra+='¶'+`Kennedy falls after more than three decades in Katter hands, but ${ln}'s party survives in Canberra by winning ${ks?ks.n:'another seat'} instead. The family seat is gone; the party is not.`;}
    else if((S.ldr["Katter’s Australian"]||'Robbie Katter')==='Robbie Katter'){const k=kapK;extra+='¶'+fillT(XT.KAT_ROBBIE[k>=2?'2':k===1?'1':'0'],{n:nums(k)});}
    if(isDemL){
      if(top===iAUD) extra+='¶'+fillT(maj?demTxt.maj:demTxt.min,{k:audK,n:nums(audK)});
      else if(audK>=12) extra+='¶'+fillT(demTxt.big,{k:audK,n:nums(audK)});
      else if(audK>=2) extra+='¶'+fillT(demTxt.grow,{k:audK,n:nums(audK)});
      else if(audK===1) extra+='¶'+fillT(demTxt.one,{k:audK,n:nums(audK)});
      else extra+='¶'+demTxt.zero;
    }
    let kmx='', csaKM=false;
    // kingmakers: in a hung parliament, any crossbench group whose seats decide whether a side reaches 76 (or backed the settled deal)
    if(c.every(v=>v<76)){
      const pl2=n=>n===1?'':'s';
      let allianceNegotiationReported=false;
      const allianceNegotiation=()=>{if(allianceNegotiationReported)return '';allianceNegotiationReported=true;return `The Green Communities Alliance brings the Greens' ${sN(gr)} and Community Strong’s ${sN(csa)} together under a formal coalition agreement. Its ${gr+csa} MPs enter negotiations as an allied bloc.`;};
      const KM={GRN:n=>!S.campaign&&S.greensCSA?allianceNegotiation():`With ${n} seat${pl2(n)}, the Greens hold real power in the House for the first time since Adam Bandt’s lone vote helped keep Julia Gillard in office in 2010, and they will not hand it over cheaply.`,
        CSA:n=>{csaKM=true;return !S.campaign&&S.greensCSA?allianceNegotiation():csaL.km(n);},
        IND:n=>`The ${n===1?'lone independent becomes':nums(n)+' independents, from the teal suburbs to the bush, become'} the most courted ${n===1?'MP':'MPs'} in the country.`,
        KAP:n=>{
          const swingBoth=rightOK&&(a+kapK>=76||(!leftOK&&labWithKap>=76));
          if(isBobK)return fillT(swingBoth?XT.KAT_BOB.kmSwing:n>=5?XT.KAT_BOB.kmBig:XT.KAT_BOB.km,{...V0(),n:nums(n),ak:a+kapK});
          return swingBoth?`With ${nums(n)} seat${pl2(n)}, Katter’s Australian Party can decide whether Labor (${a}) or the conservative bloc (${rightTot}) takes The Lodge—putting north Queensland at the centre of every deal.`:`Katter’s Australian Party, which drove a hard bargain in the 2010 hung parliament, is back at the table, and north Queensland will want its due.`;
        },
        AUD:n=>{
          if(isDemL){
            const swingBoth=rightOK&&leftOK&&(a+audK>=76||rightTot+audK>=76);
            return fillT(swingBoth?demTxt.kmSwing:n>=5?demTxt.kmBig:demTxt.km,{...V0(),k:n,n:nums(n),ak:a+audK});
          }
          return `With ${nums(n)} seat${pl2(n)}, the Australian Democrats return to the House as a pivotal balance-of-power force.`;
        },
        AFP:n=>`The Australian Federation Party has ${n===1?'a seat':nums(n)+' seats'} in the House and, for the first time, real leverage over who governs.`,
        XEN:n=>`Centre Alliance’s single vote from Mayo could decide who governs: in a hung parliament, every seat is a kingdom.`};
      const gen=(j,n)=>!S.campaign&&j===NATI?`The Nationals finish with ${sN(n)} after running independently of the Liberals. Their established rural and regional party room could be pivotal in negotiations over government.`:`Few expected ${P[j].n} to win a seat at all. Now ${n===1?'its only MP':`its ${nums(n)} MPs`} may decide who governs.`;
      if(negDeal){
        if(negDeal.kapBacked&&['ALP','LNP','ONP'].includes(negDeal.govKey)){
          const kmKey=negDeal.govKey==='ALP'?'kmLab':negDeal.govKey==='LNP'?'kmCoa':'kmOnp';
          kmx+='¶'+fillT(isBobK?XT.KAT_BOB[kmKey]:XT.KAT_ROBBIE[kmKey],{...V0(),k:kapK,n:nums(kapK),tGov:negDeal.tGov});
        }
        if(negDeal.demBacked&&isDemL&&['ALP','LNP','ONP'].includes(negDeal.govKey)){
          const kmKey=negDeal.govKey==='ALP'?'kmLab':negDeal.govKey==='LNP'?'kmCoa':'kmOnp';
          kmx+='¶'+fillT(demTxt[kmKey],{...V0(),k:audK,n:nums(audK),tGov:negDeal.tGov});
        }
        negDeal.backers.filter(k=>k!=='KAP'&&k!=='DEM').slice(0,2).forEach(k=>{
          if(k==='GRN'&&gr>0)kmx+='¶'+KM.GRN(gr);
          else if(k==='IND'&&(csa>0||ind>0)){if(csa>=ind&&csa>0)kmx+='¶'+KM.CSA(csa);else kmx+='¶'+KM.IND(ind);}
          else if(k==='XEN'&&c[iXEN]>0)kmx+='¶'+KM.XEN(c[iXEN]);
          else if(k==='ONP'&&on>0&&negDeal.govKey!=='ONP')kmx+='¶'+`One Nation’s ${nums(on)} seat${pl2(on)} helped put ${negDeal.govNm} over the line, giving ${O} unprecedented leverage over the new government’s agenda.`;
        });
      } else {
        const RIGHT=['KAP','AFP','FFP','LTP','GRPF','AUC','ASP','CEC','IMO','GAP'];
        const bloc=P.map((g,j)=>j).filter(j=>![0,1,3].includes(j)&&c[j]>0);
        const leftTot=a+bloc.filter(j=>!RIGHT.includes(P[j].ab)).reduce((s,j)=>s+c[j],0);
        const rightTot2=co+on+bloc.filter(j=>RIGHT.includes(P[j].ab)).reduce((s,j)=>s+c[j],0);
        // a group is a kingmaker if some combination of the other groups on its side falls short without it but reaches 76 with it
        const swing=(base,grp)=>{if(base>=76)return [];const d=76-base,out=[];
          grp.forEach(j=>{const others=grp.filter(k=>k!==j).map(k=>c[k]);let sums=[0];others.forEach(v=>{sums=sums.concat(sums.map(s=>s+v));});
            if(sums.some(s=>s<d&&s+c[j]>=d))out.push(j);});return out;};
        const left=bloc.filter(j=>!RIGHT.includes(P[j].ab)), rightG=bloc.filter(j=>RIGHT.includes(P[j].ab));
        const leftPlusKap=iKAP>=0&&kapK>0?[...left,iKAP]:left;
        const km=new Set([...(leftTot>=76?swing(a,left):leftTot+kapK>=76?swing(a,leftPlusKap):[]),...(rightTot2>=76?swing(co+on,rightG):[])]);
        if(iKAP>=0&&kapSwingLab)km.add(iKAP);
        if(!kapShow&&!kapSwingLab)[...km].forEach(j=>{if(P[j].ab==='KAP')km.delete(j);});
        if(gr>=5){const gi=[...km].find(j=>P[j].ab==='GRN');if(gi!=null){km.delete(gi);extra+='¶'+fillT(pk(XT.GRN_KMTAG,'grn_kmtag'),{...pv(G),gr:nums(gr)});}}
        [...km].sort((x,y)=>c[y]-c[x]).slice(0,3).forEach(j=>{const ab=P[j].ab;kmx+='¶'+(KM[ab]?KM[ab](c[j]):gen(j,c[j]));});
      }
    }
    if(maj){const MP=P.map((_,j)=>j).filter(j=>j>=5&&j!==NATI&&j!==iCSA&&j!==iKAP&&!(isDemL&&j===iAUD)&&j!==top&&c[j]>0);
      if(MP.length)extra+='¶'+fillT(XT.MINOR.intro,{winner:PN(top)})+' '+MP.map(j=>fillT(XT.MINOR[P[j].ab]||XT.MINOR._,{n:nums(c[j]),Party:P[j].full||P[j].n})).join(' ');}
    if(csaV&&!csaKM&&csaV!=='maj') extra+='¶'+csaL[csaV](csa); else if(csaV==='maj') extra+='¶'+csaL.maj(csa);
    // One Nation as opposition, when the government is Labor
    if(maj&&top===0&&sec===3) body+=` And the political order has been overturned: for the first time since the 1940s the official Opposition will be led by neither the Liberals nor Labor. One Nation’s ${on} seats outnumber the Coalition’s ${co}, and ${O} will face the Prime Minister across the dispatch box.`;
    else if(maj&&sec===iCSA) body+=` But the real story of the night is who sits opposite. For the first time since Federation the official Opposition will belong to neither Labor nor the conservative parties: Community Strong’s ${csa} seats put it ahead of One Nation (${on}) and the ${SPLIT?'Liberals':'Coalition'} (${co}).`;
    else if(maj&&top===1&&sec===3) body+=` One Nation’s ${on} seats make it the official Opposition, the first time in more than a century that Labor will not be the Opposition to a conservative government.`;
    const senPara=(()=>{const T=R.senCentral.tot, ix=k=>SK.indexOf(k), sA=T[ix('ALP')], sG=T[ix('GRN')], sC=T[ix('COA')]+(ix('NAT')>=0?T[ix('NAT')]:0), sO=T[ix('ON')], lgS=sA+sG, coS=sC+sO, onS=sO, onB=S2.before[ix('ON')];
      const xs=S2.groups.map((_,g)=>g).filter(g=>!['ALP','GRN','COA','ON'].includes(SK[g])&&T[g]>0).map(g=>`${S2.groups[g].n} (${T[g]})`);
      const lead=S.dd?'In the double-dissolution Senate count, with all 76 seats up for grabs,':'In the Senate,';
      const onLine=onS>onB?` One Nation’s Senate team grows to ${onS}, up from ${onB}.`:onS<onB?` One Nation’s Senate team shrinks to ${onS}, from ${onB}.`:` One Nation holds ${onS} Senate seats.`;
      const gS=negDeal?govSides().gov:top;
      const govL=gS===0, govR=gS===1||gS===3, govName=gS===0?'Labor':gS===1?'the Coalition':gS===3?'One Nation':PN(gS);
      const govSen=gS===0?lgS:gS===1||gS===3?coS:T[ix(P[gS].ab)]||0;
      const pivot=xs.length?list(xs):'a handful of crossbenchers';
      let s;const SV={lead,lg:lgS,rt:coS,crossbench:pivot,'Labor surname':labShort,'Coalition leader':C,'ON leader':O,coaGov:gS===1,PM:govName==='the Coalition'?C:O,government:govName};
      if(govL) s=fillT(pk(lgS>=39?XT.SEN.labLG:coS>=39?XT.SEN.labRT:XT.SEN.labNO,'sen_lab'),SV);
      else if(govR) s=fillT(pk(coS>=39?XT.SEN.rtRT:lgS>=39?XT.SEN.rtLG:XT.SEN.rtNO,'sen_rt'),SV);
      else {
        s=`${lead} ${govSen>0?`${govName} ${gS===4||gS===2?'have':'has'} ${govSen} of 76 seats`:`${govName} ${gS===4||gS===2?'have':'has'} no organised presence`}. Labor and the Greens hold ${lgS} and the Coalition and One Nation ${coS}, so ${lgS>=39?'Labor and the Greens':coS>=39?'the Coalition and One Nation':pivot} will decide which of the new government’s bills pass.`;
      }
      if(c.every(v=>v<76)&&!negDeal) s=fillT(pk(XT.SEN.hung,'sen_hung'),{...SV,bloc:lgS>=39?0:coS>=39?1:2,none:!(lgS>=39||coS>=39)});
      return s+onLine;})();
    const senP=SPLIT?senPara.replace(/the Coalition and One Nation/g,'the Liberals, Nationals and One Nation').replace(/the Coalition/g,'the Liberals and Nationals').replace(/Coalition/g,'Liberal–National'):senPara;
    // election-night scenes (no quotes): where each leader spends the night
    const CAP={NSW:'Sydney',VIC:'Melbourne',Vic:'Melbourne',QLD:'Brisbane',Qld:'Brisbane',WA:'Perth',SA:'Adelaide',TAS:'Hobart',Tas:'Hobart',ACT:'Canberra',NT:'Darwin'};
    const where=j=>{const n=ld(j),l=DATA.leaders.find(x=>x.name===n);if(!l||!l.seat)return 'with party faithful';const m=l.seat.match(/^Senator for (.+)$/);if(m)return 'in '+(CAP[m[1]]||m[1]);const s=D.seats.find(x=>x.n===l.seat);if(!s){const st=(l.seat.match(/\b(NSW|Vic|Qld|WA|SA|Tas|ACT|NT)\b/)||[])[1];return st?'in '+(CAP[st]||st):'with party faithful';}return `in ${l.seat}${/Metro/.test(s.rg)?' ('+CAP[s.st]+')':''}`;};
    const lead1=[0,1,3,2].includes(top)?top:null, run1=maj&&top!==0?0:sec!==4&&sec!==top?sec:[0,1,3].filter(j=>j!==top).sort((x,y)=>c[y]-c[x])[0];
    const runUp=c[run1]>(DATA.current[run1]||0)&&![0,1].includes(run1), runNm=noL(run1)?`${cap(PN(run1))}'s new MPs`:ld(run1);
    const stage=negDeal?(()=>{const gwI=govSides().gov,opI=govSides().opp,gwNm=noL(gwI)?cap(PN(gwI)):ld(gwI),opNm=noL(opI)?cap(PN(opI)):ld(opI);
      const bk=negDeal.kapBacked?` with Katter’s Australian Party’s ${sN(kapK)} locking in ${negDeal.tGov} votes on the floor`:negDeal.allB.length?` with backing from ${list(negDeal.allB)} (${negDeal.tGov} votes)`:'';
      return `After tense crossbench talks, ${gwNm} secures the numbers to govern${bk}, while ${opNm} prepares to lead the Opposition ${where(opI)}.`;})()
      :maj&&lead1!=null?`${ld(lead1)} claims victory before cheering supporters ${where(lead1)}, while ${runUp?`${runNm} ${noL(run1)?'celebrate':'celebrates'} becoming the Opposition ${where(run1)}`:`${runNm} concedes defeat ${where(run1)}`} shortly before midnight.`
      :lead1!=null?`No leader claims victory. ${ld(lead1)} tells supporters ${where(lead1)} that the result will take days to settle; across the country, ${ld(run1)} declines to concede ${where(run1)}.`
      :`At a crowded party ${where(top)!=='with party faithful'?where(top):'in a function room'}, ${PN(top)} ${top===4||top===2?'celebrate':'celebrates'} a result few saw coming, while ${ld(0)} and ${ld(1)} address subdued crowds ${where(0)} and ${where(1)}.`;
    // side stories from this run
    const decided=D.seats.map((s,i)=>({s,i,...seatMargin(i)})).sort((x,y)=>x.m-y.m).slice(0,5);
    const flips={},fseats={},net=new Array(NG).fill(0);D.seats.forEach((s,i)=>{const was=gOf(s),now=R.likely[i];if(was!==now){const k=was+'>'+now;flips[k]=(flips[k]||0)+1;(fseats[k]=fseats[k]||[]).push(i);net[was]--;net[now]++;}});
    const flipL=Object.entries(flips).sort((x,y)=>y[1]-x[1]).slice(0,6), fmax=flipL.length?flipL[0][1]:1, nflip=Object.values(flips).reduce((a,b)=>a+b,0);
    const pp=j=>`<span class="pp" style="--c:${col(j)}">${j===4?'Independent':P[j].n}</span>`;
    const netL=net.map((v,j)=>[v,j]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
    const flipCard=`<div class="mcard flipcard"><div class="mkick">Seats changing hands</div><div class="mh">${nflip?`${nflip} seat${nflip>1?'s':''} ${nflip>1?'change':'changes'} hands`:'No seats change hands'}</div>
      ${netL.length?`<div class="fnet">${netL.map(([v,j])=>`<span class="fchip ${v>0?'up':'dn'}" style="--c:${col(j)}"><b>${v>0?'+':'−'}${Math.abs(v)}</b> ${P[j].n}</span>`).join('')}</div>`:''}
      <div class="fgrid">${flipL.map(([k,v])=>{const [a,b]=k.split('>').map(Number),ss=fseats[k].slice().sort((x,y)=>seatMargin(y).m-seatMargin(x).m);
        return `<div class="fflow" style="--a:${col(a)};--b:${col(b)}"><div class="ffh"><span class="ffn">${v}</span><span class="ffwho">${pp(a)}<svg class="farr" viewBox="0 0 24 12" aria-hidden="true"><path d="M1 6h19M15 1l6 5-6 5" fill="none" stroke="currentColor" stroke-width="2"/></svg>${pp(b)}</span></div>
          <div class="ffseats">${ss.slice(0,10).map(i=>{const x=D.seats[i],M=seatMargin(i);return `<span class="fseat" style="border-color:${mapCol(x,b,R.base[i])}" title="${x.n} (${stN(x.s||x.st)}): ${mapName(x,b,R.base[i])} by ${M?M.m.toFixed(1):''} points">${x.n}<small>${M?(M.m<1?M.m.toFixed(1):Math.round(M.m)):''}</small></span>`;}).join('')}${ss.length>10?`<span class="fmore2">+${ss.length-10} more</span>`:''}</div></div>`;}).join('')}</div>
      ${Object.keys(flips).length>6?`<div class="fmore">Plus ${(n=>n+(n===1?' seat':' seats'))(Object.values(flips).sort((x,y)=>y-x).slice(6).reduce((x,y)=>x+y,0))} in ${Object.keys(flips).length-6} smaller movement${Object.keys(flips).length-6>1?'s':''}</div>`:''}</div>`;
    // one standout swing per party (to and against), so a single surging party doesn’t fill the list
    const swingBase=referencePrimaries;
    const sw2=D.seats.map((s,i)=>{const nv=grpV(R.base[i],s),ov=grpV(swingBase(s),s);return {s,i,d:nv.map((v,j)=>v-ov[j])};});
    // the Coalition is always shown as Liberals and Nationals; independents always last
    const natSeat=s=>coaSub(s,1,null)==='NAT'||(s.st==='QLD'&&(s.nr||(FAC[HELDBY[s.n]||s.mem]||'')==='N_QLD'));
    const SWE=[3,0,...(isLaborSplit()?[DLPI]:[]),'LIB','NAT',2,P.findIndex(g=>g.ab==='CSA'),4].filter(j=>j!==-1).map(j=>{
      if(j==='LIB'||j==='NAT'){const nat=j==='NAT',ix=SPLIT?(nat?NATI:1):1;return {id:j,name:nat?'Nationals':'Liberals',c:COASUB[j][1],
        ok:o=>SPLIT||natSeat(o.s)===nat,ix};}
      return {id:j,name:j===4?'Independents':P[j].n,c:col(j),ok:()=>true,ix:j};});
    const stood=(o,e)=>{const j=e.ix,nv=grpV(R.base[o.i],o.s)[j],ov=grpV(swingBase(o.s),o.s)[j];return e.ok(o)&&(nv>0.05||ov>0.05)&&!((j===4||(P[j]&&P[j].ab==='CSA'))&&S.cind&&CINDS[o.s.n]);};
    const swings=SWE.map(e=>{const pool=sw2.filter(o=>stood(o,e));if(!pool.length)return null;const j=e.ix,up=pool.slice().sort((x,y)=>y.d[j]-x.d[j])[0],dn=pool.slice().sort((x,y)=>x.d[j]-y.d[j])[0];return {e,j,up,dn};}).filter(o=>o&&(o.up.d[o.j]>0.5||o.dn.d[o.j]<-0.5));
    const swMax=Math.max(1,...swings.map(o=>Math.max(Math.abs(o.up.d[o.j]),Math.abs(o.dn.d[o.j]))));
    const sgn=v=>(v>0?'+':v<0?'−':'')+Math.abs(v).toFixed(1);
    const swAb=e=>e.id==='LIB'?'LIB':e.id==='NAT'?'NAT':e.ix===0?(isLaborSplit()?'ALP':'ALP'):e.ix===2?'GRN':e.ix===3?'ON':e.ix===4?'IND':(P[e.ix]&&P[e.ix].ab)||'OTH';
    const swPick=(o,j)=>{const nv=grpV(R.base[o.i],o.s),ov=grpV(swingBase(o.s),o.s),t1=nv.reduce((a,b)=>a+b,0)||1,t0=ov.reduce((a,b)=>a+b,0)||1;return {d:o.d[j],now:nv[j]/t1*100,was:ov[j]/t0*100,c:seatInfo(o.i)};};
    const swRows=swings.map(o=>{const j=o.j,u=o.up.d[j],dn=o.dn.d[j];return {name:o.e.name,c:o.e.c,g:j,ab:swAb(o.e),up:u>0.05?swPick(o.up,j):null,dn:dn<-0.05?swPick(o.dn,j):null};}).filter(r=>(r.up||r.dn)&&(!r.up||r.up.c)&&(!r.dn||r.dn.c));
    const swingCard=swRows.length?`<div class="more" style="margin:4px 0 16px"><div class="mcard closecard cs-news"><div class="mkick">Swings of the night</div><div class="mh">Where each party gained and lost the most</div>${swingDeck(swRows)}</div></div>`:'';
    // ---- how the factions fared: Labor caucus, Liberal and Nationals party rooms (House and Senate together), before and after the count
    const FACM=(()=>{const RET=S.retire||{},isCoa=g=>g===1||g===NATI,memb=[];
      const roomOf=(s,n)=>isNationalsMember(n)?'NAT':coaSub(s,1,null)==='NAT'&&s.st!=='QLD'?'NAT':'LIB';
      D.seats.forEach((s,i)=>{const n=HELDBY[s.n]||s.mem,g=gOf(s);if(!n||!(g===0||isCoa(g)))return;const ret=!!RET[s.n],w=R.likely[i],keep=!ret&&(g===0?w===0:isCoa(w));
        const pk=g===0?'ALP':roomOf(s,n);memb.push({n,pk,ret,keep,where:s.n,k:FAC[n]||(pk==='NAT'?'N_'+s.st:'NONE')});});
      SENATE.forEach(x=>{if(x.k!=='ALP'&&x.k!=='COA')return;const f=senFate(x),pk=x.k==='ALP'?'ALP':(x.room==='N'||(FAC[x.n]||'').startsWith('N_'))?'NAT':'LIB';
        memb.push({n:x.n,pk,ret:false,keep:!!(f.cont||f.hold),where:'Senate',k:FAC[x.n]||(pk==='NAT'?'N_'+x.st:'NONE')});});
      Object.entries(S.cand||{}).forEach(([sn,v])=>{if(!v.n)return;const i=D.seats.findIndex(x=>x.n===sn);if(i<0)return;const w=R.likely[i];if(!(w===v.g||(v.g===1&&isCoa(w))))return;
        const pk=v.g===0?'ALP':roomOf(D.seats[i],v.n);memb.push({n:v.n,pk,ret:false,keep:true,where:sn,k:FAC[v.n]||'NONE',cand:true});});
      const nw={ALP:0,LIB:0,NAT:0},pkW=(s,w,i)=>w===0?'ALP':isCoa(w)?(coaSub(s,w,R.base[i])==='NAT'?'NAT':'LIB'):null;
      D.seats.forEach((s,i)=>{const pk=pkW(s,R.likely[i],i);if(!pk)return;const was=memb.find(m=>m.where===s.n&&m.keep);if(!was)nw[pk]++;});
      S2.states.forEach((st,k)=>{const W=R.senCentral.st[k].won;[['ALP',['ALP'],x=>x.k==='ALP'],['LIB',['COA'],x=>x.k==='COA'&&x.room!=='N'],['NAT',['NAT'],x=>x.k==='COA'&&x.room==='N']].forEach(([pk,ks,f])=>{
        const won=ks.map(x=>SK.indexOf(x)).filter(g=>g>=0).reduce((a,g)=>a+(W[g]||0),0),held=SENATE.filter(x=>x.st===st&&f(x)&&(S.dd||x.term===2028)&&senFate(x).hold).length;nw[pk]+=Math.max(0,won-held);});});
      // the faction rule for leadership: the largest faction left standing, then its most senior figure
      // the new leader: a surviving frontbencher first, with the largest faction favoured but not certain; if the frontbench is gone, a more open field
      // a leader who has been replaced (the sitting leader before a swap) cannot come back if their successor falls
      const PAST=pty=>{const now=(S.ldr||{})[pty];return [...new Set(DATA.leaders.filter(l=>l.party===pty&&l.sel).map(l=>l.name).concat(BASE.ldr&&BASE.ldr[pty]?[BASE.ldr[pty]]:[]).concat(FORMER[pty]||[]))].filter(n=>n&&n!==now);};
      const pastOf={ALP:PAST('Labor'),LIB:PAST('Coalition'),NAT:PAST('Nationals')};
      const pick=(pk,cur)=>{const alive=memb.filter(m=>m.pk===pk&&(pk!=='LIB'||!isNationalsMember(m.n))&&!DATA.leaders.some(l=>l.name===m.n&&l.scenarioOnly)&&m.keep&&m.n!==cur&&!(pastOf[pk]||[]).includes(m.n));if(!alive.length)return null;
        // leaders come from the House unless the party has been reduced to a handful of MPs there
        const house=alive.filter(m=>m.where!=='Senate'),pool=house.length>=5?house:alive;
        const cnt={};alive.forEach(m=>{if(FACORD[m.k])cnt[m.k]=(cnt[m.k]||0)+1;});const big=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0]||null,share=k=>(cnt[k]||0)/(cnt[big]||1);
        // the same result always gives the same winner, so the report does not change each time it is redrawn
        let h=2166136261;for(const ch of pk+'|'+cur+'|'+R.likely.join(''))h=Math.imul(h^ch.charCodeAt(0),16777619);
        const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);h^=h>>>16;return (h>>>0)/4294967296;};
        const draw=(arr,wf)=>{const ws=arr.map(wf),t=ws.reduce((a,b)=>a+b,0);let r=rnd()*t;for(let k=0;k<arr.length;k++){r-=ws[k];if(r<=0)return arr[k];}return arr[arr.length-1];};
        const senior=m=>{const o=FACORD[m.k]||[],x=o.indexOf(m.n);return x>=0&&x<6?1.5:1;};
        const FRONT=new Set((pk==='ALP'?CABINET:SHADOW).map(x=>x[0])),front=pool.filter(m=>FRONT.has(m.n));
        const m=front.length?draw(front,m=>(m.k===big?4:1+2*share(m.k))*senior(m)):draw(pool,m=>1+share(m.k));
        return {n:m.n,k:FACORD[m.k]?m.k:null,big,front:front.length>0,size:cnt[m.k]||0};};
      return {memb,nw,pick};})();
    const facCard=(()=>{if(isLaborSplit())return '';const memb=FACM.memb,nw=FACM.nw;
      const nm=k=>FACN[k][0];
      const sec=(pk,title,keys)=>{const M=memb.filter(m=>m.pk===pk);if(!M.length)return '';
        const bef=keys.map(k=>M.filter(m=>m.k===k&&!m.cand).length),aft=keys.map(k=>M.filter(m=>m.k===k&&m.keep).length),T0=M.filter(m=>!m.cand).length,T1=aft.reduce((a,b)=>a+b,0)+nw[pk];
        const bar=(arr,ex)=>{const tot=Math.max(1,arr.reduce((a,b)=>a+b,0)+ex);return `<div class="facbar">${arr.map((v,x)=>v?`<i style="width:${(v/tot*100).toFixed(2)}%;background:${FACN[keys[x]][1]}" title="${nm(keys[x])}: ${v}"></i>`:'').join('')}${ex?`<i style="width:${(ex/tot*100).toFixed(2)}%;background:${FACN.NEW[1]}" title="New members: ${ex}"></i>`:''}</div>`;};
        const rows=keys.map((k,x)=>{if(!bef[x])return '';const d=aft[x]-bef[x],gone=M.filter(m=>m.k===k&&!m.keep),lost=gone.filter(m=>!m.ret),ret=gone.filter(m=>m.ret);
          let now=null,was=null;if(FACORD[k]){const alive=new Set(M.filter(m=>m.k===k&&m.keep).map(m=>m.n));was=FACORD[k].find(n=>M.some(m=>m.n===n));now=FACORD[k].find(n=>alive.has(n))||[...alive][0]||null;}
          // unaligned members have no leading figure: the party logo stands in
          const una=k==='LU'||k==='LBU';if(una){now=null;was=null;}
          const wm=was&&M.find(m=>m.n===was),pic=una?PHOTO[k==='LU'?'_logo_ALP':'_logo_LIB']:now?phOf(now):null;
          const lead=una?'':FACORD[k]?(now?`<div class="fclead">${now}<small>${was&&was!==now?`Leading figure since ${sur(was)} ${wm.ret?'retired':'lost '+(wm.where==='Senate'?'a Senate seat':wm.where)}`:'Leading figure'}</small></div>`:`<div class="fclead">No one left in Parliament</div>`):'';
          const lostTxt=lost.length?`<div class="fcgone">Lost: ${lost.slice(0,4).map(m=>`${m.n} <span>(${m.where})</span>`).join(', ')}${lost.length>4?` and ${lost.length-4} more`:''}</div>`:'';
          const retTxt=ret.length?`<div class="fcgone">Retired: ${ret.slice(0,3).map(m=>m.n).join(', ')}${ret.length>3?` and ${ret.length-3} more`:''}</div>`:'';
          const ini=(now||FACN[k][0]).replace(/'/g,'').split(' ').filter(Boolean).map(w=>w[0]).join('').slice(0,2);
          return `<div class="fcrow" style="--fc:${FACN[k][1]}"><div class="fcpic${una?' fclogo':''}">${pic?`<img src="${pic}" alt="">`:`<span>${FACORD[k]?ini:'–'}</span>`}</div>
            <div class="fcmain"><div class="fcn">${FACN[k][0]}</div>${lead}${lostTxt}${retTxt}</div>
            <div class="fcnum"><b>${aft[x]}</b><span>was ${bef[x]}</span>${d?`<em class="${d>0?'up':'dn'}">${d>0?'+':'−'}${Math.abs(d)}</em>`:`<em class="eq">±0</em>`}</div></div>`;}).join('');
        return `<div class="facparty"><div class="facph"><span>${title}</span><small>${T0} before · ${T1} after</small></div>
          <div class="facbars"><span>Before</span>${bar(bef,0)}<span>After</span>${bar(aft,nw[pk])}</div>${rows}
          ${nw[pk]?`<div class="fcrow fcnew" style="--fc:${FACN.NEW[1]}"><div class="fcpic"><span>+</span></div><div class="fcmain"><div class="fcn">New members</div><div class="fcgone">Factions to be decided once the new ${pk==='ALP'?'caucus':'party room'} meets</div></div><div class="fcnum"><b>${nw[pk]}</b><span>new</span></div></div>`:''}</div>`;};
      const A=k=>memb.filter(m=>m.k===k&&m.keep).length,B=k=>memb.filter(m=>m.k===k).length;
      const hd=(()=>{const l=A('LL'),r=A('LR'),m=A('LM'),n=A('NR');
        const lab=l===r?`Labor’s Left and Right finish level on ${l}`:`Labor’s ${l>r?'Left':'Right'} ${(B('LL')>B('LR'))===(l>r)?'keeps':'takes'} the upper hand, ${Math.max(l,r)} to ${Math.min(l,r)}`;
        const lib=m===n?`, and the Liberal moderates and National Right are level`:m>n?`, while the Liberal moderates now outnumber the National Right`:`, while the National Right ${B('NR')>B('LM')?'still dominates':'now dominates'} the Liberal party room`;
        return lab+lib;})();
      const facNarr=(()=>{const l=A('LL'),r=A('LR'),m=A('LM'),n=A('NR'),F=XT.FACT||{};
        const s1=a<=15?F.labRump:l>r+4?F.labL:r>l+4?F.labR:F.labBal;
        const s2=co<=15?F.libRump:n>m+4?(co>=76?F.libNRwin:F.libNRloss):m>=n?F.libMod:'';
        const s3=SPLIT&&(c[NATI]||0)>co?F.natTag:'';
        return [s1,s2,s3].filter(Boolean).join(' ');})();
      return `<div class="mcard flipcard faccard"><div class="mkick">How the factions fared</div><div class="mh">${hd}</div>
        ${sec('ALP','Labor caucus',['LL','LR','LU','NONE'])}${sec('LIB','Liberal party room',['LM','NR','CR','LBU','NONE'])}${sec('NAT','Nationals party room',['N_NSW','N_VIC','N_QLD','NONE'])}
        ${facNarr?`<p class="facnarr"><b>What the result means for the factions.</b> ${facNarr}</p>`:''}
        <p class="fmore">Members of both houses, by the faction they are reported to belong to. The Nationals have no formal factions, so they are grouped by state branch; Queensland’s LNP members who sit with the Nationals are counted there. Leading figure: the most senior member still in Parliament. New members' factions are not yet known.</p></div>`;})();
    const more=`<div class="more"><h4>More from XYZ News</h4>

      ${facCard}</div>`;
    // ---- presented as a next-morning news article (fictional outlet and reporters)
    let h=(Math.imul(seed,2654435761)^Math.imul(RUNNO+1,40503)^BYSALT)>>>0||1; const rnd=n=>{h=(h^(h<<13))>>>0;h=(h^(h>>>17))>>>0;h=(h^(h<<5))>>>0;return h%n;}; for(let k=0;k<4;k++)rnd(2);
    const FN=['Harriet','Sam','Priya','Tom','Mei','Jack','Olivia','Lachlan','Ruby','Daniel','Grace','Aaron','Isla','Nikhil','Chloe','Hamish','Aisha','Ben','Sienna','Matilda','Josh','Anika','Liam','Zara','Declan','Hannah','Callum','Leila','Oscar','Bridget','Tariq','Ella','Fergus','Yasmin','Ned','Georgia','Kai','Imogen','Dominic','Mia','Rhys','Talia','Hugo','Sophie','Arjun','Lucy','Finn','Nadia'];
    const LN=['Lowe','Okafor','Natarajan','Whitaker','Chau','Fennessy','Brandt','Murray','Castellano','Ngata','Pemberton','Kowalski','McTavish','Rao','Nguyen','Papadopoulos','Gallagher','Singh','Bellamy','Tran','Hollis','Mahmoud','Doyle','Fitzgerald','Kaur','Sorensen','Barlow','Haddad','Quinlan','Mendoza','Ashby','Petrovic','Chen','Donnelly','Ward','Ibrahim','Larkin','Moretti','Hughes','Tanaka','O\'Brien','Vella','Kerr','Abboud','Sutherland','Lim','Costa','Reid'];
    const NAMES=null;
    const ROLES=['political reporter','chief political correspondent','national affairs editor','elections analyst','political editor'];
    const n1=FN[rnd(FN.length)]+' '+LN[rnd(LN.length)]; let n2=FN[rnd(FN.length)]+' '+LN[rnd(LN.length)]; if(n2.split(' ')[0]===n1.split(' ')[0]) n2=FN[(FN.indexOf(n1.split(' ')[0])+7)%FN.length]+' '+n2.split(' ')[1];
    const r1=ROLES[rnd(ROLES.length)], r2=ROLES.filter(r=>r!==r1)[rnd(ROLES.length-1)];
    // election day: historical election date or the default date moved by any election-timing event; the article runs the next morning
    const eday=elDate();
    const next=new Date(eday); next.setDate(next.getDate()+1);
    const dfmt=d=>d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).replace(',','');
    const tm=(hh,mm)=>`${hh%12||12}:${String(mm).padStart(2,'0')}${hh<12?'am':'pm'}`;
    const posted=tm(rnd(2),rnd(60)), updated=tm(7+rnd(4),rnd(60));
    // news headline
    // headlines in the style of ABC election-night copy: sentence case, the leader’s name, the result, then the twist
    const lostSeat=(n,j)=>{if(j===GI('CSA')&&NEWL[n]&&NEWL[n].p==='Community Strong'){const i=D.seats.findIndex(x=>x.n===NEWL[n].s);if(i>=0&&(R.likely[i]===j||R.likely[i]===4))return null;}const l=DATA.leaders.find(x=>x.name===n);if(!l||!l.seat||/Senat|Not in/.test(l.seat))return null;const sn=l.seat.replace(/ \(.*\)$/,''),i=D.seats.findIndex(x=>x.n===sn);return i>=0&&R.likely[i]!==j?sn:null;};
    const cLost=lostSeat(C,1),lLost=lostSeat(L,0),isAlbo=L==='Anthony Albanese';
    const tail=cLost?` as ${C} loses seat of ${cLost}`:on>co&&sec!==3?' as One Nation overtakes Coalition':on>=20&&!(top===3||sec===3)?` as One Nation surges to ${on} seats`:'';
    const labHL=()=>a>=90?(isAlbo?`Anthony Albanese wins third term in landslide`:`Labor wins landslide third term under ${L}`)
      :a>=85?`Labor re-elected with comfortable ${a}-seat majority`:a>=81?(isAlbo?`Albanese secures third term with ${a}-seat majority`:`Labor wins ${a}-seat majority, ${L} returned as prime minister`)
      :a>=78?`Labor holds on to slim ${a}-seat majority`:`Labor clings to power with ${a} seats`;
    const HL0={'One Nation tops the count':`One Nation emerges as largest party in election shock${maj?`, ${O} to become prime minister`:`, ${76-on} seats short of majority`}`,
      'The Coalition returns':`Coalition wins election, ${C} to become prime minister${lLost?` as ${L} loses seat of ${lLost}`:''}`,
      'A Coalition landslide':`Coalition sweeps back to power in landslide, ${C} to become prime minister${lLost?` as ${L} loses seat of ${lLost}`:''}`,
      'Coalition scrapes home':`Coalition edges into power with slim ${co}-seat majority under ${C}${lLost?` as ${L} loses seat of ${lLost}`:''}`,
      'A Labor landslide':labHL()+tail,
      'Labor wins comfortably':labHL()+tail,
      'Labor scrapes home':labHL()+tail,
      'Labor holds on':labHL()+tail,
      'Labor returned':labHL()+tail,
      'Labor routed':maj?`Labor routed as ${co>=on?`${C}'s Coalition`:'One Nation'} surges${lLost?`, ${L} loses seat of ${lLost}`:`, ${L} concedes defeat`}`:`Labor routed as ${co>=on?'Coalition':'One Nation'} surges to ${Math.max(co,on)} seats, but no party reaches 76`,
      'A hung parliament':(()=>{const n=76-a,sh=`${n} seat${n===1?'':'s'} short`,xb=c.reduce((t,v,j)=>t+(j!==0&&j!==1&&j!==3&&j!==NATI?v:0),0),cur0=DATA.current[0];
        // several hung-parliament headlines, chosen by what stands out in this result
        if(gr>=6)return `Greens win record ${gr} seats as Labor falls ${sh} of majority`;
        const opts=[];if(on>=30)opts.push(`One Nation’s ${on} seats leave Labor ${sh} in hung parliament`);
        if(xb>=10)opts.push(`Crossbench holds balance of power as Labor falls ${sh} of majority`);
        if(gr>=3&&xb>=8)opts.push(`Greens and independents hold the keys as Labor falls ${sh}`);
        if(cur0-a>=20)opts.push(`Labor loses majority as ${isAlbo?'Albanese':L} faces minority government talks`);
        if(co>=35&&co>=on)opts.push(`Coalition comeback forces hung parliament, Labor ${sh}`);
        opts.push(`Hung parliament looms as Labor falls ${sh} of majority`);
        return opts[(a*7+on*3+co)%opts.length];})(),
      'A hung parliament, the Coalition ahead':(()=>{const H=XT.HL_COA||[],xbc=c.reduce((t,v,j)=>t+(j!==0&&j!==1&&j!==3&&j!==NATI?v:0),0),o=[];
        if(on>=30&&H[0])o.push(H[0]);if(xbc>=10&&H[1])o.push(H[1]);if(gr>=3&&xbc>=8&&H[2])o.push(H[2]);if(co-(DATA.current[1]||0)>=25&&H[3])o.push(H[3]);if(a>=60&&H[4])o.push(H[4]);o.push(H[5]||'Hung parliament looms as Coalition wins most seats but falls short of majority');
        return fillT(pk(o,'hlc'),{on,n:76-co,leader:C});})(),
      'Deadlock: grand coalition talk':`No clear winner as neither side can reach 76, grand coalition floated`,
      'Deadlock: no path to 76':`Election deadlock: no party or bloc can form government as fresh poll looms`,
      'Labor largest, but the right has the numbers':`Labor wins most seats, but ${on>co+(c[NATI]||0)?O:C} could take power in Coalition–One Nation deal`,
      'Coalition largest, but Labor can govern':`Coalition wins most seats, but ${labShort} on track to keep power with crossbench support`,
      'One Nation largest, but locked out':`One Nation wins most seats but faces being locked out of power`};
    if(top===NATI){const nl0=S.ldr['Nationals']||'Matt Canavan';HL0[head]=maj?`Nationals win government in historic upset, ${sur(nl0)} to become Prime Minister`:`Nationals finish as largest party for the first time, ${sur(nl0)} eyes The Lodge`;}
    const HL=new Proxy(HL0,{get:(o,k)=>o[k]||(head.includes('wins government')||head.includes('win a majority')?`${head} with ${sN(tn)} in historic upset`:head.includes('tops the count')?`${head}: ${PN(top)==='the Greens'?'Greens':cap(PN(top))} largest party on ${sN(tn)}`:k)});
    const oppNew=maj&&[0,1].includes(top)&&![0,1].includes(sec)&&sec!==4;
    const short=[];
    short.push(!maj&&![0,1,3].includes(top)?`No party has won a majority. ${cap(PN(top))} ${top===4||top===2?'are':'is'} the largest group with ${sN(tn)}.`:maj&&![0,1].includes(top)?`${cap(PN(top))} ${top===4||top===2?'have':'has'} won majority government with ${sN(tn)}.`:co>=76?`The Coalition has won majority government with ${co} seats.`:a>=76?`Labor has been returned with ${a} seats, ${a-75} more than it needs for a majority.`:`No party has won a majority. Labor has ${a} seats, the Coalition ${co} and One Nation ${on}.`);
    short.push(maj&&![0,1,3].includes(sec)&&[0,1].includes(top)?`${cap(PN(sec))} (${sN(c[sec])}) will form the official Opposition, ahead of ${[0,1,3].filter(j=>j!==top).sort((x,y)=>c[y]-c[x]).map(j=>`${PN(j)} (${c[j]})`).join(' and ')}.`:![0,1,3].includes(top)?`${cap(PN(sec))} ${sec===4||sec===2?'are':'is'} second with ${sN(c[sec])}${[0,1,3].filter(j=>j!==sec&&j!==top).map(j=>`; ${j===0?'Labor has':j===1?'the Coalition has':'One Nation has'} ${sN(c[j])}`).join('')}.`:on>co?`One Nation (${sN(on)}) has won more seats than the Coalition (${co}) for the first time.`:(on>DATA.current[3]?`One Nation has won ${sN(on)}, up from ${DATA.current[3]} before the election.`:on<DATA.current[3]?(on===0?`One Nation has been wiped out of the House, losing both the seats it held before the election.`:`One Nation falls to ${sN(on)}, down from ${DATA.current[3]} before the election.`):`One Nation holds its ${sN(on)}.`));
    short.push(negDeal?(negDeal.kapBacked?`Katter’s Australian Party (${sN(kapK)}) backed ${negDeal.govNm} to assemble ${negDeal.tGov} votes on the floor of the House.`:`${cap(negDeal.govNm)} assembled ${negDeal.tGov} votes${negDeal.allB.length?` with ${list(negDeal.allB)}`:''} to form minority government.`):![0,1,3].includes(top)?(maj?`${cap(PN(sec))} will lead the Opposition; ${150-tn-c[sec]} MPs sit on the crossbench.`:`To govern, ${PN(top)} will need ${76-tn} more seats from ${PN(sec)} or the crossbench.`):c.every(v=>v<76)?(xb.length?`The crossbench, including ${list(xb)}, will decide who governs.`:'The crossbench will decide who governs.'):(falls.length?cap(list(falls))+'.':`The crossbench will have ${150-tn-c[sec]} members.`));
    {const cb=coaBreak()[1];if(cb&&!SPLIT&&co>0){const parts=Object.entries(cb).filter(([,v])=>v).sort((x,y)=>y[1]-x[1]).map(([k,v])=>`${{LIB:'Lib',NAT:'Nat',LNP:'LNP',CLP:'CLP'}[k]} ${v}`);if(parts.length>1)short.push(`Within the Coalition’s ${co} seats: ${list(parts)}.`);}}
    const special=['Labor largest, but the right has the numbers','Coalition largest, but Labor can govern','One Nation largest, but locked out','Katter holds the balance of power'].includes(head)||head.startsWith('Deadlock');
    if(special){const k=short.findIndex(s=>s.startsWith('The crossbench, including')||s==='The crossbench will decide who governs.');if(k>=0)short.splice(k,1);}
    if(head.startsWith('Deadlock'))short.push(`${leftOK?`Labor could govern only with ${nums(leftNeedX)} crossbenchers`:`Neither bloc can reach 76: Labor and its allies have ${nonRight}`}; the Coalition and One Nation have ${rightTot}.${a+co+ntS>=76?` Only a Labor–Coalition grand coalition (${a+co+ntS}) has a clear majority.`:''}`);
    else if(head==='Katter holds the balance of power')short.push(`Katter’s Australian Party (${sN(kapK)}) can tip Labor (${a}) or the Coalition and One Nation (${rightTot}) over the line.`);
    else if(head==='Labor largest, but the right has the numbers')short.push(`A Coalition–One Nation deal (${rightTot} seats) would have the numbers to govern; Labor and its allies have ${nonRight}.`);
    else if(head==='Coalition largest, but Labor can govern'||head==='One Nation largest, but locked out')short.push(`Labor and the crossbench (${nonRight}) have the numbers to govern; the right has ${rightTot}.`);
    const nGen=short.length;
    short.push(...seatShort);
    const nt=c[NATI]||0, NL=S.ldr['Nationals']||'Matt Canavan', lib=c[1], N0=DATA.split.cur[1], vN=nt>=N0?'good':nt>=Math.ceil(N0*0.55)?'mid':'bad';
    const capS=canCap()?' Canavan himself makes the jump to the lower house, winning Capricornia.':' Worse, Canavan loses Capricornia and is left without a seat in Parliament.';
    const NATL={'Matt Canavan':{good:`Canavan’s bet that the Nationals could out-fight One Nation in the bush on their own terms pays off: the party holds ${sN(nt)}, ${nt>N0?'up from':'matching'} the ${N0} it took into the election.${capS}`,
        mid:`Canavan’s go-it-alone strategy delivers a mixed night: ${sN(nt)}, down from ${N0}, as One Nation bites into the party’s heartland.${capS}`,
        bad:`The split proves disastrous for the Nationals. Reduced to ${sN(nt)} from ${N0}, Canavan’s party is swamped by One Nation across regional Queensland and New South Wales, and its future as a separate force is in doubt.${capS}`},
      'Darren Chester':{good:`Chester’s steady, local-member style holds the Nationals together on their own: ${sN(nt)}, ${nt>N0?'up from':'matching'} ${N0}.`,
        mid:`Chester keeps the Nationals alive as an independent force, but at a price: ${sN(nt)}, down from ${N0}.`,
        bad:`Chester’s moderate pitch finds few takers in a bush turning to One Nation. The Nationals fall to ${sN(nt)} from ${N0}.`},
      'Kevin Hogan':{good:`Kevin Hogan, the former deputy leader from Page, leads the Nationals to ${sN(nt)} in their own right, ${nt>N0?'up from':'matching'} ${N0}. The north coast’s quiet operator has had a loud night.`,
        mid:`Hogan holds the Nationals together after the split, on ${sN(nt)} from ${N0}: bruised, but standing.`,
        bad:`Hogan’s first election as leader is a hard one: the Nationals fall to ${sN(nt)} from ${N0}, squeezed between the Liberals and One Nation.`},
      'Michael McCormack':{good:`Michael McCormack, back in the leadership Barnaby Joyce once took from him, leads the Nationals to ${sN(nt)}, ${nt>N0?'up from':'matching'} ${N0}. A quiet vindication.`,
        mid:`McCormack’s return brings stability but not growth: the Nationals finish on ${sN(nt)}, down from ${N0}.`,
        bad:`McCormack’s second stint ends badly, with the Nationals cut to ${sN(nt)} from ${N0}.`},
      'Bridget McKenzie':{good:`McKenzie’s combative campaign pays off: the Nationals hold ${sN(nt)} running in their own right, ${nt>N0?'up from':'matching'} ${N0}.`,
        mid:`McKenzie leads the Nationals through their first campaign alone and comes out bruised, on ${sN(nt)} from ${N0}.`,
        bad:`McKenzie’s Nationals are routed in their first election outside the Coalition, cut to ${sN(nt)} from ${N0}.`},
      'David Littleproud':{good:`Back in the leadership, Littleproud steers the Nationals through the split with ${sN(nt)}, ${nt>N0?'up from':'matching'} ${N0}.`,
        mid:`Littleproud’s return steadies the Nationals but cannot stop the bleeding: ${sN(nt)}, down from ${N0}.`,
        bad:`Littleproud’s second stint ends in heavy losses: the Nationals are reduced to ${sN(nt)} from ${N0}.`}};
    const continuousNationals=!!originalLeadership('Nationals',NL);
    const nationalText=continuousNationals&&XT.SANDBOX_NATL?.[NL]?XT.SANDBOX_NATL[NL]:(XT.NATL||{})[NL]||(XT.NATL||{})._;
    const nl=fillT((nationalText||{})[vN]||(NATL[NL]||{})[vN]||'',{nt:sN(nt).replace(/ seats?$/,''),ntSeats:sN(nt),N0,upm:nt>N0?'up from':'matching',Leader:NL});
    const bloc=c.some(v=>v>=76)?(a>=76?` With Labor governing in its own right, ${lib===0||nt===0?`${lib===0?'the Liberals, wiped out of the House, and the Nationals':'the Nationals, wiped out of the House, and the Liberals'} must decide whether there is anything left to rebuild: the old §COA§ partners hold just ${sN(lib+nt)} between them.`:`the Liberals (${lib}) and Nationals (${nt}) must decide whether to face three years in opposition apart or rebuild the §COA§: together they hold ${sN(lib+nt)}.`}`:'')
      :lib+nt>=76?` Together the Liberals (${lib}) and Nationals (${nt}) hold ${lib+nt} seats, enough to govern if they can stitch the §COA§ back together, and both leaders will face intense pressure to do it within days.`
      :lib+nt+on>=76?` The Liberals (${lib}), Nationals (${nt}) and One Nation (${on}) together reach ${lib+nt+on}: a three-way deal is the right’s only path to government.`
      :` Even together, the Liberals (${lib}) and Nationals (${nt}) are well short of a majority.`;
    const natSenR=/Senat/.test((DATA.leaders.find(l=>l.name===NL&&l.party==='Nationals')||{}).seat||'');
    const natGov=(lib+nt>=76||(govSides&&lib+nt>0&&lib>=a))?' '+(natSenR?fillT(pk(XT.NAT_REUNITE_SEN,'nat_reunite_sen'),{...pv(NL),leader:NL}):`If the two parties do reunite in government, ${NL} is the Liberals' obvious Deputy Prime Minister.`):'';
    const natBeat=SPLIT&&nt>=N0&&co<(DATA.split.cur[0]||0)?' '+fillT(pk(XT.COA_NATBEAT,'coa_natbeat'),{surname:sur(C),nt}):'';
    const natPara=`This was the first election since the Liberals and Nationals tore up their §COA§ agreement and ran candidates against each other in the regions. ${nl}${bloc}${natGov}${natBeat}`;
    // wipeouts: a major party left with no House seats at all
    if(S.cind){const k=P.findIndex(g=>g.ab==='CSA'),n=c[k];short.push(`Community Strong, which absorbed five sitting community independents before the campaign, finishes with ${sN(n)} (it went in with ${DATA.current[k]}).`);}
    let tbPara='';
    if(TB()){const wi=D.seats.findIndex(s=>s.n==='Wentworth'),won=wi>=0&&R.likely[wi]===iCSA,wv=wi>=0?R.prob[wi][iCSA]:0;
      tbPara=won?`And ten years after he walked out of Parliament, Malcolm Turnbull is coming back. Standing in Wentworth, the harbourside seat he held from 2004 to 2018, in place of sitting member Allegra Spender, the former prime minister wins it again for Community Strong.`
        :`Malcolm Turnbull’s comeback falls short in his own backyard. The former prime minister stood for Community Strong in Wentworth, the seat he held from 2004 to 2018, and drew crowds, cameras and plenty of Liberal anxiety, but not enough votes.`;
      short.push(won?'Former prime minister Malcolm Turnbull wins back Wentworth for Community Strong.':'Malcolm Turnbull fails in his bid to win back Wentworth for Community Strong.');}
    const wipe=[], seatOf=n=>{const l=DATA.leaders.find(x=>x.name===n);return l&&l.seat?l.seat.replace(/ \(.*\)$/,''):'';}, inHouse=n=>{const s=seatOf(n);return s&&!/Senator/.test(s);};
    const WP=k=>{const p=(XT.WIPE||{})[k]||[];return p.length?p[hsh('wipe_'+k)%p.length]:['',''];};
    const FE={'Anthony Albanese':1996,'Jim Chalmers':2013,'Tanya Plibersek':1998,'Richard Marles':2007,'Tony Burke':2004,'Chris Bowen':2004,"Clare O'Neil":2013,'Jason Clare':2007,'Anika Wells':2019,'Mark Butler':2007,'Madeleine King':2016,'Ed Husic':2010};
    const noSeat=t=>t.replace(/\s*\((?:who lost|losing|having lost) \{seat\}(?: in the process)?\)/,'').replace(/^Having lost \{seat\} in the rout, /,'');
    if(a===0){const ls=seatOf(L),[m0,t0]=WP('lab');wipe.push(fillT(m0,V0()));
      if(inHouse(L)&&t0){const y=FE[L]?eday.getFullYear()-FE[L]:0;wipe.push(fillT(y<=1?t0.replace('{his/her} home for {years} years','{his/her} home seat'):t0,{...pv(L),seat:ls,years:y}));}
      else wipe.push(`${L} went down with the rest of the party, and conceded to a near-empty function room. History will not be gentle: ${he(L)} will be remembered as the leader who took the party of Curtin, Chifley, Whitlam and Hawke from the government benches to nothing in a single night.`);
      short.push('Labor is wiped out of the House of Representatives for the first time in its history.');}
    if(!SPLIT&&co===0){const [m0,t0]=WP('coa');wipe.push(fillT(m0,V0()));if(t0)wipe.push(fillT(inHouse(C)?t0:noSeat(t0),{...pv(C),seat:seatOf(C)}));
      short.push('The Liberal and National parties are wiped out of the House: not one seat.');}
    if(SPLIT&&lib===0){const [m0,t0]=WP('lib');wipe.push(fillT(m0,V0()));if(t0)wipe.push(fillT(inHouse(C)?t0:noSeat(t0),{...pv(C),seat:seatOf(C)}));
      short.push('The Liberal Party fails to win a single House seat.');}
    if(SPLIT&&nt===0){const [m0,t0]=WP('nat');wipe.push(fillT(m0,V0()));if(t0)wipe.push(fillT(t0,{...pv(NL),seat:seatOf(NL),inH:inHouse(NL)}));
      short.push('The Nationals are wiped out of the House, losing every seat.');}
    if(on===0&&DATA.current[3]>0){wipe.push(fillT(WP('on')[0],{...V0(),...pv(O)}));
      short.push('One Nation loses every House seat it held.');}
    if(gr===0&&DATA.current[2]>0){wipe.push(fillT(WP('grn')[0],{...V0(),...pv(G)}));}
    if(csa===0&&DATA.current[iCSA]>0){const CC=XT.WIPE_CSACLOSE||{},cs0=(DATA.leaders.find(l=>l.name===CL&&l.party==='Community Strong')||{}).seat||'';
      const close=CC[CL]||(CL!=='No formal leader'?fillT(CC['Scamps / Ryan / Chaney / Haines']||'',{...pv(CL),seat:cs0.replace(/ \(.*\)$/,'')}):'');
      wipe.push(fillT(WP('csa')[0],{cind:!!S.cind,before:nums(DATA.current[iCSA])})+(close?' '+close:''));}
    if(ind===0&&DATA.current[4]>0){wipe.push(fillT(WP('ind')[0],V0()));}
    if(SPLIT&&nt>0) short.push(`The Nationals, running separately from the Liberals for the first time, win ${sN(nt)} (${N0} before the election); the Liberals win ${sN(lib)}.`);
    const sents=body.split(/(?<=\.)\s+(?=[A-Z])/), paras=sents.length<=3?[sents.join(' ')]:[sents.slice(0,2).join(' '),...(sents.length>6?[sents.slice(2,5).join(' '),sents.slice(5).join(' ')]:[sents.slice(2).join(' ')])];
    const pparas=extra.split('¶').map(s=>s.trim()).filter(Boolean), kparas=kmx.split('¶').map(s=>s.trim()).filter(Boolean);
    // section openers so the report reads as one piece rather than stacked paragraphs
    const topFlip=flipL[0]?flipL[0][0].split('>').map(Number):null;
    // close seats are not declared on the night: a pseudo-random day (2 to 14 days later) and time, the tightest last; recounts when the lead is tiny
    const DECL=x=>{let hsh=0;for(const ch of x.s.n)hsh=(hsh*31+ch.charCodeAt(0))%9973;const r1=(hsh%997)/997,r2=((hsh*37+x.s.n.length*131)%211)/211,lead=Math.round(2*x.m/100*x.s.fv*0.92);
      const rc=lead<100?`Full recount · lead ${lead} votes`:lead<400?`Recount requested · lead ${lead} votes`:'';
      const days=Math.min(14,Math.max(2,Math.round(2+(1-Math.min(1,x.m/0.6))*7+r1*4+(rc?3:0)))),d=new Date(eday);d.setDate(d.getDate()+days);
      const mins=10*60+Math.round(r2*8.5*60),tm=`${((Math.floor(mins/60)+11)%12)+1}:${String(mins%60).padStart(2,'0')}${mins>=720?'pm':'am'}`;
      return {when:`${d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'})}, ${tm}`,rc,lead,days};};
    const CP=callPlan().sort((x,y)=>x.at-y.at),cnt76=new Array(NG).fill(0);let callAt=null,callW=null;for(const p of CP){const w=R.likely[p.i];cnt76[w]++;if(cnt76[w]>=76&&callAt==null){callAt=p.at;callW=w;}}
    const lastP=CP[CP.length-1],lastM=seatMargin(lastP.i),lastS=D.seats[lastP.i];
    const stageX=maj&&lead1!=null?fillT(pk(XT.EN_MAJ,'en_maj'),{W:ld(lead1),PW:where(lead1),R:runNm,PR:where(run1),runUp,time:callAt!=null?clock12(callAt):'midnight'})
      :lead1!=null?fillT(pk(XT.EN_NOMAJ,'en_nomaj'),{L1:ld(lead1),PL1:where(lead1),L2:ld(run1),PL2:where(run1)}):stage;
    const stageY=stageX.replace(/^At in /,'In ').replace(/^At with party faithful, /,'With party faithful, ').replace(/^Addressing supporters with party faithful/,'Addressing party faithful');
    const nightP=`${stageY} `+(callAt!=null?fillT(pk(XT.EN_CALL,'en_call'),{party:callW===0||callW===3?P[callW].n:PN(callW),time:clock12(callAt),early:callAt<1200})+' ':fillT(pk(XT.EN_CALLX,'en_callx'),{time:clock12(lastP.at)})+' ')
      +`The last seat projected was ${lastS.n} in ${STF[lastS.st]}, at ${clock12(lastP.at)}${lastM?`, where ${mapName(lastS,lastM.w,R.base[lastP.i])} led ${mapName(lastS,lastM.r,R.base[lastP.i])} by ${lastM.m<0.5?'just ':''}${lastM.m.toFixed(2)} points`:''}. ${(()=>{const dd=decided.map(DECL),nr=dd.filter(z=>z.rc).length,mx=Math.max(...dd.map(z=>z.days));return fillT(pk(XT.EN_DECL,'decl'),{quick:mx<10,rc:nr>0,n:nums(nr)}).replace(/\bone (formal )?(recount|seat|contest)s\b/,'one $1$2');})()}`;
    const SUB=t=>`<h4 class="news-sub">${t}</h4>`;
    // leadership changes after the election: a leader who loses their seat, or whose party loses badly, is replaced by one of the alternatives
    const SPILLS=(()=>{const out=[],FK={},succ=(pty,j,cur)=>{
        // parties with factions: a surviving frontbencher, the largest faction favoured (see FACM.pick)
        const pk=pty==='Labor'?'ALP':pty==='Coalition'?'LIB':pty==='Nationals'?'NAT':null;
        if(pk){const r=FACM.pick(pk,cur);if(r){FK[pty]=r;return r.n;}}
        // everyone else: the most senior figure from the party’s leadership pool still in Parliament, then its longest-listed MP or senator
        const past=[...new Set(DATA.leaders.filter(l=>l.party===pty&&l.sel).map(l=>l.name).concat(BASE.ldr&&BASE.ldr[pty]?[BASE.ldr[pty]]:[]).concat(FORMER[pty]||[]))].filter(x=>x!==(S.ldr||{})[pty]);const ok=DATA.leaders.filter(l=>l.party===pty&&(pty!=='Coalition'||!isNationalsMember(l.name))&&!l.vaultOnly&&!l.scenarioOnly&&l.name!==cur&&!past.includes(l.name)&&!/^No /.test(l.name)&&(/Senat/.test(l.seat||'')||!lostSeat(l.name,j))).sort((x,y)=>(x.rk??99)-(y.rk??99));const okH=ok.filter(l=>!/Senat/.test(l.seat||''));if((c[j]||0)>=5&&okH.length)return okH[0].name;if(ok.length)return ok[0].name;
        const g=j===NATI?NATI:j,mps=D.seats.map((s,i)=>[s,i]).filter(([s,i])=>gOf(s)===g&&R.likely[i]===g&&(HELDBY[s.n]||s.mem)).map(([s])=>HELDBY[s.n]||s.mem);
        const sk=pty==='Labor'?'ALP':pty==='Greens'?'GRN':pty==='One Nation'?'ON':'COA',room=pty==='Nationals'?'N':pty==='Coalition'?'L':null;
        const sens=SENATE.filter(s=>s.k===sk&&(!room||s.room===room)&&s.n!==cur&&s.n!=='Jordon Steele-John'&&s.n!=='Jordan Steele-John').filter(s=>{const F=senFate(s);return F.cont||F.hold;}).map(s=>s.n);
        const pool=mps.concat(sens).filter(n=>n!==cur&&!past.includes(n)&&(pty!=='Coalition'||!isNationalsMember(n)));if(pool.length)return pool[0];
        // a former leader comes back only when nobody else is left
        const back=(FORMER[pty]||[]).filter(n=>n!==cur&&n!==(S.ldr||{})[pty]&&(pty!=='Coalition'||!isNationalsMember(n))&&!lostSeat(n,j)&&!senLost(n));return back[0]||null;};
      const gv=govSides().gov,nt=c[NATI]||0,senLost=n=>{const sn=SENBY[n];if(!sn)return null;const F=senFate(sn);if(F.retire)return null;return !F.cont&&!F.hold?'their Senate seat':null;};
      const chk=(pty,j,n,room,big,day)=>{if(!n||n==='—')return;const lost=lostSeat(n,j)||senLost(n);if(!lost&&!big)return;const nx=succ(pty,j,n),fr=FK[pty]||null,fk=fr?fr.k:null,gone=DATA.leaders.filter(l=>l.party===pty&&!l.vaultOnly&&!l.scenarioOnly&&l.name!==n&&!/^No /.test(l.name)).map(l=>sur(l.name));out.push({pty,n,next:nx,room,lost,day,gone,fk,fr});};
      chk('Labor',0,L,'Labor caucus',gv!==0&&(maj||a<55),6);
      chk('Coalition',1,C,natLeadsCoa?'Coalition party room':'Liberal party room',gv!==1&&(co<DATA.current[1]-5||co<35),5);
      if(SPLIT)chk('Nationals',NATI,ld(NATI),'Nationals party room',nt<DATA.split.cur[1]-4,5);
      chk('One Nation',3,O,'One Nation',on<DATA.current[3],7);
      chk('Greens',2,G,'Greens party room',gr===0&&DATA.current[2]>0,8);
      return out;})();
    // how the report describes a new leader: frontbench or backbench, and their faction against the largest one
    const whoOf=x=>{const r=x.fr,F=r.k?FACN[r.k][0]:null,B=r.big&&FACN[r.big]?FACN[r.big][0]:null;
      if(r.front)return F?(r.k===r.big?`a frontbencher from the largest faction, the ${F}`:`a frontbencher from the ${F}, who wins the room despite the ${B} having the numbers`):'a senior frontbencher';
      return F?`a ${F} backbencher, with the frontbench gone`:'a backbencher, with the frontbench gone';};
    // what happens next: a dated timeline from election night to the first sitting
    const tl=(()=>{const add=n=>{const d=new Date(eday);d.setDate(d.getDate()+n);return d.toLocaleDateString('en-AU',{weekday:'short',day:'numeric',month:'short'});};
      const govP=govSides().gov,spG=SPILLS.find(x=>x.next&&(x.pty==='Labor'?0:x.pty==='Coalition'?1:x.pty==='One Nation'?3:x.pty==='Greens'?2:NATI)===govP),pmN=spG?spG.next:ld(govP),hasPM=pmN&&pmN!=='—'&&!noL(govP),it=[];
      const settled=maj||!!formOK()||!!negDeal;
      const isGrand=head==='Deadlock: grand coalition talk',isDead=head.startsWith('Deadlock'),careN=lostE(L,0)?'Labor':`${L}`;
      it.push([0,negDeal?`Hung parliament: ${hasPM?pmN:cap(PN(govP))} secures the numbers to govern on ${negDeal.tGov} votes${negDeal.allB.length?` with ${list(negDeal.allB)}`:''}`:`${hasPM?pmN:cap(PN(govP))} claims ${maj?'victory':'the first chance to form government'}; ${maj?`${ld(sec)&&!noL(sec)?ld(sec):cap(PN(sec))} concedes`:'the crossbench is courted'}`]);
      if(!settled){it.push([2,`Caretaker government: ${careN==='Labor'?'Labor':careN} ${careN==='Labor'?'stays in office':'remains Prime Minister'} while the talks continue`]);
        it.push([3,isGrand?'Labor and Coalition negotiating teams hold first talks on a possible grand coalition':'Formal talks with the crossbench begin in Canberra']);
        it.push([10,'Party leaders tell the Governor-General who can win a confidence vote']);
        if(isDead)it.push([60,'If no one can survive a confidence vote, a fresh election becomes likely within months']);}
      else if(!maj)it.push([3,negDeal?`Confidence-and-supply terms finalised with ${negDeal.allB.length?list(negDeal.allB):'the crossbench'}`:'Formal talks with the crossbench begin in Canberra']);
      SPILLS.forEach((x,xi)=>it.push([x.day,x.next&&x.fr&&xi===0?fillT(pk(XT.SPILL1,'spill_report'),{'Party room':x.room,successor:`<b>${x.next}</b>`,who:whoOf(x),surname:sur(x.n),lost:!!x.lost,lostWhat:x.lost||''}):x.next?`${x.room} meets: <b>${x.next}</b>${x.fr?`, ${whoOf(x)},`:''} is elected leader, replacing ${sur(x.n)}${x.lost?`, who lost ${x.lost}`:''}`:`${x.room} meets to replace ${sur(x.n)}${x.lost?`, who lost ${x.lost}`:''}, but with ${list(x.gone)} all gone too, there is no obvious successor`]));
      if(settled)it.push([maj?9:16,`${hasPM?pmN:'The new Prime Minister'} and the ministry are sworn in at Government House, Yarralumla`]);
      else it.push([17,`Earliest likely date for a ${isGrand?'grand coalition':'minority'} ministry to be sworn in, as in 2010, when it took 17 days`]);
      it.push([19,'The AEC declares the last seats; recounts in the closest contests']);
      {const parNum=S.historicalYear===2019?'46th':S.historicalYear===2022?'47th':S.historicalYear===2025?'48th':'49th';
       it.push([40,settled?`The ${parNum} Parliament opens: MPs sworn in, the Speaker elected, the first Question Time`:`The ${parNum} Parliament opens: the vote for Speaker and the first confidence motion test the numbers`]);}
      {const ey=eday.getFullYear();let dj=Math.round((new Date(ey,6,1)-eday)/864e5);if(dj<=0)dj=Math.round((new Date(ey+1,6,1)-eday)/864e5);it.push([S.dd?40:dj,S.dd?'All 76 senators take their seats':'The new senators take their seats on 1 July']);}
      return it.sort((x,y)=>x[0]-y[0]).map(([n,txt])=>`<li><b>${n===0?'Election night':add(n)}</b><span>${txt}</span></li>`).join('');})();
    // reader-chosen government (hung parliaments only)
    const FM=formOK();let formP='',formShort='';
    if(FM){const pm=FM.pm,pt=FM.part,L0=ld(pm),hasL=L0&&L0!=='—'&&!noL(pm)&&!L0.startsWith('Collective'),who=hasL?L0:`The ${P[pm].n} leader`,pn=cap(PN(pm)),ptn=pt>=0?PN(pt):'',
       Lp=pt>=0?ld(pt):null,hasLp=pt>=0&&Lp&&Lp!=='—'&&!noL(pt)&&!Lp.startsWith('Collective'),days=[9,12,16,17,19][(c[pm]+(pt>=0?c[pt]:0))%5],
       larger=P.map((_,j)=>j).filter(j=>j!==4&&c[j]>c[pm]).sort((x,y)=>c[y]-c[x])[0],oppG=govSides().opp;
     const lead=`After ${days} days of negotiations, ${who} has been sworn in as Prime Minister by the Governor-General at Government House in Yarralumla.`
       +(larger!=null?` It is a remarkable outcome: ${PN(larger)} won more seats (${c[larger]}) than ${PN(pm)} (${c[pm]}), but could not show it commanded the House.`:'');
     const deal=FM.arr==='coalition'?` ${pn} and ${ptn} have signed a formal coalition agreement, with cabinet posts shared between them${hasLp?` and ${Lp} sworn in as Deputy Prime Minister`:''}. Together they hold ${sN(FM.n)}.`
       :FM.arr==='cs'?` ${pn} governs alone, but with a written confidence-and-supply agreement: ${ptn}${/s$/.test(ptn)?"'":"'s"} ${nums(c[pt])} MP${c[pt]>1?'s':''} will back the budget and vote down any no-confidence motion${hasLp?`, a deal ${Lp} says came with a long list of conditions`:''}, in exchange for policy wins and a seat at the table on legislation. On paper the arrangement commands ${sN(FM.n)}.`
       :` ${pn} will govern as a minority government with no formal partner, ${76-c[pm]} seats short of a majority, surviving each vote by persuading crossbenchers one bill at a time.`;
     const tail=FM.n>=76?` That is enough to govern, though a single defection would test it.`
       :` That is still short of 76. The other ${150-FM.n} MPs outnumber the government, so it survives only as long as ${oppG!=null?PN(oppG):'the Opposition'} and the rest of the crossbench cannot agree on an alternative. The first no-confidence motion will be the real test.`;
     formP=lead+deal+tail;
     formShort=(`${hasL?L0:pn} forms a ${FM.arr==='coalition'?`${PN(pm).replace(/^the /,'')}–${ptn.replace(/^the /,'')} coalition`:FM.arr==='cs'?`minority government backed by ${ptn} on confidence and supply`:`${PN(pm).replace(/^the /,'')} minority government`} (${sN(FM.n)}).`);}
    const leadSub=pparas.length?(maj?'What it means for the leaders':'The leaders, and what comes next'):'';
    const kmSub=kparas.length?'The crossbench holds the keys':'';
    const kmIntro=kparas.length?`<p class="news-p">${fillT(pk(XT.XBINTRO,'xb_intro'),{many:kparas.length>1,Number:cap(nums(kparas.length))})}</p>`:'';
    // ABC-style "In short" box: two or three plain sentences, then "What’s next?"
    const hon=n=>(SHE.includes(n)?'Ms ':'Mr ')+sur(n), poss=n=>n+(n.endsWith('s')?"'":"'s");
    const gw=govSides().gov,gwL=ld(gw),gwHas=gwL&&gwL!=='—'&&!noL(gw)&&!gwL.startsWith('Collective');
    const sLead=FM&&!S.campaign&&S.greensCSA?`The Green Communities Alliance will form ${FM.n>=76?'a majority':'a minority'} government with ${sN(FM.n)}, bringing together the Greens and Community Strong under their formal coalition agreement.`:FM?`${gwHas?gwL:cap(PN(gw))} will form government after ${PN(gw)} ${FM.arr==='coalition'?`struck a coalition deal with ${PN(FM.part)}`:FM.arr==='cs'?`secured a confidence-and-supply agreement with ${PN(FM.part)}`:'chose to govern in minority'}, with no party winning the 76 seats needed for a majority.`
      :negDeal?`${gwHas?gwL:cap(PN(gw))} will form a ${negDeal.kapBacked&&negDeal.govKey==='ALP'?'Labor–Katter ':negDeal.kapBacked&&negDeal.govKey==='LNP'?'Coalition–Katter ':''}minority government on ${negDeal.tGov} votes${negDeal.allB.length?`, backed by ${list(negDeal.allB)}`:''}, after no party won the 76 seats needed for a majority.`
      :maj&&top===0?fillT(pk(XT.IS.labMaj,'is_lab'),{Leader:L,a,albo:isAlbo})
      :maj&&top===1?fillT(pk(XT.IS.coaMaj,'is_coa'),{leader:C,co})
      :maj?`${cap(PN(top))} ${top===4||top===2?'have':'has'} won majority government with ${sN(tn)}${gwHas?`, and ${gwL} is set to become prime minister`:''}.`
      :fillT(pk(XT.IS.noMaj,'in_short_lead'),{party:PN(top),n:tn});
    const MS=XT.MILESTONE||{},leyLost=C==='Sussan Ley'&&((S.cand||{}).Farrer||{}).n==='Sussan Ley'&&(()=>{const i=D.seats.findIndex(x=>x.n==='Farrer');return i>=0&&!(R.likely[i]===1||R.likely[i]===NATI);})();
    const cSen=co>=76&&/Senat/.test((DATA.leaders.find(l=>l.name===C)||{}).seat||'');
    const natSen=SPLIT&&top===NATI&&maj&&/Senat/.test((DATA.leaders.find(l=>l.name===(S.ldr['Nationals']||'Matt Canavan')&&l.party==='Nationals')||{}).seat||'');
    const mile=co>=76&&C==='Sussan Ley'?MS[leyLost?'Sussan Ley majority, lost Farrer':'Sussan Ley majority']:a>=76&&L==='Ed Husic'?MS['Ed Husic majority']
      :cSen||natSen?fillT(MS['James Paterson or Senate Nationals leader majority'],{Leader:co>=76?C:(S.ldr['Nationals']||'Matt Canavan')})
      :a>=76&&L==='Anika Wells'?MS['Anika Wells majority']:top===2&&maj&&G==='Elizabeth Watson-Brown'?MS['Elizabeth Watson-Brown majority']
      :top===3&&maj&&O==='Pauline Hanson'?MS['Pauline Hanson majority']:top===iCSA&&maj&&CL==='No formal leader'?MS['Community Strong majority, no formal leader']:'';
    const winIn=(n,j)=>{const s0=lostSeat(n,j);if(!s0)return '';const i=D.seats.findIndex(x=>x.n===s0);return mapName(D.seats[i],R.likely[i],R.base[i]);};
    const twist=cLost&&(co>=76||gw===1)?`${C} has lost ${his(C)} ${NEWL[C]&&NEWL[C].t==='c'?'own bid for':'own seat of'} ${cLost} to ${(w=>w==='Independent'?'an independent':w)(winIn(C,1))}, and will lead the government from outside the House until a by-election can be found.`
      :cLost?`Opposition Leader ${C} has lost ${his(C)} ${(NEWL[C]&&NEWL[C].t==='c')||/candidate/.test((DATA.leaders.find(l=>l.name===C)||{}).seat||'')?'bid for':'own seat of'} ${cLost} to ${(w=>w==='Independent'?'an independent':w)(winIn(C,1))}, the second Opposition leader in a row to lose their own seat after Peter Dutton in 2025.`
      :lLost?`${isAlbo?'Prime Minister':'Labor leader'} ${L} has lost ${SHE.includes(L)?'her':'his'} own seat of ${lLost}.`
      :sec===3&&maj?`One Nation has won more seats than the Coalition, putting ${O} in line to lead the official Opposition.`
      :on>=15&&top!==3?`One Nation has surged to ${on} seats, up from ${DATA.current[3]} before the election.`:'';
    // ---- the campaign: what shaped this result, written from the sandbox settings (events, presets, leaders, rules)
    // ---- who swung: for the parties that moved most, the Census measure their seat-by-seat swing tracks most closely
    const demoP=(()=>{const PH={0:['the oldest electorates','the youngest electorates'],1:['the wealthiest seats','the poorest seats'],5:['seats full of renters','seats dominated by home owners'],
        7:['seats with the most university graduates','seats with the fewest university graduates'],12:['seats with the most overseas-born voters','seats where most voters were born in Australia'],
        14:['the most secular seats','the most religious seats'],15:['farming communities','the big cities'],17:['seats with large Muslim communities',null],19:['seats with large First Nations populations',null],
        20:['Chinese-Australian communities',null],21:['South Asian communities',null],23:['seats with the most tradies','seats with the fewest tradies'],26:['mining communities',null],
        28:['public-service seats',null],30:['apartment-heavy inner suburbs','detached-house suburbs'],32:['low-income seats','high-income seats']};
      const ks=Object.keys(PH).map(Number).filter(k=>D.seats[0].cz.length>k),corr=(xs,ys)=>{const n=xs.length,mx=xs.reduce((a,b)=>a+b,0)/n,my=ys.reduce((a,b)=>a+b,0)/n;let sxy=0,sxx=0,syy=0;for(let i=0;i<n;i++){sxy+=(xs[i]-mx)*(ys[i]-my);sxx+=(xs[i]-mx)**2;syy+=(ys[i]-my)**2;}return sxx&&syy?sxy/Math.sqrt(sxx*syy):0;};
      const out=[],usedK=new Set();[[3,'One Nation'],[0,'Labor'],[1,'the Coalition'],[2,'the Greens']].forEach(([j,nm])=>{if(out.length>=2)return;
        const idx=D.seats.map((s,i)=>i).filter(i=>{const o=grpV(D.seats[i].b,D.seats[i])[j],n=grpV(R.base[i],D.seats[i])[j];return o>2||n>2;});if(idx.length<40)return;
        const sw=idx.map(i=>grpV(R.base[i],D.seats[i])[j]-grpV(D.seats[i].b,D.seats[i])[j]),avg=sw.reduce((a,b)=>a+b,0)/sw.length;if(Math.abs(avg)<2)return;
        const r=ks.map(k=>[k,corr(idx.map(i=>D.seats[i].cz[k]),sw)]).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]));
        // phrase for where the swing was biggest in the party’s direction
        const pick=r.map(([k,c])=>{const hi=(c>0)===(avg>0);const t=hi?PH[k][0]:PH[k][1];return t&&Math.abs(c)>0.3&&!usedK.has(k)?[k,t,Math.abs(c)]:null;}).filter(Boolean);if(!pick.length)return;
        const a1=pick[0],a2=pick.find(x=>x[0]!==a1[0]&&!(([7,23].includes(x[0])&&[7,23].includes(a1[0]))));
        usedK.add(a1[0]);if(a2)usedK.add(a2[0]);
        const top=idx.map((i,x)=>[i,sw[x]]).sort((a,b)=>avg>0?b[1]-a[1]:a[1]-b[1])[0],tp=top[1];
        {let k0=0,t=pk(XT.SWUNG,'who_swung|'+nm).replace(/\{group\}/g,()=>'{g'+(++k0)+'}');
         if(!a2)t=t.replace('From {g1} to {g2}','Across {g1}').replace('{g1} and {g2}','{g1}');
         out.push(cap(fillT(t,{Party:nm,g1:a1[1],g2:a2?a2[1]:'',seat:D.seats[top[0]].n,n:Math.abs(tp).toFixed(1),up:avg>0})));}});
      return out;})();
    const campP=(()=>{const E=S.ev||{},ps=[],ev=(k)=>E[k]&&E[k]!=='Default'?E[k]:null,g0=(v,d)=>v>=0?d[0]:d[1];
      const EVT={
        'Recession':`The economy did the government no favours. A recession arrived in the final months of the term, and every quarterly figure became a Coalition attack ad.`,
        'Cost-of-living crisis deepens':`Grocery bills, power prices and rents dominated every street-corner conversation, and the mood in the outer suburbs soured week by week.`,
        'Interest-rate cuts lift the mood':`A run of interest-rate cuts lifted the mood in mortgage-belt seats, and Labor spent the campaign reminding voters who had been in charge when relief arrived.`,
        'Housing crisis worsens':`Housing was the issue that would not go away. Rents climbed again, first-home buyers gave up, and both major parties were punished for a decade of promises.`,
        'Mining / resources boom':`A fresh resources boom filled the budget and Western Australia’s coffers, giving the government room to spend in the campaign’s final weeks.`,
        'Major ministerial scandal':`A ministerial scandal broke mid-campaign and dominated a full week of coverage, knocking the government off its message just as early voting opened.`,
        'Popular budget':`The pre-election budget landed well, with cost-of-living relief that polled strongly and left the Opposition arguing about details.`,
        'Unpopular budget':`An unpopular budget set the tone early. Its cuts were still being litigated on talkback radio on polling day.`,
        'Long-term government fatigue':`After two terms, the "time for a change" mood was hard to shake. Voters struggled to name what a third Labor term was for.`,
        'Broken election promise':`A broken promise from the last campaign returned to haunt the government, replayed in attack ads in every marginal seat.`,
        'Coalition splits (Libs and Nats run against each other)':`The Coalition fought this election as two parties, the Liberals and Nationals running candidates against each other in seats they once shared.`,
        'Leadership spill and infighting':`The Liberals spent much of the term fighting each other, and voters noticed. Leaks, spills and backgrounding followed the party into the campaign.`,
        'Unites behind a strong campaign':`The Coalition, for once, ran a disciplined campaign: one message, no leaks, and a leader who stayed on script for six weeks.`,
        'Drops net zero':`The Coalition’s decision to drop net zero won back some regional voters and lost others in the cities, a trade it may now be counting the cost of.`,
        'Moves to the centre':`The Liberals' lurch back to the centre was aimed squarely at the teal seats, and the party spent the campaign in the leafy suburbs it had lost.`,
        'Candidate scandals':`One Nation was dogged by candidate scandals, with several disendorsed after nominations closed but still on the ballot paper.`,
        'Strong ground campaign':`One Nation built a genuine ground campaign this time, with volunteers on every booth in regional Queensland and the outer suburbs.`,
        'Pauline Hanson retires':`Pauline Hanson’s retirement left One Nation without the face that had defined it for three decades.`,
        'Preference deal with the Coalition':`The Coalition and One Nation swapped preferences, a deal that changed the arithmetic in dozens of regional seats.`,
        'Hits a ceiling (soft vote drifts home)':`One Nation’s soft support drifted home in the final fortnight, as voters who had flirted with a protest vote returned to the major parties.`,
        'Teal / community independent wave':`Community independents ran in more seats than ever, with well-funded campaigns and volunteer armies in the suburbs.`,
        'Greens surge':`The Greens' message on housing and climate cut through with younger voters, especially renters in the inner cities.`,
        'Greens slump':`The Greens struggled to be heard, squeezed between Labor and the independents in their best seats.`,
        'Independents fade':`The independent wave of 2022 and 2025 receded, as voters returned to the major parties in seats once seen as safe for the crossbench.`,
        'Minor-party fragmentation':`The ballot papers were longer than ever. Minor parties stood in nearly every seat, and the major parties' combined vote fell to a record low.`,
        'Labor wins the campaign':`Labor won the campaign itself: a sharper message, fewer mistakes and a leader who looked comfortable on the trail.`,
        'Coalition wins the campaign':`The Coalition won the campaign. Its message was simpler, its leader more disciplined, and it set the agenda for most of the six weeks.`,
        'One Nation breakthrough':`One Nation broke through mid-campaign, with a debate appearance and a viral advertising blitz that took the party into the national conversation.`,
        'Major-party squeeze in the final week':`In the final week, undecided voters broke for the major parties, squeezing the minor-party vote that had looked so strong in the polls.`,
        'Gaffe-ridden Labor campaign':`Labor’s campaign was plagued by gaffes, from costings errors to a leader who could not name the cash rate.`,
        'Security crisis (rally to government)':`A regional security crisis mid-campaign saw voters rally to the government, as they so often do when the world turns dangerous.`,
        'Global downturn':`A global downturn cast a shadow over the campaign, with markets falling and job ads drying up.`,
        'Disaster response praised':`The government’s response to a natural disaster was widely praised, and the Prime Minister’s visits to evacuation centres led every bulletin.`,
        'Disaster response criticised':`The government’s slow response to a natural disaster drew fury in the affected communities, and the images followed it into the campaign.`,
        'Migration surge debate':`Migration numbers became a campaign flashpoint, an argument that helped One Nation and the Coalition and left Labor on the defensive.`,
        'Strong anti-One Nation preferencing':`Voters followed how-to-vote cards that put One Nation last in record numbers, a wall of preferences that cost the party seat after seat.`,
        'One Nation–Coalition preference swap':`One Nation and Coalition voters traded preferences more tightly than ever, turning three-cornered contests into two-horse races.`,
        'Preferences scatter (less predictable)':`Fewer voters followed how-to-vote cards, and preferences scattered in every direction, leaving several counts genuinely unpredictable until late.`,
        'Calm, accurate polls':`The polls were steady throughout and, as it turns out, close to the mark.`,
        'Volatile electorate':`It was the most volatile campaign in memory, with polls swinging week to week and a record number of voters undecided in the final days.`,
        'Polls overstate One Nation':`The polls overstated One Nation, whose vote on the day fell short of what the surveys had promised.`,
        'Polls understate One Nation':`The polls understated One Nation, whose vote on the day exceeded even its own campaign’s expectations.`,
        'A 2019-style miss is coming':`The polls missed again, in the manner of 2019, and the pundits who trusted them spent election night revising their predictions.`,
        'Snap election (March 2027)':`The Prime Minister went to the polls early, in March 2027, a gamble that left the Opposition scrambling for candidates and policies.`,
        'Early election (October 2027)':`The election came early, in October 2027, a decision the government defended as giving voters certainty before a difficult budget.`,
        'Latest possible (September 2028)':`The government held on until the last possible date, September 2028, a delay its critics called a government running out of reasons to exist.`};
      const evs=Object.keys(E).map(ev).filter(x=>x&&EVT[x]&&!(!S.campaign&&S.preset==='One Nation implodes'&&x==='Pauline Hanson retires')).map(x=>EVT[x]);
      // presets that are stories in their own right
      const pre=S.preset||'';
      {const PRE={...(XT.PRESET||{}),...(!S.campaign?(XT.SANDBOX_PRESET||{}):{})},pkey=Object.keys(PRE).filter(k=>pre===k||pre.startsWith(k+':')||pre.startsWith(k+' (')||pre===k.replace('Recreate ','Recreate '))[0];
       if(pkey&&!(S.dd&&pkey==='Early double dissolution')){const mp=P.map((_,j)=>j).filter(j=>j>4&&j!==NATI&&c[j]>0).sort((x,y)=>c[y]-c[x]),mj=a+co+(c[NATI]||0);
         const v={...V0(),...pv(L),maj2:mj,rest:150-mj-on,ind:c[4]?sN(c[4]).replace(/ seats?$/,''):'no',Parties:mp.length?cap(list(mp.map(j=>`${P[j].n} (${c[j]})`))):'Several minor parties',
           'CSA leader':CL,otherMajority:a>=76||co>=76||on>=76,majorityParty:a>=76?'Labor':co>=76?(SPLIT?'the Liberals':'the Coalition'):'One Nation',csaSeats:sN(csa),indSeats:sN(ind),onSeats:sN(on),allianceSeats:gr+csa,allianceSeatText:sN(gr+csa),allianceShortText:sN(Math.max(0,76-gr-csa)),allianceMajority:gr+csa>=76,allianceShort:Math.max(0,76-gr-csa),
           both:c[2]+c[4]+c[iCSA],tn:c[4]+c[iCSA],'Coalition seat':(SHADOW.find(([name])=>name===C)||[])[2]||'their own seat',natKing:co+on<76&&co+on+(c[NATI]||0)>=76,rightSeats:sN(co+on),rightShort:sN(Math.max(0,76-co-on)),short:a<76,notAlbo:L!=='Anthony Albanese',hastie:C==='Andrew Hastie'};
         let t=fillT(PRE[pkey],v);if(pkey==='Minor party chaos'&&!c[4])t=t.replace(/ Independents won no seats\./,'');
          t.split(/\s*(?:—|¶)\s*/).forEach(x=>{if(x.trim())ps.push(x.trim());});}}
      if(S.dd&&(pre||'').startsWith('Early double dissolution'))ps.push(fillT(XT.PRESET['Early double dissolution'],V0()));
      if(S.dd){ps.push(`This was a double dissolution election, the first since 2016. ${PN(gw)==='Labor'?'The government':'Labor'} sought the dissolution after the Senate twice blocked its legislation, and every one of the 76 Senate seats was up for grabs, with a quota of just 7.7 per cent in each state. That lower bar is good news for minor parties, and the new Senate will reflect it.`);}
      {const hos=[],seenH=new Set();
       Object.entries(S.ldr||{}).forEach(([p,n])=>{const r=NEWL[n];if(r&&r.p===p&&r.t==='h'&&!originalLeadership(p,n)&&!seenH.has(n)){seenH.add(n);hos.push({n,r});}});
       if(hos.length===1){const {n,r}=hos[0];ps.push(fillT(pk(XT.SEAT.handoverCamp,'hocamp|'+n),{...pv(n),incumbent:r.inc,year:2027,seat:r.s}));}
       else if(hos.length>=2){ps.push(pk([
         `Several party leaders entered the House ahead of the campaign via 2027 by-elections: ${list(hos.map(h=>`${h.n} in ${h.r.s} (replacing ${h.r.inc})`))}.`,
         `${cap(nums(hos.length))} 2027 by-elections reshaped the front benches before polling day, with ${list(hos.map(h=>`${h.r.inc} stepping aside in ${h.r.s} for ${h.n}`))}.`,
         `The campaign began with ${nums(hos.length)} leaders already back in the House through 2027 by-elections: ${list(hos.map(h=>`${h.n} taking ${h.r.s} from ${h.r.inc}`))}.`
       ],'hocamp_multi'));}}
      if(S.cind&&pre!=="Turnbull’s teal revolt"&&(S.campaign||pre!=='Teal wave 2.0')){
        ps.push(S.campaign?`The decision by five sitting community independents to join Community Strong before the campaign gave the young party a ready-made base of incumbents, and a platform no new party has had since the Australian Democrats in the 1970s.`:S.greensCSA?`Five sitting community independents joined Community Strong before the campaign, bringing its House caucus to seven. David Pocock joined the party’s Senate ticket, giving the alliance a further foothold in the ACT.`:`Five sitting community independents joined Community Strong before the campaign, bringing its House caucus to seven.`);
      }
      if(evs.length){ps.push(evs.slice(0,3).join(' '));if(evs.length>3)ps.push(evs.slice(3,6).join(' '));}
      // a default campaign paragraph when the sandbox changed nothing that tells its own story
      if(!ps.length){const swing=natCentral(),dl=(swing[0]-DATA.prim25[0])*100,don=(swing[3]-DATA.prim25[3])*100,
        big=P.map((_,j)=>[(swing[j]-DATA.prim25[j])*100,j]).filter(x=>x[1]!==3&&x[1]!==0&&x[1]!==1).sort((x,y)=>y[0]-x[0])[0];
        if(big&&big[0]>8&&big[0]>don)ps.push(fillT(pk(XT.DEF_SURGE,'def_surge'),{party:PN(big[1])==='the independents'?'the independents':PN(big[1]),n:big[0].toFixed(0)}));
        ps.push(fillT(pk(XT.DEF,'default_campaign'),{'Coalition leader':C,labBad:dl<-3})+' '+fillT(pk(don>8?XT.DEF_ON:XT.DEF_ONX,'def_on'),{leader:O,dbl:don>15}));}
      return ps;})();
    const specials=short.slice(nGen).filter(x=>!/^Within the Coalition/.test(x));
    const inShort=[sLead,twist||short[1],formShort||mile||specials[0]].filter(Boolean).filter((x,k,arr)=>arr.indexOf(x)===k).slice(0,3);
    const lsr=SPILLS.filter(x=>x.next).slice(0,2).map(x=>`${x.room.replace(/^Liberal/,'the Liberal').replace(/^Coalition/,'the Coalition').replace(/^Nationals/,'the Nationals').replace(/^Greens/,'the Greens')} is expected to choose ${x.next} to replace ${hon(x.n)}`);
    const whatsNext=maj||FM||negDeal?fillT(pk(XT.IS.nextMaj,'whatsnext_maj'),{PMhon:gwHas?hon(gwL):'The new prime minister',majW:maj})
      :fillT(pk(XT.IS.nextHung,'whatsnext_hung'),{LabHon:hon(L)});
    const ico={user:'<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3.5"/><path d="M5.5 19c1.6-2.7 3.8-4 6.5-4s4.9 1.3 6.5 4"/></svg>',
      search:'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21" stroke-linecap="round"/></svg>',
      menu:'<svg viewBox="0 0 24 24" width="20" height="20" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'};
    // the leaders on the night: the two biggest parties, side by side
    const leadersCard=(()=>{const ranked=P.map((_,j)=>j).filter(j=>j!==4&&(c[j]||0)>0).sort((a,b)=>(c[b]||0)-(c[a]||0)).slice(0,2);if(ranked.length<2)return '';
      const hung=(c[ranked[0]]||0)<76,side=(j,k)=>{const nm=ld(j),ph=photoOf(j),st=k===0?(hung?'Seeks a deal':'Claims victory'):(hung?'Not conceding':'Concedes');
        return `<div class="lr-side${k?' lr-b':' lr-a'}" style="--c:${col(j)}"><span class="lr-ph">${ph?`<img src="${ph}" alt="">`:`<b>${(nm||'?').split(' ').map(w=>w[0]).join('').slice(0,2)}</b>`}</span><span class="lr-st">${st}</span><b class="lr-nm">${nm}</b><small>${j===1&&SPLIT?'Liberal':P[j].n} · <b class="num">${c[j]||0}</b> seats</small></div>`;};
      return `<div class="mcard lrcard" id="nx-lead"><div class="mkick">On the night</div><div class="mh">${hung?'Two leaders, no majority':'Victory and concession'}</div><div class="lr-row">${side(ranked[0],0)}<span class="lr-vs" aria-hidden="true">v</span>${side(ranked[1],1)}</div></div>`;})();
    // the leaders' own seats, each with a tick or a cross
    const keyStrip=(()=>{const seen=new Set(),out=[];P.forEach((_,j)=>{if(j===4||out.length>=6)return;const nm=ld(j),l=DATA.leaders.find(x=>x.name===nm);if(!l||!l.seat||/Senat|Not in|state seat/.test(l.seat))return;
        const sn=l.seat.replace(/ \(.*\)$/,''),i=D.seats.findIndex(x=>x.n===sn);if(i<0||seen.has(i))return;seen.add(i);const w=R.likely[i],held=w===j||(j===1&&w===NATI)||(j===NATI&&w===1);
        out.push(`<div class="ks-card${held?' ok':' no'}" style="--c:${col(j)}"><span class="ks-top"><b>${sn}</b><small>${stN(D.seats[i].st)}</small></span><span class="ks-who">${nm.split(' ').slice(-1)[0]}<small>${j===1&&SPLIT?'Liberal':P[j].n} leader</small></span><span class="ks-res"><i aria-hidden="true">${held?'✓':'✕'}</i>${held?'Holds':'Loses to '+mapName(D.seats[i],w,R.base[i])}</span></div>`);});
      return out.length?`<div class="mcard kscard" id="nx-keys"><div class="mkick">Leaders' seats</div><div class="mh">How the leaders fared at home</div><div class="ks-row">${out.join('')}</div></div>`:'';})();
    // two-party preferred by state: Labor against the Coalition, with the swing since 2025
    const stateCard=(()=>{try{const t=tppSeats(0,1),ST=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'],agg={};D.seats.forEach((x,i)=>{const k=x.st;(agg[k]=agg[k]||{a:0,b:0,w:0});agg[k].a+=t[i]*x.fv;agg[k].b+=(x.b2!=null?x.b2:t[i])*x.fv;agg[k].w+=x.fv;});
        const rows=ST.filter(k=>agg[k]).map(k=>{const v=agg[k].a/agg[k].w*100,v0=agg[k].b/agg[k].w*100,sw=v-v0;
          return `<div class="sb-row"><span class="sb-st">${k}</span><span class="sb-bar" role="img" aria-label="${k}: Labor ${v.toFixed(1)}, Coalition ${(100-v).toFixed(1)}"><i class="l" style="width:${v.toFixed(2)}%;background:${col(0)}"><b>${v.toFixed(1)}</b></i><i class="r" style="background:${col(1)}"><b>${(100-v).toFixed(1)}</b></i><em></em></span><span class="sb-sw ${sw>=0?'to-l':'to-c'}">${Math.abs(sw).toFixed(1)}% to ${sw>=0?'ALP':'COA'}</span></div>`;}).join('');
        return `<div class="mcard sbcard" id="nx-states"><div class="mkick">State by state</div><div class="mh">The two-party vote in each state</div><div class="sb-key"><span style="--c:${col(0)}">Labor</span><span style="--c:${col(1)}">Coalition</span><span>Swing since 2025</span></div>${rows}</div>`;}catch(e){return '';}})();
    const splitNewsByline=(()=>{const av=name=>{let hue=0;for(const ch of name)hue=(hue*31+ch.charCodeAt(0))%360;return `<span class="nb-av" style="--h:${hue}" aria-hidden="true">${name.split(' ').map(w=>w[0]).join('').slice(0,2)}</span>`;};return `<p class="news-by">By ${r1} <b>${n1}</b> and ${r2} <b>${n2}</b></p>`;})();
    const reunionCandidates=isLaborSplit()?D.seats.flatMap((seat,i)=>{
      const party=R.likely[i];if(party!==0&&party!==DLPI)return [];
      const person=seatInfo(i)?.win;return person?[{name:person.who,party,seat:seat.n,house:true,survives:true}]:[];
    }).concat(SENATE.filter(senator=>['ALP','DLP'].includes(senator.k)).flatMap(senator=>{
      const fate=senFate(senator);return !fate.retire&&(fate.cont||fate.hold)?[{name:senator.n,party:senator.k==='DLP'?DLPI:0,seat:stN(senator.st)+' (Senate)',house:false,survives:true}]:[];
    })):[];
    if(isLaborSplit())return `<article class="news"><div class="nbar"><span class="nmark" aria-hidden="true"><svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6"><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="2.6" fill="currentColor"/></svg><b>XYZ</b></span><span class="ntab ntab-n">NEWS</span><span class="ntab ntab-w">watch</span><span class="ntab ntab-l">listen</span><span class="nuser" aria-hidden="true">${ico.user}</span></div>
      <div class="nbar2"><span class="nbrand"><svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.6"><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="2.6" fill="#fff"/></svg><span>XYZ NEWS</span></span><span class="nnav" aria-hidden="true"><span>Just In</span><span>For You</span><span class="on">Politics</span><span>World</span><span>Business</span><span>Analysis</span><span>Sport</span></span><span class="nbtn" aria-hidden="true">${ico.search}</span><span class="nbtn" aria-hidden="true">${ico.menu}</span></div>
${window.LABOR_SPLIT_NEWS.render({counts:c,parties:P,right:DLPI,seats:D.seats,results:R.likely,national:nat,col,portrait:phOf,cabinet:CABINET,incumbent:gOf,seatName:stN,sub:SUB,hero:heroCard(),closest:`<div class="mcard closecard cs-news"><div class="mkick">Photo finishes</div><div class="mh">The five closest seats</div>${closeDeck(closestSeats(5))}</div>`,swings:swingCard,date:dfmt(next),form:formOK(),leader:ld,contests:LS.laborSplit.seats.filter(v=>v>0&&v<1).length,states:S2.states,senate:R.senCentral,rightSenate:window.LABOR_SPLIT.senate,electionDate:eday.getTime(),doubleDissolution:!!S.dd,heroImage:PHOTO._hero,byline:splitNewsByline,timestamp:`Posted <b>${dfmt(next)} at ${posted}</b>, updated <b>${dfmt(next)} at ${updated}</b>`,reunionCandidates,reunionAlternatives:DATA.leaders.filter(person=>person.party==='Labor'&&!person.vaultOnly&&!person.scenarioOnly).map(person=>({name:person.name,party:FAC[person.name]==='LR'?DLPI:0,house:!(/Senat/.test(person.seat||'')),survives:false})),leftLeader:S.ldr.Labor,rightLeader:S.ldr.DemocraticLabor,preferences:LS.laborSplit.preferences,leaderSeat:name=>{const sn=SENBY[name];if(!sn)return null;const fate=senFate(sn);return {name:stN(sn.st)+' (Senate)',held:!!(fate.cont||fate.hold),winner:'another ticket'};}})}</article>`;
    return `<article class="news"><div class="nbar"><span class="nmark" aria-hidden="true"><svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6"><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="2.6" fill="currentColor"/></svg><b>XYZ</b></span><span class="ntab ntab-n">NEWS</span><span class="ntab ntab-w">watch</span><span class="ntab ntab-l">listen</span><span class="nuser" aria-hidden="true">${ico.user}</span></div>
      <div class="nbar2"><span class="nbrand"><svg viewBox="0 0 32 32" width="22" height="22" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.6"><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(45 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5.2" transform="rotate(-45 16 16)"/></g><circle cx="16" cy="16" r="2.6" fill="#fff"/></svg><span>XYZ NEWS</span></span><span class="nnav" aria-hidden="true"><span>Just In</span><span>For You</span><span class="on">Politics</span><span>World</span><span>Business</span><span>Analysis</span><span>Sport</span></span><span class="nbtn" aria-hidden="true">${ico.search}</span><span class="nbtn" aria-hidden="true">${ico.menu}</span></div>
      <div class="news-in">
      <h3 class="news-h">${S.greensCSA&&FM?`Green Communities Alliance forms ${FM.n>=76?'majority':'minority'} government, ${ld(FM.pm)} to become prime minister`:oppNew&&sec!==3?`${top===0?labHL():`Coalition wins election, ${C} to become prime minister`} as ${PN(sec)==='the Coalition'?'Coalition':PN(sec)==='the independents'?'independents':PN(sec).replace(/^the /,'')} replace${PN(sec)==='the independents'||sec===NATI||/s$/.test(PN(sec))?'':'s'} ${top===0?'Coalition':'Labor'} as Opposition`:(HL[head]||head)}</h3>
      <p class="news-by">By ${r1} <b>${n1}</b> and ${r2} <b>${n2}</b></p>
      <p class="news-topic"><span>Topic:</span> <span class="news-tag">Federal Elections</span></p>
      <p class="news-time">Posted <b>${dfmt(next)} at ${posted}</b>, updated <b>${dfmt(next)} at ${updated}</b></p>
      <figure class="news-fig"><img src="${PHOTO._hero}" alt="The House of Representatives chamber at Parliament House, Canberra"><figcaption>The new Parliament will sit in the House of Representatives chamber at Parliament House, Canberra. <span class="news-cr">(Wikimedia Commons: Parliament of Australia)</span></figcaption></figure>
      <div class="news-short"><h4 class="ns-h">In short:</h4>${inShort.map(s=>`<p>${s}</p>`).join('')}<h4 class="ns-h">What’s next?</h4><p>${whatsNext}</p></div>
      ${paras.map(p=>`<p class="news-p">${p}</p>`).join('')}
      ${wipe.map(p=>`<p class="news-p">${p}</p>`).join('')}

      ${S.campaign&&S.greensCSA?`<p class="news-p"><b>Green Communities Alliance.</b> The Greens and ${P[GI('CSA')].n} are contesting as coalition partners. Together they win ${c[2]+c[GI('CSA')]} seats, with ${c[2]>=c[GI('CSA')]?ld(2):ld(GI('CSA'))} leading the alliance.</p>`:''}
      ${heroCard()}
      ${SUB('How the night unfolded')}<p class="news-p">${nightP}</p>
      ${(()=>{const txt=[...paras,...campP,...pparas,...kparas].join(' ').replace(/<[^>]+>/g,'');const m=txt.match(/“([^”]{30,170})”/)||txt.match(/"([^"]{30,170})"/);if(m)return `<blockquote class="news-pq"><p>“${m[1]}”</p></blockquote>`;const pool=[...kparas,...pparas,...campP,...paras.slice(1)].map(x=>x.replace(/<[^>]+>/g,''));for(const t of pool){const ss=t.match(/[^.!?]+[.!?]/g)||[];const q=ss.map(x=>x.trim()).find(x=>x.length>=60&&x.length<=170&&!/\d{2,}/.test(x));if(q)return `<blockquote class="news-pq"><p>${q}</p></blockquote>`;}return '';})()}
      <div class="mcard closecard cs-news" data-x=""><div class="mkick">Photo finishes</div><div class="mh">The five closest seats</div>${closeDeck(closestSeats(5),c=>{const dc=DECL({s:D.seats[c.i],m:c.m});return {ct:'100% counted, declared '+dc.when,lead:dc.rc?dc.rc.replace(' · ',', ')+'.':null};})}</div>
      ${campP.length?SUB('How the campaign was won'.replace('won',maj?'won':'fought'))+campP.map(p=>`<p class="news-p">${p}</p>`).join(''):''}
      ${stateCard}${demoP.length?SUB('Who swung')+demoP.map(p=>`<p class="news-p">${p}</p>`).join(''):''}
      ${leadSub?SUB(leadSub):''}${pparas.map(p=>`<p class="news-p">${p}</p>`).join('')}${cbx?SUB(/^Comeback election/.test(S.preset||'')?'The comeback class':'The comeback candidates')+cbx.split('¶').map(x=>x.trim()).filter(Boolean).map(p=>`<p class="news-p">${p}</p>`).join(''):''}
      <div class="mcard tlcard"><div class="mkick">The days ahead</div><div class="mh">What happens next</div><ol class="tl">${tl}</ol></div>
      ${kmSub?SUB(kmSub)+kmIntro:''}${kparas.map(p=>`<p class="news-p">${p}</p>`).join('')}
      ${formP?SUB('Forming a government')+`<p class="news-p">${formP}</p>`:''}
      ${SPLIT?SUB('Going it alone')+`<p class="news-p">${natPara}</p>`:''}
      ${tbPara?`<p class="news-p">${tbPara}</p>`:""}${swingCard}${SUB('The Senate')}<p class="news-p">${senP.replace(/Coalition/g,"§COA§")}</p>
      <p class="news-note">${on2cp>=10?`Non-traditional 2CP contests: ${on2cp} of 150 seats. `:''}Central forecast: Labor ${a} · ${SPLIT?`Liberal ${co} · Nationals ${c[NATI]}`:`Coalition ${co}`} · One Nation ${on}${gr?` · Greens ${gr}`:''}${csa?` · Community Strong ${csa}`:''}${ind?` · Independents ${ind}`:''}. A simulated report; XYZ News and its reporters are fictional.</p><div class="news-share"><span>Share options</span><button type="button" class="ns-copy" data-copy-link>Copy link</button><span class="ns-dis">Facebook</span><span class="ns-dis">X (formerly Twitter)</span></div>
      <div class="news-rel"><h4>Related topics</h4><div>${['Australia','Elections','Federal Elections','Federal Government','Federal Parliament','Government and Politics'].map(t=>`<span class="news-tag">${t}</span>`).join('')}</div></div>${more}<div class="btns news-save" style="margin-top:12px"><button type="button" class="ghost" onclick="shareImage()">Save result as image</button></div></div></article>`;
  })();
  // Coalition split: the Liberal Party stands where the Coalition used to (phrases about the old Coalition itself are kept)
  const libText=h=>h.replace(/inside the Coalition|Liberal–National Coalition|Coalition splits?|Coalition agreement/g,m=>m.replace('Coalition','§COA§'))
    .replace(/the Coalition’s/g,"the Liberal Party’s").replace(/the Coalition/g,'the Liberal Party').replace(/The Coalition/g,'The Liberal Party').replace(/Coalition/g,'Liberal Party');
  let story=REPLAY?`<div class="newsload" role="status"><span class="spin" aria-hidden="true"></span><b>XYZ News</b><span>The full report will be published once every seat has been called.</span><small>${REPLAY.done.size} of 150 seats called</small></div>`:(SPLIT?libText(story0):story0).replace(/§COA§/g,'Coalition');
  if(S.cname){const nm=CNAMES[S.cname]||CNAMES[0];
    story=story.replace(/(^|[.!?]\s+|>\s*)?(Community Strong Australia|Community Strong)/g,(m,pre,w)=>{let r=w==='Community Strong Australia'?nm[1]:nm[2];r=pre!=null?r.replace(/^the /,'The '):r.replace(/^The /,'the ');return (pre||'')+r;});}
  const articleEl = $('article');
  try{window.ibFinish&&window.ibFinish();}catch(e){}
  const ibOld=(()=>{const w=articleEl.querySelector('.wpib');return w?w.cloneNode(true):null;})();
  const livePanel = REPLAY && articleEl.querySelector('.newsload') && articleEl.querySelector('.qf');
  if (livePanel) {
    {const old=articleEl.querySelector('.qf'),st=old?old.scrollTop:0;old.outerHTML = box;const nq=articleEl.querySelector('.qf');if(nq&&st)nq.scrollTop=st;}
  } else {
    var _st=(articleEl.querySelector('.qf')||{}).scrollTop||0,_pst=(articleEl.querySelector('#pmlist')||{}).scrollTop||0;
    articleEl.innerHTML = `<div class="sechead"><div class="kicker">The result · as it would be reported</div><h2 class="art" id="h-art">The Morning After</h2><p class="figcap">The encyclopedia entry and the XYZ News report, both written from this run of the simulation.</p></div>${box}${story}`;
  }
  try{const o=articleEl.querySelector('#pmlist');if(o)o.remove();if(window.__pmInfo&&!REPLAY){const nw=articleEl.querySelector('.qf')||articleEl.querySelector('article.news');if(nw)nw.insertAdjacentHTML('beforebegin',pmListHTML(window.__pmInfo));else articleEl.insertAdjacentHTML('beforeend',pmListHTML(window.__pmInfo));}}catch(e){console.error(e);}
  try{if(typeof _st!=='undefined'){const q=articleEl.querySelector('.qf'),m=articleEl.querySelector('#pmlist');if(q&&_st)q.scrollTop=_st;if(m&&_pst)m.scrollTop=_pst;}}catch(e){}
  try{window.ibTick&&window.ibTick(ibOld,articleEl.querySelector('.wpib'));}catch(e){}
  if (REPLAY) {
    const panel = articleEl.querySelector('.newsload');
    const count = REPLAY.done.size;
    const totals = c.slice();
    if (SPLIT) { totals[1] += totals[NATI]; totals[NATI] = 0; }
    const high = Math.max(...totals);
    const leaders = totals.flatMap((v, j) => v === high ? [j] : []);
    const leader = leaders.length === 1 ? leaders[0] : null;
    const name = leader === 1 && SPLIT ? 'Coalition' : P[leader]?.n;
    const headline = !count ? 'Waiting for the first seat call.'
      : leader == null ? 'The lead is tied in seats called.'
      : high >= 76 ? name + ' has secured a House majority.'
      : name + ' leads in seats called.';
    const label = panel.querySelector('b');
    if (label.textContent !== 'XYZ News · ' + headline) label.textContent = 'XYZ News · ' + headline;
    panel.querySelector('small').textContent = count + ' of 150 seats called';
  }
  $('restab').innerHTML = `
   ${S.historicalYear?`<p class="status">Historical House recreation on the current 150-seat map. ${S.historicalYear<2025?'The original election had 151 seats. ':''}Senate figures use the current Senate model. <a href="https://results.aec.gov.au/${{2019:24310,2022:27966,2025:31496}[S.historicalYear]}/Website/HouseDefault-${{2019:24310,2022:27966,2025:31496}[S.historicalYear]}.htm" target="_blank" rel="noopener">AEC ${S.historicalYear} results</a></p>`:''}
   <div style="overflow-x:auto"><table class="dtable rtab"><thead><tr><th class="l" colspan="3">Party</th><th>Votes</th><th>First pref.</th><th>Swing</th><th>Seats (middle)</th><th>Range (90%)</th><th>Most likely</th><th>Change</th></tr></thead><tbody>
   ${(()=>{const sw2=v=>v>0?`<span class="up">▲ ${(v*100).toFixed(2)} pp</span>`:v<0?`<span class="dn">▼ ${(-v*100).toFixed(2)} pp</span>`:'0.00 pp';
     // the Coalition broken into its parties: first preferences by which party’s candidate stood, seats by which party won them
     const subOf=(st,comp)=>st.st==='QLD'?'LNP':st.st==='NT'?'CLP':comp===2?'NAT':'LIB',SUBK=['LIB','LNP','NAT','CLP'],sv={},sv0={},sc={},sl={};SUBK.forEach(k=>{sv[k]=0;sv0[k]=0;sc[k]=0;sl[k]=0;});let Wt=0;
     D.seats.forEach((st,i)=>{Wt+=st.fv;[1,2].forEach(comp=>{const k=subOf(st,comp);sv[k]+=(R.base[i][comp]||0)*st.fv;sv0[k]+=(st.b[comp]||0)*st.fv;});
       const w=R.likely[i];if(w===1||w===NATI)sc[coaSub(st,w,R.base[i])]++;if(st.inc==='LNP')sl[coaSub(st,1,null)]++;});
     const nSub=SUBK.filter(k=>sv[k]>0||sc[k]>0).length;
     const row=j=>`<tr><td class="stp" style="background:${j===4?'#a2a9b1':col(j)}"${!SPLIT&&j===1?` rowspan="${nSub+1}"`:''}></td><td class="l" colspan="2">${!SPLIT&&j===1?'Liberal–National Coalition':P[j].n}</td><td>${nf(Math.round(nat[j]*Wt))}</td><td>${(nat[j]*100).toFixed(2)}%</td><td>${sw2(nat[j]-DATA.prim25[j])}</td><td><b>${R.dist[j].med}</b></td><td>${R.dist[j].p5}–${R.dist[j].p95}</td><td>${c[j]}</td><td>${sg(c[j]-DATA.last[j])}</td></tr>`;
     const subs=()=>SUBK.filter(k=>sv[k]>0||sc[k]>0).map(k=>`<tr class="subrow"><td class="stp" style="background:${rv0(COASUB[k][1])}"></td><td class="l">${COASUB[k][0]}</td><td>${nf(Math.round(sv[k]/100))}</td><td>${(sv[k]/Wt).toFixed(2)}%</td><td>${sw2((sv[k]-sv0[k])/Wt/100)}</td><td></td><td></td><td>${sc[k]}</td><td>${sg(sc[k]-sl[k])}</td></tr>`).join('');
     const csa=GI('CSA'),alliance=!!S.greensCSA;
     const allianceRow=()=>{
       const members=[2,csa],seats=c[2]+c[csa],vote=nat[2]+nat[csa],before=DATA.last[2]+DATA.last[csa];
       const trials=R.dist[2].hist.map((v,i)=>v+R.dist[csa].hist[i]).sort((a,b)=>a-b);
       const quantile=q=>trials[Math.min(trials.length-1,Math.floor(q*trials.length))];
       const colour=`color-mix(in srgb,${col(2)} 50%,${col(csa)})`;
       return `<tr><td class="stp alliance-group" style="background:${colour}" rowspan="3"></td><td class="l" colspan="2">Green Communities Alliance</td><td>${nf(Math.round(vote*Wt))}</td><td>${(vote*100).toFixed(2)}%</td><td>${sw2(vote-DATA.prim25[2]-DATA.prim25[csa])}</td><td><b>${quantile(0.5)}</b></td><td>${quantile(0.05)}–${quantile(0.95)}</td><td>${seats}</td><td>${sg(seats-before)}</td></tr>`
         +members.sort((a,b)=>c[b]-c[a]).map(j=>row(j).replace('<tr>','<tr class="subrow">').replace(' colspan="2"','')).join('');
     };
     const total=j=>alliance&&j===csa?c[2]+c[csa]:c[j];
     return laborAdjacent(P.map((g,j)=>j).filter(j=>(DATA.prim25[j]>0||c[j]>0)&&(!alliance||j!==2)).sort((a,b)=>total(b)-total(a)||nat[b]-nat[a])).map(j=>alliance&&j===csa?allianceRow():row(j)+(!SPLIT&&j===1?subs():'')).join('');})()}
   <tr class="tot"><td class="l" colspan="3">Total</td><td>${nf(Math.round(D.seats.reduce((a,s)=>a+s.fv,0)))}</td><td>100%</td><td></td><td></td><td></td><td>150</td><td></td></tr></tbody></table></div>`;
  newsTabs();newsHover();
}
// ---- section tabs: a slim sticky bar to jump between the report’s cards
function newsTabs(){const root=document.querySelector('#article .news-in');if(!root||REPLAY)return;
  const sub=t=>[...root.querySelectorAll('h4.news-sub')].find(h=>h.textContent.trim()===t);
  const swd=root.querySelector('.sw-deck'),cls=[...root.querySelectorAll('.cs-news')].find(x=>!x.querySelector('.sw-deck'));
  const L=[['Results',root.querySelector('.herocard')],['Leaders',root.querySelector('.lrcard,.ls-leaders')],['The night',sub('How the night unfolded')],['The split',sub('The argument that became an election')],['Closest',cls],['States',root.querySelector('.sbcard')],['Swings',swd&&swd.closest('.cs-news')],['Factions',root.querySelector('.faccard')],['Talks',sub('Who can form a government?')],['Senate',sub('The Senate')||sub('The Senate has split too')]].filter(x=>x[1]);
  if(L.length<3)return;L.forEach(([n,el],k)=>{if(!el.id)el.id='nx-'+k;el.classList.add('nx-target');});
  const nav=document.createElement('nav');nav.className='news-tabs';nav.setAttribute('aria-label','Sections of this report');
  nav.innerHTML=`<div class="nt-in">${L.map(([n,el])=>`<a href="#${el.id}" data-nx="${el.id}">${n}</a>`).join('')}</div>`;
  const tm=root.querySelector('.news-time');(tm||root.firstChild).after(nav);
  nav.addEventListener('click',e=>{const a=e.target.closest('a[data-nx]');if(!a)return;e.preventDefault();const t=document.getElementById(a.dataset.nx);if(t)t.scrollIntoView({behavior:ANIM?'smooth':'auto',block:'start'});});
  if('IntersectionObserver' in window){const as=[...nav.querySelectorAll('a')],seen=new Map();const io=new IntersectionObserver(es=>{es.forEach(e=>seen.set(e.target.id,e.isIntersecting?e.boundingClientRect.top:null));
      let best=null;L.forEach(([n,el])=>{const v=seen.get(el.id);if(v!=null&&best==null)best=el.id;});if(!best)return;as.forEach(a=>{const on=a.dataset.nx===best;a.classList.toggle('on',on);if(on&&nav.scrollWidth>nav.clientWidth){const x=a.offsetLeft-nav.clientWidth/2+a.offsetWidth/2;nav.querySelector('.nt-in').parentNode.scrollTo({left:x,behavior:'smooth'});}});},{rootMargin:'-20% 0px -60% 0px'});
    L.forEach(([n,el])=>io.observe(el));}}
// ---- share: the result as one picture (seat bars and the headline), to save or post
async function shareResult(btn){if(!R)return;const c=R.likeCount,nat=natCentral(),W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const g=cv.getContext('2d');
  const dark=document.documentElement.dataset.theme==='dark'||(!document.documentElement.dataset.theme&&matchMedia('(prefers-color-scheme: dark)').matches);
  const bg=dark?'#16181c':'#f3eee3',ink=dark?'#eceae4':'#1c1a16',mut=dark?'#9ea3aa':'#6c665c',trk=dark?'#2b2e34':'#e3ddd0',F="'Source Sans 3','Source Sans Pro',system-ui,sans-serif",FD="Georgia,'Times New Roman',serif";
  g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=ink;g.fillRect(0,0,W,14);
  g.font=`700 30px ${F}`;g.fillStyle=mut;g.fillText(`XYZ NEWS · FEDERAL ELECTION ${elYear()}`,72,96);
  const hl=(document.querySelector('#article .news-h')||{}).textContent||'The result';g.font=`700 60px ${FD}`;g.fillStyle=ink;
  const words=hl.split(' ');let line='',y=176;const lines=[];words.forEach(w=>{const t=line?line+' '+w:w;if(g.measureText(t).width>W-144&&line){lines.push(line);line=w;}else line=t;});lines.push(line);lines.slice(0,3).forEach(t=>{g.fillText(t,72,y);y+=70;});
  y+=24;const name=j=>j===1?(SPLIT?'LIB':'L/NP'):j===NATI?'NAT':j===4?'IND':j===0?(isLaborSplit()?'ALP':'ALP'):j===2?'GRN':j===3?'ONP':P[j].ab==='XEN'?'CA':(P[j].ab||'OTH');
  const ids=P.map((_,j)=>j).filter(j=>(c[j]||0)>0||(nat[j]||0)>=0.02).sort((a,b)=>(c[b]||0)-(c[a]||0)||nat[b]-nat[a]).slice(0,8),lead=ids[0],scale=Math.max(76*1.45,(c[lead]||0)*1.08);
  const x0=72,lw=120,tw=W-144-lw-150,rowH=86;g.font=`600 26px ${F}`;g.fillStyle=mut;const tx=x0+lw+tw*76/scale;g.textAlign='center';g.fillText('76 to win',tx,y+4);g.textAlign='left';y+=22;
  const rr=(x,yy,w,h,r)=>{g.beginPath();g.roundRect?g.roundRect(x,yy,w,h,r):g.rect(x,yy,w,h);};
  ids.forEach((j,k)=>{const yy=y+k*rowH,n=c[j]||0,cl=rv0(col(j));g.save();rr(x0,yy,lw+tw,64,16);g.clip();g.fillStyle=trk;g.fillRect(x0,yy,lw+tw,64);g.fillStyle=cl;g.fillRect(x0,yy,lw+tw*n/scale,64);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0,yy,lw,64);g.restore();
    g.fillStyle='#fff';g.font=`800 28px ${F}`;g.textAlign='center';g.fillText(name(j),x0+lw/2,yy+42);const inside=n/scale>0.18;g.textAlign=inside?'right':'left';g.fillStyle=inside?'#fff':ink;g.font=`800 34px ${F}`;g.fillText(String(n),inside?x0+lw+tw*n/scale-16:x0+lw+tw*n/scale+16,yy+44);
    g.textAlign='right';g.fillStyle=ink;g.font=`600 28px ${F}`;g.fillText(((nat[j]||0)*100).toFixed(1)+'%',W-72,yy+30);const ch=n-(DATA.current[j]||0);g.font=`700 24px ${F}`;g.fillStyle=ch>0?'#1f9d55':ch<0?'#d6342a':mut;g.fillText(ch>0?'+'+ch:ch<0?'−'+Math.abs(ch):'±0',W-72,yy+58);g.textAlign='left';});
  g.strokeStyle=ink;g.globalAlpha=.55;g.setLineDash([8,8]);g.lineWidth=2;g.beginPath();g.moveTo(tx,y-6);g.lineTo(tx,y+ids.length*rowH-18);g.stroke();g.setLineDash([]);g.globalAlpha=1;
  g.fillStyle=mut;g.font=`600 26px ${F}`;g.fillText('Seats won · primary vote · change since 2025',72,H-110);g.fillStyle=ink;g.font=`700 30px ${F}`;g.fillText(`Australia ${elYear()} Election Simulator`,72,H-66);
  const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)return;const file=new File([blob],`election-${elYear()}-result.png`,{type:'image/png'});
  try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file],title:`Australia ${elYear()} Election Simulator`,text:hl});return;}}catch(e){if(e&&e.name==='AbortError')return;}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);if(btn){const o=btn.innerHTML;btn.innerHTML='Saved ✓';setTimeout(()=>{btn.innerHTML=o;},1800);}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-share-result]');if(b){e.preventDefault();shareResult(b);}});
// ---- hover cards in the news report: politicians show their seat, parties show their result
function newsHover(){const root=document.querySelector('#article .news-in');if(!root||REPLAY)return;
  {const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.news-p,.news-short,.news-pq,.facnarr')&&!n.parentElement.closest('.mcard,table,.more')?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT});
   const ns=[];while(w.nextNode())ns.push(w.currentNode);ns.forEach(n=>{if(/\d%/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/(\d(?:[\d,]*\d)?(?:\.\d+)?)\s?%/g,'$1 per cent');});}
  const ppl={};D.seats.forEach((s,i)=>{const m=HELDBY[s.n]||s.mem;if(m)ppl[m]={t:'mp',i};});
  DATA.leaders.forEach(l=>{if(ppl[l.name])return;const sn=(l.seat||'').replace(/ \(.*\)$/,'');const i=D.seats.findIndex(s=>s.n===sn);if(i>=0)ppl[l.name]={t:'mp',i,cand:true};});
  Object.entries(S.cand||{}).forEach(([sn,v])=>{const i=D.seats.findIndex(x=>x.n===sn);if(v.n&&i>=0&&!ppl[v.n])ppl[v.n]={t:'mp',i,cand:true};});
  SENATE.forEach(s=>{if(!ppl[s.n])ppl[s.n]={t:'sen',s};});
  DATA.leaders.forEach(l=>{if(!ppl[l.name]&&!/^No /.test(l.name))ppl[l.name]={t:'ldr',l};});
  const pty={'Labor':0,'Coalition':1,'Liberal Party':1,'Liberals':1,'One Nation':3,'Greens':2,'Community Strong':GI('CSA'),"Katter’s Australian Party":GI('KAP'),'Centre Alliance':GI('XEN'),'independents':4};
  if(SPLIT){pty['Nationals']=NATI;pty['National']=NATI;pty['Liberals']=1;}else{pty['Nationals']=1;pty['National']=1;}
  Object.assign(pty,{'Liberal':1,'LNP (Qld)':1,'LNP':1,'Liberal National':1,'Liberal–National':1,'CLP (NT)':1,'CLP':1,'Independent':4,'Independents':4,"Katter’s Australian":GI('KAP'),'Labor Party':0});
  CNAMES.forEach(n=>n.slice(0,2).forEach(x=>{pty[x]=GI('CSA');}));
  P.forEach((g,j)=>{if(j>4&&j!==NATI&&(R.likeCount[j]>0||natCentral()[j]>0.004)){if(pty[g.n]==null)pty[g.n]=j;if(g.full&&pty[g.full]==null)pty[g.full]=j;}});
  // Coalition member parties get their own card
  var SUBK={'Liberal':'LIB','Liberals':'LIB','Liberal Party':'LIB','National':'NAT','Nationals':'NAT','LNP (Qld)':'LNP','LNP':'LNP','Liberal National':'LNP','CLP (NT)':'CLP','CLP':'CLP'};
  // seats: every electorate name opens its seat card
  const seatsN={};D.seats.forEach((s,i)=>{seatsN[s.n]=i;});
  // phrases that contain a party or seat name but mean something else: matched whole and left as plain text
  const STOPW=['National Right','Barton headquarters'];
  // seats named after people (prime ministers, founders): only linked when the sentence is clearly about the electorate
  const CITY=new Set(['Sydney','Melbourne','Canberra','Brisbane','Adelaide','Perth','Newcastle','Fremantle','Ballarat','Bendigo']);
  const HIST=new Set(['Sydney','Melbourne','Canberra','Brisbane','Adelaide','Perth','Newcastle','Fremantle','Ballarat','Bendigo','Cunningham','Gippsland','Riverina','New England','Northern Territory','Curtin','Chifley','Menzies','Hawke','Whitlam','Fraser','Holt','Deakin','Barton','Lyons','Scullin','Calwell','Gorton','McEwen','Fadden','Page','Forde','Hughes','Bruce','Cook','Watson','Fisher','Reid','Parkes','Lalor','Kingsford Smith','Swan','Hume','Chisholm','Paterson','Spence','Wills','Kennedy','Dunkley','Bradfield','Banks','Mitchell',"O'Donoghue",'Wright','Herbert','Leichhardt','Dickson','Ryan','Griffith','Hasluck','Tangney','Bean','Moore','Cowan','Sturt','Kingston','Hindmarsh','Flinders','Isaacs','Hotham','Higgins','Casey','Aston','Monash','Goldstein','Wentworth']);
  const SEATCTX=/(?:\bseats? of|\b(?:in|won|wins?|winning|holds?|held|holding|loses?|losing|lost|retains?|retained|takes?|took|gains?|gained|from|member for|Member for|recount in|count in|candidate in|contest in))\s+$/;
  const seatOK=(s,i,len,el,prevSeat)=>{if(el&&el.closest('.closecard,.fcgone,.cab,.flipcard:not(.faccard)'))return true;const pre=s.slice(Math.max(0,i-32),i),post=s.slice(i+len,i+len+40);
    if(/^\s*\(/.test(post)||/\(\s*$/.test(pre)||/^['’]s (?:long-serving |new |sitting )?member/.test(post))return true;
    if(CITY.has(s.slice(i,i+len)))return /(?:\bseats? of|[Mm]ember for|\b(?:won|wins?|winning|holds?|held|retains?|retained|loses?|lost|takes?|took|gains?|gained|recount in|count in))\s+$/.test(pre);
    if(SEATCTX.test(pre))return true;return prevSeat&&/^(?:,\s*|\s+and\s+|,\s+and\s+)$/.test(s.slice(prevSeat,i));};
  const keys=[...new Set(Object.keys(ppl).concat(Object.keys(pty),Object.keys(seatsN),STOPW))].filter(k=>k.length>2).sort((a,b)=>b.length-a.length);
  const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),re=new RegExp('(?<![\\w’\'-])('+keys.map(esc).join('|')+')(?![\\w’-])','g');
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('.nh,h3,button,svg,.news-by,.news-time,.news-tag,a,.cs-deck,.herocard,.lrcard,.kscard,.sbcard,.news-tabs')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});
  const nodes=[];while(w.nextNode())nodes.push(w.currentNode);
  nodes.forEach(n=>{const s=n.nodeValue;re.lastIndex=0;if(!re.test(s))return;re.lastIndex=0;const f=document.createDocumentFragment();let last=0,m;
    let prevSeat=0;
    while((m=re.exec(s))){const k=m[1],seatOnly=!ppl[k]&&pty[k]==null;
      if(STOPW.includes(k)||(seatOnly&&HIST.has(k)&&!seatOK(s,m.index,k.length,n.parentElement,prevSeat))){continue;}
      f.append(s.slice(last,m.index));const sp=document.createElement('span');sp.className='nh '+(ppl[k]?'nhp':pty[k]!=null?'nhy':'nhs');sp.dataset.k=k;sp.tabIndex=0;sp.textContent=k;f.append(sp);last=m.index+k.length;prevSeat=seatOnly?last:0;}
    f.append(s.slice(last));n.replaceWith(f);});
  if(root._nh)return;root._nh=1;
  const tip=$('ntip'),show=(el,x,y)=>{const k=el.dataset.k,p=ppl[k];
    if(!p&&pty[k]==null&&seatsN[k]!=null){showTip(seatsN[k],x,y,'ntip','ntipwrap');return;}
    if(p&&p.t==='mp'){showTip(p.i,x,y,'ntip','ntipwrap');if(p.cand&&!tip.querySelector('.tcand'))tip.querySelector('.tiphead')?.insertAdjacentHTML('afterend',`<div class="status" style="margin:4px 0">${k} is a candidate here.</div>`);return;}
    let h='';
    if(p&&p.t==='sen'){h=senTipHTML(p.s);}
    else if(p&&p.t==='ldr'){const pic=phOf(k);h=`<div class="tiphead"><div class="tpic">${pic?`<img src="${pic}" alt="">`:''}</div><div><b>${k}</b><span class="status" style="margin:0">${p.l.party} leadership option</span><div>${p.l.seat||'Not in Parliament'}</div></div></div>`;}
    else if(SUBK[k]&&!(SPLIT&&SUBK[k]==='NAT')){const sk=SUBK[k],nm=COASUB[sk][0],cl=COASUB[sk][1];
      // a Coalition member party on its own: seats won and held before, and the Coalition vote where it stands
      let won=0,before=0,v=0,v0=0,W=0;D.seats.forEach((s,i)=>{const w=R.likely[i];if((w===1||w===NATI)&&coaSub(s,w,R.base[i])===sk)won++;const g=gOf(s);if((g===1||g===NATI)&&coaSub(s,g,null)===sk)before++;
        const inArea=sk==='LNP'?s.st==='QLD':sk==='CLP'?s.st==='NT':s.st!=='QLD'&&s.st!=='NT'&&(sk==='NAT'?(s.b[2]>s.b[1]||s.nr):(s.b[1]>=s.b[2]&&!s.nr));
        if(inArea){const gv=grpV(R.base[i],s),g0=grpV(s.b,s);v+=(gv[1]+(gv[NATI]||0))*s.fv;v0+=(g0[1]+(g0[NATI]||0))*s.fv;W+=s.fv;}});
      v=W?v/W:0;v0=W?v0/W:0;const sw=v-v0,co=R.likeCount[1]+(SPLIT?R.likeCount[NATI]:0);
      h=`<div class="tiphead" style="align-items:center"><span class="nhsw" style="background:${cl}"></span><div><b>${{LIB:'Liberal Party of Australia',NAT:'National Party of Australia',LNP:'Liberal National Party of Queensland',CLP:'Country Liberal Party (NT)'}[sk]}</b><span class="status" style="margin:0">Coalition member · ${sk==='LNP'?'Queensland':sk==='CLP'?'Northern Territory':'other states'}</span></div></div>
        <div class="nhgrid"><span>House seats</span><b>${won} <small class="${won-before>=0?'up':'dn'}">${won-before>=0?'▲':'▼'} ${Math.abs(won-before)}</small></b>
        <span>Coalition vote ${sk==='LNP'?'in Qld':sk==='CLP'?'in the NT':`in ${sk==='NAT'?'National':'Liberal'} seats`}</span><b>${v.toFixed(1)}% <small class="${sw>=0?'up':'dn'}">${sw>=0?'+':'−'}${Math.abs(sw).toFixed(1)}</small></b>
        <span>Coalition overall</span><b>${co} seats</b></div>`;}
    else{const j=pty[k];if(j==null)return;const c=R.likeCount,nat=natCentral(),cur=DATA.current[j],v=nat[j]*100,sw=v-DATA.prim25[j]*100,sen=R.senCentral?R.senCentral.tot:null;
      const sk=j===0?'ALP':j===1?'COA':j===2?'GRN':j===3?'ON':j===NATI?'NAT':P[j].ab,sg2=SK.indexOf(sk);
      h=`<div class="tiphead" style="align-items:center"><span class="nhsw" style="background:${col(j)}"></span><div><b>${j===4?'Independents':P[j].full||P[j].n}</b><span class="status" style="margin:0">Election result, central forecast</span></div></div>
        <div class="nhgrid"><span>House seats</span><b>${c[j]} <small class="${c[j]-cur>=0?'up':'dn'}">${c[j]-cur>=0?'▲':'▼'} ${Math.abs(c[j]-cur)}</small></b>
        <span>First preferences</span><b>${v.toFixed(1)}% <small class="${sw>=0?'up':'dn'}">${sw>=0?'+':'−'}${Math.abs(sw).toFixed(1)}</small></b>
        ${sg2>=0&&sen?`<span>Senate seats</span><b>${sen[sg2]} <small>of 76</small></b>`:''}
        <span>Majority chance</span><b>${pct(j===0?R.pA:j===1?R.pC:0)}</b></div>`;}
    tip.innerHTML=h;tip.hidden=false;const tw=tip.offsetWidth,th=tip.offsetHeight;let lx=x+14,ly=y+14;if(lx+tw>innerWidth-6)lx=x-tw-14;if(ly+th>innerHeight-6)ly=y-th-14;tip.style.left=Math.max(4,lx)+'px';tip.style.top=Math.max(4,ly)+'px';};
  const hide=()=>{tip.hidden=true;};
  $('article').addEventListener('mouseover',e=>{const el=e.target.closest&&e.target.closest('.nh');if(el)show(el,e.clientX,e.clientY);});
  $('article').addEventListener('mousemove',e=>{const el=e.target.closest&&e.target.closest('.nh');if(el){const tw=tip.offsetWidth,th=tip.offsetHeight;let lx=e.clientX+14,ly=e.clientY+14;if(lx+tw>innerWidth-6)lx=e.clientX-tw-14;if(ly+th>innerHeight-6)ly=e.clientY-th-14;tip.style.left=Math.max(4,lx)+'px';tip.style.top=Math.max(4,ly)+'px';}});
  $('article').addEventListener('mouseout',e=>{if(e.target.closest&&e.target.closest('.nh'))hide();});
  $('article').addEventListener('focusin',e=>{const el=e.target.closest&&e.target.closest('.nh');if(el){const r=el.getBoundingClientRect();show(el,r.left,r.bottom);}});
  $('article').addEventListener('focusout',hide);window.addEventListener('scroll',hide,{passive:true,capture:true});}
// ---- Senate
function senHemi(tot,cont,w,h,sz,noLab){
  // 76 places on 5 concentric arcs, filled left to right by party position (left-wing on the left)
  const rows=5, r0=h*0.36, dr=(h*0.9-r0)/(rows-1), rs=[...Array(rows)].map((_,i)=>r0+i*dr), rsum=rs.reduce((a,b)=>a+b,0);
  let n=rs.map(r=>Math.round(76*r/rsum)); n[rows-1]+=76-n.reduce((a,b)=>a+b,0);
  const pts=[];rs.forEach((r,i)=>{for(let k=0;k<n[i];k++){const a=Math.PI*(1-(k+0.5)/n[i]);pts.push([w/2+r*Math.cos(a),h-6-r*Math.sin(a),a]);}});
  pts.sort((p,q)=>q[2]-p[2]);
  const order=S2.groups.map((_,g)=>g).filter(g=>tot[g]>0).sort((a,b)=>S2.groups[a].pos-S2.groups[b].pos);
  const seats=[];order.forEach(g=>{for(let k=0;k<tot[g];k++)seats.push([g,k<tot[g]-(cont?cont[g]:0)?1:0]);});
  // continuing senators sit on the outer side of each block: list new first then continuing within a party, as above
  let RO=null;try{RO=senRoster();}catch(e){}const used={};
  const occ=g=>{if(!RO||!RO[g])return '';const L=[...RO[g].el,...RO[g].co],k=used[g]=(used[g]||0)+1,o=L[k-1];return o?(o.n&&!o.nw?` data-sn="${o.n.replace(/"/g,'&quot;')}"`:` data-snew="${g}|${o.st}${o.n?'|'+o.n.replace(/"/g,'&quot;'):''}"`):'';};
  return pts.slice(0,seats.length).map((p,i)=>`<circle class="sdot" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${sz}" fill="${scol(seats[i][0])}"${seats[i][1]?'':' fill-opacity=".45"'}${occ(seats[i][0])}/>`).join('')
    +(noLab?'':`<text x="${w/2}" y="${h-10}" text-anchor="middle" font-size="22" font-weight="700" fill="currentColor">76</text><text x="${w/2}" y="${h+10}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".75">39 to pass a bill</text>`);
}
const SBLOCS=[['Labor + Greens',['ALP','GRN']],['Labor + Greens + Pocock',['ALP','GRN','POC']],['Labor + Greens + Lambie',['ALP','GRN','JLN']],['Coalition + One Nation',['COA','ON']],['Coalition + One Nation + Lambie',['COA','ON','JLN']],['Labor + Coalition',['ALP','COA']]];
function senate(){
  const dd=!!S.dd, C=R.senCentral, tot=C.tot, cont=dd?S2.groups.map(()=>0):S2.cont;
  $('senmode').textContent=dd?'Double dissolution: all 76 seats contested (12 per state, 2 per territory)':'Half-Senate election: 40 seats contested; 36 senators elected in 2025 continue';
  $('senchamber').innerHTML=senHemi(tot,cont,520,280,7.2);
  const shown=laborAdjacent(S2.groups.map((_,g)=>g).filter(g=>(!S.pocockCSA||SK[g]!=='POC')&&(tot[g]>0||S2.before[g]>0)).sort((a,b)=>tot[b]-tot[a]||S2.before[b]-S2.before[a]),true);
  $('senlegend').innerHTML=shown.filter(g=>tot[g]>0).map(g=>`<span><i class="sw" style="background:${scol(g)}"></i>${S2.groups[g].n}<b class="num">${tot[g]}</b></span>`).join('')+(dd?'':'<span class="status">Pale = continuing senators (not up for election)</span>');
  const sg=v=>v>0?`<span class="up">▲ ${v}</span>`:v<0?`<span class="dn">▼ ${-v}</span>`:'0';
  $('senbody').innerHTML=shown.filter(g=>tot[g]>0||S2.before[g]>0||R.sen[g].p95>0).map(g=>`<tr><td><i class="sw" style="background:${scol(g)}"></i>${S2.groups[g].n}</td><td class="num">${S2.before[g]}</td><td class="num">${cont[g]}</td><td class="num"><strong>${tot[g]}</strong></td><td class="num">${sg(tot[g]-S2.before[g])}</td><td class="num">${R.sen[g].p5}–${R.sen[g].p95}</td></tr>`).join('');
  const ix=k=>SK.indexOf(k), N=R.senTot.length;
  $('senbloc').innerHTML=SBLOCS.filter(([,ks])=>!S.pocockCSA||!ks.includes('POC')).concat(S.greensCSA?[['Green Communities Alliance',['GRN','CSA']]]:[]).map(([lab,ks])=>{const p=R.senTot.filter(r=>ks.reduce((s,k)=>s+r[ix(k)],0)>=39).length/N, c=ks.reduce((s,k)=>s+tot[ix(k)],0);
    return `<div class="bar sbloc"><span>${lab} <small class="status">(${c} in forecast)</small></span><span class="tr"><i style="width:${p*100}%;background:${scol(ix(ks[0]))}"></i></span><span class="num">${pct(p)}</span></div>`;}).join('');
  const lg=tot[ix('ALP')]+tot[ix('GRN')], co=tot[ix('COA')]+tot[ix('ON')];
  const xb=S2.groups.map((_,g)=>g).filter(g=>!['ALP','GRN','COA','ON'].includes(SK[g])&&tot[g]>0);
  $('senpass').textContent=lg>=39?`In the central forecast Labor and the Greens hold ${lg} seats, enough to pass legislation without the Coalition.`:co>=39?`In the central forecast the Coalition and One Nation hold ${co} seats, enough to block or pass legislation together.`
    :`In the central forecast neither Labor and the Greens (${lg}) nor the Coalition and One Nation (${co}) reach 39: ${xb.map(g=>S2.groups[g].n+' ('+tot[g]+')').join(', ')||'the crossbench'} would hold the balance of power.`;
  const NATC=natCentral();
  $('sencards').innerHTML=S2.states.map((st,k)=>{const r=C.st[k], n=dd?(k<6?12:2):S2.seats[k], q=100/(n+1), ss=R.senState[k];
    const chips=S2.groups.map((_,g)=>g).filter(g=>r.won[g]>0).sort((a,b)=>S2.groups[a].pos-S2.groups[b].pos).flatMap(g=>Array(r.won[g]).fill(g));
    const lastL=ss.last.map((v,g)=>[v,g]).filter(x=>x[0]>=0.03).sort((a,b)=>b[0]-a[0]).slice(0,4);
    return `<div class="sencard"><div class="sch"><b>${stN(st)}</b><span class="status">${n} seats · quota ${q.toFixed(1)}% = 1 Q</span></div>
      <div class="schips">${chips.map(g=>`<i style="background:${scol(g)}" title="${S2.groups[g].n}"></i>`).join('')}</div>
      ${(()=>{// every senator for the state after the election: continuing, re-elected, newly elected and defeated
        const L=[];SENATE.filter(x=>x.st===st).forEach(x=>{const g=SK.indexOf(x.k),F=senFate(x);L.push({n:x.n,g,tag:F.cont?'Continuing':F.retire?'Retiring':F.hold?'Re-elected':'Defeated',cls:F.cont?'co':F.hold?'re':'out'});});
        S2.groups.forEach((_,g)=>{const held=SENATE.filter(x=>x.st===st&&SK.indexOf(x.k)===g&&!senFate(x).cont&&senFate(x).hold).length;for(let i=held;i<(r.won[g]||0);i++){const nm=senNew(st,g,i-held);L.push({n:nm,nw:1,g,tag:'New',cls:'nw'});}});
        const ord={re:0,nw:1,co:2,out:3};L.sort((a,b)=>ord[a.cls]-ord[b.cls]||S2.groups[a.g].pos-S2.groups[b.g].pos);
        return `<div class="sroster">${L.map(o=>{const pic=o.n?phOf(o.n):null;return `<div class="srow ${o.cls}" ${o.n&&!o.nw?`data-sn="${o.n.replace(/"/g,'&quot;')}"`:`data-snew="${o.g}|${st}${o.n?'|'+o.n.replace(/"/g,'&quot;'):''}"`}><span class="spic" style="border-bottom-color:${scol(o.g)}">${pic?`<img src="${pic}" alt="">`:''}</span><span class="snm">${o.n||`New ${S2.groups[o.g].n} senator`}<small>${S2.groups[o.g].n}${o.n&&SINCE[o.n]?` · since ${SINCE[o.n]}`:''}</small></span><em>${o.tag}</em></div>`;}).join('')}</div>`;})()}
      <div class="status">${chips.length?S2.groups.map((_,g)=>g).filter(g=>r.won[g]>0).sort((a,b)=>r.won[b]-r.won[a]).map(g=>`${S2.groups[g].n} ${r.won[g]}`).join(' · '):''}</div>
      <div class="squota"><span>First preferences in quotas</span>${(()=>{const sh=ENGINE.senShares(D,LS,NATC,k,null,0);return sh.map((v,g)=>[v,g]).filter(x=>x[0]>0).sort((a,b)=>b[0]-a[0]).slice(0,5).map(([v,g])=>`<span><i style="background:${scol(g)}"></i>${S2.groups[g].n} ${(v/(q/100)).toFixed(2)} Q</span>`).join('');})()}</div>
      <div class="slast"><span>Last seat</span>${lastL.map(([v,g])=>`<span class="lp"><i style="background:${scol(g)}"></i>${S2.groups[g].n} ${Math.round(v*100)}%</span>`).join('')}</div></div>`;}).join('');
}
// ---- election night mode
{ $('seatlist').innerHTML=D.seats.map(s=>`<option value="${s.n}">`).join('');
  $('callp').innerHTML=[0,1,3,2,4,...MINOR].map(j=>`<option value="${j}">${P[j].n}</option>`).join('');
  $('callq').addEventListener('change',()=>{const i=D.seats.findIndex(s=>s.n.toLowerCase()===$('callq').value.trim().toLowerCase());if(i>=0&&R)$('callp').value=R.likely[i];});
  $('callbtn').addEventListener('click',()=>{const i=D.seats.findIndex(s=>s.n.toLowerCase()===$('callq').value.trim().toLowerCase());if(i<0){$('nightsum').textContent='Seat not found';return;}
    S.called[i]=+$('callp').value;$('callq').value='';sync();go();});
  $('callclear').addEventListener('click',()=>{S.called={};sync();go();}); }
function night(){
  const ks=Object.keys(S.called);
  const by=new Array(NG).fill(0);ks.forEach(i=>by[S.called[i]]++);
  $('nightsum').textContent=ks.length?`${ks.length} of 150 called · `+by.map((v,j)=>[v,j]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(([v,j])=>P[j].n+' '+v).join(', '):'No seats called';
  $('calls').innerHTML=ks.map(i=>`<button type="button" data-i="${i}" title="Remove call" style="border-color:${col(S.called[i])}">${D.seats[i].n}: ${P[S.called[i]].n} ${ICON('close')}</button>`).join('');
  $('calls').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{delete S.called[b.dataset.i];sync();go();}));
}
// seat margin consistent with the most likely winner: the central count’s margin when it agrees, otherwise the lead implied by the simulations
function seatMargin(i){const w=R.likely[i],M=R.margin[i];if(M.w===w)return {w,r:M.r,m:M.m};
  const probs=R.prob[i],r=probs.reduce((best,v,j)=>j!==w&&(best<0||v>probs[best])?j:best,-1);
  const p=probs[w]/Math.max(1e-9,probs[w]+probs[r]);
  const z=p=>{const q=Math.min(0.995,Math.max(0.5,p));const t=Math.sqrt(-2*Math.log(1-q));return t-(2.515517+0.802853*t+0.010328*t*t)/(1+1.432788*t+0.189269*t*t+0.001308*t*t*t);};
  return {w,r,m:Math.max(0,Math.min(25,4.5*z(p)))};}
// ---- Mackerras-style pendulum: government seats left, everyone else right, by central margin
function formUI(){const c=R.likeCount,hung=Math.max(...c)<76,f=S.form,tn=j=>j===4?'Independents':j===1&&SPLIT?'Liberals':P[j].n;
  const ps=P.map((_,j)=>j).filter(j=>j!==4&&c[j]>0).sort((a,b)=>c[b]-c[a]);
  $('fpm').innerHTML='<option value="-1">Let the numbers decide</option>'+ps.map(j=>`<option value="${j}">${tn(j)} (${c[j]})</option>`).join('');
  $('fpm').value=ps.includes(f.pm)?f.pm:-1;$('farr').value=f.arr;
  const pp=P.map((_,j)=>j).filter(j=>j!==f.pm&&c[j]>0).sort((a,b)=>c[b]-c[a]);
  $('fpart').innerHTML='<option value="-1">No partner</option>'+pp.map(j=>`<option value="${j}">${tn(j)} (${c[j]})</option>`).join('');$('fpart').value=pp.includes(f.part)?f.part:-1;
  $('fpart').disabled=$('farr').disabled=f.pm<0;$('formbox').classList.toggle('off',!hung);
  const F=formOK();
  $('fnum').innerHTML=!hung?'Someone has a majority in the central forecast, so these choices are ignored.':!F?'The largest party is treated as the government.':
    `${tn(F.pm)} ${F.part>=0?`+ ${tn(F.part)} `:''}= <b>${F.n}</b> seats ${F.n>=76?ICON('check')+' enough to govern':`· ${76-F.n} short, so the government would rely on other crossbenchers or abstentions`}.`;}
// ---- results-night replay: seats called in the order polls close (AEST), safe seats first, the closest left in doubt
let REPLAY=null;
// live count: runs automatically after every simulation. Night 1 runs from 6pm to 12:30am AEST; seats still in doubt wait for
// "Continue counting" (later days). The news report stays blank until every seat is called; the infobox fills in as seats fall.
const NIGHT_MS=95000, POST_MS=26000, FEED_MS=1600;
function liveR(){const R0=REPLAY.R0,cnt=new Array(NG).fill(0);REPLAY.done.forEach(i=>cnt[R0.likely[i]]++);const RR=Object.create(R0);RR.likeCount=cnt;return RR;}
function liveRender(){if(!REPLAY)return;const R0=REPLAY.R0,editable=S;R=liveR();if(R0.scenarioState)S=R0.scenarioState;try{chamber();article();swingometer();
    {// odds tiles move from the pre-election chance towards the result as seats are called; a party past 76 is certain
     const c=R.likeCount,f=Math.pow(REPLAY.done.size/150,1.6),cw=c[0]>=76?'A':c[DLPI]>=76?'D':(c[1]+(SPLIT?c[NATI]:0))>=76?'C':null,fin=R0.likeCount,out=fin[0]>=76?'A':fin[DLPI]>=76?'D':(fin[1]+(SPLIT?fin[NATI]:0))>=76?'C':'H',
       pv=k=>cw?(cw===k?1:0):R0['p'+k]*(1-f)+(out===k?1:0)*f;tickTo($('pA'),pct(pv('A')));if(isLaborSplit())tickTo($('pD'),pct(pv('D')));tickTo($('pH'),pct(pv('H')));tickTo($('pC'),pct(pv('C')));}
    $('legend').innerHTML=ORD.filter(j=>j<5||R0.likeCount[j]>0).map(j=>`<span data-g="${j}" tabindex="0" role="button" aria-pressed="${HLG===j}" class="${HLG===j?'on':''}"><i class="sw" style="background:${col(j)}"></i><span class="lgn">${P[j].n}</span><b class="num">${R.likeCount[j]}</b></span>`).join('');}catch(e){console.error(e);}finally{R=R0;S=editable;}}
// when each seat is called on the night (minutes after midnight AEST): polls close by state, safe seats first, the closest last
function callPlan(){const CL={NSW:1080,VIC:1080,QLD:1080,TAS:1080,ACT:1080,SA:1110,NT:1110,WA:1200},h=s=>{let x=0;for(const ch of s)x=(x*31+ch.charCodeAt(0))%997;return x/997;},T1=1470;
  return D.seats.map((s,i)=>{const M=seatMargin(i),m=M?M.m:0,hh=h(s.n),h2=h(s.n+'x');
    // the late votes (postal, absent, provisional) are not in the count on the night: the ordinary-vote margin is the final margin less their effect
    const lt=M&&window.VT2025?COUNTNIGHT.late(VT2025,s.n,leanGrp(M.w),leanGrp(M.r))*(S.lateK==null?1:S.lateK):0,mn=m-lt,at=(m<0.6||mn<0.3)?Math.min(T1-5,T1-95+(1-m/0.6)*80+8*hh):CL[s.st]+28+175*Math.exp(-m/4)+25*hh;
    return {i,at,start:CL[s.st]+10+30*h2,w:M?M.w:R.likely[i],r:M?M.r:R.likely[i],m,lt,amp:4+7*h2+(m<3?3:0),ph1:hh*40,ph2:h2*40};});}
const clock12=tm=>{const mins=tm%1440,hh=Math.floor(mins/60),mm=Math.floor(mins%60);return `${((hh+11)%12)+1}:${String(mm).padStart(2,'0')}${hh>=12?'pm':'am'}`;};
function replayStart(auto){if(REPLAY){replaySkip();return;}
  const CL={NSW:1080,VIC:1080,QLD:1080,TAS:1080,ACT:1080,SA:1110,NT:1110,WA:1200}, h=s=>{let x=0;for(const ch of s)x=(x*31+ch.charCodeAt(0))%997;return x/997;};
  const T0=1080,T1=1470;
  const plan=callPlan();
  const lastAt=Math.max(...plan.map(p=>p.at));
  let sp=1;try{sp=+localStorage.getItem('livespeed')||1;}catch(e){}
  REPLAY={speed:sp,R0:R,done:new Set(),plan,raf:0,last:-1,lead:new Map(),sig:'',feed:[],queue:[],feedT:0,stage:'night',lastAt,tm:T0,t0:performance.now(),seg0:T0,seg1:T1,segMs:(ANIM?NIGHT_MS:4000)/sp};$('sbx-skip').disabled=false;markSpeed();
  $('rfeed').innerHTML='';$('replay').hidden=false;$('rcont').hidden=true;$('replaybtn').innerHTML=ICON('skip')+' Skip to results';
  $('rprog').style.width='0%';$('rtally').textContent='Waiting for the first results';$('rsub').textContent='Polls are closing';
  if(!auto)$('h-map').scrollIntoView({behavior:ANIM?'smooth':'auto',block:'start'});
  rtlBuild();liveRender();drawMap();REPLAY.raf=requestAnimationFrame(replayStep);}
const cap0=s=>s[0].toUpperCase()+s.slice(1);
function clockTxt(tm){const day=Math.floor(tm/1440),mins=tm%1440,hh=Math.floor(mins/60),mm=Math.floor(mins%60),ap=hh>=12?'pm':'am',h12=((hh+11)%12)+1;
  const t=`${h12}:${String(mm).padStart(2,'0')}${ap}`;
  // once Western Australia’s polls have closed (6pm there, 8pm in the east), show its local time too
  const wa=mins>=1200?` · ${((hh-2+11)%12)+1}:${String(mm).padStart(2,'0')}${hh-2>=12?'pm':'am'} AWST`:'';
  return day===0?t+' AEST'+wa:`${['','Sunday','Monday','Tuesday','Wednesday','Thursday','Friday'][day]||'Day '+(day+1)} ${t}`;}
function replayStep(now){const RP=REPLAY;if(!RP||RP.paused)return;const R0=RP.R0;
  const k=Math.min(1,(now-RP.t0)/RP.segMs),tm=RP.seg0+(RP.seg1-RP.seg0)*k;RP.tm=tm;
  const flips=[],calls=[];
  RP.plan.forEach(p=>{if(p.at<=tm&&!RP.done.has(p.i)){RP.done.add(p.i);calls.push(p);}
    if(RP.done.has(p.i)||tm<p.start){RP.lead.delete(p.i);return;}
    const q=Math.min(1,(tm-p.start)/Math.max(10,p.at-p.start)),
      nz=(Math.sin(tm/9+p.ph1)*0.65+Math.sin(tm/23+p.ph2)*0.35)*p.amp*Math.pow(1-q,0.8),ldr=p.m+nz-p.lt*(1-q)>=0?p.w:p.r,prev=RP.lead.get(p.i);
    if(prev!=null&&prev!==ldr&&q>0.05)flips.push([p,ldr]);RP.lead.set(p.i,ldr);});
  rtlHead(tm);
  if(calls.length&&ANIM&&now-(RP.buzzT||0)>260){RP.buzzT=now;try{if(navigator.vibrate)navigator.vibrate(calls.length>2?[6,30,6]:6);}catch(e){}}
  $('rclock').innerHTML=clockTxt(tm).replace(/ · (.*)$/,'<small class="rc-wa">$1</small>');
  if(!RP.proj)$('rsub').textContent=tm<1090?'Polls closed in the eastern states':tm<1110?'First results are coming in':tm<1200?'Polls closed in SA and the NT':tm<1380?'Polls closed everywhere, WA counting':'The last close seats are being decided';
  const nm=(p,j)=>mapName(D.seats[p.i],j,R0.base[p.i]),cl=(p,j)=>mapCol(D.seats[p.i],j,R0.base[p.i]);
  // the feed shows one item at a time, so it reads at a steady pace however fast seats fall
  flips.forEach(([p,j])=>{if(RP.queue.length<5)RP.queue.push(`${D.seats[p.i].n}: <span style="color:${cl(p,j)}">${nm(p,j)}</span> moves ahead`);});
  calls.forEach(p=>RP.queue.push(`<span class="rcall">CALLED</span> ${D.seats[p.i].n}: <span style="color:${cl(p,R0.likely[p.i])}">${nm(p,R0.likely[p.i])}</span>`));
  // XYZ News studio commentary (fictional analysts) at milestones in the count
  {const said=RP.said=RP.said||{},cnt=new Array(NG).fill(0);RP.done.forEach(i=>cnt[R0.likely[i]]++);const n=RP.done.size,Q=(who,txt)=>RP.queue.unshift(`<span class="rq">${who}</span> “${txt}”`);
   const PN2=j=>j===1?'the Coalition':j===4?'the independents':P[j].n;
   if(n>=1&&!said.first){said.first=1;Q('Dana Whitlock, XYZ election analyst','First seat in. Don’t read too much into it yet, but watch the outer suburbs.');}
   if(n>=50&&!said.swing){said.swing=1;try{const v=twoPP().a*100-TPP25;Q('Marcus Teo, chief political correspondent',`On these numbers we’re looking at a ${Math.abs(v).toFixed(1)}-point two-party swing to ${v>=0?'Labor':'the Coalition'}.`);}catch(e){}}
   cnt.forEach((v,j)=>{if(j!==4&&v>=50&&!said['h'+j]){said['h'+j]=1;const fin=R0.likeCount[j];Q('Marcus Teo, chief political correspondent',`${cap0(PN2(j))} through 50 seats. The path to 76 is starting to look ${fin>=76?'clear':'very narrow'}.`);}});
   const coa=cnt[1]+(SPLIT?cnt[NATI]:0);if(cnt[3]>coa&&cnt[3]>=10&&!said.on){said.on=1;Q('Dana Whitlock, XYZ election analyst','One Nation has now won more seats than the Coalition. Read that sentence again.');}
   Object.entries(S.ldr||{}).forEach(([pty,nm0])=>{const l=DATA.leaders.find(x=>x.name===nm0);if(!l||!l.seat||/Senat|Not in|state seat/.test(l.seat))return;const sn=l.seat.replace(/ \(.*\)$/,''),i=D.seats.findIndex(x=>x.n===sn);if(i<0||!RP.done.has(i)||said['l'+nm0])return;
     const own=gOf(D.seats[i]);if(R0.likely[i]!==own&&(l.sel||own===R0.likely[i]||true)){const g=R0.likely[i];if(pty==='Labor'&&g===0)return;if((pty==='Coalition'||pty==='Nationals')&&(g===1||g===NATI))return;said['l'+nm0]=1;Q('Priya Nair, XYZ political reporter',`Big news out of ${sn}: ${nm0} has lost ${isFem(nm0)?'her':'his'} own seat to ${mapName(D.seats[i],g,R0.base[i])}.`);}});
   if(n>=140&&Math.max(...cnt)<76&&Math.max(...R0.likeCount)<76&&!said.hung){said.hung=1;Q('Marcus Teo, chief political correspondent','Nobody is getting to 76 tonight. The crossbench are about to become the most important people in the country.');}
   if(n===150&&!said.end){said.end=1;Q('Dana Whitlock, XYZ election analyst','That’s every seat called. What a night.');}}
  const watchedCalls=calls.filter(p=>watchedSeats.has(D.seats[p.i].n));
  if(watchedCalls.length){
    const priority=watchedCalls.map(p=>`<span class="rcall">★ WATCHED</span> ${D.seats[p.i].n}: ${nm(p,R0.likely[p.i])}`);
    RP.queue=priority.concat(RP.queue.filter(line=>!watchedCalls.some(p=>line.startsWith('<span class="rcall">CALLED</span> '+D.seats[p.i].n+':')))).slice(0,6);
  }
  if(RP.queue.length>6){const qs=RP.queue.filter(x=>x.includes('class="rq"')),rest=RP.queue.filter(x=>!x.includes('class="rq"'));RP.queue=qs.concat(rest.slice(-Math.max(2,6-qs.length)));}
  if(RP.queue.length&&now-RP.feedT>Math.max(350,FEED_MS/RP.speed)){RP.feedT=now;RP.feed.unshift(`<li><b>${clockTxt(tm).replace(/ AEST.*$/,'')}</b> ${RP.queue.shift()}</li>`);RP.feed=RP.feed.slice(0,4);$('rfeed').innerHTML=RP.feed.join('');}
  const sig=RP.done.size+'|'+[...RP.lead.entries()].map(e=>e.join(':')).join(',');
  if(sig!==RP.sig){RP.sig=sig;drawMap();}
  if(calls.length&&!matchMedia('(prefers-reduced-motion: reduce)').matches){const fSet=RP.flashT||(RP.flashT=new Set());let t1=0;t1=setTimeout(()=>{fSet.delete(t1);if(REPLAY!==RP)return;calls.forEach(p=>{const e=$('mapsvg').querySelector(`.cell[data-i="${p.i}"]`);if(e){e.classList.remove('callflash');void e.getBoundingClientRect();e.classList.add('callflash');let t2=0;t2=setTimeout(()=>{fSet.delete(t2);e.classList.remove('callflash');},1100);fSet.add(t2);}});},30);fSet.add(t1);}
  if((RP.done.size!==RP.last&&now-(RP.lastR||0)>400)||k>=1){RP.last=RP.done.size;RP.lastR=now;const cnt=liveR().likeCount;liveRender();updateWatchedCalls();
    $('rprog').style.width=(RP.done.size/150*100).toFixed(1)+'%';
    const top=cnt.map((v,j)=>[v,j]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,4);
    RP.shown=RP.shown||{};const was=RP.shown;RP.shown={};top.forEach(([v,j])=>RP.shown[j]=v);
    $('rtally').innerHTML=`<b>${RP.done.size}</b> called · <b>${RP.lead.size}</b> counting`+(top.length?' · ':'')+top.map(([v,j])=>`<span style="color:${col(j)}">${P[j].n} <b class="rt-n${was[j]!=null&&was[j]!==v?' tick':''}" data-a="${was[j]!=null?was[j]:v}" data-b="${v}">${was[j]!=null?was[j]:v}</b></span>`).join(' · ');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('rtally').querySelectorAll('.rt-n').forEach(el=>{const a=+el.dataset.a,b=+el.dataset.b;if(a===b)return;const t0=performance.now(),d=380;const f=t=>{const k=Math.min(1,(t-t0)/d);el.textContent=Math.round(a+(b-a)*k);if(k<1&&el.isConnected)requestAnimationFrame(f);};requestAnimationFrame(f);});
    else $('rtally').querySelectorAll('.rt-n').forEach(el=>{el.textContent=el.dataset.b;});
    const win=cnt.findIndex(v=>v>=76);if(win>=0&&!RP.proj){RP.proj=1;$('rsub').textContent=`XYZ News projects: ${P[win].n} will form majority government`;$('replaylive').textContent=`${clockTxt(tm)}: ${P[win].n} reaches 76 seats.`;}
    else if(tm-(RP.say||0)>=60){RP.say=tm;$('replaylive').textContent=`${clockTxt(tm)}: ${RP.done.size} seats called.`;}}
  if(k<1){RP.raf=requestAnimationFrame(replayStep);return;}
  RP.raf=0;
  if(false){RP.stage='paused';RP.last=-1;liveRender();const left=150-RP.done.size;
    $('rsub').textContent=`Counting stops for the night with ${left} seat${left>1?'s':''} too close to call.`;$('replaylive').textContent=$('rsub').textContent;
    $('rcont').hidden=false;$('rcont').innerHTML=`Continue counting (${left} left) ${ICON('next')}`;return;}
  replayFinish();}
// the count’s timeline: 6pm to 12:30am, a mark for every seat that changes hands, and a playhead; tap to jump there
const RT0=1080,RT1=1470;
function rtlBuild(){const RP=REPLAY;let tl=$('rtl');if(!tl){const bar=document.querySelector('#replay .rbar');if(!bar)return;tl=document.createElement('div');tl.id='rtl';tl.className='rtl';tl.setAttribute('role','slider');tl.setAttribute('tabindex','0');tl.setAttribute('aria-label','Count timeline: tap to jump');bar.after(tl);
    tl.addEventListener('click',e=>{const o=tl.getBoundingClientRect();replaySeek(Math.max(0,Math.min(1,(e.clientX-o.left)/o.width)));});
    tl.addEventListener('keydown',e=>{if(!REPLAY)return;const f=(REPLAY.tm-RT0)/(RT1-RT0);if(e.key==='ArrowRight'){e.preventDefault();replaySeek(Math.min(1,f+0.05));}if(e.key==='ArrowLeft'){e.preventDefault();replaySeek(Math.max(0,f-0.05));}});
    const sp=document.querySelector('#replay .rspeed');if(sp&&!$('rpause')){const b=document.createElement('button');b.type='button';b.id='rpause';b.className='rpause';b.setAttribute('aria-label','Pause the count');b.innerHTML='<span class="rp-ic" aria-hidden="true"></span>';sp.insertBefore(b,sp.querySelector('button'));b.addEventListener('click',replayPause);}}
  const R0=RP.R0,mk=RP.plan.filter(p=>{const s=D.seats[p.i];return mapName(s,R0.likely[p.i],R0.base[p.i])!==mapName(s,gOf(s));});
  tl.innerHTML=`<span class="rtl-t"><span>6pm</span><span>8pm</span><span>10pm</span><span>12:30am</span></span><span class="rtl-trk">${mk.map(p=>`<b style="left:${((Math.min(RT1,p.at)-RT0)/(RT1-RT0)*100).toFixed(2)}%;background:${mapCol(D.seats[p.i],R0.likely[p.i],R0.base[p.i])}" title="${D.seats[p.i].n}: ${mapName(D.seats[p.i],R0.likely[p.i],R0.base[p.i])} gain"></b>`).join('')}<i class="rtl-head" id="rtlhead"></i></span>`;
  const pb=$('rpause');if(pb){pb.classList.remove('paused');pb.setAttribute('aria-label','Pause the count');}}
function rtlHead(tm){const h=$('rtlhead');if(h)h.style.left=(Math.max(0,Math.min(1,(tm-RT0)/(RT1-RT0)))*100).toFixed(2)+'%';const tl=$('rtl');if(tl)tl.setAttribute('aria-valuenow',Math.round((tm-RT0)/(RT1-RT0)*100));}
function replayRebase(tm){const RP=REPLAY;RP.seg0=tm;RP.t0=performance.now();RP.segMs=Math.max(1,(ANIM?NIGHT_MS:4000)*((RP.seg1-tm)/(RP.seg1-RT0))/RP.speed);RP.tm=tm;}
function replayPause(){const RP=REPLAY;if(!RP)return;const b=$('rpause');
  if(!RP.paused){const now=performance.now(),k=Math.min(1,(now-RP.t0)/RP.segMs);RP.tm=RP.seg0+(RP.seg1-RP.seg0)*k;RP.paused=true;cancelAnimationFrame(RP.raf);if(b){b.classList.add('paused');b.setAttribute('aria-label','Resume the count');}$('rsub').textContent='Count paused';}
  else{RP.paused=false;replayRebase(RP.tm);if(b){b.classList.remove('paused');b.setAttribute('aria-label','Pause the count');}RP.raf=requestAnimationFrame(replayStep);}}
function replaySeek(f){const RP=REPLAY;if(!RP)return;if(RP.flashT){RP.flashT.forEach(t=>clearTimeout(t));RP.flashT.clear();}const tm=RT0+f*(RT1-RT0);RP.done=new Set(RP.plan.filter(p=>p.at<=tm).map(p=>p.i));RP.lead=new Map();RP.sig='';RP.last=-1;RP.proj=0;
  RP.queue=[];RP.feed=[];RP.said={};RP.shown={};RP.say=0;RP.lastR=0;
  $('rfeed').replaceChildren();$('replaylive').textContent='';$('rsub').textContent='Counting';$('whatif').hidden=true;
  $('rtally').textContent=RP.done.size+' called';updateWatchedCalls();
  replayRebase(tm);rtlHead(tm);$('rclock').innerHTML=clockTxt(tm).replace(/ · (.*)$/,'<small class="rc-wa">$1</small>');$('rprog').style.width=(RP.done.size/150*100).toFixed(1)+'%';drawMap();liveRender();
  if(RP.paused){RP.paused=false;const b=$('rpause');if(b){b.classList.remove('paused');b.setAttribute('aria-label','Pause the count');}cancelAnimationFrame(RP.raf);RP.raf=requestAnimationFrame(replayStep);}}
function markSpeed(){const s=REPLAY?REPLAY.speed:1;document.querySelectorAll('.rspeed button').forEach(b=>{const on=+b.dataset.sp===s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));});}
function setSpeed(s){const RP=REPLAY;if(!RP)return;if(RP.paused){RP.speed=s;try{localStorage.setItem('livespeed',s);}catch(e){}markSpeed();return;}try{localStorage.setItem('livespeed',s);}catch(e){}
  // rebase so the clock carries on from where it is, at the new pace
  const now=performance.now(),k=Math.min(1,(now-RP.t0)/RP.segMs),tm=RP.seg0+(RP.seg1-RP.seg0)*k,full=RP.stage==='post'?POST_MS:NIGHT_MS,span=RP.seg1-RP.seg0;
  const totalSpan=RP.stage==='post'?span:(RP.seg1-1080);RP.seg0=tm;RP.t0=now;RP.speed=s;RP.segMs=Math.max(1,(ANIM?full:4000)*((RP.seg1-tm)/Math.max(1,totalSpan))/s);markSpeed();}
// what if: during the live count, call any seat for a different party and watch the result change
function whatIf(i,x,y){const RP=REPLAY;if(!RP)return;const R0=RP.R0,s=D.seats[i],b=R0.base[i];
  const opts=R0.prob[i].map((v,j)=>[v,j]).filter(z=>z[0]>0.005||z[1]===R0.likely[i]).sort((p,q)=>q[0]-p[0]).slice(0,4);
  const box=$('whatif'),mb=$('map').getBoundingClientRect();
  box.innerHTML=`<b>${s.n}</b><small>Call this seat for…</small>${opts.map(([v,j])=>`<button type="button" data-g="${j}" style="border-left:5px solid ${mapCol(s,j,b)}">${mapName(s,j,b)} <span>${pct(v)}</span></button>`).join('')}<button type="button" data-g="-1" class="wx">Cancel</button>`;
  box.hidden=false;box.style.left=Math.min(mb.width-200,Math.max(4,x-mb.left+10))+'px';box.style.top=Math.min(mb.height-200,Math.max(4,y-mb.top+10))+'px';
  box.querySelectorAll('button').forEach(bt=>bt.addEventListener('click',()=>{box.hidden=true;const g=+bt.dataset.g;if(g<0||!REPLAY)return;
    const old=R0.likely[i];R0.likely[i]=g;R0.likeCount=new Array(NG).fill(0);R0.likely.forEach(w=>R0.likeCount[w]++);
    RP.done.add(i);RP.lead.delete(i);RP.sig='';RP.last=-1;RP.whatif=(RP.whatif||0)+1;
    RP.queue.unshift(`<span class="rcall">WHAT IF</span> ${s.n}: <span style="color:${mapCol(s,g,b)}">${mapName(s,g,b)}</span>${old!==g?` instead of ${mapName(s,old,b)}`:''}`);drawMap();liveRender();}));}
function replayContinue(){const RP=REPLAY;if(!RP||RP.stage!=='paused')return;RP.stage='post';$('rcont').hidden=true;RP.proj=RP.proj||0;
  RP.seg0=RP.tm;RP.seg1=RP.lastAt+5;RP.segMs=ANIM?POST_MS:2500;RP.t0=performance.now();RP.raf=requestAnimationFrame(replayStep);}
function replayFinish(){const RP=REPLAY;if(!RP)return;if(RP.flashT){RP.flashT.forEach(t=>clearTimeout(t));RP.flashT.clear();}$('sbx-skip').disabled=true;$('whatif').hidden=true;cancelAnimationFrame(RP.raf);REPLAY=null;
  $('replay').hidden=true;$('replaybtn').innerHTML=ICON('play')+' Replay results night';R=RP.R0;const editable=S;if(RP.R0.scenarioState)S=RP.R0.scenarioState;try{render();}finally{S=editable;}if(window.APP&&APP.onReplayEnd){try{APP.onReplayEnd();}catch(e){console.error(e);}}}
function replaySkip(){replayFinish();}
function replayStop(){replayFinish();}

// ---- cabinet, shadow cabinet and House crossbench: who keeps their seat
// Cabinet: second Albanese ministry (sworn in 13 May 2025). Shadow cabinet: Taylor shadow ministry after the 16 March 2026 reshuffle.
const CABINET=[['Anthony Albanese','Prime Minister','Grayndler'],['Richard Marles','Deputy Prime Minister; Defence','Corio'],['Penny Wong','Foreign Affairs','S:SA'],['Jim Chalmers','Treasurer','Rankin'],
  ['Katy Gallagher','Finance; Public Service; Women','S:ACT'],['Don Farrell','Trade and Tourism; Special Minister of State','S:SA'],['Tony Burke','Home Affairs; Immigration; Arts; Leader of the House','Watson'],
  ['Mark Butler','Health and Ageing; NDIS','Hindmarsh'],['Chris Bowen','Climate Change and Energy','McMahon'],['Catherine King','Infrastructure, Transport and Regional Development','Ballarat'],
  ['Amanda Rishworth','Employment and Workplace Relations','Kingston'],['Jason Clare','Education','Blaxland'],['Michelle Rowland','Attorney-General','Greenway'],['Tanya Plibersek','Social Services','Sydney'],
  ['Julie Collins','Agriculture, Fisheries and Forestry','Franklin'],["Clare O'Neil",'Housing; Homelessness; Cities','Hotham'],['Madeleine King','Resources; Northern Australia','Brand'],
  ['Murray Watt','Environment and Water','S:QLD'],['Malarndirri McCarthy','Indigenous Australians','S:NT'],['Anika Wells','Communications; Sport','Lilley'],['Pat Conroy','Defence Industry; Pacific Island Affairs','Shortland'],
  ['Anne Aly','Small Business; International Development; Multicultural Affairs','Cowan'],['Tim Ayres','Industry and Innovation; Science','S:NSW']];
const SHADOW=[['Angus Taylor','Leader of the Opposition','Hume'],['Matt Canavan','Nationals leader; Trade, Investment and Tourism','S:QLD'],['Jane Hume','Deputy Leader; Employment and Workplace Relations','S:VIC'],
  ['Michaelia Cash','Opposition Senate leader; Attorney-General','S:WA'],['Anne Ruston','Health and Aged Care','S:SA'],['Tim Wilson','Treasurer','Goldstein'],['Andrew Hastie','Industry and Sovereign Capability','Canning'],
  ['Jonathon Duniam','Home Affairs and Immigration','S:TAS'],['James Paterson','Defence','S:VIC'],['Claire Chandler','Finance; Public Service','S:TAS'],["Ted O'Brien",'Foreign Affairs','Fairfax'],
  ['Bridget McKenzie','Infrastructure, Transport and Regional Development','S:VIC'],['Julian Leeser','Education; Indigenous Australians','Berowra'],['Melissa McIntosh','Families and Social Services; Women; NDIS','Lindsay'],
  ['Sarah Henderson','Communications','S:VIC'],['Andrew Bragg','Environment; Housing','S:NSW'],['Jacinta Nampijinpa Price','Skills and Training; Small Business','S:NT'],['Dan Tehan','Energy and Emissions Reduction','Wannon'],
  ['Darren Chester','Nationals deputy leader; Agriculture','Gippsland'],['Michael McCormack',"Water; Veterans' Affairs",'Riverina'],['Kevin Hogan','Assistant Treasurer; Financial Services','Page'],
  ['Susan McDonald','Resources and Northern Australia','S:QLD'],['Phillip Thompson','Defence Industry; Defence Personnel','Herbert']];
// All 76 senators (48th Parliament, 2026). term: year the term ends; k: Senate group; r: assumed 2028 ticket position within the group
// (2022 order of election, with casual replacements taking the place of the senator they replaced); room: Liberal or National party room.
const SENATE=[
 ['NSW',2028,'ALP',1,"Deborah O'Neill"],['NSW',2028,'ALP',2,'Jenny McAllister'],['NSW',2028,'COA',1,'Dave Sharma','L'],['NSW',2028,'COA',2,'Ross Cadell','N'],['NSW',2028,'COA',3,'Maria Kovacic','L'],['NSW',2028,'GRN',1,'David Shoebridge'],
 ['NSW',2031,'ALP',1,'Tim Ayres'],['NSW',2031,'ALP',2,'Tony Sheldon'],['NSW',2031,'COA',1,'Andrew Bragg','L'],['NSW',2031,'COA',2,'Jessica Collins','L'],['NSW',2031,'GRN',1,'Mehreen Faruqi'],['NSW',2031,'ON',1,'Sean Bell'],
 ['VIC',2028,'ALP',1,'Lisa Darmanin'],['VIC',2028,'ALP',2,'Jana Stewart'],['VIC',2028,'COA',1,'Sarah Henderson','L'],['VIC',2028,'COA',2,'Bridget McKenzie','N'],['VIC',2028,'UAP',1,'Ralph Babet'],['VIC',2028,'THO',1,'Lidia Thorpe'],
 ['VIC',2031,'ALP',1,'Jess Walsh'],['VIC',2031,'ALP',2,'Raff Ciccone'],['VIC',2031,'ALP',3,'Michelle Ananda-Rajah'],['VIC',2031,'COA',1,'James Paterson','L'],['VIC',2031,'COA',2,'Jane Hume','L'],['VIC',2031,'GRN',1,'Steph Hodgins-May'],
 ['QLD',2028,'ALP',1,'Murray Watt'],['QLD',2028,'ALP',2,'Anthony Chisholm'],['QLD',2028,'COA',1,'James McGrath','L'],['QLD',2028,'COA',2,'Matt Canavan','N'],['QLD',2028,'GRN',1,'Penny Allman-Payne'],['QLD',2028,'ON',1,'Pauline Hanson'],
 ['QLD',2031,'ALP',1,'Nita Green'],['QLD',2031,'ALP',2,'Corinne Mulholland'],['QLD',2031,'COA',1,'Paul Scarr','L'],['QLD',2031,'COA',2,'Susan McDonald','N'],['QLD',2031,'GRN',1,'Larissa Waters'],['QLD',2031,'ON',1,'Malcolm Roberts'],
 ['WA',2028,'ALP',1,'Glenn Sterle'],['WA',2028,'ALP',2,'Sue Lines'],['WA',2028,'ALP',3,'Dorinda Cox'],['WA',2028,'COA',1,'Michaelia Cash','L'],['WA',2028,'COA',2,'Dean Smith','L'],['WA',2028,'AV',1,'Fatima Payman'],
 ['WA',2031,'ALP',1,'Varun Ghosh'],['WA',2031,'ALP',2,'Ellie Whiteaker'],['WA',2031,'COA',1,'Slade Brockman','L'],['WA',2031,'COA',2,"Matt O'Sullivan",'L'],['WA',2031,'GRN',1,'Jordon Steele-John'],['WA',2031,'ON',1,'Tyron Whitten'],
 ['SA',2028,'ALP',1,'Penny Wong'],['SA',2028,'ALP',2,'Don Farrell'],['SA',2028,'COA',1,'Leah Blyth','L'],['SA',2028,'COA',2,'Andrew McLachlan','L'],['SA',2028,'COA',3,'Kerrynne Liddle','L'],['SA',2028,'GRN',1,'Barbara Pocock'],
 ['SA',2031,'ALP',1,'Karen Grogan'],['SA',2031,'ALP',2,'Marielle Smith'],['SA',2031,'ALP',3,'Charlotte Walker'],['SA',2031,'COA',1,'Anne Ruston','L'],['SA',2031,'COA',2,'Alex Antic','L'],['SA',2031,'GRN',1,'Sarah Hanson-Young'],
 ['TAS',2028,'ALP',1,'Josh Dolega'],['TAS',2028,'ALP',2,'Helen Polley'],['TAS',2028,'COA',1,'Jonathon Duniam','L'],['TAS',2028,'COA',2,'Chris Gatenby','L'],['TAS',2028,'GRN',1,'Vanessa Bleyer'],['TAS',2028,'TYR',1,'Tammy Tyrrell'],
 ['TAS',2031,'ALP',1,'Carol Brown'],['TAS',2031,'ALP',2,'Richard Dowling'],['TAS',2031,'COA',1,'Richard Colbeck','L'],['TAS',2031,'COA',2,'Claire Chandler','L'],['TAS',2031,'GRN',1,'Nick McKim'],['TAS',2031,'JLN',1,'Jacqui Lambie'],
 ['ACT',2028,'ALP',1,'Katy Gallagher'],['ACT',2028,'POC',1,'David Pocock'],['NT',2028,'ALP',1,'Malarndirri McCarthy'],['NT',2028,'COA',1,'Jacinta Nampijinpa Price','L']].map(([st,term,k,r,n,room])=>({st,term,k,r,n,room}));
// not recontesting in 2028: their ticket place goes to a new candidate (named below where announced)
SENATE.forEach(x=>{if(['Ralph Babet','Barbara Pocock','Jonathon Duniam','Matt Canavan'].includes(x.n))x.ret=1;});
const SENCAND={'SA|GRN':['Isaac Astill'],'TAS|COA':['Sarah Courtney']};
const senNew=(st,g,k)=>{const key=S2.groups[g]?S2.groups[g].k:'';return ((SENCAND[st+'|'+key]||[])[k])||null;};
const SENBY=Object.fromEntries(SENATE.map(s=>[s.n,s]));
// a senator’s 2028 fate: elected if their ticket position is within the seats their group wins in that state
function senTipHTML(x){const k=x.n,F=senFate(x),g=SK.indexOf(x.k),pn=x.k==='COA'?(x.room==='N'?'National':x.st==='QLD'?'LNP':x.st==='NT'?'CLP':'Liberal'):S2.groups[g].n,pic=phOf(k);
  const term=F.cont?`term to ${x.term}`:F.retire?`retiring 30 June ${x.term}`:F.hold?`re-elected, new term to ${S.dd?'2031 or 2034':'2034'}`:`term ends 30 June ${x.term}`;
  return `<div class="tiphead"><div class="tpic" style="border-bottom-color:${scol(g)}">${pic?`<img src="${pic}" alt="">`:''}</div><div><b>${k}</b>${facOf(k)?` <span class="status" style="margin:0;display:inline">(${FACN[FAC[k]][0]})</span>`:''}<span class="status" style="margin:0">Senator for ${stN(x.st)}${SINCE[k]?' · '+heldTxt(k):''}</span><div>${pn} · ${term}</div></div></div>
    <div class="tfc">${F.cont?'Not up for election in 2028.':F.retire?'Not recontesting in 2028.':`2028: No. ${F.rank} on the ${pn} ticket; party wins ${F.won}. <b style="display:inline">${F.hold?'Re-elected':'Loses seat'}</b>`}</div>`;}
function senNewTipHTML(g,st,nm){const pic=nm?phOf(nm):null;return `<div class="tiphead"><div class="tpic" style="border-bottom-color:${scol(g)}">${pic?`<img src="${pic}" alt="">`:''}</div><div><b>${nm?nm+' · ':''}New ${S2.groups[g].n} senator</b><span class="status" style="margin:0">Senator-elect for ${stN(st)}</span><div>Elected 2028 · term to ${S.dd?'2031 or 2034':'2034'}</div></div></div><div class="tfc">A seat gained in 2028: the party’s next candidate on the ticket takes it.</div>`;}
// who sits in the Senate after the election, grouped by party: elected this time first, then continuing senators
function senRoster(){const by={},add=(g,o)=>{(by[g]=by[g]||{el:[],co:[]})[o.cont?'co':'el'].push(o);};
  SENATE.forEach(x=>{const g=SK.indexOf(x.k);if(g<0)return;const F=senFate(x);if(F.cont)add(g,{n:x.n,x,cont:1});else if(F.hold)add(g,{n:x.n,x});});
  S2.states.forEach((st,k)=>{const W=R.senCentral.st[k].won;W.forEach((w,g)=>{const held=SENATE.filter(x=>x.st===st&&SK.indexOf(x.k)===g&&!senFate(x).cont&&senFate(x).hold).length;for(let i=held;i<w;i++)add(g,{n:senNew(st,g,i-held),nw:1,st,g});});});
  return by;}
(()=>{const T=()=>$('ntip');let cur=null;
  const hide=()=>{T().hidden=true;cur=null;};
  document.addEventListener('mouseover',e=>{const t=e.target;if(!t||!t.closest||!R)return;
    const sd=t.closest('#watch [data-i],#path [data-i],#pend [data-i],#states .scell,#cab [data-i]'),sn=t.closest('[data-sn]'),snw=t.closest('[data-snew]'),sth=t.closest('.sth[data-st]');
    const el=sd||sn||snw||sth;if(!el){if(cur)hide();return;}if(el===cur)return;cur=el;const r=el.getBoundingClientRect(),x=e.clientX,y=e.clientY;
    if(sd){showTip(+sd.dataset.i,x,y,'ntip','ntipwrap');return;}
    let h='';if(sn){const o=SENATE.find(z=>z.n===sn.dataset.sn);if(o)h=senTipHTML(o);}else if(snw){const [g,st,nm]=snw.dataset.snew.split('|');h=senNewTipHTML(+g,st,nm);}else if(sth)h=stateTipHTML(sth.dataset.st);
    if(!h){hide();return;}const tip=T();tip.innerHTML=h;tip.hidden=false;const w=tip.offsetWidth,hh=tip.offsetHeight;tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+14))+'px';tip.style.top=Math.max(8,Math.min(innerHeight-hh-8,y+14))+'px';},true);
  addEventListener('scroll',()=>{if(cur)hide();},{passive:true});})();
function stateTipHTML(st){const sg=v=>v>0?`<span class="up">▲ ${v}</span>`:v<0?`<span class="dn">▼ ${-v}</span>`:'–',t=new Array(NG).fill(0),t0=new Array(NG).fill(0);let n=0;D.seats.forEach((s,i)=>{if(s.st!==st)return;n++;t[R.likely[i]]++;t0[gOf(s)]++;});
  const rows=laborAdjacent(ORD.filter(j=>t[j]||t0[j]).sort((a,b)=>t[b]-t[a]));
  return `<div class="tiphead"><div><b>${stN(st)}</b><span class="status" style="margin:0">${n} House seat${n>1?'s':''}</span></div></div><table class="sttip">${rows.map(j=>`<tr><td><i class="sw" style="background:${col(j)}"></i>${P[j].n}</td><td><b>${t[j]}</b></td><td>${sg(t[j]-t0[j])}</td></tr>`).join('')}</table>`;}
function senFate(s){const dd=!!S.dd;if(s.term===2031&&!dd)return {cont:true};
  const k=S2.states.indexOf(s.st),st=R.senCentral.st[k];let key=s.k,rank=s.r;
  if(s.k==='COA'&&SPLIT&&s.room){const same=SENATE.filter(x=>x.st===s.st&&x.k==='COA'&&x.room===s.room&&(dd||x.term===2028)).sort((a,b)=>a.term-b.term||a.r-b.r);rank=same.indexOf(s)+1;if(s.room==='N')key='NAT';}
  else if(dd||isLaborSplit()&&(s.k==='ALP'||s.k==='DLP')){const same=SENATE.filter(x=>x.st===s.st&&x.k===s.k&&(dd||x.term===2028)).sort((a,b)=>a.term-b.term||a.r-b.r);rank=same.indexOf(s)+1;}
  const g=SK.indexOf(key),won=g>=0?st.won[g]:0,avg=g>=0&&R.senState[k]?R.senState[k].mean[g]:null;
  if(s.ret||(s.n==='Pauline Hanson'&&S.ev['One Nation']==='Pauline Hanson retires'))return {won,rank,g,hold:false,retire:true,avg,lastSeat:false};
  return {won,rank,g,hold:rank<=won,avg,lastSeat:rank===won&&st.last===g};}
// Wikipedia links for the infobox: known article titles, otherwise a Wikipedia search for the text
const WIKI={'Teal independents':'Teal independents','Green Communities Alliance':'Teal independents','Labor':'Australian Labor Party','Coalition':'Coalition (Australia)','Liberal':'Liberal Party of Australia','Liberals':'Liberal Party of Australia','Nationals':'National Party of Australia','National':'National Party of Australia',
  'One Nation':"Pauline Hanson’s One Nation",'Greens':'Australian Greens','Independents':'Independent politician','Independent':'Independent politician',"Katter’s Australian":"Katter’s Australian Party",'Centre Alliance':'Centre Alliance',
  'Australian Federation Party':'Australian Federation Party','Family First':'Family First Party (2021)','Legalise Cannabis':'Legalise Cannabis Australia','Libertarians':'Libertarian Party (Australia)','People First':'Gerard Rennick People First',
  'Animal Justice':'Animal Justice Party','Australian Christians':'Australian Christians','Shooters, Fishers & Farmers':'Shooters, Fishers and Farmers Party','Socialist Alliance':'Socialist Alliance (Australia)','Victorian Socialists':'Victorian Socialists',
  'Citizens Party':'Australian Citizens Party','Fusion':'Fusion Party (Australia)','HEART':'Health Environment Accountability Rights Transparency','Australian Democrats':'Australian Democrats','Lambie Network':'Jacqui Lambie Network',
  'United Australia':'United Australia Party (2013)',"Australia’s Voice":"Australia’s Voice",'Liberal National':'Liberal National Party of Queensland','LNP':'Liberal National Party of Queensland','CLP':'Country Liberal Party',
  'Senate':'Australian Senate','House of Representatives':'Australian House of Representatives',
  'Angus Taylor':'Angus Taylor (politician)','Tim Wilson':'Tim Wilson (politician)',"Ted O'Brien":"Ted O'Brien (politician)",'Malcolm Roberts':'Malcolm Roberts (politician)','Tony Burke':'Tony Burke',
  'David Smith':'David Smith (Australian Capital Territory politician)','Matt Smith':'Matt Smith (Queensland politician)','Jason Wood':'Jason Wood (politician)','Rick Wilson':'Rick Wilson (Australian politician)','Luke John Gosling':'Luke Gosling','Luke Gosling':'Luke Gosling',
  'Suellen Wrightson':'Australian Federation Party','Robbie Katter':'Robbie Katter','Bob Katter':'Bob Katter','David Shoebridge':'David Shoebridge','Michael Balderstone':'Michael Balderstone','Lyle Shelton':'Lyle Shelton','Craig Isherwood':'Craig Isherwood',
  'Tim Ayres':'Tim Ayres','Darren Chester':'Darren Chester','Matt Canavan':'Matt Canavan',
  '30 May 2019':'2019 Australian Labor Party leadership election','Traeger (Qld state seat)':'Electoral district of Traeger','David Pocock':'David Pocock','Lidia Thorpe':'Lidia Thorpe','Tammy Tyrrell':'Tammy Tyrrell'};
['Progressive Labor','Progressive Labor Party','PLP'].forEach(name=>WIKI[name]='Australian Labor Party');
['Democratic Labor','Democratic Labor Party','DLP'].forEach(name=>WIKI[name]='Democratic Labour Party (Australia, 1978)');
WIKI['Community Strong']=WIKI['Community Strong Australia']='Community Strong Australia';CNAMES.forEach(n=>n.slice(0,2).forEach(x=>{WIKI[x]='Community Strong Australia';}));
const WSTATE=new Set(['New South Wales','Victoria','Queensland','Western Australia','South Australia','Tasmania','Australian Capital Territory','Northern Territory']);
const wikiURL=ti=>'https://en.wikipedia.org/wiki/'+encodeURIComponent(ti.replace(/ /g,'_')).replace(/%2F/g,'/');
function wl(s,ti){const txt=String(s),key=ti||txt.replace(/<[^>]+>/g,'').trim();let url;
  if(WIKI[key])url=wikiURL(WIKI[key]);else if(/^Members of /.test(key)||WSTATE.has(key)||DATA.leaders.some(l=>l.name===key)||/^(Division of|20\d\d )/.test(key))url=wikiURL(key);
  else if(D.seats.some(x=>x.n===key))url=wikiURL('Division of '+key);
  else url='https://en.wikipedia.org/w/index.php?search='+encodeURIComponent(key);
  return `<a class="lk" href="${url}" target="_blank" rel="noopener">${txt}</a>`;}
let CABV='cab';
// scoreboard in the dropdown header: losses in each group, always shown, click a tile to open that list
function cabTiles(){const el=$('dsub-cab');if(!el)return;const hseat=n=>D.seats.findIndex(s=>s.n===n);
  const grp=(rows,mode)=>{let n=0,lost=[],risk=0;rows.forEach(([nm,,seat])=>{if(seat.startsWith('S:')){const sn=SENBY[nm];if(!sn||mode!=='all')return;const F=senFate(sn);if(F.cont||F.retire)return;n++;if(!F.hold)lost.push(nm);else if(F.lastSeat)risk++;return;}
      const i=hseat(seat);if(i<0)return;n++;const g=gOf(D.seats[i]);if(R.likely[i]!==g)lost.push(nm);else if(R.prob[i][g]<0.65)risk++;});return {n,lost,risk};};
  const xbRows=D.seats.filter(s=>{const g=gOf(s);return g!==0&&g!==1&&g!==NATI;}).map(s=>[HELDBY[s.n]||s.mem,'',s.n]);
  const sen=(()=>{let n=0,lost=[],risk=0;SENATE.forEach(s=>{const F=senFate(s);if(F.cont||F.retire)return;n++;if(!F.hold)lost.push(s.n);else if(F.lastSeat)risk++;});return {n,lost,risk};})();
  const T=[['cab','Cabinet',grp(CABINET,'all')],['shad','Shadow cabinet',grp(SHADOW,'all')],['xb','House crossbench',grp(xbRows,'house')],['sen','Senators up in 2028',sen]];
  const sn=n=>n.split(' ').slice(-1)[0];
  el.innerHTML=`<span class="cabtiles">${T.map(([k,l,s])=>{const f=s.n?s.lost.length/s.n:0;return `<button type="button" class="ctile${s.lost.length?' hurt':''}" data-c="${k}"><span class="ctlab">${l}</span><span class="ctn"><b>${s.lost.length}</b> of ${s.n} lose their seat${s.n===1?'':'s'}</span><span class="ctb"><i style="width:${(f*100).toFixed(1)}%"></i><i class="rk" style="width:${(s.n?s.risk/s.n*100:0).toFixed(1)}%"></i></span><span class="ctw">${s.lost.length?s.lost.slice(0,3).map(sn).join(', ')+(s.lost.length>3?` +${s.lost.length-3}`:''):s.risk?`${s.risk} at risk`:'All safe'}</span></button>`;}).join('')}</span>`;
  el.querySelectorAll('.ctile').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const d=b.closest('details');if(d.open&&CABV===b.dataset.c){d.open=false;return;}d.open=true;const ch=document.querySelector(`.cabsw .chip[data-c="${b.dataset.c}"]`);if(ch)ch.click();}));}
function senRow(sn,who){const ST={NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'the ACT',NT:'the Northern Territory'};
  const F=senFate(sn),gn=g=>S2.groups[g]?S2.groups[g].n:'';
  if(F.cont)return `<tr class="sen"><td>${who}</td><td>Senator for ${ST[sn.st]}</td><td colspan="4" class="status">Term runs to 2031, so not up in 2028</td><td><span class="cabtag sen">Continues</span></td></tr>`;
  if(F.retire)return `<tr class="sen"><td>${who}</td><td>Senator for ${ST[sn.st]}</td><td colspan="4" class="status">Not recontesting in 2028</td><td><span class="cabtag sen">Retiring</span></td></tr>`;
  sUp++;if(!F.hold)sLose++;else if(F.lastSeat)sRisk++;
  const sz=sn.st==='ACT'||sn.st==='NT'?2:S.dd?12:6;
  return `<tr class="${F.hold?'':'lostrow'}"><td>${who}</td><td>Senator for ${ST[sn.st]} <span class="status">· up in 2028</span></td><td class="r status">—</td><td class="r num">${F.avg!=null?F.avg.toFixed(1):''}<br><small>avg ${gn(F.g)} seats</small></td><td><small>No. ${F.rank} on the ${gn(F.g)} ticket; ${gn(F.g)} wins <b>${F.won}</b> of ${sz} seats</small></td><td class="r status">—</td><td>${F.hold?(F.lastSeat?`<span class="cabtag risk">Wins final seat</span>`:`<span class="cabtag ok">Re-elected</span>`):`<span class="cabtag lost" style="border-color:${scol(F.g)}">Loses seat</span>`}</td></tr>`;}
let lose=0,house=0,risk=0,sUp=0,sLose=0,sRisk=0;
function cabinet(){
  const ST={NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'the ACT',NT:'the Northern Territory'};
  let rows=CABV==='cab'?CABINET:CABV==='shad'?SHADOW:D.seats.map(s=>[HELDBY[s.n]||s.mem,HELD[s.n]?P[GI(HELD[s.n])].n:mapName(s,gOf(s)),s.n]).filter(r=>{const s=D.seats.find(x=>x.n===r[2]);const g=gOf(s);return g!==0&&g!==1&&g!==NATI;});
  const tn=(s,g,b)=>mapName(s,g,b), sw=v=>`<span class="${v>=0?'up':'dn'}">${v>=0?'+':'−'}${Math.abs(v).toFixed(1)}</span>`;
  lose=0;house=0;risk=0;sUp=0;sLose=0;sRisk=0;
  $('cabhead').innerHTML=CABV==='sen'?`<tr><th>Senator</th><th>State</th><th class="r"></th><th class="r">Party seats<br><small>average across simulations</small></th><th>2028 Senate count</th><th class="r"></th><th>Result</th></tr>`
    :`<tr><th>Member</th><th>Seat</th><th class="r">2025 2PP<br><small>Labor v Coalition</small></th><th class="r">Primary vote<br><small>forecast (change)</small></th><th>Forecast two-candidate<br><small>or Senate count</small></th><th class="r">Chance<br><small>of holding</small></th><th>Result</th></tr>`;
  if(CABV==='sen'){const ord=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];let h='';
    ord.forEach(st=>{h+=`<tr class="cabst"><td colspan="7">${({NSW:'New South Wales',VIC:'Victoria',QLD:'Queensland',WA:'Western Australia',SA:'South Australia',TAS:'Tasmania',ACT:'Australian Capital Territory',NT:'Northern Territory'})[st]}</td></tr>`;
      SENATE.filter(s=>s.st===st).sort((a,b)=>a.term-b.term||SK.indexOf(a.k)-SK.indexOf(b.k)||a.r-b.r).forEach(s=>{const pic=phOf(s.n),pn=s.k==='COA'?(s.room==='N'?'National':s.st==='QLD'?'LNP':s.st==='NT'?'CLP':'Liberal'):S2.groups[SK.indexOf(s.k)].n;
        h+=senRow(s,`<div class="cabwho">${pic?`<img src="${pic}" alt="">`:''}<div><b>${s.n}</b><small>${pn}${facOf(s.n)?' · '+FACN[FAC[s.n]][0]:''}</small></div></div>`);});});
    $('cabbody').innerHTML=h;const up=SENATE.filter(s=>S.dd||s.term===2028).length;
    $('cabsum').innerHTML=`<b>${sLose} of the ${sUp}</b> senators ${S.dd?'facing a double dissolution':'up for election in 2028'} lose their seats in the central Senate count${sRisk?`; ${sRisk} more win only the final seat in their state`:''}.`;
    $('cabcap').textContent='Senators as of 2026, including casual replacements. 2028 ticket positions are assumed to follow the 2022 order; parties have not preselected yet. Liberal and National senators on a joint Coalition ticket keep their 2022 order; if the Coalition splits, each runs on its own ticket.';return;}
  const html=rows.map(([nm,role,seat])=>{const pic=phOf(nm);
    const who=`<div class="cabwho">${pic?`<img src="${pic}" alt="">`:''}<div><b>${nm}</b>${role?`<small>${role}${facOf(nm)?' · '+FACN[FAC[nm]][0]:''}</small>`:''}</div></div>`;
    if(seat.startsWith('S:')){const sn=SENBY[nm];if(!sn)return `<tr class="sen"><td>${who}</td><td>Senator for ${ST[seat.slice(2)]}</td><td colspan="5"></td></tr>`;return senRow(sn,who);}
    const i=D.seats.findIndex(s=>s.n===seat);if(i<0)return '';const s=D.seats[i],g=gOf(s),b=R.base[i],w=R.likely[i];house++;
    const own=grpV(b,s)[g],own0=grpV(s.b,s)[g],ph=R.prob[i][g],M=seatMargin(i),hold=w===g;if(!hold)lose++;else if(ph<0.65)risk++;
    const tpp=s.b2*100,tw=tpp>=50?'Labor':'Coalition',tv=Math.max(tpp,100-tpp);
    const two=M?`<span class="cabbar"><i style="width:${(50+M.m).toFixed(1)}%;background:${mapCol(s,M.w,b)}"></i><i style="width:${(50-M.m).toFixed(1)}%;background:${mapCol(s,M.r,b)}"></i></span><small>${tn(s,M.w,b)} ${(50+M.m).toFixed(1)} v ${tn(s,M.r,b)} ${(50-M.m).toFixed(1)}</small>`:'';
    const tag=hold?(ph<0.65?`<span class="cabtag risk">At risk</span>`:`<span class="cabtag ok">Holds</span>`):`<span class="cabtag lost" style="border-color:${mapCol(s,w,b)}">Loses to ${tn(s,w,b)}</span>`;
    return `<tr class="${hold?'':'lostrow'}" data-i="${i}"><td>${who}</td><td>${seat} <span class="status">${stN(s.st)}</span></td><td class="r num">${tw} ${tv.toFixed(1)}</td><td class="r num">${own.toFixed(1)}% ${sw(own-own0)}</td><td>${two}</td><td class="r num">${pct(ph)}</td><td>${tag}</td></tr>`;}).join('');
  $('cabbody').innerHTML=html;
  $('cabbody').querySelectorAll('tr[data-i]').forEach(r=>r.addEventListener('click',()=>{sel=+r.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));
  const grp=CABV==='cab'?'cabinet ministers':CABV==='shad'?'shadow cabinet members':'crossbench MPs', inH=CABV==='xb'?'':' in the House';
  const hp=lose?`<b>${lose} of the ${house}</b> ${grp}${inH} lose${lose===1?'s':''} their seat${lose===1?'':'s'}`:`<b>None of the ${house}</b> ${grp}${inH} lose their seats`;
  const sp=sUp?` In the Senate, ${sLose?`<b>${sLose} of the ${sUp}</b> up in 2028 lose${sLose===1?'s':''} their seat${sLose===1?'':'s'}`:`all ${sUp} up in 2028 are re-elected`}${sRisk?` (${sRisk} only just, on the final seat in their state)`:''}.`:'';
  cabTiles();
  $('cabsum').innerHTML=`${hp} in the central forecast${risk?`; ${risk} more hold${risk===1?'s':''} on with less than a 65% chance`:''}.${sp}`;
  $('cabcap').textContent=CABV==='cab'?'Cabinet: second Albanese ministry as sworn in on 13 May 2025. Leader changes in the sandbox do not reshuffle it.':CABV==='shad'?'Shadow cabinet: Taylor shadow ministry after the 16 March 2026 reshuffle.':'Crossbench: every House member not from Labor or the Coalition, as of 2026 (including One Nation’s Barnaby Joyce and David Farley).';
}
// Senate count trace: quotas, elections and exclusions in the central count for one state
let SENST='NSW';
function senCountTrace(){const el=$('sencount');if(!el||!R.senCentral)return;const k=S2.states.indexOf(SENST),st=R.senCentral.st[k];if(!st||!st.trace){el.innerHTML='';return;}
  $('sencsw').innerHTML=S2.states.map(s=>`<button type="button" class="chip${s===SENST?' on':''}" data-s="${s}" aria-pressed="${s===SENST}">${s}</button>`).join('');
  $('sencsw').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{SENST=b.dataset.s;senCountTrace();}));
  const tr=st.trace,q=tr[0].q,nm=g=>S2.groups[g].n,cl=g=>scol(g),Q=v=>(v/q).toFixed(2)+' q';
  let h=`<p class="status">Quota: ${(q*100).toFixed(2)}% of the vote (${S.dd?'double dissolution':'half-Senate'} contest, ${tr.filter(x=>x.t==='el'||x.t==='fill').length} seats). Shown in quotas (q).</p><ol>`,n=0;
  const top=tr[0].v.map((v,g)=>[v,g]).filter(x=>x[0]>0.004).sort((a,b)=>b[0]-a[0]);
  h+=`<li><div class="cchd"><span class="ccn">${++n}</span>First preferences</div><div class="cclab">${top.slice(0,10).map(([v,g])=>`<span><i style="background:${cl(g)}"></i>${nm(g)} <b>${Q(v)}</b></span>`).join('')}${top.length>10?`<span>+${top.length-10} more</span>`:''}</div></li>`;
  let exBuf=[];const flush=()=>{if(!exBuf.length)return;h+=`<li><div class="cchd"><span class="ccn">${++n}</span><span>${exBuf.length} small group${exBuf.length>1?'s':''} excluded</span><small>${exBuf.map(x=>nm(x.e)).join(', ')}</small></div></li>`;exBuf=[];};
  tr.slice(1).forEach(x=>{
    const hasSeat=x.t==='ex'&&tr.some(y=>(y.t==='el'||y.t==='fill')&&y.g===x.e&&tr.indexOf(y)<tr.indexOf(x));
    if(x.t==='ex'&&x.raw<q*0.15&&!hasSeat){exBuf.push(x);return;}flush();
    if(hasSeat){const g=x.gain.map((v,j)=>[v,j]).filter(y=>y[0]>q*0.01).sort((a,b)=>b[0]-a[0]).slice(0,3);h+=`<li><div class="cchd"><span class="ccn">${++n}</span><span><b style="color:${cl(x.e)}">${nm(x.e)}</b>'s leftover votes passed on (${Q(x.raw)})</span><small>${g.map(([v,j])=>`${nm(j)} +${(v/q).toFixed(2)}`).join(' · ')||'mostly exhausted'}</small></div></li>`;return;}
    if(x.t==='el'||x.t==='fill')h+=`<li><div class="cchd"><span class="ccn">${++n}</span><span><b style="color:${cl(x.g)}">${nm(x.g)}</b> wins seat ${x.n===1?'':'no. '+x.n+' '}${x.t==='fill'?'(highest remaining, without a full quota)':'(quota reached)'}</span><small>${Q(x.v)}</small></div></li>`;
    else if(x.t==='ex'){const g=x.gain.map((v,j)=>[v,j]).filter(y=>y[0]>q*0.01).sort((a,b)=>b[0]-a[0]).slice(0,4);
      h+=`<li><div class="cchd"><span class="ccn">${++n}</span><span><b style="color:${cl(x.e)}">${nm(x.e)}</b> excluded (${Q(x.raw)})</span><small>${g.map(([v,j])=>`${nm(j)} +${(v/q).toFixed(2)}`).join(' · ')}${x.raw-x.pile>0.0005?` · ${((1-x.pile/x.raw)*100).toFixed(0)}% exhaust`:''}</small></div></li>`;}
    else if(x.t==='runner')h+=`<li><div class="cchd"><span class="ccn">${++n}</span><span><b style="color:${cl(x.g)}">${nm(x.g)}</b> misses out on the final seat</span><small>finishes on ${Q(x.v)}</small></div></li>`;});
  flush();el.innerHTML=h+'</ol>';}
let PGROUP='party';
function pendulum(){
  const c=R.likeCount, gov=govSides().gov;
  const rows=D.seats.map((s,i)=>({i,s,...seatMargin(i)}));
  const L=rows.filter(x=>x.w===gov).sort((a,b)=>a.m-b.m);
  const big=P.map((_,j)=>j).filter(j=>j!==gov&&j!==4&&c[j]>=5), indCol=false, rest=rows.filter(x=>x.w!==gov&&!big.includes(x.w)&&!(indCol&&x.w===4)).sort((a,b)=>a.m-b.m);
  const band=m=>m<6?'Marginal (under 6%)':m<10?'Fairly safe (6–10%)':'Safe (10%+)';
  const lose=L.length>=76?L[L.length-76]:null;
  $('pendsum').innerHTML=lose?`${P[gov].n} holds ${L.length} seats in the central forecast. A uniform swing of <b>${lose.m.toFixed(2)}%</b> against it, enough to lose ${lose.s.n} and everything closer, would cost its majority.`
    :`No party has a majority in the central forecast. ${P[gov].n}, the largest party, holds ${L.length} seats; its closest seats are listed first.`;
  const col1=(arr,isGov)=>{let last='',h='';arr.forEach((x,k)=>{const b=band(x.m);if(b!==last){const nb=arr.filter(y=>band(y.m)===b).length;h+=`<div class="pband"><span>${b}</span><span>${nb}</span></div>`;last=b;}
      h+=`<div class="prow" data-i="${x.i}" title="${(P[x.w]||{}).n||''} v ${(P[x.r]||{}).n||'others'}"><i style="background:${col(x.w)}"></i><span>${x.s.n} <span class="status">${stN(x.s.st)}</span></span><b>${x.m.toFixed(2)}</b></div>`;
      if(isGov&&lose&&x===lose)h+=`<div class="pline">Majority lost if every seat above this line falls</div>`;});return h;};
  // columns: every party with 5+ seats by size (largest first), then all smaller parties and independents together
  if(PGROUP==='contest'){const tn=j=>j===1&&SPLIT?'Liberal–National':P[j].n, ks={};
    rows.forEach(x=>{if(x.r==null||x.w==null)return;const a=Math.min(x.w,x.r),b=Math.max(x.w,x.r),k=a+'-'+b;(ks[k]=ks[k]||{a,b,arr:[]}).arr.push(x);});
    let cs=Object.values(ks).sort((p,q)=>q.arr.length-p.arr.length);const main=cs.filter(c=>c.arr.length>=3).slice(0,6),other=cs.filter(c=>!main.includes(c)).flatMap(c=>c.arr);
    const ord=c=>{const o=[c.a,c.b];if(o[1]===gov||(o[0]!==gov&&c.arr.filter(x=>x.w===o[1]).length>c.arr.filter(x=>x.w===o[0]).length))o.reverse();return o;};
    const cc=c=>{const [p1,p2]=ord(c),n1=c.arr.filter(x=>x.w===p1).length;c.arr.sort((u,v)=>u.m-v.m);
      return `<div class="pcol"><h4>${tn(p1)} v ${tn(p2)} (${c.arr.length})</h4><div class="ptally"><span style="color:${col(p1)}">${tn(p1)} ${n1}</span><span style="color:${col(p2)}">${tn(p2)} ${c.arr.length-n1}</span></div>${col1(c.arr,false)}</div>`;};
    $('pendsum').innerHTML=`Seats grouped by the two candidates expected to finish first and second. ${main.length} main contests${other.length?`, plus ${other.length} seats in rarer match-ups`:''}. The dot shows who leads; the figure is their margin over 50%.`;
    $('pend').innerHTML=main.map(cc).join('')+(other.length?`<div class="pcol"><h4>Other Contests (${other.length})</h4>${col1(other.sort((u,v)=>u.m-v.m),false)}</div>`:'');
    $('pend').querySelectorAll('.prow').forEach(r=>r.addEventListener('click',()=>{sel=+r.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));return;}
  const colOf=j=>{const arr=j===gov?L:rows.filter(x=>x.w===j).sort((a,b)=>a.m-b.m);return `<div class="pcol"><h4>${P[j].n} (${arr.length})</h4>${col1(arr,j===gov)}</div>`;};
  const order=[gov,...big].filter(j=>j!==4).sort((a,b)=>c[b]-c[a]||(a===gov?-1:1));
  $('pend').innerHTML=order.map(colOf).join('')+(rest.length?`<div class="pcol"><h4>All Others (${rest.length})</h4>${col1(rest,false)}</div>`:'')+(gov===4?'':'');   // independents sit with all others
  $('pend').querySelectorAll('.prow').forEach(r=>r.addEventListener('click',()=>{sel=+r.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));
}
// ---- shareable result card (1080 x 1350 PNG drawn on a canvas)
let LASTHEAD='';
async function shareImage(o){
  // campaign mode passes its run (leader, party, tier, score) and gets the same card, relabelled for the campaign
  const CM=o&&o.campaign||null;
  // landscape result card: headline and summary over a seat map with city insets; an infobox-style panel with leaders, numbers, the House and the odds
  const W=1600,H=1900,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const root=getComputedStyle(document.documentElement),css=v=>root.getPropertyValue(v).trim(),rv=v=>{v=String(v||'');return v.startsWith('var(')?css(v.slice(4,-1).split(',')[0]):v;};
  const colr=j=>rv(col(j));
  try{await document.fonts.ready;}catch(e){}
  const BG=css('--bg')||'#f4efe4',INK=css('--ink')||'#1a1814',MUT=css('--muted')||'#5f584a',LINE=css('--line')||'#cfc4ab',ACC=css('--accent')||'#0f6b5c',CARD=css('--card')||css('--panel')||'#fbf8f1';
  const SER='Fraunces, Georgia, serif',MONO='"IBM Plex Mono", Menlo, monospace',BODY='"Source Serif 4", Georgia, serif',SANS='"Source Sans 3", Arial, sans-serif';
  const img=src=>new Promise(res=>{if(!src)return res(null);const im=new Image();im.onload=()=>res(im);im.onerror=()=>res(null);im.src=src;});
  const svgImg=async(el,noText)=>{if(!el)return null;const c=el.cloneNode(true);
    const so=el.querySelectorAll('*'),sc=c.querySelectorAll('*');so.forEach((n,i)=>{const cs=getComputedStyle(n),t=sc[i];if(!t)return;['fill','stroke','stroke-width','opacity','font-size','font-weight','font-family'].forEach(k=>{const v=cs.getPropertyValue(k);if(v)t.setAttribute(k,v);});if(cs.display==='none'||cs.visibility==='hidden'||(noText&&t.tagName.toLowerCase()==='text'))t.setAttribute('display','none');});
    let vb=(el.getAttribute('viewBox')||`0 0 ${el.clientWidth} ${el.clientHeight}`);
    if(noText){let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;el.querySelectorAll('rect,circle,path,use').forEach(n=>{const cs=getComputedStyle(n);if(cs.display==='none'||cs.visibility==='hidden')return;try{const b=n.getBBox();if(!b.width&&!b.height)return;x0=Math.min(x0,b.x);y0=Math.min(y0,b.y);x1=Math.max(x1,b.x+b.width);y1=Math.max(y1,b.y+b.height);}catch(e){}});
      if(x1>x0)vb=`${(x0-4).toFixed(1)} ${(y0-4).toFixed(1)} ${(x1-x0+8).toFixed(1)} ${(y1-y0+8).toFixed(1)}`;}
    c.setAttribute('viewBox',vb);c.setAttribute('xmlns','http://www.w3.org/2000/svg');const [,,vw,vh]=vb.split(/[ ,]+/).map(Number);c.setAttribute('width',vw);c.setAttribute('height',vh);c.removeAttribute('style');
    return img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(new XMLSerializer().serializeToString(c).replace(/var\((--[\w-]+)\)/g,(m,v)=>css(v)||'#999')));};
  const wrap=(txt,font,maxW,lh,x0,y0,maxLines)=>{x.font=font;const ws=txt.split(' ');let line='',n=0,y=y0;for(let i=0;i<ws.length;i++){const w=ws[i],tl=line?line+' '+w:w;if(x.measureText(tl).width>maxW&&line){if(maxLines&&n===maxLines-1){let l2=line;while(x.measureText(l2+'…').width>maxW)l2=l2.slice(0,-1);x.fillText(l2.trimEnd()+'…',x0,y);return y+lh;}x.fillText(line,x0,y);y+=lh;n++;line=w;}else line=tl;}if(line){x.fillText(line,x0,y);y+=lh;}return y;};
  const ctr=(t,cx,yy)=>{x.textAlign='center';x.fillText(t,cx,yy);x.textAlign='left';};
  x.fillStyle=BG;x.fillRect(0,0,W,H);
  // masthead with the site address
  x.fillStyle=INK;x.font=`900 46px ${SER}`;x.fillText('Australia 2028 Election Simulator',48,76);
  x.textAlign='right';x.fillStyle=ACC;x.font=`600 20px ${MONO}`;x.fillText('electionsimulator2028.au',W-48,58);x.fillStyle=MUT;x.font=`500 15px ${MONO}`;x.fillText(CM?'XYZ NEWS · CAMPAIGN MODE':'XYZ NEWS · SIMULATED RESULT',W-48,84);x.textAlign='left';
  x.fillStyle=INK;x.fillRect(48,104,W-96,3);x.fillRect(48,111,W-96,1.2);
  // left: headline, the two "In short" points
  const LX=48,LW=960;let y=176;
  const head=(document.querySelector('#article h3')||{}).textContent||'';
  const win=R.likeCount.indexOf(Math.max(...R.likeCount)),wc=colr(win),maj=Math.max(...R.likeCount)>=76;
  // kicker tag and label, then a headline with a rule in the winner’s colour
  x.font=`700 15px ${MONO}`;const tag=CM?CM.tier.toUpperCase():maj?'RESULT':'HUNG PARLIAMENT',tw=x.measureText(tag).width+22;x.fillStyle=CM?rv(CM.col):wc;x.fillRect(LX,y-40,tw,28);x.fillStyle='#fff';x.fillText(tag,LX+11,y-20);
  x.fillStyle=ACC;x.fillText(CM?`CAMPAIGN MODE · ${CM.leader.toUpperCase()} · ${CM.party.toUpperCase()}`:`FEDERAL ELECTION ${elYear()} · XYZ NEWS`,LX+tw+14,y-20);
  const hy0=y+30;x.fillStyle=INK;let hy=wrap(head,`800 48px ${SER}`,LW-26,56,LX+24,hy0,3);x.fillStyle=wc;x.fillRect(LX,hy0-40,6,hy-hy0+22);y=hy;
  const shorts=[...document.querySelectorAll('#article .news-short p')].map(p=>p.textContent.trim()).filter(t=>t&&!/^In short|^What’s next/.test(t)).slice(0,2);
  y+=8;shorts.forEach((t,k)=>{x.fillStyle=k?MUT:wc;x.fillRect(LX+24,y+6,9,9);x.fillStyle=k?MUT:INK;y=wrap(t,`${k?400:600} 20px ${SANS}`,LW-48,27,LX+44,y+16,2);});
  // the seat map in the style of the encyclopedia results maps: each seat shaded by its two-candidate margin, numbered, with city insets
  const shade=(hex,f)=>{hex=rv(hex);let m=hex.match(/^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i);if(!m){const t=hex.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);if(!t)return hex;m=[0,...t.slice(1).map(v=>(+v).toString(16).padStart(2,'0'))];}
    const c3=m.slice(1,4).map(h=>parseInt(h,16)).map(v=>Math.round(f>=0?v+(255-v)*f:v*(1+f)));return `rgb(${c3.join(',')})`;};
  const BANDS=[[3,0.55],[6,0.4],[10,0.25],[15,0.1],[20,0],[25,-0.18],[999,-0.32]],bandF=m=>BANDS.find(b=>m<b[0])[1];
  const ORDER=['WA','NT','SA','QLD','NSW','ACT','VIC','TAS'],num=D.seats.map((st,i)=>i).sort((p,q)=>ORDER.indexOf(D.seats[p].st)-ORDER.indexOf(D.seats[q].st)||D.seats[p].n.localeCompare(D.seats[q].n)),NUM={};num.forEach((i,k)=>NUM[i]=k+1);
  const fillOf=i=>{const st=D.seats[i],M=seatMargin(i),w=R.likely[i];return shade(mapCol(st,w,R.base[i]),M?bandF(M.m):0);};
  const QS=GEO0.qseats||[],cellsSvg=(GEO0.qmask?`<defs><clipPath id="qc"><path d="${GEO0.qmask}"/></clipPath></defs>`:'')+D.seats.map((st,i)=>{const g=GEO0.cells[st.n];return g?`<path d="${g.d}" fill="${fillOf(i)}" stroke="#ffffff" stroke-width="SW" stroke-linejoin="round"${GEO0.qmask&&QS.includes(st.n)?' clip-path="url(#qc)"':''}/>`:'';}).join('');
  const mapImg=(vx,vy,vw,vh,sw)=>img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vx} ${vy} ${vw} ${vh}" width="${vw*8}" height="${vh*8}">${cellsSvg.replace(/SW/g,sw)}</svg>`));
  const nums=(vx,vy,vw,vh,px,py,pw,phh,minW)=>{const sc=pw/vw;x.font=`600 ${Math.max(10,Math.min(14,sc*1.1))}px ${SANS}`;x.textAlign='center';
    D.seats.forEach((st,i)=>{const g=GEO0.cells[st.n];if(!g)return;const [cx0,cy0]=g.c;if(cx0<vx||cx0>vx+vw||cy0<vy||cy0>vy+vh||g.w*sc<minW)return;const X=px+(cx0-vx)*sc,Y=py+(cy0-vy)*sc+4;
      x.lineWidth=3;x.strokeStyle='rgba(255,255,255,.75)';x.strokeText(NUM[i],X,Y);x.fillStyle='#222';x.fillText(NUM[i],X,Y);});x.textAlign='left';};
  const top=y+22,IW=176,gapX=14,mwMax=LW-2*(IW+gapX),mapBot=1180,mh=mapBot-top;
  const mi=await mapImg(0,0,GEO0.w,GEO0.h,0.5),mr=Math.min(mwMax/GEO0.w,mh/GEO0.h),mw=GEO0.w*mr,mH=GEO0.h*mr,mx=LX+(LW-mw)/2,my=top+(mh-mH)/2;
  if(mi){x.drawImage(mi,mx,my,mw,mH);nums(0,0,GEO0.w,GEO0.h,mx,my,mw,mH,26);}
  const ins=[['Darwin','L','Darwin'],['Perth','L','Perth'],['Adelaide','L','Adelaide'],['Hobart','L','Hobart'],['Brisbane','R','Greater Brisbane'],['Sydney','R','Greater Sydney'],['Canberra','R','Canberra'],['Melbourne','R','Greater Melbourne']],WATER='#e3ecf0';
  for(const side of ['L','R']){const list=ins.filter(z=>z[1]===side),IH=(mh-list.length*26-(list.length-1)*14)/list.length;let iy=top;
    for(const [nm,,lab] of list){const v=GEO0.views[nm];if(!v)continue;const ix=side==='L'?LX:LX+LW-IW,ar=v[2]/v[3];let vw=v[2],vh=v[3];if(ar<IW/IH){vw=v[3]*IW/IH;}else{vh=v[2]*IH/IW;}
      const vx=v[0]+v[2]/2-vw/2,vy=v[1]+v[3]/2-vh/2,im=await mapImg(vx,vy,vw,vh,0.08);x.fillStyle=INK;x.font=`600 17px ${SANS}`;x.fillText(lab,ix,iy+18);
      const by=iy+26;x.fillStyle=WATER;x.fillRect(ix,by,IW,IH);if(im){x.save();x.beginPath();x.rect(ix,by,IW,IH);x.clip();x.drawImage(im,ix,by,IW,IH);nums(vx,vy,vw,vh,ix,by,IW,IH,14);x.restore();}
      x.strokeStyle=INK;x.lineWidth=1;x.strokeRect(ix,by,IW,IH);iy+=IH+26+14;}}
  // margin key: every party that won seats, its seat count and its shading scale
  {const items=P.map((_,j)=>j).filter(j=>R.likeCount[j]>0).sort((a,b)=>R.likeCount[b]-R.likeCount[a]),ky=mapBot+34;
    x.fillStyle=MUT;x.font=`600 13px ${MONO}`;x.fillText('TWO-CANDIDATE-PREFERRED MARGIN',LX,ky);const labs=['0%','3%','6%','10%','15%','20%','25%+'];
    const ncol=Math.ceil(items.length/2),cw2=LW/ncol,sw2=Math.min(26,(cw2-16)/7-2);items.forEach((j,k)=>{const col2=Math.floor(k/2),row=k%2,kx=LX+col2*cw2,yy=ky+24+row*48;
      x.fillStyle=INK;x.font=`600 15px ${SANS}`;x.fillText(`${j===4?'Independents':P[j].n} ${R.likeCount[j]}`,kx,yy+4);
      BANDS.forEach((b,bi)=>{x.fillStyle=shade(col(j),b[1]);x.fillRect(kx+bi*(sw2+2),yy+10,sw2,12);});});
    x.fillStyle=MUT;x.font=`400 11px ${SANS}`;labs.forEach((l,bi)=>x.fillText(l,LX+bi*(sw2+2),ky+24+2*48+4));}
  // right: infobox-style panel
  const RX=1040,RW=W-48-RX,RY=132,RH=1340-RY;x.fillStyle=CARD;x.fillRect(RX,RY,RW,RH);x.strokeStyle=LINE;x.lineWidth=1.5;x.strokeRect(RX,RY,RW,RH);
  const cxR=RX+RW/2;x.fillStyle=INK;x.font=`700 24px ${SANS}`;ctr(`${elYear()} Australian Federal Election`,cxR,RY+40);
  x.fillStyle=LINE;x.fillRect(RX+14,RY+56,RW-28,1.5);
  {const fl=await img('data:image/svg+xml;charset=utf-8,'+encodeURIComponent((document.querySelector('#infobox svg.flag, svg.flag')||{outerHTML:''}).outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="120" height="60" ')));if(fl)x.drawImage(fl,cxR-48,RY+70,96,48);}
  x.fillStyle=MUT;x.font=`400 16px ${SANS}`;ctr(`All 150 House seats · 76 for a majority · ${elDate().toLocaleDateString('en-AU',{day:'numeric',month:'long'})}`,cxR,RY+148);
  x.fillStyle=LINE;x.fillRect(RX+14,RY+162,RW-28,1.5);
  const c=R.likeCount,nat=natCentral(),t3=P.map((_,j)=>j).filter(j=>j!==4).sort((a,b)=>c[b]-c[a]).slice(0,3),ldn=j=>({0:S.ldr['Labor'],1:S.ldr['Coalition'],2:S.ldr['Greens'],3:S.ldr['One Nation']}[j]||(typeof LEAD!=='undefined'&&LEAD[P[j].ab]?LEAD[P[j].ab].n:''));
  const LCW=118,colW=(RW-24-LCW)/3,c0=RX+12+LCW,pw=colW-14,ph=Math.round(pw*1.3),py=RY+178;
  for(let k=0;k<3;k++){const j=t3[k],px=c0+k*colW+7,nm=ldn(j),src=PHOTO[nm]||PHOTO[P[j].ab]||(nm&&!/^No |N\/A/.test(nm)?phOf(nm):null),im=await img(src);
    x.fillStyle=LINE;x.fillRect(px,py,pw,ph);if(im){const r=Math.max(pw/im.width,ph/im.height),iw=im.width*r,ih=im.height*r;x.save();x.beginPath();x.rect(px,py,pw,ph);x.clip();x.drawImage(im,px+(pw-iw)/2,py+(ph-ih)*0.2,iw,ih);x.restore();}
    x.fillStyle=colr(j);x.fillRect(px,py+ph,pw,7);}
  // rows like the encyclopedia infobox: label on the left, one value per party
  const rows=[['Leader',j=>ldn(j)||'—','600 15px',true],['Party',j=>P[j].n,'400 15px'],['Seats won',j=>String(c[j]),'800 26px'],['Seat change',j=>{const d=c[j]-(DATA.current[j]||0);return d?`${d>0?'▲':'▼'} ${Math.abs(d)}`:'0';},'600 16px'],
    ['Primary vote',j=>(nat[j]*100).toFixed(1)+'%','400 16px'],['Swing',j=>{const d=(nat[j]-(DATA.prim25[j]||0))*100;return `${d>=0?'+':'−'}${Math.abs(d).toFixed(1)} pp`;},'400 16px']];
  let ry=py+ph+30;
  rows.forEach(([lab,f,font,two],ri)=>{const rh=two?46:lab==='Seats won'?40:30;x.fillStyle=INK;x.font=`700 15px ${SANS}`;x.fillText(lab,RX+18,ry+(rh>30?6:0));
    for(let k=0;k<3;k++){const j=t3[k],v=f(j);if(two){const ps=v.split(' '),l1=ps.length>1?ps.slice(0,-1).join(' '):v,l2=ps.length>1?ps[ps.length-1]:'';x.fillStyle=INK;x.font=`${font} ${SANS}`;ctr(l1,c0+k*colW+colW/2,ry-6);ctr(l2,c0+k*colW+colW/2,ry+13);continue;}x.font=`${font} ${lab==='Seats won'?SER:SANS}`;
      x.fillStyle=lab==='Seat change'||lab==='Swing'?(/▲|\+/.test(v)?'#1a7f4b':/▼|−/.test(v)?'#b3202a':MUT):INK;
      let tv=v;while(x.measureText(tv).width>colW-10&&tv.length>3)tv=tv.slice(0,-2)+'…';ctr(tv,c0+k*colW+colW/2,ry+(rh>30?6:0));}
    x.fillStyle=LINE;x.fillRect(RX+14,ry+rh-20,RW-28,1);ry+=rh;});
  // the House chart and the odds
  const oy=RY+RH-92,senY=oy-38;
  // national two-party-preferred bars (Labor v Coalition and Labor v One Nation)
  {let tp=null;try{tp=twoPP();}catch(e){}if(tp){const bx=RX+20,bw=RW-40;let by=ry+18;x.fillStyle=MUT;x.font=`600 13px ${MONO}`;ctr('NATIONAL TWO-PARTY-PREFERRED VOTE',cxR,by);by+=12;
    [[tp.a,colr(1),'Coalition'],[tp.b,colr(3),'One Nation']].forEach(([v,c2,nm2])=>{const L1=v*100;x.fillStyle=colr(0);x.fillRect(bx,by,bw*v,22);x.fillStyle=c2;x.fillRect(bx+bw*v,by,bw*(1-v),22);
      x.fillStyle='#fff';x.font=`700 14px ${SANS}`;x.fillText(`Labor ${L1.toFixed(1)}%`,bx+8,by+16);x.textAlign='right';x.fillText(`${nm2} ${(100-L1).toFixed(1)}%`,bx+bw-8,by+16);x.textAlign='left';by+=30;});
    x.fillStyle=INK;x.fillRect(bx+bw/2-1,ry+28,2,64);ry=by+4;}}
  const ch=await svgImg($('chamber'),true);const chTop=ry+10,chH=senY-44-chTop;if(ch){// trim to the drawn seats so the diagram centres on what is visible
    const oc=document.createElement('canvas');oc.width=ch.width;oc.height=ch.height;const ox=oc.getContext('2d');ox.drawImage(ch,0,0);let d0;try{d0=ox.getImageData(0,0,oc.width,oc.height).data;}catch(e){d0=null;}
    let sx=0,sy=0,sw=ch.width,sh=ch.height;if(d0){let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let yy=0;yy<oc.height;yy++)for(let xx=0;xx<oc.width;xx++)if(d0[(yy*oc.width+xx)*4+3]>20){if(xx<x0)x0=xx;if(xx>x1)x1=xx;if(yy<y0)y0=yy;if(yy>y1)y1=yy;}if(x1>x0){sx=x0;sy=y0;sw=x1-x0+1;sh=y1-y0+1;}}
    const cTop=ry+4,cBot=senY-40,r=Math.min((RW-40)/sw,(cBot-cTop-16)/sh),iw=sw*r,ih=sh*r;x.drawImage(oc,sx,sy,sw,sh,RX+(RW-iw)/2,cTop+(cBot-cTop-ih)/2,iw,ih);}
  {const T=R.senCentral.tot,ix=k=>SK.indexOf(k),g=k=>ix(k)>=0?T[ix(k)]:0,coaS=g('COA')+g('NAT'),oth=76-g('ALP')-coaS-g('ON')-g('GRN')-(isLaborSplit()?g('DLP'):0);x.fillStyle=INK;x.font=`600 15px ${SANS}`;
    x.fillStyle=MUT;x.font=`600 13px ${MONO}`;ctr('SENATE · ALL 76 SEATS AFTER THE ELECTION',cxR,senY-22);x.fillStyle=INK;x.font=`600 16px ${SANS}`;ctr(`${isLaborSplit()?'ALP':'Labor'} ${g('ALP')}${isLaborSplit()?' · DLP '+g('DLP'):''} · Coalition ${coaS} · One Nation ${g('ON')} · Greens ${g('GRN')} · Others ${oth}`,cxR,senY);}
  const ow=(RW-28)/3;x.fillStyle=LINE;x.fillRect(RX+14,oy-16,RW-28,1.5);
  (CM?[['YOUR SEATS',String(CM.seats),rv(CM.col)],[CM.tierN,CM.tierV,INK],['SCORE',String(CM.score),ACC]]:[['LABOR MAJORITY',pct(R.pA),colr(0)],['HUNG',pct(R.pH),INK],['COALITION MAJORITY',pct(R.pC),colr(1)]]).forEach((o,k)=>{const ocx=RX+14+k*ow+ow/2;x.fillStyle=MUT;x.font=`600 13px ${MONO}`;ctr(o[0],ocx,oy+8);x.fillStyle=o[2];x.font=`900 44px ${SER}`;ctr(o[1],ocx,oy+58);});
  // numbered list of every seat with the winner’s two-candidate share, as on the encyclopedia maps
  {const LY=1386;x.fillStyle=INK;x.fillRect(48,LY-20,W-96,3);const cols=8,perCol=Math.ceil(150/cols),cwL=(W-96)/cols,rhL=19.6;
    num.forEach((i,k)=>{const c2=Math.floor(k/perCol),r2=k%perCol,lx=48+c2*cwL,ly=LY+8+r2*rhL,st=D.seats[i],M=seatMargin(i),w=R.likely[i],cc=rv(mapCol(st,w,R.base[i]));
      x.font=`400 12px ${SANS}`;x.fillStyle=MUT;x.textAlign='right';x.fillText(NUM[i]+'.',lx+24,ly);x.textAlign='left';
      x.fillStyle=cc;x.font=`700 12.5px ${SANS}`;let nm=st.n;while(x.measureText(nm).width>cwL-90)nm=nm.slice(0,-1);x.fillText(nm,lx+29,ly);
      const nw=x.measureText(nm).width;x.fillStyle=LINE;for(let dx=lx+33+nw;dx<lx+cwL-60;dx+=4)x.fillRect(dx,ly-2,1.5,1.5);
      x.fillStyle=cc;x.font=`600 12.5px ${SANS}`;x.textAlign='right';x.fillText(M?(50+M.m).toFixed(2)+'%':'',lx+cwL-12,ly);x.textAlign='left';});}
  // disclaimers
  {const dy=H-74;x.fillStyle=LINE;x.fillRect(48,dy-26,W-96,1.5);x.fillStyle=MUT;x.font=`italic 400 15px ${BODY}`;
    ctr(CM?`A campaign-mode result: ${CM.leader}'s campaign for ${CM.party}, counted with the same model as the sandbox. Percentages are each winner’s simulated two-candidate-preferred share.`:`A simulation, not a prediction: the central forecast across ${nf(S.trials)} simulated elections with this page’s settings. Percentages are each winner’s simulated two-candidate-preferred share.`,W/2,dy);
    ctr(`XYZ News and its reporters are fictional, and the story contains no real quotes. Not affiliated with or endorsed by the Parliament of Australia, the AEC or any party.`,W/2,dy+22);
    ctr(`Boundaries: AEC. Census: ABS 2021. Official portraits: AUSPIC / DPS, © Commonwealth of Australia, CC BY-NC-ND 4.0. Other portraits: Wikimedia Commons and attributed sources. electionsimulator2028.au`,W/2,dy+44);}
  const url=cv.toDataURL('image/png');
  const prevFocus=document.activeElement,ov=document.createElement('div');ov.className='shareimg';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Election result card');ov.innerHTML=`<img src="${url}" alt="Result card"><p>Long-press (phone) or right-click (computer) the image to save it.</p><div class="btns"><button type="button" id="shsave" class="ghost" style="border-color:#fff;color:#fff" hidden>Save image</button>${CM&&CM.text?'<button type="button" id="shcopy" class="ghost" style="border-color:#fff;color:#fff">Copy the result as text</button>':''}<button type="button" id="shclose">Close</button></div>`;
  if(CM)ov.style.zIndex='400';
  document.body.appendChild(ov);
  const closeOv=()=>{document.removeEventListener('keydown',onEsc);ov.remove();if(prevFocus&&prevFocus.isConnected)try{prevFocus.focus({preventScroll:true});}catch(e){}};
  const onEsc=e=>{if(e.key==='Escape'){e.preventDefault();closeOv();}};
  document.addEventListener('keydown',onEsc);
  const shc=ov.querySelector('#shclose');if(shc)shc.focus({preventScroll:true});
  if(CM&&CM.text)ov.querySelector('#shcopy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(CM.text);ov.querySelector('p').textContent='Result copied.';}catch(e){ov.querySelector('p').textContent=CM.text;}});
  // saving goes through the viewer’s download prompt when the page is allowed to offer files
  try{const dl=window.claude&&claude.use?await claude.use('downloads'):null;const btn=ov.querySelector('#shsave');
    if(!dl){btn.hidden=false;btn.addEventListener('click',()=>{const l=document.createElement('a');l.href=url;l.download=CM?'campaign-result.png':'election-result.png';document.body.appendChild(l);l.click();l.remove();});}
    if(dl){btn.hidden=false;btn.addEventListener('click',async()=>{const blob=await new Promise(r=>cv.toBlob(r,'image/png'));try{await dl.save({filename:CM?'campaign-result.png':'election-result.png',data:blob});ov.querySelector('p').textContent='Saved.';}catch(e){ov.querySelector('p').textContent=e&&e.code==='declined'?'Not saved.':'Saving is not available here: long-press or right-click the image instead.';}});}}catch(e){}ov.addEventListener('click',e=>{if(e.target===ov||e.target.id==='shclose')closeOv();});
}
function pollChart(){
  const ps=DATA.polls.filter(p=>p.ts).slice().sort((a,b)=>a.ts-b.ts); if(ps.length<3)return '';
  const ser=[[0,p=>p.v[0]],[1,p=>(p.v[1]||0)+(p.v[2]||0)||null],[3,p=>p.v[4]],[2,p=>p.v[3]]];
  const W=640,H=250,L=34,Rr=12,T=10,B=26,x0=ps[0].ts,x1=ps[ps.length-1].ts,ymax=40;
  const X=ts=>L+(ts-x0)/Math.max(1,x1-x0)*(W-L-Rr), Y=v=>T+(1-v/ymax)*(H-T-B);
  let g='';for(let v=0;v<=ymax;v+=10)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(v)}" y2="${Y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${Y(v)+4}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${v}</text>`;
  const months=[];{const d=new Date(x0*1000);d.setDate(1);d.setMonth(d.getMonth()+1);while(d.getTime()/1000<=x1){months.push(d.getTime()/1000);d.setMonth(d.getMonth()+1);}}
  months.forEach(m=>{g+=`<text x="${X(m)}" y="${H-8}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">${new Date(m*1000).toLocaleDateString('en-AU',{month:'short',year:'2-digit'})}</text>`;});
  ser.forEach(([j,f])=>{const pts=ps.map(p=>[p.ts,f(p)]).filter(q=>q[1]!=null&&!isNaN(q[1]));
    pts.forEach(q=>g+=`<circle cx="${X(q[0]).toFixed(1)}" cy="${Y(q[1]).toFixed(1)}" r="2.2" fill="${col(j)}" opacity=".35"/>`);
    // smoothed average: Gaussian-weighted over about three weeks
    const steps=60,line=[];for(let k=0;k<=steps;k++){const t=x0+(x1-x0)*k/steps;let sw=0,sv=0;pts.forEach(q=>{const w=Math.exp(-Math.pow((q[0]-t)/(86400*14),2));sw+=w;sv+=w*q[1];});if(sw>0.05)line.push([t,sv/sw]);}
    g+=`<path d="${line.map((q,k)=>(k?'L':'M')+X(q[0]).toFixed(1)+','+Y(q[1]).toFixed(1)).join('')}" fill="none" stroke="${col(j)}" stroke-width="2.5" stroke-linejoin="round"/>`;});
  return `<svg class="ptrack" viewBox="0 0 ${W} ${H}" role="img" aria-label="First-preference poll trends since the 2025 election">${g}</svg><div class="pleg">${ser.map(([j])=>`<span><i style="background:${col(j)}"></i>${P[j].n}</span>`).join('')}<span class="status">Dots are individual polls; lines are a smoothed average.</span></div>`;
}
function dataTab(){
  const ST=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];
  const byState=ST.map(st=>{const t=new Array(NG).fill(0);D.seats.forEach((s,i)=>{if(s.st===st)t[R.likely[i]]++;});return t;});
  const nat=natCentral(), SC2=ORD.filter(j=>j<5||R.likeCount[j]>0);
  $('data').innerHTML=`<h2 class="art" id="h-data">Data</h2>
   <h3 class="art">First-Preference Vote</h3><div style="overflow-x:auto"><table class="dtable"><thead><tr><th class="l">Party</th><th>2025 result</th><th>Now (your settings)</th><th>Change</th></tr></thead><tbody>
   ${P.map((g,j)=>j).filter(j=>DATA.prim25[j]>0).sort((a,b)=>DATA.prim25[b]-DATA.prim25[a]).map(j=>`<tr><td class="l"><span class="ps" style="background:${col(j)}"></span>${P[j].full||P[j].n}</td><td>${(DATA.prim25[j]*100).toFixed(2)}%</td><td>${(nat[j]*100).toFixed(2)}%</td><td>${((nat[j]-DATA.prim25[j])*100>0?'+':'')+((nat[j]-DATA.prim25[j])*100).toFixed(1)}</td></tr>`).join('')}</tbody></table></div>
   <h3 class="art">Seats by State (Forecast Winner)</h3><div style="overflow-x:auto"><table class="dtable"><thead><tr><th class="l">State</th>${SC2.map(j=>`<th><span class="ps" style="background:${col(j)}"></span>${P[j].n}</th>`).join('')}<th>Total</th></tr></thead><tbody>
   ${ST.map((st,k)=>`<tr><td class="l">${stN(st)}</td>${SC2.map(j=>`<td>${byState[k][j]}</td>`).join('')}<td><b>${byState[k].reduce((a,b)=>a+b,0)}</b></td></tr>`).join('')}</tbody></table></div>
   <h3 class="art">Poll Tracker</h3>${(()=>{const q=DATA.polls[0];if(!q)return "";const v=q.v,co=(v[1]||0)+(v[2]||0);return `<p class="figcap"><span class="fig">Fig. 12</span><b class="pchk">Latest fieldwork ended ${nationalPolls.cutoff}.</b> Latest poll: ${q.p}, ${q.d.replace(/^0/,"")}. Labor ${(+v[0]).toFixed(1)}, Coalition ${co.toFixed(1)}, One Nation ${(+v[4]).toFixed(1)}, Greens ${(+v[3]).toFixed(1)}.</p>`;})()}${pollChart()}
   <h3 class="art">Changes Since the 2025 Election</h3><div style="overflow-x:auto"><table class="dtable"><thead><tr><th class="l">Date</th><th class="l">Seat</th><th class="l">Change</th></tr></thead><tbody>
   ${CHANGES.filter(c=>!(originalIncumbent('Coalition',S.ldr.Coalition)==='Farrer'&&c[2].includes('Sussan Ley'))).map(c=>`<tr><td class="l" style="white-space:nowrap">${c[0]}</td><td class="l">${c[3]?`<span class="ps" style="background:${col(P.findIndex(g=>g.ab===c[3]))}"></span>`:''}${c[1]}</td><td class="l">${c[2]}</td></tr>`).join('')}</tbody></table></div>
   <h3 class="art" id="polls">Opinion Polls (First Preferences, %)</h3><div style="overflow-x:auto"><table class="dtable"><thead><tr><th class="l">Date</th><th class="l">Pollster</th><th>Sample</th><th>ALP</th><th>L/NP</th><th>GRN</th><th>ON</th><th>OTH</th></tr></thead><tbody>
   ${DATA.polls.map(p=>{const v=p.v;const coa=(v[1]||0)+(v[2]||0);const cell=(x,j)=>`<td${x===Math.max(v[0]||0,coa,v[4]||0)?` class="pcv" style="--c:${col(j)}"`:''}>${x==null?'–':(+x).toFixed(1)}</td>`;
     return `<tr><td class="l">${p.d.replace(/^0/,'')}</td><td class="l">${p.p}</td><td>${p.n?nf(p.n):'–'}</td>${cell(v[0],0)}${cell(coa,1)}${cell(v[3],2)}${cell(v[4],3)}${cell(v[5],4)}</tr>`;}).join('')}</tbody></table></div>`;
}
function tppSeats(x,y){
  if(LS.laborSplit){
    const model=ENGINE.adjustFlows(D,{...LS.pf,laborSplit:LS.laborSplit}),flow={coaON:LS.coaON,dCoa:0,dLG:LS.pf.lg||0};
    return D.seats.map((seat,i)=>{const m=R.margin[i];if(m.w===x&&m.r===y)return (50+m.m)/100;if(m.w===y&&m.r===x)return (50-m.m)/100;return ENGINE.laborPairShare(R.base[i],x,y,seat,model,flow);});
  }
  // each seat’s two-party share for x against y, using each party’s preference row
  const X=ENGINE.adjustFlows(D,LS.pf), dI=g=>g===NATI?1:g<4?g:4, dx=dI(x), dy=dI(y);
  const rowOf=(j,k)=>X.colRow&&X.colRow[j]?X.colRow[j][k]:X.MMR[k*5+DATA.colT[j]];
  const gOfCol=j=>{const g=DATA.colG[j];return g===NATI?1:g;}, xs=x===NATI?1:x, ys=y===NATI?1:y;
  return D.seats.map((st,i)=>{const p=R.base[i];let tx=0,tot=0;
    p.forEach((v,j)=>{if(!v)return;tot+=v;const g=gOfCol(j);if(g===xs){tx+=v;return;}if(g===ys)return;
      const r=j<5?X.MC[[0,1,1,2,3][j]]:rowOf(j,st.k), a=r[dx]||0,b=r[dy]||0;tx+=v*(a+b>0?a/(a+b):0.5);});
    return tot>0?tx/tot:0.5;});
}
function tppPair(x,y){const s=tppSeats(x,y);let v=0,W=0;D.seats.forEach((st,i)=>{v+=s[i]*st.fv;W+=st.fv;});return v/W;}
// the contest the two-party figures describe: projected government v Opposition (Liberals and Nationals together)
function tppTeams(){const lc=R.likeCount, cnt=g=>g===1?lc[1]+(SPLIT?lc[NATI]:0):lc[g];
  const rk=P.map((_,g)=>g).filter(g=>g!==4&&g!==NATI).sort((p,q)=>cnt(q)-cnt(p));return [rk[0],rk[1]];}
let TPPS=null, TPPT=null;
// Coalition seats by state party (Liberal, National, LNP, CLP), from each seat’s most likely winner
function coaBreak(){const o={};D.seats.forEach((s,i)=>{const w=R.likely[i];const k=coaSub(s,w,R.base[i]);if(!k)return;(o[w]=o[w]||{})[k]=(o[w][k]||0)+1;});return o;}
// the map splits the Coalition into its state parties: Liberal, National, LNP (Queensland), CLP (Northern Territory)
const rv0=v=>{v=String(v);return v.startsWith('var(')?getComputedStyle(document.documentElement).getPropertyValue(v.slice(4,-1)).trim()||v:v;};
const COASUB={LIB:['Liberal','var(--coa)'],NAT:['National','var(--nat)'],LNP:['LNP (Qld)','#2E8FD9'],CLP:['CLP (NT)','#B8732E']};
function coaSub(s,g,p){if(g!==1&&g!==NATI)return null;if(s.st==='QLD')return 'LNP';if(s.st==='NT')return 'CLP';
  if(g===NATI)return 'NAT';const q=p||s.b;return (q[2]>q[1]||(!p&&s.nr))?'NAT':'LIB';}
const mapCol=(s,g,p)=>{const k=coaSub(s,g,p);return k?COASUB[k][1]:col(g);}, mapName=(s,g,p)=>{const k=coaSub(s,g,p);return k?COASUB[k][0]:g===4?'Independent':P[g].n;};
function twoPP(){
  if(LS.laborSplit)return {a:tppPair(0,1),b:tppPair(0,3)};
  const X=ENGINE.adjustFlows(D,LS.pf), c=LS.coaON; let a=0,b=0,W=0;
  const rowOf=(j,k)=>X.colRow&&X.colRow[j]?X.colRow[j][k]:X.MMR[k*5+DATA.colT[j]];
  D.seats.forEach((s,i)=>{const p=R.base[i],k=s.k;let ac=p[0],ao=p[0],tot=0;p.forEach(v=>tot+=v);
    ac+=p[3]*X.MC[2][0]/(X.MC[2][0]+X.MC[2][1])+p[4]*X.MC[3][0]/(X.MC[3][0]+X.MC[3][1]);
    ao+=(p[1]+p[2])*(1-c)+p[3]*X.MC[2][0]/(X.MC[2][0]+X.MC[2][3]);
    for(let j=5;j<p.length;j++){if(!p[j])continue;const r=rowOf(j,k);ac+=p[j]*r[0]/(r[0]+r[1]);ao+=p[j]*r[0]/(r[0]+r[3]);}
    a+=ac/tot*s.fv;b+=ao/tot*s.fv;W+=s.fv;});
  return {a:a/W,b:b/W};
}
// ---- seat search on the map, and dropdown sections opened from the section links
function findSeat(){const q=($('mapq').value||'').trim().toLowerCase();if(!q)return;
  let i=D.seats.findIndex(s=>s.n.toLowerCase()===q);if(i<0)i=D.seats.findIndex(s=>s.n.toLowerCase().startsWith(q));if(i<0)i=D.seats.findIndex(s=>s.n.toLowerCase().includes(q));
  if(i<0){$('mapqmsg').textContent='No seat matches “'+$('mapq').value+'”.';return;}
  $('mapqmsg').textContent='';$('mapq').value=D.seats[i].n;sel=i;render();if(MAPZOOM)MAPZOOM(D.seats[i].n);$('h-map').scrollIntoView({behavior:'smooth',block:'start'});}
const displayToggle=$('map-display'), displayOptions=$('map-display-options');
function setMapDisplay(open){
  displayOptions.hidden=!open;
  displayToggle.setAttribute('aria-expanded',String(open));
}
displayToggle.addEventListener('click',()=>setMapDisplay(displayOptions.hidden));
document.addEventListener('click',e=>{
  if(!displayOptions.hidden && !displayOptions.contains(e.target) && !displayToggle.contains(e.target))setMapDisplay(false);
});
displayToggle.closest('.map-tools').addEventListener('keydown',e=>{
  if(e.key==='Escape' && !displayOptions.hidden){setMapDisplay(false);displayToggle.focus();}
});
$('mapgo').addEventListener('click',findSeat);
$('replaybtn').addEventListener('click',()=>replayStart(false));
$('run').addEventListener('click',()=>{if([...document.querySelectorAll('.evctl select')].some(x=>x.selectedIndex>0))RIPPLE=1;});document.querySelectorAll('.rspeed button').forEach(b=>b.addEventListener('click',()=>setSpeed(+b.dataset.sp)));$('rskip').addEventListener('click',replaySkip);$('rcont').addEventListener('click',replayContinue);
document.querySelectorAll('.cabsw .chip').forEach(b=>b.addEventListener('click',()=>{CABV=b.dataset.c;document.querySelectorAll('.cabsw .chip').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});cabinet();}));
document.querySelectorAll('.pgrp .chip').forEach(b=>b.addEventListener('click',()=>{PGROUP=b.dataset.g;document.querySelectorAll('.pgrp .chip').forEach(x=>{const on=x===b;x.classList.toggle('on',on);x.setAttribute('aria-pressed',String(on));});pendulum();}));
['fpm','farr','fpart'].forEach(id=>$(id).addEventListener('change',()=>{const f={pm:+$('fpm').value,arr:$('farr').value,part:+$('fpart').value};if(f.pm<0)f.part=-1;if(f.part===f.pm)f.part=-1;S.form=f;render();}));
$('mlayout').addEventListener('change',e=>{MAPLAY=e.target.value;GEO=MAPLAY==='hex'?HEXGEO:GEO0;mapBuilt=false;drawMap();
  $('insets').style.display=MAPLAY==='hex'?'none':'';$('mapkeylay').textContent=MAPLAY==='hex'?' Hex layout: every seat is one equal-sized hexagon, grouped by state, so city seats are as visible as the bush.':'';});
$('mapq').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();findSeat();}});
$('mapq').addEventListener('change',()=>{if(D.seats.some(s=>s.n===$('mapq').value))findSeat();});
const openDrop=id=>{const el=document.getElementById(id);const d=el&&el.closest('details');if(d)d.open=true;};
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a.pollink');if(a&&window.showTab&&window.showTab('h-data')){e.preventDefault();}});
document.querySelectorAll('a[href^="#h-"],a[href="#about"]').forEach(a=>a.addEventListener('click',e=>{const id=a.getAttribute('href').slice(1);if(id==='about'){$('aboutdrop').open=true;return;}if(window.showTab&&window.showTab(id)){e.preventDefault();return;}openDrop(id);}));
if(location.hash)openDrop(location.hash.slice(1));
// ---- swingometer: national two-party preferred, Labor against the main opponent
const TPP25=55.22;
let SWMODE=null;
{const pk=document.getElementById('swpick');if(pk)pk.addEventListener('click',e=>{const b=e.target.closest('[data-sw]');if(!b||b.dataset.sw===SWMODE)return;SWMODE=b.dataset.sw;const sv=document.getElementById('swingsvg');sv.classList.remove('swflip');void sv.getBoundingClientRect();sv.classList.add('swflip');swingometer();});}
function swingometer(){
  const {a}=twoPP(), lc=(REPLAY?REPLAY.R0:R).likeCount, cnt=g=>g===1?lc[1]+(SPLIT?lc[NATI]:0):lc[g];
  const rk=P.map((_,g)=>g).filter(g=>g!==4&&g!==NATI).sort((p,q)=>cnt(q)-cnt(p));
  const PAIRS={ac:[0,1],ao:[0,3],oc:[3,1]}, forced=SWMODE&&PAIRS[SWMODE];
  const gv=forced?forced[0]:rk[0], op=forced?forced[1]:rk[1];
  const isAC=!isLaborSplit()&&((gv===0&&op===1)||(gv===1&&op===0));
  const pk=gv===0&&op===1||gv===1&&op===0?'ac':gv===0&&op===3?'ao':gv===3&&op===1||gv===1&&op===3?'oc':'';
  document.querySelectorAll('#swpick [data-sw]').forEach(b=>{const on=b.dataset.sw===pk;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
  {const fmt=(x,y)=>{const v=(x===0&&y===1&&!isLaborSplit()?twoPP().a:tppPair(x,y))*100;return v.toFixed(1)+'–'+(100-v).toFixed(1);};
   const e1=$('swv-ac'),e2=$('swv-ao'),e3=$('swv-oc');if(e1){e1.textContent=fmt(0,1);e2.textContent=fmt(0,3);e3.textContent=fmt(3,1);}}
  const v0=(isAC?(gv===0?a:1-a):tppPair(gv,op))*100, opp=op;
  // during the live count the needle starts at 50 and settles on the estimate as seats are counted
  const v=REPLAY?50+(v0-50)*Math.min(1,(REPLAY.done.size+REPLAY.lead.size*0.5)/150*1.15):v0;
  // the party on the larger share always sits on the left of the gauge, the other on the right
  const fl=v0>50,Rg=fl?op:gv,Lg=fl?gv:op,u=fl?100-v:v;
  const nm=g=>g===1&&SPLIT?'Liberal–National':P[g].n;
  const wide=[[0,1],[0,3],[3,1]].some(([x,y])=>{const q=(x===0&&y===1&&!isLaborSplit()?twoPP().a:tppPair(x,y))*100;return q<36||q>64;});
  const cx=170,cy=178,r=140,lo=wide?30:35,hi=wide?70:65,ang=x=>Math.PI*(1-(Math.min(hi,Math.max(lo,x))-lo)/(hi-lo));
  const pt=(x,rr)=>[cx+rr*Math.cos(ang(x)),cy-rr*Math.sin(ang(x))];
  const arc=(x0,x1,rr)=>{const p0=pt(x0,rr),p1=pt(x1,rr);return `M${p0[0].toFixed(1)},${p0[1].toFixed(1)} A${rr},${rr} 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)}`;};
  let g='';
  for(let x=lo;x<=hi;x+=5){const p0=pt(x,r-26),p1=pt(x,r-2),pl=pt(x,r+10);g+=`<line x1="${p0[0].toFixed(1)}" y1="${p0[1].toFixed(1)}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}" stroke="currentColor" stroke-width="${x===50?2:1}" opacity="${x===50?.9:.45}"/><text x="${pl[0].toFixed(1)}" y="${(pl[1]+3).toFixed(1)}" font-size="10" text-anchor="middle" fill="currentColor" opacity=".7" font-family="IBM Plex Mono, monospace">${x}</text>`;}
  const T25=gv===0?TPP25:100-TPP25;
  const U25=fl?100-T25:T25;
  if(isAC){const p0=pt(U25,r-30),p1=pt(U25,r+2),pl=pt(U25,r-40);g+=`<line x1="${p0[0].toFixed(1)}" y1="${p0[1].toFixed(1)}" x2="${p1[0].toFixed(1)}" y2="${p1[1].toFixed(1)}" stroke="currentColor" stroke-width="2" stroke-dasharray="3 2"/><text x="${pl[0].toFixed(1)}" y="${(pl[1]+3).toFixed(1)}" font-size="10" text-anchor="middle" fill="currentColor" font-family="IBM Plex Mono, monospace">2025</text>`;g=g.replace(/(<line[^>]*stroke-dasharray="3 2"\/>)(<text[^>]*>2025<\/text>)$/,'<g class="sw25">$1$2</g>');}
  const deg=90-ang(u)*180/Math.PI;   // 0 = pointing straight up at 50
  g+=`<text x="6" y="196" font-size="15" fill="${col(Lg)}" font-weight="700" font-family="Fraunces, Georgia, serif">${nm(Lg)} ${(100-u).toFixed(1)}</text><text x="334" y="196" font-size="15" text-anchor="end" fill="${col(Rg)}" font-weight="700" font-family="Fraunces, Georgia, serif">${nm(Rg)} ${u.toFixed(1)}</text>`;
  const sv=$('swingsvg');if(!sv.querySelector('#swbg'))sv.innerHTML=`<g id="swbg"></g><g id="swneedle" style="transform-origin:${cx}px ${cy}px;transform:rotate(0deg)"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r+8}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="7" fill="currentColor"/></g>`;
  sv.querySelector('#swbg').innerHTML=g;
  {let ar=sv.querySelector('#swarcs');if(!ar){ar=document.createElementNS('http://www.w3.org/2000/svg','g');ar.id='swarcs';ar.innerHTML='<path id="swaL" fill="none" stroke-width="20"/><path id="swaR" fill="none" stroke-width="20"/>';sv.insertBefore(ar,sv.firstChild);}
   const aL=ar.querySelector('#swaL'),aR=ar.querySelector('#swaR');aL.setAttribute('d',arc(lo,50,r-14));aR.setAttribute('d',arc(50,hi,r-14));aL.style.stroke=col(Lg);aR.style.stroke=col(Rg);} sv.querySelector('#swneedle').style.transform=`rotate(${deg.toFixed(2)}deg)`; $('swingsvg').setAttribute('aria-label',`Two-party preferred: ${nm(gv)} ${v.toFixed(1)}, ${nm(opp)} ${(100-v).toFixed(1)}`);
  const d=v-T25, gw=cnt(gv)>=76?'government and Opposition':'two largest parties';
  $('swingcap').innerHTML=(forced?`Two-party preferred estimate if every seat were a ${nm(gv)} v ${nm(opp)} contest, using each party’s preference flows. `:`Two-party preferred estimate between the projected ${gw}, ${nm(gv)} v ${nm(opp)}. `)+(!isAC?`There is no national 2025 figure for this contest to compare against.`
    :Math.abs(d)<0.05?`No swing since 2025 (Labor 55.2).`:`A swing of <b>${Math.abs(d).toFixed(1)} points</b> to ${(gv===0)===(d>0)?'Labor':'the Coalition'} since 2025, when Labor won 55.2.`);
  // explainer: Labor ahead on seats while behind the Coalition on the two-party vote
  const labTop=lc[0]>=Math.max(...lc.filter((_,j)=>j!==0)), ac=a*100;
  const showNote=isAC&&gv===0&&labTop&&ac<50;
  $('swinginfo').hidden=!showNote;$('swinginfo').setAttribute('aria-label','Why the seat count and two-party vote disagree');
  if(showNote){const lm=lc[0]>=76;
    $('swingnote').innerHTML=`<b>Why can Labor ${lm?'win a majority':'win the most seats'} while trailing the Coalition ${ac.toFixed(1)}–${(100-ac).toFixed(1)}?</b> The national two-party figure imagines every seat as a Labor v Coalition contest. With One Nation on ${(natCentral()[3]*100).toFixed(0)}% of the vote, many seats are really Labor v One Nation or One Nation v Coalition, and the anti-Labor vote is split between two parties competing for the same seats. Labor only needs to finish ahead of whichever one makes the final two, and its vote is spread more efficiently across marginal city seats. It has happened before: Labor won in 1990 and the Coalition in 1998 with under 50% of the two-party vote.`;}
}
// ---- state small multiples: each state’s seats, coloured by most likely winner
let statesBuilt=false;
const STORD=['NSW','VIC','QLD','WA','SA','TAS','ACT','NT'];
function states(){
  const stVis=$('states').offsetParent!==null;
  if(!statesBuilt&&!stVis)return;
  if(!statesBuilt){
    $('states').innerHTML=STORD.map(st=>`<div class="stc"><div class="sth" data-st="${st}"><b>${stN(st)}</b><span class="status" id="stsum_${st}"></span></div><svg id="stmap_${st}" role="img" aria-label="${stN(st)} seats">${D.seats.map((s,i)=>s.st!==st?'':`<path class="scell" data-i="${i}"${(GEO.qseats||[]).includes(s.n)?' clip-path="url(#qclip)"':''} d="${GEO.cells[s.n].d}"></path>`).join('')}</svg><div class="stl" id="stl_${st}"></div></div>`).join('');
    STORD.forEach(st=>{const svg=$('stmap_'+st);try{const b=svg.getBBox();const pad=Math.max(b.width,b.height)*0.04;svg.setAttribute('viewBox',`${(b.x-pad).toFixed(2)} ${(b.y-pad).toFixed(2)} ${(b.width+2*pad).toFixed(2)} ${(b.height+2*pad).toFixed(2)}`);
      svg.style.setProperty('--ssw',(Math.max(b.width,b.height)/260).toFixed(3)+'px');}catch(e){}});
    $('states').addEventListener('click',e=>{const el=e.target.closest('.scell');if(!el)return;sel=+el.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});});
    statesBuilt=true;
  }
  const chg={};
  STORD.forEach(st=>{const t=new Array(NG).fill(0);let n=0,c=0;
    $('stmap_'+st).querySelectorAll('.scell').forEach(e=>{const i=+e.dataset.i,w=R.likely[i],ch=w!==gOf(D.seats[i]);e.style.fill=mapCol(D.seats[i],w,R.base[i]);e.style.fillOpacity=(0.35+0.65*R.prob[i][w]).toFixed(2);e.classList.toggle('chg',ch);e.classList.toggle('sel',sel===i);t[w]++;n++;c+=ch;});
    chg[st]=c;
    $('stsum_'+st).textContent=`${n} seat${n>1?'s':''} · ${c?c+(c===1?' changes hands':' change hands'):'no change'}`;
    const cs={};D.seats.forEach((ss,i)=>{if(ss.st!==st)return;const w=R.likely[i];if(w===1||w===NATI){const k=coaSub(ss,w,R.base[i]);cs[k]=(cs[k]||0)+1;}});
    $('stl_'+st).innerHTML=ORD.filter(j=>t[j]).map(j=>(j===1||j===NATI)?(j===1?Object.entries(cs).map(([k,v])=>`<span><i class="sw" style="background:${COASUB[k][1]}"></i>${COASUB[k][0]} <b>${v}</b></span>`).join(''):''):`<span><i class="sw" style="background:${col(j)}"></i>${P[j].n} <b>${t[j]}</b></span>`).join('');});
  const tot=Object.values(chg).reduce((a,b)=>a+b,0), top=STORD.slice().sort((a,b)=>chg[b]-chg[a])[0];
  $('statecap').innerHTML=`<span class="fig">Fig. 8</span>`+(tot?`${tot} seat${tot>1?'s':''} ${tot>1?'change':'changes'} hands from their current members; the most movement is in ${stN(top)} (${chg[top]}).`:'Every seat stays with its current member in the central forecast.');
  setTimeout(renumberFigs,0);
}
// ---- figure captions: one-line takeaways written from the result
function figs(){
  const ch=D.seats.map((s,i)=>[i,R.likely[i],gOf(s)]).filter(x=>x[1]!==x[2]);
  const gains=new Array(NG).fill(0);ch.forEach(x=>gains[x[1]]++);const gj=gains.indexOf(Math.max(...gains));
  $('mapcap').innerHTML=`<span class="fig">Fig. 3</span>`+(ch.length?`${ch.length} seat${ch.length>1?'s':''} ${ch.length>1?'change':'changes'} hands; ${P[gj].n} picks up the most (${gains[gj]}). Click a city box to zoom the map.`:'No seat changes hands in the central forecast.');
  const ds=[0,1,2,3,4,...(isLaborSplit()?[DLPI]:[])].map(j=>[j,R.dist[j].p95-R.dist[j].p5]).sort((a,b)=>b[1]-a[1])[0], dj=ds[0];
  const maj=[0,1,...(isLaborSplit()?[DLPI]:[])].map(j=>[j,R.dist[j].hist.filter(v=>v>=76).length/R.dist[j].hist.length]).sort((a,b)=>b[1]-a[1])[0];
  $('distcap').innerHTML=`<span class="fig">Fig. 7</span>${P[dj].n} has the widest range of any party (${R.dist[dj].p5}–${R.dist[dj].p95} seats). ${P[maj[0]].n} reaches 76 in ${pct(maj[1])} of simulations.`;
  const rows=D.seats.map((s,i)=>({i,s,...seatMargin(i)})).sort((a,b)=>a.m-b.m), m0=rows[0], nm=rows.filter(x=>x.m<6).length;
  $('pendcap').innerHTML=`<span class="fig">Fig. 9</span>${nm} seats are marginal (under 6%). The closest is ${m0.s.n} (${stN(m0.s.st)}): ${P[m0.w].n} by ${m0.m.toFixed(2)}% over ${P[m0.r].n}.`;
  const T=R.senCentral.tot,ix=k=>SK.indexOf(k),lg=T[ix('ALP')]+T[ix('GRN')],co=T[ix('COA')]+(T[ix('NAT')]||0)+T[ix('ON')];
  // seats to watch
  {const rs=D.seats.map((s,i)=>{const o=R.prob[i].map((v,j)=>[v,j]).sort((a,b)=>b[0]-a[0]);return {i,s,o,m:o[0][0]-o[1][0]};}).filter(r=>r.o[1][0]>0.02).sort((a,b)=>a.m-b.m).slice(0,20);
   const fav=new Array(NG).fill(0);rs.forEach(r=>fav[r.o[0][1]]++);const fl=fav.map((v,j)=>[v,j]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(([v,j])=>`${P[j].n} ${v}`).join(', ');const c0=rs[0];
   $('watchcap').innerHTML=c0?`<span class="fig">Fig. 4</span>The closest is ${c0.s.n} (${stN(c0.s.st)}), ${Math.round(c0.o[0][0]*100)}–${Math.round(c0.o[1][0]*100)} between ${P[c0.o[0][1]].n} and ${P[c0.o[1][1]].n}. Favourites among the 20: ${fl}.`:'';}
  // who forms government
  {const G=R.gov,gl=[[isLaborSplit()?'a Labor majority':'a Labor majority',G.la],[isLaborSplit()?'Labor with the Greens':'Labor with the Greens',G.lg],...(isLaborSplit()?[['a Democratic Labor majority',G.dr],['an agreement between the two Labor parties',G.ld],['the Coalition with Democratic Labor',G.cd]]:[]),['the crossbench deciding',G.xd],['the Coalition with One Nation',G.co],['a Coalition majority',G.ca]].sort((a,b)=>b[1]-a[1]);
   $('govcap').innerHTML=`<span class="fig">Fig. 6</span>The likeliest outcome is ${gl[0][0]} (${pct(gl[0][1])}), then ${gl[1][0]} (${pct(gl[1][1])}).`;}
  // Senate: the most contested last seat
  {const best=S2.states.map((st,k)=>{const l=R.senState[k].last.map((v,g)=>[v,g]).sort((a,b)=>b[0]-a[0]);return {st,k,a:l[0],b:l[1]};}).sort((x,y)=>(x.a[0]-x.b[0])-(y.a[0]-y.b[0]))[0];
   $('sencardcap').innerHTML=`<span class="fig">Fig. 11</span>The tightest race for a final Senate seat is in ${stN(best.st)}: ${S2.groups[best.a[1]].n} takes it in ${pct(best.a[0])} of simulations, ${S2.groups[best.b[1]].n} in ${pct(best.b[0])}.`;}
  $('sencap').innerHTML=`<span class="fig">Fig. 10</span>${isLaborSplit()?'Labor':'Labor'} and the Greens hold ${lg} of 76; the Coalition and One Nation ${co}.${isLaborSplit()?' Democratic Labor holds '+T[ix('DLP')]+'.':''} 39 votes pass a bill.`;
}
// seat effect of each demographic slider: central forecast with the slider v without it
function dfEffects(){
  if(!LS||!LS.dfac||!LS.dfac.length){DATA.dfac.forEach((_,k)=>{const el=$('df_'+k+'x');if(el)el.textContent='';});return;}
  const full=ENGINE.simulate(D,{...LS,centralOnly:true}).cenCount;
  DATA.dfac.forEach((f,k)=>{const el=$('df_'+k+'x');if(!el)return;if(!S.dfac[k]){el.textContent='';return;}
    const off=ENGINE.simulate(D,{...LS,centralOnly:true,dfac:LS.dfac.filter(x=>x.i!==k)}).cenCount;
    const ch=full.map((v,j)=>[v-off[j],j]).filter(x=>x[0]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));
    el.innerHTML=ch.length?'Seat effect at this setting: '+ch.map(([d,j])=>`<span class="pcv" style="--c:${col(j)}">${P[j].n} ${d>0?'+':'−'}${Math.abs(d)}</span>`).join(', '):'Seat effect at this setting: no seats change hands.';});
}
// live preview while the sliders move (before "Run with changes"): central forecast with v without each demographic setting
let DFPT=0;function dfPreview(){clearTimeout(DFPT);DFPT=setTimeout(()=>{if(!R||REPLAY)return;try{
  const ls=settings();
  if(!ls.dfac.length&&(!ls.demo||!ls.demo.length)){DATA.dfac.forEach((_,k)=>{const el=$('df_'+k+'x');if(el)el.textContent='';});$('dfall').textContent='';$('demox').textContent='';return;}
  const cen=x=>ENGINE.simulate(D,{...ls,centralOnly:true,...x}).cenCount,full=cen({});
  const fmt=(off,lab)=>{const ch=full.map((v,j)=>[v-off[j],j]).filter(x=>x[0]).sort((a,b)=>Math.abs(b[0])-Math.abs(a[0]));
    return `${lab}: `+(ch.length?ch.map(([d,j])=>`<span class="pcv" style="--c:${col(j)}">${P[j].n} ${d>0?'+':'−'}${Math.abs(d)}</span>`).join(', '):'no seats change hands.');};
  DATA.dfac.forEach((f,k)=>{const el=$('df_'+k+'x');if(!el)return;if(!S.dfac[k]){el.textContent='';return;}el.innerHTML=fmt(cen({dfac:ls.dfac.filter(x=>x.i!==k)}),'Seat effect at this setting');});
  const any=ls.dfac.length>0;$('dfall').innerHTML=any&&ls.dfac.length>1?fmt(cen({dfac:[]}),'All demographic sliders together'):'';
  $('demox').innerHTML=ls.demo&&ls.demo.length?fmt(cen({demo:[]}),'Seat effect of these rules'):'';}catch(e){}},250);}
let PP=0;
function pathTo(){
  const sel0=$('pathp'); if(!sel0.options.length){sel0.innerHTML=[0,1,3,2].map(j=>`<option value="${j}">${P[j].n}</option>`).join('');sel0.addEventListener('change',e=>{PP=+e.target.value;pathTo();});}
  const r=D.seats.map((s,i)=>({i,s,p:R.prob[i][PP]})).sort((a,b)=>b.p-a.p);
  const k76=r[75], safe=r.filter(x=>x.p>=0.9).length, likely=r.filter(x=>x.p>=0.5).length;
  $('pathsum').innerHTML=`<span class="fig">Fig. 5</span>${P[PP].n} is favoured in <b>${likely}</b> seats and safe (90%+) in <b>${safe}</b>. Ranked by ${P[PP].n}'s chance, its 76th-best seat is <b>${k76.s.n}</b> at <b>${pct(k76.p)}</b>: a majority needs every seat at least that winnable.`;
  const win=r.slice(66,86);
  $('path').innerHTML=win.map((x,k)=>{const rank=67+k, h=gOf(x.s);return `<button type="button" data-i="${x.i}"${rank===76?' class="t76"':''}><span><strong>${rank}. ${x.s.n}</strong> <small>${stN(x.s.st)} · held by ${the(h)}</small></span><span class="num">${pct(x.p)}</span><span><span class="duo"><i style="width:${x.p*100}%;background:${col(PP)}"></i></span>${rank===76?'<small><b>Seat 76: the majority line</b></small>':''}</span></button>`;}).join('');
  $('path').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{sel=+b.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));
}
function watch(){
  const rows=D.seats.map((s,i)=>{const pr=R.prob[i],o=pr.map((v,j)=>[v,j]).filter(x=>x[0]>0.005).sort((x,y)=>y[0]-x[0]);return {i,s,o,m:o[0][0]-(o[1]?o[1][0]:0)};}).sort((x,y)=>x.m-y.m);
  const tracked=rows.filter(r=>watchedSeats.has(r.s.n));
  const closest=rows.filter(r=>!watchedSeats.has(r.s.n)&&r.o.length>1&&r.o[1][0]>0.02).slice(0,20);
  $('watch').innerHTML=tracked.concat(closest).map(r=>`<button type="button" data-i="${r.i}"><span><strong>${watchedSeats.has(r.s.n)?'★ ':''}${r.s.n}</strong> <small data-watch-status="${r.i}">${watchedSeats.has(r.s.n)?watchStatus(r.i):''}</small> <small>${stN(r.s.st)} · held by ${the(gOf(r.s))}</small></span><span class="num">${pct(r.o[0][0])}<small>win chance</small></span><span><span class="duo">${r.o.map(([v,j])=>`<i style="width:${v*100}%;background:${col(j)}" title="${P[j].n} ${pct(v)}"></i>`).join('')}</span><small>${r.o.filter(x=>x[0]>=0.02).slice(0,4).map(([v,j])=>`${P[j].n} ${Math.round(v*100)}%`).join(' · ')}</small></span></button>`).join('');
  $('watch').querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{sel=+b.dataset.i;render();$('seatcard').scrollIntoView({behavior:'smooth',block:'nearest'});}));
}
function how(){
  $('how').innerHTML=`<h2 class="art" id="h-how">How This Works</h2>
  <p>The simulator plays out the next federal election thousands of times, seat by seat, and adds up the winners. How often each result comes up tells you how likely it is.</p>
  <h3 class="art">Each Simulated Election</h3>
  <ol><li><b>Starting point.</b> By default, each House electorate starts with a blend of 68% DemosAU’s August–September 2026 seat estimate and 32% of the model’s projection from the 2025 result. You can change this with the “Weight on the MRP seat poll” slider. The model then adjusts first preferences using the <a href="data.html">national polling average</a>. Each firm contributes its latest eligible national poll within 90 days, with its weight halving every 28 days. The daily refresh updates that national input. The seat estimates retain their original fieldwork dates and default weight.</li>
  <li><b>Your changes.</b> Anything you set in the sandbox (vote shifts, leaders, events, demographic swings, local factors) is added on top. Demographic swings use each seat’s 2021 Census profile (${DATA.census.f.length} measures, from age and income to religion, ancestry and jobs) and move each party in line with how its 2025 vote varied across those communities.</li>
  <li><b>Random error.</b> Polls miss, and they miss in patterns, so each run adds a national error plus state, regional and seat-level errors.</li>
  <li><b>The count.</b> Each seat is counted the way the AEC does it: the lowest candidates drop out and their preferences flow on, based on 2025 flows, until someone has a majority.</li></ol>
  <h3 class="art">Reading the Results</h3>
  <ul><li><b>Chances</b>: the share of runs ending in a Labor majority, a Coalition majority or a hung parliament (76 seats wins a majority).</li>
  <li><b>Map and central forecast</b>: each seat shows the winner of its central preference count. Win chances come from the repeated simulations.</li>
  <li><b>Ranges</b>: the middle 90% of runs.</li></ul>
  <h3 class="art">The Senate</h3>
  <p>Each state’s Senate seats are filled with a party-level quota count. The preference flows are fitted to the 12.3 million real above-the-line ballots from the AEC’s 2025 Senate count, and replaying 2025 from its real first preferences the model gets 38 of the 40 seats right. Sitting senators are assumed to keep their 2022 ticket order.</p>
  <h3 class="art">Results Night and the News Story</h3>
  <p>The live count replays the central result seat by seat in the order seats would be called. XYZ News, its reporters and its studio guests are fictional, and the story is written automatically from each run. It contains no real quotes.</p>
  <h3 class="art">Factions and New Leaders</h3>
  <p>Labor and Liberal MPs and senators are tagged with the faction they are reported to belong to; the Nationals have no formal factions, so they are grouped by state branch. If a leader loses their seat or their party loses badly, the party room picks a new leader from its surviving frontbench (the cabinet for Labor, the shadow cabinet for the Coalition), most often from the largest faction but not always. If the whole frontbench is gone, the field opens up to the backbench. Parties without factions turn to their most senior figure left.</p>
  <h3 class="art">Limits</h3>
  <p>It cannot know about candidates who have not yet been chosen, local campaigns or future boundary changes, and the effects of leaders and events are judgement calls. Treat it as a guide to what could happen, not a prediction.</p>`;
}
// one-line descriptions under each control
const DESC={s0:"Moves Labor’s national first-preference vote; each seat moves in proportion to Labor’s existing vote there.",
  s1:"Moves the combined Liberal and National vote.", ["s"+NATI]:"Moves the Nationals vote only (including Queensland LNP members who sit with the Nationals).", s2:"Moves the Greens vote; gains are biggest where the Greens are already strong.",
  s3:"Moves One Nation’s vote; part of any change comes from or goes to the Coalition and Labor.", s4:"Moves the vote of independents not in a party (Community Strong Australia has its own slider).",
  coa:'Share of Coalition voters who number One Nation above Labor when their own candidate is excluded. Decides many Labor v One Nation seats.',
  pfOn:'Share of One Nation voters who number the Coalition above Labor. 2025 result: about 73%.',
  pfInd:'Share of teal and independent voters who number Labor above the Coalition. Sets the 2025 default from the AEC flows.',
  pfGrn:'Share of Greens voters who number Labor above the Coalition and One Nation. 2025 result: about 80% v the Coalition.',
  pfLg:'Decides Coalition v One Nation seats. Higher helps the Coalition.',
  pfMin:'Scales how much minor-party preference flows go to One Nation (1 = as in 2025).',
  split:'Three-cornered contests split the Coalition vote and leak preferences.',
  err:'Scales every random polling error. 1 = errors the size of recent elections.',
  big:'Chance a simulation has doubled errors, like the 2019 polling failure.',
  mrp:"How much each seat’s starting point leans on the DemosAU seat poll rather than the 2025 result plus national swing.",
  trials:'More simulations give steadier numbers but take longer.',
  dpre:'Ready-made demographic scenarios. Pick Custom to set the two rules below yourself.',
  preset:'Loads a complete scenario. You can keep adjusting it afterwards.'};
const EVD={'Government':"Events that change Labor’s standing as the government.", 'Coalition':"The state of the Liberal–National Coalition.", 'One Nation':"One Nation’s campaign and organisation.",
  'Greens and independents':'Moves the Greens and the teal and community independents.', 'Campaign':'How the six-week campaign plays out.',
  'Economy':'Economic conditions by election day.', 'Outside shock':'Events outside politics that move voters.', 'Preference climate':'How tightly voters follow how-to-vote cards.',
  'Polling environment':'How accurate the polls turn out to be.', 'Election timing':'Earlier elections leave less time for polls to drift, so the ranges narrow.'};
EV.forEach((e,i)=>DESC['e'+i]=EVD[e.name]||'');
LP.forEach((p,i)=>DESC['l'+i]='Each alternative leader carries an estimated effect on the vote; for Labor and the Coalition it fades as the election gets further away.');
[0,1].forEach(i=>DESC['da'+i]='Points added per standard deviation above the average seat (negative = the party does worse there).');
Object.entries(DESC).forEach(([id,txt])=>{const el=$(id);if(!el||!txt)return;const c=el.closest('.ctl');if(!c||c.querySelector('.desc'))return;c.insertAdjacentHTML('beforeend',`<p class="desc">${txt}</p>`);});
{const mn=document.querySelector('#sliders details.sub .stack');if(mn)mn.insertAdjacentHTML('afterbegin','<p class="hint" style="margin:0">A minor party can only gain in seats where it stood in 2025, in proportion to its vote there.</p>');}
// light / dark / follow the device: the switch lives in the site bar (chrome.js); redraw so canvas and SVG colours follow
window.addEventListener('themechange',()=>{if(R)render();});
how();
// ---- methods: known weaknesses and a live check against the 2025 result
function check2025(){
  const sR=R, sS=S; let r;
  try{S=JSON.parse(JSON.stringify(BASE));S.mrpW=0;S.trials=600;
    for(let it=0;it<3;it++){r=ENGINE.simulate(D,settings());R=r;const nc=natCentral();P.forEach((_,j)=>{S.d[j]+=(DATA.prim25[j]-nc[j])*100;});}
    r=ENGINE.simulate(D,settings());}
  finally{R=sR;S=sS;}
  const csa=GI('CSA'), act=s=>{let g=s.inc==='IND'?DATA.colG[s.lc]:INC[s.inc];return g===csa?4:g;};
  const miss=D.seats.map((s,i)=>{let w=r.likely[i];if(w===csa)w=4;return {s,w,a:act(s),p:r.prob[i][w]};}).filter(x=>x.w!==x.a);
  return {ok:150-miss.length,miss};}
$('how').insertAdjacentHTML('beforeend',`<h3 class="art">Checked Against 2025</h3>
  <p>A forecast is only as good as its counting. This test feeds the model the actual 2025 national first preferences (and nothing from the 2026 seat poll), runs it, and compares each seat’s most likely winner with who actually won in 2025. It checks the preference flows and the seat-by-seat count, not the polls.</p>
  <div class="btns"><button type="button" id="chk25">Run the 2025 check</button></div><div id="chk25out" class="status" aria-live="polite"></div>
  <h3 class="art">Known Weaknesses</h3>
  <ul>
  <li><b>Polls move together.</b> Each run shares a national polling error across seats, but real polling misses can be bigger and more lopsided than any one run allows (2019 is the reminder).</li>
  <li><b>Preference flows are estimates.</b> They are fitted to the AEC’s published 2025 distribution of preferences for all 150 divisions and vary by seat type. Replaying 2025 from its first preferences, the model picks the same winner in 144 divisions. But a party’s voters can behave very differently when it becomes a contender, as One Nation now is, and 2025 shows only how its voters behaved when it was a minor candidate.</li>
  <li><b>Results night shows the late votes.</b> On election night only ordinary votes are in the count. Postal, absent, provisional and out-of-division pre-poll votes arrive later and lean differently: in 2025 postal votes ran about 5 points more Coalition than ordinary votes, and absent votes about 7 points more Greens. The live count builds this in from the AEC’s 2025 first preferences by vote type, so a close seat can lead one way on the night and finish the other. The national lean explains roughly 40% of how seats actually moved (the typical error falls from 1.3 to 1.0 points), so treat it as a guide for close seats, not a prediction.</li>
  <li><b>New parties have no history.</b> Community Strong Australia and any party standing in new seats start from judgement-based figures, not results.</li>
  <li><b>Candidates matter and are not modelled.</b> Retirements, scandals and star recruits can move a seat by many points.</li>
  <li><b>The Coalition is one vote.</b> Liberal, National, LNP and CLP seats are shown separately, but the model treats the Coalition vote as a single bloc unless you split it.</li>
  <li><b>The Senate is simpler than the real count.</b> It counts parties, not individual candidates, and uses estimated flows. It reproduces all 40 seats won in 2025, but only after a one-point calibration in New South Wales; Lidia Thorpe’s and Tammy Tyrrell’s starting votes are judgement, as neither was on the 2025 ballot.</li>
  </ul>`);
$('regf').addEventListener('change',e=>{S.regf=+e.target.value;sync();schedule();});
$('chk25').addEventListener('click',()=>{$('chk25out').textContent='Running…';setTimeout(()=>{const c=check2025();
  $('chk25out').innerHTML=`<b>${c.ok} of 150 seats</b> called correctly from the actual 2025 first preferences.`+(c.miss.length?` Missed: `+c.miss.map(x=>`${x.s.n} (model ${P[x.w].n}, actual ${P[x.a].n})`).join(', ')+'.':'');},30);});
// ---- layout: secondary panels live in one tabbed "More from this run" section, about/how in a dropdown
{const TABS=[['Results','h-res'],['Seats to Watch','h-watch'],['Path to 76','h-path'],['Who Governs','h-gov'],['Seat Ranges','h-dist'],['States','h-states'],['Pendulum','h-pend'],['Senate','h-sen'],['Every Seat','h-list'],['Polls and Data','h-data']];
 const bar=$('deeptabs'), panes=$('deeppanes');
 TABS.forEach(([lab,hid],k)=>{const h=document.getElementById(hid);const box=hid==='h-data'?$('data'):h&&(h.closest('details.drop')||h.closest('section'));if(!box)return;
   const pane=document.createElement('div');pane.className='tabpane';pane.id='pane-'+hid;pane.setAttribute('role','tabpanel');pane.hidden=k>0;
   if(box.tagName==='DETAILS'){box.open=true;box.classList.add('intab');}
   box.classList.add('intabbox');pane.appendChild(box);panes.appendChild(pane);
   const b=document.createElement('button');b.type='button';b.className='tab';b.setAttribute('role','tab');b.textContent=lab;b.dataset.pane=pane.id;b.setAttribute('aria-selected',k===0);bar.appendChild(b);});
 const show=id=>{bar.querySelectorAll('.tab').forEach(b=>{const on=b.dataset.pane===id;b.setAttribute('aria-selected',on);});panes.querySelectorAll('.tabpane').forEach(p=>p.hidden=p.id!==id);
   if(id==='pane-h-states'&&R){statesBuilt=false;states();}};
 bar.addEventListener('click',e=>{const b=e.target.closest('.tab');if(b)show(b.dataset.pane);});
 window.showTab=hid=>{const p=document.getElementById('pane-'+hid);if(p){show(p.id);$('deep').scrollIntoView({behavior:'smooth',block:'start'});return true;}return false;};
 ['how','about'].forEach(id=>{const el=$(id);if(el)$('aboutin').appendChild(el);});
}
sandboxEdits.init(); sync(); go();
// ---- sandbox drawer: open and close, docked beside the page on wide screens
{const sb=$('sandbox'),tab=$('sbxtab'),scrim=$('sbxscrim'),inn=$('sbxin'),mq=matchMedia('(min-width:1500px)');
 if(sb&&tab){
  const set=(o,save)=>{sb.dataset.open=o?'1':'0';tab.setAttribute('aria-expanded',o?'true':'false');tab.querySelector('.sbx-tablabel').textContent=o?'Close':'Sandbox';
    tab.setAttribute('aria-label',o?'Close the sandbox':'Open the sandbox');inn.inert=!o;scrim.hidden=!o||mq.matches;document.body.classList.toggle('sbx-docked',o&&mq.matches);
    if(o&&window.__syncSbx)window.__syncSbx();
    if(save)try{localStorage.setItem('sbxOpen',o?'1':'0');}catch(e){}};
  {const tbtns=[...sb.querySelectorAll('[data-sbxtab]')],panes=[...sb.querySelectorAll('[data-sbxpane]')],srch=$('sbx-search'),clrBtn=$('sbx-search-clear'),chgBtn=$('sbx-changed-only'),emptyEl=$('sbx-empty'),nav=sb.querySelector('.sbx-nav');
   let savedOpen=new WeakMap(),activeTab='votes',chgOnly=false,wasFilt=false;
   try{const st=localStorage.getItem('sbxTab');if(st&&panes.some(p=>p.dataset.sbxpane===st))activeTab=st;}catch(e){}
   const syncStuck=()=>{if(!nav||!inn)return;const topV=parseFloat(getComputedStyle(nav).top)||0;sb.classList.toggle('sbx-stuck',inn.scrollTop>8&&nav.getBoundingClientRect().top<=topV+2);};
   const applyTab=(k,focus)=>{const wasStuck=sb.classList.contains('sbx-stuck');activeTab=k;tbtns.forEach(b=>{const on=b.dataset.sbxtab===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');b.tabIndex=on?0:-1;});if(!wasFilt)panes.forEach(p=>{p.hidden=p.dataset.sbxpane!==k;});if(wasStuck&&nav&&inn){const topV=parseFloat(getComputedStyle(nav).top)||0;// A stuck nav's offsetTop follows the scroll position. Use its previous row instead.
      const edge=nav.previousElementSibling.getBoundingClientRect().bottom;
      inn.scrollTop+=edge+parseFloat(getComputedStyle(inn).rowGap)-inn.getBoundingClientRect().top-topV;
    }syncStuck();if(focus){const b=tbtns.find(x=>x.dataset.sbxtab===k);if(b)b.focus();}try{localStorage.setItem('sbxTab',k);}catch(e){}};
   const refreshFilter=()=>{
    if(chgBtn&&chgBtn.hidden)chgOnly=false;
    const raw=srch?srch.value:'',q=raw.trim().toLowerCase(),filt=!!(q||chgOnly);
    if(clrBtn)clrBtn.hidden=!raw;
    sb.classList.toggle('sbx-filtering',filt);
    if(chgBtn)chgBtn.setAttribute('aria-pressed',chgOnly?'true':'false');
    if(!filt){
      if(wasFilt){sb.querySelectorAll('.sbx-pane details').forEach(d=>{if(savedOpen.has(d))d.open=savedOpen.get(d);});savedOpen=new WeakMap();}
      wasFilt=false;
      sb.querySelectorAll('[data-filt-hide]').forEach(el=>el.removeAttribute('data-filt-hide'));
      panes.forEach(p=>{p.hidden=p.dataset.sbxpane!==activeTab;});
      if(emptyEl)emptyEl.hidden=true;
      syncStuck();
      return;
    }
    if(!wasFilt)sb.querySelectorAll('.sbx-pane details').forEach(d=>savedOpen.set(d,d.open));
    wasFilt=true;
    sb.querySelectorAll('.sbx-pane .ctl, .sbx-pane .spec').forEach(ctl=>{
      const sub=ctl.closest('details.sub'),subSum=sub&&sub.querySelector('summary')?sub.querySelector('summary').textContent.toLowerCase():'';
      const chgOk=!chgOnly||ctl.classList.contains('changed');
      const txtOk=!q||ctl.textContent.toLowerCase().includes(q)||(!!subSum&&subSum.includes(q));
      if(chgOk&&txtOk)ctl.removeAttribute('data-filt-hide');else ctl.setAttribute('data-filt-hide','1');
    });
    sb.querySelectorAll('.sbx-pane details.sub').forEach(d=>{
      const vis=[...d.querySelectorAll('.ctl, .spec')].some(c=>!c.hidden&&c.getAttribute('data-filt-hide')!=='1');
      if(vis){d.removeAttribute('data-filt-hide');d.open=true;}else d.setAttribute('data-filt-hide','1');
    });
    sb.querySelectorAll('.sbx-pane details.grp').forEach(d=>{
      const vis=[...d.querySelectorAll('.ctl, .spec')].some(c=>!c.hidden&&c.getAttribute('data-filt-hide')!=='1');
      if(vis){d.removeAttribute('data-filt-hide');d.open=true;}else d.setAttribute('data-filt-hide','1');
    });
    let anyPane=false;
    panes.forEach(p=>{
      const vis=[...p.querySelectorAll('details.grp')].some(g=>g.getAttribute('data-filt-hide')!=='1');
      p.hidden=!vis;if(vis)anyPane=true;
    });
    if(emptyEl){emptyEl.hidden=anyPane;emptyEl.textContent=chgOnly&&!q?'No changed settings yet.':'No settings match your filter.';}
    syncStuck();
   };
   window.__refreshSbxFilter=refreshFilter;
   tbtns.forEach(b=>b.addEventListener('click',()=>{
    if(wasFilt){if(srch)srch.value='';chgOnly=false;refreshFilter();}
    applyTab(b.dataset.sbxtab,false);
   }));
   const tabBar=sb.querySelector('.sbx-tabs');
   if(tabBar)tabBar.addEventListener('keydown',e=>{
    const btn=e.target.closest&&e.target.closest('[data-sbxtab]');const idx=btn?tbtns.indexOf(btn):-1;if(idx<0)return;
    let n=-1;
    if(e.key==='ArrowRight')n=(idx+1)%tbtns.length;
    else if(e.key==='ArrowLeft')n=(idx-1+tbtns.length)%tbtns.length;
    else if(e.key==='Home')n=0;
    else if(e.key==='End')n=tbtns.length-1;
    if(n>=0){e.preventDefault();if(wasFilt){if(srch)srch.value='';chgOnly=false;refreshFilter();}applyTab(tbtns[n].dataset.sbxtab,true);}
   });
   if(srch)srch.addEventListener('input',refreshFilter);
   if(clrBtn)clrBtn.addEventListener('click',()=>{if(srch)srch.value='';refreshFilter();if(srch)srch.focus();});
   if(chgBtn)chgBtn.addEventListener('click',()=>{chgOnly=!chgOnly;refreshFilter();});
   if(inn)inn.addEventListener('scroll',syncStuck,{passive:true});
   addEventListener('resize',syncStuck);
   sb.querySelectorAll('[data-htvjump]').forEach(a=>a.addEventListener('click',()=>{
    const h=$('h-htv');if(h)h.open=true;
    if(!mq.matches)set(0,1);
   }));
   applyTab(activeTab,false);}
  let init=null;try{init=localStorage.getItem('sbxOpen');}catch(e){}
  set(init==null?mq.matches:init==='1',false);
  $('sbx-run').addEventListener('click',()=>$('run').click());
  $('sbx-skip').addEventListener('click',()=>{
    if (!calculating) return replaySkip();
    skipRequested=true;
    $('sbx-skip').disabled=true;
    $('sbx-skip').title='Count will be skipped';
    $('status').textContent='Calculating the final result…';
  });
  $('sbxbadge').addEventListener('click',()=>{
    set(true,true);$('pending-review').open=true;
    $('pending-review').querySelector('summary').focus();
  });
  tab.addEventListener('click',()=>set(sb.dataset.open!=='1',true));
  scrim.addEventListener('click',()=>set(false,true));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&sb.dataset.open==='1'&&!mq.matches){set(false,true);tab.focus();}});
  mq.addEventListener('change',()=>set(sb.dataset.open==='1',false));
  document.querySelectorAll('a[href="#h-sand"]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();set(true,true);setTimeout(()=>{const h=$('h-sand');if(h)h.focus({preventScroll:true});},300);}));}}

// ---- hooks for campaign mode (assets/js/campaign-*.js): read and swap the sandbox state, project seats quickly, run the full count


// made-up names for candidates the simulator does not name, stable for a seat, a party and a result
const RNF=["Olivia", "Charlotte", "Amelia", "Isla", "Mia", "Ava", "Grace", "Chloe", "Matilda", "Ruby", "Sophie", "Emily", "Zoe", "Harper", "Ella", "Sienna", "Evie", "Lily", "Hannah", "Georgia", "Jessica", "Sarah", "Rebecca", "Michelle", "Lisa", "Karen", "Nicole", "Melissa", "Kylie", "Rachel", "Natalie", "Amanda", "Belinda", "Fiona", "Joanne", "Kate", "Megan", "Priya", "Anjali", "Mei", "Ling", "Yasmin", "Fatima", "Leila", "Aisha", "Sofia", "Elena", "Maria", "Lucia", "Giulia", "Anna", "Thi", "Linh", "Hana", "Yuki", "Nadia", "Tara", "Kirra", "Jarrah", "Talia", "Bree", "Alana", "Courtney", "Danielle", "Erin", "Holly", "Jade", "Kristen", "Lauren", "Monique", "Paige", "Renee", "Tegan", "Vanessa", "Wendy", "Simone", "Deborah", "Helen", "Margaret", "Susan", "Julie", "Catherine", "Tanya", "Penelope", "Rosalind", "Bronwyn", "Oliver", "Noah", "Jack", "William", "Leo", "Lucas", "Thomas", "Henry", "Charlie", "James", "Liam", "Ethan", "Mason", "Harrison", "Lachlan", "Cooper", "Riley", "Hunter", "Mitchell", "Brendan", "Craig", "Darren", "Glenn", "Greg", "Jason", "Matthew", "Michael", "Nathan", "Paul", "Peter", "Scott", "Shane", "Stephen", "Troy", "Wayne", "Andrew", "Benjamin", "Daniel", "David", "Christopher", "Mark", "Anthony", "Patrick", "Sean", "Tim", "Luke", "Josh", "Sam", "Adam", "Ben", "Dylan", "Kieran", "Callum", "Angus", "Hamish", "Rohan", "Arjun", "Vikram", "Raj", "Wei", "Jun", "Hao", "Minh", "Duc", "Ahmed", "Omar", "Yusuf", "Hassan", "Ali", "Marco", "Luca", "Nikos", "George", "Con", "Dimitri", "Jarrod", "Brodie", "Kane", "Beau", "Blake", "Tyson", "Corey", "Damien", "Rhys", "Fergus", "Declan", "Lindsay", "Kim"],RNL=["Smith", "Jones", "Williams", "Brown", "Wilson", "Taylor", "Johnson", "White", "Martin", "Anderson", "Thompson", "Nguyen", "Thomas", "Walker", "Harris", "Lee", "Ryan", "Robinson", "Kelly", "King", "Davis", "Wright", "Evans", "Roberts", "Green", "Hall", "Wood", "Jackson", "Clarke", "Patel", "Khan", "Lewis", "James", "Phillips", "Mitchell", "Turner", "Hughes", "Edwards", "Murphy", "Campbell", "Scott", "Stewart", "Morris", "Cook", "Bell", "Ward", "Watson", "Morgan", "Baker", "Young", "Allen", "Murray", "Collins", "Kennedy", "Bailey", "Cooper", "Russell", "Shaw", "Graham", "Harrison", "Fraser", "McDonald", "Macdonald", "Reid", "Gibson", "Henderson", "Hamilton", "Hunter", "Marshall", "Simpson", "Ellis", "Chapman", "Webb", "Mills", "Pearce", "Hill", "Moore", "Price", "Barnes", "Fisher", "Lloyd", "Burke", "Gill", "Sharma", "Singh", "Chen", "Wang", "Li", "Zhang", "Liu", "Tran", "Pham", "Le", "Huang", "Lin", "Wu", "Kaur", "Ahmed", "Ali", "Hussain", "Rossi", "Russo", "Romano", "Ricci", "Papadopoulos", "Georgiou", "Nikolaidis", "Kowalski", "Novak", "Dimitriou", "Costa", "Silva", "Santos", "Fernandes", "Pereira", "Haddad", "Nasser", "Khoury", "Saleh", "Karim", "O'Brien", "Sullivan", "O'Connor", "Doyle", "Walsh", "Byrne", "McCarthy", "Quinn", "Brennan", "Gallagher", "Doherty", "Dunn", "Flynn", "Fitzgerald", "Lynch", "Moran", "Kearney", "Donnelly", "MacKenzie", "Sutherland", "Munro", "Duncan", "Ross", "Ferguson", "Cameron", "Douglas", "Robertson", "Paterson", "Lawson", "Archer", "Bishop", "Carter", "Dawson", "Ford", "Grant", "Hayes", "Holmes", "Hudson", "Jennings", "Keane", "Lambert", "Marsh", "Nash", "Owen", "Parsons", "Rowe", "Sanders", "Tucker", "Vaughan", "Wallace", "Whitfield", "Yates", "Kemp", "Lowe", "Payne", "Rhodes", "Spencer", "Stone", "Weston", "Bartlett", "Fletcher", "Gordon", "Kirby", "Prescott", "Wheeler", "Blackwood", "Ashby", "Thorne", "Boyd", "Coleman"];
const PH_CAND='assets/img/portrait-placeholder.png';
function randCand(seat,g,salt){let h=2166136261;const k=seat+'|'+g+'|'+(salt||'');for(let i=0;i<k.length;i++){h^=k.charCodeAt(i);h=Math.imul(h,16777619);}h>>>=0;return RNF[h%RNF.length]+' '+RNL[Math.floor(h/RNF.length)%RNL.length];}
// the closest seats of the current count, for campaign mode’s results cards

const TCP25={"Bean":[["IND",51000],["ALP",51700]],"Canberra":[["GRN",28469],["ALP",64936]],"Fenner":[["LP",26372],["ALP",68088]],"Banks":[["ALP",51830],["LP",47105]],"Barton":[["ALP",65971],["LP",33980]],"Bennelong":[["LP",44736],["ALP",65076]],"Berowra":[["ALP",55895],["LP",59673]],"Blaxland":[["LP",24412],["ALP",62474]],"Bradfield":[["LP",56088],["IND",56114]],"Calare":[["IND",60338],["NP",45929]],"Chifley":[["ALP",62440],["LP",26974]],"Cook":[["LP",60834],["ALP",45530]],"Cowper":[["NP",56609],["IND",51126]],"Cunningham":[["ALP",77970],["LP",37504]],"Dobell":[["LP",41962],["ALP",61465]],"Eden-Monaro":[["LP",45818],["ALP",61270]],"Farrer":[["LP",57916],["IND",45147]],"Fowler":[["IND",48956],["ALP",43982]],"Gilmore":[["ALP",61223],["LP",49830]],"Grayndler":[["GRN",36740],["ALP",74138]],"Greenway":[["LP",37237],["ALP",65518]],"Hughes":[["ALP",52152],["LP",46143]],"Hume":[["LP",57747],["ALP",41720]],"Hunter":[["ON",45746],["ALP",65926]],"Kingsford Smith":[["ALP",66604],["LP",32528]],"Lindsay":[["LP",51804],["ALP",46342]],"Lyne":[["ALP",43981],["NP",65369]],"Macarthur":[["ALP",61365],["LP",32171]],"Mackellar":[["LP",49592],["IND",62255]],"Macquarie":[["LP",46399],["ALP",63306]],"McMahon":[["LP",40093],["ALP",57742]],"Mitchell":[["LP",58949],["ALP",50604]],"New England":[["NP",76680],["ALP",37666]],"Newcastle":[["GRN",37022],["ALP",71244]],"Page":[["ALP",43806],["NP",63788]],"Parkes":[["ALP",38840],["NP",66047]],"Parramatta":[["ALP",60790],["LP",36400]],"Paterson":[["ALP",61841],["LP",46863]],"Reid":[["LP",38455],["ALP",62762]],"Richmond":[["ALP",62975],["NP",41977]],"Riverina":[["ALP",39561],["NP",66276]],"Robertson":[["LP",41228],["ALP",60235]],"Shortland":[["ALP",66494],["LP",41614]],"Sydney":[["ALP",76089],["GRN",31160]],"Warringah":[["IND",70318],["LP",44577]],"Watson":[["ALP",55099],["IND",27735]],"Wentworth":[["LP",46002],["IND",64429]],"Werriwa":[["ALP",49742],["LP",37872]],"Whitlam":[["LP",47830],["ALP",61486]],"Lingiari":[["ALP",26524],["CLP",19108]],"Solomon":[["CLP",29277],["ALP",30853]],"Blair":[["LNP",51797],["ALP",65156]],"Bonner":[["LNP",44600],["ALP",54506]],"Bowman":[["ALP",51372],["LNP",56615]],"Brisbane":[["ALP",65295],["LNP",45450]],"Capricornia":[["ALP",43573],["LNP",55085]],"Dawson":[["LNP",60881],["ALP",37587]],"Dickson":[["ALP",59115],["LNP",46464]],"Fadden":[["ALP",48034],["LNP",63364]],"Fairfax":[["ALP",51938],["LNP",59110]],"Fisher":[["LNP",66385],["ALP",52087]],"Flynn":[["ALP",38781],["LNP",58762]],"Forde":[["LNP",51866],["ALP",55662]],"Griffith":[["GRN",43058],["ALP",66154]],"Groom":[["IND",45752],["LNP",57467]],"Herbert":[["LNP",62374],["ALP",35988]],"Hinkler":[["LNP",61534],["ALP",47836]],"Kennedy":[["LNP",33274],["KAP",63888]],"Leichhardt":[["ALP",52967],["LNP",41513]],"Lilley":[["ALP",68030],["LNP",37410]],"Longman":[["LNP",61099],["ALP",60830]],"Maranoa":[["LNP",68476],["ON",29211]],"McPherson":[["LNP",52920],["ALP",44295]],"Moncrieff":[["LNP",58991],["ALP",41335]],"Moreton":[["ALP",62014],["LNP",31817]],"Oxley":[["ALP",72003],["LNP",32059]],"Petrie":[["ALP",59761],["LNP",57031]],"Rankin":[["LNP",31577],["ALP",60092]],"Ryan":[["GRN",55112],["LNP",48350]],"Wide Bay":[["ALP",44512],["LNP",60546]],"Wright":[["LNP",67764],["ALP",49116]],"Adelaide":[["ALP",78796],["LP",35293]],"Barker":[["LP",68465],["ALP",40249]],"Boothby":[["ALP",71698],["LP",45641]],"O'Donoghue":[["ALP",48479],["LP",58402]],"Hindmarsh":[["LP",37848],["ALP",74623]],"Kingston":[["ALP",79721],["LP",32974]],"Makin":[["LP",37515],["ALP",68633]],"Mayo":[["XEN",81231],["ALP",43951]],"Spence":[["LP",38679],["ALP",72903]],"Sturt":[["ALP",66326],["LP",50811]],"Bass":[["ALP",41532],["LP",30062]],"Braddon":[["ALP",42809],["LP",32031]],"Clark":[["IND",47531],["ALP",20000]],"Franklin":[["IND",32283],["ALP",44179]],"Lyons":[["LP",29516],["ALP",47316]],"Aston":[["LP",51159],["ALP",58690]],"Ballarat":[["LP",41121],["ALP",63419]],"Bendigo":[["ALP",54800],["NP",51817]],"Bruce":[["ALP",70751],["LP",38743]],"Calwell":[["IND",40350],["ALP",49481]],"Casey":[["ALP",52084],["LP",58479]],"Chisholm":[["LP",49923],["ALP",62773]],"Cooper":[["ALP",64246],["GRN",43340]],"Corangamite":[["ALP",60381],["LP",43639]],"Corio":[["LP",40529],["ALP",69698]],"Deakin":[["ALP",61014],["LP",54493]],"Dunkley":[["LP",46860],["ALP",62314]],"Flinders":[["IND",54833],["LP",60090]],"Fraser":[["GRN",43818],["ALP",63649]],"Gellibrand":[["ALP",68489],["LP",36713]],"Gippsland":[["ALP",32102],["NP",72656]],"Goldstein":[["IND",57749],["LP",57924]],"Gorton":[["ALP",68380],["LP",45050]],"Hawke":[["ALP",59830],["LP",43987]],"Holt":[["ALP",63538],["LP",35695]],"Hotham":[["ALP",71012],["LP",35199]],"Indi":[["IND",62014],["LP",43747]],"Isaacs":[["ALP",69604],["LP",38577]],"Jagajaga":[["LP",41241],["ALP",69858]],"Kooyong":[["LP",56668],["IND",58200]],"La Trobe":[["ALP",49674],["LP",53944]],"Lalor":[["ALP",62761],["LP",36523]],"Macnamara":[["ALP",62004],["LP",38334]],"Mallee":[["NP",71597],["ALP",32110]],"Maribyrnong":[["ALP",69660],["LP",41537]],"McEwen":[["LP",47328],["ALP",57288]],"Melbourne":[["ALP",51663],["GRN",45785]],"Menzies":[["LP",53536],["ALP",55894]],"Monash":[["ALP",47069],["LP",55451]],"Nicholls":[["ALP",37563],["NP",67887]],"Scullin":[["LP",34473],["ALP",62072]],"Wannon":[["IND",50654],["LP",57749]],"Wills":[["ALP",56459],["GRN",53322]],"Brand":[["ALP",62766],["LP",31027]],"Bullwinkel":[["LP",51799],["ALP",52865]],"Burt":[["LP",33846],["ALP",64845]],"Canning":[["LP",56917],["ALP",43730]],"Cowan":[["LP",34962],["ALP",61179]],"Curtin":[["LP",49230],["IND",56118]],"Durack":[["LP",52912],["ALP",35050]],"Forrest":[["ALP",47505],["LP",51952]],"Fremantle":[["IND",50365],["ALP",51765]],"Hasluck":[["ALP",63039],["LP",32512]],"Moore":[["ALP",56502],["LP",50335]],"O'Connor":[["LP",63356],["ALP",36759]],"Pearce":[["LP",42733],["ALP",55360]],"Perth":[["LP",33406],["ALP",66350]],"Swan":[["ALP",62888],["LP",35392]],"Tangney":[["LP",47738],["ALP",63253]]};
// AEC 2025 final two-candidate results (HouseTcpByCandidateByVoteType, event 31496); Grey is listed under its new name
const TCP_COA=['LP','LNP','NP','CLP'];
function tcpMatch(s,g,ab){if(g===0)return ab==='ALP';if(g===2)return ab==='GRN';if(g===3)return ab==='ON';
  const k=coaSub(s,g,null);if(k||g===1||g===NATI)return TCP_COA.includes(ab);return ['IND','KAP','XEN'].includes(ab);}
function prevTcp(s){const t=TCP25[s.n];if(!t)return null;const tot=t[0][1]+t[1][1];return t.map(([ab,v])=>({ab,pct:v/tot*100}));}
// the swing since 2025, like a TV results card: in the final two where the party was in 2025's final two, otherwise first preferences
function seatSwing(i,w,r,m){try{const s=D.seats[i],t=prevTcp(s),now=x=>x===w?50+m:50-m;
  const pv=g=>{if(!t)return null;const h=t.filter(c=>tcpMatch(s,g,c.ab));return h.length===1?h[0].pct:null;};
  let sw=null;if(pv(w)!=null)sw=now(w)-pv(w);else if(pv(r)!=null)sw=pv(r)-now(r);
  if(sw==null&&s.b){const gN=grpV(R.base[i],s),gP=grpV(s.b,s),t1=gN.reduce((x,y)=>x+y,0)||1,t0=gP.reduce((x,y)=>x+y,0)||1;sw=(gN[w]/t1-gP[w]/t0)*100;}
  return sw;}catch(e){return null;}}
function prevMargin(s){const t=prevTcp(s);if(!t)return null;return Math.max(t[0].pct,t[1].pct)-50;}

// one seat’s two-party share for x against y from any set of first preferences (same method as tppSeats)
function pairShare(i,p,x,y){const st=D.seats[i],X=ENGINE.adjustFlows(D,LS.pf),dI=g=>g===NATI?1:g<4?g:4,dx=dI(x),dy=dI(y);
  const rowOf=(j,k)=>X.colRow&&X.colRow[j]?X.colRow[j][k]:X.MMR[k*5+DATA.colT[j]];
  const cg=cgFor(st),gOfCol=j=>{const g=cg[j];return g===NATI?1:g;},xs=x===NATI?1:x,ys=y===NATI?1:y;let tx=0,tot=0;
  p.forEach((v,j)=>{if(!v)return;tot+=v;const g=gOfCol(j);if(g===xs){tx+=v;return;}if(g===ys)return;
    const r=j<5?X.MC[[0,1,1,2,3][j]]:rowOf(j,st.k),a=r[dx]||0,b=r[dy]||0;tx+=v*(a+b>0?a/(a+b):0.5);});
  return tot>0?tx/tot:0.5;}
let CS_R=null,CS_SALT='';
function closestSeats(n,salt){if(!R||!R.margin)return [];if(R!==CS_R){CS_R=R;CS_SALT=Math.random().toString(36).slice(2,10);}if(!salt)salt=(window.APP&&APP.nameSaltV)||CS_SALT;
  const sh=(s,g)=>{const k=coaSub(s,g,null);return k||(g===0&&isLaborSplit()?'ALP':g===3?'ON':(P[g]&&P[g].ab)||'OTH');};
  const full=(s,g)=>{const k=coaSub(s,g,null);return k==='LIB'?'Liberal Party':k==='NAT'?'Nationals':k==='LNP'?'Liberal National Party':k==='CLP'?'Country Liberal Party':g===0?P[0].full:g===2?'Greens':g===3?'One Nation':g===4?'Independent':mapName(s,g,null);};
  const out=D.seats.map((s,i)=>{const M=R.margin[i];if(!M)return null;const m=seatMargin(i);return {i,m:m.m,w:m.w,r:m.r};}).filter(Boolean).sort((a,b)=>a.m-b.m).slice(0,n||5);
  return out.map(({i})=>seatInfo(i,salt));}
// one seat’s final result in the shape the results cards draw
function seatInfo(i,salt){if(!salt)salt=(window.APP&&APP.nameSaltV)||CS_SALT;
  const sh=(s,g)=>{const k=coaSub(s,g,null);return k||(g===0&&isLaborSplit()?'ALP':g===3?'ON':(P[g]&&P[g].ab)||'OTH');};
  const full=(s,g)=>{const k=coaSub(s,g,null);return k==='LIB'?'Liberal Party':k==='NAT'?'Nationals':k==='LNP'?'Liberal National Party':k==='CLP'?'Country Liberal Party':g===0?P[0].full:g===2?'Greens':g===3?'One Nation':g===4?'Independent':mapName(s,g,null);};
  {const mm=seatMargin(i);if(!mm)return null;var m=mm.m,w=mm.w,r=mm.r;}
  {const s=D.seats[i],held=gOf(s),mem=HELDBY[s.n]||s.mem||'',c=(S.cand||{})[s.n];
    const who=g=>g===held&&mem?{n:mem,mp:true}:c&&c.n&&c.g===g?{n:c.n,mp:false}:{n:randCand(s.n,g,salt),mp:false,anon:true};
    const W=who(w),Rr=who(r),side=g=>({g,ab:sh(s,g),party:full(s,g),col:mapCol(s,g,null),who:who(g).n,mp:who(g).mp,anon:!!who(g).anon,pic:who(g).anon?PH_CAND:(PHOTO[who(g).n]||PH_CAND)});
    const t25=prevTcp(s),hit=g=>t25?t25.filter(c=>tcpMatch(s,g,c.ab)):[],same=t25&&hit(w).length===1&&hit(r).length===1&&hit(w)[0]!==hit(r)[0];const p25=isLaborSplit()&&(w===DLPI||r===DLPI)?null:same?hit(w)[0].pct:(s.b?pairShare(i,s.b,w,r)*100:null),sw=p25==null?null:(50+m)-p25,swG=sw==null||sw>=0?w:r;
    return {i,n:s.n,st:s.st,m,prevM:prevMargin(s),swing:sw==null?null:Math.abs(sw),swAb:sh(s,swG),swCol:mapCol(s,swG,null),votes:Math.max(1,Math.round(2*m/100*(s.fv||100000)*0.92)),held:sh(s,held),heldName:full(s,held),heldCol:mapCol(s,held,null),gain:w!==held,mem,
      win:{...side(w),pct:50+m},lose:{...side(r),pct:50-m}};}}


// the result at a glance for the news report: a 150-seat chamber and ABC-style party totals
function heroCard(){if(!R||!R.likeCount)return '';const c=R.likeCount.slice(),nat=natCentral(),esc=csEsc,csa=GI('CSA');
  const alliance=!!S.greensCSA;
  if(alliance){c[csa]+=c[2];nat[csa]+=nat[2];c[2]=0;nat[2]=0;}
  const barColour=j=>alliance&&j===csa?`color-mix(in srgb,${col(2)} 50%,${col(csa)})`:col(j);
  const name=j=>alliance&&j===csa?'Green Communities Alliance':j===1?(SPLIT?'Liberal':'Coalition'):j===NATI?'Nationals':j===4?'Independents':P[j].n;
  const abv=j=>alliance&&j===csa?'PCA':j===1?(SPLIT?'LIB':'L/NP'):j===NATI?'NAT':j===4?'IND':j===0?(isLaborSplit()?'ALP':'ALP'):j===2?'GRN':j===3?'ONP':P[j].ab==='XEN'?'CA':(P[j].ab||'OTH');
  const vote=j=>(nat[j]||0)*100;
  // every party with a seat, by vote share; then any party on 2% or more without one
  const all=P.map((_,j)=>j);
  const won=all.filter(j=>(c[j]||0)>0).sort((a,b)=>vote(b)-vote(a)||(c[b]||0)-(c[a]||0));
  const rest=all.filter(j=>!(c[j]>0)&&vote(j)>=2).sort((a,b)=>vote(b)-vote(a));
  const ids=laborAdjacent([...won,...rest].sort((a,b)=>(c[b]||0)-(c[a]||0)||vote(b)-vote(a)));
  const lead=won.slice().sort((a,b)=>(c[b]||0)-(c[a]||0))[0],maj=(c[lead]||0)>=76;
  const scale=Math.max(76*1.45,(c[lead]||0)*1.08),tick=(76/scale*100).toFixed(2);
  const rows=ids.map(j=>{const n=c[j]||0,w=n/scale*100,ch=n-(DATA.current[j]||0)-(alliance&&j===csa?DATA.current[2]||0:0),inside=w>=18;
    return `<div class="hb-row" style="--c:${barColour(j)}"><span class="hb-bar"><span class="hb-lab" title="${esc(name(j))}">${esc(abv(j))}</span><span class="hb-trk"><span class="hb-fill" style="width:${w.toFixed(2)}%"></span><b class="hb-n${inside?' in':''}" style="${inside?`right:${(100-w).toFixed(2)}%`:`left:${w.toFixed(2)}%`}">${n}</b></span></span><span class="hb-meta">${vote(j).toFixed(1)}%<i class="${ch>0?'up':ch<0?'dn':''}">${ch>0?'+'+ch:ch<0?'−'+Math.abs(ch):'±0'}</i></span></div>`;}).join('');
  return `<div class="mcard herocard" id="nx-res"><div class="mkick">Results</div><div class="mh">${S.greensCSA&&formOK()?`Green Communities Alliance · ${formOK().n} seats`:maj?esc(name(lead))+' wins majority':'Hung parliament'}</div>
    <p class="hb-ct"><b>100% counted, final result</b><span>${won.length} parties and groups won seats</span></p>
    <div class="hbars" style="--tickn:${(tick/100).toFixed(4)}"><div class="hb-win"><span>76 to win</span></div>${rows}<i class="hb-line" aria-hidden="true"></i></div>
    <p class="hb-key">Seats won. Right: share of the national primary vote and seat change ${isLaborSplit()?'from the allocated pre-election seats':'since 2025'}.</p></div>`;}
// the results-app card: shared by the closest seats and the swings of the night
const csEsc=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const csMg=m=>m<0.1?m.toFixed(2):m.toFixed(1);
function csDial(pct,txt,col){const ARC=Math.PI*26;return `<div class="cs-dial"><svg width="62" height="34" viewBox="0 0 62 34" aria-hidden="true"><path d="M5 31 A26 26 0 0 1 57 31" fill="none" stroke="#56595f" stroke-width="7"/><path d="M5 31 A26 26 0 0 1 57 31" fill="none" stroke="${col}" stroke-width="7" stroke-dasharray="${(ARC*Math.max(0.03,Math.min(1,pct/50))).toFixed(1)} 300"/></svg><span>${csEsc(txt)}</span></div>`;}
function csNav(k,n,prev,next){return `<div class="cs-nav"><button type="button" class="cs-arw" data-csk="${prev}" aria-label="Previous">←</button><span class="cs-dots">${Array.from({length:n},(x,j)=>`<i class="${j===k?'on':''}"></i>`).join('')}</span><span class="cs-pos">${k+1} of ${n}</span><button type="button" class="cs-arw" data-csk="${next}" aria-label="Next">→</button></div>`;}
function csCard(c,k,ex,nav,hidden,tab){const esc=csEsc,nf=v=>v.toLocaleString('en-AU'),ini=n=>n.split(' ').filter(w=>/^[A-Z]/.test(w)).slice(0,2).map(w=>w[0]).join('');
  const av=x=>`<span class="cs-portrait" style="--c:${x.col}"><span class="cs-av">${x.pic?`<img src="${esc(x.pic)}" alt="">`:`<b>${esc(ini(x.who))}</b>`}${x.mp?'<i>MP</i>':''}</span></span>`;
  const pair=c.lose.ab===c.held?[c.lose,c.win]:c.win.ab===c.held?[c.win,c.lose]:[c.lose,c.win],[A,B]=pair;
  const pm=c.prevM!=null?` with margin of ${c.prevM.toFixed(1)}%`:'';
  const res=c.gain?(c.mem?`${esc(c.mem)} defeated.`:`${esc(c.win.party)} take the seat.`):(c.mem&&c.win.mp?`${esc(c.mem)} holds on.`:`${esc(c.lose.party)} fall short.`);
  const pts=ex.pts||[`Previously held by ${esc(c.held)}${pm}.`,ex.lead||`Decided by about ${nf(c.votes)} votes after preferences.`,res];
  const lng=(A.party.length+B.party.length>30||A.who.length+B.who.length>28)?' long':'';
  const dial=ex.dial?csDial(ex.dial.pct,ex.dial.txt,ex.dial.col):c.swing!=null?csDial(c.swing,`${c.swing.toFixed(1)}% swing to ${c.swAb}`,c.swCol):'';
  return `<article class="cs-card" role="tabpanel" aria-label="${esc(ex.label||c.n)}" data-csp="${k}"${tab!=null?` data-tab="${tab}"`:''}${hidden?' hidden':''}>${ex.top||''}
    <div class="cs-top"><div><h3>${esc(c.n)} <small>${esc(c.st)}</small></h3><div class="cs-pills"><span style="background:${c.win.col}">${esc(c.win.ab)} ${c.gain?'GAIN':'RETAIN'}</span>${c.gain?`<span class="from" style="--c:${c.heldCol}">FROM ${esc(c.held)}</span>`:''}</div></div>${dial}</div>
    <p class="cs-ct">${esc(ex.ct||'100% counted, final result')}</p>
    <div class="cs-proj"><b>XYZ News</b> Result<svg width="19" height="19" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 11v6M12 7.3v.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></div>
    <h4>Result Based on Preference Count</h4>
    <div class="cs-who"><div>${av(A)}<b class="num">${A.pct.toFixed(1)}%</b></div><div><b class="num">${B.pct.toFixed(1)}%</b>${av(B)}</div></div>
    <div class="cs-bar ${A.pct>=B.pct?'wl':'wr'}" style="--a:${A.pct.toFixed(2)}%" role="img" aria-label="${esc(A.party)} ${A.pct.toFixed(1)}%, ${esc(B.party)} ${B.pct.toFixed(1)}%"><i class="l" style="background:${A.col}"></i><i class="r" style="background:${B.col}"></i><em></em></div>
    <div class="cs-names${lng}"><div><span style="--c:${A.col}">${esc(A.party)}</span><b>${esc(A.who)}</b></div><div><span style="--c:${B.col}">${esc(B.party)}</span><b>${esc(B.who)}</b></div></div>
    <ul>${pts.map(t=>`<li>${t}</li>`).join('')}</ul>
    ${c.i!=null&&typeof countHTML==='function'?(()=>{const h=countHTML(c.i);return h?`<div class="cs-morew"><button type="button" class="cs-more" data-csmore aria-expanded="false">More details <span aria-hidden="true">→</span></button></div><div class="cs-det" hidden><h5>Full Preference Count</h5>${h}</div>`:'';})():''}${nav}</article>`;}
// the five closest seats as a results-app card deck: tabs, one card at a time, arrows to step through
function closeDeck(L,extra){if(!L.length)return '';const n=L.length;
  return `<div class="cs-deck"><div class="cs-tabs" role="tablist" aria-label="Closest seats">${L.map((x,j)=>`<button type="button" role="tab" class="cs-tab${j?'':' on'}" aria-selected="${!j}" data-csk="${j}"><b>${csEsc(x.n)}</b><small>${csMg(x.m)}% margin</small></button>`).join('')}</div>${L.map((c,k)=>csCard(c,k,(extra&&extra(c))||{},csNav(k,n,(k+n-1)%n,(k+1)%n),k>0,k)).join('')}</div>`;}
// each party’s biggest swing to and against it, as the same cards: a tab per party, a two-way switch inside each card
function swingDeck(rows){const cards=[],tabs=[];
  rows.forEach((r,t)=>{const up=r.up?cards.length+0:null,dn=r.dn?cards.length+(r.up?1:0):null;r.ix={up,dn};if(r.up)cards.push({r,t,dir:'up'});if(r.dn)cards.push({r,t,dir:'dn'});tabs.push(up!=null?up:dn);});
  if(!cards.length)return '';const T=rows.length;
  const html=cards.map((x,k)=>{const r=x.r,o=x.dir==='up'?r.up:r.dn,v=o.d,c=o.c,ab=r.ab;
    const sw=(on,lab,tgt,cls)=>`<button type="button" class="cs-sw${on?' on':''} ${cls}"${tgt==null?' disabled':` data-csk="${tgt}"`} aria-pressed="${on}">${lab}${tgt==null?'<small>· none</small>':''}</button>`;
    const top=`<div class="cs-swt" role="group" aria-label="${csEsc(r.name)} swings">${sw(x.dir==='up','Biggest to',r.ix.up,'up')}${sw(x.dir==='dn','Biggest against',r.ix.dn,'dn')}</div>`;
    const nowV=o.now,was=o.was,res=c.gain?(c.win.ab===ab||c.win.g===r.g?`${csEsc(r.name)} gain the seat.`:c.lose.g===r.g||c.held===ab?`${csEsc(r.name)} lose the seat.`:`${csEsc(c.win.party)} take the seat.`):`${csEsc(c.win.party)} hold the seat.`;
    const pts=[`${csEsc(r.name)} first preferences ${v>0?'up':'down'} ${Math.abs(v).toFixed(1)} points, from ${was.toFixed(1)}% to ${nowV.toFixed(1)}%.`,`Previously held by ${csEsc(c.held)}${c.prevM!=null?` with margin of ${c.prevM.toFixed(1)}%`:''}.`,res];
    const nx=(x.t+1)%T,pv=(x.t+T-1)%T;
    return csCard(c,k,{pts,top,label:`${r.name}: biggest swing ${x.dir==='up'?'to':'against'}, ${c.n}`,dial:{pct:Math.abs(v),txt:`${Math.abs(v).toFixed(1)}% swing ${v>0?'to':'from'} ${ab}`,col:r.c}},csNav(x.t,T,tabs[pv],tabs[nx]),k>0,x.t);}).join('');
  const partyMark=r=>{
    if(r.ab==='IND')return '<b><abbr title="Independents" style="text-decoration:none">Ind.</abbr></b>';
    const logo=SBLOGO[r.ab==='LIB'?'Coalition':r.ab==='CSA'?'Community Strong':r.name];
    return logo?`<span class="ldlogo lg-${logo}" style="background:${r.c}"><img src="${partyLogoSource(logo)}" alt="${csEsc(r.name)}"></span>`:`<b>${csEsc(r.name)}</b>`;
  };
  return `<div class="cs-deck sw-deck"><div class="cs-tabs" role="tablist" aria-label="Swings by party">${rows.map((r,t)=>`<button type="button" role="tab" class="cs-tab${t?'':' on'}" aria-selected="${!t}" data-csk="${tabs[t]}" style="--pc:${r.c}">${partyMark(r)}<small>${r.up?'+'+r.up.d.toFixed(1):'–'} / ${r.dn?'−'+Math.abs(r.dn.d).toFixed(1):'–'}</small></button>`).join('')}</div>${html}</div>`;}
function csGo(d,k,dir){const cards=d.querySelectorAll('.cs-card'),tabs=d.querySelectorAll('.cs-tab'),old=[...cards].findIndex(c=>!c.hidden);if(k===old||!cards[k])return;
  if(dir==null)dir=k>old?1:-1;const tk=cards[k].dataset.tab!=null?+cards[k].dataset.tab:k;tabs.forEach((t,j)=>{t.classList.toggle('on',j===tk);t.setAttribute('aria-selected',j===tk);});
  const was=cards[old],nu=cards[k],still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  cards.forEach((c,j)=>{c.hidden=j!==k;c.classList.remove('cs-in-r','cs-in-l');});
  if(!still){void nu.offsetWidth;nu.classList.add(dir>0?'cs-in-r':'cs-in-l');}
  const t=tabs[tk];if(t){const bar=t.parentElement,x=t.offsetLeft-(bar.clientWidth-t.offsetWidth)/2;bar.scrollTo({left:x,behavior:still?'auto':'smooth'});}return nu;}
document.addEventListener('click',e=>{const m=e.target.closest('.cs-deck [data-csmore]');if(!m)return;const det=m.closest('.cs-card').querySelector('.cs-det');if(!det)return;const open=det.hidden;det.hidden=!open;m.setAttribute('aria-expanded',open);m.innerHTML=open?'Hide details <span aria-hidden="true">↑</span>':'More details <span aria-hidden="true">→</span>';});
document.addEventListener('click',e=>{const b=e.target.closest('.cs-deck [data-csk]');if(!b)return;const d=b.closest('.cs-deck'),k=+b.dataset.csk,arw=b.classList.contains('cs-arw'),lab=b.getAttribute('aria-label');
  const dir=arw?(lab==='Next'?1:-1):null;const nu=csGo(d,k,dir);
  const f=nu?(arw?nu.querySelector(`.cs-arw[aria-label="${lab}"]`):b.classList.contains('cs-sw')?nu.querySelector('.cs-sw.on'):b):null;if(f)f.focus({preventScroll:true});});
// flick the card sideways on a touch screen to move between seats
{let sx=0,sy=0,dk=null;document.addEventListener('touchstart',e=>{const c=e.target.closest('.cs-deck .cs-card');dk=c;if(!c)return;sx=e.touches[0].clientX;sy=e.touches[0].clientY;},{passive:true});
 document.addEventListener('touchend',e=>{if(!dk)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy,d=dk.closest('.cs-deck');dk=null;
  if(Math.abs(dx)<45||Math.abs(dx)<Math.abs(dy)*1.4)return;const cur=d.querySelector('.cs-card:not([hidden])'),a=cur&&cur.querySelector(`.cs-arw[aria-label="${dx<0?'Next':'Previous'}"]`);
  if(a)csGo(d,+a.dataset.csk,dx<0?1:-1);},{passive:true});}
window.APP={BASE,D,P,NATI,LP,DATA,phOf,FAC,FACN,HELDBY,HELD,SENATE,phCred:n=>PHCREDIT[n]||'',col,mapCol,SK,senNames:S2.groups.map(g=>g.n),HEX:HEXGEO,GEO:GEO0,
  seatMember(s) {
    const name = HELDBY[s.n] || s.mem, group = gOf(s);
    return { name, photo: phOf(name), party: mapName(s, group), colour: mapCol(s, group) };
  },
  getS:()=>S, setS:x=>{S=x;}, getR:()=>R,
  // campaign mode fixes the count’s seed, so a daily challenge’s election night is the same for everyone
  setSeed:v=>{seed=(v>>>0)||1;},
  // the results-night replay and the news report, borrowed by campaign mode for its own count and final page
  replay:{start(){if(!REPLAY&&R)replayStart(true);},skip(){if(REPLAY)replaySkip();},active:()=>!!REPLAY,done:()=>REPLAY?REPLAY.done:null,lead:()=>REPLAY?REPLAY.lead:null},
  article(){if(REPLAY||!R)return;article();},
  withS(x,fn){const k=S;S=x;try{return fn();}finally{S=k;}},
  ldrCands, closestSeats, randCand, PH_CAND, sync, go, openSandbox, settings, tpp:()=>tppPair(0,1), registerVaultLeaders, registerPhotos,
  // the three two-party contests as the sandbox counts them (Labor v Coalition is the swingometer’s figure)
  senBefore:S2.before, shareImage:o=>shareImage(o),
  tpps(){if(!R)return null;return {ac:twoPP().a*100,ao:tppPair(0,3)*100,co:tppPair(1,3)*100};},
  // the central (no polling error) result for a sandbox state: winner of each seat, seats by party, national first preferences
  project(x){return this.withS(x,()=>{const ls=settings();const r=ENGINE.simulate(D,{...ls,centralOnly:true});const nat=new Array(NG).fill(0);let W=0;
    D.seats.forEach((s,i)=>{const b=r.base[i];W+=s.fv;b.forEach((v,j)=>nat[DATA.colG[j]]+=v*s.fv);});return {central:r.central,count:r.cenCount,nat:nat.map(v=>v/W),margin:r.margin};});},
  // fast central Senate count (36 continuing + 40 contested across 8 states/territories) for Campaign Mode live tracking
  projectSenate(x){return this.withS(x,()=>{const ls=settings();const r=ENGINE.simulate(D,{...ls,centralOnly:true});const nat=new Array(NG).fill(0);let W=0;
    D.seats.forEach((s,i)=>{const b=r.base[i],ps=b.reduce((a,c)=>a+c,0)||1;W+=s.fv;b.forEach((v,j)=>nat[DATA.colG[j]]+=v/ps*s.fv);});
    const natG=nat.map(v=>v/W), dd=!!ls.dd, cont=dd?S2.groups.map(()=>0):S2.cont.slice(), tot=cont.slice(), won=S2.groups.map(()=>0), states=[];
    for(let k=0;k<S2.states.length;k++){const n=dd?(k<6?12:2):S2.seats[k], res=ENGINE.senCount(ENGINE.senShares(D,ls,natG,k,null,0),n,S2,null);
      res.won.forEach((w,g)=>{tot[g]+=w;won[g]+=w;}); states.push({st:S2.states[k],n,won:res.won});}
    return {tot,cont,won,states,dd};});}};
// ---- sandbox sliders: a filled track in the party’s colour (from zero for plus/minus sliders) and a value bubble while dragging;
// event pickers that are switched on are marked
(()=>{const box=document.getElementById('sandbox');if(!box)return;
  const COLM={afpK:'--afp',coa:'--coa',pfOn:'--on',pfGrn:'--grn',pfInd:'--ind',peOn:'--on',peGrn:'--grn',peInd:'--ind',ss_ALP:'--alp',ss_COA:'--coa',ss_GRN:'--grn',ss_ON:'--on',ss_HMP:'--hmp',ss_AFP:'--afp',ss_FFP:'--ffp',ss_POC:'--ind'};
  const HEXM={ss_JLN:'#c2185b',ss_AV:'#5c6bc0'};
  const pcol=el=>{const m=/^s(\d+)$/.exec(el.id);if(m&&window.APP&&APP.P)return 'var(--'+APP.P[+m[1]].k+')';const k=COLM[el.id];if(k)return 'var('+k+')';return HEXM[el.id]||'';};
  const sync=el=>{const lo=+el.min,hi=+el.max,v=+el.value,sp=hi-lo||1,p=(v-lo)/sp*100,z=lo<0&&hi>0?(0-lo)/sp*100:0;el.style.setProperty('--sbx-start',Math.min(p,z).toFixed(2)+'%');el.style.setProperty('--sbx-end',Math.max(p,z).toFixed(2)+'%');if(!el.dataset.rc){const c=pcol(el);el.dataset.rc=c||'-';if(c)el.style.setProperty('--rc',c);}};
  const all=()=>{box.querySelectorAll('input[type=range]').forEach(sync);box.querySelectorAll('.evctl').forEach(d=>{const s=d.querySelector('select');d.classList.toggle('ev-on',!!s&&s.selectedIndex>0);});};
  all();window.__syncSbx=all;
  let bub=null,cur=null;const place=()=>{if(!cur||!bub)return;const o=cur.getBoundingClientRect(),p=(+cur.value-+cur.min)/((+cur.max-+cur.min)||1),out=document.getElementById(cur.id+'o')||(cur.id==='ovA'?document.getElementById('ovO'):null);
    bub.textContent=out&&out.textContent.trim()?out.textContent.trim():cur.value;const x=o.left+9+p*(o.width-18),pad=bub.offsetWidth/2+4;
    const left=Math.max(pad,Math.min(innerWidth-pad,x));
    bub.style.left=left+'px';
    bub.style.setProperty('--tip',(x-left)+'px');
    bub.style.top=(o.top-4)+'px';};
  box.addEventListener('input',e=>{if(e.target.type==='range'){sync(e.target);if(cur===e.target)requestAnimationFrame(place);}});
  box.addEventListener('change',e=>{if(e.target.tagName==='SELECT')all();});
  box.addEventListener('pointerdown',e=>{const el=e.target.closest&&e.target.closest('input[type=range]');if(!el)return;cur=el;if(!bub){bub=document.createElement('span');bub.className='rng-bub';bub.setAttribute('aria-hidden','true');document.body.appendChild(bub);}
    const c=el.style.getPropertyValue('--rc');bub.style.setProperty('--rc',c||'');bub.classList.add('on');requestAnimationFrame(place);});
  const off=()=>{if(bub)bub.classList.remove('on');cur=null;};addEventListener('pointerup',off);addEventListener('pointercancel',off);addEventListener('blur',off);box.addEventListener('scroll',place,{passive:true});})();

// ── How-to-vote cards ──
// One national card per group. The starting order is the order the group's 2025 preferences actually ran in; the starting follow rate is
// an estimate of how many of its voters copy the card (the Parliamentary Library puts it near half for Liberal voters and under 5% for One Nation's,
// Poll Bludger about 30% for Labor in 2025). The engine moves only the difference from today's card, so an untouched card changes nothing.
var HTV_G=[[0,'Labor','ALP'],[1,'Coalition','LP'],[2,'Greens','GRN'],[3,'One Nation','ON'],[4,'Independents','IND'],[5,'Minor Parties','OTH']];
var HTV_F0={0:0.30,1:0.45,2:0.20,3:0.10,4:0.05,5:0.10};
var HTV_D=ENGINE.htvDefault(D);
var HTV_SEL=null;   // cards for Labor, the Coalition, the Greens and One Nation only: independents and minor parties vary too much seat by seat for one national card
var htvName=j=>HTV_G[j][1];var htvCol=j=>j===4?'#6b4fa1':j===5?'#8a8576':DOPCOL(HTV_G[j][2]);
var htvCard=e=>{const c=S.htv&&S.htv[e];return {o:c&&c.o?c.o.slice():HTV_D[e].slice(),f:c&&c.f!=null?c.f:HTV_F0[e]};};
var htvEdited=e=>{const c=htvCard(e);return c.o.join()!==HTV_D[e].join()||Math.abs(c.f-HTV_F0[e])>1e-9;};
function htvFor(){const o={};if(!HTV_D)return o;for(let e=0;e<4;e++)if(S.htv&&S.htv[e]&&htvEdited(e)){const c=htvCard(e);o[e]={o:c.o,o0:HTV_D[e],f:c.f,f0:HTV_F0[e]};}return o;}
function htvSet(e,c){S.htv={...(S.htv||{}),[e]:c};if(!htvEdited(e)){const x={...S.htv};delete x[e];S.htv=x;}sync();schedule();}
// Party-styled cards. Labor: red masthead with the leader and their seat, a dark "Step 1" tag, and a mint ballot panel listing the contenders in a fixed ballot order
// with the preference number in each box (▲ ranks a contender higher, ▼ lower). Styled after a Victorian Labor card; marked as a Sandbox card, not an official one.
const HTV_BALLOT=[2,3,0,4,1,5],HTV_BN={0:'LABOR',1:'COALITION',2:'GREENS',3:'ONE NATION',4:'INDEPENDENT',5:'MINOR PARTIES'};
function htvAlp(e,c,moved){const L='Anthony Albanese',rec=DATA.leaders.find(l=>l.name===L&&l.party==='Labor'),seat=rec&&rec.seat,hp=HTV_PHOTO[L],ca=window.CARD_ART&&CARD_ART[L],pic=hp?hp.src:ca?ca.src:phOf(L),ppos=hp?'50% 0%':ca?(ca.pos||''):'',sur=L.split(' ').slice(-1)[0].toUpperCase(),giv=L.split(' ').slice(0,-1).join(' ');
  const row=j=>{if(j===e)return `<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>Australian Labor Party</small></span><img class="alp-mini htv-logo" src="assets/img/htv/alp-red.png" alt=""></li>`;
    const k=c.o.indexOf(j);return `<li style="--qc:${htvCol(j)}"><span class="alp-box"><i class="alp-n">${k+2}</i></span><span class="alp-cand">${HTV_BN[j]}</span><span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Give ${htvName(j)} a higher preference">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Give ${htvName(j)} a lower preference">▼</button></span></li>`;};
  return `<div class="htvcard htv-alp" role="tabpanel" aria-label="Labor how-to-vote card">
    <div class="alp-top"><span class="alp-pill">How to Vote</span><span class="alp-logo"><img src="${partyLogoSource('alp')}" alt="Labor"></span>
      <h3 class="alp-name">${L}</h3><p class="alp-sub">Labor${seat?' for '+seat:''}</p></div>
    <div class="alp-mid">${pic?`<div class="alp-photo${ca||hp?' wide':''}"><img src="${pic}" alt=""${hp?` title="${hp.credit}"`:''} style="${ppos?'object-position:'+ppos:''}"></div>`:''}<div class="alp-step"><b>Step 1</b><span>House of Representatives</span><small>Clearly number <em>every box</em> exactly as shown.</small></div></div>
    <div class="alp-ballot alp-bal2"><p class="alp-bh"><small>(Small green ballot paper)</small><b>You must <u>number every box.</u></b><span>Electoral division of</span><strong>${(seat||'Your Electorate').toUpperCase()}</strong></p><ol>${HTV_BALLOT.map(row).join('')}</ol></div>
    <div class="alp-foot"><label class="htvf"><span>Labor voters who follow the card <b>${Math.round(c.f*100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${c.f}" data-f aria-label="Share of Labor voters who follow the card"></label>
      <div class="htvft"><button type="button" class="htvrs" ${htvEdited(e)?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div></div>
    <p class="alp-auth">Sandbox card for this simulation · not an official Labor how-to-vote card</p></div>`;}
// Coalition card, styled after a Victorian Liberal card: blue backdrop, the candidate's name in big white capitals, "How to vote Liberal in <seat>" with a
// ballot-box icon, a yellow arrow "Step 1" tag and a pale green ballot panel. Same blocks and sizes as the Labor card so the two line up.
// Campaign photos for the how-to-vote cards (solo, outdoor shots like the ones parties print). Credit shown as the image's tooltip.
const HTV_PHOTO={'Barnaby Joyce':{src:'assets/img/htv/barnaby-joyce.webp',cut:'assets/img/htv/barnaby-joyce-cut.webp',credit:'Photo: Not credited by the source · Source: Region Riverina (Barnaby Joyce to introduce his own bill to repeal net zero target) · Licence: Not stated · Edit: cropped; cut-out of the head laid over the card edge'},'Elizabeth Watson-Brown':{src:'assets/img/htv/elizabeth-watson-brown.webp',pos:'50% 0%',credit:'Photo: Not credited by the source · Source: Australian Greens (2025 annual report: Elizabeth Watson-Brown) · Licence: Not stated · Edit: cropped'},'Anthony Albanese':{src:'assets/img/htv/anthony-albanese.webp',credit:'Photo: Australian Government · Source: Wikimedia Commons (File:Anthony_Albanese_official_portrait_2022.jpg) · Licence: CC BY 4.0 · Edit: cropped'},'Angus Taylor':{src:'assets/img/htv/angus-taylor.webp',credit:'Photo: Not credited by the source · Source: The Nightly (Angus Taylor interview: how the man who would be Treasurer plans to set things right if the Coalition wins the election) · Licence: Not stated · Edit: cropped'}};
const HTV_BOXSVG='<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" aria-hidden="true" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M20.8 26.5H9.8L5.4 41.3H51.6L47.6 26.5H37.3"/><path d="M5.4 41.3V44.6H51.6V41.3M7 44.6V52M50 44.6V52"/><path d="M16.8 35.5H40.8"/><path d="M20.8 35.5V21.6H24"/><path d="M37.3 26.6V35.5"/><path d="M22.8 21.6C24.5 17.6 27.5 15.6 31 14.8L33.6 14L34.8 10.8"/><path d="M44.5 19.5L41 23.8L36.6 27.4C35 28.8 32.5 28.6 31.6 26.8C30.8 25.2 31.8 23.6 33.4 23.2L34.2 23C33.6 20.8 31 20.1 29.4 21.4"/><path d="M34.8 10.8L40.5 6.2M44.5 19.5L50 15.2M36.8 9.2L46.4 17.9M38.7 7.6L48.3 16.4"/></svg>';
function htvLib(e,c,moved){const L='Angus Taylor',rec=DATA.leaders.find(l=>l.name===L&&l.party==='Coalition'),seat=rec&&rec.seat&&!/Senat/.test(rec.seat)?rec.seat.replace(/\s*\(.*\)$/,''):'',
    nat=DATA.leaders.some(l=>l.party==='Nationals'&&l.name===L),pn=nat?'Nationals':'Liberal',hp=HTV_PHOTO[L],pic=hp?hp.src:(phOf(L)||(window.CARD_ART&&CARD_ART[L]&&CARD_ART[L].src)),ppos='',
    sur=L.split(' ').slice(-1)[0].toUpperCase(),giv=L.split(' ').slice(0,-1).join(' ');
  const row=j=>{if(j===e)return `<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>${pn.toUpperCase()}</small></span><img class="alp-mini lib-mini" src="assets/img/logo-lib.png" alt=""></li>`;
    const k=c.o.indexOf(j);return `<li style="--qc:${htvCol(j)}"><span class="alp-box"><i class="alp-n">${k+2}</i></span><span class="alp-cand">${HTV_BN[j]}</span><span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Give ${htvName(j)} a higher preference">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Give ${htvName(j)} a lower preference">▼</button></span></li>`;};
  return `<div class="htvcard htv-alp htv-lib" role="tabpanel" aria-label="Coalition how-to-vote card">
    <div class="lib-hero${hp?' hp':''}">${hp?`<img class="lib-hero-img" src="${hp.src}" alt="" title="${hp.credit}">`:''}<div class="alp-top lib-top"><h3 class="lib-name"><span>${giv.toUpperCase()}</span>${sur}</h3>
      <div class="lib-how"><div class="lib-how-t"><span>How to vote<br>${pn} in</span><b>${seat||'Your Electorate'}</b></div><span class="lib-ico">${HTV_BOXSVG}</span></div></div>
    <div class="alp-mid">${pic&&!hp?`<div class="alp-photo lib-photo"><img src="${pic}" alt=""></div>`:''}<p class="lib-slogan">A Fresh Start for Australia.<span>Vote ${pn} for a stronger economy and a safer future.</span></p><div class="alp-step lib-step"><b>Step 1.</b><small>Start here and number <em>every box</em>.</small></div></div></div>
    <div class="alp-ballot lib-ballot"><p class="lib-bh"><small>(Green ballot paper)</small><b>You must number every box.</b><small>Electoral Division of <strong>${seat||'Your Electorate'}</strong></small></p><ol>${HTV_BALLOT.map(row).join('')}</ol></div>
    <div class="alp-foot"><label class="htvf"><span>Coalition voters who follow the card <b>${Math.round(c.f*100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${c.f}" data-f aria-label="Share of Coalition voters who follow the card"></label>
      <div class="htvft"><button type="button" class="htvrs" ${htvEdited(e)?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div></div>
    <p class="alp-auth">Sandbox card for this simulation · not an official Liberal how-to-vote card</p></div>`;}
// Greens card, styled after a Queensland Greens card: photo across the whole top, a green "In the House of Representatives" banner, "Vote 1",
// the candidate's name in big green condensed capitals on a white panel, a green "for <seat>" tag, an orange Step 1 box and a mint ballot paper.
// A House card needs a House candidate: the leader when they are running for a House seat, otherwise the Greens' sitting MP.
function htvGrnWho(){let L='Elizabeth Watson-Brown',rec=DATA.leaders.find(l=>l.name===L&&l.party==='Greens');
  if(!rec||!rec.seat||/Senat/.test(rec.seat)){L='Elizabeth Watson-Brown';rec=DATA.leaders.find(l=>l.name===L&&l.party==='Greens');}return [L,rec];}
function htvGrn(e,c,moved){const [L,rec]=htvGrnWho();
  const seat=rec&&rec.seat?rec.seat.replace(/\s*\(.*\)$/,''):'Your Electorate',hp=HTV_PHOTO[L],ca=window.CARD_ART&&CARD_ART[L],pic=hp?hp.src:ca?ca.src:phOf(L),ppos=hp&&hp.pos?hp.pos:ca?(ca.pos||''):'50% 20%',
    sur=L.split(' ').slice(-1)[0].toUpperCase(),giv=L.split(' ').slice(0,-1).join(' '),cr=hp?hp.credit:ca?ca.credit:'';
  const row=j=>{if(j===e)return `<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>THE GREENS</small></span><img class="alp-mini htv-logo grn-logo" src="assets/img/htv/grn-green.png" alt=""></li>`;
    const k=c.o.indexOf(j);return `<li style="--qc:${htvCol(j)}"><span class="alp-box"><i class="alp-n">${k+2}</i></span><span class="alp-cand">${HTV_BN[j]}</span><span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Give ${htvName(j)} a higher preference">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Give ${htvName(j)} a lower preference">▼</button></span></li>`;};
  return `<div class="htvcard htv-alp htv-grn htv-eq" role="tabpanel" aria-label="Greens how-to-vote card">
    <div class="grn-hero">${pic?`<img class="grn-img" src="${pic}" alt="" decoding="async" style="object-position:${ppos}"${cr?` title="${cr}"`:''}>`:''}
      <div class="alp-top grn-top"></div><div class="alp-mid grn-mid"></div>
      <div class="grn-over"><span class="grn-ban">In the House of Representatives</span><span class="grn-v1">Vote <i>1</i></span>
        <h3 class="grn-name${sur.length>9?' long':''}"><span>${giv.toUpperCase()}</span>${sur}</h3><span class="grn-for">for <b>${seat.toUpperCase()}</b></span></div>
      <div class="grn-step"><b>Step 1</b><small>On the green paper <strong>put ‘1’ in this box</strong>, then number <u>all the other boxes</u>.</small></div></div>
    <div class="alp-ballot grn-ballot"><p class="grn-bh">House of Representatives Ballot Paper</p><ol>${HTV_BALLOT.map(row).join('')}</ol><p class="grn-rem">Number <u>every</u> box so your vote counts</p></div>
    <div class="alp-foot"><label class="htvf"><span>Greens voters who follow the card <b>${Math.round(c.f*100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${c.f}" data-f aria-label="Share of Greens voters who follow the card"></label>
      <div class="htvft"><button type="button" class="htvrs" ${htvEdited(e)?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div></div>
    <p class="alp-auth">♻ Sandbox card for this simulation · not an official Greens how-to-vote card</p></div>`;}
// One Nation card, styled after a Victorian One Nation card: orange masthead with a red "How to Vote" box, the name in white (given name in italics),
// the white One Nation logo, a photo with a navy "Number every box" badge, an orange seat tag, a "Step 1" panel and a white ballot with the One Nation row
// in orange, over a navy lower half. One Nation has no sitting House MPs, so unless the leader is running for a House seat the card is fronted by the leader
// as a party card and the ballot row reads "One Nation, your candidate".
// Fronted by the leader when they are running for a House seat; otherwise by Barnaby Joyce in New England.
function htvOnWho(){return ['Barnaby Joyce','New England'];}
function htvOn(e,c,moved){const [L,seat]=htvOnWho(),house=true,hp=HTV_PHOTO[L],ca=window.CARD_ART&&CARD_ART[L],pic=hp?hp.src:ca?ca.src:phOf(L),
    ppos=hp&&hp.pos?hp.pos:L==='Barnaby Joyce'?'68% 0%':'50% 0%',cr=hp?hp.credit:ca?ca.credit:'',sur=L.split(' ').slice(-1)[0].toUpperCase(),giv=L.split(' ').slice(0,-1).join(' ');
  const me=house?`<b>${sur}, ${giv.toUpperCase()}</b><small>One Nation</small>`:`<b>ONE NATION</b><small>Your One Nation candidate</small>`;
  const row=j=>{if(j===e)return `<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand">${me}</span><img class="alp-mini htv-logo on-mini" src="${partyLogoSource('onp')}" alt=""></li>`;
    const k=c.o.indexOf(j);return `<li style="--qc:${htvCol(j)}"><span class="alp-box"><i class="alp-n">${k+2}</i></span><span class="alp-cand">${HTV_BN[j]}</span><span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Give ${htvName(j)} a higher preference">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Give ${htvName(j)} a lower preference">▼</button></span></li>`;};
  return `<div class="htvcard htv-alp htv-on htv-eq" role="tabpanel" aria-label="One Nation how-to-vote card">
    <div class="on-hero"><div class="alp-top on-top"><span class="on-pill">How to Vote</span><img class="on-logo" src="${partyLogoSource('onp')}" alt="One Nation">
      <span class="on-giv">${giv}</span><h3 class="on-sur">${sur}</h3></div>
    <div class="alp-mid on-mid">${pic?`<div class="on-photo${hp&&hp.cut?' fit':''}"><img src="${pic}" alt="" decoding="async" style="object-position:${ppos}"${cr?` title="${cr}"`:''}></div>`:''}<span class="on-line"></span>
      <span class="on-seat">${seat.toUpperCase()}</span>
      <div class="on-side"><div class="on-step"><b>Step 1</b><strong>Remember to number every box</strong></div></div></div>${hp&&hp.cut?`<div class="on-cut" aria-hidden="true"><img src="${hp.cut}" alt="" decoding="async"></div>`:''}</div>
    <div class="alp-ballot on-ballot"><p class="on-bh">House of Representatives · Division of <b>${seat}</b></p><ol>${HTV_BALLOT.map(row).join('')}</ol><p class="on-note"><i>Number the box</i> next to your One Nation candidate with a <b>1</b>, then number every other box.</p></div>
    <div class="alp-foot"><label class="htvf"><span>One Nation voters who follow the card <b>${Math.round(c.f*100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${c.f}" data-f aria-label="Share of One Nation voters who follow the card"></label>
      <div class="htvft"><button type="button" class="htvrs" ${htvEdited(e)?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div></div>
    <p class="alp-auth">Sandbox card for this simulation · not an official One Nation how-to-vote card</p></div>`;}
function htvRender(){const box=$('htv');if(!box||!HTV_D)return;
  const bar=`<div class="htvbar" role="tablist" aria-label="Party how-to-vote cards">${HTV_G.filter(([j])=>j<4).map(([j,n])=>`<button type="button" role="tab" class="htvtab${htvEdited(j)?' ed':''}" data-e="${j}" aria-selected="${HTV_SEL===j}" style="--pc:${htvCol(j)}"><span class="htvt-band"></span><span class="htvt-box" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M7.2 6.6 10.8 4.2V16"/><path d="M7.6 16h6.4"/></svg></span><span class="htvt-name">${n}</span><span class="htvt-ed" title="Changed"></span></button>`).join('')}</div>
    <div class="htvall"><button type="button" class="htvall-rs" ${[0,1,2,3].some(htvEdited)?'':'disabled'}>Reset all cards</button><button type="button" class="htvall-rn">Randomise all</button></div>`;
  let card='';
  if(HTV_SEL!=null){const e=HTV_SEL,c=htvCard(e),moved=c.o.join()!==HTV_D[e].join();
    if(e===0)card=htvAlp(e,c,moved);else if(e===1)card=htvLib(e,c,moved);else if(e===2)card=htvGrn(e,c,moved);else if(e===3)card=htvOn(e,c,moved);else card=`<div class="htvcard" style="--pc:${htvCol(e)}" role="tabpanel">
      <div class="htvhd"><span class="htvk">How to Vote</span><b>${htvName(e)}</b></div>
      <ol class="htvlist"><li class="htv1"><span class="htvn">1</span><span class="htvp">${htvName(e)}</span></li>${c.o.map((j,k)=>`<li style="--qc:${htvCol(j)}"><span class="htvn">${k+2}</span><span class="htvp">${htvName(j)}</span><span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Move ${htvName(j)} up">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Move ${htvName(j)} down">▼</button></span></li>`).join('')}</ol>
      <label class="htvf"><span>Voters who follow the card <b>${Math.round(c.f*100)}%</b></span><input type="range" min="0" max="1" step="0.05" value="${c.f}" data-f aria-label="Share of ${htvName(e)} voters who follow the card"></label>
      <div class="htvft"><button type="button" class="htvrs" ${htvEdited(e)?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div></div>`;}
  htvMorph(box,bar+card);
  // Keep the Coalition card the same shape as Labor's: measure a hidden Labor card at the same width and match its header and ballot heights.
  if(HTV_SEL>=1&&HTV_SEL<=3){const lib=box.querySelector('.htv-lib,.htv-eq');if(lib){const m=document.createElement('div');m.style.cssText=`position:absolute;visibility:hidden;left:-9999px;width:${lib.offsetWidth}px`;
    m.innerHTML=htvAlp(0,htvCard(0),false);box.appendChild(m);
    [['.alp-top'],['.alp-ballot']].forEach(([q])=>{const h=m.querySelector(q).offsetHeight,t=lib.querySelector(q);t.style.minHeight='';if(t.offsetHeight<h)t.style.minHeight=h+'px';});m.remove();}}}
// Patch the existing card in place instead of rebuilding it, so the photo, logos and slider don't reload or flicker when a number changes.
function htvEnter(){const cd=$('htv')&&$('htv').querySelector('.htvcard');if(!cd)return;cd.classList.remove('htv-in');void cd.offsetWidth;cd.classList.add('htv-in');}
function htvMorph(box,html){const t=document.createElement('div');t.innerHTML=html;
  const same=(a,b)=>a.nodeType===b.nodeType&&(a.nodeType!==1||a.tagName===b.tagName);
  (function walk(a,b){const A=[...a.childNodes],B=[...b.childNodes];
    B.forEach((nb,i)=>{const na=A[i];
      if(!na){a.appendChild(nb.cloneNode(true));return;}
      if(!same(na,nb)){a.replaceChild(nb.cloneNode(true),na);return;}
      if(nb.nodeType!==1){if(na.nodeValue!==nb.nodeValue)na.nodeValue=nb.nodeValue;return;}
      [...na.attributes].forEach(x=>{if(!nb.hasAttribute(x.name))na.removeAttribute(x.name);});
      [...nb.attributes].forEach(x=>{if(x.name==='value'&&na===document.activeElement)return;if(na.getAttribute(x.name)!==x.value)na.setAttribute(x.name,x.value);});
      if(na.tagName==='INPUT'){if(na!==document.activeElement&&na.value!==nb.getAttribute('value'))na.value=nb.getAttribute('value');return;}
      walk(na,nb);});
    for(let i=A.length-1;i>=B.length;i--)a.removeChild(A[i]);})(box,t);}
$('htv')&&$('htv').addEventListener('click',ev=>{const t=ev.target.closest('.htvtab');if(t){const e=+t.dataset.e;HTV_SEL=HTV_SEL===e?null:e;htvRender();htvEnter();return;}
  if(ev.target.closest('.htvall-rs')){S.htv={};sync();schedule();return;}
  if(ev.target.closest('.htvall-rn')){const x={...(S.htv||{})};for(let e=0;e<4;e++){const c=htvCard(e),was=c.o.join();let n=0;do{for(let i=c.o.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[c.o[i],c.o[k]]=[c.o[k],c.o[i]];}}while(c.o.join()===was&&++n<20);x[e]=c;}
    S.htv=x;sync();schedule();const cd=$('htv').querySelector('.htvcard');if(cd){cd.classList.remove('htv-shuf');void cd.offsetWidth;cd.classList.add('htv-shuf');}return;}
  const m=ev.target.closest('[data-mv]');if(m&&HTV_SEL!=null){const c=htvCard(HTV_SEL),k=+m.dataset.k,d=+m.dataset.mv;[c.o[k],c.o[k+d]]=[c.o[k+d],c.o[k]];
    // Keep the page still: remember where the card sits, then put it back after the update (the footer and counts can change height).
    const top=$('htv').getBoundingClientRect().top;htvSet(HTV_SEL,c);
    const fix=()=>{const dy=$('htv').getBoundingClientRect().top-top;if(Math.abs(dy)>0.5)window.scrollBy(0,dy);};fix();
    requestAnimationFrame(()=>{fix();const b=$('htv').querySelector(`[data-mv="${d}"][data-k="${k+d}"]`);if(b&&!b.disabled)b.focus({preventScroll:true});});return;}
  if(ev.target.closest('.htvrn')&&HTV_SEL!=null){const c=htvCard(HTV_SEL),was=c.o.join();let n=0;do{for(let i=c.o.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[c.o[i],c.o[j]]=[c.o[j],c.o[i]];}}while(c.o.join()===was&&++n<20);htvSet(HTV_SEL,c);return;}
  if(ev.target.closest('.htvrs')&&!ev.target.closest('.htvrs').disabled&&HTV_SEL!=null){const x={...S.htv};delete x[HTV_SEL];S.htv=x;sync();schedule();}});
$('htv')&&$('htv').addEventListener('input',ev=>{if(!ev.target.matches('[data-f]')||HTV_SEL==null)return;const c=htvCard(HTV_SEL);c.f=+ev.target.value;
  const lbl=ev.target.closest('.htvf').querySelector('b');if(lbl)lbl.textContent=Math.round(c.f*100)+'%';S.htv={...(S.htv||{}),[HTV_SEL]:c};schedule();});
$('htv')&&$('htv').addEventListener('change',ev=>{if(ev.target.matches('[data-f]'))sync();});
htvRender();
// Quick load for the how-to-vote cards: fetch and decode every photo and logo they use once the page is idle (or as soon as the pointer
// reaches the cards), so a card's pictures are already in memory when it opens.
var HTV_WARM=null;
function htvPreload(){const L=S.ldr||{},urls=new Set(['assets/img/logo-lib.png',partyLogoSource('alp'),'assets/img/htv/alp-red.png','assets/img/htv/grn-green.png']);
  const add=n=>{if(!n)return;const hp=HTV_PHOTO[n],ca=window.CARD_ART&&CARD_ART[n];urls.add(hp?hp.src:ca?ca.src:phOf(n));};
  add('Anthony Albanese');add('Angus Taylor');add(htvGrnWho()[0]);add(htvOnWho()[0]);urls.add(partyLogoSource('onp'));Object.values(HTV_PHOTO).forEach(h=>{urls.add(h.src);if(h.cut)urls.add(h.cut);});
  HTV_WARM=HTV_WARM||{};urls.forEach(u=>{if(!u||/^data:/.test(u)||HTV_WARM[u])return;const i=new Image();i.decoding='async';i.src=u;HTV_WARM[u]=i;if(i.decode)i.decode().catch(()=>{});});}
(window.requestIdleCallback||(f=>setTimeout(f,1500)))(()=>{try{htvPreload();}catch(e){}},{timeout:4000});
$('htv')&&['pointerover','touchstart','focusin'].forEach(t=>$('htv').addEventListener(t,()=>{try{htvPreload();}catch(e){}},{passive:true}));
// Party Leaders tiles: an opened tile spans both columns. When it was the right-hand tile of its row, move it ahead of its left-hand neighbour
// so the neighbour drops below it (the same way a right-hand tile drops when the left one opens), instead of leaving a gap beside the neighbour.
(function(){const box=$('leaders');if(!box)return;
  const lay=()=>{const t=[...box.children].filter(x=>x.classList.contains('ldctl')&&!x.hidden&&x.offsetParent!==null);
    t.forEach((x,i)=>{x.style.order=i*2;});
    t.forEach((x,i)=>{const d=x.querySelector('.ldd');if(d&&d.open&&i%2===1)x.style.order=(i-1)*2-1;});};
  box.addEventListener('toggle',lay,true);new MutationObserver(lay).observe(box,{childList:true,subtree:false,attributes:true,attributeFilter:['hidden']});lay();})();

// The infobox, styled to the rendered Wikipedia page: the site's infobox rules (Module:Infobox), the election
// template's TemplateStyles (.ib-election) and the Vector 2022 skin defaults they sit on (88% type, 1px <hr> rules,
// 3px cell spacing, 120×160 portraits with a 6px party border, 11px change icons). Phones use the mobile skin's system font.
const WPIB_CSS=`
.wpib,.wpib table{min-width:0}
.wpib{width:100%;margin:0;border:1px solid var(--ib-line,#a2a9b1);background:var(--ib-bg,#f8f9fa);color:var(--ib-ink,#202122);padding:.2em;border-spacing:3px;border-collapse:separate;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Lato,Helvetica,Arial,sans-serif;font-size:14px;line-height:1.5em;text-align:left;table-layout:auto;box-sizing:border-box}
@media (min-width:721px){.wpib{font-family:sans-serif;font-size:12.32px}}
.wpib.wpib-desk{font-family:Arial,Helvetica,"Liberation Sans",sans-serif;font-size:12.32px}
.wpib *{letter-spacing:normal;text-transform:none}
.wpib th,.wpib td{padding:1px;vertical-align:top;text-align:left;border:0;background:none;color:inherit;font:inherit;font-weight:inherit;line-height:inherit;white-space:normal}
.wpib th,.wpib b{font-weight:bold}.wpib i{font-style:italic}
.wpib a,.wpib .wlk{color:var(--ib-link,#3366cc);text-decoration:none}.wpib a:hover{text-decoration:underline}
.wpib caption{caption-side:top;font-size:125%;font-weight:bold;text-align:center;padding:.3em .2em;color:var(--ib-ink,#202122);background:var(--art-bg,#fff);border:1px solid var(--ib-line,#a2a9b1);border-bottom:0}
.wpib hr{display:block;height:1px;background:var(--ib-line,#a2a9b1);border:0;margin:.2em 0;padding:0}
.wpib p{margin:.4em 0 .5em}
.wpib .wsub{text-align:center;line-height:130%}
.wpib .whdr{text-align:center;font-weight:normal}
.wpib .wfull{text-align:center}
.wpib .wlab{width:5em;white-space:nowrap;text-align:left}
.wpib .wdat{text-align:center}
.wpib svg.flag{width:50px;height:25px;border:1px solid #eaecf0;vertical-align:middle;display:inline-block;margin:0}
.wpib .wnav{width:100%;margin:1px;display:inline-table}
.wpib .wnav>div{display:table-cell;vertical-align:middle}
.wpib .wnav>div:nth-child(1){text-align:left;padding:0 .5em 0 0;width:20%}
.wpib .wnav>div:nth-child(2){text-align:center;padding:0 1px;width:60%}
.wpib .wnav>div:nth-child(3){text-align:right;padding:0 0 0 .5em;width:20%}
.wpib .wmem{width:100%;display:flow-root}
.wpib .wmem>div{width:40%;text-align:center}
.wpib .wmem>div:first-child{float:left;padding-right:.5em}
.wpib .wmem>div:last-child{float:right;padding-left:.5em}
.wpib .wtri{width:11px;height:11px;vertical-align:middle;display:inline-block}
.wpib table.wpp{table-layout:fixed;background:transparent;color:inherit;width:100%;border-collapse:separate;border-spacing:2px;margin:0;font-size:inherit}
.wpib .wpp th{width:75px;text-align:left;white-space:nowrap}
.wpib .wpp td{width:75px;text-align:center}
.wpib .wpp td.wpic{padding:1px 0}
.wpib .wpicos{white-space:nowrap}
.wpib .wpico{height:20px;width:auto;margin:-6px 0 -6px 3px;vertical-align:middle;position:relative;top:-1px}
.wpib .wpico:first-child{margin-left:2px}
.wpib .wnw{white-space:nowrap}
.wpib .wflag{height:12px;width:23px;vertical-align:-1px;margin:0;border:0}
.wpib .wpbx{display:inline-block;width:20px;height:20px;box-sizing:border-box;margin-left:2px}
.wpib .wpbx img{display:block;width:100%;height:100%;margin:0}
.wpib .wpico.lib{height:16px;margin-top:-4px;margin-bottom:-4px}
.wpib .wpico.xen{height:16px;margin-top:-4px;margin-bottom:-4px}
.wpib .wpico.dlp{height:12px;margin-top:-4px;margin-bottom:-4px}
.wpib .wpico.csa,.wpib .wpico.kap,.wpib .wpico.dem{height:16px;margin-top:-4px;margin-bottom:-4px}
.wpib .wpico.ind{height:12px;margin:-4px 0 -4px 0}
.wpib .portrait{position:relative;width:100%;min-width:0;height:auto;aspect-ratio:3/4;overflow:hidden;margin:0;padding:0;background:none}
.wpib .portrait img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;display:block;max-width:none}
.wpib .portrait img[data-logo]{object-fit:contain;object-position:50% 50%;padding:20px 8px;box-sizing:border-box}
.wpib .portrait.ind{display:flex;align-items:center;justify-content:center}
.wpib .portrait .indtxt{position:static;font-size:35px;font-weight:bold;color:#888;line-height:150px}
.wpib .alliance-portrait{display:flex}.wpib .alliance-portrait>span{position:relative;flex:1;overflow:hidden}
.wpib tr.wg3{display:none}
@media (min-width:721px){.wpib tr.wg2{display:none}.wpib tr.wg3{display:table-row}}
.wpib.wpib-desk tr.wg2{display:none!important}.wpib.wpib-desk tr.wg3{display:table-row!important}
.wpib .wsen svg{display:block;width:100%;max-width:300px;height:auto;margin:4px auto 0}
.wpib table.ibsent{width:100%;border-collapse:collapse;margin:0;background:transparent;font-size:inherit}
.wpib table.ibsent th,.wpib table.ibsent td{border:1px solid var(--ib-line,#a2a9b1);padding:1px 4px;text-align:right;vertical-align:middle}
.wpib table.ibsent thead th{background:var(--ib-head,#eaecf0);text-align:center;font-weight:bold}
.wpib table.ibsent td:nth-child(2),.wpib table.ibsent tr.ibsub td:nth-child(2),.wpib table.ibsent th.ibpty{text-align:left}
.wpib table.ibsent td.ibsw{width:4px;min-width:4px;padding:0}
.wpib table.ibsent tr.ibsub td{font-style:italic}
.wpib table.wpm{width:100%;border-collapse:collapse;border-spacing:0;background:transparent;color:inherit;font-size:inherit}
.wpib table.wpm td{padding:0;width:50%}.wpib .wpml{text-align:left}.wpib .wpmr{text-align:right}
.wpib .pmp{color:#54595d}
.wpib .ibnote{color:var(--ib-link,#3366cc);font-size:80%;vertical-align:super;line-height:0;cursor:help;position:relative}
`;
{const st=document.createElement('style');st.id='wpib-css';st.textContent=WPIB_CSS;document.head.appendChild(st);}
// "Download infobox": the same infobox in its desktop form (three parties across), on a white page as on Wikipedia
// infobox numbers: when the infobox is redrawn with new figures, count them up or down to the new value
(function(){
  const NUM=/\d[\d,]*(?:\.\d+)?/g;let cur=null;
  const texts=el=>{const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),a=[];let n;while(n=w.nextNode())a.push(n);return a;};
  window.ibFinish=()=>{if(cur){cur.stop();cur=null;}};
  window.ibTick=(oldEl,newEl)=>{
    window.ibFinish();
    if(!oldEl||!newEl||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;
    const jobs=[],ot=[oldEl,...oldEl.querySelectorAll('table')],nt=[newEl,...newEl.querySelectorAll('table')];
    ot.forEach((t,ti)=>{const u=nt[ti];if(!u)return;const orows=[...t.rows],nrows=[...u.rows];
      nrows.forEach((nr,ri)=>{const or=orows[ri];if(!or||or.cells.length!==nr.cells.length||(or.cells[0].textContent.trim()!==nr.cells[0].textContent.trim()&&nr.cells[0].tagName==='TH'))return;
        if(nr.cells[0].tagName==='TH'&&/since/i.test(nr.cells[0].textContent))return;
        [...nr.cells].forEach((nc,ci)=>{const oc=or.cells[ci];if(nc.querySelector('table,.wnav'))return;
          const a=texts(oc),b=texts(nc);if(a.length!==b.length)return;
          b.forEach((node,k)=>{if(node.parentElement&&node.parentElement.closest('.wnav,caption'))return;const from=a[k].nodeValue,to=node.nodeValue,fa=from.match(NUM),fb=to.match(NUM);
            if(!fa||!fb||fa.length!==fb.length||from===to||from.replace(NUM,'#')!==to.replace(NUM,'#'))return;
            const f=fa.map(x=>parseFloat(x.replace(/,/g,''))),g=fb.map(x=>parseFloat(x.replace(/,/g,'')));
            if(f.every((v,i)=>v===g[i])||f.some(isNaN)||g.some(isNaN))return;
            jobs.push({node,to,f,g,dec:fb.map(x=>(x.split('.')[1]||'').length),com:fb.map((x,i)=>/,/.test(x)||/,/.test(fa[i])),parts:to.split(NUM)});});});});});
    if(!jobs.length)return;
    const build=(j,e)=>{let out=j.parts[0];j.g.forEach((v,i)=>{const x=j.f[i]+(v-j.f[i])*e;out+=(j.com[i]?x.toLocaleString('en-AU',{minimumFractionDigits:j.dec[i],maximumFractionDigits:j.dec[i]}):x.toFixed(j.dec[i]))+j.parts[i+1];});return out;};
    jobs.forEach(j=>{j.node.nodeValue=build(j,0);});
    const t0=performance.now(),D=450;let raf=0,done=false;
    const stop=()=>{if(done)return;done=true;cancelAnimationFrame(raf);jobs.forEach(j=>{j.node.nodeValue=j.to;});};
    const step=now=>{if(done)return;const p=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-p,3);if(p>=1){stop();cur=null;return;}jobs.forEach(j=>{j.node.nodeValue=build(j,e);});raf=requestAnimationFrame(step);};
    cur={stop};raf=requestAnimationFrame(step);
  };
})();
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-ibdl]');if(!b)return;window.ibFinish&&window.ibFinish();
  const src=document.querySelector('.qf table.wpib');if(!src)return;const old=b.textContent;b.disabled=true;b.textContent='Preparing…';
  try{
    const clone=src.cloneNode(true);clone.classList.add('wpib-desk');
    const os=[...src.querySelectorAll('svg *')],cs=[...clone.querySelectorAll('svg *')];
    // paint as plain colours: Safari can't resolve CSS variables inside an image, so var(--x) becomes its value
    const srcCS=getComputedStyle(src),rootCS=getComputedStyle(document.documentElement);
    const LIGHT={'--ib-bg':'#f8f9fa','--ib-line':'#a2a9b1','--ib-ink':'#202122','--ib-link':'#3366cc','--ib-head':'#eaecf0','--ink':'#202122','--ink2':'#202122','--mut':'#54595d','--line':'#a2a9b1','--bg':'#ffffff','--surf':'#f8f9fa'};
    const plain=v=>{let n=0;while(v&&/var\(/.test(v)&&n++<5)v=v.replace(/var\((--[\w-]+)(?:,([^)]*))?\)/g,(m,k,d)=>LIGHT[k]||srcCS.getPropertyValue(k).trim()||rootCS.getPropertyValue(k).trim()||(d||'').trim());return v;};
    os.forEach((e,k)=>{const c=cs[k];if(!c)return;const st=getComputedStyle(e);['fill','stroke','stroke-width','opacity','fill-opacity'].forEach(p=>{let v=st.getPropertyValue(p);if(!v||/var\(/.test(v))v=plain(e.getAttribute(p)||v);if(v)c.setAttribute(p,v);});c.removeAttribute('style');c.removeAttribute('class');});
    clone.querySelectorAll('[style*="var("]').forEach(e=>e.setAttribute('style',plain(e.getAttribute('style'))));
    const toData=async(u,orig)=>{
      if(!u)return null;
      if(orig&&orig.complete&&orig.naturalWidth>0&&!/\.svg(\?|$)/i.test(u)){
        try{const cw=Math.min(orig.naturalWidth,320),ch=Math.round(orig.naturalHeight*(cw/orig.naturalWidth)),cv0=document.createElement('canvas');cv0.width=cw;cv0.height=ch;cv0.getContext('2d').drawImage(orig,0,0,cw,ch);return cv0.toDataURL('image/png');}catch(e){}
      }
      const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);const bl=await r.blob();
      return await new Promise((res,rej)=>{const f=new FileReader();f.onload=()=>res(f.result);f.onerror=rej;f.readAsDataURL(bl);});
    };
    const origImgs=[...src.querySelectorAll('img')],cloneImgs=[...clone.querySelectorAll('img')];
    const PX1='data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    await Promise.all(cloneImgs.map(async(im,idx)=>{im.removeAttribute('loading');im.decoding='sync';const u=im.currentSrc||im.getAttribute('src');try{const d=await toData(u,origImgs[idx]);im.setAttribute('src',d||PX1);}catch(e){im.setAttribute('src',PX1);}}));
    clone.querySelectorAll('a').forEach(a=>a.removeAttribute('href'));clone.querySelectorAll('[title]').forEach(e=>e.removeAttribute('title'));
    const vars='--ib-bg:#f8f9fa;--ib-line:#a2a9b1;--ib-ink:#202122;--ib-link:#3366cc;--ib-head:#eaecf0';
    const wrap=document.createElement('div');wrap.style.cssText=`display:inline-block;background:#fff;color:#202122;padding:8px;${vars}`;clone.style.width='440px';wrap.appendChild(clone);
    const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;top:0';const sh=host.attachShadow({mode:'open'});const st=document.createElement('style');st.textContent=WPIB_CSS;sh.append(st,wrap);document.body.appendChild(host);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const rc=wrap.getBoundingClientRect(),W=Math.ceil(rc.width),H=Math.ceil(rc.height);
    host.remove();
    const xml=new XMLSerializer().serializeToString(wrap);
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml"><style>${WPIB_CSS.replace(/&/g,'&amp;').replace(/</g,'&lt;')}</style>${xml}</div></foreignObject></svg>`;
    const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);});
    if(img.decode)await img.decode().catch(()=>{});
    await new Promise(r=>setTimeout(r,80));
    const k=Math.min(3,Math.floor(8192/Math.max(1,W,H))||1,Math.floor(Math.sqrt(16000000/Math.max(1,W*H)))||1)||1,cv=document.createElement('canvas');cv.width=W*k;cv.height=H*k;const x=cv.getContext('2d');x.scale(k,k);x.fillStyle='#fff';x.fillRect(0,0,W,H);x.drawImage(img,0,0);
    const blob=await new Promise(r=>cv.toBlob(r,'image/png'));if(!blob)throw new Error('Canvas export failed');const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='2028-election-infobox.png';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
  }catch(e){console.error(e);b.textContent='Download failed';setTimeout(()=>{b.textContent=old;b.disabled=false;},2500);return;}
  b.textContent=old;b.disabled=false;});
// infobox portraits: keep every leader photo warm in the cache, and retry any image that fails to load (Safari can
// abort a load when the infobox is redrawn mid-run, leaving an empty frame)
(function(){const keep=[];const warm=()=>{try{const seen=new Set();const ld=typeof BASE!=='undefined'&&BASE&&BASE.ldr?Object.values(BASE.ldr):[];ld.forEach(nm=>{const u=PHOTO&&PHOTO[nm];if(typeof u!=='string'||seen.has(u)||!/\.(jpe?g|png|webp)/i.test(u))return;seen.add(u);const im=new Image();im.decoding='async';im.src=u;keep.push(im);});}catch(e){}};
  (window.requestIdleCallback||(f=>setTimeout(f,1500)))(warm);
  document.addEventListener('error',ev=>{const im=ev.target;if(!(im instanceof HTMLImageElement)||!im.closest('.wpib'))return;const n=+(im.dataset.retry||0);if(n>=3)return;im.dataset.retry=n+1;
    const base=im.getAttribute('src').replace(/[?&]r=\d+$/,'');setTimeout(()=>{im.src=base+(base.includes('?')?'&':'?')+'r='+(n+1);},400*(n+1));},true);
  // a frame left blank after a redraw: re-request its picture
  const fix=()=>document.querySelectorAll('.wpib .portrait img').forEach(im=>{if(im.complete&&im.naturalWidth===0&&!im.dataset.retry){im.dataset.retry=1;const u=im.getAttribute('src');im.src='';im.src=u;}});
  let fixT=0;const root=document.getElementById('article')||document.querySelector('.qf')||document.body;
  new MutationObserver(()=>{clearTimeout(fixT);fixT=setTimeout(fix,1200);}).observe(root,{childList:true,subtree:true});})();

// news report "Copy link": copies this page's address, as on the ABC
document.addEventListener('click',async e=>{const b=e.target.closest('[data-copy-link]');if(!b)return;try{await navigator.clipboard.writeText(location.href.split('#')[0]);b.textContent='Link copied';}catch(_){b.textContent='Copy failed';}setTimeout(()=>{b.textContent='Copy link';},2000);});
