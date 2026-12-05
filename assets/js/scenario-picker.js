// A shared scenario library. Native selects remain the source of truth for state and links.
(function(){
  const $=id=>document.getElementById(id),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const descriptions={
    'Current polls (baseline)':['The baseline','Today’s polls, sitting members and the current political landscape.','var(--ink)'],
    'Labor splits':['Party upheaval','Random lower-house Left and Right frontbenchers lead Progressive Labor and Democratic Labor on rival tickets.','var(--alp)'],
    'Coalition splits':['Party upheaval','Ley leads the Liberals and Littleproud leads the Nationals on separate tickets.','var(--coa)'],
    'Labor leadership spill mid-2027':['Party upheaval','Chalmers takes over Labor, with Hastie leading the Coalition into the contest.','var(--alp)'],
    'Liberal moderates fight back':['Party upheaval','A frontbench moderate leads the Liberals, while Sam Birrell takes the Nationals.','var(--coa)'],
    'One Nation implodes':['Party upheaval','Hanson retires, Joyce takes over and One Nation’s vote falls sharply.','var(--on)'],
    'One Nation and Coalition swap preferences':['Party upheaval','Tehan’s Liberals and Littleproud’s Nationals run separately amid a stronger One Nation preference deal.','var(--coa)'],
    "Turnbull's teal revolt":['Alliances & challengers','Turnbull leads a stronger community ticket as the Coalition splits and Pocock joins CSA.','var(--csa)'],
    'Greens–teal alliance':['Alliances & challengers','The Progressive–Community Alliance joins Greens and community tickets in a formal coalition.','var(--grn)'],
    'Teal wave 2.0':['Alliances & challengers','A sitting teal leads CSA, community candidates expand and Pocock joins the ticket.','var(--csa)'],
    'Greens breakthrough':['Alliances & challengers','A parliamentary Greens leader faces a random Labor Right frontbencher and Hastie’s Coalition.','var(--grn)'],
    'Minor party chaos':['Alliances & challengers','Different minor parties boom or slump each run, with large national and state swings.','var(--ind)'],
    'One Nation surge':['Alliances & challengers','A five-point One Nation lift, strongest among regional and working-class voters.','var(--on)'],
    'Coalition recovers':['The electoral tide','Frydenberg returns in Kooyong and leads a four-point Coalition recovery.','var(--coa)'],
    'Labor landslide':['The electoral tide','Labor wins the campaign while the One Nation surge runs into a ceiling.','var(--alp)'],
    'Labor slumps':['The electoral tide','Labor’s vote falls five points, lifting the Greens, One Nation and the Coalition.','var(--alp)'],
    'Hung parliament':['The electoral tide','A weaker Labor vote and a stronger crossbench put a majority further from reach.','var(--ind)'],
    'Cost-of-living election':['Voters & the economy','Mortgage pressure and household budgets shape where the vote moves.','var(--ink)'],
    'Recession hits':['Voters & the economy','A recession hits Labor, with One Nation and the Coalition picking up support.','var(--ink)'],
    'Tradie revolt':['Voters & the economy','A working-class swing away from Labor favours One Nation and the Coalition.','var(--on)'],
    'Bush revolt':['Voters & the economy','Ted O’Brien leads the Coalition as rural and mining communities shift.','var(--nat)'],
    'Multicultural backlash against Labor':['Voters & the economy','Support moves away from Labor in seats with larger multicultural communities.','var(--ink)'],
    'Polls badly wrong (wider uncertainty)':['Model stress tests','Wider polling uncertainty and more frequent surprises test the range of outcomes.','var(--ink)'],
    'Stress test: Victoria 2026 result nationwide':['Model stress tests','Apply the Victorian vote pattern nationwide and explore how the seat model responds.','var(--ink)'],
    'Early double dissolution':['Model stress tests','Bring the election forward and put all 76 Senate seats to the voters.','var(--ink)'],
    'Comeback election: every former leader runs':['Party upheaval','Bring the existing comeback candidates into the field together.','var(--ink)']
  };
  const meta=name=>descriptions[name]||(name.startsWith('Recreate ')?['Election replays','Recorded election patterns, period leaders and fitted seat adjustments.','var(--ink)']:['The electoral tide','Explore a different path to election night.','var(--ink)']);
  const main=$('preset');if(!main)return;
  const names=[...main.options].map(o=>o.value),categories=['All scenarios',...new Set(names.map(n=>meta(n)[0]))];
  const dlg=document.createElement('dialog');dlg.className='scenario-library';dlg.id='scenario-library';dlg.setAttribute('aria-labelledby','scenario-title');
  dlg.innerHTML=`<header class="scenario-head"><div><span class="scenario-eyebrow">The election, rewritten</span><h2 id="scenario-title">Choose a scenario</h2></div><button type="button" class="ghost scenario-close" aria-label="Close scenario library">×</button></header>
    <div class="scenario-tools"><label class="scenario-search"><span class="sr">Search scenarios</span><input type="search" placeholder="Search scenarios…" autocomplete="off" enterkeyhint="search"></label><label class="scenario-category"><span class="sr">Scenario category</span><select aria-label="Scenario category">${categories.map(n=>`<option>${esc(n)}</option>`).join('')}</select></label><div class="scenario-library-meta"><span class="scenario-count" role="status" aria-live="polite"></span><span>Select a scenario to use it</span></div></div>
    <div class="scenario-results" tabindex="0" role="region" aria-label="Available scenarios"><div class="scenario-grid"></div><p class="scenario-empty" hidden>No matching scenarios. Try another search or category.</p></div>`;
  document.body.appendChild(dlg);
  let source=main,trigger=null;
  const input=dlg.querySelector('input'),filter=dlg.querySelector('select'),grid=dlg.querySelector('.scenario-grid'),results=dlg.querySelector('.scenario-results'),close=dlg.querySelector('.scenario-close');
  let resetFrame=0;
  const render=()=>{
    cancelAnimationFrame(resetFrame);results.style.overflowY='hidden';results.style.setProperty('-webkit-overflow-scrolling','auto');
    const q=input.value.trim().toLocaleLowerCase(),category=filter.value,shown=names.filter(n=>(category===categories[0]||meta(n)[0]===category)&&`${n} ${meta(n).slice(0,2).join(' ')}`.toLocaleLowerCase().includes(q));
    grid.innerHTML=shown.map(n=>{const [cat,desc,color]=meta(n),selected=source.value===n;return `<button type="button" class="scenario-option${selected?' is-selected':''}" data-scenario="${esc(n)}" aria-pressed="${selected}" style="--scenario-accent:${color}"><span class="scenario-option-top">${esc(cat)}${selected?'<span class="scenario-selected">Selected</span>':''}</span><strong>${esc(n)}</strong><span class="scenario-description">${esc(desc)}</span><span class="scenario-option-arrow" aria-hidden="true">${selected?'✓':'→'}</span></button>`;}).join('');
    dlg.querySelector('.scenario-count').textContent=`${shown.length} scenario${shown.length===1?'':'s'}`;dlg.querySelector('.scenario-empty').hidden=!!shown.length;results.scrollTop=0;
    const resume=()=>{results.style.overflowY='';results.style.removeProperty('-webkit-overflow-scrolling');};
    // Let a frame reach the compositor so an old touch fling cannot move a new result list.
    if(dlg.open)resetFrame=requestAnimationFrame(()=>{results.scrollTop=0;resetFrame=requestAnimationFrame(()=>{resume();results.scrollTop=0;});});else resume();
  };
  const triggers=[];
  const update=()=>triggers.forEach(({select,button,compact})=>{
    const name=select.value;if(button.dataset.scenario===name)return;
    const [cat,desc,color]=meta(name);button.dataset.scenario=name;button.style.setProperty('--scenario-accent',color);
    button.innerHTML=compact?`<span>${esc(name)}</span><span aria-hidden="true">↗</span>`:`<span class="scenario-eyebrow">${esc(cat)}</span><strong>${esc(name)}</strong><span class="scenario-description">${esc(desc)}</span><span class="scenario-trigger-foot">Change scenario <span aria-hidden="true">→</span></span>`;
  });
  const viewport=()=>dlg.style.setProperty('--scenario-viewport-height',(window.visualViewport?.height||window.innerHeight)+'px');
  const enhance=(select,compact)=>{
    if(!select)return;
    const button=document.createElement('button');button.type='button';button.className='scenario-trigger'+(compact?' scenario-trigger-compact':'');button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',dlg.id);
    select.after(button);select.hidden=true;triggers.push({select,button,compact});
    button.addEventListener('click',()=>{
      source=select;trigger=button;input.value='';filter.value=categories[0];render();viewport();
      document.documentElement.classList.add('scenario-open');dlg.showModal();
      // Opening the list on a phone should not summon a keyboard or move the page.
      (matchMedia('(hover:hover) and (pointer:fine)').matches?input:close).focus({preventScroll:true});
      const selected=grid.querySelector('.is-selected');if(selected)results.scrollTop=selected.offsetTop<=16?0:selected.offsetTop-6;
    });
    select.addEventListener('change',update);new MutationObserver(update).observe(select,{childList:true});
  };
  enhance(main,false);enhance($('frpre'),true);update();
  close.addEventListener('click',()=>dlg.close());
  dlg.addEventListener('close',()=>{cancelAnimationFrame(resetFrame);results.style.overflowY='';results.style.removeProperty('-webkit-overflow-scrolling');document.documentElement.classList.remove('scenario-open');trigger?.focus({preventScroll:true});});
  dlg.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();dlg.close();}});
  let gesture=null,moved=false;
  results.addEventListener('pointerdown',e=>{gesture={id:e.pointerId,x:e.clientX,y:e.clientY};moved=false;},{passive:true});
  results.addEventListener('pointermove',e=>{if(gesture?.id===e.pointerId&&Math.hypot(e.clientX-gesture.x,e.clientY-gesture.y)>10)moved=true;},{passive:true});
  dlg.addEventListener('click',e=>{
    if(e.target===dlg){const r=dlg.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dlg.close();return;}
    const card=e.target.closest('.scenario-option');if(!card)return;if(moved&&e.detail>0){e.preventDefault();return;}
    source.value=card.dataset.scenario;source.dispatchEvent(new Event('change',{bubbles:true}));update();dlg.close();
  });
  input.addEventListener('input',render);filter.addEventListener('change',render);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(grid.childElementCount===1)grid.firstElementChild.click();}});
  window.visualViewport?.addEventListener('resize',()=>{if(dlg.open)viewport();},{passive:true});
  window.addEventListener('resize',()=>{if(dlg.open)viewport();},{passive:true});
  new MutationObserver(update).observe($('status'),{childList:true,characterData:true,subtree:true});
  window.SCENARIO_PICKER={update};
})();
