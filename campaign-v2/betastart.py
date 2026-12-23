"""Start a beta campaign from the build page, on desktop or phone."""
def _go(p):
 if p.locator('.bd-dock').is_visible():
  p.locator('.bd-steps button').nth(2).click();p.wait_for_timeout(450);p.locator('.bd-dock .bd-start').click()
 else:p.locator('.bd-race .bd-start').click()
 p.locator('.cdesk.bd').wait_for(state='detached');p.locator('.loadScreen').wait_for(state='detached')
def start_local(p,seat='Dickson'):
 p.locator(f'.bd-ticket[data-seat="{seat}"]').click();p.wait_for_timeout(150);_go(p)
def start_national(p,party='ALP'):
 p.locator('.bd-role [data-mode=national]').click();p.locator(f'.bd-ticket[data-party={party}]').click();p.wait_for_timeout(150);_go(p)
