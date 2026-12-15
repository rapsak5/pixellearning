#!/usr/bin/env node
/* Kløvergården: test af reglerne uden browser (v0.4).
   1. Enhedstest: sædskifte, kløver, kompost, blomster, bladlus, jordbær, flere marker,
      æbletræer og bestøvning, høns og køer, dødt ved, powerups, opgaver, tid og gem.
   2. Balance: en robot (tools/bot.cjs) spiller den første time aktivt og skriver ud,
      hvornår den kommer hvor langt, og hvor længe den står uden noget at lave.
      Derefter en uge, hvor spilleren kun kigger ind en gang imellem.

   Kør:  node tools/test_sim.cjs          (VERBOSE=1 viser robottens log)
*/
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM, R = KG.REGLER, C = KG.CROPS, T0 = B.T0;
let failed = 0, count = 0;
/* v0.28: reglerne testes med de gamle tider, så de enkelte tjek stadig måler det, de skal. De nye tider testes for sig og i balancen */
KG.tider('foer');
const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const MIN = 60000, HOUR = 3600000, DAY = 24 * HOUR;
const done = (now) => { const s = B.fresh(now); s.niveau = 30; s.xp = KG.SIM.xpFor(30); s.afgr = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), now).afgr; return s; };   // højt niveau, så niveauer ikke blander sig
const ny = (now) => B.fresh(now);
const niv = (s, n) => { s.niveau = n; s.xp = KG.SIM.xpFor(n); return s; };   // v0.26: niveauet bliver, også når der kommer erfaring
const grow = (s, plot, crop, now) => { const r = SIM.sow(s, plot, crop, now); s.plots[plot].lusAt = 0; const h = SIM.harvest(s, plot, s.plots[plot].readyAt); return { sow: r, h, t: now + SIM.dur(s, crop) }; };

console.log('--- marker og sædskifte ---');
{
  const s = ny(T0);
  check('ny gård: 150 mønter, 0 kløverblade, 42 marker (v0.29b) hvoraf 4 er åbne', s.moenter === 150 && s.blade === 0 && s.plots.length === 42 && SIM.openPlots(s) === 4);
  check('fra start kan man så kløver og hvede, resten låses op', SIM.cropOpen(s, 'kloever') && SIM.cropOpen(s, 'korn') && !SIM.cropOpen(s, 'kartoffel') && SIM.canSow(s, 0, 'kartoffel').why === 'afgroede');
  check('væksttider: kløver 30 sek og hvede 45 giver småpenge, de store grøntsager tager timer', C.kloever.tid === 30 && C.korn.tid === 45 && C.kartoffel.tid === 1200 && C.gulerod.tid === 3600 && C.kaal.tid === 3 * 3600 && C.tomat.tid === 4 * 3600 && C.jordbaer.tid === 6 * 3600);
  check('en lukket mark kan ikke sås', SIM.sow(s, 5, 'korn', T0).why === 'laast');
  check('ny gård har lidt såsæd i laden', SIM.har(s, 'kloever') === 4 && SIM.har(s, 'korn') === 4);
  let r = SIM.sow(s, 0, 'kloever', T0);
  check('kløver sås med egen såsæd fra laden: gratis', r.ok && r.egen && s.moenter === 150 && SIM.har(s, 'kloever') === 4 - C.kloever.saeg);
  check('en mark kan ikke sås to gange', SIM.sow(s, 0, 'korn', T0).why === 'optaget');
  check('høst før tid går ikke', SIM.harvest(s, 0, T0 + 29000).why === 'vokser');
  const h = SIM.harvest(s, 0, T0 + 30000);
  check('høsten går i laden og tælles', h.ok && h.moenter === 0 && SIM.har(s, 'kloever') === 3 + C.kloever.udbytte && s.tael.hoest_kloever === C.kloever.udbytte && s.tael.saa_kloever === 1);
  check('kløver løfter jorden', near(s.plots[0].soil, R.jordStart + R.kloeverJord), s.plots[0].soil.toFixed(2));
  r = SIM.sow(s, 0, 'korn', T0 + MIN); s.plots[0].lusAt = 0;
  check('hvede efter kløver får bonus', r.bonus === true && !r.traet);
  const h2 = SIM.harvest(s, 0, T0 + 2 * MIN);
  check('kløver giver 25 % ekstra høst på næste afgrøde', h2.n === Math.round(C.korn.udbytte * 1.25), `${h2.n} mod ${C.korn.udbytte}`);
  s.plots[0].soil = 0.6;
  r = SIM.sow(s, 0, 'korn', T0 + 2 * MIN); s.plots[0].lusAt = 0;
  check('samme afgrøde igen trækker jorden ned og trætter den', r.same && r.traet && near(s.plots[0].soil, 0.6 - R.samme));
  const h3 = SIM.harvest(s, 0, T0 + 3 * MIN);
  check('træt jord halverer høsten', h3.n === Math.round(C.korn.udbytte * 0.5), `${h3.n}`);
  const sv = SIM.saelgOverskud(s);
  check('overskuddet sælges fra laden, og såsæden bliver liggende', sv.ok && SIM.har(s, 'kloever') === R.resSaa && SIM.har(s, 'korn') === R.resSaa && s.stat.tjent === sv.moenter);
  s.lager = {};
  check('uden såsæd i laden er købt såsæd dyr', SIM.saaPris(s, 'korn') === Math.round(C.korn.froe * R.froeKoeb) && SIM.saaPris(s, 'korn') > 2 * C.korn.pris);
  check('v0.28: kål og jordbær kan gemmes til såning, og købte frø koster det samme som før', C.kaal.saeg === 1 && C.jordbaer.saeg === 1 && SIM.saaPris(s, 'kaal') === C.kaal.froe);
}
{
  const s = done(T0); s.moenter = 0;
  check('mark nr. 5 koster 100 mønter (v0.29b)', JSON.stringify(SIM.plotPrice(s)) === '{"moenter":100}');
  check('uden råd kan man ikke købe en mark', SIM.buyPlot(s, 4).why === 'raad');
  s.moenter = 999999; s.blade = 999; s.mat = { halm: 999, kvas: 999, sten: 999, trae: 999 };   // V3.01: de dyreste marker koster også materialer
  const prices = []; for (let i = 4; i < 42; i++) { prices.push(SIM.plotPrice(s)); SIM.buyPlot(s, i); }
  check('alle 42 marker kan købes, prisen stiger, og de sidste koster kløverblade', SIM.openPlots(s) === 42 && prices.every((p, i) => !i || p.moenter > prices[i - 1].moenter) && prices[37].blade > 0, prices.map((p) => p.moenter).join(' '));
  check('en åben mark kan ikke købes igen, og der er ikke flere', SIM.buyPlot(s, 3).why === 'ejer' && SIM.plotPrice(s) === null);
  check('blomsterstribe nr. 2 og 3 kan købes', SIM.buyStrip(s, 1).ok && SIM.buyStrip(s, 2).ok && SIM.buyStrip(s, 1).why === 'ejer');
}
{
  const s = done(T0); s.moenter = 9999;
  const g1 = grow(s, 1, 'korn', T0), soil1 = s.plots[1].soil;
  s.afgr.push('kartoffel'); const g2 = grow(s, 1, 'kartoffel', g1.t);
  check('skift mellem afgrøder tærer kun lidt', near(soil1, R.jordStart - R.skifte) && near(s.plots[1].soil, R.jordStart - 2 * R.skifte) && !g2.sow.same);
  const g3 = grow(s, 1, 'kloever', g2.t); const g4 = grow(s, 1, 'kloever', g3.t);
  check('kløver efter kløver straffes ikke', !g4.sow.same && s.plots[1].soil > soil1);
  check('kompost løfter en træt mark, og den første skovlfuld følger med bunken', (() => { const t = done(T0); t.moenter = 999; SIM.buy(t, 'kompost'); t.plots[0].soil = 0.2; const r = SIM.compost(t, 0); return r.ok && near(t.plots[0].soil, 0.5) && t.kompost === 0; })());
}
console.log('--- blomster, bladlus og jordbær ---');
{
  const s = done(T0);
  const st = SIM.sowStrip(s, 0, T0);
  check('blomsterstriben giver m² og tælles', st.ok && s.m2 === R.stribeM2 && s.tael.saa_blomst === 1);
  check('striben gennem midten dækker alle de første 16 marker', KG.FIELD.plots.slice(0, 16).every((p) => SIM.blomsterNaer(s, p.id, T0 + 70000)));
  check('de nye rækker langt nede har ikke blomster fra midterstriben', !SIM.blomsterNaer(s, 27, T0 + 70000));
  check('første kløverblad, når striben blomstrer', SIM.stripBlade(s, s.strips[0], T0 + 61000) === 1 && SIM.claimStrip(s, 0, T0 + 61000).ok && s.blade === 1);
  check('kål har større risiko for bladlus end hvede', (() => { const t = done(T0); t.afgr.push('kaal'); t.moenter = 999; SIM.sow(t, 0, 'kaal', T0); SIM.sow(t, 1, 'korn', T0); return SIM.lusRisiko(t, 0, T0) > SIM.lusRisiko(t, 1, T0); })());
  const t = done(T0); t.afgr.push('jordbaer'); t.moenter = 999;
  SIM.sow(t, 0, 'jordbaer', T0); t.plots[0].lusAt = 0;
  const j1 = SIM.harvest(t, 0, T0 + C.jordbaer.tid * 1000);
  const ju = KG.SORTER.jordbaer[0].udbytte;
  check('jordbær uden bier og blomster giver halv høst', j1.n === Math.round(C.jordbaer.udbytte * ju * R.bestoevUden) && j1.uBier, `${j1.n}`);
  t.ejer.push('bistade'); SIM.sow(t, 1, 'jordbaer', T0); t.plots[1].lusAt = 0;
  const j2 = SIM.harvest(t, 1, T0 + C.jordbaer.tid * 1000);
  check('med bistadet giver jordbærrene fuld høst', j2.n === Math.round(C.jordbaer.udbytte * ju), `${j2.n}`);
}
console.log('--- Frugthaven ---');
{
  const s = done(T0); s.moenter = 9999;
  const p1 = SIM.plant(s, 0, 'aeble', T0);
  check('et æbletræ kan plantes og koster mønter', p1.ok && s.moenter === 9999 - 150 && SIM.treeCount(s) === 1);
  const H = 60 * MIN, U = KG.TREES.aeble.udbytte, V = KG.TREES.aeble.vokse * 1000, F = KG.TREES.aeble.frugt * 1000;
  check('træet vokser i flere timer, før det giver æbler (v0.26: ' + V / H + ' t)', V >= 2 * H && SIM.pick(s, 0, T0 + V - MIN).why === 'vokser' && SIM.treeView(s, s.trees[0], T0 + MIN).stage === 0);
  const a1 = SIM.pick(s, 0, T0 + V);
  check('én sort alene giver kun 40 %', a1.ok && a1.n === Math.round(U * R.enSort) && near(a1.pol, R.enSort), `${a1.n} æbler`);
  check('derefter kommer der æbler igen efter ' + F / H + ' t', F >= H && SIM.pick(s, 0, T0 + V + F - MIN).why === 'vokser' && SIM.pick(s, 0, T0 + V + F).ok && s.tael.pluk === 2);
  SIM.plant(s, 1, 'aeble2', T0 + V + F);
  check('to sorter giver 75 %', near(SIM.pollination(s), R.toSorter) && SIM.pickYield(s, s.trees[0]) === Math.round(U * R.toSorter));
  s.ejer.push('bistade');
  check('to sorter og et bistade giver fuld høst', near(SIM.pollination(s), 1) && SIM.pickYield(s, s.trees[0]) === U);
  check('prisen på træer stiger', SIM.treePris(s).moenter > 150);
}
console.log('--- Frugthaven: alder, kræft og fæld (v0.26) ---');
{
  const s = done(T0); s.moenter = 99999; s.ejer.push('bistade'); const A = R.alderTrae, K = R.kraeft, H = 60 * MIN;
  SIM.plant(s, 0, 'aeble', T0); SIM.plant(s, 1, 'aeble2', T0);
  check('intet sås om og intet foder: et træ giver igen og igen uden at koste noget', (() => { const m = s.moenter; let ok = true, now = T0 + 4 * H; for (let i = 0; i < 6; i++) { s.trees[0].syg = false; s.lager = {}; ok = ok && SIM.pick(s, 0, now).ok; now += 2 * H; } return ok && s.moenter >= m; })());
  const t = s.trees[0];
  t.gen = A.fuld; check('fuld høst de første ' + A.fuld + ' gange', SIM.alder(t) === 1 && !SIM.gammel(t));
  t.gen = A.fuld + 5; check('derefter giver træet færre æbler', SIM.alder(t) < 1 && SIM.pickYield(s, t) < KG.TREES.aeble.udbytte, `${SIM.pickYield(s, t)} æbler`);
  t.gen = 999; check('men aldrig under ' + Math.round(A.min * 100) + ' %, og det står som gammelt', SIM.alder(t) === A.min && SIM.gammel(t));
  check('chancen for kræft stiger med alderen', SIM.kraeftChance({ gen: 1 }) === K.start && SIM.kraeftChance({ gen: 30 }) > K.start && SIM.kraeftChance({ gen: 999 }) === K.max);
  /* sygt træ: halv høst, beskær redder det */
  t.gen = 3; t.syg = true; t.readyAt = T0 + 100 * H;
  check('et sygt træ giver halv høst', SIM.pickYield(s, t) === Math.round(KG.TREES.aeble.udbytte * K.hoest));
  const m0 = s.moenter, b = SIM.beskaer(s, 0, T0 + 99 * H);
  check('beskæring koster mønter og gør træet raskt', b.ok && !t.syg && s.moenter === m0 - K.beskaer && !SIM.treeTjek(s, 0, T0 + 101 * H));
  /* V3.01: sygt og ikke beskåret: giver halv høst, men dør ikke af sygdom */
  t.syg = true; t.readyAt = T0 + 102 * H;
  check('V3.01: et sygt træ, der ikke beskæres, dør ikke, men giver halv høst', !SIM.treeTjek(s, 0, T0 + 103 * H) && !SIM.treeView(s, t, T0 + 103 * H).doed && SIM.treeView(s, t, T0 + 103 * H).ready && !t.doed && SIM.pickYield(s, t) === Math.max(1, Math.round(KG.TREES.aeble.udbytte * SIM.pollination(s) * SIM.alder(t) * K.hoest * (SIM.aebleFaktor ? SIM.aebleFaktor(s, s.last) : 1))));
  { const p = SIM.pick(s, 0, T0 + 103 * H); check('V3.01: det syge træ kan plukkes og er stadig sygt bagefter', p.ok && t.syg && !t.doed); }
  t.doed = true; t.syg = false;
  check('et dødt træ (gammelt) kan ikke få skadedyr', !SIM.plageMaal(s, KG.PLAGER.aeblevikler, T0 + 103 * H).some((x) => x.k === 't' && x.i === 0));
  const n0 = SIM.treeCount(s), f = SIM.faeld(s, 0);
  check('et dødt træ kan fældes, og pladsen kan plantes igen', f.ok && SIM.treeCount(s) === n0 - 1 && SIM.plant(s, 0, 'aeble', T0 + 104 * H).ok && s.trees[0].gen === 0 && !s.trees[0].doed);
  /* kræft opstår af sig selv over mange høster */
  let syge = 0; for (let k = 0; k < 40; k++) { const q = done(T0); q.moenter = 99999; SIM.plant(q, 0, 'aeble', T0 + k * 1000); let now = T0 + k * 1000 + 4 * H; for (let i = 0; i < 20; i++) { const r = SIM.pick(q, 0, now); if (r.syg) { syge++; break; } now += 2 * H; } }
  check('kræft rammer nogle træer, men ikke alle, over 20 høster', syge > 0 && syge < 40, `${syge} af 40`);
  const ub = SIM.plantBusk(s, 0, 'ribs', T0); s.buske[0].gen = 999;
  check('bærbuske bliver også gamle og kan graves op', ub.ok && SIM.alder(s.buske[0], true) === R.alderBusk.min && SIM.buskYield(s, s.buske[0]) < KG.BUSKE.ribs.udbytte && SIM.fjernBusk(s, 0).ok && SIM.buskCount(s) === 0);
  const g = KG.STATE.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { haveV26: 0, trees: s.trees.map((x) => Object.assign({}, x, { gen: 300 })) }))), T0);
  check('gamle gem: høster fra før v0.26 tæller ikke med i alderen', g.trees.filter((x) => x.sort).every((x) => x.gen <= 1) && g.haveV26 === 1);
}
console.log('--- sorter og mangfoldighed ---');
{
  const s = done(T0); s.moenter = 9999; s.afgr.push('kartoffel', 'kaal');
  check('hver afgrøde på marken har to sorter, og den første er valgt', KG.CROP_ORDER.every((c) => KG.SORTER[c].length === 2) && SIM.valgtSort(s, 'korn').id === 'vaarhvede');
  check('alle afgrøder og sorter har en infotekst uden tankestreger', Object.values(KG.CROPS).filter((c) => c.sted !== 'vare').every((c) => c.info && !/[—–]| - /.test(c.info)) && Object.values(KG.SORT).every((x) => x.info && !/[—–]| - /.test(x.info)));
  SIM.vaelgSort(s, 'kartoffel');
  SIM.sow(s, 0, 'kartoffel', T0); s.plots[0].lusAt = 0;
  check('vinterkartofler tager længere tid og giver flere', s.plots[0].sort === 'vinterkartofler' && s.plots[0].readyAt - T0 === Math.round(C.kartoffel.tid * 1.5) * 1000 && SIM.yieldOf(s, s.plots[0], T0) === Math.round(C.kartoffel.udbytte * 1.6));
  const b0 = s.blade, h = SIM.harvest(s, 0, s.plots[0].readyAt);
  check('første høst af en ny sort giver kløverblade', h.nySort === R.nySort && s.blade === b0 + R.nySort && s.sorter.vinterkartofler === 1);
  SIM.sow(s, 1, 'kartoffel', T0); s.plots[1].lusAt = 0; const h2 = SIM.harvest(s, 1, s.plots[1].readyAt);
  check('anden gang giver den ingenting ekstra', h2.nySort === 0 && s.blade === b0 + R.nySort);
  s.valg.korn = 'spelt'; SIM.sow(s, 2, 'korn', T0); s.plots[2].lusAt = 0; const h3 = SIM.harvest(s, 2, s.plots[2].readyAt);
  check('spelt bliver til spelt i laden og er dyrere end hvede', h3.vare === 'spelt' && SIM.har(s, 'spelt') === h3.n && C.spelt.pris > C.korn.pris);
  const s2 = done(T0); s2.moenter = 999; s2.afgr.push('kartoffel'); for (let i = 4; i < 8; i++) s2.plots[i].open = true;
  SIM.sow(s2, 0, 'korn', T0);
  const r1 = SIM.lusRisiko(s2, 0, T0);
  s2.valg.korn = 'spelt'; SIM.sow(s2, 1, 'korn', T0); SIM.sow(s2, 2, 'kloever', T0); SIM.sow(s2, 3, 'kartoffel', T0);
  check('fire sorter på marken giver færre bladlus end én', SIM.mangfold(s2) === 4 && SIM.lusRisiko(s2, 0, T0) < r1, `${r1.toFixed(2)} til ${SIM.lusRisiko(s2, 0, T0).toFixed(2)}`);
  const g = done(Date.UTC(2026, 11, 10)); g.afgr.push('kaal'); g.valg.kaal = 'groenkaal'; g.moenter = 999; SIM.sow(g, 0, 'kaal', g.last); g.plots[0].lusAt = 0;
  check('grønkål giver ekstra i december', SIM.yieldOf(g, g.plots[0], Date.UTC(2026, 11, 10)) > SIM.yieldOf(g, g.plots[0], Date.UTC(2026, 6, 10)));
  check('rødkløver løfter jorden mere end hvidkløver', (() => { const a = done(T0), b2 = done(T0); a.plots[0].soil = b2.plots[0].soil = 0.3; b2.valg.kloever = 'roedkloever'; SIM.sow(a, 0, 'kloever', T0); SIM.sow(b2, 0, 'kloever', T0); SIM.harvest(a, 0, a.plots[0].readyAt); SIM.harvest(b2, 0, b2.plots[0].readyAt); return b2.plots[0].soil > a.plots[0].soil; })());
}
console.log('--- bærbuske ---');
{
  const s = done(T0); s.moenter = 9999;
  const p = SIM.plantBusk(s, 0, 'solbaer', T0);
  check('en bærbusk kan plantes for mønter', p.ok && s.moenter === 9999 - KG.BUSK_PRIS[0] && SIM.buskCount(s) === 1);
  check('den skal vokse, før den giver bær', SIM.pickBusk(s, 0, T0 + 60000).why === 'vokser');
  const r = SIM.pickBusk(s, 0, T0 + KG.BUSKE.solbaer.vokse * 1000);
  check('uden bistade giver busken 70 %, og første pluk er en ny sort', r.ok && r.n === Math.round(KG.BUSKE.solbaer.udbytte * R.buskUdenBier) && r.nySort === R.nySort && SIM.har(s, 'solbaer') === r.n);
  s.ejer.push('bistade');
  check('med bistade giver den fuld høst', SIM.buskYield(s, s.buske[0]) === KG.BUSKE.solbaer.udbytte);
  check('prisen stiger, og der er tolv pladser (v0.29: en række mere)', SIM.buskPris(s).moenter > KG.BUSK_PRIS[0] && s.buske.length === 12);
  check('der er 46 sorter at afprøve i alt (V3.04: to sorter rug og to sorter havre), og opgaverne beder om højst så mange', Object.keys(KG.SORT).length + Object.keys(KG.TREES).length + Object.keys(KG.BUSKE).length === 46 && KG.OPGAVER.every((o) => o.maal.type !== 'sorter' || o.maal.n <= 46));
}
console.log('--- Skovkanten ---');
{
  const s = done(T0); s.moenter = 9999;
  check('dyrene er åbne fra start (v0.11)', s.omraader.skovkanten === true && KG.STATE.fresh(T0).omraader.skovkanten === true);
  SIM.buyDyr(s, 'hoens'); SIM.buyDyr(s, 'hoens');
  check('to høns er købt, og den anden er dyrere', s.dyr.hoens.n === 2 && s.moenter === 9999 - 250 - 400);
  const m0 = s.moenter;
  s.lager = {};
  check('uden hvede i laden er købt foder dyrt: tre gange prisen', SIM.foderPris(s, 'hoens') === 2 * C.korn.pris * R.foderKoeb && SIM.feed(s, 'hoens', T0).ok && s.moenter === m0 - 2 * C.korn.pris * R.foderKoeb && s.tael.fodr_hoens === 1);
  check('de kan ikke fodres igen, mens de er mætte', SIM.feed(s, 'hoens', T0 + 1000).why === 'maet');
  const c1 = SIM.collect(s, 'hoens', T0 + 3 * MIN);
  check('efter 3 minutter giver de to æg hver, og æggene går i laden', c1.ok && c1.n === 4 && SIM.har(s, 'aeg') === 4);
  const brok = done(T0); brok.omraader.skovkanten = true; brok.dyr.hoens.n = 1; brok.moenter = 0; brok.lager = {};
  check('uden mønter kan dyrene ikke fodres', SIM.feed(brok, 'hoens', T0).why === 'raad');
  SIM.buyDyr(s, 'koeer');
  SIM.feed(s, 'koeer', T0); const c2 = SIM.collect(s, 'koeer', T0 + 7 * MIN);
  check('køerne giver mælk og gødning til jorden', c2.ok && c2.n === 3 && c2.goedning === 1 && s.kompost === 1);
  check('dødt ved giver et kløverblad hvert 10. minut, højst to venter', SIM.vedBlade(s, 'log', T0 + 9 * MIN) === 0 && SIM.vedBlade(s, 'log', T0 + 10 * MIN) === 1 && SIM.vedBlade(s, 'log', T0 + 90 * MIN) === 2);
  check('insekthotellet giver først noget, når det er købt', SIM.vedBlade(s, 'hotel', T0 + 90 * MIN) === 0);
}
console.log('--- powerups og opgaver ---');
{
  const s = done(T0); s.power = { regnsky: 1, kasse: 1, bog: 1 };
  check('regnskyen virker ikke, hvis intet vokser', SIM.usePower(s, 'regnsky', 'marken', T0).why === 'intet' && s.power.regnsky === 1);
  SIM.sow(s, 0, 'korn', T0); SIM.sow(s, 1, 'kloever', T0);
  const u = SIM.usePower(s, 'regnsky', 'marken', T0 + 1000);
  check('regnskyen gør alt på Marken klar med det samme', u.ok && u.n === 2 && SIM.plotView(s, s.plots[0], T0 + 1000).ready && s.power.regnsky === 0);
  check('kartoffelkassen giver ti kartofler i laden', (() => { const k0 = SIM.har(s, 'kartoffel'), u2 = SIM.usePower(s, 'kasse', 'marken', T0); return u2.ok && SIM.har(s, 'kartoffel') === k0 + 10; })());
  check('regnsky og kartoffelkasse kan købes for kløverblade', (() => { s.blade = 65; return SIM.buy(s, 'regnsky').ok && SIM.buy(s, 'regnsky').ok && s.power.regnsky === 2 && s.blade === 5; })());
  const q = done(T0); q.moenter = 999;
  check('første opgave: køb en mark mere', SIM.opgNu(q).o.id === 'o1' && !SIM.opgNu(q).done);
  SIM.buyPlot(q, 4);
  check('opgaven er klaret, når marken er købt', SIM.opgNu(q).done && SIM.opgHent(q).ok && q.opg.i === 1);
  check('næste opgave tæller fra nu: hvede høstet før tæller ikke', (() => { q.tael.hoest_korn = 50; SIM.opgStart(q); return SIM.opgNu(q).have === 0; })());
  q.tael.hoest_korn += 10;
  const g = SIM.opgHent(q);
  check('opgaven giver gaven og erfaring', g.ok && g.xp === KG.XP.opgave);
  { const q = done(T0), o4 = KG.OPGAVER.findIndex((o) => o.id === 'o4'); q.opg.i = o4; q.opg.base = 0; q.trees[0].sort = 'aeble2'; q.trees[1].sort = 'aeble2';
    check('opgaven Plant et gult æbletræ klares også med to gule træer (v0.22)', SIM.opgNu(q).done); }
  check('alle opgaver har en gyldig type', KG.OPGAVER.every((o) => SIM.opgTal(done(T0), o.maal) >= 0 && ['marker', 'hoest', 'saa', 'saelg', 'trae', 'sorter', 'pluk', 'omraade', 'ting', 'dyr', 'fodr', 'kort', 'striber', 'afproev', 'busk', 'buskarter', 'lever', 'traesort', 'byg', 'lav', 'pluk_busk', 'butik'].includes(o.maal.type)));
  check('ingen tankestreger i opgaverne', !KG.OPGAVER.some((o) => /[—–]| - /.test(o.tekst)));
}
console.log('--- niveauer og erfaring ---');
{
  const s = ny(T0); s.moenter = 9999;
  check('man starter på niveau 1 med 0 erfaring', s.niveau === 1 && s.xp === 0);
  const r = SIM.sow(s, 0, 'kloever', T0); s.plots[0].lusAt = 0;
  check('at så giver erfaring', r.xp === KG.XP.saa && s.xp === KG.XP.saa);
  SIM.harvest(s, 0, s.plots[0].readyAt);
  check('at høste giver erfaring efter afgrøden', s.xp === KG.XP.saa + KG.XP.hoest.kloever);
  check('kartofler låses op på niveau 2, kål på 4, jordbær og tomater med drivhuset (v0.28)', SIM.cropUnlock(s, 'kartoffel').niveau === 2 && SIM.cropUnlock(s, 'kaal').niveau === 4 && !SIM.cropUnlock(s, 'jordbaer') && !SIM.cropUnlock(s, 'tomat') && !SIM.cropOpen(s, 'jordbaer'));
  const ups = SIM.addXP(s, KG.NIVEAU_XP[1]);
  check('nok erfaring giver niveau 2, kartofler og et kløverblad', ups >= 1 && s.niveau >= 2 && SIM.cropOpen(s, 'kartoffel') && s._nye[0] === 2);
  const p = ny(T0); p.moenter = 99999;
  SIM.buyPlot(p, 4);
  check('på niveau 1 kan man have 5 marker, den 6. kræver niveau 2', SIM.openPlots(p) === 5 && SIM.plotNiveau(p) === 2 && SIM.buyPlot(p, 5).why === 'niveau');
  p.blade = 99; check('høns kan fås på niveau 1, køer kræver niveau 5', SIM.buyDyr(p, 'hoens').ok && SIM.buyDyr(p, 'koeer').why === 'niveau');
  check('øvebanen giver ikke erfaring', (() => { const t = KG.STATE.fresh(T0); return SIM.addXP(t, 50) === 0 && t.xp === 0; })());
}
console.log('--- ingen tab mens man er væk ---');
{
  const s = done(T0); s.moenter = 999;
  SIM.sow(s, 0, 'korn', T0); s.plots[0].lusAt = T0 + 10000;
  SIM.tick(s, T0 + 5000);
  const ev = SIM.tick(s, T0 + 10 * MIN);
  check('bladlus kommer ikke, mens man er væk', !ev.some((e) => e.type === 'lus') && !s.plots[0].sick && s.plots[0].lusAt === 0);
  SIM.sow(s, 1, 'korn', T0 + 10 * MIN); s.plots[1].lusAt = T0 + 10 * MIN + 5000;
  const ev2 = SIM.tick(s, T0 + 10 * MIN + 6000);
  check('men gerne, mens man spiller', ev2.some((e) => e.type === 'lus') && s.plots[1].sick);
  s.strips[0].open = true; SIM.sowStrip(s, 0, T0); const bloom = s.strips[0].bloomAt;
  check('mariehøns giver 25 % ekstra høst', (() => { niv(s, 2); const t = bloom + 1000; SIM.tick(s, t); const c = SIM.cure(s, 1, t); const h = SIM.harvest(s, 1, s.plots[1].readyAt + t); return c.ok && h.n === Math.round(C.korn.udbytte * R.mariehoensBonus * (s.plots[1].traet ? R.traetHoest : 1)); })());
}
console.log('--- bestillinger ---');
{
  const s = ny(T0); s.tut = KG.STATE.TUT_DONE; s.moenter = 999;
  SIM.bestTjek(s);
  check('på niveau 1 er der to bestillinger med varer, man kan dyrke', s.best.length === 2 && s.best.every((b) => Object.keys(b.varer).every((v) => ['kloever', 'korn'].includes(v))));
  const b = s.best[0], vare = Object.keys(b.varer)[0], need = b.varer[vare];
  s.lager = {}; SIM.earn(s, vare, need - 1);
  check('det, der ligger i laden, tæller med på sedlen', SIM.bestHar(s, s.best[0], vare) === need - 1 && !SIM.bestKlar(s.best[0], s));
  check('en seddel, der ikke er fuld, kan ikke leveres', SIM.lever(s, 0).why === 'mangler');
  for (const k in b.varer) SIM.earn(s, k, b.varer[k]);
  const m0 = s.moenter, x0 = s.xp, l0 = SIM.lagerN(s), r = SIM.lever(s, 0);
  let antal = 0; for (const k in b.varer) antal += b.varer[k];
  check('en fuld seddel leveres fra laden og giver bonus i mønter og erfaring og en ny seddel', r.ok && s.moenter === m0 + b.moenter && s.xp === x0 + b.xp && s.best[0] !== b && s.tael.lever === 1 && SIM.lagerN(s) === l0 - antal);
  /* V3.01: en afvist seddel forsvinder, og en ny kommer efter 10 minutter (tools/test_v301_bestillinger.cjs tjekker resten) */
  check('en seddel kan afvises, og en ny kommer efter 10 minutter', SIM.afvisBest(s, 1, T0).ok && SIM.bestTjek(s, T0).length === 1 && SIM.bestTjek(s, T0 + 600001).length === 2);
}
console.log('--- v0.26: mariehøns som antal ---');
{
  const s = niv(done(T0), 9); s.strips[0].open = true; SIM.sowStrip(s, 0, T0); const t = s.strips[0].bloomAt + 1000;
  SIM.sow(s, 0, 'korn', T0); s.plots[0].sick = true;
  check('høje niveauer kræver flere mariehøns pr. mark', SIM.lusBehov(s) === 3 && SIM.mariehoens(s, t) === R.mhStribe && !SIM.canCure(s, 0, t) && SIM.cure(s, 0, t).why === 'faa');
  s.ejer.push('hotel');
  check('insekthotellet giver flere mariehøns', SIM.mariehoens(s, t) === R.mhStribe + R.mhHotel && SIM.cure(s, 0, t).ok);
  s.plots[0].sick = true; s.power.mariehoens = 1; SIM.sow(s, 1, 'korn', T0); s.plots[1].sick = true;
  const u = SIM.usePower(s, 'mariehoens', 'marken', t);
  check('æsken med mariehøns fjerner bladlus på alle marker', u.ok && u.n === 2 && !s.plots[0].sick && !s.plots[1].sick && s.power.mariehoens === 0);
  check('uden bladlus kan æsken ikke bruges', SIM.usePower(Object.assign(s, { power: { mariehoens: 1 } }), 'mariehoens', 'marken', t).why === 'ingen_lus');
}
console.log('--- julekalender ---');
{
  const s = done(T0), dec5 = new Date(2026, 11, 5, 12).getTime(), nov = new Date(2026, 10, 20, 12).getTime();
  check('ingen julekalender uden for december', SIM.julLaager(s, nov) === null);
  check('den 5. december kan kun låge 5 åbnes (v0.26)', SIM.julLaager(s, dec5).filter((l) => l.kan).length === 1 && SIM.julIDag(s, dec5) === 5 && SIM.aabnLaage(s, dec5, 6).why === 'laast');
  const dec1 = new Date(2026, 11, 1, 12).getTime(), m0 = s.moenter, r = SIM.aabnLaage(s, dec1, 1);
  check('en låge giver sin gave og kan ikke åbnes igen (v0.31: mindre gaver)', r.ok && s.moenter === m0 + KG.JULGAVER[0].moenter && SIM.aabnLaage(s, dec1, 1).why === 'aaben');
  check('låger, man har sprunget over, kan ikke åbnes bagefter', SIM.aabnLaage(s, dec5, 3).why === 'gaaet' && SIM.aabnLaage(s, dec5).ok && s.jul.aabnet.length === 2 && !SIM.julIDag(s, dec5));
  check('låge 24 er den største (v0.31: 500 mønter)', KG.JULGAVER[23].moenter === 500 && KG.JULGAVER.length === 24 && KG.JULGAVER.every((g, i) => i === 23 || !g.moenter || g.moenter <= 100));
  check('mindst hver tredje låge er gratis pynt (v0.31)', KG.JULGAVER.filter((g) => g.pynt).length >= 8 && KG.JULGAVER.every((g) => !g.pynt || KG.ITEM[g.pynt]));
  const dec24 = new Date(2026, 11, 24, 12).getTime();
  const dec12 = new Date(2026, 11, 12, 12).getTime();
  check('låge 12 giver blomsterkrukker og låge 24 juletræet', SIM.aabnLaage(s, dec12, 12).ok && SIM.has(s, 'krukker') && SIM.aabnLaage(s, dec24, 24).ok && SIM.has(s, 'juletrae'));
  const s2 = done(T0); s2.moenter = 5000; SIM.buy(s2, 'krukker'); const m2 = s2.moenter; SIM.aabnLaage(s2, dec12, 12);
  check('har man pynten i forvejen, giver lågen 50 mønter i stedet (v0.31)', s2.moenter === m2 + 50 && s2.ejer.filter((x) => x === 'krukker').length === 1);
}
console.log('--- pynt ---');
{
  const s = done(T0); s.moenter = 5000; const xp0 = s.xp;
  const r = SIM.buy(s, 'krukker');
  check('pynt købes for mønter og giver erfaring', r.ok && SIM.has(s, 'krukker') && s.moenter === 5000 - KG.ITEM.krukker.pris.moenter && s.xp === xp0 + KG.XP.pynt);
  check('pynt kan kun købes én gang', SIM.buy(s, 'krukker').why === 'ejer');
  /* V3.03: pynt, der kun koster materialer fra gården */
  { const s3 = done(T0); s3.moenter = 0; SIM.matSikr(s3); s3.mat.halm = 4; const r3 = SIM.buy(s3, 'halmballer');
    check('halmballer købes for halm alene og koster ingen mønter (V3.03)', r3.ok && s3.mat.halm === 0 && s3.moenter === 0, JSON.stringify(r3));
    check('fugleskræmsel, fuglebad, bænk og insekthotel koster kun materialer (V3.03)', ['skraemsel', 'fuglebad', 'baenk', 'hotel'].every((id) => !KG.ITEM[id].pris.moenter && !KG.ITEM[id].pris.blade && KG.ITEM[id].pris.mat)); }
  /* v0.29: pynt for kløverblade. En farve maler stuehuset eller laden, resten står på en plads (sted) eller en plads på skærmen (skaerm) */
  check('hver ting i pynten har et område og en plads, eller er en farve', KG.PYNT.length >= 5 && KG.PYNT.every((i) => (i.farve ? ['hus', 'lade'].includes(i.farve.del) : (KG.AREA[i.omraade] || i.omraade === 'gaarden') && ((i.sted || i.skaerm || []).length === 2)) && (i.pris.moenter > 0 || i.pris.blade > 0 || !!i.pris.mat)), KG.PYNT.filter((i) => !(i.farve || ((KG.AREA[i.omraade] || i.omraade === 'gaarden') && (i.sted || i.skaerm)))).map((i) => i.id).join(','));
  check('krukker og juletræ koster mønter, pynten fra v0.29 kløverblade, og pynten fra V3.03 kun materialer', ['krukker', 'juletrae'].every((id) => KG.ITEM[id].pris.moenter > 0 && !KG.ITEM[id].pris.blade) && KG.PYNT.filter((i) => !['krukker', 'skraemsel', 'fuglebad', 'baenk', 'juletrae'].includes(i.id) && !i.pris.mat).every((i) => i.pris.blade > 0 && !i.pris.moenter));
  const b0 = s.xp; SIM.buy(s, 'kompost');
  check('ting, der ikke er pynt, giver ingen ekstra erfaring', s.xp === b0);
}
console.log('--- laden, huse og værksted (v0.12) ---');
{
  const s = done(T0); s.moenter = 100000; s.blade = 50; s.lager = {};
  check('siloen har plads fra start', SIM.plads(s, T0) === KG.BYG.silo.lvl[0].plads && SIM.lagerN(s) === 0);
  let g = grow(s, 0, 'korn', T0);
  check('høsten havner i laden', SIM.har(s, 'korn') === g.h.n && g.h.moenter === 0);
  s.lager = { kloever: SIM.plads(s, T0) - 1 };
  g = grow(s, 0, 'korn', g.t + 1000);
  { /* v0.32 (Kaspers ønske 13/12): er der ikke plads i laden, kan der ikke høstes. Afgrøden bliver stående */
    const sl = done(T0); sl.lager = { kloever: SIM.plads(sl, T0) - 1 }; SIM.sow(sl, 0, 'korn', T0); const rt = sl.plots[0].readyAt, h = SIM.harvest(sl, 0, rt + 1);
    check('er laden fuld, kan der ikke høstes, og kornet bliver stående', !h.ok && h.why === 'plads' && sl.plots[0].crop === 'korn' && SIM.lagerN(sl) === SIM.plads(sl, T0) - 1, JSON.stringify(h));
    SIM.saelg(sl, 'kloever', 10); check('når der er solgt noget, kan der høstes igen', SIM.harvest(sl, 0, rt + 2).ok);
    sl.lager = { kloever: SIM.plads(sl, T0) }; sl.trees[0].sort = 'aeble'; sl.trees[0].readyAt = T0; check('æbler kan heller ikke plukkes i en fuld lade', SIM.pick(sl, 0, T0 + 1).why === 'plads');
    sl.lager = { bacon: 500, kloever: SIM.plads(sl, T0) - 5 }; check('bacon i kølerummet fylder ikke i laden', SIM.fri(sl) === 5); }
  s.lager = { korn: SIM.plads(s, T0) - 1 };
  SIM.setRes(s, 'korn', 'saa', 3); SIM.setRes(s, 'korn', 'foder', 4);
  check('gemt til såning og foder trækkes fra overskuddet', SIM.overskud(s, 'korn') === SIM.plads(s, T0) - 8);
  const sr = SIM.saelg(s, 'korn');
  check('sælg sælger kun overskuddet', sr.ok && sr.moenter === (SIM.plads(s, T0) - 8) * C.korn.pris && SIM.har(s, 'korn') === 7);
  /* foder fra laden */
  SIM.buyDyr(s, 'hoens'); SIM.buyDyr(s, 'hoens'); const m2 = s.moenter, k0 = SIM.har(s, 'korn');
  check('hønsene spiser fra laden, så foderet er gratis', SIM.foderPris(s, 'hoens') === 0 && SIM.feed(s, 'hoens', T0).ok && s.moenter === m2 && SIM.har(s, 'korn') === k0 - 2);
  s.lager = { korn: 1 }; SIM.collect(s, 'hoens', T0 + 999 * MIN); const m3 = s.moenter;
  check('mangler der foder, købes resten dyrt', SIM.foderPris(s, 'hoens') === C.korn.pris * R.foderKoeb && SIM.feed(s, 'hoens', T0 + 1000 * MIN).ok && s.moenter === m3 - C.korn.pris * R.foderKoeb && !s.lager.korn);
  SIM.foderResTjek(s, 'korn');
  check('et nyt dyr gemmer foder til to fodringer', SIM.res(s, 'korn').foder >= 4);
  /* byggeri tager tid */
  const lv = ny(T0); lv.moenter = 99999;
  check('møllen kræver niveau 3', SIM.bygStart(lv, 'moelle', T0).why === 'niveau');
  const b = SIM.bygStart(s, 'moelle', T0);
  check('møllen bygges og tager en halv time', b.ok && SIM.bygLvl(s, 'moelle', T0) === 0 && SIM.bygLvl(s, 'moelle', T0 + 30 * MIN) === 1);
  check('man kan ikke male, før møllen står færdig', SIM.prodStart(s, 'moelle', 0, T0 + MIN).why === 'ikke_bygget');
  SIM.tick(s, T0 + 31 * MIN);
  check('møllen er færdig efter en halv time', s.byg.moelle.lvl === 1);
  s.lager = { korn: 12 };
  const p = SIM.prodStart(s, 'moelle', 0, T0 + 32 * MIN);
  check('møllen maler 10 hvede til mel på 4 timer', p.ok && SIM.har(s, 'korn') === 2 && SIM.slotView(s, 'moelle', 0, T0 + 3 * HOUR).state === 'laver' && SIM.prodView(s, 'moelle', T0 + 3 * HOUR).ledige === 1 && SIM.prodView(s, 'moelle', T0 + 5 * HOUR).state === 'faerdig');
  check('kun én ting ad gangen i et hus', SIM.prodStart(s, 'moelle', 0, T0 + 33 * MIN).why !== undefined && !SIM.prodStart(s, 'moelle', 0, T0 + 33 * MIN).ok);
  const mel = SIM.prodHent(s, 'moelle', T0 + 5 * HOUR);
  check('melet kommer i laden og er mere værd end hveden', mel.ok && SIM.har(s, 'mel') === 4 && 4 * C.mel.pris > 10 * C.korn.pris);
  /* forædling går videre, mens man er væk (ingen 8 timers loft) */
  const t = ny(T0); t.niveau = 30; t.byg.mejeri.lvl = 1; t.lager = { maelk: 8 }; t.moenter = 0;
  SIM.prodStart(t, 'mejeri', 1, T0); SIM.tick(t, T0 + 20 * HOUR);
  check('osten modner, mens man sover (12 t)', SIM.prodView(t, 'mejeri', T0 + 20 * HOUR).state === 'faerdig');
  check('brød, ost og most er mere værd end råvarerne', 3 * C.broed.pris > 4 * C.mel.pris + 2 * C.aeg.pris && 2 * C.ost.pris > 8 * C.maelk.pris && 4 * C.most.pris > 12 * C.aeble.pris);
  /* værkstedet: én ting ad gangen */
  const v = done(T0); v.moenter = 99999; v.blade = 30;
  check('værkstedet bygger fuglekasser', SIM.bygStart(v, 'fuglekasser', T0).ok);
  check('og kan ikke bygge to ting ad gangen', SIM.bygStart(v, 'insektnet', T0 + MIN).why === 'travl');
  const sk = SIM.bygSkynd(v, 'fuglekasser', T0 + MIN);
  check('kløverblade gør byggeriet færdigt med det samme', sk.ok && sk.blade === 25 && v.byg.fuglekasser.lvl === 1 && v.blade === 5);
  check('fuglekasser giver færre bladlus', SIM.lusFaktor(v, T0) < 1 && SIM.lusRisiko(v, 0, T0) < SIM.lusRisiko(done(T0), 0, T0));
  SIM.bygStart(v, 'insektnet', T0 + MIN); SIM.tick(v, T0 + HOUR);
  check('insektnet giver mere kål', SIM.markFaktor(v, 'kaal', T0 + HOUR) === KG.BYG.insektnet.lvl[0].kaal && SIM.markFaktor(v, 'korn', T0) === 1);
  SIM.buyDyr(v, 'loebeaender');
  check('løbeænder spiser snegle: mere jordbær', SIM.markFaktor(v, 'jordbaer', T0) > 1);
  check('grise giver gødning og bacon (v0.28)', (() => { const w = done(T0); w.moenter = 99999; SIM.buyDyr(w, 'grise'); SIM.feed(w, 'grise', T0); const r = SIM.collect(w, 'grise', T0 + 4 * HOUR); return r.ok && r.goedning > 0 && r.vare === 'bacon' && SIM.har(w, 'bacon') === 2; })());
  check('får giver uld efter 8 timer', (() => { const w = done(T0); w.moenter = 99999; SIM.buyDyr(w, 'faar'); SIM.feed(w, 'faar', T0); const r = SIM.collect(w, 'faar', T0 + 8 * HOUR + 1); return r.ok && r.vare === 'uld'; })());
  /* bestillinger kan fyldes fra laden */
  const o = done(T0); o.best = [{ varer: { korn: 5 }, har: {}, moenter: 50, xp: 3 }]; o.lager = { korn: 3 };
  check('en seddel med for lidt i laden kan ikke leveres', SIM.lever(o, 0).why === 'mangler' && o.lager.korn === 3);
  /* gem: laden og huse overlever */
  const sv = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0 + 5 * HOUR);
  check('laden, det gemte, huse og trin gemmes', sv.byg.moelle.lvl === 1 && sv.res.korn.saa === 3 && JSON.stringify(sv.lager) === JSON.stringify(s.lager));
  const tom = JSON.parse(JSON.stringify(s)); tom.lager = {};
  check('en tom lade forbliver tom, når gemmet hentes', Object.keys(KG.STATE.migrate(tom, T0).lager).length === 0);
  const old = KG.STATE.migrate({ v: 3, lager: { korn: 10 }, moenter: 0 }, T0);
  check('gamle gem fra før v0.12: varer i laden bliver solgt, og der er startsåsæd', old.moenter === 10 * C.korn.pris && old.lager.korn === R.lagerStart.korn);
}
console.log('--- Ottos daglige gave ---');
{
  const s = done(T0), D = 86400000;
  const g1 = SIM.hentDagsgave(s, T0);
  check('første dag giver den første gave', g1.ok && g1.dag === 1 && s.dag.stribe === 1);
  check('samme dag kan gaven ikke hentes igen', SIM.hentDagsgave(s, T0 + 1000).why === 'hentet' && SIM.dagsgaveNu(s, T0 + 1000) === null);
  check('ingen stribe: misser man dage, mister man intet', SIM.dagsgaveNu(s, T0 + 5 * D).dag === 2);
  for (let d = 1; d < 13; d++) SIM.hentDagsgave(s, T0 + d * 3 * D);
  const m0 = s.moenter, g14 = SIM.hentDagsgave(s, T0 + 50 * D);
  check('den 14. dag, man kigger forbi, er gaven stor', g14.ok && g14.dag === 14 && s.moenter === m0 + 1000);
  check('ingen gave i øvebanen', SIM.dagsgaveNu(KG.STATE.fresh(T0), T0) === null);
}
console.log('--- tid og gem ---');
{
  const s = done(T0); s.moenter = 999;
  SIM.sow(s, 0, 'korn', T0); s.plots[0].lusAt = 0; SIM.plant(s, 0, 'aeble', T0);
  const ev = SIM.tick(s, T0 + 3 * DAY);
  check('højst 8 timers produktion venter, når man har været væk', ev.some((e) => e.type === 'vaek') && SIM.plotView(s, s.plots[0], T0 + 3 * DAY).ready);
  check('træer følger med, når uret skubbes', s.trees[0].readyAt > T0 + 2 * DAY);
  const json = JSON.stringify(s), back = KG.STATE.migrate(JSON.parse(json), T0 + 3 * DAY);
  check('gem og hent giver samme gård', JSON.stringify(back) === json);
  const v2 = { v: 2, navn: 'Ida', gaard: 'Engly', figur: true, moenter: 77, blade: 4, lager: { korn: 3 }, plots: [{ crop: 'korn', sownAt: T0, readyAt: T0 + MIN, soil: 0.7 }, {}, {}, {}], strips: [{}, {}], ejer: ['kompost', 'stribe2'], omraader: { marken: true }, kort: { kloever: 1 }, tut: 7, m2: 16 };
  const m = KG.STATE.migrate(v2, T0);
  check('gem fra v0.3 (version 2) flyttes med: øvebanen er klaret, Frugthaven åben, kål låst op, stribe 2 åben, lageret solgt', m.v === 3 && m.tut === KG.STATE.TUT_DONE && m.omraader.frugthaven && SIM.openPlots(m) === 4 && m.plots[0].crop === 'korn' && SIM.cropOpen(m, 'kaal') && m.niveau >= 4 && m.strips[1].open && m.ejer.join() === 'kompost' && m.moenter === 77 + 3 * C.korn.pris);
  check('et ødelagt gem giver en ny gård', KG.STATE.migrate({ v: 3, plots: 'x', trees: 5, dyr: 'nej', power: [1] }, T0).plots.length === 42);
}

console.log('\n--- v0.28: længere tider og dyrere kløverblade ---');
KG.tider('nu');
{
  const F = (s) => s / 60;
  check('kløver er uændret 30 sek, hvede 2,5 min mere', C.kloever.tid === 30 && C.korn.tid === 195);
  check('afgrøderne et kvarter mere (v0.31), træer og dyr en halv time mere plus 15 %, fra 1 t rundet ned til halve timer og højst 6 t (v0.36b)', C.kartoffel.tid === 2100 && C.gulerod.tid === 3600 && C.kaal.tid === 10800 && C.jordbaer.tid === 21600 && KG.TREES.aeble.vokse === 14400 && KG.DYR.hoens.tid === 2100 && KG.DYR.faar.tid === 21600);
  check('byggeri og huse: v0.28-tillægget, så 20 % kortere at bygge og en fjerdedel kortere at forædle (v0.36)', KG.BYG.moelle.lvl[0].tid === 3000 && KG.BYG.moelle.opskrift[0].tid === 12600 && KG.BYG.fuglekasser.lvl[0].tid === 2100, [KG.BYG.moelle.lvl[0].tid, KG.BYG.moelle.opskrift[0].tid, KG.BYG.fuglekasser.lvl[0].tid].join());
  check('øvebanen er uændret', C.kartoffel.oeve === 6 && C.korn.oeve === 5);
  check('at gøre noget færdigt koster mindst 25 kløverblade', SIM.skyndPris(60 * 1000) === 25 && SIM.skyndPris(59 * 60 * 1000) === 25);
  check('lang tid tilbage koster mere (30, 35, 40, 45)', SIM.skyndPris(2 * 3600e3) === 30 && SIM.skyndPris(5 * 3600e3) === 35 && SIM.skyndPris(10 * 3600e3) === 40 && SIM.skyndPris(20 * 3600e3) === 45);
  const v = done(T0); v.moenter = 99999; v.blade = 200; v.byg.fuglekasser.lvl = 2;
  SIM.bygStart(v, 'fuglekasser', T0);
  check('højere trin og huse er dyrere at gøre færdige', SIM.bygView(v, 'fuglekasser', T0 + 1000).blade === 25 + 10, String(SIM.bygView(v, 'fuglekasser', T0 + 1000).blade));
  v.byg.mejeri.lvl = 1; v.lager = { maelk: 8 }; SIM.prodStart(v, 'mejeri', 1, T0);
  check('osten (6 t, v0.36b) koster 40 kløverblade at gøre færdig', SIM.prodView(v, 'mejeri', T0 + 1000).blade === 40, String(SIM.prodView(v, 'mejeri', T0 + 1000).blade));
  check('en regnsky koster 30 kløverblade', KG.ITEM.regnsky.pris.blade === 30);
  /* drivhuset */
  const d = niv(done(T0), 6); d.moenter = 99999; d.lager = {}; d.afgr = d.afgr.filter((c) => c !== 'tomat' && c !== 'jordbaer');
  check('tomater og jordbær kan ikke sås, før drivhuset er renoveret', !SIM.cropOpen(d, 'tomat') && SIM.canSow(d, 0, 'jordbaer').why === 'afgroede');
  check('drivhuset kræver niveau 6', SIM.bygStart(niv(done(T0), 5), 'drivhus', T0).why === 'niveau');
  const b = SIM.bygStart(d, 'drivhus', T0); SIM.tick(d, T0 + 2 * HOUR);
  check('når drivhuset er færdigt, kan man så tomater og jordbær', b.ok && d.byg.drivhus.lvl === 1 && SIM.cropOpen(d, 'tomat') && d.afgr.includes('jordbaer'));
  const m0 = d.moenter, p0 = SIM.prodStart(d, 'drivhus', 0, T0 + 2 * HOUR);
  check('uden tomater i laden købes frøene', p0.ok && d.moenter === m0 - KG.BYG.drivhus.opskrift[0].froe);
  const h0 = SIM.prodHent(d, 'drivhus', T0 + 9 * HOUR);
  check('drivhuset giver mange flere tomater end en mark', h0.ok && SIM.har(d, 'tomat') === 14 && 14 >= 2 * C.tomat.udbytte);
  const m1 = d.moenter; SIM.prodStart(d, 'drivhus', 1, T0 + 9 * HOUR);
  d.lager.jordbaer = 2; SIM.prodHent(d, 'drivhus', T0 + 20 * HOUR); const m2 = d.moenter; SIM.prodStart(d, 'drivhus', 1, T0 + 20 * HOUR);
  check('med jordbær i laden sås der med et af dem gratis', d.moenter === m2 && SIM.har(d, 'jordbaer') === 15, String(SIM.har(d, 'jordbaer')));
  void m1;
  check('mindre høst: kløver 3, hvede 3, kartofler 4, kål 4, tomater 6, æbletræ 20', C.kloever.udbytte === 3 && C.korn.udbytte === 3 && C.kartoffel.udbytte === 4 && C.kaal.udbytte === 4 && C.tomat.udbytte === 6 && KG.TREES.aeble.udbytte === 20);
  check('næsten alt kan gemmes til at så igen', ['kloever', 'korn', 'kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'jordbaer'].every((c) => C[c].saeg === 1));
  const g = done(T0); g.moenter = 9999; g.lager = { loeg: 3 }; g.afgr.push('loeg'); const gm = g.moenter; SIM.sow(g, 0, 'loeg', T0);
  check('løg sås med egne løg fra laden', g.plots[0].crop === 'loeg' && g.moenter === gm && SIM.har(g, 'loeg') === 2);
  void F;
}
console.log('\n--- balance: den første time, aktiv spiller (v0.28: de nye tider) ---');
{
  const r = B.play({ min: 120 });
  const m = r.milestones, at = (k) => m[k] || {};
  for (const k of ['t10', 't20', 't30', 't45', 't60', 't90', 't120']) { const x = at(k); console.log(`   ${String(Math.round(x.t)).padStart(3)} min: ${x.marker} marker, ${x.traeer} træer, ${x.buske} buske, ${x.sorter} sorter, ${x.hoens} høns, ${x.koeer} køer, Skovkanten ${x.skov ? 'åben' : 'lukket'}, opgave ${x.opg}, ${x.moenter} mønter, ${x.blade} kløverblade`); }
  const opg = Object.keys(m).filter((k) => k.startsWith('opgave')).map((k) => k.slice(7) + '@' + m[k]).join(' ');
  console.log('   opgaver: ' + opg);
  const g30 = r.gaps.filter((g) => g[0] < 30), max30 = g30.reduce((a, g) => Math.max(a, g[1]), 0);
  const g60 = r.gaps.filter((g) => g[0] < 60 && g[1] >= 30), sum60 = g60.reduce((a, g) => a + g[1], 0);
  console.log(`   længste pause uden noget at gøre de første 30 min: ${Math.round(max30)} sek. Pauser over 30 sek. den første time: ${g60.length} stk., ${Math.round(sum60 / 60)} min i alt`);
  if (process.env.VERBOSE) for (const l of r.log) console.log('     ' + l[0].toFixed(2) + ' ' + l[1]);
  /* v0.28: Kasper vil se, hvordan de længere tider føles. Den gamle regel (ingen pause over 90 sek. den første halve time)
     holder ikke længere, så den skrives kun ud. Kløver og hvede skal stadig give noget at lave */
  console.log(`   (før v0.28: højst 90 sek. pause og under 10 min pauser. Nu ${Math.round(max30)} sek. og ${Math.round(sum60 / 60)} min)`);
  check('kløver og hvede giver stadig noget at lave: ingen pause over 5 min den første halve time', max30 <= 300, `${Math.round(max30)} sek`);
  check('efter 10 minutter har man mindst 5 marker og 1 træ', at('t10').marker >= 5 && at('t10').traeer >= 1);
  check('Frugthaven er i gang fra start, Skovkanten åbner inden for den første time', at('t60').skov === true);
  check('der er stadig noget at gå efter efter en time (ikke alle 16 marker)', at('t60').marker < 16, `${at('t60').marker} marker`);
  check('mønterne hober sig ikke op den første time', at('t60').moenter < 5000, `${at('t60').moenter}`);
}
console.log('\n--- balance: en uge, hvor man kigger ind en gang imellem ---');
{
  const profiles = [['ofte', 60, 5], ['dagligt', 8 * 60, 10]];
  for (const [navn, hver, varer] of profiles) {
    const r = B.play({ min: 7 * 24 * 60, profil: 'kig', hver, varer });
    const x = r.snap;
    console.log(`   ${navn} (${varer} min hvert ${hver / 60}. time): ${x.marker} marker, ${x.traeer} træer, ${x.hoens} høns, ${x.koeer} køer, opgave ${x.opg}, ${x.moenter} mønter`);
    check(`${navn}: gården vokser i løbet af ugen`, x.marker >= 8 && x.traeer >= 4);
  }
}


KG.tider('foer');
console.log('\n--- plager (v0.21) ---');
{
  KG.PLAGER_FRA = false;
  const mk = () => { const s = niv(done(T0), 4); s.plageNext = 0; s.last = T0; KG.PLAGE_ORDER = ['skimmel']; s.plots.forEach((p) => { p.open = true; }); SIM.sow(s, 0, 'kartoffel', T0); SIM.sow(s, 1, 'kartoffel', T0); s.dyr.loebeaender = { n: 0 }; return s; };
  const step = (s, from, sek, dt) => { let t = from, ev = []; for (let i = 0; i < sek / dt; i++) { t += dt * 1000; ev = ev.concat(SIM.tick(s, t)); } return { t, ev }; };
  let s = mk(); let r = step(s, T0, 2, 1);
  check('en plage starter, mens man spiller', s.plage && s.plage.id === 'skimmel' && s.plage.maal.length === 2, JSON.stringify(s.plage));
  const left = s.plage.left; r = step(s, r.t, 30, 1);
  check('uret tæller ned, mens man spiller', s.plage && Math.abs(left - s.plage.left - 30000) < 10, `${left} ${s.plage && s.plage.left}`);
  const x = SIM.plageTryk(s, 'p', 0, r.t), y = SIM.plageTryk(s, 'p', 1, r.t); r = step(s, r.t, 1, 1);
  check('tryk på hver ramt mark redder høsten', x.ok && y.alle && !s.plage && r.ev.some((e) => e.type === 'plage_loest') && !s.plots[0].plage);
  s = mk(); r = step(s, T0, 2, 1); const t2 = r.t + 5 * 60 * 1000; const ev2 = SIM.tick(s, t2);
  check('V3.01: går man fra gården midt i en plage, venter plagen og intet går tabt', s.plage && !ev2.some((e) => e.type === 'plage_tabt') && s.plots[0].plage === 0 && s.plots[1].plage === 0);
  { const l0 = s.plage.left; SIM.tick(s, t2 + 5 * 60 * 1000); check('V3.01: plagens ur står stille, mens man er væk', s.plage.left === l0, `${l0} ${s.plage.left}`); }
  s.plots[0].plage = 1;
  check('en ramt mark giver kun halv høst, den ene gang (V3.01)', SIM.yieldOf(s, s.plots[0], s.plots[0].readyAt) <= Math.ceil(SIM.yieldOf(s, Object.assign({}, s.plots[0], { plage: 0 }), s.plots[0].readyAt) * 0.5) + 1);
  s = mk(); r = step(s, T0, 2, 1); s.plage.left = 3000; r = step(s, r.t, 5, 1);
  check('når uret løber ud uden kur, er høsten tabt', !s.plage && s.plots[0].plage === 1 && s.plots[1].plage === 1);
  check('ingen plage før næste runde', s.plageNext > 400 * 1000);
  s = mk(); s.dyr.loebeaender = { n: 2 }; KG.PLAGE_ORDER = ['snegle']; s.plots[2].open = true; s.plots[2].crop = 'jordbaer'; s.plots[2].readyAt = T0 + 9e6; r = step(s, T0, 2, 1);
  check('løbeænder holder sneglene væk fra start', !s.plage && r.ev.some((e) => e.type === 'plage_afvaerget'));
  s = mk(); s.moenter = 99999; KG.PLAGE_ORDER = ['mus']; s.plots[3].open = true; SIM.sow(s, 3, 'korn', T0); r = step(s, T0, 2, 1);
  const b = SIM.bygStart(s, 'taarnfalk', r.t); const left3 = s.plage && s.plage.left; r = step(s, r.t, 60, 1);
  check('tårnfalkekassen under bygning sikrer kornet', b.ok !== false && s.plage && s.plage.sikret && s.plage.left === left3, JSON.stringify(b));
  const t4 = s.byg.taarnfalk.doneAt + 2000; SIM.tick(s, t4 - 1000); const e4 = SIM.tick(s, t4);
  check('når kassen er færdig, er musene væk', !s.plage && !s.plots[3].plage);
  /* v0.26: angrebene vokser med niveauet */
  const P = KG.PLAGER;
  check('styrken går fra 1 til 3 med niveauet', SIM.plageStyrke({ niveau: 4 }, P.snegle) === 1 && SIM.plageStyrke({ niveau: 7 }, P.snegle) === 2 && SIM.plageStyrke({ niveau: 30 }, P.snegle) === 3);
  s = mk(); niv(s, 10); s.dyr.loebeaender = { n: 1 }; KG.PLAGE_ORDER = ['snegle']; s.plots[2].open = true; s.plots[2].crop = 'jordbaer'; s.plots[2].readyAt = T0 + 9e6; r = step(s, T0, 2, 1);
  check('på niveau 10 er én løbeand ikke nok mod sneglene', s.plage && s.plage.id === 'snegle' && SIM.plageBehov(s, P.snegle) === 3);
  s.dyr.loebeaender.n = 3; r = step(s, r.t, 2, 1);
  check('tre løbeænder klarer det', !s.plage);
  s = mk(); niv(s, 10); s.moenter = 99999; KG.PLAGE_ORDER = ['mus']; s.plots[3].open = true; SIM.sow(s, 3, 'korn', T0); s.byg.taarnfalk = { lvl: 1, doneAt: 0 }; r = step(s, T0, 2, 1);
  check('på højt niveau skal tårnfalkekassen bygges større', s.plage && s.plage.id === 'mus' && SIM.plageBehov(s, P.mus) === 3);
  /* skimmel: afstand mellem kartoflerne hjælper */
  s = niv(done(T0), 4); s.plots.forEach((p) => { p.open = true; }); SIM.sow(s, 0, 'kartoffel', T0); SIM.sow(s, 12, 'kartoffel', T0);
  check('kartofler med afstand kan ikke smitte hinanden', SIM.plageMaal(s, P.skimmel, T0 + 1000).length === 0);
  SIM.sow(s, 1, 'kartoffel', T0);
  check('kartofler side om side smitter hinanden', SIM.plageMaal(s, P.skimmel, T0 + 1000).length === 2);
  s.plage = { id: 'skimmel', left: 9e5, tot: 9e5, maal: SIM.plageMaal(s, P.skimmel, T0 + 1000), fix: [], sikret: false, styrke: 1, tryk: {} };
  const tp = SIM.plageTryk(s, 'p', 0, T0 + 600 * 1000);
  check('fjern toppen: marken kan høstes nu, men giver mindre', tp.ok && s.plots[0].top > 0 && s.plots[0].top < 1 && SIM.plotView(s, s.plots[0], T0 + 600 * 1000).ready);
  s.plage = { id: 'skurv', left: 9e5, tot: 9e5, maal: [{ k: 't', i: 0 }], fix: [], sikret: false, styrke: 3, tryk: {} };
  check('på høje niveauer skal hvert træ have flere tryk', SIM.plageTryk(s, 't', 0, T0).mangler === 2 && SIM.plageTryk(s, 't', 0, T0).mangler === 1 && SIM.plageTryk(s, 't', 0, T0).alle === true);
  check('alle plager har tekster uden tankestreger', Object.values(KG.PLAGER).every((P) => [P.siger, P.loest, P.fakta].every((t) => t && !/[—–]| - /.test(t))));
  KG.PLAGE_ORDER = ['skimmel', 'mus', 'skurv', 'mider', 'aeblevikler', 'kaalsommerfugl', 'gulerodsflue', 'snegle', 'graaskimmel'];
  KG.PLAGER_FRA = true;
}

console.log('\n--- vejret (v0.25) ---');
{
  KG.VEJR_FRA = false;
  const step = (s, from, sek, dt) => { let t = from, ev = []; for (let i = 0; i < sek / dt; i++) { t += dt * 1000; ev = ev.concat(SIM.tick(s, t)); } return { t, ev }; };
  const mk = () => { const s = done(T0); s.plageFra = false; s.vejrNext = 1000; s.last = T0; s.plots.forEach((p) => { p.open = true; }); return s; };
  check('alle fire slags vejr findes, og hver afgrøde tåler mindst én', KG.VEJR_ORDER.length === 4 && KG.CROP_ORDER.every((c) => SIM.taalAfgroede(c).length >= 1));
  check('grønkål og hvidkål tåler frost, kartofler og tomater gør ikke', SIM.taaler('kaal', 'groenkaal', 'frost') && SIM.taaler('kaal', 'hvidkaal', 'frost') && !SIM.taaler('kartoffel', null, 'frost') && !SIM.taaler('tomat', null, 'frost'));
  check('rødkløver tåler tørke, hvidkløver gør ikke', SIM.taaler('kloever', 'roedkloever', 'hede') && !SIM.taaler('kloever', 'hvidkloever', 'hede'));
  check('hvede tåler ikke storm (lejesæd)', !SIM.taaler('korn', 'vaarhvede', 'storm'));
  const m = KG.VEJR_ORDER.map((id) => [SIM.vejrMarker(id, 0).length, SIM.vejrMarker(id, 1).length]);
  check('hvert vejr rammer omkring halvdelen af de 42 marker i et fast mønster (v0.29b)', m.every((q) => q[0] >= 14 && q[0] <= 24 && q[1] >= 14 && q[1] <= 24), JSON.stringify(m));
  check('kolonner, rækker og kryds er forskellige mønstre', SIM.vejrMarker('frost', 0).join() !== SIM.vejrMarker('regn', 0).join() && SIM.vejrMarker('storm', 0).join() !== SIM.vejrMarker('regn', 0).join());
  let s = mk(); SIM.sow(s, 0, 'kartoffel', T0); s.plots[0].lusAt = 0; let r = step(s, T0, 2, 1);
  check('et varsel kommer, mens man spiller', s.vejr && s.vejr.fase === 'varsel' && r.ev.some((e) => e.type === 'vejr_varsel'), JSON.stringify(s.vejr));
  const left = s.vejr.left; r = step(s, r.t, 20, 1);
  check('nedtællingen går, mens man spiller', Math.abs(left - s.vejr.left - 20000) < 10);
  const left2 = s.vejr.left; SIM.tick(s, r.t + 10 * 60000);
  check('er man væk, venter vejret', s.vejr && s.vejr.left === left2);
  s = mk(); SIM.sow(s, 0, 'kartoffel', T0); s.plots[0].lusAt = 0; SIM.sow(s, 1, 'kaal', T0); s.plots[1].lusAt = 0;
  SIM.vejrNu(s, 'frost', 0, 5); s.vejr.marker = [0, 1]; r = step(s, T0, 7, 1);
  check('frosten rammer efter nedtællingen', s.vejr && s.vejr.fase === 'aktiv' && r.ev.some((e) => e.type === 'vejr_rammer' && e.tab === 1 && e.ok === 1));
  check('kartofler i frost giver det halve, kål klarer sig', s.plots[0].vejr === 1 && !s.plots[1].vejr);
  check('en frossen mark er låst', SIM.vejrLaast(s, 0) && !SIM.vejrLaast(s, 5));
  const ra = s.plots[1].readyAt; r = step(s, r.t, 10, 1);
  check('afgrøderne gror ikke, mens marken er frossen', s.plots[1].readyAt - ra === 10000, s.plots[1].readyAt - ra);
  s.vejr.left = 2000; r = step(s, r.t, 3, 1);
  check('vejret går over igen, og der er ro bagefter', !s.vejr && r.ev.some((e) => e.type === 'vejr_slut') && s.vejrNext > 600000);
  const full = SIM.yieldOf(s, Object.assign({}, s.plots[0], { vejr: 0 }), s.plots[0].readyAt), half = SIM.yieldOf(s, s.plots[0], s.plots[0].readyAt);
  check('udbyttet halveres på den ramte mark', half === Math.max(1, Math.round(full / 2)) || Math.abs(half - full / 2) <= 1, `${half} af ${full}`);
  const h = SIM.harvest(s, 0, s.plots[0].readyAt + 1);
  check('ved høst nulstilles vejrskaden', h.ok && !s.plots[0].vejr);
  s = mk(); KG.SORTER.kaal.forEach(() => {}); s.valgtSort = s.valgtSort || {}; 
  const so = KG.SORT.groenkaal; SIM.sow(s, 2, 'kaal', T0); s.plots[2].sort = 'groenkaal'; s.plots[2].lusAt = 0;
  SIM.vejrNu(s, 'frost', 0, 2); s.vejr.marker = [2]; const blade0 = s.blade; r = step(s, T0, 3, 1);
  check('grønkål i frost giver ekstra, og alt klaret giver et kløverblad', s.plots[2].vejr === 2 && s.blade === blade0 + KG.VEJR_R.blad);
  s = mk(); SIM.sow(s, 3, 'korn', T0); s.plots[3].lusAt = 0; SIM.vejrNu(s, 'storm', 0, 60); s.vejr.marker = [3];
  r = step(s, T0, 50, 1); const hh = SIM.harvest(s, 3, r.t); r = step(s, r.t, 15, 1);
  check('det, der er høstet før vejret, er i sikkerhed', hh.ok && r.ev.some((e) => e.type === 'vejr_rammer' && e.tab === 0));
  s = mk(); s.tut = 0; r = step(s, T0, 5, 1);
  check('intet vejr i øvebanen', !s.vejr);
  s = mk(); s.niveau = 1; r = step(s, T0, 5, 1);
  check('intet vejr på niveau 1', !s.vejr);
  s = mk(); SIM.sow(s, 0, 'kloever', T0); SIM.vejrNu(s, 'regn', 1, 30); const g = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0);
  check('vejret gemmes og hentes igen', g.vejr && g.vejr.id === 'regn' && g.vejr.v === 1 && g.vejr.marker.length === SIM.vejrMarker('regn', 1).length && g.vejr.fase === 'varsel');
  check('alle vejrtekster er uden tankestreger', Object.values(KG.VEJR).every((V) => [V.varsel, V.rammer, V.slut, V.fakta, V.navn].every((t) => t && !/[—–]| - /.test(t))));
  KG.VEJR_FRA = true;
}

console.log(failed ? `\n${failed} FEJL af ${count}` : `\nALT GRØNT (${count} tjek)`);
process.exit(failed ? 1 : 0);
