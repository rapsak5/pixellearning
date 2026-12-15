/* ============================================================
   KLØVERGÅRDEN · sim/vejr.js  (v0.25, Kaspers ønske 11/12 kl. 18.40)
   Vejret: hård frost, hedebølge, skybrud og storm.
   Først kommer et varsel med nedtælling ("Frost om 3:00"). Når
   uret er nede, rammer vejret en del af Marken i et fast mønster.
   De ramte marker fryser et øjeblik: man kan ikke så eller høste
   der, og afgrøderne gror ikke imens.

   Afgrøder, der tåler vejret (ikonerne på frøkortene), klarer sig.
   De andre giver kun det halve. Grønkål i frost giver ekstra.
   Det, der er høstet, før vejret rammer, er i sikkerhed.

   Uret tæller kun, mens man spiller (som plagerne). Er man væk,
   venter vejret.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  KG.VEJR_R = {
    niveau: 2,             // vejret kommer fra niveau 2
    foerste: 900,          // sekunders spil før det første varsel (V3.03: før 7 min)
    hver: 2100,            // sekunders spil mellem to slags vejr, efter det forrige er slut (V3.03, Kasper 14/12: for hyppigt. Før 14 min, nu 35)
    hverSpred: 400,        // plus/minus
    varsel: [150, 240],    // nedtællingen: 2,5 til 4 minutter
    varer: 75,             // så længe er markerne frosset (sekunder spil)
    vaek: 60,              // pause længere end 60 sek. tæller som væk (uret står stille)
    tab: 0.5,              // afgrøder, der ikke tåler vejret, giver det halve
    bonus: 1.25,           // grønkål i frost
    blad: 1                // kløverblad, når alt på de ramte marker klarede vejret
  };

  /* mønster: hvilke marker (kolonne 0 til 3, række 0 til 3) rammes. v er 0 eller 1 (spejlet) */
  var MONSTER = {
    /* v0.28: Marken har 7 rækker. NR er antallet af rækker, så mønstrene passer til begge */
    kolonner: function (c, r, v) { var NC = KG.FIELD.cols || 4; return v ? c >= NC / 2 : c < NC / 2; },          // venstre eller højre halvdel (v0.29b: 6 kolonner)
    raekker:  function (c, r, v) { var NR = KG.FIELD.rows ? KG.FIELD.rows.length : 4; return v ? r >= NR / 2 : r < NR / 2; },   // øverste eller nederste halvdel
    midte:    function (c, r, v) { var NR = KG.FIELD.rows ? KG.FIELD.rows.length : 4, NC = KG.FIELD.cols || 4; return v ? Math.abs(c - (NC - 1) / 2) < NC / 4 : Math.abs(r - (NR - 1) / 2) < NR / 4; },   // et bælte gennem midten
    kryds:    function (c, r) { r = r % 4; c = c % 4; return c === r || c + r === 3; }  // diagonalerne (gentaget for hver fjerde række)
  };

  KG.VEJR = {
    frost: { id: 'frost', navn: 'Hård frost', kort: 'Frost', farve: '#9fd8ff', moenster: 'kolonner', taal: 'Tåler frost',
      varsel: 'Hård frost på vej! Høst det, der er klar, og så afgrøder med snefnug.',
      rammer: 'Nu fryser det. Markerne er frosset et øjeblik.',
      slut: 'Frosten er væk igen.',
      fakta: 'Kål og gulerødder tåler lidt frost. Kartofler og tomater tåler den ikke.' },
    hede: { id: 'hede', navn: 'Hedebølge', kort: 'Tørke', farve: '#ffcf4a', moenster: 'midte', taal: 'Tåler tørke og varme',
      varsel: 'Hedebølge på vej! Høst det, der er klar, og så afgrøder med sol.',
      rammer: 'Nu er det tørt og hedt. Markerne står stille et øjeblik.',
      slut: 'Hedebølgen er ovre. Nu kommer der vand igen.',
      fakta: 'Rødkløver har dybe rødder. Den kan hente vand langt nede, når det er tørt.' },
    regn: { id: 'regn', navn: 'Skybrud', kort: 'Skybrud', farve: '#5d8fd6', moenster: 'raekker', taal: 'Tåler meget vand',
      varsel: 'Skybrud på vej! Høst det, der er klar, og så afgrøder med dråbe.',
      rammer: 'Nu styrtregner det. Markerne står under vand et øjeblik.',
      slut: 'Skybruddet er ovre. Vandet siver væk.',
      fakta: 'Når det regner meget, får kartofler, tomater og jordbær lettere svamp på bladene.' },
    storm: { id: 'storm', navn: 'Storm', kort: 'Storm', farve: '#9aa7b4', moenster: 'kryds', taal: 'Tåler storm',
      varsel: 'Storm på vej! Høst det, der er klar, og så lave afgrøder med vind.',
      rammer: 'Nu stormer det. Markerne ligger stille et øjeblik.',
      slut: 'Stormen har lagt sig.',
      fakta: 'Storm og kraftig regn kan lægge kornet ned. Det hedder lejesæd.' }
  };
  KG.VEJR_ORDER = ['frost', 'hede', 'regn', 'storm'];

  /* hvad hver afgrøde tåler. Sorterne kan tåle mere (KG.SORT_TAAL) */
  KG.TAALER = {
    kloever:   ['frost', 'regn', 'storm'],
    korn:      ['regn'],
    rug:       ['frost', 'hede', 'regn'],   // V3.04: rug har dybe rødder og tåler tørke
    havre:     ['regn'],
    kartoffel: ['storm'],
    gulerod:   ['frost', 'regn', 'storm'],
    loeg:      ['regn', 'storm'],
    kaal:      ['frost', 'regn', 'storm'],
    tomat:     ['hede'],
    jordbaer:  ['storm'],
    /* V3.01 del A: de nye afgrøder */
    salat:     ['regn'],
    porre:     ['regn', 'storm'],
    agurk:     ['regn'],
    squash:    ['regn'],
    selleri:   ['regn'],
    asparges:  ['frost', 'hede'],
    artiskok:  ['hede'],
    graeskar:  ['hede', 'storm']
  };
  KG.SORT_TAAL = { roedkloever: ['hede'], vinterporre: ['frost'] };
  KG.SORT_VEJRBONUS = { groenkaal: { frost: 1.25 } };

  SIM.taaler = function (crop, sort, v) {
    var t = KG.TAALER[crop] || [], s = sort && KG.SORT_TAAL[sort] || [];
    return t.indexOf(v) >= 0 || s.indexOf(v) >= 0;
  };
  /* listen af vejr, en afgrøde (og evt. en sort) tåler, i fast rækkefølge */
  SIM.taalListe = function (crop, sort) {
    return KG.VEJR_ORDER.filter(function (v) { return SIM.taaler(crop, sort, v); });
  };
  /* afgrødens liste er det, mindst én sort tåler (til afgrødekortet) */
  SIM.taalAfgroede = function (crop) {
    var so = KG.SORTER[crop] || [{ id: null }];
    return KG.VEJR_ORDER.filter(function (v) { return so.some(function (s) { return SIM.taaler(crop, s.id, v); }); });
  };

  /* markernes plads på brættet: kolonne og række 0 til 3 */
  function pos(i) {
    var d = KG.FIELD.plots[i];
    if (d.row != null) return [d.col, d.row];
    var ROWS = [0, 2.25, 5.55, 7.8], r = 0, best = 99;
    ROWS.forEach(function (y, j) { if (Math.abs(y - d.gy) < best) { best = Math.abs(y - d.gy); r = j; } });
    return [Math.round(d.gx / 2.25), r];
  }
  SIM.vejrMarker = function (id, v) {
    var f = MONSTER[KG.VEJR[id].moenster], r = [];
    KG.FIELD.plots.forEach(function (d) { var q = pos(d.id); if (f(q[0], q[1], v)) r.push(d.id); });
    return r;
  };
  SIM.vejrAktiv = function (st) { return st.vejr && st.vejr.id ? st.vejr : null; };
  /* er marken frosset lige nu? */
  SIM.vejrLaast = function (st, plotId) {
    var w = SIM.vejrAktiv(st);
    return !!(w && w.fase === 'aktiv' && w.marker.indexOf(plotId) >= 0);
  };
  /* rammes marken af det vejr, der er varslet? */
  SIM.vejrVarslet = function (st, plotId) {
    var w = SIM.vejrAktiv(st);
    return !!(w && w.fase === 'varsel' && w.marker.indexOf(plotId) >= 0);
  };
  /* hvad sker der med marken, hvis vejret rammer nu: 'ok', 'tab', 'bonus' eller null (tom) */
  SIM.vejrUdfald = function (st, plotId, id) {
    var p = st.plots[plotId]; if (!p || !p.open || !p.crop) return null;
    if (!SIM.taaler(p.crop, p.sort, id)) return 'tab';
    return KG.SORT_VEJRBONUS[p.sort] && KG.SORT_VEJRBONUS[p.sort][id] ? 'bonus' : 'ok';
  };

  function sek(lo, hi, r) { return Math.round(lo + (hi - lo) * r); }

  function start(st) {
    var R = KG.VEJR_R, valg = [];
    KG.VEJR_ORDER.forEach(function (id) {
      if (st.vejrSidst === id) return;   // ikke samme vejr to gange i træk
      [0, 1].forEach(function (v) {
        var m = SIM.vejrMarker(id, v);
        /* kun et mønster, der rammer mindst én mark med noget, der gror */
        if (m.some(function (i) { return st.plots[i].open && st.plots[i].crop; })) valg.push([id, v, m]);
      });
    });
    if (!valg.length) return null;
    var c = valg[Math.floor(SIM.rand(st) * valg.length)];
    var tot = sek(R.varsel[0], R.varsel[1], SIM.rand(st)) * 1000;
    st.vejr = { id: c[0], v: c[1], marker: c[2], fase: 'varsel', left: tot, tot: tot, tab: 0, ok: 0, bonus: 0 };
    st.vejrSidst = c[0]; st.stat.vejr = (st.stat.vejr || 0) + 1;
    return { type: 'vejr_varsel', id: c[0] };
  }
  function ram(st) {
    var w = st.vejr, R = KG.VEJR_R;
    w.marker.forEach(function (i) {
      var u = SIM.vejrUdfald(st, i, w.id), p = st.plots[i];
      if (u === 'tab') { p.vejr = 1; w.tab++; }
      else if (u === 'bonus') { p.vejr = 2; w.bonus++; }
      else if (u === 'ok') w.ok++;
    });
    w.fase = 'aktiv'; w.left = w.tot = R.varer * 1000;
    var ev = { type: 'vejr_rammer', id: w.id, tab: w.tab, ok: w.ok, bonus: w.bonus };
    if (!w.tab && (w.ok || w.bonus)) { st.blade += R.blad; ev.blade = R.blad; st.stat.vejrKlaret = (st.stat.vejrKlaret || 0) + 1; }
    return ev;
  }
  function slut(st) {
    var R = KG.VEJR_R, id = st.vejr.id;
    st.vejr = null;
    st.vejrNext = (R.hver + (SIM.rand(st) * 2 - 1) * R.hverSpred) * 1000;
    return { type: 'vejr_slut', id: id };
  }

  /* kaldes fra SIM.tick. gap er tiden siden sidste tick */
  SIM.vejrTick = function (st, now, gap) {
    if (SIM.inTut(st) || st.niveau < KG.VEJR_R.niveau) return [];
    var R = KG.VEJR_R, ev = [], spiller = gap >= 0 && gap <= R.vaek * 1000;
    if (st.vejrNext == null) st.vejrNext = R.foerste * 1000;
    var w = SIM.vejrAktiv(st);
    if (w) {
      if (!spiller) return ev;            // man var væk: vejret venter
      if (w.fase === 'aktiv') {
        /* de frosne marker gror ikke, mens vejret står på */
        w.marker.forEach(function (i) { var p = st.plots[i]; if (p.crop && now - gap < p.readyAt) { p.readyAt += gap; p.sownAt += gap; if (p.lusAt) p.lusAt += gap; } });
      }
      w.left -= gap;
      if (w.left <= 0) ev.push(w.fase === 'varsel' ? ram(st) : slut(st));
      return ev;
    }
    if (!spiller || st.vejrFra === false || KG.VEJR_FRA || (typeof window !== 'undefined' && window.KG_VEJR === false)) return ev;
    if (SIM.plageAktiv && SIM.plageAktiv(st)) return ev;   // ét problem ad gangen: vejret venter, til plagen er klaret
    if (SIM.raevAktiv && SIM.raevAktiv(st)) return ev;     // v0.29: og til ræven er væk
    st.vejrNext -= gap;
    if (st.vejrNext <= 0) {
      var e = start(st);
      if (e) ev.push(e); else st.vejrNext = 60000;
    }
    return ev;
  };

  /* til test og ?vejr=frost: start et varsel med det samme */
  SIM.vejrNu = function (st, id, v, sekunder) {
    if (!KG.VEJR[id]) return null;
    var m = SIM.vejrMarker(id, v ? 1 : 0), tot = (sekunder == null ? 180 : sekunder) * 1000;
    st.vejr = { id: id, v: v ? 1 : 0, marker: m, fase: 'varsel', left: tot, tot: tot, tab: 0, ok: 0, bonus: 0 };
    st.vejrSidst = id;
    return { type: 'vejr_varsel', id: id };
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
