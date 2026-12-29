exec(open("holt.py").read().split("\nif __name__")[0])
BG.update(sky=('#6cc4e8','#3fa4d2'),green=('#8ccf7a','#5bb05a'),gold=('#f7cf1e','#f0bd10'))
def lib(x,y):
 k=74/148;bx,by=x+9,y+(92-120*k)/2
 blk=lambda P,c,d=2.6:'<path d="M'+'L'.join(f'{bx+a*k+d*.5:.1f} {by+b*k+d*.4:.1f}' for a,b in P)+f'Z" fill="{c}" stroke="{c}" stroke-width="2" stroke-linejoin="round"/>'
 return f'<rect x="{x}" y="{y}" width="92" height="92" fill="{BLUE}" stroke="{INK}" stroke-width="2"/>'+blk([(27,4),(85,4),(78,38),(20,38)],RED)+blk([(89,47),(144,47),(137,81),(80,81)],'#4fa3dc')+f'<image href="lib-crisp.png" x="{bx}" y="{by}" width="74" height="60"/>'
GH=_I.open('gorton-head.png').size;GF=_I.open('gorton-fig5.png').size
def gfront(bg='sky'):
 c=BG[bg];k=.685;hw=474*k;hh=hw*GH[1]/GH[0];fw=119;fh=fw*GF[1]/GF[0]
 pic=f'''<div class="a" style="inset:0;background:linear-gradient({c[0]},{c[1]})"></div>
 <img src="gorton-fig5.png" style="left:6px;top:91px;width:{fw:.1f}px;filter:drop-shadow(1.5px 1px 0 #0003)">
 <img src="gorton-head.png" style="left:{373-hw:.1f}px;top:{533-hh:.1f}px;width:{hw:.1f}px;filter:drop-shadow(-2px 1px 0 #0004)">'''
 return f'''<div class="c r" style="background:#f8f2e0">{box(14,14,372,532,'overflow:hidden;border-radius:3px',pic)}{S(lib(282,26))}
 {T(24,27,250,'John Gorton',35.5,AS,RED,'left','line-height:42px')}{T(25,70,250,'<i style="font-weight:600">19th</i> Prime Minister',26,BC,INK,'left','font-weight:700;line-height:30px;letter-spacing:.2px')}
 <img src="{L}sig-john-gorton_black.png" style="left:256px;top:124px;width:112px;height:{112*621/960:.1f}px;transform:rotate(-3deg)">{paper(.3,.06)}</div>'''
def gback(bg='sky'):
 c=BG[bg][0]
 ic=[('<path d="M-11-23H11V2H-11Z" fill="#7cc3e6" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-5.5-12.5l4 4.5 7.5-9" fill="none" stroke="{I}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20 4H20V22H-20Z" fill="#fffaf0" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-24-3H24V5H-24Z" fill="{R}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/>','1969 Election','Won 66 of 125'),
  ('<path d="M-22-6H22V21H-22Z" fill="#fffaf0" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><g transform="rotate(-9 -22 -8)"><path d="M-22-18H22V-8H-22Z" fill="{I}" stroke="{I}" stroke-width="2.4" stroke-linejoin="round"/><path d="M-15-17h7l-5 8h-7ZM-1-17h7l-5 8h-7ZM13-17h7l-5 8h-7Z" fill="#fffaf0"/></g><path d="M-5 1L8 7.5-5 14Z" fill="{R}" stroke="{I}" stroke-width="2" stroke-linejoin="round"/>','Film Industry','Funded in 1970'),
  ('<circle r="21" fill="{R}" stroke="{I}" stroke-width="2.4"/><path d="M-11-6H11M-11 6H11" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/>','Final Vote','Tied 33 All')]
 X0,W0=26,348;cw=(W0-16)/3
 pan=''.join(box(X0+i*(cw+8),362,cw,92,f'background:#fbf3dc;border:1.8px solid {INK};border-radius:3px')+S(f'<g transform="translate({X0+i*(cw+8)+cw/2} 389) scale(.92)">'+g.replace('{I}',INK).replace('{R}',RED)+'</g>')+T(X0+i*(cw+8),412,cw,t,15.4,BC,RED,'center','font-weight:700;line-height:20px')+T(X0+i*(cw+8),430,cw,s,15.6,BC,INK,'center','font-weight:600;line-height:19px') for i,(g,t,s) in enumerate(ic))
 rows=(('Born','9 September 1911'),('Birthplace','Melbourne or Wellington'),('Trade','Orchardist and fighter pilot'),('Seat','Higgins, Victoria'),('As PM','January 1968 to March 1971'))
 r=''.join(T(X0,113+i*24,90,a,18.5,BC,RED,'left','font-weight:700;line-height:22px')+T(X0+92,113+i*24,256,b,18.5,BC,INK,'left','font-weight:600;line-height:22px') for i,(a,b) in enumerate(rows))
 return f'''<div class="c r" style="background:#ece1c3">{S(f'<rect x="12" y="12" width="376" height="536" rx="5" fill="none" stroke="{INK}" stroke-width="2"/><path d="M13 17q0-4 4-4H383q4 0 4 4V101H13Z" fill="{c}"/><path d="M13 101H387" stroke="{INK}" stroke-width="2"/>')}
 {T(X0,21,348,'John Gorton',42,AS,RED,'left','line-height:46px')}{T(X0+1,68,348,'19th Prime Minister, Liberal',21,BC,INK,'left','font-weight:700;line-height:25px')}{r}{box(X0,241,W0,2,f'background:{INK}')}
 {T(X0,250,W0,'The only senator to become Prime Minister. When his party room tied on his leadership, he used his casting vote against himself and lost the job.',19,BC,INK,'left','white-space:normal;font-weight:500;line-height:23px;text-wrap:pretty')}{T(X0,330,240,'His 1,155 Days as PM',21,BC,RED,'left','font-weight:700;line-height:25px')}{pan}
 {box(X0,464,W0,50,f'background:{INK};border-radius:3px')}{box(X0+6,469,40,40,f'overflow:hidden;border-radius:2px;background:{c}',f'<img src="gorton-head.png" style="width:54px;left:-13px;top:-2px">')}{T(X0+58,466,200,'Leader Unlocked',17,BC,'#f7cf1e','left','font-weight:700;line-height:21px')}{T(X0+58,486,220,'John Gorton',22,BC,'#fffaf0','left','font-weight:700;line-height:25px')}{lock(X0+W0-26,489,'#f7cf1e',INK,14)}
 {T(X0,520,170,'Vault Legends',16.5,BC,INK,'left','font-weight:600;line-height:22px')}{T(X0+W0-180,520,180,'Facsimile signature',16.5,BC,INK,'right','font-weight:600;line-height:22px')}{paper(.45,.12)}</div>'''
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG;sh='<div class="sheet" id="%s" style="grid-template-columns:repeat(2,400px);width:900px">'
 open('gorton.html','w').write(h+sh%'a'+gfront()+gback()+'</div>'+sh%'b'+gfront('green')+gfront('coral')+'</div>')
 open('pgorton.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}</style>'+''.join(f'<div class="w" id="{i}" style="width:400px;height:560px">{x}</div>' for i,x in (('front',gfront()),('back',gback()))))
