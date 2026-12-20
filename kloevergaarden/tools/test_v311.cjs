#!/usr/bin/env node
/* Kløvergården V3.11: Ottos guide ved Søen, menuhjælpen første gang i en menu, hånden på næste-pilen og portionerne i husene.
   Kør: node tools/test_v311.cjs */
const T = require('./testlib.cjs');
(async () => {
  const L = await T.setup(), { check, sleep, waitScr, G } = L;
  const page = await L.newPage('?jul=0', { vp: { width: 844, height: 390 } });
  await page.evaluate(() => {
    window.KG_MENUHJAELP = true;
    const KG = window.KG, st = KG.st; st.tut = KG.STATE.TUT_DONE; st.figur = true; st.navn = 'Alma'; st.niveau = 12; st.xp = KG.SIM.xpFor(12); st.moenter = 30000; st.blade = 40;
    ['frugthaven', 'skovkanten'].forEach((a) => { st.omraader[a] = true; });
    ['guide_frugthaven', 'guide_hoens', 'guide_faar', 'guide_koeer', 'guide_loebeaender', 'guide_grise'].forEach((k) => { st.sete[k] = 1; });
    KG.save();
  });
  await page.evaluate(() => window.KG.go('gaard')); await waitScr(page, 'gaard'); await sleep(1200);
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); KG.G.tipNu = null; KG.G.tips.length = 0; KG.G.tips.push = () => 0; });
  const zone = (n) => page.evaluate((nn) => window.KG.zones().some((z) => z.name === nn), n);
  const trykZ = (n) => page.evaluate((nn) => { const z = window.KG.zones().filter((q) => q.name === nn).pop(); if (!z) return false; z.fn(z.x + 1, z.y + 1); return true; }, n);
  const trykPre = (n) => page.evaluate((nn) => { const z = window.KG.zones().filter((q) => q.name.startsWith(nn)).pop(); if (!z) return false; z.fn(z.x + 1, z.y + 1); return true; }, n);

  /* 1. såmenuen: boblen, fluebenet og næste-pilen */
  await page.evaluate(() => { const KG = window.KG, st = KG.st, i = st.plots.findIndex((p) => p.owned && !p.crop); KG.open(KG.LAG.saa({ type: 'plot', id: i >= 0 ? i : 0 })); });
  await sleep(900);
  check('såmenuen: menuhjælpens boble kommer første gang', await zone('menuhjaelp_ok'));
  await trykZ('menuhjaelp_boble'); await sleep(200);
  check('såmenuen: et tryk på boblen læser den op', await G(page, "window.KG.lastSay.indexOf('Vælg, hvad du vil så') === 0"));
  await trykZ('menuhjaelp_ok'); await sleep(400);
  check('fluebenet lukker boblen og husker det', !(await zone('menuhjaelp_ok')) && await G(page, 'window.KG.st.sete.menu_saa === 1'));
  check('næste-pilen er fremhævet, til man har brugt den', await G(page, '!window.KG.st.sete.side_saa'));
  await trykZ('saaside_frem'); await sleep(300);
  check('et tryk på næste-pilen husker, at man har set den', await G(page, 'window.KG.st.sete.side_saa === 1'));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); });
  await page.evaluate(() => { const KG = window.KG, st = KG.st, i = st.plots.findIndex((p) => p.owned && !p.crop); KG.open(KG.LAG.saa({ type: 'plot', id: i >= 0 ? i : 0 })); });
  await sleep(900);
  check('anden gang kommer boblen ikke igen', !(await zone('menuhjaelp_ok')));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); });

  /* 2. et forædlingshus: boblen nederst, og tallene gælder alle varer */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; st.byg.syltehus.lvl = 1; st.byg.syltehus.doneAt = 0; KG.open(KG.LAG.byg('syltehus')); });
  await sleep(900);
  await trykZ('menuhjaelp_boble'); await sleep(200);
  check('syltehuset: boblen om portionerne kommer', await zone('menuhjaelp_ok') && await G(page, "window.KG.lastSay.indexOf('Tallene øverst') === 0"));
  check('syltehuset: boblen står nederst, så tallene kan ses', await page.evaluate(() => { const z = window.KG.zones().find((q) => q.name === 'menuhjaelp_boble'); return !!z && z.y > 600; }));
  check('syltehuset: knappen til at forklare tallene findes', await zone('portion_info'));
  await trykPre('portion1'); await sleep(300);
  check('et tryk på et tal lukker boblen', !(await zone('menuhjaelp_ok')) && await G(page, 'window.KG.st.sete.menu_byg_hus === 1'));
  check('tallet siger, at det gælder alle varerne', await G(page, "window.KG.lastSay.indexOf('Det gælder alle varerne i huset') > 0"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); });

  /* 3. Søen: Ottos guide første gang */
  await page.evaluate(() => { window.KG_GUIDE = true; const KG = window.KG, st = KG.st; st.omraader.soeen = true; KG.SIM.soeSikr(st, KG.now()); KG.go('soe'); });
  await waitScr(page, 'soe'); await sleep(1500);
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); }); await sleep(1200);
  check('Søen: Ottos guide starter første gang', await G(page, "window.__kg.guide && window.__kg.guide.id === 'soeen'"));
  check('Søen: guiden har syv trin', await G(page, 'window.__kg.guide.n === 7'));
  await trykZ('guide_videre'); await sleep(2200);
  const tp = await page.evaluate(() => window.KG.GUIDE.target());
  check('Søen: andet trin handler om træerne, og hånden peger på et træ', await G(page, "window.__kg.guide.line.indexOf('træ') > 0") && !!tp && tp[0] > 250 && tp[1] > 180, JSON.stringify(tp) + ' ' + await G(page, 'window.__kg.guide.line'));
  for (let i = 0; i < 5; i++) { await trykZ('guide_videre'); await sleep(600); }
  check('Søen: sidste trin viser vejen hjem', await G(page, "window.__kg.guide.line.indexOf('hjem') > 0"));
  await trykZ('guide_videre'); await sleep(500);
  check('Søen: guiden er færdig og vises ikke igen', await G(page, '!window.__kg.guide && window.KG.st.sete.guide_soeen === 1'));
  await page.evaluate(() => window.KG.go('gaard')); await waitScr(page, 'gaard'); await sleep(800);
  await page.evaluate(() => window.KG.go('soe')); await waitScr(page, 'soe'); await sleep(1500);
  check('Søen: anden gang kommer guiden ikke', await G(page, '!window.__kg.guide'));

  /* 4. båden ved søen: menuhjælpen */
  await page.evaluate(() => { const KG = window.KG; KG.st.byg.baadhus.lvl = 1; KG.st.byg.baadhus.doneAt = 0; KG.open(KG.SOE_UI && KG.SOE_UI.baad ? KG.SOE_UI.baad() : KG.LAG.soeBaad()); });
  await sleep(900);
  check('båden: menuhjælpens boble kommer', await zone('menuhjaelp_ok'));
  console.log(L.errors.length ? 'Fejl i siden:\n' + L.errors.join('\n') : 'ingen fejl i siden');
  check('ingen fejl i siden', !L.errors.length);
  await L.finish();
})();
