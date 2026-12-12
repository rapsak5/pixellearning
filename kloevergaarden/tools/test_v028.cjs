#!/usr/bin/env node
/* Kløvergården v0.28: møllen står stille i størrelsen, mens den maler, tårnfalkekassen står i kanten,
   syv rækker marker, ænderne har et lille hus, grise, køer og får kun en indhegning. Tager skærmbilleder.
   Kør:  NODE_PATH=... node tools/test_v028.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now(), H = 3600e3;
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 99000, blade: 200, lager: { korn: 30 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  const page = await T.newPage('?jul=0&grafik=1', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; const KG = window.KG, st = KG.st, n = Date.now();
    st.plots.forEach((p) => { p.open = true; });
    st.byg.moelle.lvl = 1; st.byg.taarnfalk.lvl = 1; st.byg.drivhus.lvl = 1; st.afgr.push('tomat', 'jordbaer'); st.prod.drivhus = { r: 0, startAt: n, readyAt: n + 3600e3 }; st.prod.moelle = { r: 0, startAt: n, readyAt: n + 3600e3 };
    ['hoens', 'loebeaender', 'faar', 'koeer', 'grise'].forEach((d) => { st.dyr[d] = st.dyr[d] || {}; st.dyr[d].n = 2; });
    st.plots.forEach((p, i) => { if (i % 3 === 0) { p.crop = 'korn'; p.sownAt = n - 9e5; p.readyAt = n - 1000; } });
    KG.save(); });
  const N = await G(page, 'st.plots.length');
  check('Marken har 42 marker (7 rækker af 6, v0.29b)', N === 42, String(N));
  check('de nye marker er med i kortet', await G(page, 'window.KG.FIELD.plots.length === 42'));
  /* møllen: samme størrelse og plads hele tiden, mens den maler */
  const mo = await page.evaluate(async () => { const A = window.KG.ART || window.KG.A || null; const out = [];
    for (let r = 0; r < 8; r++) { const s = window.KG.sprite ? window.KG.sprite('bygning', { kind: 'moelle', lvl: 1, rot: r }) : null; if (s) out.push([s.w, s.h, s.ax, s.ay].map((x) => Math.round(x * 10) / 10).join(',')); }
    return out; });
  check('møllen hopper ikke, mens den maler (samme størrelse og anker for alle vinger)', mo.length === 8 && new Set(mo).size === 1, JSON.stringify(mo));
  await page.evaluate(() => window.KG.G.flyTo(0, 1)); await sleep(1600); await shot(page, 'v028_01_marken');
  await page.evaluate(() => window.KG.G.flyTo(0, 0.6)); await sleep(1600); await shot(page, 'v028_02_marken_ude');
  /* hele Marken og hele kortet */
  await page.evaluate(() => { const G = window.KG.G, r = G.rect('marken'), c = G.cam.marken; G.fly = null; c.tz = null; c.z = 0.2; c.cx = r[0] + r[2] / 2; c.cy = r[1] + r[3] / 2; }); await sleep(800); await shot(page, 'v028_04_hele_marken');
  await page.evaluate(() => { const G = window.KG.G, c = G.cam.marken; G.fly = null; c.tz = null; c.z = 0.1; }); await sleep(800); await shot(page, 'v028_05_hele_kortet');
  /* høst virker med tårnfalkekassen bygget */
  const h = await page.evaluate(() => { const KG = window.KG, r = KG.SIM.harvest(KG.st, 0, Date.now()); return r && r.ok !== false; });
  check('man kan høste med tårnfalkekassen bygget', h);
  const LIST = await page.evaluate(() => window.KG.G.LIST || null);
  const j = await page.evaluate(() => (window.KG.G.LIST || ['marken', 'frugthaven', 'skovkanten', 'gaarden']).indexOf('skovkanten'));
  await page.evaluate((j) => window.KG.G.flyTo(j, 1), j); await sleep(1600); await shot(page, 'v028_03_skovkanten');
  /* drivhuset og bacon */
  await page.evaluate(() => { const KG = window.KG; KG.st.prod.drivhus = { r: 0, startAt: 0, readyAt: 0 }; KG.st.lager.jordbaer = 3; KG.open(KG.LAG.byg('drivhus')); });
  await sleep(600); await shot(page, 'v028_06_drivhus_panel');
  check('drivhuset viser tomater og jordbær', await G(page, "k.zones().includes('prod_start0') && k.zones().includes('prod_start1')"));
  await T.tap(page, 'prod_start1'); check('jordbær sås i drivhuset med egne jordbær', await G(page, "st.prod.drivhus.r === 1 && st.lager.jordbaer === 2"));
  await T.tap(page, 'luk');
  check('grisene giver bacon', await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(); KG.SIM.feed(st, 'grise', n - 9 * 3600e3); const r = KG.SIM.collect(st, 'grise', n); return r.ok && r.vare === 'bacon'; }));
  await page.evaluate(() => { window.KG.open(window.KG.LAG.lade()); }); await sleep(600); await shot(page, 'v028_07_lade_bacon');
  await T.tap(page, 'luk');
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  void LIST;
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
