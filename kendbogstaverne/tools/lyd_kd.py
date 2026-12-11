#!/usr/bin/env python3
"""Genbruger Kend Dyrenes lydfiler, hvor teksten er helt den samme (fx "Prøv igen", "Hest.", "Fox.").
Laver ogsaa assets/lyd/lydfiler.js ud fra alle mp3 i assets/lyd/<sprog>/ og tools/lydkort.json (tekst -> fil).
Koer fra kendbogstaverne/: python3 tools/lyd_kd.py [sti til kenddyrene]"""
import json, os, re, shutil, sys
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
KD = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROD, '..', 'kenddyrene')
manus = open(os.path.join(KD, 'assets/07_audio/LYDMANUS.md'), encoding='utf-8').read()
kd = {'da': {}, 'en': {}, 'de': {}}
for sti, tekst in re.findall(r'^\* \*\*(\S+\.mp3)\*\* (.+)$', manus, re.M):
    sp = sti.split('/')[0] if sti.split('/')[0] in ('en', 'de') else 'da'
    kd[sp].setdefault(tekst.strip(), sti)
rep = json.load(open(os.path.join(ROD, 'tools/replikker.json'), encoding='utf-8'))
kortsti = os.path.join(ROD, 'tools/lydkort.json')
kort = json.load(open(kortsti, encoding='utf-8')) if os.path.exists(kortsti) else {'da': {}, 'en': {}, 'de': {}}
n = 0
for sp, liste in rep.items():
    os.makedirs(os.path.join(ROD, 'assets/lyd', sp), exist_ok=True)
    for t in liste:
        if t in kort[sp]: continue
        if t in kd[sp]:
            src = os.path.join(KD, 'assets/07_audio', kd[sp][t])
            if not os.path.exists(src): continue
            fil = 'kd_' + re.sub(r'[^a-z0-9_]', '_', kd[sp][t].split('/')[-1][:-4]) + '.mp3'
            shutil.copy(src, os.path.join(ROD, 'assets/lyd', sp, fil)); kort[sp][t] = fil; n += 1
# kun filer, der findes
for sp in kort:
    kort[sp] = {t: f for t, f in kort[sp].items() if os.path.exists(os.path.join(ROD, 'assets/lyd', sp, f))}
json.dump(kort, open(kortsti, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(os.path.join(ROD, 'assets/lyd/lydfiler.js'), 'w', encoding='utf-8').write(
    '// Lydfiler: tekst -> fil pr. sprog. Laves af tools/lyd_kd.py. Tekster uden fil laeses af enhedens egen stemme.\n'
    'window.KB = window.KB || {}; KB.LYD = ' + json.dumps(kort, ensure_ascii=False) + ';\n')
print('genbrugt fra Kend Dyrene:', n, '| i alt:', {sp: len(v) for sp, v in kort.items()}, '| mangler:', {sp: len(rep[sp]) - len(kort[sp]) for sp in rep})
