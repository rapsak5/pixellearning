/* ============================================================
   KLØVERGÅRDEN · data/crops.js
   Afgrøder, træer, dyr og varer som tabeller. Alt, der har med
   balance at gøre, står her og i REGLER nederst. Tider er i sekunder.
     tid     væksttid i rigtigt spil
     oeve    væksttid i øvebanen (sekunder i stedet for minutter)
     froe    frøpris i mønter
     udbytte antal varer pr. høst
     pris    mønter pr. vare i gårdbutikken
     sted    'mark', 'stribe' eller 'vare' (kan ikke sås, kommer fra træer og dyr)
     lus     risiko for bladlus pr. såning (ellers REGLER.lusRisiko)
     bestoev giver kun fuld høst, når bier eller blomster er tæt på
   v0.4 (30/11): flere afgrøder, kortere tider i starten, mere omsætning.
   ============================================================ */
(function (KG) {
  'use strict';
  KG.CROPS = {
    kloever:   { id: 'kloever',   navn: 'Kløver',    tid: 30,   oeve: 4, froe: 5,  udbytte: 4,  pris: 3,  sted: 'mark', siger: 'Kløver. Den giver jorden ny kraft.' },
    korn:      { id: 'korn',      navn: 'Hvede',     tid: 45,   oeve: 5, froe: 10, udbytte: 4,  pris: 8,  sted: 'mark', siger: 'Hvede.' },
    kartoffel: { id: 'kartoffel', navn: 'Kartofler', tid: 90,   oeve: 6, froe: 20, udbytte: 5,  pris: 14,  sted: 'mark', siger: 'Kartofler.' },
    kaal:      { id: 'kaal',      navn: 'Kål',       tid: 300,  oeve: 7, froe: 50, udbytte: 6,  pris: 40, sted: 'mark', lus: 0.5, siger: 'Kål. Bladlus elsker kål, så så blomster tæt på.' },
    jordbaer:  { id: 'jordbaer',  navn: 'Jordbær',   tid: 900,  oeve: 8, froe: 80, udbytte: 10, pris: 45, sted: 'mark', bestoev: true, siger: 'Jordbær. De giver flest bær, når bierne kommer forbi.' },
    blomst:    { id: 'blomst',    navn: 'Blomster',  tid: 60,   oeve: 4, froe: 15,  udbytte: 0,  pris: 0,  sted: 'stribe', siger: 'Blomster til bier og mariehøns.' },
    /* varer fra træer og dyr */
    aeble:     { id: 'aeble',     navn: 'Æbler',     pris: 9,  sted: 'vare' },
    aeg:       { id: 'aeg',       navn: 'Æg',        pris: 15, sted: 'vare' },
    maelk:     { id: 'maelk',     navn: 'Mælk',      pris: 30, sted: 'vare' }
  };
  KG.CROP_ORDER = ['kloever', 'korn', 'kartoffel', 'kaal', 'jordbaer'];
  /* de afgrøder, man har fra start. Resten låses op med opgaver */
  KG.CROP_START = ['kloever', 'korn'];

  /* Æbletræer. To sorter, fordi æbler skal have blomsterstøv fra en anden sort.
     Prisen stiger med antallet af træer (TREE_PRIS[antal træer, man har]) */
  KG.TREES = {
    aeble:  { id: 'aeble',  navn: 'Rødt æbletræ', kort: 'Rød sort', vokse: 480, oeve: 6, frugt: 300, udbytte: 12, siger: 'Et æbletræ med røde æbler.' },
    aeble2: { id: 'aeble2', navn: 'Gult æbletræ', kort: 'Gul sort', vokse: 480, oeve: 6, frugt: 300, udbytte: 12, siger: 'Et æbletræ med gule æbler.' }
  };
  KG.TREE_PRIS = [150, 250, 400, 600, 850, 1200, { moenter: 1700, blade: 2 }, { moenter: 2300, blade: 3 }];
  KG.TREE_ORDER = ['aeble', 'aeble2'];

  /* Dyrene i Skovkanten. De spiser af lageret og giver varer bagefter */
  KG.DYR = {
    hoens: { id: 'hoens', navn: 'Høns', en: 'en høne', max: 6, pris: [250, 400, 600, 850, 1200, 1600], foder: 'korn', aed: 1, tid: 180, giver: 'aeg', antal: 2,
      siger: 'Hønsene spiser hvede og lægger æg.' },
    koeer: { id: 'koeer', navn: 'Køer', en: 'en ko', max: 4, pris: [1000, 1600, { moenter: 2400, blade: 2 }, { moenter: 3500, blade: 3 }], foder: 'kloever', aed: 3, tid: 420, giver: 'maelk', antal: 3, goedning: 1,
      siger: 'Køerne spiser kløver på marken. De giver mælk og gødning til jorden.' }
  };

  /* Powerups. Gives af Otto og opgaverne og kan købes for kløverblade i butikken.
     De giver fart eller en lille gave. De ændrer ikke på reglerne */
  KG.POWER = {
    regnsky: { id: 'regnsky', navn: 'Regnsky', siger: 'Regnskyen. Alt, der vokser her, bliver klar med det samme.' },
    kasse:   { id: 'kasse',   navn: 'Kartoffelkasse', siger: 'En kasse med ti kartofler. De ryger direkte på lageret.', kartofler: 10 },
    bog:     { id: 'bog',     navn: 'Ottos bog', siger: 'Ottos bog. Den giver dig et nyt Vidste du kort med det samme.' }
  };
  KG.POWER_ORDER = ['regnsky', 'kasse', 'bog'];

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
    bestoevUden: 0.5,      // jordbær uden bier og blomster: halv høst
    blomstAfstand: 2.5,    // felter fra stribe til mark
    blomstTid: 3600,       // så længe blomstrer striben (sekunder)
    bladHver: 600,         // sekunder mellem kløverblade fra en stribe i blomst
    bladMax: 3,            // så mange kløverblade kan vente på striben
    stribeM2: 8,           // m² blomster pr. såning
    /* marker: de første fire er gratis. Prisen for mark nr. 5, 6 ... 16 */
    markPris: [{ moenter: 125 }, { moenter: 250 }, { moenter: 400 }, { moenter: 600 }, { moenter: 850 }, { moenter: 1100 }, { moenter: 1500 },
      { moenter: 2000 }, { moenter: 2600, blade: 1 }, { moenter: 3400, blade: 2 }, { moenter: 4400, blade: 3 }, { moenter: 6000, blade: 4 }],
    stribePris: [null, { moenter: 500 }, { moenter: 1200, blade: 2 }],
    /* æbler: bestøvning. Én sort alene giver lidt. To sorter giver mere. Bier giver fuld høst */
    enSort: 0.4, toSorter: 0.75,
    /* dødt ved og insekthotel i Skovkanten giver kløverblade */
    vedHver: 600, vedMax: 2,
    vaekMax: 8 * 3600      // højst 8 timers produktion venter
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
