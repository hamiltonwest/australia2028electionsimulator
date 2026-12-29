// The candidate card of anyone who is also a leader, for the beta. It is the same person in a smaller job, so the traits are the everyday kind:
// one strength and one weakness from the shared list every candidate uses, and nothing repeated from their leader card.
// Members who are not here already have a pair of their own in members.ts or nominees.ts.
import {effectWords,memberEffect,type Bad,type Good,type Play} from './memberEffects.ts'

export const candidateTraits:Record<string,[string,Good,string,Bad]>={
 // Sitting members whose old pair was generic, or too close to their leader card
 anthony_albanese:['Marrickville Regular','localCrew','National Spotlight','mediaOdds'],
 jim_chalmers:['Logan Local','localLocal','Treasury Hours','mediaCrew'],
 tanya_plibersek:['Inner-City Regular','localDiary','Cabinet Travel','far'],
 richard_marles:['Geelong Supporter','near','Deputy PM’s Diary','large'],
 chris_bowen:['Fairfield Fixture','forumMedia','Power Bill Backlash','localCrew'],
 mark_butler:['Port Adelaide Regular','localLocal','Cabinet Workload','mediaDiary'],
 anika_wells:['Northside Neighbour','fresh','Tight Margin','rivalOdds'],
 ed_husic:['Chifley Regular','near','Off the Front Bench','mediaDiary'],
 andrew_leigh:['Fun-Run Fixture','small','Academic Tone','forum'],
 tim_wilson:['Bayside Campaigner','localCrew','Marginal Ground','large'],
 david_littleproud:['Former Nationals Leader','venueMedia','Press Fatigue','mediaCrew'],
 barnaby_joyce:['New England Name','far','Off Script','mediaOdds'],
 zali_steggall:['Barrister’s Brief','forum','New Party','mediaCrew'],
 katter_kennedy:['Longest-Serving Member','forumLocal','Off-the-Cuff Answers','rivalOdds'],
 julian_leeser:['Berowra Regular','localDiary','Legal Caution','rival'],
 kevin_hogan:['Shadow Assistant Treasurer','mediaCrew','Northern Rivers Roads','large'],
 sam_birrell:['Shepparton Local','farLocal','Low Profile Nationally','mediaDiary'],
 darren_chester:['Gippsland Roads','far','Press Commitments','mediaOdds'],
 andrew_hastie:['Canning Local','near','National Profile','localCrew'],
 // Labor leaders on loan as candidates
 stephen_conroy:['Branch Networker','localCrew','Faceless Man','forum'],
 kristina_keneally:['Clear Communicator','mediaDiary','New to the Area','near'],
 daniel_andrews:['Mulgrave Doorstep','localDiary','Statewide Baggage','rival'],
 bill_shorten:['Picket-Line Regular','rivalLocal','Zinger Trouble','mediaOdds'],
 stephen_smith:['Perth Statesman','venueMedia','Rusty Doorknocker','localDiary'],
 kevin_rudd:['Griffith Selfies','localMedia','Late-Night Edits','repeat'],
 annastacia_palaszczuk:['Inala Roots','localLocal','State Record','rivalOdds'],
 mark_mcgowan:['Rockingham Regular','venueLocal','Press Conference Fatigue','repeat'],
 penny_wong:['Committee Room Calm','rivalMedia','Doorstep Reserve','localCrew'],
 katy_gallagher:['Community Services Roots','forumLocal','Budget Week','mediaDiary'],
 murray_watt:['Disaster Recovery','small','Always on Call','near'],
 julia_gillard:['Education Reformer','rivalForum','Harsh Headlines','mediaCrew'],
 wayne_swan:['Nambour High Boy','allLocal','Springsteen Economics','mediaDiary'],
 chris_minns:['Kogarah Neighbour','near','State Shift Work','far'],
 peter_malinauskas:['Shop-Union Start','localCrew','Big Event Bills','large'],
 roger_cook:['Health Portfolio','forum','Quiet Second','rival'],
 // Everyone on a Vault Legend, as a candidate. Kevin Rudd and Julia Gillard are above, with the Labor leaders.
 tony_abbott:['Queenscliff Lifesaver','near','Three-Word Slogans','forum'],
 malcolm_turnbull:['Spycatcher Barrister','rivalForum','Long Explanations','small'],
 scott_morrison:['Tourism Ad Man','mediaMedia','Five Extra Portfolios','large'],
 bob_brown:['Bushwalkers’ Friend','farLocal','Timber Town Tension','rivalOdds'],
 paul_keating:['Bankstown Boy','rival','Sharp Tongue','forum'],
 john_howard:['Bennelong Regular','localDiary','Lazarus Moment','rivalOdds'],
 gough_whitlam:['Werriwa Giant','forumMedia','Crash Through or Crash','repeat'],
 robert_menzies:['Kooyong Barrister','allMedia','Formal Manner','small'],
 bob_katter:['Kennedy Yarns','forumLocal','Tangent Risk','mediaDiary'],
 bob_hawke:['Everybody’s Mate','crewAny','Consensus Takes Time','repeat'],
 john_curtin:['Fremantle Journalist','mediaLocal','Long Rail Trips','far'],
 ben_chifley:['Bathurst Home','localLocal','Gravel Voice','mediaOdds'],
 malcolm_fraser:['Wannon Grazier','large','Stiff Collar','forum'],
 john_gorton:['Fighter Pilot','mediaMedia','Own Drummer','forum'],
 harold_holt:['Higgins Host','localLocal','Hard Act to Follow','large'],
 john_mcewen:['Soldier Settler','venueLocal','Stern Look','mediaCrew'],
 doug_anthony:['Tweed Dairy Farmer','far','City Press','mediaDiary'],
 tim_fischer:['Rapid Speaker','mixed','Hard to Transcribe','mediaOdds'],
 joh_bjelke_petersen:['Kingaroy Peanut Farmer','small','Don’t You Worry About That','mediaDiary'],
 don_chipp:['Hotham Maverick','fresh','Small-Party Budget','large'],
 natasha_stott_despoja:['Campus Organiser','forum','Upper-House Habits','large'],
 // Party leaders who are not running for a House seat
 pauline_hanson:['Fish and Chip Shop','venueLocal','Big-City Protests','large'],
 matt_canavan:['Rockhampton Office','near','City Backlash','mediaOdds'],
 david_shoebridge:['Former State MP','forum','Budget Estimates Manner','mediaDiary'],
 campaign_manager:['Behind the Scenes','localCrew','Camera Shy','mediaDiary']
}
const has=(id?:string)=>!!id&&Object.hasOwn(candidateTraits,id)
export {has as ownCandidate}
export const candidateWords=(id:string):[string,string,string,string]=>{const [g,good,b,bad]=candidateTraits[id];return [g,effectWords(good,false),b,effectWords(bad,true)]}
export function candidateEffect(id:string,p:Play){
 const [g,good,b,bad]=candidateTraits[id],[up]=memberEffect(good,undefined,p),[reach,odds]=memberEffect(good,bad,p)
 return {reach,odds,on:[...(up?[g]:[]),...(reach!==up||odds?[b]:[])]}
}
