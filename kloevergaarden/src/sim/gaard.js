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
  SIM.lagerN = function (st) { var n = 0; for (var k in st.lager) if (!(KG.KOELERUM && KG.KOELERUM[k])) n += st.lager[k]; return n; };   // v0.29: kølerummet tæller ikke med
  SIM.fri = function (st) { return Math.max(0, SIM.plads(st, st.last) - SIM.lagerN(st)); };
  SIM.har = function (st, vare) { return st.lager[vare] || 0; };
  /* v0.32 (Kaspers ønske 13/12): kan høsten være i laden? Ellers kan den ikke høstes. Kølerummets varer og øvebanen tæller ikke */
  SIM.kanGemme = function (st, vare, n) { if (SIM.inTut && SIM.inTut(st)) return true; if (!vare || (KG.KOELERUM && KG.KOELERUM[vare])) return true; return SIM.fri(st) >= n; };
  SIM.ikkePlads = function (st, vare, n) { return { ok: false, why: 'plads', vare: vare, n: n, fri: SIM.fri(st) }; };
  function tag(st, vare, n) { st.lager[vare] = (st.lager[vare] || 0) - n; if (st.lager[vare] <= 0) delete st.lager[vare]; }
  function laeg(st, vare, n) { if (n > 0) st.lager[vare] = (st.lager[vare] || 0) + n; }
  /* v0.13: al høst går i laden (undtagen i øvebanen, hvor den sælges som før).
     Er laden fuld, sælges resten med det samme. sidstGemt og sidstSolgt bruges af skærmen */
  SIM.sidstGemt = 0; SIM.sidstSolgt = 0;
  var earn0 = SIM.earn;
  /* salg uden at fylde bestillinger (de leveres fra laden) */
  SIM.salg = function (st, vare, n) {
    var v = Math.round(n * KG.CROPS[vare].pris * SIM.salgFaktor(st, vare)); if (n <= 0) return 0;   // V3.01: mestring giver 10 % mere
    st.moenter += v; st.stat.solgt += n; st.stat.tjent += v;
    return v;
  };
  SIM.earn = function (st, vare, n) {
    if (SIM.inTut(st)) { SIM.sidstGemt = 0; SIM.sidstSolgt = 0; return earn0(st, vare, n); }
    var g = KG.KOELERUM && KG.KOELERUM[vare] ? n : Math.min(n, SIM.fri(st)); laeg(st, vare, g);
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
  /* v0.34 (Kaspers ønske 13/12): "Sælg overskud" gemmer det, der skal bruges. Det, bestillingerne mangler,
     og råvarer til ét hold i de huse, man har bygget. Forædlede varer sælges aldrig her, de gemmes til butikken.
     Vil man sælge mere, vælger man varen og sælger 1, 5, 10 eller alle */
  SIM.behold = function (st, vare) {
    var n = 0;
    (st.best || []).forEach(function (b) { if (b && b.varer && b.varer[vare]) n += Math.max(0, b.varer[vare] - ((b.har && b.har[vare]) || 0)); });
    var hus = 0; (KG.HUSE || []).forEach(function (id) { if (st.byg[id] && st.byg[id].lvl) KG.BYG[id].opskrift.forEach(function (o) { if (o.ind[vare]) hus = Math.max(hus, o.ind[vare] * SIM.portion(st, id)); }); });   // V3.01: en hel portion
    return n + hus;
  };
  SIM.overskudSalg = function (st, vare) { if (KG.KOELERUM && KG.KOELERUM[vare]) return 0; return Math.max(0, SIM.overskud(st, vare) - SIM.behold(st, vare)); };
  SIM.saelgOverskud = function (st) {
    var m = 0, n = 0;
    Object.keys(st.lager).forEach(function (k) { var x = SIM.overskudSalg(st, k); if (x > 0) { var r = SIM.saelg(st, k, x); if (r.ok) { m += r.moenter; n += r.n; } } });
    return n ? { ok: true, n: n, moenter: m } : { ok: false, why: 'tom' };
  };
  SIM.overskudI = function (st) { var m = 0; for (var k in st.lager) m += SIM.overskudSalg(st, k) * KG.CROPS[k].pris; return m; };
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
    if (SIM.raevGemt && SIM.raevGemt(st, id, now)) return { ok: false, why: 'gemt' };   // V3.01: skræmt af ræven
    if (f.readyAt) return { ok: false, why: 'maet' };
    var pris = SIM.foderPris(st, id); if (st.moenter < pris) return { ok: false, why: 'raad', pris: pris };
    var fra = Math.min(SIM.foderNeed(st, id), SIM.har(st, D.foder));
    var r = feed0(st, id, now, buy);
    if (r.ok && fra) { tag(st, D.foder, fra); r.fraLade = fra; }
    return r;
  };

  /* ---------- forædling ---------- */
  /* V3.01: portion n (1, 2, 3 eller 5) ganger råvarer og udbytte. Uden n bruges husets valgte portion */
  var gange = function (m, n) { var o = {}; for (var k in m) o[k] = m[k] * n; return o; };
  /* drivhuset: én såsæd pr. portion fra laden, resten købes som frø */
  var froePris = function (st, o, n) { return o.saeg ? Math.max(0, n - SIM.har(st, o.saeg)) * o.froe : 0; };
  SIM.kanLave = function (st, id, r, n) {
    var o = KG.BYG[id].opskrift[r]; if (!o) return false;
    if (SIM.cropOpen && !SIM.opskriftAaben(st, o)) return false;   // V3.01 del A: agurker i drivhuset kræver, at man har fået agurker
    if (n == null) n = SIM.portionFor(st, id, r);   // V3.07
    if (!SIM.portionOk(st, id, r, n)) return false;
    for (var k in o.ind) if (SIM.har(st, k) < o.ind[k] * n) return false;
    /* v0.28: drivhuset sår med egen såsæd fra laden, ellers købes frø */
    if (o.saeg && st.moenter < froePris(st, o, n)) return false;
    return true;
  };
  /* v0.29 (Kaspers ønske 12/12): et hus har en plads pr. trin. Plads 0 er st.prod[id], resten ligger i st.prodX[id] */
  var TOM = function () { return { r: 0, startAt: 0, readyAt: 0 }; };
  /* V3.04: nogle huse har to pladser fra start (KG.START_PLADSER) */
  /* V3.05: er opskriften låst op? kraever: en afgrøde. kraeverTrae: en slags træ */
  SIM.opskriftNiveau = function (o) { return o.kraeverTrae ? SIM.traeNiveau(o.kraeverTrae) : o.kraever ? SIM.niveauFor('afgroede', o.kraever) : 0; };
  /* V3.08 (Kaspers ønske 20/12): alle opskrifter er åbne, så snart huset står. Ingen niveaukrav på mel, rugbrød, pæremost, syltetøj eller agurker */
  SIM.opskriftAaben = function (st, o) { return true; };
  SIM.pladser = function (st, id, now) { var L = KG.BYG[id] && KG.BYG[id].opskrift ? Math.max(0, SIM.bygLvl(st, id, now)) : 0; return L ? L + ((KG.START_PLADSER && KG.START_PLADSER[id]) || 1) - 1 : 0; };
  SIM.slot = function (st, id, i) {
    if (!i) return st.prod[id] || (st.prod[id] = TOM());
    var X = st.prodX || (st.prodX = {}), a = X[id] || (X[id] = []);
    while (a.length < i) a.push(TOM());
    return a[i - 1];
  };
  SIM.slotView = function (st, id, i, now) {
    var p = SIM.slot(st, id, i);
    if (!p.readyAt) return { i: i, state: 'ledig' };
    var o = KG.BYG[id].opskrift[p.r], n = p.n || 1, ud = gange(o.ud, n);
    if (now >= p.readyAt) return { i: i, state: 'faerdig', r: p.r, ud: ud, n: n };
    return { i: i, state: 'laver', r: p.r, ud: ud, n: n, left: p.readyAt - now, frac: Math.max(0, Math.min(1, (now - p.startAt) / Math.max(1, p.readyAt - p.startAt))), blade: SIM.skyndPris(p.readyAt - now, SIM.SKYND.hus) };
  };
  SIM.slots = function (st, id, now) { var n = SIM.pladser(st, id, now), out = []; for (var i = 0; i < n; i++) out.push(SIM.slotView(st, id, i, now)); return out; };
  /* samlet: færdig, hvis én plads er færdig. Laver, hvis alle er i gang. Ellers klar til at starte */
  SIM.prodView = function (st, id, now) {
    if (!SIM.bygLvl(st, id, now)) return { state: st.byg[id].doneAt ? 'bygger' : 'tom' };
    var S = SIM.slots(st, id, now), f = null, l = null, ledige = 0;
    S.forEach(function (v) { if (v.state === 'faerdig' && !f) f = v; else if (v.state === 'laver' && (!l || v.left < l.left)) l = v; else if (v.state === 'ledig') ledige++; });
    if (f) return { state: 'faerdig', r: f.r, ud: f.ud, i: f.i, ledige: ledige, n: S.length };
    if (ledige) return { state: 'klar_til', ledige: ledige, n: S.length, laver: l };
    return { state: 'laver', r: l.r, ud: l.ud, i: l.i, left: l.left, frac: l.frac, blade: l.blade, ledige: 0, n: S.length };
  };
  SIM.prodStart = function (st, id, r, now, n) {
    var B = KG.BYG[id]; if (!B || !B.opskrift || !B.opskrift[r]) return { ok: false, why: 'ukendt' };
    SIM.bygTjek(st, now);
    if (!st.byg[id].lvl) return { ok: false, why: 'ikke_bygget' };
    if (n == null) n = SIM.portionFor(st, id, r);   // V3.07
    if (SIM.portioner(st, id).indexOf(n) < 0) return { ok: false, why: 'portion' };
    if (!SIM.portionOk(st, id, r, n)) return { ok: false, why: 'lang' };
    var pl = SIM.pladser(st, id, now), i = -1;
    for (var j = 0; j < pl; j++) if (!SIM.slot(st, id, j).readyAt) { i = j; break; }
    if (i < 0) return { ok: false, why: 'travl' };
    if (!SIM.kanLave(st, id, r, n)) return { ok: false, why: 'mangler' };
    var o = B.opskrift[r], tid = SIM.prodTid(st, id, r, n);
    for (var k in o.ind) tag(st, k, o.ind[k] * n);
    if (o.saeg) { var fp = froePris(st, o, n); tag(st, o.saeg, Math.min(n, SIM.har(st, o.saeg))); st.moenter -= fp; }
    var p = SIM.slot(st, id, i); p.r = r; p.n = n; p.tid = tid; p.startAt = now; p.readyAt = now + tid * 1000;
    tael(st, 'prod_' + id);
    return { ok: true, readyAt: p.readyAt, i: i, n: n, tid: tid };
  };
  /* henter én plads (i) eller alle færdige pladser. V3.01: tiden tæller med i husets mestring */
  SIM.prodHent = function (st, id, now, i) {
    var n = SIM.pladser(st, id, now), idx = [];
    for (var j = 0; j < Math.max(n, 1); j++) { if (i != null && j !== i) continue; var p = SIM.slot(st, id, j); if (p.readyAt && now >= p.readyAt) idx.push(j); }
    if (!idx.length) return { ok: false, why: 'ikke_klar' };
    var sum = {}, moenter = 0, gemt = 0, por = 1, st0 = SIM.mestring(st, id);
    idx.forEach(function (j) {
      var p = SIM.slot(st, id, j), o = KG.BYG[id].opskrift[p.r], m = p.n || 1;
      for (var k in o.ud) { var u = o.ud[k] * m; moenter += SIM.earn(st, k, u); gemt += SIM.sidstGemt; sum[k] = (sum[k] || 0) + u; tael(st, 'hoest_' + k, u); }
      SIM.mestTael(st, id, p.tid || o.tid); por = Math.max(por, m);
      p.r = 0; p.startAt = 0; p.readyAt = 0; delete p.n; delete p.tid;
    });
    var r = { ok: true, ud: Object.keys(sum).map(function (k) { return { vare: k, n: sum[k] }; }), moenter: moenter, gemt: gemt, antal: idx.length, portion: por };
    var st1 = SIM.mestring(st, id); if (st1 > st0) { r.stjerne = st1; r.mester = KG.MESTRING.mester[id]; }
    return r;
  };
  /* gør én plads færdig med kløverblade (uden i: den, der er tættest på at blive færdig) */
  SIM.prodSkynd = function (st, id, now, i) {
    if (i == null) { var pv = SIM.prodView(st, id, now); i = pv.state === 'laver' ? pv.i : pv.laver ? pv.laver.i : -1; }
    if (i < 0 || i >= SIM.pladser(st, id, now)) return { ok: false, why: 'ikke' };
    var p = SIM.slot(st, id, i); if (!p.readyAt || now >= p.readyAt) return { ok: false, why: 'ikke' };
    var c = SIM.skyndPris(p.readyAt - now, SIM.SKYND.hus); if (st.blade < c) return { ok: false, why: 'raad', blade: c };
    st.blade -= c; p.readyAt = now;
    return { ok: true, blade: c };
  };

  /* ---------- portioner (V3.01, forslag 4, som i FarmVille 2) ----------
     st.port[id] = { lvl, n }. lvl: hvor mange gange huset er opgraderet (0 til 3). n: den valgte portion */
  SIM.portLvl = function (st, id) { var p = st.port && st.port[id]; return p ? Math.max(0, Math.min(KG.PORTION.length - 1, p.lvl | 0)) : 0; };
  SIM.portioner = function (st, id) { return KG.PORTION.slice(0, SIM.portLvl(st, id) + 1).map(function (q) { return q.n; }); };
  SIM.portion = function (st, id) { var p = st.port && st.port[id], n = (p && p.n) || 1; return SIM.portioner(st, id).indexOf(n) >= 0 ? n : 1; };
  SIM.portionData = function (n) { for (var i = 0; i < KG.PORTION.length; i++) if (KG.PORTION[i].n === n) return KG.PORTION[i]; return KG.PORTION[0]; };
  /* tiden rundes som alt andet: fra 1 time ned til hele halve timer, under 1 time til hele minutter */
  SIM.rundTid = function (s) { return s >= 3600 ? Math.floor(s / 1800) * 1800 : Math.max(60, Math.round(s / 60) * 60); };
  SIM.prodTid = function (st, id, r, n) {
    var o = KG.BYG[id].opskrift[r]; if (!o) return 0;
    var f = SIM.portionData(n || 1).tid * (SIM.mestring(st, id) >= 3 ? KG.MESTRING.tid : 1);
    return f === 1 ? o.tid : SIM.rundTid(o.tid * f);
  };
  SIM.portionOk = function (st, id, r, n) { return !n || n === 1 || SIM.prodTid(st, id, r, n) <= (KG.TID_MAX || Infinity); };   // én ad gangen kan altid laves
  /* V3.07 (Kaspers fejlmelding 19/12): en for lang portion låste opskriften (rugbrød og ribsgele med portion 2).
     Nu laver huset den største portion, der kan nås til den opskrift, og mindst én ad gangen */
  SIM.portionFor = function (st, id, r, n) {
    var ps = SIM.portioner(st, id), i = ps.indexOf(n == null ? SIM.portion(st, id) : n); if (i < 0) i = 0;
    while (i > 0 && (!SIM.portionOk(st, id, r, ps[i]) || !harNok(st, id, r, ps[i]))) i--;
    return ps[i] || 1;
  };
  /* V3.08 (Kaspers fejlmelding 20/12: mel og ribsgele kunne pludselig ikke laves): en stor portion kræver mange råvarer
     (portion 3 mel = 30 korn). Har man ikke nok, laver huset den største portion, man har råvarer til, og mindst 1 */
  var harNok = function (st, id, r, n) {
    var o = KG.BYG[id].opskrift[r]; if (!o) return false;
    for (var k in o.ind) if (SIM.har(st, k) < o.ind[k] * n) return false;
    if (o.saeg && st.moenter < froePris(st, o, n)) return false;
    return true;
  };
  /* kan portionen bruges til mindst én af husets opskrifter? */
  SIM.portionMulig = function (st, id, n) { return KG.BYG[id].opskrift.some(function (o, r) { return SIM.portionOk(st, id, r, n); }); };
  SIM.vaelgPortion = function (st, id, n) {
    if (SIM.portioner(st, id).indexOf(n) < 0) return { ok: false, why: 'laast' };
    if (!SIM.portionMulig(st, id, n)) return { ok: false, why: 'lang' };
    var P = st.port || (st.port = {}), p = P[id] || (P[id] = { lvl: 0, n: 1 }); p.n = n;
    return { ok: true, n: n };
  };
  /* næste opgradering: pris i mønter og kløverblade, og materialer, hvis del C er med */
  SIM.portionNaeste = function (st, id) {
    var L = SIM.portLvl(st, id), q = KG.PORTION[L + 1]; if (!q) return null;
    var ren = KG.BYG[id].lvl[0].pris.moenter, v = { n: q.n, trin: L + 1, pris: { moenter: Math.round(ren * q.x / 50) * 50, blade: q.blade } };
    if (SIM.harMat && KG.PORTION_MAT[id]) { v.mat = {}; v.mat[KG.PORTION_MAT[id]] = q.mat; }
    return v;
  };
  SIM.portionKoeb = function (st, id, now) {
    if (!KG.BYG[id] || !KG.BYG[id].opskrift) return { ok: false, why: 'ukendt' };
    if (!SIM.bygLvl(st, id, now)) return { ok: false, why: 'ikke_bygget' };
    var v = SIM.portionNaeste(st, id); if (!v) return { ok: false, why: 'fuld' };
    if (!SIM.afford(st, v.pris)) return { ok: false, why: 'raad' };
    if (v.mat && !SIM.harMat(st, v.mat)) return { ok: false, why: 'mat', mat: v.mat };
    SIM.pay(st, v.pris); if (v.mat && SIM.brugMat) SIM.brugMat(st, v.mat);
    var P = st.port || (st.port = {}), p = P[id] || (P[id] = { lvl: 0, n: 1 }); p.lvl = v.trin;
    if (SIM.portionMulig(st, id, v.n)) p.n = v.n;   // den nye portion vælges, hvis den kan bruges
    tael(st, 'portion_' + id);
    return { ok: true, n: v.n, valgt: p.n };
  };

  /* ---------- mestring (V3.01, forslag 5, som i Hay Day) ----------
     st.mest[id] = sekunder i produktion, talt når varen hentes. 2, 8 og 24 timer giver 1, 2 og 3 stjerner */
  SIM.mestTael = function (st, id, s) { var M = st.mest || (st.mest = {}); M[id] = (M[id] || 0) + Math.max(0, s || 0); };
  SIM.mestring = function (st, id) {
    var t = ((st.mest && st.mest[id]) || 0) / 3600, T = KG.MESTRING.timer, n = 0;
    for (var i = 0; i < T.length; i++) if (t >= T[i]) n = i + 1;
    return n;
  };
  SIM.mestView = function (st, id) {
    var t = ((st.mest && st.mest[id]) || 0) / 3600, n = SIM.mestring(st, id), T = KG.MESTRING.timer, fra = n ? T[n - 1] : 0, til = T[n];
    return { stjerner: n, timer: t, naeste: til == null ? null : til, mangler: til == null ? 0 : Math.max(0, til - t), frac: til == null ? 1 : Math.max(0, Math.min(1, (t - fra) / (til - fra))) };
  };
  /* hvilket hus laver varen? (drivhuset laver tomater og jordbær) */
  var VARE_HUS = null;
  SIM.vareHus = function (vare) {
    if (!VARE_HUS) { VARE_HUS = {}; (KG.HUSE || []).forEach(function (id) { (KG.BYG[id].opskrift || []).forEach(function (o) { for (var k in o.ud) if (!VARE_HUS[k]) VARE_HUS[k] = id; }); }); }
    return VARE_HUS[vare] || null;
  };
  /* stjerne 1: 10 % mere i salg af husets varer */
  SIM.salgFaktor = function (st, vare) { var h = st && SIM.vareHus(vare); return h && SIM.mestring(st, h) >= 1 ? KG.MESTRING.salg : 1; };
  /* en mark med sund jord (godt sædskifte) får en lille stjerne */
  SIM.markStjerne = function (st, p) { return !!(p && p.open && p.soil >= KG.MESTRING.mark); };

  /* ---------- gårdbutikken (v0.29) ----------
     Hver hylde har én slags vare, højst HYLDE stk. Kunderne køber ét stk. ad gangen. Jo dyrere varen er, jo længere går der.
     De betaler halvanden gang laden pris, og pengene ligger i kassen, til man henter dem. Det sker også, mens man er væk */
  SIM.HYLDE = 5;
  SIM.hylder = function (st, now) { var L = SIM.bygLvl(st, 'gaardbutik', now); return L ? KG.BYG.gaardbutik.lvl[L - 1].hylder : 0; };
  /* V3.05: frugt og bær har plads til flere på en hylde og sælges hurtigere (KG.BUTIK_FRUGT) */
  SIM.butikFrugt = function (vare) { return KG.BUTIK_FRUGT.indexOf(vare) >= 0; };
  SIM.hyldePlads = function (vare) { return SIM.butikFrugt(vare) ? KG.BUTIK_FRUGT_R.plads : SIM.HYLDE; };
  SIM.butikTid = function (vare) { var R = KG.BUTIK_FRUGT_R; return SIM.butikFrugt(vare) ? R.start + KG.CROPS[vare].pris * R.gange : 600 + KG.CROPS[vare].pris * 8; };
  SIM.butikPris = function (vare, st) { return Math.round(KG.CROPS[vare].pris * 1.5 * SIM.salgFaktor(st, vare) * (st && KG.oeFaktor ? KG.oeFaktor(st) : 1)); };   // V3.01: mestring (del B) og Ø-mærket (del F)
  SIM.butikTjek = function (st, now) {
    var B = st.butik, solgt = 0;
    B.hylder.forEach(function (h) {
      while (h.vare && h.n > 0 && h.next && now >= h.next) { h.n--; B.kasse += SIM.butikPris(h.vare, st); B.solgt++; solgt++; h.next += SIM.butikTid(h.vare) * 1000; }
      if (h.vare && h.n <= 0) { h.vare = null; h.n = 0; h.next = 0; }
    });
    return solgt;
  };
  SIM.hylde = function (st, i) { var a = st.butik.hylder; while (a.length <= i) a.push({ vare: null, n: 0, next: 0 }); return a[i]; };
  SIM.butikView = function (st, now) {
    SIM.butikTjek(st, now);
    var n = SIM.hylder(st, now), out = [];
    for (var i = 0; i < n; i++) {
      var h = SIM.hylde(st, i), v = { i: i, vare: h.vare, n: h.n };
      if (h.vare) { var T = SIM.butikTid(h.vare) * 1000; v.left = Math.max(0, h.next - now); v.frac = Math.max(0, Math.min(1, 1 - v.left / T)); v.helt = v.left + (h.n - 1) * T; }
      out.push(v);
    }
    return { hylder: out, kasse: st.butik.kasse, tomme: out.filter(function (v) { return !v.vare; }).length };
  };
  /* de varer i laden, der kan stå i butikken */
  SIM.butikKan = function (st) { return KG.BUTIK_VARER.filter(function (k) { return KG.CROPS[k] && SIM.har(st, k) > 0; }); };
  SIM.butikStil = function (st, i, vare, n, now) {
    if (i >= SIM.hylder(st, now)) return { ok: false, why: 'ingen_hylde' };
    if (KG.BUTIK_VARER.indexOf(vare) < 0 || !KG.CROPS[vare]) return { ok: false, why: 'ukendt' };
    SIM.butikTjek(st, now);
    var h = SIM.hylde(st, i); if (h.vare && h.vare !== vare) return { ok: false, why: 'optaget' };
    var P = SIM.hyldePlads(vare); n = Math.min(n == null ? P : n, P - h.n, SIM.har(st, vare)); if (n <= 0) return { ok: false, why: SIM.har(st, vare) ? 'fuld' : 'tom' };
    tag(st, vare, n);
    if (!h.vare) { h.vare = vare; h.next = now + SIM.butikTid(vare) * 1000; }
    h.n += n; tael(st, 'butik_stil', n);
    return { ok: true, n: n, vare: vare };
  };
  /* tag resten ned igen og læg det i laden */
  SIM.butikTom = function (st, i, now) {
    SIM.butikTjek(st, now);
    var h = SIM.hylde(st, i); if (!h.vare) return { ok: false };
    var v = h.vare, n = h.n; laeg(st, v, n); h.vare = null; h.n = 0; h.next = 0;
    return { ok: true, vare: v, n: n };
  };
  SIM.butikKasse = function (st, now) {
    SIM.butikTjek(st, now);
    var m = st.butik.kasse; if (!m) return { ok: false, why: 'tom' };
    st.moenter += m; st.stat.tjent += m; st.butik.kasse = 0; tael(st, 'butik_kasse');
    return { ok: true, moenter: m };
  };

  /* ---------- bestillinger kan også bede om forædlede varer ---------- */
  var bestVarer0 = SIM.bestVarer;
  SIM.bestVarer = function (st) {
    var v = bestVarer0(st);
    ['loebeaender'].forEach(function (d) { if (st.dyr[d] && st.dyr[d].n && v.indexOf(KG.DYR[d].giver) < 0) v.push(KG.DYR[d].giver); });
    if (st.dyr.faar && st.dyr.faar.n) v.push('uld');
    if (st.dyr.grise && st.dyr.grise.n && v.indexOf('bacon') < 0) v.push('bacon');   // v0.28
    /* V3.07 (Kaspers fejlmelding 19/12): en forædlet vare kommer kun på sedlerne, når hele kæden kan laves:
       huset er bygget, opskriften er låst op, og alle råvarer kan skaffes. Rugbrød kræver altså også møllen og rug,
       ribsgele kræver ribsbuske, pæremost pæretræer og honningkager honning og smør. Gentages, til intet nyt kommer til */
    var nyt = true;
    while (nyt) {
      nyt = false;
      KG.HUSE.forEach(function (id) {
        if (!st.byg[id] || !st.byg[id].lvl) return;
        KG.BYG[id].opskrift.forEach(function (o) {
          if (!SIM.opskriftAaben(st, o)) return;
          for (var k in o.ind) if (v.indexOf(k) < 0) return;
          for (var u in o.ud) if (v.indexOf(u) < 0) { v.push(u); nyt = true; }
        });
      });
    }
    return v;
  };

  /* ---------- erfaring ---------- */
  function xp(name, amount) {
    var f = SIM[name];
    SIM[name] = function (st) { var r = f.apply(this, arguments); if (r && r.ok && amount) { r.xp = amount; r.nyt = SIM.addXP(st, amount); } return r; };
  }
  var X = KG.XP;
  xp('bygStart', X.byg); xp('prodStart', X.start); xp('butikKasse', X.hent);
  /* V3.01: hent giver erfaring gange portionen, og halvanden gang med husets stjerne 2 */
  var hent0 = SIM.prodHent;
  SIM.prodHent = function (st, id) {
    var r = hent0.apply(this, arguments); if (!r || !r.ok || !X.hent) return r;
    r.xp = Math.round(X.hent * (r.portion || 1) * (SIM.mestring(st, id) >= 2 ? KG.MESTRING.xp : 1)); r.nyt = SIM.addXP(st, r.xp);
    return r;
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
