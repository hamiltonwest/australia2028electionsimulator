// The leader series: the picture card for every leader found in packs. Pulling one opens that person's leader card.
// A sitting member's candidate card is always found on its own.
import type {Edition} from './catalogue.ts'
export type SeriesKey='db'|'cc'|'uh'|'lh'|'sh'|'gw'|'pe'|'cb'|'tb'|'bc'|'cn'|'ap'
export type Series={key:SeriesKey,name:string,/** Which draw it belongs to. */tier:'starter'|'every'|'fifth'|'rare',colour:string}
/** One pack in how many swaps its everyday leader for a card from the tier. Every other pack holds an `every` card. */
export const tierOdds={fifth:5,rare:15}
/** How many of each card are numbered. */
export const runOf=(c:{series:Series})=>c.series.tier==='every'?1000:250
export const seriesList:Series[]=[
 {key:'db',name:'The Dispatch Box',tier:'starter',colour:'#8a6a1c'},
 {key:'gw',name:'Green Wave',tier:'every',colour:'#10813a'},{key:'pe',name:'Please Explain',tier:'every',colour:'#c8641c'},{key:'cb',name:'The Crossbench',tier:'every',colour:'#0b8088'},
 {key:'tb',name:'True Believers',tier:'every',colour:'#b51c28'},{key:'bc',name:'Broad Church',tier:'every',colour:'#1b55ad'},
 {key:'cc',name:'Cabinet-in-Confidence',tier:'fifth',colour:'#8a6a3c'},{key:'uh',name:'Upper House',tier:'fifth',colour:'#8e1f2f'},{key:'lh',name:'Lower House',tier:'fifth',colour:'#1f6b45'},{key:'sh',name:'State Heroes',tier:'fifth',colour:'#27457d'},
 {key:'cn',name:'The Concession',tier:'rare',colour:'#5d5d5d'},{key:'ap',name:'Acting PM',tier:'rare',colour:'#2d6b4a'}
]
/** Everyone, in card order. */
const who:Record<SeriesKey,string>={
 db:'anthony_albanese+angus_taylor',
 cc:'jim_chalmers chris_bowen tony_burke mark_butler jason_clare clare_oneil michelle_rowland murray_watt madeleine_king anika_wells katy_gallagher tanya_plibersek',
 uh:'penny_wong michaelia_cash stephen_conroy bridget_mckenzie matt_canavan jane_hume james_paterson perin_davey jacinta_nampijinpa_price',
 lh:'peter_costello julie_bishop josh_frydenberg christopher_pyne stephen_smith david_littleproud darren_chester ed_husic ted_obrien kevin_hogan dan_tehan alex_hawke keith_pitt andrew_leigh andrew_hastie julian_leeser tim_wilson zoe_mckenzie pat_conaghan anne_webster sam_birrell',
 sh:'kristina_keneally mike_baird gladys_berejiklian dominic_perrottet chris_minns john_barilaro matt_kean dugald_saunders jeff_kennett daniel_andrews campbell_newman annastacia_palaszczuk david_crisafulli steven_marshall peter_malinauskas mark_mcgowan roger_cook',
 gw:'christine_milne richard_di_natale adam_bandt larissa_waters sarah_hanson_young nick_mckim mehreen_faruqi david_shoebridge penny_allman_payne elizabeth_watson_brown steph_hodgins_may max_chandler_mather',
 pe:'pauline_hanson barnaby_joyce malcolm_roberts cory_bernardi',
 cb:'cathy_mcgowan kerryn_phelps zali_steggall monique_ryan allegra_spender simon_holmes_a_court',
 tb:'kristy_mcbain matt_keogh andrew_giles daniel_mulino sam_rae jenny_mcallister julian_hill rebecca_white andrew_charlton libby_coker ali_france sally_sitou dan_repacholi',
 bc:'anne_ruston claire_chandler melissa_mcintosh sarah_henderson andrew_bragg phillip_thompson aaron_violi james_mcgrath angie_bell simon_kennedy dave_sharma ben_small mary_aldred',
 cn:'mark_latham bill_shorten peter_dutton sussan_ley',
 ap:'john_anderson mark_vaile wayne_swan warren_truss michael_mccormack richard_marles'
}
export type SeriesCard={/** Its picture and number, such as cc-01. */code:string,series:Series,order:number,of:number,who:string[]}
export const seriesCards:SeriesCard[]=seriesList.flatMap(series=>who[series.key].split(' ').map((p,i,all)=>({code:series.key+'-'+String(i+1).padStart(2,'0'),series,order:i+1,of:all.length,who:p.split('+')})))
const byLeader=new Map(seriesCards.flatMap(c=>c.who.map(p=>['leader:'+p,c] as const)))
/** The series card that opens this leader. */
export const seriesOf=(id:string)=>byLeader.get(id)
/** Whether a leader turns up in a tier's draw. */
export const inTier=(c:Edition,tier:Series['tier'])=>byLeader.get(c.id)?.series.tier===tier
/** Cards everyone starts with have no print number. */
export const numbered=(c:SeriesCard)=>c.series.tier!=='starter'
/** Where to find a card, for the shop and binder. */
export const foundIn=(c:SeriesCard)=>c.series.tier==='fifth'||c.series.tier==='rare'?'any pack, about 1 in '+tierOdds[c.series.tier]:undefined
