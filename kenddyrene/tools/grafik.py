#!/usr/bin/env python3
"""Kend Dyrene: indlaes en ny grafikbatch fra ChatGPT og lav spillets grafikliste.

Brug (fra mappen kenddyrene/):

    python3 tools/grafik.py /sti/til/udpakket_batch      # kopier PNG, flet manifest, lav WebP og grafik.js
    python3 tools/grafik.py                               # kun WebP og grafik.js ud fra det nuvaerende manifest

Regler (fra overleveringsrapporten):
* Batchen er et delta. Kun leverede stier kopieres, og kun identiske stier overskrives.
* Manifestet flettes pr. sti: nye felter vinder, gamle felter, der ikke erstattes, bevares.
* missing_required_paths er en produktionsliste og laegges ikke ind som assets.
* PNG er masterfiler og roeres ikke. Til spillet laves WebP med alfa i assets/optimized/animals/
  (helfigur hoejst 768 px, portraet hoejst 1024 px paa laengste led), kun naar PNG'en er stoerre end det.
* assets/grafik.js siger, hvilke billeder der findes, deres kvalitet og runtime-fil. Spillet aktiverer
  en art, naar begge dens billeder staar her.
"""
import json, os, shutil, sys
from PIL import Image

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROD, 'assets')
MAN = os.path.join(ASSETS, 'manifest.json')
MAKS = {'helfigur': 768, 'portraet': 1024}


def flet(batch):
    delta = json.load(open(os.path.join(batch, 'manifest.json'), encoding='utf-8'))
    man = json.load(open(MAN, encoding='utf-8'))
    efter = {a['path']: a for a in man['assets']}
    nye, erstattet = [], []
    for a in delta['assets']:
        kilde = os.path.join(batch, a['path'])
        if not os.path.isfile(kilde):
            sys.exit('Mangler i batchen: ' + a['path'])
        maal = os.path.join(ASSETS, a['path'])
        os.makedirs(os.path.dirname(maal), exist_ok=True)
        (erstattet if a['path'] in efter else nye).append(a['path'])
        shutil.copyfile(kilde, maal)
        gammel = efter.get(a['path'], {})
        gammel.pop('runtime', None)
        efter[a['path']] = {**gammel, **a}
    man['assets'] = list(efter.values())
    man['asset_count_png'] = len(man['assets'])
    tael = {}
    for a in man['assets']:
        tael[a.get('quality', 'ukendt')] = tael.get(a.get('quality', 'ukendt'), 0) + 1
    man['quality_counts'] = tael
    man['version'] = '0.1 + ' + delta.get('version', 'delta')
    man['status'] = 'v0.1 grundbibliotek med v0.2 delleverancer flettet ind pr. sti'
    man['v02_delta'] = {
        'version': delta.get('version'),
        'missing_required_paths': delta.get('missing_required_paths', []),
        'optional_backgrounds': delta.get('optional_backgrounds', []),
        'review_notes': delta.get('review_notes', []),
    }
    json.dump(man, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print('flettet:', len(erstattet), 'erstattet,', len(nye), 'nye')
    for p in nye:
        print('  ny:', p)


def optimer():
    man = json.load(open(MAN, encoding='utf-8'))
    grafik = {}
    for a in man['assets']:
        p = a['path']
        post = {'q': a.get('quality', ''), 'px': a.get('size_px')}
        if a.get('type') == 'animal' and a.get('variant') in MAKS:
            im = Image.open(os.path.join(ASSETS, p))
            grense = MAKS[a['variant']]
            if max(im.size) > grense:
                rel = 'optimized/animals/' + p.split('/', 1)[1].rsplit('.', 1)[0] + '.webp'
                ud = os.path.join(ASSETS, rel)
                kilde = os.path.join(ASSETS, p)
                if not os.path.exists(ud) or os.path.getmtime(ud) < os.path.getmtime(kilde):
                    os.makedirs(os.path.dirname(ud), exist_ok=True)
                    s = grense / max(im.size)
                    lille = im.convert('RGBA').resize((round(im.size[0] * s), round(im.size[1] * s)), Image.LANCZOS)
                    lille.save(ud, 'WEBP', quality=88, method=6, exact=False)
                a['runtime'] = rel
                post['run'] = rel
            else:
                a.pop('runtime', None)
        elif p.startswith('03_backgrounds/'):
            # Baggrunde vises sloeret bag dyrene: WebP i 1280 x 720 er rigeligt (PNG-masteren er 1920 x 1080 og ca. 4 MB)
            im = Image.open(os.path.join(ASSETS, p))
            if im.size[0] > 1280:
                rel = 'optimized/backgrounds/' + os.path.basename(p).rsplit('.', 1)[0] + '.webp'
                ud = os.path.join(ASSETS, rel)
                if not os.path.exists(ud) or os.path.getmtime(ud) < os.path.getmtime(os.path.join(ASSETS, p)):
                    os.makedirs(os.path.dirname(ud), exist_ok=True)
                    im.convert('RGB').resize((1280, round(1280 * im.size[1] / im.size[0])), Image.LANCZOS).save(ud, 'WEBP', quality=80, method=6)
                a['runtime'] = rel
                post['run'] = rel
        grafik[p] = post
    json.dump(man, open(MAN, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    with open(os.path.join(ASSETS, 'grafik.js'), 'w', encoding='utf-8') as f:
        f.write('// Billeder, der findes, med kvalitet og runtime-fil. Laves af tools/grafik.py ud fra manifest.json.\n')
        f.write('window.KD = window.KD || {}; KD.GRAFIK = ' + json.dumps(grafik, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(len(grafik), 'billeder i grafik.js,', sum(1 for g in grafik.values() if 'run' in g), 'med WebP')


if __name__ == '__main__':
    if len(sys.argv) > 1:
        flet(sys.argv[1])
    optimer()
