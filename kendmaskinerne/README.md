# Kend maskinerne (prototype 0.3, 12/12 2026)

Søsterspil til Kend Dyrene. Samme motor: barnet vælger en diskette, stemmen siger "Find gravkoen", og barnet trykker. Ti disketter med 121 maskiner (Byggepladsen, Byen, Bondegården, Udrykning, Værktøj, Havnen, Lufthavnen, Skinner, Både, Forsvaret). Dansk, engelsk og tysk.

**Live som prototype på pixellearning.dk/kendmaskinerne/ (11/12).** Flisen på forsiden er mærket Prototype og linker hertil. Spillet har noindex som Kend Dyrene. Se tegnestatus nedenfor og i manifest.json.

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

## Både og Forsvaret (12/12 2026)

* To nye disketter med 15 maskiner hver, alle 30 tegnet i ChatGPT (hold 27 til 37, plus 30b).
  * **Både** (`baade`, finalescene `havet`): robåd, motorbåd, tankskib, krydstogtskib, sejlskib (niveau 1), kajak, jolle, katamaran, gummibåd, vandscooter, luftpudebåd, isbryder, hjuldamper, sandsuger, vindmølleskib (niveau 2). Sejlbåden bliver på Havnen.
  * **Forsvaret** (`forsvaret`, finalescene `oevelsesterraenet`): kampvogn, jagerfly, transportfly, militærhelikopter, militærlastbil (niveau 1), pansret mandskabsvogn, minerydder, bjærgningskampvogn, brolægger, terrænbil, radarfly, tankfly, fregat, ubåd, militærambulance (niveau 2). Store platforme, ingen droner, missiler eller bomber. Ingen nationale mærker, flag eller numre.
* Kampvognens helfigur fra hold 32 er brugt. Hold 32b (ren profil) fik camouflage og passer ikke til portrættet.
* Ingen lyd til de to disketter endnu. Telefonens stemme læser op.
