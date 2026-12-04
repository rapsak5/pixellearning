# Kend Dyrene (v0.6)

Et lyttespil for børn på cirka 2 til 5 år. Barnet vælger en diskette, hører "Find rødhalsen" og trykker på dyret. Bygget 3. december 2026 ud fra `Kend_Dyrene_Claude_overleveringsrapport.md` og grafikpakken `Kend_Dyrene_88_assets_prototype.zip` (ChatGPT).

**Det er en prototype.** Ingen dyr er fagligt gennemgået, og ingen har lyttet lydfilerne igennem.


## v0.6: hele v0.2-pakken fra ChatGPT og live (4/12 2026)

* Kilder: batch 11 (kumulativ, 55 PNG), batch 12 (snog, lille vandsalamander, gedde), batch 13 (fire baggrunde) og batch 14 (husskadens portraet), flettet i den raekkefoelge med `tools/grafik.py`. 68 v0.2-tegninger i manifestet.
* Baggrunde: haven, boegeskoven, blomsterengen og soeen er nye malede baggrunde (1920 x 1080 PNG som master). `tools/grafik.py` laver en WebP i 1280 x 720 til visning (`assets/optimized/backgrounds/`), og `baggrund()` i `spil.js` bruger den.
* 11 nye arter i spillet: odder, knopsvane, blishoene, fiskehejre, isfugl, korsedderkop, groen loevgraeshoppe, regnorm, lille vandsalamander og gedde, plus stenhumlen med ny tegning. 36 aktive arter. Krondyret er stadig holdt ude (`KD_HOLDT`).
* Lyd: 90 nye filer (Isabella, Jane, Irene), lavet med ElevenLabs med tidsstempler og klippet pr. replik. Tysk: "Finde das Gruene Heupferd" (akkusativ rettet).
* Scener: soeen har nu 10 dyr, blomsterengen 10. Vandfuglene staar ikke i havens fuglescene.
* Test: `test_flow.cjs` 344 af 344 groenne.

## v0.4: ny grafik fra ChatGPT (batch 6, 3/12 2026)

* `Kend_Dyrene_assets_v0.2_partial_batch6.zip` er flettet ind: 29 tegninger i høj opløsning (25 erstattet, 4 nye). Alle er `production_candidate`, ikke fagligt godkendte.
* Nye arter med grafik: krondyr og skovmus. Pattedyrscenen har nu 9 dyr.
* Artsregisteret `KD.ARTER` har alle 37 planlagte arter. `KD.DYR` er dem, spillet bruger: en art kommer selv med, når begge dens billeder står i `assets/grafik.js`.
* Stenhumlen er sat på pause (`afventer` i `data.js`), fordi v0.1-tegningen har forkerte farver. Den kommer selv tilbage, når en ny tegning er leveret.
* Husskadens portræt og alle baggrunde er stadig fra v0.1 (fallback).
* Lyd: krondyr og skovmus har lydfiler med Isabella (lavet 3/12 kl. 20.45, 6 filer). Regel: en art uden `voice/questions/find_<id>.mp3` vises i opgaverne, i finalen og i Lær, men spillet spørger ikke efter den.
* PNG er masterfiler. Spillet viser WebP med alfa fra `assets/optimized/animals/` (helfigur 768 px, portræt 1024 px), 3,6 MB mod 49 MB. Fejler en WebP, bruges PNG'en.
* v0.2-tegningerne har selv den cremefarvede kant, så de får kun en blød skygge. De gamle får stadig kanten i CSS.

### Næste grafikbatch

```
unzip ny_batch.zip -d /tmp/batch
python3 tools/grafik.py /tmp/batch     # kopierer PNG, fletter manifestet, laver WebP og assets/grafik.js
node tools/lydliste.cjs                # siger, hvilke lydfiler de nye arter mangler
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
```

Nye arter skal have en plads i `KD.SCENER`, før de står i finalen (pladser for planlagte arter kan skrives ind i forvejen). Fjern arten fra `UDEN_LYD` i `test_flow.cjs`, når dens lydfiler er lavet.

## Start

Ren HTML, CSS og JavaScript. Intet byggetrin og ingen server.

```
python3 -m http.server 8000      # i denne mappe
# åbn http://localhost:8000/
```

Spillet kan også åbnes direkte fra en statisk vært (GitHub Pages). Alle stier er relative.

## Mapper

* `index.html`, `style.css`
* `src/data.js`: alt indhold. 25 arter, disketter, levesteder og replikker. En ny art er to billeder og én linje her.
* `src/lyd.js`: én lyd ad gangen. Færdige lydfiler først, ellers enhedens danske stemme som nødløsning, ellers stille.
* `src/spil.js`: skærme og spillogik (én fælles motor for alle disketter).
* `assets/`: grafikpakken med de oprindelige stier og filnavne (`02_animals` til `06_feedback`, `manifest.json`), `fonts/` (Fredoka, OFL) og `07_audio/`.
* `assets/07_audio/voice/`: 94 lydfiler med Isabella. `LYDMANUS.md` har teksten til hver fil. `lydfiler.js` siger, hvilke filer der findes.
* `tools/`: `test_flow.cjs` (robot), `lydliste.cjs` (laver `lydfiler.js` og `LYDMANUS.md`), `billeder.py` (skærmbilleder til pixellearning.dk).

## Sådan spiller man

1. Start: ét tryk låser lyden op.
2. Hjem: fem disketter (Fugle, Pattedyr, Smådyr, Vanddyr, Alle dyr). Dyrelyde, Bogstaver og Tal står nederst som "kommer senere".
3. Find dyret: tre dyr pr. opgave (standard igen fra v0.3). Tavlen øverst læser opgaven op igen. Forkert svar: "Det var ikke helt rigtigt. Prøv igen", samme dyr på samme pladser. Efter to forkerte vinker det rigtige dyr. Rigtigt svar: navnet kommer frem, og stemmen siger "Ja, det er rigtigt! Det er en rødhals."
4. Fem opgaver er en runde. Bladene viser, hvor langt man er.
5. Finalen (fra v0.3): til slut står alle diskettens dyr samlet i én naturscene ("Nu er alle dyrene samlet. Kan du finde dem igen?"), og barnet finder rundens dyr igen. Er der færre end tre af dem i scenen, fyldes op med andre dyr fra scenen. Et fundet dyr får et flueben og kan ikke vælges igen. Fugle: haven (10). Pattedyr: bøgeskoven (7, uden sælen). Smådyr: blomsterengen (7). Vanddyr: søen (3, uden sælen). Alle dyr: bøgeskoven (12).
6. Bogen øverst til højre: Lær dyrene at kende. Tryk på et dyr, se portrættet og hør navnet.
7. Tandhjulet på hjemskærmen (til en voksen): lyd til og fra, 3, 4 eller 6 dyr pr. opgave, finale til eller fra, og om næste opgave kommer af sig selv. Gemmes kun på enheden.

## Regler i motoren

* Scenen vælges ud fra måldyrets levesteder. Den bruges kun, hvis alle dyr i opgaven hører hjemme der. Ellers er baggrunden neutral, så en sæl aldrig står i en skovsø.
* Scenerne står i `KD.SCENER` i `src/data.js`: baggrund og en plads (x og y i procent, og om dyret vender mod venstre) for hvert dyr. Pladserne er sat efter de nuværende baggrunde og skal ses efter, når der kommer nye. På højkant bruges et gitter i stedet for pladserne.
* Størrelsen i scenen følger `str` (stor, mellem, lille, mini). Insekter og sneglen er forstørret, så de kan rammes (mindst 64 px).
* Hvert dyr spørges højst én gang pr. runde. Pladserne blandes ved ny opgave, ikke ved forkert svar.
* Et svar ad gangen: hurtige tryk tæller kun én gang. Hjem og indstillinger stopper lyd og ventende skift.
* Dyrenes egne lyde afspilles kun, hvis `dyrelyd` er sat på arten. Ingen er sat endnu.

## Lyd

Isabella fra ElevenLabs (voice_id gIfqD5jrnhkFu8ENVbXC, model eleven_v4), mono mp3, 64 kbit/s. Filnavnene følger rapporten: `voice/questions/find_<id>.mp3`, `voice/names/<id>.mp3`, `voice/correct/correct_<id>.mp3`, `voice/categories/<diskette>.mp3`, `voice/system/` og `voice/feedback/`. Nye replikker: skriv dem i `src/data.js`, lav filen, og kør `node tools/lydliste.cjs`.

## Test

```
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
```

291 tjek i hovedløs Chrome, alle grønne 3/12 (v0.3: runden har tre dyr, finalen viser alle diskettens dyr, rundens dyr spørges igen, forkert svar bevarer mål og pladser, fundne dyr kan ikke vælges igen, spil igen, finale slået fra, og seks skærmformater uden at dyr dækker hinanden): alle 88 PNG og 30 SVG findes, 25 arter med to billeder hver, start, diskettevalg, forkert svar bevarer mål, valg og pladser, hint efter to forkerte, hurtige tryk tæller én gang, runde på fem, spil igen, hjem afbryder, placeringen varierer, levested passer til alle dyr på alle fem disketter, indstillinger, Lær, alle replikker har lyd, rigtige lydfiler spiller til ende, manglende lydfil stopper ikke spillet, og seks skærmformater (telefon og tablet, på tværs og på højkant) med 3, 4 og 6 dyr.

## Ikke testet

* Rigtige telefoner og tablets, iPhone og Safari, lyden på en telefon.
* Børn.
* Ingen har lyttet de 87 lydfiler igennem (udtale af fx "vinbjergsneglen" og "dagpåfugleøjet").

## Kendte mangler

* Grafik: 40 dyr og 8 baggrunde er i lav opløsning. Baggrundene vises derfor slørede. `naturen_om_natten.png` (175 x 48) og `heden`s natdyr bruges ikke. Ræven har rester af baggrund i hjørnerne, og husskaden har en løs streg under halen.
* Stenhumlen på billedet har gule bånd. En stenhumle er sort med rød bagkropsspids, så billedet ligner en anden humle. Skal tegnes om eller omdøbes.
* Levesteder og latinske navne i `src/data.js` er mit bud og ikke fagligt gennemgået (`zoologi: false`).
* Ingen dyrelyde (kræver rigtige optagelser med licens). Disketten Dyrelyde er derfor ikke aktiv.
* Ingen pauseknap: der er ingen tid i spillet, og indstillingerne virker som pause.
* Scenerne: baggrundene er slørede, så en gren eller et hegn kan ikke ses tydeligt. Fuglene i træet svæver derfor lidt. Spættet sæl er ikke i nogen scene (kræver en kystscene med flere dyr). Gråanden står på græsset i haven.
* Ikke bygget: profilkort, dyrebog med klistermærker, juleudgave, fakta om dyrene.
* Vinbjergsneglen ligger i mappen `insects` i grafikpakken, men er en snegl. I spillet står den på disketten Smådyr.
