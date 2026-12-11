#!/usr/bin/env node
/* Kløvergården v0.24: tøj og person er to valg. Alle otte figurer kan tage regntøj og biavlerdragt på
   og tage det af igen. Gamle gem med sel.figur 'biavler' flyttes til figur 1 med biavlertøj.
   Kør:  PUPPETEER=/sti/til/puppeteer-core node tools/test_toej.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const base = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, moenter: 500, blade: 5, lager: {}, omraader: { marken: true }, kort: {}, sete: { tutgave: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: Date.now(), mute: false, xp: 0, dag: { sidst: dagKey, stribe: 1 } };

  let page = await T.newPage('?jul=0', { save: Object.assign({}, base, { ejer: ['biavler', 'regntoej'], sel: { figur: 'f3', toej: 'hverdag' } }) });
  await page.evaluate(() => window.KG.go('design', { from: 'start', tab: 'toej' })); await waitScr(page, 'design'); await sleep(500);
  const z = await G(page, 'k.zones()');
  check('figurbyggeren har en fane med personer og en med tøj', z.includes('fane_figur') && z.includes('fane_toej'));
  check('tøjfanen har hverdagstøj, regntøj og biavler', ['valg_hverdag', 'valg_regntoej', 'valg_biavler'].every((n) => z.includes(n)));
  await shot(page, 'toej_01_fane');
  await tap(page, 'valg_biavler');
  check('biavlerdragten kommer på figur 3', await G(page, "st.sel.toej === 'biavler' && st.sel.figur === 'f3' && window.KG.look().fig === 'figur_3_biavler'"), await G(page, 'JSON.stringify(window.KG.look())'));
  await sleep(300); await shot(page, 'toej_02_biavler');
  await tap(page, 'fane_figur'); await sleep(300); await tap(page, 'valg_f7');
  check('skifter man person, beholder man tøjet', await G(page, "st.sel.figur === 'f7' && window.KG.look().fig === 'figur_7_biavler'"));
  await shot(page, 'toej_03_person');
  await tap(page, 'fane_toej'); await sleep(300); await tap(page, 'valg_regntoej');
  check('regntøj på figur 7', await G(page, "window.KG.look().fig === 'figur_7_regntoej'"));
  await tap(page, 'valg_hverdag');
  check('hverdagstøj tager outfittet af, og personen er den samme', await G(page, "st.sel.figur === 'f7' && window.KG.look().fig === 'figur_7'"));
  check('alle 16 tøjbilleder findes', await G(page, "[1,2,3,4,5,6,7,8].every((n) => ['biavler','regntoej'].every((t) => window.KG.GRAFIK.filer['figur_' + n + '_' + t].s === 'available'))"));
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  await page.close();

  /* låst tøj kan ikke vælges */
  page = await T.newPage('?jul=0', { save: Object.assign({}, base, { ejer: [], sel: { figur: 'f2', toej: 'hverdag' } }) });
  await page.evaluate(() => window.KG.go('design', { from: 'start', tab: 'toej' })); await waitScr(page, 'design'); await sleep(400);
  await tap(page, 'valg_biavler');
  check('biavlerdragten er låst, til den er købt', await G(page, "st.sel.toej === 'hverdag' && window.KG.look().fig === 'figur_2'"));
  await page.close();

  /* gammelt gem: figur 'biavler' */
  page = await T.newPage('?jul=0', { save: Object.assign({}, base, { ejer: ['biavler'], sel: { figur: 'biavler' } }) });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await sleep(600);
  check('gammelt gem med biavler som figur bliver figur 1 i biavlertøj', await G(page, "st.sel.figur === 'f1' && st.sel.toej === 'biavler' && window.KG.look().fig === 'figur_1_biavler'"), await G(page, 'JSON.stringify(st.sel)'));
  await shot(page, 'toej_04_gaard');
  check('ingen konsolfejl til sidst', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
