// Bridges local leaderTraits.ts strengths into national campaign `Effects` (`fx`) for any leader.
import {leaderTraits,dud} from './leaderTraits.ts'
import type {Effects} from './nationalLeaders.ts'

export function nationalTraitsFx(id?:string):Effects{
 if(!id||!Object.hasOwn(leaderTraits,id)||dud(id))return {}
 const p=leaderTraits[id][0][2]
 const fx:Effects={}
 if(p.pp)fx.pp=Math.min(4,p.pp)
 if(p.sup)fx.sup=Math.min(5,p.sup)
 if(p.uni)fx.uni=Math.min(5,p.uni)
 if(p.stand)fx.stand=1
 if(p.shield)fx.shield=.35
 if((p.s??0)>=1)fx.gain=1.1
 if((p.o??0)>=6)fx.risk=-3
 if(p.early)fx.pitch=.5
 return fx
}
