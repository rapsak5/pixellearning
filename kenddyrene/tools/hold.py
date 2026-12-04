#!/usr/bin/env python3
"""Kend Dyrene v0.7: indlaes et hold fra ChatGPT (Kend_Dyrene_v0.3_holdN.zip).

Brug (fra kenddyrene/):  python3 tools/hold.py /sti/til/hold.zip [flere.zip ...]

Holdets eget manifest bruges ikke (ChatGPT skriver det forskelligt fra gang til gang). I stedet laves et manifest
ud fra de PNG-filer, der faktisk ligger i zip'en, og det flettes ind med tools/grafik.py (som laver WebP og grafik.js).
Dyr skal have aegte alfa. En fil uden gennemsigtig kant meldes og springes over.
"""
import json, os, subprocess, sys, tempfile, zipfile
from PIL import Image

ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROD, 'tools'))
import grafik  # noqa: E402


def tjek_alfa(im):
    if im.mode != 'RGBA':
        return False
    a = im.getchannel('A')
    w, h = im.size
    kant = [a.getpixel((x, 0)) for x in range(0, w, 8)] + [a.getpixel((x, h - 1)) for x in range(0, w, 8)] + \
           [a.getpixel((0, y)) for y in range(0, h, 8)] + [a.getpixel((w - 1, y)) for y in range(0, h, 8)]
    return sum(1 for v in kant if v < 16) / len(kant) > 0.9


def indlaes(zipsti):
    tmp = tempfile.mkdtemp(prefix='hold_')
    with zipfile.ZipFile(zipsti) as z:
        for n in z.namelist():
            if n.endswith('/') or '..' in n or n.startswith('/'):
                continue
            z.extract(n, tmp)
    # Find mappen, der indeholder 02_animals eller 03_backgrounds (zip'en kan have en rodmappe)
    rod = tmp
    for dp, dn, fn in os.walk(tmp):
        if '02_animals' in dn or '03_backgrounds' in dn:
            rod = dp
            break
    assets, afvist = [], []
    for dp, dn, fn in os.walk(rod):
        for f in sorted(fn):
            if not f.lower().endswith('.png'):
                continue
            p = os.path.join(dp, f)
            rel = os.path.relpath(p, rod).replace(os.sep, '/')
            im = Image.open(p)
            if rel.startswith('02_animals/'):
                variant = 'portraet' if f.endswith('_portraet.png') else 'helfigur'
                if not tjek_alfa(im.convert('RGBA') if im.mode in ('LA', 'P') else im):
                    afvist.append(rel + ' (ingen gennemsigtig kant)')
                    continue
                assets.append({'path': rel, 'type': 'animal', 'variant': variant, 'quality': 'production_candidate',
                               'size_px': list(im.size), 'transparent': True, 'category': rel.split('/')[1],
                               'review_status': 'visual_candidate_not_zoologically_approved', 'source': 'ChatGPT v0.3 ' + os.path.basename(zipsti)})
            elif rel.startswith('03_backgrounds/'):
                if im.size[0] < 1200:
                    afvist.append(rel + ' (for lille)')
                    continue
                if im.size != (1920, 1080):
                    im.convert('RGB').resize((1920, 1080), Image.LANCZOS).save(p)
                assets.append({'path': rel, 'type': 'background', 'quality': 'production_candidate', 'size_px': [1920, 1080],
                               'transparent': False, 'source': 'ChatGPT v0.3 ' + os.path.basename(zipsti)})
    json.dump({'version': 'v0.3 ' + os.path.basename(zipsti), 'assets': assets}, open(os.path.join(rod, 'manifest.json'), 'w'), ensure_ascii=False)
    print(os.path.basename(zipsti), ':', len(assets), 'filer', ('| afvist: ' + ', '.join(afvist)) if afvist else '')
    if assets:
        grafik.flet(rod)
    return assets, afvist


if __name__ == '__main__':
    for z in sys.argv[1:]:
        indlaes(z)
    grafik.optimer()
