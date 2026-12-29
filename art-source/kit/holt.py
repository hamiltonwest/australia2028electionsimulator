exec(open('classic.py').read().split("if __name__")[0])
CSS+='<link rel=stylesheet href="node_modules/@fontsource/barlow-condensed/700-italic.css"><link rel=stylesheet href="node_modules/@fontsource/barlow-condensed/600-italic.css">'
INK='#17130f';RED='#c4161f';BLUE='#17408c'
BG=dict(sun=('#f7cf1e','#f0bd10'),sea=('#58bfc4','#37a3ad'),coral=('#f58a52','#ea6c36'))
wave=lambda y,c,w=6:f'<path d="M-6 {y}q11-13 22 0t22 0 22 0 22 0 22 0" fill="none" stroke="{c}" stroke-width="{w}"/>'
def front(bg='sun'):
 c=BG[bg];red=RED if bg!='coral' else '#8f0d16'
 k=74/148;bx,by=26+9,26+(92-120*k)/2
 blk=lambda P,c,d=2.6:'<path d="M'+'L'.join(f'{bx+x*k+d*.5:.1f} {by+y*k+d*.4:.1f}' for x,y in P)+f'Z" fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round"/>'
 badge=f'<rect x="26" y="26" width="92" height="92" fill="{BLUE}" stroke="{INK}" stroke-width="2"/>'+blk([(27,4),(85,4),(78,38),(20,38)],RED)+blk([(89,47),(144,47),(137,81),(80,81)],'#4fa3dc')+f'<image href="lib-crisp.png" x="{bx}" y="{by}" width="74" height="60"/>'
 fw=172;fh=fw*FG[1]/FG[0];hw=546
 pic=f'''<div class="a" style="inset:0;background:linear-gradient({c[0]},{c[1]})"></div>
 <img src="holt-fig.png" style="left:{372-fw-7}px;top:104px;width:{fw}px;height:{fh:.1f}px;filter:drop-shadow(1.5px 1px 0 #0003)">
 <img src="holt-head.png" style="left:-153px;top:{532-hw*HD[1]/HD[0]+4:.1f}px;width:{hw}px;filter:drop-shadow(2px 1px 0 #0004)">'''
 return f'''<div class="c r" style="background:#f8f2e0">{box(14,14,372,532,'overflow:hidden;border-radius:3px',pic)}{S(badge)}
 {T(128,25,250,'Harold Holt',39,AS,red,'left','line-height:42px;letter-spacing:.2px')}{T(129,70,250,'<i style="font-weight:600">17th</i> Prime Minister',26,BC,INK,'left','font-weight:700;line-height:30px;letter-spacing:.2px')}
 <img src="{L}sig-harold-holt_black.png" style="left:250px;top:478px;width:126px;height:{126*356/853:.1f}px;transform:rotate(-8deg)">{paper(.3,.06)}</div>'''
def back():
 ic=[('<circle cx="0" cy="0" r="21" fill="#f7cf1e" stroke="{I}" stroke-width="2.4"/><text y="11" font-family="Alfa Slab One" font-size="31" text-anchor="middle" fill="{I}">$</text>','Pounds to Dollars','February 1966'),
  ('<path d="M-11-23H11V2H-11Z" fill="#7cc3e6" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-5.5-12.5l4 4.500 7.500-9" fill="none" stroke="{I}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 4H20V22H-20Z" fill="#fffaf0" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-24-3H24V5H-24Z" fill="{R}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/>','1966 Election','Won 82 of 124'),
  ('<path d="M-22-19H22V9H0L-9 20V9H-22Z" fill="{R}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><text y="3" font-family="Alfa Slab One" font-size="17" text-anchor="middle" fill="#fffaf0">Yes</text>','1967 Referendum','9 in 10 Said Yes')]
 X0,W0=26,348;cw=(W0-16)/3
 pan=''.join(box(X0+i*(cw+8),362,cw,92,f'background:#fbf3dc;border:1.8px solid {INK};border-radius:3px')+S(f'<g transform="translate({X0+i*(cw+8)+cw/2} 389) scale(.92)">'+g.replace('{I}',INK).replace('{R}',RED)+'</g>')+T(X0+i*(cw+8),412,cw,t,15.4,BC,RED,'center','font-weight:700;line-height:20px')+T(X0+i*(cw+8),430,cw,s,15.6,BC,INK,'center','font-weight:600;line-height:19px') for i,(g,t,s) in enumerate(ic))
 rows=(('Born','5 August 1908'),('Birthplace','Stanmore, Sydney'),('Trade','Solicitor'),('Seat','Higgins, Victoria'),('As PM','January 1966 to December 1967'))
 r=''.join(T(X0,113+i*24,90,a,18.5,BC,RED,'left','font-weight:700;line-height:22px')+T(X0+92,113+i*24,256,b,18.5,BC,INK,'left','font-weight:600;line-height:22px') for i,(a,b) in enumerate(rows))
 return f'''<div class="c r" style="background:#ece1c3">{S(f'<rect x="12" y="12" width="376" height="536" rx="5" fill="none" stroke="{INK}" stroke-width="2"/><path d="M13 17q0-4 4-4H383q4 0 4 4V101H13Z" fill="#f7cf1e"/><path d="M13 101H387" stroke="{INK}" stroke-width="2"/>')}
 {T(X0,21,348,'Harold Holt',42,AS,RED,'left','line-height:46px')}{T(X0+1,68,348,'17th Prime Minister, Liberal',21,BC,INK,'left','font-weight:700;line-height:25px')}{r}{box(X0,241,W0,2,f'background:{INK}')}
 {T(X0,250,W0,'Menzies’ Treasurer and chosen successor. A keen spear fisherman, he swam out at Cheviot Beach in December 1967 and was never seen again.',19,BC,INK,'left','white-space:normal;font-weight:500;line-height:23px;text-wrap:pretty')}{T(X0,330,200,'His 692 Days as PM',21,BC,RED,'left','font-weight:700;line-height:25px')}{pan}
 {box(X0,464,W0,50,f'background:{INK};border-radius:3px')}{box(X0+6,469,40,40,'overflow:hidden;border-radius:2px;background:#f7cf1e',f'<img src="holt-head.png" style="width:92px;left:-27px;top:-1px">')}{T(X0+58,466,200,'Leader Unlocked',17,BC,'#f7cf1e','left','font-weight:700;line-height:21px')}{T(X0+58,486,220,'Harold Holt',22,BC,'#fffaf0','left','font-weight:700;line-height:25px')}{lock(X0+W0-26,489,'#f7cf1e',INK,14)}
 {T(X0,520,170,'Vault Legends',16.5,BC,INK,'left','font-weight:600;line-height:22px')}{T(X0+W0-180,520,180,'Facsimile signature',16.5,BC,INK,'right','font-weight:600;line-height:22px')}{paper(.45,.12)}</div>'''
from PIL import Image as _I
FG=_I.open('holt-fig.png').size;HD=_I.open('holt-head.png').size
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 sh='<div class="sheet" id="%s" style="grid-template-columns:repeat(2,400px);width:900px">'
 open('holt.html','w').write(h+sh%'a'+front('sun')+back()+'</div>'+sh%'b'+front('sea')+front('coral')+'</div>')
 open('pholt.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}</style><div class="w" id="front" style="width:400px;height:560px">'+front('sun')+'</div><div class="w" id="back" style="width:400px;height:560px">'+back()+'</div>')
