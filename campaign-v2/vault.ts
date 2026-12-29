import vault from './vault.json' with {type:'json'}
export {vault}
/** Found only with a Vault Legend. */
export const isLegend=(id:string|undefined)=>!!id&&Object.hasOwn(vault,id)
import standard from './leaders.json' with {type:'json'}
type Adapted=keyof typeof vault|Exclude<keyof typeof standard,'anthony_albanese'|'jim_chalmers'|'tanya_plibersek'>
// Additional cards use local adaptations of three play styles in the Labor pilot.
const styles={
 chris_bowen:'media',richard_marles:'field',tony_burke:'field',mark_butler:'forum',jason_clare:'forum',
 clare_oneil:'media',anika_wells:'forum',madeleine_king:'field',ed_husic:'media',stephen_conroy:'field',
 kristina_keneally:'media',daniel_andrews:'field',bill_shorten:'forum',stephen_smith:'field',kevin_rudd:'media',
 annastacia_palaszczuk:'forum',mark_mcgowan:'field',penny_wong:'media',katy_gallagher:'field',andrew_leigh:'forum',
 michelle_rowland:'forum',murray_watt:'field',julia_gillard:'media',wayne_swan:'media',chris_minns:'forum',
 peter_malinauskas:'field',roger_cook:'forum',
 bob_brown:'forum',paul_keating:'media',john_howard:'field',gough_whitlam:'media',
 robert_menzies:'media',bob_katter:'forum',bob_hawke:'field',john_curtin:'field',
 ben_chifley:'forum',malcolm_fraser:'field',john_gorton:'media',harold_holt:'media',
 john_mcewen:'field',doug_anthony:'field',tim_fischer:'forum',joh_bjelke_petersen:'field',
 don_chipp:'forum',natasha_stott_despoja:'media'
} as const satisfies Record<Adapted,'field'|'forum'|'media'>
export function style(id:string|undefined){
 return id&&Object.hasOwn(styles,id)?styles[id as Adapted]:undefined
}
export function adaptedTraits<T>(traits:Record<'field'|'forum'|'media',T>){
 return Object.fromEntries((Object.keys(styles) as Adapted[]).map(k=>[k,traits[styles[k]]])) as Record<Adapted,T>
}
