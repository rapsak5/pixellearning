#!/usr/bin/env node
/* Kløvergården V3.18 (Kaspers ønske 26/12 2026): flere bistader, sylteri, ismejeri, slagterbod, kød fra dyrene,
   figentræer, hytteost, sweater og halstørklæde, og skinke og spegepølse i røgeriet.
   Del 1 tjekker reglerne uden browser. Del 2 åbner vinduerne i hovedløs Chrome og trykker på knapperne.
   Kør: NODE_PATH=/opt/npm-tools/node_modules node tools/test_v318.cjs   (KUN_SIM=1 springer browseren over) */
'use strict';
const path = require('path');
const SRC = path.resolve(__dirname, '..', 'src');
global.window = undefined;
for (const f of ['data/crops.js', 'data/areas.js', 'data/shop.js', 'data/opgaver.js', 'data/gaard.js', 'data/materialer.js', 'data/bestil.js', 'data/soeen.js', 'data/udvid.js', 'state.js', 'sim/time.js', 'sim/rules.js', 'sim/events.js', 'sim/plager.js', 'sim/vejr.js', 'sim/raev.js', 'sim/haender.js', 'sim/have.js', 'sim/gaard.js', 'sim/materialer.js', 'sim/bestil.js', 'sim/oemaerke.js', 'sim/soeen.js', 'sim/udvid.js']) require(path.join(SRC, f));
const KG = globalThis.KG, SIM = KG.SIM, C = KG.CROPS, H = 3600e3;
KG.PLAGER_FRA = true; KG.VEJR_FRA = true; KG.RAEV_FRA = true; KG.HAENDER_FRA = true;
let failed = 0, count = 0;
const check = (navn, ok, info) => { count++; if (!ok) failed++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || info == null ? '' : '  ' + info)); return ok; };
const T0 = Date.UTC(2026, 11, 26, 9, 0, 0);
const ny = (nv) => { const s = KG.STATE.fresh(T0); s.tut = KG.STATE.TUT_DONE; s.figur = true; s.navn = 'Ida'; s.niveau = nv || 20; s.xp = SIM.xpFor ? SIM.xpFor(s.niveau) : 0; s.moenter = 60000; s.blade = 60; s.omraader.frugthaven = true; s.omraader.soeen = true; s.last = T0; return s; };
const byg = (s, id) => { s.byg[id].lvl = Math.max(1, s.byg[id].lvl); s.byg[id].doneAt = 0; };
const fyld = (s, m) => { for (const k in m) s.lager[k] = (s.lager[k] || 0) + m[k]; };

/* ---------- varerne ---------- */
const V = KG.V318.varer;
check('21 nye varer med pris', V.length === 21 && V.every((k) => C[k] && C[k].pris > 0 && C[k].navn), V.length + ': ' + V.filter((k) => !(C[k].pris > 0)).join(' '));
check('de nye varer ligger i kølerummet, og figner i laden', V.every((k) => (k === 'figen') !== !!KG.KOELERUM[k]), V.filter((k) => (k === 'figen') === !!KG.KOELERUM[k]).join(' '));
check('alle nye varer har en tekst til oplæsning', V.every((k) => C[k].info && C[k].info.length > 10));
check('ingen tankestreger i de nye tekster', V.every((k) => !/[–—]| - /.test(C[k].info + C[k].navn)) && ['sylteri', 'ismejeri', 'slagterbod'].every((id) => !/[–—]| - /.test(KG.BYG[id].siger + KG.BYG[id].slidt)));
check('sweater og halstørklæde har prisen fra opskriften (ikke dobbelt værdi oven på garnet)', C.sweater.pris === 1400 && C.halstoerklaede.pris === 900, C.sweater.pris + ' ' + C.halstoerklaede.pris);
{
  const alle = []; ['sylteri', 'ismejeri', 'mejeri', 'syltehus', 'spinderi', 'roegeri'].forEach((id) => KG.BYG[id].opskrift.forEach((o) => { if (Object.keys(o.ud).some((k) => C[k].v318)) alle.push([id, o]); }));
  const daarlig = alle.filter(([id, o]) => { let ind = 0, ud = 0; for (const k in o.ind) ind += o.ind[k] * C[k].pris; for (const k in o.ud) ud += o.ud[k] * C[k].pris; return ud <= ind; });
  check('16 nye opskrifter, og forædling giver altid mere end råvarerne', alle.length === 16 && !daarlig.length, alle.length + ' ' + daarlig.map((q) => Object.keys(q[1].ud)[0]).join(' '));
  check('ingen ny opskrift tager over 6 timer', alle.every(([, o]) => o.tid <= 6 * 3600));
}
KG.tider('foer'); KG.tider('nu');
check('priserne står fast efter KG.tider', C.sweater.pris === 1400 && C.sylteagurker.pris > 0 && C.jordbaeris.pris > 2 * C.jordbaer.pris, C.sylteagurker.pris + ' ' + C.jordbaeris.pris);

/* ---------- dyrene: æg eller kød ---------- */
{
  const s = ny(); s.dyr.hoens.n = 4; fyld(s, { korn: 40 });
  check('uden valg giver hønsene æg som før', SIM.dyrP(s, 'hoens').giver === 'aeg' && SIM.dyrP(s, 'hoens').tid === KG.DYR.hoens.tid);
  let r = SIM.dyrValg(s, 'hoens', 1);
  check('sultne høns skifter med det samme', r.ok && !r.senere && SIM.dyrP(s, 'hoens').giver === 'kylling');
  r = SIM.feed(s, 'hoens', T0);
  check('kød tager 4 timer', r.ok && s.dyr.hoens.readyAt - T0 === 4 * H, (s.dyr.hoens.readyAt - T0) / H);
  r = SIM.dyrValg(s, 'hoens', 0);
  check('et skift midt i en omgang gælder først bagefter', r.ok && r.senere && SIM.dyrP(s, 'hoens').giver === 'kylling');
  check('for tidligt: intet at samle', !SIM.collect(s, 'hoens', T0 + 3 * H).ok);
  r = SIM.collect(s, 'hoens', T0 + 4 * H);
  check('hønsene giver kylling, én pr. høne', r.ok && r.vare === 'kylling' && r.n === 4 && SIM.har(s, 'kylling') === 4, JSON.stringify(r));
  check('dyrene bliver på gården', s.dyr.hoens.n === 4);
  check('næste omgang er æg igen', SIM.dyrP(s, 'hoens').giver === 'aeg');
  SIM.feed(s, 'hoens', T0 + 4 * H); r = SIM.collect(s, 'hoens', T0 + 4 * H + KG.DYR.hoens.tid * 1000);
  check('og så kommer der æg', r.ok && r.vare === 'aeg' && r.n === 8, JSON.stringify(r));
  const t = { koeer: ['oksekoed', 2, 6], faar: ['lam', 1, 6], grise: ['skinke', 2, 6] };
  check('køer, får og grise kan give kød og skinke', Object.keys(t).every((id) => { const P = SIM.dyrP(s, id, 1); return P.giver === t[id][0] && P.antal === t[id][1] && P.tid === t[id][2] * 3600; }));
  check('løbeænderne har intet valg', !KG.DYR.loebeaender.valg && !SIM.dyrValg(s, 'loebeaender', 1).ok);
  /* kød giver lidt mindre i timen end det, dyret ellers giver, men mere pr. gang */
  const perTime = (id, i) => { const P = SIM.dyrP(s, id, i); return P.antal * C[P.giver].pris / (P.tid / 3600); }, prGang = (id, i) => { const P = SIM.dyrP(s, id, i); return P.antal * C[P.giver].pris; };
  check('kød giver mindre i timen, men mere pr. gang', ['hoens', 'koeer', 'grise'].every((id) => perTime(id, 1) < perTime(id, 0) && prGang(id, 1) > prGang(id, 0)), ['hoens', 'koeer', 'faar', 'grise'].map((id) => id + ' ' + perTime(id, 0).toFixed(1) + '/' + perTime(id, 1).toFixed(1)).join(', '));
  s.dyr.grise.n = 2; SIM.dyrValg(s, 'grise', 1);
  check('bestillingerne kender det, flokken giver nu', SIM.bestVarer(s).indexOf('skinke') >= 0 && SIM.bestVarer(s).indexOf('kylling') < 0);
  check('fårene: op til 8', KG.DYR.faar.max === 8 && KG.DYR.faar.pris.length === 8, KG.DYR.faar.max + ' ' + KG.DYR.faar.pris.length);
}

/* ---------- bistaderne ---------- */
{
  const s = ny(); s.ejer.push('bistade'); s.ejer.push('biavler'); s.ved.honning = T0;
  check('ét bistade fra start', SIM.bistader(s) === 1 && SIM.bistadePris(s).moenter === 2000);
  let r = SIM.tagHonning(s, T0 + KG.HONNING.hver * 1000);
  check('ét bistade giver 2 honning', r.ok && r.n === 2, JSON.stringify(r));
  const m0 = s.moenter, b0 = s.blade; r = SIM.koebBistade(s);
  check('bistade nr. 2 koster 2.000 mønter og 2 kløverblade', r.ok && r.n === 2 && m0 - s.moenter === 2000 && b0 - s.blade === 2);
  r = SIM.tagHonning(s, T0 + 2 * KG.HONNING.hver * 1000);
  check('to bistader giver 4 honning', r.ok && r.n === 4, JSON.stringify(r));
  SIM.koebBistade(s); SIM.koebBistade(s); SIM.koebBistade(s);
  check('højst 5 bistader', SIM.bistader(s) === 5 && !SIM.bistadePris(s) && !SIM.koebBistade(s).ok);
  r = SIM.tagHonning(s, T0 + 9 * KG.HONNING.hver * 1000);
  check('fem bistader, tre omgange: 30 honning', r.ok && r.n === 30, JSON.stringify(r));
  const u = ny(); check('uden det første bistade kan man ikke købe flere', !SIM.koebBistade(u).ok && SIM.bistader(u) === 0);
}

/* ---------- figentræet ---------- */
{
  const s = ny(16);
  check('figentræet kommer på niveau 17', SIM.traeNiveau('figen') === 17 && !SIM.canPlant(s, 0, 'figen').ok && SIM.canPlant(ny(17), 0, 'figen').ok);
  const f = ny(); let r = SIM.plant(f, 0, 'figen', T0);
  check('plant et figentræ', r && r.ok, JSON.stringify(r));
  check('figner sætter frugt uden bier og uden en anden sort', SIM.pollination(f, 'figen') === 1 && SIM.pollination(f, 'aeble') < 1);
  r = SIM.pick(f, 0, T0 + 3 * H + 1000);
  check('første høst: 12 figner i laden', r.ok && r.vare === 'figen' && r.n === 12 && SIM.har(f, 'figen') === 12, JSON.stringify(r));
  byg(f, 'syltehus'); const ri = KG.BYG.syltehus.opskrift.findIndex((o) => o.ud.syltetoej_figen);
  r = SIM.prodStart(f, 'syltehus', ri, T0 + 4 * H, 1);
  check('syltehuset koger figensyltetøj', r.ok && SIM.har(f, 'figen') === 4, JSON.stringify(r));
  r = SIM.prodHent(f, 'syltehus', T0 + 7 * H + 1000);
  check('to glas figensyltetøj', r.ok && SIM.har(f, 'syltetoej_figen') === 2);
  check('figner kan stå i gårdbutikken i kasser', KG.BUTIK_VARER.indexOf('figen') >= 0 && SIM.hyldePlads('figen') === 20);
}

/* ---------- husene ---------- */
{
  const s = ny(); ['sylteri', 'ismejeri', 'mejeri', 'spinderi', 'roegeri'].forEach((id) => byg(s, id));
  fyld(s, { agurk: 20, loeg: 20, kaal: 20, maelk: 40, jordbaer: 20, hindbaer: 20, kirsebaer: 20, honning: 10, aeg: 20, garn: 12, skinke: 10, bacon: 10, oksekoed: 10, lam: 10, kylling: 10, braende: 20 });
  check('sylteriet og ismejeriet er huse med to pladser fra start', KG.HUSE.indexOf('sylteri') >= 0 && KG.HUSE.indexOf('ismejeri') >= 0 && SIM.pladser(s, 'sylteri', T0) === 2 && SIM.pladser(s, 'ismejeri', T0) === 2);
  check('de kan udvides tre gange', KG.BYG.sylteri.lvl.length === 4 && KG.BYG.ismejeri.lvl.length === 4 && KG.BYG.sylteri.lvl[3].udvid);
  check('sylteriet kommer på niveau 9, ismejeriet på 10, slagterboden på 9', (KG.NIVEAU[9].byg || []).indexOf('sylteri') >= 0 && (KG.NIVEAU[10].byg || []).indexOf('ismejeri') >= 0 && (KG.NIVEAU[9].byg || []).indexOf('slagterbod') >= 0);
  const lav = (id, ud, timer) => {
    const r = KG.BYG[id].opskrift.findIndex((o) => o.ud[ud]); if (r < 0) return 'ingen opskrift';
    while (SIM.prodHent(s, id, T0 + 99 * H).ok) { /* ryd pladserne */ }
    Object.keys(s.prod).forEach((k) => { if (k === id) s.prod[k] = { r: 0, startAt: 0, readyAt: 0 }; }); if (s.prodX[id]) s.prodX[id].forEach((p) => { p.readyAt = 0; p.startAt = 0; });
    const a = SIM.prodStart(s, id, r, T0, 1); if (!a.ok) return 'start: ' + a.why;
    if (a.readyAt - T0 !== timer * H) return 'tid ' + (a.readyAt - T0) / H;
    const foer = SIM.har(s, ud), h = SIM.prodHent(s, id, a.readyAt); if (!h.ok) return 'hent: ' + h.why;
    return SIM.har(s, ud) - foer === KG.BYG[id].opskrift[r].ud[ud] ? '' : 'antal ' + (SIM.har(s, ud) - foer);
  };
  [['sylteri', 'sylteagurker', 3], ['sylteri', 'syltede_loeg', 3], ['sylteri', 'surkaal', 5], ['ismejeri', 'jordbaeris', 2], ['ismejeri', 'hindbaeris', 2], ['ismejeri', 'kirsebaeris', 2], ['ismejeri', 'honningis', 2.5],
    ['mejeri', 'hytteost', 1], ['spinderi', 'halstoerklaede', 3], ['spinderi', 'sweater', 5], ['roegeri', 'roeget_skinke', 4], ['roegeri', 'spegepoelse', 6], ['roegeri', 'saltkoed', 3], ['roegeri', 'roeget_lam', 5], ['roegeri', 'roeget_kylling', 3]
  ].forEach(([id, ud, t]) => { const fejl = lav(id, ud, t); check(KG.BYG[id].navn + ' laver ' + C[ud].navn.toLowerCase() + ' på ' + String(t).replace('.', ',') + ' t', !fejl, fejl); });
  check('de gamle opskrifter står, hvor de stod', KG.BYG.mejeri.opskrift[0].ud.smoer === 2 && KG.BYG.mejeri.opskrift[1].ud.ost === 2 && KG.BYG.spinderi.opskrift[0].ud.garn === 1 && KG.BYG.roegeri.opskrift[0].ud.saltfisk === 2 && KG.BYG.syltehus.opskrift[0].ud.syltetoej_jordbaer === 2);
  check('husenes gamle replikker er ikke rørt (lydfilerne passer)', KG.BYG.mejeri.siger === 'Mejeriet laver smør og ost af mælk. Osten skal modne længe.' && /^Spinderiet spinder uld fra fårene til garn\. Garnet kan sælges/.test(KG.BYG.spinderi.siger));
}

/* ---------- slagterboden ---------- */
{
  const s = ny(); fyld(s, { skinke: 8, spegepoelse: 3, broed: 4 });
  check('slagterboden er ikke bygget: ingen hylder', SIM.sbHylder(s, T0) === 0 && !SIM.sbStil(s, 0, 'skinke', null, T0).ok);
  byg(s, 'slagterbod');
  check('tre hylder fra start, 5 og 7 med udvidelserne', SIM.sbHylder(s, T0) === 3 && KG.BYG.slagterbod.lvl[1].hylder === 5 && KG.BYG.slagterbod.lvl[2].hylder === 7);
  check('kun kød og pølser kan stå der', !SIM.sbStil(s, 0, 'broed', null, T0).ok && SIM.sbKan(s).join() === 'skinke,spegepoelse', SIM.sbKan(s).join());
  let r = SIM.sbStil(s, 0, 'skinke', null, T0);
  check('5 skinker på hylden, 3 tilbage i laden', r.ok && r.n === 5 && SIM.har(s, 'skinke') === 3);
  r = SIM.sbStil(s, 1, 'spegepoelse', null, T0);
  check('alle 3 spegepølser på hylde 2', r.ok && r.n === 3 && !s.lager.spegepoelse);
  const m0 = s.moenter; let v = SIM.sbView(s, T0 + 30 * 3600e3);
  const venter = 5 * SIM.butikPris('skinke', s) + 3 * SIM.butikPris('spegepoelse', s);
  check('kunderne køber det hele, også mens man er væk', v.kasse === venter && v.tomme === 3, v.kasse + ' mod ' + venter);
  check('de betaler halvanden gang ladens pris', SIM.butikPris('skinke', s) === Math.round(C.skinke.pris * 1.5));
  r = SIM.sbKasse(s, T0 + 30 * 3600e3);
  check('pengene hentes i kassen', r.ok && s.moenter - m0 === venter && s.slagter.kasse === 0);
  check('gårdbutikken er urørt', s.butik.kasse === 0 && s.butik.hylder.every((h) => !h.vare));
  SIM.sbStil(s, 0, 'skinke', null, T0 + 31 * 3600e3); r = SIM.sbTom(s, 0, T0 + 31 * 3600e3);
  check('en hylde kan tømmes tilbage i laden', r.ok && SIM.har(s, 'skinke') === 3);
  check('SIM.BUTIK har samme greb for begge butikker', ['gaard', 'slagter'].every((k) => ['view', 'kan', 'stil', 'tom', 'kasse', 'hylder'].every((f) => typeof SIM.BUTIK[k][f] === 'function')));
}

/* ---------- gem og hent ---------- */
{
  const s = ny(); s.ejer.push('bistade'); s.bistader = 3; byg(s, 'slagterbod'); fyld(s, { oksekoed: 6 }); SIM.sbStil(s, 2, 'oksekoed', null, T0); s.slagter.kasse = 120;
  s.dyr.koeer.n = 2; SIM.dyrValg(s, 'koeer', 1); fyld(s, { kloever: 20 }); SIM.feed(s, 'koeer', T0); SIM.dyrValg(s, 'koeer', 0);
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0 + 1000);
  check('gemmet husker bistader, slagterbod og dyrenes valg', m.bistader === 3 && m.slagter.kasse === 120 && m.slagter.hylder[2].vare === 'oksekoed' && m.slagter.hylder[2].n === 5 && m.dyr.koeer.v === 0 && m.dyr.koeer.pv === 1 && SIM.dyrP(m, 'koeer').giver === 'oksekoed', JSON.stringify([m.bistader, m.slagter, m.dyr.koeer]));
  const gl = JSON.parse(JSON.stringify(s)); delete gl.bistader; delete gl.slagter; delete gl.byg.sylteri; delete gl.byg.ismejeri; delete gl.byg.slagterbod; for (const k in gl.dyr) { delete gl.dyr[k].v; delete gl.dyr[k].pv; }
  const g = KG.STATE.migrate(gl, T0 + 1000);
  check('et gem fra V3.17 åbner uden det nye', g.bistader === 0 && g.slagter.hylder.length === 0 && g.byg.sylteri.lvl === 0 && g.byg.slagterbod.lvl === 0 && g.dyr.koeer.v === 0 && SIM.dyrP(g, 'koeer').giver === 'maelk' && g.moenter === s.moenter);
}

console.log('\n' + (failed ? failed + ' FEJL' : 'Alt grønt') + ' i reglerne (' + count + ' tjek)');
if (process.env.KUN_SIM) process.exit(failed ? 1 : 0);

/* ---------- del 2: i browseren ---------- */
const T = require('./testlib.cjs');
(async () => {
  const L = await T.setup(), { sleep, waitScr, G } = L;
  const c2 = check;
  const page = await L.newPage('?jul=0');
  await page.evaluate(() => {
    const KG = window.KG, st = KG.st, SIM = KG.SIM; st.tut = KG.STATE.TUT_DONE; st.figur = true; st.navn = 'Alma'; st.gaard = 'Engly'; st.niveau = 20; st.xp = SIM.xpFor(20); st.moenter = 50000; st.blade = 80;
    ['frugthaven', 'skovkanten', 'soeen'].forEach((a) => { st.omraader[a] = true; });
    ['frugthaven', 'hoens', 'faar', 'koeer', 'loebeaender', 'grise', 'soeen', 'lade', 'vaerk'].forEach((k) => { st.sete['guide_' + k] = 1; });
    for (const k in st.dyr) st.dyr[k].n = 2;
    st.ejer.push('bistade'); st.ejer.push('biavler'); Object.keys(KG.BYG).forEach((k) => { st.byg[k].lvl = 1; st.byg[k].doneAt = 0; });
    Object.keys(KG.CROPS).forEach((k) => { if (KG.CROPS[k].pris) st.lager[k] = 12; });
    st.trees[0].sort = 'figen'; st.trees[0].plantet = KG.now() - 9e7; st.trees[0].readyAt = KG.now() - 1000;
    SIM.soeSikr(st, KG.now()); KG.save();
  });
  await page.evaluate(() => window.KG.go('gaard')); await waitScr(page, 'gaard'); await sleep(1500); await L.answerCard(page);
  const ryd = () => page.evaluate(() => { const KG = window.KG; while (KG.top()) KG.close(); if (KG.G) { KG.G.tipNu = null; KG.G.tips.length = 0; KG.G.tips.push = () => 0; } });
  const rammer = (n) => page.evaluate((nn) => { const z = window.KG.zones(), q = z.filter((a) => a.name === nn).pop(); if (!q) return 'mangler'; const x = q.x + q.w / 2, y = q.y + q.h / 2; if (x < 0 || y < 0 || x > window.KG.LW || y > window.KG.H) return 'uden for skærmen'; return z.filter((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h).pop().name; }, n);
  const lag = () => page.evaluate(() => { const l = window.KG.top(); return l ? l.name + (l.hvem ? ':' + l.hvem : '') + (l.id ? ':' + l.id : '') : ''; });

  /* de nye varer er tegnet, og ingen af dem er en lyserød pladsholder */
  const art = await page.evaluate(() => { const KG = window.KG; return KG.V318.varer.map((k) => { const s = KG.ART.sprite('item', { kind: k }); return [k, !!(s && (s.png || (s.svg && s.svg.length > 200))), !!(s && s.svg && /ff4fa8/.test(s.svg))]; }); });
  c2('alle 21 nye varer har en tegning', art.every((a) => a[1]), art.filter((a) => !a[1]).map((a) => a[0]).join(' '));
  c2('ingen lyserøde pladsholdere', art.every((a) => !a[2]) && await page.evaluate(() => ['sylteri', 'ismejeri', 'slagterbod'].every((k) => [false, true].every((r) => { const s = window.KG.ART.sprite('bygning', { kind: k, ruin: r }); return s && s.png && !/ff4fa8/.test(s.svg || ''); })) && !!window.KG.ART.sprite('tree', { kind: 'figen', fruit: true }).png));

  /* Skovkanten: knappen ved folden, valget og ismejeriet */
  await page.evaluate(() => window.KG.G.flyTo(2, 0.6)); await sleep(1700); await L.answerCard(page); await ryd(); await sleep(200);
  for (const id of ['hoens', 'koeer', 'faar', 'grise']) { const r = await rammer('valg_' + id); c2('knappen med det, ' + id + ' giver, kan trykkes på', r === 'valg_' + id, r); }
  c2('plusknapperne ved foldene er stadig fri', (await Promise.all(['hoens', 'koeer', 'grise', 'faar'].map((id) => rammer('flere_' + id)))).every((r, i) => r === 'flere_' + ['hoens', 'koeer', 'grise', 'faar'][i]));
  await L.tap(page, 'valg_grise', 600);
  c2('et tryk åbner grisenes vindue', await lag() === 'dyr:grise', await lag());
  await L.shot(page, 'v318_grise');
  await L.tap(page, 'dyrvalg1', 500);
  c2('et tryk på Skinke skifter grisene', await G(page, 'st.dyr.grise.v') === 1 && await page.evaluate(() => window.KG.SIM.dyrP(window.KG.st, 'grise').giver) === 'skinke');
  await L.tap(page, 'giv_mad', 600); await ryd();
  c2('grisene er fodret og giver skinke om 6 timer', await page.evaluate(() => { const f = window.KG.st.dyr.grise; return f.pv === 1 && Math.round((f.readyAt - f.fedAt) / 3600e3) === 6; }));
  await page.evaluate(() => { window.KG.st.dyr.grise.readyAt = window.KG.now() - 1000; }); await sleep(300);
  const sk0 = await G(page, 'st.lager.skinke || 0'); await L.tap(page, 'saml_grise', 900); await ryd();
  c2('et tryk på boblen samler skinken', await G(page, 'st.lager.skinke || 0') === sk0 + 4, sk0 + ' -> ' + await G(page, 'st.lager.skinke || 0'));
  await sleep(300); await ryd(); await L.shot(page, 'v318_skovkanten');
  c2('ismejeriet kan trykkes på', /ismejeri/.test(await rammer('byg_tap_ismejeri')), await rammer('byg_tap_ismejeri'));
  await page.evaluate(() => window.KG.G.tapByg('ismejeri')); await sleep(700);
  c2('ismejeriets vindue åbner', await lag() === 'byg:ismejeri', await lag()); await L.shot(page, 'v318_ismejeri');
  await L.tap(page, 'prod_start0', 600);
  c2('Start laver jordbæris', await page.evaluate(() => { const p = window.KG.st.prod.ismejeri; return !!p && p.readyAt > window.KG.now() && window.KG.BYG.ismejeri.opskrift[p.r].ud.jordbaeris === 3; }));
  await ryd();

  /* Gården: slagterboden og fanerne */
  await page.evaluate(() => window.KG.G.flyTo(3, 1)); await sleep(1700); await L.answerCard(page); await ryd(); await sleep(200);
  c2('slagterboden står på Gården og kan trykkes på', /slagterbod/.test(await rammer('byg_tap_slagterbod')), await rammer('byg_tap_slagterbod'));
  c2('gårdbutikken kan stadig trykkes på', /gaardbutik|hylde_tom|kasse/.test(await rammer('byg_tap_gaardbutik')), await rammer('byg_tap_gaardbutik'));
  await L.shot(page, 'v318_gaarden');
  await page.evaluate(() => window.KG.G.tapByg('gaardbutik')); await sleep(700);
  c2('gårdbutikken åbner som før', await lag() === 'gaardbutik:gaard', await lag());
  await L.tap(page, 'fane_slagter', 700);
  c2('fanen skifter til slagterboden', await lag() === 'gaardbutik:slagter', await lag());
  await L.tap(page, 'hylde0', 500); await L.shot(page, 'v318_slagter_vaelg');
  await L.tap(page, 'butik_vare_spegepoelse', 500);
  c2('spegepølse står på slagterbodens hylde', await page.evaluate(() => { const h = window.KG.st.slagter.hylder[0]; return h && h.vare === 'spegepoelse' && h.n === 5; }) && await G(page, 'st.butik.hylder.every((h) => !h.vare)'));
  await L.shot(page, 'v318_slagterbod');
  await L.tap(page, 'fane_gaard', 700);
  c2('og fanen går tilbage til gårdbutikken', await lag() === 'gaardbutik:gaard', await lag());
  await ryd();
  await page.evaluate(() => { const KG = window.KG; KG.st.slagter.kasse = 300; }); await sleep(400);
  const m0 = await G(page, 'st.moenter'); await L.tap(page, 'kasse_slagter', 900); await ryd();
  c2('møntboblen over slagterboden henter kassen', await G(page, 'st.moenter') === m0 + 300 && await G(page, 'st.slagter.kasse') === 0, m0 + ' -> ' + await G(page, 'st.moenter'));

  /* Frugthaven: bistaderne og figentræet */
  await page.evaluate(() => window.KG.G.flyTo(1, 0.6)); await sleep(1700); await L.answerCard(page); await ryd(); await sleep(200);
  c2('plusset ved bistadet kan trykkes på', await rammer('flere_bistader') === 'flere_bistader', await rammer('flere_bistader'));
  await L.tap(page, 'flere_bistader', 700);
  c2('bistadernes vindue åbner', await lag() === 'bistader', await lag());
  await L.tap(page, 'koeb_bistade', 600); await L.shot(page, 'v318_bistader');
  c2('et bistade mere er købt', await page.evaluate(() => window.KG.SIM.bistader(window.KG.st)) === 2 && await G(page, 'st.moenter') < m0 + 300);
  await ryd(); await sleep(400); await L.shot(page, 'v318_frugthaven');
  await page.evaluate(() => window.KG.open(window.KG.LAG.trae(5))); await sleep(700); await L.shot(page, 'v318_plant');
  const kort = await page.evaluate(() => window.KG.zones().filter((z) => /^sort_/.test(z.name)).map((z) => [z.name, Math.round(z.x), Math.round(z.x + z.w)])), LW = await page.evaluate(() => window.KG.LW);
  c2('syv træer i vinduet, og alle er inden for skærmen', kort.length === 7 && kort.every((k) => k[1] >= 0 && k[2] <= LW), JSON.stringify(kort) + ' LW ' + LW);
  await ryd();

  /* Marken: sylteriet */
  await page.evaluate(() => window.KG.open(window.KG.LAG.byg('sylteri'))); await sleep(700);
  await L.tap(page, 'prod_start2', 600); await L.shot(page, 'v318_sylteri');
  c2('sylteriet laver surkål', await page.evaluate(() => { const p = window.KG.st.prod.sylteri; return !!p && p.readyAt > window.KG.now() && !!window.KG.BYG.sylteri.opskrift[p.r].ud.surkaal; }));
  await ryd();
  c2('sylteriet står på Marken', await page.evaluate(() => { const q = window.KG.BYG_PLADS.sylteri; return q && q[0] === 'marken'; }));

  c2('ingen fejl i konsollen', L.errors.length === 0, L.errors.slice(0, 5).join(' | '));
  await L.finish();
  console.log('\n' + (failed ? failed + ' FEJL' : 'Alt grønt') + ' (' + count + ' tjek)');
  process.exit(failed ? 1 : 0);
})();
