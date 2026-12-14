/* ============================================================
   KLØVERGÅRDEN · sim/haender.js  (V3.01, forslag 14 fra genre-researchen)
   Korte fyldopgaver med hænderne, så der altid er noget at lave:
     * Lugning: af og til kommer der ukrudt (mælkebøtte, skvalderkål)
       på en voksende mark. Tryk for at luge. Ukrudtet kommer på
       kompostbunken: 1 gødning, og hver tredje gang 5 mønter.
       Økologer luger i stedet for at sprøjte.
     * Snegle på kål (og salat): tryk for at samle dem. Har man
       løbeænder, får de sneglene, ellers kommer de i en spand.
       Er der en sneglesplage, bygger det oven på den: de ramte marker
       er klaret, når man har samlet sneglene på dem.
     * Insekthotellet: når det er fuldt af gæster, viser et tryk, hvem
       der bor der, og giver et kløverblad en gang om dagen.
   Ingen straf, hvis man lader være. Ukrudt og snegle gør ingen skade
   og forsvinder, når marken er høstet. Intet kommer, mens man er væk
   (som plager, vejr og ræv): tællerne tæller kun ned, mens man spiller.
   Tilstand: st.haender. Tid som tidsstempler (hotellet) og tællere i ms.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  KG.HAENDER_R = {
    niveau: 2,                 // ikke i øvebanen og ikke på niveau 1
    vaek: 60,                  // en pause over 60 sek. tæller som væk: intet nyt kommer
    ukrudt: [70, 110],         // sekunder spil mellem to nye ukrudtsplanter
    ukrudtMax: 3,              // højst så mange ukrudtsplanter på én gang
    snegl: [110, 170],         // sekunder spil mellem to nye snegle på kål eller salat
    sneglMax: 2,               // højst så mange løse snegle på én gang
    sneglePlage: 2,            // snegle pr. ramt mark, når der er en sneglesplage
    sneglAfgr: ['kaal', 'salat'],
    gevinst: { goedning: 1, moenter: 5, hver: 3 },   // lugning: 1 gødning, og hver 3. gang 5 mønter
    snegleGevinst: { ander: 4, spand: 2 },           // mønter pr. snegl: til løbeænderne eller i spanden
    hotelHver: 86400,          // sekunder mellem to besøg: en gang om dagen
    hotelFoerste: 3600,        // første gæster kommer en time efter, hotellet er købt
    hotelBlade: 1
  };

  /* de gæster, der kan bo i et insekthotel (rigtige: vilde bier, mariehøns, guldøjer, ørentviste, edderkopper) */
  KG.HOTEL_GAESTER = {
    bi:        { navn: 'Vilde bier', en: 'en vild bi', ikon: 'bee', fakta: 'Murerbier og andre vilde bier bor i hullerne. De bestøver frugttræer og blomster.' },
    mariehoene:{ navn: 'Mariehøns', en: 'en mariehøne', ikon: 'ladybug', fakta: 'Mariehønen overvintrer i hotellet. Den æder en masse bladlus.' },
    guldoeje:  { navn: 'Guldøjer', en: 'et guldøje', ikon: 'kode', fakta: 'Guldøjets larver æder bladlus. Den voksne flyver om aftenen.' },
  };
  KG.HOTEL_FAST = ['bi', 'mariehoene'];                   // dem er der altid
  KG.HOTEL_EKSTRA = ['guldoeje'];                         // og et guldøje (tegnes i kode). Flere gæster kan komme til

  /* læringen, der siges første gang */
  KG.HAENDER_TXT = {
    ukrudt: 'Ukrudt! Tryk på det og træk det op. Økologer luger i stedet for at sprøjte. Ukrudtet kommer på kompostbunken.',
    lugget: 'Godt luget. Ukrudtet bliver til gødning på kompostbunken.',
    snegl: 'En snegl på kålen! Tryk på den og saml den.',
    sneglAnder: 'Sneglen gik til løbeænderne. De elsker snegle.',
    sneglSpand: 'Sneglen kom i spanden. Løbeænder ville blive glade for den.',
    sneglePlageTip: 'Du kan også samle sneglene med hænderne. Tryk på hver snegl på de ramte marker.',
    sneglePlageKlaret: 'Sneglene er samlet på marken. Den er reddet.',
    hotelFuldt: 'Insekthotellet er fuldt af gæster. Tryk og se, hvem der bor der.',
    hotelBlad: 'Du får et kløverblad. Kom igen i morgen.',
    fakta: 'Økologer luger og samler snegle i stedet for at sprøjte. Insekthoteller giver vilde bier og mariehøns et sted at bo.'
  };

  var rnd = function (st, lo, hi) { return (lo + (hi - lo) * SIM.rand(st)) * 1000; };
  SIM.haenderNy = function () { return { tU: null, tS: null, ukrudt: [], snegle: [], plage: null, hotel: 0, lugget: 0, samlet: 0, spand: 0, hotelTjek: 0, set: {} }; };
  SIM.haender = function (st) { if (!st.haender) st.haender = SIM.haenderNy(); return st.haender; };
  var fra = function (st) { return st.haendFra === false || KG.HAENDER_FRA || (typeof window !== 'undefined' && window.KG_HAENDER === false); };

  /* en mark, hvor noget kan vokse frem: åben, noget i jorden, ikke klar og ikke frosset */
  var voksende = function (st, p, now) { return !!(p && p.open && p.crop && now < p.readyAt) && !(SIM.vejrLaast && SIM.vejrLaast(st, p.id)); };
  var sneglMark = function (st, p) { return !!(p.crop && KG.HAENDER_R.sneglAfgr.indexOf(p.crop) >= 0); };
  SIM.ukrudtPaa = function (st, plotId) { var h = SIM.haender(st); return h.ukrudt.filter(function (u) { return u.p === plotId; }); };
  SIM.snegleVed = function (st, plotId) { var h = SIM.haender(st); return h.snegle.filter(function (s) { return s.p === plotId; }); };
  SIM.sneglPlage = function (st) { var pl = SIM.plageAktiv && SIM.plageAktiv(st); return pl && pl.id === 'snegle' ? pl : null; };

  /* hold listerne rene: ukrudt og snegle forsvinder uden straf, når marken er høstet eller tom */
  function ryd(st, now) {
    var h = SIM.haender(st), n0 = h.ukrudt.length + h.snegle.length;
    h.ukrudt = h.ukrudt.filter(function (u) { var p = st.plots[u.p]; return p && p.open && p.crop && now < p.readyAt; });
    h.snegle = h.snegle.filter(function (s) {
      var p = st.plots[s.p]; if (!p || !p.open || !p.crop) return false;
      return s.plage ? true : now < p.readyAt;
    });
    return n0 !== h.ukrudt.length + h.snegle.length;
  }

  /* sneglesplagen: de ramte marker får deres snegle, der kan samles. Én plage ad gangen */
  function sync(st, now) {
    var h = SIM.haender(st), pl = SIM.sneglPlage(st), R = KG.HAENDER_R;
    if (!pl) { if (h.plage) { h.plage = null; h.snegle = h.snegle.filter(function (s) { return !s.plage; }); } return; }
    if (!h.plage || h.plage.tot !== pl.tot) {
      h.snegle = h.snegle.filter(function (s) { return !s.plage; });
      h.plage = { tot: pl.tot, taget: {} };
    }
    pl.maal.forEach(function (m) {
      if (m.k !== 'p' || pl.fix.indexOf('p' + m.i) >= 0) return;
      var har = SIM.snegleVed(st, m.i).filter(function (s) { return s.plage; }).length, taget = h.plage.taget[m.i] || 0;
      for (var i = har + taget; i < R.sneglePlage; i++) h.snegle.push({ p: m.i, x: 0.18 + 0.64 * SIM.rand(st), y: 0.2 + 0.6 * SIM.rand(st), plage: 1 });
    });
  }

  function nyUkrudt(st, now) {
    var h = SIM.haender(st), R = KG.HAENDER_R;
    if (h.ukrudt.length >= R.ukrudtMax) return null;
    var c = st.plots.filter(function (p) { return voksende(st, p, now) && !SIM.ukrudtPaa(st, p.id).length; });
    if (!c.length) return null;
    var p = c[Math.floor(SIM.rand(st) * c.length)];
    var u = { p: p.id, art: SIM.rand(st) < 0.5 ? 0 : 1, x: 0.2 + 0.6 * SIM.rand(st), y: 0.25 + 0.5 * SIM.rand(st) };
    h.ukrudt.push(u);
    return { type: 'ukrudt_kommer', plot: p.id, art: u.art };
  }
  function nySnegl(st, now) {
    var h = SIM.haender(st), R = KG.HAENDER_R;
    if (SIM.sneglPlage(st)) return null;   // sneglesplagen har sine egne
    if (h.snegle.filter(function (s) { return !s.plage; }).length >= R.sneglMax) return null;
    var c = st.plots.filter(function (p) { return voksende(st, p, now) && sneglMark(st, p) && !SIM.snegleVed(st, p.id).length; });
    if (!c.length) return null;
    var p = c[Math.floor(SIM.rand(st) * c.length)];
    h.snegle.push({ p: p.id, x: 0.2 + 0.6 * SIM.rand(st), y: 0.25 + 0.5 * SIM.rand(st), plage: 0 });
    return { type: 'snegl_kommer', plot: p.id };
  }

  /* kaldes fra SIM.tick. gap er tiden siden sidste tick */
  SIM.haenderTick = function (st, now, gap) {
    if (SIM.inTut(st) || st.niveau < KG.HAENDER_R.niveau) return [];
    var R = KG.HAENDER_R, h = SIM.haender(st), ev = [], spiller = gap >= 0 && gap <= R.vaek * 1000;
    if (ryd(st, now)) ev.push({ type: 'haender_ryd' });
    sync(st, now);
    if (!spiller || fra(st)) return ev;   // man er væk: intet nyt kommer
    if (h.tU == null) h.tU = rnd(st, R.ukrudt[0], R.ukrudt[1]);
    if (h.tS == null) h.tS = rnd(st, R.snegl[0], R.snegl[1]);
    /* ét problem ad gangen: ukrudt og snegle er små, men kommer ikke, mens ræven eller et vejr er varslet */
    if ((SIM.raevAktiv && SIM.raevAktiv(st)) || (SIM.vejrAktiv && SIM.vejrAktiv(st))) return ev;
    h.tU -= gap; h.tS -= gap;
    if (h.tU <= 0) { var e = nyUkrudt(st, now); h.tU = e ? rnd(st, R.ukrudt[0], R.ukrudt[1]) : 30000; if (e) ev.push(e); }
    if (h.tS <= 0) { var f = nySnegl(st, now); h.tS = f ? rnd(st, R.snegl[0], R.snegl[1]) : 30000; if (f) ev.push(f); }
    return ev;
  };

  /* til test og ?haender=1: ukrudt og en snegl kommer med det samme (ét af hvert, hvis der er plads) */
  SIM.haenderNu = function (st, now) {
    var ev = [], a = nyUkrudt(st, now), b = nySnegl(st, now); if (a) ev.push(a); if (b) ev.push(b); return ev;
  };

  /* ---------- lugning ---------- */
  SIM.lug = function (st, plotId, now) {
    var h = SIM.haender(st), R = KG.HAENDER_R, i = -1;
    for (var k = 0; k < h.ukrudt.length; k++) if (h.ukrudt[k].p === plotId) { i = k; break; }
    if (i < 0) return { ok: false, why: 'intet' };
    var u = h.ukrudt.splice(i, 1)[0];
    h.lugget++; st.stat.lugget = (st.stat.lugget || 0) + 1;
    var before = st.kompost; st.kompost = Math.min(KG.REGLER.kompostMax, st.kompost + R.gevinst.goedning);
    var m = 0; if (h.lugget % R.gevinst.hver === 0) { m = R.gevinst.moenter; st.moenter += m; st.stat.tjent += m; }
    return { ok: true, art: u.art, goedning: st.kompost - before, moenter: m, foerste: h.lugget === 1 };
  };

  /* ---------- snegle ---------- */
  SIM.harAnder = function (st) { return !!(st.dyr && st.dyr.loebeaender && st.dyr.loebeaender.n > 0); };
  SIM.samlSnegl = function (st, plotId, now) {
    var h = SIM.haender(st), R = KG.HAENDER_R, i = -1;
    for (var k = 0; k < h.snegle.length; k++) if (h.snegle[k].p === plotId) { i = k; break; }
    if (i < 0) return { ok: false, why: 'intet' };
    var s = h.snegle.splice(i, 1)[0], ander = SIM.harAnder(st), m = ander ? R.snegleGevinst.ander : R.snegleGevinst.spand;
    st.moenter += m; st.stat.tjent += m; h.samlet++; st.stat.sneglSamlet = (st.stat.sneglSamlet || 0) + 1;
    if (!ander) h.spand++;
    var r = { ok: true, til: ander ? 'ander' : 'spand', moenter: m, plage: !!s.plage, foerste: h.samlet === 1, klaret: false };
    if (s.plage) {
      var pl = SIM.sneglPlage(st);
      if (pl && h.plage) {
        h.plage.taget[plotId] = (h.plage.taget[plotId] || 0) + 1;
        if (h.plage.taget[plotId] >= R.sneglePlage && pl.fix.indexOf('p' + plotId) < 0) { pl.fix.push('p' + plotId); r.klaret = true; }
      }
    }
    return r;
  };

  /* ---------- insekthotellet ---------- */
  SIM.hotelBase = function (st) {
    var h = SIM.haender(st); return h.hotel ? h.hotel + KG.HAENDER_R.hotelHver * 1000 : (st.ved && st.ved.hotel || 0) + KG.HAENDER_R.hotelFoerste * 1000;
  };
  /* er hotellet fuldt af gæster nu? */
  SIM.hotelFuldt = function (st, now) {
    if (!st.ejer || st.ejer.indexOf('hotel') < 0 || !st.omraader.skovkanten) return false;
    var h = SIM.haender(st);
    if (h.hotel && h.hotel > now) return false;   // uret er stillet tilbage
    return now >= SIM.hotelBase(st);
  };
  SIM.hotelLeft = function (st, now) { return Math.max(0, SIM.hotelBase(st) - now); };
  /* hvem bor der: bier og mariehøns altid, og én gæst mere, der skifter fra dag til dag */
  SIM.hotelGaester = function (st, now) {
    var h = SIM.haender(st), dag = Math.floor(now / 86400000), e = KG.HOTEL_EKSTRA[(dag + (h.lugget || 0) + 1) % KG.HOTEL_EKSTRA.length];
    return KG.HOTEL_FAST.concat([e]);
  };
  SIM.hotelTjek = function (st, now) {
    if (!SIM.hotelFuldt(st, now)) return { ok: false, why: 'ikke_fuldt', left: SIM.hotelLeft(st, now) };
    var h = SIM.haender(st), g = SIM.hotelGaester(st, now), R = KG.HAENDER_R;
    h.hotel = now; h.hotelTjek = (h.hotelTjek || 0) + 1; st.blade += R.hotelBlade; st.stat.hotelTjek = (st.stat.hotelTjek || 0) + 1;
    return { ok: true, gaester: g, blade: R.hotelBlade };
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
