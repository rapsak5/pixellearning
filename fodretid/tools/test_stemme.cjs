#!/usr/bin/env node
/* Tjekker oplæsningen med Isabella: at hver replik i tools/replikker.json (alt under "say" i src/indhold.js)
   har en lydfil i src/stemme-klip.js, at alle filer findes i lyd/, at ingen filer er ubrugte,
   og at en lydfil faktisk spiller i Chrome.
     NODE_PATH=/opt/npm-tools/node_modules node tools/test_stemme.cjs
   Fejler, indtil lyden er produceret. Det er meningen.
*/
const { serve, launch, ROOT, fs, path } = require('./server.cjs');
const REPL = require('./replikker.cjs').collect();

(async () => {
  const srv = await serve();
  const browser = await launch(['--autoplay-policy=no-user-gesture-required']);
  const page = await browser.newPage();
  await page.goto(`http://127.0.0.1:${srv.address().port}/?jul=0`, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__zoo && window.__zoo.scr === 'title', { timeout: 20000 });
  let fejl = 0; const ok = (b, t) => { console.log((b ? 'ok   ' : 'FEJL ') + t); if (!b) fejl++; };

  const r = await page.evaluate((linjer) => {
    const V = window.OD.VOICE, miss = [];
    if (!V) return { ingen: true };
    for (const l of linjer) { const p = V.plan(l.tekst); if (p.miss.length || !p.files.length) miss.push(l.id + ' ' + l.hvor + ': ' + l.tekst + (p.files.length ? '  [mangler: ' + p.miss.join(' | ') + ']' : '')); }
    return { miss, klip: window.STEMME_KLIP.map((k) => k[0]), antal: V.antal };
  }, REPL.linjer);
  if (r.ingen) { ok(false, 'stemme.js er ikke indlæst'); await browser.close(); srv.close(); process.exit(1); }
  ok(r.antal > 0, `${r.antal} lydfiler i src/stemme-klip.js`);
  ok(r.miss.length === 0, `${REPL.antal - r.miss.length} af ${REPL.antal} replikker har lyd` + (r.miss.length ? '\n     ' + r.miss.slice(0, process.env.VERBOSE ? 999 : 8).join('\n     ') + (r.miss.length > 8 && !process.env.VERBOSE ? `\n     ... og ${r.miss.length - 8} til (VERBOSE=1 viser alle)` : '') : ''));
  const LYD = path.join(ROOT, 'lyd');
  const savn = r.klip.filter((f) => !fs.existsSync(path.join(LYD, f)));
  ok(savn.length === 0, 'alle filer i kortet findes i lyd/' + (savn.length ? ': ' + savn.join(', ') : ''));
  const brugt = new Set(r.klip); const ekstra = fs.existsSync(LYD) ? fs.readdirSync(LYD).filter((f) => f.endsWith('.mp3') && !brugt.has(f)) : [];
  ok(ekstra.length === 0, 'ingen ubrugte filer i lyd/' + (ekstra.length ? ': ' + ekstra.join(', ') : ''));

  /* afspilning: et tryk låser op, derefter spiller en replik */
  if (r.antal > 0) {
    await page.mouse.click(600, 20);
    const spil = await page.evaluate((t) => new Promise((res) => {
      window.OD.VOICE.say(t);
      const t0 = Date.now(); const iv = setInterval(() => { if (Date.now() - t0 > 3000) { clearInterval(iv); res({ last: window.OD.VOICE.last, blocked: window.OD.VOICE.blocked }); } }, 200);
    }), REPL.linjer.find((l) => l.hvor === 'TXT.say.proevIgen').tekst);
    ok(spil.last && !spil.blocked, `afspiller ${spil.last} (blokeret: ${spil.blocked})`);
  } else ok(false, 'afspilning kan ikke testes uden lydfiler');
  await browser.close(); srv.close();
  console.log(fejl ? `\n${fejl} FEJL` : '\nALT GRØNT');
  process.exit(fejl ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
