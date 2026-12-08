#!/usr/bin/env python3
"""Saetter sprogscriptet (/sprog.js) og hreflang-links ind i forsiden, temasiderne og 404.html.
Kan koeres igen uden dubletter. Koer den, naar en temaside er lavet om (fx med gen_tema.py):
    python3 tools/sprog_ind.py
"""
import glob, os, re
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
START, SLUT = '<!-- sprog:start -->', '<!-- sprog:slut -->'

def blok(sti):
    if sti is None:
        return f'{START}\n<script src="/sprog.js"></script>\n{SLUT}\n'
    u = 'https://pixellearning.dk/' + sti
    return (f'{START}\n<link rel="alternate" hreflang="da" href="{u}">\n'
            f'<link rel="alternate" hreflang="en" href="{u}?lang=en">\n'
            f'<link rel="alternate" hreflang="x-default" href="{u}">\n'
            f'<script src="/sprog.js"></script>\n{SLUT}\n')

sider = [('index.html', '')] + [(os.path.basename(f), os.path.basename(f)[:-5]) for f in sorted(glob.glob(os.path.join(ROD, '*-spil.html')))] + [('404.html', None)]
for fil, sti in sider:
    p = os.path.join(ROD, fil)
    s = open(p, encoding='utf8').read()
    s = re.sub(re.escape(START) + r'.*?' + re.escape(SLUT) + r'\n?', '', s, flags=re.S)
    if '<!-- deling:slut -->\n' in s:
        s = s.replace('<!-- deling:slut -->\n', '<!-- deling:slut -->\n' + blok(sti), 1)
    else:
        s = s.replace('</title>', '</title>\n' + blok(sti), 1)
    assert '/sprog.js' in s, fil
    open(p, 'w', encoding='utf8').write(s)
    print('ok', fil)
