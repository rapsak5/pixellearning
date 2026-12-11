#!/usr/bin/env python3
"""Klipper et ElevenLabs-svar fra /v1/text-to-speech/<voice>/with-timestamps (gemt som JSON-fil, evt. inde i Zapiers svar)
til en mp3 pr. saetning. Teksten i kaldet skal vaere saetningerne i raekkefoelge adskilt af "\\n\\n".
Klipper ved midten af stilheden mellem saetningerne (tidsstempler), trimmer stilhed (-40 dB) og tjekker laengden mod teksten.
Brug: python3 -I tools/lyd_klip.py <svar.json> <sprog> <saetninger.json> [startnummer]
Skriver assets/lyd/<sprog>/kb_<nr>.mp3 og opdaterer tools/lydkort.json. Koer derefter tools/lyd_kd.py."""
import base64, json, os, re, subprocess, sys, tempfile
ROD = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def find(o):
    if isinstance(o, dict):
        if 'audio_base64' in o: return o
        for v in o.values():
            r = find(v)
            if r: return r
    if isinstance(o, list):
        for v in o:
            r = find(v)
            if r: return r
    if isinstance(o, str) and 'audio_base64' in o:
        try: return find(json.loads(o))
        except Exception: pass
    return None
svar = find(json.load(open(sys.argv[1], encoding='utf-8')))
sp = sys.argv[2]; saet = json.load(open(sys.argv[3], encoding='utf-8')); nr0 = int(sys.argv[4]) if len(sys.argv) > 4 else 0
al = svar.get('alignment') or svar.get('normalized_alignment')
chars, st, en = al['characters'], al['character_start_times_seconds'], al['character_end_times_seconds']
tekst = ''.join(chars)
tmp = tempfile.mkdtemp(); mp3 = os.path.join(tmp, 'alt.mp3'); open(mp3, 'wb').write(base64.b64decode(svar['audio_base64']))
# find graenser: position af hver saetning i den samlede tekst
pos, i = [], 0
for s in saet:
    j = tekst.find(s, i)
    if j < 0: sys.exit('fandt ikke: ' + s)
    pos.append((j, j + len(s))); i = j + len(s)
kort_sti = os.path.join(ROD, 'tools/lydkort.json')
kort = json.load(open(kort_sti, encoding='utf-8')) if os.path.exists(kort_sti) else {'da': {}, 'en': {}, 'de': {}}
ud = os.path.join(ROD, 'assets/lyd', sp); os.makedirs(ud, exist_ok=True)
for k, (a, b) in enumerate(pos):
    t0 = st[a]; t1 = en[b - 1]
    if k > 0: t0 = (en[pos[k - 1][1] - 1] + st[a]) / 2
    if k < len(pos) - 1: t1 = (en[b - 1] + st[pos[k + 1][0]]) / 2
    else: t1 = t1 + 0.4
    navn = 'kb_%03d.mp3' % (nr0 + k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.3f' % t0, '-to', '%.3f' % t1, '-i', mp3, '-af',
                    'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,apad=pad_dur=0.08',
                    '-ac', '1', '-b:a', '64k', os.path.join(ud, navn)], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(ud, navn)], capture_output=True, text=True).stdout or 0)
    forvent = len(saet[k]) * 0.06
    flag = '' if 0.35 * forvent <= d <= 3.2 * forvent + 0.6 else '  <-- TJEK LAENGDE'
    print('%s %.2fs %s%s' % (navn, d, saet[k], flag))
    kort[sp][saet[k]] = navn
json.dump(kort, open(kort_sti, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
