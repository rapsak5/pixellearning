/* ============================================================
   KLØVERGÅRDEN · data/udvid.js  (V3.18, Kaspers ønske 26/12 2026)
   Mere at lave, når gården er bygget op:
     flere bistader (mere honning)          sylteriet (sylteagurker, syltede løg, surkål)
     figentræer og figensyltetøj            sweater og halstørklæde i spinderiet
     hytteost i mejeriet                    ismejeriet (is af mælk, æg, bær og honning)
     dyrene kan give kød i stedet           røget skinke, spegepølse m.m. i røgeriet ved Søen
     slagterboden ved gårdbutikken          flere får

   Lægges efter data/soeen.js (røgeriet skal findes) og før state.js.
   Tiderne her er spillets tider (de går ikke gennem KG.tider som de gamle).
   Priserne på det, husene laver, sættes af prisreglen (KG.foraedlPriser), undtagen dem med pris på opskriften.

   Kilder (tjekket 26/12 2026):
     Bornholmerfigen (Ficus carica 'Bornholm'): hårdfør dansk sort, selvfertil, moden i august og september
       (RHS, Laubjergs Havecenter, Lubera). Figens blomster sidder inde i selve figen (lex.dk: figen).
     Surkål: snittet hvidkål og salt, der gærer med mælkesyrebakterier (Årstiderne, Liebherr FreshMAG).
   Ikke tjekket ud over det almindelige: at spegepølse saltes, tørres og ofte ryges, at saltkød er saltet oksekød,
   og at hytteost er en frisk ost, der ikke modnes. Står som spørgsmål i README.
   ============================================================ */
(function (KG) {
  'use strict';
  var H = 3600, M = 60;
  var C = KG.CROPS, B = KG.BYG;
  var vare = function (id, navn, pris, info, x) { var c = { id: id, navn: navn, pris: pris, sted: 'vare', info: info, v318: true }; for (var k in (x || {})) c[k] = x[k]; C[id] = c; if (!x || !x.lade) KG.KOELERUM[id] = 1; return c; };

  /* ---------- varerne ---------- */
  /* frugt: ligger i laden som de andre frugter */
  vare('figen', 'Figner', 12, 'Figner er bløde og søde, når de er modne. Blomsterne sidder gemt inde i selve figen.', { lade: true, rigtig: 'cirka 3 til 4 måneder fra lille figen til moden', saeson: [8, 9] });
  /* kød fra dyrene (prisen er sat, så kød giver lidt mindre i timen end æg, mælk, uld og bacon, men mere pr. gang) */
  vare('kylling', 'Kylling', 110, 'Kød fra hønsene. Økologiske kyllinger går ude og vokser langsomt.', { rigtig: 'cirka 2 til 3 måneder, før kyllingen er stor' });
  vare('oksekoed', 'Oksekød', 230, 'Kød fra køerne. Dyrene har gået på græs.', { rigtig: 'cirka 1 til 2 år, før dyret er stort' });
  vare('lam', 'Lammekød', 85, 'Kød fra fårene. Lammene fødes om foråret og går på græs hele sommeren.', { rigtig: 'cirka et halvt år, før lammet er stort' });
  vare('skinke', 'Skinke', 105, 'Skinken er grisens lår. Den kan saltes og ryges.', { rigtig: 'cirka et halvt år, før grisen er stor' });
  /* forædlet (prisen sættes af prisreglen nedenfor) */
  vare('syltetoej_figen', 'Figensyltetøj', 150, 'Syltetøj kogt af modne figner.', { farve: '#6a2a4a' });
  vare('hytteost', 'Hytteost', 58, 'Hytteost er en frisk ost. Den skal ikke modne, så den er hurtig at lave.');
  vare('sweater', 'Sweater', 1400, 'En sweater strikket af gårdens eget garn.');
  vare('halstoerklaede', 'Halstørklæde', 900, 'Et halstørklæde strikket af gårdens eget garn.');
  vare('sylteagurker', 'Sylteagurker', 112, 'Små agurker i glas med eddike, sukker og krydderier.');
  vare('syltede_loeg', 'Syltede løg', 98, 'Løg i glas med eddike. De kan holde sig hele vinteren.');
  vare('surkaal', 'Surkål', 131, 'Surkål er snittet hvidkål og salt. Små bakterier gør kålen sur, så den kan holde sig længe.', { rigtig: 'cirka 2 til 4 uger om at gære' });
  vare('jordbaeris', 'Jordbæris', 154, 'Is af mælk, æg og jordbær fra gården.');
  vare('hindbaeris', 'Hindbæris', 82, 'Is af mælk, æg og hindbær fra gården.');
  vare('kirsebaeris', 'Kirsebæris', 82, 'Is af mælk, æg og kirsebær fra gården.');
  vare('honningis', 'Honningis', 120, 'Is af mælk og æg, sødet med honning fra bistaderne.');
  vare('roeget_skinke', 'Røget skinke', 200, 'Skinken saltes først og hænger så i røgen.', { soe: true });
  vare('spegepoelse', 'Spegepølse', 150, 'Spegepølse laves af hakket kød og salt. Den tørres og ryges, så den kan holde sig længe.', { soe: true });
  vare('saltkoed', 'Saltkød', 300, 'Saltkød er oksekød, der har ligget i salt. Saltet trækker vandet ud af kødet.', { soe: true });
  vare('roeget_lam', 'Røget lammekølle', 200, 'Lammekølle, der er saltet og røget.', { soe: true });
  vare('roeget_kylling', 'Røget kylling', 160, 'Kylling, der er røget over tørt brænde.', { soe: true });

  KG.V318 = {
    varer: Object.keys(C).filter(function (k) { return C[k].v318; }),
    koed: ['kylling', 'oksekoed', 'lam', 'skinke'],
    huse: ['sylteri', 'ismejeri'],
    siger: {
      skift: 'Dyrene skifter, når de er færdige med denne omgang.',
      skiftNu: 'Sådan. Næste gang giver de ',
      bistadeMax: 'Der er ikke plads til flere bistader.',
      bistadeKoebt: 'Et bistade mere. Nu laver bierne mere honning.',
      slagterTom: 'Laden har intet kød til slagterboden. Vælg kød ved dyrene, eller røg skinke og pølser i røgeriet ved Søen.',
      slagterKasse: 'Kunderne har købt dit kød. Du fik mønter fra kassen.'
    }
  };

  /* ---------- dyrene: vælg, hvad flokken giver ----------
     valg[0] er det, dyret altid har givet. valg[1] er kød. Man vælger ved folden. Skiftet gælder fra næste fodring.
     Dyrene bliver på gården, som da grisene kun gav bacon (ingen slagtning i billedet). */
  var valg = function (id, giver, antal, tid, navnA, navnB) {
    var D = KG.DYR[id]; if (!D) return;
    D.valg = [{ i: 0, navn: navnA }, { i: 1, navn: navnB, giver: giver, antal: antal, tid: tid, rigtig: C[giver].rigtig }];
  };
  valg('hoens', 'kylling', 1, 4 * H, 'Æg', 'Kød');
  valg('koeer', 'oksekoed', 2, 6 * H, 'Mælk', 'Kød');
  valg('faar', 'lam', 1, 6 * H, 'Uld', 'Kød');
  valg('grise', 'skinke', 2, 6 * H, 'Bacon', 'Skinke');

  /* ---------- flere får (Kaspers ønske): fire mere i trinnet fra niveau 9 i stedet for to ---------- */
  (function () {
    var D = KG.DYR.faar, T = D && D.trin; if (!T || T.n >= 4) return;
    for (var i = T.n; i < 4; i++) D.pris.push(JSON.parse(JSON.stringify(T.pris)));
    D.max += 4 - T.n; T.n = 4;
  })();

  /* ---------- flere bistader ----------
     Det første bistade købes i butikken som før. Her er prisen for bistade nr. 2, 3, 4 og 5.
     Hvert bistade giver en portion honning mere pr. omgang (KG.HONNING.portion). plads: hvor de står ved siden af det første */
  KG.BISTADER = {
    max: 5,
    pris: [{ moenter: 2000, blade: 2 }, { moenter: 3500, blade: 3 }, { moenter: 5500, blade: 4 }, { moenter: 8000, blade: 5 }],
    plads: [[0.9, 0.5], [-0.5, 1.0], [1.3, 1.5], [0.2, 2.0]],
    siger: 'Bistaderne. Flere bistader giver mere honning. Bierne flyver ud og bestøver træer, bær og blomster.'
  };

  /* ---------- figentræet ----------
     Én sort. Den sætter frugt uden bestøvning (uafh), så bistade og en anden sort gør ingen forskel */
  KG.TREES.figen = { id: 'figen', art: 'figen', navn: 'Figentræ Bornholm', kort: 'Bornholmerfigen', vokse: 3 * H, oeve: 6, frugt: 2.5 * H, udbytte: 12, selv: true, uafh: true, plager: [], vare: 'figen',
    siger: 'Et figentræ. Bornholmerfigen er en dansk sort, der tåler frost.', info: 'Figentræet sætter frugt helt uden bier. Blomsterne sidder inde i figen.' };
  KG.TRAE_ARTER.figen = { id: 'figen', navn: 'Figentræ', flertal: 'Figentræer', vare: 'figen', frugtene: 'fignerne', sorter: ['figen'], plager: [], rigtigVokse: 'cirka 2 til 4 år, før de første figner' };
  KG.TRAE_ARTER_ORDER.push('figen'); KG.TREE_ALLE.push('figen');
  if (KG.XP && KG.XP.hoest) KG.XP.hoest.figen = 3;

  /* ---------- nye opskrifter i de gamle huse ---------- */
  /* husenes egne replikker (siger) er ikke rørt, så Isabellas lydfiler stadig passer */
  B.syltehus.opskrift.push({ ind: { figen: 8 }, ud: { syltetoej_figen: 2 }, tid: 3 * H, kraeverTrae: 'figen' });
  B.mejeri.opskrift.push({ ind: { maelk: 4 }, ud: { hytteost: 3 }, tid: H });
  /* sweater og halstørklæde: prisen er sat her. Ellers ville reglen om dobbelt værdi blive lagt oven på garnets */
  B.spinderi.opskrift.push({ ind: { garn: 2 }, ud: { halstoerklaede: 1 }, tid: 3 * H, pris: 900 });
  B.spinderi.opskrift.push({ ind: { garn: 3 }, ud: { sweater: 1 }, tid: 5 * H, pris: 1400 });
  if (B.roegeri) {
    var R = KG.PRISREGEL || { A: 13, gulv: 2 };
    [
      { ind: { skinke: 2, braende: 2 }, ud: { roeget_skinke: 2 }, tid: 4 * H },
      { ind: { skinke: 2, bacon: 2, braende: 1 }, ud: { spegepoelse: 4 }, tid: 6 * H },
      { ind: { oksekoed: 2 }, ud: { saltkoed: 2 }, tid: 3 * H },
      { ind: { lam: 2, braende: 1 }, ud: { roeget_lam: 2 }, tid: 5 * H },
      { ind: { kylling: 2, braende: 1 }, ud: { roeget_kylling: 2 }, tid: 3 * H }
    ].forEach(function (o) {
      B.roegeri.opskrift.push(o);
      var ind = 0, ud = 0, k; for (k in o.ind) ind += o.ind[k] * C[k].pris; for (k in o.ud) ud += o.ud[k];
      var v = Math.max(R.gulv * ind, ind + R.A * Math.sqrt(o.tid / 60));
      for (k in o.ud) C[k].pris = Math.max(1, Math.round(v / ud));
    });
  }

  /* ---------- de nye huse ---------- */
  B.sylteri = {
    id: 'sylteri', navn: 'Sylteri', bestemt: 'Sylteriet', gammel: 'Det gamle sylteri', type: 'hus', sted: 'marken', niveau: 9,
    lvl: [{ pris: { moenter: 3500 }, tid: 45 * M }],
    opskrift: [
      { ind: { agurk: 6 }, ud: { sylteagurker: 3 }, tid: 3 * H },
      { ind: { loeg: 5 }, ud: { syltede_loeg: 3 }, tid: 3 * H },
      { ind: { kaal: 4 }, ud: { surkaal: 3 }, tid: 5 * H }
    ],
    siger: 'Sylteriet lægger grøntsager i glas. Her laver du sylteagurker, syltede løg og surkål.',
    slidt: 'Det gamle sylteri er slidt, og hylderne er tomme. Renovér det, så kan du sylte agurker, løg og kål.'
  };
  B.ismejeri = {
    id: 'ismejeri', navn: 'Ismejeri', bestemt: 'Ismejeriet', gammel: 'Det gamle ismejeri', type: 'hus', sted: 'skovkanten', niveau: 10,
    lvl: [{ pris: { moenter: 5000 }, tid: H }],
    opskrift: [
      { ind: { maelk: 3, jordbaer: 4, aeg: 1 }, ud: { jordbaeris: 3 }, tid: 2 * H },
      { ind: { maelk: 3, hindbaer: 8, aeg: 1 }, ud: { hindbaeris: 3 }, tid: 2 * H },
      { ind: { maelk: 3, kirsebaer: 10, aeg: 1 }, ud: { kirsebaeris: 3 }, tid: 2 * H, kraeverTrae: 'kirsebaer' },
      { ind: { maelk: 3, honning: 2, aeg: 2 }, ud: { honningis: 3 }, tid: 2.5 * H }
    ],
    siger: 'Ismejeriet laver is af mælk, æg, bær og honning fra gården.',
    slidt: 'Det gamle ismejeri er slidt, og ismaskinen står stille. Renovér det, så kan du lave is af mælk, æg og bær.'
  };
  /* udvidelser som de andre huse: 2, 4 og 8 gange prisen (30 % billigere som i v0.36), kløverblade og materialer */
  var UT = [2.5 * H, 6 * H, 6 * H], UM = [{ trae: 2, sten: 2 }, { trae: 5, sten: 5 }, { trae: 10, sten: 10 }];
  KG.V318.huse.forEach(function (id) {
    var b = B[id], p = b.lvl[0].pris.moenter;
    (KG.UDVID || []).forEach(function (u, i) { b.lvl.push({ pris: { moenter: Math.max(50, Math.round(p * u.x * 0.7 / 50) * 50), blade: u.blade, mat: UM[i] }, tid: UT[i], udvid: true }); });
    KG.HUSE.push(id); KG.BYG_ORDER.push(id);
  });
  KG.START_PLADSER.sylteri = 2; KG.START_PLADSER.ismejeri = 2;
  KG.PORTION_MAT.sylteri = 'trae'; KG.PORTION_MAT.ismejeri = 'sten';
  KG.MESTRING.mester.sylteri = 'Syltemesteren'; KG.MESTRING.mester.ismejeri = 'Ismageren';

  /* slagterboden: gårdbutikkens nabo. Egne hylder til kød, pølser og skinker. Virker som gårdbutikken */
  B.slagterbod = {
    id: 'slagterbod', navn: 'Slagterbod', bestemt: 'Slagterboden', gammel: 'Den gamle slagterbod', type: 'butik', sted: 'gaarden', niveau: 9,
    lvl: [
      { pris: { moenter: 3000 }, tid: H, hylder: 3 },
      { pris: { moenter: 6000, blade: 2 }, tid: 3 * H, hylder: 5 },
      { pris: { moenter: 12000, blade: 4 }, tid: 5 * H, hylder: 7 }
    ],
    siger: 'Slagterboden. Stil kød, skinker og pølser på hylderne. Kunderne køber dem lidt efter lidt. Hent pengene i kassen.',
    slidt: 'Den gamle slagterbod står tom. Renovér den, så kan du sælge kød, skinke og spegepølse fra gården.'
  };
  KG.BYG_ORDER.push('slagterbod');
  KG.SLAGTER_VARER = ['kylling', 'oksekoed', 'lam', 'skinke', 'bacon', 'roeget_skinke', 'spegepoelse', 'saltkoed', 'roeget_lam', 'roeget_kylling'];

  /* gårdbutikken kan sælge det nye fra husene, og figner står i kasser som den anden frugt */
  KG.BUTIK_FRUGT.push('figen');
  ['figen', 'syltetoej_figen', 'hytteost', 'sylteagurker', 'syltede_loeg', 'surkaal', 'jordbaeris', 'hindbaeris', 'kirsebaeris', 'honningis', 'halstoerklaede', 'sweater'].forEach(function (v) { if (KG.BUTIK_VARER.indexOf(v) < 0) KG.BUTIK_VARER.push(v); });

  /* hvor husene står (områdets egne koordinater, som i data/areas.js). Slagterboden får sin plads, når Gården tegnes */
  if (KG.BYG_PLADS) { KG.BYG_PLADS.sylteri = ['marken', 19.8, 6.6, 1.3]; KG.BYG_PLADS.ismejeri = ['skovkanten', 3.6, 14.4, 1.3]; }

  /* niveauerne: hvad der låses op */
  var nv = function (L, key, val) { var n = KG.NIVEAU[L] = KG.NIVEAU[L] || {}; if (key === 'byg') n.byg = (n.byg || []).concat([val]); else n[key] = val; };
  nv(9, 'byg', 'sylteri'); nv(9, 'byg', 'slagterbod'); nv(10, 'byg', 'ismejeri'); nv(17, 'trae', 'figen');

  /* bestillingerne kan bede om de nye varer */
  if (KG.MODTAGERE) {
    var til = function (m, vs) { var a = KG.MODTAGERE[m] && KG.MODTAGERE[m].varer; if (a) vs.forEach(function (v) { if (a.indexOf(v) < 0) a.push(v); }); };
    til('skole', ['kylling', 'oksekoed', 'hytteost', 'figen']);
    til('nabo', ['figen', 'lam', 'halstoerklaede']);
    til('plejehjem', ['syltede_loeg', 'surkaal', 'syltetoej_figen', 'halstoerklaede', 'saltkoed']);
    til('boernehave', ['jordbaeris', 'hindbaeris', 'kirsebaeris', 'honningis', 'hytteost']);
    til('koebmand', ['skinke', 'roeget_skinke', 'spegepoelse', 'roeget_lam', 'roeget_kylling', 'sylteagurker', 'surkaal', 'sweater', 'hytteost']);
  }

  /* priserne på det, de nye huse laver (prisreglen) */
  if (KG.foraedlPriser && KG.TIDER !== 'foer') KG.foraedlPriser();
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
