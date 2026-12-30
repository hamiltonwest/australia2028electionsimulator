import {trialPrefix} from './beta'
import {useEffect,useMemo,useRef,useState} from 'react'
import type {WikiView} from './wikiViews'
import type {Election} from './WikiStage'
import {keep,pastElections,type Past} from './wikiArchive'
import bridge from './wikiBridge.js?raw'
import style from './wikiReader.css?raw'

// All scripts and styles come from this build or the site's own sandbox assets.
// Pass the result separately so no save data becomes executable markup.
function articleHeader(id:string,title:string){
 return `<header class="wikiHeader">
 <div class="titleBar"><details class="contentsMenu"><summary aria-label="Contents" title="Contents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h3M3 12h3M3 19h3M9 5h12M9 12h12M9 19h12" stroke="currentColor" stroke-width="2"/></svg></summary><div class="readerMenu"><strong>Contents</strong></div></details>
 <h1 id="${id}">${title}</h1></div>
 <nav aria-label="${title}">
 <button data-jump="${id}" class="current">Article</button>
 <span class="current">Read</span>
 <details class="toolsMenu"><summary>Tools</summary><div class="readerMenu">${id==='article'?'<button data-jump="results">Election results</button><button data-jump="box">Election infobox</button>':''}<button data-article>Download article</button><button data-export="ibdl">Download infobox</button></div></details>
 </nav>
 <div class="attribution">From Wikipedia, the free encyclopedia</div>
 </header>`
}

const page=`<!doctype html><html lang="en-AU" data-theme="light"><head><meta charset="utf-8">
<base href="${new URL('../',location.href).href}">
<link rel="stylesheet" href="assets/css/site.css">
<style>${style}</style></head><body>
<main id="reader">
<p id="pastNote" hidden></p><span id="warning" role="status"></span>
<section class="wikiView" data-view="article">${articleHeader('article','2028 Australian federal election')}
<div class="electionColumns"><div id="box"></div><div id="story"></div></div></section>
<section class="wikiView" data-view="ministers" hidden>${articleHeader('ministers','List of prime ministers of Australia')}
<p id="ministersIntro">The <a href="https://en.wikipedia.org/wiki/Prime_Minister_of_Australia" target="_blank" rel="noopener">prime minister of Australia</a> is the head of the Australian Government. This <b>list of prime ministers of Australia</b> covers the period from the appointment of Malcolm Turnbull in 2015 to 29 April 2038, ten years after the simulated election.</p>
<div id="future"></div></section>
<section class="wikiView" data-view="past" id="pastArticle" hidden>${articleHeader('pastTitle','Past elections')}
<p>Every campaign you have finished in this browser, newest first. Compare one with this election, or read its article.</p><div id="past"></div></section></main>
${['sim-data','engine','labor-split','facts-2025'].map(name=>'<script src="assets/js/'+name+'.js"></script>').join('')}
<script>${bridge.replace(/<\/script/gi,'<\\/script')}</script></body></html>`

/** Shows one election. Each article has a tab of its own outside the page, and `go` moves between them. */
export default function WikiReader({election,view='article',go}:{election?:Election,view?:WikiView,go?:(v:WikiView)=>void}){
 const [first]=useState<Past|undefined>(()=>election?keep(localStorage,election):pastElections(localStorage)[0])
 const [shown,show]=useState(first),past=useMemo(()=>pastElections(localStorage),[shown]),frame=useRef<HTMLIFrameElement>(null),at=useRef(view)
 at.current=view
 useEffect(()=>{(frame.current?.contentWindow as (Window&{showView?:(v:string)=>void})|null)?.showView?.(view)},[view])
 if(!shown||!first)return <p>No finished campaigns yet.</p>
 // The campaign just played is read whole. The archive leaves out what the article doesn't need.
 const reading=election&&shown.id===first.id?election:shown.election
 return <iframe key={shown.id} ref={frame} className="wikiPage" title="Simulated election history" srcDoc={page} onLoad={e=>{
  const inner=e.currentTarget.contentWindow as Window&{readElection:(r:Election,version:string,archive:object)=>void,showView:(v:string)=>void}
  inner.addEventListener('keydown',event=>{
   if(event.key==='Escape')window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  })
  try{
   inner.readElection(reading,trialPrefix,{id:shown.id,salt:shown.salt,past,open:(id:string)=>{go?.('article');show(past.find(p=>p.id===id))},
    ...(shown.id===first.id?{}:{back:{label:election?'Back to your election':'Back to the latest',go:()=>{go?.('article');show(first)}}})})
   inner.showView(at.current)
  }catch(error){
   console.error(error)
   inner.document.getElementById('reader')?.prepend('The article could not load. Reopen the campaign to retry.')
  }
 }}/>
}
