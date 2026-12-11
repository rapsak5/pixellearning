#!/usr/bin/env python3
"""Kend bogstaverne og tallene: bygger nye tegninger ind.
Tager billeder paa hvid baggrund (Gemini/ChatGPT, JPEG eller PNG) med filnavn <id>.<ext> fra en mappe,
fritlaegger dem (hvid forbundet med kanten bliver gennemsigtig, smaa pletter fjernes, blod kant, beskaeres med 5 % luft),
gemmer en PNG-master (hoejst 1536 px) i assets/billeder/master/ og en WebP til visning (768 px) i assets/billeder/ny/.
Baggrunde (id i BAGGRUNDE) gemmes uden fritlaegning i assets/baggrunde/ny/ (1280 x 720 WebP).
Til sidst skrives assets/billeder.js med de billeder, der findes.
Koer fra kendbogstaverne/: python3 -I tools/billeder.py /sti/til/mappe"""
import os, sys, json
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BAGGRUNDE = {'bord', 'paeretrae', 'mark'}
SKAERME = {'startskaerm', 'moodboard'}
# Tegninger med lukkede hvide huller (fx mellem kirsebaerstilkene eller i cyklens hjul). Brug ikke reglen paa hvide ting.
HULLER = {'kirsebaer', 'cykel', 'yoyo', 'drage', 'xylofon', 'violin', 'aks', 'oellampe', 'gave', 'tog', 'paraply', 'rede'}
M = os.path.join(ROD, 'assets/billeder/master'); NY = os.path.join(ROD, 'assets/billeder/ny'); BG = os.path.join(ROD, 'assets/baggrunde/ny')
for d in (M, NY, BG): os.makedirs(d, exist_ok=True)

def fritlaeg(im, huller=False):
    a = np.asarray(im.convert('RGB')).astype(np.int16)
    mn, mx = a.min(2), a.max(2)
    hvid = (mn > 236) & ((mx - mn) < 14)
    lab, n = ndimage.label(hvid)
    kant = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    bg = np.isin(lab, list(kant))
    if huller:
        ren = (mn > 245) & ((mx - mn) < 8)
        lab3, n3 = ndimage.label(ren & ~bg)
        if n3:
            st3 = ndimage.sum(np.ones_like(ren), lab3, range(1, n3 + 1))
            store = [i + 1 for i, v in enumerate(st3) if v > ren.size * 0.0004]
            bg = bg | np.isin(lab3, store)
    fg = ~bg
    lab2, n2 = ndimage.label(fg)
    if n2:
        st = ndimage.sum(fg, lab2, range(1, n2 + 1)); stoerst = st.max()
        behold = [i + 1 for i, s in enumerate(st) if s >= stoerst * 0.01]
        fg = np.isin(lab2, behold)
    alfa = Image.fromarray((fg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.2))
    ud = im.convert('RGBA'); ud.putalpha(alfa)
    bb = Image.fromarray((fg * 255).astype(np.uint8)).getbbox()
    if bb:
        w, h = bb[2] - bb[0], bb[3] - bb[1]; p = int(max(w, h) * 0.05)
        ud = ud.crop((max(0, bb[0] - p), max(0, bb[1] - p), min(im.width, bb[2] + p), min(im.height, bb[3] + p)))
    return ud

def main(mappe):
    for f in sorted(os.listdir(mappe)):
        id_, ext = os.path.splitext(f)
        if ext.lower() not in ('.png', '.jpg', '.jpeg', '.webp'): continue
        im = Image.open(os.path.join(mappe, f))
        if id_ in BAGGRUNDE or id_ in SKAERME:
            rgb = im.convert('RGB'); rgb.save(os.path.join(M, id_ + '.jpg'), quality=90)
            v = rgb.copy(); v.thumbnail((1600, 900))
            v.save(os.path.join(BG if id_ in BAGGRUNDE else NY, id_ + '.webp'), quality=82)
            print('baggrund/skaerm', id_, im.size); continue
        ud = fritlaeg(im, id_ in HULLER) if not (im.mode == 'RGBA' and np.asarray(im)[..., 3].min() < 250) else im.convert('RGBA')
        ud.thumbnail((1536, 1536)); ud.save(os.path.join(M, id_ + '.png'))
        v = ud.copy(); v.thumbnail((768, 768)); v.save(os.path.join(NY, id_ + '.webp'), quality=84)
        print('tegning', id_, im.size, '->', ud.size)
    nye = {os.path.splitext(f)[0]: 1 for f in sorted(os.listdir(NY)) if f.endswith('.webp')}
    bg = {os.path.splitext(f)[0]: 1 for f in sorted(os.listdir(BG)) if f.endswith('.webp')}
    open(os.path.join(ROD, 'assets/billeder.js'), 'w').write(
        '// Nye tegninger (Gemini) og malede baggrunde, der findes. Laves af tools/billeder.py.\n'
        'window.KB = window.KB || {}; KB.NYE = ' + json.dumps(nye) + '; KB.NYEBG = ' + json.dumps(bg) + ';\n')
    print('NYE:', len(nye), 'NYEBG:', len(bg))

if __name__ == '__main__':
    main(sys.argv[1])
