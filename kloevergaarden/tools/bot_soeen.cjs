/* Kløvergården V3.07: balance-robotten spiller Søen sammen med resten af gården.
   Bruger tools/bot.cjs (dage) med to kroge:
     foer   det korte ved søen, før gården: hent færdige ting, tøm og sæt net og ruser, fæld og plant,
            høst siv og pil, start røgeri, køkken og brændeskur, fyld fiskehandlerens hylder og køb Søens huse
     efter  når gården ikke har mere at lave i besøget: fiskestangen (45 sek. pr. fisk), svampestien (2 min pr. tur) og brændespillet (1,5 min)
   Robotten vælger altid rigtigt i minispillene (den kender mindstemål og fredningstider).

   node tools/bot_soeen.cjs [dage]          tabellerne for de tre spillertyper, med og uden Søen (standard 21 dage)
   node tools/bot_soeen.cjs flittig 21      én spillertype
*/
const B = require('./bot.cjs');
const path = require('path');
const SRC = path.resolve(__dirname, '..', 'src');
for (const f of ['data/soeen.js', 'sim/soeen.js']) require(path.join(SRC, f));
const KG = B.KG, SIM = B.SIM, H = 3600000;

/* en fast tilfældighed, så forløbet er det samme hver gang */
let seed = 4242; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

function krog(stat) {
  const tjen = (s, f) => { const m0 = s.moenter; const r = f(); stat.moenter += Math.max(0, s.moenter - m0); return r; };
  const foer = (s, now, ctx) => {
    if (s.niveau < KG.SOE.niveau) return null;
    if (!SIM.soeAaben(s)) { if (SIM.afford(s, KG.SOE.pris) && s.moenter > KG.SOE.pris.moenter * 1.6) { SIM.soeAabn(s, now); stat.koebt.push('Søen'); return 'søen åben'; } return null; }
    SIM.bygTjek(s, now);
    /* hent fra Søens huse */
    for (const id of KG.SOE_HUSE) if (SIM.bygLvl(s, id, now) && SIM.prodView(s, id, now).state === 'faerdig') { const r = SIM.prodHent(s, id, now); if (r.ok) { stat.lavet += r.ud.reduce((a, u) => a + u.n, 0); return 'hent ' + id; } }
    /* net og ruser */
    for (let i = 0; i < SIM.antalNet(s, now); i++) { const v = SIM.netView(s, i, now); if (v.state === 'klar') { const r = SIM.netToem(s, i, now); stat.fisk += r.ud[0].n; return 'tøm net'; } if (v.state === 'hjemme') { SIM.netSaet(s, i, now); return 'sæt net'; } }
    for (let i = 0; i < SIM.antalRuser(s, now); i++) { const v = SIM.ruseView(s, i, now); if (v.state === 'klar') { const r = SIM.ruseToem(s, i, now); stat.krebs += r.ud[0].n; return 'tøm ruse'; } if (v.state === 'hjemme' && !v.is) { SIM.ruseSaet(s, i, now); return 'sæt ruse'; } }
    /* søskoven, siv og pil */
    for (let i = 0; i < KG.SOE_TRAER.length; i++) { const v = SIM.traeView(s, i, now); if (v.state === 'voksen' && (s.lager.stamme || 0) < 12) { SIM.soeFaeld(s, i, now); return 'fæld'; } if (v.state === 'stub') { SIM.soePlant(s, i, now); return 'plant'; } }
    for (let i = 0; i < KG.SOE_SIV.length; i++) if (SIM.sivView(s, i, now).klar && (s.lager.tagroer || 0) < 20) { SIM.soeSiv(s, i, now); return 'siv'; }
    for (let i = 0; i < KG.SOE_PIL.length; i++) if (SIM.pilView(s, i, now).klar && (s.lager.pil || 0) < 20) { SIM.soePil(s, i, now); return 'pil'; }
    /* naturprojekter og bad */
    for (const id of ['redekurv', 'flagermus']) if (SIM.bygLvl(s, id, now) && SIM.soeNaturView(s, id, now).klar) { SIM.soeNaturHent(s, id, now); stat.blade++; return 'natur ' + id; }
    if (SIM.soeBadKan(s, now)) { SIM.soeBad(s, now); stat.blade++; return 'bad'; }
    /* fiskehandleren: kassen og hylderne */
    if (SIM.bygLvl(s, 'fiskehandel', now)) {
      const hv = SIM.handelView(s, now);
      if (hv.kasse > 0) { tjen(s, () => SIM.handelKasse(s, now)); return 'kasse'; }
      const bod = SIM.bodView(s, now);
      if (bod.kasse > 0) { tjen(s, () => SIM.bodKasse(s, now)); return 'kasse brænde'; }
      if ((s.lager.braende || 0) > 12 && bod.kan >= 4) { SIM.bodLaeg(s, s.lager.braende - 12, now); return 'læg brænde'; }
      const tom = hv.hylder.find((h) => !h.vare);
      if (tom) { const kan = SIM.handelKan(s).sort((a, b) => KG.CROPS[b].pris - KG.CROPS[a].pris); if (kan.length) { SIM.handelStil(s, tom.i, kan[0], SIM.handelPlads(kan[0]), now); return 'hylde ' + kan[0]; } }
    }
    /* husene: start det dyreste, der kan laves */
    for (const id of KG.SOE_HUSE) {
      if (!SIM.bygLvl(s, id, now)) continue;
      const B0 = KG.BYG[id], r = B0.opskrift.map((o, j) => j).filter((j) => SIM.kanLave(s, id, j)).sort((a, b) => { const v = (j) => { const o = B0.opskrift[j]; return Object.keys(o.ud).reduce((x, k) => x + KG.CROPS[k].pris * o.ud[k], 0) / o.tid; }; return v(b) - v(a); })[0];
      if (r != null && SIM.prodStart(s, id, r, now).ok) return 'start ' + id;
    }
    /* sælg Søens råvarer, der hober sig op (robotten beholder til husene) */
    for (const k of ['fisk', 'krebs', 'svampe', 'braende']) { const n = (s.lager[k] || 0) - (k === 'braende' ? 16 : 24); if (n > 0) { tjen(s, () => SIM.saelg(s, k, n)); return 'sælg ' + k; } }
    /* køb Søens huse, når der er råd (og lidt til gården) */
    for (const id of KG.SOE_BYG) {
      const v = SIM.bygView(s, id, now), nx = v.naeste; if (!nx || v.bygger || s.niveau < SIM.trinNiveau(s, id)) continue;
      if ((id === 'baadhus' || id === 'fiskehandel') && v.lvl && !nx) continue;
      if (SIM.afford(s, nx.pris) && s.moenter - (nx.pris.moenter || 0) > 400) { const r = SIM.bygStart(s, id, now); if (r.ok) { stat.koebt.push(KG.BYG[id].navn.toLowerCase() + (v.lvl ? ' trin ' + (v.lvl + 1) : '')); return 'byg ' + id; } }
    }
    if (!s.soe.kurv && SIM.kurvStoerre(s, now).ok) { stat.koebt.push('større kurv'); return 'kurv'; }
    return null;
  };
  /* minispillene, når der ikke er mere at lave på gården i besøget */
  const efter = (s, now, ctx) => {
    if (!SIM.soeAaben(s) || ctx.slut - now < 60000) return null;
    const dagMin = stat.dagMin[Math.floor((now - Date.UTC(2026, 11, 14, 6)) / 864e5)] = stat.dagMin[Math.floor((now - Date.UTC(2026, 11, 14, 6)) / 864e5)] || { fisk: 0, svamp: 0 };
    if (rnd() < 0.3 && ctx.slut - now >= 120000) {
      const tur = SIM.svampTur(now, rnd, 12), kurv = []; let rigtige = 0;
      tur.forEach((a) => { if (rnd() > 0.85) return; rigtige++; if (KG.SOE_SVAMPE[a].spis && kurv.length < SIM.kurvPlads(s)) kurv.push(a); });
      const r = SIM.svampSlut(s, { kurv, rigtige, giftigIKurv: false }, now); stat.svampe += r.ud[0].n; stat.blade += r.blade; dagMin.svamp += 2;
      return { txt: 'svampejagt', ms: 120000 };
    }
    if (rnd() < 0.2 && ctx.slut - now >= 90000) {
      const t = SIM.braendeTur(s, now);
      if (t.ok) { const r = SIM.braendeSlut(s, { egne: t.egne, vind: t.vind, perfekte: Math.round(t.n * rnd()) }, now); stat.braende = (stat.braende || 0) + r.ud[0].n; stat.blade += r.blade; dagMin.fisk += 1.5; return { txt: 'brænde', ms: 90000 }; }
    }
    const zone = rnd() < 0.35 ? 'f' : rnd() < 0.5 ? 'm' : 'n';
    if (rnd() < 0.2) { dagMin.fisk += 0.75; return { txt: 'fisken slap', ms: 45000 }; }
    const f = SIM.fiskVaelg(zone, rnd(), rnd(), now), r = SIM.fiskValg(s, f, !f.skalUd, now);
    stat.stang += (r.ud[0] && r.ud[0].n) || 0; stat.blade += r.blade || 0; dagMin.fisk += 0.75;
    return { txt: 'fisk ' + f.art, ms: 45000 };
  };
  return { foer, efter };
}

function koer(type, dage, medSoe) {
  seed = 4242;
  const stat = { moenter: 0, fisk: 0, krebs: 0, stang: 0, svampe: 0, lavet: 0, blade: 0, koebt: [], dagMin: [] };
  const k = krog(stat);
  const r = B.dage(Object.assign({ type, dage }, medSoe ? { foer: k.foer, efter: k.efter } : {}));
  return { r, stat };
}

function tabel(dage) {
  const ud = [], fmt = (x) => String(Math.round(x)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  for (const type of Object.keys(B.TYPER)) {
    const uden = koer(type, dage, false), med = koer(type, dage, true), s = med.r.s;
    ud.push('### ' + B.TYPER[type].navn + ' (' + dage + ' dage)', '');
    ud.push('| Dag | Niveau uden Søen | Niveau med Søen | Mønter uden | Mønter med | Hober sig op uden | Hober sig op med |', '|---|---|---|---|---|---|---|');
    for (let d = 0; d < dage; d++) {
      const a = uden.r.rows[d], b = med.r.rows[d];
      if (d < 3 || (d + 1) % 3 === 0 || d === dage - 1) ud.push('| ' + [d + 1, a.niveau, b.niveau, fmt(a.moenter), fmt(b.moenter), a.hober ? 'ja' : '', b.hober ? 'ja' : ''].join(' | ') + ' |');
    }
    const st = med.stat, minDag = st.dagMin.filter(Boolean), snit = minDag.length ? minDag.reduce((x, q) => x + q.fisk + q.svamp, 0) / dage : 0;
    ud.push('', 'Søen: åbnet dag ' + (() => { const i = med.r.log.findIndex((q) => q[1] === 'søen åben'); return i < 0 ? 'aldrig' : Math.floor(med.r.log[i][0] / 24) + 1; })() +
      '. Fisk fra net ' + st.fisk + ', fra stangen ' + st.stang + ', krebs ' + st.krebs + ', svampe ' + st.svampe + ', vådt brænde fra brændespillet ' + (st.braende || 0) + ', varer fra husene ' + st.lavet +
      '. Mønter fra fiskehandleren og salg af Søens varer: ' + fmt(st.moenter) + '. Kløverblade fra Søen: ' + st.blade +
      '. Minispil i snit ' + snit.toFixed(1) + ' min om dagen. Købt ved søen: ' + (st.koebt.join(', ') || 'intet') + '.', '');
    ud.push('Hober sig op uden Søen: ' + (uden.r.maal.hober.join(', ') || 'ingen') + '. Med Søen: ' + (med.r.maal.hober.join(', ') || 'ingen') + '.', '');
  }
  return ud.join('\n');
}

module.exports = { koer, tabel, krog };
if (require.main === module) {
  const a = process.argv.slice(2);
  if (a[0] && B.TYPER[a[0]]) {
    const d = +(a[1] || 21), m = koer(a[0], d, true), u = koer(a[0], d, false);
    m.r.rows.forEach((x, i) => console.log('dag', x.dag, 'niveau', u.r.rows[i].niveau, '->', x.niveau, 'mønter', u.r.rows[i].moenter, '->', x.moenter, x.hober ? 'HOBER' : ''));
    console.log(JSON.stringify(Object.assign({}, m.stat, { dagMin: undefined })));
  } else console.log(tabel(+(a[0] || 21)));
}
