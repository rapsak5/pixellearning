// Laver assets/07_audio/lydfiler.js (hvilke lydfiler findes) og LYDMANUS.md ud fra data.js.
// Koer: node tools/lydliste.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROD = path.resolve(__dirname, '..'), LYD = path.join(ROD, 'assets/07_audio');
const ctx = { window: {} }; ctx.window.KD = {}; ctx.KD = ctx.window.KD;
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'assets/grafik.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'src/data.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
const KD = ctx.KD, alle = [];
Object.keys(KD.REPLIK).forEach(k => alle.push(KD.replik(k)));
KD.DISKETTER.filter(k => k.aktiv).forEach(k => alle.push(KD.disknavn(k)));
const ARTER = KD.ARTER.filter(d => d.grafik);   // ogsaa arter, der venter paa en ny tegning (stenhumlen)
ARTER.forEach(d => alle.push(KD.spoerg(d)));
ARTER.forEach(d => alle.push(KD.rigtigt(d)));
ARTER.forEach(d => alle.push(KD.navn(d)));
const findes = {}, mangler = [];
alle.forEach(r => { if (fs.existsSync(path.join(LYD, r.klip))) findes[r.klip] = 1; else mangler.push(r.klip); });
fs.writeFileSync(path.join(LYD, 'lydfiler.js'), '// Lydfiler, der findes under 07_audio/. Laves af tools/lydliste.cjs.\nwindow.KD = window.KD || {}; KD.LYDFILER = ' + JSON.stringify(findes, null, 0) + ';\n');
let md = '# Lydmanus: Kend Dyrene\n\nStemme: Isabella (ElevenLabs, voice_id gIfqD5jrnhkFu8ENVbXC, model eleven_v4). Lavet 3/12 2026. Mono mp3, 64 kbit/s.\nIngen har lyttet filerne igennem endnu. Retter du en fil, saa behold filnavnet.\n\n';
alle.forEach(r => { md += '* **' + r.klip + '** ' + r.tekst + (findes[r.klip] ? '' : ' (MANGLER)') + '\n'; });
fs.writeFileSync(path.join(LYD, 'LYDMANUS.md'), md);
const brugt = new Set(alle.map(r => r.klip)); const ubrugt = [];
(function gaa(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) gaa(p); else if (f.endsWith('.mp3') && !brugt.has(path.relative(LYD, p))) ubrugt.push(path.relative(LYD, p)); }); })(LYD);
console.log(alle.length + ' replikker, ' + Object.keys(findes).length + ' har lyd, ' + mangler.length + ' mangler, ' + ubrugt.length + ' ubrugte filer');
if (mangler.length) console.log('mangler:', mangler.join(', '));
if (ubrugt.length) console.log('ubrugte:', ubrugt.join(', '));
process.exit(mangler.length || ubrugt.length ? 1 : 0);
