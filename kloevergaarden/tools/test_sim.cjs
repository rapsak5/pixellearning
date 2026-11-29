#!/usr/bin/env node
/* Kløvergården: test af reglerne uden browser.
   1. Enhedstest på sædskifte, kløver, kompost, blomster, bladlus, tid og gem.
   2. En robot spoler en uge frem med tre slags spillere (flittig, doven, glemsom)
      og skriver økonomien ud, og hvornår hvert område kan købes.

   Kør:  node tools/test_sim.cjs          (VERBOSE=1 viser dag for dag)
*/
const path = require('path');
const SRC = path.resolve(__dirname, '..', 'src');
for (const f of ['data/crops.js', 'data/areas.js', 'data/shop.js', 'state.js', 'sim/time.js', 'sim/rules.js', 'sim/events.js']) require(path.join(SRC, f));
const KG = globalThis.KG, SIM = KG.SIM, R = KG.REGLER, C = KG.CROPS;
let failed = 0, count = 0;
const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const T0 = Date.UTC(2026, 10, 30, 6, 0, 0);
const MIN = 60000, HOUR = 3600000, DAY = 24 * HOUR;
const done = (now) => { const s = KG.STATE.fresh(now); s.tut = KG.STATE.TUT_DONE; s.figur = true; s.navn = 'Alma'; return s; };
/* så og høst med det samme (uden bladlus, så regnestykkerne er rene) */
const grow = (s, plot, crop, now) => { const r = SIM.sow(s, plot, crop, now); s.plots[plot].lusAt = 0; const h = SIM.harvest(s, plot, s.plots[plot].readyAt); return { sow: r, h, t: now + SIM.dur(s, crop) }; };

console.log('--- regler ---');
{
  const s = done(T0);
  check('ny gård: 20 mønter, 0 kløverblade, fire marker', s.moenter === 20 && s.blade === 0 && s.plots.length === 4);
  check('væksttider: kløver 1 min, hvede 3, kartofler 5, kål 8', C.kloever.tid === 60 && C.korn.tid === 180 && C.kartoffel.tid === 300 && C.kaal.tid === 480);
  let r = SIM.sow(s, 0, 'kloever', T0);
  check('så kløver koster frøprisen', r.ok && s.moenter === 20 - C.kloever.froe);
  check('en mark kan ikke sås to gange', SIM.sow(s, 0, 'korn', T0).why === 'optaget');
  check('høst før tid går ikke', SIM.harvest(s, 0, T0 + 59000).why === 'vokser');
  let v = SIM.plotView(s, s.plots[0], T0 + 30000);
  check('halvvejs: 30 sekunder tilbage, ikke klar', !v.ready && v.left === 30000 && v.stage === 2);
  check('uret skriver 0:30 og 2:40', SIM.clock(30000) === '0:30' && SIM.clock(160000) === '2:40');
  const h = SIM.harvest(s, 0, T0 + MIN);
  check('høsten ligger klar, til man trykker, og havner på lageret', h.ok && s.lager.kloever === C.kloever.udbytte);
  check('kløver løfter jorden', near(s.plots[0].soil, R.jordStart + R.kloeverJord), s.plots[0].soil.toFixed(2));
  r = SIM.sow(s, 0, 'korn', T0 + MIN); s.plots[0].lusAt = 0;
  check('hvede efter kløver får bonus', r.bonus === true && !r.traet);
  const h2 = SIM.harvest(s, 0, T0 + 4 * MIN);
  check('kløver giver 25 % ekstra høst på næste afgrøde', h2.n === Math.round(C.korn.udbytte * 1.25), `${h2.n} mod ${C.korn.udbytte}`);
  const before = s.plots[0].soil;
  r = SIM.sow(s, 0, 'korn', T0 + 4 * MIN); s.plots[0].lusAt = 0;
  check('samme afgrøde igen trækker jorden ned', r.same && near(s.plots[0].soil, before - R.samme), `${before.toFixed(2)} til ${s.plots[0].soil.toFixed(2)}`);
  check('jorden er træt (under 0,4)', r.traet && s.plots[0].soil < R.traet);
  check('bonussen fra kløver bruges kun én gang', r.bonus === false);
  const h3 = SIM.harvest(s, 0, T0 + 7 * MIN);
  check('træt jord halverer høsten', h3.n === Math.round(C.korn.udbytte * 0.5), `${h3.n}`);
  const val = SIM.stockValue(s), m0 = s.moenter;
  const sold = SIM.sell(s);
  check('salg i gårdbutikken giver mønter og tømmer lageret', sold.moenter === val && s.moenter === m0 + val && SIM.stockCount(s) === 0, `${val} mønter`);
}
{
  const s = done(T0); s.moenter = 500;
  const g1 = grow(s, 1, 'kartoffel', T0), soil1 = s.plots[1].soil;
  const g2 = grow(s, 1, 'kaal', g1.t);
  check('skift mellem afgrøder tærer kun lidt', near(soil1, R.jordStart - R.skifte) && near(s.plots[1].soil, R.jordStart - 2 * R.skifte) && !g2.sow.same);
  const g3 = grow(s, 1, 'kloever', g2.t); const g4 = grow(s, 1, 'kloever', g3.t);
  check('kløver efter kløver straffes ikke', near(s.plots[1].soil, Math.min(1, R.jordStart - 2 * R.skifte + 2 * R.kloeverJord)) && !g4.sow.same);
  check('jorden kan ikke komme over 1 eller under bunden', (() => { const t = done(T0); t.moenter = 9999; let now = T0; for (let i = 0; i < 8; i++) now = grow(t, 0, 'kloever', now).t; const top = t.plots[0].soil; for (let i = 0; i < 8; i++) now = grow(t, 0, 'kaal', now).t; return top === 1 && near(t.plots[0].soil, R.jordMin); })());
}
{
  const s = done(T0); s.moenter = 500;
  check('kompost kræver en kompostbunke', SIM.compost(s, 0).ok === false);
  check('køb af kompostbunke', SIM.buy(s, 'kompost').ok && s.moenter === 500 - KG.ITEM.kompost.pris.moenter && s.kompost === 1);
  check('samme ting kan ikke købes to gange', SIM.buy(s, 'kompost').why === 'ejer');
  s.plots[0].soil = 0.2;
  check('kompost løfter jorden', SIM.compost(s, 0).ok && near(s.plots[0].soil, 0.2 + R.kompostJord) && s.kompost === 0);
  let now = T0; for (let i = 0; i < R.kompostHver; i++) now = grow(s, 1, 'kloever', now).t;
  check(`hver ${R.kompostHver}. høst giver en skovlfuld kompost`, s.kompost === 1);
  check('ting kan ikke købes uden råd', (() => { const t = done(T0); return SIM.buy(t, 'bistade').why === 'raad' && t.moenter === 20; })());
  check('butikken har kun priser i mønter og kløverblade', KG.SHOP.every((i) => Object.keys(i.pris).every((k) => k === 'moenter' || k === 'blade')));
  check('ingen kunstgødning eller sprøjtemidler i butikken', !KG.SHOP.some((i) => /gødning|sprøjt|gift/i.test(i.navn + i.tekst)));
}
{
  const s = done(T0); s.moenter = 100;
  check('den ekstra stribe er låst, til den er købt', SIM.sowStrip(s, 1, T0).why === 'laast');
  const r = SIM.sowStrip(s, 0, T0);
  check('blomsterstriben tæller m² blomster', r.ok && s.m2 === R.stribeM2 && s.moenter === 100 - C.blomst.froe);
  check('ingen kløverblade før blomstring', SIM.stripBlade(s, s.strips[0], T0 + MIN) === 0 && !SIM.blomsterNaer(s, 2, T0 + MIN));
  const b0 = T0 + 2 * MIN;
  check('første kløverblad når striben springer ud', SIM.stripBlade(s, s.strips[0], b0) === 1);
  check('blomster inden for to felter: de forreste marker ja, de bageste nej', SIM.blomsterNaer(s, 2, b0) && SIM.blomsterNaer(s, 3, b0) && !SIM.blomsterNaer(s, 0, b0) && !SIM.blomsterNaer(s, 1, b0));
  check('blomster halverer risikoen for bladlus', near(SIM.lusRisiko(s, 2, b0), R.lusRisiko / 2) && near(SIM.lusRisiko(s, 0, b0), R.lusRisiko));
  check('tryk giver kløverbladet', SIM.claimStrip(s, 0, b0).n === 1 && s.blade === 1 && SIM.stripBlade(s, s.strips[0], b0) === 0);
  check(`højst ${R.bladMax} kløverblade venter`, SIM.stripBlade(s, s.strips[0], b0 + 50 * MIN) === R.bladMax);
  SIM.tick(s, b0 + 61 * MIN);
  check('en vissen stribe med kløverblade bliver stående', s.strips[0].endAt > 0);
  SIM.claimStrip(s, 0, b0 + 61 * MIN); SIM.tick(s, b0 + 62 * MIN);
  check('striben visner efter en time og kan sås igen', s.strips[0].endAt === 0 && SIM.sowStrip(s, 0, b0 + 62 * MIN).ok);
}
{
  /* bladlus med fast frø: samme frø giver samme forløb */
  const run = (seed, flowers) => { const s = done(T0); s.seed = seed; s.moenter = 1e6; let now = T0, lus = 0;
    if (flowers) { SIM.buy(s, 'stribe2'); }
    for (let i = 0; i < 400; i++) { if (flowers) for (const k of [0, 1]) { SIM.claimStrip(s, k, now); SIM.tick(s, now); if (!s.strips[k].endAt) SIM.sowStrip(s, k, now - 3 * MIN); }
      SIM.sow(s, i % 4, i % 2 ? 'korn' : 'kartoffel', now); if (s.plots[i % 4].lusAt) lus++; now = s.plots[i % 4].readyAt; s.plots[i % 4].sick = false; SIM.harvest(s, i % 4, now); }
    return lus; };
  const a = run(42, false), b = run(42, false), c = run(42, true);
  check('samme frø giver samme bladlus', a === b, `${a} af 400`);
  check('bladlus rammer omkring hver fjerde såning uden blomster', a > 400 * R.lusRisiko * 0.7 && a < 400 * R.lusRisiko * 1.3, `${a}`);
  check('med blomster ved alle marker er det cirka det halve', c > a * 0.3 && c < a * 0.7, `${c}`);
  const s = done(T0); s.moenter = 100; s.plots[2].crop = 'korn'; s.plots[2].sownAt = T0; s.plots[2].readyAt = T0 + 3 * MIN; s.plots[2].lusAt = T0 + MIN;
  const ev = SIM.tick(s, T0 + 90000);
  check('bladlus dukker op undervejs', s.plots[2].sick && ev.some((e) => e.type === 'lus'));
  check('uden blomster kommer mariehønsene ikke', SIM.cure(s, 2, T0 + 90000).why === 'blomster');
  check('bladlus halverer høsten', SIM.yieldOf(s, s.plots[2]) === Math.round(C.korn.udbytte / 2));
  SIM.sowStrip(s, 0, T0 - 5 * MIN);
  check('mariehøns fra blomsterstriben spiser bladlusene', SIM.cure(s, 2, T0 + 90000).ok && !s.plots[2].sick && SIM.yieldOf(s, s.plots[2]) === C.korn.udbytte);
  check('kløver får ikke bladlus', (() => { const t = done(T0); t.moenter = 1e5; let n = 0; for (let i = 0; i < 100; i++) { SIM.sow(t, 0, 'kloever', T0); if (t.plots[0].lusAt) n++; SIM.harvest(t, 0, T0 + MIN); } return n === 0; })());
}
{
  /* tid */
  const s = done(T0); s.moenter = 100;
  SIM.sow(s, 0, 'kaal', T0); s.plots[0].lusAt = 0; SIM.sowStrip(s, 0, T0);
  SIM.tick(s, T0 + 3 * DAY);
  check('efter tre dage væk ligger høsten stadig klar', SIM.plotView(s, s.plots[0], T0 + 3 * DAY).ready);
  check('højst 8 timers produktion venter', s.strips[0].endAt > 0 && SIM.stripBlade(s, s.strips[0], T0 + 3 * DAY) === R.bladMax && s.plots[0].readyAt === T0 + 8 * MIN + (3 * DAY - 8 * HOUR));
  const t = done(T0); t.moenter = 100; SIM.sow(t, 0, 'korn', T0); t.plots[0].lusAt = 0; SIM.tick(t, T0 + MIN);
  SIM.tick(t, T0 - HOUR);
  check('stilles uret tilbage, går væksten ikke tabt', SIM.plotView(t, t.plots[0], T0 - HOUR).left === 2 * MIN);
  const u = KG.STATE.fresh(T0);
  check('i øvebanen bruges sekunder', SIM.dur(u, 'kloever') === C.kloever.oeve * 1000 && SIM.dur(s, 'kloever') === 60000);
  u.moenter = 0;
  check('i øvebanen giver Otto frø, hvis pungen er tom', SIM.sow(u, 0, 'korn', T0).ok && u.moenter === 0);
  check('uden for øvebanen kræver frø mønter', (() => { const w = done(T0); w.moenter = 1; return SIM.sow(w, 0, 'korn', T0).why === 'raad'; })());
}
{
  /* områder */
  const s = done(T0);
  check('Frugthaven kan ikke købes uden råd', SIM.buyArea(s, 'frugthaven').why === 'raad');
  s.moenter = 99999; s.blade = 999;
  check('Frugthaven koster både mønter og kløverblade', SIM.buyArea(s, 'frugthaven').ok && s.moenter === 99999 - KG.AREA.frugthaven.pris.moenter && s.blade === 999 - KG.AREA.frugthaven.pris.blade);
  check('søen ligger i tåge og kan ikke købes endnu', SIM.buyArea(s, 'soeen').why === 'senere' && KG.AREA.soeen.pris.moenter === 2500);
  check('Marken er åben fra start', KG.STATE.fresh(T0).omraader.marken === true);
}
{
  /* gem */
  const s = done(T0); s.moenter = 321; s.blade = 7; s.lager.korn = 3; SIM.sow(s, 1, 'kaal', T0); s.kort.kloever = 1; s.ejer.push('kompost');
  const back = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0 + 1000);
  check('gem og hent giver samme gård', JSON.stringify(back) === JSON.stringify(s));
  const old = KG.STATE.migrate({ v: 1, name: 'Karl', farm: 'Engen', coins: 77, clover: 4, stock: { korn: 2, ukendt: 9 }, plots: [{ crop: 'korn', t0: T0, t1: T0 + 180000, soil: 0.7, prev: 'kloever' }], owned: ['kompost', 'findes_ikke'], areas: { frugthaven: true }, cards: { kloever: true }, tutorial: true, m2: 16 }, T0);
  check('gammelt gem (version 1) flyttes med', old.v === 2 && old.navn === 'Karl' && old.gaard === 'Engen' && old.moenter === 77 && old.blade === 4 && old.lager.korn === 2 && !old.lager.ukendt && old.plots[0].crop === 'korn' && old.plots[0].last === 'kloever' && old.plots.length === 4 && old.ejer.join() === 'kompost' && old.omraader.frugthaven && old.kort.kloever === 1 && old.tut === KG.STATE.TUT_DONE && old.m2 === 16);
  const junk = KG.STATE.migrate({ v: 2, moenter: 'abc', blade: -5, plots: 'x', lager: null, tut: 3 }, T0);
  check('ødelagt gem giver en gyldig gård', junk.moenter === R.startMoenter && junk.blade === 0 && junk.plots.length === 4 && junk.tut === 0);
  check('gem fra en nyere udgave starter forfra', KG.STATE.migrate({ v: 99, moenter: 5 }, T0).moenter === R.startMoenter);
}
{
  /* ingen tankestreger i tekster */
  const texts = []; const walk = (o) => { if (typeof o === 'string') texts.push(o); else if (o && typeof o === 'object') Object.values(o).forEach(walk); };
  walk(KG.CROPS); walk(KG.AREAS); walk(KG.SHOP);
  check('ingen tankestreger i tabellernes tekster', !texts.some((t) => /[—–]| - /.test(t)), `${texts.length} tekster`);
}

/* ============================================================
   Robotten: en uge med tre slags spillere
   ============================================================ */
console.log('\n--- en uge på gården ---');
const PLAYERS = {
  flittig: { besoeg: [7.5, 12.5, 16.5, 19.5], minutter: 10, note: 'fire besøg a 10 min. Sædskifte med kløver, blomster, kompost, sælger alt' },
  doven:   { besoeg: [17], minutter: 5, note: 'ét besøg a 5 min. Sår det dyreste, kløver når jorden er træt' },
  glemsom: { besoeg: [8, 18], minutter: 5, note: 'to besøg a 5 min. Sår altid det samme, ingen kløver, ingen blomster' }
};
function play(kind, days, seed) {
  const P = PLAYERS[kind], s = done(T0); s.seed = seed;
  const log = { areas: {}, items: {}, perDay: [], lus: 0, reddet: 0, halve: 0 };
  const bestAfford = (plot, list) => { let best = null; for (const id of list) if (s.moenter >= C[id].froe) best = id; return best; };
  const ROT = ['korn', 'kartoffel', 'kaal'];
  function act(now, lastMinutes) {
    SIM.tick(s, now);
    for (const p of s.plots) {
      if (p.crop && p.sick && kind !== 'glemsom' && SIM.cure(s, p.id, now).ok) log.reddet++;
      if (p.crop && now >= p.readyAt) { const h = SIM.harvest(s, p.id, now); if (h.sick) log.lus++; if (h.traet) log.halve++; }
    }
    for (const t of s.strips) SIM.claimStrip(s, t.id, now);
    SIM.sell(s);
    if (kind === 'flittig') {
      for (const id of ['kompost', 'stribe2']) if (!SIM.has(s, id) && SIM.buy(s, id).ok) log.items[id] = now;
      for (const a of ['frugthaven', 'skovkanten']) if (!s.omraader[a] && SIM.buyArea(s, a).ok) log.areas[a] = now;
      if (s.omraader.skovkanten) for (const id of ['bistade', 'regntoej', 'biavler']) if (!SIM.has(s, id) && SIM.buy(s, id).ok) log.items[id] = now;
      for (const t of s.strips) if (SIM.stripOpen(s, t.id) && !t.endAt) SIM.sowStrip(s, t.id, now);
      for (const p of s.plots) if (p.soil < 0.45 && s.kompost > 0) SIM.compost(s, p.id);
    }
    for (const p of s.plots) {
      if (p.crop) continue;
      let crop;
      if (kind === 'flittig') {
        /* kløver hver tredje gang eller når jorden er lav. Ellers det dyreste, der ikke stod der sidst. Kål lige før man går */
        if (p.soil < 0.5 || (!p.boost && p.last !== 'kloever')) crop = 'kloever';
        else { const list = ROT.filter((c) => c !== p.lastMain); crop = lastMinutes ? bestAfford(p, list) : bestAfford(p, list.filter((c) => C[c].tid <= 300)) || bestAfford(p, list); }
        if (!crop) crop = 'kloever';
        if (crop !== 'kloever') p.lastMain = crop;
      } else if (kind === 'doven') {
        crop = p.soil < R.traet + 0.05 ? 'kloever' : bestAfford(p, ROT.filter((c) => c !== p.last)) || 'kloever';
      } else {
        crop = bestAfford(p, ['korn', 'kartoffel', 'kaal']) || 'kloever';
        if (p.last && p.last !== 'kloever' && s.moenter >= C[p.last].froe) crop = p.last;      // altid det samme
      }
      SIM.sow(s, p.id, crop, now);
    }
  }
  for (let d = 0; d < days; d++) {
    for (const h of P.besoeg) {
      const start = T0 - 6 * HOUR + d * DAY + h * HOUR, end = start + P.minutter * MIN;
      for (let t = start; t <= end; t += 5000) act(t, end - t < 60000);
    }
    log.perDay.push({ dag: d + 1, moenter: s.moenter, blade: s.blade, tjent: s.stat.tjent, hoest: s.stat.hoest, m2: s.m2 });
  }
  for (const p of s.plots) delete p.lastMain;
  log.s = s; return log;
}
const fmtT = (t) => { if (!t) return 'ikke i løbet af ugen'; const h = (t - (T0 - 6 * HOUR)) / HOUR; return `dag ${Math.floor(h / 24) + 1} kl. ${String(Math.floor(h % 24)).padStart(2, '0')}:${String(Math.floor((h * 60) % 60)).padStart(2, '0')}`; };
const res = {};
for (const kind of Object.keys(PLAYERS)) {
  const r = res[kind] = play(kind, 7, 20261130);
  console.log(`\n${kind.toUpperCase()}: ${PLAYERS[kind].note}`);
  if (process.env.VERBOSE) for (const d of r.perDay) console.log(`   dag ${d.dag}: ${String(d.moenter).padStart(6)} mønter på hånden, ${String(d.blade).padStart(3)} kløverblade, tjent i alt ${String(d.tjent).padStart(6)}, ${d.hoest} høster, ${d.m2} m² blomster`);
  const d1 = r.perDay[0], d7 = r.perDay[6];
  console.log(`   dag 1: tjent ${d1.tjent} mønter, ${d1.blade} kløverblade. Dag 7: tjent i alt ${d7.tjent}, ${d7.moenter} på hånden, ${d7.blade} kløverblade, ${d7.m2} m² blomster`);
  console.log(`   høster ${d7.hoest}, heraf ${r.halve} på træt jord, ${r.lus} med bladlus, ${r.reddet} reddet af mariehøns`);
  /* hvornår er der råd? (den flittige køber selv. For de andre regnes det ud fra, hvad de har tjent og samlet) */
  for (const a of ['frugthaven', 'skovkanten']) {
    let when = r.areas[a] ? fmtT(r.areas[a]) : null;
    if (!when) { const pr = KG.AREA[a].pris; const hit = r.perDay.find((d) => d.moenter >= pr.moenter && d.blade >= (pr.blade || 0)); when = hit ? `har råd efter dag ${hit.dag}` : 'ikke i løbet af ugen'; }
    console.log(`   ${KG.AREA[a].navn}: ${when}`);
  }
  if (Object.keys(r.items).length) console.log('   købt: ' + Object.entries(r.items).map(([k, t]) => `${k} (${fmtT(t)})`).join(', '));
}
console.log('');
const dayOf = (t) => t ? (t - (T0 - 6 * HOUR)) / DAY : 99;
const fh = dayOf(res.flittig.areas.frugthaven), sk = dayOf(res.flittig.areas.skovkanten);
check('den flittige kan købe Frugthaven efter en til to dages spil', fh >= 0.5 && fh <= 2, `efter ${fh.toFixed(2)} døgn`);
check('Skovkanten kommer senere på ugen for den flittige', sk > fh + 1 && sk <= 7, `efter ${sk.toFixed(2)} døgn`);
check('sædskifte betaler sig: flittig og doven tjener mere pr. minut på gården end den glemsomme', (() => { const per = (k) => res[k].perDay[6].tjent / (PLAYERS[k].besoeg.length * PLAYERS[k].minutter * 7); console.log(`     mønter pr. minut på gården: flittig ${per('flittig').toFixed(1)}, doven ${per('doven').toFixed(1)}, glemsom ${per('glemsom').toFixed(1)}`); return per('flittig') > per('glemsom') && per('doven') > per('glemsom'); })());
check('den glemsomme høster mest på træt jord', res.glemsom.halve > res.flittig.halve && res.glemsom.halve > res.glemsom.perDay[6].hoest * 0.5, `${res.glemsom.halve} af ${res.glemsom.perDay[6].hoest}`);
check('ingen spiller går i minus eller i stå', Object.values(res).every((r) => r.s.moenter >= 0 && r.s.blade >= 0 && r.perDay[6].hoest > r.perDay[5].hoest));
check('tilstanden kan stadig gemmes efter en uge', Object.values(res).every((r) => JSON.stringify(KG.STATE.migrate(JSON.parse(JSON.stringify(r.s)), r.s.last)) === JSON.stringify(r.s)));

console.log(failed ? `\n${failed} FEJL af ${count}` : `\nALT GRØNT (${count} tjek)`);
process.exit(failed ? 1 : 0);
