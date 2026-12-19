#!/usr/bin/env node
/* Kløvergården: friske skærmbilleder af den nyeste version til pixellearning.dk
   (delebilledet, kortet på forsiden og billederne på temasiden).

   En robot (tools/bot.cjs) spiller 21 dage som "flittig", så gården er udbygget.
   Gemmet flyttes frem i tiden, så det sidste besøg var for MIN minutter siden (standard 45, så noget er klar til høst), og lægges i en hovedløs Chrome.
   "verden_*" er gården uden knapper og tællere (taget lige efter drawWorld).

   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/salgsbilleder.cjs [udmappe]
   Standard udmappe: /home/claude/kg-preview/raa  (PNG i 1920x1080)
   Bagefter (fra roden af pixellearning, PIL): plakat_spil -> img/del/kloevergaarden-spil-nu.jpg, plakat_tema -> img/del/kloevergaarden.jpg (1200x630),
   verden_marken -> img/kloever-spil-gaard.jpg (forsiden), start, design, gaard_marken, gaard_frugthaven, gaard_skovkanten, gaard_gaarden
   og start_jul -> img/kloever-spil-*.jpg (1280x720, JPG kvalitet 86). Hæv ?v= på og:image i kloevergaarden/index.html og kloevergaarden-spil.html. */
'use strict';
const fs = require('fs'), path = require('path');
const B = require('./bot.cjs');
const OUT = process.argv[2] || '/home/claude/kg-preview/raa';
fs.mkdirSync(OUT, { recursive: true });
process.env.SHOTS = OUT;

const r = B.dage({ type: 'flittig', dage: +(process.env.DAGE || 21) });
const gem = r.s;
console.log('robotten: niveau ' + gem.niveau + ', ' + B.SIM.openPlots(gem) + ' marker');
/* tal, der ligner en almindelig spiller */
gem.moenter = 3480; gem.blade = 46; gem.navn = 'Alma';
/* robotten sår mest kål (under net). Til billederne: en blandet mark, hvor cirka hver tredje er klar til høst */
if (!process.env.ROBOTTENS_MARK) {
  const BLAND = ['korn', 'kartoffel', 'jordbaer', 'gulerod', 'graeskar', 'tomat', 'kloever', 'porre', 'korn', 'squash', 'loeg', 'kaal', 'kartoffel', 'jordbaer', 'rug', 'gulerod', 'tomat', 'korn'];
  let i = 0;
  for (const pl of gem.plots) {
    if (!pl.open) continue;
    const id = BLAND[i % BLAND.length], C = B.KG.CROPS[id], so = (B.KG.SORTER[id] || [])[0];
    if (!C || !(gem.niveau >= (C.niveau || 1))) { i++; continue; }
    const dur = C.tid * 1000 * (so && so.tid || 1), frac = [1.15, 0.55, 0.8, 1.3, 0.35, 0.7, 0.95, 0.5][i % 8];
    Object.assign(pl, { crop: id, sort: so ? so.id : undefined, sownAt: gem.last - frac * dur, readyAt: gem.last - frac * dur + dur, sick: false, lusAt: 0, plage: 0, vejr: 0, traet: false, mh: false });
    i++;
  }
}

(async () => {
  const { setup } = require('./testlib.cjs');
  const T = await setup();
  const { sleep } = T;
  const sti = (n) => path.join(OUT, n + '.png');
  const vp = { width: 960, height: 540 };

  const flyt = (s, d) => { const go = (o) => { for (const k in o) { const v = o[k]; if (typeof v === 'number' && v > 1.7e12 && v < 1.9e12) o[k] = v + d; else if (v && typeof v === 'object') go(v); } }; go(s); return s; };
  const lav = () => JSON.stringify(flyt(JSON.parse(JSON.stringify(gem)), Date.now() - (+(process.env.MIN || 45)) * 60000 - gem.last));

  /* ingen tip fra Otto, ingen dagsgave, ingen vinduer */
  const rolig = (page) => page.evaluate(() => {
    const KG = window.KG, st = KG.st;
    ['gave', 'niveau', 'traet', 'stribe', 'lus', 'kloever', 'frugthaven', 'skovkanten', 'hele', 'kat', 'hund', 'raev', 'ukrudt', 'snegl', 'hotel'].forEach((k) => { st.sete['tip_' + k] = 1; });
    st.dag.sidst = KG.SIM.dagNoegle(KG.now());
    if (KG.G) { KG.G.tips = []; KG.G.tipNu = null; }
    let n = 0; while (KG.top() && n++ < 9) KG.close();
  });
  /* gården uden knapper: billedet tages lige efter drawWorld */
  const verden = async (page, navn) => {
    await page.evaluate(() => {
      const R = window.KG.RENDER; if (!R.__snow0) { R.__snow0 = R.snow; R.snow = function (ctx) { if (window.__grab) { window.__grab = false; window.__grabbed = ctx.canvas.toDataURL('image/png'); } return R.__snow0.apply(this, arguments); }; }
      window.__grabbed = null; window.__grab = true;
    });
    await page.waitForFunction(() => !!window.__grabbed, { timeout: 5000 });
    const d = await page.evaluate(() => window.__grabbed);
    fs.writeFileSync(sti(navn), Buffer.from(d.split(',')[1], 'base64'));
  };


  /* delebilledet (1200x630) og kortet på forsiden: gården med spillets eget logo og bånd, og PixelLearnings mærker i Silkscreen */
  const SILK_DIR = process.env.SILKSCREEN || '/tmp/fontdl/package/files';   /* npm pack @fontsource/silkscreen */
  const plakat = async (page, navn) => {
    const font = ['latin', 'latin-ext'].map((d) => path.join(SILK_DIR, 'silkscreen-' + d + '-700-normal.woff2')).filter((f) => fs.existsSync(f)).map((f) => fs.readFileSync(f).toString('base64'));
    const ud = await page.evaluate(async (grab, font) => {
      const KG = window.KG, ui = KG.ui;
      if (!window.__silk) { for (const b of font) { const f = new FontFace('Silkscreen', 'url(data:font/woff2;base64,' + b + ')', { weight: '700' }); await f.load(); document.fonts.add(f); } window.__silk = 1; }
      const img = new Image(); img.src = grab; await img.decode();
      /* 1: gården med logoet som på startskærmen (S = 146) */
      const W = 1920, H = 1080, S = 146, c = document.createElement('canvas'); c.width = W; c.height = H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
      const lx = 48 + S * 6.4 / 2 - S * 0.1, ly = 40 + 36 + S * 0.8, rS = Math.round(S * 0.28);
      ui.logo(x, lx, ly, S); ui.ribbon(x, lx, ly + S * 0.82 + rS * 0.9, 'Økologisk landbrug', rS);
      const kortet = c.toDataURL('image/png');
      /* 2: delebilledet 1200x630 med mærkerne */
      const mk = (tekst) => {
        const d = document.createElement('canvas'); d.width = 1200; d.height = 630; const g = d.getContext('2d');
        g.drawImage(c, 0, 36, W, 1008, 0, 0, 1200, 630);
        const NAVY = '#1c2858', GUL = '#fdc94f', CREME = '#f3e2b3';
        g.font = '700 34px Silkscreen'; g.letterSpacing = '2px'; g.textBaseline = 'middle';
        /* gult mærke nederst til venstre, med skygge og trappede hjørner */
        let tw = g.measureText(tekst).width, bx = 22, by = 540, bh = 70, bw = 78 + tw + 30, k = 5;
        const trappe = (X, Y, w, h, col) => { g.fillStyle = col; g.fillRect(X + k, Y, w - 2 * k, h); g.fillRect(X, Y + k, w, h - 2 * k); };
        trappe(bx + 7, by + 7, bw, bh, NAVY); trappe(bx, by, bw, bh, GUL);
        g.fillStyle = NAVY; g.beginPath(); g.moveTo(bx + 28, by + 20); g.lineTo(bx + 52, by + 35); g.lineTo(bx + 28, by + 50); g.closePath(); g.fill();
        g.fillText(tekst, bx + 74, by + bh / 2 + 2);
        /* blåt mærke nederst til højre med pæren */
        g.font = '700 27px Silkscreen'; g.letterSpacing = '1px';
        const t2 = 'PIXELLEARNING.DK', w2 = 70 + g.measureText(t2).width + 30, h2 = 70, x2 = 1178 - w2, y2 = 542;
        g.fillStyle = 'rgba(60,35,10,.35)'; g.beginPath(); g.roundRect(x2 + 2, y2 + 5, w2, h2, 18); g.fill();
        g.fillStyle = CREME; g.beginPath(); g.roundRect(x2, y2, w2, h2, 18); g.fill();
        g.fillStyle = NAVY; g.beginPath(); g.roundRect(x2 + 5, y2 + 5, w2 - 10, h2 - 10, 13); g.fill();
        const px = x2 + 38, py = y2 + 31;
        g.fillStyle = '#ffd95a'; g.beginPath(); g.arc(px, py - 4, 13, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#fff3b8'; g.beginPath(); g.arc(px - 4, py - 8, 4, 0, Math.PI * 2); g.fill();
        g.fillStyle = '#9aa3c8'; g.fillRect(px - 8, py + 10, 16, 4); g.fillRect(px - 7, py + 16, 14, 4);
        g.fillStyle = GUL; g.fillText(t2, x2 + 64, y2 + h2 / 2 + 2);
        return d.toDataURL('image/png');
      };
      return { kortet, spil: mk('SPIL NU'), tema: mk('SÅDAN BLEV DET TIL') };
    }, fs.readFileSync(sti(navn)).toString('base64').replace(/^/, 'data:image/png;base64,'), font);
    for (const k in ud) fs.writeFileSync(sti('plakat_' + k), Buffer.from(ud[k].split(',')[1], 'base64'));
  };

  for (const jul of [0, 1]) {
    const ext = jul ? '_jul' : '';
    const page = await T.newPage('?jul=' + jul, { vp, save: lav(), dpr: 2 });
    await rolig(page); await sleep(1500);
    await page.screenshot({ path: sti('start' + ext) });
    const go = async (scr, arg) => { await page.evaluate((s, a) => window.KG.go(s, a), scr, arg); await page.waitForFunction((s) => window.__kg.scr === s && !window.__kg.fading, { timeout: 15000 }, scr); await rolig(page); await sleep(1600); };
    const zoom = async (z) => { await page.evaluate((zz) => { const G = window.KG.G, c = G.wcam(); c.tz = null; G.zoomAt(window.KG.LW / 2, window.KG.H / 2, zz / c.z); }, z); await sleep(900); };
    const omr = jul ? ['marken'] : ['marken', 'frugthaven', 'skovkanten', 'gaarden'];
    for (const a of omr) {
      await go('gaard', { area: a });
      await rolig(page); await sleep(700);
      await page.screenshot({ path: sti('gaard_' + a + ext) });
      await verden(page, 'verden_' + a + ext);
      if (a === 'marken' && !jul) await plakat(page, 'verden_marken');
      for (const z of [0.8, 0.65]) { await zoom(z); await rolig(page); await sleep(300); await page.screenshot({ path: sti('gaard_' + a + ext + '_z' + Math.round(z * 100)) }); await verden(page, 'verden_' + a + ext + '_z' + Math.round(z * 100)); }
    }
    if (!jul) {
      await go('kort', {});
      await page.screenshot({ path: sti('kort') });
      await go('design', { from: 'start' });
      await page.screenshot({ path: sti('design') });
    }
    await page.close();
  }
  console.log('fejl:', JSON.stringify(T.errors.slice(0, 5)));
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
