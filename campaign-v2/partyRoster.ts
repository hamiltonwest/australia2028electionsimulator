// The rooms where a leadership contest can be fought.
// SOURCED, December 2026: who sits, for which seat or state, and which job they hold (Wikipedia: Second Albanese ministry, Taylor shadow ministry, Members of the Senate 2025–2028).
// Factions are the ones Wikipedia's faction pages list. Someone on no list, or on two, is "Unaligned".
// INVENTED: nature, concerns, networks, moods, promises and votes. They follow simple rules below and describe nobody's real position.
import {colleagues as invented,networks as inventedNetworks,posts as inventedPosts,type Colleague as Base,type Network,type Policy,type Post as BasePost,type Tendency} from './partyRoomFixture.ts'
import {challengers,roles,type Challenger} from './nationalLeaders.ts'
import margins from './partyMargins.json' with {type:'json'}
import {envoys,jobs,practice,since,type Tier} from './partyJobs.ts'
export type {Network,Policy,Tendency}
export type RoomId='test'|'ALP'|'LIB'
export type Colleague=Omit<Base,'faction'>&{faction:string,seat?:string,/** The job they hold, as written on the list of posts. */holds?:string,job:string,face?:string}
export type Post=BasePost&{holder?:string,/** The challenger has it now. */yours?:true,tier?:Tier,area?:Policy[],house?:'house'|'senate',likes?:Tendency[]}
export type Principal={id:string,name:string,state:string,faction:string}
export type Cast={id:RoomId,party:'ALP'|'COA',room:string,challenger:Principal&{leader:Challenger},leader:Principal,members:Colleague[],byId:Map<string,Colleague>,networks:Network[],posts:Post[],factions:string[],government:boolean,voters:number,majority:number}

type Row=[name:string,where:string,state:string,faction:string,post:number,job:string,holds?:string]
const L='Left',R='Right',U='Unaligned'
const S='Senator'
const alp:Row[]=[
 ['Anthony Albanese','Grayndler','NSW',L,10,'Prime Minister'],['Richard Marles','Corio','VIC',R,10,'Deputy Prime Minister and Defence','deputy'],['Penny Wong',S,'SA',L,8,'Foreign Affairs','foreign'],['Jim Chalmers','Rankin','QLD',R,9,'Treasurer','treasury'],
 ['Katy Gallagher',S,'ACT',L,7,'Finance','finance'],['Don Farrell',S,'SA',R,6,'Trade'],['Tony Burke','Watson','NSW',R,7,'Home Affairs','home'],['Mark Butler','Hindmarsh','SA',L,7,'Health','health'],['Chris Bowen','McMahon','NSW',R,6,'Climate Change and Energy','energy'],
 ['Catherine King','Ballarat','VIC',L,5,'Infrastructure','infrastructure'],['Amanda Rishworth','Kingston','SA',R,5,'Employment'],['Jason Clare','Blaxland','NSW',R,6,'Education','education'],['Michelle Rowland','Greenway','NSW',R,6,'Attorney-General'],['Tanya Plibersek','Sydney','NSW',L,5,'Social Services'],
 ['Julie Collins','Franklin','TAS',L,5,'Agriculture'],['Clare O\'Neil','Hotham','VIC',R,5,'Housing','housing'],['Madeleine King','Brand','WA',R,5,'Resources'],['Murray Watt',S,'QLD',L,5,'Environment','environment'],['Malarndirri McCarthy',S,'NT',L,5,'Indigenous Australians'],['Anika Wells','Lilley','QLD',R,5,'Communications'],
 ['Pat Conroy','Shortland','NSW',L,5,'Defence Industry'],['Anne Aly','Cowan','WA',L,5,'Small Business'],['Tim Ayres',S,'NSW',L,5,'Industry'],
 ['Matt Keogh','Burt','WA',R,3,'Veterans’ Affairs'],['Kristy McBain','Eden-Monaro','NSW',R,3,'Regional Development'],['Andrew Giles','Scullin','VIC',L,3,'Skills'],['Jenny McAllister',S,'NSW',L,3,'NDIS'],['Daniel Mulino','Fraser','VIC',R,3,'Assistant Treasurer'],['Jess Walsh',S,'VIC',L,3,'Early Childhood Education'],['Sam Rae','Hawke','VIC',R,3,'Aged Care'],
 ['Patrick Gorman','Perth','WA',L,2,'Assistant minister'],['Matt Thistlethwaite','Kingsford Smith','NSW',R,2,'Assistant minister'],['Andrew Leigh','Fenner','ACT',U,2,'Assistant minister'],['Ged Kearney','Cooper','VIC',L,2,'Assistant minister'],['Emma McBride','Dobell','NSW',R,2,'Assistant minister'],['Anthony Chisholm',S,'QLD',R,2,'Assistant minister'],
 ['Josh Wilson','Fremantle','WA',L,2,'Assistant minister'],['Julian Hill','Bruce','VIC',L,2,'Assistant minister'],['Rebecca White','Lyons','TAS',L,2,'Assistant minister'],['Andrew Charlton','Parramatta','NSW',R,2,'Assistant minister'],['Nita Green',S,'QLD',L,2,'Assistant minister'],['Peter Khalil','Wills','VIC',R,2,'Assistant minister'],
 ['Susan Templeman','Macquarie','NSW',L,1,'Special envoy'],['Dan Repacholi','Hunter','NSW',R,1,'Special envoy'],['Josh Burns','Macnamara','VIC',R,1,'Special envoy'],['Marion Scrymgour','Lingiari','NT',L,1,'Special envoy'],['Kate Thwaites','Jagajaga','VIC',L,1,'Special envoy'],['Tim Watts','Gellibrand','VIC',R,1,'Special envoy'],['Mark Dreyfus','Isaacs','VIC',R,1,'Special envoy'],
 ...([['Ed Husic','Chifley','NSW',R],['Ash Ambihaipahar','Barton','NSW',L],['Sharon Claydon','Newcastle','NSW',L],['Alison Byrnes','Cunningham','NSW',R],['Carol Berry','Whitlam','NSW',L],['Anne Maree Stanley','Werriwa','NSW',L],['Mike Freelander','Macarthur','NSW',R],['Sally Sitou','Reid','NSW',R],['Jerome Laxale','Bennelong','NSW',L],['Gordon Reid','Robertson','NSW',R],['Meryl Swanson','Paterson','NSW',R],['Fiona Phillips','Gilmore','NSW',L],['Justine Elliot','Richmond','NSW',R],['Zhi Soon','Banks','NSW',L],['David Moncrieff','Hughes','NSW',R],
  ['Sarah Witty','Melbourne','VIC',L],['Jo Briskey','Maribyrnong','VIC',L],['Basem Abdo','Calwell','VIC',L],['Alice Jordan-Baird','Gorton','VIC',R],['Joanne Ryan','Lalor','VIC',U],['Cassandra Fernando','Holt','VIC',R],['Rob Mitchell','McEwen','VIC',R],['Carina Garland','Chisholm','VIC',L],['Mary Doyle','Aston','VIC',L],['Jodie Belyea','Dunkley','VIC',L],['Libby Coker','Corangamite','VIC',L],['Lisa Chesters','Bendigo','VIC',L],['Gabriel Ng','Menzies','VIC',L],['Matt Gregg','Deakin','VIC',R],
  ['Renee Coffey','Griffith','QLD',L],['Madonna Jarrett','Brisbane','QLD',L],['Julie-Ann Campbell','Moreton','QLD',L],['Milton Dick','Oxley','QLD',R],['Shayne Neumann','Blair','QLD',R],['Ali France','Dickson','QLD',L],['Emma Comer','Petrie','QLD',R],['Kara Cook','Bonner','QLD',L],['Rowan Holzberger','Forde','QLD',L],['Matt Smith','Leichhardt','QLD',L],
  ['Zaneta Mascarenhas','Swan','WA',L],['Tania Lawrence','Hasluck','WA',R],['Tracey Roberts','Pearce','WA',U],['Sam Lim','Tangney','WA',R],['Trish Cook','Bullwinkel','WA',L],['Tom French','Moore','WA',L],['Steve Georganas','Adelaide','SA',R],['Tony Zappia','Makin','SA',L],['Matt Burnell','Spence','SA',R],['Louise Miller-Frost','Boothby','SA',L],['Claire Clutterham','Sturt','SA',R],
  ['Jess Teesdale','Bass','TAS',L],['Anne Urquhart','Braddon','TAS',L],['Alicia Payne','Canberra','ACT',U],['David Smith','Bean','ACT',R],['Luke John Gosling','Solomon','NT',R],
  ['Michelle Ananda-Rajah',S,'VIC',R],['Carol Brown',S,'TAS',L],['Raff Ciccone',S,'VIC',R],['Dorinda Cox',S,'WA',U],['Lisa Darmanin',S,'VIC',L],['Josh Dolega',S,'TAS',U],['Richard Dowling',S,'TAS',R],['Varun Ghosh',S,'WA',R],['Karen Grogan',S,'SA',L],['Sue Lines',S,'WA',L],['Corinne Mulholland',S,'QLD',R],['Deborah O\'Neill',S,'NSW',R],['Helen Polley',S,'TAS',R],['Marielle Smith',S,'SA',R],['Tony Sheldon',S,'NSW',R],['Glenn Sterle',S,'WA',R],['Jana Stewart',S,'VIC',R],['Tammy Tyrrell',S,'TAS',U],['Charlotte Walker',S,'SA',L],['Ellie Whiteaker',S,'WA',L]
 ] as [string,string,string,string][]).map(([n,w,s,f]):Row=>[n,w,s,f,0,'Backbencher'])
]
const C='National Right',M='Moderates',K='Centre Right'
const lib:Row[]=[
 ['Angus Taylor','Hume','NSW',C,10,'Leader of the Opposition'],['Jane Hume',S,'VIC',M,10,'Deputy Leader and Employment','deputy'],['Michaelia Cash',S,'WA',C,6,'Shadow Attorney-General'],['Anne Ruston',S,'SA',M,7,'Health','health'],['Tim Wilson','Goldstein','VIC',M,9,'Shadow Treasurer','treasury'],['Andrew Hastie','Canning','WA',C,6,'Industry','industry'],
 ['Jonathon Duniam',S,'TAS',C,7,'Home Affairs','home'],['James Paterson',S,'VIC',C,8,'Defence','defence'],['Claire Chandler',S,'TAS',C,7,'Finance','finance'],['Ted O\'Brien','Fairfax','QLD',M,8,'Foreign Affairs','foreign'],['Julian Leeser','Berowra','NSW',M,6,'Education','education'],['Melissa McIntosh','Lindsay','NSW',K,5,'Social Services'],['Sarah Henderson',S,'VIC',C,5,'Communications'],['Andrew Bragg',S,'NSW',M,5,'Environment and Housing','housing'],['Dan Tehan','Wannon','VIC',C,6,'Energy','energy'],['Phillip Thompson','Herbert','QLD',C,5,'Defence Industry'],
 ['Tony Pasin','Barker','SA',C,3,'Outer shadow ministry'],['Angie Bell','Moncrieff','QLD',M,3,'Outer shadow ministry'],['Aaron Violi','Casey','VIC',C,3,'Outer shadow ministry'],['James McGrath',S,'QLD',M,3,'Outer shadow ministry'],['Matt O\'Sullivan',S,'WA',C,3,'Outer shadow ministry'],
 ['Maria Kovacic',S,'NSW',M,2,'Shadow assistant minister'],['Zoe McKenzie','Flinders','VIC',U,2,'Shadow assistant minister'],['Kerrynne Liddle',S,'SA',M,2,'Shadow assistant minister'],['Cameron Caldwell','Fadden','QLD',C,2,'Shadow assistant minister'],['Garth Hamilton','Groom','QLD',C,2,'Shadow assistant minister'],['Dave Sharma',S,'NSW',M,2,'Shadow assistant minister'],['Leah Blyth',S,'SA',C,2,'Shadow assistant minister'],['Ben Small','Forrest','WA',C,2,'Shadow assistant minister'],['Simon Kennedy','Cook','NSW',C,2,'Shadow assistant minister'],['Henry Pike','Bowman','QLD',C,2,'Shadow assistant minister'],['Dean Smith',S,'WA',U,2,'Shadow assistant minister'],
 ...([['Alex Hawke','Mitchell','NSW',K],['Jason Wood','La Trobe','VIC',U],['Mary Aldred','Monash','VIC',M],['Terry Young','Longman','QLD',C],['Leon Rebello','McPherson','QLD',U],['Scott Buchholz','Wright','QLD',K],['Andrew Wallace','Fisher','QLD',U],['Melissa Price','Durack','WA',M],['Rick Wilson','O\'Connor','WA',C],['Tom Venning','O\'Donoghue','SA',C],['Alex Antic',S,'SA',C],['Wendy Askew',S,'TAS',U],['Slade Brockman',S,'WA',C],['Jessica Collins',S,'NSW',C],['Richard Colbeck',S,'TAS',M],['Andrew McLachlan',S,'SA',K],['Jacinta Nampijinpa Price',S,'NT',C],['Paul Scarr',S,'QLD',M]
 ] as [string,string,string,string][]).map(([n,w,s,f]):Row=>[n,w,s,f,0,'Backbencher'])
]
const values:Record<string,[string,number]>={deputy:['Deputy Leader',10],treasury:['Treasurer',9],foreign:['Foreign Affairs',8],defence:['Defence',8],finance:['Finance',7],home:['Home Affairs',7],health:['Health',7],education:['Education',6],infrastructure:['Infrastructure',5],industry:['Industry',5],energy:['Energy',6],housing:['Housing',5],environment:['Environment',5]}
const lists={ALP:['deputy','treasury','foreign','defence','finance','home','health','education','energy','infrastructure','housing','environment'],LIB:['deputy','treasury','foreign','defence','finance','home','health','education','energy','industry','housing']}
export const idOf=(name:string)=>name.toLowerCase().replace(/[^a-z]+/g,'_')
/** A fixed number for a person, so their invented nature never changes between games. */
const fixed=(s:string)=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619)>>>0;h^=h>>>13;return Math.imul(h,1274126177)>>>0}
const pickFrom=<T,>(list:readonly T[],key:string)=>list[fixed(key)%list.length]
const policies:Policy[]=['health','housing','economy','energy','defence','migration','climate','education']
const portfolio:[RegExp,Policy][]=[[/Health|Aged|NDIS/,'health'],[/Housing|Social/,'housing'],[/Treasur|Finance|Business|Employment/,'economy'],[/Energy|Resources|Industry/,'energy'],[/Defence|Veterans/,'defence'],[/Home Affairs/,'migration'],[/Environment|Climate/,'climate'],[/Education|Skills|Childhood/,'education']]
/** Nature comes from public facts first (a thin margin, a senior job), then from a fixed draw. */
function nature(name:string,post:number,margin?:number):[Tendency,Tendency,Tendency]{
 const first:Tendency=margin!==undefined&&margin<3?'Survivor':post>=7?pickFrom(['Loyalist','Operator','Kingmaker'],name):post>=5?pickFrom(['Loyalist','Pragmatist','Operator','Specialist'],name):post>=1?pickFrom(['Ambitious','Pragmatist','Loyalist','Specialist','Opportunist'],name):pickFrom(['Pragmatist','Ideologue','Cautious','Maverick','Mediator','Opportunist','Young Gun','Specialist'],name)
 const rest=(['Loyalist','Pragmatist','Ideologue','Cautious','Ambitious','Mediator','Opportunist','Specialist','Elder','Young Gun'] as Tendency[]).filter(t=>t!==first)
 const second=pickFrom(rest,name+'2'),third=pickFrom(rest.filter(t=>t!==second),name+'3')
 return [first,second,third]
}
type Factions=string[]
/** The room as it is now: who has come and gone, and the job each of them really has. */
function today(id:'ALP'|'LIB',rows:Row[]):Row[]{
 const {gone,came,rank}=since[id],first=new Map<string,typeof jobs.ALP[number]>();for(const j of jobs[id])if(!first.has(j.holder))first.set(j.holder,j)
 return [...rows.filter(r=>!gone.includes(r[0])),...came.map(([n,s,f]):Row=>[n,S,s,f,0,'Backbencher'])].map(([n,w,s,f,post,job]):Row=>{const j=first.get(n);return [n,w,s,f,rank[n]??post,j&&(post<5||rank[n])?j.name.replace(/^Shadow (?!Assistant|Treasurer|Attorney)/,''):envoys[n]??job]})
}
function build(id:'ALP'|'LIB',rows:Row[],who:Challenger,scenario:string,factions:Factions,real:boolean,late:boolean):Cast{
 const me=challengers[who],leaderName=roles[id==='ALP'?'ALP':'COA'].name,near=(margins as Record<string,Record<string,number>>)[scenario]??(margins as Record<string,Record<string,number>>).blues
 const principal=(n:string):Principal=>{const r=rows.find(r=>r[0]===n)!;return {id:idOf(n),name:n,state:r[2],faction:r[3]}}
 const members:Colleague[]=rows.filter(r=>r[0]!==me.name&&r[0]!==leaderName).map(([name,where,state,faction,post,job,holds])=>{
  const seat=where===S?undefined:where,margin=seat?near[seat]:undefined
  return {id:idOf(name),name:name.replace('Anne Maree','Anne').replace('Luke John','Luke').replaceAll("'",'’'),state,seat,faction,margin,post,job,holds,face:(where===S?'sen-':'')+name.replace('Anne Maree','Anne').replace('Luke John','Luke').toLowerCase().replaceAll("'",'').replaceAll(' ','-'),
   traits:nature(name,post,margin),policy:(real?jobs[id].find(j=>j.holder===name&&j.area)?.area?.[0]:undefined)??portfolio.find(([x])=>x.test(job))?.[1]??pickFrom(policies,name+'p'),wants:post>=9?9:post>=5?post+1:post>=2?post+2:1+fixed(name+'w')%3}
 })
 // A network is a state and a faction. Small ones join up. Its organiser is whoever holds the most senior job.
 const groups=new Map<string,Colleague[]>(),small:Colleague[]=[]
 for(const m of members){const k=m.state+' '+m.faction;groups.set(k,[...groups.get(k)??[],m])}
 const least=id==='ALP'?6:4,networks:Network[]=[]
 for(const [k,list] of [...groups]){if(list.length<least||k.includes(U)){small.push(...list);groups.delete(k)}}
 for(const f of factions){const list=small.filter(m=>m.faction===f);if(list.length>=4)groups.set(f===U?'Unaligned Colleagues':'Smaller States '+f,list)}
 for(const [k,list] of groups){
  const sorted=[...list].sort((a,b)=>b.post-a.post||fixed(a.id)-fixed(b.id)),boss=sorted[0],nid=idOf(k)
  networks.push({id:nid,name:k.replace(' National',' National'),organiser:boss.id})
  const rest=sorted.slice(1).sort((a,b)=>Math.abs(a.post-2)-Math.abs(b.post-2)||fixed(a.id+boss.id)-fixed(b.id+boss.id)),allies=id==='ALP'?4:3
  boss.network=nid;boss.link='organiser';rest.forEach((m,i)=>{m.network=nid;m.link=i<allies?'ally':'associate'})
 }
 const posts:Post[]=real?jobs[id].filter(j=>!j.late||late).map(({holder:h,late:_,...j})=>({...j,...(h===me.name?{yours:true as const}:{holder:h===leaderName?undefined:idOf(h)})})):[...lists[id].map(p=>{const [name,value]=values[p],h=rows.find(r=>r[6]===p)??rows.find(r=>r[4]>=5&&r[5].includes(name));return {id:p,name:(id==='LIB'&&p!=='deputy'?'Shadow ':'')+name,value,holder:h&&h[0]!==me.name&&h[0]!==leaderName?idOf(h[0]):undefined,...(h&&h[0]===me.name?{yours:true as const}:{})}}),
  ...Array.from({length:id==='ALP'?6:4},(_,k)=>({id:'outer'+(k+1),name:id==='ALP'?'Outer Ministry':'Outer Shadow Ministry',value:3})),...Array.from({length:id==='ALP'?6:4},(_,k)=>({id:'assistant'+(k+1),name:id==='ALP'?'Assistant Ministry':'Shadow Assistant',value:2}))]
 const voters=rows.length
 return {id,party:id==='ALP'?'ALP':'COA',room:id==='ALP'?'Labor Caucus':'Liberal Party Room',challenger:{...principal(me.name),leader:who},leader:principal(leaderName),members,byId:new Map(members.map(m=>[m.id,m])),networks,posts,factions,government:id==='ALP',voters,majority:Math.floor(voters/2)+1}
}
function testRoom(real:boolean):Cast{
 const members=invented.map(m=>({...m,job:m.post>=5?'Cabinet minister':m.post>=3?'Outer minister':m.post>=2?'Assistant minister':'Backbencher'}))
 return {id:'test',party:'ALP',room:'Test Room',challenger:{id:'jim_chalmers',name:'Jim Chalmers',state:'QLD',faction:'Right',leader:'jim_chalmers'},leader:{id:'anthony_albanese',name:'Anthony Albanese',state:'NSW',faction:'Left'},members,byId:new Map(members.map(m=>[m.id,m as Colleague])),networks:inventedNetworks,posts:real?inventedPosts.map(p=>{const {holder,...x}=practice[p.id]??{};return {...p,...x,tier:x.tier??'cabinet' as const,...(holder?{holder:members.find(m=>m.name===holder)!.id}:{})}}):inventedPosts,factions:['Right','Left','Unaligned'],government:true,voters:members.length+2,majority:Math.floor((members.length+2)/2)+1}
}
const cache=new Map<string,Cast>()
/** `real` is false for contests begun before the real jobs came in. They keep the room they started with. */
export function castOf(room:RoomId,who:Challenger,scenario:string,real=true,late=true):Cast{
 const key=room+who+scenario+real+late,old=cache.get(key);if(old)return old
 const c=room==='test'?testRoom(real):room==='ALP'?build('ALP',real?today('ALP',alp):alp,who,scenario,[R,L,U],real,late):build('LIB',real?today('LIB',lib):lib,who,scenario,[C,M,K,U],real,late)
 cache.set(key,c);return c
}
export const roomOf=(who:Challenger):RoomId=>challengers[who].side==='ALP'?'ALP':'LIB'
