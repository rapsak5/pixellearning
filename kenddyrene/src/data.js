// Kend Dyrene: indhold. En ny art kraever to billeder og en post her. Motoren skal ikke aendres.
// Levesteder og latinske navne er IKKE fagligt gennemgaaet endnu (zoologi: false).
// Fra v0.4: KD.ARTER er hele artsregisteret (ogsaa planlagte arter). KD.DYR er de arter, spillet bruger:
// en art er med, naar begge dens billeder staar i assets/grafik.js (laves af tools/grafik.py ud fra manifest.json).
// En ny grafikbatch: kopier filerne ind med tools/grafik.py, og arten kommer selv med. Motoren skal ikke aendres.
window.KD = window.KD || {};

KD.ASSETS = 'assets/';
KD.LYDMAPPE = 'assets/07_audio/';

// id, navn, bestemt form, ubestemt form, latinsk navn, mappe under 02_animals, disketter, levesteder
// Stoerrelse i scenerne. Smaa dyr er forstoerret, saa en boernefinger kan ramme dem.
var KD_STR = {
  krondyr: 'kaempe', skovmus: 'lille', odder: 'stor', knopsvane: 'stor', fiskehejre: 'stor', gedde: 'stor',
  isfugl: 'lille', korsedderkop: 'mini', groen_loevgraeshoppe: 'mini', regnorm: 'mini', lille_vandsalamander: 'mellem',
  raadyr: 'stor', raev: 'stor', graevling: 'stor', spaettet_sael: 'stor', fasan: 'stor',
  solsort: 'lille', roedhals: 'lille', musvit: 'lille', blaamejse: 'lille', graaspurv: 'lille', stor_flagspaette: 'lille', butsnudet_froe: 'lille',
  syvplettet_mariehoene: 'mini', honningbi: 'mini', stenhumle: 'mini', dagpaafugleoeje: 'mini', vinbjergsnegl: 'mini'
};

// Arter med en kendt fejl i den gamle tegning: med igen, naar en ny produktionskandidat er leveret.
var KD_NYE = ['krondyr', 'skovmus', 'odder', 'knopsvane', 'blishoene', 'fiskehejre', 'isfugl', 'korsedderkop', 'groen_loevgraeshoppe', 'regnorm', 'lille_vandsalamander', 'gedde'];
var KD_AFVENTER = {};
// Holdt ude af spillet uanset tegningens kvalitet, til Kasper har godkendt en ny tegning. Fjern linjen, naar den nye tegning er bygget ind.
var KD_HOLDT = { krondyr: '4/12: geviret er for meget (for mange ender, ingen tydelig krone). Afventer faktatjek og ny tegning' };

KD.ARTER = [
  ['fasan', 'Fasan', 'fasanen', 'en fasan', 'Phasianus colchicus', 'birds', ['fugle'], ['marken', 'blomsterengen']],
  ['ringdue', 'Ringdue', 'ringduen', 'en ringdue', 'Columba palumbus', 'birds', ['fugle'], ['boegeskoven', 'haven', 'marken']],
  ['solsort', 'Solsort', 'solsorten', 'en solsort', 'Turdus merula', 'birds', ['fugle'], ['haven', 'boegeskoven']],
  ['roedhals', 'Rødhals', 'rødhalsen', 'en rødhals', 'Erithacus rubecula', 'birds', ['fugle'], ['haven', 'boegeskoven']],
  ['musvit', 'Musvit', 'musvitten', 'en musvit', 'Parus major', 'birds', ['fugle'], ['haven', 'boegeskoven']],
  ['blaamejse', 'Blåmejse', 'blåmejsen', 'en blåmejse', 'Cyanistes caeruleus', 'birds', ['fugle'], ['haven', 'boegeskoven']],
  ['graaspurv', 'Gråspurv', 'gråspurven', 'en gråspurv', 'Passer domesticus', 'birds', ['fugle'], ['haven', 'marken']],
  ['stor_flagspaette', 'Stor flagspætte', 'den store flagspætte', 'en stor flagspætte', 'Dendrocopos major', 'birds', ['fugle'], ['boegeskoven']],
  ['graaand', 'Gråand', 'gråanden', 'en gråand', 'Anas platyrhynchos', 'birds', ['fugle', 'vanddyr'], ['soeen']],
  ['husskade', 'Husskade', 'husskaden', 'en husskade', 'Pica pica', 'birds', ['fugle'], ['haven', 'marken']],
  ['raadyr', 'Rådyr', 'rådyret', 'et rådyr', 'Capreolus capreolus', 'mammals', ['pattedyr'], ['boegeskoven', 'marken', 'blomsterengen']],
  ['raev', 'Ræv', 'ræven', 'en ræv', 'Vulpes vulpes', 'mammals', ['pattedyr'], ['boegeskoven', 'marken', 'heden']],
  ['hare', 'Hare', 'haren', 'en hare', 'Lepus europaeus', 'mammals', ['pattedyr'], ['marken', 'blomsterengen', 'heden']],
  ['egern', 'Egern', 'egernet', 'et egern', 'Sciurus vulgaris', 'mammals', ['pattedyr'], ['boegeskoven', 'haven']],
  ['pindsvin', 'Pindsvin', 'pindsvinet', 'et pindsvin', 'Erinaceus europaeus', 'mammals', ['pattedyr'], ['haven', 'boegeskoven']],
  ['graevling', 'Grævling', 'grævlingen', 'en grævling', 'Meles meles', 'mammals', ['pattedyr'], ['boegeskoven']],
  ['muldvarp', 'Muldvarp', 'muldvarpen', 'en muldvarp', 'Talpa europaea', 'mammals', ['pattedyr'], ['haven', 'blomsterengen']],
  ['spaettet_sael', 'Spættet sæl', 'den spættede sæl', 'en spættet sæl', 'Phoca vitulina', 'mammals', ['pattedyr', 'vanddyr'], ['kysten']],
  ['syvplettet_mariehoene', 'Syvplettet mariehøne', 'den syvplettede mariehøne', 'en syvplettet mariehøne', 'Coccinella septempunctata', 'insects', ['smaadyr'], ['haven', 'blomsterengen']],
  ['honningbi', 'Honningbi', 'honningbien', 'en honningbi', 'Apis mellifera', 'insects', ['smaadyr'], ['blomsterengen', 'haven', 'heden']],
  ['stenhumle', 'Stenhumle', 'stenhumlen', 'en stenhumle', 'Bombus lapidarius', 'insects', ['smaadyr'], ['blomsterengen', 'haven', 'heden']],
  ['dagpaafugleoeje', 'Dagpåfugleøje', 'dagpåfugleøjet', 'et dagpåfugleøje', 'Aglais io', 'insects', ['smaadyr'], ['haven', 'blomsterengen']],
  ['vinbjergsnegl', 'Vinbjergsnegl', 'vinbjergsneglen', 'en vinbjergsnegl', 'Helix pomatia', 'insects', ['smaadyr'], ['haven', 'boegeskoven']],
  ['butsnudet_froe', 'Butsnudet frø', 'den butsnudede frø', 'en butsnudet frø', 'Rana temporaria', 'amphibians_reptiles', ['smaadyr', 'vanddyr'], ['soeen', 'haven']],
  ['snog', 'Snog', 'snogen', 'en snog', 'Natrix natrix', 'amphibians_reptiles', ['smaadyr', 'vanddyr'], ['soeen', 'heden']],
  // Nye arter i v0.2. Krondyr og skovmus har grafik (batch 6). De andre kommer med, naar billederne er leveret.
  ['krondyr', 'Krondyr', 'krondyret', 'et krondyr', 'Cervus elaphus', 'mammals', ['pattedyr'], ['boegeskoven', 'heden']],
  ['skovmus', 'Skovmus', 'skovmusen', 'en skovmus', 'Apodemus sylvaticus', 'mammals', ['pattedyr'], ['boegeskoven', 'haven']],
  ['odder', 'Odder', 'odderen', 'en odder', 'Lutra lutra', 'mammals', ['pattedyr', 'vanddyr'], ['soeen']],
  ['knopsvane', 'Knopsvane', 'knopsvanen', 'en knopsvane', 'Cygnus olor', 'birds', ['fugle', 'vanddyr'], ['soeen']],
  ['blishoene', 'Blishøne', 'blishønen', 'en blishøne', 'Fulica atra', 'birds', ['fugle', 'vanddyr'], ['soeen']],
  ['fiskehejre', 'Fiskehejre', 'fiskehejren', 'en fiskehejre', 'Ardea cinerea', 'birds', ['fugle', 'vanddyr'], ['soeen']],
  ['isfugl', 'Isfugl', 'isfuglen', 'en isfugl', 'Alcedo atthis', 'birds', ['fugle', 'vanddyr'], ['soeen']],
  ['korsedderkop', 'Korsedderkop', 'korsedderkoppen', 'en korsedderkop', 'Araneus diadematus', 'insects', ['smaadyr'], ['haven', 'blomsterengen']],
  ['groen_loevgraeshoppe', 'Grøn løvgræshoppe', 'den grønne løvgræshoppe', 'en grøn løvgræshoppe', 'Tettigonia viridissima', 'insects', ['smaadyr'], ['blomsterengen', 'haven']],
  ['regnorm', 'Regnorm', 'regnormen', 'en regnorm', 'Lumbricus terrestris', 'insects', ['smaadyr'], ['haven', 'blomsterengen']],
  ['lille_vandsalamander', 'Lille vandsalamander', 'den lille vandsalamander', 'en lille vandsalamander', 'Lissotriton vulgaris', 'amphibians_reptiles', ['smaadyr', 'vanddyr'], ['soeen', 'haven']],
  ['gedde', 'Gedde', 'gedden', 'en gedde', 'Esox lucius', 'fish', ['vanddyr'], ['soeen']]
].map(function (r) {
  return {
    id: r[0], navn: r[1], bestemt: r[2], ubestemt: r[3], latin: r[4], mappe: r[5],
    disketter: r[6].concat(['alle_dyr']), levesteder: r[7],
    hel: '02_animals/' + r[5] + '/' + r[0] + '_helfigur.png',
    portraet: '02_animals/' + r[5] + '/' + r[0] + '_portraet.png',
    str: KD_STR[r[0]] || 'mellem',   // stoerrelse i scenen: stor, mellem, lille eller mini
    dyrelyd: null,          // kun aegte optagelser med licens paa plads
    zoologi: false,
    afventer: KD_AFVENTER[r[0]] || null,
    holdt: KD_HOLDT[r[0]] || null,
    planlagt: KD_NYE.indexOf(r[0]) > -1   // ny art i v0.2-planen
  };
});

// Billeder: kvalitet og runtime-fil (WebP) fra assets/grafik.js. PNG'en er masterfilen.
KD.GRAFIK = KD.GRAFIK || null;
KD.findesBillede = function (sti) { return KD.GRAFIK ? !!KD.GRAFIK[sti] : true; };
KD.kvalitet = function (sti) { return KD.GRAFIK && KD.GRAFIK[sti] ? KD.GRAFIK[sti].q : ''; };
KD.billede = function (sti) { var g = KD.GRAFIK && KD.GRAFIK[sti]; return KD.ASSETS + (g && g.run ? g.run : sti); };
KD.nyGrafik = function (sti) { return KD.kvalitet(sti) === 'production_candidate'; };
KD.ARTER.forEach(function (d) {
  d.grafik = KD.findesBillede(d.hel) && KD.findesBillede(d.portraet) && !(KD.GRAFIK === null && d.planlagt);
  if (d.afventer && KD.nyGrafik(d.hel) && KD.nyGrafik(d.portraet)) d.afventer = null;   // ny tegning er kommet
  d.aktiv = d.grafik && !d.afventer && !d.holdt;
});
KD.DYR = KD.ARTER.filter(function (d) { return d.aktiv; });

KD.DISKETTER = [
  { id: 'fugle', navn: 'Fugle', aktiv: true },
  { id: 'pattedyr', navn: 'Pattedyr', aktiv: true },
  { id: 'smaadyr', navn: 'Smådyr', aktiv: true },
  { id: 'vanddyr', navn: 'Vanddyr', aktiv: true },
  { id: 'alle_dyr', navn: 'Alle dyr', aktiv: true },
  { id: 'dyrelyde', navn: 'Dyrelyde', aktiv: false },   // venter paa aegte optagelser
  { id: 'bogstaver', navn: 'Bogstaver', aktiv: false }, // reserveret
  { id: 'tal', navn: 'Tal', aktiv: false }              // reserveret
];

KD.LEVESTEDER = {
  boegeskoven: 'Bøgeskoven', blomsterengen: 'Blomsterengen', marken: 'Marken', haven: 'Haven',
  soeen: 'Søen', kysten: 'Kysten', heden: 'Heden'
  // naturen_om_natten.png er 175 x 48 og bruges ikke, foer der er en rigtig baggrund
};

// Finalen: alle dyrene paa en diskette samlet i en naturscene. Kommer efter rundens opgaver med 3, 4 eller 6 dyr.
// [id, x, y, vend]: x og y er i procent af scenen (y er der, hvor dyret staar). vend = dyret kigger mod venstre.
// Pladserne passer til baggrundsbilledet. Kommer der nye baggrunde, skal pladserne ses efter.
KD.SCENER = {
  fugle: { baggrund: 'haven', dyr: [
    ['ringdue', 34, 34], ['musvit', 49, 24], ['blaamejse', 67, 30, 1], ['stor_flagspaette', 47, 66],
    ['roedhals', 12, 62], ['graaspurv', 26, 66], ['husskade', 87, 60, 1],
    ['fasan', 17, 99], ['solsort', 41, 98], ['graaand', 68, 99, 1]] },
  pattedyr: { baggrund: 'boegeskoven', dyr: [
    ['egern', 12, 60], ['hare', 31, 72], ['raadyr', 50, 75], ['krondyr', 71, 71], ['raev', 87, 97, 1],
    ['graevling', 15, 99], ['muldvarp', 35, 99], ['skovmus', 52, 99], ['pindsvin', 66, 99, 1]] },
  smaadyr: { baggrund: 'blomsterengen', dyr: [
    ['dagpaafugleoeje', 30, 38], ['honningbi', 56, 32], ['stenhumle', 79, 50, 1], ['syvplettet_mariehoene', 14, 70],
    ['korsedderkop', 90, 30, 1], ['groen_loevgraeshoppe', 47, 72], ['regnorm', 24, 99],
    ['vinbjergsnegl', 38, 98], ['butsnudet_froe', 62, 98, 1], ['snog', 86, 99, 1]] },
  vanddyr: { baggrund: 'soeen', dyr: [
    ['isfugl', 30, 34], ['blishoene', 80, 58, 1], ['knopsvane', 63, 64, 1], ['graaand', 50, 69, 1], ['fiskehejre', 92, 84, 1],
    ['gedde', 74, 93], ['lille_vandsalamander', 27, 80], ['snog', 10, 93], ['butsnudet_froe', 22, 99], ['odder', 40, 98]] },
  alle_dyr: { baggrund: 'boegeskoven', dyr: [
    ['ringdue', 30, 30], ['musvit', 61, 26, 1], ['egern', 10, 62], ['stor_flagspaette', 84, 54, 1],
    ['roedhals', 29, 68], ['raadyr', 50, 80], ['hare', 69, 74, 1],
    ['graevling', 15, 99], ['solsort', 37, 99], ['pindsvin', 58, 99], ['vinbjergsnegl', 73, 99, 1], ['raev', 88, 98, 1]] }
};

// Kun aktive dyr kommer i scenerne. Planlagte dyr kan staa her i forvejen og kommer med, naar grafikken er der.
Object.keys(KD.SCENER).forEach(function (k) {
  KD.SCENER[k].dyr = KD.SCENER[k].dyr.filter(function (p) { return KD.DYR.some(function (d) { return d.id === p[0]; }); });
});

// Replikker: tekst (til skaerm og nodstemme) og lydfil under 07_audio/
KD.REPLIK = {
  welcome: ['Hej! Velkommen til Kend Dyrene.', 'voice/system/welcome.mp3'],
  choose_category: ['Hvilke dyr vil du finde?', 'voice/system/choose_category.mp3'],
  round_complete: ['Flot klaret! Vil du finde flere dyr?', 'voice/system/round_complete.mp3'],
  learn: ['Tryk på et dyr.', 'voice/system/learn.mp3'],
  finale: ['Nu er alle dyrene samlet. Kan du finde dem igen?', 'voice/system/finale.mp3'],
  wrong_01: ['Det var ikke helt rigtigt. Prøv igen.', 'voice/feedback/wrong_01.mp3'],
  wrong_02: ['Prøv at lytte en gang til.', 'voice/feedback/wrong_02.mp3'],
  hint: ['Kan du se dyret her?', 'voice/feedback/hint.mp3']
};

// ---------- sprog (fra 4/12 2026): dansk, engelsk og tysk ----------
// Dansk: Isabella. Engelsk: Jane (britisk). Tysk: Irene. Lydfilerne til engelsk og tysk ligger i 07_audio/en/ og 07_audio/de/
// med samme filnavne som de danske. KD.SPROG saettes af spil.js ud fra indstillingen.
KD.SPROG = 'da';
KD.SPROGLISTE = [
  { id: 'da', navn: 'Dansk', lang: 'da-DK', stemme: 'Isabella', under: 'De danske dyr' },
  { id: 'en', navn: 'English', lang: 'en-GB', stemme: 'Jane', under: 'Animals of Denmark' },
  { id: 'de', navn: 'Deutsch', lang: 'de-DE', stemme: 'Irene', under: 'Tiere aus Dänemark' }
];
KD.sprog = function () { for (var i = 0; i < KD.SPROGLISTE.length; i++) if (KD.SPROGLISTE[i].id === KD.SPROG) return KD.SPROGLISTE[i]; return KD.SPROGLISTE[0]; };

// Artsnavne: engelsk (britisk) og tysk med koen (m, f, n) og evt. tysk akkusativ (den Feldhasen). Claudes bud, ikke fagligt gennemgaaet.
KD.OVERS = {
  fasan: ['Pheasant', 'Fasan', 'm'], ringdue: ['Wood pigeon', 'Ringeltaube', 'f'], solsort: ['Blackbird', 'Amsel', 'f'],
  roedhals: ['Robin', 'Rotkehlchen', 'n'], musvit: ['Great tit', 'Kohlmeise', 'f'], blaamejse: ['Blue tit', 'Blaumeise', 'f'],
  graaspurv: ['House sparrow', 'Haussperling', 'm'], stor_flagspaette: ['Great spotted woodpecker', 'Buntspecht', 'm'],
  graaand: ['Mallard', 'Stockente', 'f'], husskade: ['Magpie', 'Elster', 'f'], raadyr: ['Roe deer', 'Reh', 'n'],
  raev: ['Fox', 'Fuchs', 'm'], hare: ['Hare', 'Feldhase', 'm', 'Feldhasen'], egern: ['Red squirrel', 'Eichhörnchen', 'n'],
  pindsvin: ['Hedgehog', 'Igel', 'm'], graevling: ['Badger', 'Dachs', 'm'], muldvarp: ['Mole', 'Maulwurf', 'm'],
  spaettet_sael: ['Harbour seal', 'Seehund', 'm'], syvplettet_mariehoene: ['Seven-spot ladybird', 'Siebenpunkt-Marienkäfer', 'm'],
  honningbi: ['Honey bee', 'Honigbiene', 'f'], stenhumle: ['Red-tailed bumblebee', 'Steinhummel', 'f'],
  dagpaafugleoeje: ['Peacock butterfly', 'Tagpfauenauge', 'n'], vinbjergsnegl: ['Roman snail', 'Weinbergschnecke', 'f'],
  butsnudet_froe: ['Common frog', 'Grasfrosch', 'm'], snog: ['Grass snake', 'Ringelnatter', 'f'],
  krondyr: ['Red deer', 'Rothirsch', 'm'], skovmus: ['Wood mouse', 'Waldmaus', 'f'], odder: ['Otter', 'Fischotter', 'm'],
  knopsvane: ['Mute swan', 'Höckerschwan', 'm'], blishoene: ['Coot', 'Blässhuhn', 'n'], fiskehejre: ['Grey heron', 'Graureiher', 'm'],
  isfugl: ['Kingfisher', 'Eisvogel', 'm'], korsedderkop: ['Garden spider', 'Gartenkreuzspinne', 'f'],
  groen_loevgraeshoppe: ['Great green bush-cricket', 'Grünes Heupferd', 'n', 'Grüne Heupferd'], regnorm: ['Earthworm', 'Regenwurm', 'm'],
  lille_vandsalamander: ['Smooth newt', 'Teichmolch', 'm'], gedde: ['Pike', 'Hecht', 'm']
};
KD.DISKNAVN = {
  en: { fugle: 'Birds', pattedyr: 'Mammals', smaadyr: 'Small creatures', vanddyr: 'Water animals', alle_dyr: 'All animals', dyrelyde: 'Animal sounds', bogstaver: 'Letters', tal: 'Numbers' },
  de: { fugle: 'Vögel', pattedyr: 'Säugetiere', smaadyr: 'Kleintiere', vanddyr: 'Wassertiere', alle_dyr: 'Alle Tiere', dyrelyde: 'Tierstimmen', bogstaver: 'Buchstaben', tal: 'Zahlen' }
};
KD.REPLIK_SPROG = {
  en: {
    welcome: 'Hello! Let\'s get to know the animals.', choose_category: 'Which animals do you want to find?',
    round_complete: 'Well done! Do you want to find more animals?', learn: 'Tap an animal.',
    finale: 'Now all the animals are together. Can you find them again?',
    wrong_01: 'That\'s not quite right. Try again.', wrong_02: 'Try listening one more time.', hint: 'Can you see the animal here?'
  },
  de: {
    welcome: 'Hallo! Komm, wir lernen die Tiere kennen.', choose_category: 'Welche Tiere möchtest du finden?',
    round_complete: 'Super gemacht! Möchtest du noch mehr Tiere finden?', learn: 'Tippe auf ein Tier.',
    finale: 'Jetzt sind alle Tiere zusammen. Findest du sie wieder?',
    wrong_01: 'Das war nicht ganz richtig. Versuch es noch einmal.', wrong_02: 'Hör noch einmal genau hin.', hint: 'Siehst du das Tier hier?'
  }
};
function kdPre() { return KD.SPROG === 'da' ? '' : KD.SPROG + '/'; }
function kdSmaa(t) { return /^Roman\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }   // Roman snail beholder stort R
function kdOv(d) { return KD.OVERS[d.id] || [d.navn, d.navn, 'm']; }
KD.dnavn = function (d) { return KD.SPROG === 'en' ? kdOv(d)[0] : KD.SPROG === 'de' ? kdOv(d)[1] : d.navn; };
KD.replik = function (key) {
  var r = KD.REPLIK[key], t = KD.REPLIK_SPROG[KD.SPROG];
  return { tekst: t ? t[key] : r[0], klip: kdPre() + r[1] };
};
KD.tavle = function (d) {
  var o = kdOv(d);
  if (KD.SPROG === 'en') return 'Find the ' + kdSmaa(o[0]);
  if (KD.SPROG === 'de') return 'Finde ' + { m: 'den', f: 'die', n: 'das' }[o[2]] + ' ' + (o[3] || o[1]);
  return 'Find ' + d.bestemt;
};
KD.spoerg = function (d) { return { tekst: KD.tavle(d) + '.', klip: kdPre() + 'voice/questions/find_' + d.id + '.mp3' }; };
KD.rigtigt = function (d) {
  var o = kdOv(d), t;
  if (KD.SPROG === 'en') t = 'Yes, that\'s right! It\'s ' + (/^[aeiou]/i.test(o[0]) ? 'an ' : 'a ') + kdSmaa(o[0]) + '.';
  else if (KD.SPROG === 'de') t = 'Ja, richtig! Das ist ' + (o[2] === 'f' ? 'eine ' : 'ein ') + o[1] + '.';
  else t = 'Ja, det er rigtigt! Det er ' + d.ubestemt + '.';
  return { tekst: t, klip: kdPre() + 'voice/correct/correct_' + d.id + '.mp3' };
};
KD.navn = function (d) { return { tekst: KD.dnavn(d) + '.', klip: kdPre() + 'voice/names/' + d.id + '.mp3' }; };
KD.disknavnTekst = function (k) { var t = KD.DISKNAVN[KD.SPROG]; return t && t[k.id] ? t[k.id] : k.navn; };
KD.disknavn = function (k) { return { tekst: KD.disknavnTekst(k) + '.', klip: kdPre() + 'voice/categories/' + k.id + '.mp3' }; };
