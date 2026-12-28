// How colleagues come across on the phone. Described, never quoted, because many of them are real people and all of this is invented.
import type {Tendency} from './partyRoomFixture.ts'
type Three=[open:string,against:string,close:string]
export const manner:Record<Tendency,Three>={
 Loyalist:['talks about loyalty first, and asks what has changed.','says the leader deserves better than this.','is torn, and sounds like they haven’t slept.'],
 Ambitious:['wants to know who is already with you, and what they were offered.','has plans of their own, and you’re in the way of them.','is thinking about the next ministry more than this one.'],
 Pragmatist:['asks what the numbers look like under you.','can’t see that you’d do any better.','thinks you might be the better bet.'],
 Ideologue:['wants to know what you believe, not what you’d say.','doesn’t trust where you’d take the party.','likes where you’d take the party.'],
 Operator:['doesn’t give anything away for free.','is already working for someone else.','has a list, and you’re on it.'],
 Survivor:['asks about their own seat within a minute.','thinks a fight now would finish them off.','has seen the local polling and is ready to listen.'],
 Kingmaker:['wants you to know how many people listen to them.','would rather choose the next leader than be told.','is enjoying being asked.'],
 Opportunist:['asks who’s winning.','thinks you’re losing.','can feel which way this is going.'],
 Mediator:['wants to know if this can be settled quietly.','thinks you’re making it worse.','thinks you might bring people together.'],
 Maverick:['enjoys not telling you.','would vote against anyone who rang this late.','likes that you’re not supposed to be doing this.'],
 Cautious:['wants to know what happens if you lose.','wants no part of it.','would come across if they weren’t first.'],
 'Young Gun':['asks why it always has to be the same faces.','thinks you’re one of the same faces.','is ready for something new.'],
 Elder:['has seen four of these and lost friends in all of them.','thinks you should wait your turn.','remembers when they were in your place.'],
 Specialist:['takes you straight to their own subject.','isn’t impressed by your grasp of the detail.','likes that you’ve read their work.']
}
export const nature:Record<Tendency,string>={Loyalist:'Sticks by leaders',Ambitious:'Wants a bigger job',Pragmatist:'Follows what works',Ideologue:'Policy first',Operator:'Makes deals',Survivor:'Protects their seat',Kingmaker:'Waits for leverage',Opportunist:'Follows momentum',Mediator:'Wants peace',Maverick:'Won’t be told',Cautious:'Won’t go first','Young Gun':'Wants renewal',Elder:'Values continuity',Specialist:'Wants a say on their subject'}
export const hearing=(t:Tendency,est:number)=>manner[t][est<=-21?1:est>=8?2:0]
