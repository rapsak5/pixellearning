# Kend bogstaverne og tallene. Brug: python3 -I tools/udsnit.py <eksport.docx> <planer.json> <udmappe>
# Skaerer pakkerne fra et Google Docs-eksport (docx) ud i enkeltbilleder efter planerne fra Gemini-siden.
import sys, json, re, zipfile, io
from PIL import Image
docx, planer, ud = sys.argv[1], json.loads(open(sys.argv[2]).read()), sys.argv[3]
z = zipfile.ZipFile(docx)
doc = z.read('word/document.xml').decode(); rels = z.read('word/_rels/document.xml.rels').decode()
rmap = dict(re.findall(r'Id="([^"]+)"[^>]*Target="(media/[^"]+)"', rels))
order = [rmap[r] for r in re.findall(r'r:embed="([^"]+)"', doc)]
assert len(order) == len(planer), (len(order), len(planer))
for media, pl in zip(order, planer):
    im = Image.open(io.BytesIO(z.read('word/' + media))).convert('RGB')
    assert im.size == (pl['W'], pl['H']), (im.size, pl['W'], pl['H'])
    for n, x, y, w, h in pl['plan']:
        im.crop((x, y, x + w, y + h)).save(f'{ud}/{n}.png'); print(n, w, h)
