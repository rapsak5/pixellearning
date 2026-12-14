# Kløvergården V3.01: balance, tidslag og kort (del H, 14/12 2026)

Rapporten er lavet med balance-robotten i `tools/bot.cjs`. Tabellerne herunder kan laves igen med `node tools/bot.cjs rapport`,
og én spillertype ses med `node tools/bot.cjs dage flittig` (eller `doven`, `glemsom`). `tools/test_v301_samling.cjs` tjekker målene.

## Robotten (forslag 20)

Robotten spiller 30 dage fra mandag 14/12 kl. 7, lige efter øvebanen. Den bruger reglerne i `src/sim` uden browser.

| Spillertype | Besøg | Hvor længe |
|---|---|---|
| Flittig | hver time fra kl. 7 til 22 (16 om dagen) | 6 min |
| Doven | kl. 8, 15 og 20 | 10 min |
| Glemsom | kl. 19, men ikke dag 4, 9, 10, 16, 22, 23 og 28 | 15 min |

Det første besøg den første dag er 30 minutter for alle. Plager, vejr, ræv og hænder er slået fra, så forløbet er det samme hver gang.

I et besøg gør robotten én ting ad gangen, sådan som et barn ville: henter opgaver og dagens gave, høster og samler (også sten, stammer og
kløverblade fra naturprojekterne), henter fra husene og gårdbutikkens kasse, leverer sedler og smider dem ud, den ikke kan nå (efter 6 timer for
den flittige, 20 for de andre), fylder og sender grøntkassen, fodrer, starter husene med den største portion, der kan laves (helst det, sedlerne
mangler), stiller forædlede varer i gårdbutikken, sælger overskud, giver kompost og sår. Den sår den afgrøde, der giver flest mønter frem til
næste besøg, og prøver hver ny afgrøde mindst én gang. Så køber den: først det, opgaven vil have, så det vigtige (nyt hus, nyt dyr, naturprojekt,
ny slags frugttræ og siloen, når laden er over 60 % fuld), og ellers det billigste (marker, træer, buske, dyr, værkstedet, udvidelser,
portioner, ting og pynt for mønter). Den sparer op til det vigtige, når det koster højst tre gange det, den har. Ø-mærket kommer af sig selv,
når kravene er klaret, og robotten tager imod det.

"Vigtigt" er genrens mål: nyt hus eller et hus gjort større, nyt dyr, flere dyr i et nyt trin, siloens næste trin, et naturprojekt og en ny
slags frugttræ. "Mønterne hober sig op" betyder, at man ved dagens slut har mere end det dobbelte af det dyreste, man kan købe lige nu
(eller over 20.000 mønter, når der intet er at købe).

## Det, jeg ændrede

* **Niveauerne** (`KG.NIVEAU_XP` og `KG.NIVEAU_STEP` i `src/data/crops.js`). Før kom den flittige til niveau 8 første dag, men til niveau 57
  efter to uger og 140 efter 30 dage, fordi del B, C og D giver meget mere erfaring (husene, sedlerne, grøntkassen, sten og stammer).
  Nu: niveau 2 til 10 lidt billigere (niveau 10 ved 1.300 i stedet for 2.050), og derefter stiger det cirka 40 % pr. niveau op til niveau
  20 (48.000), og så 14.000 pr. niveau. Resultat: den flittige når niveau 10 første dag, 20 efter to uger og 25 efter 30 dage.
* **Sene marker er dyrere** (`REGLER.markPris`): fra mark nr. 24 stiger prisen 18 % pr. mark (5.000 til 98.500 mønter). Marker er låst af
  niveauet, så det rammer kun den, der spiller meget. Den dovne og den glemsomme mærker det næsten ikke.
* **Priser efter prisreglen fra del B**: salat 9 (før 6), porrer 29 (før 24), agurker 27 (før 24), squash 20 (før 15), selleri 58 (før 57)
  og græskar 62 (før 63) mønter. Så gælder del B's regel igen: jo længere en afgrøde tager, jo færre mønter pr. minut
  (`node tools/pristabel.cjs`). Asparges er flerårig og ikke med i reglen.
* **De nye varer fra del A kan bruges** (del D): salat, porrer, agurker, squash, selleri, asparges, hvide asparges, artiskokker, græskar, pærer
  og kirsebær står nu på modtagernes lister og kan komme på sedlerne. Pærer, kirsebær og hvide asparges kan komme i grøntkassen.
  `tools/kaeder.cjs` fandt tre blindgyder (hvide asparges, pærer og kirsebær). Nu er der ingen.

## Tabellerne

### Flittig (hver time kl. 7 til 22, 6 min)

| Dag | Besøg | Niveau | Mønter ved dagens slut | Højest | Kløverblade | Marker | Låst op (nye niveauer) | Købt og bygget (det vigtige) |
|---|---|---|---|---|---|---|---|---|
| 1 | 16 | 10 (+9) | 509 | 1.237 | 130 | 9 | kartofler, fuglekasser, tårnfalkekasse, kvasbunke, gulerødder, får, feromonfælder, mølle, mosteri, stendige, grøntkassen, 3 sedler, lange sedler, kål, løbeænder, insektnet, bageri, gårdbutik, blomstereng, løg, køer, syltehus, læhegn, regntag, drivhus, mejeri, vandhul, flere høns, 7 rum i grøntkassen, 4 sedler, salat, grise, porrer, flere løbeænder, agurker, flere får, 8 rum i grøntkassen, 5 sedler, pæretræ, flere køer | høns, løbeænder, får, kvasbunke, køer, silo trin 2, pæretræ |
| 2 | 16 | 12 (+2) | 1.436 | 2.702 | 282 | 10 | squash, flere grise, selleri, 9 rum i grøntkassen, 6 sedler | mølle, grise, mosteri, gårdbutik, syltehus, stendige, silo trin 3 |
| 3 | 16 | 13 (+1) | 1.529 | 4.739 | 463 | 12 | kirsebærtræ | bageri, blomstereng, drivhus, kirsebærtræ, mejeri |
| 4 | 16 | 14 (+1) | 116 | 7.051 | 675 | 15 | asparges | læhegn, vandhul, flere høns |
| 5 | 16 | 15 (+1) | 1.241 | 6.249 | 921 | 16 | artiskokker | flere løbeænder, silo trin 4 |
| 6 | 16 | 16 (+1) | 2.005 | 8.349 | 1.153 | 20 | græskar | flere får, møllen større, flere grise |
| 7 | 16 | 17 (+1) | 2.563 | 10.890 | 1.376 | 23 |  | mosteriet større, gårdbutikken større |
| 8 | 16 | 17 | 1.545 | 15.055 | 1.581 | 24 |  | flere køer, silo trin 5, syltehuset større |
| 9 | 16 | 18 (+1) | 641 | 12.487 | 1.791 | 27 |  | bageriet større, drivhuset større |
| 10 | 16 | 18 | 1.272 | 15.133 | 1.989 | 28 |  | mejeriet større, møllen større |
| 11 | 16 | 19 (+1) | 4.917 | 14.794 | 2.187 | 29 |  | gårdbutikken større, mosteriet større |
| 12 | 16 | 19 | 4.225 | 19.838 | 2.387 | 29 |  | syltehuset større, bageriet større |
| 13 | 16 | 19 | 34 | 20.536 | 2.580 | 29 |  | silo trin 6, drivhuset større |
| 14 | 16 | 20 (+1) | 6.073 | 23.353 | 2.792 | 31 |  | møllen større, mejeriet større |
| 15 | 16 | 20 | 20.300 | 28.202 | 2.997 | 31 |  |  |
| 16 | 16 | 20 | 25.813 | 39.488 | 3.185 | 31 |  | mosteriet større |
| 17 | 16 | 21 (+1) | 25.137 | 43.579 | 3.384 | 32 |  | syltehuset større, bageriet større |
| 18 | 16 | 21 | 34.673 | 52.685 | 3.589 | 32 |  | drivhuset større |
| 19 | 16 | 21 | 68.189 (hober sig op) | 72.052 | 3.784 | 32 |  | mejeriet større |
| 20 | 16 | 22 (+1) | 116.984 (hober sig op) | 116.984 | 4.002 | 34 |  |  |
| 21 | 16 | 22 | 183.495 (hober sig op) | 184.796 | 4.211 | 34 |  |  |
| 22 | 16 | 22 | 290.329 (hober sig op) | 290.479 | 4.433 | 34 |  |  |
| 23 | 16 | 23 (+1) | 343.154 (hober sig op) | 344.980 | 4.644 | 35 |  |  |
| 24 | 16 | 23 | 434.978 (hober sig op) | 435.291 | 4.856 | 35 |  |  |
| 25 | 16 | 24 (+1) | 464.245 (hober sig op) | 536.023 | 5.073 | 37 |  |  |
| 26 | 16 | 24 | 547.259 (hober sig op) | 547.259 | 5.285 | 37 |  |  |
| 27 | 16 | 24 | 640.243 (hober sig op) | 640.681 | 5.500 | 37 |  |  |
| 28 | 16 | 25 (+1) | 695.019 (hober sig op) | 699.658 | 5.730 | 38 |  |  |
| 29 | 16 | 25 | 774.167 (hober sig op) | 774.167 | 5.934 | 38 |  |  |
| 30 | 16 | 25 | 883.720 (hober sig op) | 884.083 | 6.156 | 38 |  |  |

Mål: niveau 10 efter dag 1, 20 efter dag 14, 25 efter dag 30. Længst mellem to vigtige ting de første 3 dage: 7 besøg. Derefter: 11 dage. Sidste vigtige ting: dag 19. Dage, hvor mønterne hober sig op: 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30.

### Doven (kl. 8, 15 og 20, 10 min)

| Dag | Besøg | Niveau | Mønter ved dagens slut | Højest | Kløverblade | Marker | Låst op (nye niveauer) | Købt og bygget (det vigtige) |
|---|---|---|---|---|---|---|---|---|
| 1 | 3 | 4 (+3) | 24 | 577 | 22 | 6 | kartofler, fuglekasser, tårnfalkekasse, kvasbunke, gulerødder, får, feromonfælder, mølle, mosteri, stendige, grøntkassen, 3 sedler, lange sedler, kål, løbeænder, insektnet, bageri, gårdbutik, blomstereng | høns, løbeænder, får |
| 2 | 3 | 7 (+3) | 50 | 2.038 | 56 | 7 | løg, køer, syltehus, læhegn, regntag, drivhus, mejeri, vandhul, flere høns, 7 rum i grøntkassen, 4 sedler, salat, grise | kvasbunke, silo trin 2, køer |
| 3 | 3 | 10 (+3) | 562 | 1.634 | 93 | 7 | porrer, flere løbeænder, agurker, flere får, 8 rum i grøntkassen, 5 sedler, pæretræ, flere køer | mølle, grise, pæretræ |
| 4 | 3 | 11 (+1) | 1.074 | 3.452 | 127 | 8 | squash, flere grise | mosteri, gårdbutik |
| 5 | 3 | 11 | 1.724 | 5.092 | 158 | 8 |  | syltehus, stendige, bageri, blomstereng |
| 6 | 3 | 12 (+1) | 32 | 4.173 | 210 | 10 | selleri, 9 rum i grøntkassen, 6 sedler | drivhus, mejeri, silo trin 3 |
| 7 | 3 | 13 (+1) | 15 | 7.525 | 264 | 12 | kirsebærtræ | læhegn, kirsebærtræ, vandhul |
| 8 | 3 | 13 | 437 | 7.000 | 322 | 12 |  |  |
| 9 | 3 | 14 (+1) | 533 | 7.966 | 384 | 15 | asparges | flere høns |
| 10 | 3 | 14 | 301 | 9.064 | 451 | 15 |  | silo trin 4, flere løbeænder |
| 11 | 3 | 15 (+1) | 1.200 | 9.455 | 511 | 17 | artiskokker | flere får |
| 12 | 3 | 15 | 2.452 | 10.175 | 572 | 20 |  |  |
| 13 | 3 | 15 | 120 | 13.043 | 622 | 21 |  | møllen større, flere grise |
| 14 | 3 | 16 (+1) | 1.260 | 13.715 | 685 | 23 | græskar |  |
| 15 | 3 | 16 | 87 | 15.413 | 732 | 24 |  | mosteriet større, gårdbutikken større, flere køer |
| 16 | 3 | 16 | 175 | 17.865 | 781 | 25 |  | syltehuset større, bageriet større |
| 17 | 3 | 16 | 7.412 | 18.542 | 832 | 25 |  | drivhuset større |
| 18 | 3 | 17 (+1) | 3.523 | 21.621 | 875 | 26 |  | mejeriet større, silo trin 5, møllen større |
| 19 | 3 | 17 | 9.522 | 22.415 | 927 | 26 |  | gårdbutikken større |
| 20 | 3 | 17 | 10.510 | 24.207 | 970 | 26 |  | mosteriet større |
| 21 | 3 | 17 | 537 | 25.446 | 1.009 | 26 |  | syltehuset større, bageriet større |
| 22 | 3 | 18 (+1) | 748 | 32.911 | 1.057 | 28 |  | silo trin 6 |
| 23 | 3 | 18 | 10.301 | 35.192 | 1.107 | 28 |  | drivhuset større |
| 24 | 3 | 18 | 2.128 | 35.232 | 1.142 | 28 |  | møllen større, mejeriet større |
| 25 | 3 | 18 | 672 | 32.786 | 1.189 | 28 |  |  |
| 26 | 3 | 18 | 15.903 | 44.796 | 1.240 | 28 |  | mosteriet større |
| 27 | 3 | 18 | 25.003 | 46.231 | 1.290 | 28 |  |  |
| 28 | 3 | 19 (+1) | 23.780 | 51.391 | 1.346 | 29 |  | syltehuset større |
| 29 | 3 | 19 | 33.840 | 59.812 | 1.397 | 29 |  | bageriet større |
| 30 | 3 | 19 | 22.561 | 67.047 | 1.439 | 29 |  | drivhuset større |

Mål: niveau 4 efter dag 1, 16 efter dag 14, 19 efter dag 30. Længst mellem to vigtige ting de første 3 dage: 2 besøg. Derefter: 2 dage. Sidste vigtige ting: dag 30. Dage, hvor mønterne hober sig op: ingen.

### Glemsom (kl. 19, 15 min, ikke dag 4, 9, 10, 16, 22, 23, 28)

| Dag | Besøg | Niveau | Mønter ved dagens slut | Højest | Kløverblade | Marker | Låst op (nye niveauer) | Købt og bygget (det vigtige) |
|---|---|---|---|---|---|---|---|---|
| 1 | 1 | 3 (+2) | 161 | 344 | 6 | 6 | kartofler, fuglekasser, tårnfalkekasse, kvasbunke, gulerødder, får, feromonfælder, mølle, mosteri, stendige, grøntkassen, 3 sedler, lange sedler | høns |
| 2 | 1 | 4 (+1) | 2 | 590 | 15 | 6 | kål, løbeænder, insektnet, bageri, gårdbutik, blomstereng | løbeænder |
| 3 | 1 | 5 (+1) | 375 | 1.314 | 26 | 7 | løg, køer, syltehus, læhegn | får |
| 4 | 0 | 5 | 375 | 0 | 26 | 7 |  | ikke spillet |
| 5 | 1 | 6 (+1) | 350 | 2.042 | 39 | 7 | regntag, drivhus, mejeri, vandhul, flere høns, 7 rum i grøntkassen, 4 sedler | kvasbunke |
| 6 | 1 | 8 (+2) | 34 | 2.604 | 55 | 7 | salat, grise, porrer, flere løbeænder | køer, mølle |
| 7 | 1 | 9 (+1) | 211 | 1.882 | 71 | 8 | agurker, flere får, 8 rum i grøntkassen, 5 sedler |  |
| 8 | 1 | 10 (+1) | 146 | 2.122 | 87 | 8 | pæretræ, flere køer | pæretræ, silo trin 2 |
| 9 | 0 | 10 | 146 | 0 | 87 | 8 |  | ikke spillet |
| 10 | 0 | 10 | 146 | 0 | 87 | 8 |  | ikke spillet |
| 11 | 1 | 10 | 805 | 2.756 | 101 | 8 |  | grise |
| 12 | 1 | 11 (+1) | 796 | 3.027 | 115 | 9 | squash, flere grise | mosteri |
| 13 | 1 | 11 | 919 | 2.605 | 127 | 9 |  | gårdbutik |
| 14 | 1 | 11 | 7 | 4.142 | 138 | 9 |  | syltehus, stendige |
| 15 | 1 | 11 | 1.072 | 4.015 | 152 | 9 |  | bageri |
| 16 | 0 | 11 | 1.072 | 0 | 152 | 9 |  | ikke spillet |
| 17 | 1 | 12 (+1) | 98 | 5.661 | 168 | 9 | selleri, 9 rum i grøntkassen, 6 sedler | blomstereng, drivhus |
| 18 | 1 | 12 | 419 | 4.262 | 195 | 10 |  | mejeri |
| 19 | 1 | 12 | 469 | 4.453 | 215 | 10 |  | læhegn |
| 20 | 1 | 12 | 4 | 5.031 | 237 | 12 |  |  |
| 21 | 1 | 13 (+1) | 553 | 5.206 | 255 | 12 | kirsebærtræ | kirsebærtræ, silo trin 3 |
| 22 | 0 | 13 | 553 | 0 | 255 | 12 |  | ikke spillet |
| 23 | 0 | 13 | 553 | 0 | 255 | 12 |  | ikke spillet |
| 24 | 1 | 13 | 2.715 | 5.968 | 274 | 12 |  |  |
| 25 | 1 | 13 | 319 | 11.254 | 294 | 12 |  | vandhul |
| 26 | 1 | 13 | 60 | 6.317 | 315 | 13 |  |  |
| 27 | 1 | 14 (+1) | 1.389 | 7.457 | 337 | 14 | asparges |  |
| 28 | 0 | 14 | 1.389 | 0 | 337 | 14 |  | ikke spillet |
| 29 | 1 | 14 | 1.140 | 8.999 | 362 | 14 |  |  |
| 30 | 1 | 14 | 884 | 8.438 | 389 | 15 |  | flere høns |

Mål: niveau 3 efter dag 1, 11 efter dag 14, 14 efter dag 30. Længst mellem to vigtige ting de første 3 dage: 1 besøg. Derefter: 5 dage. Sidste vigtige ting: dag 30. Dage, hvor mønterne hober sig op: ingen.


## Målene

| Mål fra genren | Flittig | Doven | Glemsom |
|---|---|---|---|
| Niveau 1 til 10 første dag (flittig) | nået: 10 | 4 | 3 |
| Niveau 10 til 20 over et par uger (flittig) | nået: 20 efter 14 dage | 16 | 11 |
| Noget nyt næsten hvert niveau | nået: alle niveauer fra 2 til 27 har noget nyt (afgrøde, træ, dyr, hus, naturprojekt, flere dyr, grøntkasse, sedler eller marker) | | |
| Den næste vigtige ting inden for 1 til 2 besøg de første 3 dage | ikke nået: op til 7 besøg (7 timer) | nået: højst 2 | nået: højst 1 |
| Senere inden for 1 til 3 dage | nået til dag 19, så kun marker | nået: højst 2 dage | 5 dage, men kun fordi hun springer dage over (højst 1 besøg) |
| Mønterne hober sig ikke op | nået til dag 18, derefter ikke | nået | nået |

**Den flittige** har efter 19 dage (cirka 300 besøg) købt alle huse, alle udvidelser og portioner, alle dyr og naturprojekter. Derefter er
der kun marker tilbage, og de er låst af niveauet. Mønterne hober sig op (cirka 90.000 om dagen ind, intet at bruge dem på). Det er
spillets indhold, der slipper op, ikke tallene. Det løses bedst med nyt indhold fra niveau 20 og op (Søen, der står som "senere", flere trin
i naturprojekterne eller nye huse), ikke med højere priser, som også ville ramme de andre.

De første 3 dage er det mønterne, der bestemmer tempoet for den flittige. Med et besøg hver time kommer der noget vigtigt cirka hver
2. til 3. time, og højst 7 timer imellem. Målet 1 til 2 besøg passer til den dovne, der kigger ind 3 gange om dagen. Hver eneste ny
afgrøde, mark og opgave kommer oveni.

**Kløverblade (ikke ændret, men vigtigt):** den flittige får cirka 200 kløverblade om dagen (blomsterstriberne 130, det døde ved og
insekthotellet 60, naturprojekterne 40) og har over 6.000 efter 30 dage. Den dovne får cirka 50 om dagen. "Gør færdig" koster 25 til 45
kløverblade, så den flittige kan gøre alt færdigt. Hvis kløverblade skal være sjældne, er det striberne (`REGLER.bladHver` 600 sek., `bladMax`
3) og det døde ved (`REGLER.vedHver`), der skal ned, fx til et blad hver halve time. Det er ikke ændret, fordi det rører Kaspers tidligere
beslutninger og mange tests.

## Tidslag (forslag 1)

Hvert lag har mindst én afgrøde, ét dyr eller én forædling. Intet tager over 6 timer (`KG.TID_MAX`, tjekket i `tools/test_v301_samling.cjs`,
også alle portioner, byggeri, udvidelser og naturprojekter). Tiderne er spillets tider efter `KG.tider('nu')`. Der er ikke ændret noget.

| Lag | Afgrøder, træer og buske | Dyr | Forædling |
|---|---|---|---|
| Under 3 min | Kløver 30 sek | ingen | ingen |
| (3 til 10 min) | Hvede 3 min 15 sek | ingen | ingen |
| 10 til 30 min | Salat 25 min, Blomster 20 min | ingen | ingen |
| (30 min til 1 t) | Kartofler 35 min | Høns 35 min, Køer 40 min, Løbeænder 45 min | ingen |
| 1 til 2 t | Gulerødder 1 t, Løg 2 t, Squash 1 t 30, Ribs 1 t, Solbær 1 t, Stikkelsbær 1 t, Hindbær 1 t, Æbletræer 2 t, Kirsebærtræer 2 t | ingen | Mejeri: smør 2 t |
| (2 til 3 t) | Porrer 2 t 30, Pæretræer 2 t 30 | ingen | Drivhus: agurker 2 t 30 |
| 3 til 6 t | Kål 3 t, Tomater 4 t, Jordbær 6 t, Agurker 3 t, Selleri 5 t 30, Asparges 6 t, Artiskokker 5 t, Græskar 6 t | Får 6 t, Grise 4 t | Mølle: mel 3 t 30, Mosteri: æblemost 4 t 30, Bageri: brød 3 t 30, Bageri: honningkager 5 t 30, Drivhus: tomater 3 t 30, Drivhus: jordbær 5 t 30, Mejeri: ost 6 t, Syltehus: jordbærsyltetøj 3 t, Syltehus: hindbærsyltetøj 3 t, Syltehus: solbærsyltetøj 3 t 30, Syltehus: ribsgelé 4 t 30 |

De to korteste lag har ingen dyr og ingen forædling, og dyrene ligger mellem 10 til 30 min og 1 til 2 t (35 til 45 min). Det er i orden: man
starter med kløver, hvede og salat, mens man er der, og dyr og huse er til, når man går igen. Vil man have et dyr i laget 10 til 30 min,
er det nemmeste at sætte hønsene ned fra 35 til 30 min.

## Kortene (punkt 6)

Der er nu 122 Vidste du-kort. Bogen sagde "Du har samlet N af 122 kort", men lydfilerne er indtalt som "N af 100", så sætningen var stille.
Løsningen: Otto siger nu "Din bog. Du har samlet N kort." uden det samlede tal (`LAG.bog` i `src/screens/lag.js`). Det passer altid, også
når der kommer flere kort, og bogen viser stadig "N af 122" øverst til højre. De nye sætninger "Du har samlet N kort." skal indtales for N
fra 0 til cirka 130 (indtil da siges kun "Din bog.").
