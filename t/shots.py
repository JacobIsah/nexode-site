import sys, asyncio
from playwright.async_api import async_playwright
pages = sys.argv[1].split(",")
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        for vw, vh, tag in [(1366, 900, "d"), (390, 844, "m")]:
            ctx = await b.new_context(viewport={"width": vw, "height": vh}, device_scale_factor=1)
            pg = await ctx.new_page()
            await pg.route("**/connect.facebook.net/**", lambda r: r.abort())
            await pg.route("**/js.paystack.co/**", lambda r: r.abort())
            for path in pages:
                await pg.goto("http://localhost:8787" + path, wait_until="networkidle")
                await pg.add_style_tag(content=".reveal{opacity:1!important;transform:none!important;transition:none!important}")
                name = path.strip("/").replace("/", "_") or "home"
                await pg.screenshot(path=f"/tmp/shot_{tag}_{name}.jpg", full_page=True, type="jpeg", quality=70)
            await ctx.close()
        await b.close()
asyncio.run(main())
