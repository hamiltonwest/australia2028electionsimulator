"""Print numbers for the cards that are not numbered on the front. x is the right edge ('r'), or the centre ('c'), in 400x560 card units.
In the game these become live text at the same spot; here a sample number is stamped on."""
import json,sys
from PIL import Image
from playwright.sync_api import sync_playwright
import io
RUN=dict(curtin=150,chifley=150,chipp=150,despoja=150)  # everyone else 100
P=dict(curtin=('c',200,138,27,'#7a3a16'),chifley=('c',200,138,27,'#1d4a38'),menzies=('r',373,31,28,'#1c4696'),mcewen=('r',373,31,28,'#1d6a3c'),anthony=('r',373,31,28,'#1d6a3c'),
 holt=('r',374,66,25,'#17130f'),gorton=('r',374,66,25,'#17130f'),howard=('r',365.5,112,24,'#c4202c'),fischer=('r',365.5,112,24,'#0e7a3b'),brown=('r',365.5,112,24,'#167a3c'),
 joh=('c',352.5,79.5,19.5,'#7a1330'),katter=('c',352.5,79.5,19.5,'#7a1330'),chipp=('r',370,70,27,'#f4c21f'),despoja=('r',370,70,27,'#f4c21f'))
NO=dict(curtin=145,chifley=49,menzies=12,mcewen=67,anthony=71,holt=66,gorton=33,howard=96,fischer=18,brown=82,joh=74,katter=93,chipp=77,despoja=26)
src=lambda k:f'/tmp/dual/pcl-{k}-back.png' if k in('curtin','chifley','menzies','mcewen') else f'/tmp/dual/p{k}-back.png'
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8><link rel=stylesheet href="node_modules/@fontsource/bebas-neue/index.css"><style>*{margin:0}body{background:transparent}.n{width:400px;height:560px;position:relative;overflow:hidden}.n b{position:absolute;font-family:"Bebas Neue";font-weight:400;letter-spacing:1.4px;line-height:1.16;white-space:nowrap}</style>'
 for k,(al,x,y,z,c) in P.items():
  pos=f'right:{400-x-1.4}px' if al=='r' else f'left:{x-60+.7}px;width:120px;text-align:center'
  h+=f'<div class="n" id="{k}"><b style="{pos};top:{y}px;font-size:{z}px;color:{c}">{NO[k]:02d}/{RUN.get(k,100)}</b></div>'
 open('/tmp/dual/numbers.html','w').write(h)
 with sync_playwright() as p:
  b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':400,'height':900},device_scale_factor=3);g.goto('file:///tmp/dual/numbers.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(400)
  for k in P:
   a=Image.open(src(k)).convert('RGBA');n=Image.open(io.BytesIO(g.query_selector('#'+k).screenshot(omit_background=True))).convert('RGBA')
   if a.size!=(1200,1680):print(k,a.size);a=a.resize((1200,1680),1)
   a.alpha_composite(n.resize((1200,1680)));a.convert('RGB').resize((1000,1400),1).save(f'/home/claude/drafts/spills/{k}-back.webp',quality=90,method=6)
