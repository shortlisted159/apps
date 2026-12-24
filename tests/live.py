import asyncio,sys
from playwright.async_api import async_playwright
# Serves the app at http://localhost:8099 and the relay at :8787
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']); er=[]
        async def page(w=390,h=844):
            c=await b.new_context(viewport={'width':w,'height':h}); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200]))
            async def fix(r):
                t=await (await r.fetch()).text(); await r.fulfill(body=t.replace('data-app="axiom"','data-app="axiom" data-base="http://localhost:8787"'),content_type='text/html')
            await g.route('http://localhost:8099/axiom/',fix); return g
        async def play(g,n,wrong=0):
            for i in range(n):
                s=await g.inner_text('.lt-problem'); s=s.replace('×','*').replace('÷','/').replace('−','-').split('=')[0]
                a=str(int(round(eval(s)))); await g.keyboard.type(a); await g.wait_for_timeout(130)
        A=await page(); B=await page()
        await A.goto('http://localhost:8099/axiom/'); await A.click('#raceButton'); await A.fill('.race-dialog input','Ann'); await A.screenshot(path='/tmp/ax1.png'); await A.click('.race-dialog .primary-button'); await A.wait_for_selector('.race-dialog .code'); code=await A.inner_text('.race-dialog .code'); print('room',code); await A.screenshot(path='/tmp/ax2.png')
        await B.goto('http://localhost:8099/axiom/#race='+code); await B.fill('.race-dialog input','Bo'); await B.click('.race-dialog .primary-button')
        for g in (A,B): await g.wait_for_selector('.lt-problem',timeout=9000)
        await A.wait_for_timeout(300); print('same sum',await A.inner_text('.lt-problem')==await B.inner_text('.lt-problem'))
        await asyncio.gather(play(A,9),play(B,5)); await A.wait_for_timeout(400); print('A sees',(await A.inner_text('#rival')).replace('\n',' '),'| B sees',(await B.inner_text('#rival')).replace('\n',' ')); await A.screenshot(path='/tmp/ax3.png')
        await A.wait_for_selector('#resultView.active',timeout=70000); await B.wait_for_selector('#resultView.active',timeout=9000); await A.wait_for_timeout(500)
        for n,g in(('A',A),('B',B)): print(n,await g.inner_text('#resultTitle'),'|',await g.inner_text('#resultCopy'))
        await A.click('#resultPrimary'); await A.wait_for_timeout(300); print('B told:',await B.inner_text('#resultCopy')); await B.click('#resultPrimary'); await A.wait_for_selector('.lt-problem',timeout=9000); print('second race on'); await B.click('#exitGame'); await A.wait_for_timeout(500); print('A sees',(await A.inner_text('#rival')).replace('\n',' '))
        C=await page(); await C.goto('http://localhost:8099/axiom/'); await C.evaluate("AX.launchGame('lightning')"); await C.wait_for_timeout(300); await play(C,4); await C.wait_for_selector('#resultView.active',timeout=70000); await C.wait_for_timeout(700); await C.fill('#board input','Cy'); await C.click('#board button'); await C.wait_for_timeout(600); print('board:',(await C.inner_text('#board')).replace('\n',' ')); await C.screenshot(path='/tmp/ax4.png')
        print('errors',er)
asyncio.run(main())
