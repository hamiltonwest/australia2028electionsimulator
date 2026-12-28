// `npm run check` plays fewer campaigns in the slow tests. Every rule is still checked on every move.
// `npm test` and `npm run check -- --all` play them all, and also check the totals that need the full number.
export const quick=!!process.env.QUICK
export const few=(all,some)=>quick?some:all
/** Checks on totals across all the campaigns. */
export const inFull=f=>{if(!quick)f()}
