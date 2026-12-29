exec(open("holt.py").read().split("\nif __name__")[0])
CSS+='<link rel=stylesheet href="node_modules/@fontsource-variable/archivo/wdth.css">'
SIG=('joh-sig.png','left:53px;top:398px;width:166px');AR="'Archivo Variable'";CREAM='#fbf8ef'
PAL=dict(maroon=('#7a1330','#f3b81f'),green=('#0d6b3c','#f8cf1c'))
ar=lambda wt,wd,x='':f"font-weight:{wt};font-stretch:{wd}%;{x}"
def front(img='joh-mix.png',pal='maroon'):
 R,G=PAL[pal];I='#15100e'
 # frame and the two folded ribbons share one corner radius
 X0,X1,Y0,Y1,r=26,374,70,484,20
 fr=lambda i,c,w:f'<rect x="{X0+i}" y="{Y0+i}" width="{X1-X0-2*i}" height="{Y1-Y0-2*i}" rx="{r-i}" fill="none" stroke="{c}" stroke-width="{w}"/>'
 top=f'<path d="M{X0} {Y0+r+6}V46Q{X0} 28 {X0+18} 28H238L225 49 238 {Y0+4}V{Y0+14}H{X0+r}Z" fill="{R}" stroke="{I}" stroke-width="2" stroke-linejoin="round"/>'
 bot=f'<path d="M{X1} {Y1-r-6}V514Q{X1} 532 {X1-18} 532H226L239 508 226 {Y1-4}V{Y1-14}H{X1-r}Z" fill="{R}" stroke="{I}" stroke-width="2" stroke-linejoin="round"/>'
 iw=X1-X0-12;ih=Y1-Y0-12
 pic=box(X0+6,Y0+6,iw,ih,f'overflow:hidden;border-radius:{r-6}px;background:#fff',f'<img src="{img}" style="left:0;top:0;width:{iw}px;height:{ih}px;object-fit:cover;object-position:62% 0">')
 return f'''<div class="c r" style="background:{CREAM}">{S(top+bot+f'<rect x="{X0}" y="{Y0}" width="{X1-X0}" height="{Y1-Y0}" rx="{r}" fill="#fff"/>')}{pic}{S(fr(0,I,2)+fr(2.9,G,4.2)+fr(5.7,I,1.4)+fr(7.2,'#fff',2))}
 {T(X0,29,200,'Queensland',29,AR,'#fff','center',ar(800,100,'line-height:40px;letter-spacing:-.2px'))}{T(242,29,132,'Premier',25,AR,I,'center',ar(800,100,'line-height:40px;letter-spacing:-.2px'))}
 {T(X0,490,192,'Joh',17,AR,I,'center',ar(800,100,'line-height:20px'))}{T(X0,507,192,'Bjelke-Petersen',22.5,AR,I,'center',ar(800,96,'line-height:26px;letter-spacing:-.3px'))}
 {T(236,489,138,'Nationals',25,AR,'#fff','center',ar(800,100,'line-height:38px;letter-spacing:-.2px'))}<img src="{SIG[0]}" style="{SIG[1]}">{paper(.22,.05)}</div>'''
def back(pal='maroon'):
 R,G=PAL[pal];I='#1d1512';X0,W0=28,344;bg='#d9cfb8';pa='#f6efdd'
 rows=(('Born','13 January 1911'),('Birthplace','Dannevirke, New Zealand'),('Trade','Peanut farmer'),('Seat','Barambah, Queensland'),('Premier','August 1968 to December 1987'))
 r_=''.join(T(X0,112+i*21,92,a,17.5,BC,R,'left','font-weight:700;line-height:21px')+T(X0+88,112+i*21,256,b,17.5,BC,I,'left','font-weight:600;line-height:21px') for i,(a,b) in enumerate(rows))
 el=(('1969','Coalition','45 of 78','31'),('1972','Coalition','47 of 82','33'),('1974','Coalition','69 of 82','11'),('1977','Coalition','59 of 82','23'),('1980','Coalition','57 of 82','25'),('1983','Nationals','41 of 82','32'),('1986','Nationals','49 of 89','30'))
 ty,tw,rh=299,W0,18.5;tb=box(X0,ty,tw,rh*8+3.2,f'background:{pa};border:1.6px solid {I};border-radius:4px;overflow:hidden',box(0,0,tw,rh,f'background:{R}')+box(0,rh*3,tw,rh,f'background:{G}'))
 for i,(a,b,c,d) in enumerate((('Election','Won By','Seats Won','Labor Seats'),)+el):
  col='#fff' if i==0 else I;st=f'font-weight:{700 if i in(0,3) else 600};line-height:{rh}px';y=ty+1.2+i*rh
  tb+=T(X0+11,y,70,a,16,BC,col,'left',st)+T(X0+88,y,80,b,16,BC,col,'left',st)+T(X0+168,y,80,c,16,BC,col,'center',st)+T(X0+tw-91,y,80,d,16,BC,col,'right',st)
 return f'''<div class="c r" style="background:{bg}">{S(f'<rect x="14" y="14" width="372" height="532" rx="16" fill="{pa}" stroke="{I}" stroke-width="2"/><path d="M14 102V30Q14 14 30 14H370Q386 14 386 30V76H322L309 89 322 102Z" fill="{R}" stroke="{I}" stroke-width="2" stroke-linejoin="round"/>')}
 {T(X0,25,330,'Joh Bjelke-Petersen',31,AR,'#fff','left',ar(800,92,'line-height:38px;letter-spacing:-.4px'))}{T(X0+1,64,280,'31st Premier of Queensland, Nationals',18.5,BC,G,'left','font-weight:700;line-height:24px')}{r_}{box(X0,224,W0,1.6,f'background:{I}')}
 {T(X0,231,W0,'Queensland’s longest-serving Premier. Called his press conferences “feeding the chooks”. Resigned in 1987 during the Fitzgerald Inquiry into corruption.',16.5,BC,I,'left','white-space:normal;font-weight:500;line-height:20px;text-wrap:pretty')}{tb}
 {box(X0,463,W0,48,f'background:{I};border-radius:4px')}{box(X0+5,468,38,38,f'overflow:hidden;border-radius:3px;background:{G}','<img src="joh-warm.png" style="width:84px;left:-27px;top:-20px">')}{T(X0+54,465,200,'Leader Unlocked',16.5,BC,G,'left','font-weight:700;line-height:20px')}{T(X0+54,484,220,'Joh Bjelke-Petersen',21,BC,'#fffaf0','left','font-weight:700;line-height:24px')}{lock(X0+W0-25,487,G,I,13)}
 {T(X0,518,170,'Vault Legends, No. 1 of 2',16,BC,I,'left','font-weight:600;line-height:21px')}{T(X0+W0-180,518,180,'Facsimile signature',16,BC,I,'right','font-weight:600;line-height:21px')}{paper(.45,.12)}</div>'''
if __name__=='__main__':
 h='<!doctype html><meta charset=utf-8>'+CSS+SVG
 open('joh.html','w').write(h+'<div class="sheet" id="a" style="grid-template-columns:repeat(2,400px);width:900px">'+front()+back()+'</div>')
 open('pjoh.html','w').write(h+'<style>.c{border-radius:0!important;box-shadow:none!important}</style><div class="w" id="front" style="width:400px;height:560px">'+front()+'</div><div class="w" id="back" style="width:400px;height:560px">'+back()+'</div>')
