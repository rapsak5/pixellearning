#!/usr/bin/env node
/* Samler ALLE tekster, der læses op, fra src/indhold.js og skriver dem (unikke) til tools/replikker.json.
   Hver linje bliver til én lydfil. Kør:  node tools/replikker.cjs
   Format: [{id:'tf001', fil:'tf001.mp3', tekst:'...', hvor:'baner.bad.quiz.say'}] */
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.resolve(__dirname, '..');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'src', 'indhold.js'), 'utf8'), box);
const alle = require(path.join(ROOT, 'src', 'replikker.js'));
const list = alle(box.window.TF_INDHOLD).map((r, i) => { const id = 'tf' + String(i + 1).padStart(3, '0'); return { id, fil: id + '.mp3', tekst: r.tekst, hvor: r.hvor }; });
fs.writeFileSync(path.join(__dirname, 'replikker.json'), JSON.stringify(list, null, 1) + '\n');
const bad = list.filter((r) => /[–—]| - |\d/.test(r.tekst));
console.log(`${list.length} replikker skrevet til tools/replikker.json`);
if (bad.length) { console.log('ADVARSEL: tankestreg eller tal i ' + bad.length + ' replikker:'); for (const r of bad) console.log('  ' + r.hvor + ': ' + r.tekst); process.exitCode = 1; }
