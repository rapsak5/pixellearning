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
        /* V3.03 (Kasper 14/12: for dyrt): hvert trin koster det dobbelte af det forrige (før 2.500, 6.000, 12.000 og 25.000) */
        { plads: 120, pris: { moenter: 800 }, tid: 600 },
        { plads: 240, pris: { moenter: 2000 }, tid: 30 * 60 },
        { plads: 400, pris: { moenter: 4000, blade: 2 }, tid: 2 * H },
        /* v0.29: plads til alle de forædlede varer (Kaspers ønske 12/12) */
        { plads: 600, pris: { moenter: 8000, blade: 3 }, tid: 4 * H },
        { plads: 900, pris: { moenter: 16000, blade: 5 }, tid: 8 * H }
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
      /* V3.04 (Kaspers ønske 15/12): rug til rugmel og havre til havregryn */
      opskrift: [{ ind: { korn: 10 }, ud: { mel: 4 }, tid: 4 * H }, { ind: { rug: 10 }, ud: { rugmel: 4 }, tid: 4 * H, kraever: 'rug' }, { ind: { havre: 10 }, ud: { havregryn: 4 }, tid: 2 * H, kraever: 'havre' }],
      siger: 'Møllen maler hvede til mel.', slidt: 'Den gamle mølle er slidt, og vingerne er knækket. Renovér den, så kan den male hvede til mel igen.'
    },
    mosteri: {
      id: 'mosteri', navn: 'Mosteri', bestemt: 'Mosteriet', gammel: 'Det gamle mosteri', type: 'hus', sted: 'frugthaven', niveau: 3,
      lvl: [{ pris: { moenter: 2000 }, tid: 30 * 60 }],
      /* V3.04 (Kaspers ønske 15/12): 50 % flere æbler pr. hold, og most i samme forhold (før 12 æbler til 4 most) */
      opskrift: [{ ind: { aeble: 18 }, ud: { most: 6 }, tid: 8 * H },
        /* V3.05: pæremost. kraeverTrae: man skal have nået det niveau, hvor træet kan plantes */
        { ind: { paere: 18 }, ud: { paeremost: 6 }, tid: 8 * H, kraeverTrae: 'paere' }],
      siger: 'Mosteriet presser æbler til æblemost.', slidt: 'Det gamle mosteri er slidt. Renovér det, så kan det presse æbler til most.'
    },
    bageri: {
      id: 'bageri', navn: 'Bageri', bestemt: 'Bageriet', gammel: 'Det gamle bageri', type: 'hus', sted: 'gaarden', niveau: 4,
      lvl: [{ pris: { moenter: 3000 }, tid: H }],
      opskrift: [{ ind: { mel: 4, aeg: 2 }, ud: { broed: 3 }, tid: 4 * H },
        /* v0.29b: honningkager af mel, honning, smør og mælk. Dyrere end brød */
        { ind: { mel: 3, honning: 2, smoer: 1, maelk: 1 }, ud: { honningkage: 2 }, tid: 6 * H },
        /* V3.04: rugbrød af rugmel */
        { ind: { rugmel: 4 }, ud: { rugbroed: 3 }, tid: 5 * H, kraever: 'rug' }],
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
    /* V3.02 (Kaspers ønske 14/12): spinderiet ved fårene spinder ulden til garn. Garnet sælges i gårdbutikken */
    spinderi: {
      id: 'spinderi', navn: 'Spinderi', bestemt: 'Spinderiet', gammel: 'Det gamle spinderi', type: 'hus', sted: 'skovkanten', niveau: 8,
      lvl: [{ pris: { moenter: 3000 }, tid: H }],
      opskrift: [{ ind: { uld: 2 }, ud: { garn: 1 }, tid: 3 * H }],
      siger: 'Spinderiet spinder uld fra fårene til garn. Garnet kan sælges i gårdbutikken.',
      slidt: 'Det gamle spinderi er slidt, og rokken er knækket. Renovér det, så kan du spinde uld til garn.'
    },
    /* v0.29 (Kaspers ønske 12/12): syltehuset ved siden af mosteriet koger bærrene til syltetøj, som sælges i gårdbutikken */
    syltehus: {
      id: 'syltehus', navn: 'Syltehus', bestemt: 'Syltehuset', gammel: 'Det gamle syltehus', type: 'hus', sted: 'frugthaven', niveau: 5,
      lvl: [{ pris: { moenter: 2500 }, tid: H }],
      opskrift: [
        { ind: { jordbaer: 6 }, ud: { syltetoej_jordbaer: 2 }, tid: 3 * H },
        { ind: { hindbaer: 10 }, ud: { syltetoej_hindbaer: 2 }, tid: 3 * H },
        { ind: { solbaer: 10 }, ud: { syltetoej_solbaer: 2 }, tid: 4 * H },
        { ind: { ribs: 12 }, ud: { ribsgele: 2 }, tid: 5 * H },
        /* V3.05 (Kaspers ønske 15/12) */
        { ind: { stikkelsbaer: 12 }, ud: { syltetoej_stikkelsbaer: 2 }, tid: 4 * H },
        { ind: { kirsebaer: 12 }, ud: { syltetoej_kirsebaer: 2 }, tid: 4 * H, kraeverTrae: 'kirsebaer' }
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
        { pris: { moenter: 4500, blade: 2 }, tid: 3 * H, hylder: 7 },     // V3.03: før 6.000 og 15.000
        { pris: { moenter: 9000, blade: 4 }, tid: 6 * H, hylder: 9 }
      ],
      siger: 'Gårdbutikken. Stil varer på hylderne. Kunderne køber dem lidt efter lidt og betaler godt. Hent pengene i kassen.',
      slidt: 'Den gamle gårdbutik står tom. Renovér den, så kan du sælge brød, bacon, syltetøj og ost til folk, der kører forbi.'
    }
  };
  /* v0.29 (Kaspers ønske 12/12): husene kan udvides, så de laver flere ting på samme tid. Hvert trin giver én plads mere
     og koster meget mere end det forrige. Spillet skal kunne vare i måneder */
  /* V3.03 (Kasper 14/12: udvidelserne var uforholdsmæssigt dyre): 2, 4 og 8 gange husets pris (før 3, 8 og 20) og færre kløverblade */
  KG.UDVID = [{ x: 2, blade: 2, tid: 3 * H }, { x: 4, blade: 5, tid: 8 * H }, { x: 8, blade: 10, tid: 16 * H }];
  ['moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus', 'spinderi'].forEach(function (id) {
    var B = KG.BYG[id], p = B.lvl[0].pris.moenter;
    KG.UDVID.forEach(function (u) { B.lvl.push({ pris: { moenter: Math.round(p * u.x / 100) * 100, blade: u.blade }, tid: u.tid, udvid: true }); });
  });
  /* V3.04 (Kaspers ønske 15/12): møllen, syltehuset, bageriet og mosteriet kan lave to ting på samme tid fra start.
     Udvidelserne lægger én plads til hver, så de ender på 5. De andre huse starter med 1 */
  KG.START_PLADSER = { moelle: 2, syltehus: 2, bageri: 2, mosteri: 2 };
  KG.BYG_ORDER = ['silo', 'fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus', 'spinderi', 'gaardbutik'];
  KG.MIDLER = ['fuglekasser', 'faelder', 'insektnet', 'taarnfalk', 'regntag'];
  KG.HUSE = ['moelle', 'mosteri', 'bageri', 'drivhus', 'mejeri', 'syltehus', 'spinderi'];
  /* v0.29 (Kaspers ønske 12/12): de forædlede varer har deres eget kølerum i laden. De tæller ikke med i laden plads
     og bliver aldrig solgt af sig selv, så de kan gemmes til gårdbutikken og bestillingerne */
  KG.KOELERUM = { bacon: 1 };
  ['moelle', 'mosteri', 'bageri', 'mejeri', 'syltehus', 'spinderi'].forEach(function (id) { KG.BYG[id].opskrift.forEach(function (o) { for (var k in o.ud) KG.KOELERUM[k] = 1; }); });
  /* V3.01 (forslag 3, genrens prisregel som i Hay Day og FarmVille 2). Før (v0.34) var prisen råvarerne gange en
     faktor pr. vare (KG.FORAEDL), så varer med dyre råvarer fik et kæmpe tillæg, og mel og most næsten intet.
     Nu er tillægget for tiden i huset det samme for alle huse:
         udbyttets værdi = råvarernes værdi + A x kvadratroden af minutterne i huset
     Tillægget vokser med kvadratroden af tiden, så korte varer giver flest mønter pr. minut (til den, der er aktiv),
     og lange varer giver mest pr. gang (til den, der kommer igen). Hay Day bruger A cirka 3,5 i sin skala.
     A = 13 holder spillets skala: det samlede tillæg for én portion i hvert hus er næsten det samme som før (2.289 mønter mod 2.279).
     gulv: v0.34-reglen gælder stadig, forædling giver mindst dobbelt værdi. Er råvarerne dyre (brød, honningkager,
     jordbærsyltetøj), er det gulvet, der sætter prisen.
     ret: afgrøder, der falder ud af mønstret på marken (mønter pr. minut skal falde med længden). Kartofler gav
     0,91 mønt i minuttet mod gulerøddernes 1,25, nu 1,37.
     Tabellen før og efter: node tools/pristabel.cjs */
  KG.PRISREGEL = { A: 13, gulv: 2, ret: { kartoffel: 12 } };
  KG.foraedlPriser = function () {
    var R = KG.PRISREGEL;
    for (var k0 in R.ret) if (KG.CROPS[k0]) KG.CROPS[k0].pris = R.ret[k0];
    /* tre gange igennem, så varer lavet af forædlede varer (brød af mel, honningkager af smør) får de nye priser */
    for (var gang = 0; gang < 3; gang++) (KG.HUSE || []).forEach(function (id) { (KG.BYG[id].opskrift || []).forEach(function (o) {
      if (o.saeg) return;   // drivhuset dyrker afgrøder. Deres pris følger marken
      if (o.pris) { for (var kp in o.ud) if (KG.CROPS[kp]) KG.CROPS[kp].pris = o.pris; return; }   // V3.18: prisen står på opskriften (sweater og halstørklæde)
      var ind = 0, ud = 0, k; for (k in o.ind) ind += o.ind[k] * KG.CROPS[k].pris; for (k in o.ud) ud += o.ud[k];
      var v = Math.max(R.gulv * ind, ind + R.A * Math.sqrt(o.tid / 60));
      for (k in o.ud) KG.CROPS[k].pris = Math.max(1, Math.round(v / ud));
    }); });
  };

  /* V3.01 (forslag 4, portioner som i FarmVille 2): et hus kan opgraderes til at lave 2, 3 og 5 ad gangen.
     Råvarer og udbytte ganges med portionen, tiden med tid (så store portioner er lidt hurtigere pr. stk.).
     Tiden rundes som alt andet (fra 1 time ned til hele halve timer) og må højst være KG.TID_MAX. Bliver den længere,
     kan portionen ikke vælges til den opskrift.
     Opgraderingen koster renoveringens pris gange x i mønter, plus kløverblade, og materialer fra del C, hvis de findes
     (KG.PORTION_MAT: hvilket materiale hvert hus bruger). Den er færdig med det samme */
  KG.PORTION = [
    { n: 1, tid: 1 },
    { n: 2, tid: 1.75, x: 1.5, blade: 2, mat: 3 },
    { n: 3, tid: 2.5, x: 4, blade: 4, mat: 6 },
    { n: 5, tid: 4, x: 10, blade: 8, mat: 10 }
  ];
  KG.PORTION_MAT = { moelle: 'halm', bageri: 'halm', mosteri: 'trae', syltehus: 'trae', drivhus: 'trae', mejeri: 'sten', spinderi: 'trae' };

  /* V3.01 (forslag 5, mestring som i Hay Day): hvert hus samler timer i produktion (når varen hentes).
     Efter 2, 8 og 24 timer får huset 1, 2 og 3 stjerner. Stjerne 1: 10 % mere i salg af husets varer.
     Stjerne 2: halvanden gang erfaring, når man henter. Stjerne 3: 15 % kortere tid.
     mester: hvem der bliver dygtigere (Otto siger det, når en stjerne kommer).
     mark: en mark med sund jord (godt sædskifte) får en lille stjerne. Den er kun til at se på */
  KG.MESTRING = {
    timer: [2, 8, 24], salg: 1.1, xp: 1.5, tid: 0.85,
    mester: { moelle: 'Mølleren', mosteri: 'Æblepresseren', bageri: 'Bageren', drivhus: 'Gartneren', mejeri: 'Mejeristen', syltehus: 'Syltekokken', spinderi: 'Spinderen' },
    mark: 0.85,
    /* Ottos replikker (stille, til Isabella har indtalt dem) */
    siger: {
      dygtigere: ' er blevet dygtigere.',
      stjerne: ['Nu får du mere for varerne.', 'Nu giver det mere erfaring.', 'Nu går det hurtigere.'],
      info: 'Stjernerne viser, hvor dygtigt huset er. Jo mere huset laver, jo flere stjerner får det.',
      alle: 'Huset har alle tre stjerner. Det er så dygtigt, som det kan blive.',
      lang: 'Det tager over 6 timer. Vælg en mindre portion.',
      portionLang: 'Den portion tager over 6 timer.',
      portionLaast: 'Opgrader huset, så kan det lave flere ad gangen.',
      opgraderet: 'Huset er opgraderet.',
      mat: 'Du mangler materialer.'
    }
  };
  /* v0.29: det, der kan stå på gårdbutikkens hylder */
  KG.BUTIK_VARER = ['broed', 'bacon', 'syltetoej_jordbaer', 'syltetoej_hindbaer', 'syltetoej_solbaer', 'ribsgele', 'ost', 'smoer', 'most', 'maelk', 'aeg', 'mel', 'uld', 'garn', 'rugbroed', 'havregryn', 'rugmel', 'paeremost', 'syltetoej_kirsebaer', 'syltetoej_stikkelsbaer'];
  /* V3.05 (Kaspers ønske 15/12): frugt og bær kan sælges direkte i gårdbutikken. De står i kasser med 20 på en hylde,
     og kunderne tager dem hurtigere end de andre varer (sekunder pr. stk.: start + pris * gange) */
  KG.BUTIK_FRUGT = ['aeble', 'paere', 'kirsebaer', 'jordbaer', 'hindbaer', 'ribs', 'solbaer', 'stikkelsbaer'];
  KG.BUTIK_FRUGT_R = { plads: 20, start: 100, gange: 12 };
  KG.BUTIK_VARER = KG.BUTIK_FRUGT.concat(KG.BUTIK_VARER);   // frugten står først, for den fylder mest i laden

  /* v0.28 (Kaspers ønske 11/12): alt tager længere tid. Kløver er uændret, hvede 2,5 min mere,
     og alt andet en halv time mere plus 15 % (så de lange ting stiger mest), rundet op til hele 5 min.
     Øvebanens tider (oeve) er uændrede. KG.tider('foer') sætter de gamle tal tilbage (bruges af testene), KG.tider('nu') de nye */
  KG.TID_OP = function (s) { return s ? Math.ceil((s * 1.15 + 1800) / 300) * 300 : s; };
  if (!KG.tider) {
    var felter = [];   // [objekt, nøgle, gammel, ny]
    var op = function (o, k, ny) { if (o[k]) felter.push([o, k, o[k], ny != null ? ny : KG.TID_OP(o[k])]); };
    /* v0.31 (Kaspers ønske 13/12): afgrøderne er lidt hurtigere igen: et kvarter mere end oprindeligt i stedet for en halv time plus 15 % */
    Object.keys(KG.CROPS).forEach(function (id) { var c = KG.CROPS[id]; if (id !== 'kloever' && c.tid) op(c, 'tid', c.tidNu ? c.tidNu : id === 'korn' ? c.tid + 150 : Math.ceil((c.tid + 900) / 300) * 300); });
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
