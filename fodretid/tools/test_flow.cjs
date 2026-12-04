#!/usr/bin/env node
/* Tester skærmene og reglerne med rigtige berøringer i en hovedløs Chrome i mobilstørrelse,
   på tværs og på højkant: startskærm, vælg dyrepasser, kort, øvebane, ét swipe = én sti, klokken,
   hent foder, fodr, nej tak, tom trillebør, fare, quiz, resultat, dyrebog, prøv igen, slutskærm,
   profilkort (kort tryk på NY sletter intet, hold sletter), juleflag, kunde.js, indholdet i indhold.js
   og den fælles topscorerliste (src/scores.js) mod en attrap af serveren.

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
*/
const { serve, launch, scoresAttrap, sleep, SHOTS, fs, path } = require('./server.cjs');
const STEMME = require('./stemme_hook.cjs'), stemmeLog = {};
const REPL = require('./replikker.cjs').collect();
let failed = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const KEY = 'fodretid_v1';

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const srvK = await serve({ '/kunde.js': "window.KUNDE={navn:'Testhaven',logo:null,praesenterer:null,farver:{knap:'#2f9a58'}};" });
  const srvL = await serve({ '/kunde.js': "window.KUNDE={navn:'Testhaven',logo:'tools/eksempel-logo.png',praesenterer:null,farver:{}};" });
  const base = `http://127.0.0.1:${srv.address().port}/`, baseK = `http://127.0.0.1:${srvK.address().port}/`, baseL = `http://127.0.0.1:${srvL.address().port}/`;
  const browser = await launch();
  const errors = [], sagt = new Set(), fremmede = [];   /* fremmede: kald til andre adresser end spillets egen */
  const newPage = async (query, vp = { width: 844, height: 390 }, oldSave, b0 = base) => {
    const ctx = await browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ ...vp, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    if (oldSave) await page.evaluateOnNewDocument((k, s) => { localStorage.setItem(k, s); }, KEY, JSON.stringify(oldSave));
    page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/favicon|404/.test(m.text())) errors.push(m.type() + ': ' + m.text()); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
    page.on('request', (r) => { if (!r.url().startsWith(b0) && !/^(data|blob):/.test(r.url())) fremmede.push(r.url()); });
    page.on('requestfailed', (r) => { if (!/\/lyd\/|favicon/.test(r.url())) errors.push('request: ' + r.url()); });
    await STEMME.attach(page, stemmeLog);
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
    await page.goto(b0 + query, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__zoo && window.__zoo.scr === 'title', { timeout: 20000 });
    await sleep(300);
    return page;
  };
  const closePage = async (page) => { for (const t of await page.evaluate(() => window.__zoo.sagt)) sagt.add(t); await page.close(); };
  /* spilkoordinater (640x360) til skærmkoordinater, også når spillet er drejet på højkant */
  const pt = (page, gx, gy) => page.evaluate((x, y) => {
    const r = document.getElementById('stage').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (innerHeight > innerWidth * 1.05) { const sc = r.height / 640; return { x: cx - (y - 180) * sc, y: cy + (x - 320) * sc }; }
    const sc = r.width / 640; return { x: cx + (x - 320) * sc, y: cy + (y - 180) * sc };
  }, gx, gy);
  const tap = async (page, gx, gy, wait = 450) => { const p = await pt(page, gx, gy); await page.touchscreen.tap(p.x, p.y); await sleep(wait); };
  /* et swipe i mange små ryk fra (gx,gy) og dy spilpixels lodret */
  const swipe = async (page, gx, gy, dy, steps = 8) => {
    const a = await pt(page, gx, gy), b = await pt(page, gx, gy + dy);
    await page.touchscreen.touchStart(a.x, a.y); await sleep(20);
    for (let i = 1; i <= steps; i++) { await page.touchscreen.touchMove(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps); await sleep(12); }
    await page.touchscreen.touchEnd(); await sleep(120);
  };
  const ev = (page, fn, ...args) => page.evaluate(fn, ...args);
  const scr = (page) => ev(page, () => window.__zoo.scr);
  const waitScr = (page, s) => page.waitForFunction((n) => window.__zoo.scr === n && !window.__zoo.fading, { timeout: 8000 }, s).then(() => true, () => false);
  const G = (page, expr) => page.evaluate(`(()=>{const g=window.__zoo.g,st=window.__zoo.st,OD=window.OD;return (${expr})})()`);
  const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `flow_${name}.png`) });
  /* spol frem: kør spillet hurtigt, til betingelsen er sand (eller maxSec spilsekunder er gået). Tegner ét billede til sidst */
  const run = (page, cond, maxSec = 20) => page.evaluate((c, max) => { const o = window.__zoo, f = new Function('g', 'st', 'OD', 'return (' + c + ')'); o.manual(true); let ok = false;
    for (let i = 0; i < max * 60; i++) { o.step(1 / 60); if (f(o.g, o.st, window.OD)) { ok = true; break; } } o.render(); o.manual(false); return ok; }, cond, maxSec);
  /* kør dyrepasseren hen på samme sti som en ting */
  const toLane = (page, sel) => ev(page, (s) => { const O = window.OD, g = O.g, f = new Function('o', 'return (' + s + ')'), o = g.objs.find(f); if (!o) return false; g.lane = o.lane; g.y = O.LY[o.lane]; return true; }, sel);

  // ---------- A: første gang, på tværs ----------
  let page = await newPage('?jul=0');
  check('startskærmen vises', (await scr(page)) === 'title');
  check('juleflaget er slået fra med ?jul=0', (await ev(page, () => window.__zoo.xmas)) === false);
  check('standard: ingen kunde og gule knapper', await G(page, "OD.KUNDE.navn===null&&!OD.KUNDE.praesenterer&&OD.BTN.fill==='#ffcf3b'"));
  check('ny telefon: intet profilkort', await G(page, '!st.valgt&&Object.keys(st.prog).length===0'));
  await shot(page, 'title');
  await tap(page, 320, 250);
  check('afspilknappen åbner vælg din dyrepasser', await waitScr(page, 'select'));
  check('skærmen læses op', (await G(page, 'OD.lastSay')) === (await G(page, 'OD.TXT.say.vaelg')));
  await tap(page, 28 + 2 * 150 + 68, 170);
  check('tryk på figur 3 vælger den, og navnet læses op', (await G(page, 'st.passer')) === 2 && (await G(page, 'OD.lastSay===OD.PASSERE[2].say')));
  await shot(page, 'select');
  await tap(page, 320, 316);
  check('afspilknappen åbner kortet', await waitScr(page, 'map'));
  check('valget er gemt', await ev(page, (k) => { const s = JSON.parse(localStorage.getItem(k)); return s.passer === 2 && s.valgt === true; }, KEY));
  await shot(page, 'map');
  await tap(page, 100 * 2, 96 * 2);
  check('en låst bane kan ikke startes', (await scr(page)) === 'map' && (await G(page, 'st.sel')) === 2);
  await tap(page, 38 * 2, 98 * 2);
  check('tryk på bane 1 starter øvebanen', (await waitScr(page, 'play')) && (await G(page, 'g.li===0&&!!g.tut')));
  await page.waitForFunction(() => window.__zoo.g.tut.name === 'move', { timeout: 8000 });
  await sleep(200);
  check('dyrepasseren starter på den midterste sti med tom trillebør', (await G(page, 'g.lane')) === 1 && (await G(page, 'g.carry')) === null);
  await swipe(page, 320, 300, -260, 14);
  check('ét langt swipe op flytter kun én sti', (await G(page, 'g.lane')) === 0, 'sti ' + await G(page, 'g.lane'));
  await swipe(page, 320, 60, 280, 14);
  check('ét langt swipe ned flytter kun én sti', (await G(page, 'g.lane')) === 1, 'sti ' + await G(page, 'g.lane'));
  await swipe(page, 320, 120, 60, 4);
  check('kort swipe ned flytter én sti', (await G(page, 'g.lane')) === 2);
  await shot(page, 'tutorial_move');
  await tap(page, 300, 200, 120);
  const cd1 = await G(page, 'g.bellCd');
  check('tap ringer med klokken', cd1 > 1);
  await tap(page, 300, 200, 120);
  check('klokken holder en kort pause før næste ring', (await G(page, 'g.bellCd')) < cd1);
  check('tap flytter ikke dyrepasseren', (await G(page, 'g.lane')) === 2);
  await tap(page, 640 - 20, 18);
  check('pauseknappen sætter banen på pause', (await G(page, 'g.paused')) === true);
  const t0 = await G(page, 'g.t'); await sleep(300);
  check('tiden står stille i pause', (await G(page, 'g.t')) === t0);
  await shot(page, 'pause');
  await tap(page, 230, 179);
  check('FORTSÆT genoptager banen', (await G(page, 'g.paused')) === false);
  // hent foder
  await run(page, "g.tut.name==='hent'&&g.objs.some(o=>o.k==='food'&&o.x<300)");
  await shot(page, 'tutorial_hent');
  await toLane(page, "o.k==='food'");
  check('kør ind i kassen lægger foderet i trillebøren', (await run(page, 'g.carry!==null', 12)) && (await G(page, "g.carry===g.L._dyr[0].f")));
  // fodr
  await run(page, "g.tut.name==='fodr'&&g.objs.some(o=>o.k==='animal'&&o.x<300)");
  await shot(page, 'tutorial_fodr');
  check('ordrekortet kender det næste dyr og dets foder', await G(page, "OD.nextAnimal().a===g.L._dyr[0].a&&OD.nextAnimal().f===g.carry"));
  await toLane(page, "o.k==='animal'");
  check('rigtigt foder: dyret spiser, point, trillebøren tømmes', (await run(page, 'g.fed===1', 12)) && (await G(page, "g.carry===null&&g.score===100&&g.objs.some(o=>o.k==='animal'&&o.state==='glad')")));
  check('dyret siger sin faste replik', await G(page, "OD.lastSay===OD.DYR[g.L._dyr[0].a].mad[0].sayTak"));
  await shot(page, 'tutorial_glad');
  // regler med ting, testen selv sætter ind (trinnet valg har ro nok til det)
  await run(page, "g.tut.name==='valg'");
  await ev(page, () => { const O = window.OD, g = O.g; g.queue = [{ at: 1e9, f() {} }]; g.objs = []; g.carry = g.L._dyr[1].f; g.objs.push(O.mkAnimal(g.L._dyr[0].a, g.L._dyr[0].f, g.lane, 150)); });
  check('forkert foder: dyret siger nej tak', await run(page, "g.objs.some(o=>o.k==='animal'&&o.state==='nej')", 6));
  await shot(page, 'nej_tak');
  check('nej tak koster intet, og man beholder foderet', await G(page, "g.hearts===3&&g.fed===1&&g.score===100&&g.carry===g.L._dyr[1].f&&OD.lastSay===OD.DYR[g.L._dyr[0].a].mad[0].sayNej"));
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; g.carry = null; g.objs.push(O.mkAnimal(g.L._dyr[0].a, g.L._dyr[0].f, g.lane, 150)); });
  await run(page, "g.objs[0].x<40", 6);
  check('tom trillebør: intet sker', await G(page, "g.objs[0].state==='vent'&&g.fed===1&&g.hearts===3"));
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; g.carry = g.L._dyr[1].f; g.objs.push(O.mkFood(g.L._dyr[0].f, g.lane, 150)); });
  check('en ny kasse erstatter det gamle foder', (await run(page, "g.objs[0].taken", 6)) && (await G(page, "g.carry===g.L._dyr[0].f")));
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; g.inv = 0; g.carry = 'x'; g.objs.push(O.mkFood(g.L._dyr[0].f, (g.lane + 1) % 3, 88)); });
  await ev(page, () => { const O = window.OD, g = O.g, o = g.objs[0]; g.lane = o.lane; g.y = O.LY[o.lane]; });
  await run(page, "g.objs[0].x<60", 4);
  check('man tager ikke en kasse ved at skifte sti hen over den', await G(page, "g.carry==='x'"));
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; g.inv = 0; g.carry = null; g.objs.push(O.mkHaz('pyt', g.lane, 140, 0, null)); });
  check('en fare koster et hjerte', (await run(page, 'g.hearts===2', 6)));
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; g.inv = 0; g.bellCd = 0; g.objs.push(O.mkHaz('and', g.lane, 200, 0, null)); g.objs.push(O.mkHaz('pyt', (g.lane + 1) % 3, 200, 0, null)); });
  await tap(page, 590, 312, 150);
  check('klokkeknappen får fuglen til at flytte sig, men ikke pytten', await G(page, "g.objs.find(o=>o.type==='and').fly===true&&!g.objs.find(o=>o.type==='pyt').fly"));
  await shot(page, 'klokke');
  await run(page, "!g.objs.some(o=>o.type==='and')", 6);
  check('fuglen, der fløj, koster ikke et hjerte', (await G(page, 'g.hearts')) === 2);
  // quiz med tryk på billedsvar
  await ev(page, () => { const O = window.OD, g = O.g; g.objs = []; O.openQuiz(); }); await sleep(250);
  await shot(page, 'quiz');
  const qx = await G(page, 'OD.quizX(g.B.quiz.a.length,g.B.quiz.ok)+64');
  await tap(page, qx, 166);
  check('tryk på et billede svarer på quizzen', await G(page, 'g.quiz&&g.quiz.done&&g.quiz.right'));
  check('rigtigt svar giver et ekstra hjerte', (await G(page, 'g.hearts')) === 3);
  await shot(page, 'quiz_svar');
  await tap(page, 320, 313);
  check('VIDERE lukker quizzen, og øvebanen slutter', (await G(page, '!g.quiz')) && (await G(page, "g.tut.name==='slut'")));
  await page.waitForFunction(() => !!window.__zoo.g.result, { timeout: 8000 });
  await sleep(1800);
  await shot(page, 'result');
  check('øvebanen ender på resultatskærmen', (await G(page, 'g.result.stars')) >= 1, 'stjerner ' + await G(page, 'g.result.stars'));
  check('stjerner og fodrede dyr er gemt', await ev(page, (k) => { const s = JSON.parse(localStorage.getItem(k)); return s.prog[0] >= 1 && s.fodret === 1 && Object.keys(s.dyr).length === 1; }, KEY));
  check('resultatet viser det nye klistermærke', await G(page, 'g.result.nye.length===1'));
  await tap(page, 485, 303);
  check('dyrebogen åbner fra resultatskærmen', await waitScr(page, 'bog'));
  await tap(page, 80, 110);
  check('tryk på et fodret dyr læser om det', await G(page, "OD.lastSay===OD.DYR[Object.keys(OD.DYR)[0]].sayBog"));
  await shot(page, 'bog');
  await tap(page, 80 + 120, 110);
  check('et dyr, man ikke har fodret, er skjult', await G(page, "OD.lastSay===OD.TXT.say.bogTom"));
  await tap(page, 51, 29);
  check('dyrebogen fører tilbage til kortet', await waitScr(page, 'map'));
  await tap(page, 68 * 2, 72 * 2);
  check('bane 2 er låst op og starter', (await waitScr(page, 'play')) && (await G(page, 'g.li===1&&!g.tut')));
  await page.waitForFunction(() => window.__zoo.g.phase === 'run', { timeout: 8000 });
  await sleep(600);
  await shot(page, 'level2_guide');
  await swipe(page, 320, 300, -260, 14);
  check('ét langt swipe flytter kun én sti i en almindelig bane', (await G(page, 'g.lane')) === 0);
  // ingen hård game over
  await ev(page, () => { const O = window.OD, g = O.g; g.inv = 0; g.hearts = 1; g.objs.push(O.mkHaz('pyt', g.lane, 120, 0, null)); });
  await page.waitForFunction(() => !!window.__zoo.g.retry, { timeout: 4000 }).catch(() => {});
  check('nul hjerter giver PRØV IGEN i stedet for game over', await G(page, '!!g.retry&&!g.result'));
  await shot(page, 'retry');
  await sleep(2100);
  check('hjerterne fyldes, og banen fortsætter fra checkpoint', await G(page, 'g.hearts===3&&!g.retry&&!g.result&&g.cp.tries===1'));
  await ev(page, () => { window.OD.finish(); }); await sleep(600);
  await tap(page, 375, 303);
  check('næste-knappen starter bane 3', (await waitScr(page, 'play')) && (await G(page, 'g.li')) === 2);
  await ev(page, () => { window.__zoo.start(8); });
  await waitScr(page, 'play'); await sleep(300);
  await ev(page, () => { window.OD.finish(); }); await sleep(500);
  await tap(page, 375, 303);
  check('efter bane 9 kommer slutskærmen', await waitScr(page, 'end'));
  await sleep(300);
  await shot(page, 'end');
  await tap(page, 250, 286);
  check('slutskærmen fører tilbage til kortet', await waitScr(page, 'map'));
  await shot(page, 'map_progress');

  // ---------- indhold og baner ----------
  const ind = await ev(page, () => { const O = window.OD, fejl = [], glyph = (t, hvor) => { for (const ch of String(t)) if (!O.F[ch]) { fejl.push('tegn uden for skrifttypen i ' + hvor + ': "' + ch + '"'); break; } };
    const spr = (n, hvor) => { if (!O.has(n)) fejl.push('sprite mangler: ' + n + ' (' + hvor + ')'); };
    if (O.PASSERE.length !== 4) fejl.push('der skal være fire dyrepassere');
    O.PASSERE.forEach((p, i) => { glyph(p.navn, 'PASSERE'); if (!p.say) fejl.push('PASSERE ' + i + ' mangler say'); for (let f = 0; f < 4; f++) spr('p' + i + '_gaa' + f, 'passer'); for (let f = 0; f < 2; f++) spr('p' + i + '_staa' + f, 'passer'); });
    for (const id in O.FODER) { glyph(O.FODER[id].navn, 'FODER.' + id); spr('f_' + id, 'foder'); if (!O.FODER[id].say) fejl.push('FODER.' + id + ' mangler say'); }
    for (const id in O.DYR) { const D = O.DYR[id]; glyph(D.navn, 'DYR.' + id); glyph(D.bog, 'DYR.' + id + '.bog'); for (const n of ['a_' + id, 'a_' + id + '_glad', 'a_' + id + '_nej', 'i_' + id]) spr(n, 'dyr');
      if (!D.sayBog) fejl.push('DYR.' + id + ' mangler sayBog'); if (!D.mad || !D.mad.length) fejl.push('DYR.' + id + ' mangler mad');
      for (const m of D.mad || []) { if (!O.FODER[m.f]) fejl.push('DYR.' + id + ': ukendt foder ' + m.f); for (const k of ['sayVil', 'sayTak', 'sayNej', 'kilde']) if (!m[k]) fejl.push('DYR.' + id + '.' + m.f + ' mangler ' + k); } }
    const sek = [];
    O.LEVELS.forEach((L, i) => { const B = O.BANER[L.id]; if (!B) { fejl.push('BANER mangler ' + L.id); return; } if (!O.THEMES[L.id]) fejl.push('tema mangler: ' + L.id);
      for (const k of ['navn', 'kort', 'did']) { if (!B[k]) fejl.push(L.id + ' mangler ' + k); else glyph(B[k], L.id + '.' + k); } for (const k of ['say', 'sayDid']) if (!B[k]) fejl.push(L.id + ' mangler ' + k);
      if ((B.navn || '').length > 16) fejl.push(L.id + ': navnet er for langt');
      const Q = B.quiz; if (!Q) { fejl.push(L.id + ' mangler quiz'); } else { if (Q.a.length < 2 || Q.a.length > 3) fejl.push(L.id + ': quizzen skal have 2 eller 3 svar'); if (!(Q.ok >= 0 && Q.ok < Q.a.length)) fejl.push(L.id + ': quiz.ok peger forkert');
        glyph(Q.q, L.id + '.quiz.q'); glyph(Q.fact, L.id + '.quiz.fact'); for (const an of Q.a) { glyph(an.n, L.id + '.quiz.a'); spr(an.s, L.id + ' quiz'); } for (const k of ['say', 'sayOk', 'sayNo', 'kilde']) if (!Q[k]) fejl.push(L.id + '.quiz mangler ' + k); }
      try { O.baneLister(L); const fs = L._dyr.map((d) => d.f); if (new Set(fs).size !== fs.length) fejl.push(L.id + ': to dyr i banen får samme foder');
        if (!L.script) { for (const f of O.tjekBane(L)) fejl.push(L.id + ': ' + f); sek.push(O.buildLevel(L).seconds); } } catch (e) { fejl.push(L.id + ': ' + e.message); } });
    const vis = (v, hvor) => { if (typeof v === 'string') glyph(v, hvor); else if (v && typeof v === 'object') for (const k in v) vis(v[k], hvor + '.' + k); }; vis(O.TXT.vis, 'TXT.vis');
    return { fejl, sek, ok3: new Set(O.LEVELS.map((L) => (O.BANER[L.id] || {}).quiz ? O.BANER[L.id].quiz.ok : -1)).size }; });
  check('indhold.js: alle baner, dyr, foder, quizzer og sprites hænger sammen', ind.fejl.length === 0, ind.fejl.length ? '\n     ' + ind.fejl.join('\n     ') : '');
  check('alle byggede baner varer 1 til 2 minutter (v1.2)', ind.sek.every((s) => s >= 60 && s <= 120), ind.sek.join(' '));
  check('det rigtige quizsvar står forskellige steder', ind.ok3 >= 2);
  const streg = REPL.linjer.filter((l) => /[–—]| - /.test(l.tekst));
  check('ingen tankestreger i replikkerne', streg.length === 0, streg.map((l) => l.hvor).join(', '));
  const gammel = fs.existsSync(require('./replikker.cjs').OUT) ? JSON.parse(fs.readFileSync(require('./replikker.cjs').OUT, 'utf8')) : null;
  check(`tools/replikker.json passer med indhold.js (${REPL.antal} replikker)`, !!gammel && JSON.stringify(gammel.linjer) === JSON.stringify(REPL.linjer), gammel ? '' : 'kør node tools/replikker.cjs');
  await closePage(page);

  // ---------- B: på højkant (spillet drejer sig selv) ----------
  page = await newPage('?jul=0', { width: 390, height: 844 });
  check('højkant: spillet er drejet', await ev(page, () => window.OD.rot === true));
  await shot(page, 'portrait_title');
  await tap(page, 320, 250);
  check('højkant: afspilknappen åbner vælg din dyrepasser', await waitScr(page, 'select'));
  await tap(page, 28 + 3 * 150 + 68, 170);
  check('højkant: tryk rammer den rigtige figur', (await G(page, 'st.passer')) === 3);
  await tap(page, 320, 316);
  check('højkant: afspilknappen åbner kortet', await waitScr(page, 'map'));
  await tap(page, 438, 305);
  check('højkant: den store knap starter banen', await waitScr(page, 'play'));
  await page.waitForFunction(() => window.__zoo.g.tut.name === 'move', { timeout: 8000 });
  await swipe(page, 320, 300, -260, 14);
  check('højkant: ét langt swipe op flytter kun én sti', (await G(page, 'g.lane')) === 0, 'sti ' + await G(page, 'g.lane'));
  await swipe(page, 320, 60, 280, 14);
  check('højkant: ét langt swipe ned flytter kun én sti', (await G(page, 'g.lane')) === 1);
  await shot(page, 'portrait_play');
  await closePage(page);

  // ---------- C: gem og juleflaget ----------
  page = await newPage('?jul=1', undefined, { passer: 1, valgt: true, prog: { 0: 3 }, dyr: { rpanda: 2 }, poter: 12, fodret: 2, mute: false });
  check('gemmet (fodretid_v1) læses', await G(page, "st.passer===1&&st.valgt&&st.prog[0]===3&&st.dyr.rpanda===2&&st.poter===12"));
  check('juleflaget kan tvinges med ?jul=1', (await ev(page, () => window.__zoo.xmas)) === true);
  await sleep(300);
  await shot(page, 'xmas_title');
  check('gem: startskærmen viser profilkortet', (await scr(page)) === 'title' && (await G(page, 'st.valgt')));
  await tap(page, 480, 250);
  check('gem: knappen på profilkortet går direkte til kortet', await waitScr(page, 'map'));
  await shot(page, 'xmas_map');
  await tap(page, 68 * 2, 72 * 2);
  check('gem: bane 2 er låst op', (await waitScr(page, 'play')) && (await G(page, 'g.li')) === 1);
  await run(page, "g.objs.some(o=>o.k==='animal'&&o.x<240)", 30);
  await shot(page, 'xmas_play');
  await closePage(page);

  // ---------- D: profilkort og ny spiller ----------
  const hold = async (page, gx, gy, ms) => { const p = await pt(page, gx, gy); await page.touchscreen.touchStart(p.x, p.y); await sleep(ms); await page.touchscreen.touchEnd(); await sleep(300); };
  page = await newPage('?jul=0', undefined, { passer: 3, valgt: true, prog: { 0: 3, 1: 2, 2: 1, 3: 3 }, dyr: { rpanda: 4, tiger: 2, elefant: 3, giraf: 1 }, poter: 140, fodret: 31, mute: true });
  await shot(page, 'profile_title');
  await tap(page, 480, 327);
  check('profil: NY åbner spørgsmålet, og det læses op', (await ev(page, () => window.__zoo.confirm)) && (await G(page, 'OD.lastSay===OD.TXT.say.ny')));
  await shot(page, 'profile_confirm');
  await tap(page, 320, 228);
  check('profil: et kort tryk sletter intet', (await G(page, "st.passer===3&&st.prog[3]===3&&st.dyr.rpanda===4")) && (await ev(page, () => window.__zoo.confirm)));
  await hold(page, 320, 228, 600);
  check('profil: slip før tid sletter intet', await G(page, "st.valgt&&st.poter===140&&st.prog[0]===3"));
  check('profil: gemmet er uændret', await ev(page, (k) => { const s = JSON.parse(localStorage.getItem(k)); return s.valgt && s.prog[3] === 3 && s.dyr.tiger === 2; }, KEY));
  await tap(page, 320, 284);
  check('profil: tilbage lukker spørgsmålet', !(await ev(page, () => window.__zoo.confirm)) && (await scr(page)) === 'title');
  await tap(page, 480, 327);
  await hold(page, 320, 228, 1900);
  check('profil: hold nede i 1,5 sek. giver ny spiller', await waitScr(page, 'select'));
  check('profil: alt er nulstillet, lyden er bevaret', await G(page, "!st.valgt&&st.passer===0&&Object.keys(st.prog).length===0&&Object.keys(st.dyr).length===0&&st.poter===0&&st.fodret===0&&st.mute===true"));
  const saved = await ev(page, (k) => JSON.parse(localStorage.getItem(k)), KEY);
  check('profil: det nulstillede er gemt', saved && saved.valgt === false && Object.keys(saved.prog).length === 0 && Object.keys(saved.dyr).length === 0);
  await shot(page, 'profile_new');
  await closePage(page);

  // ---------- E: kunde.js ----------
  page = await newPage('?jul=0', undefined, null, baseK);
  check('kunde: navn og farve læses fra kunde.js', await G(page, "OD.KUNDE.navn==='Testhaven'&&OD.BTN.fill==='#2f9a58'&&OD.BTN.txt==='#ffffff'"));
  await shot(page, 'kunde_title');
  await closePage(page);
  page = await newPage('?jul=0', undefined, null, baseL);
  await page.waitForFunction(() => !!window.OD.LOGO, { timeout: 5000 }).catch(() => {});
  check('kunde: logo fra kunde.js indlæses og vises på skiltet over porten', await G(page, "!!OD.LOGO&&OD.LOGO.width>0&&OD.KUNDE.navn==='Testhaven'"));
  await shot(page, 'kunde_skilt');
  await closePage(page);

  // ---------- E1: v1.2 potemåler, krat og gæster ----------
  page = await newPage('?jul=0', undefined, { passer: 1, valgt: true, prog: { 0: 3 }, dyr: {}, poter: 0, fodret: 0, mute: true });
  await ev(page, () => window.__zoo.start(1)); await waitScr(page, 'play');
  const v12 = await ev(page, () => { const O = window.OD, g = O.g; g.phase = 'run'; g.objs = []; g.hearts = 3; g.inv = 0;
    const r = {}; for (let i = 0; i < 9; i++) g.objs.push(O.mkPote(g.lane, 92 + i * 0.01));
    O.g.lane = g.lane; window.__zoo.step(1 / 60); r.ni = g.poteM === 9 && g.hearts === 3;
    g.objs.push(O.mkPote(g.lane, 92)); window.__zoo.step(1 / 60); r.ti = g.poteM === 0 && g.hearts === 4 && g.poter === 10;
    g.objs = []; g.bellCd = 0; const ga = O.mkHaz('gaest', 0, 140, 12, null); g.objs.push(ga); const sc = g.score; r.ring = O.ring() && ga.fly && g.score === sc + 20;
    for (let i = 0; i < 60; i++) window.__zoo.step(1 / 60); r.vaek = !g.objs.includes(ga);
    g.objs = []; g.inv = 0; const h0 = g.hearts; g.bellCd = 0; const kr = O.mkHaz('krat', g.lane, 100, 0, null); g.objs.push(kr); O.ring(); r.kratBlive = !kr.fly;
    for (let i = 0; i < 30; i++) window.__zoo.step(1 / 60); r.kratSlag = g.hearts === h0 - 1;
    r.spr = ['krat', 'krat_sav', 'krat_sne', 'gaest0', 'gaest1', 'gaest2', 'gaest0_b'].every((n) => O.has(n));
    r.baner = O.LEVELS.slice(1).every((L) => { const hz = Object.values(L.haz); return hz.includes('krat') && hz.includes('gaest'); });
    return r; });
  check('v1.2: ni poter fylder måleren, den tiende giver et ekstra hjerte', v12.ni && v12.ti, JSON.stringify(v12));
  check('v1.2: klokken får en gæst til at gå til side og giver 20 point', v12.ring && v12.vaek);
  check('v1.2: krat flytter sig ikke for klokken og koster et hjerte', v12.kratBlive && v12.kratSlag);
  check('v1.2: krat og gæster er tegnet og findes i alle baner efter øvebanen', v12.spr && v12.baner);
  await shot(page, 'v12_hud');
  await closePage(page);

  // ---------- E2: fælles topscorerliste (src/scores.js) ----------
  /* tæller pixels i feltet til det fælles tal på startskærmen */
  const talPixels = (page) => ev(page, () => { const d = window.OD.b.getImageData(12, 10, 150, 30).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 60 && d[i + 1] < 60 && d[i + 2] < 90) n++; return n; });
  const venter = (fn, ms = 6000) => new Promise((res) => { const t0 = Date.now(); const k = () => { if (fn()) res(true); else if (Date.now() - t0 > ms) res(false); else setTimeout(k, 40); }; k(); });
  const slutBane = (page, score, antal) => ev(page, (s, a, f) => { const O = window.OD; O.g.score = s; O.g[f] = a; O.finish(); return !!O.g.result; }, score, antal, 'fed');
  const SAVE = { passer: 3, valgt: true, prog: { 0: 3 }, dyr: { rpanda: 2 }, poter: 12, fodret: 2, mute: true };
  page = await newPage('?jul=0', undefined, SAVE);
  const pix0 = await talPixels(page);
  await ev(page, () => window.__zoo.start(1)); await waitScr(page, 'play');
  check('uden scores: banen kan startes og afsluttes som før', await slutBane(page, 900, 9));
  await sleep(300);
  check('uden scores: ingen kroge, intet gemt og intet fælles tal', await ev(page, (k) => window.OD.SCORES_URL === '' && window.OD.scores.on === false && !window.OD.onBaneStart && !window.OD.onBaneSlut && !window.OD.titelEkstra && localStorage.getItem(k) === null, 'fodretid_scores'));
  check('uden scores: ingen netværkskald ud af spillet i hele testen', fremmede.length === 0, fremmede.slice(0, 3).join(' '));
  await closePage(page);

  const att = await scoresAttrap('dyr');
  const srvS = await serve({ '/kunde.js': `window.KUNDE={navn:null,logo:null,praesenterer:null,farver:{},scores:'${att.url}'};` });
  const baseS = `http://127.0.0.1:${srvS.address().port}/`;
  page = await newPage('?jul=0', undefined, SAVE, baseS);
  await page.waitForFunction(() => window.OD.scores.total === 1234, { timeout: 5000 }).catch(() => {});
  await sleep(200);
  const pix1 = await talPixels(page);
  check('med scores: det fælles tal hentes fra serveren og vises på startskærmen', (await ev(page, () => window.OD.scores.total)) === 1234 && att.log.some((l) => l.method === 'GET' && l.path === '/total') && pix1 > pix0 + 60, `pixels ${pix0} -> ${pix1}`);
  await shot(page, 'scores_title');
  await ev(page, () => window.__zoo.start(1)); await waitScr(page, 'play');
  await venter(() => att.log.some((l) => l.path === '/run/start'));
  const st1 = att.log.find((l) => l.path === '/run/start');
  check('med scores: et løb startes, når banen starter', !!st1 && st1.method === 'POST' && st1.data.level === 'asien2' && /^[a-f0-9]{32}$/.test(st1.data.pid) && Object.keys(st1.data).sort().join() === 'level,pid', JSON.stringify(st1 && st1.data));
  await slutBane(page, 1500, 12);
  await venter(() => att.log.some((l) => l.path === '/run/finish'));
  const fi1 = att.log.find((l) => l.path === '/run/finish');
  check('med scores: løbet afsluttes ved resultatskærmen med point, antal og stjerner', !!fi1 && fi1.data.run === 'attrap-loeb-00000001' && fi1.data.pid === st1.data.pid && fi1.data.score === 1500 && fi1.data.dyr === 12 && fi1.data.stars >= 1 && fi1.data.stars <= 3 && fi1.data.stars === await ev(page, () => window.OD.g.result.stars), JSON.stringify(fi1 && fi1.data));
  check('med scores: ingen navne og ingen andre oplysninger sendes', !!fi1 && Object.keys(fi1.data).sort().join() === 'dyr,fig,pid,run,score,stars' && fi1.data.fig === 3, fi1 ? Object.keys(fi1.data).sort().join() : '');
  await page.waitForFunction(() => window.OD.scores.total === 1246 && window.OD.scores.vent === 0, { timeout: 5000 }).catch(() => {});
  check('med scores: det fælles tal følger med, når løbet er godkendt', await ev(page, () => window.OD.scores.total === 1246 && window.OD.scores.vent === 0));
  /* serveren falder ud midt i en bane: resultatet gemmes og sendes, næste gang spillet åbnes */
  const fejl0 = errors.length;
  await ev(page, () => window.OD.again()); await sleep(700); await waitScr(page, 'play');
  await venter(() => att.log.filter((l) => l.path === '/run/start').length === 2);
  att.ok = false;
  await slutBane(page, 800, 5);
  await venter(() => att.log.some((l) => l.path === '/run/finish' && !l.ok));
  await sleep(300);
  check('serveren svarer ikke ved mål: spillet viser resultatet, og løbet venter', await ev(page, (k) => !!window.OD.g.result && window.OD.scores.vent === 1 && JSON.parse(localStorage.getItem(k)).vent.length === 1, 'fodretid_scores'));
  att.ok = true;
  await page.reload({ waitUntil: 'load' });
  await page.waitForFunction(() => window.OD && window.OD.scores && window.OD.scores.vent === 0 && window.OD.scores.total === 1251, { timeout: 6000 }).catch(() => {});
  check('det ventende løb sendes, når serveren svarer igen', att.total === 1251 && await ev(page, () => window.OD.scores.vent === 0 && window.OD.scores.total === 1251), String(att.total));
  await closePage(page);
  /* serveren er nede fra start: intet tal, ingen fejl i spillet */
  att.ok = false;
  page = await newPage('?jul=0', undefined, SAVE, baseS);
  await sleep(900);
  const pix2 = await talPixels(page);
  check('serveren svarer ikke: intet tal på startskærmen', (await ev(page, () => window.OD.scores.total)) === null && Math.abs(pix2 - pix0) < 30, `pixels ${pix0} -> ${pix2}`);
  await ev(page, () => window.__zoo.start(1)); await waitScr(page, 'play');
  await venter(() => att.log.filter((l) => l.path === '/run/start' && !l.ok).length >= 1);
  check('serveren svarer ikke: banen kan spilles og afsluttes, og intet venter', (await slutBane(page, 700, 4)) && await ev(page, () => window.OD.scores.vent === 0));
  await sleep(300);
  const nye = errors.slice(fejl0);
  check('serveren svarer ikke: kun netværksfejl i konsollen, ingen fejl i spillet', nye.length > 0 && nye.every((e) => /500/.test(e) && !/pageerror/.test(e)), nye.filter((e) => !/500/.test(e)).join(' | '));
  errors.length = fejl0;
  await closePage(page);
  att.srv.close(); srvS.close();

  // ---------- F: alt, der blev sagt, står i replikkerne ----------
  const tmp = await newPage('?jul=0');
  const ukendt = await tmp.evaluate((linjer, sagt) => { const V = window.Stemme({ base: '', klip: linjer.map((l, i) => ['x' + i, l]) }); return sagt.filter((t) => V.plan(t).miss.length); }, REPL.linjer.map((l) => l.tekst), [...sagt]);
  check(`alt, der blev sagt (${sagt.size} forskellige), er hele replikker fra indhold.js`, ukendt.length === 0, ukendt.join(' || '));
  await tmp.close();

  if (errors.length) { failed++; console.log('KONSOL:'); for (const e of errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  STEMME.report(stemmeLog);
  await browser.close(); srv.close(); srvK.close(); srvL.close();
  console.log(failed ? `\n${failed} FEJL` : '\nALT GRØNT');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
