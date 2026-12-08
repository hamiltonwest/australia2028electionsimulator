// The scenario desk: a browsable library over the native preset selects.
// The selects stay the source of truth (their values are the PRESETS keys used by share codes and the news);
// this file only gives each scenario a headline, a blurb and a crest, and dresses the selects up.
(function(){
  const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

  // general-purpose glyphs for scenarios that do not belong to one party (24×24, stroked like the site’s other icons)
  const IC={
    polls:'<path d="M5 20v-8M10 20V5M15 20v-11M20 20v-6"/><path d="M3 20h18"/>',
    cart:'<path d="M3 4h2.2l2.3 11h10.3L20 8H6.3"/><circle cx="9" cy="19.3" r="1.4" class="f"/><circle cx="17" cy="19.3" r="1.4" class="f"/>',
    down:'<path d="M3 6l6 6 4-4 8 8"/><path d="M15 16h6v-6"/>',
    helmet:'<path d="M4.5 16a7.5 7.5 0 0 1 15 0"/><path d="M2.5 16h19v2.6h-19z"/><path d="M10 8.7V5.3h4v3.4"/>',
    wheat:'<path d="M12 21V7"/><path d="M12 7c0-2.4 1.4-3.9 3.4-4.7 0 2.4-1.4 3.9-3.4 4.7zM12 7c0-2.4-1.4-3.9-3.4-4.7 0 2.4 1.4 3.9 3.4 4.7zM12 12c0-2.4 1.4-3.9 3.4-4.7 0 2.4-1.4 3.9-3.4 4.7zM12 12c0-2.4-1.4-3.9-3.4-4.7 0 2.4 1.4 3.9 3.4 4.7zM12 17c0-2.4 1.4-3.9 3.4-4.7 0 2.4-1.4 3.9-3.4 4.7zM12 17c0-2.4-1.4-3.9-3.4-4.7 0 2.4 1.4 3.9 3.4 4.7z"/>',
    globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>',
    scales:'<path d="M12 4v16M7.5 20h9M5 7h14"/><path d="M5 7l-2.8 6a2.8 2.8 0 0 0 5.6 0zM19 7l-2.8 6a2.8 2.8 0 0 0 5.6 0z"/>',
    dice:'<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1.3" class="f"/><circle cx="15.5" cy="8.5" r="1.3" class="f"/><circle cx="12" cy="12" r="1.3" class="f"/><circle cx="8.5" cy="15.5" r="1.3" class="f"/><circle cx="15.5" cy="15.5" r="1.3" class="f"/>',
    wave:'<path d="M2.5 12c2.2-4.5 4.3-4.5 6.4 0s4.3 4.5 6.4 0 4.3-4.5 6.2 0"/><path d="M2.5 6.5c2.2-3 4.3-3 6.4 0s4.3 3 6.4 0 4.3-3 6.2 0M2.5 17.5c2.2-3 4.3-3 6.4 0s4.3 3 6.4 0 4.3-3 6.2 0" opacity=".45"/>',
    pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
    ballot:'<path d="M4 11h16v9H4z"/><path d="M7.5 11V3.5h9V11"/><path d="M9.6 7.4l1.7 1.7 3.2-3.4"/><path d="M9 15h6"/>',
    comeback:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4v5h5"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
    pen:'<path d="M4 20l4.2-1 10.6-10.6a2.1 2.1 0 0 0-3-3L5.2 16 4 20z"/><path d="M14.5 6.5l3 3"/>',
    search:'<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>'
  };
  const svg=(n,cls)=>`<svg class="ic${cls?' '+cls:''}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${IC[n]||''}</svg>`;
  // party crests: white logos on the party colour
  const LOGO={alp:['alp','var(--alp)','Labor'],lnp:['lnp','var(--coa)','Liberal'],nat:['nat','var(--nat)','Nationals'],grn:['grn','var(--grn)','Greens'],onp:['onp','var(--on)','One Nation'],csa:['csa','var(--csa)','Community Strong'],kap:['kap','var(--kap)',"Katter’s Australian"]};

  const CATS=[
    ['now','Right Now'],
    ['tide','The Swing'],
    ['party','Spills & Splits'],
    ['insurg','Insurgents & Alliances'],
    ['kitchen','Kitchen-Table Politics'],
    ['history','History Replays'],
    ['stress','Stress Tests']
  ];
  const CAT=Object.fromEntries(CATS);
  // key → [category, headline, blurb, crest, accent]
  const LIB={
    'Current polls (baseline)':['now','As It Stands','Today’s polls, today’s leaders, today’s MPs. The country as it would vote if the writs dropped this morning.',['i:polls'],'var(--ink)'],

    'Labor landslide':['tide','Labor Landslide','Labor wins the campaign, One Nation’s soft vote drifts home and the map turns red from Perth to Penrith.',['alp'],'var(--alp)'],
    'Labor slumps':['tide','Labor in Freefall','Five points gone in a single term. The Greens, One Nation and the Coalition all help themselves to the spoils.',['alp'],'var(--alp)'],
    'Coalition recovers':['tide','Frydenberg’s Return','Kooyong takes him back, the party room hands him the keys and the Coalition claws back four points.',['lnp'],'var(--coa)'],
    'One Nation surge':['tide','The One Nation Surge','Another five points for Hanson, piled high in the mining towns, the trades and the outer suburbs.',['onp'],'var(--on)'],
    'Hung parliament':['tide','Nobody Wins','Labor sags, community independents surge and 76 drifts out of everyone’s reach. The crossbench names its price.',['i:scales'],'var(--ind)'],

    'Labor leadership spill mid-2027':['party','The Chalmers Coup','Mid-2027. A tired government, a Treasurer who finally moves, and Andrew Hastie waiting across the dispatch box.',['alp'],'var(--alp)'],
    'Labor splits':['party','Labor Tears in Two','Left and Right stop pretending. Labor and Democratic Labor go to the polls on rival tickets.',['alp'],'var(--alp)'],
    'Coalition splits':['party','The Coalition Calls It Quits','Ley’s Liberals and Littleproud’s Nationals run as strangers, with three-cornered fights from the bush to the suburbs.',['lnp','nat'],'var(--coa)'],
    'Liberal moderates fight back':['party','The Moderates Strike Back','A moderate seizes the Liberal leadership and drags the party back to the centre. Sam Birrell takes the Nationals.',['lnp','nat'],'var(--coa)'],
    'One Nation and Coalition swap preferences':['party','The Deal on the Right','A National Right leader takes the Liberals out of the Coalition and into a preference pact with One Nation. Littleproud’s Nationals are left behind.',['lnp','onp'],'var(--coa)'],
    'One Nation implodes':['party','One Nation Implodes','Hanson walks, Barnaby Joyce inherits the wreckage and fifteen points of the vote go looking for a new home.',['onp'],'var(--on)'],
    'Comeback election: every former leader runs':['party','The Comeback Election','Every former leader and premier with a grudge and a pulse puts their hand up. Old rivalries, new seats.',['i:comeback'],'var(--ink)'],

    "Turnbull’s teal revolt":['insurg','Turnbull’s Revenge','The man the Liberals knifed now leads Community Strong. The Coalition splits, Pocock signs on and the teals hit double digits.',['csa'],'var(--csa)'],
    'Teal wave 2.0':['insurg','Teal Wave 2.0','A sitting teal takes the Community Strong leadership, Pocock comes aboard and community candidates spring up in forty more city seats.',['csa'],'var(--csa)'],
    'Greens–teal alliance':['insurg','The Progressive Pact','The Greens and Community Strong sign a formal coalition. Watson-Brown runs again in Ryan and the inner cities start doing sums.',['grn','csa'],'var(--grn)'],
    'Greens breakthrough':['insurg','The Greens Break Through','Six points richer, the Greens chase renters in every inner city against a Labor Right leader and Hastie’s Coalition.',['grn'],'var(--grn)'],
    'Minor party chaos':['insurg','Minor Party Chaos','The majors shed a quarter of their vote to the fringe. Katter, Family First and the Federation Party all smell a seat.',['i:dice'],'var(--ind)'],

    'Cost-of-living election':['kitchen','The Cost-of-Living Election','Mortgages, rent and the weekly shop. Labor bleeds in the mortgage belt and One Nation picks up the change.',['i:cart'],'var(--ink)'],
    'Recession hits':['kitchen','Recession','The economy goes backwards, Labor wears it, and the Coalition and One Nation split the anger between them.',['i:down'],'var(--ink)'],
    'Tradie revolt':['kitchen','The Tradie Revolt','Hi-vis Australia turns on Labor. One Nation cleans up on the tools, in the mines and across the outer suburbs.',['i:helmet'],'var(--on)'],
    'Bush revolt':['kitchen','The Bush Revolt','Ted O’Brien takes the Coalition while the farms and mining towns turn hard toward One Nation.',['i:wheat'],'var(--nat)'],
    'Multicultural backlash against Labor':['kitchen','The Multicultural Backlash','Western Sydney and Melbourne’s north turn on Labor. Independents and the Coalition hoover up the votes.',['i:globe'],'var(--ink)'],

    "Recreate 2019: the Coalition’s surprise win":['history','2019: The Miracle','Shorten’s unlosable election, lost all over again. Morrison’s 2019 vote and the leaders of the day, on today’s seats.',['lnp'],'var(--coa)'],
    'Recreate 2022: Labor returns, the teals arrive':['history','2022: The Teals Arrive','Albanese ends nine years of Coalition rule as the teals storm Liberal heartland. The 2022 vote on today’s seats.',['alp'],'var(--alp)'],
    "Recreate 2025: Labor’s landslide":['history','2025: The Landslide','Dutton loses Dickson and Labor romps to 94 seats. The 2025 vote, replayed on today’s seats.',['alp'],'var(--alp)'],

    'Polls badly wrong (wider uncertainty)':['stress','The Polls Get It Wrong','Polling error up by half and shocks far more often. Find out how wild election night can really get.',['i:wave'],'var(--ink)'],
    'Stress test: Victoria 2026 result nationwide':['stress','Victoria Goes National','November’s Victorian state result, played out on federal seats. Can One Nation’s 20 per cent buy anything?',['i:pin'],'var(--ink)'],
    'Every voter follows the how-to-vote card':['stress','Follow the Card','Every voter numbers the ballot exactly as their party’s how-to-vote card says. No leakage, no strays, just the deals on paper.',['i:ballot'],'var(--ink)'],
    'Early double dissolution':['stress','Double Dissolution','October 2027, a broken promise and both houses sent packing. All 76 Senate seats are up for grabs.',['i:ballot'],'var(--ink)']
  };
  // states that are not one of the presets (a random roll, a campaign hand-off)
  const CUSTOM={
    'Randomised':['now','Random Roll','The dice picked the polls, the leaders and the events. Roll again or tune it by hand below.',['i:dice'],'var(--ink)'],
    'Randomised (chaos)':['now','Chaos Roll','Everything shaken at once, and hard. Nobody can say they saw this one coming.',['i:dice'],'var(--ind)'],
    'From your campaign':['now','Your Campaign','The election you fought in Campaign Mode, now open for tinkering.',['i:pen'],'var(--ink)']
  };
  const meta=k=>LIB[k]||CUSTOM[k]||[/^Recreate /.test(k)?'history':'tide',k,'Another road to election night.',['i:clock'],'var(--ink)'];
  const title=k=>meta(k)[1];
  const crest=(b,big)=>`<span class="sp-crest${b.length>1?' two':''}${big?' big':''}" aria-hidden="true">${b.slice(0,2).map(x=>{
      if(x.startsWith('i:'))return `<span class="sp-tile icon">${svg(x.slice(2))}</span>`;
      const L=LOGO[x];return `<span class="sp-tile logo l-${x}" style="--t:${L[1]}"><img src="assets/img/logos/${L[0]}.png" alt="" decoding="async" loading="lazy"></span>`;}).join('')}</span>`;

  const main=$('preset');if(!main)return;
  // keep option values as the PRESETS keys, but show the new headlines anywhere a native select is visible
  const relabel=sel=>{if(!sel)return;[...sel.options].forEach(o=>{const k=o.value;o.value=k;o.textContent=title(k);});};
  relabel(main);relabel($('frpre'));
  const keys=[...main.options].map(o=>o.value);
  const order=new Map(Object.keys(LIB).map((k,i)=>[k,i]));
  const sorted=keys.slice().sort((a,b)=>(order.has(a)?order.get(a):999)-(order.has(b)?order.get(b):999));
  const cats=CATS.filter(([id])=>sorted.some(k=>meta(k)[0]===id));

  const dlg=document.createElement('dialog');dlg.className='sp-dlg';dlg.id='scenario-library';dlg.setAttribute('aria-labelledby','sp-title');
  dlg.innerHTML=`<div class="sp-sheet">
    <header class="sp-head"><div class="sp-head-t"><span class="sp-kick">The Sandbox · Scenario Desk</span><h2 id="sp-title">Rewrite the Election</h2></div><button type="button" class="sp-x" aria-label="Close scenarios">×</button></header>
    <div class="sp-tools">
      <label class="sp-search">${svg('search')}<span class="sr">Search scenarios</span><input type="search" placeholder="Search leaders, parties, ideas…" autocomplete="off" enterkeyhint="search" spellcheck="false"></label>
      <div class="sp-chips" role="group" aria-label="Scenario categories"><button type="button" class="sp-chip" data-cat="" aria-pressed="true">All <i>${sorted.length}</i></button>${cats.map(([id,n])=>`<button type="button" class="sp-chip" data-cat="${id}" aria-pressed="false">${esc(n)} <i>${sorted.filter(k=>meta(k)[0]===id).length}</i></button>`).join('')}</div>
    </div>
    <div class="sp-results" tabindex="-1" role="region" aria-label="Scenarios"><div class="sp-list"></div><p class="sp-empty" hidden>Nothing on the wire for that. Try a leader, a party or a word like “split”.</p></div>
    <p class="sp-status sr" role="status" aria-live="polite"></p>
  </div>`;
  document.body.appendChild(dlg);
  const input=dlg.querySelector('input'),list=dlg.querySelector('.sp-list'),results=dlg.querySelector('.sp-results'),chips=dlg.querySelector('.sp-chips'),close=dlg.querySelector('.sp-x'),status=dlg.querySelector('.sp-status');
  let source=main,trigger=null,cat='',resetFrame=0;

  const card=(k,sel,i)=>{const [,t,d,b,a]=meta(k);
    return `<button type="button" class="sp-card${sel?' is-on':''}" data-scenario="${esc(k)}" aria-pressed="${sel}" style="--sa:${a};--i:${Math.min(i,14)}">${crest(b)}<span class="sp-card-t">${sel?'<span class="sp-on">Now loaded</span>':''}<strong>${esc(t)}</strong><span class="sp-card-d">${esc(d)}</span></span><span class="sp-card-go" aria-hidden="true">${sel?'✓':'→'}</span></button>`;};
  let target=0;
  const render=()=>{
    cancelAnimationFrame(resetFrame);results.style.overflowY='hidden';
    const q=input.value.trim().toLocaleLowerCase();
    const hit=k=>{const m=meta(k);return (!cat||m[0]===cat)&&(!q||`${k} ${m[1]} ${m[2]} ${CAT[m[0]]||''}`.toLocaleLowerCase().includes(q));};
    const shown=sorted.filter(hit);let n=0;
    list.innerHTML=cats.map(([id,label])=>{const ks=shown.filter(k=>meta(k)[0]===id);if(!ks.length)return '';
      return `<section class="sp-sec"><h3><span>${esc(label)}</span></h3><div class="sp-grid">${ks.map(k=>card(k,source.value===k,n++)).join('')}</div></section>`;}).join('');
    dlg.querySelector('.sp-empty').hidden=!!shown.length;
    status.textContent=`${shown.length} scenario${shown.length===1?'':'s'}`;
    chips.querySelectorAll('.sp-chip').forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.cat===cat)));
    results.scrollTop=0;
    const resume=()=>{results.style.overflowY='';if(target){results.scrollTop=target;target=0;}};
    // let a frame reach the compositor so an old touch fling cannot move a new result list
    if(dlg.open)resetFrame=requestAnimationFrame(()=>{results.scrollTop=0;resetFrame=requestAnimationFrame(()=>{results.scrollTop=0;resume();});});else resume();
  };

  const triggers=[];
  const liveKey=select=>{const p=select===main&&window.APP?.getS?.()?.preset;return p&&CUSTOM[p]&&!(p in LIB)?p:select.value;};
  const update=()=>triggers.forEach(({select,button,compact})=>{
    const k=liveKey(select);if(button.dataset.scenario===k)return;
    const [c,t,d,b,a]=meta(k);button.dataset.scenario=k;button.style.setProperty('--sa',a);
    button.innerHTML=compact
      ?`${crest(b)}<span class="sp-trig-t">${esc(t)}</span><span class="sp-trig-more" aria-hidden="true">${sorted.length} scenarios ▾</span>`
      :`<span class="sp-trig-main">${crest(b,true)}<span class="sp-card-t"><span class="sp-kick">${esc(CAT[c]||'Scenario')}</span><strong>${esc(t)}</strong><span class="sp-card-d">${esc(d)}</span></span></span><span class="sp-trig-foot"><span>Browse ${sorted.length} scenarios</span><span class="sp-arrow" aria-hidden="true">→</span></span>`;
    button.setAttribute('aria-label',`Scenario: ${t}. Choose another scenario`);
  });
  const viewport=()=>dlg.style.setProperty('--vh',(window.visualViewport?.height||window.innerHeight)+'px');
  const open=(select,button)=>{
    source=select;trigger=button;input.value='';cat='';viewport();
    document.documentElement.classList.add('scenario-open');dlg.showModal();
    // opening the list on a phone should not summon a keyboard or move the page
    (matchMedia('(hover:hover) and (pointer:fine)').matches?input:close).focus({preventScroll:true});
    render();
    const on=list.querySelector('.is-on'),sec=on?.closest('.sp-sec');
    if(sec&&sec!==list.firstElementChild)target=Math.max(0,sec.getBoundingClientRect().top-list.getBoundingClientRect().top);
  };
  const enhance=(select,compact)=>{
    if(!select)return;
    const button=document.createElement('button');button.type='button';button.className='sp-trig'+(compact?' compact':'');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',dlg.id);
    select.after(button);select.hidden=true;triggers.push({select,button,compact});
    button.addEventListener('click',()=>open(select,button));
    select.addEventListener('change',update);new MutationObserver(update).observe(select,{childList:true});
  };
  enhance(main,false);enhance($('frpre'),true);update();
  // the front page’s separate "Open" button is redundant once picking a card opens the sandbox
  const frGo=document.querySelector('#frquick [data-go="preset"]');if(frGo)frGo.classList.add('sp-hide');

  // picking a scenario runs it, and on a narrow screen the drawer gets out of the way of the count
  const reveal=()=>{const run=$('run');if(run)run.click();
    const sb=$('sandbox'),scrim=$('sbxscrim'),docked=matchMedia('(min-width:1500px)').matches;
    if(sb&&sb.dataset.open==='1'&&!docked&&scrim)setTimeout(()=>{scrim.click();const top=document.querySelector('.mast')||$('lede');if(top)top.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});},520);};
  const pick=k=>{
    const from=trigger;source.value=k;dlg.close();
    if(source===main){source.dispatchEvent(new Event('change',{bubbles:true}));update();
      if(from){from.classList.remove('sp-flash');void from.offsetWidth;from.classList.add('sp-flash');}
      reveal();}
    else{update();if(!frGo)return;frGo.click();
      // the front page opens the sandbox once the app is ready; run the scenario as soon as it has loaded
      const t0=Date.now(),iv=setInterval(()=>{if(main.value===k&&document.getElementById('front')?.hidden!==false){clearInterval(iv);reveal();}else if(Date.now()-t0>10000)clearInterval(iv);},120);}
  };
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',()=>{cancelAnimationFrame(resetFrame);results.style.overflowY='';document.documentElement.classList.remove('scenario-open');trigger?.focus({preventScroll:true});});
  dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close();}});
  chips.addEventListener('click',e=>{const c=e.target.closest('.sp-chip');if(!c)return;cat=c.dataset.cat;render();c.scrollIntoView({block:'nearest',inline:'nearest'});});
  let gesture=null,moved=false;
  results.addEventListener('pointerdown',e=>{gesture={id:e.pointerId,x:e.clientX,y:e.clientY};moved=false;},{passive:true});
  results.addEventListener('pointermove',e=>{if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10)moved=true;},{passive:true});
  dlg.addEventListener('click',e=>{
    if(e.target===dlg){dlg.close();return;}
    const c=e.target.closest('.sp-card');if(!c)return;if(moved&&e.detail>0){e.preventDefault();return;}
    pick(c.dataset.scenario);
  });
  input.addEventListener('input',render);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const c=list.querySelectorAll('.sp-card');if(c.length===1)c[0].click();else c[0]?.focus();}});
  // arrow keys move between cards
  list.addEventListener('keydown',e=>{if(!/^Arrow(Up|Down|Left|Right)$/.test(e.key))return;const cs=[...list.querySelectorAll('.sp-card')],i=cs.indexOf(document.activeElement);if(i<0)return;
    const cols=getComputedStyle(list.querySelector('.sp-grid')).gridTemplateColumns.split(' ').length;
    const n=e.key==='ArrowDown'?i+cols:e.key==='ArrowUp'?i-cols:e.key==='ArrowRight'?i+1:i-1;
    if(cs[n]){e.preventDefault();cs[n].focus();}});
  window.visualViewport?.addEventListener('resize',()=>{if(dlg.open)viewport();},{passive:true});
  window.addEventListener('resize',()=>{if(dlg.open)viewport();},{passive:true});
  const st=$('status');if(st)new MutationObserver(update).observe(st,{childList:true,characterData:true,subtree:true});
  window.SCENARIO_PICKER={update,title};
})();
