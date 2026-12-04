#!/usr/bin/env node
/* Automatisk gennemspilning af alle ni baner i en hovedløs Chrome.

   En robot spiller banerne hurtigere end realtid via testkrogene i window.__zoo.
   Den ser kun det, der er på skærmen, skifter én sti ad gangen, har en reaktionstid
   mellem hvert skift, henter det foder, det næste dyr vil have, og ringer med klokken,
   når der er fugle foran. Gemmer skærmbilleder i tools/shots/.

     NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
     ONLY=2,5 ...       spiller kun de baner (1 til 9)
     JUL=1 ...          tvinger juleudgaven
     BOT=none ...       robotten styrer ikke og ringer ikke (tester at man aldrig kan sidde fast, heller ikke i øvebanen)
     VERBOSE=1 ...      viser hvor hjerter blev mistet
*/
const { serve, launch, SHOTS, fs, path } = require('./server.cjs');
const STEMME = require('./stemme_hook.cjs'), stemmeLog = {};
const REPL = require('./replikker.cjs').collect();

/* Køres inde på siden. Stepper spillet med fast tidsskridt, til 'until' er nået:
   'early' (12 sek. inde), 'mid' (halvvejs) eller 'result'. */
function simulate(level, until, maxSec, mode) {
  const o = window.__zoo, DT = 1 / 60;
  const REACT = 0.4;           // sekunder mellem to stiskift (reaktion og finger)
  const SLOT = 0.1, HORIZON = 46;
  let bot = window.__bot;
  if (!bot || bot.level !== level) {
    bot = window.__bot = { level, cd: 0, wait: 0, frames: 0, moves: 0, events: [], hearts: 3, retries: 0, rings: 0, scared: 0, nej: 0, ms: 0 };
    o.manual(true);
    o.start(level);
    for (let i = 0; i < 90 && (o.scr !== 'play' || o.fading); i++) o.step(DT);
  }
  // planlægning: bedste første træk (-1, 0, 1) ud fra det, der kan ses
  function plan(list, lane, carry, want) {
    const haz = list.filter((e) => e.k === 'haz'), good = [];
    const right = list.filter((e) => e.k === 'food' && e.f === want).sort((p, q) => p.tin - q.tin)[0];
    for (const e of list) {
      if (e.k === 'pote') good.push({ e, v: 1 });
      else if (e.k === 'quiz') good.push({ e, v: 4 });
      else if (e.k === 'food') { if (e.f === want) { if (carry !== want) good.push({ e, v: 9 }); } else if (carry === want || (right && right.tin <= e.tin + 0.05)) good.push({ e, v: -7, wide: true }); }
      else if (e.k === 'animal') { if (e.f === want && (carry === want || (right && right.tin < e.tin))) good.push({ e, v: 12 }); }
    }
    const danger = (l, t0, t1) => { for (const h of haz) if (h.lane === l && h.tin - 0.14 < t1 && h.tout + 0.1 > t0) return true; return false; };
    const gain = (l, t0, t1) => { let v = 0; for (const { e, v: val, wide } of good) { if (e.lane !== l) continue;
      if (wide) { if (e.tin < t1 && e.tout > t0) v += val; } else { const m = Math.max(0, (e.tin + e.tout) / 2); if (m >= t0 && m < t1) v += val; } } return v; };
    const memo = new Map();
    const f = (s, l, cd) => {
      if (s >= HORIZON) return 0;
      const key = s * 100 + l * 10 + cd; if (memo.has(key)) return memo.get(key);
      const t0 = s * SLOT, t1 = t0 + SLOT;
      const here = (danger(l, t0, t1) ? -1000 : 0) + gain(l, t0, t1) + (l === 1 ? 0.01 : 0);
      let best = here + f(s + 1, l, Math.max(0, cd - 1));
      if (cd === 0) for (const d of [-1, 1]) { const m = l + d; if (m < 0 || m > 2) continue;
        const v = here + (danger(m, t0, t0 + 0.3) ? -1000 : 0) - 0.3 + f(s + 1, m, Math.round(REACT / SLOT)); if (v > best) best = v; }
      memo.set(key, best); return best;
    };
    let bestD = 0, bestV = -1e9;
    for (const d of [0, -1, 1]) { const m = lane + d; if (m < 0 || m > 2) continue;
      const v = d === 0 ? (danger(lane, 0, SLOT) ? -1000 : 0) + gain(lane, 0, SLOT) + f(1, lane, 0)
        : (danger(m, 0, 0.3) ? -1000 : 0) + (danger(lane, 0, SLOT) ? -1000 : 0) - 0.3 + f(1, m, Math.round(REACT / SLOT));
      if (v > bestV + 1e-6) { bestV = v; bestD = d; } }
    return bestD;
  }
  const done = (g) => {
    if (g.result) return true;
    if (until === 'early') return g.t > 12;
    if (until === 'mid') return g.tut ? g.step >= 5 : g.dist > g.endX * 0.55;
    return false;
  };
  const max = Math.round(maxSec / DT);
  for (let i = 0; i < max; i++) {
    o.step(DT); bot.frames++;
    const g = o.g; if (!g || o.scr !== 'play') continue;
    if (g.hearts < bot.hearts) bot.events.push(`mistede hjerte ved t=${g.t.toFixed(1)} sti ${g.lane}`);
    bot.hearts = g.hearts;
    if (g.retry && !bot.inRetry) { bot.retries++; bot.events.push(`PRØV IGEN ved t=${g.t.toFixed(1)}`); }
    bot.inRetry = !!g.retry;
    const nejNow = g.objs.filter((q) => q.k === 'animal' && q.nejSaid).length; if (nejNow > (bot.nejSeen || 0)) bot.nej++; bot.nejSeen = nejNow;
    for (const q of g.objs) if (q.k === 'animal' && q.state !== 'glad' && !q.missLogged && q.x + q.w < 80) { q.missLogged = true; bot.events.push(`dyr ikke fodret ved t=${g.t.toFixed(1)}: ${q.a} ville have ${q.f}, trillebør ${g.carry || 'tom'}, dyr på sti ${q.lane}, robot på sti ${g.lane}`); }
    if (g.carry !== bot.carry) { const nx = o.next(); if (g.carry && nx && g.carry !== nx.f) bot.events.push(`tog ${g.carry} ved t=${g.t.toFixed(1)}, men næste dyr (${nx.a}) vil have ${nx.f}. Sti ${g.lane}. Synligt: ${o.ahead().map((e) => e.k[0] + ':' + (e.f || e.type) + '@' + e.lane + '/' + e.tin.toFixed(1)).join(' ')}`); bot.carry = g.carry; }
    if (done(g)) break;
    bot.cd -= DT;
    if (g.quiz) { bot.wait += DT; if (!g.quiz.done && bot.wait > 0.8) { o.answer(g.B.quiz.ok); bot.wait = 0; } else if (g.quiz.done && bot.wait > 0.6) { o.closeQuiz(); bot.wait = 0; } continue; }
    if (g.retry) continue;
    const steer = mode !== 'none';
    // klokken: ring, når en fugl er tæt på
    if (steer && g.bellCd <= 0 && g.objs.some((q) => q.k === 'haz' && q.bird && !q.fly && q.x > 92 && q.x < 92 + 150)) {
      const before = g.objs.filter((q) => q.fly).length; if (o.ring()) { bot.rings++; bot.scared += g.objs.filter((q) => q.fly).length - before; } }
    if (bot.cd > 0 || bot.frames % 2) continue;
    let d = 0;
    if (steer && g.tut && g.tut.name === 'move') d = !g.visited.has(0) ? -1 : !g.visited.has(2) ? 1 : 0;
    else if (steer) { const nx = o.next(); d = plan(o.ahead(), g.lane, g.carry, nx ? nx.f : null); }
    if (d) { const before = g.lane; o.lane(d); if (g.lane !== before) { bot.cd = REACT; bot.moves++; } }
  }
  if (o.g && o.g.result) for (let i = 0; i < 120; i++) o.step(DT);   // lad stjernerne lande
  { const t0 = performance.now(); for (let i = 0; i < 30; i++) o.render(); bot.ms = (performance.now() - t0) / 30; }
  const g = o.g, m = g ? o.mission() : null;
  return g ? { done: !!g.result, stars: g.result ? g.result.stars : 0, crit: g.result ? g.result.crit : null, t: g.t, lost: g.lost, fed: g.fed, tot: g.tot.dyr, goal: m.goal, poter: g.poter, poteTot: g.tot.pote,
    tries: bot.retries, rings: bot.rings, scared: bot.scared, nej: bot.nej, ms: bot.ms, score: g.score, phase: g.tut ? g.tut.name : g.phase, events: bot.events, moves: bot.moves, est: g.built ? g.built.seconds : 0,
    fejl: g.tut ? [] : o.tjek(level) } : { done: false, events: ['ingen bane'], fejl: [] };
}

(async () => {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const jul = process.env.JUL ? `?jul=${process.env.JUL}` : '?jul=0';
  const url = `http://127.0.0.1:${srv.address().port}/${jul}`;
  const browser = await launch();
  const errors = [];
  const page = await browser.newPage();
  await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
  page.on('console', (m) => { if ((m.type() === 'error' || m.type() === 'warning') && !/favicon|404/.test(m.text())) errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await STEMME.attach(page, stemmeLog);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__zoo && window.__zoo.scr === 'title', { timeout: 20000 });
  const ids = await page.evaluate(() => window.__zoo.levels.map((l) => l.id));
  const only = process.env.ONLY ? process.env.ONLY.split(',').map((n) => +n - 1) : ids.map((_, i) => i);
  const MODE = process.env.BOT || 'smart';   // BOT=none: robotten styrer ikke. Banerne skal stadig kunne gennemføres (ingen game over)
  if (MODE === 'none') console.log('robotten styrer ikke: tester at ingen bane kan gå i stå');
  let failed = 0;
  for (const li of only) {
    const tag = `${li + 1}_${ids[li]}`;
    let r;
    for (const until of ['early', 'mid', 'result']) {
      r = await page.evaluate(simulate, li, until, until === 'result' ? 900 : 500, MODE);
      await page.screenshot({ path: path.join(SHOTS, `play_${tag}_${until}.png`) });
      if (r.done) { if (until !== 'result') await page.screenshot({ path: path.join(SHOTS, `play_${tag}_result.png`) }); break; }
    }
    /* krav: banen gennemføres. Med robot: alle dyr kan fodres (mindst målet), banen varer 1 til 2 minutter (v1.2), og byggeren har ingen fejl */
    const why = [];
    if (!r.done) why.push('stoppede i ' + r.phase);
    if (r.fejl.length) why.push('banefejl: ' + r.fejl.join('; '));
    if (MODE !== 'none' && r.done) { if (r.fed < r.goal) why.push(`kun ${r.fed} af ${r.tot} dyr fodret`); if (r.stars < 3) why.push('robotten fik ikke tre stjerner'); const lo = li === 0 ? 40 : 60; if (r.t < lo || r.t > 120) why.push(`banen varer ${Math.round(r.t)} sek. (skal være ${lo} til 120)`); }
    const ok = !why.length; if (!ok) failed++;
    console.log(`${ok ? 'ok  ' : 'FEJL'} bane ${li + 1} ${ids[li].padEnd(9)} tid ${String(Math.round(r.t)).padStart(3)}s  dyr fodret ${r.fed}/${r.tot} (mål ${r.goal})  nej tak ${r.nej}  hjerter mistet ${r.lost}  prøv igen ${r.tries}  klokke ${r.rings} (fugle ${r.scared})  poter ${r.poter}/${r.poteTot}  stjerner ${r.stars}  tegning ${r.ms.toFixed(1)}ms${ok ? '' : '  <- ' + why.join(', ')}`);
    if (process.env.VERBOSE) for (const e of r.events) console.log('       ' + e);
  }
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('fodretid_v1') || '{}'));
  console.log(`gemt: prog ${JSON.stringify(save.prog)} dyr ${JSON.stringify(save.dyr)} poter ${save.poter}`);
  /* alt, spillet sagde, skal være hele replikker fra indhold.js (tools/replikker.json) */
  const ukendt = await page.evaluate((linjer) => { const V = window.Stemme({ base: '', klip: linjer.map((l, i) => ['x' + i, l]) }); return [...new Set(window.__zoo.sagt)].filter((t) => V.plan(t).miss.length); }, REPL.linjer.map((l) => l.tekst));
  if (ukendt.length) { failed++; console.log('FEJL sagt uden for replikkerne: ' + ukendt.join(' || ')); } else console.log('ok   alt, der blev sagt, findes i replikkerne');
  if (errors.length) { failed++; console.log('KONSOL:'); for (const e of errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  STEMME.report(stemmeLog);
  await browser.close(); srv.close();
  console.log(failed ? `\n${failed} FEJL` : '\nALT GRØNT');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
