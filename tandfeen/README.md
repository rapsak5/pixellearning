# Tandfeen

Pixelspil til mobilen for børn på 3 til 7 år. Tandfeen flyver gennem natten, samler mælketænder og børster bakterier væk. Efter hver bane børster barnet tænder i en lille børsteleg, og fra startskærmen kan man åbne et børsteur til to minutters rigtig tandbørstning derhjemme.

Ren canvas, intet build-trin, ingen server. Skal ligge på `pixellearning.dk/tandfeen/`. Bygget på Odder-motoren v1.1.

Status v1.1 (3/12 2026): forældrelås tilføjet. v1.0 (3/12 2026): hele spillet er bygget. Motor, regler og test af Fable, grafik, replikker, quiz og Vidste du af Opus efter `KONTRAKT.md`. 101 replikker læses op af Isabella (`lyd/`, se `lyd/LYDMANUS.md`). Testet i hovedløs Chrome: robotten klarer alle 9 baner med 27 af 27 stjerner, en passiv spiller gennemfører alle 9, test_flow 89 tjek og test_stemme er grønne. Ikke testet: rigtige telefoner, iPhone og Safari, børn.

## Hvad er bygget

* Startskærm med stor afspilknap, børsteur-knap og lydknap. Profilkort, når telefonen har en spiller. NY kræver, at den røde knap holdes nede i 1,5 sek. Et kort tryk sletter intet.
* Vælg din tandfe: fire feer med faste navne, der læses op. Barnet kan skrive et navn (læses aldrig op).
* Kort over tre verdener og ni baner, der låses op i rækkefølge.
* Banerne: feen flyver selv mod højre i tre højder. Swipe flytter én højde. Mælketænder giver point. Tandbørster og tandpasta fylder børstemåleren (4 hak). Fuld måler giver BØRST: et tap fejer alle farer foran feen væk.
* Farer: bakterier, slik og sodavandsbobler (stille, gyngende, drivende og stænger fra top eller bund). Tre hjerter, ingen game over, PRØV IGEN fra sidste checkpoint. Efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle.
* Quizboble i hver bane med 2 eller 3 billedsvar og oplæsning. Rigtigt svar giver et hjerte, forkert koster intet.
* Bane 1 er øvebanen i trin. Bane 6 og 9 slutter med en nem boss uden vold (Kæmpebakterien skrumper, Slottets port åbnes).
* Børsteleg efter hver bane: en klat tandpasta, så fire kvarter a 6 strøg. Kan ikke fejles. Feen hjælper selv, hvis barnet går i stå.
* Stjerner (gennemført, mission, højst ét hjerte mistet), resultat og Vidste du.
* Børsteur: 2 minutter, 30 sek. pr. kvarter, stor nedtælling, melodi i kode, oplæsning ved hvert skift, pause og hjem. Holder skærmen tændt, hvor browseren tillader det.
* Tandalbum med et klistermærke pr. bane og et for børsteuret (i stedet for odderens butik).
* Juleudgave i december eller med `?jul=1`: sne og nissehue.
* Hvidmærket: `kunde.js` er eneste sted med kundenavn, logo og knapfarver. Standard er ingen kunde.
* Forældrelås (v1.1, `src/laas.js`): se afsnittet nedenfor.

## Forældrelås (v1.1, 3/12 2026)

En blød lås til hjemmebrug. Fra som standard, så spillet virker frit i venteværelset.

* **Forældreknappen** (hængelås øverst til venstre på startskærmen og på sove-skærmen): hold den nede i 2 sek., løs et regnestykke (fx 7 x 8), og skriv pinkoden. Første gang vælges en pinkode på 4 cifre (skrives to gange). Glemt pinkode: et sværere regnestykke (fx 14 x 7 + 23) nulstiller koden.
* **Indstillinger:** lås til eller fra, spilletid efter børstning (10, 15 eller 20 min), låst bagefter (1, 2 eller 4 timer), GIV SPILLETID NU og SKIFT KODE.
* **Med lås til:** spillet starter med børsteuret. Efter 2 minutters børstning åbner spillet, og et timeglas tæller spilletiden ned. Når tiden er gået, gør barnet banen færdig (børsteleg og resultat), og så kommer skærmen Tandfeen sover: feen sover, og en bjælke går fra månen mod solen. Når solen er fremme, er feen vågen, og en stor knap går til børsteuret. Alt for barnet er billeder og oplæsning.
* Pinkoden låser altid op (GIV SPILLETID NU).
* Stilles uret tilbage, tæller låsen fra det seneste tidspunkt, spillet har set.
* Gemmes under `tandfeen_laas`, så Ny spiller ikke sletter låsen. Kan omgås ved at rydde browseren eller bruge privat vindue. Spillet kan ikke se, om barnet børster.
* Kobler sig på motoren med to kroge i `core.js`: `OD.gate(skærm, fra)` kan stoppe et skærmskift, og `OD.onTick(dt)` holder øje med tiden.
* 6 nye replikker med Isabella (tf102 til tf107).

## Filer

| Fil | Indhold |
| --- | --- |
| `index.html` | Skallen. Indlæser scriptfilerne i rækkefølge og kalder `OD.boot()` |
| `kunde.js` | Kunde: navn, logo, farver. Standard ingen |
| `src/core.js` | Lærred, font, ikoner, knapper, gem (`tandfeen_v1`), lyd, oplæsning, input, skærmskift |
| `src/pladsholder.js` | Spriteregister, temaer, scener, munden og alle pladsholdere |
| `src/indhold.js` | ALLE tekster og replikker (Opus) |
| `src/replikker.js` | Finder alt, der læses op, i indholdet |
| `src/patterns.js` | Mønstersprog, faretyper, puljer, `spaceOut()` og banebygger |
| `src/levels.js` | De ni baner som data og sværhedskurven |
| `src/engine.js` | Baneafvikleren: ting, fangbokse, BØRST, missioner, boss, checkpoints, HUD, quiz, resultat |
| `src/tutorial.js` | Øvebanens script |
| `src/borste.js` | Børsteleg og børsteur |
| `src/screens.js` | Startskærm, vælg fe, kort, album, slutskærm og testkrogene `window.__tand` |
| `src/art.js`, `src/art2.js`, `src/worlds/w1.js` til `w3.js` | Den rigtige grafik (Opus). Tomme indtil videre |
| `src/stemme.js`, `src/stemme-klip.js`, `lyd/` | Oplæsning med Isabellas lydfiler |
| `KONTRAKT.md` | Aftalen mellem motor og grafik/indhold |
| `SPOERGSMAAL.md` | Spørgsmål til kunden og til motoren |

Alt hænger på `window.OD`. Kunst tegnes i 320x180 og skaleres op. UI tegnes i 640x360. Højderne er `OD.LY = [58, 92, 126]`, feen står ved x = 92.

## Baner og sværhedskurve

| Bane | Navn | Fart | Mission | Robot, sek. |
| --- | --- | --- | --- | --- |
| 1 | Badeværelset | 44 | Øvebane i trin | 67 |
| 2 | Børneværelset | 44 til 50 | Saml 60% af tænderne | 129 |
| 3 | Over tagene | 46 til 52 | Børst 6 farer væk | 122 |
| 4 | Gaden | 48 til 56 | Saml 65% | 129 |
| 5 | Parken | 48 til 58 | Befri 60% af de klistrede tænder | 126 |
| 6 | Havnen | 50 til 58 | Saml 65%. Boss: 6 børster eller pasta | 120 |
| 7 | Slikskoven | 50 til 60 | Befri 60% | 123 |
| 8 | Sodavandssøen | 52 til 62 | Børst 10 farer væk | 125 |
| 9 | Tandslottet | 52 til 64 | Saml 65%. Boss: 6 nøgler | 133 |

`spaceOut()` sikrer, at der altid er en fri højde, og at den kan nås med ét swipe ad gangen med 0,8 sek. til hvert skift. Banerne er ens hver gang (seed).

## Test

```
cd tandfeen
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_stemme.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_laas.cjs
node tools/replikker.cjs
```

* `test_play.cjs`: en robot spiller alle ni baner og børstelegen hurtigere end realtid. Kræver mindst 2 stjerner pr. bane, banetid 85 til 160 sek. og børsteleg under 30 sek. `ONLY=2,5` vælger baner, `BOT=none` er en passiv spiller, der heller ikke rører børstelegen (intet må gå i stå), `VERBOSE=1`, `JUL=1`.
* `test_flow.cjs`: 89 tjek med rigtige berøringer på tværs og på højkant: startskærm, vælg fe, tastatur, kort, øvebane, ét swipe én højde, pause, quiz, BØRST, børsteleg, album, prøv igen, slutskærm, jul, profilkort med hold for ny spiller, børsteur med `?fart=30` og kundefilen.
* `test_stemme.cjs`: alle replikker har lydfil, alle filer bruges, og en fil kan spilles. Fejler, indtil lydfilerne er lavet.
* `test_laas.cjs`: 54 tjek af forældrelåsen med rigtige berøringer: fra som standard, hold og regnestykke, vælg pinkode, lås til, start med børsteuret, børsteuret åbner, timeglas, tiden løber ud på kortet og midt i en bane, Tandfeen sover, uret stillet tilbage, intervallet udløber, pinkoden låser op, glemt kode, Ny spiller sletter ikke låsen, lås fra. Uret skrues frem med `__tand.laas.skru(ms)`.
* `replikker.cjs`: skriver alle unikke oplæsningslinjer til `tools/replikker.json` (lige nu 100) og advarer om tal og tankestreger.

Testene starter selv en webserver i mappen og gemmer skærmbilleder i `tools/shots/` (skal ikke i git).

Resultat 3/12 2026: test_play 9 af 9 baner, 27 af 27 stjerner, 0 hjerter mistet. Passiv spiller gennemfører alle 9 baner (12 stjerner) og børstelegen på 36 sek. med feens hjælp. test_flow 89 af 89. test_stemme fejler som ventet på manglende lydfiler.

Adresseparametre: `?jul=1` og `?jul=0`, `?fart=N` (børsteuret N gange hurtigere), `?leg=0` (spring børstelegen over).

Testkroge i `window.__tand`: `start(n)`, `manual(true)`, `step(dt)`, `render()`, `ahead()`, `lane(d)`, `brush()`, `answer(i)`, `closeQuiz()`, `mission()`, `build(n)`, `leg`, `legTap()`, `ur`, `urStart()`, `todo`, `sagt`, `replikker()`.

## Kendte mangler

* Fakta har kilder i `src/indhold.js`. Åbne spørgsmål til kunden står i `SPOERGSMAAL.md`.
* Ikke prøvet på en rigtig telefon eller af børn. Fart og antal strøg er et bud.
* Ingen ikonfiler eller delebillede endnu.
