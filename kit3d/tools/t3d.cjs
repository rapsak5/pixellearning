// Faelles testhjaelper til 3D-prototyperne. Spillets ur styres herfra, og der tegnes kun, naar der tages billede.
const { chromium } = require('playwright'); const fs=require('fs');
module.exports = async function run(slug, fn, sizes=[['tvaers',844,390]]) {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let fejl = 0; const ok = (n, v) => { console.log((v ? 'ok   ' : 'FEJL ') + n); if (!v) fejl++; };
  for (const [navn, w, h] of sizes) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const log = [];
    p.on('pageerror', e => log.push(String(e.stack||e))); p.on('console', m => m.type() === 'error' && log.push(m.text())); p.on('response', r => r.status() >= 400 && log.push(r.status() + ' ' + r.url()));
    await p.addInitScript(() => { window.__hold = true; window.__low = true; });
    await p.goto('http://localhost:8765/' + slug + '/'); 
    try{await p.waitForFunction(() => window.__g && document.getElementById('load').hidden, null, { timeout: 90000 });}catch(e){console.log('START FEJLEDE',log.join('\n'));await b.close();process.exit(1)}
    const koer = s => p.evaluate(async s => { for (let i = 0; i < s * 30; i++) { __g.step(1 / 30); await Promise.resolve(); await Promise.resolve(); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); } }, s);
    const skud = async n => { await p.evaluate(() => __g.comp.render()); await p.screenshot({ path: `${process.env.SKUD || '/tmp'}/${slug}_${navn}_${n}.jpg`, quality: 86, type: 'jpeg' }); };
    const til = async (f, max=40) => { for (let i = 0; i < max * 4; i++) { if (await p.evaluate(f)) return true; await koer(.25); } return false; };
    const tryk = async (x,y) => { await p.touchscreen.tap(x, y); };
    await fn({ p, koer, skud, ok, navn, tryk, til, s: () => p.evaluate(() => __spil.s) });
    ok(navn + ': ingen fejl ' + log.join(' | '), !log.length); await p.close();
  }
  await b.close(); console.log(fejl ? fejl + ' fejl' : 'alt groent'); return fejl;
};
