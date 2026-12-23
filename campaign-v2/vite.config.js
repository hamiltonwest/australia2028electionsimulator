import {wikiBuild} from './wikiBuild.mjs'
import {defineConfig} from 'vite'
export default defineConfig({
  // Share the classic card face without applying the national game layout to V2.
  plugins:[wikiBuild,{
    name:'campaign-release',
    apply:'build',
    transformIndexHtml(){
      return [{tag:'meta',attrs:{name:'campaign-build',content:String(Date.now())},injectTo:'head'}]
    }
  },{name:'classic-card-front',enforce:'pre',transform(css,id){
    if(!id.endsWith('/assets/css/campaign.css?card-front'))return
    const start=css.indexOf('.cmp .cmp-ltile.tcard{')
    const end=css.indexOf('/* back */',start)
    if(start<0||end<0)throw Error('Review the classic trading card stylesheet')
    const vault=css.indexOf('.tcard.r-V{')
    const locks=css.indexOf('.tcard.locked .tc-lock.vault-lock',vault)
    if(vault<0||locks<0)throw Error('Review Vault frame styles')
    return css.slice(start,end)+css.slice(vault,locks)
  }}],
  base:'./',
  server:{fs:{allow:['..']}},
  build:{outDir:'../campaign-build',emptyOutDir:true}
})
