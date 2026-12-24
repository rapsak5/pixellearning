/* ============================================================
   KLØVERGÅRDEN · data/areas.js
   Områderne på gårdskortet og pladserne i hvert område.
   Kortets koordinater er logiske pixels (1920x1080) og passer til
   baggrunden 'kort'. Pladserne er kortfliser (iso).
   v0.4 (30/11): Marken har 16 marker og tre blomsterstriber.
   Frugthaven åbner i øvebanen. Skovkanten er billigere og spilbar.
   ============================================================ */
(function (KG) {
  'use strict';
  KG.AREAS = [
    { id: 'marken',     nr: 1, navn: 'Marken',     aaben: true,  kort: { x: 560,  y: 760 },
      siger: 'Marken. Her sår og høster du.' },
    { id: 'frugthaven', nr: 2, navn: 'Frugthaven', pris: { moenter: 0 }, kort: { x: 1340, y: 650 }, trigger: 'aabn_frugthaven',
      siger: 'Frugthaven. Her plukker du æbler.' },
    /* v0.11: dyrene er åbne fra start (høns), køerne kommer på niveau 5 */
    { id: 'skovkanten', nr: 3, navn: 'Skovkanten', aaben: true, kort: { x: 1430, y: 300 },
      siger: 'Skovkanten. Her bor høns og køer.' },
    { id: 'soeen',      nr: 0, navn: 'Søen',       pris: { moenter: 2500 }, taage: true, senere: true, kort: { x: 870, y: 450 },
      siger: 'Søen ligger i tåge. Den åbner senere.' }
  ];
  KG.AREA = {};
  KG.AREAS.forEach(function (a) { KG.AREA[a.id] = a; });

  /* Marken: 4 x 4 marker på 1,8 x 1,8 fliser med en blomsterstribe gennem midten.
     De fire midterste er åbne fra start (id 0 til 3). Resten købes en ad gangen. */
  /* v0.10: mere luft mellem markerne (0,45 flise), og Marken er forstørret 1,5 gange på kortet */
  /* v0.28 (Kaspers ønske 11/12): tre rækker marker mere under den nederste blomsterstribe, så Marken har 7 x 4 = 28 marker.
     De nye (id 16 til 27) købes til sidst, øverste nye række først. Området på kortet er gjort større (ramme), og kameraet
     ser stadig på de første marker (fokus) */
  var S = 1.8, STEP = 2.25, ROWS = [0, 2.25, 5.55, 7.8, 11.1, 13.35, 15.6],
    ORDER = [[1, 1], [2, 1], [1, 2], [2, 2], [0, 1], [3, 1], [0, 2], [3, 2], [1, 0], [2, 0], [1, 3], [2, 3], [0, 0], [3, 0], [0, 3], [3, 3],
      [1, 4], [2, 4], [0, 4], [3, 4], [1, 5], [2, 5], [0, 5], [3, 5], [1, 6], [2, 6], [0, 6], [3, 6],
      /* v0.29b (Kaspers ønske 12/12): to kolonner mere til højre (mod møllen), så Marken er 6 x 7 = 42 marker */
      [4, 1], [4, 2], [4, 0], [4, 3], [5, 1], [5, 2], [5, 0], [5, 3], [4, 4], [4, 5], [4, 6], [5, 4], [5, 5], [5, 6]];
  var COLS = 6, W = COLS * STEP - 0.25;
  KG.FIELD = {
    start: 4,
    rows: ROWS, cols: COLS,
    plots: ORDER.map(function (q, i) { return { id: i, gx: q[0] * STEP, gy: ROWS[q[1]], w: S, d: S, col: q[0], row: q[1] }; }),
    strips: [
      { id: 0, gx: 0, gy: 4.45,  w: W, d: 0.8 },
      { id: 1, gx: 0, gy: 9.95,  w: W, d: 0.8 },
      { id: 2, gx: 0, gy: -1.15, w: W, d: 0.8 }
    ],
    /* det, der står på Marken, målt i u = gx - gy (vandret) og v = gx + gy (lodret): marker, ænder, mølle, fuglekasser og tårnfalk */
    ramme: { u: [-18.4, 17.0], v: [-4, 33] },
    /* hvor kameraet kigger hen, når man flyver til Marken: de første marker (den gamle midte) */
    fokus: [4 * STEP / 2 + 1.2, 4.9]
  };
  /* midten af det hele på kortet (fliser), regnet ud fra rammen */
  (function (R) { var u = (R.u[0] + R.u[1]) / 2, v = (R.v[0] + R.v[1]) / 2; KG.FIELD.midt = [(u + v) / 2, (v - u) / 2]; })(KG.FIELD.ramme);

  /* Frugthaven: otte træer i en firkant med bistadet i midten, så bierne har kort vej */
  /* rækkefølgen: forrest først, så det første træ (øvebanen) står tæt på landmanden og ikke bag skiltet */
  /* dybde 0.2 (Kaspers ønske 4/12): træerne står tættere i to rækker på kvadratiske bede, buskene i én række på aflange bede,
     så det er tydeligt, hvad der hører sammen. Forreste række først (øvebanens træ står forrest) */
  /* V3.04 (Kaspers ønske 15/12): en tredje række bagerst (id 8 til 11) */
  var SL = [[1, 1], [2, 1], [0, 1], [3, 1], [1, 0], [2, 0], [0, 0], [3, 0], [1, -1], [2, -1], [0, -1], [3, -1]];
  KG.ORCHARD = {
    /* v0.29 (Kaspers ønske 12/12): mere luft mellem træerne og buskene, så det er lettere at høste, og en række bærbuske mere */
    slots: SL.map(function (q, i) { return { id: i, gx: q[0] * 2.4, gy: q[1] * 2.5 }; }),
    bed: 1.6,                 // kvadratisk bed under hvert træ
    bistade: [9.2, 1.3],
    buske: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map(function (i) { return { id: i, gx: (i % 6) * 1.45, gy: i < 6 ? 5.1 : 6.5 }; }),
    buskBed: [1.12, 0.72],    // aflangt bed under hver busk
    midt: [3.9, 3.4]
  };

  /* Skovkanten: hønsegård til venstre, kofold til højre, dødt ved og insekthotel foran */
  /* v0.12: hvor husene og dyrene står (områdets egne koordinater). Gårdens huse sættes i gaard.js */
  KG.BYG_PLADS = { moelle: ['marken', 15.6, 2.2], mosteri: ['frugthaven', -4.4, 1.6], mejeri: ['skovkanten', -2.2, 4.1],   // V3.17 (Kaspers ønske 24/12): lidt til venstre og lidt ned (før -1.8, 2.9)
    /* v0.29: syltehuset står lige ved siden af mosteriet */
    syltehus: ['frugthaven', -4.2, 4.6],
    /* v0.28: drivhuset står til højre for de nye marker */
    drivhus: ['marken', 19.3, 10.8, 1.7],   // V3.03 (Kaspers ønske 14/12): ude på græsset til højre, så det ikke dækker markerne, og lidt mindre (før 15.8, 15.2, 2.0)
    /* V3.13 (Kaspers ønske 22/12): spinderiet står nede på engen under fårene. Før (10.9, 5.2) dækkede huset
       plusknappen ved kofolden, så man ikke kunne købe flere køer. tools/test_v313.cjs tjekker alle foldenes knapper */
    spinderi: ['skovkanten', 12, 13] };
  /* v0.24 (Kaspers ønske 11/12): løbeænderne har deres egen plads på græsset til venstre for markerne (v0.28: uden hegn, kun et lille hus).
     Før lå folden nederst i kanten bag knapperne og møllen, så den ikke var til at se */
  KG.ANDER = { gx: -2.6, gy: 6.3, w: 2.2, d: 2.5, hus: [-0.9, 6.8] };
  /* v0.28: tårnfalkekassen står ude i kanten til venstre for de nye marker (før stod den stort midt mellem Marken og Frugthaven) */
  KG.TAARNFALK = { gx: -2.2, gy: 12.6, k: 0.5 };
  KG.FUGLEKASSER = [['frugthaven', 5.0, -3.9], ['marken', -1.6, -1.2], ['frugthaven', -1.4, 8.6], ['marken', 16.4, 11.2], ['skovkanten', 11.0, 2.4], ['frugthaven', 9.6, 6.2]];
  KG.WOODS = {
    hoens: { gx: 0, gy: 0.2, hus: [0.9, 0.9], w: 3.6, d: 3.4 },
    koeer: { gx: 4.6, gy: -0.4, w: 5.6, d: 4.8 },
    /* v0.12: grisestien og fårefolden under de andre. v0.29b (Kaspers ønske 12/12): større folde med hytte igen */
    grise: { gx: 0.2, gy: 4.9, w: 3.8, d: 3.2 },
    faar:  { gx: 5.0, gy: 5.4, w: 4.6, d: 3.2 },
    ved:   [-1.6, 7.2],
    hotel: [11.4, 7.0],
    midt:  [4.6, 3.0]
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
