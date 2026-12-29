import base64,math
from stamp import *
U=lambda f:'data:image/'+('png' if f.endswith('png') else 'jpeg')+';base64,'+base64.b64encode(open(f,'rb').read()).decode()
TX=lambda x,y,s,t,c='#1b2230',a='middle',f='Saira Condensed',w=600,e='':f'<text x="{x}" y="{y}" font-family="{f}" font-weight="{w}" font-size="{s}" fill="{c}" text-anchor="{a}" {e}>{t}</text>'
JACK='<g><rect width="60" height="30" fill="#012169"/><path d="M0 0L60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0L30 15M60 30L30 15" stroke="#e4002b" stroke-width="2.4" transform="translate(-.6 .9)"/><path d="M60 0L30 15M0 30L30 15" stroke="#e4002b" stroke-width="2.4" transform="translate(-.6 -.9)"/><path d="M30 0V30M0 15H60" stroke="#fff" stroke-width="10"/><path d="M30 0V30M0 15H60" stroke="#e4002b" stroke-width="6"/></g>'
def star(x,y,r,n=7,k=.45):
 p=[(x+(r if i%2==0 else r*k)*math.sin(math.pi*i/n),y-(r if i%2==0 else r*k)*math.cos(math.pi*i/n)) for i in range(2*n)];return 'M'+'L'.join(f'{a:.1f} {b:.1f}' for a,b in p)+'Z'
# --- birds, used on two emblems and two flags. drawn round 0,0
SHR='''<path d="M0 -21C5 -21 7.500 -17 6.500 -12.500C12 -20 26 -29 44 -31C40 -27 40 -25 42 -23C37 -22 35 -19 36 -16C31 -16 28 -13 28 -10C23 -10 20 -7 19 -4C15 -4 12 -2 10 2L7 14L11 24H-11L-7 14L-10 2C-12 -2 -15 -4 -19 -4C-20 -7 -23 -10 -28 -10C-28 -13 -31 -16 -36 -16C-35 -19 -37 -22 -42 -23C-40 -25 -40 -27 -44 -31C-26 -29 -12 -20 -6.500 -12.500C-7.500 -17 -5 -21 0 -21Z" fill="{a}"/><path d="M0 -9C5 -9 7 -4 6 3L4 12H-4L-6 3C-7 -4 -5 -9 0 -9ZM12 -13C19 -19 26 -23 33 -25C29 -20 24 -16 17 -12ZM-12 -13C-19 -19 -26 -23 -33 -25C-29 -20 -24 -16 -17 -12Z" fill="{b}"/><circle cy="-23" r="7" fill="{a}"/><path d="M-5 -26.500L-17 -24L-5 -20.500Z" fill="{b}"/><circle cx="-2" cy="-25" r="1.400" fill="#d8232a"/>'''.replace('.500','.5').replace('.400','.4')
SWN='''<path d="M-34 8C-30 -6 -14 -13 2 -9C10 -7 15 -4 18 -6C22 -10 14 -17 14 -25C14 -33 21 -37 27 -35C31 -34 33 -31 33 -28L41 -24L32 -23C28 -24 24 -26 23 -22C22 -16 31 -10 30 1C29 14 14 21 -4 21C-20 21 -31 17 -34 8Z" fill="{a}"/><path d="M-26 6C-18 -3 -4 -5 9 1C3 0 -2 3 -5 7C-1 6 4 7 8 9C0 14 -16 14 -26 6Z" fill="{b}"/><path d="M33 -28L41 -24L32 -23Z" fill="{c}"/><circle cx="27" cy="-30" r="1.300" fill="{b}"/>'''.replace('.300','.3')
disc=lambda c:f'<circle r="25" fill="{c}"/>'
BADGE=dict(
 NSW=disc('#fff')+'<path d="M-25 0H25M0 -25V25" stroke="#d8232a" stroke-width="10"/>'+''.join(f'<path d="{star(x,y,4.6,8,.5)}" fill="#f7c600"/>' for x,y in((0,-17),(0,17),(-17,0),(17,0)))+'<circle r="4.500" fill="#f7c600"/>'.replace('.500','.5'),
 VIC=''.join(f'<path d="{star(x,y,r,7)}" fill="#fff"/>' for x,y,r in((0,40,9),(-19,14,8),(0,-8,8),(17,6,7),(9,20,4)))+'<path d="M-13 -24L-15 -38L-7 -31L0 -41L7 -31L15 -38L13 -24Z" fill="#f2c230" stroke="#b3262d" stroke-width="2"/>',
 QLD=disc('#fff')+'<path d="M0 0L-9 -23H9ZM0 0L-9 23H9ZM0 0L-23 -9V9ZM0 0L23 -9V9Z" fill="#2f7fc6"/><path d="M-6 4L-7 -4L-3 -1L0 -6L3 -1L7 -4L6 4Z" fill="#c8202f" stroke="#f2c230"/>',
 SA=disc('#f7c600')+'<g transform="translate(0 2) scale(.5)">'+SHR.format(a='#111',b='#fff')+'</g>',
 WA=disc('#f7c600')+'<g transform="translate(0 4) scale(.54)">'+SWN.format(a='#111',b='#3a3a3a',c='#c8202f')+'</g>')
# --- emblem pictures. one template: a disc of radius 38, a picture 156 wide, everything standing on y=0
def bridge(o):
 A=lambda x,h,w:-h*(1-(x/w)**2)
 h=''.join(f'M{x} {A(x,52,62)-8:.1f}V-12' for x in range(-54,55,9))
 return f'<g fill="none" stroke-linejoin="round"><g stroke="{o}"><path d="M-64 -8Q0 -118 64 -8" stroke-width="9"/><path d="M-78 -11H78" stroke-width="10"/></g><g stroke="#fff"><path d="{h}" stroke-width="1.5"/><path d="M-64 -8Q0 -118 64 -8" stroke-width="4.5"/><path d="M-58 -7Q0 -92 58 -7" stroke-width="2.4"/><path d="M-78 -11H78" stroke-width="5"/></g></g><path d="M-70 0V-31H-58V0ZM58 0V-31H70V0Z" fill="#fff" stroke="{o}" stroke-width="2.4"/><path d="M-28 0C-26 -13 -19 -20 -10 -23C-11 -14 -9 -7 -5 0ZM-8 0C-7 -16 2 -26 12 -29C10 -18 12 -8 17 0ZM14 0C16 -10 22 -17 30 -19C28 -12 30 -5 33 0Z" fill="#fff" stroke="{o}" stroke-width="2.4" stroke-linejoin="round"/>'
def parl(o):
 G='M-46 -36L0 -58L46 -36V-31H-46ZM-50 -7H50V-3.5H-50ZM-56 -3.5H56V0H-56ZM-78 -23H-50V0H-78ZM50 -23H78V0H50Z'
 return f'<path d="M-46 -36L0 -58L46 -36V-3H-46ZM-78 -23H78V0H-78Z" fill="{o}" stroke="{o}" stroke-width="5" stroke-linejoin="round"/><path d="{G}" fill="#fff"/><path d="M-32 -37L0 -52L32 -37Z" fill="{o}" opacity=".55"/>'+''.join(f'<path d="M{x-3} -29H{x+3}V-8H{x-3}Z" fill="#fff"/>' for x in(-41,-29.3,-17.6,-5.9,5.9,17.6,29.3,41))+f'<path d="M-72 -18V-5M-64 -18V-5M-56 -18V-5M72 -18V-5M64 -18V-5M56 -18V-5" stroke="{o}" stroke-width="3"/>'
def palms(o):
 P=lambda x,s:f'<g transform="translate({x} 0) scale({s} 1.02)"><path d="M-2 0C0 -14 4 -26 9 -38L13 -36C8 -25 5 -13 5 0Z" fill="#fff" stroke="{o}" stroke-width="2.4" stroke-linejoin="round"/><path d="M11 -37C2 -47 -11 -46 -17 -36C-8 -39 0 -38 6 -34C-2 -34 -9 -28 -10 -19C-4 -27 3 -31 10 -33C14 -31 22 -26 25 -17C28 -27 21 -33 15 -35C22 -38 30 -36 36 -29C35 -42 21 -47 11 -37Z" fill="#fff" stroke="{o}" stroke-width="2.4" stroke-linejoin="round"/></g>'
 return P(-60,.98)+P(60,-.98)
shrike=lambda o:'<g transform="translate(0 -28) scale(1.72 1.3)" style="filter:drop-shadow(0 0 .7px #fff) drop-shadow(0 0 .7px #fff)">'+SHR.format(a='#14161c',b='#fff')+'</g>'
swan=lambda o:'<path d="M-78 -2Q-65 -10 -52 -2T-26 -2T0 -2T26 -2T52 -2T78 -2" fill="none" stroke="#fff" stroke-width="3.6"/><g transform="translate(5 -24) scale(-1.36 1.12)" style="filter:drop-shadow(0 0 .7px #fff) drop-shadow(0 0 .7px #fff)">'+SWN.format(a='#14161c',b='#fff',c='#d8232a')+'</g>'
def discs(c1,c2,o,rays):
 r=''.join(f'<path d="M{math.cos(a-.06)*41:.1f} {math.sin(a-.06)*41-26:.1f}L{math.cos(a)*(55 if i%2==0 else 49):.1f} {math.sin(a)*(55 if i%2==0 else 49)-26:.1f}L{math.cos(a+.06)*41:.1f} {math.sin(a+.06)*41-26:.1f}Z" fill="{c1}"/>' for i in range(15) for a in [math.pi*.93+math.pi*1.14*i/14])
 return r+f'<circle cy="-26" r="38" fill="{o}"/><circle cy="-26" r="36" fill="{c2}"/><circle cy="-26" r="31.5" fill="{c1}"/>'
ST=dict(
 NSW=dict(tc='#1f73b0',d1='#8fd0f5',d2='#3f9fd8',name='New South Wales',a='Macquarie',b='Street',font='Racing Sans One',fs=50.2,b1='#bfe6fb',b2='#3f9fd8',c='#2a86c4',d='#0c2f5c',k='#061a38',art=bridge,ac='#8fd0f5'),
 VIC=dict(tc='#1d3f86',d1='#7f9bd0',d2='#4a68a8',name='Victoria',a='Spring',b='Street',font='Yeseva One',fs=54.6,b1='#ffffff',b2='#a9b9cf',c='#1d3f86',d='#0b1f4d',k='#050f2b',art=parl,ac='#e4ebf5'),
 QLD=dict(tc='#8c1d3f',d1='#ffc53d',d2='#e79a1e',name='Queensland',a='George',b='Street',font='Shrikhand',fs=52.8,b1='#ffe39a',b2='#e79a1e',c='#8c1d3f',d='#520c23',k='#2c0512',art=palms,ac='#ffc53d'),
 SA=dict(tc='#b81f2e',d1='#ffc53d',d2='#e79a1e',name='South Australia',a='North',b='Terrace',font='Alfa Slab One',fs=51.3,b1='#ff9b8f',b2='#cf1f2e',c='#c22433',d='#14254f',k='#0a1430',art=shrike,ac='#f7c600'),
 WA=dict(tc='#8a6400',d1='#ffc53d',d2='#e79a1e',name='Western Australia',a='Harvest',b='Terrace',font='Bowlby One',fs=44.2,b1='#ffe98a',b2='#eeb000',c='#d99e00',d='#2b2412',k='#0f0c05',art=swan,ac='#f7c600'))
R=[('NSW','Kristina Keneally','Premier','2009–11','Heffron','Labor','NSW’s first female Premier.','031'),
('NSW','Mike Baird','Premier','2014–17','Manly','Liberal','Banned greyhound racing. Then unbanned it.','119'),
('NSW','Gladys Berejiklian','Premier','2017–21','Willoughby','Liberal','First woman to win a NSW election.','045'),
('NSW','Dominic Perrottet','Premier','2021–23','Epping','Liberal','Youngest NSW Premier, at 39.','207'),
('NSW','Chris Minns','Premier','Since 2023','Kogarah','Labor','Ended 12 years of the Coalition.','012'),
('NSW','John Barilaro','Deputy Premier','2016–21','Monaro','Nationals','Nearly split the Coalition over koalas.','166'),
('NSW','Matt Kean','Treasurer','2021–23','Hornsby','Liberal','Labor gave him the climate job.','083'),
('NSW','Dugald Saunders','Nationals Leader','2023–25','Dubbo','Nationals','From ABC radio to party leader.','241'),
('VIC','Jeff Kennett','Premier','1992–99','Burwood','Liberal','Closed schools. Opened a casino.','099'),
('VIC','Daniel Andrews','Premier','2014–23','Mulgrave','Labor','Three elections. Three wins.','003'),
('QLD','Campbell Newman','Premier','2012–15','Ashgrove','LNP','Won 78 of 89 seats. Lasted one term.','078'),
('QLD','Annastacia Palaszczuk','Premier','2015–23','Inala','Labor','Led Labor from seven seats to power.','132'),
('QLD','David Crisafulli','Premier','Since 2024','Broadwater','LNP','Ended nine years of Labor.','054'),
('SA','Steven Marshall','Premier','2018–22','Dunstan','Liberal','Ended 16 years of Labor.','190'),
('SA','Peter Malinauskas','Premier','Since 2022','Croydon','Labor','Brought Gather Round to Adelaide.','022'),
('WA','Mark McGowan','Premier','2017–23','Rockingham','Labor','Won 53 of 59 seats in 2021.','053'),
('WA','Roger Cook','Premier','Since 2023','Kwinana','Labor','Won in his own right in 2025.','148')]
W1='M28 24H372V436L200 470L28 436Z';W2='M21 17H379V441.500L200 477L21 441.500Z'.replace('.500','.5')
def defs(s,u):return f'''<defs><clipPath id="w{u}"><path d="{W1}"/></clipPath><linearGradient id="r{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{s['c']}"/><stop offset=".55" stop-color="{s['c']}"/><stop offset="1" stop-color="{s['d']}"/></linearGradient>
<linearGradient id="g{u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="{s['d']}" stop-opacity="0"/><stop offset=".5" stop-color="{s['d']}" stop-opacity=".9"/><stop offset="1" stop-color="{s['k']}"/></linearGradient>
<linearGradient id="t{u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".2" stop-color="{s['b1']}"/><stop offset=".52" stop-color="{s['b2']}"/><stop offset=".56" stop-color="{s['b1']}"/><stop offset=".9" stop-color="{s['b2']}"/></linearGradient>
<linearGradient id="j{u}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="{s['d']}"/><stop offset=".5" stop-color="{s['c'] if s['name'][0]!='W' else '#5a4710'}"/><stop offset="1" stop-color="{s['d']}"/></linearGradient>
<linearGradient id="o{u}" x1="0" y1="0" x2="0" y2="1"><stop offset=".15" stop-color="#fff3c4"/><stop offset=".55" stop-color="#d59d33"/><stop offset=".6" stop-color="#ffe9a6"/><stop offset=".95" stop-color="#b57a1b"/></linearGradient>
<linearGradient id="c{u}" x1="0" y1="0" x2="1" y2=".25"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset=".16" stop-color="#000" stop-opacity=".26"/><stop offset=".34" stop-color="#fff" stop-opacity=".14"/><stop offset=".52" stop-color="#000" stop-opacity=".22"/><stop offset=".7" stop-color="#fff" stop-opacity=".15"/><stop offset=".86" stop-color="#000" stop-opacity=".24"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient>
<radialGradient id="e{u}" cx=".5" cy=".4" r=".72"><stop offset=".55" stop-color="{s['k']}" stop-opacity="0"/><stop offset="1" stop-color="{s['k']}" stop-opacity=".8"/></radialGradient>
<filter id="b{u}" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.8"/></filter></defs>'''
def flag(S_,u,n):
 # the state's own flag, hanging in folds behind them
 return f'<image href="{U(f"pop/flag{n}.jpg")}" width="400" height="490" preserveAspectRatio="none"/><rect width="400" height="490" fill="url(#e{u})"/>'
def emblem(s,u,cy,k=1):
 # same recipe for every state: disc and picture, name in 33.5px capitals, gold second line between two stars
 K_=s['k'];F=f'font-family="{s["font"]}" text-anchor="middle"'
 L=f'<g {F} font-size="{s["fs"]}"><text y="2" stroke="{K_}" stroke-width="11" stroke-linejoin="round" fill="{K_}">{s["a"]}</text><text stroke="#fff" stroke-width="6.4" stroke-linejoin="round" fill="#fff">{s["a"]}</text><text stroke="{K_}" stroke-width="2.6" stroke-linejoin="round" fill="{K_}">{s["a"]}</text><text fill="url(#t{u})">{s["a"]}</text></g>'
 w=62 if s['b']=='Terrace' else 52
 G=f'<g font-family="Saira Condensed" font-weight="800" font-size="24" text-anchor="middle" letter-spacing="5"><text x="2.5" y="35" stroke="{K_}" stroke-width="6" stroke-linejoin="round" fill="{K_}">{s["b"]}</text><text x="2.5" y="33.5" fill="url(#o{u})">{s["b"]}</text></g>'+''.join(f'<path d="{star(x,26,5.5,5,.42)}" fill="#ffdf8a" stroke="{K_}" stroke-width="2.5" paint-order="stroke"/><path d="M{x+13*d} 26H{x+42*d}" stroke="#d9a441" stroke-width="2" stroke-linecap="round"/>' for x,d in((-w-9,-1),(w+9,1)))
 return f'<g transform="translate(200 {cy}) scale({k})"><g transform="translate(0 -31)" style="filter:drop-shadow(0 2px 3px #000a)">{discs(s["d1"],s["d2"],K_,1)}{s["art"](K_)}</g>{L}{G}</g>'
def base(s,u):return f'{defs(s,u)}<rect width="400" height="560" rx="9" fill="#fbfaf7"/><path d="{W2}" fill="none" stroke="url(#r{u})" stroke-width="2.4"/><path d="{W1}" fill="{s["d"]}"/>'
def foot(s,u,n,name,sub,num):
 L=len(name);fs=25 if L<16 else 23 if L<20 else 21
 X_=''.join(f'<path d="{star(x,y,r,7)}" fill="#fff" opacity=".9"/>' for x,y,r in((44,418,5),(56,405,3.6),(37,398,3),(62,424,2.4),(356,418,5),(344,405,3.6),(363,398,3),(338,424,2.4)))
 return f'''<path d="{W1}" fill="none" stroke="url(#r{u})" stroke-width="3"/><g clip-path="url(#w{u})">{X_}</g>
<path d="M66 441L200 446L334 441L346 459L334 477L200 494L66 477L54 459Z" fill="{s['k']}"/><path d="M68 444L200 449L332 444L342 459L332 474.500L200 491L68 474.500L58 459Z" fill="url(#o{u})"/><path d="M70 446.500L200 451.500L330 446.500L339 459L330 472.500L200 488.500L70 472.500L61 459Z" fill="#fff"/>
{TX(200,461+fs*.37,fs,name,s['d'],w=700)}
{TX(184,519,18.5,s['name'],s['tc'],'end',w=800,e='letter-spacing=".5"')}<path d="{star(200,512.6,7.5,7,.46)}" fill="url(#o{u})" stroke="#a8741c" stroke-width=".5"/>{TX(216,519,18.5,'State Heroes',s['tc'],'start',w=600,e='letter-spacing=".5"')}
{TX(24,547,18,f"SH–{n:02d}",s['tc'],'start',w=700)}{TX(200,546.500,15,sub,'#3a404a')}'''.replace('.500','.5').replace('.600','.6').replace('.400','.4')
def front(n,r):
 S_,name=r[0],r[1];s=ST[S_];u='f%d'%n;k=name.lower().replace(' ','-')
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{base(s,u)}<g clip-path="url(#w{u})">{flag(S_,u,n)}<g style="filter:drop-shadow(0 0 1px #fffa) drop-shadow(0 3px 9px #000a)"><image href="{U(f'pop/{k}-fg.png')}" width="400" height="560"/></g><rect x="20" y="262" width="360" height="215" fill="url(#g{u})"/></g>{emblem(s,u,394)}{foot(s,u,n,name,f'{n} of 17',r[-1])}</svg>{stamp(r[-1]+'/250',382,541)}</div>'''
def back(n,r):
 S_,name,role,yrs,seat,party,line,num=r;s=ST[S_];u='b%d'%n;rows=''
 for i,(a,b) in enumerate((('Role',role),('Years',yrs),('Seat',seat),('Party',party))):
  y=192+i*38;rows+=(f'<path d="M56 {y-24}H344" stroke="#fff" stroke-opacity=".22"/>' if i else '')+TX(56,y,17,a,s['ac'],'start')+TX(344,y,21,b,'#fff','end')
 w=line.split('. ')
 if len(w)==2:ls=[w[0]+'.',w[1]]
 else:
  z=line.split();h=min(range(1,len(z)),key=lambda i:abs(len(' '.join(z[:i]))-len(' '.join(z[i:]))));ls=[' '.join(z[:h]),' '.join(z[h:])]
 return f'''<div class="cc"><svg viewBox="0 0 400 560">{base(s,u)}<g clip-path="url(#w{u})">{flag(S_,u,n)}<rect width="400" height="490" fill="{s['k']}" opacity=".80"/></g>{emblem(s,u,120,.82)}{rows}{TX(200,360,20,ls[0],s['ac'],e='font-style="italic"')}{TX(200,384,20,ls[1],s['ac'],e='font-style="italic"')}{TX(200,424,15,'Leader Unlocked','#fff',e='opacity=".8"')}{foot(s,u,n,name,f'{n} of 17',num)}</svg>{stamp(num+'/250',382,541)}</div>'''
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in('saira-condensed/600.css','saira-condensed/700.css','saira-condensed/800.css','racing-sans-one/index.css','yeseva-one/index.css','shrikhand/index.css','alfa-slab-one/index.css','bowlby-one/index.css'))
def page(L,cols,f):open(f,'w').write('<!doctype html><meta charset=utf-8>'+F+STCSS+FOILF+f'<style>body{{margin:0;background:linear-gradient(#5a4d52,#2c2629);padding:28px;display:grid;grid-template-columns:repeat({cols},400px);gap:30px;width:max-content}}.cc{{position:relative;width:400px;height:560px;filter:drop-shadow(0 8px 12px #000a)}}.cc>*{{position:absolute}}.cc svg{{left:0;top:0;width:400px;height:560px}}</style>'+''.join(L))
import sys
if 'try' in sys.argv:page([front(i+1,R[i]) for i in(3,8,12,14,16)]+[back(i+1,R[i]) for i in(3,8,12,14,16)],5,'sttry.html')
else:
 page([front(i+1,r) for i,r in enumerate(R)],4,'stf.html');page([back(i+1,r) for i,r in enumerate(R)],4,'stb.html')
