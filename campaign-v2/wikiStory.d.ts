export type Bloc={key:string,code:string,seats:string[],/** Above nought leans to Labor. */lean:number}
export type Plan={g:0|1,total:number,partners:{code:string,seats:string[],lean?:number}[],minority:boolean,speaker?:boolean}
type Rows=readonly {name:string,winner:string,primary?:Record<string,number>}[]
export function blocs(rows:Rows,seed:number):Bloc[]
export function formation(rows:Rows,tpp:number,seed:number):Plan
export function agreement(plan:Plan,names:Record<string,string>):string
export function successor(info:unknown):unknown
export function report(election:unknown,record:unknown):string[]
export function campaignStory(campaign:unknown,who:{labor:string,coalition:string,side:string}):string[][]
export function terms(asks:{code:string,seats:string[],ask:string}[]|undefined):string
export function compare(a:{rows:Rows},b:{rows:Rows}):{name:string,state:string,a:string,b:string}[]
