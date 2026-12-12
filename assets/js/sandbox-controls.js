// Registered after the sandbox has created its party, event and demographic controls.
const sandboxEdits = (() => {
  let submitted, entries = [], sliders = [];
  const value = (state, path) => path.reduce((obj, key) => obj?.[key], state);
  const equal = (a,b) => JSON.stringify(a) === JSON.stringify(b);
  function restore(entry, source) {
    const path = entry.path, parent = value(S,path.slice(0,-1)), key = path.at(-1);
    const original = value(source,path);
    if (original === undefined) delete parent[key];
    else parent[key] = structuredClone(original);
  }
  function changed(source) {
    // Some candidate, seat-call and scenario fields exist only in imported scenarios.
    const rest = Object.keys({...source,...S}).filter(key => !entries.some(e => e.path[0] === key));
    const extra=[];
    for(const key of ['spec','cand','senD','cont']) {
      for(const child of Object.keys({...source[key],...S[key]})) {
        if(!entries.some(e=>e.path[0]===key && String(e.path[1])===child))
          extra.push({path:[key,child],label:child+' '+key,group:key==='senD'?'sen':key==='cont'?'coal':'cand'});
      }
    }
    return entries.concat(extra,rest.map(key => ({path:[key], label:({seatAdj:'Local seat adjustments',called:'Seat calls',retire:'Retirements',cand:'Seat candidates',form:'Government formation',pollBaseline:'Polling baseline'})[key] || key})))
      .filter(e => !equal(value(S,e.path), value(source,e.path)));
  }
  const TAB_GROUPS = { votes: ['prim'], parties: ['coal', 'ev', 'cand'], flows: ['pref', 'demo'], model: ['sen', 'unc', 'mod'] };
  function refresh() {
    if (!submitted) return;
    const changes = changed(submitted), baseline = changed(BASE);
    const badge = $('sbxbadge');
    badge.textContent = changes.length;
    badge.hidden = !changes.length;
    badge.setAttribute('aria-label', 'Review '+changes.length+' pending changes');
    const list = $('pending-list');
    if (!changes.length) $('pending-review').open = false;
    $('pending-review').hidden = !changes.length;
    list.replaceChildren();
    for (const entry of changes) {
      const row=document.createElement('li'), undo=document.createElement('button');
      const display = v => v === undefined ? 'Default' : entry.format ? entry.format(v) : typeof v === 'object' ? JSON.stringify(v) : String(v);
      row.append(entry.label+' · '+display(value(submitted,entry.path))+' → '+display(value(S,entry.path))+' ');
      undo.type='button'; undo.className='ghost'; undo.textContent='Undo';
      undo.setAttribute('aria-label','Undo '+entry.label);
      undo.onclick=()=>{restore(entry,submitted);sync();schedule();};
      row.append(undo); list.append(row);
    }
    document.querySelectorAll('[data-reset-group]').forEach(button=>{
      const n=baseline.filter(e=>e.group===button.dataset.resetGroup).length;
      if(button.closest('.ldall'))button.disabled=!n;else button.hidden=!n;
      const badge=button.closest('details').querySelector('summary .chg');
      if (badge) badge.textContent=n?n+' changed':'';
    });
    Object.entries(TAB_GROUPS).forEach(([tab, gs]) => {
      const el = document.querySelector(`[data-tab-n="${tab}"]`);
      if (!el) return;
      const n = baseline.filter(e => gs.includes(e.group)).length;
      el.textContent = n ? String(n) : '';
      el.hidden = !n;
    });
    const chgBtn = $('sbx-changed-only'), chgN = $('sbx-changed-n');
    if (chgBtn && chgN) {
      const total = baseline.filter(e => e.group && e.group !== 'ldr').length;
      chgN.textContent = String(total);
      chgBtn.hidden = !total;
      if (!total && chgBtn.getAttribute('aria-pressed') === 'true') chgBtn.setAttribute('aria-pressed', 'false');
    }
    if (window.__refreshSbxFilter) window.__refreshSbxFilter();
    for(const {entry,range,number,reset,factor,offset} of sliders) {
      if(document.activeElement!==number) number.value=+(Number(range.value)*factor+offset).toFixed(3);
      reset.hidden=equal(value(S,entry.path),value(BASE,entry.path));
    }
    return changes.length;
  }
  function init() {
    submitted=structuredClone(BASE);
    function add(id,path,label,group,format) {
      const input=id && $(id);
      if(!format && input?.tagName==='SELECT') {
        format=v=>Array.from(input.options).find(option=>option.value===String(v))?.textContent || String(v);
      }
      entries.push({id,path,label,group,format});
    }
    add('coalName',['coalName'],'Coalition party name','coal');
    add('laborName',['laborName'],'Labor party name','coal');
    add('cname',['cname'],'Community Strong party name','coal');
    add('cind',['cind'],'Community independents','coal');
    P.forEach((p,i)=>add('s'+i,['d',i],p.n+' primary','prim',v=>v+' pts'));
    LP.forEach((p,i)=>add('l'+i,['ldr',p],p+' leader','ldr'));
    add('lDlp',['ldr','DemocraticLabor'],'Democratic Labor leader','ldr');
    SPLIT_PREF_CONTROLS.forEach(([key,label])=>add('pf_'+key,['pf',key],label,'pref'));
    EV.forEach((e,i)=>add('e'+i,['ev',e.name],e.name,$('e'+i).closest('.grp').id.slice(2)));
    DATA.dfac.forEach((f,i)=>add('df_'+i,['dfac',i],f.n,'demo'));
    for(const k of Object.keys(CONT)) add('ct_'+k,['cont',k],((P.find(p=>p.ab===k)||{}).n||k)+' seats contested','coal');
    SSL.forEach(k=>add('ss_'+k,['senD',SK.indexOf(k)],k+' Senate swing','sen'));
    const lbl=id=>{const l=$(id).labels[0],s=l.querySelector('.sbx-lbl');return (s?s.textContent:l.firstChild.textContent).trim();};
    for(const [id,k] of [['pfOn','onCoa'],['pfGrn','grnAlp'],['pfInd','indAlp'],['pfLg','lg'],['pfMin','minorOn']]) add(id,['pf',k],lbl(id),'pref');
    for(const [id,k] of [['peOn','on'],['peGrn','grn'],['peInd','ind']]) add(id,['pErr',k],lbl(id),'unc');
    for(const [id,key,group] of [['coa','coaON','pref'],['split','split','coal'],['regf','regf','pref'],['dd','dd','sen'],['mrp','mrpW','mod'],['err','err','unc'],['lsd','localSd','unc'],['afpK','afpK','prim'],['senK','senK','sen'],['lateK','lateK','mod'],['big','big','unc'],['trials','trials','mod'],['dpre','dpre','demo'],['preset','preset','']]) add(id,[key],lbl(id),group);
    for(let i=0;i<2;i++) for(const [prefix,key,label] of [['df','f','measure'],['dp','party','party'],['da','amt','points']]) add(prefix+i,['demo',i,key],`Rule ${i+1} ${label}`,'demo');
    for(const x of SPEC.filter(x=>x.k==='h')) add(null,['spec',x.n],x.n+' candidacy','cand');
    for(const seat of new Set(SPEC.filter(x=>x.k!=='h').map(x=>x.s))) add(null,['cand',seat],seat+' candidate','cand');
    for(const group of document.querySelectorAll('.grp[id^="g-"]')) {
      const id=group.id.slice(2);
      if(!entries.some(e=>e.group===id))continue;
      const button=document.createElement('button');
      button.type='button';button.className='ghost reset-group';button.dataset.resetGroup=id;
      button.textContent='Reset this group';button.hidden=true;
      button.onclick=()=>{changed(BASE).filter(e=>e.group===id).forEach(e=>restore(e,BASE));if(id==='ldr')ldrCands();sync();schedule();};
      if(id==='ldr'){
        const row=document.createElement('div'),rn=document.createElement('button');
        row.className='ldall';rn.type='button';rn.className='ghost ldall-rn';rn.textContent='Randomise all';
        rn.onclick=()=>{LP.forEach((p,i)=>{if(p==='Australian Democrats')return;const sel=$('l'+i);if(!sel)return;
          const ok=[...sel.options].filter(o=>!o.hidden&&!o.disabled&&!/^No /.test(o.value));if(ok.length<2)return;
          let o;let n=0;do{o=ok[Math.floor(Math.random()*ok.length)];}while(o.value===sel.value&&++n<20);
          sel.value=o.value;sel.dispatchEvent(new Event('change',{bubbles:true}));});};
        button.hidden=false;button.disabled=true;row.append(button,rn);group.append(row);
      }else group.append(button);
    }
    for(const entry of entries) {
      const range=entry.id && $(entry.id);
      if(!range || range.type!=='range')continue;
      const percent=range.id.startsWith('pf_')||['mrp','big','coa','pfOn','pfGrn','pfInd','pfLg'].includes(range.id);
      const factor=percent?100:1,offset=range.id==='pfLg'?100*D.MC[0][1]/(D.MC[0][1]+D.MC[0][3]):0;
      const number=document.createElement('input'),reset=document.createElement('button'),tools=document.createElement('div');
      number.type='number';number.setAttribute('aria-label',entry.label+(percent?' (percent)':''));
      number.min=+(range.min*factor+offset).toFixed(3);number.max=+(range.max*factor+offset).toFixed(3);number.step=+(range.step*factor).toFixed(3);
      number.onchange=()=>{if(number.value!=='' && Number.isFinite(number.valueAsNumber)){range.value=(number.valueAsNumber-offset)/factor;range.dispatchEvent(new Event('input',{bubbles:true}));}number.value=+(range.value*factor+offset).toFixed(3);};
      reset.type='button';reset.textContent='↶';reset.title='Reset '+entry.label;reset.setAttribute('aria-label',reset.title);
      reset.onclick=()=>{restore(entry,BASE);sync();schedule();};
      tools.className='range-editor';
      const unit=t=>{const u=document.createElement('span');u.className='unit';u.textContent=t;u.setAttribute('aria-hidden','true');return u;};
      const pre=['err','lsd','senK','lateK','afpK','peOn','peGrn','peInd','pfMin'].includes(range.id)?'×':'',post=percent?'%':/^da\d$/.test(range.id)?'pts':'';
      if(pre)tools.append(unit(pre));tools.append(number);if(post)tools.append(unit(post));tools.append(reset);range.after(tools);
      range.closest('.ctl')?.classList.add('has-editor');
      sliders.push({entry,range,number,reset,factor,offset});
    }
  }
  return {init,refresh,submit:state=>{submitted=structuredClone(state);refresh();}};
})();
