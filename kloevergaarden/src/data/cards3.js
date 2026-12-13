/* Kløvergården v0.33 (Kaspers ønske 13/12): 57 nye Vidste du-kort, så der er 100 i alt.
 * De kommer efter de gamle og bliver sværere og sværere: først lette (3 blade), så mellem (4), til sidst svære (5).
 * Ja eller nej giver et blad mindre. Tal-svar tegnes som store tal (art: { stor: '21' }).
 * Kilder (tjekket 13/12 2026):
 *   Danmarks Statistik: grise (dst.dk/nyt/53783), landbrugsareal (dst.dk/nyt/54335), økologisk kvæg (dst.dk NytHtml?cid=53928)
 *   lex.dk: drøvtygger, kvæg, kartoffeltyskere, gulerod, mariehøns, tårnfalk, honningbier, svaler
 *   Danmarks Biavlerforening: faktaark Bifamilien og Bistik, Bi lidt (biavl.dk)
 *   Naturhistorisk Museum Aarhus (Naturlex): syvplettet mariehøne, tårnfalk
 *   Mejeriforeningen: Ostekultur 2023 (10 liter mælk til 1 kg ost). Landbrug & Fødevarer: Koen og mælken (20 liter til 1 kg smør)
 *   Fødevarestyrelsen: grønne kartofler. Pometet, KU og Ingeniøren: Ingrid Marie, Gråsten
 *   Aarhus Universitet: regnorme. Bolius: landsvalen. Store norske leksikon: kråse, drøvtyggernes tænder, bistik
 *   videnskab.dk: tomater og hindbær. NADIS og Penn State Extension: soens drægtighed. MSD Veterinary Manual: 21 dage
 *   Landbrugsavisen: danske køer giver mest mælk i EU (EU-Kommissionen 2024)
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  function art(name, params) { return { name: name, params: params || {} }; }
  function stor(t) { return { stor: t }; }
  var JA = { t: 'Ja', art: art('icon', { kind: 'check' }) }, NEJ = { t: 'Nej', art: art('icon', { kind: 'close' }) };
  function janej(id, q, sand, fakta, kilde, blade) {
    return { id: id, trigger: 'tid', type: 'janej', q: q + ' Passer det?', say: q + ' Passer det? Ja eller nej?', svar: [JA, NEJ], rigtig: sand ? 0 : 1, fakta: fakta, kilde: kilde, blade: blade || 2 };
  }
  function tre(id, q, say, svar, rigtig, fakta, kilde, blade, type) {
    return { id: id, trigger: 'tid', type: type, q: q, say: say, svar: svar, rigtig: rigtig, fakta: fakta, kilde: kilde, blade: blade || 3 };
  }
  var ko = art('cow'), koRoed = art('cow', { col: 'brun' }), hoene = art('hen', { col: 'brun' }), gris = art('gris'), faar = art('faar'), and = art('duck'),
    bi = art('bee'), loebeand = art('loebeand'), kat = art('kat'), hund = art('hund'),
    vare = function (k) { return art('item', { kind: k }); }, afgr = function (c, s) { return art('crop', { crop: c, stage: s, seed: s + 1 }); };

  var KORT = [
    /* ---------- lette (3 blade, ja eller nej 2) ---------- */
    tre('kalv', 'Hvad hedder koens unge?', 'Hvad hedder koens unge?',
      [{ t: 'Kalv', art: ko }, { t: 'Lam', art: faar }, { t: 'Kylling', art: hoene }, { t: 'Hvalp', art: hund }], 0,
      'Koens unge hedder en kalv. Fårets unge hedder et lam, og hønens unge er en kylling.', 'lex.dk', 3, 'fire'),
    janej('pattegris', 'Grisens unger hedder pattegrise.', true, 'Grisens unger hedder pattegrise. De dier hos soen, til de er nogle uger gamle.', 'Landbrug & Fødevarer'),
    janej('svoemmehud', 'Anden har svømmehud mellem tæerne.', true, 'Svømmehuden virker som små padler. Så kan anden svømme hurtigt.', 'lex.dk'),
    tre('hoe', 'Hvad er hø?', 'Hvad er hø? Tørret græs, sne eller mel?',
      [{ t: 'Tørret græs', art: art('haybale') }, { t: 'Sne', art: art('snowman') }, { t: 'Mel', art: vare('mel') }], 0,
      'Hø er græs, der er slået og tørret i solen. Køer og får spiser det om vinteren.', 'lex.dk'),
    tre('smoer', 'Hvad laver man smør af?', 'Hvad laver man smør af? Fløde, æg eller honning?',
      [{ t: 'Fløde', art: vare('maelk') }, { t: 'Æg', art: vare('aeg') }, { t: 'Honning', art: vare('honning') }], 0,
      'Smør laves af fløden fra mælken. Fløden bliver rørt, til den bliver til smør.', 'Landbrug & Fødevarer'),
    janej('ugle_nat', 'De fleste ugler jager om natten.', true, 'De fleste ugler jager i mørket. De fanger mus og andre små dyr.', 'lex.dk'),
    janej('hane_galer', 'Det er hanen, der galer.', true, 'Hanen galer, især tidligt om morgenen. Hønen galer ikke, men den kagler, når den har lagt et æg.', 'lex.dk'),
    janej('lam_foraar', 'De fleste lam bliver født om foråret.', true, 'De fleste lam bliver født om foråret, når græsset begynder at gro.', 'lex.dk'),
    tre('halm', 'Hvad er halm?', 'Hvad er halm? Kornets tørre stængler, græs eller uld?',
      [{ t: 'Kornets stængler', art: afgr('korn', 3) }, { t: 'Græs', art: art('bush', { seed: 3 }) }, { t: 'Uld', art: vare('uld') }], 0,
      'Halm er de tørre stængler fra kornet, når kernerne er høstet. Dyrene ligger blødt på halm.', 'lex.dk'),
    janej('gaer', 'Brød hæver, fordi der er gær i dejen.', true, 'Gær er små svampe, der laver luftbobler i dejen. Så bliver brødet luftigt.', 'lex.dk'),
    janej('aeble_kerner', 'Inde i et æble er der kerner.', true, 'Kernerne er æbletræets frø. Planter man en kerne, kan der vokse et nyt træ op.', 'lex.dk'),
    tre('tomat_moden', 'Hvilken tomat er moden?', 'Hvilken tomat er moden? Den lille, den grønne eller den røde?',
      [{ t: 'Lille', art: afgr('tomat', 1) }, { t: 'Grøn', art: afgr('tomat', 2) }, { t: 'Rød', art: afgr('tomat', 3) }], 2,
      'Tomaten er moden, når den er rød. Grønne tomater er ikke færdige endnu.', 'lex.dk'),
    janej('orm_hjaelper', 'Regnormen hjælper jorden.', true, 'Regnormen graver gange, så luft og vand kommer ned i jorden. Den spiser gamle blade og gør dem til muld.', 'Aarhus Universitet'),
    janej('kloever_bier', 'Bierne kan godt lide kløverblomster.', true, 'Kløveren har masser af nektar. Derfor summer det af bier på en mark med kløver i blomst.', 'Danmarks Biavlerforening'),
    janej('svale_rede', 'Svalen bygger sin rede inde i stalden.', true, 'Landsvalen bygger en rede af mudder og strå oppe under loftet i stalde og lader.', 'Bolius'),
    tre('hvalp', 'Hvad hedder hundens unge?', 'Hvad hedder hundens unge?',
      [{ t: 'Hvalp', art: hund }, { t: 'Kalv', art: ko }, { t: 'Lam', art: faar }, { t: 'Killing', art: kat }], 0,
      'Hundens unge hedder en hvalp. Kattens unge hedder en killing.', 'lex.dk', 3, 'fire'),
    tre('knold', 'Hvilken del af kartoffelplanten spiser vi?', 'Hvilken del af kartoffelplanten spiser vi? Blomsten, knolden eller bladene?',
      [{ t: 'Blomsten', art: afgr('blomst', 3) }, { t: 'Knolden', art: vare('kartoffel') }, { t: 'Bladene', art: afgr('kartoffel', 2) }], 1,
      'Vi spiser knolden, der vokser nede i jorden. Resten af kartoffelplanten må man ikke spise.', 'Fødevarestyrelsen'),
    tre('bistade', 'Hvor bor honningbierne?', 'Hvor bor honningbierne? I et bistade, i hønsehuset eller i insekthotellet?',
      [{ t: 'Bistade', art: art('beehive') }, { t: 'Hønsehus', art: art('coop') }, { t: 'Insekthotel', art: art('insect_hotel') }], 0,
      'Honningbierne bor i et bistade. Biavleren passer på dem og tager noget af honningen.', 'Danmarks Biavlerforening'),

    /* ---------- mellem (4 blade, ja eller nej 3) ---------- */
    tre('ko_maver', 'Hvor mange maver har koen?', 'Hvor mange maver har koen? En, to eller fire?',
      [{ t: 'En', art: stor('1') }, { t: 'To', art: stor('2') }, { t: 'Fire', art: stor('4') }], 2,
      'Koen har fire maver. Den største hedder vommen, og her laver bakterier græsset om til mad.', 'lex.dk og Aarhus Universitet', 4),
    tre('kylling_dage', 'Hvor mange dage skal et hønseæg ruges?', 'Hvor mange dage skal et hønseæg ruges? Syv, enogtyve eller hundrede?',
      [{ t: '7 dage', art: stor('7') }, { t: '21 dage', art: stor('21') }, { t: '100 dage', art: stor('100') }], 1,
      'Hønen ruger på ægget i 21 dage. Så pikker kyllingen hul i skallen og kommer ud.', 'MSD Veterinary Manual', 4),
    janej('en_dronning', 'I et bistade er der kun én dronning.', true, 'Der er kun én dronning, og det er kun hende, der lægger æg. Om sommeren kan hun lægge op til 2.000 æg om dagen.', 'Danmarks Biavlerforening', 3),
    tre('ikke_fugl', 'Find den, der ikke er en fugl.', 'Find den, der ikke er en fugl.',
      [{ t: 'Høne', art: hoene }, { t: 'And', art: and }, { t: 'Bi', art: bi }, { t: 'Løbeand', art: loebeand }], 2,
      'Bien er et insekt. Hønen, anden og løbeanden er fugle med fjer og næb.', 'lex.dk', 4, 'udenfor'),
    janej('svale_afrika', 'Svalen flyver til Afrika om vinteren.', true, 'Svalerne flyver til det sydlige Afrika, hvor der er insekter om vinteren. I foråret kommer de tilbage.', 'Bolius', 3),
    janej('taarnfalk_stille', 'Tårnfalken kan stå næsten stille i luften.', true, 'Tårnfalken basker med vingerne og står stille over marken, mens den kigger efter mus. Så styrtdykker den.', 'Naturhistorisk Museum', 3),
    tre('maelk_dag', 'Hvor meget mælk giver en dansk malkeko om dagen?', 'Hvor meget mælk giver en dansk malkeko om dagen? Tre liter, tredive liter eller tre hundrede liter?',
      [{ t: '3 liter', art: stor('3') }, { t: '30 liter', art: stor('30') }, { t: '300 liter', art: stor('300') }], 1,
      'En dansk malkeko giver omkring 30 liter mælk om dagen. Det er over 11.000 kilo på et år.', 'lex.dk', 4),
    janej('mariehoene_minut', 'En mariehøne kan spise næsten en bladlus i minuttet.', true, 'En voksen mariehøne kan spise op mod en bladlus i minuttet. Derfor er den god at have i marken.', 'Naturhistorisk Museum', 3),
    janej('hoene_taender', 'Hønen har tænder.', false, 'Hønen har ingen tænder. Den sluger små sten, der knuser maden i kråsen.', 'Store norske leksikon', 3),
    janej('bi_stik', 'En honningbi dør, når den stikker et menneske.', true, 'Biens brod har modhager og sidder fast i huden. Derfor dør bien. Hvepse og humlebier kan stikke flere gange.', 'Danmarks Biavlerforening', 3),
    tre('bi_oejne', 'Hvor mange øjne har en bi?', 'Hvor mange øjne har en bi? To, fem eller otte?',
      [{ t: 'To', art: stor('2') }, { t: 'Fem', art: stor('5') }, { t: 'Otte', art: stor('8') }], 1,
      'Bien har fem øjne. To store på siden af hovedet og tre små oppe på toppen.', 'Greenpeace Sverige', 4),
    tre('ost_liter', 'Hvor mange liter mælk skal der til et kilo ost?', 'Hvor mange liter mælk skal der til et kilo ost? En, ti eller halvtreds?',
      [{ t: '1 liter', art: stor('1') }, { t: '10 liter', art: stor('10') }, { t: '50 liter', art: stor('50') }], 1,
      'Der skal cirka 10 liter mælk til at lave et kilo ost.', 'Mejeriforeningen', 4),
    janej('smoer_liter', 'Der skal omkring 20 liter mælk til et kilo smør.', true, 'Smørret laves af fløden. Fra 20 liter mælk får man fløde nok til et kilo smør.', 'Landbrug & Fødevarer', 3),
    janej('droev_timer', 'Koen bruger mange timer om dagen på at tygge drøv.', true, 'En ko tygger drøv 5 til 8 timer om dagen. Det gør den tit, mens den ligger ned.', 'Landbrug & Fødevarer', 3),
    janej('jordbaer_noedder', 'De små prikker uden på jordbærret er nødder.', true, 'Jordbærret er ikke et rigtigt bær. De små prikker udenpå er nødder, og det røde er en opsvulmet blomsterbund.', 'videnskab.dk og Store norske leksikon', 3),
    janej('tomat_baer', 'Tomaten er et bær.', true, 'Tomaten er et bær, fordi den har saftigt frugtkød med mange frø indeni.', 'videnskab.dk', 3),
    janej('groenne_kartofler', 'Grønne kartofler er sunde at spise.', false, 'Kartofler, der har ligget i lys, bliver grønne og giftige. Smid dem ud, og gem kartofler et mørkt sted.', 'Fødevarestyrelsen', 3),
    tre('havregryn', 'Hvad laver man havregryn af?', 'Hvad laver man havregryn af? Havre, rug eller byg?',
      [{ t: 'Havre', art: afgr('korn', 3) }, { t: 'Rug', art: afgr('spelt', 3) }, { t: 'Byg', art: afgr('korn', 2) }], 0,
      'Havregryn er havrekerner, der er valset flade. Af rug bager vi rugbrød.', 'lex.dk', 4),
    janej('holstein', 'Dansk holstein er en sort og hvid ko.', true, 'Dansk holstein er sortbroget, altså sort og hvid. Det er den mest almindelige malkeko i Danmark.', 'lex.dk', 3),
    janej('grise_mennesker', 'Der er flere grise end mennesker i Danmark.', true, 'Der er omkring 12 millioner grise i Danmark. Det er dobbelt så mange som mennesker.', 'Danmarks Statistik', 3),

    /* ---------- svære (5 blade, ja eller nej 4) ---------- */
    janej('so_333', 'En so går med sine unger i tre måneder, tre uger og tre dage.', true, 'Det er omkring 115 dage. Så føder soen mange pattegrise på én gang.', 'NADIS og Penn State Extension', 4),
    tre('kartoffeltyskere', 'Hvem lærte danskerne at dyrke kartofler?', 'Hvem lærte danskerne at dyrke kartofler? Tyske bønder, vikinger eller romere?',
      [{ t: 'Tyske bønder', art: vare('kartoffel') }, { t: 'Vikinger', art: stor('?') }, { t: 'Romere', art: stor('?') }], 0,
      'Omkring 1759 kom tyske familier til den jyske hede. De lærte danskerne at dyrke kartofler og blev kaldt kartoffeltyskere.', 'lex.dk', 5),
    janej('gulerod_orange', 'Gulerødder har altid været orange.', false, 'Før i tiden var mange gulerødder lilla, gule eller hvide. De orange blev først almindelige for nogle hundrede år siden.', 'lex.dk', 4),
    tre('ingrid_marie', 'Hvor kommer æblet Ingrid Marie fra?', 'Hvor kommer æblet Ingrid Marie fra? Fyn, England eller Amerika?',
      [{ t: 'Fyn', art: vare('aeble') }, { t: 'England', art: stor('?') }, { t: 'Amerika', art: stor('?') }], 0,
      'Ingrid Marie blev fundet på Fyn i 1910 og er opkaldt efter en lille pige. Det er et af de mest kendte danske æbler.', 'Pometet, Københavns Universitet', 5),
    janej('graasten', 'Den ældste kendte danske æblesort hedder Gråsten.', true, 'Gråsten er over 300 år gammel og kommer fra Gråsten Slot i Sønderjylland.', 'Ingeniøren og Pometet', 4),
    tre('landbrug_areal', 'Hvor meget af Danmark er landbrug?', 'Hvor meget af Danmark er landbrug? En tiendedel, over halvdelen eller det hele?',
      [{ t: 'En tiendedel', art: stor('10 %') }, { t: 'Over halvdelen', art: stor('60 %') }, { t: 'Det hele', art: stor('100 %') }], 1,
      'Omkring 60 procent af Danmark er landbrug. Det er mere end i noget andet nordisk land.', 'Danmarks Statistik', 5),
    tre('bier_sommer', 'Hvor mange bier kan der bo i et bistade om sommeren?', 'Hvor mange bier kan der bo i et bistade om sommeren? Hundrede, fem tusind eller tres tusind?',
      [{ t: '100', art: stor('100') }, { t: '5.000', art: stor('5.000') }, { t: '60.000', art: stor('60.000') }], 2,
      'Om sommeren kan der være op til 60.000 bier i et bistade. Om vinteren er der omkring 20.000.', 'Danmarks Biavlerforening', 5),
    janej('arbejderbi_uger', 'En arbejderbi lever kun nogle få uger om sommeren.', true, 'Om sommeren lever en arbejderbi kun 3 til 6 uger. Bierne fra efteråret kan leve hele vinteren.', 'Danmarks Biavlerforening', 4),
    janej('bi_dans', 'Bierne danser for at vise hinanden, hvor blomsterne er.', true, 'Bien laver en logredans i bistadet. Dansen viser de andre bier vej til maden.', 'lex.dk', 4),
    janej('sommerfugl_foedder', 'Sommerfuglen smager med fødderne.', true, 'Sommerfuglen har smagssanser på benene. Når den lander, kan den smage, om bladet er godt at lægge æg på.', 'RSPB og Carleton University', 4),
    janej('ko_fortaender', 'Koen har fortænder i overmunden.', false, 'Koen har ingen fortænder foroven, kun en hård plade. Sådan er det hos alle drøvtyggere undtagen kamelerne.', 'Store norske leksikon', 4),
    tre('regnorme_m2', 'Hvor mange regnorme kan der være under en kvadratmeter græsmark?', 'Hvor mange regnorme kan der være under en kvadratmeter græsmark? Tre, tredive eller tusind?',
      [{ t: '3', art: stor('3') }, { t: '30', art: stor('30') }, { t: '1.000', art: stor('1.000') }], 2,
      'I en økologisk græsmark kan der være op til 1.000 regnorme under en kvadratmeter. De vejer mere end alle andre dyr i jorden.', 'Aarhus Universitet', 5),
    janej('falk_uv', 'Tårnfalken kan se, hvor musene har tisset.', true, 'Musetis lyser i ultraviolet lys, som tårnfalken kan se. Så ved den, hvor musene løber.', 'Naturhistorisk Museum', 4),
    janej('loebe', 'Ost bliver lavet med noget, der hedder løbe.', true, 'Løbe får mælken til at stivne, så den kan blive til ost. Den kommer oprindeligt fra kalvens mave.', 'lex.dk', 4),
    janej('vinterhvede', 'Meget af hveden bliver sået om efteråret.', true, 'Vinterhvede sås om efteråret og spirer før vinteren. Den bliver høstet næste sommer.', 'lex.dk', 4),
    janej('ko_eu', 'Danske malkekøer giver mere mælk end køer i resten af EU.', true, 'I 2024 gav en dansk ko i snit over 10.000 kilo mælk. Det er mest i hele EU.', 'EU-Kommissionen og Landbrugsavisen', 4),
    janej('ko_aar', 'En dansk malkeko giver mælk i omkring tre år.', true, 'En dansk malkeko bliver i snit omkring fem år og giver mælk i cirka tre af dem.', 'lex.dk', 4),
    janej('honning_vand', 'Honningen er færdig, når der er under 20 procent vand i den.', true, 'Bierne vifter med vingerne, så vandet fordamper fra nektaren. Når der er under 20 procent vand tilbage, er honningen færdig.', 'Danmarks Biavlerforening', 4),
    janej('oeko_ko', 'Omkring hver tiende ko og kalv i Danmark er økologisk.', true, 'I 2025 var cirka hver tiende ko og kalv i Danmark økologisk. Økologiske køer skal på græs om sommeren.', 'Danmarks Statistik', 4)
  ];
  if (Array.isArray(KG.CARDS)) KORT.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
})();
