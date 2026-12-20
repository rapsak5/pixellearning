#!/usr/bin/env node
/* Kløvergården V3.05 (15/12 2026, Kaspers ønsker): frugt og bær på hylderne i gårdbutikken, pæremost,
   kirsebærsyltetøj og stikkelsbærsyltetøj. Regler først, så skærmene i en rigtig browser. */
'use strict';
const fs = require('fs'), path = require('path');
const B = require('./bot.cjs');
const KG = global.KG, SIM = KG.SIM;
let failed = 0, count = 0;
const check = (navn, ok, info) => { count++; if (!ok) failed++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : '  ' + info)); };
const T0 = Date.UTC(2026, 11, 15, 8), HOUR = 3600e3;
const ny = (niv) => { const s = B.fresh(T0); s.tut = 8; s.niveau = niv || 30; s.omraader.frugthaven = true; s.moenter = 5000; s.blade = 50; ['gaardbutik', 'mosteri', 'syltehus'].forEach((id) => { s.byg[id].lvl = 1; }); return s; };
const r = (id, ud) => KG.BYG[id].opskrift.findIndex((o) => o.ud[ud]);

/* frugt og bær i gårdbutikken */
KG.BUTIK_FRUGT.forEach((k) => {
  const s = ny(); s.lager = {}; s.lager[k] = 30;
  const a = SIM.butikStil(s, 0, k, null, T0), T = SIM.butikTid(k) * 1000, p = SIM.butikPris(k, s);
  check(k + ': 20 på hylden, 10 tilbage i laden', a.ok && a.n === 20 && SIM.har(s, k) === 10, JSON.stringify(a));
  const b = SIM.butikView(s, T0 + T); check(k + ': den første kunde betaler ' + p + ' mønter', b.kasse === p && b.hylder[0].n === 19 && p > KG.CROPS[k].pris, JSON.stringify(b.hylder[0]));
  const c = SIM.butikView(s, T0 + 20 * T); check(k + ': hylden er tom, når alle 20 er solgt', c.kasse === 20 * p && !c.hylder[0].vare);
});
{ const s = ny(); s.lager = { aeble: 8, most: 9 };
  SIM.butikStil(s, 0, 'aeble', null, T0); s.lager.aeble = 50; const b = SIM.butikStil(s, 0, 'aeble', null, T0);
  check('hylden kan fyldes op til 20', b.ok && b.n === 12 && SIM.butikView(s, T0).hylder[0].n === 20);
  check('en fuld hylde siger nej', SIM.butikStil(s, 0, 'aeble', null, T0).why === 'fuld');
  check('en forkert vare siger nej', SIM.butikStil(s, 0, 'most', null, T0).why === 'optaget');
  check('most har stadig 5 på en hylde', SIM.butikStil(s, 1, 'most', null, T0).n === 5);
  const t = SIM.butikTom(s, 0, T0); check('frugten kan lægges tilbage', t.ok && t.n === 20 && SIM.har(s, 'aeble') === 58); }
check('frugt sælges hurtigere end de andre varer', KG.BUTIK_FRUGT.filter((k) => k !== 'jordbaer').every((k) => SIM.butikTid(k) < 240));
check('forædlede varer tjener mere pr. hylde end den billige frugt', ['most', 'paeremost', 'syltetoej_kirsebaer', 'syltetoej_stikkelsbaer', 'rugbroed'].every((v) => ['aeble', 'kirsebaer', 'ribs', 'solbaer', 'stikkelsbaer', 'hindbaer', 'paere'].every((f) => KG.CROPS[v].pris / SIM.butikTid(v) > KG.CROPS[f].pris / SIM.butikTid(f))));
check('ingen vare står to gange på listen', new Set(KG.BUTIK_VARER).size === KG.BUTIK_VARER.length);

/* de tre nye varer */
[['mosteri', 'paeremost', { paere: 18 }, 6], ['syltehus', 'syltetoej_kirsebaer', { kirsebaer: 12 }, 2], ['syltehus', 'syltetoej_stikkelsbaer', { stikkelsbaer: 12 }, 2]].forEach(([hus, ud, ind, n]) => {
  const s = ny(); s.lager = Object.assign({}, ind);
  const a = SIM.prodStart(s, hus, r(hus, ud), T0); SIM.prodHent(s, hus, T0 + 12 * HOUR);
  check(ud + ' bliver lavet af ' + JSON.stringify(ind), a.ok && SIM.har(s, ud) === n && !SIM.har(s, Object.keys(ind)[0]), JSON.stringify([a, s.lager]));
  check(ud + ' kan stå i gårdbutikken', SIM.butikStil(s, 0, ud, null, T0).ok);
  check(ud + ' giver mindst dobbelt så meget som frugten', n * KG.CROPS[ud].pris >= 2 * ind[Object.keys(ind)[0]] * KG.CROPS[Object.keys(ind)[0]].pris);
  check(ud + ' kan bestilles af kunderne', KG.BEST_KUNDER ? KG.BEST_KUNDER.some((k) => (k.varer || []).indexOf(ud) >= 0) : fs.readFileSync(path.join(__dirname, '../src/data/bestil.js'), 'utf8').indexOf("'" + ud + "'") > 0);
  check(ud + ' har et billede', fs.existsSync(path.join(__dirname, '../assets/grafik/goods/vare_' + ud + '.webp')));
});
{ const np = SIM.traeNiveau('paere'), s = ny(np - 1); s.lager = { paere: 40 };
  check('V3.08: pæremost kan laves før niveau ' + np + ', men kommer ikke på sedlerne uden pæretræ', SIM.prodStart(s, 'mosteri', r('mosteri', 'paeremost'), T0).ok && SIM.bestVarer(s).indexOf('paeremost') < 0); s.prod = {}; s.prodX = {}; s.lager.paere = 40;
  s.niveau = np; check('og åben på niveau ' + np, SIM.prodStart(s, 'mosteri', r('mosteri', 'paeremost'), T0).ok); }
check('de gamle opskrifter står, hvor de stod (gemte spil)', r('mosteri', 'most') === 0 && r('syltehus', 'syltetoej_jordbaer') === 0 && r('syltehus', 'ribsgele') === 3);

/* skærmene */
(async () => {
  const { setup } = require('./testlib.cjs'); const T = await setup(); const { tap, waitScr, sleep } = T;
  const now = Date.now(), dd = new Date(), dag = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 3, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 9000, blade: 30, lagerV12: 1, lager: {}, ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_saa: 1 }, m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 160000, dag: { sidst: dag, stribe: 1 }, haveV26: 1 };
  const page = await T.newPage('?jul=0', { save, vp: { width: 844, height: 390 } });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const st = KG.st; KG.tip = () => {}; ['gaardbutik', 'mosteri', 'syltehus'].forEach((b) => { st.byg[b].lvl = 1; }); KG.BUTIK_VARER.forEach((k) => { st.lager[k] = 37; }); KG.open(KG.LAG.gaardbutik()); });
  await sleep(1200); await tap(page, 'hylde0'); await sleep(500); await tap(page, 'butik_vare_aeble'); await sleep(500);
  check('tryk: æblerne står på hylden', await page.evaluate(() => KG.st.butik.hylder[0].vare === 'aeble' && KG.st.butik.hylder[0].n === 20));
  await tap(page, 'hylde1'); await sleep(400); await tap(page, 'butik_side_frem'); await sleep(400); await tap(page, 'butik_side_frem'); await sleep(400); await tap(page, 'butik_side_tilbage'); await sleep(400); await tap(page, 'butik_side_frem'); await sleep(400);
  await tap(page, 'butik_vare_paeremost'); await sleep(400);
  check('tryk: pæremost på sidste side kan vælges', await page.evaluate(() => KG.st.butik.hylder[1].vare === 'paeremost'));
  await page.evaluate(() => { KG.close(); KG.open(KG.LAG.byg('syltehus')); }); await sleep(1200);
  await tap(page, 'opskrift_frem'); await sleep(500); await tap(page, 'prod_start5'); await sleep(500);
  check('tryk: kirsebærsyltetøjet går i gang fra side 2', await page.evaluate(() => KG.SIM.slots(KG.st, 'syltehus', KG.now()).some((q) => q.ud && q.ud.syltetoej_kirsebaer)));
  check('ingen fejl i browseren', !T.errors.length, JSON.stringify(T.errors.slice(0, 3)));
  console.log(failed ? failed + ' FEJL af ' + count : 'ALT GRØNT (' + count + ' tjek)'); process.exit(failed ? 1 : 0);
})().catch((e) => { console.log('FEJL ' + e.stack); process.exit(1); });
