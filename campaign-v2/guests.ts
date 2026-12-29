// Everyone pictured on a Vault Legend, as a candidate. They are hidden until the Legend is found.
// They stand for their own party, in any seat it holds. Democrats, who hold none, stand where an independent does.
// Bob Katter is not here because he is still the member for Kennedy and has a card in the Queensland pack.
import {sideOf} from './sides.ts'
import {partyOf} from './service.ts'
type Guest=[party:'ALP'|'LIB'|'NAT'|'GRN'|'DEM'|'ONP'|'IND',state:string,/** The seat they held. A senator's state. */home:string]
export const guests={
 ben_chifley:['ALP','NSW','Macquarie'],john_curtin:['ALP','WA','Fremantle'],gough_whitlam:['ALP','NSW','Werriwa'],bob_hawke:['ALP','VIC','Wills'],
 paul_keating:['ALP','NSW','Blaxland'],kevin_rudd:['ALP','QLD','Griffith'],julia_gillard:['ALP','VIC','Lalor'],
 robert_menzies:['LIB','VIC','Kooyong'],harold_holt:['LIB','VIC','Higgins'],john_gorton:['LIB','VIC','Higgins'],malcolm_fraser:['LIB','VIC','Wannon'],
 john_howard:['LIB','NSW','Bennelong'],tony_abbott:['LIB','NSW','Warringah'],malcolm_turnbull:['LIB','NSW','Wentworth'],scott_morrison:['LIB','NSW','Cook'],
 john_mcewen:['NAT','VIC','Murray'],doug_anthony:['NAT','NSW','Richmond'],tim_fischer:['NAT','NSW','Farrer'],joh_bjelke_petersen:['NAT','QLD','Barambah'],
 bob_brown:['GRN','TAS','Tasmania'],don_chipp:['DEM','VIC','Hotham'],natasha_stott_despoja:['DEM','SA','South Australia']
} as const satisfies Record<string,Guest>
type Other=[...Guest,/** What they are now, printed on the front. */standing:string]
/** Leaders in the series who hold no House seat. Each has a candidate card, found on its own in packs from their state, and stands the same way. */
export const others={
 // Greens
 christine_milne:['GRN','TAS','Tasmania','Former Senator'],richard_di_natale:['GRN','VIC','Victoria','Former Senator'],adam_bandt:['GRN','VIC','Melbourne','Former Member'],larissa_waters:['GRN','QLD','Queensland','Senator'],
 sarah_hanson_young:['GRN','SA','South Australia','Senator'],nick_mckim:['GRN','TAS','Tasmania','Senator'],mehreen_faruqi:['GRN','NSW','New South Wales','Senator'],david_shoebridge:['GRN','NSW','New South Wales','Senator'],
 penny_allman_payne:['GRN','QLD','Queensland','Senator'],steph_hodgins_may:['GRN','VIC','Victoria','Senator'],max_chandler_mather:['GRN','QLD','Griffith','Former Member'],
 // One Nation and independents
 pauline_hanson:['ONP','QLD','Queensland','Senator'],malcolm_roberts:['ONP','QLD','Queensland','Senator'],cory_bernardi:['ONP','SA','South Australia','Former Senator'],mark_latham:['ONP','NSW','Werriwa','Former Member'],
 cathy_mcgowan:['IND','VIC','Indi','Former Member'],kerryn_phelps:['IND','NSW','Wentworth','Former Member'],simon_holmes_a_court:['IND','VIC','Climate 200','Campaigner'],
 // Labor
 jenny_mcallister:['ALP','NSW','New South Wales','Senator'],
 murray_watt:['ALP','QLD','Queensland','Senator'],katy_gallagher:['ALP','ACT','ACT','Senator'],penny_wong:['ALP','SA','South Australia','Senator'],stephen_conroy:['ALP','VIC','Victoria','Former Senator'],
 stephen_smith:['ALP','WA','Perth','Former Member'],bill_shorten:['ALP','VIC','Maribyrnong','Former Member'],wayne_swan:['ALP','QLD','Lilley','Former Member'],kristina_keneally:['ALP','NSW','New South Wales','Former Senator'],
 chris_minns:['ALP','NSW','Kogarah','NSW Premier'],daniel_andrews:['ALP','VIC','Mulgrave','Former Premier'],annastacia_palaszczuk:['ALP','QLD','Inala','Former Premier'],peter_malinauskas:['ALP','SA','Croydon','SA Premier'],
 mark_mcgowan:['ALP','WA','Rockingham','Former Premier'],roger_cook:['ALP','WA','Kwinana','WA Premier'],
 // Coalition
 anne_ruston:['LIB','SA','South Australia','Senator'],claire_chandler:['LIB','TAS','Tasmania','Senator'],sarah_henderson:['LIB','VIC','Victoria','Senator'],andrew_bragg:['LIB','NSW','New South Wales','Senator'],
 james_mcgrath:['LIB','QLD','Queensland','Senator'],dave_sharma:['LIB','NSW','New South Wales','Senator'],
 michaelia_cash:['LIB','WA','Western Australia','Senator'],jane_hume:['LIB','VIC','Victoria','Senator'],james_paterson:['LIB','VIC','Victoria','Senator'],jacinta_nampijinpa_price:['LIB','NT','Northern Territory','Senator'],
 peter_costello:['LIB','VIC','Higgins','Former Member'],julie_bishop:['LIB','WA','Curtin','Former Member'],josh_frydenberg:['LIB','VIC','Kooyong','Former Member'],christopher_pyne:['LIB','SA','Sturt','Former Member'],
 peter_dutton:['LIB','QLD','Dickson','Former Member'],sussan_ley:['LIB','NSW','Farrer','Former Member'],mike_baird:['LIB','NSW','Manly','Former Premier'],gladys_berejiklian:['LIB','NSW','Willoughby','Former Premier'],
 dominic_perrottet:['LIB','NSW','Epping','Former Premier'],matt_kean:['LIB','NSW','Hornsby','Former Member'],jeff_kennett:['LIB','VIC','Burwood','Former Premier'],campbell_newman:['LIB','QLD','Ashgrove','Former Premier'],
 david_crisafulli:['LIB','QLD','Broadwater','QLD Premier'],steven_marshall:['LIB','SA','Dunstan','Former Premier'],
 bridget_mckenzie:['NAT','VIC','Victoria','Senator'],matt_canavan:['NAT','QLD','Queensland','Senator'],perin_davey:['NAT','NSW','New South Wales','Former Senator'],keith_pitt:['NAT','QLD','Hinkler','Former Member'],
 john_barilaro:['NAT','NSW','Monaro','Former Member'],dugald_saunders:['NAT','NSW','Dubbo','State Member'],john_anderson:['NAT','NSW','Gwydir','Former Member'],mark_vaile:['NAT','NSW','Lyne','Former Member'],warren_truss:['NAT','QLD','Wide Bay','Former Member']
} as const satisfies Record<string,Other>
export type GuestId=keyof typeof guests|keyof typeof others
/** Everyone who can stand without a seat of their own, however their card is found. */
export const standIns:Record<GuestId,readonly [party:Guest[0],state:string,home:string,standing?:string]>={...guests,...others}
export const isGuest=(id:string|undefined):id is GuestId=>!!id&&Object.hasOwn(standIns,id)
/** Whether a party of this name can run in the seat. */
export const holds=(seat:string,party:string)=>party==='DEM'?partyOf(seat)==='IND':party==='ONP'?['ON','ONP'].includes(partyOf(seat)):party==='LIB'||party==='NAT'?sideOf(seat)==='COA':partyOf(seat)===party
export const stands=(seat:string,id:string)=>isGuest(id)&&holds(seat,standIns[id][0])
/** Official portraits the sandbox's Wikipedia pages already show, loaded from Wikimedia Commons the same way. The close crop in the member folder stands in when they can't load. */
export const commons:Record<string,string>={
 'Ben Chifley':'Benchifley.jpg','John Curtin':'JohnCurtin.jpg','Robert Menzies':'Portrait Menzies 1950s.jpg','Gough Whitlam':'Gough Whitlam at the Lodge 1974 (cropped).jpg','Bob Hawke':'Hawke Bob BANNER.jpg','Paul Keating':'Keating Paul Portrait.jpg','John Howard':'Howard John BANNER.jpg',
 'Kevin Rudd':'Kevin Rudd official portrait.jpg','Julia Gillard':'Julia-gillard-official-portrait-pmc (cropped).jpg','Tony Abbott':'Prime Minister Tony Abbott official portrait.jpg','Malcolm Turnbull':'Malcolm Turnbull PEO (cropped).jpg','Scott Morrison':'Scott Morrison portrait (3x4 cropped).jpg',
 'Harold Holt':'HaroldHolt.jpg','John McEwen':'Sir John McEwen.jpg','John Gorton':'Gorton.jpg','Malcolm Fraser':'Malcolm Fraser 1977 (cropped).jpg','Doug Anthony':'Doug Anthony 1974 (cropped).jpg','Tim Fischer':'Tim Fischer.jpg'}
export const officialPortrait=(name:string)=>commons[name]&&'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(commons[name].replaceAll(' ','_'))+'?width=500'
/** The code a party's crest goes by on a card. */
export const cardCode=(party?:string)=>party==='ONP'?'ON':party
