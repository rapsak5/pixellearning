/* ============================================================
   KLØVERGÅRDEN · engine/iso.js
   Isometrisk kort i forholdet 2:1, som setup(ox, oy, tw) og
   iso(gx, gy, z) i vlib.py: en flise er tw bred og tw/2 høj.
   z er højde i sprite-enheder (flise = 64 enheder).
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG;
  const ISO = KG.ISO = {
    ox: 960, oy: 300, tw: 64,
    setup(ox, oy, tw) { ISO.ox = ox; ISO.oy = oy; ISO.tw = tw || 64; return ISO; },
    /* målestok: logiske pixels pr. sprite-enhed */
    get K() { return ISO.tw / 64; },
    iso(gx, gy, z) { return [ISO.ox + (gx - gy) * ISO.tw / 2, ISO.oy + (gx + gy) * ISO.tw / 4 - (z || 0) * ISO.tw / 64]; },
    /* skærmpunkt -> kortpunkt (på jorden) */
    inv(x, y) { const a = (x - ISO.ox) / (ISO.tw / 2), b = (y - ISO.oy) / (ISO.tw / 4); return [(a + b) / 2, (b - a) / 2]; },
    /* ligger skærmpunktet inde i romben for feltet (gx, gy, w, d)? pad udvider feltet i fliser */
    hit(x, y, gx, gy, w, d, pad) { const p = ISO.inv(x, y), m = pad || 0; return p[0] >= gx - m && p[0] <= gx + w + m && p[1] >= gy - m && p[1] <= gy + d + m; },
    /* dybde til sortering bagfra og frem */
    depth(gx, gy) { return gx + gy; }
  };
})();
