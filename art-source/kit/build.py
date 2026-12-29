import cv2,numpy as np
def trace(f):
 im=cv2.imread(f,cv2.IMREAD_UNCHANGED)
 g=im[...,:3].mean(2) if im.ndim==3 else im.astype(float)
 if im.ndim==3 and im.shape[2]==4:g=255-(255-g)*(im[...,3]/255.) if im[...,3].min()<250 else g
 g=cv2.GaussianBlur(cv2.resize(g.astype('float32'),None,fx=8,fy=8,interpolation=cv2.INTER_CUBIC),(0,0),4)
 c,_=cv2.findContours((g<165).astype('uint8'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);c=[k for k in c if len(k)>60]
 A=np.vstack(c)[:,0];x0,y0=A.min(0);x1,y1=A.max(0);d=''
 for k in c:p=(k[::5,0]-[x0,y0])/8;d+='M'+'L'.join('%.1f %.1f'%tuple(q) for q in p)+'Z'
 return d,(x1-x0)/8,(y1-y0)/8
U='/mnt/user-data/uploads/'
S={'r':trace(U+'4759964a-image.webp'),'g':trace(U+'e754f185-image.webp')}
def sig(k,w,fill,style='',rot=-4,weight=0,cls=''):
 d,a,b=S[k];return f'<svg class="sig {cls}" viewBox="-4 -4 {a+8:.0f} {b+8:.0f}" style="width:{w}px;{style};transform:rotate({rot}deg)"><path d="{d}" fill="{fill}" stroke="{fill}" stroke-width="{weight}" fill-rule="evenodd"/></svg>'
GOLD='linear-gradient(115deg,#8a6420,#e9cb7c 22%,#b48a3a 40%,#f6e3a6 55%,#a67a2c 74%,#e2c06a)'
def marble(id,seed,base,vein,f=.011,k=.26):
 return f'''<filter id="{id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="{f} {f*1.7}" numOctaves="5" seed="{seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 {vein[0]} 0 0 0 0 {vein[1]} 0 0 0 0 {vein[2]} 0 0 0 0 1 "/><feComposite in2="SourceGraphic" operator="in" result="v"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -2.2"/><feComponentTransfer result="m"><feFuncA type="table" tableValues="0 .03 {k} .05 0 .02 .1 .01 0"/></feComponentTransfer><feComposite in="v" in2="m" operator="in" result="vv"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="vv"/></feMerge></filter>'''
defs='<svg width="0" height="0" style="position:absolute"><defs>'+marble('mr',7,'',(.93,.62,.45))+marble('mi',4,'',(.80,.72,.58),.006,.5)+marble('mk',12,'',(.72,.55,.25),.008,.1)+'''<linearGradient id="gold" x1="0" y1="0" x2="1" y2=".5"><stop offset="0" stop-color="#b98d3c"/><stop offset=".25" stop-color="#f8e6ad"/><stop offset=".5" stop-color="#c79a45"/><stop offset=".72" stop-color="#fbeebf"/><stop offset="1" stop-color="#b0832f"/></linearGradient><linearGradient id="silver" x1="0" y1="0" x2="1" y2=".6"><stop offset="0" stop-color="#dfe3e8"/><stop offset=".45" stop-color="#fff"/><stop offset=".7" stop-color="#c9ced6"/><stop offset="1" stop-color="#f7f9fb"/></linearGradient></defs></svg>'''
CSS=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ['fraunces/600.css','fraunces/700.css','source-sans-3/400.css','source-sans-3/600.css','source-sans-3/700.css'])+f'''<style>
*{{box-sizing:border-box;margin:0}}body{{background:#2a2620;padding:40px;display:flex;flex-wrap:wrap;gap:50px;width:1500px;font-family:'Source Sans 3'}}
.wrap{{padding:34px 34px 46px}}.card{{position:relative;width:400px;height:560px;border-radius:17px;overflow:hidden;box-shadow:0 1px 0 #fff5 inset,0 3px 5px #0007,0 22px 34px -8px #000b}}.wide{{width:560px;height:400px}}
.card>*,.card .a{{position:absolute}}.f{{font-family:Fraunces;font-weight:700}}.sig{{position:absolute;overflow:visible}}.ink{{filter:drop-shadow(0 .6px .3px #0003)}}.foil{{filter:drop-shadow(0 1px 0 #0009)}}
img{{position:absolute;max-width:none}}.gold{{background:{GOLD};-webkit-background-clip:text;color:transparent}}.gb{{background:{GOLD}}}
.gloss{{inset:0;border-radius:17px;background:linear-gradient(118deg,#fff3 0,#fff0 24%,#fff0 62%,#ffffff1c 78%,#fff0 90%);box-shadow:inset 0 0 0 1px #ffffff40,inset 0 0 0 2px #0002}}
</style>'''
R='<img src="kevin-rudd.png" style="{}">';G='<img src="julia-gillard.png" style="{}">'
INK='#1c3f9e'
frame=lambda i,r,w=1.5:f'<svg style="inset:0;width:100%;height:100%"><rect x="{i}" y="{i}" width="calc(100% - {2*i}px)" height="calc(100% - {2*i}px)" rx="{r}" fill="none" stroke="url(#gold)" stroke-width="{w}"/></svg>'
gem='<svg viewBox="0 0 20 20" width="{0}" height="{0}"><path d="M10 1 19 10 10 19 1 10Z" fill="{1}"/><path d="M10 5 15 10 10 15 5 10Z" fill="{2}"/></svg>'
A=f'''<div class="card" style="background:#f4ecdb">
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#f5eedf" filter="url(#mi)"/>
<path d="M0 0H400V78C330 82 270 90 215 140S110 214 0 216Z" fill="#9c1220" filter="url(#mr)"/><path d="M400 560H0V484Q150 476 250 410 330 355 400 346Z" fill="#9c1220" filter="url(#mr)"/>
<path d="M0 216C110 214 160 190 215 140S330 82 400 78" fill="none" stroke="url(#gold)" stroke-width="3"/><path d="M400 346Q330 355 250 410 150 476 0 484" fill="none" stroke="url(#gold)" stroke-width="3"/>
<path d="M0 227C114 225 167 199 223 148S334 93 400 89M400 334Q324 344 242 400 144 466 0 473" fill="none" stroke="#b98d3c" stroke-width=".8"/></svg>
<div style="left:0;top:0;width:260px;height:243px;clip-path:path('M0 0H260V104C246 113 230 126 215 140C160 190 110 214 0 216Z')">{R.format('width:268px;left:-42px;top:0;filter:drop-shadow(3px 2px 5px #0006)')}</div>
<div style="right:0;bottom:0;width:260px;height:245px;overflow:hidden">{G.format('width:330px;left:-24px;top:4px;filter:drop-shadow(-2px 2px 5px #0006)')}</div>
<div style="right:20px;top:16px;text-align:right;color:#fff"><div class="f" style="font-size:25px;line-height:1.05">Kevin Rudd</div><div style="font-size:12.5px;font-weight:600;color:#f6dfa4;margin-top:3px">26th Prime Minister</div></div>
<div style="left:20px;bottom:17px;color:#fff"><div class="f" style="font-size:25px;line-height:1.05">Julia Gillard</div><div style="font-size:12.5px;font-weight:600;color:#f6dfa4;margin-top:3px">27th Prime Minister</div></div>
{sig('r',204,INK,'right:20px;top:158px',-5,1.6,'ink')}{sig('g',186,INK,'left:26px;top:322px',-3,1.6,'ink')}
<svg viewBox="0 0 400 60" style="left:0;top:246px;width:400px;height:60px"><path d="M0 30H92M308 30H400" stroke="url(#gold)" stroke-width="1.4"/><path d="M92 30 108 8H292L308 30 292 52H108Z" fill="#191512" stroke="url(#gold)" stroke-width="2.4"/><path d="M99 30 112 13H288L301 30 288 47H112Z" fill="none" stroke="#b98d3c" stroke-width=".7"/></svg>
<div class="f gold" style="left:0;width:400px;top:258px;text-align:center;font-size:19px;line-height:20px">Dual Signature</div><div style="left:0;width:400px;top:278px;text-align:center;font-size:11.5px;color:#e9d9b2;line-height:14px">Facsimile</div>
{frame(5,13)}<div class="gloss"></div></div>'''
def half(img,k,num,yrs,name,w,rot,sx,sy):return f'''<div class="a" style="left:14px;right:14px;top:14px;height:266px;overflow:hidden;border-radius:9px 9px 0 0">{img}</div>
<div class="a" style="left:24px;top:22px;text-align:center;color:#9c1220;width:44px"><div class="f" style="font-size:33px;line-height:32px">{num}</div><div style="margin-top:3px;line-height:0">{gem.format(17,'#9c1220','#f5eedf')}</div></div>'''
def lab(k,name,yrs,w,x,y,rot):return f'''{sig(k,w,INK,f'left:{x}px;top:{y}px',rot,.5 if k=='r' else .1,'ink')}'''
guil=''.join(f'<ellipse cx="186" cy="126" rx="{40+i*9}" ry="{170-i*3}" transform="rotate({i*7.5} 186 126)" fill="none" stroke="#9c1220" stroke-opacity=".13" stroke-width=".7"/>' for i in range(24))
bg=f'<svg viewBox="0 0 372 266" style="position:absolute;inset:0;width:372px;height:266px"><rect width="372" height="266" fill="#efe4cd"/>{guil}</svg>'
def king(k):
 im=bg+(R.format('width:290px;left:-1px;top:0;filter:drop-shadow(0 2px 5px #0005)') if k=='r' else G.format('width:330px;left:14px;top:-4px;filter:drop-shadow(0 2px 5px #0005)'))
 return half(im,k,'26' if k=='r' else '27','','',0,0,0,0)
strip=lambda k,n,y:f'<div class="a" style="left:26px;top:212px;color:#231c14"><div class="f" style="font-size:20px;line-height:21px">{n}</div><div style="font-size:12.5px;font-weight:600;color:#6d5a3c;line-height:15px">{y}</div></div>'+(sig('r',176,INK,'right:26px;top:211px',-3,1.6,'ink') if k=='r' else sig('g',132,INK,'right:46px;top:207px',-2,1.8,'ink'))
def side(k):
 n,y=('Kevin Rudd','PM 2007–10 and 2013') if k=='r' else ('Julia Gillard','PM 2010–13')
 return king(k)+f'<div class="a" style="left:14px;right:14px;top:200px;height:80px;background:#fbf6ea;border-top:2px solid #b98d3c"></div>'+strip(k,n,y)
B=f'''<div class="card" style="background:#fbf6ea"><div style="left:0;top:0;width:400px;height:280px;overflow:hidden">{side('r')}</div><div style="left:0;top:280px;width:400px;height:280px;overflow:hidden;transform:rotate(180deg)">{side('g')}</div>
<div class="gb" style="left:14px;right:14px;top:278.5px;height:3px"></div><svg viewBox="0 0 26 26" style="left:187px;top:267px;width:26px;height:26px"><path d="M13 0 26 13 13 26 0 13Z" fill="url(#gold)"/><path d="M13 4 22 13 13 22 4 13Z" fill="#9c1220"/></svg>{frame(13,10,2)}<div class="gloss"></div></div>'''
row=lambda n,v,y:f'''<div class="a" style="left:0;top:{y}px;width:212px;height:100px;border-top:1px solid #a7967666"><div class="a f" style="left:12px;top:18px;width:42px;height:42px;border:2px solid #2b241b;font-size:24px;line-height:37px;text-align:center;color:{INK}">{v}</div><div class="a" style="left:12px;width:42px;top:62px;text-align:center;font-size:12px;color:#5d4d36">votes</div></div>'''
win=lambda x,im:f'''<div style="left:{x}px;top:92px;width:176px;height:237px;border-radius:7px;overflow:hidden;background:linear-gradient(#2c2420,#54443a)">{im}</div><svg viewBox="0 0 176 237" style="left:{x}px;top:92px;width:176px;height:237px"><rect x="1" y="1" width="174" height="235" rx="6.5" fill="none" stroke="url(#gold)" stroke-width="2"/></svg>'''
nm=lambda side,n,y:f'''<div style="{side}:20px;top:30px;text-align:{side};color:#fff"><div class="f" style="font-size:22px;line-height:24px">{n}</div><div style="font-size:12.5px;font-weight:600;color:#f6dfa4;margin-top:1px">{y}</div></div>'''
C=f'''<div class="card wide" style="background:#8f101d"><svg viewBox="0 0 560 400" style="inset:0;width:560px;height:400px"><rect width="560" height="400" fill="#8f101d" filter="url(#mr)"/></svg>
{nm('left','Kevin Rudd','PM 2007–10, 2013')}{nm('right','Julia Gillard','PM 2010–13')}{win(18,R.format('width:290px;left:-72px;top:0'))}{win(366,G.format('width:318px;left:-70px;top:-4px'))}
<div style="left:174px;top:58px;width:212px;height:280px;background:linear-gradient(90deg,#fffaf0,#f6eedc 49.6%,#e6dbc3 50%,#faf4e6 51%,#f7f0e0);box-shadow:0 2px 3px #0006,0 12px 20px -4px #0009;transform:rotate(-1.5deg)"><div class="a f" style="left:0;width:212px;top:14px;text-align:center;font-size:20px;color:#2b241b;line-height:22px">Leadership Ballot</div><div class="a" style="left:0;width:212px;top:38px;text-align:center;font-size:12.5px;color:#5d4d36">26 June 2013</div>{row(0,57,68)}{row(0,45,174)}{sig('r',140,INK,'left:63px;top:98px',-3,1.8,'ink')}{sig('g',122,INK,'left:70px;top:194px',-2,1.8,'ink')}</div>
<div class="f gold" style="left:0;width:560px;bottom:19px;text-align:center;font-size:18px;line-height:22px">Dual Signature</div><div class="PLACE" style="right:22px;bottom:22px;font-size:12px;color:#f3dfb0;line-height:14px">Facsimile</div>{frame(5,13)}<div class="gloss"></div></div>'''
D=f'''<div class="card wide" style="background:#14110f"><svg viewBox="0 0 560 400" style="inset:0;width:560px;height:400px"><rect width="560" height="400" fill="#171310" filter="url(#mk)"/><radialGradient id="rg"><stop offset="0" stop-color="#7d1420" stop-opacity=".85"/><stop offset="1" stop-color="#7d1420" stop-opacity="0"/></radialGradient><ellipse cx="280" cy="150" rx="330" ry="210" fill="url(#rg)"/></svg>
<div style="left:12px;top:12px;width:536px;height:300px;overflow:hidden;-webkit-mask:linear-gradient(#000 58%,#0000 90%)"><div class="a" style="right:-10px;top:0;width:330px;height:300px">{G.format('width:425px;left:-50px;top:4px')}</div><div class="a" style="left:0;top:0;width:360px;height:300px">{R.format('width:400px;left:-22px;top:0;filter:drop-shadow(6px 0 10px #0009)')}</div></div>
<svg viewBox="0 0 560 400" style="inset:0;width:560px;height:400px"><path d="M12 350H200M360 350H548" stroke="url(#gold)" stroke-width="1"/></svg>
{sig('r',228,'url(#gold)','left:34px;top:278px',-4,2.4,'foil')}{sig('g',186,'url(#gold)','right:26px;top:250px',-4,2,'foil')}
<div class="f gold" style="left:0;width:560px;top:335px;text-align:center;font-size:17px;line-height:22px">Dual Signature</div>
<div class="f" style="left:26px;bottom:20px;color:#f4e9cf;font-size:16px">Kevin Rudd</div><div class="f" style="right:26px;bottom:20px;color:#f4e9cf;font-size:16px">Julia Gillard</div><div style="left:0;width:560px;bottom:23px;text-align:center;font-size:11.5px;color:#d9c79c">Facsimile</div>{frame(11,9,1.6)}<div class="gloss"></div></div>'''
E_=f'''<div class="card" style="background:#a3121f"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#efe4cd"/><path d="M0 0H400V262L0 322Z" fill="#a3121f"/><path d="M0 322 400 262V560H0Z" fill="#211b17"/></svg>
<div style="left:0;top:0;width:400px;height:560px;clip-path:polygon(0 0,100% 0,100% 262px,0 322px)">{R.format('width:404px;left:-2px;top:0')}</div>
<div style="left:0;top:0;width:400px;height:560px;clip-path:polygon(0 322px,100% 262px,100% 100%,0 100%)"><div class="a" style="inset:0;background:linear-gradient(200deg,#5b4a3d,#2a221d)"></div>{G.format('width:440px;left:-6px;top:276px')}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="M-5 322.7 405 261.3" stroke="#1b1411" stroke-width="9"/><path d="M-5 322.7 405 261.3" stroke="url(#gold)" stroke-width="5"/><linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-opacity="0"/><stop offset="1" stop-opacity=".82"/></linearGradient><rect y="425" width="400" height="135" fill="url(#sh)"/></svg>
{sig('r',196,'url(#silver)','left:112px;top:240px',-9,2.6,'foil')}{sig('g',164,'url(#silver)','left:26px;top:466px',-4,2.2,'foil')}
<div class="f" style="right:22px;top:20px;color:#fff;font-size:20px;text-align:right;line-height:21px">Kevin<br>Rudd</div><div class="f" style="right:22px;bottom:20px;color:#fff;font-size:20px;text-align:right;line-height:21px">Julia<br>Gillard</div>
{frame(5,13,2)}<div class="gloss"></div></div>'''
cards={'A':A,'B':B,'E':E_,'C':C,'D':D}
open('cards.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+''.join(f'<div class="wrap" id="{k}">{v}</div>' for k,v in cards.items()))
