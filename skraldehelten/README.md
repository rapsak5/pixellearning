# Skraldehelten

3D-spil om affaldssortering for børn, der ikke kan læse endnu. Prototype v0.2 med én øvebane. Live på /skraldehelten/ (noindex), salgsside på /skraldehelten-spil.

- `js/main.js` spil, kamera og efterbehandling. `js/world.js` gården. `js/cast.js` helt, måge, spande og skrald. `js/textures.js` materialer og skilte. `js/audio.js` musik, lydeffekter og oplæsning.
- `lyd/` Isabellas 25 replikker (ElevenLabs). Teksten til hver fil står i `lyd/LYDMANUS.md`. Ret en fil ved at gemme den nye med samme navn.
- `vendor/` Three.js 0.180.0 (MIT). `fonts/` Titan One og Baloo 2 (OFL). Intet hentes fra andre sider.
- Test: `python3 -m http.server 8765` i repoets rod og `NODE_PATH=/opt/npm-tools/node_modules node skraldehelten/tools/test_flow.cjs [mappe]`.
