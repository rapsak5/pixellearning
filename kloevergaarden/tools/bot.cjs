/* Kløvergården: en robot, der spiller med reglerne i src/sim uden browser.
   Bruges af test_sim.cjs til at måle balancen: hvornår kommer man hvor langt,
   og hvor længe står man og venter uden noget at lave.

   play({ min, seed, profil }) spiller i min minutter og svarer med en logbog.
     profil 'aktiv'   kigger hele tiden og laver én ting hvert 1,5 sekund
     profil 'kig'     kigger ind hvert 'hver' minut i 'varer' minutter
*/
const path = require('path');
const SRC = path.resolve(__dirname, '..', 'src');
for (const f of ['data/crops.js', 'data/areas.js', 'data/shop.js', 'data/opgaver.js', 'data/gaard.js', 'data/bestil.js', 'state.js', 'sim/time.js', 'sim/rules.js', 'sim/events.js', 'sim/plager.js', 'sim/vejr.js', 'sim/raev.js', 'sim/haender.js', 'sim/have.js', 'sim/gaard.js', 'data/materialer.js', 'sim/materialer.js', 'sim/bestil.js', 'sim/oemaerke.js']) require(path.join(SRC, f));
const KG = globalThis.KG, SIM = KG.SIM, R = KG.REGLER, C = KG.CROPS;
KG.PLAGER_FRA = true; KG.VEJR_FRA = true; KG.RAEV_FRA = true; KG.HAENDER_FRA = true;   // plager, vejr og ræv slås til i deres egne tjek
const T0 = Date.UTC(2026, 10, 30, 6, 0, 0);

function fresh(now) { const s = KG.STATE.fresh(now); s.tut = KG.STATE.TUT_DONE; s.figur = true; s.navn = 'Alma'; s.omraader.frugthaven = true; return s; }
/* sådan ser en gård ud lige efter øvebanen (som tutorial.js giver den) */
function efterOevebane(now) {
  const s = fresh(now);
  s.moenter = R.startMoenter + 90; s.blade = 4; s.m2 = R.stribeM2;
  s.trees[0].sort = 'aeble'; s.trees[0].plantet = now - 10000; s.trees[0].readyAt = now + KG.TREES.aeble.frugt * 1000; s.trees[0].gen = 1;
  s.power = { regnsky: 2, kasse: 1, bog: 1 };
  s.tael = { saa_kloever: 1, saa_korn: 2, hoest_kloever: 3, hoest_korn: 7, saa_blomst: 1, plant: 1, pluk: 1, hoest_aeble: 5 };
  s.kort = { kloever: 1 };
  return s;
}

/* én handling. Svarer med en tekst, hvis der skete noget */
function act(s, now, log, lang) {
  /* 1 opgave */
  const q = SIM.opgNu(s);
  if (q && q.done) { const r = SIM.opgHent(s); return 'opgave ' + r.o.id; }
  /* 2 høst og saml */
  for (const p of s.plots) if (p.open && p.crop && now >= p.readyAt) { if (p.sick && SIM.canCure(s, p.id, now)) { SIM.cure(s, p.id, now); return 'mariehøns'; } const c = p.crop; if (SIM.harvest(s, p.id, now).why === 'plads') { Object.keys(s.lager).forEach((k) => SIM.saelg(s, k)); return 'sælg (fuld lade)'; } return 'høst ' + c; }
  for (const t of s.trees) if (t.sort && t.doed) { SIM.faeld(s, t.id); return 'fæld'; }   // v0.34: træer går ud af alder
  for (const t of s.buske) if (t.sort && t.doed) { SIM.fjernBusk(s, t.id); return 'grav op'; }
  for (const t of s.trees) if (t.sort && now >= t.readyAt) { if (SIM.pick(s, t.id, now).why === 'plads') { Object.keys(s.lager).forEach((k) => SIM.saelg(s, k)); return 'sælg (fuld lade)'; } return 'pluk'; }
  for (const t of s.buske) if (t.sort && now >= t.readyAt) { if (SIM.pickBusk(s, t.id, now).why === 'plads') { Object.keys(s.lager).forEach((k) => SIM.saelg(s, k)); return 'sælg (fuld lade)'; } return 'pluk busk'; }
  for (const id in s.dyr) if (SIM.flokView(s, id, now).state === 'klar') { SIM.collect(s, id, now); return 'saml ' + id; }
  for (let i = 0; i < s.strips.length; i++) if (SIM.stripBlade(s, s.strips[i], now) > 0) { SIM.claimStrip(s, i, now); return 'blad'; }
  for (const k of ['log', 'hotel']) if (SIM.vedBlade(s, k, now) > 0) { SIM.claimVed(s, k, now); return 'ved'; }
  /* V3.01 (del C): saml sten på markerne, sav væltede stammer op og hent kløverblade fra naturprojekterne */
  if (SIM.tagSten && s.matx && s.matx.sten.length) { SIM.tagSten(s, s.matx.sten[0]); return 'sten'; }
  if (SIM.stammeKlar && SIM.stammeKlar(s, now) > 0) { SIM.tagStamme(s, now); return 'stamme'; }
  if (KG.NATUR_ORDER) for (const id of KG.NATUR_ORDER) if (SIM.naturBlade(s, id, now) > 0) { SIM.naturHent(s, id, now); return 'natur ' + id; }
  /* 2b lever fulde bestillinger */
  SIM.bestTjek(s); for (let i = 0; i < s.best.length; i++) if (SIM.bestKlar(s.best[i], s)) { SIM.lever(s, i); return 'lever'; }
  /* 3 fodr: foderet koster mønter, så kun når der er rigeligt */
  for (const id in s.dyr) { const v = SIM.flokView(s, id, now); if (v.state === 'sulten' && s.moenter > 3 * SIM.foderPris(s, id)) { SIM.feed(s, id, now); return 'fodr ' + id; } }
  /* 4 høsten ligger i laden: sælg overskuddet (såsæd og foder bliver liggende) */
  if (SIM.overskudI(s) > 0) { SIM.saelgOverskud(s); return 'sælg'; }
  /* 5 kompost på træt jord */
  if (s.kompost > 0) for (const p of s.plots) if (p.open && !p.crop && p.soil < 0.45) { SIM.compost(s, p.id); return 'kompost'; }
  /* 6 så */
  const want = q && (q.o.maal.type === 'saa' || q.o.maal.type === 'hoest') && C[q.o.maal.id] && C[q.o.maal.id].sted === 'mark' ? q.o.maal.id : null;
  for (const p of s.plots) {
    if (!p.open || p.crop) continue;
    let crop = null;
    if (want && SIM.cropOpen(s, want) && C[want].sted === 'mark' && p.last !== want && s.plots.filter((x) => x.crop === want).length < 2) crop = want;
    else if (p.soil < 0.5 && p.last !== 'kloever') crop = 'kloever';
    else if (lang) {
      /* man går igen: så det, der giver mest pr. høst */
      const opts = KG.CROP_ORDER.filter((c) => SIM.cropOpen(s, c) && c !== p.last && SIM.canSow(s, p.id, c).ok);
      crop = opts.sort((a, b) => (C[b].udbytte * C[b].pris - C[b].froe) - (C[a].udbytte * C[a].pris - C[a].froe))[0];
    } else {
      /* kort afgrøde, mens man er der. Skift, så jorden ikke bliver træt */
      const opts = ['korn', 'kartoffel', 'kloever'].filter((c) => SIM.cropOpen(s, c) && c !== p.last);
      crop = opts.sort((a, b) => (C[b].udbytte * C[b].pris - C[b].froe) / C[b].tid - (C[a].udbytte * C[a].pris - C[a].froe) / C[a].tid)[0];
    }
    /* prøv den sort, man ikke har prøvet endnu */
    if (crop && KG.SORTER[crop]) { const alt = KG.SORTER[crop].find((so) => !s.sorter[so.id]); s.valg[crop] = alt && !lang ? alt.id : KG.SORTER[crop][0].id; }
    if (crop && SIM.canSow(s, p.id, crop).ok) { SIM.sow(s, p.id, crop, now); return 'så ' + crop; }
  }
  for (let i = 0; i < s.strips.length; i++) if (s.strips[i].open && !s.strips[i].endAt && s.moenter >= C.blomst.froe + 50) { SIM.sowStrip(s, i, now); return 'blomster'; }
  /* 7 køb */
  const buys = [];
  const pp = SIM.plotPrice(s); if (pp) buys.push(['mark', pp, () => SIM.buyPlot(s, s.plots.find((p) => !p.open).id)]);
  const tc = SIM.treeCount(s);
  if (tc < s.trees.length) { const sort = s.trees.filter((t) => t.sort === 'aeble').length > s.trees.filter((t) => t.sort === 'aeble2').length ? 'aeble2' : 'aeble'; buys.push(['træ ' + sort, SIM.treePris(s), () => SIM.plant(s, s.trees.find((t) => !t.sort).id, sort, now)]); }
  const bc = SIM.buskCount(s);
  if (bc < s.buske.length) buys.push(['busk', SIM.buskPris(s), () => SIM.plantBusk(s, s.buske.find((t) => !t.sort).id, KG.BUSK_ORDER[bc % 4], now)]);
  for (const it of ['kompost', 'bistade', 'hotel']) if (!SIM.has(s, it) && (it !== 'hotel' || s.omraader.skovkanten)) buys.push([it, KG.ITEM[it].pris, () => SIM.buy(s, it)]);
  for (let i = 1; i < s.strips.length; i++) if (!s.strips[i].open) { buys.push(['stribe', SIM.stripPrice(s, i), () => SIM.buyStrip(s, i)]); break; }
  if (!s.omraader.skovkanten) buys.push(['skovkanten', KG.AREA.skovkanten.pris, () => SIM.buyArea(s, 'skovkanten')]);
  else for (const id of ['hoens', 'koeer']) { const p = SIM.dyrPris(s, id); if (p) buys.push([id, p, () => { const r = SIM.buyDyr(s, id); SIM.foderResTjek(s, KG.DYR[id].foder); return r; }]); }
  /* V3.01: naturprojekterne. Et køb, man ikke har materialerne til, springes over */
  if (KG.NATUR_ORDER) for (const id of KG.NATUR_ORDER) { const n = s.natur[id]; if (!n.lvl && !n.doneAt && s.niveau >= KG.NATUR[id].niveau) buys.push(['natur ' + id, KG.NATUR[id].pris, () => SIM.naturStart(s, id, now)]); }
  for (let i = buys.length - 1; i >= 0; i--) if (buys[i][1] && buys[i][1].mat && !SIM.harMat(s, buys[i][1].mat)) buys.splice(i, 1);
  /* opgaven først, ellers det billigste */
  const qt = q && q.o.maal;
  const score = (b) => {
    let v = (b[1].moenter || 0) + (b[1].blade || 0) * 40;
    if (qt && ((qt.type === 'marker' && b[0] === 'mark') || ((qt.type === 'trae' || qt.type === 'sorter' || qt.type === 'traesort') && b[0].startsWith('træ')) || (qt.type === 'ting' && b[0] === qt.id) || (qt.type === 'striber' && b[0] === 'stribe') || ((qt.type === 'busk' || qt.type === 'buskarter') && b[0] === 'busk') || (qt.type === 'omraade' && b[0] === qt.id) || (qt.type === 'dyr' && b[0] === qt.id))) v -= 100000;
    return v;
  };
  buys.sort((a, b) => score(a) - score(b));
  const b = buys[0];
  if (b && SIM.afford(s, b[1]) && (score(b) < 0 || s.moenter - (b[1].moenter || 0) >= 0)) { const r = b[2](); if (r.ok) return 'køb ' + b[0]; }
  return null;
}

function play(o) {
  o = Object.assign({ min: 60, profil: 'aktiv', hver: 60, varer: 5, step: 1.5 }, o || {});
  let now = o.start || T0;
  const s = o.state || efterOevebane(now), end = now + o.min * 60000;
  const log = [], milestones = {}, gaps = [];
  let lastAct = now, idleFrom = null;
  const snap = (t) => ({ t: (t - (o.start || T0)) / 60000, marker: SIM.openPlots(s), traeer: SIM.treeCount(s), buske: SIM.buskCount(s), sorter: Object.keys(s.sorter).length, moenter: s.moenter, blade: s.blade, opg: s.opg.i, skov: !!s.omraader.skovkanten, hoens: s.dyr.hoens.n, koeer: s.dyr.koeer.n, afgr: s.afgr.join(',') });
  const marks = [10, 20, 30, 45, 60, 90, 120];
  while (now < end) {
    const online = o.profil === 'aktiv' || ((now - T0) / 60000) % o.hver < o.varer;
    SIM.tick(s, now);
    let did = null;
    if (online) did = act(s, now, log, o.profil === 'kig');
    if (did) {
      log.push([(now - T0) / 60000, did]);
      if (idleFrom != null) { gaps.push([(idleFrom - T0) / 60000, (now - idleFrom) / 1000]); idleFrom = null; }
      if (did.startsWith('opgave')) milestones[did] = +((now - T0) / 60000).toFixed(1);
      now += o.step * 1000;
    } else {
      if (online && idleFrom == null) idleFrom = now;
      if (!online) idleFrom = null;
      now += 1000;
    }
    for (const m of marks) if (!milestones['t' + m] && now - T0 >= m * 60000) milestones['t' + m] = snap(now);
  }
  return { s, log, milestones, gaps, snap: snap(now) };
}

/* ============================================================
   V3.01 (forslag 20): balance-robot med mål. Spiller 30 dage som tre slags spillere
   og bruger alt det nye: de nye afgrøder og træer, husene med portioner, materialerne,
   naturprojekterne, sedlerne, grøntkassen, gårdbutikken og Ø-mærket.

     flittig   kigger ind hver time fra kl. 7 til 22 (6 min ad gangen)
     doven     kigger ind 3 gange om dagen (kl. 8, 15 og 20, 10 min)
     glemsom   kigger ind én gang om dagen (kl. 19, 15 min), og nogle dage slet ikke

   Første besøg den første dag er 30 minutter for alle (man lærer gården at kende).
   Plager, vejr, ræv og hænder er slået fra, så forløbet er det samme hver gang.
   node tools/bot.cjs dage [flittig|doven|glemsom] [dage]   viser tabellen
   ============================================================ */
const H = 3600000, DAG = 24 * H;
const TYPER = {
  flittig: { navn: 'Flittig', timer: [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22], varer: 6 },
  doven: { navn: 'Doven', timer: [8, 15, 20], varer: 10 },
  glemsom: { navn: 'Glemsom', timer: [19], varer: 15, spring: [3, 8, 9, 15, 21, 22, 27] }
};
/* dag 0 kl. 7 dansk tid (6 UTC) den 14. december 2026 */
const D0 = Date.UTC(2026, 11, 14, 6, 0, 0);
function besoeg(type, dage) {
  const T = TYPER[type], out = [];
  for (let d = 0; d < dage; d++) {
    if (T.spring && T.spring.indexOf(d) >= 0) continue;
    T.timer.forEach((h, i) => { const start = D0 + d * DAG + (h - 7) * H; out.push({ dag: d, start, slut: start + (d === 0 && i === 0 ? 30 : T.varer) * 60000 }); });
  }
  return out;
}
/* det, der er nyt på hvert niveau (fra datatabellerne) */
function nytPaa(L) {
  const ud = [], N = KG.NIVEAU[L] || {};
  if (N.afgroede) ud.push(KG.CROPS[N.afgroede].navn.toLowerCase());
  if (N.trae) ud.push(KG.TRAE_ARTER[N.trae].navn.toLowerCase());
  if (N.dyr) ud.push(KG.DYR[N.dyr].navn.toLowerCase());
  for (const id in KG.DYR) if (KG.DYR[id].niveau === L && N.dyr !== id && L > 1) ud.push(KG.DYR[id].navn.toLowerCase());
  for (const id in KG.BYG) if ((KG.BYG[id].niveau || 1) === L && L > 1) ud.push(KG.BYG[id].navn.toLowerCase());
  for (const id in (KG.NATUR || {})) if (KG.NATUR[id].niveau === L) ud.push(KG.NATUR[id].navn.toLowerCase());
  for (const id in (KG.DYR_TRIN || {})) if (KG.DYR_TRIN[id].niveau === L) ud.push('flere ' + KG.DYR[id].navn.toLowerCase());
  if (KG.GROENTKASSE) KG.GROENTKASSE.rum.forEach((r, i) => { if (r[0] === L) ud.push(i ? r[1] + ' rum i grøntkassen' : 'grøntkassen'); });
  if (KG.BESTIL) KG.BESTIL.pladser.forEach((p) => { if (p[0] === L && L > 1) ud.push(p[1] + ' sedler'); });
  if (KG.BESTIL && KG.BESTIL.langFra === L) ud.push('lange sedler');
  const mf = SIM.maxMarker({ niveau: L }), m0 = L > 1 ? SIM.maxMarker({ niveau: L - 1 }) : KG.FIELD.start;
  if (mf > m0) ud.push((mf - m0) + (mf - m0 > 1 ? ' marker' : ' mark'));
  return ud;
}

/* hvor meget tjener en afgrøde pr. time, når den skal stå til næste besøg */
function afgrVaerdi(s, c, cyklus) {
  const C = KG.CROPS[c], so = KG.SORTER[c] && KG.SORTER[c][0], n = C.udbytte * (so && so.udbytte || 1);
  const vare = SIM.vareOf(c, so), pris = KG.CROPS[vare].pris * (KG.iSaeson && KG.iSaeson(vare, s.last) ? 1.2 : 1);
  const froe = SIM.saaFraLade(s, c) ? KG.CROPS[vare].pris : SIM.saaPris(s, c);
  const tid = (C.flerAar && C.igen ? C.igen : C.tid) * (so && so.tid || 1) * 1000;
  return (n * pris - froe) / Math.max(tid, cyklus);
}

/* én handling i et besøg. ctx = { slut: besøgets slut, naeste: næste besøgs start, ev: hændelser } */
function act2(s, now, ctx) {
  const ev = ctx.ev, q = SIM.opgNu(s);
  /* 1 tag imod: opgaver, dagens gave, Ø-mærket */
  if (q && q.done) { const r = SIM.opgHent(s); return 'opgave ' + r.o.id; }
  if (SIM.dagsgaveNu(s, now)) { SIM.hentDagsgave(s, now); return 'dagsgave'; }
  if (SIM.oeGiv && s.oe && s.oe.klar && !s.oe.maerke && SIM.oeGiv(s, now).ok) { ev('Ø-mærket'); return 'Ø-mærket'; }
  /* 2 høst og saml */
  const fuld = () => { const r = SIM.saelgOverskud(s); if (r.ok) return 'sælg (fuld lade)'; const k = Object.keys(s.lager).filter((x) => !(KG.KOELERUM && KG.KOELERUM[x])).sort((a, b) => s.lager[b] - s.lager[a])[0]; if (k) { SIM.saelg(s, k, Math.ceil(s.lager[k] / 2)); return 'sælg ' + k; } return null; };
  for (const p of s.plots) if (p.open && p.crop && now >= p.readyAt) {
    if (p.sick && SIM.canCure(s, p.id, now)) { SIM.cure(s, p.id, now); return 'mariehøns'; }
    const c = p.crop, r = SIM.harvest(s, p.id, now); if (r.why === 'plads') { const f = fuld(); if (f) return f; continue; } return 'høst ' + c;
  }
  if (SIM.tagSten && s.matx && s.matx.sten.length) { SIM.tagSten(s, s.matx.sten[0]); return 'sten'; }
  if (SIM.stammeKlar && SIM.stammeKlar(s, now) > 0) { SIM.tagStamme(s, now); return 'stamme'; }
  for (const t of s.trees) if (t.sort && t.doed) { SIM.faeld(s, t.id); return 'fæld'; }
  for (const t of s.buske) if (t.sort && t.doed) { SIM.fjernBusk(s, t.id); return 'grav op'; }
  for (const t of s.trees) if (t.sort && t.syg && !t.doed && s.moenter > 200) { SIM.beskaer(s, t.id, now); return 'beskær'; }
  for (const t of s.trees) if (t.sort && !t.doed && now >= t.readyAt) { if (SIM.pick(s, t.id, now).why === 'plads') { const f = fuld(); if (f) return f; continue; } return 'pluk'; }
  for (const t of s.buske) if (t.sort && !t.doed && now >= t.readyAt) { if (SIM.pickBusk(s, t.id, now).why === 'plads') { const f = fuld(); if (f) return f; continue; } return 'pluk busk'; }
  for (const id in s.dyr) if (SIM.flokView(s, id, now).state === 'klar') { if (SIM.collect(s, id, now).why === 'plads') { const f = fuld(); if (f) return f; continue; } return 'saml ' + id; }
  for (let i = 0; i < s.strips.length; i++) if (SIM.stripBlade(s, s.strips[i], now) > 0) { SIM.claimStrip(s, i, now); return 'blad'; }
  for (const k of ['log', 'hotel']) if (SIM.vedBlade(s, k, now) > 0) { SIM.claimVed(s, k, now); return 'ved'; }
  if (KG.NATUR_ORDER) for (const id of KG.NATUR_ORDER) if (SIM.naturBlade(s, id, now) > 0) { SIM.naturHent(s, id, now); return 'natur ' + id; }
  if (SIM.honningKlar && SIM.has(s, 'biavler') && SIM.honningKlar(s, now) > 0 && SIM.tagHonning(s, now).ok) return 'honning';
  for (const id of KG.HUSE) if (SIM.bygLvl(s, id, now) && SIM.prodView(s, id, now).state === 'faerdig') { const r = SIM.prodHent(s, id, now); if (r.ok) { ctx.prod = (ctx.prod || 0) + 1; return 'hent ' + id; } }
  if (SIM.bygLvl(s, 'gaardbutik', now) && SIM.butikView(s, now).kasse > 0) { SIM.butikKasse(s, now); return 'kassen'; }
  /* 3 sedler og grøntkassen */
  SIM.bestTjek(s, now);
  for (let i = 0; i < s.best.length; i++) if (SIM.bestKlar(s.best[i], s)) { SIM.lever(s, i); return 'lever ' + (s.best[i] && s.best[i].fra || ''); }
  /* en seddel, man ikke kan nå (en vare, man ikke laver endnu), smides ud */
  for (let i = 0; i < s.best.length; i++) { const b = s.best[i]; b._set = b._set || now; if (now - b._set > (ctx.afvis || 6 * H)) { SIM.afvisBest(s, i, now); return 'afvis seddel'; } }
  if (SIM.gkAaben && SIM.gkAaben(s)) {
    const g = SIM.gkTjek(s, now);
    if (g && g.rum && SIM.gkFyldt(s)) { SIM.gkSend(s, now); ev('grøntkasse sendt'); return 'grøntkasse'; }
    if (g && g.rum) for (let i = 0; i < g.rum.length; i++) if (SIM.gkKanFylde(s, i)) { SIM.gkFyld(s, i, now); return 'fyld kasse'; }
  }
  /* 4 fodr dyrene */
  for (const id in s.dyr) { const v = SIM.flokView(s, id, now); if (v.state === 'sulten' && (SIM.foderMangler(s, id) === 0 || s.moenter > 3 * SIM.foderPris(s, id) + 100)) { if (SIM.feed(s, id, now).ok) return 'fodr ' + id; } }
  /* 5 husene: start det, sedlerne og kassen mangler, ellers det mest værdifulde. Største portion, der kan laves */
  const mangler = {};
  (s.best || []).forEach((b) => { for (const k in b.varer) mangler[k] = (mangler[k] || 0) + Math.max(0, b.varer[k] - SIM.har(s, k)); });
  for (const id of KG.HUSE) {
    if (!SIM.bygLvl(s, id, now)) continue;
    const pv = SIM.prodView(s, id, now); if (pv.state !== 'klar_til') continue;
    const opts = [];
    KG.BYG[id].opskrift.forEach((o, r) => {
      const ns = SIM.portioner(s, id).slice().reverse();
      for (const n of ns) if (SIM.kanLave(s, id, r, n)) {
        let v = 0; for (const k in o.ud) v += o.ud[k] * n * KG.CROPS[k].pris * (mangler[k] ? 2 : 1);
        let ind = 0; for (const k in o.ind) ind += o.ind[k] * n * KG.CROPS[k].pris; if (o.saeg) ind += o.froe * n;
        opts.push({ r, n, v: v - ind * 0.5 }); break;
      }
    });
    opts.sort((a, b) => b.v - a.v);
    if (opts.length) { SIM.vaelgPortion(s, id, opts[0].n); const r = SIM.prodStart(s, id, opts[0].r, now, opts[0].n); if (r.ok) return 'start ' + id + ' x' + opts[0].n; }
  }
  /* 6 gårdbutikken: stil forædlede varer på de tomme hylder */
  if (SIM.bygLvl(s, 'gaardbutik', now)) {
    const bv = SIM.butikView(s, now);
    const tom = bv.hylder.find((h) => !h.vare);
    if (tom) { const kan = SIM.butikKan(s).filter((k) => SIM.har(s, k) > (mangler[k] || 0)).sort((a, b) => KG.CROPS[b].pris - KG.CROPS[a].pris); if (kan.length) { SIM.butikStil(s, tom.i, kan[0], Math.min(5, SIM.har(s, kan[0]) - (mangler[kan[0]] || 0)), now); return 'butik ' + kan[0]; } }
  }
  /* 7 sælg overskuddet (såsæd, foder og det, husene og sedlerne skal bruge, bliver liggende) */
  if (SIM.overskudI(s) > 0) { SIM.saelgOverskud(s); return 'sælg'; }
  if (s.kompost > 0) for (const p of s.plots) if (p.open && !p.crop && p.soil < 0.6) { SIM.compost(s, p.id); return 'kompost'; }
  /* 8 så. Kort afgrøde, hvis den bliver klar i besøget, ellers den, der giver mest til næste besøg */
  const want = q && (q.o.maal.type === 'saa' || q.o.maal.type === 'hoest') && C[q.o.maal.id] && C[q.o.maal.id].sted === 'mark' ? q.o.maal.id : null;
  const kornBrug = (SIM.bygLvl(s, 'moelle', now) ? 10 * SIM.portion(s, 'moelle') : 0) + SIM.foderBehov(s, 'korn') * 2;
  const kloeverBrug = SIM.foderBehov(s, 'kloever') * 2, kartBrug = SIM.foderBehov(s, 'kartoffel') * 2;
  for (const p of s.plots) {
    if (!p.open || p.crop) continue;
    const rest = ctx.slut - now, cyk = (c) => { const t = C[c].tid * 1000; return t <= rest ? t : Math.max(t, ctx.naeste - now); };
    let crop = null;
    const aabne = KG.CROP_ORDER.filter((c) => SIM.cropOpen(s, c) && C[c].sted === 'mark' && c !== p.last && SIM.canSow(s, p.id, c).ok);
    const paaMark = (c) => s.plots.filter((x) => x.crop === c).length;
    if (want && aabne.indexOf(want) >= 0 && paaMark(want) < 2) crop = want;
    else if (p.soil < 0.5 && aabne.indexOf('kloever') >= 0) crop = 'kloever';
    else if (kornBrug > SIM.har(s, 'korn') + 3 * paaMark('korn') && aabne.indexOf('korn') >= 0 && paaMark('korn') < 3) crop = 'korn';
    else if (kloeverBrug > SIM.har(s, 'kloever') + 3 * paaMark('kloever') && aabne.indexOf('kloever') >= 0 && paaMark('kloever') < 3) crop = 'kloever';
    else if (kartBrug > SIM.har(s, 'kartoffel') + 4 * paaMark('kartoffel') && aabne.indexOf('kartoffel') >= 0 && paaMark('kartoffel') < 3) crop = 'kartoffel';
    else {
      /* mange slags på marken giver færre bladlus, og en ny afgrøde bliver prøvet */
      const ny = aabne.find((c) => !s.tael['hoest_' + c] && !paaMark(c) && SIM.saaPris(s, c) < s.moenter / 3);
      crop = ny || aabne.filter((c) => !C[c].flerAar || paaMark(c) < 2).sort((a, b) => afgrVaerdi(s, b, cyk(b)) - afgrVaerdi(s, a, cyk(a)))[0];
    }
    if (crop && KG.SORTER[crop]) { const alt = KG.SORTER[crop].find((so) => !s.sorter[so.id]); s.valg[crop] = alt && ctx.flittig ? alt.id : KG.SORTER[crop][0].id; }
    if (crop && SIM.canSow(s, p.id, crop).ok) { SIM.sow(s, p.id, crop, now); return 'så ' + crop; }
  }
  for (let i = 0; i < s.strips.length; i++) if (s.strips[i].open && !s.strips[i].endAt && s.moenter >= C.blomst.froe + 50) { SIM.sowStrip(s, i, now); return 'blomster'; }
  /* 9 køb. Først det, opgaven vil have, så det vigtige (nyt hus, nyt dyr, naturprojekt, siloen, når laden er ved at være fuld), ellers det billigste */
  const buys = [];
  const add = (navn, pris, fn, vigtig) => { if (pris) buys.push({ navn, pris, fn, vigtig: !!vigtig }); };
  const pp = SIM.plotPrice(s); if (pp && SIM.openPlots(s) < SIM.maxMarker(s)) add('mark', pp, () => SIM.buyPlot(s, s.plots.find((p) => !p.open).id));
  const tc = SIM.treeCount(s), arter = {};
  s.trees.forEach((t) => { if (t.sort) arter[t.sort] = (arter[t.sort] || 0) + 1; });
  if (tc < s.trees.length) {
    const sorter = KG.TREE_ALLE.filter((so) => SIM.traeAaben(s, so));
    const nyArt = sorter.find((so) => !s.trees.some((t) => t.sort && SIM.traeArt(t.sort) === SIM.traeArt(so)) && !KG.TREE_ALLE.some((x) => s.sorter[x] && SIM.traeArt(x) === SIM.traeArt(so)));
    const sort = nyArt || sorter.slice().sort((a, b) => (arter[a] || 0) - (arter[b] || 0))[0];
    add(nyArt ? 'træ ' + SIM.traeArt(sort) + ' (ny art)' : 'træ ' + sort, SIM.treePris(s), () => SIM.plant(s, s.trees.find((t) => !t.sort).id, sort, now), !!nyArt);
  }
  const bc = SIM.buskCount(s);
  if (bc < s.buske.length) add('busk', SIM.buskPris(s), () => SIM.plantBusk(s, s.buske.find((t) => !t.sort).id, KG.BUSK_ORDER[bc % 4], now));
  for (const it of ['kompost', 'bistade', 'hotel', 'kat', 'hund', 'biavler']) if (!SIM.has(s, it)) add(it, KG.ITEM[it].pris, () => SIM.buy(s, it));
  for (let i = 1; i < s.strips.length; i++) if (!s.strips[i].open) { add('stribe', SIM.stripPrice(s, i), () => SIM.buyStrip(s, i)); break; }
  for (const id of KG.DYR_ORDER) { if (s.niveau < (KG.DYR[id].niveau || 1) || SIM.dyrTrinLaast(s, id)) continue; const p = SIM.dyrPris(s, id); if (p) add(s.dyr[id].n ? 'dyr ' + id : 'nyt dyr ' + id, p, () => { const r = SIM.buyDyr(s, id); SIM.foderResTjek(s, KG.DYR[id].foder); return r; }, !s.dyr[id].n); }
  for (const id of KG.BYG_ORDER) {
    const B = KG.BYG[id], b = s.byg[id]; if (!b || b.doneAt || s.niveau < (B.niveau || 1)) continue;
    const next = B.lvl[b.lvl]; if (!next || !next.pris) continue;
    if (B.type === 'middel' && SIM.vaerkTravl(s, now)) continue;
    const ny = !b.lvl && B.type !== 'middel' && B.type !== 'silo';
    const silo = B.type === 'silo', fyld = SIM.lagerN(s) / SIM.plads(s, now);
    add((ny ? 'nyt hus ' : silo ? 'silo ' : B.type === 'middel' ? 'værksted ' : 'udvid ') + id, next.pris, () => SIM.bygStart(s, id, now), ny || (silo && fyld > 0.6));
  }
  for (const id of KG.HUSE) if (SIM.bygLvl(s, id, now)) { const v = SIM.portionNaeste(s, id); if (v) { const pr = Object.assign({}, v.pris); if (v.mat) pr.mat = v.mat; add('portion ' + id + ' ' + v.n, pr, () => SIM.portionKoeb(s, id, now)); } }
  if (KG.NATUR_ORDER) for (const id of KG.NATUR_ORDER) { const n = s.natur[id]; if (!n.lvl && !n.doneAt && s.niveau >= KG.NATUR[id].niveau) add('natur ' + id, KG.NATUR[id].pris, () => SIM.naturStart(s, id, now), true); }
  for (const it of KG.SHOP) if (it.type === 'pynt' && !it.farve && !it.jul && !SIM.has(s, it.id) && it.pris.moenter && !it.pris.blade) add('pynt ' + it.id, it.pris, () => SIM.buy(s, it.id));
  const qt = q && q.o.maal;
  const passer = (b) => qt && ((qt.type === 'marker' && b.navn === 'mark') || ((qt.type === 'trae' || qt.type === 'sorter' || qt.type === 'traesort') && b.navn.startsWith('træ')) || (qt.type === 'ting' && b.navn === qt.id) || (qt.type === 'striber' && b.navn === 'stribe') || ((qt.type === 'busk' || qt.type === 'buskarter') && b.navn === 'busk') || (qt.type === 'dyr' && b.navn.endsWith(' ' + qt.id)) || (qt.type === 'byg' && b.navn.endsWith(' ' + qt.id)));
  const kost = (b) => (b.pris.moenter || 0) + (b.pris.blade || 0) * 60;
  /* kløverblade bruges kun til det, der skal bruge dem. Pynt og powerups er ikke med */
  const kan = (b) => SIM.afford(s, b.pris) && (!b.pris.mat || SIM.harMat(s, b.pris.mat));
  const matOk = (b) => !b.pris.mat || SIM.harMat(s, b.pris.mat);
  const vigtige = buys.filter((b) => (b.vigtig || passer(b)) && matOk(b)).sort((a, b) => kost(a) - kost(b));
  const v0 = vigtige[0];
  if (v0 && kan(v0)) { const r = v0.fn(); if (r && r.ok) { ctx.koeb(v0); return 'køb ' + v0.navn; } }
  /* spar op til det vigtige, når det er inden for rækkevidde (højst tre gange det, man har) */
  const spar = v0 && (v0.pris.moenter || 0) <= 3 * s.moenter + 200 ? (v0.pris.moenter || 0) : 0;
  const rest = buys.filter((b) => !b.vigtig && kan(b) && s.moenter - (b.pris.moenter || 0) >= spar * 0.5).sort((a, b) => kost(a) - kost(b));
  for (const b of rest) { const r = b.fn(); if (r && r.ok) { ctx.koeb(b); return 'køb ' + b.navn; } }
  return null;
}

/* spil 'dage' dage som spillertypen. Svarer med en række pr. dag og en logbog over det vigtige */
function dage(o) {
  o = Object.assign({ type: 'flittig', dage: 30 }, o || {});
  const T = TYPER[o.type], liste = besoeg(o.type, o.dage);
  const s = efterOevebane(D0); s.seed = 12345;
  s.last = D0;
  const rows = [], vigtigt = [], nyt = [], log = [];
  let dagNu = 0, maxM = 0, lvlFoer = s.niveau, bes = 0, kNavn = [], curNow = D0;
  const ev = (t) => nyt.push(t);
  /* det vigtige (genrens mål): nyt hus eller et hus gjort større, nyt dyr, flere dyr i et nyt trin, næste silo,
     et naturprojekt og en ny slags frugttræ. Marker og portioner tæller med i "alt nyt" */
  const kat = (n) => /^nyt hus/.test(n) ? 'hus' : /^udvid (moelle|mosteri|bageri|drivhus|mejeri|syltehus|gaardbutik)/.test(n) ? 'hus større'
    : /^nyt dyr/.test(n) ? 'dyr' : /^dyr .* trin/.test(n) ? 'dyr trin' : /^silo/.test(n) ? 'silo' : /^natur/.test(n) ? 'natur' : /\(ny art\)/.test(n) ? 'træart' : null;
  const koeb = (b) => {
    let n = b.navn;
    if (/^dyr /.test(n)) { const id = n.slice(4), D = KG.DYR[id]; if (D.trin && s.dyr[id].n === D.trin.fra + 1) n += ' trin'; }
    const k = kat(n);
    if (k) vigtigt.push({ bes, dag: liste[bes] ? liste[bes].dag : 0, hvad: n, kat: k, now: curNow });
    kNavn.push(n);
  };
  /* mønter, der hober sig op: mere end det dobbelte af det dyreste, man kan købe for mønter lige nu (eller over 20.000, når der intet er) */
  /* et køb med danske navne til tabellen */
  const navnPaa = (n) => { const id = n.split(' ')[n.startsWith('ny') ? 2 : 1], lc = (x) => x.toLowerCase();
    if (/^nyt hus/.test(n)) return lc(KG.BYG[id].navn); if (/^nyt dyr/.test(n)) return lc(KG.DYR[id].navn); if (/^natur/.test(n)) return lc(KG.NATUR[id].navn);
    if (/^silo/.test(n)) return 'silo trin ' + (SIM.bygLvl(s, 'silo', curNow + 864e5) || ''); if (/\(ny art\)/.test(n)) return lc(KG.TRAE_ARTER[id].navn);
    if (/^udvid/.test(n)) return lc(KG.BYG[id].bestemt) + ' større'; if (/^dyr .* trin/.test(n)) return 'flere ' + lc(KG.DYR[id].navn); return n; };
  const naesteKoeb = () => { let mx = 0; const pp = SIM.plotPrice(s); if (pp && SIM.openPlots(s) < SIM.maxMarker(s)) mx = Math.max(mx, pp.moenter || 0);
    for (const id of KG.BYG_ORDER) { const B = KG.BYG[id], b = s.byg[id]; const nx = b && !b.doneAt && s.niveau >= (B.niveau || 1) && B.lvl[b.lvl]; if (nx && nx.pris) mx = Math.max(mx, nx.pris.moenter || 0); }
    for (const id of KG.HUSE) if (SIM.bygLvl(s, id, curNow)) { const v = SIM.portionNaeste(s, id); if (v) mx = Math.max(mx, v.pris.moenter); }
    for (const id of KG.DYR_ORDER) if (s.niveau >= (KG.DYR[id].niveau || 1) && !SIM.dyrTrinLaast(s, id)) { const p = SIM.dyrPris(s, id); if (p) mx = Math.max(mx, p.moenter || 0); }
    return mx; };
  const dagSlut = (d) => {
    const lv = s.niveau, nk = naesteKoeb();
    rows.push({ dag: d + 1, niveau: lv, moenter: s.moenter, maxM, blade: s.blade, xp: s.xp, marker: SIM.openPlots(s), naeste: nk, hober: s.moenter > Math.max(2 * nk, nk ? 0 : 20000),
      nyt: kNavn.filter((n) => kat(n)).map(navnPaa),
      nyeNiv: (() => { const a = []; for (let L = lvlFoer + 1; L <= lv; L++) a.push(L); return a; })(),
      silo: SIM.bygLvl(s, 'silo', curNow), oe: !!(s.oe && s.oe.maerke), besoeg: liste.filter((b) => b.dag === d).length,
      marker_koebt: kNavn.filter((n) => n === 'mark').length, portioner: kNavn.filter((n) => /^portion/.test(n)).length,
      lever: s.tael.lever || 0, gk: s.tael.groentkasse || 0, natur: SIM.naturAntal ? SIM.naturAntal(s) : 0, mat: Object.assign({}, s.mat), afgr: s.afgr.length });
    lvlFoer = lv; maxM = 0; kNavn = [];
  };
  for (bes = 0; bes < liste.length; bes++) {
    const b = liste[bes];
    while (dagNu < b.dag) { dagSlut(dagNu); dagNu++; }
    let now = b.start; curNow = now;
    const naeste = liste[bes + 1] ? liste[bes + 1].start : b.slut + DAG;
    const ctx = { slut: b.slut, naeste, ev, koeb, flittig: o.type === 'flittig', afvis: o.type === 'flittig' ? 6 * H : 20 * H };
    let tom = 0;
    while (now < b.slut) {
      SIM.tick(s, now); curNow = now;
      /* V3.07: o.foer og o.efter er ekstra handlinger (fx Søen i tools/bot_soeen.cjs). efter kan bruge længere tid (ms) */
      let did = (o.foer && o.foer(s, now, ctx)) || act2(s, now, ctx), ms = 2000;
      if (!did && o.efter) { const e = o.efter(s, now, ctx); if (e) { did = e.txt || e; ms = e.ms || 2000; } }
      if (did) { log.push([+(((now - D0) / H).toFixed(2)), did]); now += ms; tom = 0; }
      else { now += 5000; tom++; }
      if (s.moenter > maxM) maxM = s.moenter;
    }
  }
  while (dagNu < o.dage) { dagSlut(dagNu); dagNu++; }
  /* hvor mange besøg og dage mellem de vigtige ting */
  const afst = [];
  for (let i = 1; i < vigtigt.length; i++) afst.push({ hvad: vigtigt[i].hvad, dag: vigtigt[i].dag, besoeg: vigtigt[i].bes - vigtigt[i - 1].bes, timer: (vigtigt[i].now - vigtigt[i - 1].now) / H });
  /* målene fra genren */
  const tidlig = vigtigt.filter((v) => v.dag < 3), b3 = liste.filter((b) => b.dag < 3).length;
  let maxBes = 0, sidst = 0; tidlig.forEach((v) => { maxBes = Math.max(maxBes, v.bes - sidst); sidst = v.bes; });
  if (b3) maxBes = Math.max(maxBes, b3 - 1 - sidst);
  const sene = vigtigt.filter((v) => v.dag >= 3); let maxDag = 0, sd = 2;
  sene.forEach((v) => { maxDag = Math.max(maxDag, v.dag - sd); sd = v.dag; });
  maxDag = Math.max(maxDag, o.dage - 1 - sd);
  const maal = { niv1: rows[0] && rows[0].niveau, niv14: rows[13] && rows[13].niveau, niv30: rows[rows.length - 1].niveau,
    maxBesoeg: maxBes, maxDage: maxDag, sidsteVigtige: sd + 1, hober: rows.filter((x) => x.hober).map((x) => x.dag),
    nytPrNiveau: (() => { let m = 0; for (let L = 2; L <= rows[rows.length - 1].niveau; L++) if (!nytPaa(L).length) m++; return m; })() };
  return { type: o.type, navn: T.navn, rows, vigtigt, afst, log, s, maal };
}

/* tabellerne til tools/balance_v301.md: node tools/bot.cjs rapport */
function rapport() {
  const fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const ud = [];
  for (const type of Object.keys(TYPER)) {
    const r = dage({ type, dage: 30 }), T = TYPER[type];
    ud.push('### ' + T.navn + ' (' + (type === 'flittig' ? 'hver time kl. 7 til 22, 6 min' : type === 'doven' ? 'kl. 8, 15 og 20, 10 min' : 'kl. 19, 15 min, ikke dag ' + T.spring.map((d) => d + 1).join(', ')) + ')', '');
    ud.push('| Dag | Besøg | Niveau | Mønter ved dagens slut | Højest | Kløverblade | Marker | Låst op (nye niveauer) | Købt og bygget (det vigtige) |', '|---|---|---|---|---|---|---|---|---|');
    const laast = (x) => { const a = []; x.nyeNiv.forEach((L) => nytPaa(L).forEach((t) => { if (!/ mark(er)?$/.test(t) && a.indexOf(t) < 0) a.push(t); })); return a.join(', '); };
    r.rows.forEach((x) => ud.push('| ' + [x.dag, x.besoeg, x.niveau + (x.nyeNiv.length ? ' (+' + x.nyeNiv.length + ')' : ''), fmt(x.moenter) + (x.hober ? ' (hober sig op)' : ''), fmt(x.maxM), fmt(x.blade), x.marker, laast(x), x.nyt.join(', ') || (x.besoeg ? '' : 'ikke spillet')].join(' | ') + ' |'));
    const m = r.maal;
    ud.push('', 'Mål: niveau ' + m.niv1 + ' efter dag 1, ' + m.niv14 + ' efter dag 14, ' + m.niv30 + ' efter dag 30. Længst mellem to vigtige ting de første 3 dage: ' + m.maxBesoeg + ' besøg. Derefter: ' + m.maxDage + ' dage. Sidste vigtige ting: dag ' + m.sidsteVigtige + '. Dage, hvor mønterne hober sig op: ' + (m.hober.length ? m.hober.join(', ') : 'ingen') + '.', '');
  }
  return ud.join('\n');
}

module.exports = { play, fresh, efterOevebane, T0, KG, SIM, dage, besoeg, nytPaa, TYPER, rapport };
if (require.main === module && process.argv[2] === 'rapport') { console.log(rapport()); process.exit(0); }
if (require.main === module && process.argv[2] === 'dage') {
  const r = dage({ type: process.argv[3] || 'flittig', dage: +(process.argv[4] || 30) });
  console.log('dag niveau mønter maks næste blade marker silo natur lever gk nyt');
  r.rows.forEach((x) => console.log([x.dag, x.niveau, x.moenter + (x.hober ? '!' : ''), x.maxM, x.naeste, x.blade, x.marker, x.silo, x.natur, x.lever, x.gk, x.nyt.join(', ')].join(' | ')));
  console.log('vigtige ting:', r.vigtigt.map((v) => v.dag + ':' + v.bes + ' ' + v.hvad).join('  '));
  console.log('mål:', JSON.stringify(r.maal));
  if (process.env.LOG) r.log.forEach((l) => console.log(l[0], l[1]));
} else if (require.main === module) {
  const r = play({ min: +(process.argv[2] || 90) });
  for (const k in r.milestones) console.log(k, JSON.stringify(r.milestones[k]));
  const big = r.gaps.filter((g) => g[1] >= 20).map((g) => g[0].toFixed(1) + 'm:' + Math.round(g[1]) + 's');
  console.log('pauser over 20 s:', big.join('  '));
}
