// Regner serverens grænser ud fra banerne i src/levels.js: højeste point, flest mælketænder og banens varighed.
// Kør: node tools/limits.mjs   og sæt resultatet ind i LIMITS i server/worker.js.
// Tjek mod robotten: NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs (skriver tid, tænder og point pr. bane).
import fs from 'node:fs';
import vm from 'node:vm';

const src = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
// Motoren uden browser: kun banebyggeren. rng hentes fra core.js, så banerne bliver præcis som i spillet.
const rng = src('core.js').match(/function rng\(seed\)\{.*?4294967296\}\}/)[0];
const window = { OD: { clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)) }, TF_INDHOLD: { verdener: [{}, {}, {}], baner: {}, say: {}, tekst: {} } };
const ctx = vm.createContext({ window });
vm.runInContext(`${rng};window.OD.rng=rng;`, ctx);
vm.runInContext(src('patterns.js'), ctx);
vm.runInContext(src('levels.js'), ctx);
const OD = window.OD;

// Point pr. ting (engine.js). Farer giver 20, når de børstes væk. Quiz 100.
const PT = { tand: 50, brush: 20, glimt: 10, trap: 200, key: 50, haz: 20, quiz: 100 };
// Øvebanen er et script (tutorial.js) og kan ikke regnes ud. Robotten: 67 sek., 6 tænder og 660 point. Sat med god luft.
const OEVE = { max: 3000, antal: 40, sek: 45 };
const luft = (n, trin) => Math.ceil((n * 1.1) / trin) * trin;

const out = {};
for (const L of OD.LEVELS) {
  if (L.script) { out[L.id] = OEVE; continue; }
  const B = OD.buildLevel(L);
  let max = 0, antal = 0, sek = B.seconds + 3 + 2;   // intro 3 sek. og udflyvning 2 sek.
  for (const s of B.spawns) { max += PT[s.k] || 0; if (s.k === 'tand') antal++; }
  if (L.boss) {
    // Bossen: goal ting skal samles. Der kommer tre mønstre ad gangen med højst én fare pr. mønster, og man kan misse nogle.
    const pr = { key: PT.key, brush: PT.brush, tand: PT.tand, trap: PT.trap }[L.boss.need];
    max += L.boss.goal * 2 * (pr + PT.haz);
    if (L.boss.need === 'tand') antal += L.boss.goal * 2;
    sek += 10;
  }
  out[L.id] = { max: luft(max, 100), antal: luft(antal, 1), sek };
}
console.log('const LIMITS = ' + JSON.stringify(out, null, 2).replace(/"(\w+)":/g, '$1:').replace(/\{\n\s+max: (\d+),\n\s+antal: (\d+),\n\s+sek: (\d+)\n\s+\}/g, '{ max: $1, antal: $2, sek: $3 }') + ';');
