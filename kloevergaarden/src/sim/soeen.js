/* ============================================================
   KLØVERGÅRDEN · sim/soeen.js  (V3.07, Kaspers ønske 19/12 2026)
   Søens regler. Ren logik som de andre sim-filer (kører også i Node).
   Tallene står i src/data/soeen.js.

   st.soe = {
     traer: [{ stub, klarAt }]         søskoven: voksent træ (stub 0 og klarAt <= nu), stub, eller ungt træ, der vokser
     siv: [klarAt], pil: [klarAt]      sivbælterne og pilebuskene
     net: [{ klarAt }], ruser: [...]   klarAt 0 = i bådhuset. Ellers ude i søen til klarAt
     handel: { hylder: [{ vare, n, next }], kasse, solgt }
     bod: { n, next, kasse, solgt }     brændeboden ved fiskeboden (V3.15)
     natur: { id: blad }               tidspunktet for næste kløverblad fra redekurven og flagermuskassen
     kurv: 0 eller 1                    svampekurvens størrelse
     bog: { art: { n, max } }           fiskebogen og svampebogen
     dag: { d, blade, bad, odder }      dagens kløverblade fra minispil, bad og odder
     affald: n                          samlet affald i alt
     gaest: { id, maal, til }           hejren eller minken, mens man er ved søen
     seed                               fast tilfældighed til nettet og ruserne
   }
   Plager og gæster kommer kun, mens man er ved søen (skærmen kalder SIM.soeTick).
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {}, S = KG.SOE;
  if (!S) return;
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };
  var xp = function (st, n) { return n && SIM.addXP ? SIM.addXP(st, n) : 0; };
  var X = S.xp;

  /* ---------- tilstanden ---------- */
  function tom(now) {
    return {
      traer: KG.SOE_TRAER.map(function () { return { stub: 0, klarAt: 0 }; }),
      siv: KG.SOE_SIV.map(function () { return 0; }), pil: KG.SOE_PIL.map(function () { return 0; }),
      net: [{ klarAt: 0 }, { klarAt: 0 }, { klarAt: 0 }], ruser: [0, 1, 2, 3, 4, 5].map(function () { return { klarAt: 0 }; }),
      handel: { hylder: [], kasse: 0, solgt: 0 }, bod: { n: 0, next: 0, kasse: 0, solgt: 0 }, natur: {}, kurv: 0, bog: {}, dag: { d: '', blade: 0, bad: 0, odder: 0 },
      affald: 0, besoeg: 0, seed: 7919, gaest: null, set: {}
    };
  }
  SIM.soeSikr = function (st, now) {
    var t = tom(now), s = st.soe;
    if (!s || typeof s !== 'object') { st.soe = t; return st.soe; }
    for (var k in t) if (s[k] == null || typeof s[k] !== typeof t[k]) s[k] = t[k];
    ['traer', 'siv', 'pil', 'net', 'ruser'].forEach(function (k) { if (!Array.isArray(s[k])) s[k] = t[k]; while (s[k].length < t[k].length) s[k].push(t[k][s[k].length]); s[k].length = t[k].length; });
    if (!Array.isArray(s.handel.hylder)) s.handel.hylder = [];
    return s;
  };
  /* gemmet: nye gårde og gamle gem får st.soe */
  if (KG.STATE && !KG.STATE.soeV) {
    var fresh0 = KG.STATE.fresh, migrate0 = KG.STATE.migrate;
    KG.STATE.fresh = function (now) { var s = fresh0(now); s.soe = tom(now); return s; };
    KG.STATE.migrate = function (o, now) {
      var s = migrate0(o, now);
      s.soe = tom(now);
      if (o && typeof o === 'object' && o.soe && typeof o.soe === 'object') {
        try { s.soe = JSON.parse(JSON.stringify(o.soe)); } catch (e) { s.soe = tom(now); }
        SIM.soeSikr(s, now);
        var num = function (v) { v = Number(v); return isFinite(v) && v > 0 ? Math.min(v, now + 7 * 864e5) : 0; };
        s.soe.traer.forEach(function (q) { q.klarAt = q.stub ? 0 : num(q.klarAt); q.stub = 0;   /* V3.14: stubbene er væk, træet står der igen */ });
        s.soe.siv = s.soe.siv.map(num); s.soe.pil = s.soe.pil.map(num);
        s.soe.net.forEach(function (q) { q.klarAt = num(q.klarAt); }); s.soe.ruser.forEach(function (q) { q.klarAt = num(q.klarAt); });
        { var bo = s.soe.bod; bo.n = Math.min(48, Math.floor(num(bo.n))); bo.next = num(bo.next); bo.kasse = Math.floor(num(bo.kasse)); bo.solgt = Math.floor(num(bo.solgt)); if (bo.n && !bo.next) bo.next = now + KG.SOE_BRAENDEBOD.tid * 1000; }
        s.soe.gaest = null;
      }
      if (o && o.omraader && o.omraader.soeen) s.omraader.soeen = true;
      return s;
    };
    KG.STATE.soeV = 1;
  }

  /* ---------- tid, sæson og tilfældighed ---------- */
  /* måned 1 til 12 og dag i dansk tid (cirka: UTC plus en time) */
  SIM.soeDato = function (now) { var d = new Date(now + 3600e3); return { m: d.getUTCMonth() + 1, d: d.getUTCDate(), key: d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate() }; };
  SIM.soeIs = function (now) {
    if (typeof location !== 'undefined' && /[?&#]is[=-]?1/.test(location.search + location.hash)) return true;
    if (KG.SOE_IS != null) return !!KG.SOE_IS;
    var m = SIM.soeDato(now).m; return m === 1 || m === 2;
  };
  SIM.krebsFaktor = function (now) { var m = SIM.soeDato(now).m; return m >= 7 && m <= 9 ? 1.5 : m === 12 || m <= 2 ? 0.5 : 1; };
  SIM.soeFredet = function (art, now) {
    var F = KG.SOE_FISK[art], f = F && F.fred; if (!f) return false;
    var d = SIM.soeDato(now), x = d.m * 100 + d.d; return x >= f[0] * 100 + f[1] && x <= f[2] * 100 + f[3];
  };
  /* skal fisken sættes ud? 'maal' (for lille), 'fred' (fredet) eller '' */
  SIM.soeSkalUd = function (art, cm, now) {
    var F = KG.SOE_FISK[art]; if (!F) return '';
    if (SIM.soeFredet(art, now)) return 'fred';
    if (F.maal && cm < F.maal) return 'maal';
    return '';
  };
  var rnd = function (s) { var x = (s.seed = (s.seed * 16807) % 2147483647); return (x - 1) / 2147483646; };
  var vaelg = function (s, vaegt) { var sum = 0, k; for (k in vaegt) sum += vaegt[k]; var r = rnd(s) * sum; for (k in vaegt) { r -= vaegt[k]; if (r < 0) return k; } return k; };

  /* ---------- åben ---------- */
  SIM.soeAaben = function (st) { return !!(st.omraader && st.omraader.soeen); };
  SIM.soeKanAabne = function (st) { return !SIM.soeAaben(st) && st.niveau >= S.niveau; };
  SIM.soeAabn = function (st, now) {
    if (SIM.soeAaben(st)) return { ok: false, why: 'ejer' };
    if (st.niveau < S.niveau) return { ok: false, why: 'niveau', niveau: S.niveau };
    if (!SIM.afford(st, S.pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, S.pris); st.omraader.soeen = true; SIM.soeSikr(st, now); tael(st, 'soe_aaben');
    return { ok: true };
  };

  /* ---------- kløverblade med dagens loft ---------- */
  SIM.soeDag = function (st, now) { var s = SIM.soeSikr(st, now), k = SIM.soeDato(now).key; if (s.dag.d !== k) s.dag = { d: k, blade: 0, bad: 0, odder: 0 }; return s.dag; };
  SIM.soeBlad = function (st, now, n) {
    var d = SIM.soeDag(st, now), m = Math.max(0, Math.min(n || 1, S.bladeDag - d.blade));
    d.blade += m; st.blade += m; return m;
  };

  /* ---------- priser med varer fra laden ----------
     En pris kan have lager: { tagroer: 6 }. SIM.afford og SIM.pay tager det med (ligesom mat i del C) */
  var afford1 = SIM.afford, pay1 = SIM.pay;
  SIM.harLager = function (st, krav) { for (var k in (krav || {})) if ((st.lager[k] || 0) < krav[k]) return false; return true; };
  SIM.afford = function (st, pris) { return afford1(st, pris) && (!pris || !pris.lager || SIM.harLager(st, pris.lager)); };
  SIM.pay = function (st, pris) { pay1(st, pris); if (pris && pris.lager) for (var k in pris.lager) { st.lager[k] -= pris.lager[k]; if (st.lager[k] <= 0) delete st.lager[k]; } };
  /* et trin kan kræve sit eget niveau (bådhuset og fiskehandleren) */
  var bygStart0 = SIM.bygStart;
  SIM.trinNiveau = function (st, id) { var B = KG.BYG[id], b = st.byg[id], nx = B && b && B.lvl[b.lvl]; return Math.max(B ? B.niveau || 1 : 1, (nx && nx.niveau) || 0); };
  SIM.bygStart = function (st, id, now) {
    var B = KG.BYG[id];
    if (B && B.sted === 'soeen') { if (!SIM.soeAaben(st)) return { ok: false, why: 'laast' }; var nv = SIM.trinNiveau(st, id); if (st.niveau < nv) return { ok: false, why: 'niveau', niveau: nv }; }
    return bygStart0.apply(this, arguments);
  };

  /* ---------- søskoven ---------- */
  SIM.traeView = function (st, i, now) {
    var q = SIM.soeSikr(st, now).traer[i], T = KG.SOE_TRAER[i];
    if (q.stub) return { i: i, state: 'stub', art: T.art };
    if (q.klarAt && now < q.klarAt) return { i: i, state: 'vokser', art: T.art, left: q.klarAt - now, frac: 1 - (q.klarAt - now) / (S.traeVokse * 1000) };
    return { i: i, state: 'voksen', art: T.art };
  };
  SIM.soeFaeld = function (st, i, now) {
    var v = SIM.traeView(st, i, now); if (v.state !== 'voksen') return { ok: false, why: v.state };
    var q = st.soe.traer[i], U = KG.SOE_TRAE_ART[v.art].ud, ud = [];
    q.stub = 1; q.klarAt = 0;
    for (var k in U) { SIM.earn(st, k, U[k]); ud.push({ vare: k, n: U[k] }); }
    if (SIM.giveMat) SIM.giveMat(st, 'kvas', 1);
    tael(st, 'soe_faeld'); tael(st, 'faeld_' + v.art);
    return { ok: true, ud: ud, art: v.art, xp: X.faeld, nyt: xp(st, X.faeld) };
  };
  SIM.soePlant = function (st, i, now) {
    var q = SIM.soeSikr(st, now).traer[i]; if (!q.stub) return { ok: false, why: 'ikke_stub' };
    q.stub = 0; q.klarAt = now + S.traeVokse * 1000; tael(st, 'soe_plant');
    return { ok: true, klarAt: q.klarAt, xp: X.plant, nyt: xp(st, X.plant) };
  };
  /* V3.14 (Kaspers ønske 22/12): skovhugst er ét område med et lille spil (screens/soe_skov.js).
     klar: træerne, der er store nok. left: til det næste er vokset. Et fældet træ plantes igen med det samme.
     perfekt (tre stjerner) giver en ekstra stamme */
  SIM.skovView = function (st, now) {
    var klar = [], left = 0;
    KG.SOE_TRAER.forEach(function (T, i) { var v = SIM.traeView(st, i, now); if (v.state === 'stub') { SIM.soePlant(st, i, now); v = SIM.traeView(st, i, now); } if (v.state === 'voksen') klar.push(i); else if (!left || v.left < left) left = v.left; });
    return { klar: klar, n: KG.SOE_TRAER.length, left: left, frac: left ? 1 - left / (S.traeVokse * 1000) : 1 };
  };
  SIM.skovFaeld = function (st, i, now, perfekt) {
    var r = SIM.soeFaeld(st, i, now); if (!r.ok) return r;
    SIM.soePlant(st, i, now); tael(st, 'soe_skovhugst');
    if (perfekt) { SIM.earn(st, 'stamme', 1); r.ud[0].n++; tael(st, 'soe_skov_perfekt'); }
    r.perfekt = !!perfekt; return r;
  };
  /* ---------- siv og pil ---------- */
  var gror = function (liste, i, now, tid) { var k = liste[i]; return k && now < k ? { klar: false, left: k - now, frac: 1 - (k - now) / (tid * 1000) } : { klar: true }; };
  SIM.sivView = function (st, i, now) { return gror(SIM.soeSikr(st, now).siv, i, now, S.sivIgen); };
  SIM.pilView = function (st, i, now) { return gror(SIM.soeSikr(st, now).pil, i, now, S.pilIgen); };
  SIM.soeSiv = function (st, i, now) {
    if (!SIM.sivView(st, i, now).klar) return { ok: false, why: 'vokser' };
    st.soe.siv[i] = now + S.sivIgen * 1000; SIM.earn(st, 'tagroer', 3); tael(st, 'soe_siv');
    return { ok: true, ud: [{ vare: 'tagroer', n: 3 }], xp: X.siv, nyt: xp(st, X.siv) };
  };
  SIM.soePil = function (st, i, now) {
    if (!SIM.pilView(st, i, now).klar) return { ok: false, why: 'vokser' };
    st.soe.pil[i] = now + S.pilIgen * 1000; SIM.earn(st, 'pil', 3); tael(st, 'soe_pil');
    return { ok: true, ud: [{ vare: 'pil', n: 3 }], xp: X.pil, nyt: xp(st, X.pil) };
  };

  /* ---------- båden: net og ruser ---------- */
  SIM.baadLvl = function (st, now) { return SIM.bygLvl(st, 'baadhus', now); };
  SIM.antalNet = function (st, now) { var L = SIM.baadLvl(st, now); return L ? KG.BYG.baadhus.lvl[L - 1].net : 0; };
  SIM.antalRuser = function (st, now) { var L = SIM.baadLvl(st, now); return L ? KG.BYG.baadhus.lvl[L - 1].ruser : 0; };
  var redView = function (q, tid, now) { return !q.klarAt ? { state: 'hjemme' } : now >= q.klarAt ? { state: 'klar' } : { state: 'ude', left: q.klarAt - now, frac: 1 - (q.klarAt - now) / (tid * 1000) }; };
  SIM.netView = function (st, i, now) { return redView(SIM.soeSikr(st, now).net[i], S.netTid, now); };
  SIM.ruseView = function (st, i, now) { var v = redView(SIM.soeSikr(st, now).ruser[i], S.ruseTid, now); if (SIM.soeIs(now) && v.state === 'hjemme') v.is = true; return v; };
  SIM.netSaet = function (st, i, now) {
    if (i >= SIM.antalNet(st, now)) return { ok: false, why: 'laast' };
    var q = SIM.soeSikr(st, now).net[i]; if (q.klarAt) return { ok: false, why: 'ude' };
    q.klarAt = now + S.netTid * 1000; tael(st, 'soe_net_saet');
    return { ok: true, klarAt: q.klarAt };
  };
  SIM.ruseSaet = function (st, i, now) {
    if (i >= SIM.antalRuser(st, now)) return { ok: false, why: 'laast' };
    if (SIM.soeIs(now)) return { ok: false, why: 'is' };
    var q = SIM.soeSikr(st, now).ruser[i]; if (q.klarAt) return { ok: false, why: 'ude' };
    q.klarAt = now + S.ruseTid * 1000; tael(st, 'soe_ruse_saet');
    return { ok: true, klarAt: q.klarAt };
  };
  /* tøm nettet: 4 til 6 fisk. Små gedder og sandarter slipper ud igen. mink: minken tog 2 */
  SIM.netToem = function (st, i, now, minus) {
    var q = SIM.soeSikr(st, now).net[i]; if (!q.klarAt || now < q.klarAt) return { ok: false, why: 'ikke_klar' };
    var s = st.soe, n = S.netFangst[0] + Math.floor(rnd(s) * (S.netFangst[1] - S.netFangst[0] + 1)), arter = [], ud = 0, slap = 0;
    for (var j = 0; j < n; j++) {
      var a = vaelg(s, KG.SOE_NET), F = KG.SOE_FISK[a], cm = Math.round(F.min + rnd(s) * (F.max - F.min));
      if (SIM.soeSkalUd(a, cm, now)) { slap++; continue; }
      arter.push(a); ud++;
      var b = s.bog[a] || (s.bog[a] = { n: 0, max: 0 }); b.n++; b.max = Math.max(b.max, cm);
    }
    ud = Math.max(0, ud - (minus || 0));
    q.klarAt = 0; if (ud) SIM.earn(st, 'fisk', ud); tael(st, 'soe_net'); tael(st, 'hoest_fisk', ud);
    return { ok: true, ud: [{ vare: 'fisk', n: ud }], arter: arter, slap: slap, xp: X.net, nyt: xp(st, X.net) };
  };
  /* tøm rusen: signalkrebs (sæson). Nogle gange en flodkrebs eller en ål, som altid kommer ud igen */
  SIM.ruseToem = function (st, i, now, minus) {
    var q = SIM.soeSikr(st, now).ruser[i]; if (!q.klarAt || now < q.klarAt) return { ok: false, why: 'ikke_klar' };
    var s = st.soe, R = S.ruseFangst, n = Math.round((R[0] + Math.floor(rnd(s) * (R[1] - R[0] + 1))) * SIM.krebsFaktor(q.klarAt));
    n = Math.max(0, n - (minus || 0));
    var r = rnd(s), ekstra = r < 0.06 ? 'aal' : r < 0.22 ? 'flodkrebs' : '';
    q.klarAt = 0; if (n) SIM.earn(st, 'krebs', n); tael(st, 'soe_ruse'); tael(st, 'hoest_krebs', n);
    var blad = 0;
    if (ekstra) { tael(st, 'soe_' + ekstra); if (ekstra === 'aal') blad = SIM.soeBlad(st, now, 1); }
    return { ok: true, ud: [{ vare: 'krebs', n: n }], ekstra: ekstra, blade: blad, xp: X.ruse, nyt: xp(st, X.ruse) };
  };

  /* ---------- fiskestangen ----------
     Skærmen styrer selve spillet. Her vælges fisken, og her afgøres det, om den må beholdes.
     zone: 'n', 'm' eller 'f'. r1 og r2: tilfældige tal 0 til 1 */
  SIM.fiskVaelg = function (zone, r1, r2, now) {
    var vaegt = {}, sum = 0, k;
    KG.SOE_FISK_ORDER.forEach(function (a) { var w = KG.SOE_FISK[a].zoner[zone] || 0; if (w) { vaegt[a] = w; sum += w; } });
    var r = r1 * sum; for (k in vaegt) { r -= vaegt[k]; if (r < 0) break; }
    var F = KG.SOE_FISK[k], cm = Math.round(F.min + Math.pow(r2, 1.3) * (F.max - F.min));
    return { art: k, cm: cm, skalUd: SIM.soeSkalUd(k, cm, now) };
  };
  /* behold: true (spanden) eller false (sæt ud) */
  SIM.fiskValg = function (st, f, behold, now) {
    var s = SIM.soeSikr(st, now), F = KG.SOE_FISK[f.art]; if (!F) return { ok: false, why: 'ukendt' };
    var skal = SIM.soeSkalUd(f.art, f.cm, now), ny = !s.bog[f.art], b = s.bog[f.art] || (s.bog[f.art] = { n: 0, max: 0 });
    b.n++; b.max = Math.max(b.max, f.cm); tael(st, 'soe_fangst'); tael(st, 'soe_fisk_' + f.art);
    if (skal) {
      if (behold) { tael(st, 'soe_forkert'); return { ok: true, rigtigt: false, skal: skal, ud: [], blade: 0, ny: ny, xp: 0 }; }
      tael(st, 'soe_udsat'); var bl = SIM.soeBlad(st, now, 1);
      return { ok: true, rigtigt: true, skal: skal, ud: [], blade: bl, ny: ny, xp: X.udsat, nyt: xp(st, X.udsat) };
    }
    if (!behold) { tael(st, 'soe_fri'); return { ok: true, rigtigt: true, fri: true, ud: [], blade: 0, ny: ny, xp: X.fri, nyt: xp(st, X.fri) }; }
    var n = F.vare === 'fisk' && f.cm >= 50 ? 2 : 1; SIM.earn(st, F.vare, n); tael(st, 'hoest_' + F.vare, n);
    return { ok: true, rigtigt: true, ud: [{ vare: F.vare, n: n }], blade: 0, ny: ny, xp: X.fisk, nyt: xp(st, X.fisk) };
  };

  /* ---------- svampejagten ---------- */
  SIM.kurvPlads = function (st) { return S.kurv[Math.min(S.kurv.length - 1, (st.soe && st.soe.kurv) || 0)]; };
  SIM.kurvStoerre = function (st, now) {
    var s = SIM.soeSikr(st, now); if (s.kurv) return { ok: false, why: 'fuld' };
    var p = { lager: S.kurvPris }; if (!SIM.afford(st, p)) return { ok: false, why: 'raad' };
    SIM.pay(st, p); s.kurv = 1; return { ok: true };
  };
  /* en tur: 12 svampe på skovbunden. Sæsonens arter kommer oftere. r(): tilfældighed */
  SIM.svampTur = function (now, r, n) {
    var m = SIM.soeDato(now).m, vaegt = {}, ud = [];
    KG.SOE_SVAMP_ORDER.forEach(function (a) { var V = KG.SOE_SVAMPE[a]; vaegt[a] = (V.maaned.indexOf(m) >= 0 ? 4 : 1) * (V.spis ? 1.4 : 1); });
    for (var i = 0; i < (n || 12); i++) {
      var sum = 0, k; for (k in vaegt) sum += vaegt[k]; var x = r() * sum; for (k in vaegt) { x -= vaegt[k]; if (x < 0) break; }
      ud.push(k);
    }
    /* altid mindst tre spiselige og to giftige, så der er noget at lære */
    var spis = ud.filter(function (a) { return KG.SOE_SVAMPE[a].spis; }).length;
    for (var j = 0; spis < 3 && j < ud.length; j++) if (!KG.SOE_SVAMPE[ud[j]].spis) { ud[j] = 'kantarel'; spis++; }
    var gift = ud.length - spis;
    for (var q = ud.length - 1; gift < 2 && q >= 0; q--) if (KG.SOE_SVAMPE[ud[q]].spis && spis > 3) { ud[q] = gift ? 'groenflue' : 'roedflue'; gift++; spis--; }
    return ud;
  };
  /* V3.08: svampestien. Svampe og forhindringer langs en sti med tre spor (0 øverst, 2 nederst).
     d: hvor langt henne på stien (pixels). Forhindringer kommer først efter den første femtedel,
     står aldrig oven i en svamp i samme spor og spærrer aldrig mere end ét spor ad gangen.
     De første 4 svampe ligger altid frit (ingen blade), så de små lærer det først. */
  SIM.svampSti = function (now, r, laengde) {
    var P = S.sti, arter = SIM.svampTur(now, r, P.svampe), ud = [], L = laengde || 32000, start = 1400, slut = L - 900;
    var step = (slut - start) / arter.length;
    arter.forEach(function (a, i) {
      var V = KG.SOE_SVAMPE[a], d = start + i * step + r() * step * 0.4, lane = Math.floor(r() * 3);
      ud.push({ type: 'svamp', art: a, d: Math.round(d), lane: lane, skjult: i >= 4 && V.paa !== 'stamme' && r() < 0.38 });
    });
    var hind = ['gren', 'sten', 'myretue', 'krat'];
    for (var k = 0, forsoeg = 0; k < P.forhindringer && forsoeg < 400; forsoeg++) {
      var d2 = L * 0.2 + r() * (slut - L * 0.2), l2 = Math.floor(r() * 3);
      var fri = ud.every(function (q) { return Math.abs(q.d - d2) > (q.type === 'hind' ? 700 : q.lane === l2 ? 420 : 160); });
      if (!fri) continue;
      ud.push({ type: 'hind', art: hind[Math.floor(r() * hind.length)], d: Math.round(d2), lane: l2 }); k++;
    }
    ud.sort(function (a, b) { return a.d - b.d; });
    ud.forEach(function (q, i) { q.i = i; });
    return { items: ud, laengde: L };
  };
  /* turen er slut. res = { kurv: [art], rigtige, giftigIKurv } */
  SIM.svampSlut = function (st, res, now) {
    var s = SIM.soeSikr(st, now), n = (res.kurv || []).filter(function (a) { return KG.SOE_SVAMPE[a] && KG.SOE_SVAMPE[a].spis; }).length;
    n = Math.min(n, SIM.kurvPlads(st));
    (res.kurv || []).forEach(function (a) { var b = s.bog['svamp_' + a] || (s.bog['svamp_' + a] = { n: 0, max: 0 }); b.n++; });
    if (n) SIM.earn(st, 'svampe', n);
    var bl = !res.giftigIKurv && (res.rigtige || 0) >= 3 ? SIM.soeBlad(st, now, 1) : 0, x = X.svampTur + (res.rigtige || 0) * X.svamp;
    tael(st, 'soe_svampetur'); tael(st, 'hoest_svampe', n);
    return { ok: true, ud: [{ vare: 'svampe', n: n }], blade: bl, xp: x, nyt: xp(st, x) };
  };

  /* ---------- brændespillet (V3.08) ----------
     En tur har højst 8 kævler: først egne stammer fra lageret, så dagens vindfælder (12 om dagen).
     res = { egne, vind, perfekte }: kævler flækket helt, og hvor mange af dem med lutter perfekte hug */
  SIM.braendeTur = function (st, now) {
    var B = S.braende, d = SIM.soeDag(st, now), egne = Math.min(st.lager.stamme || 0, B.kaevler);
    var vind = Math.max(0, Math.min(B.vindDag - (d.vind || 0), B.kaevler - egne));
    return { ok: egne + vind > 0, egne: egne, vind: vind, n: egne + vind };
  };
  SIM.braendeSlut = function (st, res, now) {
    var B = S.braende, d = SIM.soeDag(st, now), tur = SIM.braendeTur(st, now);
    var egne = Math.max(0, Math.min(res.egne || 0, tur.egne)), vind = Math.max(0, Math.min(res.vind || 0, tur.vind)), perf = Math.max(0, Math.min(res.perfekte || 0, egne + vind));
    if (egne) { st.lager.stamme -= egne; if (st.lager.stamme <= 0) delete st.lager.stamme; }
    d.vind = (d.vind || 0) + vind;
    var n = egne * B.egne + vind * B.vind + perf * B.perfekt;
    if (n) SIM.earn(st, 'vaadt_braende', n);
    var bl = perf >= B.bladPerfekt ? SIM.soeBlad(st, now, 1) : 0, x = (egne + vind) * X.faeld;
    tael(st, 'soe_braendetur'); tael(st, 'hoest_vaadt_braende', n);
    return { ok: true, ud: [{ vare: 'vaadt_braende', n: n }], blade: bl, xp: x, nyt: xp(st, x), egne: egne, vind: vind, perfekte: perf };
  };

  /* ---------- fiskehandleren (som gårdbutikken) ---------- */
  var HR = KG.SOE_HANDEL_R;
  SIM.handelHylder = function (st, now) { var L = SIM.bygLvl(st, 'fiskehandel', now); return L ? KG.BYG.fiskehandel.lvl[L - 1].hylder : 0; };
  SIM.handelPlads = function (vare) { return KG.SOE_RAA.indexOf(vare) >= 0 ? HR.raaPlads : HR.plads; };
  SIM.handelTid = function (vare) { return HR.start + KG.CROPS[vare].pris * HR.gange; };
  SIM.handelPris = function (vare, st) { return Math.round(KG.CROPS[vare].pris * HR.faktor * (st && KG.oeFaktor ? KG.oeFaktor(st) : 1)); };
  SIM.handelHylde = function (st, i) { var a = SIM.soeSikr(st).handel.hylder; while (a.length <= i) a.push({ vare: null, n: 0, next: 0 }); return a[i]; };
  SIM.handelTjek = function (st, now) {
    var H0 = SIM.soeSikr(st, now).handel, n = SIM.handelHylder(st, now), solgt = 0;
    for (var i = 0; i < n; i++) {
      var h = SIM.handelHylde(st, i);
      while (h.vare && h.n > 0 && h.next && now >= h.next) { h.n--; H0.kasse += SIM.handelPris(h.vare, st); H0.solgt++; solgt++; h.next += SIM.handelTid(h.vare) * 1000; }
      if (h.vare && h.n <= 0) { h.vare = null; h.n = 0; h.next = 0; }
    }
    return solgt;
  };
  SIM.handelView = function (st, now) {
    SIM.handelTjek(st, now);
    var out = [];
    for (var i = 0; i < SIM.handelHylder(st, now); i++) {
      var h = SIM.handelHylde(st, i), v = { i: i, vare: h.vare, n: h.n };
      if (h.vare) { var T = SIM.handelTid(h.vare) * 1000; v.left = Math.max(0, h.next - now); v.frac = Math.max(0, Math.min(1, 1 - v.left / T)); v.plads = SIM.handelPlads(h.vare); }
      out.push(v);
    }
    return { hylder: out, kasse: st.soe.handel.kasse };
  };
  SIM.handelKan = function (st) { return KG.SOE_HANDEL.filter(function (k) { return KG.CROPS[k] && SIM.har(st, k) > 0; }); };
  SIM.handelStil = function (st, i, vare, n, now) {
    if (i >= SIM.handelHylder(st, now)) return { ok: false, why: 'laast' };
    if (KG.SOE_HANDEL.indexOf(vare) < 0) return { ok: false, why: 'ukendt' };
    SIM.handelTjek(st, now);
    var h = SIM.handelHylde(st, i); if (h.vare && h.vare !== vare) return { ok: false, why: 'optaget' };
    n = Math.min(n, SIM.har(st, vare), SIM.handelPlads(vare) - h.n); if (n <= 0) return { ok: false, why: 'ingen' };
    st.lager[vare] -= n; if (st.lager[vare] <= 0) delete st.lager[vare];
    if (!h.vare) { h.vare = vare; h.next = now + SIM.handelTid(vare) * 1000; }
    h.n += n; tael(st, 'soe_stil', n);
    return { ok: true, n: n };
  };
  SIM.handelTom = function (st, i, now) {
    SIM.handelTjek(st, now);
    var h = SIM.handelHylde(st, i); if (!h.vare) return { ok: false };
    st.lager[h.vare] = (st.lager[h.vare] || 0) + h.n; h.vare = null; h.n = 0; h.next = 0; return { ok: true };
  };
  SIM.handelKasse = function (st, now) {
    SIM.handelTjek(st, now);
    var H0 = st.soe.handel, m = H0.kasse; if (!m) return { ok: false, why: 'tom' };
    st.moenter += m; st.stat.tjent += m; H0.kasse = 0; tael(st, 'soe_kasse');
    return { ok: true, moenter: m, xp: KG.XP.hent || 6, nyt: xp(st, KG.XP.hent || 6) };
  };

  /* ---------- brændeboden ved siden af fiskeboden (V3.15) ----------
     Kun tørt brænde. Folk køber ét stykke ad gangen, også mens man er væk */
  var BB = KG.SOE_BRAENDEBOD;
  SIM.bodPlads = function (st, now) { var L = SIM.bygLvl(st, 'fiskehandel', now); return L ? BB.plads[Math.min(L, BB.plads.length) - 1] : 0; };
  SIM.bodTjek = function (st, now) {
    var b = SIM.soeSikr(st, now).bod, solgt = 0;
    while (b.n > 0 && b.next && now >= b.next) { b.n--; b.solgt++; solgt++; b.kasse += SIM.handelPris(BB.vare, st); b.next += BB.tid * 1000; }
    if (b.n <= 0) { b.n = 0; b.next = 0; }
    return solgt;
  };
  SIM.bodView = function (st, now) {
    SIM.bodTjek(st, now);
    var b = st.soe.bod, plads = SIM.bodPlads(st, now), left = b.n ? Math.max(0, b.next - now) : 0, har = SIM.har(st, BB.vare);
    return { aaben: plads > 0, n: b.n, plads: plads, kasse: b.kasse, left: left, frac: b.n ? Math.max(0, Math.min(1, 1 - left / (BB.tid * 1000))) : 0, har: har, vaadt: SIM.har(st, 'vaadt_braende'), kan: Math.max(0, Math.min(har, plads - b.n)), pris: SIM.handelPris(BB.vare, st) };
  };
  SIM.bodLaeg = function (st, n, now) {
    var v = SIM.bodView(st, now), b = st.soe.bod;
    if (!v.aaben) return { ok: false, why: 'laast' };
    if (!v.har) return { ok: false, why: v.vaadt ? 'vaadt' : 'ingen' };
    n = Math.min(Math.floor(n), v.kan); if (!(n > 0)) return { ok: false, why: 'fuld' };
    st.lager[BB.vare] -= n; if (st.lager[BB.vare] <= 0) delete st.lager[BB.vare];
    if (!b.n) b.next = now + BB.tid * 1000;
    b.n += n; tael(st, 'soe_bod_lagt', n);
    return { ok: true, n: n };
  };
  SIM.bodTag = function (st, now) {
    SIM.bodTjek(st, now);
    var b = st.soe.bod, n = b.n; if (!n) return { ok: false };
    st.lager[BB.vare] = (st.lager[BB.vare] || 0) + n; b.n = 0; b.next = 0; return { ok: true, n: n };
  };
  SIM.bodKasse = function (st, now) {
    SIM.bodTjek(st, now);
    var b = st.soe.bod, m = b.kasse; if (!m) return { ok: false, why: 'tom' };
    st.moenter += m; st.stat.tjent += m; b.kasse = 0; tael(st, 'soe_kasse');
    return { ok: true, moenter: m, xp: KG.XP.hent || 6, nyt: xp(st, KG.XP.hent || 6) };
  };

  /* ---------- naturprojekterne og badebroen ---------- */
  SIM.soeNaturView = function (st, id, now) {
    var L = SIM.bygLvl(st, id, now), s = SIM.soeSikr(st, now); if (!L) return { klar: false, bygget: false };
    var B = KG.BYG[id]; if (!s.natur[id]) s.natur[id] = now + B.blad * 1000;
    return { bygget: true, klar: now >= s.natur[id], left: Math.max(0, s.natur[id] - now), frac: 1 - Math.max(0, s.natur[id] - now) / (B.blad * 1000) };
  };
  SIM.soeNaturHent = function (st, id, now) {
    var v = SIM.soeNaturView(st, id, now); if (!v.klar) return { ok: false, why: 'ikke_klar' };
    st.soe.natur[id] = now + KG.BYG[id].blad * 1000; st.blade += 1; tael(st, 'soe_natur');
    return { ok: true, blade: 1, xp: X.natur, nyt: xp(st, X.natur) };
  };
  SIM.soeBadKan = function (st, now) { return !!SIM.bygLvl(st, 'badebro', now) && !SIM.soeDag(st, now).bad; };
  SIM.soeVinter = function (now) { var m = SIM.soeDato(now).m; return m >= 11 || m <= 3; };
  SIM.soeBad = function (st, now) {
    if (!SIM.bygLvl(st, 'badebro', now)) return { ok: false, why: 'laast' };
    var d = SIM.soeDag(st, now); if (d.bad) return { ok: false, why: 'badet' };
    d.bad = 1; st.blade += 1; tael(st, 'soe_bad');
    return { ok: true, blade: 1, vinter: SIM.soeVinter(now), xp: X.bad, nyt: xp(st, X.bad) };
  };

  /* ---------- plager, gæster og affald (kun mens man er ved søen) ----------
     soeTick kaldes af skærmen hvert billede. dt i sekunder. Svarer med hændelser */
  SIM.soeTick = function (st, now, dt) {
    var s = SIM.soeSikr(st, now), ev = [], T = s.timer || (s.timer = { hejre: S.plage.hejre[0], odder: S.odder * 0.4, affald: 20, mink: 300 });
    if (KG.SOE_PLAGER === false) return ev;
    T.hejre -= dt; T.odder -= dt; T.affald -= dt; T.mink -= dt;
    var G = s.gaest;
    if (G) { G.til -= dt; if (G.til <= 0) {
      var tog = 0;
      if (G.id === 'hejre') { tog = Math.min(S.plage.tager, st.lager.fisk || 0); if (tog) { st.lager.fisk -= tog; if (st.lager.fisk <= 0) delete st.lager.fisk; } }
      else if (G.id === 'mink') { var q = G.maal[0] === 'net' ? s.net[G.maal[1]] : s.ruser[G.maal[1]]; if (q) q.minus = (q.minus || 0) + S.plage.tager; tog = S.plage.tager; }
      tael(st, 'soe_' + G.id + '_tog'); ev.push({ type: 'gaest_tog', id: G.id, n: tog }); s.gaest = null;
    } }
    else if (T.hejre <= 0) {
      T.hejre = S.plage.hejre[0] + rnd(s) * (S.plage.hejre[1] - S.plage.hejre[0]);
      if ((st.lager.fisk || 0) >= 4) { s.gaest = { id: 'hejre', maal: ['bro'], til: S.plage.frist }; ev.push({ type: 'gaest_kommer', id: 'hejre' }); }
    } else if (T.mink <= 0) {
      T.mink = S.plage.hejre[0] + rnd(s) * (S.plage.hejre[1] - S.plage.hejre[0]);
      var klar = [];
      s.net.forEach(function (q, i) { if (q.klarAt && now >= q.klarAt && !q.minus) klar.push(['net', i]); });
      s.ruser.forEach(function (q, i) { if (q.klarAt && now >= q.klarAt && !q.minus) klar.push(['ruse', i]); });
      if (klar.length) { s.gaest = { id: 'mink', maal: klar[Math.floor(rnd(s) * klar.length)], til: S.plage.frist }; ev.push({ type: 'gaest_kommer', id: 'mink' }); }
    }
    if (T.odder <= 0) { T.odder = S.odder; ev.push({ type: 'odder' }); }
    if (T.affald <= 0) { T.affald = S.affald; s.affaldNu = s.affaldNu || []; if (s.affaldNu.length < S.affaldMax) { var a = { k: Math.floor(rnd(s) * 3), v: rnd(s) }; s.affaldNu.push(a); ev.push({ type: 'affald' }); } }
    return ev;
  };
  SIM.soeJag = function (st, now) {
    var s = SIM.soeSikr(st, now), G = s.gaest; if (!G) return { ok: false };
    s.gaest = null; tael(st, 'soe_' + G.id + '_jaget');
    return { ok: true, id: G.id, xp: X[G.id] || 1, nyt: xp(st, X[G.id] || 1) };
  };
  SIM.soeOdder = function (st, now) {
    var d = SIM.soeDag(st, now), bl = 0; if (!d.odder) { d.odder = 1; bl = SIM.soeBlad(st, now, 1); }
    tael(st, 'soe_odder'); return { ok: true, blade: bl, xp: X.odder, nyt: xp(st, X.odder) };
  };
  SIM.soeAffald = function (st, i, now) {
    var s = SIM.soeSikr(st, now), L = s.affaldNu || []; if (!L[i]) return { ok: false };
    L.splice(i, 1); s.affald++; tael(st, 'soe_affald');
    var bl = s.affald % 3 === 0 ? SIM.soeBlad(st, now, 1) : 0;
    return { ok: true, blade: bl, xp: X.affald, nyt: xp(st, X.affald) };
  };
  /* minken har taget fra en fangst: det trækkes fra, når den tømmes */
  var netToem0 = SIM.netToem, ruseToem0 = SIM.ruseToem;
  SIM.netToem = function (st, i, now) { var q = SIM.soeSikr(st, now).net[i], m = q.minus || 0; var r = netToem0(st, i, now, m); if (r.ok) delete q.minus; return r; };
  SIM.ruseToem = function (st, i, now) { var q = SIM.soeSikr(st, now).ruser[i], m = q.minus || 0; var r = ruseToem0(st, i, now, m); if (r.ok) delete q.minus; return r; };

  /* ---------- hvad er klar ved søen (til gårdens skilt og robotten) ---------- */
  SIM.soeKlar = function (st, now) {
    if (!SIM.soeAaben(st)) return 0;
    var n = 0, i;
    if (SIM.skovView(st, now).klar.length) n++;   // V3.14: skoven er ét sted
    for (i = 0; i < SIM.antalNet(st, now); i++) if (SIM.netView(st, i, now).state !== 'ude') n++;
    for (i = 0; i < SIM.antalRuser(st, now); i++) { var v = SIM.ruseView(st, i, now); if (v.state === 'klar' || (v.state === 'hjemme' && !v.is)) n++; }
    KG.SOE_HUSE.forEach(function (id) { if (SIM.bygLvl(st, id, now) && SIM.prodView(st, id, now).state === 'faerdig') n++; });
    return n;
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
