"""New Campaign on election night: back to the main menu, with the finished campaign cleared and its record kept."""
import json,sys
from playwright.sync_api import sync_playwright
from betastart import *
port=sys.argv[1]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for width,height in ((1440,900),(390,844)):
  for kind in ('local','national'):
   p=b.new_page(viewport={'width':width,'height':height});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.route('https://**',lambda r:r.abort())
   p.goto(f'http://127.0.0.1:{port}/campaign-build/?effects=1#play');p.locator('.bd-ticket').first.wait_for(state='attached')
   if kind=='national':
    p.evaluate("s=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues',JSON.stringify(s))",json.load(open('nationalNight.fixture.json')));start=lambda:start_national(p,'ALP')
    start()
   else:
    start=lambda:start_local(p,'Corio');start()
    p.locator('.menuButton').first.click();p.locator('.devSkip summary').click();p.locator('.devSkip select').select_option('22');p.locator('.devSkip button.menuRow').click()
   p.locator('.nSkipBtn').wait_for()
   tabs=p.locator('.wikiDesk nav button')
   count=p.get_by_role('button',name='Live Count',exact=True)
   if width>980:
    assert count.count()==0 and p.locator('.tvB').is_visible()
   if width<980:
    assert tabs.nth(1).inner_text().strip()=='Live Count' and 'Wikipedia' in tabs.nth(2).get_attribute('aria-label')
    assert not p.locator('.lvBoard').is_visible()
    count.click()
    assert p.locator('.lvBoard').is_visible() and not p.locator('.lvPlay').is_visible()
    assert p.locator('.lvCount').evaluate('e=>e.scrollWidth<=e.clientWidth')
    tabs.first.click()
    p.locator('.lvPlay').wait_for()
    assert not p.locator('.lvBoard').is_visible()
    # Scroll the controls behind the sticky player and check what receives taps.
    assert p.locator('.lvBody').evaluate("""async body=>{
     const player=body.querySelector('.lvPlay'), controls=body.querySelector('.nControls')
     const rect=e=>e.getBoundingClientRect()
     body.scrollTop=rect(controls).top-rect(player).top-rect(player).height/2
     await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
     const b=rect(controls), y=b.top+b.height/2
     const clear=y<rect(player).bottom && [...controls.children].every(button=>{
      const x=rect(button).left+rect(button).width/2
      return !document.elementFromPoint(x,y)?.closest('.nControls')
     })
     body.scrollTop=0
     return clear
    }"""),(kind,'count controls covering video')
   p.locator('.nSkipBtn').click();new=p.get_by_role('button',name='New Campaign');new.wait_for();p.wait_for_timeout(1200)
   saves=lambda:p.evaluate("Object.keys(localStorage).filter(k=>{try{return JSON.parse(localStorage[k]).orders?.length>=20}catch{return false}})")
   assert len(saves())==1,saves()
   past=p.evaluate("JSON.parse(localStorage.campaign_v2_elections_1).length");assert past==1
   if len(sys.argv)>2:
    p.evaluate("window.t=[];const a=performance.now();(function f(){t.push([Math.round(performance.now()-a),+getComputedStyle(document.getElementById('root')).opacity,!!document.querySelector('.lvAfter')]);if(performance.now()-a<2500)requestAnimationFrame(f)})()")
   new.click();p.get_by_role('button',name='Quit Game').wait_for();p.wait_for_timeout(700)
   assert not saves(),saves()
   p.wait_for_function("getComputedStyle(document.getElementById('root')).opacity==='1'",timeout=4000)
   assert p.evaluate("JSON.parse(localStorage.campaign_v2_elections_1).length")==past
   if len(sys.argv)>2:p.screenshot(path=f'{sys.argv[2]}/again_{width}_{kind}.png');p.wait_for_timeout(1500);print(p.evaluate('t.filter((_,i)=>i%4==0)'))
   p.goto('about:blank');p.goto(f'http://127.0.0.1:{port}/campaign-build/?effects=1#play');p.locator('.bd-ticket').first.wait_for(state='attached')
   start();p.wait_for_timeout(2500);assert not p.locator('.lvAfter,.nSkipBtn').count()
   assert not errors,errors;print(width,kind,'passed',flush=True);p.close()
