#!/usr/bin/env node
/* Kløvergården V3.01, del G: den nye forside i 1080.
   Baggrunden dækker skærmen uden at blive strakt, intet går ud over kanten eller dækker hinanden
   fra 16:9 til 21:9 og bredere, tekst passer, versionsnummeret står der, start_v3 bruges, når det findes,
   og indlæsningen går over i forsiden uden at blænde ned eller hoppe.
   Skærmbilleder: v301_forside_<bredde>x<højde>_<jul0|jul1>_<ny|gaard>.png i SHOTS.
   Kør:  PUPPETEER=... node tools/test_v301_forside.cjs */
'use strict';
const { setup } = require('./testlib.cjs');
const SIZES = [[667, 375], [844, 390], [932, 430], [1080, 460]];
(async () => {
  const T = await setup();
  const { check, tap, waitScr, waitLayer, G, shot, sleep } = T;
  const gaard = (o) => Object.assign({ v: 3, navn: 'Alma', gaard: 'Kløvergården', figur: true, moenter: 12345, blade: 27, m2: 64, tut: 7, last: Date.now() }, o || {});
  /* forsidens kasser: inden for skærmen, og ingen dækker hinanden */
  const layoutOk = async (page, label) => {
    const r = await page.evaluate(() => {
      const S = window.KG.START, lo = S.lo, bx = S.boxes, out = [], over = [];
      for (const b of bx) if (b.x < lo.EL - 0.5 || b.x + b.w > lo.ER + 0.5 || b.y < -0.5 || (b.y + b.h > 1080.5 && b.n !== 'landmand')) out.push(b.n);
      const skip = (a, b) => (a.n === 'kort' && b.n === 'ny_gaard') || (b.n === 'kort' && a.n === 'ny_gaard');
      for (let i = 0; i < bx.length; i++) for (let j = i + 1; j < bx.length; j++) {
        const a = bx[i], b = bx[j]; if (skip(a, b)) continue;
        if (a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h) over.push(a.n + '/' + b.n);
      }
      /* landmanden må gerne gå ud forneden (kun overkroppen ses) */
      const farmerOk = bx.some((b) => b.n === 'landmand');
      return { out, over, farmerOk, n: bx.length, LW: lo.LW };
    });
    check(label + ': alt inden for skærmen', !r.out.length, r.out.join(' '));
    check(label + ': intet dækker hinanden', !r.over.length && r.farmerOk, r.over.join(' ') + (r.farmerOk ? '' : ' (landmanden mangler)'));
    return r;
  };
  /* baggrunden: højden 1080, forholdet bevaret, og den dækker hele bredden */
  const coverOk = async (page, label) => {
    const c = await page.evaluate(() => { const K = window.KG, b = K.START.pickBg(); if (!b) return null; const box = K.RENDER.coverBox(b.id, b.fx); return { id: b.id, box, LW: K.LW }; });
    if (!c) { check(label + ': forsidens baggrund er hentet', false); return; }
    const ratio = c.box.w / c.box.h, img = c.box.iw / c.box.ih;
    check(label + ': baggrunden er ikke strakt (' + c.id + ')', Math.abs(ratio - img) < 0.002 && c.box.h === 1080, ratio.toFixed(3) + ' mod ' + img.toFixed(3));
    check(label + ': baggrunden dækker hele bredden eller fyldes ud', c.box.w >= c.LW - 1 || (c.box.x > 0 && c.box.x + c.box.w < c.LW));
  };
  /* sorte striber: ingen næsten sorte søjler i kanterne */
  const edgesOk = async (page, label) => {
    const dark = await page.evaluate(() => {
      const cv = document.getElementById('c'), g = cv.getContext('2d'), w = cv.width, h = cv.height, res = [];
      for (const x of [1, 6, w - 7, w - 2]) { const d = g.getImageData(x, Math.floor(h * 0.1), 1, Math.floor(h * 0.6)).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; res.push(s / (d.length / 4) / 3); }
      return res;
    });
    check(label + ': ingen sorte striber i kanterne', dark.every((v) => v > 60), dark.map((v) => v.toFixed(0)).join(' '));
  };

  for (const jul of [0, 1]) for (const [w, h] of SIZES) for (const g of [0, 1]) {
    const tag = `${w}x${h}_jul${jul}_${g ? 'gaard' : 'ny'}`;
    const page = await T.newPage('?jul=' + jul, { vp: { width: w, height: h }, save: g ? gaard() : undefined });
    await sleep(700);
    await shot(page, 'v301_forside_' + tag);
    await layoutOk(page, tag);
    if (!g) { await coverOk(page, tag); await edgesOk(page, tag); }
    check(tag + ': versionsnummeret står på forsiden', await page.evaluate(() => window.KG.START.boxes.some((b) => b.n === 'version') && /^3\.(0[1-9]|1[0-9])$/.test(window.KG.VERSION)));
    const zs = await G(page, 'k.zones()');
    check(tag + ': zonerne har de gamle navne', ['spil', 'bog', 'm2', 'lyd'].every((z) => zs.includes(z)) && (!g || ['figur', 'ny_gaard'].every((z) => zs.includes(z))), zs.join(' '));
    if (w === 844 && jul === 0) {
      if (g) {
        await tap(page, 'm2'); check('m² læses op', /dine blomster/.test(await G(page, 'k.lastSay')));
        await tap(page, 'ny_gaard'); check('Ny gård åbner holdeknappen', await waitLayer(page, 'ny_gaard')); await tap(page, 'nej'); await sleep(300);
        await tap(page, 'figur'); check('figurknappen åbner figuren', await waitScr(page, 'design'));
      } else {
        await tap(page, 'bog'); check('bogen åbner', await waitLayer(page, 'bog')); await tap(page, 'luk'); await sleep(300);
        await tap(page, 'spil'); check('afspilknappen går til figuren første gang', await waitScr(page, 'design'));
      }
    }
    await page.close();
  }

  /* lange navne og store tal: teksten krymper eller deles, så kortet passer */
  {
    const page = await T.newPage('?jul=0', { vp: { width: 667, height: 375 }, save: gaard({ navn: 'Maximilian Alexander', gaard: 'Den Store Økologiske Kløvergård', moenter: 123456789, blade: 98765, m2: 1234567 }) });
    await sleep(700); await shot(page, 'v301_forside_lange_navne');
    await layoutOk(page, 'lange navne 667x375');
    await page.close();
    const p2 = await T.newPage('?jul=0', { vp: { width: 667, height: 375 }, save: gaard({ figur: false, m2: 987654321 }) });
    await sleep(700); await shot(p2, 'v301_forside_stort_m2');
    await layoutOk(p2, 'stort m² 667x375');
    await p2.close();
  }

  /* meget brede telefoner (over 21:9): billedet er smallere end skærmen og spejles ud */
  {
    const page = await T.newPage('?jul=0', { vp: { width: 1200, height: 450 }, save: gaard() });
    await sleep(700); await shot(page, 'v301_forside_1200x450_bred');
    const c = await page.evaluate(() => { const K = window.KG, b = K.START.pickBg(); return { LW: K.LW, box: K.RENDER.coverBox(b.id, b.fx) }; });
    check('1200x450: skærmen er bredere end billedet, og billedet står i midten', c.box.w < c.LW && Math.abs(c.box.x - (c.LW - c.box.w) / 2) < 1, JSON.stringify(c));
    await layoutOk(page, '1200x450'); await edgesOk(page, '1200x450');
    await page.close();
  }

  /* start_v3: et prøvebillede i 2560x1080 med en rolig venstre tredjedel bruges i stedet for start_a */
  {
    const page = await T.newPage('?jul=0', { vp: { width: 844, height: 390 }, save: gaard() });
    await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 2560; c.height = 1080; const g = c.getContext('2d');
      const sky = g.createLinearGradient(0, 0, 0, 1080); sky.addColorStop(0, '#9cc8ec'); sky.addColorStop(0.55, '#f3dcc8'); sky.addColorStop(0.56, '#8cc063'); sky.addColorStop(1, '#5f9a3e');
      g.fillStyle = sky; g.fillRect(0, 0, 2560, 1080);
      g.fillStyle = '#c0392b'; g.fillRect(1500, 380, 420, 260); g.fillStyle = '#7a4a2a'; g.beginPath(); g.moveTo(1470, 390); g.lineTo(1710, 240); g.lineTo(1950, 390); g.fill();
      g.fillStyle = '#ff00ff'; g.fillRect(0, 0, 8, 1080); g.fillRect(2552, 0, 8, 1080);   // kantmærker
      window.KG.RENDER.bgPut('start_v3', c);
    });
    await sleep(500); await shot(page, 'v301_forside_start_v3_proeve');
    check('start_v3 bruges, når det findes', (await page.evaluate(() => window.KG.START.bg)) === 'start_v3');
    /* på 16:9 og 19,5:9 står billedets venstre kant (den rolige tredjedel) helt ude til venstre */
    const left = await page.evaluate(() => { const K = window.KG; return K.RENDER.coverBox('start_v3', 0.375).x; });
    check('start_v3: den rolige venstre tredjedel beskæres ikke', Math.abs(left) < 1, left);
    await coverOk(page, 'start_v3'); await layoutOk(page, 'start_v3');
    await page.close();
    const pj = await T.newPage('?jul=1', { vp: { width: 844, height: 390 }, save: gaard() });
    await pj.evaluate(() => { const c = document.createElement('canvas'); c.width = 2560; c.height = 1080; const g = c.getContext('2d'); g.fillStyle = '#dfe9f2'; g.fillRect(0, 0, 2560, 1080); window.KG.RENDER.bgPut('start_v3_jul', c); window.KG.RENDER.bgPut('start_v3', null); });
    await sleep(400);
    check('i december bruges start_v3_jul, når det findes', (await pj.evaluate(() => window.KG.START.bg)) === 'start_v3_jul');
    await pj.close();
    const pn = await T.newPage('?jul=0', { vp: { width: 844, height: 390 } });
    await pn.evaluate(() => window.KG.RENDER.bgPut('start_v3_jul', document.createElement('canvas')));
    await sleep(300);
    check('uden for december bruges start_v3_jul ikke', ['start_a', 'start_v3'].includes(await pn.evaluate(() => window.KG.START.bg)));   // V3.02: start_v3 findes nu
    await pn.close();
  }

  /* indlæsning til forside: ingen nedblænding og intet hop. Vi tager små billeder af hvert billede i overgangen */
  {
    const ctx = await T.browser.createBrowserContext();
    const page = await ctx.newPage();
    await page.setViewport({ width: 844, height: 390, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
    await page.evaluateOnNewDocument(() => {
      window.__frames = [];
      const grab = () => {
        const K = window.KG, cv = document.getElementById('c');
        if (K && cv && K.scr && window.__frames.length < 400) {
          const s = document.createElement('canvas'); s.width = 96; s.height = 40; const g = s.getContext('2d'); g.drawImage(cv, 0, 0, 96, 40);
          const d = g.getImageData(0, 0, 96, 40).data, px = [];
          for (let i = 0; i < d.length; i += 4) px.push((d[i] + d[i + 1] + d[i + 2]) / 3);
          window.__frames.push({ scr: K.scr, fading: K.fading, px });
        }
        requestAnimationFrame(grab);
      };
      requestAnimationFrame(grab);
    });
    await page.goto(T.base + '?jul=0', { waitUntil: 'load' });
    await page.waitForFunction(() => window.__kg && window.__kg.scr === 'start' && !window.__kg.fading, { timeout: 30000 });
    await sleep(900);
    const r = await page.evaluate(() => {
      const F = window.__frames, i = F.findIndex((f) => f.scr === 'start');
      if (i < 1) return null;
      const a = F[i - 1].px, b = F[i].px, last = F[F.length - 1].px;
      const mean = (p) => p.reduce((s, v) => s + v, 0) / p.length;
      /* logoets område: øverste venstre fjerdedel */
      let dl = 0, nl = 0, d = 0;
      for (let y = 0; y < 40; y++) for (let x = 0; x < 96; x++) { const k = y * 96 + x, v = Math.abs(a[k] - b[k]); d += v; if (y < 12 && x < 40) { dl += v; nl++; } }
      const around = F.slice(Math.max(0, i - 6), i + 10).map((f) => mean(f.px));
      return { logo: dl / nl, all: d / a.length, minB: Math.min(...around), endB: mean(last), loadFrames: i, fadingAt: F.slice(i - 3, i + 3).map((f) => f.fading) };
    });
    if (!r) check('overgangen blev optaget', false);
    else {
      console.log('     overgang:', JSON.stringify({ logo: r.logo, all: r.all, minB: r.minB, endB: r.endB, n: r.loadFrames, f: r.fadingAt }));
      check('indlæsningen viser forsidens logo samme sted (intet hop)', r.logo < 6, r.logo.toFixed(1));
      check('indlæsningens sidste billede ligner forsidens første', r.all < 12, r.all.toFixed(1));
      check('ingen nedblænding mellem indlæsning og forside', r.minB > r.endB * 0.85, r.minB.toFixed(0) + ' mod ' + r.endB.toFixed(0));
    }
    /* et billede af indlæsningen, til at se på */
    await page.evaluate(() => window.KG.go('load', undefined, { cut: true })); await sleep(250);
    await page.screenshot({ path: require('path').join(T.SHOTS, 'v301_forside_indlaesning.png') });
    await page.close(); await ctx.close();
  }

  if (T.errors.length) { T.fail(); console.log('KONSOL:'); for (const e of T.errors.slice(0, 20)) console.log('  ' + e); } else console.log('ok   ingen konsolfejl');
  const res = await T.finish();
  console.log(res.failed ? `\n${res.failed} FEJL (${res.count} tjek)` : `\nALT GRØNT (${res.count} tjek)`);
  process.exit(res.failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
