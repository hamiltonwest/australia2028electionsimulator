"""Phase F: play the leadership challenge on a computer and phones, reload part way, win it and start the election as the new leader.
Usage: python3 party-room-browser.py 4917 [--shots folder]"""
import json,os,subprocess,sys
from playwright.sync_api import sync_playwright
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
here=os.path.dirname(os.path.abspath(__file__))
# A won and a lost challenge, played by a script.
code="import {play} from './partyRoomPlayers.ts';for(const want of ['won','lost'])for(let k=1;;k++){const p=play(k,'blues',want==='won'?'adaptive':'marginal');if(p.room.over.kind===want){console.log(JSON.stringify(p.save));break}}"
won,lost=[json.loads(x) for x in subprocess.run(['node','--experimental-strip-types','--no-warnings','--input-type=module','-e',code],cwd=here,capture_output=True,text=True,check=True).stdout.split('\n')[:2]]
faults="""()=>{const out=[];if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 for(const e of document.querySelectorAll('.proom button,.proom select,.proom summary,.prPitch label,.prCheck')){const b=e.getBoundingClientRect();if(b.width&&b.height<43.5)out.push('small '+e.textContent.slice(0,30)+' '+b.height)}
 for(const e of document.querySelectorAll('.proom *'))if(e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&e.getClientRects().length&&parseFloat(getComputedStyle(e).fontSize)<12)out.push('tiny '+e.textContent.slice(0,30))
 return out}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1440,900),(390,844),(320,640)]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(15000)
  errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
  def shot(n):
   if shots:p.wait_for_timeout(300);p.screenshot(path=f'{shots}/pr_{width}_{n}.png')
  def clean(at):
   bad=p.evaluate(faults);assert not bad,(width,at,bad)
  url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#partyroom'
  p.goto(url);p.get_by_role('button',name='Start the Challenge').wait_for();clean('pitch');shot('0pitch')
  p.get_by_role('button',name='Start the Challenge').click();p.get_by_role('heading',name='confirmed of 19 needed').wait_for();clean('room');shot('1room')
  p.get_by_role('button',name='Trish Hollis').click();p.get_by_text('Make an Offer').click();p.get_by_label('A job for them').select_option('defence');clean('offer');shot('2call')
  p.locator('.prLines button',has_text='Show Them the Seats').click()
  p.wait_for_timeout(200);assert p.locator('.prBar div',has_text='Time Left').locator('b').inner_text()=='4',width
  text=p.locator('.prCount').inner_text();news=p.locator('.prNews li').count()
  p.reload();p.locator('.prCount').wait_for();assert p.locator('.prCount').inner_text()==text and p.locator('.prNews li').count()==news,'reload changed the room'
  p.get_by_role('button',name='End Round').click();p.locator('.prBar',has_text='2 of 6').wait_for()
  p.get_by_role('button',name='Call the Ballot').click();clean('ask');shot('3ask');p.get_by_role('button',name='Keep Working').click()
  key=p.evaluate("()=>Object.keys(localStorage).find(k=>k.endsWith('party_room_1'))");assert key
  for save,head in [(lost,'Albanese Holds On'),(won,'Chalmers Is Leader')]:
   p.evaluate('([k,s])=>localStorage.setItem(k,JSON.stringify(s))',[key,save]);p.reload();p.get_by_role('heading',name=head).wait_for();clean(head);shot('4'+head.split()[-1])
  p.evaluate('scrollTo(0,0)');opening=p.locator('.prEnd tfoot').inner_text().split()
  p.get_by_role('button',name='Begin Election Campaign').click()
  p.wait_for_function("()=>document.body.innerText.includes('Jim Chalmers')&&!document.querySelector('.proom')");p.wait_for_timeout(3500);shot('5campaign')
  saved=p.evaluate("()=>{const k=Object.keys(localStorage).find(k=>k.endsWith('national_1_ALP_blues_jim_chalmers'));return k&&JSON.parse(localStorage.getItem(k))}")
  assert saved and saved['leader']=='jim_chalmers' and str(saved['opening']['unity']) in opening,(saved,opening)
  assert 'Anthony Albanese' not in p.locator('body').inner_text(),'the old leader is still showing'
  assert not errors,errors
  print(width,'OK');p.close()
 b.close()
