/* ============================================================
   KLØVERGÅRDEN · sim/oemaerke.js (V3.01, del F)
   Ø-mærket som langt mål. Seks krav, man arbejder mod over dage.
   Når alle er opfyldt, går omlægningen i gang: tre spildage med
   kravene opfyldt. Så kommer kontrollanten og giver det røde Ø-mærke.
   Med mærket sælges varerne i gårdbutikken dyrere (KG.oeFaktor).
   Mister man et krav senere, beholder man mærket. Otto minder venligt om det.

   Ren logik uden tegning. Kører også i Node (tools/test_v301_oemaerke.cjs).

   Tilstand: st.oe = { n: {skifte, kloever, foder, kompost}, ok: {kravId: 1},
     alle: tid hvor alle krav første gang var opfyldt, dage: omlægningsdage, dag: sidste dag der talte,
     klar: kontrollanten må komme, maerke: tid for mærket (0 = ikke endnu) }
   Feltet lægges på af KG.STATE.fresh og KG.STATE.migrate herunder, så gamle gem virker uden ændringer i state.js.

   Rigtige regler (tjekket 14/12 2026, se kilderne i KG.OE_R.kilder):
   * Marken skal følge de økologiske regler i mindst 24 måneder før såning (flerårige afgrøder 36 måneder før høst).
   * Kvæg skal have adgang til græs i græsningsperioden fra 15. april til 1. november. Grise skal altid kunne komme ud,
     og høns skal have adgang til udeareal mindst en tredjedel af livet.
   * Mindst 70 % af foderet til kvæg og får skal komme fra egen bedrift (eller samme region, Danmark er én region). Grise og fjerkræ 30 %.
   * Ingen kunstgødning (mineralsk kvælstof) og ingen kemiske sprøjtemidler. Gødningen skal være økologisk (husdyrgødning og kompost).
   * Sædskiftet skal have bælgafgrøder (fx kløver), på mindst 20 % af omdriftsarealet.
   * Mindst ét kontrolbesøg om året, og en del af dem er uanmeldte.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  /* ---------- tal og tekster (data) ---------- */
  KG.OE_R = {
    faktor: 1.2,            // varerne sælges 20 % dyrere med mærket
    omlaeg: 3,              // spildage med alle krav opfyldt, før kontrollanten kommer
    rigtigOmlaeg: '2 år',   // marken: 24 måneder før såning (flerårige 36 måneder)
    tjekHver: 1000,         // ms mellem to tjek fra SIM.tick
    kilder: [
      'Styrelsen for Grøn Arealomlægning og Vandmiljø: Vejledning om økologisk jordbrugsproduktion, maj 2026 (kap. 9, 14, 17, 18, 23, 26, 27, 28)',
      'Fødevarestyrelsen: Organic food (det røde Ø-mærke)',
      'ICOEL og Økologisk Landsforening: Kom godt i gang med økologisk planteproduktion (orgprints.org/54766)'
    ]
  };
  /* de seks krav. type 'altid' er altid opfyldt, 'dyr' tæller slags dyr i foldene lige nu, 'tael' tæller op og falder aldrig */
  KG.OE_KRAV = [
    { id: 'gift', navn: 'Ingen gift', type: 'altid', maal: 1,
      siger: 'Ingen gift. Her bruger vi ingen sprøjtemidler og ingen kunstgødning. Det er altid i orden på Kløvergården.',
      fakta: 'Økologer må ikke bruge kunstgødning eller kemiske sprøjtemidler. På Kløvergården findes de slet ikke.' },
    { id: 'graes', navn: 'Dyr på græs', type: 'dyr', maal: 3,
      siger: 'Dyr på græs. Hav tre slags dyr i foldene, så de kan komme ud.',
      fakta: 'Økologiske køer skal kunne komme på græs om sommeren, fra april til november. Grise og høns skal også kunne komme ud.' },
    { id: 'skifte', navn: 'Sædskifte', type: 'tael', maal: 10,
      siger: 'Sædskifte. Så noget andet end sidst på en mark. Gør det ti gange.',
      fakta: 'Økologer skifter afgrøde på markerne. Så bliver jorden ikke træt, og der kommer færre sygdomme.' },
    { id: 'kloever', navn: 'Kløver', type: 'tael', maal: 6,
      siger: 'Kløver i sædskiftet. Høst kløver seks gange.',
      fakta: 'Kløver samler kvælstof fra luften og gøder jorden. Mindst en femtedel af økologens marker skal have kløver, ærter eller bønner.' },
    { id: 'foder', navn: 'Eget foder', type: 'tael', maal: 8,
      siger: 'Eget foder. Giv dyrene foder fra laden otte gange.',
      fakta: 'Mindst 70 procent af koens og fårets foder skal komme fra gårdens egne marker.' },
    { id: 'kompost', navn: 'Kompost', type: 'tael', maal: 3,
      siger: 'Kompost og gødning. Giv markerne kompost tre gange.',
      fakta: 'Økologer gøder med kompost og gødning fra dyrene i stedet for kunstgødning.' }
  ];
  KG.OE_TXT = {
    intro: 'Ø-mærket. Økologiske gårde får det røde Ø-mærke. Klar de seks krav, så kommer kontrollanten på besøg.',
    nytKrav: 'Flot. Et krav til Ø-mærket er klaret.',
    alle: 'Alle seks krav er klaret. Nu skal gården lægges om. Kom tilbage i tre dage, så kommer kontrollanten.',
    dag: 'En dag mere med omlægning. ',
    klar: 'Kontrollanten er kommet. Tryk på Ø-skiltet på laden.',
    omlaeg: 'I virkeligheden tager det to år at lægge en mark om til økologi. Her tager det tre dage.',
    maerke: 'Tillykke. Kløvergården har fået det røde Ø-mærke. Nu sælges varerne i gårdbutikken lidt dyrere.',
    mistet: 'Husk Ø-reglerne. Dyrene vil gerne ud på græs. Du har stadig mærket.',
    butik: 'Med Ø-mærket betaler kunderne lidt mere for varerne.'
  };

  /* ---------- tilstanden ---------- */
  function nyOe() { return { n: { skifte: 0, kloever: 0, foder: 0, kompost: 0 }, ok: {}, alle: 0, dage: 0, dag: '', klar: 0, maerke: 0 }; }
  var num = function (v, d, lo, hi) { v = Number(v); if (!isFinite(v)) v = d; if (lo != null) v = Math.max(lo, v); if (hi != null) v = Math.min(hi, v); return v; };
  function rens(o) {
    var s = nyOe(); if (!o || typeof o !== 'object') return s;
    if (o.n && typeof o.n === 'object') for (var k in s.n) s.n[k] = Math.floor(num(o.n[k], 0, 0, 99999));
    if (o.ok && typeof o.ok === 'object') KG.OE_KRAV.forEach(function (K) { if (o.ok[K.id]) s.ok[K.id] = 1; });
    s.alle = num(o.alle, 0, 0); s.dage = Math.floor(num(o.dage, 0, 0, 99));
    s.dag = typeof o.dag === 'string' ? o.dag.replace(/[^0-9]/g, '').slice(0, 8) : '';
    s.klar = o.klar ? 1 : 0; s.maerke = num(o.maerke, 0, 0);
    return s;
  }
  SIM.oeStart = nyOe; SIM.oeRens = rens;
  if (KG.STATE && !KG.STATE.oe) {
    var fresh0 = KG.STATE.fresh, migrate0 = KG.STATE.migrate;
    KG.STATE.fresh = function (now) { var s = fresh0.apply(this, arguments); s.oe = nyOe(); return s; };
    KG.STATE.migrate = function (o, now) { var s = migrate0.apply(this, arguments); s.oe = rens(o && typeof o === 'object' && (o.v | 0) <= KG.STATE.VERSION ? o.oe : null); return s; };
    KG.STATE.oe = true;
  }
  var oe = function (st) { if (!st.oe || typeof st.oe !== 'object' || !st.oe.n) st.oe = rens(st.oe); return st.oe; };
  SIM.oe = oe;

  /* ---------- reglerne ---------- */
  SIM.oeSlagsDyr = function (st) { var n = 0; for (var d in st.dyr || {}) if (st.dyr[d] && st.dyr[d].n > 0) n++; return n; };
  /* hvor langt er man med et krav: { id, har, maal, frac, ok } */
  SIM.oeKrav = function (st, id) {
    var K = null; KG.OE_KRAV.forEach(function (x) { if (x.id === id) K = x; }); if (!K) return null;
    var o = oe(st), har = K.type === 'altid' ? K.maal : K.type === 'dyr' ? SIM.oeSlagsDyr(st) : (o.n[K.id] || 0);
    har = Math.min(har, K.maal);
    return { id: K.id, har: har, maal: K.maal, frac: K.maal ? har / K.maal : 1, ok: har >= K.maal };
  };
  SIM.oeView = function (st, now) {
    var o = oe(st), krav = KG.OE_KRAV.map(function (K) { return SIM.oeKrav(st, K.id); }), ok = krav.filter(function (k) { return k.ok; }).length;
    return { krav: krav, ok: ok, alle: ok === krav.length, dage: Math.min(o.dage, KG.OE_R.omlaeg), omlaeg: KG.OE_R.omlaeg, klar: !!o.klar && !o.maerke, maerke: !!o.maerke, startet: !!o.alle };
  };
  KG.oeFaktor = function (st) { return st && st.oe && st.oe.maerke ? KG.OE_R.faktor : 1; };
  SIM.oeHar = function (st) { return !!(st && st.oe && st.oe.maerke); };

  /* tjek kravene. Svarer med en liste af hændelser til skærmen:
     oe_krav (et krav er klaret første gang), oe_alle (omlægningen går i gang), oe_dag (en dag mere),
     oe_klar (kontrollanten må komme), oe_mistet (et krav er ikke opfyldt mere, efter det var klaret) */
  SIM.oeTjek = function (st, now) {
    var ev = []; if (SIM.inTut && SIM.inTut(st)) return ev;
    var o = oe(st), v = SIM.oeView(st, now);
    v.krav.forEach(function (k) {
      if (k.ok && !o.ok[k.id]) { o.ok[k.id] = 1; if (k.id !== 'gift') ev.push({ type: 'oe_krav', id: k.id }); }
      else if (!k.ok && o.ok[k.id]) { delete o.ok[k.id]; ev.push({ type: 'oe_mistet', id: k.id }); }
    });
    if (v.alle && !o.maerke) {
      var dag = SIM.dagNoegle ? SIM.dagNoegle(now) : String(Math.floor(now / 864e5));
      if (!o.alle) { o.alle = now; ev.push({ type: 'oe_alle' }); }
      if (o.dag !== dag && o.dage < KG.OE_R.omlaeg) { o.dag = dag; o.dage++; if (o.dage > 1) ev.push({ type: 'oe_dag', dage: o.dage }); }
      if (o.dage >= KG.OE_R.omlaeg && !o.klar) { o.klar = 1; ev.push({ type: 'oe_klar' }); }
    }
    return ev;
  };
  /* kontrollanten giver mærket. Kun når omlægningen er færdig */
  SIM.oeGiv = function (st, now) {
    var o = oe(st); if (o.maerke) return { ok: false, why: 'har' };
    if (!o.klar) return { ok: false, why: 'ikke_klar' };
    o.maerke = now; o.klar = 0;
    var r = { ok: true };
    if (SIM.addXP && KG.XP && KG.XP.byg) { r.xp = KG.XP.byg * 3; r.nyt = SIM.addXP(st, r.xp); }
    return r;
  };

  /* ---------- tællerne: lægges oven på de handlinger, der findes ---------- */
  function wrap(name, fn) { var f = SIM[name]; if (typeof f !== 'function') return; SIM[name] = function () { return fn.call(this, f, arguments); }; }
  var tael = function (st, k) { if (SIM.inTut && SIM.inTut(st)) return; var o = oe(st); o.n[k] = (o.n[k] || 0) + 1; };
  /* sædskifte: en anden afgrøde end sidst på marken */
  wrap('sow', function (f, a) {
    var st = a[0], p = st.plots && st.plots[a[1]], last = p ? p.last : null, r = f.apply(this, a);
    if (r && r.ok && last && last !== a[2]) tael(st, 'skifte');
    return r;
  });
  wrap('harvest', function (f, a) { var r = f.apply(this, a); if (r && r.ok && r.crop === 'kloever') tael(a[0], 'kloever'); return r; });
  /* eget foder: hele foderet kom fra laden */
  wrap('feed', function (f, a) {
    var st = a[0], need = SIM.foderNeed ? SIM.foderNeed(st, a[1]) : 1, r = f.apply(this, a);
    if (r && r.ok && r.fraLade && r.fraLade >= need) tael(st, 'foder');
    return r;
  });
  wrap('compost', function (f, a) { var r = f.apply(this, a); if (r && r.ok) tael(a[0], 'kompost'); return r; });
  /* tjek hvert sekund, når spillet tikker. Hændelserne kommer med i listen fra SIM.tick */
  var sidst = 0;
  wrap('tick', function (f, a) {
    var ev = f.apply(this, a), st = a[0], now = a[1];
    if (Array.isArray(ev) && (now - sidst >= KG.OE_R.tjekHver || now < sidst)) { sidst = now; SIM.oeTjek(st, now).forEach(function (e) { ev.push(e); }); }
    return ev;
  });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
