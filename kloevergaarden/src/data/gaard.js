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
      id: 'silo', navn: 'Silo', bestemt: 'Siloen', type: 'silo', sted: 'gaarden', niveau: 1, start: 1,
      lvl: [
        { plads: 60 },
        { plads: 120, pris: { moenter: 800 }, tid: 600 },
        { plads: 240, pris: { moenter: 2500 }, tid: 30 * 60 },
        { plads: 400, pris: { moenter: 6000, blade: 2 }, tid: 2 * H }
      ],
      siger: 'Siloen. Her ligger det, du gemmer: foder til dyrene og varer til husene.'
    },
    fuglekasser: {
      id: 'fuglekasser', navn: 'Fuglekasser', bestemt: 'Fuglekasserne', flertal: true, type: 'middel', niveau: 2,
      lvl: [
        { pris: { moenter: 300 }, tid: 10 * 60, lus: 0.85 },
        { pris: { moenter: 800 }, tid: 30 * 60, lus: 0.7 },
        { pris: { moenter: 1800, blade: 1 }, tid: H, lus: 0.55 }
      ],
      siger: 'Fuglekasser. Mejser og musvitter flytter ind og spiser larver og små insekter. Så kommer der færre bladlus.'
    },
    faelder: {
      id: 'faelder', navn: 'Feromonfælder', bestemt: 'Feromonfælderne', flertal: true, type: 'middel', niveau: 3,
      lvl: [{ pris: { moenter: 800 }, tid: 15 * 60, aeble: 1.25 }, { pris: { moenter: 2000, blade: 1 }, tid: 45 * 60, aeble: 1.25 }, { pris: { moenter: 4500, blade: 2 }, tid: 2 * H, aeble: 1.25 }],
      siger: 'Feromonfælder i æbletræerne. De lokker æbleviklerne væk, så færre æbler får orm. Du får flere æbler.'
    },
    insektnet: {
      id: 'insektnet', navn: 'Insektnet', bestemt: 'Insektnettet', type: 'middel', niveau: 4,
      lvl: [{ pris: { moenter: 1000 }, tid: 20 * 60, kaal: 1.25 }, { pris: { moenter: 2500, blade: 1 }, tid: 45 * 60, kaal: 1.25 }, { pris: { moenter: 5000, blade: 2 }, tid: 2 * H, kaal: 1.25 }],
      siger: 'Insektnet over kålen. Kålfluer og kålsommerfugle kan ikke komme ind. Du får mere kål.'
    },
    taarnfalk: {
      id: 'taarnfalk', navn: 'Tårnfalkekasse', bestemt: 'Tårnfalkekassen', type: 'middel', niveau: 2,
      lvl: [{ pris: { moenter: 400 }, tid: 10 * 60 }, { pris: { moenter: 1200 }, tid: 30 * 60 }, { pris: { moenter: 3000, blade: 1 }, tid: H }],
      siger: 'En redekasse til tårnfalken. Tårnfalken lever mest af mus, så den holder markmusene væk fra kornet.'
    },
    /* v0.26: regntag over jordbærrene mod gråskimmel (før et tryk). Tre trin, fordi angrebene bliver værre på de høje niveauer */
    regntag: {
      id: 'regntag', navn: 'Regntag', bestemt: 'Regntaget', type: 'middel', niveau: 6,
      lvl: [{ pris: { moenter: 1500 }, tid: 30 * 60 }, { pris: { moenter: 3500, blade: 1 }, tid: H }, { pris: { moenter: 7000, blade: 2 }, tid: 2 * H }],
      siger: 'Et regntag over jordbærrene. Bærrene holdes tørre, så gråskimmel ikke kan gro.'
    },
    moelle: {
      id: 'moelle', navn: 'Mølle', bestemt: 'Møllen', gammel: 'Den gamle mølle', type: 'hus', sted: 'marken', niveau: 3,
      lvl: [{ pris: { moenter: 1500 }, tid: 30 * 60 }],
      opskrift: [{ ind: { korn: 10 }, ud: { mel: 4 }, tid: 4 * H }],
      siger: 'Møllen maler hvede til mel.', slidt: 'Den gamle mølle er slidt, og vingerne er knækket. Renovér den, så kan den male hvede til mel igen.'
    },
    mosteri: {
      id: 'mosteri', navn: 'Mosteri', bestemt: 'Mosteriet', gammel: 'Det gamle mosteri', type: 'hus', sted: 'frugthaven', niveau: 3,
      lvl: [{ pris: { moenter: 2000 }, tid: 30 * 60 }],
      opskrift: [{ ind: { aeble: 12 }, ud: { most: 4 }, tid: 8 * H }],
      siger: 'Mosteriet presser æbler til æblemost.', slidt: 'Det gamle mosteri er slidt. Renovér det, så kan det presse æbler til most.'
    },
    bageri: {
      id: 'bageri', navn: 'Bageri', bestemt: 'Bageriet', gammel: 'Det gamle bageri', type: 'hus', sted: 'gaarden', niveau: 4,
      lvl: [{ pris: { moenter: 3000 }, tid: H }],
      opskrift: [{ ind: { mel: 4, aeg: 2 }, ud: { broed: 3 }, tid: 4 * H },
        /* v0.29b: honningkager af mel, honning, smør og mælk. Dyrere end brød */
        { ind: { mel: 3, honning: 2, smoer: 1, maelk: 1 }, ud: { honningkage: 2 }, tid: 6 * H }],
      siger: 'Bageriet bager brød af mel og æg.', slidt: 'Det gamle bageri er slidt, og ovnen er kold. Renovér det, så kan det bage brød.'
    },
    /* v0.28 (Kaspers ønske 11/12): drivhuset. Skal renoveres, før man kan dyrke tomater og jordbær.
       Et meget lille udvalg: tomater eller jordbær, én ad gangen. Høsten er stor og sikker: ingen plager, intet vejr,
       ingen træt jord. Såsæden tages fra laden (saeg), ellers købes den (froe). tid er før v0.28-tillægget (som på marken) */
    drivhus: {
      id: 'drivhus', navn: 'Drivhus', bestemt: 'Drivhuset', gammel: 'Det gamle drivhus', type: 'hus', sted: 'marken', niveau: 6,
      lvl: [{ pris: { moenter: 3500 }, tid: H }],
      opskrift: [{ ind: {}, saeg: 'tomat', froe: 80, ud: { tomat: 14 }, tid: 4 * H }, { ind: {}, saeg: 'jordbaer', froe: 80, ud: { jordbaer: 14 }, tid: 6 * H }],
      afgroeder: ['tomat', 'jordbaer'],
      siger: 'Drivhuset. Her gror tomater og jordbær i læ og varme. Høsten er stor og sikker.',
      slidt: 'Det gamle drivhus er slidt, og flere ruder er knust. Renovér det, så kan du dyrke tomater og jordbær.'
    },
    mejeri: {
      id: 'mejeri', navn: 'Mejeri', bestemt: 'Mejeriet', gammel: 'Det gamle mejeri', type: 'hus', sted: 'skovkanten', niveau: 6,
      lvl: [{ pris: { moenter: 4000 }, tid: H }],
      opskrift: [{ ind: { maelk: 4 }, ud: { smoer: 2 }, tid: 2 * H }, { ind: { maelk: 8 }, ud: { ost: 2 }, tid: 12 * H }],
      siger: 'Mejeriet laver smør og ost af mælk. Osten skal modne længe.', slidt: 'Det gamle mejeri er slidt. Renovér det, så kan det lave smør og ost.'
    }
  };
  KG.BYG_ORDER = ['silo', 'fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri'];
  KG.MIDLER = ['fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'regntag'];
  KG.HUSE = ['moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri'];

  /* v0.28 (Kaspers ønske 11/12): alt tager længere tid. Kløver er uændret, hvede 2,5 min mere,
     og alt andet en halv time mere plus 15 % (så de lange ting stiger mest), rundet op til hele 5 min.
     Øvebanens tider (oeve) er uændrede. KG.tider('foer') sætter de gamle tal tilbage (bruges af testene), KG.tider('nu') de nye */
  KG.TID_OP = function (s) { return s ? Math.ceil((s * 1.15 + 1800) / 300) * 300 : s; };
  if (!KG.tider) {
    var felter = [];   // [objekt, nøgle, gammel, ny]
    var op = function (o, k, ny) { if (o[k]) felter.push([o, k, o[k], ny != null ? ny : KG.TID_OP(o[k])]); };
    Object.keys(KG.CROPS).forEach(function (id) { if (id !== 'kloever') op(KG.CROPS[id], 'tid', id === 'korn' ? KG.CROPS[id].tid + 150 : null); });
    [KG.TREES, KG.BUSKE].forEach(function (M) { Object.keys(M).forEach(function (id) { op(M[id], 'vokse'); op(M[id], 'frugt'); }); });
    Object.keys(KG.DYR).forEach(function (id) { op(KG.DYR[id], 'tid'); });
    Object.keys(KG.BYG).forEach(function (id) { KG.BYG[id].lvl.forEach(function (l) { op(l, 'tid'); }); (KG.BYG[id].opskrift || []).forEach(function (o) { op(o, 'tid'); }); });
    KG.tider = function (hvilke) { felter.forEach(function (f) { f[0][f[1]] = hvilke === 'foer' ? f[2] : f[3]; }); KG.TIDER = hvilke; };
    KG.tider('nu');
  }
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
