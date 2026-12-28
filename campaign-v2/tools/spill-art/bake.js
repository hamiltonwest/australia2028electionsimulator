const $=s=>document.querySelector(s);let tall=location.hash==='#tall';
const LAMP={wide:{x:208,y:455,gx:208,gy:706,h:235},tall:{x:208,y:938,gx:208,gy:1186,h:235}}
const hull=p=>{p=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const c=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]),half=q=>{const h=[];for(const x of q){while(h.length>1&&c(h.at(-2),h.at(-1),x)<=0)h.pop();h.push(x)}h.pop();return h};return [...half(p),...half([...p].reverse())]}
/** Shadow of a box on the desk: its base, plus its top pushed away from the lamp. Softer the further it reaches. */
function cast(L,{x0,x1,y0,y1,h,o=.6,b0=x0,b1=x1}){
 // b0 and b1 are the back corners: things on the desk are narrower at the back, and so is the dark patch under them.
 const k=Math.min(2.4,h/Math.max(30,L.h-h)),base=[[b0,y0],[b1,y0],[x1,y1],[x0,y1]],top=base.map(([x,y])=>[x+(x-L.gx)*k,y+(y-L.gy)*k]),far=Math.hypot(top[1][0]-x1,top[2][1]-y1),pts=q=>hull(q).map(p=>p.map(n=>Math.round(n)).join()).join(' ')
 return `<polygon points="${pts([...base,...top.map(([x,y],i)=>[base[i][0]+(x-base[i][0])*.45,base[i][1]+(y-base[i][1])*.45])])}" fill="#0a0503" opacity="${o}" filter="url(#b${far>120?2:1})"/><polygon points="${pts([...base,...top])}" fill="#0a0503" opacity="${o*.55}" filter="url(#b${far>120?3:2})"/><polygon points="${pts(base)}" fill="#050201" opacity=".62" filter="url(#b1)"/>`
}
const LAMPART=SCENE.lamp.replace(/<path d=\"M1272 552C1272 590[^>]*>/g,'').replace(/<g transform=\"translate\(-5 7\)[\s\S]*?<\/g>/,'')
/** Every cable has two ends. Lamp to the left socket, laptop charger to the right one, phone line to the wall plate. */
function cables(){
 const line=(d,w=5)=>`<path d="${d}" transform="translate(5 7)" fill="none" stroke="#000" stroke-width="${w+1}" opacity=".4" filter="url(#b0)"/><path d="${d}" fill="none" stroke="#0c0d0c" stroke-width="${w}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4a4b46" stroke-width="${w*.35}" stroke-linecap="round"/>`,dy=tall?480:0
 // The charger: a cable to the wall, a brick on the desk, a thinner cable to the laptop's left side.
 const charge=tall?`${line('M264 1034C264 1075 292 1096 330 1112')}`:`${line('M264 554C264 600 300 640 372 652C420 660 452 664 486 668')}<g><rect x="484" y="664" width="74" height="24" rx="6" fill="#000" opacity=".5" filter="url(#b0)" transform="translate(9 5)"/><path d="M490 656h62l6 22q1 8-7 8h-60q-8 0-7-8z" fill="#2a2b28"/><path d="M490 656h62l3 11h-68z" fill="#4a4c47"/></g>${line('M556 672C620 688 670 694 712 708C748 722 756 744 762 768',3.500)}`
 const plate=`<g transform="translate(0 ${dy})"><rect x="31" y="523" width="46" height="66" rx="4" opacity=".45" filter="url(#b0)" transform="translate(-4 3)"/><rect x="31" y="521" width="46" height="66" rx="4" fill="#d9d6c6"/><rect x="44" y="540" width="20" height="16" rx="2" fill="#3a3c38"/><rect x="46" y="546" width="16" height="16" rx="2" fill="#8fa0b4"/></g>`
 return charge+plate+line(tall?'M54 1042C54 1130 30 1180 60 1300C74 1360 110 1390 140 1420':'M54 562C54 600 40 628 62 646C96 672 150 664 176 700',4)
}
/** What a ministerial office on the north side sees: the lake, the lights on the far shore, Black Mountain and its tower. */
const VIEW=window.VIEWX??(()=>{
 const lights=(y,xs,c='#f1d79a')=>xs.map((x,k)=>`<circle cx="${x}" cy="${y+k%3*2}" r="1.700" fill="${k%4?c:'#ffe9b8'}"/><path d="M${x} ${y+13}v${22+k%3*9}" stroke="${c}" stroke-width="2.200" opacity="${.16+k%3*.05}"/>`).join('')
 const gum=(x,y,k)=>`<g transform="translate(${x} ${y}) scale(${k})"><path d="M-3 96C-1 60-10 40-2 12M0 44C8 30 14 22 22 14" stroke="#0a0f10" stroke-width="6" fill="none"/><ellipse cx="-14" cy="6" rx="30" ry="19"/><ellipse cx="18" cy="-4" rx="32" ry="20"/><ellipse cx="2" cy="-22" rx="27" ry="17"/><ellipse cx="36" cy="14" rx="20" ry="12"/></g>`
 return `<defs><linearGradient id="nsky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d1622"/><stop offset=".62" stop-color="#25344a"/><stop offset="1" stop-color="#3a4557"/></linearGradient><linearGradient id="lake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33435a"/><stop offset="1" stop-color="#18222f"/></linearGradient></defs><rect width="620" height="430" fill="url(#nsky2)"/>
 <path d="M0 236C120 214 230 226 330 212S520 196 620 214V270H0z" fill="#202d3a"/>
 <path d="M-40 268C10 222 40 172 98 160C132 153 158 170 186 196C226 232 270 246 330 268z" fill="#141d25"/>
 <g><path d="M101 160l4-58h8l4 58z" fill="#aab4b8"/><path d="M92 112h34l-5 9h-24z" fill="#c3cccf"/><path d="M95 102h28v8H95z" fill="#8f9a9f"/><path d="M96 104h26v3H96z" fill="#ffdf96"/><path d="M98 95h22v6H98z" fill="#b4bec2"/><path d="M107 95l1-49h2l1 49z" fill="#c9d1d4"/><circle cx="109" cy="45" r="7" fill="#ff5a4a" opacity=".25"/><circle cx="109" cy="45" r="2.600" fill="#ff6a55"/></g>
 <path d="M0 262C90 254 200 260 300 256S520 252 620 258V276H0z" fill="#0f171c"/>
 <rect y="272" width="620" height="74" fill="url(#lake)"/>${lights(264,[14,34,52,79,98,121,150,171,196,224,259,281,318,352,390,428,470,511,560,600])}
 <path d="M0 340C80 330 200 344 320 334S540 330 620 340V430H0z" fill="#0c1314"/><g fill="#0a1011">${gum(16,318,1.100)}${gum(196,336,.900)}${gum(330,326,1.050)}${gum(520,330,1.200)}</g>`
})()
const RIGHT=(()=>{const r=SCENE.right.replace(/^<ellipse[^>]*>/,''),a=r.indexOf('<rect x="0" y="0" width="620"'),b=r.indexOf('<ellipse cx="202.1" cy="394.0"');if(a<0||b<a)throw Error('window');const rest=r.slice(b),end=rest.indexOf('</svg>');return r.slice(0,a)+VIEW+(window.DRY?rest.slice(end):window.VIEWX?rest.slice(0,end).replace(/opacity="\.38"/g,'opacity=".2"').replace(/opacity="\.55"/g,'opacity=".34"')+rest.slice(end):rest)+(window.FRAMEX??'')})()
// On a tall screen the page hangs the desk picture 120 higher than it's drawn here, so everything fits closer together. The wall has to agree with it.
function room(){
 const UP=tall?120:0
 const L=tall?LAMP.tall:LAMP.wide,dy=tall?480:0,W=tall?900:1440,edge=622+dy
 $('#wallArt').innerHTML=`<defs>${SCENE.defs}<linearGradient id="wl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2425"/><stop offset="1" stop-color="#2b3532"/></linearGradient><radialGradient id="warm"><stop offset="0" stop-color="#ffd58a" stop-opacity=".78"/><stop offset=".35" stop-color="#e9b765" stop-opacity=".27"/><stop offset="1" stop-color="#d9a34e" stop-opacity="0"/></radialGradient><linearGradient id="dusk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a5f86"/><stop offset=".62" stop-color="#e49a62"/><stop offset="1" stop-color="#5c4a44"/></linearGradient><filter id="w1" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="16"/></filter></defs>
  <rect x="-600" y="-200" width="2640" height="2200" fill="url(#wl)"/><ellipse cx="${L.x}" cy="${L.y+20-UP}" rx="760" ry="620" fill="url(#warm)"/>
  ${tall?'':`<g>${RIGHT}</g>`}
  <g transform="translate(-1048 ${dy-UP})"><rect x="1254" y="520" width="80" height="48" rx="4" opacity=".4"/><rect x="1252" y="517" width="80" height="48" rx="4" fill="#d9d6c6"/></g>
  <g opacity=".6" filter="url(#w1)" fill="#04080a">${tall?`<rect x="52" y="142" width="862" height="600"/><rect x="50" y="740" width="18" height="370"/><rect x="884" y="740" width="18" height="370"/>`:`<rect x="330" y="6" width="900" height="540"/><rect x="306" y="500" width="20" height="130"/><rect x="1222" y="500" width="20" height="130"/>`}</g>`
 // x0,x1 across, y0,y1 the footprint from back to front, h how tall it stands. Same places as in spill.css.
 const o=tall?[{x0:296,x1:862,b0:322,b1:786,y0:1240,y1:1366,h:225,o:.55},...(window.SLIM?[]:[{x0:26,x1:466,y0:1600,y1:1708,h:118}])]:[{x0:764,x1:1196,b0:776,b1:1108,y0:792,y1:882,h:225,o:.55},...(window.SLIM?[]:[{x0:22,x1:314,y0:812,y1:887,h:96}]),{x0:1262,x1:1372,y0:862,y1:888,h:115,o:.42}]
 $('#deskArt').innerHTML=`<defs>${[4,9,20,40].map((b,i)=>`<filter id="b${i}" x="-60%" y="-90%" width="220%" height="280%"><feGaussianBlur stdDeviation="${b}"/></filter>`).join('')}<radialGradient id="poolw"><stop offset="0" stop-color="#ffe0a0" stop-opacity=".95"/><stop offset=".45" stop-color="#f0b860" stop-opacity=".5"/><stop offset="1" stop-color="#d99c48" stop-opacity="0"/></radialGradient><radialGradient id="cool"><stop offset="0" stop-color="#cfe9e2" stop-opacity=".34"/><stop offset="1" stop-color="#cfe9e2" stop-opacity="0"/></radialGradient></defs>
  <g transform="translate(0 ${dy})">${SCENE.desk}</g><rect x="-600" y="${edge+300}" width="2640" height="1200" fill="#2a180d"/><linearGradient id="near" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a180d" stop-opacity="0"/><stop offset="1" stop-color="#2a180d"/></linearGradient><rect x="-600" y="${edge+90}" width="2640" height="212" fill="url(#near)"/><rect x="-600" y="${edge}" width="2640" height="1500" fill="#05080a" opacity=".2"/>
  <ellipse cx="${L.gx}" cy="${L.gy+46}" rx="${tall?640:760}" ry="${tall?420:210}" fill="url(#poolw)"/>
  <polygon points="${tall?'300,1186 330,1184 900,1240 900,1290':'290,712 318,706 1060,690 1060,712'}" fill="#0a0503" opacity=".28" filter="url(#b2)"/>
  ${o.map(x=>cast(L,x)).join('')}<ellipse cx="${tall?570:990}" cy="${tall?1330:880}" rx="250" ry="${tall?70:40}" fill="url(#cool)"/>
  <g transform="translate(${tall?1536:1536} ${dy}) scale(-1 1)">${LAMPART}</g>${cables()}`
}
room()
