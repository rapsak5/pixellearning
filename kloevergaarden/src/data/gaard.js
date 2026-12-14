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
        { plads: 400, pris: { moenter: 6000, blade: 2 }, tid: 2 * H },
        /* v0.29: plads til alle de forædlede varer (Kaspers ønske 12/12) */
        { plads: 600, pris: { moenter: 12000, blade: 4 }, tid: 4 * H },
        { plads: 900, pris: { moenter: 25000, blade: 8 }, tid: 8 * H }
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
      opskrift: [{ ind: {}, saeg: 'tomat', froe: 80, ud: { tomat: 14 }, tid: 4 * H }, { ind: {}, saeg: 'jordbaer', froe: 80, ud: { jordbaer: 14 }, tid: 6 * H },
        /* V3.01 del A: agurker gror også i drivhuset, når man har fået dem (kraever: afgrøden skal være låst op) */
        { ind: {}, saeg: 'agurk', froe: 45, ud: { agurk: 14 }, tid: 2.5 * H, kraever: 'agurk' }],
      afgroeder: ['tomat', 'jordbaer'],
      siger: 'Drivhuset. Her gror tomater og jordbær i læ og varme. Høsten er stor og sikker.',
      slidt: 'Det gamle drivhus er slidt, og flere ruder er knust. Renovér det, så kan du dyrke tomater og jordbær.'
    },
    mejeri: {
      id: 'mejeri', navn: 'Mejeri', bestemt: 'Mejeriet', gammel: 'Det gamle mejeri', type: 'hus', sted: 'skovkanten', niveau: 6,
      lvl: [{ pris: { moenter: 4000 }, tid: H }],
      opskrift: [{ ind: { maelk: 4 }, ud: { smoer: 2 }, tid: 2 * H }, { ind: { maelk: 8 }, ud: { ost: 2 }, tid: 12 * H }],
      siger: 'Mejeriet laver smør og ost af mælk. Osten skal modne længe.', slidt: 'Det gamle mejeri er slidt. Renovér det, så kan det lave smør og ost.'
    },
    /* v0.29 (Kaspers ønske 12/12): syltehuset ved siden af mosteriet koger bærrene til syltetøj, som sælges i gårdbutikken */
    syltehus: {
      id: 'syltehus', navn: 'Syltehus', bestemt: 'Syltehuset', gammel: 'Det gamle syltehus', type: 'hus', sted: 'frugthaven', niveau: 5,
      lvl: [{ pris: { moenter: 2500 }, tid: H }],
      opskrift: [
        { ind: { jordbaer: 6 }, ud: { syltetoej_jordbaer: 2 }, tid: 3 * H },
        { ind: { hindbaer: 10 }, ud: { syltetoej_hindbaer: 2 }, tid: 3 * H },
        { ind: { solbaer: 10 }, ud: { syltetoej_solbaer: 2 }, tid: 4 * H },
        { ind: { ribs: 12 }, ud: { ribsgele: 2 }, tid: 5 * H }
      ],
      siger: 'Syltehuset koger bær til syltetøj. Syltetøjet sælges i gårdbutikken.',
      slidt: 'Det gamle syltehus er slidt, og gryderne er kolde. Renovér det, så kan du lave syltetøj af bærrene.'
    },
    /* v0.29 (Kaspers ønske 12/12): gårdbutikken ved vejen. Man stiller varer på hylderne, og kunderne køber dem
       lidt efter lidt, også mens man er væk. Pengene ligger i kassen, til man henter dem. Flere hylder for hvert trin */
    gaardbutik: {
      id: 'gaardbutik', navn: 'Gårdbutik', bestemt: 'Gårdbutikken', gammel: 'Den gamle gårdbutik', type: 'butik', sted: 'gaarden', niveau: 4,
      /* v0.36 (Kaspers ønske 13/12): 5 hylder fra start, derefter 7 og 9 (vinduet har plads til 9) */
      lvl: [
        { pris: { moenter: 2000 }, tid: H, hylder: 5 },
        { pris: { moenter: 6000, blade: 3 }, tid: 3 * H, hylder: 7 },
        { pris: { moenter: 15000, blade: 6 }, tid: 6 * H, hylder: 9 }
      ],
      siger: 'Gårdbutikken. Stil varer på hylderne. Kunderne køber dem lidt efter lidt og betaler godt. Hent pengene i kassen.',
      slidt: 'Den gamle gårdbutik står tom. Renovér den, så kan du sælge brød, bacon, syltetøj og ost til folk, der kører forbi.'
    }
  };
  /* v0.29 (Kaspers ønske 12/12): husene kan udvides, så de laver flere ting på samme tid. Hvert trin giver én plads mere
     og koster meget mere end det forrige. Spillet skal kunne vare i måneder */
  KG.UDVID = [{ x: 3, blade: 3, tid: 3 * H }, { x: 8, blade: 8, tid: 8 * H }, { x: 20, blade: 15, tid: 16 * H }];
  ['moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus'].forEach(function (id) {
    var B = KG.BYG[id], p = B.lvl[0].pris.moenter;
    KG.UDVID.forEach(function (u) { B.lvl.push({ pris: { moenter: Math.round(p * u.x / 100) * 100, blade: u.blade }, tid: u.tid, udvid: true }); });
  });
  KG.BYG_ORDER = ['silo', 'fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus', 'gaardbutik'];
  KG.MIDLER = ['fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'regntag'];
  KG.HUSE = ['moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus'];
  /* v0.29 (Kaspers ønske 12/12): de forædlede varer har deres eget kølerum i laden. De tæller ikke med i laden plads
     og bliver aldrig solgt af sig selv, så de kan gemmes til gårdbutikken og bestillingerne */
  KG.KOELERUM = { bacon: 1 };
  ['moelle', 'mosteri', 'bageri', 'mejeri', 'syltehus'].forEach(function (id) { KG.BYG[id].opskrift.forEach(function (o) { for (var k in o.ud) KG.KOELERUM[k] = 1; }); });
  /* v0.34 (Kaspers ønske 13/12): hvert led i forædlingen skal kunne betale sig. Prisen på det, et hus laver,
     regnes ud fra råvarerne gange en faktor. Korn bliver til mel (x2,5), og mel og æg bliver til brød (x3).
     Så er brød 7 til 8 gange så meget værd som det korn, der gik til det */
  KG.FORAEDL = { mel: 2.5, most: 2.6, smoer: 2.4, ost: 2.8, syltetoej_jordbaer: 2.6, syltetoej_hindbaer: 2.8, syltetoej_solbaer: 2.8, ribsgele: 2.8, broed: 3, honningkage: 3 };
  KG.foraedlPriser = function () {
    var huse = ['moelle', 'mosteri', 'mejeri', 'syltehus', 'bageri'];   // møllen først, for bageriet bruger mel
    huse.forEach(function (id) { KG.BYG[id].opskrift.forEach(function (o) {
      var ind = 0, ud = 0, k; for (k in o.ind) ind += o.ind[k] * KG.CROPS[k].pris; for (k in o.ud) ud += o.ud[k];
      for (k in o.ud) if (KG.FORAEDL[k]) KG.CROPS[k].pris = Math.max(KG.CROPS[k].pris || 0, Math.round(ind * KG.FORAEDL[k] / ud));
    }); });
  };
  /* v0.29: det, der kan stå på gårdbutikkens hylder */
  KG.BUTIK_VARER = ['broed', 'bacon', 'syltetoej_jordbaer', 'syltetoej_hindbaer', 'syltetoej_solbaer', 'ribsgele', 'ost', 'smoer', 'most', 'maelk', 'aeg', 'mel', 'uld'];

  /* v0.28 (Kaspers ønske 11/12): alt tager længere tid. Kløver er uændret, hvede 2,5 min mere,
     og alt andet en halv time mere plus 15 % (så de lange ting stiger mest), rundet op til hele 5 min.
     Øvebanens tider (oeve) er uændrede. KG.tider('foer') sætter de gamle tal tilbage (bruges af testene), KG.tider('nu') de nye */
  KG.TID_OP = function (s) { return s ? Math.ceil((s * 1.15 + 1800) / 300) * 300 : s; };
  if (!KG.tider) {
    var felter = [];   // [objekt, nøgle, gammel, ny]
    var op = function (o, k, ny) { if (o[k]) felter.push([o, k, o[k], ny != null ? ny : KG.TID_OP(o[k])]); };
    /* v0.31 (Kaspers ønske 13/12): afgrøderne er lidt hurtigere igen: et kvarter mere end oprindeligt i stedet for en halv time plus 15 % */
    Object.keys(KG.CROPS).forEach(function (id) { var c = KG.CROPS[id]; if (id !== 'kloever' && c.tid) op(c, 'tid', id === 'korn' ? c.tid + 150 : Math.ceil((c.tid + 900) / 300) * 300); });
    [KG.TREES, KG.BUSKE].forEach(function (M) { Object.keys(M).forEach(function (id) { op(M[id], 'vokse'); op(M[id], 'frugt'); }); });
    Object.keys(KG.DYR).forEach(function (id) { op(KG.DYR[id], 'tid'); });
    /* v0.36 (Kaspers ønske 13/12): bygninger og udvidelser er billigere og hurtigere. Første trin (byg eller renovér)
       20 % billigere og hurtigere, alle opgraderinger og udvidelser 30 %. Kun mønterne, kløverbladene er de samme.
       Forædling tager en fjerdedel kortere tid, og æblemost det halve. Rundet til hele 5 min og hele 50 mønter */
    var fem = function (s) { return Math.max(300, Math.round(s / 300) * 300); };
    var prisFelter = [];   // [pris, gammel, ny]
    Object.keys(KG.BYG).forEach(function (id) {
      var B = KG.BYG[id];
      B.lvl.forEach(function (l, i) {
        var f = i === 0 ? 0.8 : 0.7;   // siloens trin 0 er gratis fra start, så alle dens trin er opgraderinger
        if (l.tid) felter.push([l, 'tid', l.tid, fem(KG.TID_OP(l.tid) * f)]);
        if (l.pris && l.pris.moenter) prisFelter.push([l.pris, l.pris.moenter, Math.max(50, Math.round(l.pris.moenter * f / 50) * 50)]);
      });
      (B.opskrift || []).forEach(function (o) { if (o.tid) felter.push([o, 'tid', o.tid, fem(KG.TID_OP(o.tid) * (o.ud.most ? 0.5 : 0.75))]); });
    });
    /* v0.36b (Kaspers ønske 13/12 kl. 21.22): intet tager over 6 timer, og alt fra 1 time og op rundes ned til hele
       halve timer. Gælder alle tider her: afgrøder, træer, buske, dyr, byggeri og forædling. Under 1 time er uændret */
    KG.TID_MAX = 6 * H;
    felter.forEach(function (f) { if (f[3] >= H) f[3] = Math.min(KG.TID_MAX, Math.floor(f[3] / 1800) * 1800); });
    KG.tider = function (hvilke) {
      felter.forEach(function (f) { f[0][f[1]] = hvilke === 'foer' ? f[2] : f[3]; }); KG.TIDER = hvilke;
      prisFelter.forEach(function (f) { f[0].moenter = hvilke === 'foer' ? f[1] : f[2]; });
      /* v0.31: salgspriserne følger med (de gamle bruges af testene) */
      if (KG.PRIS_FOER) Object.keys(KG.PRIS_FOER).forEach(function (k) { var c = KG.CROPS[k]; if (c) c.pris = hvilke === 'foer' ? KG.PRIS_FOER[k] : Math.max(1, Math.round(KG.PRIS_FOER[k] * KG.PRIS_FAKTOR)); });
      if (hvilke !== 'foer' && KG.foraedlPriser) KG.foraedlPriser();   // v0.34: forædlingen skal kunne betale sig
    };
    KG.tider('nu');
  }
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
