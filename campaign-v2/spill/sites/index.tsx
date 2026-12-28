// The other tabs in the laptop's browser. Each is its own website, with its own look and its own pages. Every site is invented, and none copies a real one.
import type {ReactNode} from 'react'
import type {App} from '../Laptop'
import {Corridor} from './Corridor'
import {Ledger} from './Ledger'
import {Legwork} from './Legwork'
import {Plainview} from './Plainview'
import {Record as Paper} from './Record'
import {Week} from './Week'
import type {Props} from './shared'
/** What each tab is called, where it lives and its small picture. */
export const sites:Record<App,{tab:string,at:string,icon:ReactNode,ink:string}>={
 Mail:{tab:'Inbox',at:'mail.parloffice.au/inbox',ink:'#0f5c46',icon:<path d="M2 4h12v9H2zM2 4l6 5 6-5"/>},
 Jobs:{tab:'Jobs',at:'legwork.au/board',ink:'#6b3fd4',icon:<path d="M3 3h3v10H3zM10 3h3v6h-3z"/>},
 Networks:{tab:'Networks',at:'corridor.au',ink:'#1261a8',icon:<path d="M8 3.500a2 2 0 1 0 .01 0M3.500 10a2 2 0 1 0 .01 0M12.500 10a2 2 0 1 0 .01 0M7 7l-2.500 3M9 7l2.500 3"/>},
 Polling:{tab:'Polling',at:'plainviewpolls.au',ink:'#c2410c',icon:<path d="M3 13V8M8 13V3M13 13v-7"/>},
 Promises:{tab:'Promises',at:'sheets.parloffice.au/private',ink:'#157347',icon:<path d="M2.500 3h11v10h-11zM2.500 6.500h11M2.500 10h11M6.500 3v10"/>},
 Calendar:{tab:'Calendar',at:'calendar.parloffice.au',ink:'#1a73c9',icon:<path d="M2.500 4h11v9.500h-11zM2.500 7h11M5.500 2.500v3M10.500 2.500v3"/>},
 News:{tab:'News',at:'thecapitalrecord.au',ink:'#1b1b1b',icon:<path d="M4 13V3h5a2.800 2.800 0 0 1 0 5.600H4M8.500 8.600L12.500 13"/>}
}
export const address=(a:App,page='')=>sites[a].at+(page?'/'+page.toLowerCase().replaceAll('_','-'):'')
export const Fav=({of:a}:{of:App})=><i className="sp-fav" style={{background:sites[a].ink}} aria-hidden="true"><svg viewBox="0 0 16 16">{sites[a].icon}</svg></i>
const pages={Jobs:Legwork,Networks:Corridor,Polling:Plainview,Promises:Ledger,Calendar:Week,News:Paper}
export function Site({app,...p}:Props&{app:Exclude<App,'Mail'>}){const Page=pages[app];return <Page {...p}/>}
