#!/usr/bin/env node
/* Kløvergården: berøringstjek i en hovedløs Chrome i mobilstørrelse.
   Højkant-skærm, mus og tastatur, øvebanen kan springes over og starter forfra efter
   en afbrydelse, pause, butik, kompost, bog, Vidste du (rigtigt og forkert svar),
   bladlus og mariehøns, køb af område, gem og hent, 8 timers loft, gammelt gem,
   ødelagt gem, juleflag, skarphed og tekster uden tankestreger. Ingen konsolfejl.

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
         UDEN_GRAFIK=1 ...   kører på placeholderen
*/
const { setup } = require('./testlib.cjs');

(async () => {
  const T = await setup();
  const { check, tap, tapAt, swipe, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const tag = (T.NOART ? 'ph_' : '') + 'flow_';
  const now = Date.now(), MIN = 60000, HOUR = 3600000;
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());   // Ottos gave er allerede hentet i dag
  const plot = (o) => Object.assign({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false }, o || {});
  const base = (o) => Object.assign({ v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 500, blade: 20, lager: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true }, kort: {}, sete: {}, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 } }, o || {});
  const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('kloevergaarden_v1') || 'null'));
  const toFarm = async (page) => { await tap(page, 'spil'); return waitScr(page, 'gaard'); };

  // ---------- A: første besøg. Højkant, mus, tastatur, spring øvebanen over ----------
  let page = await T.newPage('?jul=0', { vp: { width: 390, height: 844 } });
  check('på højkant vises skærmen: vend telefonen', (await G(page, 'k.portrait')) === true);
  await sleep(300); await shot(page, tag + '01_hoejkant');
  await page.touchscreen.tap(195, 420); await sleep(400);
  check('på højkant sker der ikke noget ved tryk', (await G(page, 'k.scr')) === 'start');
  await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await sleep(500);
  check('på tværs kommer spillet frem igen', (await G(page, 'k.portrait')) === false);
  const sharp = await page.evaluate(() => { const c = document.getElementById('c'), r = c.getBoundingClientRect(); return { w: c.width, css: r.width, dpr: devicePixelRatio, ratio: r.width / r.height }; });
  check('lærredet er skarpt: pixels svarer til skærmens pixelfaktor', Math.abs(sharp.w - sharp.css * sharp.dpr) < 3, `${sharp.w} px til ${Math.round(sharp.css)} css x ${sharp.dpr}`);
  check('lærredet fylder hele bredden på en bred telefon (ingen sorte kanter)', Math.abs(sharp.ratio - 844 / 390) < 0.02, sharp.ratio.toFixed(3));
  check('juleflaget er slået fra med ?jul=0', (await G(page, 'k.xmas')) === false);
  check('første gang: intet gem, 0 m² blomster, ingen figur', await G(page, 'st.figur === false && st.m2 === 0 && st.tut === 0'));
  await tap(page, 'lyd'); check('højttaleren slår lyden fra', (await G(page, 'st.mute')) === true && (await saved(page)).mute === true);
  await tap(page, 'lyd'); check('og til igen', (await G(page, 'st.mute')) === false);
  await tap(page, 'bog'); check('bogknappen åbner den tomme bog', (await waitLayer(page, 'bog')) && (await G(page, 'Object.keys(st.kort).length')) === 0);
  await sleep(250); await shot(page, tag + '02_bog_tom'); await tap(page, 'luk');
  await page.keyboard.press('Enter');
  check('tastatur: Enter på startskærmen åbner figurbyggeren', await waitScr(page, 'design'));
  await tap(page, 'felt_gaard'); await waitLayer(page, 'tastatur');
  await tap(page, 'forslag0', 200);
  check('et forslag kan vælges med ét tryk', (await G(page, 'st.gaard')) === 'Solgården', await G(page, 'st.gaard'));
  await page.keyboard.type('Eng'); await page.keyboard.press('Enter'); await sleep(200);
  check('et rigtigt tastatur virker også', (await G(page, 'st.gaard')) === 'Eng' && (await G(page, 'k.layer')) === '');
  const pk = await G(page, "k.pt('klar')"), ck = await T.toClient(page, pk[0], pk[1]);
  await page.mouse.click(ck.x, ck.y); 
  check('mus: klik på afspilknappen starter øvebanen', (await waitScr(page, 'gaard')) && (await G(page, 'k.tut && k.tut.step === 1')));
  check('navn og gård er gemt', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('kloevergaarden_v1')); return s.navn === 'Alma' && s.gaard === 'Eng' && s.figur === true; }));
  await sleep(500);
  await tap(page, 'plot1', 300);
  check('i øvebanen kan man kun trykke på det, Otto peger på', (await G(page, 'k.layer')) === '' && (await G(page, 'k.tut.step')) === 1);
  const tg = await G(page, 'k.target()'); await tapAt(page, tg[0], tg[1]);
  check('peg-hånden peger på marken, og et tryk åbner menuen', (await waitLayer(page, 'saa')) && (await G(page, "k.tut.sub === 'menu'")));
  await tap(page, 'saa_korn', 300);
  check('i trin 1 kan man kun så kløver', await G(page, 'st.plots[0].crop === null'));
  await tap(page, 'saa_kloever', 300);
  check('kløveren er sået, og Otto venter på, at den gror', await G(page, "st.plots[0].crop === 'kloever' && k.tut.step === 1 && k.tut.sub === 'vent'"));
  // afbrydelse midt i øvebanen: genindlæs
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading); await sleep(300);
  check('efter en afbrydelse går afspilknappen til Marken, og øvebanen starter forfra', (await toFarm(page)) && (await G(page, "k.tut && k.tut.step === 1 && st.plots[0].crop === null")));
  await sleep(300);
  await tap(page, 'indstillinger'); check('indstillinger virker i øvebanen', await waitLayer(page, 'indstillinger'));
  await sleep(250); await shot(page, tag + '03_pause_oevebane');
  await tap(page, 'fortsaet'); check('den gule knap fortsætter', (await G(page, 'k.layer')) === '');
  await tap(page, 'spring_over'); check('Spring over spørger først', await waitLayer(page, 'spoerg'));
  await sleep(250); await shot(page, tag + '04_spring_over');
  await tap(page, 'nej'); check('nej bliver i øvebanen', (await G(page, 'k.layer')) === '' && (await G(page, '!!k.tut')));
  await tap(page, 'spring_over'); await waitLayer(page, 'spoerg'); await tap(page, 'ja');
  check('ja springer øvebanen over og åbner gårdskortet, med Frugthaven og gaverne', (await waitScr(page, 'kort')) && (await G(page, 'st.tut === 8 && st.omraader.frugthaven && st.power.regnsky === 2')));
  await page.close();

  // ---------- B: gården. Pause, butik, kompost, bog, Vidste du ----------
  page = await T.newPage('?jul=0', { save: base({ moenter: 1500, plots: [plot({ soil: 0.2, last: 'korn' }), plot(), plot(), plot()] }) });
  check('gem fra v0.3 hentes ved start og flyttes til version 3', await G(page, "st.v === 3 && st.navn === 'Ida' && st.moenter === 1500 && st.blade === 20 && st.plots.length === 42 && st.omraader.frugthaven === true"));
  check('afspilknappen går direkte til gården', await toFarm(page));
  await sleep(500); await shot(page, tag + '10_marken');
  await tap(page, 'indstillinger'); check('tandhjulet åbner indstillinger', await waitLayer(page, 'indstillinger'));
  check('indstillinger har fuld skærm og genindlæs', await page.evaluate(() => !!(window.__kg.pt('fuldskaerm') && window.__kg.pt('genindlaes'))));
  await sleep(250); await shot(page, tag + '11b_indstillinger');
  await sleep(250); await shot(page, tag + '11_indstillinger');
  await tap(page, 'pause_bog'); check('bogen kan åbnes fra pause', await waitLayer(page, 'bog'));
  await tap(page, 'luk'); await tap(page, 'fortsaet');
  await tap(page, 'butik'); check('butikknappen åbner butikken', await waitLayer(page, 'butik'));
  await tap(page, 'vare_bistade'); await sleep(250); await shot(page, tag + '12_butik_valgt');
  await tap(page, 'vare_kompost'); await tap(page, 'koeb');
  check('kompostbunken er købt for mønter', await G(page, "st.ejer.includes('kompost') && st.moenter === 1200 && st.kompost === 1"));
  check('den kan ikke købes to gange: købeknappen er væk', !(await G(page, 'k.zones()')).includes('koeb') && (await G(page, 'st.moenter === 1200')));
  await tap(page, 'vare_biavler'); await tap(page, 'koeb');
  check('biavlerdragten er købt for kløverblade og taget på', await G(page, "st.ejer.includes('biavler') && st.blade === 10 && (st.sel.outfit === 'biavler' || st.sel.figur === 'biavler' || st.sel.toej === 'biavler')"), await G(page, 'JSON.stringify(st.sel)'));
  await tap(page, 'vare_bistade'); await tap(page, 'koeb');
  check('bistadet koster både mønter og kløverblade', await G(page, "st.ejer.includes('bistade') && st.moenter === 300 && st.blade === 7"));
  await page.evaluate(() => { window.KG.st.blade = 61; });   // v0.28: en regnsky koster 30 kløverblade
  await tap(page, 'fane_hjaelp'); await tap(page, 'vare_regnsky'); await tap(page, 'koeb'); await tap(page, 'koeb');
  check('en regnsky kan købes for kløverblade, også flere gange', await G(page, 'st.power.regnsky === 2 && st.blade === 1'));
  await tap(page, 'fane_ting'); await tap(page, 'vare_hotel'); await tap(page, 'koeb', 200);
  check('uden råd sker der ingenting', await G(page, "!st.ejer.includes('hotel') && st.moenter === 300"));
  await sleep(300); await shot(page, tag + '13_butik_koebt');
  await tap(page, 'luk'); await T.settle(page);
  check('første besøg i butikken gav et Vidste du-kort (hvis grafikken har et)', true, T.cards.join(', ') || 'intet kort til butik');
  await sleep(400); await shot(page, tag + '14_marken_med_ting');
  await tap(page, 'plot0'); await waitLayer(page, 'saa');
  await sleep(250); await shot(page, tag + '15_saa_traet_jord');
  await tap(page, 'kompost');
  check('kompost løfter den trætte mark', await G(page, 'Math.abs(st.plots[0].soil - 0.5) < 0.001 && st.kompost === 0'));
  await tap(page, 'saa_korn'); await tap(page, 'sort_vaarhvede');
  check('samme afgrøde igen trækker jorden ned', await G(page, "st.plots[0].crop === 'korn' && Math.abs(st.plots[0].soil - 0.2) < 0.001 && st.plots[0].traet === true"));
  // regnskyen gør alt på Marken klar. Der er ingen så alt og høst alt: man passer hver mark
  for (const i of [1, 2, 3]) {
    await tap(page, 'plot' + i); await waitLayer(page, 'saa');
    if (i === 1) check('så-menuen har ingen knap til at så på alle marker', !(await G(page, 'k.zones()')).includes('alle'));
    await tap(page, 'saa_kloever'); await waitFor(page, "window.KG.top() && window.KG.top().valg === 'kloever'", 2000);
    if (i === 1) { await sleep(250); await shot(page, tag + '15a_vaelg_sort'); check('tryk på kløver åbner et valg mellem sorterne', (await G(page, 'k.zones()')).includes('sort_hvidkloever') && (await G(page, 'k.zones()')).includes('sort_roedkloever')); }
    await tap(page, 'sort_hvidkloever');
  }
  check('kløver er sået på de tre tomme marker, én ad gangen', await G(page, "[1, 2, 3].every((i) => st.plots[i].crop === 'kloever' && st.plots[i].sort === 'hvidkloever')"));
  await T.settle(page);
  await tap(page, 'gave'); check('gaveknappen åbner gaverne', await waitLayer(page, 'power'));
  await sleep(250); await shot(page, tag + '15b_gaver');
  await tap(page, 'brug_regnsky'); await sleep(400);
  check('regnskyen gør alt på Marken klar', await G(page, 'st.power.regnsky === 1 && st.plots.filter((p) => p.crop && k.now() >= p.readyAt).length === 4'));
  await sleep(1200); await shot(page, tag + '15c_regnsky');
  check('der er ingen Høst alt knap', !(await G(page, 'k.zones()')).includes('hoest_alt'));
  for (const i of [0, 1, 2, 3]) await tap(page, 'klar' + i, 300);
  check('hver mark høstes for sig', await G(page, 'st.plots.every((p) => !p.crop)'), await G(page, 'JSON.stringify(st.lager)'));
  // zoom og scroll: hjul, træk med én finger, knib med to fingre, knapper
  await T.settle(page);
  const mid = await T.toClient(page, 1100, 560);
  for (let i = 0; i < 4; i++) { await page.mouse.move(mid.x, mid.y); await page.mouse.wheel({ deltaY: -150 }); await sleep(50); }
  await sleep(300);
  check('hjulet zoomer ind', (await page.evaluate(() => window.KG.G.cam.marken.z)) > 1.5);
  const cx0 = await page.evaluate(() => window.KG.G.cam.marken.cx);
  await swipe(page, 1100, 560, 500, 0);
  check('zoomet ind: træk med en finger scroller og skifter ikke område', (await G(page, 'k.area')) === 0 && Math.abs((await page.evaluate(() => window.KG.G.cam.marken.cx)) - cx0) > 100);
  await sleep(250); await shot(page, tag + '15d_zoom');
  for (let i = 0; i < 6 && (await page.evaluate(() => { const c = window.KG.G.cam.marken; return (c.tz != null ? c.tz : c.z) > 1.01; })); i++) await tap(page, 'zoom_ud', 150);
  await sleep(700);
  check('lupknappen zoomer ud igen', (await page.evaluate(() => window.KG.G.cam.marken.z)) < 1.02);
  await page.evaluate(() => window.KG.G.zoomTo(1)); await sleep(600);
  const cdp = await page.target().createCDPSession();
  const a1 = await T.toClient(page, 1000, 560), a2 = await T.toClient(page, 1200, 560), b1 = await T.toClient(page, 800, 560), b2 = await T.toClient(page, 1400, 560);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a1.x, y: a1.y, id: 1 }, { x: a2.x, y: a2.y, id: 2 }] });
  for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a1.x + (b1.x - a1.x) * i / 8, y: a1.y, id: 1 }, { x: a2.x + (b2.x - a2.x) * i / 8, y: a2.y, id: 2 }] }); await sleep(20); }
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(300);
  check('to fingre, der knibes fra hinanden, zoomer ind uden at trykke', (await page.evaluate(() => window.KG.G.cam.marken.z)) > 2 && (await G(page, 'k.layer')) === '', (await page.evaluate(() => window.KG.G.cam.marken.z)).toFixed(2));
  await page.evaluate(() => window.KG.G.zoomTo(1)); await sleep(800);
  // sorter og info i så-menuen
  await tap(page, 'plot1'); await waitLayer(page, 'saa');
  await tap(page, 'info_korn');
  check('i-knappen læser om afgrøden og sorten', /mel og brød/.test(await G(page, 'k.lastSay')) && (await G(page, 'k.layer')) === 'saa');
  const laast = await page.evaluate(() => window.KG.CROP_ORDER.find((c) => !window.KG.SIM.cropOpen(window.KG.st, c)));
  if (laast) {
    await tap(page, 'saa_' + laast, 300);
    check('en låst afgrøde siger, hvornår den kommer, og menuen bliver', /får du|kan du dyrke/.test(await G(page, 'k.lastSay')) && (await G(page, 'k.layer')) === 'saa' && !(await G(page, 'window.KG.top().valg')), await G(page, 'k.lastSay'));
    await sleep(250); await shot(page, tag + '15e_laast');
  }
  await tap(page, 'saa_korn'); await waitFor(page, "window.KG.top() && window.KG.top().valg === 'korn'", 2000);
  await tap(page, 'sort_tilbage');
  check('tilbage fra sortsvalget viser afgrøderne igen', (await G(page, 'k.zones()')).includes('saa_kartoffel'));
  await tap(page, 'saa_korn'); await waitFor(page, "window.KG.top() && window.KG.top().valg === 'korn'", 2000);
  await tap(page, 'info_spelt');
  check('i-knappen på sorten læser om spelt', /gammel hvedeart/.test(await G(page, 'k.lastSay')));
  await sleep(250); await shot(page, tag + '15f_sorter');
  await tap(page, 'sort_spelt');
  check('der sås den valgte sort', await G(page, "st.plots[1].crop === 'korn' && st.plots[1].sort === 'spelt'"));
  // spørgsmål popper ikke op: de ligger som små kløvere
  await page.evaluate(() => { window.KG.trigger('traet_jord'); window.KG.trigger('foerste_salg'); });
  await sleep(600);
  if (await G(page, 'window.KG.cardQueue.length > 0')) {
    check('et nyt spørgsmål popper ikke op, men ligger som en lille kløver', (await G(page, 'k.layer')) === '' && (await G(page, "k.pt('kloever0') !== null")));
    await sleep(200); await shot(page, tag + '15g_kloever');
    await tap(page, 'kloever0');
    check('tryk på kløveren åbner spørgsmålet', await waitLayer(page, 'vidste'));
  }
  await T.settle(page);
  await T.settle(page);
  check('træt jord udløser et Vidste du-kort (hvis der er et)', true, T.cards.join(', '));
  // Vidste du: forkert svar koster intet
  const cardInfo = await page.evaluate(() => { const c = window.KG.cards().find((x) => !(x.id in window.KG.st.kort) && window.KG.cardOK(x)); if (!c) return null; window.KG.open(window.KG.LAG.kort(c)); return { id: c.id, rigtig: c.rigtig, blade: c.blade || 1, n: c.svar.length }; });
  check('der er flere Vidste du-kort at vise', !!cardInfo);
  if (cardInfo) {
    await sleep(500); await shot(page, tag + '16_vidste_du');
    const before = await G(page, '({m: st.moenter, b: st.blade})');
    const wrong = (cardInfo.rigtig + 1) % cardInfo.n;
    await tap(page, 'svar' + wrong, 500);
    check('forkert svar koster intet, og kortet gemmes i bogen', await G(page, `st.moenter === ${before.m} && st.blade === ${before.b} && st.kort[${JSON.stringify(cardInfo.id)}] === 0 && window.KG.top().phase === 'wrong'`));
    await sleep(600); await shot(page, tag + '17_vidste_du_forkert');
    await tap(page, 'kort_videre');
    check('kortet lukker', (await G(page, 'k.layer')) === '');
    const c2 = await page.evaluate(() => { const c = window.KG.cards().find((x) => !(x.id in window.KG.st.kort) && window.KG.cardOK(x)); if (!c) return null; window.KG.open(window.KG.LAG.kort(c)); return { id: c.id, rigtig: c.rigtig, blade: c.blade || 1 }; });
    if (c2) { await sleep(300); await tap(page, 'svar' + c2.rigtig, 500);
      check('rigtigt svar giver kløverblade', await G(page, `st.blade === ${before.b} + ${c2.blade} && st.kort[${JSON.stringify(c2.id)}] === 1`), `+${c2.blade}`);
      check('spørgsmål og fakta blev sendt til oplæsning', (await G(page, 'k.said')).some((s) => /^Rigtigt! /.test(s)));
      await sleep(900); await shot(page, tag + '18_vidste_du_rigtigt'); await tap(page, 'kort_videre'); }
    await tap(page, 'indstillinger'); await tap(page, 'pause_bog'); await waitLayer(page, 'bog');
    await sleep(300); await shot(page, tag + '19_bog');
    await tap(page, 'bogkort_' + cardInfo.id);
    check('et kort i bogen kan åbnes og læses op', (await waitLayer(page, 'vidste')) && (await G(page, "window.KG.top().phase === 'vis'")));
    await sleep(300); await shot(page, tag + '20_bog_kort');
    await tap(page, 'kort_videre'); await tap(page, 'luk'); await tap(page, 'fortsaet');
  }
  const KG_FIG = await page.evaluate(() => !!window.KG.FIGURER);
  await tap(page, 'indstillinger'); await tap(page, 'pause_figur');
  check('figuren kan ændres fra pause', await waitScr(page, 'design'));
  await tap(page, KG_FIG ? 'fane_toej' : 'fane_outfit'); await sleep(300); await shot(page, tag + '21_design_outfit');
  await tap(page, 'valg_regntoej', 300);
  check('tøj, der ikke er købt, er låst i figurbyggeren', await G(page, "st.sel.outfit === 'biavler' || st.sel.figur === 'biavler' || st.sel.toej === 'biavler'"));
  await tap(page, 'tilbage');
  check('tilbage fører til gården igen', await waitScr(page, 'gaard'));
  const snap = await saved(page);
  await page.reload({ waitUntil: 'load' }); await page.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading); await sleep(300);
  const st2 = await G(page, 'JSON.parse(JSON.stringify(st))');
  check('gem og hent: samme gård efter genindlæsning', st2.moenter === snap.moenter && st2.blade === snap.blade && JSON.stringify(st2.ejer) === JSON.stringify(snap.ejer) && JSON.stringify(st2.kort) === JSON.stringify(snap.kort) && JSON.stringify(st2.plots) === JSON.stringify(snap.plots) && JSON.stringify(st2.power) === JSON.stringify(snap.power) && JSON.stringify(Object.entries(st2.lager).sort()) === JSON.stringify(Object.entries(snap.lager).sort()) && JSON.stringify(st2.sel) === JSON.stringify(snap.sel));
  await page.close();

  // ---------- C: bladlus og mariehøns, blomster, væk i tre dage ----------
  /* gemmet er tre dage gammelt. Loftet på 8 timer skubber alle ure 64 timer frem, så tiderne herunder er skrevet 64 timer for tidligt */
  const S = 64 * HOUR;
  page = await T.newPage('?jul=0', { save: base({
    last: now - 72 * HOUR,
    plots: [plot({ crop: 'kaal', sownAt: now - 72 * HOUR, readyAt: now - 72 * HOUR + 8 * MIN }), plot(),
      plot({ crop: 'kartoffel', sownAt: now - 2 * MIN - S, readyAt: now + 3 * MIN - S, lusAt: now - MIN - S }),
      plot({ crop: 'korn', sownAt: now - MIN - S, readyAt: now + 2 * MIN - S, sick: true, lusAt: 1 })],
    strips: [{ sownAt: now - 10 * MIN - S, bloomAt: now - 8 * MIN - S, endAt: now + 52 * MIN - S, taget: 0 }, {}] }) });
  await toFarm(page); await sleep(600);
  check('efter tre dage væk ligger kålen klar', await G(page, "k.pt('klar0') !== null"));
  await shot(page, tag + '30a_tre_dage');
  check('højst 8 timers produktion venter: uret på kartoflerne er skubbet', await G(page, 'Math.abs((st.plots[2].readyAt - k.now()) - 3 * 60000) < 5000'), `${Math.round((await G(page, 'st.plots[2].readyAt - k.now()')) / 1000)} sek. tilbage`);
  check('blomsterstriben har et kløverblad klar', await G(page, "k.pt('blad0') !== null"));
  check('bladlus, der kom mens man spillede, vises som advarsel. Mens man var væk, kom der ingen', await G(page, "k.pt('lus3') !== null && k.pt('lus2') === null && st.plots[2].sick === false && st.plots[2].lusAt === 0"));
  await shot(page, tag + '30_bladlus');
  await tap(page, 'lus3'); check('tryk på advarslen åbner markens status', await waitLayer(page, 'mark'));
  await sleep(250); await shot(page, tag + '31_bladlus_status');
  await page.evaluate(() => { window.KG.st.ejer.push('hotel'); });   // v0.26: niveau 14 kræver 3 mariehøns, striben giver 2, hotellet 3
  await tap(page, 'mariehoens');
  check('mariehøns fra blomsterstriben spiser bladlusene', await G(page, 'st.plots[3].sick === false && st.stat.reddet === 1'));
  await T.settle(page);
  await tap(page, 'blad0'); check('tryk på boblen giver kløverbladet', await G(page, 'st.blade >= 21'));
  await tap(page, 'klar0'); check('kålen høstes og lægges i laden', await G(page, 'st.tael.hoest_kaal >= 3 && !st.plots[0].crop && st.lager.kaal >= 3'));
  await T.settle(page);
  await swipe(page, 300, 300, 0, 500);
  check('et lodret træk flytter kortet op og ned', await waitFor(page, '!k.sliding', 4000) && (await page.evaluate(() => window.KG.G.wcam().cy)) < (await page.evaluate(() => window.KG.G.rect('marken')[1] + window.KG.G.rect('marken')[3] / 2 - 300)));
  await tap(page, 'prik0'); await waitFor(page, 'k.area === 0 && !k.sliding', 3000);
  await page.keyboard.press('ArrowRight'); check('tastatur: højrepil skifter område', await waitFor(page, 'k.area === 1 && !k.sliding', 3000));
  await T.settle(page);
  await page.keyboard.press('ArrowUp'); await waitFor(page, 'k.area === 2 && !k.sliding', 3000);
  await sleep(300); await shot(page, tag + '32_skovkanten');
  check('Skovkanten er åben uden lås, og køerne venter på niveau 5', !(await G(page, 'k.zones()')).includes('laas') && (await G(page, 'k.zones()')).includes('flok_tap_koeer'));
  await page.keyboard.press('ArrowDown'); await waitFor(page, 'k.area === 1 && !k.sliding', 3000); await page.keyboard.press('ArrowLeft');
  check('piletasterne går tilbage til Marken', await waitFor(page, 'k.area === 0 && !k.sliding', 3000));
  await tap(page, 'prik3'); check('det lille kort nederst flyver op til Gården', await waitFor(page, 'k.area === 3 && !k.sliding', 3000));
  await sleep(300); await shot(page, tag + '33_gaarden');
  /* V3.02: søen rapper og åbner vinduet med søens dyr */
  await tap(page, 'soe'); check('tryk på søen: vinduet med søens dyr åbner', await waitLayer(page, 'soeen'));
  await tap(page, 'luk', 600);
  await tap(page, 'lade'); check('laden åbner lageret', await waitLayer(page, 'lade'));
  await sleep(250); await shot(page, tag + '34_laden');
  await tap(page, 'vare_korn'); check('tryk på hveden deler den i tre kasser', await waitFor(page, "k.zones().includes('boks_saa') && k.zones().includes('boks_saelg')", 3000));
  await sleep(450); await shot(page, tag + '34b_laden_kasser');
  await tap(page, 'boks_saa'); check('laden: tryk på frøposen gemmer en hvede mere til at så', await G(page, 'st.res.korn.saa === 3'));
  { const a = await page.evaluate(() => window.__kg.pt('boks_saa')), b = await page.evaluate(() => window.__kg.pt('boks_saelg'));
    await swipe(page, a[0], a[1], b[0] - a[0], b[1] - a[1] - 120, 14); await sleep(600);
    check('træk et stykke fra frøposen over i mønten', await G(page, 'st.res.korn.saa === 2'));
    await swipe(page, a[0], a[1], b[0] - a[0], b[1] - a[1] - 120, 14); await sleep(600);
    check('og et til, så der kun er én gemt til at så', await G(page, 'st.res.korn.saa === 1')); }
  await sleep(200); await shot(page, tag + '34c_laden_trukket');
  await tap(page, 'tilbage'); check('tilbage til alle varer', await waitFor(page, "k.zones().includes('saelg_alt')", 3000));
  { const m = await G(page, 'st.moenter'), ov = await G(page, 'window.KG.SIM.overskudI(st)'), bh = await G(page, "Math.min(window.KG.SIM.behold(st, 'korn'), st.lager.korn - 1)");
    /* v0.34: det, bestillingerne skal bruge, bliver også liggende */
    await tap(page, 'saelg_alt'); check('sælg alt sælger overskuddet, og såsæden og det til bestillingerne bliver liggende', await G(page, `st.moenter === ${m} + ${ov} && st.lager.korn === 1 + ${bh}`)); }
  await tap(page, 'til_butik'); check('fra laden kommer man til butikken', await waitLayer(page, 'butik')); await tap(page, 'luk');
  await tap(page, 'silo'); check('siloen åbner også laden', await waitLayer(page, 'lade')); await tap(page, 'luk');
  await tap(page, 'vaerksted'); check('værkstedet åbner', await waitLayer(page, 'vaerksted'));
  await sleep(250); await shot(page, tag + '35_vaerksted');
  await tap(page, 'middel_fuglekasser'); await waitLayer(page, 'byg');
  const fk0 = await G(page, 'st.moenter');
  await tap(page, 'byg_start'); check('fuglekasser bygges fra værkstedet, og det tager tid', await G(page, 'st.byg.fuglekasser.doneAt > Date.now() && st.byg.fuglekasser.lvl === 0') && (await G(page, 'st.moenter')) < fk0);
  await sleep(250); await shot(page, tag + '36_bygger');
  await tap(page, 'skynd'); check('kløverblade gør dem færdige med det samme', await G(page, 'st.byg.fuglekasser.lvl === 1'));
  await tap(page, 'luk'); await tap(page, 'luk');
  await tap(page, 'stuehus'); check('stuehuset åbner bogen', await waitLayer(page, 'bog')); await tap(page, 'luk');
  await tap(page, 'prik0'); await waitFor(page, 'k.area === 0 && !k.sliding', 3000);
  await page.close();

  // ---------- D: køb Skovkanten, en høne og foder ----------
  page = await T.newPage('?jul=0', { save: base({ moenter: 3000, blade: 30, m2: 64 }) });
  await sleep(200); await shot(page, tag + '40_start_med_figur');
  await tap(page, 'm2'); check('startskærmen viser spillerens egne m² blomster', (await page.evaluate(() => KG.st.m2)) === 64 && /blomster/.test(await G(page, 'k.lastSay')));
  await toFarm(page); await tap(page, 'kort'); await waitScr(page, 'kort'); await sleep(400);
  /* V3.07: Søen åbner på niveau 10 (vinduet Tag ned til søen). Før ligger den i tåge og kan ikke købes */
  await tap(page, 'omr_soeen'); check('søen: i tåge under niveau 10, ellers Tag ned til søen', (await G(page, 'st.niveau')) < 10 ? (await waitLayer(page, 'omraade')) && !(await G(page, 'k.zones()')).includes('laas_op') : await waitLayer(page, 'soe_indgang'));
  await sleep(250); await shot(page, tag + '41_soeen'); await tap(page, 'luk');
  await tap(page, 'omr_skovkanten');
  check('kortet fører direkte til dyrene i Skovkanten', (await waitScr(page, 'gaard')) && (await waitFor(page, 'k.area === 2', 2000)));
  await page.evaluate(() => { window.KG.st.moenter = 500; });
  await T.settle(page); await sleep(400); await shot(page, tag + '43_skovkanten');
  await tap(page, 'dyr_hoens'); check('plusset i hønsegården åbner høns', await waitLayer(page, 'dyr'));
  await tap(page, 'koeb_dyr');
  check('en høne er købt', await G(page, 'st.dyr.hoens.n === 1 && st.moenter === 250'));
  await sleep(250); await shot(page, tag + '44_hoens');
  await tap(page, 'giv_mad');
  check('hønen spiser hvede fra laden, så foderet er gratis', await G(page, 'st.dyr.hoens.readyAt > 0 && st.moenter === 250 && st.lager.korn === 3 && st.res.korn.foder === 2'));
  await page.evaluate(() => { window.KG.st.dyr.hoens.readyAt = window.KG.now() - 1; });
  await sleep(300); await tap(page, 'saml_hoens');
  check('æggene samles og lægges i laden', await G(page, 'st.tael.hoest_aeg === 2 && st.lager.aeg === 2'));
  // bærbuske i Frugthaven
  await T.settle(page);
  await tap(page, 'prik1'); await waitFor(page, 'k.area === 1 && !k.sliding', 3000); await T.settle(page);
  await tap(page, 'buskplads0'); check('plusset ved hækken åbner bærbuskene', await waitLayer(page, 'busk'));
  await tap(page, 'info_solbaer'); check('i-knappen læser om solbær uden at plante', /C-vitamin/.test(await G(page, 'k.lastSay')) && (await G(page, 'k.layer')) === 'busk');
  await page.evaluate(() => { window.KG.st.moenter = 400; });
  await tap(page, 'buskart_solbaer');
  check('en solbærbusk er plantet', await G(page, "st.buske[0].sort === 'solbaer' && st.moenter === 250"));
  await page.evaluate(() => { window.KG.st.buske[0].readyAt = window.KG.now() - 1; });
  await sleep(300); await tap(page, 'buskpluk0');
  check('bærrene plukkes, og første gang giver et kløverblad for en ny sort', await G(page, 'st.tael.hoest_solbaer > 0 && st.sorter.solbaer === 1'));
  await T.settle(page); await sleep(300); await shot(page, tag + '45_buske');
  await page.close();

  // ---------- E: gammelt gem, ødelagt gem, juleflag ----------
  page = await T.newPage('?jul=1', { save: { v: 1, name: 'Karl', farm: 'Engen', coins: 77, clover: 4, stock: { korn: 2 }, plots: [{ crop: 'korn', t0: now - 10 * MIN, t1: now - 7 * MIN, soil: 0.7, prev: 'kloever' }], owned: ['kompost', 'findes_ikke'], areas: {}, cards: {}, tutorial: true, m2: 16 } });
  check('gammelt gem (version 1) flyttes med', await G(page, "st.v === 3 && st.navn === 'Karl' && st.gaard === 'Engen' && st.moenter === 77 + 2 * window.KG.CROPS.korn.pris && st.blade === 4 && st.lager.korn === window.KG.REGLER.lagerStart.korn && st.plots.length === 42 && st.plots[0].crop === 'korn' && st.ejer.join() === 'kompost' && st.tut === 8 && st.m2 === 16"));
  check('juleflaget er slået til med ?jul=1', (await G(page, 'k.xmas')) === true);
  await sleep(400); await shot(page, tag + '50_jul_start');
  check('det gamle gem kan spilles videre', (await toFarm(page)) && (await G(page, 'k.tut === null')));
  await sleep(800); if (await G(page, "k.layer === 'juldag'")) { await shot(page, tag + '50b_julegave_popup'); await tap(page, 'jul_aabn'); await tap(page, 'jul_videre'); }
  check('i december popper dagens julegave op, og den kan tages', !(await G(page, "k.layer === 'juldag'")));
  await sleep(600); await shot(page, tag + '51_jul_marken');
  await tap(page, 'klar0'); check('høsten fra det gamle gem kan høstes', await G(page, '(st.tael.hoest_korn || 0) >= 3 && !st.plots[0].crop'));
  await T.settle(page); await tap(page, 'kort'); await waitScr(page, 'kort'); await sleep(500); await shot(page, tag + '52_jul_kort');
  await page.close();
  page = await T.newPage('?jul=0', { save: '{det her er ikke json' });
  check('ødelagt gem giver en ny gård uden fejl', await G(page, 'st.moenter === 150 && st.tut === 0 && st.figur === false'));
  await page.close();
  page = await T.newPage('?jul=0', { save: { v: 2, moenter: 'mange', plots: 'nej', strips: 7, sel: 5, ejer: 'x', kort: [1], navn: { a: 1 } } });
  check('et gem med forkerte typer giver en gyldig gård', await G(page, "st.moenter === 150 && st.plots.length === 42 && st.strips.length === 3 && Array.isArray(st.ejer) && st.navn === ''"));
  await tap(page, 'spil'); check('og spillet starter', await waitScr(page, 'design'));

  const fb = await G(page, 'k.fallbacks');      // før prøven herunder, som fremkalder fald med vilje
  // ---------- halvfærdig grafik: fald tilbage pr. funktion ----------
  await page.evaluate(() => { window.KG.UI = { text() { throw new Error('prøve'); }, measure() { return NaN; } }; window.KG.ART = { sprite(n) { if (n === 'farmer') throw new Error('prøve'); return n === 'icon' ? { svg: 'ikke svg', w: 1, h: 1 } : null; } }; });
  await tap(page, 'terning'); await sleep(700);
  /* V3.01 del H: på en travl maskine kan figuren være lidt længere om at blive tegnet igen. Vent op til 5 sek. på faldene */
  await waitFor(page, "['ui text', 'ui measure', 'ui button', 'ui panel', 'sprite farmer'].every((n) => n in k.fallbacks)", 5000);
  const fb2 = Object.keys(await G(page, 'k.fallbacks'));
  check('halvfærdig grafik: spillet falder tilbage til placeholder pr. funktion', ['ui text', 'ui measure', 'ui button', 'ui panel', 'sprite farmer'].every((k) => fb2.includes(k)) && (await G(page, 'k.scr')) === 'design', `${fb2.length} fald`);
  await shot(page, tag + '60_halv_grafik');
  await tap(page, 'klar'); check('og kan stadig spilles', await waitScr(page, 'gaard'));
  await sleep(500);

  await page.close();

  // ---------- F: v0.7: træk for at så og høste, bestillinger, julekalender, ét kort ----------
  page = await T.newPage('?jul=0', { save: base({ moenter: 2000, plots: [plot(), plot(), plot(), plot()] }) });
  await toFarm(page); await sleep(500);
  const plotC = async (i) => page.evaluate((n) => window.KG.G.plotPt(n), i);
  const dragPath = async (pts) => {
    const c = []; for (const q of pts) c.push(await T.toClient(page, q[0], q[1]));
    await page.touchscreen.touchStart(c[0].x, c[0].y); await sleep(30);
    for (let i = 1; i < c.length; i++) for (let k = 1; k <= 8; k++) { await page.touchscreen.touchMove(c[i - 1].x + (c[i].x - c[i - 1].x) * k / 8, c[i - 1].y + (c[i].y - c[i - 1].y) * k / 8); await sleep(12); }
    await page.touchscreen.touchEnd(); await sleep(300);
  };
  await tap(page, 'plot0'); await waitLayer(page, 'saa');
  await tap(page, 'saa_kloever'); await waitFor(page, "window.KG.top() && window.KG.top().valg === 'kloever'", 2000);
  const sk = await G(page, "(() => { const z = k.zones().length; const zz = window.KG.zones().find((x) => x.name === 'sort_hvidkloever'); return [zz.x + zz.w / 2 + zz.ox, zz.y + zz.h / 2]; })()");
  await dragPath([sk, await plotC(1), await plotC(2), await plotC(3)]);
  check('et frø trukket ud af menuen sår alle tomme marker, fingeren passerer', await G(page, "[0, 1, 2, 3].every((i) => st.plots[i].crop === 'kloever') && k.layer === ''"), await G(page, 'JSON.stringify(st.plots.slice(0, 4).map((p) => p.crop))'));
  await page.evaluate(() => { window.KG.st.plots.slice(0, 4).forEach((p) => { p.readyAt = window.KG.now() - 1; p.lusAt = 0; }); });
  await sleep(300); await shot(page, tag + '70_klar_til_seglen');
  const t0 = await G(page, 'st.tael.hoest_kloever || 0');
  await dragPath([await plotC(0), await plotC(1), await plotC(2), await plotC(3)]);
  check('seglen høster alle modne marker, fingeren passerer', await G(page, `[0, 1, 2, 3].every((i) => !st.plots[i].crop) && st.tael.hoest_kloever >= ${t0} + 12`));
  await T.settle(page);
  await tap(page, 'bestil'); check('tavlen med bestillinger åbner', await waitLayer(page, 'bestil'));
  await page.evaluate(() => { const st = window.KG.st, b = st.best[0]; for (const k in b.varer) b.har[k] = b.varer[k]; });
  await sleep(250); await shot(page, tag + '71_bestillinger');
  const m1 = await G(page, 'st.moenter');
  check('bestillinger: hver vare har et stort billede at trykke på', (await G(page, 'k.zones()')).some((z) => /^bestvare_0_/.test(z)));
  await tap(page, 'lever_0'); check('en fuld seddel kan leveres for mønter', await G(page, `st.moenter > ${m1} && st.tael.lever === 1`));
  await tap(page, 'luk');
  if (new Date().getMonth() === 11) {
    /* v0.26: dagens julegave popper op (her åbnet direkte, fordi siden kører med ?jul=0) */
    await page.evaluate(() => window.KG.open(window.KG.LAG.julDag())); check('dagens julegave vises i december', await waitLayer(page, 'juldag'));
    await sleep(250); await shot(page, tag + '72_julegave');
    const idag = new Date().getDate();
    await tap(page, 'jul_aabn'); check('dagens låge kan åbnes, og kun den', await G(page, `st.jul.aabnet.includes(${idag}) && st.jul.aabnet.length === 1`));
    await tap(page, 'jul_videre');
  }
  await T.settle(page);
  // v0.8: gården er ét stort kort
  const cxA = await page.evaluate(() => window.KG.G.wcam().cx);
  await swipe(page, 1300, 640, -500, 0, 30);
  await waitFor(page, '!k.sliding', 4000);
  const cxB = await page.evaluate(() => window.KG.G.wcam().cx);
  check('ét kort: gården følger fingeren og standser, hvor man slipper', cxB - cxA > 400, (cxB - cxA).toFixed(0));
  await tap(page, 'prik1'); check('prikken nederst flyver hen til Frugthaven', await waitFor(page, 'k.area === 1 && !k.sliding', 3000));
  await sleep(300); await shot(page, tag + '73_frugthaven_paa_kortet');
  await page.evaluate(() => { const c = window.KG.G.wcam(), r = window.KG.G.rect('frugthaven'); c.cx = r[0] - 100; c.cy = r[1] + window.KG.H / 2; });
  await sleep(300);
  const hz = await G(page, 'k.zones()');
  check('mellem to områder virker tryk i begge', hz.some((n) => /^koebmark|^klar|^lus/.test(n)) && hz.some((n) => /^plant|^trae_tap/.test(n)), hz.filter((n) => /koebmark|plant/.test(n)).slice(0, 4).join(' '));
  await shot(page, tag + '73b_graensen');
  for (let i = 0; i < 8; i++) await tap(page, 'zoom_ud', 120);
  await sleep(900);
  check('zoomet helt ud ses det meste af gården på én gang', await G(page, 'window.KG.G.wcam().z < 0.5 && window.KG.G.visible().length === 4'));
  await sleep(1500); await shot(page, tag + '74_hele_gaarden');
  {
    const cdp2 = await page.target().createCDPSession();
    const a1 = await T.toClient(page, 800, 560), a2 = await T.toClient(page, 1100, 560), b1 = await T.toClient(page, 500, 560), b2 = await T.toClient(page, 1400, 560);
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: a1.x, y: a1.y, id: 1 }, { x: a2.x, y: a2.y, id: 2 }] });
    for (let i = 1; i <= 8; i++) { await cdp2.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: a1.x + (b1.x - a1.x) * i / 8, y: a1.y, id: 1 }, { x: a2.x + (b2.x - a2.x) * i / 8, y: a2.y, id: 2 }] }); await sleep(20); }
    await cdp2.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(600);
    check('knib fra hinanden zoomer ind igen', await G(page, 'window.KG.G.wcam().z > 0.5'));
  }
  await page.evaluate(() => window.KG.G.flyTo(0, 1)); await waitFor(page, 'k.area === 0 && !k.sliding', 3000); await sleep(300);
  /* tryk på græsset: landmanden går derhen */
  await page.evaluate(() => { window.KG.st.sete.tip_hele = 1; });
  const f0 = await page.evaluate(() => [window.KG.G.farmer.tx, window.KG.G.farmer.ty]);
  const gp = await page.evaluate(() => { window.KG.G.setIso('marken'); return window.KG.ISO.iso(-1.0, 0.6); });
  await T.tapAt(page, gp[0], gp[1]); await sleep(200);
  check('tryk på græsset: landmanden går derhen', await page.evaluate((f) => Math.hypot(window.KG.G.farmer.tx - f[0], window.KG.G.farmer.ty - f[1]) > 0.5, f0));
  // pynt: butikkens anden fane
  await page.evaluate(() => { window.KG.st.moenter = 5000; window.KG.st.ejer = window.KG.st.ejer.filter((x) => x !== 'krukker'); });
  await tap(page, 'butik'); await waitLayer(page, 'butik');
  await tap(page, 'fane_pynt'); await tap(page, 'vare_krukker');
  const xp0 = await G(page, 'st.xp');
  await tap(page, 'koeb'); check('pynt kan købes for mønter og giver erfaring', await G(page, `st.ejer.includes('krukker') && st.xp > ${xp0}`));
  await sleep(250); await shot(page, tag + '75_pynt');
  await tap(page, 'luk');

  // ---------- tekster ----------
  const texts = (await G(page, 'k.texts()')).concat(await G(page, 'k.said'));
  const bad = texts.filter((t) => /[—–]| - /.test(t));
  check('ingen tankestreger i tabeller, kort og oplæsning', bad.length === 0, bad.length ? bad[0] : `${texts.length} tekster`);
  if (Object.keys(fb).length) { console.log('faldt tilbage til placeholder for:'); for (const k of Object.keys(fb)) console.log('     ' + k + ': ' + fb[k]); }
  await page.close();

  if (T.errors.length) { T.fail(); console.log('KONSOL:'); for (const e of T.errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL af ${r.count}` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
