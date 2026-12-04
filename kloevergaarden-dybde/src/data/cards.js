/* Kløvergården: Vidste du-kort (KG.CARDS)
 * Tre billedsvar pr. kort, ét rigtigt. Billederne er sprites fra src/art/art.js.
 * say læses op. Spørgsmål og svar er korte, så de kan læses op for børn på 5 til 8 år.
 * Fakta er kun dem, der er tjekket. Kilderne står i kilde og i tools/art/README.md.
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  function art(name, params) { return { name: name, params: params || {} }; }

  KG.CARDS = [
    { id: 'kloever', trigger: 'oevebane6',
      q: 'Hvad gør kløver godt for?',
      say: 'Hvad gør kløver godt for? Jorden, sneen eller taget?',
      svar: [ { t: 'Jorden', art: art('item', { kind: 'regnorm' }) }, { t: 'Sneen', art: art('snowman') }, { t: 'Taget', art: art('house') } ], rigtig: 0,
      fakta: 'Kløver henter kvælstof fra luften. Det bliver til mad i jorden.', kilde: 'Landbrugsavisen og lex.dk', blade: 3 },

    { id: 'kloever_efter', trigger: 'foerste_kloever',
      q: 'Hvad vokser godt efter kløver?',
      say: 'Hvad vokser godt efter kløver? En snemand, korn eller svampe?',
      svar: [ { t: 'Snemand', art: art('snowman') }, { t: 'Korn', art: art('crop', { crop: 'korn', stage: 3, seed: 3 }) }, { t: 'Svampe', art: art('mushroom') } ], rigtig: 1,
      fakta: 'Et år med kløvergræs kan give 100 til 150 kilo kvælstof pr. hektar til det, der sås bagefter.', kilde: 'Landbrugsavisen', blade: 3 },

    { id: 'saedskifte', trigger: 'traet_jord',
      q: 'Hvede år efter år. Hvordan har jorden det?',
      say: 'Hvede år efter år. Hvordan har jorden det? Glad, kold eller træt?',
      svar: [ { t: 'Glad', art: art('crop', { crop: 'blomst', stage: 3, seed: 2 }) }, { t: 'Kold', art: art('snowman') }, { t: 'Træt', art: art('crop', { crop: 'korn', stage: 3, sick: true, seed: 5 }) } ], rigtig: 2,
      fakta: 'Hvede efter hvede giver svampesygdomme som goldfodsyge. Så skift afgrøde.', kilde: 'lex.dk og SEGES', blade: 3 },

    { id: 'blomsterstribe', trigger: 'foerste_blomsterstribe',
      q: 'Hvem flytter ind i blomsterne?',
      say: 'Hvem flytter ind i blomsterstriben? Køer, mariehøns eller snemænd?',
      svar: [ { t: 'Køer', art: art('cow') }, { t: 'Mariehøns', art: art('ladybug') }, { t: 'Snemænd', art: art('snowman') } ], rigtig: 1,
      fakta: 'Blomsterstriber med mange slags blomster giver i snit 70 procent flere dyr, der spiser skadedyrene.', kilde: 'Københavns Universitet', blade: 3 },

    { id: 'aebler', trigger: 'aabn_frugthaven',
      q: 'Æbletræet vil have en ven. Hvem?',
      say: 'Æbletræet vil have en ven, så det kan give mange æbler. En ko, en høballe eller et æbletræ af en anden sort?',
      svar: [ { t: 'En ko', art: art('cow') }, { t: 'En høballe', art: art('haybale') }, { t: 'Et andet æbletræ', art: art('tree', { kind: 'aeble2', blossom: true, seed: 4 }) } ], rigtig: 2,
      fakta: 'De fleste æbler skal have blomsterstøv fra en anden sort. Bierne bærer det fra træ til træ.', kilde: 'Penn State Extension og Western Australias landbrugsministerium', blade: 4 },

    { id: 'roser', trigger: 'aabn_frugthaven',
      q: 'Roser ved vinen. Hvad viser de?',
      say: 'Før i tiden stod der roser ved vinen. Hvad viser de? At køerne er sultne, at der kommer sygdom, eller at det er jul?',
      svar: [ { t: 'Sultne køer', art: art('cow', { flip: true }) }, { t: 'Sygdom', art: art('rose', { sick: true, seed: 1 }) }, { t: 'Jul', art: art('snowman') } ], rigtig: 1,
      fakta: 'Roser får meldug før vinen. Så kunne vinbonden nå at passe på druerne.', kilde: 'wein.plus', blade: 4 },

    { id: 'koeer', trigger: 'aabn_skovkanten',
      q: 'Hvor er økologiske køer om sommeren?',
      say: 'Hvor er økologiske køer om sommeren? På græs, i huset eller i søen?',
      svar: [ { t: 'På græs', art: art('cow', { seed: 2 }) }, { t: 'I huset', art: art('house') }, { t: 'I søen', art: art('pond', { w: 2, d: 1.5 }) } ], rigtig: 0,
      fakta: 'Økologiske køer skal på græs mindst 150 dage om året.', kilde: 'Landbrugsavisen', blade: 4 },

    { id: 'doedt_ved', trigger: 'aabn_skovkanten',
      q: 'Et gammelt træ er væltet. Hvad gør vi?',
      say: 'Et gammelt træ er væltet. Hvad gør vi? Kører det i laden, lader det ligge, eller sælger det?',
      svar: [ { t: 'Kør det i laden', art: art('barn') }, { t: 'Lad det ligge', art: art('log') }, { t: 'Sælg det', art: art('icon', { kind: 'sell' }) } ], rigtig: 1,
      fakta: 'Mange truede insekter og svampe lever af dødt ved. Lad stammen ligge.', kilde: 'Naturstyrelsen', blade: 4 },

    { id: 'oekologi', trigger: 'butik',
      q: 'Hvad giver en økolog jorden at spise?',
      say: 'Hvad giver en økologisk landmand jorden at spise? Mønter, kompost eller sne?',
      svar: [ { t: 'Mønter', art: art('item', { kind: 'coin' }) }, { t: 'Kompost', art: art('compost') }, { t: 'Sne', art: art('snowman') } ], rigtig: 1,
      fakta: 'Økologer bruger ikke kunstgødning og sprøjtegift. Jorden får mad fra kløver, gødning og kompost.', kilde: 'lex.dk', blade: 3 },

    { id: 'bier', trigger: 'foerste_salg',
      q: 'Hvem bærer blomsterstøv fra blomst til blomst?',
      say: 'Hvem bærer blomsterstøv fra blomst til blomst? Bien, koen eller høen?',
      svar: [ { t: 'Bien', art: art('bee') }, { t: 'Koen', art: art('cow') }, { t: 'Høen', art: art('hen') } ], rigtig: 0,
      fakta: 'Bierne flytter blomsterstøv mellem blomsterne. Det giver frugt og frø.', kilde: 'Penn State Extension', blade: 3 }
  ];
})();
