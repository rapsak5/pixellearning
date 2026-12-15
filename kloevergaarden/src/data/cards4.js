/* Kløvergården V3.01 del A (Kaspers ønske 14/12): ét Vidste du-kort pr. ny afgrøde og nyt træ.
 * Kortet kommer, første gang man sår afgrøden (trigger 'saa_<afgrøde>') eller planter træet ('plant_<slags>').
 * Kilder (tjekket 14/12 2026):
 *   Bolius: asparges (første høst det tredje år, 15 til 20 år), kirsebærtræer (surkirsebær er selvbestøvende)
 *   lex.dk: porre, agurk og græskarfamilien, artiskok (kurvblomst, man spiser blomsterknoppen), knoldselleri, Clara Frijs
 *   Royal Horticultural Society: artiskokken er en forædlet tidsel med lilla blomster
 *   Penn State Extension (Pumpkin pollinators): græskarplanter har han- og hunblomster, og bierne flytter blomsterstøvet
 *   Forbrugerrådet Tænk: sæsonlisten (græskar og squash om efteråret), Frida (DTU Fødevareinstituttet): salat er cirka 95 % vand
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  function art(name, params) { return { name: name, params: params || {} }; }
  function stor(t) { return { stor: t }; }
  var vare = function (k) { return art('item', { kind: k }); };
  var JA = { t: 'Ja', art: art('icon', { kind: 'check' }) }, NEJ = { t: 'Nej', art: art('icon', { kind: 'close' }) };
  function janej(id, trigger, q, sand, fakta, kilde, blade) {
    return { id: id, trigger: trigger, type: 'janej', q: q + ' Passer det?', say: q + ' Passer det? Ja eller nej?', svar: [JA, NEJ], rigtig: sand ? 0 : 1, fakta: fakta, kilde: kilde, blade: blade || 2 };
  }
  function tre(id, trigger, q, say, svar, rigtig, fakta, kilde, blade) {
    return { id: id, trigger: trigger, q: q, say: say, svar: svar, rigtig: rigtig, fakta: fakta, kilde: kilde, blade: blade || 3 };
  }
  var KORT = [
    janej('salat_vand', 'saa_salat', 'Salat er næsten bare vand.', true,
      'Salat er cirka 95 procent vand. Derfor skal den have vand hele tiden, mens den gror.', 'Frida, DTU Fødevareinstituttet'),
    tre('porre_familie', 'saa_porre', 'Hvem er porren i familie med?', 'Hvem er porren i familie med? Løget, kartoflen eller æblet?',
      [{ t: 'Løget', art: vare('loeg') }, { t: 'Kartoflen', art: vare('kartoffel') }, { t: 'Æblet', art: vare('aeble') }], 0,
      'Porren er i familie med løget og hvidløget. Derfor lugter den også lidt af løg.', 'lex.dk'),
    janej('agurk_familie', 'saa_agurk', 'Agurken er i familie med græskarret.', true,
      'Agurk, squash, græskar og melon hører alle til græskarfamilien. De har store blade og gule blomster.', 'lex.dk'),
    tre('squash_bier', 'saa_squash', 'Hvem hjælper squashen med at få frugt?', 'Hvem hjælper squashen med at få frugt? Bien, koen eller regnormen?',
      [{ t: 'Bien', art: art('bee') }, { t: 'Koen', art: art('cow') }, { t: 'Regnormen', art: vare('regnorm') }], 0,
      'Squash har hanblomster og hunblomster. Bierne flytter blomsterstøvet fra den ene til den anden, og så vokser der en squash.', 'Penn State Extension'),
    tre('selleri_knold', 'saa_selleri', 'Hvad spiser man mest af knoldselleri?', 'Hvad spiser man mest af knoldselleri? Knolden, blomsten eller frøene?',
      [{ t: 'Knolden', art: vare('knoldselleri') }, { t: 'Blomsten', art: art('crop', { crop: 'blomst', stage: 3, seed: 2 }) }, { t: 'Frøene', art: vare('blomst') }], 0,
      'Knoldselleri har en tyk, rund knold, der vokser halvt oppe af jorden. Bladselleri dyrker man for de lange, sprøde stilke.', 'lex.dk'),
    tre('asparges_aar', 'saa_asparges', 'Hvor længe venter man, før man høster asparges første gang?', 'Hvor længe venter man, før man høster asparges første gang? En uge, en måned eller tre år?',
      [{ t: 'En uge', art: stor('1 uge') }, { t: 'En måned', art: stor('1 md.') }, { t: 'Tre år', art: stor('3 år') }], 2,
      'Man høster først rigtigt det tredje år efter, at aspargesen er plantet. Til gengæld kan bedet give asparges i 15 til 20 år.', 'Bolius', 4),
    tre('artiskok_knop', 'saa_artiskok', 'Hvad spiser man af artiskokken?', 'Hvad spiser man af artiskokken? Blomsterknoppen, roden eller frøene?',
      [{ t: 'Knoppen', art: vare('artiskok') }, { t: 'Roden', art: stor('?') }, { t: 'Frøene', art: vare('blomst') }], 0,
      'Artiskokken er en stor tidsel. Man spiser blomsterknoppen, før den springer ud. Ellers bliver den til en stor, lilla blomst.', 'lex.dk og Royal Horticultural Society'),
    janej('graeskar_efteraar', 'saa_graeskar', 'Græskar høstes om efteråret.', true,
      'Græskar skal bruge hele sommeren til at vokse. De høstes i september og oktober og kan gemmes til vinter.', 'Forbrugerrådet Tænk'),
    /* V3.04: rug og havre. Kilde: lex.dk (rugbrød og havregryn), tjekket 15/12 2026 */
    tre('rug_broed', 'saa_rug', 'Hvad bager man af rugmel?', 'Hvad bager man af rugmel? Rugbrød, honningkager eller ost?',
      [{ t: 'Rugbrød', art: vare('rugbroed') }, { t: 'Honningkager', art: vare('honningkage') }, { t: 'Ost', art: vare('ost') }], 0,
      'Rugbrød laves af groft rugmel, vand og salt. Surdejen får brødet til at hæve og giver den syrlige smag.', 'lex.dk'),
    janej('havre_gryn', 'saa_havre', 'Havregryn er havrekerner, der er valset flade.', true,
      'Hele havrekernen bliver valset flad til havregryn. Derfor er havregryn fuldkorn. Danskerne spiser cirka seks kilo hver om året.', 'lex.dk'),
    janej('clara_frijs', 'plant_paere', 'Den mest dyrkede pære i Danmark hedder Clara Frijs.', true,
      'Clara Frijs er en dansk pæresort fra midten af 1800-tallet. Pærerne er grønne og skinnende og plukkes i september.', 'lex.dk', 3),
    janej('surkirsebaer_selv', 'plant_kirsebaer', 'Et surkirsebærtræ kan bestøve sig selv.', true,
      'Surkirsebær kan bestøve sig selv, så ét træ er nok. Mange søde kirsebær skal have en anden sort i nærheden. Bier giver flere bær.', 'Bolius', 3),
    /* V3.02 (Kaspers ønske 14/12): de gamle danske husdyrracer. Kortet kommer, første gang man køber dyret.
       Kilder: Landbrugsstyrelsen og Danske Husdyrracer (gamle danske racer), lex.dk (dansk landhøne, jysk kvæg, dansk landfår), Mangalitsa: avlsforeningen */
    tre('landhoens', 'dyr_hoens', 'Hvor længe har der været landhøns i Danmark?', 'Hvor længe har der været landhøns i Danmark? Ti år, hundrede år eller to tusind år?',
      [{ t: 'Ti år', art: art('icon', { kind: 'kalender' }) }, { t: 'Hundrede år', art: art('icon', { kind: 'kalender' }) }, { t: 'To tusind år', art: art('hen', { col: 'brun' }) }], 2,
      'Dansk landhøne er Danmarks egen hønserace. Fund viser, at den slags høns har levet her i over 2.000 år. Hønsene er små og gode til at finde mad selv.', 'lex.dk'),
    janej('jysk_kvaeg', 'dyr_koeer', 'Jysk kvæg er en gammel dansk korace, som der kun er få af.', true,
      'Jysk kvæg er sortbroget eller gråt og har horn. Der er kun et par hundrede køer tilbage. De giver mindre mælk end moderne malkekøer, men klarer sig fint på græs og kløver.', 'Danske Husdyrracer'),
    janej('landfaar', 'dyr_faar', 'Dansk landfår kan klare sig på mager jord i klitterne.', true,
      'Dansk landfår kaldes også klitfår. Det er et lille og hårdført får fra klitheden i Vestjylland. Det klarer sig, hvor der kun er lidt at spise.', 'Danske Husdyrracer'),
    tre('mangalitsa', 'dyr_grise', 'Hvad har grisen Mangalitsa på kroppen?', 'Hvad har grisen Mangalitsa på kroppen? Krøllet uld, fjer eller skæl?',
      [{ t: 'Krøllet uld', art: art('gris', {}) }, { t: 'Fjer', art: art('hen', { col: 'hvid' }) }, { t: 'Skæl', art: vare('sten') }], 0,
      'Mangalitsa har en tyk, krøllet pels, næsten som et får. Den holder grisen varm, så den kan gå ude hele året. Den svalebugede Mangalitsa er lys på ryggen og sort på maven.', 'Mangalitsa-avlere')
  ];
  if (Array.isArray(KG.CARDS)) KORT.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
  KG.CARDS_V301A = KORT.map(function (c) { return c.id; });
})();
