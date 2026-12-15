#!/usr/bin/env node
/* Kløvergården: byg én selvstændig HTML-fil, der kører spillet uden server (V3.01 del H).
   Alle scripts lægges ind i filen. Grafikken (assets/grafik og assets/bg) og skrifterne lægges ind som data-URL'er.
   Lydfilerne med Isabella er ikke med (de fylder 23 MB), så forhåndsvisningen er stille. Lydeffekterne laves i kode og virker.
     node tools/forhaandsvisning.cjs [ud.html]          standard: /home/claude/kloevergaarden-v301-preview.html
     UDEN_GRAFIK=1 node tools/forhaandsvisning.cjs     uden malet grafik: spillet tegner alt i kode (lille fil) */
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const UD = process.argv[2] || '/home/claude/kloevergaarden-v301-preview.html';
const UDEN = !!process.env.UDEN_GRAFIK;
const data = (fil, type) => 'data:' + type + ';base64,' + fs.readFileSync(fil).toString('base64');
const TYPE = { '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
/* ikoner og preload peger på serveren: tag dem ud */
html = html.replace(/<link rel="(icon|apple-touch-icon)" [^>]*href="\/kloevergaarden\/[^"]*">\n?/g, '').replace(/<link rel="preload"[^>]*>\n?/g, '');
/* skrifterne */
html = html.replace(/url\('(assets\/fonts\/[^']+)'\)/g, (m, f) => "url('" + data(path.join(ROOT, f), 'font/woff2') + "')");

/* grafikken som data-URL'er: KG.GRAFIK_DATA (bruges af src/art/dybde.js) og baggrundene */
let pre = 'window.KG = window.KG || {}; window.KG.FORHAANDSVISNING = true;';
let bgFix = '';
if (!UDEN) {
  global.window = undefined; const KG = {}; global.KG = KG;
  const src = fs.readFileSync(path.join(ROOT, 'src/data/grafik.js'), 'utf8');
  new Function('KG', src.replace(/\(typeof window !== 'undefined' \? \(window\.KG = window\.KG \|\| \{\}\) : \(globalThis\.KG = globalThis\.KG \|\| \{\}\)\)/, '(KG)'))(KG);
  const G = KG.GRAFIK, gd = {};
  let n = 0;
  for (const navn in G.filer) {
    const e = G.filer[navn]; if (e.s !== 'available' && e.s !== 'provisional') continue;
    const fil = path.join(ROOT, G.base, e.dir, navn + '.' + G.ext); if (!fs.existsSync(fil)) continue;
    gd[navn] = data(fil, TYPE['.' + G.ext]); n++;
  }
  pre += 'window.KG.GRAFIK_DATA = ' + JSON.stringify(gd) + ';';
  const bg = {}; for (const f of fs.readdirSync(path.join(ROOT, 'assets/bg'))) bg[f.replace(/\.jpg$/, '')] = data(path.join(ROOT, 'assets/bg', f), 'image/jpeg');
  pre += 'window.KG.BG_DATA = ' + JSON.stringify(bg) + ';';
  bgFix = '(function () { var A = window.KG && window.KG.ART, B = window.KG.BG_DATA; if (!A || !A.bg) return; var bg0 = A.bg; A.bg = function (n) { var u = bg0(n); if (!u) return u; var k = u.replace(/^.*\\//, "").replace(/\\.jpg(\\?.*)?$/, ""); return B[k] || u; }; })();';
  console.log(n + ' grafikfiler og ' + Object.keys(bg).length + ' baggrunde lagt ind');
} else {
  /* uden grafik: alle billeder findes ikke, så spillet tegner i kode */
  bgFix = '(function () { var A = window.KG && window.KG.ART; if (A) A.bg = function () { return null; }; if (window.KG.GRAFIK) window.KG.GRAFIK.filer = {}; })();';
}

/* scripts lægges ind i den rækkefølge, index.html har dem */
const ind = (kode) => '<script>\n' + kode.replace(/<\/script/gi, '<\\/script') + '\n</script>';
let foerste = true;
html = html.replace(/<script src="([^"]+)"><\/script>/g, (m, f) => {
  f = f.split('?')[0];   // V3.03: index.html har ?v= på filerne
  let kode = fs.readFileSync(path.join(ROOT, f), 'utf8'), ud = '';
  if (foerste) { ud += ind(pre); foerste = false; }
  ud += ind(kode);
  if (f === 'src/stemme-klip.js') ud += ind('window.STEMME_KLIP = [];   /* forhåndsvisningen har ingen lydfiler */');
  if (f === 'src/art/art.js' || (UDEN && f === 'src/data/grafik.js')) ud += ind(bgFix);
  /* baggrunde, der må mangle (fx start_v3): prøv ikke at hente dem fra disken, når de ikke er lagt ind */
  if (f === 'src/engine/render.js') ud += ind('(function () { var R = window.KG.RENDER, B = window.KG.BG_DATA || {}; if (!R || !R.bgLoad || !R.bgPut) return; var l0 = R.bgLoad; R.bgLoad = function (n) { var A = window.KG.ART, u = null; try { u = A && A.bg ? A.bg(n) : null; } catch (e) { u = null; } if (!u && !B[n]) R.bgPut(n, null); return l0(n); }; })();');
  return ud;
});
fs.writeFileSync(UD, html);
console.log('skrevet: ' + UD + ' (' + (fs.statSync(UD).size / 1e6).toFixed(1) + ' MB)');
