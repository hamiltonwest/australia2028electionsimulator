// Side panel: the election infobox and the list of prime ministers live in a drawer on the right, opened from two edge tabs, so the news report uses the whole width
(function(){
  const bar=document.createElement('div');bar.className='sptabs';bar.hidden=true;
  bar.innerHTML='<button type="button" data-sp="ib"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="2" y="2" width="12" height="12" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.4"/><path d="M2 5.5h12M6.5 5.5v8.5" stroke="currentColor" stroke-width="1.3"/></svg><span>Infobox</span></button><button type="button" data-sp="pm"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 4.5h10M3 8h10M3 11.5h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><circle cx="12.5" cy="11.5" r="1.2" fill="currentColor"/></svg><span>Prime ministers</span></button>';
  const x=document.createElement('button');x.type='button';x.className='spclose';x.setAttribute('aria-label','Close side panel');x.textContent='×';x.hidden=true;
  document.body.append(bar,x);
  const tc=document.querySelector('meta[name="theme-color"]');
  const isDark=()=>{const dt=document.documentElement.dataset.theme;return dt==='dark'||(!dt&&!!(window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches));};
  const syncTc=v=>{if(!tc)return;const d=isDark();tc.setAttribute('content',v?(d?'#1f2326':'#ffffff'):(d?'#15130f':'#f4efe4'));};
  const set=v=>{document.body.classList.remove('sp-ib','sp-pm');if(v)document.body.classList.add('sp-'+v);
    syncTc(v);
    bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sp===v?'true':'false'));x.hidden=!v;};
  window.addEventListener('themechange',()=>syncTc(document.body.classList.contains('sp-ib')?'ib':document.body.classList.contains('sp-pm')?'pm':''));
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(document.body.classList.contains('sp-'+b.dataset.sp)?'':b.dataset.sp);});
  x.addEventListener('click',()=>set(''));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set('');});
  const sync=()=>{const a=document.getElementById('article');if(!a)return;const hi=!!a.querySelector('.qf'),hp=!!a.querySelector('#pmlist');
    bar.hidden=!(hi||hp);bar.querySelector('[data-sp=ib]').hidden=!hi;bar.querySelector('[data-sp=pm]').hidden=!hp;
    if(!hi&&document.body.classList.contains('sp-ib'))set('');if(!hp&&document.body.classList.contains('sp-pm'))set('');};
  const a=document.getElementById('article');if(a)new MutationObserver(sync).observe(a,{childList:true,subtree:false});sync();set('');
})();
