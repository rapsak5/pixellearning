#!/usr/bin/env node
/* Tjekker oplæsningen med Isabella: at hver replik, spillet kan sige, har en lydfil,
   at alle filer i src/stemme-klip.js findes, og at en lydfil faktisk spiller i Chrome.
     NODE_PATH=/opt/npm-tools/node_modules node kloevergaarden/tools/test_stemme.cjs
*/
const http = require('http');
const fs = require('fs');
const path = require('path');
const puppeteer = require(process.env.PUPPETEER || 'puppeteer-core');
const ROOT = path.resolve(__dirname, '..', '..');
const TYPES = { '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.mp3': 'audio/mpeg' };

(async () => {
  const srv = http.createServer((req, res) => {
    let p = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (p.endsWith(path.sep)) p = path.join(p, 'index.html');
    if (!p.startsWith(ROOT) || !fs.existsSync(p)) { res.writeHead(404); res.end('404'); return; }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
    fs.createReadStream(p).pipe(res);
  });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}/kloevergaarden/`;
  const browser = await puppeteer.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.goto(base + '?jul=0', { waitUntil: 'load' });
  await page.waitForFunction(() => window.__kg && window.__kg.scr === 'start', { timeout: 30000 });
  let fejl = 0; const ok = (b, t) => { console.log((b ? 'ok   ' : 'FEJL ') + t); if (!b) fejl++; };

  const r = await page.evaluate(() => {
    const V = KG.VOICE, T = [];
    T.push('Vil du starte en ny gård? Så bliver din gård, dine mønter og dine kløverblade slettet. Hold fingeren på den røde knap. Eller tryk på krydset.',
      'Her er dine mønter, dine kløverblade og dine blomster.', 'Velkommen tilbage. Tryk på den gule knap for at spille videre.',
      'Kløvergården. Tryk på den gule knap for at spille.', 'Her kan du se, hvor mange blomster du har sået.', 'Det tøj kan du købe i butikken.',
      'Hvad skal din landmand hedde? Tryk på et navn, eller skriv selv.', 'Hvad skal gården hedde? Tryk på et navn, eller skriv selv.',
      'Design din landmand. Tryk på terningen, eller vælg selv. Tryk på den gule knap, når du er klar.', 'Design din landmand.',
      'Blomsterstriben. Tryk for at så blomster.', 'Hvad vil du så?', 'Gårdbutikken. Tryk på sælg.', 'Gårdbutikken. Lageret er tomt. Høst noget først.',
      'Du fik mønter!', 'Butikken. Her køber du ting til gården for mønter og kløverblade.', 'Sådan. Din landmand har fået nyt tøj på.',
      'Det kort har du ikke fundet endnu.', 'Vil du springe øvebanen over?', 'Gårdskortet. Tryk på Marken for at passe din gård.', 'Gårdskortet. Hvor vil du hen?',
      'Kløveren gav ekstra høst.', 'Jorden var træt. Du fik kun det halve.', 'Bladlusene spiste med. Du fik kun det halve.', 'Du har ikke mønter nok.',
      'Det samme igen. Jorden bliver træt.', 'Mariehønsene spiser bladlusene.', 'Bladlus! Tryk på marken, så kommer mariehønsene.', 'Bladlus! Blomster lokker mariehøns til.',
      'Hej! Jeg er Ormen Otto. Tryk på marken.', 'Hud', 'Hår', 'Hat', 'Trøje', 'Overalls', 'Støvler', 'Særligt tøj');
    T.push('Hej!');
    if (KG.GUIDE && KG.GUIDE.LINES) T.push(...KG.GUIDE.LINES);   // Ottos guider efter nyt niveau (v0.22)
    if (KG.RUND && KG.RUND.LINES) T.push(...KG.RUND.LINES);     // Ottos rundvisninger (v0.25)
    /* faste navne (forslagene) læses op. Navne, man selv skriver, læses ikke op */
    for (const n of ['Alma', 'Karl', 'Ida', 'Noah', 'Freja', 'Malik']) T.push(n, 'Hej ' + n + '! Jeg er Ormen Otto. Tryk på marken.', 'Hej! Jeg hedder ' + n + '.');
    for (const g of ['Kløvergården', 'Solgården', 'Bakkegården', 'Engly', 'Bigården']) T.push(g);
    for (const c of Object.values(KG.CROPS)) { T.push('Du har ikke mønter nok til ' + c.navn.toLowerCase() + '.');
      for (const sick of [0, 1]) for (const tr of [0, 1]) T.push(c.navn + '.' + (sick ? ' Der er bladlus.' : '') + (tr ? ' Jorden er træt.' : '')); }
    for (const a of Object.values(KG.AREA)) { T.push(a.navn, a.siger); for (const x of [' Den åbner snart.', ' Du har råd. Tryk på lås op.', ' Du mangler lidt endnu.']) T.push(a.siger + x);
      if (a.spilbar === false) T.push(a.navn + ' er åben!'); }
    for (const it of KG.SHOP) { T.push(it.siger, it.siger + ' Den har du.'); if (it.type !== 'outfit') T.push(it.navn + ' står nu på gården.'); }
    for (const c of KG.CARDS) T.push(c.say || c.q, c.fakta, 'Rigtigt! ' + c.fakta, 'Ikke helt. ' + c.fakta);
    for (let n = 0; n <= KG.CARDS.length; n++) T.push('Din bog. Du har samlet ' + n + ' kort.');   // V3.01 del H: uden det samlede tal
    try { for (const tb of KG.parts().tabs) if (tb && tb.navn) T.push(tb.navn); } catch (e) { /* ingen dele */ }
    const miss = [];
    for (const t of T.filter(Boolean)) { const p = V.plan(t); if (p.miss.length || !p.files.length) miss.push(t + '  [mangler: ' + p.miss.join(' | ') + ']'); }
    const egne = ['Mikkel', 'Hej Mikkel! Jeg er Ormen Otto. Tryk på marken.', 'Hej! Jeg hedder Prutfis.'].map((t) => V.plan(t));
    return { egne, n: T.filter(Boolean).length, miss, klip: window.STEMME_KLIP.map((k) => k[0]), antal: V.antal };
  });
  ok(r.egne[0].files.length === 0 && r.egne[2].files.length === 1 && r.egne[2].miss.length === 1, 'egne navne har ingen lyd (kun "Hej!" spilles)');
  ok(r.antal > 100, `${r.antal} lydfiler i kortet`);
  ok(r.miss.length === 0, `alle ${r.n} replikker har lyd` + (r.miss.length ? '\n     ' + r.miss.join('\n     ') : ''));
  const savn = r.klip.filter((f) => !fs.existsSync(path.join(ROOT, 'kloevergaarden', 'lyd', f)));
  ok(savn.length === 0, 'alle filer findes i lyd/' + (savn.length ? ': ' + savn.join(', ') : ''));
  const brugt = new Set(r.klip); const ekstra = fs.readdirSync(path.join(ROOT, 'kloevergaarden', 'lyd')).filter((f) => f.endsWith('.mp3') && !brugt.has(f));
  ok(ekstra.length === 0, 'ingen ubrugte filer i lyd/' + (ekstra.length ? ': ' + ekstra.join(', ') : ''));

  /* afspilning: et tryk låser op, derefter spiller en replik */
  await page.mouse.click(200, 200);
  const spil = await page.evaluate(() => new Promise((res) => {
    KG.VOICE.say('Kløvergården. Tryk på den gule knap for at spille.');
    setTimeout(() => res({ last: KG.VOICE.last, blocked: KG.VOICE.blocked }), 2500);
  }));
  ok(spil.last && !spil.blocked, `afspiller ${spil.last} (blokeret: ${spil.blocked})`);
  await browser.close(); srv.close();
  console.log(fejl ? `\n${fejl} FEJL` : '\nALT GRØNT');
  process.exit(fejl ? 1 : 0);
})();
