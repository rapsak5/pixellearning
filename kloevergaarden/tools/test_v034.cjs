#!/usr/bin/env node
/* Kløvergården v0.34 (Kaspers ønske 13/12): træer og buske går ud af alder, forædling kan betale sig,
   og "Sælg overskud" gemmer det, bestillinger og huse skal bruge.  Kør:  NODE_PATH=... node tools/test_v034.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 50000, blade: 30, lager: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: ['bistade'], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_lade: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  const page = await T.newPage('?jul=0&grafik=1', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; });

  /* 1. et æbletræ og en busk går ud efter deres sidste høst */
  const r = await page.evaluate(() => { const KG = window.KG, S = KG.SIM, st = KG.st, n = Date.now();
    st.trees[0].sort = 'aeble'; st.trees[0].plantet = n - 1e9; st.trees[0].gen = KG.REGLER.alderTrae.doed - 1; st.trees[0].readyAt = n - 1; st.trees[0].syg = false;
    st.buske[0].sort = 'ribs'; st.buske[0].plantet = n - 1e9; st.buske[0].gen = KG.REGLER.alderBusk.doed - 1; st.buske[0].readyAt = n - 1;
    st.lager = {}; const a = S.pick(st, 0, n), b = S.pickBusk(st, 0, n);
    return { a: a.udtjent, doed: st.trees[0].doed, tv: S.treeView(st, st.trees[0], n + 1e9).ready, b: b.udtjent, bd: S.buskView(st, st.buske[0], n + 1e9), igen: S.pickBusk(st, 0, n + 1e9).why }; });
  check('æbletræet går ud efter sin sidste høst og kan ikke høstes mere', r.a && r.doed && !r.tv, JSON.stringify(r));
  check('bærbusken går også ud og kan ikke plukkes mere', r.b && r.bd.doed && !r.bd.ready && r.igen === 'doed', JSON.stringify(r));
  await page.evaluate(() => { const G = window.KG.G; G.flyTo(1, 1); }); await sleep(2000);
  await shot(page, 'v034_01_udtjent');
  await page.evaluate(() => { window.KG.G.tapBusk(0); }); await sleep(700);
  check('den visne busk kan graves op', await G(page, "k.zones().includes('fjern_busk')"));
  await shot(page, 'v034_02_busk_gaaet_ud');
  await T.tap(page, 'fjern_busk'); await sleep(400);
  check('efter graves op er pladsen fri igen', await G(page, '!st.buske[0].sort'));
  check('et nyt træ viser, hvor mange høster det har tilbage', await G(page, 'KG.SIM.treeView(st, {sort:"aeble", gen: 3, readyAt: Date.now()+1e7, plantet: Date.now()-1e7}, Date.now()).tilbage === KG.REGLER.alderTrae.doed - 3'));

  /* 2. forædling kan betale sig hvert led */
  const p = await page.evaluate(() => { const C = window.KG.CROPS, B = window.KG.BYG; const vaerdi = (o, k) => { let s = 0; for (const x in o[k]) s += o[k][x] * C[x].pris; return s; };
    return { mel: vaerdi(B.moelle.opskrift[0], 'ud') / vaerdi(B.moelle.opskrift[0], 'ind'), broed: vaerdi(B.bageri.opskrift[0], 'ud') / vaerdi(B.bageri.opskrift[0], 'ind'),
      alle: ['moelle', 'mosteri', 'bageri', 'mejeri', 'syltehus'].every((id) => B[id].opskrift.every((o) => vaerdi(o, 'ud') >= 2 * vaerdi(o, 'ind'))), korn: C.korn.pris, melP: C.mel.pris, broedP: C.broed.pris }; });
  check('mel er mindst dobbelt så meget værd som kornet, det er lavet af', p.mel >= 2.3, JSON.stringify(p));
  /* V3.01 (prisreglen, del B): mel er mere værd nu, så brødet sættes af gulvet (2 gange mel og æg), ikke af den gamle faktor 3 */
  check('brød er mindst dobbelt så meget værd som mel og æg', p.broed >= 2, JSON.stringify(p));
  check('alle huse giver mindst dobbelt værdi', p.alle, JSON.stringify(p));

  /* 3. sælg overskud gemmer det, bestillingen og huset skal bruge */
  const s = await page.evaluate(() => { const KG = window.KG, S = KG.SIM, st = KG.st;
    st.lager = { aeg: 42, maelk: 20, korn: 30, broed: 5 }; st.res = {}; st.byg.mejeri.lvl = 1;
    st.best = [{ varer: { aeg: 6 }, har: {}, moenter: 10 }];
    const r = S.saelgOverskud(st); return { r: r.ok, aeg: st.lager.aeg, maelk: st.lager.maelk, korn: st.lager.korn || 0, broed: st.lager.broed }; });
  check('sælg overskud gemmer 6 æg til bestillingen', s.aeg === 6, JSON.stringify(s));
  check('og mælk nok til mejeriet', s.maelk === 8, JSON.stringify(s));
  check('forædlede varer bliver ikke solgt med overskuddet', s.broed === 5, JSON.stringify(s));
  check('resten bliver solgt', s.korn === 0, JSON.stringify(s));
  await T.finish();
})();
