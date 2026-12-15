#!/usr/bin/env node
/* Kløvergården V3.01, del C: materialer (halm, kvas, sten, træ), kapacitet der kræver materialer,
   dyr i trin og naturprojekter (stendige, kvasbunke, blomstereng, læhegn og vandhul).
   Første halvdel kører reglerne uden browser (bot.cjs). Anden halvdel i hovedløs Chrome med skærmbilleder i 844x390 og 667x375.
   Kør:  PUPPETEER=... node tools/test_v301_materialer.cjs */
'use strict';
const { setup } = require('./testlib.cjs');
const B = require('./bot.cjs');
const { KG, SIM, T0 } = B;
const MIN = 60000, HOUR = 3600000;
let fejl0 = 0, n0 = 0;
const check0 = (navn, ok, info) => { n0++; if (!ok) fejl0++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); return ok; };
const ny = (now) => { const s = B.fresh(now || T0); s.niveau = 20; s.xp = 0; s.moenter = 999999; s.blade = 999; return s; };   // xp 0: ingen nye niveauer midt i et tjek
const plads = (s) => { s.byg.silo.lvl = KG.BYG.silo.lvl.length; };

console.log('--- materialerne (uden browser) ---');
{
  const s = B.fresh(T0);
  check0('et nyt spil har en tom hylde: halm, kvas, sten og træ er 0', KG.MAT_ORDER.join() === 'halm,kvas,sten,trae' && KG.MAT_ORDER.every((k) => s.mat[k] === 0));
  check0('og en væltet stamme ligger klar fra start', SIM.stammeKlar(s, T0) === 1);
  check0('materialerne fylder ikke i laden', (() => { const q = ny(); q.lager = {}; const f = SIM.fri(q); SIM.giveMat(q, 'sten', 50); return SIM.fri(q) === f; })());
}
{
  /* gamle gem uden materialer */
  const g = B.fresh(T0); delete g.mat; delete g.matx; delete g.natur; g.dyr.hoens.n = 6;
  const s = KG.STATE.migrate(JSON.parse(JSON.stringify(g)), T0 + HOUR);
  check0('et gammelt gem får materialer, tællere og naturprojekter', s.mat && s.mat.sten === 0 && Array.isArray(s.matx.sten) && s.natur.stendige.lvl === 0);
  check0('et gammelt gem får en væltet stamme med det samme', SIM.stammeKlar(s, T0 + HOUR) === 1);
  check0('og beholder sine 6 høns', s.dyr.hoens.n === 6);
  /* gemmes og hentes */
  const q = ny(); q.mat = { halm: 3, kvas: 4, sten: 5, trae: 6 }; q.matx.sten = [1, 2]; q.natur.vandhul = { lvl: 1, doneAt: 0, blad: T0 }; q.natur.stendige = { lvl: 0, doneAt: T0 + HOUR, blad: 0 };
  q.plots[1].open = true; q.plots[2].open = true;
  const r = KG.STATE.migrate(JSON.parse(JSON.stringify(q)), T0 + MIN);
  check0('materialer, sten på markerne og projekterne gemmes og hentes igen', r.mat.trae === 6 && r.mat.halm === 3 && r.matx.sten.join() === '1,2' && r.natur.vandhul.lvl === 1 && r.natur.stendige.doneAt === T0 + HOUR, JSON.stringify([r.mat, r.matx.sten, r.natur.stendige]));
}
{
  /* faste regler: halm */
  const s = ny(); plads(s); s.plots.forEach((p) => { p.open = true; });
  let halm = [];
  for (let i = 0; i < 4; i++) { SIM.sow(s, i, 'korn', T0); const r = SIM.harvest(s, i, T0 + HOUR); halm.push(r.halm || 0); }
  check0('1 halm for hver 2. mark med hvede (fast, ingen held)', halm.join() === '0,1,0,1' && s.mat.halm === 2, halm.join());
  check0('spelt er også hvede: giver halm', (() => { const q = ny(); plads(q); q.valg.korn = 'spelt'; SIM.sow(q, 0, 'korn', T0); SIM.harvest(q, 0, T0 + HOUR); SIM.sow(q, 1, 'korn', T0); return SIM.harvest(q, 1, T0 + HOUR).halm === 1; })());
  check0('kløver giver ikke halm', (() => { const q = ny(); plads(q); for (let i = 0; i < 2; i++) { SIM.sow(q, i, 'kloever', T0); SIM.harvest(q, i, T0 + HOUR); } return q.mat.halm === 0; })());
}
{
  /* sten */
  const s = ny(); plads(s); s.plots.forEach((p, i) => { p.open = i < 12; });
  const sten = [];
  for (let i = 0; i < 12; i++) { SIM.sow(s, i, 'kloever', T0); sten.push(SIM.harvest(s, i, T0 + HOUR).sten ? 1 : 0); }
  check0('ved hver 8. høst dukker der sten op på marken (V3.03, før hver 3.)', sten.join() === '0,0,0,0,0,0,0,1,0,0,0,0' && s.matx.sten.join() === '7', sten.join() + ' ' + s.matx.sten.join());
  const r = SIM.tagSten(s, 7);
  check0('et tryk på stenene giver 2 sten, og de er væk fra marken', r.ok && r.n === 2 && s.mat.sten === 2 && !SIM.stenPaa(s, 7));
  { const s2 = ny(); plads(s2); s2.plots.forEach((p, i) => { p.open = i < 12; }); SIM.matSikr(s2); s2.mat.sten = 16; let n = 0;
    for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { SIM.sow(s2, i, 'kloever', T0 + k * 2 * HOUR); if (SIM.harvest(s2, i, T0 + (k * 2 + 1) * HOUR).sten) n++; }
    check0('med 16 sten i siloen kommer der ikke flere (V3.03)', n === 0 && s2.matx.sten.length === 0, n); }
  check0('der kan ikke samles sten, hvor der ingen er', SIM.tagSten(s, 3).why === 'ingen');
  for (let k = 0; k < 40; k++) { const i = k % 12; SIM.sow(s, i, 'kloever', T0); SIM.harvest(s, i, T0 + HOUR); }
  check0('højst 6 bunker sten venter på markerne', s.matx.sten.length === KG.MAT_R.sten.max, s.matx.sten.length);
  check0('i øvebanen kommer der ingen sten', (() => { const q = B.fresh(T0); q.tut = 2; for (let i = 0; i < 3; i++) { q.plots[i].open = true; SIM.sow(q, i, 'kloever', T0); SIM.harvest(q, i, T0 + HOUR); } return q.matx.sten.length === 0; })());
}
{
  /* kvas */
  const s = ny(); plads(s); s.omraader.frugthaven = true;
  SIM.plant(s, 0, 'aeble', T0); SIM.plant(s, 1, 'aeble2', T0);
  let t = T0 + 4 * HOUR, kvas = [];
  for (let i = 0; i < 8; i++) { const slot = i % 2; s.trees[slot].readyAt = t - 1; kvas.push(SIM.pick(s, slot, t).kvas || 0); t += MIN; }
  check0('1 kvas for hver 4. pluk (beskæring)', kvas.join() === '0,0,0,1,0,0,0,1' && s.mat.kvas === 2, kvas.join());
  const f = SIM.faeld(s, 0);
  check0('et træ, der fældes, giver 2 kvas og 2 træ', f.ok && f.mat.kvas === 2 && f.mat.trae === 2 && s.mat.kvas === 4 && s.mat.trae === 2);
  SIM.plantBusk(s, 0, 'ribs', T0); const b = SIM.fjernBusk(s, 0);
  check0('en busk, der graves op, giver 1 kvas', b.ok && b.mat.kvas === 1);
  s.trees[1].syg = true; const bs = SIM.beskaer(s, 1, t);
  check0('et sygt træ, der beskæres, giver 1 kvas', bs.ok && bs.mat.kvas === 1);
}
{
  /* væltede stammer */
  const s = ny();
  check0('en stamme ligger klar fra start, og der kommer en ny hver halve time', SIM.stammeKlar(s, T0) === 1 && SIM.stammeKlar(s, T0 + 30 * MIN) === 2);
  check0('højst to venter', SIM.stammeKlar(s, T0 + 10 * HOUR) === 2);
  const r = SIM.tagStamme(s, T0 + 30 * MIN);
  check0('to stammer giver 4 træ og 2 kvas', r.ok && r.n === 2 && s.mat.trae === 4 && s.mat.kvas === 2, JSON.stringify(r));
  check0('bagefter er der ingen, og den næste kommer om en halv time', SIM.stammeKlar(s, T0 + 31 * MIN) === 0 && SIM.stammeKlar(s, T0 + 60 * MIN) === 1);
}

console.log('--- kapacitet kræver materialer ---');
{
  const s = ny();
  const krav = KG.BYG.silo.lvl.map((l) => (l.pris && l.pris.mat ? JSON.stringify(l.pris.mat) : '-'));
  check0('siloens to første trin kræver ingen materialer, de næste træ og sten', krav[1] === '-' && krav[2] === '{"trae":2}' && /sten/.test(krav[3]) && /sten/.test(krav[5]), krav.join(' '));
  s.byg.silo.lvl = 2;
  check0('uden træ kan siloen ikke bygges større', SIM.bygStart(s, 'silo', T0).why === 'raad');
  s.mat.trae = 3; const m0 = s.moenter, r = SIM.bygStart(s, 'silo', T0);
  check0('med træ kan den, og træet bruges', r.ok && s.mat.trae === 1 && s.moenter < m0);
  const u = KG.BYG.bageri.lvl.filter((l) => l.udvid).map((l) => JSON.stringify(l.pris.mat));
  check0('husenes tre udvidelser kræver træ og sten', u.length === 3 && u[0] === '{"trae":2,"sten":2}' && u[2] === '{"trae":10,"sten":10}', u.join(' '));
  check0('renoveringen af et hus kræver ingen materialer', !KG.BYG.bageri.lvl[0].pris.mat && !KG.BYG.moelle.lvl[0].pris.mat);
  const h = ny(); h.byg.bageri.lvl = 1;
  check0('bageriet kan ikke udvides uden træ og sten', SIM.bygStart(h, 'bageri', T0).why === 'raad');
  h.mat.trae = 2; h.mat.sten = 2;
  check0('med 2 træ og 2 sten kan det', SIM.bygStart(h, 'bageri', T0).ok && h.mat.trae === 0 && h.mat.sten === 0);
}
{
  const s = ny(); s.niveau = 40;
  const pr = []; for (let i = 4; i < 42; i++) { const p = SIM.plotPrice(s); pr.push(p.mat ? JSON.stringify(p.mat) : '-'); s.plots[i].open = true; }
  check0('de første 12 marker kræver ingen materialer, de dyreste træ og til sidst sten', pr.slice(0, 12).every((x) => x === '-') && pr[12] === '{"trae":1}' && pr[24] === '{"trae":2,"sten":2}', pr.join(' '));
  const q = ny(); q.niveau = 40; for (let i = 0; i < 16; i++) q.plots[i].open = true;
  const id = q.plots.find((p) => !p.open).id;
  check0('mark nr. 17 kan ikke købes uden træ', SIM.buyPlot(q, id).why === 'raad');
  q.mat.trae = 1; const r = SIM.buyPlot(q, id);
  check0('med 1 træ kan den, og træet bruges', r.ok && q.mat.trae === 0);
}
{
  /* ingen kan sidde fast: alt kan skaffes uden held */
  const s = B.fresh(T0); s.plots.forEach((p, i) => { p.open = i < 5; }); plads(s);
  let t = T0, mat = () => JSON.stringify(s.mat);
  for (let k = 0; k < 6; k++) { for (let i = 0; i < 5; i++) { SIM.sow(s, i, 'korn', t); } t += 5 * MIN; for (let i = 0; i < 5; i++) SIM.harvest(s, i, t); s.matx.sten.slice().forEach((pid) => SIM.tagSten(s, pid)); SIM.tagStamme(s, t); }
  check0('efter en halv times hvede har man halm, sten og træ (kun faste regler)', s.mat.halm >= 10 && s.mat.sten >= 2 && s.mat.trae >= 2, mat());
  check0('siloens krav på trin 3 (2 træ) kan nås inden for den første halve time', s.mat.trae >= 2);
}

console.log('--- dyr i trin ---');
{
  check0('høns: 6 i første trin og 6 mere i andet (12 i alt)', KG.DYR.hoens.max === 12 && KG.DYR.hoens.trin.fra === 6);
  const s = ny(); s.niveau = 5; s.dyr.hoens.n = 6;
  const p = SIM.dyrPris(s, 'hoens');
  check0('høne nr. 7 koster 1.500 mønter og 1 halm (V3.03, før 1.800)', p.moenter === 1500 && p.mat.halm === 1, JSON.stringify(p));
  check0('og kræver niveau 6', SIM.dyrTrinLaast(s, 'hoens') === 6 && SIM.buyDyr(s, 'hoens').why === 'niveau');
  s.niveau = 6;
  check0('uden halm kan den ikke købes', SIM.buyDyr(s, 'hoens').why === 'raad');
  s.mat.halm = 5; const r1 = SIM.buyDyr(s, 'hoens'), p8 = SIM.dyrPris(s, 'hoens');
  check0('med halm kan den, og halmen bruges', r1.ok && s.dyr.hoens.n === 7 && s.mat.halm === 4);
  check0('alle dyr i andet trin koster det samme (som i Hay Day)', p8.moenter === 1500);
  check0('første trin er uændret: høne nr. 1 koster 250', (() => { const q = ny(); return SIM.dyrPris(q, 'hoens').moenter === 250; })());
  check0('alle dyr har et andet trin', ['hoens', 'loebeaender', 'faar', 'koeer', 'grise'].every((id) => KG.DYR[id].trin && KG.DYR[id].pris.length === KG.DYR[id].max));
}

console.log('--- naturprojekter ---');
{
  check0('fem naturprojekter', KG.NATUR_ORDER.join() === 'kvasbunke,stendige,blomstereng,laehegn,vandhul');
  const s = ny(); s.niveau = 1;
  check0('kvasbunken kræver niveau 2', SIM.naturStart(s, 'kvasbunke', T0).why === 'niveau');
  s.niveau = 2;
  const r0 = SIM.naturStart(s, 'kvasbunke', T0);
  check0('og 6 kvas (V3.03: ingen mønter)', r0.why === 'raad' && r0.mangler.kvas === 6 && !KG.NATUR.kvasbunke.pris.moenter, JSON.stringify(r0));
  s.mat.kvas = 6; const m0 = s.moenter, r = SIM.naturStart(s, 'kvasbunke', T0);
  check0('med kvas alene bygges den, og det tager tid', r.ok && s.mat.kvas === 0 && s.moenter === m0 && !SIM.naturHar(s, 'kvasbunke'));
  SIM.tick(s, T0 + 11 * MIN);
  check0('bagefter er den færdig', SIM.naturHar(s, 'kvasbunke'));
  check0('den giver et kløverblad hver anden time, højst to venter', SIM.naturBlade(s, 'kvasbunke', T0 + 11 * MIN + 2 * HOUR) === 1 && SIM.naturBlade(s, 'kvasbunke', T0 + 30 * HOUR) === 2);
  const b0 = s.blade, h = SIM.naturHent(s, 'kvasbunke', T0 + 30 * HOUR);
  check0('kløverbladene hentes', h.ok && h.n === 2 && s.blade === b0 + 2);
  check0('den kan ikke bygges to gange', SIM.naturStart(s, 'kvasbunke', T0).why === 'fuld');
  const q = ny(); q.mat.sten = 20; SIM.naturStart(q, 'stendige', T0); const bl = q.blade, sk = SIM.naturSkynd(q, 'stendige', T0 + MIN);
  check0('et projekt kan gøres færdigt med kløverblade', sk.ok && SIM.naturHar(q, 'stendige') && q.blade === bl - sk.blade);
  const tider = KG.NATUR_ORDER.map((id) => KG.NATUR[id].tid);
  check0('ingen projekter tager over 6 timer, og fra 1 time er det hele halve timer', tider.every((x) => x <= KG.TID_MAX && (x < HOUR / 1000 || x % 1800 === 0)), tider.join());
}
{
  /* virkninger */
  const s = ny(), now = T0;
  const mh = SIM.mariehoens(s, now); s.natur.stendige.lvl = 1;
  check0('stendiget giver 2 mariehøns mere', SIM.mariehoens(s, now) === mh + 2);
  const P = KG.PLAGER.snegle, q = ny(); q.niveau = 10;   // styrke 3: 3 løbeænder
  const b0 = SIM.plageBehov(q, P); q.natur.kvasbunke.lvl = 1; const b1 = SIM.plageBehov(q, P); q.natur.vandhul.lvl = 1; const b2 = SIM.plageBehov(q, P);
  check0('pindsvinet tager én snegl-and, frøerne halverer: 3, 2, 1 løbeand', b0 === 3 && b1 === 2 && b2 === 1, [b0, b1, b2].join());
  const w = ny(); w.niveau = 4; w.natur.kvasbunke.lvl = 1; w.natur.vandhul.lvl = 1;
  check0('på et lavt niveau holder kvasbunken og vandhullet sneglene helt væk', SIM.plageBehov(w, P) === 0 && SIM.plageKurOk(w, P, T0));
  check0('andre plager påvirkes ikke', SIM.plageBehov(q, KG.PLAGER.mus) === SIM.plageBehov(ny(), KG.PLAGER.mus));
  const L = ny(); L.plots.forEach((p) => { p.open = true; p.crop = 'jordbaer'; p.sort = 'tidligjordbaer'; });
  L.plots.forEach((p) => { p.crop = 'korn'; p.sort = 'vaarhvede'; });
  const M = SIM.vejrMarker('storm', 0), a = M.map((i) => SIM.vejrUdfald(L, i, 'storm'));
  L.natur.laehegn.lvl = 1; const c = M.map((i) => SIM.vejrUdfald(L, i, 'storm'));
  const naer = M.filter((i) => KG.FIELD.plots[i].row < 4), fjern = M.filter((i) => KG.FIELD.plots[i].row >= 4);
  check0('læhegnet: i storm klarer markerne i de 4 nærmeste rækker sig, de andre ikke', a.every((u) => u === 'tab') && naer.every((i) => c[M.indexOf(i)] === 'ok') && fjern.every((i) => c[M.indexOf(i)] === 'tab') && naer.length && fjern.length);
  check0('læhegnet virker ikke på frost', (() => { const F = SIM.vejrMarker('frost', 0); L.plots.forEach((p) => { p.crop = 'kartoffel'; p.sort = KG.SORTER.kartoffel[0].id; }); return F.filter((i) => KG.FIELD.plots[i].row < 4).every((i) => SIM.vejrUdfald(L, i, 'frost') === 'tab'); })());
  const E = ny(); E.plots[0].open = true;
  const u0 = SIM.bestoevet(E, 0, T0), m20 = E.m2; E.natur.blomstereng.doneAt = T0; SIM.tick(E, T0 + 1);
  check0('blomsterengen: jordbærrene er altid bestøvet, og der kommer 400 m² blomster', !u0 && SIM.bestoevet(E, 0, T0 + 1) && E.m2 === m20 + 400);
}
{
  const txt = [].concat(Object.values(KG.MAT).map((m) => m.siger + m.til), Object.values(KG.NATUR).map((p) => p.siger + p.virker + p.faerdig + p.navn));
  check0('ingen tankestreger i de nye tekster', txt.every((t) => !/[–—]| - /.test(t)));
}

(async () => {
  console.log('--- i browseren ---');
  const T = await setup();
  const { check, tap, waitScr, G, shot, sleep } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const gl = B.fresh(now);
  Object.assign(gl, { navn: 'Ida', gaard: 'Solgården', figur: true, moenter: 20000, blade: 60, tut: 8, xp: 500, last: now, dag: { sidst: dagKey, stribe: 1 }, sete: { guide_lade: 1, guide_vaerk: 1, lade_traek: 1 } });
  gl.mat = { halm: 1, kvas: 6, sten: 3, trae: 1 }; gl.omraader.frugthaven = true; gl.dyr.hoens.n = 6;
  gl.plots.forEach((p, i) => { p.open = i < 6; }); gl.matx.sten = [1];
  delete gl.natur.vandhul;   // et halvt gem: det manglende projekt skal komme igen
  const page = await T.newPage('?jul=0&grafik=1', { save: gl });
  check('gemmet med materialer indlæses', await G(page, 'st.mat.kvas === 6 && st.natur.vandhul.lvl === 0 && st.matx.sten[0] === 1'));
  check('tegningerne i kode er indlæst', await G(page, "window.KG.ART.NATUR === 1 && ['stendige','kvasbunke','vandhul','pindsvin','froe','firben','fugl','stamme','markSten','natur_skilt'].every((n) => window.KG.ART.sprite(n, {}).svg.length > 200)"));
  check('materialerne har billeder', await G(page, "['halm','kvas','sten','trae'].every((k) => window.KG.ART.sprite('item', { kind: k }).svg.length > 200)"));
  check('syv nye Vidste du-kort', await G(page, "window.KG.NATUR_KORT.length === 7 && window.KG.NATUR_KORT.every((id) => window.KG.CARDS.some((c) => c.id === id && window.KG.cardOK(c)))"));
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  await page.evaluate(() => { window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; });
  const fly = async (omr) => { await page.evaluate((o) => window.KG.G.flyTo(['marken', 'frugthaven', 'skovkanten', 'gaarden'].indexOf(o), 1), omr); await sleep(2200); };
  const flyMark = async (m) => { const p = await page.evaluate((n) => window.KG.G.marks[n], m); if (p) { await page.evaluate((q) => window.KG.G.flyToScreen(q[0], q[1] - 60, 1), p); await sleep(2000); } };

  /* sten på marken */
  await fly('marken');
  check('stenene på marken har en boble', await G(page, "k.zones().includes('sten1')"));
  const s0 = await G(page, 'st.mat.sten'); await tap(page, 'sten1', 700);
  check('et tryk samler 2 sten', await G(page, 'st.mat.sten') === s0 + 2 && await G(page, 'st.matx.sten.length === 0'));
  await shot(page, 'v301c_01_marken');
  check('vandhullet (niveau 6) står med sit skilt, men kan ikke bygges endnu', await G(page, "st.niveau === 5 && k.zones().includes('natur_tap_vandhul') && !k.zones().includes('natur_vandhul_byg')"));

  /* den væltede stamme */
  await fly('skovkanten'); await flyMark('stamme');
  check('den væltede stamme i Skovkanten har en boble', await G(page, "k.zones().includes('stamme')"));
  await shot(page, 'v301c_02_stamme');
  const t0 = await G(page, 'st.mat.trae'); await tap(page, 'stamme', 700);
  check('et tryk saver den op: 2 træ og 1 kvas', await G(page, 'st.mat.trae') === t0 + 2 && await G(page, 'st.mat.kvas === 7'));

  /* kvasbunken bygges */
  await fly(await G(page, 'window.KG.NATUR.kvasbunke.sted[0]')); await flyMark('natur_kvasbunke');
  check('kvasbunkens byggeplads har en hammer', await G(page, "k.zones().includes('natur_kvasbunke_byg')"));
  await shot(page, 'v301c_03_kvasbunke_skilt');
  await tap(page, 'natur_kvasbunke_byg', 800);
  check('vinduet for kvasbunken åbner', await G(page, "window.KG.top() && window.KG.top().name === 'natur' && k.zones().includes('natur_byg')"));
  await shot(page, 'v301c_04_kvasbunke_vindue');
  await tap(page, 'natur_byg', 600);
  check('kvasbunken bygges: kvas er brugt', await G(page, 'st.natur.kvasbunke.doneAt > 0 && st.mat.kvas === 1'));
  await tap(page, 'natur_skynd', 600);
  check('den gøres færdig med kløverblade', await G(page, 'st.natur.kvasbunke.lvl === 1'));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); }); await sleep(800);
  check('et færdigt projekt lægger sit Vidste du-kort i kø', await G(page, "st.sete.natur_kvasbunke === 1 && (window.KG.cardQueue.includes('natur_kvasbunke') || 'natur_kvasbunke' in st.kort)"));
  await flyMark('natur_kvasbunke'); await shot(page, 'v301c_05_kvasbunke');

  /* stendiget mangler sten: rødt tal og en besked */
  const sig = await page.evaluate(async () => { const KG = window.KG, said = [], o = KG.say; KG.say = (t) => said.push(t); KG.open(KG.LAG.natur('stendige')); await new Promise((r) => setTimeout(r, 500)); KG.say = o; return said.join(' '); });
  check('stendigets vindue forklarer, hvad det er', /stendige/i.test(sig), sig);
  check('Byg er slået fra, når man mangler sten', await G(page, "!window.KG.SIM.afford(st, window.KG.NATUR.stendige.pris)"));
  await shot(page, 'v301c_06_stendige_mangler');
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); });

  /* laden og skuret */
  await page.evaluate(() => window.KG.open(window.KG.LAG.lade())); await sleep(800);
  check('laden viser skurets hylde', await G(page, "k.zones().includes('skur')"));
  await shot(page, 'v301c_07_lade');
  await tap(page, 'skur', 800);
  check('et tryk viser halm, kvas, sten og træ store', await G(page, "['halm','kvas','sten','trae'].every((k2) => k.zones().includes('skur_' + k2))"));
  await shot(page, 'v301c_08_skur');
  await tap(page, 'tilbage', 600);
  check('tilbage til laden', await G(page, "k.zones().includes('skur') && !k.zones().includes('skur_halm')"));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); });

  /* dyr i trin: høne nr. 7 kræver niveau 6 */
  await page.evaluate(() => window.KG.open(window.KG.LAG.dyr('hoens'))); await sleep(800);
  check('høne nr. 7 kræver niveau 6: ingen køb-knap', await G(page, "!k.zones().includes('koeb_dyr') && st.niveau < 6"));
  await shot(page, 'v301c_09_hoens_trin');
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); KG.st.xp = 700; KG.SIM.addXP(KG.st, 1); KG.st._nye = []; KG.open(KG.LAG.dyr('hoens')); }); await sleep(800);
  check('på niveau 6 kan høne nr. 7 købes for mønter og halm', await G(page, "k.zones().includes('koeb_dyr') && st.niveau >= 6"));
  await tap(page, 'koeb_dyr', 600);
  check('høne nr. 7 er købt, og halmen er brugt', await G(page, 'st.dyr.hoens.n === 7 && st.mat.halm === 0'));
  await page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(KG.top()); });

  /* alle projekter færdige: tegningerne på kortet i to skærmstørrelser */
  await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(); KG.NATUR_ORDER.forEach((id) => { st.natur[id].lvl = 1; st.natur[id].blad = n - 5 * 3600e3; st.sete['natur_' + id] = 1; }); st.dyr.koeer.n = 6; st.dyr.grise.n = 5; KG.save(); });
  for (const id of ['stendige', 'laehegn', 'vandhul', 'blomstereng']) { await fly(await G(page, `window.KG.NATUR.${id}.sted[0]`)); await flyMark('natur_' + id); await shot(page, 'v301c_10_' + id); }
  check('færdige projekter har kløverblade at hente', await G(page, "k.zones().some((z) => /^natur_blad_/.test(z))"));
  const blz = await page.evaluate(() => window.__kg.zones().find((z) => /^natur_blad_/.test(z)));
  const bl0 = await G(page, 'st.blade'); await tap(page, blz, 700);
  check('et tryk henter 2 kløverblade', await G(page, 'st.blade') === bl0 + 2, blz);
  await fly('skovkanten'); await shot(page, 'v301c_11_seks_koeer');
  await page.evaluate(() => window.KG.G.zoomTo(0.3)); await sleep(2000); await shot(page, 'v301c_12_hele_gaarden');
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));

  /* lille skærm */
  const p2 = await T.newPage('?jul=0&grafik=1', { save: gl, vp: { width: 667, height: 375 } });
  await tap(p2, 'spil'); await waitScr(p2, 'gaard'); await T.settle(p2);
  await p2.evaluate(() => { window.KG.tip = () => {}; window.KG.G.tips = []; window.KG.G.tipNu = null; window.KG.open(window.KG.LAG.lade()); }); await sleep(800);
  await shot(p2, 'v301c_13_lade_667');
  await p2.evaluate(() => { const KG = window.KG; KG.close(KG.top()); KG.open(KG.LAG.natur('vandhul')); }); await sleep(800);
  await shot(p2, 'v301c_14_vandhul_vindue_667');
  check('lille skærm: vinduerne åbner uden fejl', T.errors.length === 0, T.errors.join(' | '));

  const r = await T.finish();
  const fejl = r.failed + fejl0, alle = r.count + n0;
  console.log(fejl ? `\n${fejl} FEJL (${alle} tjek)` : `\nALT GRØNT (${alle} tjek)`);
  process.exit(fejl ? 1 : 0);
})();
