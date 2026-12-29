export type Result={won:boolean,goal:boolean}
/** An average player, winning and meeting their target half the time, owns everything in 40 to 50 games. Check any change with collection-balance.mjs. */
export const income={tokens:5,winTokens:2,goalTokens:2,finish:60,win:40,goal:50}
/** Tokens for a pack. */
export const PACK=1
export function payout({won,goal}:Result){
 return {tokens:income.tokens+(won?income.winTokens:0)+(goal?income.goalTokens:0),dust:income.finish+(won?income.win:0)+(goal?income.goal:0)}
}
