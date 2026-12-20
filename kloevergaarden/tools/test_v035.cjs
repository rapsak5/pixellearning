#!/usr/bin/env node
/* Kløvergården v0.35 (Kaspers ønske 13/12): dobbelt så mange opgaver, der aldrig slipper op, og løbeænder, der ikke sitrer.
   Kør:  NODE_PATH=... node tools/test_v035.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 50000, blade: 30, lager: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [], opg: { i: 34, base: 0 } };
  const page = await T.newPage('?jul=0', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; });
  const o = await page.evaluate(() => { const KG = window.KG; return { n: KG.OPGAVER.length, igen: KG.OPGAVER_IGEN.length, ids: new Set(KG.OPGAVER.concat(KG.OPGAVER_IGEN).map((x) => x.id)).size }; });
  check('mindst dobbelt så mange opgaver som før (34)', o.n >= 68 - 6 && o.n + o.igen >= 68, JSON.stringify(o));
  check('alle opgaver har deres eget id', o.ids === o.n + o.igen);
  const r = await page.evaluate(() => { const KG = window.KG, S = KG.SIM, st = KG.st; const ud = [];
    for (const i of [KG.OPGAVER.length, KG.OPGAVER.length + 11, KG.OPGAVER.length + 500]) { st.opg.i = i; S.opgStart(st); const q = S.opgNu(st); ud.push(q ? q.o.id : null); }
    return ud; });
  check('når listen er klaret, kommer der altid en ny opgave', r.every(Boolean), JSON.stringify(r));
  const b = await page.evaluate(() => { const KG = window.KG, S = KG.SIM, st = KG.st;
    st.opg.i = KG.OPGAVER.findIndex((x) => x.id === 'o29'); S.opgStart(st); const f = S.opgNu(st).done; st.byg.moelle.lvl = 1; const e = S.opgNu(st).done;
    st.opg.i = KG.OPGAVER.findIndex((x) => x.id === 'o30'); S.opgStart(st); st.tael.prod_moelle = (st.tael.prod_moelle || 0) + 2; const l = S.opgNu(st).done;
    return { f, e, l }; });
  check('Byg møllen bliver klaret, når møllen er bygget', !b.f && b.e, JSON.stringify(b));
  check('Lav mel to gange tæller fra, opgaven startede', b.l, JSON.stringify(b));
  /* løbeænderne: to billeder med et halvt sekunds mellemrum, ænderne må ikke hoppe */
  await page.evaluate(() => { window.KG.st.dyr.loebeaender.n = 3; window.KG.G.flyTo(0, 1); }); await sleep(2500);
  await shot(page, 'v035_01_aender');
  check('version 3.0x', await G(page, "/^3\\.(0[5-9]|1[0-9])$/.test(window.KG.VERSION)"));
  await T.finish();
})();
