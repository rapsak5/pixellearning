/* ============================================================
   KLØVERGÅRDEN · sim/events.js
   Hændelser med fast frø. Indtil videre bladlus.
   Når der sås (ikke kløver, ikke i øvebanen), slås der én gang med
   terningen. Blomster i nærheden halverer risikoen. Bladlusene dukker
   op et stykke inde i væksten. Mariehøns fra en stribe i blomst spiser
   dem, når man trykker. Ellers halveres høsten.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  SIM.lusRisiko = function (st, plotId, now) {
    var R = KG.REGLER, p = st.plots[plotId], c = p && KG.CROPS[p.crop], base = c && c.lus != null ? c.lus : R.lusRisiko;
    return base * (SIM.blomsterNaer(st, plotId, now) ? R.lusBlomster : 1) * SIM.mangfoldFaktor(st) * (SIM.lusFaktor ? SIM.lusFaktor(st, now) : 1);
  };
  SIM.rollLus = function (st, p, now) {
    if (SIM.inTut(st) || p.crop === 'kloever') return false;
    var risk = SIM.lusRisiko(st, p.id, now), a = SIM.rand(st), b = SIM.rand(st);
    if (a >= risk) return false;
    p.lusAt = Math.round(p.sownAt + (p.readyAt - p.sownAt) * (0.3 + 0.4 * b));
    return true;
  };
  /* mariehønsene bor i blomsterstriben. Uden blomster i nærheden kommer de ikke */
  /* v0.26: hvor mange mariehøns har gården? Striber i blomst og insekthotellet. På højere niveauer skal der flere til pr. mark */
  SIM.mariehoens = function (st, now) {
    var R = KG.REGLER, n = 0;
    st.strips.forEach(function (s) { if (s.endAt && now >= s.bloomAt && now < s.endAt) n += R.mhStribe; });
    if (st.ejer.indexOf('hotel') >= 0) n += R.mhHotel;
    return n;
  };
  SIM.lusBehov = function (st) { var v = st.niveau || 1; return v >= 8 ? 3 : v >= 5 ? 2 : 1; };
  SIM.canCure = function (st, plotId, now) { var p = st.plots[plotId]; return !!p && p.sick && SIM.mariehoens(st, now) >= SIM.lusBehov(st) && (SIM.blomsterNaer(st, plotId, now) || st.ejer.indexOf('hotel') >= 0); };
  SIM.cure = function (st, plotId, now) {
    var p = st.plots[plotId]; if (!p || !p.sick) return { ok: false, why: 'rask' };
    if (!SIM.canCure(st, plotId, now)) return { ok: false, why: SIM.mariehoens(st, now) < SIM.lusBehov(st) ? 'faa' : 'blomster' };
    p.sick = false; p.mh = true; p.lusAt = 0; st.stat.reddet++;
    return { ok: true };
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
