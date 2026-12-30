"""The XYZ News set and the room behind the laptop on election night.
Usage: python3 studio.py   (writes assets/img/night/studio.webp and room.webp)"""
import math,os,random
from PIL import Image,ImageDraw,ImageFilter,ImageEnhance
from playwright.sync_api import sync_playwright
here=os.path.dirname(os.path.abspath(__file__));out=os.path.join(here,'../../../assets/img/night/');spill=os.path.join(here,'../../../assets/img/spill/')
random.seed(8);W,H=1280,720;FLOOR=548
# The wall is one curved screen of facets. Each takes its light from where it faces, brightest behind the gap between the monitors.
def wall():
 s='';cols,rows=17,8;pt=[[((i+(j%2)*.5)*W/(cols-2)-60+random.uniform(-17,17),j*FLOOR/(rows-1)+(random.uniform(-15,15) if 0<j<rows-1 else 0)) for i in range(cols)] for j in range(rows)]
 for j in range(rows-1):
  for i in range(cols-1):
   a,b,c,d=pt[j][i],pt[j][i+1],pt[j+1][i],pt[j+1][i+1]
   for tri in ((a,b,c),(b,d,c)) if j%2 else ((a,b,d),(a,d,c)):
    x=sum(p[0] for p in tri)/3;y=sum(p[1] for p in tri)/3
    glow=math.exp(-((x-862)/250)**2-((y-210)/210)**2)*1.05+math.exp(-((x-250)/330)**2-((y-330)/260)**2)*.55
    v=min(1,max(0,.12+glow*.72+random.uniform(-.07,.09)))
    r,g,bl=[round(u+(w-u)*v) for u,w in zip((5,12,46),(40,104,238))]
    s+=f'<polygon points="{" ".join("%.1f,%.1f"%p for p in tri)}" fill="rgb({r},{g},{bl})" stroke="#8fb4ff" stroke-opacity="{.05+v*.13:.2f}" stroke-width=".7"/>'
 return s
def shaft(x,w,lean,o):return f'<polygon points="{x},0 {x+w},0 {x+w+lean},{FLOOR} {x+lean-w*.7},{FLOOR}" fill="url(#beam)" opacity="{o}"/>'
def lamp(x,s=1,tilt=0):
 return f'<g transform="translate({x},17) rotate({tilt}) scale({s})"><path d="M-9-16v11M9-16v11" stroke="#0b0f1a" stroke-width="3"/><rect x="-15" y="-7" width="30" height="24" rx="4" fill="#141a29" stroke="#35415f" stroke-width="1"/><path d="M-13 17h26l5 8h-36z" fill="#0b0f1a"/><ellipse cy="22" rx="13" ry="4.500" fill="#eaf2ff"/><ellipse cy="24" rx="34" ry="13" fill="#bcd3ff" opacity=".5" filter="url(#b8)"/></g>'
def truss(y,x0,x1):
 s=f'<path d="M{x0} {y}H{x1}M{x0} {y+15}H{x1}" stroke="#1b2338" stroke-width="4"/>'
 return s+''.join(f'<path d="M{x} {y}l15 15l15-15" fill="none" stroke="#141b2c" stroke-width="2.600"/>' for x in range(int(x0),int(x1),30))
# A monitor's light on the polished floor, and the stand that holds it up.
def foot(x,w):
 y=606;return f'<ellipse cx="{x}" cy="{y+9}" rx="{w*.74}" ry="15" fill="#010309" opacity=".8" filter="url(#b8)"/><path d="M{x-w*.5} {y}h{w}l{w*.09} 11h{-w*1.18}z" fill="url(#plate)"/><path d="M{x-w*.59} {y+11}h{w*1.18}v5h{-w*1.18}z" fill="#070a12"/>'
def pole(x,top):return f'<rect x="{x-9}" y="{top}" width="18" height="{607-top}" fill="url(#pole)"/><rect x="{x-13}" y="{top}" width="26" height="15" rx="2" fill="#0a0d16"/><ellipse cx="{x}" cy="607" rx="15" ry="4" fill="#0a0d16"/>'
floor=''.join(f'<path d="M{640+(x-640)*.36:.0f} {FLOOR}L{640+(x-640)*2.1:.0f} {H}" stroke="#7fa6ff" stroke-opacity=".10"/>' for x in range(-1400,2700,130))+''.join(f'<path d="M0 {FLOOR+172*(k/7)**2.1:.0f}H{W}" stroke="#7fa6ff" stroke-opacity="{.05+.012*k:.3f}"/>' for k in range(1,7))
svg=f'''<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><defs>
<filter id="b8" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="8"/></filter><filter id="b26" x="-60%" y="-160%" width="220%" height="420%"><feGaussianBlur stdDeviation="26"/></filter>
<linearGradient id="beam" x2="0" y2="1"><stop stop-color="#cfe0ff" stop-opacity=".5"/><stop offset="1" stop-color="#8fb4ff" stop-opacity="0"/></linearGradient>
<linearGradient id="fl" x2="0" y2="1"><stop stop-color="#0c2a86"/><stop offset=".25" stop-color="#081a56"/><stop offset="1" stop-color="#030718"/></linearGradient>
<linearGradient id="pole"><stop stop-color="#0d121d"/><stop offset=".32" stop-color="#6d7a95"/><stop offset=".46" stop-color="#28314a"/><stop offset="1" stop-color="#05070d"/></linearGradient>
<linearGradient id="plate" x2="0" y2="1"><stop stop-color="#3b4661"/><stop offset="1" stop-color="#121826"/></linearGradient>
<linearGradient id="fin"><stop stop-color="#0a1336"/><stop offset=".5" stop-color="#9cc0ff"/><stop offset="1" stop-color="#0a1336"/></linearGradient>
<radialGradient id="vig" cx=".55" cy=".42" r=".78"><stop offset=".55" stop-opacity="0"/><stop offset="1" stop-color="#01030c" stop-opacity=".82"/></radialGradient></defs>
<rect width="{W}" height="{H}" fill="#050c2e"/>{wall()}
{''.join(f'<rect x="{x}" y="0" width="5" height="{FLOOR}" fill="url(#fin)" opacity="{o}"/><rect x="{x-9}" y="0" width="23" height="{FLOOR}" fill="#6fa0ff" opacity="{o*.35}" filter="url(#b8)"/>' for x,o in ((14,.75),(866,.9),(1262,.75)))}
{shaft(150,60,-90,.34)}{shaft(560,70,60,.30)}{shaft(835,60,20,.42)}{shaft(1130,64,90,.34)}
{truss(-6,0,W)}{lamp(168,1,9)}{lamp(420,.9,-3)}{lamp(590,1,-8)}{lamp(866,1.1)}{lamp(1160,1,-9)}
<rect y="{FLOOR}" width="{W}" height="{H-FLOOR}" fill="url(#fl)"/>{floor}
<g filter="url(#b26)"><rect x="120" y="566" width="680" height="60" fill="#9dbcff" opacity=".46"/><rect x="900" y="560" width="310" height="54" fill="#a9c4ff" opacity=".42"/></g>
<rect y="{FLOOR-3}" width="{W}" height="4" fill="#a9c8ff" opacity=".85"/><rect y="{FLOOR-9}" width="{W}" height="16" fill="#5f92ff" opacity=".55" filter="url(#b8)"/>
{foot(452,300)}{foot(1060,190)}{pole(330,500)}{pole(574,500)}{pole(1060,500)}
<path d="M330 610C300 650 200 640 60 720M1068 612c40 40 120 30 212 74" fill="none" stroke="#02040b" stroke-width="5" opacity=".85"/>
<rect width="{W}" height="{H}" fill="url(#vig)"/></svg>'''
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']);p=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.75);p.set_content('<style>body{margin:0}svg{display:block}</style>'+svg);p.screenshot(path='/tmp/studio.png');b.close()
Image.open('/tmp/studio.png').convert('RGB').save(out+'studio.webp',quality=84,method=6)
# The room: the campaign's election night function, out of focus, with the leadership room's own night window.
R=Image.new('RGB',(1600,1000),'#16201f');d=ImageDraw.Draw(R)
for y in range(1000):
 k=y/1000;d.line((0,y,1600,y),fill=tuple(round(a+(b-a)*k) for a,b in zip((30,42,40),(12,17,17))))
view=Image.open(spill+'view-night.webp').convert('RGB')
for x,ww in ((90,330),(1190,330)):
 v=view.resize((ww,470));d.rectangle((x-16,34,x+ww+16,536),fill='#3a2a1c');R.paste(v,(x,50));d.rectangle((x+ww//2-6,50,x+ww//2+6,520),fill='#3a2a1c')
for i in range(34):
 x=i*49;y=96+math.sin(i*.42)*36;d.ellipse((x-9,y-9,x+9,y+9),fill='#ffd98a')
for x,y,c,s in ((520,330,'#c23b3f',1),(590,250,'#e9dcc0',1.1),(662,345,'#c23b3f',.95),(980,300,'#e9dcc0',1),(1054,235,'#28509a',1.1),(1120,335,'#28509a',.95),(30,420,'#c99a3a',1),(1560,410,'#c99a3a',1)):
 d.line((x,y,x+8,y+430),fill='#0a0f0e',width=3);d.ellipse((x-46*s,y-56*s,x+46*s,y+56*s),fill=c);d.ellipse((x-26*s,y-38*s,x-6*s,y-14*s),fill='#ffffff')
for i in range(17):
 x=60+i*96+random.randint(-24,24);h=random.randint(150,230);d.ellipse((x-34,790-h,x+34,865-h),fill='#0b100f');d.rounded_rectangle((x-64,850-h,x+64,1000),30,fill='#0a0e0e')
R=R.filter(ImageFilter.GaussianBlur(15));glow=Image.new('RGB',R.size);g=ImageDraw.Draw(glow);g.ellipse((420,-240,1180,360),fill='#6b4a1e');R=Image.blend(R,Image.composite(R,R,R.convert('L')),0);glow=glow.filter(ImageFilter.GaussianBlur(150))
from PIL import ImageChops
R=ImageChops.screen(R,glow);ImageEnhance.Brightness(R).enhance(.92).save(out+'room.webp',quality=72,method=6)
print(os.path.getsize(out+'studio.webp'),os.path.getsize(out+'room.webp'))
