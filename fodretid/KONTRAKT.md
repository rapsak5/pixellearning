# Fodretid i Zoo: aftale mellem motor og grafik

Spillet ligger i `pixellearning/fodretid/` og vises på https://pixellearning.dk/fodretid/.
Fable har bygget motoren, banerne og testene. Opus tegner grafikken og skriver replikker, foderdata, quiz og "Vidste du?".
Denne fil er aftalen. Spillet kører allerede fra start til slut med pladsholdergrafik, så alt herunder kan leveres lidt ad gangen.

## Faste rammer

* Ren canvas uden build-trin. Alt hænger på `window.OD`. Scripts indlæses i fast rækkefølge i `index.html`.
* Kunst tegnes i 320x180 (`OD.a`) og skaleres 2x op. Tekst og UI tegnes af motoren i 640x360.
* 16-bit pixelgrafik tegnet i kode med `OD.sp` (tegnrækker) og `OD.draw` (kode), som i odderens `art.js` og `art2.js`. Ingen billedfiler.
* Generel zoologisk have. Intet zoo-navn, intet kundenavn og intet togspor nogen steder.
* Alt, der læses op, står i `src/indhold.js` under nøgler, der begynder med `say`. Brug aldrig tankestreger i tekst.
* Juleflaget `OD.XMAS` (december eller `?jul=1`) giver sne, nissehue på dyrepasseren og nissehue på de dyr, der har et hue-anker.

## Hvem ejer hvad

**Opus ejer** (og må frit omskrive):

| Fil | Indhold |
| --- | --- |
| `src/art.js` | Fælles sprites: dyrepassere, foder, kasse, boble, farer, skilt, ikoner, juleting |
| `src/art2.js` | Dyr (idle, glad, nej tak, ikon), quizbilleder og baggrunde til skærmene |
| `src/worlds/w1.js`, `w2.js`, `w3.js` | Temaer pr. bane (kun tegning) |
| `src/indhold.js` | Navne, replikker, foderdata, quiz og "Vidste du?" |
| `SPOERGSMAAL.md` | Usikre fakta som spørgsmål til kunden |

**Fable ejer** (Opus ændrer dem ikke): `index.html`, `kunde.js`, `src/core.js`, `src/pladsholder.js`, `src/patterns.js`, `src/levels.js`, `src/engine.js`, `src/tutorial.js`, `src/screens.js`, `src/stemme.js`, `tools/*`, `README.md`.
`src/stemme-klip.js` og `lyd/` laves af lydproduktionen ud fra `tools/replikker.json`.

Opus må ikke ændre motoren. Mangler der noget i motoren, så skriv det i slutrapporten.

## Indlæsning (rækkefølge i index.html)

```
kunde.js
src/stemme.js  src/stemme-klip.js
src/core.js
src/pladsholder.js      (motorens register, hjælpere, pladsholdersprites og pladsholdertemaer)
src/art.js  src/art2.js (Opus: overskriver sprites med samme navn)
src/worlds/w1.js  w2.js  w3.js   (Opus: overskriver temaer med samme id)
src/indhold.js          (Opus)
src/patterns.js  src/levels.js  src/engine.js  src/tutorial.js  src/screens.js
```

Motoren slår altid sprites op ved navn, når der tegnes. Derfor er det nok at registrere en sprite med samme navn som pladsholderen.

## Sprites

```js
OD.def('f_bambus', OD.sp(['..g..','.gg..'], {g:'#5ab04a'}, '#1c3a14'));         // tegnrækker, palet, omrids
OD.def('kasse',   OD.draw(24, 12, x => { OD.rr(x, 0, 0, 24, 12, 2, '#a8743a'); }, '#3a2008'));   // kode, omrids
```

`OD.def(navn, canvas)` registrerer. `OD.S(navn)` henter. `__zoo.todo` viser de navne, der stadig er pladsholdere.
Størrelserne herunder er det FÆRDIGE canvas, altså med omrids. Omrids lægger 1 pixel til på alle sider, så en figur på 48x32 tegnes som `OD.draw(46, 30, ..., omrids)`. Ankre regnes også i det færdige canvas. Står der "højst", er det maksimum.
Alt, der står på jorden, tegnes med fødderne på nederste række. Motoren stiller dem på stiens jordlinje.

### Dyrepassere (4 figurer)

| Navn | Størrelse | Bemærkning |
| --- | --- | --- |
| `p0_gaa0` til `p3_gaa3` | 48x32 | Figur 0 til 3, gangbillede 0 til 3. Passeren går mod højre og skubber trillebøren. Passeren fylder x 0 til 18, trillebøren x 18 til 47. Trillebøren er TOM i tegningen |
| `p0_staa0` til `p3_staa1` | 20x32 | Figuren står og ser ud mod spilleren. Billede 1 vinker |

Faste ankre i gangbilledet: foderet stilles med bunden midt i trillebørens kasse i punktet (34,20). Klokken hænger med midten i (22,12) og tegnes af motoren (spriten `klokke`), så tegn den ikke selv. Toppen af hovedet er i (9,1). I ståbilledet er toppen af hovedet i (10,1). Nissehuen sættes der.
De fire figurer skal være lette at skelne (hår, hud, kasket, farve på tøj). Navnene står i `OD.PASSERE` i `indhold.js`.

### Foder

| Navn | Størrelse | Bemærkning |
| --- | --- | --- |
| `f_<foderid>` | højst 16x14 | Ét billede pr. foder. Bruges i kassen, i trillebøren, i tænkeboblen, i HUD (2x) og i quizzen (op til 4x). Skal kunne kendes i 1x |

Pladsholderne hedder `f_bambus`, `f_koed`, `f_hoe`, `f_blade`, `f_frugt`, `f_graes`, `f_sild`, `f_fisk`. Nyt foder: tilføj det i `OD.FODER` og tegn `f_<id>`.

### Dyr

For hvert dyr i `OD.DYR`:

| Navn | Størrelse | Bemærkning |
| --- | --- | --- |
| `a_<id>` | højst 44x36 | Venter. Dyret ser mod VENSTRE (mod dyrepasseren) |
| `a_<id>_b` | samme | Valgfri: andet ventebillede (blink, hale). Motoren skifter mellem de to |
| `a_<id>_glad` | samme | Spiser og er glad |
| `a_<id>_nej` | samme | "Nej tak": hovedet drejet lidt væk, lukkede øjne. Motoren ryster selv spriten fra side til side |
| `i_<id>` | 12x12 | Ansigt som ikon til HUD (tegnes 2x) |

De tre store billeder skal have samme størrelse og hovedet samme sted. Ankre (valgfri, i `a_<id>`):

```js
OD.anker('a_giraf', {boble: [8, 0], hue: [9, 1]});   // boble: hvor tænkeboblens spids ender. hue: toppen af hovedet
```

Uden `boble` sættes boblen over dyrets venstre tredjedel. Uden `hue` får dyret ingen nissehue.
Pladsholderdyr: `rpanda`, `tiger`, `elefant`, `giraf`, `abe`, `flodhest`, `zebra`, `pingvin`, `sael`, `isbjoern`.

### Ting i banen

| Navn | Størrelse | Bemærkning |
| --- | --- | --- |
| `kasse` | 24x12 | Åben foderkasse. Motoren stiller foderet i den, så det stikker op |
| `boble` | 24x22 | Tænkeboble med spidsen nederst til venstre. Feltet x 4 til 20, y 2 til 16 skal være lyst og tomt (her tegnes foderet) |
| `hegn` | 56x12 | Hegn lige bag dyret. Dyret står foran hegnet, og dyrepasseren går forbi bag dem begge. Et tema kan have sit eget (`sprites:{hegn: ...}`), fx en iskant i Arktis |
| `skilt`, `skilt_ok` | 14x26 | Checkpoint: pæl med flag nede og flag oppe. Står i kanten over den øverste sti |
| `quiz` | 16x16 | Quizkasse med spørgsmålstegn. Ligger på alle tre stier på én gang |
| `pote` | 9x9 | Gyldent poteaftryk, som man samler for point |
| `pyt`, `mudder`, `isplet` | 24x8 | Flade farer på stien: vandpyt, mudderpøl, glat is |
| `and`, `and_b`, `and_flyv` | 16x13 | And, der går mod venstre (to gangbilleder), og et billede hvor den flakser væk. `_flyv` er valgfri |
| `perlehoene`, `perlehoene_b`, `perlehoene_flyv` | 16x13 | Perlehøne (Savannen) |
| `maage`, `maage_b`, `maage_flyv` | 20x12 | Måge, der flyver mod venstre (Arktis og hav) |

Farerne er venlige. Intet blod, ingen tænder, ingen skræmte dyr.

### Ikoner og småting

| Navn | Størrelse | Bemærkning |
| --- | --- | --- |
| `heart`, `heartOff` | 9x8 | Hjerter i HUD (tegnes 2x) |
| `star`, `starOff` | 11x11 | Stjerner |
| `hand` | 12x13 | Peg-hånd |
| `klokke` | 7x8 | Klokken på trillebøren |
| `klokkeIkon` | 11x12 | Klokke til den runde knap (tegnes 3x) |
| `skaal` | 12x9 | Foderskål, ikon for "dyr fodret" |
| `trillebor` | 16x12 | Tom trillebør som ikon i HUD |
| `bogIkon` | 12x12 | Dyrebogen |
| `w_asien`, `w_savanne`, `w_arktis` | 16x16 | Verdensikoner |
| `xmasHat` | 15x12 | Nissehue til dyrepasseren. Kvasten hænger bagud (mod venstre) |
| `xmasHatS` | 9x7 | Lille nissehue til dyrene |
| `q_<navn>` | højst 36x24 | Ekstra billeder til quizsvar. Alle andre spritenavne kan også bruges som svar |

### Baggrunde til skærmene (320x180, dækkende)

| Navn | Skærm | Hold fri (i 320x180) |
| --- | --- | --- |
| `bg_title` | Startskærm: morgen ved zooens port. Porten har et tomt skilt uden navn | Titlen står i y 14 til 62. Knap eller profilkort i x 56 til 264, y 96 til 172. Lydknap øverst til højre. Kundens linje øverst i midten |
| `bg_vaelg` | Vælg din dyrepasser | Titel i y 8 til 28. Fire kort i y 33 til 136. Knap nederst i midten (y 143 til 174) |
| `bg_kort` | Kort over haven set skråt oppefra, tre områder fra venstre mod højre | Banernes pladser står herunder. Panel i y 124 til 178 |
| `bg_bog` | Dyrebogen | Roligt mønster. Hele fladen dækkes af kort |
| `bg_slut` | Slutskærm: aften, dyrene er mætte | Titlen i y 8 til 52. Panel i x 80 til 240, y 64 til 124. Knapper i y 130 til 156. De fodrede dyr går selv langs bunden (fødder i y 172) |

Banernes pladser på kortet (midten af den runde knap, i 320x180):
Asien (38,98) (68,72) (100,96). Savannen (138,70) (170,98) (202,70). Arktis og hav (238,96) (268,68) (298,94).
Motoren tegner selv knapperne, stjernerne og verdensskiltene (i y 40 til 56 over hvert område). Tegn gerne en sti mellem pladserne.

`OD.drawSnow(ctx, t, yMax)` må gerne erstattes med pænere sne.

## Tema-API (én pr. bane)

Tema-id'erne er `asien1`, `asien2`, `asien3`, `savanne1`, `savanne2`, `savanne3`, `arktis1`, `arktis2`, `arktis3`. Et tema er kun tegning.

```js
OD.theme('asien2', {
  col: '#e0703a',                       // UI-farve (ellers verdensfarven)
  bg(ctx) {},                           // 320x180, tegnes én gang: himmel og det fjerneste. Kun y 0 til 46 ses
  layers: [{speed: .3, w: 320, h: 40, y: 8, make(ctx) {}}],   // parallakselag bag stierne (træer, anlæg). Skal kunne gentages i bredden w
  ground: {make(ctx) {}},               // 320x134, tegnes én gang, ligger fra y 46 og ned og ruller med fart 1. Skal kunne gentages
  back(ctx, g, t) {},                   // pynt bag ting og figurer, hvert billede
  front(ctx, g, t) {},                  // forgrund, hvert billede
  sprites: {hegn: canvas, skilt: 'andetNavn'},   // egne sprites kun i denne bane
  sne: true                             // false slår julesneen fra i banen
});
```

De tre stier har jordlinjer i y 78, 110 og 142 (i `ground` er det y 32, 64 og 96). Figurer og ting står med fødderne på linjen og fylder opad.
Flade farer ligger 2 pixels under linjen, måger flyver 9 pixels over. Stierne skal være tydelige og lyse nok til, at pytter og poter kan ses. Nederst (y 150 til 180) ligger billedinstruktionen ofte, så hold det roligt.
Hjælpere i `OD.K`: `grad(ctx, y0, h, [farver])`, `prik(ctx, seed, n, farver, y0, y1)`, `mix(c1, c2, t)`. `g.dist` er, hvor langt man er kommet, og `g.progress` går fra 0 til 1 efter, hvor mange dyr der er fodret.
Tegn ikke store flader pixel for pixel i `back` og `front`.

## indhold.js

Alt er data. Motoren læser felterne herunder og intet andet. Nøgler, der begynder med `say`, læses op og ender i `tools/replikker.json` (kør `node tools/replikker.cjs`).
Tekst, der vises, skrives med STORE bogstaver (skrifttypen har kun store). Vist tekst må ikke bruge tegn uden for A til Å, 0 til 9 og `.,!?:/+%`.

```js
OD.VERDENER = [{id:'asien', navn:'ASIEN', col:'#e0703a', dark:'#a84a20', ikon:'w_asien'}, ...];   // tre styk, rækkefølgen er fast

OD.PASSERE = [{navn:'ALMA', say:'Alma.'}, ...];            // fire styk

OD.FODER = {
  bambus: {navn:'BAMBUS', say:'Bambus.'},                  // spriten hedder f_<id>
};

OD.DYR = {
  rpanda: {navn:'RØD PANDA',
    mad: [{f:'bambus',                                     // første linje er dyrets standardfoder
           sayVil:'Den røde panda vil have bambus.',
           sayTak:'Mums! Den røde panda spiser bambus.',
           sayNej:'Nej tak. Den røde panda vil have bambus.',
           kilde:'Hvor står det, at dyret får dette foder'}],
    bog:'DEN RØDE PANDA SPISER MEST BAMBUS.',              // vises i dyrebogen, højst 2 linjer a 60 tegn
    sayBog:'Rød panda. Den røde panda spiser mest bambus.',
    kilde:'...'},
};

OD.BANER = {                     // nøglen er banens id fra levels.js (samme som tema-id)
  asien2: {navn:'BAMBUSLUNDEN',  // højst 16 tegn
    kort:'TEKST PÅ KORTET, HØJST 3 LINJER A 34 TEGN',
    say:'Læses op i starten af banen.',
    did:'VIDSTE DU-TEKST, HØJST 2 LINJER A 70 TEGN', sayDid:'Samme tekst til oplæsning.', kildeDid:'...',
    quiz: {q:'SPØRGSMÅL, HØJST 38 TEGN',
      a: [{n:'SVAR 1', s:'spritenavn'}, {n:'SVAR 2', s:'spritenavn'}, {n:'SVAR 3', s:'spritenavn'}],   // 2 eller 3 billedsvar
      ok: 1,                     // indeks for det rigtige svar. Lad det stå forskellige steder fra bane til bane
      fact:'FAKTA, HØJST 2 LINJER A 74 TEGN', kilde:'...',
      say:'Quizkassen! Spørgsmålet og svarene. Tryk på et billede.',
      sayOk:'Rigtigt! Fakta. Du får et ekstra hjerte.',
      sayNo:'Ikke helt. Fakta.'}},
};

OD.TXT = {vis: {...}, say: {...}};   // faste tekster til skærme og øvebane. Behold alle nøgler, ret kun teksten.
                                     // vis vises, say læses op. Se den midlertidige indhold.js for alle nøgler
```

Regler for replikkerne:

* Hver replik er en hel, fast sætning. Motoren sætter aldrig ord sammen. Den kan læse to hele replikker efter hinanden (fx stjerner og derefter "Vidste du?").
* `sayVil`, `sayTak` og `sayNej` skrives for hvert par af dyr og foder.
* Tal læses ikke op som cifre. Skriv "tre stjerner".
* Hvilket foder en bane bruger, står i `levels.js` som `dyr:['rpanda', {a:'elefant', f:'hoe'}]`. Et dyr uden `f` får sit første foder. Bytter Opus dyr eller foder, så ret `OD.DYR` og `OD.FODER`, og skriv i slutrapporten, hvilke dyr-id'er banerne skal bruge. Samme id med nyt indhold kræver ingen ændring i `levels.js`.
* Hvert dyr i en bane skal have sit eget foder, ellers er der intet at vælge imellem (testen fejler). I Arktis og hav har pladsholderne derfor `sild`, `fisk` og `koed`.
* Banerne bruger lige nu: asien1 `rpanda`, `tiger`. asien2 `rpanda`, `elefant`. asien3 `rpanda`, `tiger`, `elefant`. savanne1 `giraf`, `zebra`. savanne2 `abe`, `flodhest`, `giraf`. savanne3 `giraf`, `zebra`, `abe`, `flodhest`. arktis1 `pingvin`, `sael`. arktis2 `sael`, `isbjoern` (plus `sild` som lokkefoder). arktis3 `pingvin`, `sael`, `isbjoern`.
* Øvebanen (asien1) bruger banens to første dyr, vandpytten og anden. Teksterne i `OD.TXT.vis.tut` og `OD.TXT.say.tut` nævner dem ved navn, så ret dem, hvis dyrene byttes.
* Farernes typer er `pyt` og `and` (Asien), `mudder` og `perlehoene` (Savannen), `isplet` og `maage` (Arktis og hav). Mågen koster et hjerte, men tager ikke foderet, så alle dyr altid kan få mad. Andre fugle eller farer kræver en linje i `levels.js` og `patterns.js` (skriv det i slutrapporten).
* Fakta tjekkes med kilde. Usikre ting skrives i `SPOERGSMAAL.md`.

## Sådan afleveres

1. Tegn og skriv i de filer, Opus ejer.
2. `node tools/replikker.cjs` skriver alle replikker til `tools/replikker.json`.
3. Kør testene (se README). `test_play` og `test_flow` skal være grønne. `test_flow` tjekker også, at hver bane har indhold, at alle spritenavne i quiz og foderdata findes, og at vist tekst kun bruger tegn, skrifttypen har.
4. `__zoo.todo` i browserens konsol skal være tom, når grafikken er færdig.

## Ændringer

* 3/12 2026: første udgave, skrevet før motoren.
* 3/12 2026: rettet efter motoren blev bygget: størrelser gælder det færdige canvas med omrids, hegnet står bag dyret, quizkassen ligger på alle tre stier, dyrebogens tekst må være 2 linjer a 60 tegn, friområder på baggrundene er målt efter de færdige skærme, og listen over banernes dyr og farer er tilføjet.
* 4/12 2026 (v1.2): nye farer `krat` (står fast, temaerne i Savannen og Arktis bruger `krat_sav` og `krat_sne`) og `gaest` (tre gæster `gaest0` til `gaest2` med gangbillede `_b`, går til side, når klokken ringer). Tegnet af Opus i `art.js`. Fire nye replikker i `OD.TXT.say`: `gaest`, `krat`, `poter` og `poteHjerte`.
