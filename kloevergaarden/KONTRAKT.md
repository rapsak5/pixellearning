# Kløvergården: aftale mellem motor og grafik

Spillet ligger i `pixellearning/kloevergaarden/` og vises på https://pixellearning.dk/kloevergaarden/.
To agenter arbejder samtidig i hver sine filer. Denne fil er aftalen mellem dem. Ret den kun, hvis begge kan leve med det, og skriv ændringen nederst.

## Faste rammer

* Ren JavaScript uden build-trin og uden Phaser. Alt hænger på `window.KG`. Scripts indlæses i `index.html` i fast rækkefølge.
* Ét canvas. Logisk opløsning 1920x1080, skaleret til skærmen med bevaret forhold (letterbox). Tegnes skarpt med `devicePixelRatio`.
* Mobil først, på tværs. På højkant vises en skærm med et ikon: vend telefonen.
* Styring: tap sår, høster og sælger. Swipe til siden flytter ét område ad gangen. Mus og tastatur virker også.
* Grafik i glat, malet vektorstil (ikke pixelgrafik), samme stil som moodboardet "Kløvergården: moodboards til et økologisk gårdspil". Grundlaget er `vlib.py` og `vscenes.py` i projektdokumentet `claude/kloevergaarden-grafikkode.md`.
* Skrift: Fredoka (500, 600, 700) fra npm-pakken `@fontsource/fredoka`, lagt i `assets/fonts/`.
* Børn, der ikke kan læse, skal kunne spille: ikoner på alle knapper, afrundede kasser, billedinstruktioner, en peg-hånd og oplæsning af Ormen Ottos replikker (dansk stemme, når telefonen har en).
* Dansk tekst, kort og venlig. Brug ALDRIG tankestreger i tekst, der vises i spillet (ingen lang streg, ingen kort streg, ingen bindestreg som pause).
* Ingen rigtige penge, ingen reklame, intet login. Butikken sælger kun for mønter og kløverblade. Viden, regler og områder kan ikke købes. Kunstgødning og sprøjtemidler findes ikke.
* Gem i `localStorage` under nøglen `kloevergaarden_v1`.
* Juleflag: `KG.XMAS` er sandt i december, eller med `?jul=1` (falsk med `?jul=0`). Giver nissehue på landmanden og sne.

## Hvem ejer hvad

**Motoren (Fable)** ejer alt, der ikke står under grafikken, blandt andet:
`index.html`, `src/core.js`, `src/state.js`, `src/data/crops.js`, `src/data/areas.js`, `src/data/shop.js`, `src/sim/*.js`, `src/engine/*.js`, `src/screens/*.js`, `src/tutorial.js`, `src/art/placeholder.js`, `tools/test_*.cjs`, `README.md`.

**Grafikken (Opus)** ejer:
`assets/` (skrift og baggrunde), `src/art/art.js`, `src/art/ui.js`, `src/data/parts.js`, `src/data/cards.js`, `tools/art/` (Python-byggere og et kontaktark).

Rør ikke den andens filer. Mangler du noget fra den anden, så lav en midlertidig løsning i din egen fil og skriv det i README eller i din slutrapport.

## Indlæsning i index.html (rækkefølge)

```
src/core.js
src/art/placeholder.js     (motorens nødløsning: definerer KG.ART og KG.UI med simple figurer)
src/art/art.js             (grafikken: overskriver KG.ART)
src/art/ui.js              (grafikken: overskriver KG.UI)
src/data/parts.js  src/data/cards.js  src/data/crops.js  src/data/areas.js  src/data/shop.js
src/state.js  src/sim/time.js  src/sim/rules.js  src/sim/events.js
src/engine/iso.js  src/engine/render.js  src/engine/input.js
src/screens/*.js  src/tutorial.js  src/main.js
```

Hvis `art.js` eller `ui.js` mangler, skal spillet stadig køre med placeholder.

## KG.ART (grafikken leverer, motoren bruger)

Alt er vektor. Funktionerne returnerer en hel SVG som tekst. Motoren laver den om til et billede, gemmer det i en cache efter nøgle og skala, og tegner det på canvas. Grafikken tegner aldrig selv på canvas i `art.js`.

```js
KG.ART.sprite(name, params) -> { svg, w, h, ax, ay }
```

* `svg`: komplet `<svg xmlns=... viewBox=... width=w height=h>`.
* `w`, `h`: størrelse i enheder, hvor en kortflise er 64 bred og 32 høj (målestok K = 1, som `setup(..., tw=64)` i vlib).
* `ax`, `ay`: ankerpunktet inde i billedet. Ankeret placeres i skærmpunktet `iso(gx, gy)`. For ting på jorden er ankeret roden (hvor tingen står). For marker er ankeret markens øverste hjørne, altså `iso(gx, gy)` for marken med hjørne i (gx, gy).
* Samme navn og params skal altid give samme billede (brug `seed` til tilfældighed).

Navne, motoren har brug for (grafikken må gerne lave flere):

| Navn | Params | Bemærkning |
| --- | --- | --- |
| `plot` | `{w, d, soil}` | Tom mark, w x d fliser. `soil` 0 til 1. Under 0.4 er jorden grå og træt. |
| `crop` | `{crop, stage, sick, seed}` | `crop`: `kloever`, `korn`, `kartoffel`, `kaal`, `blomst`, `spire`. `stage` 0 til 3 (0 = frø i jorden, 1 = spire, 2 = halvvoksen, 3 = klar). Tegnes pr. celle på 0.5 x 0.5 flise. |
| `tree` | `{kind, fruit, blossom, snow, seed}` | `kind`: `aeble`, `aeble2`, `skov`, `skov2` |
| `pine`, `bush`, `rose` | `{seed, snow, sick}` | |
| `house`, `barn` | `{snow, lit}` | Bindingsværkshus 3.4 x 1.8 fliser og rød lade 2.2 x 2.5 fliser. Anker i bygningens hjørne (gx, gy). |
| `beehive`, `haybale`, `compost`, `seedbag`, `log`, `insect_hotel`, `stall`, `snowman`, `mushroom` | `{}` | |
| `cow`, `hen` | `{flip, seed, col}` | |
| `bee`, `butterfly`, `ladybug` | `{flip}` | Anker i midten. Motoren lægger selv højde på. |
| `farmer` | `{look, nisse, wave, flip}` | `look` er en ordbog som i vlib: `skin, hair, shirt, pants, boots, hat, style, iris` og evt. `hatcol`. |
| `otto` | `{hat}` | Ormen Otto i stort format. Anker ved jorden. |
| `icon` | `{kind}` | Rene ikoner til knapper: `play, pause, speaker, map, home, shop, check, close, dice, star, lock, book, back, next, sell, seed, harvest, hand` |
| `item` | `{kind}` | Små billeder af varer og høst: `kloever, korn, kartoffel, kaal, blomst, coin, kloeverblad, regnorm, aeble, honning` |

Baggrunde:

```js
KG.ART.bg(name) -> URL (fx 'assets/bg/start_a.jpg') eller null
```

Navne: `start_a` (gården om morgenen, uden logo, knapper og figur), `kort` (gårdskortet uden skilte og tal), `lade` (ladevæggen bag figurbyggeren), `jord` og `jord_sne` (græs uden ting, kan gentages som tapet bag markerne). Billederne er 1920x1080.

## KG.UI (grafikken leverer, motoren bruger)

Tegner på et canvas, der allerede er sat op i logiske 1920x1080. Alle mål er logiske pixels. Funktionerne returnerer intet, undtagen `measure`.

```js
KG.UI.text(ctx, x, y, s, size, {fill, stroke, sw, anchor:'center'|'left'|'right', weight})
KG.UI.button(ctx, x, y, r, icon, {gold=true, pressed=false, disabled=false})   // rund knap med ikon
KG.UI.pill(ctx, x, y, w, h, {gold, pressed})                                   // aflang knap uden tekst (motoren skriver teksten)
KG.UI.counter(ctx, x, y, kind:'coin'|'kloever', txt, w=236)                    // tæller øverst til venstre
KG.UI.sign(ctx, x, y, txt, size=40, {rope=true})                               // træskilt
KG.UI.bubble(ctx, x, y, w, h, lines, {tail:[x,y], size=34})                    // taleboble
KG.UI.timer(ctx, x, y, txt)                                                   // lille ur over en mark
KG.UI.ready(ctx, x, y, kind)                                                  // boble der viser, at noget kan høstes (kind = item-navn)
KG.UI.warn(ctx, x, y, r=30)                                                   // advarsel !
KG.UI.wormbar(ctx, x, y, frac, w=170)                                         // ormemåleren
KG.UI.ribbon(ctx, x, y, txt, size=38)
KG.UI.badge(ctx, x, y, n, r=34)
KG.UI.logo(ctx, x, y, size=150)                                               // "Kløvergården"
KG.UI.panel(ctx, x, y, w, h, {dark=false})                                    // cremefarvet kort / mørk træplade
KG.UI.card(ctx, x, y, w, h, {selected=false, green=false})                    // valgkort (figurbygger, quiz)
KG.UI.swatch(ctx, x, y, r, color, {selected})                                 // farveprik
KG.UI.hand(ctx, x, y, k=1, t)                                                 // peg-hånd, t = tid i sekunder til animation
KG.UI.lock(ctx, x, y, r)
KG.UI.measure(ctx, s, size, weight) -> bredde
```

Ikoner inde i knapper tegnes med `KG.ART.sprite('icon', {kind})`. Til det har `ui.js` brug for et billede. Motoren stiller derfor `KG.img(name, params, scale) -> HTMLImageElement|null` til rådighed i `core.js` (null, mens billedet indlæses). UI må kalde den.

## KG.PARTS (grafikken leverer i src/data/parts.js)

Figurbyggeren er generisk. Motoren viser faner og valg ud fra tabellen:

```js
KG.PARTS = {
  tabs: [
    { id:'hud', icon:'hud', options:[ {id:'h1', patch:{ skin:['#ffe0c4','#f4b890'] }}, ... ] },
    { id:'haar', icon:'haar', options:[...], colors:[ {id:'c1', patch:{hair:'#1e1612'}}, ... ] },
    { id:'hat', ... }, { id:'troeje', ... }, { id:'overalls', ... }, { id:'stoevler', ... },
    { id:'outfit', icon:'stjerne', options:[ {id:'biavler', patch:{...}, shop:'biavler'}, ... ] }
  ],
  defaults: { hud:'h2', haar:'kroeller', haarfarve:'c3', hat:'ingen', troeje:'...', overalls:'...', stoevler:'...', outfit:null },
  look(sel) -> look-ordbog til KG.ART.sprite('farmer', {look})
  tabIcon(id) -> {name, params} til en lille tegning på fanen
  optionPreview(tabId, optionId, sel) -> {name, params} til billedet på valgkortet (fx hovedet med netop den frisure)
}
```

`options[].shop` betyder, at valget først kan bruges, når varen med det id er købt i butikken.
Fanen `stjerne` (særlige outfits) bruger samme mekanik.

## KG.CARDS (grafikken leverer i src/data/cards.js)

Vidste du-kort. Tre billedsvar, ét rigtigt. Forkert svar koster intet. Rigtigt svar giver kløverblade.

```js
KG.CARDS = [
  { id:'kloever', trigger:'oevebane6', q:'Hvad gør kløver godt for?', say:'tekst der læses op',
    svar:[ {t:'Jorden', art:{name:'item', params:{kind:'regnorm'}}}, {...}, {...} ], rigtig:0,
    fakta:'Kløver samler kvælstof fra luften og gemmer det i jorden.', kilde:'Landbrugsavisen', blade:3 },
  ...
]
```

`trigger` er et id, som motoren sender, når noget sker: `oevebane6`, `aabn_frugthaven`, `aabn_skovkanten`, `foerste_blomsterstribe`, `traet_jord`, `foerste_kloever`, `foerste_salg`, `butik`.
Brug kun fakta, der står som tjekket i `spillene-overblik.md` under Kløvergården, eller som du selv tjekker og skriver kilden på.

## Spillets forløb (motoren bygger)

1. Indlæsning (logo, Fredoka indlæst, billeder i cache).
2. Startskærm A: baggrund `start_a`, logo, bånd "Økologisk landbrug", landmanden vinker (spillerens egen, når den findes), stor afspilknap, bogknap (Vidste du-bogen), højttaler, og en tæller med spillerens egne m² blomster.
3. Første gang: Design din landmand (startskærm C): faner med ikoner, valgkort, farveprikker, terning, navn til figur og gård med forslag klar (Alma og Kløvergården) og et lille skærmtastatur. Afspilknap går videre.
4. Øvebanen med Ormen Otto i seks trin (se `claude/kloevergaarden-motor.md`). Sekunder i stedet for minutter.
5. Gårdskortet (startskærm B): Marken åben, Frugthaven og Skovkanten låst med pris i mønter og kløverblade, søen låst i tåge.
6. Marken: fire marker og en blomsterstribe. Rigtige tider. Sædskifte, kløverregel, ormemåler, ur over marken, høstboble, gårdbutik (sælg høst), butik (frø, tøj, ting).
7. Kommer man tilbage, går afspilknappen direkte til gården.

## Skift

* Motoren (Fable), 29/11: sådan læser motoren KG.UI, hvor aftalen ikke siger noget. Placeholderen i `src/art/placeholder.js` gør præcis sådan. Passer det ikke med `ui.js`, så skriv det her, så retter motoren sine kald.
  * `text`: y er tekstens lodrette midte (`textBaseline = 'middle'`).
  * Midtpunkt i (x, y): `button`, `sign` (skiltets plade), `timer`, `ready` (boblens midte, spidsen peger ned), `warn`, `wormbar`, `ribbon`, `badge`, `logo`, `swatch`, `lock`.
  * Øverste venstre hjørne i (x, y): `pill`, `counter`, `panel`, `card`, `bubble`.
  * `hand`: (x, y) er fingerspidsen. `bubble`: `lines` er en liste af tekstlinjer, `tail` er et punkt i skærmkoordinater.
  * `KG.img(name, params, scale)`: `scale` er logiske pixels pr. enhed i spritens w og h (kortflise 64 enheder). Svaret er et lærred eller billede, der kan gives til `ctx.drawImage`, med felterne `lw`, `lh` (logisk størrelse) og `lax`, `lay` (anker). Tegn det med `ctx.drawImage(im, x - im.lax, y - im.lay, im.lw, im.lh)`, eller brug `KG.put(ctx, name, params, x, y, scale)`.
  * Motoren bruger kun de navne, der står i tabellen ovenfor, plus det, `KG.PARTS.tabIcon` og `optionPreview` selv peger på. Tøj i butikken vises med `farmer` og det look, som `KG.PARTS` giver for valget med `shop: id`.
  * Motoren læser `KG.ART.ladeSpot` (hvor fødderne står på podiet i `lade.jpg`), hvis den findes. Skiltenes pladser på kortet står i `src/data/areas.js` og passer med `KG.ART.mapSpots`.
  * Afgrøden `korn` hedder Hvede i spillets tekster.

## Ændring 30/11 (v0.4, bredformat)

* Lærredet er ikke længere fast 1920x1080. Højden er 1080, og bredden følger skærmen fra 1920 til 2400 (`KG.LW`). Skærme med `wide: true` (gården) tegnes i hele bredden. De andre skærme og alle lag tegnes i 1920x1080 og centreres. `KG.EL` og `KG.ER` er venstre og højre kant i deres koordinater. Baggrunde spejles ud i siderne.
* Nye sprites i `art.js`: `crop` med `jordbaer`, varer `jordbaer`, `regnsky`, `kasse` og `bog`, ikoner `gave` og `opgave`, og `coop` (hønsehus).
* Afgrøderne på en mark tegnes samlet som ét billede pr. mark (`R.plotItems` og `drawCrops` i `render.js`). De svajer ikke længere.
