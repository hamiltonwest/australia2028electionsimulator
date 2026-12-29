exec(open('relic.py').read().replace("__name__=='__main__'",'False'))
walnut=lambda i,a,b,c:f'''<filter id="wal{i}" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".009 .16" numOctaves="4" seed="{i+40}" result="n"/><feColorMatrix in="n" values="1.9 0 0 0 -.45 1.9 0 0 0 -.45 1.9 0 0 0 -.45 0 0 0 0 1" result="g"/><feComponentTransfer in="g" result="w"><feFuncR type="table" tableValues="{a}"/><feFuncG type="table" tableValues="{b}"/><feFuncB type="table" tableValues="{c}"/></feComponentTransfer><feTurbulence type="fractalNoise" baseFrequency=".02 1.1" numOctaves="2" seed="{i+9}" result="f"/><feColorMatrix in="f" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.5 0 0 -.62" result="p"/><feMerge><feMergeNode in="w"/><feMergeNode in="p"/></feMerge></filter>'''
W1=walnut(1,'.10 .24 .36 .47','.045 .115 .185 .26','.02 .055 .09 .135')
brass='linear-gradient(118deg,#b98d3c,#fbeebf 20%,#d9b45f 36%,#f8e6ad 52%,#b0832f 74%,#f0d891)'
def bevel(o,i,r):
 X,Y,w,h=WX,WY,WW,WH;a=(X-o,Y-o,X+w+o,Y+h+o);b=(X-i,Y-i,X+w+i,Y+h+i)
 q=lambda p,g:f'<path d="M{p}Z" fill="{g}"/>'
 return q(f'{a[0]} {a[1]}L{a[2]} {a[1]}L{b[2]} {b[1]}L{b[0]} {b[1]}','url(#bt)')+q(f'{a[2]} {a[1]}L{a[2]} {a[3]}L{b[2]} {b[3]}L{b[2]} {b[1]}','url(#br)')+q(f'{a[0]} {a[3]}L{a[2]} {a[3]}L{b[2]} {b[3]}L{b[0]} {b[3]}','url(#bb)')+q(f'{a[0]} {a[1]}L{a[0]} {a[3]}L{b[0]} {b[3]}L{b[0]} {b[1]}','url(#bl)')
lg=lambda i,c:f'<linearGradient id="{i}" x1="0" y1="0" x2="1" y2="1">'+''.join(f'<stop offset="{o}" stop-color="{k}"/>' for o,k in c)+'</linearGradient>'
bdefs=lg('bt',((0,'#fbeebf'),(.4,'#e6c476'),(.6,'#fff3cb'),(1,'#d9b45f')))+lg('bl',((0,'#f8e6ad'),(.5,'#c79a45'),(1,'#e9cb7c')))+lg('br',((0,'#a67a2c'),(.5,'#80560f'),(1,'#b0832f')))+lg('bb',((0,'#8a5d13'),(.5,'#b98a30'),(1,'#7a500d')))
goldring=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{bdefs}{bevel(12,4.5,0)}<g transform="rotate(180 {WX+WW/2} {WY+WH/2})">{bevel(4.5,0,0)}</g><rect x="{WX-12}" y="{WY-12}" width="{WW+24}" height="{WH+24}" fill="none" stroke="#5a3a0a" stroke-width=".8"/><rect x="{WX-4.5}" y="{WY-4.5}" width="{WW+9}" height="{WH+9}" fill="none" stroke="#5a3a0a" stroke-opacity=".7" stroke-width=".7"/>{''.join(f'<circle cx="{x}" cy="{y}" r="1.25" fill="#fff0c0" stroke="#7a500d" stroke-width=".4"/>' for x,y in [(WX-8.2+i*(WW+16.4)/52,Y_) for i in range(53) for Y_ in (WY-8.2,WY+WH+8.2)]+[(X_,WY-8.2+i*(WH+16.4)/28) for i in range(1,28) for X_ in (WX-8.2,WX+WW+8.2)])}</svg>'''
under=f'<div style="left:{WX-12}px;top:{WY-12}px;width:{WW+24}px;height:{WH+24}px;box-shadow:0 5px 11px 3px #000b"></div>'
PX,PY,PW,PH=74,467,252,56
screw=lambda x,y,r:f'<circle cx="{x}" cy="{y}" r="3.1" fill="#c79a45" stroke="#6b4508" stroke-width=".7"/><path d="M{x-2} {y-r}L{x+2} {y+r}" stroke="#4a2f08" stroke-width=".9"/>'
def title(face):
 c='background:linear-gradient(178deg,#fff3cb 12%,#e2ba5e 40%,#fbeebf 52%,#b98a30 78%,#f0d891);-webkit-background-clip:text;color:transparent' if face else 'color:#5f3d08'
 return f'''<div style="left:0;top:10px;width:400px;text-align:center;font:57px/60px 'Rozha One';white-space:nowrap;{c}">The Dismissal</div>'''
ST={'steps':dict(plate=f'''<svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px">{W1}<rect y="250" width="400" height="310" fill="#000" filter="url(#wal1)"/></svg>{scene('steps-bw.jpg','filter:brightness(.84) contrast(.97)')}<div style="left:0;top:0;width:400px;height:120px;background:linear-gradient(#0f0b08f2,#0f0b08b0 52%,#0f0b0800)"></div>{sil('steps-gough.png',4,5,5,.6)}
<div style="left:0;top:70px;width:400px;height:0"></div><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><linearGradient id="vg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".25" stop-opacity="0"/><stop offset=".85" stop-opacity="0"/><stop offset="1" stop-opacity=".45"/></linearGradient><rect y="258" width="400" height="302" fill="url(#vg)"/><rect y="257" width="400" height="7" fill="url(#gold)"/><rect y="264" width="400" height="1.2" fill="#1b0d05"/>
<path d="M10 268V550H390V268" fill="none" stroke="#1b0d05" stroke-width="2.4"/><path d="M11.500 268V548.500H388.500V268" fill="none" stroke="#8a5a30" stroke-opacity=".6" stroke-width="1"/></svg>{under}<div style="left:{PX}px;top:{PY}px;width:{PW}px;height:{PH}px;border-radius:5px;box-shadow:0 4px 8px 2px #000a"></div>'''.replace('.500','.5'),
 bust=ST['steps']['bust'],fore=ST['steps']['fore'],head=title(True),
 plaque=f'''<div style="left:{PX}px;top:{PY}px;width:{PW}px;height:{PH}px;border-radius:5px;background:{brass};box-shadow:inset 0 0 0 .8px #6b4508,inset 0 1.5px 0 #fff6d6"></div><svg viewBox="0 0 400 560" style="inset:0;width:400px;height:560px"><rect x="{PX+4}" y="{PY+4}" width="{PW-8}" height="{PH-8}" rx="3" fill="none" stroke="#6b4508" stroke-opacity=".55" stroke-width=".8"/>{screw(PX+12,PY+PH/2,1)}{screw(PX+PW-12,PY+PH/2,-1.4)}</svg>{T(PX,PY+5,PW,'Gough Whitlam',28,"'Rozha One'",'#2a1804','center','text-shadow:0 1px 0 #fff3cb')}{T(PX,PY+35,PW,'21st Prime Minister, Labor',14.5,S3,'#2a1804','center','font-weight:700;text-shadow:0 1px 0 #fff3cb99')}''',bg='#1c0e06',edge='#efe6d0')}
for q_ in ST['steps']:
 if isinstance(ST['steps'][q_],str):ST['steps'][q_]=ST['steps'][q_].replace(f'height:{WY-5}px','height:258px')
order_parts=('plate','bust','fore','frame','plaque','head')
def front(k,parts=order_parts):
 q=ST[k];o=''
 for p in parts:
  if p=='plate':o+=f'<div class="pl" style="position:absolute;inset:0;clip-path:{hole}">{q["plate"]}</div>'
  elif p=='frame':o+=goldring
  elif p=='head':o+=(title(False).replace('top:10px','top:12.5px').replace('left:0','left:1.5px') if len(parts)>1 else '')+q['head']
  else:o+=q[p]
 return o
back_bg={'steps':W1.replace('wal1','wal2')+'<rect width="400" height="560" fill="#000" filter="url(#wal2)"/><rect width="400" height="560" fill="#000" opacity=".18"/>'}
numx=lambda k,n:T(0,527,400,f'{n}/75',22,"'Bebas Neue'",'#f2d891','center','letter-spacing:1.5px;text-shadow:0 1px 0 #1b0d05')
if __name__=='__main__':open('steps2.html','w').write('<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1000px;padding:20px}</style>'+f'<div class="wrap" id="f">{flat("steps",7,75)}</div><div class="wrap" id="b">{back("steps")}</div>')
