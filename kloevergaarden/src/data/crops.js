/* ============================================================
   KLØVERGÅRDEN · data/crops.js
   Afgrøder, træer, dyr og varer som tabeller. Alt, der har med
   balance at gøre, står her og i REGLER nederst. Tider er i sekunder.
     tid     væksttid i rigtigt spil
     oeve    væksttid i øvebanen (sekunder i stedet for minutter)
     froe    frøpris i mønter
     udbytte antal varer pr. høst
     pris    mønter pr. vare. Sælges direkte, når den høstes
     sted    'mark', 'stribe' eller 'vare' (kan ikke sås, kommer fra træer og dyr)
     lus     risiko for bladlus pr. såning (ellers REGLER.lusRisiko)
     bestoev giver kun fuld høst, når bier eller blomster er tæt på
   v0.4 (30/11): flere afgrøder, kortere tider i starten, mere omsætning.
   ============================================================ */
(function (KG) {
  'use strict';
  KG.CROPS = {
    kloever:   { id: 'kloever',   navn: 'Kløver',    tid: 30,   oeve: 4, froe: 5,  saeg: 1, udbytte: 3,  pris: 3,  sted: 'mark', siger: 'Kløver. Den giver jorden ny kraft.',
      info: 'Kløver henter kvælstof fra luften. Den gør træt jord stærk igen.' },
    korn:      { id: 'korn',      navn: 'Hvede',     tid: 45,   oeve: 5, froe: 10, saeg: 1, udbytte: 3,  pris: 8,  sted: 'mark', siger: 'Hvede.',
      info: 'Hvede bliver til mel og brød. Skift afgrøde bagefter, så jorden ikke bliver træt.' },
    kartoffel: { id: 'kartoffel', navn: 'Kartofler', tid: 1200, oeve: 6, froe: 20, saeg: 1, udbytte: 4,  pris: 14, sted: 'mark', siger: 'Kartofler.',
      info: 'Kartofler giver mere mad pr. kvadratmeter end korn.' },
    /* v0.13: flere grøntsager, og de store tager timer */
    gulerod:   { id: 'gulerod',   navn: 'Gulerødder', tid: 3600, oeve: 7, froe: 30, saeg: 1, koebX: 1, udbytte: 5,  pris: 25, sted: 'mark', siger: 'Gulerødder.',
      info: 'Gulerødder vokser nede i jorden. Det grønne top er blade.' },
    loeg:      { id: 'loeg',      navn: 'Løg',       tid: 7200, oeve: 7, froe: 40, saeg: 1, koebX: 1, udbytte: 5,  pris: 40, sted: 'mark', siger: 'Løg.',
      info: 'Løg vokser langsomt og kan gemmes længe, når de er tørret.' },
    kaal:      { id: 'kaal',      navn: 'Kål',       tid: 10800, oeve: 7, froe: 50, saeg: 1, koebX: 1, udbytte: 4, pris: 70, sted: 'mark', lus: 0.5, siger: 'Kål. Bladlus elsker kål, så så blomster tæt på.',
      info: 'Kål er fuld af vitaminer. Bladlus elsker kål, så så blomster tæt på.' },
    tomat:     { id: 'tomat',     navn: 'Tomater',   tid: 14400, oeve: 8, froe: 80, saeg: 1, koebX: 1, udbytte: 6, pris: 55, sted: 'mark', siger: 'Tomater. De elsker varme.',
      info: 'Tomater elsker sol og varme. De bliver røde, når de er modne.' },
    jordbaer:  { id: 'jordbaer',  navn: 'Jordbær',   tid: 21600, oeve: 8, froe: 80, saeg: 1, koebX: 1, udbytte: 6, pris: 70, sted: 'mark', bestoev: true, siger: 'Jordbær. De giver flest bær, når bierne kommer forbi.',
      info: 'Bier gør jordbærrene større og flottere. Hold bier eller blomster tæt på.' },
    blomst:    { id: 'blomst',    navn: 'Blomster',  tid: 60,   oeve: 4, froe: 15, udbytte: 0,  pris: 0,  sted: 'stribe', siger: 'Blomster til bier og mariehøns.',
      info: 'Blomster giver mad til bier og husly til mariehøns, som spiser bladlus.' },
    /* varer fra træer, buske og dyr */
    spelt:     { id: 'spelt',     navn: 'Spelt',     pris: 13, sted: 'vare' },
    aeble:     { id: 'aeble',     navn: 'Æbler',     pris: 9,  sted: 'vare' },
    ribs:      { id: 'ribs',      navn: 'Ribs',      pris: 6,  sted: 'vare' },
    solbaer:   { id: 'solbaer',   navn: 'Solbær',    pris: 7,  sted: 'vare' },
    stikkelsbaer: { id: 'stikkelsbaer', navn: 'Stikkelsbær', pris: 7, sted: 'vare' },
    hindbaer:  { id: 'hindbaer',  navn: 'Hindbær',   pris: 9,  sted: 'vare' },
    aeg:       { id: 'aeg',       navn: 'Æg',        pris: 15, sted: 'vare' },
    maelk:     { id: 'maelk',     navn: 'Mælk',      pris: 30, sted: 'vare' },
    /* v0.12: forædlede varer fra møllen, bageriet, mosteriet og mejeriet, og uld fra fårene */
    mel:       { id: 'mel',       navn: 'Mel',       pris: 35, sted: 'vare' },
    broed:     { id: 'broed',     navn: 'Brød',      pris: 110, sted: 'vare' },
    most:      { id: 'most',      navn: 'Æblemost',  pris: 70, sted: 'vare' },
    smoer:     { id: 'smoer',     navn: 'Smør',      pris: 85, sted: 'vare' },
    ost:       { id: 'ost',       navn: 'Ost',       pris: 300, sted: 'vare' },
    uld:       { id: 'uld',       navn: 'Uld',       pris: 150, sted: 'vare' },
    /* V3.02 (Kaspers ønske 14/12): garn fra spinderiet. Prisen sættes af prisreglen (KG.foraedlPriser) */
    garn:      { id: 'garn',      navn: 'Garn',      pris: 420, sted: 'vare', info: 'Garn spindes af uld fra fårene. Man strikker trøjer, huer og vanter af det.' },
    /* v0.28: grisene giver bacon (på en timer som de andre dyr) */
    bacon:     { id: 'bacon',     navn: 'Bacon',     pris: 120, sted: 'vare' },
    /* v0.29 (Kaspers ønske 12/12): syltetøj fra syltehuset ved siden af mosteriet */
    /* V3.05 (Kaspers ønske 15/12): pæremost, kirsebærsyltetøj og stikkelsbærsyltetøj */
    paeremost:             { id: 'paeremost',             navn: 'Pæremost',            pris: 75, sted: 'vare', farve: '#d8d070' },
    syltetoej_kirsebaer:   { id: 'syltetoej_kirsebaer',   navn: 'Kirsebærsyltetøj',    pris: 160, sted: 'vare', farve: '#9a1428' },
    syltetoej_stikkelsbaer: { id: 'syltetoej_stikkelsbaer', navn: 'Stikkelsbærsyltetøj', pris: 160, sted: 'vare', farve: '#a8c450' },
    syltetoej_jordbaer: { id: 'syltetoej_jordbaer', navn: 'Jordbærsyltetøj', pris: 190, sted: 'vare', farve: '#d8262e' },
    syltetoej_hindbaer: { id: 'syltetoej_hindbaer', navn: 'Hindbærsyltetøj', pris: 170, sted: 'vare', farve: '#c8245a' },
    syltetoej_solbaer:  { id: 'syltetoej_solbaer',  navn: 'Solbærsyltetøj',  pris: 160, sted: 'vare', farve: '#4a1a4a' },
    ribsgele:           { id: 'ribsgele',           navn: 'Ribsgelé',        pris: 150, sted: 'vare', farve: '#e0303a' },
    /* v0.29b (Kaspers ønske 12/12): honning fra bistadet (kræver biavlerdragten) og honningkager fra bageriet */
    honning:   { id: 'honning',   navn: 'Honning',   pris: 90, sted: 'vare' },
    honningkage: { id: 'honningkage', navn: 'Honningkager', pris: 340, sted: 'vare' },

    /* V3.01 del A (Kaspers ønske 14/12): otte nye afgrøder på marken. Tider og priser følger de gamle:
       en lang afgrøde giver mere pr. høst, men lidt mindre pr. minut. celle: hvor stor en plante er på marken
       (artiskok og græskar fylder meget, så der står kun fire planter på en mark). flerAar: plantes én gang og høstes
       igen og igen (igen = sekunder mellem høsterne, hoester = så mange høster, før bedet er gammelt).
       V3.01 del H: salat, porrer, agurker, squash, selleri og græskar har fået lidt andre priser, så reglen fra del B holder:
       jo længere en afgrøde tager, jo færre mønter pr. minut (node tools/pristabel.cjs) */
    salat:     { id: 'salat',     navn: 'Salat',     tid: 600,   oeve: 5, froe: 8,   saeg: 1, koebX: 1, udbytte: 4, pris: 15, sted: 'mark', lus: 0.3, siger: 'Salat. Den gror hurtigt.',
      info: 'Salat gror hurtigt og spises frisk. Snegle elsker salat, så løbeænder er en god hjælp.' },
    porre:     { id: 'porre',     navn: 'Porrer',    tid: 8100,  oeve: 7, froe: 40,  saeg: 1, koebX: 1, udbytte: 5, pris: 48, sted: 'mark', siger: 'Porrer. De er i familie med løget.',
      info: 'Porren er i familie med løget. Man spiser den hvide stilk og lidt af de grønne blade.' },
    agurk:     { id: 'agurk',     navn: 'Agurker',   tid: 9900,  oeve: 7, froe: 45,  saeg: 1, koebX: 1, udbytte: 6, pris: 45, sted: 'mark', siger: 'Agurker. De elsker varme og vand.',
      info: 'Agurker klatrer op ad snore. De elsker varme og vand. I drivhuset giver de mange flere.' },
    squash:    { id: 'squash',    navn: 'Squash',    tid: 4500,  oeve: 6, froe: 25,  saeg: 1, koebX: 1, udbytte: 5, pris: 33, sted: 'mark', bestoev: true, siger: 'Squash. Bierne hjælper de store, gule blomster.',
      info: 'Squash har store, gule blomster. Bierne flytter blomsterstøvet, og så vokser squashen.' },
    selleri:   { id: 'selleri',   navn: 'Selleri',   tid: 18900, oeve: 8, froe: 75,  saeg: 1, koebX: 1, udbytte: 4, pris: 97, sted: 'mark', siger: 'Selleri. Den skal have god tid.',
      info: 'Selleri skal have god tid og meget vand. Man spiser enten knolden eller de lange stilke.' },
    asparges:  { id: 'asparges',  navn: 'Asparges',  tid: 20700, oeve: 8, froe: 150, udbytte: 4, pris: 35, sted: 'mark', flerAar: true, igen: 7200, hoester: 12, lus: 0.1,
      siger: 'Asparges. Den plantes én gang og giver høst igen og igen. Det første år venter man.',
      info: 'Asparges plantes én gang og bliver i jorden i mange år. Det første år høster man ikke.' },
    artiskok:  { id: 'artiskok',  navn: 'Artiskokker', tid: 17100, oeve: 8, froe: 70, saeg: 1, koebX: 1, udbytte: 4, pris: 90, sted: 'mark', celle: 0.9, siger: 'Artiskokker. De bliver lige så høje som en voksen.',
      info: 'Artiskokken er en stor tidsel. Man spiser blomsterknoppen. Planterne fylder meget.' },
    graeskar:  { id: 'graeskar',  navn: 'Græskar',   tid: 20700, oeve: 8, froe: 80,  saeg: 1, koebX: 1, udbytte: 4, pris: 103, sted: 'mark', celle: 0.9, bestoev: true, siger: 'Græskar. De fylder meget og skal bruge hele sommeren.',
      info: 'Græskarplanten kryber hen over jorden. Bier bestøver blomsterne. Græskar kan gemmes.' },
    /* V3.04 (Kaspers ønske 15/12): rug og havre. Som hveden gror de hurtigt (tidNu er tiden i spillet, uden tillægget fra v0.28).
       Rugen males til rugmel og bages til rugbrød. Havren valses til havregryn */
    rug:       { id: 'rug',       navn: 'Rug',       tid: 300,   tidNu: 600, oeve: 5, froe: 12, saeg: 1, udbytte: 3, pris: 16, sted: 'mark', siger: 'Rug. Den bliver til rugbrød.',
      info: 'Rug har lange strå og dybe rødder. Møllen maler den til rugmel, og bageren bager rugbrød.' },
    havre:     { id: 'havre',     navn: 'Havre',     tid: 180,   tidNu: 360, oeve: 5, froe: 11, saeg: 1, udbytte: 3, pris: 12, sted: 'mark', siger: 'Havre. Den bliver til havregryn.',
      info: 'Havre har ikke aks, men små klokker, der hænger og dingler. Møllen valser den til havregryn.' },
    rugmel:    { id: 'rugmel',    navn: 'Rugmel',    pris: 60, sted: 'vare', info: 'Rugmel er malet rug. Det er mørkere og grovere end hvedemel.' },
    rugbroed:  { id: 'rugbroed',  navn: 'Rugbrød',   pris: 150, sted: 'vare', info: 'Rugbrød bages af rugmel, vand, salt og surdej.' },
    havregryn: { id: 'havregryn', navn: 'Havregryn', pris: 70, sted: 'vare', info: 'Havregryn er hele havrekerner, der er valset flade.' },
    asparges_hvid: { id: 'asparges_hvid', navn: 'Hvide asparges', pris: 50, sted: 'vare' },
    /* V3.01 del A: frugt fra de nye træer i Frugthaven */
    paere:     { id: 'paere',     navn: 'Pærer',     pris: 13, sted: 'vare' },
    kirsebaer: { id: 'kirsebaer', navn: 'Kirsebær',  pris: 7,  sted: 'vare' }
  };

  /* V3.01 del A (forslag 2 og 3): rigtig tid og sæson.
     rigtig: hvor lang tid det tager i virkeligheden, i ord. Afgrøder fra såning til høst, træer og buske fra blomst til moden
     frugt, dyrene hvor ofte de giver deres vare. Læses op sammen med spillets tid: "Gulerødder. En time her. Cirka 3 måneder i
     virkeligheden." saeson: de måneder (1 til 12), hvor varen høstes på friland i Danmark. Del D bruger det til sæsonbonus.
     Kilder: Forbrugerrådet Tænks sæsonliste, Bolius, lex.dk og frøfirmaernes dyrkningsvejledninger (se slutrapporten V3.01 A) */
  var RS = {
    kloever:   ['cirka 2 måneder', [5, 6, 7, 8, 9]],
    korn:      ['cirka 5 måneder', [8, 9]],
    spelt:     [null, [8, 9]],
    rug:       ['cirka 11 måneder', [8]],
    havre:     ['cirka 4 til 5 måneder', [8, 9]],
    kartoffel: ['cirka 3 til 4 måneder', [6, 7, 8, 9, 10]],
    gulerod:   ['cirka 3 måneder', [7, 8, 9, 10, 11]],
    loeg:      ['cirka 4 måneder', [7, 8, 9]],
    kaal:      ['cirka 4 til 5 måneder', [1, 2, 3, 7, 8, 9, 10, 11, 12]],
    tomat:     ['cirka 4 måneder', [7, 8, 9]],
    jordbaer:  ['cirka 1 måned fra blomst til bær', [6, 7, 8]],
    blomst:    ['cirka 2 måneder til de blomstrer', null],
    salat:     ['cirka 2 måneder', [5, 6, 7, 8, 9, 10]],
    porre:     ['cirka 5 måneder', [1, 2, 3, 7, 8, 9, 10, 11, 12]],
    agurk:     ['cirka 2 måneder', [7, 8, 9]],
    squash:    ['cirka 2 måneder', [7, 8, 9, 10]],
    selleri:   ['cirka 7 måneder', [7, 8, 9, 10, 11]],
    asparges:  ['cirka 3 år før den første rigtige høst', [5, 6]],
    asparges_hvid: [null, [5, 6]],
    artiskok:  ['cirka 5 måneder', [8, 9, 10]],
    graeskar:  ['cirka 4 måneder', [9, 10]],
    aeble:     ['cirka 4 til 5 måneder fra blomst til æble', [8, 9, 10]],
    paere:     ['cirka 4 til 5 måneder fra blomst til pære', [8, 9, 10]],
    kirsebaer: ['cirka 2 til 3 måneder fra blomst til bær', [7, 8]],
    ribs:      ['cirka 2 måneder fra blomst til bær', [7, 8]],
    solbaer:   ['cirka 2 måneder fra blomst til bær', [7, 8]],
    stikkelsbaer: ['cirka 2 måneder fra blomst til bær', [6, 7]],
    hindbaer:  ['cirka 1 til 2 måneder fra blomst til bær', [7, 8, 9]],
    honning:   ['cirka 1 til 2 måneder mellem to honninghøster', [6, 7, 8]],
    aeg:       ['cirka et døgn om et æg', null],
    maelk:     ['cirka en halv dag mellem to malkninger', null],
    uld:       ['cirka et år mellem to klipninger', null],
    garn:      ['cirka en dag at spinde et nøgle på en rok', null],
    bacon:     ['cirka et halvt år, før grisen er stor', null]
  };
  Object.keys(RS).forEach(function (k) { var c = KG.CROPS[k]; if (!c) return; if (RS[k][0]) c.rigtig = RS[k][0]; if (RS[k][1]) c.saeson = RS[k][1]; });
  if (KG.CROPS.spelt) KG.CROPS.spelt.rigtig = 'cirka 10 måneder';

  /* Sorter: hver afgrøde på marken har to sorter med hver sine fordele.
     Tallene ganges på afgrødens tid, udbytte og froe. vare: høsten bliver til en anden vare (spelt sælges dyrere). jord ganges på kløverens løft af jorden.
     jul ganges på udbyttet i december. Den første sort er standard.
     Første høst af en ny sort giver kløverblade (REGLER.nySort), og mange sorter på marken
     på én gang giver færre bladlus (REGLER.mangfold). */
  KG.SORTER = {
    kloever: [
      { id: 'hvidkloever', navn: 'Hvidkløver', info: 'Lav og hurtig.' },
      { id: 'roedkloever', navn: 'Rødkløver', tid: 1.6, jord: 1.6, info: 'Dybe rødder. Gror langsommere, men giver jorden ekstra kraft og klarer tørke.' }
    ],
    korn: [
      { id: 'vaarhvede', navn: 'Vårhvede', info: 'Almindelig hvede. Gror hurtigt.' },
      { id: 'spelt', navn: 'Spelt', udbytte: 0.75, vare: 'spelt', info: 'En gammel hvedeart. Giver mindre, men sælges dyrere.' }
    ],
    /* V3.04: rug og havre */
    rug: [
      { id: 'vinterrug', navn: 'Vinterrug', info: 'Sås om efteråret og står på marken hele vinteren. Høstes i august.' },
      { id: 'svedjerug', navn: 'Svedjerug', tid: 1.3, udbytte: 1.35, info: 'En gammel slags med meget lange strå. Langsommere, men giver mere.' }
    ],
    havre: [
      { id: 'gulhavre', navn: 'Gul havre', info: 'Den almindelige havre med lyse kerner.' },
      { id: 'sorthavre', navn: 'Sort havre', tid: 1.3, udbytte: 1.35, info: 'En gammel slags med mørke skaller. Langsommere, men giver mere.' }
    ],
    kartoffel: [
      { id: 'nyekartofler', navn: 'Nye kartofler', tid: 0.7, udbytte: 0.8, info: 'Tidlige kartofler. Hurtige, men færre.' },
      { id: 'vinterkartofler', navn: 'Vinterkartofler', tid: 1.5, udbytte: 1.6, info: 'Sene kartofler. Tager længere tid og giver flere.' }
    ],
    kaal: [
      { id: 'hvidkaal', navn: 'Hvidkål', info: 'Store, faste hoveder.' },
      { id: 'groenkaal', navn: 'Grønkål', udbytte: 0.8, jul: 1.6, info: 'Tåler frost. Den laver sukker som en slags frostvæske. Giver ekstra i december.' }
    ],
    gulerod: [
      { id: 'nantes', navn: 'Orange gulerod', info: 'Den almindelige, søde gulerod.' },
      { id: 'lillagulerod', navn: 'Lilla gulerod', tid: 1.3, udbytte: 1.3, info: 'Gulerødder kan også være lilla. Tager længere tid og giver flere.' }
    ],
    loeg: [
      { id: 'guleloeg', navn: 'Gule løg', info: 'Almindelige løg. De kan gemmes længe.' },
      { id: 'roedloeg', navn: 'Rødløg', tid: 0.8, udbytte: 0.8, info: 'Mildere og røde. Lidt hurtigere, men færre.' }
    ],
    tomat: [
      { id: 'cherrytomat', navn: 'Cherrytomater', tid: 0.75, udbytte: 0.8, info: 'Små, søde tomater. Hurtigere, men færre.' },
      { id: 'boeftomat', navn: 'Bøftomater', tid: 1.4, udbytte: 1.5, info: 'Store tomater. Tager længere tid og giver flere.' }
    ],
    jordbaer: [
      { id: 'tidligjordbaer', navn: 'Tidlig sort', tid: 0.7, udbytte: 0.8, info: 'Modner tidligt. Hurtig, men færre bær.' },
      { id: 'senjordbaer', navn: 'Sen sort', tid: 1.4, udbytte: 1.4, info: 'Modner sent. Tager længere tid og giver flere bær.' }
    ],
    /* V3.01 del A: de nye afgrøders sorter. rigtig på en sort går forud for afgrødens */
    salat: [
      { id: 'hjertesalat', navn: 'Hjertesalat', info: 'Sprøde blade om et fast hjerte. Hurtig.' },
      { id: 'roedsalat', navn: 'Rød salat', tid: 1.2, udbytte: 1.25, info: 'Krøllede, røde blade, som sorten Lollo Rosso. Lidt langsommere, men giver mere.' }
    ],
    porre: [
      { id: 'sommerporre', navn: 'Sommerporre', tid: 0.8, udbytte: 0.8, rigtig: 'cirka 4 måneder', info: 'Tidlig porre med lang, lys stilk. Hurtigere, men færre.' },
      { id: 'vinterporre', navn: 'Vinterporre', rigtig: 'cirka 7 måneder', info: 'Blågrønne blade. Den kan stå ude hele vinteren og tåler frost.' }
    ],
    agurk: [
      { id: 'slangeagurk', navn: 'Slangeagurk', info: 'Lang og glat. Den gror bedst i varme.' },
      { id: 'sylteagurk', navn: 'Sylteagurk', tid: 0.75, udbytte: 0.8, info: 'Små agurker med knopper, til at sylte. Hurtigere, men færre.' }
    ],
    squash: [
      { id: 'groensquash', navn: 'Grøn squash', info: 'Mørkegrøn squash, som sorten Black Beauty.' },
      { id: 'gulsquash', navn: 'Gul squash', tid: 1.2, udbytte: 1.2, info: 'Gul og skinnende, som sorten Gold Rush. Lidt langsommere, men giver mere.' }
    ],
    selleri: [
      { id: 'knoldselleri', navn: 'Knoldselleri', info: 'Man spiser den runde knold, der vokser i jordoverfladen.' },
      { id: 'bladselleri', navn: 'Bladselleri', tid: 0.8, udbytte: 0.8, rigtig: 'cirka 5 måneder', info: 'Man spiser de lange, sprøde stilke. Hurtigere, men færre.' }
    ],
    asparges: [
      { id: 'groenasparges', navn: 'Grønne asparges', info: 'Skuddene vokser op i lyset og bliver grønne.' },
      { id: 'hvidasparges', navn: 'Hvide asparges', udbytte: 0.75, vare: 'asparges_hvid', info: 'Skuddene dækkes med en vold af jord, så de aldrig ser solen. De bliver hvide og sælges dyrere.' }
    ],
    artiskok: [
      { id: 'groenartiskok', navn: 'Grøn artiskok', info: 'Store, grønne knopper, som sorten Green Globe.' },
      { id: 'violetartiskok', navn: 'Violet artiskok', tid: 0.9, udbytte: 0.75, info: 'Mindre, lilla knopper, som sorten Violetta. Lidt hurtigere, men færre.' }
    ],
    graeskar: [
      { id: 'hokkaido', navn: 'Hokkaido', tid: 0.75, udbytte: 0.75, rigtig: 'cirka 3 måneder', info: 'Et lille, orange græskar. Skrællen kan spises med. Hurtigere, men færre.' },
      { id: 'halloween', navn: 'Halloweengræskar', info: 'Et stort, rundt græskar. Det kan skæres ud til en lygte.' }
    ]
  };
  /* V3.01 del A: rigtig tid for en afgrøde og evt. en sort (sorten går forud) */
  KG.rigtigOf = function (cropId, sortId) { var so = sortId && KG.SORT && KG.SORT[sortId], c = KG.CROPS[cropId]; return (so && so.rigtig) || (c && c.rigtig) || ''; };
  KG.SORT = {};
  Object.keys(KG.SORTER).forEach(function (c) { KG.SORTER[c].forEach(function (s) { s.crop = c; KG.SORT[s.id] = s; }); });
  /* V3.01 del A: de gamle sorter, hvor den rigtige tid er en anden end afgrødens */
  var SORT_RIGTIG = { spelt: 'cirka 10 måneder', nyekartofler: 'cirka 2 til 3 måneder', vinterkartofler: 'cirka 4 til 5 måneder', groenkaal: 'cirka 5 måneder' };
  Object.keys(SORT_RIGTIG).forEach(function (id) { if (KG.SORT[id] && !KG.SORT[id].rigtig) KG.SORT[id].rigtig = SORT_RIGTIG[id]; });
  /* varer, der kommer fra en sort og kan sås igen (spelt) */
  KG.SORTER_VARE = {};
  Object.keys(KG.SORT).forEach(function (id) { var s = KG.SORT[id]; if (s.vare && KG.CROPS[s.crop].saeg) KG.SORTER_VARE[s.vare] = s.crop; });

  /* v0.26 (Kaspers ønske 11/12): Frugthaven er en investering, der bliver ved med at give. Intet sås om og intet foder,
     men det tager længere tid: æbletræer 3 t om at vokse op og 1,5 t mellem hver høst, bærbuske 1 til 1,5 t og 30 til 45 min.
     Til gengæld flere æbler og bær pr. høst. Træer og buske bliver gamle og giver færre (ALDER), og træer kan få kræft.
     Bærbuske i Frugthaven. Prisen stiger med antallet af buske (BUSK_PRIS) */
  KG.BUSKE = {
    ribs:         { id: 'ribs',         navn: 'Ribs',        vokse: 3600, oeve: 5, frugt: 1800, udbytte: 11,  siger: 'Ribs.', info: 'Ribs hænger i lange klaser. Bier bestøver blomsterne.' },
    solbaer:      { id: 'solbaer',      navn: 'Solbær',      vokse: 3600, oeve: 5, frugt: 2100, udbytte: 11,  siger: 'Solbær.', info: 'Solbær er fulde af C-vitamin.' },
    stikkelsbaer: { id: 'stikkelsbaer', navn: 'Stikkelsbær', vokse: 5400, oeve: 5, frugt: 2400, udbytte: 12,  siger: 'Stikkelsbær.', info: 'Stikkelsbær har torne. Bærrene kan være grønne, gule eller røde.' },
    hindbaer:     { id: 'hindbaer',     navn: 'Hindbær',     vokse: 5400, oeve: 5, frugt: 2700, udbytte: 12,  siger: 'Hindbær.', info: 'Hindbær vokser på lange skud. Hvert bær er mange små frugter.' }
  };
  KG.BUSK_ORDER = ['ribs', 'solbaer', 'stikkelsbaer', 'hindbaer'];
  /* v0.29: en række buske mere (12 pladser) */
  KG.BUSK_PRIS = [150, 250, 400, 600, 850, 1200, 1600, 2100, { moenter: 2700, blade: 1 }, { moenter: 3400, blade: 2 }, { moenter: 4200, blade: 2 }, { moenter: 5000, blade: 3 }];

  /* v0.31 (Kaspers ønske 13/12): alt sælges for mindre, så man skal høste 3 til 4 gange, før man har råd til noget.
     Købspriserne er de samme. KG.PRIS_FOER har de gamle salgspriser (KG.tider('foer') sætter dem tilbage til testene) */
  KG.PRIS_FAKTOR = 0.6;
  KG.PRIS_FOER = {};
  Object.keys(KG.CROPS).forEach(function (k) { var c = KG.CROPS[k]; if (!c.pris) return; KG.PRIS_FOER[k] = c.pris; c.pris = Math.max(1, Math.round(c.pris * KG.PRIS_FAKTOR)); });
  KG.CROP_ORDER = ['kloever', 'korn', 'kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'jordbaer',
    /* V3.01 del A: de nye i den rækkefølge, de låses op */
    'salat', 'porre', 'agurk', 'squash', 'selleri', 'asparges', 'artiskok', 'graeskar',
    /* V3.04: rug og havre */
    'rug', 'havre'];
  /* de afgrøder, man har fra start. Resten låses op med opgaver */
  KG.CROP_START = ['kloever', 'korn'];

  /* Æbletræer. To sorter, fordi æbler skal have blomsterstøv fra en anden sort.
     Prisen stiger med antallet af træer (TREE_PRIS[antal træer, man har]) */
  KG.TREES = {
    aeble:  { id: 'aeble',  navn: 'Rødt æbletræ', kort: 'Rød sort', vokse: 10800, oeve: 6, frugt: 5400, udbytte: 20, siger: 'Et æbletræ med røde æbler.', info: 'Æbletræer skal have blomsterstøv fra en anden sort.' },
    aeble2: { id: 'aeble2', navn: 'Gult æbletræ', kort: 'Gul sort', vokse: 10800, oeve: 6, frugt: 5400, udbytte: 20, siger: 'Et æbletræ med gule æbler.', info: 'Æbletræer skal have blomsterstøv fra en anden sort.' },
    /* V3.01 del A (Kaspers ønske 14/12): pæretræer og kirsebærtræer på de samme pladser som æbletræerne.
       art: træets slags. Bestøvningen regnes for hver slags for sig (SIM.pollination). Pærer skal have en anden pæresort.
       Kirsebærsorterne her bestøver sig selv (selv), men bier giver stadig flere bær. plager: de plager, der rammer træet */
    paere:  { id: 'paere',  art: 'paere', navn: 'Pæretræ Clara Frijs', kort: 'Clara Frijs', vokse: 10800, oeve: 6, frugt: 7200, udbytte: 16,
      siger: 'Et pæretræ. Clara Frijs er en gammel dansk sort med grønne pærer.', info: 'Pæretræer skal have blomsterstøv fra en anden pæresort.' },
    paere2: { id: 'paere2', art: 'paere', navn: 'Pæretræ Conference', kort: 'Conference', vokse: 10800, oeve: 6, frugt: 7200, udbytte: 16,
      siger: 'Et pæretræ. Conference har lange pærer med brune pletter.', info: 'Pæretræer skal have blomsterstøv fra en anden pæresort.' },
    kirsebaer:  { id: 'kirsebaer',  art: 'kirsebaer', navn: 'Kirsebærtræ Stevnsbær', kort: 'Stevnsbær', vokse: 9000, oeve: 6, frugt: 4500, udbytte: 24, selv: true, plager: [],
      siger: 'Et kirsebærtræ. Stevnsbær er sure, mørkerøde kirsebær fra Danmark.', info: 'Surkirsebær kan bestøve sig selv. Bier giver flere bær.' },
    kirsebaer2: { id: 'kirsebaer2', art: 'kirsebaer', navn: 'Kirsebærtræ Stella', kort: 'Stella', vokse: 9000, oeve: 6, frugt: 4500, udbytte: 24, selv: true, plager: [],
      siger: 'Et kirsebærtræ. Stella giver store, søde kirsebær.', info: 'Stella er et sødkirsebær, der kan bestøve sig selv. Bier giver flere bær.' }
  };
  /* V3.01 del A: træets slags. vare er frugten, vokse er den rigtige tid, før træet giver frugt */
  KG.TRAE_ARTER = {
    aeble:     { id: 'aeble',     navn: 'Æbletræ',     flertal: 'Æbletræer',     vare: 'aeble',     frugtene: 'æblerne', sorter: ['aeble', 'aeble2'],         plager: ['aeblevikler', 'skurv'], rigtigVokse: 'cirka 3 til 5 år, før det første æble' },
    paere:     { id: 'paere',     navn: 'Pæretræ',     flertal: 'Pæretræer',     vare: 'paere',     frugtene: 'pærerne', sorter: ['paere', 'paere2'],         plager: ['aeblevikler'], rigtigVokse: 'cirka 4 til 6 år, før den første pære' },
    kirsebaer: { id: 'kirsebaer', navn: 'Kirsebærtræ', flertal: 'Kirsebærtræer', vare: 'kirsebaer', frugtene: 'kirsebærrene', sorter: ['kirsebaer', 'kirsebaer2'], plager: [], rigtigVokse: 'cirka 3 til 5 år, før de første bær' }
  };
  KG.TRAE_ARTER_ORDER = ['aeble', 'paere', 'kirsebaer'];
  Object.keys(KG.TREES).forEach(function (id) { var t = KG.TREES[id]; t.art = t.art || 'aeble'; var A = KG.TRAE_ARTER[t.art]; t.vare = A.vare; if (!t.plager) t.plager = A.plager; });
  KG.traeArt = function (sort) { var t = KG.TREES[sort]; return t ? KG.TRAE_ARTER[t.art] : KG.TRAE_ARTER.aeble; };
  /* V3.04 (Kaspers ønske 15/12): en tredje række træer, så der er 12 pladser */
  KG.TREE_PRIS = [150, 250, 400, 600, 850, 1200, { moenter: 1700, blade: 2 }, { moenter: 2300, blade: 3 }, { moenter: 2800, blade: 3 }, { moenter: 3300, blade: 3 }, { moenter: 3800, blade: 3 }, { moenter: 4400, blade: 3 }];
  KG.TREE_ORDER = ['aeble', 'aeble2'];   // æbletræerne (øvebanen og guiden). Alle træer: KG.TREE_ALLE
  KG.TREE_ALLE = ['aeble', 'aeble2', 'paere', 'paere2', 'kirsebaer', 'kirsebaer2'];

  /* Dyrene i Skovkanten. Foderet købes for mønter, og æg og mælk sælges direkte */
  KG.DYR = {
    hoens: { id: 'hoens', navn: 'Høns', en: 'en høne', niveau: 1, max: 6, pris: [250, 400, 600, 850, 1200, 1600], foder: 'korn', aed: 1, tid: 180, giver: 'aeg', antal: 2,
      siger: 'Dansk landhøns. Danmarks egen gamle hønserace. De spiser hvede og lægger æg.', race: 'Dansk landhøns' },
    koeer: { id: 'koeer', navn: 'Køer', en: 'en ko', niveau: 5, max: 4, pris: [1000, 1600, { moenter: 2400, blade: 2 }, { moenter: 3500, blade: 3 }], foder: 'kloever', aed: 3, tid: 420, giver: 'maelk', antal: 3, goedning: 1,
      siger: 'Jysk kvæg. En gammel dansk race. Køerne spiser kløver og græs fra marken, så der skal ikke købes soja. De giver lidt mindre mælk end moderne køer, og gødning til jorden.', race: 'Jysk kvæg' },
    /* v0.12: flere dyr på senere niveauer */
    faar: { id: 'faar', navn: 'Får', en: 'et får', niveau: 3, max: 4, pris: [500, 800, 1200, 1700], foder: 'kloever', aed: 2, tid: 8 * 3600, giver: 'uld', antal: 1,
      siger: 'Dansk landfår. Et lille og hårdført får fra klitterne i Vestjylland. Fårene spiser kløver. Når ulden er lang, bliver de klippet.', race: 'Dansk landfår' },
    loebeaender: { id: 'loebeaender', navn: 'Løbeænder', en: 'en løbeand', niveau: 4, max: 6, pris: [300, 450, 650, 900, 1200, 1600], foder: 'korn', aed: 1, tid: 600, giver: 'aeg', antal: 1, snegle: 0.05,
      siger: 'Løbeænderne går mellem rækkerne og spiser snegle. Så får kål og jordbær lov at gro. De lægger også æg.' },
    grise: { id: 'grise', navn: 'Grise', en: 'en gris', niveau: 7, max: 3, pris: [1500, 2200, 3000], foder: 'kartoffel', aed: 3, tid: 3 * 3600, giver: 'bacon', antal: 2, goedning: 2,
      siger: 'Mangalitsa. En frilandsgris med krøllet pels, lys ryg og sort mave. Grisene spiser kartofler og roder i jorden. De giver bacon og gødning til markerne.', race: 'Mangalitsa' }
  };
  KG.DYR_ORDER = ['hoens', 'loebeaender', 'faar', 'koeer', 'grise'];
  /* V3.01 del A: hvor ofte dyrene giver deres vare i virkeligheden */
  var DYR_RIGTIG = { hoens: 'cirka et døgn om et æg', loebeaender: 'cirka et døgn om et æg', koeer: 'cirka en halv dag mellem to malkninger', faar: 'cirka et år mellem to klipninger', grise: 'cirka et halvt år, før grisen er stor' };
  Object.keys(DYR_RIGTIG).forEach(function (id) { if (KG.DYR[id]) KG.DYR[id].rigtig = DYR_RIGTIG[id]; });

  /* Powerups. Gives af Otto og opgaverne og kan købes for kløverblade i butikken.
     De giver fart eller en lille gave. De ændrer ikke på reglerne */
  KG.POWER = {
    regnsky:    { id: 'regnsky', navn: 'Regnsky', tekst: 'Alt, der vokser der, hvor du står, bliver færdigt med det samme.',
                  siger: 'Regnskyen. Alt, der vokser der, hvor du står, bliver færdigt med det samme.' },
    kasse:      { id: 'kasse', navn: 'Kartoffelkasse', tekst: 'Ti kartofler lige i laden. Dem kan du så, give til grisene eller sælge.',
                  siger: 'En kasse med ti kartofler. De kommer i laden.', kartofler: 10 },
    bog:        { id: 'bog', navn: 'Ottos bog', tekst: 'Et nyt Vidste du kort med det samme. Svar rigtigt, og få kløverblade.',
                  siger: 'Ottos bog. Den giver dig et nyt Vidste du kort med det samme.' },
    /* v0.26: en æske mariehøns, som økologer også kan købe. Fjerner bladlus på alle marker */
    mariehoens: { id: 'mariehoens', navn: 'Æske med mariehøns', kort: 'Mariehøns', tekst: 'Mariehøns spiser bladlusene på alle marker med det samme. Høsten er reddet.',
                  siger: 'En æske med mariehøns. De spiser bladlusene på alle dine marker.' }
  };
  KG.POWER_ORDER = ['regnsky', 'mariehoens', 'kasse', 'bog'];

  /* Reglerne som tal. Jorden (ormemåleren) går fra 0 til 1. */
  KG.REGLER = {
    startMoenter: 150,
    jordStart: 0.6,
    jordMin: 0.05,
    traet: 0.4,            // under dette er jorden træt
    traetHoest: 0.5,       // træt jord halverer høsten
    skifte: 0.04,          // en ny afgrøde tærer lidt på jorden
    samme: 0.3,            // samme afgrøde igen trækker jorden ned
    kloeverJord: 0.25,     // høstet kløver løfter jorden
    kloeverBonus: 1.25,    // og giver 25 % ekstra på næste afgrøde
    kompostJord: 0.3,      // en skovlfuld kompost eller gødning løfter jorden
    kompostHver: 4,        // høster pr. skovlfuld kompost
    kompostMax: 8,
    lusRisiko: 0.2,        // risiko for bladlus pr. såning (ikke kløver)
    lusBlomster: 0.5,      // blomster inden for to felter halverer risikoen
    lusHoest: 0.5,         // bladlus halverer høsten, hvis de ikke bliver spist
    lusVaek: 20,           // har man været væk mere end 20 sek., kommer bladlusene ikke (ingen tab mens man er væk)
    mariehoensBonus: 1.25, // mariehøns, der har spist bladlusene, giver 25 % ekstra høst
    /* v0.26: mariehøns er et antal. Hver stribe i blomst giver 2, insekthotellet 3. En mark med bladlus skal have
       1 mariehøne på de første niveauer, 2 fra niveau 5 og 3 fra niveau 8 */
    mhStribe: 2, mhHotel: 3,
    bestoevUden: 0.5,      // jordbær uden bier og blomster: halv høst
    blomstAfstand: 2.8,    // felter fra stribe til mark (v0.10: mere luft mellem markerne)
    blomstTid: 3600,       // så længe blomstrer striben (sekunder)
    bladHver: 600,         // sekunder mellem kløverblade fra en stribe i blomst
    bladMax: 3,            // så mange kløverblade kan vente på striben
    stribeM2: 8,           // m² blomster pr. såning
    /* marker: de første fire er gratis. Prisen for mark nr. 5, 6 ... 42.
       v0.29b (Kaspers ønske 12/12): 42 marker og lavere priser, så der er mange marker i gang. 100 + 30 * i^1,7 mønter (rundet til 50),
       kløverblade fra mark nr. 13 (1, stiger med 1 for hver sjette, højst 6). Før kostede mark nr. 16 6.000 mønter og 4 kløverblade.
       V3.01 (balance-robotten, tools/balance_v301.md): fra mark nr. 24 steg prisen 18 % pr. mark (5.000 til 98.500).
       V3.03 (Kasper 14/12: nogle priser er uforholdsmæssigt dyre): fra mark nr. 24 koster hver mark 600 mere end den forrige (5.600 til 15.200) */
    markPris: [{ moenter: 100 }, { moenter: 150 }, { moenter: 200 }, { moenter: 300 }, { moenter: 400 }, { moenter: 550 }, { moenter: 750 }, { moenter: 900 }, { moenter: 1150, blade: 1 }, { moenter: 1350, blade: 1 }, { moenter: 1600, blade: 1 }, { moenter: 1850, blade: 1 }, { moenter: 2150, blade: 1 }, { moenter: 2450, blade: 1 }, { moenter: 2750, blade: 2 }, { moenter: 3100, blade: 2 }, { moenter: 3450, blade: 2 }, { moenter: 3800, blade: 2 }, { moenter: 4200, blade: 2 }, { moenter: 5000, blade: 2 }, { moenter: 5600, blade: 3 }, { moenter: 6200, blade: 3 }, { moenter: 6800, blade: 3 }, { moenter: 7400, blade: 3 }, { moenter: 8000, blade: 3 }, { moenter: 8600, blade: 3 }, { moenter: 9200, blade: 4 }, { moenter: 9800, blade: 4 }, { moenter: 10400, blade: 4 }, { moenter: 11000, blade: 4 }, { moenter: 11600, blade: 4 }, { moenter: 12200, blade: 4 }, { moenter: 12800, blade: 5 }, { moenter: 13400, blade: 5 }, { moenter: 14000, blade: 5 }, { moenter: 14600, blade: 5 }, { moenter: 15200, blade: 5 }, { moenter: 15800, blade: 5 }],
    stribePris: [null, { moenter: 500 }, { moenter: 1200, blade: 2 }],
    /* æbler: bestøvning. Én sort alene giver lidt. To sorter giver mere. Bier giver fuld høst */
    enSort: 0.4, toSorter: 0.75,
    /* dødt ved og insekthotel i Skovkanten giver kløverblade */
    vedHver: 600, vedMax: 2,
    nySort: 1,             // kløverblad første gang, man høster en ny sort
    mangfold: 0.12,        // hver sort ud over den første på marken giver 12 % færre bladlus
    mangfoldMin: 0.5,      // men højst det halve
    buskUdenBier: 0.7,     // bærbuske uden bistade giver 70 %
    /* v0.26: alder. Fuld høst de første <fuld> høster, derefter <fald> mindre pr. høst, aldrig under <min> */
    /* v0.34 (Kaspers ønske 13/12): træer og buske er ikke evige. Efter 'doed' høster går de ud og skal fældes eller graves op */
    alderTrae: { fuld: 10, fald: 0.07, min: 0.3, doed: 20 },
    alderBusk: { fuld: 12, fald: 0.06, min: 0.3, doed: 24 },
    /* v0.26: frugttræskræft. Chancen pr. høst er <start> og stiger med <pr> pr. høst over <fra>. Et sygt træ giver halvt,
       til det beskæres, men dør ikke af sygdom (v3.01). Beskæring koster <beskaer> mønter */
    kraeft: { start: 0.02, fra: 12, pr: 0.01, max: 0.2, hoest: 0.5, beskaer: 40 },
    vaekMax: 8 * 3600,     // højst 8 timers produktion venter
    /* v0.13: høsten går i laden. Egen såsæd og eget foder er langt billigere end købt */
    froeKoeb: 2.5,         // købt såsæd til kløver, hvede og kartofler koster 2,5 gange så meget (ikke i øvebanen)
    foderKoeb: 3,          // købt foder koster 3 gange varens salgspris
    resSaa: 2,             // så mange sæt såsæd gemmes fra start
    lagerStart: { kloever: 4, korn: 4 }
  };

  /* Erfaring og niveauer (v0.7, genrens standard som i Hay Day og Township).
     Alt man gør, giver erfaring. Hvert niveau kan låse en afgrøde, et område eller flere marker op. */
  KG.XP = {
    saa: 1, saaStribe: 1, stribe: 2, mark: 5, nyStribe: 4, plant: 3, busk: 3, pluk: 3, pluk_busk: 3,
    dyr: 3, fodr: 1, saml: 4, ved: 2, mariehoens: 2, kort: 5, opgave: 8, dagsgave: 2, pynt: 6, byg: 10, start: 2, hent: 6, saelg: 0, klap: 3,   // klap: V3.03, klap gårdhunden eller gårdkatten, når de vil klappes
    hoest: { kloever: 1, korn: 2, havre: 2, rug: 3, kartoffel: 3, gulerod: 5, loeg: 7, kaal: 8, tomat: 10, jordbaer: 12,
      salat: 3, squash: 5, asparges: 6, porre: 7, agurk: 8, selleri: 11, artiskok: 11, graeskar: 12 }
  };
  /* samlet erfaring for at nå niveau 1, 2, 3 ... Efter tabellen koster hvert niveau NIVEAU_STEP mere.
     Afstemt med robotten (tools/bot.cjs): kartofler efter cirka 1 min, kål efter 9, Skovkanten 15, jordbær 25 */
  KG.NIVEAU_XP = [0, 20, 110, 260, 450, 620, 800, 980, 1150, 1300, 2000, 2950, 4300, 6200, 8900, 12700, 18000, 25000, 35000, 48000];
  KG.NIVEAU_STEP = 14000;
  /* det, der låses op på hvert niveau. marker = så mange marker må man have i alt */
  KG.NIVEAU = {
    /* v0.29b: 42 marker, flere marker tidligere (før 28, den sidste på niveau 26) */
    1: { marker: 5 },
    2: { afgroede: 'kartoffel', marker: 6, byg: ['fuglekasser'] },
    3: { afgroede: 'gulerod', marker: 8, dyr: 'faar', byg: ['moelle', 'mosteri', 'faelder'] },
    4: { afgroede: 'kaal', marker: 9, dyr: 'loebeaender', byg: ['bageri', 'insektnet'] },
    5: { afgroede: 'loeg', marker: 10, dyr: 'koeer' },
    6: { afgroede: 'rug', marker: 12, byg: ['mejeri', 'drivhus'] },   // V3.04: rug
    /* V3.01 del A: de nye afgrøder og træer, én ny ting pr. niveau fra 7 til 16 (trae: en ny slags frugttræ) */
    7: { afgroede: 'salat', marker: 13, dyr: 'grise' },
    8: { afgroede: 'porre', trae: 'paere', marker: 14, byg: ['spinderi'] },   // V3.07: pæretræer før niveau 10
    9: { afgroede: 'agurk', marker: 16 },
    10: { afgroede: 'havre', marker: 17 },   // V3.04: havre
    11: { afgroede: 'squash', marker: 18 },
    12: { afgroede: 'selleri', marker: 20 },
    13: { trae: 'kirsebaer', marker: 21 },
    14: { afgroede: 'asparges', marker: 22 },
    15: { afgroede: 'artiskok', marker: 24 },
    16: { afgroede: 'graeskar', marker: 25 },
    17: { marker: 26 },
    18: { marker: 28 },
    19: { marker: 29 },
    20: { marker: 31 },
    21: { marker: 32 },
    22: { marker: 34 },
    23: { marker: 35 },
    24: { marker: 37 },
    25: { marker: 38 },
    26: { marker: 40 },
    27: { marker: 42 }
  };

  /* Ottos daglige gave (v0.7). Én gave pr. dag, man kigger forbi. Ingen stribe, der kan brydes
     (Kaspers beslutning 1/12 kl. 19.36: undgå streaks for nu). Gaverne skifter efter, hvor mange dage
     man har været på gården i alt, og hver 14. dag er gaven stor. */
  KG.DAGSGAVER = [
    { moenter: 50 }, { blade: 1 }, { moenter: 100 }, { power: { regnsky: 1 } }, { moenter: 150 }, { blade: 2 },
    { power: { kasse: 1 }, blade: 3, stor: 'lille' },
    { moenter: 200 }, { blade: 2 }, { power: { regnsky: 1 } }, { moenter: 250 }, { blade: 3 }, { power: { bog: 1 } },
    { moenter: 1000, blade: 10, power: { regnsky: 2, kasse: 1, bog: 1 }, stor: 'stor' }
  ];

  /* Julekalender (v0.7): 24 låger i december. Man kan åbne alle låger til og med dagens dato,
     så man mister intet ved at springe en dag over. Hver låge tænder en pære mere i lyskæden. */
  /* v0.31 (Kaspers ønske 13/12): mindre julegaver. Halvt så mange mønter og kløverblade, og hver anden dag gratis pynt,
     der kun er til at se på (fugleskræmsel, stakit, farver på husene og så videre) */
  KG.JULGAVER = [
    { moenter: 50 }, { pynt: 'skraemsel' }, { moenter: 75 }, { power: { regnsky: 1 } }, { pynt: 'stakit' }, { blade: 1 },
    { power: { kasse: 1 } }, { pynt: 'fuglebad' }, { moenter: 75 }, { pynt: 'rosenbue' }, { blade: 1 }, { pynt: 'krukker' },
    { moenter: 50 }, { pynt: 'hus_roed' }, { power: { regnsky: 1 } }, { pynt: 'lade_groen' }, { moenter: 75 }, { pynt: 'baenk' },
    { blade: 1 }, { pynt: 'hundehus' }, { power: { kasse: 1 } }, { pynt: 'lade_sort' }, { moenter: 100 },
    { moenter: 500, blade: 5, power: { regnsky: 1 }, pynt: 'juletrae' }
  ];
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
