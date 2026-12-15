/* Kløvergården V3.01 del H: samlingen af del A til G.
   Tjekker, at delene spiller sammen, tidslagene (forslag 1), at intet kan købes for rigtige penge (forslag 16),
   og at balance-robotten (forslag 20) når genrens mål. Kører uden browser: node tools/test_v301_samling.cjs */
'use strict';
const B = require('./bot.cjs');
const { KG, SIM, fresh, T0 } = B;
const fs = require('fs'), path = require('path');
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || !info ? '' : ' ' + info)); };
const H = 3600, HMS = 3600e3, C = KG.CROPS;
const NYE = ['salat', 'porre', 'agurk', 'squash', 'selleri', 'asparges', 'artiskok', 'graeskar'];
const hoej = () => { const s = fresh(T0); s.niveau = 30; s.xp = SIM.xpFor(30); s.moenter = 999999; s.blade = 999; s.mat = { halm: 99, kvas: 99, sten: 99, trae: 99 };
  s.afgr = KG.CROP_ORDER.slice(); s.plots.forEach((p) => { p.open = true; }); s.trees[0].sort = 'paere'; s.trees[1].sort = 'kirsebaer'; s.trees[2].sort = 'aeble';
  s.buske[0].sort = 'ribs'; s.dyr.hoens.n = 2; s.dyr.koeer.n = 1; return s; };

console.log('--- del A med del D: nye afgrøder på sedlerne, i grøntkassen og i sæson ---');
{
  const s = hoej(), set = {};
  for (let i = 0; i < 600; i++) { const b = SIM.bestNy(s, T0); Object.keys(b.varer).forEach((k) => { set[k] = 1; }); }
  check('alle otte nye afgrøder kan komme på sedlerne', NYE.every((id) => set[id]), NYE.filter((id) => !set[id]).join());
  check('pærer og kirsebær kan komme på sedlerne', set.paere && set.kirsebaer);
  check('hver ny vare har mindst én modtager', NYE.concat(['paere', 'kirsebaer', 'asparges_hvid']).every((v) => Object.values(KG.MODTAGERE).some((m) => m.varer.includes(v))));
  const gk = SIM.gkVarer(s);
  check('de nye afgrøder, pærer og kirsebær kan komme i grøntkassen', NYE.every((id) => gk.includes(id)) && gk.includes('paere') && gk.includes('kirsebaer'), gk.join());
  check('hvide asparges kommer først på sedlerne, når man har dyrket dem', !SIM.bestVarer(s).includes('asparges_hvid') || s.sorter.hvidasparges);
  s.sorter.hvidasparges = 1;
  check('og så kan de komme på sedlerne', SIM.bestVarer(s).includes('asparges_hvid'));
  const juli = Date.UTC(2026, 6, 10), dec = Date.UTC(2026, 11, 14);
  check('sæson: agurk, squash og salat er i sæson i juli, ikke i december', ['agurk', 'squash', 'salat'].every((id) => KG.iSaeson(id, juli) && !KG.iSaeson(id, dec)));
  check('sæson: porrer er i sæson i december (vinterporre)', KG.iSaeson('porre', dec));
  check('alle nye afgrøder har sæson og rigtig tid fra del A', NYE.every((id) => Array.isArray(C[id].saeson) && C[id].saeson.length && C[id].rigtig));
  const t = node_kaeder(); check('tools/kaeder.cjs finder ingen blindgyder', /Ingen blindgyder/.test(t), t);
}
function node_kaeder() { try { return require('child_process').execFileSync(process.execPath, [path.join(__dirname, 'kaeder.cjs')], { encoding: 'utf8' }); } catch (e) { return String(e.stdout || e.message); } }

console.log('--- del B med del C: portioner koster materialer ---');
{
  const s = hoej(); s.byg.moelle.lvl = 1; s.byg.mejeri.lvl = 1; s.mat = { halm: 2, kvas: 0, sten: 0, trae: 0 };
  const v = SIM.portionNaeste(s, 'moelle');
  check('møllens portion 2 koster halm (KG.PORTION_MAT)', v && v.mat && v.mat.halm === 3, JSON.stringify(v));
  const m0 = s.moenter, b0 = s.blade;
  check('uden halm nok: ingen opgradering, og intet er betalt', SIM.portionKoeb(s, 'moelle', T0).why === 'mat' && s.moenter === m0 && s.blade === b0 && s.mat.halm === 2);
  s.mat.halm = 3;
  check('med halm: opgraderet, og halmen er brugt én gang', SIM.portionKoeb(s, 'moelle', T0).ok && s.mat.halm === 0 && SIM.portion(s, 'moelle') === 2);
  check('mejeriet bruger sten', SIM.portionNaeste(s, 'mejeri').mat.sten === 3);
  check('alle seks huse har et materiale til portionerne', KG.HUSE.every((id) => KG.MAT[KG.PORTION_MAT[id]]));
  check('husenes udvidelser koster også materialer', KG.HUSE.every((id) => KG.BYG[id].lvl.filter((l) => l.udvid).every((l) => l.pris.mat && l.pris.mat.trae)));
  s.lager = {}; s.port.moelle.n = 2;
  check('"sælg overskud" gemmer korn til en hel portion (20 korn til 2 portioner mel)', SIM.behold(s, 'korn') === 20, SIM.behold(s, 'korn'));
}

console.log('--- del F med del A: Ø-mærkets krav tæller med de nye afgrøder ---');
{
  const s = hoej(); s.oe = SIM.oeStart(); s.plots[0].last = 'korn'; s.plots[1].last = 'salat';
  SIM.sow(s, 0, 'salat', T0); SIM.sow(s, 1, 'graeskar', T0);
  check('salat efter hvede og græskar efter salat tæller som sædskifte', s.oe.n.skifte === 2, s.oe.n.skifte);
  s.plots[2].last = 'korn'; SIM.sow(s, 2, 'asparges', T0);
  check('asparges efter hvede tæller som sædskifte', s.oe.n.skifte === 3, s.oe.n.skifte);
  const r = SIM.harvest(s, 2, T0 + 7 * HMS);
  check('asparges bliver stående og tæller ikke som kløver', r.ok && r.igen && s.plots[2].crop === 'asparges' && s.oe.n.kloever === 0);
  SIM.harvest(s, 2, s.plots[2].readyAt);
  SIM.sow(s, 3, 'kloever', T0); SIM.harvest(s, 3, T0 + 3600e3);
  check('kløver tæller stadig', s.oe.n.kloever === 1);
  check('Ø-mærket ganger gårdbutikken og sedlerne med 1,2', (() => { const t = hoej(); t.oe = SIM.oeStart(); const p0 = SIM.butikPris('broed', t), b = { moenter: 100 }; const s0 = SIM.bestBeloen(t, b); t.oe.maerke = T0; return SIM.butikPris('broed', t) === Math.round(C.broed.pris * 1.5 * 1.2) && p0 === Math.round(C.broed.pris * 1.5) && SIM.bestBeloen(t, b) === 120 && s0 === 100; })());
  check('Ø-mærket ganger grøntkassen med 1,2', (() => { const t = hoej(); t.oe = SIM.oeStart(); SIM.gkTjek(t, T0); const a = SIM.gkBeloen(t).moenter; t.oe.maerke = T0; return Math.abs(SIM.gkBeloen(t).moenter - a * 1.2) <= 1; })());
}

console.log('--- del E med del A: snegle på salat ---');
{
  const s = hoej(); s.plots.forEach((p) => { p.crop = null; }); SIM.sow(s, 0, 'salat', T0);
  const ev = SIM.haenderNu(s, T0 + 1000);
  check('en snegl kan sætte sig på salaten', ev.some((e) => e.type === 'snegl_kommer' && e.plot === 0), JSON.stringify(ev));
  const r = SIM.samlSnegl(s, 0, T0 + 2000);
  check('og den kan samles', r && r.ok, JSON.stringify(r));
  check('sneglesplagen rammer også salat', KG.PLAGER.snegle.mark.includes('salat'));
  check('Ottos tip om sneglen passer til både kål og salat', /snegl på marken/.test(fs.readFileSync(path.join(__dirname, '..', 'src/screens/gaard.js'), 'utf8')));
}

console.log('--- del C: naturprojekterne står ikke oven i noget andet ---');
{
  /* naturprojekterne står på Marken og i Frugthaven. Grøntkassen (del D) og Ø-skiltet (del F) står på Gården,
     og ukrudtet (del E) står på markerne */
  const N = KG.NATUR, F = KG.FIELD;
  const rects = (omr) => Object.values(N).filter((x) => x.sted[0] === omr).map((x) => ({ id: x.id, x0: x.sted[1], y0: x.sted[2], x1: x.sted[1] + x.str[0], y1: x.sted[2] + x.str[1] }));
  const over = (a, b) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1;
  const nm = rects('marken'), plots = F.plots.map((p) => ({ id: 'mark' + p.id, x0: p.gx, y0: p.gy, x1: p.gx + (p.w || 1.8), y1: p.gy + (p.d || 1.8) }));
  check('markerne har plads og størrelse (gx, gy, w, d)', plots.every((p) => isFinite(p.x0) && isFinite(p.y1)));
  const ram = []; nm.forEach((a) => plots.forEach((b) => { if (over(a, b)) ram.push(a.id + '/' + b.id); }));
  check('ingen naturprojekter på markerne (hvor ukrudtet kommer)', !ram.length, ram.join());
  check('ingen naturprojekter på Gården (grøntkassen og Ø-skiltet)', !Object.values(N).some((x) => x.sted[0] === 'gaarden'));
  const alle = Object.values(N).map((x) => ({ id: x.id, o: x.sted[0], x0: x.sted[1], y0: x.sted[2], x1: x.sted[1] + x.str[0], y1: x.sted[2] + x.str[1] }));
  const ind = []; alle.forEach((a, i) => alle.slice(i + 1).forEach((b) => { if (a.o === b.o && over(a, b)) ind.push(a.id + '/' + b.id); }));
  check('naturprojekterne står ikke oven i hinanden', !ind.length, ind.join());
}

console.log('--- forslag 1: tidslag ---');
{
  const ting = [];
  KG.CROP_ORDER.concat(['blomst']).forEach((c) => ting.push({ type: 'afgrøde', navn: C[c].navn, s: C[c].tid }));
  Object.values(KG.DYR).forEach((d) => ting.push({ type: 'dyr', navn: d.navn, s: d.tid }));
  Object.values(KG.TREES).forEach((t) => ting.push({ type: 'træ', navn: t.navn, s: t.frugt }));
  Object.values(KG.BUSKE).forEach((t) => ting.push({ type: 'busk', navn: t.navn, s: t.frugt }));
  KG.HUSE.forEach((id) => KG.BYG[id].opskrift.forEach((o) => ting.push({ type: 'forædling', navn: KG.BYG[id].navn, s: o.tid })));
  const lag = [[0, 3 * 60], [10 * 60, 30 * 60], [H, 2 * H], [3 * H, 6 * H]];
  lag.forEach((l) => { const i = ting.filter((x) => x.s >= l[0] && x.s <= l[1]); check(`laget ${l[0] / 60} til ${l[1] / 60} min har mindst én afgrøde, ét dyr eller én forædling`, i.length > 0, ''); });
  check('intet tager over 6 timer (KG.TID_MAX)', ting.every((x) => x.s <= KG.TID_MAX), ting.filter((x) => x.s > KG.TID_MAX).map((x) => x.navn).join());
  check('alle portioner, der kan vælges, holder sig under 6 timer', (() => { const s = hoej(); return KG.HUSE.every((id) => { s.port[id] = { lvl: 3, n: 1 }; return KG.BYG[id].opskrift.every((o, r) => [1, 2, 3, 5].every((q) => !SIM.portionOk(s, id, r, q) || SIM.prodTid(s, id, r, q) <= KG.TID_MAX)); }); })());
  check('byggeri, udvidelser og naturprojekter tager højst 6 timer', Object.values(KG.BYG).every((b) => b.lvl.every((l) => !l.tid || l.tid <= KG.TID_MAX)) && Object.values(KG.NATUR).every((x) => x.tid <= KG.TID_MAX));
}

console.log('--- forslag 16: ingen penge for tid ---');
{
  check('alt i butikken koster kun mønter, kløverblade og materialer fra gården (V3.03)', KG.SHOP.every((i) => Object.keys(i.pris).every((k) => k === 'moenter' || k === 'blade' || k === 'mat')));
  const priser = [];
  Object.values(KG.BYG).forEach((b) => b.lvl.forEach((l) => l.pris && priser.push(l.pris)));
  Object.values(KG.NATUR).forEach((x) => priser.push(x.pris)); KG.REGLER.markPris.forEach((p) => priser.push(p));
  Object.values(KG.DYR).forEach((d) => d.pris.forEach((p) => typeof p === 'object' && priser.push(p)));
  check('alle priser er mønter, kløverblade eller materialer', priser.every((p) => Object.keys(p).every((k) => ['moenter', 'blade', 'mat'].includes(k))));
  const s = hoej(); s.byg.mejeri.lvl = 1; s.lager = { maelk: 8 }; SIM.prodStart(s, 'mejeri', 0, T0); const m0 = s.moenter, b0 = s.blade;
  const r = SIM.prodSkynd(s, 'mejeri', T0);
  check('"gør færdig" koster kun kløverblade', r.ok && s.moenter === m0 && s.blade < b0);
  const src = ['src/core.js', 'src/screens/lag.js', 'src/screens/common.js', 'src/data/shop.js', 'src/screens/gaard.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8')).join('\n');
  check('ingen betaling, kroner, abonnement eller reklame i koden', !/\b(kroner|DKK|abonnement|in-app|PaymentRequest|reklame)\b|paymentrequest/i.test(src.replace(/Intet koster kroner/g, '')));
  check('dagens gave og julegaverne er faste lister (ingen lykkehjul eller tilfældige gaver for penge)', Array.isArray(KG.DAGSGAVER) && Array.isArray(KG.JULGAVER) && KG.SHOP.every((i) => i.type !== 'kasse' && !/tilfældig|overrask/i.test(i.tekst || '')));
  check('powerups udløber ikke: de ligger i kurven, til de bruges', !Object.values(KG.POWER).some((p) => p.udloeb || p.varer));
  check('ingen tilbud med nedtælling i butikken', !KG.SHOP.some((i) => i.udloeb || i.tilbud || i.indtil));
}

console.log('--- forslag 20: balance-robotten ---');
{
  const f = B.dage({ type: 'flittig', dage: 30 }), d = B.dage({ type: 'doven', dage: 30 }), g = B.dage({ type: 'glemsom', dage: 30 });
  check('flittig: niveau 8 til 12 efter første dag', f.maal.niv1 >= 8 && f.maal.niv1 <= 12, f.maal.niv1);
  check('flittig: niveau 17 til 22 efter to uger', f.maal.niv14 >= 17 && f.maal.niv14 <= 22, f.maal.niv14);
  check('flittig: under 30 efter 30 dage (der er stadig noget at gå efter)', f.maal.niv30 < 30, f.maal.niv30);
  check('doven og glemsom: noget vigtigt nyt inden for 2 besøg de første 3 dage', d.maal.maxBesoeg <= 2 && g.maal.maxBesoeg <= 2, d.maal.maxBesoeg + ' ' + g.maal.maxBesoeg);
  check('flittig: noget vigtigt nyt mindst hver 10. time de første 3 dage (V3.04, før 8. genrens 1 til 2 besøg nås ikke med et besøg i timen, se tools/balance_v301.md)', f.maal.maxBesoeg <= 10, f.maal.maxBesoeg);
  /* V3.03 (Kasper 14/12: priserne ned): den dovne har købt alt vigtigt efter cirka tre uger. Før holdt det en måned */
  check('doven: noget vigtigt nyt de første tre uger', d.maal.sidsteVigtige >= 21, d.maal.sidsteVigtige);
  check('doven og glemsom: mønterne hober sig ikke op de første tre uger (V3.03)', !d.maal.hober.some((x) => x <= 21) && !g.maal.hober.some((x) => x <= 21), d.maal.hober.join() + ' / ' + g.maal.hober.join());
  check('flittig: mønterne hober sig ikke op de første 14 dage (V3.03, før 18)', !f.maal.hober.some((x) => x <= 14), f.maal.hober.join());
  check('noget nyt på hvert niveau fra 2 til 27', (() => { for (let L = 2; L <= 27; L++) if (!B.nytPaa(L).length) return false; return true; })());
}

console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)');
process.exit(fejl ? 1 : 0);
