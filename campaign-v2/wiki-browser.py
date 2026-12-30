"""Run against the repository root on port 4917. Uses the beta's dev skip tool."""
import shutil, sys
from playwright.sync_api import sync_playwright
from betastart import start_local

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1440, 'height':860})
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    url = 'http://127.0.0.1:' + sys.argv[1] + '/campaign-build/?effects=1#play'
    tabs = page.locator('.wikiDesk nav button')

    def enter():
        page.goto('about:blank')
        page.goto(url)
        start_local(page, 'Corio')

    def article():
        tabs.nth(1).click()
        frame = page.frame_locator('.wikiPage iframe')
        frame.locator('#story p').first.wait_for()
        assert 'Corio' in frame.locator('#story').inner_text()
        assert frame.locator('.ibsenhemi circle').count() == 76
        return frame

    enter()
    page.locator('.menuButton').first.click()
    page.locator('.devSkip summary').click()
    page.locator('.devSkip select').select_option('22')
    page.locator('.devSkip button.menuRow').click()
    page.locator('.nSkipBtn').first.wait_for()
    assert tabs.nth(1).is_disabled()
    page.locator('.nSkipBtn').first.click()
    frame = article()
    assert frame.locator('#story h2').all_text_contents()[:4] == ['Background', 'Electoral system', 'Campaign', 'Results']
    assert frame.locator('#results + h3').inner_text() == 'House of Representatives'
    assert frame.locator('#house ~ .resultsTable tbody').first.evaluate(
        'body => Array.from(body.rows).slice(0,-1).reduce((sum,row)=>sum+Number(row.cells[row.cells.length-2].textContent),0)') == 150
    frame.locator('.contentsMenu summary').first.click()
    frame.locator('.contentsMenu [data-jump="senate"]').first.click()
    assert frame.locator('#senate').evaluate('el=>document.activeElement===el')
    box = frame.locator('.qf table.wpib').inner_text()
    assert '29 April 2028' in box
    pending = 'Pending' in box
    if not pending:
        tabs.nth(2).click()
        original = frame.locator('.pmscroll').inner_text()
        tabs.nth(1).click()
        assert not frame.locator('[data-pmreroll],#restore').count()
    tabs.nth(3).click()
    assert frame.locator('#past').is_visible() and frame.locator('.pastList').count() == 0
    tabs.nth(1).click()
    with page.expect_download() as download:
        frame.locator('.toolsMenu summary').first.click()
        frame.locator('[data-article]').first.click()
    saved = download.value.path().read_text()
    assert 'Simulated history' in saved and '<script' not in saved and 'data:image' in saved
    tabs.first.click()
    article()
    enter()
    frame = article()
    assert frame.locator('.qf table.wpib').inner_text() == box
    if pending:
        assert not frame.locator('#pmlist').count()
    else:
        tabs.nth(2).click()
        assert frame.locator('.pmscroll').inner_text() == original
        for tab, button in [(1, '[data-ibdl]'), (2, '[data-pmdl]')]:
            tabs.nth(tab).click()
            with page.expect_download() as download:
                frame.locator(button).click()
            assert download.value.path().stat().st_size > 10000
    tabs.nth(1).click()
    for width in (390, 320):
        page.set_viewport_size({'width':width, 'height':820})
        page.wait_for_timeout(350)
        frame.locator('#results button').click()
        assert frame.locator('#house').is_hidden()
        frame.locator('.contentsMenu summary').first.click()
        frame.locator('.contentsMenu [data-jump="house"]').first.click()
        assert frame.locator('#house').is_visible()
        if frame.locator('.seatChanges summary').count():
            frame.locator('.seatChanges summary').first.click()
        assert frame.locator('.resultsTable').evaluate_all(
            'tables=>tables.every(t=>t.scrollWidth<=t.clientWidth+1)')
        assert frame.locator('html').evaluate('el => el.scrollWidth <= innerWidth')
    assert not errors, errors
    print('Passed election reader', 'pending' if pending else 'with timeline')
    browser.close()
