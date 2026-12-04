// Regner serverens grænser ud fra banerne i src/levels.js: højeste point, flest dyr fodret og banens varighed.
// Kør: node tools/limits.mjs   og sæt resultatet ind i LIMITS i server/worker.js.
// Tjek mod robotten: NODE_PATH=/opt/npm-tools/node_modules node tools/test_play.cjs (skriver tid og dyr fodret pr. bane).
import fs from 'node:fs';
import vm from 'node:vm';

const src = (f) => fs.readFileSync(new URL(`../src/${f}`, import.meta.url), 'utf8');
// Motoren uden browser: kun indholdet (dyr og foder) og banebyggeren. rng hentes fra core.js, så banerne bliver præcis som i spillet.
const rng = src('core.js').match(/function rng\(seed\)\{.*?4294967296\}\}/)[0];
const window = { OD: { clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)) } };
const ctx = vm.createContext({ window });
vm.runInContext(`${rng};window.OD.rng=rng;`, ctx);
for (const f of ['indhold.js', 'patterns.js', 'levels.js']) vm.runInContext(src(f), ctx);
const OD = window.OD;

// Point (engine.js): et fodret dyr 100, en pote 10, rigtigt quizsvar 100.
// Fra v1.2 også 20 for hver fugl eller gæst, klokken får til at flytte sig, og 100 for hver fuld potemåler (ti poter).
const PT = { animal: 100, pote: 10 };
// Øvebanen er et script (tutorial.js) og kan ikke regnes ud. Robotten: 63 sek. og 2 dyr. Sat med god luft.
const OEVE = { max: 1000, antal: 6, sek: 45 };
const luft = (n, trin) => Math.ceil((n * 1.1) / trin) * trin;

const out = {};
for (const L of OD.LEVELS) {
  if (L.script) { out[L.id] = OEVE; continue; }
  const B = OD.buildLevel(L);
  let max = 100, antal = 0;
  let poter = 0;
  for (const s of B.spawns) { max += PT[s.k] || 0; if (s.k === 'animal') antal++; if (s.k === 'pote') poter++; if (s.k === 'haz' && (OD.HAZ[s.type] || {}).bird) max += 20; }
  max += Math.floor(poter / 10) * 100;
  out[L.id] = { max: luft(max, 100), antal, sek: B.seconds + 3 + 2 };   // intro 3 sek. og udkørsel 2 sek.
}
console.log('const LIMITS = ' + JSON.stringify(out, null, 2).replace(/"(\w+)":/g, '$1:').replace(/\{\n\s+max: (\d+),\n\s+antal: (\d+),\n\s+sek: (\d+)\n\s+\}/g, '{ max: $1, antal: $2, sek: $3 }') + ';');
