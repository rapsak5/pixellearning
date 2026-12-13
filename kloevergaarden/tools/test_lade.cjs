#!/usr/bin/env node
/* Kløvergården v0.14: laden med tre kasser (så, foder, sælg) og bestillinger med bjælker.
   Træk, hold for at tage flere, tryk på en kasse, sælg fra salgskassen, bjælkerne fyldes.
   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_lade.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, waitFor, G, shot, sleep, toClient } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 700, blade: 20, lager: { kloever: 13, korn: 6, kartofler: 3 }, res: { kloever: { saa: 2 } }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true }, kort: {}, sete: {}, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 } };
  const page = await T.newPage('?jul=0', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const st = window.KG.st; st.lager = { kloever: 13, korn: 6, kartoffel: 3 }; st.res = { kloever: { saa: 2 } }; });
  await sleep(800); await T.settle(page); await waitFor(page, "k.zones().includes('laden')", 8000);
  await tap(page, 'laden'); check('laden åbner fra knappen nederst', await waitLayer(page, 'lade'));
  await sleep(400); await shot(page, 'lade_01_alle');
  check('hver vare er ét stort kort, man trykker på', (await G(page, 'k.zones()')).filter((z) => /^vare_/.test(z)).length === 3);
  await tap(page, 'vare_kloever'); await sleep(500); await shot(page, 'lade_02_kloever');
  check('kløver deles i så og sælg', await waitFor(page, "k.zones().includes('boks_saa') && k.zones().includes('boks_saelg')", 2000));
  /* hold fingeren stille på mønten, så tager man flere, og træk dem over i frøposen */
  const a = await page.evaluate(() => window.__kg.pt('boks_saelg')), b = await page.evaluate(() => window.__kg.pt('boks_saa'));
  const A = await toClient(page, a[0], a[1] - 120), B = await toClient(page, b[0], b[1]);
  await page.touchscreen.touchStart(A.x, A.y); await sleep(1300);
  for (let i = 1; i <= 8; i++) { await page.touchscreen.touchMove(A.x + (B.x - A.x) * i / 16, A.y + (B.y - A.y) * i / 16); await sleep(20); }
  await shot(page, 'lade_03_traek_flere');
  for (let i = 9; i <= 16; i++) { await page.touchscreen.touchMove(A.x + (B.x - A.x) * i / 16, A.y + (B.y - A.y) * i / 16); await sleep(20); }
  await page.touchscreen.touchEnd(); await sleep(700);
  const saa = await G(page, 'st.res.kloever.saa');
  check('holder man stille, bærer fingeren flere stykker på én gang', saa >= 5, 'gemt til såning: ' + saa);
  await shot(page, 'lade_04_landet');
  /* slip uden for en kasse: stykket flyver tilbage, og intet ændres */
  { const P = await toClient(page, a[0], a[1] - 120), Q = await toClient(page, a[0], 60);
    await page.touchscreen.touchStart(P.x, P.y); await sleep(30);
    for (let i = 1; i <= 8; i++) { await page.touchscreen.touchMove(P.x, P.y + (Q.y - P.y) * i / 8); await sleep(16); }
    await page.touchscreen.touchEnd(); await sleep(600);
    check('slipper man uden for kasserne, sker der ingenting', (await G(page, 'st.res.kloever.saa')) === saa); }
  await tap(page, 'boks_saelg'); check('tryk på mønten lægger ét tilbage til salg', (await G(page, 'st.res.kloever.saa')) === saa - 1);
  { const m = await G(page, 'st.moenter'), ov = await G(page, 'window.KG.SIM.overskud(st, "kloever")');
    await tap(page, 'saelg_kloever'); await sleep(1200);
    check('salgsknappen i mønten sælger det, der ligger der', (await G(page, 'st.moenter')) === m + ov * (await G(page, 'window.KG.CROPS.kloever.pris')) && (await G(page, 'st.lager.kloever')) === saa - 1); }
  await tap(page, 'tilbage'); await tap(page, 'vare_korn'); await sleep(500);
  const harFoder = (await G(page, 'k.zones()')).includes('boks_foder');
  await shot(page, 'lade_05_korn');
  if (harFoder) { await tap(page, 'boks_foder'); check('tryk på dyret gemmer hvede til foder', (await G(page, 'st.res.korn && st.res.korn.foder')) >= 1); }
  else check('hvede uden dyr: kun så og sælg', (await G(page, 'k.zones()')).includes('boks_saa'));
  await page.keyboard.press('Escape'); await sleep(200);
  check('escape går tilbage til alle varer', (await G(page, 'k.zones()')).includes('saelg_alt'));
  await tap(page, 'luk');
  /* bestillinger: bjælkerne fyldes op */
  await tap(page, 'bestil', 0); check('bestillinger åbner', await waitLayer(page, 'bestil'));
  await sleep(60); const f0 = await page.evaluate(() => Object.values(window.KG.top().vis));
  await sleep(1500); const f1 = await page.evaluate(() => Object.values(window.KG.top().vis));
  await shot(page, 'lade_06_bestillinger');
  check('bjælkerne fylder sig op, når tavlen åbner', Math.max(...f1) > Math.max(0, ...f0) + 0.05, JSON.stringify(f1.map((v) => +v.toFixed(2))));
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
