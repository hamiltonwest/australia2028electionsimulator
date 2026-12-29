import json,sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
from playwright.sync_api import sync_playwright
S=json.load(open('states.json'));W,H=1024,1536
# state: name, foil light, foil dark, accent foil, hero, hero width, left, top
P=dict(
VIC=('Victoria','#3a57d6','#0e1a5c','#9db4ff','richard-marles',1180,-212,462),
NSW=('New South Wales','#2f9fe0','#0a4a80','#b6e6ff','albanese',900,-62,462),
QLD=('Queensland','#b0244f','#4d0a22','#ffb3c6','jim-chalmers',760,-20,470),
WA=('Western Australia','#55555c','#0b0b0d','#ffd970','andrew-hastie',850,60,476),
SA=('South Australia','#d2343a','#6a0d14','#ffc2b8','mark-butler',850,106,476),
TAS=('Tasmania','#159468','#053d2b','#b2f2d6','julie-collins',900,62,458),
ACT=('Australian Capital Territory','#3f6fd0','#132f6e','#ffe08a','katy-gallagher',960,20,452),
NT=('Northern Territory','#e2682a','#7a2c08','#ffd3a8','jacinta-nampijinpa-price',970,84,452))
def clean(n):
 a=Image.open(f'src/{n}.png').convert('RGBA');a=a.crop(a.getbbox());p=np.array(a).astype(float)
 if n.startswith('jac'):
  r,g,b=p[...,0],p[...,1],p[...,2];bad=(b>r+22)&(b>g+14);bad=nd.binary_dilation(bad,iterations=2);edge=nd.binary_dilation(p[...,3]<128,iterations=12);p[...,3]*=~(bad&edge)
  l,c=nd.label(p[...,3]>100);k=1+np.argmax(nd.sum(p[...,3]>100,l,range(1,c+1)));p[...,3]*=nd.binary_dilation(l==k,iterations=2)
 al=nd.gaussian_filter(nd.grey_erosion(p[...,3],size=3),.8);p[...,3]=al;Image.fromarray(p.astype('uint8')).save(f'src/{n}-c.png');return a.width,a.height
rays=lambda cx,cy,n,f:''.join(f'<path d="M{cx} {cy}L{cx+2200*np.cos(a):.0f} {cy+2200*np.sin(a):.0f}L{cx+2200*np.cos(a+np.pi/n):.0f} {cy+2200*np.sin(a+np.pi/n):.0f}Z" fill="{f}"/>' for a in np.arange(n)*2*np.pi/n+.04)
star=lambda cx,cy,R,r,n,rot=-np.pi/2:'M'+'L'.join(f'{cx+(R if i%2==0 else r)*np.cos(rot+i*np.pi/n):.1f} {cy+(R if i%2==0 else r)*np.sin(rot+i*np.pi/n):.1f}' for i in range(2*n))+'Z'
def guil(cx,cy,R,n,amp,f):return ''.join(f'<path d="M'+'L'.join(f'{cx+(R+k*16+amp*np.sin(t*n+k*.55))*np.cos(t):.1f} {cy+(R+k*16+amp*np.sin(t*n+k*.55))*np.sin(t):.1f}' for t in np.linspace(0,2*np.pi,360))+f'Z" fill="none" stroke="{f}" stroke-width="2"/>' for k in range(30))
def front(k,mode):
 n,lt,dk,ac,hero,hw,hl,ht=P[k];s=S[k];iw,ih=sz[hero];hh=hw*ih/iw
 c=mode=='c';m=mode=='m';h=mode=='h'
 # c: colour. m: white is bare foil, black is matt ink. h: height.
 bg=f'<defs><radialGradient id="b" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="{lt}"/><stop offset=".55" stop-color="{lt}"/><stop offset="1" stop-color="{dk}"/></radialGradient><linearGradient id="gd" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f0c04a"/><stop offset="1" stop-color="#c98a1c"/></linearGradient><linearGradient id="fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{dk}" stop-opacity="0"/><stop offset=".4" stop-color="{dk}" stop-opacity=".97"/><stop offset="1" stop-color="{dk}"/></linearGradient></defs>'
 base='url(#b)' if c else '#fff' if m else '#808080'
 sc=820/max(s['w'],s['h']);sx,sy=512-s['w']*sc/2,690-s['h']*sc/2
 G='url(#gd)' if c else '#fff' if m else '#c8c8c8'
 shp=f'<g transform="translate({sx:.0f} {sy:.0f}) scale({sc:.3f})"><path d="{s["d"]}" fill="{(ac if c else "#fff" if m else "#a4a4a4")}" fill-opacity="{.5 if c else 1}" stroke="{G}" stroke-width="{11/sc:.1f}" stroke-linejoin="round"/></g>'
 R=rays(512,690,22,'#ffffff20' if c else '#c9c9c9' if m else '#8b8b8b')
 gu=guil(512,690,470,18,13,'#ffffff30' if c else '#9a9a9a' if m else '#929292')
 heroimg=f'<img src="src/{hero}-c.png" style="left:{hl}px;top:{ht}px;width:{hw}px;{"" if c else "filter:brightness(0);" if m else "filter:brightness(0) invert(.62);"}">'
 fade=f'<rect x="0" y="850" width="1024" height="686" fill="{"url(#fd)" if c else "url(#fm)" if m else "none"}"/>'+('<defs><linearGradient id="fm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".4" stop-color="#5a5a5a"/><stop offset="1" stop-color="#6a6a6a"/></linearGradient></defs>' if m else '')
 fs=min(150,150*8.4/max(8.4,len(n)*1.0)) if len(n)<18 else 58 if len(n)>22 else 72
 T=lambda x,y,t,z,f,st='':f'<text x="{x}" y="{y}" font-size="{z}" fill="{f}" text-anchor="middle" {st}>{t}</text>'
 ink='#fff' if c else '#000' if m else '#a8a8a8'
 sh='' if not c else f'<g fill="{dk}" opacity=".55" transform="translate(0 7)">'+T(512,408,'2028',232,dk)+'</g>'
 top=sh+T(512,214,'Australia',54,ink,'style="font-family:Fraunces;font-weight:700"')+T(512,408,'2028',232,G,f'stroke="{G}" stroke-width="2"')
 name=(f'<g opacity=".6" transform="translate(0 5)">'+T(512,1246,n,fs,'#000')+'</g>' if c else '')+T(512,1246,n,fs,G)
 line=f'<path d="M150 1282H420M604 1282H874" stroke="{G}" stroke-width="3"/><path d="{star(512,1282,24,11,7)}" fill="{G}"/>'
 sub=T(512,1354,'3 Candidates and 1 Leader',46,ink,'style="font-family:Fraunces;font-weight:700"')
 crimp=''.join(f'<rect x="0" y="{y}" width="1024" height="{hh_}" fill="{"#00000022" if c else "#e6e6e6" if m else "#808080"}"/>' for y,hh_ in((0,104),(1432,104)))
 cut=f'<path d="M0 132H1024" stroke="{"#ffffff8c" if c else "#000" if m else "#5a5a5a"}" stroke-width="3" stroke-dasharray="14 12"/>'
 return f'<div class="p"><svg viewBox="0 0 1024 1536">{bg}<rect width="1024" height="1536" fill="{base}"/>{R}{gu}{shp}{top}</svg>{heroimg}<svg viewBox="0 0 1024 1536">{bg}{fade}{name}{line}{sub}{crimp}{cut}</svg></div>'
def back(k,mode):
 n,lt,dk,ac,*_=P[k];c=mode=='c';m=mode=='m'
 bg=f'<defs><linearGradient id="b" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="{lt}"/><stop offset="1" stop-color="{dk}"/></linearGradient><linearGradient id="gd" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fff3c0"/><stop offset=".45" stop-color="#f0c04a"/><stop offset="1" stop-color="#c98a1c"/></linearGradient></defs>'
 G='url(#gd)' if c else '#fff' if m else '#c0c0c0';ink='#fff' if c else '#000' if m else '#9a9a9a'
 rows=[('Everyday leader','Most packs'),('Parliament series','1 in 5'),('Rare series','1 in 15'),('Vault Legend Portrait','1 in 20'),('Signed Portrait','1 in 40'),('The Dismissal','1 in 80'),('Leadership Spill','1 in 120')]
 r=''.join(f'<text x="130" y="{600+i*62}" font-size="40" fill="{ink}">{a}</text><text x="894" y="{600+i*62}" font-size="40" fill="{G}" text-anchor="end">{b}</text>'+(f'<path d="M130 {618+i*62}H894" stroke="#ffffff3a" stroke-width="2"/>' if c else '') for i,(a,b) in enumerate(rows))
 rng=np.random.default_rng(28);x=0;bars=''
 while x<230:
  w=rng.integers(3,9);bars+=f'<rect x="{x}" width="{w}" height="104"/>';x+=w+rng.integers(3,8)
 bc=f'<g transform="translate(664 1210)"><rect x="-18" y="-16" width="272" height="150" rx="8" fill="{"#fff" if c else "#000" if m else "#808080"}"/><g fill="{"#111" if c else "#000"}">{bars if c else ""}</g></g>'
 return f'<div class="p"><svg viewBox="0 0 1024 1536" style="font-family:Fraunces;font-weight:700">{bg}<rect width="1024" height="1536" fill="{"url(#b)" if c else "#fff" if m else "#808080"}"/>{guil(512,560,430,16,14,"#ffffff24" if c else "#aaa" if m else "#8a8a8a")}<g text-anchor="middle"><text x="512" y="300" font-size="150" font-weight="900" fill="{G}">2028</text><text x="512" y="390" font-size="50" fill="{ink}">{n} State Pack</text></g><rect x="96" y="470" width="832" height="566" rx="18" fill="{dk if c else "#333" if m else "#808080"}" fill-opacity="{.6 if c else 1}"/><text x="130" y="534" font-size="44" font-weight="900" fill="{G}">What’s in the leader slot</text>{r}<g font-size="33" fill="{ink}"><text x="112" y="1130">Three candidates, at least one of them new</text><text x="112" y="1176">while any are missing.</text><text x="112" y="1246" >Please recycle.</text><text x="112" y="1292">Contains no actual policies.</text></g>{bc}</svg></div>'
sz={v[4]:clean(v[4]) for v in P.values()}
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/fraunces/{w}.css">' for w in(700,900))
CSS=F+'<style>*{margin:0}body{background:#000}.p{position:relative;width:1024px;height:1536px;overflow:hidden}svg,img{position:absolute;left:0;top:0;width:1024px;font-family:Fraunces;font-weight:900}img{height:auto}</style>'
rng=np.random.default_rng(7)
def ridged(sx,sy,ang,seed):
 n=np.random.default_rng(seed).normal(size=(H,W));n=nd.gaussian_filter(n,(sy,sx));n/=n.std()
 n=nd.rotate(np.pad(n,300,mode='reflect'),ang,reshape=False,order=1)[300:-300,300:-300];return np.exp(-np.abs(n)*2.6)
yy,xx=np.mgrid[0:H,0:W];v=yy/H;u=xx/W
def wrinkles(seed):
 near=np.exp(-((v-.07)/.10)**2)*1+np.exp(-((v-.93)/.10)**2)
 side=np.exp(-(np.minimum(u,1-u)/.07)**2)
 w=ridged(16,90,0,seed)*near*1.0+ridged(14,70,16,seed+1)*near*.6+ridged(70,18,10,seed+2)*side*.8+ridged(60,60,30,seed+3)*.20+ridged(120,40,-24,seed+4)*.16
 lo=np.random.default_rng(seed+9).normal(size=(H,W));lo=nd.gaussian_filter(lo,70);lo/=lo.std()
 return nd.gaussian_filter(w,1.9)*7+lo*4
def ribs():
 c=(yy<104)|(yy>1432);r=np.sin(xx*2*np.pi/20.48)*1.5
 return nd.gaussian_filter(c*r,.8)
def normal(h,st=1.0):
 gx=nd.sobel(h,1)/8*st;gy=nd.sobel(h,0)/8*st;n=np.dstack([-gx,gy,np.ones_like(h)]);n/=np.linalg.norm(n,axis=2,keepdims=True);n[...,:2]=np.sign(n[...,:2])*np.sqrt(np.abs(n[...,:2]));n[...,2]=.5;return Image.fromarray(((n*.5+.5)*255).astype('uint8'))
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1.5)
 for k in(sys.argv[1:] or P):
  for sd,f in(('f',front),('b',back)):
   L={}
   for m in 'cmh':
    open('t.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+f(k,m));g.goto('file:///tmp/pk/t.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(350);g.screenshot(path=f't-{m}.png');L[m]=Image.open(f't-{m}.png').convert('RGB');L[m]=L[m] if m=='c' and sd=='f' else L[m].resize((W,H),Image.LANCZOS)
   L['c'].save(f'a/{k}-{sd}.webp',quality=88,method=5)
   if sd=='f':L['c'].resize((683,1024),Image.LANCZOS).save(f'a/{k}-s.webp',quality=84)
   if sd=='f':L['m'].convert('L').resize((512,768)).save(f'a/{k}-sm.webp',quality=75)
   L['m'].convert('L').filter(ImageFilter.GaussianBlur(.8)).save(f'a/{k}-{sd}m.webp',quality=80)
   e=np.array(L['h'].convert('L')).astype(float);e=nd.gaussian_filter(e,1.8)/255*16
   if sd=='b':e=e+np.exp(-((xx-512)/26)**2)*6*((yy>104)&(yy<1432))
   normal(e+wrinkles(20+len(k)*3+ord(k[0])+(5 if sd=='b' else 0))+ribs(),1.0).save(f'a/{k}-{sd}n.webp',quality=93,method=5,use_sharp_yuv=True)
 normal(wrinkles(3)+ribs()).resize((512,768)).save('a/wr.webp',quality=93,use_sharp_yuv=True)
 b.close()
