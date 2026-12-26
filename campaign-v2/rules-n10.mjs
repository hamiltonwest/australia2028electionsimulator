// N1.0: the pair rules exactly as they stood at aefb8be, before recipes.ts. Tests compare against this copy.
// Do not edit it. A deliberate rules change gets a new, separately named baseline.
export const rules=daily=>{
 const isForum=c=>c.id==='forum'||c.id==='listen'
 function combo([v,d,c]){
  if(c.meeting)return {name:'',boost:0,discount:0}
  if((v.id==='rival'||daily&&v.contested)&&d.id==='forum'&&c.id==='volunteers')return {name:'Taking the Fight to Them',boost:12,discount:0}
  if(v.id==='platform'&&d.id==='commute')return {name:'Morning Rush',boost:9,discount:1}
  if(v.id==='hall'&&isForum(d))return {name:'Packed Hall',boost:9,discount:1}
  if(v.id==='tv'&&d.id==='night')return {name:'National Audience',boost:11,discount:1}
  if(v.id==='office'&&d.id==='letters')return {name:'Inbox Cleared',boost:10,discount:1}
  if(d.id==='photo'&&c.id==='camera')return {name:'Front Page',boost:10,discount:1}
  if(v.tag==='media'&&d.tag==='media'&&c.tag==='media')return {name:'Prime Time',boost:10,discount:1}
  if(v.tag==='local'&&d.tag==='local'&&c.tag==='local')return {name:'Retail Politics',boost:8,discount:1}
  if(d.tag===c.tag&&d.tag!=='rest')return {name:d.tag==='media'?'On Message':'Ground Game',boost:5,discount:0}
  return {name:'',boost:0,discount:0}
 }
 function comboSlots([v,d,c]){
  if(c.meeting)return [false,false,false]
  if((v.id==='rival'||daily&&v.contested)&&d.id==='forum'&&c.id==='volunteers')return [true,true,true]
  if(v.id==='platform'&&d.id==='commute')return [true,true,false]
  if(v.id==='hall'&&isForum(d))return [true,true,false]
  if(v.id==='tv'&&d.id==='night')return [true,true,false]
  if(v.id==='office'&&d.id==='letters')return [true,true,false]
  if(d.id==='photo'&&c.id==='camera')return [false,true,true]
  if(v.tag==='media'&&d.tag==='media'&&c.tag==='media')return [true,true,true]
  if(v.tag==='local'&&d.tag==='local'&&c.tag==='local')return [true,true,true]
  if(d.tag===c.tag&&d.tag!=='rest')return [false,true,true]
  return [false,false,false]
 }
 return {combo,comboSlots}
}
