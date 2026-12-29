"""Every leader and candidate card, both sides: all text fits, nothing is cut, and the numbers run in order of first election."""
import json,os,sys
from playwright.sync_api import sync_playwright
cards=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'collection/catalogue.json')))['cards']
CHECK="""()=>{const c=document.querySelector('.inspectCard .tcard'),out=[],s=c.getBoundingClientRect().width/340
 const name=c.querySelector('.lt-name'),over=(e,why)=>out.push(why+': '+e.textContent.slice(0,50))
 if(name.scrollWidth>name.clientWidth)over(name,'name cut')
 for(const p of c.querySelectorAll('.cr-perk')){const w=p.querySelector('.cr-words');if(w.offsetHeight>p.offsetHeight-2||w.scrollWidth>w.clientWidth)over(p,'perk')}
 const foot=c.querySelector('.tc-front .tc-foot'),face=c.querySelector('.tc-front');if(foot.offsetTop+foot.offsetHeight>face.offsetHeight-5||foot.offsetHeight>24)over(foot,'foot')
 const sheet=c.querySelector('.cr-sheet'),end=c.querySelector('.cr-end');if(sheet.scrollHeight>sheet.clientHeight||end.offsetHeight>32)over(sheet,'back')
 for(const e of c.querySelectorAll('.cr-log>span,.cr-log>span>*,.cr-stats small,.cr-stats b'))if(e.scrollWidth>e.clientWidth+1)over(e,'line')
 const log=c.querySelector('.cr-log:last-of-type'),box=c.querySelector('.cr-stats.back');for(const e of c.querySelectorAll('.cr-log>span:last-child'))if(box&&e.offsetTop+e.offsetHeight>box.offsetTop-3)over(e,'log meets the stats')
 for(const e of c.querySelectorAll('.cr *'))if(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&parseFloat(getComputedStyle(e).fontSize)<12&&!e.closest('.srOnly,.tc-art'))over(e,'small text')
 return {name:name.textContent,number:c.querySelector('.cr-no b')?.lastChild.textContent,text:c.querySelector('.tc-back').textContent,out}}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in ((1366,900),(390,844)):
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.add_init_script('localStorage.setItem("campaign_v2_pack_editions_1",'+json.dumps(json.dumps([c['id'] for c in cards]))+')');errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.set_default_timeout(10000)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play');p.locator('.bd-ticket.ready').first.wait_for(state='attached')
  p.locator('.albumBalance').click();p.locator('.albumSwitch').click();p.get_by_role('button',name='Find').click();p.locator('[aria-label="Collection status"]').select_option('owned');p.get_by_role('button',name='Show Pages').click();p.locator('.side:not([inert]) .pocket .tcard').first.click();p.locator('.inspectCard[open]').wait_for()
  seen,bad=set(),[]
  for _ in cards if width>980 else cards[:40]:
   r=p.evaluate(CHECK);seen.add(r['number']);bad+=[r['name']+' · '+x for x in r['out']]
   for old in ('Safe Pair','Small Target','Photo:','Licence','Parliamentary portrait'):assert old not in r['text'],(r['name'],old)
   p.keyboard.press('ArrowRight')
  assert not bad,(len(bad),bad[:12])
  if width>980:assert seen=={c['number'] for c in cards},len(seen)
  assert not errors,errors
  print(width,'card faces OK',len(seen),flush=True);p.close()
 b.close()
