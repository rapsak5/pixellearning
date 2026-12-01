# Kløvergården

Et gårdspil til mobilen om økologisk landbrug: så, vent, høst, sælg og udvid, med rigtig tid mellem tingene.
Siden ligger på https://pixellearning.dk/kloevergaarden/. Det her er prototypen, som viser motoren.

Ren canvas og almindelig JavaScript. Ingen build, ingen biblioteker, ingen server. Alle stier er relative.
Aftalen mellem motor og grafik står i `KONTRAKT.md`.

## Hvad man kan (v0.4, 30/11)

1. Bredformat: den logiske bredde følger telefonen (1920 til 2400 x 1080). Gården fylder hele bredden. Startskærm, figurbygger, kort og menuer står i midten, og baggrunden spejles ud i siderne, så der ikke er sorte kanter.
2. Startskærm A med profilkort, figurbygger med navn og gårdnavn.
3. Øvebanen med Ormen Otto i syv trin. Trin 7: Otto giver Frugthaven i gave, man planter et æbletræ, bruger en regnsky og plukker æbler. Bagefter en kurv med gaver (2 regnskyer, 1 kartoffelkasse, 1 Ottos bog).
4. Marken: 16 marker (4 fra start, resten købes med plus) og tre blomsterstriber (én fra start). Hver mark sås og høstes for sig (ingen så alt og høst alt fra v0.6: pasningen og udvidelserne er grunden til at komme tilbage). Låste afgrøder viser, hvor mange opgaver der er til, og hvilken opgave der låser dem op.
5. Frugthaven: otte træer rundt om bistadet, to sorter. Bestøvning vises med tre bier.
6. Skovkanten: høns spiser hvede og giver æg, køer spiser kløver og giver mælk og gødning. Dødt ved og insekthotel giver kløverblade.
7. Ottos opgaver øverst til venstre: 27 opgaver i træk med gaver (mønter, kløverblade, powerups og nye afgrøder).
8. Gaver (powerups): regnsky (alt i området bliver klar), kartoffelkasse (ti kartofler), Ottos bog (et nyt Vidste du-kort).
9. Zoom og scroll (v0.5): knib med to fingre, hjul eller lupknapperne zoomer (1 til 2,4 gange). Er der zoomet ind, scroller én finger. Ved zoom 1 skifter swipe område som før. Hvert område husker sin zoom. Øvebanen står altid på zoom 1.
11. Spørgsmål (v0.6): Vidste du-kortene popper ikke op. De ligger som små kløvere med spørgsmålstegn i græsset (højst tre), og man trykker på dem, når man har lyst. Ottos bog åbner et kort med det samme, fordi man selv har valgt den. I øvebanen peger hånden på kløveren, og pilen springer over.
10. Sorter (v0.5): hver afgrøde på Marken har to sorter (tryk på afgrøden i så-menuen, og vælg så sort på to store kort med tid, høst, pris og info). Første høst af en ny sort giver et kløverblad. Mange sorter på Marken på én gang giver færre bladlus (mangfoldighed, vist med blomster øverst til venstre).
11. Info (v0.5): i-knappen på hvert kort læser om afgrøden og sorten, fx at kløver gør træt jord stærk igen, og at kartofler giver mere mad pr. kvadratmeter end korn.
12. Bærbuske (v0.5): seks pladser i Frugthaven til ribs, solbær, stikkelsbær og hindbær. Bistadet giver fuld høst.
13. Gårdbutikken sælger én vare eller alt. Butikken sælger ting, tøj og powerups for mønter og kløverblade. Intet koster kroner.

## Reglerne (src/sim og src/data)

| Regel | Tal |
| --- | --- |
| Afgrøder (tid, frø, udbytte x pris) | kløver 30 sek, 5, 4 x 3. Hvede 45 sek, 10, 4 x 8. Kartofler 1,5 min, 20, 5 x 14. Kål 5 min, 50, 6 x 40. Jordbær 15 min, 80, 10 x 45 |
| Låses op | kløver og hvede fra start. Kartofler, kål og jordbær med opgaver |
| Sædskifte | samme afgrøde igen trækker jorden 0,3 ned. En ny afgrøde tærer 0,04. Under 0,4 er jorden træt, og høsten halveres |
| Kløver | løfter jorden 0,25 og giver 25 % ekstra på næste afgrøde |
| Kompost og gødning | løfter jorden 0,3. Bunken giver en skovlfuld for hver fjerde høst. Køerne giver gødning |
| Blomsterstribe | blomstrer en time. Striben gennem midten dækker alle marker (2,5 felter). Kløverblade som før |
| Bladlus | 20 % pr. såning, kål 50 %. Halvt med blomster i nærheden. Mariehøns spiser dem |
| Jordbær | halv høst uden bier (bistade) eller blomster i nærheden |
| Æbler | vokser 8 min, derefter æbler hvert 5. min, 12 pr. pluk. Én sort 40 %, to sorter 75 %, to sorter og bistade 100 % |
| Høns og køer | høne 1 hvede, 3 min, 2 æg. Ko 3 kløver, 7 min, 3 mælk og 1 gødning. Foder kan købes for to gange prisen |
| Priser | start 150 mønter. Marker 125 til 6.000 (de sidste fire også kløverblade). Træer 150 til 2.300. Skovkanten 2.500 og 5 kløverblade |
| Sorter | hvidkløver/rødkløver (langsommere, løfter jorden 60 % mere), vårhvede/spelt (75 % høst, sælges som spelt til 13), nye/vinterkartofler (0,7 tid og 0,8 høst mod 1,5 tid og 1,6 høst), hvidkål/grønkål (1,6 gange høst i december), tidlig/sen jordbær |
| Mangfoldighed | hver sort ud over den første, der vokser på Marken, giver 12 % færre bladlus, højst det halve |
| Bærbuske | vokser 4 til 5 min, bær hvert 3. til 4. min, 8 til 9 bær. Uden bistade 70 %. Pris 150 stigende til 1.200 |
| Væk fra spillet | højst 8 timers produktion venter |

Balancen er målt med robotten i `tools/bot.cjs` (se Test).

## Filer

| Fil | Indhold |
| --- | --- |
| `index.html` | Lærred, skrift og scripts i fast rækkefølge |
| `src/core.js` | KG, lærred 1920x1080 med letterbox og pixelfaktor, `KG.now()`, juleflag, gem, lyd, oplæsning, billedcache (`KG.img`, `KG.put`), trykzoner, skærme, lag og hovedløkke |
| `src/art/placeholder.js` | Nødgrafik: `KG.ART`, `KG.UI`, `KG.PARTS` og `KG.CARDS` i en enkel udgave. Bruges pr. funktion, når grafikkens mangler eller fejler |
| `src/art/art.js`, `src/art/ui.js`, `src/data/parts.js`, `src/data/cards.js`, `assets/` | Grafikkens filer (se `KONTRAKT.md`) |
| `src/data/crops.js` | Afgrøder, træer, dyr, powerups og alle balancetal (`KG.REGLER`) |
| `src/data/areas.js` | Områder, priser, pladser på kortet, markernes, træernes og dyrenes plads |
| `src/data/shop.js` | Butikkens varer. Kun mønter og kløverblade |
| `src/data/opgaver.js` | Ottos opgaver i rækkefølge |
| `src/state.js` | Tilstanden, versionsnummer og flytning af gamle gem |
| `src/sim/time.js`, `rules.js`, `events.js`, `have.js` | Tid, regler, hændelser, Frugthaven, Skovkanten, powerups og opgaver. Ren logik |
| `src/engine/iso.js`, `render.js`, `input.js` | Isometrisk kort (2:1), tegning og effekter, tap, swipe, mus og tastatur |
| `src/screens/*.js` | Indlæsning, start, figurbygger, kort, gård og lagene (menu, salg, butik, kort, bog, pause) |
| `src/tutorial.js` | Øvebanen med Ormen Otto |
| `src/main.js` | Starter spillet. Testkroge i `window.__kg` |

## Adresselinjen

* `?fart=40` lader spillets ur gå 40 gange hurtigere (til test).
* `?jul=1` og `?jul=0` tvinger juleudgaven til og fra. Ellers er den slået til i december.

Gemmet ligger i `localStorage` under `kloevergaarden_v1` med versionsnummer inde i gemmet (nu version 3). Gem fra v0.3 flyttes med: øvebanen er klaret, Frugthaven er åben, og alle fire gamle afgrøder er låst op.

## Test

```
node tools/test_sim.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
```

* `test_sim.cjs`: reglerne som enhedstest, og robotten fra `tools/bot.cjs`, der spiller den første time aktivt (hvornår kommer man hvor langt, og hvor længe står man uden noget at lave) og en uge, hvor man kun kigger ind. `VERBOSE=1` viser robottens log. `node tools/bot.cjs 120` spiller to timer.
* `test_play.cjs`: en robot i hovedløs Chrome (844x390, berøring) går fra startskærm gennem figurbygger og alle syv trin i øvebanen til kortet og Marken, og sår, venter, høster, sælger, køber en mark, henter en opgave og planter et træ med `?fart=10`.
* `test_flow.cjs`: højkant, bredformat, mus og tastatur, pause, butik, powerups, så på alle, regnsky, høst alt, kompost, bog, Vidste du, bladlus, Skovkanten med høns og foder, gem og hent, gamle gem (v1 og v2), juleflag.
* `UDEN_GRAFIK=1` foran en af de to sidste kører spillet på nødgrafikken. `JUL=1` kører `test_play.cjs` i juleudgaven.
* Skærmbilleder gemmes i `/home/claude/kg-shots/` (eller `SHOTS=/sti`), ikke i repoet.

Kræver `puppeteer-core` og en Chrome (`CHROME=/sti`, standard `/usr/bin/google-chrome`).

## Ikke bygget endnu

* Lydfiler med Isabella til de nye replikker i v0.4 (opgaver, trin 7, Frugthaven, Skovkanten, gaver). De er stille, indtil filerne er lavet. `tools/test_stemme.cjs` viser, hvilke der mangler.
* Server: ingen fælles tæller og ingen topscorer.
* Søen. Vinmarken i Frugthaven er kun pynt.
* Vidste du-kort til jordbær, kål, høns og sorter.
* Zoom er kun testet med mus, hjul og simulerede fingre i hovedløs Chrome, ikke på en rigtig telefon.
* Julekalender. Juleudgaven giver kun sne, nissehue og julebaggrunde.
* Betaling. Butikken tager kun mønter og kløverblade. Powerups er det oplagte at sælge senere.
* Når alt er købt, hober mønterne sig op. Der mangler noget at bruge dem på (Søen, pynt).

## Oplæsning med Isabella

Replikkerne læses op med færdige lydfiler fra ElevenLabs (stemmen Isabella, eleven_v4), ikke telefonens stemme. `src/stemme.js` afspiller dem, og `src/stemme-klip.js` kobler tekst til fil. Filerne og manuskriptet ligger i `lyd/` (`lyd/LYDMANUS.md`). En replik deles i sætninger, og de stykker, der har en fil, spilles efter hinanden. Telefonens stemme bruges ikke, så navne, man selv skriver, læses aldrig op. Faste navne, vi selv har lavet (fx Ormen Otto og navneforslagene), har egne filer. Lyd slået fra stopper også filerne. `tools/test_stemme.cjs` tjekker, at alle replikker har en fil, og at en fil kan spilles.

