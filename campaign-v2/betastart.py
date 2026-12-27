"""Start a beta campaign from the build page, on desktop or phone."""
def seed_collection(p):
 # Gameplay fixtures exercise all tickets. binder-browser.py covers real starter locks.
 from pathlib import Path
 import json
 cards=json.loads((Path(__file__).parent/'collection/catalogue.json').read_text())['cards']
 p.evaluate("""ids=>{
   localStorage.setItem('campaign_v2_pack_editions_1',JSON.stringify(ids))
   window.dispatchEvent(new Event('storage'))
 }""",[c['id'] for c in cards if c['kind']!='vault'])

# Old Rules unless a check asks for something else. 'default' leaves the choice as the page opens it.
def _go(p,rules=None):
 rules=rules or 'Old Rules'
 if p.locator('.bd-dock').is_visible():
  p.locator('.bd-steps button').nth(2).click();p.wait_for_timeout(450)
 if rules!='default':p.get_by_role('radio',name=rules).click()
 if p.locator('.bd-dock').is_visible():p.locator('.bd-dock .bd-start').click()
 else:p.locator('.bd-race .bd-start').click()
 p.locator('.cdesk.bd').wait_for(state='detached');p.locator('.loadScreen').wait_for(state='detached')
def start_local(p,seat='Dickson',rules=None):
 if seat!='Corio':seed_collection(p)
 p.locator(f'.bd-ticket[data-seat="{seat}"]').click();p.wait_for_timeout(150);_go(p,rules)
def start_national(p,party='ALP',rules=None):
 if party!='ALP':seed_collection(p)
 p.locator('.bd-role [data-mode=national]').click();p.locator(f'.bd-ticket[data-party={party}]').click();p.wait_for_timeout(150);_go(p,rules)
