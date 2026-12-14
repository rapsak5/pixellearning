/* Kløvergården V3.01: pristabellen for forædling og afgrøder.
   Kører uden browser: node tools/pristabel.cjs

   REGLEN (genrens, som i Hay Day og FarmVille 2):
     En forædlet vare er værd det, råvarerne er værd, plus et tillæg for tiden i huset:
         udbyttets værdi = inputværdi + A x kvadratroden af produktionsminutterne
     Tillægget vokser med kvadratroden af tiden, så det giver færre mønter pr. minut, jo længere varen tager.
     Korte varer belønner den, der er aktiv, lange belønner den, der kommer igen. Hay Day bruger A cirka 3,5
     i sin egen skala. Kløvergården bruger KG.PRISREGEL.A (i src/data/gaard.js) i spillets skala, hvor
     salgspriserne er ganget med KG.PRIS_FAKTOR.
     v0.34-reglen gælder stadig: forædling giver mindst dobbelt værdi (KG.PRISREGEL.gulv). Er råvarerne
     dyre, er det gulvet, der sætter prisen. Gårdbutikken betaler halvanden gang prisen (SIM.butikPris),
     og et hus med mindst én stjerne (mestring) giver 10 % mere i salg af sine varer.
     For afgrøder på marken skal mønter pr. minut falde, jo længere afgrøden tager.

   Kolonnerne:
     tid          minutter i huset (eller på marken) for én portion
     input        hvad råvarerne er værd, hvis de blev solgt i laden (drivhuset: én såsæd)
     udbytte      antal x pris pr. stk.
     tillæg       udbyttets værdi minus input
     A            tillæg pr. kvadratrod af minutterne (tillæg / kvadratrod(tid))
     pr. min      tillæg pr. minut (for afgrøder: udbyttets værdi pr. minut)
     regel        prisen pr. stk., som reglen giver
*/
'use strict';
const { KG } = require('./bot.cjs');

const R = KG.PRISREGEL || { A: 12, gulv: 2 };
const C = KG.CROPS;
const pad = (s, n) => String(s).padEnd(n), lpad = (s, n) => String(s).padStart(n);
const tidTxt = (min) => min >= 60 ? (Math.floor(min / 60) + ' t' + (min % 60 ? ' ' + Math.round(min % 60) : '')) : (min < 1 ? Math.round(min * 60) + ' s' : Math.round(min) + ' m');
const inputV = (o) => { let s = 0; for (const k in o.ind) s += o.ind[k] * C[k].pris; if (o.saeg) s += C[o.saeg].pris; return s; };

function tabel() {
  const rows = [];
  const huse = (KG.HUSE || []).filter((id) => KG.BYG[id] && KG.BYG[id].opskrift);
  huse.forEach((id) => KG.BYG[id].opskrift.forEach((o) => {
    const k = Object.keys(o.ud)[0], n = o.ud[k], p = C[k].pris, min = o.tid / 60, ind = inputV(o);
    const vaerdi = n * p, till = vaerdi - ind, A = till / Math.sqrt(min);
    const afgr = !!o.saeg;   // drivhuset dyrker afgrøder. Prisen følger marken, ikke reglen
    const regel = afgr ? p : Math.round(Math.max(R.gulv * ind, ind + R.A * Math.sqrt(min)) / n);
    rows.push({ id, k, n, p, min, ind, vaerdi, till, A, prMin: till / min, regel, afgr });
  }));
  return rows;
}
/* afgrøderne på marken sorteret efter tid. V3.01 del H: flerårige afgrøder (asparges) er en investering, der høstes
   igen og igen, så de er ikke med i reglen om mønter pr. minut */
function afgroeder() {
  return (KG.CROP_ORDER || []).filter((id) => C[id] && C[id].tid && C[id].udbytte && !C[id].flerAar).sort((a, b) => C[a].tid - C[b].tid).map((id) => {
    const c = C[id], min = c.tid / 60, v = c.udbytte * c.pris;
    return { id, min, n: c.udbytte, p: c.pris, v, prMin: v / min, A: v / Math.sqrt(min) };
  });
}

function vis() {
  const rows = tabel();
  console.log('Forædling (regel: udbytte = input + ' + R.A + ' x kvadratrod(minutter), mindst ' + R.gulv + ' x input)\n');
  console.log(pad('vare', 20) + pad('hus', 10) + lpad('tid', 8) + lpad('input', 7) + lpad('udbytte', 12) + lpad('tillæg', 8) + lpad('A', 6) + lpad('pr. min', 9) + lpad('regel', 7) + '  ');
  rows.forEach((r) => {
    const afv = r.afgr ? '' : Math.abs(r.p - r.regel) / r.regel > 0.25 ? '  <- falder ud' : '';
    console.log(pad(C[r.k].navn, 20) + pad(r.id, 10) + lpad(tidTxt(r.min), 8) + lpad(r.ind, 7) + lpad(r.n + ' x ' + r.p, 12) + lpad(r.till, 8) + lpad(r.A.toFixed(1), 6) + lpad(r.prMin.toFixed(2), 9) + lpad(r.afgr ? '' : r.regel, 7) + (r.afgr ? '  (afgrøde)' : '') + afv);
  });
  const sum = rows.filter((r) => !r.afgr).reduce((s, r) => s + r.till, 0);
  console.log('\nSamlet tillæg for én portion i hvert hus: ' + sum);
  console.log('\nAfgrøder på marken (mønter pr. minut skal falde med længden)\n');
  console.log(pad('vare', 20) + lpad('tid', 8) + lpad('udbytte', 12) + lpad('værdi', 7) + lpad('A', 6) + lpad('pr. min', 9));
  let forrige = Infinity, brud = [];
  afgroeder().forEach((a) => {
    const ok = a.prMin < forrige; if (!ok) brud.push(a.id); forrige = a.prMin;
    console.log(pad(C[a.id].navn, 20) + lpad(tidTxt(a.min), 8) + lpad(a.n + ' x ' + a.p, 12) + lpad(a.v, 7) + lpad(a.A.toFixed(1), 6) + lpad(a.prMin.toFixed(2), 9) + (ok ? '' : '  <- mere pr. minut end den kortere før'));
  });
  if (brud.length) console.log('\nBryder mønstret: ' + brud.join(', '));
}

if (require.main === module) vis();
module.exports = { tabel, afgroeder };
