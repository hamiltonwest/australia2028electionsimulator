// The candidate card of anyone who is also a leader, for the beta. It is the same person in a smaller job, so the traits are the everyday kind:
// one strength and one weakness from the shared list every candidate uses, and nothing repeated from their leader card.
// Members who are not here already have a pair of their own in members.ts or nominees.ts.
import {effectWords,good as goodEffects,memberExtra,type Bad,type Good,type Play} from './memberEffects.ts'
import {members} from './members.ts'

export const candidateTraits:Record<string,[string,Good,string,Bad]>={
 // Sitting members whose old pair was generic, or too close to their leader card
 anthony_albanese:['Marrickville Regular','localUnity','National Spotlight','mediaOdds'],
 jim_chalmers:['Logan Local','localLocal','Treasury Hours','unityLoss'],
 tanya_plibersek:['Inner-City Regular','nearStamina','Cabinet Travel','heavyTravel'],
 richard_marles:['Geelong Supporter','nearStamina','Deputy PM’s Diary','heavyTravel'],
 chris_bowen:['Fairfield Fixture','forumMedia','Power Bill Backlash','localCrew'],
 mark_butler:['Port Adelaide Regular','localUnity','Cabinet Workload','mediaCost'],
 anika_wells:['Northside Neighbour','freshPP','Tight Margin','rivalOdds'],
 ed_husic:['Chifley Regular','nearStamina','Off the Front Bench','mediaDiary'],
 andrew_leigh:['Fun-Run Fixture','small','Academic Tone','supportLoss'],
 tim_wilson:['Bayside Campaigner','localUnity','Marginal Ground','large'],
 david_littleproud:['Former Nationals Leader','rivalCalm','Press Fatigue','unityLoss'],
 barnaby_joyce:['New England Name','farTravel','Off Script','mediaOdds'],
 zali_steggall:['Barrister’s Brief','forumSupport','New Party','mediaCrew'],
 katter_kennedy:['Longest-Serving Member','forumSupport','Off-the-Cuff Answers','rivalOdds'],
 julian_leeser:['Berowra Regular','localDiary','Legal Caution','rivalHeat'],
 kevin_hogan:['Shadow Assistant Treasurer','freshPP','Northern Rivers Roads','heavyTravel'],
 sam_birrell:['Shepparton Local','farTravel','Low Profile Nationally','mediaDiary'],
 darren_chester:['Gippsland Roads','farTravel','Press Commitments','mediaOdds'],
 andrew_hastie:['Canning Local','nearStamina','National Profile','localDrain'],
 // Labor leaders on loan as candidates
 stephen_conroy:['Branch Networker','localUnity','Faceless Man','supportLoss'],
 kristina_keneally:['Clear Communicator','mediaSafe','New to the Area','near'],
 daniel_andrews:['Mulgrave Doorstep','grassroots','Statewide Baggage','rivalHeat'],
 bill_shorten:['Picket-Line Regular','rivalShield','Zinger Trouble','mediaOdds'],
 stephen_smith:['Perth Statesman','venueMedia','Rusty Doorknocker','localDrain'],
 kevin_rudd:['Griffith Selfies','freshPP','Late-Night Edits','repeat'],
 annastacia_palaszczuk:['Inala Roots','pollStanding','State Record','rivalOdds'],
 mark_mcgowan:['Rockingham Regular','grassroots','Press Conference Fatigue','repeat'],
 penny_wong:['Committee Room Calm','rivalCalm','Doorstep Reserve','localDrain'],
 katy_gallagher:['Community Services Roots','forumSupport','Budget Week','mediaCost'],
 murray_watt:['Disaster Recovery','farTravel','Always on Call','near'],
 julia_gillard:['Education Reformer','rivalForum','Harsh Headlines','unityLoss'],
 wayne_swan:['Nambour High Boy','grassroots','Springsteen Economics','mediaDiary'],
 chris_minns:['Kogarah Neighbour','nearStamina','State Shift Work','heavyTravel'],
 peter_malinauskas:['Shop-Union Start','localUnity','Big Event Bills','large'],
 roger_cook:['Health Portfolio','forumSupport','Quiet Second','rivalHeat'],
 // Everyone on a Vault Legend, as a candidate. Kevin Rudd and Julia Gillard are above, with the Labor leaders.
 tony_abbott:['Queenscliff Lifesaver','nearStamina','Three-Word Slogans','supportLoss'],
 malcolm_turnbull:['Spycatcher Barrister','rivalForum','Long Explanations','small'],
 scott_morrison:['Tourism Ad Man','mediaSafe','Five Extra Portfolios','supportLoss'],
 bob_brown:['Bushwalkers’ Friend','farTravel','Timber Town Tension','rivalOdds'],
 paul_keating:['Bankstown Boy','rivalShield','Sharp Tongue','supportLoss'],
 john_howard:['Bennelong Regular','pollStanding','Lazarus Moment','rivalOdds'],
 gough_whitlam:['Werriwa Giant','forumSupport','Crash Through or Crash','repeat'],
 robert_menzies:['Kooyong Barrister','allMedia','Formal Manner','small'],
 bob_katter:['Kennedy Yarns','grassroots','Tangent Risk','mediaCost'],
 bob_hawke:['Everybody’s Mate','localUnity','Consensus Takes Time','repeat'],
 john_curtin:['Fremantle Journalist','mediaLocal','Long Rail Trips','heavyTravel'],
 ben_chifley:['Bathurst Home','localLocal','Gravel Voice','mediaOdds'],
 malcolm_fraser:['Wannon Grazier','large','Stiff Collar','supportLoss'],
 john_gorton:['Fighter Pilot','rivalCalm','Own Drummer','forum'],
 harold_holt:['Higgins Host','pollStanding','Hard Act to Follow','large'],
 john_mcewen:['Soldier Settler','grassroots','Stern Look','unityLoss'],
 doug_anthony:['Tweed Dairy Farmer','farTravel','City Press','mediaDiary'],
 tim_fischer:['Rapid Speaker','freshPP','Hard to Transcribe','mediaOdds'],
 joh_bjelke_petersen:['Kingaroy Peanut Farmer','small','Don’t You Worry About That','mediaCost'],
 don_chipp:['Hotham Maverick','freshPP','Small-Party Budget','large'],
 natasha_stott_despoja:['Campus Organiser','forumSupport','Upper-House Habits','large'],
 // Party leaders who are not running for a House seat
 pauline_hanson:['Fish and Chip Shop','venueLocal','Big-City Protests','supportLoss'],
 matt_canavan:['Rockhampton Office','farTravel','City Backlash','mediaOdds'],
 david_shoebridge:['Former State MP','forumSupport','Budget Estimates Manner','mediaDiary'],
 // Series leaders without a House seat. Each name is a job they held, a place they come from or a well-known moment.
 christine_milne:['High School Teacher','forumSupport','Fine-Print Answers','mediaOdds'],
 richard_di_natale:['Coburg Footballer','localUnity','Doctor’s Roster','mediaCost'],
 adam_bandt:['Workplace Lawyer','rivalForum','Inner-City Label','heavyTravel'],
 larissa_waters:['Baby in the Chamber','localMedia','Canadian Paperwork','rivalOdds'],
 sarah_hanson_young:['Student Union President','freshPP','Big-City Green','far'],
 nick_mckim:['Wilderness Guide','farTravel','Blunt Questions','mediaOdds'],
 mehreen_faruqi:['Lahore to Sydney','mixed','Protest Backlash','supportLoss'],
 penny_allman_payne:['Lawyer Turned Teacher','forumSupport','Little Known South','large'],
 steph_hodgins_may:['Potato Farm Kid','farLocal','New Name','mediaCost'],
 max_chandler_mather:['Renters’ Doorknocker','grassroots','CFMEU Rally Speech','mediaOdds'],
 malcolm_roberts:['Mining Engineer','farLocal','Seventy-Seven First Votes','supportLoss'],
 cory_bernardi:['National Rower','rivalShield','Walked from the Liberals','near'],
 mark_latham:['Liverpool Mayor','nearStamina','Party Switcher','repeat'],
 cathy_mcgowan:['Orange T-Shirts','localUnity','Shoestring Campaign','mediaCrew'],
 kerryn_phelps:['AMA President','freshPP','Wafer-Thin Win','rivalOdds'],
 simon_holmes_a_court:['Community Wind Farm','grassroots','Famous Surname','supportLoss'],
 michaelia_cash:['Perth Workplace Lawyer','rivalCalm','High Volume','unityLoss'],
 bridget_mckenzie:['Maths and PE Teacher','forumSupport','Flight Upgrade Row','heavyTravel'],
 jane_hume:['Superannuation Insider','mediaSafe','Booth Spies Remark','rivalOdds'],
 james_paterson:['Senator at Twenty-Eight','rivalCalm','Policy-Heavy Pitch','localDrain'],
 perin_davey:['Murray Irrigation Years','farTravel','Low City Profile','large'],
 jacinta_nampijinpa_price:['Alice Springs Councillor','farTravel','Front Bench Fallout','mediaCost'],
 peter_costello:['Dollar Sweets Barrister','rivalShield','The Smirk','localCrew'],
 julie_bishop:['Cherry Orchard Childhood','localUnity','Emoji Diplomacy','mediaOdds'],
 josh_frydenberg:['Tennis Circuit','nearStamina','Lost to a Teal','rivalOdds'],
 christopher_pyne:['Sturt at Twenty-Five','freshPP','Moderate Faction Label','heavyTravel'],
 keith_pitt:['Cane Farmer','grassroots','Vatican Posting','unityLoss'],
 mike_baird:['Investment Banker','mediaSafe','Council Mergers','localDrain'],
 gladys_berejiklian:['Metro Builder','pollStanding','Integrity Inquiry','supportLoss'],
 dominic_perrottet:['Toll Relief','farTravel','icare Questions','mediaCost'],
 john_barilaro:['Family Windows Business','localUnity','Koala Standoff','rivalOdds'],
 matt_kean:['Hornsby Local','nearStamina','Talkback Target','mediaCost'],
 dugald_saunders:['Dubbo Regular','farTravel','New to Canberra','unityLoss'],
 jeff_kennett:['Beyond Blue Founder','forumSupport','School Closures','small'],
 campbell_newman:['Clem7 Tunnel Mayor','pollStanding','VLAD Laws','supportLoss'],
 david_crisafulli:['Townsville TV Reporter','mediaSafe','Moved Seats South','near'],
 steven_marshall:['Space City Adelaide','rivalCalm','Ramping Queues','supportLoss'],
 peter_dutton:['Queensland Detective','rivalShield','Another Servo Visit','repeat'],
 sussan_ley:['Shearers’ Cook','farTravel','Gold Coast Apartment','mediaOdds'],
 john_anderson:['Long-Form Interviewer','forumSupport','Soft Spoken','rivalHeat'],
 mark_vaile:['Taree Auctioneer','rivalShield','Coal Company Chair','supportLoss'],
 warren_truss:['Kingaroy Shire Chair','grassroots','Few Soundbites','mediaCost'],
 jenny_mcallister:['Labor Environment Network','forumSupport','Estimates Regular','unityLoss'],
 anne_ruston:['Renmark Regular','farTravel','Home in the Riverland','near'],
 claire_chandler:['Huon Valley Raised','small','Blunt Interviews','localDrain'],
 sarah_henderson:['Law and Television','mediaSafe','Changed Chambers','localDrain'],
 andrew_bragg:['Geelong Cats Loyalist','nearStamina','Committee Reports','supportLoss'],
 james_mcgrath:['Booth Worker’s Friend','pollStanding','Party Machine','mediaCost'],
 dave_sharma:['Foreign Affairs Desk','freshPP','Wentworth Defeats','rivalOdds'],
 campaign_manager:['Behind the Scenes','localUnity','Camera Shy','mediaCost']
}
const betaGood:Partial<Record<Good,Good>>={
 localLocal:'localUnity',allLocal:'grassroots',forum:'forumSupport',far:'farTravel',
 near:'nearStamina',poll:'pollStanding',rival:'rivalShield',fresh:'freshPP',
 mediaMedia:'mediaSafe',venueMedia:'rivalCalm'
}
const betaBad:Partial<Record<Bad,Bad>>={
 mediaCrew:'unityLoss',forum:'supportLoss',far:'heavyTravel',
 mediaDiary:'mediaCost',localDiary:'localDrain',rival:'rivalHeat'
}
function pairFor(id:string):[string,Good,string,Bad]{
 if(Object.hasOwn(candidateTraits,id))return candidateTraits[id]
 const [,,g,up,b,down]=members[id as keyof typeof members]
 return [g,betaGood[up as Good]??(up as Good),b,betaBad[down as Bad]??(down as Bad)]
}
const has=(id?:string)=>!!id&&(Object.hasOwn(candidateTraits,id)||Object.hasOwn(members,id))
export {has as ownCandidate}
export const candidateWords=(id:string):[string,string,string,string]=>{const [g,good,b,bad]=pairFor(id);return [g,effectWords(good,false),b,effectWords(bad,true)]}
export function candidateEffect(id:string,p:Play){
 const [g,good,b,bad]=pairFor(id),x=memberExtra(good,bad,p)
 return {...x,on:[...(x.firedG?[g]:[]),...(x.firedB?[b]:[])]}
}
export const candidateNamed=(id?:string):readonly string[]=>id&&has(id)?(goodEffects[pairFor(id)[1]][3] as {cards?:readonly string[]}|undefined)?.cards??[]:[]
