"""The view north from a ministerial office: Federation Mall, Old Parliament House, the lake, Anzac Parade, the War Memorial and Mount Ainslie.
The axis runs up the middle of the left panes. One drawing, four lights."""
import random,json,math
P={
'night':dict(sky=['#0a1220','#17263c','#33405a','#5d5358'],cloud='#5a5560',co=.42,far='#212c3b',hill=['#22302f','#141f20'],bush='#0f1919',hi='#33443f',tree='#0c1615',tree2='#1c2f29',lawn=['#1d3429','#0e1b16'],path='#6a6656',water=['#56606d','#1c2938'],stone=['#fff3d6','#cdb98f'],shadow='#7c7058',roof='#8b8778',win=['#ffd88a','#ffc46a','#4a4a42'],lit=.62,mem=['#ffe9bd','#c59f63'],dome='#7fa393',lamp=1,rain=1,moon=1,city='#1b2630',haze=('#caa27a',.20),red='#7a4b3a'),
'day':dict(sky=['#8295a1','#a3b1b8','#bfc8ca','#d2d7d5'],cloud='#e3e7e6',co=.55,far='#8d9ca5',hill=['#6d8174','#566b5b'],bush='#41574a',hi='#83968a',tree='#2f4738',tree2='#4b6650',lawn=['#6f8f58','#56774a'],path='#c5bda9',water=['#b4c1c6','#8598a1'],stone=['#f6f6f0','#d9dbd3'],shadow='#a9aea9',roof='#b9bcb5',win=['#ffe2a6','#6c7a80','#56646a'],lit=.18,mem=['#dccfae','#b5a681'],dome='#6f9585',lamp=0,rain=1,moon=0,city='#9ba8ad',haze=('#dfe5e5',.42),red='#b0705a'),
'late':dict(sky=['#4d5c8b','#8a6f97','#d98a74','#f6c085'],cloud='#f3a07c',co=.5,far='#80688a',hill=['#7d6260','#4c4548'],bush='#3a383b',hi='#c08a6c',tree='#252c2b',tree2='#5a5140',lawn=['#5d6a45','#343f33'],path='#c79c7c',water=['#e3a183','#6b6486'],stone=['#ffe6c4','#d3a48c'],shadow='#8f7278',roof='#a5858a',win=['#ffe0a0','#ffcf80','#5a5058'],lit=.5,mem=['#ffd49c','#b98a68'],dome='#7c8f85',lamp=.75,rain=0,moon=0,city='#5d5369',haze=('#ffb886',.30),red='#a55a45'),
'dawn':dict(sky=['#6d86aa','#a6a9bd','#e6b9a5','#f7dbb6'],cloud='#f2c3b0',co=.5,far='#8f90a4',hill=['#6f7d7c','#4c5c59'],bush='#3b4a48',hi='#c9a792',tree='#273a34',tree2='#4a5f50',lawn=['#617d58','#41594a'],path='#c9b19c',water=['#e2c0b2','#7f8fa3'],stone=['#fff0de','#cfc4bd'],shadow='#8d8c92',roof='#a6a4a6',win=['#ffe2a6','#ffd592','#59626a'],lit=.4,mem=['#f3d3aa','#b59d83'],dome='#769488',lamp=.55,rain=0,moon=0,city='#76808d',haze=('#ffe0c4',.36),red='#a86a58')}
AX=152
# One light for each hour: which side it comes from (-1 left and west, 1 right and east, 0 overhead cloud), its colour, the shadow's colour, and how strong and how long.
SUN={'day':(0,'#ffffff','#20332c',.22,.5),'late':(-1,'#ffc27a','#2b2140',.55,2.600),'dawn':(1,'#ffdcae','#2a3650',.42,2.100),'night':(0,'#ffe2a8','#04090c',.0,.4)}
def grad(i,cs,at=None):
    at=at or [k/(len(cs)-1) for k in range(len(cs))];return f'<linearGradient id="{i}" x1="0" y1="0" x2="0" y2="1">'+''.join(f'<stop offset="{a}" stop-color="{c}"/>' for a,c in zip(at,cs))+'</linearGradient>'
def draw(name):
    p=P[name];R=random.Random(11);u=R.uniform;o=[];a=o.append;side,sun,dark,power,long=SUN[name];night=name=='night'
    lit=side or -1 # where highlights sit on round things
    def across(i,k=1):
        '''A wash across a face: light on the sunny side, shade on the other.'''
        l,q=(sun,dark) if side<=0 else (dark,sun);ol,oq=(power,power*.8) if side else (0,0)
        return f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{l}" stop-opacity="{ol*k:.2f}"/><stop offset=".5" stop-color="{l}" stop-opacity="0"/><stop offset=".5" stop-color="{q}" stop-opacity="0"/><stop offset="1" stop-color="{q}" stop-opacity="{oq*k:.2f}"/></linearGradient>'
    a('<defs>'+grad('as',p['sky'],[0,.16,.31,.42])+grad('ah',p['hill'])+grad('aw',p['water'])+grad('al',p['lawn'])+grad('ast',p['stone'])+grad('am',p['mem'])+''.join(f'<filter id="ab{n}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="{n}"/></filter>' for n in (1,3,8,14))+across('ax1')+across('ax2',.7)+f'<linearGradient id="up" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fff6da" stop-opacity=".75"/><stop offset=".45" stop-color="#ffe2a0" stop-opacity=".15"/><stop offset="1" stop-color="#3a2c1a" stop-opacity=".42"/></linearGradient><linearGradient id="deep" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{dark}" stop-opacity="0"/><stop offset="1" stop-color="{dark}" stop-opacity="{.34 if night else .3}"/></linearGradient><radialGradient id="sg"><stop offset="0" stop-color="{sun}" stop-opacity=".95"/><stop offset=".4" stop-color="{sun}" stop-opacity=".4"/><stop offset="1" stop-color="{sun}" stop-opacity="0"/></radialGradient>'+'<clipPath id="ac"><rect width="620" height="430"/></clipPath></defs><g clip-path="url(#ac)">')
    a('<rect width="620" height="430" fill="url(#as)"/>')
    # cloud, lit from below by the city at night
    for x,y,w,h in [(-30,34,240,15),(120,56,210,12),(300,28,260,17),(20,82,170,9),(230,92,240,10),(440,74,220,13),(70,14,200,12)]:
        for k in range(5):a(f'<ellipse cx="{x+w*(.14+.18*k)+u(-9,9):.0f}" cy="{y+u(-5,5):.0f}" rx="{w*u(.13,.22):.0f}" ry="{h*u(.5,1):.0f}" fill="{p["cloud"]}" opacity="{p["co"]*u(.3,.75):.2f}" filter="url(#ab8)"/>')
    if p['moon']:a('<circle cx="246" cy="44" r="34" fill="#dfe8ef" opacity=".20" filter="url(#ab14)"/><circle cx="246" cy="44" r="8.500" fill="#f4f3e6" opacity=".92" filter="url(#ab1)"/>')
    if side:a(f'<ellipse cx="{-10 if side<0 else 420}" cy="150" rx="230" ry="105" fill="url(#sg)" opacity=".8"/>')
    # Mount Majura behind to the left, the ranges to the right
    a(f'<path d="M0 150C24 138 44 126 66 121C84 118 98 126 118 136L160 180H0z" fill="{p["far"]}"/><path d="M240 166C290 146 330 142 380 146S470 132 520 140S590 150 620 146V190H240z" fill="{p["far"]}"/>')
    # Mount Ainslie: a broad, even, wooded cone, its summit just off the axis
    ridge=lambda x:(174-60*math.exp(-abs((x-164)/(88 if x<164 else 104))**1.750)-6*math.exp(-((x-82)/30)**2)-9*math.exp(-((x-276)/46)**2)+.900*math.sin(x/9)+.5*math.sin(x/3.700))
    pts=' '.join(f'{x},{ridge(x):.1f}' for x in range(-4,625,4));a(f'<polygon points="-4,200 {pts} 624,200" fill="url(#ah)"/>')
    for _ in range(5200):
        x=u(-4,420);top=ridge(x);y=top+(186-top)*u(.02,1);s=u(.45,1.050)*(1+(y-105)/120)
        a(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{s*1.300:.1f}" ry="{s:.1f}" fill="{p["bush"] if R.random()<.68 else p["hi"]}" opacity="{u(.18,.5):.2f}"/>')
    if side:a(f'<polygon points="-4,200 {pts} 624,200" fill="url(#ax1)" clip-path="inset(0 0 0 0)" style="mix-blend-mode:{'soft-light'}"/><polygon points="60,200 {' '.join(f'{x},{ridge(x):.1f}' for x in range(60,300,4))} 300,200" fill="url(#ax1)" opacity=".75"/>')
    for g,w in ((112,16),(140,12),(186,15),(214,18),(246,14)):
        t=ridge(g)+5;k=side or 1;a(f'<path d="M{g} {t:.0f}C{g+3*k} {t+14:.0f} {g+w*.4*k:.0f} {t+26:.0f} {g+w*k} 176L{g+w*.2*k:.0f} 176C{g-3*k} {t+28:.0f} {g-2*k} {t+14:.0f} {g} {t:.0f}z" fill="{dark}" opacity="{.10 if not side else .20}" filter="url(#ab3)"/>')
    if not side:a(f'<polygon points="-4,200 {pts} 624,200" fill="url(#deep)" opacity=".6"/>')
    a(f'<path d="M164 {ridge(164):.0f}v-7" stroke="{p["bush"]}" stroke-width="1.200"/>'+(f'<circle cx="164" cy="{ridge(164)-7:.0f}" r="5" fill="#ff5a48" opacity=".3"/><circle cx="164" cy="{ridge(164)-7:.0f}" r="1.500" fill="#ff7a66"/>' if p['lamp'] else ''))
    a(f'<ellipse cx="170" cy="176" rx="240" ry="20" fill="{p["haze"][0]}" opacity="{p["haze"][1]}" filter="url(#ab8)"/>')
    a(f'<path d="M-4 178C80 172 240 172 624 178V200H-4z" fill="{p["tree"]}"/>')
    # Civic on the left, Russell on the right, all low
    def block(x,y,w,h):
        a(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{p["city"]}"/><rect x="{x}" y="{y}" width="{w*.3:.1f}" height="{h}" fill="#fff" opacity=".05"/>')
        for i in range(int((w-2)//3)):
            for j in range(int((h-3)//3.600)):
                if R.random()<p['lit']*.75:a(f'<rect x="{x+1.500+i*3}" y="{y+2+j*3.600:.1f}" width="1.700" height="1.500" fill="{p["win"][0]}" opacity="{u(.4,1):.2f}"/>')
    for b in [(-2,164,14,44),(14,172,11,34),(27,160,12,46),(41,174,15,32),(58,168,10,38),(70,178,16,28),(212,172,20,30),(234,176,26,26),(262,170,16,32),(330,176,24,24),(362,180,30,20),(420,178,20,22)]:block(*b)
    a(f'<path d="M242 176V146" stroke="{p["mem"][0]}" stroke-width="1.600"/><path d="M238.500 146l3.500-3 3.500 3z" fill="{p["mem"][0]}"/>')
    # trees along the parade and the north shore
    def trees(x0,x1,y,r,n,dy=2,c=None):
        for _ in range(n):
            x=u(x0,x1);yy=y+u(-dy,dy);s=r*u(.65,1.250)
            if y>255:a(f'<ellipse cx="{x-side*s*long*.55:.1f}" cy="{yy+s*.72:.1f}" rx="{s*(.9+abs(side)*long*.5):.1f}" ry="{s*.3:.1f}" fill="{dark}" opacity="{.16+power*.35:.2f}"/>')
            a(f'<ellipse cx="{x:.1f}" cy="{yy:.1f}" rx="{s:.1f}" ry="{s*.8:.1f}" fill="{c or p["tree"]}"/><ellipse cx="{x+lit*s*.3:.1f}" cy="{yy-s*.28:.1f}" rx="{s*.55:.1f}" ry="{s*.36:.1f}" fill="{p["tree2"]}" opacity=".62"/>'+(f'<ellipse cx="{x+lit*s*.46:.1f}" cy="{yy-s*.38:.1f}" rx="{s*.26:.1f}" ry="{s*.18:.1f}" fill="{sun}" opacity="{power*.55:.2f}"/>' if side else '')+f'')
    a(f'<rect y="196" width="620" height="24" fill="{p["tree"]}"/>')
    # Anzac Parade: red gravel between two roads, gums either side, climbing to the Memorial
    Y0,Y1=219,171;half=lambda y,k:k*(1+(y-Y1)/(Y0-Y1)*2.300)
    a(f'<polygon points="{AX-half(Y1,7.500)},{Y1} {AX+half(Y1,7.500)},{Y1} {AX+half(Y0,7.500)},{Y0} {AX-half(Y0,7.500)},{Y0}" fill="{p["city"]}"/><polygon points="{AX-half(Y1,4.200)},{Y1} {AX+half(Y1,4.200)},{Y1} {AX+half(Y0,4.200)},{Y0} {AX-half(Y0,4.200)},{Y0}" fill="{p["red"]}"/>')
    for i in range(26):
        t=(i/25)**1.500;y=Y1+(Y0-Y1)*t
        for sgn in (-1,1):
            x=AX+sgn*half(y,10.500);s=1.900+t*4.200;a(f'<ellipse cx="{x+sgn*s*.6:.1f}" cy="{y-s*.5:.1f}" rx="{s*1.250:.1f}" ry="{s:.1f}" fill="{p["tree"]}"/><ellipse cx="{x+sgn*s*.3:.1f}" cy="{y-s*.9:.1f}" rx="{s*.6:.1f}" ry="{s*.4:.1f}" fill="{p["tree2"]}" opacity=".7"/>')
            if p['lamp'] and i%2==0:a(f'<circle cx="{AX+sgn*half(y,6):.1f}" cy="{y-1-t*2:.1f}" r="{1.300+t*2.600:.1f}" fill="#ffc766" opacity="{.28*p["lamp"]}"/><circle cx="{AX+sgn*half(y,6):.1f}" cy="{y-1-t*2:.1f}" r="{.6+t*.7:.1f}" fill="#fff0c4" opacity="{p["lamp"]}"/>')
    # the War Memorial: a low copper dome over a square stone drum, long wings, a stepped forecourt
    if p['lamp']:a(f'<ellipse cx="{AX}" cy="160" rx="34" ry="16" fill="#ffd488" opacity="{.42*p["lamp"]}" filter="url(#ab8)"/>')
    m=AX;a(f'<path d="M{m-25} 173v-10h50v10z" fill="url(#am)"/><path d="M{m-25} 163h50v1.500h-50z" fill="#fff" opacity=".35"/><path d="M{m-13} 173v-15h26v15z" fill="url(#am)"/><path d="M{m-9} 158v-6h18v6z" fill="url(#am)"/><path d="M{m-8} 152c0-6 3.500-8.500 8-8.500s8 2.500 8 8.500z" fill="{p["dome"]}"/><path d="M{m-6} 150c0-3.500 2-5.200 4.500-5.600" stroke="#fff" stroke-width=".8" opacity=".5" fill="none"/><path d="M{m-3.500} 173v-9a3.500 3.500 0 0 1 7 0v9z" fill="{p["shadow"]}"/><path d="M{m-10} 173v-8M{m+10} 173v-8M{m-17} 173v-6M{m+17} 173v-6M{m-21} 173v-6M{m+21} 173v-6" stroke="{p["shadow"]}" stroke-width="1.300" opacity=".75"/><path d="M{m-28} 173h56v2h-56z" fill="{p["mem"][1]}"/>')
    trees(-4,AX-36,214,5.500,60,4);trees(AX+36,620,214,5.500,110,4)
    # the lake
    a(f'<rect y="220" width="620" height="30" fill="url(#aw)"/><path d="M0 220h620v2H0z" fill="{p["tree"]}" opacity=".7"/>')
    for x in range(-2,622,9):
        h=u(4,11);a(f'<ellipse cx="{x}" cy="{221+h*.4:.1f}" rx="{u(5,9):.1f}" ry="{h*.6:.1f}" fill="{p["tree"]}" opacity=".34"/>')
    for _ in range(210):a(f'<rect x="{u(0,620):.0f}" y="{u(223,249):.1f}" width="{u(5,24):.0f}" height=".7" fill="{"#fff" if R.random()<.55 else p["water"][1]}" opacity="{u(.05,.24):.2f}"/>')
    for x,w,cc,ca in ((AX,30,p['mem'][0],.5),(268,9,p['stone'][0],.6),(AX,12,p['red'],.35)):
        for i in range(10):a(f'<rect x="{x-w/2+u(-2,2)*(1+i*.3):.1f}" y="{222+i*2.700:.1f}" width="{w*u(.55,1.050):.1f}" height="1.300" fill="{cc}" opacity="{ca*(1-i/11)*(1 if night or side else .55):.2f}"/>')
    if side:
        for i in range(46):
            x=(0 if side<0 else 620)-side*abs(R.gauss(0,150));a(f'<rect x="{x:.0f}" y="{u(222,248):.1f}" width="{u(8,30):.0f}" height="1" fill="{sun}" opacity="{u(.25,.8):.2f}"/>')
    if p['lamp']:
        for x in [6,20,33,49,63,80,97,114,128,142,152,162,176,191,208,223,239,254,276,292,322,346,371,402,436,470,511,556,598]:
            a(f'<circle cx="{x}" cy="218" r="3" fill="#ffc766" opacity="{.3*p["lamp"]}"/><circle cx="{x}" cy="218" r="1" fill="#fff0c4" opacity="{p["lamp"]}"/>')
            for i in range(9):a(f'<rect x="{x-u(1,2.600+i*.2):.1f}" y="{222+i*3}" width="{u(2,4.500+i*.3):.1f}" height="1.200" fill="#ffd27c" opacity="{.62*p["lamp"]*(1-i/10):.2f}"/>')
    # the Carillon on its island
    a(f'<ellipse cx="268" cy="224" rx="17" ry="3.500" fill="{p["tree"]}"/>');trees(254,282,221,4,8,1);a(f'<path d="M263 221v-37l3-2v39zM267.500 221v-43l3-2v45zM272 221v-34l3-2v36z" fill="{p["stone"][0]}"/><path d="M265 221v-38M269.500 221v-44M274 221v-35" stroke="{p["shadow"]}" stroke-width=".9" opacity=".7"/>')
    # the near shore: Library, Commonwealth Place, High Court, Gallery
    a(f'<path d="M0 250C60 247 240 247 620 250V300H0z" fill="{p["lawn"][0]}"/>');trees(-4,120,254,6.500,34,3);trees(184,620,254,6.500,88,3)
    a(f'<rect x="14" y="236" width="50" height="20" fill="url(#ast)"/><rect x="11" y="233" width="56" height="4" fill="{p["stone"][0]}"/>'+''.join(f'<rect x="{16.500+i*5.300:.1f}" y="238" width="2.900" height="17" fill="{p["win"][0] if p["lit"]>.3 else p["shadow"]}" opacity=".8"/>' for i in range(9)))
    a(f'<rect x="226" y="228" width="34" height="29" fill="{p["stone"][1]}"/><path d="M230 233h17v24h-17z" fill="{p["win"][0] if p["lit"]>.3 else p["win"][1]}" opacity=".85"/><path d="M234 233v24M238.500 233v24M243 233v24M230 241h17M230 249h17" stroke="{p["shadow"]}" stroke-width=".8"/><rect x="223" y="225" width="40" height="4" fill="{p["stone"][0]}"/>')
    a(f'<path d="M328 240h40v17h-40zM372 244h34v13h-34z" fill="{p["stone"][1]}"/>');trees(262,330,258,7,14,3)
    a(f'<path d="M14 236h50v20h-50zM226 228h34v29h-34zM328 240h40v17h-40zM372 244h34v13h-34z" fill="{"url(#up)" if night else "url(#ax1)"}"/><path d="M14 237h50v2.200h-50zM226 229h34v2.500h-34z" fill="{dark}" opacity=".4"/>')
    # lawns and the long pools on the axis
    a(f'<rect y="256" width="620" height="96" fill="url(#al)"/><path d="M{AX-11} 256h22l13 46h-48z" fill="{p["lawn"][0]}"/><path d="M{AX-24} 262h9l-6 34h-14zM{AX+15} 262h9l11 34h-14z" fill="{p["water"][0]}" opacity=".85"/>')
    trees(-6,96,272,6,70,8);trees(208,330,272,6,74,8);trees(322,620,270,6,90,8);trees(322,620,288,7,90,8);trees(322,620,322,8,80,12);trees(-6,20,326,8,14,12);trees(284,322,326,8,24,12)
    # Old Parliament House from behind: long, low and white, with its flag
    x0,x1=26,278;c=AX
    if p['lamp']:a(f'<ellipse cx="{c}" cy="322" rx="150" ry="34" fill="#ffe2ac" opacity="{.26*p["lamp"]}" filter="url(#ab14)"/>')
    a(f'<path d="M{x0} 346v-38h52v-6h38v-9h72v9h38v6h52v38z" fill="url(#ast)"/>')
    # rooftops and parapets, seen from a little above
    a(f'<path d="M{x0} 346h{x1-x0}v4H{x0}z" fill="{dark}" opacity=".45" filter="url(#ab1)"/>')
    a(f'<path d="M{x0} 308l5-5h43l4 5zM{c-74} 302l5-4h30l4 4zM{c+35} 302l4-4h30l5 4zM{c+74} 308l4-5h43l5 5z" fill="{p["roof"]}"/><path d="M{c-36} 293l6-6h60l6 6z" fill="{p["roof"]}"/><path d="M{x0-2} 308h54v2.500h-54zM{c-76} 302h40v2.500h-40zM{c-38} 293h76v3h-76zM{c+36} 302h40v2.500h-40zM{c+72} 308h56v2.500h-56z" fill="{p["stone"][0]}"/><path d="M{x0} 311h50v1.400h-50zM{c-36} 296.500h72v1.600h-72zM{c+74} 311h52v1.400h-52z" fill="{p["shadow"]}" opacity=".55"/>')
    def wins(xa,xb,y,w,h,g):
        x=xa
        while x+w<=xb:
            k=p['win'][0] if R.random()<p['lit'] else p['win'][2];a(f'<rect x="{x:.1f}" y="{y}" width="{w}" height="{h}" fill="{k}"/><path d="M{x:.1f} {y}h{w}" stroke="{p["shadow"]}" stroke-width=".8"/><path d="M{x+w/2:.1f} {y}v{h}" stroke="{p["stone"][1]}" stroke-width=".6"/>');x+=w+g
    for y,h in [(315,8),(328,10)]:
        wins(x0+5,x0+49,y,4,h,3.200);wins(c+78,x1-3,y,4,h,3.200)
    for y,h in [(308,8),(320,8),(332,9)]:
        wins(c-71,c-38,y,4,h,3);wins(c+41,c+74,y,4,h,3)
    wins(c-31,c+32,301,5,9,4.200);wins(c-31,c-10,315,5,10,4.200);wins(c+11,c+32,315,5,10,4.200);wins(c-31,c-10,330,5,12,4.200);wins(c+11,c+32,330,5,12,4.200)
    a(f'<path d="M{c-7} 346v-31h14v31z" fill="{p["shadow"]}" opacity=".5"/><path d="M{c-5} 346v-28h10v28z" fill="{p["win"][0] if p["lit"]>.3 else p["win"][1]}"/><path d="M{c} 318v28M{c-5} 327h10M{c-5} 336h10" stroke="{p["stone"][1]}" stroke-width=".8"/>')
    if night:a(f'<path d="M{x0} 346v-38h52v-6h38v-9h72v9h38v6h52v38z" fill="url(#up)" opacity=".62"/>'+''.join(f'<ellipse cx="{x}" cy="345" rx="5" ry="10" fill="#fff4cf" opacity=".22" filter="url(#ab3)"/>' for x in range(x0+10,x1,24)))
    else:
        for xa,w,y in ((x0,52,308),(c-74,38,302),(c-36,72,293),(c+36,38,302),(c+74,52,308)):a(f'<rect x="{xa}" y="{y}" width="{w}" height="{346-y}" fill="url(#ax2)"/>')
        # the taller blocks shade the lower ones beside them
        for xa,y,h in ((c+36,304,42),(c+74,310,36)) if side<=0 else ((c-36,304,42),(c-74,310,36)):
            k=1 if side<=0 else -1;L=8+long*5;a(f'<path d="M{xa} {y}h{L*k:.0f}l{-4*k} {h}h{(-L+4)*k:.0f}z" fill="{dark}" opacity="{.16+power*.4:.2f}"/>')
    a(f'<path d="M{x0} 310.500h52v2.600h-52zM{c-74} 304.500h38v2.600h-38zM{c-36} 296h72v2.800h-72zM{c+36} 304.500h38v2.600h-38zM{c+74} 310.500h52v2.600h-52z" fill="{dark}" opacity="{.18 if night else .34}"/>')
    for x in (c-36,c-74,c+36,c+74):a(f'<path d="M{x} 304v42" stroke="{p["shadow"]}" stroke-width="1.200" opacity=".6"/>')
    a(f'<path d="M{c} 287v-27" stroke="{p["stone"][0]}" stroke-width="1.400"/><path d="M{c+1} 261c5-2 9 2 15 0v8c-6 2-10-2-15 0z" fill="#23408c"/><path d="M{c+1} 261c2-.8 4-.6 6 0v4c-2-.6-4-.8-6 0z" fill="#c33"/>')
    a(f'<path d="M0 345h620v4H0z" fill="{p["path"]}" opacity=".7"/>')
    # Federation Mall coming up the hill towards you, trees down each side
    a(f'<rect y="348" width="620" height="82" fill="url(#al)"/><polygon points="{c-38},348 {c-33},348 {c-86},430 {c-104},430" fill="{p["path"]}" opacity=".75"/><polygon points="{c+33},348 {c+38},348 {c+104},430 {c+86},430" fill="{p["path"]}" opacity=".75"/>')
    for i in range(9):a(f'<polygon points="{c-30+i*.4},{352+i*9} {c+30-i*.4},{352+i*9} {c+32+i*5},{356+i*9.200} {c-32-i*5},{356+i*9.200}" fill="#fff" opacity=".035"/>')
    for i in range(7):
        t=i/6;y=354+t*62;s=7+t*17
        for sgn in (-1,1):
            for q in (0,1):
                x=c+sgn*(58+t*62+q*(20+t*30));a(f'<ellipse cx="{x-side*s*long*.75:.0f}" cy="{y+s*.76:.0f}" rx="{s*(1.050+abs(side)*long*.75):.0f}" ry="{s*.25:.0f}" fill="{dark}" opacity="{.24+power*.35:.2f}" filter="url(#ab1)"/><path d="M{x:.0f} {y+s*.8:.0f}v-{s:.0f}" stroke="{p["tree"]}" stroke-width="{1.500+t*2:.1f}"/>')
                for _ in range(9):
                    dx,dy=u(-1,1)*s*.8,u(-1,.5)*s*.7;a(f'<ellipse cx="{x+dx:.1f}" cy="{y-s*.5+dy:.1f}" rx="{s*u(.3,.55):.1f}" ry="{s*u(.24,.42):.1f}" fill="{p["tree"]}"/>')
                for _ in range(8):
                    dx,dy=(u(-1,.6) if lit<0 else u(-.6,1))*s*.8,u(-1,.2)*s*.7;a(f'<ellipse cx="{x+dx:.1f}" cy="{y-s*.6+dy:.1f}" rx="{s*u(.12,.26):.1f}" ry="{s*u(.08,.17):.1f}" fill="{p["tree2"]}" opacity=".75"/>')
            if p['lamp']:
                x=c+sgn*(42+t*58);a(f'<ellipse cx="{x:.0f}" cy="{y+8:.0f}" rx="{9+t*16:.0f}" ry="{3+t*4:.0f}" fill="#ffd27c" opacity="{.3*p["lamp"]}" filter="url(#ab3)"/><path d="M{x:.0f} {y+8:.0f}v-{8+t*11:.0f}" stroke="#222b2a" stroke-width="1.200"/><circle cx="{x:.0f}" cy="{y-t*11:.0f}" r="{2.800+t*4:.1f}" fill="#ffd27c" opacity="{.35*p["lamp"]}"/><circle cx="{x:.0f}" cy="{y-t*11:.0f}" r="{1.100+t:.1f}" fill="#fff3d0" opacity="{p["lamp"]}"/>')
    [trees(322,620,366+k*13,8+k*1.700,62,7) for k in range(6)]
    # the grass falls into shade towards you, and light rakes across it
    a('<rect y="348" width="620" height="82" fill="url(#deep)"/>')
    if side:a(f'<polygon points="{AX-34},350 {AX+34},350 {AX+90},430 {AX-90},430" fill="url(#ax1)" opacity=".7"/>')
    if night:
        a(f'<ellipse cx="{AX}" cy="356" rx="118" ry="11" fill="#ffe4a6" opacity=".20" filter="url(#ab8)"/><ellipse cx="{AX}" cy="318" rx="175" ry="46" fill="#ffdc9a" opacity=".03" filter="url(#ab14)"/>')
        a('<rect width="620" height="430" fill="#050a14" opacity=".10"/>')
    if side:a(f'<rect width="620" height="430" fill="{sun}" opacity=".06"/>')
    a('</g>');return ''.join(o)
def frame(name):
    '''The same light on the window's own bars, sill and glass edges.'''
    side,sun,dark,power,_=SUN[name];x=1246;edge='#c9d3cf' if name=='day' else sun;k={'day':.34,'late':.75,'dawn':.6,'night':.16}[name]
    v=0 if side>=0 else 12 # which edge of the upright bar is lit from outside
    return f'<defs><linearGradient id="fs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient><linearGradient id="fl" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".45"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs><rect x="{x}" y="0" width="13" height="430" fill="url(#fl)"/><rect x="{x}" y="200" width="620" height="7" fill="url(#fs)"/><rect x="{x+317}" y="0" width="9" height="430" fill="url(#fl)"/><rect x="{x}" y="183.500" width="620" height="2.500" fill="{edge}" opacity="{k}"/><rect x="{x+303}" y="0" width="2" height="430" fill="{edge}" opacity="{k*.8:.2f}"/><rect x="{x+315}" y="0" width="2" height="430" fill="{edge}" opacity="{k*.5:.2f}"/><path d="M{x} 186h620v14H{x}zM{x+303} 0h14v430h-14z" fill="{dark}" opacity="{.30 if name=='night' else .16}"/><path d="M{x} 188h300v2H{x}z" fill="#ffd590" opacity="{.5 if name in ('night','late') else .28}"/>'
if __name__=='__main__':
    import io
    from PIL import Image
    from playwright.sync_api import sync_playwright
    with sync_playwright() as w:
        b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
        for n in P:
            p=b.new_page(viewport={'width':620,'height':430},device_scale_factor=2);p.add_init_script(f"window.VIEWX={json.dumps(draw(n))};window.FRAMEX={json.dumps(frame(n))};window.DRY={'false' if P[n]['rain'] else 'true'}");p.goto('http://127.0.0.1:4921/bake.html')
            p.evaluate("()=>{for(const s of document.querySelectorAll('body>svg'))s.style.visibility=s.id==='wallArt'?'visible':'hidden';const e=document.getElementById('wallArt');e.setAttribute('viewBox','1246 0 620 430');e.setAttribute('width',620);e.setAttribute('height',430)}")
            im=Image.open(io.BytesIO(p.screenshot())).convert('RGB');im.save(f'img/view-{n}.webp',quality=88,method=6);p.close();print(n,im.size)
