import asyncio,re
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(args=['--disable-features=LocalNetworkAccessChecks,BlockInsecurePrivateNetworkRequests']); er=[]
        async def page(app,w=390,h=844):
            c=await b.new_context(viewport={'width':w,'height':h}); g=await c.new_page(); g.on('pageerror',lambda e:er.append(str(e)[:200]))
            async def fix(r): t=await (await r.fetch()).text(); await r.fulfill(body=t.replace(f'data-app="{app}"',f'data-app="{app}" data-base="http://localhost:8787"'),content_type='text/html')
            await g.route(f'http://localhost:8099/{app}/',fix); await g.goto(f'http://localhost:8099/{app}/'); await g.wait_for_timeout(400); return g
        # Tally on two phones
        A=await page('tally'); await A.locator('.bx').nth(1).click()
        ent=lambda g:g.evaluate("JSON.stringify(TALLY.D.entries)")
        print('A marks',await ent(A)); await A.click('#set'); await A.click('text=Make a code'); await A.wait_for_selector('.pair'); code=await A.inner_text('.pair'); print('code',code); await A.screenshot(path='/tmp/ta1.png')
        B=await page('tally'); await B.click('#set'); await B.fill('.join input','AAAA BBBB CCCC'); await B.click('.join button'); await B.wait_for_timeout(900); print('wrong code:',await B.inner_text('#dlg [role=status]')); await B.fill('.join input',code.lower()); await B.click('.join button'); await B.wait_for_selector('.pair'); print('B has',await ent(B),await ent(A)==await ent(B))
        # both change different days while linked, then the same day later on B
        await B.click('#dlg header button'); await B.locator('.bx').nth(3).click(); await B.wait_for_timeout(2600); await A.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await A.wait_for_timeout(900); print('after B marks one:',await ent(A)==await ent(B),await ent(A))
        await B.locator('.bx').nth(3).click(); await B.wait_for_timeout(2600); await A.evaluate("document.dispatchEvent(new Event('visibilitychange'))"); await A.wait_for_timeout(900); print('after B unmarks it:',await ent(A)==await ent(B),await ent(A))
        await B.reload(); await B.wait_for_timeout(1200); print('B after reload',await ent(B)==await ent(A)); await A.click('text=Delete the shared copy'); await A.wait_for_timeout(900); print('A keeps days',await ent(A)); print('tally errors',er)
        # Expiry Day: the week's table
        X=await page('expiry-day',1280,860); print((await X.inner_text('.wk')).replace('\n',' / ')); await X.click('.wk .btn'); await X.wait_for_timeout(400); await X.locator('button.q').nth(6).click(); await X.wait_for_timeout(200); await X.click('#ticket .send'); await X.wait_for_timeout(300); print('trade:',(await X.inner_text('#toasts')).replace('\n',' ')[:90])
        btns=await X.evaluate("[...document.querySelectorAll('#main button')].map(b=>b.textContent.trim()).filter(t=>t.length<28&&/end|expiry|skip|day|open/i.test(t))"); print(btns)
        await X.screenshot(path='/tmp/ex1.png'); print('errors',er); globals()['X']=X
        for i in range(12):
            if await X.locator('.top form').count(): break
            for t in btns[::-1]:
                l=X.locator('#main button',has_text=t).first
                if await l.count() and await l.is_enabled(): await l.click(); break
            await X.wait_for_timeout(3500)
        if await X.locator('.top form').count():
            await X.fill('.top form input','Mira'); await X.click('.top form button'); await X.wait_for_timeout(700); print('table:',(await X.inner_text('section.top')).replace('\n',' ')); await X.screenshot(path='/tmp/ex2.png'); await X.click('nav [data-v=home]'); await X.wait_for_timeout(700); print((await X.inner_text('.wk')).replace('\n',' / ')); await X.screenshot(path='/tmp/ex3.png')
        print('errors',er)
asyncio.run(main())
