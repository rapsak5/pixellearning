/* ============================================================
   KLØVERGÅRDEN · sim/have.js
   Frugthaven, Skovkanten, powerups og Ottos opgaver. Ren logik
   uden tegning, som rules.js. Alle funktioner svarer {ok, ...}.

   Æbler:   et træ vokser først op og giver så æbler igen og igen. Fra v0.26 tager det længere tid,
            træet bliver gammelt og giver færre (SIM.alder), og det kan få kræft og dø, hvis det ikke beskæres.
            Én sort alene giver lidt. To sorter giver mere. To sorter
            og et bistade giver fuld høst.
   Dyr:     foderet købes for mønter, når dyrene fodres. Æg og mælk sælges direkte.
            Bagefter giver de æg, mælk og gødning til jorden.
   Dødt ved og insekthotel giver kløverblade over tid.
   ============================================================ */
(function (KG) {
  'use strict';
  var SIM = KG.SIM = KG.SIM || {};
  var has = function (st, id) { return st.ejer.indexOf(id) >= 0; };
  var tael = function (st, key, n) { st.tael[key] = (st.tael[key] || 0) + (n == null ? 1 : n); };

  /* ---------- Frugthaven ---------- */
  SIM.treeCount = function (st) { var n = 0; st.trees.forEach(function (t) { if (t.sort) n++; }); return n; };
  /* V3.01 del A: art = træets slags (aeble, paere, kirsebaer). Uden art tælles alle sorter */
  SIM.treeSorts = function (st, art) { var s = {}; st.trees.forEach(function (t) { if (t.sort && (!art || KG.TREES[t.sort].art === art)) s[t.sort] = 1; }); return Object.keys(s).length; };
  /* hvor stor en del af høsten man får: bestøvning. Regnes for hver slags træ for sig (æbler for sig, pærer for sig).
     En sort, der bestøver sig selv (kirsebær), tæller som to sorter. Bier fra bistadet giver fuld høst */
  SIM.pollination = function (st, art) {
    var R = KG.REGLER; art = art || 'aeble';
    var n = SIM.treeSorts(st, art), selv = st.trees.some(function (t) { return t.sort && KG.TREES[t.sort].art === art && KG.TREES[t.sort].selv; });
    if (KG.TRAE_ARTER[art] && KG.TRAE_ARTER[art].sorter.every(function (so) { return KG.TREES[so].uafh; })) return 1;   // V3.18: figner sætter frugt uden bestøvning
    if (n >= 2 || selv) return has(st, 'bistade') ? 1 : R.toSorter;
    return R.enSort;
  };
  /* V3.01 del A: træets slags og frugt. Pæretræer og kirsebærtræer låses op med niveauer (KG.NIVEAU trae) */
  SIM.traeArt = function (sort) { return (KG.TREES[sort] && KG.TREES[sort].art) || 'aeble'; };
  SIM.traeVare = function (sort) { return (KG.TREES[sort] && KG.TREES[sort].vare) || 'aeble'; };
  SIM.traeNiveau = function (art) { return art === 'aeble' ? 0 : SIM.niveauFor ? SIM.niveauFor('trae', art) : 0; };
  SIM.traeAaben = function (st, sort) { var L = SIM.traeNiveau(SIM.traeArt(sort)); return !L || st.niveau >= L; };
  /* hvor mange bier man ser over Frugthaven (0 til 3): den dårligste slags træ bestemmer */
  SIM.bestoevBier = function (st) {
    var arter = {}; st.trees.forEach(function (t) { if (t.sort) arter[KG.TREES[t.sort].art] = 1; });
    var ids = Object.keys(arter); if (!ids.length) return 0;
    var p = Math.min.apply(null, ids.map(function (a) { return SIM.pollination(st, a); }));
    return p >= 1 ? 3 : p >= KG.REGLER.toSorter ? 2 : 1;
  };
  SIM.canPlant = function (st, slot, sort) {
    var t = st.trees[slot], d = KG.TREES[sort];
    if (!t || !d) return { ok: false, why: 'ukendt' };
    if (!st.omraader.frugthaven) return { ok: false, why: 'laast' };
    if (t.sort) return { ok: false, why: 'optaget' };
    if (!SIM.inTut(st) && !SIM.traeAaben(st, sort)) return { ok: false, why: 'niveau', niveau: SIM.traeNiveau(SIM.traeArt(sort)) };
    if (!SIM.inTut(st) && !SIM.afford(st, SIM.treePris(st))) return { ok: false, why: 'raad' };
    return { ok: true };
  };
  SIM.treePris = function (st) { var p = KG.TREE_PRIS[SIM.treeCount(st)]; return p == null ? null : typeof p === 'number' ? { moenter: p } : p; };
  SIM.plant = function (st, slot, sort, now) {
    var chk = SIM.canPlant(st, slot, sort); if (!chk.ok) return chk;
    var t = st.trees[slot], d = KG.TREES[sort], tut = SIM.inTut(st);
    if (!tut) SIM.pay(st, SIM.treePris(st));
    t.sort = sort; t.plantet = now; t.readyAt = now + (tut ? d.oeve : d.vokse) * 1000; t.gen = 0; t.syg = t.doed = false;
    tael(st, 'plant'); tael(st, 'plant_' + d.art);
    return { ok: true, sorter: SIM.treeSorts(st, d.art), art: d.art, selv: !!d.selv };
  };
  /* hvad ser man: stage 0 lille træ, 1 halvstort, 2 stort med blomster eller grønne æbler, 3 klar med æbler */
  SIM.treeView = function (st, t, now) {
    if (!t.sort) return { sort: null, ready: false, stage: -1, left: 0, frac: 0 };
    var d = KG.TREES[t.sort], start = t.gen ? t.readyAt - d.frugt * 1000 : t.plantet;
    var tot = Math.max(1, t.readyAt - start), frac = Math.max(0, Math.min(1, (now - start) / tot)), ready = now >= t.readyAt;
    var stage = ready ? 3 : t.gen ? 2 : frac < 0.5 ? 0 : 1;
    var doed = !!t.doed;
    return { sort: t.sort, ready: ready && !doed, stage: stage, left: Math.max(0, t.readyAt - now), frac: frac, blossom: !ready && t.gen > 0 && frac < 0.45, gen: t.gen, syg: !!t.syg && !doed, doed: doed, udtjent: !!t.udtjent, gammel: SIM.gammel(t), alder: SIM.alder(t), tilbage: SIM.hoestTilbage(t) };
  };
  /* v0.26: alder. 1 er fuld høst, og tallet falder, jo flere gange træet eller busken er høstet */
  SIM.alder = function (t, busk) { var A = KG.REGLER[busk ? 'alderBusk' : 'alderTrae'], g = t.gen || 0; return g <= A.fuld ? 1 : Math.max(A.min, 1 - (g - A.fuld) * A.fald); };
  SIM.gammel = function (t, busk) { return SIM.alder(t, busk) < 0.75; };
  /* v0.34: udtjent. Så mange høster, og så går træet eller busken ud */
  SIM.udtjent = function (t, busk) { var A = KG.REGLER[busk ? 'alderBusk' : 'alderTrae']; return !!A.doed && (t.gen || 0) >= A.doed; };
  SIM.hoestTilbage = function (t, busk) { var A = KG.REGLER[busk ? 'alderBusk' : 'alderTrae']; return Math.max(0, (A.doed || 99) - (t.gen || 0)); };
  /* fast tilfældighed pr. træ og høst, så testene giver samme resultat hver gang */
  var hash = function (a, b, c) { var h = (a * 374761393 + b * 668265263 + (c | 0)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  SIM.kraeftChance = function (t) { var K = KG.REGLER.kraeft, g = t.gen || 0; return Math.min(K.max, K.start + Math.max(0, g - K.fra) * K.pr); };
  /* v3.01: et sygt træ dør ikke af sygdom. Det giver halv høst, til det bliver beskåret. Kun alderen kan fælde det (v0.34).
     Svarer true, hvis træet er dødt (gammelt, eller et gammelt gem, hvor kræften nåede at dræbe det) */
  SIM.treeTjek = function (st, slot, now) {
    var t = st.trees[slot]; if (!t || !t.sort) return false;
    return !!t.doed;
  };
  SIM.beskaer = function (st, slot, now) {
    var t = st.trees[slot]; if (!t || !t.sort || t.doed || !t.syg) return { ok: false, why: 'rask' };
    var pris = { moenter: KG.REGLER.kraeft.beskaer }; if (!SIM.afford(st, pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, pris); t.syg = false; tael(st, 'beskaer');
    return { ok: true };
  };
  /* fæld et gammelt eller dødt træ, så pladsen kan plantes igen */
  /* V3.03 (Kaspers ønske 14/12): et sundt træ eller en sund busk kan også fældes eller graves op, så man kan plante en anden sort.
     Man får en fjerdedel af det, den sidst købte kostede, tilbage (et dødt træ giver ingen mønter) */
  SIM.salgsPris = function (st, slags, slot) {
    var t = slags === 'busk' ? st.buske[slot] : st.trees[slot]; if (!t || !t.sort || t.doed) return 0;
    var n = slags === 'busk' ? SIM.buskCount(st) : SIM.treeCount(st), p = (slags === 'busk' ? KG.BUSK_PRIS : KG.TREE_PRIS)[Math.max(0, n - 1)];
    var m = p == null ? 0 : typeof p === 'number' ? p : p.moenter || 0;
    return Math.round(m * 0.25 / 10) * 10;
  };
  SIM.faeld = function (st, slot) {
    var t = st.trees[slot]; if (!t || !t.sort) return { ok: false, why: 'tom' };
    var penge = SIM.inTut(st) ? 0 : SIM.salgsPris(st, 'trae', slot); if (penge) { st.moenter += penge; st.stat.tjent = (st.stat.tjent || 0) + penge; }
    var sort = t.sort; t.sort = null; t.plantet = t.readyAt = 0; t.gen = 0; t.syg = t.doed = t.udtjent = false; t.plage = 0;
    tael(st, 'faeld'); return { ok: true, sort: sort, moenter: penge };
  };
  SIM.pickYield = function (st, t) { var d = KG.TREES[t.sort]; return Math.max(1, Math.round(d.udbytte * SIM.pollination(st, d.art) * SIM.alder(t) * (t.syg ? KG.REGLER.kraeft.hoest : 1) * (SIM.aebleFaktor && d.art !== 'kirsebaer' ? SIM.aebleFaktor(st, st.last) : 1) * (t.plage && KG.PLAGE_R ? KG.PLAGE_R.tab : 1))); };
  SIM.pick = function (st, slot, now) {
    var t = st.trees[slot]; if (!t || !t.sort) return { ok: false, why: 'tom' };
    if (SIM.treeTjek(st, slot, now)) return { ok: false, why: 'doed' };
    if (now < t.readyAt) return { ok: false, why: 'vokser' };
    var d = KG.TREES[t.sort], n = SIM.pickYield(st, t), pol = SIM.pollination(st, d.art), vare = d.vare || 'aeble';
    if (!SIM.kanGemme(st, vare, n)) return SIM.ikkePlads(st, vare, n);
    var v = SIM.earn(st, vare, n);
    t.readyAt = now + d.frugt * 1000; t.gen++; t.plage = 0;
    /* v0.34: for gammelt. Træet går ud efter sidste høst */
    if (!SIM.inTut(st) && SIM.udtjent(t)) { t.doed = true; t.udtjent = true; t.syg = false; tael(st, 'trae_udtjent'); tael(st, 'pluk'); tael(st, 'hoest_' + vare, n); st.stat.hoest++;
      return { ok: true, n: n, moenter: v, vare: vare, art: d.art, pol: pol, sorter: SIM.treeSorts(st, d.art), nySort: SIM.nySort(st, t.sort), syg: false, gammel: true, udtjent: true }; }
    /* v0.26: kræft. Kun uden for øvebanen */
    var syg = false;
    if (!SIM.inTut(st) && !t.syg && hash(slot + 1, t.gen, Math.floor((t.plantet || 0) / 1000)) < SIM.kraeftChance(t)) { t.syg = true; syg = true; tael(st, 'kraeft'); }
    tael(st, 'pluk'); tael(st, 'hoest_' + vare, n); st.stat.hoest++;
    return { ok: true, n: n, moenter: v, vare: vare, art: d.art, pol: pol, sorter: SIM.treeSorts(st, d.art), nySort: SIM.nySort(st, t.sort), syg: syg, gammel: SIM.gammel(t) };
  };

  /* ---------- bærbuske ---------- */
  SIM.buskCount = function (st) { var n = 0; st.buske.forEach(function (t) { if (t.sort) n++; }); return n; };
  SIM.buskArter = function (st) { var s = {}; st.buske.forEach(function (t) { if (t.sort) s[t.sort] = 1; }); return Object.keys(s).length; };
  SIM.buskPris = function (st) { var p = KG.BUSK_PRIS[SIM.buskCount(st)]; return p == null ? null : typeof p === 'number' ? { moenter: p } : p; };
  SIM.plantBusk = function (st, slot, sort, now) {
    var t = st.buske[slot], d = KG.BUSKE[sort];
    if (!t || !d) return { ok: false, why: 'ukendt' };
    if (!st.omraader.frugthaven) return { ok: false, why: 'laast' };
    if (t.sort) return { ok: false, why: 'optaget' };
    var pris = SIM.buskPris(st); if (!pris || !SIM.afford(st, pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, pris);
    t.sort = sort; t.plantet = now; t.readyAt = now + d.vokse * 1000; t.gen = 0;
    tael(st, 'busk');
    return { ok: true };
  };
  SIM.buskView = function (st, t, now) {
    if (!t.sort) return { sort: null, ready: false, stage: -1, left: 0, frac: 0 };
    var d = KG.BUSKE[t.sort], start = t.gen ? t.readyAt - d.frugt * 1000 : t.plantet;
    var tot = Math.max(1, t.readyAt - start), frac = Math.max(0, Math.min(1, (now - start) / tot)), ready = now >= t.readyAt && !t.doed;
    if (t.doed) return { sort: t.sort, ready: false, doed: true, stage: 1, left: 0, frac: 0, gen: t.gen, gammel: true, alder: 0, tilbage: 0 };
    return { sort: t.sort, ready: ready, stage: ready ? 3 : t.gen ? (frac < 0.45 ? 2 : 1) : frac < 0.5 ? 0 : 1, left: Math.max(0, t.readyAt - now), frac: frac, gen: t.gen, gammel: SIM.gammel(t, true), alder: SIM.alder(t, true), tilbage: SIM.hoestTilbage(t, true) };
  };
  SIM.buskYield = function (st, t) { return Math.max(1, Math.round(KG.BUSKE[t.sort].udbytte * SIM.alder(t, true) * (has(st, 'bistade') ? 1 : KG.REGLER.buskUdenBier))); };
  SIM.fjernBusk = function (st, slot) {
    var t = st.buske[slot]; if (!t || !t.sort) return { ok: false, why: 'tom' };
    var penge = SIM.inTut(st) ? 0 : SIM.salgsPris(st, 'busk', slot); if (penge) { st.moenter += penge; st.stat.tjent = (st.stat.tjent || 0) + penge; }
    var sort = t.sort; t.sort = null; t.plantet = t.readyAt = 0; t.gen = 0; t.doed = false; tael(st, 'fjern_busk'); return { ok: true, sort: sort, moenter: penge };
  };
  SIM.pickBusk = function (st, slot, now) {
    var t = st.buske[slot]; if (!t || !t.sort) return { ok: false, why: 'tom' };
    if (t.doed) return { ok: false, why: 'doed' };
    if (now < t.readyAt) return { ok: false, why: 'vokser' };
    var d = KG.BUSKE[t.sort], n = SIM.buskYield(st, t);
    if (!SIM.kanGemme(st, t.sort, n)) return SIM.ikkePlads(st, t.sort, n);
    var v = SIM.earn(st, t.sort, n);
    t.readyAt = now + d.frugt * 1000; t.gen++;
    var udt = !SIM.inTut(st) && SIM.udtjent(t, true); if (udt) { t.doed = true; tael(st, 'busk_udtjent'); }   // v0.34: busken går ud efter sidste høst
    tael(st, 'pluk_busk'); tael(st, 'hoest_' + t.sort, n); st.stat.hoest++;
    return { ok: true, n: n, moenter: v, vare: t.sort, bier: has(st, 'bistade'), nySort: SIM.nySort(st, t.sort), udtjent: udt };
  };

  /* ---------- Skovkanten ---------- */
  SIM.dyrPris = function (st, id) { var D = KG.DYR[id], f = st.dyr[id]; if (f.n >= D.max) return null; var p = D.pris[f.n]; return typeof p === 'number' ? { moenter: p } : p; };
  SIM.buyDyr = function (st, id) {
    var D = KG.DYR[id], f = st.dyr[id]; if (!D || !f) return { ok: false, why: 'ukendt' };
    if (st.niveau < (D.niveau || 1)) return { ok: false, why: 'niveau', niveau: D.niveau };
    var pris = SIM.dyrPris(st, id); if (!pris) return { ok: false, why: 'fuld' };
    if (!SIM.afford(st, pris)) return { ok: false, why: 'raad' };
    SIM.pay(st, pris); f.n++;
    return { ok: true, n: f.n };
  };
  SIM.foderNeed = function (st, id) { return KG.DYR[id].aed * st.dyr[id].n; };
  /* V3.18 (Kaspers ønske 26/12): flokken kan give kød i stedet (KG.DYR[id].valg). f.v er det, man har valgt.
     f.pv er det, flokken giver i den omgang, der er i gang (sat ved fodring), så et skift først gælder fra næste fodring.
     SIM.dyrP svarer med det, der gælder lige nu: { i, giver, antal, tid, navn, rigtig } */
  SIM.dyrP = function (st, id, i) {
    var D = KG.DYR[id], f = st && st.dyr[id], V = D.valg;
    if (i == null) i = f ? (f.readyAt ? f.pv | 0 : f.v | 0) : 0;
    var m = V && V[i] && i > 0 ? V[i] : null;
    return { i: m ? i : 0, giver: m ? m.giver : D.giver, antal: m ? m.antal : D.antal, tid: m ? m.tid : D.tid, navn: V && V[m ? i : 0] ? V[m ? i : 0].navn : '', rigtig: m && m.rigtig ? m.rigtig : D.rigtig };
  };
  SIM.dyrValg = function (st, id, i) {
    var D = KG.DYR[id], f = st.dyr[id]; if (!D || !f || !D.valg || !D.valg[i]) return { ok: false, why: 'ukendt' };
    if ((f.v | 0) === i) return { ok: true, i: i, uaendret: true, senere: !!f.readyAt && (f.pv | 0) !== i };
    f.v = i; if (!f.readyAt) f.pv = i;
    tael(st, 'dyrvalg_' + id);
    return { ok: true, i: i, senere: !!f.readyAt };
  };
  /* foderet købes for mønter, når dyrene skal fodres (der er intet lager) */
  SIM.foderPris = function (st, id) { var D = KG.DYR[id]; return SIM.foderNeed(st, id) * KG.CROPS[D.foder].pris; };
  SIM.flokView = function (st, id, now) {
    var r = SIM.flokView0(st, id, now);
    /* v3.01: skræmt af ræven, gemmer sig én runde */
    if (r.n && SIM.raevGemt && SIM.raevGemt(st, id, now)) { r.gemt = true; r.gemtLeft = st.dyr[id].gemtTil - now; }
    return r;
  };
  SIM.flokView0 = function (st, id, now) {
    var f = st.dyr[id];
    if (!f.n) return { n: 0, state: 'tom' };
    if (!f.readyAt) return { n: f.n, state: 'sulten', pris: SIM.foderPris(st, id), kan: st.moenter >= SIM.foderPris(st, id) };
    if (now >= f.readyAt) return { n: f.n, state: 'klar' };
    return { n: f.n, state: 'spiser', left: f.readyAt - now, frac: Math.max(0, Math.min(1, (now - f.fedAt) / Math.max(1, f.readyAt - f.fedAt))) };
  };
  SIM.feed = function (st, id, now, buy) {
    var D = KG.DYR[id], f = st.dyr[id]; if (!D || !f || !f.n) return { ok: false, why: 'tom' };
    if (SIM.raevGemt && SIM.raevGemt(st, id, now)) return { ok: false, why: 'gemt' };
    if (f.readyAt) return { ok: false, why: 'maet' };
    var pris = SIM.foderPris(st, id); if (st.moenter < pris) return { ok: false, why: 'raad', pris: pris };
    st.moenter -= pris;
    f.pv = f.v | 0;   // V3.18: det, flokken er valgt til at give, låses for denne omgang
    f.fedAt = now; f.readyAt = now + SIM.dyrP(st, id).tid * 1000;
    tael(st, 'fodr_' + id);
    return { ok: true };
  };
  SIM.collect = function (st, id, now) {
    var D = KG.DYR[id], f = st.dyr[id]; if (!f || !f.readyAt || now < f.readyAt) return { ok: false, why: 'ikke_klar' };
    var P = SIM.dyrP(st, id), n = P.antal * f.n, g = 0;   // V3.18: æg eller kød, mælk eller kød, uld eller kød, bacon eller skinke
    if (P.giver && n && !SIM.kanGemme(st, P.giver, f.plage && KG.PLAGE_R ? Math.max(1, Math.round(n * KG.PLAGE_R.tab)) : n)) return SIM.ikkePlads(st, P.giver, n);
    if (f.plage && KG.PLAGE_R) { n = Math.max(1, Math.round(n * KG.PLAGE_R.tab)); f.plage = 0; }   // mider uden rengøring (v0.21)
    var v = 0; if (P.giver && n) { v = SIM.earn(st, P.giver, n); tael(st, 'hoest_' + P.giver, n); }
    if (D.goedning) { var before = st.kompost; st.kompost = Math.min(KG.REGLER.kompostMax, st.kompost + D.goedning * f.n); g = st.kompost - before; }
    f.fedAt = 0; f.readyAt = 0; f.pv = f.v | 0;
    return { ok: true, vare: P.giver, n: n, moenter: v, goedning: g, gemt: P.giver ? SIM.sidstGemt || 0 : 0 };
  };
  /* dødt ved (altid i Skovkanten) og insekthotel (fra butikken) */
  SIM.vedOpen = function (st, key) { return !!st.omraader.skovkanten && (key === 'log' || has(st, 'hotel')); };
  SIM.vedBlade = function (st, key, now) {
    if (!SIM.vedOpen(st, key)) return 0;
    var R = KG.REGLER; return Math.max(0, Math.min(R.vedMax, Math.floor((now - st.ved[key]) / (R.vedHver * 1000))));
  };
  SIM.vedLeft = function (st, key, now) { var R = KG.REGLER, h = R.vedHver * 1000; return h - ((now - st.ved[key]) % h); };
  SIM.claimVed = function (st, key, now) {
    var n = SIM.vedBlade(st, key, now); if (n < 1) return { ok: false, why: 'ingen' };
    var R = KG.REGLER; st.blade += n;
    st.ved[key] = n >= R.vedMax ? now : st.ved[key] + n * R.vedHver * 1000;
    return { ok: true, n: n };
  };

  /* ---------- honning (v0.29b, Kaspers ønske 12/12) ----------
     Bistadet laver en portion honning hvert halvanden time (højst tre venter). Man skal have biavlerdragten for at tage den */
  KG.HONNING = { hver: 5400, portion: 2, max: 3 };
  /* V3.18 (Kaspers ønske 26/12): flere bistader. Det første købes i butikken, de næste ved bistadet (KG.BISTADER).
     st.bistader er de ekstra. Alle bistader har honning klar på samme tid */
  SIM.bistader = function (st) { return has(st, 'bistade') ? 1 + Math.max(0, Math.min((KG.BISTADER ? KG.BISTADER.max : 1) - 1, st.bistader | 0)) : 0; };
  SIM.bistadePris = function (st) { var n = SIM.bistader(st); if (!n || !KG.BISTADER || n >= KG.BISTADER.max) return null; return KG.BISTADER.pris[n - 1] || null; };
  SIM.koebBistade = function (st) {
    if (!has(st, 'bistade')) return { ok: false, why: 'bistade' };
    var p = SIM.bistadePris(st); if (!p) return { ok: false, why: 'fuld' };
    if (!SIM.afford(st, p)) return { ok: false, why: 'raad' };
    SIM.pay(st, p); st.bistader = (st.bistader | 0) + 1; tael(st, 'bistade');
    return { ok: true, n: SIM.bistader(st) };
  };
  SIM.honningKlar = function (st, now) {
    if (!has(st, 'bistade')) return 0;
    var H = KG.HONNING; return Math.max(0, Math.min(H.max, Math.floor((now - (st.ved.honning || now)) / (H.hver * 1000))));
  };
  SIM.honningLeft = function (st, now) { var h = KG.HONNING.hver * 1000; return h - ((now - (st.ved.honning || now)) % h); };
  SIM.tagHonning = function (st, now) {
    if (!has(st, 'bistade')) return { ok: false, why: 'bistade' };
    var n = SIM.honningKlar(st, now); if (n < 1) return { ok: false, why: 'ingen' };
    if (!has(st, 'biavler')) return { ok: false, why: 'dragt', n: n };
    var H = KG.HONNING, k = n * H.portion * SIM.bistader(st);   // V3.18: hvert bistade giver en portion
    if (!SIM.kanGemme(st, 'honning', k)) return SIM.ikkePlads(st, 'honning', k);
    st.ved.honning = n >= H.max ? now : st.ved.honning + n * H.hver * 1000;
    var v = SIM.earn(st, 'honning', k); tael(st, 'hoest_honning', k); st.stat.hoest++;
    return { ok: true, n: k, moenter: v, gemt: SIM.sidstGemt || 0 };
  };

  /* ---------- powerups ---------- */
  SIM.usePower = function (st, id, area, now) { var kv = 0;
    if (!(st.power[id] > 0)) return { ok: false, why: 'ingen' };
    var n = 0;
    if (id === 'regnsky') {
      if (area === 'marken') {
        st.plots.forEach(function (p) { if (p.open && p.crop && now < p.readyAt) { p.readyAt = now; if (p.lusAt && !p.sick) p.lusAt = 0; n++; } });
        st.strips.forEach(function (s) { if (s.endAt && now < s.bloomAt) { s.bloomAt = now; s.endAt = now + KG.REGLER.blomstTid * 1000; n++; } });
      } else if (area === 'frugthaven') {
        st.trees.concat(st.buske).forEach(function (t) { if (t.sort && now < t.readyAt) { t.readyAt = now; n++; } });
      } else if (area === 'skovkanten') {
        for (var d in st.dyr) { var f = st.dyr[d]; if (f.readyAt && now < f.readyAt) { f.readyAt = now; n++; } }
      }
      if (!n) return { ok: false, why: 'intet' };
    } else if (id === 'kasse') {
      n = KG.POWER.kasse.kartofler; kv = SIM.earn(st, 'kartoffel', n);
    } else if (id === 'bog') {
      n = 1;
    } else if (id === 'mariehoens') {
      st.plots.forEach(function (p) { if (p.sick || (p.lusAt && now < p.lusAt)) { if (p.sick) { p.mh = true; st.stat.reddet++; n++; } p.sick = false; p.lusAt = 0; } });
      if (!n) return { ok: false, why: 'ingen_lus' };
    } else return { ok: false, why: 'ukendt' };
    st.power[id]--;
    return { ok: true, id: id, n: n, moenter: kv || 0 };
  };

  /* ---------- Ottos opgaver ---------- */
  var REL = { hoest: 1, saa: 1, saelg: 1, pluk: 1, fodr: 1, lever: 1, lav: 1, pluk_busk: 1, butik: 1 };
  SIM.opgTal = function (st, m) {
    switch (m.type) {
      case 'marker': return SIM.openPlots(st);
      case 'hoest': return st.tael['hoest_' + m.id] || 0;
      case 'saa': return st.tael['saa_' + m.id] || 0;
      case 'saelg': return st.stat.tjent;
      case 'trae': return SIM.treeCount(st);
      case 'sorter': return SIM.treeSorts(st);
      case 'traesort': return st.trees.filter(function (t) { return t.sort === m.id; }).length;
      case 'pluk': return st.tael.pluk || 0;
      case 'omraade': return st.omraader[m.id] ? 1 : 0;
      case 'ting': return has(st, m.id) ? 1 : 0;
      case 'dyr': return st.dyr[m.id] ? st.dyr[m.id].n : 0;
      case 'fodr': return st.tael['fodr_' + m.id] || 0;
      case 'kort': return Object.keys(st.kort).length;
      case 'striber': return st.strips.filter(function (x) { return x.open; }).length;
      case 'afproev': return Object.keys(st.sorter).length;
      case 'lever': return st.tael.lever || 0;
      case 'busk': return SIM.buskCount(st);
      case 'buskarter': return SIM.buskArter(st);
      case 'byg': return st.byg[m.id] && st.byg[m.id].lvl ? 1 : 0;   // v0.35
      case 'lav': return st.tael['prod_' + m.id] || 0;
      case 'pluk_busk': return st.tael.pluk_busk || 0;
      case 'butik': return st.tael.butik_kasse || 0;
      default: return 0;
    }
  };
  SIM.opgNu = function (st) {
    var o = KG.opgave(st.opg.i); if (!o) return null;
    var m = o.maal, n = m.n || 1, v = SIM.opgTal(st, m) - (REL[m.type] ? st.opg.base : 0);
    return { o: o, have: Math.max(0, Math.min(n, v)), n: n, done: v >= n };
  };
  /* hvornår låses en afgrøde op? Finder opgaven, der giver den.
     om: antal opgaver til og med den (1 = det er den, man er i gang med) */
  SIM.opgStart = function (st) {
    var o = KG.opgave(st.opg.i);
    st.opg.base = o && REL[o.maal.type] ? SIM.opgTal(st, o.maal) : 0;
  };
  SIM.opgHent = function (st) {
    var q = SIM.opgNu(st); if (!q || !q.done) return { ok: false, why: 'ikke_klar' };
    var g = q.o.gave || {};
    if (g.moenter) st.moenter += g.moenter;
    if (g.blade) st.blade += g.blade;
    if (g.power) for (var k in g.power) st.power[k] = (st.power[k] || 0) + g.power[k];
    if (g.afgroede && st.afgr.indexOf(g.afgroede) < 0) st.afgr.push(g.afgroede);
    st.opg.i++; SIM.opgStart(st);
    return { ok: true, o: q.o, gave: g };
  };

  /* ---------- sæson (V3.01, del D) ----------
     KG.iSaeson(id, dato): sand, når varen høstes på friland i Danmark den måned.
     KG.CROPS[id].saeson (del A) er en liste med månedsnumre. Mangler den, bruges den midlertidige
     tabel KG.SAESON_MIDL i data/bestil.js. Findes ingen af dem, er svaret falsk */
  KG.saesonMdr = function (id) { var c = KG.CROPS[id]; return (c && Array.isArray(c.saeson) && c.saeson) || (KG.SAESON_MIDL && KG.SAESON_MIDL[id]) || null; };
  KG.iSaeson = function (id, dato) {
    var m = KG.saesonMdr(id); if (!m) return false;
    var d = dato instanceof Date ? dato : new Date(dato == null ? (KG.now ? KG.now() : Date.now()) : dato);
    return m.indexOf(d.getMonth() + 1) >= 0;
  };
  var nu = function (now) { return now != null ? now : (KG.now ? KG.now() : Date.now()); };

  /* ---------- bestillinger (v0.7, V3.01): sedler fra rigtige modtagere ----------
     Op til 6 sedler (KG.BESTIL.pladser). Korte sedler har én vare, lange to eller tre. Varerne leveres fra laden
     (sim/gaard.js), og belønningen er salgsprisen gange 1,1 til 1,3, plus 20 % for varer i sæson.
     En seddel kan afvises. Så kommer der en ny efter 10 minutter (st.bestVent), uden straf */
  SIM.bestPladser = function (st) { var n = 2; (KG.BESTIL.pladser || []).forEach(function (p) { if (st.niveau >= p[0]) n = p[1]; }); return n; };
  /* de varer, man kan skaffe lige nu (sim/gaard.js lægger husenes varer, uld og bacon til) */
  SIM.bestVarer = function (st) {
    var v = st.afgr.filter(function (c) { return KG.CROPS[c].sted === 'mark'; });
    st.trees.forEach(function (t) { var tv = t.sort && SIM.traeVare(t.sort); if (tv && v.indexOf(tv) < 0) v.push(tv); });   // V3.01 del A: æbler, pærer og kirsebær
    st.buske.forEach(function (b) { if (b.sort && v.indexOf(b.sort) < 0) v.push(b.sort); });
    if (st.dyr.hoens.n) v.push('aeg');
    if (st.dyr.koeer.n) v.push('maelk');
    /* V3.01: spelt, når man har dyrket den, og honning, når man kan tage den */
    if (v.indexOf('korn') >= 0 && (st.sorter.spelt || SIM.har && SIM.har(st, 'spelt'))) v.push('spelt');
    /* V3.01 (del H): andre sorter, der giver deres egen vare (hvide asparges), når man har dyrket dem */
    Object.keys(KG.SORT || {}).forEach(function (id) { var so = KG.SORT[id]; if (so.vare && so.vare !== 'spelt' && v.indexOf(so.crop) >= 0 && v.indexOf(so.vare) < 0 && (st.sorter[id] || (SIM.har && SIM.har(st, so.vare)))) v.push(so.vare); });
    if (has(st, 'bistade') && has(st, 'biavler')) v.push('honning');
    /* V3.18: det, flokkene er valgt til at give lige nu (kød eller skinke) */
    for (var dk in KG.DYR) if (KG.DYR[dk].valg && st.dyr[dk] && st.dyr[dk].n) { var pg = SIM.dyrP(st, dk).giver; if (pg && v.indexOf(pg) < 0) v.push(pg); }
    return v;
  };
  /* modtageren og de varer, den kan bede om lige nu */
  SIM.bestModtagere = function (st) {
    var vs = SIM.bestVarer(st);
    return KG.MODTAGER_ORDER.map(function (id) {
      return { id: id, c: KG.MODTAGERE[id].varer.filter(function (v) { return vs.indexOf(v) >= 0 && KG.CROPS[v] && KG.CROPS[v].pris; }) };
    }).filter(function (m) { return m.c.length; });
  };
  /* en gammel seddel uden modtager får den, der passer bedst */
  SIM.bestGaetFra = function (varer) {
    var ks = Object.keys(varer || {}), best = 'nabo', bn = 0;
    KG.MODTAGER_ORDER.forEach(function (id) { var n = ks.filter(function (k) { return KG.MODTAGERE[id].varer.indexOf(k) >= 0; }).length; if (n > bn) { bn = n; best = id; } });
    return best;
  };
  var vaelg = function (st, liste, vaegt) {
    var sum = 0, i; for (i = 0; i < liste.length; i++) sum += vaegt(liste[i]);
    var r = SIM.rand(st) * sum; for (i = 0; i < liste.length; i++) { r -= vaegt(liste[i]); if (r < 0) return liste[i]; }
    return liste[liste.length - 1];
  };
  SIM.bestNy = function (st, now) {
    now = nu(now);
    var B = KG.BESTIL, mods = SIM.bestModtagere(st), brugt = {};
    (st.best || []).forEach(function (b) { if (b && b.fra) brugt[b.fra] = 1; });
    if (!mods.length) { var vs = SIM.bestVarer(st).filter(function (v) { return KG.CROPS[v] && KG.CROPS[v].pris; }); mods = [{ id: 'nabo', c: vs.length ? vs : ['kloever'] }]; }
    var fri = mods.filter(function (m) { return !brugt[m.id]; }), m = vaelg(st, fri.length ? fri : mods, function () { return 1; });
    var lang = st.niveau >= B.langFra && m.c.length >= 2 && SIM.rand(st) < B.langAndel, T = lang ? B.lang : B.kort;
    var nV = Math.min(m.c.length, T.varer[0] + Math.floor(SIM.rand(st) * (T.varer[1] - T.varer[0] + 1)));
    var maal = (T.vaerdi[0] + T.vaerdi[1] * st.niveau) / nV, max = Math.min(T.max[1], T.max[0] + st.niveau);
    var varer = {}, saeson = {}, vaerdi = 0, antal = 0, c = m.c.slice();
    while (Object.keys(varer).length < nV && c.length) {
      var v = vaelg(st, c, function (x) { return KG.iSaeson(x, now) ? B.saesonVaegt : 1; }); c.splice(c.indexOf(v), 1);
      var p = KG.CROPS[v].pris, lo = p >= B.dyr ? 1 : T.min;
      var n = Math.max(lo, Math.min(max, Math.round(maal / p * (0.8 + SIM.rand(st) * 0.4))));
      varer[v] = n; antal += n;
      if (KG.iSaeson(v, now)) { saeson[v] = 1; vaerdi += n * p * B.saesonBonus; } else vaerdi += n * p;
    }
    var f = T.faktor[0] + Math.round(SIM.rand(st) * (T.faktor[1] - T.faktor[0]) * 20) / 20;
    return { varer: varer, har: {}, moenter: Math.max(1, Math.round(vaerdi * f)), xp: B.xp.fast + Math.round(antal * B.xp.prStk) + (lang ? B.xp.lang : 0),
      fra: m.id, type: lang ? 'lang' : 'kort', saeson: saeson };
  };
  /* belønningen med Ø-mærket (del F), hvis det findes */
  SIM.bestBeloen = function (st, b) { var f = typeof KG.oeFaktor === 'function' ? Number(KG.oeFaktor(st)) || 1 : 1; return Math.round(b.moenter * f); };
  /* hvor mange sedler venter (afviste), og hvornår kommer den næste */
  SIM.bestVentTjek = function (st, now) { now = nu(now); st.bestVent = (st.bestVent || []).filter(function (t) { return t > now; }); return st.bestVent; };
  SIM.bestTjek = function (st, now) {
    if (!st.best) st.best = [];
    var vent = SIM.bestVentTjek(st, now);
    /* V3.07: en seddel, der beder om noget, man ikke kan skaffe (og ikke har i laden), bliver skiftet ud med det samme */
    if (st.best.length && !SIM.inTut(st)) {
      var vs = SIM.bestVarer(st), har = function (k) { return SIM.har ? SIM.har(st, k) : 0; };
      st.best = st.best.map(function (b) {
        if (!b || !b.varer) return b;
        for (var k in b.varer) { var m = b.varer[k] - ((b.har && b.har[k]) || 0); if (m > 0 && vs.indexOf(k) < 0 && har(k) < m) return SIM.bestNy(st, now); }
        return b;
      });
    }
    while (st.best.length + vent.length < SIM.bestPladser(st)) st.best.push(SIM.bestNy(st, now));
    return st.best;
  };
  SIM.bestKlar = function (b) { for (var k in b.varer) if ((b.har[k] || 0) < b.varer[k]) return false; return true; };
  SIM.bestFyld = function (st, vare, n) {
    if (SIM.inTut(st)) return;
    SIM.bestTjek(st);
    st.best.forEach(function (b) { if (n > 0 && b.varer[vare]) { var m = Math.min(n, b.varer[vare] - (b.har[vare] || 0)); if (m > 0) { b.har[vare] = (b.har[vare] || 0) + m; n -= m; } } });
  };
  SIM.lever = function (st, i) {
    var b = st.best[i]; if (!b) return { ok: false, why: 'ukendt' };
    if (!SIM.bestKlar(b)) return { ok: false, why: 'mangler' };
    var m = SIM.bestBeloen(st, b);
    st.moenter += m; st.stat.tjent += m; tael(st, 'lever'); if (b.fra) tael(st, 'lever_' + b.fra);
    st.best[i] = SIM.bestNy(st);
    return { ok: true, moenter: m, xpBonus: b.xp, best: b };
  };
  /* afvis en seddel: den forsvinder, og en ny kommer efter KG.BESTIL.afvisTid. Ingen straf */
  SIM.afvisBest = function (st, i, now) {
    now = nu(now); if (!st.best[i]) return { ok: false };
    var b = st.best.splice(i, 1)[0];
    (st.bestVent = st.bestVent || []).push(now + KG.BESTIL.afvisTid * 1000);
    tael(st, 'afvis');
    return { ok: true, best: b, naeste: now + KG.BESTIL.afvisTid * 1000 };
  };
  SIM.skiftBest = SIM.afvisBest;   // det gamle navn (før V3.01 kom den nye seddel med det samme)

  /* ---------- Ottos daglige gave ---------- */
  var dagNoegle = function (t) { var d = new Date(t); return String(d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate()); };
  SIM.dagNoegle = dagNoegle;
  /* er der en gave i dag? dage = antal dage, man har hentet en gave i alt (ingen stribe) */
  SIM.dagsgaveNu = function (st, now) {
    if (SIM.inTut(st)) return null;
    if (st.dag.sidst === dagNoegle(now)) return null;
    var dage = st.dag.stribe + 1, dag = ((dage - 1) % KG.DAGSGAVER.length) + 1;
    return { dage: dage, dag: dag, gave: KG.DAGSGAVER[dag - 1] };
  };
  SIM.hentDagsgave = function (st, now) {
    var g = SIM.dagsgaveNu(st, now); if (!g) return { ok: false, why: 'hentet' };
    var v = g.gave;
    if (v.moenter) st.moenter += v.moenter;
    if (v.blade) st.blade += v.blade;
    if (v.power) for (var k in v.power) st.power[k] = (st.power[k] || 0) + v.power[k];
    st.dag.sidst = dagNoegle(now); st.dag.stribe = g.dage;
    return { ok: true, dage: g.dage, dag: g.dag, gave: v };
  };

  /* ---------- julekalender ---------- */
  SIM.julDag = function (now) { var d = new Date(now); return d.getMonth() === 11 ? Math.min(24, d.getDate()) : 0; };
  SIM.julLaager = function (st, now) {
    var i = SIM.julDag(now), aar = new Date(now).getFullYear(); if (!i) return null;
    if (st.jul.aar !== aar) { st.jul.aar = aar; st.jul.aabnet = []; }
    /* v0.26 (Kaspers ønske 11/12): kun dagens låge kan åbnes. En dag, man ikke kiggede forbi, er væk */
    var out = []; for (var d = 1; d <= 24; d++) out.push({ d: d, aaben: st.jul.aabnet.indexOf(d) >= 0, kan: d === i && st.jul.aabnet.indexOf(d) < 0, gaaet: d < i && st.jul.aabnet.indexOf(d) < 0 });
    return out;
  };
  SIM.julIDag = function (st, now) { var L = SIM.julLaager(st, now), i = SIM.julDag(now); return L && i && L[i - 1].kan && !SIM.inTut(st) ? i : 0; };
  SIM.aabnLaage = function (st, now, d) {
    if (d == null) d = SIM.julDag(now);
    var L = SIM.julLaager(st, now); if (!L || SIM.inTut(st)) return { ok: false, why: 'ikke_jul' };
    var l = L[d - 1]; if (!l || !l.kan) return { ok: false, why: l && l.aaben ? 'aaben' : l && l.gaaet ? 'gaaet' : 'laast' };
    var v = KG.JULGAVER[d - 1];
    if (v.moenter) st.moenter += v.moenter;
    if (v.blade) st.blade += v.blade;
    if (v.power) for (var k in v.power) st.power[k] = (st.power[k] || 0) + v.power[k];
    /* v0.31: har man pynten i forvejen, får man 50 mønter i stedet (små gaver) */
    if (v.pynt) { if (st.ejer.indexOf(v.pynt) < 0) st.ejer.push(v.pynt); else st.moenter += 50; }
    st.jul.aabnet.push(d);
    return { ok: true, d: d, gave: v };
  };

  /* ---------- erfaring: alt, der lykkes, giver erfaring (KG.XP) ---------- */
  function xp(name, amount) {
    var f = SIM[name]; if (typeof f !== 'function') return;
    SIM[name] = function (st) {
      var r = f.apply(this, arguments);
      if (r && r.ok) { r.xp = typeof amount === 'function' ? amount(r, arguments) : amount; r.nyt = SIM.addXP(st, r.xp); }
      return r;
    };
  }
  var X = KG.XP;
  xp('sow', X.saa); xp('harvest', function (r) { return X.hoest[r.crop] || 1; });
  xp('sowStrip', X.saaStribe); xp('claimStrip', X.stribe); xp('buyPlot', X.mark); xp('buyStrip', X.nyStribe);
  xp('plant', X.plant); xp('plantBusk', X.busk); xp('pick', X.pluk); xp('pickBusk', X.pluk_busk);
  xp('buyDyr', X.dyr); xp('feed', X.fodr); xp('collect', X.saml); xp('claimVed', X.ved); xp('cure', X.mariehoens);
  xp('opgHent', X.opgave); xp('lever', function (r) { return r.xpBonus; }); xp('hentDagsgave', X.dagsgave); xp('buy', function (r) { return r.item && r.item.type === 'pynt' ? X.pynt : 0; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
