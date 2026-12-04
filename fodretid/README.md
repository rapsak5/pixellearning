# Fodretid i Zoo

Pixelspil til mobilen for børn på 3 til 7 år. Du er dyrepasser og skubber en trillebør gennem en zoologisk have, henter foder i kasser og giver det til det dyr, der vil have det. Ren canvas, ingen Phaser og intet build-trin. Kører statisk fra GitHub Pages på `pixellearning.dk/fodretid/`.

Status v1.2 (4/12 2026): Kaspers ønske om mere fart og flere udfordringer. Cirka dobbelt fart, kortere tid til stiskift og flere farer fra bane 2. Nyt: krat, der skal køres uden om, og gæster, der går til side, når klokken ringer (20 point for hver fugl eller gæst, klokken flytter). Potemåleren: ti poter giver et ekstra hjerte (højst fem) og 100 point. Ni dyr pr. bane, banerne tager 80 til 95 sekunder med robotten. Fire nye replikker med Isabella (fz127 til fz130). v1.1 (4/12 2026): kundens logo og navn på skiltet over porten og server til fælles topscorerliste og fælles tal (valgfri, se Server). v1.0 (3/12 2026): hele spillet er bygget. Motor, regler og test af Fable, grafik, replikker, foderdata, quiz og Vidste du af Opus efter `KONTRAKT.md`. 126 replikker læses op af Isabella (`lyd/`, se `lyd/LYDMANUS.md`). Testet i hovedløs Chrome: robotten klarer alle 9 baner med 3 stjerner og fodrer alle dyr, en passiv spiller gennemfører alle 9, test_flow 78 tjek og test_stemme er grønne. Ikke testet: rigtige telefoner, iPhone og Safari, børn. Spillet er hvidmærket: intet zoo-navn og ingen kunde, før `kunde.js` udfyldes.

## Sådan spilles det

* Tre stier. Swipe op eller ned flytter én sti pr. swipe (pil op og ned på tastatur).
* Trillebøren har plads til én slags foder. Kør ind i en foderkasse forfra, så ligger foderet i trillebøren og erstatter det gamle. Man tager én kasse pr. række, de andre i rækken lukker.
* Dyrene står ved et hegn på en af stierne og viser i en tænkeboble, hvad de vil have. Ordrekortet øverst viser hele tiden trillebørens indhold og det næste dyrs ønske, også før dyret er på skærmen. Tryk på kortet, så læses ønsket op.
* Rigtigt foder: dyret spiser, 100 point, trillebøren tømmes. Forkert foder: "Nej tak", ingen straf, man beholder foderet. Tom trillebør: intet sker.
* Farer koster et hjerte: pytter, mudder og glat is ligger stille. Ænder krydser stien, perlehøns løber imod, og måger flyver imod. Mågen tager ikke foderet, så alle dyr altid kan få mad.
* Tap (eller mellemrum, eller den runde knap) ringer med klokken. Fugle inden for 190 pixels foran flytter sig. Derefter 2,5 sekunders pause.
* Tre hjerter. Ved nul vises PRØV IGEN, og man fortsætter fra sidste checkpoint. Efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle frem til næste checkpoint. Der er ingen game over.
* Quizkassen ligger på alle tre stier, så den ikke kan misses. 2 eller 3 billedsvar med oplæsning. Rigtigt svar giver et ekstra hjerte (højst fem), forkert koster intet.
* Stjerner: én for at gennemføre, én for at fodre mindst 75% af dyrene (`OD.MAAL`) og én for at miste højst ét hjerte.
* Dyrebogen erstatter odderens butik: et klistermærke for hvert dyr, man har fodret. Ingen penge.

## Filer

| Fil | Ejer | Indhold |
| --- | --- | --- |
| `index.html` | Fable | Skallen. Indlæser scriptfilerne i rækkefølge og kalder `OD.boot()` |
| `kunde.js` | Fable | Den eneste fil, der ændres for en kunde: navn, "præsenterer", logo og knapfarve. Standard er ingen kunde |
| `src/core.js` | Fable | Lærred, hjælpere, bitmapfont, ikoner, knapper, gem, lyd, oplæsning, input, skærmskift, hovedløkke, `OD.XMAS`, `OD.KUNDE` |
| `src/pladsholder.js` | Fable | Registre (`OD.def`, `OD.S`, `OD.anker`, `OD.theme`, `OD.K`) og pladsholdere til alle sprites, baggrunde og temaer |
| `src/art.js`, `src/art2.js`, `src/worlds/w1.js` til `w3.js` | Opus | Den rigtige grafik. Overskriver pladsholderne ved at bruge samme navn |
| `src/indhold.js` | Opus | Navne, replikker, foderdata, quiz og "Vidste du?" med kilder |
| `src/patterns.js` | Fable | Banebyggeren, faretyper og `OD.tjekBane()` |
| `src/levels.js` | Fable | De ni baner som data: fart, dyr, farer og sværhedsgrad |
| `src/engine.js` | Fable | Baneafvikleren: ting, regler, klokke, checkpoints, HUD, quiz, resultat |
| `src/tutorial.js` | Fable | Øvebanens script i trin |
| `src/screens.js` | Fable | Startskærm med profilkort, vælg din dyrepasser, kort, dyrebog, slutskærm og testkrogene `window.__zoo` |
| `src/scores.js` | Fable | Den fælles topscorerliste og det fælles tal. Gør intet uden `scores` i `kunde.js` |
| `server/` | Fable | Cloudflare Worker med D1 til topscorerlisten (se afsnittet Server) |
| `src/stemme.js`, `src/stemme-klip.js`, `lyd/` | lyd | Oplæsning med færdige lydfiler. `stemme-klip.js` er tom, indtil lyden er lavet |
| `tools/` | Fable | Test og `replikker.cjs` |

Alt hænger på `window.OD`. Der er ingen ES-moduler. Rækkefølgen i `index.html` er vigtig.
Kunst tegnes i 320x180 (`OD.a`) og skaleres op. Tekst og UI tegnes i 640x360 (`OD.b`). Stiernes jordlinjer ligger i `OD.LY = [78, 110, 142]`, og trillebørens næse er ved x = 112.

## En bane som data

```js
{id:'asien2', w:0, n:2, x:68, y:72, seed:2, speed:[46,52],
 dyr:['rpanda','elefant'], haz:{x:'pyt', y:'and'},
 waves:[{n:4, valg:1, fare:0, spor:true}, {n:4, valg:2, fare:.3, quiz:true}, {n:4, valg:2, fare:.5}]}
```

Alle felter er forklaret øverst i `src/levels.js`. Banens id er også tema-id og nøgle i `OD.BANER` (tekster og quiz i `indhold.js`).
Hvilket foder et dyr får, står i `OD.DYR` i `indhold.js`. Det er data, ikke kode: byt foder eller dyr der, så følger baner, bobler, HUD, replikker og dyrebog med.

### Byggeren

En bane bygges af opgaver. En opgave er: en række med 1 til 3 foderkasser (den rigtige og nogle lokkekasser), måske en fare, og så dyret. Byggeren lægger tomme kolonner imellem, så der altid er tid til to stiskift ved banens topfart (`need` sekunder pr. skift, standard 0,75), uanset hvilken sti man står på. Derfor kan det rigtige foder altid nås før dyret. Mellem bølgerne ligger et checkpoint. Trækningen er seedet, så banen er ens hver gang.

`OD.tjekBane(level)` (i testen `__zoo.tjek(n)`) kontrollerer en bygget bane: hvert dyr har en kasse med sit foder før sig, ingen anden kasse ligger imellem, ingen fare spærrer alle tre stier, og afstandene holder. Tom liste betyder, at banen er i orden.

Sværhedskurven: øvebanen kører 44 pixels/sek. Derfra stiger farten jævnt til 58 til 68 i sidste bane. Første bølge i bane 2 har kun én kasse og et spor af poter hen til den. Senere kommer to og tre kasser, flere farer, farer før kasserne og farer, der spærrer to stier.

### Øvebanen (bane 1)

Trin: intro, skift sti, hent foder, fodr, vælg mellem to kasser, kør uden om pytter, ring med klokken, quiz, slut. Hvert trin har en billedinstruktion og oplæsning. Hjælp til de mindste: efter to forgæves forsøg kommer kassen eller dyret på den sti, man selv kører på, og klokken ringer selv efter ti sekunder. Derfor kan heller ikke øvebanen gå i stå.

## Kunde og juleudgave

`kunde.js` sætter `window.KUNDE`. Fra v1.1 (4/12 2026) står kunden på skiltet over porten: logoet (en sti til et billede, op til 52 pixels højt) og navnet på to linjer, "<NAVN>" og "PRÆSENTERER", som på slide 6 i pitchdecket. `farver.knap` farver alle de gule knapper, og spillet regner selv kant og tekstfarve ud. Testet med et eksempellogo i `tools/eksempel-logo.png` og med AI Workshops logo. Ikke testet med en rigtig kundes logo.

`OD.XMAS` er sandt i december og kan tvinges med `?jul=1` og `?jul=0`. Flaget giver sne på alle skærme, nissehue på dyrepasseren og en lille nissehue på de dyr, der har et hue-anker.

## Server (fælles topscorerliste og det fælles tal)

Valgfri. Uden `scores` i `kunde.js` laver spillet ingen netværkskald og er præcis som før. Med `scores` sat starter spillet et løb på serveren, når en bane starter, afslutter det ved resultatskærmen og viser det fælles tal (alle dyr, alle børn har fodret) som ikon og tal på startskærmen. Tallet vises kun, når serveren har svaret. Netværksfejl stopper aldrig spillet, og et resultat, der ikke kunne sendes, sendes næste gang. Der er ingen topliste-skærm i spillet endnu.

Koden ligger i `server/` (Cloudflare Worker med D1): `worker.js`, `wrangler.toml` og `schema.sql`. Klienten er `src/scores.js`.

| Endepunkt | Indhold |
| --- | --- |
| `POST /run/start` | `{pid, level}` giver `{ok, run}` |
| `POST /run/finish` | `{pid, run, score, dyr, stars, name, fig}` giver `{ok, best, score, total, name}` |
| `GET /top?level=<bane>&n=10&me=<pid>` | Topliste for en bane. Uden `level`: samlet liste |
| `GET /total` | `{total}`: alle dyr, alle børn har fodret |
| `GET /` | `{ok, name, db}`. `db` er `false`, hvis `schema.sql` ikke er kørt |

Point kommer kun ind gennem et løb, som serveren selv har startet og taget tid på. Serveren afviser løb, der er hurtigere end 80% af banens varighed (minus 4 sek.), og løb med flere point eller flere dyr end banen kan give. Grænserne står i `LIMITS` i `worker.js` og regnes ud med `node tools/limits.mjs`. Ændres banerne i `src/levels.js`, skal `limits.mjs` køres igen og `LIMITS` rettes.

Børn skriver ingen navne i dette spil, så der sendes intet navn. Serveren kan tage et valgfrit navn (2 til 12 tegn, filtreret for grimme ord), hvis spillet får navne senere. Det eneste andet, der sendes, er et tilfældigt id lavet på telefonen, banen, point, antal, stjerner og den valgte figur. Id'et og resultater, der venter på at blive sendt, gemmes i browseren under `fodretid_scores`, og Ny spiller giver et nyt id. IP-adressen gemmes ikke (den bruges kun som en kort nøgle, der skifter hver dag, til at bremse spam). Med secret `ADMIN_TOKEN` kan en spiller skjules fra listen (`POST /admin/hide`), se toppen af `worker.js`.

Grænser pr. bane (`max` point, `antal` dyr, `sek` varighed, mindste tid for et godkendt løb):

| Bane | max | antal | sek | mindst |
| --- | --- | --- | --- | --- |
| asien1 (øvebane, sat i hånden) | 1000 | 6 | 45 | 32 |
| asien2 | 2000 | 9 | 84 | 63 |
| asien3 | 2100 | 9 | 96 | 73 |
| savanne1 | 1900 | 9 | 93 | 70 |
| savanne2 | 1900 | 9 | 94 | 71 |
| savanne3 | 1900 | 9 | 86 | 65 |
| arktis1 | 1900 | 9 | 93 | 70 |
| arktis2 | 2100 | 9 | 91 | 69 |
| arktis3 | 2000 | 9 | 95 | 72 |

Robotten ligger på eller under alle grænser (fx bane 2: 82 sek. og 9 af 9 dyr).

Sådan sættes serveren op (Kasper):

1. Cloudflare > Storage & Databases > D1 > Create. Navn: `fodretid-scores`. Kopiér databasens id.
2. Åbn databasen > Console, og kør indholdet af `server/schema.sql`.
3. Sæt id'et ind som `database_id` i `server/wrangler.toml` (pladsholderen `UDFYLD-DATABASE-ID`), og push.
4. Cloudflare > Workers & Pages > Create > Continue with GitHub > `rapsak5/pixellearning`. Projektnavn: `fodretid-scores` (samme som `name` i `wrangler.toml`). Under Advanced settings sættes Path til `/fodretid/server`. Byggenøglen "julefrokost-scores build token" kan genbruges.
5. Åbn workerens adresse i browseren. Den skal svare `{"ok":true,"name":"fodretid-scores","db":true}`.
6. Skriv adressen i `kunde.js`: `scores: 'https://fodretid-scores.<konto>.workers.dev'`, og push.

Test uden Cloudflare: `node tools/test_server.mjs` kører `worker.js` mod en D1-attrap i Node (46 tjek: start, afslut, for hurtigt, for mange point, grimt navn, CORS, toplister, det fælles tal, admin og spam).

## Gem

`localStorage`, nøgle `fodretid_v1`: `passer` (figur 0 til 3), `valgt`, `prog` (bedste stjerner pr. bane), `dyr` (antal gange hvert dyr er fodret, bruges af dyrebogen), `poter`, `fodret`, `mute`, `ended`.
Har telefonen en spiller, viser startskærmen et profilkort. "NY" åbner et spørgsmål, der læses op. Kun hvis den røde knap holdes nede i 1,5 sekund, nulstilles spilleren (lyd til eller fra bevares). Et kort tryk sletter intet.

## Oplæsning

Alt, der læses op, står i `src/indhold.js` under nøgler, der begynder med `say`. Motoren siger kun hele replikker derfra og sætter aldrig ord sammen. Den kan læse to hele replikker efter hinanden.

```
node tools/replikker.cjs          skriver alle unikke replikker til tools/replikker.json (126 lige nu)
node tools/replikker.cjs --tjek   fejler, hvis filen ikke passer med indhold.js
```

`src/stemme.js` afspiller lydfilerne, og `src/stemme-klip.js` kobler tekst til fil (formatet er `[['fz001.mp3', 'Klar?'], ...]`, filerne ligger i `lyd/`). Har en replik ingen lydfil endnu, bruges telefonens danske stemme, hvis den har en. Børn skriver ingen navne i dette spil, og dyrepassernes navne er faste replikker.

## Test

```
cd fodretid
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_stemme.cjs
node tools/test_server.mjs
```

* `test_server.mjs`: serveren mod en D1-attrap i Node, 46 tjek (se afsnittet Server).
* `test_play.cjs`: en robot spiller alle ni baner hurtigere end realtid. Den henter det foder, det næste dyr vil have, undgår lokkekasser og farer og ringer med klokken. Krav: banen gennemføres, robotten får tre stjerner, banen varer 60 til 120 sekunder (øvebanen mindst 40), `tjekBane` er tom, og alt, der blev sagt, er hele replikker fra `indhold.js`. `ONLY=2,5` vælger baner, `BOT=none` lader robotten være helt passiv, `VERBOSE=1` viser hvor hjerter og dyr blev mistet, `JUL=1` tvinger juleudgaven.
* `test_flow.cjs`: rigtige berøringer på tværs og på højkant, alle regler, profilkort, juleflag, `kunde.js`, den fælles topscorerliste mod en attrap af serveren (uden `scores` ingen netværkskald, med `scores` sendes start og afslut, det fælles tal vises, og en server, der ikke svarer, stopper intet) og en kontrol af `indhold.js` (alle baner har indhold, alle spritenavne findes, vist tekst bruger kun tegn, skrifttypen har, to dyr i en bane får ikke samme foder).
* `test_stemme.cjs`: hver replik har en lydfil, alle filer findes, ingen er ubrugte, og en fil kan spilles. Fejler, indtil lyden er produceret.

Testene starter selv en lille webserver med spillets mappe som rod og gemmer skærmbilleder i `tools/shots/` (eller `SHOTS=/sti`).

Resultater 3/12 2026 med pladsholdere:

* `test_play`: 9 af 9 baner grønne. Robotten fodrede alle dyr i alle baner (2, 12, 13, 13, 14, 14, 14, 14 og 15) uden at miste et hjerte. Banerne varer 122 til 146 sekunder, øvebanen 63.
* `test_play` med `BOT=none` og `JUL=1`: 9 af 9 gennemføres af en passiv spiller. Længste bane tog 272 sekunder med fire gange PRØV IGEN.
* `test_flow`: 78 af 78 tjek grønne.
* `test_stemme`: virker, men fejler som ventet (0 af 126 replikker har lyd).

Ikke testet: rigtige børn, en rigtig telefon, lyd i Safari på iPhone og et rigtigt kundelogo.

Testkrogene ligger i `window.__zoo`: `start(n)`, `manual(true)`, `step(dt)`, `render()`, `ahead()`, `next()`, `lane(d)`, `ring()`, `answer(i)`, `closeQuiz()`, `mission()`, `build(n)`, `tjek(n)`, `sagt`, `todo`.

## Kendte mangler

* Foderet er faktatjekket med kilder i `src/indhold.js`. Åbne spørgsmål til zooen står i `SPOERGSMAAL.md`. Navnene på de fire dyrepassere (Alma, Oskar, Frida og Elias) er et bud.
* Ingen lydfiler endnu.
* En helt passiv spiller kan ikke komme forbi quizzen, fordi den venter på et tryk (som i odderen).
* Mågen "stjæler" ikke fisk. Den koster et hjerte som de andre farer. Skal den tage foderet, kræver det en regel for, hvordan dyret så får mad.
* Der står ingen afsender på startskærmen, kun versionsnummeret.
