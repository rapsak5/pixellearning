/* ============================================================
   KLØVERGÅRDEN · state.js
   Spillets tilstand som ét rent objekt (kan laves om til JSON).
   Al tid er tidsstempler i millisekunder (KG.now()). Intet tæller
   ned i baggrunden: tilstanden regnes ud fra "nu", når man kigger.

   KG.STATE.fresh(now)        ny tilstand
   KG.STATE.migrate(obj, now) gammelt eller ukendt gem -> gyldig tilstand
   v3 (v0.4): 16 marker med open, tre striber, træer, dyr, powerups,
   afgrøder der låses op, opgaver og tællere.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM_NV = function (key, val) { for (var L = 1; L < 60; L++) { var n = KG.NIVEAU[L]; if (n && (key === 'marker' ? n.marker >= val : n[key] === val)) return L; } return 1; };
  var VERSION = 3;
  var TUT_DONE = 8;   // tut: 0 ikke startet, 1 til 7 trin i øvebanen, 8 færdig

  function fresh(now) {
    var R = KG.REGLER, F = KG.FIELD;
    return {
      v: VERSION, lagerV12: 1, haveV26: 1,
      navn: '', gaard: '', figur: false, sel: null,
      moenter: R.startMoenter, blade: 0,
      lager: JSON.parse(JSON.stringify(R.lagerStart || {})),
      res: newRes(),
      plots: F.plots.map(function (p) { return newPlot(p.id, p.id < F.start); }),
      strips: F.strips.map(function (s) { return newStrip(s.id, s.id === 0); }),
      trees: KG.ORCHARD.slots.map(function (t) { return newTree(t.id); }),
      buske: KG.ORCHARD.buske.map(function (t) { return newTree(t.id); }),
      valg: {}, sorter: {},
      dyr: newDyr(),
      gem: {},
      byg: newByg(),
      prod: {}, prodX: {},
      port: {}, mest: {},   // V3.01: portioner og mestring i husene
      butik: { hylder: [], kasse: 0, solgt: 0 },
      slagter: { hylder: [], kasse: 0, solgt: 0 }, bistader: 0,   // V3.18: slagterboden og de ekstra bistader
      ved: { log: now, hotel: now, honning: now },
      power: { regnsky: 0, kasse: 0, bog: 0 },
      afgr: KG.CROP_START.slice(),
      xp: 0, niveau: 1,
      dag: { sidst: '', stribe: 0 },
      best: [],
      jul: { aar: 0, aabnet: [] },
      opg: { i: 0, base: 0 },
      tael: {},
      ejer: [],
      omraader: { marken: true, skovkanten: true },
      kort: {},
      sete: {},
      m2: 0,
      tut: 0,
      kompost: 0, kompostTael: 0,
      seed: Math.floor(now % 4294967296),
      last: now,
      mute: false,
      stat: { hoest: 0, solgt: 0, tjent: 0, lus: 0, reddet: 0, plager: 0, plagerLoest: 0, vejr: 0, vejrKlaret: 0, raeve: 0, raeveJaget: 0, raevTog: 0, raevSkraemt: 0, lugget: 0, sneglSamlet: 0, hotelTjek: 0 },
      plage: null, plageNext: 600000, plageSidst: '', forebyg: {},
      vejr: null, vejrNext: null, vejrSidst: '',
      raev: null, raevNext: null,
      haender: { tU: null, tS: null, ukrudt: [], snegle: [], plage: null, hotel: 0, lugget: 0, samlet: 0, spand: 0, hotelTjek: 0, set: {} },   // V3.01: fyldopgaver med hænderne
      farve: { hus: '', lade: '' }
    };
  }
  function newPlot(id, open) {
    return { id: id, open: !!open, soil: KG.REGLER.jordStart, last: null, boost: false,
      crop: null, sort: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false, mh: false, plage: 0, vejr: 0, top: 0, gen: 0 };
  }
  function newStrip(id, open) {
    return { id: id, open: !!open, sownAt: 0, bloomAt: 0, endAt: 0, taget: 0 };
  }
  function newTree(id) { return { id: id, sort: null, plantet: 0, readyAt: 0, gen: 0, plage: 0, syg: false, doed: false, udtjent: false }; }
  function newFlok() { return { n: 0, fedAt: 0, readyAt: 0, plage: 0, gemtTil: 0, v: 0, pv: 0 }; }   // V3.18: v og pv, det flokken giver (0 som altid, 1 kød)
  /* fra start gemmes lidt såsæd af det, der kan sås igen (v0.13) */
  function newRes() { var r = {}; for (var k in KG.CROPS) if (KG.CROPS[k].saeg) r[k] = { saa: (KG.REGLER.resSaa || 0) * KG.CROPS[k].saeg, foder: 0 }; return r; }
  function newDyr() { var d = {}; for (var k in KG.DYR) d[k] = newFlok(); return d; }
  function newByg() { var b = {}; for (var k in KG.BYG || {}) b[k] = { lvl: KG.BYG[k].start || 0, doneAt: 0 }; return b; }
  var num = function (v, d, lo, hi) { v = Number(v); if (!isFinite(v)) v = d; if (lo != null) v = Math.max(lo, v); if (hi != null) v = Math.min(hi, v); return v; };
  var str = function (v, max) { return typeof v === 'string' ? v.replace(/[^A-Za-zÆØÅæøå0-9 ._]/g, '').slice(0, max) : ''; };

  /* v1 var det første udkast med engelske nøgler:
     {v:1, name, farm, look, coins, clover, stock, plots:[{crop,t0,t1,soil,prev}], owned, areas, cards, tutorial:true|false, m2, mute} */
  function fromV1(o) {
    return {
      v: 2, navn: o.name, gaard: o.farm, figur: !!o.name, sel: o.look || null,
      moenter: o.coins, blade: o.clover, lager: o.stock,
      plots: Array.isArray(o.plots) ? o.plots.map(function (p, i) { p = p || {}; return { id: i, soil: p.soil, last: p.prev, crop: p.crop, sownAt: p.t0, readyAt: p.t1 }; }) : [],
      strips: [], ejer: o.owned, omraader: o.areas, kort: o.cards,
      tut: o.tutorial ? TUT_DONE : 0, m2: o.m2, mute: o.mute, last: o.last
    };
  }

  /* v2 havde fire marker, to striber (den anden fra butikken) og tut 7 som færdig */
  function fromV2(o) {
    var done = (o.tut | 0) >= 7;
    o.v = 3;
    o.tut = done ? TUT_DONE : 0;
    if (Array.isArray(o.plots)) o.plots = o.plots.slice(0, 4).map(function (p) { p = p || {}; p.open = true; return p; });
    var own = Array.isArray(o.ejer) ? o.ejer : [];
    if (Array.isArray(o.strips)) o.strips = o.strips.slice(0, 2).map(function (q, i) { q = q || {}; q.open = i === 0 || own.indexOf('stribe2') >= 0; return q; });
    o.afgr = ['kloever', 'korn', 'kartoffel', 'kaal'];
    if (done) { o.omraader = o.omraader || {}; o.omraader.frugthaven = true; }
    return o;
  }

  /* en plads i et hus. V3.01: n (portionen) og tid (sekunder, til mestringen) */
  function slotInd(q, now) {
    var p = { r: q.r | 0, startAt: num(q.startAt, now), readyAt: num(q.readyAt, now) };
    if (q.n > 1) p.n = Math.floor(num(q.n, 1, 1, 99));
    if (q.tid > 0) p.tid = num(q.tid, 0, 0, 86400);
    return p;
  }
  function migrate(o, now) {
    var s = fresh(now);
    if (!o || typeof o !== 'object') return s;
    if ((o.v | 0) <= 1) o = fromV1(o);
    if ((o.v | 0) === 2) o = fromV2(o);
    if ((o.v | 0) > VERSION) return s;            // gem fra en nyere udgave: start forfra hellere end at gætte
    var R = KG.REGLER, CROPS = KG.CROPS, TREES = KG.TREES;
    s.navn = str(o.navn, 12); s.gaard = str(o.gaard, 16); s.figur = !!o.figur && !!s.navn;
    s.sel = o.sel && typeof o.sel === 'object' ? JSON.parse(JSON.stringify(o.sel)) : null;
    s.moenter = Math.floor(num(o.moenter, R.startMoenter, 0, 9999999));
    s.blade = Math.floor(num(o.blade, 0, 0, 999999));
    /* v0.12: laden er tilbage. Varer i laden bliver liggende, og det, der er for meget, sælges */
    if (o.byg && typeof o.byg === 'object') for (var bk in s.byg) {
      var bq = o.byg[bk]; if (!bq || typeof bq !== 'object') continue;
      s.byg[bk].lvl = Math.floor(num(bq.lvl, s.byg[bk].lvl, KG.BYG[bk].start || 0, KG.BYG[bk].lvl.length));
      s.byg[bk].doneAt = s.byg[bk].lvl < KG.BYG[bk].lvl.length ? num(bq.doneAt, 0, 0) : 0;
    }
    if (o.prod && typeof o.prod === 'object') for (var pk in o.prod) {
      var pq = o.prod[pk], B = KG.BYG[pk]; if (!B || !B.opskrift || !pq || typeof pq !== 'object' || !(num(pq.readyAt, 0) > 0) || !B.opskrift[pq.r | 0]) continue;
      s.prod[pk] = slotInd(pq, now);
    }
    /* v0.29: husenes ekstra pladser og gårdbutikkens hylder */
    if (o.prodX && typeof o.prodX === 'object') for (var xk in o.prodX) {
      var XB = KG.BYG[xk], xa = o.prodX[xk]; if (!XB || !XB.opskrift || !Array.isArray(xa)) continue;
      s.prodX[xk] = xa.slice(0, 8).map(function (q) { return q && typeof q === 'object' && num(q.readyAt, 0) > 0 && XB.opskrift[q.r | 0] ? slotInd(q, now) : { r: 0, startAt: 0, readyAt: 0 }; });
    }
    /* V3.01: portioner (st.port) og mestring (st.mest) i husene */
    if (o.port && typeof o.port === 'object') for (var po in o.port) {
      var pv = o.port[po]; if (!KG.BYG[po] || !KG.BYG[po].opskrift || !pv || typeof pv !== 'object' || !KG.PORTION) continue;
      var pl = Math.floor(num(pv.lvl, 0, 0, KG.PORTION.length - 1)), pn = Math.floor(num(pv.n, 1, 1, 99));
      s.port[po] = { lvl: pl, n: KG.PORTION.slice(0, pl + 1).some(function (q) { return q.n === pn; }) ? pn : 1 };
    }
    if (o.mest && typeof o.mest === 'object') for (var mk in o.mest) if (KG.BYG[mk] && KG.BYG[mk].opskrift) { var mv = num(o.mest[mk], 0, 0, 1e9); if (mv > 0) s.mest[mk] = mv; }
    if (o.butik && typeof o.butik === 'object') {
      s.butik.kasse = Math.floor(num(o.butik.kasse, 0, 0, 9999999)); s.butik.solgt = Math.floor(num(o.butik.solgt, 0, 0, 99999999));
      if (Array.isArray(o.butik.hylder)) s.butik.hylder = o.butik.hylder.slice(0, 12).map(function (h) {
        return h && typeof h === 'object' && CROPS[h.vare] && num(h.n, 0) > 0 ? { vare: h.vare, n: Math.floor(num(h.n, 0, 0, 99)), next: num(h.next, now) } : { vare: null, n: 0, next: 0 };
      });
    }
    /* V3.18: slagterboden (som gårdbutikken) og de ekstra bistader */
    if (o.slagter && typeof o.slagter === 'object') {
      s.slagter.kasse = Math.floor(num(o.slagter.kasse, 0, 0, 9999999)); s.slagter.solgt = Math.floor(num(o.slagter.solgt, 0, 0, 99999999));
      if (Array.isArray(o.slagter.hylder)) s.slagter.hylder = o.slagter.hylder.slice(0, 12).map(function (h) {
        return h && typeof h === 'object' && CROPS[h.vare] && num(h.n, 0) > 0 ? { vare: h.vare, n: Math.floor(num(h.n, 0, 0, 99)), next: num(h.next, now) } : { vare: null, n: 0, next: 0 };
      });
    }
    s.bistader = Math.floor(num(o.bistader, 0, 0, KG.BISTADER ? KG.BISTADER.max - 1 : 0));
    if (o.res && typeof o.res === 'object') for (var rk in o.res) {
      var rq = o.res[rk]; if (!CROPS[rk] || !rq || typeof rq !== 'object') continue;
      s.res[rk] = { saa: Math.floor(num(rq.saa, 0, 0, 99)), foder: Math.floor(num(rq.foder, 0, 0, 99)) };
    }
    if (o.lager && typeof o.lager === 'object') {
      var plads = KG.BYG.silo.lvl[Math.max(1, s.byg.silo.lvl) - 1].plads, brugt = 0;
      if ((o.v | 0) >= 3 && o.lagerV12) s.lager = {};   // et gemt lager erstatter startlageret
      for (var k in CROPS) {
        var n = Math.floor(num(o.lager[k], 0, 0, 99999)); if (!(n > 0) || !CROPS[k].pris) continue;
        var kr = KG.KOELERUM && KG.KOELERUM[k];   // v0.29: kølerummet har sin egen plads
        var keep = (o.v | 0) >= 3 && o.lagerV12 ? (kr ? n : Math.min(n, plads - brugt)) : 0;
        if (keep > 0) { s.lager[k] = keep; if (!kr) brugt += keep; }
        if (n - keep > 0) s.moenter += (n - keep) * CROPS[k].pris;
      }
    }
    s.plots.forEach(function (p, i) {
      var q = Array.isArray(o.plots) ? o.plots[i] : null; if (!q || typeof q !== 'object') return;
      p.open = !!q.open || i < KG.FIELD.start;
      p.soil = num(q.soil, R.jordStart, R.jordMin, 1);
      p.last = CROPS[q.last] ? q.last : null; p.boost = !!q.boost;
      if (p.open && CROPS[q.crop] && CROPS[q.crop].sted === 'mark' && num(q.readyAt, 0) > 0) {
        p.crop = q.crop; p.sownAt = num(q.sownAt, now); p.readyAt = num(q.readyAt, now);
        p.sort = KG.SORT[q.sort] && KG.SORT[q.sort].crop === q.crop ? q.sort : KG.SORTER[q.crop][0].id;
        if (p.readyAt < p.sownAt) p.readyAt = p.sownAt;
        p.bonus = !!q.bonus; p.traet = !!q.traet; p.lusAt = num(q.lusAt, 0, 0); p.sick = !!q.sick; p.mh = !!q.mh; p.plage = q.plage ? 1 : 0; p.vejr = q.vejr === 2 ? 2 : q.vejr ? 1 : 0; p.top = num(q.top, 0, 0, 1);
        p.gen = Math.floor(num(q.gen, 0, 0, 999));   // V3.01 del A: høster af en flerårig afgrøde (asparges)
      }
    });
    s.strips.forEach(function (t, i) {
      var q = Array.isArray(o.strips) ? o.strips[i] : null; if (!q || typeof q !== 'object') return;
      t.open = !!q.open || i === 0;
      if (!t.open || !(num(q.endAt, 0) > 0)) return;
      t.sownAt = num(q.sownAt, now); t.bloomAt = num(q.bloomAt, now); t.endAt = num(q.endAt, now); t.taget = Math.floor(num(q.taget, 0, 0));
    });
    s.trees.forEach(function (t, i) {
      var q = Array.isArray(o.trees) ? o.trees[i] : null; if (!q || typeof q !== 'object' || !TREES[q.sort]) return;
      t.sort = q.sort; t.plantet = num(q.plantet, now); t.readyAt = num(q.readyAt, now); t.gen = Math.floor(num(q.gen, 0, 0, 99999)); t.plage = q.plage ? 1 : 0;
      t.syg = !!q.syg; t.doed = !!q.doed; t.udtjent = !!q.udtjent;
      /* v0.26: før gik der 5 min mellem høsterne, så gamle gem har mange høster. De tæller ikke med i træets alder */
      if (!o.haveV26) t.gen = Math.min(t.gen, 1);
    });
    s.buske.forEach(function (t, i) {
      var q = Array.isArray(o.buske) ? o.buske[i] : null; if (!q || typeof q !== 'object' || !KG.BUSKE[q.sort]) return;
      t.sort = q.sort; t.plantet = num(q.plantet, now); t.readyAt = num(q.readyAt, now); t.gen = Math.floor(num(q.gen, 0, 0, 99999)); t.doed = !!q.doed;
      if (!o.haveV26) t.gen = Math.min(t.gen, 1);
    });
    if (o.valg && typeof o.valg === 'object') for (var vc in KG.SORTER) if (KG.SORT[o.valg[vc]] && KG.SORT[o.valg[vc]].crop === vc) s.valg[vc] = o.valg[vc];
    if (o.sorter && typeof o.sorter === 'object') for (var so in o.sorter) if (KG.SORT[so] || KG.TREES[so] || KG.BUSKE[so]) s.sorter[so] = 1;
    if (o.dyr && typeof o.dyr === 'object') for (var d in KG.DYR) {
      var f = o.dyr[d]; if (!f || typeof f !== 'object') continue;
      s.dyr[d].n = Math.floor(num(f.n, 0, 0, KG.DYR[d].max)); s.dyr[d].fedAt = num(f.fedAt, 0, 0); s.dyr[d].readyAt = num(f.readyAt, 0, 0); s.dyr[d].plage = f.plage ? 1 : 0; s.dyr[d].gemtTil = num(f.gemtTil, 0, 0);
      if (KG.DYR[d].valg) { s.dyr[d].v = KG.DYR[d].valg[f.v | 0] ? f.v | 0 : 0; s.dyr[d].pv = KG.DYR[d].valg[f.pv | 0] ? f.pv | 0 : 0; }   // V3.18
    }
    if (o.ved && typeof o.ved === 'object') { s.ved.log = num(o.ved.log, now); s.ved.hotel = num(o.ved.hotel, now); s.ved.honning = num(o.ved.honning, now); }
    if (o.power && typeof o.power === 'object') for (var pw in s.power) s.power[pw] = Math.floor(num(o.power[pw], 0, 0, 999));
    if (Array.isArray(o.afgr)) s.afgr = KG.CROP_ORDER.filter(function (id) { return o.afgr.indexOf(id) >= 0 || KG.CROP_START.indexOf(id) >= 0; });
    if (o.opg && typeof o.opg === 'object') { s.opg.i = Math.floor(num(o.opg.i, 0, 0, 99999)); s.opg.base = num(o.opg.base, 0, 0); }
    if (o.tael && typeof o.tael === 'object') for (var tk in o.tael) { var tv = Math.floor(num(o.tael[tk], 0, 0, 1e9)); if (tv > 0) s.tael[str(tk, 30)] = tv; }
    s.ejer = Array.isArray(o.ejer) ? o.ejer.filter(function (id, i, a) { return KG.ITEM[id] && KG.ITEM[id].type !== 'power' && a.indexOf(id) === i; }) : [];
    if (o.omraader && typeof o.omraader === 'object') KG.AREAS.forEach(function (a) { if (o.omraader[a.id] && !a.senere) s.omraader[a.id] = true; });
    s.omraader.marken = true; s.omraader.skovkanten = true;   // v0.11: dyrene er åbne fra start
    if (Array.isArray(o.best)) s.best = o.best.slice(0, 4).filter(function (b) { return b && typeof b === 'object' && b.varer && typeof b.varer === 'object'; }).map(function (b) {
      var v = {}, h = {}; for (var k in b.varer) if (CROPS[k] && CROPS[k].pris) { v[k] = Math.floor(num(b.varer[k], 1, 1, 99)); h[k] = Math.floor(num(b.har && b.har[k], 0, 0, v[k])); }
      return { varer: v, har: h, moenter: Math.floor(num(b.moenter, 20, 0, 99999)), xp: Math.floor(num(b.xp, 3, 0, 999)) };
    }).filter(function (b) { return Object.keys(b.varer).length; });
    if (o.jul && typeof o.jul === 'object') { s.jul.aar = Math.floor(num(o.jul.aar, 0, 0, 9999)); s.jul.aabnet = Array.isArray(o.jul.aabnet) ? o.jul.aabnet.map(function (d) { return Math.floor(num(d, 0, 1, 24)); }).filter(function (d, i, a) { return d >= 1 && a.indexOf(d) === i; }) : []; }
    if (o.dag && typeof o.dag === 'object') { s.dag.sidst = str(o.dag.sidst, 12); s.dag.stribe = Math.floor(num(o.dag.stribe, 0, 0, 99999)); }
    /* erfaring (v0.7). Gamle gem får mindst det niveau, de allerede har låst op til */
    s.xp = Math.floor(num(o.xp, 0, 0, 1e9));
    var minL = 1, nOpen = s.plots.filter(function (p) { return p.open; }).length;
    s.afgr.forEach(function (c) { var L = SIM_NV('afgroede', c); if (L > minL) minL = L; });
    if (nOpen > KG.FIELD.start) { var Lm = SIM_NV('marker', nOpen); if (Lm > minL) minL = Lm; }
    for (var dk in KG.DYR) if (s.dyr[dk] && s.dyr[dk].n > 0) minL = Math.max(minL, SIM_NV('dyr', dk));
    s.xp = Math.max(s.xp, KG.NIVEAU_XP[minL - 1] || 0);
    var T = KG.NIVEAU_XP, xf = function (L) { return L <= T.length ? T[L - 1] : T[T.length - 1] + (L - T.length) * KG.NIVEAU_STEP; };
    s.niveau = 1; while (s.xp >= xf(s.niveau + 1)) s.niveau++;
    for (var Lv = 1; Lv <= s.niveau; Lv++) { var nu = KG.NIVEAU[Lv]; if (nu && nu.afgroede && s.afgr.indexOf(nu.afgroede) < 0) s.afgr.push(nu.afgroede); }
    s.afgr = KG.CROP_ORDER.filter(function (id) { return s.afgr.indexOf(id) >= 0; });
    if (o.kort && typeof o.kort === 'object') for (var id in o.kort) s.kort[str(id, 40)] = o.kort[id] ? 1 : 0;
    if (o.sete && typeof o.sete === 'object') for (var t2 in o.sete) s.sete[str(t2, 40)] = 1;
    s.m2 = Math.floor(num(o.m2, 0, 0, 99999999));
    s.tut = Math.floor(num(o.tut, 0, 0, TUT_DONE));
    if (s.tut > 0 && s.tut < TUT_DONE) s.tut = 0;   // en afbrudt øvebane starter forfra
    s.kompost = Math.floor(num(o.kompost, 0, 0, R.kompostMax)); s.kompostTael = Math.floor(num(o.kompostTael, 0, 0, R.kompostHver));
    s.seed = Math.floor(num(o.seed, s.seed, 0, 4294967295));
    s.last = num(o.last, now);
    s.mute = !!o.mute;
    if (o.stat && typeof o.stat === 'object') for (var z in s.stat) s.stat[z] = Math.floor(num(o.stat[z], 0, 0));
    /* plager (v0.21) */
    s.forebyg = {}; if (o.forebyg && typeof o.forebyg === 'object') for (var fb in o.forebyg) if (KG.PLAGER && KG.PLAGER[fb]) s.forebyg[fb] = num(o.forebyg[fb], 0, 0);
    s.plageNext = num(o.plageNext, 600000, 0, 3600000); s.plageSidst = KG.PLAGER && KG.PLAGER[o.plageSidst] ? o.plageSidst : '';
    var pl = o.plage;
    if (pl && typeof pl === 'object' && KG.PLAGER && KG.PLAGER[pl.id]) {
      s.plage = { id: pl.id, left: num(pl.left, 0, 0, 3600000), tot: num(pl.tot, 900000, 1, 3600000),
        maal: Array.isArray(pl.maal) ? pl.maal.filter(function (m) { return m && (m.k === 'p' || m.k === 't' || m.k === 'd' || m.k === 'l'); }).map(function (m) { return { k: m.k, i: m.k === 'd' || m.k === 'l' ? str(m.i, 20) : Math.floor(num(m.i, 0, 0, 99)) }; }) : [],
        fix: Array.isArray(pl.fix) ? pl.fix.map(function (f) { return str(f, 24); }) : [], sikret: !!pl.sikret,
        styrke: Math.floor(num(pl.styrke, 1, 1, 3)), tryk: {} };
      if (pl.tryk && typeof pl.tryk === 'object') for (var tk in pl.tryk) s.plage.tryk[str(tk, 24)] = Math.floor(num(pl.tryk[tk], 0, 0, 9));
    }
    /* vejret (v0.25) */
    s.vejrNext = o.vejrNext == null ? null : num(o.vejrNext, 420000, 0, 3600000); s.vejrSidst = KG.VEJR && KG.VEJR[o.vejrSidst] ? o.vejrSidst : '';
    var w = o.vejr;
    if (w && typeof w === 'object' && KG.VEJR && KG.VEJR[w.id] && (w.fase === 'varsel' || w.fase === 'aktiv')) {
      s.vejr = { id: w.id, v: w.v ? 1 : 0, fase: w.fase, left: num(w.left, 0, 0, 3600000), tot: num(w.tot, 180000, 1, 3600000),
        marker: Array.isArray(w.marker) ? w.marker.map(function (i) { return Math.floor(num(i, 0, 0, 15)); }) : [],
        tab: Math.floor(num(w.tab, 0, 0, 99)), ok: Math.floor(num(w.ok, 0, 0, 99)), bonus: Math.floor(num(w.bonus, 0, 0, 99)) };
    }
    /* ræven (v0.29) */
    s.raevNext = o.raevNext == null ? null : num(o.raevNext, 720000, 0, 3600000);
    var rv = o.raev;
    if (rv && typeof rv === 'object' && KG.DYR && KG.DYR[rv.maal]) {
      s.raev = { maal: rv.maal, left: num(rv.left, 0, 0, 3600000), tot: num(rv.tot, 75000, 1, 3600000), tryk: Math.floor(num(rv.tryk, 0, 0, 9)), behov: Math.floor(num(rv.behov, 1, 1, 3)), tab: Math.floor(num(rv.tab, 1, 1, 3)) };
    }
    /* fyldopgaver med hænderne (V3.01): ukrudt, snegle og insekthotellet. Gamle gem får standardværdier */
    var hd = o.haender;
    if (hd && typeof hd === 'object') {
      var np = function (a, mx) { return Array.isArray(a) ? a.slice(0, mx).filter(function (q) { return q && typeof q === 'object' && Math.floor(num(q.p, -1, -1, 99999)) >= 0 && Math.floor(num(q.p, -1, -1, 99999)) < s.plots.length; }) : []; };
      s.haender.tU = hd.tU == null ? null : num(hd.tU, 0, 0, 3600000); s.haender.tS = hd.tS == null ? null : num(hd.tS, 0, 0, 3600000);
      s.haender.ukrudt = np(hd.ukrudt, 12).map(function (q) { return { p: Math.floor(num(q.p, 0, 0, 99999)), art: q.art ? 1 : 0, x: num(q.x, 0.5, 0, 1), y: num(q.y, 0.5, 0, 1) }; });
      s.haender.snegle = np(hd.snegle, 40).map(function (q) { return { p: Math.floor(num(q.p, 0, 0, 99999)), x: num(q.x, 0.5, 0, 1), y: num(q.y, 0.5, 0, 1), plage: q.plage ? 1 : 0 }; });
      if (hd.plage && typeof hd.plage === 'object') { s.haender.plage = { tot: num(hd.plage.tot, 0, 0), taget: {} }; if (hd.plage.taget && typeof hd.plage.taget === 'object') for (var tp in hd.plage.taget) s.haender.plage.taget[str(tp, 8)] = Math.floor(num(hd.plage.taget[tp], 0, 0, 9)); }
      s.haender.hotel = num(hd.hotel, 0, 0); s.haender.lugget = Math.floor(num(hd.lugget, 0, 0, 1e9)); s.haender.samlet = Math.floor(num(hd.samlet, 0, 0, 1e9));
      s.haender.spand = Math.floor(num(hd.spand, 0, 0, 1e9)); s.haender.hotelTjek = Math.floor(num(hd.hotelTjek, 0, 0, 1e9));
      if (hd.set && typeof hd.set === 'object') for (var hk in hd.set) if (hd.set[hk]) s.haender.set[str(hk, 24)] = 1;
    }
    /* farver på stuehus og lade (v0.29): kun en farve, man har købt */
    if (o.farve && typeof o.farve === 'object') ['hus', 'lade'].forEach(function (d) {
      var id = o.farve[d], it = KG.ITEM && KG.ITEM[id];
      if (it && it.farve && it.farve.del === d && s.ejer.indexOf(id) >= 0) s.farve[d] = id;
    });
    return s;
  }

  KG.STATE = { newRes: newRes, newDyr: newDyr, newByg: newByg, VERSION: VERSION, TUT_DONE: TUT_DONE, fresh: fresh, migrate: migrate, newPlot: newPlot, newStrip: newStrip, newTree: newTree, newFlok: newFlok };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
