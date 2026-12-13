/* Kløvergården-dybde 0.2c: flere Vidste du-kort og flere typer (Kaspers ønske 4/12).
 * Typer: tre billeder (som før), fire billeder, find den der ikke passer, og ja eller nej (flueben eller kryds).
 * trigger 'tid': kortet kommer af sig selv, højst ét hvert 5. minut (gaard.js, drawKloevere).
 * Fakta er almen viden om gårddyr, afgrøder og natur, skrevet kort til børn på 5 til 8 år.
 */
(function () {
  'use strict';
  var KG = window.KG = window.KG || {};
  function art(name, params) { return { name: name, params: params || {} }; }
  var JA = { t: 'Ja', art: art('icon', { kind: 'check' }) }, NEJ = { t: 'Nej', art: art('icon', { kind: 'close' }) };
  function janej(id, q, sand, fakta, kilde) {
    return { id: id, trigger: 'tid', type: 'janej', q: q + ' Passer det?', say: q + ' Passer det? Ja eller nej?', svar: [JA, NEJ], rigtig: sand ? 0 : 1, fakta: fakta, kilde: kilde, blade: 2 };
  }
  var ko = art('cow'), hoene = art('hen', { col: 'brun' }), gris = art('gris'), faar = art('faar'), and = art('duck'),
    bi = art('bee'), mariehoene = art('ladybug'), sommerfugl = art('butterfly'), orm = art('item', { kind: 'regnorm' }),
    vare = function (k) { return art('item', { kind: k }); };

  var kat = art('kat'), hund = art('hund'), raev = art('raev');
  var NYE = [
    /* v0.29: katten, hunden og ræven (Kaspers ønske 12/12) */
    janej('bier_honning', 'Bierne laver honning af nektar fra blomsterne.', true, 'Bierne suger nektar fra blomsterne og laver den om til honning i bistadet. Biavleren har en dragt på, så bierne ikke stikker.', ''),
    janej('kat_rotter', 'Katte på en gård fanger mus og rotter.', true, 'Gårdkatte holder mus og rotter nede, især i laden og foderrummet.', ''),
    janej('raev_middag', 'Ræven går mest på jagt midt på dagen.', false, 'Ræven jager mest i skumringen og om natten. Den tager gerne høns og ænder, hvis den kan komme til dem.', ''),
    { id: 'vagt_raev', trigger: 'tid', type: 'fire', q: 'Hvem kan holde vagt, når ræven kommer?', say: 'Hvem kan holde vagt, når ræven kommer?',
      svar: [{ t: 'Kat', art: kat }, { t: 'Høne', art: hoene }, { t: 'Hund', art: hund }, { t: 'Ræv', art: raev }], rigtig: 2,
      fakta: 'En gårdhund kan holde vagt. Den gør, når ræven kommer, og så holder ræven sig væk fra hønsene.', kilde: '', blade: 3 },
    /* ja eller nej */
    janej('drov', 'Koen tygger sin mad to gange.', true, 'Koen sluger græsset, sender det op igen og tygger en gang til. Det hedder at tygge drøv.', 'lex.dk'),
    janej('aeg_hane', 'En høne kan lægge æg, selv om der ingen hane er.', true, 'Hønen lægger æg uden hane. Men så kommer der ingen kyllinger ud af æggene.', 'lex.dk'),
    janej('orm_oejne', 'Regnormen har øjne.', false, 'Regnormen har ingen øjne. Den mærker lyset med huden.', 'lex.dk'),
    janej('gulerod_trae', 'Gulerødder vokser på træer.', false, 'Guleroden er en rod. Den vokser nede i jorden.', 'lex.dk'),
    janej('kartoffel_jord', 'Kartofler vokser nede i jorden.', true, 'Kartoflerne vokser under jorden. Bonden graver dem op, når toppen er visnet.', 'lex.dk'),
    janej('mariehoene_lus', 'Mariehønen spiser bladlus.', true, 'Mariehønen og dens larver spiser bladlus. Det hjælper planterne.', 'lex.dk'),
    janej('gris_sved', 'Grisen sveder, når den har det varmt.', false, 'Grisen kan næsten ikke svede. Derfor ruller den sig i mudder for at blive kølet af.', 'lex.dk'),
    janej('aeble_efteraar', 'Æbletræet blomstrer om efteråret.', false, 'Æbletræet blomstrer om foråret. Æblerne bliver modne sidst på sommeren og om efteråret.', 'lex.dk'),
    janej('and_fjer', 'Anden har vandtætte fjer.', true, 'Anden smører fjerene med fedt fra en kirtel ved halen. Så preller vandet af.', 'lex.dk'),
    janej('sommerfugl_larve', 'En sommerfugl starter livet som en larve.', true, 'Først et æg, så en larve, så en puppe. Til sidst kommer sommerfuglen ud.', 'lex.dk'),
    janej('aeg_hvide', 'Hønseæg er altid hvide.', false, 'Hønseæg kan være hvide eller brune. Det kommer an på, hvilken slags høne det er.', 'lex.dk'),
    janej('faar_uld', 'Fårets uld bliver ved med at vokse.', true, 'Ulden vokser hele tiden. Derfor bliver fårene klippet, typisk en gang om året.', 'lex.dk'),
    janej('bi_honning', 'Bierne laver honning af blomsternes saft.', true, 'Bierne suger nektar fra blomsterne og laver den om til honning i bistadet.', 'lex.dk'),

    /* tre billeder */
    { id: 'uld', trigger: 'tid', q: 'Hvem giver os uld?', say: 'Hvem giver os uld? Fåret, koen eller hønen?',
      svar: [{ t: 'Fåret', art: faar }, { t: 'Koen', art: ko }, { t: 'Hønen', art: hoene }], rigtig: 0,
      fakta: 'Ulden kommer fra fåret. Den bliver til garn og varme trøjer.', kilde: 'lex.dk', blade: 3 },
    { id: 'maelk', trigger: 'tid', q: 'Hvem giver os mælk?', say: 'Hvem giver os mælk? Hønen, koen eller bien?',
      svar: [{ t: 'Hønen', art: hoene }, { t: 'Koen', art: ko }, { t: 'Bien', art: bi }], rigtig: 1,
      fakta: 'Koen giver mælk, når den har fået en kalv. Af mælken laver man smør og ost.', kilde: 'lex.dk', blade: 3 },
    { id: 'mel', trigger: 'tid', q: 'Hvad bliver mel lavet af?', say: 'Hvad bliver mel lavet af? Korn, æbler eller kartofler?',
      svar: [{ t: 'Korn', art: vare('korn') }, { t: 'Æbler', art: vare('aeble') }, { t: 'Kartofler', art: vare('kartoffel') }], rigtig: 0,
      fakta: 'Mel er malet korn, som hvede eller spelt. Af mel bager man brød.', kilde: 'lex.dk', blade: 3 },
    { id: 'most', trigger: 'tid', q: 'Hvad laver man most af?', say: 'Hvad laver man most af? Kål, æbler eller løg?',
      svar: [{ t: 'Kål', art: vare('kaal') }, { t: 'Æbler', art: vare('aeble') }, { t: 'Løg', art: vare('loeg') }], rigtig: 1,
      fakta: 'Most er presset saft af frugt. Her på gården laver vi most af æbler.', kilde: 'lex.dk', blade: 3 },
    { id: 'ost', trigger: 'tid', q: 'Hvad laver man ost af?', say: 'Hvad laver man ost af? Æg, honning eller mælk?',
      svar: [{ t: 'Æg', art: vare('aeg') }, { t: 'Honning', art: vare('honning') }, { t: 'Mælk', art: vare('maelk') }], rigtig: 2,
      fakta: 'Ost bliver lavet af mælk. Mælken bliver tyk, og så bliver den presset og lagret.', kilde: 'lex.dk', blade: 3 },
    { id: 'bi_mad', trigger: 'tid', q: 'Hvor finder bien sin mad?', say: 'Hvor finder bien sin mad? I blomsterne, i sneen eller i svampene?',
      svar: [{ t: 'Blomster', art: art('crop', { crop: 'blomst', stage: 3, seed: 2 }) }, { t: 'Sne', art: art('snowman') }, { t: 'Svampe', art: art('mushroom') }], rigtig: 0,
      fakta: 'Bien henter nektar og blomsterstøv i blomsterne. Derfor er mange blomster godt for bierne.', kilde: 'lex.dk', blade: 3 },
    { id: 'hotel_gaest', trigger: 'tid', q: 'Hvem bor i insekthotellet?', say: 'Hvem bor i insekthotellet? Små insekter, køer eller grise?',
      svar: [{ t: 'Små insekter', art: mariehoene }, { t: 'Køer', art: ko }, { t: 'Grise', art: gris }], rigtig: 0,
      fakta: 'Insekthotellet giver små insekter som mariehøns og vilde bier et sted at bo.', kilde: 'Naturstyrelsen', blade: 3 },
    { id: 'moden', trigger: 'tid', q: 'Hvilket korn er klar til høst?', say: 'Hvilket korn er klar til høst? Det lille, det grønne eller det gule?',
      svar: [{ t: 'Lille', art: art('crop', { crop: 'korn', stage: 1, seed: 1 }) }, { t: 'Grønt', art: art('crop', { crop: 'korn', stage: 2, seed: 2 }) }, { t: 'Gult', art: art('crop', { crop: 'korn', stage: 3, seed: 3 }) }], rigtig: 2,
      fakta: 'Kornet er klar til høst, når det er gult og tørt.', kilde: 'lex.dk', blade: 3 },
    { id: 'hoens_mad', trigger: 'tid', q: 'Hvad spiser høns gerne?', say: 'Hvad spiser høns gerne? Korn, mønter eller snemænd?',
      svar: [{ t: 'Korn', art: vare('korn') }, { t: 'Mønter', art: art('item', { kind: 'coin' }) }, { t: 'Snemænd', art: art('snowman') }], rigtig: 0,
      fakta: 'Høns spiser korn, frø, græs og små kryb, de finder i jorden.', kilde: 'lex.dk', blade: 3 },
    { id: 'kompost_god', trigger: 'tid', q: 'Hvad er godt for jorden?', say: 'Hvad er godt for jorden? Kompost, mønter eller snemænd?',
      svar: [{ t: 'Kompost', art: art('compost') }, { t: 'Mønter', art: art('item', { kind: 'coin' }) }, { t: 'Snemænd', art: art('snowman') }], rigtig: 0,
      fakta: 'Kompost er rådne planterester. Det giver næring til jorden og mad til regnormene.', kilde: 'lex.dk', blade: 3 },

    /* fire billeder */
    { id: 'ikke_dyr', trigger: 'tid', type: 'udenfor', q: 'Find den, der ikke er et dyr.', say: 'Find den, der ikke er et dyr.',
      svar: [{ t: 'Ko', art: ko }, { t: 'Gris', art: gris }, { t: 'Kartoffel', art: vare('kartoffel') }, { t: 'Får', art: faar }], rigtig: 2,
      fakta: 'Kartoflen er en plante. Koen, grisen og fåret er dyr.', kilde: 'lex.dk', blade: 3 },
    { id: 'paa_trae', trigger: 'tid', type: 'fire', q: 'Hvad vokser på et træ?', say: 'Hvad vokser på et træ?',
      svar: [{ t: 'Gulerod', art: vare('gulerod') }, { t: 'Æble', art: vare('aeble') }, { t: 'Kartoffel', art: vare('kartoffel') }, { t: 'Løg', art: vare('loeg') }], rigtig: 1,
      fakta: 'Æbler vokser på æbletræer. Gulerødder, kartofler og løg vokser i jorden.', kilde: 'lex.dk', blade: 3 },
    { id: 'ikke_insekt', trigger: 'tid', type: 'udenfor', q: 'Find den, der ikke er et insekt.', say: 'Find den, der ikke er et insekt.',
      svar: [{ t: 'Bi', art: bi }, { t: 'Mariehøne', art: mariehoene }, { t: 'Regnorm', art: orm }, { t: 'Sommerfugl', art: sommerfugl }], rigtig: 2,
      fakta: 'Regnormen er ikke et insekt. Insekter har seks ben, og regnormen har slet ingen ben.', kilde: 'lex.dk', blade: 3 },
    { id: 'muh', trigger: 'tid', type: 'fire', q: 'Hvem siger muh?', say: 'Hvem siger muh?',
      svar: [{ t: 'Gris', art: gris }, { t: 'And', art: and }, { t: 'Får', art: faar }, { t: 'Ko', art: ko }], rigtig: 3,
      fakta: 'Koen siger muh. Grisen siger øf, anden siger rap, og fåret siger mæh.', kilde: '', blade: 2 },
    { id: 'aeg_hvem', trigger: 'tid', type: 'fire', q: 'Hvem lægger æg?', say: 'Hvem lægger æg?',
      svar: [{ t: 'Ko', art: ko }, { t: 'Høne', art: hoene }, { t: 'Gris', art: gris }, { t: 'Får', art: faar }], rigtig: 1,
      fakta: 'Hønen lægger æg. Køer, grise og får føder levende unger.', kilde: 'lex.dk', blade: 3 },
    { id: 'ikke_baer', trigger: 'tid', type: 'udenfor', q: 'Find den, der ikke er et bær.', say: 'Find den, der ikke er et bær.',
      svar: [{ t: 'Ribs', art: vare('ribs') }, { t: 'Kål', art: vare('kaal') }, { t: 'Solbær', art: vare('solbaer') }, { t: 'Hindbær', art: vare('hindbaer') }], rigtig: 1,
      fakta: 'Kålen er en grøntsag. Ribs, solbær og hindbær vokser på buske i frugthaven.', kilde: 'lex.dk', blade: 3 }
  ];
  if (Array.isArray(KG.CARDS)) NYE.forEach(function (c) { if (!KG.CARDS.some(function (x) { return x.id === c.id; })) KG.CARDS.push(c); });
})();
