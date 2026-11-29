/* ============================================================
   KLØVERGÅRDEN · data/areas.js
   Områderne på gårdskortet og markernes plads på Marken.
   Kortets koordinater er logiske pixels (1920x1080) og passer til
   baggrunden 'kort'. Markernes koordinater er kortfliser (iso).
   ============================================================ */
(function (KG) {
  'use strict';
  KG.AREAS = [
    { id: 'marken',     nr: 1, navn: 'Marken',     aaben: true,  kort: { x: 610,  y: 470 },
      siger: 'Marken. Her sår og høster du.' },
    { id: 'frugthaven', nr: 2, navn: 'Frugthaven', pris: { moenter: 1500, blade: 15 }, kort: { x: 1555, y: 495 }, trigger: 'aabn_frugthaven', spilbar: false,
      siger: 'Frugthaven. Her kommer æbletræer og bier.', snart: 'Vi planter stadig træerne. Kig forbi igen.' },
    { id: 'skovkanten', nr: 3, navn: 'Skovkanten', pris: { moenter: 4000, blade: 45 }, kort: { x: 1132, y: 742 }, trigger: 'aabn_skovkanten', spilbar: false,
      siger: 'Skovkanten. Her kommer køer og høns.', snart: 'Vi bygger stadig hegnet. Kig forbi igen.' },
    { id: 'soeen',      nr: 0, navn: 'Søen',       pris: { moenter: 2500 }, taage: true, senere: true, kort: { x: 570, y: 760 },
      siger: 'Søen ligger i tåge. Den åbner senere.' }
  ];
  KG.AREA = {};
  KG.AREAS.forEach(function (a) { KG.AREA[a.id] = a; });

  /* Marken: fire marker på 2 x 2 fliser og en blomsterstribe foran.
     En ekstra stribe bagved kan købes i butikken. */
  KG.FIELD = {
    plots: [
      { id: 0, gx: 0,   gy: 0,   w: 2, d: 2 },
      { id: 1, gx: 2.3, gy: 0,   w: 2, d: 2 },
      { id: 2, gx: 0,   gy: 2.3, w: 2, d: 2 },
      { id: 3, gx: 2.3, gy: 2.3, w: 2, d: 2 }
    ],
    strips: [
      { id: 0, gx: 0, gy: 4.6,  w: 4.3, d: 0.9 },
      { id: 1, gx: 0, gy: -1.2, w: 4.3, d: 0.9, shop: 'stribe2' }
    ]
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
