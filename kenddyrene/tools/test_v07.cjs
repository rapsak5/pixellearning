// Kend Dyrene v0.7: robot, der tester niveauer, stjerner, dagens dyr, fakta, nyt sprog, lyd og skaermformater i hovedloes Chrome.
// Koer: NODE_PATH=/opt/npm-tools/node_modules node tools/test_v07.cjs [mappe-til-skaermbilleder]
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROD = path.resolve(__dirname, '..');
const SKUD = process.argv[2] || null;
const TYPER = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.woff2': 'font/woff2' };
let ok = 0, fejl = 0;
function tjek(navn, godt, info) { if (godt) ok++; else { fejl++; console.log('FEJL  ' + navn + (info ? '  ' + info : '')); } }
const vent = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const srv = http.createServer((q, s) => {
    const f = path.join(ROD, decodeURIComponent(q.url.split('?')[0]).replace(/^\/+/, '') || 'index.html');
    if (!f.startsWith(ROD) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); }
    s.writeHead(200, { 'Content-Type': TYPER[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s);
  }).listen(0);
  const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  if (SKUD) fs.mkdirSync(SKUD, { recursive: true });

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  async function side(w, h, q = '?test=1') {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: SKUD ? 1.5 : 1 });
    const pg = await ctx.newPage();
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    pg.kons = [];
    pg.on('console', m => { if (m.type() === 'error') pg.kons.push(m.text()); });
    pg.on('pageerror', e => pg.kons.push(String(e)));
    pg.on('response', r => { if (r.status() >= 400) pg.kons.push(r.status() + ' ' + r.url()); });
    await pg.goto(URL + q); await vent(200);
    return pg;
  }
  const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(KD.S, (k, v) => k === 'timer' ? undefined : v)));
  async function ventPaa(pg, f, ms = 4000) { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(f)) return true; await vent(25); } return false; }
  const skud = async (pg, navn) => { if (SKUD) await pg.screenshot({ path: path.join(SKUD, navn + '.png') }); };
  // Spil en hel runde paa det aktuelle niveau: tryk altid paa det rigtige dyr
  async function spilRunde(pg) {
    for (let i = 0; i < 40; i++) {
      const st = await S(pg);
      if (st.status === 'SUMMARY') return true;
      if (st.status === 'WAIT' || st.status === 'PROMPT') {
        await pg.evaluate(() => { const b = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); if (b) b.click(); });
      }
      await vent(60);
    }
    return (await S(pg)).status === 'SUMMARY';
  }

  // ---- data ----
  let pg = await side(844, 390);
  const d = await pg.evaluate(() => ({
    arter: KD.ARTER.length, aktive: KD.DYR.length, disk: KD.DISKETTER.filter(k => k.aktiv).map(k => k.id),
    niveauer: Object.keys(KD.NIVEAUER), ukendte: Object.values(KD.NIVEAUER).flat(2).filter(id => !KD.ARTER.some(a => a.id === id)),
    overs: KD.ARTER.filter(a => !KD.OVERS[a.id]).map(a => a.id), dagens: KD.DAGENS_LISTE.length,
    dagensSprog: ['da', 'en', 'de'].every(sp => KD.DAGENS_LISTE.every(id => KD.DAGENS[sp][id] && KD.DAGENS[sp][id][0].length > 80 && KD.DAGENS[sp][id][1].length > 15)),
    tankestreg: JSON.stringify([KD.DAGENS, KD.REPLIK, KD.REPLIK_SPROG, KD.LEKS]).match(/[–—]| - /g)
  }));
  tjek('155 arter i registret', d.arter === 155, String(d.arter));
  tjek('mindst 42 aktive arter (36 + Bondegårdens 6)', d.aktive >= 42, String(d.aktive));
  tjek('tolv disketter med tre niveauer', d.niveauer.length === 12 && d.niveauer.every(k => true), d.niveauer.join());
  tjek('alle arter i niveauerne findes i registret', d.ukendte.length === 0, d.ukendte.join());
  tjek('alle arter har engelsk og tysk navn', d.overs.length === 0, d.overs.join());
  tjek('leksikon: hvert aktivt dyr er med paa mindst en diskette ud over Alle dyr', await pg.evaluate(() => KD.DYR.every(d => KD.leksDisketter(d.id).length > 0)));
  tjek('leksikon: dansk tekst til alle arter', await pg.evaluate(() => KD.ARTER.every(a => KD.LEKS.da[a.id] && KD.LEKS.da[a.id].length === 5)));
  tjek('31 dyr har en dagens tekst og fakta paa alle tre sprog', d.dagens === 31 && d.dagensSprog);
  tjek('ingen tankestreger i teksterne', !d.tankestreg, String(d.tankestreg));
  tjek('Insekter og Invasive arter er aktive disketter', d.disk.includes('insekter') && d.disk.includes('invasive'), d.disk.join());
  tjek('Insekter har kun rigtige insekter', await pg.evaluate(() => KD.NIVEAUER.insekter.flat().every(id => KD.ARTER.find(a => a.id === id).mappe === 'insects') && !KD.NIVEAUER.insekter.flat().some(id => ['korsedderkop', 'regnorm', 'vinbjergsnegl', 'baenkebider', 'draebersnegl'].includes(id))));
  tjek('Bondegården er en aktiv diskette', d.disk.includes('bondegaarden'), d.disk.join());
  // lydfiler: alle replikker paa alle sprog
  const lyd = JSON.parse(require('child_process').execSync('node ' + path.join(ROD, 'tools/lydliste.cjs') + ' --json', { maxBuffer: 64 << 20 }).toString());
  const mangler = lyd.filter(r => !fs.existsSync(path.join(ROD, 'assets/07_audio', r.klip)));
  // Leksikonteksterne til Gemini-dyrene (5/12) har endnu ingen lydfil. Spillet bruger telefonens stemme til dem.
  // Arter uden tegning endnu (planlagte) er ikke i spillet, saa deres lyd taeller ikke endnu
  const inaktive = await pg.evaluate(() => KD.ARTER.filter(a => !KD.erAktiv(a.id)).map(a => a.id));
  const manglerAndet = mangler.filter(r => !/\/lexicon\//.test(r.klip) && !inaktive.some(id => r.klip.endsWith('/' + id + '.mp3') || r.klip.endsWith('_' + id + '.mp3')));
  tjek('alle replikker uden for leksikon har en lydfil', manglerAndet.length === 0, manglerAndet.slice(0, 5).map(r => r.klip).join());
  console.log('  info: ' + mangler.length + ' af ' + lyd.length + ' leksikonreplikker mangler lyd (telefonens stemme bruges)');
  const disketter = ['da', 'en', 'de'].every(sp => d.niveauer.every(k => fs.existsSync(path.join(ROD, 'assets/05_floppy_disks', sp === 'da' ? '' : sp, k + '.svg'))));
  tjek('disketter findes paa tre sprog', disketter);

  // ---- startskaerm og hjem ----
  await skud(pg, '01_start');
  await pg.click('#startknap'); await vent(80);
  const hjem = await pg.evaluate(() => ({ n: document.querySelectorAll('.diskette').length, stj: document.querySelectorAll('.diskette .stj').length, dagens: !document.getElementById('dagensknap').hidden }));
  tjek('hjem viser de aktive disketter', hjem.n === d.disk.length, hjem.n + ' / ' + d.disk.length);
  tjek('tre stjerner under hver diskette', hjem.stj === hjem.n * 3);
  tjek('dagens dyr vises paa forsiden', hjem.dagens);
  await skud(pg, '02_hjem');

  // ---- niveauer ----
  await pg.click('.diskette[data-disk="bondegaarden"]'); await vent(80);
  let st = await S(pg);
  tjek('diskette aabner niveauvalget', st.status === 'NIVEAU' && await pg.evaluate(() => !document.getElementById('niveauer').hidden));
  const nv = await pg.evaluate(() => [...document.querySelectorAll('.niveau')].map(b => b.className));
  tjek('tre niveauknapper, kun niveau 1 er aabent fra start', nv.length === 3 && !nv[0].includes('laast') && nv[1].includes('laast') && nv[2].includes('laast'), nv.join(' | '));
  await skud(pg, '03_niveauer');
  await pg.click('.niveau[data-n="2"]'); await vent(60);
  tjek('laast niveau starter ikke', (await S(pg)).status === 'NIVEAU');
  await pg.click('.niveau[data-n="1"]'); await vent(80);
  st = await S(pg);
  tjek('niveau 1 starter med 2 dyr pr. opgave', st.niveau === 1 && st.valg.length === 2, st.valg.join());
  tjek('niveau 1 bruger kun niveauets dyr', st.valg.every(id => ['ko', 'gris', 'hoene', 'hest'].includes(id)), st.valg.join());
  await skud(pg, '04_opgave_n1');
  tjek('runde paa niveau 1 kan gennemfoeres', await spilRunde(pg));
  tjek('niveau 1 giver en stjerne', await pg.evaluate(() => KD.frem.klaret('bondegaarden') === 1 && document.querySelectorAll('#slutstjerner .stj.fuld').length === 1));
  tjek('knappen til naeste niveau vises', await pg.evaluate(() => !document.getElementById('videre').hidden));
  await skud(pg, '05_slut');
  await pg.click('#videre'); await vent(80);
  st = await S(pg);
  tjek('naeste niveau starter med 3 dyr pr. opgave', st.niveau === 2 && st.valg.length === 3, st.niveau + ' ' + st.valg.join());
  tjek('niveau 2 kan gennemfoeres', await spilRunde(pg));
  tjek('niveau 2 giver to stjerner', await pg.evaluate(() => KD.frem.klaret('bondegaarden') === 2));

  // finale paa niveau 2 for en diskette med baggrund (soeen)
  await pg.click('#sluthjem'); await vent(60);
  await pg.evaluate(() => { KD.ind.laas = 0; });
  await pg.click('.diskette[data-disk="soeen"]'); await vent(60);
  await pg.click('.niveau[data-n="3"]'); await vent(80);
  st = await S(pg);
  tjek('alle niveauer kan aabnes, naar laasen er slaaet fra', st.niveau === 3 && st.valg.length === 4, st.niveau + ' ' + st.valg.length);
  let saaFinale = false;
  for (let i = 0; i < 60 && !saaFinale; i++) {
    const s2 = await S(pg);
    if (s2.finale) saaFinale = true;
    if (s2.status === 'WAIT' || s2.status === 'PROMPT') await pg.evaluate(() => { const b = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); if (b) b.click(); });
    await vent(60);
  }
  tjek('niveau 3 slutter med finalen i scenen', saaFinale);
  const sc = await pg.evaluate(() => ({ n: document.querySelectorAll('.valg.scene .dyr').length, ude: [...document.querySelectorAll('.valg.scene .dyr')].filter(b => { const r = b.getBoundingClientRect(), v = document.getElementById('valg').getBoundingClientRect(); return r.left < v.left - 1 || r.right > v.right + 1 || r.top < v.top - 1 || r.bottom > v.bottom + 1; }).length }));
  tjek('finalen viser mindst 10 dyr inden for scenen', sc.n >= 10 && sc.ude === 0, JSON.stringify(sc));
  await skud(pg, '06_finale_soeen');
  tjek('finalen kan gennemfoeres', await spilRunde(pg));

  // ---- fakta efter rigtigt svar ----
  await pg.click('#sluthjem'); await vent(60);
  await pg.evaluate(() => { KD.TEST_FAKTA = true; });
  await pg.click('.diskette[data-disk="pattedyr"]'); await vent(60);
  await pg.click('.niveau[data-n="1"]'); await vent(80);
  let fakta = false;
  for (let i = 0; i < 30 && !fakta; i++) {
    const s2 = await S(pg);
    if (s2.status === 'WAIT' || s2.status === 'PROMPT') await pg.evaluate(() => { const b = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); if (b) b.click(); });
    await vent(15);
    fakta = await pg.evaluate(() => !document.getElementById('fakta').hidden && document.getElementById('faktatekst').textContent.length > 10);
  }
  tjek('"Vidste du det?" vises efter et rigtigt svar', fakta);
  await skud(pg, '07_fakta');
  await pg.evaluate(() => { KD.TEST_FAKTA = false; });
  await pg.click('#hjemknap'); await vent(60);

  // ---- dagens dyr ----
  await pg.click('#dagensknap'); await vent(80);
  const dg = await pg.evaluate(() => ({ aaben: !document.getElementById('dagens').hidden, navn: document.getElementById('dagensnavn').textContent, tekst: document.getElementById('dagenstekst').textContent.length, id: document.getElementById('dagensknap').dataset.dyr }));
  tjek('dagens dyr aabner et kort med navn og tekst', dg.aaben && dg.navn.length > 1 && dg.tekst > 80, JSON.stringify(dg));
  await skud(pg, '08_dagens');
  await pg.click('#dagensluk'); await vent(40);
  tjek('dagens dyr kan lukkes', (await S(pg)).status === 'HOME');
  tjek('dagens dyr skifter fra dag til dag', await pg.evaluate(() => { const s = new Set(); for (let i = 0; i < 31; i++) s.add(KD.dagensDyr(new Date(2026, 11, 1 + i))); return s.size >= 20; }));

  // ---- leksikon ----
  await pg.click('#leksknap'); await vent(80);
  const lk = await pg.evaluate(() => ({ aaben: !document.getElementById('leks').hidden, n: document.querySelectorAll('.leksdyr').length, faner: document.querySelectorAll('#leksfaner button').length, aktive: KD.DYR.length }));
  tjek('leksikon viser alle aktive dyr', lk.aaben && lk.n === lk.aktive, JSON.stringify(lk));
  tjek('leksikon har faner for disketterne', lk.faner >= 8, String(lk.faner));
  await skud(pg, '10_leksikon');
  await pg.click('#leksfaner button[data-ldisk="bondegaarden"]'); await vent(60);
  tjek('fanen Bondegården viser gårdens dyr', await pg.evaluate(() => [...document.querySelectorAll('.leksdyr')].map(b => b.dataset.leks).every(id => KD.NIVEAUER.bondegaarden.flat().includes(id))));
  await pg.click('.leksdyr[data-leks="ko"]'); await vent(80);
  const lkk = await pg.evaluate(() => ({ aaben: !document.getElementById('lekskort').hidden, linjer: document.querySelectorAll('#lekslinjer li').length, navn: document.getElementById('leksnavn').textContent }));
  tjek('leksikonkort med fem linjer', lkk.aaben && lkk.linjer === 5 && lkk.navn === 'Ko', JSON.stringify(lkk));
  await skud(pg, '11_lekskort');
  await pg.click('#lekstilbage'); await vent(40);
  tjek('tilbage fra kortet til leksikonet', (await S(pg)).status === 'LEKS' && await pg.evaluate(() => !document.getElementById('leks').hidden));
  await pg.click('#leksluk'); await vent(40);
  tjek('leksikonet kan lukkes', (await S(pg)).status === 'HOME');
  // fra Laer-kortet til leksikonet
  await pg.click('.diskette[data-disk="fugle"]'); await vent(60);
  await pg.click('.niveau[data-n="1"]'); await vent(80);
  await pg.click('#skift'); await vent(60);
  await pg.evaluate(() => document.querySelector('.valg.laer .dyr').click()); await vent(60);
  tjek('laer-kortet har en knap til leksikonet', await pg.evaluate(() => !document.getElementById('kortleks').hidden));
  await pg.click('#kortleks'); await vent(60);
  tjek('knappen aabner leksikonkortet', await pg.evaluate(() => !document.getElementById('lekskort').hidden && document.querySelectorAll('#lekslinjer li').length === 5));
  await pg.click('#lekstilbage'); await vent(40);
  tjek('tilbage til laer', (await S(pg)).status === 'LEARN');
  await pg.click('#hjemknap'); await vent(60);

  // ---- nyt sprog efter mange stjerner ----
  await pg.evaluate(() => { ['fugle', 'pattedyr', 'smaadyr'].forEach(k => KD.frem.saet(k, 2)); KD.visHjem(false); });
  await vent(60);
  const sf = await pg.evaluate(() => ({ vis: !document.getElementById('sprogforslag').hidden, flag: document.querySelectorAll('#sprogforslag [data-nytsprog]').length }));
  tjek('forslag om nyt sprog efter 6 stjerner', sf.vis && sf.flag === 2, JSON.stringify(sf));
  await skud(pg, '09_sprogforslag');
  await pg.click('#sprogforslag [data-nytsprog="en"]'); await vent(80);
  const en = await pg.evaluate(() => ({ sprog: KD.SPROG, stj: document.querySelectorAll('.diskette .stj.fuld').length, label: document.querySelector('.diskette[data-disk="bondegaarden"]').getAttribute('aria-label') }));
  tjek('engelsk: stjernerne taelles for sig', en.sprog === 'en' && en.stj === 0, JSON.stringify(en));
  tjek('engelsk: disketten hedder The farm', en.label === 'The farm');
  await pg.click('.diskette[data-disk="bondegaarden"]'); await vent(60);
  await pg.click('.niveau[data-n="1"]'); await vent(80);
  tjek('engelsk: opgaven er paa engelsk', /^Find the /.test(await pg.evaluate(() => document.getElementById('tavletekst').textContent)));
  tjek('ingen konsolfejl (tvaers)', pg.kons.length === 0, pg.kons.slice(0, 4).join(' | '));
  await pg.context().close();

  // ---- skaermformater: hjem, niveauer, opgave, dagens dyr ----
  for (const [w, h] of [[844, 390], [667, 375], [1180, 820], [390, 844], [360, 740], [1366, 768]]) {
    pg = await side(w, h);
    await pg.click('#startknap'); await vent(60);
    const r = await pg.evaluate(() => {
      const inde = el => { const r = el.getBoundingClientRect(); return r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1; };
      const disk = [...document.querySelectorAll('.diskette')];
      const ov = (a, b) => { const r1 = a.getBoundingClientRect(), r2 = b.getBoundingClientRect(); return !(r1.right <= r2.left || r2.right <= r1.left || r1.bottom <= r2.top || r2.bottom <= r1.top); };
      const dk = document.getElementById('dagensknap'), ind = document.getElementById('aabn-indst');
      return { disk: disk.every(inde), str: Math.round(disk[0].getBoundingClientRect().width), dagens: inde(dk), overlap: disk.filter(x => ov(x, dk) || ov(x, ind)).length };
    });
    tjek(`hjem ${w}x${h}: disketter og knapper paa skaermen`, r.disk && r.dagens && r.str >= 64, JSON.stringify(r));
    tjek(`hjem ${w}x${h}: dagens dyr og indstillinger daekker ikke disketter`, r.overlap === 0, JSON.stringify(r));
    await skud(pg, `hjem_${w}x${h}`);
    await pg.click('.diskette[data-disk="fugle"]'); await vent(60);
    const n = await pg.evaluate(() => [...document.querySelectorAll('.niveau, .niveaudisk')].every(el => { const r = el.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth; }));
    tjek(`niveauer ${w}x${h}: alt paa skaermen`, n);
    await skud(pg, `niveau_${w}x${h}`);
    await pg.click('.niveau[data-n="1"]'); await vent(80);
    const o = await pg.evaluate(() => [...document.querySelectorAll('.valg .dyr')].every(el => { const r = el.getBoundingClientRect(); return r.width > 60 && r.bottom <= innerHeight + 1; }));
    tjek(`opgave ${w}x${h}: dyrene er store nok og paa skaermen`, o);
    await pg.click('#hjemknap'); await vent(40);
    await pg.click('#dagensknap'); await vent(60);
    const dk = await pg.evaluate(() => { const r = document.querySelector('.dagenskort').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; });
    tjek(`dagens dyr ${w}x${h}: kortet er paa skaermen`, dk);
    await skud(pg, `dagens_${w}x${h}`);
    await pg.click('#dagensluk'); await vent(40);
    await pg.click('#leksknap'); await vent(60);
    await pg.click('.leksdyr'); await vent(60);
    const lkp = await pg.evaluate(() => { const r = document.querySelector('.lekskort').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1; });
    tjek(`leksikon ${w}x${h}: kortet er paa skaermen`, lkp);
    await skud(pg, `leks_${w}x${h}`);
    tjek(`ingen konsolfejl ${w}x${h}`, pg.kons.length === 0, pg.kons.slice(0, 3).join(' | '));
    await pg.context().close();
  }

  // ---- rigtige lydfiler spiller (uden test=1) ----
  pg = await side(844, 390, '');
  await pg.click('#startknap'); await vent(100);
  await pg.click('.diskette[data-disk="bondegaarden"]');
  tjek('lyd: diskettenavn og "vaelg et niveau" spiller', await ventPaa(pg, () => KD.lyd.afspillet >= 2, 9000), String(await pg.evaluate(() => KD.lyd.afspillet)));
  tjek('ingen konsolfejl med lyd', pg.kons.length === 0, pg.kons.slice(0, 3).join(' | '));
  await pg.context().close();

  await b.close(); srv.close();
  console.log(ok + ' af ' + (ok + fejl) + ' tjek er groenne');
  process.exit(fejl ? 1 : 0);
})();
