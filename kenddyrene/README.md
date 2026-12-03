# Kend Dyrene (prototype v0.2)

Et lyttespil for børn på cirka 2 til 5 år. Barnet vælger en diskette, hører "Find rødhalsen" og trykker på dyret. Bygget 3. december 2026 ud fra `Kend_Dyrene_Claude_overleveringsrapport.md` og grafikpakken `Kend_Dyrene_88_assets_prototype.zip` (ChatGPT).

**Det er en prototype.** Tegningerne er foreløbige (48 af 58 billeder er i lav opløsning), ingen dyr er fagligt gennemgået, og ingen har lyttet lydfilerne igennem.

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
* `assets/07_audio/voice/`: 87 lydfiler med Isabella. `LYDMANUS.md` har teksten til hver fil. `lydfiler.js` siger, hvilke filer der findes.
* `tools/`: `test_flow.cjs` (robot), `lydliste.cjs` (laver `lydfiler.js` og `LYDMANUS.md`), `billeder.py` (skærmbilleder til pixellearning.dk).

## Sådan spiller man

1. Start: ét tryk låser lyden op.
2. Hjem: fem disketter (Fugle, Pattedyr, Smådyr, Vanddyr, Alle dyr). Dyrelyde, Bogstaver og Tal står nederst som "kommer senere".
3. Sceneniveauet (standard fra v0.2): alle dyrene på disketten står samlet i én naturscene, og stemmen spørger efter dem ét ad gangen, til alle er fundet. Et fundet dyr får et flueben og kan ikke vælges igen. Fugle: haven med 10 fugle. Pattedyr: bøgeskoven med 7 (sælen er ikke med i en skov). Smådyr: blomsterengen med 7. Vanddyr: søen med 3 (sælen er ikke med i en sø). Alle dyr: bøgeskoven med 12.
   Find dyret med 3, 4 eller 6 dyr (vælges under tandhjulet): tre dyr som standard. Tavlen øverst læser opgaven op igen. Forkert svar: "Det var ikke helt rigtigt. Prøv igen", samme dyr på samme pladser. Efter to forkerte vinker det rigtige dyr. Rigtigt svar: navnet kommer frem, og stemmen siger "Ja, det er rigtigt! Det er en rødhals."
4. Fem opgaver er en runde. Bladene nederst viser, hvor langt man er.
5. Bogen øverst til højre: Lær dyrene at kende. Tryk på et dyr, se portrættet og hør navnet.
6. Tandhjulet på hjemskærmen (til en voksen): lyd til og fra, niveau (Scene, 3, 4 eller 6 dyr pr. opgave), og om næste opgave kommer af sig selv. Gemmes kun på enheden.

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

270 tjek i hovedløs Chrome, alle grønne 3/12 (147 fra v0.1 plus sceneniveauet: alle dyr står i scenen, forkert svar bevarer mål og pladser, fundne dyr kan ikke vælges igen, hvert dyr spørges én gang, og seks skærmformater uden at dyr dækker hinanden): alle 88 PNG og 30 SVG findes, 25 arter med to billeder hver, start, diskettevalg, forkert svar bevarer mål, valg og pladser, hint efter to forkerte, hurtige tryk tæller én gang, runde på fem, spil igen, hjem afbryder, placeringen varierer, levested passer til alle dyr på alle fem disketter, indstillinger, Lær, alle replikker har lyd, rigtige lydfiler spiller til ende, manglende lydfil stopper ikke spillet, og seks skærmformater (telefon og tablet, på tværs og på højkant) med 3, 4 og 6 dyr.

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
