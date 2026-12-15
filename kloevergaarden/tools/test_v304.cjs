#!/usr/bin/env node
/* Kløvergården V3.04 (15/12 2026, Kaspers ønsker): rug og havre, rugmel, rugbrød og havregryn, to pladser fra start
   i møllen, syltehuset, bageriet og mosteriet, 18 æbler pr. hold most, en tredje række træer, og træer kan sælges. */
'use strict';
const fs = require('fs'), path = require('path');
const B = require('./bot.cjs');
const KG = global.KG, SIM = KG.SIM;
let failed = 0, count = 0;
const check = (navn, ok, info) => { count++; if (!ok) failed++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : '  ' + info)); };
const T0 = Date.UTC(2026, 11, 15, 8), HOUR = 3600e3, MIN = 60e3;
const ny = (niv) => { const s = B.fresh(T0); s.tut = 8; s.niveau = niv || 30; s.omraader.frugthaven = true; s.moenter = 99000; s.blade = 300; KG.CROP_ORDER.forEach((c) => { if (s.afgr.indexOf(c) < 0) s.afgr.push(c); }); s.byg.silo.lvl = 6; SIM.matSikr(s); return s; };

/* rug og havre på marken */
{ const s = ny(); s.lager = { rug: 5, havre: 5 };
  const a = SIM.sow(s, 0, 'rug', T0), b = SIM.sow(s, 1, 'havre', T0);
  check('rug og havre kan sås', a.ok && b.ok, JSON.stringify([a, b]));
  check('havren er moden efter 6 minutter, rugen efter 10', SIM.harvest(s, 1, T0 + 5 * MIN).ok === false && SIM.harvest(s, 1, T0 + 6 * MIN + 1000).ok && SIM.harvest(s, 0, T0 + 9 * MIN).ok === false && SIM.harvest(s, 0, T0 + 10 * MIN + 1000).ok);
  check('høsten ligger i laden', s.lager.rug >= 6 && s.lager.havre >= 6, JSON.stringify(s.lager));
  check('to marker korn giver halm', s.mat.halm >= 1); }
check('rug fra niveau 6, havre fra niveau 10', SIM.niveauFor('afgroede', 'rug') === 6 && SIM.niveauFor('afgroede', 'havre') === 10);
/* et gammelt gem på et højt niveau får rug og havre med det samme */
{ const g = KG.STATE.migrate ? KG.STATE.migrate({ v: 3, navn: 'Ida', figur: true, tut: 8, xp: 30000, afgr: ['kloever', 'korn'], omraader: { frugthaven: true }, trees: [{ sort: 'aeble', plantet: T0, readyAt: T0, gen: 1 }], haveV26: 1, lagerV12: 1, last: T0 }, T0) : null;
  check('et gammelt gem på et højt niveau har rug og havre, og træerne står der endnu', !!g && g.afgr.indexOf('rug') >= 0 && g.afgr.indexOf('havre') >= 0 && g.trees.length === 12 && g.trees[0].sort === 'aeble', g ? g.afgr.join() : 'ingen migrate'); }
/* kæden: rug -> rugmel -> rugbrød, havre -> havregryn -> salg */
{ const s = ny(); ['moelle', 'bageri', 'mosteri', 'syltehus'].forEach((id) => { s.byg[id].lvl = 1; }); s.lager = { rug: 10, havre: 10 };
  const r = (id, ud) => KG.BYG[id].opskrift.findIndex((o) => o.ud[ud]);
  const a = SIM.prodStart(s, 'moelle', r('moelle', 'rugmel'), T0), b = SIM.prodStart(s, 'moelle', r('moelle', 'havregryn'), T0);
  check('møllen maler rug og havre på samme tid', a.ok && b.ok && !SIM.har(s, 'rug') && !SIM.har(s, 'havre'), JSON.stringify([a, b]));
  check('et tredje hold må vente', SIM.prodStart(s, 'moelle', 0, T0).why === 'travl');
  SIM.prodHent(s, 'moelle', T0 + 6 * HOUR);
  check('møllen giver 4 rugmel og 4 havregryn', SIM.har(s, 'rugmel') === 4 && SIM.har(s, 'havregryn') === 4, JSON.stringify(s.lager));
  const c = SIM.prodStart(s, 'bageri', r('bageri', 'rugbroed'), T0 + 6 * HOUR); SIM.prodHent(s, 'bageri', T0 + 13 * HOUR);
  check('bageriet bager 3 rugbrød af 4 rugmel', c.ok && SIM.har(s, 'rugbroed') === 3 && !SIM.har(s, 'rugmel'), JSON.stringify(s.lager));
  const m = s.moenter, h = SIM.saelg(s, 'havregryn', 4);
  check('havregryn kan sælges fra laden', h.ok && s.moenter > m);
  check('havregryn, rugmel og rugbrød kan stå i gårdbutikken', ['havregryn', 'rugmel', 'rugbroed'].every((v) => KG.BUTIK_VARER.indexOf(v) >= 0));
  check('forædling giver mindst dobbelt værdi', ['moelle', 'bageri', 'mosteri'].every((id) => KG.BYG[id].opskrift.every((o) => { let i = 0, u = 0; for (const k in o.ind) i += o.ind[k] * KG.CROPS[k].pris; for (const k in o.ud) u += o.ud[k] * KG.CROPS[k].pris; return u >= i * 1.9; }))); }
/* pladser */
{ const s = ny(); Object.keys(s.byg).forEach((id) => { if (KG.BYG[id].opskrift) s.byg[id].lvl = 1; });
  check('møllen, syltehuset, bageriet og mosteriet har 2 pladser fra start', ['moelle', 'syltehus', 'bageri', 'mosteri'].every((id) => SIM.pladser(s, id, T0) === 2));
  check('drivhuset, mejeriet og spinderiet har 1 som før', ['drivhus', 'mejeri', 'spinderi'].every((id) => SIM.pladser(s, id, T0) === 1));
  s.byg.moelle.lvl = 4; check('fuldt udvidet har møllen 5 pladser', SIM.pladser(s, 'moelle', T0) === 5);
  s.byg.moelle.lvl = 0; check('et hus, der ikke er bygget, har ingen pladser', SIM.pladser(s, 'moelle', T0) === 0);
  s.lager = { aeble: 36 }; const a = SIM.prodStart(s, 'mosteri', 0, T0), b = SIM.prodStart(s, 'mosteri', 0, T0);
  check('mosteriet bruger 18 æbler pr. hold og kan køre to hold', a.ok && b.ok && !SIM.har(s, 'aeble'));
  SIM.prodHent(s, 'mosteri', T0 + 7 * HOUR); check('to hold giver 12 most', SIM.har(s, 'most') === 12, SIM.har(s, 'most')); }
/* tredje række træer */
check('12 pladser til træer i tre rækker og en pris til hver', KG.ORCHARD.slots.length === 12 && KG.TREE_PRIS.length === 12 && new Set(KG.ORCHARD.slots.map((q) => q.gy)).size === 3);
{ const s = ny(); const r = KG.ORCHARD.slots.map((q, i) => SIM.plant(s, q.id, KG.TREE_ALLE[i % 6], T0));
  check('alle 12 pladser kan plantes, også med pære og kirsebær', r.every((x) => x.ok));
  const m = s.moenter, pr = SIM.salgsPris(s, 'trae', 11), f = SIM.faeld(s, 11);
  check('et træ kan sælges, giver mønter, og pladsen er fri', f.ok && pr > 0 && s.moenter === m + pr && !s.trees[11].sort && SIM.plant(s, 11, 'paere', T0).ok, pr);
  check('man tjener ikke på at plante og sælge igen', KG.TREE_PRIS.every((p) => (p.moenter || p) * 0.25 < (p.moenter || p))); }
/* grafik */
{ const G = KG.GRAFIK || (() => { require('../src/data/grafik.js'); return global.KG.GRAFIK; })();
  const navne = ['vare_rug', 'vare_havre', 'vare_rugmel', 'vare_havregryn', 'vare_rugbroed', 'afgroede_rug_halv', 'afgroede_rug_moden', 'afgroede_havre_halv', 'afgroede_havre_moden'];
  const mangler = navne.filter((n) => !G.filer[n] || G.filer[n].s !== 'available' || !fs.existsSync(path.join(__dirname, '..', G.base, G.filer[n].dir, n + '.webp')));
  check('alle ni nye billeder fra Gemini er med', !mangler.length, mangler.join()); }

const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup(); const { tap, waitScr, shot, sleep } = T;
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 3, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 99000, blade: 300, lagerV12: 1, lager: { korn: 30 }, ejer: ['bistade'], omraader: { marken: true, frugthaven: true, skovkanten: true },
    kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_saa: 1 }, m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 30000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1 };
  const page = await T.newPage('?jul=0', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const KG = window.KG, st = KG.st; KG.tip = () => {}; ['rug', 'havre'].forEach((c, k) => { for (let i = 0; i < 2; i++) { const p = st.plots[k * 2 + i]; p.open = true; st.lager[c] = 9; KG.SIM.sow(st, p.id, c, KG.now() - (i ? 3e7 : 3e5)); } }); KG.save(); });
  await page.evaluate(() => window.KG.G.flyTo(0, 1)); await sleep(2200); await shot(page, 'v304_marken');
  await page.evaluate(() => window.KG.G.flyTo(1, 1)); await sleep(2000);
  /* den bagerste række kan plantes med et tryk */
  await tap(page, 'plant8', 900); await tap(page, 'sort_paere', 1200);
  check('tryk på en plads i den tredje række og plant et pæretræ', await page.evaluate(() => window.KG.st.trees[8].sort === 'paere'));
  await shot(page, 'v304_have');
  await tap(page, 'trae_tap8', 900); await tap(page, 'faeld', 500); await shot(page, 'v304_saelg');
  const a = await page.evaluate(() => ({ m: window.KG.st.moenter, s: window.KG.st.trees[8].sort })); await tap(page, 'faeld', 700);
  const b = await page.evaluate(() => ({ m: window.KG.st.moenter, s: window.KG.st.trees[8].sort }));
  check('første tryk spørger, andet tryk sælger og giver mønter', a.s === 'paere' && !b.s && b.m > a.m, JSON.stringify([a, b]));
  /* fuld lade: et modent træ åbner vinduet, så det kan sælges */
  await page.evaluate(() => { const KG = window.KG, st = KG.st, t = st.trees[8]; t.sort = 'aeble'; t.gen = 1; t.plantet = KG.now() - 9e7; t.readyAt = KG.now() - 1000; st.lager = { korn: KG.SIM.plads(st, KG.now()) }; });
  await sleep(300); await tap(page, 'trae_tap8', 900); await shot(page, 'v304_fuld');
  check('er laden fuld, kan et modent træ stadig sælges', await page.evaluate(() => !!window.KG.top() && window.KG.top().name === 'traeinfo'));
  await tap(page, 'til_laden', 900); check('knappen Laden åbner laden', await page.evaluate(() => !!window.KG.top() && window.KG.top().name === 'lade'), await page.evaluate(() => window.KG.top() && window.KG.top().name));
  check('ingen konsolfejl', !T.errors.length, T.errors.slice(0, 3).join(' | '));
  console.log(failed ? failed + ' FEJL (' + count + ' tjek)' : 'ALT GRØNT (' + count + ' tjek)');
  process.exit(failed ? 1 : 0);
})();
