import asyncio, json, sys
from playwright.async_api import async_playwright
YEARS=sys.argv[1].split(',') if len(sys.argv)>1 else ['1932','1936','1948','1952','1960','1964','1968','1972','1980','1984','1992','1996','2000','2008','2016','2020','2024']
N=int(sys.argv[2]) if len(sys.argv)>2 else 30
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); res=[]
        for i,y in enumerate(YEARS):
            pg=await (await b.new_context(viewport={'width':1300,'height':900})).new_page(); perr=[]
            pg.on('pageerror',lambda e:perr.append(str(e)[:200])); pg.on('console',lambda m: m.type=='error' and 'Failed to load resource' not in m.text and perr.append(m.text[:200]))
            await pg.goto('http://localhost:8765/wiki-studio.html',wait_until='networkidle'); await pg.select_option('#ws-country','US'); await pg.wait_for_timeout(600)
            ids=await pg.evaluate("Object.fromEntries(WS.ui.profile().pages.map(p=>[p.type,p.id]))")
            await pg.evaluate("id=>document.querySelector(`#ws-nav [data-page=\"${id}\"]`).click()",ids['uspres']); await pg.wait_for_timeout(1000)
            await pg.click('[data-mode=edit]'); await pg.wait_for_timeout(200)
            await pg.add_script_tag(path='/home/claude/scripts/stress.js')
            for _ in range(60):
                if await pg.evaluate("!!WS_US.leanData"): break
                await pg.evaluate("WS_US.ensureLeanData && WS_US.ensureLeanData()"); await pg.wait_for_timeout(250)
            SEEDIDX={'1932':0,'1936':1,'1948':2,'1952':3,'1960':4,'1964':5,'1968':6,'1972':7,'1980':8,'1984':9,'1992':10,'1996':11,'2000':12,'2008':13,'2016':14,'2020':15,'2024':16}
            r=await pg.evaluate("([y,s,n])=>STRESS(y,s,n)",[y,1000+SEEDIDX.get(y,i)*7,N])
            r['pageErrors']=perr; res.append(r)
            print(y, 'errors', len(r['errors']), 'pageErr', len(perr), flush=True)
            await pg.close()
        json.dump(res,open('/tmp/stress.json','w'),indent=1)
        await b.close()
asyncio.run(main())
