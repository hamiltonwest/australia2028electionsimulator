"""N1.4, HQ2 and the national swing: full 21-day national campaigns, new card rules with Campaign HQ and current ones, to election night.
Each keeps its own save, the preview pays no rewards, and the results say how the campaign went.
Usage: python3 new-rules-national-browser.py 4917 [--shots folder]"""
import json,os,re,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_national
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'new-rules-browser.py')).read()
pick=lambda name:re.search(name+r'="""(.*?)"""',src,re.S).group(1)
faults,choose,cheap=pick('faults'),pick('choose'),pick('cheap')
line=lambda name:re.search('^'+name+r'="(.*)"$',src,re.M).group(1)
office,tray=line('office'),line('tray')
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 bad=[]
 for width,height,party,fresh in [(1440,900,'ALP',True),(390,844,'COA',True),(390,844,'ALP',False)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(12000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)+(e.stack or '')[:500]))
  def shot(n):
   if shots:p.wait_for_timeout(350);p.screenshot(path=f'{shots}/nat_{width}_{party}_{"new" if fresh else "cur"}_{n}.png')
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  start_national(p,party,'New Rules Preview' if fresh else None)
  saves=lambda:p.evaluate("()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k.includes('campaign_national_1')))")
  other=lambda:{k:v for k,v in saves().items() if k.endswith('_newrules')!=fresh}
  rewards=lambda:p.evaluate("()=>JSON.stringify(Object.entries(localStorage).filter(([k])=>/wallet|reward|profile|mastery/.test(k)).sort())")
  before,paid=other(),rewards();seen=set();evenings=[]
  def visit(day):
   o=p.locator('.officeOver');evenings.append(day);text=o.inner_text();assert f'Evening {day} of 21' in text and 'Campaign HQ' in text;assert 'Support' not in text,text
   bad.extend((width,day,x) for x in p.evaluate(office))
   if day in (1,9):shot(f'hq{day}')
   if day==3:
    p.get_by_role('button',name='See the Map').click();p.locator('.ofReturn').wait_for();shot('peek');p.locator('.ofReturn').click();o.locator('.office').wait_for()
   if o.locator('.ofSwaps').count():
    shot(f'swap{day}');o.locator('.ofSwaps button').nth(1 if day==7 else 3).click();o.locator('.ofGrid').wait_for();seen.add('exchange')
   for k in range(4):
    c=o.locator('.ofCard:not([data-no])')
    if not c.count():break
    names=c.locator('.ofName').all_inner_texts();want=['Community Forum','Emergency Team','Campaign Bus','Local Hero','Friendly Press'];kinds=c.evaluate_all('l=>l.map(e=>e.dataset.kind)');c.nth(next((names.index(n) for n in want if n in names),kinds.index('advantage') if 'advantage' in kinds else 0)).click();o.locator('.ofGo').click();p.wait_for_timeout(60);seen.add('bought')
   stock=o.locator('.ofGrid').inner_text()
   if day==5:
    p.reload();start_national(p,party,'New Rules Preview');p.locator('.officeOver .ofGrid').wait_for();assert p.locator('.ofGrid').inner_text()==stock,'the desk changed on reload'
   booked=o.locator('.ofNext .booked').count();p.locator('.ofOn').click();p.locator('.officeOver').wait_for(state='detached')
   if booked:seen.add('booking')
  for day in range(1,22):
   for _ in range(4):
    p.wait_for_timeout(120)
    # Phase E: a question or the debate. Take the first answer you can afford, then read what it did.
    if p.locator('.natq').count():
     for _ in range(6):
      if not p.locator('.natq').count():break
      if not p.locator('.nqRecap').count():p.locator('.nqOption:enabled').first.click()
      p.locator('.nqGo').click();p.wait_for_timeout(90)
     seen.add('event')
     if p.locator('.htvEvent').count():continue
    if p.locator('.officeOver[open]').count():visit(day-1);continue
    if p.locator('.htvEvent').count():
     p.locator('.htvDeal').first.click();p.locator('.htvPrint').click();p.locator('.htvEvent').wait_for(state='detached');seen.add('deal');continue
    if p.locator('dialog.bulletin[open]').count():p.locator('.bulletin .commit').click();continue
    break
   p.locator('[data-card]').first.wait_for(state='attached')
   if width<980:
    for k in range(3):p.locator('.tray button').nth(k).click();bad+=[(width,day,x) for x in p.evaluate(faults)]
    p.locator('.tray button').nth(0).click()
   else:bad+=[(width,day,x) for x in p.evaluate(faults)]
   if day in (1,5):shot(f'{day}a')
   p.evaluate(choose);p.wait_for_timeout(40)
   if p.locator('.endTurn').is_disabled():p.evaluate(cheap);p.wait_for_timeout(40)
   if fresh:assert p.locator('.nextTag').count()==(3 if day<21 else 0),day
   else:assert not p.locator('.nextTag').count()
   if fresh and width>980:
    top=p.locator('.topBar').inner_text().replace('\n',' ');assert '+11 next' not in top and '+12 next' not in top and (day!=4 or '+10 next' in top),(day,top)
   if fresh and day%2==0:
    p.locator('.decisionToggle').click();t=p.locator('.tray-office[open]');t.wait_for();bad+=[(width,day,x) for x in p.evaluate(tray)];assert 'Support' not in t.inner_text()
    if day in (2,10):shot(f'tray{day}')
    play=t.locator('.tileSide button:enabled',has_text='Play')
    if play.count():
     play.first.click()
     if t.locator('.sure').count():t.get_by_role('button',name='Confirm').click()
     t.wait_for(state='hidden')
     if 'advantage' not in seen:shot('played')
     seen.add('advantage');p.evaluate(choose)
     if p.locator('.endTurn').is_disabled():p.evaluate(cheap)
    else:t.locator('.boardClose').click()
    p.wait_for_timeout(40)
   team=p.locator('.chip',has_text=re.compile('Spend Your .*Team'))
   if team.count():team.first.click();seen.add('team spent');shot('team')
   if day==5:shot('5b')
   assert p.locator('.endTurn').is_enabled(),(width,day,p.locator('.planBar').inner_text())
   if width>980:assert p.locator('.planMain').bounding_box()['height']==78,'the plan bar must keep one height'
   p.locator('.endTurn').click()
   # The last day goes straight to election night, so the dispatch can't give the result away.
   if day==21:break
   d=p.locator('dialog.bulletin[open]');d.wait_for()
   text=d.inner_text()
   if 'Loose Campaign' in text:seen.add('rival form')
   if d.locator('.onTheMap').count():
    seen.add('map lines')
    if day==3:d.locator('.onTheMap').scroll_into_view_if_needed();shot('report')
   d.locator('.commit').click();d.wait_for(state='detached')
  p.locator('.deskOutcome').wait_for();p.wait_for_timeout(600);shot('night')
  night=p.locator('.deskOutcome').inner_text();assert re.search('An? \\w+ campaign: you',night),night[:400]
  assert other()==before,'the other save changed'
  if fresh:
   assert rewards()==paid,'the preview paid rewards';assert {'map lines','bought','advantage','exchange'}<=seen,seen;assert evenings==list(range(1,20,2)),evenings
   assert any(json.loads(v).get('rules')=='new' and len(json.loads(v)['orders'])==21 for k,v in saves().items() if k.endswith('_newrules'))
  assert not errors,errors
  print(width,party,'new' if fresh else 'current','passed',sorted(seen),re.search('An? \\w+ campaign: [^.]*',night).group(0));p.close()
 bad=[x for x in bad if not x[2].endswith('| +9 today')]
 for x in sorted(set((w,m) for w,_,m in bad)):print('FAULT',x)
 b.close();sys.exit(bool(bad))
