#!/usr/bin/env node
/* Kløvergården v0.22: Ottos guider efter nyt niveau (Frugthaven og dyrene), opgaven med det gule
   æbletræ og at spillet fylder hele skærmen på brede telefoner.
   Kør:  PUPPETEER=/sti/til/puppeteer-core node tools/test_guide.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 5000, blade: 20, lager: { kloever: 10, korn: 10 }, ejer: [], omraader: { marken: true, frugthaven: true }, kort: {}, sete: { tutgave: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 0, dag: { sidst: dagKey, stribe: 1 } };

  /* ---------- 1: nyt niveau 2 giver guiden til Frugthaven og derefter til hønsene ---------- */
  let page = await T.newPage('?jul=0&guide', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const st = window.KG.st; st.xp = 120; st.niveau = 2; st._nye = [2]; st.moenter = 5000; });
  check('nyt niveau vises', await waitLayer(page, 'niveau'));
  await tap(page, 'niveau_videre');
  check('Frugthavens guide starter efter niveauskærmen', await waitFor(page, "k.guide && k.guide.id === 'frugthaven' && k.guide.i === 0", 6000));
  check('hønsene venter i køen', (await G(page, 'k.guideKoe')).includes('hoens'));
  await sleep(1500);
  check('kameraet er fløjet til Frugthaven', (await G(page, 'k.area')) === 1);
  check('hånden peger på et plus', await G(page, '!!window.KG.GUIDE.target()'));
  await shot(page, 'guide_01_frugthaven');
  await tap(page, 'plant0'); check('plusset åbner træerne', await waitLayer(page, 'trae'));
  await sleep(700);
  check('hånden peger på et træ i menuen', await page.evaluate(() => { const p = window.KG.GUIDE.target(), q = window.__kg.pt('sort_aeble'); return !!p && !!q && Math.abs(p[0] - q[0]) < 30; }));
  await shot(page, 'guide_02_vaelg');
  await tap(page, 'sort_aeble');
  check('første træ plantet: guiden går videre til den anden sort', await waitFor(page, "k.guide && k.guide.i === 1", 5000));
  await tap(page, 'plant1'); await waitLayer(page, 'trae'); await sleep(700);
  check('hånden peger nu på det gule træ', await page.evaluate(() => { const p = window.KG.GUIDE.target(), q = window.__kg.pt('sort_aeble2'); return !!p && !!q && Math.abs(p[0] - q[0]) < 30; }));
  await tap(page, 'sort_aeble2');
  check('to sorter: guiden viser bierne', await waitFor(page, "k.guide && k.guide.i === 2", 5000));
  await sleep(800); await shot(page, 'guide_03_bier');
  await tap(page, 'guide_videre'); check('bærbuskene', await waitFor(page, "k.guide && k.guide.i === 3", 3000));
  await tap(page, 'guide_videre'); check('pluk æblerne', await waitFor(page, "k.guide && k.guide.i === 4", 3000));
  await tap(page, 'guide_videre');
  check('hønsenes guide starter bagefter i Skovkanten', await waitFor(page, "k.guide && k.guide.id === 'hoens'", 8000));
  await sleep(1600);
  check('kameraet er fløjet til Skovkanten', (await G(page, 'k.area')) === 2);
  await shot(page, 'guide_04_hoens');
  await tap(page, 'dyr_hoens'); await waitLayer(page, 'dyr'); await sleep(600);
  check('hånden peger på køb i dyrenes menu', await page.evaluate(() => { const p = window.KG.GUIDE.target(), q = window.__kg.pt('koeb_dyr'); return !!p && !!q && Math.abs(p[0] - q[0]) < 30; }));
  await tap(page, 'koeb_dyr');
  await page.keyboard.press('Escape'); await sleep(300);
  check('en høne er købt: guiden går videre til maden', await waitFor(page, "k.guide && k.guide.id === 'hoens' && k.guide.i === 1", 5000));
  await sleep(800); await shot(page, 'guide_05_mad');
  await tap(page, 'fodr_hoens');
  check('hønen har fået mad: sidste trin', await waitFor(page, "k.guide && k.guide.i === 2", 5000));
  await tap(page, 'guide_videre');
  check('guiderne er færdige og gemt', await waitFor(page, "(!k.guide || k.guide.id !== 'hoens') && st.sete.guide_frugthaven && st.sete.guide_hoens", 3000), JSON.stringify(await G(page, '[k.guide, st.sete.guide_frugthaven, st.sete.guide_hoens, k.guideKoe, k.layer]')));
  check('opgaven Plant et gult æbletræ er klaret', await G(page, "window.KG.OPGAVER[st.opg.i].id !== 'o4' || window.KG.SIM.opgNu(st).done"));
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  await page.close();

  /* ---------- 2: en guide, man allerede har gjort, og krydset ---------- */
  page = await T.newPage('?jul=0&guide=faar', { save: Object.assign({}, save, { xp: 300 }) });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG.st.niveau = 3; });
  check('?guide=faar viser fårenes guide', await waitFor(page, "k.guide && k.guide.id === 'faar'", 6000));
  await sleep(1500); await shot(page, 'guide_06_faar');
  await tap(page, 'guide_luk');
  check('krydset lukker guiden', await waitFor(page, '!k.guide', 2000));
  await page.close();

  /* ---------- 3: brede telefoner fyldes helt ud ---------- */
  for (const vp of [{ width: 844, height: 390 }, { width: 892, height: 360 }, { width: 915, height: 412 }, { width: 800, height: 360 }]) {
    page = await T.newPage('?jul=0', { vp, save });
    const r = await page.evaluate(() => { const s = document.getElementById('stage').getBoundingClientRect(); return { w: s.width, h: s.height, l: s.left, t: s.top, LW: window.__kg.LW }; });
    check(`${vp.width}x${vp.height}: spillet fylder hele skærmen`, Math.abs(r.w - vp.width) < 0.6 && Math.abs(r.h - vp.height) < 0.6 && Math.abs(r.l) < 0.6 && Math.abs(r.t) < 0.6, JSON.stringify(r));
    await shot(page, `guide_bredde_${vp.width}x${vp.height}`);
    await page.close();
  }

  check('ingen konsolfejl til sidst', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
