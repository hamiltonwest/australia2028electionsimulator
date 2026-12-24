"""Polling places in the beta: none before early voting, then real centres, then every booth on election day.
Usage: python3 polling-browser.py 4917 [--webkit]"""
import json,os,subprocess,sys,tempfile
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from betastart import start_local,start_national
here=os.path.dirname(os.path.abspath(__file__))
script="""
globalThis.location={search:'?effects=1'}
const b='file://%s/'
await import(b+'allSeats.mjs');const {begin,play,commit,reply,assess}=await import(b+'cardRun.ts'),{combinations}=await import(b+'hand.ts'),{localSites}=await import(b+'places.ts')
const [seat,who,days,seed]=process.argv.slice(2),sites=localSites(seat);let save={...begin(+seed,'anthony_albanese',who),experiment:true},s=play(save,sites)
for(let i=0;i<+days;i++){const l=combinations(s.current).filter(p=>assess(s.g,p,s.previous).cost<=s.stamina);save=commit(save,l[(i*7+3)%%l.length]);s=play(save,sites);if(s.pending){save=reply(save,sites,0);s=play(save,sites)}}
console.log(JSON.stringify({save,stops:s.current[0]}))"""%here
tool=os.path.join(tempfile.mkdtemp(),'run.mjs');open(tool,'w').write(script)
def run(*a):return json.loads(subprocess.run(['node','--experimental-strip-types',tool,*map(str,a)],capture_output=True,text=True,check=True).stdout)
people={'Dickson':'ali_france','Grayndler':'anthony_albanese','Rankin':'jim_chalmers','Sydney':'tanya_plibersek','Corio':'richard_marles','Hotham':'clare_oneil','Lyons':'rebecca_white'}
with sync_playwright() as w:
 b=w.webkit.launch() if '--webkit' in sys.argv else w.chromium.launch(executable_path='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None,args=['--no-sandbox'])
 for width,height in ((1280,720),(390,664),(320,640)):
  for n,(seat,who) in enumerate(people.items()):
   for days in (8,9,15,20):
    game=run(seat,who,days,n+days);stops=game['stops'];p=b.new_page(viewport={'width':width,'height':height});p.set_default_timeout(9000);errors=[];p.on('pageerror',lambda e:errors.append(str(e)))
    p.goto('http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play')
    p.evaluate("""([s,m,v])=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_v2_7_blues_'+s+'_'+m+'_anthony_albanese',v)""",[seat,who,json.dumps(game['save'])])
    start_local(p,seat)
    p.locator('.s0 .pcard').first.wait_for();p.wait_for_timeout(1200)
    # The smallest phones have no room for the map strip.
    shown=p.locator('.geo').evaluate('e=>e.clientHeight')>60
    if shown:assert p.locator('.venuePin').count()==3 and p.locator('.rivalPin').count()==1
    assert p.locator('.stopNo[data-rival]').count()==1
    if shown:assert stops[[bool(c.get('contested')) for c in stops].index(True)]['name'] in p.locator('.rivalPin').get_attribute('title')
    boxes=p.locator('.ballotPin').count()
    if shown:assert (boxes==0) if days<9 else 0<boxes<=11 if days<20 else boxes>=20,(seat,days,boxes)
    words=p.locator('.s0').text_content()
    assert ('% swing' in words)==(9<=days<20 and any(not c.get('poll') and c['tag']!='rest' for c in stops)),(days,words)
    if days==8:assert not any(x in words.lower() for x in ('pre-poll','booth')),words
    cut=p.locator('.s0 .pcard').evaluate_all("es=>es.filter(e=>e.querySelector('.pcNote').scrollHeight>33||e.querySelector('.pcName').scrollHeight>e.querySelector('.pcName').clientHeight+3).map(e=>e.innerText)")
    if cut:print('cut',width,seat,days,cut)
    if width>=390:assert not cut
    assert not errors,errors;p.close()
 b.close();print('polling ok')
