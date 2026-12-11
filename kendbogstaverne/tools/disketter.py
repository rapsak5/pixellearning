#!/usr/bin/env python3
"""Kend bogstaverne og tallene: laver de fire disketter (SVG) paa dansk, engelsk og tysk ud fra Kend Dyrenes skabelon.
Koer fra kendbogstaverne/: python3 tools/disketter.py"""
import os, re
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROD, 'assets/disketter')
skab = open(os.path.join(ROD, 'tools/disk_skabelon.svg'), encoding='utf-8').read()
G = '<g transform="translate(174 207) scale(6.25)" color="#34452C" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
IKON = {
  # A og a som streger (ingen skrift i SVG som billede)
  'bogstaver': G + '<path d="M1.5 20 6.5 4h1L12.5 20M3.6 14h7" stroke-width="2.4"/><path d="M21.5 12.5v7.5M21.5 15.2c0-2-1.4-3-3.2-3s-3.3 1.4-3.3 3.8 1.5 3.9 3.3 3.9 3.2-1 3.2-3" stroke-width="2.2"/></g>',
  # tre prikker som paa en terning og et 1-tal
  'tal': G + '<rect x="1.5" y="3" width="12" height="12" rx="2.5"/><circle cx="4.7" cy="6.2" r="1.3" fill="currentColor"/><circle cx="7.5" cy="9" r="1.3" fill="currentColor"/><circle cx="10.3" cy="11.8" r="1.3" fill="currentColor"/><path d="M17 8l3-2.5V20M17 20h6" stroke-width="2.2"/></g>',
  # aaben bog
  'ord': G + '<path d="M12 6c-3-2-7-2.5-10-1.5V20c3-1 7-.5 10 1.5 3-2 7-2.5 10-1.5V4.5c-3-1-7-.5-10 1.5z" fill="currentColor" stroke="none"/><path d="M12 6v15.5" stroke="#FFF1D6" stroke-width="1.4"/><path d="M4.5 9.5h4.5M4.5 13h4.5M15 9.5h4.5M15 13h4.5" stroke="#FFF1D6" stroke-width="1.2"/></g>',
  # plus med to aebler-prikker
  'regning': G + '<circle cx="4.5" cy="12" r="3.3" fill="currentColor" stroke="none"/><path d="M9 12h6M12 9v6" stroke-width="2.4"/><circle cx="19.5" cy="9" r="2.6" fill="currentColor" stroke="none"/><circle cx="19.5" cy="15.5" r="2.6" fill="currentColor" stroke="none"/></g>',
}
FARVE = {'bogstaver': ('#F2C64E', '#B0801A'), 'tal': ('#9BC66A', '#4E7D30'), 'ord': ('#8DB7DA', '#2F6797'), 'regning': ('#E8957C', '#A8462E')}
NAVN = {
  'da': {'bogstaver': 'Bogstaver', 'tal': 'Tal', 'ord': 'Ord', 'regning': 'Regning'},
  'en': {'bogstaver': 'Letters', 'tal': 'Numbers', 'ord': 'Words', 'regning': 'Sums'},
  'de': {'bogstaver': 'Buchstaben', 'tal': 'Zahlen', 'ord': 'Wörter', 'regning': 'Rechnen'},
}
for sp, navne in NAVN.items():
    ud = D if sp == 'da' else os.path.join(D, sp)
    os.makedirs(ud, exist_ok=True)
    for k, tekst in navne.items():
        lys, moerk = FARVE[k]
        s = skab.replace('#85B8CF', lys).replace('#3F7498', moerk)
        s = re.sub(r'<g transform=.*?</g>', IKON[k], s, flags=re.S)
        str_ = min(40, int(300 / (0.68 * len(tekst))))
        s = re.sub(r'<text([^>]*)font-size="\d+"([^>]*)>[^<]*</text>', lambda m: '<text' + m.group(1) + 'font-size="%d"' % str_ + m.group(2) + '>' + tekst + '</text>', s)
        open(os.path.join(ud, k + '.svg'), 'w', encoding='utf-8').write(s)
print('disketter lavet')
