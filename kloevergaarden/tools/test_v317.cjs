#!/usr/bin/env node
/* Kløvergården V3.17: kløverspørgsmålene. Balance mellem ja og nej, billede på alle svar, lyd til alle kort, læs mere før man svarer,
   kilden i et nyt vindue, mejeriet og køernes skur. Kør: node tools/test_v317.cjs */
const T = require('./testlib.cjs');
(async () => {
  const L = await T.setup(), { check, sleep, G } = L, page = await L.newPage('?jul=0');
  const r = await page.evaluate(() => {
    const KG = window.KG, C = KG.cards().filter(KG.cardOK), J = C.filter((c) => c.type === 'janej'), F = C.filter((c) => c.type !== 'janej');
    const har = (a) => KG.SPM.er(a) || !!KG.spriteSize(a.name, a.params), noegle = (c) => new Set(c.svar.map((a) => JSON.stringify(a.art))).size === c.svar.length;
    const pos = [0, 0, 0]; F.filter((c) => c.svar.length === 3).forEach((c) => pos[c.rigtig]++);
    return { n: C.length, ja: J.filter((c) => c.rigtig === 0).length, nej: J.filter((c) => c.rigtig === 1).length, pos,
      uden: C.filter((c) => c.svar.some((a) => a.art.stor || !har(a.art) || (a.art.name === 'icon' && a.art.params.kind === 'star'))).map((c) => c.id), ens: C.filter((c) => !noegle(c)).map((c) => c.id),
      jbil: J.filter((c) => !c.billede).map((c) => c.id), stille: C.filter((c) => KG.VOICE.plan(c.say || c.q).miss.length || KG.VOICE.plan(c.fakta).miss.length).map((c) => c.id),
      link: C.filter((c) => c.link).length, daarlig: C.filter((c) => c.link && !/^https:\/\/[^ ]+$/.test(c.link.url)).length, fejl: Object.keys(KG.fallbacks || {}) };
  });
  check('143 kort', r.n === 143, r.n); check('lige mange ja og nej', Math.abs(r.ja - r.nej) <= 1, r.ja + ' ja, ' + r.nej + ' nej');
  check('det rigtige svar er spredt over de tre pladser', Math.min(...r.pos) / Math.max(...r.pos) > 0.7, r.pos.join(' '));
  check('alle svar har et billede', !r.uden.length, r.uden.join()); check('ingen svar på samme kort har samme billede', !r.ens.length, r.ens.join());
  check('alle ja/nej-kort viser det, de handler om', !r.jbil.length, r.jbil.join()); check('alle kort har lyd', !r.stille.length, r.stille.join());
  check('links er https', !r.daarlig, r.link + ' kort med link');
  await page.evaluate(() => { window.__aabn = []; window.open = (u, t, f) => { window.__aabn.push([u, t, f]); return null; }; const KG = window.KG; KG.open(KG.LAG.kort(KG.cards().find((c) => c.id === 'ko_maver'))); }); await sleep(500);
  await L.tap(page, 'laes_mere', 500); check('læs mere åbner før man svarer', await page.evaluate(() => window.KG.top().laes && window.KG.top().phase === 'ask')); await L.shot(page, 'v317_laes');
  check('man kan ikke svare inde fra læs mere', !(await G(page, 'k.zones()')).some((z) => /^svar/.test(z)));
  await L.tap(page, 'kilde_link', 400); const a = await page.evaluate(() => window.__aabn); check('kilden åbner i et nyt vindue', a.length === 1 && a[0][1] === '_blank' && /noopener/.test(a[0][2]), JSON.stringify(a));
  await L.tap(page, 'laes_tilbage', 400); check('pilen fører tilbage til spørgsmålet', await page.evaluate(() => !window.KG.top().laes && window.KG.top().phase === 'ask'));
  await L.tap(page, 'svar2', 500); check('man kan svare bagefter og få kløverblade', await page.evaluate(() => window.KG.top().phase === 'right')); await L.shot(page, 'v317_rigtigt');
  /* hele teksten på læs mere kan være over kilden */
  const lang = await page.evaluate(() => { const KG = window.KG, ctx = document.createElement('canvas').getContext('2d'), ud = []; KG.cards().forEach((c) => { const k = c.fakta + (c.mere ? ' ' + c.mere : ''), s = k.length > 330 ? 36 : 41, h = 92 + KG.wrap(ctx, c.q, 46, 940, 700).length * 46 * 1.28 + 24 + KG.wrap(ctx, k, s, 980, 500).length * s * 1.38; if (h > 645) ud.push(c.id + ' ' + Math.round(h)); }); return ud; });
  check('teksten går ikke ned over kilden', !lang.length, lang.join());
  check('køerne har deres eget skur', await page.evaluate(() => window.KG.DYBDE.aktiv('shelter', { kind: 'ko' })));
  check('ingen fejl i konsollen', !L.errors.length, L.errors.slice(0, 3).join(' | '));
  const f = await L.finish(); console.log(f.failed ? f.failed + ' FEJL' : 'ALT GRØNT (' + f.count + ')'); process.exit(f.failed ? 1 : 0);
})();
