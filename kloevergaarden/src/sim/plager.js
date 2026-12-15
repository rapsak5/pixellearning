/* ============================================================
   KLØVERGÅRDEN · sim/plager.js  (v0.21, Kaspers ønske 5/12)
   Plager: skadedyr og sygdomme, der kommer cirka hvert 25. minut (V3.03, før 10.),
   man spiller. En plage varer 15 til 20 minutters spil. Uret tæller
   kun ned, mens man spiller. Gør man det økologiske rigtige, er
   afgrøden reddet. Gør man ingenting, giver de ramte marker, træer
   og høns kun halv høst, og det er kun den ene høst. V3.01: går man
   fra gården, venter plagen (som vejret og ræven). Intet går tabt,
   mens man er væk. Rotter og mus spiser højst nogle få stykker af
   én vare.

   Løsninger (kur):
     byg:    et middel fra værkstedet (insektnet, feromonfælder,
             tårnfalkekasse). Er det allerede bygget, holder det
             plagen væk. Er det under bygning, er afgrøden sikret,
             og plagen forsvinder, når det er færdigt.
     dyr:    løbeænder i folden (mod snegle).
     tryk:   tryk på hver ramt mark, hvert ramt træ eller hønsehuset
             (riv blade, fjern syge blade, sæt regntag op, gør rent).
     ting:   et dyr fra butikken (v0.29: gårdkatten mod rotter og mus i laden).
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};

  KG.PLAGE_R = {
    hver: 1500,         // sekunders spil mellem to plager (V3.03, Kasper 14/12: for hyppigt. Før 10 min, nu 25)
    hverSpred: 300,     // plus/minus
    varer: [900, 1200], // en plage varer 15 til 20 minutters spil
    tab: 0.5,           // uden kur: halv høst (v3.01, før en tiendedel), kun den ene høst
    vaek: 60,           // en pause over 60 sek. tæller som væk: plagens ur står stille
    belonning: 2,       // kløverblade for at klare en plage
    afvaerget: 1        // kløverblade, når et middel holdt plagen væk fra start
  };

  KG.PLAGER = {
    kaalsommerfugl: { id: 'kaalsommerfugl', navn: 'Kålsommerfugle', niveau: 4, mark: ['kaal'], kur: { byg: 'insektnet' }, ikon: 'plage_kaalsommerfugl',
      siger: 'Kålsommerfuglene er kommet! Deres larver spiser kålen. Byg et insektnet i værkstedet.',
      loest: 'Insektnettet holder kålsommerfuglene ude. Kålen er reddet. Du får to kløverblade.',
      red: 'Byg et insektnet over kålen i værkstedet. Når det er på vej, er kålen sikret.',
      forebyg: 'Insektnettet holder også sommerfuglene væk næste gang. På høje niveauer skal nettet være større.',
      fakta: 'Et insektnet over kålen holder kålsommerfugle og kålfluer ude.' },
    gulerodsflue: { id: 'gulerodsflue', navn: 'Gulerodsfluer', niveau: 4, mark: ['gulerod'], kur: { byg: 'insektnet' }, ikon: 'plage_gulerodsflue',
      siger: 'Gulerodsfluerne er kommet! Deres larver borer gange i gulerødderne. Byg et insektnet i værkstedet.',
      loest: 'Insektnettet holder gulerodsfluerne ude. Gulerødderne er reddet. Du får to kløverblade.',
      red: 'Byg et insektnet i værkstedet. Når det er på vej, er gulerødderne sikret.',
      forebyg: 'Insektnettet holder også fluerne væk næste gang. På høje niveauer skal nettet være større.',
      fakta: 'Et tæt insektnet holder gulerodsfluen væk fra gulerødderne.' },
    aeblevikler: { id: 'aeblevikler', navn: 'Æbleviklere', niveau: 3, trae: true, kur: { byg: 'faelder' }, ikon: 'plage_aebleorm',
      siger: 'Æbleviklerne er kommet! Deres larver kravler ind i æblerne. Byg feromonfælder i værkstedet.',
      loest: 'Feromonfælderne lokker æbleviklerne væk. Æblerne er reddet. Du får to kløverblade.',
      red: 'Byg feromonfælder i værkstedet. Når de er på vej, er æblerne sikret.',
      forebyg: 'Fælderne holder også viklerne væk næste gang. På høje niveauer skal der flere fælder til.',
      fakta: 'Feromonfælder forvirrer æbleviklerne, så færre æbler får orm.' },
    skurv: { id: 'skurv', navn: 'Æbleskurv', niveau: 3, trae: true, kur: { tryk: 'rive' }, ikon: 'plage_skurv',
      siger: 'Æbleskurv! Svampen bor i de gamle blade under træerne. Tryk på træerne og riv bladene væk.',
      loest: 'Bladene er revet væk. Æbletræerne er raske igen. Du får to kløverblade.',
      red: 'Tryk på hvert sygt træ og riv de gamle blade væk.',
      forebyg: 'Har du revet bladene, kommer skurven sjældnere i et døgn.',
      fakta: 'Æbleskurv overvintrer i de nedfaldne blade. Derfor hjælper det at fjerne dem.' },
    skimmel: { id: 'skimmel', navn: 'Kartoffelskimmel', niveau: 2, mark: ['kartoffel', 'tomat'], kur: { tryk: 'top' }, ikon: 'plage_skimmel', smitte: true,
      siger: 'Kartoffelskimmel! Svampen smitter fra mark til mark. Tryk på de syge marker og fjern toppen. Så høster du det, der er nået at vokse.',
      loest: 'Toppen er fjernet. Det, der var vokset, er reddet. Du får to kløverblade.',
      red: 'Tryk på hver syg mark og fjern toppen. Du høster med det samme, men lidt mindre.',
      forebyg: 'Så kartofler og tomater med afstand, så de ikke står ved siden af hinanden. Så kan svampen ikke springe fra mark til mark.',
      fakta: 'Kartoffelskimmel er den værste sygdom i kartofler. Sædskifte og robuste sorter hjælper.' },
    snegle: { id: 'snegle', navn: 'Dræbersnegle', niveau: 4, mark: ['kaal', 'jordbaer', 'salat'], kur: { dyr: 'loebeaender' }, ikon: 'snegl',
      siger: 'Dræbersneglene er kommet! De spiser kål og jordbær. Køb løbeænder til folden på Marken, eller tryk på sneglene og saml dem.',
      loest: 'Løbeænderne spiser sneglene. Afgrøderne er reddet. Du får to kløverblade.',
      red: 'Køb løbeænder til folden på Marken, eller saml sneglene med hænderne. Tryk på hver snegl på de ramte marker.',
      forebyg: 'Har du løbeænder nok, kommer sneglene ikke ind. Jo højere niveau, jo flere løbeænder skal der til.',
      fakta: 'Løbeænder elsker snegle. De går rundt mellem planterne og spiser dem. Man kan også samle sneglene med hænderne.' },
    graaskimmel: { id: 'graaskimmel', navn: 'Gråskimmel', niveau: 6, mark: ['jordbaer'], kur: { byg: 'regntag' }, ikon: 'plage_graaskimmel',
      siger: 'Gråskimmel på jordbærrene! Svampen elsker regn. Byg et regntag i værkstedet.',
      red: 'Byg et regntag i værkstedet. Når det er på vej, er jordbærrene sikret.',
      forebyg: 'Et regntag holder også gråskimmel væk næste gang. På høje niveauer skal regntaget være større.',
      loest: 'Regntaget holder jordbærrene tørre. De er reddet. Du får to kløverblade.',
      fakta: 'Et regntag over jordbærrene er den bedste hjælp mod gråskimmel, når man dyrker økologisk.' },
    mus: { id: 'mus', navn: 'Markmus', niveau: 2, mark: ['korn', 'rug', 'havre'], kur: { byg: 'taarnfalk' }, ikon: 'plage_mus',
      siger: 'Markmusene er kommet! De spiser kornet. Byg en redekasse til tårnfalken i værkstedet.',
      loest: 'Tårnfalken er flyttet ind og jager musene. Kornet er reddet. Du får to kløverblade.',
      red: 'Byg en redekasse til tårnfalken i værkstedet.',
      forebyg: 'Tårnfalken holder også musene væk næste gang. På høje niveauer skal der flere redekasser til.',
      fakta: 'Tårnfalken lever mest af mus. En redekasse kan lokke den til gården.' },
    mider: { id: 'mider', navn: 'Røde mider', niveau: 3, hoens: true, kur: { tryk: 'rent' }, ikon: 'plage_mider',
      siger: 'Røde mider i hønsehuset! De gemmer sig i sprækkerne om dagen. Tryk på hønsehuset og gør det rent.',
      loest: 'Hønsehuset er rent. Hønsene lægger æg igen. Du får to kløverblade.', tabt: 'Øv. De røde mider tog halvdelen af æggene. Næste gang går det bedre.',
      red: 'Tryk på hønsehuset og gør det rent.',
      forebyg: 'Har du gjort rent, kommer miderne sjældnere i et døgn.',
      fakta: 'Røde mider gemmer sig i sprækker i hønsehuset om dagen og kommer frem om natten.' },
    /* v0.29 (Kaspers ønske 12/12): rotter og mus i laden. De spiser af lageret (korn, mel og det, der er gemt til foder).
       Kuren er en gårdkat fra butikken. Markmusene på Marken har stadig tårnfalkekassen */
    rotter: { id: 'rotter', navn: 'Rotter og mus', niveau: 3, lade: true, kur: { ting: 'kat' }, ikon: 'rotte',
      siger: 'Rotter og mus i laden! De spiser af kornet, melet og foderet. Køb en gårdkat i butikken.',
      loest: 'Gårdkatten jager rotterne og musene ud af laden. Lageret er reddet. Du får to kløverblade.',
      tabt: 'Øv. Rotterne og musene nappede nogle få stykker i laden. En gårdkat holder dem væk næste gang.',
      red: 'Køb en gårdkat i butikken. Katten bor i laden og jager rotter og mus.',
      forebyg: 'Har du en gårdkat, kommer rotterne og musene ikke ind i laden.',
      fakta: 'Katte på gårde holder mus og rotter nede, især i lader og foderrum.' }
  };
  KG.PLAGE_ORDER = ['skimmel', 'mus', 'skurv', 'mider', 'rotter', 'aeblevikler', 'kaalsommerfugl', 'gulerodsflue', 'snegle', 'graaskimmel'];
  /* v0.29: hvilke ting i butikken er en kat eller en hund (gårdkatten og pyntens katte tæller alle) */
  KG.KATTE = ['kat', 'kat_sort', 'kat_graa'];
  KG.HUNDE = ['hund', 'hund_sort', 'hund_plet'];
  SIM.harKat = function (st) { return KG.KATTE.some(function (id) { return st.ejer.indexOf(id) >= 0; }); };
  SIM.harHund = function (st) { return KG.HUNDE.some(function (id) { return st.ejer.indexOf(id) >= 0; }); };
  var harTing = function (st, id) { return id === 'kat' ? SIM.harKat(st) : id === 'hund' ? SIM.harHund(st) : st.ejer.indexOf(id) >= 0; };
  /* det, rotterne spiser af: korn, mel og alt, der er gemt til foder */
  SIM.rotteMad = function (st) {
    var r = {};
    for (var v in st.lager) { if (!(st.lager[v] > 0)) continue; if (v === 'korn' || v === 'mel' || v === 'rug' || v === 'havre' || SIM.res(st, v).foder > 0) r[v] = st.lager[v]; }
    return r;
  };
  /* v3.01: rotterne spiser højst nogle få stykker af én vare (styrke 1, 2 og 3), aldrig en andel af lageret */
  KG.ROTTE_STK = [2, 3, 4];
  SIM.rotterSpiser = function (st, styrke) {
    var mad = SIM.rotteMad(st), stk = KG.ROTTE_STK[Math.max(1, Math.min(3, styrke || 1)) - 1], tab = {}, bedst = null;
    for (var q in mad) if (bedst === null || mad[q] > mad[bedst]) bedst = q;   // der, hvor der er mest at komme efter
    if (bedst !== null) {
      var v = bedst, n = Math.min(mad[v], stk);
      st.lager[v] -= n; if (st.lager[v] <= 0) delete st.lager[v];
      tab[v] = n;
      /* det gemte kan ikke være mere, end der ligger */
      var r = SIM.res(st, v), har = st.lager[v] || 0;
      if (r.saa > har) SIM.setRes(st, v, 'saa', har);
      if (r.foder > har - Math.min(r.saa, har)) SIM.setRes(st, v, 'foder', Math.max(0, har - Math.min(r.saa, har)));
    }
    return tab;
  };

  function sekunder(lo, hi, r) { return Math.round(lo + (hi - lo) * r); }

  /* v0.26 (Kaspers ønske 11/12): angrebene bliver voldsommere, jo højere niveau man er på.
     Styrken er 1, 2 eller 3. Den bestemmer, hvor mange løbeænder der skal til, hvor stort et middel skal være,
     og hvor mange tryk hvert ramt sted skal have */
  SIM.plageStyrke = function (st, P) { return Math.max(1, Math.min(3, 1 + Math.floor(Math.max(0, (st.niveau || 1) - (P.niveau || 1)) / 3))); };
  SIM.plageBehov = function (st, P) {
    var n = SIM.plageStyrke(st, P), k = P.kur;
    if (k.byg && KG.BYG[k.byg]) return Math.min(n, KG.BYG[k.byg].lvl.length);
    if (k.dyr && KG.DYR[k.dyr]) return Math.min(n, KG.DYR[k.dyr].max);
    if (k.tryk === 'top' || k.ting) return 1;
    return n;
  };
  /* marker, der ligger lige op ad hinanden (ikke på skrå) */
  SIM.naboMarker = function (a, b) {
    var F = KG.FIELD.plots, A = F[a], B = F[b]; if (!A || !B || a === b) return false;
    var dx = Math.abs(A.gx - B.gx), dy = Math.abs(A.gy - B.gy);
    return (dx < 0.01 && dy < 3.5) || (dy < 0.01 && dx < 2.4);
  };
  /* hvilke marker, træer og flokke ville plagen ramme lige nu */
  SIM.plageMaal = function (st, P, now) {
    var r = [];
    if (P.mark && P.smitte) {
      /* smitsom svamp: den springer kun mellem marker, der står op ad hinanden. På niveau 2 og 3 blæser den længere */
      var syge = st.plots.filter(function (p) { return p.open && p.crop && P.mark.indexOf(p.crop) >= 0 && now < p.readyAt; });
      var langt = SIM.plageStyrke(st, P) >= 2 && syge.length >= 2;
      syge.forEach(function (p) { if (langt || syge.some(function (q) { return SIM.naboMarker(p.id, q.id); })) r.push({ k: 'p', i: p.id }); });
    } else if (P.mark) st.plots.forEach(function (p) { if (p.open && p.crop && P.mark.indexOf(p.crop) >= 0 && now < p.readyAt) r.push({ k: 'p', i: p.id }); });
    if (P.trae) (st.trees || []).forEach(function (t, i) { var pl = t.sort && KG.TREES[t.sort] && KG.TREES[t.sort].plager; if (t.sort && !t.doed && now < t.readyAt && (!pl || pl.indexOf(P.id) >= 0)) r.push({ k: 't', i: i }); });   // V3.01 del A: kun de træer, plagen rammer
    if (P.hoens && st.dyr.hoens && st.dyr.hoens.n > 0) r.push({ k: 'd', i: 'hoens' });
    if (P.lade && Object.keys(SIM.rotteMad(st)).length) r.push({ k: 'l', i: 'lade' });
    return r;
  };
  /* er gården allerede beskyttet? */
  SIM.plageKurOk = function (st, P, now) {
    var k = P.kur, n = SIM.plageBehov(st, P);
    if (k.byg) return SIM.bygLvl(st, k.byg, now) >= n;
    if (k.dyr) return !!(st.dyr[k.dyr] && st.dyr[k.dyr].n >= n);
    if (k.ting) return harTing(st, k.ting);
    return false;
  };
  /* hvor langt er man: fx 1 af 3 løbeænder eller trin 1 af 2 */
  SIM.plageHar = function (st, P, now) { var k = P.kur; return k.byg ? SIM.bygLvl(st, k.byg, now) : k.dyr ? (st.dyr[k.dyr] ? st.dyr[k.dyr].n : 0) : k.ting ? (harTing(st, k.ting) ? 1 : 0) : 0; };
  /* er midlet under bygning? Så er afgrøden sikret, og plagen venter på, at det er færdigt */
  SIM.plageKurIGang = function (st, P, now) {
    var b = P.kur.byg && st.byg[P.kur.byg];
    return !!(b && b.doneAt && now < b.doneAt && b.lvl + 1 >= SIM.plageBehov(st, P));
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
    /* v0.26: har man revet blade eller gjort rent inden for et døgn, kommer den plage sjældnere */
    var vaegt = valg.map(function (id) { var f = st.forebyg && st.forebyg[id]; return f && now - f < 24 * 3600e3 ? 0.25 : 1; });
    var sum = vaegt.reduce(function (a, b) { return a + b; }, 0), x = SIM.rand(st) * sum, vi = 0;
    while (vi < valg.length - 1 && x >= vaegt[vi]) { x -= vaegt[vi]; vi++; }
    var id = valg[vi], P = KG.PLAGER[id];
    if (SIM.plageKurOk(st, P, now)) {
      st.plageSidst = id; st.blade += R.afvaerget;
      return { type: 'plage_afvaerget', id: id, blade: R.afvaerget };
    }
    var tot = sekunder(R.varer[0], R.varer[1], SIM.rand(st)) * 1000;
    st.plage = { id: id, left: tot, tot: tot, maal: SIM.plageMaal(st, P, now), fix: [], sikret: false, styrke: SIM.plageStyrke(st, P), tryk: {} };
    st.plageSidst = id; st.stat.plager = (st.stat.plager || 0) + 1;
    return { type: 'plage_start', id: id };
  }
  function slut(st, ok, now) {
    var R = KG.PLAGE_R, pl = st.plage, P = KG.PLAGER[pl.id], ev = { type: ok ? 'plage_loest' : 'plage_tabt', id: pl.id };
    if (ok) { st.blade += R.belonning; ev.blade = R.belonning; st.stat.plagerLoest = (st.stat.plagerLoest || 0) + 1; if (P.kur.tryk) { st.forebyg = st.forebyg || {}; st.forebyg[pl.id] = now || 0; } }
    else {
      pl.maal.forEach(function (m) {
        if (pl.fix.indexOf(m.k + m.i) >= 0) return;
        if (m.k === 'p') { var p = st.plots[m.i]; if (p && p.crop) p.plage = 1; }
        else if (m.k === 't') { var t = st.trees[m.i]; if (t && t.sort) t.plage = 1; }
        else if (m.k === 'd') { var f = st.dyr[m.i]; if (f) f.plage = 1; }
        else if (m.k === 'l') ev.tab = SIM.rotterSpiser(st, pl.styrke);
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
      if (SIM.plageKurOk(st, P, now) || !pl.maal.length || pl.maal.every(function (m) { return pl.fix.indexOf(m.k + m.i) >= 0; })) { ev.push(slut(st, true, now)); return ev; }
      if (SIM.plageKurIGang(st, P, now)) { pl.sikret = true; return ev; }   // midlet er på vej: intet går tabt
      if (!spiller) return ev;                                                  // v3.01: man er væk, så plagen venter
      pl.left -= gap;
      if (pl.left <= 0) ev.push(slut(st, false, now));
      return ev;
    }
    if (!spiller || st.plageFra === false || KG.PLAGER_FRA || (typeof window !== 'undefined' && window.KG_PLAGER === false)) return ev;
    if (SIM.vejrAktiv && SIM.vejrAktiv(st)) return ev;   // V3.03: ét problem ad gangen, plagen venter på vejret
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
    pl.tryk = pl.tryk || {};
    var behov = P.kur.tryk === 'top' ? 1 : (pl.styrke || 1), n = pl.tryk[k + i] = (pl.tryk[k + i] || 0) + 1;
    if (n < behov) return { ok: true, alle: false, tryk: P.kur.tryk, mangler: behov - n };
    if (pl.fix.indexOf(k + i) < 0) pl.fix.push(k + i);
    /* skimmel: toppen fjernes, og marken kan høstes nu med det, der er nået at vokse */
    if (P.kur.tryk === 'top' && k === 'p') { var p = st.plots[i]; if (p && p.crop) { var f = Math.max(0.3, Math.min(1, (now - p.sownAt) / Math.max(1, p.readyAt - p.sownAt))); p.top = Math.round((0.4 + 0.5 * f) * 100) / 100; p.readyAt = now; } }
    var alle = pl.maal.every(function (m) { return pl.fix.indexOf(m.k + m.i) >= 0; });
    return { ok: true, alle: alle, tryk: P.kur.tryk };
  };
  SIM.plageRamt = function (st, k, i) {
    var pl = SIM.plageAktiv(st); if (!pl) return false;
    return pl.maal.some(function (m) { return m.k === k && String(m.i) === String(i) && pl.fix.indexOf(m.k + m.i) < 0; });
  };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
