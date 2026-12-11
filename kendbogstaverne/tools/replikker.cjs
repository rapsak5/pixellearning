// Kend bogstaverne og tallene: alle saetninger, spillet kan sige, pr. sprog. Skriver tools/replikker.json og assets/lyd/LYDMANUS.md.
// Koer fra kendbogstaverne/: node tools/replikker.cjs
const fs = require('fs'), vm = require('vm'), path = require('path');
const ROD = path.join(__dirname, '..');
const ctx = { window: {}, encodeURIComponent };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ['assets/billeder.js', 'assets/lyd/lydfiler.js', 'src/data.js', 'src/klodser.js']) vm.runInContext(fs.readFileSync(path.join(ROD, f), 'utf8'), ctx);
const KB = ctx.KB, ud = {};
const saetn = t => (t.match(/[^.?!]+[.?!]+/g) || [t]).map(x => x.trim());
for (const sp of ['da', 'en', 'de']) {
  KB.SPROG = sp; const T = KB.TEKST[sp], S = new Set(), add = t => saetn(t).forEach(x => S.add(x)), f = KB.fyld;
  ['welcome', 'choose', 'choose_level', 'level_done', 'locked', 'round_complete', 'wrong_01', 'wrong_02', 'hint', 'o_se', 'b_mangler', 'o_forbogstav', 'ens', 'uens', 'terning1', 'terning2', 'traeet', 'himlen', 'soeen'].forEach(k => S.add(T[k]));
  T.ros.forEach(x => S.add(x));
  Object.values(KB.DISKNAVN[sp]).forEach(n => add(n + '.'));
  const a = KB.ALFABET[sp];
  a.forEach(L => { add(f(T.b_find, { L })); add(f(T.b_ballon, { L })); add(L + '.'); if (L !== 'ß') add(f(T.b_par, { l: KB.lille(L) })); });
  const lille = sp === 'da' ? 'lille ' : sp === 'en' ? 'small ' : 'kleines ';
  'bdpqmnuhijæøåäöü'.split('').filter(c => a.indexOf(c.toUpperCase()) > -1).forEach(c => { add(f(T.b_find, { L: lille + c })); add(c + '.'); });
  // ord (alle ord, ogsaa dem uden billede endnu)
  KB.ORD[sp].forEach(r => {
    const o = sp === 'da' ? { b: r[0], vis: r[1], hvor: 'Hvor er ' + r[2] + '?' } : sp === 'en' ? { b: r[0], vis: r[1], hvor: 'Where is the ' + r[1] + '?' } : { b: r[0], vis: r[2], hvor: 'Wo ist ' + r[1] + ' ' + r[2] + '?' };
    add(o.hvor); add(o.vis.charAt(0).toUpperCase() + o.vis.slice(1) + '.'); add(f(T.b_start, { L: o.b }));
    if (/^[^ -]+$/.test(o.vis) && o.vis.length >= 2 && o.vis.length <= 4) add(f(T.o_byg, { ord: o.vis }));
  });
  for (let n = 0; n <= 20; n++) { add(f(T.t_find, { n })); add(KB.talnavn(n) + '.'); }
  for (let n = 1; n <= 12; n++) add(KB.kortTekst(n));
  for (const id of Object.keys(KB.TING)) {
    add(f(T.t_flest, { pl: KB.ting(id, 2) }));
    if (['jordbaer', 'appelsin', 'kirsebaer', 'aeble'].includes(id)) add(f(T.kurv, { pl: KB.ting(id, 2) }));
    if (['aeble', 'jordbaer', 'appelsin', 'paere'].includes(id)) for (let n = 1; n <= 12; n++) add(f(T.t_tryk, { n, ting: KB.ting(id, n) }));
    if (['jordbaer', 'aeble', 'appelsin', 'kirsebaer', 'paere'].includes(id)) for (let n = 1; n <= 10; n++) add(f(T.r_plus, { a: n, A: KB.ting(id, n), b: 1, c: 1 }).split('. ')[0] + '.');
    if (['aeble', 'kirsebaer', 'jordbaer'].includes(id)) { for (let n = 3; n <= 10; n++) add(saetn(f(T.r_minus, { a: n, A: KB.ting(id, n), b: 1 }))[0]); for (let n = 2; n <= 10; n += 2) add(f(T.r_del, { a: n, A: KB.ting(id, n) })); }
  }
  for (let b = 1; b <= 4; b++) { add(f(T.r_plus3, { a: 1, A: 'x', b, c: b })); saetn(f(T.r_minus, { a: 5, A: 'x', b })).slice(1).forEach(x => S.add(x)); }
  ud[sp] = [...S].filter(x => !/\bx\./.test(x) && !/^1 x\.$/.test(x));
}
fs.writeFileSync(path.join(__dirname, 'replikker.json'), JSON.stringify(ud, null, 1));
let md = '# Lydmanus: Kend bogstaverne og tallene\n\nAlle saetninger, spillet kan sige. Laves af tools/replikker.cjs. Filnavn = sprog/kb_<nr>.mp3 (se assets/lyd/lydfiler.js).\n';
for (const sp of Object.keys(ud)) md += '\n## ' + sp + ' (' + ud[sp].length + ' saetninger, ' + ud[sp].join('').length + ' tegn)\n\n' + ud[sp].map(t => '* ' + t).join('\n') + '\n';
fs.writeFileSync(path.join(ROD, 'assets/lyd/LYDMANUS.md'), md);
for (const sp of Object.keys(ud)) console.log(sp, ud[sp].length, 'saetninger', ud[sp].join('').length, 'tegn');
