exec(open("holt.py").read().split("\nif __name__")[0])
import numpy as np
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in('bowlby-one/index.css','racing-sans-one/index.css','barlow-condensed/800.css','barlow-condensed/800-italic.css'))
BW="'Racing Sans One'";HOL='linear-gradient(118deg,#7fe3ff,#b9a4ff 14%,#ff9fd6 27%,#ffe28a 40%,#9dffb8 52%,#7fd8ff 65%,#c6a2ff 78%,#ffb0c8 90%,#fff0a8)'
def stripes(v):
 if v=='foil':return f'<div class="a" style="inset:0;background:{HOL}"></div><div class="a" style="inset:0;background:repeating-linear-gradient(180deg,#0b1d4a 0 3.1px,#0b1d4a00 3.1px 5px)"></div>'
 return '<div class="a" style="inset:0;background:repeating-linear-gradient(180deg,#12336f 0 3.1px,#5fa9dc 3.1px 5px)"></div>'
sk='transform:skewY(-4.6deg);transform-origin:0 0;'
BADGE=list(json.load(open("ink.json"))["Landslide"].values())
def hfront(v='foil',mask=False):
 # one 20-unit margin all round; everything slanted shares the same angle
 M=20;W_=400-2*M;dy=W_*.0805;B=560-M;bar=42;gap=4.4;y1=B-bar-gap;y0=M+30+gap+dy*0;P=lambda a,b:f'{M},{a:.1f} {400-M},{a-dy:.1f} {400-M},{b-dy:.1f} {M},{b:.1f}'
 tw=170;th=30;ty=M+tw*.0805-1.5;y0=ty+th+gap
 poly='polygon('+','.join(f'{x}px {y:.1f}px' for x,y in ((M,y0),(400-M,y0-dy),(400-M,y1-dy),(M,y1)))+')';w=404;cx,cy=186,212
 rays=''.join(f'<path d="M{cx} {cy}L{cx+800*np.cos(t-.05):.0f} {cy+800*np.sin(t-.05):.0f}L{cx+800*np.cos(t+.05):.0f} {cy+800*np.sin(t+.05):.0f}Z" fill="{c}" opacity=".5"/>' for t,c in zip(np.arange(24)*2*np.pi/24+.13,['#19c4d8','#d62c8c','#2f6bff']*8))
 pic=f'<div class="a" style="inset:0;clip-path:{poly}"><div class="a" style="inset:0;background:radial-gradient(90% 70% at 46% 38%,#2b54c9,#0c1a52 62%,#070d2c)"></div>{S(rays)}<div class="a" style="inset:0;background:radial-gradient(70% 55% at 46% 38%,#0c1a5200,#0c1a52b0)"></div><img src="howard-cut.png" style="left:0;top:37px;width:{w}px"><div class="a" style="left:0;right:0;top:335px;height:165px;background:radial-gradient(48% 46% at 70% 60%,#060b22b0,#060b2200),linear-gradient(#0000,#060b22d9)"></div></div>'
 ln=f'<polygon points="{P(y0,y1)}" fill="none" stroke="#0a0f1e" stroke-width="7" stroke-linejoin="round"/><polygon points="{P(y0,y1)}" fill="none" stroke="#19c4d8" stroke-width="2.6"/>'
 barp=f'<polygon points="{P(y1+gap,y1+gap+bar)}" fill="#d3202c" stroke="#0a0f1e" stroke-width="3" stroke-linejoin="round"/>'
 TG=f'<polygon points="{M},{ty:.1f} {M+tw},{ty-tw*.0805:.1f} {M+tw},{ty+th-tw*.0805:.1f} {M},{ty+th:.1f}"';tag=TG+f' fill="#d3202c" stroke="#0a0f1e" stroke-width="3" stroke-linejoin="round"/>'
 bd=f'<g transform="translate(31 392) rotate(-4.6)"><path d="M12 0H124L138 13V61L124 74H31L23 85 14 74 0 62V12Z" fill="#0a0f1e" stroke="#19c4d8" stroke-width="3.6" stroke-linejoin="round"/><path d="M14.5 6.5H121.5L131.500 16V58.500L121.500 67.500H16.500L6.500 59V14.5Z" fill="none" stroke="#ff4fa8" stroke-width="1.600" stroke-linejoin="round"/><text x="BX1" y="BY1" font-family="Racing Sans One" font-size="24.500" fill="#fff" stroke="#19c4d8" stroke-width="3.600" paint-order="stroke" stroke-linejoin="round">Landslide</text><text x="BX2" y="BY2" font-family="Racing Sans One" font-size="28.500" fill="#ffe14a" stroke="#d3202c" stroke-width="3.600" paint-order="stroke" stroke-linejoin="round">Winner</text></g>'.replace('.500','.5').replace('.600','.6')
 for q_,v_ in zip(('BX1','BY1','BX2','BY2'),BADGE):bd=bd.replace(q_,str(v_))
 sg=lambda bg,f='':f'<div class="a" style="left:177px;top:391px;width:194px;height:{194*690/1960:.1f}px;transform:rotate(-4.6deg);{f}"><div class="a" style="inset:0;background:{bg};-webkit-mask:url(howard-sig.png) center/100% 100% no-repeat"></div></div>'
 if mask:
  cover=S(f'<polygon points="{P(y0,y1)}" fill="#000" stroke="#000" stroke-width="7"/><polygon points="{P(y1+gap,y1+gap+bar)}" fill="#000" stroke="#000" stroke-width="3"/>')+S(TG+f' fill="#000" stroke="#000" stroke-width="3"/>')
  return f'<div class="c r" style="background:#000"><div class="a" style="inset:0;background:repeating-linear-gradient(180deg,#000 0 3.1px,#fff 3.1px 5px)"></div>{cover}{sg("#fff")}</div>'
 return f'''<div class="c r" style="background:#12336f">{stripes('foil')}{pic}{S(ln+barp+tag+bd,'filter:drop-shadow(0 2px 2px #0006)')}{sg('linear-gradient(118deg,#c9f3ff,#e6dcff 18%,#ffd3ee 34%,#fff3c4 50%,#d2ffdf 66%,#cdeeff 82%,#ecd9ff)','filter:drop-shadow(0 0 .8px #060b22) drop-shadow(0 0 1px #060b22) drop-shadow(0 1.5px 1.5px #000) drop-shadow(0 0 5px #000c)')}
 <div class="a" style="left:{M}px;top:{y1+gap:.1f}px;width:{W_}px;height:{bar}px;{sk}">{T(13.4,-.85,250,'John Howard',35,BC,'#fff','left','font-weight:800;line-height:40px;letter-spacing:.4px')}{T(W_-92.4,-.85,80,'PM',35,BC,'#ffe14a','right','font-weight:800;line-height:40px;letter-spacing:.4px')}</div>
 <div class="a" style="left:{M}px;top:{ty:.1f}px;width:{tw}px;height:{th}px;{sk}">{T(0,0,tw,'Vault Legends <i>’96</i>',21.5,BC,'#fff','center',f'font-weight:800;line-height:{th-1}px;letter-spacing:.3px')}</div></div>'''
def lib2(x,y):return f'<g transform="translate({x-16} {y+3}) scale(.0)"/>'
def hback(mask=False):
 N='#12336f';RD='#d3202c';M=20;X0=M+15;W0=400-2*X0;K='#16181d'
 if mask:return f'<div class="c r" style="background:#000"><div class="a" style="inset:0;background:repeating-linear-gradient(180deg,#000 0 3.1px,#fff 3.1px 5px)"></div>{box(M-5,M-5,410-2*M,570-2*M,"background:#000")}</div>'
 rows=(('Born','26 July 1939'),('Birthplace','Sydney, New South Wales'),('Trade','Solicitor'),('Seat','Bennelong, New South Wales'),('As PM','March 1996 to December 2007'))
 y=114;r=''.join(T(X0,y+i*22,86,a,17.5,BC,RD,'left','font-weight:700;line-height:22px')+T(X0+86,y+i*22,250,b,17.5,BC,K,'left','font-weight:600;line-height:22px') for i,(a,b) in enumerate(rows))
 el=(('1996','94 of 148','Won'),('1998','80 of 148','Won'),('2001','82 of 150','Won'),('2004','87 of 150','Won'),('2007','65 of 150','Lost'));y=313;rh=21
 cols=((10,90,'left'),(100,W0-200,'center'),(W0-100,90,'right'))
 tb=box(X0,y,W0,rh+2,f'background:{N}')+''.join(T(X0+c[0],y,c[1],h,16.5,BC,'#fff',c[2],f'font-weight:700;line-height:{rh+2}px') for c,h in zip(cols,('Election','Coalition Seats','Result')))
 for j,e in enumerate(el):
  yy=y+rh+2+j*rh;tb+=box(X0,yy,W0,rh,f'background:{"#dfeaf5" if j%2==0 else "#fff"}')+''.join(T(X0+c[0],yy-.5,c[1],t,17,BC,'#c4202c' if t=='Lost' else K,c[2],f'font-weight:{600 if i==1 else 700};line-height:{rh}px') for i,(c,t) in enumerate(zip(cols,e)))
 tb+=S(f'<rect x="{X0}" y="{y}" width="{W0}" height="{rh*6+2}" fill="none" stroke="{N}" stroke-width="1.6"/>')
 return f'''<div class="c r" style="background:{N}">{stripes('foil')}{box(M,M,400-2*M,560-2*M,'background:#f6f8fb;box-shadow:0 0 0 2.5px #0a0f1e,0 0 0 5px #19c4d8')}
 {S(f'<path d="M{M} {M}H{400-M}V78L{M} 107Z" fill="{RD}"/><path d="M{M} 108.5L{400-M} 79.5" stroke="#0a0f1e" stroke-width="3"/><path d="M{M} 111.4L{400-M} 82.4" stroke="#19c4d8" stroke-width="2.4"/>')}
 {T(X0,24,250,'John Howard',40,BC,'#fff','left','font-weight:800;line-height:42px;letter-spacing:.4px')}{T(X0+1,64,260,'25th Prime Minister, Liberal',19,BC,'#ffe14a','left','font-weight:700;line-height:22px')}{T(400-X0-70,24,70,'<i>’96</i>',40,BC,'#fff','right','font-weight:800;line-height:42px')}
 {r}{box(X0,231,W0,1.6,f'background:{N}')}{T(X0,239,W0,'Lost the leadership in 1989, then came back to win four elections. Only Menzies has led the country for longer. Lost his own seat in 2007.',17.5,BC,K,'left','white-space:normal;font-weight:500;line-height:21.5px;text-wrap:pretty')}{tb}
 {box(X0,451,W0,52,'background:#0a0f1e;border-radius:3px')}{box(X0+6,457,40,40,'overflow:hidden;border-radius:2px;background:#2b54c9','<img src="howard-cut.png" style="width:70px;left:-16px;top:-9px">')}{T(X0+57,455,200,'Leader Unlocked',17,BC,'#ffe14a','left','font-weight:700;line-height:20px')}{T(X0+57,474,220,'John Howard',22,BC,'#fff','left','font-weight:700;line-height:25px')}{lock(X0+W0-25,477,'#ffe14a','#0a0f1e',13.5)}
 {T(X0,510,190,'Vault Legends, No. 1 of 3',16,BC,K,'left','font-weight:600;line-height:22px')}{T(X0+W0-180,510,180,'Facsimile signature',16,BC,K,'right','font-weight:600;line-height:22px')}</div>'''
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 open('howard.html','w').write(h+'<div class="sheet" id="a" style="grid-template-columns:repeat(2,400px);width:900px">'+hfront()+hback()+'</div>')
 open('phoward.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}body{background:#000}</style>'+''.join(f'<div class="w" id="{i}" style="width:400px;height:560px">{x}</div>' for i,x in (('front',hfront()),('back',hback()),('mfront',hfront(mask=True)),('mback',hback(True)))))
