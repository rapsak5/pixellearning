#!/usr/bin/env python3
"""Kend Dyrene: laver disketterne (SVG) paa dansk, engelsk og tysk ud fra vanddyr.svg som skabelon (v0.7).
Koer fra kenddyrene/: python3 tools/disketter.py"""
import os, re, sys
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROD, 'assets/05_floppy_disks')
skab = open(os.path.join(D, 'soeen.svg'), encoding='utf-8').read()
def ikon(f):
    return re.search(r'<g transform=.*?</g>', open(os.path.join(D, f), encoding='utf-8').read()).group(0)
G = '<g transform="translate(174 207) scale(6.25)" color="#34452C" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
IKON = {
  'fugle': ikon('fugle.svg'), 'pattedyr': ikon('pattedyr.svg'), 'smaadyr': ikon('smaadyr.svg'), 'alle_dyr': ikon('alle_dyr.svg'),
  'soeen': ikon('soeen.svg'),
  'havet': G + '<path d="M1 7c2.5-2 5-2 7.3 0s4.8 2 7.3 0 5-2 7.3 0M1 13c2.5-2 5-2 7.3 0s4.8 2 7.3 0 5-2 7.3 0"/><path d="M6 19.5c3-3.2 7-3.2 10 0-3 3.2-7 3.2-10 0zm10 0 3.5-2.5v5z" fill="currentColor" stroke="none"/></g>',
  'rovfugle': G + '<path d="M12 9c-2-3-6-5-11-4 2 1 3 2 4 4 2 0 4 1 5 3h4c1-2 3-3 5-3 1-2 2-3 4-4-5-1-9 1-11 4z" fill="currentColor" stroke="none"/><path d="M10.5 12l1.5 9 1.5-9z" fill="currentColor" stroke="none"/><circle cx="12" cy="9.6" r="1.6" fill="currentColor" stroke="none"/></g>',
  'bondegaarden': G + '<path d="M2 11 12 3l10 8v10H2z" fill="currentColor" stroke="none"/><path d="M8 21v-7h8v7M8 14l8 7M16 14l-8 7" stroke="#FFF1D6" stroke-width="1.4"/><circle cx="12" cy="9" r="1.4" fill="#FFF1D6" stroke="none"/></g>',
  'marken': G + '<circle cx="18" cy="5" r="2.6" fill="currentColor" stroke="none"/><path d="M2 21c4-4 16-4 20 0M2 17c5-3 15-3 20 0"/><path d="M9 16V6" /><path d="M9 7c-2-1-2.5-2.5-2.2-4 1.6.3 2.6 1.5 2.2 4zm0 0c2-1 2.5-2.5 2.2-4-1.6.3-2.6 1.5-2.2 4zm0 3.5c-2-1-2.5-2.5-2.2-4 1.6.3 2.6 1.5 2.2 4zm0 0c2-1 2.5-2.5 2.2-4-1.6.3-2.6 1.5-2.2 4z" fill="currentColor" stroke="none"/></g>',
  'insekter': G + '<ellipse cx="12" cy="14" rx="4.2" ry="6.2" fill="currentColor" stroke="none"/><path d="M8.5 11.5c-3-4-7-3.5-7 0s4 3 7 1.5M15.5 11.5c3-4 7-3.5 7 0s-4 3-7 1.5"/><path d="M10 6.5 8 3M14 6.5 16 3M8 15H4M16 15h4M8.5 18.5l-3 2M15.5 18.5l3 2"/><path d="M8.3 13.5h7.4M8.6 16.5h6.8" stroke="#FFF1D6" stroke-width="1.3"/></g>',
  'invasive': G + '<circle cx="11" cy="13" r="8.5"/><path d="M2.5 13h17M11 4.5c-3 3-3 14 0 17M11 4.5c3 3 3 14 0 17"/><path d="M15 3.5h6.5V10M21.5 3.5 15.5 9.5" stroke-width="2.2"/></g>',
  'natten': G + '<path d="M15 3a8.5 8.5 0 1 0 6 13.5A7 7 0 0 1 15 3z" fill="currentColor" stroke="none"/><path d="M5 4l.7 1.5 1.5.7-1.5.7L5 8.4l-.7-1.5-1.5-.7 1.5-.7zM9 12l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z" fill="currentColor" stroke="none"/></g>',
}
FARVE = {
  'fugle': ('#AF9AC7', '#76568E'), 'pattedyr': ('#A5C762', '#557C36'), 'smaadyr': ('#F7D477', '#C4852B'), 'alle_dyr': ('#C69C6E', '#825936'),
  'soeen': ('#85B8CF', '#3F7498'), 'havet': ('#6FA7C9', '#1F5878'), 'rovfugle': ('#A9BDB0', '#4C6B5B'),
  'bondegaarden': ('#E59A7E', '#A8492F'), 'marken': ('#DCCB71', '#8E8A2E'), 'natten': ('#7E86B8', '#2F3567'),
  'insekter': ('#8CCBB4', '#2E7D68'), 'invasive': ('#DE9AB3', '#8C3A5A'),
}
NAVN = {
  'da': {'fugle': 'Fugle', 'pattedyr': 'Pattedyr', 'smaadyr': 'Kryb og kravl', 'soeen': 'Ved søen', 'havet': 'Ved havet', 'rovfugle': 'Rovfugle', 'bondegaarden': 'Bondegården', 'marken': 'På marken', 'natten': 'Om natten', 'alle_dyr': 'Alle dyr', 'insekter': 'Insekter', 'invasive': 'Invasive arter'},
  'en': {'fugle': 'Birds', 'pattedyr': 'Mammals', 'smaadyr': 'Creepy crawlies', 'soeen': 'By the lake', 'havet': 'By the sea', 'rovfugle': 'Birds of prey', 'bondegaarden': 'The farm', 'marken': 'In the fields', 'natten': 'At night', 'alle_dyr': 'All animals', 'insekter': 'Insects', 'invasive': 'Invasive species'},
  'de': {'fugle': 'Vögel', 'pattedyr': 'Säugetiere', 'smaadyr': 'Krabbeltiere', 'soeen': 'Am See', 'havet': 'Am Meer', 'rovfugle': 'Greifvögel', 'bondegaarden': 'Der Bauernhof', 'marken': 'Auf dem Feld', 'natten': 'In der Nacht', 'alle_dyr': 'Alle Tiere', 'insekter': 'Insekten', 'invasive': 'Invasive Arten'},
}
for sp, navne in NAVN.items():
    ud = D if sp == 'da' else os.path.join(D, sp)
    os.makedirs(ud, exist_ok=True)
    for k, tekst in navne.items():
        lys, moerk = FARVE[k]
        s = skab.replace('#85B8CF', lys).replace('#3F7498', moerk)
        s = re.sub(r'<g transform=.*?</g>', IKON[k], s)
        str_ = min(40, int(300 / (0.68 * len(tekst))))
        s = re.sub(r'<text([^>]*)font-size="\d+"([^>]*)>[^<]*</text>', lambda m: '<text' + m.group(1) + 'font-size="%d"' % str_ + m.group(2) + '>' + tekst + '</text>', s)
        open(os.path.join(ud, k + '.svg'), 'w', encoding='utf-8').write(s)
print('disketter lavet')
