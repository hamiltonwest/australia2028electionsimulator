"""Phase F: play a leadership challenge on a computer, a tablet and phones. Every view of the desk, a reload, a win, the ministry, a year in office and the first day of the election.
Usage: python3 party-room-browser.py 4917 [--shots folder]"""
import json,os,subprocess,sys
from playwright.sync_api import sync_playwright
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
here=os.path.dirname(os.path.abspath(__file__))
# Finished challenges, played by a script: a win now, a win a year out, a Liberal win and a loss.
code="""import {play} from './partyRoomPlayers.ts'
const find=(want,scenario,who,more)=>{for(let k=1;k<400;k++){const p=play(k,scenario,who,{...more,pitch:{message:'marginals',policies:['health','housing'],style:'pragmatist',state:'QLD'}});if(p.room.over.kind===want){console.log(JSON.stringify(p.save));return}}throw Error('none')}
find('won','blues','adaptive',{room:'ALP',who:'jim_chalmers'});find('won','blues','adaptive',{room:'ALP',who:'jim_chalmers',timing:'early'});find('won','blues','adaptive',{room:'LIB',who:'andrew_hastie'});find('lost','blues','marginal',{room:'ALP',who:'jim_chalmers'})"""
won,early,liberal,lost=[json.loads(x) for x in subprocess.run(['node','--experimental-strip-types','--no-warnings','--input-type=module','-e',code],cwd=here,capture_output=True,text=True,check=True).stdout.strip().split('\n')]
faults="""()=>{const out=[],seen=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'}
 if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 for(const e of document.querySelectorAll('.proom button,.proom select,.proom summary'))if(seen(e)&&e.getBoundingClientRect().height<43.5)out.push('small '+e.textContent.slice(0,30)+' '+e.getBoundingClientRect().height)
 for(const e of document.querySelectorAll('.proom *'))if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&seen(e)&&!e.closest('svg')&&parseFloat(getComputedStyle(e).fontSize)<12)out.push('tiny '+e.textContent.slice(0,30))
 for(const e of document.querySelectorAll('.prBar>div,.prDock button'))if(seen(e)){const b=e.getBoundingClientRect();if(b.left<-1||b.right>innerWidth+1||b.bottom>innerHeight+1)out.push('off screen '+e.textContent.slice(0,20))}
 return out.slice(0,6)}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(1024,768),(820,1180),(390,844),(320,640),(844,390)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(15000)
  errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE',str(e)[:300],flush=True)))
  def shot(n):
   if shots:p.wait_for_timeout(250);p.screenshot(path=f'{shots}/pr_{width}_{n}.png')
  def clean(at):
   bad=p.evaluate(faults);assert not bad,(width,at,bad)
  def settle():
   # Answer anything that interrupts, so the desk is free again.
   for _ in range(4):
    if not p.locator('.prAsk').count():return
    p.locator('.prAsk button:enabled').last.click();p.wait_for_timeout(120)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#partyroom');p.locator('.prSetup').wait_for();clean('setup');shot('0setup')
  assert p.locator('.prWho button').count()==14
  p.get_by_role('button',name='Tanya Plibersek').click();assert 'Tanya Plibersek needs 63 of 124' in p.locator('.prMe').inner_text().replace('\n',' ')
  p.get_by_role('button',name='Jim Chalmers').click();p.get_by_label('A state to look after').select_option('QLD')
  p.get_by_role('button',name='Start the Challenge').click();p.locator('.prDesk').wait_for();clean('desk');shot('1desk')
  # Ring someone, by touch alone.
  p.locator('.prThing.phone').click();p.locator('.prDirectory .prList button').first.wait_for();clean('phone');shot('2phone')
  p.get_by_label('Search by name, seat or faction').fill('Burt');p.locator('.prDirectory .prList button').first.click();assert 'Matt Keogh' in p.locator('.prPerson').inner_text()
  p.locator('.prPerson summary').click();p.get_by_label('A job for them').select_option('housing');clean('offer');shot('3call')
  p.locator('.prLines button',has_text='Make Your Case').click();p.wait_for_timeout(200);clean('after call');settle()
  left=p.locator('.prBar div',has_text='Time Left').locator('b').inner_text();assert left=='5',(width,left)
  for name in ['Board','Laptop','Promises']:
   p.locator('.prDock [role=navigation] button',has_text=name).click();p.locator('.prSheet').wait_for();clean(name);shot('4'+name)
   for t in range(p.locator('.prSheet .prTabs [role=tab]').count()):p.locator('.prSheet .prTabs [role=tab]').nth(t).click();p.wait_for_timeout(60);clean(name+str(t))
  p.locator('.prBack').click()
  for name in ['paper','notes','pass']:p.locator('.prThing.'+name).click();p.locator('.prSheet').wait_for();clean(name);shot('5'+name);p.keyboard.press('Escape');p.locator('.prSheet').wait_for(state='detached')
  before=p.locator('.prBar').inner_text(),p.locator('.prWhite').get_attribute('aria-label')
  p.reload();p.locator('.prDesk').wait_for();assert before==(p.locator('.prBar').inner_text(),p.locator('.prWhite').get_attribute('aria-label')),'reload changed the room'
  p.locator('.prDock .prMain').click();p.wait_for_timeout(250);clean('event');shot('6event');settle();assert '2 of 6' in p.locator('.prBar').inner_text()
  p.get_by_role('button',name='Call the Ballot').click();clean('ask');shot('7ask');p.get_by_role('button',name='Keep Working').click()
  # The count, then the result.
  p.get_by_role('button',name='Call the Ballot').click();p.get_by_role('button',name='Call It').click();p.locator('.prCounting').get_by_role('button',name='Continue').wait_for();clean('count');shot('8count')
  p.get_by_role('button',name='Continue').click();p.get_by_role('heading',name='Albanese Holds On').wait_for();clean('lost');shot('9lost')
  assert p.get_by_role('button',name='Defend Rankin Instead').count()
  prefix=p.evaluate("()=>Object.keys(localStorage).find(k=>k.includes('party_room_2_')).split('party_room_2_')[0]")
  for save,who in ([(won,'jim_chalmers'),(early,'jim_chalmers'),(liberal,'andrew_hastie')] if width in (1440,390) else [(won,'jim_chalmers')]):
   p.evaluate("([k,l,s,w])=>{localStorage.setItem(k+w,JSON.stringify(s));localStorage.setItem(l,w)}",[prefix+'party_room_2_',prefix+'party_room_last',save,who]);p.reload()
   p.get_by_role('heading',name='Form Your').wait_for();clean('ministry');shot('A'+who+'ministry')
   p.locator('.prFocus input').nth(0).check();p.locator('.prFocus input').nth(6).check();p.get_by_role('button',name='Announce the').click()
   if save.get('timing')=='early':
    for k in range(4):p.locator('.prEnd .prActs button').first.wait_for();clean('year');shot('Byear');p.locator('.prEnd .prActs button').first.click();p.wait_for_timeout(120)
   p.locator('.prHand').wait_for();clean('handover');shot('C'+who+('early' if save.get('timing') else ''))
   owe=p.locator('.prHand tfoot td').first.inner_text()
   assert 'Look After QLD' in p.locator('.prHand').inner_text()
   p.get_by_role('button',name='Begin Election Campaign').click();name='Jim Chalmers' if who=='jim_chalmers' else 'Andrew Hastie'
   p.wait_for_function("()=>!document.querySelector('.proom')&&document.querySelector('.cdesk.national')");p.wait_for_timeout(2600)
   saved=p.evaluate("w=>{const k=Object.keys(localStorage).find(k=>k.endsWith('_blues_'+w)&&k.includes('campaign_national_1_'));return k&&JSON.parse(localStorage.getItem(k))}",who)
   assert saved and saved['leader']==who and str(saved['opening']['unity'])==owe,(saved,owe)
   body=p.locator('body').inner_text();assert ('Anthony Albanese' if who=='jim_chalmers' else 'Angus Taylor') not in body,'the old leader is still showing'
   shot('D'+who);p.goto('about:blank');p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#partyroom')
  assert not errors,errors
  print(width,'OK',flush=True);p.close()
 b.close()
