exec(open("holt.py").read().split("\nif __name__")[0])
CSS+=''.join(f'<link rel=stylesheet href="node_modules/{x}">' for x in('@fontsource/shrikhand/index.css','@fontsource/anton/index.css','@fontsource-variable/archivo/wdth.css'))
SH="'Shrikhand'";AN="'Anton'";AR="'Archivo Variable'";G,Y,I,C='#0c4a31','#f4c21f','#10150f','#fbf3de'
D=dict(dc=dict(n=('Don','Chipp'),r='Founder',y='1977 to 1986',yr='1977'),ns=dict(n=('Natasha','Stott Despoja'),r='Leader',y='2001 to 2002',yr='2001'))
im=lambda k,q,x,y,w,ex='':f'<img src="{k}-{q}.png" style="left:{x}px;top:{y}px;width:{w}px;{ex}">'
def A(k):  # late 70s rings: half on each card, whole when they sit together
 d=D[k];cx=400 if k=='dc' else 0;ring=''.join(f'<circle cx="{cx}" cy="236" r="{r}" fill="{c}"/>' for r,c in((362,'#0c4a31'),(318,'#2f8a4b'),(274,'#a9bf3a'),(230,'#f4c21f'),(186,'#ef8f1f'),(142,'#d9541e'),(98,C)))
 fig=im(k,'warm',-14,-46,412,'filter:drop-shadow(2px 2px 0 #10150f40)') if k=='dc' else im(k,'warm',-58,0,514,'filter:drop-shadow(-2px 2px 0 #10150f40)')
 name=T(26,434,348,'Don Chipp',50,SH,G,'left','line-height:56px') if k=='dc' else T(26,434,348,'Natasha Stott Despoja',28.5,SH,G,'left','line-height:56px')
 return f'''<div class="c r" style="background:#fffdf6">{box(14,14,372,532,'overflow:hidden;border-radius:10px;background:'+C,S(ring,'left:-14px;top:-14px')+fig+f'<div class="a" style="left:0;right:0;top:410px;bottom:0;background:{C};border-top:5px solid {Y};box-shadow:0 -5px 0 {G}"></div>')}{name}
 {T(28,492,200,'Democrats '+d['r'],22,BC,I,'left','font-weight:700;line-height:28px')}{T(200,492,172,d['y'],22,BC,'#d9541e','right','font-weight:700;line-height:28px')}{paper(.3,.06)}</div>'''
def B(k):  # 1971: black card, bright lettering on top
 d=D[k];pic=im(k,'mix',0,0,364) if k=='dc' else im(k,'mix',-50,0,516)
 nm='Don Chipp' if k=='dc' else 'Natasha Stott Despoja'
 return f'''<div class="c r" style="background:#0e100e">{T(24,20,352,'Democrats',45,AR,Y,'left','font-weight:800;font-stretch:104%;line-height:48px;letter-spacing:-1.4px')}{T(25,69,352,nm+f' <span style="color:#fff">{d["r"]}</span>',21,AR,'#6fc05a','left','font-weight:700;font-stretch:96%;line-height:26px;letter-spacing:-.3px')}
 {box(18,106,364,412,'overflow:hidden;border-radius:3px;box-shadow:0 0 0 2px #fbf3de',pic)}{T(24,522,200,'Vault Legends',15,AR,'#8d958b','left','font-weight:600;line-height:22px')}{T(176,522,200,d['y'],15,AR,'#8d958b','right','font-weight:600;line-height:22px')}{paper(.18,.03)}</div>'''
def Cc(k):  # screen print poster: the slogan runs across the pair
 d=D[k];cx=400 if k=='dc' else 0
 ray=''.join(f'<path d="M{cx} 250L{cx+900*__import__("math").cos(t-.065):.0f} {250+900*__import__("math").sin(t-.065):.0f}L{cx+900*__import__("math").cos(t+.065):.0f} {250+900*__import__("math").sin(t+.065):.0f}Z" fill="#ffd95a"/>' for t in [i*6.28318/24+.13 for i in range(24)])
 p=(-22,-52,430) if k=='dc' else (-44,0,482);mo='-webkit-mask:linear-gradient(#000 86%,#0000 99%)'
 fig=im(k,'base',p[0]+3,p[1]+2,p[2])+im(k,'ink',*p)
 t=T(0,383,372,'Keep the',42,AN,G,'center','line-height:46px;letter-spacing:.5px')+T(0,419,372,'Bastards',79,AN,G,'center','line-height:88px;letter-spacing:.5px') if k=='dc' else T(0,377,372,'Honest',121,AN,G,'center','line-height:134px;letter-spacing:.5px')
 nm='Don Chipp' if k=='dc' else 'Natasha Stott Despoja'
 return f'''<div class="c r" style="background:{C}">{box(14,14,372,532,f'overflow:hidden;border-radius:3px;background:{Y}',S(ray,'left:-14px;top:-14px')+fig+f'<div class="a" style="left:0;right:0;top:384px;bottom:0;background:{Y}"></div>'+t+f'<div class="a" style="left:0;right:0;bottom:0;height:28px;background:{G}"></div>'+T(12,505,240,nm,18.5,BC,C,'left','font-weight:700;line-height:26px')+T(160,505,200,'Democrats '+d['y'],18.5,BC,Y,'right','font-weight:700;line-height:26px'))}{paper(.4,.1)}</div>'''
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 rows=''.join(f'<div class="q"><b>{i}</b>{f("dc")}{f("ns")}</div>' for i,f in enumerate((A,B,Cc),1))
 open('dem.html','w').write(h+'<style>.q{display:grid;grid-template-columns:400px 400px;gap:14px;position:relative;margin-left:74px}.q b{position:absolute;left:-74px;top:240px;width:60px;font:700 60px "Barlow Condensed";color:#f4c21f;text-align:center}</style><div class="sheet" id="a" style="grid-template-columns:900px;width:950px;gap:44px;padding:36px 30px">'+rows+'</div>')
