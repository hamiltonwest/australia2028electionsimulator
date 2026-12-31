"""HQ1: the campaign office at #office. Taps, drags, keyboard and touch must settle the same trades, once each, and touch nothing else.
Usage: python3 office-browser.py 4917 [--shots folder]"""
import json,os,sys
from playwright.sync_api import sync_playwright
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
faults="""()=>{const out=[],seen=e=>{const b=e.getBoundingClientRect();return b.width&&b.height?b:null}
 if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 for(const e of document.querySelectorAll('.office button,.office p,.office b,.office small,.office i')){const b=seen(e);if(!b)continue
  if(e.tagName==='BUTTON'&&(b.height<43.5||b.width<43.5))out.push('small target '+e.textContent.slice(0,30)+' '+Math.round(b.height))
  const bar=e.closest('.ofBar')?.getBoundingClientRect();if(bar&&b.bottom>bar.bottom+1)out.push('outside the bar '+e.textContent.slice(0,30))
  if(parseFloat(getComputedStyle(e).fontSize)<12)out.push('small text '+e.textContent.slice(0,30))
  if(b.right>innerWidth+1||b.left<-1)out.push('off screen '+e.textContent.slice(0,30))
  if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflow==='hidden'&&!e.classList.contains('srOnly'))out.push('cut '+e.textContent.slice(0,30))}
 const f=document.querySelector('.ofFoot')?.getBoundingClientRect();if(f&&f.bottom>innerHeight+1)out.push('footer off screen')
 return out}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height,touch in [(1440,900,False),(390,844,True),(320,640,True),(844,390,True)]:
  c=b.new_context(viewport={'width':width,'height':height},reduced_motion='reduce',has_touch=touch);p=c.new_page();p.set_default_timeout(8000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def shot(n):
   if shots:p.wait_for_timeout(200);p.screenshot(path=f'{shots}/hq_{width}_{n}.png')
  def check(n):
   x=p.evaluate(faults);assert not x,(width,n,sorted(set(x))[:8])
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#office');p.locator('.labStart form').wait_for()
  before=p.evaluate("()=>JSON.stringify(Object.entries(localStorage).sort())")
  pp=lambda:int(p.locator('.ofPower b').inner_text())
  def start(sample,**more):
   if p.locator('.office').count() or not p.locator('.labStart form').count():p.evaluate("()=>sessionStorage.removeItem('office_test_1')");p.reload();p.locator('.labStart form').wait_for()
   p.get_by_label('Start').select_option(sample)
   for k,v in more.items():p.get_by_label({'limit':'Five-Perk Limit','offers':'Offers','role':'Role'}[k]).select_option(v)
   p.get_by_role('button',name='Start').click();p.locator('.office').wait_for()
  cdp=c.new_cdp_session(p) if touch else None
  def drag(card,to,cancel=False):
   """Lift a card and let go over the bar, or somewhere else."""
   card.scroll_into_view_if_needed();g=card.locator('[data-grip]').bounding_box();x,y=g['x']+g['width']/2,g['y']+g['height']/2
   def at(kind,x,y):
    if touch:cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[] if kind in('touchEnd','touchCancel') else [{'x':x,'y':y}]})
    elif kind=='touchStart':p.mouse.move(x,y);p.mouse.down()
    elif kind=='touchMove':p.mouse.move(x,y)
    elif kind=='touchEnd':p.mouse.up()
   at('touchStart',x,y);at('touchMove',x+14,y+14);p.wait_for_timeout(60)
   if to=='bar':r=p.locator('.ofBar').bounding_box();tx,ty=r['x']+r['width']/2,r['y']+r['height']/2
   else:tx,ty=x+30,y-20 if y>120 else y+16
   for k in range(1,6):at('touchMove',x+(tx-x)*k/5,y+(ty-y)*k/5)
   p.wait_for_timeout(60);lit=p.locator('.ofBar').inner_text();on=p.locator('.ofBar[data-on]').count()
   if to=='bar' and shots:shot('drag')
   if cancel:p.keyboard.press('Escape')
   at('touchEnd',tx,ty);p.wait_for_timeout(80);return lit,on
  card=lambda name:p.locator('.ofCard',has_text=name)
  mine=lambda name:p.locator('.ofMini',has_text=name)
  # H03 by tap: read the price, sell, undo.
  start('evening9');check('day 9');shot('day9');assert pp()==15
  mine('Friendly Press').click();assert '15 → 30' in p.locator('.ofGo').inner_text();check('sell');shot('sell')
  p.locator('.ofGo').click();assert pp()==30 and 'Bought 1/5 · Holding 0' in p.locator('.ofOwned').inner_text()
  p.get_by_role('button',name='Undo').click();assert pp()==15 and mine('Friendly Press').count()==1
  # H03 by drag: away from the bar, cancelled over it, then onto it.
  lit,on=drag(mine('Friendly Press'),'away');assert pp()==15 and not on
  drag(mine('Friendly Press'),'bar',cancel=True);assert pp()==15
  lit,on=drag(mine('Friendly Press'),'bar');assert on and 'Sell Friendly Press' in lit and '15 → 30' in lit,lit;assert pp()==30
  p.get_by_role('button',name='Undo').click()
  lit,on=drag(card('Community Forum'),'bar');assert 'Buy Community Forum' in lit and '15 → 10' in lit,lit;assert pp()==10 and 'Booked' in p.locator('.ofNext').inner_text()
  drag(card('Local Hero'),'bar');assert pp()==10;check('booked');shot('booked')
  p.reload();p.locator('.office').wait_for();assert pp()==10 and 'Community Forum bought' in p.locator('.ofGrid').inner_text()
  # H10: two fast taps on Continue make one move.
  p.evaluate("()=>{const b=document.querySelector('.ofOn');b.click();b.click()}");p.locator('.ofDay').wait_for();assert 'Day 10' in p.locator('.ofDay').inner_text() and 'as booked' in p.locator('.ofDay').inner_text();shot('morning')
  # H05: a refused booking says why and charges nothing.
  start('protected');assert 'Every Diary place tomorrow is taken' in card('Community Forum').inner_text();lit,on=drag(card('Community Forum'),'bar');assert pp()==50;check('protected')
  # H04: the fifth perk, both versions of the limit.
  for limit in ('lifetime','active'):
   start('fifth',limit=limit);card('Personal Brand').click();p.locator('.ofGo').click();assert pp()==65
   mine('Personal Brand').click();text=p.locator('.ofBar').inner_text();assert '+7 PP' in text,text;shot('fifth_'+limit);p.locator('.ofGo').click();assert pp()==72
   assert ('That is the limit' in card('Deep Pockets').inner_text())==(limit=='lifetime');check('fifth')
   if limit=='active':
    card('Deep Pockets').click();p.locator('.ofGo').click();assert pp()==52 and 'Holding 5/5' in p.locator('.ofOwned').inner_text()
  # H08: no wasteful sale at the cap.
  start('cap');mine('Friendly Press').click();assert p.locator('.ofGo').is_disabled() and 'Spend 14 PP first' in p.locator('.ofGo').inner_text();check('cap');shot('cap')
  # H10: a gift needs a second tap to throw away.
  start('discount');mine('Emergency Team').click();p.locator('.ofGo').click();assert mine('Emergency Team').count()==1 and 'Tap Again' in p.locator('.ofGo').inner_text();p.locator('.ofGo').click();assert not mine('Emergency Team').count() and pp()==30
  # Keyboard alone: choose, move to the bar, buy. Escape lets go.
  start('evening9');card('Emergency Team').focus();p.keyboard.press('Enter');p.keyboard.press('Escape');assert not p.locator('.ofGo').count()
  p.keyboard.press('Enter');p.keyboard.press('Enter');assert p.evaluate("()=>document.activeElement.className")=='ofGo';p.keyboard.press('Enter');assert pp()==10 and mine('Emergency Team').count()==1
  # H01, H02 and H07: a full campaign, with a reload on every office evening.
  start('full',role='leader',offers='3');visits=0
  for day in range(1,22):
   if day%2 and day<21:
    visits+=1;assert f'Evening {day} of 21' in p.locator('.ofTop').inner_text();check(day)
    grid=p.locator('.ofGrid').inner_text();p.reload();p.locator('.office').wait_for();assert p.locator('.ofGrid').inner_text()==grid
    if day==5:
     for cost in (5,5):was=pp();p.get_by_role('button',name='Refresh').click();assert pp()==was-cost;p.reload();p.locator('.office').wait_for();assert pp()==was-cost
     assert p.get_by_role('button',name='Refresh').is_disabled() and p.get_by_role('button',name='Undo').is_disabled()
    p.locator('.ofOn').click()
   else:
    text=p.locator('.ofDay').inner_text();assert f'Day {day} of 21' in text
    if day==4:assert 'Leaders’ Debate' in text
    if day==8:p.get_by_role('radio',name='Preference Deal').click();shot('day8')
    p.get_by_role('button',name='Go to the Count' if day==21 else 'Next Day').click()
  assert visits==10;text=p.locator('.ofDay').inner_text();assert 'The Count' in text and text.count('Preference deal')==1 and text.count('Morning income')==20;shot('ledger')
  assert p.evaluate("()=>JSON.stringify(Object.entries(localStorage).sort())")==before,'saved data changed';assert not errors,errors
  print(width,height,'passed');c.close()
 b.close()
