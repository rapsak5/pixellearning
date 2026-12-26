/* ============================================================
   KLØVERGÅRDEN · sim/udvid.js  (V3.18, Kaspers ønske 26/12 2026)
   Slagterboden: gårdbutikkens nabo med egne hylder til kød, skinker og pølser.
   Reglerne er gårdbutikkens (sim/gaard.js): kunderne køber ét stk. ad gangen, også mens man er væk,
   de betaler halvanden gang ladens pris, og pengene ligger i kassen, til man henter dem.
   Dyrenes valg og de ekstra bistader står i sim/have.js. Varer, huse og tal står i data/udvid.js.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };
  var tag = function (st, vare, n) { st.lager[vare] = (st.lager[vare] || 0) - n; if (st.lager[vare] <= 0) delete st.lager[vare]; };
  var laeg = function (st, vare, n) { if (n > 0) st.lager[vare] = (st.lager[vare] || 0) + n; };
  var S = function (st) { return st.slagter || (st.slagter = { hylder: [], kasse: 0, solgt: 0 }); };

  SIM.sbHylder = function (st, now) { var L = SIM.bygLvl(st, 'slagterbod', now); return L ? KG.BYG.slagterbod.lvl[L - 1].hylder : 0; };
  SIM.sbTjek = function (st, now) {
    var B = S(st), solgt = 0;
    B.hylder.forEach(function (h) {
      while (h.vare && h.n > 0 && h.next && now >= h.next) { h.n--; B.kasse += SIM.butikPris(h.vare, st); B.solgt++; solgt++; h.next += SIM.butikTid(h.vare) * 1000; }
      if (h.vare && h.n <= 0) { h.vare = null; h.n = 0; h.next = 0; }
    });
    return solgt;
  };
  SIM.sbHylde = function (st, i) { var a = S(st).hylder; while (a.length <= i) a.push({ vare: null, n: 0, next: 0 }); return a[i]; };
  SIM.sbView = function (st, now) {
    SIM.sbTjek(st, now);
    var n = SIM.sbHylder(st, now), out = [];
    for (var i = 0; i < n; i++) {
      var h = SIM.sbHylde(st, i), v = { i: i, vare: h.vare, n: h.n };
      if (h.vare) { var T = SIM.butikTid(h.vare) * 1000; v.left = Math.max(0, h.next - now); v.frac = Math.max(0, Math.min(1, 1 - v.left / T)); v.helt = v.left + (h.n - 1) * T; }
      out.push(v);
    }
    return { hylder: out, kasse: S(st).kasse, tomme: out.filter(function (q) { return !q.vare; }).length };
  };
  SIM.sbKan = function (st) { return KG.SLAGTER_VARER.filter(function (k) { return KG.CROPS[k] && SIM.har(st, k) > 0; }); };
  SIM.sbStil = function (st, i, vare, n, now) {
    if (i >= SIM.sbHylder(st, now)) return { ok: false, why: 'ingen_hylde' };
    if (KG.SLAGTER_VARER.indexOf(vare) < 0 || !KG.CROPS[vare]) return { ok: false, why: 'ukendt' };
    SIM.sbTjek(st, now);
    var h = SIM.sbHylde(st, i); if (h.vare && h.vare !== vare) return { ok: false, why: 'optaget' };
    var P = SIM.hyldePlads(vare); n = Math.min(n == null ? P : n, P - h.n, SIM.har(st, vare)); if (n <= 0) return { ok: false, why: SIM.har(st, vare) ? 'fuld' : 'tom' };
    tag(st, vare, n);
    if (!h.vare) { h.vare = vare; h.next = now + SIM.butikTid(vare) * 1000; }
    h.n += n; tael(st, 'slagter_stil', n);
    return { ok: true, n: n, vare: vare };
  };
  SIM.sbTom = function (st, i, now) {
    SIM.sbTjek(st, now);
    var h = SIM.sbHylde(st, i); if (!h.vare) return { ok: false };
    var v = h.vare, n = h.n; laeg(st, v, n); h.vare = null; h.n = 0; h.next = 0;
    return { ok: true, vare: v, n: n };
  };
  SIM.sbKasse = function (st, now) {
    SIM.sbTjek(st, now);
    var B = S(st), m = B.kasse; if (!m) return { ok: false, why: 'tom' };
    st.moenter += m; st.stat.tjent += m; B.kasse = 0; tael(st, 'slagter_kasse');
    var r = { ok: true, moenter: m };
    if (KG.XP && KG.XP.hent && SIM.addXP) { r.xp = KG.XP.hent; r.nyt = SIM.addXP(st, r.xp); }
    return r;
  };
  /* de to butikker med samme greb, så vinduet kan tegne dem begge (screens/lag.js) */
  SIM.BUTIK = {
    gaard: { byg: 'gaardbutik', view: function (st, now) { return SIM.butikView(st, now); }, kan: function (st) { return SIM.butikKan(st); }, stil: function (st, i, v, n, now) { return SIM.butikStil(st, i, v, n, now); },
      tom: function (st, i, now) { return SIM.butikTom(st, i, now); }, kasse: function (st, now) { return SIM.butikKasse(st, now); }, hylder: function (st, now) { return SIM.hylder(st, now); } },
    slagter: { byg: 'slagterbod', view: SIM.sbView, kan: SIM.sbKan, stil: SIM.sbStil, tom: SIM.sbTom, kasse: SIM.sbKasse, hylder: SIM.sbHylder }
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
