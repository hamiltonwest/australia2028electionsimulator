"""Phase E: a national campaign on the new rules, through the first question, the debate and the next two questions.
Usage: python3 events-browser.py 4917 [--shots folder]"""
import json,os,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_national
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
cheap="""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}"""
faults="""()=>{const out=[],s=document.querySelector('.natq');if(!s)return ['no event'];if(s.scrollWidth>s.clientWidth+1)out.push('sideways')
 for(const e of s.querySelectorAll('button')){const b=e.getBoundingClientRect();if(b.height<43.5)out.push('small button '+e.textContent.slice(0,20));if(b.right>innerWidth+1||b.left<-1)out.push('off screen '+e.textContent.slice(0,20))}
 for(const e of s.querySelectorAll('p,b,span,small,li,h2,h3,figcaption'))if(e.childNodes.length&&parseFloat(getComputedStyle(e).fontSize)<12)out.push('small text '+e.textContent.slice(0,20))
 const g=s.querySelector('.nqGo').getBoundingClientRect();if(innerWidth<=700&&g.bottom>innerHeight+1)out.push('answer button off screen');return out}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox']);bad=[]
 for width,height,party in [(1440,900,'ALP'),(390,844,'COA'),(320,640,'ALP')]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def shot(n):
   if shots:p.wait_for_timeout(250);p.screenshot(path=f'{shots}/ev_{width}_{n}.png')
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.locator('.bd-ticket').first.wait_for(state='attached')
  start_national(p,party,'New Rules Preview')
  saved=lambda:p.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.includes('campaign_national')&&k.endsWith('_newrules'));return JSON.parse(localStorage.getItem(k))}")
  seen=[]
  for step in range(90):
   p.wait_for_timeout(140)
   s=saved();day=len(s['orders'])
   if day>=7:break
   if p.locator('.natq').count():
    bad+=[(width,day,x) for x in p.evaluate(faults)]
    if p.locator('.nqRecap').count():shot(f'recap{day}');p.locator('.nqGo').click();seen.append(('recap',day));continue
    go=p.locator('.nqGo');assert go.is_disabled();debate=p.locator('.nqRounds').count();n=len((s.get('answers') or [])[-1]) if s.get('answers') and debate and len(s['answers'])==2 else 0
    shot(f"{'debate'+str(n) if debate else 'question'}{day}")
    # Escape can't skip it, and a reload brings the same one back.
    p.keyboard.press('Escape');p.wait_for_timeout(60);assert p.locator('.natq').is_visible()
    if day==2 or n==2:
     text=p.locator('.natq h2').inner_text();p.reload();start_national(p,party,'New Rules Preview');p.locator('.natq').wait_for();assert p.locator('.natq h2').inner_text()==text
    p.locator('.nqOption:enabled').nth(day%2).click();assert p.locator('.nqOption[aria-checked=true]').count()==1
    # Two taps on the same answer give one answer.
    p.evaluate("()=>{const g=document.querySelector('.nqGo');g.click();g.click()}");p.wait_for_timeout(120);seen.append(('answer',day));continue
   if p.locator('.officeOver[open] .ofOn').count():
    p.locator('.ofOn').click();continue
   if p.locator('.officeOver .ofSwaps').count():p.locator('.ofSwaps button').last.click();continue
   if p.locator('dialog.bulletin[open]').count():
    if day in (2,4):assert ('National Question' if day==2 else 'To the Debate') in p.locator('.bulletin .commit').inner_text()
    p.locator('.bulletin .commit').click();continue
   if p.locator('[data-card]').count():
    if day in (3,5) and width>980:assert p.locator('.news').inner_text()
    p.evaluate(cheap);p.wait_for_timeout(60);p.locator('.endTurn').click();continue
  s=saved();assert [len(a) for a in s['answers']]==[1,4,1],s['answers'];assert ('recap',4) in seen and ('recap',2) in seen,seen
  assert not errors,errors
  print(width,party,'passed',flush=True);p.close()
 for x in sorted(set(bad)):print('FAULT',x)
 b.close();sys.exit(bool(bad))
