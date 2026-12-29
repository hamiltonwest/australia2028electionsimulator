from playwright.sync_api import sync_playwright
import json
W=[('Landslide','Winner'),('Outback','Hero'),('Forest','Fighter')]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page();open('/tmp/dual/ink.html','w').write('<link rel=stylesheet href="node_modules/@fontsource/racing-sans-one/index.css"><p style="font-family:Racing Sans One">Aa</p><canvas id=c></canvas>');g.goto('file:///tmp/dual/ink.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(500)
 M=lambda t,z:g.evaluate("([t,z])=>{const x=document.getElementById('c').getContext('2d');x.font=z+'px \"Racing Sans One\"';const m=x.measureText(t),h=x.measureText('H');return [m.actualBoundingBoxLeft,m.actualBoundingBoxRight,m.actualBoundingBoxDescent,h.actualBoundingBoxAscent]}",[t,z])
 o={}
 for a,c in W:
  z1,z2,gap=24.5,28.5,6.5;A,C=M(a,z1),M(c,z2);d=max(0,C[2]-1)*.45;H=A[3]+gap+C[3]+d;y0=37-H/2;o[a]=dict(x1=round(69-(A[1]-A[0])/2,2),y1=round(y0+A[3],2),x2=round(69-(C[1]-C[0])/2,2),y2=round(y0+A[3]+gap+C[3],2));print(a,c,o[a],'widths',round(A[0]+A[1]),round(C[0]+C[1]))
json.dump(o,open('/tmp/dual/ink.json','w'))
