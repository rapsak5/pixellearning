/* ============================================================
   KLØVERGÅRDEN · sim/rules.js
   Reglerne: så, høst, sælg, køb. Ren logik uden tegning.
   Alle funktioner får tilstanden og "nu" og svarer {ok, ...}.

   Sædskifte: samme afgrøde igen trækker jorden ned. Træt jord halverer høsten.
   Kløver:    løfter jorden og giver 25 % ekstra på næste afgrøde.
   Kompost:   løfter jorden.
   Blomster:  en stribe i blomst inden for to felter halverer risikoen
              for bladlus og giver kløverblade.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var clamp = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
  var has = function (st, id) { return st.ejer.indexOf(id) >= 0; };
  SIM.has = has;

  /* ---------- marker ---------- */
  SIM.canSow = function (st, plotId, cropId) {
    var p = st.plots[plotId], c = KG.CROPS[cropId];
    if (!p || !c || c.sted !== 'mark') return { ok: false, why: 'ukendt' };
    if (p.crop) return { ok: false, why: 'optaget' };
    if (!SIM.inTut(st) && st.moenter < c.froe) return { ok: false, why: 'raad' };
    return { ok: true };
  };
  /* hvad sker der med jorden, hvis man sår cropId her? Bruges af menuen til at vise en advarsel */
  SIM.soilAfterSow = function (st, plotId, cropId) {
    var R = KG.REGLER, p = st.plots[plotId];
    if (cropId === 'kloever') return p.soil;
    return clamp(p.soil - (p.last === cropId ? R.samme : R.skifte), R.jordMin, 1);
  };
  SIM.sow = function (st, plotId, cropId, now) {
    var chk = SIM.canSow(st, plotId, cropId); if (!chk.ok) return chk;
    var R = KG.REGLER, p = st.plots[plotId], c = KG.CROPS[cropId];
    var same = p.last === cropId && cropId !== 'kloever';
    st.moenter -= Math.min(st.moenter, c.froe);          // i øvebanen giver Otto frøene, hvis pungen er tom
    p.soil = SIM.soilAfterSow(st, plotId, cropId);
    p.crop = cropId; p.sownAt = now; p.readyAt = now + SIM.dur(st, cropId);
    p.bonus = !!p.boost && cropId !== 'kloever'; if (cropId !== 'kloever') p.boost = false;
    p.traet = p.soil < R.traet;
    p.sick = false; p.lusAt = 0;
    if (SIM.rollLus) SIM.rollLus(st, p, now);
    return { ok: true, same: same, traet: p.traet, bonus: p.bonus, soil: p.soil };
  };
  /* forventet udbytte for det, der står på marken lige nu */
  SIM.yieldOf = function (st, p) {
    var R = KG.REGLER, c = KG.CROPS[p.crop], m = 1;
    if (p.bonus) m *= R.kloeverBonus;
    if (p.traet) m *= R.traetHoest;
    if (p.sick) m *= R.lusHoest;
    return Math.max(1, Math.round(c.udbytte * m));
  };
  SIM.harvest = function (st, plotId, now) {
    var p = st.plots[plotId]; if (!p || !p.crop) return { ok: false, why: 'tom' };
    if (now < p.readyAt) return { ok: false, why: 'vokser' };
    var R = KG.REGLER, id = p.crop, n = SIM.yieldOf(st, p);
    var res = { ok: true, crop: id, n: n, normal: KG.CROPS[id].udbytte, bonus: p.bonus, traet: p.traet, sick: p.sick, kompost: false };
    st.lager[id] = (st.lager[id] || 0) + n;
    st.stat.hoest++;
    if (id === 'kloever') { p.soil = clamp(p.soil + R.kloeverJord, R.jordMin, 1); p.boost = true; }
    p.last = id; p.crop = null; p.sownAt = p.readyAt = 0; p.bonus = p.traet = p.sick = false; p.lusAt = 0;
    if (has(st, 'kompost')) {
      st.kompostTael++;
      if (st.kompostTael >= R.kompostHver) { st.kompostTael = 0; if (st.kompost < R.kompostMax) { st.kompost++; res.kompost = true; } }
    }
    res.soil = p.soil;
    return res;
  };
  SIM.compost = function (st, plotId) {
    var R = KG.REGLER, p = st.plots[plotId];
    if (!p || !has(st, 'kompost') || st.kompost < 1) return { ok: false, why: 'ingen' };
    if (p.soil >= 1) return { ok: false, why: 'fuld' };
    st.kompost--; p.soil = clamp(p.soil + R.kompostJord, R.jordMin, 1);
    if (p.crop && p.traet && p.soil >= R.traet) p.traet = false;
    return { ok: true, soil: p.soil };
  };

  /* ---------- blomsterstriber ---------- */
  SIM.stripOpen = function (st, stripId) { var d = KG.FIELD.strips[stripId]; return !!d && (!d.shop || has(st, d.shop)); };
  SIM.sowStrip = function (st, stripId, now) {
    var s = st.strips[stripId], c = KG.CROPS.blomst, R = KG.REGLER;
    if (!s || !SIM.stripOpen(st, stripId)) return { ok: false, why: 'laast' };
    if (s.endAt) return { ok: false, why: 'optaget' };
    if (!SIM.inTut(st) && st.moenter < c.froe) return { ok: false, why: 'raad' };
    st.moenter -= Math.min(st.moenter, c.froe);
    s.sownAt = now; s.bloomAt = now + SIM.dur(st, 'blomst'); s.endAt = s.bloomAt + R.blomstTid * 1000; s.taget = 0;
    st.m2 += R.stribeM2;
    return { ok: true, m2: R.stribeM2 };
  };
  SIM.claimStrip = function (st, stripId, now) {
    var s = st.strips[stripId]; if (!s) return { ok: false };
    var n = SIM.stripBlade(st, s, now); if (n < 1) return { ok: false, why: 'ingen' };
    var R = KG.REGLER, t = Math.min(now, s.endAt);
    s.taget = 1 + Math.floor((t - s.bloomAt) / (R.bladHver * 1000));
    st.blade += n;
    return { ok: true, n: n };
  };
  /* står der en stribe i blomst inden for to felter af marken? */
  SIM.blomsterNaer = function (st, plotId, now) {
    var F = KG.FIELD, a = F.plots[plotId], R = KG.REGLER;
    for (var i = 0; i < st.strips.length; i++) {
      var s = st.strips[i], b = F.strips[i];
      if (!s.endAt || now < s.bloomAt || now >= s.endAt) continue;
      var dx = Math.max(0, b.gx - (a.gx + a.w), a.gx - (b.gx + b.w));
      var dy = Math.max(0, b.gy - (a.gy + a.d), a.gy - (b.gy + b.d));
      if (Math.max(dx, dy) <= R.blomstAfstand) return true;
    }
    return false;
  };

  /* ---------- gårdbutikken: sælg lageret ---------- */
  SIM.stockValue = function (st) { var v = 0; for (var k in st.lager) v += st.lager[k] * KG.CROPS[k].pris; return v; };
  SIM.stockCount = function (st) { var n = 0; for (var k in st.lager) n += st.lager[k]; return n; };
  SIM.sell = function (st, only) {
    var v = 0, n = 0;
    for (var k in st.lager) { if (only && k !== only) continue; v += st.lager[k] * KG.CROPS[k].pris; n += st.lager[k]; delete st.lager[k]; }
    st.moenter += v; st.stat.solgt += n; st.stat.tjent += v;
    return { ok: n > 0, moenter: v, n: n };
  };

  /* ---------- butik og områder ---------- */
  SIM.afford = function (st, pris) { return st.moenter >= (pris.moenter || 0) && st.blade >= (pris.blade || 0); };
  function pay(st, pris) { st.moenter -= pris.moenter || 0; st.blade -= pris.blade || 0; }
  SIM.buy = function (st, itemId) {
    var it = KG.ITEM[itemId]; if (!it) return { ok: false, why: 'ukendt' };
    if (has(st, itemId)) return { ok: false, why: 'ejer' };
    if (!SIM.afford(st, it.pris)) return { ok: false, why: 'raad' };
    pay(st, it.pris); st.ejer.push(itemId);
    if (itemId === 'kompost') st.kompost = 1;          // den første skovlfuld følger med
    return { ok: true, item: it };
  };
  SIM.buyArea = function (st, areaId) {
    var a = KG.AREA[areaId]; if (!a || a.aaben) return { ok: false, why: 'ukendt' };
    if (st.omraader[areaId]) return { ok: false, why: 'ejer' };
    if (a.senere) return { ok: false, why: 'senere' };
    if (!SIM.afford(st, a.pris)) return { ok: false, why: 'raad' };
    pay(st, a.pris); st.omraader[areaId] = true;
    return { ok: true, area: a };
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
