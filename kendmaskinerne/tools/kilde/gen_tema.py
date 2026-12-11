import re, json, html, sys
exec(open('/home/claude/km/maskiner.py').read())
tpl=open('/tmp/tema_tpl.html').read()
GAL=json.load(open('/home/claude/km/galleri.json'))   # [[fil, tekst], ...]
head=tpl[:tpl.index('<!-- deling:start -->')]
style_end=tpl.index('</head>')
mid=tpl[tpl.index('<!-- deling:slut -->')+len('<!-- deling:slut -->'):style_end]
nav=tpl[tpl.index('<header class="nav">'):tpl.index('<section class="hero')]
foot=tpl[tpl.index('<footer>'):]
secs=re.findall(r'<section.*?</section>', tpl, flags=re.S)
def ic(sec): return re.search(r'<span class="ic">.*?</span>', sec, flags=re.S).group(0)
IC=[ic(s) for s in secs[1:]]
desc='Et lyttespil for børn, der elsker maskiner. Vælg en diskette, lyt til stemmen, og find gravkoen, traktoren eller brandbilen. 91 maskiner på dansk, engelsk og tysk.'
meta=f'''<!-- deling:start -->
<meta property="og:site_name" content="PixelLearning">
<meta property="og:locale" content="da_DK">
<meta property="og:type" content="website">
<meta property="og:title" content="Kend maskinerne: sådan bliver spillet til">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="https://pixellearning.dk/kendmaskinerne-spil">
<meta property="og:image" content="https://pixellearning.dk/img/del/kendmaskinerne.jpg">
<meta property="og:image:secure_url" content="https://pixellearning.dk/img/del/kendmaskinerne.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Kend maskinerne: gravko, traktor, bus og brandbil på en byggeplads">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Kend maskinerne: sådan bliver spillet til">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="https://pixellearning.dk/img/del/kendmaskinerne.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<!-- deling:slut -->'''
head=head.replace('<title>Kend Dyrene | PixelLearning</title>','<title>Kend maskinerne | PixelLearning</title>')
mid=re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', mid)
mid=mid.replace(':root{--g-dark:#1C2357;--g-main:#5865F2;--g-acc:#F06A9B;--g-light:#EEF0FF;--g-soft:#FFE3EE;--g-accfg:#1C2357}',
 ':root{--g-dark:#2E2A22;--g-main:#B5651D;--g-acc:#F4B400;--g-light:#FFF6DC;--g-soft:#FBE3B8;--g-accfg:#2E2A22}\n.tile-paavej{display:inline-flex}\n.world ol li.n1{font-weight:900}\n.world .mtal{font:700 12px Silkscreen,monospace;color:var(--slate2);margin:-4px 0 8px}\n.gal img.frit{object-fit:contain;background:#FFF6DC}')
B='<span class="badge" data-head style="--rot:{r}deg" title="Hej!"></span>'
worlds=''.join(f'<div class="world"><h3>{k[1]}</h3><p class="mtal">{sum(1 for x in K if x[0]==k[0])} maskiner</p><ol>'+''.join(f'<li class="n{x[10]}">{x[2]}</li>' for x in K if x[0]==k[0])+'</ol></div>' for k in KAT)
gal=''.join(f'<figure><button data-zoom="{html.escape(t)}" aria-label="Vis større: {html.escape(t)}"><img src="/img/{f}" alt="{html.escape(t)}" class="smooth{" frit" if "maskine-" in f else ""}" loading="lazy" width="1280" height="720"></button><figcaption>{html.escape(t)}</figcaption></figure>' for f,t in GAL)
body=f'''<section class="hero band sec s-hero"><div class="wrap">
<div>
<div class="chips"><span class="hhead" data-head></span><span class="chip live">På vej</span><span class="chip">Til børn</span></div>
<h1>Kend maskinerne</h1>
<p class="tag">Gravkoen, traktoren og brandbilen. Søsterspil til Kend Dyrene. På vej</p>
<p class="pitch">{desc}</p>
<div class="cta"><a class="btn" href="/#kort">Vil I have spillet?</a><a class="btn ghost" href="#moodboards">Se skærmene</a></div>
</div>
<div class="shot"><img src="/img/kendmaskinerne-start.jpg" alt="Startskærmen: gravko, traktor, bus og brandbil om startknappen" class="smooth" width="1280" height="720"></div>
</div></section>
<section class="band sec s-facts">{B.format(r=-6)}<div class="wrap"><h2>{IC[0]}Spillet kort</h2><div class="facts"><div class="fact"><b>Maskiner</b><span>91 maskiner på otte disketter</span></div><div class="fact"><b>Styring</b><span>Lyt og tryk. Intet skal læses</span></div><div class="fact"><b>Stemme</b><span>Dansk, engelsk og tysk</span></div><div class="fact"><b>Fejl</b><span>Ingen tid og ingen straf. Prøv igen</span></div></div></div></section>
<section class="band sec s-worlds">{B.format(r=-7)}<div class="wrap"><h2>{IC[1]}Disketter og maskiner</h2><div class="worlds">{worlds}</div></div></section>
<section class="band sec s-mood" id="moodboards">{B.format(r=6)}<div class="wrap"><h2>{IC[2]}Moodboard og skærme</h2><div class="gal">{gal}</div></div></section>
<section class="band sec s-proc">{B.format(r=-4)}<div class="wrap"><h2>{IC[3]}Sådan bliver det til</h2><ol class="steps"><li class="done"><span class="d">4. dec.</span><strong>Idé</strong><span>Kend Dyrene, bare med maskiner</span></li><li class="done"><span class="d">11. dec.</span><strong>Design og moodboard</strong><span>Otte disketter, tre niveauer, tre sprog</span></li><li class="done"><span class="d">11. dec.</span><strong>Prototype</strong><span>Samme motor som Kend Dyrene</span></li><li class="next"><span class="d">Næste</span><strong>Tegninger og stemmer</strong><span>Alle 91 maskiner tegnes og indtales på tre sprog</span></li><li class="todo"><span class="d">Senere</span><strong>Live</strong><span></span></li></ol></div></section>
<section class="band sec s-viden">{B.format(r=5)}<div class="wrap"><h2>{IC[4]}Tre niveauer</h2><ul class="learn"><li>Niveau 1: tre tydeligt forskellige maskiner<small>Gravko, tårnkran eller betonbil? De kendteste først</small></li><li>Niveau 2: fire maskiner, der ligner hinanden<small>Gravko, minigraver, rendegraver og hjulgraver. Det nørdede lag</small></li><li>Niveau 3: finalen<small>Alle diskettens maskiner i én malet scene</small></li><li>Lær-bogen<small>Et kort fakta om hver maskine, læst op</small></li><li>Ingen logoer og ingen varemærker<small>Maskinerne er malet i billedbogsstil uden firmanavne</small></li><li>Navne og fakta er ikke fagligt gennemgået endnu<small>Status 11. december 2026</small></li></ul></div></section>
''' + secs[-1].replace('<span class="badge" data-head style="--rot:-9deg" title="Hej!"></span>',B.format(r=-9))
foot=foot.replace("const HK='fugl';","const HK='gravko';")
foot=foot.replace('const HEADS={','''const HEADS={
gravko:()=>`<circle cx="50" cy="50" r="46" fill="#FFF6DC" ${S3}/><rect x="18" y="66" width="46" height="13" rx="6.5" fill="#4A443A" ${S3}/><circle cx="26" cy="72.5" r="3" fill="#C9C2B4"/><circle cx="41" cy="72.5" r="3" fill="#C9C2B4"/><circle cx="56" cy="72.5" r="3" fill="#C9C2B4"/><rect x="20" y="50" width="38" height="16" rx="3" fill="#F4B400" ${S3}/><path d="M24 50 v-16 h16 l4 16z" fill="#F4B400" ${S3}/><path d="M28 47 v-9 h10 l2.5 9z" fill="#BFE3F2" stroke="${N}" stroke-width="2"/><path d="M56 54 L70 30 L84 52" fill="none" stroke="#F4B400" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/><path d="M56 54 L70 30 L84 52" fill="none" stroke="${N}" stroke-width="2"/><path d="M78 50 h12 l-3 12 h-8z" fill="#8C8577" ${S3}/>`,''',1)
# footer text: no customer names
foot=re.sub(r'<span>Skærmene er fra koncepter[^<]*</span>','<span>Skærmene er fra prototypen og moodboardet. Ingen logoer eller varemærker på maskinerne.</span>',foot)
out=head+meta+mid+'</head>\n<body>\n'+nav+body+'\n'+foot
open('/home/claude/pixellearning/kendmaskinerne-spil.html','w').write(out)
print(len(out))
