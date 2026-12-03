/* ============================================================
   KLØVERGÅRDEN · sim/gaard.js  (v0.12)
   Laden (lageret), byggeri og forædling. Ren logik som de andre
   sim-filer. Alle handlinger svarer {ok, ...}.

   Gem:       for hver vare vælger man: sælg med det samme, eller gem i
              laden (st.gem[vare]). Er laden fuld, bliver resten solgt.
   Foder:     dyrene spiser først fra laden. Det, der mangler, købes.
   Byggeri:   st.byg[id] = { lvl, doneAt }. lvl er antal færdige trin.
              doneAt > 0: næste trin bliver færdigt på det tidspunkt.
              Værkstedet laver ét middel ad gangen.
   Forædling: st.prod[id] = { r, startAt, readyAt } for hvert hus.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };

  /* ---------- byggeri ---------- */
  /* færdige trin. Et trin, hvis tid er gået, tæller med (og bliver gjort færdigt) */
  SIM.bygTjek = function (st, now) {
    var ev = [];
    for (var id in KG.BYG) {
      var b = st.byg[id]; if (!b || !b.doneAt || now < b.doneAt) continue;
      b.lvl++; b.doneAt = 0; ev.push({ type: 'bygget', id: id, lvl: b.lvl });
      gemInd(st, id);
    }
    return ev;
  };
  /* et nyt hus gemmer selv de varer, det skal bruge */
  function gemInd(st, id) {
    (KG.BYG[id].opskrift || []).forEach(function (o) { for (var v in o.ind) st.gem[v] = 1; });
  }
  SIM.bygLvl = function (st, id, now) {
    var b = st.byg[id]; if (!b) return 0;
    return b.lvl + (b.doneAt && now != null && now >= b.doneAt ? 1 : 0);
  };
  SIM.bygTrin = function (id, lvl) { var B = KG.BYG[id]; return B.lvl[Math.max(0, Math.min(B.lvl.length, lvl) - 1)] || null; };
  SIM.vaerkTravl = function (st, now) {
    for (var i = 0; i < KG.MIDLER.length; i++) { var b = st.byg[KG.MIDLER[i]]; if (b && b.doneAt && now < b.doneAt) return KG.MIDLER[i]; }
    return null;
  };
  SIM.bygView = function (st, id, now) {
    SIM.bygTjek(st, now);
    var B = KG.BYG[id], b = st.byg[id], next = B.lvl[b.lvl] || null;
    var v = { id: id, lvl: b.lvl, max: B.lvl.length, bygger: !!b.doneAt, naeste: next, niveau: B.niveau || 1 };
    if (b.doneAt) { v.left = b.doneAt - now; v.frac = next ? Math.max(0, Math.min(1, 1 - v.left / (next.tid * 1000))) : 1; v.blade = SIM.skyndPris(v.left); }
    v.laast = st.niveau < v.niveau;
    v.travl = B.type === 'middel' && !b.doneAt ? SIM.vaerkTravl(st, now) : null;
    return v;
  };
  SIM.bygStart = function (st, id, now) {
    var B = KG.BYG[id], b = st.byg[id]; if (!B || !b) return { ok: false, why: 'ukendt' };
    SIM.bygTjek(st, now);
    if (b.doneAt) return { ok: false, why: 'bygger' };
    var next = B.lvl[b.lvl]; if (!next) return { ok: false, why: 'fuld' };
    if (st.niveau < (B.niveau || 1)) return { ok: false, why: 'niveau', niveau: B.niveau };
    if (B.type === 'middel' && SIM.vaerkTravl(st, now)) return { ok: false, why: 'travl', id: SIM.vaerkTravl(st, now) };
    if (!SIM.afford(st, next.pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, next.pris);
    b.doneAt = now + (next.tid || 0) * 1000;
    tael(st, 'byg_' + id);
    if (!next.tid) SIM.bygTjek(st, now);
    return { ok: true, id: id, lvl: b.lvl, doneAt: b.doneAt };
  };
  /* gør et byggeri eller en forædling færdig med kløverblade: ét blad pr. påbegyndt time */
  SIM.skyndPris = function (ms) { return Math.max(1, Math.ceil(ms / 3600000)); };
  SIM.bygSkynd = function (st, id, now) {
    var b = st.byg[id]; if (!b || !b.doneAt || now >= b.doneAt) return { ok: false, why: 'ikke' };
    var p = SIM.skyndPris(b.doneAt - now); if (st.blade < p) return { ok: false, why: 'raad', blade: p };
    st.blade -= p; b.doneAt = now; SIM.bygTjek(st, now);
    return { ok: true, blade: p };
  };

  /* ---------- økologiske hjælpere: virkning ---------- */
  SIM.lusFaktor = function (st, now) { var L = SIM.bygLvl(st, 'fuglekasser', now); return L ? KG.BYG.fuglekasser.lvl[L - 1].lus : 1; };
  SIM.aebleFaktor = function (st, now) { return SIM.bygLvl(st, 'faelder', now) ? KG.BYG.faelder.lvl[0].aeble : 1; };
  /* insektnet på kål og løbeænder mod snegle i kål og jordbær */
  SIM.markFaktor = function (st, crop, now) {
    var m = 1;
    if (crop === 'kaal' && SIM.bygLvl(st, 'insektnet', now)) m *= KG.BYG.insektnet.lvl[0].kaal;
    var n = st.dyr.loebeaender ? st.dyr.loebeaender.n : 0;
    if (n && (crop === 'kaal' || crop === 'jordbaer')) m *= 1 + Math.min(0.3, n * KG.DYR.loebeaender.snegle);
    return m;
  };

  /* ---------- laden ---------- */
  SIM.plads = function (st, now) { var L = Math.max(1, SIM.bygLvl(st, 'silo', now)); return KG.BYG.silo.lvl[L - 1].plads; };
  SIM.lagerN = function (st) { var n = 0; for (var k in st.lager) n += st.lager[k]; return n; };
  SIM.fri = function (st) { return Math.max(0, SIM.plads(st, st.last) - SIM.lagerN(st)); };
  SIM.har = function (st, vare) { return st.lager[vare] || 0; };
  function tag(st, vare, n) { st.lager[vare] = (st.lager[vare] || 0) - n; if (st.lager[vare] <= 0) delete st.lager[vare]; }
  function laeg(st, vare, n) { if (n > 0) st.lager[vare] = (st.lager[vare] || 0) + n; }
  /* sidst gemte antal: så skærmen kan vise "+3 i laden" */
  SIM.sidstGemt = 0;
  var earn0 = SIM.earn;
  SIM.earn = function (st, vare, n) {
    var g = 0;
    if (st.gem && st.gem[vare] && !SIM.inTut(st)) { g = Math.min(n, SIM.fri(st)); laeg(st, vare, g); }
    SIM.sidstGemt = g;
    return n - g > 0 ? earn0(st, vare, n - g) : 0;
  };
  SIM.setGem = function (st, vare, on) { if (!KG.CROPS[vare] || !KG.CROPS[vare].pris) return { ok: false }; if (on) st.gem[vare] = 1; else delete st.gem[vare]; return { ok: true, gem: !!on }; };
  SIM.saelg = function (st, vare, n) {
    var har = SIM.har(st, vare); n = Math.min(n == null ? har : n, har); if (n <= 0) return { ok: false, why: 'tom' };
    tag(st, vare, n);
    var v = earn0(st, vare, n);
    return { ok: true, vare: vare, n: n, moenter: v };
  };
  /* de varer, laden kender: alt, man kan gemme lige nu, og alt, der ligger der */
  SIM.ladeVarer = function (st) {
    var v = SIM.bestVarer(st).slice();
    for (var k in st.lager) if (v.indexOf(k) < 0) v.push(k);
    for (var g in st.gem) if (v.indexOf(g) < 0) v.push(g);
    var ord = Object.keys(KG.CROPS);
    return v.filter(function (k) { return KG.CROPS[k] && KG.CROPS[k].pris; }).sort(function (a, b) { return ord.indexOf(a) - ord.indexOf(b); });
  };
  /* en seddel kan fyldes fra laden */
  SIM.bestFraLager = function (st, i) {
    var b = st.best[i]; if (!b) return { ok: false, why: 'ukendt' };
    var n = 0;
    for (var k in b.varer) { var m = Math.min(b.varer[k] - (b.har[k] || 0), SIM.har(st, k)); if (m > 0) { tag(st, k, m); b.har[k] = (b.har[k] || 0) + m; n += m; } }
    return n ? { ok: true, n: n } : { ok: false, why: 'tom' };
  };
  SIM.kanFraLager = function (st, b) { for (var k in b.varer) if ((b.har[k] || 0) < b.varer[k] && SIM.har(st, k)) return true; return false; };

  /* ---------- foder fra laden ---------- */
  SIM.foderMangler = function (st, id) { return Math.max(0, SIM.foderNeed(st, id) - SIM.har(st, KG.DYR[id].foder)); };
  SIM.foderPris = function (st, id) { return SIM.foderMangler(st, id) * KG.CROPS[KG.DYR[id].foder].pris; };
  var feed0 = SIM.feed;
  SIM.feed = function (st, id, now, buy) {
    var D = KG.DYR[id], f = st.dyr[id]; if (!D || !f || !f.n) return { ok: false, why: 'tom' };
    if (f.readyAt) return { ok: false, why: 'maet' };
    var pris = SIM.foderPris(st, id); if (st.moenter < pris) return { ok: false, why: 'raad', pris: pris };
    var fra = Math.min(SIM.foderNeed(st, id), SIM.har(st, D.foder));
    var r = feed0(st, id, now, buy);
    if (r.ok && fra) { tag(st, D.foder, fra); r.fraLade = fra; }
    return r;
  };

  /* ---------- forædling ---------- */
  SIM.kanLave = function (st, id, r) {
    var o = KG.BYG[id].opskrift[r]; if (!o) return false;
    for (var k in o.ind) if (SIM.har(st, k) < o.ind[k]) return false;
    return true;
  };
  SIM.prodView = function (st, id, now) {
    var p = st.prod[id];
    if (!SIM.bygLvl(st, id, now)) return { state: st.byg[id].doneAt ? 'bygger' : 'tom' };
    if (!p || !p.readyAt) return { state: 'klar_til' };
    var o = KG.BYG[id].opskrift[p.r];
    if (now >= p.readyAt) return { state: 'faerdig', r: p.r, ud: o.ud };
    return { state: 'laver', r: p.r, ud: o.ud, left: p.readyAt - now, frac: Math.max(0, Math.min(1, (now - p.startAt) / Math.max(1, p.readyAt - p.startAt))), blade: SIM.skyndPris(p.readyAt - now) };
  };
  SIM.prodStart = function (st, id, r, now) {
    var B = KG.BYG[id]; if (!B || !B.opskrift || !B.opskrift[r]) return { ok: false, why: 'ukendt' };
    SIM.bygTjek(st, now);
    if (!st.byg[id].lvl) return { ok: false, why: 'ikke_bygget' };
    var p = st.prod[id]; if (p && p.readyAt) return { ok: false, why: 'travl' };
    if (!SIM.kanLave(st, id, r)) return { ok: false, why: 'mangler' };
    var o = B.opskrift[r];
    for (var k in o.ind) tag(st, k, o.ind[k]);
    st.prod[id] = { r: r, startAt: now, readyAt: now + o.tid * 1000 };
    tael(st, 'prod_' + id);
    return { ok: true, readyAt: st.prod[id].readyAt };
  };
  SIM.prodHent = function (st, id, now) {
    var p = st.prod[id]; if (!p || !p.readyAt || now < p.readyAt) return { ok: false, why: 'ikke_klar' };
    var o = KG.BYG[id].opskrift[p.r], ud = [], moenter = 0, gemt = 0;
    for (var k in o.ud) { moenter += SIM.earn(st, k, o.ud[k]); gemt += SIM.sidstGemt; ud.push({ vare: k, n: o.ud[k] }); tael(st, 'hoest_' + k, o.ud[k]); }
    st.prod[id] = { r: 0, startAt: 0, readyAt: 0 };
    return { ok: true, ud: ud, moenter: moenter, gemt: gemt };
  };
  SIM.prodSkynd = function (st, id, now) {
    var p = st.prod[id]; if (!p || !p.readyAt || now >= p.readyAt) return { ok: false, why: 'ikke' };
    var c = SIM.skyndPris(p.readyAt - now); if (st.blade < c) return { ok: false, why: 'raad', blade: c };
    st.blade -= c; p.readyAt = now;
    return { ok: true, blade: c };
  };

  /* ---------- bestillinger kan også bede om forædlede varer ---------- */
  var bestVarer0 = SIM.bestVarer;
  SIM.bestVarer = function (st) {
    var v = bestVarer0(st);
    ['loebeaender'].forEach(function (d) { if (st.dyr[d] && st.dyr[d].n && v.indexOf(KG.DYR[d].giver) < 0) v.push(KG.DYR[d].giver); });
    if (st.dyr.faar && st.dyr.faar.n) v.push('uld');
    KG.HUSE.forEach(function (id) { if (st.byg[id] && st.byg[id].lvl) KG.BYG[id].opskrift.forEach(function (o) { for (var k in o.ud) if (v.indexOf(k) < 0) v.push(k); }); });
    return v;
  };

  /* ---------- erfaring ---------- */
  function xp(name, amount) {
    var f = SIM[name];
    SIM[name] = function (st) { var r = f.apply(this, arguments); if (r && r.ok && amount) { r.xp = amount; r.nyt = SIM.addXP(st, amount); } return r; };
  }
  var X = KG.XP;
  xp('bygStart', X.byg); xp('prodStart', X.start); xp('prodHent', X.hent);
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
