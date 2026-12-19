// A release owns its run slots. An older tab cannot replace a new build's save.
export const trial=new URLSearchParams(location.search).get('effects')==='1'
const release=document.querySelector<HTMLMetaElement>('meta[name="campaign-build"]')?.content??'dev'
export const trialPrefix=trial?'beta_'+release+'_':''
