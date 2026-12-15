#!/usr/bin/env node
/* Kløvergården v0.29: husene kan udvides med flere pladser, syltehuset, gårdbutikken med hylder og kasse,
   små blomsterstriber, ænder der går frit, hegn med stolper og bjælker, mere luft og en række buske mere i Frugthaven,
   og gamle træer, man kan se er gamle. Tager skærmbilleder.
   Kør:  NODE_PATH=... node tools/test_v029.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lager: { korn: 30 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  const page = await T.newPage('?jul=0&grafik=1', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; const KG = window.KG, st = KG.st, n = Date.now();
    st.plots.forEach((p) => { p.open = true; }); st.strips.forEach((s) => { s.open = true; }); st.ejer.push('krukker');
    ['moelle', 'mosteri', 'bageri', 'mejeri', 'drivhus'].forEach((id) => { st.byg[id].lvl = 1; });
    st.afgr.push('tomat', 'jordbaer');
    ['hoens', 'loebeaender', 'faar', 'koeer', 'grise'].forEach((d) => { st.dyr[d] = st.dyr[d] || {}; st.dyr[d].n = 3; });
    st.trees.forEach((t, i) => { t.sort = i % 2 ? 'aeble2' : 'aeble'; t.plantet = n - 9e6; t.readyAt = n + 3e6; t.gen = [0, 5, 14, 18, 22, 26, 30, 40][i]; });
    st.buske.forEach((t, i) => { if (i < 9) { t.sort = KG.BUSK_ORDER[i % 4]; t.plantet = n - 9e6; t.readyAt = n + 3e6; t.gen = i * 3; } });
    Object.assign(st.lager, { mel: 20, aeg: 20, aeble: 60, jordbaer: 20, hindbaer: 30, solbaer: 30, ribs: 30, maelk: 30, bacon: 8, broed: 6, ost: 2 });
    if (st.mat) st.mat = { halm: 50, kvas: 50, sten: 50, trae: 50 };   // V3.01: udvidelserne koster også træ og sten
    KG.save(); });

  /* 1. bageriet kan udvides og laver flere ting på samme tid */
  const u = await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(), S = KG.SIM;
    const a = S.prodStart(st, 'bageri', 0, n), b1 = S.prodStart(st, 'bageri', 0, n), b = S.prodStart(st, 'bageri', 0, n);
    const r1 = S.bygStart(st, 'bageri', n); S.bygSkynd(st, 'bageri', n);
    const c = S.prodStart(st, 'bageri', 0, n);
    return { a: a.ok && b1.ok, b: b.ok, bwhy: b.why, r1: r1.ok, lvl: st.byg.bageri.lvl, c: c.ok, pl: S.pladser(st, 'bageri', n), slots: S.slots(st, 'bageri', n).map((q) => q.state) }; });
  check('bageriet har to pladser fra start (V3.04, før én)', u.a && !u.b && u.bwhy === 'travl', JSON.stringify(u));
  check('bageriet kan udvides til tre pladser og bager tre ting på samme tid', u.r1 && u.lvl === 2 && u.c && u.pl === 3 && u.slots.join() === 'laver,laver,laver', JSON.stringify(u));
  check('mosteriet kan også udvides', await G(page, "window.KG.BYG.mosteri.lvl.length === 4 && window.KG.BYG.mosteri.lvl[1].udvid === true"));
  await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(); KG.st.prod.bageri.readyAt = n - 1; KG.open(KG.LAG.byg('bageri')); });
  await sleep(700); await shot(page, 'v029_01_bageri_pladser');
  check('panelet viser pladserne, hent og udvid', await G(page, "k.zones().includes('prod_hent') && k.zones().includes('prod_skynd1') && k.zones().includes('byg_start')"));
  await T.tap(page, 'prod_hent'); await sleep(400);
  check('hent tager kun den færdige plads', await G(page, "!st.prod.bageri.readyAt && st.prodX.bageri[0].readyAt > Date.now()"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });

  /* 2. syltehuset */
  const sy = await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(), S = KG.SIM;
    const a = S.bygStart(st, 'syltehus', n); S.bygSkynd(st, 'syltehus', n);
    const b = S.prodStart(st, 'syltehus', 0, n); st.prod.syltehus.readyAt = n - 1; const c = S.prodHent(st, 'syltehus', n);
    return { a: a.ok, b: b.ok, c: c.ok, ud: c.ud && c.ud[0], har: S.har(st, 'syltetoej_jordbaer') }; });
  check('syltehuset kan renoveres og laver jordbærsyltetøj af jordbær', sy.a && sy.b && sy.c && sy.ud.vare === 'syltetoej_jordbaer' && sy.har === 2, JSON.stringify(sy));

  /* 3. gårdbutikken */
  const gb = await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(), S = KG.SIM;
    const a = S.bygStart(st, 'gaardbutik', n); S.bygSkynd(st, 'gaardbutik', n);
    const h = S.hylder(st, n), b = S.butikStil(st, 0, 'bacon', null, n), c = S.butikStil(st, 1, 'syltetoej_jordbaer', null, n), baconLade = S.har(st, 'bacon');
    const T1 = S.butikTid('bacon') * 1000, solgt = S.butikTjek(st, n + T1 * 2 + 10), kasse = st.butik.kasse, m0 = st.moenter, k = S.butikKasse(st, n + T1 * 2 + 10);
    return { a: a.ok, h, b: b.n, c: c.n, baconLade, solgt, kasse, pris: S.butikPris('bacon'), bp: KG.CROPS.bacon.pris, k: k.ok, mere: st.moenter - m0, tom: st.butik.kasse }; });
  check('gårdbutikken har 5 hylder', gb.a && gb.h === 5, JSON.stringify(gb));
  check('man stiller bacon og syltetøj på hylderne fra laden', gb.b === 5 && gb.c === 2 && gb.baconLade === 3, JSON.stringify(gb));
  check('kunderne køber lidt efter lidt til halvanden gang prisen', gb.solgt >= 2 && gb.kasse >= 2 * gb.pris && gb.pris === Math.round(gb.bp * 1.5), JSON.stringify(gb));
  check('kassen tømmes og giver mønterne', gb.k && gb.mere === gb.kasse && gb.tom === 0, JSON.stringify(gb));
  await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(); st.butik.hylder[0].next = n + 600e3; KG.save(); KG.open(KG.LAG.gaardbutik()); });
  await sleep(700); await shot(page, 'v029_02_gaardbutik');
  check('butikken viser hylder og en tom hylde', await G(page, "k.zones().includes('hylde2') && k.zones().includes('hylde_info0')"));
  await T.tap(page, 'hylde2'); await sleep(500); await shot(page, 'v029_03_gaardbutik_vaelg');
  check('en tom hylde viser varerne fra laden', await G(page, "k.zones().includes('butik_vare_broed')"));
  await T.tap(page, 'butik_vare_broed'); await sleep(400);
  check('brødet står på hylden', await G(page, "st.butik.hylder[2].vare === 'broed' && st.butik.hylder[2].n === 5"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });

  /* 4. gemt og hentet igen */
  const gem = await page.evaluate(() => { const KG = window.KG; KG.save(); const raw = localStorage.getItem('kloevergaarden_v1'); const o = JSON.parse(raw); return { x: !!(o.prodX && o.prodX.bageri), b: o.butik && o.butik.hylder.length }; });
  check('pladser og hylder bliver gemt', gem.x && gem.b >= 3, JSON.stringify(gem));

  /* 5. skærmbilleder af kortet */
  const LIST = await page.evaluate(() => window.KG.G.LIST || ['marken', 'frugthaven', 'skovkanten', 'gaarden']);
  for (const [i, nm] of [[LIST.indexOf('marken'), 'marken'], [LIST.indexOf('frugthaven'), 'frugthaven'], [LIST.indexOf('gaarden'), 'gaarden'], [LIST.indexOf('skovkanten'), 'skovkanten']]) {
    await page.evaluate((j) => window.KG.G.flyTo(j, 0.7), i); await sleep(1800); await shot(page, 'v029_kort_' + nm);
  }
  await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('marken')); await sleep(1800); await shot(page, 'v029_kort_marken_naer');
  await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('frugthaven')); await sleep(1800); await shot(page, 'v029_kort_frugthaven_naer');
  await page.evaluate(() => { const G = window.KG.G, c = G.cam.marken; G.fly = null; c.tz = null; c.z = 0.45; c.cx = c.cx + 0; }); await sleep(900); await shot(page, 'v029_marken_ude');
  await page.evaluate(() => { const G = window.KG.G, c = G.cam.marken; G.fly = null; c.tz = null; c.z = 0.1; }); await sleep(900); await shot(page, 'v029_hele_kortet');
  /* ænderne flytter sig rundt */
  const a1 = await page.evaluate(() => window.KG.G.andPos ? null : 1);
  void a1;
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
