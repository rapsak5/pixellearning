#!/usr/bin/env node
/* Kløvergården: Ottos rundvisninger (rundvisning.js) og "vis vejen" fra opgaven (gaard.js).
   Laden, siloen og bestillingerne starter første gang, man åbner dem. Værkstedet starter også
   af sig selv fra niveau 2. En robot følger hånden hele vejen.
   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_rundvisning.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const sete = { tip_gave: 1, tip_niveau: 1, tip_stribe: 1, tip_hele: 1, tip_kloever: 1, tip_frugthaven: 1, tip_skovkanten: 1, tutgave: 1 };
  const save = (extra, s2) => Object.assign({ v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 2000, blade: 5, lager: { kloever: 6, korn: 8 }, res: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: Object.assign({}, sete, s2 || {}), m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 } }, extra || {});
  const trin = (page) => G(page, 'k.rund && k.rund.trin');
  const vent = (page, id, ms = 8000) => waitFor(page, `k.rund && k.rund.trin === '${id}'`, ms);

  /* ---------- laden, siloen og bestillingerne (værkstedet er vist i forvejen) ---------- */
  const page = await T.newPage('?jul=0&guide', { save: save({}, { guide_vaerk: 1 }) });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page); await sleep(3500);
  check('laden venter, til man åbner den', (await G(page, 'k.rund')) === null);
  await tap(page, 'laden'); await waitLayer(page, 'lade');
  check('første gang laden åbner: Otto beder om en vare', await vent(page, 'vare'));
  await sleep(300); await shot(page, 'rund_01_vare');
  await tap(page, 'luk'); check('lukker man laden, beder Otto en åbne den igen', await vent(page, 'knap', 3000));
  await sleep(300); await shot(page, 'rund_02_knap');
  await tap(page, 'laden'); await waitLayer(page, 'lade'); await vent(page, 'vare');
  await tap(page, 'vare_korn'); check('gem et stykke', await vent(page, 'gem'));
  await tap(page, 'tilbage'); check('tilbage fra varen: Otto beder om en vare igen', await vent(page, 'vare', 3000));
  await tap(page, 'vare_korn'); await vent(page, 'gem');
  await sleep(400); await shot(page, 'rund_03_gem');
  await tap(page, 'boks_saa'); check('et stykke i frøposen klarer trinnet', await vent(page, 'saelg'));
  { const m = await G(page, 'st.moenter'); await tap(page, 'saelg_korn', 900);
    check('salg giver mønter, og Otto viser siloens plads', (await vent(page, 'silo')) && (await G(page, 'st.moenter')) > m && !!(await G(page, "k.pt('plads')"))); }
  await sleep(300); await shot(page, 'rund_04_silo');
  await tap(page, 'guide_videre');
  check('laden er vist færdig og huskes', (await G(page, 'k.rund')) === null && (await G(page, 'st.sete.guide_lade')) === 1);
  await tap(page, 'luk');
  /* bestillinger */
  await tap(page, 'bestil'); await waitLayer(page, 'bestil');
  check('første gang bestillingerne åbner: Otto viser sedlerne', await vent(page, 'seddel'));
  check('hånden peger på en vare på sedlen', !!(await page.evaluate(() => window.KG.zones().some((z) => /^bestvare_0_/.test(z.name)))));
  await sleep(300); await shot(page, 'rund_05_bestil');
  await tap(page, 'guide_videre');
  check('ingen fuld seddel: Otto viser pilen', await vent(page, 'skift', 3000));
  await sleep(300); await shot(page, 'rund_06_skift');
  await tap(page, 'guide_videre');
  check('bestillingerne er vist færdige og huskes', (await G(page, 'k.rund')) === null && (await G(page, 'st.sete.guide_bestil')) === 1);
  await tap(page, 'luk'); await sleep(300);
  await tap(page, 'bestil'); await waitLayer(page, 'bestil'); await sleep(800);
  check('anden gang: ingen rundvisning', (await G(page, 'k.rund')) === null);
  await tap(page, 'luk');

  /* ---------- vis vejen fra opgaven ---------- */
  const visVej = async (opg, omr, navn) => {
    await page.evaluate((id) => { const st = window.KG.st; st.opg.i = window.KG.OPGAVER.findIndex((o) => o.id === id); window.KG.SIM.opgStart(st); window.KG.G.flyTo(3, 1); }, opg);
    await waitFor(page, '!k.sliding', 3000); await sleep(400);
    await tap(page, 'opgave');
    await waitFor(page, "k.vej && k.vej.fase === 'vis' && !k.sliding", 5000); await sleep(500);
    const area = await G(page, 'k.area'), p = await G(page, 'window.KG.G.vejP');
    check(`opgaven "${navn}": kameraet flyver til ${omr}, og hånden peger`, area === ['marken', 'frugthaven', 'skovkanten', 'gaarden'].indexOf(omr) && !!p, JSON.stringify({ area, p }));
    return p;
  };
  await visVej('o4', 'frugthaven', 'Plant et gult æbletræ'); await shot(page, 'rund_07_vej_trae');
  await tap(page, (await page.evaluate(() => (window.KG.zones().find((z) => /^plant/.test(z.name)) || {}).name)) || 'plant0');
  await sleep(600);
  check('i plantemenuen peger hånden på det gule æbletræ', JSON.stringify(await G(page, 'window.KG.G.vejP')) === JSON.stringify(await G(page, "k.pt('sort_aeble2')")));
  await shot(page, 'rund_08_vej_gul');
  await page.keyboard.press('Escape'); await sleep(300);
  await visVej('o13', 'skovkanten', 'Få en høne'); await shot(page, 'rund_09_vej_hoens');
  /* løbeænderne: folden står for sig selv og kommer ind på skærmen */
  await page.evaluate(() => { window.KG.G.flyTo(3, 1); }); await waitFor(page, '!k.sliding', 3000);
  await page.evaluate(() => { window.KG.st.opg.i = 0; window.KG.G.visVej({ maal: { type: 'dyr', id: 'loebeaender' } }); });
  await waitFor(page, "k.vej && k.vej.fase === 'vis' && !k.sliding", 6000); await sleep(600);
  { const f = await page.evaluate(() => window.KG.G.flokPt('loebeaender')), LW = await G(page, 'k.LW');
    check('løbeænderne: Marken, og folden er inde på skærmen', (await G(page, 'k.area')) === 0 && f[0] > 150 && f[0] < LW - 150 && f[1] > 150 && f[1] < 1080 - 200, JSON.stringify(f));
    check('folden ligger ikke bag møllen', await page.evaluate(() => { const a = window.KG.ANDER, m = window.KG.BYG_PLADS.moelle; return Math.abs((a.gx + a.w / 2) - m[1]) > 6; })); }
  await shot(page, 'rund_10_vej_ander');

  /* ---------- værkstedet starter af sig selv, siloen åbner laden ---------- */
  const p2 = await T.newPage('?jul=0&guide', { save: save() });
  await tap(p2, 'spil'); await waitScr(p2, 'gaard'); await T.settle(p2);
  check('værkstedet starter af sig selv fra niveau 2', await waitFor(p2, "k.rund && k.rund.tur === 'vaerk'", 12000));
  await waitFor(p2, '!k.sliding', 3000); await sleep(400);
  check('kameraet flyver til Gården', (await G(p2, 'k.area')) === 3);
  await tap(p2, (await G(p2, "k.pt('vaerk_plus') ? 'vaerk_plus' : 'vaerksted'")));
  check('vælg en hjælper', (await waitLayer(p2, 'vaerksted')) && (await vent(p2, 'vaelg')));
  await tap(p2, 'middel_fuglekasser'); check('tryk på Byg', (await waitLayer(p2, 'byg')) && (await vent(p2, 'byg')));
  await tap(p2, 'byg_start', 600);
  check('fuglekasserne bliver bygget', (await vent(p2, 'slut')) && !!(await G(p2, 'st.byg.fuglekasser.doneAt')));
  await tap(p2, 'guide_videre');
  check('værkstedet er vist færdigt og huskes', (await G(p2, 'k.rund')) === null && (await G(p2, 'st.sete.guide_vaerk')) === 1);
  while (await G(p2, 'k.layer')) { await page.keyboard.press('Escape'); await p2.keyboard.press('Escape'); await sleep(250); }
  await tap(p2, 'silo'); await waitLayer(p2, 'lade');
  check('første gang siloen åbnes: laden vises', await vent(p2, 'vare'));
  await tap(p2, 'guide_spring');
  check('Spring over lukker og huskes', (await G(p2, 'k.rund')) === null && (await G(p2, 'st.sete.guide_lade')) === 1);

  /* ---------- niveau 1 og testene uden Otto ---------- */
  const p3 = await T.newPage('?jul=0&guide', { save: save({ xp: 0, moenter: 150 }) });
  await tap(p3, 'spil'); await waitScr(p3, 'gaard'); await T.settle(p3); await sleep(4500);
  check('niveau 1: ingen værkstedsrundvisning', (await G(p3, 'k.rund')) === null);
  const p4 = await T.newPage('?jul=0', { save: save() });
  await tap(p4, 'spil'); await waitScr(p4, 'gaard'); await sleep(4500);
  check('de andre test kører uden rundvisning', (await G(p4, 'k.rund')) === null);

  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
