"""The illustrated beta map: it draws in every local seat, hides polling places, credits its data and falls back when a file is missing.
Usage: python3 map-browser.py 4917 [--webkit]"""
import os,sys
from playwright.sync_api import sync_playwright
url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1'
people={'Dickson':'ali_france','Grayndler':'anthony_albanese','Rankin':'jim_chalmers','Sydney':'tanya_plibersek'}
ink="()=>{const c=document.querySelector('.mapArt');if(!c||!c.width)return 0;const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,s=new Set();for(let i=0;i<d.length;i+=4*97)s.add((d[i]>>4)+','+(d[i+1]>>4)+','+(d[i+2]>>4));return s.size}"
with sync_playwright() as w:
 b=w.webkit.launch() if '--webkit' in sys.argv else w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 def local(seat,width,height,block=False):
  p=b.new_page(viewport={'width':width,'height':height},device_scale_factor=2 if width<980 else 1);p.set_default_timeout(9000);p.errors=[];p.asked=[]
  p.on('pageerror',lambda e:p.errors.append(str(e)));p.on('request',lambda q:p.asked.append(q.url))
  if block:p.route('**/local/*.json',lambda r:r.abort())
  p.goto(url)
  p.evaluate("""([s,m])=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_tight_'+s+'_'+m+'_anthony_albanese',JSON.stringify({experiment:true,version:3,revision:1,leader:'anthony_albanese',nominee:m,orders:[],seed:6,redraw:false}))""",[seat,people[seat]])
  p.locator('.team .commit').first.click();p.locator('select').first.select_option(seat)
  p.locator('[data-nominee]').first.click();p.locator('[data-leader]').first.click()
  return p
 for seat in people:
  for width,height in ((1280,720),(390,720)):
   p=local(seat,width,height);p.locator('.geo[data-art]').wait_for();p.wait_for_timeout(700)
   assert p.evaluate(ink)>20,(seat,'blank map')
   assert p.locator('.venuePin').count()==3 and not p.locator('.geo circle,.geo .leaflet-marker-pane path').count()
   credit=p.locator('.atlas>p');assert credit.is_visible() and 'OpenStreetMap' in credit.inner_text(),(seat,width)
   box=credit.bounding_box();assert box['x']>=0 and box['x']+box['width']<=width
   assert not any(u.endswith('/seats.geojson') for u in p.asked),'the heavy boundary file was loaded'
   if width<980:p.locator('.mapToggle').click();p.wait_for_timeout(500)
   assert p.locator('.townName').count()>=3,(seat,width,p.locator('.townName').count())
   # Far out the country takes over, and coming home brings the streets back.
   p.locator('.modes button').first.click();p.wait_for_function("!document.querySelector('.geo').hasAttribute('data-art')")
   p.locator('.modes button').nth(1).click();p.locator('.geo[data-art]').wait_for()
   assert not p.errors,p.errors;p.close()
 p=local('Dickson',1280,720,True);p.locator('.venuePin').first.wait_for();p.wait_for_timeout(500)
 assert not p.locator('.geo[data-art]').count() and p.locator('.seatArea').count()>100 and not p.errors;p.close()
 for width,height in ((1280,720),(390,720)):
  p=b.new_page(viewport={'width':width,'height':height});errors=[];p.on('pageerror',lambda e:errors.append(str(e)));p.goto(url)
  p.locator('.nationalStart').click();p.locator('[data-role=ALP] button').first.click();p.locator('.tourPin').first.wait_for()
  if width<980:p.locator('.mapToggle').click()
  assert p.locator('.cities button').count()==5
  p.locator('.cities button').nth(1).click();p.wait_for_timeout(700)
  boxes=p.locator('.cities button').evaluate_all('es=>es.map(e=>{const b=e.getBoundingClientRect();return [b.width,b.height]})');assert all(min(x)>=44 for x in boxes),boxes
  assert any('Melbourne' in t or 'ahead' in t for t in p.locator('.seatName').all_inner_texts())
  assert not errors,errors;p.close()
 b.close();print('map ok')
