# TANDFEEN: kontrakt mellem motor (Fable) og grafik/indhold (Opus)

Spillet kører allerede fra start til slut med pladsholdergrafik og pladsholdertekster. Opus skifter grafik og tekster ud ved at skrive i sine egne filer. Motoren må ikke ændres. Mangler noget i motoren, så skriv det i `SPOERGSMAAL.md` under "Til Fable".

Alt hænger på `window.OD` (samme navn som i Odder-motoren). Ingen moduler, intet build-trin. Kunst tegnes i 320x180 og skaleres 2x op. Tekst og UI tegnes af motoren i 640x360.

## 1. Hvem ejer hvad

| Fil | Ejer | Indhold |
| --- | --- | --- |
| `index.html`, `kunde.js` | Fable | Skal og kundefil |
| `src/core.js`, `patterns.js`, `engine.js`, `tutorial.js`, `borste.js`, `screens.js`, `levels.js`, `replikker.js`, `tools/*` | Fable | Motor, baner som data, børsteleg, børsteur, skærme |
| `src/pladsholder.js` | Fable | Spriteregister, alle pladsholdere, pladsholdertemaer og pladsholderscener. Røres ikke |
| `src/stemme.js` | fælles | Afspiller lydfiler. Røres ikke |
| `src/art.js` | **Opus** | Feer, ting, farer, ikoner, klistermærker, quizbilleder |
| `src/art2.js` | **Opus** | Munden, store sprites, scener til skærmene (start, vælg fe, kort, børsteleg, børsteur, album, slut), jul |
| `src/worlds/w1.js`, `w2.js`, `w3.js` | **Opus** | Temaer til de ni baner |
| `src/indhold.js` | **Opus** | ALLE tekster: replikker, quiz, Vidste du, navne på feer, baner og verdener |
| `src/stemme-klip.js`, `lyd/*.mp3` | hovedsessionen | Laves ud fra `tools/replikker.json` |
| `SPOERGSMAAL.md` | begge | Spørgsmål til kunden og til Fable |

Rækkefølgen i `index.html`: stemme, stemme-klip, kunde, core, pladsholder, **indhold**, replikker, patterns, levels, engine, tutorial, borste, **art, art2, worlds/w1 til w3**, screens. Opus' grafikfiler ligger efter pladsholderne og vinder derfor altid.

Regler for Opus:
* Tegn alt i kode med `OD.sp` (tegnrækker) eller `OD.draw` (kode). Ingen billedfiler.
* Registrér med samme navn som pladsholderen: `OD.def('tand', canvas)`. Så bruger motoren den uden andre ændringer.
* `window.__tand.todo` er listen over pladsholdere, der endnu ikke er tegnet: spritenavne, `tema:<id>`, `scene:<id>` og `mund`. Lige nu 94. Målet er en tom liste. (`fe0Stor0` osv. står ikke på listen, fordi de er valgfri.)
* Tegn aldrig store flader pixel for pixel i funktioner, der kører hver frame (`back`, `front`, `anim`, mundens `draw`). Statiske ting tegnes én gang og gemmes.
* Figurer vender næsen mod højre.
* Ingen tekst i grafikken (motoren skriver al tekst). Ingen adresser, skilte med navne, klinikker eller logoer.

## 2. Tegnehjælpere

```js
OD.def('navn', OD.sp(['.ww.','wwww'], {w:'#fff'}, '#2a1a14'));          // tegnrækker, palet, omrids (omridset lægger 1 pixel på hver side)
OD.def('navn', OD.draw(20, 12, x => { OD.rr(x,0,0,20,12,3,'#7a5230') }, '#2a1608'));   // tegnet med kode, valgfrit omrids
OD.S('navn')                       // hent en sprite
OD.R(ctx,x,y,w,h,farve)  OD.rr(ctx,x,y,w,h,radius,farve)  OD.ell(ctx,cx,cy,rx,ry,farve)  OD.line(ctx,x0,y0,x1,y1,farve)
OD.gradV(ctx,x,y,w,h,[[0,'#rrggbb'],[1,'#rrggbb']])   // lodret forløb med raster
OD.rng(seed)  OD.mod(n,m)  OD.clamp(v,lo,hi)  OD.K.mix(c1,c2,t)
OD.stars(ctx,n,seed,yMax)  OD.cloud(ctx,cx,cy,w,farve)  OD.drawSnow(ctx,t,yMax)
OD.XMAS                            // sandt i december og med ?jul=1
```

## 3. Sprites

Størrelser er i kunstpixels inklusive omrids. Står der "fast", skal størrelsen holdes, fordi motoren regner med den. Ellers er størrelsen vejledende (højst cirka 25% større), og motoren læser spritens rigtige størrelse.

### Feer (fire styk, indeks 0 til 3)

| Navn | Størrelse | Note |
| --- | --- | --- |
| `fe0Fly0` til `fe0Fly3` (og fe1, fe2, fe3) | 30x26 fast | Flyver mod højre. Fire billeder med vingeslag (afspilles 8 pr. sekund). Kroppens midte ved (15,13). Hovedet øverst til højre, issen ved cirka (19,5). Tryllestav eller tandbørste i hånden er fint |
| `fe0Stor0`, `fe0Stor1` (og fe1, fe2, fe3) | 60x52 fast | Stor udgave til vælg din fe, startskærm, børsteleg og børsteur. To billeder. Valgfri: mangler de, skalerer motoren `Fly` op |
| `xmasHat` | 12x9 | Nissehue. Tegnes med øverste venstre hjørne ved (14,-2) på `Fly` og (28,-4) i dobbelt størrelse på `Stor` |

De fire feer skal kunne kendes fra hinanden på farve og form (hår, kjole, vinger), ikke kun på navnet. Navnene står i `indhold.js`.

### Ting man samler

| Navn | Størrelse | Note |
| --- | --- | --- |
| `tand` | 10x11 | Mælketand. Point og tæller i HUD |
| `boerste` | 18x8 | Tandbørste. Fylder børstemåleren |
| `pasta` | 16x9 | Tandpastatube. Fylder børstemåleren |
| `glimt`, `glimtP` | 7x7 | Stjernestøv i to farver. Små point |
| `noegle` | 10x12 | Gylden nøgle (Tandslottet). Kan skiftes pr. bane med temaets `sprites` |
| `tandKlister` | 22x20 | En tand, der sidder fast i klistret slik. Feen flyver ind i den og gør den fri |
| `tandGlad` | 12x12 | Den befriede tand, der flyver væk |
| `quiz` | 16x16 | Quizboblen |
| `checkpoint` | 12x26 | Står på bunden mellem bølgerne (fx en lille lygte eller et flag) |

### Farer

| Navn | Størrelse | Opførsel |
| --- | --- | --- |
| `bakterie` | 14x13 | Gynger op og ned. Skal se drillesyg ud, ikke uhyggelig |
| `bakterie2` | 14x13 | Driver selv mod feen. Anden farve |
| `bolsje` | 14x10 | Står stille |
| `slikkepind` | 10x18 | Står stille |
| `karamel` | 13x10 | Står stille |
| `vingummi` | 12x13 | Gynger |
| `boble` | 13x13 | Sodavandsboble. Gynger og driver langsomt |
| `bobleStor` | 18x18 | Driver hurtigere |
| `stangTop1`, `stangTop2` | 14x52, 14x86 fast | Barriere fra oven (slikstang, lakridssnor e.l.), der spærrer 1 eller 2 højder |
| `stangBot1`, `stangBot2` | 14x43, 14x77 fast | Barriere fra bunden |
| `bossBakterie` | 56x56 | Kæmpebakterien i Havnen. Skrumper, når man samler tandpasta. Ikke uhyggelig |
| `bossPort` | 60x100 | Tandslottets port. Kan overtages helt af temaets `drawBoss` |

### HUD, ikoner og pynt

| Navn | Størrelse | Note |
| --- | --- | --- |
| `heart`, `heartOff` | 9x8 fast | Hjerter |
| `star`, `starOff` | 11x11 fast | Stjerner |
| `hand` | 12x13 fast | Pegehånden i billedinstruktioner |
| `ikonBoerst` | 22x22 | Ikonet på BØRST-knappen (børste med skum) |
| `ikonUr` | 26x20 | Børsteur-knappen: tandbørste og ur |
| `ikonAlbum` | 14x14 | Album-knappen |
| `ikonTand`, `ikonBakterie` | 12x12 | Missionsikoner |
| `wHjem`, `wBy`, `wFe` | 12x12 | Ikon for hver verden |
| `maerke0` til `maerke8` | 24x24 fast | Klistermærke for hver bane til tandalbummet |
| `maerkeUr` | 24x24 fast | Klistermærke for børsteuret |
| `maerkeTom` | 24x24 fast | Tom plads i albummet |

### Børsteleg og børsteur

| Navn | Størrelse | Note |
| --- | --- | --- |
| `boersteStor` | 72x18 fast | Stor tandbørste set fra siden, hovedet til venstre med børsterne opad. Klatten lander ved (10,2) |
| `pastaTube` | 44x20 | Tandpastatube med åbningen mod venstre |
| `pastaKlat` | 7x5 | Lille klat tandpasta (på størrelse med en lillefingernegl) |
| `boersteMund` | 34x12 | Børsten, der bevæger sig i munden |

Munden registreres med `OD.defMund` (se afsnit 6).

### Quizbilleder

Hvert billedsvar er en sprite, som `indhold.js` peger på med navn. Brug gerne ting, der findes i forvejen (`tand`, `boerste`, `bolsje`). Nye billeder hedder `q<Navn>` (fx `qAeble`, `qVand`) og er højst 28x24. Motoren skalerer dem op 2 til 4 gange.

## 4. Tema-API pr. bane (`src/worlds/*.js`)

Et tema er kun tegning. Feen flyver i tre højder: `OD.LY = [58, 92, 126]`, og står ved x = 92. Bunden starter ved y = 152. HUD dækker cirka de øverste 30 pixels i venstre og højre side.

```js
OD.theme('bad', {
  col: '#7ae8d8',                 // UI-farve til måler og mission (ellers verdensfarven)
  bg(ctx) {},                     // statisk baggrund 320x180. Tegnes én gang og gemmes
  layers: [                       // parallakselag bagfra og frem
    {speed: .3, w: 320, h: 120, y: 30, make(ctx) {}},      // gemmes og gentages for hver w pixels
    {speed: .6, draw(ctx, off, g, t) {}}                   // eller tegnes hver frame (hold det let)
  ],
  ground: {h: 28, make(ctx) {}},  // bund 320 bred, ruller med banens fart. false = ingen bund (fx over tagene)
  drawProgress(ctx, p, g, t) {},  // missionens fremdrift p fra 0 til 1 (fx lys der tændes)
  back(ctx, g, t) {},             // pynt bag ting og fe
  front(ctx, g, t) {},            // forgrund eller mørke oven på alt
  motes: {n: 16, col: 'rgba(255,255,255,.5)', vy: -6, drift: .6},   // små partikler (støv, stjerner, bobler)
  sprites: {noegle: canvas},      // egne sprites kun i denne bane (vinder over de fælles)
  drawBoss(ctx, boss, g, t) {},   // overtager tegningen af bossen: boss.hp, boss.goal, boss.t, boss.win, boss.flash
  bossWin(ctx, k, g, t) {}        // sejrsanimation, k går fra 0 til 1
});
```

`g` er banens tilstand: `g.t` tid, `g.dist` distance, `g.progress`, `g.lane`, `g.y`, `g.boss`. Sne i juleudgaven tegner motoren selv oven på temaet.

De ni tema-id'er:

| Bane | Id | Sted | Farer i banen | Særligt |
| --- | --- | --- | --- | --- |
| 1 | `bad` | Badeværelset (øvebane) | bakterie, bolsje | Scriptet i trin |
| 2 | `vaerelse` | Børneværelset | bakterie, bolsje | Saml tænder |
| 3 | `tage` | Over tagene | bakterie, boble, bolsje | Børst bakterier væk. Ingen bund |
| 4 | `gaden` | Gaden | bakterie2, slikkepind, boble, stang | Saml tænder |
| 5 | `parken` | Parken | bakterie, karamel, vingummi | Befri tænder fra klister |
| 6 | `havnen` | Havnen | bakterie2, boble, bolsje | Boss: Kæmpebakterien (`bossBakterie`, plads x 236 til 300, y 40 til 130) |
| 7 | `slikskov` | Slikskoven | slikkepind, karamel, vingummi, stang | Befri tænder |
| 8 | `sodavand` | Sodavandssøen | boble, bobleStor, bakterie2 | Børst bobler og bakterier væk |
| 9 | `slot` | Tandslottet | bakterie, bobleStor, karamel, stang | Boss: Porten (`bossPort`, plads x 250 til 320, y 40 til 152). Saml nøgler |

Byen er en neutral dansk by om natten: ingen adresser, ingen kendte bygninger, ingen klinikker.

## 5. Scener til skærmene (`src/art2.js`)

```js
OD.scene('title', {
  bg(ctx) {},            // statisk 320x180, gemmes
  anim(ctx, t) {}        // valgfrit: let animation oven på (blinkende stjerner, røg fra skorsten)
});
```

| Id | Skærm | Hold fri til motoren (kunstpixels) |
| --- | --- | --- |
| `title` | Startskærm: natten over en neutral dansk by | Titlen står i x 60 til 260, y 12 til 60. Feen flyver ved x 20 til 80, y 60 til 100. Knapper og profilkort i y 112 til 180 |
| `select` | Vælg din tandfe | Fire kort i y 30 til 118, navn og knap i y 124 til 176. Baggrunden må gerne være rolig |
| `map` | Kort over de tre verdener | Banernes prikker (se under). Nederste panel y 132 til 180. Overskrift y 0 til 20 |
| `leg` | Børstelegen efter hver bane (badeværelse, tæt på) | Munden står i x 60 til 260, y 30 til 150. Feen står til venstre (x 2 til 62) eller højre (x 258 til 318) for munden. I første trin ligger børsten ved x 88 til 232, y 92 til 128 med tuben over. Instruktion nederst y 142 til 170 i midten |
| `ur` | Børsteuret | Munden i x 20 til 220, y 44 til 164. Nedtælling og fire felter til højre x 226 til 316, y 24 til 100. Feen står ved x 252 til 312, y 104 til 156. Knapper øverst y 0 til 28 |
| `album` | Tandalbum | Ti pladser i to rækker a fem: x 32 til 284, y 37 til 135 (hver 36x36 med navn under). Tekstkasse y 150 til 176. Lys baggrund bag pladserne, for navnene er mørke |
| `end` | Slutskærm ved Tandslottet | Tekst i y 8 til 50, kasse i y 76 til 140 |

Banernes prikker på kortet (kunstpixels, midten af prikken). Tegn en sti mellem dem, og tegn de tre verdener omkring dem:

| Bane | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| x | 30 | 60 | 90 | 132 | 162 | 192 | 236 | 266 | 296 |
| y | 104 | 80 | 104 | 80 | 104 | 80 | 104 | 80 | 54 |

Verden 1 (Hjemme) ligger i x 10 til 110, verden 2 (Byen om natten) i x 112 til 212, verden 3 (Feernes land) i x 216 til 320. Tandslottet står ved bane 9.

## 6. Munden

Munden bruges i børstelegen og i børsteuret. Den ses forfra som i et spejl: skærmens venstre er "venstre".

```js
OD.defMund({
  w: 200, h: 120,                                   // fast
  kvarter: [                                        // felter i munden, målt fra mundens øverste venstre hjørne
    {x: 22,  y: 14, w: 76, h: 40},                  // 0 oppe venstre
    {x: 102, y: 14, w: 76, h: 40},                  // 1 oppe højre
    {x: 22,  y: 66, w: 76, h: 40},                  // 2 nede venstre
    {x: 102, y: 66, w: 76, h: 40}                   // 3 nede højre
  ],
  base(ctx) {},                                     // statisk: læber, mund, tunge og rene tænder. 200x120, gemmes
  plak(ctx, k, ren, t) {}                           // tegner plak og små bakterier i kvarter k. ren går fra 0 (beskidt) til 1 (ren)
});
```

Motoren tegner selv børsten, skum, pilen, feen og glimtet, når et kvarter er rent. `kvarter` må flyttes, så de passer til tegningen, men rækkefølgen er fast.

## 7. Indhold (`src/indhold.js`)

Én fil med alt, der står på skærmen, og alt, der læses op. Formatet er `window.TF_INDHOLD = {...}`. Se den midlertidige fil for alle felter. Strukturen (nøglerne) må ikke ændres, kun teksterne.

Regler:
* Tekst på skærmen skrives med STORE bogstaver. Skrifttypen har kun: A til Å, 0 til 9, mellemrum og `. , ! ? : / + %`. Ingen tankestreger og ingen bindestreger.
* Alt, der læses op, står i felter, hvis navn starter med `say` eller slutter på `Say` (`say`, `sayOk`, `sayNo`, `sayTouch`, `didSay`, `winSay` og alt inde i objektet `say`). Hver tekst bliver til én lydfil. `tools/replikker.cjs` samler dem i `tools/replikker.json`.
* Motoren sætter kun hele replikker sammen (fx `say.klar` + banens `say`). Skriv derfor hver replik, så den kan stå alene.
* Ingen tal i replikker (tal læses ikke op). Ingen navne, børn selv skriver. Feernes faste navne må gerne læses op.
* Korte sætninger til børn på 3 til 7 år. Venligt, aldrig skræmmende, ingen løftet pegefinger.
* Fakta om tænder tjekkes med kilde (Sundhedsstyrelsen, Tandlægeforeningen e.l.). Er noget usikkert, så skriv det i `SPOERGSMAAL.md`.

### En bane

```js
baner: {
  vaerelse: {
    name: 'BØRNEVÆRELSET',                       // højst 16 tegn
    d: 'KORT TEKST TIL KORTET.',                 // højst cirka 60 tegn
    say: 'Læses op i banens intro.',
    mission: {text: 'SAML MÆLKETÆNDERNE', say: 'Læses op, når banen går i gang.'},
    boss: {name: 'KÆMPEBAKTERIEN', say: '...', winTxt: 'SÅDAN!', winSay: '...'},      // kun bane 6 og 9
    did: 'VIDSTE DU-TEKST PÅ SKÆRMEN, HØJST 2 LINJER A 70 TEGN.',
    didSay: 'Samme fakta til oplæsning.',
    kilde: 'Hvor fakta kommer fra (vises ikke i spillet)',
    quiz: {
      q: 'SPØRGSMÅL PÅ SKÆRMEN?',                // højst 38 tegn
      say: 'Quizboblen! Spørgsmålet og svarene læst op. Tryk på et billede.',
      a: [{n: 'ÆBLE', s: 'qAeble'}, {n: 'SLIK', s: 'bolsje'}],      // 2 eller 3 billedsvar. n højst 12 tegn, s er et spritenavn
      ok: 0,                                     // indeks for det rigtige svar. Lad det stå forskellige steder fra bane til bane
      fact: 'FAKTA PÅ SKÆRMEN EFTER SVARET, HØJST 2 LINJER A 74 TEGN.',
      kilde: 'Kilde til fakta (vises ikke)',
      sayOk: 'Rigtigt! Fakta. Du får et ekstra hjerte.',
      sayNo: 'Ikke helt. Fakta.'
    }
  }
}
```

### Feer, verdener og faste replikker

```js
feer: [{navn: 'LUNA', say: 'Luna.', om: 'KORT LINJE PÅ KORTET'}, ... fire styk],
verdener: [{name: 'HJEMME', short: 'HJEMME'}, {name: 'BYEN OM NATTEN', short: 'BYEN'}, {name: 'FEERNES LAND', short: 'FEERNES LAND'}],
say: { klar, proevIgen, maalerFuld, vaelgFe, ... },        // alle faste replikker, se filen
tekst: { titel, vaelg, kort, slut, tak, ... },                    // tekst på skærmene, læses ikke op
oeve: { intro: {say}, move: {txt, txtKey, sayTouch, sayKey}, tand: {txt, say}, fare, maaler, boerst, quiz, slut: {say} },   // øvebanens trin
leg: { pasta: {txt, say}, kvarter: [{txt, say} x4], slut: {txt, say} },     // børstelegen
ur: { klar: {txt, say}, kvarter: [{txt, say} x4], slut: {txt, say} }        // børsteuret
```

## 8. Det Opus ikke skal røre

Regler, point, fart, baner, mønstre, fangbokse, skærmenes opbygning, knapper, gem, testkroge og test. Vil Opus have noget ændret der, så skriv det i `SPOERGSMAAL.md` under "Til Fable".

## 9. Sådan tjekker Opus sit arbejde

```
cd /home/claude/pixellearning/tandfeen
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs      # robot spiller alle 9 baner, skærmbilleder i tools/shots/
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs      # alle skærme med berøring
node tools/replikker.cjs                                            # skriver tools/replikker.json
```

Begge test skal stadig være grønne, og `window.__tand.todo` skal være tom (test_play skriver antallet).

`node tools/replikker.cjs` advarer, hvis en replik har tal eller tankestreg. `tools/test_stemme.cjs` fejler, indtil hovedsessionen har lavet lydfilerne. Indtil da bruger spillet telefonens danske stemme, hvis den findes.

Skift mellem feer i test med `__tand.st.fe = 2`. Hop til en bane med `__tand.start(5)`. Børsteuret hurtigt: `?fart=30`. Jul: `?jul=1`. Spring børstelegen over under tegnearbejde: `?leg=0`. Kig skærmbillederne i `tools/shots/` igennem.

## 10. Regler i spillet (til replikker og billedinstruktioner)

* Mælketand 50 point. Stjernestøv 10. Tandbørste og tandpasta 20 og et hak i børstemåleren. Måleren har 4 hak.
* Fuld måler: BØRST-knappen blinker nederst til højre. Et tap hvor som helst fejer alle farer foran feen væk med en bølge af skum.
* Fare koster et hjerte. Tre hjerter. Nul hjerter giver PRØV IGEN fra sidste checkpoint. Der er aldrig game over.
* Quiz: 2 eller 3 billedsvar. Rigtigt svar giver et ekstra hjerte (højst fem). Forkert koster intet.
* Stjerner: gennemført, mission klaret, højst ét hjerte mistet.
* Missioner: bane 2, 4, 6 og 9 saml mælketænder. Bane 3 og 8 børst farer væk. Bane 5 og 7 befri klistrede tænder. Bane 6 boss: saml 6 tandbørster eller tandpasta, så skrumper Kæmpebakterien. Bane 9 boss: saml 6 gyldne nøgler, så åbner porten.
* Børstelegen: et tap for tandpasta, derefter 6 strøg pr. kvarter i rækkefølgen oppe venstre, oppe højre, nede venstre, nede højre. Gør barnet ingenting, hjælper feen selv.
* Børsteuret: 2 minutter, 30 sekunder pr. kvarter i samme rækkefølge.
