#!/usr/bin/env node
/* Kløvergården V3.01 (forslag 13): hver ny vare skal bruge en gammel.
   Læser spillets data og finder blindgyder: varer, der ikke kan bruges til noget.
   En vare er i brug, når den er foder til et dyr, input til et hus (eller såsæd i drivhuset),
   kan stå på en bestilling (en modtager beder om den, og man kan skaffe den), kan komme i
   ugens grøntkasse eller kan stå i gårdbutikken. Andre dele kan melde brug ind i KG.KAEDE_BRUG = { vare: 'tekst' }.

   Kør:  node tools/kaeder.cjs          (VERBOSE=1 viser hele tabellen)
   Svarer med fejlkode 1, hvis der er blindgyder. */
'use strict';
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM, C = KG.CROPS;

/* en gård, hvor alt er låst op: alle afgrøder, træer, buske, dyr og huse */
function alt() {
  const s = B.fresh(B.T0); s.niveau = 60; s.xp = SIM.xpFor ? SIM.xpFor(60) : 1e9;
  s.afgr = KG.CROP_ORDER.slice();
  const TA = KG.TREE_ALLE || KG.TREE_ORDER; s.trees.forEach((t, i) => { t.sort = TA[i % TA.length]; });   // V3.01: også pære- og kirsebærtræer
  s.buske.forEach((t, i) => { t.sort = KG.BUSK_ORDER[i % KG.BUSK_ORDER.length]; });
  for (const d in s.dyr) s.dyr[d].n = 1;
  for (const b in s.byg) s.byg[b].lvl = Math.max(1, s.byg[b].lvl);
  ['bistade', 'biavler'].forEach((id) => { if (s.ejer.indexOf(id) < 0) s.ejer.push(id); });
  Object.keys(KG.SORT || {}).forEach((id) => { s.sorter[id] = 1; });
  return s;
}
const st = alt();
const bestVarer = SIM.bestVarer(st);
const kanBestilles = (v) => bestVarer.indexOf(v) >= 0 && (!KG.MODTAGERE || Object.values(KG.MODTAGERE).some((m) => m.varer.indexOf(v) >= 0));
const iKasse = (v) => !!(SIM.gkVarer && SIM.gkVarer(st).indexOf(v) >= 0);

/* hvor kommer varen fra? */
function kilder(v) {
  const k = [];
  if (C[v].sted === 'mark' && KG.CROP_ORDER.indexOf(v) >= 0) k.push('marken');
  Object.values(KG.SORT || {}).forEach((s) => { if (s.vare === v) k.push('sorten ' + s.navn); });
  if (KG.BUSKE && KG.BUSKE[v]) k.push('bærbusk');
  Object.values(KG.TREES).forEach((t) => { const tv = t.vare || 'aeble'; if (tv === v && k.indexOf('frugttræer') < 0) k.push('frugttræer'); });   // V3.01: æbler, pærer og kirsebær
  Object.values(KG.DYR).forEach((d) => { if (d.giver === v) k.push(d.navn.toLowerCase()); });
  Object.values(KG.BYG).forEach((b) => (b.opskrift || []).forEach((o) => { if (o.ud[v] && k.indexOf(b.bestemt.toLowerCase()) < 0) k.push(b.bestemt.toLowerCase()); }));
  if (v === 'honning' && KG.HONNING) k.push('bistadet');
  return k;
}
/* hvad kan varen bruges til? */
function brug(v) {
  const u = [];
  Object.values(KG.DYR).forEach((d) => { if (d.foder === v) u.push('foder til ' + d.navn.toLowerCase()); });
  Object.values(KG.BYG).forEach((b) => (b.opskrift || []).forEach((o) => { if ((o.ind[v] || o.saeg === v) && u.indexOf(b.bestemt.toLowerCase()) < 0) u.push(b.bestemt.toLowerCase()); }));
  if (kanBestilles(v)) u.push('bestillinger' + (KG.MODTAGERE ? ' (' + Object.values(KG.MODTAGERE).filter((m) => m.varer.indexOf(v) >= 0).map((m) => m.navn.toLowerCase()).join(', ') + ')' : ''));
  if (iKasse(v)) u.push('grøntkassen');
  if ((KG.BUTIK_VARER || []).indexOf(v) >= 0) u.push('gårdbutikken');
  if (KG.KAEDE_BRUG && KG.KAEDE_BRUG[v]) u.push(KG.KAEDE_BRUG[v]);
  return u;
}

const varer = Object.keys(C).filter((v) => C[v].pris > 0);
const blind = [], uKilde = [];
for (const v of varer) {
  const k = kilder(v), u = brug(v);
  if (!u.length) blind.push(v);
  if (!k.length) uKilde.push(v);
  if (process.env.VERBOSE) console.log(`${C[v].navn.padEnd(16)} fra: ${(k.join(', ') || '?').padEnd(28)} bruges: ${u.join(', ') || 'INTET'}`);
}
/* modtagere, der beder om noget, man ikke kan skaffe */
const ukendt = [];
if (KG.MODTAGERE) Object.values(KG.MODTAGERE).forEach((m) => m.varer.forEach((v) => { if (!C[v] || bestVarer.indexOf(v) < 0) ukendt.push(m.navn + ': ' + v); }));

console.log(`${varer.length} varer gennemgået.`);
console.log(blind.length ? `Blindgyder (${blind.length}): ${blind.map((v) => C[v].navn + ' (' + v + ')').join(', ')}` : 'Ingen blindgyder: alle varer kan bruges til noget.');
if (uKilde.length) console.log(`Varer uden kendt kilde: ${uKilde.join(', ')}`);
if (ukendt.length) console.log(`Modtagere beder om varer, man ikke kan skaffe: ${ukendt.join(', ')}`);
process.exit(blind.length ? 1 : 0);
