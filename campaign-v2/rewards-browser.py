"""Check practice, fresh results and reloading both kinds of election night, on both sets of rules.
New Rules is started without touching the choice, so this also checks that it is the default."""
import json,os,subprocess,sys
from playwright.sync_api import sync_playwright
from betastart import start_local,start_national

script="globalThis.location={search:'?effects=1'};await import('./national-balance.mjs')"
save=json.loads(subprocess.check_output(['node','--experimental-strip-types','--input-type=module','-e',script,'fixture','1'],
 env={**os.environ,'TICKET':'open','REWARD_FIXTURE':'1'}).splitlines()[-1])
assert len(save['orders'])==21
fresh=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'nationalNight.fixture.json')))
assert len(fresh['orders'])==21 and fresh['rules']=='new'
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for mode,width,rules in [('local',1366,'default'),('national',390,'default'),('local',1366,None),('national',390,None)]:
  tail='_newrules' if rules else ''
  p=b.new_page(viewport={'width':width,'height':840},reduced_motion='reduce')
  p.set_default_timeout(20000)
  errors=[]
  p.on('pageerror',lambda e:errors.append(str(e)) or print(e,flush=True))
  url='http://127.0.0.1:'+sys.argv[1]+'/campaign-build/?effects=1#play'
  p.goto(url)
  pay=p.locator('.campaignPay')
  def enter():
   if mode=='local':start_local(p,'Corio',rules)
   else:start_national(p,'ALP',rules)
  if mode=='local':
   enter()
   p.locator('.menuButton').first.click()
   p.locator('.devSkip summary').click()
   p.locator('.devSkip select').select_option('22')
   p.locator('.devSkip button.menuRow').click()
   pay.get_by_text('Practice run',exact=False).wait_for()
   assert not p.evaluate("localStorage.getItem('es2028_campaign_cards_v1')")
   # Reuse the resulting legal order history as a separate non-practice fixture.
   p.evaluate("""tail=>{const k=Object.keys(localStorage).find(k=>k.includes('campaign_v2_7_blues_Corio')&&k.endsWith('_newrules')===!!tail)
    const s=JSON.parse(localStorage[k]);delete s.practice;localStorage[k]=JSON.stringify(s)}""",tail)
   p.reload()
  else:
   p.evaluate("""([s,tail])=>localStorage.setItem('beta_'+document.querySelector('meta[name=campaign-build]').content+'_campaign_national_1_ALP_blues'+tail,JSON.stringify(s))""",[fresh if rules else save,tail])
  enter()
  if mode=='national' and p.locator('.nSkipBtn').count():p.locator('.nSkipBtn').first.click()
  pay.locator('b').first.wait_for()
  pay.scroll_into_view_if_needed()
  p.wait_for_timeout(500)
  print(mode,rules or 'old',pay.inner_text(),flush=True)
  p.screenshot(path='/tmp/pay-'+mode+'.png')
  def wallet():return p.evaluate("JSON.parse(localStorage.getItem('es2028_campaign_cards_v1'))")
  paid=wallet()
  expected={'leader:anthony_albanese'}
  if mode=='local':expected.add('candidate:richard_marles')
  assert set(paid['betaMastery'])==expected and pay.locator('.careerPay').count()==len(expected)
  assert all(c['runs']==1 for c in paid['betaMastery'].values())
  assert paid['bonusPacks'] in (2,4) and paid['dust'] in (60,100,110,150)
  p.reload()
  enter()
  pay.get_by_text('Already collected',exact=False).wait_for()
  assert wallet()==paid and not errors
  p.close()
 b.close()
