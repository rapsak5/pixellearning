#!/usr/bin/env node
/* Automatisk gennemspilning af alle ni baner i en hovedløs Chrome.

   En robot spiller banerne hurtigere end realtid via testkrogene i window.__tand.
   Den ser kun det, der er på skærmen, skifter én højde ad gangen og har en
   reaktionstid mellem hvert skift. Efter banen spiller den børstelegen.
   Gemmer skærmbilleder i tools/shots/.

     NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs
     ONLY=2,5 ...       spiller kun de baner (1 til 9)
     JUL=1 ...          tvinger juleudgaven
     BOT=none ...       robotten styrer ikke og rører ikke børstelegen (tester at man ikke kan sidde fast).
                        Øvebanen kræver styring og køres normalt. Quizzen besvares.
     VERBOSE=1 ...      viser hvor hjerter blev mistet
     REACT=0.8 ...      robottens reaktionstid på alle baner (ellers 0,45 på bane 1 til 3, 0,35 på 4 til 6 og 0,25 på 7 til 9)
*/
const { SHOTS, serve, launch, fs, path } = require('./testlib.cjs');
const STEMME = require('./stemme_hook.cjs'), stemmeLog = {};

/* Køres inde på siden. Stepper spillet med fast tidsskridt, til 'until' er nået:
   'early' (9 sek. inde), 'mid' (halvvejs), 'boss' (bossen er startet), 'leg' (børstelegen er i gang) eller 'result'. */
function simulate(level, until, maxSec, mode, react) {
  const o = window.__tand, DT = 1 / 60;
  const REACT = react || 0.45; // sekunder mellem to skift (reaktion og finger). 0.45 er et barn, 0.3 en hurtig voksen
  const SLOT = 0.1, HORIZON = 34;
  let bot = window.__bot;
  if (!bot || bot.level !== level) {
    bot = window.__bot = { level, cd: 0, wait: 0, frames: 0, moves: 0, events: [], hearts: 3, retries: 0, brushes: 0, legT: 0, legAuto: 0, legStrokes: 0, legSeen: false, ms: 0 };
    o.manual(true);
    o.start(level);
    for (let i = 0; i < 90 && (o.scr !== 'play' || o.fading); i++) o.step(DT);
  }
  const VAL = { trap: 6, key: 5, brush: 4, tand: 3, quiz: 4, glimt: 1 };
  // planlægning: bedste første træk (-1, 0, 1) ud fra det, der kan ses
  function plan(list, lane) {
    const haz = list.filter((e) => e.k === 'haz'), good = list.filter((e) => e.k !== 'haz');
    const danger = (l, t0, t1) => { for (const h of haz) if (h.lanes.includes(l) && h.tin - 0.16 < t1 && h.tout + 0.12 > t0) return true; return false; };
    const gain = (l, t0, t1) => { let v = 0; for (const e of good) { const m = Math.max(0, (e.tin + e.tout) / 2); if (e.lanes[0] === l && m >= t0 && m < t1) v += VAL[e.k] || 0; } return v; };
    const memo = new Map();
    const f = (s, l, cd) => {
      if (s >= HORIZON) return 0;
      const key = s * 100 + l * 10 + cd; if (memo.has(key)) return memo.get(key);
      const t0 = s * SLOT, t1 = t0 + SLOT;
      const here = (danger(l, t0, t1) ? -1000 : 0) + gain(l, t0, t1) + (l === 1 ? 0.01 : 0);
      let best = here + f(s + 1, l, Math.max(0, cd - 1));
      if (cd === 0) for (const d of [-1, 1]) { const m = l + d; if (m < 0 || m > 2) continue;
        const v = here + (danger(m, t0, t0 + 0.35) ? -1000 : 0) - 0.3 + f(s + 1, m, Math.round(REACT / SLOT)); if (v > best) best = v; }
      memo.set(key, best); return best;
    };
    let bestD = 0, bestV = -1e9;
    for (const d of [0, -1, 1]) { const m = lane + d; if (m < 0 || m > 2) continue;
      const v = d === 0 ? (danger(lane, 0, SLOT) ? -1000 : 0) + gain(lane, 0, SLOT) + f(1, lane, 0)
        : (danger(m, 0, 0.35) ? -1000 : 0) + (danger(lane, 0, SLOT) ? -1000 : 0) - 0.3 + f(1, m, Math.round(REACT / SLOT));
      if (v > bestV + 1e-6) { bestV = v; bestD = d; } }
    return bestD;
  }
  const done = (g) => {
    if (g.result) return true;
    if (until === 'early') return g.t > 9;
    if (until === 'mid') return g.tut ? g.step >= 4 : g.dist > g.endX * 0.55;
    if (until === 'boss') return !!g.boss && g.boss.t > 3;
    if (until === 'leg') return o.scr === 'leg' && o.leg && o.leg.step >= 2 && o.leg.n >= 3;
    return false;
  };
  const max = Math.round(maxSec / DT);
  for (let i = 0; i < max; i++) {
    o.step(DT); bot.frames++;
    const g = o.g; if (!g) continue;
    if (o.scr === 'leg' && o.leg && !o.fading) {       // børstelegen: tryk for tandpasta, stryg seks gange pr. kvarter
      bot.legSeen = true; bot.legT += DT; bot.wait += DT; const L = o.leg; bot.legAuto = L.auto; bot.legStrokes = L.strokes;
      if (done(g)) break;
      if (mode !== 'none' && bot.wait > (L.step === 0 ? 1.5 : L.step === 5 ? 1.6 : 0.4)) { bot.wait = 0; o.legTap(); }
      continue;
    }
    if (o.scr !== 'play') continue;
    if (g.hearts < bot.hearts) bot.events.push(`mistede hjerte ved t=${g.t.toFixed(1)} højde ${g.lane}`);
    bot.hearts = g.hearts;
    if (g.retry && !bot.inRetry) { bot.retries++; bot.events.push(`PRØV IGEN ved t=${g.t.toFixed(1)}`); }
    bot.inRetry = !!g.retry;
    if (done(g)) break;
    bot.cd -= DT;
    if (g.quiz) { bot.wait += DT; if (!g.quiz.done && bot.wait > 0.8) { o.answer(g.L.quiz.ok); bot.wait = 0; } else if (g.quiz.done && bot.wait > 0.6) { o.closeQuiz(); bot.wait = 0; } continue; }
    if (g.retry) continue;
    if (mode !== 'none' || g.tut) {
      // BØRST: når måleren er fuld, og der er mindst to farer på skærmen (eller efter 4 sek.)
      if (g.ready) { bot.wait += DT; const n = g.objs.filter((q) => q.k === 'haz' && !q.fly && q.x < 316 && q.x > 80).length; if ((n >= 2 && bot.wait > 0.5) || bot.wait > 4) { if (o.brush()) bot.brushes++; bot.wait = 0; } } else bot.wait = 0;
    }
    if (bot.cd > 0 || bot.frames % 2) continue;
    let d = 0;
    if (g.tut && g.tut.name === 'move') d = !g.visited.has(0) ? -1 : !g.visited.has(2) ? 1 : 0;
    else if (mode !== 'none' || g.tut) d = plan(o.ahead(), g.lane);
    if (d) { const before = g.lane; o.lane(d); if (g.lane !== before) { bot.cd = REACT; bot.moves++; } }
  }
  if (o.g && o.g.result) for (let i = 0; i < 120; i++) o.step(DT);   // lad stjernerne lande
  { const t0 = performance.now(); for (let i = 0; i < 30; i++) o.render(); bot.ms = (performance.now() - t0) / 30; }
  const g = o.g, m = g ? o.mission() : null;
  return g ? { done: !!g.result, stars: g.result ? g.result.stars : 0, crit: g.result ? g.result.crit : null, t: g.t, lost: g.lost, tand: g.taender, tandTot: g.tot.tand, freed: g.freed, freedTot: g.tot.trap,
    swept: g.swept, brushes: bot.brushes, tries: bot.retries, ms: bot.ms, score: g.score, boss: g.boss ? g.boss.hp + '/' + g.boss.goal : '', mission: m && g.L.mission ? m.count + '/' + m.goal : '',
    phase: o.scr === 'leg' ? 'børsteleg trin ' + (o.leg ? o.leg.step : '?') : g.tut ? g.tut.name : g.phase, events: bot.events, moves: bot.moves, est: g.built ? g.built.seconds : 0,
    legSeen: bot.legSeen, legT: bot.legT, legAuto: bot.legAuto, legStrokes: bot.legStrokes, scr: o.scr } : { done: false, events: ['ingen bane'] };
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
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.type() + ': ' + m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  await STEMME.attach(page, stemmeLog);
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__tand && window.__tand.scr === 'title', { timeout: 20000 });
  const names = await page.evaluate(() => window.__tand.levels.map((l) => l.name));
  const ids = await page.evaluate(() => window.__tand.levels.map((l) => l.id));
  const hasBoss = await page.evaluate(() => window.__tand.levels.map((l) => !!l.boss));
  const only = process.env.ONLY ? process.env.ONLY.split(',').map((n) => +n - 1) : names.map((_, i) => i);
  const MODE = process.env.BOT || 'smart';
  /* Sværhedstrappen (v1.4): robotten på bane 1 til 3 reagerer som et barn (0,45 sek.), på bane 4 til 6 som et stort barn (0,35)
     og på bane 7 til 9 som en hurtig voksen (0,25). REACT=0.8 tvinger samme reaktionstid på alle baner. */
  const REACT = names.map((_, i) => +process.env.REACT || (i < 3 ? 0.45 : i < 6 ? 0.35 : 0.25));
  if (MODE === 'none') console.log('robotten styrer ikke: tester at ingen bane og ingen børsteleg kan gå i stå');
  let failed = 0, sumStars = 0, sumLost = 0;
  for (const li of only) {
    const tag = `${li + 1}_${ids[li]}`;
    let r;
    for (const until of ['early', 'mid', 'boss', 'leg', 'result']) {
      if (until === 'boss' && !hasBoss[li]) continue;
      r = await page.evaluate(simulate, li, until, until === 'result' ? 900 : 500, MODE, REACT[li]);
      if (MODE === 'none' && until !== 'result') { if (r.done) break; continue; }
      await page.screenshot({ path: path.join(SHOTS, `play_${tag}_${until}.png`) });
      if (r.done) { if (until !== 'result') await page.screenshot({ path: path.join(SHOTS, `play_${tag}_result.png`) }); break; }
    }
    let ok = r.done && r.legSeen && r.legT < (MODE === 'none' ? 90 : 30);
    if (MODE !== 'none') { if (r.stars < 2) ok = false; if (r.t < (li === 0 ? 40 : 70) || r.t > 140) ok = false; }
    if (!ok) failed++;
    sumStars += r.stars; sumLost += r.lost;
    console.log(`${ok ? 'ok  ' : 'FEJL'} bane ${li + 1} ${names[li].padEnd(14)} tid ${String(Math.round(r.t)).padStart(3)}s  hjerter mistet ${r.lost}  prøv igen ${r.tries}  tænder ${r.tand}/${r.tandTot}` +
      `${r.freedTot ? '  befriet ' + r.freed + '/' + r.freedTot : ''}  børst ${r.brushes} (fejet ${r.swept})${r.mission ? '  mission ' + r.mission : ''}${r.boss ? '  boss ' + r.boss : ''}  point ${r.score}  stjerner ${r.stars}` +
      `  børsteleg ${r.legT.toFixed(0)}s${r.legAuto ? ' (feen hjalp ' + r.legAuto + ')' : ''}  tegning ${r.ms.toFixed(1)}ms${r.done ? '' : '  (stoppede i ' + r.phase + ')'}`);
    if (process.env.VERBOSE) for (const e of r.events) console.log('       ' + e);
  }
  const save = await page.evaluate(() => JSON.parse(localStorage.getItem('tandfeen_v1') || '{}'));
  console.log(`i alt: ${sumStars}/${only.length * 3} stjerner, ${sumLost} hjerter mistet. gemt: prog ${JSON.stringify(save.prog)} tænder ${save.taender} børstet ${save.boerstet} børstelege ${save.leg}`);
  const todo = await page.evaluate(() => window.__tand.todo.length);
  console.log(`pladsholdere, der mangler rigtig grafik: ${todo}`);
  if (errors.length) { failed++; console.log('KONSOL:'); for (const e of errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  STEMME.report(stemmeLog);
  await browser.close(); srv.close();
  console.log(failed ? `\n${failed} FEJL` : '\nALT GRØNT');
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
