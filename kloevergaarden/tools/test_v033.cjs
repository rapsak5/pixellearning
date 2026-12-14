#!/usr/bin/env node
/* Kløvergården v0.33 (Kaspers ønske 13/12): 100 Vidste du-kort, der bliver sværere, og delsalg i laden (1, 5, 10 eller alle).
   Kør:  NODE_PATH=... node tools/test_v033.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 5000, blade: 30, lager: { aeg: 42 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_lade: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  const page = await T.newPage('?jul=0', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; });

  /* 1. 100 kort, alle gyldige, og de nye kommer til sidst */
  const k = await page.evaluate(() => { const KG = window.KG, C = KG.cards().filter(KG.cardOK); return { n: C.length, ids: new Set(C.map((c) => c.id)).size, sidst: C[C.length - 1].id, kilde: C.slice(43).every((c) => c.kilde), blade: C.slice(43).map((c) => c.blade) }; });
  check('mindst 100 Vidste du-kort, alle med deres eget id', k.n >= 100 && k.ids === k.n, JSON.stringify(k));   // V3.01: de nye dele kan lægge kort til (del F: tre om Ø-mærket)
  check('alle de nye kort har en kilde', k.kilde);
  check('de svære kort til sidst giver flest kløverblade', k.blade[k.blade.length - 1] >= k.blade[0] && Math.max(...k.blade) === 5, JSON.stringify(k.blade));
  await page.evaluate(() => { const KG = window.KG; KG.open(KG.LAG.kort(KG.cards().find((c) => c.id === 'kylling_dage'))); }); await sleep(700);
  await shot(page, 'v033_01_tal_kort');
  check('et kort med tal kan besvares', await G(page, "k.zones().includes('svar1')"));
  await T.tap(page, 'svar1'); await sleep(500);
  check('rigtigt svar giver kortet', await G(page, "st.kort.kylling_dage === 1"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });
  await page.evaluate(() => { const KG = window.KG; KG.open(KG.LAG.bog()); }); await sleep(600);
  await shot(page, 'v033_02_bog');
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });

  /* 2. delsalg: 42 æg, sælg 5, og der er 37 tilbage */
  await page.evaluate(() => { const KG = window.KG, L = KG.LAG.lade(); KG.st.lager.aeg = 42; KG.st.res = {}; KG.open(L); setTimeout(() => L.vaelg('aeg'), 300); }); await sleep(1200);
  check('salgskassen har knapper til 1, 5, 10 og alle', await G(page, "['saelg1_aeg','saelg5_aeg','saelg10_aeg','saelg_aeg'].every((z) => k.zones().includes(z))"));
  await shot(page, 'v033_03_saelg_aeg');
  const m0 = await G(page, 'st.moenter');
  await T.tap(page, 'saelg5_aeg'); await sleep(400);
  check('sælg 5 æg: 37 æg tilbage i laden', await G(page, 'st.lager.aeg === 37'));
  check('og mønterne kom ind', (await G(page, 'st.moenter')) > m0);
  await T.tap(page, 'saelg1_aeg'); await sleep(300);
  check('sælg 1 æg: 36 tilbage', await G(page, 'st.lager.aeg === 36'));
  await T.tap(page, 'saelg_aeg'); await sleep(300);
  check('alle sælger resten', await G(page, '!st.lager.aeg'));
  await T.finish();
})();
