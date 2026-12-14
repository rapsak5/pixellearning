#!/usr/bin/env node
/* Kløvergården V3.01, del D: bestillinger fra rigtige modtagere (forslag 10), ugens grøntkasse (11),
   sæsonvarer (12) og kæder uden blindgyder (13). Først reglerne uden browser, så tavlen, kassen og Gården i Chrome.
   Kør:  PUPPETEER=... node tools/test_v301_bestillinger.cjs      (UDEN_BROWSER=1 springer Chrome over) */
'use strict';
const path = require('path');
const { execFileSync } = require('child_process');
const { KG, SIM, fresh, T0 } = require('./bot.cjs');
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); return ok; };
const C = KG.CROPS, H = 3600e3, MIN = 60e3;
const DEC = Date.UTC(2026, 11, 10, 12), JUN = Date.UTC(2026, 5, 15, 12), APR = Date.UTC(2026, 3, 15, 12);
/* en gård med det meste låst op */
const stor = (niveau) => {
  const s = fresh(T0); s.niveau = niveau; s.xp = SIM.xpFor(niveau); s.afgr = KG.CROP_ORDER.slice();
  s.trees[0].sort = 'aeble'; s.buske.forEach((b, i) => { b.sort = KG.BUSK_ORDER[i % 4]; });
  for (const d in s.dyr) s.dyr[d].n = 1; for (const b in s.byg) s.byg[b].lvl = Math.max(1, s.byg[b].lvl);
  s.ejer.push('bistade', 'biavler'); s.sorter.spelt = 1; s.best = [];
  return s;
};
const vaerdi = (b) => Object.keys(b.varer).reduce((a, v) => a + b.varer[v] * C[v].pris * (b.saeson[v] ? KG.BESTIL.saesonBonus : 1), 0);

console.log('--- sæson (forslag 12) ---');
check('KG.iSaeson: grønkål og kål er i sæson i december', KG.iSaeson('kaal', DEC) && KG.iSaeson('kaal', new Date(DEC)));
check('jordbær er i sæson i juni, ikke i december', KG.iSaeson('jordbaer', JUN) && !KG.iSaeson('jordbaer', DEC));
check('varer uden sæson (ost, æg) er aldrig i sæson', !KG.iSaeson('ost', JUN) && !KG.iSaeson('aeg', DEC) && !KG.iSaeson('findesikke', DEC));
C.kaal.saeson = [5]; const a1 = KG.iSaeson('kaal', DEC), a2 = KG.iSaeson('kaal', Date.UTC(2026, 4, 2)); delete C.kaal.saeson;
check('KG.CROPS[id].saeson (del A) går forud for den midlertidige tabel', !a1 && a2);
check('alle afgrøder og bær har en sæson', ['kloever', 'korn', 'spelt', 'kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'jordbaer', 'aeble', 'ribs', 'solbaer', 'stikkelsbaer', 'hindbaer'].every((v) => KG.saesonMdr(v) && KG.saesonMdr(v).every((m) => m >= 1 && m <= 12)));
check('Otto har en sæsonreplik for hver måned, og december nævner grønkål', [...Array(12)].every((_, i) => !!KG.SAESON_REPLIK[i + 1]) && /Grønkål er i sæson i december/.test(KG.SAESON_REPLIK[12]));

console.log('--- sedler fra modtagere (forslag 10) ---');
check('seks modtagere med navn, farve og replik', KG.MODTAGER_ORDER.length === 6 && KG.MODTAGER_ORDER.every((id) => { const m = KG.MODTAGERE[id]; return m && m.navn && m.farve && m.siger && m.varer.length; }));
check('modtagerne beder kun om varer, der findes', Object.values(KG.MODTAGERE).every((m) => m.varer.every((v) => C[v] && C[v].pris > 0)));
check('bageren vil have mel og æg, skolekøkkenet grøntsager', ['mel', 'aeg'].every((v) => KG.MODTAGERE.bager.varer.includes(v)) && ['kartoffel', 'gulerod', 'kaal'].every((v) => KG.MODTAGERE.skole.varer.includes(v)));
{ const p = [1, 2, 3, 5, 6, 9, 12, 40].map((L) => SIM.bestPladser({ niveau: L }));
  check('antal sedler stiger med niveau op til 6 (2, 3, 4, 5, 6)', p.join() === '2,2,3,3,4,5,6,6', p.join()); }
{ const s = fresh(T0); s.tut = KG.STATE.TUT_DONE; SIM.bestTjek(s, DEC);
  check('niveau 1: to sedler med kløver eller hvede', s.best.length === 2 && s.best.every((b) => Object.keys(b.varer).every((v) => ['kloever', 'korn'].includes(v)) && KG.MODTAGERE[b.fra])); }
{ const s = stor(12); SIM.bestTjek(s, DEC);
  check('niveau 12: seks sedler fra seks forskellige modtagere', s.best.length === 6 && new Set(s.best.map((b) => b.fra)).size === 6, s.best.map((b) => b.fra).join());
  let ok = true, korte = 0, lange = 0, minF = 9, maxF = 0, xpOk = true;
  for (let i = 0; i < 400; i++) {
    const b = SIM.bestNy(s, i % 2 ? DEC : JUN), ks = Object.keys(b.varer), M = KG.MODTAGERE[b.fra];
    if (!M || !ks.every((v) => M.varer.includes(v))) ok = false;
    if (b.type === 'kort') { korte++; if (ks.length !== 1) ok = false; } else { lange++; if (ks.length < 2 || ks.length > 3) ok = false; }
    const f = b.moenter / vaerdi(b); minF = Math.min(minF, f); maxF = Math.max(maxF, f);
    const antal = ks.reduce((a, v) => a + b.varer[v], 0);
    if (b.xp !== KG.BESTIL.xp.fast + Math.round(antal * KG.BESTIL.xp.prStk) + (b.type === 'lang' ? KG.BESTIL.xp.lang : 0)) xpOk = false;
  }
  check('hver vare passer til modtageren, korte sedler har 1 vare, lange 2 eller 3', ok);
  check('både korte og lange sedler', korte > 100 && lange > 60, korte + ' korte, ' + lange + ' lange');
  check('belønningen er 1,1 til 1,3 gange salgsprisen (sæson medregnet)', minF > 1.09 && maxF < 1.31, minF.toFixed(3) + ' til ' + maxF.toFixed(3));
  check('erfaring som før: 3 plus et halvt point pr. stk. (lange 2 mere)', xpOk);
}
{ /* sæson på sedlerne: oftere og 20 % mere */
  const s = stor(12); let apr = 0, dec = 0, flag = true;
  for (let i = 0; i < 600; i++) { const a = SIM.bestNy(s, APR), b = SIM.bestNy(s, DEC);
    if (a.varer.kaal) apr++; if (b.varer.kaal) dec++;
    for (const x of [[a, APR], [b, DEC]]) for (const v in x[0].varer) if (!!x[0].saeson[v] !== KG.iSaeson(v, x[1])) flag = false; }
  check('varer i sæson er mærket på sedlen', flag);
  check('sedlerne beder oftere om varer i sæson (kål i december mod april)', dec > apr * 1.5, dec + ' mod ' + apr);
  const b = { varer: { jordbaer: 5 }, har: {}, saeson: { jordbaer: 1 }, moenter: 0 }, u = { varer: { jordbaer: 5 }, har: {}, saeson: {}, moenter: 0 };
  check('en vare i sæson er 20 % mere værd på sedlen', Math.abs(vaerdi(b) / vaerdi(u) - 1.2) < 1e-9);
}
{ /* afvis og ny seddel efter 10 minutter, uden straf */
  const s = stor(6); SIM.bestTjek(s, DEC); const m0 = s.moenter, b0 = s.blade, x0 = s.xp, first = s.best[0];
  const r = SIM.afvisBest(s, 0, DEC);
  check('en seddel kan afvises', r.ok && s.best.length === 3 && s.best.indexOf(first) < 0 && s.bestVent.length === 1);
  check('ingen straf: mønter, kløverblade og erfaring er de samme', s.moenter === m0 && s.blade === b0 && s.xp === x0);
  check('efter 9 minutter er der stadig kun 3 sedler', SIM.bestTjek(s, DEC + 9 * MIN).length === 3);
  check('efter 10 minutter kommer en ny seddel', SIM.bestTjek(s, DEC + 10 * MIN + 1).length === 4 && s.bestVent.length === 0);
  check('det gamle navn skiftBest afviser også', SIM.skiftBest === SIM.afvisBest);
}
{ /* levering, Ø-mærket */
  const s = stor(6); s.best = [{ varer: { kartoffel: 4 }, har: {}, moenter: 100, xp: 5, fra: 'skole', type: 'kort', saeson: {} }]; s.lager = { kartoffel: 4 };
  const m0 = s.moenter, r = SIM.lever(s, 0);
  check('en fuld seddel leveres fra laden og giver sin belønning', r.ok && s.moenter === m0 + 100 && !s.lager.kartoffel && s.tael.lever_skole === 1);
  s.best = [{ varer: { kartoffel: 4 }, har: {}, moenter: 100, xp: 5, fra: 'skole', type: 'kort', saeson: {} }]; s.lager = { kartoffel: 4 };
  KG.oeFaktor = () => 1.2; const m1 = s.moenter, r2 = SIM.lever(s, 0); delete KG.oeFaktor;
  check('med Ø-mærket ganges belønningen med KG.oeFaktor', r2.ok && s.moenter === m1 + 120 && SIM.bestBeloen(s, { moenter: 100 }) === 100);
}

console.log('--- ugens grøntkasse (forslag 11) ---');
{
  const s = stor(2); check('grøntkassen kommer fra niveau 3', SIM.gkTjek(s, DEC) === null);
  s.niveau = 3; const g = SIM.gkTjek(s, DEC);
  check('niveau 3: en kasse med 6 rum og en uges frist', g && g.rum.length === 6 && g.frist - DEC === 7 * 24 * H);
  check('rummene har grøntsager, frugt, bær eller æg', g.rum.every((r) => SIM.iKasse(r.vare) && r.n >= 2 && r.n <= 10 && !['kloever', 'korn', 'ost'].includes(r.vare)));
  const s9 = stor(12); check('niveau 12: 9 rum', SIM.gkTjek(s9, DEC).rum.length === 9);
  s.lager = {}; const r0 = SIM.gkFyld(s, 0, DEC);
  check('et rum kan ikke fyldes uden varer i laden', !r0.ok && r0.why === 'mangler' && r0.mangler === g.rum[0].n);
  const keep = SIM.behold(s, g.rum[0].vare);
  check('"Sælg overskud" gemmer det, kassen mangler', keep >= g.rum.filter((r) => r.vare === g.rum[0].vare).reduce((a, r) => a + r.n, 0), keep);
  s.lager[g.rum[0].vare] = g.rum[0].n + 1; const x0 = s.xp, r1 = SIM.gkFyld(s, 0, DEC);
  check('et rum fyldes fra laden og giver lidt erfaring', r1.ok && g.rum[0].fyldt && s.lager[g.rum[0].vare] === 1 && s.xp === x0 + KG.GROENTKASSE.xp.rum);
  check('kassen kan ikke sendes, før alle rum er fyldt', SIM.gkSend(s, DEC).why === 'mangler');
  /* fristen går: det, man nåede, giver salgsprisen. Ingen tab */
  const m0 = s.moenter, v0 = g.rum[0].n * C[g.rum[0].vare].pris;
  const g2 = SIM.gkTjek(s, DEC + 7 * 24 * H + 1);
  check('ugen gik: kassen skiftes ud, og det fyldte rum giver salgsprisen', s.moenter === m0 + v0 && g2.rum.every((r) => !r.fyldt) && g2.besked && g2.besked.fyldt === 1);
  check('beskeden hentes én gang', SIM.gkBesked(s).moenter === v0 && SIM.gkBesked(s) === null);
  /* fyld alt og send */
  const T1 = DEC + 8 * 24 * H; g2.rum.forEach((r) => { s.lager[r.vare] = (s.lager[r.vare] || 0) + r.n; });
  g2.rum.forEach((r, i) => SIM.gkFyld(s, i, T1));
  const b = SIM.gkBeloen(s), v1 = SIM.gkVaerdi(g2.rum), m1 = s.moenter, bl = s.blade, rs = SIM.gkSend(s, T1);
  check('fyldt kasse giver mønter (1,5 gange salgsprisen) og kløverblade', rs.ok && s.moenter === m1 + b.moenter && s.blade === bl + b.blade && b.blade >= 2 && b.moenter === Math.round(v1 * 1.5));
  check('efter sendt kasse kommer en ny efter 2 timer', SIM.gkTjek(s, T1 + H).rum === null && SIM.gkTjek(s, T1 + 2 * H + 1).rum.length === 6);
  KG.oeFaktor = () => 1.2; const bo = SIM.gkBeloen(s); delete KG.oeFaktor; const bu = SIM.gkBeloen(s);
  check('Ø-mærket ganges også på kassen', Math.abs(bo.moenter - Math.round(SIM.gkVaerdi(s.gk.rum) * 1.5 * 1.2)) <= 1 && bu.moenter < bo.moenter);
  { let d = 0, a = 0; const s4 = stor(9); for (let i = 0; i < 300; i++) { if (SIM.gkNy(s4, DEC).rum.some((r) => r.vare === 'kaal')) d++; if (SIM.gkNy(s4, APR).rum.some((r) => r.vare === 'kaal')) a++; }
    check('kassen har oftere varer i sæson (kål i december mod april)', d > a * 1.3, d + ' mod ' + a); }
}

console.log('--- gem ---');
{
  const f = fresh(T0); check('ny gård: bestVent tom, ingen kasse endnu', Array.isArray(f.bestVent) && !f.bestVent.length && f.gk === null && f.saesonSagt === '');
  const s = stor(12); SIM.bestTjek(s, DEC); SIM.afvisBest(s, 2, DEC); SIM.gkTjek(s, DEC); s.gk.rum[1].fyldt = true; s.saesonSagt = '2026-12';
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), DEC);
  check('sedler, modtagere, slags og sæson overlever et gem', m.best.length === 5 && m.best.every((b, i) => b.fra === s.best[i].fra && b.type === s.best[i].type && JSON.stringify(b.saeson) === JSON.stringify(s.best[i].saeson)));
  check('den afviste seddel og grøntkassen overlever et gem', m.bestVent.length === 1 && m.gk.rum.length === 9 && m.gk.rum[1].fyldt && m.gk.frist === s.gk.frist && m.saesonSagt === '2026-12');
  const old = JSON.parse(JSON.stringify(fresh(T0))); delete old.bestVent; delete old.gk; delete old.saesonSagt;
  old.best = [{ varer: { mel: 4, aeg: 2 }, har: {}, moenter: 50, xp: 3 }, { varer: { kloever: 5 }, har: { kloever: 2 }, moenter: 30, xp: 3 }];
  const m2 = KG.STATE.migrate(old, DEC);
  check('gamle sedler uden modtager får den, der passer bedst', m2.best[0].fra === 'bager' && m2.best[1].fra === 'nabo' && m2.best[1].har.kloever === 2 && m2.gk === null && Array.isArray(m2.bestVent));
}

console.log('--- kæder (forslag 13) ---');
{
  check('spelt, honning og honningkager kan stå i gårdbutikken', ['spelt', 'honning', 'honningkage'].every((v) => KG.BUTIK_VARER.includes(v)));
  check('spelt og honning kan komme på sedlerne', (() => { const s = stor(12); const v = SIM.bestVarer(s); return v.includes('spelt') && v.includes('honning'); })());
  let out = '', kode = 0;
  try { out = execFileSync(process.execPath, [path.join(__dirname, 'kaeder.cjs')], { encoding: 'utf8' }); } catch (e) { out = String(e.stdout || e); kode = e.status || 1; }
  check('tools/kaeder.cjs finder ingen blindgyder', kode === 0 && /Ingen blindgyder/.test(out), out.trim());
}

/* ---------- i Chrome ---------- */
(async () => {
  if (process.env.UDEN_BROWSER) return slut();
  const { setup } = require('./testlib.cjs');
  const T = await setup();
  const { tap, waitScr, waitLayer, G, shot, sleep } = T;
  const tjek = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : ' ' + info)); };
  const dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate()), now = Date.now();
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const save = { v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 50000, blade: 20, lager: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true, skovkanten: true }, kort: {}, sete: { guide_lade: 1, guide_vaerk: 1, guide_bestil: 1, intro_best: 1 }, m2: 0, tut: 7, kompost: 0, kompostTael: 0, seed: 7, last: now, mute: false, xp: 3400, dag: { sidst: dagKey, stribe: 1 }, haveV26: 1, trees: [] };
  for (const vp of [{ width: 844, height: 390, tag: '844' }, { width: 667, height: 375, tag: '667' }]) {
    const page = await T.newPage('?jul=0', { save, vp });
    await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
    await page.evaluate(() => { const KG = window.KG; window.KG_PLAGER = false; KG.tip = () => {}; KG.G.tips = []; KG.G.tipNu = null; const st = KG.st; st.afgr = KG.CROP_ORDER.slice(); st.dyr.hoens.n = 2; st.dyr.koeer.n = 1; st.best = []; st.bestVent = []; KG.save(); });
    tjek(vp.tag + ': niveau 12 giver 6 sedler', (await G(page, 'st.niveau')) >= 12 && (await G(page, 'KG.SIM.bestTjek(st).length')) === 6);
    await tap(page, 'bestil'); tjek(vp.tag + ': tavlen åbner', await waitLayer(page, 'bestil')); await sleep(900);
    const z = await G(page, 'k.zones()');
    tjek(vp.tag + ': seks sedler med modtager og skraldespand', [0, 1, 2, 3, 4, 5].every((i) => z.includes('modtager_' + i) && z.includes('afvis_' + i)));
    tjek(vp.tag + ': Otto siger, hvad der er i sæson denne måned', await G(page, `KG.said.includes(KG.SAESON_REPLIK[new Date(KG.now()).getMonth() + 1]) && st.saesonSagt !== ''`));
    await shot(page, 'v301d_' + vp.tag + '_01_bestillinger');
    await tap(page, 'modtager_0'); tjek(vp.tag + ': tryk på modtageren: Otto fortæller, hvem det er', await G(page, 'KG.lastSay === KG.MODTAGERE[st.best[0].fra].siger'));
    await tap(page, 'afvis_0'); await sleep(300);
    tjek(vp.tag + ': skraldespanden afviser sedlen, og en plads venter med et ur', (await G(page, 'st.best.length')) === 5 && (await G(page, 'st.bestVent.length')) === 1 && (await G(page, "k.zones().includes('vent_0')")));
    /* gør den første seddel klar og lever den */
    const forv = await page.evaluate(() => { const KG = window.KG, st = KG.st, b = st.best[0]; for (const k in b.varer) st.lager[k] = (st.lager[k] || 0) + b.varer[k]; return { m: st.moenter, b: KG.SIM.bestBeloen(st, b) }; });
    await sleep(400); await shot(page, 'v301d_' + vp.tag + '_02_klar_og_vent');
    await tap(page, 'lever_0'); await sleep(400);
    tjek(vp.tag + ': en klar seddel leveres for sin belønning', (await G(page, 'st.moenter')) === forv.m + forv.b, (await G(page, 'st.moenter')) + ' mod ' + (forv.m + forv.b));
    /* grøntkassen fra tavlen */
    await tap(page, 'til_kasse'); tjek(vp.tag + ': knappen åbner ugens grøntkasse', await waitLayer(page, 'groentkasse')); await sleep(700);
    tjek(vp.tag + ': kassen har 9 rum, og Vidste du om grøntkasser er sat i gang', (await G(page, "k.zones().filter((x) => /^rum_/.test(x)).length")) === 9 && (await G(page, 'st.sete.groentkasse')) === 1);
    await page.evaluate(() => { const st = window.KG.st; st.gk.rum.forEach((r) => { st.lager[r.vare] = (st.lager[r.vare] || 0) + r.n; }); });
    await tap(page, 'rum_0'); await sleep(300);
    tjek(vp.tag + ': tryk på et rum fylder det fra laden', await G(page, 'st.gk.rum[0].fyldt'));
    await page.evaluate(() => { const KG = window.KG; KG.st.gk.rum.forEach((r, i) => { if (i > 0 && i < KG.st.gk.rum.length - 1) KG.SIM.gkFyld(KG.st, i, KG.now()); }); });
    await sleep(400); await shot(page, 'v301d_' + vp.tag + '_03_groentkasse');
    await tap(page, 'rum_8'); await sleep(300);
    const fr = await page.evaluate(() => ({ b: window.KG.st.blade, l: window.KG.SIM.gkBeloen(window.KG.st) }));
    await tap(page, 'kasse_send'); await sleep(500);
    tjek(vp.tag + ': fyldt kasse sendes for kløverblade', (await G(page, 'st.blade')) === fr.b + fr.l.blade && (await G(page, 'st.gk.rum')) === null);
    await sleep(300); await shot(page, 'v301d_' + vp.tag + '_04_kasse_sendt');
    await page.evaluate(() => { const KG = window.KG; while (KG.top && KG.top()) KG.close(KG.top()); KG.st.gk.naeste = 0; KG.st.gk.besked = null; KG.SIM.gkTjek(KG.st, KG.now()); const st = KG.st; st.lager[st.gk.rum[0].vare] = 99; const G2 = KG.G; G2.flyTo(G2.LIST ? G2.LIST.indexOf('gaarden') : 3, 1); });
    await sleep(2400);
    tjek(vp.tag + ': grøntkassen står på Gården med en boble, når et rum kan fyldes', await G(page, "k.zones().includes('groentkasse') && k.zones().includes('kasse_fyld')"));
    await shot(page, 'v301d_' + vp.tag + '_05_gaarden');
    await tap(page, 'groentkasse'); tjek(vp.tag + ': tryk på kassen på Gården åbner den', await waitLayer(page, 'groentkasse'));
    await page.close();
  }
  tjek('ingen fejl i konsollen', T.errors.length === 0, T.errors.join('\n'));
  await T.finish();
  slut();
})().catch((e) => { console.error(e); fejl++; slut(); });
function slut() { console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)'); process.exit(fejl ? 1 : 0); }
