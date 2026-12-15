#!/usr/bin/env node
/* Kløvergården V3.03 (14/12 2026, Kaspers ønsker fra telefonen):
   færre sten, sjældnere plager og vejr, billigere huse, udvidelser og dyr, ting der kun koster materialer,
   alle træer og buske kan fældes eller graves op, drivhuset er flyttet væk fra markerne, dyrene går rundt i folden,
   og filerne har ?v= og ?b=, så telefonen ikke blander gamle og nye filer. */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const B = require('./bot.cjs');
const KG = global.KG, SIM = KG.SIM;
let failed = 0, count = 0;
const check = (navn, ok, info) => { count++; if (!ok) failed++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : '  ' + info)); };
const T0 = Date.UTC(2026, 11, 14, 7), HOUR = 3600e3;

/* sten */
check('sten kommer ved hver 8. høst, højst 2 bunker, ingen over 16 i siloen', KG.MAT_R.sten.hver === 8 && KG.MAT_R.sten.max === 2 && KG.MAT_R.sten.nok === 16);
/* plager og vejr */
check('plager cirka hvert 25. minut (før 10.)', KG.PLAGE_R.hver === 1500);
check('vejr cirka hvert 35. minut (før 14.), det første efter 15', KG.VEJR_R.hver === 2100 && KG.VEJR_R.foerste === 900);
{ const s = B.fresh(T0); s.niveau = 10; s.vejr = { id: 'frost', fase: 'varsel', left: 1e6, tot: 1e6, marker: [] }; s.plageNext = 0;
  const ev = SIM.plageTick(s, T0, 1000); check('en plage venter, mens der er vejr', !ev.length && !s.plage); }
/* priser */
const mo = (p) => (p && p.moenter) || 0;
check('udvidelser: 2, 4 og 8 gange husets pris', KG.UDVID.map((u) => u.x).join() === '2,4,8');
check('mejeriets sidste udvidelse under 25.000 (før 56.000)', mo(KG.BYG.mejeri.lvl[3].pris) < 25000, mo(KG.BYG.mejeri.lvl[3].pris));
check('siloens sidste trin under 12.000 (før 17.500)', mo(KG.BYG.silo.lvl[5].pris) < 12000, mo(KG.BYG.silo.lvl[5].pris));
check('den sidste mark under 16.000 (før 98.500)', mo(KG.REGLER.markPris[KG.REGLER.markPris.length - 1]) < 16000);
check('ingen mark koster over 600 mere end den forrige fra mark 24', KG.REGLER.markPris.every((p, i, a) => i < 20 || mo(p) - mo(a[i - 1]) <= 600));
/* materialer uden mønter */
check('kvasbunke, stendige, læhegn og vandhul koster ingen mønter', ['kvasbunke', 'stendige', 'laehegn', 'vandhul'].every((id) => !mo(KG.NATUR[id].pris) && KG.NATUR[id].pris.mat));
check('halmballer, brændestabel og stenbunke findes og koster kun halm, træ og sten', [['halmballer', 'halm'], ['braende', 'trae'], ['stenbunke', 'sten']].every(([id, m]) => KG.ITEM[id] && KG.ITEM[id].pris.mat[m] > 0 && !mo(KG.ITEM[id].pris)));
{ const s = B.fresh(T0); s.niveau = 30; SIM.matSikr(s); s.mat.trae = 4; s.moenter = 0; const r = SIM.buy(s, 'baenk');
  check('bænken købes for træ alene, og træet bruges', r.ok && s.mat.trae === 0 && s.moenter === 0); }
/* fæld og grav op */
{ const s = B.fresh(T0); s.niveau = 30; s.omraader.frugthaven = true; s.moenter = 5000; SIM.matSikr(s);
  SIM.plant(s, 0, 'aeble', T0); SIM.plant(s, 1, 'aeble2', T0);
  const m0 = s.moenter, pr = SIM.salgsPris(s, 'trae', 1), t0 = s.mat.trae, r = SIM.faeld(s, 1);
  check('et sundt træ kan fældes og giver en fjerdedel af prisen, træ og kvas', r.ok && pr > 0 && s.moenter === m0 + pr && s.mat.trae === t0 + 2 && !s.trees[1].sort, JSON.stringify({ pr, m: s.moenter - m0 }));
  check('pladsen kan plantes igen', SIM.plant(s, 1, 'paere', T0 + 1000).ok || s.niveau < (KG.TRAE_ARTER.paere.niveau || 0));
  s.buske[0].sort = null; const rb0 = SIM.plantBusk(s, 0, 'ribs', T0); const pb = SIM.salgsPris(s, 'busk', 0), mb = s.moenter, rb = SIM.fjernBusk(s, 0);
  check('en sund busk kan graves op og giver mønter', rb0.ok && rb.ok && s.moenter === mb + pb && !s.buske[0].sort); }
/* drivhuset */
{ const d = KG.BYG_PLADS.drivhus, u = d[1] - d[2], v = d[1] + d[2];
  /* en mark dækkes, hvis den ligger lige bag huset på skærmen: næsten samme u (vandret) og lidt mindre v (højere oppe) */
  const dækker = (u, v) => KG.FIELD.plots.filter((p) => { const pu = (p.gx + p.w / 2) - (p.gy + p.d / 2), pv = (p.gx + p.w / 2) + (p.gy + p.d / 2); return Math.abs(pu - u) < 2.5 && v - pv < 9 && v - pv > -2; }).map((p) => p.id);
  check('drivhuset står ikke foran markerne på skærmen (den gamle plads dækkede nogle)', d[0] === 'marken' && !dækker(u, v).length && dækker(15.8 - 15.2, 15.8 + 15.2).length > 0, dækker(u, v).join() + ' / ' + dækker(0.6, 31).join()); }
/* cache */
{ const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), n = (html.match(/<script src="src\//g) || []).length, v = (html.match(/<script src="src\/[^"]+\?v=\d+"/g) || []).length;
  check('alle scripts har ?v=, så telefonen henter nye filer', n > 50 && n === v, n + ' ' + v);
  const dyb = fs.readFileSync(path.join(ROOT, 'src/art/dybde.js'), 'utf8');
  check('billederne har ?b= med deres batch', /\+ '\?b=' \+ \(e\.b \|\| 0\)/.test(dyb)); }

/* i browseren: dyrene går rundt */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup(); const { tap, waitScr, shot, sleep } = T;
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 3, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 99000, blade: 300, lagerV12: 1, lager: { korn: 30 }, ejer: ['halmballer', 'braende', 'stenbunke'], omraader: { marken: true, frugthaven: true, skovkanten: true },
    kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_saa: 1 }, m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 30000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1 };
  const page = await T.newPage('?jul=0', { save });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { const KG = window.KG, st = KG.st; KG.tip = () => {}; ['hoens', 'koeer', 'faar', 'grise'].forEach((d) => { if (st.dyr[d]) st.dyr[d].n = 3; }); KG.save(); });
  await page.evaluate(() => window.KG.G.flyTo(2, 1)); await sleep(2200);
  const pos = () => page.evaluate(() => { const out = []; const put0 = window.KG.put; window.KG.put = function (c, n, p, x, y) { if (['cow', 'faar', 'gris', 'hen'].includes(n)) out.push([n, Math.round(x), Math.round(y), !!(p && p.flip)]); return put0.apply(this, arguments); }; return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => { window.KG.put = put0; r(out); }))); });
  const a = await pos(); await shot(page, 'v303_dyr_a'); await sleep(6000); const b = await pos(); await shot(page, 'v303_dyr_b');
  const flyttet = a.filter((x, i) => b[i] && (Math.abs(b[i][1] - x[1]) + Math.abs(b[i][2] - x[2]) > 4)).length;
  check('dyrene i foldene flytter sig', a.length >= 10 && flyttet >= 3, a.length + ' dyr, ' + flyttet + ' flyttet');
  /* træets vindue: Fæld kræver to tryk på et sundt træ */
  const r = await page.evaluate(() => { const KG = window.KG, st = KG.st, SIM = KG.SIM, i = st.trees.findIndex((t) => !t.sort); if (i < 0) return null; st.moenter = 99000; SIM.plant(st, i, 'aeble', Date.now()); return i; });
  if (r != null) {
    await page.evaluate(() => window.KG.G.flyTo(1, 1)); await sleep(1800);
    await page.evaluate((i) => window.KG.open(window.KG.LAG.traeInfo(i)), r); await sleep(900);
    await tap(page, 'faeld', 500); const stadig = await page.evaluate((i) => !!window.KG.st.trees[i].sort, r);
    await shot(page, 'v303_faeld');
    await tap(page, 'faeld', 600); const vaek = await page.evaluate((i) => !window.KG.st.trees[i].sort, r);
    check('et sundt træ fældes først ved andet tryk', stadig && vaek, stadig + ' ' + vaek);
  } else check('et sundt træ fældes først ved andet tryk', false, 'ingen tom plads');
  /* buskens vindue */
  const bi = await page.evaluate(() => { const KG = window.KG, st = KG.st, SIM = KG.SIM, i = st.buske.findIndex((t) => !t.sort); if (i < 0) return null; st.moenter = 99000; SIM.plantBusk(st, i, 'ribs', Date.now()); KG.open(KG.LAG.buskInfo(i)); return i; });
  await sleep(900); await tap(page, 'fjern_busk', 500); await shot(page, 'v303_grav_op');
  check('buskens vindue har Grav op, og en sund busk kræver to tryk', bi != null && await page.evaluate((i) => !!window.KG.st.buske[i].sort, bi));
  await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });
  /* gårdhunden og gårdkatten (Kaspers ønsker 15/12) */
  await page.evaluate(() => { const KG = window.KG, st = KG.st; ['hund', 'kat'].forEach((id) => { if (st.ejer.indexOf(id) < 0) st.ejer.push(id); }); st.raev = null; KG.save(); });
  await page.evaluate(() => window.KG.G.flyTo(2, 1)); await sleep(1800);
  const g0 = await page.evaluate(() => { const G = window.KG.G; G.GAEST.hund = { omr: 'skovkanten', i: 0, flip: false, vil: true, hop: 0, glad: -9, hilsen: 0 }; return window.KG.st.xp; });
  await sleep(500); await shot(page, 'v303_hund');
  await tap(page, 'gaest_hund', 2800);
  const g1 = await page.evaluate(() => ({ xp: window.KG.st.xp, vil: window.KG.G.GAEST.hund.vil, glad: window.KG.time - window.KG.G.GAEST.hund.glad }));
  check('tryk på hunden: landmanden går hen, hunden er glad, og det giver 3 erfaring (ingen mønter)', g1.xp === g0 + 3 && g1.vil === false && g1.glad < 3, JSON.stringify(g1));
  await tap(page, 'gaest_hund', 2800);
  check('anden gang giver ingen erfaring', await page.evaluate((x) => window.KG.st.xp === x, g1.xp));
  const flyt = await page.evaluate(async () => { const G = window.KG.G; G.GAEST.kat = { omr: 'marken', i: 0, flip: false, vil: false, hop: 0, glad: -9, hilsen: 0 }; const f = JSON.stringify(G.GAEST.kat); G.gaestSkift(); await new Promise((r) => setTimeout(r, 300)); return [f, JSON.stringify(G.GAEST.kat), G.GAEST.kat.omr]; });
  check('skifter man billede, flytter katten sig i et område, man ikke ser', flyt[0] !== flyt[1] && flyt[2] !== 'skovkanten', flyt.join(' | '));
  const hundFoer = await page.evaluate(() => JSON.stringify([window.KG.G.GAEST.hund.omr, window.KG.G.GAEST.hund.i]));
  const hundEfter = await page.evaluate(() => { window.KG.G.gaestNyt(); return JSON.stringify([window.KG.G.GAEST.hund.omr, window.KG.G.GAEST.hund.i]); });
  check('kommer man tilbage til appen, sidder hunden et nyt sted', hundFoer !== hundEfter, hundFoer + ' ' + hundEfter);
  check('hunden og katten er mindre end før (0,55 mod 0,85)', /const GAEST_K = 0\.55;/.test(fs.readFileSync(path.join(ROOT, 'src/screens/gaard.js'), 'utf8')));
  await page.evaluate(() => window.KG.G.flyTo(0, 1)); await sleep(2000); await shot(page, 'v303_marken');
  check('ingen konsolfejl', !T.errors.length, T.errors.slice(0, 3).join(' | '));
  console.log(failed ? failed + ' FEJL (' + count + ' tjek)' : 'ALT GRØNT (' + count + ' tjek)');
  process.exit(failed ? 1 : 0);
})();
