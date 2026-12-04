/* ============================================================
   FODRETID I ZOO · indhold.js (Opus)
   Navne, replikker, foderdata, quiz og "Vidste du?". Alt er data.
   Formatet står i KONTRAKT.md. Alle nøgler, der begynder med "say",
   læses op. Kør "node tools/replikker.cjs" efter ændringer.
   Vist tekst: STORE bogstaver og kun A til Å, 0 til 9 og .,!?:/+%
   Oplæst tekst: ingen tal som cifre og ingen tankestreger.
   Foderet er tjekket 3/12 2026 mod zoologiske havers egne sider
   (se kilde-felterne og pitch/fodretid/foderfakta.md).
   Usikre ting står som spørgsmål til zooen i SPOERGSMAAL.md.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;

/* kilder */
const K={
 rpanda:'Smithsonian National Zoo: "Red pandas mainly eat bamboo, a grass that makes up about 98% of their diet." https://nationalzoo.si.edu/animals/news/how-care-for-red-pandas',
 rpandaTommel:'Smithsonian National Zoo, rød panda: et forlænget håndledsben virker som en ekstra tommelfinger og hjælper med at holde bambus. https://www.nationalzoo.si.edu/animals/red-panda',
 tiger:'Smithsonian National Zoo: "Our tigers get meat every morning." Nogle gange en okseknogle. https://nationalzoo.si.edu/animals/news/how-care-tigers',
 elefant:'Smithsonian National Zoo, Asian elephant FAQ: dagligt hø, frugt og grønt, korn og friske grene og blade. https://nationalzoo.si.edu/animals/asian-elephant-faqs',
 elefantSnabel:'Zoo København, asiatisk elefant: snablen bruges til at tage føden. https://www.zoo.dk/en/animal-encyclopedia/asian-elephant',
 giraf:'San Diego Zoo Wildlife Alliance faktaark: akacie, lucernehø og foderpiller. https://ielc.libguides.com/sdzg/factsheets/giraffes/managedcare',
 girafVinter:'Aarhus Universitet (DCA): friske blade er svære at skaffe om vinteren i Danmark, så giraffer får lucernehø og piller. https://dca.au.dk/en/current-news/news/show/artikel/translate-to-english-fast-food-til-giraffer',
 girafTunge:'Giraffe Conservation Foundation: tungen er mørk blålilla og 45 til 50 cm lang. https://giraffeconservation.org/facts-about-giraffe/how-long-is-a-giraffes-tongue-what-color-is-it/',
 zebra:'Phoenix Zoo: "formulated feed, hay, browse". Denver Zoo: "Hay, alfalfa, grain." I naturen mest græs. https://www.phoenixzoo.org/explore/animals/grevyszebra/ og https://denverzoo.org/animals/grevys-zebra/',
 zebraStriber:'Smithsonian National Zoo: Grevys zebra har omkring 80 striber, også på manken og ørerne. https://nationalzoo.si.edu/animals/news/7-facts-celebrate-international-zebra-day',
 flodhest:'Philadelphia Zoo: grønt, foderpiller og hø. Hø er hovedføden. https://www.philadelphiazoo.org/animals/hippopotamus/',
 flodhestDag:'San Diego Zoo Wildlife Alliance faktaark: flodheste er i vandet om dagen og græsser om natten. https://ielc.libguides.com/sdzg/factsheets/hippopotamus/diet',
 flodhestOlie:'Philadelphia Zoo: huden laver en rødlig væske, der beskytter mod solen. https://www.philadelphiazoo.org/animals/hippopotamus/',
 abe:'Smithsonian National Zoo: aber får mest grøntsager og blade. Insekter gives til primater. https://nationalzoo.si.edu/conservation/news/even-monkeys-should-eat-their-vegetables og https://nationalzoo.si.edu/animals/news/body-bugs-how-zoo-feeds-insect-eating-animals. Ikonet insekter er et valg, så hvert dyr på savannen får sit eget foder (spørgsmål til zooen)',
 pingvin:'Lincoln Park Zoo: pingvinerne får "smelt, capelin, herring, sardines" (smelt, lodde, sild og sardiner). https://www.lpzoo.org/all-my-penguins-season-2-episode-3-gone-fishing/',
 pingvinArktis:'National Geographic: "There are no penguins in the Arctic." https://www.nationalgeographic.com/animals/article/arctic-antarctica-wildlife-myths-explained',
 sael:'Smithsonian National Zoo: "herring, capelin, butterfish, mackerel and squid." https://nationalzoo.si.edu/animals/news/how-care-harbor-seals',
 saelKnurhaar:'Zoo Berlin: sæler orienterer sig i vandet med de følsomme knurhår. https://www.zoo-berlin.de/en/animals/seal',
 saelIs:'Smithsonian National Zoo: spættede sæler "can remain submerged for up to 30 minutes at a time". https://nationalzoo.si.edu/animals/harbor-seal',
 isbjoern:'San Diego Zoo: "The meat portion of their diet is made up of beef and smelt", plus frugt og grønt. https://blogs.sandiegozoo.org/2018/11/07/the-cool-bears/',
 isbjoernHud:'Zoo København, isbjørn: huden er sort under pelsen, og pelshårene er hule. https://www.zoo.dk/en/animal-encyclopedia/polar-bear'};

OD.VERDENER=[
 {id:'asien',navn:'ASIEN',col:'#f08a4a',dark:'#b85a24',ikon:'w_asien'},
 {id:'savanne',navn:'SAVANNEN',col:'#f0c040',dark:'#b88a18',ikon:'w_savanne'},
 {id:'arktis',navn:'ARKTIS OG HAV',col:'#6ac0f0',dark:'#2f86c8',ikon:'w_arktis'}];

/* de fire dyrepassere (art.js tegner dem i samme rækkefølge). Navnene er faste og læses op */
OD.PASSERE=[
 {navn:'ALMA',say:'Alma.'},
 {navn:'OSKAR',say:'Oskar.'},
 {navn:'FRIDA',say:'Frida.'},
 {navn:'ELIAS',say:'Elias.'}];

/* foder. Spriten hedder f_<id>.
   OBS: id'erne sild og fisk er beholdt af hensyn til levels.js (arktis2 bruger sild som lokkefoder).
   sild er pingvinens små fisk i en spand. fisk er sælens store sild. */
OD.FODER={
 bambus:{navn:'BAMBUS',say:'Bambus.'},
 koed:{navn:'KØD',say:'Kød.'},
 hoe:{navn:'HØ',say:'Hø.'},
 blade:{navn:'BLADE',say:'Blade.'},
 groent:{navn:'GRØNTSAGER',say:'Grøntsager.'},
 insekter:{navn:'INSEKTER',say:'Insekter.'},
 sild:{navn:'SMÅ FISK',say:'Små fisk.'},
 fisk:{navn:'SILD',say:'Sild.'}};

/* dyr og hvad de får. Første linje i mad er dyrets foder i banerne */
const mad=(f,hvem,foder,kilde)=>({f,sayVil:hvem+' vil have '+foder+'.',sayTak:'Mums! '+hvem+' spiser '+foder+'.',sayNej:'Nej tak. '+hvem+' vil have '+foder+'.',kilde});
OD.DYR={
 rpanda:{navn:'RØD PANDA',mad:[mad('bambus','Den røde panda','bambus',K.rpanda)],
  bog:'DEN RØDE PANDA SPISER MEST BAMBUS. BAMBUS ER EN SLAGS GRÆS.',
  sayBog:'Rød panda. Den røde panda spiser mest bambus. Bambus er en slags græs.',kilde:K.rpanda},
 tiger:{navn:'TIGER',mad:[mad('koed','Tigeren','kød',K.tiger)],
  bog:'TIGEREN ER ET ROVDYR. I ZOO FÅR DEN KØD HVER MORGEN.',
  sayBog:'Tiger. Tigeren er et rovdyr. I zoo får den kød hver morgen.',kilde:K.tiger},
 elefant:{navn:'ELEFANT',mad:[mad('hoe','Elefanten','hø',K.elefant)],
  bog:'ELEFANTEN SPISER HØ, GRENE OG BLADE OG LIDT FRUGT OG GRØNT HVER DAG.',
  sayBog:'Elefant. Elefanten spiser hø, grene og blade og lidt frugt og grønt hver dag.',kilde:K.elefant},
 giraf:{navn:'GIRAF',mad:[mad('blade','Giraffen','blade',K.giraf)],
  bog:'GIRAFFEN SPISER BLADE OG GRENE. OM VINTEREN FÅR DEN OGSÅ HØ.',
  sayBog:'Giraf. Giraffen spiser blade og grene. Om vinteren får den også hø.',kilde:K.giraf+' '+K.girafVinter},
 abe:{navn:'ABE',mad:[mad('insekter','Aben','insekter',K.abe)],
  bog:'ABER I ZOO FÅR MEST GRØNTSAGER OG BLADE. DE KAN OGSÅ FÅ INSEKTER.',
  sayBog:'Abe. Aber i zoo får mest grøntsager og blade. De kan også få insekter.',kilde:K.abe},
 flodhest:{navn:'FLODHEST',mad:[mad('groent','Flodhesten','grøntsager',K.flodhest)],
  bog:'FLODHESTEN SPISER MEST HØ OG GRÆS. DEN FÅR OGSÅ GRØNTSAGER.',
  sayBog:'Flodhest. Flodhesten spiser mest hø og græs. Den får også grøntsager.',kilde:K.flodhest},
 zebra:{navn:'ZEBRA',mad:[mad('hoe','Zebraen','hø',K.zebra)],
  bog:'ZEBRAEN SPISER MEST GRÆS. I ZOO FÅR DEN HØ.',
  sayBog:'Zebra. Zebraen spiser mest græs. I zoo får den hø.',kilde:K.zebra},
 pingvin:{navn:'PINGVIN',mad:[mad('sild','Pingvinen','små fisk',K.pingvin)],
  bog:'PINGVINEN SPISER SMÅ FISK. DEN KAN IKKE FLYVE, MEN DEN SVØMMER.',
  sayBog:'Pingvin. Pingvinen spiser små fisk. Den kan ikke flyve, men den svømmer.',kilde:K.pingvin},
 sael:{navn:'SÆL',mad:[mad('fisk','Sælen','sild',K.sael)],
  bog:'SÆLEN SPISER FISK SOM SILD OG LODDE. KNURHÅRENE HJÆLPER DEN I VANDET.',
  sayBog:'Sæl. Sælen spiser fisk som sild og lodde. Knurhårene hjælper den i vandet.',kilde:K.sael+' '+K.saelKnurhaar},
 isbjoern:{navn:'ISBJØRN',mad:[mad('koed','Isbjørnen','kød',K.isbjoern)],
  bog:'ISBJØRNEN SPISER KØD OG FISK. UNDER DEN LYSE PELS ER HUDEN SORT.',
  sayBog:'Isbjørn. Isbjørnen spiser kød og fisk. Under den lyse pels er huden sort.',kilde:K.isbjoern+' '+K.isbjoernHud}};

/* banernes tekster, quiz og "Vidste du?". Nøglen er banens id (levels.js) */
const Q=(q,a,ok,fact,kilde,say,sayOk,sayNo)=>({q,a,ok,fact,kilde,say,sayOk,sayNo});
OD.BANER={
 asien1:{navn:'PANDASTIEN',kort:'ØVEBANEN. LÆR AT HENTE FODER OG GIVE DET TIL DYRENE.',
  say:'Hjælp dyrepasseren med at fodre dyrene.',
  did:'DEN RØDE PANDA HAR EN LILLE EKSTRA TOMMELFINGER. SÅ KAN DEN HOLDE FAST I BAMBUS.',
  sayDid:'Den røde panda har en lille ekstra tommelfinger. Så kan den holde fast i bambus.',kildeDid:K.rpandaTommel,
  quiz:Q('HVAD SPISER DEN RØDE PANDA MEST?',[{n:'KØD',s:'f_koed'},{n:'BAMBUS',s:'f_bambus'},{n:'FISK',s:'f_fisk'}],1,
   'DEN RØDE PANDA SPISER MEST BAMBUS. BAMBUS ER EN SLAGS GRÆS.',K.rpanda,
   'Quizkassen! Hvad spiser den røde panda mest? Kød, bambus eller fisk? Tryk på et billede.',
   'Rigtigt! Den røde panda spiser mest bambus. Du får et ekstra hjerte.',
   'Ikke helt. Den røde panda spiser mest bambus.')},
 asien2:{navn:'BAMBUSLUNDEN',kort:'DEN RØDE PANDA OG ELEFANTEN ER SULTNE. HENT BAMBUS OG HØ.',
  say:'Den røde panda og elefanten er sultne.',
  did:'EN ELEFANT HAR FIRE STORE KINDTÆNDER. HVER AF DEM ER SÅ STOR SOM EN MURSTEN.',
  sayDid:'En elefant har fire store kindtænder. Hver af dem er så stor som en mursten.',kildeDid:K.elefant,
  quiz:Q('HVAD TAGER ELEFANTEN MADEN MED?',[{n:'SNABLEN',s:'q_snabel'},{n:'HALEN',s:'q_hale'},{n:'ØRET',s:'q_oere'}],0,
   'ELEFANTEN TAGER MADEN MED SNABLEN OG PUTTER DEN I MUNDEN.',K.elefantSnabel,
   'Quizkassen! Hvad tager elefanten maden med? Snablen, halen eller øret? Tryk på et billede.',
   'Rigtigt! Elefanten tager maden med snablen. Du får et ekstra hjerte.',
   'Ikke helt. Elefanten tager maden med snablen.')},
 asien3:{navn:'TIGERSKOVEN',kort:'TRE SULTNE DYR. SE GODT EFTER I BOBLERNE.',
  say:'Nu er der tre sultne dyr. Se godt efter i boblerne.',
  did:'NOGLE GANGE FÅR TIGEREN EN STOR KNOGLE AT GNAVE I. DET HOLDER TÆNDERNE SKARPE.',
  sayDid:'Nogle gange får tigeren en stor knogle at gnave i. Det holder tænderne skarpe.',kildeDid:K.tiger,
  quiz:Q('HVAD FÅR TIGEREN AT SPISE?',[{n:'HØ',s:'f_hoe'},{n:'BANAN',s:'q_banan'},{n:'KØD',s:'f_koed'}],2,
   'TIGEREN ER ET ROVDYR. I ZOO FÅR DEN KØD HVER MORGEN.',K.tiger,
   'Quizkassen! Hvad får tigeren at spise? Hø, banan eller kød? Tryk på et billede.',
   'Rigtigt! Tigeren får kød. Du får et ekstra hjerte.',
   'Ikke helt. Tigeren er et rovdyr. Den får kød.')},
 savanne1:{navn:'GIRAFSLETTEN',kort:'GIRAFFEN VIL HAVE BLADE, OG ZEBRAEN VIL HAVE HØ.',
  say:'Velkommen til savannen. Giraffen og zebraen venter.',
  did:'OM VINTEREN ER DER FÅ FRISKE BLADE I DANMARK. SÅ FÅR GIRAFFER OGSÅ HØ.',
  sayDid:'Om vinteren er der få friske blade i Danmark. Så får giraffer også hø.',kildeDid:K.girafVinter,
  quiz:Q('HVILKEN FARVE HAR GIRAFFENS TUNGE?',[{n:'GRØN',s:'q_tunge_groen'},{n:'MØRK LILLA',s:'q_tunge_lilla'},{n:'GUL',s:'q_tunge_gul'}],1,
   'GIRAFFENS TUNGE ER MØRK BLÅLILLA. DEN ER OGSÅ MEGET LANG.',K.girafTunge,
   'Quizkassen! Hvilken farve har giraffens tunge? Grøn, mørk lilla eller gul? Tryk på et billede.',
   'Rigtigt! Giraffens tunge er mørk lilla. Du får et ekstra hjerte.',
   'Ikke helt. Giraffens tunge er mørk lilla.')},
 savanne2:{navn:'VANDHULLET',kort:'ABEN, FLODHESTEN OG GIRAFFEN VENTER VED VANDHULLET.',
  say:'Ved vandhullet venter aben, flodhesten og giraffen.',
  did:'FLODHESTEN LAVER SIN EGEN OLIE PÅ HUDEN. DEN BESKYTTER MOD SOLEN.',
  sayDid:'Flodhesten laver sin egen olie på huden. Den beskytter mod solen.',kildeDid:K.flodhestOlie,
  quiz:Q('HVOR ER FLODHESTEN OM DAGEN?',[{n:'OPPE I ET TRÆ',s:'q_flod_trae'},{n:'I VANDET',s:'q_flod_vand'}],1,
   'FLODHESTEN HOLDER SIG KØLIG I VANDET OM DAGEN. OM NATTEN GÅR DEN OP OG SPISER.',K.flodhestDag,
   'Quizkassen! Hvor er flodhesten om dagen? Oppe i et træ eller i vandet? Tryk på et billede.',
   'Rigtigt! Flodhesten er i vandet om dagen. Du får et ekstra hjerte.',
   'Ikke helt. Flodhesten er i vandet om dagen.')},
 savanne3:{navn:'DEN STORE SLETTE',kort:'FIRE SULTNE DYR OG FIRE SLAGS FODER. HOLD ØJE MED BOBLERNE.',
  say:'Nu er der fire sultne dyr. Hold øje med boblerne.',
  did:'GREVYS ZEBRA HAR OMKRING 80 STRIBER. DE SIDDER OGSÅ PÅ MANKEN OG ØRERNE.',
  sayDid:'Grevys zebra har omkring firs striber. De sidder også på manken og ørerne.',kildeDid:K.zebraStriber,
  quiz:Q('HVAD SPISER ZEBRAEN MEST?',[{n:'HØ OG GRÆS',s:'f_hoe'},{n:'FISK',s:'f_fisk'},{n:'KØD',s:'f_koed'}],0,
   'ZEBRAEN SPISER MEST GRÆS. I ZOO FÅR DEN HØ.',K.zebra,
   'Quizkassen! Hvad spiser zebraen mest? Hø og græs, fisk eller kød? Tryk på et billede.',
   'Rigtigt! Zebraen spiser mest græs og hø. Du får et ekstra hjerte.',
   'Ikke helt. Zebraen spiser mest græs og hø.')},
 arktis1:{navn:'PINGVINBUGTEN',kort:'PINGVINEN VIL HAVE SMÅ FISK, OG SÆLEN VIL HAVE SILD. PAS PÅ MÅGERNE.',
  say:'Her er koldt. Pingvinen og sælen venter på fisk.',
  did:'DER BOR INGEN PINGVINER I ARKTIS. PINGVINER OG ISBJØRNE MØDES ALDRIG I NATUREN.',
  sayDid:'Der bor ingen pingviner i Arktis. Pingviner og isbjørne mødes aldrig i naturen.',kildeDid:K.pingvinArktis,
  quiz:Q('HVAD SPISER PINGVINEN?',[{n:'BAMBUS',s:'f_bambus'},{n:'HØ',s:'f_hoe'},{n:'FISK',s:'f_sild'}],2,
   'PINGVINEN SPISER SMÅ FISK SOM SILD OG LODDE.',K.pingvin,
   'Quizkassen! Hvad spiser pingvinen? Bambus, hø eller fisk? Tryk på et billede.',
   'Rigtigt! Pingvinen spiser fisk. Du får et ekstra hjerte.',
   'Ikke helt. Pingvinen spiser fisk.')},
 arktis2:{navn:'ISHAVET',kort:'SÆLEN VIL HAVE SILD, OG ISBJØRNEN VIL HAVE KØD. DE SMÅ FISK ER TIL PINGVINERNE.',
  say:'Sælen og isbjørnen er sultne.',
  did:'SÆLEN KAN BLIVE UNDER VANDET I OP TIL EN HALV TIME.',
  sayDid:'Sælen kan blive under vandet i op til en halv time.',kildeDid:K.saelIs,
  quiz:Q('HVAD HJÆLPER SÆLEN MED AT FINDE VEJ?',[{n:'KNURHÅRENE',s:'q_knurhaar'},{n:'HALEN',s:'q_saelhale'}],0,
   'SÆLEN FINDER VEJ I VANDET MED SINE FØLSOMME KNURHÅR.',K.saelKnurhaar,
   'Quizkassen! Hvad hjælper sælen med at finde vej i vandet? Knurhårene eller halen? Tryk på et billede.',
   'Rigtigt! Sælen finder vej med knurhårene. Du får et ekstra hjerte.',
   'Ikke helt. Sælen finder vej med knurhårene.')},
 arktis3:{navn:'ISBJØRNENS KYST',kort:'SIDSTE BANE. ALLE DYRENE VED HAVET SKAL HAVE MAD.',
  say:'Sidste bane. Alle dyrene ved havet skal have mad.',
  did:'ISBJØRNENS PELSHÅR ER HULE OG FYLDT MED LUFT. DET HJÆLPER MED AT HOLDE PÅ VARMEN.',
  sayDid:'Isbjørnens pelshår er hule og fyldt med luft. Det hjælper med at holde på varmen.',kildeDid:K.isbjoernHud,
  quiz:Q('HVILKEN FARVE HAR ISBJØRNENS HUD?',[{n:'HVID',s:'q_hud_hvid'},{n:'SORT',s:'q_hud_sort'},{n:'LYSERØD',s:'q_hud_lys'}],1,
   'UNDER DEN LYSE PELS ER ISBJØRNENS HUD SORT.',K.isbjoernHud,
   'Quizkassen! Hvilken farve har isbjørnens hud under pelsen? Hvid, sort eller lyserød? Tryk på et billede.',
   'Rigtigt! Isbjørnens hud er sort. Du får et ekstra hjerte.',
   'Ikke helt. Under den lyse pels er isbjørnens hud sort.')}};

/* faste tekster. vis: vises på skærmen. say: læses op. Behold nøglerne */
OD.TXT={
 vis:{
  titel:['FODRETID','I ZOO'],
  vaelg:['VÆLG DIN','DYREPASSER'],
  kort:['VÆLG','EN BANE'],
  slut:['ALLE DYRENE','ER MÆTTE!'],
  bog:'DYREBOG',
  oevebane:'ØVEBANEN',
  mission:'HENT FODER OG GIV DET TIL DYRENE',
  fugl:'RING MED KLOKKEN',
  gaest:'RING, SÅ GÅR GÆSTERNE TIL SIDE',
  krat:'KØR UDEN OM BUSKENE',
  poter:'10 POTER GIVER ET EKSTRA HJERTE',
  toast:{flot:'FLOT!',saadan:'SÅDAN!',mums:'MUMS!',nej:'NEJ TAK',proev:'PRØV IGEN',ding:'DING DING!',godt:'GODT KØRT!',hjerte:'+1 HJERTE'},
  tut:{move:'SWIPE OP ELLER NED',moveKey:'PIL OP ELLER PIL NED',hent:'KØR IND I KASSEN OG HENT FODER',fodr:'GIV DYRET DET, DER ER I BOBLEN',
   valg:'SE I BOBLEN. VÆLG DET RIGTIGE FODER',fare:'KØR UDEN OM VANDPYTTERNE',klokke:'TRYK PÅ KLOKKEN',klokkeKey:'TRYK PÅ MELLEMRUM',quiz:'KØR IND I QUIZKASSEN'}},
 say:{
  klar:'Klar?',
  mission:'Hent foder i kasserne, og kør det hen til dyrene. Se i boblen, hvad dyret vil have.',
  fugl:'Der er fugle på stien. Ring med klokken, så flytter de sig.',
  gaest:'Der er gæster på stien. Ring med klokken, så går de til side.',
  krat:'Pas på buskene. Kør uden om.',
  poter:'Saml de gyldne poter. Ti poter giver et ekstra hjerte.',
  poteHjerte:'Ti poter! Du får et ekstra hjerte.',
  proevIgen:'Prøv igen. Du kan godt!',
  stjerner:['','Bane klaret! Du fik én stjerne.','Bane klaret! Du fik to stjerner.','Bane klaret! Du fik tre stjerner.'],
  vidste:'Vidste du?',
  nytMaerke:'Du fik et nyt klistermærke til dyrebogen.',
  vaelg:'Vælg din dyrepasser. Tryk på den, du bedst kan lide.',
  laast:'Den bane er låst. Klar banen før den først.',
  kort:'Vælg en bane.',
  kortStart:'Tryk på den første bane. Så starter vi.',
  kortSlut:'Alle dyrene er mætte! Du kan spille banerne igen og samle flere stjerner.',
  slut:'Alle dyrene er mætte! Tak for hjælpen.',
  ny:'Vil du starte forfra med en ny dyrepasser? Så bliver dine stjerner og klistermærker slettet. Hold fingeren på den røde knap. Eller tryk tilbage.',
  bog:'Dyrebogen! Her er de dyr, du har fodret. Tryk på et dyr.',
  bogTom:'Det dyr har du ikke fodret endnu.',
  tut:{
   intro:'Klar? Hjælp dyrepasseren med at fodre dyrene.',
   move:'Stryg op eller ned for at skifte sti.',
   moveKey:'Brug pil op og pil ned for at skifte sti.',
   hent:'Kør ind i kassen og hent bambus.',
   fodr:'Kør hen til den røde panda og giv den bambus.',
   valg:'Se i boblen. Tigeren vil have kød. Hent det rigtige foder.',
   fare:'Pas på vandpytterne. Kør uden om.',
   klokke:'Ænderne står på stien. Tryk på klokken.',
   klokkeKey:'Ænderne står på stien. Tryk på mellemrum.',
   quiz:'Kør ind i quizkassen.',
   slut:'Godt klaret!'}}};
})();
