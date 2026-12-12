# Kend maskinerne (prototype 0.2, 11/12 2026)

Søsterspil til Kend Dyrene. Samme motor: barnet vælger en diskette, stemmen siger "Find gravkoen", og barnet trykker. Otte disketter med 91 maskiner (Byggepladsen, Byen, Bondegården, Udrykning, Værktøj, Havnen, Lufthavnen, Skinner). Dansk, engelsk og tysk.

**Live som prototype på pixellearning.dk/kendmaskinerne/ (11/12).** Flisen på forsiden er mærket Prototype og linker hertil. Spillet har noindex som Kend Dyrene. 18 af 91 maskiner er tegnet (hold 1 til 6).

## Niveauer

* Niveau 1: tre tydeligt forskellige maskiner pr. opgave (diskettens kendteste).
* Niveau 2: fire maskiner pr. opgave, også de mere ens (fx gravko, minigraver, rendegraver, hjulgraver).
* Niveau 3: finalen. Alle diskettens maskiner i én scene, fem skal findes. Uden malet baggrund bruges en tegnet himmel og jord.

## Filer

* `src/data.js`: laves af `gen_data.py` ud fra `maskiner.py` (Claudes arbejdsmappe). Navne på tre sprog, tysk akkusativ, niveau, størrelse, zone og fakta til Lær-bogen.
* `src/spil.js`, `src/lyd.js`, `style.css`, `index.html`: Kend Dyrenes motor med få ændringer (finale på niveau 3, alle maskiner kan spørges efter, malet startskærm, Lær-bogen uden Alle-diskette).
* `assets/02_machines/<kategori>/<id>_helfigur.png` og `_portraet.png`: tegninger fra ChatGPT (masterfiler). `assets/optimized/`: WebP til spillet.
* `tools/grafik.py [hold.zip ...]`: pakker hold fra ChatGPT ud, tjekker alfa, laver WebP, `manifest.json` og `assets/grafik.js`. En maskine kommer selv med, når helfiguren findes.
* `tools/lydliste.cjs`: laver `assets/07_audio/lydfiler.js` og `LYDMANUS.md` (976 replikker på tre sprog).
* `tools/disketter.py`: disketterne som SVG på tre sprog.
* `tools/test_flow.cjs`: robot i hovedløs Chrome. `NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs [mappe]` (`SKALA=2` for skarpe skærmbilleder).

## Lyd

Kun de seks fælles replikker fra Kend Dyrene findes (forkert svar, niveauer, Vidste du det?). ElevenLabs havde 0 credits 11/12 (nulstilles 12/12 kl. 05.43 dansk tid). Indtil filerne er lavet, læser telefonens stemme op på det valgte sprog. Manuskriptet står i `assets/07_audio/LYDMANUS.md`.

## Forhaandshentning (12/12 2026)

Saa snart startskaermen er vist, henter spillet alle aktive maskiner (helfigur, saa portraet) og al lyd paa det valgte sprog i baggrunden, fire filer ad gangen (`forhaandshent` i `src/spil.js`, `KD.lyd.hentEn` i `src/lyd.js`). Rækkefoelge: helfigurer, spoergsmaal og faelles replikker, portraetter, Laer-bogen. Et sprogskift henter det nye sprogs lyd. Med `?test=1` er den slaaet fra, medmindre `forhaand=1` staar i adressen. Dansk: 220 filer, ca. 9,8 MB.
