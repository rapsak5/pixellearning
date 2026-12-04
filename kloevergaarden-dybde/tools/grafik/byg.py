#!/usr/bin/env python3
"""Kløvergården-dybde: masterfiler (PNG med alfa) til WebP og manifest (src/data/grafik.js).

Brug (fra mappen kloevergaarden-dybde/):
    python3 tools/grafik/byg.py <mappe med masterfiler>

* Filnavnet er grafiknavnet (fx dyr_ko_roed.png). Navne, der ikke står i manifestet, springes over.
* Masteren skaleres til højst 1024 px. w, h og bb (synlig del, alfa > 8) måles på den skalerede master.
* WebP gemmes i assets/grafik/<dir>/<navn>.webp i 0,625 af masterens størrelse (skala i manifestet).
* En fil, der findes i manifestet, men ikke i mappen, bevarer sin status. Findes dens WebP ikke, bliver den 'missing'.
"""
import json, os, re, sys
from PIL import Image

ROD = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
MAN = os.path.join(ROD, 'src', 'data', 'grafik.js')
UD = os.path.join(ROD, 'assets', 'grafik')
SKALA = 0.625

src = open(MAN, encoding='utf-8').read()
hoved = src[:src.index('KG.GRAFIK = {')]
fod = src[src.rindex('\n})('):]
ents = {}
for n, j in re.findall(r'^\s+(\w+): (\{.*?\}),?$', src, flags=re.M):
    if n != 'stat':
        ents[n] = json.loads(j)

mappe = sys.argv[1] if len(sys.argv) > 1 else None
nye = 0
if mappe:
    for f in sorted(os.listdir(mappe)):
        n, ext = os.path.splitext(f)
        if ext.lower() != '.png' or n not in ents:
            continue
        e = ents[n]
        im = Image.open(os.path.join(mappe, f)).convert('RGBA')
        if max(im.size) > 1024:
            s = 1024 / max(im.size)
            im = im.resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS)
        bb = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
        if not bb:
            print('tom fil:', f); continue
        e.update({'w': im.size[0], 'h': im.size[1], 'bb': list(bb), 's': 'available'})
        e.pop('opaque', None)
        os.makedirs(os.path.join(UD, e['dir']), exist_ok=True)
        lille = im.resize((max(1, round(im.size[0] * SKALA)), max(1, round(im.size[1] * SKALA))), Image.LANCZOS)
        lille.save(os.path.join(UD, e['dir'], n + '.webp'), 'WEBP', quality=86, method=4)
        nye += 1

for n, e in ents.items():
    if e.get('s') != 'missing' and not os.path.exists(os.path.join(UD, e['dir'], n + '.webp')):
        e['s'] = 'missing'

stat = {}
for e in ents.values():
    stat[e['s']] = stat.get(e['s'], 0) + 1
linjer = ',\n'.join('      %s: %s' % (n, json.dumps(e, ensure_ascii=False, separators=(',', ':'))) for n, e in ents.items())
ud = hoved + 'KG.GRAFIK = {\n    base: \'assets/grafik/\', ext: \'webp\', skala: %s,\n    stat: %s,\n    filer: {\n%s\n    }\n  };' % (
    SKALA, json.dumps(stat), linjer)
open(MAN, 'w', encoding='utf-8').write(ud + fod)
print(nye, 'filer bygget.', stat)
