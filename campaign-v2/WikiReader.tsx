import {trialPrefix} from './beta'
import type {Election} from './WikiStage'
import bridge from './wikiBridge.js?raw'
import style from './wikiReader.css?raw'

// All scripts and styles come from this build or the site's own sandbox assets.
// Pass the result separately so no save data becomes executable markup.
const page=`<!doctype html><html lang="en-AU" data-theme="light"><head><meta charset="utf-8">
<base href="${new URL('../',location.href).href}">
<link rel="stylesheet" href="assets/css/site.css">
<style>${style}</style></head><body>
<main id="reader">
<h1 id="article">2028 Australian federal election</h1>
<nav><button data-jump="article">Article</button><button data-jump="box">Results</button><button data-jump="notable">Notable results</button><button data-jump="ministers">Prime ministers</button></nav>
<small>From Wikipedia, the free encyclopedia · Simulated history</small>
<div id="box"></div>
<div id="story"></div>
<h1 id="ministers">List of prime ministers of Australia</h1>
<small>From Wikipedia, the free encyclopedia · Simulated history</small>
<p>The prime minister of Australia is the head of the Australian Government. The following list covers prime ministers from Malcolm Turnbull onwards and the simulated decade following the 2028 election, ending on 29 April 2038.</p>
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
