import postcss from 'postcss'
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
    if(id.endsWith('/assets/css/campaign.css?pack-opening')){
      // Retain the original foil, tear strip, deal and reveal without Classic's global layout.
      const sheet=postcss.parse(css)
      sheet.walkComments(c=>{c.remove()})
      sheet.walkRules(rule=>{
        if(rule.parent.type==='atrule'&&rule.parent.name==='keyframes')return
        const selectors=rule.selectors.filter(s=>/\.pk(?:-|3|b-)/.test(s))
        if(selectors.length)rule.selectors=selectors
        else rule.remove()
      })
      sheet.walkAtRules(rule=>{
        if(rule.name==='keyframes'? !/^(pk|pullGlow|dusted)/.test(rule.params):!rule.nodes?.length)rule.remove()
      })
      return sheet.toString()
    }
    if(!id.endsWith('/assets/css/campaign.css?card-front'))return
    const start=css.indexOf('.cmp .cmp-ltile.tcard{')
    const end=css.indexOf('/* back */',start)
    if(start<0||end<0)throw Error('Review the classic trading card stylesheet')
    const vault=css.indexOf('.tcard.r-V{')
    const locks=css.indexOf('.tcard.locked .tc-lock.vault-lock',vault)
    if(vault<0||locks<0)throw Error('Review Vault frame styles')
    const part=(from,to)=>{
      const a=css.indexOf(from),b=css.indexOf(to,a+from.length)
      if(a<0||b<0)throw Error('Review classic card CSS near '+from)
      return css.slice(a,b)
    }
    return css.slice(start,end)+css.slice(vault,locks)
      +part('/* back */','/* actions under the card */')
      +part('.tc-back{overflow-y:auto!important','.cmp-pcols.one')
      +part('.tcard.foil-1{','/* ---- Pack Reveal Duplicate Dust')
      +part('.tcard.set-done{--sc:', '.tc-set{display:inline-flex')
      +part('/* set frames: engraved guilloche','/* ==== moving light:')
      +part('/* ==== moving light:', '/* ==== Binder sets:')
      +part('/* card backs: the frame stays put','/* the tear strip is cut')
  }}],
  base:'./',
  server:{fs:{allow:['..']}},
  build:{outDir:'../campaign-build',emptyOutDir:true}
})
