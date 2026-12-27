"""C5: the controls under rough handling, on the new rules. Seven widths, short landscape, 200% zoom, and motion on.
A mistap must never use a card or end a day twice. Usage: python3 feel-browser.py 4917"""
import json,os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import seed_collection
layout="""()=>{const out=[],see=e=>{const b=e.getBoundingClientRect(),s=getComputedStyle(e);return b.width&&b.height&&s.visibility!=='hidden'&&s.opacity!=='0'&&b.bottom>0&&b.top<innerHeight&&b.right>0&&b.left<innerWidth?b:null}
 if(document.documentElement.scrollWidth>innerWidth+1)out.push('page scrolls sideways')
 const e=document.querySelector('.endTurn'),b=e&&see(e);if(!b||b.bottom>innerHeight+1||b.right>innerWidth+1)out.push('End Turn is off screen')
 // Where a finger really lands: walk out from the middle until something else answers. The news strip stays thin on a phone held sideways.
 if(matchMedia('(pointer:coarse)').matches)for(const x of document.querySelectorAll('.cdesk button')){const r=x.getBoundingClientRect();if(r.width<8||!see(x)||innerHeight<600&&x.matches('.alert,.nextTag'))continue
  const cx=r.left+r.width/2,cy=r.top+r.height/2,own=(X,Y)=>{const t=document.elementFromPoint(X,Y);return !!t&&(t===x||x.contains(t))};if(!own(cx,cy))continue
  const go=(dx,dy)=>{let n=0;while(n<30&&own(cx+dx*(n+1),cy+dy*(n+1)))n++;return n},w=go(1,0)+go(-1,0)+1,h=go(0,1)+go(0,-1)+1;if(w<43||h<43)out.push('small target '+(x.getAttribute('aria-label')||x.textContent).slice(0,28)+' '+w+'x'+h)}
 return out}"""
pick="""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox']);bad=[]
 sizes=[(320,640,1),(375,667,1),(390,844,1),(430,932,1),(768,1024,1),(1366,768,1),(1440,900,1),(844,390,1),(720,450,0),(683,384,0)]
 for width,height,full in sizes:
  touch=width<980 and full;ctx=b.new_context(viewport={'width':width,'height':height},has_touch=bool(touch),is_mobile=bool(touch));p=ctx.new_page();p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play';p.goto(url)
  key=p.evaluate("""()=>{const k='beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_Dickson_ali_france_anthony_albanese_newrules'
   localStorage.setItem(k,JSON.stringify({experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:55,redraw:false,rules:'new',practice:true,office:[],deck:true}));return k}""")
  seed_collection(p)
  def enter():
   p.locator('.bd-ticket[data-seat="Dickson"]').click();p.wait_for_timeout(250)
   if p.locator('.bd-dock').is_visible():p.locator('.bd-steps button').nth(2).click();p.wait_for_timeout(500)
   p.get_by_role('radio',name='New Rules Preview').click()
   (p.locator('.bd-dock .bd-start') if p.locator('.bd-dock').is_visible() else p.locator('.bd-race .bd-start')).click()
   p.locator('.cdesk.bd').wait_for(state='detached');p.locator('.loadScreen').wait_for(state='detached');p.locator('[data-card],.officeOver .ofOn,.commit,.advance').first.wait_for(state='attached');p.wait_for_timeout(1200)
  saved=lambda:p.evaluate('k=>JSON.parse(localStorage.getItem(k))',key)
  enter();bad+=[(width,height,x) for x in p.evaluate(layout)]
  chosen=lambda:p.evaluate("()=>[...document.querySelectorAll('.suit')].map(s=>[...s.querySelectorAll('[data-card][aria-pressed=true]')].map(c=>c.dataset.card))")
  # Two cards in one row, tapped together, three times over. One of them is chosen, never both.
  p.evaluate("()=>{const [a,c]=document.querySelectorAll('.s1 [data-card]');for(let k=0;k<3;k++){a.click();c.click()}}");p.wait_for_timeout(80)
  assert len(chosen()[1])<=1,chosen()
  p.evaluate(pick);p.wait_for_timeout(120);mine=chosen();assert all(len(r)==1 for r in mine),mine
  assert len(saved()['orders'])==0
  # Turn the phone, or resize the window, in the middle of a decision.
  p.set_viewport_size({'width':height,'height':width} if touch else {'width':width-60,'height':height});p.wait_for_timeout(300);assert chosen()==mine;p.set_viewport_size({'width':width,'height':height});p.wait_for_timeout(300);assert chosen()==mine
  if full:
   # End the day with a burst: three in the same instant, then three more while it resolves.
   p.evaluate("()=>{const e=()=>document.querySelector('.endTurn');for(let k=0;k<3;k++)e()?.click();for(const t of [30,90,180])setTimeout(()=>e()?.click(),t)}");p.wait_for_function("k=>JSON.parse(localStorage.getItem(k)).orders.length>0",arg=key);p.wait_for_timeout(300)
   assert len(saved()['orders'])==1,len(saved()['orders'])
   # Leave in the middle of the result and come back. The day stands, once.
   first=saved()['orders'][0];p.reload();enter();now=saved()['orders'];assert len(now)==1 and {k:v for k,v in now[0].items() if k!='reply'}=={k:v for k,v in first.items() if k!='reply'},now
   if not touch:
    # Keyboard only: reach a card, choose it, and see where you are.
    for _ in range(9):
     if p.locator('.officeOver[open] .ofOn').count():p.locator('.ofOn').click()
     elif p.locator('.commit:visible,.advance:visible').count():p.locator('.commit:visible,.advance:visible').first.click()
     elif p.locator('[data-card]').count():break
     p.wait_for_timeout(500)
    seen=None
    for _ in range(80):
     p.keyboard.press('Tab')
     if p.evaluate("()=>!!document.activeElement?.dataset?.card"):seen=p.evaluate("()=>{const e=document.activeElement,s=getComputedStyle(e),f=getComputedStyle(e.closest('.frame')??e);return [e.dataset.card,s.outlineStyle!=='none'||s.boxShadow!=='none'||f.outlineStyle!=='none'||f.boxShadow!=='none']}");break
    assert seen and seen[1],('no card reached by keyboard',seen);was=p.evaluate("()=>document.activeElement.getAttribute('aria-pressed')");p.keyboard.press('Enter');p.wait_for_timeout(80);assert p.evaluate("()=>document.activeElement.getAttribute('aria-pressed')")!=was,'Enter did not choose the card'
  assert not errors,errors
  print(width,height,'passed' if full else 'zoomed layout passed',flush=True);ctx.close()
 for x in sorted(set(bad)):print('FAULT',x)
 b.close();sys.exit(bool(bad))
