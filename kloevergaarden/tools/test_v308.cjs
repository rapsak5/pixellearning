#!/usr/bin/env node
/* Kløvergården V3.08: alle opskrifter er åbne, og en stor portion uden nok råvarer låser ikke opskriften.
   Kør: node tools/test_v308.cjs */
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM, T0 = B.T0;
let failed = 0, count = 0;
const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
const s = B.fresh(T0); s.niveau = 3; s.xp = SIM.xpFor(3);
KG.HUSE.forEach((id) => { s.byg[id] = { lvl: 1 }; });
/* alle opskrifter er åbne på et lavt niveau */
const alle = KG.HUSE.every((id) => KG.BYG[id].opskrift.every((o) => SIM.opskriftAaben(s, o)));
check('alle opskrifter i alle huse er åbne på niveau 3', alle);
/* mel: portion 5 valgt, kun 12 korn: laver 1 */
s.port = { moelle: { lvl: 3, n: 5 } }; s.lager.korn = 12;
check('mølle på portion 5 med 12 korn: mel kan laves', SIM.kanLave(s, 'moelle', 0));
check('mølle laver 1 portion', SIM.portionFor(s, 'moelle', 0) === 1);
s.lager.korn = 30; check('med 30 korn laves 2 portioner (3 tager over 6 timer)', SIM.portionFor(s, 'moelle', 0) === 2);
let r = SIM.prodStart(s, 'moelle', 0, T0); check('mel startes', r.ok && r.n === 2, JSON.stringify(r));
/* ribsgele: portion 2 valgt, 12 ribs */
s.port.syltehus = { lvl: 1, n: 2 }; s.lager.ribs = 12;
check('syltehus på portion 2 med 12 ribs: ribsgele kan laves', SIM.kanLave(s, 'syltehus', 3));
r = SIM.prodStart(s, 'syltehus', 3, T0); check('ribsgele startes', r.ok && r.n === 1, JSON.stringify(r));
/* rugmel og rugbrød uden at have fået rug som afgrøde */
s.lager.rug = 10; check('rugmel kan laves på niveau 3', SIM.kanLave(s, 'moelle', 1));
s.lager.rugmel = 4; check('rugbrød kan laves på niveau 3', SIM.kanLave(s, 'bageri', 2));
s.lager.kirsebaer = 12; check('kirsebærsyltetøj kan laves på niveau 3', SIM.kanLave(s, 'syltehus', 5));
s.lager.paere = 18; check('pæremost kan laves på niveau 3', SIM.kanLave(s, 'mosteri', 1));
/* mangler man råvarer helt, kan det stadig ikke laves */
s.lager.solbaer = 3; check('3 solbær er for lidt til solbærsyltetøj', !SIM.kanLave(s, 'syltehus', 2));
console.log(`\n${count - failed}/${count} ok`); process.exit(failed ? 1 : 0);
