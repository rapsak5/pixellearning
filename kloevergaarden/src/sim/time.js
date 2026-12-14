/* ============================================================
   KLØVERGÅRDEN · sim/time.js
   Tid som tidsstempler. tick(tilstand, nu) flytter tilstanden frem
   til "nu" og tegner intet. Kan køres i Node (se tools/test_sim.cjs).
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  /* fast tilfældighed: samme frø giver samme forløb */
  SIM.rand = function (st) {
    st.seed = (st.seed + 0x6D2B79F5) >>> 0;
    var t = st.seed;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  SIM.inTut = function (st) { return st.tut < KG.STATE.TUT_DONE; };
  /* væksttid i millisekunder. I øvebanen bruges sekunder i stedet for minutter */
  SIM.dur = function (st, cropId, sortId) {
    var c = KG.CROPS[cropId], so = KG.SORT[sortId];
    return SIM.inTut(st) ? c.oeve * 1000 : Math.round(c.tid * (so && so.tid || 1)) * 1000;
  };

  function shift(st, ms, ur) {
    st.plots.forEach(function (p) { if (p.crop) { p.sownAt += ms; p.readyAt += ms; if (p.lusAt) p.lusAt += ms; } });
    st.strips.forEach(function (s) { if (s.endAt) { s.sownAt += ms; s.bloomAt += ms; s.endAt += ms; } });
    (st.trees || []).concat(st.buske || []).forEach(function (t) { if (t.sort) { t.plantet += ms; t.readyAt += ms; } });
    for (var d in st.dyr || {}) { var f = st.dyr[d]; if (f.readyAt) { f.fedAt += ms; f.readyAt += ms; } }
    if (st.ved) { st.ved.log += ms; st.ved.hotel += ms; }
    /* byggeri og forædling går videre, mens man er væk (man skal kunne komme igen næste dag).
       Kun hvis uret er stillet tilbage, flyttes de med */
    if (ur) {
      for (var b in st.byg || {}) if (st.byg[b].doneAt) st.byg[b].doneAt += ms;
      for (var q in st.prod || {}) { var p = st.prod[q]; if (p.readyAt) { p.startAt += ms; p.readyAt += ms; } }
      for (var qx in st.prodX || {}) st.prodX[qx].forEach(function (p) { if (p.readyAt) { p.startAt += ms; p.readyAt += ms; } });
      ((st.butik && st.butik.hylder) || []).forEach(function (h) { if (h.next) h.next += ms; });
    }
  }

  /* Flyt tilstanden frem til nu. Returnerer en liste af det, der skete. */
  SIM.tick = function (st, now) {
    var R = KG.REGLER, ev = [];
    var gap = now - st.last;
    if (gap < 0) { shift(st, gap, true); gap = 0; }                       // uret er stillet tilbage: lad intet gå tabt
    var max = R.vaekMax * 1000;
    if (gap > max) { shift(st, gap - max); ev.push({ type: 'vaek', timer: gap / 3600000 }); }   // højst 8 timers produktion venter
    st.last = now;
    st.plots.forEach(function (p) {
      if (p.crop && p.lusAt && !p.sick && now >= p.lusAt) {
        /* bladlus kommer kun, mens man spiller: aldrig i en afgrøde, der er klar, og aldrig mens man var væk */
        if (gap > KG.REGLER.lusVaek * 1000 || now >= p.readyAt) { p.lusAt = 0; return; }
        p.sick = true; st.stat.lus++; ev.push({ type: 'lus', plot: p.id });
      }
    });
    st.strips.forEach(function (s) {
      if (s.endAt && now >= s.endAt && SIM.stripBlade(st, s, now) === 0) {
        s.sownAt = s.bloomAt = s.endAt = 0; s.taget = 0; ev.push({ type: 'visnet', strip: s.id });
      }
    });
    if (SIM.bygTjek) ev = ev.concat(SIM.bygTjek(st, now));
    if (SIM.plageTick) ev = ev.concat(SIM.plageTick(st, now, gap));
    if (SIM.vejrTick) ev = ev.concat(SIM.vejrTick(st, now, gap));
    if (SIM.raevTick) ev = ev.concat(SIM.raevTick(st, now, gap));
    if (SIM.haenderTick) ev = ev.concat(SIM.haenderTick(st, now, gap));   // V3.01
    return ev;
  };

  /* Hvad ser man på en mark lige nu? stage 0 til 3 som i KG.ART crop */
  SIM.plotView = function (st, p, now) {
    if (!p.crop) return { crop: null, ready: false, left: 0, frac: 0, stage: 0 };
    var tot = Math.max(1, p.readyAt - p.sownAt), frac = Math.max(0, Math.min(1, (now - p.sownAt) / tot));
    var ready = now >= p.readyAt;
    return { crop: p.crop, ready: ready, left: Math.max(0, p.readyAt - now), frac: frac,
      stage: ready ? 3 : frac < 0.12 ? 0 : frac < 0.5 ? 1 : 2, sick: p.sick };
  };
  SIM.stripView = function (st, s, now) {
    if (!s.endAt) return { on: false, bloom: false, left: 0, blade: 0, stage: 0, frac: 0 };
    var bloom = now >= s.bloomAt, tot = Math.max(1, s.bloomAt - s.sownAt), frac = Math.max(0, Math.min(1, (now - s.sownAt) / tot));
    return { on: true, bloom: bloom, left: Math.max(0, s.bloomAt - now), blade: SIM.stripBlade(st, s, now), frac: frac,
      stage: bloom ? 3 : frac < 0.12 ? 0 : frac < 0.5 ? 1 : 2, slut: Math.max(0, s.endAt - now) };
  };
  /* kløverblade, der venter på striben: ét når den springer ud, og ét for hver bladHver sekunder. Højst bladMax venter */
  SIM.stripBlade = function (st, s, now) {
    if (!s.endAt || now < s.bloomAt) return 0;
    var R = KG.REGLER, t = Math.min(now, s.endAt);
    var made = 1 + Math.floor((t - s.bloomAt) / (R.bladHver * 1000));
    return Math.max(0, Math.min(R.bladMax, made - s.taget));
  };
  /* ur som tekst: 2:40 eller 1 t 05 */
  SIM.clock = function (ms) {
    var s = Math.ceil(ms / 1000);
    if (s >= 3600) { var h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60); return h + ' t ' + (m < 10 ? '0' : '') + m; }
    var mm = Math.floor(s / 60), ss = s % 60; return mm + ':' + (ss < 10 ? '0' : '') + ss;
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
