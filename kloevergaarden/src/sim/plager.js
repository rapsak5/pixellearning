/* ============================================================
   KLØVERGÅRDEN · sim/plager.js  (v0.21, Kaspers ønske 5/12)
   Plager: skadedyr og sygdomme, der kommer cirka hvert 10. minut,
   man spiller. En plage varer 15 til 20 minutters spil. Uret tæller
   kun ned, mens man spiller. Gør man det økologiske rigtige, er
   afgrøden reddet. Gør man ingenting, eller går man fra gården,
   mens plagen er der, giver de ramte marker, træer og høns kun
   en tiendedel af høsten.

   Løsninger (kur):
     byg:    et middel fra værkstedet (insektnet, feromonfælder,
             tårnfalkekasse). Er det allerede bygget, holder det
             plagen væk. Er det under bygning, er afgrøden sikret,
             og plagen forsvinder, når det er færdigt.
     dyr:    løbeænder i folden (mod snegle).
     tryk:   tryk på hver ramt mark, hvert ramt træ eller hønsehuset
             (riv blade, fjern syge blade, sæt regntag op, gør rent).
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  KG.PLAGE_R = {
    hver: 600,          // sekunders spil mellem to plager
    hverSpred: 120,     // plus/minus
    varer: [900, 1200], // en plage varer 15 til 20 minutters spil
    tab: 0.1,           // uden kur: en tiendedel af høsten
    vaek: 60,           // har man været væk mere end 60 sek., mens plagen var der, er høsten tabt
    belonning: 2,       // kløverblade for at klare en plage
    afvaerget: 1        // kløverblade, når et middel holdt plagen væk fra start
  };

  KG.PLAGER = {
    kaalsommerfugl: { id: 'kaalsommerfugl', navn: 'Kålsommerfugle', niveau: 4, mark: ['kaal'], kur: { byg: 'insektnet' }, ikon: 'plage_kaalsommerfugl',
      siger: 'Kålsommerfuglene er kommet! Deres larver spiser kålen. Byg et insektnet i værkstedet.',
      loest: 'Insektnettet holder kålsommerfuglene ude. Kålen er reddet. Du får to kløverblade.',
      fakta: 'Et insektnet over kålen holder kålsommerfugle og kålfluer ude.' },
    gulerodsflue: { id: 'gulerodsflue', navn: 'Gulerodsfluer', niveau: 4, mark: ['gulerod'], kur: { byg: 'insektnet' }, ikon: 'plage_gulerodsflue',
      siger: 'Gulerodsfluerne er kommet! Deres larver borer gange i gulerødderne. Byg et insektnet i værkstedet.',
      loest: 'Insektnettet holder gulerodsfluerne ude. Gulerødderne er reddet. Du får to kløverblade.',
      fakta: 'Et tæt insektnet holder gulerodsfluen væk fra gulerødderne.' },
    aeblevikler: { id: 'aeblevikler', navn: 'Æbleviklere', niveau: 3, trae: true, kur: { byg: 'faelder' }, ikon: 'plage_aebleorm',
      siger: 'Æbleviklerne er kommet! Deres larver kravler ind i æblerne. Byg feromonfælder i værkstedet.',
      loest: 'Feromonfælderne lokker æbleviklerne væk. Æblerne er reddet. Du får to kløverblade.',
      fakta: 'Feromonfælder forvirrer æbleviklerne, så færre æbler får orm.' },
    skurv: { id: 'skurv', navn: 'Æbleskurv', niveau: 3, trae: true, kur: { tryk: 'rive' }, ikon: 'plage_skurv',
      siger: 'Æbleskurv! Svampen bor i de gamle blade under træerne. Tryk på træerne og riv bladene væk.',
      loest: 'Bladene er revet væk. Æbletræerne er raske igen. Du får to kløverblade.',
      fakta: 'Æbleskurv overvintrer i de nedfaldne blade. Derfor hjælper det at fjerne dem.' },
    skimmel: { id: 'skimmel', navn: 'Kartoffelskimmel', niveau: 2, mark: ['kartoffel', 'tomat'], kur: { tryk: 'blade' }, ikon: 'plage_skimmel',
      siger: 'Kartoffelskimmel! Brune pletter på bladene. Tryk på markerne og fjern de syge blade, før svampen når kartoflerne.',
      loest: 'De syge blade er væk. Kartoflerne er reddet. Du får to kløverblade.',
      fakta: 'Kartoffelskimmel er den værste sygdom i kartofler. Sædskifte og robuste sorter hjælper.' },
    snegle: { id: 'snegle', navn: 'Dræbersnegle', niveau: 4, mark: ['kaal', 'jordbaer'], kur: { dyr: 'loebeaender' }, ikon: 'snegl',
      siger: 'Dræbersneglene er kommet! De spiser kål og jordbær. Køb løbeænder til folden på Marken.',
      loest: 'Løbeænderne spiser sneglene. Afgrøderne er reddet. Du får to kløverblade.',
      fakta: 'Løbeænder elsker snegle. De går rundt mellem planterne og spiser dem.' },
    graaskimmel: { id: 'graaskimmel', navn: 'Gråskimmel', niveau: 6, mark: ['jordbaer'], kur: { tryk: 'regntag' }, ikon: 'plage_graaskimmel',
      siger: 'Gråskimmel på jordbærrene! Svampen elsker regn. Tryk på markerne og sæt et regntag op.',
      loest: 'Regntaget holder jordbærrene tørre. De er reddet. Du får to kløverblade.',
      fakta: 'Et regntag over jordbærrene er den bedste hjælp mod gråskimmel, når man dyrker økologisk.' },
    mus: { id: 'mus', navn: 'Markmus', niveau: 2, mark: ['korn'], kur: { byg: 'taarnfalk' }, ikon: 'plage_mus',
      siger: 'Markmusene er kommet! De spiser kornet. Byg en redekasse til tårnfalken i værkstedet.',
      loest: 'Tårnfalken er flyttet ind og jager musene. Kornet er reddet. Du får to kløverblade.',
      fakta: 'Tårnfalken lever mest af mus. En redekasse kan lokke den til gården.' },
    mider: { id: 'mider', navn: 'Røde mider', niveau: 3, hoens: true, kur: { tryk: 'rent' }, ikon: 'plage_mider',
      siger: 'Røde mider i hønsehuset! De gemmer sig i sprækkerne om dagen. Tryk på hønsehuset og gør det rent.',
      loest: 'Hønsehuset er rent. Hønsene lægger æg igen. Du får to kløverblade.', tabt: 'Øv. De røde mider tog det meste af æggene. Næste gang går det bedre.',
      fakta: 'Røde mider gemmer sig i sprækker i hønsehuset om dagen og kommer frem om natten.' }
  };
  KG.PLAGE_ORDER = ['skimmel', 'mus', 'skurv', 'mider', 'aeblevikler', 'kaalsommerfugl', 'gulerodsflue', 'snegle', 'graaskimmel'];

  function sekunder(lo, hi, r) { return Math.round(lo + (hi - lo) * r); }

  /* hvilke marker, træer og flokke ville plagen ramme lige nu */
  SIM.plageMaal = function (st, P, now) {
    var r = [];
    if (P.mark) st.plots.forEach(function (p) { if (p.open && p.crop && P.mark.indexOf(p.crop) >= 0 && now < p.readyAt) r.push({ k: 'p', i: p.id }); });
    if (P.trae) (st.trees || []).forEach(function (t, i) { if (t.sort && !t.doed && now < t.readyAt) r.push({ k: 't', i: i }); });
    if (P.hoens && st.dyr.hoens && st.dyr.hoens.n > 0) r.push({ k: 'd', i: 'hoens' });
    return r;
  };
  /* er gården allerede beskyttet? */
  SIM.plageKurOk = function (st, P, now) {
    var k = P.kur;
    if (k.byg) return SIM.bygLvl(st, k.byg, now) >= 1;
    if (k.dyr) return !!(st.dyr[k.dyr] && st.dyr[k.dyr].n > 0);
    return false;
  };
  /* er midlet under bygning? Så er afgrøden sikret, og plagen venter på, at det er færdigt */
  SIM.plageKurIGang = function (st, P, now) {
    var b = P.kur.byg && st.byg[P.kur.byg];
    return !!(b && b.doneAt && now < b.doneAt);
  };
  SIM.plageAktiv = function (st) { return st.plage && st.plage.id ? st.plage : null; };

  function start(st, now) {
    var R = KG.PLAGE_R, valg = [];
    KG.PLAGE_ORDER.forEach(function (id) {
      var P = KG.PLAGER[id];
      if (st.niveau < P.niveau) return;
      if (P.kur.byg && KG.BYG[P.kur.byg] && st.niveau < (KG.BYG[P.kur.byg].niveau || 1)) return;   // midlet skal kunne bygges
      if (P.kur.dyr && st.niveau < (KG.DYR[P.kur.dyr].niveau || 1)) return;
      if (!SIM.plageMaal(st, P, now).length) return;
      if (st.plageSidst === id) return;            // ikke samme plage to gange i træk
      valg.push(id);
    });
    if (!valg.length) return null;
    var id = valg[Math.floor(SIM.rand(st) * valg.length)], P = KG.PLAGER[id];
    if (SIM.plageKurOk(st, P, now)) {
      st.plageSidst = id; st.blade += R.afvaerget;
      return { type: 'plage_afvaerget', id: id, blade: R.afvaerget };
    }
    var tot = sekunder(R.varer[0], R.varer[1], SIM.rand(st)) * 1000;
    st.plage = { id: id, left: tot, tot: tot, maal: SIM.plageMaal(st, P, now), fix: [], sikret: false };
    st.plageSidst = id; st.stat.plager = (st.stat.plager || 0) + 1;
    return { type: 'plage_start', id: id };
  }
  function slut(st, ok) {
    var R = KG.PLAGE_R, pl = st.plage, P = KG.PLAGER[pl.id], ev = { type: ok ? 'plage_loest' : 'plage_tabt', id: pl.id };
    if (ok) { st.blade += R.belonning; ev.blade = R.belonning; st.stat.plagerLoest = (st.stat.plagerLoest || 0) + 1; }
    else {
      pl.maal.forEach(function (m) {
        if (pl.fix.indexOf(m.k + m.i) >= 0) return;
        if (m.k === 'p') { var p = st.plots[m.i]; if (p && p.crop) p.plage = 1; }
        else if (m.k === 't') { var t = st.trees[m.i]; if (t && t.sort) t.plage = 1; }
        else if (m.k === 'd') { var f = st.dyr[m.i]; if (f) f.plage = 1; }
      });
    }
    st.plage = null;
    st.plageNext = (R.hver + (SIM.rand(st) * 2 - 1) * R.hverSpred) * 1000;
    return ev;
  }

  /* kaldes fra SIM.tick. gap er tiden siden sidste tick */
  SIM.plageTick = function (st, now, gap) {
    if (SIM.inTut(st) || st.niveau < 2) return [];
    var R = KG.PLAGE_R, ev = [], spiller = gap >= 0 && gap <= R.vaek * 1000;
    if (st.plageNext == null) st.plageNext = R.hver * 1000;
    var pl = SIM.plageAktiv(st);
    if (pl) {
      var P = KG.PLAGER[pl.id];
      /* ramte afgrøder, der er høstet eller plukket, er ude af fare */
      pl.maal = pl.maal.filter(function (m) {
        if (m.k === 'p') { var p = st.plots[m.i]; return p && p.crop && P.mark.indexOf(p.crop) >= 0; }
        if (m.k === 't') { var t = st.trees[m.i]; return t && t.sort; }
        return true;
      });
      if (SIM.plageKurOk(st, P, now) || !pl.maal.length || pl.maal.every(function (m) { return pl.fix.indexOf(m.k + m.i) >= 0; })) { ev.push(slut(st, true)); return ev; }
      if (SIM.plageKurIGang(st, P, now)) { pl.sikret = true; return ev; }   // midlet er på vej: intet går tabt
      if (!spiller) { ev.push(slut(st, false)); return ev; }               // man gik fra gården, mens plagen var der
      pl.left -= gap;
      if (pl.left <= 0) ev.push(slut(st, false));
      return ev;
    }
    if (!spiller || st.plageFra === false || KG.PLAGER_FRA || (typeof window !== 'undefined' && window.KG_PLAGER === false)) return ev;
    st.plageNext -= gap;
    if (st.plageNext <= 0) {
      var e = start(st, now);
      if (e) ev.push(e);
      if (!st.plage) st.plageNext = e ? (R.hver + (SIM.rand(st) * 2 - 1) * R.hverSpred) * 1000 : 60000;
    }
    return ev;
  };

  /* tryk på en ramt mark, et ramt træ eller hønsehuset */
  SIM.plageTryk = function (st, k, i, now) {
    var pl = SIM.plageAktiv(st); if (!pl) return { ok: false, why: 'ingen' };
    var P = KG.PLAGER[pl.id]; if (!P.kur.tryk) return { ok: false, why: 'kur', kur: P.kur };
    var hit = pl.maal.some(function (m) { return m.k === k && String(m.i) === String(i); });
    if (!hit) return { ok: false, why: 'ikke_ramt' };
    if (pl.fix.indexOf(k + i) < 0) pl.fix.push(k + i);
    var alle = pl.maal.every(function (m) { return pl.fix.indexOf(m.k + m.i) >= 0; });
    return { ok: true, alle: alle, tryk: P.kur.tryk };
  };
  SIM.plageRamt = function (st, k, i) {
    var pl = SIM.plageAktiv(st); if (!pl) return false;
    return pl.maal.some(function (m) { return m.k === k && String(m.i) === String(i) && pl.fix.indexOf(m.k + m.i) < 0; });
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
