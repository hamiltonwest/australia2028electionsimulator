"""Draws the room once, to pictures, so the page never has to work out shadows while the camera moves."""
import io
from PIL import Image,ImageFilter,ImageEnhance
from playwright.sync_api import sync_playwright
# name: region x,y,w,h and pixels per unit
A={'wide':{'wall':(-420,-240,2280,1000),'desk':(-420,300,2280,840)},'tall':{'wall':(-260,-140,1420,1400),'desk':(-260,780,1420,1330)}}
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode,parts in A.items():
  k=1.75 if mode=='wide' else 1.5
  p=b.new_page(viewport={'width':1000,'height':800},device_scale_factor=k);p.goto('http://127.0.0.1:4921/bake.html'+('#tall' if mode=='tall' else ''))
  p.evaluate('document.fonts.ready.then(()=>Promise.all([...document.fonts].map(f=>f.load())))');p.wait_for_timeout(300)
  for name,(x,y,W,H) in parts.items():
   p.set_viewport_size({'width':W,'height':H})
   p.evaluate("([n,x,y,W,H])=>{for(const s of document.querySelectorAll('body>svg'))s.style.visibility=s.id===n+'Art'?'visible':'hidden';const e=document.getElementById(n+'Art');e.setAttribute('viewBox',`${x} ${y} ${W} ${H}`);e.setAttribute('width',W);e.setAttribute('height',H)}",[name,x,y,W,H])
   im=Image.open(io.BytesIO(p.screenshot(omit_background=True)));im=im if name=='desk' else im.convert('RGB');im.save(f'img/{name}-{mode}.webp',quality=86,method=6);print(name,mode,im.size)
  if mode=='wide':
   p.set_viewport_size({'width':216,'height':268});p.evaluate("()=>{for(const s of document.querySelectorAll('body>svg'))s.style.visibility=s.id==='mug'?'visible':'hidden'}")
   im=Image.open(io.BytesIO(p.screenshot(omit_background=True)));r,g,bl,a=im.split();rgb=ImageEnhance.Brightness(Image.merge('RGB',(r,g,bl))).enhance(.7);rgb.putalpha(a);rgb.save('img/mug.webp',quality=90,method=6)
   p.set_viewport_size({'width':340,'height':190});p.evaluate("()=>{for(const s of document.querySelectorAll('body>svg'))s.style.visibility=s.id==='sill'?'visible':'hidden'}");Image.open(io.BytesIO(p.screenshot(omit_background=True))).save('img/sill.webp',quality=88,method=6)
   p.set_viewport_size({'width':2280,'height':420});p.evaluate("()=>{for(const s of document.querySelectorAll('body>svg'))s.style.visibility=s.id==='props'?'visible':'hidden'}");Image.open(io.BytesIO(p.screenshot(omit_background=True))).save('img/props.webp',quality=88,method=6)
