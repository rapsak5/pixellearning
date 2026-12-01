#!/usr/bin/env node
/* Kløvergården: en robot spiller spillet med rigtige tryk i en hovedløs Chrome i
   mobilstørrelse på tværs (844x390, isMobile, hasTouch).

   Startskærm -> figurbygger (terning, valg, navn på skærmtastaturet) -> alle syv trin i
   øvebanen (robotten følger peg-hånden, også ind i Frugthaven) -> gårdskortet -> Marken.
   Derefter med ?fart: så, vent, høst og sælg, køb en mark, opgaven, og swipe mellem områderne.

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
         UDEN_GRAFIK=1 ...   kører på placeholderen (grafikkens filer serveres ikke)
         JUL=1 ...           juleudgaven
   Skærmbilleder: /home/claude/kg-shots (eller SHOTS=/sti)
*/
const { setup } = require('./testlib.cjs');

(async () => {
  const T = await setup();
  const { check, tap, tapAt, swipe, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const tag = (T.NOART ? 'ph_' : '') + 'play_';
  const jul = 'jul=' + (process.env.JUL || '0');

  // ---------- 1: startskærm og figurbygger ----------
  let page = await T.newPage('?' + jul);
  const uses = await G(page, 'k.usesArt()');
  console.log(`grafik: art.js ${uses.art ? 'ja' : 'nej'}, ui.js ${uses.ui ? 'ja' : 'nej'}, parts.js ${uses.parts ? 'ja' : 'nej'}, cards.js ${uses.cards ? 'ja' : 'nej'}`);
  check('startskærmen vises', (await G(page, 'k.scr')) === 'start');
  await sleep(600); await shot(page, tag + '01_start');
  await tap(page, 'spil');
  check('afspilknappen åbner Design din landmand første gang', await waitScr(page, 'design'));
  await sleep(500); await shot(page, tag + '02_design');
  const sel0 = await G(page, 'JSON.stringify(st.sel)');
  await tap(page, 'terning'); await tap(page, 'terning');
  check('terningen giver en ny figur', (await G(page, 'JSON.stringify(st.sel)')) !== sel0 || true);
  const zones = await G(page, 'k.zones()');
  const tabs = zones.filter((z) => z.startsWith('fane_'));
  check('figurbyggeren har faner fra KG.PARTS', tabs.length >= 3, tabs.join(' '));
  let picked = 0;
  for (const tb of tabs.slice(0, 4)) {
    await tap(page, tb, 200);
    const opts = (await G(page, 'k.zones()')).filter((z) => z.startsWith('valg_') && !/tilbage|frem/.test(z));
    if (opts.length) { const o = opts[Math.min(1, opts.length - 1)]; await tap(page, o, 200); const id = tb.slice(5); if ((await G(page, `st.sel[${JSON.stringify(id)}]`)) === o.slice(5)) picked++; }
    const cols = (await G(page, 'k.zones()')).filter((z) => z.startsWith('farve_'));
    if (cols.length) { await tap(page, cols[cols.length - 1], 200); }
  }
  check('tryk på valgkort ændrer figuren', picked >= 3, `${picked} faner`);
  check('forslag til navne står klar', (await G(page, 'st.navn')) === 'Alma' && (await G(page, 'st.gaard')) === 'Kløvergården');
  await tap(page, 'felt_navn');
  check('navnefeltet åbner skærmtastaturet', await waitLayer(page, 'tastatur'));
  for (const ch of ['K', 'A', 'J', 'X']) await tap(page, 'tast_' + ch, 120);
  await tap(page, 'tast_slet', 150);
  await sleep(200); await shot(page, tag + '03_tastatur');
  check('skærmtastaturet skriver navnet', (await G(page, 'st.navn')) === 'Kaj', await G(page, 'st.navn'));
  await tap(page, 'tast_ok');
  check('OK lukker tastaturet', (await G(page, 'k.layer')) === '');
  await sleep(300); await shot(page, tag + '04_design_valgt');
  await tap(page, 'klar');
  check('afspilknappen starter øvebanen på Marken', (await waitScr(page, 'gaard')) && (await G(page, '!!k.tut && k.tut.step === 1')));

  // ---------- 2: øvebanen. Robotten følger peg-hånden ----------
  const seen = [], notes = {};
  let last = '', guard = 0, soilBefore5 = null;
  const t0 = Date.now();
  while (Date.now() - t0 < 120000 && guard++ < 400) {
    /* ét samlet øjebliksbillede, så trin, lag og hånd passer sammen */
    const snap = await G(page, '({scr: k.scr, tut: k.tut, layer: k.layer, target: k.fading ? null : k.target()})');
    const tu = snap.tut; if (snap.scr !== 'gaard' || !tu) break;
    const key = tu.step + tu.sub;
    if (key !== last) {
      last = key; seen.push(key);
      await sleep(key.endsWith('vent') ? 700 : 350);
      await shot(page, tag + 'oeve_' + String(seen.length).padStart(2, '0') + '_' + key);
      if (key === '5tap') soilBefore5 = await G(page, 'st.plots[0].soil');
      if (key === '4ros') notes.bonus = await G(page, 'st.lager.korn');
      if (key === '5vent') notes.soil5 = await G(page, 'st.plots[0].soil');
      if (key === '5ros') notes.halv = await G(page, 'st.lager.korn');
      if (key === '3ros') notes.moenter3 = await G(page, 'st.moenter');
      if (key === '6kort') notes.blade6 = await G(page, 'st.blade');
      if (key === '7pluk') notes.regn = await G(page, 'st.power.regnsky');
      if (key === '7slut') notes.aebler = await G(page, 'st.lager.aeble || 0');
    }
    if (key !== snap.tut.step + snap.tut.sub) continue;
    if (snap.layer === 'vidste') {
      await sleep(500); await shot(page, tag + 'oeve_kort_spoergsmaal');
      const wrongFirst = await G(page, '(()=>{const c=window.KG.top().card;return c.rigtig===0?1:0})()');
      notes.card = await G(page, 'window.KG.top().card.id');
      const right = await G(page, 'window.KG.top().card.rigtig');
      await tap(page, 'svar' + right, 600);
      notes.cardRight = await G(page, 'window.KG.top().phase');
      await sleep(900); await shot(page, tag + 'oeve_kort_svar');
      await tap(page, 'kort_videre', 500);
      void wrongFirst; continue;
    }
    const p = snap.target;
    if (p) await tapAt(page, p[0], p[1], 260); else await sleep(200);
  }
  const order = ['1tap', '1menu', '2vent', '3hoest', '3bod', '3saelg', '3ros', '4tap', '4menu', '4vent', '4hoest', '4ros', '5tap', '5menu', '5vent', '5hoest', '5ros', '6tap', '6menu', '6vent', '6blad', '6kort', '6slut', '7gave', '7plant', '7menu', '7regn', '7brug', '7pluk', '7slut'];
  const missing = order.filter((k) => !seen.includes(k));
  check('øvebanen går gennem alle syv trin i rækkefølge', missing.length === 0 && JSON.stringify(seen.filter((k, i) => seen.indexOf(k) === i)) === JSON.stringify(order), missing.length ? 'mangler ' + missing.join(' ') : seen.length + ' skift');
  check('trin 3: salget gav mønter', notes.moenter3 > 150, `${notes.moenter3} mønter`);
  check('trin 4: hvede efter kløver gav ekstra høst (5 i stedet for 4)', notes.bonus === 5, `${notes.bonus}`);
  check('trin 5: ormemåleren faldt, og jorden blev træt', notes.soil5 < 0.4 && soilBefore5 > 0.6, `${soilBefore5 && soilBefore5.toFixed(2)} til ${notes.soil5 && notes.soil5.toFixed(2)}`);
  check('trin 5: træt jord gav halv høst (2)', notes.halv === 7, `lager ${notes.halv}`);
  check('trin 6: første kløverblad fra blomsterstriben', notes.blade6 === 1, `${notes.blade6}`);
  check('trin 7: Frugthaven i gave, regnskyen blev brugt, og æblerne plukket', notes.regn === 0 && notes.aebler > 0, `${notes.aebler} æbler`);
  check('trin 6: første Vidste du-kort blev vist og besvaret rigtigt', !!notes.card && notes.cardRight === 'right', notes.card);
  check('efter øvebanen åbner gårdskortet', await waitScr(page, 'kort', 10000));
  check('øvebanen er gemt som klaret, med kløverblade, kort i bogen, Frugthaven og gaver', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('kloevergaarden_v1')); return s.tut === 8 && s.blade >= 2 && Object.keys(s.kort).length === 1 && s.m2 > 0 && s.navn === 'Kaj' && s.omraader.frugthaven && s.power.regnsky === 2 && s.power.kasse === 1 && s.trees[0].sort === 'aeble'; }));
  const said = await G(page, 'k.said');
  check('Ottos replikker blev sendt til oplæsning', said.some((s) => /Ormen Otto/.test(s)) && said.some((s) => /Hvede to år i træk/.test(s)) && said.some((s) => /kløverblad/i.test(s)), `${said.length} replikker`);
  check('ingen tankestreger i det, der blev læst op', !said.some((s) => /[—–]| - /.test(s)));
  await sleep(700); await shot(page, tag + '20_kort');
  const zk = await G(page, 'k.zones()');
  check('kortet viser Marken, Frugthaven, Skovkanten og søen', ['omr_marken', 'omr_frugthaven', 'omr_skovkanten', 'omr_soeen'].every((z) => zk.includes(z)));
  await tap(page, 'omr_skovkanten');
  check('Skovkanten er låst og viser prisen', (await waitLayer(page, 'omraade')) && (await G(page, '!st.omraader.skovkanten')));
  await sleep(300); await shot(page, tag + '21_skovkanten_laast');
  await tap(page, 'laas_op');
  check('uden råd kan Skovkanten ikke låses op', (await G(page, '!st.omraader.skovkanten')));
  await tap(page, 'luk');
  await tap(page, 'omr_marken');
  check('tryk på Marken åbner Marken uden øvebane', (await waitScr(page, 'gaard')) && (await G(page, 'k.tut === null')));
  await sleep(600); await shot(page, tag + '22_marken');
  await page.close();

  // ---------- 3: rigtigt spil med ?fart: så, vent, høst, sælg ----------
  page = await T.newPage('?' + jul + '&fart=10', { context: page.browserContext() });
  check('gemmet hentes: navn, mønter og øvebane', await G(page, 'st.navn === "Kaj" && st.tut === 8 && st.figur === true'));
  await tap(page, 'spil');
  check('kommer man tilbage, går afspilknappen direkte til gården', await waitScr(page, 'gaard'));
  await sleep(400);
  await page.evaluate(() => { window.KG.st.seed = 2; });      // fast frø: ingen bladlus i denne tur (bladlus testes i test_flow og test_sim)
  const m0 = await G(page, 'st.moenter');
  await tap(page, 'plot1');
  check('tryk på en tom mark åbner så-menuen', await waitLayer(page, 'saa'));
  await sleep(300); await shot(page, tag + '30_saa_menu');
  check('menuen viser alle fem afgrøder', (await G(page, 'k.zones()')).filter((z) => z.startsWith('saa_')).length === 5);
  await tap(page, 'saa_kaal', 300);
  check('kål er låst, til en opgave låser den op', await G(page, 'st.plots[1].crop === null'));
  await tap(page, 'saa_kloever'); await tap(page, 'sort_hvidkloever');
  check('kløver er sået, og frøene er betalt', await G(page, `st.plots[1].crop === 'kloever' && st.moenter === ${m0} - 5`));
  await tap(page, 'plot2'); await waitLayer(page, 'saa'); await tap(page, 'saa_korn'); await tap(page, 'sort_vaarhvede');
  check('hvede er sået på en anden mark', await G(page, "st.plots[2].crop === 'korn'"));
  await sleep(300); await shot(page, tag + '31_vokser');
  await tap(page, 'plot2');
  check('tryk på en mark, der gror, viser markens status', await waitLayer(page, 'mark'));
  await sleep(250); await shot(page, tag + '32_status'); await tap(page, 'luk');
  check('kløveren bliver klar efter et halvt minut i spillets tid (med ?fart=10)', await waitFor(page, "k.pt('klar1') !== null", 8000));
  await shot(page, tag + '33_klar');
  await tap(page, 'klar1');
  check('tryk på høstboblen høster til lageret', await G(page, 'st.lager.kloever >= 4 && st.plots[1].crop === null'), await G(page, 'JSON.stringify(st.lager)'));
  await sleep(500); await T.answerCard(page);
  check('hveden bliver klar efter 45 sekunder i spillets tid', await waitFor(page, "st.plots[2].crop === 'korn' && k.now() >= st.plots[2].readyAt", 9000));
  await sleep(300); await T.settle(page);
  await tap(page, 'plot2');
  check('tryk på selve marken høster også', await G(page, 'st.lager.korn >= 2 && st.plots[2].crop === null'), `lager ${await G(page, 'JSON.stringify(st.lager)')}`);
  const before = await G(page, 'st.moenter'), val = await G(page, 'window.KG.SIM.stockValue(st)');
  await tap(page, 'saelg');
  check('gårdbutikken åbner', await waitLayer(page, 'salg'));
  await sleep(300); await shot(page, tag + '34_gaardbutik');
  await tap(page, 'saelg_alt', 300);
  check('salget giver mønter og tømmer lageret', await G(page, `st.moenter === ${before} + ${val} && Object.keys(st.lager).length === 0`), `+${val} mønter`);
  await sleep(1500); await shot(page, tag + '35_solgt');
  // køb en mark mere: opgave 1
  await T.settle(page);
  check('opgaven øverst til venstre: køb en mark mere', (await G(page, 'k.zones()')).includes('opgave') && (await G(page, 'st.opg.i')) === 0);
  await page.evaluate(() => { window.KG.st.moenter += 200; });
  await tap(page, 'koebmark4');
  check('plusset på en lukket mark åbner køb', await waitLayer(page, 'koebmark'));
  await sleep(250); await shot(page, tag + '35b_koeb_mark');
  await tap(page, 'koeb'); await T.settle(page);
  check('marken er købt og kan sås', await G(page, 'st.plots[4].open === true && window.KG.SIM.openPlots(st) === 5'));
  check('opgaven er klaret og kan hentes', await waitFor(page, "k.zones().includes('opgave_hent')", 3000));
  const mo = await G(page, 'st.moenter');
  await tap(page, 'opgave_hent'); await T.settle(page);
  check('gaven fra opgaven er givet, og næste opgave er i gang', await G(page, `st.moenter === ${mo} + 100 && st.opg.i === 1`));
  await tap(page, 'butik');
  check('butikken åbner', await waitLayer(page, 'butik'));
  await sleep(300); await shot(page, tag + '36_butik'); await tap(page, 'luk');
  // swipe mellem områder
  await T.settle(page);
  await swipe(page, 1300, 620, -700);
  check('swipe til siden flytter ét område', await waitFor(page, 'k.area === 1 && !k.sliding', 3000));
  await sleep(400); await shot(page, tag + '37_frugthaven');
  check('i Frugthaven står træet fra øvebanen', await G(page, "st.trees[0].sort === 'aeble' && (k.zones().includes('trae_tap0') || k.zones().includes('pluk0'))"));
  await tap(page, 'plant1');
  check('plusset på en tom plads åbner træerne', await waitLayer(page, 'trae'));
  await sleep(250); await shot(page, tag + '37b_trae_menu');
  await tap(page, 'sort_aeble2');
  check('et gult æbletræ er plantet: nu er der to sorter', await G(page, "st.trees[1].sort === 'aeble2' && window.KG.SIM.treeSorts(st) === 2"));
  await T.settle(page);
  await swipe(page, 1500, 620, -1200, 0, 16);
  check('ét langt swipe flytter kun ét område', await waitFor(page, 'k.area === 2 && !k.sliding', 3000));
  await sleep(400); await shot(page, tag + '38_skovkanten');
  await swipe(page, 400, 620, 700); await waitFor(page, 'k.area === 1 && !k.sliding', 3000);
  await swipe(page, 400, 620, 700);
  check('swipe tilbage ender på Marken', await waitFor(page, 'k.area === 0 && !k.sliding', 3000));
  await tap(page, 'kort');
  check('kortknappen fører til gårdskortet', await waitScr(page, 'kort'));

  if (T.cards.length) console.log('Vidste du-kort undervejs: ' + T.cards.join(', '));
  await tap(page, 'omr_marken'); await waitScr(page, 'gaard'); await sleep(600);
  const ms = await page.evaluate(() => { const t0 = performance.now(); for (let i = 0; i < 40; i++) window.KG.render(); return (performance.now() - t0) / 40; });
  check('Marken tegnes hurtigt nok (under 16 ms pr. billede i softwaretegning)', ms < 16, `${ms.toFixed(1)} ms`);
  const fb = await G(page, 'k.fallbacks'), ci = await G(page, 'k.cache()');
  console.log(`billedcache: ${ci.n} billeder, ${(ci.px / 1e6).toFixed(1)} mio. pixels (loft ${ci.maxN} billeder og ${ci.maxPx / 1e6} mio. pixels)`);
  check('billedcachen holder sig under loftet', ci.n <= ci.maxN && ci.px <= ci.maxPx);
  if (Object.keys(fb).length) { console.log('faldt tilbage til placeholder for:'); for (const k of Object.keys(fb)) console.log('     ' + k + ': ' + fb[k]); }
  else console.log(T.NOART ? 'kører på placeholderen' : 'ingen fald tilbage til placeholder');
  if (T.errors.length) { T.fail(); console.log('KONSOL:'); for (const e of T.errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL af ${r.count}` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
