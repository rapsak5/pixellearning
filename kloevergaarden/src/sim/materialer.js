/* ============================================================
   KLØVERGÅRDEN · sim/materialer.js  (V3.01, del C)
   Materialer, kapacitet og naturprojekter. Ren logik som de andre
   sim-filer. Tallene står i src/data/materialer.js.

   st.mat  = { halm, kvas, sten, trae }     det, man har på skurets hylde
   st.matx = { korn, hoest, pluk, sten: [markId], stamme }
             tællere til de faste regler, de marker, hvor der ligger
             sten lige nu, og tidspunktet for den sidste væltede stamme
   st.natur = { id: { lvl, doneAt, blad } }  naturprojekterne

   Andre dele kalder kun funktionerne, hvis de findes:
     SIM.giveMat(st, id, n), SIM.harMat(st, krav), SIM.brugMat(st, krav)
   En pris kan have mat: { sten: 2 }. SIM.afford og SIM.pay tager den med.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };
  var tut = function (st) { return SIM.inTut && SIM.inTut(st); };

  /* ---------- tilstanden ---------- */
  var tomMat = function () { var m = {}; KG.MAT_ORDER.forEach(function (k) { m[k] = 0; }); return m; };
  var tomMatx = function (now) { return { korn: 0, hoest: 0, pluk: 0, sten: [], stamme: now - KG.MAT_R.stamme.hver * 1000 }; };
  var tomNatur = function () { var n = {}; KG.NATUR_ORDER.forEach(function (k) { n[k] = { lvl: 0, doneAt: 0, blad: 0 }; }); return n; };
  SIM.matSikr = function (st, now) {
    if (!st.mat || typeof st.mat !== 'object') st.mat = tomMat();
    KG.MAT_ORDER.forEach(function (k) { if (!(st.mat[k] >= 0)) st.mat[k] = 0; });
    if (!st.matx || typeof st.matx !== 'object') st.matx = tomMatx(now == null ? st.last || 0 : now);
    if (!Array.isArray(st.matx.sten)) st.matx.sten = [];
    if (!st.natur || typeof st.natur !== 'object') st.natur = tomNatur();
    KG.NATUR_ORDER.forEach(function (k) { if (!st.natur[k]) st.natur[k] = { lvl: 0, doneAt: 0, blad: 0 }; });
    return st;
  };
  /* nye spil og gamle gem får felterne. Gamle gem får en væltet stamme med det samme */
  if (KG.STATE && !KG.STATE.matV) {
    var fresh0 = KG.STATE.fresh, migrate0 = KG.STATE.migrate;
    KG.STATE.fresh = function (now) { var s = fresh0(now); s.mat = tomMat(); s.matx = tomMatx(now); s.natur = tomNatur(); return s; };
    KG.STATE.migrate = function (o, now) {
      var s = migrate0(o, now), num = function (v, lo, hi) { v = Math.floor(Number(v)); return isFinite(v) ? Math.max(lo, Math.min(hi, v)) : lo; };
      s.mat = tomMat(); s.matx = tomMatx(now); s.natur = tomNatur();
      if (!o || typeof o !== 'object') return s;
      if (o.mat && typeof o.mat === 'object') KG.MAT_ORDER.forEach(function (k) { s.mat[k] = num(o.mat[k], 0, 99999); });
      var x = o.matx;
      if (x && typeof x === 'object') {
        s.matx.korn = num(x.korn, 0, 99); s.matx.hoest = num(x.hoest, 0, 99); s.matx.pluk = num(x.pluk, 0, 99);
        if (Array.isArray(x.sten)) s.matx.sten = x.sten.map(function (i) { return num(i, 0, 999); }).filter(function (i, j, a) { return s.plots[i] && s.plots[i].open && a.indexOf(i) === j; }).slice(0, KG.MAT_R.sten.max);
        if (isFinite(Number(x.stamme))) s.matx.stamme = Math.min(now, Number(x.stamme));
      }
      if (o.natur && typeof o.natur === 'object') KG.NATUR_ORDER.forEach(function (k) {
        var q = o.natur[k]; if (!q || typeof q !== 'object') return;
        s.natur[k].lvl = q.lvl ? 1 : 0;
        s.natur[k].doneAt = !s.natur[k].lvl && Number(q.doneAt) > 0 ? Number(q.doneAt) : 0;
        s.natur[k].blad = Number(q.blad) > 0 ? Math.min(now, Number(q.blad)) : (s.natur[k].lvl ? now : 0);
      });
      /* dyr i trin: flokken må være større end før (migrate klipper ved max, som allerede er hævet) */
      return s;
    };
    KG.STATE.matV = 1;
  }

  /* ---------- materialer ---------- */
  SIM.mat = function (st, id) { SIM.matSikr(st); return st.mat[id] || 0; };
  SIM.giveMat = function (st, id, n) {
    if (!KG.MAT[id] || !(n > 0)) return 0;
    SIM.matSikr(st); st.mat[id] += n; tael(st, 'mat_' + id, n);
    return n;
  };
  /* krav er { sten: 2, trae: 1 }. Mangler intet, er svaret sandt */
  SIM.harMat = function (st, krav) {
    if (!krav) return true; SIM.matSikr(st);
    for (var k in krav) if ((st.mat[k] || 0) < krav[k]) return false;
    return true;
  };
  SIM.matMangler = function (st, krav) {
    var m = {}; if (!krav) return m; SIM.matSikr(st);
    for (var k in krav) if ((st.mat[k] || 0) < krav[k]) m[k] = krav[k] - (st.mat[k] || 0);
    return m;
  };
  SIM.brugMat = function (st, krav) {
    if (!krav) return true;
    if (!SIM.harMat(st, krav)) return false;
    for (var k in krav) st.mat[k] -= krav[k];
    return true;
  };
  var giv = function (st, krav) { var r = {}; for (var k in krav) r[k] = SIM.giveMat(st, k, krav[k]); return r; };

  /* priser med materialer: afford og pay tager dem med */
  var afford0 = SIM.afford, pay0 = SIM.pay;
  SIM.afford = function (st, pris) { return afford0(st, pris) && (!pris || !pris.mat || SIM.harMat(st, pris.mat)); };
  SIM.pay = function (st, pris) { pay0(st, pris); if (pris && pris.mat) SIM.brugMat(st, pris.mat); };
  /* rules.js køber marker med sin egen pay, så materialerne trækkes her bagefter */
  var buyPlot0 = SIM.buyPlot;
  SIM.buyPlot = function (st, plotId) {
    var pr = SIM.plotPrice(st), r = buyPlot0.apply(this, arguments);
    if (r && r.ok && pr && pr.mat) SIM.brugMat(st, pr.mat);
    return r;
  };

  /* ---------- halm og sten fra Marken ---------- */
  var harvest0 = SIM.harvest;
  SIM.harvest = function (st, plotId, now) {
    var r = harvest0.apply(this, arguments);
    if (!r || !r.ok || tut(st)) return r;
    SIM.matSikr(st, now);
    var R = KG.MAT_R, x = st.matx;
    if (r.crop === 'korn' || r.crop === 'rug' || r.crop === 'havre') {   // V3.04: rug og havre giver også halm
      x.korn++; if (x.korn >= R.halm.korn) { x.korn = 0; r.halm = SIM.giveMat(st, 'halm', 1); } }
    x.hoest++;
    if (x.hoest >= R.sten.hver) {
      x.hoest = 0;
      if (R.sten.nok && (st.mat.sten || 0) >= R.sten.nok) return r;   // V3.03: nok sten i siloen
      if (x.sten.length < R.sten.max && x.sten.indexOf(plotId) < 0) { x.sten.push(plotId); r.sten = true; }
      else if (x.sten.length < R.sten.max) { var fri = st.plots.filter(function (p) { return p.open && x.sten.indexOf(p.id) < 0; })[0]; if (fri) { x.sten.push(fri.id); r.sten = true; } }
    }
    return r;
  };
  SIM.stenPaa = function (st, plotId) { return !!(st.matx && st.matx.sten && st.matx.sten.indexOf(plotId) >= 0); };
  SIM.tagSten = function (st, plotId) {
    SIM.matSikr(st);
    var i = st.matx.sten.indexOf(plotId); if (i < 0) return { ok: false, why: 'ingen' };
    st.matx.sten.splice(i, 1);
    var n = SIM.giveMat(st, 'sten', KG.MAT_R.sten.n); tael(st, 'saml_sten');
    return { ok: true, n: n, mat: 'sten' };
  };

  /* ---------- kvas fra Frugthaven ---------- */
  var plukKvas = function (st, r) {
    if (!r || !r.ok || tut(st)) return r;
    SIM.matSikr(st); st.matx.pluk++;
    if (st.matx.pluk >= KG.MAT_R.kvas.pluk) { st.matx.pluk = 0; r.kvas = SIM.giveMat(st, 'kvas', 1); }
    return r;
  };
  var pick0 = SIM.pick, pickBusk0 = SIM.pickBusk;
  SIM.pick = function (st) { return plukKvas(st, pick0.apply(this, arguments)); };
  SIM.pickBusk = function (st) { return plukKvas(st, pickBusk0.apply(this, arguments)); };
  ['beskaer', 'faeld', 'fjernBusk'].forEach(function (navn) {
    var f = SIM[navn]; if (typeof f !== 'function') return;
    SIM[navn] = function (st) { var r = f.apply(this, arguments); if (r && r.ok && !tut(st)) r.mat = giv(st, KG.MAT_R[navn]); return r; };
  });

  /* ---------- træ og kvas fra Skovkanten: en væltet stamme hver halve time ---------- */
  SIM.stammeKlar = function (st, now) {
    if (tut(st)) return 0; SIM.matSikr(st, now);
    var S = KG.MAT_R.stamme; return Math.max(0, Math.min(S.max, Math.floor((now - st.matx.stamme) / (S.hver * 1000))));
  };
  SIM.stammeLeft = function (st, now) { SIM.matSikr(st, now); var h = KG.MAT_R.stamme.hver * 1000; return h - (Math.max(0, now - st.matx.stamme) % h); };
  SIM.tagStamme = function (st, now) {
    var n = SIM.stammeKlar(st, now); if (n < 1) return { ok: false, why: 'ingen' };
    var S = KG.MAT_R.stamme, ud = {};
    st.matx.stamme = n >= S.max ? now : st.matx.stamme + n * S.hver * 1000;
    for (var k in S.giver) ud[k] = SIM.giveMat(st, k, S.giver[k] * n);
    tael(st, 'stamme', n);
    return { ok: true, n: n, ud: ud };
  };

  /* ---------- dyr i trin ---------- */
  /* er det næste dyr i et trin, man ikke har nået endnu? Svarer med niveauet, ellers 0 */
  SIM.dyrTrinLaast = function (st, id) {
    var D = KG.DYR[id], f = st.dyr[id], T = D && D.trin; if (!T || !f || f.n < T.fra || f.n >= D.max) return 0;
    return st.niveau < T.niveau ? T.niveau : 0;
  };
  var buyDyr0 = SIM.buyDyr;
  SIM.buyDyr = function (st, id) {
    var nv = SIM.dyrTrinLaast(st, id); if (nv) return { ok: false, why: 'niveau', niveau: nv };
    return buyDyr0.apply(this, arguments);
  };

  /* ---------- naturprojekter ---------- */
  SIM.naturHar = function (st, id) { return !!(st.natur && st.natur[id] && st.natur[id].lvl); };
  SIM.naturEffekt = function (st, key) {
    var sum = 0; if (!st.natur) return 0;
    KG.NATUR_ORDER.forEach(function (id) { var e = KG.NATUR[id].effekt; if (st.natur[id] && st.natur[id].lvl && e[key]) sum += e[key] === true ? 1 : e[key]; });
    return sum;
  };
  SIM.naturTjek = function (st, now) {
    var ev = []; SIM.matSikr(st, now);
    KG.NATUR_ORDER.forEach(function (id) {
      var n = st.natur[id]; if (n.lvl || !n.doneAt || now < n.doneAt) return;
      n.lvl = 1; n.doneAt = 0; n.blad = now;
      var e = KG.NATUR[id].effekt; if (e.m2) st.m2 = (st.m2 || 0) + e.m2;
      ev.push({ type: 'natur', id: id });
    });
    return ev;
  };
  SIM.naturBlade = function (st, id, now) {
    if (!SIM.naturHar(st, id)) return 0; var R = KG.NATUR_R;
    return Math.max(0, Math.min(R.bladMax, Math.floor((now - st.natur[id].blad) / (R.bladHver * 1000))));
  };
  SIM.naturBladLeft = function (st, id, now) { var h = KG.NATUR_R.bladHver * 1000; return h - (Math.max(0, now - st.natur[id].blad) % h); };
  SIM.naturView = function (st, id, now) {
    SIM.naturTjek(st, now);
    var N = KG.NATUR[id], n = st.natur[id], v = { id: id, bygget: !!n.lvl, bygger: !!n.doneAt, niveau: N.niveau, laast: st.niveau < N.niveau, pris: N.pris };
    if (n.doneAt) { v.left = n.doneAt - now; v.frac = Math.max(0, Math.min(1, 1 - v.left / (N.tid * 1000))); v.blade = SIM.skyndPris(v.left, 0); }
    if (n.lvl) { v.klar = SIM.naturBlade(st, id, now); v.bladLeft = SIM.naturBladLeft(st, id, now); }
    v.kan = !v.bygget && !v.bygger && !v.laast && SIM.afford(st, N.pris);
    return v;
  };
  SIM.naturStart = function (st, id, now) {
    var N = KG.NATUR[id]; if (!N) return { ok: false, why: 'ukendt' };
    SIM.naturTjek(st, now); var n = st.natur[id];
    if (n.lvl) return { ok: false, why: 'fuld' };
    if (n.doneAt) return { ok: false, why: 'bygger' };
    if (st.niveau < N.niveau) return { ok: false, why: 'niveau', niveau: N.niveau };
    if (!SIM.afford(st, N.pris)) return { ok: false, why: 'raad', mangler: SIM.matMangler(st, N.pris.mat) };
    SIM.pay(st, N.pris);
    n.doneAt = now + N.tid * 1000; tael(st, 'natur_' + id);
    return { ok: true, id: id, doneAt: n.doneAt };
  };
  SIM.naturSkynd = function (st, id, now) {
    var n = st.natur && st.natur[id]; if (!n || !n.doneAt || now >= n.doneAt) return { ok: false, why: 'ikke' };
    var p = SIM.skyndPris(n.doneAt - now, 0); if (st.blade < p) return { ok: false, why: 'raad', blade: p };
    st.blade -= p; n.doneAt = now; SIM.naturTjek(st, now);
    return { ok: true, blade: p };
  };
  SIM.naturHent = function (st, id, now) {
    var k = SIM.naturBlade(st, id, now); if (k < 1) return { ok: false, why: 'ingen' };
    var R = KG.NATUR_R, n = st.natur[id];
    n.blad = k >= R.bladMax ? now : n.blad + k * R.bladHver * 1000;
    st.blade += k; tael(st, 'natur_blad', k);
    return { ok: true, n: k };
  };
  SIM.naturAntal = function (st) { return KG.NATUR_ORDER.filter(function (id) { return SIM.naturHar(st, id); }).length; };

  /* projekterne gør en lille forskel, ligesom i virkeligheden */
  /* stendige: flere mariehøns */
  var mh0 = SIM.mariehoens;
  if (mh0) SIM.mariehoens = function (st, now) { return mh0.apply(this, arguments) + SIM.naturEffekt(st, 'mariehoens'); };
  /* kvasbunke og vandhul: pindsvin, frøer og tudser spiser snegle, så der skal færre løbeænder til */
  var behov0 = SIM.plageBehov;
  if (behov0) SIM.plageBehov = function (st, P) {
    var n = behov0.apply(this, arguments);
    if (P && P.id === 'snegle') {
      if (SIM.naturEffekt(st, 'snegleHalv')) n = Math.ceil(n / 2);
      n = Math.max(0, n - SIM.naturEffekt(st, 'snegleMinus'));
    }
    return n;
  };
  /* læhegn: i storm klarer de nærmeste rækker sig */
  var udfald0 = SIM.vejrUdfald;
  if (udfald0) SIM.vejrUdfald = function (st, plotId, id) {
    var u = udfald0.apply(this, arguments), L = SIM.naturEffekt(st, 'laeRaekker'), d = KG.FIELD.plots[plotId];
    if (u === 'tab' && id === 'storm' && L && d && (d.row != null ? d.row : 0) < L) return 'ok';
    return u;
  };
  SIM.iLae = function (st, plotId) { var L = SIM.naturEffekt(st, 'laeRaekker'), d = KG.FIELD.plots[plotId]; return !!(L && d && (d.row || 0) < L); };
  /* blomstereng: de vilde bier bestøver jordbærrene */
  var best0 = SIM.bestoevet;
  if (best0) SIM.bestoevet = function (st) { return SIM.naturEffekt(st, 'bestoev') > 0 || best0.apply(this, arguments); };

  /* projekterne bliver færdige, mens tiden går (også mens man er væk) */
  var tick0 = SIM.tick;
  SIM.tick = function (st, now) { var ev = tick0.apply(this, arguments); return ev.concat(SIM.naturTjek(st, now)); };

  /* ---------- erfaring ---------- */
  var X = KG.XP || {};
  if (X.natur == null) X.natur = 15;
  if (X.mat == null) X.mat = 1;
  function xp(name, amount) {
    var f = SIM[name]; if (typeof f !== 'function') return;
    SIM[name] = function (st) { var r = f.apply(this, arguments); if (r && r.ok && amount && SIM.addXP) { r.xp = amount; r.nyt = SIM.addXP(st, amount); } return r; };
  }
  xp('naturStart', X.natur); xp('tagSten', X.mat); xp('tagStamme', X.mat); xp('naturHent', X.ved || 2);
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
