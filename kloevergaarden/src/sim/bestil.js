/* ============================================================
   KLØVERGÅRDEN · sim/bestil.js  (V3.01, del D)
   Ugens grøntkasse (Hay Days båd) og det, bestillingerne skal huske.
   Lægges efter sim/gaard.js. Tallene står i data/bestil.js.

   Grøntkassen: en stor kasse med 6 til 9 rum og en uges frist. Man fylder et rum ad gangen
   fra laden. Fyldt kasse: mønter og kløverblade, og en ny kasse kommer lidt efter.
   Ikke fyldt til tiden: kassen skiftes ud, og de fyldte rum giver salgsprisen. Ingen straf.

   st.gk = { rum: [{ vare, n, fyldt }], start, frist, naeste, besked }   (null før niveau 3)
   st.bestVent = [tidspunkter]   afviste sedler, der bliver til nye
   st.saesonSagt = 'aar-maaned'  Otto har sagt, hvad der er i sæson den måned
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };
  var nu = function (now) { return now != null ? now : (KG.now ? KG.now() : Date.now()); };
  var GK = function () { return KG.GROENTKASSE; };

  /* ---------- ugens grøntkasse ---------- */
  SIM.gkAaben = function (st) { return !SIM.inTut(st) && st.niveau >= GK().niveau; };
  SIM.gkRumAntal = function (st) { var n = 6; GK().rum.forEach(function (r) { if (st.niveau >= r[0]) n = r[1]; }); return n; };
  /* må varen komme i kassen? Grøntsager fra marken, frugt, bær og æg */
  SIM.iKasse = function (v) {
    var G = GK(), c = KG.CROPS[v]; if (!c || !c.pris || G.ikke.indexOf(v) >= 0) return false;
    return G.varer.indexOf(v) >= 0 || c.sted === 'mark' || !!(KG.BUSKE && KG.BUSKE[v]) || !!c.kasse;
  };
  SIM.gkVarer = function (st) { return SIM.bestVarer(st).filter(function (v, i, a) { return a.indexOf(v) === i && SIM.iKasse(v); }); };
  SIM.gkNy = function (st, now) {
    now = nu(now);
    var G = GK(), B = KG.BESTIL, vs = SIM.gkVarer(st), nRum = SIM.gkRumAntal(st), rum = [];
    if (!vs.length) vs = ['kartoffel'];
    /* 3 til 5 slags varer, helst dem i sæson. Hver slags fylder et eller flere rum */
    var nTyper = Math.min(vs.length, Math.ceil(nRum / 2)), typer = [], c = vs.slice();
    while (typer.length < nTyper && c.length) {
      var sum = 0; c.forEach(function (x) { sum += KG.iSaeson(x, now) ? B.saesonVaegt : 1; });
      var r = SIM.rand(st) * sum, v = c[c.length - 1];
      for (var i = 0; i < c.length; i++) { r -= KG.iSaeson(c[i], now) ? B.saesonVaegt : 1; if (r < 0) { v = c[i]; break; } }
      typer.push(v); c.splice(c.indexOf(v), 1);
    }
    var maal = G.vaerdi[0] + G.vaerdi[1] * st.niveau;
    for (var j = 0; j < nRum; j++) {
      var vv = typer[j % typer.length], p = KG.CROPS[vv].pris;
      rum.push({ vare: vv, n: Math.max(G.stk[0], Math.min(G.stk[1], Math.round(maal / p))), fyldt: false });
    }
    rum.sort(function (a, b) { return typer.indexOf(a.vare) - typer.indexOf(b.vare); });
    return { rum: rum, start: now, frist: now + G.frist * 1000, naeste: 0, besked: (st.gk && st.gk.besked) || null };
  };
  SIM.gkVaerdi = function (rum, kunFyldt) { var v = 0; rum.forEach(function (r) { if (!kunFyldt || r.fyldt) v += r.n * KG.CROPS[r.vare].pris; }); return v; };
  SIM.gkBeloen = function (st) {
    var g = st.gk; if (!g || !g.rum) return null;
    var G = GK(), f = typeof KG.oeFaktor === 'function' ? Number(KG.oeFaktor(st)) || 1 : 1;
    return { moenter: Math.round(SIM.gkVaerdi(g.rum) * G.faktor * f), blade: G.blade[g.rum.length] || 2, xp: G.xp.fyldt + G.xp.prRum * g.rum.length };
  };
  /* kig på kassen: ny kasse, når den gamle er sendt og pausen er gået, eller når fristen er gået */
  SIM.gkTjek = function (st, now) {
    if (!SIM.gkAaben(st)) return null;
    now = nu(now);
    var g = st.gk;
    if (!g) g = st.gk = { rum: null, start: 0, frist: 0, naeste: 0, besked: null };
    if (g.rum && now >= g.frist) {
      /* fristen er gået: det, man nåede, giver salgsprisen, og kassen skiftes ud */
      var fyldt = g.rum.filter(function (r) { return r.fyldt; }).length, m = Math.round(SIM.gkVaerdi(g.rum, true) * GK().delvis);
      if (m > 0) { st.moenter += m; st.stat.tjent += m; }
      g.besked = { moenter: m, fyldt: fyldt, rum: g.rum.length };
      g.rum = null; g.naeste = 0; tael(st, 'gk_udloebet');
    }
    if (!g.rum && now >= (g.naeste || 0)) { var ny = SIM.gkNy(st, now); g.rum = ny.rum; g.start = ny.start; g.frist = ny.frist; g.naeste = 0; }
    return g;
  };
  SIM.gkFyldt = function (st) { var g = st.gk; return !!(g && g.rum && g.rum.every(function (r) { return r.fyldt; })); };
  SIM.gkKanFylde = function (st, i) { var g = st.gk, r = g && g.rum && g.rum[i]; return !!r && !r.fyldt && SIM.har(st, r.vare) >= r.n; };
  /* fyld et rum fra laden */
  SIM.gkFyld = function (st, i, now) {
    var g = SIM.gkTjek(st, now), r = g && g.rum && g.rum[i]; if (!r) return { ok: false, why: 'ingen' };
    if (r.fyldt) return { ok: false, why: 'fyldt' };
    var har = SIM.har(st, r.vare); if (har < r.n) return { ok: false, why: 'mangler', mangler: r.n - har, vare: r.vare };
    st.lager[r.vare] = har - r.n; if (st.lager[r.vare] <= 0) delete st.lager[r.vare];
    r.fyldt = true; tael(st, 'gk_rum');
    var x = GK().xp.rum, nyt = SIM.addXP(st, x);
    return { ok: true, vare: r.vare, n: r.n, xp: x, nyt: nyt, alle: SIM.gkFyldt(st) };
  };
  /* send den fyldte kasse */
  SIM.gkSend = function (st, now) {
    now = nu(now); var g = SIM.gkTjek(st, now);
    if (!g || !g.rum) return { ok: false, why: 'ingen' };
    if (!SIM.gkFyldt(st)) return { ok: false, why: 'mangler' };
    var b = SIM.gkBeloen(st);
    st.moenter += b.moenter; st.blade += b.blade; st.stat.tjent += b.moenter;
    g.rum = null; g.naeste = now + GK().pause * 1000; tael(st, 'groentkasse');
    var nyt = SIM.addXP(st, b.xp);
    return { ok: true, moenter: b.moenter, blade: b.blade, xp: b.xp, nyt: nyt, naeste: g.naeste };
  };
  /* beskeden om en kasse, der blev skiftet ud, hentes én gang */
  SIM.gkBesked = function (st) { var g = st.gk, b = g && g.besked; if (g) g.besked = null; return b || null; };

  /* "Sælg overskud" gemmer også det, grøntkassen mangler */
  var behold0 = SIM.behold;
  if (behold0) SIM.behold = function (st, vare) {
    var n = behold0.apply(this, arguments), g = st.gk;
    if (g && g.rum) g.rum.forEach(function (r) { if (!r.fyldt && r.vare === vare) n += r.n; });
    return n;
  };

  /* ---------- gem: nye felter har en standardværdi, så gamle gem virker ---------- */
  var S = KG.STATE;
  if (S && !S.bestilV301) {
    S.bestilV301 = true;
    var fresh0 = S.fresh, migrate0 = S.migrate;
    var num = function (v, d, lo, hi) { v = Number(v); if (!isFinite(v)) v = d; if (lo != null) v = Math.max(lo, v); if (hi != null) v = Math.min(hi, v); return v; };
    S.fresh = function (now) { var s = fresh0.apply(this, arguments); s.bestVent = []; s.gk = null; s.saesonSagt = ''; return s; };
    S.migrate = function (o, now) {
      var s = migrate0.apply(this, arguments);
      if (!s.bestVent) s.bestVent = []; if (s.gk === undefined) s.gk = null; if (s.saesonSagt == null) s.saesonSagt = '';
      if (!o || typeof o !== 'object' || s === o) return s;
      var C = KG.CROPS;
      /* sedlerne: op til 6, med modtager, slags og sæson */
      if (Array.isArray(o.best)) s.best = o.best.slice(0, 6).filter(function (b) { return b && typeof b === 'object' && b.varer && typeof b.varer === 'object'; }).map(function (b) {
        var v = {}, h = {}, sa = {};
        for (var k in b.varer) if (C[k] && C[k].pris) { v[k] = Math.floor(num(b.varer[k], 1, 1, 99)); h[k] = Math.floor(num(b.har && b.har[k], 0, 0, v[k])); if (b.saeson && b.saeson[k]) sa[k] = 1; }
        return { varer: v, har: h, moenter: Math.floor(num(b.moenter, 20, 0, 99999)), xp: Math.floor(num(b.xp, 3, 0, 999)),
          fra: KG.MODTAGERE[b.fra] ? b.fra : SIM.bestGaetFra(v), type: b.type === 'lang' ? 'lang' : 'kort', saeson: sa };
      }).filter(function (b) { return Object.keys(b.varer).length; });
      if (Array.isArray(o.bestVent)) s.bestVent = o.bestVent.map(function (t) { return num(t, 0, 0); }).filter(function (t) { return t > 0; }).slice(0, 6);
      var g = o.gk;
      if (g && typeof g === 'object') {
        var rum = Array.isArray(g.rum) ? g.rum.filter(function (r) { return r && C[r.vare] && C[r.vare].pris; }).slice(0, 9).map(function (r) { return { vare: r.vare, n: Math.floor(num(r.n, 1, 1, 99)), fyldt: !!r.fyldt }; }) : null;
        var bs = g.besked && typeof g.besked === 'object' ? { moenter: Math.floor(num(g.besked.moenter, 0, 0, 999999)), fyldt: Math.floor(num(g.besked.fyldt, 0, 0, 9)), rum: Math.floor(num(g.besked.rum, 6, 1, 9)) } : null;
        s.gk = { rum: rum && rum.length ? rum : null, start: num(g.start, 0, 0), frist: num(g.frist, 0, 0), naeste: num(g.naeste, 0, 0), besked: bs };
      }
      if (typeof o.saesonSagt === 'string') s.saesonSagt = o.saesonSagt.slice(0, 8);
      return s;
    };
  }
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
