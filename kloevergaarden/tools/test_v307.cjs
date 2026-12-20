#!/usr/bin/env node
/* Kløvergården V3.07: bestillinger kun på varer, man kan skaffe, og for lange portioner låser ikke opskriften.
   Kør: node tools/test_v307.cjs */
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM, T0 = B.T0;
let failed = 0, count = 0;
const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; };
function gaard(L, o = {}) {
  const s = B.fresh(T0); s.niveau = L; s.xp = SIM.xpFor(L);
  s.afgr = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), T0).afgr;
  for (let l = 1; l <= L; l++) { const n = KG.NIVEAU[l] || {}; (n.byg || []).forEach((id) => { if (!(o.uden || []).includes(id)) s.byg[id] = { lvl: 1 }; }); if (n.dyr && s.dyr[n.dyr]) s.dyr[n.dyr].n = 1; }
  if (L >= 5) s.byg.syltehus = { lvl: 1 };
  s.dyr.hoens.n = 1; s.trees[0].sort = 'aeble';
  (o.buske || []).forEach((b, i) => { s.buske[i].sort = b; });
  return s;
}
const V = (s) => SIM.bestVarer(s);
{ const s = gaard(8, { uden: ['moelle'] });
  check('uden møllen: ingen mel, rugmel, brød eller rugbrød på sedlerne', !['mel', 'rugmel', 'broed', 'rugbroed'].some((v) => V(s).includes(v)), V(s).join(' '));
  s.byg.moelle = { lvl: 1 }; check('med møllen: rugbrød og brød kan bestilles', V(s).includes('rugbroed') && V(s).includes('broed')); }
{ const s = gaard(8, { buske: ['hindbaer'] });
  check('kun hindbærbuske: hindbærsyltetøj ja, ribsgele og solbærsyltetøj nej', V(s).includes('syltetoej_hindbaer') && !V(s).includes('ribsgele') && !V(s).includes('syltetoej_solbaer'));
  check('honningkager kræver honning: ikke på sedlerne uden bistade', !V(s).includes('honningkage'));
  check('pæremost kræver et pæretræ', !V(s).includes('paeremost'));
  s.trees[1].sort = 'paere'; check('med et pæretræ kommer pærer og pæremost med', V(s).includes('paere') && V(s).includes('paeremost')); }
{ const s = gaard(7); check('porrer kommer ikke på sedlerne før niveau 8', !V(s).includes('porre'));
  const t = gaard(8); check('porrer kommer på sedlerne fra niveau 8', V(t).includes('porre')); }
{ const s = gaard(8, { buske: ['hindbaer'] }); SIM.bestTjek(s, T0);
  s.best[0] = { varer: { ribsgele: 2 }, har: {}, moenter: 50, xp: 3, fra: 'plejehjem', type: 'kort', saeson: {} };
  s.best[1] = { varer: { porre: 3 }, har: {}, moenter: 50, xp: 3, fra: 'skole', type: 'kort', saeson: {} };
  SIM.bestTjek(s, T0);
  check('en gammel seddel med ribsgele uden ribsbuske bliver skiftet ud', !s.best[0].varer.ribsgele);
  check('en seddel med porrer, man kan dyrke, bliver stående', s.best[1].varer.porre === 3);
  s.best[0] = { varer: { ribsgele: 2 }, har: {}, moenter: 50, xp: 3, fra: 'plejehjem', type: 'kort', saeson: {} }; s.lager.ribsgele = 2;
  SIM.bestTjek(s, T0); check('har man varen i laden, bliver sedlen stående', s.best[0].varer.ribsgele === 2);
  /* mange sedler: ingen af dem beder om noget, man ikke kan skaffe */
  let bad = 0; for (let i = 0; i < 300; i++) { const b = SIM.bestNy(s, T0); for (const k in b.varer) if (!V(s).includes(k)) bad++; }
  check('300 nye sedler beder kun om ting, man kan skaffe', bad === 0, String(bad)); }
{ const s = gaard(8, { buske: ['ribs'] }); s.port = { bageri: { lvl: 1, n: 2 }, syltehus: { lvl: 1, n: 2 } };
  s.lager = { rugmel: 8, ribs: 24 };
  const rb = KG.BYG.bageri.opskrift.findIndex((o) => o.ud.rugbroed), rg = KG.BYG.syltehus.opskrift.findIndex((o) => o.ud.ribsgele);
  check('portion 2 er valgt, men rugbrød i 2 tager over 6 timer: der laves 1', SIM.portionFor(s, 'bageri', rb) === 1 && SIM.kanLave(s, 'bageri', rb));
  const r = SIM.prodStart(s, 'bageri', rb, T0); check('rugbrød kan startes', r.ok && r.n === 1, JSON.stringify(r));
  const g = SIM.prodStart(s, 'syltehus', rg, T0); check('ribsgele kan startes med portion 2 valgt', g.ok && g.n === 1, JSON.stringify(g));
  s.lager.mel = 8; s.lager.aeg = 4; check('brød laves stadig 2 ad gangen, når det kan nås', SIM.portionFor(s, 'bageri', 0) === 2); }
check('pæretræer fra niveau 8, kirsebær stadig fra 13', SIM.traeNiveau('paere') === 8 && SIM.traeNiveau('kirsebaer') === 13);
console.log(failed ? `FEJL: ${failed} af ${count}` : `ALT GRØNT (${count} tjek)`);
process.exit(failed ? 1 : 0);
