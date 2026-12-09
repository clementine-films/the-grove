import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as pw:
        b=await pw.chromium.launch();pg=await b.new_page(viewport={'width':1240,'height':900},device_scale_factor=1.5)
        await pg.goto('file://'+os.path.abspath('icons.html'));await pg.wait_for_timeout(600)
        await pg.screenshot(path='Icon style test.png',full_page=True);await b.close()
asyncio.run(main())
