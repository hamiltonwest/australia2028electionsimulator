import {trialPrefix} from './beta'
import type {Election} from './WikiStage'
import bridge from './wikiBridge.js?raw'
import style from './wikiReader.css?raw'

// All scripts and styles come from this build or the site's own sandbox assets.
// Pass the result separately so no save data becomes executable markup.
function articleHeader(id:string,title:string){
 const list=id==='ministers'
 return `<header class="wikiHeader">
 <div class="titleBar"><details class="contentsMenu"><summary aria-label="Contents" title="Contents"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h3M3 12h3M3 19h3M9 5h12M9 12h12M9 19h12" stroke="currentColor" stroke-width="2"/></svg></summary><div class="readerMenu"><strong>Contents</strong></div></details>
 <h1 id="${id}">${title}</h1></div>
 <nav aria-label="${title}">
 <button data-jump="${id}" class="current">Article</button>
 <button data-jump="${list?'article':'ministers'}">${list?'Election':'Prime ministers'}</button>
 <span class="current">Read</span>
 <details class="toolsMenu"><summary>Tools</summary><div class="readerMenu"><button data-jump="results">Election results</button><button data-jump="box">Election infobox</button><button data-jump="ministers">Prime ministers</button><button data-export="ibdl">Download infobox</button></div></details>
 </nav>
 <div class="attribution">From Wikipedia, the free encyclopedia</div>
 </header>`
}

const page=`<!doctype html><html lang="en-AU" data-theme="light"><head><meta charset="utf-8">
<base href="${new URL('../',location.href).href}">
<link rel="stylesheet" href="assets/css/site.css">
<style>${style}</style></head><body>
<main id="reader">
${articleHeader('article','2028 Australian federal election')}
<div class="electionColumns"><div id="box"></div><div id="story"></div></div>
${articleHeader('ministers','List of prime ministers of Australia')}
<p>The <a href="https://en.wikipedia.org/wiki/Prime_Minister_of_Australia" target="_blank" rel="noopener">prime minister of Australia</a> is the head of the Australian Government. This <b>list of prime ministers of Australia</b> covers the period from the appointment of Malcolm Turnbull in 2015 to 29 April 2038, ten years after the simulated election.</p>
<h2 id="list">List of prime ministers</h2>
<button id="restore" hidden>Restore Original Timeline</button>
<span id="warning" role="status"></span><div id="future"></div></main>
${['sim-data','engine','labor-split','facts-2025'].map(name=>'<script src="assets/js/'+name+'.js"></script>').join('')}
<script>${bridge.replace(/<\/script/gi,'<\\/script')}</script></body></html>`

export default function WikiReader({election}:{election:Election}){
 return <iframe className="wikiPage" title="Simulated election history" srcDoc={page} onLoad={e=>{
  const frame=e.currentTarget.contentWindow as Window&{readElection:(r:Election,version:string)=>void}
  frame.addEventListener('keydown',event=>{
   if(event.key==='Escape')window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))
  })
  try{frame.readElection(election,trialPrefix)}catch(error){
   console.error(error)
   frame.document.getElementById('reader')?.prepend('The article could not load. Reopen the campaign to retry.')
  }
 }}/>
}
