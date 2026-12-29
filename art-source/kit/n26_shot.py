from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files'])
 for f in('tbf','bcf','tbb','bcb'):
  g=b.new_page(viewport={'width':2200,'height':1200});g.goto(f'file:///tmp/dual/{f}.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(900);g.screenshot(path=f'/tmp/try/{f}.png',full_page=True)
