// Side panel: the election infobox and the list of prime ministers live in a drawer on the right, opened from two edge tabs, so the news report uses the whole width
(function(){
  const bar=document.createElement('div');bar.className='sptabs';bar.hidden=true;
  bar.innerHTML='<button type="button" data-sp="ib">Infobox</button><button type="button" data-sp="pm">Prime ministers</button>';
  const x=document.createElement('button');x.type='button';x.className='spclose';x.setAttribute('aria-label','Close side panel');x.textContent='×';x.hidden=true;
  document.body.append(bar,x);
  const set=v=>{document.body.classList.remove('sp-ib','sp-pm');if(v)document.body.classList.add('sp-'+v);
    bar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.sp===v?'true':'false'));x.hidden=!v;};
  bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;set(document.body.classList.contains('sp-'+b.dataset.sp)?'':b.dataset.sp);});
  x.addEventListener('click',()=>set(''));
  document.addEventListener('keydown',e=>{if(e.key==='Escape')set('');});
  const sync=()=>{const a=document.getElementById('article');if(!a)return;const hi=!!a.querySelector('.qf'),hp=!!a.querySelector('#pmlist');
    bar.hidden=!(hi||hp);bar.querySelector('[data-sp=ib]').hidden=!hi;bar.querySelector('[data-sp=pm]').hidden=!hp;
    if(!hi&&document.body.classList.contains('sp-ib'))set('');if(!hp&&document.body.classList.contains('sp-pm'))set('');};
  const a=document.getElementById('article');if(a)new MutationObserver(sync).observe(a,{childList:true,subtree:false});sync();set('');
})();
