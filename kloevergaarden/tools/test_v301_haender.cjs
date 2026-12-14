#!/usr/bin/env node
/* Kløvergården V3.01, del E: ingen tab, man ikke kan rette, og fyldopgaver med hænderne.
   Del 1 (uden browser): ræven skræmmer dyrene, rotterne spiser højst nogle få stykker, et sygt træ dør ikke,
   intet sker, mens man er væk, lugning, snegle, sneglesplagen, insekthotellet og gem.
   Del 2 (browser): ukrudt og snegle ses på markerne og kan trykkes, hotellets boble og panel. Skærmbilleder.
   Kør:  PUPPETEER=/home/claude/node_env/node_modules/puppeteer-core node tools/test_v301_haender.cjs */
const B = require('./bot.cjs');
const { KG, SIM, fresh, T0 } = B;
let fejl = 0, antal = 0;
const check = (navn, ok, info) => { antal++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); };
const H = 3600e3;
const tankestreg = (s) => /[–—]| - /.test(s);

/* ---------- del 1: reglerne ---------- */
function gaard(extra) {
  const s = fresh(T0); s.niveau = 6; s.moenter = 5000; s.blade = 5; s.omraader.skovkanten = true;
  s.plots.forEach((p, i) => { if (i < 8) p.open = true; });
  for (let i = 0; i < 6; i++) { const p = s.plots[i]; p.crop = i < 3 ? 'kaal' : 'kartoffel'; p.sort = KG.SORTER[p.crop][0].id; p.sownAt = T0; p.readyAt = T0 + 3 * H; }
  s.dyr.hoens.n = 4; s.dyr.loebeaender.n = 0;
  return Object.assign(s, extra || {});
}
const gaa = (s, fra, sek, dt, filter) => { let t = fra, ev = []; for (let i = 0; i < sek / dt; i++) { t += dt * 1000; ev = ev.concat(SIM.tick(s, t)); } return { t, ev }; };

/* ræven */
{
  const s = gaard(); s.ejer = s.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0);
  SIM.raevNu(s, 1, 'hoens'); s.dyr.hoens.fedAt = T0; s.dyr.hoens.readyAt = T0 + 600000;
  const ev = SIM.raevTick(s, T0, 2000);
  check('ræven skræmmer høns i stedet for at tage dem', ev.length === 1 && ev[0].type === 'raev_skraemt' && s.dyr.hoens.n === 4);
  check('de skræmte høns gemmer sig og kan ikke fodres', SIM.raevGemt(s, 'hoens', T0 + 5000) && SIM.feed(s, 'hoens', T0 + 5000).why === 'gemt');
  check('det, der var på vej, er først klart efter runden', s.dyr.hoens.readyAt >= T0 + 600000 + KG.RAEV_R.gem * 1000 - 1);
  SIM.raevTick(s, T0 + KG.RAEV_R.gem * 1000 + 3000, 1000);
  check('efter en runde er hønsene fremme igen, og ingen er væk', !SIM.raevGemt(s, 'hoens', T0 + KG.RAEV_R.gem * 1000 + 3000) && s.dyr.hoens.n === 4 && !s.dyr.hoens.gemtTil);
  const a = gaard(); a.dyr.loebeaender.n = 3; a.ejer = a.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0);
  SIM.raevNu(a, 1, 'loebeaender'); const ea = SIM.raevTick(a, T0, 2000);
  check('ræven skræmmer også løbeænderne, og ingen forsvinder', ea[0].type === 'raev_skraemt' && a.dyr.loebeaender.n === 3 && SIM.raevGemt(a, 'loebeaender', T0 + 2000));
  check('uret stillet tilbage gør ikke dyrene gemt i længere end en runde', !SIM.raevGemt(a, 'loebeaender', T0 - 10 * H));
}
/* rotter og mus */
{
  const s = gaard(); s.lager = { korn: 100, mel: 60, kartoffel: 30 }; s.res.kartoffel = { saa: 0, foder: 10 };
  const tot0 = 190, tab = SIM.rotterSpiser(s, 3), ialt = Object.keys(tab).reduce((a, k) => a + tab[k], 0);
  check('rotterne spiser højst nogle få stykker, aldrig en andel', ialt <= 4 && ialt >= 1 && Object.keys(tab).length === 1, JSON.stringify(tab));
  const tot1 = Object.keys(s.lager).reduce((a, k) => a + s.lager[k], 0);
  check('resten af lageret er urørt', tot0 - tot1 === ialt, tot0 + ' ' + tot1);
  const l = gaard(); l.lager = { korn: 1 }; SIM.rotterSpiser(l, 3);
  check('er der kun ét stk. tilbage, spiser de højst det', (l.lager.korn || 0) === 0 && Object.keys(l.lager).length === 0);
}
/* sygt træ */
{
  const s = gaard(); s.trees[0].sort = 'aeble'; s.trees[0].gen = 3; s.trees[0].syg = true; s.trees[0].readyAt = T0 + H; s.trees[0].plantet = T0;
  const n = T0 + 5 * H, v = SIM.treeView(s, s.trees[0], n);
  check('et sygt træ dør ikke, selv om æblerne er modne', !SIM.treeTjek(s, 0, n) && !v.doed && v.ready && v.syg && !s.trees[0].doed);
  const y = SIM.pickYield(s, s.trees[0]), r = SIM.pick(s, 0, n);
  check('et sygt træ giver halv høst, og man kan plukke det', r.ok && y === Math.max(1, Math.round(KG.TREES.aeble.udbytte * SIM.pollination(s) * SIM.alder(s.trees[0]) * KG.REGLER.kraeft.hoest * (SIM.aebleFaktor ? SIM.aebleFaktor(s, s.last) : 1))), y);
  check('træet er stadig sygt, til det beskæres, og kan beskæres', s.trees[0].syg && SIM.beskaer(s, 0, n + 1).ok && !s.trees[0].syg);
  const u = gaard(); u.trees[1].sort = 'aeble'; u.trees[1].gen = KG.REGLER.alderTrae.doed - 1; u.trees[1].readyAt = T0; u.trees[1].plantet = T0 - H;
  SIM.pick(u, 1, T0 + 1000);
  check('et træ, der er blevet gammelt, går stadig ud (v0.34)', u.trees[1].doed && u.trees[1].udtjent);
}
/* intet sker, mens man er væk */
{
  const s = gaard(); s.plageNext = 1; s.vejrNext = 1; s.raevNext = 1; s.haender.tU = 1; s.haender.tS = 1;
  KG.PLAGER_FRA = KG.VEJR_FRA = KG.RAEV_FRA = KG.HAENDER_FRA = false;
  s.last = T0;
  const ev = SIM.tick(s, T0 + 10 * 60000);   // en pause på 10 minutter
  const typer = ev.map((e) => e.type).join(',');
  check('efter 10 minutters pause er der ingen plage, intet vejr, ingen ræv og intet ukrudt', !/plage|vejr_varsel|raev_kommer|ukrudt_kommer|snegl_kommer/.test(typer) && !s.plage && !s.vejr && !s.raev && !s.haender.ukrudt.length, typer);
  /* og mens man spiller, kommer de med varsel */
  const r = gaa(s, T0 + 10 * 60000, 120, 1);
  check('mens man spiller, kommer der noget (ukrudt, plage, vejr eller ræv)', r.ev.length > 0 || s.plage || s.vejr || s.raev || s.haender.ukrudt.length, r.ev.map((e) => e.type).join());
  KG.PLAGER_FRA = KG.VEJR_FRA = KG.RAEV_FRA = KG.HAENDER_FRA = true;
  /* en plage i gang venter, mens man er væk */
  const p = gaard(); p.plage = { id: 'skimmel', left: 600000, tot: 900000, maal: [{ k: 'p', i: 3 }, { k: 'p', i: 4 }], fix: [], sikret: false, styrke: 1, tryk: {} }; p.last = T0;
  const e2 = SIM.tick(p, T0 + 30 * 60000);
  check('en plage, der er i gang, venter, mens man er væk, og intet er tabt', p.plage && p.plage.left === 600000 && !e2.some((e) => e.type === 'plage_tabt') && !p.plots[3].plage);
  /* vejr: varslet, og man har tid til at gøre noget */
  const w = gaard(); w.last = T0; SIM.vejrNu(w, 'frost', 0, 180);
  const e3 = SIM.tick(w, T0 + 30 * 60000);
  check('et varslet vejr rammer ikke, mens man er væk', w.vejr.fase === 'varsel' && !e3.some((e) => e.type === 'vejr_rammer'));
  const v0 = KG.VEJR_R;
  check('vejret varsles altid mindst 2,5 minut før det rammer', v0.varsel[0] >= 150);
  /* bladlus kommer heller ikke, når man har været væk */
  const l = gaard(); l.plots[0].lusAt = T0 + 1000; l.last = T0; SIM.tick(l, T0 + 10 * 60000);
  check('bladlus kommer ikke, mens man er væk', !l.plots[0].sick);
}

/* lugning */
{
  const s = gaard(); KG.HAENDER_FRA = false; s.haender.tU = 1; s.haender.tS = 1;
  let t = T0; const e = [];
  for (let i = 0; i < 400 && !s.haender.ukrudt.length; i++) { t += 1000; SIM.tick(s, t); }
  KG.HAENDER_FRA = true;
  check('ukrudt kommer på en voksende mark, mens man spiller', s.haender.ukrudt.length === 1 && s.plots[s.haender.ukrudt[0].p].crop && t < s.plots[s.haender.ukrudt[0].p].readyAt);
  const u = s.haender.ukrudt[0], k0 = s.kompost, m0 = s.moenter, r = SIM.lug(s, u.p, t);
  check('lugning giver 1 gødning på kompostbunken', r.ok && s.kompost === Math.min(KG.REGLER.kompostMax, k0 + 1) && s.haender.ukrudt.length === 0, JSON.stringify(r));
  const m = []; for (let i = 0; i < 5; i++) { s.haender.ukrudt.push({ p: i, art: i % 2, x: 0.4, y: 0.4 }); const q = SIM.lug(s, i, t); m.push(q.moenter); }
  check('hver tredje gang giver lugning 5 mønter', m.join() === '0,5,0,0,5' || m.join() === '5,0,0,5,0' || m.filter((x) => x === 5).length === 2, m.join());
  const w = gaard(); w.haender.ukrudt.push({ p: 0, art: 0, x: 0.5, y: 0.5 }); w.plots[0].readyAt = T0 - 1; SIM.tick(w, T0 + 1000);
  check('ukrudt forsvinder uden straf, når marken er klar', !w.haender.ukrudt.length);
  const x = gaard(); x.haender.ukrudt.push({ p: 0, art: 0, x: 0.5, y: 0.5 }); const h0 = SIM.yieldOf(x, x.plots[0], T0 + 4 * H); x.plots[0].readyAt = T0 + H; SIM.tick(x, T0 + 2 * H);
  check('ukrudt, man ikke luger, koster ingenting i høsten', SIM.yieldOf(x, x.plots[0], T0 + 4 * H) === h0);
  const f = gaard(); f.niveau = 1; f.last = T0; KG.HAENDER_FRA = false; f.haender.tU = 1; SIM.tick(f, T0 + 1000);
  const g = gaard(); g.tut = 3; g.last = T0; g.haender.tU = 1; SIM.tick(g, T0 + 1000); KG.HAENDER_FRA = true;
  check('ingen ukrudt på niveau 1 eller i øvebanen', !f.haender.ukrudt.length && !g.haender.ukrudt.length);
  /* aldrig mere end tre ad gangen */
  const q = gaard(); KG.HAENDER_FRA = false; let tt = T0; for (let i = 0; i < 3000; i++) { tt += 1000; q.plots.forEach((p) => { if (p.crop) p.readyAt = tt + 3 * H; }); SIM.tick(q, tt); } KG.HAENDER_FRA = true;
  check('højst tre ukrudtsplanter på én gang', q.haender.ukrudt.length <= KG.HAENDER_R.ukrudtMax && q.haender.ukrudt.length >= 1, q.haender.ukrudt.length);
}
/* snegle */
{
  const s = gaard(); KG.HAENDER_FRA = false; s.haender.tS = 1; s.haender.tU = 1e9;
  let t = T0; for (let i = 0; i < 600 && !s.haender.snegle.length; i++) { t += 1000; SIM.tick(s, t); }
  KG.HAENDER_FRA = true;
  const sn = s.haender.snegle[0];
  check('en snegl kommer kun på kål eller salat', sn && ['kaal', 'salat'].indexOf(s.plots[sn.p].crop) >= 0 && !sn.plage);
  const m0 = s.moenter, b = SIM.samlSnegl(s, sn.p, t);
  check('uden løbeænder kommer sneglen i en spand (lille gevinst)', b.ok && b.til === 'spand' && s.moenter === m0 + KG.HAENDER_R.snegleGevinst.spand && s.haender.spand === 1);
  const a = gaard(); a.dyr.loebeaender.n = 2; a.haender.snegle.push({ p: 0, x: 0.5, y: 0.5, plage: 0 }); const m1 = a.moenter, c = SIM.samlSnegl(a, 0, T0);
  check('med løbeænder får de sneglen', c.til === 'ander' && a.moenter === m1 + KG.HAENDER_R.snegleGevinst.ander);
  check('der er ingen sneglestraf: en snegl, man lader være, forsvinder med høsten', (() => { const q = gaard(); q.haender.snegle.push({ p: 0, x: 0.5, y: 0.5, plage: 0 }); q.plots[0].crop = null; SIM.tick(q, T0 + 1000); return !q.haender.snegle.length; })());
}
/* sneglesplagen: byg oven på den */
{
  const s = gaard(); s.last = T0; s.plageNext = 1; s.dyr.loebeaender.n = 0;
  const order = KG.PLAGE_ORDER; KG.PLAGE_ORDER = ['snegle']; KG.PLAGER_FRA = false;
  s.niveau = 6; let t = T0; for (let i = 0; i < 30 && !s.plage; i++) { t += 1000; SIM.tick(s, t); }
  KG.PLAGE_ORDER = order; KG.PLAGER_FRA = true;
  check('sneglesplagen starter', s.plage && s.plage.id === 'snegle', JSON.stringify(s.plage && s.plage.id));
  t += 1000; SIM.tick(s, t);
  const maal = s.plage.maal.filter((m) => m.k === 'p').map((m) => m.i), pr = KG.HAENDER_R.sneglePlage;
  check('de ramte marker får deres snegle, der kan samles (byg ovenpå plagen)', maal.length >= 1 && maal.every((i) => SIM.snegleVed(s, i).filter((x) => x.plage).length === pr), maal.join());
  check('løbende snegle laves ikke oveni plagens', s.haender.snegle.every((x) => x.plage));
  const i0 = maal[0]; for (let k = 0; k < pr; k++) SIM.samlSnegl(s, i0, t);
  check('når sneglene på en mark er samlet, er marken klaret', s.plage.fix.indexOf('p' + i0) >= 0 && !SIM.plageRamt(s, 'p', i0));
  maal.slice(1).forEach((i) => { for (let k = 0; k < pr; k++) SIM.samlSnegl(s, i, t); });
  const b0 = s.blade; const ev = SIM.tick(s, t + 1000);
  check('når alle ramte marker er samlet, er plagen klaret og giver kløverblade', !s.plage && ev.some((e) => e.type === 'plage_loest') && s.blade === b0 + KG.PLAGE_R.belonning, s.blade - b0);
  check('der bliver ikke ved at komme snegle bagefter', s.haender.snegle.filter((x) => x.plage).length === 0 && !s.haender.plage);
}
/* insekthotellet */
{
  const s = gaard(); s.ejer.push('hotel'); s.ved.hotel = T0;
  check('hotellet er ikke fuldt lige efter købet', !SIM.hotelFuldt(s, T0 + 60000) && SIM.hotelTjek(s, T0 + 60000).why === 'ikke_fuldt');
  const n = T0 + KG.HAENDER_R.hotelFoerste * 1000 + 1000;
  check('en time efter er det fuldt af gæster', SIM.hotelFuldt(s, n));
  const b0 = s.blade, r = SIM.hotelTjek(s, n);
  check('et tryk viser gæsterne (bier og mariehøns) og giver et kløverblad', r.ok && r.gaester.indexOf('bi') >= 0 && r.gaester.indexOf('mariehoene') >= 0 && r.gaester.length === 3 && r.gaester[2] === 'guldoeje' && s.blade === b0 + 1);
  check('højst et kløverblad om dagen', !SIM.hotelFuldt(s, n + 23 * H) && !SIM.hotelTjek(s, n + 23 * H).ok && SIM.hotelFuldt(s, n + 24 * H + 1000));
  check('uret stillet tilbage giver ikke ekstra kløverblade', !SIM.hotelFuldt(s, n - 5 * H));
  const u = gaard(); check('uden hotel er der ingenting at tjekke', !SIM.hotelFuldt(u, T0 + 100 * H));
  check('alle hotelgæster har fakta uden tankestreger', Object.keys(KG.HOTEL_GAESTER).every((id) => KG.HOTEL_GAESTER[id].fakta && !tankestreg(KG.HOTEL_GAESTER[id].fakta + KG.HOTEL_GAESTER[id].navn)));
}
/* gem og gamle gem */
{
  const s = gaard(); s.haender.ukrudt.push({ p: 1, art: 1, x: 0.3, y: 0.6 }); s.haender.snegle.push({ p: 0, x: 0.4, y: 0.4, plage: 0 }); s.haender.lugget = 4; s.haender.hotel = T0 + 5; s.dyr.hoens.gemtTil = T0 + 99000;
  const o = KG.STATE.migrate(JSON.parse(JSON.stringify(s)));
  check('ukrudt, snegle, tællere og skræmte dyr gemmes og hentes igen', o && o.haender.ukrudt.length === 1 && o.haender.ukrudt[0].art === 1 && o.haender.snegle.length === 1 && o.haender.lugget === 4 && o.haender.hotel === T0 + 5 && o.dyr.hoens.gemtTil === T0 + 99000);
  const g = JSON.parse(JSON.stringify(s)); delete g.haender; delete g.dyr.hoens.gemtTil;
  const og = KG.STATE.migrate(g);
  check('et gammelt gem uden hænder får standardværdier', og && og.haender && og.haender.ukrudt.length === 0 && og.haender.snegle.length === 0 && og.dyr.hoens.gemtTil === 0);
  const bad = JSON.parse(JSON.stringify(s)); bad.haender.ukrudt = [{ p: 9999, art: 0 }, 'x', null]; bad.haender.snegle = 'ups';
  const ob = KG.STATE.migrate(bad);
  check('ugyldige ukrudtsposter i et gem bliver sorteret fra', ob && ob.haender.ukrudt.length === 0 && ob.haender.snegle.length === 0);
}
/* tekster */
{
  const alle = [].concat(Object.values(KG.HAENDER_TXT), Object.values(KG.RAEV_TXT), [KG.PLAGER.snegle.siger, KG.PLAGER.snegle.red, KG.PLAGER.snegle.fakta, KG.PLAGER.rotter.tabt, KG.PLAGER.mider.tabt]);
  check('alle nye tekster er uden tankestreger', alle.every((x) => !tankestreg(x)), alle.filter(tankestreg).join(' | '));
  check('ingen tekst lover, at dyr forsvinder eller træer dør af sygdom', !/tager hønsene|tog hønsene|dør\b/.test(Object.values(KG.RAEV_TXT).join(' ') + KG.PLAGER.rotter.tabt));
}
/* robotten: hvor lang er den længste pause uden noget at lave? */
{
  const s = gaard(); s.haender.tU = null; s.haender.tS = null; KG.HAENDER_FRA = false;
  let t = T0, sidst = T0, maks = 0, spawns = 0; const ti = [];
  for (let i = 0; i < 1800; i++) {
    t += 1000; s.plots.forEach((p) => { if (p.crop) p.readyAt = t + 3 * H; });
    const ev = SIM.tick(s, t).filter((e) => e.type === 'ukrudt_kommer' || e.type === 'snegl_kommer');
    if (ev.length) { maks = Math.max(maks, (t - sidst) / 1000); sidst = t; spawns += ev.length; }
    /* robotten luger og samler med det samme */
    s.haender.ukrudt.slice().forEach((u) => SIM.lug(s, u.p, t)); s.haender.snegle.slice().forEach((q) => SIM.samlSnegl(s, q.p, t));
  }
  KG.HAENDER_FRA = true;
  check('der kommer en ny hånd-opgave ofte nok (længste pause under 3 minutter, 30 min spil)', spawns >= 10 && maks < 180, 'opgaver ' + spawns + ', længste pause ' + maks + ' sek.');
}

/* ---------- del 2: browser ---------- */
(async () => {
  const { setup } = require('./testlib.cjs');
  const T = await setup();
  const { check: bc, tap, waitScr, waitLayer, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const gl = B.fresh(now);
  Object.assign(gl, { navn: 'Ida', gaard: 'Solgården', figur: true, moenter: 9000, blade: 30, tut: 8, niveau: 8, xp: 60000, last: now, dag: { sidst: dagKey, stribe: 1 }, sete: { guide_lade: 1, guide_vaerk: 1 } });
  gl.omraader.frugthaven = true; gl.omraader.skovkanten = true; gl.dyr.hoens.n = 4; gl.dyr.loebeaender.n = 2; gl.ejer.push('hotel', 'kompost');
  gl.ved.hotel = now - 5 * 3600e3;
  const page = await T.newPage('?jul=0&grafik=1#haender', { save: gl });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG_PLAGER = false; window.KG_VEJR = false; window.KG_RAEV = false; window.KG.G.tips = []; window.KG.G.tipNu = null; });
  await page.evaluate(() => {
    const KG = window.KG, st = KG.st, n = KG.now();
    st.plots.forEach((p, i) => { if (i < 6) p.open = true; });
    st.plots.forEach((p, i) => { if (i < 6) { p.crop = i < 3 ? 'kaal' : 'kartoffel'; p.sort = KG.SORTER[p.crop][0].id; p.sownAt = n; p.readyAt = n + 3 * 3600e3; p.lusAt = 0; } });
    st.haender.ukrudt = [{ p: 3, art: 0, x: 0.45, y: 0.5 }, { p: 4, art: 1, x: 0.5, y: 0.5 }];
    st.haender.snegle = [{ p: 0, x: 0.5, y: 0.5, plage: 0 }];
    st.stat.lugget = 0;
    KG.G.flyTo(KG.G.LIST ? KG.G.LIST.indexOf('marken') : 0, 1);
  });
  await sleep(1800); await T.settle(page);
  await shot(page, 'v301e_01_ukrudt_og_snegl');
  const z = await G(page, 'k.zones()');
  bc('ukrudt og snegl kan trykkes på markerne', z.includes('ukrudt_3') && z.includes('ukrudt_4') && z.includes('snegl_0'), z.filter((x) => /ukrudt|snegl/.test(x)).join());
  const k0 = await G(page, 'st.kompost');
  bc('tryk på ukrudtet lugger det', (await tap(page, 'ukrudt_3', 500)) && await G(page, 'st.haender.ukrudt.length === 1 && st.haender.lugget === 1'));
  bc('ukrudtet giver gødning på kompostbunken', await G(page, `st.kompost > ${k0}`));
  await sleep(250); await shot(page, 'v301e_02_luget');
  const mm = await G(page, 'st.moenter');
  bc('tryk på sneglen samler den, og løbeænderne får den', (await tap(page, 'snegl_0', 500)) && await G(page, `st.haender.snegle.length === 0 && st.moenter === ${mm} + ${4}`));
  await shot(page, 'v301e_03_snegl_samlet');
  /* hotellet */
  await page.evaluate(() => { const G = window.KG.G; G.flyTo(G.LIST ? G.LIST.indexOf('skovkanten') : 2, 1); });
  await page.evaluate(() => { const KG = window.KG, G = KG.G; G.setIso('skovkanten'); const c = KG.ISO.iso(KG.WOODS.hotel[0], KG.WOODS.hotel[1]); G.flyToScreen(c[0], c[1] - 100, 1); });
  await sleep(1800); await T.settle(page); await shot(page, 'v301e_04_hotel_boble');
  bc('hotellet har en boble, når det er fuldt', (await G(page, 'k.zones()')).includes('hotel_gaester'));
  const b0 = await G(page, 'st.blade');
  bc('tryk på bobler åbner panelet med gæsterne', (await tap(page, 'hotel_gaester', 600)) && await waitLayer(page, 'hotel'));
  await sleep(500); await shot(page, 'v301e_05_hotel_gaester');
  bc('der er givet et kløverblad', await G(page, `st.blade === ${b0} + 1 || st.blade > ${b0}`));
  await tap(page, 'luk', 400);
  bc('bobler er væk bagefter (højst en gang om dagen)', !(await G(page, 'k.zones()')).includes('hotel_gaester'));
  /* ræven skræmmer dyrene: de gemmer sig */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; st.ejer = st.ejer.filter((x) => KG.HUNDE.indexOf(x) < 0); KG.SIM.raevNu(st, 1, 'hoens'); st.dyr.hoens.fedAt = 0; KG.SIM.raevTick(st, KG.now(), 2000); });
  await sleep(900); await T.settle(page); await shot(page, 'v301e_06_hoens_gemmer_sig');
  bc('de skræmte høns står som gemt, og ingen er væk', await G(page, 'st.dyr.hoens.n === 4 && window.KG.SIM.raevGemt(st, "hoens", window.KG.now())'));
  /* 667x375 */
  await page.setViewport({ width: 667, height: 375, deviceScaleFactor: 2, hasTouch: true, isMobile: true }); await sleep(900);
  await page.evaluate(() => { const KG = window.KG; KG.G.flyTo(KG.G.LIST ? KG.G.LIST.indexOf('marken') : 0, 1); KG.SIM.haenderNu(KG.st, KG.now()); }); await sleep(1800); await shot(page, 'v301e_07_667_marken');
  bc('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  const alt = fejl + r.failed, tot = antal + r.count;
  console.log(alt ? `\n${alt} FEJL (${tot} tjek)` : `\nALT GRØNT (${tot} tjek)`);
  process.exit(alt ? 1 : 0);
})();
