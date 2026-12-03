/* ============================================================
   KLØVERGÅRDEN · data/gaard.js  (v0.12)
   Laden, siloen, værkstedet og husene, der forædler varer.

   Lageret:   høsten kan gemmes i laden i stedet for at blive solgt.
              Derfra bliver den til foder, til forædling eller solgt.
   Huse:      møllen, bageriet, mosteriet og mejeriet laver dyre varer.
              Det tager timer, så man kommer igen næste dag.
   Værkstedet bygger økologiske hjælpere: fuglekasser, insektnet og
              feromonfælder. Ét ad gangen, og det tager tid.

   tid er sekunder. lvl er en liste af trin: det første trin er det,
   man bygger først (siloen har sit første trin fra start).
   ============================================================ */
(function (KG) {
  'use strict';
  var H = 3600;
  KG.BYG = {
    silo: {
      id: 'silo', navn: 'Silo', type: 'silo', sted: 'gaarden', niveau: 1, start: 1,
      lvl: [
        { plads: 40 },
        { plads: 80, pris: { moenter: 800 }, tid: 600 },
        { plads: 160, pris: { moenter: 2000 }, tid: 30 * 60 },
        { plads: 300, pris: { moenter: 5000, blade: 2 }, tid: 2 * H }
      ],
      siger: 'Siloen. Her ligger det, du gemmer: foder til dyrene og varer til husene.'
    },
    fuglekasser: {
      id: 'fuglekasser', navn: 'Fuglekasser', flertal: true, type: 'middel', niveau: 2,
      lvl: [
        { pris: { moenter: 300 }, tid: 10 * 60, lus: 0.85 },
        { pris: { moenter: 800 }, tid: 30 * 60, lus: 0.7 },
        { pris: { moenter: 1800, blade: 1 }, tid: H, lus: 0.55 }
      ],
      siger: 'Fuglekasser. Mejser og musvitter flytter ind og spiser larver og små insekter. Så kommer der færre bladlus.'
    },
    faelder: {
      id: 'faelder', navn: 'Feromonfælder', flertal: true, type: 'middel', niveau: 3,
      lvl: [{ pris: { moenter: 800 }, tid: 15 * 60, aeble: 1.25 }],
      siger: 'Feromonfælder i æbletræerne. De lokker æbleviklerne væk, så færre æbler får orm. Du får flere æbler.'
    },
    insektnet: {
      id: 'insektnet', navn: 'Insektnet', type: 'middel', niveau: 4,
      lvl: [{ pris: { moenter: 1000 }, tid: 20 * 60, kaal: 1.25 }],
      siger: 'Insektnet over kålen. Kålfluer og kålsommerfugle kan ikke komme ind. Du får mere kål.'
    },
    moelle: {
      id: 'moelle', navn: 'Mølle', type: 'hus', sted: 'marken', niveau: 3,
      lvl: [{ pris: { moenter: 1500 }, tid: 30 * 60 }],
      opskrift: [{ ind: { korn: 10 }, ud: { mel: 4 }, tid: 4 * H }],
      siger: 'Møllen maler hvede til mel.'
    },
    mosteri: {
      id: 'mosteri', navn: 'Mosteri', type: 'hus', sted: 'frugthaven', niveau: 3,
      lvl: [{ pris: { moenter: 2000 }, tid: 30 * 60 }],
      opskrift: [{ ind: { aeble: 12 }, ud: { most: 4 }, tid: 8 * H }],
      siger: 'Mosteriet presser æbler til æblemost.'
    },
    bageri: {
      id: 'bageri', navn: 'Bageri', type: 'hus', sted: 'gaarden', niveau: 4,
      lvl: [{ pris: { moenter: 3000 }, tid: H }],
      opskrift: [{ ind: { mel: 4, aeg: 2 }, ud: { broed: 3 }, tid: 4 * H }],
      siger: 'Bageriet bager brød af mel og æg.'
    },
    mejeri: {
      id: 'mejeri', navn: 'Mejeri', type: 'hus', sted: 'skovkanten', niveau: 6,
      lvl: [{ pris: { moenter: 4000 }, tid: H }],
      opskrift: [{ ind: { maelk: 4 }, ud: { smoer: 2 }, tid: 2 * H }, { ind: { maelk: 8 }, ud: { ost: 2 }, tid: 12 * H }],
      siger: 'Mejeriet laver smør og ost af mælk. Osten skal modne længe.'
    }
  };
  KG.BYG_ORDER = ['silo', 'fuglekasser', 'faelder', 'insektnet', 'moelle', 'mosteri', 'bageri', 'mejeri'];
  KG.MIDLER = ['fuglekasser', 'faelder', 'insektnet'];
  KG.HUSE = ['moelle', 'mosteri', 'bageri', 'mejeri'];
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
