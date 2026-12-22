/* ============================================================
   KLØVERGÅRDEN · data/soeen.js  (V3.07, Kaspers ønske 19/12 2026)
   Søen: et nyt lærred med en sø i midten. Tallene til husene,
   varerne, fangsten, svampene, plagerne og Vidste du-kortene.
   Designet står i projektdokumentet claude/kloevergaarden-soeen-design.md.

   Søens huse står i KG.BYG med sted 'soeen', så gårdens byggeri,
   forædling, udvidelser og mestring virker for dem uden ny kode.
   Varerne står i KG.CROPS og ligger i ladens kølerum (KG.KOELERUM),
   så de ikke fylder laden.

   Kilder (tjekket 19/12 2026):
     BEK nr. 1198 af 7/6 2021 (retsinformation.dk): mindstemål og fredningstider i ferskvand
       gedde 60 cm, fredet 15/3 til 30/4. Sandart 50 cm, fredet 1/5 til 31/5. Flodkrebs 9 cm.
     BEK nr. 486 af 15/5 2025: rekreativt fiskeri af ål i saltvand er ikke tilladt
     borger.dk: lystfiskertegn fra 18 år til folkepension, fritidsfiskertegn (net og ruser) fra 12 år
     Miljøstyrelsen: signalkrebs (invasiv, fra Nordamerika, udsat i 1970'erne), krebsepest,
       flodkrebs er den eneste hjemmehørende krebs, amerikansk mink er invasiv, odderen er fredet
     Fødevarestyrelsen "Ka' de spises?": vilde svampe må ikke spises rå, grøn og snehvid fluesvamp er dødeligt giftige
     lex.dk: grøn fluesvamp, røgning (koldrøgning med afkølet røg, varmrøgning ved 75 til 90 grader, el og bøg er bedst)
   ============================================================ */
(function (KG) {
  'use strict';
  var H = 3600, M = 60;

  /* ---------- Søen som område ---------- */
  KG.SOE = {
    niveau: 10, pris: { moenter: 2500 },
    /* lærredet i logiske pixels */
    W: 3400, H: 1900,
    /* søens vandflade (ellipse) */
    soe: { cx: 1700, cy: 980, rx: 980, ry: 470 },
    zmin: 0.5, zmax: 1.6, zstart: 0.8,
    /* dagens loft over kløverblade fra minispillene, gæster og affald */
    bladeDag: 5,
    /* minispillenes erfaring */
    xp: { fisk: 2, udsat: 2, fri: 1, svampTur: 5, svamp: 1, faeld: 2, plant: 1, siv: 1, pil: 1, net: 4, ruse: 3, affald: 1, hejre: 1, mink: 1, odder: 2, bad: 10, natur: 2 },
    kurv: [8, 12], kurvPris: { pil: 8 },
    /* V3.08: brændespillet. Egne stammer fra lageret giver 4 stykker vådt brænde (som brændeskuret), vindfælder 1.
       En kævle, der flækkes med lutter perfekte hug, giver et ekstra stykke. */
    braende: { kaevler: 8, vindDag: 12, egne: 4, vind: 1, perfekt: 1, tid: 120, slag: [1, 2, 3],  bladPerfekt: 5 },
    /* V3.08: svampestien. Figuren går selv, tre spor, stryg op og ned, tryk for at plukke */
    sti: { tid: 100, svampe: 22, forhindringer: 14, hjerter: 3 },
    /* tider i sekunder */
    traeVokse: 2 * H, sivIgen: 45 * M, pilIgen: H, netTid: 2 * H, ruseTid: 90 * M,
    netFangst: [4, 6], ruseFangst: [4, 7],
    plage: { hejre: [6 * M, 9 * M], frist: 45, tager: 2 }, odder: 12 * M, affald: 5 * M, affaldMax: 3,
    sivN: 3, pilN: 2
  };
  if (KG.AREA && KG.AREA.soeen) {
    var A = KG.AREA.soeen;
    delete A.taage; delete A.senere;
    A.pris = KG.SOE.pris; A.navn = 'Søen';
    A.siger = 'Søen. Her kan du fiske, samle svampe, fælde træer og ryge fisk.';
    /* gårdskortet viser tåge og "Åbner senere", til man har nået niveauet. Så kan den købes */
    Object.defineProperty(A, 'taage', { get: function () { var st = KG.st; return !!st && st.niveau < KG.SOE.niveau && !st.omraader.soeen; }, configurable: true });
    Object.defineProperty(A, 'senere', { get: function () { var st = KG.st; return !!st && st.niveau < KG.SOE.niveau && !st.omraader.soeen; }, configurable: true });
  }

  /* ---------- varerne ---------- */
  var V = function (id, navn, pris, info, x) { var c = { id: id, navn: navn, pris: pris, sted: 'vare', soe: true, info: info }; for (var k in (x || {})) c[k] = x[k]; return c; };
  var VARER = [
    V('fisk', 'Fisk', 12, 'Fersk fisk fra søen: aborrer, skaller, brasener, suder og karper.'),
    V('oerred', 'Ørred', 30, 'Regnbueørreder er sat ud i søen. De bider kun på fiskestangen, langt ude.'),
    V('krebs', 'Krebs', 8, 'Signalkrebs fra ruserne. De er invasive, så det er godt at fange dem.'),
    V('svampe', 'Svampe', 10, 'Spiselige svampe fra skovbunden. Spis dem aldrig rå.'),
    V('stamme', 'Stamme', 12, 'En stamme fra søskoven. Kløv den til brænde.'),
    V('birkebark', 'Birkebark', 6, 'Bark fra birken. Den brænder godt og giver røg.'),
    V('vaadt_braende', 'Vådt brænde', 7, 'Nykløvet brænde er vådt. Det skal tørre, før det brænder godt.'),
    V('braende', 'Brænde', 14, 'Tørt brænde til røgeriet. Tørt træ giver mindre røg og mere varme.'),
    V('tagroer', 'Tagrør', 5, 'Tagrør fra sivene. Man kan lægge tag af dem.'),
    V('pil', 'Pil', 5, 'Lange, bløde pilegrene. Man fletter kurve og ruser af dem.'),
    V('saltfisk', 'Saltfisk', 86, 'Salt trækker vandet ud af fisken, så den kan holde sig længe.'),
    V('varmroeget', 'Varmrøget fisk', 104, 'Varmrøget fisk bliver varm hele vejen igennem. Den er klar til at spise.'),
    V('birkeroeget', 'Birkerøget fisk', 117, 'Fisk røget over birkebark.'),
    V('koldroeget', 'Koldrøget ørred', 156, 'Ved koldrøgning er røgen afkølet, før den når fisken. Det tager lang tid.'),
    V('fiskefrikadeller', 'Fiskefrikadeller', 78, 'Fiskefrikadeller af fisk, æg og mel fra gården.'),
    V('fiskesuppe', 'Fiskesuppe', 116, 'Fiskesuppe med gulerødder og løg fra gården.'),
    V('krebs_kogte', 'Kogte krebs', 90, 'Kogte krebs bliver røde. I Sverige holder man krebsefest i august.'),
    V('svampe_toerrede', 'Tørrede svampe', 130, 'Tørrede svampe kan holde sig i mange måneder.'),
    V('svampe_syltede', 'Syltede svampe', 119, 'Svampe i glas med eddike og løg.')
  ];
  KG.SOE_VARER = VARER.map(function (c) { return c.id; });
  KG.SOE_RAA = ['fisk', 'oerred', 'krebs', 'svampe', 'stamme', 'birkebark', 'vaadt_braende', 'braende', 'tagroer', 'pil'];
  VARER.forEach(function (c) { if (KG.CROPS && !KG.CROPS[c.id]) KG.CROPS[c.id] = c; if (KG.KOELERUM) KG.KOELERUM[c.id] = 1; });

  /* ---------- husene ved søen ---------- */
  var B = KG.BYG = KG.BYG || {};
  B.braendeskur = {
    id: 'braendeskur', navn: 'Brændeskur', bestemt: 'Brændeskuret', type: 'hus', sted: 'soeen', niveau: 10,
    lvl: [{ pris: { moenter: 1200, mat: { trae: 4 } }, tid: 20 * M }],
    opskrift: [
      { ind: { stamme: 1 }, ud: { vaadt_braende: 4 }, tid: 10 * M },
      { ind: { vaadt_braende: 4 }, ud: { braende: 4 }, tid: 2 * H }
    ],
    siger: 'Brændeskuret. Kløv stammerne til brænde, og lad brændet tørre under taget.'
  };
  B.baadhus = {
    id: 'baadhus', navn: 'Bådhus', bestemt: 'Bådhuset', gammel: 'Det gamle bådhus', type: 'baad', sted: 'soeen', niveau: 11,
    lvl: [
      { pris: { moenter: 3000, mat: { trae: 4 }, lager: { tagroer: 6 } }, tid: H, net: 1, ruser: 2 },
      { pris: { moenter: 6000, blade: 2, lager: { pil: 6 } }, tid: 2 * H, net: 2, ruser: 4, niveau: 16 },
      { pris: { moenter: 12000, blade: 4, lager: { pil: 10 } }, tid: 4 * H, net: 3, ruser: 6, niveau: 18 }
    ],
    siger: 'Bådhuset. Ro ud med båden, og sæt net og ruser i søen.',
    slidt: 'Det gamle bådhus er slidt. Taget er faldet sammen, og båden er utæt. Istandsæt det, så kan du sætte net og ruser.'
  };
  B.roegeri = {
    id: 'roegeri', navn: 'Røgeri', bestemt: 'Røgeriet', gammel: 'Det gamle røgeri', type: 'hus', sted: 'soeen', niveau: 12,
    lvl: [{ pris: { moenter: 4000, mat: { sten: 6 }, lager: { tagroer: 4 } }, tid: H }],
    opskrift: [
      { ind: { fisk: 4 }, ud: { saltfisk: 2 }, tid: 90 * M },
      { ind: { fisk: 4, braende: 2 }, ud: { varmroeget: 2 }, tid: 2 * H },
      { ind: { fisk: 4, birkebark: 2 }, ud: { birkeroeget: 2 }, tid: 3 * H },
      { ind: { oerred: 2, braende: 3 }, ud: { koldroeget: 2 }, tid: 5 * H }
    ],
    siger: 'Røgeriet. Her saltes og ryges fisken, så den kan holde sig.',
    slidt: 'Det gamle røgeri er slidt, og skorstenen er faldet ned. Renovér det, så kan du salte og ryge fisk.'
  };
  B.koekken = {
    id: 'koekken', navn: 'Fiskekøkken', bestemt: 'Fiskekøkkenet', type: 'hus', sted: 'soeen', niveau: 14,
    lvl: [{ pris: { moenter: 3500, mat: { trae: 6 } }, tid: H }],
    opskrift: [
      { ind: { fisk: 3, aeg: 2, mel: 1 }, ud: { fiskefrikadeller: 3 }, tid: 90 * M },
      { ind: { fisk: 3, gulerod: 2, loeg: 1 }, ud: { fiskesuppe: 2 }, tid: 2 * H },
      { ind: { krebs: 10 }, ud: { krebs_kogte: 2 }, tid: H },
      { ind: { svampe: 6 }, ud: { svampe_toerrede: 2 }, tid: 4 * H },
      { ind: { svampe: 4, loeg: 1 }, ud: { svampe_syltede: 2 }, tid: 3 * H }
    ],
    siger: 'Fiskekøkkenet. Her laver du mad af fisk, krebs og svampe, med æg, mel og grøntsager fra gården.'
  };
  B.fiskehandel = {
    id: 'fiskehandel', navn: 'Fiskehandel', bestemt: 'Fiskehandleren', gammel: 'Den gamle fiskebod', type: 'soebutik', sted: 'soeen', niveau: 13,
    lvl: [
      { pris: { moenter: 2500, lager: { tagroer: 4 } }, tid: H, hylder: 4 },
      { pris: { moenter: 5000, blade: 2 }, tid: 3 * H, hylder: 6, niveau: 17 },
      { pris: { moenter: 9000, blade: 4 }, tid: 6 * H, hylder: 8, niveau: 20 }
    ],
    siger: 'Fiskehandleren. Stil fisk, svampe og andre varer fra søen på hylderne. Kunderne køber dem lidt efter lidt. Hent pengene i kassen.',
    slidt: 'Den gamle fiskebod står tom, og taget er utæt. Istandsæt den, så kan du sælge fisk, krebs, svampe og brænde.'
  };
  B.badebro = {
    id: 'badebro', navn: 'Badebro', bestemt: 'Badebroen', type: 'soeting', sted: 'soeen', niveau: 15,
    lvl: [{ pris: { moenter: 2000, lager: { stamme: 4 } }, tid: 30 * M }],
    siger: 'Badebroen. Hop i søen en gang om dagen. Bad kun sammen med en voksen.'
  };
  B.redekurv = {
    id: 'redekurv', navn: 'Redekurv', bestemt: 'Redekurven', type: 'soenatur', sted: 'soeen', niveau: 11,
    lvl: [{ pris: { lager: { pil: 6 } }, tid: 20 * M }], blad: 2 * H,
    siger: 'En redekurv af pil i sivene. Ænder kan bygge rede i den, hvor ræven ikke kan komme til.'
  };
  B.flagermus = {
    id: 'flagermus', navn: 'Flagermuskasse', bestemt: 'Flagermuskassen', type: 'soenatur', sted: 'soeen', niveau: 12,
    lvl: [{ pris: { moenter: 300, lager: { stamme: 2 } }, tid: 20 * M }], blad: 3 * H,
    siger: 'En flagermuskasse ved søen. Vandflagermusen fanger insekter lige over vandet om natten.'
  };
  KG.SOE_BYG = ['braendeskur', 'baadhus', 'roegeri', 'koekken', 'fiskehandel', 'badebro', 'redekurv', 'flagermus'];
  KG.SOE_HUSE = ['braendeskur', 'roegeri', 'koekken'];
  /* udvidelser som gårdens huse: 2, 4 og 8 gange prisen, kløverblade og materialer */
  KG.SOE_HUSE.forEach(function (id) {
    var b = B[id], p = b.lvl[0].pris.moenter, MK = [{ trae: 2, sten: 2 }, { trae: 5, sten: 5 }, { trae: 10, sten: 10 }];
    (KG.UDVID || []).forEach(function (u, i) { b.lvl.push({ pris: { moenter: Math.round(p * u.x / 100) * 100, blade: u.blade, mat: MK[i] }, tid: Math.min(KG.TID_MAX || 6 * H, Math.max(1800, Math.round(u.tid * 0.7 / 1800) * 1800)), udvid: true }); });
  });
  if (KG.START_PLADSER) KG.START_PLADSER.braendeskur = 2;
  if (KG.MESTRING) { KG.MESTRING.mester.braendeskur = 'Brændehuggeren'; KG.MESTRING.mester.roegeri = 'Røgeren'; KG.MESTRING.mester.koekken = 'Kokken'; }
  if (KG.PORTION_MAT) { KG.PORTION_MAT.braendeskur = 'trae'; KG.PORTION_MAT.roegeri = 'sten'; KG.PORTION_MAT.koekken = 'trae'; }
  /* niveauskærmen viser husene, når de kommer */
  if (KG.NIVEAU) [[10, 'braendeskur'], [11, 'baadhus'], [12, 'roegeri'], [13, 'fiskehandel'], [14, 'koekken'], [15, 'badebro']].forEach(function (q) {
    var n = KG.NIVEAU[q[0]] = KG.NIVEAU[q[0]] || {}; n.byg = (n.byg || []).concat([q[1]]);
  });
  if (KG.NIVEAU && KG.NIVEAU[KG.SOE.niveau]) KG.NIVEAU[KG.SOE.niveau].omraade = 'soeen';

  /* ---------- fiskehandleren ---------- */
  /* V3.15 (Kaspers ønske 22/12): friske svampe kan sælges, og brændet har fået sin egen bod ved siden af */
  KG.SOE_HANDEL = ['fisk', 'oerred', 'krebs', 'svampe', 'saltfisk', 'varmroeget', 'birkeroeget', 'koldroeget', 'fiskefrikadeller', 'fiskesuppe', 'krebs_kogte', 'svampe_toerrede', 'svampe_syltede'];
  KG.SOE_HANDEL_R = { plads: 5, raaPlads: 10, start: 600, gange: 8, faktor: 1.5 };
  /* V3.15: brændeboden, halvtaget ved siden af fiskeboden. Den følger med, når fiskeboden er sat i stand, og bliver større med den.
     plads: hvor meget brænde der kan ligge til salg (fiskebodens trin 1, 2 og 3). tid: sekunder mellem hvert salg. Prisen er som på hylderne */
  KG.SOE_BRAENDEBOD = { vare: 'braende', plads: [24, 36, 48], tid: 300, bundt: 4,
    navn: 'Brænde til salg', siger: 'Brændeboden. Læg tørt brænde under halvtaget, så køber folk det til deres brændeovn.' };

  /* ---------- søskoven, sivene og pilen (lærredets koordinater) ---------- */
  KG.SOE_TRAER = [
    { id: 0, art: 'birk', x: 520, y: 380 }, { id: 1, art: 'el', x: 760, y: 300 }, { id: 2, art: 'boeg', x: 1010, y: 250 },
    { id: 3, art: 'birk', x: 1260, y: 230 }, { id: 4, art: 'boeg', x: 380, y: 560 }, { id: 5, art: 'el', x: 2270, y: 250 }
  ];
  KG.SOE_TRAE_ART = {
    birk: { navn: 'Birk', ud: { stamme: 2, birkebark: 2 }, info: 'Birken har hvid bark. Barken brænder godt, også når den er fugtig.' },
    el: { navn: 'El', ud: { stamme: 2 }, info: 'Ellen vokser helst ved vand. Hårdt træ som el og bøg er bedst til røgning.' },
    boeg: { navn: 'Bøg', ud: { stamme: 2 }, info: 'Bøgen er Danmarks mest almindelige løvtræ. Bøgebrænde giver god varme.' }
  };
  KG.SOE_SIV = [{ x: 820, y: 720 }, { x: 1480, y: 520 }, { x: 2560, y: 600 }];
  KG.SOE_PIL = [{ x: 2620, y: 380 }, { x: 2850, y: 520 }];
  /* husene og tingene på lærredet: [x, y] er foden */
  KG.SOE_PLADS = {
    baadhus: [640, 960], braendeskur: [330, 820], roegeri: [2900, 860], koekken: [3080, 1080], fiskehandel: [1750, 1660], braendebod: [2035, 1668],
    badebro: [2560, 1420], redekurv: [2060, 560], flagermus: [2330, 400], svampeskov: [1980, 190], skovhugst: [830, 430], braendeplads: [330, 1190], fiskeplads: [1110, 1350], gaarden: [190, 1760]
  };

  /* ---------- fangst ---------- */
  /* zone: n (nær), m (mellem), f (fjern). min og max: længde i cm. maal: mindstemål. fred: fredet [fraMåned, fraDag, tilMåned, tilDag].
     vare: hvad den bliver til i laden. vaegt: hvor ofte den bider i zonen. styrke: hvor hårdt den trækker */
  KG.SOE_FISK = {
    skalle:  { navn: 'Skalle', zoner: { n: 5, m: 2 }, min: 15, max: 30, vare: 'fisk', styrke: 0.6, farve: '#b8c4c8', finne: '#d8503a',
      fakta: 'Skallen har røde øjne og røde finner. Den lever i stimer.' },
    aborre:  { navn: 'Aborre', zoner: { n: 4, m: 3 }, min: 15, max: 38, vare: 'fisk', styrke: 0.8, farve: '#8aa050', finne: '#e0603a', striber: 1,
      fakta: 'Aborren har mørke striber og en pigget rygfinne. Den jager små fisk i flok.' },
    brasen:  { navn: 'Brasen', zoner: { m: 4, f: 1 }, min: 25, max: 55, vare: 'fisk', styrke: 0.9, farve: '#a89a70', finne: '#6a6050', hoej: 1,
      fakta: 'Brasen er høj og flad. Den roder efter føde i mudderet på bunden.' },
    suder:   { navn: 'Suder', zoner: { m: 3 }, min: 25, max: 45, vare: 'fisk', styrke: 0.9, farve: '#5a7a3a', finne: '#3a5028',
      fakta: 'Suderen er grøn og glat og har små røde øjne. Den kan klare sig i vand med lidt ilt.' },
    karpe:   { navn: 'Karpe', zoner: { m: 2, f: 2 }, min: 35, max: 70, vare: 'fisk', styrke: 1.25, farve: '#b08a3a', finne: '#7a5a28', hoej: 1,
      fakta: 'Karpen har små skægtråde ved munden. Den kan blive meget gammel.' },
    gedde:   { navn: 'Gedde', zoner: { f: 3, m: 1 }, min: 40, max: 95, vare: 'fisk', styrke: 1.35, farve: '#6a8a48', finne: '#8a7a40', lang: 1, maal: 60, fred: [3, 15, 4, 30],
      fakta: 'Gedden er en rovfisk. Den skal være mindst 60 cm, før man må tage den med hjem, og den er fredet fra 15. marts til 30. april.' },
    sandart: { navn: 'Sandart', zoner: { f: 2 }, min: 35, max: 68, vare: 'fisk', styrke: 1.15, farve: '#9aa08a', finne: '#5a5a50', striber: 1, lang: 1, maal: 50, fred: [5, 1, 5, 31],
      fakta: 'Sandarten ser godt i mørkt vand. Den skal være mindst 50 cm, og den er fredet hele maj.' },
    oerred:  { navn: 'Regnbueørred', zoner: { f: 2 }, min: 30, max: 55, vare: 'oerred', styrke: 1.1, farve: '#9ab0b8', finne: '#c86a8a', regnbue: 1,
      fakta: 'Regnbueørreden har en lyserød stribe langs siden. Den kommer fra Nordamerika og er sat ud i søen.' }
  };
  KG.SOE_FISK_ORDER = ['skalle', 'aborre', 'brasen', 'suder', 'karpe', 'gedde', 'sandart', 'oerred'];
  /* nettet fanger det, der svømmer i søen. Små gedder og sandarter kommer ud igen */
  KG.SOE_NET = { skalle: 5, aborre: 4, brasen: 3, suder: 2, karpe: 1, gedde: 1, sandart: 1 };

  /* ---------- svampene ---------- */
  /* spis: true (spiselig) eller false. doed: dødeligt giftig. maaned: sæsonen. paa: 'stamme' vokser på træ */
  KG.SOE_SVAMPE = {
    kantarel:   { navn: 'Kantarel', spis: true, maaned: [7, 8, 9, 10], kende: 'Æggeblommegul, formet som en tragt, med lister under hatten.' },
    karljohan:  { navn: 'Karl Johan', spis: true, maaned: [8, 9, 10, 11], kende: 'Brun hat som en bolle, svamp med små rør under hatten og en tyk, lys stok.' },
    oestershat: { navn: 'Østershat', spis: true, maaned: [10, 11, 12, 1, 2, 3], paa: 'stamme', kende: 'Grå og formet som en vifte. Den vokser på døde træstammer, også om vinteren.' },
    pigsvamp:   { navn: 'Pigsvamp', spis: true, maaned: [8, 9, 10, 11], kende: 'Lys orange med små bløde pigge under hatten.' },
    roedflue:   { navn: 'Rød fluesvamp', spis: false, maaned: [8, 9, 10, 11], kende: 'Rød hat med hvide prikker. Den er giftig.' },
    groenflue:  { navn: 'Grøn fluesvamp', spis: false, doed: true, maaned: [8, 9, 10], kende: 'Grønlig hat, hvide lameller, en ring på stokken og en pose ved foden. Den er dødeligt giftig.' },
    hvidflue:   { navn: 'Snehvid fluesvamp', spis: false, doed: true, maaned: [8, 9, 10], kende: 'Helt hvid med ring og pose ved foden. Den er dødeligt giftig.' }
  };
  KG.SOE_SVAMP_ORDER = ['kantarel', 'karljohan', 'oestershat', 'pigsvamp', 'roedflue', 'groenflue', 'hvidflue'];
  KG.SOE_SVAMP_REGEL = 'Spis aldrig en svamp, før en voksen, der kender svampe, har tjekket den. Og spis aldrig svampe rå.';

  /* ---------- plager og gæster ---------- */
  KG.SOE_GAEST = {
    hejre: { navn: 'Fiskehejre', kommer: 'En fiskehejre lurer ved fiskekassen. Tryk på den!', vaek: 'Fiskehejren fløj. Den står musestille i vandkanten og snapper fisk med sit lange næb.', tog: 'Fiskehejren tog to fisk. Næste gang går det bedre.' },
    mink: { navn: 'Mink', kommer: 'En mink er ved fangsten. Tryk på den!', vaek: 'Minken løb. Den kommer fra Nordamerika og er sluppet ud fra minkfarme. Den spiser fugle, fisk og krebs.', tog: 'Minken tog to fra fangsten. Næste gang går det bedre.' },
    odder: { navn: 'Odder', hej: 'Odderen svømmer forbi. Den spiser fisk og krebs, og den er fredet i Danmark. Den lever kun, hvor vandet er rent.' },
    affald: { navn: 'Affald', samlet: 'Godt. Affald i søen kan skade fisk og fugle.', blad: 'Søen er renere. Du får et kløverblad.' }
  };

  /* ---------- replikker ---------- */
  KG.SOE_LINES = {
    skilt: 'Søen. Tag derned.',
    indgang: 'Tag ned til søen. Her kan du fiske, samle svampe, fælde træer og ryge fisk.',
    indgangLaast: 'Søen åbner på niveau 10.',
    aaben: 'Søen er åben! Fisk fra broen, find svampe i skoven, og fæld træer til brænde.',
    ankomst: 'Søen.',
    hjem: 'Tilbage til gården.',
    fiskeplads: 'Fisk fra broen. Træk fingeren op og slip for at kaste.',
    svampeskov: 'Svampeskoven. Find de spiselige svampe, og lad de giftige stå.',
    /* V3.14: skovhugst som et lille spil */
    skovhugst: 'Skovhugst. Hug og sav et træ, så får du stammer.',
    skovStart: 'Hug det samme sted tre gange. Sav så frem og tilbage i takt.',
    skovHug: 'Tryk, når øksen er ud for det grønne felt. Ram det samme sted tre gange.',
    skovSav: 'Træk saven frem og tilbage. Følg kuglen.',
    skovVaelt: 'Pas på! Træet vælter.',
    skovPlantet: 'Der er plantet et nyt træ. Det vokser i to timer.',
    skovIngen: 'Træerne er små endnu. Kom tilbage, når de er vokset.',
    braendeplads: 'Brændepladsen. Flæk stammerne til brænde.',
    braendeStreg: 'De store kævler skal rammes rigtigt tre gange i streg.',
    faeld: 'Træet er fældet. Plant et nyt, så der også er træer i morgen.',
    plant: 'Et nyt træ er plantet. Det vokser i to timer.',
    vokser: 'Træet vokser stadig.',
    stub: 'En stub. Tryk for at plante et nyt træ.',
    siv: 'Tagrør. Man kan lægge tag af dem.',
    sivVokser: 'Sivene gror igen.',
    pil: 'Pil. Man fletter kurve og ruser af de lange grene.',
    pilVokser: 'Pilen gror igen.',
    laast: 'Det kræver et højere niveau.',
    mangler: 'Du mangler lidt endnu.',
    netSat: 'Nettet er sat. Kom tilbage om to timer.',
    ruseSat: 'Rusen er sat. Kom tilbage om halvanden time.',
    netTomt: 'Nettet er tømt.',
    ruseTom: 'Rusen er tømt.',
    isRuse: 'Søen er frosset. Krebsene ligger stille i mudderet til foråret.',
    flodkrebs: 'En flodkrebs! Den er Danmarks egen krebs, og den er sjælden. Vi sætter den ud igen.',
    aal: 'En ål! Ålen er akut truet. Vi slipper den fri igen.',
    smaaFisk: 'En lille gedde slap ud af nettet igen. Den skal vokse sig stor.',
    kast: 'Træk fingeren op og slip for at kaste.',
    vent: 'Vent på et bid.',
    nap: 'Den nipper bare. Vent.',
    forTidligt: 'For tidligt. Fisken blev bange.',
    bid: 'Bid! Tryk nu!',
    slap: 'Fisken slap. Prøv igen.',
    hal: 'Hold fingeren nede for at hale ind. Slip, når den trækker.',
    knaek: 'Linen knækkede. Fisken er fri.',
    behold: 'I spanden.',
    udsat: 'Rigtigt. Den skal sættes ud igen.',
    udsatFri: 'Fint. Den får lov at vokse.',
    forLille: ' er under mindstemålet. Den skal sættes ud igen.',
    fredet: ' er fredet nu. Den skal sættes ud igen.',
    isHul: 'Isen er tyk. Tryk for at bore et hul.',
    svampStart: 'Find svampene. Tryk på bladene, der kan gemme sig en under.',
    iKurv: 'I kurven.',
    ladStaa: 'Godt set. Den lader vi stå.',
    giftigKurv: 'Stop! Den er giftig. Vi lægger den tilbage.',
    spiseligStaa: 'Den var faktisk spiselig.',
    kurvFuld: 'Kurven er fuld.',
    svampSlut: 'Turen er slut.',
    sti: 'Gå ad stien. Stryg op eller ned for at skifte spor. Tryk for at plukke de spiselige svampe.',
    stiBlade: 'Tryk på bladene. Måske gemmer der sig en svamp.',
    stiForhindring: 'Av! Gå uden om grenene og stenene.',
    stiTabt: 'Der røg en svamp ud af kurven.',
    braendeStart: 'Tryk, når øksen er lige over revnen. De store kævler skal rammes tre gange i streg.',
    braendePerfekt: 'Perfekt!',
    braendeFast: 'Øksen sidder fast. Tryk igen.',
    braendeSlut: 'Flot hugget. Det våde brænde skal tørre i brændeskuret, før man kan fyre med det.',
    braendeIngen: 'Der er ingen kævler lige nu. Fæld et træ, eller kom igen i morgen.',
    tomBlade: 'Ingen svamp her.',
    bad: 'Plask! Dagens bad er taget.',
    vinterbad: 'Plask! Vinterbad er koldt. Bad kun sammen med en voksen.',
    badIgen: 'Du har badet i dag. Kom igen i morgen.',
    badVoksen: 'Bad kun sammen med en voksen.',
    natur: 'Den er færdig. Den giver et kløverblad en gang imellem.',
    kasse: 'Pengene fra fiskehandleren.',
    bodKasse: 'Pengene for brændet.',
    bodLagt: 'Brændet er til salg.',
    bodFuld: 'Der er ikke plads til mere brænde.',
    bodIngen: 'Du har ikke noget tørt brænde. Flæk brænde, og lad det tørre i brændeskuret.',
    bodVaadt: 'Brændet er vådt endnu. Lad det tørre i brændeskuret først.',
    bodTom: 'Kassen er tom. Læg brænde til salg.',
    svampeSalg: 'Svampe står på hylden. De skal steges, før man spiser dem.',
    blade: 'Du får et kløverblad.'
  };

  /* ---------- Vidste du-kort ---------- */
  function art(name, params) { return { name: name, params: params || {} }; }
  var JA = { t: 'Ja', art: art('icon', { kind: 'check' }) }, NEJ = { t: 'Nej', art: art('icon', { kind: 'close' }) };
  function janej(id, trigger, q, sand, fakta, kilde) { return { id: id, trigger: trigger, type: 'janej', soe: true, q: q + ' Passer det?', say: q + ' Passer det? Ja eller nej?', svar: [JA, NEJ], rigtig: sand ? 0 : 1, fakta: fakta, kilde: kilde, blade: 2 }; }
  function tre(id, trigger, q, say, svar, rigtig, fakta, kilde) { return { id: id, trigger: trigger, soe: true, q: q, say: say, svar: svar, rigtig: rigtig, fakta: fakta, kilde: kilde, blade: 3 }; }
  var t = function (txt, a) { return { t: txt, art: a }; };
  var KORT = [
    tre('soe_aal', 'soe_aaben', 'Hvilken fisk er akut truet?', 'Hvilken fisk er akut truet? Ålen, aborren eller skallen?',
      [t('Ålen', art('soe_dyr', { art: 'aal' })), t('Aborren', art('soe_fisk', { art: 'aborre' })), t('Skallen', art('soe_fisk', { art: 'skalle' }))], 0,
      'Ålen er akut truet. I saltvand er det forbudt for lystfiskere og fritidsfiskere at fange ål.', 'Bekendtgørelse om forbud mod fiskeri af ål i saltvand, 2025'),
    janej('soe_gedde', 'soe_fisk_gedde', 'En gedde skal være mindst 60 centimeter, før man må tage den med hjem.', true,
      'Er gedden kortere, skal den sættes ud igen. Gedden er også fredet fra 15. marts til 30. april.', 'Bekendtgørelse om mindstemål og fredningstider i ferskvand, 2021'),
    tre('soe_sandart', 'soe_fisk_sandart', 'Hvor lang skal en sandart være?', 'Hvor lang skal en sandart være, før man må tage den med hjem? 30, 50 eller 80 centimeter?',
      [t('30 cm', art('icon', { kind: 'star' })), t('50 cm', art('icon', { kind: 'star' })), t('80 cm', art('icon', { kind: 'star' }))], 1,
      'Sandarten skal være mindst 50 centimeter. Den er fredet hele maj.', 'Bekendtgørelse om mindstemål og fredningstider i ferskvand, 2021'),
    janej('soe_signalkrebs', 'soe_krebs', 'Signalkrebsen kommer fra Nordamerika.', true,
      'Den blev sat ud i Danmark i 1970\u2019erne. Nu er den invasiv og kan smitte vores egen flodkrebs med krebsepest.', 'Miljøstyrelsen'),
    janej('soe_flodkrebs', 'soe_flodkrebs', 'Flodkrebsen er Danmarks eneste hjemmehørende krebs.', true,
      'Alle de andre krebs i danske søer og åer kommer fra andre lande.', 'Miljøstyrelsens krebseguide'),
    tre('soe_groenflue', 'soe_svampejagt', 'Hvilken svamp er dødeligt giftig?', 'Hvilken svamp er dødeligt giftig? Grøn fluesvamp, kantarel eller Karl Johan?',
      [t('Grøn fluesvamp', art('soe_svamp', { art: 'groenflue' })), t('Kantarel', art('soe_svamp', { art: 'kantarel' })), t('Karl Johan', art('soe_svamp', { art: 'karljohan' }))], 0,
      'Grøn fluesvamp er dødeligt giftig. Spis aldrig en svamp, før en voksen, der kender svampe, har tjekket den.', 'Fødevarestyrelsen, lex.dk'),
    janej('soe_raa', 'soe_svamp_kurv', 'Vilde svampe skal varmes, før man spiser dem.', true,
      'Mange vilde svampe giver ondt i maven, hvis man spiser dem rå.', 'Fødevarestyrelsen, Ka\u2019 de spises?'),
    tre('soe_fisketegn', 'soe_baad', 'Fra hvilken alder skal man have fisketegn for at fiske med stang?', 'Fra hvilken alder skal man have fisketegn for at fiske med stang? Fra 18 år, fra 5 år eller aldrig?',
      [t('Fra 18 år', art('icon', { kind: 'star' })), t('Fra 5 år', art('icon', { kind: 'star' })), t('Aldrig', art('icon', { kind: 'close' }))], 0,
      'Fra man er 18, til man får folkepension. Net og ruser kræver et fritidsfiskertegn, og det kan man få fra 12 år.', 'borger.dk'),
    janej('soe_koldroeg', 'soe_roegeri', 'Ved koldrøgning bliver fisken ikke kogt af røgen.', true,
      'Røgen køler af, før den når fisken. Ved varmrøgning er der 75 til 90 grader, så fisken bliver varm hele vejen igennem.', 'lex.dk'),
    tre('soe_roegtrae', 'soe_braende', 'Hvilket træ er bedst til røgning?', 'Hvilket træ er bedst til røgning? Bøg, gran eller fyr?',
      [t('Bøg', art('soe_trae', { art: 'boeg' })), t('Gran', art('pine', { seed: 2 })), t('Fyr', art('pine', { seed: 5 }))], 0,
      'Hårdt træ som bøg og el er bedst til røgning. Gran og fyr er ikke gode til det.', 'lex.dk'),
    janej('soe_mink', 'soe_mink', 'Minken hører naturligt hjemme i Danmark.', false,
      'Minken kommer fra Nordamerika. De vilde mink stammer fra dyr, der er sluppet ud fra minkfarme.', 'Miljøstyrelsen'),
    janej('soe_odder', 'soe_odder', 'Odderen er fredet i Danmark.', true,
      'Odderen lever ved rent vand og spiser fisk, krebs og frøer.', 'Miljøstyrelsen'),
    janej('soe_tagroer', 'soe_siv', 'Man kan lægge tag af tagrør.', true,
      'Tagrør vokser i rørskove ved søer og fjorde. Før i tiden blev de høstet om vinteren, når isen kunne bære.', 'Bolius'),
    janej('soe_flagermus', 'soe_flagermus', 'Vandflagermusen fanger insekter lige over vandet.', true,
      'Om natten flyver den lavt hen over søen og kan tage insekter lige fra vandoverfladen.', 'Naturhistorisk Museum'),
    janej('soe_braende', 'soe_flaek', 'Nyt brænde skal tørre, før man fyrer med det.', true,
      'Nyfældet træ skal tørre cirka et år under tag, til der kun er 18 til 20 procent vand tilbage. Vådt brænde ryger og forurener mere.', 'Bolius')
  ];
  KG.SOE_KORT = KORT;
  if (Array.isArray(KG.CARDS)) KORT.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
