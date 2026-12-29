s=open('series.py').read();exec(s[:s.index("c={'A':A1")])
S['ta']=trace(L+'sig-tony-abbott_black.png');S['mt']=trace(L+'sig-malcolm-turnbull_black.png')
import os
HAS=os.path.exists('sig-sm.png')
if HAS:S['sm']=trace('sig-sm.png')
BLU='#123f94';NV='#0a2a68'
defs+='<svg width="0" height="0" style="position:absolute"><defs>'+marble('mb',7,'',(.62,.76,.98))+'</defs></svg>'
CSS+=f'''<style>.lb{{position:absolute;-webkit-mask:url({uri('lnp.png')}) center/100% 100%}}</style>'''
lib=lambda cx,cy,w,c:f'<div class="lb" style="left:{cx-w/2}px;top:{cy-w*.405:.1f}px;width:{w}px;height:{w*.81:.1f}px;background:{c}"></div>'
bb=lambda d:f'<path d="{d}" fill="{BLU}" filter="url(#mb)"/>'
dkb=shade.replace('#5c0610','#061a45').replace('"dk"','"dkb"')
blue=lambda x:x.replace('#a81322',BLU).replace('#6f0a15','#0a2557').replace('#3f050c','#051331').replace('#3a030a','#051331')
ribb=blue(rib[:rib.index('<div class="wm"')]).replace('Dual Signature','Triple Signature').replace('id="rp"','id="rpb"').replace('#rp"','#rpb"')
nmb=lambda x,w,n,o,sz=27,al='center':f'<div style="left:{x}px;width:{w}px;text-align:{al};bottom:18px;color:#fff;text-shadow:0 1px 2px #051331"><div style="font-family:Playball;font-size:{sz}px;line-height:28px;white-space:nowrap">{n}</div><div style="font-size:14.5px;font-weight:700;color:#ffe9b0;line-height:19px">{o}</div></div>'
def sg(k,w,st,rot,wt):
 if k in S:return sig(k,w,INK,st,rot,wt,'ink')
 return f'<div style="{st};width:{w}px;height:52px;border:1.5px dashed #a08a5c;border-radius:6px;font-size:14.5px;line-height:17px;color:#5d4d36;text-align:center;display:grid;place-content:center">Morrison’s<br>signature here</div>'
C='M0 0H400V268Q200 306 0 268Z'
shd='filter:drop-shadow(0 2px 7px #0009)'
P1=f'''<div class="card" style="background:#f5eedf"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{dkb}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>{bb(C)}{bb('M0 560H400V474Q200 442 0 474Z')}<ellipse cx="200" cy="522" rx="270" ry="54" fill="url(#dkb)"/></svg>
<div style="left:0;top:0;width:400px;height:300px;clip-path:path('{C}')"><div class="a" style="inset:0;background:radial-gradient(circle at 50% 45%,#0000 30%,#04123399)"></div>{img('p-ta.png','width:166px;left:-10px;top:42px;'+shd)}{img('p-sm.png','width:168px;left:243px;top:38px;'+shd)}{img('p-mt.png','width:182px;left:109px;top:12px;'+shd)}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="M0 268Q200 306 400 268M0 474Q200 442 400 474" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0 464Q200 432 400 464" fill="none" stroke="#b98d3c" stroke-width=".9"/></svg>{frame(6,12,1.8)}
<div style="left:0;top:-3px;width:400px;height:560px">{ribb}</div>{lib(200,325,50,BLU)}
{sg('ta',146,'left:18px;top:352px',-3,2.8)}{sg('sm',126,'right:20px;top:350px',0,2)}{sg('mt',124,'left:138px;top:392px',-3,2)}
{nmb(12,120,'Abbott','28th PM')}{nmb(140,120,'Turnbull','29th PM')}{nmb(268,120,'Morrison','30th PM')}<div class="gloss"></div></div>'''
def rowx(y,left,p,pst,n,o,k,w,rot,wt):
 # one leader a row, portrait swapping sides
 W0=146
 curve=(f'M0 {y}H{W0+10}C{W0-24} {y+50} {W0+16} {y+100} {W0-14} {y+162}H0Z' if left else f'M400 {y}H{400-W0-10}C{400-W0+24} {y+50} {400-W0-16} {y+100} {400-W0+14} {y+162}H400Z')
 edge=(f'M{W0+10} {y}C{W0-24} {y+50} {W0+16} {y+100} {W0-14} {y+162}' if left else f'M{400-W0-10} {y}C{400-W0+24} {y+50} {400-W0-16} {y+100} {400-W0+14} {y+162}')
 tx=('left:166px' if left else 'left:20px')
 return f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{bb(curve)}</svg><div style="left:0;top:0;width:400px;height:560px;clip-path:path('{curve}')"><div class="a" style="{'left:0' if left else 'right:0'};top:{y}px;width:{W0+12}px;height:162px;overflow:hidden">{img(p,pst+';'+shd)}</div></div><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="{edge}" fill="none" stroke="url(#gold)" stroke-width="3"/><rect y="{y-1.5}" width="400" height="3" fill="#c79a45"/></svg>
<div style="{tx};top:{y+14}px;width:214px;text-align:{'right' if left else 'left'}"><div style="font-family:Playball;font-size:27px;line-height:29px;color:{NV};white-space:nowrap">{n}</div><div style="font-size:15px;font-weight:700;color:#5d4d36;line-height:19px">{o}</div></div>{sg(k,w,('right:22px' if left else 'left:22px')+f';top:{y+(66 if k=='sm' else 76)}px',rot,wt)}'''
P2=f'''<div class="card" style="background:#f5eedf"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>{bb('M0 0H400V74H0Z')}</svg>
{rowx(74,True,'n-ta.png','width:138.6px;left:0.4px;top:0.9px','Tony Abbott','28th Prime Minister','ta',206,-3,2.4)}{rowx(236,False,'n-mt.png','width:320.4px;left:-93.2px;top:-1.0px','Malcolm Turnbull','29th Prime Minister','mt',164,-3,1.8)}{rowx(398,True,'n-sm.png','width:352.7px;left:-95.5px;top:5.7px','Scott Morrison','30th Prime Minister','sm',134,-2,1)}
<div style="left:0;top:-233px;width:400px;height:560px">{ribb}</div>{frame(6,12,1.8)}<div class="gloss"></div></div>'''
cb=lambda x:x.replace('#b01424','#174ba8').replace('#8f0f1c','#0d2f6e').replace('#5e0711','#071c44').replace('#e0606a','#7fa6e6').replace('#ffd9c8','#d3e2ff').replace('id="wax"','id="waxb"').replace('#wax)','#waxb)').replace('Dual Signature','Triple Signature').replace('letter-spacing=".45"','letter-spacing=".1"')
sl=sealx(266,347);sl=cb(sl[:sl.index('<div class="wm"')]).replace('<svg ','<svg class="a" ',1)+lib(266,346,42,'#fff6e2')
rb=(t(0,62,352,'The Leadership Record',25,GL,D)+f'<div style="left:126px;top:98px;width:100px;height:2px;background:{BLU}"></div>'+''.join(ln(108+56*i,*r)+hr(158+56*i) for i,r in enumerate([('14 September 2015','Turnbull 54, Abbott 44'),('21 August 2018','Turnbull 48, Dutton 35'),('24 August 2018','Morrison 45, Dutton 40')]))+t(26,277,180,'Days as Prime Minister',15,SS,MU,'left','font-weight:700')+''.join(t(26,297+24*i,160,x,19,GL,BLU,'left') for i,x in enumerate(('Abbott 727','Turnbull 1,074','Morrison 1,368')))+t(26,376,170,'Facsimile signatures',14.5,SS,MU,'left')).replace('<div style="','<div class="a" style="')
recb=rec[:rec.index('<div class="wm a"')]+lib(176,39,50,BLU)+rb+sl+'</div>'
CH={'n-ta.png': 'width:41.8px;left:-4.6px;top:-0.4px', 'n-mt.png': 'width:96.6px;left:-36.7px;top:-1.0px', 'n-sm.png': 'width:108.0px;left:-34.3px;top:1.0px'}
ch3=lambda x,p,n:f'<div style="left:{x}px;top:458px;width:114px;height:54px;border-radius:9px;background:#0b1220;box-shadow:0 0 0 1.5px #c79a45"><div class="a" style="left:5px;top:5px;width:34px;height:44px;border-radius:6px;overflow:hidden;background:#33476f">{img(p,CH[p])}</div><div class="a" style="left:44px;top:17px;color:#fff;font:15.5px/20px Gloock;white-space:nowrap">{n}</div></div>'
P3=f'''<div class="card" style="background:{BLU}">{base(bb('M0 0H400V560H0Z'))}{recb}{ch3(20,'n-ta.png','Abbott')}{ch3(143,'n-mt.png','Turnbull')}{ch3(266,'n-sm.png','Morrison')}{ft('3 of 3')}<div class="gloss"></div></div>'''
open('trip2.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'+''.join(f'<div class="wrap" id="{k}">{v}</div>' for k,v in (('A',P1),('B',P2),('K',P3))))
