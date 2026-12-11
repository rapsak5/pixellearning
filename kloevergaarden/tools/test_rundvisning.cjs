#!/usr/bin/env node
/* Kløvergården: Ottos rundvisning i laden og værkstedet (rundvisning.js, v0.23, 11/12).
   En robot følger hånden hele vejen gennem begge rundvisninger, og "Spring over" lukker.
   Kør:  NODE_PATH=/opt/npm-tools/node_modules node tools/test_rundvisning.cjs */
const { setup } = require('./testlib.cjs');
(async () => {
  const T = await setup();
  const { check, tap, tapAt, waitScr, waitLayer, waitFor, G, shot, sleep } = T;
  const now = Date.now(), dd = new Date(), dagKey = String(dd.getFullYear() * 10000 + (dd.getMonth() + 1) * 100 + dd.getDate());
  const plot = () => ({ soil: 0.6, last: null, boost: false, crop: null, sownAt: 0, readyAt: 0, bonus: false, traet: false, lusAt: 0, sick: false });
  const sete = { tip_gave: 1, tip_niveau: 1, tip_stribe: 1, tip_hele: 1, tip_kloever: 1, tip_frugthaven: 1, tip_skovkanten: 1, tutgave: 1 };
  const save = (extra) => Object.assign({ v: 2, navn: 'Ida', gaard: 'Solgården', figur: true, sel: null, moenter: 2000, blade: 5, lager: { kloever: 6, korn: 8 }, res: {}, plots: [plot(), plot(), plot(), plot()], strips: [{}, {}], ejer: [], omraader: { marken: true, frugthaven: true }, kort: {}, sete: Object.assign({}, sete), m2: 0, tut: 8, kompost: 0, kompostTael: 0, seed: 2, last: now, mute: false, xp: 5000, dag: { sidst: dagKey, stribe: 1 } }, extra || {});
  /* følg Ottos hånd: tryk præcis dér, hånden peger */
  const trin = (page) => G(page, 'k.rund && k.rund.trin');
  const vent = (page, id, ms = 8000) => waitFor(page, `k.rund && k.rund.trin === '${id}'`, ms);

  /* ---------- laden ---------- */
  const page = await T.newPage('?jul=0&guide', { save: save() });
  await tap(page, 'spil'); await waitScr(page, 'gaard'); await T.settle(page);
  check('rundvisningen i laden starter af sig selv', await waitFor(page, "k.rund && k.rund.tur === 'lade'", 10000));
  check('trin 1: hånden peger på ladeknappen', (await trin(page)) === 'knap' && !!(await G(page, "k.pt('laden')")));
  await sleep(300); await shot(page, 'guide_01_laden_knap');
  check('Ottos tip venter, mens Otto viser rundt', !(await G(page, 'window.KG.G.tipNu')));
  await tap(page, 'laden'); await waitLayer(page, 'lade');
  check('trin 2: tryk på en vare', await vent(page, 'vare'));
  await sleep(300); await shot(page, 'guide_02_vare');
  await tap(page, 'vare_korn'); check('trin 3: gem et stykke', await vent(page, 'gem'));
  await sleep(500); await shot(page, 'guide_03_gem');
  await tap(page, 'tilbage'); check('tilbage fra varen: Otto beder om en vare igen', await vent(page, 'vare', 3000));
  await tap(page, 'vare_korn'); await vent(page, 'gem');
  await tap(page, 'boks_saa'); check('et stykke i frøposen klarer trinnet', await vent(page, 'saelg'));
  check('hveden er gemt til at så igen', (await G(page, 'st.res.korn && st.res.korn.saa')) >= 1);
  await sleep(300); await shot(page, 'guide_04_saelg');
  { const m = await G(page, 'st.moenter'); await tap(page, 'saelg_korn', 900);
    check('trin 5: salg giver mønter, og Otto runder af', (await vent(page, 'slut')) && (await G(page, 'st.moenter')) > m); }
  await sleep(300); await shot(page, 'guide_05_slut');
  await tap(page, 'guide_videre');
  check('laden er vist færdig og huskes', (await G(page, 'k.rund')) === null && (await G(page, 'st.sete.guide_lade')) === 1);
  await tap(page, 'luk');

  /* ---------- værkstedet ---------- */
  check('rundvisningen i værkstedet starter bagefter', await waitFor(page, "k.rund && k.rund.tur === 'vaerk'", 12000));
  await waitFor(page, '!k.sliding', 3000); await sleep(400);
  check('kameraet flyver til Gården', (await G(page, 'k.area')) === 3);
  await shot(page, 'guide_06_vaerksted');
  { const h = await G(page, "k.pt('vaerk_plus') || k.pt('vaerksted')"), b = await G(page, "k.pt('guide_boble')");
    check('boblen dækker ikke værkstedet', !!h && !!b && !(Math.abs(h[0] - b[0]) < 380 && Math.abs(h[1] - b[1]) < 120), JSON.stringify({ h, b })); }
  await tap(page, (await G(page, "k.pt('vaerk_plus') ? 'vaerk_plus' : 'vaerksted'")));
  check('trin 2: vælg en hjælper', (await waitLayer(page, 'vaerksted')) && (await vent(page, 'vaelg')));
  await sleep(300); await shot(page, 'guide_07_vaelg');
  await tap(page, 'middel_fuglekasser'); check('trin 3: tryk på Byg', (await waitLayer(page, 'byg')) && (await vent(page, 'byg')));
  await sleep(300); await shot(page, 'guide_08_byg');
  await tap(page, 'byg_start', 600);
  check('trin 4: fuglekasserne bliver bygget', (await vent(page, 'slut')) && !!(await G(page, 'st.byg.fuglekasser.doneAt')));
  await sleep(300); await shot(page, 'guide_09_slut');
  await tap(page, 'guide_videre');
  check('værkstedet er vist færdigt og huskes', (await G(page, 'k.rund')) === null && (await G(page, 'st.sete.guide_vaerk')) === 1);
  await sleep(4000);
  check('ingen rundvisning igen bagefter', (await G(page, 'k.rund')) === null);

  /* ---------- spring over og niveau 1 ---------- */
  const p2 = await T.newPage('?jul=0&guide', { save: save({ xp: 0, moenter: 150 }) });
  await tap(p2, 'spil'); await waitScr(p2, 'gaard'); await T.settle(p2);
  check('niveau 1: laden vises', await waitFor(p2, "k.rund && k.rund.tur === 'lade'", 10000));
  await tap(p2, 'guide_spring');
  check('Spring over lukker og huskes', (await G(p2, 'k.rund')) === null && (await G(p2, 'st.sete.guide_lade')) === 1);
  await sleep(4500);
  check('niveau 1: ingen værkstedsrundvisning endnu', (await G(p2, 'k.rund')) === null);

  /* ---------- testene uden Otto: KG_GUIDE = false (uden ?guide) ---------- */
  const p3 = await T.newPage('?jul=0&ingen', { save: save() });
  await tap(p3, 'spil'); await waitScr(p3, 'gaard'); await sleep(4500);
  check('de andre test kører uden rundvisning', (await G(p3, 'k.rund')) === null);

  check('ingen konsolfejl', T.errors.length === 0, T.errors.join(' | '));
  const r = await T.finish();
  console.log(r.failed ? `\n${r.failed} FEJL (${r.count} tjek)` : `\nALT GRØNT (${r.count} tjek)`);
  process.exit(r.failed ? 1 : 0);
})();
