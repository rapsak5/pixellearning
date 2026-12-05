// Laver assets/07_audio/lydfiler.js (hvilke lydfiler findes) og LYDMANUS.md ud fra data.js.
// Koer: node tools/lydliste.cjs
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROD = path.resolve(__dirname, '..'), LYD = path.join(ROD, 'assets/07_audio');
const ctx = { window: {} }; ctx.window.KD = {}; ctx.KD = ctx.window.KD;
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'assets/grafik.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'src/data.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'src/fakta.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
vm.runInNewContext(fs.readFileSync(path.join(ROD, 'src/leksikon.js'), 'utf8').replace('window.KD = window.KD || {};', ''), ctx);
const KD = ctx.KD, alle = [];
// Fra v0.7: alle arter i registeret faar lyd (ogsaa dem, hvis tegning endnu ikke er leveret), undtagen holdte arter uden lyd
const ARTER = KD.ARTER.filter(d => !d.holdt || fs.existsSync(path.join(LYD, 'voice/names/' + d.id + '.mp3')));
// Alle tre sprog: dansk (Isabella), engelsk (Jane) og tysk (Irene). Engelsk og tysk ligger i en/ og de/.
KD.SPROGLISTE.forEach(sp => {
  KD.SPROG = sp.id;
  const start = alle.length;
  Object.keys(KD.REPLIK).forEach(k => alle.push(KD.replik(k)));
  KD.DISKETTER.forEach(k => alle.push(KD.disknavn(k)));
  ARTER.forEach(d => alle.push(KD.spoerg(d)));
  ARTER.forEach(d => alle.push(KD.rigtigt(d)));
  ARTER.forEach(d => alle.push(KD.navn(d)));
  KD.DAGENS_LISTE.forEach(id => alle.push(KD.dagensTekst(id)));
  KD.DAGENS_LISTE.forEach(id => alle.push(KD.fakta(id)));
  ARTER.forEach(d => { const t = KD.erAktiv(d.id) && KD.leksTekst(d.id); if (t) alle.push({ tekst: t.tekst, klip: t.klip }); });   // leksikon (v0.8), kun arter med tegning
  for (let i = start; i < alle.length; i++) alle[i].sprog = sp;
});
KD.SPROG = 'da';
if (process.argv[2] === '--json') { process.stdout.write(JSON.stringify(alle), () => process.exit(0)); return; }
const findes = {}, mangler = [];
alle.forEach(r => { if (fs.existsSync(path.join(LYD, r.klip))) findes[r.klip] = 1; else mangler.push(r.klip); });
fs.writeFileSync(path.join(LYD, 'lydfiler.js'), '// Lydfiler, der findes under 07_audio/. Laves af tools/lydliste.cjs.\nwindow.KD = window.KD || {}; KD.LYDFILER = ' + JSON.stringify(findes, null, 0) + ';\n');
let md = '# Lydmanus: Kend Dyrene\n\nElevenLabs, model eleven_v4, mono mp3 64 kbit/s. Retter du en fil, saa behold filnavnet.\n\n' +
  '* Dansk: Isabella (voice_id gIfqD5jrnhkFu8ENVbXC), lavet 3/12 2026.\n* Engelsk: Jane (britisk, voice_id RILOU7YmBhvwJGDGjNmP), lavet 4/12 2026.\n* Tysk: Irene (voice_id 8wPhfH9uUzEMHTmRkoAR), lavet 4/12 2026.\n\nIngen har lyttet filerne igennem endnu.\n';
let sidst = null;
alle.forEach(r => { if (r.sprog !== sidst) { sidst = r.sprog; md += '\n## ' + r.sprog.navn + '\n\n'; } md += '* **' + r.klip + '** ' + r.tekst + (findes[r.klip] ? '' : ' (MANGLER)') + '\n'; });
fs.writeFileSync(path.join(LYD, 'LYDMANUS.md'), md);
const brugt = new Set(alle.map(r => r.klip)); const ubrugt = [];
(function gaa(d) { fs.readdirSync(d).forEach(f => { const p = path.join(d, f); if (fs.statSync(p).isDirectory()) gaa(p); else if (f.endsWith('.mp3') && !brugt.has(path.relative(LYD, p))) ubrugt.push(path.relative(LYD, p)); }); })(LYD);
console.log(alle.length + ' replikker, ' + Object.keys(findes).length + ' har lyd, ' + mangler.length + ' mangler, ' + ubrugt.length + ' ubrugte filer');
if (mangler.length) console.log('mangler:', mangler.join(', '));
if (ubrugt.length) console.log('ubrugte:', ubrugt.join(', '));
process.exit(mangler.length || ubrugt.length ? 1 : 0);
