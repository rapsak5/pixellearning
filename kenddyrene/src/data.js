// Kend Dyrene: indhold. En ny art kraever to billeder og en post her. Motoren skal ikke aendres.
// Levesteder og latinske navne er IKKE fagligt gennemgaaet endnu (zoologi: false).
window.KD = window.KD || {};

KD.ASSETS = 'assets/';
KD.LYDMAPPE = 'assets/07_audio/';

// id, navn, bestemt form, ubestemt form, latinsk navn, mappe under 02_animals, disketter, levesteder
// Stoerrelse i scenerne. Smaa dyr er forstoerret, saa en boernefinger kan ramme dem.
var KD_STR = {
  raadyr: 'stor', raev: 'stor', graevling: 'stor', spaettet_sael: 'stor', fasan: 'stor',
  solsort: 'lille', roedhals: 'lille', musvit: 'lille', blaamejse: 'lille', graaspurv: 'lille', stor_flagspaette: 'lille', butsnudet_froe: 'lille',
  syvplettet_mariehoene: 'mini', honningbi: 'mini', stenhumle: 'mini', dagpaafugleoeje: 'mini', vinbjergsnegl: 'mini'
};

KD.DYR = [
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
  ['snog', 'Snog', 'snogen', 'en snog', 'Natrix natrix', 'amphibians_reptiles', ['smaadyr', 'vanddyr'], ['soeen', 'heden']]
].map(function (r) {
  return {
    id: r[0], navn: r[1], bestemt: r[2], ubestemt: r[3], latin: r[4], mappe: r[5],
    disketter: r[6].concat(['alle_dyr']), levesteder: r[7],
    hel: '02_animals/' + r[5] + '/' + r[0] + '_helfigur.png',
    portraet: '02_animals/' + r[5] + '/' + r[0] + '_portraet.png',
    str: KD_STR[r[0]] || 'mellem',   // stoerrelse i scenen: stor, mellem, lille eller mini
    dyrelyd: null,          // kun aegte optagelser med licens paa plads
    zoologi: false
  };
});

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
    ['egern', 12, 60], ['hare', 31, 72], ['raadyr', 51, 80], ['raev', 85, 97, 1],
    ['graevling', 15, 99], ['muldvarp', 38, 99], ['pindsvin', 64, 99, 1]] },
  smaadyr: { baggrund: 'blomsterengen', dyr: [
    ['dagpaafugleoeje', 30, 38], ['honningbi', 56, 32], ['stenhumle', 79, 50, 1], ['syvplettet_mariehoene', 14, 70],
    ['vinbjergsnegl', 38, 98], ['butsnudet_froe', 62, 98, 1], ['snog', 86, 99, 1]] },
  vanddyr: { baggrund: 'soeen', dyr: [
    ['snog', 18, 92], ['butsnudet_froe', 44, 97], ['graaand', 72, 82, 1]] },
  alle_dyr: { baggrund: 'boegeskoven', dyr: [
    ['ringdue', 30, 30], ['musvit', 61, 26, 1], ['egern', 10, 62], ['stor_flagspaette', 84, 54, 1],
    ['roedhals', 29, 68], ['raadyr', 50, 80], ['hare', 69, 74, 1],
    ['graevling', 15, 99], ['solsort', 37, 99], ['pindsvin', 58, 99], ['vinbjergsnegl', 73, 99, 1], ['raev', 88, 98, 1]] }
};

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

KD.replik = function (key) { var r = KD.REPLIK[key]; return { tekst: r[0], klip: r[1] }; };
KD.spoerg = function (d) { return { tekst: 'Find ' + d.bestemt + '.', klip: 'voice/questions/find_' + d.id + '.mp3' }; };
KD.rigtigt = function (d) { return { tekst: 'Ja, det er rigtigt! Det er ' + d.ubestemt + '.', klip: 'voice/correct/correct_' + d.id + '.mp3' }; };
KD.navn = function (d) { return { tekst: d.navn + '.', klip: 'voice/names/' + d.id + '.mp3' }; };
KD.disknavn = function (k) { return { tekst: k.navn + '.', klip: 'voice/categories/' + k.id + '.mp3' }; };
