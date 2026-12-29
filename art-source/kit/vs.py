s=open('textured.py').read();exec(s[:s.index("open('tex.html'")])
S['a']=trace('dx-sig.png')
CSS+=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}">' for x in ('anton/index.css','barlow-condensed/500.css','barlow-condensed/600.css','barlow-condensed/700.css'))
R_,B_,K,CRM='#b01f2b','#1d4488','#1c1a18','#f6f0e1'
CSS+=f'''<style>body{{background:#2a2620;padding:20px;gap:0;width:680px}}.vs *{{position:absolute}}.vs svg text,.vs svg g{{position:static}}.an{{font-family:Anton;text-transform:uppercase;line-height:1;white-space:nowrap}}.bc{{font-family:'Barlow Condensed';line-height:1;white-space:nowrap}}.vs .ink path{{position:static}}</style>'''
fig=lambda f,x:f'<img src="{f}" style="{x}">'
# a printed dot screen, fading up from the foot of each colour
dots=lambda i,x0,x1,c:''.join(f'<circle cx="{x}" cy="{y}" r="{max(0,(y-70)/200*2.5):.2f}" fill="{c}"/>' for y in range(76,276,7) for x in range(x0+(y//7%2)*4,x1,7))
W0,H0,WH=14,14,236
# rays behind each leader, from behind the VS
ray=lambda c,o:'<g fill="%s" opacity="%s">'%(c,o)+''.join(f'<path d="M280 262L{280+700*math.cos(a):.1f} {262-700*math.sin(a):.1f}L{280+700*math.cos(a+.062):.1f} {262-700*math.sin(a+.062):.1f}Z"/>' for a in [i*math.pi/25 for i in range(-1,26)])+'</g>'
# engraved linework, as on a banknote, running red to blue
def guil(y0,h,n=9,o=.34):
 p=''
 for k in range(n):
  f=k/(n-1)*math.pi;p+='<path d="M'+'L'.join(f'{x} {y0+h/2+h*.42*math.sin(x/38+f)*math.cos(x/171+f*.5):.1f}' for x in range(14,548,4))+'"/>'
 return f'<linearGradient id="gl{int(y0)}" gradientUnits="userSpaceOnUse" x1="14" x2="546" y1="0" y2="0"><stop offset=".3" stop-color="{R_}"/><stop offset=".5" stop-color="#b98d3c"/><stop offset=".7" stop-color="{B_}"/></linearGradient><g fill="none" stroke="url(#gl{int(y0)})" stroke-width=".7" opacity="{o}">{p}</g>'
front=f'''<div class="card wide vs" style="background:{CRM}">{tex('fibre',.22,560,400)}
<div style="left:{W0}px;top:{H0}px;width:532px;height:{WH}px;overflow:hidden;border-radius:7px">
<svg viewBox="14 14 532 {WH}" style="left:0;top:0;width:532px;height:{WH}px"><clipPath id="l"><path d="M0 0H312L248 280H0Z"/></clipPath><clipPath id="r"><path d="M312 0H560V280H248Z"/></clipPath><g clip-path="url(#l)"><rect width="560" height="280" fill="{R_}"/>{ray('#d2424c',.5)}{dots(0,10,320,'#7d101b')}</g><g clip-path="url(#r)"><rect width="560" height="280" fill="{B_}"/>{ray('#3263b4',.5)}{dots(1,240,560,'#0f2856')}</g><path d="M312 0 248 280" stroke="{CRM}" stroke-width="8"/><path d="M312 0 248 280" stroke="url(#gold)" stroke-width="3"/></svg>
{tex('fibre',.2,560,400)}{fig('dx-alb.png','width:404px;left:-68px;top:3px;filter:drop-shadow(2px 2px 0 #0003)')}{fig('dx-tay.png','width:532px;left:240px;top:10px;filter:drop-shadow(-2px 2px 0 #0003)')}</div>
<svg viewBox="0 0 560 400" style="left:0;top:0;width:560px;height:400px"><linearGradient id="vsg" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="#fbe9ad"/><stop offset=".3" stop-color="#e2b04a"/><stop offset=".52" stop-color="#fdf0c0"/><stop offset=".62" stop-color="#d39a30"/><stop offset="1" stop-color="#f3d684"/></linearGradient><rect x="14" y="14" width="532" height="236" rx="7" fill="none" stroke="url(#gold)" stroke-width="2.4"/>{guil(262,62)}<rect x="7.5" y="7.5" width="545" height="385" rx="11" fill="none" stroke="url(#gold)" stroke-width="1.4"/><g font-family="Anton" font-size="100" transform="skewX(-8) translate(41 0)" text-anchor="middle"><text x="280" y="293" stroke="{CRM}" stroke-width="18" stroke-linejoin="round" fill="{CRM}">VS</text><text x="282.5" y="295.5" fill="#6b1019" stroke="#5a3a08" stroke-width="1">VS</text><text x="280" y="293" fill="url(#vsg)" stroke="#8a6216" stroke-width=".8">VS</text></g></svg>
{sig('a',126,INK,'left:58px;top:255px',0,2.1,'ink')}
<div class="an" style="left:26px;top:334px;font-size:46px;color:{R_}">Albanese</div><div class="an" style="right:26px;top:334px;font-size:46px;color:{B_}">Taylor</div>
<div class="bc" style="left:0;width:560px;top:336px;text-align:center;font-size:18px;font-weight:700;color:{K}">The Dispatch Box</div><div style="left:0;width:560px;top:356px;height:30px">{num(1,1,280,14).replace('01/1','DB–01').replace('width:100px','width:120px').replace('left:230px','left:220px')}</div></div>'''
row=lambda i,k,a,b:f'''<div style="left:14px;top:{98+i*36}px;width:532px;height:36px;background:{'#e4d9be99' if i%2==0 else 'none'}"></div><div class="bc" style="right:350px;top:{106+i*36}px;font-size:21px;font-weight:600;color:{K}">{a}</div><div class="bc" style="left:0;width:560px;top:{108+i*36}px;text-align:center;font-size:17px;font-weight:500;color:#6a604d">{k}</div><div class="bc" style="left:350px;top:{106+i*36}px;font-size:21px;font-weight:600;color:{K}">{b}</div>'''
rows=[('Born','2 March 1963','30 September 1966'),('Seat','Grayndler, NSW','Hume, NSW'),('In Parliament since','1996','2013'),('Leader since','May 2019','February 2026'),('Elections won','2022 and 2025','None yet')]
un=lambda x,c,im,n,l:f'''<div style="left:{x}px;top:296px;width:262px;height:62px;border-radius:6px;background:{c};box-shadow:0 0 0 1.5px #c79a45"><div style="left:6px;top:6px;width:50px;height:50px;border-radius:4px;overflow:hidden;background:{CRM}">{im}</div><div class="bc" style="left:68px;top:11px;font-size:16px;font-weight:600;color:#ffd97a">Leader Unlocked</div><div class="bc" style="left:68px;top:30px;font-size:22px;font-weight:700;color:#fff">{n}</div><div style="right:14px;top:18px;width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,#f8e6ad,#c79a45)"></div>{lock(228,22.5,15,K).replace('style="','style="position:absolute;')}</div>'''
back=f'''<div class="card wide vs" style="background:{CRM}">{tex('fibre',.22,560,400)}
<svg viewBox="0 0 560 400" style="left:0;top:0;width:560px;height:400px"><path d="M21 14H290L272 92H14V21Q14 14 21 14Z" fill="{R_}"/><path d="M296 14H539Q546 14 546 21V92H278Z" fill="{B_}"/><path d="M293 14 275 92" stroke="url(#gold)" stroke-width="2.4"/><path d="M14 93.5H546M14 283H546" stroke="url(#gold)" stroke-width="1.8"/><rect x="7.5" y="7.5" width="545" height="385" rx="11" fill="none" stroke="url(#gold)" stroke-width="1.4"/>{guil(98,184,13,.17)}</svg>
<div class="an" style="left:30px;top:25px;font-size:35px;color:#fff">Albanese</div><div class="bc" style="left:30px;top:67px;font-size:17px;font-weight:600;color:#ffd97a">Prime Minister, Labor</div>
<div class="an" style="right:30px;top:25px;font-size:35px;color:#fff">Taylor</div><div class="bc" style="right:30px;top:67px;font-size:17px;font-weight:600;color:#ffd97a">Opposition Leader, Liberal</div>
{''.join(row(i,*r) for i,r in enumerate(rows))}
{un(14,R_,fig('dx-alb.png','width:146px;left:-49px;top:0'),'Anthony Albanese','')}{un(284,B_,fig('dx-tay.png','width:190px;left:-30px;top:0'),'Angus Taylor','')}
<div class="bc" style="left:16px;top:370px;font-size:16px;font-weight:500;color:#5a503f">Vault Legends, The Dispatch Box</div><div class="bc" style="right:16px;top:370px;font-size:16px;font-weight:500;color:#5a503f">DB–01, Facsimile signatures</div></div>'''
open('vs.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+f'<div class="wrap">{front}</div><div class="wrap">{back}</div>')
