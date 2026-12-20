/* Fælles for test_play.cjs og test_flow.cjs: lille webserver, hovedløs Chrome i
   mobilstørrelse og rigtige berøringer på navngivne trykzoner.

   UDEN_GRAFIK=1  serverer ikke grafikkens filer (art.js, ui.js, parts.js, cards.js, assets/bg),
                  så spillet kører på placeholderen.
   SHOTS=/sti     hvor skærmbilleder gemmes (standard /home/claude/kg-shots, ellers tools/shots)
*/
const STEMME = require('./stemme_hook.cjs'), stemmeLog = {};
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');

const ROOT = path.resolve(__dirname, '..');
const NOART = !!process.env.UDEN_GRAFIK;
const SHOTS = process.env.SHOTS || (fs.existsSync('/home/claude') ? '/home/claude/kg-shots' : path.join(__dirname, 'shots'));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.css': 'text/css', '.mp3': 'audio/mpeg' };
const ARTFILES = /^\/(src\/art\/(art|ui)\.js|src\/data\/(parts|cards)\.js|assets\/bg\/)/;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function serve() {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const url = decodeURIComponent(req.url.split('?')[0]).replace(/^\/kloevergaarden\//, '/');
      let p = path.join(ROOT, url);
      if (p.endsWith(path.sep) || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
      if (!p.startsWith(ROOT) || !fs.existsSync(p) || (NOART && ARTFILES.test(url))) { res.writeHead(404); res.end('404'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(p).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}
/* grafikkens filer må gerne mangle: spillet skal køre alligevel */
const artMissing = (url) => { const m = url.match(/^https?:\/\/[^/]+(\/[^?]*)/); if (!m || !ARTFILES.test(m[1])) return false; return NOART || !fs.existsSync(path.join(ROOT, m[1])); };

async function setup() {
  fs.mkdirSync(SHOTS, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const errors = [];
  let failed = 0, count = 0;
  const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; return ok; };

  async function newPage(query = '', opt = {}) {
    const ctx = opt.context || await browser.createBrowserContext();
    const page = await ctx.newPage();
    const vp = opt.vp || { width: 844, height: 390 };
    await page.setViewport({ ...vp, deviceScaleFactor: opt.dpr || 2, hasTouch: true, isMobile: true });
    if (opt.save !== undefined) await page.evaluateOnNewDocument((s) => { if (!sessionStorage.getItem('__seeded')) { sessionStorage.setItem('__seeded', '1'); localStorage.setItem('kloevergaarden_v1', s); } }, typeof opt.save === 'string' ? opt.save : JSON.stringify(opt.save));
    page.on('console', (m) => { if (m.type() !== 'error' && m.type() !== 'warning') return; const loc = m.location() && m.location().url || ''; if (/Failed to load resource/.test(m.text()) && artMissing(loc)) return; errors.push(m.type() + ': ' + m.text() + (loc ? ' (' + loc.replace(base, '') + ')' : '')); });
    page.on('pageerror', (e) => errors.push('pageerror: ' + e.message + (process.env.STAK ? ' ' + e.stack : '')));
    page.on('requestfailed', (r) => { if (!artMissing(r.url()) && !/\/lyd\//.test(r.url())) errors.push('request: ' + r.url()); });
    await STEMME.attach(page, stemmeLog);
    page.on('response', (r) => { if (r.status() >= 400 && !/favicon/.test(r.url()) && !artMissing(r.url())) errors.push('http ' + r.status() + ': ' + r.url()); });
    await page.evaluateOnNewDocument(() => { window.KG_KORT_PAUSE = 0; window.KG_TIDKORT = false; window.KG_PLAGER = false; if (!/[?&]vejr/.test(location.search)) window.KG_VEJR = false; if (!/[?&#]raev/.test(location.search + location.hash)) window.KG_RAEV = false; if (!/[?&#]haender/.test(location.search + location.hash)) window.KG_HAENDER = false; if (!/[?&]guide/.test(location.search) && window.KG_GUIDE !== true) window.KG_GUIDE = false; if (window.KG_MENUHJAELP !== true) window.KG_MENUHJAELP = false; });
    await page.goto(base + query, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading, { timeout: 30000 });
    await sleep(350);
    return page;
  }
  /* logiske koordinater (hele bredden LW x LH) -> skærmkoordinater */
  const toClient = (page, x, y) => page.evaluate((lx, ly) => { const r = document.getElementById('c').getBoundingClientRect(); const k = window.__kg; return { x: r.left + lx / k.LW * r.width, y: r.top + ly / k.LH * r.height }; }, x, y);
  const tapAt = async (page, x, y, wait = 350) => { const p = await toClient(page, x, y); await page.touchscreen.tap(p.x, p.y); await sleep(wait); };
  /* tryk på en navngiven zone eller et mærke. Venter kort på, at den dukker op */
  /* et Vidste du-kort kan dukke op når som helst. Robotten svarer rigtigt og går videre */
  const cards = [], skipped = [];
  const answerCard = async (page) => {
    const c = await page.evaluate(() => { const l = window.KG.top(); return l && l.name === 'vidste' ? { id: l.card.id, rigtig: l.card.rigtig, phase: l.phase, trigger: l.card.trigger } : null; });
    if (!c) {
      /* Ottos daglige gave og nyt niveau: tag gaven og gå videre, så testen kan fortsætte */
      const lay = await page.evaluate(() => { const l = window.KG.top(); return l ? l.name : ''; });
      if (lay === 'dagsgave' || lay === 'niveau') {
        for (const n of ['dagsgave_tag', 'dagsgave_videre', 'niveau_videre']) { const q = await page.evaluate((x) => window.__kg.pt(x), n); if (q) { await tapAt(page, q[0], q[1], 450); if (n === 'dagsgave_tag') { const q2 = await page.evaluate(() => window.__kg.pt('dagsgave_videre')); if (q2) await tapAt(page, q2[0], q2[1], 450); } break; } }
        skipped.push(lay); return true;
      }
      return false;
    }
    if (c.phase === 'ask') { const p = await page.evaluate((n) => window.__kg.pt(n), 'svar' + c.rigtig); if (p) await tapAt(page, p[0], p[1], 500); cards.push(c.id + ' (' + c.trigger + ')'); }
    const q = await page.evaluate(() => window.__kg.pt('kort_videre')); if (q) await tapAt(page, q[0], q[1], 450);
    return true;
  };
  /* vent til effekter er landet. Kortene popper ikke op: robotten trykker på de små kløvere og svarer */
  const settle = async (page) => {
    for (let i = 0; i < 30; i++) {
      await sleep(150); if (await answerCard(page)) continue;
      const k = await page.evaluate(() => (window.KG.cardQueue.length && !window.KG.top() && !window.KG.fading ? window.__kg.pt('kloever0') : null));
      if (k) { await tapAt(page, k[0], k[1], 500); continue; }
      const busy = await page.evaluate(() => window.KG.FX.busy || window.KG.fading); if (!busy) return;
    }
  };
  const tap = async (page, name, wait = 350) => {
    let p = null;
    if (!/^(svar|kort_videre|laes)/.test(name)) for (let i = 0; i < 4; i++) { await sleep(60); if (!(await answerCard(page))) break; }
    await page.evaluate(() => { if (window.KG && window.KG.G && window.KG.G.tipNu) window.KG.G.tipNu = null; });   // Ottos tip lukkes, så de ikke dækker
    for (let i = 0; i < 40 && !p; i++) { p = await page.evaluate((n) => (window.__kg.fading ? null : window.__kg.pt(n)), name); if (!p) await sleep(100); }
    if (!p) { console.log(`     (fandt ikke zonen ${name}. Zoner: ${(await page.evaluate(() => window.__kg.zones())).join(' ')})`); return false; }
    await tapAt(page, p[0], p[1], wait); return true;
  };
  const swipe = async (page, x0, y0, dx, dy = 0, steps = 10) => {
    const a = await toClient(page, x0, y0), b = await toClient(page, x0 + dx, y0 + dy);
    await page.touchscreen.touchStart(a.x, a.y); await sleep(20);
    for (let i = 1; i <= steps; i++) { await page.touchscreen.touchMove(a.x + (b.x - a.x) * i / steps, a.y + (b.y - a.y) * i / steps); await sleep(14); }
    await page.touchscreen.touchEnd(); await sleep(150);
  };
  const waitScr = (page, s, ms = 8000) => page.waitForFunction((n) => window.__kg.scr === n && !window.__kg.fading, { timeout: ms }, s).then(() => true, () => false);
  const waitLayer = (page, l, ms = 5000) => page.waitForFunction((n) => window.__kg.layer === n, { timeout: ms }, l).then(() => true, () => false);
  const waitFor = (page, expr, ms = 8000) => page.waitForFunction(`(()=>{const k=window.__kg,st=k.st;return (${expr})})()`, { timeout: ms }).then(() => true, () => false);
  const G = (page, expr) => page.evaluate(`(()=>{const k=window.__kg,st=k.st;return (${expr})})()`);
  const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, name + '.png') });
  async function finish() {
    const info = { failed, count };
    STEMME.report(stemmeLog);
    await browser.close(); srv.close();
    return info;
  }
  return { cards, skipped, answerCard, settle, base, browser, errors, check, newPage, toClient, tapAt, tap, swipe, waitScr, waitLayer, waitFor, G, shot, finish, sleep, SHOTS, NOART, get failed() { return failed; }, fail() { failed++; } };
}
module.exports = { setup, sleep, ROOT, SHOTS, NOART };
