#!/usr/bin/env python3
"""Kend maskinerne: disketterne (SVG) paa dansk, engelsk og tysk. Skabelon: Kend Dyrenes diskette.
Koer fra kendmaskinerne/: python3 tools/disketter.py"""
import os, re
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D = os.path.join(ROD, 'assets/05_floppy_disks')
skab = open(os.path.join(ROD, 'tools/diskette_skabelon.svg'), encoding='utf-8').read()
G = '<g transform="translate(174 207) scale(6.25)" color="#2E2A22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">'
F = ' fill="currentColor" stroke="none"'
IKON = {
 'byggepladsen': G + '<path d="M2 17h11v3H2z"' + F + '/><circle cx="4" cy="20.5" r="1.3"/><circle cx="11" cy="20.5" r="1.3"/><path d="M4 17v-5h6l1 5"' + F + '/><path d="M10 13 16 5l5 6"/><path d="M18.5 11h4l-2 4.5h-3z"' + F + '/></g>',
 'byen': G + '<rect x="2" y="5" width="20" height="13" rx="2.5"' + F + '/><path d="M4.5 8h4v4h-4zM10 8h4v4h-4zM15.5 8h4v4h-4z" fill="#FFF1D6" stroke="none"/><circle cx="7" cy="19" r="2.2"/><circle cx="17" cy="19" r="2.2"/></g>',
 'bondegaarden': G + '<path d="M3 15V9h7l1-4h5v10z"' + F + '/><path d="M12 6.5h3v3.5h-3z" fill="#FFF1D6" stroke="none"/><circle cx="16" cy="16.5" r="4.5"/><circle cx="16" cy="16.5" r="1.4"' + F + '/><circle cx="5.5" cy="18" r="2.5"/></g>',
 'udrykning': G + '<path d="M7 15a5 5 0 0 1 10 0z"' + F + '/><path d="M5 15h14v3H5z"' + F + '/><path d="M12 3v3M4.5 6l2 2M19.5 6l-2 2M2 11h2.5M19.5 11H22"/></g>',
 'vaerktoej': G + '<path d="M4 20 14 10"/><path d="M11 5l4-2 6 6-2 4-3-3-2 2-3-3 2-2z"' + F + '/><path d="M20 20 10.5 10.5M7.5 4.5a3 3 0 0 0 3.5 4.5l-1 1a3 3 0 0 1-4.5-3.5l2 2 1.5-1.5z"/></g>',
 'havnen': G + '<path d="M2 15h20l-3 5H5z"' + F + '/><path d="M5 15V10h4V7h3v8M13 15v-5h5v5"/><path d="M1 22c2-1.3 4-1.3 6 0s4 1.3 6 0 4-1.3 6 0 3 1 4 .5"/></g>',
 'lufthavnen': G + '<path d="M2 13.5 22 9c1-.2 1.2 1.5 0 2L4 16z"' + F + '/><path d="M9 11 7 4h2.5l5 6M10 14l-1 6h2.5l3-6.8"' + F + '/><path d="M3 12 1.5 8H3l2.5 3.5"' + F + '/></g>',
 'baade': G + '<path d="M3 15h18l-3 4.5H6z"' + F + '/><path d="M12 2v12M12 3l7 10h-7zM11 5 5 13h6z"/><path d="M12 3l7 10h-7z"' + F + '/><path d="M1 22c2-1.3 4-1.3 6 0s4 1.3 6 0 4-1.3 6 0 3 1 4 .5"/></g>',
 'forsvaret': G + '<path d="M3 15h18a2.5 2.5 0 0 1 0 5H3a2.5 2.5 0 0 1 0-5z"' + F + '/><circle cx="5.5" cy="17.5" r="1" fill="#FFF1D6" stroke="none"/><circle cx="10" cy="17.5" r="1" fill="#FFF1D6" stroke="none"/><circle cx="14.5" cy="17.5" r="1" fill="#FFF1D6" stroke="none"/><circle cx="19" cy="17.5" r="1" fill="#FFF1D6" stroke="none"/><path d="M5 15l1.5-4h10l1.5 4z"' + F + '/><path d="M8 11V8.5h6V11z"' + F + '/><path d="M14 9.5h8"/></g>',
 'skinner': G + '<rect x="5" y="3" width="14" height="14" rx="3"' + F + '/><path d="M7.5 6h9v4h-9z" fill="#FFF1D6" stroke="none"/><circle cx="8.5" cy="13.5" r="1.2" fill="#FFF1D6" stroke="none"/><circle cx="15.5" cy="13.5" r="1.2" fill="#FFF1D6" stroke="none"/><path d="M8 17 5 22M16 17l3 5M6.5 20h11"/></g>',
}
FARVE = {
 'byggepladsen': ('#F4C542', '#B07A12'), 'byen': ('#8FB8DE', '#3A6A98'), 'bondegaarden': ('#9CC46A', '#4E7A2E'),
 'udrykning': ('#E8806E', '#A3301F'), 'vaerktoej': ('#C9B49A', '#7A6248'), 'havnen': ('#6FA7C9', '#1F5878'),
 'lufthavnen': ('#B6B9E0', '#4E5396'), 'skinner': ('#D49A6A', '#8A4E22'),
 'baade': ('#7FCBC4', '#2A7A72'), 'forsvaret': ('#A9B07A', '#5A6234'),
}
NAVN = {
 'da': {'byggepladsen': 'Byggepladsen', 'byen': 'Byen', 'bondegaarden': 'Bondegården', 'udrykning': 'Udrykning', 'vaerktoej': 'Værktøj', 'havnen': 'Havnen', 'lufthavnen': 'Lufthavnen', 'skinner': 'Skinner', 'baade': 'Både', 'forsvaret': 'Forsvaret'},
 'en': {'byggepladsen': 'Building site', 'byen': 'In town', 'bondegaarden': 'On the farm', 'udrykning': 'Emergency', 'vaerktoej': 'Tools', 'havnen': 'The harbour', 'lufthavnen': 'The airport', 'skinner': 'On the rails', 'baade': 'Boats', 'forsvaret': 'Military'},
 'de': {'byggepladsen': 'Baustelle', 'byen': 'In der Stadt', 'bondegaarden': 'Bauernhof', 'udrykning': 'Im Einsatz', 'vaerktoej': 'Werkzeug', 'havnen': 'Der Hafen', 'lufthavnen': 'Flughafen', 'skinner': 'Auf Schienen', 'baade': 'Boote', 'forsvaret': 'Militär'},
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
        s = s.replace('fill="#34452C">', 'fill="#2E2A22">')
        open(os.path.join(ud, k + '.svg'), 'w', encoding='utf-8').write(s)
print('disketter lavet')
