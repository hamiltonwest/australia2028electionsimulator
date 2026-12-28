"""Draws the fixed parts of the campaign office for officeScene.ts: the desk, lamp, window, keyboard and food.
At the monitor 1 cm is 18 units, at the front of the desk 20, and on the back wall 7. The map, the graph and the monitor are drawn live in OfficeRoom.tsx.
Usage: python3 tools/office-scene.py > officeScene.ts"""
import json,math,random,re
R=random.Random(28)
def rect(x,y,w,h,f,e=''):return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" fill="{f}" {e}/>'
def path(d,f='none',e=''):return f'<path d="{d}" fill="{f}" {e}/>'
def ell(x,y,rx,ry,f,e=''):return f'<ellipse cx="{x:g}" cy="{y:g}" rx="{rx:g}" ry="{ry:g}" fill="{f}" {e}/>'
def txt(x,y,s,size=13,f='#2a2a26',e=''):return f'<text x="{x:g}" y="{y:g}" font-family="Verdana, DejaVu Sans, sans-serif" font-size="{size}" fill="{f}" {e}>{s}</text>'
def lin(i,*st,x2=0,y2=1):return f'<linearGradient id="{i}" x1="0" y1="0" x2="{x2}" y2="{y2}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{p}"/>' for o,c,p in st)+'</linearGradient>'
def rad(i,*st):return f'<radialGradient id="{i}">'+''.join(f'<stop offset="{o}" stop-color="{c}" stop-opacity="{p}"/>' for o,c,p in st)+'</radialGradient>'
def shadow(x,y,rx,ry,o=.45):return ell(x,y,rx,ry,'#1a0f06',f'opacity="{o}" filter="url(#soft)"')
R=random.Random(5)
base='<filter id="soft" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="9"/></filter><filter id="soft2" x="-100%" y="-50%" width="300%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="soft3" x="-60%" y="-80%" width="220%" height="260%"><feGaussianBlur stdDeviation="5"/></filter><filter id="soft4" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="20"/></filter>'

def G(x,y,b,t=''):return f'<g transform="translate({x} {y}) {t}">{b}</g>'
def soft(x,y,rx,ry,o=.55,c='#0a0603'):return ell(x,y,rx,ry,c,f'opacity="{o}" filter="url(#soft)"')
# One lamp lights the room. BULB is the point under the shade, FOOT the desk straight below it, HIGH how far apart they are.
BULB,FOOT,HIGH=(1328,455),(1328,694),239
def hull(p):
    p=sorted(set(p));c=lambda o,a,b:(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0])
    def half(q):
        h=[]
        for x in q:
            while len(h)>1 and c(h[-2],h[-1],x)<=0:h.pop()
            h.append(x)
        return h[:-1]
    return half(p)+half(p[::-1])
def cast(x0,x1,y0,y1,h,o=.6,at=(0,0)):
    "Shadow on the desk of a box h tall: its base, joined to its top pushed away from the lamp. The far end is softer."
    k=min(3,h/max(20,HIGH-h));b=[(x0,y0),(x1,y0),(x1,y1),(x0,y1)];away=lambda t:[(x+(x-FOOT[0])*k*t,y+(y-FOOT[1])*k*t) for x,y in b]
    poly=lambda q,f,a:'<polygon points="'+' '.join(f'{x-at[0]:.0f},{y-at[1]:.0f}' for x,y in hull(q))+f'" fill="#0a0503" opacity="{a:.2f}" filter="url(#{f})"/>'
    return poly(b+away(1),'soft',o*.55)+poly(b+away(.45),'soft3',o*.7)+poly(b,'soft2',.65)
def town(w,h):
    s=rect(0,0,w,h,'url(#nsky)')
    s+=path(f'M0 {h*.56}q60-26 130-8t{w-130}-6V{h}H0z','#12181b')
    x=0
    for bw,bh in((46,34),(60,48),(38,30),(70,40),(54,52),(64,36),(48,44),(72,30),(58,50),(66,38)):
        top=h*.62-bh+18;s+=rect(x,top,bw,h-top,'#1a2124')+rect(x,top,bw,3,'#2a3336')
        for k in range(int(bw//15)):
            if R.random()<.6:s+=rect(x+6+k*15,top+12,8,9,R.choice(['#e8b85a','#f1d79a','#a87d38']),'opacity=".85"')
        x+=bw
    s+=rect(0,h*.72,w,h,'#0d1113')
    for lx in(58,170,330,500):s+=f'<circle cx="{lx}" cy="{h*.5}" r="34" fill="url(#street)"/>'+path(f'M{lx} {h*.5}V{h*.74}',e='stroke="#2c3437" stroke-width="3"')+f'<circle cx="{lx}" cy="{h*.5}" r="4" fill="#ffe3a1"/>'+path(f'M{lx-5} {h*.75}l-4 {h*.22}h18l-4-{h*.22}z','#e9b557','opacity=".05"')
    for _ in range(270):
        a,b,q=R.uniform(0,w),R.uniform(0,h),R.uniform(.8,2.5);s+=ell(a,b,q,q*1.25,'#cfe0dc','opacity=".38"')
    for _ in range(24):
        a,b,l=R.uniform(4,w),R.uniform(0,h*.7),R.uniform(40,110);s+=path(f'M{a:.0f} {b:.0f}q2 {l/2:.0f} -1 {l:.0f}',e='stroke="#cfe0dc" stroke-width="1.6" opacity=".25"')+ell(a-1,b+l,2.4,3.6,'#dfeeea','opacity=".55"')
    return s

def keys(x,y,w,d):
    "Full-size keyboard: 45 cm wide, key blocks in their real places."
    s=soft(x+w/2-8,y+d+7,w*.52,13,.62)+path(f'M{x+20} {y}H{x+w-20}q8 0 10 8L{x+w} {y+d-8}q2 14-14 14H{x+14}q-16 0-14-14L{x+10} {y+8}q2-8 10-8z','url(#kb)','stroke="#131412" stroke-width="1.5"')+path(f'M{x+22} {y+2}H{x+w-22}',e='stroke="#9fc7ad" stroke-width="2" opacity=".55"')
    blocks=[(0,15,15),(15.6,3,3),(19.1,4,4)];U=23.1
    for r in range(6):
        t=r/5;yy=y+9+r*(d-20)/6+(3 if r else 0);kh=(d-20)/6-3.2;L=x+24-14*t;W=w-2*(24-14*t);u=W/U
        for b,(st,n,_) in enumerate(blocks):
            if b==1 and r in(3,):continue
            row=[1]*n
            if b==0:row={0:[1,.6]+[1]*4+[.35]+[1]*4+[.35]+[1]*4,1:[1]*13+[2],2:[1.5]+[1]*12+[1.5],3:[1.8]+[1]*11+[2.2],4:[2.3]+[1]*10+[2.7],5:[1.4,1.2,1.3,6.5,1.4,1.4,1.8]}[r]
            if b==1 and r==4:row=[-1,1,-1]
            cx=st
            for q in row:
                if q>=1:
                    kx,kw=L+cx*u,abs(q)*u-3;c='#4b4d47' if (b==0 and 0<r<5 and q==1) or b==2 else '#3e403b'
                    s+=rect(kx,yy+2,kw,kh,'#141513','rx="3"')+rect(kx,yy,kw,kh-1.5,c,'rx="3"')+rect(kx+2,yy+.8,kw-4,1.4,'#a9c8b2','opacity=".35"')
                cx+=abs(q)
    # The near right-hand corner is just outside the monitor's shadow and catches the lamp.
    return s+path(f'M{x+w-7} {y+d*.4:.0f}L{x+w} {y+d-8}q2 14-14 14H{x+w-58}z','#ffcf80','opacity=".2" filter="url(#soft2)"')

d=base+lin('desk',(0,'#4d3421',1),(.5,'#5d4029',1),(1,'#3a2617',1))+lin('case',(0,'#5d5f59',1),(.12,'#4a4b46',1),(.85,'#3a3b37',1),(1,'#2a2b28',1))+lin('side',(0,'#000',.42),(.05,'#000',0),(.95,'#000',0),(1,'#000',.42),x2=1,y2=0)+lin('well',(0,'#191a18',1),(1,'#4c4e47',1))+lin('kb',(0,'#3d3f3a',1),(1,'#262724',1))+lin('mug',(0,'#c9d6c8',1),(.07,'#d9cfb5',1),(.3,'#c6bda3',1),(.6,'#b3a98e',1),(.9,'#cdbd95',1),(.965,'#ffe3a6',1),(1,'#e3b96c',1),x2=1,y2=0)+lin('box',(0,'#9c9277',1),(.35,'#c4b999',1),(.8,'#d3cbb0',1),(1,'#cfdcc8',1),x2=1,y2=0)+lin('nsky',(0,'#0b1118',1),(1,'#2a3038',1))+rad('street',(0,'#ffd98a',.6),(1,'#ffd98a',0))+rad('lampw',(0,'#ffd694',.62),(.5,'#f2b45c',.2),(1,'#f2b45c',0))+rad('pool',(0,'#ffdf9f',.72),(.55,'#f2b45c',.24),(1,'#f2b45c',0))+rad('scr',(0,'#bfe9cc',.42),(1,'#bfe9cc',0))+lin('brass',(0,'#7d5a18',1),(.4,'#e6c06a',1),(1,'#8b671f',1),x2=1,y2=0)+lin('shade',(0,'#0a4438',1),(.35,'#1c7b67',1),(1,'#07352b',1),x2=1,y2=0)+lin('paper',(0,'#d9d0b5',1),(1,'#efe6cb',1),x2=1,y2=0)
d+=lin('dk',(0,'#6b4a2e',1),(.5,'#4d3421',1),(1,'#2f1e12',1),x2=.4)+'<radialGradient id="lp" cx=".95" cy="0" r=".9"><stop offset="0" stop-color="#ffd998" stop-opacity=".6"/><stop offset="1" stop-color="#ffd998" stop-opacity="0"/></radialGradient>'
# The desk runs past both edges, for wide screens.
desk=rect(-700,622,2840,400,'url(#desk)')+rect(-700,622,2840,3,'#8f6a47','opacity=".7"')
for k in range(60):
    t=(k/60)**1.5;y=628+t*300;x=R.randint(-900,1700);w=R.randint(300,800);q=R.uniform(-1,1)*(2+6*t)
    desk+=path(f'M{x} {y:.0f}c{w*.3:.0f} {q:.1f} {w*.7:.0f} {-q:.1f} {w} 0',e=f'stroke="#24150b" stroke-width="{.8+t*1.8:.1f}" opacity="{R.uniform(.25,.5):.2f}"')
desk+=ell(720,820,620,110,'url(#scr)')
# Window, power point and lamp, right of the monitor.
# Light falls out of the bottom of the shade, so the wall is brightest below it.
s=ell(1328,560,440,300,'url(#lampw)')+ell(1328,330,300,220,'url(#lampw)','opacity=".35"')
s+='<svg x="1246" y="0" width="620" height="430" viewBox="0 0 620 430">'+town(620,430)+'</svg>'+path('M1246 0V430H1866',e='stroke="#0a0d0d" stroke-width="4" opacity=".7"')
s+=rect(1222,-40,24,492,'#5b5f55')+rect(1222,-40,4,492,'#7f8477')+rect(1242,-40,4,470,'#383c36')+rect(1866,-40,24,492,'#5b5f55')+rect(1549,-40,14,470,'#5b5f55')+rect(1246,186,620,14,'#5b5f55')+rect(1246,186,620,3,'#7f8477')+rect(1246,428,620,16,'#50544b')
s+=rect(1206,444,700,22,'#767b6d')+rect(1206,444,700,4,'#a0a593')+rect(1212,466,690,5,'#000','opacity=".3"')+path('M1206 444h190v4h-190z','#ffe0a0','opacity=".55"')
s+=rect(1247,522,80,48,'#000','rx="4" opacity=".5" filter="url(#soft2)"')+rect(1252,517,80,48,'#d9d6c6','rx="4"')
for x in(1272,1312):s+=path(f'M{x-6} 531l4 7M{x+6} 531l-4 7M{x} 544v7',e='stroke="#4a4b46" stroke-width="2.6"')+rect(x-4,520,8,6,'#f6f3e6','stroke="#8b8c80" stroke-width=".8"')
cord=lambda q,w=5:path(q,e=f'stroke="#0c0d0c" stroke-width="{w}" stroke-linecap="round"')+path(q,e=f'stroke="#4a4b46" stroke-width="{w*.35:.1f}" stroke-linecap="round"')
plug=lambda x:rect(x-10,530,20,24,'#1b1c1a','rx="5"')+rect(x-8,531,3,18,'#5c5e56','rx="1.500"')
shade=lambda q:f'<g transform="translate(-5 7)" opacity=".45" filter="url(#soft2)">{path(q,e=chr(115)+"troke=\"#000\" stroke-width=\"6\"")}</g>'
lampback=shade('M1312 552C1312 588 1252 596 1250 630C1249 660 1268 672 1300 672M1272 552C1272 590 1236 600 1218 616C1204 628 1186 640 1160 650M1272 531v22M1312 531v22')+cord('M1312 552C1312 588 1252 596 1250 630C1249 660 1268 672 1300 672')+cord('M1272 552C1272 590 1236 600 1218 616C1204 628 1186 640 1160 650')+plug(1272)+plug(1312)
deskr=ell(1328,740,400,130,'url(#pool)')+ell(1328,716,190,58,'url(#pool)')
# The monitor is taller than the lamp, so everything beyond this edge is out of its light: the left of the desk and most of the keyboard.
deskr+=path('M1222 700L1212 786L1086 905L980 1000H-900V640L1190 640z','#070302','opacity=".46" filter="url(#soft4)"')+path('M1216 740L1204 786L1130 850L1060 905H300L480 770z','#070302','opacity=".34" filter="url(#soft)"')
lampback+=path('M1352 684Q1450 690 1620 706',e='stroke="#0a0503" stroke-width="12" opacity=".4" filter="url(#soft3)"')+ell(1358,688,86,11,'#0a0503','opacity=".75" filter="url(#soft3)"')+ell(1346,676,82,16,'#4a3510')+ell(1346,670,82,16,'url(#brass)')+ell(1346,667,64,11,'#c99a3f','opacity=".6"')+rect(1337,650,18,18,'url(#brass)','rx="3"')
lampback+=path('M1346 652L1424 478',e='stroke="#7d5a18" stroke-width="13" stroke-linecap="round"')+path('M1345 650L1422 478',e='stroke="#e6c06a" stroke-width="6" stroke-linecap="round"')+path('M1424 478L1398 322L1352 330',e='stroke="#7d5a18" stroke-width="13" stroke-linecap="round"')+path('M1422 477L1396 323L1352 331',e='stroke="#e6c06a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"')+'<circle cx="1397" cy="323" r="12" fill="#8b671f"/><circle cx="1395" cy="321" r="7" fill="#e6c06a"/><circle cx="1424" cy="478" r="15" fill="#8b671f"/><circle cx="1422" cy="476" r="9" fill="#e6c06a"/>'
lampback+=path('M1238 470L1190 742H1492L1416 470z','#ffdd99','opacity=".13" filter="url(#soft)"')
lampback+=path('M1296 330q2-24 34-24t34 24l6 22h-80z','url(#brass)')+path('M1290 350h80q42 34 46 112H1238q6-78 52-112z','url(#shade)')+path('M1262 446q6-52 38-80',e='stroke="#7fc4b0" stroke-width="5" stroke-linecap="round" opacity=".6"')+ell(1327,462,89,13,'#fff0c2')+ell(1327,460,89,11,'#07352b','opacity=".0"')+ell(1327,464,46,7,'#fffbe8')
f=keys(306,796,810,92)
f+=cast(1140,1210,838,878,30,.75)+G(-12,0,path('M1152 826q8-14 34-14t34 14q14 36 6 54-10 14-40 14t-40-14q-8-18 6-54z','url(#kb)','stroke="#131412" stroke-width="1.5"')+path('M1186 813v34M1148 848q38 12 76 0',e='stroke="#131412" stroke-width="2"')+rect(1181,822,10,20,'#6d7067','rx="5"')+path('M1156 828q10-10 24-10',e='stroke="#a9c8b2" stroke-width="2.5" opacity=".5" stroke-linecap="round"')+path('M1204 815q18 4 21 18 8 22 5 40',e='stroke="#ffd28a" stroke-width="3" opacity=".6" stroke-linecap="round"'))
cables=cord('M1174 816C1172 776 1138 748 1070 736',6)+cord('M448 800C446 778 424 762 412 738',6)
mug=cast(1250,1382,862,894,150,.8)+G(1244,708,path('M134 52h12c40 0 40 92 0 92h-14',e='stroke="#7a705a" stroke-width="20" stroke-linecap="round"')+path('M134 51h12c38 0 38 92 0 92h-14',e='stroke="#b9ad90" stroke-width="14" stroke-linecap="round"')+path('M146 45c30 0 40 22 40 44',e='stroke="#ffdf9f" stroke-width="3.500" stroke-linecap="round" opacity=".85"')+path('M2 14H142V168q-4 20-70 20T2 168z','url(#mug)')+ell(72,14,70,14,'#f7e6ba')+ell(72,16,62,10.5,'#2c190c')+path('M24 18q30 8 70 4',e='stroke="#7a5030" stroke-width="2.5" opacity=".8"')+path('M44 92l20 24 40-50',e='stroke="#0b5c4a" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"')+path('M54-4c-12-18 12-26 0-50M90-2c-14-22 12-30 0-58',e='stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".16" filter="url(#soft2)"'))
# The noodles sit in the monitor's shadow. The screen beside them gives the only edge of light.
box=G(20,712,soft(78,172,118,13,.6)+soft(92,170,80,6,.7)+path('M96 24L150-168M112 26L178-158',e='stroke="#7c4a26" stroke-width="8" stroke-linecap="round"')+path('M95 24L149-168M111 26L177-158',e='stroke="#c07f4d" stroke-width="4" stroke-linecap="round"')+path('M0 18L188 18 166 164q-2 8-10 8H32q-8 0-10-8z','url(#box)')+path('M0 18L14 2H174l14 16z','#a89a75')+path('M14 18Q24-4 48 2q14-16 36-6 22-14 40 2 22-8 32 4 14 2 18 16z','#d9ab52')+path('M28 14q12-14 26-2t26-4 26 2 28 0 24 6M44 6q14-8 24 4t30-6 32 4',e='stroke="#a87424" stroke-width="3" stroke-linecap="round"')+path('M0 18H188l-4 24H4z','#fbf4e0','opacity=".55"')+'<circle cx="94" cy="104" r="34" fill="#0b5c4a"/>'+path('M72 108q11-15 22 0t22 0M72 94q11-15 22 0t22 0',e='stroke="#f3ead2" stroke-width="5" stroke-linecap="round"'))
s2=rect(0,0,390,844,'url(#dk)')
for k in range(24):
    x=k*17+R.uniform(-5,5);s2+=path(f'M{x:.0f} 0c{R.randint(-9,9)} 280 {R.randint(-9,9)} 560 {R.randint(-5,5)} 844',e=f'stroke="#24150b" stroke-width="{R.uniform(1,3):.1f}" opacity="{R.uniform(.25,.55):.2f}"')
s2+=rect(0,0,390,844,'url(#lp)')
s2+=f'<g transform="rotate(-3 60 0)">'+rect(-76,-196,262,234,'#000','opacity=".5" filter="url(#soft2)"')+rect(-64,-206,262,234,'#efe7cf')+rect(-64,-34,262,22,'#d9a400')+path('M8 2h150M8 15h104',e='stroke="#8d8871" stroke-width="4"')+'</g>'
s2+='<circle cx="338" cy="-150" r="212" fill="#000" opacity=".55" filter="url(#soft)"/><circle cx="360" cy="-180" r="206" fill="#d7cdb4"/><circle cx="360" cy="-180" r="206" fill="none" stroke="#f6f0dd" stroke-width="5"/><circle cx="360" cy="-180" r="184" fill="#2c190c"/><path d="M250-32q90 50 176-8" stroke="#8a5c36" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>'
phone=s2
own=lambda t:re.sub(r'(\d+\.\d)\d+',r'\1',t.replace('url(#','url(#or-').replace(' id="',' id="or-'))
print('// Made by tools/office-scene.py. Change the drawing there.')
for name,part in dict(defs=d,desk=desk,right=s,glow=deskr,lamp=lampback,cables=cables,front=f,mug=mug,box=box,phone=phone).items():print('export const '+name+'='+json.dumps(own(part)))
