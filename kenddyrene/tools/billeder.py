# Tager billeder af spillet til pixellearning.dk (flise, temaside og delebillede)
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
root = str(pathlib.Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8766), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
GODE = {'fasan','ringdue','solsort','roedhals','raadyr'}
def klar(pg, disk, maal=None):
    for i in range(1500):
        pg.click(f'.diskette[data-disk="{disk}"]'); pg.wait_for_timeout(12)
        s = pg.evaluate('({m:KD.S.maal,v:KD.S.valg,l:KD.S.levested})')
        if set(s['v']) <= GODE and s['l'] and (maal is None or s['m'] == maal): return s
        pg.click('#hjemknap'); pg.wait_for_timeout(8)
    raise SystemExit('fandt ingen god opstilling')
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    def side(w, h):
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
        pg.emulate_media(reduced_motion='reduce'); pg.goto('http://127.0.0.1:8766/index.html?test=1'); pg.wait_for_timeout(300)
        pg.evaluate("KD.ind.antal=3;KD.ind.auto=0"); pg.click('#startknap'); pg.wait_for_timeout(400); return pg
    pg = side(1280, 720)
    pg.screenshot(path=str(out/'kend-disketter.png'))
    s = klar(pg, 'fugle'); pg.wait_for_timeout(500); pg.screenshot(path=str(out/'kend-start.png')); print(s)
    pg.click(f'.dyr[data-dyr="{s["m"]}"]'); pg.wait_for_timeout(600); pg.screenshot(path=str(out/'kend-rigtigt.png'))
    pg.click('#skift'); pg.wait_for_timeout(500); pg.click('.dyr[data-dyr="fasan"]'); pg.wait_for_timeout(500); pg.screenshot(path=str(out/'kend-laer.png'))
    pg.close()
    pg = side(1200, 630); klar(pg, 'fugle'); pg.wait_for_timeout(500); pg.screenshot(path=str(out/'kend-del.png')); pg.close()
    b.close()
