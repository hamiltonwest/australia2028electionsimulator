"""Measure both standard 20-turn boards at fixed seeds and representative viewport sizes."""
from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1280,720),(375,844),(320,568),(1440,900)]:
  for mode in ['national','local']:
   page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
   page.set_default_timeout(9000)
   page.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=0')
   page.evaluate("""()=>{
    localStorage.setItem('campaign_national_1_ALP_tight',JSON.stringify({party:'ALP',scenario:'tight',seed:0,orders:[]}))
    localStorage.setItem('campaign_v2_7_tight_Dickson_ali_france_anthony_albanese',JSON.stringify({version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:0,redraw:false}))
   }""")
   for selector in (['.nationalStart','[data-role=ALP] button'] if mode=='national' else ['.team .commit','[data-nominee]','[data-leader]']):
    page.locator(selector).first.click()
   page.wait_for_function("document.querySelectorAll('.geo svg path').length>=150")
   page.evaluate("scrollTo(0,0)")
   page.wait_for_timeout(250)
   info=page.evaluate("""()=>{
    const boxes=[...document.querySelectorAll('[data-card]')].map(e=>e.getBoundingClientRect())
    const box=s=>document.querySelector(s).getBoundingClientRect()
    return {visible:boxes.filter(b=>b.height&&b.top>=0&&b.bottom<=innerHeight).length,
      map:Math.round(box('.geo').height),top:Math.round(box('.geo').top),end:Math.round(box('.resolve button').bottom),overflow:document.documentElement.scrollWidth-innerWidth}
   }""")
   print(mode,width,info)
   page.screenshot(path=f'/tmp/{mode}{width}.png')
   assert page.locator('[data-card]').count()==9
   assert info['overflow']<=0
   if width>=1280 and '--baseline' not in sys.argv:
    assert info['visible']==9 and info['end']<=height and info['top']<height/2
   page.close()
 b.close()
