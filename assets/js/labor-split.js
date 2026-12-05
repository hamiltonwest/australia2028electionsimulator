// Sandbox-only fictional Labor split. Dormant outside the Labor split scenario.
(function(root){
  const api={preferenceDefaults:{plpGreens:0.80,dlpCoalition:0.84,plpDlp:0.80,dlpPlp:0.46,greensPlp:0.90,coalitionDlp:0.80}};
  api.adjacent=(ids,left=0,right=api.group)=>{
    const ordered=ids.slice();if(!ordered.includes(left)||!ordered.includes(right))return ordered;
    ordered.splice(ordered.indexOf(right),1);ordered.splice(ordered.indexOf(left)+1,0,right);return ordered;
  };
  // PLP succeeds Labor for historical vote comparisons; DLP starts from zero.
  api.referencePrimaries=seat=>seat.b.slice();
  api.leaderPool=(d,fac,right)=>d.leaders.filter(l=>l.party==='Labor'&&(fac[l.name]==='LR')===right&&!l.vaultOnly&&!l.scenarioOnly);

  api.install=d=>{
    const g=d.groups.length,c=d.colG.length,sen=d.sen2,sg=sen.groups.length;
    api.group=g;api.column=c;api.senate=sg;d.laborColumn=c;
    api.original={party:{...d.groups[0]},cont:sen.cont.slice(),before:sen.before.slice()};
    d.groups.push({k:'dlp',ab:'DLP',n:'Democratic Labor',full:'Democratic Labor Party'});
    d.colG.push(g);d.colT.push(4);d.colRow.push(null);d.nat.push(0);
    ['prim25','last','current'].forEach(k=>d[k].push(0));
    d.seats.forEach(s=>['p','b','ct'].forEach(k=>s[k].push(0)));
    sen.groups.push({k:'DLP',n:'Democratic Labor',h:g,pos:0.1,ex:0.22});
    sen.base.forEach(row=>row.push(0));sen.nat.push(0);sen.cont.push(0);sen.before.push(0);
    sen.flows.forEach(row=>row.push(0));sen.flows.push(new Array(sg+1).fill(0));
    // Scenario-specific Senate flows are installed in adjustFlows, never on the baseline.
    const style=document.createElement('style');style.textContent=':root{--plp:#ef7d84;--dlp:#b3202a}:root.labor-split{--alp:var(--plp)}';document.head.appendChild(style);
  };
  api.options=(d,fac)=>({g:api.group,c:api.column,leftShift:0,rightShift:0,seats:d.seats.map(s=>{
    const right=fac[s.mem]==='LR',held=s.inc==='ALP';
    let hash=0;for(const ch of s.n)hash=(hash*31+ch.charCodeAt(0))>>>0;
    const both=hash%5<3||['Grayndler','Corio'].includes(s.n);
    const share=held?(right?0.72:0.28):s.rg==='Inner Metro'?0.35:s.rg==='Outer Metro'?0.62:0.57;
    return both?share:held?(right?1:0):(share>=0.5?1:0);
  })});
  api.apply=(on,d,fac,senators)=>{
    const g=api.group,sg=api.senate,sen=d.sen2;
    Object.assign(d.groups[0],on?{n:'Progressive Labor',full:'Progressive Labor Party'}:api.original.party);
    sen.groups[0].n=d.groups[0].n;
    sen.cont=api.original.cont.concat(0);sen.before=api.original.before.concat(0);
    senators.forEach(s=>{
      if(s.k==='DLP')s.k='ALP';
      if(on&&s.k==='ALP'&&fac[s.n]==='LR'){
        s.k='DLP';sen.before[0]--;sen.before[sg]++;
        if(s.term===2031){sen.cont[0]--;sen.cont[sg]++;}
      }
    });
    if(on){
      const right=d.seats.filter(s=>s.inc==='ALP'&&fac[s.mem]==='LR').length;
      d.current[0]-=right;d.current[g]=right;
    }
  };
  root.LABOR_SPLIT=api;
})(window);
