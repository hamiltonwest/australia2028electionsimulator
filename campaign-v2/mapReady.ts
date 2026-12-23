// How far the campaign map has got, for the loading screen.
export type Stage='outline'|'seats'|'data'|'streets'
const done=new Set<Stage>(),heard=new Set<()=>void>()
export const mapStages=()=>done
export const resetMap=()=>{done.clear()}
export function mapStage(...stages:Stage[]){let news=false;for(const s of stages)if(!done.has(s)){done.add(s);news=true}if(news)heard.forEach(f=>f())}
export function onMapStage(f:()=>void){heard.add(f);return ()=>{heard.delete(f)}}
