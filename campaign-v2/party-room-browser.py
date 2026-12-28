"""Phase F: play a leadership challenge on a computer, a tablet and phones. Every view of the desk, a reload, a win, the ministry, a year in office and the first day of the election.
Usage: python3 party-room-browser.py 4917 [--shots folder] [--sizes 1440,390]"""
import json,os,subprocess,sys
from playwright.sync_api import sync_playwright
shots=sys.argv[sys.argv.index('--shots')+1] if '--shots' in sys.argv else None
here=os.path.dirname(os.path.abspath(__file__))
# Finished challenges, played by a script: a win now, a win a year out, a Liberal win and a loss.
code="""import {play} from './partyRoomPlayers.ts'
const find=(want,scenario,who,more)=>{for(let k=1;k<400;k++){const p=play(k,scenario,who,{...more,pitch:{message:'marginals',policies:['health','housing'],style:'pragmatist',state:'QLD'}});if(p.room.over.kind===want){console.log(JSON.stringify(p.save));return}}throw Error('none')}
find('won','blues','adaptive',{room:'ALP',who:'jim_chalmers'});find('won','blues','adaptive',{room:'ALP',who:'jim_chalmers',timing:'early'});find('won','blues','adaptive',{room:'LIB',who:'andrew_hastie'});find('lost','blues','marginal',{room:'ALP',who:'jim_chalmers'})"""
won,early,liberal,lost=[json.loads(x) for x in subprocess.run(['node','--experimental-strip-types','--no-warnings','--input-type=module','-e',code],cwd=here,capture_output=True,text=True,check=True).stdout.strip().split('\n')]
faults="""()=>{const out=[],seen=e=>{const b=e.getBoundingClientRect();return b.width>0&&b.height>0&&getComputedStyle(e).visibility!=='hidden'&&getComputedStyle(e).pointerEvents!=='none'},live=e=>!e.closest('[inert]'),top=document.querySelector('#sp-load,.sp-alert,#sp-talk,#sp-open,#sp-paper,.prSheet')
 if(document.documentElement.scrollWidth>innerWidth)out.push('sideways')
 // The room itself is a picture that zooms, so its own small print doesn't count. Everything laid over it does.
 const over=e=>!e.closest('#sp-stage')&&live(e)&&(!top||top.contains(e)||!e.closest('.spill'))
 for(const e of document.querySelectorAll('.nom button,.doors button,.proom button,.proom select,.proom summary,.spill button,.spill select'))if(seen(e)&&over(e)&&e.getBoundingClientRect().height<(e.matches('.sp-gap,.sp-cols3 nav button,.sp-ap,.sp-nv button,.cw-mini button')?(innerWidth<760&&e.matches('.sp-ap,.sp-nv button')?43.5:22):43.5))out.push('small '+e.textContent.slice(0,30)+' '+e.getBoundingClientRect().height)
 for(const e of document.querySelectorAll('.nom *,.doors *,.proom *,.spill *'))if([...e.childNodes].some(n=>n.nodeType===3&&n.data.trim())&&seen(e)&&over(e)&&!e.closest('svg,.sp-leaf,.dr-scene,.fp')&&parseFloat(getComputedStyle(e).fontSize)<12)out.push('tiny '+e.textContent.slice(0,30))
 for(const e of document.querySelectorAll('.sp-bar_ :is(dd,button,b),.sp-acts button,#sp-hint,#sp-line,#sp-picks,.sp-head h2,.sp-keys_ button,.sp-find_ *,.sp-turns button,.sp-tabs_ button,.sp-half,.sp-card_'))if(seen(e)&&live(e)){const b=e.getBoundingClientRect();if(b.left<-1||b.right>innerWidth+1||b.bottom>innerHeight+1||b.top<-1)out.push('off screen '+e.className+' '+e.textContent.slice(0,20))}
 return out.slice(0,6)}"""
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [z for z in [(1440,900),(1024,768),(820,1180),(390,844),(320,640),(844,390)] if '--sizes' not in sys.argv or str(z[0]) in sys.argv[sys.argv.index('--sizes')+1].split(',')]:
  p=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce');p.set_default_timeout(15000)
  errors=[];p.on('pageerror',lambda e:(errors.append(str(e)),print('PAGE',str(e)[:300],flush=True)))
  def shot(n):
   if shots:p.wait_for_timeout(250);p.screenshot(path=f'{shots}/pr_{width}_{n}.png')
  def clean(at):
   bad=p.evaluate(faults);assert not bad,(width,at,bad)
  def at(v):
   p.wait_for_function("v=>document.querySelector('.spill').dataset.at===v&&'settled' in document.querySelector('.spill').dataset",arg=v);p.wait_for_timeout(120)
  def seat(first=False):
   # The loading board waits until everything is here, then for you.
   p.locator('#sp-load .sp-yes').wait_for()
   if first:p.wait_for_timeout(200);clean('loading');assert p.evaluate("()=>{const q=document.querySelector('.sp-lb').getBoundingClientRect(),b=document.querySelector('.sp-words').getBoundingClientRect();return q.top>=0&&q.left>=0&&q.bottom<=innerHeight&&b.right<=q.right+1&&b.bottom<=q.bottom+1}"),(width,'loading board');shot('0loading')
   p.locator('#sp-load button').click();p.locator('#sp-load').wait_for(state='detached')
  def desk():
   if p.locator('.sp-cols').count():p.locator('.sp-back').click();p.wait_for_timeout(100)
   if p.locator('.sp-back').count():p.locator('.sp-back').click()
   at('desk')
  def hang():
   # Answer whatever they ask, then end the call. If someone moved, the board shows it and you're back at the desk.
   for _ in range(4):
    if p.locator('.sp-end').is_enabled():break
    p.locator('#sp-picks button:enabled').last.click();p.wait_for_timeout(150)
   p.locator('.sp-end').click();p.locator('#sp-talk').wait_for(state='detached');p.wait_for_timeout(500)
  def mail_send():
   if p.locator('#sp-mail .sp-answer').count():p.locator('#sp-mail .sp-bar button').first.click()
   if p.locator('#sp-mail .sp-people').count():p.locator('#sp-mail .sp-people button').first.click()
   assert p.locator('#sp-mail .sp-quick button').count()>=2,'two options'
   p.locator('#sp-mail .sp-quick button').first.click();p.wait_for_timeout(100);clean('compose');p.locator('#sp-mail .sp-send').click();p.wait_for_timeout(200)
  def paper():
   """The front page: nothing overlaps, and every part can be read up close."""
   p.locator('.fp').wait_for();p.wait_for_timeout(200);clean('paper');shot('9paper')
   gaps=p.evaluate("()=>{const o=e=>document.querySelector(e),f=o('.fp-foot').offsetTop-o('.fp-low').offsetTop,h=o('.fp h1');return [f-o('.fp-cols').offsetTop-o('.fp-cols').offsetHeight,f-o('.fp-side').offsetTop-o('.fp-side').scrollHeight,222-h.scrollHeight,h.clientWidth+1-h.scrollWidth,o('.fp-cost').clientWidth+1-o('.fp-cost').scrollWidth]}");assert min(gaps)>=0,(width,'paper',gaps)
   for k in range(3):p.locator('.fp-hit').nth(k).click();p.wait_for_timeout(80);clean('paper close');p.get_by_role('button',name='Whole Page').click();p.wait_for_timeout(60)
  def settle():
   """Deals with whatever has come up between rounds."""
   main=p.locator('.sp-acts .sp-main');name=main.inner_text()
   if 'End the' in name or 'Ballot' in name:return
   # It can't be missed, and it can be put off.
   if 'Phone' not in name:p.locator('.sp-alert').wait_for();clean('alert');shot('6alert');p.get_by_role('button',name='In a Minute').click();p.locator('.sp-alert').wait_for(state='detached')
   main.click();p.wait_for_timeout(500);clean(name);shot('6event')
   if 'Email' in name:at('laptop');mail_send();desk()
   elif p.locator('.prAsk').count():p.locator('.prAsk button:enabled').last.click()
   else:p.locator('#sp-picks button:enabled').first.click();p.wait_for_timeout(200);hang();desk()
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#partyroom');p.locator('.prSetup').wait_for();clean('setup');shot('0blank')
  assert p.locator('.prWho button').count()==9 and p.locator('.nomGo .prMain').is_disabled()
  p.get_by_role('button',name='Liberal').click();p.wait_for_timeout(120);assert p.locator('.prWho button').count()==5;clean('liberal form');p.get_by_role('button',name='Labor').click()
  for k in range(4):p.locator('.nomFields>div>button').nth(k).click();p.wait_for_timeout(80);clean('form menu');p.keyboard.press('Escape')
  p.get_by_role('button',name='Tanya Plibersek').click();assert 'Tanya Plibersek needs 63 of 124' in p.locator('.prMe').inner_text().replace('\n',' ')
  p.get_by_role('button',name='Jim Chalmers').click();clean('form');shot('0setup');p.get_by_role('button',name='Start the Challenge').click();p.locator('#sp-stage').wait_for();seat(True);at('desk');clean('desk');shot('1desk')
  # Everyone is on the board, whole and inside it.
  assert p.locator('.sp-mag').count()==124
  assert p.evaluate("()=>{const f=document.querySelector('#sp-face').getBoundingClientRect();return [...document.querySelectorAll('.sp-mag')].every(e=>{const b=e.getBoundingClientRect();return b.left>=f.left-3&&b.right<=f.right+3&&b.bottom<=f.bottom+3&&Math.abs(b.height/b.width-4/3)<.09})}"),(width,'photos')
  # Nothing happens until the speech is signed.
  p.locator('#sp-phone .sp-hit').click();at('phone');p.locator('.sp-dividers button',has_text='Ring Next').click();p.wait_for_timeout(200);p.locator('#sp-open [data-who]').first.click();p.locator('#sp-doc').wait_for();p.wait_for_timeout(200);clean('speech');shot('2speech');p.keyboard.press('Escape');p.locator('#sp-doc').wait_for(state='detached');desk()
  p.locator('#sp-pinhit').click();p.locator('[data-gap=state]').click();clean('menu');p.locator('.sp-menu button',has_text='Queensland').click();p.locator('[data-gap=why]').click();p.locator('.sp-menu button',has_text='Suits').nth(1).click()
  p.locator('.sp-sign').click();assert '3 blanks left' in p.locator('.sp-sticky').inner_text();shot('2half')
  for g in ('one','two','tone'):p.locator(f'[data-gap={g}]').click();p.locator('.sp-menu button').nth(1).click()
  assert not p.locator('.sp-empty').count();clean('written');shot('2written')
  p.locator('.sp-sign').click();p.locator('#sp-doc').wait_for(state='detached');assert not p.locator('#sp-pinned').count();at('desk');p.get_by_role('button',name='Menu').click();p.locator('.sp-drop button',has_text='Your Speech').click();p.locator('#sp-doc').wait_for();assert 'Queensland' in p.locator('#sp-doc').inner_text() and not p.locator('#sp-doc [data-gap]').count();p.get_by_role('button',name='Put It Down').click();p.locator('#sp-doc').wait_for(state='detached');at('desk');shot('3signed')
  # The book: open it, turn a page, search, and ring from it.
  p.locator('#sp-book .sp-hit').click();p.locator('#sp-open').wait_for();p.wait_for_timeout(250);clean('book');shot('4book');first=p.locator('.sp-half').last.inner_text();p.locator('.sp-turns button').last.click();p.wait_for_timeout(300);assert p.locator('.sp-half').last.inner_text()!=first
  for tab in ['Ring Next','Organisers','Marginal']:p.locator('.sp-tabs_ button',has_text=tab).click();p.wait_for_timeout(200);clean(tab)
  p.get_by_label('Search by name, seat, state or faction').fill('Burt');p.wait_for_timeout(100);line=p.locator('.sp-half [data-who]').first;assert 'Matt Keogh' in line.inner_text();ext=line.locator('strong').inner_text()[:4];p.locator('#sp-open').get_by_role('button',name='Close').click();p.locator('#sp-open').wait_for(state='detached')
  # Dial it by hand, make an offer and make the case.
  p.locator('#sp-phone .sp-hit').click();at('phone');clean('phone');shot('5phone')
  pads=p.evaluate("()=>Math.min(...[...document.querySelectorAll('.sp-pads button')].map(e=>e.getBoundingClientRect().height))");assert pads>(43.5 if width>=390 and height>500 else 24),(width,'pads',pads)
  for k in ext:p.locator(f'.sp-pads [data-k="{k}"]').click()
  p.locator('#sp-talk.sp-on').wait_for();assert 'matt keogh' in p.locator('.sp-head').inner_text().lower();p.wait_for_timeout(300);clean('call');shot('7call')
  p.get_by_role('button',name='Contact').click();clean('contact');p.get_by_role('button',name='Contact').click();p.locator('.sp-deal').click();p.get_by_role('button',name='A job for them').click();clean('jobs');shot('8jobs');p.locator('[data-job=housing]').click();assert 'Housing' in p.locator('.sp-jobs>button').first.inner_text();clean('offer');shot('8offer');p.locator('.sp-deal').click()
  p.locator('#sp-picks button',has_text='Let me tell you').click();p.wait_for_timeout(300);clean('after call');shot('9after');hang()
  desk() if p.locator('.sp-back').count() else None
  bar=lambda:p.locator('.sp-bar_ dl').inner_text()
  assert 'Time\n5' in bar().replace('\n\n','\n'),(width,bar())
  # The laptop: every program, a reply that gets an answer, and polling ordered by email.
  p.locator('#sp-laptop .sp-hit').click();at('laptop');p.locator('#sp-mail').wait_for();clean('mail');shot('Alaptop')
  for a in ['Jobs','Networks','Polling','Promises','Calendar','News','Mail']:p.locator('#sp-mail .sp-ap').nth(['Mail','Jobs','Networks','Polling','Promises','Calendar','News'].index(a)).click();p.wait_for_timeout(60);clean(a);shot('A'+a)
  p.locator('#sp-mail .sp-row',has_text='Track').click();mail_send();assert 'You replied' in p.locator('#sp-mail article').inner_text()
  if p.locator('#sp-mail.sp-full .sp-bk').count():p.locator('#sp-mail .sp-bk').click()
  assert p.locator('#sp-mail .sp-row',has_text='NUMBERED COPY').count();
  # Newest first: the polling just ordered is on top, and the clock only goes down from there.
  assert 'NUMBERED COPY' in p.locator('#sp-mail .sp-row').first.inner_text(),p.locator('#sp-mail .sp-row').first.inner_text()
  mins=p.evaluate("()=>[...document.querySelectorAll('#sp-mail .sp-row time')].map(e=>{const [h,m,x]=e.textContent.match(/(\\d+):(\\d+) (am|pm)/).slice(1);return (h%12+(x==='pm'?12:0))*60+ +m})");assert mins==sorted(mins,reverse=True),mins
  p.wait_for_timeout(100);desk()
  # The board, close up.
  p.locator('#sp-board .sp-hit').click();at('board');clean('board');shot('Bboard')
  if p.locator('.sp-colhit').count():
   for k in (0,2):p.locator('.sp-colhit').nth(k).click() if not p.locator('.sp-cols').count() else p.locator('.sp-cols button').nth(k).click();p.wait_for_timeout(150);clean('column')
   assert p.locator('.sp-cols button').nth(2).get_attribute('aria-pressed')=='true';p.locator('.sp-back').click();p.locator('.sp-colhit').nth(1).click();p.wait_for_timeout(200);shot('Bcolumn')
  assert p.evaluate("()=>[...document.querySelectorAll('button.sp-mag')].every(e=>e.getBoundingClientRect().height>(43))"),(width,'photos too small to tap')
  p.evaluate("()=>[...document.querySelectorAll('button.sp-mag')].find(e=>{const b=e.getBoundingClientRect();return b.left>30&&b.top>150&&b.right<innerWidth-10&&b.bottom<innerHeight-60}).click()");p.locator('.sp-card_').wait_for();clean('card');shot('Ccard');p.locator('.sp-card_ button',has_text='Close').click()
  if p.locator('.sp-cols').count():p.locator('.sp-back').click()
  p.get_by_role('button',name='Sort the Room').click()
  for t in range(p.locator('.prSheet .prTabs [role=tab]').count()):p.locator('.prSheet .prTabs [role=tab]').nth(t).click();p.wait_for_timeout(60);clean('sort'+str(t))
  p.locator('.prBack').click();desk()
  for name in ['Your Notes','Rules and Traits']:p.get_by_role('button',name='Menu').click();p.locator('.sp-drop button',has_text=name).click();p.locator('.prSheet').wait_for();clean(name);p.keyboard.press('Escape');p.locator('.prSheet').wait_for(state='detached')
  before=bar(),p.locator('#sp-board .sp-hit').get_attribute('aria-label')
  p.reload();p.locator('#sp-stage').wait_for();seat();assert before==(bar(),p.locator('#sp-board .sp-hit').get_attribute('aria-label')),'reload changed the room'
  p.locator('.sp-acts .sp-main').click();p.locator('.sp-title_').wait_for();assert 'Day 2' in p.locator('.sp-title_').inner_text() and '4 days remain' in p.locator('.sp-title_').inner_text();shot('Dnight');p.locator('.sp-title_').wait_for(state='detached');clean('round 2');assert '2 of 6' in p.locator('.sp-when').inner_text();settle();shot('Dround')
  p.get_by_role('button',name='Call the Ballot').click();clean('ask');p.get_by_role('button',name='Keep Working').click()
  # The count, then the result.
  p.get_by_role('button',name='Call the Ballot').click();p.get_by_role('button',name='Call It').click();p.locator('.dr-hall').wait_for();p.wait_for_timeout(300);clean('hall');shot('8hall')
  p.get_by_role('button',name='Check Your Phone').click();p.locator('.dr-row').first.wait_for();p.wait_for_timeout(700);clean('office chat');shot('8phone')
  p.get_by_role('button',name='Put It Away').click();p.wait_for_timeout(150);clean('screen');assert p.evaluate("()=>{const b=document.querySelector('.tv').getBoundingClientRect(),q=document.querySelector('.dr-go').getBoundingClientRect();return b.left>=0&&b.right<=innerWidth&&b.top>=44&&b.bottom<=q.top}"),(width,'screen cut off');shot('8count')
  p.get_by_role('button',name='Speed Up').click();p.get_by_role('button',name='Read the Paper').wait_for();clean('doors open');shot('8open');p.get_by_role('button',name='Read the Paper').click();paper();assert 'holds on' in p.locator('.fp h1').inner_text().lower()
  p.get_by_role('button',name='What Went Wrong').click();p.get_by_role('heading',name='Albanese Holds On').wait_for();clean('lost');shot('9lost')
  assert p.get_by_role('button',name='Defend Rankin Instead').count()
  prefix=p.evaluate("()=>Object.keys(localStorage).find(k=>k.includes('party_room_2_')).split('party_room_2_')[0]")
  for save,who in ([(won,'jim_chalmers'),(early,'jim_chalmers'),(liberal,'andrew_hastie')] if width in (1440,390) else [(won,'jim_chalmers')]):
   p.evaluate("([k,l,s,w])=>{localStorage.setItem(k+w,JSON.stringify(s));localStorage.setItem(l,w)}",[prefix+'party_room_2_',prefix+'party_room_last',save,who]);p.reload()
   p.locator('.dr-say button').first.wait_for();p.wait_for_timeout(200);clean('first words');shot('9words');p.locator('.dr-say button').nth(1).click();paper();p.get_by_role('button',name='Turn to Page 3').click()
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
