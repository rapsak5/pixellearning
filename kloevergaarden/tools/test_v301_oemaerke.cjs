#!/usr/bin/env node
/* Kløvergården V3.01 del F: Ø-mærket som langt mål.
   Del 1 kører uden browser (reglerne i src/sim/oemaerke.js). Del 2 kører i hovedløs Chrome (panelet, skiltet, kontrollanten).
   Kør:  PUPPETEER=/home/claude/node_env/node_modules/puppeteer-core node tools/test_v301_oemaerke.cjs
   KUN_SIM=1 springer browserdelen over. */
'use strict';
const { KG, SIM, fresh, T0 } = require('./bot.cjs');
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); return ok; };
const DAG = 864e5;

/* ---------- 1. reglerne ---------- */
{
  const st = fresh(T0);
  check('ny gård har st.oe og ingen mærke', st.oe && st.oe.maerke === 0 && st.oe.dage === 0, JSON.stringify(st.oe));
  check('KG.oeFaktor er 1 uden mærket', KG.oeFaktor(st) === 1);
  check('4 til 6 krav i en tabel', KG.OE_KRAV.length >= 4 && KG.OE_KRAV.length <= 6, KG.OE_KRAV.length);
  const v0 = SIM.oeView(st, T0);
  check('Ingen gift er opfyldt fra start, resten ikke', v0.ok === 1 && v0.krav[0].id === 'gift' && v0.krav[0].ok, JSON.stringify(v0.krav.map((k) => k.id + k.har)));

  /* sædskifte: en anden afgrøde end sidst tæller, samme afgrøde gør ikke */
  st.moenter = 99999; st.plots[0].last = 'korn';
  SIM.sow(st, 0, 'kloever', T0); check('kløver efter hvede tæller som sædskifte', st.oe.n.skifte === 1, st.oe.n.skifte);
  const r1 = SIM.harvest(st, 0, T0 + 3600e3); check('kløverhøst tæller', r1.ok && st.oe.n.kloever === 1, JSON.stringify({ ok: r1.ok, n: st.oe.n }));
  SIM.sow(st, 0, 'kloever', T0 + 3600e3); check('kløver efter kløver er ikke sædskifte', st.oe.n.skifte === 1, st.oe.n.skifte);
  st.plots[1].last = null; SIM.sow(st, 1, 'korn', T0); check('første såning på en ny mark er ikke sædskifte', st.oe.n.skifte === 1, st.oe.n.skifte);
  const tu = fresh(T0); tu.tut = 1; tu.plots[0].last = 'korn'; SIM.sow(tu, 0, 'kloever', T0); check('øvebanen tæller ikke med', tu.oe.n.skifte === 0);

  /* eget foder: kun når hele foderet kommer fra laden */
  st.dyr.hoens.n = 2; st.lager.korn = 10; st.res.korn = { saa: 0, foder: 10 };
  const f1 = SIM.feed(st, 'hoens', T0); check('foder fra laden tæller', f1.ok && st.oe.n.foder === 1, JSON.stringify({ f1, n: st.oe.n }));
  SIM.collect(st, 'hoens', T0 + 3600e3); st.lager = {}; st.res.korn = { saa: 0, foder: 0 };
  const f2 = SIM.feed(st, 'hoens', T0 + 3600e3); check('købt foder tæller ikke', f2.ok && st.oe.n.foder === 1, JSON.stringify({ f2, n: st.oe.n }));

  /* kompost */
  st.kompost = 2; st.plots[2].open = true; st.plots[2].soil = 0.3;
  check('kompost på en mark tæller', SIM.compost(st, 2).ok && st.oe.n.kompost === 1, st.oe.n.kompost);

  /* dyr på græs: slags dyr i foldene lige nu */
  st.dyr.faar.n = 1; check('to slags dyr er 2 af 3', SIM.oeKrav(st, 'graes').har === 2);
  st.dyr.koeer.n = 1; check('tre slags dyr klarer kravet', SIM.oeKrav(st, 'graes').ok);
}

/* ---------- 2. omlægningen over dage og kontrollanten ---------- */
{
  const st = fresh(T0); const o = st.oe;
  o.n = { skifte: 10, kloever: 6, foder: 8, kompost: 3 }; st.dyr.hoens.n = 1; st.dyr.faar.n = 1;
  let ev = SIM.oeTjek(st, T0);
  check('mangler ét krav: omlægningen er ikke i gang', !o.alle && o.dage === 0 && ev.some((e) => e.type === 'oe_krav' && e.id === 'skifte'), JSON.stringify(ev));
  st.dyr.koeer.n = 1; ev = SIM.oeTjek(st, T0 + 1000);
  check('alle krav: omlægningen går i gang (dag 1)', o.alle && o.dage === 1 && ev.some((e) => e.type === 'oe_alle'), JSON.stringify({ ev, o }));
  SIM.oeTjek(st, T0 + 5 * 3600e3); check('samme dag tæller kun én gang', o.dage === 1, o.dage);
  check('ingen mærke før omlægningen er færdig', !SIM.oeGiv(st, T0).ok && !o.maerke);
  /* et krav forsvinder (ræven tog hønsene): dagene står stille, men intet går tabt */
  st.dyr.hoens.n = 0; ev = SIM.oeTjek(st, T0 + DAG);
  check('mistet krav før mærket: dagen tæller ikke, intet nulstilles', o.dage === 1 && ev.some((e) => e.type === 'oe_mistet' && e.id === 'graes'), JSON.stringify({ ev, d: o.dage }));
  st.dyr.hoens.n = 1; ev = SIM.oeTjek(st, T0 + DAG + 1000);
  check('kravet er tilbage: dag 2', o.dage === 2 && ev.some((e) => e.type === 'oe_dag'), JSON.stringify(ev));
  ev = SIM.oeTjek(st, T0 + 3 * DAG);
  check('dag 3: kontrollanten må komme', o.dage === 3 && o.klar && ev.some((e) => e.type === 'oe_klar'), JSON.stringify({ ev, o }));
  check('oeView viser klar', SIM.oeView(st, T0 + 3 * DAG).klar);
  const xp0 = st.xp, g = SIM.oeGiv(st, T0 + 3 * DAG);
  check('kontrollanten giver mærket', g.ok && o.maerke > 0 && !o.klar && SIM.oeHar(st), JSON.stringify(g));
  check('mærket giver lidt erfaring', st.xp > xp0, st.xp - xp0);
  check('kun ét mærke', !SIM.oeGiv(st, T0 + 4 * DAG).ok);
  check('KG.oeFaktor er 1,2 med mærket', KG.oeFaktor(st) === 1.2, KG.oeFaktor(st));
  /* mister man et krav senere, beholder man mærket */
  st.dyr.koeer.n = 0; st.dyr.faar.n = 0; ev = SIM.oeTjek(st, T0 + 5 * DAG);
  check('mistet krav efter mærket: mærket bliver, Otto får en besked', SIM.oeHar(st) && KG.oeFaktor(st) === 1.2 && ev.some((e) => e.type === 'oe_mistet'), JSON.stringify(ev));
  check('ingen ny besked, før kravet er klaret igen', SIM.oeTjek(st, T0 + 5 * DAG + 1000).length === 0);

  /* gårdbutikken bruger faktoren */
  const b = fresh(T0); b.niveau = 10;
  const uden = SIM.butikPris('ost', b); b.oe.maerke = T0; const med = SIM.butikPris('ost', b);
  check('gårdbutikken: osten er 20 % dyrere med mærket', med === Math.round(KG.CROPS.ost.pris * 1.5 * 1.2) && uden === Math.round(KG.CROPS.ost.pris * 1.5), uden + ' ' + med);
  check('SIM.butikPris uden tilstand er som før', SIM.butikPris('ost') === uden);
  b.byg.gaardbutik = { lvl: 1, doneAt: 0 }; b.butik.hylder = [{ vare: 'ost', n: 1, next: T0 }];
  SIM.butikTjek(b, T0 + 1); check('kunderne betaler Ø-prisen i kassen', b.butik.kasse === med, b.butik.kasse);
}

/* ---------- 3. SIM.tick sender Ø-hændelserne med ---------- */
{
  const st = fresh(T0); st.oe.n = { skifte: 10, kloever: 6, foder: 8, kompost: 3 }; st.dyr.hoens.n = 1; st.dyr.faar.n = 1; st.dyr.koeer.n = 1;
  const ev = SIM.tick(st, T0 + 10 * DAG);
  check('SIM.tick giver oe_alle', ev.some((e) => e.type === 'oe_alle'), JSON.stringify(ev.map((e) => e.type)));
  check('SIM.tick tjekker kun hvert sekund', !SIM.tick(st, T0 + 10 * DAG + 10).some((e) => /^oe_/.test(e.type)));
}

/* ---------- 4. gem ---------- */
{
  const st = fresh(T0); st.oe.n.skifte = 7; st.oe.dage = 2; st.oe.alle = T0; st.oe.dag = '20261214'; st.oe.maerke = T0 + 5;
  const s2 = KG.STATE.migrate(JSON.parse(JSON.stringify(st)), T0);
  check('Ø-tilstanden gemmes og hentes', s2.oe.n.skifte === 7 && s2.oe.dage === 2 && s2.oe.maerke === T0 + 5 && s2.oe.dag === '20261214', JSON.stringify(s2.oe));
  const gl = JSON.parse(JSON.stringify(st)); delete gl.oe;
  const s3 = KG.STATE.migrate(gl, T0);
  check('gammelt gem uden Ø får standardværdier', s3.oe && s3.oe.maerke === 0 && s3.oe.n.skifte === 0, JSON.stringify(s3.oe));
  const rod = JSON.parse(JSON.stringify(st)); rod.oe = { n: { skifte: 'x', foder: -4 }, ok: { hack: 1, graes: 1 }, dage: 900, maerke: 'nej', dag: '<b>' };
  const s4 = KG.STATE.migrate(rod, T0);
  check('rodet gem renses', s4.oe.n.skifte === 0 && s4.oe.n.foder === 0 && !s4.oe.ok.hack && s4.oe.ok.graes === 1 && s4.oe.dage === 99 && s4.oe.maerke === 0 && s4.oe.dag === '', JSON.stringify(s4.oe));
}

/* ---------- 5. tekster: korte, danske og uden tankestreger ---------- */
{
  const tekster = [];
  KG.OE_KRAV.forEach((k) => tekster.push(k.navn, k.siger, k.fakta)); Object.values(KG.OE_TXT).forEach((t) => tekster.push(t));
  const fs = require('fs'), path = require('path');
  /* i kildekoden: kun kommentarer og tekststrenge (minus i regnestykker er i orden) */
  const filer = []; ['src/sim/oemaerke.js', 'src/screens/oemaerke.js'].forEach((f) => { const k = fs.readFileSync(path.join(__dirname, '..', f), 'utf8'); (k.match(/\/\*[\s\S]*?\*\/|\/\/[^\n]*|'(?:[^'\\\n]|\\.)*'/g) || []).forEach((m) => filer.push(m)); });
  check('ingen tankestreger i tekster, kommentarer og strenge', !tekster.concat(filer).some((t) => /[–—]| - /.test(t)), tekster.concat(filer).filter((t) => /[–—]| - /.test(t)).map((t) => t.slice(0, 60)).join(' | '));
  check('hvert krav har en kort replik og en fakta', KG.OE_KRAV.every((k) => k.siger.length < 140 && k.fakta.length < 160));
}

if (process.env.KUN_SIM) { console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)'); process.exit(fejl ? 1 : 0); }

/* ---------- 6. i browseren ---------- */
(async () => {
  const { setup } = require('./testlib.cjs');
  const B = await setup();
  const { tap, waitScr, waitLayer, G, shot, sleep } = B;
  const bc = (navn, ok, info) => { B.check(navn, ok, info == null ? '' : info); n++; if (!ok) fejl++; };
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lager: { korn: 30, ost: 5 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  for (const vp of [{ width: 844, height: 390 }, { width: 667, height: 375 }]) {
    const tag = vp.width + 'x' + vp.height;
    const page = await B.newPage('?jul=0', { save, vp });
    await tap(page, 'spil'); await waitScr(page, 'gaard'); await B.settle(page);
    await page.evaluate(() => { const KG = window.KG; window.KG_PLAGER = false; KG.tip = () => {}; KG.G.tips = []; KG.G.tipNu = null; KG.st.byg.gaardbutik.lvl = 1; KG.st.dyr.hoens.n = 2; KG.save(); });
    await page.evaluate(() => { const G = window.KG.G; G.flyTo(3, 1); }); await sleep(2400);
    bc(tag + ': Ø-skiltet hænger på laden og kan trykkes på', await G(page, "k.zones().includes('oe_skilt')"));
    bc(tag + ': en boble viser skiltet første gang', await G(page, "k.zones().includes('oe_boble')"));
    await shot(page, 'v301f_01_gaarden_' + tag);
    await tap(page, 'oe_skilt', 700);
    bc(tag + ': skiltet åbner panelet', await waitLayer(page, 'oemaerke'));
    bc(tag + ': seks krav med trykzoner', await G(page, "['gift','graes','skifte','kloever','foder','kompost'].every((id) => k.zones().includes('oe_krav_' + id))"));
    bc(tag + ': Vidste du-kortene om Ø-mærket ligger i kø', await G(page, "['oe_omlaeg','oe_kontrol','oe_farve'].every((id) => window.KG.cardQueue.includes(id))"));
    await sleep(500); await shot(page, 'v301f_02_panel_' + tag);
    await tap(page, 'oe_krav_graes', 300);
    bc(tag + ': tryk på et krav læser det op', /Dyr på græs/.test(await G(page, 'window.KG.lastSay || ""')), await G(page, 'window.KG.lastSay'));
    /* næsten færdig: alle krav, tre dage gået. Kontrollanten kommer */
    await page.evaluate(() => { const KG = window.KG, st = KG.st, o = st.oe; o.n = { skifte: 10, kloever: 6, foder: 8, kompost: 3 }; st.dyr.faar.n = 1; st.dyr.koeer.n = 1; o.alle = Date.now() - 3 * 864e5; o.dage = 2; o.dag = '19990101'; });
    await sleep(1600);
    bc(tag + ': kontrollanten er klar', await G(page, 'st.oe.klar === 1'), JSON.stringify(await G(page, 'st.oe')));
    await sleep(400); await shot(page, 'v301f_03_panel_klar_' + tag);
    bc(tag + ': knappen til kontrollanten', await G(page, "k.zones().includes('oe_kontrol')"));
    await tap(page, 'oe_kontrol', 400);
    bc(tag + ': kontrollantens besøg åbner', await waitLayer(page, 'oe_besoeg'));
    await sleep(2600); await shot(page, 'v301f_04_besoeg_tjek_' + tag);
    bc(tag + ': kontrollanten er tegnet i kode', await G(page, "!!window.KG.spriteSize('kontrollant', {})"));
    bc(tag + ': Tak-knappen kommer til sidst', await B.waitFor(page, "k.zones().includes('oe_tak')", 20000)); await sleep(300); await shot(page, 'v301f_05_besoeg_maerke_' + tag);
    await tap(page, 'oe_tak', 600);
    bc(tag + ': Tak giver Ø-mærket', await G(page, 'st.oe.maerke > 0 && window.KG.oeFaktor(st) === 1.2'));
    bc(tag + ': scenen lukker', await G(page, '!window.KG.top()'));
    await sleep(800); await shot(page, 'v301f_06_gaarden_maerke_' + tag);
    bc(tag + ': ingen boble mere, skiltet er der stadig', await G(page, "k.zones().includes('oe_skilt') && !k.zones().includes('oe_boble')"));
    /* gårdbutikken */
    await page.evaluate(() => { window.KG.open(window.KG.LAG.gaardbutik()); }); await sleep(600);
    bc(tag + ': gårdbutikken har en Ø-knap', await G(page, "k.zones().includes('butik_oe')"));
    await shot(page, 'v301f_07_gaardbutik_' + tag);
    await tap(page, 'butik_oe', 600);
    bc(tag + ': Ø-knappen åbner panelet med mærket', await waitLayer(page, 'oemaerke') && await G(page, "k.zones().includes('oe_butik_info')"));
    await shot(page, 'v301f_08_panel_maerke_' + tag);
    await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); });
    /* Vidste du: kortet med det røde mærke */
    const kort = await page.evaluate(() => { const KG = window.KG, c = KG.cards().find((x) => x.id === 'oe_farve'); KG.open(KG.LAG.kort(c)); return !!c; });
    await sleep(700); bc(tag + ': Vidste du-kortet om mærkets farve kan vises', kort); await shot(page, 'v301f_09_vidste_' + tag);
    await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); });
    await page.close();
  }
  bc('ingen fejl i konsollen', B.errors.length === 0, B.errors.slice(0, 5).join(' | '));
  await B.finish();
  console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)');
  process.exit(fejl ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
