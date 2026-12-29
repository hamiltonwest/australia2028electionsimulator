import re
src=open('art.py').read();i=src.index('rays=lambda');j=src.index('def front');import numpy as np;ns={'np':np};exec(src[i:j],ns)
star,guil=ns['star'],ns['guil']
from playwright.sync_api import sync_playwright
from PIL import Image
G='url(#g)'
def pg(m):
 c=m=='c';g=G if c else '#fff'
 return f'''<!doctype html><meta charset=utf-8><link rel=stylesheet href="node_modules/@fontsource/fraunces/900.css"><link rel=stylesheet href="node_modules/@fontsource/fraunces/700.css"><style>*{{margin:0}}body{{background:#000}}</style><svg width="680" height="952" viewBox="0 0 680 952" font-family="Fraunces"><defs><radialGradient id="b" cx="50%" cy="46%" r="70%"><stop offset="0" stop-color="#1f6a4f"/><stop offset="1" stop-color="#0a2b20"/></radialGradient><linearGradient id="g" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fff0ba"/><stop offset=".5" stop-color="#e0ad3c"/><stop offset="1" stop-color="#b67b18"/></linearGradient></defs>
<rect width="680" height="952" fill="{'#f7f1e2' if c else '#000'}"/><rect x="26" y="26" width="628" height="900" rx="16" fill="{'url(#b)' if c else '#222'}"/><clipPath id="k"><rect x="26" y="26" width="628" height="900" rx="16"/></clipPath><g clip-path="url(#k)">{guil(340,476,150,16,16,'#ffffff1c' if c else '#555')}</g>
<rect x="44" y="44" width="592" height="864" rx="8" fill="none" stroke="{g}" stroke-width="3"/><circle cx="340" cy="476" r="196" fill="{'#0c3426' if c else '#222'}" stroke="{g}" stroke-width="6"/><circle cx="340" cy="476" r="180" fill="none" stroke="{g}" stroke-width="2"/><path d="{star(340,430,96,43,7)}" fill="{g}"/><text x="340" y="596" font-size="84" font-weight="900" text-anchor="middle" fill="{g}">2028</text>
<g fill="{g}" font-size="30" font-weight="700" text-anchor="middle"><text x="340" y="112">Australia</text><text x="340" y="860">Campaign Cards</text></g></svg>'''
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':680,'height':952})
 for m in 'cm':
  open('t.html','w').write(pg(m));g.goto('file:///tmp/pk/t.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(300);g.screenshot(path='t.png');Image.open('t.png').convert('RGB').save('a/back'+('' if m=='c' else 'm')+'.webp',quality=88)
z=Image.new('RGB',(2700,480))
for i,k in enumerate('VIC NSW QLD WA SA TAS ACT NT'.split()):z.paste(Image.open(f'a/{k}-f.webp').resize((320,480)),(i*325,0))
z.save('/tmp/try/art.png');Image.open('a/back.webp').resize((340,476)).save('/tmp/try/bk.png')
