"""Every card in a full binder fills its sleeve, and none of its text runs over the next line.
Usage: python3 card-shape-browser.py 4917"""
import json,os,sys
from playwright.sync_api import sync_playwright
C=[x for x in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'collection/catalogue.json')))['cards'] if not x.get('hidden')]
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for size in ((1366,900),(390,844)):
  p=b.new_page(viewport={'width':size[0],'height':size[1]},reduced_motion='reduce');seen=set();bad=[]
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.evaluate('v=>localStorage.setItem("es2028_campaign_cards_v1",v)',json.dumps({'dust':0,'dustCredited':1,'opened':0,'owned':{},'betaCards':[c['id'] for c in C]}));p.reload()
  p.locator('.albumBalance').click();p.locator('.albumSwitch').click();p.wait_for_timeout(1200)
  while True:
   p.wait_for_timeout(300)
   for name,ok in p.evaluate("""()=>[...document.querySelectorAll('.side:not([inert]) .pocket.mini[data-card]')].filter(e=>e.querySelector('.fitCard .tc-front')).map(e=>{
     const card=e.querySelector('.fitCard').getBoundingClientRect(),face=e.querySelector('.tc-front').getBoundingClientRect(),perks=[...e.querySelectorAll('.cr-perk,.tc-moves>*')]
     return [e.dataset.card,face.height/card.height>.98&&perks.every(x=>x.scrollHeight<=x.clientHeight+3)]})"""):
    seen.add(name)
    if not ok:bad.append(name)
   n=p.locator('.bdTurn.next')
   if n.is_disabled():break
   n.click()
  assert not bad,(size,bad[:10],len(bad));assert len(seen)>200,len(seen);print(size[0],len(seen),'cards the right shape');p.close()
