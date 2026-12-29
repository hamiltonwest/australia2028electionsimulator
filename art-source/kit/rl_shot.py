import io
from PIL import Image,ImageChops
from playwright.sync_api import sync_playwright
O='/home/claude/australia2028electionsimulator/assets/packs/cards/';L='/home/claude/australia2028electionsimulator/assets/legends/'
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);z=Image.new('RGB',(1640,600))
 for j,k in enumerate(('steps','palace')):
  g=b.new_page(viewport={'width':1000,'height':1200},device_scale_factor=2.55);g.goto(f'file:///tmp/dual/rl_{k}.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(900)
  for i in range(9):
   e=g.query_selector(f'#p{i} .card');im=Image.open(io.BytesIO(e.screenshot())).convert('RGB').resize((1020,1428),Image.LANCZOS);im.save(O+f'{k}{i}.webp',quality=82,method=6)
   if i==3:z.paste(im.resize((400,560)),(j*820,0));z.paste(Image.open(L+f'{k}{i}-flat.webp').convert('RGB').resize((400,560)),(j*820+410,0))
 z.save('/tmp/try/rl.png');b.close()
