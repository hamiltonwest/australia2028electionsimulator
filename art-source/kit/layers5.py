exec(open('back1.py').read().replace("__name__=='__main__'",'False'))
import io,re,base64,os
from playwright.sync_api import sync_playwright
OUT='/home/claude/drafts/spills/'
gold='#b98d3c #f8e6ad #c79a45 #fbeebf #b0832f #c99c43 #d9b45f #f0d891 #fff3cb #e2ba5e #b98a30 #e6c476 #e9cb7c #a67a2c #80560f #8a5d13 #7a500d'.split();wax_='#b01424 #174ba8 #b2182a #164a9f'.split()
sw=lambda h,L,to:re.sub('|'.join(L),to,h)
items={}
k='steps'
for p_ in ('plate','bust','fore','plaque'):items[f'{k}-{p_}']=f'<div class="layer" id="{k}-{p_}">{front(k,(p_,))}</div>'
items['steps-head']=f'<div class="layer" id="steps-head">{title(True)}</div>';items['steps-headdark']=f'<div class="layer" id="steps-headdark">{title(False)}</div>'
for p_ in ():items[f'steps-{p_}dark']=f'<div class="layer" id="steps-{p_}dark" style="filter:brightness(.34)">{front(k,(p_,))}</div>'
items['steps-back']=f'<div class="layer" id="steps-back">{back(k)}</div>'
items['frame']=f'<div class="layer" id="frame">{goldring}</div>'
for i in range(9):items[f'piece{i}']=f'<div id="piece{i}" style="width:{WW+44}px;height:{WH+44}px;overflow:hidden;align-self:flex-start">{piece(i,22)}</div>'
doc=lambda f=lambda x:x:'<!doctype html><meta charset=utf-8>'+f(CSS+defs+'<style>html,body{background:transparent!important}body{padding:0;width:1300px;gap:20px}.card{box-shadow:none!important}.gloss{display:none}</style>'+''.join(items.values()))
sh={}
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox','--allow-file-access-from-files']);g=b.new_page(viewport={'width':1300,'height':1200},device_scale_factor=3)
 for n,h in (('b',doc()),('g0',doc(lambda x:sw(x,gold,'#000000'))),('g1',doc(lambda x:sw(x,gold,'#ffffff'))),('w0',doc(lambda x:sw(x,wax_,'#000000'))),('w1',doc(lambda x:sw(x,wax_,'#ffffff')))):
  open('ly.html','w').write(h);g.goto('file:///tmp/dual/ly.html');g.evaluate('document.fonts.ready');g.wait_for_timeout(900)
  for k in items:
   if n=='b' or 'piece' not in k:sh[n,k]=PI.open(io.BytesIO(g.query_selector('#'+k).screenshot(omit_background=True))).convert('RGBA')
M={}
for k in items:
 q=sh['b',k];q.resize((1000,1400) if 'piece' not in k else (970,int(970*q.height/q.width)),1).save(OUT+k+'.webp',quality=88 if 'piece' not in k else 80,method=6)
 if 'piece' in k or 'bust' in k or 'fore' in k or 'dark' in k:continue
 for m_,nm in (('g','gold'),('w','wax')):
  A=[np.array(sh[m_+x,k]).astype(float) for x in '10'];d=np.clip((A[0][...,:3].max(2)-A[1][...,:3].max(2))*A[0][...,3]/255*1.15-8,0,255)
  if d.max()<40:continue
  z=PI.fromarray(d.astype('uint8')).resize((800,1120),1);w_=PI.new('RGBA',z.size,(255,255,255,0));w_.putalpha(z);f=io.BytesIO();w_.save(f,'WEBP',quality=70,method=6);M[f'{k}-{nm}']='data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
old=json.load(open(OUT+'../masks.json'));old={k:v for k,v in old.items() if k!='steps-back-wax' and not k.split('-')[0] in ('press','seventies','box','gough1','gough2','gough3')};old.update(M);json.dump(old,open(OUT+'../masks.json','w'))
mm=78/980
U=LW/980
json.dump({'order':order,'pieces':[dict(name=q[1],n=q[6],box=[round(max(LX,LX+q[2]*U-1),1),round(LY+q[3]*U-1,1),round(min(WW/q[4]*U+2,LX+LW-max(LX,LX+q[2]*U-1)),1),round(WH/q[4]*U+2,1)]) for q in P9]},open(OUT+'../relic.json','w'))
print({k:len(v)//1024 for k,v in M.items()},[ (k,os.path.getsize(OUT+k+'.webp')//1024) for k in items])
