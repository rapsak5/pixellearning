#!/usr/bin/env node
/* Kløvergården V3.07: test af Søen (Kaspers ønske 19/12 2026).
   1. Reglerne uden browser: åbning, søskoven, siv og pil, bådhus, net og ruser, mindstemål og fredning,
      ål og flodkrebs, svampene, fiskehandleren, husene, kølerummet, gem og tekster uden tankestreger.
   2. Robotten (tools/bot_soeen.cjs): Søen må ikke overtage gården.
   3. Spillet i hovedløs Chrome (844x390, rigtige berøringer): skiltet på Gården, Tag ned til søen,
      lærredet (træk, zoom, fæld, byg), fiskestangen med kast, bid, hal og målebræt, svampejagten,
      fiskehandleren, isen og tilbage til gården.
   Kør: NODE_PATH=/opt/npm-tools/node_modules node tools/test_soeen.cjs   (KUN_SIM=1 springer browseren over) */
const BS = require('./bot_soeen.cjs');
const B = require('./bot.cjs');
const KG = B.KG, SIM = B.SIM;
let failed = 0, count = 0;
const check = (name, ok, extra = '') => { count++; console.log(`${ok ? 'ok  ' : 'FEJL'} ${name} ${extra}`); if (!ok) failed++; return ok; };
const H = 3600e3, DEC = Date.UTC(2026, 11, 19, 11), APR = Date.UTC(2027, 3, 10, 10), MAJ = Date.UTC(2027, 4, 10, 10), JAN = Date.UTC(2027, 0, 10, 10);
const gaard = (now, niv) => { const s = B.fresh(now); s.niveau = niv || 12; s.xp = SIM.xpFor(s.niveau); s.moenter = 50000; s.blade = 50; s.mat = { halm: 30, kvas: 30, sten: 30, trae: 30 }; return s; };
const DASH = /[\u2013\u2014]| - /;

console.log('--- åbning ---');
{
  const s = gaard(DEC, 9);
  check('Søen kan ikke åbnes før niveau 10', SIM.soeAabn(s, DEC).why === 'niveau');
  s.niveau = 10; const m0 = s.moenter;
  check('på niveau 10 koster Søen 2.500 mønter', SIM.soeAabn(s, DEC).ok && m0 - s.moenter === 2500 && SIM.soeAaben(s));
  check('niveau 10 viser Søen og brændeskuret på niveauskærmen', KG.NIVEAU[10].omraade === 'soeen' && KG.NIVEAU[10].byg.indexOf('braendeskur') >= 0);
  const t = gaard(DEC, 12);
  check('Søens huse kan ikke bygges, før Søen er åben', SIM.bygStart(t, 'braendeskur', DEC).why === 'laast');
}

console.log('--- søskoven, siv og pil ---');
{
  const s = gaard(DEC); SIM.soeAabn(s, DEC);
  const r = SIM.soeFaeld(s, 0, DEC);
  check('en birk giver 2 stammer, 2 birkebark og 1 kvas', r.ok && s.lager.stamme === 2 && s.lager.birkebark === 2 && s.mat.kvas === 31);
  check('en stub kan ikke fældes igen', SIM.soeFaeld(s, 0, DEC).why === 'stub');
  check('plant et nyt træ i stubben', SIM.soePlant(s, 0, DEC).ok && SIM.traeView(s, 0, DEC + H).state === 'vokser' && SIM.traeView(s, 0, DEC + 2 * H).state === 'voksen');
  { const g = gaard(DEC); SIM.soeAabn(g, DEC); const v0 = SIM.skovView(g, DEC), a = SIM.skovFaeld(g, v0.klar[0], DEC, true), v1 = SIM.skovView(g, DEC);
    check('skovhugst: seks træer, et perfekt fældet træ giver en ekstra stamme, og et nyt plantes med det samme', v0.klar.length === 6 && a.ok && a.ud[0].n === 3 && g.lager.stamme === 3 && v1.klar.length === 5 && SIM.traeView(g, v0.klar[0], DEC).state === 'vokser' && SIM.skovView(g, DEC + 2 * H).klar.length === 6);
    for (const i of v1.klar) SIM.skovFaeld(g, i, DEC, false);
    check('skovhugst: er alle fældet, siger skoven, hvornår det næste er vokset', SIM.skovView(g, DEC).klar.length === 0 && SIM.skovView(g, DEC + H).left === H); }
  check('en bøg giver kun stammer', SIM.soeFaeld(s, 2, DEC).ok && s.lager.stamme === 4 && s.lager.birkebark === 2);
  check('siv giver 3 tagrør og gror igen på 45 min', SIM.soeSiv(s, 0, DEC).ok && s.lager.tagroer === 3 && !SIM.sivView(s, 0, DEC + 44 * 60e3).klar && SIM.sivView(s, 0, DEC + 45 * 60e3).klar);
  check('pil giver 3 pil og gror igen på 1 time', SIM.soePil(s, 0, DEC).ok && s.lager.pil === 3 && !SIM.pilView(s, 0, DEC + 59 * 60e3).klar && SIM.pilView(s, 0, DEC + H).klar);
  check('Søens varer ligger i kølerummet og fylder ikke laden', KG.SOE_VARER.every((k) => KG.KOELERUM[k]) && SIM.lagerN(s) === 8);
}

console.log('--- bådhuset, net og ruser ---');
{
  const s = gaard(DEC); SIM.soeAabn(s, DEC);
  check('bådhuset kræver 6 tagrør', !SIM.bygStart(s, 'baadhus', DEC).ok);
  s.lager.tagroer = 6; const r = SIM.bygStart(s, 'baadhus', DEC);
  check('med tagrør kan bådhuset istandsættes, og tagrørene bruges', r.ok && !s.lager.tagroer);
  check('ingen net, før bådhuset er færdigt', SIM.antalNet(s, DEC) === 0);
  const t = DEC + H; SIM.bygTjek(s, t);
  check('færdigt bådhus: 1 net og 2 ruser', SIM.antalNet(s, t) === 1 && SIM.antalRuser(s, t) === 2);
  check('trin 2 kræver niveau 16', SIM.bygStart(s, 'baadhus', t).why === 'niveau');
  check('sæt nettet, det er klar efter 2 timer', SIM.netSaet(s, 0, t).ok && SIM.netView(s, 0, t + H).state === 'ude' && SIM.netView(s, 0, t + 2 * H).state === 'klar');
  const n = SIM.netToem(s, 0, t + 2 * H);
  check('nettet giver højst 6 fisk, og små gedder og sandarter kommer ud igen', n.ok && n.ud[0].n + n.slap >= 4 && n.ud[0].n + n.slap <= 6 && n.arter.every((a) => !SIM.soeSkalUd(a, 100, t)));
  check('rusen giver signalkrebs', SIM.ruseSaet(s, 0, t).ok && SIM.ruseToem(s, 0, t + 1.5 * H).ud[0].n >= 2);
  let ekstra = {}; for (let i = 0; i < 120; i++) { SIM.ruseSaet(s, 1, t); const q = SIM.ruseToem(s, 1, t + 2 * H); if (q.ekstra) ekstra[q.ekstra] = (ekstra[q.ekstra] || 0) + 1; }
  check('flodkrebs og ål kommer en gang imellem og bliver aldrig i laden', ekstra.flodkrebs > 0 && ekstra.aal > 0 && !s.lager.aal && !s.lager.flodkrebs, JSON.stringify(ekstra));
  KG.SOE_IS = true; check('når søen er frosset, hviler ruserne', SIM.ruseSaet(s, 0, t).why === 'is' && SIM.ruseView(s, 0, t).is); KG.SOE_IS = null;
  check('is i januar og februar', SIM.soeIs(JAN) && !SIM.soeIs(DEC));
  check('flere krebs i august, færre i december', SIM.krebsFaktor(Date.UTC(2027, 7, 10)) > 1 && SIM.krebsFaktor(DEC) < 1);
}

console.log('--- mindstemål og fredning ---');
{
  check('gedde under 60 cm skal sættes ud', SIM.soeSkalUd('gedde', 59, DEC) === 'maal' && SIM.soeSkalUd('gedde', 60, DEC) === '');
  check('gedde er fredet fra 15. marts til 30. april', SIM.soeSkalUd('gedde', 80, APR) === 'fred' && SIM.soeSkalUd('gedde', 80, MAJ) === '');
  check('sandart under 50 cm skal sættes ud, og den er fredet i maj', SIM.soeSkalUd('sandart', 49, DEC) === 'maal' && SIM.soeSkalUd('sandart', 55, MAJ) === 'fred' && SIM.soeSkalUd('sandart', 55, DEC) === '');
  check('aborre, skalle, brasen, suder, karpe og ørred har ingen regel i spillet', ['aborre', 'skalle', 'brasen', 'suder', 'karpe', 'oerred'].every((a) => SIM.soeSkalUd(a, 10, MAJ) === ''));
  const s = gaard(DEC); SIM.soeAabn(s, DEC);
  const b0 = s.blade, r1 = SIM.fiskValg(s, { art: 'gedde', cm: 45 }, false, DEC);
  check('en lille gedde sat ud: rigtigt og et kløverblad', r1.rigtigt && r1.blade === 1 && s.blade === b0 + 1 && !s.lager.fisk);
  const r2 = SIM.fiskValg(s, { art: 'gedde', cm: 45 }, true, DEC);
  check('en lille gedde i spanden: forkert, ingen fisk og intet kløverblad', !r2.rigtigt && !s.lager.fisk && s.blade === b0 + 1);
  const r3 = SIM.fiskValg(s, { art: 'gedde', cm: 72 }, true, DEC);
  check('en stor gedde i spanden giver 2 fisk', r3.rigtigt && s.lager.fisk === 2);
  SIM.fiskValg(s, { art: 'oerred', cm: 40 }, true, DEC);
  check('en ørred bliver til ørred i laden (til koldrøgning)', s.lager.oerred === 1);
  for (let i = 0; i < 10; i++) SIM.fiskValg(s, { art: 'sandart', cm: 40 }, false, DEC);
  check('højst 5 kløverblade om dagen fra minispillene', s.blade === b0 + 5);
  check('næste dag kommer der nye', SIM.fiskValg(s, { art: 'sandart', cm: 40 }, false, DEC + 24 * H).blade === 1);
  check('fiskebogen husker art og største fangst', s.soe.bog.gedde.max === 72 && s.soe.bog.gedde.n === 3);
  const zoner = { n: {}, m: {}, f: {} }; for (const z of ['n', 'm', 'f']) for (let i = 0; i < 400; i++) { const f = SIM.fiskVaelg(z, Math.random(), Math.random(), DEC); zoner[z][f.art] = 1; }
  check('nær bider skaller og aborrer, langt ude gedder, sandarter og ørreder', zoner.n.skalle && zoner.n.aborre && !zoner.n.gedde && zoner.f.gedde && zoner.f.sandart && zoner.f.oerred && !zoner.f.skalle);
}

console.log('--- svampene ---');
{
  let ok = true; for (let i = 0; i < 300; i++) { const t = SIM.svampTur(DEC + i * 864e5 * 3, Math.random, 12); const sp = t.filter((a) => KG.SOE_SVAMPE[a].spis).length; if (sp < 3 || t.length - sp < 2) ok = false; }
  check('en tur har altid mindst 3 spiselige og 2 giftige svampe', ok);
  const okt = {}; for (let i = 0; i < 200; i++) SIM.svampTur(Date.UTC(2026, 9, 10), Math.random, 12).forEach((a) => { okt[a] = (okt[a] || 0) + 1; });
  const dec = {}; for (let i = 0; i < 200; i++) SIM.svampTur(DEC, Math.random, 12).forEach((a) => { dec[a] = (dec[a] || 0) + 1; });
  check('kantareller oftere i oktober end i december, østershat oftere i december', okt.kantarel > dec.kantarel && dec.oestershat > okt.oestershat);
  check('de giftige er fluesvampene, og grøn og snehvid er dødeligt giftige', !KG.SOE_SVAMPE.roedflue.spis && KG.SOE_SVAMPE.groenflue.doed && KG.SOE_SVAMPE.hvidflue.doed && KG.SOE_SVAMP_ORDER.filter((a) => KG.SOE_SVAMPE[a].spis).length === 4);
  check('reglen siger, at en voksen skal tjekke svampen, og at de ikke må spises rå', /voksen/.test(KG.SOE_SVAMP_REGEL) && /rå/.test(KG.SOE_SVAMP_REGEL));
  const s = gaard(DEC); SIM.soeAabn(s, DEC); const b0 = s.blade;
  const r = SIM.svampSlut(s, { kurv: ['kantarel', 'karljohan', 'roedflue'], rigtige: 4, giftigIKurv: false }, DEC);
  check('kun spiselige svampe kommer i laden', r.ud[0].n === 2 && s.lager.svampe === 2 && r.blade === 1 && s.blade === b0 + 1);
  const r2 = SIM.svampSlut(s, { kurv: ['kantarel'], rigtige: 5, giftigIKurv: true }, DEC);
  check('en giftig svamp i kurven: intet kløverblad', r2.blade === 0);
  check('kurven har plads til 8, og en større kurv af pil til 12', SIM.kurvPlads(s) === 8 && !SIM.kurvStoerre(s, DEC).ok && ((s.lager.pil = 8), SIM.kurvStoerre(s, DEC).ok) && SIM.kurvPlads(s) === 12);
}

console.log('--- svampestien og brændespillet (V3.08) ---');
{
  let okSti = true, okFri = true, okSpor = true, okFoerst = true;
  for (let i = 0; i < 200; i++) {
    const sti = SIM.svampSti(DEC + i * 864e5, Math.random, 36000), it = sti.items, sv = it.filter((q) => q.type === 'svamp'), hi = it.filter((q) => q.type === 'hind');
    if (sv.length !== KG.SOE.sti.svampe || hi.length < 8) okSti = false;
    hi.forEach((h) => { if (h.d < 36000 * 0.2) okFri = false; if (sv.some((q) => q.lane === h.lane && Math.abs(q.d - h.d) < 420)) okSpor = false; if (hi.some((o) => o !== h && Math.abs(o.d - h.d) < 700)) okSpor = false; });
    if (sv.slice(0, 4).some((q) => q.skjult)) okFoerst = false;
  }
  check('stien har 22 svampe og mindst 8 forhindringer', okSti);
  check('ingen forhindringer i den første femtedel af stien', okFri);
  check('en forhindring står aldrig oven i en svamp i samme spor og spærrer kun ét spor ad gangen', okSpor);
  check('de første 4 svampe ligger frit, ingen under blade', okFoerst);
  const s = gaard(DEC); SIM.soeAabn(s, DEC); s.lager.stamme = 3;
  const t1 = SIM.braendeTur(s, DEC);
  check('en tur med brænde: først egne stammer, så vindfælder, højst 8 kævler', t1.ok && t1.egne === 3 && t1.vind === 5 && t1.n === 8);
  const r = SIM.braendeSlut(s, { egne: 3, vind: 5, perfekte: 5 }, DEC);
  check('egne stammer giver 4 stykker vådt brænde, vindfælder 1, perfekte kævler 1 ekstra', r.ud[0].n === 3 * 4 + 5 + 5 && s.lager.vaadt_braende === 22 && !s.lager.stamme && r.blade === 1);
  const t2 = SIM.braendeTur(s, DEC);
  check('dagens vindfælder slipper op (12 om dagen)', t2.egne === 0 && t2.vind === 7);
  SIM.braendeSlut(s, { egne: 0, vind: 7, perfekte: 0 }, DEC);
  check('når vindfælderne er brugt og laden har ingen stammer, er der ingen tur', !SIM.braendeTur(s, DEC).ok && SIM.braendeTur(s, DEC + 24 * H).ok);
  const r3 = SIM.braendeSlut(s, { egne: 5, vind: 9, perfekte: 9 }, DEC + 24 * H);
  check('man kan ikke snyde med flere kævler end turen har', r3.ud[0].n === 8 * 1 + 8 && r3.egne === 0 && r3.vind === 8);
  check('det våde brænde tørrer i brændeskuret og kan så sælges i brændeboden', KG.SOE_BRAENDEBOD.vare === 'braende' && JSON.stringify(KG.BYG.braendeskur).includes('vaadt_braende'));
  check('nyt Vidste du-kort om tørt brænde med kilde', KG.SOE_KORT.some((c) => c.id === 'soe_braende' && c.kilde));
}

console.log('--- husene og fiskehandleren ---');
{
  const s = gaard(DEC, 14); SIM.soeAabn(s, DEC); s.lager.tagroer = 20;
  ['braendeskur', 'roegeri', 'koekken', 'fiskehandel'].forEach((id) => SIM.bygStart(s, id, DEC));
  const t = DEC + 2 * H; SIM.bygTjek(s, t);
  check('brændeskur, røgeri, køkken og fiskehandel kan bygges', ['braendeskur', 'roegeri', 'koekken', 'fiskehandel'].every((id) => SIM.bygLvl(s, id, t) === 1));
  s.lager.stamme = 2;
  check('brændeskuret kløver to stammer på samme tid', SIM.prodStart(s, 'braendeskur', 0, t).ok && SIM.prodStart(s, 'braendeskur', 0, t).ok && !s.lager.stamme);
  SIM.prodHent(s, 'braendeskur', t + 10 * 60e3);
  check('kløvet brænde er vådt og skal tørre 2 timer', s.lager.vaadt_braende === 8 && SIM.prodStart(s, 'braendeskur', 1, t + 10 * 60e3).ok && SIM.prodHent(s, 'braendeskur', t + 2.2 * H).ok && s.lager.braende === 4);
  s.lager.fisk = 8; s.lager.braende = 6;
  check('røgeriet varmryger fisk med brænde', SIM.prodStart(s, 'roegeri', 1, t).ok && s.lager.fisk === 4 && s.lager.braende === 4 && SIM.prodHent(s, 'roegeri', t + 2 * H).ok && s.lager.varmroeget === 2);
  s.lager.aeg = 2; s.lager.mel = 1; s.lager.fisk = 3;
  check('fiskekøkkenet bruger æg og mel fra gården', SIM.prodStart(s, 'koekken', 0, t).ok && !s.lager.aeg && !s.lager.mel);
  check('forædlede varer fra søen er mere værd end råvarerne', KG.CROPS.varmroeget.pris * 2 > KG.CROPS.fisk.pris * 4 + KG.CROPS.braende.pris * 2 && KG.CROPS.koldroeget.pris * 2 > KG.CROPS.oerred.pris * 2 + KG.CROPS.braende.pris * 3);
  check('intet ved søen tager over 6 timer', KG.SOE_HUSE.every((id) => KG.BYG[id].opskrift.every((o) => o.tid <= KG.TID_MAX)) && KG.SOE_BYG.every((id) => KG.BYG[id].lvl.every((l) => !l.tid || l.tid <= KG.TID_MAX)));
  check('fiskehandleren har 4 hylder', SIM.handelHylder(s, t) === 4);
  s.lager.krebs = 12;
  const st0 = SIM.handelStil(s, 0, 'krebs', 99, t);
  check('en hylde med råvarer tager 10', st0.ok && st0.n === 10 && s.lager.krebs === 2);
  s.lager.svampe = 3;
  check('friske svampe kan sælges hos fiskehandleren (V3.15)', SIM.handelStil(s, 1, 'svampe', 10, t).n === 3 && !s.lager.svampe && SIM.handelPris('svampe', s) === 15);
  SIM.handelTom(s, 1, t);
  const tid = SIM.handelTid('krebs') * 1000; SIM.handelTjek(s, t + tid * 3 + 10);
  check('kunderne køber ét ad gangen til halvanden gang prisen', s.soe.handel.kasse === 3 * SIM.handelPris('krebs', s) && SIM.handelPris('krebs', s) === 12);
  const m0 = s.moenter; check('kassen tømmes', SIM.handelKasse(s, t + tid * 3 + 10).ok && s.moenter === m0 + 36 && s.soe.handel.kasse === 0);
}

console.log('--- brændeboden (V3.15) ---');
{
  const s = gaard(DEC, 14); SIM.soeAabn(s, DEC); s.lager.braende = 30; s.lager.tagroer = 20;
  check('boden er lukket, til fiskeboden er sat i stand', !SIM.bodView(s, DEC).aaben && SIM.bodLaeg(s, 4, DEC).why === 'laast' && s.lager.braende === 30);
  SIM.bygStart(s, 'fiskehandel', DEC); const t = DEC + 2 * H; SIM.bygTjek(s, t);
  check('boden følger med fiskeboden og har plads til 24', SIM.bodView(s, t).aaben && SIM.bodView(s, t).plads === 24);
  check('Fyld op lægger det, der er plads til', SIM.bodLaeg(s, 99, t).n === 24 && s.lager.braende === 6 && SIM.bodLaeg(s, 4, t).why === 'fuld');
  SIM.bodTjek(s, t + 3 * 300e3 + 5);
  check('folk køber ét stykke hvert femte minut til halvanden gang prisen', s.soe.bod.n === 21 && s.soe.bod.kasse === 63);
  const g = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), t + 4e5 * 3);
  check('boden er med i gemmet', g.soe.bod.kasse === s.soe.bod.kasse + 0 && g.soe.bod.n === 21);
  const gl = JSON.parse(JSON.stringify(s)); delete gl.soe.bod; gl.soe.handel.hylder = [{ vare: 'braende', n: 2, next: t + 1000 }];
  const g2 = KG.STATE.migrate(gl, t);
  check('et gammelt gem uden bod virker, og brænde på en hylde bliver stadig solgt', SIM.bodView(g2, t).n === 0 && SIM.handelTjek(g2, t + 4 * H) === 2);
  const m0 = s.moenter; check('pengene hentes i kassen', SIM.bodKasse(s, t + 3 * 300e3 + 5).moenter === 63 && s.moenter === m0 + 63);
  check('man kan tage brændet hjem igen', SIM.bodTag(s, t + 3 * 300e3 + 5).n === 21 && s.lager.braende === 27 && !s.soe.bod.n);
  delete s.lager.braende; s.lager.vaadt_braende = 8;
  check('vådt brænde kan ikke sælges, det skal tørre først', SIM.bodLaeg(s, 4, t + H).why === 'vaadt' && s.lager.vaadt_braende === 8);
  SIM.bodTjek(s, t + 90 * 864e5); check('en tom bod sælger intet', s.soe.bod.kasse === 0);
}

console.log('--- plager og gæster ---');
{
  const s = gaard(DEC); SIM.soeAabn(s, DEC); s.lager.fisk = 10;
  let ev = []; for (let i = 0; i < 600 && !ev.some((e) => e.type === 'gaest_kommer'); i++) ev = SIM.soeTick(s, DEC + i * 1000, 1);
  check('fiskehejren kommer, når der er fisk i laden', s.soe.gaest && s.soe.gaest.id === 'hejre');
  check('et tryk jager den væk', SIM.soeJag(s, DEC).ok && !s.soe.gaest && s.lager.fisk === 10);
  for (let i = 0; i < 1200 && !s.soe.gaest; i++) SIM.soeTick(s, DEC + i * 1000, 1);
  for (let i = 0; i < 50; i++) SIM.soeTick(s, DEC, 1);
  check('ellers tager den 2 fisk (kun mens man er ved søen)', s.lager.fisk === 8);
  let aff = 0; for (let i = 0; i < 3600; i++) aff += SIM.soeTick(s, DEC, 1).filter((e) => e.type === 'affald').length;
  check('affald driver ind, højst 3 ad gangen', s.soe.affaldNu.length === 3);
  const b0 = s.blade; SIM.soeAffald(s, 0, DEC); SIM.soeAffald(s, 0, DEC); SIM.soeAffald(s, 0, DEC);
  check('hvert 3. stykke affald giver et kløverblad', s.blade === b0 + 1 && s.soe.affald === 3);
}

console.log('--- gem, tekster og kort ---');
{
  const s = gaard(DEC); SIM.soeAabn(s, DEC); SIM.soeFaeld(s, 1, DEC); s.soe.bog.aborre = { n: 2, max: 30 };
  const m = KG.STATE.migrate(JSON.parse(JSON.stringify(s)), DEC);
  check('Søen og dens tilstand gemmes og hentes igen', m.omraader.soeen && m.soe.traer[1].stub === 0 && SIM.traeView(m, 1, DEC).state === 'voksen' && m.soe.bog.aborre.max === 30 && m.byg.baadhus);
  const gl = JSON.parse(JSON.stringify(gaard(DEC))); delete gl.soe;
  check('et gammelt gem uden Søen får den', !!KG.STATE.migrate(gl, DEC).soe);
  const tekster = JSON.stringify([KG.SOE_LINES, KG.SOE_KORT, KG.SOE_VARER.map((k) => KG.CROPS[k]), KG.SOE_BYG.map((id) => KG.BYG[id]), KG.SOE_FISK, KG.SOE_SVAMPE, KG.SOE_GAEST, KG.SOE_SVAMP_REGEL, KG.SOE_TRAE_ART]);
  check('ingen tankestreger i Søens tekster', !DASH.test(tekster));
  check('alle Søens Vidste du-kort er gyldige', KG.SOE_KORT.length >= 12 && KG.SOE_KORT.every((c) => c.id && c.q && c.svar.length >= 2 && c.rigtig >= 0 && c.rigtig < c.svar.length && c.fakta));
}

console.log('--- robotten: Søen må ikke overtage gården ---');
{
  const f = BS.koer('flittig', 21, true), fu = BS.koer('flittig', 21, false), d = BS.koer('doven', 21, true), du = BS.koer('doven', 21, false);
  const niv = (r, dag) => r.r.rows[dag - 1].niveau;
  console.log('     flittig niveau dag 14: uden ' + niv(fu, 14) + ', med ' + niv(f, 14) + '. Dag 21: ' + niv(fu, 21) + ', ' + niv(f, 21) + '. Søens mønter ' + f.stat.moenter + ', kløverblade ' + f.stat.blade);
  check('flittig: Søen åbner inden for de første 4 dage', f.r.log.some((q) => q[1] === 'søen åben' && q[0] < 4 * 24));
  check('flittig: niveauet dag 14 og 21 er højst 1 over uden Søen', niv(f, 14) - niv(fu, 14) <= 1 && niv(f, 21) - niv(fu, 21) <= 1 && niv(f, 14) >= niv(fu, 14));
  check('flittig: mønterne hober sig op senere end uden Søen', (f.r.maal.hober[0] || 99) > (fu.r.maal.hober[0] || 99));
  check('flittig: Søen giver mønter og bruges hver dag', f.stat.moenter > 20000 && f.stat.fisk > 0 && f.stat.svampe > 0 && f.stat.lavet > 0);
  check('doven: niveauet er det samme eller lidt højere med Søen', niv(d, 21) >= niv(du, 21) && niv(d, 21) - niv(du, 21) <= 1);
  check('doven: Søens huse købes også af den dovne', d.stat.koebt.length >= 5, d.stat.koebt.length);
  check('kløverblade fra Søen er få i forhold til gården (under 30 om dagen)', f.stat.blade / 21 < 30, (f.stat.blade / 21).toFixed(1));
}

if (process.env.KUN_SIM) { console.log(failed ? `\n${failed} FEJL af ${count}` : `\nALT GRØNT (${count} tjek)`); process.exit(failed ? 1 : 0); }

/* ---------- 3. spillet i browseren ---------- */
const T = require('./testlib.cjs');
(async () => {
  const L = await T.setup(), { tap, G, sleep, shot, waitScr, waitLayer, waitFor } = L;
  const opsaet = async (page, niv) => {
    await page.evaluate((n) => { const KG = window.KG, st = KG.st; st.tut = KG.STATE.TUT_DONE; st.figur = true; st.navn = 'Alma'; st.niveau = n; st.xp = KG.SIM.xpFor(n); st.moenter = 30000; st.blade = 40; st.omraader.frugthaven = true; st.mat = { halm: 20, kvas: 20, sten: 20, trae: 20 }; st.sete.intro_soe_baad = 1; KG.save(); KG.go('gaard', { area: 'gaarden' }); }, niv);
    await waitScr(page, 'gaard'); await sleep(900);
    await page.evaluate(() => { while (window.KG.top()) window.KG.close(); window.KG.G.tipNu = null; window.KG.G.tips.length = 0; window.KG.G.zoomTo(0.6); }); await sleep(900);
  };
  try {
    /* låst under niveau 10 */
    let page = await L.newPage('?jul=0');
    await opsaet(page, 8);
    L.check('Gården viser billedet Søen', (await G(page, 'k.zones()')).includes('soe_skilt'));
    await tap(page, 'soe_skilt', 600);
    L.check('under niveau 10: Tag ned til søen åbner uden Lås op', (await waitLayer(page, 'soe_indgang')) && !(await G(page, 'k.zones()')).includes('soe_laas_op'));
    await shot(page, 'soe_01_laast'); await tap(page, 'luk');
    L.check('genvejen ved det lille kort vises ikke før niveau 10', !(await G(page, 'k.zones()')).includes('soe_genvej'));
    await page.close();

    /* niveau 12: lås op og tag derned */
    page = await L.newPage('?jul=0');
    await opsaet(page, 12);
    await shot(page, 'soe_02_gaarden');
    L.check('genvejen ved det lille kort vises fra niveau 10', (await G(page, 'k.zones()')).includes('soe_genvej'));
    await tap(page, 'soe_skilt', 600); await waitLayer(page, 'soe_indgang'); await shot(page, 'soe_03_indgang');
    await tap(page, 'soe_laas_op', 300);
    L.check('Lås op koster 2.500 og går ned til søen', (await waitScr(page, 'soe')) && (await G(page, 'st.omraader.soeen && st.moenter === 27500')));
    await sleep(1200); await shot(page, 'soe_04_soeen');
    const zk = await G(page, 'k.zones()');
    L.check('lærredet har fiskeplads, svampeskov, træer, siv, bådhus og Til gården', ['fiskeplads', 'svampeskov', 'skovhugst', 'braendeplads', 'siv_omr0', 'hus_baadhus', 'til_gaarden', 'laden'].every((z) => zk.includes(z)), zk.filter((z) => !/^(trae|siv|pil|hus_)/.test(z)).join(' '));
    /* træk og zoom */
    const c0 = await page.evaluate(() => Object.assign({}, window.KG.SOE_CAM));
    await L.swipe(page, 1200, 600, -500, -200, 12); await sleep(300);
    const c1 = await page.evaluate(() => Object.assign({}, window.KG.SOE_CAM));
    L.check('én finger trækker lærredet', c1.cx > c0.cx + 100 && c1.cy > c0.cy + 30, `${Math.round(c0.cx)},${Math.round(c0.cy)} til ${Math.round(c1.cx)},${Math.round(c1.cy)}`);
    await tap(page, 'zoom_ind', 900);
    L.check('lupknappen zoomer ind', (await page.evaluate(() => window.KG.SOE_CAM.z)) > c1.z * 1.2);
    await page.evaluate(() => window.KG.SOE_G.kig(900, 560, 1));
    await sleep(500);
    /* V3.14: skovhugst er et lille spil: hug tre gange, sav i takt */
    await tap(page, 'skovhugst', 600); await waitScr(page, 'soe_skov');
    L.check('tryk på Fæld træer åbner skovhugsten', await waitLayer(page, 'skov_start'));
    await tap(page, 'skov_start', 400);
    const T = (e) => page.evaluate(e);
    const hugT = async (ok) => { await page.evaluate((o) => { window.KG.SOE_T.test.sigt(o); window.KG.SOE_T.test.hug(); }, ok); await sleep(420); };
    await hugT(false); L.check('et hug ved siden af tæller ikke', (await T(() => window.KG.SOE_T.hug)) === 0);
    for (let i = 0; i < 3; i++) await hugT(true);
    await sleep(1200); L.check('tre hug samme sted: saven kommer frem', (await T(() => window.KG.SOE_T.fase)) === 'sav');
    { const lw = await T(() => window.KG.LW / 2), p0 = await L.toClient(page, lw, 640); await page.touchscreen.touchStart(p0.x, p0.y);
      for (let i = 0; i < 900 && (await T(() => window.KG.SOE_T.fase)) === 'sav'; i++) { const k = await T(() => window.KG.SOE_T.test.kugle()), q = await L.toClient(page, lw + k, 640); await page.touchscreen.touchMove(q.x, q.y); await sleep(10); }
      await page.touchscreen.touchEnd(); }
    L.check('sav i takt med kuglen fælder træet', (await T(() => window.KG.SOE_T.fase)) === 'falder' && (await T(() => window.KG.SOE_T.takt / window.KG.SOE_T.ialt)) > 0.6);
    L.check('birken er fældet: stammer og birkebark i laden, nyt træ plantet', (await waitLayer(page, 'skov_slut', 6000)) && await G(page, 'st.lager.stamme === 2 && st.lager.birkebark === 2 && st.soe.traer[0].stub === 0 && st.soe.traer[0].klarAt > k.now()'));
    await shot(page, 'soe_05_faeldet');
    await tap(page, 'skov_hjem', 600); await waitScr(page, 'soe'); await sleep(500);
    await page.evaluate(() => window.KG.SOE_G.kig(820, 700, 1)); await sleep(400);
    await tap(page, 'siv_omr0', 700);
    L.check('tryk på sivene giver tagrør', await G(page, 'st.lager.tagroer === 3'));
    await page.evaluate(() => { window.KG.st.lager.tagroer = 6; window.KG.SOE_G.kig(640, 900, 1); }); await sleep(400);
    await tap(page, 'hus_baadhus', 700);
    L.check('tryk på bådhuset åbner Det gamle bådhus', await waitLayer(page, 'soe_byg'));
    await shot(page, 'soe_06_baadhus_ruin');
    await tap(page, 'byg_start', 600);
    L.check('Istandsæt starter og bruger tagrør og træ', await G(page, '!!st.byg.baadhus.doneAt && !st.lager.tagroer && st.mat.trae === 16'));
    await tap(page, 'luk');
    await page.evaluate(() => { window.KG.skip(3700e3); }); await sleep(800);
    await tap(page, 'hus_baadhus', 700);
    L.check('færdigt bådhus åbner båden', await waitLayer(page, 'soe_baad'));
    await tap(page, 'net_saet0', 500); await tap(page, 'ruse_saet0', 500);
    L.check('sæt net og ruse', await G(page, 'st.soe.net[0].klarAt > 0 && st.soe.ruser[0].klarAt > 0'));
    await shot(page, 'soe_07_baaden'); await tap(page, 'luk');
    await page.evaluate(() => { window.KG.skip(2.1 * 3600e3); }); await sleep(700);
    const f0 = await G(page, 'st.lager.fisk || 0');
    await page.evaluate(() => { const p = window.KG.SOE_G.marks.net_boeje0; if (p) window.KG.SOE_G.kig(window.KG.SOE_CAM.cx, window.KG.SOE_CAM.cy); });
    await sleep(300);
    const harBoeje = (await G(page, 'k.zones()')).includes('net_boeje0');
    if (!harBoeje) await page.evaluate(() => window.KG.SOE_G.kig(1200, 820, 0.9));
    await sleep(400);
    await tap(page, 'net_boeje0', 800);
    L.check('tryk på nettets bøje tømmer det', (await waitLayer(page, 'soe_fangst')) && (await G(page, '(st.lager.fisk || 0)')) > f0);
    await shot(page, 'soe_08_fangst'); await tap(page, 'fangst_videre');

    /* fiskestangen med rigtige berøringer */
    await page.evaluate(() => window.KG.go('soe_fisk')); await waitScr(page, 'soe_fisk'); await sleep(500);
    await shot(page, 'soe_09_fisk_klar');
    await L.swipe(page, 700, 800, 160, -420, 12); await sleep(300);
    L.check('træk op og slip kaster', ['kast', 'vent'].includes(await page.evaluate(() => window.KG.SOE_F.fase)));
    await page.evaluate(() => { window.KG.SOE_F.biteAt = window.KG.time + 1.2; window.KG.SOE_F.naps = []; });
    L.check('flådet får bid', await waitFor(page, "window.KG.SOE_F.fase === 'bid'", 5000));
    await shot(page, 'soe_10_bid');
    const p0 = await L.toClient(page, 1200, 600);
    await page.touchscreen.touchStart(p0.x, p0.y); await sleep(60);
    L.check('tryk ved bid kroger fisken', (await page.evaluate(() => window.KG.SOE_F.fase)) === 'hal');
    /* hal ind: hold, slip når fisken trækker eller bjælken er gul */
    let holder = true, n = 0, knaek = false;
    while (n++ < 400) {
      const f = await page.evaluate(() => ({ fase: window.KG.SOE_F.fase, pull: window.KG.SOE_F.pull, t: window.KG.SOE_F.tension }));
      if (f.fase !== 'hal') { knaek = f.fase === 'knaek'; break; }
      const vil = !f.pull && f.t < 0.6;
      if (vil && !holder) { await page.touchscreen.touchStart(p0.x, p0.y); holder = true; }
      else if (!vil && holder) { await page.touchscreen.touchEnd(); holder = false; }
      if (n === 12) await shot(page, 'soe_11_hal');
      await sleep(60);
    }
    if (holder) await page.touchscreen.touchEnd();
    L.check('en robot, der slipper, når fisken trækker, får fisken op uden at linen knækker', !knaek && (await page.evaluate(() => window.KG.SOE_F.fase)) === 'fanget');
    await sleep(400); await shot(page, 'soe_12_maalebraet');
    const fisk = await page.evaluate(() => window.KG.SOE_F.fisk);
    const ld0 = await G(page, '(st.lager.fisk || 0) + (st.lager.oerred || 0)'), bl0 = await G(page, 'st.blade');
    await tap(page, fisk.skalUd ? 'saet_ud' : 'behold', 600);
    const ld1 = await G(page, '(st.lager.fisk || 0) + (st.lager.oerred || 0)'), bl1 = await G(page, 'st.blade');
    L.check('det rigtige valg på målebrættet (' + fisk.art + ' ' + fisk.cm + ' cm)', fisk.skalUd ? bl1 === bl0 + 1 && ld1 === ld0 : ld1 > ld0);
    await page.evaluate(() => { window.KG.SOE_F.fisk = { art: 'gedde', cm: 48, skalUd: 'maal' }; window.KG.SOE_F.test.saetFase('fanget'); }); await sleep(300);
    const lg0 = await G(page, 'st.lager.fisk || 0');
    await tap(page, 'behold', 500);
    L.check('en gedde på 48 cm i spanden: Otto retter, og den kommer ud igen', (await G(page, 'st.lager.fisk || 0')) === lg0 && /mindstemålet/.test(await G(page, 'k.lastSay')));
    await sleep(1600);
    L.check('efter fangsten kan man kaste igen', (await page.evaluate(() => window.KG.SOE_F.fase)) === 'klar');
    await page.evaluate(() => { window.KG.SOE_F.test.kast(0.6); window.KG.SOE_F.biteAt = window.KG.time + 30; }); await sleep(1000);
    await L.tapAt(page, 1200, 600, 400);
    L.check('tryk før bid: fisken bliver bange', (await page.evaluate(() => window.KG.SOE_F.fase)) === 'skraemt');
    await tap(page, 'til_soeen'); L.check('Til søen går tilbage til lærredet', await waitScr(page, 'soe'));

    /* svampestien (V3.08) */
    await page.evaluate(() => window.KG.go('soe_svamp')); await waitScr(page, 'soe_svamp');
    L.check('svampestien starter med billedinstruktioner og reglen', await waitLayer(page, 'svamp_start'));
    await shot(page, 'soe_13_svamp_start');
    await tap(page, 'svamp_start', 500);
    const d0 = await page.evaluate(() => window.KG.SOE_SV.d); await sleep(800);
    L.check('figuren går selv ad stien', (await page.evaluate(() => window.KG.SOE_SV.d)) > d0 + 100);
    await shot(page, 'soe_14_svamp_sti');
    /* stryg op skifter ét spor */
    const l0 = await page.evaluate(() => window.KG.SOE_SV.lane);
    await page.keyboard.press('ArrowUp'); await sleep(200);
    L.check('stryg op: ét spor op', (await page.evaluate(() => window.KG.SOE_SV.lane)) === Math.max(0, l0 - 1));
    await page.mouse.move(700, 900); await page.mouse.down(); await page.mouse.move(700, 960, { steps: 3 }); await page.mouse.move(700, 1040, { steps: 3 }); await page.mouse.up(); await sleep(200);
    L.check('stryg ned med fingeren: ét spor ned', (await page.evaluate(() => window.KG.SOE_SV.lane)) === Math.max(0, l0 - 1) + 1);
    /* læg en spiselig, en giftig, en under blade og en gren lige foran figuren */
    const put = (art, extra) => page.evaluate((a, e) => { const SV = window.KG.SOE_SV; const q = Object.assign({ type: 'svamp', art: a, d: SV.d + 150, lane: SV.lane, state: 'vokser', skjult: false, i: 900 + SV.items.length }, e || {}); SV.items.push(q); return q.i; }, art, extra);
    const k0 = await page.evaluate(() => window.KG.SOE_SV.kurv.length);
    await put('kantarel'); await page.keyboard.press(' '); await sleep(150);
    L.check('tryk: den spiselige svamp foran dig kommer i kurven', (await page.evaluate(() => window.KG.SOE_SV.kurv.length)) === k0 + 1);
    const h0 = await page.evaluate(() => window.KG.SOE_SV.hjerter);
    await put('groenflue'); await page.keyboard.press(' '); await sleep(150);
    L.check('plukker man en giftig svamp, mister man et hjerte, og den kommer ikke i kurven', (await page.evaluate(() => window.KG.SOE_SV.hjerter)) === h0 - 1 && (await page.evaluate(() => window.KG.SOE_SV.kurv.length)) === k0 + 1);
    await put('karljohan', { skjult: true }); await page.keyboard.press(' '); await sleep(150);
    const sk = await page.evaluate(() => { const q = window.KG.SOE_SV.items[window.KG.SOE_SV.items.length - 1]; return { skjult: q.skjult, state: q.state }; });
    L.check('første tryk blæser bladene væk, andet tryk plukker', !sk.skjult && sk.state === 'vokser');
    await page.keyboard.press(' '); await sleep(150);
    await shot(page, 'soe_15_svamp_pluk');
    const r0 = await page.evaluate(() => window.KG.SOE_SV.rigtige);
    await put('roedflue'); await page.evaluate(() => { const SV = window.KG.SOE_SV; SV.items[SV.items.length - 1].d = SV.d + 10; }); await sleep(700);
    L.check('en giftig svamp, man går forbi i sit spor, tæller som rigtigt', (await page.evaluate(() => window.KG.SOE_SV.rigtige)) === r0 + 1);
    const h1 = await page.evaluate(() => window.KG.SOE_SV.hjerter), kk = await page.evaluate(() => window.KG.SOE_SV.kurv.length);
    await page.evaluate(() => { const SV = window.KG.SOE_SV; SV.items.push({ type: 'hind', art: 'gren', d: SV.d + 120, lane: SV.lane, i: 999 }); }); await sleep(900);
    L.check('går man ind i en gren, mister man et hjerte og en svamp', (await page.evaluate(() => window.KG.SOE_SV.hjerter)) === Math.max(0, h1 - 1) && (await page.evaluate(() => window.KG.SOE_SV.kurv.length)) === Math.max(0, kk - 1));
    const lyd = await page.evaluate(() => { const SV = window.KG.SOE_SV; SV.items.push({ type: 'hind', art: 'sten', d: SV.d + 220, lane: SV.lane, i: 998 }); SV.test.skift(SV.lane === 2 ? -1 : 1); return SV.hjerter; }); await sleep(900);
    L.check('skifter man spor, kommer man uden om stenen', (await page.evaluate(() => window.KG.SOE_SV.hjerter)) === lyd);
    const kurv = await page.evaluate(() => window.KG.SOE_SV.kurv.length);
    const s0 = await G(page, 'st.lager.svampe || 0');
    await page.evaluate(() => window.KG.SOE_SV.test.slutTur()); await sleep(600);
    L.check('turen er slut: svampene ligger i laden', (await waitLayer(page, 'svamp_slut')) && (await G(page, 'st.lager.svampe || 0')) === s0 + kurv, kurv);
    await shot(page, 'soe_16_svamp_slut');
    await tap(page, 'svamp_hjem'); await waitScr(page, 'soe');

    /* brændespillet (V3.08) */
    await page.evaluate(() => { window.KG.st.lager.stamme = 3; }); 
    await tap(page, 'knap_braende', 600); await waitScr(page, 'soe_braende');
    L.check('brændespillet åbner fra knappen ved søen', await waitLayer(page, 'braende_start'));
    await shot(page, 'soe_18_braende_start');
    await tap(page, 'braende_start', 500);
    const b = (e) => page.evaluate(e);
    let perf = 0, kv = 0;
    for (let i = 0; i < 40 && kv < 3; i++) {
      const f = await b(() => window.KG.SOE_B.fase); if (f !== 'sigt') { await sleep(120); continue; }
      const idx = await b(() => window.KG.SOE_B.idx);
      await b(() => { window.KG.SOE_B.test.sigt(true); window.KG.SOE_B.test.hug(); }); await sleep(700);
      if ((await b(() => window.KG.SOE_B.idx)) > idx) kv++;
      if (i === 0) await shot(page, 'soe_19_braende_hug');
    }
    perf = await b(() => window.KG.SOE_B.perfekte);
    /* V3.14: en stor kævle skal rammes rigtigt tre gange i streg */
    { const st = (ok) => page.evaluate((o) => { window.KG.SOE_B.test.sigt(o); window.KG.SOE_B.test.hug(); }, ok), sigt = async () => { for (let i = 0; i < 40 && (await b(() => window.KG.SOE_B.fase)) !== 'sigt'; i++) await sleep(60); };
      await sigt(); await b(() => { const B = window.KG.SOE_B; B.cur.n = 3; B.cur.ramt = 0; B.t3 = B.idx; });
      await st(true); await sleep(250); await sigt(); await st(true); await sleep(250);
      L.check('stor kævle: to rigtige slag er ikke nok', await b(() => window.KG.SOE_B.idx === window.KG.SOE_B.t3 && window.KG.SOE_B.cur.ramt === 2));
      await sigt(); await st(false); await sleep(300); L.check('stor kævle: ved siden af, og man starter forfra', await b(() => window.KG.SOE_B.cur.ramt === 0 && window.KG.SOE_B.fase === 'fast'));
      await b(() => window.KG.SOE_B.test.hug()); await sleep(200);
      for (let i = 0; i < 3; i++) { await sigt(); await st(true); await sleep(250); }
      await sleep(600); L.check('stor kævle: tre rigtige i streg flækker den', await b(() => window.KG.SOE_B.idx === window.KG.SOE_B.t3 + 1)); await sigt(); }
    L.check('hug lige på revnen flækker kævlen, og lutter perfekte hug tæller', kv >= 3 && perf >= 3, kv + ' kævler, ' + perf + ' perfekte');
    await b(() => { window.KG.SOE_B.test.sigt(false); window.KG.SOE_B.test.hug(); }); await sleep(400);
    L.check('hug ved siden af: øksen sidder fast', (await b(() => window.KG.SOE_B.fase)) === 'fast');
    await shot(page, 'soe_20_braende_fast');
    await b(() => window.KG.SOE_B.test.hug()); await sleep(500);
    L.check('tryk igen: øksen kommer ud', (await b(() => window.KG.SOE_B.fase)) === 'sigt');
    const vb0 = await G(page, 'st.lager.vaadt_braende || 0');
    await b(() => window.KG.SOE_B.test.slutTur()); await sleep(600);
    L.check('egne stammer bliver til vådt brænde i laden (4 pr. stamme plus 1 pr. perfekt)', (await waitLayer(page, 'braende_slut')) && (await G(page, 'st.lager.vaadt_braende || 0')) === vb0 + 3 * 4 + 1 + perf && (await G(page, 'st.lager.stamme || 0')) === 0, (await G(page, 'st.lager.vaadt_braende || 0')) - vb0);
    await shot(page, 'soe_21_braende_slut');
    await tap(page, 'braende_hjem'); await waitScr(page, 'soe');

    /* fiskehandleren */
    await page.evaluate(() => { const st = window.KG.st; st.niveau = 13; st.byg.fiskehandel.lvl = 1; st.lager.krebs = 14; window.KG.SOE_G.kig(1750, 1500, 1); }); await sleep(500);
    await tap(page, 'hus_fiskehandel', 600);
    L.check('fiskehandleren åbner', await waitLayer(page, 'soe_handel'));
    await tap(page, 'hylde0', 600); await waitLayer(page, 'soe_vaelg'); await tap(page, 'vare_krebs', 600);
    L.check('krebs på hylden', await G(page, "st.soe.handel.hylder[0].vare === 'krebs' && st.soe.handel.hylder[0].n === 10"));
    await page.evaluate(() => { const l = window.KG.st.lager; l.svampe = 6; window.KG.SOE_HANDEL.forEach((k) => { l[k] = l[k] || 3; }); });
    await tap(page, 'hylde1', 600); await waitLayer(page, 'soe_vaelg'); await shot(page, 'soe_17b_vaelg');
    { const set = new Set(); for (let side = 0; side < 3; side++) { (await page.evaluate(() => window.KG.zones().map((z) => z.name).filter((q) => q.startsWith('vare_')))).forEach((q) => set.add(q)); if (!(await page.evaluate(() => window.KG.zones().some((z) => z.name === 'vaelg_side_frem')))) break; await tap(page, 'vaelg_side_frem', 300); }
      L.check('alle 13 varer kan vælges (12 pr. side, som i gårdbutikken)', await page.evaluate((a) => window.KG.SOE_HANDEL.every((k) => a.includes('vare_' + k)), [...set]), set.size); }
    L.check('varevalget viser prisen pr. stk.', await page.evaluate(() => window.KG.SIM.handelPris('svampe', window.KG.st) > 0));
    await page.evaluate(() => { window.KG.top().side = 0; }); await sleep(200);
    await tap(page, 'vare_svampe', 600);
    L.check('svampe på hylden', await G(page, "st.soe.handel.hylder[1].vare === 'svampe' && st.soe.handel.hylder[1].n === 6"));
    await shot(page, 'soe_17_handel'); await tap(page, 'luk');
    /* V3.15: brændeboden */
    await page.evaluate(() => { const st = window.KG.st; st.lager.braende = 10; delete st.lager.vaadt_braende; window.KG.SOE_G.kig(1880, 1500, 1); }); await sleep(700); await shot(page, 'soe_22_bod');
    await tap(page, 'braendebod', 600);
    L.check('brændeboden åbner', await waitLayer(page, 'soe_bod'));
    await tap(page, 'bod_laeg', 400); L.check('+4 lægger fire stykker', await G(page, 'st.soe.bod.n === 4 && st.lager.braende === 6'));
    await tap(page, 'bod_fyld', 400); L.check('Fyld op lægger resten', await G(page, 'st.soe.bod.n === 10 && !st.lager.braende'));
    await page.evaluate(() => { const b = window.KG.st.soe.bod; b.next -= 2 * 300e3; }); await sleep(1500); await shot(page, 'soe_23_bod_vindue');
    L.check('kunderne har købt, og kassen kan tømmes', (await G(page, 'st.soe.bod.kasse')) > 0 && (await tap(page, 'bod_kasse', 400)) && (await G(page, 'st.soe.bod.kasse')) === 0);
    await page.evaluate(() => { const st = window.KG.st; st.soe.bod.n = 0; st.lager.vaadt_braende = 8; st.byg.braendeskur.lvl = Math.max(1, st.byg.braendeskur.lvl); }); await sleep(300); await shot(page, 'soe_24_bod_toer');
    await tap(page, 'bod_toer', 700); L.check('Tør dit brænde åbner brændeskuret', await waitLayer(page, 'byg')); await tap(page, 'luk');

    /* tilbage til gården */
    await tap(page, 'til_gaarden');
    L.check('Til gården går tilbage til Gården', await waitScr(page, 'gaard'));
    L.check('genvejen ved det lille kort går ned til søen', (await tap(page, 'soe_genvej')) && (await waitScr(page, 'soe')));
    await page.close();

    /* isen i januar */
    page = await L.newPage('?jul=0&is=1');
    await opsaet(page, 12);
    await page.evaluate(() => { const KG = window.KG; KG.SIM.soeAabn(KG.st, KG.now()); KG.go('soe'); }); await waitScr(page, 'soe'); await sleep(900);
    await shot(page, 'soe_18_is');
    await page.evaluate(() => window.KG.go('soe_fisk')); await waitScr(page, 'soe_fisk'); await sleep(500);
    L.check('isfiskeri: man borer et hul', await page.evaluate(() => window.KG.SOE_F.is && window.KG.SOE_F.fase === 'bor'));
    await L.tapAt(page, 1200, 700, 1200);
    L.check('efter boringen venter man på bid i hullet', ['kast', 'vent'].includes(await page.evaluate(() => window.KG.SOE_F.fase)));
    await shot(page, 'soe_19_isfiskeri');
    await page.close();

    L.check('ingen fejl i browseren', !L.errors.length, L.errors.slice(0, 5).join(' | '));
  } catch (e) { console.log('FEJL undtagelse:', e.message); L.fail(); }
  const r = await L.finish();
  const fejl = failed + r.failed, alle = count + r.count;
  console.log(fejl ? `\n${fejl} FEJL af ${alle}` : `\nALT GRØNT (${alle} tjek)`);
  process.exit(fejl ? 1 : 0);
})();
