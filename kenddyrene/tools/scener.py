# Tager et billede af hver scene (paa tvaers, tablet og hoejkant) til at tjekke pladserne
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
from PIL import Image
root = str(pathlib.Path(__file__).resolve().parent.parent)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory=root)); threading.Thread(target=srv.serve_forever, daemon=True).start()
port = srv.server_address[1]
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
disks = ['fugle','pattedyr','smaadyr','vanddyr','alle_dyr']
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    for navn, w, h in [('tvaers', 844, 390), ('tablet', 1180, 820), ('hoej', 390, 844)]:
        pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1.5 if navn != 'tablet' else 1)
        pg.emulate_media(reduced_motion='reduce'); pg.goto(f'http://127.0.0.1:{port}/index.html?test=1'); pg.wait_for_timeout(300)
        pg.evaluate("KD.ind.antal=0"); pg.click('#startknap'); pg.wait_for_timeout(200)
        ims = []
        for d in disks:
            pg.click(f'.diskette[data-disk="{d}"]'); pg.wait_for_timeout(500)
            f = out / f'scene-{navn}-{d}.png'; pg.screenshot(path=str(f)); ims.append(Image.open(f))
            pg.click('#hjemknap'); pg.wait_for_timeout(100)
        pg.close()
        if navn == 'hoej':
            sh = Image.new('RGB', (ims[0].width * 5 // 2, ims[0].height // 2))
            for i, im in enumerate(ims): sh.paste(im.resize((im.width // 2, im.height // 2)), (i * im.width // 2, 0))
        else:
            wv = 960; hv = int(wv * h / w); sh = Image.new('RGB', (wv * 2, hv * 3), 'white')
            for i, im in enumerate(ims): sh.paste(im.resize((wv, hv)), ((i % 2) * wv, (i // 2) * hv))
        sh.save(out / f'ark-scene-{navn}.jpg', quality=86)
    b.close()
