exec(open("textured.py").read());D="#231c14"
tx_front=lambda c:(lambda i:c[:i]+tex('linen',.24)+c[i:])(c.index('</svg>')+6)
ribg=rib[:rib.index('<div class="wm"')].replace('Dual Signature','Dismissal Relic')
rbat=lambda y:f'<div style="left:0;top:{y-272}px;width:400px;height:560px">{ribg}</div>'
# x, y of the piece's top left corner in the letter, css px per letter px, tilt, name
PIECE={'1':(166,306,.80,-1.2,'The opening lines'),'2':(512,916,.88,1.1,'Sir John Kerr’s signature'),'3':(398,16,.84,-.9,'The letterhead and date')}
WX,WY,WW,WH=28,232,344,202
def window(k):
 x,y,z,r,_=PIECE[k]
 return f'''<div style="left:{WX-7}px;top:{WY-7}px;width:{WW+14}px;height:{WH+14}px;border-radius:7px;background:linear-gradient(125deg,#c79a45,#fbeebf 18%,#b98d3c 38%,#f8e6ad 60%,#b0832f 80%,#fbeebf);box-shadow:0 2px 4px #0008"></div>
<div class="WIN" style="left:{WX}px;top:{WY}px;width:{WW}px;height:{WH}px;border-radius:3px;overflow:hidden;background:#d9cdb0">
<div class="a" style="left:0;top:0;width:{WW}px;height:{WH}px;overflow:hidden"><img src="letter2.jpg" style="width:{980*z:.0f}px;left:{-x*z:.1f}px;top:{-y*z:.1f}px;transform:rotate({r}deg);transform-origin:{(x+WW/z/2)*z:.0f}px {(y+WH/z/2)*z:.0f}px"></div>
<div class="a" style="inset:0;background:linear-gradient(120deg,#fbf0d6,#f7e8c8 60%,#efdcb4);mix-blend-mode:multiply"></div>{tex('fibre',.3,WW,WH,'position:absolute;')}
<div class="a" style="inset:0;background:linear-gradient(92deg,#0000 61.6%,#5b3c1326 62%,#fff6 62.5%,#0000 63.2%)"></div>
<div class="a" style="inset:0;border-radius:3px;box-shadow:inset 0 0 0 1.5px #8d7a52,inset 3px 5px 0 #e9dfc8,inset 3.6px 6px 0 #a89a76,inset 6px 10px 12px -2px #000a,inset -2px -2px 5px #0005"></div></div>'''
def gfront(k):
 return f'''<div class="card" style="background:#9c1220"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{shade}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>{band('M0 0H400V452Q200 478 0 452Z')}<ellipse cx="280" cy="140" rx="160" ry="66" fill="url(#dk)"/><path d="M0 452Q200 478 400 452" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0 462Q200 488 400 462" fill="none" stroke="#b98d3c" stroke-width=".9"/></svg>{frame(6,12,1.8)}
{window(k)}
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px;filter:drop-shadow(0 3px 5px #0008)"><radialGradient id="mg" cy=".35"><stop offset="0" stop-color="#7d6a4e"/><stop offset="1" stop-color="#2a1f16"/></radialGradient><ellipse cx="92" cy="153" rx="61" ry="76" fill="url(#gold)"/><ellipse cx="92" cy="153" rx="56" ry="71" fill="url(#mg)"/></svg>
<div style="inset:0;clip-path:ellipse(56px 71px at 92px 153px)">{img('gough.png','width:126px;left:28px;top:78px')}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><ellipse cx="92" cy="153" rx="56" ry="71" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/></svg>
<div style="left:166px;top:108px;width:220px;color:#fff;text-shadow:0 1px 2px #3a030a"><div style="font-family:Playball;font-size:33px;line-height:36px;-webkit-text-stroke:.8px #fff;white-space:nowrap">Gough Whitlam</div><div style="font-size:16.5px;font-weight:700;color:#ffedbd;line-height:21px">21st Prime Minister</div></div>{wm(166+40-7,182,82,'#fff')}
{rbat(43)}
<div style="left:0;width:400px;top:481px;text-align:center;font-size:17px;font-weight:700;color:#33291b;line-height:21px">A Piece of the Dismissal Letter</div>
{num(11,75,200,524)}<div class="gloss"></div></div>'''
NX=[('16 October 1975','The Senate holds up supply'),('11 November 1975','Kerr dismisses Whitlam'),('13 December 1975','Fraser wins the election')]
def gback(k):
 x,y,z,r,nm=PIECE[k];m=78/980
 b=(t(0,62,352,'The Dismissal',26,GL,D)+'<div style="left:126px;top:98px;width:100px;height:2px;background:#9c1220"></div>'+''.join(ln(108+56*i,*q)+hr(158+56*i) for i,q in enumerate(NX))
  +f'<div style="left:26px;top:284px;width:78px;height:112px;background:#fff;box-shadow:0 1px 4px #0006;overflow:hidden">{img("letter.jpg","width:78px;left:0;top:0")}<div class="a" style="inset:0;background:#f2e4c3;mix-blend-mode:multiply"></div></div><div style="left:{26+x*m-1.5:.1f}px;top:{284+y*m-1.5:.1f}px;width:{WW/z*m+3:.1f}px;height:{WH/z*m+3:.1f}px;border:2px solid #9c1220;border-radius:2px;box-shadow:0 0 0 1px #fff8"></div>'
  +t(116,284,90,'Your Piece',18,GL,RD,'left')+f'<div style="left:116px;top:308px;width:86px;font-size:15px;line-height:18px;font-weight:600;color:#33291b">{nm}</div>').replace('<div style="','<div class="a" style="')
 r0=rec[:rec.index('<div class="a" style="left:0px;top:62px')]+b+sealx(270,347,57).replace('<svg ','<svg class="a" ',1)+'</div>'
 r0=r0.replace('Dual Signature','Dismissal Relic')
 h=f'''<div class="card" style="background:#9c1220">{base(band('M0 0H400V560H0Z'))}{r0}{chip(94,458,212,img('gough.png','width:46px;left:-1px;top:0'),'Gough Whitlam',GL,18)}{t(22,524,220,'Replica letter',14.5,SS,Y,'left','font-weight:600')}{t(208,524,170,f'Piece {k} of 3',14.5,SS,Y,'right','font-weight:600')}{end}'''
 return tx_back(unl(h,[304],'Leader Unlocked'))
G={**{'f'+k:tx_front(gfront(k)) for k in PIECE},**{'b'+k:gback(k) for k in PIECE}}
def letter(k,pad=12):
 x,y,z,r,_=PIECE[k];w,h=WW+2*pad,WH+2*pad;X=x*z-pad;Y=y*z-pad
 return f'''<div id="l{k}" style="position:relative;width:{w}px;height:{h}px;overflow:hidden;background:#fff"><img src="letter2.jpg" style="width:{980*z:.0f}px;left:{-X:.1f}px;top:{-Y:.1f}px;transform:rotate({r}deg);transform-origin:{(x+WW/z/2)*z:.0f}px {(y+WH/z/2)*z:.0f}px"><div class="a" style="position:absolute;inset:0;background:linear-gradient(120deg,#fbf0d6,#f7e8c8 60%,#efdcb4);mix-blend-mode:multiply"></div>{tex('fibre',.3,w,h,'position:absolute;')}<div style="position:absolute;inset:0;background:linear-gradient(92deg,#0000 61.6%,#5b3c1326 62%,#fff6 62.5%,#0000 63.2%)"></div></div>'''
if __name__=='__main__':open('gough.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'+''.join(f'<div class="wrap" id="{k}">{v}</div>' for k,v in G.items()))
