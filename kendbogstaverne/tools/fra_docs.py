#!/usr/bin/env python3
"""Kend bogstaverne og tallene: henter billeder ud af et Google Docs-eksport (docx), hvor de er sat ind et ad gangen.
Brug: python3 -I tools/fra_docs.py <eksport.docx> <udmappe> id1 id2 id3 ...  (ids i samme raekkefoelge som i dokumentet)"""
import sys, re, zipfile, io, os
from PIL import Image
docx, ud, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
z = zipfile.ZipFile(docx)
doc = z.read('word/document.xml').decode(); rels = z.read('word/_rels/document.xml.rels').decode()
rmap = dict(re.findall(r'Id="([^"]+)"[^>]*Target="(media/[^"]+)"', rels))
order = [rmap[r] for r in re.findall(r'r:embed="([^"]+)"', doc)]
assert len(order) == len(ids), ('billeder i dokumentet', len(order), 'ids', len(ids))
os.makedirs(ud, exist_ok=True)
for media, id_ in zip(order, ids):
    im = Image.open(io.BytesIO(z.read('word/' + media))).convert('RGB')
    im.save(os.path.join(ud, id_ + '.png')); print(id_, im.size)
