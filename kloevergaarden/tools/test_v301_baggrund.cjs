/* Kløvergården V3.01 del H (forslag 21): tiden efter baggrunden.
   Når fanen har været skjult, eller telefonen har sovet, skal spillet regne tiden rigtigt ud fra tidsstempler,
   og intet må gå tabt imens. Del 1 kører uden browser, del 2 i Chrome (visibilitychange og gem).
   Kør: node tools/test_v301_baggrund.cjs   (UDEN_BROWSER=1 springer del 2 over) */
'use strict';
const B = require('./bot.cjs');
const { KG, SIM, fresh, T0 } = B;
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || !info ? '' : ' ' + info)); };
const HMS = 3600e3;

/* en gård med alt i gang: marker, et træ, en busk, høns, et hus, gårdbutikken, et naturprojekt og grøntkassen */
function gaard() {
  const s = fresh(T0); s.niveau = 12; s.xp = SIM.xpFor(12); s.moenter = 50000; s.blade = 50; s.last = T0; s.mat = { halm: 20, kvas: 20, sten: 20, trae: 20 };
  s.omraader.skovkanten = true; s.afgr = KG.CROP_ORDER.slice(); s.plots.forEach((p, i) => { p.open = i < 8; });
  SIM.sow(s, 0, 'kartoffel', T0); SIM.sow(s, 1, 'loeg', T0); SIM.sow(s, 2, 'kaal', T0); SIM.sow(s, 3, 'salat', T0);
  s.trees[0].sort = 'aeble'; s.trees[0].plantet = T0 - 9 * HMS; s.trees[0].readyAt = T0 + HMS; s.trees[0].gen = 1;
  SIM.plantBusk(s, 0, 'ribs', T0);
  s.dyr.hoens.n = 2; s.lager = { korn: 40, mel: 10, broed: 5, maelk: 10 }; SIM.feed(s, 'hoens', T0);
  s.byg.moelle.lvl = 1; SIM.prodStart(s, 'moelle', 0, T0);
  s.byg.gaardbutik.lvl = 1; SIM.butikStil(s, 0, 'broed', 5, T0);
  SIM.naturStart(s, 'kvasbunke', T0);
  SIM.gkTjek(s, T0);
  return s;
}
const tael = (s, t) => JSON.stringify({ lager: s.lager, kasse: SIM.butikView(s, t).kasse, moenter: s.moenter, plots: s.plots.slice(0, 4).map((p) => [p.crop, p.readyAt]), prod: s.prod.moelle.readyAt, natur: s.natur.kvasbunke.lvl, gk: s.gk && s.gk.rum && s.gk.rum.length, hoens: s.dyr.hoens.readyAt });

console.log('--- del 1: tidsstempler (uden browser) ---');
{
  KG.PLAGER_FRA = KG.VEJR_FRA = KG.RAEV_FRA = KG.HAENDER_FRA = true;
  /* A spiller hele tiden (et tick i sekundet), B lukker telefonen og kommer igen efter 4 timer */
  const a = gaard(), b = gaard(), slut = T0 + 4 * HMS;
  for (let t = T0 + 1000; t <= slut; t += 1000) SIM.tick(a, t);
  SIM.tick(b, slut);
  check('4 timer i baggrunden giver det samme som 4 timer med spillet åbent', tael(a, slut) === tael(b, slut), tael(a, slut) + ' | ' + tael(b, slut));
  check('marker, huset og naturprojektet er færdige efter 4 timer', SIM.plotView(b, b.plots[0], slut).ready && SIM.plotView(b, b.plots[2], slut).ready && SIM.prodView(b, 'moelle', slut).state === 'faerdig' && b.natur.kvasbunke.lvl === 1);
  check('gårdbutikken har solgt, mens man var væk, og pengene ligger i kassen', SIM.butikView(b, slut).kasse > 0 && b.butik.kasse === a.butik.kasse, b.butik.kasse);
  check('høsten kan hentes bagefter, og intet er tabt', SIM.harvest(b, 0, slut).ok && SIM.prodHent(b, 'moelle', slut).ok && SIM.har(b, 'mel') === 14);

  /* en hel nat (14 timer): højst 8 timers vækst tæller, men alt, der tager under 8 timer, er klar */
  const c = gaard(), nat = T0 + 14 * HMS; const ev = SIM.tick(c, nat);
  check('efter en nat er alle marker klar (intet tager over 6 timer)', c.plots.slice(0, 4).every((p) => SIM.plotView(c, p, nat).ready) && ev.some((e) => e.type === 'vaek'));
  check('efter en nat er æbletræet, busken og hønsene klar', nat >= c.trees[0].readyAt && nat >= c.buske[0].readyAt && SIM.flokView(c, 'hoens', nat).state === 'klar');
  check('efter en nat er huset færdigt', SIM.prodView(c, 'moelle', nat).state === 'faerdig');
  const l0 = JSON.stringify(c.lager);
  check('lageret er det samme efter natten (rotter og plager kommer ikke, mens man er væk)', l0 === JSON.stringify(gaard().lager));

  /* plager, vejr og ræv venter, mens man er væk */
  KG.PLAGER_FRA = KG.VEJR_FRA = KG.RAEV_FRA = KG.HAENDER_FRA = false;
  const p = gaard(); p.plageNext = 1000; p.vejrNext = 1000; p.raevNext = 1000;
  const evp = SIM.tick(p, T0 + 5 * HMS);
  check('intet vejr, ingen plage og ingen ræv starter i et tick efter 5 timer væk', !evp.some((e) => /plage_start|vejr_varsel|raev_kommer/.test(e.type)) && !p.plage && !p.vejr && !p.raev, JSON.stringify(evp.map((e) => e.type)));
  const q = gaard(); SIM.tick(q, T0 + 1000); q.plage = null; q.plageNext = 5000; SIM.tick(q, T0 + 2000);
  const vent = q.plageNext; SIM.tick(q, T0 + 2 * HMS);
  check('plagens ur står stille, mens man er væk', q.plageNext === vent, vent + ' ' + q.plageNext);
  KG.PLAGER_FRA = KG.VEJR_FRA = KG.RAEV_FRA = KG.HAENDER_FRA = true;

  /* uret går baglæns (telefonens ur stillet): intet går tabt */
  const u = gaard(); const r0 = u.plots[0].readyAt - T0; SIM.tick(u, T0 - HMS);
  check('uret stillet en time tilbage: marken skal stadig vokse lige så længe', u.plots[0].readyAt - (T0 - HMS) === r0 && u.prod.moelle.readyAt - (T0 - HMS) === KG.BYG.moelle.opskrift[0].tid * 1000);

  /* tidsstempler i gemmet: et gem fra i går hentes og regnes frem */
  const g = gaard(); const json = JSON.stringify(g), m = KG.STATE.migrate(JSON.parse(json), T0 + 20 * HMS);
  SIM.tick(m, T0 + 20 * HMS);
  check('et gem hentet 20 timer senere: marker og hus er klar, og lageret er helt', SIM.plotView(m, m.plots[1], T0 + 20 * HMS).ready && SIM.prodView(m, 'moelle', T0 + 20 * HMS).state === 'faerdig' && m.lager.korn === g.lager.korn);
}

/* ---------- del 2: i Chrome ---------- */
(async () => {
  if (process.env.UDEN_BROWSER) { slut(); return; }
  console.log('--- del 2: fanen skjult og synlig igen (Chrome) ---');
  const { setup } = require('./testlib.cjs');
  const T = await setup();
  const { tap, waitScr, G, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const gl = fresh(now);
  Object.assign(gl, { navn: 'Ida', gaard: 'Solgården', figur: true, moenter: 9000, blade: 30, tut: 8, niveau: 8, xp: SIM.xpFor(8), last: now, dag: { sidst: dagKey, stribe: 1 }, sete: { guide_lade: 1, guide_vaerk: 1 } });
  gl.omraader.frugthaven = true; gl.omraader.skovkanten = true; gl.byg.moelle.lvl = 1; gl.lager = { korn: 30 };
  const page = await T.newPage('?jul=0', { save: gl });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const KG = window.KG, st = KG.st, n = KG.now(); KG.tip = () => {};
    st.plots[0].open = true; st.plots[0].crop = 'kartoffel'; st.plots[0].sort = 'nyekartofler'; st.plots[0].sownAt = n; st.plots[0].readyAt = n + 30 * 60e3; st.plots[0].lusAt = 0;
    KG.SIM.prodStart(st, 'moelle', 0, n); window.__ev = []; const f0 = KG.say; KG.say = (t) => { window.__ev.push(t); return f0(t); }; });
  const skjul = (h) => page.evaluate((x) => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => x }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (x ? 'hidden' : 'visible') }); document.dispatchEvent(new Event('visibilitychange')); }, h);
  await page.evaluate(() => localStorage.removeItem('kloevergaarden_v1'));
  await skjul(true); await sleep(200);
  check('fanen skjules: spillet gemmer med det samme', await G(page, "!!localStorage.getItem('kloevergaarden_v1') && JSON.parse(localStorage.getItem('kloevergaarden_v1')).plots[0].crop === 'kartoffel'"));
  /* telefonen sover i 4 timer: uret springer frem, men der kommer ingen billedrammer */
  await page.evaluate(() => { window.KG.manual = true; window.KG.skip(4 * 3600e3); });
  await skjul(false); await page.evaluate(() => { window.KG.manual = false; }); await sleep(600);
  check('synlig igen: marken er klar', await G(page, 'window.KG.SIM.plotView(st, st.plots[0], window.KG.now()).ready'));
  check('synlig igen: møllen er færdig og kan hentes', await G(page, "window.KG.SIM.prodView(st, 'moelle', window.KG.now()).state === 'faerdig'"));
  check('tiden er talt med tidsstempler: st.last følger uret', await G(page, 'Math.abs(st.last - window.KG.now()) < 5000'));
  const h = await page.evaluate(() => { const KG = window.KG; const r = KG.SIM.harvest(KG.st, 0, KG.now()); const p = KG.SIM.prodHent(KG.st, 'moelle', KG.now()); return { r: r.ok, p: p.ok, mel: KG.st.lager.mel }; });
  check('høsten og melet kan hentes bagefter, intet er tabt', h.r && h.p && h.mel === 4, JSON.stringify(h));
  /* genindlæsning efter en lang pause: gemmet regnes frem fra tidsstemplet */
  await page.evaluate(() => { const KG = window.KG, st = KG.st, n = KG.now(); st.plots[0].crop = 'loeg'; st.plots[0].sort = 'guleloeg'; st.plots[0].sownAt = n; st.plots[0].readyAt = n + 2 * 3600e3; KG.save(); });
  const gem = await page.evaluate(() => { const o = JSON.parse(localStorage.getItem('kloevergaarden_v1')), d = o.last - Date.now() + 3 * 3600e3; o.last -= d; o.plots[0].sownAt -= d; o.plots[0].readyAt -= d; return JSON.stringify(o); });   // uret blev spolet 4 timer frem ovenfor
  const p2 = await T.newPage('?jul=0', { save: gem });
  await tap(p2, 'spil'); await waitScr(p2, 'gaard'); await T.settle(p2);
  check('et gem fra for 3 timer siden: løgene er klar, når man kommer ind', await G(p2, 'window.KG.SIM.plotView(st, st.plots[0], window.KG.now()).ready'));
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  await T.finish();
  slut();
})();
function slut() { console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)'); process.exit(fejl ? 1 : 0); }
