#!/usr/bin/env node
/* Kløvergården V3.13: spinderiet dækker ikke længere foldenes plusknapper, og backup af gården (gem, send, hent, fortryd).
   Kør: node tools/test_v313.cjs */
const fs = require('fs'), os = require('os'), path = require('path');
const T = require('./testlib.cjs');
(async () => {
  const L = await T.setup(), { check, sleep, waitScr, waitLayer, G } = L;
  const klar = (page) => page.evaluate(() => {
    const KG = window.KG, st = KG.st; st.tut = KG.STATE.TUT_DONE; st.figur = true; st.navn = 'Alma'; st.gaard = 'Engly'; st.niveau = 12; st.xp = KG.SIM.xpFor(12); st.moenter = 30000; st.blade = 40;
    ['frugthaven', 'skovkanten', 'soeen'].forEach((a) => { st.omraader[a] = true; });
    ['frugthaven', 'hoens', 'faar', 'koeer', 'loebeaender', 'grise', 'soeen'].forEach((k) => { st.sete['guide_' + k] = 1; });
    for (const k in st.dyr) st.dyr[k].n = 2;
    st.ejer.push('hotel'); Object.keys(KG.BYG).forEach((k) => { st.byg[k].lvl = 1; st.byg[k].doneAt = 0; });
    KG.SIM.soeSikr(st, KG.now()); KG.save();
  });
  const ryd = (page) => page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); if (KG.G) { KG.G.tipNu = null; KG.G.tips.length = 0; KG.G.tips.push = () => 0; } });
  /* hvilken zone rammer et tryk midt på knappen? Den sidst tegnede vinder, som i KG.tap */
  const rammer = (page, n) => page.evaluate((nn) => { const z = window.KG.zones(), q = z.filter((a) => a.name === nn).pop(); if (!q) return 'mangler'; const x = q.x + q.w / 2, y = q.y + q.h / 2; return z.filter((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h).pop().name; }, n);

  const page = await L.newPage('?jul=0'); await klar(page);
  await page.evaluate(() => window.KG.go('gaard')); await waitScr(page, 'gaard'); await sleep(1500); await L.answerCard(page); await ryd(page);

  /* 1. plusknapperne ved alle folde kan trykkes på */
  for (const [omr, ids] of [[2, ['hoens', 'koeer', 'grise', 'faar']], [0, ['loebeaender']]]) {
    await page.evaluate((i) => window.KG.G.flyTo(i, 1), omr); await sleep(1500); await L.answerCard(page); await ryd(page); await sleep(200);
    for (const id of ids) { const r = await rammer(page, 'flere_' + id); check('plusknappen ved ' + id + ' er fri', r === 'flere_' + id, r); }
  }
  await page.evaluate(() => { window.KG.G.flyTo(2, 1); }); await sleep(1500);
  await page.evaluate(() => { const c = window.KG.G.cam.gaard; c.cx += 500; c.cy += 420; }); await sleep(400); await ryd(page);
  await L.tap(page, 'flere_koeer', 700);
  check('et rigtigt tryk på plusset åbner køerne', await page.evaluate(() => { const l = window.KG.top(); return !!l && /dyr/.test(l.name); }), await G(page, 'k.layer'));
  await L.shot(page, 'v313_koeb_ko');
  const foerKo = await G(page, 'st.dyr.koeer.n'); await L.tap(page, 'koeb_dyr', 700);
  check('man kan købe en ko mere', await G(page, 'st.dyr.koeer.n') === foerKo + 1, foerKo + ' -> ' + await G(page, 'st.dyr.koeer.n'));
  await ryd(page);
  /* spinderiet selv */
  await page.evaluate(() => { const KG = window.KG, p = KG.BYG_PLADS.spinderi; KG.G.flyTo(2, 1); KG.G.visVej({ maal: { type: 'byg', id: 'spinderi' } }); }); await sleep(3500);
  await ryd(page); await L.shot(page, 'v313_spinderi');
  const sp = await page.evaluate(() => { const q = window.KG.zones().filter((z) => z.name === 'byg_tap_spinderi').pop(); return q ? [q.x + q.w / 2, q.y + q.h / 2, window.KG.LW, window.KG.H] : null; });
  check('opgavepilen finder spinderiet på sin nye plads', !!sp && sp[0] > 0 && sp[0] < sp[2] && sp[1] > 100 && sp[1] < sp[3], JSON.stringify(sp));
  check('spinderiet kan trykkes på', /spinderi/.test(await rammer(page, 'byg_tap_spinderi')), await rammer(page, 'byg_tap_spinderi'));

  /* 2. backup: indstillingerne */
  await page.evaluate(() => window.KG.open(window.KG.LAG.indstil())); await sleep(500); await L.shot(page, 'v313_indstillinger');
  await L.tap(page, 'backup', 600); check('backup åbner fra indstillingerne', await G(page, "k.layer === 'backup'")); await L.shot(page, 'v313_backup');
  const dl = fs.mkdtempSync(path.join(os.tmpdir(), 'kgbackup-')), cdp = await page.createCDPSession();
  await cdp.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dl, browserContextId: page.browserContext().id });
  await L.tap(page, 'backup_gem', 1500);
  const fil = fs.readdirSync(dl).find((f) => /^backup-engly-\d{4}-\d\d-\d\d\.txt$/.test(f)); check('Gem lægger en fil i Overførsler', !!fil, fs.readdirSync(dl).join());
  const sti = path.join(dl, fil || ''), indhold = fil ? JSON.parse(fs.readFileSync(sti, 'utf8')) : {};
  check('filen rummer hele gården', indhold.app === 'kloevergaarden' && indhold.data && indhold.data.soe && indhold.data.dyr.koeer.n === foerKo + 1 && indhold.niveau >= 12);
  await L.shot(page, 'v313_backup_gemt');
  check('en backup ændrer ikke gården ved indlæsning', await page.evaluate(() => { const KG = window.KG, a = JSON.stringify(KG.STATE.migrate(JSON.parse(JSON.stringify(KG.st)), KG.now())), q = KG.BACKUP.laes(KG.BACKUP.pak()); return q.ok && JSON.stringify(q.st) === a; }));

  /* 3. Send bruger telefonens delemenu med filen */
  await page.evaluate(() => { window.__delt = null; Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true }); Object.defineProperty(navigator, 'share', { configurable: true, value: (o) => { window.__delt = { n: o.files.length, navn: o.files[0].name, stoer: o.files[0].size }; return Promise.resolve(); } }); });
  await L.tap(page, 'backup_send', 500);
  const delt = await page.evaluate(() => window.__delt); check('Send åbner delemenuen med filen', !!delt && delt.n === 1 && delt.stoer > 1000, JSON.stringify(delt));

  /* 4. browserdata ryddet: hent gården fra forsiden på en tom telefon */
  const p2 = await L.newPage('?jul=0'); await L.shot(p2, 'v313_forside_tom');
  check('tom telefon: ingen gård', await G(p2, '!st.figur'));
  await L.tap(p2, 'backup', 600); check('backup åbner fra forsiden', await G(p2, "k.layer === 'backup'")); await L.shot(p2, 'v313_backup_tom');
  const hent = async (p, f) => { const [vaelger] = await Promise.all([p.waitForFileChooser({ timeout: 5000 }), L.tap(p, 'backup_hent', 300)]); await vaelger.accept([f]); await sleep(700); };
  const skidt = path.join(dl, 'skidt.txt'); fs.writeFileSync(skidt, 'hej'); await hent(p2, skidt);
  check('en forkert fil afvises, og gården røres ikke', await G(p2, "k.layer === 'backup' && !st.figur") && await page.evaluate(() => { const B = window.KG.BACKUP, o = JSON.parse(B.pak()); return !B.laes('{').ok && !B.laes(JSON.stringify({ app: 'kloevergaarden', format: 1, data: {} })).ok && !B.laes(JSON.stringify(Object.assign(o, { data: Object.assign({}, o.data, { v: 999 }) }))).ok; }));
  await L.shot(p2, 'v313_forkert_fil');
  await hent(p2, sti); check('filen viser gården, før den hentes', await G(p2, "k.layer === 'backup_hent'")); await L.shot(p2, 'v313_hent_tom');
  await L.tap(p2, 'backup_ja', 300); await waitScr(p2, 'gaard'); await sleep(600);
  check('gården er tilbage', await G(p2, "st.navn === 'Alma' && st.gaard === 'Engly' && st.dyr.koeer.n === " + (foerKo + 1) + ' && !!st.soe'));
  await p2.reload({ waitUntil: 'load' }); await p2.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading); check('den ligger der også efter genindlæsning', await G(p2, "st.gaard === 'Engly'"));

  /* 5. er der en gård i forvejen, skal man holde knappen nede, og det kan fortrydes */
  await p2.evaluate(() => { window.KG.st.gaard = 'Solgaarden'; window.KG.st.moenter = 77; window.KG.save(); });
  await L.tap(p2, 'backup', 600); await hent(p2, sti); await L.shot(p2, 'v313_hent_skift');
  await L.tap(p2, 'backup_hold', 500); check('et kort tryk skifter ikke gård', await G(p2, "st.gaard === 'Solgaarden' && k.layer === 'backup_hent'"));
  const hold = async () => { const z = await p2.evaluate(() => window.__kg.pt('backup_hold')), q = await L.toClient(p2, z[0], z[1]); await p2.touchscreen.touchStart(q.x, q.y); await sleep(2200); await p2.touchscreen.touchEnd(); await waitScr(p2, 'gaard'); await sleep(700); };
  await hold(); check('hold henter gården', await G(p2, "st.gaard === 'Engly'"));
  await ryd(p2); await p2.evaluate(() => window.KG.open(window.KG.LAG.backup())); await sleep(500); await L.shot(p2, 'v313_fortryd');
  await L.tap(p2, 'backup_fortryd', 600); await hold(); check('fortryd giver den gamle gård tilbage', await G(p2, "st.gaard === 'Solgaarden' && st.moenter < 1000"));

  /* 6. Søen: de sidste billeder er i brug */
  check('Søens billeder og backup-ikonerne findes', await page.evaluate(() => ['ikon_spand', 'ikon_saet_ud', 'ikon_svampekurv', 'ting_net', 'ting_ruse', 'ikon_backup', 'ikon_backup_gem', 'ikon_backup_hent', 'ikon_backup_send'].every((f) => window.KG.DYBDE.har(f))));
  await ryd(page); await page.evaluate(() => window.KG.go('soe')); await waitScr(page, 'soe'); await sleep(1200);
  await page.evaluate(() => { const KG = window.KG; KG.open(KG.SOE_UI && KG.SOE_UI.baad ? KG.SOE_UI.baad() : KG.LAG.soeBaad()); }); await sleep(900); await L.shot(page, 'v313_baad');
  check('ingen fejl i konsollen', !L.errors.length, L.errors.slice(0, 4).join(' | '));
  const r = await L.finish(); console.log(r.failed ? `\n${r.failed} FEJL af ${r.count}` : `\nALT GRØNT (${r.count} tjek)`); process.exit(r.failed ? 1 : 0);
})();
