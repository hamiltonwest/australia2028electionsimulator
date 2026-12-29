import json
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('sorts-mill-goudy/index.css','sorts-mill-goudy/400-italic.css','league-gothic/index.css','barlow-condensed/500.css','barlow-condensed/600.css','barlow-condensed/700.css','lobster/index.css','rozha-one/index.css','yeseva-one/index.css','alfa-slab-one/index.css','bebas-neue/index.css','limelight/index.css','playfair-display-sc/index.css','playfair-display-sc/700.css'))
CSS=F+'''<style>*{box-sizing:border-box;margin:0}body{background:#2b2721;width:1340px}
.c{position:relative;width:400px;height:560px;border-radius:9px;overflow:hidden;box-shadow:0 14px 26px #0009,0 2px 0 #cbbf9f}
.c.r{border-radius:14px}.c>*,.a{position:absolute}.a>img,.c img{position:absolute;display:block}
.sheet{padding:34px 30px 40px;display:grid;grid-template-columns:repeat(3,400px);gap:34px 40px;background:#2b2721}</style>'''
SVG='''<svg width="0" height="0" style="position:absolute"><defs>
<filter id="pap" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" result="f"/><feColorMatrix in="f" values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .12 .5 .4 0 0 -.33"/></filter>
<filter id="age" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".012 .016" numOctaves="4" seed="11"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .3 0 0 0 0 .1 1.6 0 0 0 -.72"/></filter>
</defs></svg>'''
def box(x,y,w,h,ex='',inner=''):return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;height:{h}px;{ex}">{inner}</div>'
def T(x,y,w,s,z,f,c,al='left',ex=''):return f'<div class="a" style="left:{x}px;top:{y}px;width:{w}px;font:{z}px/1.16 {f};color:{c};text-align:{al};white-space:nowrap;{ex}">{s}</div>'
def S(b,ex=''):return f'<svg class="a" viewBox="0 0 400 560" style="left:0;top:0;width:400px;height:560px;{ex}">{b}</svg>'
paper=lambda o=.5,a=.35:S(f'<rect width="400" height="560" filter="url(#pap)" opacity="{o}"/><rect width="400" height="560" filter="url(#age)" opacity="{a}"/>','mix-blend-mode:multiply')
SM,LG,BC,LO,RO,YE,AS,BB="'Sorts Mill Goudy'","'League Gothic'","'Barlow Condensed'","Lobster","'Rozha One'","'Yeseva One'","'Alfa Slab One'","'Bebas Neue'"
L='/home/claude/legends/'
P=dict(
 cu=dict(n='John Curtin',s='Curtin',f='John',no=1,nth='14th',yrs='1941 to 1945',seat='Fremantle',st='Western Australia',party='Labor',born='8 January 1885',at='Creswick, Victoria',days='1,367',fo=3,wo=1,sig='john-curtin',sr=960/252,job='Journalist',
  bio='Took office eight weeks before Pearl Harbor and led Australia through the darkest years of the war. Won 49 of 74 seats in 1943, and died in office weeks before peace in the Pacific.',tag='Wartime<br>Leader',big='1943: 49 of 74 seats',A=('#d9a033','#b3541e','#7a3a16'),B=('#1f8aa0','#0f5d74'),C=('#2c5f8a','#132c47'),ph='john-curtin',pp=(420,-14,-10)),
 ch=dict(n='Ben Chifley',s='Chifley',f='Ben',no=2,nth='16th',yrs='1945 to 1949',seat='Macquarie',st='New South Wales',party='Labor',born='22 September 1885',at='Bathurst, New South Wales',days='1,620',fo=3,wo=1,sig='ben-chifley',sr=960/801,job='Engine driver',
  bio='A Bathurst engine driver who rose to run the nation. Began the Snowy Mountains Scheme, launched the first Holden and opened the door to postwar migration.',tag='Snowy<br>Scheme',big='Began the Snowy Scheme',A=('#5f9a7c','#2f6a50','#1d4a38'),B=('#d8573a','#9c2f1f'),C=('#a3452f','#4a1c14'),ph='ben-chifley',pp=(600,-108,-16)),
 me=dict(n='Robert Menzies',s='Menzies',f='Robert',no=3,nth='12th',yrs='1939 to 1941, 1949 to 1966',seat='Kooyong',st='Victoria',party='Liberal',born='20 December 1894',at='Jeparit, Victoria',days='6,738',fo=9,wo=8,sig='robert-menzies',sr=960/144,job='Barrister',
  bio='Lost office in 1941, founded the Liberal Party and came back to win seven elections in a row. No Prime Minister has served longer: 18 years over two terms.',tag='Longest<br>Serving',big='18 years in office',A=('#c4603f','#a3303a','#7a1f28'),B=('#e2a62b','#b9741a'),C=('#2d6b58','#12342b'),ph='robert-menzies',pp=(400,-26,-124)))
def por(k,x,y,w,pr=True,ex=''):return f'<img src="{"cp" if pr else "cl"}-{k}.png" style="left:{x}px;top:{y}px;width:{w}px;{ex}">'
def sig(p,x,y,w,c='black'):return f'<img src="{L}sig-{p["sig"]}_{c}.png" style="left:{x}px;top:{y}px;width:{w}px;height:{w/p["sr"]:.1f}px">'
def lock(x,y,bg,fg,r=11):return S(f'<g transform="translate({x} {y}) scale({r/11.5})"><circle r="11.5" fill="{bg}"/><rect x="-5" y="-1" width="10" height="7.5" rx="1.4" fill="{fg}"/><path d="M-3-1V-4a3 3 0 0 1 5.9-.8" fill="none" stroke="{fg}" stroke-width="1.8" stroke-linecap="round"/></g>')
OFF=dict(cu=(0,0),ch=(0,0),me=(0,0))
# ---- 1909: flat colour, white border, one line of type
def a1(k):
 p=P[k];c=p['A'];x,y,w,h=20,20,360,484
 pic=f'<div class="a" style="inset:0;background:linear-gradient({c[0]},{c[0]} 55%,{c[1]}55),{c[0]}"></div>'+por(k,-3,{'cu':14,'ch':10,'me':8}[k],366,ex='filter:drop-shadow(1.2px .6px 0 #2a1a1055)')
 return f'<div class="c" style="background:#f1e7cd">{box(x,y,w,h,"overflow:hidden;box-shadow:0 0 0 1.4px #3b2a1c",pic)}{T(0,514,400,p["s"]+", "+p["seat"],24,SM,"#4a2a18","center","letter-spacing:1.2px")}{paper(.4,.16)}{S("<path d=\'M0 0H400V560H0Z\' fill=\'none\' stroke=\'#7a5a30\' stroke-opacity=\'.35\' stroke-width=\'5\'/>","filter:blur(3px)")}</div>'
def a2(k):
 p=P[k];c=p['A'][2]
 orn=''.join(f'<g transform="translate({x} {y}) scale({sx} {sy})"><path d="M0 0H46A46 46 0 0 1 0 46Z" fill="{c}"/><path d="M0 0L43 9M0 0L36 25M0 0L25 36M0 0L9 43" stroke="#eee2c4" stroke-width="2"/><path d="M52 0A52 52 0 0 1 0 52" fill="none" stroke="{c}" stroke-width="1.4"/></g>'.replace('.500','.5') for x,y,sx,sy in ((22.5,22.5,1,1),(377.5,22.5,-1,1),(22.5,537.5,1,-1),(377.5,537.5,-1,-1)))
 fr=S(f'<rect x="16" y="16" width="368" height="528" fill="none" stroke="{c}" stroke-width="3.5"/><rect x="22.5" y="22.5" width="355" height="515" fill="none" stroke="{c}" stroke-width="1"/>{orn}<path id="arc{k}" d="M62 132Q200 52 338 132" fill="none"/><text font-family="Rozha One" font-size="37" fill="{c}" text-anchor="middle"><textPath href="#arc{k}" startOffset="50%">Prime Ministers</textPath></text><path d="M96 152H174M226 152H304" stroke="{c}" stroke-width="1.6"/><path d="M200 141l4 8 9 1-6.500 6 1.700 9-8.200-4.400-8.200 4.400 1.700-9-6.500-6 9-1Z" fill="{c}"/>'.replace('00 ',' ').replace('.500','.5').replace('.700','.7') if False else f'<rect x="16" y="16" width="368" height="528" fill="none" stroke="{c}" stroke-width="3.5"/><rect x="22.5" y="22.5" width="355" height="515" fill="none" stroke="{c}" stroke-width="1"/>{orn}<path id="arc{k}" d="M62 134Q200 54 338 134" fill="none"/><text font-family="Rozha One" font-size="37" fill="{c}" text-anchor="middle"><textPath href="#arc{k}" startOffset="50%">Prime Ministers</textPath></text><path d="M96 152H154M246 152H304" stroke="{c}" stroke-width="1.6"/>')
 yr=p['yrs'].replace(', ',' and ')
 return f'''<div class="c" style="background:#eee2c4">{fr}{T(0,172,400,p['n'],41,RO,c,'center')}{T(0,226,400,f"{p['nth']} Prime Minister of Australia",20,SM,c,'center')}{T(0,253,400,yr,20,SM,c,'center')}
 {box(52,288,296,1.6,f'background:{c}')}{T(0,300,400,f"{p['job']}, born at",19,SM,c,'center','font-style:italic')}{T(0,324,400,p['at'],22,SM,c,'center')}{T(0,353,400,f"Member for {p['seat']}",19,SM,c,'center','font-style:italic')}{box(52,386,296,1.6,f'background:{c}')}
 {T(0,398,400,'Leader Unlocked',23,RO,c,'center')}{box(86,430,228,66,f'border:2px solid {c};background:#f6ecd2')}{box(92,436,54,54,f'overflow:hidden;background:{c}',por(k,-1,-1,56,ex='filter:grayscale(1) contrast(1.1);mix-blend-mode:screen;opacity:.95'))}{T(156,440,154,p['n'],20,RO,c)}{T(156,466,154,f"{p['party']} Leader",17,SM,c)}{lock(312,432,c,'#f6ecd2')}
 {T(0,506,400,f"Vault Legends, No. {p['no']} of 5",16.5,SM,c,'center')}{paper(.45,.16)}</div>'''
# ---- 1952: painted colour, name box with signature, party badge
def rays(c):return ''
def b1(k):
 p=P[k];c=p['B'];red='#b3131f' if p['party']=='Labor' else '#1c4696'
 pic=f'<div class="a" style="inset:0;background:radial-gradient(120% 80% at 30% 20%,{c[0]},{c[1]})"></div>'+por(k,-3,{'cu':6,'ch':-14,'me':-6}[k],378,ex='filter:saturate(1.28) contrast(1.06) drop-shadow(2px 1px 0 #1a100a55)')
 sw=min(208,58*p['sr']) if k!='ch' else 84;sx=106+(258-sw)/2;sy=488-sw/p['sr']/2+(0 if k!='ch' else 0)
 dash=''.join(f'<rect x="{x}" y="{y}" width="8" height="5" fill="{red}"/>' for x in range(94,376,16) for y in (441,526))+''.join(f'<rect x="{x}" y="{y}" width="5" height="8" fill="{red}"/>' for y in range(450,524,16) for x in (90,371))
 return f'''<div class="c r" style="background:#f7f0dc">{box(14,14,372,532,'overflow:hidden;border-radius:3px',pic)}
 {box(84,436,298,100,'background:#fffaf0;box-shadow:0 0 0 2px #17120e,0 5px 9px #0007')}{S(dash)}{box(100,450,266,72,'background:#f6e7b4;box-shadow:inset 0 0 0 1.4px #17120e')}
 {T(122,451,160,p['n'],26,LG,'#17120e','left','letter-spacing:1.2px') if k=='ch' else T(108,451,250,p['n'],26,LG,'#17120e','center','letter-spacing:1.2px')}{T(122,484,150,'Prime Minister',19,LG,red,'left','letter-spacing:.8px') if k=='ch' else ''}{sig(p,258,446,94) if k=='ch' else sig(p,152,476,168) if k=='cu' else sig(p,130,486,214)}
 {S(f'<g transform="translate(66 478)"><circle r="45" fill="#17120e"/><circle r="42.5" fill="#fffaf0"/><circle r="38" fill="{red}"/><path id="bt{k}" d="M-27 6A27 27 0 0 1 27 6" fill="none"/><path d="M-38 -9H38V13H-38Z" fill="#f2c230" stroke="#17120e" stroke-width="2"/><text y="8.5" font-family="Lobster" font-size="23" text-anchor="middle" fill="#17120e">{p["party"]}</text><path d="M0-31l3 6.300 6.900.8-5.100 4.700 1.400 6.800L0-16.700" fill="none"/><text y="-17" font-family="League Gothic" font-size="17" text-anchor="middle" fill="#fffaf0" letter-spacing=".6">{p["nth"]}</text><text y="29" font-family="League Gothic" font-size="15" text-anchor="middle" fill="#fffaf0" letter-spacing=".6">PM</text></g>','filter:drop-shadow(0 3px 3px #0007)')}{paper(.3,.07)}</div>'''
def b2(k):
 p=P[k];red='#b3131f' if p['party']=='Labor' else '#1c4696';ink='#231a14'
 row=lambda y,a,b:T(28,y,120,a,18,BC,red,'left','font-weight:700')+T(112,y,262,b,18,BC,ink,'left','font-weight:600')
 tab=''.join(box(22+i*119,374,119,30,f'background:{red};border-right:1.4px solid #ece2c8')+T(22+i*119,379,119,h,17,BC,'#fffaf0','center','font-weight:700')+T(22+i*119,408,119,v,33,LG,ink,'center','letter-spacing:.8px') for i,(h,v) in enumerate((('Days as PM',p['days']),('Elections',p['fo']),('Won',p['wo']))))
 return f'''<div class="c r" style="background:#e9dec2">{S(f'<rect x="12" y="12" width="376" height="536" rx="4" fill="none" stroke="{ink}" stroke-width="2"/><path d="M22 24H82V66Q82 86 52 96 22 86 22 66Z" fill="{red}" stroke="{ink}" stroke-width="2"/>')}
 {T(22,24,60,p['no'],52,LG,'#fffaf0','center')}{T(96,20,284,p['n'],43,LG,ink,'left','letter-spacing:1px')}{T(96,68,284,f"{p['nth']} Prime Minister, {p['party']}",19.5,BC,red,'left','font-weight:700')}
 {box(22,108,356,2,f'background:{ink}')}{row(116,'Born',p['born'])}{row(139,'Birthplace',p['at'])}{row(162,'Trade',p['job'])}{row(185,'Seat',f"{p['seat']}, {p['st']}")}{row(208,'In Office',p['yrs'])}{box(22,236,356,2,f'background:{ink}')}
 {T(28,244,346,p['bio'],19,BC,ink,'left','white-space:normal;font-weight:500;line-height:1.2')}{tab}{S(f'<rect x="22" y="374" width="356" height="72" fill="none" stroke="{ink}" stroke-width="1.6"/>')}
 {box(22,456,356,64,f'background:{ink}')}{box(28,462,52,52,f'overflow:hidden;background:{p["B"][0]}',por(k,-2,-2,56))}{T(92,461,200,'Leader Unlocked',18,BC,'#f2c230','left','font-weight:700')}{T(92,481,240,p['n'],28,LG,'#fffaf0','left','letter-spacing:1px')}{lock(354,488,'#f2c230',ink,14)}
 {T(24,525,200,'Vault Legends',16,BC,ink,'left','font-weight:600')}{T(176,525,200,'Facsimile signature on front',16,BC,ink,'right','font-weight:500')}{paper(.5,.14)}</div>'''
# ---- 1989: glossy photo, clean white stock, side stripe, star
def c1(k):
 p=P[k];c=p['C'];gold='#caa24a'
 pic=f'<div class="a" style="inset:0;background:radial-gradient(90% 60% at 25% 18%,{c[0]},{c[1]} 85%)"></div><div class="a" style="inset:0;background:radial-gradient(50% 30% at 85% 45%,#ffffff22,#0000)"></div>'+por(k,-1,{'cu':22,'ch':14,'me':14}[k],338,False,'filter:drop-shadow(-6px 4px 14px #0008)')
 import random;r=random.Random(5);sp=''.join(f'<circle cx="{354+r.random()*28:.1f}" cy="{44+r.random()*428:.1f}" r="{.5+r.random()*1.1:.2f}" fill="{r.choice(["#fff3cb","#6d4f12","#8a6420"])}"/>' for _ in range(520))
 st='M0-50L11.8-16.2 47.6-15.500 19-6.200Z'
 import math;star='M'+'L'.join(f'{(46 if i%2==0 else 20)*math.sin(i*math.pi/5):.1f} {-(46 if i%2==0 else 20)*math.cos(i*math.pi/5):.1f}' for i in range(10))+'Z'
 return f'''<div class="c r" style="background:#fdfdfb">{box(18,18,336,456,'overflow:hidden',pic)}{S(f'<rect x="354" y="44" width="28" height="430" fill="{gold}"/><clipPath id="sc{k}"><rect x="354" y="44" width="28" height="430"/></clipPath><g clip-path="url(#sc{k})">{sp}</g><rect x="340" y="18" width="42" height="34" fill="#33383c"/><rect x="343" y="21" width="36" height="28" fill="none" stroke="#c9ced1" stroke-width="1.2"/>')}{T(340,22,42,'PM',24,BB,'#f3f5f6','center','letter-spacing:1px')}
 {S(f'<g transform="translate(330 446)"><circle r="47" fill="#fff"/><circle r="44" fill="{"#b3131f" if p["party"]=="Labor" else "#1c4696"}"/><path d="{star}" fill="#f2c230"/></g>','filter:drop-shadow(0 2px 3px #0006)')}{T(280,426,100,p['tag'],19,LO,'#1d1813','center','line-height:19px;transform:rotate(-10deg);text-shadow:0 0 3px #f2c230,0 0 3px #f2c230,0 0 5px #f2c230')}
 {S(f'<path d="M20 516l17-15 17 15-17 15Z" fill="{"#b3131f" if p["party"]=="Labor" else "#1c4696"}"/><path d="M29 516l6 6 11-12" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>')}{T(62,505,100,p['party'],21,BC,'#33383c','left','font-weight:600')}{T(130,494,250,p['n'],39,BC,'#22272a','right','font-weight:500')}</div>'''
def c2(k):
 p=P[k];w,x,y=p['pp'];red='#b3131f' if p['party']=='Labor' else '#1c4696';g='#22272a'
 row=lambda i,a,b:box(18,322+i*25,364,25,f'background:{"#f0f2f1" if i%2==0 else "#fff"}')+T(26,325+i*25,150,a,18,BC,red,'left','font-weight:700')+T(150,325+i*25,226,b,18,BC,g,'right','font-weight:600')
 return f'''<div class="c r" style="background:#fdfdfb">{box(18,18,364,226,'overflow:hidden;background:#222',f'<img src="{L}{p["ph"]}.webp" style="width:{w}px;left:{x}px;top:{y}px">')}{S(f'<rect x="18" y="244" width="364" height="6" fill="#caa24a"/>')}
 {T(18,256,260,p['n'],36,BC,g,'left','font-weight:600')}{T(18,295,300,f"{p['nth']} Prime Minister, {p['yrs']}",18.5,BC,red,'left','font-weight:600')}{T(300,256,82,f"No. {p['no']}",24,BC,red,'right','font-weight:700')}
 {row(0,'Born',p['born'])}{row(1,'Trade',p['job'])}{row(2,'Seat',p['seat'])}{row(3,'Days as Prime Minister',p['days'])}{row(4,'Elections Won',f"{p['wo']} of {p['fo']}")}
 {box(18,456,364,62,f'background:{red};border-radius:4px')}{box(24,462,50,50,'overflow:hidden;border-radius:3px;background:'+p['C'][0],por(k,-2,-1,54,False))}{T(86,460,220,'Leader Unlocked',18,BC,'#ffe39a','left','font-weight:700')}{T(86,480,240,p['n'],27,BC,'#fff','left','font-weight:600')}{lock(356,487,'#f2c230','#1d1813',14)}
 {T(18,525,200,'Vault Legends',17,BC,g,'left','font-weight:600')}{T(182,525,200,'Card '+str(p['no'])+' of 3',17,BC,g,'right','font-weight:600')}</div>'''
if __name__=='__main__':
 for n,f,b in (('1909',a1,a2),('1952',b1,b2),('1989',c1,c2)):
  open(f'cl{n}.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+SVG+f'<div class="sheet" id="s">'+''.join(f(k) for k in P)+''.join(b(k) for k in P)+'</div>')
