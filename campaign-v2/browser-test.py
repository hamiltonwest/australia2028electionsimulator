"""Run with Python Playwright while serving the repository root on port 4197."""
import os,sys
from playwright.sync_api import sync_playwright
exe='/usr/bin/chromium' if os.path.exists('/usr/bin/chromium') else None
with sync_playwright() as w:
    b=w.chromium.launch(executable_path=exe,args=['--no-sandbox'])
    for width in [1280,375]:
        p=b.new_page(viewport={'width':width,'height':800})
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.set_default_timeout(5000)
        p.goto('http://127.0.0.1:'+ (sys.argv[1] if len(sys.argv)>1 else '4197')+'/campaign-build/?effects=0')
        p.evaluate("""localStorage.setItem('campaign_v2_dickson_1',JSON.stringify([{action:2,team:1,venue:'Warner'}]))""")
        p.locator('.team .previous').click()
        cards=[]
        for turn in range(10):
            s=p.locator('.stage select')
            s.nth(1).select_option(str(turn%2 if turn!=4 else 2))
            s.nth(2).select_option('1')
            p.locator('.rival').click()
            p.locator('.stage .commit').click()
            if p.locator('dialog[open]').count():
                card=p.locator('dialog').inner_text()
                if not cards:
                    p.reload()
                    p.locator('.team .previous').click()
                    assert p.locator('dialog[open]').inner_text()==card
                    assert p.locator('dialog').evaluate('d=>d.scrollWidth<=d.clientWidth')
                cards.append(card)
                p.locator('.story button').nth((len(cards)-1)%3).click()
                assert not p.locator('dialog').count()
            assert p.evaluate('document.documentElement.scrollWidth<=innerWidth')
        assert len(cards) in (3,4) and len(set(cards))==len(cards)
        print(width,len(cards),p.locator('.score').inner_text())
        p.get_by_text('Replay same seed').click()
        assert 'Turn 1' in p.locator('.score').text_content()
        p.get_by_text('Original Dickson save').click()
        assert 'Turn 2' in p.locator('.score').text_content()
        assert not errors,errors
        p.close()
    b.close()
