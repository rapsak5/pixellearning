#!/usr/bin/env python3
"""Kend maskinerne: lav spillets grafikliste ud fra de PNG-filer, der ligger i assets/.

Brug (fra kendmaskinerne/):
    python3 tools/grafik.py [hold.zip ...]   # pak hold fra ChatGPT ud i assets/, tjek alfa, lav WebP, manifest.json og grafik.js

* PNG er masterfiler. Til spillet laves WebP: helfigur hoejst 768 px, portraet hoejst 640 px, baggrunde 1280 x 720.
* En maskine kommer med i spillet, naar dens helfigur staar i grafik.js. Mangler portraettet, bruges helfiguren.
* En maskintegning uden gennemsigtig kant meldes og kommer ikke med.
"""
import json, os, sys, zipfile, tempfile, shutil
from PIL import Image
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROD, 'assets')
MAKS = {'helfigur': 768, 'portraet': 640}

def alfa_ok(im):
    if im.mode != 'RGBA': return False
    a = im.getchannel('A'); w, h = im.size
    k = [a.getpixel((x, 0)) for x in range(0, w, 8)] + [a.getpixel((x, h - 1)) for x in range(0, w, 8)] + \
        [a.getpixel((0, y)) for y in range(0, h, 8)] + [a.getpixel((w - 1, y)) for y in range(0, h, 8)]
    return sum(1 for v in k if v < 16) / len(k) > 0.9

def pak_ud(z):
    tmp = tempfile.mkdtemp(prefix='hold_')
    with zipfile.ZipFile(z) as f:
        for n in f.namelist():
            if n.endswith('/') or '..' in n or n.startswith('/'): continue
            f.extract(n, tmp)
    n = 0
    for dp, dn, fn in os.walk(tmp):
        for f in fn:
            if not f.lower().endswith('.png'): continue
            full = os.path.join(dp, f); rel = os.path.relpath(full, tmp).replace('\\', '/')
            for rod in ('02_machines/', '03_backgrounds/', '01_start/', '00_moodboard'):
                i = rel.find(rod)
                if i >= 0: rel = rel[i:]; break
            else:
                print('  springer over (ukendt sti):', rel); continue
            maal = os.path.join(A, rel); os.makedirs(os.path.dirname(maal), exist_ok=True)
            shutil.copyfile(full, maal); n += 1
    print(z, ':', n, 'PNG pakket ud')

def byg():
    grafik, man, afvist = {}, [], []
    for dp, dn, fn in os.walk(A):
        for f in sorted(fn):
            if not f.endswith('.png'): continue
            full = os.path.join(dp, f); rel = os.path.relpath(full, A).replace('\\', '/')
            if not (rel.startswith('02_machines/') or rel.startswith('03_backgrounds/') or rel.startswith('01_start/') or rel.startswith('00_')): continue
            im = Image.open(full); post = {'q': 'production_candidate', 'px': list(im.size)}
            if rel.startswith('02_machines/'):
                var = 'portraet' if f.endswith('_portraet.png') else 'helfigur'
                if not alfa_ok(im): afvist.append(rel); continue
                g = MAKS[var]; run = 'optimized/machines/' + rel.split('/', 1)[1][:-4] + '.webp'
                ud = os.path.join(A, run)
                if not os.path.exists(ud) or os.path.getmtime(ud) < os.path.getmtime(full):
                    os.makedirs(os.path.dirname(ud), exist_ok=True)
                    s = min(1, g / max(im.size))
                    im.convert('RGBA').resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS).save(ud, 'WEBP', quality=88, method=6)
                post['run'] = run
            elif rel.startswith('03_backgrounds/') or rel.startswith('01_start/'):
                run = 'optimized/' + rel[:-4] + '.webp'; ud = os.path.join(A, run)
                if not os.path.exists(ud) or os.path.getmtime(ud) < os.path.getmtime(full):
                    os.makedirs(os.path.dirname(ud), exist_ok=True)
                    im.convert('RGB').resize((1280, round(1280 * im.size[1] / im.size[0])), Image.LANCZOS).save(ud, 'WEBP', quality=80, method=6)
                post['run'] = run
            grafik[rel] = post
            man.append({'path': rel, 'size_px': list(im.size), 'quality': 'production_candidate', 'runtime': post.get('run')})
    json.dump({'project': 'Kend maskinerne', 'assets': man, 'afvist_uden_alfa': afvist}, open(os.path.join(A, 'manifest.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    with open(os.path.join(A, 'grafik.js'), 'w', encoding='utf-8') as f:
        f.write('// Billeder, der findes. Laves af tools/grafik.py.\nwindow.KD = window.KD || {}; KD.GRAFIK = ' + json.dumps(grafik, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(grafik), 'billeder i grafik.js.', 'Uden alfa (ikke med):', afvist or 'ingen')

if __name__ == '__main__':
    for z in sys.argv[1:]: pak_ud(z)
    byg()
