# Kløvergården V3.01: fælles plan for alle agenter

Kaspers ønske 14/12 kl. 07.02: byg forslagene fra genre-researchen (alle undtagen 9, 18 og 19), ti nye afgrøder, ny forside, versionen hedder V3.01 (`KG.VERSION = '3.01'`, allerede sat). Grundlag: grenen `kloever-v301` (v0.36b plus versionsnummer).

Læs `README.md` (øverste afsnit), `KONTRAKT.md` og den del af koden, du skal røre. Byg videre på det, der findes. Byg aldrig fra bunden.

## Faste regler (fra Kasper og projektet)
* Børn, der ikke kan læse, skal kunne spille: ikoner på knapper, store tal, billedforklaring, korte replikker, som Otto (`KG.say`) læser op. Nye replikker er stille, til de er indtalt af Isabella. Skriv dem på listen i din slutrapport.
* Dansk tekst, kort og venlig. ALDRIG tankestreger i tekst i spillet, i README eller i kommentarer: ingen lang streg, ingen kort streg, ingen bindestreg som pause.
* Ingen rigtige penge, ingen reklame, intet login. Kunstgødning og sprøjtemidler findes ikke.
* Fakta om planter, dyr og landbrug skal være rigtige. Slå op med WebSearch, når du er i tvivl (danske kilder: Landbrugsinfo/SEGES, Økologisk Landsforening, Landbrugsstyrelsen, Haveselskabet, Frugt og grønt kalender). Er du stadig i tvivl, så skriv det som et åbent spørgsmål i slutrapporten.
* Ingen tid over 6 timer (`KG.TID_MAX`). Alt fra 1 time og op rundes ned til hele halve timer.
* Ingen tab, man ikke kan rette, og ingen straf for at være væk.
* Tal skal stå i tabeller (data), ikke spredt i koden.

## Test
* Chrome: `/usr/bin/google-chrome`. Puppeteer: `export PUPPETEER=/home/claude/node_env/node_modules/puppeteer-core`.
* Kør `node tools/test_sim.cjs` og `node tools/test_flow.cjs` plus de tests, der rører dine filer. Maskinen har kun 2 kerner, og flere agenter tester samtidig: kør én test ad gangen, og hav tålmodighed.
* Skriv en ny test `tools/test_v301_<din del>.cjs` til det, du bygger (se `tools/test_v036.cjs` som skabelon).
* Se dit arbejde: tag skærmbilleder i 844x390 og 667x375 og se på dem.

## Delene og hvem der ejer hvad
Hver del bygges på sin egen gren. Rør så lidt som muligt uden for dine filer, så sammenfletningen bliver let. Skal du ændre en fælles fil (`index.html`, `src/screens/lag.js`, `src/screens/gaard.js`, `src/state.js`), så lav små, samlede ændringer og nævn dem i rapporten. Gem-version: hæv ikke `state.js` versionsnummer. Nye felter i tilstanden skal have en standardværdi, så gamle gem virker.

| Del | Forslag | Ejer især |
|---|---|---|
| A Afgrøder | 10 nye afgrøder og træer, 2 (spiltid og rigtig tid), sæsondata | `src/data/crops.js`, tegninger i kode |
| B Forædling | 3 (prisregel), 4 (portioner), 5 (mestring) | `src/sim/gaard.js`, `src/data/gaard.js` (forædling) |
| C Materialer og natur | 6, 7, 8 | ny `src/sim/materialer.js`, `src/data/materialer.js` |
| D Bestillinger | 10, 11, 12, 13 | `src/sim/have.js` (bestillinger), panelet i `lag.js` |
| E Hænder og straf | 14, 15 | `src/sim/plager.js`, `src/sim/raev.js`, ny `src/sim/haender.js` |
| F Ø-mærket | 17 | ny `src/sim/oemaerke.js`, ny `src/screens/oemaerke.js` |
| G Forsiden | ny forside i 1080 | `src/screens/start.js` |
| H Samling og balance | 1, 16, 20, 21, flet alt | alle |

## Aftalte navne mellem delene (brug dem, også hvis den anden del ikke er flettet endnu)
* Hver afgrøde og vare fra marker, træer og buske i `KG.CROPS` får (del A):
  * `rigtig`: rigtig tid i ord, fx `'cirka 3 måneder'` (fra såning til høst, for træer fra blomst til moden frugt).
  * `saeson`: liste med månedsnumre (1 til 12), hvor varen høstes i Danmark på friland, fx `[7, 8, 9, 10]`.
* `KG.iSaeson(id, dato)` (del D definerer i `src/sim/have.js`): sand, når varen er i sæson den måned. Mangler `saeson`, er svaret falsk.
* Materialer (del C): `st.mat = { halm, kvas, sten, trae }` og `SIM.giveMat(st, id, n)`, `SIM.harMat(st, krav)`, `SIM.brugMat(st, krav)`. Andre dele kalder dem kun, hvis de findes (`SIM.giveMat && SIM.giveMat(...)`).
* Ø-mærket (del F): `KG.oeFaktor(st)` giver 1 uden mærket og fx 1,2 med. Gårdbutikken og bestillingerne ganger med den, hvis den findes.
* Mestring (del B): `SIM.mestring(st, husId)` giver 0 til 3 stjerner.

## Slutrapport (kort, på dansk)
Hvad er bygget, hvilke filer, hvad er testet (tal på grønne tjek), hvad er ikke testet, nye replikker uden lyd, billeder der skal laves i Gemini eller ChatGPT (filnavn og kort beskrivelse), åbne faktaspørgsmål. Commit dit arbejde på din gren med en dansk besked uden tankestreger.
