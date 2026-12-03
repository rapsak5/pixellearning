#!/usr/bin/env node
/* Tester forældrelåsen (src/laas.js) med rigtige berøringer i en hovedløs Chrome:
   lås fra som standard, voksenport med hold og regnestykke, vælg pinkode, lås til,
   spillet starter med børsteuret, børsteuret åbner, timeglasset tæller ned, tiden
   løber ud midt i en bane (banen gøres færdig), Tandfeen sover, intervallet udløber,
   pinkoden låser op, glemt pinkode, uret stillet tilbage, og at Ny spiller ikke
   sletter låsen. Uret skrues frem med window.__tand.laas.skru(ms).

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_laas.cjs
*/
const { SHOTS, serve, launch, fs, path } = require('./testlib.cjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let failed = 0;
const check = (name, ok, extra = '') => { console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const MIN = 60000, TIME = 3600000;

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await launch();
  const errors = [];
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
  const open = async (q) => { await page.goto(base + q, { waitUntil: 'load' }); await page.waitForFunction(() => window.__tand && window.__tand.laas, { timeout: 20000 }); await sleep(900); };
  const pt = (gx, gy) => page.evaluate((x, y) => { const r = document.getElementById('stage').getBoundingClientRect(), sc = r.width / 640; return { x: r.left + r.width / 2 + (x - 320) * sc, y: r.top + r.height / 2 + (y - 180) * sc }; }, gx, gy);
  const tap = async (gx, gy, wait = 450) => { const p = await pt(gx, gy); await page.touchscreen.tap(p.x, p.y); await sleep(wait); };
  const hold = async (gx, gy, ms) => { const p = await pt(gx, gy); await page.touchscreen.touchStart(p.x, p.y); await sleep(ms); await page.touchscreen.touchEnd(); await sleep(600); };
  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  const scr = () => ev(() => window.__tand.scr);
  const waitScr = (s, ms = 8000) => page.waitForFunction((n) => window.__tand.scr === n && !window.__tand.fading, { timeout: ms }, s).then(() => true, () => false);
  const K = (expr) => page.evaluate(`(()=>{const Lk=window.__tand.laas,L=Lk.L,V=Lk.V,sagt=window.__tand.sagt,I=window.TF_INDHOLD;return (${expr})})()`);
  const shot = (n) => page.screenshot({ path: path.join(SHOTS, `laas_${n}.png`) });
  /* tast på voksenskærmens taster (spilkoordinater) */
  const KEYPOS = { 1: [404, 81], 2: [492, 81], 3: [580, 81], 4: [404, 147], 5: [492, 147], 6: [580, 147], 7: [404, 213], 8: [492, 213], 9: [580, 213], SLET: [404, 279], 0: [492, 279], OK: [580, 279] };
  const taster = async (s) => { for (const ch of s) { const [x, y] = KEYPOS[ch]; await tap(x, y, 200); } };

  /* ---------- 1. fra som standard ---------- */
  await open('?jul=0');
  check('låsen er fra som standard', await K("Lk.status()==='fri' && !L.on"));
  check('spillet starter på startskærmen', (await scr()) === 'title');
  await shot('1_start');
  await ev(() => window.__tand.go('map'));
  check('kortet kan åbnes frit', await waitScr('map'));
  await ev(() => window.__tand.go('title')); await waitScr('title');

  /* ---------- 2. voksenport ---------- */
  await tap(38, 28, 700);
  check('kort tryk på forældreknappen åbner ikke noget', (await scr()) === 'title');
  await hold(38, 28, 800);
  check('kort hold (0,8 s) åbner ikke', (await scr()) === 'title');
  await hold(38, 28, 2300);
  check('hold i 2 s åbner voksenporten', await waitScr('voksen'));
  check('voksenporten siger "til en voksen"', await K('sagt.includes(I.laas.voksenSay)'));
  check('første trin er et regnestykke', await K("V.fase==='port' && /\\d+ x \\d+/.test(V.q)"));
  await shot('2_port');
  const forkert = await K('String((V.ret+1)%100)');
  await taster(forkert + 'OK'.replace(/OK/, '')); await tap(...KEYPOS.OK, 300);
  check('forkert svar giver nyt regnestykke og bliver i porten', await K("V.fase==='port' && V.fejl===1"));
  await taster(String(await K('V.ret'))); await tap(...KEYPOS.OK, 400);
  check('rigtigt svar og ingen kode: vælg pinkode', await K("V.fase==='nypin'"));
  await shot('3_nypin');
  await taster('1234'); await sleep(400);
  check('fire cifre: skriv igen', await K("V.fase==='gentag'"));
  await taster('1299'); await sleep(400);
  check('forskellige koder afvises', await K("V.fase==='nypin' && L.pin===''"));
  await taster('1234'); await sleep(400); await taster('1234'); await sleep(500);
  check('pinkoden er gemt, og indstillingerne vises', await K("L.pin==='1234' && V.fase==='indst'"));
  await shot('4_indst_fra');

  /* ---------- 3. lås til ---------- */
  await tap(350, 69); // TIL
  check('lås til: venter på børstning', await K("L.on && Lk.status()==='boerst'"));
  await tap(458, 121); // 20 MIN
  await tap(458, 173); // 2 TIMER (standard), tryk 4 TIMER og tilbage
  await tap(566, 173); check('låst periode kan sættes til 4 timer', await K('L.pause===4'));
  await tap(458, 173); check('og tilbage til 2 timer', await K('L.pause===2'));
  await tap(350, 121); check('spilletid sat til 10 minutter', await K('L.spil===10'));
  await shot('5_indst_til');
  await tap(542, 269); // FÆRDIG
  check('færdig går til startskærmen', await waitScr('title'));
  await shot('6_start_laast');
  await tap(320, 150, 900);
  check('tryk på spil går til børsteuret', await waitScr('ur'));
  check('feen siger "først børster vi tænder"', await K('sagt.includes(I.laas.boerstSay+" "+I.ur.klar.say)'));
  check('kortet kan ikke åbnes uden børstning', await ev(() => { window.__tand.go('map'); return true; }) && (await sleep(900), (await scr()) !== 'map'));

  /* ---------- 4. spillet starter med børsteuret ---------- */
  await open('?jul=0&fart=60');
  check('med låsen til starter spillet med børsteuret', await waitScr('ur'));
  await ev(() => window.__tand.urStart());
  await page.waitForFunction(() => window.__tand.ur && window.__tand.ur.phase === 'slut', { timeout: 10000 }).catch(() => {});
  await sleep(300);
  check('to minutters børstning åbner spillet', await K("Lk.status()==='spil' && Math.abs(L.aaben-Lk.now()-10*60000)<5000"));
  await sleep(3600);
  check('feen siger "nu må du spille"', await K('sagt.includes(I.laas.spilSay)'));
  await shot('7_ur_aaben');
  await tap(540, 264, 900);
  check('den store knap går ind i spillet', (await waitScr('select')) || (await scr()) === 'map');
  await ev(() => window.__tand.go('map')); await waitScr('map');
  await sleep(300);
  await shot('8_kort_timeglas');
  check('timeglasset viser 10 MIN', await K("Lk.tid(L.aaben-Lk.now())==='10 MIN'"));

  /* ---------- 5. tiden løber ud på kortet ---------- */
  await ev(() => window.__tand.laas.skru(10 * 60000 + 2000));
  check('når tiden er gået på kortet: Tandfeen sover', await waitScr('sover'));
  check('feen siger "tandfeen sover nu"', await K('sagt.includes(I.laas.soverSay)'));
  await shot('9_sover');
  await ev(() => window.__tand.go('map')); await sleep(900);
  check('kortet er låst, mens feen sover', (await scr()) === 'sover');
  await ev(() => window.__tand.go('title')); await waitScr('title');
  await tap(320, 150, 900);
  check('tryk på spil fra startskærmen går til sove-skærmen', await waitScr('sover'));

  /* ---------- 6. uret stilles tilbage ---------- */
  const foer = await K('L.sov-Lk.now()');
  await ev(() => window.__tand.laas.skru(-3 * 3600000));
  await sleep(500);
  const efter = await K('L.sov-Lk.now()');
  check('uret 3 timer tilbage: feen sover stadig', await K("Lk.status()==='sover'"));
  check('og den låste tid bliver ikke længere', efter <= foer, `(${Math.round(foer / 1000)} s før, ${Math.round(efter / 1000)} s efter)`);
  await ev(() => window.__tand.laas.skru(3 * 3600000));

  /* ---------- 7. intervallet udløber ---------- */
  await ev(() => window.__tand.laas.skru(2 * 3600000 + 2000));
  await sleep(700);
  check('efter 2 timer er feen vågen igen', await K("Lk.status()==='boerst'"));
  check('feen siger "kom og børst tænder"', await K('sagt.includes(I.laas.vaagenSay)'));
  await shot('10_vaagen');
  await tap(320, 320, 900);
  check('knappen på sove-skærmen går til børsteuret', await waitScr('ur'));

  /* ---------- 8. tiden løber ud midt i en bane ---------- */
  await ev(() => window.__tand.laas.startPeriode());
  await ev(() => window.__tand.start(1));
  await waitScr('play');
  await ev(() => window.__tand.laas.skru(10 * 60000 + 2000));
  await sleep(1200);
  check('tiden løber ud midt i banen: banen kan gøres færdig', (await scr()) === 'play');
  check('feen siger "flyv banen færdig"', await K('sagt.includes(I.laas.tidSay)'));
  await shot('11_bane_tid_gaaet');
  await ev(() => window.OD.startLeg(1, () => window.__tand.go('play')));
  check('børstelegen efter banen er tilladt', await waitScr('leg'));
  await shot('11b_leg');
  for (let i = 0; i < 80 && (await ev(() => window.__tand.leg.step)) < 5; i++) { await ev(() => window.__tand.legTap()); await sleep(150); }
  await sleep(1500); await ev(() => window.__tand.legTap());
  check('og tilbage til resultatet bagefter', await waitScr('play'));
  await ev(() => window.__tand.go('play')); await sleep(900);
  check('en ny bane derefter giver sove-skærmen', await waitScr('sover'));

  /* ---------- 9. pinkoden låser op ---------- */
  await hold(38, 28, 2300);
  check('forældreknappen virker på sove-skærmen', await waitScr('voksen'));
  await taster(String(await K('V.ret'))); await tap(...KEYPOS.OK, 400);
  check('med en kode spørges der efter pinkoden', await K("V.fase==='pin'"));
  await taster('9999'); await sleep(400);
  check('forkert pinkode låser ikke op', await K("V.fase==='pin' && V.fejl>=1"));
  await shot('12_pin');
  await taster('1234'); await sleep(500);
  check('rigtig pinkode giver indstillingerne', await K("V.fase==='indst'"));
  await tap(124, 269); // GIV SPILLETID NU
  check('giv spilletid nu låser op', await K("Lk.status()==='spil'"));
  await tap(542, 269);
  check('færdig går tilbage', await waitScr('title'));
  await tap(320, 150, 900);
  check('nu kan spillet åbnes', ['select', 'map'].includes(await scr()));

  /* ---------- 10. glemt pinkode ---------- */
  await ev(() => window.__tand.go('title')); await waitScr('title');
  await hold(38, 28, 2300); await waitScr('voksen');
  await taster(String(await K('V.ret'))); await tap(...KEYPOS.OK, 400);
  await tap(122, 269); // GLEMT KODE?
  check('glemt kode giver et sværere regnestykke', await K("V.fase==='glemt' && /\\d+ x \\d+ \\+ \\d+/.test(V.q)"));
  await shot('13_glemt');
  await taster(String(await K('V.ret'))); await tap(...KEYPOS.OK, 400);
  check('rigtigt svar nulstiller koden: vælg ny', await K("V.fase==='nypin' && L.pin===''"));
  await taster('4321'); await sleep(400); await taster('4321'); await sleep(500);
  check('ny kode gemt', await K("L.pin==='4321' && V.fase==='indst'"));

  /* ---------- 11. Ny spiller sletter ikke låsen ---------- */
  await ev(() => window.OD.newPlayer());
  check('Ny spiller sletter ikke låsen', await K("(()=>{const s=JSON.parse(localStorage.getItem(Lk.KEY));return s.on===true&&s.pin==='4321'})()"));

  /* ---------- 12. lås fra igen ---------- */
  await tap(458, 69); // FRA
  check('lås fra: spillet er frit', await K("Lk.status()==='fri'"));
  await tap(542, 269); await waitScr('title');
  await ev(() => window.__tand.go('map'));
  check('kortet kan åbnes frit igen', await waitScr('map'));

  check('ingen konsolfejl', errors.length === 0, errors.slice(0, 5).join(' | '));
  await browser.close(); srv.close();
  console.log(failed ? `\n${failed} FEJL` : '\nALT GRØNT');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
