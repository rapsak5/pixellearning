// Kend Dyrene: robot, der tester filer, flow, hurtige tryk og skaermformater i hovedloes Chrome.
// Koer: NODE_PATH=/opt/npm-tools/node_modules node tools/test_flow.cjs
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const ROD = path.resolve(__dirname, '..');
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
  const URL = 'http://127.0.0.1:' + srv.address().port + '/index.html?test=1';

  // ---- 1. filer ----
  const man = JSON.parse(fs.readFileSync(path.join(ROD, 'assets/manifest.json'), 'utf8'));
  const png = man.assets.map(a => a.path);
  tjek('112 PNG i manifestet (v0.1 + v0.2-batches til og med 14)', png.length === 112, String(png.length));
  const v2 = man.assets.filter(a => a.quality === 'production_candidate');
  tjek('68 v0.2-tegninger i manifestet', v2.length === 68, String(v2.length));
  tjek('v0.2-tegninger har WebP til spillet', v2.every(a => a.runtime && fs.existsSync(path.join(ROD, 'assets', a.runtime))));
  // Mangellisten er en produktionsliste: v0.1-filer paa listen (husskadens portraet, baggrundene) bliver som fallback, resten findes ikke
  const mgl = man.v02_delta.missing_required_paths, gl = mgl.filter(p => png.includes(p));
  tjek('3 manglende v0.2-filer paa listen (krondyret og husskadens portraet i batch 13-listen)', mgl.length === 3, String(mgl.length));
  tjek('krondyret staar stadig paa mangellisten', ['02_animals/mammals/krondyr_helfigur.png', '02_animals/mammals/krondyr_portraet.png'].every(p => mgl.includes(p)), gl.join(','));
  tjek('manglende filer uden fallback findes ikke', mgl.filter(p => !png.includes(p)).every(p => !fs.existsSync(path.join(ROD, 'assets', p))));
  tjek('alle PNG findes', png.every(p => fs.existsSync(path.join(ROD, 'assets', p))));
  const svg = man.assets.filter(a => a.vector_path).map(a => a.vector_path);
  tjek('30 SVG findes', svg.length === 30 && svg.every(p => fs.existsSync(path.join(ROD, 'assets', p))), String(svg.length));

  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  async function side(w, h, antal = 3, finale = 0) {
    const pg = await b.newPage({ viewport: { width: w, height: h } });
    await pg.emulateMedia({ reducedMotion: 'reduce' });
    pg.kons = [];
    pg.on('console', m => { if (m.type() === 'error') pg.kons.push(m.text()); });
    pg.on('pageerror', e => pg.kons.push(String(e)));
    pg.on('response', r => { if (r.status() >= 400) pg.kons.push(r.status() + ' ' + r.url()); });
    await pg.goto(URL); await vent(150);
    if (antal !== null) await pg.evaluate(([a, f]) => { KD.ind.antal = a; KD.ind.finale = f; }, [antal, finale]);
    return pg;
  }
  const S = pg => pg.evaluate(() => JSON.parse(JSON.stringify(KD.S)));
  const trykDyr = (pg, id) => pg.evaluate(id => document.querySelector('.dyr[data-dyr="' + id + '"]').click(), id);
  async function ventPaa(pg, f, ms = 3000) { const t = Date.now(); while (Date.now() - t < ms) { if (await pg.evaluate(f)) return true; await vent(20); } return false; }

  // ---- 2. data ----
  let pg = await side(844, 390);
  const data = await pg.evaluate(() => ({ dyr: KD.DYR.map(d => ({ id: d.id, hel: d.hel, por: d.portraet, lev: d.levesteder, disk: d.disketter })), sted: Object.keys(KD.LEVESTEDER) }));
  const reg = await pg.evaluate(() => KD.ARTER.map(d => ({ id: d.id, aktiv: d.aktiv, grafik: d.grafik, afventer: !!d.afventer })));
  tjek('37 arter i registret', reg.length === 37, String(reg.length));
  tjek('36 aktive arter (krondyret holdt ude)', data.dyr.length === 36, String(data.dyr.length));
  tjek('unikke id', new Set(reg.map(d => d.id)).size === 37);
  tjek('skovmus er aktiv', data.dyr.some(d => d.id === 'skovmus'));
  tjek('krondyret er holdt ude (gevir under faktatjek)', !data.dyr.some(d => d.id === 'krondyr'));
  tjek('alle arter har billeder', reg.filter(d => !d.grafik).length === 0, reg.filter(d => !d.grafik).map(d => d.id).join());
  tjek('stenhumlen er med igen (ny tegning i batch 11)', !reg.find(d => d.id === 'stenhumle').afventer && reg.find(d => d.id === 'stenhumle').aktiv);
  tjek('scenerne har kun aktive dyr', await pg.evaluate(() => Object.keys(KD.SCENER).every(k => KD.SCENER[k].dyr.every(p => KD.DYR.some(d => d.id === p[0])))));
  tjek('pattedyrscenen har 8 dyr (krondyret holdt ude)', await pg.evaluate(() => KD.SCENER.pattedyr.dyr.length) === 8);
  tjek('to billeder pr. art', data.dyr.every(d => png.includes(d.hel) && png.includes(d.por)));
  tjek('levesteder har baggrund', data.dyr.every(d => d.lev.length && d.lev.every(l => data.sted.includes(l) && png.includes('03_backgrounds/' + l + '.png'))));

  // ---- 3. start og hjem ----
  tjek('starter med startknap', (await S(pg)).status === 'START');
  await pg.click('#startknap'); await vent(60);
  tjek('hjem efter start', (await S(pg)).status === 'HOME');
  tjek('fem aktive disketter', await pg.evaluate(() => document.querySelectorAll('.diskette').length) === 5);
  tjek('bogstaver og tal er ikke knapper', await pg.evaluate(() => !document.querySelector('.diskette[data-disk="bogstaver"],.diskette[data-disk="tal"],.diskette[data-disk="dyrelyde"]')));

  // ---- 4. find dyret ----
  await pg.click('.diskette[data-disk="fugle"]'); await vent(40);
  let s = await S(pg);
  tjek('tre valg som standard', s.valg.length === 3);
  tjek('valg er unikke', new Set(s.valg).size === s.valg.length);
  tjek('maalet er der een gang', s.valg.filter(x => x === s.maal).length === 1);
  tjek('ingen navne paa dyrene', await pg.evaluate(() => !document.querySelector('.valg .navn')));
  tjek('tavlen viser opgaven', (await pg.textContent('#tavletekst')).startsWith('Find '));
  await ventPaa(pg, () => KD.S.status === 'WAIT');
  // forkert svar
  const forkert = s.valg.find(x => x !== s.maal);
  await trykDyr(pg, forkert);
  tjek('forkert giver WRONG', (await S(pg)).status === 'WRONG');
  await ventPaa(pg, () => KD.S.status === 'WAIT');
  let s2 = await S(pg);
  tjek('forkert bevarer maal', s2.maal === s.maal);
  tjek('forkert bevarer valg og pladser', JSON.stringify(s2.valg) === JSON.stringify(s.valg) && JSON.stringify(s2.pladser) === JSON.stringify(s.pladser));
  tjek('forkert taeller ikke', s2.rigtige === 0 && s2.nr === 0);
  const forkert2 = s.valg.filter(x => x !== s.maal)[1];
  await trykDyr(pg, forkert2);
  await ventPaa(pg, () => KD.S.status === 'WAIT');
  tjek('hint efter to forkerte', await pg.evaluate(() => document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]').classList.contains('vink')));
  // hurtige tryk paa det rigtige
  await pg.evaluate(() => { const k = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); k.click(); k.click(); k.click(); });
  tjek('rigtigt taeller kun een gang', (await S(pg)).rigtige === 1);
  tjek('navnet vises efter rigtigt svar', await pg.evaluate(() => !!document.querySelector('.dyr.rigtig .navn')));
  // resten af runden
  const pladser = new Set();
  for (let i = 0; i < 4; i++) {
    await ventPaa(pg, () => KD.S.status === 'WAIT' && KD.S.rigtige === (window.__n = window.__n || 1));
    const t = await S(pg); pladser.add(t.valg.indexOf(t.maal));
    tjek('nyt maal hver gang (' + i + ')', t.spurgt.indexOf(t.maal) < 0);
    await trykDyr(pg, t.maal);
    await pg.evaluate(() => { window.__n++; });
  }
  await ventPaa(pg, () => KD.S.status === 'SUMMARY');
  s = await S(pg);
  tjek('runden slutter efter fem', s.status === 'SUMMARY' && s.rigtige === 5 && new Set(s.spurgt).size === 5);
  tjek('slutskaerm vises', await pg.isVisible('#slut'));
  await pg.click('#igen'); await vent(40);
  s = await S(pg);
  tjek('spil igen starter ny runde', (s.status === 'PROMPT' || s.status === 'WAIT') && s.rigtige === 0);
  // hjem midt i en opgave: gamle tilbagekald maa ikke aendre noget
  await trykDyr(pg, s.maal);
  await pg.click('#hjemknap'); await vent(300);
  s = await S(pg);
  tjek('hjem afbryder', s.status === 'HOME' && await pg.isVisible('#hjem') && !(await pg.isVisible('#spil')));

  // ---- 5. placeringen varierer ----
  const idx = new Set();
  for (let i = 0; i < 12; i++) {
    await pg.click('.diskette[data-disk="alle_dyr"]'); await vent(15);
    const t = await S(pg); idx.add(t.valg.indexOf(t.maal));
    await pg.click('#hjemknap'); await vent(15);
  }
  tjek('det rigtige dyr staar ikke samme sted', idx.size > 1, [...idx].join(','));

  // ---- 6. levesteder ----
  for (const disk of ['fugle', 'pattedyr', 'smaadyr', 'vanddyr', 'alle_dyr']) {
    let godt = true, info = '';
    for (let i = 0; i < 25; i++) {
      await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(8);
      const t = await S(pg);
      if (t.levested) for (const id of t.valg) { const d = data.dyr.find(x => x.id === id); if (!d.lev.includes(t.levested)) { godt = false; info = id + ' i ' + t.levested; } }
      for (const id of t.valg) if (!data.dyr.find(x => x.id === id).disk.includes(disk)) { godt = false; info = id + ' ikke paa ' + disk; }
      if (new Set(t.valg).size !== t.valg.length || !t.valg.includes(t.maal)) { godt = false; info = 'valg'; }
      await pg.click('#hjemknap'); await vent(8);
    }
    tjek('levested passer til alle dyr: ' + disk, godt, info);
  }

  // ---- 7. indstillinger ----
  await pg.click('#aabn-indst'); await vent(30);
  await pg.click('.valgknapper[data-ind="antal"] button[data-v="6"]');
  await pg.click('.valgknapper[data-ind="auto"] button[data-v="0"]');
  await pg.click('#lukindst'); await vent(30);
  await pg.click('.diskette[data-disk="alle_dyr"]'); await vent(40);
  s = await S(pg);
  tjek('seks valg efter indstilling', s.valg.length === 6 && new Set(s.valg).size === 6);
  await trykDyr(pg, s.maal);
  tjek('naeste-knap naar automatisk er slaaet fra', await ventPaa(pg, () => KD.S.status === 'NEXT') && await pg.isVisible('#naeste'));
  await pg.click('#naeste'); await vent(40);
  tjek('naeste giver ny opgave', (await S(pg)).nr === 1 && ['PROMPT', 'WAIT'].includes((await S(pg)).status));
  tjek('indstillinger gemmes', await pg.evaluate(() => JSON.parse(localStorage.getItem('kenddyrene_v1')).antal === 6));
  // vanddyr har nu 10 dyr: seks valg ligesom de andre disketter
  await pg.click('#hjemknap'); await vent(20);
  await pg.click('.diskette[data-disk="vanddyr"]'); await vent(40);
  tjek('vanddyr giver seks valg', (await S(pg)).valg.length === 6);

  // ---- 8. laer dyrene ----
  await pg.click('#skift'); await vent(40);
  tjek('laer viser alle dyr paa disketten', await pg.evaluate(() => document.querySelectorAll('.valg.laer .dyr').length === KD.DYR.filter(d => d.disketter.indexOf('vanddyr') > -1).length));
  await pg.evaluate(() => document.querySelector('.valg.laer .dyr').click()); await vent(40);
  tjek('laer viser kort med navn', await pg.isVisible('#kort') && (await pg.textContent('#kortnavn')).length > 2);
  await pg.click('#kortknap'); await vent(20);
  await pg.click('#skift'); await vent(40);
  tjek('tilbage til find', (await S(pg)).tilstand === 'find');

  // ---- 8b. Isabellas lydfiler ----
  // Alle tre sprog: dansk (Isabella), engelsk (Jane) og tysk (Irene)
  const lyd = await pg.evaluate(() => { const alle = [], gl = KD.SPROG; KD.SPROGLISTE.forEach(sp => { KD.SPROG = sp.id; Object.keys(KD.REPLIK).forEach(k => alle.push(KD.replik(k))); KD.DISKETTER.filter(k => k.aktiv).forEach(k => alle.push(KD.disknavn(k))); KD.ARTER.filter(d => d.grafik).forEach(d => alle.push(KD.spoerg(d), KD.rigtigt(d), KD.navn(d))); }); KD.SPROG = gl; return { alle: alle.map(r => r.klip), har: Object.keys(KD.LYDFILER) }; });
  tjek('372 replikker paa tre sprog', lyd.alle.length === 372, String(lyd.alle.length));
  tjek('engelsk og tysk har hver 124 lydfiler', ['en/', 'de/'].every(p => lyd.har.filter(k => k.startsWith(p)).length === 124));
  const UDEN_LYD = [];   // arter, der venter paa Isabella. Tilfoej id her, hvis en ny art kommer uden lyd.
  const mangler = lyd.alle.filter(k => !lyd.har.includes(k));
  tjek('alle replikker har en lydfil (undtagen kendte)', mangler.every(k => UDEN_LYD.some(id => k.endsWith('_' + id + '.mp3') || k.endsWith('/' + id + '.mp3'))), mangler.join(','));
  tjek('lydfilerne findes', lyd.har.every(k => fs.existsSync(path.join(ROD, 'assets/07_audio', k))));
  tjek('ingen lydfil er ubrugt', lyd.har.every(k => lyd.alle.includes(k)));
  await pg.click('#hjemknap'); await vent(20);
  await pg.evaluate(() => { KD.TEST = false; KD.lyd.afspillet = 0; });
  await pg.click('.diskette[data-disk="fugle"]');
  tjek('rigtige lydfiler spiller til ende (diskette og opgave)', await ventPaa(pg, () => KD.S.status === 'WAIT' && KD.lyd.afspillet >= 2, 9000), String(await pg.evaluate(() => KD.lyd.afspillet)));
  await pg.evaluate(() => { KD.TEST = true; });

  // ---- 9. manglende lydfil stopper ikke spillet ----
  await pg.click('#hjemknap'); await vent(20);
  await pg.evaluate(() => { KD.TEST = false; KD.LYDFILER = {}; KD.DYR.forEach(d => { KD.LYDFILER['voice/questions/find_' + d.id + '.mp3'] = 1; }); });
  await pg.click('.diskette[data-disk="fugle"]');
  tjek('manglende lydfil: spillet venter paa svar', await ventPaa(pg, () => KD.S.status === 'WAIT', 9000));
  s = await S(pg); await trykDyr(pg, s.maal);
  tjek('manglende lydfil: svar virker', (await S(pg)).rigtige === 1);
  pg.kons = pg.kons.filter(x => !/find_.*\.mp3|404 \(/.test(x));
  tjek('ingen fejl i konsollen', pg.kons.length === 0, pg.kons.join(' | '));
  await pg.close();

  // ---- 9b. sprog: flag paa startskaermen, engelsk og tysk ----
  pg = await side(844, 390);
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  tjek('tre flag paa startskaermen', await pg.evaluate(() => [...document.querySelectorAll('#start [data-sprog]')].map(b => b.dataset.sprog).join()) === 'da,en,de');
  tjek('dansk er valgt fra start', await pg.evaluate(() => KD.SPROG === 'da' && document.querySelector('#start [data-sprog="da"]').getAttribute('aria-pressed') === 'true'));
  const flag = await pg.evaluate(() => [...document.querySelectorAll('#start .flag img')].map(i => ({ w: i.naturalWidth, r: i.getBoundingClientRect().width })));
  tjek('flagene er tegnet og store nok til en barnefinger', flag.length === 3 && flag.every(f => f.w > 0 && f.r >= 44), JSON.stringify(flag));
  await pg.click('#start [data-sprog="en"]'); await vent(30);
  tjek('engelsk: valgt og gemt', await pg.evaluate(() => KD.SPROG === 'en' && JSON.parse(localStorage.getItem('kenddyrene_v1')).sprog === 'en' && document.documentElement.lang === 'en'));
  tjek('engelsk: undertitel', (await pg.textContent('#start .under')) === 'Animals of Denmark');
  await pg.click('#startknap'); await vent(30);
  tjek('engelsk: disketter har engelske navne', await pg.evaluate(() => document.querySelector('.diskette[data-disk="fugle"]').getAttribute('aria-label')) === 'Birds');
  const dimg = await pg.evaluate(() => [...document.querySelectorAll('.diskette img, #senere img')].map(i => ({ src: i.getAttribute('src'), w: i.naturalWidth })));
  tjek('engelsk: disketterne er tegnet med engelsk tekst', dimg.length === 8 && dimg.every(d => d.src.includes('05_floppy_disks/en/') && d.w > 0), JSON.stringify(dimg));
  tjek('tyske og engelske disketter findes', ['en', 'de'].every(sp => ['fugle', 'pattedyr', 'smaadyr', 'vanddyr', 'alle_dyr', 'dyrelyde', 'bogstaver', 'tal'].every(k => fs.existsSync(path.join(ROD, 'assets/05_floppy_disks', sp, k + '.svg')))));
  await pg.click('.diskette[data-disk="fugle"]'); await vent(40);
  tjek('engelsk: tavlen siger Find the', /^Find the [a-z]/.test(await pg.textContent('#tavletekst')), await pg.textContent('#tavletekst'));
  tjek('engelsk: opgavens lydfil ligger i en/', await pg.evaluate(() => KD.spoerg(KD.dyr(KD.S.maal)).klip.startsWith('en/voice/questions/') && !!KD.LYDFILER[KD.spoerg(KD.dyr(KD.S.maal)).klip]));
  tjek('engelsk: navnet paa dyret er engelsk', await pg.evaluate(() => { const id = KD.S.maal; document.querySelector('.dyr[data-dyr="' + id + '"]').click(); const n = document.querySelector('.dyr.rigtig .navn'); return !!n && n.textContent === KD.OVERS[id][0]; }));
  await pg.click('#hjemknap'); await vent(20);
  await pg.click('#aabn-indst'); await vent(20);
  tjek('indstillinger: sprogknapper med flag', await pg.evaluate(() => document.querySelectorAll('#indst [data-sprog] img').length === 3));
  await pg.click('#indst [data-sprog="de"]'); await vent(20);
  tjek('tysk valgt i indstillingerne', await pg.evaluate(() => KD.SPROG === 'de' && document.querySelector('#indst [data-sprog="de"]').getAttribute('aria-pressed') === 'true' && document.querySelector('#start [data-sprog="de"]').getAttribute('aria-pressed') === 'true'));
  tjek('tysk: oplaeser er Irene', /Irene/.test(await pg.textContent('#lydstatus')));
  tjek('indstillinger: lyd og antal virker stadig', await pg.evaluate(() => { document.querySelector('[data-ind="antal"] [data-v="4"]').click(); return KD.ind.antal === 4 && KD.ind.sprog === 'de'; }));
  await pg.click('#lukindst'); await vent(20);
  await pg.click('.diskette[data-disk="pattedyr"]'); await vent(40);
  tjek('tysk: tavlen siger Finde den/die/das', /^Finde (den|die|das) /.test(await pg.textContent('#tavletekst')), await pg.textContent('#tavletekst'));
  tjek('tysk: Feldhasen i akkusativ', await pg.evaluate(() => KD.spoerg(KD.dyr('hare')).tekst === 'Finde den Feldhasen.' && KD.rigtigt(KD.dyr('hare')).tekst === 'Ja, richtig! Das ist ein Feldhase.'));
  tjek('engelsk: Roman snail med stort R', await pg.evaluate(() => { KD.SPROG = 'en'; const t = KD.spoerg(KD.dyr('vinbjergsnegl')).tekst; KD.SPROG = 'de'; return t === 'Find the Roman snail.'; }));
  await pg.evaluate(() => { KD.TEST = false; KD.lyd.afspillet = 0; });
  await pg.click('#hjemknap'); await vent(20);
  await pg.click('.diskette[data-disk="fugle"]');
  tjek('tysk: Irenes lydfiler spiller til ende', await ventPaa(pg, () => KD.S.status === 'WAIT' && KD.lyd.afspillet >= 2, 9000), String(await pg.evaluate(() => KD.lyd.afspillet)));
  await pg.evaluate(() => { KD.TEST = true; });
  pg.kons = pg.kons.filter(x => !/play\(\)|NotAllowed/.test(x));
  tjek('sprog: ingen fejl i konsollen', pg.kons.length === 0, pg.kons.join(' | '));
  await pg.evaluate(() => { try { localStorage.clear(); } catch (e) {} });
  await pg.close();
  pg = await b.newPage({ viewport: { width: 844, height: 390 } });
  await pg.goto(URL + '&sprog=de'); await vent(150);
  tjek('?sprog=de i adressen vaelger tysk', await pg.evaluate(() => KD.SPROG === 'de' && document.querySelector('#start .under').textContent === 'Tiere aus Dänemark'));
  await pg.close();

  // ---- 9c. dyr paa startskaermen ----
  for (const [w, h] of [[844, 390], [667, 375], [1180, 820], [390, 844], [360, 640], [820, 1180]]) {
    pg = await side(w, h, null);
    const sd = await pg.evaluate(async () => {
      const imgs = [...document.querySelectorAll('#startdyr img')];
      await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
      const r = e => e.getBoundingClientRect(), ram = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const knapper = [...document.querySelectorAll('#startknap, #start .flag')].map(r);
      const vis = imgs.filter(i => getComputedStyle(i).display !== 'none');
      // dyrets billede maa godt naa ind over knappen med sin luft, men hoejst 12 % af knappen
      const over = Math.max(0, ...vis.map(i => Math.max(...knapper.map(k => ram(r(i), k) / (k.width * k.height)))));
      return { n: vis.length, ok: vis.every(i => i.naturalWidth > 0), over: Math.round(over * 100), klik: document.elementFromPoint(r(document.getElementById('startknap')).left + 40, r(document.getElementById('startknap')).top + 40).closest('#startknap') !== null };
    });
    tjek(`startskaerm ${w}x${h}: dyr vises og daekker ikke knapperne`, sd.n >= 6 && sd.ok && sd.over <= 12 && sd.klik, JSON.stringify(sd));
    await pg.close();
  }

  // ---- 10. skaermformater ----
  for (const [w, h] of [[844, 390], [667, 375], [1180, 820], [390, 844], [360, 640], [820, 1180]]) {
    for (const antal of [3, 4, 6]) {
      pg = await side(w, h);
      await pg.evaluate(a => { KD.ind.antal = a; }, antal);
      await pg.click('#startknap'); await vent(40);
      const hjem = await pg.evaluate(() => { const r = [...document.querySelectorAll('.diskette')].map(e => e.getBoundingClientRect()); return r.every(x => x.left >= 0 && x.top >= 0 && x.right <= innerWidth + 1 && x.bottom <= innerHeight + 1 && x.width >= 56); });
      if (antal === 3) tjek(`hjem ${w}x${h}: disketter paa skaermen`, hjem);
      await pg.click('.diskette[data-disk="alle_dyr"]'); await vent(60);
      const m = await pg.evaluate(() => {
        const r = e => e.getBoundingClientRect();
        const top = r(document.querySelector('.top')), bund = r(document.querySelector('.bund'));
        const dyr = [...document.querySelectorAll('.dyr')].map(e => r(e));
        const inde = dyr.every(x => x.left >= -1 && x.right <= innerWidth + 1 && x.top >= top.bottom - 14 && x.bottom <= bund.top + 14);
        const stor = Math.min(...dyr.map(x => Math.min(x.width, x.height)));
        let overlap = 0;
        for (let i = 0; i < dyr.length; i++) for (let j = i + 1; j < dyr.length; j++) { const a = dyr[i], b = dyr[j]; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 0 && oy > 0) overlap = Math.max(overlap, ox * oy / (a.width * a.height)); }
        const knap = Math.min(...[...document.querySelectorAll('#spil .rund:not([hidden])')].map(e => r(e).width));
        return { inde, stor, overlap, knap, n: dyr.length, rul: document.documentElement.scrollHeight > innerHeight + 1 };
      });
      tjek(`spil ${w}x${h} med ${antal}: dyr inden for feltet`, m.inde && m.n === antal && !m.rul, JSON.stringify(m));
      tjek(`spil ${w}x${h} med ${antal}: dyr mindst 64 px`, m.stor >= 64, String(Math.round(m.stor)));
      tjek(`spil ${w}x${h} med ${antal}: ingen stoerre overlap`, m.overlap < 0.12, m.overlap.toFixed(2));
      tjek(`spil ${w}x${h} med ${antal}: knapper mindst 56 px`, m.knap >= 56, String(m.knap));
      tjek(`spil ${w}x${h} med ${antal}: ingen fejl`, pg.kons.length === 0, pg.kons.join(' | '));
      await pg.close();
    }
  }
  // ---- 11. finalen: alle diskettens dyr i en naturscene ----
  pg = await side(844, 390, null);
  tjek('tre dyr og finale er standard', await pg.evaluate(() => KD.ind.antal === 3 && KD.ind.finale === 1));
  const scener = await pg.evaluate(() => KD.SCENER);
  for (const disk of Object.keys(scener)) {
    const ids = scener[disk].dyr.map(r => r[0]);
    tjek('scene ' + disk + ': dyrene findes og hoerer til disketten', ids.every(id => { const d = data.dyr.find(x => x.id === id); return d && d.disk.includes(disk); }) && new Set(ids).size === ids.length);
    tjek('scene ' + disk + ': baggrunden findes', png.includes('03_backgrounds/' + scener[disk].baggrund + '.png'));
  }
  await pg.click('#startknap'); await vent(40);
  for (const disk of Object.keys(scener)) {
    const n = scener[disk].dyr.length, ids = scener[disk].dyr.map(r => r[0]);
    await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(30);
    // rundens opgaver med tre dyr
    const runde = []; let tre = true;
    for (let i = 0; i < 6; i++) {
      await ventPaa(pg, () => KD.S.finale || KD.S.status === 'WAIT');
      const t = await S(pg); if (t.finale) break;
      if (t.valg.length !== Math.min(3, data.dyr.filter(d => d.disk.includes(disk)).length) || t.scene) tre = false;
      runde.push(t.maal); await trykDyr(pg, t.maal);
      await ventPaa(pg, () => KD.S.status !== 'CORRECT');
    }
    await ventPaa(pg, () => KD.S.finale && KD.S.status === 'WAIT');
    let t = await S(pg);
    tjek('finale ' + disk + ': rundens opgaver har tre dyr og ingen scene', tre && runde.length >= 3);
    tjek('finale ' + disk + ': alle diskettens dyr staar i scenen', t.scene && t.finale && t.valg.length === n && await pg.evaluate(() => document.querySelectorAll('.valg.scene .dyr').length) === n);
    const forvent = runde.filter(id => ids.includes(id));
    tjek('finale ' + disk + ': rundens dyr spoerges igen', forvent.every(id => t.finaleListe.includes(id)) && t.finaleListe.every(id => ids.includes(id)) && t.finaleListe.length >= Math.min(3, n) && new Set(t.finaleListe).size === t.finaleListe.length, JSON.stringify({ runde, liste: t.finaleListe }));
    tjek('finale ' + disk + ': fundne dyr fra runden er ikke markeret paa forhaand', await pg.evaluate(() => !document.querySelector('.valg.scene .dyr.fundet')));
    // forkert svar
    const f = t.valg.find(x => x !== t.maal);
    await trykDyr(pg, f); await ventPaa(pg, () => KD.S.status === 'WAIT');
    let t2 = await S(pg);
    tjek('finale ' + disk + ': forkert bevarer maal og pladser', t2.maal === t.maal && JSON.stringify(t2.pladser) === JSON.stringify(t.pladser) && t2.rigtige === 0);
    const set = new Set(); let godt = true;
    for (let i = 0; i < t.finaleListe.length; i++) {
      await ventPaa(pg, () => KD.S.status === 'WAIT' || KD.S.status === 'PROMPT');
      const u = await S(pg);
      if (set.has(u.maal) || !t.finaleListe.includes(u.maal)) godt = false; set.add(u.maal);
      if (i > 0) {
        const fundet = u.spurgt[0];
        await trykDyr(pg, fundet);
        if ((await S(pg)).status === 'WRONG') godt = false;
      }
      await pg.evaluate(() => { const k = document.querySelector('.dyr[data-dyr="' + KD.S.maal + '"]'); k.click(); k.click(); });
      if ((await S(pg)).rigtige !== i + 1) godt = false;
      await ventPaa(pg, () => KD.S.status !== 'CORRECT');
    }
    await ventPaa(pg, () => KD.S.status === 'SUMMARY');
    t = await S(pg);
    tjek('finale ' + disk + ': hvert dyr een gang, derefter slutskaerm', godt && t.status === 'SUMMARY' && t.rigtige === t.finaleListe.length && await pg.isVisible('#slut'), JSON.stringify({ godt, st: t.status }));
    await pg.click('#igen'); await vent(40);
    t = await S(pg);
    tjek('finale ' + disk + ': spil igen giver tre dyr', !t.scene && !t.finale && t.valg.length === Math.min(3, data.dyr.filter(d => d.disk.includes(disk)).length));
    await pg.click('#hjemknap'); await vent(30);
  }
  // uden finale
  await pg.evaluate(() => { KD.ind.finale = 0; });
  await pg.click('.diskette[data-disk="fugle"]'); await vent(30);
  for (let i = 0; i < 5; i++) { await ventPaa(pg, () => KD.S.status === 'WAIT'); await trykDyr(pg, (await S(pg)).maal); await ventPaa(pg, () => KD.S.status !== 'CORRECT'); }
  await ventPaa(pg, () => KD.S.status === 'SUMMARY');
  tjek('finale slaaet fra: slutskaerm efter fem', (await S(pg)).status === 'SUMMARY' && !(await S(pg)).finale);
  await pg.click('#sluthjem'); await vent(30);
  tjek('finale: ingen fejl i konsollen', pg.kons.length === 0, pg.kons.join(' | '));
  await pg.close();
  for (const [w, h] of [[844, 390], [667, 375], [1180, 820], [1024, 768], [390, 844], [820, 1180]]) {
    pg = await side(w, h, 3, 1);
    await pg.click('#startknap'); await vent(40);
    for (const disk of Object.keys(scener)) {
      await pg.click('.diskette[data-disk="' + disk + '"]'); await vent(30);
      await pg.evaluate(() => KD.startFinale()); await vent(60);
      const m = await pg.evaluate(() => {
        const r = e => e.getBoundingClientRect(), st = r(document.querySelector('.valg'));
        const dyr = [...document.querySelectorAll('.valg.scene .dyr')].map(e => r(e));
        const inde = dyr.every(x => x.left >= st.left - 1 && x.right <= st.right + 1 && x.top >= st.top - 1 && x.bottom <= st.bottom + 1);
        const mindst = Math.min(...dyr.map(x => Math.min(x.width, x.height)));
        let overlap = 0;
        for (let i = 0; i < dyr.length; i++) for (let j = i + 1; j < dyr.length; j++) { const a = dyr[i], b = dyr[j]; const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); if (ox > 0 && oy > 0) overlap = Math.max(overlap, ox * oy / Math.min(a.width * a.height, b.width * b.height)); }
        return { inde, mindst, overlap, rul: document.documentElement.scrollHeight > innerHeight + 1 };
      });
      tjek(`finale ${disk} ${w}x${h}: dyr inden for scenen`, m.inde && !m.rul, JSON.stringify(m));
      tjek(`finale ${disk} ${w}x${h}: dyr mindst 64 px`, m.mindst >= 64, String(m.mindst));
      tjek(`finale ${disk} ${w}x${h}: dyr daekker ikke hinanden`, m.overlap < 0.25, m.overlap.toFixed(2));
      await pg.click('#hjemknap'); await vent(20);
    }
    tjek(`finale ${w}x${h}: ingen fejl`, pg.kons.length === 0, pg.kons.join(' | '));
    await pg.close();
  }
  // ---- 12. v0.2-grafikken ----
  pg = await side(844, 390, 6, 0);
  await pg.click('#startknap'); await vent(40);
  await pg.click('.diskette[data-disk="pattedyr"]'); await vent(60);
  const maalene = new Set();
  for (let r = 0; r < 4; r++) {
    for (let i = 0; i < 5; i++) {
      if (!await ventPaa(pg, () => KD.S.status === 'WAIT' || KD.S.status === 'SUMMARY')) break;
      const t = await S(pg); if (t.status === 'SUMMARY') break;
      maalene.add(t.maal); await trykDyr(pg, t.maal); await ventPaa(pg, () => KD.S.status !== 'CORRECT');
    }
    await ventPaa(pg, () => KD.S.status === 'SUMMARY'); await pg.click('#igen'); await vent(40);
  }
  tjek('skovmus vises i opgaverne, krondyret ikke', await pg.evaluate(() => !KD.pulje('pattedyr').some(d => d.id === 'krondyr') && KD.pulje('pattedyr').some(d => d.id === 'skovmus') && !KD.pulje('alle_dyr').some(d => d.id === 'krondyr')));
  tjek('krondyret er ikke paa startskaermen', await pg.evaluate(() => ![...document.querySelectorAll('#startdyr img')].some(i => /krondyr/.test(i.src))));
  tjek('skovmus kan spoerges efter (har Isabella-lyd)', await pg.evaluate(() => KD.kanSpoerges(KD.dyr('skovmus'))));
  tjek('dyr uden Isabella-lyd spoerges der ikke efter', await pg.evaluate(() => { const g = KD.LYDFILER; KD.LYDFILER = Object.assign({}, g); delete KD.LYDFILER['voice/questions/find_skovmus.mp3']; const r = !KD.kanSpoerges(KD.dyr('skovmus')) && KD.kanSpoerges(KD.dyr('raev')); KD.LYDFILER = g; return r; }));
  tjek('mange maal i pattedyr', maalene.size >= 5, [...maalene].join(','));
  const bil = await pg.evaluate(async () => {
    const imgs = [...document.querySelectorAll('.valg .dyr img')];
    await Promise.all(imgs.map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; })));
    return imgs.map(i => ({ src: i.getAttribute('src'), ny: i.classList.contains('ny'), filter: getComputedStyle(i).filter, w: i.naturalWidth, fit: getComputedStyle(i).objectFit }));
  });
  tjek('nye tegninger hentes som WebP', bil.filter(x => x.ny).every(x => x.src.endsWith('.webp') && x.w > 0), JSON.stringify(bil.map(x => x.src)));
  tjek('nye tegninger faar ingen ekstra creme-kant', bil.filter(x => x.ny).every(x => (x.filter.match(/drop-shadow/g) || []).length === 1));
  tjek('billeder skaleres med contain', bil.every(x => x.fit === 'contain'));
  await pg.evaluate(() => { KD.S.status = 'WAIT'; }); await pg.click('#skift'); await vent(60);
  await pg.click('.dyr[data-dyr="skovmus"]'); await vent(200);
  const kort = await pg.evaluate(() => { const k = document.getElementById('kortbillede'); return { src: k.getAttribute('src'), w: k.naturalWidth, ny: k.className }; });
  tjek('Laer: skovmusens portraet vises', /skovmus_portraet\.webp$/.test(kort.src) && kort.w > 0 && kort.ny === 'ny', JSON.stringify(kort));
  await pg.click('#kortknap'); await vent(30);
  await pg.click('.dyr[data-dyr="fasan"]').catch(() => {});
  await pg.click('#hjemknap'); await vent(30);
  await pg.click('.diskette[data-disk="fugle"]'); await vent(30);
  await pg.evaluate(() => { KD.S.status = 'WAIT'; }); await pg.click('#skift'); await vent(60);
  await pg.click('.dyr[data-dyr="fasan"]'); await vent(200);
  const fasan = await pg.evaluate(() => { const k = document.getElementById('kortbillede'); return { src: k.getAttribute('src'), w: k.naturalWidth }; });
  tjek('referencearten fasan bruger stadig v0.1-billedet', /fasan_portraet\.png$/.test(fasan.src) && fasan.w > 0, JSON.stringify(fasan));
  tjek('v0.2-grafik: ingen fejl', pg.kons.length === 0, pg.kons.join(' | '));
  await pg.close();
  await b.close(); srv.close();
  console.log(`${ok} af ${ok + fejl} tjek groenne`);
  process.exit(fejl ? 1 : 0);
})();
