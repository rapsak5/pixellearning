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
    /* v0.28: grisene giver bacon (på en timer som de andre dyr) */
    bacon:     { id: 'bacon',     navn: 'Bacon',     pris: 120, sted: 'vare' },
    /* v0.29 (Kaspers ønske 12/12): syltetøj fra syltehuset ved siden af mosteriet */
    syltetoej_jordbaer: { id: 'syltetoej_jordbaer', navn: 'Jordbærsyltetøj', pris: 190, sted: 'vare', farve: '#d8262e' },
    syltetoej_hindbaer: { id: 'syltetoej_hindbaer', navn: 'Hindbærsyltetøj', pris: 170, sted: 'vare', farve: '#c8245a' },
    syltetoej_solbaer:  { id: 'syltetoej_solbaer',  navn: 'Solbærsyltetøj',  pris: 160, sted: 'vare', farve: '#4a1a4a' },
    ribsgele:           { id: 'ribsgele',           navn: 'Ribsgelé',        pris: 150, sted: 'vare', farve: '#e0303a' },
    /* v0.29b (Kaspers ønske 12/12): honning fra bistadet (kræver biavlerdragten) og honningkager fra bageriet */
    honning:   { id: 'honning',   navn: 'Honning',   pris: 90, sted: 'vare' },
    honningkage: { id: 'honningkage', navn: 'Honningkager', pris: 340, sted: 'vare' }
  };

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
    ]
  };
  KG.SORT = {};
  Object.keys(KG.SORTER).forEach(function (c) { KG.SORTER[c].forEach(function (s) { s.crop = c; KG.SORT[s.id] = s; }); });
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
  KG.CROP_ORDER = ['kloever', 'korn', 'kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'jordbaer'];
  /* de afgrøder, man har fra start. Resten låses op med opgaver */
  KG.CROP_START = ['kloever', 'korn'];

  /* Æbletræer. To sorter, fordi æbler skal have blomsterstøv fra en anden sort.
     Prisen stiger med antallet af træer (TREE_PRIS[antal træer, man har]) */
  KG.TREES = {
    aeble:  { id: 'aeble',  navn: 'Rødt æbletræ', kort: 'Rød sort', vokse: 10800, oeve: 6, frugt: 5400, udbytte: 20, siger: 'Et æbletræ med røde æbler.', info: 'Æbletræer skal have blomsterstøv fra en anden sort.' },
    aeble2: { id: 'aeble2', navn: 'Gult æbletræ', kort: 'Gul sort', vokse: 10800, oeve: 6, frugt: 5400, udbytte: 20, siger: 'Et æbletræ med gule æbler.', info: 'Æbletræer skal have blomsterstøv fra en anden sort.' }
  };
  KG.TREE_PRIS = [150, 250, 400, 600, 850, 1200, { moenter: 1700, blade: 2 }, { moenter: 2300, blade: 3 }];
  KG.TREE_ORDER = ['aeble', 'aeble2'];

  /* Dyrene i Skovkanten. Foderet købes for mønter, og æg og mælk sælges direkte */
  KG.DYR = {
    hoens: { id: 'hoens', navn: 'Høns', en: 'en høne', niveau: 1, max: 6, pris: [250, 400, 600, 850, 1200, 1600], foder: 'korn', aed: 1, tid: 180, giver: 'aeg', antal: 2,
      siger: 'Hønsene spiser hvede og lægger æg.' },
    koeer: { id: 'koeer', navn: 'Køer', en: 'en ko', niveau: 5, max: 4, pris: [1000, 1600, { moenter: 2400, blade: 2 }, { moenter: 3500, blade: 3 }], foder: 'kloever', aed: 3, tid: 420, giver: 'maelk', antal: 3, goedning: 1,
      siger: 'Køerne spiser kløver på marken. De giver mælk og gødning til jorden.' },
    /* v0.12: flere dyr på senere niveauer */
    faar: { id: 'faar', navn: 'Får', en: 'et får', niveau: 3, max: 4, pris: [500, 800, 1200, 1700], foder: 'kloever', aed: 2, tid: 8 * 3600, giver: 'uld', antal: 1,
      siger: 'Fårene spiser kløver. Når ulden er lang, bliver de klippet.' },
    loebeaender: { id: 'loebeaender', navn: 'Løbeænder', en: 'en løbeand', niveau: 4, max: 6, pris: [300, 450, 650, 900, 1200, 1600], foder: 'korn', aed: 1, tid: 600, giver: 'aeg', antal: 1, snegle: 0.05,
      siger: 'Løbeænderne går mellem rækkerne og spiser snegle. Så får kål og jordbær lov at gro. De lægger også æg.' },
    grise: { id: 'grise', navn: 'Grise', en: 'en gris', niveau: 7, max: 3, pris: [1500, 2200, 3000], foder: 'kartoffel', aed: 3, tid: 3 * 3600, giver: 'bacon', antal: 2, goedning: 2,
      siger: 'Grisene spiser kartofler og roder i jorden. De giver bacon og gødning til markerne.' }
  };
  KG.DYR_ORDER = ['hoens', 'loebeaender', 'faar', 'koeer', 'grise'];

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
       kløverblade fra mark nr. 13 (1, stiger med 1 for hver sjette, højst 6). Før kostede mark nr. 16 6.000 mønter og 4 kløverblade */
    markPris: [{ moenter: 100 }, { moenter: 150 }, { moenter: 200 }, { moenter: 300 }, { moenter: 400 }, { moenter: 550 }, { moenter: 750 }, { moenter: 900 }, { moenter: 1150, blade: 1 }, { moenter: 1350, blade: 1 }, { moenter: 1600, blade: 1 }, { moenter: 1850, blade: 1 }, { moenter: 2150, blade: 1 }, { moenter: 2450, blade: 1 }, { moenter: 2750, blade: 2 }, { moenter: 3100, blade: 2 }, { moenter: 3450, blade: 2 }, { moenter: 3800, blade: 2 }, { moenter: 4200, blade: 2 }, { moenter: 4600, blade: 2 }, { moenter: 5000, blade: 3 }, { moenter: 5400, blade: 3 }, { moenter: 5850, blade: 3 }, { moenter: 6300, blade: 3 }, { moenter: 6750, blade: 3 }, { moenter: 7250, blade: 3 }, { moenter: 7750, blade: 4 }, { moenter: 8250, blade: 4 }, { moenter: 8750, blade: 4 }, { moenter: 9300, blade: 4 }, { moenter: 9850, blade: 4 }, { moenter: 10400, blade: 4 }, { moenter: 10950, blade: 5 }, { moenter: 11550, blade: 5 }, { moenter: 12150, blade: 5 }, { moenter: 12750, blade: 5 }, { moenter: 13350, blade: 5 }, { moenter: 14000, blade: 5 }],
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
       og beskæres det ikke, før æblerne er modne, dør det. Beskæring koster <beskaer> mønter */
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
    dyr: 3, fodr: 1, saml: 4, ved: 2, mariehoens: 2, kort: 5, opgave: 8, dagsgave: 2, pynt: 6, byg: 10, start: 2, hent: 6, saelg: 0,
    hoest: { kloever: 1, korn: 2, kartoffel: 3, gulerod: 5, loeg: 7, kaal: 8, tomat: 10, jordbaer: 12 }
  };
  /* samlet erfaring for at nå niveau 1, 2, 3 ... Efter tabellen koster hvert niveau NIVEAU_STEP mere.
     Afstemt med robotten (tools/bot.cjs): kartofler efter cirka 1 min, kål efter 9, Skovkanten 15, jordbær 25 */
  KG.NIVEAU_XP = [0, 20, 110, 260, 500, 690, 910, 1200, 1500, 2050, 2600, 3300, 4100, 5000, 6000];
  KG.NIVEAU_STEP = 1100;
  /* det, der låses op på hvert niveau. marker = så mange marker må man have i alt */
  KG.NIVEAU = {
    /* v0.29b: 42 marker, flere marker tidligere (før 28, den sidste på niveau 26) */
    1: { marker: 5 },
    2: { afgroede: 'kartoffel', marker: 6, byg: ['fuglekasser'] },
    3: { afgroede: 'gulerod', marker: 8, dyr: 'faar', byg: ['moelle', 'mosteri', 'faelder'] },
    4: { afgroede: 'kaal', marker: 9, dyr: 'loebeaender', byg: ['bageri', 'insektnet'] },
    5: { afgroede: 'loeg', marker: 10, dyr: 'koeer' },
    6: { marker: 12, byg: ['mejeri', 'drivhus'] },
    7: { marker: 13, dyr: 'grise' },
    8: { marker: 14 },
    9: { marker: 16 },
    10: { marker: 17 },
    11: { marker: 18 },
    12: { marker: 20 },
    13: { marker: 21 },
    14: { marker: 22 },
    15: { marker: 24 },
    16: { marker: 25 },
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
