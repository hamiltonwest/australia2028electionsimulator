// The Vault Legends: chase cards found only in packs. Pulling one opens the ordinary leader and candidate cards of everyone on it.
export type LegendKind='portrait'|'signed'|'relic'|'spill'
/** `odds` is one pack in how many for any card of the kind, while you still have one to find. */
export const legendKinds:Record<LegendKind,{name:string,odds:number}>={portrait:{name:'Portrait',odds:20},signed:{name:'Signed Portrait',odds:40},relic:{name:'The Dismissal',odds:80},spill:{name:'Leadership Spill',odds:120}}
/** The pack that always holds one after a run without. */
export const GUARANTEE=25
export type Legend={key:string,name:string,kind:LegendKind,/** How many of each are numbered. */run:number,who:string[]}
const one=(key:string,name:string,kind:LegendKind,run:number,...who:string[]):Legend=>({key,name,kind,run,who})
export const legends:Legend[]=[
 one('curtin','John Curtin','portrait',150,'john_curtin'),one('chifley','Ben Chifley','portrait',150,'ben_chifley'),one('chipp','Don Chipp','portrait',150,'don_chipp'),one('despoja','Natasha Stott Despoja','portrait',150,'natasha_stott_despoja'),
 one('menzies','Robert Menzies','signed',100,'robert_menzies'),one('mcewen','John McEwen','signed',100,'john_mcewen'),one('anthony','Doug Anthony','signed',100,'doug_anthony'),one('holt','Harold Holt','signed',100,'harold_holt'),one('gorton','John Gorton','signed',100,'john_gorton'),
 one('howard','John Howard','signed',100,'john_howard'),one('fischer','Tim Fischer','signed',100,'tim_fischer'),one('brown','Bob Brown','signed',100,'bob_brown'),one('joh','Joh Bjelke-Petersen','signed',100,'joh_bjelke_petersen'),one('katter','Bob Katter','signed',100,'bob_katter'),
 one('steps','Gough Whitlam','relic',75,'gough_whitlam'),one('palace','Malcolm Fraser','relic',75,'malcolm_fraser'),
 one('hawke','Hawke and Keating','spill',50,'bob_hawke','paul_keating'),one('rudd','Rudd and Gillard','spill',50,'kevin_rudd','julia_gillard'),one('abbott','Abbott, Turnbull and Morrison','spill',25,'tony_abbott','malcolm_turnbull','scott_morrison')
]
export const legendId=(l:Legend)=>'legend:'+l.key
export const legendOf=new Map(legends.map(l=>[legendId(l),l]))
/** Whether this pack holds one, and which. Never one you have. `dry` counts the packs since the last. */
export function rollLegend(owned:ReadonlySet<string>,dry:number,random:()=>number):Legend|undefined{
 const left=legends.filter(l=>!owned.has(legendId(l))),kinds=(Object.keys(legendKinds) as LegendKind[]).filter(k=>left.some(l=>l.kind===k))
 const total=kinds.reduce((n,k)=>n+1/legendKinds[k].odds,0)
 let at=random()*(dry>=GUARANTEE-1?total:1)
 for(const k of kinds){at-=1/legendKinds[k].odds;if(at<0){const group=left.filter(l=>l.kind===k);return group[Math.floor(random()*group.length)]}}
}
/** Which piece of the letter sits behind the window, by print number. The same order the cards were cut in. */
const pieces:Record<string,string>={steps:'464826663415021581555633061042756258582604323182715076527632644344533031607',palace:'232534771284221870175166855773646335803155268416056876450864881677524812440'}
export const pieceOf=(key:string,number:number)=>pieces[key]?+pieces[key][number-1]:undefined
