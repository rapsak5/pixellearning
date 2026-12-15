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
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };
  SIM.tael = tael;
  SIM.cropOpen = function (st, cropId) { return st.afgr.indexOf(cropId) >= 0 || SIM.drivhusAfgr(st, cropId); };
  /* v0.28: tomater og jordbær låses op, når drivhuset er renoveret */
  SIM.drivhusAfgr = function (st, cropId) { var B = KG.BYG && KG.BYG.drivhus; return !!(B && B.afgroeder.indexOf(cropId) >= 0 && st.byg && st.byg.drivhus && st.byg.drivhus.lvl > 0); };

  /* ---------- erfaring og niveauer ---------- */
  SIM.xpFor = function (L) { var T = KG.NIVEAU_XP; return L <= T.length ? T[L - 1] : T[T.length - 1] + (L - T.length) * KG.NIVEAU_STEP; };
  SIM.niveauInfo = function (st) { var a = SIM.xpFor(st.niveau), b = SIM.xpFor(st.niveau + 1); return { niveau: st.niveau, xp: st.xp, fra: a, til: b, frac: Math.max(0, Math.min(1, (st.xp - a) / Math.max(1, b - a))) }; };
  SIM.maxMarker = function (st) { var m = KG.FIELD.start; for (var L = 1; L <= st.niveau; L++) if (KG.NIVEAU[L] && KG.NIVEAU[L].marker) m = KG.NIVEAU[L].marker; return m; };
  /* på hvilket niveau låses en afgrøde, et område eller den næste mark op? */
  SIM.niveauFor = function (key, val) { for (var L = 1; L < 99; L++) { var n = KG.NIVEAU[L]; if (!n) { if (L > 40) break; continue; } if (key === 'marker' ? n.marker >= val : n[key] === val) return L; } return 0; };
  SIM.cropUnlock = function (st, cropId) { var L = SIM.niveauFor('afgroede', cropId); return L ? { niveau: L, om: Math.max(0, L - st.niveau) } : null; };
  /* læg erfaring til. Nye niveauer lægges i st._nye, så skærmen kan vise dem (gemmes ikke) */
  SIM.addXP = function (st, n) {
    if (!n || SIM.inTut(st)) return 0;
    st.xp += n; var ups = 0;
    while (st.xp >= SIM.xpFor(st.niveau + 1)) {
      st.niveau++; ups++;
      var u = KG.NIVEAU[st.niveau] || {};
      if (u.afgroede && st.afgr.indexOf(u.afgroede) < 0) st.afgr.push(u.afgroede);
      st.blade += 1;
      (st._nye = st._nye || []).push(st.niveau);
    }
    return ups;
  };
  /* sorter: den valgte sort for en afgrøde, prisen på frø og varen, som høsten bliver til */
  SIM.valgtSort = function (st, cropId) { var L = KG.SORTER[cropId]; if (!L) return null; var id = st.valg[cropId]; return KG.SORT[id] && KG.SORT[id].crop === cropId ? KG.SORT[id] : L[0]; };
  SIM.froeOf = function (cropId, sort) { return Math.round(KG.CROPS[cropId].froe * (sort && sort.froe || 1)); };
  SIM.vareOf = function (cropId, sort) { return sort && sort.vare ? sort.vare : cropId; };
  SIM.vaelgSort = function (st, cropId, dir) {
    var L = KG.SORTER[cropId]; if (!L) return null;
    var i = L.indexOf(SIM.valgtSort(st, cropId)); i = (i + (dir || 1) + L.length) % L.length; st.valg[cropId] = L[i].id; return L[i];
  };
  /* mangfoldighed: hvor mange forskellige sorter vokser på marken lige nu */
  SIM.mangfold = function (st) { var s = {}; st.plots.forEach(function (p) { if (p.open && p.crop) s[p.sort || p.crop] = 1; }); return Object.keys(s).length; };
  SIM.mangfoldFaktor = function (st) { var R = KG.REGLER; return Math.max(R.mangfoldMin, 1 - R.mangfold * Math.max(0, SIM.mangfold(st) - 1)); };
  /* første høst af en sort giver kløverblade (ikke i øvebanen) */
  SIM.nySort = function (st, id) { if (SIM.inTut(st) || st.sorter[id]) return 0; st.sorter[id] = 1; st.blade += KG.REGLER.nySort; return KG.REGLER.nySort; };
  /* v0.13: hvede, kløver og kartofler kan sås med egen høst fra laden (saeg = antal pr. mark).
     Ellers købes såsæd, og det er dyrt */
  SIM.saaVare = function (st, cropId) { return SIM.vareOf(cropId, SIM.valgtSort(st, cropId)); };
  SIM.saaFraLade = function (st, cropId) {
    var c = KG.CROPS[cropId]; if (SIM.inTut(st) || !c || !c.saeg) return false;
    return ((st.lager || {})[SIM.saaVare(st, cropId)] || 0) >= c.saeg;
  };
  /* v0.28: de afgrøder, der før kun kunne købes som frø, koster det samme som før, selv om de nu også kan gemmes (koebX 1) */
  SIM.koebX = function (c) { return c.koebX != null ? c.koebX : KG.REGLER.froeKoeb; };
  SIM.saaPris = function (st, cropId) {
    var c = KG.CROPS[cropId], p = SIM.froeOf(cropId, SIM.valgtSort(st, cropId));
    return SIM.inTut(st) || !c.saeg ? p : Math.round(p * SIM.koebX(c));
  };
  SIM.canSow = function (st, plotId, cropId) {
    var p = st.plots[plotId], c = KG.CROPS[cropId];
    if (!p || !c || c.sted !== 'mark') return { ok: false, why: 'ukendt' };
    if (!p.open) return { ok: false, why: 'laast' };
    if (!SIM.inTut(st) && !SIM.cropOpen(st, cropId)) return { ok: false, why: 'afgroede' };
    if (p.crop) return { ok: false, why: 'optaget' };
    if (!SIM.inTut(st) && !SIM.saaFraLade(st, cropId) && st.moenter < SIM.saaPris(st, cropId)) return { ok: false, why: 'raad' };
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
    var R = KG.REGLER, p = st.plots[plotId], sort = SIM.valgtSort(st, cropId);
    var same = p.last === cropId && cropId !== 'kloever';
    var egen = SIM.saaFraLade(st, cropId);
    if (egen) { var sv = SIM.saaVare(st, cropId); st.lager[sv] -= KG.CROPS[cropId].saeg; if (st.lager[sv] <= 0) delete st.lager[sv]; }
    else st.moenter -= Math.min(st.moenter, SIM.saaPris(st, cropId));          // i øvebanen giver Otto frøene, hvis pungen er tom
    p.soil = SIM.soilAfterSow(st, plotId, cropId);
    p.crop = cropId; p.sort = sort.id; p.sownAt = now; p.readyAt = now + SIM.dur(st, cropId, sort.id); p.gen = 0;
    p.bonus = !!p.boost && cropId !== 'kloever'; if (cropId !== 'kloever') p.boost = false;
    p.traet = p.soil < R.traet;
    p.sick = false; p.mh = false; p.lusAt = 0; p.vejr = 0;
    if (SIM.rollLus) SIM.rollLus(st, p, now);
    tael(st, 'saa_' + cropId);
    return { ok: true, same: same, traet: p.traet, bonus: p.bonus, soil: p.soil, egen: egen };
  };
  /* forventet udbytte for det, der står på marken lige nu */
  /* jordbær: bier fra bistadet eller en stribe i blomst tæt på giver fuld høst */
  SIM.bestoevet = function (st, plotId, now) { return has(st, 'bistade') || SIM.blomsterNaer(st, plotId, now); };
  SIM.yieldOf = function (st, p, now) {
    var R = KG.REGLER, c = KG.CROPS[p.crop], so = KG.SORT[p.sort], m = so && so.udbytte || 1;
    var t = now == null ? st.last : now;
    if (so && so.jul && new Date(t).getMonth() === 11) m *= so.jul;
    if (p.bonus) m *= R.kloeverBonus;
    if (p.traet) m *= R.traetHoest;
    if (p.sick) m *= R.lusHoest;
    if (p.mh) m *= R.mariehoensBonus;
    if (p.plage && KG.PLAGE_R) m *= KG.PLAGE_R.tab;   // en plage uden kur tog høsten (v0.21)
    if (p.vejr && KG.VEJR_R) m *= p.vejr === 2 ? KG.VEJR_R.bonus : KG.VEJR_R.tab;   // vejret (v0.25)
    if (p.top) m *= p.top;   // v0.26: toppen fjernet for skimmel: høsten er mindre, men reddet
    if (c.bestoev && !SIM.bestoevet(st, p.id, t)) m *= R.bestoevUden;
    if (SIM.markFaktor) m *= SIM.markFaktor(st, p.crop, t);
    return Math.max(1, Math.round(c.udbytte * m));
  };
  SIM.harvest = function (st, plotId, now) {
    var p = st.plots[plotId]; if (!p || !p.crop) return { ok: false, why: 'tom' };
    if (now < p.readyAt) return { ok: false, why: 'vokser' };
    var R = KG.REGLER, id = p.crop, so = KG.SORT[p.sort] || KG.SORTER[id][0], n = SIM.yieldOf(st, p, now), vare = SIM.vareOf(id, so);
    if (SIM.kanGemme && !SIM.kanGemme(st, vare, n)) return SIM.ikkePlads(st, vare, n);
    var res = { ok: true, crop: id, vare: vare, sort: so.id, n: n, normal: KG.CROPS[id].udbytte, bonus: p.bonus, traet: p.traet, sick: p.sick, kompost: false,
      uBier: !!KG.CROPS[id].bestoev && !SIM.bestoevet(st, plotId, now) };
    res.moenter = SIM.earn(st, vare, n);
    st.stat.hoest++; tael(st, 'hoest_' + id, n);
    if (id === 'kloever') { p.soil = clamp(p.soil + R.kloeverJord * (so.jord || 1), R.jordMin, 1); p.boost = true; }
    res.nySort = SIM.nySort(st, so.id);
    /* V3.01 del A: flerårige afgrøder (asparges) bliver stående og gror igen. Efter C.hoester høster er bedet gammelt */
    var C = KG.CROPS[id];
    if (C.flerAar) {
      p.gen = (p.gen || 0) + 1; res.gen = p.gen; res.flerAar = true;
      if (p.gen < (C.hoester || 99) || SIM.inTut(st)) {
        p.sownAt = now; p.readyAt = now + SIM.igenDur(st, id); p.bonus = p.sick = p.mh = false; p.lusAt = 0; p.plage = 0; p.vejr = 0; p.top = 0;
        p.traet = p.soil < R.traet; res.igen = true;
        if (SIM.rollLus) SIM.rollLus(st, p, now);
      } else res.gammelt = true;
    }
    if (!res.igen) { p.last = id; p.crop = null; p.sort = null; p.sownAt = p.readyAt = 0; p.bonus = p.traet = p.sick = p.mh = false; p.lusAt = 0; p.plage = 0; p.vejr = 0; p.top = 0; p.gen = 0; }
    if (has(st, 'kompost')) {
      st.kompostTael++;
      if (st.kompostTael >= R.kompostHver) { st.kompostTael = 0; if (st.kompost < R.kompostMax) { st.kompost++; res.kompost = true; } }
    }
    res.soil = p.soil;
    return res;
  };
  /* V3.01 del A: tid mellem høsterne for en flerårig afgrøde, og grav den op igen (så kan marken sås med noget andet) */
  SIM.igenDur = function (st, cropId) { var c = KG.CROPS[cropId]; return SIM.inTut(st) ? c.oeve * 1000 : (c.igen || c.tid) * 1000; };
  SIM.flerAar = function (cropId) { return !!(KG.CROPS[cropId] && KG.CROPS[cropId].flerAar); };
  SIM.graveOp = function (st, plotId) {
    var p = st.plots[plotId]; if (!p || !p.crop || !SIM.flerAar(p.crop)) return { ok: false, why: 'ikke' };
    var id = p.crop; p.last = id; p.crop = null; p.sort = null; p.sownAt = p.readyAt = 0; p.bonus = p.traet = p.sick = p.mh = false; p.lusAt = 0; p.plage = 0; p.vejr = 0; p.top = 0; p.gen = 0;
    tael(st, 'graveop_' + id); return { ok: true, crop: id };
  };
  SIM.compost = function (st, plotId) {
    var R = KG.REGLER, p = st.plots[plotId];
    if (!p || !p.open || st.kompost < 1) return { ok: false, why: 'ingen' };
    if (p.soil >= 1) return { ok: false, why: 'fuld' };
    st.kompost--; p.soil = clamp(p.soil + R.kompostJord, R.jordMin, 1);
    if (p.crop && p.traet && p.soil >= R.traet) p.traet = false;
    return { ok: true, soil: p.soil };
  };

  /* ---------- blomsterstriber ---------- */
  SIM.stripOpen = function (st, stripId) { var s = st.strips[stripId]; return !!s && !!s.open; };
  SIM.sowStrip = function (st, stripId, now) {
    var s = st.strips[stripId], c = KG.CROPS.blomst, R = KG.REGLER;
    if (!s || !SIM.stripOpen(st, stripId)) return { ok: false, why: 'laast' };
    if (s.endAt) return { ok: false, why: 'optaget' };
    if (!SIM.inTut(st) && st.moenter < c.froe) return { ok: false, why: 'raad' };
    st.moenter -= Math.min(st.moenter, c.froe);
    s.sownAt = now; s.bloomAt = now + SIM.dur(st, 'blomst'); s.endAt = s.bloomAt + R.blomstTid * 1000; s.taget = 0;
    st.m2 += R.stribeM2; tael(st, 'saa_blomst');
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
      var bx = b.vgx != null ? b.vgx : b.gx, bw = b.vw != null ? b.vw : b.w;   // v0.29: striben er lille, men virker langs hele gangen
      var dx = Math.max(0, bx - (a.gx + a.w), a.gx - (bx + bw));
      var dy = Math.max(0, b.gy - (a.gy + a.d), a.gy - (b.gy + b.d));
      if (Math.max(dx, dy) <= R.blomstAfstand) return true;
    }
    return false;
  };

  /* ---------- salg direkte: alt sælges i samme øjeblik, det høstes (Kaspers beslutning 1/12) ---------- */
  SIM.earn = function (st, vare, n) {
    var v = n * KG.CROPS[vare].pris;
    st.moenter += v; st.stat.solgt += n; st.stat.tjent += v;
    if (SIM.bestFyld) SIM.bestFyld(st, vare, n);
    return v;
  };

  /* ---------- flere marker og striber ---------- */
  SIM.openPlots = function (st) { var n = 0; st.plots.forEach(function (p) { if (p.open) n++; }); return n; };
  SIM.plotPrice = function (st) { var i = SIM.openPlots(st) - KG.FIELD.start; return KG.REGLER.markPris[i] || null; };
  /* næste mark kræver et niveau: 0 = den kan købes nu */
  SIM.plotNiveau = function (st) { var n = SIM.openPlots(st); return n < SIM.maxMarker(st) ? 0 : SIM.niveauFor('marker', n + 1); };
  SIM.buyPlot = function (st, plotId) {
    var p = st.plots[plotId]; if (!p) return { ok: false, why: 'ukendt' };
    if (p.open) return { ok: false, why: 'ejer' };
    var pris = SIM.plotPrice(st); if (!pris) return { ok: false, why: 'ukendt' };
    if (SIM.plotNiveau(st)) return { ok: false, why: 'niveau', niveau: SIM.plotNiveau(st) };
    if (!SIM.afford(st, pris)) return { ok: false, why: 'raad' };
    pay(st, pris); p.open = true; p.soil = KG.REGLER.jordStart;
    return { ok: true, n: SIM.openPlots(st) };
  };
  SIM.stripPrice = function (st, stripId) { return KG.REGLER.stribePris[stripId] || null; };
  SIM.buyStrip = function (st, stripId) {
    var s = st.strips[stripId], pris = SIM.stripPrice(st, stripId); if (!s || !pris) return { ok: false, why: 'ukendt' };
    if (s.open) return { ok: false, why: 'ejer' };
    if (!SIM.afford(st, pris)) return { ok: false, why: 'raad' };
    pay(st, pris); s.open = true;
    return { ok: true };
  };

  /* ---------- butik og områder ---------- */
  SIM.afford = function (st, pris) { return st.moenter >= (pris.moenter || 0) && st.blade >= (pris.blade || 0); };
  function pay(st, pris) { st.moenter -= pris.moenter || 0; st.blade -= pris.blade || 0; }
  SIM.pay = pay;
  SIM.buy = function (st, itemId) {
    var it = KG.ITEM[itemId]; if (!it) return { ok: false, why: 'ukendt' };
    if (it.type !== 'power' && has(st, itemId)) return { ok: false, why: 'ejer' };
    if (!SIM.afford(st, it.pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, it.pris);   // V3.03: SIM.pay, så materialerne også trækkes (pynt og insekthotel kan koste halm, træ og sten)
    if (it.type === 'power') { st.power[itemId] = (st.power[itemId] || 0) + 1; return { ok: true, item: it, power: true }; }
    st.ejer.push(itemId);
    if (itemId === 'kompost') st.kompost = Math.max(st.kompost, 1);          // den første skovlfuld følger med
    if (itemId === 'hotel') st.ved.hotel = st.last;
    if (itemId === 'bistade') st.ved.honning = st.last;   // v0.29b: honningen begynder, når bistadet står der
    if (it.farve) { st.farve = st.farve || {}; st.farve[it.farve.del] = itemId; }   // v0.29: en ny farve males på med det samme
    return { ok: true, item: it };
  };
  /* v0.29: skift farve på stuehuset eller laden til en, man har købt. null giver den oprindelige farve */
  SIM.brugFarve = function (st, del, itemId) {
    st.farve = st.farve || {};
    if (!itemId) { st.farve[del] = ''; return { ok: true }; }
    var it = KG.ITEM[itemId]; if (!it || !it.farve || it.farve.del !== del || !has(st, itemId)) return { ok: false, why: 'ukendt' };
    st.farve[del] = itemId; return { ok: true };
  };
  SIM.buyArea = function (st, areaId) {
    var a = KG.AREA[areaId]; if (!a || a.aaben) return { ok: false, why: 'ukendt' };
    if (st.omraader[areaId]) return { ok: false, why: 'ejer' };
    if (a.senere) return { ok: false, why: 'senere' };
    var nv = SIM.niveauFor('omraade', areaId); if (nv && st.niveau < nv) return { ok: false, why: 'niveau', niveau: nv };
    if (!SIM.afford(st, a.pris)) return { ok: false, why: 'raad' };
    pay(st, a.pris); st.omraader[areaId] = true;
    return { ok: true, area: a };
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
