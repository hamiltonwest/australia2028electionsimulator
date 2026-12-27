// PR2: a small test room. Every colleague here is invented, so the numbers game can be proven before real members are used.
export type Faction='Left'|'Right'|'Unaligned'
export type Tendency='Loyalist'|'Ambitious'|'Pragmatist'|'Ideologue'|'Operator'|'Survivor'|'Kingmaker'|'Opportunist'|'Mediator'|'Maverick'|'Cautious'|'Young Gun'|'Elder'|'Specialist'
export type Policy='health'|'housing'|'economy'|'energy'|'defence'|'migration'|'climate'|'education'
export type Colleague={id:string,name:string,state:string,faction:Faction,/** Projected margin after preferences. Senators have none. */margin?:number,
 /** Bargaining value of the job they hold now. */post:number,traits:[Tendency,Tendency,Tendency],policy:Policy,/** The least they would call a promotion. */wants:number,
 network?:string,link?:'organiser'|'ally'|'associate'}
export type Network={id:string,name:string,organiser:string}
type Row=[name:string,state:string,faction:Faction,margin:number|undefined,post:number,traits:[Tendency,Tendency,Tendency],policy:Policy,wants:number,network?:string,link?:Colleague['link']]
const rows:Row[]=[
 ['Frank Delaney','NSW','Right',11,8,['Operator','Kingmaker','Loyalist'],'economy',8,'sussex','organiser'],
 ['Nina Sorrell','NSW','Right',4.1,3,['Pragmatist','Loyalist','Ambitious'],'housing',4,'sussex','ally'],
 ['Gus Petrakis','NSW','Right',1.4,0,['Survivor','Operator','Cautious'],'economy',2,'sussex','ally'],
 ['Leila Haddad','NSW','Right',7.8,0,['Young Gun','Loyalist','Ambitious'],'migration',2,'sussex','ally'],
 ['Colin Mabry','NSW','Right',undefined,2,['Cautious','Elder','Loyalist'],'defence',3,'sussex','associate'],
 ['Joanne Tully','NSW','Right',-1.2,0,['Survivor','Pragmatist','Cautious'],'health',2,'sussex','associate'],
 ['Arjun Mehta','NSW','Unaligned',2.9,0,['Ambitious','Specialist','Pragmatist'],'economy',3,'sussex','associate'],
 ['Moira Castellan','VIC','Left',14,7,['Kingmaker','Ideologue','Operator'],'climate',8,'lygon','organiser'],
 ['Dermot Shea','VIC','Left',6.5,3,['Ideologue','Loyalist','Specialist'],'health',5,'lygon','ally'],
 ['Priya Raman','VIC','Left',3.2,0,['Young Gun','Ideologue','Ambitious'],'housing',2,'lygon','ally'],
 ['Tess Okafor','VIC','Left',undefined,0,['Specialist','Loyalist','Mediator'],'climate',2,'lygon','ally'],
 ['Paul Venturi','VIC','Left',8.9,2,['Mediator','Cautious','Elder'],'education',3,'lygon','associate'],
 ['Hazel Brandt','VIC','Left',0.6,0,['Survivor','Ideologue','Cautious'],'health',2,'lygon','associate'],
 ['Sam Whitlock','VIC','Unaligned',5.4,0,['Opportunist','Ambitious','Young Gun'],'housing',2,'lygon','associate'],
 ['Trish Hollis','QLD','Right',2.2,5,['Operator','Survivor','Pragmatist'],'energy',7,'river','organiser'],
 ['Wayne Kerrigan','QLD','Right',-2.4,0,['Survivor','Pragmatist','Loyalist'],'economy',2,'river','ally'],
 ['Bec Tolhurst','QLD','Unaligned',0.9,0,['Survivor','Young Gun','Maverick'],'housing',2,'river','ally'],
 ['Len Fogarty','QLD','Right',undefined,2,['Elder','Loyalist','Cautious'],'defence',3,'river','ally'],
 ['Kirra Doolan','QLD','Left',-0.8,0,['Survivor','Specialist','Ideologue'],'health',2,'river','associate'],
 ['Marcus Vale','NT','Unaligned',1.7,0,['Maverick','Pragmatist','Opportunist'],'energy',3,'river','associate'],
 ['Ann-Marie Quill','WA','Right',3.6,3,['Pragmatist','Ambitious','Operator'],'energy',5],
 ['Dale Hutchins','WA','Left',1.1,0,['Survivor','Cautious','Loyalist'],'defence',2],
 ['Rosa Pellegrino','WA','Unaligned',5.9,0,['Opportunist','Young Gun','Pragmatist'],'economy',2],
 ['Graham Styles','WA','Right',undefined,0,['Elder','Cautious','Mediator'],'energy',1],
 ['Helen Marchetti','SA','Left',9.3,6,['Loyalist','Ideologue','Elder'],'education',7],
 ['Toby Lindqvist','SA','Right',4.4,0,['Ambitious','Opportunist','Young Gun'],'defence',3],
 ['Yasmin Darwish','SA','Left',undefined,3,['Loyalist','Specialist','Mediator'],'climate',4],
 ['Rob Tennant','TAS','Left',2.0,0,['Survivor','Loyalist','Specialist'],'health',2],
 ['Isla Moncrieff','TAS','Unaligned',0.3,0,['Pragmatist','Survivor','Maverick'],'housing',2],
 ['Bronte Achterberg','ACT','Left',18,2,['Ideologue','Mediator','Loyalist'],'climate',4],
 ['Neil Cavanagh','NSW','Left',12,7,['Loyalist','Elder','Operator'],'health',8],
 ['Sally Prentice','VIC','Right',10.4,5,['Loyalist','Pragmatist','Ambitious'],'education',7],
 ['Omar Fayed','NSW','Left',6.8,0,['Maverick','Ideologue','Specialist'],'housing',2],
 ['Jude Hanrahan','VIC','Right',7.1,0,['Opportunist','Pragmatist','Ambitious'],'migration',2]
]
export const colleagues:Colleague[]=rows.map(([name,state,faction,margin,post,traits,policy,wants,network,link])=>({id:name.toLowerCase().replace(/[^a-z]+/g,'_'),name,state,faction,margin,post,traits,policy,wants,network,link}))
export const networks:Network[]=[
 {id:'sussex',name:'Sussex Street',organiser:'frank_delaney'},
 {id:'lygon',name:'Lygon Street',organiser:'moira_castellan'},
 {id:'river',name:'The River Group',organiser:'trish_hollis'}
]
export type Post={id:string,name:string,value:number}
export const posts:Post[]=[
 {id:'deputy',name:'Deputy Leader',value:10},{id:'treasury',name:'Treasurer',value:9},{id:'foreign',name:'Foreign Affairs',value:8},{id:'defence',name:'Defence',value:8},
 {id:'health',name:'Health',value:7},{id:'finance',name:'Finance',value:7},{id:'education',name:'Education',value:6},{id:'infrastructure',name:'Infrastructure',value:5},
 {id:'outer1',name:'Outer Ministry',value:3},{id:'outer2',name:'Outer Ministry',value:3},{id:'assistant1',name:'Assistant Ministry',value:2},{id:'assistant2',name:'Assistant Ministry',value:2}
]
