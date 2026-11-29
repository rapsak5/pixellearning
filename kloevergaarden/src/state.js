/* ============================================================
   KLØVERGÅRDEN · state.js
   Spillets tilstand som ét rent objekt (kan laves om til JSON).
   Al tid er tidsstempler i millisekunder (KG.now()). Intet tæller
   ned i baggrunden: tilstanden regnes ud fra "nu", når man kigger.

   KG.STATE.fresh(now)        ny tilstand
   KG.STATE.migrate(obj, now) gammelt eller ukendt gem -> gyldig tilstand
   ============================================================ */
(function (KG) {
  'use strict';
  var VERSION = 2;
  var TUT_DONE = 7;   // tut: 0 ikke startet, 1 til 6 trin i øvebanen, 7 færdig

  function fresh(now) {
    var R = KG.REGLER, F = KG.FIELD;
    return {
      v: VERSION,
      navn: '', gaard: '', figur: false, sel: null,
      moenter: R.startMoenter, blade: 0,
      lager: {},
      plots: F.plots.map(function (p) { return newPlot(p.id); }),
      strips: F.strips.map(function (s) { return newStrip(s.id); }),
      ejer: [],
      omraader: { marken: true },
      kort: {},
      sete: {},
      m2: 0,
      tut: 0,
      kompost: 0, kompostTael: 0,
      seed: Math.floor(now % 4294967296),
      last: now,
      mute: false,
      stat: { hoest: 0, solgt: 0, tjent: 0, lus: 0, reddet: 0 }
    };
  }
  function newPlot(id) {
    return { id: id, soil: KG.REGLER.jordStart, last: null, boost: false,
      crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false };
  }
  function newStrip(id) {
    return { id: id, sownAt: 0, bloomAt: 0, endAt: 0, taget: 0 };
  }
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

  function migrate(o, now) {
    var s = fresh(now);
    if (!o || typeof o !== 'object') return s;
    if ((o.v | 0) <= 1) o = fromV1(o);
    if ((o.v | 0) > VERSION) return s;            // gem fra en nyere udgave: start forfra hellere end at gætte
    var R = KG.REGLER, CROPS = KG.CROPS;
    s.navn = str(o.navn, 12); s.gaard = str(o.gaard, 16); s.figur = !!o.figur && !!s.navn;
    s.sel = o.sel && typeof o.sel === 'object' ? JSON.parse(JSON.stringify(o.sel)) : null;
    s.moenter = Math.floor(num(o.moenter, R.startMoenter, 0, 9999999));
    s.blade = Math.floor(num(o.blade, 0, 0, 999999));
    if (o.lager && typeof o.lager === 'object') for (var k in CROPS) { var n = Math.floor(num(o.lager[k], 0, 0, 99999)); if (n > 0) s.lager[k] = n; }
    s.plots.forEach(function (p, i) {
      var q = Array.isArray(o.plots) ? o.plots[i] : null; if (!q || typeof q !== 'object') return;
      p.soil = num(q.soil, R.jordStart, R.jordMin, 1);
      p.last = CROPS[q.last] ? q.last : null; p.boost = !!q.boost;
      if (CROPS[q.crop] && CROPS[q.crop].sted === 'mark' && num(q.readyAt, 0) > 0) {
        p.crop = q.crop; p.sownAt = num(q.sownAt, now); p.readyAt = num(q.readyAt, now);
        if (p.readyAt < p.sownAt) p.readyAt = p.sownAt;
        p.bonus = !!q.bonus; p.traet = !!q.traet; p.lusAt = num(q.lusAt, 0, 0); p.sick = !!q.sick;
      }
    });
    s.strips.forEach(function (t, i) {
      var q = Array.isArray(o.strips) ? o.strips[i] : null; if (!q || typeof q !== 'object' || !(num(q.endAt, 0) > 0)) return;
      t.sownAt = num(q.sownAt, now); t.bloomAt = num(q.bloomAt, now); t.endAt = num(q.endAt, now); t.taget = Math.floor(num(q.taget, 0, 0));
    });
    s.ejer = Array.isArray(o.ejer) ? o.ejer.filter(function (id, i, a) { return KG.ITEM[id] && a.indexOf(id) === i; }) : [];
    if (o.omraader && typeof o.omraader === 'object') KG.AREAS.forEach(function (a) { if (o.omraader[a.id] && !a.senere) s.omraader[a.id] = true; });
    s.omraader.marken = true;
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
    return s;
  }

  KG.STATE = { VERSION: VERSION, TUT_DONE: TUT_DONE, fresh: fresh, migrate: migrate, newPlot: newPlot, newStrip: newStrip };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
