#!/usr/bin/env node
/* Samler ALLE replikker, der læses op, fra src/indhold.js og skriver dem (unikke) til tools/replikker.json.
   En replik er enhver tekst under en nøgle, der begynder med "say" (say, sayVil, sayTak, sayNej, sayOk, sayNo, sayDid, sayBog ...).
     node tools/replikker.cjs          skriver tools/replikker.json
     node tools/replikker.cjs --tjek   fejler, hvis filen ikke passer med indhold.js
   Bruges også af testene: require('./replikker.cjs').collect() */
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(__dirname, 'replikker.json');

function indhold() {
  const w = { OD: {} }; w.window = w; vm.createContext(w);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'src', 'indhold.js'), 'utf8'), w, { filename: 'indhold.js' });
  return w.OD;
}
function collect() {
  const OD = indhold(), seen = new Map();
  const add = (t, hvor) => { if (typeof t !== 'string' || !t.trim()) return; if (!seen.has(t)) seen.set(t, hvor); };
  const walk = (v, hvor, spoken) => {
    if (typeof v === 'string') { if (spoken) add(v, hvor); return; }
    if (Array.isArray(v)) { v.forEach((x, i) => walk(x, hvor + '[' + i + ']', spoken)); return; }
    if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], hvor ? hvor + '.' + k : k, spoken || /^say/.test(k));
  };
  for (const k of ['TXT', 'PASSERE', 'FODER', 'DYR', 'BANER', 'VERDENER']) walk(OD[k], k, false);
  const linjer = [...seen].map(([tekst, hvor], i) => ({ id: 'fz' + String(i + 1).padStart(3, '0'), hvor, tekst }));
  return { spil: 'fodretid', antal: linjer.length, linjer };
}
module.exports = { collect, indhold, OUT };

if (require.main === module) {
  const r = collect(), txt = JSON.stringify(r, null, 1) + '\n';
  const streg = r.linjer.filter((l) => /[–—]| - /.test(l.tekst));
  if (streg.length) { console.error('Tankestreg i: ' + streg.map((l) => l.hvor).join(', ')); process.exit(1); }
  if (process.argv.includes('--tjek')) {
    const old = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8') : '';
    if (old !== txt) { console.error('tools/replikker.json passer ikke med src/indhold.js. Kør: node tools/replikker.cjs'); process.exit(1); }
    console.log(`ok   replikker.json passer (${r.antal} replikker)`);
  } else { fs.writeFileSync(OUT, txt); console.log(`${r.antal} replikker skrevet til tools/replikker.json`); }
}
