export type Result={won:boolean,goal:boolean}
export const income={tokens:2,finish:60,win:40,goal:50}
export const costs={candidate:1,leader:2,vault:1000}
export function payout({won,goal}:Result){
 return {tokens:income.tokens*(goal?2:1),dust:income.finish+(won?income.win:0)+(goal?income.goal:0)}
}
