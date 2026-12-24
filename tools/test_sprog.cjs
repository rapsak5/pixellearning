// PixelLearning: tester dansk og engelsk paa forsiden, temasiderne og 404 i hovedloes Chrome.
// Koer: NODE_PATH=/opt/npm-tools/node_modules node tools/test_sprog.cjs [mappe-til-skaermbilleder]
// Tjekker: intet dansk staar tilbage paa engelsk (tekst, der er ens paa de to sprog, skal staa i NEUTRAL herunder),
// dansk er uaendret og henter ikke ordbogen, flagene paa spillene, sprogvaelgeren, /en og ingen konsolfejl.
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROD = path.resolve(__dirname, '..');
const SKUD = process.argv[2] || null;
const FONTE = process.env.FONTE || null;   // valgfri mappe med nunito/silkscreen woff2 til skaermbilleder
const TYPER = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ico': 'image/x-icon', '.xml': 'text/xml' };
let ok = 0, fejl = 0;
function tjek(navn, godt, info) { if (godt) ok++; else { fejl++; console.log('FEJL  ' + navn + (info ? '  ' + info : '')); } }
const vent = ms => new Promise(r => setTimeout(r, ms));

// Tekst, der med vilje er ens paa dansk og engelsk: navne, steder, tal og ord, der er de samme.
const NEUTRAL = new Set(['3D', 'Pixel', 'Bus', 'Ambulance', 'Bulldozer', 'Hammer', 'Straddle carrier', 'Learning', 'PixelLearning', 'Tap', 'Moodboards', 'Prototype', 'Level lab', 'Live', 'Organisation', 'Send', 'Game over?',
  'Kasper Bergstrøm', 'kasper@pixellearning.dk', 'Late for the Party', 'Late for the Party | PixelLearning', 'The City', 'The Bike Lane', 'The Christmas Market', 'The Last Stretch',
  'The Office', 'Open Space', 'The Print Room', 'The Corridor', 'The Party', 'The Cloakroom', 'The Dance Floor', 'The Bar', 'The Office: "Quick question?"',
  'Enlarge: The Office: "Quick question?"', 'Memo', 'Excuse me!', 'Printer', 'Combo', 'Campus', 'Thorvaldsensvej', 'Landbohøjskolens Have', 'Dyrlægevej',
  'Amager', 'Sundby Idrætspark', 'Amager Fælled', 'DR Byen', 'Søndre Campus', 'Islands Brygge', 'Amager Centret', 'Amager Bio', 'Amager Strandpark',
  'Kattegat', 'Amagerbrogade', 'Frederiksberg Allé', 'Quiz', 'Server', 'Robot', 'Version 0.7', 'Version 0.13', 'English', 'Hare', 'MAGNET', 'LASER', 'Sprog / Language', 'Dansk',
  'Find ræven.', 'Find pindsvinet.', 'Find koen.', 'Find rødhalsen.', 'Find the fox.', 'Find the hedgehog.', 'Find the cow.', 'Find the robin.',
  'Finde den Fuchs.', 'Finde den Igel.', 'Finde die Kuh.', 'Finde das Rotkehlchen.', 'x', 'XP', 'ZAP!', 'BONK!']);
const erNeutral = t => NEUTRAL.has(t) || !/[A-Za-zÆØÅæøå]{2}/.test(t) || /^(\d+ XP|Lvl \d+|Level \d+)$/.test(t);
const LATIN = new Set();   // latinske artsnavne paa Kend Dyrene-siden, fyldes fra siden selv

const SIDER = ['/', '/odderen-spil', '/tandfeen-spil', '/zoo-spil', '/kloevergaarden-spil', '/kenddyrene-spil', '/kendmaskinerne-spil', '/skraldehelten-spil', '/julefrokost-spil', '/deloitte-spil', '/frb-spil', '/findes-ikke'];
const FLAG = { odderen: 1, tandfeen: 1, zoo: 1, kloevergaarden: 1, kenddyrene: 3, kendmaskinerne: 3, skraldehelten: 1, majegvaeremed: 1, klartiltoget: 1, musen: 1, jegkanselv: 1, julefrokost: 1, deloitte: 1, frb: 1 };

(async () => {
  const srv = http.createServer((q, s) => {
    let u = decodeURIComponent(q.url.split('?')[0]);
    let f = path.join(ROD, u.replace(/^\/+/, ''));
    if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, 'index.html');
    if (!fs.existsSync(f) && fs.existsSync(f + '.html')) f += '.html';
    if (!f.startsWith(ROD) || !fs.existsSync(f)) { s.writeHead(404, { 'Content-Type': 'text/html' }); return fs.createReadStream(path.join(ROD, '404.html')).pipe(s); }
    s.writeHead(200, { 'Content-Type': TYPER[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  }).listen(0);
  const BASE = 'http://127.0.0.1:' + srv.address().port;
  if (SKUD) fs.mkdirSync(SKUD, { recursive: true });
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });

  async function side(sti, lang, w = 390, h = 844) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SKUD ? 2 : 1, locale: 'da-DK' });
    const pg = await ctx.newPage();
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    pg.kons = []; pg.hentet = [];
    pg.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) pg.kons.push(m.text()); });
    pg.on('pageerror', e => pg.kons.push(String(e)));
    pg.on('request', r => pg.hentet.push(r.url()));
    pg.on('response', r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !/findes-ikke/.test(r.url())) pg.kons.push(r.status() + ' ' + r.url()); });
    await pg.route(/fonts\.(googleapis|gstatic)\.com/, r => {
      if (!FONTE) return r.abort();
      if (/googleapis/.test(r.request().url())) return r.fulfill({ contentType: 'text/css', body: [600, 700, 800, 900].map(v => `@font-face{font-family:Nunito;font-weight:${v};src:url(https://fonts.gstatic.com/nunito-latin-${v}-normal.woff2)}`).join('') + [400, 700].map(v => `@font-face{font-family:Silkscreen;font-weight:${v};src:url(https://fonts.gstatic.com/silkscreen-latin-${v}-normal.woff2)}`).join('') });
      const f = path.join(FONTE, path.basename(r.request().url()));
      return fs.existsSync(f) ? r.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(f), headers: { 'access-control-allow-origin': '*' } }) : r.abort();
    });
    await pg.goto(BASE + sti + (lang ? '?lang=' + lang : ''), { waitUntil: 'load' });
    await vent(350);
    return pg;
  }
  // Al tekst og alle oversatte attributter paa siden, ogsaa det skjulte
  const tekster = pg => pg.evaluate(() => {
    const ud = [], A = ['aria-label', 'title', 'alt', 'placeholder', 'data-zoom'];
    const w = document.createTreeWalker(document.body, 5, { acceptNode: n => n.nodeType !== 1 ? 1 : (/^(SCRIPT|STYLE|svg|SVG)$/.test(n.nodeName) || n.getAttribute('translate') === 'no' ? 2 : 1) });
    let n;
    while ((n = w.nextNode())) {
      if (n.nodeType === 3) { const t = n.nodeValue.replace(/\s+/g, ' ').trim(); if (t && !(n.parentNode.classList && n.parentNode.classList.contains('ch'))) ud.push(t); }
      else A.forEach(a => { const v = n.getAttribute(a); if (v && v.trim()) ud.push(v.replace(/\s+/g, ' ').trim()); });
    }
    ud.push(document.title);
    return ud;
  });
  // Tryk forsiden igennem, saa toasts, quiz, kister og Paerens replikker kommer frem
  async function leg(pg) {
    await pg.evaluate(async () => {
      const v = ms => new Promise(r => setTimeout(r, ms)), $ = s => document.querySelector(s);
      window.__set = new Set();
      const saml = () => document.querySelectorAll('#toasts .toast, .say, #bb, #fb, #qq, #opts button, #qnext, #otitle, #otext, #best, #fmsg, #secrets, #yrsv, #tot, .done, #copy').forEach(e => { const t = e.textContent.replace(/\s+/g, ' ').trim(); if (t) window.__set.add(t); });
      const mo = new MutationObserver(saml); mo.observe(document.body, { childList: true, subtree: true, characterData: true });
      for (let i = 0; i < 11; i++) { $('#m1').click(); await v(30); }
      for (let i = 0; i < 3; i++) $('#moon').click();
      for (let i = 0; i < 5; i++) $('#logo').click();
      $('#logo').click();
      document.querySelectorAll('.egg').forEach(e => e.click());
      for (let q = 0; q < 4; q++) { const bs = document.querySelectorAll('#opts button'); bs[q % bs.length].click(); await v(30); $('#qnext').click(); await v(30); }
      $('#qnext').click(); await v(30);
      $('#key').click(); await v(60);
      $('#haggle').click(); $('#haggle').click();
      const y = $('#yrs'); y.value = 1; y.dispatchEvent(new Event('input')); await v(20); y.value = 5; y.dispatchEvent(new Event('input'));
      $('#copy').click();
      $('#form').dispatchEvent(new Event('submit', { cancelable: true })); await v(30);
      $('#f-name').value = 'Test'; $('#f-mail').value = 'a@b.dk'; $('#f-msg').value = 'Hej'; $('#form').dispatchEvent(new Event('submit', { cancelable: true })); await v(30);
      $('#mute').click(); $('#mute').click();
      const tast = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
      for (const ord of ['odder', 'sne', 'pixel', 'moms', 'moms', 'nisse', 'sommer']) { for (const c of ord) tast(c); await v(40); }
      ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'].forEach(tast);
      document.querySelector('.tile').addEventListener('click', e => e.preventDefault(), true); document.querySelector('.tile').click();
      $('.strip').click();
      $('#over').click(); await v(300);
      saml(); await v(200); saml(); mo.disconnect();
    });
    await vent(300);
    return pg.evaluate(() => [...window.__set]);
  }

  for (const sti of SIDER) {
    const da = await side(sti, 'da'), en = await side(sti, 'en');
    if (sti === '/kenddyrene-spil') (await da.evaluate(() => [...document.querySelectorAll('.dyrekort small')].map(e => e.textContent))).forEach(t => LATIN.add(t));
    const bred = [await da.evaluate(() => document.documentElement.scrollWidth - innerWidth), await en.evaluate(() => document.documentElement.scrollWidth - innerWidth)];
    let A = await tekster(da), B = await tekster(en);
    if (sti === '/') { A = A.concat(await leg(da)); B = B.concat(await leg(en)); }
    const setA = new Set(A);
    const rest = [...new Set(B)].filter(t => setA.has(t) && !erNeutral(t) && !LATIN.has(t));
    tjek(sti + ': intet dansk tilbage paa engelsk', rest.length === 0, JSON.stringify(rest.slice(0, 12)));
    const dansk = [...new Set(B)].filter(t => /[æøåÆØÅ]/.test(t) && !NEUTRAL.has(t) && !/Dragør|Øresund|Søndre Campus|Blå Planet|Landbohøjskolens|Dyrlægevej|Fælled|Idrætspark|Allé|Bergstrøm/.test(t));
    tjek(sti + ': ingen danske bogstaver i engelsk tekst', dansk.length === 0, JSON.stringify(dansk.slice(0, 12)));
    tjek(sti + ': html lang', await da.evaluate(() => document.documentElement.lang) === 'da' && await en.evaluate(() => document.documentElement.lang) === 'en');
    tjek(sti + ': dansk henter ikke ordbogen', !da.hentet.some(u => /sprog-en\.js/.test(u)) && en.hentet.some(u => /sprog-en\.js/.test(u)));
    tjek(sti + ': sprogvaelger', await en.evaluate(() => document.querySelectorAll('.pl-sprog button').length === 2 && document.querySelector('.pl-sprog [aria-pressed=true]').dataset.plSprog === 'en'));
    tjek(sti + ': ingen konsolfejl (da)', da.kons.length === 0, da.kons.join(' | '));
    tjek(sti + ': ingen konsolfejl (en)', en.kons.length === 0, en.kons.join(' | '));
    tjek(sti + ': engelsk er ikke bredere end dansk', bred[1] <= Math.max(1, bred[0]), 'da +' + bred[0] + ' px, en +' + bred[1] + ' px');
    const slug = (/^\/([a-z]+)-spil$/.exec(sti) || [])[1];
    if (slug) tjek(sti + ': flag ved spillet', await en.evaluate(n => document.querySelectorAll('.hero .chips .pl-flag').length === n, FLAG[slug]));
    if (SKUD) { const n = sti === '/' ? 'forside' : sti.slice(1); await da.screenshot({ path: path.join(SKUD, n + '-da.png') }); await en.screenshot({ path: path.join(SKUD, n + '-en.png') }); }
    await da.context().close(); await en.context().close();
  }

  // forsiden: flag paa alle spil, dansk uaendret, skift med flagene, valget huskes
  {
    const pg = await side('/', null);
    tjek('uden valg er siden dansk', await pg.evaluate(() => document.documentElement.lang === 'da' && document.querySelector('h1').getAttribute('aria-label') === 'Vælg et spil'));
    const fl = await pg.evaluate(() => [...document.querySelectorAll('.tile')].map(t => [t.getAttribute('href').replace(/[\/?].*$|^\//g, '') || t.getAttribute('href'), t.querySelectorAll('.scr .pl-flag').length, t.querySelector('.pl-flags').getAttribute('aria-label')]));
    tjek('femten spil med flag', fl.length === 15 && fl.every(f => f[1] >= 1), JSON.stringify(fl));
    tjek('Kend Dyrene har tre flag og Late for the Party det engelske', await pg.evaluate(() => document.querySelector('.tile[data-id=kend]').querySelectorAll('.pl-flag').length === 3 && document.querySelector('.tile[data-id=party] .pl-flags').getAttribute('aria-label') === 'Sprog: engelsk'));
    await Promise.all([pg.waitForNavigation(), pg.click('.pl-sprog [data-pl-sprog=en]')]); await vent(300);
    tjek('flaget skifter til engelsk', await pg.evaluate(() => document.documentElement.lang === 'en' && /lang=en/.test(location.search) && document.querySelector('h1').getAttribute('aria-label') === 'Pick a game'));
    tjek('engelsk: spilnavn og flagtekst', await pg.evaluate(() => document.querySelector('.tile[data-id=odderen] h3').textContent === 'The Otter Saves the Sea' && document.querySelector('.tile[data-id=odderen] .pl-flags').getAttribute('aria-label') === 'Languages: Danish' && /sprog=en/.test(document.querySelector('.tile[data-id=kend]').href)));
    tjek('engelsk: pris med komma og DKK', await pg.evaluate(() => document.querySelector('#pnum').textContent === '15,000' && / DKK$/.test(document.querySelector('#tot').textContent)), await pg.evaluate(() => document.querySelector('#pnum').textContent + ' / ' + document.querySelector('#tot').textContent));
    await pg.goto(BASE + '/odderen-spil'); await vent(300);
    tjek('valget huskes paa naeste side', await pg.evaluate(() => document.documentElement.lang === 'en' && document.querySelector('h1').textContent === 'The Otter Saves the Sea'), await pg.evaluate(() => document.querySelector('h1').textContent));
    await Promise.all([pg.waitForNavigation(), pg.click('.pl-sprog [data-pl-sprog=da]')]); await vent(300);
    tjek('flaget skifter tilbage til dansk', await pg.evaluate(() => document.documentElement.lang === 'da' && !/lang=/.test(location.search) && document.querySelector('h1').textContent === 'Odderen redder havet'));
    await pg.context().close();
  }
  // /en sender videre til den engelske forside, og /en/<side> gaar gennem 404.html
  {
    const pg = await side('/en/', null); await vent(500);
    tjek('/en/ aabner forsiden paa engelsk', await pg.evaluate(() => location.pathname === '/' && document.documentElement.lang === 'en'), await pg.evaluate(() => location.href));
    await pg.context().clearCookies(); await pg.evaluate(() => localStorage.clear());
    await pg.goto(BASE + '/en/odderen-spil'); await vent(600);
    tjek('/en/odderen-spil aabner temasiden paa engelsk', await pg.evaluate(() => location.pathname === '/odderen-spil' && document.documentElement.lang === 'en'), await pg.evaluate(() => location.href));
    await pg.context().close();
  }
  // Kend Dyrene-siden paa engelsk: engelske stemmer og disketter
  {
    const pg = await side('/kenddyrene-spil', 'en', 1280, 800);
    tjek('Kend Dyrene: demoen starter paa engelsk', await pg.evaluate(() => document.querySelector('[data-sprog=en]').getAttribute('aria-pressed') === 'true' && /\/en\//.test(document.querySelector('#disketter-gitter img').getAttribute('src'))));
    await pg.click('.dyrekort'); await vent(200);
    tjek('Kend Dyrene: navnet hentes paa engelsk', pg.hentet.some(u => /07_audio\/en\/voice\/names\//.test(u)), pg.hentet.filter(u => /\.mp3/.test(u)).join(' '));
    tjek('Kend Dyrene: engelske navne i gitteret', await pg.evaluate(() => document.querySelector('.dyrekort b').textContent === 'Pheasant'), await pg.evaluate(() => document.querySelector('.dyrekort b').textContent));
    await pg.context().close();
  }
  await b.close(); srv.close();
  console.log(ok + ' tjek grønne, ' + fejl + ' fejl');
  process.exit(fejl ? 1 : 0);
})();
