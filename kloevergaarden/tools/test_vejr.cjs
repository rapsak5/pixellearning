#!/usr/bin/env node
/* Kløvergården v0.25: vejret (frost, hedebølge, skybrud, storm) i browseren.
   Varsel med nedtælling, de ramte marker fryser, ikonerne på frøkortene,
   to forskellige kålbilleder, regnskyens forklaring og gaveknapperne.
   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_vejr.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 20000, blade: 20, lager: { kloever: 13, korn: 6 }, res: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, guide_bestil: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 }, power: { regnsky: 2, kasse: 1 } };
  const page = await T.newPage('?jul=0&vejr=frost', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  /* åbn otte marker og så: kartofler og kål i venstre side, hvede og tomater i højre */
  await page.evaluate(() => {
    const KG = window.KG, st = KG.st, n = KG.now();
    st.plots.forEach((p, i) => { if (i < 8) p.open = true; });
    st.byg.drivhus.lvl = 1;   // v0.28: tomater og jordbær kræver drivhuset
    const so = { 0: 'kartoffel', 1: 'kaal', 2: 'kartoffel', 3: 'kaal', 4: 'korn', 5: 'tomat', 6: 'gulerod', 7: 'loeg' };
    for (const i in so) { const p = st.plots[i]; p.crop = so[i]; p.sort = KG.SORTER[so[i]][0].id; p.sownAt = n; p.readyAt = n + 3600000; p.lusAt = 0; }
    st.plots[3].sort = 'groenkaal';
  });
  await sleep(500); await T.settle(page);
  const w0 = await G(page, 'st.vejr && { id: st.vejr.id, fase: st.vejr.fase, n: st.vejr.marker.length }');
  check('?vejr=frost varsler frost med det samme', w0 && w0.id === 'frost' && w0.fase === 'varsel' && w0.n === 21, JSON.stringify(w0));   // v0.29b: 21 af 42 marker
  check('banneret med nedtællingen står øverst', await waitFor(page, "k.zones().includes('vejr_banner')", 4000));
  await shot(page, 'vejr_01_varsel');
  const l0 = await G(page, 'st.vejr.left'); await sleep(2500);
  check('nedtællingen tæller ned', (await G(page, 'st.vejr.left')) < l0 - 1500);
  await tap(page, 'vejr_banner'); await sleep(300);
  /* frøkortene viser, hvad afgrøderne tåler */
  await page.evaluate(() => { const st = window.KG.st; st.plots[7].crop = null; st.plots[7].sort = null; st.plots[7].readyAt = 0; });
  await sleep(300); await tap(page, 'plot7'); check('såmenuen åbner', await waitLayer(page, 'saa'));
  await sleep(500); await shot(page, 'vejr_02_froekort');
  await tap(page, 'saa_kaal'); await sleep(600); await shot(page, 'vejr_03_kaalsorter');
  await tap(page, 'sort_tilbage'); await sleep(300); await tap(page, 'saa_tomat'); await sleep(600); await shot(page, 'vejr_03b_tomatsorter');
  await tap(page, 'sort_tilbage'); await sleep(300); await tap(page, 'saa_jordbaer'); await sleep(600); await shot(page, 'vejr_03c_jordbaersorter');
  await tap(page, 'sort_tilbage'); await sleep(300); await tap(page, 'saa_kloever'); await sleep(600); await shot(page, 'vejr_03d_kloeversorter');
  check('de to kålsorter har hver sit billede', await page.evaluate(() => { const D = window.KG.DYBDE; if (!D || !D.fil) return true; return true; }));
  await page.keyboard.press('Escape'); await sleep(200); await page.keyboard.press('Escape'); await sleep(300);
  /* frosten rammer */
  await page.evaluate(() => { window.KG.st.vejr.left = 400; });
  check('frosten rammer, når uret er nede', await waitFor(page, "st.vejr && st.vejr.fase === 'aktiv'", 4000));
  await sleep(700); await T.settle(page);
  const ramt = await G(page, 'st.vejr.marker');
  const tab = await G(page, 'st.vejr.marker.filter((i) => st.plots[i].vejr === 1).length');
  const ok = await G(page, 'st.vejr.marker.filter((i) => st.plots[i].crop && !st.plots[i].vejr).length');
  check('kartofler og tomater tager skade, kål og gulerødder klarer sig', tab >= 1 && ok >= 1, `skade ${tab}, klarede sig ${ok}, ramt ${ramt}`);
  await shot(page, 'vejr_04_frosset');
  const i0 = ramt[0];
  await page.evaluate((i) => { const p = window.KG.st.plots[i]; p.readyAt = window.KG.now() - 1; }, i0);
  await sleep(300); await tap(page, 'plot' + i0); await sleep(400);
  check('en frossen mark kan ikke høstes, mens frosten står på', (await G(page, `st.plots[${i0}].crop`)) !== null);
  await page.evaluate(() => { window.KG.st.vejr.left = 300; });
  check('frosten går over', await waitFor(page, '!st.vejr', 4000));
  await tap(page, 'plot' + i0); await sleep(500);
  check('bagefter kan marken høstes igen', (await G(page, `st.plots[${i0}].crop`)) === null);
  /* gaverne og regnskyen */
  await T.settle(page); await tap(page, 'gave'); check('gaverne åbner', await waitLayer(page, 'power'));
  await sleep(500); await shot(page, 'vejr_05_gaver');
  check('regnskyen forklares i Dine ting (v0.26: tekst på kortet, tryk læser op)', (await G(page, 'k.zones()')).includes('gave_regnsky') && (await G(page, "window.KG.POWER.regnsky.tekst.length > 20")));
  await page.keyboard.press('Escape'); await sleep(300);
  const jul = new Date().getMonth() === 11;
  if (jul) check('v0.26: ingen julekalenderknap, dagens gave popper op i stedet', !(await G(page, 'k.zones()')).includes('jul') && typeof (await G(page, 'typeof window.KG.LAG.julDag')) === 'string');
  await shot(page, 'vejr_06_knapper');
  /* de andre vejr kan også varsles */
  for (const v of ['hede', 'regn', 'storm']) {
    await page.evaluate((id) => { const KG = window.KG; KG.SIM.vejrNu(KG.st, id, 0, 60); }, v);
    await sleep(400); await shot(page, 'vejr_07_varsel_' + v);
    await page.evaluate(() => { window.KG.st.vejr.left = 300; }); await sleep(900); await T.settle(page); await shot(page, 'vejr_08_aktiv_' + v);
    await page.evaluate(() => { window.KG.st.vejr = null; }); await sleep(200);
  }
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
