#!/usr/bin/env node
/* Tjekker oplæsningen med Isabella: at hver replik, spillet kan sige, har en lydfil,
   at alle filer i src/stemme-klip.js findes i lyd/, at ingen filer er ubrugte,
   og at en lydfil faktisk spiller i Chrome. Replikkerne hentes fra src/indhold.js.
   Fejler, indtil lydfilerne er lavet ud fra tools/replikker.json.
     NODE_PATH=/opt/npm-tools/node_modules node tools/test_stemme.cjs
*/
const { ROOT, serve, launch, fs, path } = require('./testlib.cjs');
(async () => {
  const srv = await serve();
  const browser = await launch(['--autoplay-policy=no-user-gesture-required']);
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/?jul=0`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__tand && window.__tand.scr === 'title', { timeout: 20000 });
  let fejl = 0; const ok = (b, t) => { console.log((b ? 'ok   ' : 'FEJL ') + t); if (!b) fejl++; };
  const r = await page.evaluate(() => {
    const V = OD.VOICE, T = OD.replikker(), S = OD.SAY, miss = [];
    /* sammensatte replikker, som motoren selv sætter sammen af hele linjer */
    for (const L of OD.LEVELS) { if (L.say) T.push(S.klar + ' ' + L.say); for (const s of S.stjerner) T.push(S.klaret + ' ' + s + (L.didSay ? ' ' + S.vidsteDu + ' ' + L.didSay : '')); }
    for (const t of T) { const p = V.plan(t); if (p.miss.length || !p.files.length) miss.push(t + '  [mangler: ' + p.miss.join(' | ') + ']'); }
    return { n: T.length, unikke: OD.replikker().length, miss, klip: (window.STEMME_KLIP || []).map((k) => k[0]), antal: V.antal };
  });
  ok(r.antal >= r.unikke, `${r.antal} lydfiler i kortet (der er ${r.unikke} replikker)`);
  ok(r.miss.length === 0, `alle ${r.n} replikker har lyd` + (r.miss.length ? `: ${r.miss.length} mangler\n     ` + r.miss.slice(0, 8).join('\n     ') + (r.miss.length > 8 ? '\n     ...' : '') : ''));
  const lyd = path.join(ROOT, 'lyd');
  const savn = r.klip.filter((f) => !fs.existsSync(path.join(lyd, f)));
  ok(savn.length === 0, 'alle filer findes i lyd/' + (savn.length ? ': ' + savn.join(', ') : ''));
  const brugt = new Set(r.klip); const ekstra = (fs.existsSync(lyd) ? fs.readdirSync(lyd) : []).filter((f) => f.endsWith('.mp3') && !brugt.has(f));
  ok(ekstra.length === 0, 'ingen ubrugte filer i lyd/' + (ekstra.length ? ': ' + ekstra.join(', ') : ''));
  /* afspilning: et tryk låser op, derefter spiller en replik */
  await page.mouse.click(200, 100);
  const spil = await page.evaluate(() => new Promise((res) => {
    OD.VOICE.say(OD.SAY.proevIgen);
    setTimeout(() => res({ last: OD.VOICE.last, blocked: OD.VOICE.blocked }), 3000);
  }));
  ok(!!spil.last && !spil.blocked, `afspiller ${spil.last || 'ingenting'} (blokeret: ${spil.blocked})`);
  await browser.close(); srv.close();
  console.log(fejl ? `\n${fejl} FEJL` : '\nALT GRØNT');
  process.exit(fejl ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
