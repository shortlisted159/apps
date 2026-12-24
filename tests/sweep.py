import asyncio,sys
from playwright.async_api import async_playwright
A=['axiom','barb','birth-star','dry-run','expiry-day','grain','gym-buddy','horizon','keyprint','morsel','polymath','qr-designer','rally','second-listen','shop','tally']
JS='''()=>{const v=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!='hidden'&&+s.opacity>0};
const small=[...document.querySelectorAll('button,a[href],input,select,summary')].filter(v).filter(e=>{const r=e.getBoundingClientRect();return r.height<32&&!(e.tagName=='A'&&getComputedStyle(e).display=='inline')&&e.type!='checkbox'&&e.type!='radio'&&e.type!='range'}).map(e=>(e.textContent||e.ariaLabel||e.type).trim().slice(0,18)+' '+Math.round(e.getBoundingClientRect().height));
const nol=[...document.querySelectorAll('button,a[href],input:not([type=hidden]),textarea,select')].filter(v).filter(e=>!(e.textContent.trim()||e.ariaLabel||e.title||e.labels?.length||e.getAttribute('aria-labelledby')||e.querySelector('img[alt]:not([alt=""]),svg[aria-label]'))).map(e=>e.outerHTML.slice(0,70));
const tiny=new Set();document.querySelectorAll('body *').forEach(e=>{if(e.children.length==0&&e.textContent.trim()&&v(e)&&!e.closest('svg,canvas')){const f=parseFloat(getComputedStyle(e).fontSize);if(f<12)tiny.add(f.toFixed(1)+':'+e.textContent.trim().slice(0,16))}});
return{wide:document.documentElement.scrollWidth-innerWidth,h1:document.querySelectorAll('h1').length,small:small.slice(0,5),nol:nol.slice(0,4),tiny:[...tiny].slice(0,5),noalt:[...document.images].filter(i=>!i.hasAttribute('alt')).length,desc:!!document.querySelector('meta[name=description]'),lang:document.documentElement.lang}}'''
async def m():
    async with async_playwright() as p:
        b=await p.chromium.launch()
        for a in A:
            for w,h in((390,844),(1280,800)):
                g=await b.new_page(viewport={'width':w,'height':h}); er=[]; by=[0]; g.on('pageerror',lambda e:er.append(str(e)[:90])); 
                async def rs(r):
                    try: by[0]+=len(await r.body())
                    except Exception: pass
                g.on('response',lambda r:asyncio.ensure_future(rs(r)))
                await g.goto(f'http://localhost:8099/{a}/',wait_until='load'); await g.wait_for_timeout(900); d=await g.evaluate(JS)
                bad={k:x for k,x in d.items() if (k=='wide' and x>0) or (k=='h1' and x!=1) or (k in('small','nol','tiny') and x) or (k=='noalt' and x) or (k=='desc' and not x) or (k=='lang' and not x)}
                print(a,w,f'{by[0]//1024}KB',bad or 'clean',er or ''); await g.close()
asyncio.run(m())
