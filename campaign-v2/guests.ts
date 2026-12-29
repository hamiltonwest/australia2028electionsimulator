// Everyone pictured on a Vault Legend, as a candidate. They are hidden until the Legend is found.
// They stand for their own party, in any seat it holds. Democrats, who hold none, stand where an independent does.
// Bob Katter is not here because he is still the member for Kennedy and has a card in the Queensland pack.
import {sideOf} from './sides.ts'
import {partyOf} from './service.ts'
type Guest=[party:'ALP'|'LIB'|'NAT'|'GRN'|'DEM',state:string,/** The seat they held. A senator's state. */home:string]
export const guests={
 ben_chifley:['ALP','NSW','Macquarie'],john_curtin:['ALP','WA','Fremantle'],gough_whitlam:['ALP','NSW','Werriwa'],bob_hawke:['ALP','VIC','Wills'],
 paul_keating:['ALP','NSW','Blaxland'],kevin_rudd:['ALP','QLD','Griffith'],julia_gillard:['ALP','VIC','Lalor'],
 robert_menzies:['LIB','VIC','Kooyong'],harold_holt:['LIB','VIC','Higgins'],john_gorton:['LIB','VIC','Higgins'],malcolm_fraser:['LIB','VIC','Wannon'],
 john_howard:['LIB','NSW','Bennelong'],tony_abbott:['LIB','NSW','Warringah'],malcolm_turnbull:['LIB','NSW','Wentworth'],scott_morrison:['LIB','NSW','Cook'],
 john_mcewen:['NAT','VIC','Murray'],doug_anthony:['NAT','NSW','Richmond'],tim_fischer:['NAT','NSW','Farrer'],joh_bjelke_petersen:['NAT','QLD','Barambah'],
 bob_brown:['GRN','TAS','Tasmania'],don_chipp:['DEM','VIC','Hotham'],natasha_stott_despoja:['DEM','SA','South Australia']
} as const satisfies Record<string,Guest>
export type GuestId=keyof typeof guests
export const isGuest=(id:string|undefined):id is GuestId=>!!id&&Object.hasOwn(guests,id)
/** Whether a party of this name can run in the seat. */
export const holds=(seat:string,party:string)=>party==='DEM'?partyOf(seat)==='IND':party==='LIB'||party==='NAT'?sideOf(seat)==='COA':partyOf(seat)===party
export const stands=(seat:string,id:string)=>isGuest(id)&&holds(seat,guests[id][0])
/** Official portraits the sandbox's Wikipedia pages already show, loaded from Wikimedia Commons the same way. The close crop in the member folder stands in when they can't load. */
export const commons:Record<string,string>={
 'Ben Chifley':'Benchifley.jpg','John Curtin':'JohnCurtin.jpg','Robert Menzies':'Portrait Menzies 1950s.jpg','Gough Whitlam':'Gough Whitlam at the Lodge 1974 (cropped).jpg','Bob Hawke':'Hawke Bob BANNER.jpg','Paul Keating':'Keating Paul Portrait.jpg','John Howard':'Howard John BANNER.jpg',
 'Kevin Rudd':'Kevin Rudd official portrait.jpg','Julia Gillard':'Julia-gillard-official-portrait-pmc (cropped).jpg','Tony Abbott':'Prime Minister Tony Abbott official portrait.jpg','Malcolm Turnbull':'Malcolm Turnbull PEO (cropped).jpg','Scott Morrison':'Scott Morrison portrait (3x4 cropped).jpg',
 'Harold Holt':'HaroldHolt.jpg','John McEwen':'Sir John McEwen.jpg','John Gorton':'Gorton.jpg','Malcolm Fraser':'Malcolm Fraser 1977 (cropped).jpg','Doug Anthony':'Doug Anthony 1974 (cropped).jpg','Tim Fischer':'Tim Fischer.jpg'}
export const officialPortrait=(name:string)=>commons[name]&&'https://commons.wikimedia.org/wiki/Special:FilePath/'+encodeURIComponent(commons[name].replaceAll(' ','_'))+'?width=500'
