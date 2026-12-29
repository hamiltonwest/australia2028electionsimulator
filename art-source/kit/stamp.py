import re
_s=open('textured.py').read();_i=_s.index('<filter id="foilf"');FOILF='<svg width="0" height="0" style="position:absolute"><defs>'+_s[_i:_s.index('</filter>',_i)+9]+'</defs></svg>'
STCSS='<link rel=stylesheet href="node_modules/@fontsource/bebas-neue/index.css">'
# the same foil stamp as the first cards: Bebas Neue, gold, rough edges, pressed in a little
def stamp(t,right,cy,dark=False,size=25):
 g='#c98f2e 8%,#ffe9a6 26%,#d9a441 42%,#fff3c4 55%,#c48a2a 70%,#f5d27c 88%' if dark else '#6f490a 24%,#b98a30 38%,#7a500d 48%,#c99c43 57%,#6b4508 72%'
 sh='drop-shadow(0 -1px 0 #0009) drop-shadow(0 .8px 0 #ffffff30)' if dark else 'drop-shadow(0 -.7px 0 #3a250088) drop-shadow(0 1px 0 #ffffffd0)'
 return f"""<div class="stmp" style="position:absolute;left:{right-110}px;top:{cy-15}px;width:110px;height:30px;filter:{sh}"><div style="filter:url(#foilf);width:110px;height:30px"><div style="text-align:right;font:{size}px/30px 'Bebas Neue';letter-spacing:1.5px;white-space:nowrap"><span style="background:linear-gradient(100deg,{g});-webkit-background-clip:text;background-clip:text;color:transparent">{t}</span></div></div></div>"""
