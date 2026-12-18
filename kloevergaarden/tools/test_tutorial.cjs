/* V3.06: øvebanen kan gennemføres, og den kan altid springes over.
   Fejlen 18/12: så-menuen viste alle afgrøder på én række, og kløveren lå uden for skærmen.
   Robotten følger kun peg-hånden med rigtige tryk, på tre skærmstørrelser.
   Kør: node tools/test_tutorial.cjs */
const { setup } = require('./testlib.cjs');

(async () => {
  const T = await setup();
  const { check, G, tap, tapAt, sleep, shot, waitScr, waitLayer } = T;

  /* fra forsiden til gården: ny spiller, figurbyggeren, afspilknappen */
  const tilOevebanen = async (page) => {
    await tap(page, 'spil'); await waitScr(page, 'design');
    await tap(page, 'klar'); await waitScr(page, 'gaard'); await sleep(600);
    return !!(await G(page, 'k.tut && k.tut.step === 1'));
  };
  /* er punktet helt inde på skærmen */
  const paaSkaerm = (page, p) => G(page, `(${JSON.stringify(p)}) && ${p ? p[0] : 0} > 40 && ${p ? p[0] : 0} < k.LW - 40 && ${p ? p[1] : 0} > 40 && ${p ? p[1] : 0} < k.LH - 40`);

  /* følg hånden, til øvebanen er slut. Svarer på Vidste du-kort, hvis et dukker op */
  const foelgHaanden = async (page, tag) => {
    const set = new Set();
    for (let i = 0; i < 120; i++) {
      const tut = await G(page, 'k.tut');
      if (!tut) return { ok: await G(page, 'st.tut >= window.KG.STATE.TUT_DONE'), set };
      const key = tut.step + tut.sub;
      if (!set.has(key)) { set.add(key); await sleep(250); await shot(page, tag + '_' + key); }
      if (await T.answerCard(page)) continue;
      const lag = await G(page, 'k.layer');
      if (lag === 'saa') {
        const p = await G(page, `k.pt('saa_${tut.step === 1 ? 'kloever' : 'korn'}')`);
        check(`${tag}: trin ${tut.step}, ${tut.step === 1 ? 'kløveren' : 'hveden'} ligger inde på skærmen`, await paaSkaerm(page, p), JSON.stringify(p));
        const tg = await G(page, 'k.target()');
        check(`${tag}: trin ${tut.step}, hånden peger på det rigtige kort`, !!tg && !!p && Math.abs(tg[0] - p[0]) < 2 && Math.abs(tg[1] - p[1]) < 2);
        if (!tg) return { ok: false, set, why: 'ingen hånd i menuen' };
        await tapAt(page, tg[0], tg[1], 500); continue;
      }
      const tg = await G(page, 'k.target()');
      if (tg) {
        if (!(await paaSkaerm(page, tg))) return { ok: false, set, why: 'hånden peger uden for skærmen ' + JSON.stringify(tg) + ' i ' + key };
        await tapAt(page, tg[0], tg[1], 450); continue;
      }
      if (tut.sub === 'vent' || tut.sub === 'ros') { await sleep(500); continue; }
      await sleep(400);
    }
    return { ok: false, set, why: 'nåede ikke i mål' };
  };

  const STR = [
    { navn: '844x390', vp: { width: 844, height: 390 } },
    { navn: '667x375', vp: { width: 667, height: 375 } },
    { navn: '932x430', vp: { width: 932, height: 430 } }
  ];
  for (const s of STR) {
    const page = await T.newPage('?jul=0', { vp: s.vp });
    check(`${s.navn}: øvebanen starter`, await tilOevebanen(page));
    const r = await foelgHaanden(page, 'tut_' + s.navn);
    check(`${s.navn}: øvebanen kan gennemføres ved kun at følge hånden`, r.ok, r.why || [...r.set].join(' '));
    check(`${s.navn}: alle trin er vist (kløver, hvede, gaven)`, ['1tap', '1menu', '1hoest', '2tap', '2menu', '2hoest', '3slut'].every((k) => r.set.has(k)), [...r.set].join(' '));
    check(`${s.navn}: bagefter åbner gårdskortet med Frugthaven og gaverne`, (await waitScr(page, 'kort')) && (await G(page, 'st.omraader.frugthaven && st.power.regnsky >= 2')));
    await page.close();
  }

  /* i øvebanens så-menu står kun kløver og hvede */
  {
    const page = await T.newPage('?jul=0');
    await tilOevebanen(page);
    const tg = await G(page, 'k.target()'); await tapAt(page, tg[0], tg[1]); await waitLayer(page, 'saa'); await sleep(400);
    const z = (await G(page, 'k.zones()')).filter((n) => n.startsWith('saa_'));
    check('så-menuen i øvebanen viser kun kløver og hvede', z.sort().join() === 'saa_kloever,saa_korn', z.join());
    await tap(page, 'saa_korn', 300);
    check('hveden kan ikke sås i trin 1', await G(page, 'st.plots[0].crop === null && k.layer === "saa"'));

    /* Spring over virker, mens menuen er åben */
    check('Spring over kan ses, mens så-menuen er åben', (await G(page, 'k.zones()')).includes('spring_over'));
    await tap(page, 'spring_over');
    check('Spring over spørger først, også fra menuen', await waitLayer(page, 'spoerg'));
    check('Spring over vises ikke oven på spørgsmålet', !(await G(page, 'k.zones()')).includes('spring_over'));
    await tap(page, 'nej');
    check('nej går tilbage til menuen', (await G(page, 'k.layer')) === 'saa' && !!(await G(page, 'k.tut')));
    await tap(page, 'spring_over'); await waitLayer(page, 'spoerg'); await shot(page, 'tut_spring_fra_menu'); await tap(page, 'ja');
    check('ja springer over og lukker menuen', (await waitScr(page, 'kort')) && (await G(page, 'st.tut === window.KG.STATE.TUT_DONE && k.layer === "" && st.omraader.frugthaven')));
    await page.close();
  }

  /* Spring over virker i alle trin: her mens hveden gror */
  {
    const page = await T.newPage('?jul=0');
    await tilOevebanen(page);
    for (let i = 0; i < 60; i++) {
      const tut = await G(page, 'k.tut'); if (!tut || (tut.step === 2 && tut.sub === 'vent')) break;
      if (await T.answerCard(page)) continue;
      const tg = await G(page, 'k.target()'); if (tg) await tapAt(page, tg[0], tg[1], 450); else await sleep(400);
    }
    check('nåede til trin 2, hvor hveden gror', await G(page, 'k.tut && k.tut.step === 2 && k.tut.sub === "vent"'));
    await tap(page, 'spring_over'); await waitLayer(page, 'spoerg'); await tap(page, 'ja');
    check('Spring over virker også midt i trin 2', (await waitScr(page, 'kort')) && (await G(page, 'st.tut === window.KG.STATE.TUT_DONE')));
    await page.close();
  }

  check('ingen fejl i konsollen', T.errors.length === 0, T.errors.slice(0, 5).join(' | '));
  const r = await T.finish();
  console.log(`\n${r.count - r.failed} af ${r.count} tjek grønne`);
  process.exit(r.failed ? 1 : 0);
})();
