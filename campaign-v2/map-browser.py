"""The illustrated beta map: it draws in every local seat, hides polling places, credits its data and falls back when a file is missing.
Usage: python3 map-browser.py 4917 [--webkit]"""
import os,re,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play'
people={'Dickson':'ali_france','Grayndler':'anthony_albanese','Rankin':'jim_chalmers','Sydney':'tanya_plibersek','Corio':'richard_marles','Hotham':'clare_oneil','Lyons':'rebecca_white'}
ink="()=>{const c=document.querySelector('.mapArt');if(!c||!c.width)return 0;const w=Math.min(1200,c.offsetWidth),h=Math.min(900,c.offsetHeight),t=document.createElement('canvas');t.width=w;t.height=h;const x=t.getContext('2d');x.drawImage(c,0,0);const d=x.getImageData(0,0,w,h).data,s=new Set();for(let i=0;i<d.length;i+=4*97)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size}"
with sync_playwright() as w:
 b=w.webkit.launch() if '--webkit' in sys.argv else w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 def local(seat,width,height,block=False):
  p=b.new_page(viewport={'width':width,'height':height},has_touch=width<980,device_scale_factor=2 if width<980 else 1);p.set_default_timeout(9000);p.errors=[];p.asked=[]
  p.on('pageerror',lambda e:p.errors.append(str(e)));p.on('request',lambda q:p.asked.append(q.url))
  if block:p.route('**/local/*.json*',lambda r:r.abort())
  p.goto(url)
  p.evaluate("""([s,m])=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_'+s+'_'+m+'_anthony_albanese',JSON.stringify({experiment:true,rules:'new',office:[],deck:true,version:3,revision:1,leader:'anthony_albanese',nominee:m,orders:[],seed:6,redraw:false}))""",[seat,people[seat]])
  start_local(p,seat)
  return p
 for seat in people:
  for width,height in ((1280,720),(390,720)):
   p=local(seat,width,height);p.locator('.geo[data-art]').wait_for();p.wait_for_timeout(700)
   assert p.evaluate(ink)>20,(seat,'blank map')
   assert p.locator('.venuePin').count()==3 and not p.locator('.geo circle').count()
   office=p.locator('.officePin');assert office.count()==1 and 'Electorate office' in office.get_attribute('title'),seat
   credit=p.locator('.atlas>p');assert credit.is_visible() and 'OpenStreetMap' in credit.inner_text(),(seat,width)
   box=credit.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width
   assert not any(u.endswith('/seats.geojson') for u in p.asked),'the heavy boundary file was loaded'
   # Every stop sits clear of the tools above it and the cards below it, with its name beside it.
   low=p.locator('.suit:visible .handSlot').evaluate_all('es=>Math.min(...es.map(e=>e.getBoundingClientRect().top))');high=p.locator('.meter').bounding_box();high=high['y']+high['height']
   for pin in p.locator('.venuePin').all():
    box=pin.bounding_box();assert box['y']>=high-1 and box['y']+box['height']<=low+1,(seat,width,'pin hidden',box,high,low)
   assert p.locator('.pinName[data-side]:not([data-side=none])').count()>=2,(seat,width,'names')
   if width<980:p.locator('.mapToggle').click();p.wait_for_timeout(700)
   assert p.locator('.townName').count()>=3,(seat,width,p.locator('.townName').count())
   if seat=='Corio' and width<980 and '--webkit' not in sys.argv:
    # Hold each pinch before release. Both renderers must still cover the
    # viewport, with no extreme magnification of the last street frame.
    touch=p.context.new_cdp_session(p)
    frame=p.locator('.geo').bounding_box()
    mid=frame['y']+frame['height']/2
    for start,end in [(138,38),(38,138)]:
     for i in range(17):
      r=start+(end-start)*i/16
      points=[{'x':width/2+s*r,'y':mid+s*r,'id':j} for j,s in enumerate([-1,1])]
      touch.send('Input.dispatchTouchEvent',{'type':'touchMove' if i else 'touchStart','touchPoints':points})
      p.wait_for_timeout(20)
     # The streets are painted in the background, so give the held view a moment.
     p.wait_for_timeout(900)
     for selector in ['.seatArt','.mapArt']:
      assert p.locator(selector).evaluate("""el=>{
       const b=el.closest('.geo').getBoundingClientRect(), r=el.getBoundingClientRect()
       return r.left<=b.left && r.top<=b.top && r.right>=b.right && r.bottom>=b.bottom
          && (el.tagName!=='CANVAS'||r.width/el.clientWidth<1.3)
      }"""),selector
     touch.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
     p.wait_for_timeout(400)
   if seat=='Corio' and width>980:
    # A long held drag used to expose a rectangular strip of sea until release.
    coverage="""()=>{const b=document.querySelector('.geo').getBoundingClientRect(),
     r=document.querySelector('.seatArt').getBoundingClientRect()
     return r.left<=b.left&&r.top<=b.top&&r.right>=b.right&&r.bottom>=b.bottom}"""
    p.evaluate("window.oldLabels=[...document.querySelectorAll('.townName,.seatName')]")
    p.mouse.move(350,270);p.mouse.down();p.mouse.move(390,280,steps=4)
    p.wait_for_timeout(180);p.mouse.up();p.wait_for_timeout(350)
    assert p.evaluate("window.oldLabels.some(node=>node.isConnected)"),'labels remounted after pan'
    p.mouse.move(240,250);p.mouse.down()
    for x in (550,880,1160):
     p.mouse.move(x,370,steps=8);p.wait_for_timeout(60)
     assert p.evaluate(coverage),'seat colours clipped during drag'
    p.wait_for_timeout(180);p.mouse.up()
    p.locator('.leaflet-control-zoom-out').click();p.wait_for_timeout(120)
    assert p.evaluate(coverage),'seat colours clipped during zoom'
    p.wait_for_timeout(400)
    # The wheel glides: the point under the cursor holds still, and a long pull out ends on the whole country.
    p.mouse.move(620,260);pin=p.locator('.officePin').bounding_box()
    p.mouse.move(pin['x']+14,pin['y']+14);p.mouse.wheel(0,-240);p.wait_for_function("!document.querySelector('.geo').classList.contains('gliding')");p.wait_for_timeout(500)
    now=p.locator('.officePin').bounding_box();assert abs(now['x']-pin['x'])<3 and abs(now['y']-pin['y'])<3,('zoom slipped',pin,now)
    # The office can be offscreen after dragging. Send the zoom-out gesture over the map.
    p.mouse.move(350,270)
    for _ in range(16):p.mouse.wheel(0,240);p.wait_for_timeout(20)
    p.locator('.stateName').first.wait_for();p.wait_for_timeout(300);assert p.locator('.stateName').count()==8
    p.locator('.modes button').nth(1).click();p.wait_for_timeout(700)
   # Far out the country takes over, and coming home brings the streets back.
   p.locator('.modes button').first.click();p.wait_for_function("!document.querySelector('.geo').hasAttribute('data-art')")
   p.locator('.modes button').nth(1).click();p.locator('.geo[data-art]').wait_for()
   assert not p.errors,p.errors;p.close()
 p=local('Dickson',1280,720,True);p.locator('.venuePin').first.wait_for();p.wait_for_timeout(500)
 assert not p.locator('.geo[data-art]').count() and p.evaluate(ink.replace('.mapArt','.seatArt'))>3 and not p.errors;p.close()
 for width,height in ((1280,720),(390,720)):
  p=b.new_page(viewport={'width':width,'height':height});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url)
  start_national(p);p.locator('.tourPin').first.wait_for()
  if width<980:p.locator('.mapToggle').click();p.wait_for_timeout(600)
  # Far out, plain text over each state counts its seats, and none of it overlaps.
  states=p.locator('.stateName');p.wait_for_timeout(500);assert states.count()==8
  words=states.evaluate_all('es=>es.map(e=>e.getAttribute("aria-label"))');assert sum(int(x) for t in words for x in re.findall(r'\b(\d+) ',t))==150,words
  boxes=states.evaluate_all('es=>es.map(e=>{const b=e.getBoundingClientRect();return [b.left,b.top,b.right,b.bottom]})')
  assert not [(a,c) for i,a in enumerate(boxes) for c in boxes[:i] if a[0]+4<c[2] and c[0]+4<a[2] and a[1]+4<c[3] and c[1]+4<a[3]],boxes
  if width<980:
   # A tap on a state opens it and brings back the city boxes.
   states.filter(has_text='WA').click();p.wait_for_timeout(900);assert not p.locator('.stateName').count()
  assert p.locator('.cities button').count()==5
  p.locator('.cities button').nth(1).click();p.wait_for_timeout(700)
  boxes=p.locator('.cities button').evaluate_all('es=>es.map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height]})');assert all(min(x)>=44 for x in boxes),boxes
  assert any('Melbourne' in t or 'ahead' in t for t in p.locator('.seatName').all_inner_texts())
  assert not errors,errors;p.close()
 b.close();print('map ok')
