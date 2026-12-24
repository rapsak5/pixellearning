#!/usr/bin/env python3
"""Laver index.html til 3D-prototyperne ud fra en faelles skabelon. Koer fra repoets rod: python3 kit3d/lav_side.py
Lydfiler, der ligger i <spil>/lyd/, bliver skrevet ind i siden, saa spillet kun henter dem, der findes."""
import json, os, pathlib
ROD = pathlib.Path(__file__).resolve().parent.parent
SPIL = {
  'majegvaeremed': dict(navn='Må jeg være med?', h1='Må jeg<b>være med?</b>', bg='#9fd6f2', ink='#17406b', streg='#1d63a8', dyb='#123f70', sol='#ffd22e', slut='Alle er med!',
    besk='Hjælp til på legepladsen. Se, hvem der står alene, og hvem der har brug for en hånd. Et spil om venskab for børn, der ikke kan læse endnu. Prototype med én øvebane.',
    aria='Må jeg være med, øvebane: tryk på det, du vil gøre', load='Legepladsen bliver bygget', alt='Børn på en legeplads med sandkasse og gynger'),
  'klartiltoget': dict(navn='Klar til toget', h1='Klar til<b>toget</b>', bg='#bfd9ea', ink='#1f2f45', streg='#27496d', dyb='#152b45', sol='#ffd22e', slut='Du er klar til toget!',
    besk='Stop bag stregen, gå aldrig ned på skinnerne, og vent, til de andre er steget ud. Et spil om at færdes sikkert på perronen. Prototype med én øvebane.',
    aria='Klar til toget, øvebane: tryk for at stoppe bag stregen', load='Perronen bliver bygget', alt='Et barn og en voksen på en perron, mens toget kører ind'),
  'musen': dict(navn='Musen på biblioteket', h1='Musen på<b>biblioteket</b>', bg='#3b2a22', ink='#3b2412', streg='#7a3f16', dyb='#4d2409', sol='#ffc640', slut='Tys! Godt listet.',
    besk='Hold fingeren nede, så lister musen. Slip, når nogen kigger op fra bogen. Et spil om at tage hensyn. Prototype med én øvebane.',
    aria='Musen på biblioteket, øvebane: hold fingeren nede for at liste, og slip, når nogen kigger op', load='Biblioteket bliver bygget', alt='En lille mus lister forbi læsende børn på biblioteket'),
  'jegkanselv': dict(navn='Jeg kan selv', h1='Jeg kan<b>selv</b>', bg='#f1c9a0', ink='#4a2108', streg='#b3410a', dyb='#7a2704', sol='#ffd22e', slut='Jeg kan selv!',
    besk='Kig ud ad vinduet, find det rigtige tøj, og tag det på i den rigtige rækkefølge. Et spil om at kunne selv. Prototype med én øvebane.',
    aria='Jeg kan selv, øvebane: se vejret, og tryk på det tøj, der passer', load='Entréen bliver bygget', alt='Et barn i entréen foran knagerækken med regntøj og flyverdragt'),
}
T = r'''<!DOCTYPE html>
<html lang="da"><head><meta charset="utf-8">
<title>@NAVN@ | PixelLearning</title>
<link rel="canonical" href="https://pixellearning.dk/@SLUG@/">
<meta name="robots" content="noindex">
<meta name="theme-color" content="@BG@">
<meta name="description" content="@BESK@ Spil direkte i browseren. Ingen app, intet login.">
<!-- deling:start -->
<meta property="og:site_name" content="PixelLearning">
<meta property="og:locale" content="da_DK">
<meta property="og:type" content="website">
<meta property="og:title" content="Spil @NAVN@">
<meta property="og:description" content="@BESK@ Spil direkte i browseren. Ingen app, intet login.">
<meta property="og:url" content="https://pixellearning.dk/@SLUG@/">
<meta property="og:image" content="https://pixellearning.dk/img/del/@SLUG@-spil-nu.jpg">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="@ALT@">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Spil @NAVN@">
<meta name="twitter:description" content="@BESK@ Spil direkte i browseren. Ingen app, intet login.">
<meta name="twitter:image" content="https://pixellearning.dk/img/del/@SLUG@-spil-nu.jpg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<!-- deling:slut -->
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>
@font-face{font-family:"Titan One";src:url(../skraldehelten/fonts/titan-one-latin-400-normal.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Baloo 2";font-weight:600;src:url(../skraldehelten/fonts/baloo-2-latin-600-normal.woff2) format("woff2");font-display:swap}
@font-face{font-family:"Baloo 2";font-weight:800;src:url(../skraldehelten/fonts/baloo-2-latin-800-normal.woff2) format("woff2");font-display:swap}
:root{--ink:@INK@;--sun:@SOL@;--streg:@STREG@;--dyb:@DYB@}
*{box-sizing:border-box}[hidden]{display:none!important}
html,body{margin:0;height:100%;overflow:hidden;background:@BG@;color:var(--ink);font:600 18px/1.3 "Baloo 2",system-ui,sans-serif;touch-action:manipulation;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
#c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none}
button{font:inherit;color:inherit;border:0;cursor:pointer;-webkit-tap-highlight-color:transparent}button:focus-visible{outline:4px solid #fff;outline-offset:4px}
.big{width:112px;height:112px;border-radius:50%;background:var(--sun);box-shadow:0 9px 0 #d98a00,0 20px 34px rgba(30,20,0,.4),inset 0 5px 0 rgba(255,255,255,.65);display:grid;place-items:center;transition:transform .12s,box-shadow .12s}.big:active{transform:translateY(7px);box-shadow:0 2px 0 #d98a00,0 8px 14px rgba(30,20,0,.4),inset 0 5px 0 rgba(255,255,255,.65)}.big svg{width:54px;height:54px;fill:#fff;stroke:#fff;filter:drop-shadow(0 3px 0 #c77400)}
#title{position:fixed;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:flex-start;gap:30px;padding:0 max(5vw,76px,calc(env(safe-area-inset-left) + 60px));pointer-events:none}#title div{display:grid;gap:16px;justify-items:start}#title button{pointer-events:auto}
h1{margin:0;font:400 clamp(36px,6.4vw,92px)/.95 "Titan One","Baloo 2",sans-serif;color:#fff;letter-spacing:-.01em;transform:rotate(-4deg);paint-order:stroke fill;-webkit-text-stroke:clamp(8px,1.1vw,15px) var(--streg);text-shadow:0 .035em 0 var(--dyb),0 .07em 0 var(--dyb),0 .1em 0 var(--dyb),0 .16em .12em rgba(10,15,30,.45)}h1 b{font-weight:400;display:block;color:var(--sun);margin-left:.35em}
@media(max-aspect-ratio:9/10){#title{align-items:center;justify-content:space-between;padding:max(9vh,env(safe-area-inset-top)) 16px max(4vh,env(safe-area-inset-bottom))}h1{font-size:clamp(38px,13vw,84px);text-align:center}h1 b{margin:0}#title div{justify-items:center;margin-top:30px}#proto{margin:0}}@media(max-height:480px) and (min-aspect-ratio:1/1){#end{grid-auto-flow:column;align-items:center}#title{gap:18px}}
#proto{font:800 clamp(15px,1.6vw,20px)/1 "Baloo 2",sans-serif;letter-spacing:.04em;background:#1E2A5A;color:#FFC83D;padding:.6em .9em .5em;border-radius:12px;transform:rotate(-4deg);margin-left:.6em}#pl{position:fixed;left:max(14px,env(safe-area-inset-left));top:max(11px,env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;background:#1E2A5A;display:grid;place-items:center}#pl svg{width:20px}
#hud{position:fixed;top:max(16px,env(safe-area-inset-top));left:50%;transform:translateX(-50%);display:flex;gap:9px;padding:10px 15px;border-radius:99px;background:rgba(20,25,40,.45);backdrop-filter:blur(8px)}#hud i{width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.28)}#hud .on{box-shadow:inset 0 3px 0 rgba(255,255,255,.5),0 0 0 2px #fff;animation:p .5s}@keyframes p{40%{transform:scale(1.9)}}
#snd{position:fixed;right:max(14px,env(safe-area-inset-right));top:max(11px,env(safe-area-inset-top));width:46px;height:46px;border-radius:50%;background:rgba(20,25,40,.45);backdrop-filter:blur(8px);display:grid;place-items:center}#snd svg{width:24px;fill:#fff;stroke:#fff}#snd .x{display:none}#snd.off .w{display:none}#snd.off .x{display:block}
#hand{position:fixed;left:0;top:0;pointer-events:none}#hand svg{position:absolute;width:74px;left:-20px;top:-4px;filter:drop-shadow(0 7px 7px rgba(20,15,0,.45));animation:t 1.05s infinite;transform-origin:30% 0}@keyframes t{0%,100%{transform:translate(12px,22px) rotate(-8deg)}45%,60%{transform:translate(0,2px) rotate(-14deg) scale(.93)}}
#hold{position:fixed;left:50%;bottom:max(7vh,env(safe-area-inset-bottom));width:96px;height:96px;margin-left:-48px;pointer-events:none}#hold svg{position:absolute;width:74px;left:22px;top:20px;filter:drop-shadow(0 7px 7px rgba(20,15,0,.45));animation:hd 2.2s infinite}#hold i{position:absolute;left:8px;top:2px;width:60px;height:60px;border-radius:50%;border:6px solid #fff;opacity:0;animation:hr 2.2s infinite}@keyframes hd{0%,70%,100%{transform:translate(0,0) scale(.93)}80%,92%{transform:translate(10px,16px)}}@keyframes hr{0%,8%{opacity:0;transform:scale(.5)}15%{opacity:.9;transform:scale(.8)}65%{opacity:.9;transform:scale(1)}72%,100%{opacity:0;transform:scale(1.2)}}
#cap{position:fixed;left:50%;bottom:max(3vh,env(safe-area-inset-bottom));transform:translateX(-50%);max-width:min(92vw,720px);padding:.45em 1em .35em;border-radius:16px;background:rgba(20,25,40,.72);color:#fff;font:600 clamp(15px,2.3vw,21px)/1.25 "Baloo 2",sans-serif;text-align:center;pointer-events:none}
#end{position:fixed;inset:auto 0 max(4vh,env(safe-area-inset-bottom));display:grid;justify-items:center;gap:18px;pointer-events:none}#end button{pointer-events:auto}#end p{margin:0;font:400 clamp(28px,5.4vw,56px)/1 "Titan One",sans-serif;color:#fff;paint-order:stroke fill;-webkit-text-stroke:10px var(--streg);text-align:center}
#load{position:fixed;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;background:@BG@;color:#fff;font-size:20px;text-align:center;padding:20px}#load span{width:64px;height:64px;border-radius:50%;border:9px solid rgba(255,255,255,.45);border-top-color:#fff;animation:r 1s linear infinite}@keyframes r{to{transform:rotate(360deg)}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body>
<canvas id="c" aria-label="@ARIA@"></canvas>
<div id="load"><span></span><div id="msg">@LOAD@</div></div>
<div id="title" hidden><div><h1>@H1@</h1><span id="proto">Prototype</span></div><button class="big" id="play" aria-label="Spil øvebanen"><svg viewBox="0 0 24 24" stroke-width="3" stroke-linejoin="round"><path d="M8 5l11 7-11 7z"/></svg></button></div>
<a id="pl" href="/" aria-label="Til PixelLearning"><svg viewBox="0 0 9 12" shape-rendering="crispEdges" aria-hidden="true"><path fill="#FFE9A8" d="M2 0h5v1h-5zM1 1h7v1h-7zM0 2h9v4h-9zM1 6h7v1h-7zM2 7h5v1h-5z"/><path fill="#FFC83D" d="M1 4h7v2h-7zM2 6h5v1h-5z"/><path fill="#8A93B8" d="M2 8h5v1h-5zM2 10h5v1h-5z"/><path fill="#5A6390" d="M2 9h5v1h-5zM3 11h3v1h-3z"/></svg></a>
<div id="hud" hidden aria-hidden="true"></div>
<button id="snd" aria-label="Slå lyden fra" aria-pressed="false"><svg viewBox="0 0 24 24" stroke-width="2" stroke-linecap="round"><path d="M4 10v4h3l5 4V6L7 10z" stroke-linejoin="round"/><path class="w" d="M16 9q2 3 0 6M18.500 6.500q4 5.500 0 11" fill="none"/><path class="x" d="M16 9.500l5 5m0-5l-5 5"/></svg></button>
<div id="hand" hidden aria-hidden="true"><svg viewBox="0 0 80 96"><path d="M24 8c6-2 11 2 12 8l3 22c2-5 13-5 14 1 4-4 12-2 13 4 5-2 10 1 10 8 0 20-4 38-24 41-17 3-27-4-34-16L6 56c-4-8 5-14 11-8l8 8-6-38c-1-5 1-9 5-10z" fill="#ffd22e" stroke="#b3410a" stroke-width="5" stroke-linejoin="round"/><path d="M40 40l2 12M53 42l1 11M66 46v9" stroke="#d98a00" stroke-width="4" stroke-linecap="round"/></svg></div>
<div id="hold" hidden aria-hidden="true"><i></i><svg viewBox="0 0 80 96"><path d="M24 8c6-2 11 2 12 8l3 22c2-5 13-5 14 1 4-4 12-2 13 4 5-2 10 1 10 8 0 20-4 38-24 41-17 3-27-4-34-16L6 56c-4-8 5-14 11-8l8 8-6-38c-1-5 1-9 5-10z" fill="#ffd22e" stroke="#b3410a" stroke-width="5" stroke-linejoin="round"/></svg></div>
<div id="cap" hidden aria-live="polite"></div>
<div id="end" hidden><p>@SLUT@</p><button class="big" id="again" aria-label="Spil igen"><svg viewBox="0 0 24 24" fill="none" stroke-width="3.500" stroke-linecap="round" stroke-linejoin="round" style="fill:none"><path d="M19 12a7 7 0 1 1-2.200-5.100M19.500 3v5h-5"/></svg></button></div>
<script>window.__lyd=@LYD@;addEventListener('error',e=>{const l=document.getElementById('load');if(!l.hidden)document.getElementById('msg').textContent='Spillet kunne ikke starte her. Prøv en nyere browser, eller genindlæs siden.'},true)</script>
<script type="importmap">{"imports":{"three":"../skraldehelten/vendor/three.module.min.js","three/addons/":"../skraldehelten/vendor/jsm/"}}</script>
<script type="module" src="spil.js"></script>
</body></html>
'''
for slug, d in SPIL.items():
    mappe = ROD / slug
    mappe.mkdir(exist_ok=True)
    lyd = sorted(p.stem for p in (mappe / 'lyd').glob('*.mp3')) if (mappe / 'lyd').exists() else []
    s = T
    for k, v in dict(NAVN=d['navn'], SLUG=slug, BG=d['bg'], INK=d['ink'], SOL=d['sol'], STREG=d['streg'], DYB=d['dyb'], BESK=d['besk'], ARIA=d['aria'], LOAD=d['load'], H1=d['h1'], SLUT=d['slut'], ALT=d['alt'], LYD=json.dumps(lyd)).items():
        s = s.replace('@' + k + '@', v)
    (mappe / 'index.html').write_text(s, encoding='utf-8')
    print(slug, len(lyd), 'lydfiler')
