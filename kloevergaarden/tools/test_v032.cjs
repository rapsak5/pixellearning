#!/usr/bin/env node
/* Kløvergården v0.32 (Kaspers ønske 13/12): ingen høst uden plads i laden, siloen kan nås og udvides,
   gårdbutikken kan trykkes på, hunde og katte fra Gemini, og introen til et sted siges kun første gang.
   Kør:  NODE_PATH=... node tools/test_v032.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lager: { korn: 30 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: ['kat', 'hund', 'hund_sort', 'kat_graa'], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  const page = await T.newPage('?jul=0&grafik=1', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; const st = window.KG.st; st.plots.forEach((p) => { p.open = true; }); st.byg.gaardbutik.lvl = 1; window.KG.save(); });

  /* 1. fuld lade: kornet kan ikke høstes og bliver stående */
  const h = await page.evaluate(() => { const KG = window.KG, st = KG.st, S = KG.SIM, n = Date.now();
    S.sow(st, 0, 'korn', n - 1e8); st.plots[0].readyAt = n - 1; st.lager = { kloever: S.plads(st, n) };
    const said = []; const o = KG.say; KG.say = (t) => said.push(t); const r = KG.G.harvest(0); KG.say = o;
    return { ok: r.ok, why: r.why, crop: st.plots[0].crop, said: said.join(' ') }; });
  check('fuld lade: kornet kan ikke høstes og bliver stående', !h.ok && h.why === 'plads' && h.crop === 'korn', JSON.stringify(h));
  check('man får at vide: ups, ikke plads i laden', /Ups, ikke plads i laden/.test(h.said), h.said);
  await sleep(500); await shot(page, 'v032_01_ikke_plads');

  /* 2. siloen kan nås, og Større-knappen findes i laden */
  await page.evaluate(() => { const G = window.KG.G; G.flyTo(G.LIST ? G.LIST.indexOf('gaarden') : 3, 1); }); await sleep(2200);
  check('siloen og gårdbutikken kan trykkes på', await G(page, "k.zones().includes('silo') && k.zones().includes('byg_tap_gaardbutik')"));
  const pos = await page.evaluate(() => { const KG = window.KG, q = KG.BYG_PLADS.gaardbutik, s = KG.BYG_PLADS.silo; KG.G && 0; return { q, s }; });
  check('gårdbutikken står ikke nede ved kanten længere', pos.q[2] < 6, JSON.stringify(pos.q));
  await shot(page, 'v032_02_gaarden');
  await page.evaluate(() => { window.KG.st.sete.lade_traek = 1; }); await tap(page, 'silo'); await sleep(800);
  console.log(await G(page, 'JSON.stringify([KG.top && KG.top() && KG.top().name])'));
  check('siloen åbner laden med Større-knappen', await G(page, "k.zones().includes('silo_op')"));
  await shot(page, 'v032_03_lade_fuld');
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });

  /* 3. introen siges kun første gang, men igen når man trykker på overskriften */
  const intro = await page.evaluate(async () => { const KG = window.KG, said = [], o = KG.say; KG.say = (t) => said.push(t);
    KG.st.lager = { korn: 3 };
    const w = () => new Promise((r) => setTimeout(r, 400));
    KG.open(KG.LAG.vaerksted()); await w(); KG.close(KG.top()); await w();
    const a = said.length; KG.open(KG.LAG.vaerksted()); await w(); const b = said.length; KG.close(KG.top()); await w();
    KG.say = o; return { a, b, said }; });
  check('værkstedets intro siges første gang', intro.a === 1 && /Værkstedet/.test(intro.said[0]), JSON.stringify(intro));
  check('anden gang siges den ikke', intro.b === intro.a, JSON.stringify(intro));
  await page.evaluate(() => { window.KG.open(window.KG.LAG.vaerksted()); }); await sleep(600);
  check('overskriften kan trykkes på for at høre introen igen', await G(page, "k.zones().includes('titel_intro')"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });

  /* 4. hunde og katte er tegnet i Gemini */
  check('hundene og kattene har billeder', await G(page, "['dyr_hund_brun','dyr_hund_sort','dyr_hund_plet','dyr_kat_roed','dyr_kat_sort','dyr_kat_graa','jul_hund','jul_kat'].every((n) => window.KG.DYBDE.har(n))"));
  check('version 3.0x', await G(page, "/^3\\.(0[5-9]|1[0-9])$/.test(window.KG.VERSION)"));
  await T.finish();
})();
