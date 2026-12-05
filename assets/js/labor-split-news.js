// XYZ News copy for the fictional Labor split, written against this run's declared count.
(function(root){
  root.LABOR_SPLIT_NEWS={render(o){
    const {counts:c,parties:P,right:g,seats,results,col,portrait,cabinet,incumbent,seatName,sub,hero,closest,swings,date,form}=o;
    const leftName=o.leftLeader||'Anthony Albanese',rightName=o.rightLeader||'Richard Marles',surname=name=>name.split(' ').at(-1);
    const rename=text=>text.replace(/Anthony Albanese/g,()=>leftName).replace(/Richard Marles/g,()=>rightName).replace(/\bAlbanese\b/g,()=>surname(leftName)).replace(/\bMarles\b/g,()=>surname(rightName));
    const left=c[0],right=c[g],combined=left+right,rank=P.map((_,i)=>i).filter(i=>c[i]).sort((a,b)=>c[b]-c[a]||a-b),top=rank[0],majority=c[top]>=76;
    const leader=j=>j===0?leftName:j===g?rightName:o.leader(j);
    const party=j=>P[j].n,seatCount=n=>`${n} seat${n===1?'':'s'}`,p=t=>`<p class="news-p">${t}</p>`;
    const paragraphs=a=>a.filter(Boolean).map(p).join('');
    const ownSeat=(name,j)=>{const i=seats.findIndex(s=>s.mem===name);return i<0?(o.leaderSeat?.(name,j)||null):{name:seats[i].n,held:results[i]===j,winner:party(results[i])};};
    const albo=ownSeat(leftName,0),marles=ownSeat(rightName,g);
    const lost=[albo&&!albo.held?`${surname(leftName)} loses ${albo.name}`:'',marles&&!marles.held?`${surname(rightName)} loses ${marles.name}`:''].filter(Boolean);
    let headline;
    if(majority){
      headline=top===1?`${leader(1)} wins ${c[1]>=90?'landslide':c[1]<=80?'slim majority':'majority'} after Labor split ends in defeat for both sides`:
        top===0?'Albanese wins majority for Progressive Labor after bitter split':
        top===g?'Marles wins majority as Democratic Labor overtakes its old party':
        `${leader(top)} wins majority as divided Labor loses its grip on power`;
    }else if(top===0){headline=left+c[2]>=76?'Albanese looks to Greens after split leaves Progressive Labor short':combined>=76?'Albanese leads hung parliament, but Marles holds the votes they need':'Progressive Labor finishes first as split leaves Albanese short of majority';}
    else if(top===g){headline=combined>=76?'Marles overtakes Albanese, but the two Labor parties need each other':'Democratic Labor finishes first as Marles faces crossbench talks';}
    else if(top===1){headline='Coalition finishes first as Labor split delivers hung parliament';}
    else{headline=`${party(top)} finishes first as Labor split redraws the election map`;}
    if(lost.length)headline+=` as ${lost.join(' and ')}`;
    const lead=majority?`${leader(top)} has won the election with ${seatCount(c[top])}, after a campaign in which Labor's former Left and Right fought under separate banners and put their old loyalties to the test.`:
      `Australia has elected a hung parliament after Labor's split, with ${party(top)} the largest party on ${seatCount(c[top])} and neither of the two successor parties able to govern alone.`;
    const numbers=`Anthony Albanese's Progressive Labor Party has won ${seatCount(left)} and Richard Marles's Democratic Labor Party ${seatCount(right)}. The Coalition has ${c[1]}, the Greens ${c[2]} and One Nation ${c[3]}. A party needs 76 seats for a majority.`;
    let talks;
    if(majority){talks=top===0?'Albanese can form a government without asking Marles for support. Whether the two parties can rebuild a working relationship will now matter more in the Senate than on the floor of the House.':
      top===g?'Democratic Labor can form a government in its own right. Democratic Labor no longer needs to settle the argument with Albanese before taking its program to Parliament.':
      'The two Labor parties face the Opposition benches separately. Their first task is to decide whether they can agree on a response to the new government, after spending the campaign trying to defeat each other.';}
    else if(form){talks=`The selected parliamentary arrangement puts ${leader(form.pm)} forward to lead ${party(form.pm)}, with ${seatCount(form.n)} ${form.n>=76?'available under that agreement':'towards the 76 needed'}. ${form.n>=76?'The partners would still need to settle a program and cabinet.':'Further support or abstentions would be needed before a government could take office.'}`;}
    else if(combined>=76){talks=`Together, the two Labor parties have ${seatCount(combined)}, enough to govern. Together is the difficult word. A confidence agreement would require Albanese and Marles to settle who becomes prime minister, what each party can promise its voters and how much of their old program survives.`;}
    else if(c[1]+right>=76){talks=`A Coalition–Democratic Labor agreement would have ${seatCount(c[1]+right)}, enough for a majority. That gives Marles a route to the negotiating table, although preferences exchanged during an election are no promise of a governing deal. Progressive Labor cannot assume its former colleagues will back it.`;}
    else if(left+c[2]+right>=76){talks=`Progressive Labor and Democratic Labor fall short on their own, but the Greens could take a three-party arrangement to ${seatCount(left+right+c[2])}. Climate policy and the price of a deal would be early tests, with the two Labor leaders also needing to settle which of them would lead it.`;}
    else{talks=`No agreement between the two Labor parties would be enough on its own: their ${seatCount(combined)} leave them ${76-combined} short. The crossbench will be heard, and the party with the most seats has no automatic right to govern.`;}
    const retain=j=>seats.map((s,i)=>({s,i})).filter(({s})=>s.inc==='ALP'&&incumbent(s)===j);
    const oldLeft=retain(0),oldRight=retain(g),kept=a=>a.filter(({i})=>results[i]===incumbent(seats[i])).length;
    const changing=seats.map((s,i)=>({s,i,w:results[i]})).filter(({s,i})=>s.inc==='ALP'&&results[i]!==incumbent(s));
    const crosses=changing.filter(({s,w})=>w===(incumbent(s)===0?g:0));
    const losses=changing.filter(({w})=>w!==0&&w!==g);
    const namedLosses=cabinet.filter(([name,,sn])=>!sn.startsWith('S:')&&seats.some((s,i)=>s.n===sn&&s.mem===name&&results[i]!==incumbent(s))).map(([name,,sn])=>`${name} in ${sn}`);
    const policy=`Progressive Labor took the former Left into the election under Albanese, with the party's unaligned MPs staying alongside it. Marles led the former Right into Democratic Labor. The names are new; many of the candidates, campaign workers and voters knew one another from the same branches.`;
    const contests=o.contests;
    const pref=`The parties ran against each other in ${contests} of the 150 electorates. Elsewhere, one Labor ticket carried the vote. In the contested seats, the sitting member kept the larger share of the old Labor primary vote, while city and regional voting patterns helped set the balance where neither side held the seat.`;
    const prefs=o.preferences;
    const percent=value=>Math.round(value*100)+' per cent';
    const flow=prefs?`The Greens preference setting put Progressive Labor ahead of Democratic Labor at ${percent(prefs.greensPlp)}; the Coalition setting put Democratic Labor ahead of Progressive Labor at ${percent(prefs.coalitionDlp)}. Progressive Labor's voters ranked the Greens ahead of the Coalition at ${percent(prefs.plpGreens)}, while Democratic Labor ranked the Coalition ahead of the Greens at ${percent(prefs.dlpCoalition)}. The two Labor tickets also exchanged preferences: ${percent(prefs.plpDlp)} from Progressive to Democratic Labor ahead of the Coalition, and ${percent(prefs.dlpPlp)} in the other direction. Those are pairwise settings; the surviving candidates determined each transfer in the count.`:`Greens preferences favoured Progressive Labor over Democratic Labor. Coalition preferences leaned the other way, towards Marles's party. Progressive Labor voters were more likely to rank the Greens ahead of the Coalition; Democratic Labor voters were more likely to rank the Coalition ahead of the Greens. Both Labor tickets still sent preferences to each other. How many arrived depended on which candidates survived the count.`;
    const transferred=crosses.length?`${seatCount(crosses.length)} passed directly from one Labor party to the other${crosses.length<=5?`: ${crosses.map(({s})=>s.n).join(', ')}`:'. '+crosses.slice(0,5).map(({s})=>s.n).join(', ')+' were among them'}. These were contests between former colleagues, with the old Labor vote no longer enough to keep the sitting member safe.`:
      'No sitting Labor electorate passed directly from one successor party to the other. In the seats that changed hands, the decisive beneficiary was outside the former Labor caucus.';
    const leaders=[[leftName,0,albo],[rightName,g,marles]].map(([name,j,seat])=>{
      const result=seat?(seat.held?`${name} has held ${seat.name} for ${party(j)}.`:`${name} has lost ${seat.name} to ${seat.winner}. A party leadership and a seat in Parliament are now two separate questions.`):`${name} leads ${party(j)}.`;
      let future=majority&&top===j?(seat?.held?'The result gives the party the numbers to form a government.':"His party has the numbers to govern, but it would need a parliamentary route back for its leader or choose someone who has won a seat."):
        c[j]===0?'The party has no House MPs. Its surviving senators, if any, would have to carry its parliamentary voice.':
        c[j]>=(j===0?right:left)?'They lead the larger of the two Labor parties. That strengthens their hand in any talks, without restoring the caucus that existed before the split.':
        'They lead the smaller of the two Labor parties. The result leaves their MPs to decide how much independence they can retain and what price they would put on an agreement.';
      return `<div class="mcard"><div class="mkick">${party(j)}</div><div class="mh">${name}</div><div class="ls-leader"><img src="${portrait(name)}" alt="${name}" style="border-bottom:4px solid ${col(j)}"><div>${p(result)}${p(future)}</div></div></div>`;
    }).join('');
    const senate=o.senate,sg=o.rightSenate,senLeft=senate.tot[0],senRight=senate.tot[sg];
    const senText=`Progressive Labor has ${senLeft} senators and Democratic Labor ${senRight}, including members whose terms continue. The sitting Labor senators split by their reported affiliations, and each new party contested its own ticket. ${senLeft+senRight>=39?'Together they have a Senate majority, provided they vote together.':`Together they have ${senLeft+senRight} of the 76 seats, so they still need votes from other parties to pass legislation.`}`;
    const senTransfers=`The Senate count used the same preference settings between the new parties, the Greens and the Coalition. Each ticket had to earn its own votes and survive its own exclusions; neither Labor party inherited all of the old ticket’s support.`;
    const vote=o.national;
    const voting=`Progressive Labor takes ${(vote[0]*100).toFixed(1)} per cent of first preferences and Democratic Labor ${(vote[g]*100).toFixed(1)} per cent. Their combined ${(100*(vote[0]+vote[g])).toFixed(1)} per cent did not arrive as a single bloc in the count: each party had to survive long enough to receive the other’s preferences.`;
    const inShort=[`${party(top)} wins ${seatCount(c[top])}${majority?', enough for a majority':'; Parliament is hung'}.`,`Progressive Labor wins ${left}; Democratic Labor wins ${right}.`,lost.length?lost.join('; ')+'.':`${leftName} leads Progressive Labor${albo?', '+(albo.held?'retaining':'losing')+' '+albo.name:''}; ${rightName} leads Democratic Labor${marles?', '+(marles.held?'retaining':'losing')+' '+marles.name:''}.`];
    const next=majority?`${leader(top)} will begin forming a ministry. ${top!==0&&top!==g?'Both Labor parties must decide how to organise themselves in Opposition.':'The other Labor party must decide how to deal with a government led by its former colleagues.'}`:
      'Party leaders will seek assurances on confidence and supply. An agreement between former colleagues would need to be negotiated; the split is still real even after the votes are counted.';
    const stateRows=o.states.map(st=>{const indices=seats.map((s,i)=>s.st===st?i:-1).filter(i=>i>=0),n=j=>indices.filter(i=>results[i]===j).length;return `<tr><th>${seatName(st)}</th><td>${n(0)}</td><td>${n(g)}</td><td>${n(1)}</td><td>${indices.length-n(0)-n(g)-n(1)}</td></tr>`;}).join('');
    const stateCard=`<div class="mcard sbcard"><div class="mkick">State by state</div><div class="mh">Where the two Labor parties won</div><div class="tablewrap"><table><thead><tr><th>State</th><th>Progressive</th><th>Democratic</th><th>Coalition</th><th>Others</th></tr></thead><tbody>${stateRows}</tbody></table></div></div>`;
    const note='This is a fictional split scenario. The new parties, contested seats, division of the Labor vote and preference settings are modelling judgements, not polling for these parties. Seat changes use the sitting MPs allocated between the two parties. For primary-vote swings, Progressive Labor is treated as Labor’s successor and is compared with the full 2025 Labor vote; Democratic Labor starts from zero.';
    const report=`<div class="news-in ls-report"><h3 class="news-h">${rename(headline)}</h3><p class="news-by">By elections analyst <b>Josh Kaur</b> and political correspondent <b>Priya Nair</b></p><span class="news-tag">Federal Election 2028</span><p class="news-time">Published <b>${date}</b></p>
      <div class="news-short"><h4 class="ns-h">In short:</h4><ul>${inShort.map(t=>`<li>${t}</li>`).join('')}</ul><h4 class="ns-h">What's next?</h4>${p(next)}</div>
      ${paragraphs([lead,rename(numbers),voting])}${hero}
      ${sub('The argument that became an election')}${paragraphs([rename(policy),pref])}
      ${sub('Two tickets, one old voting base')}${paragraphs([`Of the ${oldLeft.length} sitting Labor MPs who went with Progressive Labor, ${kept(oldLeft)} have held their seats for that party. Democratic Labor has retained ${kept(oldRight)} of the ${oldRight.length} sitting MPs who joined it.`,transferred,losses.length?`Candidates outside the two Labor parties took ${seatCount(losses.length)} from the old caucus. The split created opportunities, but the result in each electorate turned on its own primary vote and transfers.`:'The former Labor caucus has lost no seats to candidates outside the two successor parties.',namedLosses.length?`Among the former ministers defeated were ${namedLosses.join(', ')}. The two new party rooms will have fewer familiar faces when they meet.`:'Every sitting House member of the former cabinet has held their electorate for their new party.'])}
      ${sub('Where the preferences went')}${paragraphs([rename(flow)])}${closest}${swings}${stateCard}
      ${sub(rename('Albanese and Marles face different tests'))}<div class="ls-leaders">${leaders}</div>
      ${sub('Who can form a government?')}${paragraphs([rename(talks)])}
      <div class="mcard tlcard"><div class="mkick">The days ahead</div><div class="mh">What happens next</div><ol class="tl"><li><b>The count</b><span>The declared seat results establish the numbers each party takes into Parliament.</span></li><li><b>The party rooms</b><span>Progressive Labor and Democratic Labor meet separately to settle their leadership and negotiating positions.</span></li><li><b>${majority?'A new ministry':'Confidence and supply'}</b><span>${next}</span></li><li><b>The Senate</b><span>The government must find its votes across a chamber in which the old Labor ticket has also split.</span></li></ol></div>
      ${sub('The Senate has split too')}${paragraphs([senText,senTransfers])}
      <p class="news-note">${note} A simulated report; XYZ News and its reporters are fictional.</p></div>`;
    return report;
  }};
})(window);
