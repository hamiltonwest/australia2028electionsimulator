// C4: how unusual a campaign card is. Rarity is about what a card does, never how strong it is, and it has nothing to do with packs or collected people.
// Each row of fifty has 30 Common, 12 Uncommon, 6 Rare and 2 Legendary. Anything not listed is Common.
import type {Tier} from './officeStock.ts'
export const tiers:Record<Exclude<Tier,'common'>,[string[],string[],string[]]>={
 legendary:[['heartland','van'],['twotown','finalpitch'],['crisisteam','gotv']],
 rare:[['village','factory','library','airport','parade','courthouse'],['stall','presser','nightshift','retreat','review','exclusive_story'],['director','datateam','recruiters','nightcrew','oldhands','momentum']],
 uncommon:[['mine','wharf','storm','childcare','memorial','wind','show','hospital','garden','press_club','estate','rooftop'],['budget','stunt','cross','attack','bbq','podcast','clip','pledge','whistle','sunday','signing','evpush'],['guest','whip','legal','policyunit','speech','streetteam','scrutineers','elders','translators','buscrew','damage','logistics']]
}
const of=new Map<string,Tier>(Object.entries(tiers).flatMap(([t,rows])=>rows.flat().map(id=>[id,t as Tier] as const)))
export const rarityOf=(id:string):Tier=>of.get(id)??'common'
/** Rare cards a row can start with. A whole campaign has one Legendary, in one row. */
export const RARES=3
