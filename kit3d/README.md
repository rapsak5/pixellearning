# kit3d: fælles motor til 3D-prototyperne

Trukket ud af Skraldehelten 24/12 2026. Bruges af fire prototyper med én øvebane hver:

| Mappe | Spil | Greb |
|---|---|---|
| `majegvaeremed/` | Må jeg være med? | Tryk på det, du vil gøre: hende, der står alene, og ham, der faldt |
| `klartiltoget/` | Klar til toget | Tryk for at stoppe bag den gule streg, sig det til en voksen, vent ved døren |
| `musen/` | Musen på biblioteket | Hold fingeren nede for at liste, slip, når nogen kigger op |
| `jegkanselv/` | Jeg kan selv | Se vejret, og tryk på tøjet i den rigtige rækkefølge |

- `engine.js` tegning, efterbehandling, kamera, tweens, partikler, tryk, ringe, pegehånd og undertekst. `daylight()` og `roomlight()` sætter lys.
- `kid.js` børn og voksne med valgfrit hår, tøj og humør (`makeKid`), og bolden.
- `audio.js` musik og effekter i kode. Tale er Isabella (ElevenLabs, eleven_v4), én mp3 pr. replik i spillets `lyd/`. Teksten står i `LINES` øverst i spillets `spil.js`.
- Three.js, skrifter og materialer hentes fra `../skraldehelten/` (vendor, fonts, js/world.js, js/textures.js, js/cast.js). Flyt ikke de filer.
- `lav_side.py` skriver `index.html` til alle fire spil og lægger listen over lydfiler ind. Kør den, når en lydfil kommer til: `python3 kit3d/lav_side.py`. En replik uden lydfil vises som undertekst.
- Test: `python3 -m http.server 8765` i repoets rod og `NODE_PATH=/opt/npm-tools/node_modules node kit3d/tools/test_<mappe>.cjs`. Sæt `SKUD=/en/mappe` for skærmbilleder. Robotten spiller hele øvebanen på tværs og på højkant, også de forkerte valg.
