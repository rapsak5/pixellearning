#!/usr/bin/env python3
"""Klipper et ElevenLabs-svar fra /v1/text-to-speech/<voice>/with-timestamps (gemt som JSON-fil, evt. inde i Zapiers svar)
til en mp3 pr. saetning. Teksten i kaldet skal vaere saetningerne i raekkefoelge adskilt af "\\n\\n".
Klipper ved midten af stilheden mellem saetningerne: tidsstemplerne siger hvor, og graensen flyttes ind i den naermeste
rigtige stilhed i lyden (silencedetect -40 dB, mindst 0,12 s), fordi tidsstemplerne kan ramme 0,1 s ved siden af.
Trimmer stilhed (-40 dB) og tjekker laengden mod teksten.
Brug: python3 -I tools/lyd_klip.py <svar.json> <sprog> <saetninger.json> [startnummer] [spillets_tekster.json]
spillets_tekster.json (valgfri, samme raekkefoelge): spillets tekst, naar ElevenLabs har faaet en anden, fx "Et jordbaer." for "1 jordbaer."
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
vis = json.load(open(sys.argv[5], encoding='utf-8')) if len(sys.argv) > 5 else saet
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
ud_sd = subprocess.run(['ffmpeg', '-i', mp3, '-af', 'silencedetect=noise=-40dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
stille = list(zip([float(x) for x in re.findall(r'silence_start: ([\d.]+)', ud_sd)], [float(x) for x in re.findall(r'silence_end: ([\d.]+)', ud_sd)]))
def dp(par, mids, vindue, w_afst, w_kort):
    """Hver graense faar sin egen stilhed, i raekkefoelge (dynamisk programmering), saa to korte saetninger ikke deler samme stilhed.
    Pris: afstand fra den forventede graense (mids) til stilheden plus straf for kort stilhed (under 0,45 s).
    Ingen stilhed i naerheden: klip ved den forventede graense (pris 1,0). Giver (tid, stilhed eller None) pr. graense."""
    INF = 1e9; n, m = len(par), len(stille)
    def pris(k, j):
        mid = mids[k]; a, b = stille[j]
        if b < mid - vindue or a > mid + vindue: return INF
        return w_afst * max(0, a - mid, mid - b) + w_kort * max(0, 0.45 - (b - a))
    D = [[0.0] * (m + 1)] + [[INF] * (m + 1) for _ in range(n)]
    V = [[None] * (m + 1) for _ in range(n + 1)]
    for k in range(1, n + 1):
        for j in range(0, m + 1):
            bedst, valg = D[k - 1][j] + 1.0, ('ts', j)
            if j > 0 and D[k][j - 1] < bedst: bedst, valg = D[k][j - 1], ('skip', j - 1)
            if j > 0:
                c = D[k - 1][j - 1] + pris(k - 1, j - 1)
                if c < bedst: bedst, valg = c, ('s', j - 1)
            D[k][j], V[k][j] = bedst, valg
    ud, k, j = [None] * n, n, m
    while k > 0:
        t, jj = V[k][j]
        if t == 'skip': j = jj; continue
        if t == 's': a, b = stille[jj]; ud[k - 1] = ((a + b) / 2, jj); j = jj
        else: ud[k - 1] = (mids[k - 1], None)
        k -= 1
    return ud
def graenser(par):
    """Tidsstemplerne kan drive op til ca. 1 s sidst i et kald. 1. runde: bredt vindue og lange stilheder foretrukket.
    Forskydningen (stilhed minus tidsstempel) glattes med en loebende median over 9 graenser.
    2. runde: tidsstempler plus forskydning, smalt vindue, afstand vejer mest.
    Holder stemmen lange pauser inde i saetningerne (Jane paa engelsk), saa adskil saetningerne med "[long pause]" i kaldet."""
    mids = [(sl + sta) / 2 for sl, sta in par]
    r1 = dp(par, mids, 1.4, 0.5, 1.2)
    fors = [t - m if j is not None else None for (t, j), m in zip(r1, mids)]
    glat = []
    for k in range(len(par)):
        nab = sorted(f for f in fors[max(0, k - 4):k + 5] if f is not None)
        glat.append(nab[len(nab) // 2] if nab else 0.0)
    r2 = dp(par, [m + g for m, g in zip(mids, glat)], 0.6, 1.0, 0.3)
    for (t, j) in r2:
        if j is None: print('  ingen stilhed ved %.2f, klipper efter tidsstempler' % t)
    return [t for t, j in r2]
kort_sti = os.path.join(ROD, 'tools/lydkort.json')
kort = json.load(open(kort_sti, encoding='utf-8')) if os.path.exists(kort_sti) else {'da': {}, 'en': {}, 'de': {}}
ud = os.path.join(ROD, 'assets/lyd', sp); os.makedirs(ud, exist_ok=True)
G = graenser([(en[pos[k][1] - 1], st[pos[k + 1][0]]) for k in range(len(pos) - 1)])
for k, (a, b) in enumerate(pos):
    t0 = st[a]; t1 = en[b - 1]
    if k > 0: t0 = G[k - 1]
    if k < len(pos) - 1: t1 = G[k]
    else: t1 = t1 + 0.4
    navn = 'kb_%03d.mp3' % (nr0 + k)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '%.3f' % t0, '-to', '%.3f' % t1, '-i', mp3, '-af',
                    'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse,apad=pad_dur=0.08',
                    '-ac', '1', '-b:a', '64k', os.path.join(ud, navn)], check=True)
    d = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', os.path.join(ud, navn)], capture_output=True, text=True).stdout or 0)
    forvent = len(saet[k]) * 0.06
    bb = b
    while bb > a + 1 and not tekst[bb - 1].isalnum(): bb -= 1
    tsd = en[bb - 1] - st[a]  # uden tegnsaetning til sidst (den slutter ofte inde i pausen)
    flag = '' if 0.35 * forvent <= d <= 3.2 * forvent + 0.6 else '  <-- TJEK LAENGDE'
    if abs(d - tsd) > 0.5 and not flag: flag = '  <-- TJEK LAENGDE (tidsstempler %.2fs)' % tsd
    print('%s %.2fs %s%s' % (navn, d, saet[k], flag))
    kort[sp][vis[k]] = navn
json.dump(kort, open(kort_sti, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
