"""Measure both 20-turn boards at fixed seeds and representative viewport sizes."""
from playwright.sync_api import sync_playwright
import sys,os
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in [(1280,720),(375,844),(320,568),(1440,900)]:
  for mode in ['national','local']:
   page=b.new_page(viewport={'width':width,'height':height},reduced_motion='reduce')
   page.set_default_timeout(9000)
   trial='--effects' in sys.argv
   page.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/'+('?effects=1' if trial else ''))
   page.evaluate("""trial => {
    const prefix=trial?'beta_'+document.querySelector('meta[name=campaign-build]').content+'_':''
    localStorage.setItem(prefix+'campaign_national_1_ALP_tight',JSON.stringify({experiment:trial||undefined,party:'ALP',scenario:'tight',seed:trial?6:0,orders:[]}))
    localStorage.setItem(prefix+'campaign_v2_7_tight_Dickson_ali_france_anthony_albanese',JSON.stringify({experiment:trial||undefined,version:3,revision:1,leader:'anthony_albanese',nominee:'ali_france',orders:[],seed:trial?6:0,redraw:false}))
   }""",trial)

   for selector in (['.nationalStart','[data-role=ALP] button'] if mode=='national' else ['.team .commit','[data-nominee]','[data-leader]']):
    page.locator(selector).first.click()
   if trial:
    assert '40' in page.locator('.resourceRail').inner_text()
    page.locator('.resourceRail').click()
    assert ('Candidate Support' if mode=='local' else 'Public Confidence') in page.locator('.resourceInfo').inner_text()
    page.keyboard.press('Escape')
    assert not page.locator('.resourceInfo').is_visible()
    assert page.locator('.costLine').count()==7
    assert page.locator('.cardArea').count()==7
    assert [page.locator('.s%d [data-card]'%k).count() for k in range(3)]==[3,2,2]
    for k,name in [(1,'Diary 2/3'),(2,'Crew 2/3')]:
     note=page.locator('.s%d .crewLimit'%k).text_content()
     assert name in note and '50%' in note and '+17' in note
    if width<980:
     page.locator('.rowPicker button').nth(2).click()
     assert page.locator('.suit:visible').count()==1 and page.locator('.s1').is_visible()
    pin=page.locator('.s1 .holdButton').first
    before=page.locator('.budget').inner_text()
    pin.click()
    assert '1 pinned' in page.locator('.pinCount').inner_text()
    assert page.locator('.budget').inner_text()==before
    page.locator('.s1 .pinned [data-card]').click()
    assert '0 pinned' in page.locator('.pinCount').inner_text()
    page.locator('.planUndo').click()
    assert pin.get_attribute('aria-pressed')=='true'
    pin.press('Space')
    assert '0 pinned' in page.locator('.pinCount').inner_text()
    if width<980:page.locator('.rowPicker button').first.click()
    if mode=="local":
     if width<980:
      page.locator('.rowPicker button').last.click()
      assert page.locator('.suit:visible').count()==1 and page.locator('.s2').is_visible()
      page.locator('.rowPicker button').first.click()
     page.locator(".decisionToggle").click()
     assert page.locator(".decisionDrawer[open] section").count()>=3
     page.keyboard.press("Escape")
     assert not page.locator(".decisionDrawer").is_visible()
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
   assert page.locator('[data-card]').count()==(7 if trial else 9)
   assert info['overflow']<=0
   if width>=1280 and '--baseline' not in sys.argv:
    assert info['visible']==(7 if trial else 9) and info['end']<=height and info['top']<height/2
   if trial:
    page.evaluate("""() => {
     for(const row of document.querySelectorAll('.suit')){
      const cards=[...row.querySelectorAll('[data-card]')]
      const cheapest=cards.sort((a,b)=>Number(a.querySelector('.coin').textContent)-Number(b.querySelector('.coin').textContent))[0]
      ;(row.querySelector('[data-card=rally]')||cheapest).click()
     }
    }""")
    assert 'Unity 50% → 40%' in page.locator('.effectPreview').inner_text()
    page.locator('.resolve > button').first.evaluate('e=>e.click()')
    report=page.locator('dialog[open] .effectReport')
    assert 'Unity 50% → 40%' in report.inner_text()
    assert 'Marathon rally' in report.inner_text()
    assert '40%' in page.locator('.resourceRail').inner_text()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth')
   page.close()
 b.close()
