/* ============================================================
   KLØVERGÅRDEN · data/crops.js
   Afgrøder som én tabel. Alt, der har med balance at gøre, står her
   og i REGLER nederst. Tider er i sekunder.
     tid     væksttid i rigtigt spil
     oeve    væksttid i øvebanen (sekunder i stedet for minutter)
     froe    frøpris i mønter
     udbytte antal varer pr. høst
     pris    mønter pr. vare i gårdbutikken
     sted    'mark' eller 'stribe'
   ============================================================ */
(function (KG) {
  'use strict';
  KG.CROPS = {
    kloever:   { id: 'kloever',   navn: 'Kløver',    tid: 60,  oeve: 4, froe: 2,  udbytte: 2, pris: 3,  sted: 'mark', siger: 'Kløver. Den giver jorden ny kraft.' },
    korn:      { id: 'korn',      navn: 'Hvede',     tid: 180, oeve: 5, froe: 5,  udbytte: 4, pris: 5,  sted: 'mark', siger: 'Hvede.' },
    kartoffel: { id: 'kartoffel', navn: 'Kartofler', tid: 300, oeve: 6, froe: 10, udbytte: 5, pris: 8,  sted: 'mark', siger: 'Kartofler.' },
    kaal:      { id: 'kaal',      navn: 'Kål',       tid: 480, oeve: 7, froe: 16, udbytte: 4, pris: 18, sted: 'mark', siger: 'Kål.' },
    blomst:    { id: 'blomst',    navn: 'Blomster',  tid: 120, oeve: 4, froe: 6,  udbytte: 0, pris: 0,  sted: 'stribe', siger: 'Blomster til bier og mariehøns.' }
  };
  KG.CROP_ORDER = ['kloever', 'korn', 'kartoffel', 'kaal'];

  /* Reglerne som tal. Jorden (ormemåleren) går fra 0 til 1. */
  KG.REGLER = {
    startMoenter: 20,
    jordStart: 0.5,
    jordMin: 0.05,
    traet: 0.4,            // under dette er jorden træt
    traetHoest: 0.5,       // træt jord halverer høsten
    skifte: 0.05,          // en ny afgrøde tærer lidt på jorden
    samme: 0.35,           // samme afgrøde igen trækker jorden ned
    kloeverJord: 0.25,     // høstet kløver løfter jorden
    kloeverBonus: 1.25,    // og giver 25 % ekstra på næste afgrøde
    kompostJord: 0.3,      // en skovlfuld kompost løfter jorden
    kompostHver: 4,        // høster pr. skovlfuld kompost
    kompostMax: 5,
    lusRisiko: 0.24,       // risiko for bladlus pr. såning (ikke kløver)
    lusBlomster: 0.5,      // blomster inden for to felter halverer risikoen
    lusHoest: 0.5,         // bladlus halverer høsten, hvis de ikke bliver spist
    blomstAfstand: 2,      // felter fra stribe til mark
    blomstTid: 3600,       // så længe blomstrer striben (sekunder)
    bladHver: 600,         // sekunder mellem kløverblade fra en stribe i blomst
    bladMax: 3,            // så mange kløverblade kan vente på striben
    stribeM2: 8,           // m² blomster pr. såning
    vaekMax: 8 * 3600      // højst 8 timers produktion venter
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
