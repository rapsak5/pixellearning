#!/usr/bin/env python3
"""Gemmer et leksikonklip fra ElevenLabs /v1/text-to-speech/<voice>/with-timestamps (svaret gemt som JSON-fil,
evt. inde i Zapiers svar). Én leksikontekst pr. kald. Trimmer stilhed (-40 dB) i begge ender, gemmer mono mp3 64 kbit/s
og tjekker længden mod teksten og tidsstemplerne.
Brug: python3 -I tools/leks_lyd.py <svar.json> <klip, fx en/voice/lexicon/ulv.mp3> <tekst>
Kør bagefter node tools/lydliste.cjs."""
import base64, json, os, subprocess, sys, tempfile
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
if not svar: sys.exit('intet audio_base64 i ' + sys.argv[1])
klip, tekst = sys.argv[2], sys.argv[3]
al = svar.get('alignment') or svar.get('normalized_alignment') or {}
hoert = ''.join(al.get('characters', []))
if hoert and hoert.strip() != tekst.strip(): print('ADVARSEL: tidsstemplernes tekst afviger fra teksten')
slut = (al.get('character_end_times_seconds') or [0])[-1]
tmp = tempfile.mkdtemp(); raa = os.path.join(tmp, 'raa.mp3'); open(raa, 'wb').write(base64.b64decode(svar['audio_base64']))
ud = os.path.join(ROD, 'assets/07_audio', klip); os.makedirs(os.path.dirname(ud), exist_ok=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raa, '-af',
                'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,apad=pad_dur=0.08',
                '-ac', '1', '-ar', '44100', '-b:a', '64k', ud], check=True)
d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', ud], capture_output=True, text=True).stdout or 0)
forvent = len(tekst) * 0.06
ok = 0.35 * forvent <= d <= 3.2 * forvent + 0.6 and (not slut or abs(d - slut) < 2.5)
print('%s %.1fs (tidsstempler %.1fs, %d tegn)%s' % (klip, d, slut, len(tekst), '' if ok else '  <-- TJEK LAENGDE'))
