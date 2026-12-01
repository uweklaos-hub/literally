import asyncio, sys
from playwright.async_api import async_playwright
B='http://localhost:5199'
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await br.new_page(viewport={'width':420,'height':860}, device_scale_factor=2)
        # seed some other players for stats
        for u in ['maria_es','kenji','lena_de','pierre','sofia','tom']:
            await pg.goto(f'{B}/game.html?user={u}'); await pg.wait_for_selector('blockquote')
            for k in range(3):
                btns = pg.locator('button:not([disabled])', has_text='')
                opts = pg.locator('div.grid button')
                n = await opts.count()
                import random
                order = list(range(n)); random.shuffle(order)
                for i in order:
                    b = opts.nth(i)
                    if await b.is_disabled(): continue
                    await b.click(); await pg.wait_for_timeout(120)
                    if await pg.locator('text=/Perfect|Got it|Out of guesses/').count(): break
                await pg.locator('button', has_text='→').or_(pg.locator('button', has_text='See my results')).first.click()
                await pg.wait_for_timeout(150)
        # splash
        await pg.set_viewport_size({'width':560,'height':420})
        await pg.goto(f'{B}/splash.html?user=alice'); await pg.wait_for_timeout(800)
        await pg.screenshot(path='shots/splash.png')
        await pg.set_viewport_size({'width':420,'height':860})
        await pg.goto(f'{B}/game.html?user=alice'); await pg.wait_for_selector('blockquote'); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/1_start.png')
        opts = pg.locator('div.grid button')
        # click a wrong option: try options until wrong one marked
        texts = [await opts.nth(i).inner_text() for i in range(await opts.count())]
        # first click option index 0; if correct, fine
        await opts.nth(0).click(); await pg.wait_for_timeout(400)
        await pg.screenshot(path='shots/2_after_guess.png')
        for i in range(4):
            b = opts.nth(i)
            if await pg.locator('text=/Perfect|Got it|Out of guesses/').count(): break
            if await b.is_disabled(): continue
            await b.click(); await pg.wait_for_timeout(300)
        await pg.screenshot(path='shots/3_reveal.png')
        for k in range(2):
            await pg.locator('button', has_text='→').or_(pg.locator('button', has_text='See my results')).first.click(); await pg.wait_for_timeout(200)
            opts = pg.locator('div.grid button')
            for i in range(4):
                if await pg.locator('text=/Perfect|Got it|Out of guesses/').count(): break
                b = opts.nth(i)
                if await b.is_disabled(): continue
                await b.click(); await pg.wait_for_timeout(250)
        await pg.screenshot(path='shots/4_third.png')
        await pg.locator('button', has_text='See my results').click(); await pg.wait_for_timeout(500)
        await pg.screenshot(path='shots/5_results.png', full_page=True)
        await pg.emulate_media(color_scheme='dark')
        await pg.screenshot(path='shots/6_results_dark.png', full_page=True)
        await br.close()
asyncio.run(main())
