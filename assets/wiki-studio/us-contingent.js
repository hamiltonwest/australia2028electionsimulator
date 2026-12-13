/* Hidden Wikipedia Studio — contingent elections and extra infobox details for 1800, 1824 and 1836.
   Taken from the Wikipedia articles for those elections (December 2026): the House ballots of 1801 and
   1825, the Senate's 1837 vice-presidential vote, the "Alliance" row (1824, 1836) and the disputed
   Michigan electors of 1836. Keyed by election label; candidate arrays follow us-elections.js order. */
(function(){
'use strict';
const row = (name, pty, votes, o = {}) => Object.assign({name, pty:pty ? {party:pty, color:''} : null, votes:String(votes)}, o);
window.WS_US.contingent = {
  '1800': {office:'President', chamber:'House of Representatives', unit:'state delegations', winner:'Thomas Jefferson',
    note:'Jefferson and Aaron Burr tied in the Electoral College, so the outgoing Federalist-controlled House voted by state delegation. Thirty-five ballots left Jefferson one state short of the nine needed; on the 36th, Delaware, Maryland, South Carolina and Vermont withdrew their opposition and gave him ten states.',
    ballots:[
      {label:'1st–35th ballots', date:'February 11–17, 1801', total:'16', needed:'9', rows:[row('Thomas Jefferson', 'dr', 8), row('Aaron Burr', 'dr', 6), row('Divided', '', 2, {other:true})]},
      {label:'36th ballot', date:'February 17, 1801', total:'16', needed:'9', rows:[row('Thomas Jefferson', 'dr', 10, {win:true}), row('Aaron Burr', 'dr', 4), row('Blank', '', 2, {other:true})]}]},
  '1824': {office:'President', chamber:'House of Representatives', unit:'state delegations', winner:'John Quincy Adams',
    note:'No candidate had an electoral majority. Under the Twelfth Amendment the House chose among the top three, so Henry Clay (fourth) was eliminated. Each of the 24 state delegations cast one vote, and Adams won on the first ballot.',
    ballots:[{label:'First ballot', date:'February 9, 1825', total:'24', needed:'13', rows:[row('John Quincy Adams', 'dr', 13, {win:true}), row('Andrew Jackson', 'dr', 7), row('William H. Crawford', 'dr', 4)]}]},
  '1836': {office:'Vice President', chamber:'Senate', unit:'senators', winner:'Richard M. Johnson',
    note:'Virginia’s 23 electors, pledged to Van Buren, refused to vote for Richard Mentor Johnson and cast their vice-presidential votes for William Smith, leaving Johnson one electoral vote short. For the only time, the Senate decided the vice presidency, choosing Johnson over Francis Granger on the first ballot.',
    ballots:[{label:'First ballot', date:'February 8, 1837', total:'52', needed:'27', rows:[row('Richard M. Johnson', 'dem', 33, {win:true}), row('Francis Granger', 'whig', 16), row('Not voting', '', 3, {other:true})]}]}
};
window.WS_US.infoSeeds = {
  alliance: {'1824':['Jacksonian', 'Adams-Clay Republican', 'Old Republican', 'Adams-Clay Republican'], '1836':['', 'Anti-Masonic', '', '', 'Nullifier']},
  disputed: {'1836':[{evOv:'167', evDisp:'+3 disputed', carriedOv:'14', carDisp:'+1 disputed'}]}
};
})();
