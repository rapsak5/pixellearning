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

Alle 1282 replikker har lyd på dansk, engelsk og tysk (12/12 2026), også maskiner, der endnu ikke er tegnet: spørgsmål, rigtigt svar, navn, disketter og Lær-bogen (fakta på dansk). ElevenLabs eleven_v4 with-timestamps, klippet i stilheden mellem sætningerne. Fra 12/12 komprimeret til mono 32 kHz 40 kbit/s (36 % mindre, 12 MB i alt), så lyden hentes hurtigere. Manuskriptet står i `assets/07_audio/LYDMANUS.md`.

## Forhaandshentning (12/12 2026)

Saa snart startskaermen er vist, henter spillet alle aktive maskiner (helfigur, saa portraet) og al lyd paa det valgte sprog i baggrunden, fire filer ad gangen (`forhaandshent` i `src/spil.js`, `KD.lyd.hentEn` i `src/lyd.js`). Rækkefoelge: helfigurer, spoergsmaal og faelles replikker, portraetter, Laer-bogen. Et sprogskift henter det nye sprogs lyd. Med `?test=1` er den slaaet fra, medmindre `forhaand=1` staar i adressen. Dansk: 220 filer, ca. 9,8 MB.

## Både og Forsvaret (12/12 2026)

* To nye disketter med 15 maskiner hver, alle 30 tegnet i ChatGPT (hold 27 til 37, plus 30b).
  * **Både** (`baade`, finalescene `havet`): robåd, motorbåd, tankskib, krydstogtskib, sejlskib (niveau 1), kajak, jolle, katamaran, gummibåd, vandscooter, luftpudebåd, isbryder, hjuldamper, sandsuger, vindmølleskib (niveau 2). Sejlbåden bliver på Havnen.
  * **Forsvaret** (`forsvaret`, finalescene `oevelsesterraenet`): kampvogn, jagerfly, transportfly, militærhelikopter, militærlastbil (niveau 1), pansret mandskabsvogn, minerydder, bjærgningskampvogn, brolægger, terrænbil, radarfly, tankfly, fregat, ubåd, militærambulance (niveau 2). Store platforme, ingen droner, missiler eller bomber. Ingen nationale mærker, flag eller numre.
* Kampvognens helfigur fra hold 32 er brugt. Hold 32b (ren profil) fik camouflage og passer ikke til portrættet.
* Lyd til de to disketter blev lavet 12/12 sammen med resten.

## Status 12/12 2026 aften

* 116 af 121 maskiner er tegnet og med i spillet, og alle ti disketter er aktive. Nye i aften: hammer og skruetrækker (ChatGPT, hold 38) redningsbåd, akutlægebil, containerskib, færge og 32 maskiner mere fra Gemini (Havnen, Lufthavnen, Skinner og dele af Værktøj).
* Mangler tegning: tang, haandsav, tommestok, boremaskine, skruemaskine. Mangler portræt (helfiguren bruges): vinkelsliber. Finalebaggrunde mangler til otte disketter (tegnet himmel og jord bruges).
* Gemini-billeder hentes fra chatten "Børnespil Maskingrafik" ved at tegne billedet (blob) på et canvas og gemme det som PNG med et beskrivende filnavn (Chromes download-knap i Gemini virkede ikke), stages fra Overførsler, fritlægges (hvid baggrund, `huller` til lukkede hvide felter) og skaleres til 1296 px.

## Ændringer 12/12 aften (Kaspers ønsker)

* Kun sidebilleder (helfigur) bruges overalt: valg, Lær-bogen, dagens maskine og niveaukortet. De skrå portrætter bruges ikke længere, og nye portrætter tegnes ikke.
* Runde ikoner (dagens maskine, niveaukort) viser hele maskinen med `object-fit: contain`, så intet beskæres eller strækkes.
* Hurtigere tempo: 120 ms (før 300) fra "rigtigt" til næste opgave, 400 ms (før 700) efter "Vidste du det?", 80 ms (før 180) mellem replikker. Mærkerne "rigtigt" og "ikke helt rigtigt" hentes ved start, så de vises med det samme.

## Status 13/12 2026 morgen: alt tegnet

* Alle 121 maskiner har sidebillede (helfigur), og alle ti disketter har en malet finalebaggrund. De sidste fem værktøjer (tang, håndsav, tommestok, boremaskine, skruemaskine) og otte baggrunde er tegnet i Gemini 13/12.
* Al lyd findes (1282 replikker). Alle test grønne.
