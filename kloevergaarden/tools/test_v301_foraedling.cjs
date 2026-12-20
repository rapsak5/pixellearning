#!/usr/bin/env node
/* Kløvergården V3.01, del B: forædlingens økonomi.
   Forslag 3 (prisreglen), forslag 4 (portioner) og forslag 5 (mestring). Første del kører uden browser,
   anden del åbner husets panel i hovedløs Chrome og tager skærmbilleder i 844x390 og 667x375.
   Kør:  PUPPETEER=... node tools/test_v301_foraedling.cjs   (UDEN_BROWSER=1 springer anden del over) */
'use strict';
const { KG, SIM, fresh, T0 } = require('./bot.cjs');
const { tabel, afgroeder } = require('./pristabel.cjs');
const H = 3600, HMS = 3600e3;
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); return ok; };
const C = KG.CROPS, R = KG.PRISREGEL;

/* ---------- 1. prisreglen ---------- */
console.log('--- prisreglen ---');
const rows = tabel().filter((r) => !r.afgr);
check('reglen står i data: A og gulv', R && R.A > 0 && R.gulv === 2, JSON.stringify(R));
check('KG.FORAEDL (den gamle faktor pr. vare) er væk', KG.FORAEDL === undefined);
check('alle forædlede varer følger reglen (højst 1 mønt pr. stk. fra)', rows.every((r) => Math.abs(r.p - r.regel) <= 1), rows.filter((r) => Math.abs(r.p - r.regel) > 1).map((r) => r.k + ' ' + r.p + '/' + r.regel).join());
check('ingen vare falder ud af mønstret (A mellem 12 og 24)', rows.every((r) => r.A >= 12 && r.A <= 24), rows.map((r) => r.k + ' ' + r.A.toFixed(1)).join(', '));
check('forædling giver stadig mindst dobbelt værdi (v0.34)', rows.every((r) => r.vaerdi >= 2 * r.ind - r.n), rows.filter((r) => r.vaerdi < 2 * r.ind - r.n).map((r) => r.k).join());
check('varer uden dyre råvarer følger kvadratroden (A = 13)', rows.filter((r) => r.vaerdi > 2 * r.ind + r.n).every((r) => Math.abs(r.A - R.A) < 0.5), rows.map((r) => r.k + ' ' + r.A.toFixed(1)).join(', '));
check('skalaen er holdt: samlet tillæg 2.000 til 2.600 (før 2.279), uden de nye varer fra V3.04 og V3.05', (() => { const s = rows.filter((r) => !['rugmel', 'rugbroed', 'havregryn', 'paeremost', 'syltetoej_kirsebaer', 'syltetoej_stikkelsbaer'].includes(r.k)).reduce((a, r) => a + r.till, 0); return s >= 2000 && s <= 2600; })(), rows.reduce((a, r) => a + r.till, 0));
const mel = rows.find((r) => r.k === 'mel'), ost = rows.find((r) => r.k === 'ost'), smoer = rows.find((r) => r.k === 'smoer');
check('korte varer giver flere mønter pr. minut end lange (smør mod ost)', smoer.prMin > ost.prMin, smoer.prMin.toFixed(2) + ' ' + ost.prMin.toFixed(2));
check('mel er ikke længere næsten gratis (A var 5,1)', mel.A > 12, mel.A.toFixed(1));
check('3 brød er over 7 gange så meget værd som de 10 korn, der blev til melet', 3 * C.broed.pris >= 7 * 10 * C.korn.pris, 3 * C.broed.pris + ' mod ' + 10 * C.korn.pris);
const af = afgroeder();
check('afgrøder: mønter pr. minut falder med længden', af.every((a, i) => !i || a.prMin < af[i - 1].prMin), af.map((a) => a.id + ' ' + a.prMin.toFixed(2)).join(', '));
check('kartofler er rettet (12, før 8)', C.kartoffel.pris === 12, C.kartoffel.pris);
KG.tider('foer'); const kFoer = C.kartoffel.pris; KG.tider('nu');
check('KG.tider(foer) giver stadig de gamle priser', kFoer === KG.PRIS_FOER.kartoffel && C.kartoffel.pris === 12, kFoer);
check('gårdbutikken betaler stadig halvanden gang', SIM.butikPris('mel') === Math.round(C.mel.pris * 1.5));

/* ---------- 2. portioner ---------- */
console.log('--- portioner ---');
const ny = () => { const s = fresh(T0); s.niveau = 30; s.moenter = 999999; s.blade = 999; s.lager = {}; s.mat = { halm: 99, kvas: 99, sten: 99, trae: 99 }; return s; };   // V3.01 del H: del C er flettet ind, så opgraderingen koster også materialer
let s = ny(); s.byg.moelle.lvl = 1;
check('fra start laver huset én ad gangen', SIM.portion(s, 'moelle') === 1 && SIM.portioner(s, 'moelle').join() === '1');
check('en portion, man ikke har, kan ikke vælges', !SIM.vaelgPortion(s, 'moelle', 2).ok);
const nx = SIM.portionNaeste(s, 'moelle');
check('opgraderingen koster mønter, kløverblade og halm (1,5 x renoveringen, 2 blade og 3 halm)', nx.n === 2 && nx.pris.moenter === Math.round(KG.BYG.moelle.lvl[0].pris.moenter * 1.5 / 50) * 50 && nx.pris.blade === 2 && nx.mat && nx.mat.halm === 3, JSON.stringify(nx));
const fattig = ny(); fattig.byg.moelle.lvl = 1; fattig.moenter = 10;
check('uden råd kan huset ikke opgraderes', SIM.portionKoeb(fattig, 'moelle', T0).why === 'raad');
const ikkeBygget = ny();
check('et hus, der ikke er bygget, kan ikke opgraderes', SIM.portionKoeb(ikkeBygget, 'moelle', T0).why === 'ikke_bygget');
const m0 = s.moenter, b0 = s.blade, k1 = SIM.portionKoeb(s, 'moelle', T0);
check('opgrader til 2: betalt (også halmen), og 2 er valgt', k1.ok && SIM.portion(s, 'moelle') === 2 && s.moenter === m0 - nx.pris.moenter && s.blade === b0 - 2 && s.mat.halm === 96, JSON.stringify(k1));
check('2 mel ad gangen tager 3 t 30 x 1,75 rundet ned til halve timer (6 t)', SIM.prodTid(s, 'moelle', 0, 2) === 6 * H, SIM.prodTid(s, 'moelle', 0, 2));
s.lager.korn = 15;
check('V3.08: uden råvarer til hele portionen laves en mindre', SIM.kanLave(s, 'moelle', 0) && SIM.portionFor(s, 'moelle', 0) < SIM.portion(s, 'moelle'));
s.lager.korn = 25;
const p1 = SIM.prodStart(s, 'moelle', 0, T0);
check('portionen bruger dobbelt så meget korn', p1.ok && p1.n === 2 && s.lager.korn === 5 && s.prod.moelle.n === 2, JSON.stringify(p1));
check('pladsen viser dobbelt udbytte', SIM.slotView(s, 'moelle', 0, T0 + H).ud.mel === 8);
const h1 = SIM.prodHent(s, 'moelle', T0 + 6 * HMS);
check('hent giver 8 mel og dobbelt erfaring', h1.ok && SIM.har(s, 'mel') === 8 && h1.xp === KG.XP.hent * 2, JSON.stringify({ mel: SIM.har(s, 'mel'), xp: h1.xp }));
SIM.portionKoeb(s, 'moelle', T0);
check('3 mel tager over 6 timer og kan ikke startes. 3 havregryn kan (V3.04)', SIM.portioner(s, 'moelle').join() === '1,2,3' && !SIM.portionOk(s, 'moelle', 0, 3) && SIM.portionOk(s, 'moelle', 2, 3) && SIM.portionMulig(s, 'moelle', 3));
SIM.vaelgPortion(s, 'moelle', 2);
check('prodStart nægter en portion over 6 timer', SIM.prodStart(s, 'moelle', 0, T0 + 7 * HMS, 3).why === 'lang');
check('én ad gangen kan altid vælges', SIM.vaelgPortion(s, 'moelle', 1).ok && SIM.portion(s, 'moelle') === 1);
const mj = ny(); mj.byg.mejeri.lvl = 1; mj.port = { mejeri: { lvl: 3, n: 1 } };
check('mejeriet: smør i 3 kan (2 t x 2,5 = 5 t), smør i 5 kan ikke (8 t)', SIM.portionOk(mj, 'mejeri', 0, 3) && SIM.prodTid(mj, 'mejeri', 0, 3) === 5 * H && !SIM.portionOk(mj, 'mejeri', 0, 5));
check('mejeriet: ost tager 6 t, så kun én ad gangen', !SIM.portionOk(mj, 'mejeri', 1, 2));
check('mejeriet: 5 kan ikke vælges, fordi ingen opskrift kan nå det', !SIM.portionMulig(mj, 'mejeri', 5) && SIM.portionMulig(mj, 'mejeri', 3));
check('store portioner er hurtigere pr. stk.', KG.PORTION.every((q) => q.tid <= q.n));
/* drivhuset: én såsæd pr. portion */
const dh = ny(); dh.byg.drivhus.lvl = 1; dh.port = { drivhus: { lvl: 1, n: 2 } }; dh.lager.tomat = 1;
const md = dh.moenter, pd = SIM.prodStart(dh, 'drivhus', 0, T0);
check('drivhuset: 2 portioner bruger 1 tomat fra laden og køber 1 frø', pd.ok && !dh.lager.tomat && dh.moenter === md - KG.BYG.drivhus.opskrift[0].froe, JSON.stringify(pd));
check('sælg overskud gemmer råvarer til en hel portion', (() => { const t = ny(); t.byg.moelle.lvl = 1; t.port = { moelle: { lvl: 1, n: 2 } }; return SIM.behold(t, 'korn') === 20; })());
/* materialer fra del C, hvis de findes */
const harMat0 = SIM.harMat, brugMat0 = SIM.brugMat;
let brugt = null;
SIM.harMat = (st, krav) => Object.keys(krav).every((k) => ((st.mat || {})[k] || 0) >= krav[k]);
SIM.brugMat = (st, krav) => { brugt = krav; for (const k in krav) st.mat[k] -= krav[k]; };
const mt = ny(); mt.byg.bageri.lvl = 1; mt.mat = { halm: 1 };
const nm = SIM.portionNaeste(mt, 'bageri');
check('med materialer koster bageriet halm', nm.mat && nm.mat.halm === 3, JSON.stringify(nm));
check('uden nok halm kan det ikke opgraderes', SIM.portionKoeb(mt, 'bageri', T0).why === 'mat');
mt.mat.halm = 5;
check('med halm bliver det opgraderet, og halmen bruges', SIM.portionKoeb(mt, 'bageri', T0).ok && mt.mat.halm === 2 && brugt && brugt.halm === 3);
SIM.harMat = null;
check('uden del C koster det kun mønter og blade', !SIM.portionNaeste(ny(), 'bageri').mat);
SIM.harMat = harMat0; SIM.brugMat = brugMat0;
{ const fm = ny(); fm.byg.moelle.lvl = 1; fm.mat = { halm: 2 }; check('med del C: uden halm nok kan møllen ikke opgraderes, og intet er betalt', SIM.portionKoeb(fm, 'moelle', T0).why === 'mat' && fm.moenter === 999999 && fm.blade === 999 && fm.mat.halm === 2); }

/* ---------- 3. mestring ---------- */
console.log('--- mestring ---');
const ms = ny(); ms.byg.bageri.lvl = 1; ms.lager = { mel: 99, aeg: 99 };
check('fra start har huset 0 stjerner', SIM.mestring(ms, 'bageri') === 0);
SIM.prodStart(ms, 'bageri', 0, T0);
const hm = SIM.prodHent(ms, 'bageri', T0 + 4 * HMS);
check('3 t 30 i bageriet giver 1 stjerne, og Otto får navnet', SIM.mestring(ms, 'bageri') === 1 && hm.stjerne === 1 && hm.mester === 'Bageren', JSON.stringify({ s: hm.stjerne, m: hm.mester }));
check('stjernen tæller kun for bageriet', SIM.mestring(ms, 'moelle') === 0);
const brod0 = ms.moenter, sb = SIM.saelg(ms, 'broed', 3);
check('stjerne 1: brød sælges for 10 % mere', sb.moenter === Math.round(3 * C.broed.pris * 1.1), sb.moenter + ' ' + 3 * C.broed.pris);
check('stjerne 1: også i gårdbutikken', SIM.butikPris('broed', ms) === Math.round(C.broed.pris * 1.5 * 1.1));
check('andre varer sælges som før', SIM.salgFaktor(ms, 'korn') === 1 && SIM.salgFaktor(ms, 'mel') === 1);
void brod0;
const ms2 = ny(); ms2.byg.bageri.lvl = 1; ms2.lager = { mel: 99, aeg: 99 }; ms2.mest = { bageri: 7.9 * H };
SIM.prodStart(ms2, 'bageri', 0, T0); const h2 = SIM.prodHent(ms2, 'bageri', T0 + 4 * HMS);
check('8 timer giver stjerne 2 og halvanden gang erfaring', SIM.mestring(ms2, 'bageri') === 2 && h2.stjerne === 2 && h2.xp === Math.round(KG.XP.hent * 1.5), JSON.stringify({ s: h2.stjerne, xp: h2.xp }));
ms2.mest.bageri = 24 * H;
check('24 timer giver stjerne 3: brød tager 15 % kortere, rundet ned (3 t 30 til 2 t 30)', SIM.mestring(ms2, 'bageri') === 3 && SIM.prodTid(ms2, 'bageri', 0, 1) === 2.5 * H, SIM.prodTid(ms2, 'bageri', 0, 1));
check('med stjerne 3 tager 2 honningkager stadig over 6 timer (5 t 30 x 0,85 x 1,75)', !SIM.portionOk(ms2, 'bageri', 1, 2));
check('mestView viser, hvor langt der er til næste stjerne', (() => { const v = SIM.mestView(ms, 'bageri'); return v.stjerner === 1 && v.naeste === 8 && v.frac > 0 && v.frac < 1; })());
check('et skyndt hus tæller hele tiden med', (() => { const t = ny(); t.byg.mejeri.lvl = 1; t.lager = { maelk: 9 }; SIM.prodStart(t, 'mejeri', 0, T0); SIM.prodSkynd(t, 'mejeri', T0); SIM.prodHent(t, 'mejeri', T0); return t.mest.mejeri === 2 * H; })());
const pm = ny(); pm.plots[0].open = true; pm.plots[0].soil = 0.9; pm.plots[1].open = true; pm.plots[1].soil = 0.5;
check('en mark med sund jord får en lille stjerne', SIM.markStjerne(pm, pm.plots[0]) && !SIM.markStjerne(pm, pm.plots[1]));

/* ---------- 4. gem ---------- */
console.log('--- gem ---');
const g = ny(); g.byg.moelle.lvl = 1; g.port = { moelle: { lvl: 2, n: 2 } }; g.mest = { moelle: 5 * H, bageri: 30 * H }; g.lager.korn = 40;
SIM.prodStart(g, 'moelle', 0, T0);
const g2 = KG.STATE.migrate(JSON.parse(JSON.stringify(g)), T0);
check('portioner, mestring og portionen i pladsen bliver gemt', g2.port.moelle.lvl === 2 && g2.port.moelle.n === 2 && g2.mest.bageri === 30 * H && g2.prod.moelle.n === 2 && g2.prod.moelle.tid === 6 * H, JSON.stringify({ p: g2.port, m: g2.mest, s: g2.prod.moelle }));
const gl = JSON.parse(JSON.stringify(g)); delete gl.port; delete gl.mest; delete gl.prod.moelle.n; delete gl.prod.moelle.tid;
const g3 = KG.STATE.migrate(gl, T0);
check('gamle gem uden felterne virker', JSON.stringify(g3.port) === '{}' && JSON.stringify(g3.mest) === '{}' && SIM.portion(g3, 'moelle') === 1 && SIM.slotView(g3, 'moelle', 0, T0 + 7 * HMS).ud.mel === 4);
const sn = JSON.parse(JSON.stringify(g)); sn.port.moelle = { lvl: 9, n: 7 };
check('et snydt gem bliver rettet', (() => { const x = KG.STATE.migrate(sn, T0); return x.port.moelle.lvl === 3 && x.port.moelle.n === 1; })());

/* ---------- 5. i browseren ---------- */
async function browser() {
  console.log('--- i browseren ---');
  const { setup } = require('./testlib.cjs');
  const T = await setup();
  const { tap, waitScr, shot, sleep, G } = T;
  const now = Date.now();
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 199000, blade: 300, lager: { korn: 30 }, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 60000, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  for (const vp of [{ width: 844, height: 390 }, { width: 667, height: 375 }]) {
    const w = vp.width;
    const page = await T.newPage('?jul=0', { save, vp });
    await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
    await page.evaluate(() => { const KG = window.KG, st = KG.st; KG.tip = () => {}; window.__sagt = []; const s0 = KG.say; KG.say = (t) => { window.__sagt.push(t); return s0(t); };
      ['moelle', 'mosteri', 'bageri', 'mejeri', 'drivhus', 'syltehus'].forEach((id) => { st.byg[id].lvl = 2; st.sete['intro_byg_' + id] = 1; });
      Object.assign(st.lager, { mel: 30, aeg: 20, maelk: 30, korn: 40 }); st.mat = { halm: 20, kvas: 20, sten: 20, trae: 20 }; st.plots[0].soil = 0.95; KG.save(); });   // V3.01 del H: opgraderingen koster også halm (del C)
    await page.evaluate(() => { const KG = window.KG; KG.open(KG.LAG.byg('bageri')); }); await sleep(900);
    const z = await G(page, 'k.zones()');
    check(w + ': panelet har knapperne 1, 2, 3 og 5, opgrader og stjernerne', ['portion1', 'portion2', 'portion3', 'portion5', 'portion_koeb', 'mestring'].every((x) => z.includes(x)), z.filter((x) => /portion|mest/.test(x)).join());
    await tap(page, 'portion2'); await sleep(300);
    check(w + ': en låst portion siger, at huset skal opgraderes', await G(page, 'window.__sagt.slice(-1)[0] === window.KG.MESTRING.siger.portionLaast && !st.port.bageri'));
    await shot(page, 'v301b_01_bageri_' + w);
    await tap(page, 'portion_koeb'); await sleep(500);
    check(w + ': opgrader giver 2 ad gangen', await G(page, 'st.port.bageri.lvl === 1 && window.KG.SIM.portion(st, "bageri") === 2'));
    await tap(page, 'prod_start0'); await sleep(400);
    check(w + ': Start laver 6 brød af 8 mel og 4 æg', await G(page, 'st.prod.bageri.n === 2 && st.lager.mel === 22 && st.lager.aeg === 16'));
    await tap(page, 'prod_start1'); await sleep(300);
    /* V3.07: honningkager i 2 tager over 6 timer. Så laves 1 ad gangen i stedet for at låse opskriften (her mangler der honning) */
    check(w + ': honningkager i 2 er for lange, så huset laver 1 ad gangen', await G(page, 'window.KG.SIM.portionFor(st, "bageri", 1) === 1 && window.__sagt.slice(-1)[0] !== window.KG.MESTRING.siger.lang && (!st.prodX.bageri || !st.prodX.bageri[0] || !st.prodX.bageri[0].readyAt)'));
    await shot(page, 'v301b_02_bageri_portion2_' + w);
    /* mestring: brødet bliver færdigt, og bageriet får sin første stjerne */
    await page.evaluate(() => { const st = window.KG.st; st.prod.bageri.readyAt = Date.now() - 1; });
    await sleep(300);
    await tap(page, 'prod_hent'); await sleep(800);
    check(w + ': Otto siger, at bageren er blevet dygtigere', await G(page, 'window.__sagt.some((t) => /^Bageren er blevet dygtigere\\. Nu får du mere for varerne\\.$/.test(t)) && window.KG.SIM.mestring(st, "bageri") === 1'), await G(page, 'JSON.stringify(window.__sagt.slice(-2))'));
    await page.evaluate(() => { const KG = window.KG, st = KG.st; st.mest.bageri = 30 * 3600; st.port.bageri.lvl = 3; KG.open(KG.LAG.byg('bageri')); }); await sleep(900);
    check(w + ': med 3 stjerner tager 3 brød stadig over 6 timer, og panelet viser Største portion', await G(page, '!window.KG.SIM.portionOk(st, "bageri", 0, 3) && !k.zones().includes("portion_koeb")'));
    await shot(page, 'v301b_03_bageri_tre_stjerner_' + w);
    await page.evaluate(() => { const KG = window.KG; KG.close(KG.top()); KG.open(KG.LAG.byg('mejeri')); }); await sleep(900);
    await shot(page, 'v301b_04_mejeri_' + w);
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); });
    /* stjernerne på gården og på marken */
    const LIST = await page.evaluate(() => window.KG.G.LIST || ['marken', 'frugthaven', 'skovkanten', 'gaarden']);
    await page.evaluate((j) => window.KG.G.flyTo(j, 0.7), LIST.indexOf('gaarden')); await sleep(1800); await shot(page, 'v301b_05_gaarden_stjerner_' + w);
    await page.evaluate((j) => window.KG.G.flyTo(j, 1), LIST.indexOf('marken')); await sleep(1800); await shot(page, 'v301b_06_marken_sund_jord_' + w);
    await page.close();
  }
  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish(); n += 0; if (r.failed) fejl += 0;
}

(async () => {
  if (!process.env.UDEN_BROWSER) await browser();
  console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)');
  process.exit(fejl ? 1 : 0);
})();
