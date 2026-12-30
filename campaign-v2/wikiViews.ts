// The three Wikipedia articles, each in its own browser tab.
export type WikiView='article'|'ministers'|'past'
export const wikiViews:{id:WikiView,tab:string,at:string}[]=[
 {id:'article',tab:'2028 Election',at:'2028_Australian_federal_election'},
 {id:'ministers',tab:'Prime Ministers',at:'List_of_prime_ministers_of_Australia'},
 {id:'past',tab:'Past Elections',at:'Past_elections'}
]
