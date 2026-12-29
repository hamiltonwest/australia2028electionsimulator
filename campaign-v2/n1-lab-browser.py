"""N1.2: play the seven-day lab at each size, in each version. It ends on day 13 and leaves the device's saved data alone.
Usage: python3 n1-lab-browser.py 4917 [--shots folder]"""
import json,os,sys
from playwright.sync_api import sync_playwright
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
runs=[(1440,900,'B+','main'),(390,844,'B+','main'),(320,640,'B+','recovery'),(1280,720,'A','reversed'),(390,844,'B','hearing'),(844,390,'A','main'),(390,844,'B+','apology'),(1440,900,'B+','apology')]
# Preferred cards for the main script: place a team, keep it, bank a story, spend it.
plans={7:'market doors volunteers',8:'office radio media',9:'tv forum volunteers',10:'prepoll listen phones',11:'hall photo camera',12:'prepoll radio research',13:'hall forum volunteers'}
store="()=>JSON.stringify([Object.entries(localStorage).sort(),Object.entries(sessionStorage).sort()])"
faults="""()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 for(const s of ['.labBar button','.endTurn','.planLead','.tray button','.handSlot','.labIntent'])for(const e of document.querySelectorAll(s)){const b=e.getBoundingClientRect();if(b.width&&(b.left<-3||b.right>innerWidth+3||b.bottom>innerHeight+3))out.push('off screen '+s+' '+Math.round(b.right)+' '+Math.round(b.bottom))}
 return out}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height,version,script in runs:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce',accept_downloads=True);p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)+(e.stack or '')[:900]))
  tag=f'{version.replace("+","p")}_{script}_{width}'
  def shot(n):
   if shots:p.wait_for_timeout(350);p.screenshot(path=f'{shots}/lab_{tag}_{n}.png')
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1')
  # A campaign already in progress, and a wallet. Neither may change.
  p.evaluate("""()=>{const k='beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_'
   localStorage.setItem(k+'v2_7_blues_Corio_richard_marles_anthony_albanese',JSON.stringify({experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:'richard_marles',orders:[],seed:9,redraw:false}))
   localStorage.setItem(k+'national_1_ALP_blues',JSON.stringify({experiment:true,party:'ALP',scenario:'blues',seed:6,orders:[]}))}""")
  p.wait_for_timeout(500);p.evaluate("()=>{location.hash='lab'}");p.locator('.labStart form').wait_for()
  before=p.evaluate(store)
  p.get_by_label('Version').select_option(version);p.get_by_label('Script').select_option('main' if script=='apology' else script)
  if script=='apology':p.get_by_label('New Card').select_option('apology')
  p.get_by_label('Record This Session').check();shot('0')
  p.get_by_role('button',name='Start').click()
  first=9 if script in ('hearing','apology') else 7
  for day in range(first,14):
   p.locator('.labDay',has_text=f'Day {day} of 21').wait_for();p.locator('[data-card]').first.wait_for(state='attached')
   p.wait_for_timeout(700 if day==first else 150)
   for x in p.evaluate(faults):raise AssertionError((tag,day,x))
   shot(f'{day}a')
   want=plans[day].split()
   for k in range(3):
    cards=p.locator(f'.s{k} [data-card]');ids=cards.evaluate_all('e=>e.map(x=>x.dataset.card)')
    cards.nth(ids.index(want[k]) if want[k] in ids else 0).evaluate('e=>e.click()')
   p.wait_for_function("()=>document.querySelectorAll('[data-card][aria-pressed=true]').length===3")
   if script=='apology' and day==9:
    assert 'Lost Yesterday' in p.locator('.labIntent').inner_text()
    p.locator('.chip',has_text='Make It a Public Apology').click();assert p.locator('[data-card=apology][aria-pressed=true]').count()==1
   if script=='apology' and day==10:assert 'To Win Back' in p.locator('.labIntent').inner_text()
   # If that costs too much, take the cheapest card in each row.
   if p.locator('.endTurn').is_disabled():
    p.evaluate("""()=>{for(const row of document.querySelectorAll('.suit')){const c=[...row.querySelectorAll('[data-card]')].sort((a,b)=>a.querySelector('.coin').textContent-b.querySelector('.coin').textContent)[0];if(c.getAttribute('aria-pressed')!=='true')c.click()}}""")
   if day==10 and version=='B+' and script=='main':assert 'Spend the Norlane Team' in p.locator('.chips').text_content(),p.locator('.planBar').inner_text()
   shot(f'{day}b')
   for x in p.evaluate(faults):raise AssertionError((tag,day,'planned',x))
   if day==first:
    p.locator('.planLead').click();shot('details');p.keyboard.press('Escape')
   p.locator('.endTurn').evaluate('e=>{e.click();e.click()}')
   sheet=p.locator('.labSheet[open]');sheet.wait_for();assert f'Day {day}' in sheet.inner_text();shot(f'{day}c')
   sheet.locator('.labActions button').click()
  p.locator('.labDebrief').wait_for();text=p.locator('.labDebrief').inner_text();shot('end')
  assert 'forecast, not a result' in text and 'Day 14' in text
  p.locator('.labStops button').first.click()
  with p.expect_download() as got:p.get_by_role('button',name='Save Session File').click()
  data=json.load(open(got.value.path()));kinds=[e['type'] for e in data['events']]
  assert kinds.count('deal')==kinds.count('commit')==14-first and len(data['results'])==14-first and data['dayFourteen'],kinds
  if script=='apology':assert sum('Apology kept' in r['text'] for h in data['results'] for r in h['receipts'])==1
  if version!='B+':assert not any('Team' in r['source'] or 'team' in r['text'] for h in data['results'] for r in h['receipts'])
  assert p.evaluate(store)==before,'the lab changed saved data'
  p.get_by_role('button',name='Replay').click();p.locator('.labDay',has_text=f'Day {first} of 21').wait_for()
  p.reload();p.locator('.labStart form').wait_for();assert p.evaluate(store)==before
  p.get_by_role('button',name='Main Menu').click();p.locator('.dkView').wait_for()
  assert not errors,errors
  print(width,height,version,script,'passed');p.close()
 b.close()
