# Kløvergården

Et gårdspil til mobilen om økologisk landbrug: så, vent, høst, sælg og udvid, med rigtig tid mellem tingene.
Siden ligger på https://pixellearning.dk/kloevergaarden/. Det her er prototypen, som viser motoren.

Ren canvas og almindelig JavaScript. Ingen build, ingen biblioteker, ingen server. Alle stier er relative.
Aftalen mellem motor og grafik står i `KONTRAKT.md`.

## Hvad man kan

1. Startskærm A med logo, landmand, afspilknap, bog, højttaler og spillerens egne m² blomster.
2. Design din landmand: faner, valgkort, farver, terning, navn og gårdnavn med forslag og skærmtastatur.
3. Øvebanen med Ormen Otto i seks trin (sekunder i stedet for minutter). Kan springes over med en lille knap.
4. Gårdskortet: Marken er åben. Frugthaven og Skovkanten kan låses op for mønter og kløverblade. Søen ligger i tåge.
5. Marken: fire marker og en blomsterstribe. Så, vent, høst, sælg i gårdbutikken, køb i butikken.
6. Vidste du-kort med tre billedsvar og en bog med de kort, man har samlet.

## Reglerne (src/sim og src/data/crops.js)

| Regel | Tal |
| --- | --- |
| Væksttid | kløver 1 min, hvede 3, kartofler 5, kål 8, blomster 2 |
| Sædskifte | samme afgrøde igen trækker jorden 0,35 ned. En ny afgrøde tærer 0,05 |
| Træt jord | under 0,4 på ormemåleren. Høsten halveres |
| Kløver | løfter jorden 0,25 og giver 25 % ekstra på næste afgrøde |
| Kompost | en skovlfuld løfter jorden 0,3. Bunken giver en skovlfuld for hver fjerde høst |
| Blomsterstribe | blomstrer en time. Et kløverblad når den springer ud og et hvert 10. minut. Højst 3 venter |
| Bladlus | 24 % risiko pr. såning (ikke kløver). Halvt så stor med blomster inden for to felter |
| Mariehøns | spiser bladlusene, hvis en stribe i blomst står inden for to felter. Ellers halveres høsten |
| Væk fra spillet | højst 8 timers produktion venter. Høsten ligger klar, til man trykker |
| Start | 20 mønter. Frugthaven 1.500 mønter og 15 kløverblade. Skovkanten 4.000 og 45 |

Tid er tidsstempler (`KG.now()`). `SIM.tick(tilstand, nu)` flytter tilstanden frem og tegner intet, så samme kode kører i Node.
Tilfældighed (bladlus) har fast frø i tilstanden.

## Filer

| Fil | Indhold |
| --- | --- |
| `index.html` | Lærred, skrift og scripts i fast rækkefølge |
| `src/core.js` | KG, lærred 1920x1080 med letterbox og pixelfaktor, `KG.now()`, juleflag, gem, lyd, oplæsning, billedcache (`KG.img`, `KG.put`), trykzoner, skærme, lag og hovedløkke |
| `src/art/placeholder.js` | Nødgrafik: `KG.ART`, `KG.UI`, `KG.PARTS` og `KG.CARDS` i en enkel udgave. Bruges pr. funktion, når grafikkens mangler eller fejler |
| `src/art/art.js`, `src/art/ui.js`, `src/data/parts.js`, `src/data/cards.js`, `assets/` | Grafikkens filer (se `KONTRAKT.md`) |
| `src/data/crops.js` | Afgrøder og alle balancetal (`KG.REGLER`) |
| `src/data/areas.js` | Områder, priser, pladser på kortet og markernes plads |
| `src/data/shop.js` | Butikkens varer. Kun mønter og kløverblade |
| `src/state.js` | Tilstanden, versionsnummer og flytning af gamle gem |
| `src/sim/time.js`, `rules.js`, `events.js` | Tid, regler og hændelser. Ren logik |
| `src/engine/iso.js`, `render.js`, `input.js` | Isometrisk kort (2:1), tegning og effekter, tap, swipe, mus og tastatur |
| `src/screens/*.js` | Indlæsning, start, figurbygger, kort, gård og lagene (menu, salg, butik, kort, bog, pause) |
| `src/tutorial.js` | Øvebanen med Ormen Otto |
| `src/main.js` | Starter spillet. Testkroge i `window.__kg` |

## Adresselinjen

* `?fart=40` lader spillets ur gå 40 gange hurtigere (til test).
* `?jul=1` og `?jul=0` tvinger juleudgaven til og fra. Ellers er den slået til i december.

Gemmet ligger i `localStorage` under `kloevergaarden_v1` med versionsnummer inde i gemmet (nu version 2).

## Test

```
node tools/test_sim.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
```

* `test_sim.cjs`: reglerne som enhedstest, og en robot, der spoler en uge frem med tre slags spillere (flittig, doven, glemsom) og skriver økonomien ud. `VERBOSE=1` viser dag for dag.
* `test_play.cjs`: en robot i hovedløs Chrome (844x390, berøring) går fra startskærm gennem figurbygger og alle seks trin i øvebanen til kortet og Marken, og sår, venter, høster og sælger med `?fart=40`.
* `test_flow.cjs`: højkant, mus og tastatur, pause, butik, kompost, bog, Vidste du, bladlus, køb af område, gem og hent, gammelt gem, juleflag.
* `UDEN_GRAFIK=1` foran en af de to sidste kører spillet på nødgrafikken. `JUL=1` kører `test_play.cjs` i juleudgaven.
* Skærmbilleder gemmes i `/home/claude/kg-shots/` (eller `SHOTS=/sti`), ikke i repoet.

Kræver `puppeteer-core` og en Chrome (`CHROME=/sti`, standard `/usr/bin/google-chrome`).

## Ikke bygget endnu

* Server: ingen fælles tæller og ingen topscorer. Startskærmen viser kun spillerens egne m² blomster.
* Frugthaven og Skovkanten som spilbare områder. De kan låses op og ses, men der er ikke noget at lave endnu.
* Søen. Den står på kortet med pris, men kan ikke købes.
* Julekalender. Juleudgaven giver kun sne, nissehue og julebaggrunde.
* Betaling. Butikken tager kun mønter og kløverblade.
* Bistadet er pynt og bier, indtil Frugthaven er bygget.
* Lyd er små toner i kode. Ingen musik.

## Oplæsning med Isabella

Replikkerne læses op med færdige lydfiler fra ElevenLabs (stemmen Isabella, eleven_v4), ikke telefonens stemme. `src/stemme.js` afspiller dem, og `src/stemme-klip.js` kobler tekst til fil. Filerne og manuskriptet ligger i `lyd/` (`lyd/LYDMANUS.md`). En replik deles i sætninger, og de stykker, der har en fil, spilles efter hinanden. Telefonens stemme bruges ikke, så navne, man selv skriver, læses aldrig op. Faste navne, vi selv har lavet (fx Ormen Otto og navneforslagene), har egne filer. Lyd slået fra stopper også filerne. `tools/test_stemme.cjs` tjekker, at alle replikker har en fil, og at en fil kan spilles.

