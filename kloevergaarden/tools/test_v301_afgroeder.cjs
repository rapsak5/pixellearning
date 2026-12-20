#!/usr/bin/env node
/* Kløvergården V3.01 del A: ti nye afgrøder og træer, spiltid og rigtig tid side om side, sæsondata.
   1. Reglerne uden browser: data, tider, priser, niveauer, asparges, agurker i drivhuset, pære- og kirsebærtræer,
      bestøvning, bestillinger, vejr, plager og gem.
   2. I browseren: så-menuen med to sider, sortskortet med den rigtige tid, marken med de nye afgrøder, Frugthaven med
      de nye træer, træpanelet, drivhuset og laden. Skærmbilleder i 844x390 og 667x375.
   Kør:  PUPPETEER=... SHOTS=... node tools/test_v301_afgroeder.cjs     (KUN_SIM=1 springer browseren over) */
'use strict';
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM, C = KG.CROPS, R = KG.REGLER, T0 = B.T0;
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); return ok; };
const H = 3600, NYE = ['salat', 'porre', 'agurk', 'squash', 'selleri', 'asparges', 'artiskok', 'graeskar'];
const hoej = (now) => { const s = B.fresh(now); s.niveau = 30; s.xp = SIM.xpFor(30); s.afgr = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), now).afgr; s.moenter = 999999; s.blade = 999; return s; };

console.log('--- data: de nye afgrøder ---');
KG.tider('nu');
check('otte nye afgrøder på marken, alle i så-menuen', NYE.every((id) => C[id] && C[id].sted === 'mark' && KG.CROP_ORDER.includes(id)), NYE.filter((id) => !C[id]).join());
check('hver ny afgrøde har to sorter med navn og info', NYE.every((id) => KG.SORTER[id] && KG.SORTER[id].length === 2 && KG.SORTER[id].every((s) => s.navn && s.info)));
const durs = NYE.map((id) => [id, ...KG.SORTER[id].map((s) => Math.round(C[id].tid * (s.tid || 1)))]);
check('ingen ny afgrøde eller sort tager over 6 timer', durs.every((d) => Math.max(d[1], d[2]) <= KG.TID_MAX), JSON.stringify(durs));
check('grundtiderne er hele halve timer fra en time og op', NYE.every((id) => C[id].tid < H || C[id].tid % 1800 === 0), NYE.map((id) => C[id].tid).join());
const lag = NYE.map((id) => C[id].tid).sort((a, b) => a - b);
check('forskellige tidslag: salat kort, selleri og græskar lange', C.salat.tid <= 1800 && C.squash.tid < C.porre.tid && C.porre.tid < C.agurk.tid && C.agurk.tid < C.artiskok.tid && C.artiskok.tid < C.selleri.tid && C.selleri.tid < C.graeskar.tid && new Set(lag).size >= 7, lag.join());
/* priser: en høst skal give mere, jo længere den tager, men lidt mindre pr. minut (som de gamle) */
const felt = KG.CROP_ORDER.filter((id) => id !== 'kloever' && id !== 'korn').map((id) => ({ id, min: C[id].tid / 60, R: C[id].pris * C[id].udbytte })).sort((a, b) => a.min - b.min);
const prMin = felt.map((f) => f.R / f.min);
/* V3.01 del H: del B's prisregel bestemmer nu: jo længere tid, jo færre mønter pr. minut (salat på 25 min giver 1,44, mere end kartofler) */
check('alle nye afgrøder giver mellem 0,6 og 1,5 mønt pr. minut, og mindre pr. minut, jo længere de tager', NYE.filter((id) => !C[id].flerAar).every((id) => { const x = C[id].pris * C[id].udbytte / (C[id].tid / 60); return x >= 0.6 && x <= 1.5; }) && felt.filter((f) => !C[f.id].flerAar).every((f, i, a) => !i || f.R / f.min <= a[i - 1].R / a[i - 1].min), felt.map((f, i) => f.id + ' ' + prMin[i].toFixed(2)).join(', '));
check('en lang afgrøde giver mere pr. høst end en kort (græskar mere end salat, selleri mere end porre)', C.graeskar.pris * C.graeskar.udbytte > C.selleri.pris * 3 && C.selleri.pris * C.selleri.udbytte > C.porre.pris * C.porre.udbytte && C.porre.pris * C.porre.udbytte > C.salat.pris * C.salat.udbytte);
check('frøene koster mindre end en høst', NYE.every((id) => C[id].froe < C[id].pris * C[id].udbytte * (C[id].flerAar ? 4 : 1)));
check('priserne følger PRIS_FAKTOR (de gamle priser findes i PRIS_FOER)', NYE.every((id) => KG.PRIS_FOER[id] && C[id].pris === Math.round(KG.PRIS_FOER[id] * KG.PRIS_FAKTOR)));
check('artiskok og græskar fylder meget (færre, større planter)', C.artiskok.celle > 0.6 && C.graeskar.celle > 0.6 && !C.salat.celle);
check('agurk hører til i drivhuset', KG.BYG.drivhus.opskrift.some((o) => o.ud.agurk && o.kraever === 'agurk'));
check('nye varer: hvide asparges, pærer og kirsebær', C.asparges_hvid && C.paere && C.kirsebaer && C.paere.sted === 'vare');
check('erfaring for at høste de nye afgrøder', NYE.every((id) => KG.XP.hoest[id] > 0));

console.log('--- rigtig tid og sæson (forslag 2 og 3) ---');
const marker = KG.CROP_ORDER.concat(['spelt', 'asparges_hvid']);
check('alle afgrøder på marken har rigtig tid', KG.CROP_ORDER.every((id) => C[id].rigtig), KG.CROP_ORDER.filter((id) => !C[id].rigtig).join());
const traeVarer = Object.keys(KG.TRAE_ARTER).map((a) => KG.TRAE_ARTER[a].vare), buskVarer = KG.BUSK_ORDER;
check('alle frugter, bær og dyrenes varer har rigtig tid', traeVarer.concat(buskVarer, ['aeg', 'maelk', 'uld', 'bacon', 'honning']).every((id) => C[id].rigtig));
check('alle dyr har rigtig tid', Object.keys(KG.DYR).every((id) => KG.DYR[id].rigtig));
check('alle træslags har rigtig tid, før træet giver frugt', Object.keys(KG.TRAE_ARTER).every((a) => KG.TRAE_ARTER[a].rigtigVokse));
const saeVarer = marker.filter((id) => id !== 'blomst').concat(traeVarer, buskVarer);
check('alle afgrøder, frugter og bær har sæson (måneder 1 til 12)', saeVarer.every((id) => Array.isArray(C[id].saeson) && C[id].saeson.length && C[id].saeson.every((m) => m >= 1 && m <= 12 && m === Math.floor(m))), saeVarer.filter((id) => !C[id].saeson).join());
check('sæsonerne passer: asparges maj og juni, græskar efterår, kirsebær juli', C.asparges.saeson.join() === '5,6' && C.graeskar.saeson.includes(10) && !C.graeskar.saeson.includes(5) && C.kirsebaer.saeson.includes(7) && !C.kirsebaer.saeson.includes(12));
check('sorten går forud for afgrøden (rigtigOf)', KG.rigtigOf('kartoffel', 'nyekartofler') === 'cirka 2 til 3 måneder' && KG.rigtigOf('gulerod', 'nantes') === C.gulerod.rigtig && KG.rigtigOf('porre', 'vinterporre') === 'cirka 7 måneder');
check('ingen tankestreger i de nye tekster', !/[\u2013\u2014]| - /.test(JSON.stringify([NYE.map((id) => [C[id].info, C[id].siger, C[id].rigtig, KG.SORTER[id]]), KG.TREES, KG.TRAE_ARTER, Object.keys(C).map((k) => C[k].rigtig)])));

console.log('--- niveauer ---');
const nyNv = NYE.map((id) => SIM.niveauFor('afgroede', id)), traeNv = ['paere', 'kirsebaer'].map((a) => SIM.niveauFor('trae', a));
const alleNv = nyNv.filter((x) => x).concat(traeNv).sort((a, b) => a - b);
const unikNv = [...new Set(alleNv.concat([SIM.niveauFor('afgroede', 'havre')]))].sort((a, b) => a - b);   // V3.07: pæretræer på niveau 8 sammen med porrer, havre (V3.04) på 10
check('noget nyt på hvert niveau fra 7 til 16 (agurk i drivhuset, træer som trae, havre)', unikNv.join() === '7,8,9,10,11,12,13,14,15,16', unikNv.join());
{
  const s = B.fresh(T0); s.niveau = 6; s.xp = SIM.xpFor(6); s.afgr = ['kloever', 'korn', 'kartoffel', 'gulerod', 'kaal', 'loeg'];
  check('salat er låst på niveau 6', !SIM.cropOpen(s, 'salat') && SIM.canSow(s, 0, 'salat').why === 'afgroede');
  SIM.addXP(s, SIM.xpFor(7) - s.xp);
  check('niveau 7 giver salat', s.niveau === 7 && SIM.cropOpen(s, 'salat'));
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(Object.assign({}, s, { niveau: 16, xp: SIM.xpFor(16) }))), T0);
  check('et gem på niveau 16 har alle de nye afgrøder', NYE.every((id) => m.afgr.includes(id)), m.afgr.join());
}

console.log('--- så, høst, laden og salg ---');
{
  const s = hoej(T0); s.plots.forEach((p) => { p.open = true; });
  let ok = true, info = [];
  NYE.forEach((id, i) => {
    const r = SIM.sow(s, i, id, T0); s.plots[i].lusAt = 0;
    const h = SIM.harvest(s, i, s.plots[i].readyAt);
    if (!r.ok || !h.ok || !(SIM.har(s, h.vare) >= 1)) { ok = false; info.push(id + ' ' + JSON.stringify(r) + JSON.stringify(h)); }
  });
  check('alle nye afgrøder kan sås og høstes, og høsten ligger i laden', ok, info.join(' | '));
  check('egen såsæd: salat kan sås med salat fra laden', (() => { const m0 = s.moenter; s.plots[20].crop = null; const r = SIM.sow(s, 20, 'salat', T0); return r.ok && r.egen && s.moenter === m0; })());
  const v = SIM.har(s, 'porre'), m0 = s.moenter, sr = SIM.saelg(s, 'porre', v);
  check('porrer kan sælges fra laden', sr && sr.ok !== false && s.moenter > m0 && !SIM.har(s, 'porre'), JSON.stringify(sr));
  check('hvide asparges er sin egen vare og sælges dyrere', (() => { s.valg.asparges = 'hvidasparges'; const p = s.plots[30]; p.crop = null; p.soil = 1; SIM.sow(s, 30, 'asparges', T0); p.lusAt = 0; const h = SIM.harvest(s, 30, p.readyAt); return h.vare === 'asparges_hvid' && C.asparges_hvid.pris > C.asparges.pris; })());
}

console.log('--- asparges: plantes én gang, høstes igen og igen ---');
{
  const s = hoej(T0); s.plots[0].open = true; s.valg.asparges = 'groenasparges';
  const r = SIM.sow(s, 0, 'asparges', T0), p = s.plots[0]; p.lusAt = 0;
  const forste = p.readyAt - T0;
  check('første høst tager længst (det første år)', r.ok && forste === C.asparges.tid * 1000 && C.asparges.igen < C.asparges.tid, forste / 1000);
  let t = p.readyAt, h = SIM.harvest(s, 0, t);
  check('efter høsten står aspargesen der stadig og gror igen', h.ok && h.igen && p.crop === 'asparges' && p.gen === 1 && p.readyAt === t + C.asparges.igen * 1000);
  check('man kan ikke så noget andet på marken imens', SIM.canSow(s, 0, 'korn').why === 'optaget');
  let k = 1; while (p.crop && k < 50) { t = p.readyAt; p.lusAt = 0; p.sick = false; h = SIM.harvest(s, 0, t); k++; }
  check('efter ' + C.asparges.hoester + ' høster er bedet gammelt, og marken er fri', k === C.asparges.hoester && h.gammelt && !p.crop && p.last === 'asparges', k);
  SIM.sow(s, 0, 'asparges', t); const g = SIM.graveOp(s, 0);
  check('aspargesbedet kan graves op', g.ok && !s.plots[0].crop && s.plots[0].gen === 0);
  SIM.sow(s, 0, 'asparges', t); p.lusAt = 0; SIM.harvest(s, 0, p.readyAt);
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), t + 1);
  check('gemt og hentet: asparges husker, hvor mange gange den er høstet', m.plots[0].crop === 'asparges' && m.plots[0].gen === 1);
  const gl = JSON.parse(JSON.stringify(s)); delete gl.plots[1].gen; check('gamle gem uden gen virker', KG.STATE.migrate(gl, t).plots[1].gen === 0);
}

console.log('--- agurker i drivhuset ---');
{
  const s = B.fresh(T0); s.niveau = 8; s.xp = SIM.xpFor(8); s.moenter = 99999; s.byg.drivhus.lvl = 1; s.afgr = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0).afgr;
  const ri = KG.BYG.drivhus.opskrift.findIndex((o) => o.ud.agurk);
  check('V3.08: agurker i drivhuset er åbne fra start', SIM.kanLave(s, 'drivhus', ri) && SIM.kanLave(s, 'drivhus', 0));
  s.niveau = 9; s.xp = SIM.xpFor(9); s.afgr.push('agurk');
  const r = SIM.prodStart(s, 'drivhus', ri, T0); s.prod.drivhus.readyAt = T0; const h = SIM.prodHent(s, 'drivhus', T0 + 1);
  check('på niveau 9 gror 14 agurker i drivhuset', r.ok && h.ok && SIM.har(s, 'agurk') === 14, JSON.stringify(h));
  check('drivhuset er hurtigere end marken for agurker', KG.BYG.drivhus.opskrift[ri].tid <= C.agurk.tid);
}

console.log('--- pæretræer og kirsebærtræer ---');
{
  const s = B.fresh(T0); s.niveau = 7; s.xp = SIM.xpFor(7); s.moenter = 99999; s.blade = 99;
  check('pæretræer er låst før niveau 8', SIM.plant(s, 0, 'paere', T0).why === 'niveau');
  s.niveau = 13;
  const p1 = SIM.plant(s, 0, 'paere', T0);
  check('et pæretræ kan plantes på en træplads', p1.ok && p1.art === 'paere' && s.trees[0].sort === 'paere');
  check('ét pæretræ alene giver lidt (skal have en anden pæresort)', SIM.pollination(s, 'paere') === R.enSort);
  SIM.plant(s, 1, 'aeble', T0);
  check('et æbletræ hjælper ikke pæretræet (bestøvning for hver slags)', SIM.pollination(s, 'paere') === R.enSort && SIM.pollination(s, 'aeble') === R.enSort);
  SIM.plant(s, 2, 'paere2', T0);
  check('to pæresorter giver mere', SIM.pollination(s, 'paere') === R.toSorter);
  SIM.plant(s, 3, 'kirsebaer', T0);
  check('ét kirsebærtræ bestøver sig selv', SIM.pollination(s, 'kirsebaer') === R.toSorter);
  s.ejer.push('bistade');
  check('bistadet giver fuld høst på pærer og kirsebær', SIM.pollination(s, 'paere') === 1 && SIM.pollination(s, 'kirsebaer') === 1 && SIM.pollination(s, 'aeble') === R.enSort);
  const t = s.trees[0].readyAt, pk = SIM.pick(s, 0, t);
  check('pærerne går i laden som pærer', pk.ok && pk.vare === 'paere' && SIM.har(s, 'paere') === pk.n && s.tael.hoest_paere === pk.n, JSON.stringify(pk));
  const ck = SIM.pick(s, 3, s.trees[3].readyAt);
  check('kirsebærtræet giver kirsebær', ck.ok && ck.vare === 'kirsebaer' && SIM.har(s, 'kirsebaer') === ck.n);
  check('frugttræernes tider er højst 6 timer', Object.keys(KG.TREES).every((id) => KG.TREES[id].vokse <= KG.TID_MAX && KG.TREES[id].frugt <= KG.TID_MAX));
  const P = KG.PLAGER.aeblevikler, maal = SIM.plageMaal(s, P, T0 + 1).map((m) => s.trees[m.i].sort);
  check('æbleviklerne går efter æbler og pærer, ikke kirsebær', maal.includes('aeble') && maal.includes('paere') && !maal.includes('kirsebaer'), maal.join());
  check('æbleskurv rammer kun æbletræerne', SIM.plageMaal(s, KG.PLAGER.skurv, T0 + 1).every((m) => KG.TREES[s.trees[m.i].sort].art === 'aeble'));
  const b1 = SIM.bestoevBier(s); SIM.plant(s, 4, 'aeble2', T0); const b3 = SIM.bestoevBier(s);
  check('bierne over Frugthaven viser den dårligste slags (ét æbletræ: 1 bi, to æblesorter: 3 med bistadet)', b1 === 1 && b3 === 3, b1 + ' ' + b3);
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), t + 10);
  check('pære- og kirsebærtræer bliver gemt', m.trees[0].sort === 'paere' && m.trees[3].sort === 'kirsebaer');
}

console.log('--- bestillinger, vejr og plager ---');
{
  const s = hoej(T0); s.trees[0].sort = 'paere'; s.trees[1].sort = 'kirsebaer'; s.dyr.hoens.n = 1;
  const vs = SIM.bestVarer(s);
  check('bestillingerne kan bede om de nye afgrøder og frugter, når de er låst op', NYE.every((id) => vs.includes(id)) && vs.includes('paere') && vs.includes('kirsebaer'), vs.join());
  const ny = B.fresh(T0); ny.niveau = 3; check('men ikke før', !SIM.bestVarer(ny).some((v) => NYE.includes(v) || v === 'paere'));
  const set = {}; for (let i = 0; i < 400; i++) { const b = SIM.bestNy(s); Object.keys(b.varer).forEach((k) => { set[k] = 1; }); }
  check('nye varer dukker faktisk op på sedlerne', NYE.filter((id) => set[id]).length >= 6 && set.paere, Object.keys(set).join());
  check('hver ny afgrøde tåler mindst én slags vejr', NYE.every((id) => SIM.taalAfgroede(id).length >= 1));
  check('vinterporre tåler frost, sommerporre gør ikke', SIM.taaler('porre', 'vinterporre', 'frost') && !SIM.taaler('porre', 'sommerporre', 'frost'));
  check('dræbersnegle spiser også salat', KG.PLAGER.snegle.mark.includes('salat'));
  check('squash og græskar skal have bier, som jordbær', C.squash.bestoev && C.graeskar.bestoev);
}

console.log('--- gamle tider (testene) ---');
KG.tider('foer'); const foer = C.salat.tid; KG.tider('nu');
check('KG.tider(foer) og (nu) virker også for de nye', foer === 600 && C.salat.tid === 1500, foer + ' ' + C.salat.tid);

console.log(fejl ? '\nREGLER: ' + fejl + ' FEJL af ' + n : '\nREGLER: ALT GRØNT (' + n + ' tjek)');
if (process.env.KUN_SIM) process.exit(fejl ? 1 : 0);

/* ---------- 2. i browseren ---------- */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { tap, waitScr, shot, sleep } = T;
  const check2 = (navn, ok, info) => { T.check(navn, ok, info == null || ok ? '' : String(info)); return ok; };
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const save = { v: 3, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lagerV12: 1, lager: { korn: 30 }, ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true },
    kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, intro_saa: 1 }, m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1 };
  for (const vp of [{ width: 844, height: 390, nm: '844' }, { width: 667, height: 375, nm: '667' }]) {
    const page = await T.newPage('?jul=0', { save, vp: { width: vp.width, height: vp.height } });
    await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
    await page.evaluate(() => { const KG = window.KG, st = KG.st, n = Date.now(); window.KG_PLAGER = false; KG.tip = () => {}; KG.G.tips = []; KG.G.tipNu = null;
      st.plots.forEach((p) => { p.open = true; }); st.byg.drivhus.lvl = 1; st.ejer.push('bistade');
      st.afgr = KG.CROP_ORDER.slice();
      /* de nye afgrøder i tre trin på de forreste marker, og to af hver modne */
      const nye = ['salat', 'porre', 'agurk', 'squash', 'selleri', 'asparges', 'artiskok', 'graeskar'];
      nye.forEach((id, i) => { [0, 1, 2].forEach((k) => { const p = st.plots[i + k * 8]; if (!p) return; p.crop = id; p.sort = KG.SORTER[id][k % 2].id; const tot = 3600e3; p.sownAt = n - tot * [0.3, 0.7, 1.2][k]; p.readyAt = p.sownAt + tot; p.lusAt = 0; p.gen = 0; }); });
      st.trees.forEach((t, i) => { t.sort = ['paere', 'paere2', 'kirsebaer', 'kirsebaer2', 'aeble', 'aeble2', 'paere', 'kirsebaer'][i]; t.plantet = n - 9e6; t.gen = 2; t.readyAt = i % 2 ? n - 1 : n + 3e6; });
      Object.assign(st.lager, { salat: 6, porre: 5, agurk: 8, squash: 4, selleri: 3, asparges: 4, asparges_hvid: 2, artiskok: 3, graeskar: 2, paere: 10, kirsebaer: 12 });
      KG.save(); });
    const LIST = await page.evaluate(() => window.KG.G.LIST || ['marken', 'frugthaven', 'skovkanten', 'gaarden']);
    await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('marken')); await sleep(2200); await shot(page, 'v301a_' + vp.nm + '_marken');
    await page.evaluate(() => { const G = window.KG.G, c = G.cam.marken; G.fly = null; c.tz = null; c.z = 0.55; }); await sleep(1500); await shot(page, 'v301a_' + vp.nm + '_marken_ude');
    await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('frugthaven')); await sleep(2200);
    await T.waitFor(page, "['paere','paere2','kirsebaer','kirsebaer2'].every((kind) => window.KG.img('tree', { kind, fruit: false, blossom: false, snow: false, seed: 0 }, 1))", 8000); await sleep(1200);
    await shot(page, 'v301a_' + vp.nm + '_frugthaven');
    check2(vp.nm + ': pærer og kirsebær er klar til at blive plukket', await T.G(page, "k.zones().includes('pluk1') && k.zones().includes('pluk3')"));
    /* så-menuen */
    await page.evaluate(() => { const KG = window.KG, st = KG.st; st.plots[40].crop = null; st.plots[40].open = true; KG.open(KG.LAG.saa({ type: 'plot', id: 40 })); }); await sleep(700);
    await shot(page, 'v301a_' + vp.nm + '_saa_side1');
    check2(vp.nm + ': så-menuen har to sider med pile', await T.G(page, "k.zones().includes('saaside_frem') && k.zones().includes('saa_kloever') && !k.zones().includes('saa_salat')"));
    await tap(page, 'saaside_frem', 500); await shot(page, 'v301a_' + vp.nm + '_saa_side2');
    check2(vp.nm + ': side 2 viser de nye afgrøder', await T.G(page, "['salat','porre','agurk','squash','selleri','asparges','artiskok','graeskar'].every((id) => k.zones().includes('saa_' + id))"));
    await tap(page, 'info_porre', 500); await shot(page, 'v301a_' + vp.nm + '_saa_info');
    await tap(page, 'saa_porre', 500); await shot(page, 'v301a_' + vp.nm + '_sort_porre');
    check2(vp.nm + ': sortsvalget for porrer', await T.G(page, "k.zones().includes('sort_sommerporre') && k.zones().includes('sort_vinterporre')"));
    await tap(page, 'sort_vinterporre', 500);
    check2(vp.nm + ': vinterporren er sået', await T.G(page, "st.plots[40].crop === 'porre' && st.plots[40].sort === 'vinterporre'"));
    /* Vidste du-kortet om porren ligger klar */
    check2(vp.nm + ': et Vidste du-kort om porren ligger i køen', await page.evaluate(() => window.KG.cardQueue.includes('porre_familie')));
    /* asparges: første år */
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.open(KG.LAG.mark(5)); }); await sleep(700); await shot(page, 'v301a_' + vp.nm + '_asparges_foerste_aar');
    check2(vp.nm + ': asparges kan graves op', await T.G(page, "k.zones().includes('grav_op')"));
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.open(KG.LAG.trae(7)); KG.st.trees[7].sort = null; }); await sleep(700); await shot(page, 'v301a_' + vp.nm + '_traer');
    check2(vp.nm + ': træpanelet viser tre slags med to sorter hver', await T.G(page, "['aeble','aeble2','paere','paere2','kirsebaer','kirsebaer2'].every((id) => k.zones().includes('sort_' + id))"));
    await tap(page, 'info_kirsebaer', 500); await shot(page, 'v301a_' + vp.nm + '_traer_info');
    await tap(page, 'sort_kirsebaer2', 500);
    check2(vp.nm + ': et Stella-kirsebærtræ er plantet', await T.G(page, "st.trees[7].sort === 'kirsebaer2'"));
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.open(KG.LAG.byg('drivhus')); }); await sleep(700); await shot(page, 'v301a_' + vp.nm + '_drivhus');
    check2(vp.nm + ': drivhuset kan dyrke agurker', await T.G(page, "k.zones().includes('prod_start2')"));
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.open(KG.LAG.lade()); }); await sleep(900); await shot(page, 'v301a_' + vp.nm + '_lade');
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.open(KG.LAG.dyr('hoens')); KG.st.dyr.hoens.n = 2; }); await sleep(700); await shot(page, 'v301a_' + vp.nm + '_hoens');
    check2(vp.nm + ': hønsene viser den rigtige tid', await T.G(page, "k.zones().includes('rigtig_dyr')"));
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); const c = KG.CARDS.find((x) => x.id === 'asparges_aar'); KG.open(KG.LAG.kort(c)); }); await sleep(900); await shot(page, 'v301a_' + vp.nm + '_kort_asparges');
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });
    await page.close();
  }
  check2('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  const alt = fejl + r.failed;
  console.log(alt ? `\n${alt} FEJL (${n + r.count} tjek)` : `\nALT GRØNT (${n + r.count} tjek)`);
  process.exit(alt ? 1 : 0);
})();
