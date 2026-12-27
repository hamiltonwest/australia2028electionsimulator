"""N1.4 and HQ2: a full 21-day local campaign on the new card rules with the campaign office, from the setup switch to election night.
It uses its own save, pays no rewards, and leaves a current-rules campaign alone.
Usage: python3 new-rules-browser.py 4917 [--shots folder]"""
import json,os,re,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import seed_collection
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
faults="""()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 for(const slot of document.querySelectorAll('.handSlot')){const b=slot.getBoundingClientRect();if(!b.width)continue
  const n=slot.querySelector('.pcName').textContent
  if(slot.querySelector('.pcNote').scrollHeight>(innerWidth<981?53:36))out.push('effects cut '+n+' | '+slot.querySelector('.pcNote').textContent)
  const pic=slot.querySelector('.pcArt').getBoundingClientRect(),tag=slot.querySelector('.siteTag'),tab=slot.querySelector('.cardTab'),head=slot.closest('.suit').querySelector('.suitHead')?.getBoundingClientRect()
  if(pic.height<(innerHeight<700?50:75))out.push('small picture '+n+' '+Math.round(pic.height));if(tag&&tag.getBoundingClientRect().top<pic.bottom-6)out.push('label on the picture '+n)
  if(tag&&[...tag.children].some(e=>!e.classList.contains('srOnly')&&e.scrollWidth>e.clientWidth+1&&e.tagName==='SPAN'&&e.textContent.length<16))out.push('label cut '+n+' | '+tag.textContent)
  if(tab){const t=tab.getBoundingClientRect();if(t.left<0||t.right>innerWidth)out.push('tab off screen '+n);if(head&&head.width&&t.top<head.bottom-1&&t.left<head.right&&t.right>head.left)out.push('tab under the row name '+n+' '+Math.round(head.bottom-t.top))}
  for(const l of slot.querySelectorAll('.effectLine'))if(l.scrollWidth>l.clientWidth+(innerWidth<375?8:2))out.push('line long '+n+' | '+l.textContent)
  for(const e of slot.querySelectorAll('.effect>[aria-hidden]'))if(e.scrollWidth>e.clientWidth+(innerWidth<375?16:1))out.push('effect short '+n+' | '+e.textContent)}
 return out}"""
# Prefer cards that use the new jobs, then anything affordable.
choose="""()=>{const want=['doors','photo','night','letters','forum','listen','radio','camera','research','phones','digital','press','volunteers','union','hall','tv','office','home','swing','prepoll','queue','mobile','church','sausage']
 for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>(want.indexOf(a.dataset.card)+99)%99-(want.indexOf(b.dataset.card)+99)%99)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}"""
cheap="""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}"""
# What each Next tag promises. A row with a note first promises only the note.
ahead="()=>[0,1,2].map(k=>{const b=document.querySelector('.s'+k+' .nextTag b').textContent,l=document.querySelector('.s'+k+' .nextTag').getAttribute('aria-label');return /only|first|fills|Reshuffle|Low Support|Due tomorrow|Reserved/.test(b+l.split('. ')[0])?'':b.split(', then ')[0]})"
total=[0,0];missed=[]
office="()=>{const out=[];for(const e of document.querySelectorAll('.office button,.office b,.office small,.office p')){const b=e.getBoundingClientRect();if(!b.width)continue;if(b.right>innerWidth+1||b.left<-1)out.push('office off screen '+e.textContent.slice(0,30));if(e.tagName==='BUTTON'&&b.height<43.5)out.push('office small '+e.textContent.slice(0,30))}return out}"
tray="()=>{const out=[];for(const e of document.querySelectorAll('.tray-office button,.tray-office p,.tray-office b')){const b=e.getBoundingClientRect();if(!b.width)continue;if(b.right>innerWidth+1)out.push('tray off screen '+e.textContent.slice(0,30));if(e.tagName==='BUTTON'&&b.height<43.5)out.push('tray small '+e.textContent.slice(0,30)+b.height)}return out}"
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 bad=[]
 for width,height,seed in [(1440,900,55),(390,844,246),(320,640,12)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)+(e.stack or '')[:500]))
  def shot(n):
   if shots:p.wait_for_timeout(350);p.screenshot(path=f'{shots}/new_{width}_{n}.png')
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  key=p.evaluate("""s=>{const k='beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_Dickson_ali_france_anthony_albanese',run={experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:s,redraw:false}
   localStorage.setItem(k,JSON.stringify(run));localStorage.setItem(k+'_newrules',JSON.stringify({...run,rules:'new',practice:true,office:[],deck:true}));return k}""",seed)
  seed_collection(p);p.locator('.bd-ticket[data-seat="Dickson"]').click();p.wait_for_timeout(200)
  if p.locator('.bd-dock').is_visible():p.locator('.bd-steps button').nth(2).click();p.wait_for_timeout(450)
  p.get_by_role('radio',name='New Rules Preview').click();shot('setup')
  (p.locator('.bd-dock .bd-start') if p.locator('.bd-dock').is_visible() else p.locator('.bd-race .bd-start')).click()
  p.locator('.cdesk.bd').wait_for(state='detached');p.locator('.loadScreen').wait_for(state='detached')
  def resume():
   p.locator('.bd-ticket[data-seat="Dickson"]').click();p.wait_for_timeout(200)
   if p.locator('.bd-dock').is_visible():p.locator('.bd-steps button').nth(2).click();p.wait_for_timeout(450)
   p.get_by_role('radio',name='New Rules Preview').click()
   (p.locator('.bd-dock .bd-start') if p.locator('.bd-dock').is_visible() else p.locator('.bd-race .bd-start')).click()
   p.locator('.cdesk.bd').wait_for(state='detached');p.locator('.loadScreen').wait_for(state='detached')
  before=p.evaluate("k=>[localStorage.getItem(k),JSON.stringify(Object.entries(localStorage).filter(([n])=>!n.includes('_newrules')&&!n.includes('campaign_v2_7')).sort())]",key)
  seen=set();evenings=[];shown=None
  def visit(day):
   """Buy what is affordable, look at the map and come back, reload, and leave."""
   o=p.locator('.officeOver');evenings.append(day);assert f'Evening {day} of 21' in o.inner_text(),o.inner_text()[:80]
   bad.extend((width,day,x) for x in p.evaluate(office))
   if day in (1,9):shot(f'office{day}')
   if day in (1,9,19):
    # The wall follows the campaign: one graph point a day, and both figures add to 100.
    o.get_by_role('button',name='Campaign Wall').click();wall=o.locator('.wallTab');wall.wait_for();bad.extend((width,day,x) for x in p.evaluate(office));shot(f'wall{day}')
    label=wall.locator('.wallGraph').get_attribute('aria-label');assert f'after {day} days' in label,label;n=[float(x) for x in re.findall(r'([\d.]+)%',label)];assert abs(sum(n)-100)<.11,label
    o.get_by_role('button',name='Tonight’s Offers').click();o.locator('.ofGrid,.ofSwaps').wait_for()
   if day==3:
    p.get_by_role('button',name='See the Map').click();p.locator('.ofReturn').wait_for();shot('peek');p.locator('.ofReturn').click();o.locator('.office').wait_for()
   if o.locator('.ofSwaps').count():
    assert day in (7,15);shot(f'swap{day}');bad.extend((width,day,x) for x in p.evaluate(office))
    o.locator('.ofSwaps button').nth(0 if day==7 else 3).click();o.locator('.ofGrid').wait_for();seen.add('exchange')
   else:assert day not in (7,15)
   for k in range(4):
    c=o.locator('.ofCard:not([data-no])')
    if not c.count():break
    names=c.locator('.ofName').all_inner_texts();want=['Community Forum','Emergency Team','Campaign Bus','Local Hero','Friendly Press'];j=next((names.index(n) for n in want if n in names),0)
    c.nth(j).click();was=int(o.locator('.ofPower b').inner_text());price=int(c.nth(j).locator('.ofPrice').inner_text().split()[-2]);label=o.locator('.ofGo').inner_text();o.locator('.ofGo').click();p.wait_for_timeout(60)
    now=int(o.locator('.ofPower b').inner_text());assert now==was-price,(width,day,names[j],label,was,price,now);seen.add('bought')
   stock=o.locator('.ofGrid').inner_text();booked=o.locator('.ofNext .booked').count()
   if day==5:
    p.reload();resume();p.locator('.officeOver .ofGrid').wait_for();assert p.locator('.ofGrid').inner_text()==stock,'the desk changed on reload'
   p.locator('.ofOn').click();p.locator('.officeOver').wait_for(state='detached')
   if booked:
    p.locator('[data-card]').first.wait_for(state='attached');assert 'arrived as promised' in p.evaluate("()=>document.body.innerText") or p.locator('.news').count();seen.add('booking')
  for day in range(1,22):
   for _ in range(5):
    p.wait_for_timeout(120)
    if p.locator('.officeOver[open]').count():visit(day-1);continue
    if p.locator('dialog.paperStage[open] .paperStories').count():
     p.locator('.paperStories .paperChoose').nth(1).click();p.locator('dialog.pressResult[open] .advance').click();p.locator('dialog[open]').wait_for(state='detached');continue
    if p.locator('.htvEvent').count():
     p.locator('.htvDeal').first.click();p.locator('.htvPrint').click();p.locator('.htvEvent').wait_for(state='detached');continue
    break
   p.locator('[data-card]').first.wait_for(state='attached')
   if width<980:
    for k in range(3):p.locator('.tray button').nth(k).click();bad+=[(width,day,x) for x in p.evaluate(faults)]
    p.locator('.tray button').nth(0).click()
   else:bad+=[(width,day,x) for x in p.evaluate(faults)]
   if day in (1,4,11):shot(f'{day}a')
   if shown:
    for k,want in enumerate(shown):
     if not want:continue
     names=p.locator(f'.s{k} .pcName').all_inner_texts() if k else p.locator('.s0 .siteTag').all_inner_texts();whole=' | '.join(names).replace('\u2011','-');total[1]+=1
     if want in whole:total[0]+=1
     else:missed.append((width,day,k,want,whole))
   p.evaluate(choose);p.wait_for_timeout(40)
   if day==6:p.locator(f'.s{0 if width<980 else 1} .nextTag').click();p.locator('.deckSheet[open]').wait_for();shot('deck');p.locator('.deckSheet[open] header button').click()
   if day%2==0:
    p.locator('.decisionToggle').click();t=p.locator('.tray-office[open]');t.wait_for();bad+=[(width,day,x) for x in p.evaluate(tray)]
    if day in (2,10):shot(f'tray{day}')
    act=t.locator('.tileSide button:enabled',has_text='Play')
    if act.count():
     act.first.click()
     if t.locator('.sure').count():t.get_by_role('button',name='Confirm').click()
     t.wait_for(state='hidden');seen.add('advantage')
     if 'played' not in seen:shot('played');seen.add('played')
     p.evaluate(choose)
    else:t.locator('.boardClose').click()
    p.wait_for_timeout(40)
   if p.locator('.endTurn').is_disabled():p.evaluate(cheap);p.wait_for_timeout(40)
   # The bar's own offer is the last way out, as it is for a player.
   if p.locator('.endTurn').is_disabled():p.locator('.planBar').get_by_role('button',name='instead').first.click();p.wait_for_timeout(40)
   if p.locator('.chip',has_text='Spend Your Team').count():p.locator('.chip',has_text='Spend Your Team').click();seen.add('team spent');shot('team')
   if day in (4,11):shot(f'{day}b')
   if day==4:p.locator('.planLead').click();shot('details');p.keyboard.press('Escape')
   assert p.locator('.endTurn').is_enabled(),(width,day,p.locator('.planBar').inner_text())
   shown=p.evaluate(ahead) if day<21 else None
   if width>980:assert p.locator('.planMain').bounding_box()['height']==78,'the plan bar must keep one height'
   p.locator('.endTurn').click();d=p.locator('dialog[open]');d.wait_for()
   if d.locator('.onTheMap').count():
    if 'map lines' not in seen and day>1:d.locator('.onTheMap').scroll_into_view_if_needed();shot('report');seen.add('map lines')
   d.locator('.advance,.commit').first.click();p.locator('dialog[open].resolution:not(.pressResult)').wait_for(state='detached')
  p.locator('.night').wait_for();p.wait_for_timeout(600);shot('night')
  after=p.evaluate("k=>[localStorage.getItem(k),JSON.stringify(Object.entries(localStorage).filter(([n])=>!n.includes('_newrules')&&!n.includes('campaign_v2_7')).sort())]",key)
  assert after[0]==before[0],'the current campaign changed'
  run=json.loads(p.evaluate("k=>localStorage.getItem(k+'_newrules')",key));assert run['rules']=='new' and len(run['orders'])==21
  if after[1]!=before[1]:
   a,c=dict(json.loads(before[1])),dict(json.loads(after[1]));changed=[k for k in c if a.get(k)!=c[k]];assert not any('wallet' in k or 'reward' in k or 'profile' in k or 'mastery' in k for k in changed),changed
  p.reload();p.wait_for_timeout(500);assert not errors,errors;assert {'map lines','bought','advantage'}<=seen and 'exchange' in seen,seen;assert evenings==list(range(1,20,2)),evenings
  print(width,'passed',sorted(seen));p.close()
 print('next card right',total[0],'of',total[1],missed[:6]);assert total[0]/total[1]>.93
 # The current rules cut the same tag , so it is not a fault of the new cards.
 bad=[x for x in bad if not x[2].endswith('| +9 today')]
 for x in sorted(set((w,m) for w,_,m in bad)):print('FAULT',x)
 b.close();sys.exit(bool(bad))
