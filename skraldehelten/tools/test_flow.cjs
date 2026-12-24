// Skraldehelten: test i hovedloes Chrome. Trykker sig gennem hele oevebanen med rigtige tryk paa laerredet og tjekker stemmen.
// Koer fra repoets rod med en server paa 8765: NODE_PATH=/opt/npm-tools/node_modules node skraldehelten/tools/test_flow.cjs [mappe-til-skaermbilleder]
const { chromium } = require('playwright'); const ud = process.argv[2];
const URL = process.env.URL || 'http://localhost:8765/skraldehelten/';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let fejl = 0; const ok = (n, v) => { console.log((v ? 'ok   ' : 'FEJL ') + n); if (!v) fejl++; };
  for (const [navn, w, h] of [['tvaers', 844, 390], ['hoejkant', 390, 844]]) {
    const p = await b.newPage({ viewport: { width: w, height: h }, hasTouch: true, isMobile: true }); const log = [];
    p.on('pageerror', e => log.push(String(e))); p.on('console', m => m.type() === 'error' && log.push(m.text())); p.on('response', r => r.status() >= 400 && log.push(r.status() + ' ' + r.url()));
    await p.addInitScript(() => { window.__hold = true; window.__low = true; });
    await p.goto(URL); await p.waitForFunction(() => window.__sk && document.getElementById('load').hidden, null, { timeout: 120000 });
    // spillets ur styres herfra, og der tegnes kun, naar der tages billede
    const koer = s => p.evaluate(async s => { for (let i = 0; i < s * 30; i++) { __sk.step(1 / 30); await Promise.resolve(); await Promise.resolve(); if (i % 15 === 0) await new Promise(r => setTimeout(r, 0)); } }, s);
    const skud = async n => { if (!ud) return; await p.evaluate(() => __sk.comp.render()); await p.screenshot({ path: `${ud}/${navn}_${n}.jpg`, quality: 88, type: 'jpeg' }); };
    const s = () => p.evaluate(() => __sk.s);
    const tryk = async f => { const q = await p.evaluate(f); await p.touchscreen.tap(q[0], q[1]); };
    const pos = `(o,y)=>{const v=o.clone();v.y+=y;v.project(__sk.cam);return[(v.x*.5+.5)*innerWidth,(-v.y*.5+.5)*innerHeight]}`;
    await skud('titel'); await p.tap('#play'); await koer(9); ok(navn + ': klar til spil', (await s()).state === 'play'); await skud('start');
    await p.waitForTimeout(500);
    for (let i = 0; i < 8; i++) {
      await p.evaluate(`window.__i=__sk.items.findIndex(o=>o.state==='ground')`);
      await tryk(`(${pos})(__sk.items[__i].home,.25)`); await koer(4);
      const t = await s(); ok(`${navn}: samler ${t.held} op`, !!t.held);
      if (i === 1) { await tryk(`(${pos})(__sk.bins.find(b=>b.kind!==__sk.items[__i].kind).g.position,.8)`); await koer(6); const f = await s(); ok(navn + ': forkert spand giver den tilbage', f.held === t.held && f.done === 1); await skud('forkert'); }
      if (i === 3) await skud('baerer');
      await tryk(`(${pos})(__sk.bins.find(b=>b.kind===__sk.items[__i].kind).g.position,.8)`); await koer(6);
      ok(`${navn}: ${i + 1} sorteret`, (await s()).done === i + 1); if (i === 5) await skud('naesten');
    }
    await koer(1.4); await skud('konfetti'); await koer(7); ok(navn + ': slutskaerm', await p.isVisible('#again')); await skud('slut');
    const said = await p.evaluate(() => __sk.Snd.said); console.log(said.join(' '));
    ok(navn + ': alle otte ting bliver sagt', new Set(said.filter(x => x.startsWith('ting_'))).size === 8); ok(navn + ': slutreplik', said.includes('slut'));
    await p.tap('#again'); await koer(9); const n = await s(); ok(navn + ': spil igen', n.state === 'play' && n.done === 0);
    ok(navn + ': ingen fejl ' + log.join(' | '), !log.length); await p.close();
  }
  await b.close(); console.log(fejl ? fejl + ' fejl' : 'alt groent'); process.exit(fejl ? 1 : 0);
})();
