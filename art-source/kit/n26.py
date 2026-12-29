import sys,math,cv2,numpy as np,random
src=open('popcard.py').read();src=src.replace('drop-shadow(0 0 1px #fff) drop-shadow(0 0 .8px #fff) ','');exec(src[:src.index('X=idx()')])
A='/home/claude/australia2028electionsimulator/assets/img/'
TB=dict(code='TB',set='True Believers',of=13,c='#d3202c',l='#f2555c',d='#a01420',t='#ffb3ad',x='#4d060d',k='#1f0205',logo=LG+'alp.png',lw=37,lh=25,ly=0)
BC=dict(code='BC',set='Broad Church',of=13,c='#1d5fc4',l='#4b93f0',d='#12439a',t='#a9d0ff',x='#082457',k='#020c22',logo=LG+'lnp.png',lw=36,lh=29.2,ly=0)
# name, place, in parliament, role, before, line, [head top, chin, centre x]
P=[(TB,'Kristy McBain','Eden-Monaro, NSW','Since 2020','Regional Development','Lawyer, Mayor of Bega Valley','Won her by-election by 735 votes.',83,970,455),
(TB,'Matt Keogh','Burt, WA','Since 2016','Veterans’ Affairs','Lawyer','Once led WA’s Law Society.',63,790,435),
(TB,'Andrew Giles','Scullin, Vic','Since 2013','Skills and Training','Lawyer','Worked on the Tampa case.',56,970,440),
(TB,'Daniel Mulino','Fraser, Vic','Since 2019','Assistant Treasurer','Economist, Victorian MP','Born in Italy. Studied at Yale.',32,940,415),
(TB,'Sam Rae','Hawke, Vic','Since 2022','Aged Care and Seniors','Labor State Secretary','The first Member for Hawke.',41,1100,430),
(TB,'Jenny McAllister','Senate, NSW','Since 2015','NDIS Minister','Water and planning executive','Labor’s National President for four years.',57,1010,430),
(TB,'Julian Hill','Bruce, Vic','Since 2016','Citizenship and Customs','Public servant','Port Phillip’s youngest mayor.',70,1060,455),
(TB,'Rebecca White','Lyons, Tas','Since 2025','Assistant Health Minister','Tasmanian Labor Leader','Led Labor to three state elections.',70,930,450),
(TB,'Andrew Charlton','Parramatta, NSW','Since 2022','Cabinet Secretary','Economist','Advised Rudd through the GFC.',103,1060,450),
(TB,'Libby Coker','Corangamite, Vic','Since 2019','Member for Corangamite','Mayor of Surf Coast','Took her seat off Sarah Henderson.',34,870,425),
(TB,'Ali France','Dickson, Qld','Since 2025','Member for Dickson','Journalist, para-athlete','Beat Peter Dutton at the third try.',40,850,425),
(TB,'Sally Sitou','Reid, NSW','Since 2022','Member for Reid','University adviser','Her parents fled Laos.',24,940,455),
(TB,'Dan Repacholi','Hunter, NSW','Since 2022','Envoy for Men’s Health','Olympic pistol shooter','Five Olympics. Then the Hunter.',58,1130,440),
(BC,'Anne Ruston','Senate, SA','Since 2012','Shadow Health','Flower grower','Grew roses in the Riverland.',66,930,430),
(BC,'Claire Chandler','Senate, Tas','Since 2019','Shadow Finance','Risk adviser','Elected to the Senate at 28.',47,830,435),
(BC,'Melissa McIntosh','Lindsay, NSW','Since 2019','Shadow Social Services','Community housing','Won Lindsay back from Labor.',95,960,470),
(BC,'Sarah Henderson','Senate, Vic','2013–19, 2019 on','Shadow Communications','ABC journalist','Lost Corangamite. Back within months.',47,910,440),
(BC,'Andrew Bragg','Senate, NSW','Since 2019','Shadow Housing','Accountant','Wrote a book on fixing super.',26,950,445),
(BC,'Phillip Thompson','Herbert, Qld','Since 2019','Shadow Defence Industry','Soldier','Wounded in Afghanistan in 2009.',64,1010,420),
(BC,'Aaron Violi','Casey, Vic','Since 2022','Shadow Industry and AI','Snack food sales','First to hold the shadow AI job.',21,1020,440),
(BC,'James McGrath','Senate, Qld','Since 2014','Shadow Special Minister of State','Campaign director','Ran the campaign that elected Newman.',82,1000,470),
(BC,'Angie Bell','Moncrieff, Qld','Since 2019','Shadow Sport and Arts','Saxophonist','From the band to the front bench.',70,960,440),
(BC,'Simon Kennedy','Cook, NSW','Since 2024','Shadow Assistant Finance','McKinsey partner','Took over Scott Morrison’s seat.',79,1110,430),
(BC,'Dave Sharma','Senate, NSW','2019–22, 2023 on','Assistant to the Leader','Diplomat','Ambassador to Israel at 37.',20,1010,430),
(BC,'Ben Small','Forrest, WA','2020–22, 2025 on','Assistant, Infrastructure','Ship’s officer','Senator first. Then Forrest.',54,1000,430),
(BC,'Mary Aldred','Monash, Vic','Since 2025','Member for Monash','Franchise Council CEO','Her father was an MP too.',39,950,430)]
_scene=scene
def scene(p,u,n):
 if p['code'] not in('TB','BC'):return _scene(p,u,n)
 q=random.Random(n*31+len(p['set']));o=f'<rect x="20" y="50" width="360" height="430" fill="url(#z{u})"/>'
 if p['code']=='TB':
  # the light on the hill
  cx=200+q.uniform(-26,26);cy=216
  for i in range(30):
   a=math.radians(180+i*180/29+q.uniform(-1.2,1.2));w=math.radians(1.7 if i%2 else 2.7);r=330
   o+=f'<path d="M{cx:.0f} {cy}L{cx+r*math.cos(a-w):.1f} {cy+r*math.sin(a-w):.1f}L{cx+r*math.cos(a+w):.1f} {cy+r*math.sin(a+w):.1f}Z" fill="{p["t"]}" fill-opacity="{.10 if i%2 else .20}"/>'
  o+=''.join(f'<circle cx="{cx:.0f}" cy="{cy}" r="{r}" fill="none" stroke="{p["t"]}" stroke-opacity="{.34-.05*j}" stroke-width="1.2"/>' for j,r in enumerate((44,74,108,146,188)))
  for i,(y,a,op) in enumerate(((216,20,.55),(250,17,.7),(290,14,.85))):
   w=wave(y,a,n*37+i*97,.62);o+=f'<path d="{w}L380 480L20 480Z" fill="url(#y{u}{i+2})"/><path d="{w}" fill="none" stroke="{p["t"]}" stroke-opacity="{.8-.2*i}" stroke-width="{1.7-.2*i}"/>'
 else:
  # a broad church: arch inside arch
  for i,s in enumerate((1.24,1.06,.88,.70)):
   w=150*s;h=196*s;b=430;x0,x1=200-w,200+w;y=b-h*.62;arc=f'M{x0:.0f} {b}V{y:.0f}A{2*w*.92:.0f} {2*w*.92:.0f} 0 0 1 200 {y-2*w*.80:.0f}A{2*w*.92:.0f} {2*w*.92:.0f} 0 0 1 {x1:.0f} {y:.0f}V{b}'
   o+=f'<path d="{arc}Z" fill="{p["l"] if i%2 else p["d"]}" fill-opacity="{.30+.09*i}"/><path d="{arc}" fill="none" stroke="{p["t"]}" stroke-opacity="{.55+.12*i}" stroke-width="{1.8+.4*i}"/>'
  for i in range(-7,8):o+=f'<path d="M200 96L{200+i*46} 430" stroke="{p["t"]}" stroke-opacity=".2" stroke-width="1"/>'
 o+=''.join(f'<circle cx="{q.uniform(34,366):.0f}" cy="{q.uniform(70,330):.0f}" r="{q.uniform(1.2,4.2):.1f}" fill="#fff" opacity="{q.uniform(.10,.40):.2f}"/>' for _ in range(20))
 return o+f'<circle cx="200" cy="150" r="190" fill="url(#o_{u})"/><rect x="20" y="50" width="360" height="430" fill="url(#e{u})"/><rect x="20" y="318" width="360" height="160" fill="url(#f{u})"/>'
# head height on the card, set from eyes to mouth so every face matches, whatever the hair or beard does
HHS={'sam-rae':264,'dan-repacholi':262,'julian-hill':250,'rebecca-white':244,'matt-keogh':246,'libby-coker':240,'anne-ruston':248,'angie-bell':248,'phillip-thompson':238,'ali-france':234,'sally-sitou':234,'simon-kennedy':238,'andrew-bragg':222,'dave-sharma':224}
END=410
def cut(k,t,c,cx,HT=44,K=2.4):
 HH=HHS.get(k,230);a=cv2.imread(f'pop/{k}.png').astype('float32')/255;m=cv2.imread(f'pop/{k}-u2n.png',0)/255.;m=np.clip((m-.42)/.5,0,1).astype('float32');h,w=m.shape
 sen=k in SEN;Y,X=np.mgrid[0:h,0:w].astype('float32')
 if sen:m=np.clip((cv2.GaussianBlur(m,(0,0),5)-.62)/.3,0,1).astype('float32')
 # backdrop colour in the hair: the Senate's red, the House's green. Never touches the face, or a tie.
 fh=c-t;face=((X-cx)/(fh*.36))**2+((Y-(t+fh*.60))/(fh*.46))**2<1;tie=(Y>c)&(abs(X-cx)<fh*.2);safe=cv2.GaussianBlur((face|tie).astype('float32'),(0,0),9)
 e=np.clip(cv2.GaussianBlur((m>.5).astype('float32'),(0,0),18 if sen else 9)*-2+2.1,0,1)
 if k in('claire-chandler','anne-ruston','rebecca-white','libby-coker'):e[:]=1
 if k=='james-mcgrath':m*=1-cv2.GaussianBlur(((X>640)&(Y<800+(X-640)*.62)&(Y>c*.72)&(X>cx+fh*.33)).astype('float32'),(0,0),5)
 rd=np.clip((a[...,2]-a[...,:2].max(2)-.035)/.06,0,1)*(1 if sen else 0);gr=np.clip((a[...,1]-np.maximum(a[...,0],a[...,2])-.012)/.04,0,1)
 # House backdrop seen between strands goes clear rather than grey
 if k in('rebecca-white','libby-coker'):q=cv2.GaussianBlur(a,(0,0),4);gg=np.clip((q[...,1]-np.maximum(q[...,0],q[...,2])-.006)/.022,0,1)*(1-safe);m=m*(1-cv2.GaussianBlur(gg,(0,0),2))
 g=(e*np.maximum(rd,gr)*(1-safe))[...,None];lo=a.min(2,keepdims=True)*np.float32([.95,1,1.12]);a=a*(1-g)+lo*g
 # white line round the person, baked in before anything fades
 K0=HH*K/fh;d=max(3,int(2.2*K/K0/1.0))|1;o=cv2.GaussianBlur(cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(d,d))),(0,0),1.6);w1=m[...,None];a=a*w1+np.float32([.97,.98,1])*(1-w1);m=o*.96
 # clothes carry on past the edge of the photo: below the collar and out along the shoulders, stretched from what's there. Nothing above the chin moves.
 S=(int(400*K),int(560*K));yy,xx=np.mgrid[0:S[1],0:S[0]].astype('float32');py=(yy-HT*K)/K0+t;px=(xx-200*K)/K0+cx
 y0=c+(h-c)*.30;y1=max(h-1,(END-HT)*K/K0+t);r=(y1-y0)/(h-1-y0);u=np.clip((py-y0)/(y1-y0),0,1);sy=np.where(py<y0,py,y0+(h-1-y0)*(r*u/(1+(r-1)*u)))
 dn=np.clip((py-(c-fh*.10))/(fh*.22),0,1);dn=dn*dn*(3-2*dn)
 sx=px.copy()
 for sg,edge in((-1,cx-1),(1,w-2-cx)):
  q=(px-cx)*sg;x0=edge*.62;x1=max(edge,152*K/K0);r=(x1-x0)/(edge-x0);u=np.clip((q-x0)/(x1-x0),0,1);f=x0+(edge-x0)*(r*u/(1+(r-1)*u));f=np.where(q>x1,edge+(q-x1),f);on=q>x0;sx=np.where(on,cx+sg*(q*(1-dn)+f*dn),sx)
 sx=sx.astype('float32');sy=sy.astype('float32');A_=cv2.remap(a,sx,sy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);M_=cv2.remap(m,sx,sy,cv2.INTER_LINEAR)
 # hair that runs off the side of the photo softens there
 side=np.minimum(sx,w-1-sx)*K0/K;M_*=np.maximum(np.clip(side/9,0,1),dn)
 FOOT[k]=END
 cv2.imwrite(f'pop/{k}-fg.png',np.dstack([np.clip(A_*255,0,255),M_*255]).astype('uint8'))
FOOT={};SEN='jenny-mcallister anne-ruston claire-chandler sarah-henderson andrew-bragg james-mcgrath dave-sharma'.split();out=[];cnt={}
for r in P:
 cnt[r[0]['code']]=n=cnt.get(r[0]['code'],0)+1;k=r[1].lower().replace(' ','-');cut(k,*r[7:10]);out.append((n,)+r[:7]+('000',))
F=F
_front=front
def front(n,p,name,*r):
 # the photo's foot sinks into the card's own dark, like the other three sets
 h=_front(n,p,name,*r);y=FOOT[name.lower().replace(' ','-')];u='v'+p['code']+str(n);t='<g transform="translate(-16 -9)">'
 return h.replace(t,f'<defs><linearGradient id="{u}" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="{y-84:.0f}" y2="{y-2:.0f}"><stop offset="0" stop-color="{p["x"]}" stop-opacity="0"/><stop offset=".55" stop-color="{p["x"]}" stop-opacity=".5"/><stop offset="1" stop-color="{p["x"]}"/></linearGradient><clipPath id="c{u}"><path d="{INN}"/></clipPath></defs><rect x="20" y="{y-92:.0f}" width="360" height="{560-y:.0f}" fill="url(#{u})" clip-path="url(#c{u})"/>'+t,1)
tb=[r for r in out if r[1] is TB];bc=[r for r in out if r[1] is BC]
_s=stamp;stamp=lambda *a,**k:''
page([front(*r) for r in tb],5,'tbf.html');page([front(*r) for r in bc],5,'bcf.html');page([back(*r) for r in tb],5,'tbb.html');page([back(*r) for r in bc],5,'bcb.html')
