# Kløvergården: grafikken

Grafikken ejer `assets/`, `src/art/art.js`, `src/art/ui.js`, `src/data/parts.js`, `src/data/cards.js` og denne mappe. Se `KONTRAKT.md`.

Stilen er glat, malet vektor i isometri 2:1 som moodboardet: farveforløb, bløde skygger, runde figurer og Fredoka. Alt tegnes i kode. Der er ingen billedfiler til figurer, kun SVG, som `art.js` laver ved kørsel.

## Værktøjer

| Fil | Hvad |
| --- | --- |
| `scenes.cjs` | Bygger baggrundene i `assets/bg/` ud fra de samme sprites som spillet. `node tools/art/scenes.cjs` (alle) eller `node tools/art/scenes.cjs kort lade`. Renderer med Playwright og gemmer JPG i kvalitet 85. |
| `contact.cjs` | Kontaktark med alle sprites, deres ramme (viewBox) og anker (rødt kryds). `node tools/art/contact.cjs /home/claude/kg-art-shots/contact.png [filter] [skala]` |
| `ingame.cjs` | Skærmbilleder inde i spillet: start, figurbygger, kort, Marken og et Vidste du-kort. `node tools/art/ingame.cjs /home/claude/kg-art-shots/ingame [jul]` |

Grundlaget `vlib.py` og `vscenes.py` fra projektdokumentet kunne ikke hentes i denne session. `art.js` er derfor tegnet direkte efter moodboard-billederne i `img/kloever-*.jpg`, og baggrundene bygges i Node med `art.js` i stedet for Python, så spil og baggrunde altid ligner hinanden.

## Baggrunde (1920x1080)

| Navn | Indhold | Størrelse |
| --- | --- | --- |
| `start_a.jpg` | Gården om morgenen. Uden logo, knapper, tæller og landmand. Venstre forreste del er rolig græs. | ca. 245 KB |
| `start_a_jul.jpg` | Samme med sne, lyskæder, juletræ og snemand. | ca. 220 KB |
| `kort.jpg` | Gårdskortet uden skilte, tal, lås og tåge. | ca. 236 KB |
| `kort_jul.jpg` | Samme med sne og frossen sø. | ca. 213 KB |
| `lade.jpg` | Rød ladevæg, hvid bjælke, halmgulv, lys bag figuren. Intet podie (motoren tegner det). | ca. 133 KB |
| `jord.jpg`, `jord_sne.jpg` | Græs og sne uden ting. Kan gentages som tapet (kanterne passer sammen). | ca. 104 og 79 KB |

`KG.ART.bg(name)` giver stien. Når `KG.XMAS` er sandt, giver `start_a` og `kort` julevarianten, og `jord` giver `jord_sne`.

### Positioner på skærmen

Områderne på gårdskortet (midten af området, der hvor skiltet hører til). Samme tal som `KG.AREAS[].kort` i `src/data/areas.js`, og de ligger også i `KG.ART.mapSpots`:

| Område | x | y |
| --- | --- | --- |
| Marken | 610 | 470 |
| Frugthaven | 1555 | 495 |
| Skovkanten | 1132 | 742 |
| Søen | 570 | 760 |

Gården (stuehus og lade) står øverst i midten, cirka x 770 til 1230, y 120 til 440.

Startskærm A: landmanden står bedst nederst til venstre (x 0 til 640). Logoet står godt omkring (700, 190). Gården fylder x 500 til 1920, y 160 til 900. Ligger i `KG.ART.startSpots`.

Laden: lyset bag figuren peger på (330, 520). Podiet står i motoren ved (330, 900). `KG.ART.ladeSpot = [330, 900]`.

## Sprites (`KG.ART.sprite(name, params)`)

Alle navne fra kontrakten findes. Målestok: en kortflise er 64 bred og 32 høj. Hver SVG har sin egen viewBox med plads til skygge, og id'er er unikke pr. sprite (præfiks ud fra navn og params). Samme navn og params giver altid samme tekst.

* `plot {w, d, soil, snow}`: ankeret er markens øverste hjørne `iso(0,0)`. Markens top ligger i ankerets højde, kanten går 8 enheder ned. Under 0.4 er jorden grå med revner.
* `crop {crop, stage, sick, seed}`: ankeret er cellens midte på jorden. `kloever`, `korn`, `kartoffel`, `kaal`, `blomst`, `spire`. Syg hvede er gråhvid (goldfodsyge).
* `tree {kind: aeble|aeble2|skov|skov2, fruit, blossom, snow, seed, flip}`, `pine {seed, snow, lights}`, `bush {seed, snow, sick}`, `rose {seed, snow, sick}` (syg rose har meldug).
* `house {snow, lit, lights}` 3.4 x 1.8 fliser og `barn {snow, lit, lights}` 2.2 x 2.5 fliser. Ankeret er bygningens hjørne `(gx, gy)`. Lyskæder kommer af sig selv ved `snow` og `lit`.
* `beehive`, `haybale`, `compost`, `seedbag`, `log`, `insect_hotel`, `stall`, `snowman`, `mushroom`.
* `cow {flip, seed, col: sort|brun|jersey}`, `hen {flip, col: brun|hvid|sort}`, `bee`, `butterfly {col}`, `ladybug` (de tre sidste med anker i midten).
* `farmer {look, nisse, wave, flip}`. look: `skin` ([lys, skygge]), `hair`, `style` (kort, fletninger, pufler, langt, kroeller, skaeg), `hat` (ingen, straahat, kasket, sydvest), `hatcol`, `shirt`, `pants`, `boots`, `iris`, `outfit` (biavler, regntoej).
* `otto {hat}`: `hat` kan være `true` (stråhat), `'straahat'`, `'kasket'`, `'sydvest'` eller `'nisse'`.
* `icon {kind}`: play, pause, speaker, mute, map, home, shop, check, close, dice, star, lock, book, back, next, sell, seed, harvest, hand, kloever, coin, plus, rotate, worm, sun. Kassen er 80 enheder med midten som anker. Fingerspidsen på `hand` sidder 33.7 enheder over midten.
* `item {kind}`: kloever, korn, kartoffel, kaal, blomst, coin, kloeverblad, regnorm, aeble, honning, aeg, maelk, regntoej, biavler, kompost. Kassen er 64 enheder med midten som anker.

Ekstra, som motoren må bruge: `farmer_head {look, nisse}` (brystbillede, anker nederst i midten), `boots {col}`, `shirt {col}`, `overalls {col}`, `tab {kind: hud|haar|hat|troeje|overalls|stoevler|stjerne}`, `fence {len, dir: x|y, snow}`, `vine {seed, white, grapes}`, `birdhouse`, `pond {w, d, snow}`.

## KG.UI

Alle funktioner fra kontrakten findes med de samme koordinater som placeholderen: `pill`, `counter`, `bubble`, `panel` og `card` tager øverste venstre hjørne, resten tager midten. Faste baggrunde tegnes én gang i små lærreder i skærmens opløsning og genbruges. Der bruges ingen `filter` eller `shadowBlur`. Ekstra: `KG.UI.podium(ctx, x, y, rx)` tegner træpodiet til figurbyggeren (midten af toppen), og `KG.UI.clearCache()`.

## Vidste du-kort og kilder

| Kort | Trigger | Fakta | Kilde |
| --- | --- | --- | --- |
| kloever | oevebane6 | Kløver henter kvælstof fra luften | Landbrugsavisen, lex.dk (økologisk landbrug) |
| kloever_efter | foerste_kloever | Kløvergræs kan give 100 til 150 kg kvælstof pr. hektar | Landbrugsavisen |
| saedskifte | traet_jord | Hvede efter hvede giver goldfodsyge | lex.dk, SEGES |
| blomsterstribe | foerste_blomsterstribe | 70 procent flere naturlige fjender | Københavns Universitet |
| aebler | aabn_frugthaven | Æbler skal have blomsterstøv fra en anden sort, bierne bærer det | Penn State Extension (extension.psu.edu, "Orchard Pollination"), Department of Primary Industries and Regional Development, Western Australia (agric.wa.gov.au, "Recommendations for successful apple pollination") |
| roser | aabn_frugthaven | Roser får meldug før vinen | wein.plus |
| koeer | aabn_skovkanten | Økologiske køer på græs mindst 150 dage | Landbrugsavisen |
| doedt_ved | aabn_skovkanten | Truede insekter og svampe lever af dødt ved | Naturstyrelsen |
| oekologi | butik | Ingen kunstgødning og syntetiske sprøjtemidler | lex.dk, "økologisk landbrug" |
| bier | foerste_salg | Bier flytter blomsterstøv | Penn State Extension |

De første fire og koeer, doedt_ved og roser er fakta fra PixelLearning-siden om Kløvergården. Æbler, økologi og bier er tjekket med websøgning 29. nov. 2026.

## Billedbog v3 (30. november 2026)

`src/art/billedbog.js` lægges oven på `art.js` (i `index.html`, `scenes.cjs` og `contact.cjs`).

* Landmanden er tegnet om som malet 2D: ternet skjorte, denim med syninger, fingre, fregner på lys hud. Alle figurbyggerens valg virker: fem hudfarver, seks frisurer (krøller, kort, fletninger, pufler, langt, skæg), otte hårfarver, hatte (ingen, stråhat, kasket, sydvest, nissehue), trøje, overalls, støvler, biavlerdragt og regntøj. `KG.ART.figur(look, {wave, nisse, flip, head})` giver selve tegningen.
* Alle tegninger får en sort streg rundt om (`feMorphology` på tegningens omrids). Figuren har en tyndere streg (0,7 enheder) end resten (1,2 enheder). Ikoner, faner og varer har ingen streg, så knapperne er skarpe.
* Baggrundene i `assets/bg/` er bygget om med stregen.
