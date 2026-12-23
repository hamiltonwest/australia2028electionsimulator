// How-to-vote cards, lifted 1:1 from the sandbox (assets/js/app.js, "How-to-vote cards").
// The markup, class names and wording are the sandbox's; only the inputs change:
// the candidate, seat and photo come from the campaign, asset paths gain "../", and controls can be read-only.
// Groups: 0 Labor, 1 Coalition, 2 Greens, 3 One Nation, 4 independent, 5 minor parties (the count engine's order).
export const HTV_G:[number,string,string][]=[[0,'Labor','ALP'],[1,'Coalition','LP'],[2,'Greens','GRN'],[3,'One Nation','ON'],[4,'Independents','IND'],[5,'Minor Parties','OTH']]
export const HTV_F0:Record<number,number>={0:0.30,1:0.45,2:0.20,3:0.10,4:0.05,5:0.10}
const DOPCOL=(ab:string)=>({ALP:'#d6322f',LP:'#1f5fa8',LNP:'#1f5fa8',NP:'#1f5fa8',CLP:'#1f5fa8',GRN:'#2c9a3f',GVIC:'#2c9a3f',ON:'#e8742a',KAP:'#b5321c',XEN:'#6b4fa1'} as Record<string,string>)[ab]||'#8a8576'
export const htvName=(j:number)=>HTV_G[j][1]
export const htvCol=(j:number)=>j===4?'#6b4fa1':j===5?'#8a8576':DOPCOL(HTV_G[j][2])
const HTV_BALLOT=[2,3,0,4,1,5],HTV_BN:Record<number,string>={0:'LABOR',1:'COALITION',2:'GREENS',3:'ONE NATION',4:'INDEPENDENT',5:'MINOR PARTIES'}
const A='../assets/img/'
const partyLogoSource=(logo:string)=>A+'logos/'+(logo==='plp'?'alp':logo)+'.png'
type Photo={src:string,cut?:string,pos?:string,credit:string}
const HTV_PHOTO:Record<string,Photo>={'Barnaby Joyce':{src:A+'htv/barnaby-joyce.webp',cut:A+'htv/barnaby-joyce-cut.webp',credit:'Photo: Not credited by the source · Source: Region Riverina (Barnaby Joyce to introduce his own bill to repeal net zero target) · Licence: Not stated · Edit: cropped; cut-out of the head laid over the card edge'},'Elizabeth Watson-Brown':{src:A+'htv/elizabeth-watson-brown.webp',pos:'50% 0%',credit:'Photo: Not credited by the source · Source: Australian Greens (2025 annual report: Elizabeth Watson-Brown) · Licence: Not stated · Edit: cropped'},'Anthony Albanese':{src:A+'htv/anthony-albanese.webp',credit:'Photo: Australian Government · Source: Wikimedia Commons (File:Anthony_Albanese_official_portrait_2022.jpg) · Licence: CC BY 4.0 · Edit: cropped'},'Angus Taylor':{src:A+'htv/angus-taylor.webp',credit:'Photo: Not credited by the source · Source: The Nightly (Angus Taylor interview: how the man who would be Treasurer plans to set things right if the Coalition wins the election) · Licence: Not stated · Edit: cropped'}}
const HTV_BOXSVG='<svg viewBox="0 0 56 56" fill="none" stroke="currentColor" aria-hidden="true" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="M20.8 26.5H9.8L5.4 41.3H51.6L47.6 26.5H37.3"/><path d="M5.4 41.3V44.6H51.6V41.3M7 44.6V52M50 44.6V52"/><path d="M16.8 35.5H40.8"/><path d="M20.8 35.5V21.6H24"/><path d="M37.3 26.6V35.5"/><path d="M22.8 21.6C24.5 17.6 27.5 15.6 31 14.8L33.6 14L34.8 10.8"/><path d="M44.5 19.5L41 23.8L36.6 27.4C35 28.8 32.5 28.6 31.6 26.8C30.8 25.2 31.8 23.6 33.4 23.2L34.2 23C33.6 20.8 31 20.1 29.4 21.4"/><path d="M34.8 10.8L40.5 6.2M44.5 19.5L50 15.2M36.8 9.2L46.4 17.9M38.7 7.6L48.3 16.4"/></svg>'
const esc=(s:string)=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'} as Record<string,string>)[c])

/** One card: the party whose card it is (e), its order of the other groups (o) and the share of its voters who follow it (f). */
export type Card={o:number[],f:number}
/** Who fronts the card. In the campaign the Labor card is the player's own: their name, seat and portrait. */
export type Front={name:string,seat:string,party?:string,photo?:string,pos?:string,credit?:string,cut?:string,backdrop?:Backdrop}
/** Campaign change: a member's cut-out stands in front of a softly blurred outdoor photo, as real how-to-vote cards do. */
export type Backdrop={src:string,credit:string}
export const backdrops:Backdrop[]=[
 {src:A+'htv-bg/park.webp',credit:'Photo: Bluedawe · Wikimedia Commons · CC BY-SA 3.0 · Edit: cropped and blurred'},
 {src:A+'htv-bg/street-trees.webp',credit:'Photo: Kgbo · Wikimedia Commons · CC BY-SA 4.0 · Edit: cropped and blurred'},
 {src:A+'htv-bg/weatherboards.webp',credit:'Photo: Tony 1212 · Wikimedia Commons · CC BY-SA 4.0 · Edit: cropped and blurred'},
 {src:A+'htv-bg/main-street.webp',credit:'Photo: Mattinbgn · Wikimedia Commons · CC BY-SA 3.0 · Edit: cropped and blurred'}
]
/** The same backdrop for a seat every time. */
export const backdropFor=(seat:string)=>backdrops[[...seat].reduce((n,c)=>n+c.charCodeAt(0),0)%backdrops.length]
/** `edit`: show the ▲▼ buttons, Reset and Random order. `follow`: the follow line, read-only when set by the campaign. */
export type Opts={edit:boolean,edited:boolean,followNote?:string}

const mv=(j:number,k:number,o:number[],edit:boolean)=>edit?`<span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Give ${htvName(j)} a higher preference">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===o.length-1?'disabled':''} aria-label="Give ${htvName(j)} a lower preference">▼</button></span>`:''
// Campaign change from the sandbox: no follow slider. The campaign predicts the share, so it is shown read-only with a gauge.
const predict=(who:string,c:Card,x:Opts)=>`<div class="htvf htvpred"><span>${who} voters predicted to follow the card <b>${Math.round(c.f*100)}%</b></span><span class="htvgauge" aria-hidden="true"><i style="width:${Math.round(c.f*100)}%"></i></span>${x.followNote?`<small class="htvfn">${esc(x.followNote)}</small>`:''}</div>`
const foot=(who:string,e:number,c:Card,x:Opts)=>`<div class="alp-foot">${predict(who,c,x)}
      ${x.edit?`<div class="htvft"><button type="button" class="htvrs" ${x.edited?'':'disabled'}>Reset</button><button type="button" class="htvrn">Random order</button></div>`:''}</div>`
const other=(e:number,c:Card,x:Opts)=>(j:number)=>{const k=c.o.indexOf(j);return `<li style="--qc:${htvCol(j)}"><span class="alp-box"><i class="alp-n">${k+2}</i></span><span class="alp-cand">${HTV_BN[j]}</span>${mv(j,k,c.o,x.edit)}</li>`}
const split=(L:string)=>({sur:L.split(' ').slice(-1)[0].toUpperCase(),giv:L.split(' ').slice(0,-1).join(' ')})

// Party-styled cards. Labor: red masthead with the candidate and their seat, a dark "Step 1" tag, and a mint ballot panel listing the contenders in a fixed ballot order.
export function htvAlp(e:number,c:Card,front:Front,x:Opts){const L=front.name,seat=front.seat,hp=HTV_PHOTO[L],pic=hp?hp.src:front.photo,ppos=hp?'50% 0%':front.pos??'',{sur,giv}=split(L),cr=hp?hp.credit:front.credit
  const row=(j:number)=>j===e?`<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>Australian Labor Party</small></span><img class="alp-mini htv-logo" src="${A}htv/alp-red.png" alt=""></li>`:other(e,c,x)(j)
  return `<div class="htvcard htv-alp" role="tabpanel" aria-label="Labor how-to-vote card">
    <div class="alp-top"><span class="alp-pill">How to Vote</span><span class="alp-logo"><img src="${partyLogoSource('alp')}" alt="Labor"></span>
      <h3 class="alp-name">${esc(L)}</h3><p class="alp-sub">Labor${seat?' for '+esc(seat):''}</p></div>
    <div class="alp-mid">${!hp&&front.cut?`<div class="alp-photo wide alp-cutout">${front.backdrop?`<img class="alp-bd" src="${front.backdrop.src}" alt="" title="${esc(front.backdrop.credit)}">`:''}<img class="alp-cut" src="${front.cut}" alt=""${cr?` title="${esc(cr)}"`:''}></div>`:pic?`<div class="alp-photo wide"><img src="${pic}" alt=""${cr?` title="${esc(cr)}"`:''} style="${ppos?'object-position:'+ppos:''}"></div>`:''}<div class="alp-step"><b>Step 1</b><span>House of Representatives</span><small>Clearly number <em>every box</em> exactly as shown.</small></div></div>
    <div class="alp-ballot alp-bal2"><p class="alp-bh"><small>(Small green ballot paper)</small><b>You must <u>number every box.</u></b><span>Electoral division of</span><strong>${esc((seat||'Your Electorate').toUpperCase())}</strong></p><ol>${HTV_BALLOT.map(row).join('')}</ol></div>
    ${foot('Labor',e,c,x)}
    <p class="alp-auth">Campaign card for this simulation · not an official Labor how-to-vote card</p></div>`}

// Coalition card, styled after a Victorian Liberal card. Same blocks and sizes as the Labor card so the two line up.
/** Roughly how many average capitals wide a surname is. */
const width=(t:string)=>[...t.toUpperCase()].reduce((n,c)=>n+(/[MW]/.test(c)?1.35:/[COGQ]/.test(c)?1.08:/[IJ'’]/.test(c)?.55:1),0)
export function htvLib(e:number,c:Card,front:Front,x:Opts){const L=front.name,seat=front.seat,room=front.party,pn=room==='NAT'?'Nationals':room==='LNP'?'LNP':'Liberal',logo=room==='NAT'?partyLogoSource('nat'):room==='LNP'?partyLogoSource('lnp'):A+'logo-lib.png',hp=HTV_PHOTO[L],pic=hp?hp.src:front.photo,{sur,giv}=split(L)
  const row=(j:number)=>j===e?`<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>${pn.toUpperCase()}</small></span><img class="alp-mini lib-mini" src="${logo}" alt=""></li>`:other(e,c,x)(j)
  return `<div class="htvcard htv-alp htv-lib${room==='NAT'?' htv-nat':''}" role="tabpanel" aria-label="Coalition how-to-vote card">
    <div class="lib-hero${hp?' hp':front.cut?' lib-cut':''}">${hp?`<img class="lib-hero-img" src="${hp.src}" alt="" title="${esc(hp.credit)}">`:''}<div class="alp-top lib-top"><h3 class="lib-name"${width(sur)>6?` style="font-size:${Math.max(1.15,13.4/width(sur)).toFixed(2)}rem"`:''}><span>${esc(giv.toUpperCase())}</span>${esc(sur)}</h3>
      <div class="lib-how"><div class="lib-how-t"><span>How to vote<br>${pn} in</span><b>${esc(seat||'Your Electorate')}</b></div><span class="lib-ico">${HTV_BOXSVG}</span></div></div>
    <div class="alp-mid">${pic&&!hp?`<div class="alp-photo lib-photo"><img src="${front.cut??pic}" alt=""></div>`:''}<p class="lib-slogan">A Fresh Start for Australia.<span>Vote ${pn} for a stronger economy and a safer future.</span></p><div class="alp-step lib-step"><b>Step 1.</b><small>Start here and number <em>every box</em>.</small></div></div></div>
    <div class="alp-ballot lib-ballot"><p class="lib-bh"><small>(Green ballot paper)</small><b>You must number every box.</b><small>Electoral Division of <strong>${esc(seat||'Your Electorate')}</strong></small></p><ol>${HTV_BALLOT.map(row).join('')}</ol></div>
    ${foot('Coalition',e,c,x)}
    <p class="alp-auth">Campaign card for this simulation · not an official ${pn} how-to-vote card</p></div>`}

// Greens card, styled after a Queensland Greens card.
export function htvGrn(e:number,c:Card,front:Front,x:Opts){const L=front.name,seat=front.seat||'Your Electorate',hp=HTV_PHOTO[L],pic=hp?hp.src:front.photo,ppos=hp&&hp.pos?hp.pos:front.pos??'50% 20%',{sur,giv}=split(L),cr=hp?hp.credit:front.credit??''
  const row=(j:number)=>j===e?`<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>THE GREENS</small></span><img class="alp-mini htv-logo grn-logo" src="${A}htv/grn-green.png" alt=""></li>`:other(e,c,x)(j)
  return `<div class="htvcard htv-alp htv-grn htv-eq" role="tabpanel" aria-label="Greens how-to-vote card">
    <div class="grn-hero">${pic?`<img class="grn-img" src="${pic}" alt="" decoding="async" style="object-position:${ppos}"${cr?` title="${esc(cr)}"`:''}>`:''}
      <div class="alp-top grn-top"></div><div class="alp-mid grn-mid"></div>
      <div class="grn-over"><span class="grn-ban">In the House of Representatives</span><span class="grn-v1">Vote <i>1</i></span>
        <h3 class="grn-name${sur.length>9?' long':''}"><span>${esc(giv.toUpperCase())}</span>${esc(sur)}</h3><span class="grn-for">for <b>${esc(seat.toUpperCase())}</b></span></div>
      <div class="grn-step"><b>Step 1</b><small>On the green paper <strong>put ‘1’ in this box</strong>, then number <u>all the other boxes</u>.</small></div></div>
    <div class="alp-ballot grn-ballot"><p class="grn-bh">House of Representatives Ballot Paper</p><ol>${HTV_BALLOT.map(row).join('')}</ol><p class="grn-rem">Number <u>every</u> box so your vote counts</p></div>
    ${foot('Greens',e,c,x)}
    <p class="alp-auth">♻ Campaign card for this simulation · not an official Greens how-to-vote card</p></div>`}

// One Nation card, styled after a Victorian One Nation card.
export function htvOn(e:number,c:Card,front:Front,x:Opts){const L=front.name,seat=front.seat,hp=HTV_PHOTO[L],pic=hp?hp.src:front.photo,
    ppos=hp&&hp.pos?hp.pos:L==='Barnaby Joyce'?'68% 0%':'50% 0%',cr=hp?hp.credit:front.credit??'',{sur,giv}=split(L)
  const me=`<b>${sur}, ${giv.toUpperCase()}</b><small>One Nation</small>`
  const row=(j:number)=>j===e?`<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand">${me}</span><img class="alp-mini htv-logo on-mini" src="${partyLogoSource('onp')}" alt=""></li>`:other(e,c,x)(j)
  return `<div class="htvcard htv-alp htv-on htv-eq" role="tabpanel" aria-label="One Nation how-to-vote card">
    <div class="on-hero"><div class="alp-top on-top"><span class="on-pill">How to Vote</span><img class="on-logo" src="${partyLogoSource('onp')}" alt="One Nation">
      <span class="on-giv">${esc(giv)}</span><h3 class="on-sur">${esc(sur)}</h3></div>
    <div class="alp-mid on-mid">${!hp&&front.cut?`<div class="on-photo fit on-back">${front.backdrop?`<img src="${front.backdrop.src}" alt="" title="${esc(front.backdrop.credit)}">`:''}</div><div class="on-member"><img src="${front.cut}" alt=""></div>`:pic?`<div class="on-photo${hp&&hp.cut?' fit':''}"><img src="${pic}" alt="" decoding="async" style="object-position:${ppos}"${cr?` title="${esc(cr)}"`:''}></div>`:''}<span class="on-line"></span>
      <span class="on-seat">${esc(seat.toUpperCase())}</span>
      <div class="on-side"><div class="on-step"><b>Step 1</b><strong>Remember to number every box</strong></div></div></div>${hp&&hp.cut?`<div class="on-cut" aria-hidden="true"><img src="${hp.cut}" alt="" decoding="async"></div>`:''}</div>
    <div class="alp-ballot on-ballot"><p class="on-bh">House of Representatives · Division of <b>${esc(seat)}</b></p><ol>${HTV_BALLOT.map(row).join('')}</ol><p class="on-note"><i>Number the box</i> next to your One Nation candidate with a <b>1</b>, then number every other box.</p></div>
    ${foot('One Nation',e,c,x)}
    <p class="alp-auth">Campaign card for this simulation · not an official One Nation how-to-vote card</p></div>`}

// Independents and minor parties: the sandbox's plain card, until their own designs are drawn.
export function htvPlain(e:number,c:Card,x:Opts,front?:Front){
  if(front?.party){
   // Campaign change: an independent or smaller party's candidate fronts their own card, on the shared card frame in their own colour.
   const {sur,giv}=split(front.name),[label,colour,logo]=({CSA:['Community Strong','#0b7f8c','csa'],KAP:['Katter’s Australian Party','#8b2635','kap'],CA:['Centre Alliance','#b8621a','']} as Record<string,[string,string,string]>)[front.party]??['Independent','#4a5563','']
   const row=(j:number)=>j===e?`<li class="alp-me"><span class="alp-box"><i class="alp-n">1</i></span><span class="alp-cand"><b>${sur}</b>, ${giv}<small>${label}</small></span></li>`:other(e,c,x)(j)
   return `<div class="htvcard htv-alp htv-own" style="--r:${colour}" role="tabpanel" aria-label="${esc(front.name)} how-to-vote card">
    <div class="alp-top"><span class="alp-pill">How to Vote</span>${logo?`<span class="alp-logo"><img src="${partyLogoSource(logo)}" alt="${label}"></span>`:''}
      <h3 class="alp-name">${esc(front.name)}</h3><p class="alp-sub">${label} for ${esc(front.seat)}</p></div>
    <div class="alp-mid">${front.cut?`<div class="alp-photo wide alp-cutout">${front.backdrop?`<img class="alp-bd" src="${front.backdrop.src}" alt="" title="${esc(front.backdrop.credit)}">`:''}<img class="alp-cut" src="${front.cut}" alt=""></div>`:`<div class="alp-photo wide"><img src="${front.photo}" alt="" style="object-position:${front.pos??''}"></div>`}<div class="alp-step"><b>Step 1</b><span>House of Representatives</span><small>Clearly number <em>every box</em> exactly as shown.</small></div></div>
    <div class="alp-ballot alp-bal2"><p class="alp-bh"><small>(Small green ballot paper)</small><b>You must <u>number every box.</u></b><span>Electoral division of</span><strong>${esc(front.seat.toUpperCase())}</strong></p><ol>${HTV_BALLOT.map(row).join('')}</ol></div>
    ${foot(label,e,c,x)}
    <p class="alp-auth">Campaign card for this simulation · not an official how-to-vote card</p></div>`
  }
  return `<div class="htvcard" style="--pc:${htvCol(e)}" role="tabpanel">
      <div class="htvhd"><span class="htvk">How to Vote</span><b>${htvName(e)}</b></div>
      <ol class="htvlist"><li class="htv1"><span class="htvn">1</span><span class="htvp">${htvName(e)}</span></li>${c.o.map((j,k)=>`<li style="--qc:${htvCol(j)}"><span class="htvn">${k+2}</span><span class="htvp">${htvName(j)}</span>${x.edit?`<span class="htvmv"><button type="button" data-mv="-1" data-k="${k}" ${k===0?'disabled':''} aria-label="Move ${htvName(j)} up">▲</button><button type="button" data-mv="1" data-k="${k}" ${k===c.o.length-1?'disabled':''} aria-label="Move ${htvName(j)} down">▼</button></span>`:''}</li>`).join('')}</ol>
      ${predict(htvName(e),c,x)}</div>`}

/** The sandbox's fronts for the other parties' cards. */
export const fronts:Record<number,Front>={1:{name:'Angus Taylor',seat:'Hume'},2:{name:'Elizabeth Watson-Brown',seat:'Ryan'},3:{name:'Barnaby Joyce',seat:'New England'}}
/** The card for party e, in its own design. */
export function htvCardHtml(e:number,c:Card,front:Front,x:Opts){return e===0?htvAlp(e,c,front,x):e===1?htvLib(e,c,front,x):e===2?htvGrn(e,c,front,x):e===3?htvOn(e,c,front,x):htvPlain(e,c,x,front)}
/** The sandbox's slip tabs for picking a card. */
export function htvBar(sel:number,parties:number[],edited:(j:number)=>boolean){return `<div class="htvbar" role="tablist" aria-label="Party how-to-vote cards">${parties.map(j=>`<button type="button" role="tab" class="htvtab${edited(j)?' ed':''}" data-e="${j}" aria-selected="${sel===j}" style="--pc:${htvCol(j)}"><span class="htvt-band"></span><span class="htvt-box" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M7.2 6.6 10.8 4.2V16"/><path d="M7.6 16h6.4"/></svg></span><span class="htvt-name">${htvName(j)}</span><span class="htvt-ed" title="Changed"></span></button>`).join('')}</div>`}
