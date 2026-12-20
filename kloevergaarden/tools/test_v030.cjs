#!/usr/bin/env node
/* Kløvergården v0.29: gårdkat mod rotter og mus i laden, ræven og gårdhunden, pynt for kløverblade.
   Tjekker: rotteplagen afværges med kat, ræven jages med hund, ræven tager dyr uden hund, tryk på ræven virker,
   pynt købes for kløverblade og gemmes, og et gem fra v0.28 indlæses. Afhænger ikke af dagens dato (?jul=0).
   Tager skærmbilleder.
   Kør:  NODE_PATH=... node tools/test_v030.cjs */
const { setup } = require('./testlib.cjs');
const B = require('./bot.cjs');
(async () => {
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  /* et gem, som v0.28 skrev det: uden farve, ræv og de nye tællere */
  const gl = B.fresh(now);
  ['farve', 'raev', 'raevNext', 'haender'].forEach((k) => delete gl[k]); ['raeve', 'raeveJaget', 'raevTog', 'raevSkraemt', 'lugget', 'sneglSamlet', 'hotelTjek'].forEach((k) => delete gl.stat[k]);
  Object.assign(gl, { navn: 'Ida', gaard: 'Solgården', figur: true, moenter: 99000, blade: 200, tut: 8, xp: 60000, last: now, dag: { sidst: dagKey, stribe: 1 }, sete: { guide_lade: 1, guide_vaerk: 1 } });
  gl.lager = { korn: 30, mel: 8, kartoffel: 12 }; gl.res.kartoffel = { saa: 0, foder: 6 };
  gl.dyr.hoens.n = 4; gl.dyr.loebeaender.n = 3; gl.omraader.frugthaven = true;
  const page = await T.newPage('?jul=0&grafik=1', { save: gl });
  check('gem fra v0.28 indlæses', await G(page, "!!st && st.navn === 'Ida' && st.blade === 200 && st.dyr.hoens.n === 4"));
  check('version 3.0x', await G(page, "/^3\\.(0[5-9]|1[0-9])$/.test(window.KG.VERSION)"));
  check('gamle gem får farve og ræv sat til standard', await G(page, "st.farve && st.farve.hus === '' && st.farve.lade === '' && st.raev === null"));
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG_VEJR = false; window.KG_RAEV = false; window.KG.G.tips = []; window.KG.G.tipNu = null; });

  /* ---------- rotter og mus i laden ---------- */
  const rot = await page.evaluate(() => {
    const KG = window.KG, SIM = KG.SIM, st = KG.st, order = KG.PLAGE_ORDER, n = Date.now(), r = {};
    KG.PLAGE_ORDER = ['rotter']; st.plage = null; st.plageSidst = ''; st.plageNext = 1;
    window.KG_PLAGER = undefined; const b0 = st.blade, korn0 = st.lager.korn;
    /* uden kat: plagen kommer, og løber uret ud, spiser rotterne af lageret */
    let ev = SIM.plageTick(st, n, 1000); r.start = ev.map((e) => e.type + ':' + e.id).join(',');
    r.maalLade = !!(st.plage && st.plage.maal.some((m) => m.k === 'l'));
    st.plage.left = 500; ev = SIM.plageTick(st, n + 1000, 1000);
    r.tabt = ev.map((e) => e.type).join(','); r.korn = [korn0, st.lager.korn]; r.ialt = Object.keys(ev[0].tab || {}).reduce((a, k) => a + ev[0].tab[k], 0); r.res = SIM.res(st, 'kartoffel').foder <= (st.lager.kartoffel || 0);
    /* med kat: plagen bliver afværget med det samme (1 kløverblad) */
    SIM.buy(st, 'kat'); st.plageSidst = ''; st.plageNext = 1; const b1 = st.blade;
    ev = SIM.plageTick(st, n + 2000, 1000); r.afv = ev.map((e) => e.type).join(','); r.blad = st.blade - b1; r.ingen = !st.plage;
    KG.PLAGE_ORDER = order; window.KG_PLAGER = false; void b0;
    return r;
  });
  check('rotteplagen kommer, når der ingen kat er, og rammer laden', rot.start === 'plage_start:rotter' && rot.maalLade, rot.start);
  check('uden kat spiser rotterne højst nogle få stykker af én vare (V3.01)', rot.tabt === 'plage_tabt' && rot.korn[1] < rot.korn[0] && rot.korn[0] - rot.korn[1] <= 4 && rot.ialt <= 4, JSON.stringify(rot.korn) + ' ' + rot.ialt);
  check('det gemte foder er aldrig mere, end der ligger', rot.res);
  check('med gårdkat bliver rotteplagen afværget (1 kløverblad)', rot.afv === 'plage_afvaerget' && rot.blad === 1 && rot.ingen, rot.afv + ' ' + rot.blad);
  /* plagen i gang, og katten købes gennem panelet */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; st.ejer = st.ejer.filter((x) => x !== 'kat'); const o = KG.PLAGE_ORDER; KG.PLAGE_ORDER = ['rotter']; st.plageSidst = ''; st.plageNext = 1; window.KG_PLAGER = undefined; KG.SIM.plageTick(st, Date.now(), 1000); KG.PLAGE_ORDER = o; window.KG_PLAGER = false; KG.G.flyTo(KG.G.LIST ? KG.G.LIST.indexOf('gaarden') : 3, 1); });
  await sleep(1800); await shot(page, 'v029_01_rotter_laden');
  await page.evaluate(() => window.KG.open(window.KG.LAG.plage())); await sleep(700); await shot(page, 'v029_02_rotter_panel');
  check('plagepanelet har en Køb-knap til katten', await tap(page, 'plage_kur', 700));
  check('knappen åbner butikken med katten valgt', await G(page, "window.KG.top() && window.KG.top().name === 'butik' && window.KG.top().pick === 'kat'"));
  await shot(page, 'v029_03_butik_kat');
  const blade0 = await G(page, 'st.blade');
  await tap(page, 'koeb', 600);
  check('gårdkatten er købt for mønter', await G(page, "window.KG.SIM.harKat(st) && st.ejer.includes('kat')"));
  await tap(page, 'luk', 400); await sleep(500);
  check('plagen er klaret, når katten er der (2 kløverblade)', await G(page, `!st.plage && st.blade >= ${blade0} + 2`), String(await G(page, 'st.blade - ' + blade0)));
  await page.evaluate(() => { window.KG.G.tips = []; window.KG.G.tipNu = null; }); await sleep(600); await shot(page, 'v029_04_kat_ved_laden');
  await page.evaluate(() => window.KG.open(window.KG.LAG.lade())); await sleep(700); await shot(page, 'v029_05_kat_i_laden');
  check('katten kan ses i laden', await G(page, "k.zones().includes('lade_kat')"));
  await tap(page, 'luk', 400);

  /* ---------- ræven ---------- */
  const uden = await page.evaluate(() => {
    const KG = window.KG, SIM = KG.SIM, st = KG.st, n = Date.now(); st.ejer = st.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0);
    const e = SIM.raevNu(st, 1, 'hoens'); const h0 = st.dyr.hoens.n, fed = st.dyr.hoens.readyAt = n + 600000;
    const ev = SIM.raevTick(st, n, 2000), f = st.dyr.hoens, v = SIM.flokView(st, 'hoens', n + 1000);
    const gemt = SIM.raevGemt(st, 'hoens', n + 1000), feed = SIM.feed(st, 'hoens', n + 1000);
    const efter = SIM.raevTick(st, n + KG.RAEV_R.gem * 1000 + 5000, 1000);
    return { e: e && e.type, ev: ev.map((x) => x.type + ':' + x.n).join(','), h: [h0, st.dyr.hoens.n], raev: st.raev, gemt, vgemt: !!v.gemt, feed: feed.why, laegger: f.readyAt >= fed + KG.RAEV_R.gem * 1000, frem: efter.map((x) => x.type).join(','), efterGemt: SIM.raevGemt(st, 'hoens', n + KG.RAEV_R.gem * 1000 + 5000) };
  });
  check('ræven kommer uden hund', uden.e === 'raev_kommer', String(uden.e));
  check('V3.01: uden hund skræmmer ræven dyrene, når uret er nede, og intet dyr forsvinder', uden.ev === 'raev_skraemt:4' && uden.h[1] === uden.h[0] && uden.raev === null, uden.ev + ' ' + JSON.stringify(uden.h));
  check('V3.01: de skræmte høns gemmer sig, kan ikke fodres og giver intet i én runde', uden.gemt && uden.vgemt && uden.feed === 'gemt' && uden.laegger, JSON.stringify(uden));
  check('V3.01: efter en runde kommer dyrene frem igen', uden.frem === 'raev_frem' && !uden.efterGemt, uden.frem);
  check('dyrene kan købes igen', await page.evaluate(() => { const KG = window.KG, st = KG.st; let ok = true; while (st.dyr.hoens.n < 4) ok = ok && KG.SIM.buyDyr(st, 'hoens').ok; return ok && st.dyr.hoens.n === 4; }));
  const vent = await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, st = KG.st; SIM.raevNu(st, 30, 'hoens'); const l0 = st.raev.left; SIM.raevTick(st, Date.now(), 5 * 60000); return st.raev && st.raev.left === l0; });
  check('ræven venter, mens man er væk fra gården', vent);
  check('ræven kommer ikke på niveau 1 eller i øvebanen', await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, s = JSON.parse(JSON.stringify(KG.st)); s.raev = null; s.niveau = 1; s.raevNext = 1; const a = SIM.raevTick(s, Date.now(), 1000).length; s.niveau = 5; s.tut = 3; const b = SIM.raevTick(s, Date.now(), 1000).length; return a === 0 && b === 0; }));
  check('ræven venter, mens en plage er i gang', await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, s = JSON.parse(JSON.stringify(KG.st)); s.raev = null; s.niveau = 5; s.raevNext = 1; s.plage = { id: 'mider', left: 1e5, tot: 1e5, maal: [], fix: [], tryk: {} }; window.KG_RAEV = undefined; const a = SIM.raevTick(s, Date.now(), 1000).length; window.KG_RAEV = false; return a === 0 && s.raevNext === 1 - 0; }));
  /* tryk på ræven: på høje niveauer skal der flere tryk til */
  await page.evaluate(() => { const KG = window.KG, G = KG.G; KG.SIM.raevNu(KG.st, 75, 'hoens'); G.flyTo(G.LIST ? G.LIST.indexOf('skovkanten') : 2, 1); });
  await sleep(1800); await T.settle(page); await shot(page, 'v029_06_raeven_kommer');
  const b2 = await G(page, 'st.blade'), behov = await G(page, 'st.raev ? st.raev.behov : 0');
  check('ræven kan trykkes på', behov > 0 && await tap(page, 'raev_boble', 400), 'behov ' + behov);
  if (behov > 1) check('første tryk: der mangler flere', await G(page, '!!st.raev && st.raev.tryk === 1'));
  for (let i = 1; i < behov; i++) await tap(page, 'raev_boble', 300);
  await sleep(300); await shot(page, 'v029_07_raeven_loeber');
  check('trykkene jager ræven væk (1 kløverblad), og ingen dyr er taget', await G(page, `!st.raev && st.blade === ${b2} + 1 && st.dyr.hoens.n === 4`), String(await G(page, 'st.dyr.hoens.n')));
  /* med gårdhund */
  const hund = await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, st = KG.st; SIM.buy(st, 'hund'); const b = st.blade, h = st.dyr.hoens.n; const e = SIM.raevNu(st, 60, 'hoens'); return { e: e && e.type, blad: st.blade - b, h: st.dyr.hoens.n === h, raev: st.raev }; });
  check('med gårdhund jager hunden ræven væk med det samme (1 kløverblad)', hund.e === 'raev_afvaerget' && hund.blad === 1 && hund.h && hund.raev === null, JSON.stringify(hund));
  check('købes hunden, mens ræven er på vej, jager den ræven væk', await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, st = KG.st; const own = st.ejer.slice(); st.ejer = st.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0); SIM.raevNu(st, 60, 'hoens'); st.ejer = own; const ev = SIM.raevTick(st, Date.now(), 1000); return ev.length === 1 && ev[0].type === 'raev_afvaerget' && !st.raev; }));
  await page.evaluate(() => { window.KG.G.raevFlugt = { t0: window.KG.time, dur: 30, maal: 'hoens', hund: true }; }); await sleep(900); await shot(page, 'v029_08_hunden_jager');
  await page.evaluate(() => { window.KG.G.raevFlugt = null; }); await sleep(400); await shot(page, 'v029_09_hunden_vagt');
  /* banner */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; const own = st.ejer.slice(); st.ejer = st.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0); KG.SIM.raevNu(st, 75, 'loebeaender'); st.ejer = own.filter((x) => KG.HUNDE.indexOf(x) < 0); const G = KG.G; G.flyTo(G.LIST ? G.LIST.indexOf('marken') : 0, 1); });
  await sleep(1800); await shot(page, 'v029_10_raev_loebeaender');
  check('banneret viser ræven', await G(page, "k.zones().includes('raev_banner')"));
  for (let i = 0; i < 3 && await G(page, '!!st.raev'); i++) await tap(page, 'raev_boble', 300);
  check('ræven ved løbeænderne jages også med tryk', await G(page, '!st.raev'));

  /* ---------- pynt for kløverblade ---------- */
  await page.evaluate(() => { window.KG.G.tips = []; window.KG.G.tipNu = null; window.KG.open(window.KG.LAG.butik()); }); await sleep(600);
  await tap(page, 'fane_pynt', 500); await shot(page, 'v029_11_pynt_side1');
  check('pynten har flere sider', await G(page, "k.zones().includes('side_frem')"));
  await tap(page, 'side_frem', 400); await shot(page, 'v029_12_pynt_side2');
  const bl = await G(page, 'st.blade'), mo = await G(page, 'st.moenter');
  await tap(page, 'vare_lade_blaa', 300); await tap(page, 'koeb', 600);
  check('blå lade købes for 8 kløverblade og ingen mønter', await G(page, `st.ejer.includes('lade_blaa') && st.blade === ${bl} - 8 && st.moenter === ${mo}`));
  check('laden bliver malet med det samme', await G(page, "st.farve.lade === 'lade_blaa'"));
  /* resten af den nye pynt: gå siderne igennem og køb det, der står der */
  const side = (n) => page.evaluate((n) => { window.KG.top().side = n; }, n);
  const zoner = () => page.evaluate(() => window.__kg.zones());
  for (let sd = 0; sd < 3; sd++) {
    await side(sd); await sleep(250);
    for (const id of ['hus_gul', 'stakit', 'rosenbue', 'kat_sort', 'hund_plet', 'hundehus', 'kat_graa', 'hund_sort']) if ((await zoner()).includes('vare_' + id) && !(await G(page, `st.ejer.includes('${id}')`))) { await tap(page, 'vare_' + id, 250); await tap(page, 'koeb', 400); }
    if (sd === 2) await shot(page, 'v029_13_pynt_side3');
  }
  check('stakit, rosenbue, katte, hunde og hundehus er købt', await G(page, "['stakit','rosenbue','kat_sort','hund_plet','hundehus','kat_graa','hund_sort','hus_gul'].every((x) => st.ejer.includes(x))"), await G(page, 'st.ejer.join(",")'));
  check('den gamle pynt koster stadig mønter', await G(page, "window.KG.ITEM.krukker.pris.moenter === 300 && !window.KG.ITEM.krukker.pris.blade"));
  /* skift farven tilbage og frem */
  await side(1); await sleep(250); await tap(page, 'vare_lade_blaa', 300);
  check('en farve, man har på, kan tages af', await tap(page, 'mal', 300) && await G(page, "st.farve.lade === ''"));
  await tap(page, 'mal', 300);
  check('og males på igen', await G(page, "st.farve.lade === 'lade_blaa'"));
  await tap(page, 'luk', 400);
  await page.evaluate(() => { window.KG.save(); });
  const gemt = await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('kloevergaarden_v1')); const m = window.KG.STATE.migrate(s, Date.now()); return { farve: m.farve, pynt: ['stakit', 'kat_sort', 'lade_blaa'].every((x) => m.ejer.includes(x)) }; });
  check('pynten og farverne er gemt og indlæses igen', gemt.pynt && gemt.farve.lade === 'lade_blaa' && gemt.farve.hus === 'hus_gul', JSON.stringify(gemt));
  check('en farve, man ikke ejer, indlæses ikke', await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('kloevergaarden_v1')); s.ejer = s.ejer.filter((x) => x !== 'lade_blaa'); return window.KG.STATE.migrate(s, Date.now()).farve.lade === ''; }));
  await page.evaluate(() => { const G = window.KG.G; G.flyTo(G.LIST ? G.LIST.indexOf('gaarden') : 3, 1); }); await sleep(2200); await shot(page, 'v029_14_gaarden_pyntet');
  check('stuehuset og laden males om (pixels skiftet)', await page.evaluate(() => { const c = document.createElement('canvas'); c.width = c.height = 4; const g = c.getContext('2d'); g.fillStyle = '#d4363c'; g.fillRect(0, 0, 4, 4); const n = window.KG.omfarv(g, 4, 4, 'lade_blaa'); const d = g.getImageData(0, 0, 1, 1).data; return n === 16 && d[2] > d[0]; }));
  await page.evaluate(() => { const G = window.KG.G; G.flyTo(G.LIST ? G.LIST.indexOf('skovkanten') : 2, 1); }); await sleep(1800); await shot(page, 'v029_15_skovkanten_hund');
  /* v0.29b: honning fra bistadet med biavlerdragten, og honningkager i bageriet */
  const hon = await page.evaluate(() => { const KG = window.KG, SIM = KG.SIM, st = KG.st, n = Date.now();
    st.ejer = st.ejer.filter((x) => x !== 'biavler'); if (!st.ejer.includes('bistade')) st.ejer.push('bistade'); st.ved.honning = n - 3 * KG.HONNING.hver * 1000; const h0 = st.lager.honning || 0;
    const a = SIM.tagHonning(st, n); st.ejer.push('biavler'); const b = SIM.tagHonning(st, n); const c = SIM.tagHonning(st, n);
    const op = KG.BYG.bageri.opskrift.find((o) => o.ud.honningkage);
    return { a: a.why, b: b.ok && b.n === 6 && (st.lager.honning || 0) + (b.moenter ? b.moenter / KG.CROPS.honning.pris : 0) === h0 + 6, c: c.why, op: !!(op && op.ind.honning && op.ind.smoer && op.ind.maelk && op.ind.mel), dyr: KG.CROPS.honningkage.pris > KG.CROPS.broed.pris }; });
  check('honning kræver biavlerdragten', hon.a === 'dragt', hon.a);
  check('med dragten giver tre portioner 6 honning i laden, og så er bistadet tomt', hon.b && hon.c === 'ingen', JSON.stringify(hon));
  check('bageriet laver honningkager af mel, honning, smør og mælk, og de er dyrere end brød', hon.op && hon.dyr);
  /* Vidste du og tid i replikker */
  check('tre nye Vidste du-kort om kat, hund og ræv', await G(page, "['kat_rotter','raev_middag','vagt_raev'].every((id) => window.KG.CARDS.some((c) => c.id === id))"));
  check('tider siges i minutter og sekunder', await G(page, "window.KG.sigTid(45) === '45 sekunder' && window.KG.sigTid(60) === 'et minut' && window.KG.sigTid(90) === '2 minutter' && window.KG.sigTid(7 * 3600 + 25 * 60) === '7 timer og 25 minutter'"), await G(page, '[45,60,90].map(window.KG.sigTid).join(" | ")'));
  check('ingen tankestreger i de nye tekster', await G(page, "[].concat(Object.values(window.KG.RAEV_TXT), Object.values(window.KG.PLAGER.rotter).filter((x) => typeof x === 'string'), window.KG.PYNT.map((i) => i.tekst + i.siger), ['kat','hund'].map((id) => window.KG.ITEM[id].tekst + window.KG.ITEM[id].siger)).every((t) => !/[–—]| - /.test(t))"));
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
