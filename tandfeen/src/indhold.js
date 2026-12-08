/* ============================================================
   TANDFEEN · indhold.js (ejes af Opus)
   ALLE tekster ét sted: det, der står på skærmen, og det, der læses op.
   Nøglerne (strukturen) må ikke ændres. Se KONTRAKT.md afsnit 7.

   REGLER
   * Tekst på skærmen med STORE bogstaver. Tegn: A til Å, 0 til 9, mellemrum og . , ! ? : / + %
   * Alt, der læses op, står i felter, hvis navn starter med "say" eller slutter på "Say".
     Hver tekst bliver til én lydfil (tools/replikker.cjs samler dem).
   * Ingen tal med cifre i replikker. Ingen tankestreger eller bindestreger.

   FAKTA OG KILDER (tjekket 27/11 og 3/12 2026). kilde står ved hver bane og quiz.
   sundhed.dk: Tænder (20 mælketænder, 32 blivende, emaljen er den hårdeste struktur,
     mælketænderne falder ud mellem 6 og 12 år), Barnets første tænder (første tand ofte
     ved 6 til 8 måneder, børst to gange dagligt, fluorid styrker emaljen, bakterier laver
     syre af sukker, slik og kiks sidder længe i tænderne, voksen hjælper til 10 til 12 år).
   Tandlægeforeningen: børst morgen og aften med fluortandpasta.
   Aarhus Universitet, IOOS 2025: tandpasta svarende til lillefingerneglen, en voksen hjælper til 10 til 12 år.
   lex.dk: Tandbørstning (to minutter), Emalje, Elefant og Narhval.
   De officielle kostråd (Fødevarestyrelsen, borger.dk): Sluk tørsten i vand.
   Kommunal tandpleje (Hjørring, Tandplejen: drikke, 2021): sodavand har både sukker og syre.
   MADPAKKEN (v1.4, tjekket 8/12 2026): figenstænger og søde kiks er farer i Parken (bane 5) og i Tandslottet (bane 9).
     Tandlægeforeningen (formand Susanne Kleist, gengivet på kemifokus.dk): en figenstang uden tilsat sukker er næsten
     50 % sukkerarter, den klistrer til tænderne, og sukkeret fra figenstangen eller chokoladekiksen sidder på tænderne
     til tandbørstningen om aftenen. madensverden.dk: figenstænger har 57 til 59 g sukker pr. 100 g.
     Kilden er ikke Tandlægeforeningens egen side, så det står som spørgsmål til kunden i SPOERGSMAAL.md.
     Parkens Vidste du er derfor den om slik og kiks fra sundhed.dk (byttet med Slikskovens om elefanten).
     Ingen nye replikker: Parkens oplæsning er den samme som i v1.3.
   ============================================================ */
window.TF_INDHOLD={
 /* de fire feer. navn vises og læses op. om er en kort linje på kortet (højst 18 tegn) */
 feer:[
  {navn:'LUNA',say:'Luna.',om:'ELSKER MÅNESKIN'},
  {navn:'STELLA',say:'Stella.',om:'SAMLER STJERNER'},
  {navn:'MYNTE',say:'Mynte.',om:'DUFTER AF MYNTE'},
  {navn:'SOLVEJ',say:'Solvej.',om:'ELSKER SOLOPGANG'}],
 verdener:[
  {name:'HJEMME',short:'HJEMME'},
  {name:'BYEN OM NATTEN',short:'BYEN'},
  {name:'FEERNES LAND',short:'FEERNES LAND'}],

 /* tekst på skærmene (læses ikke op) */
 tekst:{
  titel:'TANDFEEN',
  vaelg:['VÆLG DIN','TANDFE'],
  kort:'VÆLG EN BANE',
  slut:['ALLE TÆNDER','ER KOMMET HJEM!'],
  tak:'TAK FOR HJÆLPEN',
  oevebanen:'ØVEBANEN',
  boerstRos:'SÅ RENT!',
  tandFri:'TANDEN ER FRI!',
  ros:['FLOT!','SÅDAN!','GODT FLØJET!'],
  album:'TANDALBUM',
  boersteur:'BØRSTEUR',
  nySpiller:['STJERNER OG KLISTERMÆRKER','PÅ DENNE TELEFON BLIVER SLETTET.']},

 /* faste replikker */
 say:{
  klar:'Klar?',
  proevIgen:'Prøv igen. Du kan godt!',
  maalerFuld:'Børstemåleren er fuld! Tryk, så børster feen bakterierne væk.',
  tandFri:'Tanden er fri!',
  vaelgFe:'Vælg din tandfe. Tryk på den, du bedst kan lide.',
  laast:'Den bane er låst endnu. Klar banen før, så åbner den.',
  vaelgBane:'Vælg en bane.',
  foersteBane:'Tryk på den første bane. Så flyver vi.',
  altKlaret:'Alle tænder er kommet hjem! Du kan flyve banerne igen og samle flere stjerner.',
  slut:'Alle mælketænderne er kommet hjem til Tandslottet. Tak for hjælpen!',
  klaret:'Bane klaret!',
  stjerner:['Du fik én stjerne.','Du fik to stjerner.','Du fik tre stjerner.'],
  vidsteDu:'Vidste du?',
  nySpiller:'Vil du starte forfra med en ny tandfe? Så bliver dine stjerner og klistermærker slettet. Hold fingeren på den røde knap. Eller tryk tilbage.',
  album:'Her er dit tandalbum. Du får et klistermærke for hver bane. Tryk på et mærke og hør mere.',
  albumTom:'Det mærke har du ikke endnu. Klar banen, så får du det.',
  albumUrTom:'Det mærke får du, når du har børstet tænder sammen med børsteuret.',
  albumUr:'Det mærke fik du, fordi du børstede tænder med børsteuret. Flot!'},

 /* øvebanens trin (bane 1). txt er billedinstruktionens tekst */
 oeve:{
  intro:{say:'Hej! Hjælp tandfeen med at samle mælketænderne.'},
  move:{txt:'SWIPE OP ELLER NED',txtKey:'PIL OP ELLER PIL NED',sayTouch:'Stryg op eller ned for at flyve.',sayKey:'Brug pil op og pil ned for at flyve.'},
  tand:{txt:'SAML MÆLKETÆNDERNE',say:'Flyv ind i mælketænderne og saml dem.'},
  fare:{txt:'UNDGÅ BAKTERIER OG SLIK',say:'Pas på! Bakterier og slik koster et hjerte. Flyv udenom.'},
  maaler:{txt:'SAML TANDBØRSTER OG TANDPASTA',say:'Saml tandbørster og tandpasta, til børstemåleren er fuld.'},
  boerst:{txt:'TRYK OG BØRST BAKTERIERNE VÆK!',say:'Nu er børstemåleren fuld! Tryk, så børster feen bakterierne væk.'},
  quiz:{txt:'FLYV IND I QUIZBOBLEN',say:'Flyv ind i quizboblen.'},
  slut:{say:'Godt klaret! Nu kan du flyve selv.'}},

 /* børstelegen efter hver bane */
 leg:{
  pasta:{txt:'TRYK: EN LILLE KLAT TANDPASTA',say:'Nu børster vi tænder. Først tandpasta. Tryk én gang. Kun en lille klat, så stor som din lillefingernegl.'},
  kvarter:[
   {txt:'BØRST OPPE I VENSTRE SIDE',say:'Stryg frem og tilbage. Børst oppe i venstre side.'},
   {txt:'BØRST OPPE I HØJRE SIDE',say:'Flot! Nu oppe i højre side.'},
   {txt:'BØRST NEDE I VENSTRE SIDE',say:'Sådan! Nu nede i venstre side.'},
   {txt:'BØRST NEDE I HØJRE SIDE',say:'Næsten færdig. Nu nede i højre side.'}],
  slut:{txt:'TÆNDERNE ER RENE!',say:'Flot! Tænderne er rene og blanke. Du får et klistermærke.'}},

 /* børsteuret: to minutter derhjemme, morgen og aften */
 ur:{
  klar:{txt:'FIND DIN TANDBØRSTE OG TRYK',say:'Find din tandbørste og en lille klat tandpasta. Få en voksen til at hjælpe. Tryk på den store knap, så børster vi sammen.'},
  kvarter:[
   {txt:'OPPE I VENSTRE SIDE',say:'Nu børster vi oppe i venstre side.'},
   {txt:'OPPE I HØJRE SIDE',say:'Nu børster vi oppe i højre side.'},
   {txt:'NEDE I VENSTRE SIDE',say:'Nu børster vi nede i venstre side.'},
   {txt:'NEDE I HØJRE SIDE',say:'Til sidst børster vi nede i højre side.'}],
  slut:{txt:'FLOT! NU ER TÆNDERNE RENE',say:'Flot! Nu er tænderne rene. Spyt tandpastaen ud.'}},

 /* de ni baner. Vidste du og quiz har hver deres kilde */
 baner:{
  bad:{name:'BADEVÆRELSET',d:'ØVEBANEN. LÆR AT FLYVE, SAMLE TÆNDER OG BØRSTE.',
   did:'DEN FØRSTE MÆLKETAND KOMMER TIT, NÅR EN BABY ER CIRKA ET HALVT ÅR.',didSay:'Den første mælketand kommer tit, når en baby er cirka et halvt år.',
   kilde:'sundhed.dk, Barnets første tænder: den første tand kommer ofte ved 6 til 8 måneder',
   quiz:{q:'HVAD BØRSTER VI TÆNDER MED?',say:'Quizboblen! Hvad børster vi tænder med? En ske eller en tandbørste? Tryk på et billede.',
    a:[{n:'SKE',s:'qSke'},{n:'TANDBØRSTE',s:'qBoerste'}],ok:1,
    fact:'MED EN TANDBØRSTE OG TANDPASTA MED FLUOR. MORGEN OG AFTEN.',kilde:'Tandlægeforeningen: børst morgen og aften med fluortandpasta',
    sayOk:'Rigtigt! Vi børster med en tandbørste og tandpasta med fluor. Du får et ekstra hjerte.',sayNo:'Ikke helt. Vi børster med en tandbørste og tandpasta med fluor.'}},
  vaerelse:{name:'BØRNEVÆRELSET',d:'ALLE SOVER. SAML MÆLKETÆNDERNE STILLE OG ROLIGT.',
   say:'Alle sover. Flyv stille og saml mælketænderne.',
   mission:{text:'SAML MÆLKETÆNDERNE',say:'Saml så mange mælketænder, du kan. Flyv udenom bakterier og bolsjer.'},
   did:'MÆLKETÆNDERNE BEGYNDER AT FALDE UD, NÅR DU ER CIRKA 6 ÅR.',didSay:'Mælketænderne begynder at falde ud, når du er cirka seks år.',
   kilde:'sundhed.dk, Tænder: de blivende tænder kommer fra cirka 6 år, mælketænderne falder ud mellem 6 og 12 år',
   quiz:{q:'HVEM HJÆLPER DIG MED AT BØRSTE?',say:'Quizboblen! Hvem skal hjælpe dig med at børste tænder? En voksen eller bamsen? Tryk på et billede.',
    a:[{n:'EN VOKSEN',s:'qVoksen'},{n:'BAMSEN',s:'qBamse'}],ok:0,
    fact:'EN VOKSEN HJÆLPER DIG MED AT BØRSTE, TIL DU ER CIRKA 10 ÅR.',kilde:'Aarhus Universitet, IOOS 2025, og sundhed.dk: en voksen hjælper, til barnet er 10 til 12 år',
    sayOk:'Rigtigt! En voksen hjælper dig med at børste, til du er cirka ti år. Du får et ekstra hjerte.',sayNo:'Ikke helt. Bamsen er sød, men det er en voksen, der hjælper dig med at børste.'}},
  tage:{name:'OVER TAGENE',d:'FLYV OVER BYENS TAGE, OG BØRST BAKTERIERNE VÆK.',
   say:'Nu flyver vi ud over tagene.',
   mission:{text:'BØRST BAKTERIERNE VÆK',say:'Saml tandbørster og tandpasta. Når måleren er fuld, trykker du og børster bakterierne væk.'},
   did:'EMALJEN YDERST PÅ TÆNDERNE ER DET HÅRDESTE I HELE KROPPEN.',didSay:'Emaljen yderst på tænderne er det hårdeste i hele kroppen.',
   kilde:'sundhed.dk, Tænder, og lex.dk, Emalje: emaljen er kroppens hårdeste væv',
   quiz:{q:'HVOR MANGE MÆLKETÆNDER HAR BØRN?',say:'Quizboblen! Hvor mange mælketænder har børn? Tyve eller ti? Tryk på et billede.',
    a:[{n:'20',s:'qTyve'},{n:'10',s:'qTi'}],ok:0,
    fact:'BØRN HAR 20 MÆLKETÆNDER. 10 FOROVEN OG 10 FORNEDEN.',kilde:'sundhed.dk, Tænder: 20 mælketænder, 10 i hver kæbe',
    sayOk:'Rigtigt! Børn har tyve mælketænder. Ti foroven og ti forneden. Du får et ekstra hjerte.',sayNo:'Ikke helt. Børn har tyve mælketænder. Ti foroven og ti forneden.'}},
  gaden:{name:'GADEN',d:'BYEN SOVER. SAML TÆNDER MELLEM GADELYGTERNE.',
   say:'Byen sover. Flyv stille gennem gaden.',
   mission:{text:'SAML MÆLKETÆNDERNE',say:'Saml mælketænderne. Pas på slikkepinde og sodavandsbobler.'},
   did:'BØRST TÆNDER I CIRKA TO MINUTTER. BØRSTEURET HJÆLPER DIG.',didSay:'Børst tænder i cirka to minutter. Børsteuret hjælper dig.',
   kilde:'lex.dk, Tandbørstning: det anbefales at børste i to minutter',
   quiz:{q:'HVORNÅR BØRSTER VI TÆNDER?',say:'Quizboblen! Hvornår børster vi tænder? Kun om morgenen, eller både morgen og aften? Tryk på et billede.',
    a:[{n:'KUN MORGEN',s:'qSol'},{n:'MORGEN+AFTEN',s:'qSolMaane'}],ok:1,
    fact:'VI BØRSTER TÆNDER TO GANGE OM DAGEN: MORGEN OG AFTEN.',kilde:'Tandlægeforeningen og sundhed.dk: børst to gange dagligt, morgen og aften',
    sayOk:'Rigtigt! Vi børster tænder både morgen og aften. Du får et ekstra hjerte.',sayNo:'Ikke helt. Vi børster tænder både morgen og aften.'}},
  parken:{name:'PARKEN',d:'NOGEN HAR GLEMT MADPAKKEN. FLYV UDENOM FIGENSTÆNGER OG SØDE KIKS.',
   say:'Nogle tænder sidder fast i klistret slik. Flyv ind i dem og gør dem fri.',
   mission:{text:'BEFRI DE KLISTREDE TÆNDER',say:'Flyv ind i de klistrede tænder. Så gør feen dem fri.'},
   did:'SLIK OG KIKS SIDDER LÆNGE PÅ TÆNDERNE. SÅ HAR BAKTERIERNE GOD TID.',didSay:'Slik og kiks sidder længe på tænderne. Så har bakterierne god tid.',
   kilde:'sundhed.dk, Barnets første tænder: slik og kiks sidder længe i tænderne',
   quiz:{q:'HVAD KAN BAKTERIERNE BEDST LIDE?',say:'Quizboblen! Hvad kan bakterierne bedst lide? Gulerod, vand eller slik? Tryk på et billede.',
    a:[{n:'GULEROD',s:'qGulerod'},{n:'VAND',s:'qVand'},{n:'SLIK',s:'bolsje'}],ok:2,
    fact:'BAKTERIERNE LAVER SYRE AF SUKKER. SYREN KAN LAVE HULLER I TÆNDERNE.',kilde:'sundhed.dk, Barnets første tænder og Caries hos børn: bakterier omdanner sukker til syre, der kan give huller',
    sayOk:'Rigtigt! Bakterierne elsker sukker. De laver syre af det, og syren kan lave huller i tænderne. Du får et ekstra hjerte.',sayNo:'Ikke helt. Bakterierne elsker sukker. De laver syre af det, og syren kan lave huller i tænderne.'}},
  havnen:{name:'HAVNEN',d:'KÆMPEBAKTERIEN VENTER VED HAVNEN. SAML TANDPASTA.',
   say:'Vi er ved havnen. Saml mælketænderne.',
   mission:{text:'SAML MÆLKETÆNDERNE',say:'Saml mælketænderne. Pas på bobler og bakterier.'},
   boss:{name:'KÆMPEBAKTERIEN',say:'Kæmpebakterien! Saml tandbørster og tandpasta, så bliver den mindre og mindre.',winTxt:'SÅ RENT!',winSay:'Kæmpebakterien er børstet væk! Sikke rent.'},
   did:'FLUOR I TANDPASTAEN GØR EMALJEN STÆRKERE, SÅ DER KOMMER FÆRRE HULLER.',didSay:'Fluor i tandpastaen gør emaljen stærkere, så der kommer færre huller.',
   kilde:'sundhed.dk, Barnets første tænder: fluorid styrker tændernes emalje, så risikoen for huller bliver mindre',
   quiz:{q:'HVILKET DYR HAR EN LANG TAND?',say:'Quizboblen! Hvilket dyr har en lang tand, der ligner et horn? Mågen, krabben eller narhvalen? Tryk på et billede.',
    a:[{n:'MÅGE',s:'qMaage'},{n:'KRABBE',s:'qKrabbe'},{n:'NARHVAL',s:'qNarhval'}],ok:2,
    fact:'NARHVALENS LANGE STØDTAND ER EN RIGTIG TAND.',kilde:'lex.dk, Narhval: stødtanden er en tand',
    sayOk:'Rigtigt! Narhvalens lange stødtand er en rigtig tand. Du får et ekstra hjerte.',sayNo:'Ikke helt. Det er narhvalen. Dens lange stødtand er en rigtig tand.'}},
  slikskov:{name:'SLIKSKOVEN',d:'SVÆR BANE. GØR TÆNDERNE FRI AF DET KLISTREDE SLIK.',
   say:'Velkommen til Slikskoven. Her er der klistret slik overalt.',
   mission:{text:'BEFRI DE KLISTREDE TÆNDER',say:'Flyv ind i de klistrede tænder og gør dem fri. Pas på slikkepinde og karameller.'},
   did:'ELEFANTENS LANGE STØDTÆNDER ER FAKTISK TO STORE FORTÆNDER.',didSay:'Elefantens lange stødtænder er faktisk to store fortænder.',
   kilde:'lex.dk, Elefanter: stødtænderne er fortænder',
   quiz:{q:'HVOR MEGET TANDPASTA SKAL DER PÅ?',say:'Quizboblen! Hvor meget tandpasta skal der på børsten? En lille klat eller en kæmpe klat? Tryk på et billede.',
    a:[{n:'LILLE KLAT',s:'qKlat'},{n:'KÆMPE KLAT',s:'qMeget'}],ok:0,
    fact:'EN LILLE KLAT ER NOK. SÅ STOR SOM DIN LILLEFINGERNEGL.',kilde:'Aarhus Universitet, IOOS 2025, og sundhed.dk: en klat på størrelse med barnets lillefingernegl',
    sayOk:'Rigtigt! En lille klat er nok. Så stor som din lillefingernegl. Du får et ekstra hjerte.',sayNo:'Ikke helt. En lille klat er nok. Så stor som din lillefingernegl.'}},
  sodavand:{name:'SODAVANDSSØEN',d:'SVÆR BANE. BOBLERNE DRIVER HURTIGT OVER SØEN.',
   say:'Sodavandssøen bobler. Hold øje med de store bobler.',
   mission:{text:'BØRST BOBLERNE VÆK',say:'Saml tandbørster og tandpasta. Tryk, når måleren er fuld, og børst boblerne væk.'},
   did:'SODAVAND HAR BÅDE SUKKER OG SYRE. BEGGE DELE ER HÅRDE VED TÆNDERNE.',didSay:'Sodavand har både sukker og syre. Begge dele er hårde ved tænderne.',
   kilde:'Kommunal tandpleje (Hjørring, Tandplejen: drikke, 2021): sukker giver huller, syre giver syreskader',
   quiz:{q:'HVAD ER BEDST, NÅR DU ER TØRSTIG?',say:'Quizboblen! Hvad er bedst, når du er tørstig? Sodavand eller vand? Tryk på et billede.',
    a:[{n:'SODAVAND',s:'qSodavand'},{n:'VAND',s:'qVand'}],ok:1,
    fact:'VAND ER DET BEDSTE, NÅR DU ER TØRSTIG.',kilde:'De officielle kostråd (Fødevarestyrelsen, borger.dk): Sluk tørsten i vand',
    sayOk:'Rigtigt! Vand er det bedste, når du er tørstig. Du får et ekstra hjerte.',sayNo:'Ikke helt. Vand er det bedste, når du er tørstig.'}},
  slot:{name:'TANDSLOTTET',d:'DEN SVÆRESTE BANE. SAML NØGLERNE, OG BRING TÆNDERNE HJEM.',
   say:'Der er Tandslottet! Nu skal tænderne hjem.',
   mission:{text:'SAML MÆLKETÆNDERNE',say:'Saml de sidste mælketænder på vejen til slottet.'},
   boss:{name:'SLOTTETS PORT',say:'Porten er låst! Saml de gyldne nøgler.',winTxt:'PORTEN ER ÅBEN!',winSay:'Porten er åben! Nu er alle tænderne hjemme.'},
   did:'EN VOKSEN HAR 32 TÆNDER. DET ER 12 FLERE END ET BARN.',didSay:'En voksen har toogtredive tænder. Det er tolv flere end et barn.',
   kilde:'sundhed.dk, Tænder: 32 blivende tænder og 20 mælketænder',
   quiz:{q:'HVAD KOMMER, NÅR TANDEN FALDER UD?',say:'Quizboblen! Hvad kommer der, når en mælketand falder ud? Et bolsje, en ny tand eller en boble? Tryk på et billede.',
    a:[{n:'ET BOLSJE',s:'bolsje'},{n:'EN NY TAND',s:'qNyTand'},{n:'EN BOBLE',s:'boble'}],ok:1,
    fact:'NÅR EN MÆLKETAND FALDER UD, VOKSER DER EN NY, STOR TAND FREM.',kilde:'sundhed.dk, Tænder: de blivende tænder kommer i stedet for mælketænderne',
    sayOk:'Rigtigt! Der vokser en ny, stor tand frem. Du får et ekstra hjerte.',sayNo:'Ikke helt. Der vokser en ny, stor tand frem.'}}},
 /* FORÆLDRELÅS (laas.js). Tilføjet 3/12. Teksterne på forældreskærmen er til voksne og læses ikke op. */
 laas:{
  boerstSay:'Først børster vi tænder sammen med tandfeen.',
  spilSay:'Godt børstet! Nu må du spille.',
  tidSay:'Nu er tiden gået. Flyv banen færdig.',
  soverSay:'Tandfeen sover nu. Når solen kommer frem, er hun vågen igen.',
  vaagenSay:'Tandfeen er vågen! Kom og børst tænder.',
  voksenSay:'Det her er til en voksen.'
 }
};
