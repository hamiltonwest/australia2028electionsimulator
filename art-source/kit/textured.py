s=open('numbered.py').read();exec(s[:s.index("open('num.html'")])
lit=lambda a,e:f'<feDistantLight azimuth="{a}" elevation="{e}"/>'
defs+=f'''<svg width="0" height="0" style="position:absolute"><defs>
<filter id="inkf" x="-6%" y="-8%" width="112%" height="116%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2" seed="4" result="fine"/><feDisplacementMap in="SourceGraphic" in2="fine" scale=".6" xChannelSelector="R" yChannelSelector="G" result="d"/>
<feTurbulence type="fractalNoise" baseFrequency=".045 .06" numOctaves="3" seed="9" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 2.2 0 0 0 -.2" result="t"/><feComposite in="d" in2="t" operator="in" result="body"/>
<feComponentTransfer in="d" result="base"><feFuncA type="linear" slope=".78"/></feComponentTransfer>
<feMorphology in="d" operator="erode" radius=".55" result="er"/><feComposite in="d" in2="er" operator="out" result="ed"/><feFlood flood-color="#0b1f5c" flood-opacity=".6"/><feComposite in2="ed" operator="in" result="edge"/>
<feGaussianBlur in="d" stdDeviation=".7" result="bl"/><feComponentTransfer in="bl" result="bleed"><feFuncA type="linear" slope=".28"/></feComponentTransfer>
<feMerge><feMergeNode in="bleed"/><feMergeNode in="base"/><feMergeNode in="body"/><feMergeNode in="edge"/></feMerge></filter>
<filter id="paint" x="-6%" y="-8%" width="112%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="2" seed="7" result="fine"/><feDisplacementMap in="SourceGraphic" in2="fine" scale=".5" xChannelSelector="R" yChannelSelector="G" result="d"/><feGaussianBlur in="d" stdDeviation=".8" result="b"/><feSpecularLighting in="b" surfaceScale="1.6" specularConstant=".35" specularExponent="14" lighting-color="#fff" result="s">{lit(235,45)}</feSpecularLighting><feDiffuseLighting in="b" surfaceScale="2" diffuseConstant="1.4" lighting-color="#fbfcff" result="f">{lit(235,58)}</feDiffuseLighting><feComposite in="f" in2="d" operator="in" result="f2"/><feOffset in="d" dx=".4" dy="1.2" result="o"/><feGaussianBlur in="o" stdDeviation=".6" result="o2"/><feColorMatrix in="o2" values="0 0 0 0 .01 0 0 0 0 .04 0 0 0 0 .14 0 0 0 .8 0" result="sh"/><feMerge><feMergeNode in="sh"/><feMergeNode in="f2"/></feMerge></filter>
<filter id="linen" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03 .85" numOctaves="2" seed="3" result="h"/><feTurbulence type="fractalNoise" baseFrequency=".85 .03" numOctaves="2" seed="8" result="v"/><feComposite in="h" in2="v" operator="arithmetic" k2=".5" k3=".5" result="w"/><feColorMatrix in="w" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 .5 .5 0 0 0" result="hm"/><feDiffuseLighting in="hm" surfaceScale="1.7" diffuseConstant="1.0" lighting-color="#fff" result="lt">{lit(225,55)}</feDiffuseLighting><feComponentTransfer in="lt"><feFuncR type="linear" slope="1" intercept=".165"/><feFuncG type="linear" slope="1" intercept=".165"/><feFuncB type="linear" slope="1" intercept=".165"/></feComponentTransfer></filter>
<filter id="fibre" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".5" numOctaves="3" seed="21" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="hm"/><feDiffuseLighting in="hm" surfaceScale=".9" diffuseConstant="1.0" lighting-color="#fff" result="lt">{lit(225,55)}</feDiffuseLighting><feComponentTransfer in="lt"><feFuncR type="linear" slope="1" intercept=".17"/><feFuncG type="linear" slope="1" intercept=".17"/><feFuncB type="linear" slope="1" intercept=".17"/></feComponentTransfer></filter>
<filter id="foilf" x="-10%" y="-30%" width="120%" height="160%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="12" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 5 0 0 0 -.7" result="wear"/><feComposite in="SourceGraphic" in2="wear" operator="in" result="foil"/><feComponentTransfer in="SourceGraphic" result="under"><feFuncA type="linear" slope=".72"/></feComponentTransfer>
<feOffset in="SourceAlpha" dy="1" dx=".5" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="top"/><feFlood flood-color="#3c2704" flood-opacity=".85"/><feComposite in2="top" operator="in" result="inner"/>
<feOffset in="SourceAlpha" dy="1.1" dx=".5" result="o3"/><feFlood flood-color="#fffdf0"/><feComposite in2="o3" operator="in" result="lip"/><feGaussianBlur in="SourceAlpha" stdDeviation="1.8" result="p"/><feColorMatrix in="p" values="0 0 0 0 .35 0 0 0 0 .24 0 0 0 0 .08 0 0 0 .3 0" result="press"/>
<feMerge><feMergeNode in="press"/><feMergeNode in="lip"/><feMergeNode in="under"/><feMergeNode in="foil"/><feMergeNode in="inner"/></feMerge></filter>
</defs></svg>'''
edge=','.join(f'{x*.35:.2f}px {x}px 0 {c}' for x,c in enumerate(['#e9dfc8','#cfc2a4','#efe6d1','#d5c9ac','#efe6d1','#a99a78'],1))
CSS+=f'''<style>.card{{box-shadow:{edge},2px 9px 3px #000a,6px 26px 34px -6px #000c}}
.ink{{filter:url(#inkf)!important}}.foil{{filter:url(#paint)!important}}
.tx{{position:absolute;inset:0;mix-blend-mode:multiply;pointer-events:none}}</style>'''
def tex(f,op,w=400,h=560,x=''):return f'<svg class="tx" width="{w}" height="{h}" viewBox="0 0 {w} {h}" style="opacity:{op};{x}"><rect width="{w}" height="{h}" fill="#fff" filter="url(#{f})"/></svg>'
def num(n,run,cx,cy):
 return f'''<div style="left:{cx-50}px;top:{cy-14}px;width:100px;height:30px;filter:url(#foilf)"><div class="a" style="inset:0;text-align:center;font:25px/30px 'Bebas Neue';letter-spacing:1.5px;text-indent:1.5px;white-space:nowrap;background:linear-gradient(100deg,#6f490a 24%,#b98a30 38%,#7a500d 48%,#c99c43 57%,#6b4508 72%);-webkit-background-clip:text;color:transparent">{n:02d}/{run}</div></div>'''
src=open('numbered.py').read()
line=src[src.index("fr={"):src.index("\n",src.index("fr={"))];exec(line)
def tx_front(c):
 i=c.index('</svg>')+6;return c[:i]+tex('linen',.24)+c[i:]
fr={k:tx_front(v) for k,v in fr.items()}
def wax(b):
 w='waxb' if 'id="waxb"' in b else 'wax'
 i=b.index(f'<filter id="{w}"');j=b.index('</filter>',i)+9
 hi='#d3e2ff' if w=='waxb' else '#ffd2c4'
 f=f'''<filter id="{w}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="3" result="b"/><feTurbulence type="fractalNoise" baseFrequency=".11" numOctaves="3" seed="6" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.1 0 0 0 -.12" result="na"/><feComposite in="b" in2="na" operator="arithmetic" k1=".05" k2=".97" result="hm"/><feDiffuseLighting in="hm" surfaceScale="6" diffuseConstant="1.2" lighting-color="#fff" result="d">{lit(235,50)}</feDiffuseLighting><feSpecularLighting in="hm" surfaceScale="5" specularConstant=".42" specularExponent="26" lighting-color="{hi}" result="s">{lit(235,46)}</feSpecularLighting><feComposite in="SourceGraphic" in2="d" operator="arithmetic" k1="1.02" k2=".05" result="c"/><feComposite in="s" in2="SourceAlpha" operator="in" result="s2"/><feMerge result="m"><feMergeNode in="c"/><feMergeNode in="s2"/></feMerge><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>'''
 b=b[:i]+f+b[j:]
 dk,lt=('#041536','#8fb2ee') if w=='waxb' else ('#4a030b','#f08b8f')
 emb=f'filter:drop-shadow(0 -.7px 0 {lt}) drop-shadow(0 1.1px .4px {dk})'
 # the pressed disc gets the same wax grain, and the lettering stands up from it
 q='#0d2f6e' if w=='waxb' else '#8f0f1c'
 a=f'<circle r="51" fill="{q}"';assert a in b;b=b.replace(a,f'<circle r="51" fill="{"#164a9f" if w=="waxb" else "#b2182a"}" filter="url(#{w})"')
 a='<g font-family="Gloock" font-size="14.5"';assert a in b;b=b.replace(a,f'<g style="{emb}" font-family="Gloock" font-size="14.5"')
 a='<circle r="30.5" fill="none"';assert a in b;b=b.replace(a,f'<circle style="{emb}" r="30.5" fill="none"')
 # logo in the middle of the seal
 k=b.rindex('class="lb"' if w=='waxb' else 'class="wm"');m=b.rindex('<div',0,k);n=b.index('</div>',k)+6
 b=b[:m]+f'<div class="a" style="inset:0;{emb}">'+b[m:n]+'</div>'+b[n:]
 return b
def tx_back(b):
 i=b.index('</svg>')+6;b=b[:i]+tex('linen',.24)+b[i:]
 a='<div class="REC" style="';i=b.index('>',b.index(a))+1;b=b[:i]+tex('fibre',.24,352,412,'position:absolute;')+b[i:]
 return wax(b)
bk={k:tx_back(v) for k,v in bk.items()}
c={**{k*2:v for k,v in fr.items()},**{k*2:v for k,v in bk.items()}}
import sys
one='<!doctype html><meta charset=utf-8>'+CSS+defs+'<style>body{width:1500px;padding:20px}</style>'
open('tex.html','w').write(one+''.join(f'<div class="wrap" id="{k}">{v}</div>' for k,v in c.items()))
