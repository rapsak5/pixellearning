#!/usr/bin/env node
/* Kløvergården V3.02 (14/12 2026): grafikken fra Gemini og ChatGPT i stedet for Claudes tegninger,
   de gamle danske husdyrracer, spinderiet med garn og Søen med dyrene.
   Tjekker: spinderiet laver garn, garn kan stå i gårdbutikken, racekortene kommer, Søens vindue åbner,
   og ingen af de nye navne tegnes som pladsholder. Tager skærmbilleder af det hele. */
'use strict';
const path = require('path');
global.window = undefined;
const ROOT = path.resolve(__dirname, '..');
/* ---------- 1. reglerne uden browser ---------- */
const KG = (global.KG = {}); global.window = undefined;
let failed = 0, count = 0;
const check = (navn, ok, info) => { count++; if (!ok) failed++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : '  ' + info)); };
['src/data/crops.js', 'src/data/gaard.js', 'src/data/areas.js'].forEach((f) => { try { require(path.join(ROOT, f)); } catch (e) { console.log('kunne ikke læse ' + f + ': ' + e.message); } });
check('spinderiet findes og laver garn af uld', KG.BYG && KG.BYG.spinderi && KG.BYG.spinderi.opskrift[0].ind.uld === 2 && KG.BYG.spinderi.opskrift[0].ud.garn === 1);
check('spinderiet er et hus med plads i Skovkanten', KG.HUSE.indexOf('spinderi') >= 0 && KG.BYG_PLADS.spinderi && KG.BYG_PLADS.spinderi[0] === 'skovkanten');
check('garn kan stå i gårdbutikken', KG.BUTIK_VARER.indexOf('garn') >= 0 && !!KG.CROPS.garn);
check('spinderiet låses op på niveau 8', (KG.NIVEAU[8].byg || []).indexOf('spinderi') >= 0);
check('racerne står i dyrenes tekster', ['Dansk landhøns', 'Jysk kvæg', 'Dansk landfår', 'Mangalitsa'].every((r, i) => KG.DYR[['hoens', 'koeer', 'faar', 'grise'][i]].siger.indexOf(r) === 0));

/* ---------- 2. i browseren ---------- */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { tap, waitScr, shot, sleep } = T;
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 3, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lagerV12: 1, lager: { korn: 30, uld: 8, honning: 4 }, ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true },
    kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_saa: 1 }, m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 160000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1 };
  const page = await T.newPage('?jul=0', { save, vp: { width: 844, height: 390 } });
  await shot(page, 'v302_forside');
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const KG = window.KG, st = KG.st; window.KG_PLAGER = false; KG.tip = () => {}; KG.G.tips = []; KG.G.tipNu = null;
    st.byg.spinderi.lvl = 1; st.byg.gaardbutik.lvl = 1; st.byg.mejeri.lvl = 1;
    ['hoens', 'koeer', 'faar', 'grise'].forEach((d) => { if (st.dyr[d]) st.dyr[d].n = 2; });
    KG.save(); });
  /* spinderiet laver garn */
  const r = await page.evaluate(() => { const KG = window.KG, st = KG.st, SIM = KG.SIM, n = Date.now(); const a = SIM.prodStart(st, 'spinderi', 0, n, 1); return { a, uld: SIM.har(st, 'uld') }; });
  check('spinderiet starter med uld', r.a && r.a.ok, JSON.stringify(r));
  const g = await page.evaluate(() => { const KG = window.KG, st = KG.st, SIM = KG.SIM; const n = Date.now() + 7 * 3600e3; const h = SIM.prodHent(st, 'spinderi', n); return { h, garn: SIM.har(st, 'garn') }; });
  check('garnet kan hentes', g.garn >= 1, JSON.stringify(g));
  const b = await page.evaluate(() => { const KG = window.KG, st = KG.st, SIM = KG.SIM; return SIM.butikStil(st, 0, 'garn', 1, Date.now()); });
  check('garn kan stilles på hylden', b && b.ok, JSON.stringify(b));
  /* racekortet kommer med det første dyr */
  const k = await page.evaluate(() => { const KG = window.KG; KG.trigger('dyr_grise'); return KG.cardQueue.indexOf('mangalitsa') >= 0; });
  check('racekortet om Mangalitsa kommer i køen', k);
  await page.evaluate(() => { window.KG.cardQueue.length = 0; });
  const LIST = await page.evaluate(() => window.KG.G.LIST || ['marken', 'frugthaven', 'skovkanten', 'gaarden']);
  for (const o of ['gaarden', 'skovkanten', 'marken', 'frugthaven']) {
    await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf(o)); await sleep(2200); await shot(page, 'v302_' + o);
  }
  /* Søen */
  await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('gaarden')); await sleep(1800);
  const soe = await page.evaluate(() => { window.KG.open(window.KG.LAG.soeen()); return window.KG.top() && window.KG.top().name; });
  await sleep(1200); await shot(page, 'v302_soeen');
  check('Søens vindue åbner', soe === 'soeen');
  const dyr = await page.evaluate(() => window.__kg.zones().filter((z) => /^soe_/.test(z)).length);
  check('alle fem dyr i Søen kan trykkes på', dyr === 5, dyr);
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });
  /* lag med knapper, kort og mærker */
  const vis = async (navn, js) => { await page.evaluate(js); await sleep(1000); await shot(page, 'v302_' + navn); await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); }); await sleep(300); };
  await vis('lade', 'window.KG.open(window.KG.LAG.lade())');
  await vis('spinderi', "window.KG.open(window.KG.LAG.byg('spinderi'))");
  await vis('butik', 'window.KG.open(window.KG.LAG.gaardbutik())');
  await vis('kort', "window.KG.open(window.KG.LAG.kort(window.KG.CARDS.find((c) => c.id === 'mangalitsa')))");
  if (await page.evaluate(() => !!window.KG.LAG.bestil)) await vis('bestil', 'window.KG.open(window.KG.LAG.bestil())');
  if (await page.evaluate(() => !!window.KG.LAG.oemaerke)) await vis('oemaerke', 'window.KG.open(window.KG.LAG.oemaerke())');
  if (await page.evaluate(() => !!window.KG.LAG.materialer)) await vis('materialer', 'window.KG.open(window.KG.LAG.materialer())');
  /* pladsholdere: ingen af de nye navne må tegnes som pladsholder */
  const ph = await page.evaluate(() => Object.keys(window.KG.DYBDE.pladsholder));
  check('ingen pladsholdere', ph.length === 0, ph.join(' '));
  const err = T.errors.filter((e) => !/icon-192|favicon/.test(e));
  check('ingen fejl i konsollen', err.length === 0, err.slice(0, 3).join(' | '));
  const info = await T.finish();
  console.log(`\n${count - failed + info.count - info.failed} ok, ${failed + info.failed} fejl`);
  process.exit(failed + info.failed ? 1 : 0);
})();
