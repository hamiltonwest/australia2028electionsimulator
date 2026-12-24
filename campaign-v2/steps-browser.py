"""Exercise setup tab selection during animated taps, quick reversals and swipes."""
import shutil, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as w:
    webkit = '--webkit' in sys.argv
    browser = w.webkit.launch() if webkit else w.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    for width, motion in [(393, 'no-preference'), (320, 'reduce')]:
        page = browser.new_page(viewport={'width': width, 'height': 852}, is_mobile=True, has_touch=True, reduced_motion=motion)
        page.goto('http://127.0.0.1:' + sys.argv[1] + '/campaign-build/?effects=1#play')
        tabs = page.locator('.bd-steps button')
        tabs.first.wait_for()
        page.wait_for_timeout(850)
        page.evaluate("""()=>{
          const root=document.querySelector('.bd'), strip=document.querySelector('.bd-cols')
          window.changes=[]
          new MutationObserver(()=>changes.push(+root.dataset.step))
            .observe(root,{attributes:true,attributeFilter:['data-step']})
          window.position=()=>[+root.dataset.step,strip.scrollLeft/strip.clientWidth]
        }""")

        def check(expected):
            page.wait_for_timeout(750)
            changes, (step, offset) = page.evaluate('[changes,position()]')
            assert changes == expected, (width, changes, expected)
            assert step == expected[-1] and abs(offset-step)*width < 2, (width, step, offset)
            page.evaluate('changes=[]')

        for sequence in [[2], [0], [1], [2], [1], [0], [2, 0, 1, 2]]:
            for step in sequence:
                tabs.nth(step).tap()
                page.wait_for_timeout(60)
            check(sequence)
        if not webkit:
            touch = page.context.new_cdp_session(page)
            for direction, target in [(-1, 1), (-1, 0), (1, 1)]:
                for i in range(13):
                    x = width * (.5 + direction * (.34 - .68*i/12))
                    touch.send('Input.dispatchTouchEvent', {'type':'touchStart' if not i else 'touchMove','touchPoints':[{'x':x,'y':395}]})
                    page.wait_for_timeout(16)
                touch.send('Input.dispatchTouchEvent', {'type':'touchEnd','touchPoints':[]})
                check([target])
        page.close()
    browser.close()
    print('Mobile setup navigation passed')
