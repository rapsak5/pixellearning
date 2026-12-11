#!/usr/bin/env node
/* Kløvergården v0.26: indstillinger, Frugthaven (gammelt, sygt og dødt træ), plager der vokser med niveauet,
   Dine ting og dagens julegave. Tager skærmbilleder af hvert panel.
   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_v026.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const now = Date.now(), H = 3600e3;
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 9000, blade: 20, lager: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: {}, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1,
    trees: [{ sort: 'aeble', plantet: now - 9 * H, readyAt: now + H, gen: 20 }, { sort: 'aeble2', plantet: now - 9 * H, readyAt: now + H, gen: 3, syg: true }, { sort: 'aeble', plantet: now - 9 * H, readyAt: now - H, gen: 5, doed: true }] };
  const page = await T.newPage('?jul=0&grafik=1', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page); await page.evaluate(() => { window.KG_PLAGER = false; });
  /* indstillinger */
  await tap(page, 'indstillinger'); check('tandhjulet åbner indstillinger', await waitLayer(page, 'indstillinger'));
  check('fuld skærm og genindlæs findes', await G(page, "k.zones().includes('fuldskaerm') && k.zones().includes('genindlaes')"));
  await sleep(300); await shot(page, 'v026_01_indstillinger'); await tap(page, 'fortsaet');
  /* Frugthaven */
  await page.evaluate(() => window.KG.G.flyTo(1, 1)); await sleep(1500);
  await shot(page, 'v026_02_frugthaven');
  await page.evaluate(() => window.KG.G.tapTree(0)); check('et gammelt træ kan fældes', await waitLayer(page, 'traeinfo') && await G(page, "k.zones().includes('faeld')"));
  await sleep(300); await shot(page, 'v026_03_gammelt_trae'); await tap(page, 'luk');
  await page.evaluate(() => window.KG.G.tapTree(1)); await waitLayer(page, 'traeinfo');
  check('et sygt træ kan beskæres', await G(page, "k.zones().includes('beskaer')"));
  await sleep(300); await shot(page, 'v026_04_sygt_trae');
  await tap(page, 'beskaer'); check('beskæring gør træet raskt', await G(page, '!st.trees[1].syg && st.moenter === 9000 - window.KG.REGLER.kraeft.beskaer'));
  await page.evaluate(() => window.KG.G.tapTree(2)); await waitLayer(page, 'traeinfo');
  await sleep(300); await shot(page, 'v026_05_doedt_trae');
  await tap(page, 'faeld'); check('det døde træ fældes, og pladsen er fri', await G(page, '!st.trees[2].sort'));
  /* plage, der vokser med niveauet: snegle på niveau 14 kræver 3 løbeænder */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; st.plots[0].crop = 'jordbaer'; st.plots[0].sownAt = Date.now(); st.plots[0].readyAt = Date.now() + 3600e3; st.dyr.loebeaender.n = 1;
    st.plage = { id: 'snegle', left: 9e5, tot: 9e5, maal: [{ k: 'p', i: 0 }], fix: [], sikret: false, styrke: 3, tryk: {} }; KG.open(KG.LAG.plage()); });
  check('plagens panel viser, hvad der skal til', await waitLayer(page, 'plage') && await G(page, "k.zones().includes('plage_kur')"));
  await sleep(300); await shot(page, 'v026_06_plage_snegle');
  await tap(page, 'luk');
  await page.evaluate(() => { const KG = window.KG, st = KG.st; st.plots[1].crop = 'kartoffel'; st.plots[1].sownAt = Date.now(); st.plots[1].readyAt = Date.now() + 3600e3;
    st.plage = { id: 'skimmel', left: 9e5, tot: 9e5, maal: [{ k: 'p', i: 1 }], fix: [], sikret: false, styrke: 1, tryk: {} }; KG.open(KG.LAG.plage()); });
  await waitLayer(page, 'plage'); await sleep(300); await shot(page, 'v026_07_plage_skimmel'); await tap(page, 'luk');
  await page.evaluate(() => { window.KG.st.plage = null; });
  /* Dine ting */
  await page.evaluate(() => { window.KG.st.power = { regnsky: 2, mariehoens: 1 }; });
  await tap(page, 'gave'); check('Dine ting åbner med forklaring', await waitLayer(page, 'power') && await G(page, "k.zones().includes('brug_mariehoens') && k.zones().includes('koeb_kasse')"));
  await sleep(300); await shot(page, 'v026_08_dine_ting'); await tap(page, 'luk');
  /* dagens julegave (kun i december) */
  if (new Date().getMonth() === 11) {
    await page.evaluate(() => window.KG.open(window.KG.LAG.julDag())); await waitLayer(page, 'juldag');
    await tap(page, 'jul_aabn'); await sleep(400); await shot(page, 'v026_09_julegave');
    check('dagens låge er åbnet', await G(page, `st.jul.aabnet.includes(${new Date().getDate()})`));
  }
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
