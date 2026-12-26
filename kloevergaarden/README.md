# Kløvergården

Et gårdspil til mobilen om økologisk landbrug: så, vent, høst, sælg og udvid, med rigtig tid mellem tingene.
Siden ligger på https://pixellearning.dk/kloevergaarden/. Det her er prototypen, som viser motoren.

Ren canvas og almindelig JavaScript. Ingen build, ingen biblioteker, ingen server. Alle stier er relative.
Aftalen mellem motor og grafik står i `KONTRAKT.md`.


## V3.18 (Kaspers ønske 26/12 2026): mere at lave, når gården er bygget op

Kasper og hans kone har efter 3 til 4 uger 50.000 mønter og har bygget det, de har lyst til. V3.18 er motoren til næste lag. Billederne kommer bagefter fra Gemini og ChatGPT.

* **Flere bistader:** det første købes i butikken som før. Plusset ved bistadet åbner vinduet Bistader, hvor nr. 2 til 5 købes (2.000, 3.500, 5.500 og 8.000 mønter og 2 til 5 kløverblade). Hvert bistade giver 2 honning mere pr. omgang. `KG.BISTADER`, `SIM.bistader`, `SIM.koebBistade`, `st.bistader`.
* **Dyrene kan give kød:** høns æg eller kylling, køer mælk eller oksekød, får uld eller lammekød, grise bacon eller skinke. En rund knap ved folden viser, hvad flokken giver, og åbner valget (to store knapper i dyrets vindue). Skiftet gælder fra næste fodring. Kød tager 4 til 6 timer og giver lidt mindre i timen, men mere pr. gang. Dyrene bliver på gården, som da grisene kun gav bacon. `KG.DYR[id].valg`, `SIM.dyrP`, `SIM.dyrValg`, `f.v` og `f.pv`.
* **Slagterboden:** gårdbutikkens nabo på Gården (niveau 9, 3, 5 og 7 hylder). Egne hylder til kød, bacon, skinke og det røgede. Samme vindue som gårdbutikken med to faner. `SIM.BUTIK`, `SIM.sb*`, `st.slagter`, `LAG.gaardbutik('slagter')`.
* **Røgeriet ved Søen:** røget skinke, spegepølse (skinke og bacon), saltkød, røget lammekølle og røget kylling.
* **Sylteriet** (Marken ved drivhuset, niveau 9): sylteagurker, syltede løg og surkål. **Ismejeriet** (Skovkanten, niveau 10): jordbæris, hindbæris, kirsebæris og honningis af mælk, æg, bær og honning. Begge er ruiner, der renoveres, har to pladser fra start og kan udvides, få portioner og stjerner som de andre huse.
* **Mejeriet:** hytteost (4 mælk til 3 hytteost på 1 time). **Spinderiet:** halstørklæde (2 garn, 3 timer) og sweater (3 garn, 5 timer). Prisen står på opskriften (`o.pris`), ellers ville reglen om dobbelt værdi blive lagt oven på garnets.
* **Figentræet** (niveau 17): én sort, Bornholmerfigen. Sætter frugt uden bier og uden en anden sort (`uafh`). 12 figner hver 2,5 time. Syltehuset koger figensyltetøj.
* **Flere får:** op til 8 (før 6).
* **Bestillingerne** kan bede om de nye varer, og gårdbutikken kan sælge is, hytteost, syltede grøntsager, figner, sweatere og halstørklæder.

**Filer:** `src/data/udvid.js` (varer, opskrifter, huse, tal), `src/sim/udvid.js` (slagterboden), `src/art/udvid.js` (de 21 nye varer tegnet i kode). Dyrenes valg og bistaderne står i `src/sim/have.js`. Vinduerne i `src/screens/lag.js` (`LAG.dyr`, `LAG.gaardbutik`, `LAG.bistader`, `LAG.trae`), kortet i `src/screens/gaard.js`.

**Billeder, der mangler:** sylteriet, ismejeriet og slagterboden låner et spejlvendt billede af syltehuset, mejeriet og gårdbutikken. Figentræet låner pæretræet uden frugt. De 21 varer er tegnet i kode. Når et billede med det rigtige navn står i manifestet (`hus_sylteri`, `hus_sylteri_ruin`, `hus_ismejeri`, `hus_ismejeri_ruin`, `hus_slagterbod`, `hus_slagterbod_ruin`, `trae_figen`, `trae_figen_ung`, `trae_figen_frugt`, `vare_<id>`), bruger `src/art/dybde.js` det af sig selv. Prompterne står i projektets `claude/kloevergaarden-v318-billedprompt.md`.

**Test:** `tools/test_v318.cjs` (69 tjek af reglerne i Node og 28 i hovedløs Chrome). **Ikke testet:** rigtig telefon, balancen over flere dage (robotten kender ikke det nye), og ingen af de nye replikker har lyd med Isabella.

**Spørgsmål til Kasper eller en fagperson:** skal dyrene blive på gården, når de giver kød, eller skal de købes igen? Er saltkød, spegepølse (skinke og bacon) og røget lammekølle de rigtige varer? Hytteost eller mozzarella?

## V3.17 (Kaspers ønske 24/12 2026): kløverspørgsmålene, mejeriet og køernes skur

* **Før:** 143 kort, 75 af dem ja eller nej, og 64 af de 75 var ja. **Nu:** 22 ja/nej-kort (11 ja, 11 nej) og 121 kort med tre eller fire billeder.
* `src/data/cards5.js` retter kortene efter alle andre kortfiler: 53 omskrevne spørgsmål, billeder på svar der manglede, billede på ja/nej-kortene og læs mere (`mere`, `link`). Samme id, så gemte spil passer.
* `src/art/spoerg.js`: `spm` (små tegninger), `fil` (en malet fil direkte) og `KG.SPM` (mængder, kalender, lineal, ur, kage).
* **Læs mere** (`LAG.kort`, `L.laes`): billede, tekst, kilde og stor pil tilbage. Kan åbnes, før man svarer, ikke i øvebanen. "Se siden" åbner kilden i et nyt vindue. 79 kort har link. Feltet `citat: { tekst, af }` er klar til kildens egen tekst, når der er lov til at bruge den.
* Rettede fakta: ål (lystfiskeri forbudt overalt), mariehøns (20 til 40 bladlus om dagen) og økologikontrol.
* 80 nye lydfiler, kg1190 til kg1269, Isabella, eleven_v4.
* Mejeriet flyttet (`KG.BYG_PLADS.mejeri`). Køerne har fået `bygning_koskur`, og fårenes skur er skiftet (samme tegning uden skilt). Lavet med Gemini.
* Test: `tools/test_v317.cjs`.

## V3.16 (23/12 2026): priser ved Søen og samme vinduer som på gården

Kaspers ønske 23/12 kl. 7.01: ved Søen skal prisen stå tydeligt, så man kan se, hvad man får for svampe og brænde. Søens udseende må gerne være lidt anderledes end gårdens, men brugerfladen skal være ens.

- **Pris pr. stk. overalt ved Søen** (`KG.prisStk` i common.js, `SOE.prisStk`): på fiskehandlerens hylder, i varevalget, i brændeboden (gult mærke med pris pr. stk., hvad der står til salg i alt og hvad brændet i laden er værd), på målebrættet når man har fanget en fisk, når svampeturen er slut (pris og i alt) og når brændet er flækket (hvad tørt brænde sælges for).
- **Fiskehandleren som gårdbutikken:** samme vindue (1500 x 880), samme kasse, hylder i tre kolonner med navn, pris pr. stk., bjælke og næste kunde, Tom hylde med plus, og Udvid nederst med pris og tid. Er niveauet for lavt, står der Niveau 17.
- **Varevalget som gårdbutikkens:** fire kolonner, antal på hylden, pris, antal i laden, 12 varer pr. side med pile, og Tilbage.
- **Brændeboden** har samme vindue og kasse som fiskehandleren. Tag hjem er nu det lille kryds på kortet, som på hylderne.
- **Niveau og erfaring** står nu også øverst ved Søen (`KG.niveauPille`, fælles med gården).
- **Gårdbutikken** viser også pr. stk. på hylderne, så de to butikker ser ens ud.
- Menuhjælpen kender varevalgets næste-pil. Cache: alle scripts `?v=316`.

## V3.15 (22/12 2026): brændebod ved fiskeboden og svampe på hylderne

Kaspers ønske 22/12 kl. 18.12: ved siden af fiskeboden skal der ligge et halvtag med brænde, så man kan se, at brændet kan købes dér. Og svampe, man har samlet, skal kunne sælges i fiskeboden.

- **Brændeboden** (`KG.SOE_BRAENDEBOD`, `KG.SOE_PLADS.braendebod`, `LAG.soeBod`): kommer af sig selv, når fiskeboden er sat i stand. Plads til 24, 36 eller 48 stykker (følger fiskebodens trin). Folk køber ét stykke hvert femte minut til halvanden gang ladens pris, også mens man er væk. Egen kasse. Reglerne: `SIM.bodView`, `bodLaeg`, `bodTag`, `bodKasse`, og `st.soe.bod` i gemmet.
- **Kun tørt brænde.** Har man kun vådt brænde, fører knappen Tør dit brænde til brændeskuret. Har man intet, fører den til Flæk brænde.
- **Hylderne:** svampe kan stilles op (15 mønter, 10 på en hylde). Brænde er flyttet fra hylderne til boden. Brænde, der allerede stod på en hylde i et gammelt gem, bliver solgt som før.
- **Billedet** `hus_braendebod` er sat sammen af Geminis brændeskur (spejlet) og brændestak.
- De nye replikker har ingen lydfil. Cache: alle scripts `?v=315`.

## V3.14 (22/12 2026): skovhugst og brændeplads som små spil, bøjer, hvidt væk og luft på gården

Kaspers ønske 22/12 kl. 16.25 ud fra tre skærmbilleder fra sin telefon.

- **Skovhugst** (`src/screens/soe_skov.js`, skærmen `soe_skov`): de seks træer, man kunne vælte midt på lærredet, og deres stubbe og små træer er fjernet. I stedet er der ét område, Fæld træer (`KG.SOE_PLADS.skovhugst`), og en knap med saven. Spillet: hug det samme grønne felt tre gange, og træk så saven frem og tilbage i takt med kuglen. For hurtigt, og saven sætter sig fast. Træet vælter, stammerne ryger i laden, og et nyt træ plantes og vokser på to timer. Tre stjerner giver en ekstra stamme. Reglerne: `SIM.skovView` og `SIM.skovFaeld`. Stubbe i gamle gem bliver til voksne træer.
- **Brændepladsen** (Flæk brænde) er et område ved brændeskuret. Små kævler flækker på ét slag, mellemstore på to, store på tre rigtige slag i streg (`S.braende.slag`). Ved siden af betyder forfra. Kævler, økse, huggeblok og stak er nu Geminis billeder. En tur er 120 sekunder.
- **Bøjer:** malede bøjer til net og ruser (ChatGPT). Den nederste del ligger under vandet.
- **Kan samles:** en grøn hånd på boblen betyder, at man kan samle noget (siv, pil, stammer, brænde, affald, net, ruser, varer). Det, der gror, viser varens billede med en ring om (`paaVej`). Pyntesivene, der lignede dem, man kan høste, er fjernet, og det samme er de løse grantræer i siderne.
- **Hvidt væk:** 24 af Søens billeder er renset for hvide huller og lyse kanter (`b: 314` i manifestet, så telefonen henter dem igen).
- **Gården:** laden, siloen, værkstedet og søen har luft imellem sig. Skiltet Tag til søen står til venstre for søen.
- Nye replikker (`skov*`, `braendeplads`, `braendeStreg`) har ingen lydfil. Cache: alle scripts `?v=314`.

## V3.13 (22/12 2026): spinderiet flyttet, backup af gården og de sidste ikoner ved Søen

Kaspers ønske 22/12: spinderiet skal længere ned, for man kan ikke købe køer. Og en backup i indstillingerne, så gården ikke går tabt, når man rydder browserdata.

- **Spinderiet** (`KG.BYG_PLADS.spinderi`) står nu på (12, 13) nede på engen under fårene. Før (10.9, 5.2) lå husets trykzone oven på køernes plusknap. Opgavepilen flyver ned til huset (`fokus` i `vejFor`).
- **Backup** (`src/screens/backup.js`, `KG.BACKUP`, `LAG.backup`, `LAG.backupHent`): knappen Backup i indstillingerne og øverst på forsiden (så man kan hente gården, når browseren er tom).
  - **Send:** telefonens delemenu med filen (mail, sms, drev). Uden delemenu gemmes filen, og en mail åbnes med besked om at vedhæfte den.
  - **Gem:** `backup-<gård>-<dato>.txt` i Overførsler.
  - **Hent:** viser gården nu og gården i filen. Man holder knappen nede for at skifte. Den gamle gård ligger i `kloevergaarden_foer_backup`, og Fortryd hent giver den tilbage.
  - Filen går gennem `KG.STATE.migrate` som et almindeligt gem. Forkerte, ødelagte og nyere filer afvises. Intet sendes til en server.
- **Billeder:** `ikon_backup` (Gemini) og `ikon_backup_send`, `_gem`, `_hent` (ChatGPT) i `assets/grafik/ui/`.
- **Søen:** nettet og ruserne i båden, spanden (Behold), bølgen (Sæt ud) og svampekurven bruger nu billederne fra V3.12. Kævler, kløvekølle, huggeblok og brændestak i brændespillet er stadig tegnet i kode.
- **Målebrættet:** brættet er højere, og fisken er præcis så lang som målet. Før dækkede brasen og karpe tallene og teksten.
- Test: `node tools/test_v313.cjs`. Backup har ingen oplæsning. Cache: alle scripts `?v=313`.

## V3.12 (20/12 2026): Søens billeder fra Gemini og ChatGPT

Kaspers ønske 20/12 kl. 18.40: Søens billeder skal laves med ChatGPT og Gemini og bygges ind. Lavet af en planlagt kørsel med Claude i Chrome. Prompterne står i projektdokumentet `claude/kloevergaarden-soeen-billedprompt.md`.

- **Gemini** (del 8, 1, 2, 3, 4, 7 og 5): skiltet `ui_skilt_soeen`, baggrundene `bg_soeen_laerred` (og `_is`), `bg_fiskeri` (og `_is`), `bg_svampeskov`, `bg_svampesti` og `bg_braendeplads`, husene ved søen (bådhus, røgeri og fiskehandel med ruiner, fiskekøkken, brændeskur, badebro), redekurv, flagermuskasse, robåd, net og ruse, birk, el, bøg, stubbe, ungt træ, siv og pil (høstet og beskåret), otte fisk, krebs, ål, mink, odder, fiskehejre, svampestiens forhindringer, huggeblok, kløvekølle, kævler og svampe.
- **ChatGPT** (del 6): de 19 varer, ikonerne og affaldet.
- **Mapperne:** `assets/grafik/soeen/` (fritlagte motiver, WebP) og `assets/grafik/backgrounds/` (baggrunde i fuld bredde op til 2048 px). Manifestet er `src/data/grafik.js` med `b: 312`, kilde gemini eller chatgpt.
- **Søens siv** hedder `natur_siv_soe`, så gårdens siv (`natur_siv`) ikke skifter.
- **Lærredet:** manifestet har søens plads i billedet (`soe: [cx, cy, rx, ry]` som andele af billedet). `drawGround` i `src/screens/soe.js` skalerer billedet, så dets sø falder oven i `S.soe` (højst 12 % skævt), og spejler det ud til kanterne, så der ingen samlinger er.
- **Svampestien** (`skov` i `src/screens/soe_spil.js`): `bg_svampesti` (ellers `bg_svampeskov`) glider forbi, hvert andet stykke spejlet. Grene, sten, myretuer, krat, stubbe og bladbunker er billeder (`fod()`), og fulde hjerter er `ikon_hjerte`.
- **Brændespillet** (`scene` i `src/screens/soe_braende.js`): `bg_braendeplads` som baggrund. Kævlerne og kløvekøllen er stadig tegnet i kode, fordi revnen og øksen hænger sammen med tegningen.
- **Knapperne** på Søen (Flæk brænde, Fisk, Svampe) viser ChatGPTs ikoner (`ikon_oekse`, `ikon_fiskestang`, `ikon_svampekurv`).
- Cache: alle scripts `?v=312`.

## V3.11 (20/12 2026): tutorials ved Søen og i menuerne, tydeligere portioner

Kaspers ønske kl. 18.40: tutorials til Søen og alle dens elementer, en introduktion til hver menu (en tester fandt ikke porre, fordi hun ikke så næste-pilen i såmenuen), og tydeligere, at fx mosteriet laver 1, 2, 3 eller 5 ad gangen på én plads, for alle varer (mange troede, at syltehuset kun kunne lave ribssyltetøj).

- **Ottos guide ved Søen** (`steps('soeen')` i `src/guide.js`): første gang ved Søen viser Otto træerne, brændeskuret, siv og pil, bådhuset, de tre minispil og vejen hjem. Guiden kører nu også på skærmen `soe` (`GU.update` og `GU.draw` kaldes fra soe.js, hånden fra `KG.topDraw` i main.js). Er der flere af det samme (træerne), peger hånden på det, der ligger mest frit.
- **Menuhjælp** (`src/menuhjaelp.js`): første gang en menu åbner, kommer en boble med Otto og en hånd på det vigtigste. Den forsvinder med fluebenet, eller når man gør det, hånden peger på. Menuer: såmenuen, laden, butikken, forædlingshusene, gårdbutikken, bestillinger, naturen, værkstedet, bogen, dyrene, husene ved Søen, båden og fiskehandleren. Teksterne står i `MH.TXT`. Talte menuen selv, da den åbnede, afbrydes den ikke (`_said` i `KG.open`).
- **Næste-pilen:** har en menu en pil til næste side, lyser den med en ring, en hånd og ordet "Flere", til man har trykket på den én gang (`st.sete.side_<menu>`). Pilen i såmenuen er nu guld og større.
- **Portioner:** linjen over tallene siger "Antal ad gangen på hver plads. Gælder alle varer.", tallene hedder 1×, 2×, 3× og 5×, og Start-knappen viser antallet (fx "Start 3×"). Den første vare (fx ribssyltetøj) står ikke længere ved tallene, men en lille stak kasser.
- Testene slår menuhjælpen fra med `window.KG_MENUHJAELP = false` (testlib.cjs). `tools/test_v311.cjs` slår den til og tester den.
- Cache: alle scripts `?v=311`.

## V3.10 (20/12 2026): én sø på gården, skiltet Tag til søen og Geminis billeder ved Søen

Kaspers ønske kl. 11.55: færre vandhuller på gården, søen ved husene længere ind mod midten, et skilt "Tag til søen" ved siden af den, og Claudes tegninger ved Søen skiftet ud med billeder fra Gemini og ChatGPT.

- **Gården:** vandhullet ved dyrene (Skovkanten) er fjernet. Søen ved husene (`GD.soe`) er rykket ned mod midten af kortet, hegnet ved den er fjernet. Tryk på søen åbner vinduet om søen og dyrene som før.
- **Skiltet Tag til søen** (`SOE.skilt` i `src/screens/soe.js`, `G.SOE_SKILT` i gaard.js) står ved siden af søen. Det er Geminis træskilt (`natur_skilt`) med teksten skrevet på. Kommer `ui_skilt_soeen` fra Gemini, bruges det. Knappen ved det lille kort viser Geminis sø.
- **Søens billeder:** `soeVaelg` i `src/art/dybde.js` skifter Søens tegninger (træer, siv, pil, huse, båd, fisk, dyr, svampe, affald, varer) til billedfiler, så snart de står i manifestet. Filnavnene står i projektets `claude/kloevergaarden-soeen-billedprompt.md`. Indtil da bruges Geminis siv, skovtræer, fiskehejre og gedde fra gården. `src/art/soeen.js` er flyttet før `dybde.js` i index.html.
- **Lærredet** har gårdens græs (`jord.jpg`). Kommer `bg_soeen_laerred` (og `_is`), tegnes det i stedet for hele bunden.
- **Fiskestangen** har Geminis maleri af søen (`bg_soeen`) som baggrund, til `bg_fiskeri` findes.
- Cache: alle scripts `?v=310`.

## V3.09 (20/12 2026): Søen

Søen som et nyt lærred, bygget 19/12 og 20/12 på grenen kloever-soeen og lagt på main 20/12. Cache: alle scripts `?v=309`.

### Brændespillet og svampestien

Kaspers ønske 20/12: et spil, hvor man flækker brænde, der kan sælges, og en svampejagt med mere interaktion og udfordring, også for de små.

- **Brændespillet** (`src/screens/soe_braende.js`, knappen med brænde nederst på Søen, `knap_braende`): en kævle står på huggeblokken, og kløvekøllen glider frem og tilbage. Tryk, når den er over revnen (det lysegrønne felt). Store kævler skal flækkes tre gange, knaster gør feltet smallere, og det går hurtigere for hver kævle. Rammer man ved siden af, sidder øksen fast, og man trykker igen. 8 kævler eller 90 sekunder pr. tur. Først egne stammer fra laden (4 stykker vådt brænde hver, som brændeskuret), så dagens 12 vindfælder (1 stykke). Lutter perfekte hug på en kævle giver et ekstra stykke. Det våde brænde tørrer til brænde i brændeskuret og kan sælges hos fiskehandleren. Regler: `SIM.braendeTur` og `SIM.braendeSlut`, tal i `KG.SOE.braende`.
- **Svampestien** (erstatter svampejagten, `soe_svamp` i `src/screens/soe_spil.js`): figuren går selv ad en skovsti med tre spor. Stryg op eller ned (eller tryk på det spor, du vil over i) for at skifte ét spor, tryk for at plukke svampen foran dig. Blade skal blæses væk først. Plukker man en giftig svamp, mister man et hjerte, og går man forbi den i sit spor, tæller det som rigtigt. Grene, sten, myretuer og brombærkrat koster et hjerte og en svamp. Farten stiger, og der er ingen game over. Hjerterne bliver til stjerner. Stien laves af `SIM.svampSti` (22 svampe, forhindringer først efter en femtedel, aldrig oven i en svamp i samme spor, de første 4 svampe ligger frit).
- Nyt Vidste du-kort `soe_braende` om tørt brænde (Bolius).
- Robotten flækker brænde og går svampestien (`tools/bot_soeen.cjs`, tabeller i `tools/balance_soeen.md`).

### Søen som et nyt lærred

Kaspers ønske 19/12 kl. 19.30. Designet står i projektdokumentet `claude/kloevergaarden-soeen-design.md`. Prototype tegnet i kode af Claude. Billederne fra Gemini og ChatGPT kommer senere (`claude/kloevergaarden-soeen-billedprompt.md`). Ikke på main.

- **Indgangen:** på Gården står billedet **Søen** med knappen **Tag derned** (højre for værkstedet, `G.SOE_SKILT` i `src/screens/gaard.js`), og en lille rund knap med søen ved siden af det lille kort. Første gang åbner vinduet **Tag ned til søen** (`LAG.soeIndgang`): niveau 10 og 2.500 mønter. Gårdskortet og Søens gamle tåge virker også (`KG.AREA.soeen.taage` og `senere` er nu sande under niveau 10).
- **Lærredet** (`KG.screen('soe')` i `src/screens/soe.js`): 3.400 x 1.900 med en sø i midten. Træk, kast, knib, hjul og lupknapper. **Til gården** nederst til venstre (og Escape). Søskoven (6 træer: fæld, plant igen, vokser 2 t), siv (tagrør) og pil, bådhus, brændeskur, røgeri, fiskekøkken, fiskehandel, badebro, redekurv og flagermuskasse. Net og ruser ude i søen med bøjer. Fiskehejren, minken, odderen og affald kommer kun, mens man er ved søen (`SIM.soeTick`). Gårdens ur (`SIM.tick`) kører ikke ved søen, så plager og vejr på gården venter.
- **Husene** står i `KG.BYG` med `sted: 'soeen'`, så gårdens byggeri, forædling, pladser, udvidelser, portioner og mestring virker uden ny kode (`LAG.byg`). Ruiner og byggeri ved søen har deres eget vindue (`LAG.soeByg`), fordi prisen kan have varer fra laden (`pris.lager`, fx tagrør). Bådhuset (`LAG.soeBaad`) og fiskehandleren (`LAG.soeHandel`) har deres egne vinduer.
- **Varerne** (19 stk., `KG.SOE_VARER`) ligger i ladens kølerum og fylder ikke laden. Fiskekøkkenet bruger æg, mel, gulerødder og løg fra gården.
- **Minispillene** (`src/screens/soe_spil.js`): Fiskestangen (`soe_fisk`): træk op og slip for at kaste (tre zoner), vent (nap er ikke bid), tryk ved bid, hold nede og slip, når fisken trækker, og vælg Behold eller Sæt ud på målebrættet. Mindstemål og fredning for gedde og sandart (`SIM.soeSkalUd`). Isfiskeri i januar og februar (`?is=1`). Svampejagten (`soe_svamp`): 12 svampe på skovbunden, nogle under blade, I kurven eller Lad den stå, 2,5 minut pr. tur. Højst 5 kløverblade om dagen fra minispil, gæster og affald (`SIM.soeBlad`).
- **Regler:** `src/data/soeen.js` (tal, fakta og kilder) og `src/sim/soeen.js` (logik, `st.soe`). Grafik i kode: `src/art/soeen.js` (pakker `KG.ART.sprite` ind: `soe_*`, `item` og `bygning` for Søens ting). Lydeffekter i kode i `src/screens/soe.js` (`KG.SOE_SND`).
- **Robotten:** `node tools/bot_soeen.cjs [dage]` spiller Søen sammen med gården (kroge `foer` og `efter` i `tools/bot.cjs`). Tabellerne i `tools/balance_soeen.md`: den flittige når niveau 20 samme dag som uden Søen, og mønterne hober sig op to dage senere (dag 17 i stedet for 15).
- **Test:** `tools/test_soeen.cjs` (regler, robot og browser). `KUN_SIM=1` springer browseren over.
- **Lyd:** Søens replikker er stille, til Isabella har indtalt dem (`KG.SOE_LINES`).

## V3.08 (20/12 2026): alle opskrifter er åbne, og portionen låser aldrig

Kaspers fejlmelding kl. 7.47: mel og ribsgele kunne pludselig ikke laves.

- **Alle opskrifter åbne** (`SIM.opskriftAaben` i sim/gaard.js): så snart et hus står, kan alle dets opskrifter laves. Ingen niveaukrav længere på rugmel, havregryn, rugbrød, pæremost, kirsebærsyltetøj eller agurker i drivhuset. Husene selv skal stadig bygges på deres niveau.
- **Portionen følger råvarerne** (`SIM.portionFor`): stod møllen på portion 3, krævede mel 30 korn, og knappen var grå med 10 korn. Nu laver huset den største portion, man har råvarer (og frø) til, og mindst 1. Vinduet viser tallene for den portion.
- Sedlerne kræver stadig, at råvarerne kan skaffes (V3.07), så pæremost kommer først på sedlerne, når der står et pæretræ.
- Cache: `?v=308`. Test: `tools/test_v308.cjs` (12 tjek). Rettet til den nye regel: test_v301_afgroeder, test_v301_foraedling, test_v305, test_v307, test_v030 (version).

## V3.07 (19/12 2026): bestillinger kun på det, man kan lave, og portioner låser ikke længere opskrifter

Kaspers fejlmelding kl. 21.33: en seddel bad om rugbrød, som bageriet ikke ville lave, og ribsgele kunne pludselig ikke laves.

- **Sedlerne** (`SIM.bestVarer` i sim/gaard.js): en forædlet vare kommer kun med, når hele kæden kan laves. Huset er bygget, opskriften er låst op, og alle råvarer kan skaffes (gentages, til intet nyt kommer til). Rugbrød kræver altså også møllen, ribsgele ribsbuske, pæremost et pæretræ og honningkager honning og smør. Før kom alle husets varer med, så snart huset stod.
- **Gamle sedler** (`SIM.bestTjek`): beder en seddel om noget, man hverken kan skaffe eller har i laden, bliver den skiftet ud med det samme.
- **Portioner** (`SIM.portionFor`): var portion 2 valgt, blev rugbrød, ribsgele, solbær- og stikkelsbærsyltetøj låst, fordi de tog over 6 timer. Nu laver huset den største portion, der kan nås til den opskrift, og mindst 1. Vinduet viser tallene for den portion.
- **Lidt mere tidligt:** pæretræer (og dermed pæremost) fra niveau 8 i stedet for 10. Resten af rækkefølgen er uændret.
- Cache: `?v=307`. Test: `tools/test_v307.cjs` (17 tjek). Rettet: test_v301_afgroeder (pæretræer på 8), test_v301_foraedling (honningkager i 2 laver 1), test_v030 (version).

## V3.06 (18/12 2026): øvebanen kan gennemføres igen, og den kan altid springes over

Kaspers fejlmelding kl. 13.06: i øvebanen stod alle afgrøder på én lang række, så kløveren lå uden for skærmen og ikke kunne vælges.

- **Så-menuen i øvebanen** viser kun kløver og hvede (`KG.TUT.menuIds`). Kortene står midt på skærmen, og hånden peger altid på et kort, man kan se. Fejlen kom med V3.01, da menuen fik sider: i øvebanen blev siderne slået fra, og så kom alle afgrøderne med på én række.
- **Spring over** tegnes nu øverst (`KG.TUT.drawTop`), så knappen kan trykkes på i alle trin, også mens så-menuen eller et andet vindue er åbent. Ja lukker alle vinduer og giver Frugthaven og gaverne som før.
- Cache: alle scripts har `?v=306`.
- Test: `tools/test_tutorial.cjs` (34 tjek). Robotten gennemfører øvebanen ved kun at følge hånden med rigtige tryk i 844x390, 667x375 og 932x430, og springer over fra menuen og midt i trin 2. test_sim, test_flow, test_play, test_rundvisning, test_v301_afgroeder og test_v305 er grønne. test_guide fejler på tid som før (også uden ændringen).

## V3.05 (15/12 2026): frugt og bær i gårdbutikken, pæremost og to nye slags syltetøj

Kaspers ønske kl. 12.15.

- **Frugt og bær på hylderne.** Æbler, pærer, kirsebær, jordbær, hindbær, ribs, solbær og stikkelsbær kan stilles direkte i gårdbutikken.
  Der er plads til 20 på en hylde (de andre varer har stadig 5), og den billige frugt sælges på 2 til 4 minutter stykket. Prisen er halvanden gang ladens,
  som for resten af butikken. Tallene står i `KG.BUTIK_FRUGT_R`. Forædlede varer tjener stadig mere pr. hylde.
- **Pæremost** i mosteriet (18 pærer giver 6). **Kirsebærsyltetøj** og **stikkelsbærsyltetøj** i syltehuset (12 bær giver 2).
  `kraeverTrae` på en opskrift betyder, at man skal have nået træets niveau. Kunderne bestiller også de nye varer.
- **Sider i vinduerne.** Vælg en vare viser 12 ad gangen, og et hus viser 4 opskrifter ad gangen. Pilene skifter side.
- **Grafik:** de tre nye billeder er fra Gemini (batch 305).
- Test: `tools/test_v305.cjs`.

## V3.04 (15/12 2026): rug og havre, flere pladser i husene, en tredje række træer og sælg træer

Kaspers ønsker kl. 08.52: der skal være steder at komme kornet og frugten hen.

* **Rug** (niveau 6, 10 minutter) og **havre** (niveau 10, 6 minutter), hver med to sorter. Begge giver halm, kan gemmes som såsæd og rammes af markmus. Har man nået niveauet, kommer de med det samme i et gammelt gem.
* **Møllen:** 10 rug bliver til 4 rugmel, 10 havre til 4 havregryn. **Bageriet:** 4 rugmel bliver til 3 rugbrød. Alle tre varer kan sælges fra laden, stå i gårdbutikken og komme på sedlerne. `tidNu` på en afgrøde er tiden i spillet uden tillægget fra v0.28.
* **Pladser:** møllen, syltehuset, bageriet og mosteriet laver to hold på samme tid fra start (`KG.START_PLADSER`). Hver udvidelse lægger én til, så de ender på 5. Drivhuset, mejeriet og spinderiet starter med 1 som før.
* **Mosteriet** bruger 18 æbler pr. hold og giver 6 most (før 12 og 4).
* **Træer:** 12 pladser i tre rækker. Den nye række (id 8 til 11) står bagerst, og hækken er rykket om bag den. Alle slags træer kan stå på alle pladser. Træ nr. 9 til 12 koster 2.800, 3.300, 3.800 og 4.400 mønter og 3 kløverblade.
* **Sælg:** knappen i træets og buskens vindue hedder nu Sælg og viser mønterne (en fjerdedel af den sidste pris). To tryk på et sundt træ. Er laden fuld, åbner vinduet også for et modent træ, med en knap til laden. Et sygt træ kan også sælges.
* Billeder: ni nye fra Gemini (batch 304). Nye replikker er stille, til Isabella har indtalt dem.
* Test: `tools/test_v304.cjs` (29 tjek). Rettet til de nye tal: test_sim, test_v029, test_v301_foraedling, test_v301_samling. test_guide fejler en gang imellem på tid, også på V3.03.
* V3.03 var aldrig pushet. Den er genskabt fra forhåndsvisningen og ligger som sin egen commit før denne.

## V3.03 (14/12 2026 nat): dyr der går rundt, færre sten og plager, lavere priser og ting for materialer

Kaspers ønsker fra telefonen kl. 22.22.

* **Cache:** alle scripts i `index.html` har `?v=303`, billederne `?b=<batch>` (dybde.js) og baggrundene `?v=303`. Telefonen blandede gamle og nye filer, så kvasbunken, pindsvinet og skiltet blev tegnet i kode, selv om Geminis og ChatGPTs billeder lå på serveren. Husk at hæve `?v=` ved næste udgivelse.
* **Husdyrene:** de tegnede husdyr fra batch 9 og jul batch 16 er tilbage (mindre realistiske end V3.02's racer). Dyrene går nu rundt i folden, står stille og græsser, vender sig efter vejen og hopper lidt, når de går (`vandre()` i gaard.js). Nye tegninger fra Gemini står i browserkøen.
* **Sten:** ved hver 8. høst (før hver 3.), højst 2 bunker (før 6), og ingen nye, når der ligger 16 sten.
* **Plager og vejr:** plager cirka hvert 25. minut (før 10), vejr hvert 35. (før 14), det første vejr efter 15 minutter. En plage venter, mens der er vejr.
* **Priser:** husenes udvidelser 2, 4 og 8 gange husets pris (før 3, 8 og 20) og 2, 5 og 10 kløverblade. Siloen dobbelt pr. trin (sidste trin 11.200, før 17.500). Gårdbutikken 3.150 og 6.300 (før 4.200 og 10.500). Marker fra nr. 24: 600 mere pr. mark, højst 15.200 (før 98.500). Dyr i andet trin lidt billigere. Konsekvens (balance-robotten): den dovne har købt alt vigtigt efter cirka tre uger, før en måned.
* **Ting for materialer, uden mønter:** kvasbunke (6 kvas), stendige (12 sten), læhegn (6 træ, 4 kvas), vandhul (10 sten, 4 træ), insekthotel (3 træ, 3 kvas), fugleskræmsel (3 halm, 1 træ), fuglebad (6 sten), bænk (4 træ), og nyt: halmballer (4 halm), brændestabel (5 træ), stenbunke (8 sten). `SIM.buy` trækker nu materialerne (før blev de ikke trukket).
* **Fæld og grav op:** alle træer og buske kan fældes eller graves op. Et sundt træ eller en sund busk kræver to tryk og giver en fjerdedel af den sidste pris tilbage, plus træ og kvas.
* **Drivhuset** står ude på græsset til højre for markerne (19,3; 10,8) og er lidt mindre (1,7).
* **15/12 morgen:** det rolige græs fra før V3.02 er tilbage (`assets/bg/jord.jpg` og `jord_sne.jpg`). Geminis vilde græs var for voldsomt.
* **Gårdhunden og gårdkatten** (15/12): mindre (0,55 mod 0,85) og ude på bart græs (`GAEST_PLADS` i gaard.js, 4 til 5 pladser pr. område). Skifter man billede, flytter de sig, når deres område er ude af syne. Kommer man tilbage til appen, sidder de et nyt sted. Tryk på dem: landmanden går hen og hilser, og de bliver glade. Har de en boble med en hånd, vil de klappes, og det giver 3 erfaring (`KG.XP.klap`), ingen mønter eller kløverblade. Når ræven er der, står hunden vagt ved hønsene, og når der er rotter, sidder katten ved laden. `KG.GAEST_ALLE = true` viser alle pladserne.
* Test: `tools/test_v303.cjs` (27 tjek). Rettet: test_sim, test_v301_materialer, test_v301_samling, test_v036 og versionstjek.

## V3.02 (14/12 2026 aften): al grafik fra Gemini og ChatGPT, racerne, spinderiet og Søen

Kaspers ønske 14/12: alle billeder og små navigationsfiler skal være lavet med Gemini eller ChatGPT, ikke af Claude.

* **Grafik:** 46 Gemini-filer til de nye afgrøder, pære- og kirsebærtræerne og varerne (V3.02-mappen i Drive), 14 ChatGPT-filer (materialer, naturprojekter, ukrudt, sneglen, insekthotellet, grøntkassen) og cirka 45 nye Gemini-filer: runde knapper, tællere, træskilt, bånd, kort, mærker, klar-boblen, træscenen, kalender, skraldespand, kasse, sol, sæsonmærker, Ø-mærket (rødt, og grønt, blåt og gråt farvet af samme billede), giften, kontrollanten, de seks modtagere, honningkagen, bogen, rotten, pindsvinet, firbenet, spurven, tudsen, guldøjet, kampestenen, træstubben, sivene, skiltet, græsset under gården (med og uden sne), app-ikonet og Geminis logo.
* **Kode:** `src/art/ui.js` bruger billederne (knapbund, tæller, skilt, bånd, kort, mærker, bjælke, boble, podie). Kodetegningerne er kun reserve, hvis et billede mangler. `src/art/dybde.js` kobler naturen, smådyrene, ikonerne og varerne på filerne (`har1`: kun når filen findes) og `A.pngFra` for modtagere.js og oemaerke.js. Blomsterstriberne lægges som flere markflader (`render.js`). Ukrudt, snegl og guldøje i `screens/haender.js` er billeder.
* **Taget ud:** `assets/bg/kort_jul.jpg` og `start_a_jul.jpg` (Claudes). Med sne bruges kortet og startbilledet uden sne.
* **Dyrene:** nye Gemini-tegninger af de gamle danske racer: dansk landhøns, jysk kvæg, dansk landfår og Mangalitsa. Racen står i dyrenes tekst, og et Vidste du-kort pr. race kommer med det første dyr (trigger `dyr_<id>`).
* **Spinderiet** (niveau 8, Skovkanten ved fårene): 2 uld til 1 garn på 3 timer. Garn sælges i gårdbutikken. Følger husenes regler (udvidelser, portioner med træ, mestring: Spinderen).
* **Søen:** tryk på den lille sø på gården, så åbner et vindue med Geminis maleri af søen og fem dyr (frø, gedde, guldsmed, fiskehejre, ænder). Tryk på et dyr, så fortæller Otto om det (`src/screens/soeen.js`).
* **Lyd:** 127 nye Isabella-klip (kg1063 til kg1189) fra Drive-mappen V3.02.
* **Træernes sygdom:** pæretræer får frugttræskræft (svamp), kirsebærtræer bakteriekræft.
* **Test:** `node tools/test_v302.cjs`.

## V3.01 (14/12 2026)

Kaspers ønske 14/12 kl. 07.02: forslagene fra genre-researchen (alle undtagen 9, 18 og 19), ti nye afgrøder og træer og en ny forside. Bygget i syv dele (A til G) på hver sin gren og samlet i del H på `kloever-v301`. Den fælles plan står i `V301-PLAN.md`. Detaljerne for del B, C, D og E står i deres egne afsnit længere nede.

* **A Afgrøder:** salat, porrer, agurker, squash, selleri, asparges (flerårig), artiskokker og græskar på Marken, én ny ting pr. niveau fra 7 til 16, to sorter hver. Pære- og kirsebærtræer i Frugthaven. Alle varer har `rigtig` (rigtig tid) og `saeson` (måneder). Så-menuen har to sider. Ti nye Vidste du-kort (`src/data/cards4.js`), tegnet i kode i `src/art/afgroeder.js`.
* **B Forædling:** prisreglen (`KG.PRISREGEL`), portioner 1, 2, 3 og 5 (`KG.PORTION`) og mestring med tre stjerner (`KG.MESTRING`).
* **C Materialer og natur:** halm, kvas, sten og træ (`st.mat`), materialer på siloen, udvidelser, portioner og de dyre marker, dyr i trin (`KG.DYR_TRIN`) og fem naturprojekter (`KG.NATUR`).
* **D Bestillinger:** sedler fra seks modtagere (op til 6), afvis med skraldespanden, ugens grøntkasse og sæsonbonus (`KG.iSaeson`).
* **E Ingen tab:** ræven skræmmer, rotter tager få stykker, sygt træ dør ikke, plager og vejr venter, når man er væk. Lugning, snegle og insekthotellet med hænderne.
* **F Ø-mærket:** seks krav (ingen gift, dyr på græs, sædskifte, kløver, eget foder, kompost), tre dages omlægning, kontrollantens besøg og det røde Ø-mærke. Med mærket ganges gårdbutikken, sedlerne og grøntkassen med 1,2 (`KG.oeFaktor`). `src/sim/oemaerke.js`, `src/screens/oemaerke.js`, tre Vidste du-kort.
* **G Forsiden:** baggrunden dækker skærmen uden at blive strakt (`R.cover`) fra 16:9 til 21:9, V3.01 nederst til højre og en glidende overgang fra indlæsningen. `start_v3.jpg` bruges, når den findes.
* **H Samling og balance** (forslag 1, 16, 20 og 21):
  * Delene spiller sammen: de nye afgrøder, pærer, kirsebær og hvide asparges står på modtagernes lister og kan komme på sedlerne og i grøntkassen (før tre blindgyder i `tools/kaeder.cjs`). Hvide asparges kommer på sedlerne, når man har dyrket dem. Sneglene kan sidde på salaten, og Ottos tip siger nu "En snegl på marken!". Ø-mærkets sædskifte tæller med de nye afgrøder.
  * Priser: salat, porrer, agurker, squash, selleri og græskar er rettet, så del B's regel holder (jo længere tid, jo færre mønter pr. minut). `tools/pristabel.cjs` sorterer efter tid og springer asparges over (flerårig).
  * Niveauerne går langsommere fra niveau 10 (`KG.NIVEAU_XP`, `KG.NIVEAU_STEP`), og marker fra nr. 24 er dyrere. Se `tools/balance_v301.md`.
  * Rosenbuen stod foran gårdbutikken. Den står nu mellem stuehuset og butikken.
  * Marken tegnes hurtigere: græsset og engen gemmes som ét billede, så længe kameraet står stille, de låste marker tegnes som én sti, og billederne skaleres med mellemkvalitet. Målt med færdig tegning: 22 ms før, 14 ms nu (`test_play` måler nu med færdig tegning, før målte den kun JavaScript).
  * Bogen siger "Du har samlet N kort." uden det samlede tal, som ikke passede til lydfilerne (nu 122 kort, filerne siger 100). Bogen viser stadig "N af 122".
  * Forhåndsvisning: `node tools/forhaandsvisning.cjs` bygger én HTML-fil med alle scripts, grafikken og skrifterne (cirka 17 MB), der kan åbnes uden server. Lydfilerne er ikke med, så den er stille. `UDEN_GRAFIK=1` giver en lille fil, hvor alt tegnes i kode.

**Balance-robot (forslag 20).** `node tools/bot.cjs dage flittig` (eller `doven`, `glemsom`) spiller 30 dage og bruger alt det nye. `node tools/bot.cjs rapport` laver tabellerne i `tools/balance_v301.md`. Den flittige (hver time) når niveau 10 første dag og 20 efter to uger. Den dovne (3 gange om dagen) og den glemsomme (én gang om dagen) får noget vigtigt nyt inden for 1 til 2 besøg og hober ikke mønter op. Efter cirka 19 dage har den flittige købt alt, og så hober mønterne sig op: der mangler indhold fra niveau 20 og op (fx Søen).

**Tidslag (forslag 1).** Hvert lag (under 3 min, 10 til 30 min, 1 til 2 t, 3 til 6 t) har mindst én afgrøde, ét dyr eller én forædling, og intet tager over 6 timer (`KG.TID_MAX`), heller ikke portioner, byggeri og naturprojekter. Tabellen står i `tools/balance_v301.md`.

**Ingen penge for tid (forslag 16).** Intet i spillet kan købes for rigtige penge. Alt koster mønter, kløverblade eller materialer. "Gør færdig" koster kun kløverblade. Der er ingen tilfældige gaver for penge, ingen tilbud med nedtælling og ingen fordele, der udløber: powerups ligger i kurven, til de bruges, og dagens gave og julegaverne er faste lister. Det eneste, der kan gå forbi, er julekalenderens låge, hvis man ikke kigger ind den dag (Kaspers valg 11/12), og ugens grøntkasse, som skiftes ud efter en uge, men så giver salgsprisen for det, man nåede. Tjekket i `tools/test_v301_samling.cjs`.

**Tid efter baggrunden (forslag 21).** Al tid er tidsstempler (`KG.now()`, `st.last`). Skjules fanen, gemmes spillet med det samme. Bliver den synlig igen, eller vågner telefonen, regnes alt frem fra tidsstemplerne: marker, træer, dyr, huse, gårdbutikken og naturprojekterne er lige så langt, som hvis spillet havde været åbent. Plager, vejr og ræv venter, mens man er væk. På Gården tikker næste billede selv, så beskederne (fx et færdigt hus) ikke forsvinder (`KG.onWake` i `src/main.js`). Over 8 timer tæller kun 8 timers vækst, men intet tager over 6 timer, så alt er klar. Ny `tools/test_v301_baggrund.cjs`.

**Testet:** alle tests er grønne, én ad gangen på grenen `kloever-v301`: `test_sim` 230, `test_flow` 130 (kørt tre gange, grøn hver gang. Tjekket af halvfærdig grafik venter nu op til 5 sek. på at figuren bliver tegnet igen, det var det, der fejlede en enkelt gang), `test_play` 51 (Marken 13,7 ms pr. billede, grænsen er 16), `test_guide` 27, `test_lade` 12, `test_rundvisning` 29, `test_toej` 11, `test_vejr` 14, `test_v026` 10, `test_v028` 8, `test_v029` 15, `test_v030` 44, `test_v032` 10, `test_v033` 10, `test_v034` 12, `test_v035` 6, `test_v036` 17, `test_v301_afgroeder` 84, `test_v301_foraedling` 69, `test_v301_materialer` 87, `test_v301_bestillinger` 74, `test_v301_haender` 59, `test_v301_oemaerke` 73, `test_v301_forside` 112, og de nye `test_v301_samling` 54 (delene sammen, tidslag, ingen penge for tid og robottens mål) og `test_v301_baggrund` 19. Rettet efter sammenfletningen: `test_v301_foraedling` (portionerne koster nu også halm, træ eller sten fra del C), `test_v301_materialer` (gemmet i testen havde erfaring nok til niveau 6 med de nye niveauer), `test_v301_afgroeder` (prisreglen fra del B gælder for de nye afgrøder) og `test_v301_bestillinger` (blindgyderne). Skærmbilleder af Gården, Marken, Frugthaven og Skovkanten i 844x390 og 667x375 med alt låst op er set igennem. Forhåndsvisningen er åbnet i Chrome: forsiden og gården kommer frem uden konsolfejl.

**Ikke testet:** på en rigtig telefon (kun hovedløs Chrome i 844x390 og 667x375), lyden i forhåndsvisningen (er slået fra), og balancen med plager, vejr, ræv og hænder slået til (robotten spiller uden dem). Kløverbladene er ikke ændret: den flittige får cirka 200 om dagen, mest fra blomsterstriberne (se rapporten).

**Nye replikker uden lyd** (sætninger, Isabella skal indtale): A cirka 114, B 13, C 72, D 48, E 51, F 55, G 0, og H 124 ("Din bog. Du har samlet N kort." for N fra 0 til 122 og "En snegl på marken!"). Dertil kommer sætninger, der sættes sammen i koden (fx rigtig tid og priser). Find dem sådan: `node tools/test_stemme.cjs` skriver alle faste replikker uden lydfil (afgrøder, kort, butik, områder, guider og bogen), og de andre tests skriver "Stemme, ingen lydfil til:" nederst med det, spillet faktisk sagde uden lyd. `test_stemme` fejler med vilje, indtil filerne er lavet.

## V3.01 del C: materialer, kapacitet og naturprojekter (forslag 6, 7 og 8)

Mønterne hobede sig op, og kapacitet kostede kun mønter. Nu kommer der materialer fra gården selv, og de bruges til at bygge større og til natur.

* **Materialer** (`src/data/materialer.js`, `src/sim/materialer.js`): halm, kvas, sten og træ i `st.mat`. De fylder ikke i laden. Faste regler, intet held (`KG.MAT_R`): 1 halm for hver 2. mark med hvede eller spelt. Ved hver 3. høst på Marken dukker der sten op på marken, og et tryk giver 2 sten (højst 6 bunker venter). 1 kvas for hver 4. pluk i Frugthaven, og når et træ beskæres (1), fældes (2 kvas og 2 træ) eller en busk graves op (1). I Skovkanten vælter en stamme hver halve time (højst to venter, den første ligger der fra start), og et tryk giver 2 træ og 1 kvas. Funktioner til de andre dele: `SIM.giveMat`, `SIM.harMat`, `SIM.brugMat`, `SIM.matMangler`.
* **Laden** har en hylde med de fire materialer (ikon og tal) øverst. Et tryk viser skuret med store kort og det, materialet kommer fra.
* **Kapacitet kræver materialer** (`KG.MAT_KRAV`): en pris kan have `mat`, og `SIM.afford` og `SIM.pay` tager den med. `KG.price` viser ikon og tal, rødt når man mangler. Siloens trin 3 til 6 (træ, siden også sten), husenes tre udvidelser (2, 5 og 10 af træ og sten) og marker fra nr. 17 (træ, fra nr. 29 også sten).
* **Dyr i trin** (`KG.DYR_TRIN`): prisen stiger stadig dyr for dyr i den første flok. Derefter kan man få flere af samme slags til samme pris hver (som i Hay Day), fra et højere niveau og med halm til strøelse: høns 7 til 12 (niveau 6, 1.800 og 1 halm), løbeænder 7 til 10, får 5 og 6, køer 5 og 6 (også træ), grise 4 og 5. Skovkanten tegner op til 6 køer (3 pr. række) og 5 grise.
* **Naturprojekter** (`KG.NATUR`, vinduet `LAG.natur` i `src/screens/natur.js`): kvasbunke (niveau 2, kvas, pindsvin), stendige (niveau 3, sten, firben og mariehøns), blomstereng (niveau 4, vilde bier), læhegn (niveau 5, træ, fugle) og vandhul (niveau 6, sten og træ, frøer og tudser). Hvert står på sin plads med et skilt og en hammer, koster mønter og materialer, tager 10 min til 1 t 30 og giver et kløverblad hver anden time (højst to venter). Virkning: stendiget giver 2 mariehøns mere, kvasbunken tager én løbeand af snegleplagen, vandhullet halverer den, læhegnet holder storm væk fra de fire nærmeste rækker marker, og blomsterengen bestøver jordbærrene og giver 400 m² blomster. Syv nye Vidste du-kort (sten, halm og de fem projekter).
* **Tegninger i kode** (`src/art/natur.js`, lagt før `billedbog.js`): materialerne som varer, sten på marken, den væltede stamme, stendige, kvasbunke, vandhul, siv, skilt, pindsvin, frø og tudse, firben og fugl. Læhegnet bruger skovens træer og buske, blomsterengen blomsterne fra striben.
* **Fælles filer** (små ændringer): `index.html` (fire nye scripts), `src/screens/gaard.js` (krog for natur i Marken, Frugthaven og Skovkanten, prisskiltet på næste mark, køer og grise i to rækker), `src/screens/common.js` (`KG.price` med materialer og `maxW`, `KG.priceW`), `src/screens/lag.js` (dyr i trin viser niveauet, lidt plads til materialer i priserne, ladens farveforklaring rykket til venstre), `tools/bot.cjs` (samler sten og stammer og bygger natur). Gem: `st.mat`, `st.matx` og `st.natur` lægges på i `KG.STATE.fresh` og `migrate` fra `src/sim/materialer.js`. Gamle gem får en væltet stamme med det samme.
* **Test:** ny `tools/test_v301_materialer.cjs` (87 tjek, regler uden browser og spillet i Chrome i 844x390 og 667x375). `test_sim` giver materialer i tjekket af alle 42 marker, `test_v029` i tjekket af udvidelserne, og `test_v033` tæller mindst 100 kort.

## V3.01 del E (14/12): ingen tab, man ikke kan rette, og fyldopgaver med hænderne

Forslag 14 og 15 fra genre-researchen. Hay Days vigtigste valg er, at intet dør, og at der ikke er straf for at være væk. Læringen er den samme (hund, kat, hegn, beskæring, kuren mod plagen).

* **Ræven skræmmer, den tager ikke** (`src/sim/raev.js`, `KG.RAEV_R.gem` 150 sek.): når uret er nede, gemmer høns eller løbeænder sig i én runde (`f.gemtTil`, et tidsstempel). Hønsene lægger ikke æg (det, der var på vej, bliver først klart efter runden), og de kan ikke fodres. Ænderne er væk fra marken. Så kommer de frem igen, og intet dyr forsvinder. Hund og tryk på ræven virker som før. `SIM.raevGemt`, `flokView(...).gemt`, boble "Gemmer sig" over folden.
* **Rotter og mus** (`KG.ROTTE_STK` 2, 3, 4 stk. efter styrke): højst nogle få stykker af én vare, den de har mest af, aldrig en andel af lageret.
* **Sygt træ** (`SIM.treeTjek`, `treeView`): giver halv høst, til det beskæres, men dør ikke af sygdom. Et træ med modne æbler kan plukkes, selv om det er sygt. Alder gælder stadig (v0.34: træet går ud efter sidste høst).
* **Plager og vejr, kun mens man spiller:** plagens ur står nu stille, når man er væk (før blev høsten tabt). Uden kur giver de ramte steder halv høst, og kun den ene høst (`KG.PLAGE_R.tab` 0,5, før en tiendedel). Vejr, ræv, bladlus, ukrudt og snegle venter alle, når man har været væk mere end 60 sek. (`gap` mellem to ticks, tid som tidsstempler i `st.last`). Vejr og plager varsler altid først og giver tid til at gøre noget.
* **Fyldopgaver med hænderne** (`src/sim/haender.js`, `src/screens/haender.js`, `st.haender`, `KG.HAENDER_R`): fra niveau 2, aldrig i øvebanen, aldrig straf.
  * *Lugning:* ukrudt (mælkebøtte, skvalderkål, tegnet i kode) kommer på en voksende mark hvert 70. til 110. sekund (højst 3). Tryk, så trækkes det op og flyver til kompostbunken: 1 gødning, og hver tredje gang 5 mønter. Forsvinder uden straf, når marken er høstet. Otto: økologer luger i stedet for at sprøjte.
  * *Snegle:* en snegl på kål eller salat hvert 110. til 170. sekund (højst 2). Tryk, så samles den. Løbeænder får den (4 mønter), ellers kommer den i en spand (2 mønter). Er der en sneglesplage, bygger det ovenpå: hver ramt mark får 2 snegle, og er de samlet, er marken klaret (`pl.fix`). Når alle er klaret, er plagen løst. Køb af løbeænder virker stadig.
  * *Insekthotellet:* en gang om dagen (første gang en time efter købet) kommer en boble over hotellet. Tryk viser gæsterne (vilde bier, mariehøns og et guldøje) og giver et kløverblad. Gæsterne har faktalinjer, som Otto læser op, når man trykker på dem.
* `?haender=1` eller `#haender` sender ukrudt og en snegl med det samme (`SIM.haenderNu`). `KG.HAENDER_FRA` og `window.KG_HAENDER = false` slår dem fra (testlib gør det som standard, som for vejr og ræv).
* **Gem:** `st.haender` og `dyr[x].gemtTil` har standardværdier i gamle gem. Versionsnummeret i `state.js` er ikke hævet.
* **Test:** ny `tools/test_v301_haender.cjs` (59 tjek). `test_sim` (plage tabt ved fravær og sygt træ er rettet), `test_v030` (ræven skræmmer, rotter få stykker) og `test_vejr` er tilpasset og grønne.

## v0.31b (13/12 formiddag): de 12 billeder fra Gemini

Tegnet i Gemini-chatten "Drivhus til Kløvergården" (https://gemini.google.com/app/7d53f174edea0446), hentet med canvas-download, fritlagt (flood fill fra kanten) og bygget med `tools/grafik/byg.py`: `hus_drivhus`, `hus_drivhus_ruin`, `hus_syltehus`, `hus_syltehus_ruin`, `hus_gaardbutik`, `hus_gaardbutik_ruin`, `hegn_bjaelke`, `vare_bacon` og de fire syltetøjsglas. Drivhus, syltehus og gårdbutik står i `HUS` i `src/art/dybde.js`, varerne i `IT`. Hegnet bruger `hegn_bjaelke` (tegningen `hegnbj`, ét stykke pr. flise, anker i venstre stolpes fod), og uden filen tegnes rafterne fra v0.29b i kode. Alle tests grønne.

## v0.31 (13/12 morgen): hurtigere afgrøder, lavere salgspriser, mindre julegaver

Kaspers ønske 13/12 kl. 8.26: man skal høste 3 til 4 gange, før man har råd til noget, men afgrøderne skal skifte lidt hurtigere, så man kommer tilbage og passer dem.

* **Afgrøderne er hurtigere igen:** et kvarter mere end de oprindelige tider (før en halv time plus 15 %). Kartofler 35 min, gulerødder 1 t 15, løg 2 t 15, kål 3 t 15, tomater 4 t 15, jordbær 6 t 15. Kløver og hvede er uændrede. Træer, dyr og huse er uændrede (`KG.tider` i `src/data/gaard.js`).
* **Salgspriserne er 40 % lavere** på alle varer (`KG.PRIS_FAKTOR` 0,6 i `src/data/crops.js`, de gamle i `KG.PRIS_FOER`). Købspriserne er de samme. Gårdbutikken giver stadig halvanden gang laden pris. `KG.tider('foer')` sætter også de gamle priser tilbage (testene).
* **Mindre julegaver** (`KG.JULGAVER`): 50 til 100 mønter eller 1 kløverblad, og hver anden dag gratis pynt, der kun er til at se på: fugleskræmsel, hvidt stakit, fuglebad, rosenbue, blomsterkrukker, rødt stuehus, grøn lade, bænk, hundehus og sort lade. Låge 24 giver juletræet, 500 mønter, 5 kløverblade og en regnsky. Har man pynten i forvejen, får man 50 mønter.
* 10 nye Isabella-filer (kg681 til kg690). Alle tests grønne.

## v0.30 (13/12): v0.29 og v0.29b flettet sammen

To chats lavede hver sin v0.29 den 12/12. v0.29b (gårdkat, ræv og gårdhund, pynt for kløverblade, 42 marker, honning) lå kun i en planlagt kørsel uden adgang til repoet og blev hentet som patch, lagt på grenen `kloever-v029` og flettet ind her. Testen fra v0.29b hedder nu `tools/test_v030.cjs`.

## v0.29 (12/12 aften): gårdbutik, syltehus, huse med flere pladser, kølerum, nyt hegn, frie ænder og mere luft i Frugthaven

Kaspers ønsker 12/12 kl. 21.01. Billederne til de nye ting laves bagefter i Gemini og ChatGPT (se Billeder nederst i afsnittet). Indtil da tegnes de i kode.

* **Huse med flere pladser** (`KG.UDVID` i `src/data/gaard.js`, `SIM.pladser`, `SIM.slot`, `SIM.slots` i `src/sim/gaard.js`): møllen, mosteriet, bageriet, drivhuset, mejeriet og syltehuset kan udvides tre gange. Hvert trin giver én plads mere, så huset laver flere ting på samme tid. Prisen er 3, 8 og 20 gange renoveringen plus 3, 8 og 15 kløverblade, og det tager 3, 8 og 16 timer (før tidstillægget). Plads 0 er `st.prod[id]` som før, de andre ligger i `st.prodX[id]`. Huset kører videre, mens det udvides. Panelet viser pladserne til venstre (hent, ur og gør færdig for hver) og Udvid nederst.
* **Syltehuset** (`KG.BYG.syltehus`, niveau 5, 2.500 mønter) står lige ved siden af mosteriet. Jordbærsyltetøj (6 jordbær), hindbærsyltetøj (10 hindbær), solbærsyltetøj (10 solbær) og ribsgelé (12 ribs), 2 glas pr. gang, 3 til 5 timer. Nye varer i `KG.CROPS` (150 til 190 mønter). Glassene tegnes i kode.
* **Gårdbutikken** (`KG.BYG.gaardbutik`, niveau 4, 2.000 mønter) nede ved vejen på Gården. Man stiller op til 5 stk. af én vare på hver hylde (brød, bacon, syltetøj, ost, smør, most, mælk, æg, mel og uld, `KG.BUTIK_VARER`). Kunderne køber ét stk. ad gangen til halvanden gang prisen, også mens man er væk (`SIM.butikTjek`). Jo dyrere varen er, jo længere går der: 10 min plus 8 sek. pr. mønt (bacon 26 min, ost 50 min). Pengene ligger i kassen, til man trykker på mønt-boblen over butikken. 3 hylder, udvides til 5, 7 og 9. Panel: `LAG.gaardbutik` i `src/screens/lag.js`.
* **Kølerummet** (`KG.KOELERUM`): forædlede varer og bacon tæller ikke med i laden plads og bliver aldrig solgt af sig selv, så de kan gemmes til butikken og bestillingerne. Siloen har to trin mere (600 og 900 pladser).
* **Blomsterbordet ved møllen** (pynten Blomsterkrukker, `KG.SHOP` i `src/data/shop.js`) står nu meget mindre (`k: 0.55`) oppe i hjørnet til venstre for markerne i stedet for oven på møllen.
* **Løbeænderne går frit** rundt i et net af stier mellem markrækkerne og på græsset ved huset, med små pauser (`andPos` i `src/screens/gaard.js`).
* **Hegnet** har store stolper og to brede bjælker med god afstand, ikke et lavt stakit (`sFence` i `art.js`). Geminis gamle hegnstykke bruges ikke mere.
* **Frugthaven:** mere luft mellem træerne (2,4 x 2,5 fliser) og buskene (1,45), og en række bærbuske mere (12 pladser, `KG.BUSK_PRIS`). Gamle træer og buske bliver matte og brunlige (`slidFilter`), og en lille bjælke under hver viser, hvor meget den giver nu (grøn, gul, orange, rød).
* **Lyd:** 51 nye Isabella-filer (kg542 til kg592). Test: `test_sim` 223, `test_flow` 130, `test_lade` 12, `test_vejr` 14, `test_toej` 11, `test_v026` 10, `test_v028` 8, `test_guide` 27, `test_rundvisning` 29, `test_stemme` og ny `tools/test_v029.cjs` 15 tjek, alle grønne.
* **Billeder, der mangler** (laves i Gemini eller ChatGPT): `hus_drivhus` og `hus_drivhus_ruin`, `hus_syltehus` og `hus_syltehus_ruin`, `hus_gaardbutik` og `hus_gaardbutik_ruin`, `hegn_bjaelke` (et stykke hegn med stolpe og to bjælker), `vare_bacon`, `vare_syltetoej_jordbaer`, `vare_syltetoej_hindbaer`, `vare_syltetoej_solbaer`, `vare_ribsgele`. Når de findes: læg dem i `HUS` og `IT` i `src/art/dybde.js` og slå `nytHegn` til igen med det nye navn.

## v0.29b (12/12 formiddag): mere luft, 42 marker, større folde og nyt hegn

Kaspers ønsker 12/12 (dikteret, med tre skærmbilleder fra live).

* **Gården:** mere luft mellem stuehus, bageri, sø, lade og værksted. Bageriet står længere fra huset, og træet foran det er flyttet ud (`sideTrees` kan få egne pladser). Silo, høballer og hegn er rykket med.
* **Marken: 6 x 7 = 42 marker** (`KG.FIELD.cols`, to kolonner mere mod møllen). Møllen, drivhuset, komposten, fuglekassen og blomsterkrukkerne er flyttet til højre, så krukkerne ikke står oven på møllen. Vejrets mønstre regner med 6 kolonner.
* **Billigere marker og flere tidligere:** `REGLER.markPris` er 100 + 30 * i^1,7 mønter (rundet til 50), kløverblade fra mark nr. 13 (1 til 6). Mark nr. 16 koster 1.850 mønter og 1 kløverblad (før 6.000 og 4). `KG.NIVEAU` giver 42 marker på niveau 27 (før 28 på niveau 26), fx 12 marker på niveau 6.
* **Større folde med hytterne igen:** grisestien og fårefolden er større, kofolden lidt større, og grisehytten og fåreshelteret står inde bagerst i foldene. Bænken og insekthotellet er flyttet.
* **Honning** (`KG.HONNING`, `SIM.tagHonning` i `src/sim/have.js`): bistadet i Frugthaven laver en portion honning (2 krukker) hver halvanden time, højst tre portioner venter. Man skal have biavlerdragten for at tage honningen. Uden den åbner butikken med dragten valgt. Honningen går i laden (90 mønter stk.).
* **Honningkager** i bageriet: 3 mel, 2 honning, 1 smør og 1 mælk giver 2 honningkager (340 mønter stk., brød 110). Tid 6 t før tillægget. Opskrifter med fire varer står tættere i husets panel. Nyt Vidste du-kort om bier og honning.
* **Nyt hegn** (`raft` i `art.js`): en firkantet stolpe i hvert hjørne og ca. hver halvanden flise, og to brede rafter imellem. Tegnet i kode. `?hegn=gammelt` viser det gamle stakit.

## v0.29 (12/12): gårdkat mod rotter og mus, ræven og gårdhunden, pynt for kløverblade

Kaspers idéer 12/12 kl. 06.33 og afgørelser kl. 06.50 (pynt koster kløverblade, ræven må tage dyr).

* **Rotter og mus i laden** (`KG.PLAGER.rotter` i `src/sim/plager.js`): ny plage fra niveau 3. Den rammer laden (mål `k: 'l'`), og løber uret ud, spiser rotterne 20, 30 eller 40 % (styrke 1 til 3, mindst 1) af korn, mel og det, der er gemt til foder (`SIM.rotteMad`, `SIM.rotterSpiser`). Det gemte til såning og foder skæres ned, så det aldrig er mere, end der ligger. Kuren er en gårdkat (`kur: { ting: 'kat' }`): har man en kat, bliver plagen afværget (1 kløverblad), købes den, mens plagen er der, er den klaret (2 kløverblade). Plagepanelet har en Køb-knap, der åbner butikken med katten valgt. Markmusene på Marken har stadig tårnfalkekassen.
* **Gårdkat og gårdhund** i butikkens fane Ting (`kat` 600 mønter, `hund` 1.000 mønter). Katten sidder foran laden og i Ladens vindue, hunden står vagt mellem hønsene og kofolden. Alle katte og hunde tæller (`KG.KATTE`, `KG.HUNDE`, `SIM.harKat`, `SIM.harHund`). Ottos tip forklarer katten og hunden første gang.
* **Ræven kommer** (`src/sim/raev.js`, `KG.RAEV_R`): fra niveau 2, første gang efter 12 minutters spil, derefter ca. hvert 25. minut (plus/minus 5). Venter, mens en plage eller vejr er i gang, og vejret venter på ræven. Banner med ræv, nedtælling (60 til 90 sek. spil) og målet (høns eller løbeænder). Ræven lister fra kanten mod dyrene. Med gårdhund jager hunden den væk med det samme (1 kløverblad). Uden hund: tryk på ræven (1 tryk, 2 fra niveau 6, 3 fra niveau 12), så løber den (1 kløverblad). Når uret er nede, tager den 1 dyr (2 fra niveau 10). Uret står stille, når man er væk. `?raev=1` eller `#raev` (`#raev-and` for løbeænderne) sender ræven med det samme.
* **Pynt for kløverblade** (`src/data/shop.js`): farver på stuehuset (gul, rød, blå) og laden (blå, grøn, sort), hvidt stakit, rosenbue, hundehus, sort og grå kat, sort og plettet hund. Den gamle pynt koster stadig mønter. Pynten har nu flere sider i butikken (syv kort pr. side). Farverne males på billedet én gang, når det hentes (`KG.omfarv`, `KG.OMFARV` i `core.js`): de hvide mure på stuehuset og de røde brædder på laden. En farve, man ejer, kan males på eller tages af igen (`SIM.brugFarve`, `st.farve`). Pynt på Gården står på en plads på skærmen (`skaerm`).
* **Grafik i kode** (`src/art/art.js`): `kat`, `hund`, `raev`, `rotte`, varen `rotte` og pynten `stakit`, `rosenbue`, `hundehus`.
* **Vidste du:** tre nye kort (katte fanger mus og rotter, ræven jager mest i skumringen og om natten, hunden holder vagt). `sigTid` siger nu "et minut" og sekunder under et minut (`KG.sigTid`).
* **Gem:** `st.farve`, `st.raev`, `st.raevNext` og tre nye tællere. Gem fra v0.28 indlæses (testet).
* **Test:** ny `tools/test_v029.cjs` (39 tjek). `test_sim` 224, `test_flow` 130, `test_lade` 12, `test_vejr` 14, `test_toej` 11, `test_rundvisning` 29, `test_guide` 27, `test_v026` 10, `test_v028` 8 grønne. `test_play` fejler kun den kendte "Marken tegnes hurtigt nok" (20 ms). Robotten (`bot.cjs`) har ræven slået fra som plager og vejr.

## v0.28 (11/12 aften): dyrere kløverblade, længere tider, 28 marker, drivhus, mindre høst, gem til såning og bacon

Kaspers ønsker 11/12 kl. 22.29 og 22.41.

* **Gør færdig koster mindst 25 kløverblade** (`SIM.SKYND`, `SIM.skyndPris` i `src/sim/gaard.js`): 25 op til 1 t tilbage, 30 til 3 t, 35 til 6 t, 40 til 12 t, 45 derover. +5 for husene og +5 for hvert trin over det første. En regnsky koster 30 (før 3).
* **Længere tider** (`KG.TID_OP` og `KG.tider` nederst i `src/data/gaard.js`): kløver uændret 30 sek, hvede 2,5 min mere (3 min 15 sek), alt andet en halv time mere plus 15 %, rundet op til 5 min. Fx kartofler 55 min, gulerødder 1 t 40, kål 4 t, tomater 5 t 10, jordbær 7 t 25, æbletræ 4 t, høns 35 min, møllen 1 t 5 at bygge og 5 t 10 at male. Øvebanen er uændret. `KG.tider('foer')` sætter de gamle tal tilbage (testene bruger det).
* **Møllen hoppede** op og ned, mens den malede: billedets størrelse blev målt fra den gamle tegning, hvis vinger drejer. Rettet i `src/art/dybde.js`.
* **Tårnfalkekassen** er halvt så stor og står ude til venstre for de nye marker (`KG.TAARNFALK`).
* **28 marker** (7 rækker af 4, `KG.FIELD` i `src/data/areas.js`). De nye købes til sidst, én pr. niveau fra niveau 15 til 26, 7.500 til 25.000 mønter og 4 til 8 kløverblade. Marken på kortet er gjort større (`EXT` i `src/screens/gaard.js`), og kameraet kigger stadig på de første marker (`KG.FIELD.fokus`). Vejrets mønstre passer til 7 rækker og rammer 12 til 16 marker.
* **Dyrene:** løbeænderne har kun et lille hus, intet hegn. Grise, køer og får har kun deres indhegning (ingen hytte eller shelter).
* **Drivhuset** (`KG.BYG.drivhus`, niveau 6, 3.500 mønter): står som slidt ruin til højre for de nye marker og skal renoveres. Først da kan man dyrke tomater og jordbær (også på marken). Inde i drivhuset: tomater eller jordbær, én ad gangen, 14 pr. gang (en mark giver 6), uden plager, vejr eller træt jord. Såsæden tages fra laden, ellers købes frø (80 mønter). Tegnet i kode, ikke af Gemini endnu.
* **Mindre høst:** kløver 3, hvede 3, kartofler 4, gulerødder 5, løg 5, kål 4, tomater 6, jordbær 6, æbletræ 20, buske 11 til 12.
* **Næsten alt kan gemmes til såning:** gulerødder, løg, kål, tomater og jordbær kan nu også sås med egen høst fra laden (`saeg`). Købte frø til dem koster det samme som før (`koebX: 1`).
* **Grisene giver bacon:** 2 pr. gris pr. runde (120 mønter stk.) plus gødning som før. Ingen gris forsvinder, der er bare en timer igen.
* **Test:** `test_sim` 223, `test_flow` 130, `test_lade` 12, `test_vejr` 14, `test_toej` 11, `test_rundvisning` 29, `test_guide` 27, `test_v026` 10 og ny `tools/test_v028.cjs` 8 tjek, alle grønne. `test_play` 50 af 51: tegnetiden er 21 ms mod 16,6 ms før på samme maskine (grænsen er 16). Årsagen er ikke fundet; de nye marker og den større Marken er ikke årsagen (målt). Den gamle regel om ingen pause over 90 sek. den første halve time holder ikke med de nye tider (162 sek.) og er nu kun en udskrift.

## v0.27 (11/12): indstillinger, Frugthaven som investering, plager der vokser, Dine ting og dagens julegave (oven på v0.26 med vejret)

Kaspers ønsker 11/12 kl. 19.13, 19.23 og 19.35.

* **Indstillinger:** tandhjulet øverst til højre (før pause). `LAG.indstil` i `src/screens/lag.js` (`LAG.pause` peger på den). Spil, Kort, Bog, Figur, Start, og nyt: Fuld skærm (`KG.fuld` i `core.js`, skjuler browserens bjælke på Android, iPhone kan ikke), Genindlæs (`KG.genindlaes`, gemmer først) og Lyd. Ikonerne `ui_indstillinger`, `ui_fuldskaerm`, `ui_fuldskaerm_ud` og `ui_genindlaes` er tegnet i Gemini. Uden filerne tegnes de i kode (`gear`, `fullscreen`, `reload` i `art.js`).
* **Frugthaven:** intet sås om og intet foder, men det tager længere tid (`KG.TREES`, `KG.BUSKE`): æbletræ 3 t at vokse og 1,5 t mellem høst (30 æbler), buske 1 til 1,5 t og 30 til 45 min. Alder: fuld høst de første 12 (buske 16) høster, så 6 % (5 %) mindre pr. høst, aldrig under 30 % (`REGLER.alderTrae`, `alderBusk`, `SIM.alder`). Gamle træer fældes (`SIM.faeld`), gamle buske graves op (`SIM.fjernBusk`). Kræft: chance pr. høst 2 %, stiger med alderen, højst 20 % (`REGLER.kraeft`). Et sygt træ giver halv høst og dør, hvis det ikke beskæres (40 mønter), før æblerne er modne. Et dødt træ ligger som væltet stamme. Gamle gem: høster fra før v0.26 tæller ikke med i alderen (`haveV26`).
* **Plager vokser med niveauet:** `SIM.plageStyrke` 1, 2 eller 3 (lille, stort, voldsomt angreb). Det bestemmer antal løbeænder, middelets trin (insektnet, feromonfælder og tårnfalkekasse har nu tre trin) og antal tryk pr. sted. Nyt middel: regntag mod gråskimmel (tre trin). Kartoffelskimmel smitter kun mellem marker, der står op ad hinanden (på styrke 2 og 3 blæser den længere), og kuren er at fjerne toppen: marken høstes med det samme, men giver mindre (`p.top`). Har man revet blade eller gjort rent, kommer den plage sjældnere i et døgn (`st.forebyg`). Panelet `LAG.plage` viser og siger, hvad der skal til nu (fx 1 / 3 løbeænder med en Køb-knap), og hvordan man undgår det næste gang. Det popper op, når plagen kommer.
* **Mariehøns som antal:** hver stribe i blomst giver 2, insekthotellet 3 (`SIM.mariehoens`). En mark med bladlus skal have 1, 2 eller 3 (niveau 1, 5, 8). Markpanelet viser antallet og hvor man får flere. Ny hjælper: æske med mariehøns (3 kløverblade), som fjerner bladlus på alle marker.
* **Dine ting:** knappen nederst til venstre viser din egen landmand. Hver hjælper har billede, navn, antal og forklaring, og mangler man en, kan den købes. Butikken har en ny fane, Hjælpere.
* **Dagens julegave:** popper op første gang, man kigger forbi gården i december (`LAG.julDag`). Kun dagens låge kan åbnes, de sprungne er væk. Ingen julekalenderknap.
* **Tomater og laden:** cherry og bøf har hvert sit billede i sortsvalget (planterne fra batch 6). Bestillinger skriver navnet under billedet (fx Tomater, alle slags). Laden viser små ikoner for, om varen kan sås og fodres, og siger præcis, hvad den kan bruges til.
* **Test (efter fletning med vejret):** `test_sim` 205, `test_flow` 129, `test_play` 51, `test_lade` 12, `test_vejr` 14, `test_toej` 11, `test_rundvisning` 29, `test_guide` 27 og ny `tools/test_v026.cjs` 10 tjek, alle grønne. Gavevinduets billedforklaring af regnskyen fra v0.26 er erstattet af teksten på kortet i Dine ting, og hverdagsgaven af landmanden.

## Hvad man kan (v0.10, 3/12)

v0.7 følger genrens konsensus (Hay Day, Township), valgt af Kasper 1/12 ud fra researchen "Kløvergården: hvad gør de andre gårdspil?".

1. Bredformat: den logiske bredde følger telefonen (1920 til 2400 x 1080). Gården fylder hele bredden.
2. Startskærm med profilkort, figurbygger med navn og gårdnavn.
3. Øvebanen med Ormen Otto i tre trin: så kløver og høst den (mønterne flyver op med det samme), så hvede efter kløver og se ekstra høst, og få Frugthaven og en kurv med gaver. Resten forklarer Otto som små tip nederst, første gang man møder noget nyt (KG.tip i screens/gaard.js).
4. Salg direkte: der er ingen gårdbutik og intet lager. Alt sælges i det øjeblik, det høstes (SIM.earn). Dyrenes foder købes for mønter, når de fodres.
5. Niveauer: alt, man gør, giver erfaring (KG.XP). Bjælken øverst viser niveauet. Kartofler på niveau 2, kål på 4, Skovkanten på 5, jordbær på 7, og antallet af marker følger niveauet (KG.NIVEAU). Et nyt niveau vises på en skærm med det, der er låst op, og et kløverblad.
6. Træk for at så og høste: træk et frø ud af så-menuen hen over tomme marker, eller pres på en moden mark og træk seglen hen over de andre modne. Et tryk virker som før.
7. Bestillinger: knappen med sedlen nederst til højre. 2 til 4 sedler (efter niveau) med varer. Det, man høster, tæller automatisk med. En fuld seddel leveres for bonusmønter og erfaring. Pilen giver en ny seddel.
8. Ingen tab, mens man er væk: bladlus kommer kun, mens man spiller. Mariehøns fra blomsterne spiser dem og giver 25 % ekstra høst. Træt jord er der stadig, fordi det er spillets vigtigste læring.
9. Ottos daglige gave: én gave første gang hver dag. Ingen stribe, der kan brydes (Kaspers beslutning). Den 14. dag, man har kigget forbi, er gaven stor.
10. Julekalender i december: 24 låger med gaver. Låger, man har sprunget over, kan stadig åbnes. Hver åbnet låge tænder en pære i lyskæden øverst.
11. Ét kvadratisk kort (v0.9): Gården (stuehus, rød lade og en lille sø med ænder) og Skovkanten øverst, Marken og Frugthaven nederst, med eng og grusstier imellem og kun lidt skov. Én finger trækker frit i alle retninger, og et kast glider videre. Knib, hjul eller lupknapper zoomer fra hele kortet til 2,4. Zoomet langt ud er kortet til at se på, og et tryk på et område flyver derhen. Det lille kort nederst i midten viser de fire områder og flyver hen til det, man trykker på. Piletasterne går til nabo-området. Stuehuset åbner bogen, laden butikken, og søen får ænderne til at rappe. Tryk på græsset, så går landmanden derhen. Billeder, der er ved at blive tegnet i en ny størrelse, vises strakt i den gamle imens (KG.put i core.js).
12. Større områder (v0.10): hvert område er forstørret på kortet (Marken 1,5 gange, Frugthaven og Skovkanten 1,3, Gården 1,25, `SC` i gaard.js), så marker, træer og dyr er store ved zoom 1. Markerne har mere luft imellem (0,45 flise). Engen mellem områderne er smal (160), og der er færre træer i kanten. Bier og sommerfugle er mindre og færre. Ting langt uden for skærmen tegnes ikke (R.scene), og græsset tegnes kun dér, hvor det ses (R.groundTile).
12. Zoom og scroll: knib med to fingre, hjul eller lupknapperne (1 til 2,4 gange). Zoomet ind scroller én finger inden for området.
13. Sorter og info: tryk på en afgrøde i så-menuen og vælg sort på to store kort. Første høst af en ny sort giver et kløverblad. Mange sorter på Marken giver færre bladlus. i-knappen læser om afgrøden.
14. Frugthaven med æbletræer og bærbuske, Skovkanten med høns, køer, dødt ved og insekthotel.
15. Ottos opgaver øverst til venstre (33 i alt) og gaver (regnsky, kartoffelkasse, Ottos bog).
16. Spørgsmål ligger som små kløvere i græsset og åbnes, når man har lyst.
17. Pynt for mønter: butikken har to faner, Ting og Pynt. Blomsterkrukker, fugleskræmsel, fuglebad, bænk og i december et juletræ. Hver ting har sin faste plads på gården og giver erfaring. Låge 12 og 24 i julekalenderen giver krukker og juletræ.
18. Sømløst kort (v0.11): ingen stier, skilte eller låste områder. Dyrefolden er åben fra start (høns på niveau 1, køer på niveau 5). Ingen sne, kun nissehuer på landmanden og dyrene og en lille nisse, der løber rundt i december (`?sne=1` giver sneen tilbage). Kløverne i græsset er større og ligger for sig selv. Tekst under 46 er 1,3 gange større (`UI.big`).
19. Laden og forædling (v0.12): for hver vare vælger man i laden: gem eller sælg med det samme. Det gemte er foder til dyrene og varer til husene, og laden kan sælge og levere til bestillinger. Siloen sætter pladsen (40, 80, 160, 300). Huse, der tager timer: mølle (hvede til mel, 4 t), bageri (mel og æg til brød, 4 t), mosteri (æbler til most, 8 t), mejeri (mælk til smør 2 t eller ost 12 t). Værkstedet på Gården bygger ét middel ad gangen: fuglekasser (tre trin, færre bladlus), feromonfælder (flere æbler) og insektnet (mere kål). Nye dyr: får (niveau 3, uld efter 8 t), løbeænder (niveau 4, æg og færre snegle i kål og jordbær), grise (niveau 7, gødning). Byggeri og forædling går videre, mens man er væk. Kløverblade gør dem færdige: ét pr. påbegyndt time.
20. Laden som lager (v0.13): al høst (afgrøder, frugt, bær, æg, mælk, uld og forædlede varer) går i laden, også i den rigtige rækkefølge for bestillinger, der leveres derfra. Kun i øvebanen sælges der direkte. For hver vare vælger man med pile, hvor meget der gemmes til at så igen (kløver, hvede, spelt og kartofler) og til foder. Resten er overskud, der sælges pr. vare eller med "Sælg alt". Egen såsæd er gratis, købt såsæd koster 2,5 gange frøprisen, og købt foder 3 gange varens pris. Laden kan åbnes overalt fra knappen nederst. Er laden fuld, sælges resten. Nye grøntsager, der tager timer: gulerødder (niveau 3, 1 t), løg (niveau 5, 2 t), tomater (niveau 6, 4 t). Kartofler 20 min, kål 3 t, jordbær 6 t. Mølle, mosteri, bageri og mejeri står fra start som slidte ruiner og renoveres. Bobler over marker, dyr og huse er større og tydeligere.
21. Laden og bestillinger til børn, der ikke kan læse (v0.14): laden viser hver vare som et stort billede med antallet og en bjælke i tre farver (grøn til at så, orange til foder, gul til salg). Tryk på en vare, så deles den i tre store kasser: frøposen, dyret og mønten. Stykkerne trækkes mellem kasserne, og holder man fingeren stille først, tager man flere på én gang. Et tryk på en kasse lægger ét stykke i den. Kasserne hopper, når stykkerne lander. Mønten har sin egen sælg-knap. Første gang viser en hånd, hvordan man trækker. Bestillinger har en stor bjælke for hele sedlen og en bjælke under hver vare, der fyldes op, når tavlen åbner. Større billeder og tal i begge vinduer. Test: `tools/test_lade.cjs`.

22. Ottos guider og fuld skærm (v0.22, 11/12): efter et nyt niveau viser Otto en kort guide med hånd og pil. Niveau 2: Frugthaven (plant to sorter, bier, bærbuske, pluk) og høns. Niveau 3 får, 4 løbeænder, 5 køer, 7 grise. Kameraet flyver hen til stedet, trin klares ved at gøre det eller trykke på pilen, og krydset lukker guiden. Hver guide vises én gang. `?guide=frugthaven` (eller hoens, faar, loebeaender, koeer, grise) viser en igen. Kode: `src/guide.js`, test: `tools/test_guide.cjs`. Spillet fylder nu hele skærmen op til 2880 x 1080 (før 2400), uden afrunding, og beder om fuld skærm ved første tryk på Android (`?fuld=0` slår det fra). Opgaven "Plant et gult æbletræ" tæller nu gule træer (før krævede den to sorter, så to gule træer gav aldrig flueben).

23. Ottos rundvisning i laden og værkstedet (v0.23, `src/rundvisning.js`, KG.RUND): første gang der ligger noget i laden, viser Otto laden i fem trin (tryk på laden, vælg en vare, gem et stykke i frøposen eller hos dyret, sælg resten, slut). Fra niveau 2, når intet er bygget og man har råd til en hjælper, flyver kameraet til Gården, og Otto viser værkstedet i fire trin (tryk på værkstedet, vælg en hjælper, tryk på Byg, slut). Spillet kører som normalt imens: en hånd peger, og trinnet er klaret, når man har gjort tingen. Går man et skridt tilbage, går Otto med. "Spring over" lukker. Ottos tip og guiderne efter nyt niveau (guide.js) venter imens, og rundvisningen venter på dem. På gården står boblen nederst til venstre og flytter op, hvis den dækker det, hånden peger på. I et vindue står den øverst til venstre uden Otto. Huskes i `sete.guide_lade` og `sete.guide_vaerk`. Replikkerne har endnu ingen lydfil og er stille, så de ikke afbryder vinduernes egen oplæsning. Test: `tools/test_rundvisning.cjs` (kører med `?guide`).

24. Tøj til alle figurer (v0.24, 11/12): figurbyggeren har to faner, Person (de otte) og Tøj (Hverdagstøj, Regntøj, Biavler). Købt tøj kan tages på af alle otte og tages af igen med Hverdagstøj, så man er den samme person. Billederne `figur_<n>_biavler` og `figur_<n>_regntoej` (16 stk.) er lavet i Gemini med hver figur som forlæg og fritlagt fra magenta. Mangler et billede, bruges den gamle `figur_biavler` eller `figur_regntoej`. Gamle gem med `sel.figur = 'biavler'` bliver figur 1 i biavlertøj. Kode: `src/data/figurer.js`, test: `tools/test_toej.cjs`.
25. Vis vejen og nye rundvisninger (v0.25, 11/12): et tryk på opgaven øverst til venstre flyver kameraet hen, hvor man kan gøre den (Frugthaven til æbletræer, folden til dyrene, Marken til marker og såning), og en hånd peger i 12 sekunder, også inde i menuerne (fx på det gule æbletræ). Rundvisningerne i laden (også via siloen) og i bestillingerne starter første gang, man åbner dem. Værkstedet starter også, første gang man åbner det. Løbeænderne har fået deres egen indhegnede fold med hus på græsset til venstre for markerne (`KG.ANDER`), før lå den nederst i kanten bag møllen og knapperne. Landmanden står lidt længere til højre på Marken. Test: `tools/test_rundvisning.cjs`.
26. Vejret (v0.26, 11/12): fra niveau 2 kommer hård frost, hedebølge, skybrud og storm (`src/sim/vejr.js`, `KG.VEJR`). Først et varsel med nedtælling (2,5 til 4 min spil) i et banner øverst, der viser vejret, uret og et lille 4 x 4 bræt med de marker, der bliver ramt. Hvert vejr rammer 8 af 16 marker i sit eget mønster: frost venstre eller højre halvdel, hedebølge et bælte gennem midten, skybrud øverste eller nederste halvdel, storm de to diagonaler. De varslede marker har stiplet kant og et ikon (med kryds, hvis afgrøden ikke tåler vejret). Når uret er nede, fryser de ramte marker i 75 sekunders spil: man kan ikke så eller høste dér, og afgrøderne gror ikke imens. Afgrøder, der ikke tåler vejret, giver det halve. Grønkål i frost giver 25 % ekstra. Klarede alt sig, giver det et kløverblad. Uret tæller kun, mens man spiller, og vejret venter, mens en plage er i gang. Hvad afgrøderne tåler, står i `KG.TAALER` og `KG.SORT_TAAL` og vises som ikoner på frøkortene og sortskortene (`src/art/vejrikon.js`). Hver sort har sit eget billede på sortskortet (før viste hvidkål og grønkål begge hvidkål). Gaverne: julekalenderen har et juletræ, gaven nederst til venstre er mindre julet (`ui_gave_hverdag`), og gavevinduet forklarer regnskyen med billeder. `?vejr=frost` eller `#vejr-frost` (eller hede, regn, storm, med 2 bagefter for det spejlede mønster) varsler vejret med det samme. Test: `tools/test_vejr.cjs` og vejrafsnittet i `tools/test_sim.cjs`.

## Reglerne (src/sim og src/data)

| Regel | Tal |
| --- | --- |
| Afgrøder (tid, frø, udbytte x pris) | kløver 30 sek, 5, 4 x 3. Hvede 45 sek, 10, 4 x 8. Kartofler 20 min, 20, 6 x 14. Gulerødder 1 t, 30, 8 x 25. Løg 2 t, 40, 8 x 40. Kål 3 t, 50, 6 x 70. Tomater 4 t, 80, 10 x 55. Jordbær 6 t, 80, 10 x 70. Kløver, hvede og kartofler kan sås med egen høst (1 pr. mark). Købt såsæd til dem koster 2,5 gange |
| Låses op | kløver og hvede fra start. Kartofler, kål og jordbær med opgaver |
| Sædskifte | samme afgrøde igen trækker jorden 0,3 ned. En ny afgrøde tærer 0,04. Under 0,4 er jorden træt, og høsten halveres |
| Kløver | løfter jorden 0,25 og giver 25 % ekstra på næste afgrøde |
| Kompost og gødning | løfter jorden 0,3. Bunken giver en skovlfuld for hver fjerde høst. Køerne giver gødning |
| Blomsterstribe | blomstrer en time. Striben gennem midten dækker alle marker (2,5 felter). Kløverblade som før |
| Bladlus | 20 % pr. såning, kål 50 %. Halvt med blomster i nærheden. Mariehøns spiser dem |
| Jordbær | halv høst uden bier (bistade) eller blomster i nærheden |
| Æbler | vokser 8 min, derefter æbler hvert 5. min, 12 pr. pluk. Én sort 40 %, to sorter 75 %, to sorter og bistade 100 % |
| Høns og køer | høne 1 hvede, 3 min, 2 æg. Ko 3 kløver, 7 min, 3 mælk og 1 gødning. Foder kan købes for to gange prisen |
| Priser | start 150 mønter. Marker 125 til 6.000 (de sidste fire også kløverblade). Træer 150 til 2.300. Skovkanten 2.500 og 5 kløverblade |
| Sorter | hvidkløver/rødkløver (langsommere, løfter jorden 60 % mere), vårhvede/spelt (75 % høst, sælges som spelt til 13), nye/vinterkartofler (0,7 tid og 0,8 høst mod 1,5 tid og 1,6 høst), hvidkål/grønkål (1,6 gange høst i december), tidlig/sen jordbær |
| Mangfoldighed | hver sort ud over den første, der vokser på Marken, giver 12 % færre bladlus, højst det halve |
| Bærbuske | vokser 4 til 5 min, bær hvert 3. til 4. min, 8 til 9 bær. Uden bistade 70 %. Pris 150 stigende til 1.200 |
| Væk fra spillet | højst 8 timers produktion venter. Byggeri og forædling går videre uden loft |
| Forædling (v0.12) | mel 35, brød 110, most 70, smør 85, ost 300, uld 150. Se `src/data/gaard.js` |
| Økologiske hjælpere | fuglekasser 0,85, 0,7 og 0,55 gange bladlus. Feromonfælder 1,25 gange æbler. Insektnet 1,25 gange kål. Løbeænder 5 % mere kål og jordbær pr. and, højst 30 % |

Balancen er målt med robotten i `tools/bot.cjs` (se Test).

## Filer

| Fil | Indhold |
| --- | --- |
| `index.html` | Lærred, skrift og scripts i fast rækkefølge |
| `src/core.js` | KG, lærred 1920x1080 med letterbox og pixelfaktor, `KG.now()`, juleflag, gem, lyd, oplæsning, billedcache (`KG.img`, `KG.put`), trykzoner, skærme, lag og hovedløkke |
| `src/art/placeholder.js` | Nødgrafik: `KG.ART`, `KG.UI`, `KG.PARTS` og `KG.CARDS` i en enkel udgave. Bruges pr. funktion, når grafikkens mangler eller fejler |
| `src/art/art.js`, `src/art/ui.js`, `src/data/parts.js`, `src/data/cards.js`, `assets/` | Grafikkens filer (se `KONTRAKT.md`) |
| `src/data/crops.js` | Afgrøder, træer, dyr, powerups og alle balancetal (`KG.REGLER`) |
| `src/data/areas.js` | Områder, priser, pladser på kortet, markernes, træernes og dyrenes plads |
| `src/data/shop.js` | Butikkens varer. Kun mønter og kløverblade |
| `src/data/opgaver.js` | Ottos opgaver i rækkefølge |
| `src/data/gaard.js` | Silo, værkstedets midler og husene med opskrifter (v0.12) |
| `src/state.js` | Tilstanden, versionsnummer og flytning af gamle gem |
| `src/sim/time.js`, `rules.js`, `events.js`, `have.js`, `gaard.js` | Tid, regler, hændelser, Frugthaven, Skovkanten, powerups, opgaver, laden, byggeri og forædling. Ren logik |
| `src/engine/iso.js`, `render.js`, `input.js` | Isometrisk kort (2:1), tegning og effekter, tap, swipe, mus og tastatur |
| `src/screens/*.js` | Indlæsning, start, figurbygger, kort, gård og lagene (menu, salg, butik, kort, bog, pause) |
| `src/tutorial.js` | Øvebanen med Ormen Otto |
| `src/main.js` | Starter spillet. Testkroge i `window.__kg` |

## Adresselinjen

* `?fart=40` lader spillets ur gå 40 gange hurtigere (til test).
* `?jul=1` og `?jul=0` tvinger juleudgaven til og fra. Ellers er den slået til i december.

Gemmet ligger i `localStorage` under `kloevergaarden_v1` med versionsnummer inde i gemmet (nu version 3). Gem fra v0.3 flyttes med: øvebanen er klaret, Frugthaven er åben, og alle fire gamle afgrøder er låst op.

## Test

```
node tools/test_sim.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_v026.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
```

* `test_sim.cjs`: reglerne som enhedstest, og robotten fra `tools/bot.cjs`, der spiller den første time aktivt (hvornår kommer man hvor langt, og hvor længe står man uden noget at lave) og en uge, hvor man kun kigger ind. `VERBOSE=1` viser robottens log. `node tools/bot.cjs 120` spiller to timer.
* `test_play.cjs`: en robot i hovedløs Chrome (844x390, berøring) går fra startskærm gennem figurbygger og alle syv trin i øvebanen til kortet og Marken, og sår, venter, høster, sælger, køber en mark, henter en opgave og planter et træ med `?fart=10`.
* `test_flow.cjs`: højkant, bredformat, mus og tastatur, pause, butik, powerups, så på alle, regnsky, høst alt, kompost, bog, Vidste du, bladlus, Skovkanten med høns og foder, gem og hent, gamle gem (v1 og v2), juleflag.
* `UDEN_GRAFIK=1` foran en af de to sidste kører spillet på nødgrafikken. `JUL=1` kører `test_play.cjs` i juleudgaven.
* Skærmbilleder gemmes i `/home/claude/kg-shots/` (eller `SHOTS=/sti`), ikke i repoet.

Kræver `puppeteer-core` og en Chrome (`CHROME=/sti`, standard `/usr/bin/google-chrome`).

## Ikke bygget endnu

* Lydfiler med Isabella til de nye replikker i v0.11 og v0.12 (laden, husene, værkstedet, de nye dyr). De er stille, indtil filerne er lavet.
* Robotten i `tools/bot.cjs` spiller nu 30 dage med husene, portionerne, sedlerne og grøntkassen (V3.01), men uden plager, vejr, ræv og hænder.
* Lydfiler med Isabella til de nye replikker i v0.4 (opgaver, trin 7, Frugthaven, Skovkanten, gaver). De er stille, indtil filerne er lavet. `tools/test_stemme.cjs` viser, hvilke der mangler.
* Server: ingen fælles tæller og ingen topscorer.
* Søen er bygget som prototype på grenen kloever-soeen (V3.07). Vinmarken i Frugthaven er kun pynt.
* Vidste du-kort til jordbær, kål, høns og sorter.
* Zoom er kun testet med mus, hjul og simulerede fingre i hovedløs Chrome, ikke på en rigtig telefon.
* Julekalender. Juleudgaven giver kun sne, nissehue og julebaggrunde.
* Betaling. Butikken tager kun mønter og kløverblade. Powerups er det oplagte at sælge senere.
* Når alt er købt, hober mønterne sig op. Der mangler noget at bruge dem på (Søen, pynt). Robotten viser, at den flittige når dertil efter cirka 19 dage (`tools/balance_v301.md`).

## Oplæsning med Isabella

Replikkerne læses op med færdige lydfiler fra ElevenLabs (stemmen Isabella, eleven_v4), ikke telefonens stemme. `src/stemme.js` afspiller dem, og `src/stemme-klip.js` kobler tekst til fil. Filerne og manuskriptet ligger i `lyd/` (`lyd/LYDMANUS.md`). En replik deles i sætninger, og de stykker, der har en fil, spilles efter hinanden. Telefonens stemme bruges ikke, så navne, man selv skriver, læses aldrig op. Faste navne, vi selv har lavet (fx Ormen Otto og navneforslagene), har egne filer. Lyd slået fra stopper også filerne. `tools/test_stemme.cjs` tjekker, at alle replikker har en fil, og at en fil kan spilles.

## v0.32 (13/12)
- Ikke plads i laden: høsten kan ikke tages og bliver stående. Rødt udråbstegn over det, der ikke kan være i laden, og "Ups, ikke plads i laden" ved tryk. Gælder marker, træer, buske, dyr og honning. Kølerummets varer tæller ikke.
- Siloen er rykket ind, så den kan ses og trykkes på. Er laden fuld, blinker "Større" i laden.
- Gårdbutikken står midt på Gården mellem stuehuset og laden.
- Hunde og katte fra Gemini (brun, sort og plettet hund, rød, sort og grå kat, og jul med nissehue).
- Introen til laden, husene, butikken, værkstedet, dyrene og bestillinger siges kun første gang. Tryk på overskriften for at høre den igen.
- 7 nye Isabella-filer (kg691 til kg697). Ny test: tools/test_v032.cjs.

## v0.33 (13/12)
- 100 Vidste du-kort (57 nye i src/data/cards3.js). De nye kommer efter de gamle og bliver sværere: lette, mellem og svære, med 3, 4 og 5 kløverblade (ja eller nej et blad mindre). Kort med tal viser store tal som svar.
- Kilder pr. kort står på kortet og samlet øverst i cards3.js: Danmarks Statistik, lex.dk, Danmarks Biavlerforening, Naturhistorisk Museum, Mejeriforeningen, Landbrug & Fødevarer, Fødevarestyrelsen, Pometet (KU), Aarhus Universitet m.fl.
- Delsalg i laden: salgskassen har knapper til 1, 5 og 10 og "Alle". Så kan man sælge lidt og gemme resten til en bestilling.
- 285 nye Isabella-filer (kg698 til kg982): de nye kort og "Du har samlet N af 100 kort". Ny test: tools/test_v033.cjs.

## v0.34 (13/12)
- Æbletræer går ud efter 20 høster og bærbuske efter 24. Udbyttet falder fra 10. og 12. høst. Infoboksen viser, hvor mange høster der er tilbage. Et træ, der er gået ud, skal fældes. En busk, der er gået ud, er grå og skal graves op.
- Forædling kan betale sig: prisen på det, husene laver, regnes ud fra råvarerne (KG.FORAEDL). Mel x2,5, brød x3 og de andre x2,4 til x2,8. 10 korn (50) bliver til 3 brød (426).
- "Sælg overskud" gemmer det, bestillingerne mangler, og råvarer til ét hold i hvert hus, man har bygget. Forædlede varer sælges aldrig her. Vil man sælge mere, vælger man varen og sælger 1, 5, 10 eller alle.
- Ræven fra Gemini: den lister (dyr_raev) og løber tilbage i skoven (dyr_raev_loeb). Gårdhunden løber efter den (dyr_hund_loeb). Også på Vidste du-kortet.
- Ny test: tools/test_v034.cjs.

## v0.35 (13/12)
- Løbeænderne sitrede, fordi deres tur blev nulstillet i pauserne. Nu går de jævnt fra plet til plet mellem rækkerne, holder en kort pause og går videre.
- Ottos opgaver: 34 nye (o29 til o62) om møllen, bageriet, mosteriet, mejeriet, syltehuset, drivhuset, gårdbutikken, dyrene og kortene. Nye typer: byg, lav, pluk_busk og butik.
- Når listen er klaret, kører 12 opgaver på skift for altid (KG.OPGAVER_IGEN), så der altid er en opgave.
- 80 nye Isabella-filer (kg983 til kg1062): alle opgaverne og beskederne om træer og buske, der går ud. Ny test: tools/test_v035.cjs.

## v0.36 (13/12 aften)

Kaspers ønske 13/12 kl. 20.52: forædling og æblemost skal tage kortere tid, bygninger og udvidelser skal være billigere og hurtigere, og gårdbutikken skal have 5 hylder fra start.

* **Billigere og hurtigere at bygge** (`prisFelter` og `felter` i `KG.tider` nederst i `src/data/gaard.js`): første trin (byg eller renovér) 20 % billigere og 20 % hurtigere, alle opgraderinger og udvidelser 30 %. Gælder husene, siloen, værkstedets hjælpere og gårdbutikken. Kun mønterne, kløverbladene er de samme. Fx mosteriet 1.600 (før 2.000) og 50 min (før 1 t 05), første udvidelse 4.200 og 2 t 50 (før 6.000 og 4 t), siloens første trin 550 og 35 min.
* **Kortere forædling:** alle opskrifter en fjerdedel kortere, æblemost det halve (4 t 55, før 9 t 45). Mel og brød 3 t 55, smør 2 t 10, ost 10 t 45, honningkager 5 t 35, syltetøj 3 til 4 t 40. Drivhuset følger med (tomater 3 t 55, jordbær 5 t 35).
* **Gårdbutikken:** 5 hylder fra start, derefter 7 og 9 (vinduet har plads til 9). Gamle gem rykker op: 5 hylder bliver 7, 7 bliver 9.
* `KG.tider('foer')` giver stadig de gamle tal (testene). Ny `tools/test_v036.cjs` (14 tjek, uden browser). `test_sim` er rettet til de nye tider.

## v0.36b (13/12 kl. 21.22): intet over 6 timer

Kaspers ønske: intet over 6 timer, og rund ned for resten. `KG.TID_MAX` og linjen før `KG.tider` i `src/data/gaard.js`: alle tider fra 1 time og op rundes ned til hele halve timer og højst 6 timer. Gælder afgrøder, træer, buske, dyr, byggeri og forædling. Under 1 time er uændret.

* Afgrøder: gulerødder 1 t, løg 2 t, kål 3 t, tomater 4 t, jordbær 6 t (før 6 t 15).
* Dyr: får 6 t (før 9 t 45), grise 4 t.
* Forædling: mel og brød 3 t 30, æblemost 4 t 30, ost 6 t (før 14 t 20), honningkager 5 t 30, smør 2 t.
* Byggeri: renovering 50 min til 1 t, første udvidelse 2 t 30, de næste 6 t. Siloens sidste trin 6 t. Gårdbutikken 1 t, 2 t 30 og 5 t.
* `test_v036` har 17 tjek (bl.a. "intet tager over 6 timer"). `test_sim` er rettet til de nye tider.

## V3.01 del B: forædlingens økonomi (prisregel, portioner og mestring)

Forslag 3, 4 og 5 fra genre-researchen, efter mekanikken i Hay Day og FarmVille 2.

* **Prisreglen** (`KG.PRISREGEL` og `KG.foraedlPriser` i `src/data/gaard.js`): en forædlet vare er værd det, råvarerne er værd, plus A x kvadratroden af minutterne i huset (A = 13 i spillets skala, Hay Day bruger cirka 3,5 i sin). Mindst dobbelt værdi som i v0.34. Den gamle faktor pr. vare (`KG.FORAEDL`) er væk. Mel 31 til 60, æblemost 42 til 68, smør 86 til 107, ost 202 til 195, brød 142 til 172, honningkager 458 til 413, jordbærsyltetøj 328 til 252, hindbær 102 til 112, solbær 96 til 114, ribsgelé 90 til 131. Det samlede tillæg for én portion i hvert hus er det samme (2.289 mod 2.279). Kartofler 8 til 12, så mønter pr. minut falder med afgrødens længde (`KG.PRISREGEL.ret`). Tabellen: `node tools/pristabel.cjs`.
* **Portioner** (`KG.PORTION`, `KG.PORTION_MAT`, `SIM.portion`, `SIM.portionKoeb`, `SIM.prodTid`): møllen, mosteriet, bageriet, drivhuset, mejeriet og syltehuset kan opgraderes til at lave 2, 3 og 5 ad gangen. Tiden ganges med 1,75, 2,5 og 4 og rundes som alt andet. Råvarer og udbytte ganges med portionen. Opgraderingen koster 1,5, 4 og 10 gange renoveringen plus 2, 4 og 8 kløverblade (og halm, træ eller sten, når materialerne fra del C er med). Panelet har store knapper med 1, 2, 3 og 5. En portion, man ikke har, eller som tager over 6 timer, er grå med en lås. En opskrift, der ville tage over 6 timer med den valgte portion, har rød tid og en lås på Start.
* **Mestring** (`KG.MESTRING`, `SIM.mestring(st, husId)` giver 0 til 3): hvert hus samler timer, når varen hentes. 2, 8 og 24 timer giver 1, 2 og 3 stjerner: 10 % mere i salg af husets varer (også i gårdbutikken), halvanden gang erfaring, når man henter, og 15 % kortere tid. Stjernerne står i panelet øverst til højre med en bjælke til den næste og ved foden af huset på gården. Otto siger fx "Bageren er blevet dygtigere. Nu får du mere for varerne." En mark med sund jord (0,85 eller mere, altså godt sædskifte) får en lille stjerne ved ormemåleren. Den er kun til at se på.
* **Gem:** `st.port` og `st.mest` (tomme fra start), og pladserne i husene husker `n` og `tid`. Gamle gem virker. Gem-versionen er ikke hævet.
* **Test:** ny `tools/test_v301_foraedling.cjs` (68 tjek, med skærmbilleder i 844x390 og 667x375). `test_v034` er rettet: brød skal nu være mindst dobbelt så meget værd som mel og æg (før 2,8 gange), fordi melet er mere værd.

## V3.01 del D (14/12): bestillinger fra rigtige modtagere, ugens grøntkasse, sæsonvarer og kæder

Forslag 10 til 13 fra genre-researchen. Tallene står i `src/data/bestil.js`.

* **Bestillinger fra rigtige modtagere** (`KG.MODTAGERE`, `KG.BESTIL`, `SIM.bestNy` i `src/sim/have.js`): skolekøkkenet, bageren, naboen, plejehjemmet, børnehaven og købmanden. Hver modtager beder kun om varer, der passer (bageren mel, æg, smør og honning, skolekøkkenet grøntsager, naboens kaniner kløver). 2 sedler på niveau 1, 3 fra niveau 3, 4 fra 6, 5 fra 9 og 6 fra 12, helst fra hver sin modtager. Korte sedler har én vare, lange (fra niveau 3) to eller tre. Belønningen er salgsprisen gange 1,1 til 1,2 (korte) eller 1,2 til 1,3 (lange), før var den halvdelen plus 20. Erfaringen er som før (3 plus et halvt point pr. stk., lange 2 mere). Portrætterne er tegnet i kode (`src/art/modtagere.js`). Tryk på portrættet, så fortæller Otto, hvem det er.
* **Afvis en seddel:** skraldespanden på sedlen (før pilen). Pladsen viser et ur, og en ny seddel kommer efter 10 minutter (`st.bestVent`). Ingen straf.
* **Ugens grøntkasse** (`KG.GROENTKASSE`, `src/sim/bestil.js`, panelet `LAG.groentkasse` i `src/screens/bestil.js`): fra niveau 3 står en trækasse med grøntsager mellem stuehuset og gårdbutikken. 6 rum (7 fra niveau 6, 8 fra 9, 9 fra 12) med grøntsager, frugt, bær og æg, helst i sæson. Tryk på et rum, så fyldes det fra laden (2 erfaring). Fyldt kasse: salgsværdien gange 1,5 plus 2 eller 3 kløverblade, og en ny kasse kommer efter 2 timer. Fristen er en uge (syv prikker). Nås den ikke, skiftes kassen ud, og de fyldte rum giver salgsprisen. Boble over kassen på Gården, når et rum kan fyldes, når kassen er klar, eller når en kasse er skiftet ud. Knap mellem tavlen og kassen. "Sælg overskud" gemmer det, kassen mangler. Nyt Vidste du-kort om grøntkasser.
* **Sæsonvarer** (`KG.iSaeson(id, dato)` i `src/sim/have.js`): bruger `KG.CROPS[id].saeson` (del A), ellers den midlertidige tabel `KG.SAESON_MIDL` (Tænk og Bolius). En vare i sæson giver 20 % ekstra, kommer tre gange så tit på sedlerne og i kassen og har et lille solmærke. Første gang man åbner bestillingerne i en ny måned, siger Otto, hvad der er i sæson (`KG.SAESON_REPLIK`, fx "Grønkål er i sæson i december."). Nyt Vidste du-kort om jordbærrenes sæson.
* **Kæder** (`tools/kaeder.cjs`): finder varer, der ikke kan bruges til noget. Før del D var spelt en blindgyde. Nu kan bageren bede om spelt, og spelt, honning og honningkager kan stå i gårdbutikken. Honning kan også komme på sedlerne.
* **Ø-mærket:** findes `KG.oeFaktor(st)` (del F), ganges sedlernes og kassens belønning med den.
* **Gem:** `st.bestVent`, `st.gk` og `st.saesonSagt` har standardværdier (indpakning af `KG.STATE.fresh` og `migrate` i `src/sim/bestil.js`). Sedlerne gemmer `fra`, `type` og `saeson`. Gamle sedler får den modtager, der passer bedst.
* **Filer:** nye `src/data/bestil.js`, `src/art/modtagere.js`, `src/sim/bestil.js`, `src/screens/bestil.js` (tavlen er flyttet hertil fra `lag.js`) og fire linjer i `index.html`. Små ændringer i `src/screens/gaard.js` (kassen på Gården) og `src/rundvisning.js` (skraldespanden i stedet for pilen).
* **Test:** ny `tools/test_v301_bestillinger.cjs` (47 tjek uden browser og 27 i Chrome i 844x390 og 667x375). `test_sim` er rettet (afvis i stedet for skift).
