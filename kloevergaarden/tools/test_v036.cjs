/* Kløvergården v0.36 (Kaspers ønske 13/12): bygninger og udvidelser billigere og hurtigere, kortere forædling,
   æblemost det halve, gårdbutikken med 5 hylder fra start. Kører uden browser: node tools/test_v036.cjs */
'use strict';
const { KG, SIM, fresh, T0 } = require('./bot.cjs');
let fejl = 0, n = 0;
const check = (navn, ok, info) => { n++; if (!ok) fejl++; console.log((ok ? 'ok   ' : 'FEJL ') + navn + (ok || !info ? '' : ' ' + info)); };

KG.tider('foer');
const foer = {}; Object.keys(KG.BYG).forEach(id => { foer[id] = KG.BYG[id].lvl.map(l => ({ p: l.pris && l.pris.moenter, b: l.pris && l.pris.blade, t: l.tid })); });
const foerOp = KG.BYG.mosteri.opskrift[0].tid, foerMel = KG.BYG.moelle.opskrift[0].tid;
KG.tider('nu');
const nuOp = KG.BYG.mosteri.opskrift[0].tid, nuMel = KG.BYG.moelle.opskrift[0].tid;

const ren = KG.BYG.mosteri.lvl[0].pris.moenter, udv = KG.BYG.mosteri.lvl[1].pris.moenter;
check('renovering 20 % billigere (mosteri 2.000 til 1.600)', ren === 1600, ren);
check('udvidelse 30 % billigere (mosteri 4.000 til 2.800 efter V3.03, før 6.000 til 4.200)', udv === 2800, udv);
check('kløverbladene er de samme', KG.BYG.mosteri.lvl[1].pris.blade === foer.mosteri[1].b);
check('siloens trin er 30 % billigere (800 til 550)', KG.BYG.silo.lvl[1].pris.moenter === 550, KG.BYG.silo.lvl[1].pris.moenter);
check('fuglekasser 20 % billigere', KG.BYG.fuglekasser.lvl[0].pris.moenter === 250, KG.BYG.fuglekasser.lvl[0].pris.moenter);

/* tiderne: sammenlign med v0.35's tider (TID_OP) */
const v35 = s => KG.TID_OP(s);
check('renovering tager 20 % kortere tid', Math.abs(KG.BYG.mosteri.lvl[0].tid - v35(foer.mosteri[0].t) * 0.8) <= 150, KG.BYG.mosteri.lvl[0].tid);
const halv = (s) => s >= 3600 ? Math.min(6 * 3600, Math.floor(s / 1800) * 1800) : s;   // v0.36b
check('udvidelse tager 30 % kortere tid, rundet ned til halve timer', KG.BYG.mosteri.lvl[1].tid === halv(v35(foer.mosteri[1].t) * 0.7), KG.BYG.mosteri.lvl[1].tid);
check('æblemost tager det halve, rundet ned (4 t 30)', nuOp === 4.5 * 3600, nuOp);
check('mel tager en fjerdedel kortere, rundet ned (3 t 30)', nuMel === 3.5 * 3600, nuMel);
/* v0.36b: intet over 6 timer */
const alle = [];
Object.values(KG.CROPS).forEach((c) => alle.push(c.tid || 0));
[KG.TREES, KG.BUSKE].forEach((M) => Object.values(M).forEach((x) => alle.push(x.vokse || 0, x.frugt || 0)));
Object.values(KG.DYR).forEach((d) => alle.push(d.tid || 0));
Object.values(KG.BYG).forEach((B) => { B.lvl.forEach((l) => alle.push(l.tid || 0)); (B.opskrift || []).forEach((o) => alle.push(o.tid || 0)); });
check('intet tager over 6 timer', Math.max(...alle) <= 6 * 3600, Math.max(...alle));
check('alt fra 1 time er hele halve timer', alle.every((s) => s < 3600 || s % 1800 === 0), alle.filter((s) => s >= 3600 && s % 1800).join());
check('osten tager 6 t (før 14 t 20)', KG.BYG.mejeri.opskrift[1].tid === 6 * 3600, KG.BYG.mejeri.opskrift[1].tid);
KG.tider('foer'); check('KG.tider(foer) giver de gamle priser og tider', KG.BYG.mosteri.lvl[0].pris.moenter === 2000 && KG.BYG.mosteri.opskrift[0].tid === foerOp); KG.tider('nu');

/* gårdbutikken */
check('gårdbutikken har 3 trin: 5, 7 og 9 hylder', KG.BYG.gaardbutik.lvl.map(l => l.hylder).join() === '5,7,9');
const st = fresh(); st.niveau = 10; st.moenter = 99999; st.blade = 50;
const r = SIM.bygStart(st, 'gaardbutik', T0);
check('gårdbutikken kan bygges', r.ok, JSON.stringify(r));
check('5 hylder fra start', SIM.hylder(st, T0 + 3 * 3600e3) === 5, SIM.hylder(st, T0 + 3 * 3600e3));

/* gamle gem med gårdbutik på trin 4 (9 hylder) giver trin 3 (9 hylder) */
const o = JSON.parse(JSON.stringify(st)); o.byg.gaardbutik = { lvl: 4, doneAt: 0 };
const s2 = KG.STATE.migrate(o);
if (s2) check('gammelt gem med 9 hylder har stadig 9', SIM.hylder(s2, T0) === 9, SIM.hylder(s2, T0));

console.log(fejl ? '\nFEJL: ' + fejl + ' af ' + n : '\nALT GRØNT (' + n + ' tjek)');
process.exit(fejl ? 1 : 0);
