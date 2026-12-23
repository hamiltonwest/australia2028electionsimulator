// Use the same order as the sandbox engine's government counters.
export function formation([a,c,g,o]){
 return a>=76?'la':c>=76?'ca':a+g>=76?'lg':c+o>=76?'co':'pending'
}

export function report(election,record){
 const {member,side,booth,deal,result:{local:l,votes,rows,tpp,names}}=election
 const {outcome,counts:[a,c,g,o],last,previous,tpp25,labor,coalition,pm}=record
 const party=code=>({COA:'the Coalition',ALP:'Labor',ON:'One Nation',GRN:'the Greens',IND:'an independent'}[code]||names[code]||code)
 const pct=v=>v.toFixed(2)+'%'
 const change=(now,then)=>now===then?'unchanged from 2025':Math.abs(now-then)+(now>then?' more':' fewer')+' than in 2025'
 const lead='The 2028 Australian federal election was held on Saturday, 29 April 2028, to elect members of the 49th Parliament of Australia. All 150 seats in the House of Representatives and 40 of the 76 seats in the Senate were contested.'
 const incumbent='The incumbent Australian Labor Party, led by Prime Minister '+labor
 const opposition='the Liberal–National Coalition, led by '+coalition
 const outcomeText={
  la:incumbent+', was returned for a third consecutive term, defeating '+opposition+'.',
  ca:'The Australian Labor Party government of '+labor+' was defeated by '+opposition+'. Labor had held office since 2022.',
  lg:incumbent+', formed a minority government with the support of the Greens on confidence and supply.',
  co:'The election resulted in a hung parliament. The Liberal–National Coalition, led by '+coalition+', formed a minority government with the support of One Nation on confidence and supply.',
  pending:'Neither Labor nor the Coalition secured the 76 seats required for a majority. The government of '+labor+' remained in office in a caretaker capacity while negotiations continued.'
 }[outcome]
 const majority=a===76||c===76?' The government won exactly the 76 seats required for a majority.':''
 const succession=outcome==='pending'?'':pm?' '+pm+(pm===labor?' continued as':' became')+' prime minister.':' The succession to the prime ministership remained unresolved.'
 const house='Labor won '+a+' seats, '+change(a,last[0])+'. The Coalition won '+c+', '+change(c,last[1])+'. Of the '+(150-a-c)+' seats won outside the two major groups, '+g+' went to the Greens and '+o+' to One Nation.'+majority+succession
 const swing=tpp-tpp25
 const vote='On first preferences, Labor received '+pct(votes.ALP||0)+' of the national vote and the Coalition received '+pct(votes.COA||0)+'. After the distribution of preferences, Labor recorded '+pct(tpp)+' of the national two-party-preferred vote'+(Math.abs(swing)<.005?', unchanged from 2025.':', a swing of '+Math.abs(swing).toFixed(2)+' percentage points towards '+(swing>0?'Labor':'the Coalition')+' since 2025.')+((a>=76&&tpp<50)||(c>=76&&tpp>50)?' The party grouping with a majority of seats received less than half of the two-party-preferred vote.':'')
 const closest=rows.reduce((x,y)=>x.margin<y.margin?x:y)
 const close='The closest contest was in '+closest.name+' ('+closest.state+'), where '+party(closest.winner)+' defeated '+party(closest.runner)+' by a margin of '+closest.margin.toFixed(2)+' percentage points.'
 const candidate=member||'The local candidate'
 const comparison=previous?.find(x=>x.code===l.winner)
 const delta=comparison&&previous.some(x=>x.code===l.runner)?50+l.margin-comparison.pct:0
 const local='In '+l.name+' ('+l.state+'), '+party(l.winner)+' defeated '+party(l.runner)+' with '+pct(50+l.margin)+' of the two-candidate-preferred vote, a margin of '+l.margin.toFixed(2)+' percentage points.'+(Math.abs(delta)>=.005?' The swing towards '+party(delta>0?l.winner:l.runner)+' was '+Math.abs(delta).toFixed(2)+' percentage points.':'')
 const action={open:'issued an open how-to-vote card',greens:'reached a preference agreement with the Greens',independent:'reached a preference agreement with an independent',onenation:'reached a preference agreement with One Nation',labor:'reached a preference agreement with Labor',coalition:'reached a preference agreement with the Coalition'}[deal]
 const personal=candidate+(l.winner===side?' won the seat':l.runner===side?' was defeated in the final count':' was eliminated before the final two')+' after receiving '+pct(l.primary[side]||0)+' of first preferences.'+(action?' During the campaign, '+candidate+' '+action+'.':'')+(booth?' The strongest polling booth for '+candidate+' after preferences was '+booth.replace(' · ',' at ')+'.':'')
 return [lead+' '+outcomeText,house,vote,close,local,personal]
}
