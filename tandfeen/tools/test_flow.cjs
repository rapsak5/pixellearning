#!/usr/bin/env node
/* Tester skærmene med rigtige berøringer i en hovedløs Chrome i mobilstørrelse,
   på tværs og på højkant: startskærm, vælg fe, navn med skærmtastatur, kort,
   øvebane, at ét langt swipe kun flytter én højde, pause, quiz, BØRST, børsteleg,
   resultat, album, prøv igen, slutskærm, juleflag, profilkort med hold for ny
   spiller, børsteuret med ?fart og kundefilen.

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
*/
const { SHOTS, serve, launch, fs, path } = require('./testlib.cjs');
const STEMME = require('./stemme_hook.cjs'), stemmeLog = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await launch();
  const errors = [];
  const newPage = async (query, vp = { width: 844, height: 390 }, oldSave, kunde) => {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ ...vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    if (oldSave) await page.evaluateOnNewDocument((s) => { localStorage.setItem('tandfeen_v1', s); }, JSON.stringify(oldSave));
    if (kunde) await page.evaluateOnNewDocument((k) => { Object.defineProperty(window, 'KUNDE', { get: () => k, set() {} }); }, kunde);
    page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('requestfailed', (r) => { if (!/\/lyd\//.test(r.url())) errors.push('request: ' + r.url()); });
    await STEMME.attach(page, stemmeLog);
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
    await page.goto(base + query, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__tand && window.__tand.scr === 'title', { timeout: 20000 });
    await sleep(300);
    return page;
  };
  /* spilkoordinater (640x360) til skærmkoordinater, også når spillet er drejet på højkant */
  const pt = (page, gx, gy) => page.evaluate((x, y) => {
    const r = document.getElementById('stage').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (innerHeight > innerWidth * 1.05) { const sc = r.height / 640; return { x: cx - (y - 180) * sc, y: cy + (x - 320) * sc }; }
    const sc = r.width / 640; return { x: cx + (x - 320) * sc, y: cy + (y - 180) * sc };
  }, gx, gy);
  const tap = async (page, gx, gy, wait = 450) => { const p = await pt(page, gx, gy); await page.touchscreen.tap(p.x, p.y); await sleep(wait); };
  /* et swipe i mange små ryk fra (gx,gy) og (dx,dy) spilpixels */
  const swipe2 = async (page, gx, gy, dx, dy, steps = 8) => {
    const a = await pt(page, gx, gy), b = await pt(page, gx + dx, gy + dy);
    await page.touchscreen.touchStart(a.x, a.y); await sleep(20);
    for (let i = 1; i <= steps; i++) { await page.touchscreen.touchMove(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps); await sleep(12); }
    await page.touchscreen.touchEnd(); await sleep(120);
  };
  const swipe = (page, gx, gy, dy, steps = 8) => swipe2(page, gx, gy, 0, dy, steps);
  const hold = async (page, gx, gy, ms) => { const p = await pt(page, gx, gy); await page.touchscreen.touchStart(p.x, p.y); await sleep(ms); await page.touchscreen.touchEnd(); await sleep(300); };
  const ev = (page, fn, ...args) => page.evaluate(fn, ...args);
  const scr = (page) => ev(page, () => window.__tand.scr);
  const waitScr = (page, s, ms = 8000) => page.waitForFunction((n) => window.__tand.scr === n && !window.__tand.fading, { timeout: ms }, s).then(() => true, () => false);
  const G = (page, expr) => page.evaluate(`(()=>{const g=window.__tand.g,st=window.__tand.st,L=window.__tand.leg,U=window.__tand.ur,I=window.TF_INDHOLD,sagt=window.__tand.sagt;return (${expr})})()`);
  const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `flow_${name}.png`) });

  // ---------- A: første gang, på tværs ----------
  let page = await newPage('?jul=0');
  check('startskærmen vises', (await scr(page)) === 'title');
  check('juleflaget er slået fra med ?jul=0', (await ev(page, () => window.__tand.xmas)) === false);
  check('standard: ingen kunde', (await ev(page, () => window.__tand.kunde.navn)) === null);
  check('gemmer under nøglen tandfeen_v1', (await ev(page, () => window.OD.SAVE_KEY)) === 'tandfeen_v1');
  await shot(page, 'title');
  await tap(page, 320, 252);
  check('den store afspilknap åbner vælg din tandfe', await waitScr(page, 'select'));
  await tap(page, 22 + 152 + 70, 140);
  check('tryk på fe nummer to vælger den, og navnet læses op', (await G(page, 'st.fe')) === 1 && (await G(page, 'sagt[sagt.length-1]===I.feer[1].say')));
  await tap(page, 22 + 3 * 152 + 70, 140);
  check('alle fire feer kan vælges', (await G(page, 'st.fe')) === 3);
  await tap(page, 190, 286);
  check('navnefeltet åbner skærmtastaturet', (await G(page, 'st.kb')) === true);
  for (const [row, idx] of [[1, 7], [1, 0], [1, 6]]) await tap(page, 25 + idx * 54 + 25, 214 + row * 44 + 20, 150);   // K A J
  await shot(page, 'keyboard');
  check('skærmtastaturet skriver navnet', (await G(page, 'st.name')) === 'KAJ', await G(page, 'st.name'));
  await tap(page, 25 + 8 * 54 + 38, 322, 150);   // SLET
  check('SLET fjerner et bogstav', (await G(page, 'st.name')) === 'KA');
  await tap(page, 25 + 6 * 54 + 25, 258 + 20, 150);   // J igen
  await tap(page, 576, 322);   // OK
  check('OK lukker tastaturet', (await G(page, 'st.kb')) === false && (await G(page, 'st.name')) === 'KAJ');
  await shot(page, 'select');
  await tap(page, 500, 292);
  check('FLYV åbner kortet', await waitScr(page, 'map'));
  check('navnet, barnet har skrevet, læses aldrig op', await G(page, "!sagt.some(s=>/kaj/i.test(s))"));
  await shot(page, 'map');
  await tap(page, 180, 208);
  check('en låst bane kan ikke startes', (await scr(page)) === 'map' && (await G(page, 'st.sel')) === 2);
  await tap(page, 60, 208);
  check('tryk på bane 1 starter øvebanen', (await waitScr(page, 'play')) && (await G(page, 'g.li===0&&!!g.tut')));
  await page.waitForFunction(() => window.__tand.g.tut.name === 'move', { timeout: 8000 });
  await sleep(200);
  check('feen starter i den midterste højde', (await G(page, 'g.lane')) === 1);
  await swipe(page, 320, 300, -260, 14);
  check('ét langt swipe op flytter kun én højde', (await G(page, 'g.lane')) === 0, 'højde ' + await G(page, 'g.lane'));
  await swipe(page, 320, 60, 280, 14);
  check('ét langt swipe ned flytter kun én højde', (await G(page, 'g.lane')) === 1, 'højde ' + await G(page, 'g.lane'));
  await swipe(page, 320, 120, 60, 4);
  check('kort swipe ned flytter én højde', (await G(page, 'g.lane')) === 2);
  await sleep(300);
  const oy = await G(page, 'g.y*2');
  await tap(page, 400, oy - 60, 200);
  check('tap over feen flytter én højde op', (await G(page, 'g.lane')) === 1);
  await shot(page, 'tutorial');
  await tap(page, 640 - 20, 18);
  check('pauseknappen sætter banen på pause', (await G(page, 'g.paused')) === true);
  const t0 = await G(page, 'g.t'); await sleep(300);
  check('tiden står stille i pause', (await G(page, 'g.t')) === t0);
  await shot(page, 'pause');
  await tap(page, 230, 179);
  check('FORTSÆT genoptager banen', (await G(page, 'g.paused')) === false);
  // quiz med tryk på billedsvar (to svar i øvebanen)
  await ev(page, () => { window.OD.openQuiz(); }); await sleep(200);
  await shot(page, 'quiz');
  check('quizzen læses op', await G(page, 'sagt[sagt.length-1]===g.L.quiz.say'));
  const okI = await G(page, 'g.L.quiz.ok'), nA = await G(page, 'g.L.quiz.a.length');
  const qx = (i) => Math.round(320 - (nA * 128 + (nA - 1) * 12) / 2) + i * 140 + 64;
  await tap(page, qx(okI === 0 ? 1 : 0), 166);
  check('forkert svar koster intet', await G(page, 'g.quiz&&g.quiz.done&&!g.quiz.right&&g.hearts===3'));
  await ev(page, () => { window.OD.g.quiz = null; window.OD.openQuiz(); }); await sleep(200);
  await tap(page, qx(okI), 166);
  check('tryk på det rigtige billede svarer rigtigt', await G(page, 'g.quiz&&g.quiz.done&&g.quiz.right'));
  check('rigtigt svar giver et ekstra hjerte', (await G(page, 'g.hearts')) === 4);
  await shot(page, 'quiz_ok');
  // BØRST i øvebanen
  await ev(page, () => { const g = window.OD.g; g.quiz = null; g.tut.setStep(4); g.meter = window.OD.CAP; }); await sleep(400);
  check('fuld børstemåler gør BØRST klar', (await G(page, 'g.ready')) === true);
  await sleep(1500);
  await shot(page, 'boerst_klar');
  const hazFoer = await G(page, "g.objs.filter(o=>o.k==='haz').length");
  await tap(page, 564, 237, 150);
  check('tryk på BØRST starter børsten', await G(page, 'g.brush>0'));
  await sleep(500); await shot(page, 'boerst');
  await sleep(1100);
  check('BØRST fejer bakterierne væk, og måleren tømmes', (await G(page, 'g.swept')) >= Math.min(1, hazFoer) && (await G(page, 'g.meter')) === 0 && hazFoer > 0, `fejet ${await G(page, 'g.swept')} af ${hazFoer}`);
  // slut på øvebanen: børstelegen
  await ev(page, () => { const g = window.OD.g; g.tut.setStep(6); });
  check('efter banen kommer børstelegen', await waitScr(page, 'leg'));
  const legT0 = Date.now();
  check('børstelegen starter med tandpasta og læser op', (await G(page, 'L.step===0&&sagt[sagt.length-1]===I.leg.pasta.say')));
  await sleep(300); await shot(page, 'leg_pasta');
  await tap(page, 320, 180, 200);
  check('et tap giver en klat tandpasta', await G(page, 'L.klat>=0'));
  await page.waitForFunction(() => window.__tand.leg.step === 1, { timeout: 5000 }).catch(() => {});
  check('feen viser første kvarter (oppe venstre) og læser op', await G(page, 'L.step===1&&L.v.aktiv===0&&sagt[sagt.length-1]===I.leg.kvarter[0].say'));
  let n = 0; while (n < 12 && (await G(page, 'L.step')) === 1) { await swipe2(page, 200, 150, n % 2 ? -150 : 150, 0, 8); n++; }
  check('swipes børster kvarteret rent (seks strøg)', (await G(page, 'L.step===2&&L.v.ren[0]===1&&L.v.glimt[0]>=0')), `${n} swipes`);
  await shot(page, 'leg_kvarter');
  for (let i = 0; i < 6; i++) await tap(page, 420, 150, 140);
  check('tap virker også som strøg (kan ikke fejles)', (await G(page, 'L.step')) === 3);
  n = 0; while (n < 30 && (await G(page, 'L.step')) < 5) { await swipe2(page, 200, 240, n % 2 ? -200 : 200, 0, 8); n++; }
  check('alle fire kvarter er rene, og man får et klistermærke', await G(page, 'L.step===5&&L.v.ren.every(r=>r===1)&&st.leg===1'));
  check('alle børstelegens instruktioner er læst op', await G(page, '[I.leg.pasta.say,...I.leg.kvarter.map(k=>k.say),I.leg.slut.say].every(s=>sagt.includes(s))'));
  await sleep(1400); await shot(page, 'leg_slut');
  await tap(page, 550, 312);
  check('børstelegen fører til resultatet', (await waitScr(page, 'play')) && (await page.waitForFunction(() => !!window.__tand.g.result, { timeout: 5000 }).then(() => true, () => false)));
  const legSek = (Date.now() - legT0) / 1000;
  check('børstelegen tager under 30 sekunder', legSek < 30, legSek.toFixed(1) + ' s');
  await sleep(1800);
  await shot(page, 'result');
  check('øvebanen ender på resultatskærmen med stjerner', (await G(page, 'g.result.stars')) >= 2, 'stjerner ' + await G(page, 'g.result.stars'));
  check('resultatet læser Vidste du op', await G(page, 'sagt[sagt.length-1].includes(g.L.didSay)'));
  check('stjerner, navn og fe er gemt', await ev(page, () => { const s = JSON.parse(localStorage.getItem('tandfeen_v1')); return s.prog[0] >= 2 && s.name === 'KAJ' && s.fe === 3; }));
  await tap(page, 485, 299);
  check('ALBUM på resultatskærmen åbner tandalbummet', await waitScr(page, 'album'));
  await tap(page, 100, 110);
  check('tryk på et klistermærke læser banens Vidste du op', await G(page, "sagt[sagt.length-1].includes(I.baner.bad.didSay)"));
  await tap(page, 208, 110);
  check('et mærke, man ikke har, forklares', await G(page, 'sagt[sagt.length-1]===I.say.albumTom'));
  await shot(page, 'album');
  await tap(page, 67, 28);
  check('KORTET i albummet fører tilbage til kortet', await waitScr(page, 'map'));
  await tap(page, 120, 160);
  check('bane 2 er låst op og starter', (await waitScr(page, 'play')) && (await G(page, 'g.li===1&&!g.tut')));
  await page.waitForFunction(() => window.__tand.g.phase === 'run', { timeout: 8000 });
  await sleep(600);
  await shot(page, 'level2_guide');
  check('HUD har mission fra banedata', await G(page, "g.L.mission.type==='collect'&&g.L.name===I.baner.vaerelse.name"));
  await swipe(page, 320, 300, -260, 14);
  check('ét langt swipe flytter kun én højde i en almindelig bane', (await G(page, 'g.lane')) === 0);
  await ev(page, () => { window.OD.g.meter = window.OD.CAP; }); await sleep(300);
  check('fuld måler: instruktionen læses op', await G(page, 'g.ready&&sagt[sagt.length-1]===I.say.maalerFuld'));
  await tap(page, 300, 120, 150);
  check('tap er handling: et tap hvor som helst børster', await G(page, 'g.brush>0'));
  await sleep(1400);
  // ingen hård game over
  await ev(page, () => { const O = window.OD, g = O.g; g.inv = 0; g.hearts = 1; g.objs.push(O.mkHaz('bakterie', g.lane, 100)); });
  await page.waitForFunction(() => !!window.__tand.g.retry, { timeout: 3000 }).catch(() => {});
  check('nul hjerter giver PRØV IGEN i stedet for game over', await G(page, '!!g.retry&&!g.result'));
  await shot(page, 'retry');
  await sleep(2100);
  check('hjerterne fyldes, og banen fortsætter fra checkpoint', await G(page, 'g.hearts===3&&!g.retry&&!g.result&&g.cp.tries===1'));
  await ev(page, () => { window.OD.finish(); }); await sleep(600);
  await tap(page, 375, 299);
  check('NÆSTE BANE starter bane 3', (await waitScr(page, 'play')) && (await G(page, 'g.li')) === 2);
  await ev(page, () => { window.__tand.start(8); });
  await waitScr(page, 'play'); await sleep(300);
  await ev(page, () => { window.OD.finish(); }); await sleep(500);
  await tap(page, 375, 299);
  check('efter bane 9 kommer slutskærmen', await waitScr(page, 'end'));
  await sleep(300);
  await shot(page, 'end');
  await tap(page, 245, 331);
  check('slutskærmen fører tilbage til kortet', await waitScr(page, 'map'));
  await shot(page, 'map_progress');
  await page.close();

  // ---------- B: på højkant (spillet drejer sig selv) ----------
  page = await newPage('?jul=0', { width: 390, height: 844 });
  check('højkant: spillet er drejet', await ev(page, () => window.OD.rot === true));
  await shot(page, 'portrait_title');
  await tap(page, 320, 252);
  check('højkant: afspilknappen åbner vælg din tandfe', await waitScr(page, 'select'));
  await tap(page, 22 + 2 * 152 + 70, 140);
  check('højkant: tryk rammer den rigtige fe', (await G(page, 'st.fe')) === 2);
  await tap(page, 500, 292);
  check('højkant: FLYV åbner kortet', await waitScr(page, 'map'));
  await tap(page, 473, 313);
  check('højkant: afspilknappen på kortet starter banen', await waitScr(page, 'play'));
  await page.waitForFunction(() => window.__tand.g.tut.name === 'move', { timeout: 8000 });
  await swipe(page, 320, 300, -260, 14);
  check('højkant: ét langt swipe op flytter kun én højde', (await G(page, 'g.lane')) === 0, 'højde ' + await G(page, 'g.lane'));
  await swipe(page, 320, 60, 280, 14);
  check('højkant: ét langt swipe ned flytter kun én højde', (await G(page, 'g.lane')) === 1);
  await shot(page, 'portrait_play');
  await page.close();

  // ---------- C: gem og juleflaget ----------
  page = await newPage('?jul=1', undefined, { v: 1, name: 'KASPER', fe: 2, prog: { 0: 3 }, taender: 22, boerstet: 4, ur: 0, leg: 1, mute: false });
  check('gem (tandfeen_v1) læses', await G(page, "st.name==='KASPER'&&st.fe===2&&st.prog[0]===3&&st.taender===22"));
  check('juleflaget kan tvinges med ?jul=1', (await ev(page, () => window.__tand.xmas)) === true);
  await sleep(300);
  await shot(page, 'xmas_title');
  await tap(page, 320, 150);
  check('gem: tryk spiller videre direkte til kortet', await waitScr(page, 'map'));
  await tap(page, 120, 160);
  check('gem: bane 2 er låst op', (await waitScr(page, 'play')) && (await G(page, 'g.li')) === 1);
  await sleep(4500);
  await shot(page, 'xmas_play');
  await page.close();

  // ---------- D: profilkort og ny spiller ----------
  page = await newPage('?jul=0', undefined, { v: 1, name: 'ALMA', fe: 1, prog: { 0: 3, 1: 2, 2: 1, 3: 3 }, taender: 140, boerstet: 12, ur: 2, leg: 4, mute: true });
  await shot(page, 'profile_title');
  await tap(page, 466, 342);
  check('profil: NY åbner spørgsmålet, og det læses op', (await ev(page, () => window.__tand.confirm)) && (await G(page, 'sagt[sagt.length-1]===I.say.nySpiller')));
  await shot(page, 'profile_confirm');
  await tap(page, 320, 228);
  check('profil: et kort tryk på NY sletter intet', (await G(page, "st.name==='ALMA'&&st.prog[3]===3")) && (await ev(page, () => window.__tand.confirm)));
  await hold(page, 320, 228, 600);
  check('profil: slip før tid sletter intet', await G(page, "st.name==='ALMA'&&st.taender===140"));
  await tap(page, 320, 282);
  check('profil: tilbage lukker spørgsmålet', !(await ev(page, () => window.__tand.confirm)) && (await scr(page)) === 'title');
  await tap(page, 466, 342);
  await hold(page, 320, 228, 1900);
  check('profil: hold nede i 1,5 sek. giver ny spiller', await waitScr(page, 'select'));
  check('profil: alt er nulstillet, lyden er bevaret', await G(page, "st.name===''&&Object.keys(st.prog).length===0&&st.taender===0&&st.ur===0&&st.mute===true"));
  const saved = await ev(page, () => JSON.parse(localStorage.getItem('tandfeen_v1')));
  check('profil: det nulstillede er gemt', saved && saved.name === '' && Object.keys(saved.prog).length === 0);
  await shot(page, 'profile_new');
  await page.close();

  // ---------- E: børsteuret (30 gange hurtigere med ?fart=30) ----------
  page = await newPage('?jul=0&fart=30');
  await tap(page, 582, 275);
  check('børsteur: knappen på startskærmen åbner uret', await waitScr(page, 'ur'));
  check('børsteur: venter på start og læser op', await G(page, "U.phase==='klar'&&U.t===0&&sagt[sagt.length-1]===I.ur.klar.say"));
  await shot(page, 'ur_klar');
  await tap(page, 240, 200, 250);
  check('børsteur: den store knap starter uret i første kvarter', await G(page, "U.phase==='run'&&U.q===0&&sagt[sagt.length-1]===I.ur.kvarter[0].say"));
  await tap(page, 104, 30, 200);
  const ut = await G(page, 'U.t'); await sleep(400);
  check('børsteur: pause stopper uret', await G(page, "U.phase==='pause'") && (await G(page, 'U.t')) === ut);
  await shot(page, 'ur_pause');
  await tap(page, 278, 198, 200);
  check('børsteur: fortsæt efter pause', await G(page, "U.phase==='run'"));
  await page.waitForFunction(() => window.__tand.ur.q === 2, { timeout: 8000 }).catch(() => {});
  await sleep(250); await shot(page, 'ur_run');
  check('børsteur: feen skifter kvarter, og de første er rene', await G(page, 'U.q===2&&U.v.ren[0]===1&&U.v.ren[1]===1&&U.v.ren[2]<1'));
  await page.waitForFunction(() => window.__tand.ur.phase === 'slut', { timeout: 8000 }).catch(() => {});
  check('børsteur: efter 2 minutter er uret færdigt', await G(page, "U.phase==='slut'&&U.t===120&&U.v.ren.every(r=>r===1)"));
  check('børsteur: 30 sekunder pr. kvarter, oplæsning ved hvert skift og til sidst', await G(page, "JSON.stringify(U.sagt)==='[0,1,2,3]'&&I.ur.kvarter.every(k=>sagt.includes(k.say))&&sagt[sagt.length-1]===I.ur.slut.say"));
  check('børsteur: melodien spillede', (await G(page, 'U.noter')) > 5, 'noder ' + await G(page, 'U.noter'));
  check('børsteur: gennemførelsen er gemt', await ev(page, () => JSON.parse(localStorage.getItem('tandfeen_v1')).ur === 1));
  await sleep(400); await shot(page, 'ur_slut');
  await tap(page, 215, 318);
  check('børsteur: hjem fører til startskærmen', await waitScr(page, 'title'));
  await page.close();
  page = await newPage('?jul=0');
  check('uden ?fart går uret i normal fart', (await ev(page, () => window.OD.FART)) === 1);
  await page.close();

  // ---------- F: kundefilen ----------
  page = await newPage('?jul=0', undefined, null, { navn: 'TESTKUNDE', praesenterer: null, logo: null, farver: { knap: '#7ae8d8', knapKant: '#1a6a60', knapLys: '#c8fff4', knapTekst: '#0c2a30' } });
  check('kunde: navn og knapfarve læses fra kunde.js', await ev(page, () => window.__tand.kunde.navn === 'TESTKUNDE' && window.OD.KF.knap === '#7ae8d8'));
  await shot(page, 'kunde_title');
  page = await newPage('?jul=0', undefined, null, { navn: 'TESTKUNDE', praesenterer: null, logo: 'tools/eksempel-logo.png', farver: {} });
  await page.waitForFunction(() => !!window.OD.LOGO, { timeout: 5000 }).catch(() => {});
  check('kunde: logo som billede indlæses og banneret tegnes under titlen', await ev(page, () => !!window.OD.LOGO && window.OD.LOGO.width > 0 && window.__tand.scr === 'title'));
  await shot(page, 'kunde_banner');
  await page.close();

  if (errors.length) { failed++; console.log('KONSOL:'); for (const e of errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  STEMME.report(stemmeLog);
  await browser.close(); srv.close();
  console.log(failed ? `\n${failed} FEJL` : '\nALT GRØNT');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
