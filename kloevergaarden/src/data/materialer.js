/* ============================================================
   KLØVERGÅRDEN · data/materialer.js  (V3.01, del C)
   Materialer, kapacitet og naturprojekter (forslag 6, 7 og 8 fra
   genre-researchen). Kun tal og tekster. Logikken står i
   src/sim/materialer.js.

   Materialer: halm, kvas, sten og træ. De kommer fra gården selv,
              altid efter faste regler (intet held), og de fylder
              ikke i laden. De ligger på skurets hylde.
   Kapacitet: siloens trin, husenes udvidelser og de dyreste marker
              koster nu også materialer (pris.mat).
   Dyr i trin: når den første flok er fuld, kan man få flere dyr
              af samme slags. Hvert ekstra dyr koster det samme
              (som i Hay Day) og skal have halm til strøelse.
   Naturprojekter: stendige, kvasbunke, blomstereng, læhegn og
              vandhul. De koster mønter og materialer, giver
              kløverblade over tid og hjælper gården lidt, sådan
              som de gør i virkeligheden.

   Kilder (tjekket 14/12 2026):
     Slots- og Kulturstyrelsen, folderen Sten- og jorddiger: digerne er beskyttet (museumsloven § 29 a) og er levesteder
       for fugle, krybdyr, padder og insekter.
     Bolius, Få flere mariehøns i haven: mariehøns overvintrer under sten og i sprækker. Kvas-, sten- og bladbunker er gode steder.
     Bolius, Pindsvinet: pindsvin spiser bl.a. snegle (helst små snegle og æg) og søger ly i kvasbunker, hegn og buske.
     Bolius, Vand til padder: frøer og skrubtudser æder smådyr som regnorme, snegle, larver og bladlus.
     lex.dk, læhegn: et godt læhegn giver læ i 20 gange hegnets højde bag hegnet, og afgrøderne giver 3 til 8 % mere.
     lex.dk, halm: halm er de modne stængler fra korn. Det bruges som foder og strøelse, og før i tiden til stråtage.
     videnskab.dk, Hvorfor bliver der ved med at være sten på markerne: ploven og frosten bringer sten op.
     LandbrugsAvisen (Københavns og Aarhus Universitet): blomster og redepladser til vilde bier giver bedre bestøvning.
   ============================================================ */
(function (KG) {
  'use strict';
  var H = 3600;

  /* ---------- materialerne ---------- */
  KG.MAT = {
    halm: { id: 'halm', navn: 'Halm', fra: 'korn', til: 'Strøelse til nye dyr',
      siger: 'Halm. Det er stråene fra hveden og spelten. Du får halm, når du høster dem.' },
    kvas: { id: 'kvas', navn: 'Kvas', fra: 'aeble', til: 'Kvasbunken og læhegnet',
      siger: 'Kvas. Det er grene og kviste. Du får kvas, når du plukker i Frugthaven, og når træer beskæres eller fældes.' },
    sten: { id: 'sten', navn: 'Sten', fra: 'mark', til: 'Siloen, husene, stendiget og vandhullet',
      siger: 'Sten. Ploven og frosten skubber sten op i markerne. Tryk på stenene, så samler du dem.' },
    trae: { id: 'trae', navn: 'Træ', fra: 'stamme', til: 'Siloen, husene og nye marker',
      siger: 'Træ. I Skovkanten vælter en gammel stamme nu og da. Tryk på den, så saver du den op.' }
  };
  KG.MAT_ORDER = ['halm', 'kvas', 'sten', 'trae'];

  /* faste regler for, hvornår man får materialer. Ingen tilfældighed, så børn kan regne med det */
  KG.MAT_R = {
    halm: { korn: 2 },                 // 1 halm for hver 2. mark med hvede eller spelt, man høster
    sten: { hver: 8, n: 2, max: 2, nok: 16 },   // V3.03 (Kasper 14/12: alt for mange sten): sten dukker op ved hver 8. høst, højst 2 bunker venter, og ingen nye, når der ligger 16 sten i siloen
    kvas: { pluk: 4 },                 // 1 kvas for hver 4. gang, man plukker et træ eller en busk
    beskaer: { kvas: 1 },              // et træ beskæres for kræft
    faeld: { kvas: 2, trae: 2 },       // et gammelt træ fældes
    fjernBusk: { kvas: 1 },            // en gammel busk graves op
    /* en væltet stamme i Skovkanten hver halve time. Højst to ligger og venter. Den første ligger der fra start */
    stamme: { hver: 1800, max: 2, giver: { trae: 2, kvas: 1 } }
  };

  /* ---------- kapacitet: siloen, husenes udvidelser og de dyreste marker koster materialer ----------
     silo: et krav pr. trin (trin 0 er fra start). udvid: første, anden og tredje udvidelse af et hus.
     mark: fra = nummeret i REGLER.markPris (0 er mark nr. 5). Billige marker koster ingen materialer */
  KG.MAT_KRAV = {
    silo: [null, null, { trae: 2 }, { trae: 4, sten: 4 }, { trae: 6, sten: 8 }, { trae: 10, sten: 12 }],
    udvid: [{ trae: 2, sten: 2 }, { trae: 5, sten: 5 }, { trae: 10, sten: 10 }],
    mark: [{ fra: 12, krav: { trae: 1 } }, { fra: 24, krav: { trae: 2, sten: 2 } }]
  };
  (function () {
    var K = KG.MAT_KRAV, cp = function (o) { return JSON.parse(JSON.stringify(o)); };
    if (KG.BYG && KG.BYG.silo) KG.BYG.silo.lvl.forEach(function (l, i) { if (K.silo[i] && l.pris) l.pris.mat = cp(K.silo[i]); });
    (KG.HUSE || []).forEach(function (id) {
      var u = 0; KG.BYG[id].lvl.forEach(function (l) { if (l.udvid && K.udvid[u]) { l.pris.mat = cp(K.udvid[u]); u++; } });
    });
    var M = KG.REGLER && KG.REGLER.markPris; if (M) M.forEach(function (p, i) {
      var k = null; K.mark.forEach(function (m) { if (i >= m.fra) k = m.krav; }); if (k) p.mat = cp(k);
    });
  })();

  /* ---------- dyr i trin (forslag 8) ----------
     Når den første flok er fuld, kan man få n dyr mere fra niveau <niveau>. Hvert ekstra dyr koster det samme.
     Det skal have halm til strøelse, og de store dyr også træ til en større stald */
  KG.DYR_TRIN = {
    hoens:       { n: 6, niveau: 6,  pris: { moenter: 1500, mat: { halm: 1 } } },   // V3.03: før 1.800
    loebeaender: { n: 4, niveau: 8,  pris: { moenter: 1500, mat: { halm: 1 } } },   // V3.03: før 1.800
    faar:        { n: 2, niveau: 9,  pris: { moenter: 2000, mat: { halm: 2 } } },   // V3.03: før 2.500
    koeer:       { n: 2, niveau: 10, pris: { moenter: 3500, blade: 2, mat: { halm: 3, trae: 1 } } },   // V3.03: før 4.500 og 3 kløverblade
    grise:       { n: 2, niveau: 11, pris: { moenter: 2800, mat: { halm: 2, trae: 1 } } }   // V3.03: før 3.500
  };
  (function () {
    Object.keys(KG.DYR_TRIN).forEach(function (id) {
      var D = KG.DYR && KG.DYR[id], T = KG.DYR_TRIN[id]; if (!D || D.trin) return;
      T.fra = D.max; D.trin = T;
      for (var i = 0; i < T.n; i++) D.pris.push(JSON.parse(JSON.stringify(T.pris)));
      D.max += T.n;
    });
  })();

  /* ---------- naturprojekter (forslag 8) ----------
     Hvert projekt bygges én gang. Det koster mønter og materialer og tager lidt tid. Bagefter giver det et kløverblad
     hver anden time (højst to venter), og nyttedyrene flytter ind. effekt er det, projektet gør i spillet:
       mariehoens: n flere mariehøns mod bladlus
       snegleMinus: snegleplagen kræver én løbeand mindre
       snegleHalv: snegleplagen kræver halvt så mange løbeænder
       laeRaekker: i storm tager markerne i de nærmeste rækker ingen skade
       bestoev: jordbærrene er altid bestøvet. m2: så mange m² blomster lægges til tælleren
     sted: [område, gx, gy] (områdets egne fliser). str: [w, d] i fliser */
  KG.NATUR = {
    kvasbunke: { id: 'kvasbunke', navn: 'Kvasbunke', bestemt: 'Kvasbunken', niveau: 2, tid: 600,
      pris: { mat: { kvas: 6 } }, sted: ['frugthaven', 8.5, 4.0], str: [1.8, 1.2], dyr: 'pindsvin',
      effekt: { snegleMinus: 1 },
      siger: 'En kvasbunke. Grene og kviste i en stor bunke. Pindsvinet flytter ind og spiser snegle om natten.',
      virker: 'Pindsvinet spiser snegle. Mod dræbersneglene skal du bruge en løbeand mindre.',
      faerdig: 'Kvasbunken er færdig. Et pindsvin er flyttet ind.' },
    stendige: { id: 'stendige', navn: 'Stendige', bestemt: 'Stendiget', niveau: 3, tid: 1800,
      pris: { mat: { sten: 12 } }, sted: ['marken', 1.0, 18.4], str: [9.0, 0.7], dyr: 'firben',
      effekt: { mariehoens: 2 },
      siger: 'Et stendige af de sten, du har samlet på markerne. Firben, biller og mariehøns bor mellem stenene.',
      virker: 'Mariehøns sover i sprækkerne om vinteren. Du får to mariehøns mere mod bladlus.',
      faerdig: 'Stendiget er færdigt. Firben og mariehøns bor mellem stenene.' },
    blomstereng: { id: 'blomstereng', navn: 'Blomstereng', bestemt: 'Blomsterengen', niveau: 4, tid: 1800,
      pris: { moenter: 1500, blade: 2 }, sted: ['frugthaven', 0.6, 8.4], str: [3.0, 2.4], dyr: 'sommerfugl',
      effekt: { bestoev: true, m2: 400 },
      siger: 'En blomstereng med vilde blomster. Humlebier, vilde bier og sommerfugle finder mad her hele sommeren.',
      virker: 'De vilde bier bestøver jordbærrene, så de altid giver fuld høst. Og du får 400 m² blomster mere.',
      faerdig: 'Blomsterengen blomstrer. De vilde bier er kommet.' },
    laehegn: { id: 'laehegn', navn: 'Læhegn', bestemt: 'Læhegnet', niveau: 5, tid: H,
      pris: { mat: { trae: 6, kvas: 4 } }, sted: ['marken', -0.6, -4.2], str: [13.6, 0.9], dyr: 'fugl',
      effekt: { laeRaekker: 4 },
      siger: 'Et læhegn med træer og buske langs Marken. Det tager vinden, og fuglene bygger rede i det.',
      virker: 'Læhegnet tager vinden. I storm klarer de fire rækker marker nærmest hegnet sig.',
      faerdig: 'Læhegnet er plantet. Fuglene synger i buskene.' },
    vandhul: { id: 'vandhul', navn: 'Vandhul', bestemt: 'Vandhullet', niveau: 6, tid: 1.5 * H,
      pris: { mat: { sten: 10, trae: 4 } }, sted: ['marken', -5.6, 1.2], str: [2.8, 2.2], dyr: 'froe',
      effekt: { snegleHalv: true },
      siger: 'Et vandhul ved Marken. Frøer og tudser lægger æg i vandet og jager snegle i markerne.',
      virker: 'Frøerne og tudserne spiser snegle. Mod dræbersneglene skal du kun bruge halvt så mange løbeænder.',
      faerdig: 'Vandhullet er gravet. Frøerne kvækker allerede.' }
  };
  /* V3.03 (Kaspers ønske 14/12: noget at bruge sten, træ og halm til, uden at det koster mønter): kvasbunken, stendiget,
     læhegnet og vandhullet koster kun materialer. Blomsterengen koster 1.500 mønter (før 2.500) */
  KG.NATUR_ORDER = ['kvasbunke', 'stendige', 'blomstereng', 'laehegn', 'vandhul'];
  KG.NATUR_R = { bladHver: 2 * H, bladMax: 2 };

  /* ---------- Vidste du-kort til materialerne og naturprojekterne ----------
     De kommer, når man får det første af et materiale (mat_<id>) eller bygger et projekt (natur_<id>) */
  var art = function (name, params) { return { name: name, params: params || {} }; };
  var JA = { t: 'Ja', art: art('icon', { kind: 'check' }) }, NEJ = { t: 'Nej', art: art('icon', { kind: 'close' }) };
  var KORT = [
    { id: 'mat_sten', trigger: 'mat_sten', q: 'Hvorfor kommer der nye sten op i marken hvert år?', say: 'Hvorfor kommer der nye sten op i marken hvert år? Ploven og frosten, regnormene eller fuglene?',
      svar: [{ t: 'Ploven og frosten', art: art('item', { kind: 'sten' }) }, { t: 'Regnormene', art: art('item', { kind: 'regnorm' }) }, { t: 'Fuglene', art: art('fugl') }], rigtig: 0,
      fakta: 'Ploven hiver sten op, og frosten kan skubbe dem op. Regnormene flytter derimod jord og små sten nedad.', kilde: 'videnskab.dk', blade: 3 },
    { id: 'mat_halm', trigger: 'mat_halm', type: 'janej', q: 'Halm er stråene fra kornet. Passer det?', say: 'Halm er stråene fra kornet. Passer det? Ja eller nej?',
      svar: [JA, NEJ], rigtig: 0,
      fakta: 'Halm er de tørre stængler, der er tilbage, når kornet er høstet. Dyrene ligger blødt på det. Før i tiden lagde man tag af halm.', kilde: 'lex.dk', blade: 2 },
    { id: 'natur_stendige', trigger: 'natur_stendige', q: 'Hvem bor i et gammelt stendige?', say: 'Hvem bor i et gammelt stendige? Firben, fisk eller køer?',
      svar: [{ t: 'Firben', art: art('firben') }, { t: 'Fisk', art: art('item', { kind: 'fisk' }) }, { t: 'Køer', art: art('cow') }], rigtig: 0,
      fakta: 'Stendiger er levesteder for fugle, krybdyr, padder og insekter. De gamle diger er beskyttet ved lov.', kilde: 'Slots- og Kulturstyrelsen', blade: 3 },
    { id: 'natur_kvasbunke', trigger: 'natur_kvasbunke', q: 'Hvem flytter gerne ind i en kvasbunke?', say: 'Hvem flytter gerne ind i en kvasbunke? Pindsvinet, grisen eller ænderne?',
      svar: [{ t: 'Pindsvinet', art: art('pindsvin') }, { t: 'Grisen', art: art('gris') }, { t: 'Ænderne', art: art('duck') }], rigtig: 0,
      fakta: 'Pindsvinet søger ly i kvasbunker og hegn. Om natten spiser det biller, regnorme og små snegle.', kilde: 'Bolius', blade: 3 },
    { id: 'natur_blomstereng', trigger: 'natur_blomstereng', type: 'janej', q: 'Vilde bier og humlebier hjælper med at bestøve æbler og kløver. Passer det?', say: 'Vilde bier og humlebier hjælper med at bestøve æbler og kløver. Passer det? Ja eller nej?',
      svar: [JA, NEJ], rigtig: 0,
      fakta: 'Blomster og redepladser til vilde bier giver bedre bestøvning og større høst. Det har forskere fra Københavns og Aarhus Universitet undersøgt.', kilde: 'LandbrugsAvisen', blade: 2 },
    { id: 'natur_laehegn', trigger: 'natur_laehegn', q: 'Hvor langt bag hegnet giver et læhegn læ?', say: 'Hvor langt bag hegnet giver et læhegn læ? To gange hegnets højde, tyve gange eller to hundrede gange?',
      svar: [{ t: '2 gange højden', art: { stor: '2' } }, { t: '20 gange højden', art: { stor: '20' } }, { t: '200 gange højden', art: { stor: '200' } }], rigtig: 1,
      fakta: 'Et godt læhegn giver læ i 20 gange sin egen højde. Afgrøderne i læ giver 3 til 8 procent mere.', kilde: 'lex.dk', blade: 3 },
    { id: 'natur_vandhul', trigger: 'natur_vandhul', q: 'Hvad spiser skrubtudsen?', say: 'Hvad spiser skrubtudsen? Snegle, æbler eller hvede?',
      svar: [{ t: 'Snegle', art: art('item', { kind: 'snegl' }) }, { t: 'Æbler', art: art('item', { kind: 'aeble' }) }, { t: 'Hvede', art: art('item', { kind: 'korn' }) }], rigtig: 0,
      fakta: 'Frøer og skrubtudser æder smådyr som regnorme, snegle, larver og bladlus.', kilde: 'Bolius', blade: 3 }
  ];
  if (Array.isArray(KG.CARDS)) KORT.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
  KG.NATUR_KORT = KORT.map(function (c) { return c.id; });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
