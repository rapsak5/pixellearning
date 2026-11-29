// Skærmbilleder af grafikken inde i spillet (startskærm, figurbygger, kort, Marken, Vidste du-kort).
// Brug: node tools/art/ingame.cjs [udmappe] [jul]
// Starter en lille webserver, åbner index.html i hovedløs Chromium (Playwright) og bruger KG.go til at skifte skærm.
const http = require('http');
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const OUT = process.argv[2] || '/home/claude/kg-art-shots/ingame';
const JUL = process.argv[3] === 'jul';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml' };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function serve() {
  return new Promise((res) => {
    const srv = http.createServer((req, rs) => {
      let p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
      if (!p.startsWith(ROOT) || !fs.existsSync(p)) { rs.writeHead(404); rs.end(); return; }
      rs.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(rs);
    });
    srv.listen(0, '127.0.0.1', () => res(srv));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const { chromium } = require('/opt/node-tools/node_modules/playwright');
  const br = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  const pg = await br.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 2 });
  const errs = [];
  pg.on('pageerror', (e) => errs.push('pageerror ' + e.message));
  pg.on('console', (m) => { if (m.type() === 'error') errs.push('console ' + m.text()); });
  await pg.goto(base + 'index.html?jul=' + (JUL ? 1 : 0));
  await pg.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading, null, { timeout: 30000 });
  await sleep(1500);
  const shot = async (n) => { await sleep(900); await pg.screenshot({ path: path.join(OUT, n + '.png') }); };
  await shot('1-start');
  const go = async (scr, arg, extra) => { await pg.evaluate(([s, a, e]) => { if (e) eval(e); window.KG.go(s, a); }, [scr, arg, extra]); await pg.waitForFunction((s) => window.__kg.scr === s && !window.__kg.fading, scr, { timeout: 10000 }); await sleep(800); };
  await go('design', { from: 'start', first: true });
  await shot('2-design');
  await pg.evaluate(() => { const KG = window.KG; KG.st.figur = true; KG.st.tut = 99; KG.st.sel = Object.assign(KG.selDefault(), { hat: 'straahat', haar: 'fletninger', haarfarve: 'c4', troeje: 'roed' }); });
  await go('kort', {});
  await shot('3-kort');
  await go('gaard', { area: 'marken' });
  await shot('4-marken');
  // et Vidste du-kort
  await pg.evaluate(() => { const KG = window.KG; try { KG.TUT && KG.TUT.stop && KG.TUT.stop(); } catch (e) { } KG.trigger('traet_jord'); });
  await sleep(1500);
  await shot('5-kort-vidste');
  console.log('usesArt', JSON.stringify(await pg.evaluate(() => window.__kg.usesArt())));
  console.log('fallbacks', JSON.stringify(await pg.evaluate(() => window.__kg.fallbacks)));
  console.log('fejl', JSON.stringify(errs));
  await br.close(); srv.close();
})().catch((e) => { console.error(e); process.exit(1); });
