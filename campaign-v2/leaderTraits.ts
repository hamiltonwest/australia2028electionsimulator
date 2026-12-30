// Every leader's own pair, for the beta. The words are built from the same entry the game reads, so a card can't say one thing and do another.
// Each strength and weakness comes from the leader's public record: their job, their style or a well-known moment. Nothing private.
// The 18 leaders found with a Vault Legend have a slightly stronger strength. Mark Latham has two weaknesses and no strength. The same person's candidate card has its own, simpler pair in candidateTraits.ts.
import {atRival,isForum,type Card} from './hand.ts'
import type {Stop} from './memberEffects.ts'

export type Scene={v:Card,d:Card,c:Card,repeat:boolean,area?:Stop,/** One-based day. */turn?:number,/** The Diary fits today's issue. */issue?:boolean,/** Standing where you are going. */held?:number,unity?:number}
type Test=(p:Scene)=>boolean
const tag=(c:Card)=>c.meeting?'':c.tag,L=(c:Card)=>tag(c)==='local',M=(c:Card)=>tag(c)==='media',plan=(p:Scene)=>p.v.cost+p.d.cost+(p.c.meeting?0:p.c.cost)
const venue=(id:string):Test=>p=>p.v.id===id,diary=(id:string):Test=>p=>p.d.id===id,crew=(id:string):Test=>p=>!p.c.meeting&&p.c.id===id
/** What a trait looks for. The words read as the start of a sentence. */
export const scenes={
 // One card. It is always in this leader's deck.
 market:['A Shopping Strip stop',venue('market')],home:['A Friendly Crowd stop',venue('home')],swing:['A Marginal Area stop',venue('swing')],hostile:['A Hostile Turf stop',venue('hostile')],studio:['A Local Studio stop',venue('studio')],platform:['A Station stop',venue('platform')],hall:['A Town Hall stop',venue('hall')],tv:['A TV Studio stop',venue('tv')],road:['A Road Trip',venue('road')],office:['An Office stop',venue('office')],
 radio:['Morning Radio',diary('radio')],rally:['A Marathon Rally',diary('rally')],walk:['A Street Walk',diary('walk')],post:['A Social Post',diary('post')],policy:['A Policy Launch',diary('policy')],doors:['Doorknocking',diary('doors')],listen:['A Listening Session',diary('listen')],forum:['A Community Forum',diary('forum')],commute:['Station Greetings',diary('commute')],callin:['Talkback Calls',diary('callin')],night:['A TV Debate',diary('night')],letters:['Reply to Residents',diary('letters')],photo:['A Photo Opportunity',diary('photo')],
 leaflet:['A Letterbox Run',crew('leaflet')],volunteers:['Your Volunteers',crew('volunteers')],media:['Media Advisers',crew('media')],blitz:['Full Mobilisation',crew('blitz')],research:['The Research Desk',crew('research')],phones:['A Phone Bank',crew('phones')],press:['A Press Delegation',crew('press')],union:['Union Organisers',crew('union')],camera:['A Camera Operator',crew('camera')],drivers:['Volunteer Drivers',crew('drivers')],digital:['The Digital Team',crew('digital')],mentors:['Branch Mentors',crew('mentors')],
 // Kinds of card and plan
 localDiary:['A Local Diary',p=>L(p.d)],mediaDiary:['A Media Diary',p=>M(p.d)],localCrew:['A Local Crew',p=>L(p.c)],mediaCrew:['A Media Crew',p=>M(p.c)],localStop:['A Local stop',p=>L(p.v)],mediaStop:['A Media stop',p=>M(p.v)],
 LL:['A Local Diary with a Local Crew',p=>L(p.d)&&L(p.c)],LM:['A Local Diary with a Media Crew',p=>L(p.d)&&M(p.c)],ML:['A Media Diary with a Local Crew',p=>M(p.d)&&L(p.c)],MM:['A Media Diary with a Media Crew',p=>M(p.d)&&M(p.c)],
 VL:['A Local stop with a Local Diary',p=>L(p.v)&&L(p.d)],VM:['A Media stop with a Media Diary',p=>M(p.v)&&M(p.d)],LVM:['A Local stop with a Media Diary',p=>L(p.v)&&M(p.d)],MVL:['A Media stop with a Local Diary',p=>M(p.v)&&L(p.d)],
 allLocal:['A plan of three Local cards',p=>L(p.v)&&L(p.d)&&L(p.c)],anyMedia:['A plan with any Media card',p=>M(p.v)||M(p.d)||M(p.c)],noMedia:['A plan with no Media cards',p=>!M(p.v)&&!M(p.d)&&!M(p.c)],allMedia:['A plan of three Media cards',p=>M(p.v)&&M(p.d)&&M(p.c)],mixed:['A plan mixing Local and Media',p=>[p.v,p.d,p.c].some(L)&&[p.v,p.d,p.c].some(M)],
 hearing:['A Forum or Listening Session',p=>isForum(p.d)],hearingL:['A hearing with a Local Crew',p=>isForum(p.d)&&L(p.c)],hearingM:['A hearing with a Media Crew',p=>isForum(p.d)&&M(p.c)],
 cheap:['A plan of cards costing 6 or less',p=>plan(p)<=6],dear:['A plan of cards costing 10 or more',p=>plan(p)>=10],cheapDiary:['A Diary costing 2 or less',p=>p.d.cost<=2&&p.d.tag!=='rest'],bigDiary:['A Diary costing 4 or more',p=>p.d.cost>=4],cheapCrew:['A Crew costing 2 or less',p=>!p.c.meeting&&p.c.cost<=2&&p.c.tag!=='rest'],bigCrew:['A Crew costing 4 or more',p=>!p.c.meeting&&p.c.cost>=4],cheapStop:['A stop costing 2 or less',p=>p.v.cost<=2&&p.v.tag!=='rest'],bigStop:['A stop costing 4 or more',p=>p.v.cost>=4],
 // Where
 rival:['Your rival’s stop',p=>atRival(p.v)],rivalL:['Your rival’s stop with a Local Diary',p=>atRival(p.v)&&L(p.d)],rivalM:['Your rival’s stop with a Media Diary',p=>atRival(p.v)&&M(p.d)],rivalH:['A hearing at your rival’s stop',p=>atRival(p.v)&&isForum(p.d)],away:['A stop away from your rival',p=>!atRival(p.v)],
 large:['A stop in a large area',p=>p.area?.size==='large'],medium:['A stop in a medium area',p=>p.area?.size==='medium'],small:['A stop in a small area',p=>p.area?.size==='small'],near:['A stop near your office',p=>!!p.area?.near],far:['A stop that costs travel',p=>!!p.area&&!p.area.near],farL:['A Local Diary far from your office',p=>!!p.area&&!p.area.near&&L(p.d)],farM:['A Media Diary far from your office',p=>!!p.area&&!p.area.near&&M(p.d)],nearM:['A Media Diary near your office',p=>!!p.area?.near&&M(p.d)],nearL:['A Local Diary near your office',p=>!!p.area?.near&&L(p.d)],
 poll:['A polling place',p=>!!p.v.poll],held:['A place where you hold Standing',p=>(p.held??0)>0],strong:['A place where you hold 2 or more Standing',p=>(p.held??0)>=2],bare:['A place where you hold no Standing',p=>!!p.area&&!p.held],
 // When
 early:['In the first week, plans',p=>(p.turn??1)<=7],middle:['In the second week, plans',p=>(p.turn??1)>7&&(p.turn??1)<=14],late:['In the last week, plans',p=>(p.turn??1)>14],weekend:['On weekends, plans',p=>(p.turn??1)%7<=1],weekday:['A weekday Media Diary',p=>(p.turn??1)%7>1&&M(p.d)],
 issue:['A Diary on today’s issue',p=>!!p.issue],offIssue:['A Diary off today’s issue',p=>!p.issue&&p.d.tag!=='rest'],repeat:['Repeating yesterday’s Diary',p=>p.repeat],change:['A Diary you didn’t play yesterday',p=>!p.repeat&&p.d.tag!=='rest'],united:['At 55% Unity or more, plans',p=>(p.unity??50)>=55],split:['Under 45% Unity, plans',p=>(p.unity??50)<45]
} satisfies Record<string,[string,Test]>
export type SceneId=keyof typeof scenes
/** Reach, stamina, odds and beta campaign levers on the success check. */
export type Pays={
 r?:number,s?:number,o?:number,
 sup?:number,uni?:number,pp?:number,stand?:number,
 freeTravel?:boolean,rival?:number,shield?:number,
 noRepeat?:boolean,onIssue?:boolean,early?:number
}
type Half=[name:string,when:SceneId,pays:Pays,cards?:readonly string[]]
const r=(n:number):Pays=>({r:n}),s=(n:number,more:Pays={}):Pays=>({s:n,...more}),o=(n:number,more:Pays={}):Pays=>({o:n,...more})
export const leaderTraits:Record<string,[Half,Half]>={
 // Labor
 anthony_albanese:[['Safe Hands','cheap',{r:4,uni:4,shield:10}],['Third-Term Itch','repeat',{r:-6,uni:-5}]],
 jim_chalmers:[['Budget Night','policy',{s:1,r:5,pp:5}],['Cost-of-Living Squeeze','market',{r:-6,sup:-4}]],
 tanya_plibersek:[['Voice of Inner Sydney','hearingL',{r:6,sup:5},['forum','listen']],['Mining-State Backlash','farM',{r:-5,sup:-4}]],
 chris_bowen:[['Charts at the Press Club','MM',{r:5,pp:5},['press','policy']],['The $275 Promise','doors',{r:-6,sup:-4}]],
 richard_marles:[['Defence White Paper','rivalM',{r:6,rival:-12},['night','policy']],['AUKUS Backlash','press',{s:-1,sup:-5}]],
 tony_burke:[['Same Job, Same Pay','union',{s:1,uni:5,pp:4}],['Canberra Bubble','small',{r:-3,sup:-3}]],
 mark_butler:[['Bulk-Billing Boost','listen',{r:7,sup:6}],['Quiet Achiever','rally',{r:-6,uni:-4}]],
 jason_clare:[['Cabramatta Kid','change',{r:3,sup:4}],['Next in Line','rivalM',{o:-10,uni:-4}]],
 clare_oneil:[['Help to Buy','platform',{r:7,sup:5}],['1.2 Million Homes','home',{r:-5,sup:-4}]],
 anika_wells:[['Road to Brisbane 2032','photo',{r:6,early:10}],['Social Media Ban Grilling','night',{o:-10,sup:-4}]],
 madeleine_king:[['Friend of the Pilbara','bigStop',{r:5,pp:4}],['Eastern-States Blind Spot','nearM',{r:-4,sup:-3}]],
 ed_husic:[['Straight Talker','LM',{r:5,sup:4}],['Off Message','offIssue',{r:-3,uni:-4}]],
 stephen_conroy:[['Factional Heavyweight','united',{r:3,uni:5,pp:4}],['Internet Filter Fight','digital',{r:-7,sup:-4}]],
 kristina_keneally:[['Former NSW Premier','LVM',{r:5,early:10}],['Parachuted into Fowler','doors',{r:-5,uni:-4}]],
 daniel_andrews:[['Big Build Rail','platform',{s:1,r:6,stand:1}],['Lockdown Legacy','weekend',{r:-3,sup:-4}]],
 bill_shorten:[['AWU Organiser','union',{r:7,uni:6}],['The Unlosable Election','late',{r:-3,sup:-5}]],
 stephen_smith:[['High Commissioner','hall',{r:7,shield:8}],['Out of the Game','post',{r:-5,pp:-3}]],
 kevin_rudd:[['Kevin 07','post',{r:9,early:12,pp:4}],['Micromanager','bigCrew',{r:-5,uni:-5}]],
 annastacia_palaszczuk:[['Queenslander!','weekend',{r:5,stand:1}],['Federal Novice','tv',{o:-8,sup:-4}]],
 mark_mcgowan:[['Hard Border Hero','held',{r:4,stand:1,shield:8}],['Unknown Over East','large',{r:-3,sup:-3}]],
 penny_wong:[['Forensic Calm','mediaDiary',{o:12,shield:8}],['Senate Estimates Stare','walk',{r:-5,sup:-4}]],
 katy_gallagher:[['Razor Gang','cheapDiary',{r:4,pp:5}],['Canberra Insider','road',{r:-6,sup:-4}]],
 andrew_leigh:[['ANU Economist','research',{r:8,pp:5}],['Long Answers','bigDiary',{r:-4,sup:-3}]],
 michelle_rowland:[['Greenway Grafter','medium',{r:4,stand:1}],['Gambling Ads Delay','media',{r:-5,sup:-4}]],
 murray_watt:[['Mr Fix-It','split',{r:6,uni:6}],['Live Sheep Export Ban','farL',{r:-4,sup:-4}]],
 julia_gillard:[['Seventeen-Day Deal','late',{r:5,pp:6,uni:4}],['Carbon Tax Talkback','radio',{r:-6,sup:-5}]],
 wayne_swan:[['GFC Stimulus','VL',{r:4,pp:5}],['The Surplus That Wasn’t','commute',{r:-6,o:-6}]],
 chris_minns:[['Build More Homes','doors',{s:1,r:5,sup:4}],['Train Strike Fallout','platform',{r:-6,uni:-4}]],
 peter_malinauskas:[['Gather Round','rally',{s:1,r:5,sup:5}],['Famous in Adelaide','far',{r:-4,sup:-3}]],
 roger_cook:[['Made in WA','bigCrew',{r:6,pp:5}],['McGowan’s Shadow','early',{r:-3,uni:-4}]],
 // Labor, True Believers
 kristy_mcbain:[['Bega Valley Mayor','road',{r:7,freeTravel:true}],['735 Votes','swing',{o:-8,r:-3}]],
 matt_keogh:[['Law Society President','forum',{r:7,shield:6}],['West Coast Hours','night',{r:-5,s:-1}]],
 andrew_giles:[['Tampa Case Lawyer','hostile',{r:6,o:8}],['High Court Ruling','issue',{r:-3,sup:-5}]],
 daniel_mulino:[['Yale Economist','research',{r:7,pp:5}],['The Fine Print','post',{r:-5,sup:-3}]],
 sam_rae:[['Labor State Secretary','blitz',{r:7,uni:6}],['Fresh to the Front Bench','tv',{r:-5,uni:-4}]],
 jenny_mcallister:[['National President','phones',{r:7,uni:5}],['NDIS Overhaul','listen',{r:-6,sup:-4}]],
 julian_hill:[['Youngest Mayor','digital',{r:7,sup:5}],['Says What He Thinks','press',{r:-5,uni:-4}]],
 rebecca_white:[['Known All Over Tasmania','small',{r:6,stand:1}],['Three Tries at Premier','strong',{r:-4,sup:-4}]],
 andrew_charlton:[['GFC Adviser','cheapCrew',{r:4,pp:4}],['New to Parramatta','walk',{r:-6,sup:-3}]],
 libby_coker:[['Great Ocean Road','drivers',{r:7,freeTravel:true}],['Torquay to Geelong','far',{r:-5,sup:-3}]],
 ali_france:[['Giant Killer','rival',{r:6,sup:4}],['Third Time Lucky','early',{r:-4,o:-6}]],
 sally_sitou:[['Family Story','home',{r:7,sup:5}],['Burwood to Drummoyne','medium',{r:-3,uni:-3}]],
 dan_repacholi:[['Five-Time Olympian','strong',{r:5,uni:5}],['Coal and Climate','policy',{r:-6,sup:-4}]],
 // Liberal, Broad Church
 anne_ruston:[['Riverland Roses','farL',{r:6,sup:5}],['Cashless Debit Card','hall',{r:-5,sup:-4}]],
 claire_chandler:[['Risk Adviser','weekday',{r:5,shield:6}],['Estimates Night Shift','home',{r:-5,uni:-3}]],
 melissa_mcintosh:[['Community Housing','localStop',{r:4,sup:4}],['Preselection Scare','mentors',{r:-5,uni:-4}]],
 sarah_henderson:[['Reporter’s Notebook','tv',{r:8,pp:4}],['Lost Corangamite','nearL',{r:-4,sup:-4}]],
 andrew_bragg:[['How to Fix Super','LM',{r:4,pp:4}],['Party Room Moderate','united',{o:-6,uni:-4}]],
 phillip_thompson:[['Townsville Veteran','bare',{r:3,stand:1}],['Off the Cuff','callin',{o:-8,r:-4}]],
 aaron_violi:[['The AI Portfolio','post',{r:8,pp:4}],['Casey by a Whisker','poll',{r:-3,o:-5}]],
 james_mcgrath:[['Campaign Director','middle',{r:5,uni:5}],['Backroom Reputation','camera',{r:-5,sup:-4}]],
 angie_bell:[['Saxophone Solo','weekend',{r:4,sup:5}],['Gold Coast Traffic','commute',{r:-5,s:-1}]],
 simon_kennedy:[['McKinsey Partner','cheapStop',{r:4,pp:4}],['New to the Shire','near',{r:-2,sup:-3}]],
 dave_sharma:[['Ambassador at 37','press',{r:8,o:6}],['Lost Wentworth','VL',{r:-3,sup:-4}]],
 ben_small:[['Ship’s Officer','bigStop',{r:4,freeTravel:true}],['Long Haul from Bunbury','road',{r:-6,s:-1}]],
 mary_aldred:[['Franchise Council Boss','market',{r:8,sup:4}],['Took On the Incumbent','held',{r:-2,uni:-4}]],
 // Liberal
 angus_taylor:[['Prices at the Checkout','market',{r:9,sup:6}],['Teals and One Nation','LM',{r:-4,uni:-5}]],
 andrew_hastie:[['SAS Captain','rivalM',{r:8,o:10},['night','press']],['Parade-Ground Manner','listen',{r:-5,sup:-4}]],
 julian_leeser:[['Resigned on Principle','hearingM',{r:7,sup:5},['forum','listen']],['Too Polite','hostile',{o:-10,rival:3}]],
 gladys_berejiklian:[['The 11 am Presser','repeat',{s:1,r:8,noRepeat:true}],['Shock Resignation','late',{o:-6,sup:-6}]],
 tim_wilson:[['Goldstein Comeback','swing',{r:7,stand:1}],['Teal Turf War','rivalL',{o:-10,sup:-4}]],
 jacinta_nampijinpa_price:[['Straight from Alice','far',{r:5,freeTravel:true}],['Voice Debate Scars','hearing',{r:-5,uni:-4}]],
 ted_obrien:[['Seven Nuclear Sites','policy',{r:7,pp:5}],['Show Us the Costings','studio',{r:-6,sup:-5}]],
 matt_kean:[['Renewables Roadmap','MVL',{r:6,sup:5}],['Blue on Blue','split',{r:-4,uni:-5}]],
 peter_costello:[['Back in Surplus','bigDiary',{r:5,pp:6}],['Never Challenged','united',{r:-3,uni:-4}]],
 alex_hawke:[['Numbers Man','volunteers',{s:1,r:4,uni:5}],['Preselection Wars','mentors',{r:-6,uni:-5}]],
 julie_bishop:[['The Death Stare','press',{r:7,rival:-4,o:6}],['Eleven Votes','split',{o:-10,uni:-5}]],
 david_crisafulli:[['Adult Crime, Adult Time','issue',{r:5,rival:-4}],['Not in the Plan','night',{r:-6,sup:-4}]],
 jane_hume:[['Breakfast TV Regular','studio',{r:9,early:10}],['Work-from-Home Row','volunteers',{r:-5,uni:-4}]],
 dan_tehan:[['Western District Local','letters',{r:7,stand:1}],['Low Profile','camera',{r:-6,sup:-3}]],
 jeff_kennett:[['You’ve Been Jeffed','hostile',{r:7,early:10}],['jeff.com.au','digital',{r:-6,sup:-4}]],
 mike_baird:[['Manly Surfer','home',{r:6,sup:5}],['Greyhound Backflip','allMedia',{r:-5,sup:-5}]],
 michaelia_cash:[['High-Vis Regular','rivalH',{r:8,rival:-4},['forum','listen']],['Whiteboard Incident','photo',{r:-6,sup:-4}]],
 josh_frydenberg:[['JobKeeper Treasurer','commute',{r:6,shield:8}],['Back in Black Mugs','offIssue',{o:-8,sup:-4}]],
 christopher_pyne:[['The Fixer','split',{s:2,uni:6,pp:4}],['Winners’ Circle Leak','callin',{r:-6,sup:-4}]],
 zoe_mckenzie:[['Mornington Peninsula Local','small',{r:7,sup:4}],['Still New Here','mentors',{r:-5,uni:-3}]],
 steven_marshall:[['Furniture Factory Floor','localCrew',{r:3,uni:4}],['One-Term Premier','late',{o:-8,sup:-4}]],
 james_paterson:[['Cyber Hawk','digital',{r:7,pp:5}],['IPA Old Boy','listen',{r:-5,sup:-3}]],
 dominic_perrottet:[['Asset Recycling','dear',{r:6,pp:5}],['Pokies Fight','weekend',{o:-10,sup:-4}]],
 sussan_ley:[['Outback Pilot','drivers',{r:8,freeTravel:true}],['Coalition Split','split',{r:-3,uni:-5}]],
 tony_abbott:[['Stop the Boats','repeat',{noRepeat:true,rival:-4}],['Raw Onion','market',{r:-6,sup:-5}]],
 peter_dutton:[['Queensland Copper','rival',{r:6,shield:10}],['Lost Dickson','swing',{r:-5,sup:-5}]],
 campbell_newman:[['Can-Do Campbell','cheap',{s:1,early:10}],['Public Service Cuts','union',{r:-8,uni:-5}]],
 scott_morrison:[['Up the Sharks','weekend',{r:6,sup:5,pp:4}],['I Don’t Hold a Hose','bigStop',{r:-5,sup:-5}]],
 // Nationals
 matt_canavan:[['Coal in the Blood','allLocal',{r:5,uni:4}],['Net Zero Brawl','mediaCrew',{r:-4,uni:-4}]],
 john_anderson:[['Gentleman Farmer','noMedia',{r:4,shield:8}],['Not a Shouter','rivalM',{r:-5,o:-5}]],
 david_littleproud:[['Bush Banker','farL',{r:5,freeTravel:true}],['Coalition Walkout','united',{r:-3,uni:-5}]],
 anne_webster:[['Mallee Doctors Push','small',{s:1,r:5,sup:4}],['Bring Back the Train','platform',{r:-5,sup:-3}]],
 warren_truss:[['Steady Wide Bay','offIssue',{onIssue:true,shield:6}],['Quiet Operator','tv',{r:-7,sup:-4}]],
 darren_chester:[['Middle of the Road','mixed',{r:4,uni:4}],['Off the Front Bench','bigCrew',{o:-8,uni:-4}]],
 bridget_mckenzie:[['Country Kitchen Table','LM',{s:1,r:3,sup:4}],['Sports Grants Row','photo',{r:-5,sup:-4}]],
 michael_mccormack:[['Wagga Newspaper Editor','leaflet',{r:7,stand:1}],['Parkes Elvis Festival','radio',{r:-6,o:-5}]],
 pat_conaghan:[['Cop on the Beat','walk',{r:6,rival:-4}],['Tight Finish','middle',{r:-3,o:-4}]],
 mark_vaile:[['US Free Trade Deal','mediaStop',{r:5,pp:5}],['Wheat Board Inquiry','research',{r:-6,sup:-4}]],
 dugald_saunders:[['ABC Breakfast Host','radio',{r:7,sup:4}],['Stuck in Macquarie Street','far',{o:-8,s:-1}]],
 sam_birrell:[['Goulburn Valley Agronomist','VL',{s:1,sup:4}],['Water Buybacks','forum',{r:-5,sup:-4}]],
 keith_pitt:[['Resources First','bigStop',{s:1,r:3,pp:4}],['Dam Promises','hearingL',{r:-5,sup:-3}]],
 perin_davey:[['Murray–Darling Champion','hall',{s:1,r:5,stand:1}],['Third on the Ticket','cheapStop',{r:-2,uni:-4}]],
 kevin_hogan:[['Footy-Club Regular','LL',{r:4,stand:1}],['Sat with the Crossbench','united',{o:-8,uni:-4}]],
 john_barilaro:[['Pork Barilaro','swing',{s:1,r:4,pp:5}],['New York Trade Job','press',{o:-10,sup:-5}]],
 // Greens
 larissa_waters:[['Reef Lawyer','photo',{s:1,r:6,sup:5}],['Blamed for Blocking','middle',{r:-2,uni:-4}]],
 david_shoebridge:[['Estimates Barrister','letters',{s:1,r:7,pp:5}],['Senate Standoff','rivalL',{r:-4,uni:-4}]],
 mehreen_faruqi:[['Civil Engineer','platform',{r:8,pp:4}],['Upper-House Voice','leaflet',{r:-5,sup:-3}]],
 sarah_hanson_young:[['Murray Mouth Defender','night',{r:7,sup:5}],['Question Time Interjections','callin',{o:-12,uni:-4}]],
 adam_bandt:[['Dental into Medicare','commute',{s:1,r:6,sup:5}],['Lost Melbourne','held',{o:-4,sup:-5}]],
 max_chandler_mather:[['Free School Breakfasts','doors',{r:7,sup:5}],['Shouted Down','hall',{r:-5,uni:-4}]],
 elizabeth_watson_brown:[['Architect’s Eye','large',{r:4,sup:4}],['Flight Noise Fatigue','weekend',{r:-5,s:-1}]],
 richard_di_natale:[['Otways GP','hearing',{r:5,sup:5}],['Black Turtleneck Shoot','photo',{r:-7,uni:-3}]],
 nick_mckim:[['Grilled the Supermarkets','market',{s:1,r:7,sup:5}],['Only Known in Tassie','far',{r:-3,sup:-3}]],
 steph_hodgins_may:[['Three Cracks at It','volunteers',{r:6,uni:4}],['New to the Chamber','early',{o:-8,r:-2}]],
 christine_milne:[['Wesley Vale Mill Fight','rivalL',{s:1,r:4,stand:1},['doors','forum']],['Voted Down the CPRS','MM',{r:-4,uni:-4}]],
 penny_allman_payne:[['Gladstone Teacher','mentors',{r:7,uni:5}],['Coal-Town Green','bigStop',{r:-5,sup:-4}]],
 // Independents
 monique_ryan:[['Paediatrician Next Door','near',{r:3,sup:4}],['Knife-Edge Kooyong','swing',{r:-6,o:-5}]],
 zali_steggall:[['Nagano Bronze','change',{r:3,early:8}],['Insular Peninsula','far',{r:-4,sup:-4}]],
 malcolm_turnbull:[['Innovation Nation','VM',{r:7,pp:6,shield:8},['tv','policy']],['Rolled by the Party Room','split',{o:-8,uni:-6}]],
 allegra_spender:[['Business Breakfast','ML',{r:5,pp:4}],['Eastern-Suburbs Label','small',{r:-4,sup:-3}]],
 kerryn_phelps:[['Medevac Law','listen',{s:1,r:5,sup:4}],['Seven-Month Member','late',{r:-2,sup:-3}]],
 simon_holmes_a_court:[['Climate 200','dear',{s:1,r:3,pp:5}],['Not on the Ballot','poll',{r:-2,o:-4}]],
 cathy_mcgowan:[['Kitchen-Table Talks','hearingL',{s:1,r:4,stand:1},['forum','listen']],['Just an Indi Thing','mediaStop',{r:-5,sup:-3}]],
 campaign_manager:[['Local Machine','nearL',{r:4,uni:3}],['No Party Behind You','mediaDiary',{r:-3,pp:-2}]],
 // One Nation
 pauline_hanson:[['Please Explain','rival',{r:6,rival:-4}],['Same Old Speech','repeat',{r:-5,sup:-4}]],
 barnaby_joyce:[['Weatherboard and Iron','road',{r:7,freeTravel:true,stand:1}],['Defected from the Nats','united',{o:-6,uni:-5}]],
 malcolm_roberts:[['Empirical Evidence','research',{s:1,r:5,pp:3}],['Fact-Checked','night',{r:-6,o:-6}]],
 cory_bernardi:[['Weekly Dose of Common Sense','letters',{r:8,pp:4}],['Party of One','volunteers',{r:-5,uni:-5}]],
 // The one dud: two weaknesses, by the owner's decision
 mark_latham:[['L-Plate Latham','dear',{r:-5,uni:-5}],['That Handshake','rivalH',{r:-6,rival:4}]],
 // Found with a Vault Legend: a slightly stronger strength
 robert_menzies:[['The Forgotten People','radio',{s:1,r:10,sup:8}],['Communist Party Ban','union',{r:-6,uni:-6}]],
 john_howard:[['Howard’s Battlers','callin',{r:10,stand:1,sup:4}],['WorkChoices','union',{r:-7,sup:-6}]],
 john_mcewen:[['Black Jack’s Tariff Wall','held',{r:5,stand:1,pp:4}],['Three Weeks as PM','late',{r:-4,uni:-4}]],
 malcolm_fraser:[['Life Wasn’t Meant to Be Easy','dear',{r:7,pp:6,shield:8}],['Kerr’s Cur','hostile',{r:-6,sup:-5}]],
 joh_bjelke_petersen:[['Feeding the Chooks','press',{s:1,r:9,rival:-4}],['Fitzgerald Inquiry','hearing',{r:-4,sup:-6}]],
 harold_holt:[['All the Way with LBJ','change',{r:4,freeTravel:true,sup:4}],['Vietnam Backlash','mediaCrew',{r:-5,sup:-5}]],
 john_gorton:[['I Did It My Way','offIssue',{onIssue:true,uni:4}],['Casting Vote','swing',{r:-6,uni:-5}]],
 doug_anthony:[['PM from the Caravan','road',{s:1,r:9,freeTravel:true}],['Caravan Payphone','phones',{r:-6,pp:-3}]],
 tim_fischer:[['Akubra Diplomacy','hearingM',{s:1,r:10,sup:6},['forum','listen']],['Gun Law Backlash','farL',{r:-5,uni:-5}]],
 bob_brown:[['Franklin River Blockade','hostile',{s:1,r:10,uni:6}],['Heckling George Bush','tv',{r:-6,o:-6}]],
 bob_katter:[['Let a Thousand Blossoms Bloom','far',{freeTravel:true,r:6,pp:4}],['Crocodile Tangent','mediaDiary',{r:-3,sup:-4}]],
 bob_hawke:[['The Accord','union',{s:2,r:6,uni:8}],['No Child in Poverty','policy',{r:-6,sup:-5}]],
 john_curtin:[['Look to America','late',{r:6,shield:10,uni:5}],['Conscription Fight','union',{r:-5,uni:-6}]],
 paul_keating:[['The Big Picture','bigDiary',{r:8,pp:6}],['The Recession We Had to Have','market',{r:-7,sup:-6}]],
 ben_chifley:[['Light on the Hill','rally',{s:2,r:6,uni:6}],['Bank Nationalisation','mediaCrew',{r:-4,sup:-4}]],
 gough_whitlam:[['It’s Time','middle',{r:6,early:15,sup:4}],['The Loans Affair','press',{o:-8,uni:-5}]],
 natasha_stott_despoja:[['Youngest Woman in the Senate','mediaCrew',{r:5,pp:5,early:10}],['Rolled by Her Own Senators','split',{r:-5,uni:-5}]],
 don_chipp:[['Keep the Bastards Honest','rivalL',{r:7,sup:5},['doors','forum']],['Minor-Party Budget','bigCrew',{r:-5,pp:-3}]]
}
/** The words for one half: what it looks for, then what it pays. */
export function words([,when,pays]:Half){
 const part=[
  pays.r&&(pays.r>0?'gains ':'loses ')+Math.abs(pays.r)+' reach',
  pays.s&&(pays.s>0?'costs '+pays.s+' less stamina':'costs '+-pays.s+' more stamina'),
  pays.o&&(pays.o>0?'is '+pays.o+' points safer':'is '+-pays.o+' points riskier'),
  pays.sup&&(pays.sup>0?'adds ':'loses ')+Math.abs(pays.sup)+' Support',
  pays.uni&&(pays.uni>0?'adds ':'loses ')+Math.abs(pays.uni)+' Unity',
  pays.pp&&(pays.pp>0?'earns ':'costs ')+Math.abs(pays.pp)+' PP',
  pays.stand&&(pays.stand>0?'adds ':'loses ')+Math.abs(pays.stand)+' Standing',
  pays.freeTravel&&'waives travel stamina',
  pays.rival&&(pays.rival<=-12?'freezes rival pressure':pays.rival<0?'cuts rival pressure by '+Math.abs(pays.rival):'adds '+pays.rival+' rival pressure'),
  pays.shield&&'cuts backfire loss by '+pays.shield,
  pays.noRepeat&&'waives the repeat penalty',
  pays.onIssue&&'counts as on today’s issue',
  pays.early&&'adds '+pays.early+'% early vote scale'
 ].filter(Boolean) as string[]
 const many=/plans$|^(Station Greetings|Talkback Calls|Your Volunteers|Media Advisers|Union Organisers|Volunteer Drivers|Branch Mentors)$/.test(scenes[when][0])
 const text=part.length>2?part.slice(0,-1).join(', ')+' and '+part.at(-1):part.join(' and ')
 return scenes[when][0]+' '+(many?text.replace(/\bgains\b/,'gain').replace(/\bloses\b/,'lose').replace(/\bcosts\b/,'cost').replace(/\bis\b/,'are').replace(/\badds\b/,'add').replace(/\bearns\b/,'earn').replace(/\bwaives\b/,'waive').replace(/\bfreezes\b/,'freeze').replace(/\bcuts\b/,'cut').replace(/\bcounts\b/,'count'):text)+'.'
}
/** Name and words for both halves, in the order the cards print them. */
export const pairOf=(id:string):string[]=>leaderTraits[id].flatMap(h=>[h[0],words(h)])
export const personal=(id?:string)=>!!id&&Object.hasOwn(leaderTraits,id)
/** Both halves hurt. */
export const dud=(id:string)=>!!leaderTraits[id]&&Object.values(leaderTraits[id][0][2]).every(n=>typeof n==='number'&&n<0)
/** What today's plan gets from one leader. */
export function traitsFor(id:string,p:Scene){
 let reach=0,discount=0,odds=0,sup=0,uni=0,pp=0,stand=0,rival=0,shield=0,early=0,freeTravel=false,noRepeat=false,onIssue=false
 const on:string[]=[]
 for(const half of leaderTraits[id]??[]){
  if(!scenes[half[1]][1](p))continue
  const x=half[2]
  reach+=x.r??0;discount+=x.s??0;odds+=x.o??0
  sup+=x.sup??0;uni+=x.uni??0;pp+=x.pp??0;stand+=x.stand??0
  rival+=x.rival??0;shield+=x.shield??0;early+=x.early??0
  if(x.freeTravel)freeTravel=true
  if(x.noRepeat)noRepeat=true
  if(x.onIssue)onIssue=true
  on.push(half[0])
 }
 return {reach,discount,odds,sup,uni,pp,stand,rival,shield,early,freeTravel,noRepeat,onIssue,on}
}
const singleCard=/^(market|home|swing|hostile|studio|platform|hall|tv|road|office|radio|rally|walk|post|policy|doors|listen|forum|commute|callin|night|letters|photo|leaflet|volunteers|media|blitz|research|phones|press|union|camera|drivers|digital|mentors)$/
/** The cards a leader's traits name. A deck holds up to three of a single signature strength card, two for multi-card strengths, and one of a card that hurts. */
export const named=(id:string)=>(leaderTraits[id]??[]).flatMap((h,k)=>{
 const list=h[3]?.length?[...h[3]]:singleCard.test(h[1])?[h[1]]:[]
 if(!list.length)return []
 if(k===0&&!dud(id))return list.length===1?[list[0],list[0],list[0]]:list.flatMap(c=>[c,c])
 return list
})
const sore=new Set(Object.keys(leaderTraits).filter(dud).map(i=>leaderTraits[i][0][0]))
/** The first panel is red when even that half hurts. */
export const hurts=(name:string)=>sore.has(name)
