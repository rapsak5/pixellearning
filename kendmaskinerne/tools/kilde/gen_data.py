import json
exec(open('/home/claude/km/maskiner.py').read())
J=lambda x: json.dumps(x, ensure_ascii=False)
o=[]
o.append('''// Kend maskinerne: indhold. Laves af gen_data.py (Claudes arbejdsmappe) ud fra maskiner.py. Motoren er Kend Dyrenes.
// En maskine er med, naar helfiguren staar i assets/grafik.js (laves af tools/grafik.py ud fra manifest.json).
// Navne og fakta er Claudes bud og ikke fagligt gennemgaaet.
window.KD = window.KD || {};
KD.SPIL = 'maskiner';
KD.ASSETS = 'assets/';
KD.LYDMAPPE = 'assets/07_audio/';

// Kategorierne: id, dansk, engelsk, tysk, finalescene
KD.KAT = ''' + J([list(k) for k in KAT]) + ''';

// id, kategori, navn, bestemt form, ubestemt form, engelsk, engelsk med a/an, tysk, tysk akkusativ, tysk ubestemt, niveau, stoerrelse, zone, fakta
KD.RAA = ''' + J([[k[1],k[0],k[2],k[3],k[4],k[5],k[6],k[7],k[8],k[9],k[10],k[11],k[12],k[13]] for k in K]) + ''';

var KD_HOLDT = {};
KD.ARTER = KD.RAA.map(function (r) {
  var scene = KD.KAT.filter(function (k) { return k[0] === r[1]; })[0][4];
  return {
    id: r[0], kategori: r[1], navn: r[2], bestemt: r[3], ubestemt: r[4],
    en: r[5], enUbest: r[6], de: r[7], deAkk: r[8], deUbest: r[9], niveau: r[10],
    mappe: r[1], disketter: [], levesteder: [scene],
    hel: '02_machines/' + r[1] + '/' + r[0] + '_helfigur.png',
    portraet: '02_machines/' + r[1] + '/' + r[0] + '_portraet.png',
    str: r[11], zone: r[12], fakta: r[13],
    dyrelyd: null, afventer: null, holdt: KD_HOLDT[r[0]] || null, planlagt: false
  };
});

// Tre niveauer pr. diskette. Niveau 1: de kendteste maskiner, tre pr. opgave. Niveau 2: flere og mere ens maskiner, fire pr. opgave.
// Niveau 3: finalen. Alle kategoriens maskiner staar i en scene. Et niveau bruger ogsaa maskinerne fra niveauerne foer det.
KD.NIVEAUER = {};
KD.KAT.forEach(function (k) {
  var l1 = KD.ARTER.filter(function (d) { return d.kategori === k[0] && d.niveau === 1; }).map(function (d) { return d.id; });
  var l2 = KD.ARTER.filter(function (d) { return d.kategori === k[0] && d.niveau === 2; }).map(function (d) { return d.id; });
  KD.NIVEAUER[k[0]] = [l1, l2, []];
  KD.ARTER.forEach(function (d) { if (d.kategori === k[0]) d.disketter.push(k[0]); });
});
''')
o.append(open('/tmp/tail_a.js').read())
o.append('''// Et niveau kan spilles, naar det har mindst to aktive maskiner. Niveau 3 (finalen) bruger alle de aktive maskiner fra 1 og 2.
KD.niveauKlar = function (disk, n) {
  var l = KD.NIVEAUER[disk]; if (!l) return false;
  if (n === 3) return KD.niveauIds(disk, 3).length >= 4;
  return l[n - 1].filter(KD.erAktiv).length >= 2;
};
// Maskiner pr. opgave paa hvert niveau
KD.ANTAL = [3, 4, 4];

KD.DISKETTER = KD.KAT.map(function (k) { return { id: k[0], navn: k[1], aktiv: true, baggrund: k[4] }; });
KD.DISKETTER.forEach(function (k) { k.aktiv = KD.niveauKlar(k.id, 1); });

KD.LEVESTEDER = {};
KD.KAT.forEach(function (k) { KD.LEVESTEDER[k[4]] = k[1]; });
// Malet baggrund fra ChatGPT, naar den findes. Ellers en enkel tegnet baggrund (himmel og jord) i spillet selv.
KD.harBaggrund = function (l) { return !!KD.LEVESTEDER[l]; };
KD.maletBaggrund = function (l) { return KD.nyGrafik('03_backgrounds/' + l + '.png'); };

KD.SCENER = {};
// Frie pladser i scenen: tre raekker. Baglaens raekke (lidt mindre), midten og forrest. Vand forrest i havnen.
(function () {
  function std(vand) {
    var p = [];
    [10, 30, 50, 70, 90].forEach(function (x) { p.push([x, 50, 'luft jord']); });
    [8, 24, 40, 56, 72, 88].forEach(function (x) { p.push([x, 75, 'jord luft' + (vand ? ' vand' : '')]); });
    [10, 26, 42, 58, 74, 90].forEach(function (x) { p.push([x, 99, vand ? 'vand jord' : 'jord']); });
    return p;
  }
  KD.PLADSER = { standard: std(false), havnen: std(true) };
})();

// Finalens scene for en diskette: { baggrund, dyr: [[id, x, y, vend]] }
KD.lavScene = function (disk, ids) {
  var k = KD.DISKETTER.filter(function (x) { return x.id === disk; })[0];
  if (!k) return null;
  var bg = k.baggrund, ud = [];
  var fri = (KD.PLADSER[bg] || KD.PLADSER.standard).slice();
  var zone = function (id) { var d = KD.DYR.filter(function (x) { return x.id === id; })[0]; return d ? d.zone : 'jord'; };
  var str = function (id) { var d = KD.DYR.filter(function (x) { return x.id === id; })[0]; return d ? d.str : 'mellem'; };
  var r = { vand: 0, luft: 1, jord: 2 }, s = { kaempe: 0, stor: 1, mellem: 2, lille: 3 };
  ids = ids.slice().sort(function (a, b) { return (r[zone(a)] - r[zone(b)]) || (s[str(a)] - s[str(b)]); });
  ids.forEach(function (id) {
    if (ud.length >= 17) return;
    var z = zone(id), i = -1, j;
    for (j = 0; j < fri.length; j++) if (fri[j][2].split(' ')[0] === z) { i = j; break; }
    if (i < 0) for (j = 0; j < fri.length; j++) if (fri[j][2].indexOf(z) > -1) { i = j; break; }
    if (i < 0) for (j = 0; j < fri.length; j++) if (fri[j][2].indexOf('vand') < 0) { i = j; break; }
    if (i < 0) return;
    var p = fri.splice(i, 1)[0];
    ud.push([id, p[0], p[1], 0]);
  });
  return { baggrund: bg, dyr: ud };
};

// Replikker: tekst (til skaerm og nodstemme) og lydfil under 07_audio/
KD.REPLIK = {
  welcome: ['Hej! Velkommen til Kend maskinerne.', 'voice/system/welcome.mp3'],
  choose_category: ['Hvilke maskiner vil du finde?', 'voice/system/choose_category.mp3'],
  round_complete: ['Flot klaret! Vil du finde flere maskiner?', 'voice/system/round_complete.mp3'],
  learn: ['Tryk på en maskine.', 'voice/system/learn.mp3'],
  finale: ['Nu er alle maskinerne samlet. Kan du finde dem igen?', 'voice/system/finale.mp3'],
  wrong_01: ['Det var ikke helt rigtigt. Prøv igen.', 'voice/feedback/wrong_01.mp3'],
  wrong_02: ['Prøv at lytte en gang til.', 'voice/feedback/wrong_02.mp3'],
  hint: ['Kan du se maskinen her?', 'voice/feedback/hint.mp3'],
  choose_level: ['Hvor svært skal det være? Vælg et niveau.', 'voice/system/choose_level.mp3'],
  level_done: ['Flot! Du har klaret niveauet og fået en stjerne.', 'voice/system/level_done.mp3'],
  locked: ['Den åbner, når du har klaret niveauet før.', 'voice/system/locked.mp3'],
  try_language: ['Du er rigtig god! Vil du prøve at lære maskinernes navne på engelsk eller tysk?', 'voice/system/try_language.mp3'],
  todays_animal: ['Dagens maskine.', 'voice/system/todays_machine.mp3'],
  did_you_know: ['Vidste du det?', 'voice/system/did_you_know.mp3']
};

KD.SPROG = 'da';
KD.SPROGLISTE = [
  { id: 'da', navn: 'Dansk', lang: 'da-DK', stemme: 'Isabella', under: 'Maskiner og køretøjer' },
  { id: 'en', navn: 'English', lang: 'en-GB', stemme: 'Jane', under: 'Machines and vehicles' },
  { id: 'de', navn: 'Deutsch', lang: 'de-DE', stemme: 'Irene', under: 'Maschinen und Fahrzeuge' }
];
KD.sprog = function () { for (var i = 0; i < KD.SPROGLISTE.length; i++) if (KD.SPROGLISTE[i].id === KD.SPROG) return KD.SPROGLISTE[i]; return KD.SPROGLISTE[0]; };
KD.DISKNAVN = { en: {}, de: {} };
KD.KAT.forEach(function (k) { KD.DISKNAVN.en[k[0]] = k[2]; KD.DISKNAVN.de[k[0]] = k[3]; });
KD.REPLIK_SPROG = {
  en: {
    welcome: 'Hello! Let\\'s get to know the machines.', choose_category: 'Which machines do you want to find?',
    round_complete: 'Well done! Do you want to find more machines?', learn: 'Tap a machine.',
    finale: 'Now all the machines are together. Can you find them again?',
    wrong_01: 'That\\'s not quite right. Try again.', wrong_02: 'Try listening one more time.', hint: 'Can you see the machine here?',
    choose_level: 'How hard should it be? Choose a level.', level_done: 'Well done! You finished the level and got a star.',
    locked: 'This one opens when you finish the level before.',
    try_language: 'You\\'re really good! Would you like to try the names in Danish or German?',
    todays_animal: 'Machine of the day.', did_you_know: 'Did you know?'
  },
  de: {
    welcome: 'Hallo! Komm, wir lernen die Maschinen kennen.', choose_category: 'Welche Maschinen möchtest du finden?',
    round_complete: 'Super gemacht! Möchtest du noch mehr Maschinen finden?', learn: 'Tippe auf eine Maschine.',
    finale: 'Jetzt sind alle Maschinen zusammen. Findest du sie wieder?',
    wrong_01: 'Das war nicht ganz richtig. Versuch es noch einmal.', wrong_02: 'Hör noch einmal genau hin.', hint: 'Siehst du die Maschine hier?',
    choose_level: 'Wie schwer soll es sein? Wähle eine Stufe.', level_done: 'Super! Du hast die Stufe geschafft und einen Stern bekommen.',
    locked: 'Die geht auf, wenn du die Stufe davor geschafft hast.',
    try_language: 'Du bist richtig gut! Möchtest du die Namen auf Dänisch oder Englisch ausprobieren?',
    todays_animal: 'Die Maschine des Tages.', did_you_know: 'Wusstest du das?'
  }
};
function kdPre() { return KD.SPROG === 'da' ? '' : KD.SPROG + '/'; }
KD.dnavn = function (d) { return KD.SPROG === 'en' ? d.en : KD.SPROG === 'de' ? d.de : d.navn; };
KD.replik = function (key) {
  var r = KD.REPLIK[key], t = KD.REPLIK_SPROG[KD.SPROG];
  return { tekst: t ? t[key] : r[0], klip: kdPre() + r[1] };
};
function kdSmaa(t) { return t.charAt(0).toLowerCase() + t.slice(1); }
KD.tavle = function (d) {
  if (KD.SPROG === 'en') return 'Find the ' + kdSmaa(d.en);
  if (KD.SPROG === 'de') return 'Finde ' + d.deAkk;
  return 'Find ' + d.bestemt;
};
KD.spoerg = function (d) { return { tekst: KD.tavle(d) + '.', klip: kdPre() + 'voice/questions/find_' + d.id + '.mp3' }; };
KD.rigtigt = function (d) {
  var t;
  if (KD.SPROG === 'en') t = 'Yes, that\\'s right! It\\'s ' + kdSmaa(d.enUbest) + '.';
  else if (KD.SPROG === 'de') t = 'Ja, richtig! Das ist ' + d.deUbest + '.';
  else t = 'Ja, det er rigtigt! Det er ' + d.ubestemt + '.';
  return { tekst: t, klip: kdPre() + 'voice/correct/correct_' + d.id + '.mp3' };
};
KD.navn = function (d) { return { tekst: KD.dnavn(d) + '.', klip: kdPre() + 'voice/names/' + d.id + '.mp3' }; };
KD.disknavnTekst = function (k) { var t = KD.DISKNAVN[KD.SPROG]; return t && t[k.id] ? t[k.id] : k.navn; };
KD.disknavn = function (k) { return { tekst: KD.disknavnTekst(k) + '.', klip: kdPre() + 'voice/categories/' + k.id + '.mp3' }; };

// Laer-bogen: et kort fakta pr. maskine (kun dansk i denne udgave; engelsk og tysk viser navnet).
KD.LEKS_FELTER = { da: ['Det laver den'], en: ['Name'], de: ['Name'] };
KD.leksTekst = function (id) {
  var d = KD.ARTER.filter(function (x) { return x.id === id; })[0];
  if (!d) return null;
  if (KD.SPROG !== 'da') return { linjer: [{ en: 'In Danish: ', de: 'Auf Dänisch: ' }[KD.SPROG] + d.navn], tekst: '', klip: '' };   // fakta paa engelsk og tysk er ikke skrevet endnu
  return { linjer: [d.fakta], tekst: d.fakta, klip: 'voice/lexicon/' + id + '.mp3' };
};
// Dagens maskine: skifter ved midnat. Teksten er faktaet.
KD.dagensDyr = function (dato) {
  var l = KD.DYR.filter(function (d) { return d.fakta; }); if (!l.length) return null;
  var t = dato || new Date(), n = Math.floor((t.getTime() - t.getTimezoneOffset() * 60000) / 86400000);
  return l[n % l.length].id;
};
KD.dagensTekst = function (id) { var d = KD.ARTER.filter(function (x) { return x.id === id; })[0]; return d && KD.SPROG === 'da' ? { tekst: d.fakta, klip: 'voice/lexicon/' + id + '.mp3' } : null; };
KD.fakta = function () { return null; };
''')
open('/home/claude/pixellearning/kendmaskinerne/src/data.js','w').write('\n'.join(o))
