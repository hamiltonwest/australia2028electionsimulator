s=open('slant.py').read();exec(s[:s.index("open('slant.html'")])
CSS+='<link rel=stylesheet href="node_modules/@fontsource/bebas-neue/index.css">'
def num(n,run,cx,cy):
 return f'''<div style="left:{cx-50}px;top:{cy-13}px;width:100px;text-align:center;font:24px/26px 'Bebas Neue';letter-spacing:1.5px;text-indent:1.5px;color:#8a5f14;text-shadow:0 1px 0 #fff8dc,0 -.5px 0 #5a3c08;white-space:nowrap">{n:02d}<span style="opacity:.85;margin:0 1px">/</span>{run}</div>'''
def bold(c):
 a='font-family:Playball;';k=c.count(a);assert k>=2,k
 return c.replace(a,a+'-webkit-text-stroke:.8px #fff;').replace('font-size:15px;font-weight:700;color:#ffe9b0','font-size:15.5px;font-weight:700;color:#ffedbd')
end='<div class="gloss"></div></div>'
def put(card,x):
 i=card.rindex(end);return card[:i]+x+card[i:]
fr={'H':put(bold(B1),num(19,50,200,436)),'R':put(bold(FR.replace('right:20px;top:166px','right:20px;top:158px')),num(26,50,200,224)),'L':put(globals()['card'](C),num(15,25,200,536))}
fx=lambda b,n:b.replace(f'>{n} of 3<',f'>Card {n} of 3<')
bk={'h':fx(BH,1),'r':fx(BR,2),'l':fx(P3,3)}
assert all('Card' in b for b in bk.values())
lock=lambda x,y,z,c='#231703':f'<svg viewBox="0 0 24 24" style="left:{x}px;top:{y}px;width:{z}px;height:{z}px"><rect x="4" y="11" width="16" height="11" rx="2.500" fill="{c}"/><path d="M8 11V7a4 4 0 0 1 7.700-1.500" fill="none" stroke="{c}" stroke-width="2.600" stroke-linecap="round"/></svg>'.replace('2.500','2.5').replace('7.700-1.500','7.7-1.5').replace('2.600','2.6')
badge=lambda cx,cy:f'<div style="left:{cx-11}px;top:{cy-11}px;width:22px;height:22px;border-radius:50%;background:linear-gradient(135deg,#f8e6ad,#c79a45);box-shadow:0 0 0 1.5px #2a1b06,0 1px 3px #000a"></div>'+lock(cx-7,cy-7.5,14)
def unl(b,xs,line):
 assert b.count('top:458px')==len(xs)
 b=b.replace('left:24px;top:22px;width:352px','left:24px;top:15px;width:352px').replace('top:458px','top:463px').replace('top:524px','top:527px')
 h=f'<div style="left:0;top:435px;width:400px;text-align:center;font:17px/20px Gloock;color:#ffe9b0;text-shadow:0 1px 2px #0009">{line}</div>'
 return put(b,h+''.join(badge(x,464) for x in xs))
bk={'h':unl(bk['h'],[190,376],'Leaders Unlocked'),'r':unl(bk['r'],[190,376],'Leaders Unlocked'),'l':unl(bk['l'],[132,255,378],'Leaders Unlocked')}

open('num.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'+''.join(f'<div class="wrap" id="{k}{k}">{v}</div>' for k,v in {**fr,**bk}.items()))
