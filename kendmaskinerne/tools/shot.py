import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
root = str(pathlib.Path(__file__).resolve().parent.parent)
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
class Q(H.func):
    def log_message(self,*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = pathlib.Path(root).parent / 'shots'; out.mkdir(exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for navn, w, h in [('tvaers', 844, 390), ('tablet', 1180, 820), ('hoej', 390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2)
        pg.emulate_media(reduced_motion='reduce'); fejl = []
        pg.on('console', lambda m: fejl.append(m.text) if m.type == 'error' else None)
        pg.on('response', lambda r: fejl.append(f'{r.status} {r.url}') if r.status >= 400 else None)
        pg.goto('http://127.0.0.1:8765/index.html?test=1'); pg.wait_for_timeout(300)
        pg.screenshot(path=str(out / f'{navn}-0-start.png'))
        pg.click('#startknap'); pg.wait_for_timeout(300); pg.screenshot(path=str(out / f'{navn}-1-hjem.png'))
        pg.click('.diskette[data-disk="fugle"]'); pg.wait_for_timeout(400); pg.screenshot(path=str(out / f'{navn}-2-spil.png'))
        maal = pg.evaluate('KD.S.maal'); forkert = pg.evaluate('KD.S.valg.find(x=>x!==KD.S.maal)')
        pg.click(f'.dyr[data-dyr="{forkert}"]'); pg.wait_for_timeout(15); pg.screenshot(path=str(out / f'{navn}-3-forkert.png'))
        pg.wait_for_timeout(300)
        pg.evaluate('KD.ind.auto=0')
        pg.click(f'.dyr[data-dyr="{maal}"]'); pg.wait_for_timeout(600); pg.screenshot(path=str(out / f'{navn}-4-rigtigt.png'))
        pg.click('#skift'); pg.wait_for_timeout(400); pg.screenshot(path=str(out / f'{navn}-5-laer.png'))
        pg.click('.dyr[data-dyr="fasan"]'); pg.wait_for_timeout(400); pg.screenshot(path=str(out / f'{navn}-6-kort.png'))
        print(navn, 'fejl:', fejl)
        pg.close()
    b.close()
