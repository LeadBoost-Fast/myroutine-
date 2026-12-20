"""Run in a clean browser context. Do not contact cloud services."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
from pathlib import Path

out = Path('test-output')
out.mkdir(exist_ok=True)
http = ThreadingHTTPServer(('127.0.0.1', 0), SimpleHTTPRequestHandler)
Thread(target=http.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{http.server_port}/'
with sync_playwright() as pw:
    for engine in (pw.chromium, pw.webkit):
        browser = engine.launch()
        ctx = browser.new_context(viewport={'width': 390, 'height': 844}, is_mobile=True,
                                  timezone_id='Asia/Almaty', has_touch=True)
        ctx.route('**/*', lambda r: r.continue_() if r.request.url.startswith(url) else r.abort())
        page = ctx.new_page()
        page.goto(url)
        page.wait_for_selector('#nav [aria-current]')
        assert page.locator('#nav button').count() == 6
        print(engine.name, browser.version, 'OK')
        browser.close()
http.shutdown()
