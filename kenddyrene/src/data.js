// Kend Dyrene: indhold. En ny art kraever to billeder og en post her. Motoren skal ikke aendres.
// Levesteder og latinske navne er IKKE fagligt gennemgaaet endnu (zoologi: false).
// Fra v0.4: KD.ARTER er hele artsregisteret (ogsaa planlagte arter). KD.DYR er de arter, spillet bruger:
// en art er med, naar begge dens billeder staar i assets/grafik.js (laves af tools/grafik.py ud fra manifest.json).
// En ny grafikbatch: kopier filerne ind med tools/grafik.py, og arten kommer selv med. Motoren skal ikke aendres.
window.KD = window.KD || {};

KD.ASSETS = 'assets/';
KD.LYDMAPPE = 'assets/07_audio/';

// id, navn, bestemt form, ubestemt form, latinsk navn, mappe under 02_animals, (ubrugt), levesteder
// Fra v0.7 bestemmes disketterne af KD.NIVEAUER (tre niveauer pr. diskette). Feltet med disketter i raekkerne bruges ikke laengere.
// Stoerrelse i scenerne. Smaa dyr er forstoerret, saa en boernefinger kan ramme dem.
var KD_STR = {
  krondyr: 'kaempe', skovmus: 'lille', odder: 'stor', knopsvane: 'stor', fiskehejre: 'stor', gedde: 'stor',
  isfugl: 'lille', korsedderkop: 'mini', groen_loevgraeshoppe: 'mini', regnorm: 'mini', lille_vandsalamander: 'mellem',
  raadyr: 'stor', raev: 'stor', graevling: 'stor', spaettet_sael: 'stor', fasan: 'stor',
  solsort: 'lille', roedhals: 'lille', musvit: 'lille', blaamejse: 'lille', graaspurv: 'lille', stor_flagspaette: 'lille', butsnudet_froe: 'lille',
  syvplettet_mariehoene: 'mini', honningbi: 'mini', stenhumle: 'mini', dagpaafugleoeje: 'mini', vinbjergsnegl: 'mini',
  // v0.7
  ko: 'kaempe', hest: 'kaempe', aesel: 'stor', kalv: 'stor', gris: 'stor', faar: 'stor', ged: 'stor', lam: 'mellem',
  hoene: 'mellem', hane: 'mellem', kylling: 'lille', and: 'mellem', gaas: 'stor', kalkun: 'stor', kanin: 'lille',
  torsk: 'stor', laks: 'stor', aal: 'stor', makrel: 'mellem', sild: 'mellem', hornfisk: 'stor', roedspaette: 'mellem',
  strandkrabbe: 'lille', hummer: 'mellem', blaamusling: 'mini', soestjerne: 'lille', oeregople: 'mellem', marsvin: 'kaempe', soelvmaage: 'stor',
  havoern: 'kaempe', kongeoern: 'kaempe', stor_hornugle: 'stor', fiskeoern: 'stor', roed_glente: 'stor', musvaage: 'stor', duehoeg: 'stor', roerhoeg: 'stor',
  vandrefalk: 'mellem', natugle: 'mellem', sloerugle: 'mellem', skovhornugle: 'mellem', taarnfalk: 'mellem', spurvehoeg: 'mellem', laerkefalk: 'mellem',
  aborre: 'mellem', skrubtudse: 'lille', stor_kejserguldsmed: 'mini', gul_vandkalv: 'mini', toppet_lappedykker: 'mellem',
  sanglaerke: 'lille', vibe: 'mellem', agerhoene: 'mellem', hvid_stork: 'kaempe', graagaas: 'stor',
  staer: 'lille', bogfinke: 'lille', groenirisk: 'lille', gaerdesmutte: 'lille', landsvale: 'lille', skovskade: 'mellem',
  sankthansorm: 'mini', ligustersvaermer: 'mini', vildkanin: 'mellem', daadyr: 'kaempe', dvaergflagermus: 'lille', husmaar: 'mellem',
  laekat: 'lille', hasselmus: 'lille', citronsommerfugl: 'mini', roed_skovmyre: 'mini', baenkebider: 'mini', gedehams: 'mini',
  stor_kaalsommerfugl: 'mini', oldenborre: 'mini', oerentvist: 'mini',
  // 5/12
  tyrkerdue: 'mellem', skarv: 'stor', haettemaage: 'mellem', svartbag: 'stor', graakrage: 'mellem', allike: 'mellem',
  // 5/12: invasive arter
  graat_egern: 'mellem', mink: 'mellem', maarhund: 'stor', vaskebjoern: 'stor', draebersnegl: 'mini', harlekinmariehoene: 'mini',
  signalkrebs: 'lille', nilgaas: 'stor', canadagaas: 'stor', bisamrotte: 'mellem', sortmundet_kutling: 'lille', stillehavsoesters: 'lille',
  kinesisk_uldhaandskrabbe: 'lille', amerikansk_ribbegople: 'lille', asiatisk_gedehams: 'mini',
  // 5/12 aften
  skrubbe: 'mellem', pighvar: 'stor', tunge: 'mellem', ising: 'mellem', kuller: 'stor', sej: 'stor', fjaesing: 'mellem', roed_brandmand: 'stor', hestereje: 'lille', taskekrabbe: 'mellem', eremitkrebs: 'lille', ulk: 'mellem', trepigget_hundestejle: 'lille', dompap: 'lille', skovspurv: 'lille', jernspurv: 'lille', spaetmejse: 'lille', gulspurv: 'lille', ulv: 'kaempe', baever: 'stor', brun_rotte: 'lille', skovflaat: 'mini'
};

// Hvor dyret hoerer hjemme i en scene: jord (staar paa jorden), gren (sidder hoejt), luft (flyver), vand (under vandet).
var KD_ZONE = {
  ringdue: 'gren', musvit: 'gren', blaamejse: 'gren', stor_flagspaette: 'gren', roedhals: 'gren', graaspurv: 'gren', husskade: 'gren',
  staer: 'gren', bogfinke: 'gren', groenirisk: 'gren', gaerdesmutte: 'gren', landsvale: 'gren', skovskade: 'gren', egern: 'gren', isfugl: 'gren',
  musvaage: 'gren', taarnfalk: 'gren', havoern: 'gren', natugle: 'gren', kongeoern: 'gren', spurvehoeg: 'gren', roed_glente: 'gren', sloerugle: 'gren',
  fiskeoern: 'gren', vandrefalk: 'gren', duehoeg: 'gren', roerhoeg: 'gren', skovhornugle: 'gren', stor_hornugle: 'gren', laerkefalk: 'gren',
  dvaergflagermus: 'luft', dagpaafugleoeje: 'luft', honningbi: 'luft', stenhumle: 'luft', citronsommerfugl: 'luft', stor_kaalsommerfugl: 'luft',
  gedehams: 'luft', ligustersvaermer: 'luft', stor_kejserguldsmed: 'luft', korsedderkop: 'luft', sankthansorm: 'jord',
  gedde: 'vand', aborre: 'vand', gul_vandkalv: 'vand', lille_vandsalamander: 'vand', torsk: 'vand', laks: 'vand', sild: 'vand', makrel: 'vand',
  aal: 'vand', hornfisk: 'vand', roedspaette: 'vand', strandkrabbe: 'vand', hummer: 'vand', blaamusling: 'vand', soestjerne: 'vand',
  oeregople: 'vand', marsvin: 'vand', soelvmaage: 'gren', hasselmus: 'gren', husmaar: 'jord',
  tyrkerdue: 'gren', skarv: 'gren', haettemaage: 'gren', svartbag: 'gren', graakrage: 'jord', allike: 'jord',
  graat_egern: 'gren', signalkrebs: 'vand', sortmundet_kutling: 'vand', stillehavsoesters: 'vand', kinesisk_uldhaandskrabbe: 'vand',
  amerikansk_ribbegople: 'vand', asiatisk_gedehams: 'luft',
  skrubbe: 'vand', pighvar: 'vand', tunge: 'vand', ising: 'vand', kuller: 'vand', sej: 'vand', fjaesing: 'vand', roed_brandmand: 'vand', hestereje: 'vand', taskekrabbe: 'vand', eremitkrebs: 'vand', ulk: 'vand', trepigget_hundestejle: 'vand', dompap: 'gren', skovspurv: 'gren', jernspurv: 'gren', spaetmejse: 'gren', gulspurv: 'gren'
};

// Arter med en kendt fejl i den gamle tegning: med igen, naar en ny produktionskandidat er leveret.
var KD_NYE = ['krondyr', 'skovmus', 'odder', 'knopsvane', 'blishoene', 'fiskehejre', 'isfugl', 'korsedderkop', 'groen_loevgraeshoppe', 'regnorm', 'lille_vandsalamander', 'gedde'];
var KD_AFVENTER = {};
// Holdt ude af spillet uanset tegningens kvalitet, til Kasper har godkendt en ny tegning. Fjern linjen, naar den nye tegning er bygget ind.
var KD_HOLDT = { krondyr: '4/12: geviret er for meget (for mange ender, ingen tydelig krone). Afventer faktatjek og ny tegning',
  kalkun: '5/12: Kasper: ikke et typisk dansk bondegaardsdyr', aesel: '5/12: Kasper: ikke et typisk dansk bondegaardsdyr' };

KD.ARTER = [
  ['fasan', 'Fasan', 'fasanen', 'en fasan', 'Phasianus colchicus', 'birds', 0, ['marken', 'blomsterengen']],
  ['ringdue', 'Ringdue', 'ringduen', 'en ringdue', 'Columba palumbus', 'birds', 0, ['boegeskoven', 'haven', 'marken']],
  ['solsort', 'Solsort', 'solsorten', 'en solsort', 'Turdus merula', 'birds', 0, ['haven', 'boegeskoven']],
  ['roedhals', 'Rødhals', 'rødhalsen', 'en rødhals', 'Erithacus rubecula', 'birds', 0, ['haven', 'boegeskoven']],
  ['musvit', 'Musvit', 'musvitten', 'en musvit', 'Parus major', 'birds', 0, ['haven', 'boegeskoven']],
  ['blaamejse', 'Blåmejse', 'blåmejsen', 'en blåmejse', 'Cyanistes caeruleus', 'birds', 0, ['haven', 'boegeskoven']],
  ['graaspurv', 'Gråspurv', 'gråspurven', 'en gråspurv', 'Passer domesticus', 'birds', 0, ['haven', 'marken', 'bondegaarden']],
  ['stor_flagspaette', 'Stor flagspætte', 'den store flagspætte', 'en stor flagspætte', 'Dendrocopos major', 'birds', 0, ['boegeskoven']],
  ['graaand', 'Gråand', 'gråanden', 'en gråand', 'Anas platyrhynchos', 'birds', 0, ['soeen']],
  ['husskade', 'Husskade', 'husskaden', 'en husskade', 'Pica pica', 'birds', 0, ['haven', 'marken']],
  ['raadyr', 'Rådyr', 'rådyret', 'et rådyr', 'Capreolus capreolus', 'mammals', 0, ['boegeskoven', 'marken', 'blomsterengen']],
  ['raev', 'Ræv', 'ræven', 'en ræv', 'Vulpes vulpes', 'mammals', 0, ['boegeskoven', 'marken', 'natten']],
  ['hare', 'Hare', 'haren', 'en hare', 'Lepus europaeus', 'mammals', 0, ['marken', 'blomsterengen']],
  ['egern', 'Egern', 'egernet', 'et egern', 'Sciurus vulgaris', 'mammals', 0, ['boegeskoven', 'haven']],
  ['pindsvin', 'Pindsvin', 'pindsvinet', 'et pindsvin', 'Erinaceus europaeus', 'mammals', 0, ['haven', 'boegeskoven', 'natten']],
  ['graevling', 'Grævling', 'grævlingen', 'en grævling', 'Meles meles', 'mammals', 0, ['boegeskoven', 'natten']],
  ['muldvarp', 'Muldvarp', 'muldvarpen', 'en muldvarp', 'Talpa europaea', 'mammals', 0, ['haven', 'marken']],
  ['spaettet_sael', 'Spættet sæl', 'den spættede sæl', 'en spættet sæl', 'Phoca vitulina', 'mammals', 0, ['havet']],
  ['syvplettet_mariehoene', 'Syvplettet mariehøne', 'den syvplettede mariehøne', 'en syvplettet mariehøne', 'Coccinella septempunctata', 'insects', 0, ['haven', 'blomsterengen']],
  ['honningbi', 'Honningbi', 'honningbien', 'en honningbi', 'Apis mellifera', 'insects', 0, ['blomsterengen', 'haven']],
  ['stenhumle', 'Stenhumle', 'stenhumlen', 'en stenhumle', 'Bombus lapidarius', 'insects', 0, ['blomsterengen', 'haven']],
  ['dagpaafugleoeje', 'Dagpåfugleøje', 'dagpåfugleøjet', 'et dagpåfugleøje', 'Aglais io', 'insects', 0, ['haven', 'blomsterengen']],
  ['vinbjergsnegl', 'Vinbjergsnegl', 'vinbjergsneglen', 'en vinbjergsnegl', 'Helix pomatia', 'insects', 0, ['haven', 'boegeskoven', 'natten']],
  ['butsnudet_froe', 'Butsnudet frø', 'den butsnudede frø', 'en butsnudet frø', 'Rana temporaria', 'amphibians_reptiles', 0, ['soeen', 'haven']],
  ['snog', 'Snog', 'snogen', 'en snog', 'Natrix natrix', 'amphibians_reptiles', 0, ['soeen']],
  ['krondyr', 'Krondyr', 'krondyret', 'et krondyr', 'Cervus elaphus', 'mammals', 0, ['boegeskoven']],
  ['skovmus', 'Skovmus', 'skovmusen', 'en skovmus', 'Apodemus sylvaticus', 'mammals', 0, ['boegeskoven', 'haven', 'natten']],
  ['odder', 'Odder', 'odderen', 'en odder', 'Lutra lutra', 'mammals', 0, ['soeen']],
  ['knopsvane', 'Knopsvane', 'knopsvanen', 'en knopsvane', 'Cygnus olor', 'birds', 0, ['soeen']],
  ['blishoene', 'Blishøne', 'blishønen', 'en blishøne', 'Fulica atra', 'birds', 0, ['soeen']],
  ['fiskehejre', 'Fiskehejre', 'fiskehejren', 'en fiskehejre', 'Ardea cinerea', 'birds', 0, ['soeen']],
  ['isfugl', 'Isfugl', 'isfuglen', 'en isfugl', 'Alcedo atthis', 'birds', 0, ['soeen']],
  ['korsedderkop', 'Korsedderkop', 'korsedderkoppen', 'en korsedderkop', 'Araneus diadematus', 'insects', 0, ['haven', 'blomsterengen']],
  ['groen_loevgraeshoppe', 'Grøn løvgræshoppe', 'den grønne løvgræshoppe', 'en grøn løvgræshoppe', 'Tettigonia viridissima', 'insects', 0, ['blomsterengen', 'haven']],
  ['regnorm', 'Regnorm', 'regnormen', 'en regnorm', 'Lumbricus terrestris', 'insects', 0, ['haven', 'blomsterengen', 'natten']],
  ['lille_vandsalamander', 'Lille vandsalamander', 'den lille vandsalamander', 'en lille vandsalamander', 'Lissotriton vulgaris', 'amphibians_reptiles', 0, ['soeen']],
  ['gedde', 'Gedde', 'gedden', 'en gedde', 'Esox lucius', 'fish', 0, ['soeen']],
  // ---------- v0.7: nye arter (grafik bestilt hos ChatGPT 4/12 om aftenen) ----------
  // Bondegaarden
  ['ko', 'Ko', 'koen', 'en ko', 'Bos taurus', 'farm', 0, ['bondegaarden', 'marken']],
  ['gris', 'Gris', 'grisen', 'en gris', 'Sus domesticus', 'farm', 0, ['bondegaarden']],
  ['hoene', 'Høne', 'hønen', 'en høne', 'Gallus gallus domesticus', 'farm', 0, ['bondegaarden']],
  ['hest', 'Hest', 'hesten', 'en hest', 'Equus caballus', 'farm', 0, ['bondegaarden', 'marken']],
  ['faar', 'Får', 'fåret', 'et får', 'Ovis aries', 'farm', 0, ['bondegaarden', 'marken']],
  ['ged', 'Ged', 'geden', 'en ged', 'Capra hircus', 'farm', 0, ['bondegaarden']],
  ['kylling', 'Kylling', 'kyllingen', 'en kylling', 'Gallus gallus domesticus', 'farm', 0, ['bondegaarden']],
  ['and', 'And', 'anden', 'en and', 'Anas platyrhynchos domesticus', 'farm', 0, ['bondegaarden']],
  ['hane', 'Hane', 'hanen', 'en hane', 'Gallus gallus domesticus', 'farm', 0, ['bondegaarden']],
  ['lam', 'Lam', 'lammet', 'et lam', 'Ovis aries', 'farm', 0, ['bondegaarden', 'marken']],
  ['kalv', 'Kalv', 'kalven', 'en kalv', 'Bos taurus', 'farm', 0, ['bondegaarden']],
  ['gaas', 'Gås', 'gåsen', 'en gås', 'Anser anser domesticus', 'farm', 0, ['bondegaarden']],
  ['kalkun', 'Kalkun', 'kalkunen', 'en kalkun', 'Meleagris gallopavo', 'farm', 0, ['bondegaarden']],
  ['aesel', 'Æsel', 'æslet', 'et æsel', 'Equus asinus', 'farm', 0, ['bondegaarden']],
  ['kanin', 'Kanin', 'kaninen', 'en kanin', 'Oryctolagus cuniculus', 'farm', 0, ['bondegaarden']],
  // Havet
  ['torsk', 'Torsk', 'torsken', 'en torsk', 'Gadus morhua', 'sea', 0, ['havet']],
  ['strandkrabbe', 'Strandkrabbe', 'strandkrabben', 'en strandkrabbe', 'Carcinus maenas', 'sea', 0, ['havet']],
  ['soelvmaage', 'Sølvmåge', 'sølvmågen', 'en sølvmåge', 'Larus argentatus', 'birds', 0, ['havet']],
  ['laks', 'Laks', 'laksen', 'en laks', 'Salmo salar', 'sea', 0, ['havet']],
  ['sild', 'Sild', 'silden', 'en sild', 'Clupea harengus', 'sea', 0, ['havet']],
  ['roedspaette', 'Rødspætte', 'rødspætten', 'en rødspætte', 'Pleuronectes platessa', 'sea', 0, ['havet']],
  ['blaamusling', 'Blåmusling', 'blåmuslingen', 'en blåmusling', 'Mytilus edulis', 'sea', 0, ['havet']],
  ['soestjerne', 'Søstjerne', 'søstjernen', 'en søstjerne', 'Asterias rubens', 'sea', 0, ['havet']],
  ['aal', 'Ål', 'ålen', 'en ål', 'Anguilla anguilla', 'sea', 0, ['havet']],
  ['makrel', 'Makrel', 'makrellen', 'en makrel', 'Scomber scombrus', 'sea', 0, ['havet']],
  ['hornfisk', 'Hornfisk', 'hornfisken', 'en hornfisk', 'Belone belone', 'sea', 0, ['havet']],
  ['hummer', 'Hummer', 'hummeren', 'en hummer', 'Homarus gammarus', 'sea', 0, ['havet']],
  ['oeregople', 'Øregople', 'øregoplen', 'en øregople', 'Aurelia aurita', 'sea', 0, ['havet']],
  ['marsvin', 'Marsvin', 'marsvinet', 'et marsvin', 'Phocoena phocoena', 'sea', 0, ['havet']],
  // Rovfugle og ugler
  ['musvaage', 'Musvåge', 'musvågen', 'en musvåge', 'Buteo buteo', 'birds', 0, ['skovbrynet', 'marken']],
  ['taarnfalk', 'Tårnfalk', 'tårnfalken', 'en tårnfalk', 'Falco tinnunculus', 'birds', 0, ['skovbrynet', 'marken']],
  ['havoern', 'Havørn', 'havørnen', 'en havørn', 'Haliaeetus albicilla', 'birds', 0, ['skovbrynet']],
  ['natugle', 'Natugle', 'natuglen', 'en natugle', 'Strix aluco', 'birds', 0, ['skovbrynet', 'natten']],
  ['kongeoern', 'Kongeørn', 'kongeørnen', 'en kongeørn', 'Aquila chrysaetos', 'birds', 0, ['skovbrynet']],
  ['spurvehoeg', 'Spurvehøg', 'spurvehøgen', 'en spurvehøg', 'Accipiter nisus', 'birds', 0, ['skovbrynet']],
  ['roed_glente', 'Rød glente', 'den røde glente', 'en rød glente', 'Milvus milvus', 'birds', 0, ['skovbrynet']],
  ['sloerugle', 'Slørugle', 'sløruglen', 'en slørugle', 'Tyto alba', 'birds', 0, ['skovbrynet', 'natten']],
  ['fiskeoern', 'Fiskeørn', 'fiskeørnen', 'en fiskeørn', 'Pandion haliaetus', 'birds', 0, ['skovbrynet']],
  ['vandrefalk', 'Vandrefalk', 'vandrefalken', 'en vandrefalk', 'Falco peregrinus', 'birds', 0, ['skovbrynet']],
  ['duehoeg', 'Duehøg', 'duehøgen', 'en duehøg', 'Accipiter gentilis', 'birds', 0, ['skovbrynet']],
  ['roerhoeg', 'Rørhøg', 'rørhøgen', 'en rørhøg', 'Circus aeruginosus', 'birds', 0, ['skovbrynet']],
  ['skovhornugle', 'Skovhornugle', 'skovhornuglen', 'en skovhornugle', 'Asio otus', 'birds', 0, ['skovbrynet', 'natten']],
  ['stor_hornugle', 'Stor hornugle', 'den store hornugle', 'en stor hornugle', 'Bubo bubo', 'birds', 0, ['skovbrynet']],
  ['laerkefalk', 'Lærkefalk', 'lærkefalken', 'en lærkefalk', 'Falco subbuteo', 'birds', 0, ['skovbrynet']],
  // Soeen
  ['aborre', 'Aborre', 'aborren', 'en aborre', 'Perca fluviatilis', 'fish', 0, ['soeen']],
  ['skrubtudse', 'Skrubtudse', 'skrubtudsen', 'en skrubtudse', 'Bufo bufo', 'amphibians_reptiles', 0, ['soeen', 'natten']],
  ['stor_kejserguldsmed', 'Stor kejserguldsmed', 'den store kejserguldsmed', 'en stor kejserguldsmed', 'Anax imperator', 'insects', 0, ['soeen']],
  ['gul_vandkalv', 'Gul vandkalv', 'den gule vandkalv', 'en gul vandkalv', 'Dytiscus marginalis', 'insects', 0, ['soeen']],
  ['toppet_lappedykker', 'Toppet lappedykker', 'den toppede lappedykker', 'en toppet lappedykker', 'Podiceps cristatus', 'birds', 0, ['soeen']],
  // Marken
  ['sanglaerke', 'Sanglærke', 'sanglærken', 'en sanglærke', 'Alauda arvensis', 'birds', 0, ['marken']],
  ['vibe', 'Vibe', 'viben', 'en vibe', 'Vanellus vanellus', 'birds', 0, ['marken']],
  ['agerhoene', 'Agerhøne', 'agerhønen', 'en agerhøne', 'Perdix perdix', 'birds', 0, ['marken']],
  ['hvid_stork', 'Hvid stork', 'den hvide stork', 'en hvid stork', 'Ciconia ciconia', 'birds', 0, ['marken']],
  ['graagaas', 'Grågås', 'grågåsen', 'en grågås', 'Anser anser', 'birds', 0, ['marken', 'soeen']],
  // Fugle i haven
  ['staer', 'Stær', 'stæren', 'en stær', 'Sturnus vulgaris', 'birds', 0, ['haven', 'marken']],
  ['bogfinke', 'Bogfinke', 'bogfinken', 'en bogfinke', 'Fringilla coelebs', 'birds', 0, ['haven', 'boegeskoven']],
  ['groenirisk', 'Grønirisk', 'grønirisken', 'en grønirisk', 'Chloris chloris', 'birds', 0, ['haven']],
  ['gaerdesmutte', 'Gærdesmutte', 'gærdesmutten', 'en gærdesmutte', 'Troglodytes troglodytes', 'birds', 0, ['haven', 'boegeskoven']],
  ['landsvale', 'Landsvale', 'landsvalen', 'en landsvale', 'Hirundo rustica', 'birds', 0, ['haven', 'bondegaarden']],
  ['skovskade', 'Skovskade', 'skovskaden', 'en skovskade', 'Garrulus glandarius', 'birds', 0, ['boegeskoven', 'haven']],
  ['tyrkerdue', 'Tyrkerdue', 'tyrkerduen', 'en tyrkerdue', 'Streptopelia decaocto', 'birds', 0, ['haven']],
  ['graakrage', 'Gråkrage', 'gråkragen', 'en gråkrage', 'Corvus cornix', 'birds', 0, ['marken', 'haven']],
  ['allike', 'Allike', 'alliken', 'en allike', 'Coloeus monedula', 'birds', 0, ['haven', 'marken']],
  ['skarv', 'Skarv', 'skarven', 'en skarv', 'Phalacrocorax carbo', 'birds', 0, ['havet', 'soeen']],
  ['haettemaage', 'Hættemåge', 'hættemågen', 'en hættemåge', 'Chroicocephalus ridibundus', 'birds', 0, ['havet', 'soeen']],
  ['svartbag', 'Svartbag', 'svartbagen', 'en svartbag', 'Larus marinus', 'birds', 0, ['havet']],
  // Om natten
  ['sankthansorm', 'Sankthansorm', 'sankthansormen', 'en sankthansorm', 'Lampyris noctiluca', 'insects', 0, ['natten']],
  ['ligustersvaermer', 'Ligustersværmer', 'ligustersværmeren', 'en ligustersværmer', 'Sphinx ligustri', 'insects', 0, ['natten', 'haven']],
  // Pattedyr i skoven
  ['vildkanin', 'Vildkanin', 'vildkaninen', 'en vildkanin', 'Oryctolagus cuniculus', 'mammals', 0, ['marken', 'blomsterengen']],
  ['daadyr', 'Dådyr', 'dådyret', 'et dådyr', 'Dama dama', 'mammals', 0, ['boegeskoven']],
  ['dvaergflagermus', 'Dværgflagermus', 'dværgflagermusen', 'en dværgflagermus', 'Pipistrellus pipistrellus', 'mammals', 0, ['natten', 'haven']],
  ['husmaar', 'Husmår', 'husmåren', 'en husmår', 'Martes foina', 'mammals', 0, ['boegeskoven', 'natten']],
  ['laekat', 'Lækat', 'lækatten', 'en lækat', 'Mustela erminea', 'mammals', 0, ['boegeskoven', 'marken']],
  ['hasselmus', 'Hasselmus', 'hasselmusen', 'en hasselmus', 'Muscardinus avellanarius', 'mammals', 0, ['boegeskoven']],
  // Kryb og kravl
  ['citronsommerfugl', 'Citronsommerfugl', 'citronsommerfuglen', 'en citronsommerfugl', 'Gonepteryx rhamni', 'insects', 0, ['blomsterengen', 'haven']],
  ['roed_skovmyre', 'Rød skovmyre', 'den røde skovmyre', 'en rød skovmyre', 'Formica rufa', 'insects', 0, ['boegeskoven', 'blomsterengen']],
  ['baenkebider', 'Bænkebider', 'bænkebideren', 'en bænkebider', 'Oniscus asellus', 'insects', 0, ['haven', 'boegeskoven']],
  ['gedehams', 'Gedehams', 'gedehamsen', 'en gedehams', 'Vespula vulgaris', 'insects', 0, ['haven', 'blomsterengen']],
  ['stor_kaalsommerfugl', 'Stor kålsommerfugl', 'den store kålsommerfugl', 'en stor kålsommerfugl', 'Pieris brassicae', 'insects', 0, ['haven', 'blomsterengen']],
  ['oldenborre', 'Oldenborre', 'oldenborren', 'en oldenborre', 'Melolontha melolontha', 'insects', 0, ['haven', 'natten']],
  ['oerentvist', 'Ørentvist', 'ørentvisten', 'en ørentvist', 'Forficula auricularia', 'insects', 0, ['haven']],
  // ---------- 5/12: invasive arter (dyr, som mennesker har bragt hertil, og som skader naturen). Ikke bundet til et sted ----------
  ['graat_egern', 'Gråt egern', 'det grå egern', 'et gråt egern', 'Sciurus carolinensis', 'mammals', 0, ['boegeskoven', 'haven']],
  ['mink', 'Mink', 'minken', 'en mink', 'Neogale vison', 'mammals', 0, ['soeen', 'havet']],
  ['maarhund', 'Mårhund', 'mårhunden', 'en mårhund', 'Nyctereutes procyonoides', 'mammals', 0, ['boegeskoven', 'soeen', 'natten']],
  ['vaskebjoern', 'Vaskebjørn', 'vaskebjørnen', 'en vaskebjørn', 'Procyon lotor', 'mammals', 0, ['boegeskoven', 'soeen', 'natten']],
  ['draebersnegl', 'Dræbersnegl', 'dræbersneglen', 'en dræbersnegl', 'Arion vulgaris', 'insects', 0, ['haven']],
  ['harlekinmariehoene', 'Harlekinmariehøne', 'harlekinmariehønen', 'en harlekinmariehøne', 'Harmonia axyridis', 'insects', 0, ['haven', 'blomsterengen']],
  ['signalkrebs', 'Signalkrebs', 'signalkrebsen', 'en signalkrebs', 'Pacifastacus leniusculus', 'fish', 0, ['soeen']],
  ['nilgaas', 'Nilgås', 'nilgåsen', 'en nilgås', 'Alopochen aegyptiaca', 'birds', 0, ['soeen', 'marken']],
  ['canadagaas', 'Canadagås', 'canadagåsen', 'en canadagås', 'Branta canadensis', 'birds', 0, ['soeen', 'marken']],
  ['bisamrotte', 'Bisamrotte', 'bisamrotten', 'en bisamrotte', 'Ondatra zibethicus', 'mammals', 0, ['soeen']],
  ['sortmundet_kutling', 'Sortmundet kutling', 'den sortmundede kutling', 'en sortmundet kutling', 'Neogobius melanostomus', 'sea', 0, ['havet']],
  ['stillehavsoesters', 'Stillehavsøsters', 'stillehavsøstersen', 'en stillehavsøsters', 'Magallana gigas', 'sea', 0, ['havet']],
  ['kinesisk_uldhaandskrabbe', 'Kinesisk uldhåndskrabbe', 'den kinesiske uldhåndskrabbe', 'en kinesisk uldhåndskrabbe', 'Eriocheir sinensis', 'sea', 0, ['havet', 'soeen']],
  ['amerikansk_ribbegople', 'Amerikansk ribbegople', 'den amerikanske ribbegople', 'en amerikansk ribbegople', 'Mnemiopsis leidyi', 'sea', 0, ['havet']],
  ['asiatisk_gedehams', 'Asiatisk gedehams', 'den asiatiske gedehams', 'en asiatisk gedehams', 'Vespa velutina', 'insects', 0, ['haven', 'blomsterengen']],
  // 5/12 aften: fisk, havefugle og pattedyr
  ['skrubbe', 'Skrubbe', 'skrubben', 'en skrubbe', 'Platichthys flesus', 'sea', 0, ['havet']],
  ['pighvar', 'Pighvar', 'pighvarren', 'en pighvar', 'Scophthalmus maximus', 'sea', 0, ['havet']],
  ['tunge', 'Tunge', 'tungen', 'en tunge', 'Solea solea', 'sea', 0, ['havet']],
  ['ising', 'Ising', 'isingen', 'en ising', 'Limanda limanda', 'sea', 0, ['havet']],
  ['kuller', 'Kuller', 'kulleren', 'en kuller', 'Melanogrammus aeglefinus', 'sea', 0, ['havet']],
  ['sej', 'Sej', 'sejen', 'en sej', 'Pollachius virens', 'sea', 0, ['havet']],
  ['fjaesing', 'Fjæsing', 'fjæsingen', 'en fjæsing', 'Trachinus draco', 'sea', 0, ['havet']],
  ['roed_brandmand', 'Rød brandmand', 'den røde brandmand', 'en rød brandmand', 'Cyanea capillata', 'sea', 0, ['havet']],
  ['hestereje', 'Hestereje', 'hesterejen', 'en hestereje', 'Crangon crangon', 'sea', 0, ['havet']],
  ['taskekrabbe', 'Taskekrabbe', 'taskekrabben', 'en taskekrabbe', 'Cancer pagurus', 'sea', 0, ['havet']],
  ['eremitkrebs', 'Eremitkrebs', 'eremitkrebsen', 'en eremitkrebs', 'Pagurus bernhardus', 'sea', 0, ['havet']],
  ['ulk', 'Ulk', 'ulken', 'en ulk', 'Myoxocephalus scorpius', 'sea', 0, ['havet']],
  ['trepigget_hundestejle', 'Trepigget hundestejle', 'den trepiggede hundestejle', 'en trepigget hundestejle', 'Gasterosteus aculeatus', 'sea', 0, ['havet', 'soeen']],
  ['dompap', 'Dompap', 'dompappen', 'en dompap', 'Pyrrhula pyrrhula', 'birds', 0, ['haven', 'boegeskoven']],
  ['skovspurv', 'Skovspurv', 'skovspurven', 'en skovspurv', 'Passer montanus', 'birds', 0, ['haven', 'marken']],
  ['jernspurv', 'Jernspurv', 'jernspurven', 'en jernspurv', 'Prunella modularis', 'birds', 0, ['haven']],
  ['spaetmejse', 'Spætmejse', 'spætmejsen', 'en spætmejse', 'Sitta europaea', 'birds', 0, ['boegeskoven', 'haven']],
  ['gulspurv', 'Gulspurv', 'gulspurven', 'en gulspurv', 'Emberiza citrinella', 'birds', 0, ['marken']],
  ['ulv', 'Ulv', 'ulven', 'en ulv', 'Canis lupus', 'mammals', 0, ['boegeskoven', 'natten']],
  ['baever', 'Bæver', 'bæveren', 'en bæver', 'Castor fiber', 'mammals', 0, ['soeen']],
  ['brun_rotte', 'Brun rotte', 'den brune rotte', 'en brun rotte', 'Rattus norvegicus', 'mammals', 0, ['bondegaarden', 'natten']],
  ['skovflaat', 'Skovflåt', 'skovflåten', 'en skovflåt', 'Ixodes ricinus', 'insects', 0, ['boegeskoven', 'blomsterengen']]
].map(function (r) {
  return {
    id: r[0], navn: r[1], bestemt: r[2], ubestemt: r[3], latin: r[4], mappe: r[5],
    disketter: [], levesteder: r[7],
    hel: '02_animals/' + r[5] + '/' + r[0] + '_helfigur.png',
    portraet: '02_animals/' + r[5] + '/' + r[0] + '_portraet.png',
    str: KD_STR[r[0]] || 'mellem',   // stoerrelse i scenen: kaempe, stor, mellem, lille eller mini
    zone: KD_ZONE[r[0]] || 'jord',   // hvor i scenen dyret staar
    dyrelyd: null,          // kun aegte optagelser med licens paa plads
    zoologi: false,
    afventer: KD_AFVENTER[r[0]] || null,
    holdt: KD_HOLDT[r[0]] || null,
    planlagt: KD_NYE.indexOf(r[0]) > -1
  };
});

// ---------- disketter og niveauer (v0.7) ----------
// Hver diskette har tre niveauer. Niveau 1: de kendteste dyr. Niveau 2: flere dyr. Niveau 3: alle dyrene, ogsaa de svaere.
// Et niveau bruger sine egne dyr plus dyrene fra niveauerne foer det.
KD.NIVEAUER = {
  fugle: [['solsort', 'musvit', 'roedhals', 'husskade'], ['blaamejse', 'graaspurv', 'ringdue', 'fasan', 'stor_flagspaette', 'tyrkerdue', 'graakrage'], ['staer', 'bogfinke', 'groenirisk', 'gaerdesmutte', 'landsvale', 'skovskade', 'allike', 'dompap', 'skovspurv', 'jernspurv', 'spaetmejse', 'gulspurv']],
  pattedyr: [['raev', 'egern', 'pindsvin', 'hare'], ['raadyr', 'graevling', 'muldvarp', 'skovmus', 'vildkanin'], ['daadyr', 'dvaergflagermus', 'husmaar', 'laekat', 'hasselmus', 'krondyr', 'ulv', 'baever', 'brun_rotte']],
  smaadyr: [['syvplettet_mariehoene', 'honningbi', 'regnorm', 'vinbjergsnegl'], ['dagpaafugleoeje', 'korsedderkop', 'stenhumle', 'citronsommerfugl', 'roed_skovmyre'], ['groen_loevgraeshoppe', 'baenkebider', 'gedehams', 'stor_kaalsommerfugl', 'oldenborre', 'oerentvist', 'skovflaat']],
  rovfugle: [['musvaage', 'taarnfalk', 'havoern', 'natugle'], ['kongeoern', 'spurvehoeg', 'roed_glente', 'sloerugle', 'fiskeoern'], ['vandrefalk', 'duehoeg', 'roerhoeg', 'skovhornugle', 'stor_hornugle', 'laerkefalk']],
  soeen: [['graaand', 'knopsvane', 'butsnudet_froe', 'gedde'], ['blishoene', 'fiskehejre', 'isfugl', 'aborre', 'skrubtudse'], ['odder', 'snog', 'lille_vandsalamander', 'stor_kejserguldsmed', 'gul_vandkalv', 'toppet_lappedykker', 'skarv', 'baever', 'trepigget_hundestejle']],
  havet: [['torsk', 'strandkrabbe', 'spaettet_sael', 'soelvmaage'], ['laks', 'sild', 'roedspaette', 'blaamusling', 'soestjerne', 'haettemaage', 'skarv', 'skrubbe', 'hestereje', 'eremitkrebs', 'roed_brandmand'], ['aal', 'makrel', 'hornfisk', 'hummer', 'oeregople', 'marsvin', 'svartbag', 'pighvar', 'tunge', 'ising', 'kuller', 'sej', 'fjaesing', 'taskekrabbe', 'ulk', 'trepigget_hundestejle']],
  bondegaarden: [['ko', 'gris', 'hoene', 'hest'], ['faar', 'ged', 'kylling', 'and', 'hane'], ['lam', 'kalv', 'gaas', 'kanin', 'brun_rotte']],
  marken: [['hare', 'raadyr', 'fasan', 'raev'], ['musvaage', 'taarnfalk', 'ringdue', 'staer', 'sanglaerke'], ['vibe', 'agerhoene', 'hvid_stork', 'graagaas', 'muldvarp', 'husskade', 'gulspurv']],
  natten: [['pindsvin', 'natugle', 'graevling', 'raev'], ['skovmus', 'dvaergflagermus', 'sloerugle', 'husmaar', 'skrubtudse'], ['skovhornugle', 'regnorm', 'vinbjergsnegl', 'sankthansorm', 'ligustersvaermer', 'oldenborre', 'ulv']],
  // 5/12: kun rigtige insekter (seks ben). Kryb og kravl har ogsaa snegle, edderkopper, orme og baenkebidere. Et dyr maa godt staa paa flere disketter.
  insekter: [['honningbi', 'syvplettet_mariehoene', 'dagpaafugleoeje', 'stenhumle'], ['groen_loevgraeshoppe', 'citronsommerfugl', 'roed_skovmyre', 'gedehams', 'stor_kaalsommerfugl'], ['oldenborre', 'oerentvist', 'stor_kejserguldsmed', 'gul_vandkalv', 'sankthansorm', 'ligustersvaermer', 'harlekinmariehoene']],
  // 5/12: invasive arter. Fasanen er med, fordi Miljoestyrelsen regner den som invasiv i Danmark (udsat til jagt).
  invasive: [['graat_egern', 'mink', 'maarhund', 'vaskebjoern'], ['draebersnegl', 'harlekinmariehoene', 'signalkrebs', 'nilgaas', 'canadagaas'], ['bisamrotte', 'sortmundet_kutling', 'stillehavsoesters', 'kinesisk_uldhaandskrabbe', 'amerikansk_ribbegople', 'asiatisk_gedehams', 'fasan', 'brun_rotte']]
};
// Alle dyr: niveau 1 er alle disketternes niveau 1 osv.
KD.NIVEAUER.alle_dyr = [0, 1, 2].map(function (n) {
  var ud = [];
  Object.keys(KD.NIVEAUER).forEach(function (k) { KD.NIVEAUER[k][n].forEach(function (id) { if (ud.indexOf(id) < 0) ud.push(id); }); });
  return ud;
});
KD.ARTER.forEach(function (d) {
  Object.keys(KD.NIVEAUER).forEach(function (k) {
    if (KD.NIVEAUER[k].some(function (l) { return l.indexOf(d.id) > -1; })) d.disketter.push(k);
  });
});

// Billeder: kvalitet og runtime-fil (WebP) fra assets/grafik.js. PNG'en er masterfilen.
KD.GRAFIK = KD.GRAFIK || null;
KD.findesBillede = function (sti) { return KD.GRAFIK ? !!KD.GRAFIK[sti] : true; };
KD.kvalitet = function (sti) { return KD.GRAFIK && KD.GRAFIK[sti] ? KD.GRAFIK[sti].q : ''; };
KD.billede = function (sti) { var g = KD.GRAFIK && KD.GRAFIK[sti]; return KD.ASSETS + (g && g.run ? g.run : sti); };
KD.nyGrafik = function (sti) { return KD.kvalitet(sti) === 'production_candidate'; };
// Fra v0.7 er en art med, naar helfiguren findes. Mangler portraettet, viser kortet helfiguren.
KD.ARTER.forEach(function (d) {
  d.grafik = KD.findesBillede(d.hel) && !(KD.GRAFIK === null && d.planlagt);
  if (!KD.findesBillede(d.portraet)) d.portraet = d.hel;
  if (d.afventer && KD.nyGrafik(d.hel)) d.afventer = null;   // ny tegning er kommet
  d.aktiv = d.grafik && !d.afventer && !d.holdt;
});
KD.DYR = KD.ARTER.filter(function (d) { return d.aktiv; });
KD.erAktiv = function (id) { return KD.DYR.some(function (d) { return d.id === id; }); };

// Dyrene paa et niveau (1, 2 eller 3): niveauets egne dyr og dyrene fra niveauerne foer. Kun aktive arter.
KD.niveauIds = function (disk, n) {
  var l = KD.NIVEAUER[disk] || [], ud = [];
  for (var i = 0; i < n && i < l.length; i++) l[i].forEach(function (id) { if (ud.indexOf(id) < 0 && KD.erAktiv(id)) ud.push(id); });
  return ud;
};
// Et niveau kan spilles, naar det har mindst to nye aktive dyr (niveau 1: mindst to dyr).
KD.niveauKlar = function (disk, n) {
  var l = KD.NIVEAUER[disk]; if (!l || !l[n - 1]) return false;
  return l[n - 1].filter(KD.erAktiv).length >= 2;
};
// Dyr pr. opgave paa hvert niveau
KD.ANTAL = [2, 3, 4];

// farve: diskettens farve (svg). baggrund: scenen i finalen.
KD.DISKETTER = [
  { id: 'fugle', navn: 'Fugle', aktiv: true, baggrund: 'haven' },
  { id: 'pattedyr', navn: 'Pattedyr', aktiv: true, baggrund: 'boegeskoven' },
  { id: 'smaadyr', navn: 'Kryb og kravl', aktiv: true, baggrund: 'blomsterengen' },
  { id: 'insekter', navn: 'Insekter', aktiv: true, baggrund: 'blomsterengen' },
  { id: 'soeen', navn: 'Ved søen', aktiv: true, baggrund: 'soeen' },
  { id: 'havet', navn: 'Ved havet', aktiv: true, baggrund: 'havet' },
  { id: 'rovfugle', navn: 'Rovfugle', aktiv: true, baggrund: 'skovbrynet' },
  { id: 'bondegaarden', navn: 'Bondegården', aktiv: true, baggrund: 'bondegaarden' },
  { id: 'marken', navn: 'På marken', aktiv: true, baggrund: 'marken' },
  { id: 'natten', navn: 'Om natten', aktiv: true, baggrund: 'natten' },
  { id: 'invasive', navn: 'Invasive arter', aktiv: true, baggrund: 'soeen' },
  { id: 'alle_dyr', navn: 'Alle dyr', aktiv: true, baggrund: 'boegeskoven' }
];
// En diskette vises, naar dens niveau 1 kan spilles (resten kommer, naar grafikken er leveret).
KD.DISKETTER.forEach(function (k) { k.aktiv = KD.niveauKlar(k.id, 1); });

KD.LEVESTEDER = {
  boegeskoven: 'Bøgeskoven', blomsterengen: 'Blomsterengen', marken: 'Marken', haven: 'Haven', soeen: 'Søen',
  havet: 'Havet', bondegaarden: 'Bondegården', skovbrynet: 'Skovbrynet', natten: 'Natten'
};
// Kun baggrunde i den nye malede stil bruges (v0.1-baggrundene er for grove)
KD.harBaggrund = function (l) { return KD.nyGrafik('03_backgrounds/' + l + '.png'); };

// Finalen: diskettens dyr samlet i en naturscene. [id, x, y, vend]: x og y i procent af scenen (y er der, hvor dyret staar).
// Haandsatte pladser fra v0.6. Dyr uden haandsat plads faar en fri plads fra KD.PLADSER (efter zone).
KD.SCENER = {
  fugle: { dyr: [
    ['ringdue', 34, 34], ['musvit', 49, 24], ['blaamejse', 67, 30, 1], ['stor_flagspaette', 47, 66],
    ['roedhals', 12, 62], ['graaspurv', 26, 66], ['husskade', 87, 60, 1],
    ['fasan', 17, 99], ['solsort', 41, 98]] },
  pattedyr: { dyr: [
    ['egern', 12, 60], ['hare', 31, 72], ['raadyr', 50, 75], ['krondyr', 71, 71], ['raev', 87, 97, 1],
    ['graevling', 15, 99], ['muldvarp', 35, 99], ['skovmus', 52, 99], ['pindsvin', 66, 99, 1]] },
  smaadyr: { dyr: [
    ['dagpaafugleoeje', 30, 38], ['honningbi', 56, 32], ['stenhumle', 79, 50, 1], ['syvplettet_mariehoene', 14, 70],
    ['korsedderkop', 90, 30, 1], ['groen_loevgraeshoppe', 47, 72], ['regnorm', 24, 99],
    ['vinbjergsnegl', 38, 98]] },
  soeen: { dyr: [
    ['isfugl', 30, 34], ['blishoene', 80, 58, 1], ['knopsvane', 63, 64, 1], ['graaand', 50, 69, 1], ['fiskehejre', 92, 84, 1],
    ['gedde', 74, 93], ['lille_vandsalamander', 27, 80], ['snog', 10, 93], ['butsnudet_froe', 22, 99], ['odder', 40, 98]] },
  alle_dyr: { dyr: [
    ['ringdue', 30, 30], ['musvit', 61, 26, 1], ['egern', 10, 62], ['stor_flagspaette', 84, 54, 1],
    ['roedhals', 29, 68], ['raadyr', 50, 80], ['hare', 69, 74, 1],
    ['graevling', 15, 99], ['solsort', 37, 99], ['pindsvin', 58, 99], ['vinbjergsnegl', 73, 99, 1], ['raev', 88, 98, 1]] }
};

// Frie pladser pr. baggrund: [x, y, zoner]. Tre baand: oeverst (luft og grene), midten og jorden.
(function () {
  function std(vand) {
    var p = [];
    [9, 25, 41, 57, 73, 89].forEach(function (x) { p.push([x, 36, 'luft gren']); });
    [16, 33, 50, 67, 84].forEach(function (x) { p.push([x, 67, 'gren jord luft' + (vand && x > 55 ? ' vand' : '')]); });
    [8, 22, 36, 50, 64, 78, 92].forEach(function (x) { p.push([x, 99, vand && x > 55 ? 'vand' : 'jord']); });
    return p;
  }
  KD.PLADSER = { standard: std(false), soeen: std(true) };
  // Havet: oeverste tredjedel er over vandet (maage paa stenen, saelen paa stranden), resten er under vandet
  KD.PLADSER.havet = [
    [14, 30, 'gren luft'], [36, 30, 'jord gren'], [62, 30, 'gren jord'], [86, 28, 'luft gren'],
    [10, 62, 'vand'], [28, 58, 'vand'], [47, 62, 'vand'], [66, 58, 'vand'], [86, 62, 'vand'],
    [8, 99, 'vand jord'], [22, 96, 'vand'], [36, 99, 'vand'], [50, 96, 'vand'], [64, 99, 'vand'], [78, 96, 'vand'], [92, 99, 'vand']
  ];
})();

// Lav finalens scene for en diskette med de givne dyr. Giver { baggrund, dyr: [[id, x, y, vend]] }.
KD.lavScene = function (disk, ids) {
  var k = KD.DISKETTER.filter(function (x) { return x.id === disk; })[0];
  var bg = k && KD.harBaggrund(k.baggrund) ? k.baggrund : null;
  if (!bg) return null;
  var haand = (KD.SCENER[disk] || { dyr: [] }).dyr, ud = [], rest = [];
  ids.forEach(function (id) {
    var h = haand.filter(function (r) { return r[0] === id; })[0];
    if (h) ud.push(h.slice()); else rest.push(id);
  });
  var fri = (KD.PLADSER[bg] || KD.PLADSER.standard).filter(function (s) {
    return !ud.some(function (r) { return Math.abs(r[1] - s[0]) < 12 && Math.abs(r[2] - s[1]) < 22; });
  });
  var zone = function (id) { var d = KD.DYR.filter(function (x) { return x.id === id; })[0]; return d ? d.zone : 'jord'; };
  // Sjaeldne zoner foerst (vand, luft), saa de faar de pladser, der passer
  rest.sort(function (a, b) { var r = { vand: 0, luft: 1, gren: 2, jord: 3 }; return r[zone(a)] - r[zone(b)]; });
  rest.forEach(function (id) {
    if (ud.length >= 16) return;
    var z = zone(id), i = -1;
    for (var j = 0; j < fri.length; j++) if (fri[j][2].split(' ')[0] === z) { i = j; break; }
    if (i < 0) for (j = 0; j < fri.length; j++) if (fri[j][2].indexOf(z) > -1) { i = j; break; }
    if (i < 0 && z !== 'vand') for (j = 0; j < fri.length; j++) if (fri[j][2].indexOf('vand') < 0 || fri[j][2].indexOf('jord') > -1) { i = j; break; }
    if (i < 0) return;
    var s = fri.splice(i, 1)[0];
    ud.push([id, s[0], s[1], s[0] > 55 ? 1 : 0]);
  });
  return { baggrund: bg, dyr: ud };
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
  hint: ['Kan du se dyret her?', 'voice/feedback/hint.mp3'],
  // v0.7
  choose_level: ['Hvor svært skal det være? Vælg et niveau.', 'voice/system/choose_level.mp3'],
  level_done: ['Flot! Du har klaret niveauet og fået en stjerne.', 'voice/system/level_done.mp3'],
  locked: ['Den åbner, når du har klaret niveauet før.', 'voice/system/locked.mp3'],
  try_language: ['Du er rigtig god! Vil du prøve at lære dyrenes navne på engelsk eller tysk?', 'voice/system/try_language.mp3'],
  todays_animal: ['Dagens dyr.', 'voice/system/todays_animal.mp3'],
  did_you_know: ['Vidste du det?', 'voice/system/did_you_know.mp3']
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
  lille_vandsalamander: ['Smooth newt', 'Teichmolch', 'm'], gedde: ['Pike', 'Hecht', 'm'],
  // v0.7
  ko: ['Cow', 'Kuh', 'f'], gris: ['Pig', 'Schwein', 'n'], hoene: ['Hen', 'Huhn', 'n'], hest: ['Horse', 'Pferd', 'n'],
  faar: ['Sheep', 'Schaf', 'n'], ged: ['Goat', 'Ziege', 'f'], kylling: ['Chick', 'Küken', 'n'], and: ['Duck', 'Ente', 'f'],
  hane: ['Cockerel', 'Hahn', 'm'], lam: ['Lamb', 'Lamm', 'n'], kalv: ['Calf', 'Kalb', 'n'], gaas: ['Goose', 'Gans', 'f'],
  kalkun: ['Turkey', 'Truthahn', 'm'], aesel: ['Donkey', 'Esel', 'm'], kanin: ['Rabbit', 'Kaninchen', 'n'],
  torsk: ['Cod', 'Kabeljau', 'm'], strandkrabbe: ['Shore crab', 'Strandkrabbe', 'f'], soelvmaage: ['Herring gull', 'Silbermöwe', 'f'],
  laks: ['Salmon', 'Lachs', 'm'], sild: ['Herring', 'Hering', 'm'], roedspaette: ['Plaice', 'Scholle', 'f'],
  blaamusling: ['Mussel', 'Miesmuschel', 'f'], soestjerne: ['Starfish', 'Seestern', 'm'], aal: ['Eel', 'Aal', 'm'],
  makrel: ['Mackerel', 'Makrele', 'f'], hornfisk: ['Garfish', 'Hornhecht', 'm'], hummer: ['Lobster', 'Hummer', 'm'],
  oeregople: ['Moon jellyfish', 'Ohrenqualle', 'f'], marsvin: ['Harbour porpoise', 'Schweinswal', 'm'],
  musvaage: ['Buzzard', 'Mäusebussard', 'm'], taarnfalk: ['Kestrel', 'Turmfalke', 'm', 'Turmfalken'], havoern: ['White-tailed eagle', 'Seeadler', 'm'],
  natugle: ['Tawny owl', 'Waldkauz', 'm'], kongeoern: ['Golden eagle', 'Steinadler', 'm'], spurvehoeg: ['Sparrowhawk', 'Sperber', 'm'],
  roed_glente: ['Red kite', 'Rotmilan', 'm'], sloerugle: ['Barn owl', 'Schleiereule', 'f'], fiskeoern: ['Osprey', 'Fischadler', 'm'],
  vandrefalk: ['Peregrine falcon', 'Wanderfalke', 'm', 'Wanderfalken'], duehoeg: ['Goshawk', 'Habicht', 'm'], roerhoeg: ['Marsh harrier', 'Rohrweihe', 'f'],
  skovhornugle: ['Long-eared owl', 'Waldohreule', 'f'], stor_hornugle: ['Eagle owl', 'Uhu', 'm'], laerkefalk: ['Hobby', 'Baumfalke', 'm', 'Baumfalken'],
  aborre: ['Perch', 'Flussbarsch', 'm'], skrubtudse: ['Common toad', 'Erdkröte', 'f'], stor_kejserguldsmed: ['Emperor dragonfly', 'Große Königslibelle', 'f'],
  gul_vandkalv: ['Great diving beetle', 'Gelbrandkäfer', 'm'], toppet_lappedykker: ['Great crested grebe', 'Haubentaucher', 'm'],
  sanglaerke: ['Skylark', 'Feldlerche', 'f'], vibe: ['Lapwing', 'Kiebitz', 'm'], agerhoene: ['Grey partridge', 'Rebhuhn', 'n'],
  hvid_stork: ['White stork', 'Weißstorch', 'm'], graagaas: ['Greylag goose', 'Graugans', 'f'],
  staer: ['Starling', 'Star', 'm'], bogfinke: ['Chaffinch', 'Buchfink', 'm'], groenirisk: ['Greenfinch', 'Grünfink', 'm'],
  gaerdesmutte: ['Wren', 'Zaunkönig', 'm'], landsvale: ['Swallow', 'Rauchschwalbe', 'f'], skovskade: ['Jay', 'Eichelhäher', 'm'],
  sankthansorm: ['Glow-worm', 'Glühwürmchen', 'n'], ligustersvaermer: ['Privet hawk-moth', 'Ligusterschwärmer', 'm'],
  vildkanin: ['Wild rabbit', 'Wildkaninchen', 'n'], daadyr: ['Fallow deer', 'Damhirsch', 'm'], dvaergflagermus: ['Pipistrelle bat', 'Zwergfledermaus', 'f'],
  husmaar: ['Stone marten', 'Steinmarder', 'm'], laekat: ['Stoat', 'Hermelin', 'n'], hasselmus: ['Hazel dormouse', 'Haselmaus', 'f'],
  citronsommerfugl: ['Brimstone butterfly', 'Zitronenfalter', 'm'], roed_skovmyre: ['Red wood ant', 'Rote Waldameise', 'f'],
  baenkebider: ['Woodlouse', 'Kellerassel', 'f'], gedehams: ['Wasp', 'Wespe', 'f'], stor_kaalsommerfugl: ['Large white butterfly', 'Großer Kohlweißling', 'm', 'Großen Kohlweißling'],
  oldenborre: ['Cockchafer', 'Maikäfer', 'm'], oerentvist: ['Earwig', 'Ohrwurm', 'm'],
  tyrkerdue: ['Collared dove', 'Türkentaube', 'f'], graakrage: ['Hooded crow', 'Nebelkrähe', 'f'], allike: ['Jackdaw', 'Dohle', 'f'],
  skarv: ['Cormorant', 'Kormoran', 'm'], haettemaage: ['Black-headed gull', 'Lachmöwe', 'f'], svartbag: ['Great black-backed gull', 'Mantelmöwe', 'f'],
  // 5/12: invasive arter
  graat_egern: ['Grey squirrel', 'Grauhörnchen', 'n'], mink: ['American mink', 'Mink', 'm'], maarhund: ['Raccoon dog', 'Marderhund', 'm'],
  vaskebjoern: ['Raccoon', 'Waschbär', 'm', 'Waschbären'], draebersnegl: ['Spanish slug', 'Spanische Wegschnecke', 'f'],
  harlekinmariehoene: ['Harlequin ladybird', 'Asiatischer Marienkäfer', 'm', 'Asiatischen Marienkäfer'], signalkrebs: ['Signal crayfish', 'Signalkrebs', 'm'],
  nilgaas: ['Egyptian goose', 'Nilgans', 'f'], canadagaas: ['Canada goose', 'Kanadagans', 'f'], bisamrotte: ['Muskrat', 'Bisamratte', 'f'],
  sortmundet_kutling: ['Round goby', 'Schwarzmundgrundel', 'f'], stillehavsoesters: ['Pacific oyster', 'Pazifische Auster', 'f'],
  kinesisk_uldhaandskrabbe: ['Chinese mitten crab', 'Chinesische Wollhandkrabbe', 'f'], amerikansk_ribbegople: ['Sea walnut', 'Meerwalnuss', 'f'],
  asiatisk_gedehams: ['Asian hornet', 'Asiatische Hornisse', 'f'],
  // 5/12 aften
  skrubbe: ['European flounder', 'Flunder', 'f'],
  pighvar: ['Turbot', 'Steinbutt', 'm'],
  tunge: ['Common sole', 'Seezunge', 'f'],
  ising: ['Dab', 'Kliesche', 'f'],
  kuller: ['Haddock', 'Schellfisch', 'm'],
  sej: ['Saithe', 'Seelachs', 'm'],
  fjaesing: ['Greater weever', 'Petermännchen', 'n'],
  roed_brandmand: ['Lion\'s mane jellyfish', 'Feuerqualle', 'f'],
  hestereje: ['Brown shrimp', 'Nordseegarnele', 'f'],
  taskekrabbe: ['Edible crab', 'Taschenkrebs', 'm'],
  eremitkrebs: ['Hermit crab', 'Einsiedlerkrebs', 'm'],
  ulk: ['Shorthorn sculpin', 'Seeskorpion', 'm'],
  trepigget_hundestejle: ['Three-spined stickleback', 'Dreistachliger Stichling', 'm', 'Dreistachligen Stichling'],
  dompap: ['Bullfinch', 'Gimpel', 'm'],
  skovspurv: ['Tree sparrow', 'Feldsperling', 'm'],
  jernspurv: ['Dunnock', 'Heckenbraunelle', 'f'],
  spaetmejse: ['Nuthatch', 'Kleiber', 'm'],
  gulspurv: ['Yellowhammer', 'Goldammer', 'f'],
  ulv: ['Wolf', 'Wolf', 'm'],
  baever: ['Beaver', 'Biber', 'm'],
  brun_rotte: ['Brown rat', 'Wanderratte', 'f'],
  skovflaat: ['Tick', 'Zecke', 'f']
};
KD.DISKNAVN = {
  en: { fugle: 'Birds', pattedyr: 'Mammals', smaadyr: 'Creepy crawlies', soeen: 'By the lake', havet: 'By the sea', rovfugle: 'Birds of prey', bondegaarden: 'The farm', marken: 'In the fields', natten: 'At night', alle_dyr: 'All animals', insekter: 'Insects', invasive: 'Invasive species' },
  de: { fugle: 'Vögel', pattedyr: 'Säugetiere', smaadyr: 'Krabbeltiere', soeen: 'Am See', havet: 'Am Meer', rovfugle: 'Greifvögel', bondegaarden: 'Der Bauernhof', marken: 'Auf dem Feld', natten: 'In der Nacht', alle_dyr: 'Alle Tiere', insekter: 'Insekten', invasive: 'Invasive Arten' }
};
KD.REPLIK_SPROG = {
  en: {
    welcome: 'Hello! Let\'s get to know the animals.', choose_category: 'Which animals do you want to find?',
    round_complete: 'Well done! Do you want to find more animals?', learn: 'Tap an animal.',
    finale: 'Now all the animals are together. Can you find them again?',
    wrong_01: 'That\'s not quite right. Try again.', wrong_02: 'Try listening one more time.', hint: 'Can you see the animal here?',
    choose_level: 'How hard should it be? Choose a level.', level_done: 'Well done! You finished the level and got a star.',
    locked: 'This one opens when you finish the level before.',
    try_language: 'You\'re really good! Would you like to try the animal names in Danish or German?',
    todays_animal: 'Animal of the day.', did_you_know: 'Did you know?'
  },
  de: {
    welcome: 'Hallo! Komm, wir lernen die Tiere kennen.', choose_category: 'Welche Tiere möchtest du finden?',
    round_complete: 'Super gemacht! Möchtest du noch mehr Tiere finden?', learn: 'Tippe auf ein Tier.',
    finale: 'Jetzt sind alle Tiere zusammen. Findest du sie wieder?',
    wrong_01: 'Das war nicht ganz richtig. Versuch es noch einmal.', wrong_02: 'Hör noch einmal genau hin.', hint: 'Siehst du das Tier hier?',
    choose_level: 'Wie schwer soll es sein? Wähle eine Stufe.', level_done: 'Super! Du hast die Stufe geschafft und einen Stern bekommen.',
    locked: 'Die geht auf, wenn du die Stufe davor geschafft hast.',
    try_language: 'Du bist richtig gut! Möchtest du die Tiernamen auf Dänisch oder Englisch ausprobieren?',
    todays_animal: 'Das Tier des Tages.', did_you_know: 'Wusstest du das?'
  }
};
function kdPre() { return KD.SPROG === 'da' ? '' : KD.SPROG + '/'; }
function kdSmaa(t) { return /^(Roman|American|Spanish|Egyptian|Canada|Pacific|Chinese|Asian)\b/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1); }   // navne efter steder beholder stort bogstav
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
