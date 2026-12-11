// Kend bogstaverne og tallene: indhold. Sprog, alfabeter, ord med billeder, ting at taelle og alle replikker.
// Bygget paa Kend Dyrenes motor (11/12 2026). Motoren i spil.js skal ikke aendres for at tilfoeje et ord eller en ting.
window.KB = window.KB || {};

KB.VERSION = '0.1';
KB.SPROG = 'da';
KB.SPROGLISTE = [
  { id: 'da', navn: 'Dansk', lang: 'da-DK', under: 'Leg med bogstaver og tal' },
  { id: 'en', navn: 'English', lang: 'en-GB', under: 'Play with letters and numbers' },
  { id: 'de', navn: 'Deutsch', lang: 'de-DE', under: 'Spiel mit Buchstaben und Zahlen' }
];
KB.sprog = function () { for (var i = 0; i < KB.SPROGLISTE.length; i++) if (KB.SPROGLISTE[i].id === KB.SPROG) return KB.SPROGLISTE[i]; return KB.SPROGLISTE[0]; };

// ---------- alfabeter ----------
KB.ALFABET = {
  da: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ'.split(''),
  en: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  de: 'ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜß'.split('')
};
// Niveau 1: faa og tydeligt forskellige bogstaver. Niveau 3: bogstaver, der ligner hinanden (grupper).
KB.LETTE = { da: 'ABEIKMOSTÆØÅ'.split(''), en: 'ABEIKMOST'.split(''), de: 'ABEIKMOSTÄÖÜ'.split('') };
KB.LIGNER = {
  faelles: ['bdpq', 'MNW', 'EF', 'OQCG', 'IJL', 'UVW', 'PRB', 'mnu', 'hn', 'ij'],
  da: ['ÆAE', 'ØOQ', 'ÅAÆ', 'æøå'],
  en: [],
  de: ['ÄAÖ', 'ÖOÜ', 'ÜUÄ', 'ßBS', 'äöü']
};
KB.lille = function (t) { return t === 'ß' ? 'ß' : t.toLowerCase(); };
KB.stort = function (t) { return t === 'ß' ? 'ß' : t.toUpperCase(); };

// ---------- ord med billede, et pr. bogstav (hvor der er et godt ord) ----------
// billede: id i KB.BILLEDER. Danske ord: [bogstav, ord, bestemt form, billede].
KB.ORD = {
  da: [
    ['A', 'abe', 'aben', 'abe'], ['B', 'banan', 'bananen', 'banan'], ['C', 'cykel', 'cyklen', 'cykel'], ['D', 'delfin', 'delfinen', 'delfin'],
    ['E', 'elefant', 'elefanten', 'elefant'], ['F', 'fisk', 'fisken', 'fisk'], ['G', 'gris', 'grisen', 'kd/gris'], ['H', 'hest', 'hesten', 'kd/hest'],
    ['I', 'is', 'isen', 'is'], ['J', 'jordbær', 'jordbærret', 'jordbaer'], ['K', 'ko', 'koen', 'kd/ko'], ['L', 'lam', 'lammet', 'kd/lam'],
    ['M', 'mus', 'musen', 'kd/skovmus'], ['N', 'næsehorn', 'næsehornet', 'naesehorn'], ['O', 'ost', 'osten', 'ost'], ['P', 'pindsvin', 'pindsvinet', 'kd/pindsvin'], ['Q', 'quiche', 'quichen', 'quiche'],
    ['R', 'ræv', 'ræven', 'kd/raev'], ['S', 'sol', 'solen', 'sol'], ['T', 'tog', 'toget', 'tog'], ['U', 'ugle', 'uglen', 'ugle'],
    ['V', 'vandmelon', 'vandmelonen', 'vandmelon'], ['W', 'wienerbrød', 'wienerbrødet', 'wienerbroed'], ['X', 'xylofon', 'xylofonen', 'xylofon'], ['Y', 'yoyo', 'yoyoen', 'yoyo'], ['Z', 'zebra', 'zebraen', 'zebra'],
    ['Æ', 'æble', 'æblet', 'aeble'], ['Ø', 'ørn', 'ørnen', 'kd/kongeoern'], ['Å', 'ål', 'ålen', 'kd/aal']
  ],
  // [bogstav, ord, billede]
  en: [
    ['A', 'apple', 'aeble'], ['B', 'bee', 'kd/honningbi'], ['C', 'cow', 'kd/ko'], ['D', 'dog', 'hund'], ['E', 'elephant', 'elefant'], ['F', 'fox', 'kd/raev'],
    ['G', 'goat', 'kd/ged'], ['H', 'horse', 'kd/hest'], ['I', 'ice cream', 'is'], ['J', 'jellyfish', 'kd/oeregople'], ['K', 'kite', 'drage'], ['L', 'lamb', 'kd/lam'],
    ['M', 'mouse', 'kd/skovmus'], ['N', 'nest', 'rede'], ['O', 'owl', 'ugle'], ['P', 'pig', 'kd/gris'], ['Q', 'queen', 'dronning'], ['R', 'rabbit', 'kd/kanin'],
    ['S', 'sun', 'sol'], ['T', 'train', 'tog'], ['U', 'umbrella', 'paraply'], ['V', 'violin', 'violin'], ['W', 'watermelon', 'vandmelon'], ['X', 'xylophone', 'xylofon'],
    ['Y', 'yo-yo', 'yoyo'], ['Z', 'zebra', 'zebra']
  ],
  // [bogstav, artikel, ord, billede]
  de: [
    ['A', 'der', 'Affe', 'abe'], ['B', 'die', 'Banane', 'banan'], ['C', 'der', 'Clown', 'klovn'], ['D', 'der', 'Delfin', 'delfin'], ['E', 'der', 'Elefant', 'elefant'],
    ['F', 'der', 'Fuchs', 'kd/raev'], ['G', 'die', 'Gans', 'kd/gaas'], ['H', 'der', 'Hase', 'kd/hare'], ['I', 'der', 'Igel', 'kd/pindsvin'], ['J', 'das', 'Jo-Jo', 'yoyo'],
    ['K', 'die', 'Kuh', 'kd/ko'], ['L', 'das', 'Lamm', 'kd/lam'], ['M', 'die', 'Maus', 'kd/skovmus'], ['N', 'das', 'Nashorn', 'naesehorn'], ['O', 'die', 'Orange', 'appelsin'],
    ['P', 'das', 'Pferd', 'kd/hest'], ['Q', 'die', 'Qualle', 'kd/oeregople'], ['R', 'die', 'Robbe', 'kd/spaettet_sael'], ['S', 'die', 'Sonne', 'sol'], ['T', 'die', 'Taube', 'kd/due'],
    ['U', 'der', 'Uhu', 'ugle'], ['V', 'der', 'Vogel', 'kd/musvit'], ['W', 'der', 'Wolf', 'kd/ulv'], ['X', 'das', 'Xylophon', 'xylofon'], ['Y', 'der', 'Yak', 'yak'], ['Z', 'das', 'Zebra', 'zebra'],
    ['Ä', 'die', 'Ähre', 'aks'], ['Ö', 'die', 'Öllampe', 'oellampe'], ['Ü', 'die', 'Überraschung', 'gave']
  ]
};
// Faelles form: { b, ord, vis (som det staar paa skaermen), hvor (replik: hvor er ...), billede }
KB.ord = function () {
  var sp = KB.SPROG;
  return KB.ORD[sp].map(function (r) {
    if (sp === 'da') return { b: r[0], ord: r[1], vis: r[1], hvor: 'Hvor er ' + r[2] + '?', billede: r[3] };
    if (sp === 'en') return { b: r[0], ord: r[1], vis: r[1], hvor: 'Where is the ' + r[1] + '?', billede: r[2] };
    return { b: r[0], ord: r[2], vis: r[2], hvor: 'Wo ist ' + r[1] + ' ' + r[2] + '?', billede: r[3], art: r[1] };
  }).filter(function (o) { return KB.harBillede(o.billede); });
};

// ---------- ting at taelle ----------
KB.TING = {
  jordbaer: { da: ['jordbær', 'jordbær'], en: ['strawberry', 'strawberries'], de: ['Erdbeere', 'Erdbeeren'] },
  appelsin: { da: ['appelsin', 'appelsiner'], en: ['orange', 'oranges'], de: ['Orange', 'Orangen'] },
  paere: { da: ['pære', 'pærer'], en: ['pear', 'pears'], de: ['Birne', 'Birnen'] },
  aeble: { da: ['æble', 'æbler'], en: ['apple', 'apples'], de: ['Apfel', 'Äpfel'] },
  stjerne: { da: ['stjerne', 'stjerner'], en: ['star', 'stars'], de: ['Stern', 'Sterne'] },
  and: { da: ['and', 'ænder'], en: ['duck', 'ducks'], de: ['Ente', 'Enten'] },
  kirsebaer: { da: ['kirsebær', 'kirsebær'], en: ['cherry', 'cherries'], de: ['Kirsche', 'Kirschen'] }
};
KB.ting = function (id, n) { var t = KB.TING[id][KB.SPROG]; return n === 1 ? t[0] : t[1]; };
// Scener til "Hvor mange?": baggrund og hvilke ting, der passer
KB.SCENER = [
  { id: 'kurv', ting: ['jordbaer', 'appelsin', 'kirsebaer', 'aeble'], bg: 'haven' },
  { id: 'traeet', ting: ['paere'], bg: 'boegeskoven' },
  { id: 'himlen', ting: ['stjerne'], bg: 'naturen_om_natten' },
  { id: 'soeen', ting: ['and'], bg: 'soeen' }
];

// ---------- talnavne (til oplaesning og "rigtigt") ----------
KB.TALNAVN = {
  da: ['nul', 'en', 'to', 'tre', 'fire', 'fem', 'seks', 'syv', 'otte', 'ni', 'ti', 'elleve', 'tolv', 'tretten', 'fjorten', 'femten', 'seksten', 'sytten', 'atten', 'nitten', 'tyve'],
  en: ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'],
  de: ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn', 'zwanzig']
};
KB.talnavn = function (n) { var t = KB.TALNAVN[KB.SPROG][n]; return t.charAt(0).toUpperCase() + t.slice(1); };

// ---------- disketter ----------
KB.DISKETTER = ['bogstaver', 'tal', 'ord', 'regning'];
KB.DISKNAVN = {
  da: { bogstaver: 'Bogstaver', tal: 'Tal', ord: 'Ord', regning: 'Regning' },
  en: { bogstaver: 'Letters', tal: 'Numbers', ord: 'Words', regning: 'Sums' },
  de: { bogstaver: 'Buchstaben', tal: 'Zahlen', ord: 'Wörter', regning: 'Rechnen' }
};

// ---------- replikker ----------
// Faste replikker. Teksten er noeglen til lydfilen (KB.LYD i assets/lyd/lydfiler.js), saa en replik uden fil
// bliver laest op af telefonens stemme.
KB.TEKST = {
  da: {
    welcome: 'Hej! Velkommen til Kend bogstaverne og tallene.', choose: 'Hvad vil du lege med?', choose_level: 'Hvor svært skal det være? Vælg et niveau.',
    level_done: 'Flot! Du har klaret niveauet og fået en stjerne.', locked: 'Den åbner, når du har klaret niveauet før.',
    round_complete: 'Flot klaret! Vil du lege igen?', wrong_01: 'Det var ikke helt rigtigt. Prøv igen.', wrong_02: 'Prøv at lytte en gang til.', hint: 'Kig her.',
    ros: ['Flot!', 'Rigtigt!', 'Godt klaret!', 'Super!'],
    b_find: 'Find bogstavet {L}.', b_ballon: 'Tryk på alle balloner med {L}.', b_start: 'Hvilket billede starter med {L}?', b_par: 'Find det lille {l}.', b_mangler: 'Hvilket bogstav mangler?',
    t_find: 'Find tallet {n}.', t_kort: 'Find kortet med {n} {prik}.', t_flest: 'Hvor er der flest {pl}?', t_tryk: 'Tryk {n} {ting} ned i kurven.',
    kurv: 'Hvor mange {pl} er der i kurven?', traeet: 'Hvor mange pærer er der på træet?', himlen: 'Hvor mange stjerner er der på himlen?', soeen: 'Hvor mange ænder er der i søen?',
    terning1: 'Hvor mange prikker er der på terningen?', terning2: 'Hvor mange prikker er der på terningerne?', prik: ['prik', 'prikker'],
    o_se: 'Hvilket ord passer til billedet?', o_forbogstav: 'Hvilket bogstav mangler?', o_byg: 'Byg ordet {ord}.',
    r_plus: '{a} {A}. Og {b} til. Hvor mange er der nu?', r_plus3: '{a} {A}. Og {b} til. Og {c} til. Hvor mange er der nu?',
    r_minus: 'Der var {a} {A}. Fuglen spiste {b}. Hvor mange er der nu?', r_del: 'Del {a} {A} mellem den røde og den blå tallerken.',
    ens: 'Nu har de lige mange.', uens: 'Den ene fik flere. Prøv igen.', lyt: 'Lyt.'
  },
  en: {
    welcome: 'Hello! Let\'s play with letters and numbers.', choose: 'What do you want to play?', choose_level: 'How hard should it be? Choose a level.',
    level_done: 'Well done! You finished the level and got a star.', locked: 'This one opens when you finish the level before.',
    round_complete: 'Well done! Do you want to play again?', wrong_01: 'That\'s not quite right. Try again.', wrong_02: 'Try listening one more time.', hint: 'Look here.',
    ros: ['Well done!', 'That\'s right!', 'Great job!', 'Super!'],
    b_find: 'Find the letter {L}.', b_ballon: 'Tap all the balloons with {L}.', b_start: 'Which picture starts with {L}?', b_par: 'Find the small {l}.', b_mangler: 'Which letter is missing?',
    t_find: 'Find the number {n}.', t_kort: 'Find the card with {n} {prik}.', t_flest: 'Where are the most {pl}?', t_tryk: 'Put {n} {ting} in the basket.',
    kurv: 'How many {pl} are in the basket?', traeet: 'How many pears are on the tree?', himlen: 'How many stars are in the sky?', soeen: 'How many ducks are on the lake?',
    terning1: 'How many dots are on the dice?', terning2: 'How many dots are on the dice?', prik: ['dot', 'dots'],
    o_se: 'Which word goes with the picture?', o_forbogstav: 'Which letter is missing?', o_byg: 'Build the word {ord}.',
    r_plus: '{a} {A}. And {b} more. How many are there now?', r_plus3: '{a} {A}. And {b} more. And {c} more. How many are there now?',
    r_minus: 'There were {a} {A}. The bird ate {b}. How many are left?', r_del: 'Share {a} {A} between the red plate and the blue plate.',
    ens: 'Now they have the same.', uens: 'One plate got more. Try again.', lyt: 'Listen.'
  },
  de: {
    welcome: 'Hallo! Komm, wir spielen mit Buchstaben und Zahlen.', choose: 'Womit möchtest du spielen?', choose_level: 'Wie schwer soll es sein? Wähle eine Stufe.',
    level_done: 'Super! Du hast die Stufe geschafft und einen Stern bekommen.', locked: 'Die geht auf, wenn du die Stufe davor geschafft hast.',
    round_complete: 'Super gemacht! Möchtest du noch einmal spielen?', wrong_01: 'Das war nicht ganz richtig. Versuch es noch einmal.', wrong_02: 'Hör noch einmal genau hin.', hint: 'Schau mal hier.',
    ros: ['Super!', 'Richtig!', 'Gut gemacht!', 'Toll!'],
    b_find: 'Finde den Buchstaben {L}.', b_ballon: 'Tippe auf alle Ballons mit {L}.', b_start: 'Welches Bild fängt mit {L} an?', b_par: 'Finde das kleine {l}.', b_mangler: 'Welcher Buchstabe fehlt?',
    t_find: 'Finde die Zahl {n}.', t_kort: 'Finde die Karte mit {n} {prik}.', t_flest: 'Wo sind die meisten {pl}?', t_tryk: 'Lege {n} {ting} in den Korb.',
    kurv: 'Wie viele {pl} sind im Korb?', traeet: 'Wie viele Birnen hängen am Baum?', himlen: 'Wie viele Sterne sind am Himmel?', soeen: 'Wie viele Enten schwimmen auf dem See?',
    terning1: 'Wie viele Punkte hat der Würfel?', terning2: 'Wie viele Punkte haben die Würfel?', prik: ['Punkt', 'Punkten'],
    o_se: 'Welches Wort passt zum Bild?', o_forbogstav: 'Welcher Buchstabe fehlt?', o_byg: 'Baue das Wort {ord}.',
    r_plus: '{a} {A}. Und {b} dazu. Wie viele sind es jetzt?', r_plus3: '{a} {A}. Und {b} dazu. Und {c} dazu. Wie viele sind es jetzt?',
    r_minus: 'Da waren {a} {A}. Der Vogel hat {b} gefressen. Wie viele sind noch da?', r_del: 'Verteile {a} {A} auf den roten und den blauen Teller.',
    ens: 'Jetzt haben beide gleich viele.', uens: 'Ein Teller hat mehr. Versuch es noch einmal.', lyt: 'Hör zu.'
  }
};
KB.t = function (k) { return KB.TEKST[KB.SPROG][k]; };
// Udfylder {L}, {n} osv. Tal skrives med cifre paa tavlen og laeses op af stemmen.
KB.fyld = function (s, v) { return s.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }); };
// Engelsk og tysk "1 dot" / "einem Punkt"
KB.prik = function (n) { var p = KB.t('prik'); if (KB.SPROG === 'de' && n === 1) return 'Punkt'; return n === 1 ? p[0] : p[1]; };
KB.kortTekst = function (n) { var s = KB.fyld(KB.t('t_kort'), { n: n, prik: KB.prik(n) }); if (KB.SPROG === 'de' && n === 1) s = 'Finde die Karte mit einem Punkt.'; return s; };

// Replik: { tekst, klip }. klip er lydfilen, hvis der findes en til teksten paa sproget.
KB.r = function (tekst) {
  var l = KB.LYD && KB.LYD[KB.SPROG], f = l && l[tekst];
  return { tekst: tekst, klip: f ? KB.SPROG + '/' + f : null };
};
// En tekst med flere saetninger deles, saa hver saetning kan have sin egen lydfil (fx "5 jordbær." "Og 2 til.")
KB.rs = function (tekst) { return (tekst.match(/[^.?!]+[.?!]+/g) || [tekst]).map(function (x) { return KB.r(x.trim()); }); };
KB.replik = function (k) { return KB.r(KB.t(k)); };

// ---------- billeder ----------
// kd/<id>: tegning fra Kend Dyrene. Andre: nye tegninger (assets/billeder/ny/<id>.webp, listet i KB.NYE af tools/billeder.py),
// ellers en enkel kodetegnet udgave (KB.KODE i klodser.js). Uden nogen af dem springes ordet over.
KB.KD = ['gris', 'hest', 'ko', 'lam', 'skovmus', 'pindsvin', 'raev', 'ged', 'kanin', 'gaas', 'hare', 'due', 'musvit', 'ulv', 'spaettet_sael', 'aal', 'kongeoern', 'honningbi', 'oeregople', 'graaand'];
KB.harBillede = function (id) {
  if (id.indexOf('kd/') === 0) return KB.KD.indexOf(id.slice(3)) > -1;
  return !!((KB.NYE && KB.NYE[id]) || (KB.KODE && KB.KODE[id]));
};
KB.billede = function (id) {
  if (id.indexOf('kd/') === 0) return 'assets/billeder/kd/' + id.slice(3) + '.webp';
  if (KB.NYE && KB.NYE[id]) return 'assets/billeder/ny/' + id + '.webp';
  if (KB.KODE && KB.KODE[id]) return KB.kodeBillede(id);
  return '';
};
KB.erNy = function (id) { return id.indexOf('kd/') === 0 || !!(KB.NYE && KB.NYE[id]); };
KB.baggrund = function (id) { return (KB.NYEBG && KB.NYEBG[id]) ? 'assets/baggrunde/ny/' + id + '.webp' : 'assets/baggrunde/' + id + '.webp'; };
// Baggrund pr. diskette. Nye malede baggrunde fra Gemini erstatter dem, naar de kommer (KB.NYEBG).
KB.DISKBG = { bogstaver: 'bord', tal: 'paeretrae', ord: 'bord', regning: 'mark' };
KB.DISKBG_RESERVE = { bord: 'haven', paeretrae: 'blomsterengen', mark: 'marken' };
KB.diskBaggrund = function (disk) { var id = KB.DISKBG[disk]; return (KB.NYEBG && KB.NYEBG[id]) ? KB.baggrund(id) : KB.baggrund(KB.DISKBG_RESERVE[id]); };
