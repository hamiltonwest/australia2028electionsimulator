import re
s=open('trip2.py').read();exec(s[:s.index("open('trip2.html'")])
hx={'ta':(136,50,750,830,858),'mt':(696,54,1222,732,1724),'sm':(505,15,1015,578,1600)}
SIL='url(#silver)'
def pic(n,hh,cx,top,x=''):
 """A portrait with its hair at top, its face centred on cx and a head hh tall."""
 a,t0,b,c,w=hx[n];k=hh/(c-t0)*(.985 if n=='sm' else 1);return img(f'n-{n}.png',f'width:{w*k:.1f}px;left:{cx-(a+b)/2*k:.1f}px;top:{top-t0*k:.1f}px;{shd};{x}')
clip=lambda d,h:f'<div style="inset:0;clip-path:path(\'{d}\')"><div class="a" style="inset:0">{h}</div></div>'
sv=lambda x,st='':f'<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px;{st}">{x}</svg>'
ivory='<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>'
def words(n,o,x,y,w,al,c=NV,c2='#5d4d36',sz=27):
 return f'<div style="left:{x}px;top:{y}px;width:{w}px;text-align:{al}"><div style="font-family:Playball;font-size:{sz}px;line-height:29px;color:{c};white-space:nowrap">{n}</div><div style="font-size:15px;font-weight:700;color:{c2};line-height:19px">{o}</div></div>'
def sgn(k,w,x,y,al='left',c=INK,cl='ink',wt=None,rot=-3):
 return sig(k,w,c,f'{al}:{x}px;top:{y}px',rot,{'ta':2.4,'mt':1.8,'sm':1}[k] if wt is None else wt,cl)
rb_at=lambda y:f'<div style="left:0;top:{y-272}px;width:400px;height:560px">{ribb}</div>'
N=[('ta','Tony Abbott','28th Prime Minister'),('mt','Malcolm Turnbull','29th Prime Minister'),('sm','Scott Morrison','30th Prime Minister')]
SW={'ta':200,'mt':150,'sm':126}
gl='<div class="gloss"></div>'
card=lambda h:f'<div class="card" style="background:#f5eedf">{h}{gl}</div>'
D={}
# 1 one marble column with a flowing edge
edge='M152 0C176 60 122 110 140 156S168 260 138 308 172 420 136 462'
A=sv(ivory+bb('M0 0H152C176 60 122 110 140 156S168 260 138 308 172 420 136 462H0Z'))
for i,(k,n,o) in enumerate(N):
 y=[0,156,308][i];y2=[156,308,462][i]
 A+=f'<div style="inset:0;clip-path:path(\'M0 {y}H152C176 {y} 176 {y} 176 {y}V{y2}H0Z\')"><div class="a" style="inset:0;clip-path:path(\'M0 0H152C176 60 122 110 140 156S168 260 138 308 172 420 136 462H0Z\')">{pic(k,120,70,y+(14 if i==0 else 9))}</div></div>'
 A+=words(n,o,164,y+14,214,'right')+sgn(k,SW[k],22,y+(76 if k!='sm' else 66),'right')
A+=sv(f'<path d="{edge}" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0 156H400M0 308H400" stroke="#c79a45" stroke-width="2.5"/>'+bb('M0 462H400V560H0Z')+'<rect y="460.500" width="400" height="3" fill="#c79a45"/>'.replace('.500','.5'))+rb_at(490)+lib(200,533,30,'#fff')+frame(6,12,1.8)
D['1']=card(A)
# 2 heads breaking out of ivory strips
B=sv(bb('M0 0H400V560H0Z')+f'{dkb}')+rb_at(44)
for i,(k,n,o) in enumerate(N):
 y=108+i*142;h=118;L=i%2==0
 cur=(f'M16 {y}H158C136 {y+34} 166 {y+66} 142 {y+h}H16Z' if L else f'M384 {y}H242C264 {y+34} 234 {y+66} 258 {y+h}H384Z')
 ed=(f'M158 {y}C136 {y+34} 166 {y+66} 142 {y+h}' if L else f'M242 {y}C264 {y+34} 234 {y+66} 258 {y+h}')
 B+=sv(f'<clipPath id="st{i}"><rect x="16" y="{y}" width="368" height="{h}" rx="10"/></clipPath><g clip-path="url(#st{i})"><rect x="16" y="{y}" width="368" height="{h}" fill="#f7f1e4"/><path d="{cur}" fill="#0b2358"/><path d="{ed}" fill="none" stroke="url(#gold)" stroke-width="3"/></g><rect x="16" y="{y}" width="368" height="{h}" rx="10" fill="none" stroke="url(#gold)" stroke-width="2.4"/>','filter:drop-shadow(0 4px 5px #0006)')
 B+=clip((f'M0 0H400V{y}H158C136 {y+34} 166 {y+66} 142 {y+h-1.5}H26Q17.5 {y+h-1.5} 17.500 {y+h-10}V{y}H0Z' if L else f'M0 0H400V{y}H382.500V{y+h-10}Q382.500 {y+h-1.500} 374 {y+h-1.500}H258C234 {y+66} 264 {y+34} 242 {y}H0Z').replace('.500','.5'),pic(k,122,82 if L else 318,y-20))
 B+=words(n,o,160 if L else 28,y+7,210,'right' if L else 'left',sz=25)+sgn(k,{'ta':180,'mt':116,'sm':80}[k],28 if L else 34,y+({'ta':62,'mt':58,'sm':56}[k]),'right' if L else 'left')
B+=lib(200,531,34,'#fff')+frame(6,12,1.8)
D['2']=card(B)
# 3 slanted bands, the middle one blue with a silver signature
C=sv(ivory+bb('M0 0H400V74H0Z')+bb('M0 252 400 206V360L0 406Z')+'<rect y="72.5" width="400" height="3" fill="#c79a45"/>')
C+=clip('M0 74H400V206L0 252Z',pic('ta',130,335,86))+clip('M0 60H400V360L0 406Z',pic('mt',130,72,256))+clip('M0 300H400V560H0Z',pic('sm',131,328,392))
C+=sv('<path d="M0 252 400 206M0 406 400 360" stroke="url(#gold)" stroke-width="4"/>')
C+=words(*N[0][1:],22,116,200,'left')+sgn('ta',196,22,176)
C+=words(*N[1][1:],150,232+4,228,'right','#fff','#ffe9b0')+sgn('mt',158,30,296,'right',SIL,'foil',2.4)
C+=words(*N[2][1:],22,418,200,'left')+sgn('sm',122,34,470)
C+=rb_at(44)+lib(200,98,38,BLU)+frame(6,12,1.8)
D['3']=card(C)
# 4 gold medallions
E=sv(ivory+bb('M0 0H400V74H0Z')+bb('M0 506H400V560H0Z')+'<rect y="72.5" width="400" height="3" fill="#c79a45"/><rect y="504.5" width="400" height="3" fill="#c79a45"/><path d="M88 147 312 287 88 427" fill="none" stroke="url(#gold)" stroke-width="3"/>')
for i,(k,n,o) in enumerate(N):
 cy=147+140*i;L=i%2==0;cx=84 if L else 316;r=65
 E+=sv(f'<circle cx="{cx}" cy="{cy}" r="{r+5}" fill="url(#gold)"/><circle cx="{cx}" cy="{cy}" r="{r+1.5}" fill="#0a2257"/>'+f'<clipPath id="md{i}"><circle cx="{cx}" cy="{cy}" r="{r}"/></clipPath><g clip-path="url(#md{i})">{bb(f"M{cx-70} {cy-70}h140v140h-140Z")}</g>','filter:drop-shadow(0 3px 4px #0005)')
 E+=f'<div style="inset:0;clip-path:circle({r}px at {cx}px {cy}px)">{pic(k,104,cx-2,cy-53)}</div>'
 E+=words(n,o,160 if L else 22,cy-60,218,'right' if L else 'left')+sgn(k,{'ta':196,'mt':138,'sm':108}[k],22 if L else 26,cy+(0 if k!='sm' else -8),'right' if L else 'left')
E+=rb_at(44)+lib(200,531,34,'#fff')+frame(6,12,1.8)
D['4']=card(E)
open('stack.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1980px;padding:20px}</style>'+''.join(f'<div class="wrap" id="s{k}">{v}</div>' for k,v in D.items()))
