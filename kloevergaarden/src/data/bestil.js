/* ============================================================
   KLØVERGÅRDEN · data/bestil.js  (V3.01, del D)
   Bestillinger fra rigtige modtagere, ugens grøntkasse og sæsonvarer.
   Alle tal står her. Logikken ligger i sim/have.js (sedlerne og KG.iSaeson)
   og sim/bestil.js (grøntkassen og gem).

   MODTAGERE  hvem sedlerne kommer fra, og hvad de kan finde på at bede om.
              En vare kommer kun på en seddel, når man kan skaffe den (SIM.bestVarer).
   BESTIL     antal sedler pr. niveau, korte og lange sedler, belønning, sæsonbonus
              og hvor længe der går, før en afvist seddel bliver til en ny.
   GROENTKASSE  ugens grøntkasse: rum pr. niveau, frist, belønning.
   SAESON_MIDL  midlertidig sæsontabel (måneder med høst på friland i Danmark).
              Bruges kun, hvis KG.CROPS[id].saeson mangler (del A lægger den på).
   ============================================================ */
(function (KG) {
  'use strict';
  var DAG = 24 * 3600;

  /* hvem sender sedlerne. farve er baggrunden i portrættet. siger læses op, når man trykker på modtageren */
  KG.MODTAGERE = {
    skole: { id: 'skole', navn: 'Skolekøkkenet', farve: '#cfe6f7',
      varer: ['kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'aeble', 'maelk', 'broed', 'rugbroed', 'havregryn', 'salat', 'porre', 'squash', 'graeskar', 'paere'],
      siger: 'Skolekøkkenet laver mad til børnene på skolen. Det vil gerne have grøntsager, frugt og mælk.' },
    bager: { id: 'bager', navn: 'Bageren', farve: '#ffe3a8',
      varer: ['mel', 'rugmel', 'rug', 'aeg', 'smoer', 'maelk', 'honning', 'spelt', 'korn', 'aeble', 'hindbaer', 'kirsebaer'],
      siger: 'Bageren i byen bager brød og kager. Han vil gerne have mel, æg, smør og honning.' },
    nabo: { id: 'nabo', navn: 'Naboen', farve: '#d6efc0',
      varer: ['kloever', 'aeg', 'kartoffel', 'gulerod', 'jordbaer', 'stikkelsbaer', 'aeble', 'uld', 'honning', 'salat', 'kirsebaer'],
      siger: 'Naboen har kaniner, der elsker kløver. Hun vil også gerne have æg, kartofler og bær.' },
    plejehjem: { id: 'plejehjem', navn: 'Plejehjemmet', farve: '#e6dcf5',
      varer: ['broed', 'rugbroed', 'havregryn', 'most', 'smoer', 'kartoffel', 'ribs', 'solbaer', 'stikkelsbaer', 'ribsgele', 'syltetoej_solbaer', 'syltetoej_stikkelsbaer', 'paeremost', 'syltetoej_jordbaer', 'honningkage', 'asparges', 'asparges_hvid', 'selleri', 'porre', 'paere'],
      siger: 'Plejehjemmet. De gamle vil gerne have brød, most og syltetøj.' },
    boernehave: { id: 'boernehave', navn: 'Børnehaven', farve: '#ffd9e2',
      varer: ['aeble', 'gulerod', 'tomat', 'jordbaer', 'hindbaer', 'ribs', 'maelk', 'most', 'broed', 'rugbroed', 'havregryn', 'agurk', 'paere', 'kirsebaer'],
      siger: 'Børnehaven vil gerne have æbler, gulerødder og bær til børnenes frugt.' },
    koebmand: { id: 'koebmand', navn: 'Købmanden', farve: '#fff0c8',
      varer: ['ost', 'bacon', 'smoer', 'aeg', 'uld', 'most', 'mel', 'havregryn', 'loeg', 'kaal', 'honning', 'honningkage', 'syltetoej_hindbaer', 'syltetoej_kirsebaer', 'syltetoej_jordbaer', 'artiskok', 'asparges', 'asparges_hvid', 'selleri', 'agurk', 'graeskar'],
      siger: 'Købmanden sælger varer fra gårdene. Han vil gerne have ost, bacon, æg og uld.' }
  };
  /* V3.01 (del H): de nye afgrøder og frugter fra del A står også på modtagernes lister, så de kan komme på sedlerne */
  KG.MODTAGER_ORDER = ['skole', 'bager', 'nabo', 'plejehjem', 'boernehave', 'koebmand'];

  KG.BESTIL = {
    /* [fra niveau, antal sedler]. Op til 6 sedler (Hay Days ordretavle) */
    pladser: [[1, 2], [3, 3], [6, 4], [9, 5], [12, 6]],
    afvisTid: 600,          // sekunder: en afvist seddel bliver til en ny efter 10 minutter. Ingen straf
    langFra: 3,             // lange sedler kommer fra niveau 3
    langAndel: 0.35,        // så stor en del af sedlerne er lange
    /* vaerdi: [grund, pr. niveau] er den salgsværdi, sedlen sigter efter. faktor: belønningen er salgsprisen gange 1,1 til 1,3 */
    kort: { varer: [1, 1], vaerdi: [30, 12], faktor: [1.1, 1.2], min: 2, max: [6, 12] },
    lang: { varer: [2, 3], vaerdi: [90, 36], faktor: [1.2, 1.3], min: 3, max: [10, 24] },
    dyr: 60,                // varer, der koster mindst så meget, kan stå med 1 stk.
    saesonBonus: 1.2,       // en vare i sæson giver 20 % ekstra
    saesonVaegt: 3,         // og kommer tre gange så tit på sedlerne
    xp: { fast: 3, prStk: 0.5, lang: 2 }   // som før: 3 + et halvt point pr. stk. Lange sedler 2 mere
  };

  KG.GROENTKASSE = {
    niveau: 3,
    rum: [[3, 6], [6, 7], [9, 8], [12, 9]],   // [fra niveau, antal rum]
    frist: 7 * DAG,          // en uge til at fylde kassen. Ingen straf
    pause: 2 * 3600,         // sendt kasse: den næste kommer efter 2 timer
    vaerdi: [25, 6],         // salgsværdi pr. rum: grund + pr. niveau
    stk: [2, 10],            // mindst og højst så mange stk. i et rum
    faktor: 1.5,             // fyldt kasse: salgsværdien gange 1,5
    blade: { 6: 2, 7: 2, 8: 3, 9: 3 },
    xp: { rum: 2, fyldt: 10, prRum: 2 },
    delvis: 1,               // ikke fyldt til tiden: det, man nåede, giver salgsprisen. Ingen tab
    /* grøntsager, frugt, bær og æg. Nye afgrøder på marken og nye bærbuske kommer med af sig selv */
    varer: ['kartoffel', 'gulerod', 'loeg', 'kaal', 'tomat', 'jordbaer', 'aeble', 'ribs', 'solbaer', 'stikkelsbaer', 'hindbaer', 'aeg', 'paere', 'kirsebaer', 'asparges_hvid'],
    ikke: ['kloever', 'korn', 'rug', 'havre', 'blomst']
  };

  /* midlertidig sæsontabel: måneder, hvor varen høstes på friland i Danmark.
     Kilder: Tænk (Forbrugerrådet), sæsonkalender for danske frugter og grøntsager; Bolius, køkkenhaven måned for måned.
     Kål dækker også grønkål, som høstes hele vinteren. Hvede og spelt høstes i august og september */
  KG.SAESON_MIDL = {
    kloever: [5, 6, 7, 8, 9],
    korn: [8, 9],
    spelt: [8, 9],
    rug: [8],
    havre: [8, 9],
    kartoffel: [6, 7, 8, 9, 10],
    gulerod: [7, 8, 9, 10, 11],
    loeg: [8, 9],
    kaal: [7, 8, 9, 10, 11, 12, 1, 2, 3],
    tomat: [7, 8, 9],
    jordbaer: [6, 7, 8],
    aeble: [8, 9, 10],
    ribs: [7, 8],
    solbaer: [7, 8],
    stikkelsbaer: [6, 7],
    hindbaer: [7, 8, 9]
  };
  /* Otto siger én ting om sæsonen, første gang man åbner bestillingerne i en ny måned */
  KG.SAESON_REPLIK = {
    1: 'Grønkål er i sæson i januar. Den tåler frost.',
    2: 'Grønkål er stadig i sæson i februar.',
    3: 'I marts er der stadig grønkål. Snart skal der sås igen.',
    4: 'I april bliver der sået. Snart kommer de første grøntsager.',
    5: 'Kløveren gror godt i maj.',
    6: 'Jordbær og nye kartofler er i sæson i juni.',
    7: 'Ribs, solbær og hindbær er i sæson i juli.',
    8: 'Tomater og hvede er i sæson i august.',
    9: 'Æbler er i sæson i september.',
    10: 'Gulerødder og æbler er i sæson i oktober.',
    11: 'Kål og gulerødder er i sæson i november.',
    12: 'Grønkål er i sæson i december.'
  };

  /* del 13: varer, der før var blindgyder (tools/kaeder.cjs), kan nu stå i gårdbutikken */
  if (KG.BUTIK_VARER) ['spelt', 'honning', 'honningkage'].forEach(function (v) { if (KG.BUTIK_VARER.indexOf(v) < 0) KG.BUTIK_VARER.push(v); });

  /* Vidste du-kort om lokal mad, grøntkasser og sæson. Kommer, første gang man åbner grøntkassen og bestillingerne */
  var KORT = [
    { id: 'groentkasse_uge', trigger: 'groentkasse', type: 'janej',
      q: 'Nogle familier får en kasse med grøntsager fra gårdene på egnen hver uge. Passer det?',
      say: 'Nogle familier får en kasse med grøntsager fra gårdene på egnen hver uge. Passer det? Ja eller nej?',
      svar: [{ t: 'Ja', art: { name: 'icon', params: { kind: 'check' } } }, { t: 'Nej', art: { name: 'icon', params: { kind: 'close' } } }], rigtig: 0,
      fakta: 'I Thy og på Mors bliver der hver uge kørt omkring 100 kasser med grøntsager fra egnens landmænd ud til familier.', kilde: 'Landbrugsavisen', blade: 2 },
    { id: 'saeson_jordbaer', trigger: 'saeson',
      q: 'Hvornår bliver danske jordbær modne på marken?', say: 'Hvornår bliver danske jordbær modne på marken? Om vinteren, om sommeren eller om efteråret?',
      svar: [{ t: 'Vinter', art: { name: 'saeson', params: { kind: 'sne' } } }, { t: 'Sommer', art: { name: 'saeson', params: { kind: 'sol' } } }, { t: 'Efterår', art: { name: 'saeson', params: { kind: 'blad' } } }], rigtig: 1,
      fakta: 'Danske jordbær fra friland er i sæson om sommeren, fra juni til august. Grønkål er i sæson om vinteren.', kilde: 'Tænk', blade: 3 }
  ];
  if (Array.isArray(KG.CARDS)) KORT.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
  KG.BESTIL_KORT = KORT;
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
