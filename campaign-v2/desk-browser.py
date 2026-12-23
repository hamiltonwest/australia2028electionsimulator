"""Play the beta desk for 21 days at each size. Nothing may be cut off, hidden or pushed off screen.
Usage: python3 desk-browser.py 4917 [--shots folder] [--webkit]
--webkit runs the engine Safari uses. Install it once with: python3 -m playwright install webkit"""
import os,re,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
sizes=[(1280,720,'local','ALP'),(1440,900,'national','COA'),(1920,1080,'local','ALP'),(1024,768,'national','ALP'),(375,812,'national','COA'),(320,640,'local','ALP'),(320,640,'national','ALP')]
cheapest="""()=>{for(const row of document.querySelectorAll('.suit')){
 const cards=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)
 if(cards[0].getAttribute('aria-pressed')!=='true')cards[0].click()}}"""
# Text that runs past its card, controls outside the window, and sideways scroll.
faults="""()=>{
 const out=[],seen=e=>{const b=e.getBoundingClientRect();return b.width&&b.height&&getComputedStyle(e).visibility!=='hidden'}
 for(const slot of document.querySelectorAll('.handSlot'))if(seen(slot)){
  const card=slot.querySelector('[data-card]').getBoundingClientRect(),name=slot.querySelector('.pcName').textContent
  const face=slot.querySelector('.pcard'),zone=s=>slot.querySelector(s).offsetHeight
  // Every card has the same zones, whatever is printed in it.
  if(zone('.pcHead')!==36||zone('.pcLine')!==22||zone('.pcText')!==41)out.push('zones move '+name+' '+[zone('.pcHead'),zone('.pcLine'),zone('.pcText')])
  const title=slot.querySelector('.pcName');if(!(innerWidth<375&&title.dataset.long==='very')&&title.scrollHeight>title.clientHeight+3||title.scrollWidth>title.clientWidth+1)out.push('name cut '+name)
  if(slot.querySelector('.pcNote').scrollHeight>33)out.push('effects cut '+name+' | '+slot.querySelector('.pcNote').textContent)
  for(const l of slot.querySelectorAll('.effectLine'))if(l.scrollWidth>l.clientWidth+(innerWidth<375?8:2))out.push('line long '+name+' | '+l.textContent)
  for(const e of slot.querySelectorAll('.effect>[aria-hidden]'))if(e.scrollWidth>e.clientWidth+(innerWidth<375?16:1))out.push('effect short '+name+' | '+e.textContent)
  if(slot.querySelector('.pcLine').scrollWidth>slot.querySelector('.pcLine').clientWidth+1)out.push('reach '+name)
  if(face.offsetWidth<slot.querySelector('[data-card]').offsetWidth-1)out.push('face does not fill '+name)
 }
 for(const card of document.querySelectorAll('.reportCard .pcard'))if(card.querySelector('.pcReach').getBoundingClientRect().right>card.getBoundingClientRect().right-2)out.push('report reach cut')
 for(const s of ['.topBar .you','.topBar .menuButton','.decisionToggle','.endTurn','.planLead','.newsBar','.meter','.tray button','.mapTools button','.pairsButton','.news .alert','.handSlot'])for(const e of document.querySelectorAll(s))if(seen(e)){
  const b=e.getBoundingClientRect()
  if(b.left<-1||b.right>innerWidth+1||b.top<-1||b.bottom>innerHeight+1)out.push('off screen '+s)
 }
 const bar=document.querySelector('.topBar')
 if(bar){const parts=[...bar.children].filter(e=>e.matches(':not([popover])')&&seen(e)).map(e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom,name:e.className}})
  for(const a of parts)for(const b of parts)if(a.name<b.name&&!(a.name==='score'&&b.name==='you')&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)out.push('overlap '+a.name+' / '+b.name+' '+Math.round(Math.min(a.right,b.right)-Math.max(a.left,b.left)))}
 const action=document.querySelector('.actions'),stats=[...document.querySelectorAll('.stat')]
 if(action&&stats.some(e=>{const a=e.getBoundingClientRect(),b=action.getBoundingClientRect();return a.right>b.left+6&&a.bottom>b.top&&a.top<b.bottom}))out.push('stats under Decisions')
 const sheet=document.querySelector('.paperStage[open] .paper28');if(sheet&&sheet.scrollHeight>sheet.offsetHeight+2)out.push('newspaper runs off its page')
 for(const e of document.querySelectorAll('.paperStage[open],.paperStage[open] .paper28,.paperName,.paperAd div,.paperStory h3'))if(e.scrollWidth>e.clientWidth+1)out.push('newspaper overflows '+e.className)
 // The cards never reach the plan bar or the news.
 const foot=document.querySelector('.planBar')?.getBoundingClientRect().top,head=document.querySelector('.news')?.getBoundingClientRect().bottom
 for(const e of document.querySelectorAll('.handSlot'))if(seen(e)){const b=e.getBoundingClientRect();if(b.bottom>foot+1||b.top<head)out.push('card over a bar')}
 if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 return out}"""
with sync_playwright() as w:
 b=w.webkit.launch() if '--webkit' in sys.argv else w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 problems=[]
 for width,height,mode,party in sizes:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
  p.set_default_timeout(9000)
  errors=[];taken=set()
  p.on('pageerror',lambda e:errors.append(str(e)))
  def shot(name):
   if shots and name not in taken:
    taken.add(name);p.wait_for_timeout(250);p.screenshot(path=f'{shots}/{mode}{width}_{name}.png')
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  p.evaluate("""([party])=>{const x='beta_'+document.querySelector('meta[name=campaign-build]').content+'_'
   localStorage.setItem(x+'campaign_national_1_'+party+'_blues',JSON.stringify({experiment:true,party,scenario:'blues',seed:6,orders:[]}))
   localStorage.setItem(x+'campaign_v2_7_blues_Dickson_ali_france_anthony_albanese',JSON.stringify({experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:6,redraw:false}))}""",[party])
  start_national(p,party) if mode=='national' else start_local(p)
  def check(when):
   for x in p.evaluate(faults):problems.append((mode,width,when,x))
  # Every number opens its panel. Escape closes it and returns focus.
  for k in range(p.locator('.stat').count()):
   p.locator('.stat').nth(k).click()
   panel=p.locator('.panel:popover-open');panel.wait_for()
   box=panel.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width and box['y']+box['height']<=height,box
   assert panel.locator('dt').first.inner_text()=='Now'
   p.keyboard.press('Escape');assert not panel.count()
  for s in ('.you','.score','.menuButton'):
   p.locator(s).click(position={'x':14,'y':12});p.locator('.panel:popover-open').wait_for();p.keyboard.press('Escape')
  p.locator('.menuButton').click();p.locator('.menuRow').first.click()
  assert p.locator('.gallery[open] .creditGrid figure').count()==50
  for x in p.evaluate("""()=>[...document.querySelectorAll('.gallery .creditGrid figure')].flatMap(f=>{f.style.contentVisibility='visible';const a=f.querySelector('.fcFace'),n=f.querySelector('h3').textContent
   return a.scrollHeight>a.clientHeight+1||a.querySelector('.fcArt').clientHeight<50||a.querySelector('.fcFoot').getBoundingClientRect().bottom>a.getBoundingClientRect().bottom+1?['full card overflows '+n]:[]})"""):problems.append((mode,width,'gallery',x))
  p.locator('.galleryHead button').click()
  p.locator('.decisionToggle').click()
  assert p.locator('.decisionDrawer[open] section').count()>=3
  p.keyboard.press('Escape');assert not p.locator('.decisionDrawer[open]').count()
  # Reading a card never plays it. Playing from the reader does.
  if width<980:p.locator('.tray button').nth(1).click()
  read=lambda:p.locator('.s1 .readCard').first.evaluate('e=>e.click()')
  read();p.locator('.reader[open]').wait_for()
  face=p.locator('.reader .fullCard');box=face.bounding_box();assert box['y']>=0 and box['y']+box['height']<=height and box['x']>=0 and box['x']+box['width']<=width,box
  shot('reader')
  p.keyboard.press('Escape');p.locator('.reader').wait_for(state='detached');assert not p.locator('[data-card][aria-pressed=true]').count()
  read();p.locator('.readPlay').click();p.locator('.reader').wait_for(state='detached')
  assert p.locator('.s1 [data-card]').first.get_attribute('aria-pressed')=='true'
  p.locator('.planUndo').click();assert not p.locator('[data-card][aria-pressed=true]').count()
  # Pins cost nothing, one tap releases them, and Undo steps back once. A phone shows them once the plan is full.
  if width<980:
   p.evaluate(cheapest);p.locator('.tray button').nth(1).click()
  else:p.locator('.s1 [data-card]').last.click()
  pin=p.locator('.s1 .holdButton').first;spent=p.locator('.staminaText').inner_text();label=pin.get_attribute('aria-label').split(' · ')[-1];pin=p.locator(f'.s1 .holdButton[aria-label$="{label}"]')
  pin.evaluate('e=>e.click()');assert '1 pinned' in p.locator('.pinCount').text_content() and p.locator('.staminaText').inner_text()==spent
  p.locator('.s1 .pinned [data-card]').click();assert '0 pinned' in p.locator('.pinCount').text_content()
  p.locator('.planUndo').click();assert pin.get_attribute('aria-pressed')=='true'
  pin.press('Space');assert '0 pinned' in p.locator('.pinCount').text_content()
  # The news opens in full, and a numbered pin on the map plays its card.
  p.locator('.newsBar').click();p.locator('.briefing').wait_for();assert p.locator('.briefing section').count()>=4
  box=p.locator('.briefing').bounding_box();assert box['x']>=0 and box['x']+box['width']<=width+1 and box['y']+box['height']<=height,box
  shot('briefing');p.keyboard.press('Escape');assert not p.locator('.briefing').count()
  while p.locator('.planUndo').is_enabled():p.locator('.planUndo').click()
  if width<980:p.locator('.tray button').nth(0).click()
  if mode=='local' and p.locator('.venuePin').count()==3:
   p.locator('.venuePin').nth(1).click();assert p.locator('.s0 [data-card]').nth(1).get_attribute('aria-pressed')=='true'
  if width<980:
   # Three taps make a plan, every card is in view without scrolling, and the spares tell the truth about a swap.
   while p.locator('.planUndo').is_enabled():p.locator('.planUndo').click()
   for k in range(3):
    if p.locator(f'.s{k} [data-card][aria-pressed=true]').count():p.locator('.tray button').nth(k).click();p.locator(f'.s{k} [data-card][aria-pressed=true]').click()
   p.locator('.tray button').nth(0).click()
   for k in range(3):
    assert p.locator('.suit:visible').get_attribute('class')==f'suit s{k}'
    assert p.evaluate("()=>{const bar=document.querySelector('.planBar').getBoundingClientRect().top;return [...document.querySelectorAll('.handSlot')].filter(e=>e.offsetParent).every(e=>e.getBoundingClientRect().bottom<=bar)}"),'card under the plan bar'
    costs=p.locator(f'.s{k} .token').all_inner_texts();p.locator(f'.s{k} [data-card]').nth(costs.index(min(costs))).click()
   total=lambda:(int(re.search(r'-?\d+',p.locator('.staminaText strong').inner_text())[0]),int(re.search(r'\d+',p.locator('.planOutcome').inner_text())[0]))
   checked=0
   for k in range(3):
    p.locator('.tray button').nth(k).click()
    for j in range(p.locator(f'.s{k} [data-card]').count()):
     note=p.locator(f'.s{k} .handSlot').nth(j).locator('.swapNote')
     if not note.count() or note.get_attribute('data-warn'):continue
     said=note.locator('>span').text_content().replace('−','-');was=total()
     stamina=re.search(r'([+-]\d+) stamina',said);reach=re.search(r'([+-]\d+) reach',said)
     p.locator(f'.s{k} [data-card]').nth(j).click();p.wait_for_timeout(30);now=total()
     assert (now[0]-was[0],now[1]-was[1])==(int(stamina[1]) if stamina else 0,int(reach[1]) if reach else 0),(said,was,now)
     assert p.locator('.suit:visible').get_attribute('class')==f'suit s{k}';checked+=1
     p.locator('.planUndo').click()
   assert checked
   # The pair list fills the plan in one tap and one Undo takes it back.
   if p.locator('.pairsButton').count():
    before=p.locator('.tray').inner_text();p.locator('.pairsButton').click();shot('pairs')
    row=p.locator('.pairSheet li button:enabled').first;promised=re.search(r'(\d+) reach',row.inner_text())[1];row.click()
    p.wait_for_timeout(30);assert str(total()[1])==promised and p.locator('.thread[data-on]').count()
    p.locator('.planUndo').click();assert p.locator('.tray').inner_text()==before
   # The map opens and folds away.
   p.locator('.tray button').nth(0).click()
   p.locator('.mapToggle').click();assert not p.locator('.handSlot:visible').count() and p.locator('.modes').is_visible();shot('map');p.locator('.mapToggle').click()
  # A rally costs 10 Unity. The bar, the panel and the dispatch must agree.
  promised=''
  turns=0;rows=set();asked=0
  while turns<21:
   p.locator('.cdesk .when').wait_for()
   # The local campaign sometimes asks a question before the next cards are dealt.
   if p.locator('dialog.paperStage[open] .paperStories').count():
    shot('question');check('question '+str(turns+1))
    assert p.locator('.paperStories .paperBox li').count()==6
    asked+=1;n=asked%3
    said=p.locator('.paperStory').nth(n).locator('.paperBox').inner_text()
    p.locator('.paperStories .paperChoose').nth(n).click()
    p.locator('dialog.pressResult[open]').wait_for()
    # Every figure in the late edition was printed on the answer.
    for figure in p.locator('.pressResult .paperBox strong').all_inner_texts():assert figure in said,(figure,said)
    shot('answer');check('answer '+str(turns+1));p.locator('dialog.pressResult[open] .advance').click()
    p.locator('dialog[open]').wait_for(state='detached')
   # Local campaigns stop on the evening of day 8 for preference deals (H3). Take the Greens Swap and print.
   if mode=='local' and turns==8:
    p.locator('.htvEvent').wait_for();check('deals');shot('deals')
    p.locator('.htvDeal').nth(1).click();p.locator('.htvPrint').click();p.locator('.htvEvent').wait_for(state='detached')
   p.locator('[data-card]').first.wait_for(state='attached')
   if p.locator('.news .alert').count():shot('alert')
   turns+=1
   counts=tuple(p.locator(f'.s{k} [data-card]').count() for k in range(3));rows.add(counts)
   assert counts[0]==3 and all(1<=n<=3 for n in counts[1:]),counts
   assert p.locator('.rowLimit').count()==sum(n<3 for n in counts[1:])
   left=21-turns;assert p.locator('.when').get_attribute('aria-label').startswith('Election Day,' if not left else f'{left} Day'+('' if left==1 else 's')+' to Go,'),(turns,p.locator('.when').get_attribute('aria-label'))
   if width<980:
    for k in (1,2,3):
     p.locator('.tray button').nth(k-1).click();assert p.locator('.suit:visible').count()==1
     check(f'turn {turns} row {k}')
   else:check(f'turn {turns}')
   if p.locator('.hearingSwap').count():
    if width<980:p.locator('.tray button').nth(1).click()
    shot('swap')
   p.evaluate(cheapest)
   # A risky, dear plan every third turn moves the attributes both ways.
   if turns%3==1 and p.locator('[data-card=rally]').count():p.locator('[data-card=rally]').evaluate("e=>e.getAttribute('aria-pressed')!=='true'&&e.click()")
   if turns%4==0 and p.locator('[data-card=blitz]').count():p.locator('[data-card=blitz]').evaluate("e=>e.getAttribute('aria-pressed')!=='true'&&e.click()")
   if p.locator('.endTurn').is_disabled():
    check(f'turn {turns} short');shot('short')
    if p.locator('.fix').count():p.locator('.fix').click()
    if p.locator('.endTurn').is_disabled():p.evaluate(cheapest)
   promised=p.evaluate("()=>document.querySelector('.stat .toward')?.lastChild.previousSibling.textContent+'%'") if mode=='local' and p.locator('.stat').first.locator('.toward').count() else ''
   if width<980:p.locator('.tray button').nth(0).click()
   check(f'turn {turns} planned');shot('planned')
   if p.locator('.chips .chip').count():shot('chips')
   p.locator('.endTurn').click()
   dialog=p.locator('dialog[open]')
   dialog.wait_for()
   assert dialog.locator('.reportCard').count()==3
   check(f'turn {turns} report');shot('report')
   if promised:assert promised==p.locator('.stat').first.locator('.statValue').text_content().split('→')[0],(promised,turns)
   if dialog.locator('.abilityCard').count():shot('ability')
   dialog.locator('.advance,.commit').first.click()
   p.locator('dialog[open].resolution:not(.pressResult),dialog[open].bulletin').wait_for(state='detached')
  p.locator('.outcome,.night').first.wait_for();check('election night');shot('end')
  assert not p.locator('[data-card]').count()
  assert not errors,errors
  print(mode,width,'hands seen',sorted(rows),'shots',sorted(taken))
  p.close()
 b.close()
 grouped={}
 for mode,width,when,x in problems:grouped.setdefault((mode,width,x),[]).append(when)
 for (mode,width,x),when in grouped.items():print(mode,width,x,'·',len(when),'times, first at',when[0])
 assert not problems
