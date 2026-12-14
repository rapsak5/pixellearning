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
module.exports = { play, fresh, efterOevebane, T0, KG, SIM };
if (require.main === module) {
  const r = play({ min: +(process.argv[2] || 90) });
  for (const k in r.milestones) console.log(k, JSON.stringify(r.milestones[k]));
  const big = r.gaps.filter((g) => g[1] >= 20).map((g) => g[0].toFixed(1) + 'm:' + Math.round(g[1]) + 's');
  console.log('pauser over 20 s:', big.join('  '));
}
