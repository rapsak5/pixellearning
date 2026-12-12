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
      [1, 4], [2, 4], [0, 4], [3, 4], [1, 5], [2, 5], [0, 5], [3, 5], [1, 6], [2, 6], [0, 6], [3, 6]];
  var W = 4 * STEP - 0.25;
  KG.FIELD = {
    start: 4,
    rows: ROWS,
    plots: ORDER.map(function (q, i) { return { id: i, gx: q[0] * STEP, gy: ROWS[q[1]], w: S, d: S, col: q[0], row: q[1] }; }),
    strips: [
      /* v0.29 (Kaspers ønske 12/12): blomsterstriberne er meget mindre og står midt i gangen, ikke helt ude foran møllen */
      /* virkningen er stadig hele gangen (vgx, vw), så bladlus-reglen er den samme som før */
      { id: 0, gx: W / 2 - 0.8, gy: 4.5,  w: 1.6, d: 0.6, vgx: 0, vw: W },
      { id: 1, gx: W / 2 - 0.8, gy: 10.0, w: 1.6, d: 0.6, vgx: 0, vw: W },
      { id: 2, gx: W / 2 - 0.8, gy: -1.1, w: 1.6, d: 0.6, vgx: 0, vw: W }
    ],
    /* det, der står på Marken, målt i u = gx - gy (vandret) og v = gx + gy (lodret): marker, ænder, mølle, fuglekasser og tårnfalk */
    ramme: { u: [-18.4, 11.3], v: [-4, 27] },
    /* hvor kameraet kigger hen, når man flyver til Marken: de første marker (den gamle midte) */
    fokus: [W / 2, 4.9]
  };
  /* midten af det hele på kortet (fliser), regnet ud fra rammen */
  (function (R) { var u = (R.u[0] + R.u[1]) / 2, v = (R.v[0] + R.v[1]) / 2; KG.FIELD.midt = [(u + v) / 2, (v - u) / 2]; })(KG.FIELD.ramme);

  /* Frugthaven: otte træer i en firkant med bistadet i midten, så bierne har kort vej */
  /* rækkefølgen: forrest først, så det første træ (øvebanen) står tæt på landmanden og ikke bag skiltet */
  /* dybde 0.2 (Kaspers ønske 4/12): træerne står tættere i to rækker på kvadratiske bede, buskene i én række på aflange bede,
     så det er tydeligt, hvad der hører sammen. Forreste række først (øvebanens træ står forrest) */
  var SL = [[1, 1], [2, 1], [0, 1], [3, 1], [1, 0], [2, 0], [0, 0], [3, 0]];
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
  KG.BYG_PLADS = { moelle: ['marken', 11.3, 2.0], mosteri: ['frugthaven', -4.4, 1.6], mejeri: ['skovkanten', -1.8, 2.9],
    /* v0.29: syltehuset står lige ved siden af mosteriet */
    syltehus: ['frugthaven', -4.2, 4.6],
    /* v0.28: drivhuset står til højre for de nye marker */
    drivhus: ['marken', 11.6, 14.4, 2.0] };
  /* v0.24 (Kaspers ønske 11/12): løbeænderne har deres egen plads på græsset til venstre for markerne (v0.28: uden hegn, kun et lille hus).
     Før lå folden nederst i kanten bag knapperne og møllen, så den ikke var til at se */
  KG.ANDER = { gx: -2.6, gy: 6.3, w: 2.2, d: 2.5, hus: [-0.9, 6.8] };
  /* v0.28: tårnfalkekassen står ude i kanten til venstre for de nye marker (før stod den stort midt mellem Marken og Frugthaven) */
  KG.TAARNFALK = { gx: -2.2, gy: 12.6, k: 0.5 };
  KG.FUGLEKASSER = [['frugthaven', 5.0, -1.4], ['marken', -1.6, -1.2], ['frugthaven', -1.4, 8.6], ['marken', 12.2, 11.0], ['skovkanten', 11.0, 2.4], ['frugthaven', 9.6, 6.2]];
  KG.WOODS = {
    hoens: { gx: 0, gy: 0.2, hus: [0.9, 0.9], w: 3.6, d: 3.4 },
    koeer: { gx: 4.6, gy: -0.4, w: 5.0, d: 4.6 },
    /* v0.12: grisestien og fårefolden under de andre */
    grise: { gx: 1.0, gy: 4.7, w: 2.8, d: 2.3 },
    faar:  { gx: 5.4, gy: 5.1, w: 3.4, d: 2.5 },
    ved:   [-1.4, 6.6],
    hotel: [10.6, 6.6],
    midt:  [4.6, 3.0]
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
