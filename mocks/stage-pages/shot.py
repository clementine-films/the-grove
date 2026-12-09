import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':1316,'height':900},device_scale_factor=1.5)
        errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        for d,n in (('1','Stage pages - with data'),('0','Stage pages - blank')):
            await pg.goto(f'file://'+__import__('os').path.abspath('stage-pages.html')+'?d={d}');await pg.wait_for_timeout(1500)
            await pg.screenshot(path=f'{n}.png',full_page=True)
        print(errs);await b.close()
asyncio.run(main())
