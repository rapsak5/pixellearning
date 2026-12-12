// Kend maskinerne: robot, der tester flowet i hovedloes Chrome (startskaerm, disketter, niveau 1 til 3, finale, Laer-bogen, sprog, skaermformater).
// Koer: NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs [mappe-til-skaermbilleder]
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
  const b = await chromium.launch({ args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  async function side(w, h, q = '?test=1') {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: +(process.env.SKALA || 1) });
    const pg = await ctx.newPage();
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    pg.kons = [];
    pg.on('console', m => { if (m.type() === 'error') pg.kons.push(m.text()); });
    pg.on('pageerror', e => pg.kons.push(String(e)));
    pg.on('response', r => { if (r.status() >= 400 && !/\.mp3$/.test(r.url())) pg.kons.push(r.status() + ' ' + r.url()); });
    await pg.goto(URL + q); await vent(300);
    return pg;
  }
  const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(KD.S, (k, v) => k === 'timer' ? undefined : v)));
  const skud = async (pg, navn) => { if (SKUD) { await vent(250); await pg.screenshot({ path: path.join(SKUD, navn + '.png') }); } };
  const trykRigtig = pg => pg.evaluate(() => { const b = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); if (b) b.click(); });
  async function spilRunde(pg) {
    for (let i = 0; i < 60; i++) {
      const st = await S(pg);
      if (st.status === 'SUMMARY') return true;
      if (st.status === 'WAIT' || st.status === 'PROMPT') await trykRigtig(pg);
      await vent(60);
    }
    return (await S(pg)).status === 'SUMMARY';
  }
  for (const [w, h, navn] of [[844, 390, 'tvaers'], [390, 844, 'hoejkant']]) {
    const pg = await side(w, h);
    const d = await pg.evaluate(() => ({ arter: KD.ARTER.length, aktive: KD.DYR.map(x => x.id), disk: KD.DISKETTER.filter(k => k.aktiv).map(k => k.id), kat: KD.KAT.length,
      tankestreg: JSON.stringify([KD.RAA, KD.REPLIK, KD.REPLIK_SPROG]).match(/[–—]| - /g) }));
    if (navn === 'tvaers') {
      tjek('121 maskiner i registret', d.arter === 121, String(d.arter));
      tjek('ti kategorier', d.kat === 10);
      tjek('ingen tankestreger i tekster', !d.tankestreg, String(d.tankestreg));
      console.log('aktive maskiner:', d.aktive.length, d.aktive.join(', '));
      console.log('aktive disketter:', d.disk.join(', '));
    }
    await skud(pg, navn + '_01_start');
    await pg.click('#startknap'); await vent(120);
    tjek(navn + ': hjem efter start', (await S(pg)).status === 'HOME');
    const nd = await pg.evaluate(() => document.querySelectorAll('.diskette').length);
    tjek(navn + ': disketter vises', nd === d.disk.length && nd > 0, nd + ' af ' + d.disk.length);
    await skud(pg, navn + '_02_hjem');
    if (!d.disk.length) { await pg.close(); continue; }
    const disk = d.disk[0];
    await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(100);
    tjek(navn + ': niveauvalg', (await S(pg)).status === 'NIVEAU');
    await skud(pg, navn + '_03_niveau');
    await pg.click('.niveau[data-n="1"]'); await vent(120);
    let st = await S(pg);
    tjek(navn + ': niveau 1 har tre maskiner pr. opgave (eller alle, hvis faerre)', st.niveau === 1 && st.valg.length === Math.min(3, await pg.evaluate(dk => KD.niveauIds(dk, 1).length, disk)), st.valg.join());
    tjek(navn + ': tavlen siger Find ...', /^Find /.test(await pg.evaluate(() => document.getElementById('tavletekst').textContent)));
    await skud(pg, navn + '_04_find');
    await trykRigtig(pg); await vent(120);
    await skud(pg, navn + '_05_rigtigt');
    tjek(navn + ': runde 1 kan gennemfoeres', await spilRunde(pg));
    await skud(pg, navn + '_06_slut');
    tjek(navn + ': niveau 1 giver en stjerne', await pg.evaluate(dk => KD.frem.klaret(dk) === 1, disk));
    const n2 = await pg.evaluate(dk => KD.niveauKlar(dk, 2), disk);
    if (n2) {
      await pg.click('#videre'); await vent(120); st = await S(pg);
      tjek(navn + ': niveau 2 har fire pr. opgave', st.niveau === 2 && st.valg.length === Math.min(4, await pg.evaluate(dk => KD.niveauIds(dk, 2).length, disk)), st.valg.join());
      await skud(pg, navn + '_07_niveau2');
      tjek(navn + ': niveau 2 kan gennemfoeres', await spilRunde(pg));
    }
    // niveau 3: finalen med alle maskinerne (laas slaaet fra for testen)
    const n3 = await pg.evaluate(dk => KD.niveauKlar(dk, 3), disk);
    if (n3) {
      await pg.evaluate(() => { KD.frem.saet(KD.S.diskette || 'byggepladsen', 2); });
      await pg.evaluate(() => KD.visHjem && KD.visHjem()); await vent(80);
      await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(80);
      await pg.click('.niveau[data-n="3"]'); await vent(200); st = await S(pg);
      const alle = await pg.evaluate(dk => KD.niveauIds(dk, 3).length, disk);
      tjek(navn + ': niveau 3 starter i finalen med alle maskinerne', st.finale && st.scene && st.valg.length === Math.min(17, alle), st.valg.length + ' af ' + alle);
      await skud(pg, navn + '_08_finale');
      tjek(navn + ': finalen kan gennemfoeres', await spilRunde(pg));
    }
    await pg.click('#sluthjem'); await vent(80);
    await pg.click('#leksknap'); await vent(120);
    const leks = await pg.evaluate(async () => { const set = new Set(); for (const f of Array.from(document.querySelectorAll('#leksfaner [data-ldisk]')).map(b => b.dataset.ldisk)) { document.querySelector('#leksfaner [data-ldisk="' + f + '"]').click(); await new Promise(r => setTimeout(r, 60)); document.querySelectorAll('.leksdyr').forEach(b => set.add(b.dataset.leks)); } return [set.size, KD.DYR.length]; });
    tjek(navn + ': Laer-bogen viser maskinerne (alle faner)', leks[0] === leks[1], leks[0] + ' af ' + leks[1]);
    await pg.click('.leksdyr'); await vent(100);
    tjek(navn + ': Laer-kortet har fakta', await pg.evaluate(() => !document.getElementById('lekskort').hidden && document.querySelectorAll('#lekslinjer li').length === 1));
    await skud(pg, navn + '_09_laer');
    tjek(navn + ': ingen konsolfejl', !pg.kons.length, pg.kons.join(' | '));
    await pg.close();
  }
  // sprog
  for (const [sp, re] of [['en', /^Find the /], ['de', /^Finde (den|die|das) /]]) {
    const pg = await side(844, 390, '?test=1&sprog=' + sp);
    const disk = await pg.evaluate(() => (KD.DISKETTER.filter(k => k.aktiv)[0] || {}).id);
    if (!disk) { await pg.close(); continue; }
    await pg.click('#startknap'); await vent(80);
    await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(80);
    await pg.click('.niveau[data-n="1"]'); await vent(120);
    const t = await pg.evaluate(() => document.getElementById('tavletekst').textContent);
    tjek('sprog ' + sp + ': ' + t, re.test(t), t);
    await skud(pg, 'sprog_' + sp);
    tjek('sprog ' + sp + ': ingen konsolfejl', !pg.kons.length, pg.kons.join(' | '));
    await pg.close();
  }
  // forhaandshentning (12/12): alle billeder og al lyd paa sproget hentes i baggrunden, og et sprogskift henter det nye sprog
  {
    const pg = await side(844, 390, '?test=1&forhaand=1');
    await pg.waitForFunction(() => KD.forhaand.sprog && KD.forhaand.i >= KD.forhaand.koe.length && KD.forhaand.aktive === 0, null, { timeout: 60000 }).catch(() => {});
    const f = await pg.evaluate(() => { const da = Object.keys(KD.LYDFILER).filter(k => !/^(en|de)\//.test(k)); return { n: KD.forhaand.koe.length, hentet: KD.forhaand.hentet, alleLyd: da.every(k => KD.lyd.iCache(k)), antalLyd: da.length }; });
    tjek('forhaand: al dansk lyd er hentet (' + f.antalLyd + ' filer, ' + f.hentet + ' i alt)', f.alleLyd && f.hentet === f.n, JSON.stringify(f));
    await pg.evaluate(() => KD.vaelgSprog('de'));
    await pg.waitForFunction(() => KD.forhaand.sprog === 'de' && KD.forhaand.i >= KD.forhaand.koe.length && KD.forhaand.aktive === 0, null, { timeout: 60000 }).catch(() => {});
    const de = await pg.evaluate(() => Object.keys(KD.LYDFILER).filter(k => /^de\//.test(k)).every(k => KD.lyd.iCache(k)));
    tjek('forhaand: sprogskift til tysk henter den tyske lyd', de);
    tjek('forhaand: ingen konsolfejl', !pg.kons.length, pg.kons.join(' | '));
    await pg.close();
  }
  await b.close(); srv.close();
  console.log(ok + ' tjek groenne, ' + fejl + ' fejl');
  process.exit(fejl ? 1 : 0);
})();
