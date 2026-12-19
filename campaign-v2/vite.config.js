import {defineConfig} from 'vite'
export default defineConfig({
  // Share the classic card face without applying the national game layout to V2.
  plugins:[{name:'classic-card-front',enforce:'pre',transform(css,id){
    if(!id.endsWith('/assets/css/campaign.css?card-front'))return
    const start=css.indexOf('.cmp .cmp-ltile.tcard{')
    const end=css.indexOf('/* back */',start)
    if(start<0||end<0)throw Error('Review the classic trading card stylesheet')
    return css.slice(start,end)
  }}],
  base:'./',
  server:{fs:{allow:['..']}},
  build:{outDir:'../campaign-build',emptyOutDir:true}
})
