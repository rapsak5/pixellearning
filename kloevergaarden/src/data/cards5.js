/* ============================================================
   KLØVERGÅRDEN · data/cards5.js  (V3.17, Kaspers ønske 24/12)
   Indlæses efter alle andre kort og retter dem:
     1. OM: 53 ja/nej-kort er skrevet om til tre eller fire billedsvar. Samme id, samme udløser og (næsten altid) samme fakta,
        så gemte spil og lydfilerne til fakta stadig passer. Før var 64 af 75 ja/nej-kort et ja.
     2. ART: svar, der før var et spørgsmålstegn, en stjerne eller et bart tal, har fået et billede.
     3. BILLEDE: de ja/nej-kort, der er tilbage (11 ja, 11 nej), viser det, de handler om.
     4. LAES: læs mere-siden. Teksten er card.fakta plus LAES' ekstra tekst. KILDER har titel og adresse.
   Teksterne er skrevet med egne ord ud fra kilderne. Har man lov til at bruge kildens egen tekst, kan den lægges
   i feltet citat på kortet ({ tekst, af }), så vises den i en ramme for sig selv.
   ============================================================ */
(function () {
  'use strict';
  var KG = window.KG; if (!KG || !Array.isArray(KG.CARDS)) return;
  function art(name, params) { return { name: name, params: params || {} }; }
  var F = function (n) { return art('fil', { n: n }); }, T = function (k) { return art('spm', { kind: k }); }, V = function (k) { return art('item', { kind: k }); };
  var AF = function (c, s) { return art('crop', { crop: c, stage: s, seed: s + 1 }); };
  var ko = art('cow'), koRoed = art('cow', { col: 'brun' }), hoene = art('hen', { col: 'brun' }), gris = art('gris'), faar = art('faar'), and = art('duck'), bi = art('bee'), kat = art('kat'), hund = art('hund'),
    orm = V('regnorm'), sne = art('snowman'), regn = art('regnsky_'), soe = art('pond', { w: 2, d: 1.5 }), lade = F('bygning_lade'), sten = V('sten'), moent = V('coin'),
    vinter = art('saeson', { kind: 'sne' }), sommer = art('saeson', { kind: 'sol' }), efter = art('saeson', { kind: 'blad' }), fisk = F('fisk_aborre');
  regn = F('regnsky');
  var n = function (t, a) { return { t: t, art: a }; };
  var M = function (antal, af, tal, taet) { return { n: antal, af: af, tal: tal, taet: taet }; };
  var K = function (kal, enhed) { return { kal: kal, enhed: enhed }; };

  /* id: [spørgsmål, svarene som de læses op, svar, rigtig, (type)] */
  var OM = {
    bier_honning: ['Hvad beskytter biavlerens dragt mod?', 'Sneen, bierne eller regnen?', [n('Sneen', sne), n('Bierne', bi), n('Regnen', regn)], 1],
    kat_rotter: ['Hvem fanger mus og rotter på gården?', 'Koen, grisen, katten eller anden?', [n('Koen', ko), n('Grisen', gris), n('Katten', kat), n('Anden', and)], 2],
    mariehoene_lus: ['Hvad spiser mariehønen helst?', 'Æbler, bladlus eller mælk?', [n('Æbler', V('aeble')), n('Bladlus', F('dyr_bladlus')), n('Mælk', V('maelk'))], 1],
    sommerfugl_larve: ['Hvad er sommerfuglen, før den får vinger?', 'En frø, en snegl eller en larve?', [n('En frø', F('dyr_froe')), n('En snegl', F('dyr_snegl_hus')), n('En larve', T('larve'))], 2],
    faar_uld: ['Hvem er lige blevet klippet?', 'Koen, det lodne får eller det korthårede får?', [n('Koen', ko), n('Det lodne får', F('dyr_faar_uld')), n('Det korthårede får', F('dyr_faar_klippet'))], 2],
    bi_honning: ['Hvad laver bierne af blomsternes saft?', 'Mælk, æblemost eller honning?', [n('Mælk', V('maelk')), n('Æblemost', V('most')), n('Honning', V('honning'))], 2],
    pattegris: ['Hvem får unger, der hedder pattegrise?', 'Fåret, grisen, hønen eller koen?', [n('Fåret', faar), n('Grisen', gris), n('Hønen', hoene), n('Koen', ko)], 1],
    svoemmehud: ['Hvem har svømmehud mellem tæerne?', 'Hønen, katten, anden eller fåret?', [n('Hønen', hoene), n('Katten', kat), n('Anden', and), n('Fåret', faar)], 2],
    ugle_nat: ['Hvornår jager de fleste ugler?', 'Når solen skinner, når det er nat, eller når det regner?', [n('Når solen skinner', F('ikon_sol')), n('Om natten', T('maane')), n('Når det regner', regn)], 1],
    hane_galer: ['Hvornår galer hanen især?', 'Midt om dagen, tidligt om morgenen eller når det sner?', [n('Midt om dagen', F('ikon_sol')), n('Tidligt om morgenen', T('solopgang')), n('Når det sner', sne)], 1],
    lam_foraar: ['Hvornår bliver de fleste lam født?', 'Om vinteren, om efteråret eller om foråret?', [n('Vinter', vinter), n('Efterår', efter), n('Forår', T('foraar'))], 2],
    gaer: ['Hvad får brødet til at hæve?', 'Sten, sne eller gær?', [n('Sten', sten), n('Sne', sne), n('Gær', T('gaer'))], 2],
    aeble_kerner: ['Hvad er der inde i et æble?', 'Mønter, et æg eller kerner?', [n('Mønter', moent), n('Et æg', V('aeg')), n('Kerner', T('kerner'))], 2],
    orm_hjaelper: ['Hvem graver gange, så jorden får luft og vand?', 'Hønen, regnormen eller bien?', [n('Hønen', hoene), n('Regnormen', orm), n('Bien', bi)], 1],
    kloever_bier: ['Hvem kommer flyvende til kløverens blomster?', 'Katten, hunden eller bierne?', [n('Katten', kat), n('Hunden', hund), n('Bierne', bi)], 2],
    svale_rede: ['Hvor bygger landsvalen sin rede?', 'I jorden, i søen eller inde i stalden?', [n('I jorden', F('mark_tom')), n('I søen', soe), n('Inde i stalden', lade)], 2],
    svale_afrika: ['Hvor flyver svalen hen om vinteren?', 'Op til isen, til Afrika eller ingen steder?', [n('Op til isen', T('is')), n('Til Afrika', T('afrika')), n('Den bliver i laden', lade)], 1],
    mariehoene_minut: ['Hvor mange bladlus kan en mariehøne spise på en dag?', 'En, tre eller tredive?', [n('En', M(1, F('dyr_bladlus'))), n('Tre', M(3, F('dyr_bladlus'))), n('Tredive', M(30, F('dyr_bladlus')))], 2],
    bi_stik: ['Hvor mange gange kan en honningbi stikke et menneske?', 'En gang, ti gange eller hundrede gange?', [n('En gang', M(1, bi)), n('Ti gange', M(10, bi)), n('Hundrede gange', M(100, bi))], 0],
    smoer_liter: ['Hvor meget mælk skal der til et kilo smør?', 'To liter, tyve liter eller to hundrede liter?', [n('2 liter', M(2, V('maelk'))), n('20 liter', M(20, V('maelk'))), n('200 liter', M(200, V('maelk')))], 1],
    droev_timer: ['Hvor mange timer om dagen tygger koen drøv?', 'En time, omkring syv timer eller hele døgnet?', [n('En time', { ur: 1 }), n('Omkring syv timer', { ur: 7 }), n('Hele døgnet', { ur: 24 })], 1],
    tomat_baer: ['Hvilken af dem er et bær?', 'Guleroden, kartoflen eller tomaten?', [n('Guleroden', V('gulerod')), n('Kartoflen', V('kartoffel')), n('Tomaten', V('tomat'))], 2],
    holstein: ['Hvem er en dansk holstein?', 'Den røde ko, den sorte og hvide ko eller fåret?', [n('Den røde ko', koRoed), n('Den sorte og hvide ko', ko), n('Fåret', faar)], 1],
    grise_mennesker: ['Hvad er der flest af i Danmark?', 'Køer, mennesker eller grise?', [n('Køer', ko), n('Mennesker', F('figur_1')), n('Grise', gris)], 2],
    so_333: ['Hvor længe har soen sine unger i maven?', 'En uge, knap fire måneder eller to år?', [n('En uge', K(1, 'uge')), n('Knap fire måneder', K(4, 'måneder')), n('To år', K(2, 'år'))], 1],
    graasten: ['Hvad er en Gråsten?', 'En ko, et gammelt dansk æble eller en gulerod?', [n('En ko', ko), n('Et dansk æble', V('aeble')), n('En gulerod', V('gulerod'))], 1],
    arbejderbi_uger: ['Hvor længe lever en arbejderbi om sommeren?', 'En dag, nogle få uger eller ti år?', [n('En dag', K(1, 'dag')), n('Nogle få uger', K('3-6', 'uger')), n('Ti år', K(10, 'år'))], 1],
    loebe: ['Hvad kommer man i mælken, når man laver ost?', 'Sten, løbe eller sne?', [n('Sten', sten), n('Løbe', T('loebe')), n('Sne', sne)], 1],
    vinterhvede: ['Hvornår bliver det meste af hveden sået?', 'Om sommeren, om efteråret eller midt om vinteren?', [n('Sommer', sommer), n('Efterår', efter), n('Vinter', vinter)], 1],
    ko_eu: ['Hvor giver køerne mest mælk?', 'I Tyskland, i Italien eller i Danmark?', [n('Tyskland', T('tyskland')), n('Italien', T('italien')), n('Danmark', T('dk'))], 2],
    ko_aar: ['Hvor længe giver en dansk malkeko mælk?', 'En uge, omkring tre år eller tyve år?', [n('En uge', K(1, 'uge')), n('Omkring tre år', K(3, 'år')), n('Tyve år', K(20, 'år'))], 1],
    honning_vand: ['Hvordan får bierne vandet ud af honningen?', 'De lægger den i sneen, de vifter med vingerne, eller de hælder den i søen?', [n('Lægger den i sneen', sne), n('Vifter med vingerne', T('vinger')), n('Hælder den i søen', soe)], 1],
    oeko_ko: ['Hvor mange ud af ti køer er økologiske?', 'Ti, fem eller en?', [n('Ti ud af ti', { ud: 10, i: 10, af: ko }), n('Fem ud af ti', { ud: 5, i: 10, af: ko }), n('En ud af ti', { ud: 1, i: 10, af: ko })], 2],
    salat_vand: ['Hvad er der mest af i salat?', 'Mælk, mel eller vand?', [n('Mælk', V('maelk')), n('Mel', V('mel')), n('Vand', T('vand'))], 2],
    agurk_familie: ['Hvem er agurken i familie med?', 'Løget, græskarret eller æblet?', [n('Løget', V('loeg')), n('Græskarret', V('graeskar')), n('Æblet', V('aeble'))], 1],
    graeskar_efteraar: ['Hvornår høster man græskar?', 'Om foråret, om vinteren eller om efteråret?', [n('Forår', T('foraar')), n('Vinter', vinter), n('Efterår', efter)], 2],
    havre_gryn: ['Hvad laver man af havre?', 'Ost, havregryn eller æblemost?', [n('Ost', V('ost')), n('Havregryn', F('vare_havregryn')), n('Æblemost', V('most'))], 1],
    clara_frijs: ['Hvad er Clara Frijs?', 'En ko, et æble eller en pære?', [n('En ko', ko), n('Et æble', V('aeble')), n('En pære', V('paere'))], 2],
    surkirsebaer_selv: ['Hvor mange surkirsebærtræer skal der til, før man får bær?', 'Et træ, tre træer eller ti træer?', [n('Et træ', M(1, F('trae_kirsebaer_frugt'))), n('Tre træer', M(3, F('trae_kirsebaer_frugt'))), n('Ti træer', M(10, F('trae_kirsebaer_frugt')))], 0],
    jysk_kvaeg: ['Hvor mange køer af racen jysk kvæg er der tilbage?', 'To, et par hundrede eller en million?', [n('To', M(2, ko)), n('Et par hundrede', M(200, ko)), n('En million', M(1, ko, '1.000.000', 1500))], 1],
    landfaar: ['Hvor kan dansk landfår klare sig?', 'Nede i søen, oppe på isen eller ude i klitterne?', [n('I søen', soe), n('På isen', T('is')), n('I klitterne', T('klit'))], 2],
    mat_halm: ['Hvad ligger dyrene blødt på?', 'Sten, halm eller mønter?', [n('Sten', sten), n('Halm', V('halm')), n('Mønter', moent)], 1],
    natur_blomstereng: ['Hvem hjælper med at bestøve æbler og kløver?', 'Sneglen, hunden eller de vilde bier?', [n('Sneglen', F('dyr_snegl')), n('Hunden', hund), n('De vilde bier', bi)], 2],
    groentkasse_uge: ['Hvad er der i en grøntkasse fra gården?', 'Garn, sten eller grøntsager?', [n('Garn', V('garn')), n('Sten', sten), n('Grøntsager', F('ting_groentkasse'))], 2],
    soe_gedde: ['Hvor lang skal en gedde være, før man må tage den med hjem?', 'Ti, tredive eller tres centimeter?', [n('10 cm', { cm: 10, fisk: 'gedde' }), n('30 cm', { cm: 30, fisk: 'gedde' }), n('60 cm', { cm: 60, fisk: 'gedde' })], 2],
    soe_signalkrebs: ['Hvor kommer signalkrebsen fra?', 'Italien, Nordamerika eller Danmark?', [n('Italien', T('italien')), n('Nordamerika', T('usa')), n('Danmark', T('dk'))], 1],
    soe_flodkrebs: ['Hvem hører naturligt hjemme i Danmark?', 'Signalkrebsen, minken eller flodkrebsen?', [n('Signalkrebsen', F('dyr_signalkrebs')), n('Minken', F('dyr_mink')), n('Flodkrebsen', F('dyr_flodkrebs'))], 2],
    soe_koldroeg: ['Hvordan er røgen, når man koldrøger en fisk?', 'Brændende varm, kølet af eller våd?', [n('Brændende varm', T('ild')), n('Kølet af', T('roeg')), n('Våd', regn)], 1],
    soe_odder: ['Hvad spiser odderen?', 'Gulerødder, brød eller fisk?', [n('Gulerødder', V('gulerod')), n('Brød', V('broed')), n('Fisk', fisk)], 2],
    soe_tagroer: ['Hvad kan man lave af tagrør?', 'Ost, et tag eller mønter?', [n('Ost', V('ost')), n('Et tag', T('straatag')), n('Mønter', moent)], 1],
    soe_flagermus: ['Hvad fanger vandflagermusen over søen?', 'Gulerødder, insekter eller æbler?', [n('Gulerødder', V('gulerod')), n('Insekter', F('dyr_guldsmed')), n('Æbler', V('aeble'))], 1],
    soe_braende: ['Hvad skal der ske med nyt brænde, før man fyrer med det?', 'Det skal i søen, det skal ud i sneen, eller det skal tørre under tag?', [n('I søen', soe), n('Ud i sneen', sne), n('Tørre under tag', F('hus_braendeskur'))], 2],
    oe_kontrol: ['Hvor mange gange om året bliver en økologisk gård mindst kontrolleret?', 'Aldrig, en gang eller halvtreds gange?', [n('Aldrig', T('aldrig')), n('En gang', M(1, F('figur_kontrollant'))), n('Halvtreds gange', M(50, F('figur_kontrollant')))], 1]
  };
  var kort = {}; KG.CARDS.forEach(function (c) { kort[c.id] = c; });
  Object.keys(OM).forEach(function (id) {
    var c = kort[id], o = OM[id]; if (!c) return;
    c.q = o[0]; c.say = o[0] + ' ' + o[1]; c.svar = o[2]; c.rigtig = o[3]; c.type = o[2].length === 4 ? 'fire' : 'tre'; c.blade = (c.blade || 2) + 1;
  });

  /* fakta, der er rettet efter kilderne 24/12 2026 */
  if (kort.mariehoene_minut) { kort.mariehoene_minut.fakta = 'En voksen mariehøne spiser mellem tyve og fyrre bladlus om dagen. Derfor er den god at have i marken.'; }
  if (kort.soe_aal) { kort.soe_aal.fakta = 'Ålen er akut truet. Lystfiskere må ikke fange ål, hverken i havet eller i søer og åer.'; }
  if (kort.oe_kontrol) { kort.oe_kontrol.fakta = 'Økologiske gårde bliver kontrolleret mindst én gang om året. Nogle af besøgene kommer uden at være meldt.'; }

  /* ---------- billeder til de svar, der manglede et ---------- */
  var A = function (id, liste) { var c = kort[id]; if (c) liste.forEach(function (a, i) { if (a) c.svar[i].art = a; }); };
  A('kartoffeltyskere', [null, T('vikinger'), T('romere')]);
  A('ingrid_marie', [T('dk'), T('england'), T('usa')]);
  A('artiskok_knop', [null, T('rod'), null]);
  A('landhoens', [K(10, 'år'), K(100, 'år'), K(2000, 'år')]);
  A('soe_sandart', [30, 50, 80].map(function (x) { return { cm: x, fisk: 'sandart' }; }));
  A('soe_fisketegn', [{ kage: 18 }, { kage: 5 }, T('aldrig')]);
  A('ko_maver', [1, 2, 4].map(function (x) { return M(x, T('mave')); }));
  A('kylling_dage', [7, 21, 100].map(function (x) { return K(x, 'dage'); }));
  A('maelk_dag', [3, 30, 300].map(function (x) { return M(x, V('maelk')); }));
  A('ost_liter', [1, 10, 50].map(function (x) { return M(x, V('maelk')); }));
  A('bi_oejne', [2, 5, 8].map(function (x) { return M(x, T('oeje')); }));
  A('landbrug_areal', [10, 60, 100].map(function (x) { return { mark: x }; }));
  A('bier_sommer', [M(100, bi, '100', 40), M(1, bi, '5.000', 350), M(1, bi, '60.000', 2200)]);
  A('regnorme_m2', [M(3, orm), M(30, orm), M(1, orm, '1.000', 1500)]);
  A('asparges_aar', [K(1, 'uge'), K(1, 'måned'), K(3, 'år')]);
  A('natur_laehegn', [2, 20, 200].map(function (x) { return M(x, F('trae_skov_1')); }));
  A('havregryn', [F('vare_havre'), F('vare_rug'), null]);
  A('saedskifte', [null, null, F('afgroede_hvede_syg')]);
  A('oe_omlaeg', [K(1, 'uge'), K(2, 'år'), K(50, 'år')]);

  /* ---------- ja/nej-kortene viser det, de handler om ---------- */
  var B = {
    raev_middag: art('raev'), drov: ko, aeg_hane: V('aeg'), orm_oejne: orm, gulerod_trae: V('gulerod'), kartoffel_jord: V('kartoffel'), gris_sved: F('dyr_gris_mudder'), aeble_efteraar: F('trae_aeble_roed_blomst'), and_fjer: and,
    aeg_hvide: V('aeg'), en_dronning: art('beehive'), taarnfalk_stille: F('plage_taarnfalk'), hoene_taender: hoene, jordbaer_noedder: V('jordbaer'), groenne_kartofler: V('kartoffel'), gulerod_orange: V('gulerod'),
    bi_dans: bi, sommerfugl_foedder: art('butterfly'), ko_fortaender: ko, falk_uv: F('plage_taarnfalk'), soe_raa: F('vare_svampe'), soe_mink: F('dyr_mink')
  };
  Object.keys(B).forEach(function (id) { if (kort[id] && kort[id].type === 'janej') kort[id].billede = B[id]; });

  /* ---------- kilder: [hvem, sidens titel, adresse]. Fundet og læst i søgeresultater 24/12 2026 ---------- */
  var X = 'https://lex.dk/', NM = 'https://www.naturhistoriskmuseum.dk/viden-forskning/naturlex/', FP = 'https://www.fiskepleje.dk/soeer/fiskeregler-og-fiskeri/';
  var KILDER = KG.KILDER = {
    droev: ['Lex', 'Drøvtygger', X + 'dr%C3%B8vtygger'], okser: ['Lex', 'Okser', 'https://denstoredanske.lex.dk/okser'], honningbier: ['Lex', 'Honningbier', X + 'honningbier'], bier: ['Lex', 'Bier', X + 'bier'], honning: ['Lex', 'Honning', X + 'honning'],
    bifamilie: ['Danmarks Biavlerforening', 'Faktaark: Bifamilien', 'https://www.biavl.dk/born-unge-2/bier-i-skolen/faktaark/faktaark_bifamilien/'], hvadbi: ['Danmarks Biavlerforening', 'Hvad er en bi?', 'https://www.biavl.dk/born-unge-2/bier-i-skolen/laes-om-bierne/hvad-er-en-bi/'], bilidt: ['Danmarks Biavlerforening', 'Bi lidt, lidt om bier', 'https://www.biavl.dk/wp-content/uploads/2024/05/BiLidt.pdf'],
    orm: ['Naturhistorisk Museum Aarhus', 'Stor regnorm', NM + 'sm%C3%A5dyr/stor-regnorm'], ormau: ['Aarhus Universitet', 'Regnorme', 'https://bios.au.dk/forskningraadgivning/temasider/klimastresslab/vores-yndlingsdyr/regnorme/'],
    kartoffel: ['Lex', 'Kartoffel', X + 'kartoffel'], tyskere: ['Lex', 'Kartoffeltyskere', X + 'kartoffeltyskere'], gulerod: ['Lex', 'Gulerod', X + 'gulerod'], groent: ['Lex', 'Grøntsager', X + 'gr%C3%B8ntsager'],
    aeg: ['Lex', 'Æg (fødevare og ernæring)', X + '%C3%A6g_-_f%C3%B8devare_og_ern%C3%A6ring'], svin: ['Lex', 'Svin', X + 'svin'], gris: ['Dyrenes Beskyttelse', 'Fakta om grisen', 'https://www.dyrenesbeskyttelse.dk/fakta-om-grisen'], uld: ['Lex', 'Uld', 'https://denstoredanske.lex.dk/uld'],
    mariehoens: ['Lex', 'Mariehøns', X + 'marieh%C3%B8ns'], mariemus: ['Naturhistorisk Museum Aarhus', 'Syvplettet mariehøne', NM + 'insekter/syvplettet-marieh%C3%B8ne'], nyttedyr: ['Lex', 'Nyttedyr', X + 'nyttedyr'], insekter: ['Lex', 'Insekter', 'https://denstoredanske.lex.dk/insekter'],
    falk: ['Naturhistorisk Museum Aarhus', 'Tårnfalk', NM + 'fugle/t%C3%A5rnfalk'], falkdof: ['Dansk Ornitologisk Forening', 'Rovfugle har røntgenblik', 'https://www.dof.dk/om-dof/nyheder?nyhed_id=584'], svale: ['Naturhistorisk Museum Aarhus', 'Landsvale', NM + 'fugle/landsvale'], ugler: ['Lex', 'Ugler', X + 'ugler'],
    kloever: ['LandbrugsAvisen', 'Kløvergræs i sædskiftet', 'https://landbrugsavisen.dk/kloevergraes-i-saedskiftet-165032'], goldfod: ['LandbrugsAvisen', 'Forvent store udsving i udbytter', 'https://landbrugsavisen.dk/mark/konsulenter-forvent-store-udsving-i-udbytter-21415'],
    frugttrae: ['Bolius', 'Sådan vælger du de bedste frugttræer', 'https://www.bolius.dk/saadan-vaelger-du-de-bedste-frugttraeer-16606'], modneaebler: ['Bolius', 'Hvornår er æbler modne?', 'https://www.bolius.dk/hvornaar-er-aebler-modne-29581'], ingrid: ['Lex', 'Ingridmarie', X + 'ingridmarie'], clara: ['Lex', 'Clara frijs', 'https://denstoredanske.lex.dk/clara_frijs'],
    ost: ['Lex', 'Ost', X + 'ost'], loebe: ['Lex', 'Løbe', X + 'l%C3%B8be'], kaerne: ['Lex', 'Kærne', X + 'k%C3%A6rne'], maelk: ['Lex', 'Mælk', X + 'm%C3%A6lk'],
    korn: ['Lex', 'Korn', X + 'korn'], havregryn: ['Lex', 'Havregryn', X + 'havregryn'], rugbroed: ['Lex', 'Rugbrød', X + 'rugbr%C3%B8d'], dej: ['Lex', 'Dej', X + 'dej'], mel: ['Lex', 'Mel', X + 'mel'],
    signal: ['Miljøstyrelsen', 'Faktaark: Signalkrebs', 'https://sgavmst.dk/media/tkflw3df/signalkrebs.pdf'], flodkrebs: ['Miljøstyrelsen', 'Krebseguide', 'https://edit.mst.dk/media/43rhe3uw/miljoestyrelsens-krebse-guide.pdf'], mink: ['Miljøministeriet', 'Invasive arter', 'https://sgavmst.dk/media/zlsnxtqb/2025_invasivearter-grundbog-25-web.pdf'], odder: ['Miljøstyrelsen', 'Bekæmpelse af mink', 'https://sgavmst.dk/media/hfefcrbk/bekmpelseafmink1.pdf'],
    gedde: ['Fiskepleje.dk', 'Fiskeri efter gedder', FP + 'gedde'], sandart: ['Fiskepleje.dk', 'Sandart', FP + 'sandart'], aal: ['Fiskepleje.dk', 'Fiskeri efter ål', FP + 'aal'],
    oeko: ['Fødevarestyrelsen', 'Økologi: Det betyder mærkerne', 'https://www.foedevarestyrelsen.dk/kost-og-foedevarer/alt-om-mad/gaa-efter-maerkningen/oekologi'], oekokontrol: ['Landbrugsstyrelsen', 'Kontrol af økologiske virksomheder', 'https://www.lbst.dk/bedrift/kontrol/kontrolbesoeg/oekologiske-virksomheder'],
    porre: ['Lex', 'Porre', X + 'porre'], graeskar: ['Lex', 'Græskarfamilien', X + 'gr%C3%A6skarfamilien'], flue: ['Lex', 'Grøn fluesvamp', X + 'gr%C3%B8n_fluesvamp'], svampe: ['Fødevarestyrelsen', 'Svampe, selvplukket', 'https://www.foedevarestyrelsen.dk/kost-og-foedevarer/alt-om-mad/kemi-i-maden/mad-med-uoensket-kemi/svampe-vilde-og-dyrkede/svampe-sankede'],
    tagroer: ['Naturhistorisk Museum Aarhus', 'Tagrør', NM + 'planter/tagr%C3%B8r'], nyttehave: ['Bolius', 'Få flere nyttedyr i haven', 'https://www.bolius.dk/nyttedyr-i-haven-16917'], tudse: ['Naturhistorisk Museum Aarhus', 'Skrubtudse', NM + 'krybdyr-og-padder/skrubtudse'], ved: ['Lex, Naturen i Danmark', 'Dødt ved som levested', 'https://naturenidanmark.lex.dk/D%C3%B8dt_ved_som_levested'], pindsvin: ['Lex', 'Pindsvin', X + 'pindsvin']
  };

  /* ---------- læs mere: id: [kilde, ekstra tekst] ---------- */
  var gen = 'Uden bakterierne i maven kunne koen slet ikke leve af græs.';
  var LAES = {
    drov: ['droev', 'Når maden er tygget to gange, er den meget finere. Så er det lettere at få kræfter ud af det seje græs.'], ko_maver: ['droev', gen], droev_timer: ['okser', 'Den gylper maden op og tygger den grundigt, før den synker den igen.'],
    bi_mad: ['hvadbi', 'Mens bien henter mad, kommer den til at flytte blomsterstøv. Det hjælper blomsten.'], bier: ['hvadbi', 'Et æbletræ kan først lave et æble, når dets blomst er blevet bestøvet.'], bier_honning: ['honning', 'Inde i bistadet bliver honningen lagt i små celler af voks.'], bi_honning: ['honning', 'Bien har en særlig honningmave, som den bærer saften hjem i.'],
    kloever_bier: ['hvadbi', 'Der lever næsten 300 slags bier i Danmark. Kun en af dem laver honning til biavleren.'], bistade: ['bifamilie', 'De bor mange tusind sammen, for en honningbi kan ikke klare sig alene ret længe.'], en_dronning: ['bifamilie', 'Hun er den største bi i bistadet og kan blive op til fem år gammel.'], bier_sommer: ['bifamilie', 'Næsten alle bierne er arbejdere. Der er kun få hundrede hanner, og de hedder droner.'],
    arbejderbi_uger: ['bifamilie', 'De når både at gøre rent, passe larver og hente mad, før de dør.'], honning_vand: ['bilidt', 'Når der er så lidt vand i, kan honningen holde sig hele vinteren.'], squash_bier: ['hvadbi', ''], natur_blomstereng: ['bilidt', 'Humlebier er også bier. Der er 29 slags af dem i Danmark.'],
    regnorme_m2: ['ormau', 'Uden regnorme ville vi ikke have den gode, mørke muldjord.'], orm_hjaelper: ['orm', 'Når det har regnet, kommer regnormene op og kravler rundt oven på jorden.'],
    kartoffel_jord: ['kartoffel', 'Kartoffelplanten kom til Europa fra Sydamerika i 1500-tallet.'], knold: ['kartoffel', 'Kartoflens små, grønne bær er giftige.'], kartoffeltyskere: ['tyskere', 'Cirka 290 familier rejste hertil. Det var svært at dyrke heden, og mange tog hjem igen.'], gulerod_trae: ['gulerod', 'En gulerod kan blive op til 30 centimeter lang.'], gulerod_orange: ['gulerod', 'Den vilde gulerod har en tynd, gullig rod.'],
    paa_trae: ['groent', ''], ikke_baer: ['groent', ''], aeg_hvide: ['aeg', 'Skallens farve gør ingen forskel for, hvor godt ægget er.'],
    gris_sved: ['gris', 'Grisen har kun svedkirtler ved trynen.'], so_333: ['svin', 'Der er normalt 10 til 12 pattegrise i et kuld, men der kan være over 20.'], pattegris: ['svin', 'Farmanden hedder en orne, og moren hedder en so.'], uld: ['uld', 'Den første uld, man klipper af et lam, er den blødeste.'], faar_uld: ['uld', 'Når ulden er klippet, bliver den spundet til garn.'],
    mariehoene_lus: ['mariemus', 'Larverne er lige så grådige som de voksne. De æder sig vej gennem bladlusene.'], mariehoene_minut: ['nyttedyr', 'Dyr, der hjælper landmanden på den måde, kalder man nyttedyr.'], ikke_insekt: ['insekter', 'Insektets ben sidder på brystet, tre på hver side.'], sommerfugl_larve: ['insekter', 'Biller vokser op på samme måde: larve, puppe og voksen.'],
    taarnfalk_stille: ['falk', 'Man siger, at falken muser. Den bygger ikke selv sin rede.'], falk_uv: ['falkdof', 'Mennesker kan ikke se ultraviolet lys, men det kan mange fugle.'], svale_rede: ['svale', 'Svalerne bruger reden igen år efter år. En rede blev brugt i 48 år.'], svale_afrika: ['svale', 'Svalen vejer kun omkring 20 gram, men flyver hele den lange vej.'], ugle_nat: ['ugler', 'Uglens store øjne samler meget lys, så den kan se i mørke.'],
    kloever: ['kloever', 'Bakterier i kløverens rødder hjælper med at fange kvælstoffet.'], kloever_efter: ['kloever', 'Derfor er det smart at så korn, hvor der har stået kløver.'], saedskifte: ['goldfod', 'Man kan se sygdommen, fordi aksene bliver lyse for tidligt.'],
    aebler: ['frugttrae', 'Et æbletræ i naboens have er tit nok, hvis det står inden for 50 til 100 meter.'], aeble_efteraar: ['modneaebler', 'Man kan tjekke et æble ved at dreje det en halv omgang. Slipper det grenen, er det klar.'], aeble_kerner: ['modneaebler', 'Når kernerne er brune, er æblet modent.'], ingrid_marie: ['ingrid', 'Pigens far var lærer på Høed Skole. Æblerne er stærkt røde og modne i oktober.'], clara_frijs: ['clara', 'Den er opkaldt efter en dame, der hed Clara.'],
    ost: ['ost', 'Mælken stivner som gelé. Den skæres i små terninger, og vandet løber fra. Vandet hedder valle.'], loebe: ['loebe', 'I dag kan man også lave løbe uden at bruge kalvemaver.'], smoer: ['kaerne', 'I gamle dage stampede man fløden i en høj tønde med en stok. Det hedder at kærne smør, og det var hårdt arbejde.'], smoer_liter: ['maelk', 'Når fløden er taget fra, er der skummetmælk tilbage.'], maelk: ['maelk', 'Mennesker har drukket mælk fra dyr i mange tusind år. Først fra får og geder, senere fra køer.'],
    moden: ['korn', 'I Danmark dyrker vi mest fire slags korn: rug, hvede, byg og havre.'], vinterhvede: ['korn', 'Næsten al hvede i Danmark er vinterhvede.'], halm: ['korn', ''], havregryn: ['havregryn', 'Skallen bliver taget af, og kernerne bliver varmet, før de bliver valset.'], havre_gryn: ['havregryn', ''], rug_broed: ['rugbroed', ''], gaer: ['dej', 'Rugbrød hæver med surdej i stedet.'], mel: ['mel', 'Det mel, vi bruger mest, er hvedemel.'],
    soe_signalkrebs: ['signal', 'Den har hvide pletter på kløerne og kan blive op til 15 centimeter lang.'], soe_flodkrebs: ['flodkrebs', 'Finder man en fremmed krebs, må man ikke sætte den ud igen et andet sted.'], soe_mink: ['mink', 'Den er mørkebrun med korte ben og en lang, tynd krop.'], soe_odder: ['odder', 'Odderen er dobbelt så stor som minken, men de to ligner hinanden.'],
    soe_gedde: ['gedde', 'Så når fisken at få unger mindst én gang, før den må fanges.'], soe_sandart: ['sandart', 'Når den er fredet, kan den få unger i fred.'], soe_aal: ['aal', 'Får man en ål på krogen ved et uheld, skal den ud igen med det samme.'],
    oe_farve: ['oeko', 'På mærket står der "Statskontrolleret".'], oe_omlaeg: ['oeko', ''], oe_kontrol: ['oekokontrol', 'Kontrollen er med til at sikre, at maden virkelig er økologisk.'],
    porre_familie: ['porre', 'Navnet porre kommer af et gammelt latinsk ord for løg.'], agurk_familie: ['graeskar', 'Der er omkring 1.000 slags planter i familien. De fleste kravler hen ad jorden eller klatrer.'],
    soe_groenflue: ['flue', 'Hatten er gulgrøn, og nederst på stokken er der en tyk knold.'], soe_raa: ['svampe', 'Det gælder også de svampe, man køber i butikken.'], soe_tagroer: ['tagroer', 'Tagrør kan vokse, hvor vandet er over to meter dybt.'],
    natur_vandhul: ['tudse', 'Skrubtudsen lægger kun mærke til dyr, der bevæger sig.'], natur_kvasbunke: ['nyttehave', 'Det bruger også bunken til at sove vintersøvn i.'], doedt_ved: ['ved', 'Flere hundrede slags insekter lever i de svampe, der vokser på døde træer.'], hotel_gaest: ['nyttehave', '']
  };
  Object.keys(LAES).forEach(function (id) { var c = kort[id], l = LAES[id], k = KILDER[l[0]]; if (!c || !k) return; c.mere = l[1]; c.link = { hvem: k[0], titel: k[1], url: k[2] }; c.kilde = k[0]; });
})();
