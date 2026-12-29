// Runs only the checks a change can affect. Every test's imports are followed, so a test runs when a file it depends on has changed.
//   npm run check           what's changed since the last push
//   npm run check -- --all  everything, for a big change or before a release
//   npm run check -- --list only say what would run
import {execFileSync,spawnSync} from 'node:child_process'
import {existsSync,readFileSync,readdirSync} from 'node:fs'
import {dirname,join,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const here=dirname(fileURLToPath(import.meta.url)),root=dirname(here),has=f=>process.argv.includes(f),git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8'}).split('\n').filter(Boolean)
const changed=new Set([...git('diff','--name-only','origin/main'),...git('ls-files','--others','--exclude-standard')].filter(f=>!f.startsWith('campaign-build/')).map(f=>join(root,f)))
/** The files a file uses: what it imports, and anything it names in quotes that sits beside it. */
const seen=new Map(),uses=f=>{
 if(seen.has(f))return seen.get(f);const out=new Set();seen.set(f,out)
 if(!/\.(ts|tsx|mjs|js)$/.test(f))return out
 for(const [,p] of readFileSync(f,'utf8').matchAll(/['"`]([\w@./-]+\.(?:tsx?|mjs|json|js|css|csv))['"`]/g))for(const base of [dirname(f),here,root]){const to=join(base,p);if(existsSync(to)&&!to.includes('node_modules')){out.add(to);break}}
 return out
}
const reaches=f=>{const all=new Set([f]),todo=[f];while(todo.length)for(const x of uses(todo.pop()))if(!all.has(x)){all.add(x);todo.push(x)}return all}
const tests=readdirSync(here).filter(f=>f.endsWith('.test.mjs')),config=[...changed].some(f=>/campaign-v2\/(package-lock|tsconfig)\.json$/.test(f)),all=has('--all')||config
// Whole contests played for their odds only matter when the party room's own rules change.
const odds=[...changed].some(f=>/campaign-v2\/(party[A-Z]\w*\.ts|party-room.*\.mjs)$/.test(f))
const run=all?tests:tests.filter(t=>(odds||!/^party-room-/.test(t))&&[...reaches(join(here,t))].some(f=>changed.has(f)))
const names=[...changed].map(f=>relative(here,f)),shows=n=>n.endsWith('.tsx')&&!n.startsWith('..'),room=names.some(n=>shows(n)&&/^(spill|ballot)\/|^(PartyRoom|partyRoom|Nomination)/.test(n)),rules=names.some(n=>/^party[A-Z]\w*\.ts$/.test(n))
const step=(name,cmd,args)=>{const t=Date.now(),p=spawnSync(cmd,args,{cwd:here,stdio:['ignore','pipe','pipe'],encoding:'utf8',env:all?process.env:{...process.env,QUICK:'1'}}),ok=p.status===0;console.log((ok?'ok    ':'FAILED ')+name+' · '+((Date.now()-t)/1000).toFixed(0)+'s');if(!ok){console.log((p.stdout+p.stderr).split('\n').filter(l=>!/^\s*(#|ok|---|\.\.\.|duration_ms|type:)/.test(l)).slice(-60).join('\n'));process.exitCode=1}return ok}
console.log(changed.size+' changed, '+run.length+' of '+tests.length+' test files'+(run.length&&run.length<12?': '+run.map(t=>t.replace('.test.mjs','')).join(', '):''))
if(!has('--list')){
 step('Types','npx',['tsc','--noEmit','--incremental','--tsBuildInfoFile','node_modules/.cache/types'])
 if(run.length){if(all)step('Catalogue','node',['catalogue.mjs']);step('Tests','node',['--experimental-strip-types','--no-warnings','--test',...run])}
 step('Build','npx',['vite','build'])
 // Styles alone don't need it: look at the page instead. Needs the repo root served on 4917. A phone and a computer, or all six sizes for everything.
 if(room||rules||all)step('Party room in a browser, '+(all?'six sizes':'phone and computer'),'python3',['party-room-browser.py','4917',...(all?[]:['--sizes','1440,390'])])
 // Each collection screen has a short check of its own (10 to 40 seconds).
 for(const [file,script] of [['Packs','packs'],['(PackStage|stage)','stage'],['Store','store'],['Binder','binder'],['(TradingCard|cardDossiers|leaderDossiers)','cardfaces'],['(ProfilePanel|Wallet)','collection']])if(all||names.some(n=>new RegExp('^collection/'+file+'\\.tsx?$|^../assets/packs/'+(script==='stage'?'open':'-')).test(n)))step('Browser: '+script,'python3',[script+'-browser.py','4917'])
}
