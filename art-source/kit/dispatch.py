s=open('textured.py').read();exec(s[:s.index("open('tex.html'")])
S['a']=trace('dx-sig.png')
if 'id="mbl"' not in defs:defs+='<svg width="0" height="0" style="position:absolute"><defs>'+marble('mbl',21,'',(.56,.72,.95),.011,.2)+marble('mgr',9,'',(.62,.80,.68))+'</defs></svg>'
BL,GN='#14418c','#1b5a40'
def code(x,cx,cy):return num(1,1,cx,cy).replace('01/1',x).replace('width:100px','width:120px').replace(f'left:{cx-50}px',f'left:{cx-60}px')
YE="'Yeseva One'";MC="Marcellus"
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}/index.css">' for x in ('yeseva-one','marcellus'))
bnd=lambda d,c,f:f'<path d="{d}" fill="{c}" filter="url(#{f})"/>'
def ribbon(y,text,size=36):
 g=GN;dk='#0d3525';dd='#061d14'
 return f'<div style="left:0;top:{y}px;width:400px;height:560px">'+rib.split('<div class="wm"')[0].replace('#6f0a15',dk).replace('#3f050c',dd).replace('#a81322',g).replace('#3a030a',dd).replace('id="rp"','id="rpx"').replace('#rp','#rpx').replace('Dual Signature',text).replace('font-size="38"',f'font-size="{size}"')+'</div>'
def nm(side,v,n,o,sh):return nmx(side,v,n,o).replace('#3a030a',sh).replace('font-family:Playball;','font-family:Playball;-webkit-text-stroke:.8px #fff;').replace('font-size:15px;font-weight:700;color:#ffe9b0','font-family:Yeseva One;font-size:14px;color:#ffe3a6')
A_=lambda st:img('dx-alb.png',st);T_=lambda st:img('dx-tay.png',st)
dkb='<radialGradient id="dkb"><stop offset="0" stop-color="#06204d" stop-opacity=".85"/><stop offset=".6" stop-color="#06204d" stop-opacity=".6"/><stop offset="1" stop-color="#06204d" stop-opacity="0"/></radialGradient>'
# upright, the Rudd and Gillard layout
P1=f'''<div class="card" style="background:#f5eedf"><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{shade}{dkb}<rect width="400" height="560" fill="#f7f1e4" filter="url(#mi)"/>{band(TOP)}{bnd(BOT,BL,'mbl')}<ellipse cx="312" cy="40" rx="135" ry="50" fill="url(#dk)"/><ellipse cx="98" cy="520" rx="140" ry="50" fill="url(#dkb)"/>{lines.replace("3.500","3.5")}</svg>{tex('linen',.24)}{frame(6,12,1.8)}
<div style="left:0;top:0;width:290px;height:240px;clip-path:path('M0 0H290V105C262 113 240 126 217 146C162 196 110 218 0 220Z')">{A_('width:440px;left:-114px;top:8px;'+SH1)}</div><div style="right:0;bottom:0;width:300px;height:250px;overflow:hidden;border-radius:0 0 17px 0">{T_('width:500px;left:32px;top:6px;'+SH2)}</div>
<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><path d="M0 220C110 218 162 196 217 146" fill="none" stroke="url(#gold)" stroke-width="3.5"/></svg>{nm('right','top','Anthony Albanese','Prime Minister','#3a030a').replace('font-size:32px','font-size:27px')}{nm('left','bottom','Angus Taylor','Opposition Leader','#041536')}{sig('a',158,INK,'right:26px;top:126px',0,1.5,'ink')}{ribbon(0,'The Dispatch Box')}{code('DB–01',200,331)}<div class="gloss"></div></div>'''
# sideways, face to face
C2='M0 0H560V214Q280 246 0 214Z'
P2=f'''<div class="card wide" style="background:#f5eedf"><svg viewBox="0 0 560 400" style="inset:0;width:560px;height:400px">{shade}{dkb}<rect width="560" height="400" fill="#f7f1e4" filter="url(#mi)"/><clipPath id="tl"><rect width="280" height="400"/></clipPath><clipPath id="tr"><rect x="280" width="280" height="400"/></clipPath>
<g clip-path="url(#tl)">{band(C2)}{band('M0 400H560V332Q280 306 0 332Z')}</g><g clip-path="url(#tr)">{bnd(C2,BL,'mbl')}{bnd('M0 400H560V332Q280 306 0 332Z',BL,'mbl')}</g></svg>{tex('linen',.24,560,400)}
<div style="left:0;top:0;width:560px;height:240px;clip-path:path('{C2}')"><div class="a" style="left:0;top:0;width:280px;height:240px;overflow:hidden">{A_('width:438px;left:-94px;top:10px;'+SH1)}</div><div class="a" style="left:280px;top:0;width:280px;height:240px;overflow:hidden">{T_('width:584px;left:-10px;top:14px;'+SH2)}</div></div>
<svg viewBox="0 0 560 400" style="inset:0;width:560px;height:400px"><path d="M0 214Q280 246 560 214M0 332Q280 306 560 332" fill="none" stroke="url(#gold)" stroke-width="3.5"/><path d="M0 223Q280 255 560 223M0 323Q280 297 560 323" fill="none" stroke="#b98d3c" stroke-width=".9"/><path d="M280 0V230M280 319V400" stroke="url(#gold)" stroke-width="3"/></svg>{frame(6,12,1.8)}
<svg viewBox="-50 -50 100 100" style="left:235px;top:187px;width:90px;height:90px;filter:drop-shadow(0 2px 3px #0006)"><circle r="42" fill="{GN}" stroke="url(#gold)" stroke-width="4"/><circle r="36" fill="none" stroke="#f3dc9a" stroke-opacity=".6" stroke-width="1"/><text y="13" text-anchor="middle" font-family="Playball" font-size="42" fill="#fff">vs</text></svg>
{sig('a',140,INK,'left:44px;top:232px',0,1.3,'ink')}
{nm('left','bottom','Anthony Albanese','Prime Minister','#3a030a').replace('19px;text','12px;text').replace('font-size:32px','font-size:27px')}{nm('right','bottom','Angus Taylor','Opposition Leader','#041536').replace('19px;text','12px;text').replace('font-size:32px','font-size:27px')}<div class="gloss"></div></div>'''

# back: the same paper record, on parliamentary green
ns={};_z=open('series.py').read();exec(_z[:_z.index("open('series.html'")],ns)
t,base,band,rec,sealx,chip,GL,D,MU=[ns[k] for k in ('t','base','band','rec','sealx','chip','GL','D','MU')]
RDc,BLc='#a3142a','#174a9c'
rows=[('Seat','Grayndler','Hume'),('Elected','1996','2013'),('Leader since','May 2019','February 2026'),('Elections won','2022, 2025','None yet')]
def col(y,k,a,b):return t(0,y,352,k,14.5,MC,MU)+t(24,y+18,150,a,18.5,GL,D)+t(178,y+18,150,b,18.5,GL,D)
q=(t(0,24,352,'Face to Face',29,GL,D)+'<div style="left:126px;top:64px;width:100px;height:2px;background:#1b5a40"></div>'+t(24,80,150,'Albanese',22,GL,RDc)+t(178,80,150,'Taylor',22,GL,BLc)
 +''.join(col(120+53*i,*x)+(f'<div style="left:26px;top:{116+53*i}px;width:300px;height:1px;background:#e0d3b5"></div>') for i,x in enumerate(rows))+t(26,378,190,'Facsimile signatures',14.5,MC,MU,'left')).replace('<div style="','<div class="a" style="')
sl=sealx(270,357).replace('<svg ','<svg class="a" ',1);sl=sl[:sl.rindex('<div class="wm"')].replace('Dual Signature','The Dispatch Box').replace('letter-spacing=".45"','letter-spacing="-.1"')
rec2=rec[:rec.index('<div class="wm a"')]+q+sl+f'<div class="wm a" style="left:235px;top:337px;width:70px;height:40px;-webkit-mask:none;text-align:center;font:30px/40px Playball;color:#e9f3ea">vs</div></div>'
ch=lambda x,im,n,l:chip(x,463,170,im,n,GL,17).replace('Labor leader',l).replace('font-size:14.5px;font-weight:600;color:#f4e6c4','font-family:Yeseva One;font-size:13px;color:#f4e6c4')
a2=A_('width:128px;left:-41px;top:-1px');t2=T_('width:170px;left:-27px;top:-1px')
grn=lambda x:x.replace('#9c1220',GN).replace('url(#mr)','url(#mgr)').replace('url(#dk)','url(#dkg)')
G0=f'<div class="card" style="background:{GN}">'+grn(base(band('M0 0H400V560H0Z')))+tex('linen',.24)
G0+=rec2.replace('top:22px;width:352px','top:15px;width:352px')+f'<div style="left:0;top:435px;width:400px;text-align:center;font:17px/20px Gloock;color:#ffe9b0;text-shadow:0 1px 2px #0009">Leaders Unlocked</div>'+ch(22,a2,'Albanese','Labor leader')+ch(208,t2,'Taylor','Liberal leader')+badge(190,464)+badge(376,464)
G0+=t(22,527,200,'The Dispatch Box',14.5,MC,'#ffe9b0','left')+t(208,527,170,'Starter Card',14.5,MC,'#ffe9b0','right')+'<div class="gloss"></div></div>'
G0=tx_back('</svg>'+G0)[6:] if False else G0
a='<div class="REC" style="';i=G0.index('>',G0.index(a))+1;G0=wax(G0[:i]+tex('fibre',.24,352,412,'position:absolute;')+G0[i:]+'<div class="wm"></div>').replace('#b2182a','#1d6245').replace('#b01424','#1d6245').replace('#5e0711','#0a2a1c').replace('#e0606a','#8fd0ae').replace('#ffd2c4','#d6f5e4').replace('#4a030b','#06241a').replace('#f08b8f','#8fd0ae').replace('#ffe9cf','#eef6ea')
open('dispatch.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{width:980px;padding:20px;gap:10px;background:#2a2620}}</style><div class="wrap" id="F">{P1}</div><div class="wrap" id="B">{G0}</div>')
open('dispatch2.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<style>body{{width:680px;padding:20px;background:#2a2620}}</style><div class="wrap">{P2}</div>')
