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
      /* v0.28: drivhuset låser tomater og jordbær op */
      if (KG.BYG[id].afgroeder) KG.BYG[id].afgroeder.forEach(function (c) { if (st.afgr.indexOf(c) < 0) st.afgr.push(c); });
    }
    return ev;
  };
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
    if (b.doneAt) { v.left = b.doneAt - now; v.frac = next ? Math.max(0, Math.min(1, 1 - v.left / (next.tid * 1000))) : 1; v.blade = SIM.skyndPris(v.left, SIM.skyndEkstra(id, b.lvl)); }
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
  /* gør et byggeri eller en forædling færdig med kløverblade.
     v0.28 (Kaspers ønske 11/12): meget dyrere. 25 kløverblade er startprisen, og avancerede ting koster mere:
     lang tid tilbage (over 1 t 30, over 3 t 35, over 6 t 40, over 12 t 45), +5 for husene og +5 for hvert trin over det første */
  SIM.SKYND = { start: 25, trappe: [[1, 25], [3, 30], [6, 35], [12, 40], [Infinity, 45]], hus: 5, trin: 5 };
  SIM.skyndPris = function (ms, ekstra) {
    var t = ms / 3600000, T = SIM.SKYND.trappe, p = SIM.SKYND.start;
    for (var i = 0; i < T.length; i++) if (t <= T[i][0]) { p = T[i][1]; break; }
    return p + (ekstra || 0);
  };
  /* ekstra pris for avancerede byggerier: husene og de højere trin */
  SIM.skyndEkstra = function (id, lvl) { var B = KG.BYG[id]; return (B.type === 'hus' ? SIM.SKYND.hus : 0) + Math.max(0, lvl) * SIM.SKYND.trin; };
  SIM.bygSkynd = function (st, id, now) {
    var b = st.byg[id]; if (!b || !b.doneAt || now >= b.doneAt) return { ok: false, why: 'ikke' };
    var p = SIM.skyndPris(b.doneAt - now, SIM.skyndEkstra(id, b.lvl)); if (st.blade < p) return { ok: false, why: 'raad', blade: p };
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
  /* v0.13: al høst går i laden (undtagen i øvebanen, hvor den sælges som før).
     Er laden fuld, sælges resten med det samme. sidstGemt og sidstSolgt bruges af skærmen */
  SIM.sidstGemt = 0; SIM.sidstSolgt = 0;
  var earn0 = SIM.earn;
  /* salg uden at fylde bestillinger (de leveres fra laden) */
  SIM.salg = function (st, vare, n) {
    var v = n * KG.CROPS[vare].pris; if (n <= 0) return 0;
    st.moenter += v; st.stat.solgt += n; st.stat.tjent += v;
    return v;
  };
  SIM.earn = function (st, vare, n) {
    if (SIM.inTut(st)) { SIM.sidstGemt = 0; SIM.sidstSolgt = 0; return earn0(st, vare, n); }
    var g = Math.min(n, SIM.fri(st)); laeg(st, vare, g);
    SIM.sidstGemt = g; SIM.sidstSolgt = n - g;
    return SIM.salg(st, vare, n - g);
  };
  /* gemt til såning og til foder. Resten er overskud, der kan sælges */
  SIM.res = function (st, vare) { var r = st.res[vare] || {}; return { saa: r.saa || 0, foder: r.foder || 0 }; };
  SIM.setRes = function (st, vare, hvad, n) {
    if (!KG.CROPS[vare] || (hvad !== 'saa' && hvad !== 'foder')) return { ok: false };
    var r = st.res[vare] = st.res[vare] || {}; r[hvad] = Math.max(0, Math.min(99, Math.round(n)));
    return { ok: true, n: r[hvad] };
  };
  SIM.overskud = function (st, vare) { var r = SIM.res(st, vare); return Math.max(0, SIM.har(st, vare) - r.saa - r.foder); };
  /* hvem spiser varen? */
  SIM.foderTil = function (vare) { return Object.keys(KG.DYR).filter(function (d) { return KG.DYR[d].foder === vare; }); };
  SIM.foderBehov = function (st, vare) { var n = 0; SIM.foderTil(vare).forEach(function (d) { n += SIM.foderNeed(st, d); }); return n; };
  /* nyt dyr: der gemmes foder til to fodringer, hvis man ikke selv har valgt mere */
  SIM.foderResTjek = function (st, vare) { var r = SIM.res(st, vare), b = SIM.foderBehov(st, vare) * 2; if (r.foder < b) SIM.setRes(st, vare, 'foder', b); };
  SIM.saelg = function (st, vare, n) {
    var har = SIM.har(st, vare); n = Math.min(n == null ? SIM.overskud(st, vare) : n, har); if (n <= 0) return { ok: false, why: 'tom' };
    tag(st, vare, n);
    var v = SIM.salg(st, vare, n); tael(st, 'salg', n);
    return { ok: true, vare: vare, n: n, moenter: v };
  };
  /* sælg alt overskud på én gang */
  SIM.saelgOverskud = function (st) {
    var m = 0, n = 0;
    Object.keys(st.lager).forEach(function (k) { var r = SIM.saelg(st, k); if (r.ok) { m += r.moenter; n += r.n; } });
    return n ? { ok: true, n: n, moenter: m } : { ok: false, why: 'tom' };
  };
  SIM.overskudI = function (st) { var m = 0; for (var k in st.lager) m += SIM.overskud(st, k) * KG.CROPS[k].pris; return m; };
  /* de varer, laden kender: alt, man kan gemme lige nu, og alt, der ligger der */
  SIM.ladeVarer = function (st) {
    var v = SIM.bestVarer(st).slice();
    for (var k in st.lager) if (v.indexOf(k) < 0) v.push(k);
    var ord = Object.keys(KG.CROPS);
    return v.filter(function (k) { return KG.CROPS[k] && KG.CROPS[k].pris; }).sort(function (a, b) { return ord.indexOf(a) - ord.indexOf(b); });
  };
  /* bestillinger leveres fra laden: en seddel er klar, når laden har det, der mangler */
  SIM.bestHar = function (st, b, k) { return Math.min(b.varer[k], (b.har[k] || 0) + (st ? SIM.har(st, k) : 0)); };
  SIM.bestKlar = function (b, st) {
    if (!st || typeof st !== 'object') st = null;
    for (var k in b.varer) if (SIM.bestHar(st, b, k) < b.varer[k]) return false;
    return true;
  };
  var lever0 = SIM.lever;
  SIM.lever = function (st, i) {
    var b = st.best[i]; if (!b) return { ok: false, why: 'ukendt' };
    if (!SIM.bestKlar(b, st)) return { ok: false, why: 'mangler' };
    for (var k in b.varer) { var m = b.varer[k] - (b.har[k] || 0); if (m > 0) { tag(st, k, m); b.har[k] = b.varer[k]; } }
    return lever0(st, i);
  };

  /* ---------- foder fra laden ---------- */
  SIM.foderMangler = function (st, id) { return Math.max(0, SIM.foderNeed(st, id) - SIM.har(st, KG.DYR[id].foder)); };
  /* købt foder er dyrt: tre gange salgsprisen */
  SIM.foderPris = function (st, id) { return SIM.foderMangler(st, id) * KG.CROPS[KG.DYR[id].foder].pris * KG.REGLER.foderKoeb; };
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
    /* v0.28: drivhuset sår med egen såsæd fra laden, ellers købes frø */
    if (o.saeg && SIM.har(st, o.saeg) < 1 && st.moenter < o.froe) return false;
    return true;
  };
  SIM.prodView = function (st, id, now) {
    var p = st.prod[id];
    if (!SIM.bygLvl(st, id, now)) return { state: st.byg[id].doneAt ? 'bygger' : 'tom' };
    if (!p || !p.readyAt) return { state: 'klar_til' };
    var o = KG.BYG[id].opskrift[p.r];
    if (now >= p.readyAt) return { state: 'faerdig', r: p.r, ud: o.ud };
    return { state: 'laver', r: p.r, ud: o.ud, left: p.readyAt - now, frac: Math.max(0, Math.min(1, (now - p.startAt) / Math.max(1, p.readyAt - p.startAt))), blade: SIM.skyndPris(p.readyAt - now, SIM.SKYND.hus) };
  };
  SIM.prodStart = function (st, id, r, now) {
    var B = KG.BYG[id]; if (!B || !B.opskrift || !B.opskrift[r]) return { ok: false, why: 'ukendt' };
    SIM.bygTjek(st, now);
    if (!st.byg[id].lvl) return { ok: false, why: 'ikke_bygget' };
    var p = st.prod[id]; if (p && p.readyAt) return { ok: false, why: 'travl' };
    if (!SIM.kanLave(st, id, r)) return { ok: false, why: 'mangler' };
    var o = B.opskrift[r];
    for (var k in o.ind) tag(st, k, o.ind[k]);
    if (o.saeg) { if (SIM.har(st, o.saeg) >= 1) tag(st, o.saeg, 1); else st.moenter -= o.froe; }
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
    var c = SIM.skyndPris(p.readyAt - now, SIM.SKYND.hus); if (st.blade < c) return { ok: false, why: 'raad', blade: c };
    st.blade -= c; p.readyAt = now;
    return { ok: true, blade: c };
  };

  /* ---------- bestillinger kan også bede om forædlede varer ---------- */
  var bestVarer0 = SIM.bestVarer;
  SIM.bestVarer = function (st) {
    var v = bestVarer0(st);
    ['loebeaender'].forEach(function (d) { if (st.dyr[d] && st.dyr[d].n && v.indexOf(KG.DYR[d].giver) < 0) v.push(KG.DYR[d].giver); });
    if (st.dyr.faar && st.dyr.faar.n) v.push('uld');
    if (st.dyr.grise && st.dyr.grise.n && v.indexOf('bacon') < 0) v.push('bacon');   // v0.28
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
