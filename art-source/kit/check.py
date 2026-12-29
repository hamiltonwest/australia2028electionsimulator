import json,html,random,base64
R='/home/claude/australia2028electionsimulator/'
C=json.load(open(R+'campaign-v2/collection/catalogue.json'))['cards']
import re
src=open(R+'campaign-v2/collection/series.ts').read()
who={k:v.split(' ') for k,v in re.findall(r" (\w\w):'([^']+)'",src)}
name={x['person']:x['name'] for x in C if x['kind']=='leader'}
S=[('cc','Cabinet-in-Confidence','#8a6a3c','cc-01'),('uh','Upper House','#8e1f2f','uh-01'),('lh','Lower House','#1f6b45','lh-08'),('sh','State Heroes','#27457d','sh-09'),('gw','Green Wave','#10813a','gw-03'),('pe','Please Explain','#c8641c','pe-02'),('cb','The Crossbench','#0b8088','cb-03'),('cn','The Concession','#4d4d4d','cn-02'),('ap','Acting PM','#2d6b4a','ap-06'),('db','The Dispatch Box','#8a6a1c','db-01')]
random.seed(4);own=lambda k:(random.random()<.42)
st={'VIC':('Victoria','#34317c'),'NSW':('New South Wales','#246892'),'QLD':('Queensland','#873051'),'WA':('Western Australia','#8a6217'),'SA':('South Australia','#96333b'),'TAS':('Tasmania','#246757'),'ACT':('ACT','#355c91'),'NT':('Northern Territory','#a24c28')}
E=html.escape
def tick(o):return f'<i class="{"on" if o else ""}"></i>'
def cands(pic):
 h=''
 for k,(n,c) in st.items():
  L=sorted([x for x in C if x['kind']=='candidate' and not x.get('hidden') and x['pool']==k],key=lambda x:x['number'])
  col=1 if len(L)<4 and 0 else 3
  o=[x['person'] in('richard_marles',) or own(x) for x in L]
  rows=''.join(f'<li>{tick(b)}<em>{x["number"][2:]}</em><span>{E(x["name"])}</span></li>' for x,b in zip(L,o))
  h+=f'<section class="st" style="--c:{c}"><h3><b>{k}</b><small>{sum(o)}/{len(L)}</small></h3><ol style="grid-template-rows:repeat({-(-len(L)//3)},auto)">{rows}</ol></section>'
 return h
def ser(k,n,c,p,pic,run):
 L=who[k];rows='';o=0
 for i,x in enumerate(L):
  b=k=='db' or own(x);o+=b
  nm='Albanese and Taylor' if k=='db' else name[x]
  rows+=f'<li>{tick(b)}<em>{i+1}</em><span>{E(nm)}</span></li>'
 im=f'<div class="pic {k}"><img src="file://{R}assets/series/{p}.webp"></div>' if pic else ''
 fr='<div class="free">Yours from the start</div>' if k=='db' else ''
 return f'<section class="se {k}" style="--c:{c}"><h3>{E(n)}<small>{o}/{len(L)}</small></h3><div class="in">{im}<ol>{rows}</ol></div>{fr}</section>'
def tier(t,odds,num,keys,pic,cls=''):
 return f'<div class="tier {cls}"><header><b>{odds}</b><span>{t}</span><small>{num}</small></header><div class="row">'+''.join(ser(*[s for s in S if s[0]==k][0],pic,num) for k in keys)+'</div></div>'
V=[('Portrait','1 in 20',4,150,'curtin','#8a6217'),('Signed Portrait','1 in 40',10,100,'howard','#34317c'),('The Dismissal','1 in 80',2,75,'palace0','#5a3a24'),('Leadership Spill','1 in 120',3,'50 or 25','rudd','#7a2430')]
def vault(pic):
 h=''
 for i,(n,o,q,run,f,c) in enumerate(V):
  got=1 if i==1 else 0
  im=f'<div class="pic v">{"<img src=file://"+R+"assets/legends/"+f+"-flat.webp>" if got else "<b>?</b>"}</div>' if pic else ''
  h+=f'<section class="se vl" style="--c:{c}"><h3>{n}<small>{got}/{q}</small></h3><div class="in">{im}<div class="vv"><b>{o}</b><span>Numbered out of {run}</span><p>'+''.join(tick(j<got) for j in range(q))+'</p></div></div></section>'
 return f'<div class="tier vault"><header><b>Vault Legends</b><span>Take the leader’s place. Always one by the 25th pack without. Names stay secret until found.</span></header><div class="row">{h}</div></div>'
F=''.join(f'<link rel=stylesheet href="node_modules/@fontsource/{x}.css">' for x in('saira-condensed/500','saira-condensed/600','saira-condensed/700','saira-condensed/800','anton/index'))
CSS='''<style>*{box-sizing:border-box;margin:0;padding:0}body{background:#2b2620;font-family:"Saira Condensed";color:#1c1a17;width:max-content}
.page{width:1000px;height:1380px;background:#f2c21b;padding:16px 18px;position:relative;overflow:hidden;display:flex;flex-direction:column;gap:9px}
.wrap{display:flex;gap:26px;padding:26px}
.top{display:flex;align-items:center;justify-content:space-between;background:#14213f;color:#fff;border-radius:8px;padding:9px 18px}.top h1{font:400 34px/1 Anton;letter-spacing:.5px}.top p{font:600 19px/1.2 "Saira Condensed";text-align:right;color:#ffe08a}
h3{background:var(--c);color:#fff;font:700 20px/1 "Saira Condensed";display:flex;justify-content:space-between;align-items:center;padding:6px 10px}h3 small{font:600 17px/1 "Saira Condensed";opacity:.9}
section{background:#fff;border-radius:7px;overflow:hidden;box-shadow:0 0 0 1.5px var(--c)}
ol{list-style:none;padding:5px 9px}li,em,small{font-variant-numeric:tabular-nums}li{display:flex;align-items:center;gap:7px;font:600 18px/1.22 "Saira Condensed";white-space:nowrap}li em{font-style:normal;color:#7b746a;min-width:17px;text-align:right;font-size:16px}
i{flex:none;display:inline-grid;place-items:center;width:15px;height:15px;border:1.6px solid var(--c);border-radius:3px;background:#fff}i.on{background:var(--c)}i.on::after{content:"";width:8px;height:4px;border:solid #fff;border-width:0 0 2.2px 2.2px;rotate:-48deg;translate:0 -1px}
.st{display:flex;background:color-mix(in srgb,var(--c) 9%,#fff)}.st h3{width:74px;flex:none;flex-direction:column;justify-content:center;gap:5px}.st h3 b{font:400 26px/1 Anton}.st ol{flex:1;display:grid;grid-auto-flow:column;grid-template-columns:repeat(3,1fr);padding:4px 12px;column-gap:14px}
.st li{font-size:17.2px;line-height:1.19}.st li em{min-width:24px}
.fill{flex:1;display:flex;flex-direction:column;justify-content:space-between}
.tier{display:flex;flex-direction:column;gap:7px}.tier header{display:flex;align-items:center;gap:12px;background:#14213f;color:#fff;border-radius:7px;padding:6px 12px}.tier header b{font:400 22px/1 Anton;color:#ffd84d;white-space:nowrap}.tier header span{font:600 18px/1.1 "Saira Condensed";flex:1}.tier header small{font:600 17px/1 "Saira Condensed";color:#ffe9a8}
.row{display:grid;gap:8px;align-items:stretch}
.in{display:flex;align-items:flex-start}.in ol{flex:1;min-width:0}
.pic{flex:none;padding:8px 0 8px 9px}.pic img{display:block;width:var(--w,104px);filter:drop-shadow(0 2px 3px #0006)}
.pic.v b{display:grid;place-items:center;width:var(--w,104px);aspect-ratio:400/560;border-radius:6px;background:repeating-linear-gradient(45deg,#2a2622 0 8px,#332e29 8px 16px);color:#e6bd4b;font:400 44px/1 Anton}
.vv{padding:9px 10px;display:flex;flex-direction:column;gap:5px}.vv b{font:400 25px/1 Anton;color:var(--c)}.vv span{font:600 16.5px/1.15 "Saira Condensed";color:#5c564d}.vv p{display:flex;flex-wrap:wrap;gap:4px;margin-top:2px}
</style>'''
def top(t,s):return f'<div class="top"><h1>{t}</h1><p>{s}</p></div>'
left=lambda:f'<div class="page">{top("Candidates","3 in every pack, mostly from the pack’s state<br>At least 1 is new while any are missing")}<div class="fill">{cands(0)}</div></div>'
def right(pic):
 return f'<div class="page R {"P" if pic else "N"}">{top("Leaders","1 in every pack<br>A missing card is more likely")}<div class="fill">'+tier('Everyday series','Most Packs','Numbered out of 1,000',['gw','pe','cb'],pic,'t2')+tier('Parliament series, often from the pack’s state','1 in 5','Numbered out of 250',['cc','uh','lh','sh'],pic,'t1')+tier('Rare series','1 in 15','Numbered out of 250',['cn','ap'],pic,'t3').replace('</section></div></div>','</section>'+ser(*S[9],pic,'')+'</div></div>')+vault(pic)+'</div></div>'
X='''<style>.t1 .row{grid-template-columns:1fr 1fr}.t2 .row{grid-template-columns:462px 1fr 266px}.t3 .row{grid-template-columns:repeat(3,1fr)}.vault .row{grid-template-columns:repeat(4,1fr)}
.lh ol,.sh ol,.gw ol,.cc ol{display:grid;grid-auto-flow:column;column-gap:10px;grid-template-columns:1fr 1fr}.lh ol{grid-template-rows:repeat(11,auto)}.sh ol{grid-template-rows:repeat(9,auto)}.gw ol,.cc ol{grid-template-rows:repeat(6,auto)}
.P .R li,.P li{font-size:16.6px;line-height:1.17;gap:5px}.P li em{font-size:14.5px;min-width:15px}.P i{width:14px;height:14px}.P .in ol{padding:5px 7px}
.P .t1 .pic{--w:114px}.P .t2 .pic{--w:76px}.P .t2 .row{grid-template-columns:440px 1fr 276px}.P .t2 li em{min-width:9px}.P .gw li:nth-child(n+7) em{min-width:14px}.P .t2 li{gap:4px}.P .t3 .pic{--w:100px}.P .vault .pic{--w:98px}.P .pic.db{--w:138px;padding-bottom:2px}
.P .t1 .lh ol,.P .t1 .sh ol,.P .t1 .cc ol,.P .gw ol{column-gap:4px}
.P .db .in{flex-direction:column}.db li span{white-space:normal}
.N li{font-size:18.6px;line-height:1.24}.N .gw li{gap:5px;font-size:18px}.N .gw ol{column-gap:4px;padding:5px 8px}.gw ol{grid-template-columns:auto auto!important;justify-content:space-between}.t3 .row{align-items:stretch}.free{background:#fff;color:#8a6a1c;font:700 17px/1 'Saira Condensed';padding:0 10px 8px 9px}.R li em{min-width:17px}.N .t1 .row{grid-template-columns:1fr 1fr}</style>'''
B='<!doctype html><meta charset=utf-8>'+F+CSS+X
random.seed(4);a=left();b=right(1);random.seed(4);left();c=right(0)
open('ckp.html','w').write(B+f'<div class="wrap">{a}{b}</div>');open('ckn.html','w').write(B+f'<div class="wrap">{a}{c}</div>')
