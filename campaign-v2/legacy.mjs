import {createRequire} from 'node:module'
const require=createRequire(import.meta.url)
global.window={}
require("../assets/js/campaign-photos.js")
require("../assets/js/card-art.js")
require('../assets/js/sim-data.js')
for(const n of ['',2,3,4,5]) require('../assets/js/campaign-data'+n+'.js')
export const legacy=window.CAMPAIGN_DATA
