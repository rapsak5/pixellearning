# Tandfeen

Pixelspil til mobilen for børn på 3 til 7 år. Tandfeen flyver gennem natten, samler mælketænder og børster bakterier væk. Efter hver bane børster barnet tænder i en lille børsteleg, og fra startskærmen kan man åbne et børsteur til to minutters rigtig tandbørstning derhjemme.

Ren canvas og intet build-trin. Serveren til den fælles topscorerliste er valgfri (se afsnittet Server). Skal ligge på `pixellearning.dk/tandfeen/`. Bygget på Odder-motoren v1.1.

Status v1.4 (8/12 2026): sværhedsgraden i tre trin og en madpakkebane. Bane 1 til 3 er uændrede og relativt nemme. Bane 4 til 6 er noget sværere. Bane 7 til 9 er meget svære, til store børn og voksne. Parken (bane 5) er madpakkebanen med figenstænger, søde kiks og stabler af kiks, og de kommer igen i Tandslottet (bane 9). Se afsnittet Baner og sværhedskurve. Alle ni baner er åbne fra start. Ingen nye replikker. v1.3 (4/12 2026): tempoet sat gevaldigt op. Farten er 74 til 132 pixels/sek (før 44 til 64), mindre luft mellem mønstrene, flere og svære bølger, nye svære mønstre (slalom, tunnel, regn af farer), farer der driver hurtigere, og bosserne skal have 8 i stedet for 6. Banerne tager 80 til 105 sek. Kaspers ønske: sværere, hurtigere og mere upbeat. v1.2 (4/12 2026): kundens banner på startskærmen og server til fælles topscorerliste og fælles tal (valgfri, se Server). v1.1 (3/12 2026): forældrelås tilføjet. v1.0 (3/12 2026): hele spillet er bygget. Motor, regler og test af Fable, grafik, replikker, quiz og Vidste du af Opus efter `KONTRAKT.md`. 101 replikker læses op af Isabella (`lyd/`, se `lyd/LYDMANUS.md`). Testet i hovedløs Chrome: robotten klarer alle 9 baner med 27 af 27 stjerner, en passiv spiller gennemfører alle 9, test_flow 89 tjek og test_stemme er grønne. Ikke testet: rigtige telefoner, iPhone og Safari, børn.

## Hvad er bygget

* Startskærm med stor afspilknap, børsteur-knap og lydknap. Profilkort, når telefonen har en spiller. NY kræver, at den røde knap holdes nede i 1,5 sek. Et kort tryk sletter intet.
* Vælg din tandfe: fire feer med faste navne, der læses op. Barnet kan skrive et navn (læses aldrig op).
* Kort over tre verdener og ni baner. Fra v1.4 er alle baner åbne fra start, så man kan hoppe frit mellem dem (Kaspers ønske 8/12). `laasBaner: true` i `kunde.js` låser dem i rækkefølge igen.
* Banerne: feen flyver selv mod højre i tre højder. Swipe flytter én højde. Mælketænder giver point. Tandbørster og tandpasta fylder børstemåleren (4 hak). Fuld måler giver BØRST: et tap fejer alle farer foran feen væk.
* Farer: bakterier, slik og sodavandsbobler (stille, gyngende, drivende og stænger fra top eller bund). Tre hjerter, ingen game over, PRØV IGEN fra sidste checkpoint. Efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle.
* Quizboble i hver bane med 2 eller 3 billedsvar og oplæsning. Rigtigt svar giver et hjerte, forkert koster intet.
* Bane 1 er øvebanen i trin. Bane 6 og 9 slutter med en nem boss uden vold (Kæmpebakterien skrumper, Slottets port åbnes).
* Børsteleg efter hver bane: en klat tandpasta, så fire kvarter a 6 strøg. Kan ikke fejles. Feen hjælper selv, hvis barnet går i stå.
* Stjerner (gennemført, mission, højst ét hjerte mistet), resultat og Vidste du.
* Børsteur: 2 minutter, 30 sek. pr. kvarter, stor nedtælling, melodi i kode, oplæsning ved hvert skift, pause og hjem. Holder skærmen tændt, hvor browseren tillader det.
* Tandalbum med et klistermærke pr. bane og et for børsteuret (i stedet for odderens butik).
* Juleudgave i december eller med `?jul=1`: sne og nissehue.
* Hvidmærket: `kunde.js` er eneste sted med kundenavn, logo og knapfarver. Standard er ingen kunde. Fra v1.2 (4/12 2026) vises kunden i et navy banner med guldkant under titlen: logoet (et billede, op til 52 pixels højt) og navnet på to linjer, som på slide 6 i pitchdecket. Testet med et eksempellogo i `tools/eksempel-logo.png` og med AI Workshops logo. Ikke testet med en rigtig kundes logo.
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

## Server (fælles topscorerliste og det fælles tal)

Valgfri. Uden `scores` i `kunde.js` laver spillet ingen netværkskald og er præcis som før. Med `scores` sat starter spillet et løb på serveren, når en bane starter, afslutter det ved resultatskærmen og viser det fælles tal (alle mælketænder, alle børn har samlet) som ikon og tal på startskærmen. Tallet vises kun, når serveren har svaret. Netværksfejl stopper aldrig spillet, og et resultat, der ikke kunne sendes, sendes næste gang. Der er ingen topliste-skærm i spillet endnu.

Koden ligger i `server/` (Cloudflare Worker med D1): `worker.js`, `wrangler.toml` og `schema.sql`. Klienten er `src/scores.js`.

| Endepunkt | Indhold |
| --- | --- |
| `POST /run/start` | `{pid, level}` giver `{ok, run}` |
| `POST /run/finish` | `{pid, run, score, taender, stars, name, fig}` giver `{ok, best, score, total, name}` |
| `GET /top?level=<bane>&n=10&me=<pid>` | Topliste for en bane. Uden `level`: samlet liste |
| `GET /total` | `{total}`: alle mælketænder, alle børn har samlet |
| `GET /` | `{ok, name, db}`. `db` er `false`, hvis `schema.sql` ikke er kørt |

Point kommer kun ind gennem et løb, som serveren selv har startet og taget tid på. Serveren afviser løb, der er hurtigere end 80% af banens varighed (minus 4 sek.), og løb med flere point eller flere mælketænder end banen kan give. Grænserne står i `LIMITS` i `worker.js` og regnes ud med `node tools/limits.mjs`. Ændres banerne i `src/levels.js`, skal `limits.mjs` køres igen og `LIMITS` rettes.

Navne er valgfrie (2 til 12 tegn), filtreres for grimme ord på dansk og engelsk og læses aldrig op. Spillet sender kun det navn, barnet allerede har skrevet. Et navn, der ikke kan bruges, gemmes ikke, men løbet tæller stadig. Det eneste andet, der sendes, er et tilfældigt id lavet på telefonen, banen, point, antal, stjerner og den valgte figur. Id'et og resultater, der venter på at blive sendt, gemmes i browseren under `tandfeen_scores`, og Ny spiller giver et nyt id. IP-adressen gemmes ikke (den bruges kun som en kort nøgle, der skifter hver dag, til at bremse spam). Med secret `ADMIN_TOKEN` kan en spiller skjules fra listen (`POST /admin/hide`), se toppen af `worker.js`.

Grænser pr. bane (`max` point, `antal` mælketænder, `sek` varighed, mindste tid for et godkendt løb):

| Bane | max | antal | sek | mindst |
| --- | --- | --- | --- | --- |
| bad (øvebane, sat i hånden) | 3000 | 40 | 45 | 32 |
| vaerelse | 7200 | 116 | 105 | 80 |
| tage | 5000 | 36 | 100 | 76 |
| gaden | 10400 | 152 | 104 | 79 |
| parken | 15600 | 109 | 99 | 75 |
| havnen | 10100 | 130 | 90 | 68 |
| slikskov | 11100 | 73 | 75 | 56 |
| sodavand | 6900 | 36 | 76 | 56 |
| slot | 10800 | 118 | 82 | 61 |

Robotten ligger under alle grænser (fx bane 2: 104 sek., 92 tænder, 5240 point).

Sådan sættes serveren op (Kasper):

1. Cloudflare > Storage & Databases > D1 > Create. Navn: `tandfeen-scores`. Kopiér databasens id.
2. Åbn databasen > Console, og kør indholdet af `server/schema.sql`.
3. Sæt id'et ind som `database_id` i `server/wrangler.toml` (pladsholderen `UDFYLD-DATABASE-ID`), og push.
4. Cloudflare > Workers & Pages > Create > Continue with GitHub > `rapsak5/pixellearning`. Projektnavn: `tandfeen-scores` (samme som `name` i `wrangler.toml`). Under Advanced settings sættes Path til `/tandfeen/server`. Byggenøglen "julefrokost-scores build token" kan genbruges.
5. Åbn workerens adresse i browseren. Den skal svare `{"ok":true,"name":"tandfeen-scores","db":true}`.
6. Skriv adressen i `kunde.js`: `scores: 'https://tandfeen-scores.<konto>.workers.dev'`, og push.

Test uden Cloudflare: `node tools/test_server.mjs` kører `worker.js` mod en D1-attrap i Node (46 tjek: start, afslut, for hurtigt, for mange point, grimt navn, CORS, toplister, det fælles tal, admin og spam).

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
| `src/laas.js` | Forældrelåsen |
| `src/scores.js` | Den fælles topscorerliste og det fælles tal. Gør intet uden `scores` i `kunde.js` |
| `server/` | Cloudflare Worker med D1 til topscorerlisten (se afsnittet Server) |
| `KONTRAKT.md` | Aftalen mellem motor og grafik/indhold |
| `SPOERGSMAAL.md` | Spørgsmål til kunden og til motoren |

Alt hænger på `window.OD`. Kunst tegnes i 320x180 og skaleres op. UI tegnes i 640x360. Højderne er `OD.LY = [58, 92, 126]`, feen står ved x = 92.

## Baner og sværhedskurve

v1.4 (8/12 2026, Kaspers ønske): tre trin. "Tid til skift" er den tid, `spaceOut()` mindst giver mellem to farer, der hver kræver et højdeskift, ved banens topfart.

| Bane | Navn | Fart (pixels/sek) | Mønstre | Tid til skift | Hjælp efter | Mission |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Badeværelset | 56 | Øvebane i trin | | | Øvebane |
| 2 | Børneværelset | 74 til 90 | lette og mellem | ca. 1,2 sek. | 2 og 4 forsøg | Saml 60% af tænderne |
| 3 | Over tagene | 78 til 94 | lette og mellem | ca. 1,2 sek. | 2 og 4 | Børst 6 farer væk |
| 4 | Gaden | 92 til 112 | mellem og svære | ca. 0,85 sek. | 3 og 5 | Saml 65% |
| 5 | Parken (madpakken) | 96 til 116 | mellem og svære | ca. 0,7 sek. | 3 og 5 | Befri 50% af de klistrede tænder |
| 6 | Havnen | 100 til 122 | mellem og svære | ca. 0,65 sek. | 3 og 5 | Saml 65%. Boss: 10 børster eller pasta |
| 7 | Slikskoven | 118 til 142 | svære og brutale | ca. 0,55 sek. | 4 og 7 | Befri 65% |
| 8 | Sodavandssøen | 124 til 148 | svære og brutale | ca. 0,55 sek. | 4 og 7 | Børst 14 farer væk |
| 9 | Tandslottet | 130 til 156 | svære og brutale | ca. 0,5 sek. | 4 og 7 | Saml 70%. Boss: 12 nøgler |

* Bane 1 til 3 er præcis som i v1.3 (samme data, samme baner).
* Bane 4 til 6: højere fart, flere svære mønstre og zigzag, hvor to af tre højder er spærret. Farerne i Havnen driver 1,3 gange hurtigere.
* Bane 7 til 9: den brutale pulje (`POOLS.brutal` i `patterns.js`), hvor den frie højde skifter hele tiden, kun 2 kolonner luft mellem mønstrene, og farer, der driver 1,4 til 1,5 gange hurtigere. Tandslottet blander alle farer.
* Ingen game over nogen steder. På de svære baner kommer hjælpen bare senere (`hjaelp` pr. bane): hver anden fare udgår efter 4 forsøg samme sted, alle efter 7.
* Madpakken: `figenstang`, `kiks` og barrieren `kiksestabel` i `OD.HAZ`. Sprites i `art.js`. Madkassen står på bænken i Parkens baggrund (`worlds/w2.js`).
* Nye felter pr. bane i `levels.js`: `need`, `hjaelp`, `drift`, og `haz.x/y/z` kan være en liste af typer.

`spaceOut()` sikrer stadig, at der altid er en fri højde, og at den kan nås med ét swipe ad gangen. Banerne er ens hver gang (seed).

Målt med robotten 8/12 2026 (hjerter mistet pr. bane):

| Robot | Bane 2 til 3 | Bane 4 til 6 | Bane 7 til 9 |
| --- | --- | --- | --- |
| Reaktion 0,8 sek. (lille barn) | 0 | 0, men når ikke missionen i Parken | 15, 13 og 36 |
| Reaktion 0,6 sek. | 0 | 0, men når ikke missionen i Parken | 0, 2 og 8 |
| Trappen (0,45, 0,35 og 0,25 sek.) | 0 | 0 | 0, 0 og 1 |
| Passiv spiller (rører ikke skærmen) | 11 og 0 | 29 til 48 | 43 til 96 |

Robotten planlægger perfekt ud fra det, der er på skærmen, så den er dygtigere end et menneske med samme reaktionstid. Tallene viser trinene, ikke hvor svært det føles. Ikke prøvet af børn eller voksne.

## Test

```
cd tandfeen
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_stemme.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_laas.cjs
node tools/test_server.mjs
node tools/replikker.cjs
```

* `test_play.cjs`: en robot spiller alle ni baner og børstelegen hurtigere end realtid. Kræver mindst 2 stjerner pr. bane, banetid 70 til 140 sek. og børsteleg under 30 sek. Fra v1.4 reagerer robotten på 0,45 sek. på bane 1 til 3, 0,35 på bane 4 til 6 og 0,25 på bane 7 til 9. `REACT=0.8` tvinger samme reaktionstid på alle baner. `ONLY=2,5` vælger baner, `BOT=none` er en passiv spiller, der heller ikke rører børstelegen (intet må gå i stå), `VERBOSE=1`, `JUL=1`.
* `test_server.mjs`: serveren mod en D1-attrap i Node, 46 tjek (se afsnittet Server).
* `test_flow.cjs`: 103 tjek (de sidste 13 er den fælles topscorerliste mod en attrap af serveren: uden `scores` ingen netværkskald, med `scores` sendes start og afslut, det fælles tal vises, og en server, der ikke svarer, stopper intet) med rigtige berøringer på tværs og på højkant: startskærm, vælg fe, tastatur, kort, øvebane, ét swipe én højde, pause, quiz, BØRST, børsteleg, album, prøv igen, slutskærm, jul, profilkort med hold for ny spiller, børsteur med `?fart=30` og kundefilen.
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
