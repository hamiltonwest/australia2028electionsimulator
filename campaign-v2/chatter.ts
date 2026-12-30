// The live chat beside the coverage. Every viewer is invented, and nobody says anything about a real person beyond the result.
import {group,gained,abbr,type LiveRow} from './broadcast.ts'
export type Line={id:number,who:string,text:string,ink:string,from?:'host'|'you'}
const people=['kookaburra_kev','sausage.sizzle','Marg from Moe','tallyroomtim','prepollpete','two_party_tess','Darren_W','senate paper origami','jacaranda.j','nan_in_noosa','thongs4prez','the.bin.chicken','Priya in Parramatta','Col & Lorraine','belowtheline_ben','magpie season','Wal from Wagga','quokka_selfie']
const inks=['#7a5af8','#0e9384','#dd2590','#dc6803','#1570ef','#66a80f','#c11574','#026aa2']
const party=(c:string)=>({COA:'the Coalition',LIB:'the Libs',NAT:'the Nats',LNP:'the LNP',CLP:'the CLP',ALP:'Labor',GRN:'the Greens',ON:'One Nation',IND:'an independent',CSA:'Community Strong',KAP:'Katter’s mob',XEN:'Centre Alliance'}[c]??c)
export const line=(id:number,text:string,from?:'host'|'you',you='You'):Line=>({id,text,from,who:from==='host'?'XYZ News':from==='you'?you:people[(id*7+3)%people.length],ink:from==='host'?'#1f6fff':from==='you'?'#0f0f0f':inks[(id*5+1)%inks.length]})
export const opening=(place:string)=>[`Welcome to our live count for ${place}. Say hello and tell us where you’re watching from.`,'here for the maps','snacks ready, phone charged','evening all from Wagga','is it too early to call it','democracy sausage was elite today','first booths always look weird, relax','go you good thing'].map((t,i)=>line(i,t,i?undefined:'host'))
const pick=<T,>(list:readonly T[],k:number)=>list[k%list.length]
/** What someone says when a seat is called. */
export function onSeat(r:LiveRow,k:number){
 const to=party(r.winner),close=r.margin<1.5
 if(gained(r))return pick([r.name+' has gone to '+to,'big one, '+r.name,'did NOT see '+r.name+' coming',r.name+' flips!!','called '+r.name+' at the start of the night, screenshot this',to+' picks up '+r.name+(close?' by a whisker':'')],k)
 if(close)return pick([r.name+' was way too close',r.margin.toFixed(1)+' in '+r.name+', my heart','recount in '+r.name+' surely'],k)
 return pick([r.name+' was never in doubt','no surprises in '+r.name,'boring but fine','how much of the count is in?',r.state+' coming in now'],k)
}
/** And when a booth reports. */
export const onBooth=(name:string,code:string,share:number,k:number)=>name==='Postal Votes'?'here come the postals':pick([name+' '+share.toFixed(0)+' to '+(abbr[code]??code)+', noted','I voted at '+name+'!','queue at '+name+' was huge',(share>62?'massive number at ':'tight one at ')+name,'which way did '+name+' go last time?','small booth, calm down'],k)
export const onCall=(text:string)=>text+'. That’s our call.'
export {group}

/** How the night is going for the candidate whose laptop this is. */
export type Mood='ahead'|'close'|'behind'|'won'|'lost'|'hung'
export const tones=['kind','critical','mean','funny'] as const
export type Tone=typeof tones[number]
/* {n} is the candidate's first name or surname, half and half, and {p} the seat, or Australia. Even the mean ones are about the campaign and the count, never the person's looks, family or private life, and they claim nothing as fact. */
const said:Record<Mood,Record<Tone,string[]>>={
 ahead:{
  kind:['{n} IN THE CHAT 🎉','looking good {n}, keep going','you’ve earned this one {n}','{n} doing the work and it shows','so proud of the volunteers tonight'],
  critical:['don’t celebrate yet {n}, pre-polls are still to come','a lead isn’t a win','ok but what’s the plan for Monday, {n}','fewer emojis, more policies please','I voted for you {n}. don’t waste it'],
  mean:['enjoy it while it lasts {n}','winning by default is still winning I guess','the other side ran a cardboard cutout, congrats','screenshotting this for when the postals land','wow {n} found the emoji button before finding a housing policy'],
  funny:['{n} is refreshing this harder than I am','someone take {n}’s phone away until 11','{n} typing from under a pile of corflutes','campaign manager in shambles right now','put the phone down and thank a volunteer {n} 😂']},
 close:{
  kind:['hang in there {n}!!','come on {n}, one more booth','nerves of steel {n} ❤️','{n} we’re all watching this with you'],
  critical:['should never have been this close {n}','this is what happens when you skip the pre-poll','you needed one more week of doorknocking','half of {p} still doesn’t know what you stand for'],
  mean:['sweating yet {n}?','{n} reacting to a coin toss lol','this close against THAT opponent??','my cat could have run a tighter campaign'],
  funny:['{n} has aged four years since 7 o’clock','nobody breathe','{n} currently bargaining with the postal votes','my heart rate and {n}’s are the same number','it’s giving penalty shootout']},
 behind:{
  kind:['still with you {n}','it’s not over {n}, big booths to come','chin up {n}, you ran hard','proud of you no matter what {n}'],
  critical:['the message never landed {n}','too much telly, not enough doorknocking','you were warned about the outer booths','hard to win when nobody knows your plan'],
  mean:['why are you smiling {n}, you’re losing','log off {n}','has anyone told {n} the score?','bold of you to be in this chat right now','see you at the job centre {n}'],
  funny:['{n} reacting like it’s someone else’s election','sir this is a sausage sizzle','quick, someone knock over the Tally Room','{n} hoping the postals were all sent by relatives','is it too late to demand a best of three']},
 won:{
  kind:['CONGRATULATIONS {n} 🎉🎉','well deserved {n}, get some sleep','{n} you absolute legend','crying happy tears in {p}','the volunteers did this. well done {n}'],
  critical:['now do what you promised {n}','you won, now answer your emails','we’ll be watching {n}','half of {p} didn’t vote for you, remember them too'],
  mean:['three more years of this then','{p} has lowered the bar again','won and STILL posting emojis','congrats on beating nobody {n}','I want a recount of my patience'],
  funny:['{n} gets to keep the parking spot','victory speech better be under four minutes','someone check the democracy sausage budget','{n} about to thank everyone except the intern who did the work','back to not returning my calls 🫡']},
 lost:{
  kind:['you gave it everything {n} ❤️','thank you for your service {n}','head high {n}, you’ll be back','hard night. thanks for having a go {n}','it takes guts to run, {n}'],
  critical:['the campaign lost this in week one','you stopped listening to {p}','maybe next time answer the question','too safe, too late {n}'],
  mean:['imagine losing and then coming on here','worst campaign I’ve seen since I ran for school captain','bye {n} 👋','clear your desk {n}','the only swing you got was out the door'],
  funny:['{n} updating the LinkedIn as we speak','does this mean I can take the corflute down now','free to a good home: 4,000 leftover how-to-votes','{n} still in the chat like the last guest at a wedding','anyway who’s got the sausages']},
 hung:{
  kind:['you’re still in this {n}','go and get those crossbenchers {n}','believe {n}!!','calm heads now {n}'],
  critical:['don’t sell the farm to get there {n}','nobody gave you a majority, take the hint','talk to the crossbench like adults please'],
  mean:['couldn’t even lose properly','76. it’s not that hard to count to {n}','begging season has started'],
  funny:['{n} currently learning the crossbench’s coffee orders','{n} has six missed calls from independents','congratulations to the member for literally anywhere, you’re powerful now','{n} googling “what does Bob want”','nobody won, everybody’s tired, great system']}
}
const toEmoji:Record<string,string[]>={'👏':['{n} clapping for {n} 💀','who is the clap for {n}'],'😮':['even {n} didn’t see that coming','{n} is as shocked as the rest of us'],'😬':['when the CANDIDATE does the grimace…','not the grimace {n} 😭'],'🌭':['{n} on the snags while we sweat','onions on top or underneath {n}? careful, this will cost you votes','the only policy we all agree on']}
const mash=['{n} is just mashing the button now','ok {n} we get it','someone’s staffer just fainted','{n} discovered reactions tonight']
const fill=(text:string,call:string,place:string)=>text.replaceAll('{n}',call).replaceAll('{p}',place)
/** Turns a seed and a name into a starting point, so every count and every pile of lines begins somewhere of its own. */
function spot(seed:number,key:string){let h=(seed^0x9e3779b9)>>>0;for(const c of key){h=Math.imul(h^c.charCodeAt(0),16777619)>>>0}h^=h>>>15;h=Math.imul(h,2246822519)>>>0;return (h^h>>>13)>>>0}
/** Deals lines so that every tone gets its turn and nothing repeats until its pile runs out. */
export function crowd(name:string,place:string,seed=0){
 const at=new Map<string,number>(),take=(key:string,list:readonly string[])=>{const i=at.get(key)??spot(seed,key)%list.length;at.set(key,i+1);const text=list[i%list.length];return fill(text,text.includes('{n}')?call():'',place)}
 // Lines that name the candidate come in twos, one by first name and one by surname, in either order.
 const words=name.replace(/^(Dr|Hon|Mr|Mrs|Ms|Senator)\.? /,'').split(' ')
 let named=0
 function call(){const k=named++;return (spot(seed,'call'+(k>>1))+k)%2?words[0]:words.at(-1)!}
 let tone=spot(seed,'tone')%4
 const one=(mood:Mood,want?:Tone)=>{const t=want??tones[tone++%4];return take(mood+t,said[mood][t])}
 return {one,
  /** What the chat says back when the candidate reacts. */
  back:(emoji:string,mood:Mood,mashing:boolean)=>mashing?[take('mash',mash)]:[take(emoji,toEmoji[emoji]??toEmoji['👏']),one(mood),one(mood),...(tone%3?[one(mood)]:[])]}
}
export const allLines=()=>[...Object.values(said).flatMap(m=>Object.values(m).flat()),...Object.values(toEmoji).flat(),...mash]
export type Comment={who:string,ink:string,text:string,ago:string,likes:number}
/** The comments under a finished stream, one of each kind. */
export function comments(name:string,place:string,mood:Mood,seed:number):Comment[]{
 const c=crowd(name,place,seed),from=spot(seed,'who')%97,when=spot(seed,'when')
 return tones.map((t,i)=>{const l=line(from+i*3,c.one(mood,t));return {who:'@'+l.who.toLowerCase().replace(/[^a-z0-9]+/g,'_').replace(/^_|_$/g,''),ink:l.ink,text:l.text,ago:[2,5,11,24][(i+when)%4]+' minutes ago',likes:[1840,612,955,2307][(i+(when>>>3))%4]+spot(seed,t)%400}}).sort((a,b)=>b.likes-a.likes)
}
