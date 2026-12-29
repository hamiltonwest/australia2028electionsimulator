"""Check full candidate and leader lists without changing real collection progress."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys,shutil,json
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 for width in [1920,1280,375,320]:
  p=b.new_page(viewport={'width':width,'height':890},reduced_motion='reduce')
  p.set_default_timeout(6500)
  p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
  p.evaluate("""ids=>localStorage.setItem('es2028_campaign_cards_v1',JSON.stringify({owned:Object.fromEntries(ids.map(k=>[k,1]))}))""",list(json.loads(Path('vault.json').read_text())))
  p.reload()
  if width<980:p.locator('.bd-steps button').nth(1).click()
  p.locator('.bd-pickers').wait_for()
  p.wait_for_timeout(400)
  assert p.locator('.bd-pickNote').count()==0
  assert p.locator('.bd-more').count()==2
  centers=p.evaluate("""()=>{
   const rect=e=>e.getBoundingClientRect(),x=e=>rect(e).left+rect(e).width/2
   const boxes=[...document.querySelectorAll('.bd-pick')], buttons=[...document.querySelectorAll('.bd-more')]
   const middle=x(document.querySelector('.bd-table'))
   return [Math.abs((x(boxes[0])+x(boxes[1]))/2-middle),...buttons.map(button=>{
    const r=document.createRange();r.selectNodeContents(button)
    return Math.abs(x(r)-x(button))
   })]
  }""")
  print(width,centers)
  assert max(centers)<2
  for idx in [0,1]:
   p.locator('.bd-more').nth(idx).click()
   p.wait_for_function("Array.from(document.querySelectorAll('.bd-grid img')).every(e=>e.complete)")
   assert p.locator('.bd-grid img').evaluate_all('es=>es.length>5&&es.every(e=>e.naturalWidth>0)')
   assert p.locator('.bd-grid img[src*="/members/"],.bd-grid img[src*="FilePath"]').count()>5
   p.keyboard.press('Escape')
  p.close()
 b.close()
