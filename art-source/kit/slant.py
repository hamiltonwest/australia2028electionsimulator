s=open('stack.py').read();exec(s[:s.index("open('stack.html'")])
L1='M0 262 400 220';L2='M0 414 400 372'
def big(n,o,x,y,w,al,c='#0a2257',c2='#33291b',sh=''):
 return f'<div style="left:{x}px;top:{y}px;width:{w}px;text-align:{al};{sh}"><div style="font-family:Playball;font-size:32px;line-height:33px;color:{c};-webkit-text-stroke:.7px {c};white-space:nowrap">{n}</div><div style="font-size:17px;font-weight:700;color:{c2};line-height:21px;margin-top:1px">{o}</div></div>'
C=sv(ivory+'<rect width="400" height="560" fill="#f7f1e4" opacity=".45"/>'+bb('M0 0H400V72H0Z')+bb('M0 262 400 220V372L0 414Z')+'<linearGradient id="dm" x1="0" x2="1"><stop offset="0" stop-color="#071c4c" stop-opacity=".25"/><stop offset=".45" stop-color="#071c4c" stop-opacity=".8"/><stop offset="1" stop-color="#071c4c" stop-opacity=".8"/></linearGradient><path d="M0 262 400 220V372L0 414Z" fill="url(#dm)"/><rect y="70.5" width="400" height="3" fill="#c79a45"/>')
C+=clip('M0 73H400V220L0 262Z',pic('ta',120,333,88))+clip('M0 200H400V372L0 414Z',pic('mt',120,74,268))+clip('M0 360H400V560H0Z',pic('sm',121,327,394))
C+=sv(f'<path d="{L1}M0 414 400 372" stroke="url(#gold)" stroke-width="4.5"/>')
C+=big(*N[0][1:],22,118,230,'left')+sgn('ta',212,22,182,wt=3.4)
C+=big(*N[1][1:],140,248,238,'right','#fff','#ffe9b0','text-shadow:0 1px 2px #04102c')+sgn('mt',150,30,307,'right','#fff','foil',3.2)
C+=big(*N[2][1:],22,420,230,'left')+sgn('sm',116,36,474,wt=2.2)
C+=rb_at(43)+lib(200,97,38,BLU)+frame(6,12,1.8)
open('slant.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{padding:20px}}</style><div class="wrap" id="S">{card(C)}</div>')
