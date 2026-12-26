/** What changed on the map, one line for each cause. */
export type Line={mark:'gain'|'loss'|'held'|'note',source:string,text:string}
export const Receipts=({of}:{of:readonly Line[]})=>!of.length?<p>Nothing changes on the map.</p>:<ul className="receipts">{of.map((r,i)=><li key={i} data-mark={r.mark}><span className="receiptMark" aria-hidden="true">{{gain:'+',loss:'−',held:'✓',note:'·'}[r.mark]}</span><span><b>{r.source}</b> {r.text}</span></li>)}</ul>
/** The lines worth a place in the plan bar, as one short sentence each. */
export const inBrief=(of:readonly Line[])=>of.filter(r=>r.mark!=='note'||/Expired|No reward/.test(r.text)).map(r=>r.source+' '+(/^[A-Z]{2}/.test(r.text)?r.text:r.text[0].toLowerCase()+r.text.slice(1)))
