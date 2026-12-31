import {speakAll} from './sides.ts'
import {atRival} from './hand.ts'
import {nominees,type Nominee} from './nominees.ts'
import {leaders,type Leader} from './calendar.ts'
import type {TurnResult} from './cardRun.ts'
import {classifyTurn,turnTotal} from './verdict.ts'
import {pts} from './trail.ts'

export type DispatchScene='hall'|'studio'|'station'|'street'|'contest'|'hq'

export type TurnStory={
 headline:string
 subhead:string
 scene:DispatchScene
 sceneLabel:string
}

export function surnameOf(fullName:string):string{
 if(fullName.endsWith('Stott Despoja'))return 'Stott Despoja'
 const parts=fullName.trim().split(/\s+/)
 return parts.at(-1)||fullName
}

function pickScene(entry:TurnResult):{scene:DispatchScene,sceneLabel:string}{
 const [v,d]=entry.cards
 if(d.tag==='rest'||v.id==='hq'||v.id==='office'||d.id==='letters')return {scene:'hq',sceneLabel:'Campaign office'}
 if(v.id==='platform'||d.id==='commute')return {scene:'station',sceneLabel:'Commuter station'}
 if(d.tag==='media'||v.id==='tv'||v.id==='studio')return {scene:'studio',sceneLabel:'Broadcast desk'}
 if(atRival(v)||v.tag==='contest')return {scene:'contest',sceneLabel:'Contested stop'}
 if(v.id==='hall'||d.id==='forum'||d.id==='listen'||d.id==='rally')return {scene:'hall',sceneLabel:'Community hall'}
 return {scene:'street',sceneLabel:'Local streetfront'}
}

export const turnStory=(entry:TurnResult,seat:string,nominee?:Nominee,leader?:Leader)=>speakAll(laborStory(entry,seat,nominee,leader),seat)
function laborStory(entry:TurnResult,seat:string,nominee?:Nominee,leader?:Leader):TurnStory{
 const [v,d,c]=entry.cards
 const {assessment:a,success,delta}=entry
 const name=nominee?nominees[nominee].name:'Ali France'
 const surname=surnameOf(name)
 const leaderName=leader?leaders[leader].name:''
 const venue=v.name.replace(/ (Pre-Poll|Booth)$/,'')
 const crewLower=c.name.toLowerCase()
 const total=turnTotal(entry)
 const verdict=classifyTurn(entry)
 const {scene,sceneLabel}=pickScene(entry)
 const commitmentDelta=entry.finish-entry.start-delta

 if(!success){
  if(d.id==='radio'){
   return {
    scene,sceneLabel,
    headline:'Radio Interview Descends Into Chaos',
    subhead:`A bruising live exchange out of ${venue} cut across ${name}’s pitch and handed the opposition an unexpected opening in ${seat}.`
   }
  }
  if(d.id==='callin'){
   return {
    scene,sceneLabel,
    headline:`Talkback Switchboard Turns on ${surname}`,
    subhead:`Pointed caller questions during the ${venue} broadcast left Labor on the back foot across ${seat}.`
   }
  }
  if(d.id==='night'){
   return {
    scene,sceneLabel,
    headline:'Late-Night Debate Unravels Under Studio Lights',
    subhead:`A sharp on-air counter-attack caught ${name} off guard in ${venue}, blunting Labor’s momentum in ${seat}.`
   }
  }
  if(d.id==='policy'){
   return {
    scene,sceneLabel,
    headline:'Policy Launch Buckles Under Press Scrutiny',
    subhead:`Journalists in ${venue} seized on unanswered details, turning ${name}’s planned announcement into an awkward retreat.`
   }
  }
  if(d.id==='post'){
   return {
    scene,sceneLabel,
    headline:'Social Media Clip Backfires Overnight',
    subhead:`An ill-judged post from ${venue} drew swift local criticism and gave rival campaigners fresh material in ${seat}.`
   }
  }
  if(d.id==='photo'){
   return {
    scene,sceneLabel,
    headline:`Staged Photo Stop Misfires in ${venue}`,
    subhead:`An awkward street exchange overshadowed the planned cameras and cost ${name} ground across ${seat}.`
   }
  }
  return {
   scene,sceneLabel,
   headline:`Contested ${venue} Stop Spills Into Disarray`,
   subhead:`Taking on hostile turf without enough cover backfired on ${name}, handing the opposition the evening headline in ${seat}.`
  }
 }

 if(entry.commitment&&commitmentDelta<0){
  return {
   scene,sceneLabel,
   headline:`Broken Hearing Pledge Follows ${surname} Into ${venue}`,
   subhead:`Failing to convene a promised community forum on ${entry.commitment} frustrated local organisers and dented Labor’s standing in ${seat}.`
  }
 }

 if(d.tag==='rest'){
  return {
   scene,sceneLabel,
   headline:total>=0?`${surname} Regroups Behind Closed Doors in ${venue}`:`Quiet Day in ${venue} Cedes the Microphone`,
   subhead:`${name} stepped off the public trail to conserve stamina for coming stops while rivals worked ${seat} ${a.covered?'under watch':'unopposed'}.`
  }
 }

 if(a.pair.name&&total>=2){
  if(a.pair.name==='Packed Hall'){
   return {
    scene,sceneLabel,
    headline:`${surname} Draws Record Crowd at ${venue} Forum`,
    subhead:`A packed community hall and an organised ${crewLower} operation have given Labor renewed momentum in ${seat}.`
   }
  }
  if(a.pair.name==='Taking the Fight to Them'){
   return {
    scene,sceneLabel,
    headline:`${surname} Steals the Spotlight on Rival Turf in ${venue}`,
    subhead:`Volunteers packed out ${venue} for a lively forum, blunting the opposition’s visit and swinging local undecideds in ${seat}.`
   }
  }
  if(a.pair.name==='Morning Rush'){
   return {
    scene,sceneLabel,
    headline:`Commuters Rally Around ${surname} at ${venue} Station`,
    subhead:`Early platform greetings backed by ${crewLower} support turned the morning peak into clear gains across ${seat}.`
   }
  }
  if(a.pair.name==='National Audience'){
   return {
    scene,sceneLabel,
    headline:`${surname} Commands the Studio Stage From ${venue}`,
    subhead:`A composed late-night debate performance and disciplined ${crewLower} follow-through lifted Labor’s standing across ${seat}.`
   }
  }
  if(a.pair.name==='Front Page'){
   return {
    scene,sceneLabel,
    headline:`Sharp ${venue} Appearance Claims the Local Front Page`,
    subhead:`Crisp camera work and a focused local message earned ${name} standout coverage across ${seat}.`
   }
  }
  if(a.pair.name==='Inbox Cleared'){
   return {
    scene,sceneLabel,
    headline:`Constituency Mail Drive Wins Quiet Praise in ${venue}`,
    subhead:`Personal replies to local residents reinforced ${name}’s reputation for practical representation in ${seat}.`
   }
  }
  if(a.pair.name==='Prime Time'){
   return {
    scene,sceneLabel,
    headline:`Disciplined Media Blitz Cuts Through From ${venue}`,
    subhead:`Coordinated studio messaging and ${crewLower} support carried ${name}’s pitch into households right across ${seat}.`
   }
  }
  if(a.pair.name==='Retail Politics'){
   return {
    scene,sceneLabel,
    headline:`${surname}’s Ground Game Builds Momentum in ${venue}`,
    subhead:`Face-to-face campaigning and a well-drilled ${crewLower} effort delivered steady persuasion across ${seat}.`
   }
  }
 }

 if(entry.commitment&&commitmentDelta>0&&total>=2){
  return {
   scene,sceneLabel,
   headline:`${surname} Delivers Promised Hearing in ${venue}`,
   subhead:`Honouring the pledge on ${entry.commitment} with ${crewLower} backing strengthened local trust across ${seat}.`
  }
 }

 if(verdict.rank>=2){
  if(d.tag==='media'){
   return {
    scene,sceneLabel,
    headline:`${surname} Cuts Through on Air From ${venue}`,
    subhead:`Aassured answers during ${d.name.toLowerCase()} and ${crewLower} follow-up gave Labor a clear lift across ${seat}.`.replace('Aassured','Assured')
   }
  }
  return {
   scene,sceneLabel,
   headline:`Strong Turnout Lifts ${surname} in ${venue}`,
   subhead:`${d.name} alongside ${crewLower} connected cleanly with local concerns${leaderName?`, backed by ${leaderName}’s national line`:''} in ${seat}.`
  }
 }

 if(verdict.rank===1){
  return {
   scene,sceneLabel,
   headline:`${surname} Edges Ahead After ${venue} ${d.name}`,
   subhead:`Measured ${d.name.toLowerCase()} work and ${crewLower} support chipped away at undecided voters in ${seat}.`
  }
 }

 if(verdict.rank===0){
  return {
   scene,sceneLabel,
   headline:`Even Contest Holds the Line in ${venue}`,
   subhead:`${name}’s ${d.name.toLowerCase()} kept Labor visible in ${venue}, matching rival activity without shifting the wider race in ${seat}.`
  }
 }

 if(a.repeat){
  return {
   scene,sceneLabel,
   headline:`Familiar Pitch Loses Steam in ${venue}`,
   subhead:`Repeating ${d.name.toLowerCase()} drew diminishing returns while rival campaigners pressed their advantage across ${seat}.`
  }
 }

 return {
  scene,sceneLabel,
  headline:`Rival Pressure Overshadows ${venue} ${d.name}`,
  subhead:`${a.covered?'A fierce contest at the stop':'An unopposed rival push elsewhere in the seat'} blunted ${name}’s ${d.name.toLowerCase()} in ${seat}.`
 }
}

export type ConsequenceDelta={
 dir:'up'|'down'|'note'
 label:string
 value?:string
}

export type PressConsequence={
 headline:string
 stamp:string
 stampTone:'good'|'bad'|'pledge'|'info'
 summary:string
 deltas:ConsequenceDelta[]
 commitmentNote?:string
}

const pressCopy:Record<string,{
 topic:string
 pledgeHeadline:string
 pledgeSummary:string
 winHeadline:string
 winSummary:string
 lossHeadline:string
 lossSummary:string
 briefHeadline:string
 briefSummary:string
}>={
 CAMP_ECON_02:{
  topic:'Cost-of-living credibility',
  pledgeHeadline:'Shoppers Invited to Grocery Price Hearing',
  pledgeSummary:'Local families welcome the chance to put supermarket bills on the record, provided you convene the promised forum next turn.',
  winHeadline:'Supermarket Attack Lands on Local Radio',
  winSummary:'Your challenge to grocery chain margins strikes a chord with commuters and puts the opposition on the defensive.',
  lossHeadline:'Grocery Pricing Figures Unravel on Air',
  lossSummary:'umbling over margin statistics gives retail lobbyists and the opposition an easy rebuttal on the evening news.'.replace('umbling','Stumbling'),
  briefHeadline:'Receipts Gathered Behind Closed Doors',
  briefSummary:'Quietly compiling checkout evidence builds campaign reserves, though ceding tonight’s bulletin costs immediate support.'
 },
 CAMP_HOUS_02:{
  topic:'Housing & tenant trust',
  pledgeHeadline:'Renters’ Forum Locked Into the Diary',
  pledgeSummary:'Tenant advocates pause their criticism and start mobilising attendees — now they expect a genuine hearing next turn.',
  winHeadline:'Lease Reform Pitch Resonates With Renters',
  winSummary:'Calling for stronger lease protections reassures middle-suburb tenants and lifts Labor’s standing with younger voters.',
  lossHeadline:'Housing Interview Sparks Landlord Backlash',
  lossSummary:'An unconvincing explanation of lease rules alienates both renters and property owners across the electorate.',
  briefHeadline:'Private Housing Brief Sent Upstairs',
  briefSummary:'Feeding local rental data to the national team banks political capital, but voters notice your absence from tonight’s debate.'
 },
 CAMP_HLTH_01:{
  topic:'Local health credibility',
  pledgeHeadline:'Patients Promised an Open Clinic Hearing',
  pledgeSummary:'Nurses and local families accept your invitation to testify, creating a high-profile deadline for next turn.',
  winHeadline:'Clinic Demand Wins Backing From Patients',
  winSummary:'Pressing publicly for urgent-care relief reassures households worried about emergency waiting times and GP gap fees.',
  lossHeadline:'Health Funding Exchange Backfires Live',
  lossSummary:'Pressed on hospital ramping responsibilities, the interview bogs down in blame-shifting and costs local goodwill.',
  briefHeadline:'Patient Cases Referred to Committee',
  briefSummary:'Methodical casework earns internal party credit for later redraws while your opponent claims the evening health story.'
 },
 CAMP_CRIS_01:{
  topic:'Emergency response leadership',
  pledgeHeadline:'Community Recovery Meeting Announced',
  pledgeSummary:'Flood-affected residents look to next turn’s recovery forum for practical answers on cleanup and insurance.',
  winHeadline:'Televised Relief Appeal Rallies the Electorate',
  winSummary:'A decisive call for immediate disaster assistance projects calm authority as recovery crews take the field.',
  lossHeadline:'Live Flood Broadcast Draws Angry Pushback',
  lossSummary:'Residents stranded by floodwaters criticise the televised appearance as premature politicking during an emergency.',
  briefHeadline:'Campaign Paused to Organise Relief Supplies',
  briefSummary:'Stepping away from the cameras to coordinate practical supplies banks political goodwill at a modest polling cost.'
 },
 CAMP_IR_01:{
  topic:'Workplace & commuter appeal',
  pledgeHeadline:'Employers and Workers Called to Roundtable',
  pledgeSummary:'Both union delegates and small-business owners agree to attend — making next turn’s forum a test of delivery.',
  winHeadline:'Flexible Work Defence Cuts Through on Talkback',
  winSummary:'Backing legal work-from-home protections wins warm calls from suburban commuters tired of long daily journeys.',
  lossHeadline:'Talkback Clash Alienates Small Business',
  lossSummary:'Traders and CBD employers push back fiercely on air, framing the workplace answer as out of touch with local firms.',
  briefHeadline:'Industrial Brief Kept Within Party Channels',
  briefSummary:'Consulting quietly preserves party unity and adds political power, while your rival dominates the daytime coverage.'
 },
 CAMP_B2_01:{
  topic:'Infrastructure & insurance credibility',
  pledgeHeadline:'Commuter and Flood Forum Put on Notice',
  pledgeSummary:'Suburban rail users and flood-hit homeowners sign up to quiz you directly at next turn’s community hearing.',
  winHeadline:'Rail and Insurance Push Wins Commuter Backing',
  winSummary:'Demanding fairer transport investment ahead of 2032 connects cleanly with frustrated outer-suburban motorists.',
  lossHeadline:'Olympics Costings Trip Up Radio Pitch',
  lossSummary:'Unable to name where the extra rail dollars come from, the interview turns into a story about unfunded promises.',
  briefHeadline:'Project Figures Requested in Private',
  briefSummary:'Checking the transport numbers privately earns campaign leverage, though your rival takes a free run at congestion.'
 }
}

import {betaStoryById} from './betaNews.ts'

const storyCopy=(id:string)=>{
 const c=pressCopy[id]
 if(c)return c
 const b=betaStoryById[id]
 if(!b)return undefined
 return {
  topic:b.title,
  pledgeHeadline:b.title+': Forum Promised',
  pledgeSummary:b.stories[0],
  winHeadline:b.title+': Strong Local Response',
  winSummary:b.stories[1],
  lossHeadline:b.title+': Interview Backfires',
  lossSummary:'A shaky media exchange hands your rival an opening on '+b.title.toLowerCase()+'.',
  briefHeadline:b.title+': Tactical Response',
  briefSummary:b.stories[2]
 }
}
/** The headline each answer can lead to. The gamble has two. */
export const tomorrow=(id:string)=>{const c=storyCopy(id);return c?[[c.pledgeHeadline],[c.winHeadline,c.lossHeadline],[c.briefHeadline]]:[[],[],[]]}
export const pressConsequence=(response:NonNullable<TurnResult['response']>,seat:string)=>speakAll(laborConsequence(response,seat),seat)
function laborConsequence(response:NonNullable<TurnResult['response']>,seat:string):PressConsequence{
 const {card,option,effect,power,success}=response
 const copy=storyCopy(card.id)??{
  topic:'Campaign credibility',
  pledgeHeadline:'Public Hearing Promised to Voters',
  pledgeSummary:'Organisers expect a community forum or listening session next turn.',
  winHeadline:'Media Appearance Wins Undecided Voters',
  winSummary:'A confident answer strengthens your campaign across the electorate.',
  lossHeadline:'Press Exchange Hands Rivals an Opening',
  lossSummary:'A shaky answer costs support across the electorate.',
  briefHeadline:'Private Briefing Banks Campaign Capital',
  briefSummary:'Stepping back from the cameras trades immediate visibility for political power.'
 }

 if(option===0){
  return {
   headline:copy.pledgeHeadline,
   stamp:'COMMITMENT · DUE NEXT TURN',
   stampTone:'pledge',
   summary:copy.pledgeSummary,
   deltas:[
    {dir:'up',label:seat+' Labor primary if delivered',value:'+0.09 pts'},
    {dir:'note',label:`Immediate ${seat} polling`,value:'0.00 pts'},
    {dir:'down',label:'Exposure if broken next turn',value:'−0.28 pts'}
   ],
   commitmentNote:`Play Community Forum or Listening Session next turn to honour “${card.title}” (+0.09 pts). Breaking your word costs −0.28 pts.`
  }
 }

 if(option===1){
  const won=Boolean(success)
  return {
   headline:won?copy.winHeadline:copy.lossHeadline,
   stamp:`${won?'SUCCESS':'BACKLASH'} · ${card.odds}% CHECK`,
   stampTone:won?'good':'bad',
   summary:won?copy.winSummary:copy.lossSummary,
   deltas:[
    {dir:won?'up':'down',label:`${seat} Labor primary`,value:pts(effect)+' pts'}
   ]
  }
 }

 return {
  headline:copy.briefHeadline,
  stamp:'QUIET BRIEFING · RESOURCES BANKED',
  stampTone:'info',
  summary:copy.briefSummary,
  deltas:[
   {dir:'up',label:'Political power (redraw reserve)',value:'+'+power},
   {dir:'down',label:`${seat} Labor primary`,value:pts(effect)+' pts'}
  ]
 }
}
