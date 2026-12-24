export type Result={won:boolean,goal:boolean}
export const income={finish:30,win:20,goal:25}
export const costs={candidate:1,leader:2,vault:1000}
export function payout({won,goal}:Result){
 return {tokens:goal?2:1,dust:income.finish+(won?income.win:0)+(goal?income.goal:0)}
}
