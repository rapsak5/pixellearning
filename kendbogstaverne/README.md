# Kend bogstaverne og tallene (version 1.0, live 24/12 2026)

Et lyttespil for børn på cirka 3 til 6 år. Barnet vælger en diskette og et niveau, stemmen siger opgaven, og barnet trykker. Bygget 11. december 2026 på Kend Dyrenes motor (`../kenddyrene/`). Designet står i projektets `claude/kend-bogstaverne-design.md`.

**Live 24/12 2026, ikke længere prototype.** Ingen fagperson har set ordlisterne.

## Fire disketter, tre niveauer

* **Bogstaver:** find bogstavet, bogstavballoner, hvilket billede starter med B, stort og lille (A og a, på niveau 3 b, d, p, q), hvad mangler i rækken.
* **Tal (antal):** hvor mange jordbær, appelsiner, kirsebær eller æbler i kurven, pærer på træet, stjerner på himlen, ænder i søen (række, bunker eller spredt), prikker på terningen (to terninger på niveau 3), tryk N ting ned i kurven (tryk i kurven tager en op, grøn knap tjekker), hvor er der flest, find kortet med lige så mange, find tallet.
* **Ord:** hør ordet og find billedet, se billedet og find ordet, første bogstav mangler, byg ordet med brikker.
* **Regning (mængder):** og en til (to eller tre grupper), fuglen spiser (musvitten fra Kend Dyrene), del mellem den røde og den blå tallerken.

Niveauerne står i `KB.NIVEAU` i `src/spil.js`. Fem opgaver pr. runde, et klaret niveau giver en stjerne (pr. sprog, gemt på enheden). Niveauerne åbner et ad gangen (kan slås fra i indstillingerne).

## Filer

* `src/data.js`: sprog, alfabeter (dansk med ÆØÅ, engelsk, tysk med ÄÖÜß), ord pr. bogstav med billede, ting at tælle, talnavne og alle replikker.
* `src/klodser.js`: træklodser med bogstaver og tal (SVG i kode med Fredoka, så Æ, Ø, Å, Ä, Ö, Ü og ß altid er rigtige), balloner, terninger, kort, kurv, tallerkener, træ og enkle reserver til tingene, der tælles.
* `src/spil.js`: skærme, motor og de 17 minispil. `KB.robot()` løser den aktuelle opgave (bruges af testen).
* `src/lyd.js`: Kend Dyrenes lyd.js. Lydfil først, ellers enhedens egen stemme.
* `assets/billeder/kd/`: tegninger genbrugt fra Kend Dyrene (WebP). `assets/billeder/ny/`: nye tegninger fra Gemini. `assets/billeder.js` siger, hvilke der findes.
* `assets/lyd/`: lydfiler pr. sprog og `lydfiler.js` (tekst til fil). `LYDMANUS.md` har alle sætninger.

## Værktøjer

```
python3 tools/disketter.py                  # de fire disketter paa tre sprog
python3 -I tools/billeder.py /sti/til/mappe  # nye tegninger: <id>.jpg paa hvid baggrund -> fritlagt PNG og WebP
node tools/replikker.cjs                    # alle saetninger pr. sprog (tools/replikker.json og assets/lyd/LYDMANUS.md)
python3 tools/lyd_kd.py                     # genbrug Kend Dyrenes lydfiler med samme tekst, og skriv lydfiler.js
# test (fra repoets rod, med python3 -m http.server 8765 &):
NODE_PATH=/opt/npm-tools/node_modules node kendbogstaverne/tools/test_v01.cjs [mappe-til-skaermbilleder]
```

## Lyd

Stemmerne er Isabella (dansk), Jane (engelsk) og Irene (tysk), eleven_v4, som i Kend Dyrene. ElevenLabs-kvoten var brugt op 11/12, så kun de sætninger, der findes ordret i Kend Dyrene, har lydfil (fx "Det var ikke helt rigtigt. Prøv igen.", "Hest.", "Fox."). Resten læses af enhedens egen stemme. Ny lyd: lav filerne ud fra `assets/lyd/LYDMANUS.md`, læg dem i `assets/lyd/<sprog>/`, tilføj tekst og fil i `tools/lydkort.json`, og kør `python3 tools/lyd_kd.py`.
