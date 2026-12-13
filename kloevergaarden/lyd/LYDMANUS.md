# Lydmanus: replikker til ElevenLabs

Stemme: Isabella (voice_id gIfqD5jrnhkFu8ENVbXC, københavnsk, rolig), model eleven_v4. Kaspers valg 30/11 2026. 269 filer lavet 30/11. Kløvergården har nu 690 filer (kg001 til kg690), kg247 til kg501 lavet 12/12, kg502 til kg541 (bogen med 39 kort) lavet 12/12 om aftenen. Kopier af alle filer ligger på Google Drive.

Hver linje: filnavn og teksten, som ElevenLabs læser. Hvor spillets tekst er anderledes (tal skrevet med bogstaver), står spillets tekst under. Spillet finder filen ud fra spillets tekst.

## Sådan bruges filerne

* Filerne ligger i `odderen/lyd/` (minikurser-web), `kloevergaarden/lyd/` og `lyd/` (pixellearning). Mono mp3, 64 kbit/s.
* Kortet fra tekst til fil står i `src/stemme-klip.js` (forsiden: `lyd/stemme-klip.js`). Afspilleren er `stemme.js`, samme fil alle tre steder.
* Spillet deler en replik i sætninger og spiller de længste stykker, der har en fil, efter hinanden. Fx "Bane klaret! Du fik én stjerne." og derefter "Vidste du? ...".
* Sætninger uden fil springes over. Har intet i replikken en fil (fx et navn, barnet selv har skrevet), bruges telefonens egen stemme som før.
* Nye replikker: tilføj dem her og i `stemme-klip.js`, lav filen med Isabella, og kør `tools/test_stemme.cjs`, som fanger replikker uden lyd.
* Lavet sådan: flere replikker i ét kald til ElevenLabs (with-timestamps via Zapier) med [long pause] imellem, og klippet ud efter tidsstemplerne.

## Ændret i spillene for at få faste replikker

* Odderen: "Klar, Alma?" er nu "Klar?". "Du mangler 12 skaller" er nu "Du har ikke skaller nok endnu". Slutskærmen siger kun "Havet er reddet! Tak for hjælpen." (tallene står stadig på skærmen).
* Kløvergården: "Velkommen tilbage, Alma" er nu "Velkommen tilbage". Mønter, kløverblade og m² læses ikke op som tal. "Du fik 35 mønter" er nu "Du fik mønter!".
* Navne (Kaspers beslutning 30/11): de faste navne, vi selv har lavet, læses op med Isabella: Ormen Otto, navneforslagene Alma, Karl, Ida, Noah, Freja og Malik, gårdnavnene Kløvergården, Solgården, Bakkegården, Engly og Bigården, odderne, områderne og spillenes navne. Navne, børn eller voksne selv skriver, læses ikke op. Så siger Otto bare "Hej!", og landmanden siger "Hej!" uden "Jeg hedder".


## Odderen redder havet (111 filer)

* **od001.mp3** Stryg op eller ned for at svømme.
* **od002.mp3** Brug pil op og pil ned for at svømme.
* **od003.mp3** Svøm ind i plastikken og saml den op.
* **od004.mp3** Saml skallerne. De er spillets penge.
* **od005.mp3** Pas på! Gopler, olie og net koster et hjerte.
* **od006.mp3** Krabben sidder fast i et net. Svøm hen og befri den.
* **od007.mp3** Saml plastik, til måleren er fuld.
* **od008.mp3** Måleren er fuld! Tryk på hvirvlen.
* **od009.mp3** Svøm ind i quizkassen.
* **od010.mp3** Godt klaret!
* **od011.mp3** Klar? Hjælp odderen med at rydde op i Øresund.
* **od012.mp3** Klar?
* **od013.mp3** Quizkassen! Hvad spiser havodderen? Plastikpose, søpindsvin eller gulerod? Tryk på et billede.
* **od014.mp3** Rigtigt! Havodderen spiser søpindsvin. Så kan tangskoven vokse. Du får et ekstra hjerte.
* **od015.mp3** Ikke helt. Havodderen spiser søpindsvin. Så kan tangskoven vokse.
* **od016.mp3** Plastik er ikke mad.
* **od017.mp3** Bundtrawlet er lige bag dig. Befri krabber og fladfisk.
* **od018.mp3** Svøm ind i nettene og befri dyrene. Pas på sten og net, ellers kommer trawlet tættere på.
* **od019.mp3** Quizkassen! Hvad er ålegræs? En fisk, en plante eller et net? Tryk på et billede.
* **od020.mp3** Rigtigt! Ålegræs er en plante med blomster. Det er ikke tang. Du får et ekstra hjerte.
* **od021.mp3** Ikke helt. Ålegræs er en plante med blomster. Det er ikke tang.
* **od022.mp3** Her bor havodderen. Spis søpindsvin, så kelpen kan vokse.
* **od023.mp3** Svøm ind i søpindsvinene og spis dem. Så vokser kelpen.
* **od024.mp3** Olietankeren lækker! Saml propperne og undgå olien.
* **od025.mp3** Tankeren er tæt! Kelpskoven er reddet.
* **od026.mp3** Quizkassen! Hvordan sover havodderen? På ryggen, i et træ eller i en hule? Tryk på et billede.
* **od027.mp3** Rigtigt! Havodderen sover på ryggen. Den vikler sig ind i tang eller holder en anden odder i poten, så den ikke driver væk. Du får et ekstra hjerte.
* **od028.mp3** Ikke helt. Havodderen sover på ryggen i vandet. Den vikler sig ind i tang, så den ikke driver væk.
* **od029.mp3** Floden løber stærkt. Saml plastikken, før den når havet.
* **od030.mp3** Saml plastikken, før floden bærer den væk. Pas på stammer og skyer af kviksølv.
* **od031.mp3** Quizkassen! Hvem svømmer mellem træerne i Amazonas? Hammerhaj, skildpadde eller floddelfin? Tryk på et billede.
* **od032.mp3** Rigtigt! I regntiden står skoven under vand. Så svømmer den lyserøde floddelfin mellem træerne. Du får et ekstra hjerte.
* **od033.mp3** Ikke helt. Det er den lyserøde floddelfin. Den svømmer mellem træerne, når skoven står under vand.
* **od034.mp3** Cikliderne sidder fast. Bid hul i net og poser, så de kommer fri.
* **od035.mp3** Svøm ind i nettene og poserne. Så bider odderen hul, og fiskene kommer fri.
* **od036.mp3** Quizkassen! Hvor passer cikliden på sine unger? I en pose, i munden eller i et træ? Tryk på et billede.
* **od037.mp3** Rigtigt! Mange ciklider bærer æg og unger i munden. Du får et ekstra hjerte.
* **od038.mp3** Ikke helt. Mange ciklider bærer æg og unger i munden.
* **od039.mp3** Her løber floden ud i havet. Stop plastikken!
* **od040.mp3** Saml så meget plastik, du kan. Det, der slipper forbi, ender i havet.
* **od041.mp3** Skraldeproppen spærrer floden! Saml stykkerne, så bliver den mindre.
* **od042.mp3** Proppen er væk! Floden løber fri.
* **od043.mp3** Quizkassen! Hvor kommer meget af havets plastik fra? Skyerne, fiskene eller floderne? Tryk på et billede.
* **od044.mp3** Rigtigt! Meget af plastikken i havet kommer med floderne. Det, du samler her, når aldrig havet. Du får et ekstra hjerte.
* **od045.mp3** Ikke helt. Meget af plastikken i havet kommer med floderne.
* **od046.mp3** Revet har mistet farven. Saml plastikken, så kommer farverne tilbage.
* **od047.mp3** Saml plastikken, så får revet farverne tilbage. Hajen er venlig, men svøm udenom.
* **od048.mp3** Quizkassen! Hvad gør korallerne hvide? Varmt vand, sne eller mælk? Tryk på et billede.
* **od049.mp3** Rigtigt! Når vandet bliver for varmt, bliver korallerne hvide. Du får et ekstra hjerte.
* **od050.mp3** Ikke helt. Det er for varmt vand, der gør korallerne hvide.
* **od051.mp3** Så meget plastik! Fyld nettet.
* **od052.mp3** Her flyder plastikken tæt. Saml alt, hvad du kan, og fyld nettet.
* **od053.mp3** Quizkassen! Hvad kan havskildpadden tro, at en plastikpose er? En sten, en gople eller en fisk? Tryk på et billede.
* **od054.mp3** Rigtigt! Havskildpadder spiser gopler, og en pose i vandet kan ligne en gople. Du får et ekstra hjerte.
* **od055.mp3** Ikke helt. Skildpadden kan tro, at posen er en gople. Den spiser gopler.
* **od056.mp3** Hammerhajerne sidder fast i spøgelsesnet. Bid dem fri.
* **od057.mp3** Svøm ind i nettene om hajerne. Så bider odderen dem fri.
* **od058.mp3** Kæmpenettet! Der sidder mange dyr fast. Befri dem ét for ét.
* **od059.mp3** Kæmpenettet er væk! Alle dyrene er fri.
* **od060.mp3** Quizkassen! Hvad er et spøgelsesnet? Et spøgelse, tang eller tabt fiskenet? Tryk på et billede.
* **od061.mp3** Rigtigt! Et spøgelsesnet er et tabt fiskenet. Det bliver ved med at fange dyr. Du får et ekstra hjerte.
* **od062.mp3** Ikke helt. Et spøgelsesnet er et tabt fiskenet, der bliver ved med at fange dyr.
* **od063.mp3** Vidste du? Havodderen spiser søpindsvin. Så kan tangskoven vokse.
* **od064.mp3** Vidste du? Ålegræs er børnehave for små fisk, krabber og snegle.
* **od065.mp3** Vidste du? Havodderen har en lomme under armen til mad, og den bruger sten som værktøj.
* **od066.mp3** Vidste du? Kæmpeodderen har en lys plet på halsen. Ingen to pletter er ens.
* **od067.mp3** Vidste du? Malawisøen har hundredvis af ciklider, der ikke findes nogen andre steder.
* **od068.mp3** Vidste du? Plastik forsvinder ikke. Det går i stykker og bliver til mikroplast.
* **od069.mp3** Vidste du? Et koral er tusindvis af små dyr, der bor sammen.
* **od070.mp3** Vidste du? Affaldsøen er ikke en ø, man kan gå på. Næsten halvdelen af den er gamle fiskenet.
* **od071.mp3** Vidste du? Hammerhajens brede hoved kan mærke bytte, der gemmer sig i sandet.
* **od072.mp3** Bane klaret! Du fik én stjerne.
* **od073.mp3** Bane klaret! Du fik to stjerner.
  * I spillet: Bane klaret! Du fik 2 stjerner.
* **od074.mp3** Bane klaret! Du fik tre stjerner.
  * I spillet: Bane klaret! Du fik 3 stjerner.
* **od075.mp3** Pas på trawlet! Skift bane.
* **od076.mp3** Din ven hjælper med at samle.
* **od077.mp3** Prøv igen. Du kan godt!
* **od078.mp3** Vil du starte forfra med en ny odder? Så bliver dine stjerner og skaller slettet. Hold fingeren på den røde knap. Eller tryk tilbage.
* **od079.mp3** Havodder
* **od080.mp3** Kæmpeodder
* **od081.mp3** Dværgodder
* **od082.mp3** Vælg din odder. Tryk på den, du bedst kan lide.
* **od083.mp3** Den bane er låst. Klar banen før den først.
* **od084.mp3** Havet er reddet! Du kan spille banerne igen og samle flere stjerner.
* **od085.mp3** Vælg en bane.
* **od086.mp3** Tryk på bane et. Så starter vi.
* **od087.mp3** Butikken! Her kan du bruge dine skaller på pynt til odderen. Tryk på en ting for at prøve den.
* **od088.mp3** Du har ikke skaller nok endnu. Spil en bane mere, så finder du flere.
* **od089.mp3** Havet er reddet! Tak for hjælpen.
* **od090.mp3** Krabben er fri!
* **od091.mp3** Fisken er fri!
* **od092.mp3** Fladfisken er fri!
* **od093.mp3** Skildpadden er fri!
* **od094.mp3** Delfinen er fri!
* **od095.mp3** Hajen er fri!
* **od096.mp3** Tangkrone. Tangskove giver ly og mad til mange dyr. De optager også C O to fra luften.
  * I spillet: Tangkrone. Tangskove giver ly og mad til mange dyr. De optager også CO2 fra luften.
* **od097.mp3** Flot! Nu har odderen en tangkrone på.
* **od098.mp3** Søstjerne. En søstjerne kan få en ny arm, hvis den mister en.
* **od099.mp3** Flot! Nu har odderen en søstjerne på.
* **od100.mp3** Dykkerbriller. Havodderen kan lukke ører og næse, når den dykker.
* **od101.mp3** Flot! Nu har odderen dykkerbriller på.
* **od102.mp3** Hue. Havodderen har den tætteste pels af alle dyr. Den holder den varm i det kolde vand.
* **od103.mp3** Flot! Nu har odderen en hue på.
* **od104.mp3** Koral. Et koral er tusindvis af små dyr, der bor sammen. Det er ikke en plante.
* **od105.mp3** Flot! Nu har odderen en koral på.
* **od106.mp3** Søhest. Hos søhestene er det faren, der bærer ungerne i en lomme på maven.
* **od107.mp3** Flot! Nu har odderen en søhest på.
* **od108.mp3** Halstørklæde. Kæmpeodderen har en lys plet på halsen. Ingen to pletter er ens.
* **od109.mp3** Flot! Nu har odderen et halstørklæde på.
* **od110.mp3** Sten. Havodderen bruger en sten som værktøj, når den skal åbne muslinger.
* **od111.mp3** Flot! Nu har odderen en sten på.

## Kløvergården (690 filer)

* **kg001.mp3** Vil du starte en ny gård? Så bliver din gård, dine mønter og dine kløverblade slettet. Hold fingeren på den røde knap. Eller tryk på krydset.
* **kg002.mp3** Her er dine mønter, dine kløverblade og dine blomster.
* **kg003.mp3** Velkommen tilbage. Tryk på den gule knap for at spille videre.
* **kg004.mp3** Kløvergården. Tryk på den gule knap for at spille.
* **kg005.mp3** Her kan du se, hvor mange blomster du har sået.
* **kg006.mp3** Det tøj kan du købe i butikken.
* **kg007.mp3** Hvad skal din landmand hedde? Tryk på et navn, eller skriv selv.
* **kg008.mp3** Hvad skal gården hedde? Tryk på et navn, eller skriv selv.
* **kg009.mp3** Design din landmand. Tryk på terningen, eller vælg selv. Tryk på den gule knap, når du er klar.
* **kg010.mp3** Design din landmand.
* **kg011.mp3** Hud
* **kg012.mp3** Hår
* **kg013.mp3** Hat
* **kg014.mp3** Trøje
* **kg015.mp3** Overalls
* **kg016.mp3** Støvler
* **kg017.mp3** Særligt tøj
* **kg018.mp3** Blomsterstriben. Tryk for at så blomster.
* **kg019.mp3** Hvad vil du så?
* **kg020.mp3** Der er bladlus.
* **kg021.mp3** Jorden er træt.
* **kg022.mp3** Gårdbutikken. Tryk på sælg.
* **kg023.mp3** Gårdbutikken. Lageret er tomt. Høst noget først.
* **kg024.mp3** Du fik mønter!
* **kg025.mp3** Butikken. Her køber du ting til gården for mønter og kløverblade.
* **kg026.mp3** Den har du.
* **kg027.mp3** Sådan. Din landmand har fået nyt tøj på.
* **kg028.mp3** Rigtigt!
* **kg029.mp3** Ikke helt.
* **kg030.mp3** Det kort har du ikke fundet endnu.
* **kg031.mp3** Den åbner snart.
* **kg032.mp3** Du har råd. Tryk på lås op.
* **kg033.mp3** Du mangler lidt endnu.
* **kg034.mp3** Vil du springe øvebanen over?
* **kg035.mp3** Gårdskortet. Tryk på Marken for at passe din gård.
* **kg036.mp3** Gårdskortet. Hvor vil du hen?
* **kg037.mp3** Kløveren gav ekstra høst.
* **kg038.mp3** Jorden var træt. Du fik kun det halve.
* **kg039.mp3** Bladlusene spiste med. Du fik kun det halve.
* **kg040.mp3** Du har ikke mønter nok.
* **kg041.mp3** Det samme igen. Jorden bliver træt.
* **kg042.mp3** Mariehønsene spiser bladlusene.
* **kg043.mp3** Bladlus! Tryk på marken, så kommer mariehønsene.
* **kg044.mp3** Bladlus! Blomster lokker mariehøns til.
* **kg045.mp3** Hej!
* **kg046.mp3** Jeg er Ormen Otto. Tryk på marken.
* **kg047.mp3** Alma
* **kg048.mp3** Hej Alma!
* **kg049.mp3** Jeg hedder Alma.
* **kg050.mp3** Karl
* **kg051.mp3** Hej Karl!
* **kg052.mp3** Jeg hedder Karl.
* **kg053.mp3** Ida
* **kg054.mp3** Hej Ida!
* **kg055.mp3** Jeg hedder Ida.
* **kg056.mp3** Noah
* **kg057.mp3** Hej Noah!
* **kg058.mp3** Jeg hedder Noah.
* **kg059.mp3** Freja
* **kg060.mp3** Hej Freja!
* **kg061.mp3** Jeg hedder Freja.
* **kg062.mp3** Malik
* **kg063.mp3** Hej Malik!
* **kg064.mp3** Jeg hedder Malik.
* **kg065.mp3** Kløvergården
* **kg066.mp3** Solgården
* **kg067.mp3** Bakkegården
* **kg068.mp3** Engly
* **kg069.mp3** Bigården
* **kg070.mp3** Kløver.
* **kg071.mp3** Du har ikke mønter nok til kløver.
* **kg072.mp3** Hvede.
* **kg073.mp3** Du har ikke mønter nok til hvede.
* **kg074.mp3** Kartofler.
* **kg075.mp3** Du har ikke mønter nok til kartofler.
* **kg076.mp3** Kål.
* **kg077.mp3** Du har ikke mønter nok til kål.
* **kg078.mp3** Blomster.
* **kg079.mp3** Du har ikke mønter nok til blomster.
* **kg080.mp3** Marken
* **kg081.mp3** Marken. Her sår og høster du.
* **kg082.mp3** Frugthaven
* **kg083.mp3** Frugthaven. Her kommer æbletræer og bier.
* **kg084.mp3** Frugthaven er åben!
* **kg085.mp3** Skovkanten
* **kg086.mp3** Skovkanten. Her kommer køer og høns.
* **kg087.mp3** Skovkanten er åben!
* **kg088.mp3** Søen
* **kg089.mp3** Søen ligger i tåge. Den åbner senere.
* **kg090.mp3** Kompostbunke. Planterester bliver til ny jord. Den løfter en træt mark.
* **kg091.mp3** Kompostbunke står nu på gården.
* **kg092.mp3** Blomsterfrø. Så får du en blomsterstribe mere bag markerne.
* **kg093.mp3** Blomsterfrø til en stribe mere står nu på gården.
* **kg094.mp3** Bistade. Bierne flytter ind og er klar til Frugthaven.
* **kg095.mp3** Bistade står nu på gården.
* **kg096.mp3** Regntøj til din landmand.
* **kg097.mp3** Biavlerdragt til din landmand.
* **kg098.mp3** Hvad gør kløver godt for? Jorden, sneen eller taget?
* **kg099.mp3** Kløver henter kvælstof fra luften. Det bliver til mad i jorden.
* **kg100.mp3** Hvad vokser godt efter kløver? En snemand, korn eller svampe?
* **kg101.mp3** Et år med kløvergræs kan give hundrede til hundrede og halvtreds kilo kvælstof per hektar til det, der sås bagefter.
  * I spillet: Et år med kløvergræs kan give 100 til 150 kilo kvælstof pr. hektar til det, der sås bagefter.
* **kg102.mp3** Hvede år efter år. Hvordan har jorden det? Glad, kold eller træt?
* **kg103.mp3** Hvede efter hvede giver svampesygdomme som goldfodsyge. Så skift afgrøde.
* **kg104.mp3** Hvem flytter ind i blomsterstriben? Køer, mariehøns eller snemænd?
* **kg105.mp3** Blomsterstriber med mange slags blomster giver i snit halvfjerds procent flere dyr, der spiser skadedyrene.
  * I spillet: Blomsterstriber med mange slags blomster giver i snit 70 procent flere dyr, der spiser skadedyrene.
* **kg106.mp3** Æbletræet vil have en ven, så det kan give mange æbler. En ko, en høballe eller et æbletræ af en anden sort?
* **kg107.mp3** De fleste æbler skal have blomsterstøv fra en anden sort. Bierne bærer det fra træ til træ.
* **kg108.mp3** Før i tiden stod der roser ved vinen. Hvad viser de? At køerne er sultne, at der kommer sygdom, eller at det er jul?
* **kg109.mp3** Roser får meldug før vinen. Så kunne vinbonden nå at passe på druerne.
* **kg110.mp3** Hvor er økologiske køer om sommeren? På græs, i huset eller i søen?
* **kg111.mp3** Økologiske køer skal på græs mindst hundrede og halvtreds dage om året.
  * I spillet: Økologiske køer skal på græs mindst 150 dage om året.
* **kg112.mp3** Et gammelt træ er væltet. Hvad gør vi? Kører det i laden, lader det ligge, eller sælger det?
* **kg113.mp3** Mange truede insekter og svampe lever af dødt ved. Lad stammen ligge.
* **kg114.mp3** Hvad giver en økologisk landmand jorden at spise? Mønter, kompost eller sne?
* **kg115.mp3** Økologer bruger ikke kunstgødning og sprøjtegift. Jorden får mad fra kløver, gødning og kompost.
* **kg116.mp3** Hvem bærer blomsterstøv fra blomst til blomst? Bien, koen eller høen?
* **kg117.mp3** Bierne flytter blomsterstøv mellem blomsterne. Det giver frugt og frø.
* **kg118.mp3** Din bog. Du har samlet nul af ti kort.
  * I spillet: Din bog. Du har samlet 0 af 10 kort.
* **kg119.mp3** Din bog. Du har samlet ét af ti kort.
  * I spillet: Din bog. Du har samlet 1 af 10 kort.
* **kg120.mp3** Din bog. Du har samlet to af ti kort.
  * I spillet: Din bog. Du har samlet 2 af 10 kort.
* **kg121.mp3** Din bog. Du har samlet tre af ti kort.
  * I spillet: Din bog. Du har samlet 3 af 10 kort.
* **kg122.mp3** Din bog. Du har samlet fire af ti kort.
  * I spillet: Din bog. Du har samlet 4 af 10 kort.
* **kg123.mp3** Din bog. Du har samlet fem af ti kort.
  * I spillet: Din bog. Du har samlet 5 af 10 kort.
* **kg124.mp3** Din bog. Du har samlet seks af ti kort.
  * I spillet: Din bog. Du har samlet 6 af 10 kort.
* **kg125.mp3** Din bog. Du har samlet syv af ti kort.
  * I spillet: Din bog. Du har samlet 7 af 10 kort.
* **kg126.mp3** Din bog. Du har samlet otte af ti kort.
  * I spillet: Din bog. Du har samlet 8 af 10 kort.
* **kg127.mp3** Din bog. Du har samlet ni af ti kort.
  * I spillet: Din bog. Du har samlet 9 af 10 kort.
* **kg128.mp3** Din bog. Du har samlet ti af ti kort.
  * I spillet: Din bog. Du har samlet 10 af 10 kort.
* **kg129.mp3** Vi starter med kløver. Tryk på kløveren.
* **kg130.mp3** Nu vokser kløveren. Kløver giver jorden ny kraft.
* **kg131.mp3** Kløveren er klar! Tryk og høst.
* **kg132.mp3** Flot! Tryk på mønten og sælg din kløver.
* **kg133.mp3** Tryk på sælg.
* **kg134.mp3** Du fik mønter! Dem køber du frø for.
* **kg135.mp3** Så hvede, hvor kløveren stod. Tryk på marken.
* **kg136.mp3** Tryk på hveden.
* **kg137.mp3** Kløveren har gjort jorden stærk.
* **kg138.mp3** Hveden er klar. Høst den!
* **kg139.mp3** Se! Kløveren gav ekstra hvede.
* **kg140.mp3** Prøv at så hvede en gang til.
* **kg141.mp3** Tryk på hveden igen.
* **kg142.mp3** Hvede to år i træk. Jorden er træt. Se ormemåleren falde.
* **kg143.mp3** Høst hveden.
* **kg144.mp3** Kun det halve. Jorden vil have noget nyt næste gang.
* **kg145.mp3** Nu sår vi blomster. Tryk på striben.
* **kg146.mp3** Tryk på blomsterne.
* **kg147.mp3** Blomster lokker bier og mariehøns til.
* **kg148.mp3** Et kløverblad! Tryk og tag det.
* **kg149.mp3** Her er dit første kort.
* **kg150.mp3** Sådan passer man en økologisk gård. Kom med ud og se kortet!

### kg247 til kg501 (255 filer, 12/12 2026)

Indtalt 12/12 2026 med Isabella, eleven_v4, op til 34 sætninger pr. kald adskilt af "\n\n". Klippet ved stilheden nærmest tidsstemplerne. Én sætning pr. fil, så spillet kan sætte dem sammen. kg151 til kg246 (kløverkort og plager) står kun i `src/stemme-klip.js`.

Ottos rundvisninger og guider (KG.RUND.LINES og KG.GUIDE.LINES):

* **kg247.mp3** Det her er Frugthaven.
* **kg248.mp3** Her planter du æbletræer.
* **kg249.mp3** Tryk på plusset.
* **kg250.mp3** Plant en anden sort ved siden af.
* **kg251.mp3** Bierne bærer blomsterstøv fra træ til træ, så to sorter giver flere æbler.
* **kg252.mp3** Bierne her viser, hvor godt træerne bliver bestøvet.
* **kg253.mp3** Et bistade fra butikken giver fuld høst.
* **kg254.mp3** Du kan også plante bærbuske.
* **kg255.mp3** Tryk på et lille plus.
* **kg256.mp3** Når der kommer en boble over træet, trykker du og plukker æblerne.
* **kg257.mp3** Her bor hønsene.
* **kg258.mp3** Tryk på plusset og få din første høne.
* **kg259.mp3** Hønsene spiser hvede.
* **kg260.mp3** Tryk på boblen og giv dem mad.
* **kg261.mp3** Nu lægger hønsene æg.
* **kg262.mp3** Når boblen kommer, trykker du og samler æggene.
* **kg263.mp3** Gem hvede i laden, så de kan spise igen.
* **kg264.mp3** Nu kan du få får.
* **kg265.mp3** Tryk på plusset i folden.
* **kg266.mp3** Fårene spiser kløver.
* **kg267.mp3** Ulden vokser langsomt.
* **kg268.mp3** Når boblen kommer, klipper du fårene og får uld.
* **kg269.mp3** Gem kløver i laden, så de kan spise igen.
* **kg270.mp3** Nu kan du få løbeænder.
* **kg271.mp3** De bor ved Marken.
* **kg272.mp3** Løbeænderne spiser hvede.
* **kg273.mp3** Ænderne spiser snegle mellem rækkerne, så kål og jordbær kan gro.
* **kg274.mp3** Når boblen kommer, samler du æg.
* **kg275.mp3** Nu kan du få køer.
* **kg276.mp3** Køerne spiser kløver.
* **kg277.mp3** Når boblen kommer, samler du mælk.
* **kg278.mp3** Køerne giver også gødning til jorden.
* **kg279.mp3** Nu kan du få grise.
* **kg280.mp3** Grisene spiser kartofler.
* **kg281.mp3** Grisene roder i jorden og giver gødning.
* **kg282.mp3** Gødning gør en træt mark glad igen.
* **kg283.mp3** Den kan du først bygge senere.
* **kg284.mp3** Tryk på pilen og vælg en anden.
* **kg285.mp3** Den har du ikke råd til endnu.
* **kg286.mp3** Vælg en anden.
* **kg287.mp3** Den seddel er fuld.
* **kg288.mp3** Tryk på Lever, så får du mønter og erfaring.
* **kg289.mp3** Det, du høster, kommer i laden.
* **kg290.mp3** Tryk på laden.
* **kg291.mp3** Grøn er til at så igen.
* **kg292.mp3** Tryk på frøposen, eller træk et stykke derhen.
* **kg293.mp3** Gul er til salg.
* **kg294.mp3** Tryk på mønten med prisen, så sælger du resten.
* **kg295.mp3** Her bygger du hjælpere, der passer på afgrøderne uden gift.
* **kg296.mp3** De koster mønter.
* **kg297.mp3** Kom tilbage, når du har råd.
* **kg298.mp3** Tryk på en af dem.
* **kg299.mp3** Her hænger bestillingerne.
* **kg300.mp3** Hver seddel viser, hvad en kunde gerne vil have.
* **kg301.mp3** Det, du har i laden, tæller med, og bjælken fyldes, når du høster.
* **kg302.mp3** Her ligger alt, du har.
* **kg303.mp3** Tryk på en vare.
* **kg304.mp3** Kan du ikke lave en seddel, giver pilen en ny.
* **kg305.mp3** Nu bygger værkstedet.
* **kg306.mp3** Det bliver færdigt, også mens du er væk.
* **kg307.mp3** Der bygges én ting ad gangen.
* **kg308.mp3** Nu kan du bygge i værkstedet.
* **kg309.mp3** Tryk på værkstedet med hammeren.
* **kg310.mp3** Orange er til dyrene.
* **kg311.mp3** Tryk på dyret, eller træk et stykke derhen.
* **kg312.mp3** Siloen viser, hvor meget der er plads til.
* **kg313.mp3** Bliver den fuld, kan du bygge den større.
* **kg314.mp3** Det, du gemmer, bruger du selv.
* **kg315.mp3** Resten giver mønter.
* **kg316.mp3** Tryk på Byg.
* **kg317.mp3** Det koster mønter og tager lidt tid.

Laden, bestillinger, husene, værkstedet, dyrene og tøjet:

* **kg318.mp3** Du har ikke mønter nok til æg.
* **kg319.mp3** Æg.
* **kg320.mp3** Du har ikke mønter nok til mælk.
* **kg321.mp3** Mælk.
* **kg322.mp3** Her bor høns og køer.
* **kg323.mp3** Her står stuehuset og laden ved den lille sø.
* **kg324.mp3** Bierne bestøver æbletræerne og jordbærrene, så du får fuld høst.
* **kg325.mp3** Det giver kløverblade.
* **kg326.mp3** Ti kartofler lige i laden.
* **kg327.mp3** En æske med mariehøns.
* **kg328.mp3** Æske med mariehøns står nu på gården.
* **kg329.mp3** Den står vagt, så fuglene lader frøene være.
* **kg330.mp3** Laden.
* **kg331.mp3** Gem noget til at så igen og til dyrene.
* **kg332.mp3** Hvede kan sås igen, kan gives til høns og løbeænder, kan sælges.
* **kg333.mp3** Bestillinger.
* **kg334.mp3** Det, der ligger i laden, tæller med på sedlerne.
* **kg335.mp3** Få en høne.
* **kg336.mp3** Værkstedet.
* **kg337.mp3** Det tager tid, og der bygges én ting ad gangen.
* **kg338.mp3** Fuglekasserne bliver bygget.
* **kg339.mp3** Nu kan du dyrke kartofler.
* **kg340.mp3** Nu kan du bygge fuglekasser.
* **kg341.mp3** Nu kan du dyrke gulerødder.
* **kg342.mp3** Nu kan du bygge feromonfælder.
* **kg343.mp3** Så får du flere æbler.
* **kg344.mp3** Hønsene spiser hvede og lægger æg.
* **kg345.mp3** Køb en høne.
* **kg346.mp3** En høne flytter ind.
* **kg347.mp3** Laden gemmer nu hvede til foder.
* **kg348.mp3** Person
* **kg349.mp3** Tøj
* **kg350.mp3** Du får Frugthaven og en kurv med gaver.
* **kg351.mp3** Den blå bjælke øverst viser, hvornår du får nye ting.
* **kg352.mp3** Du sår med din egen såsæd fra laden.
* **kg353.mp3** Høsten ligger i laden.
* **kg354.mp3** Der gemmer du til at så igen og til dyrene, og resten kan du sælge.
* **kg355.mp3** Du får kløverblade.
* **kg356.mp3** De lokker bier og mariehøns til og giver kløverblade.
* **kg357.mp3** Her køber du ting og pynt til gården for mønter og kløverblade.
* **kg358.mp3** Giv dem mad, så giver de æg og mælk.

Resten (afgrøder, varer, butikken, øvebanen og gården):

* **kg359.mp3** Du har ikke mønter nok til gulerødder.
* **kg360.mp3** Gulerødder.
* **kg361.mp3** Du har ikke mønter nok til løg.
* **kg362.mp3** Løg.
* **kg363.mp3** Du har ikke mønter nok til tomater.
* **kg364.mp3** Tomater.
* **kg365.mp3** Du har ikke mønter nok til jordbær.
* **kg366.mp3** Jordbær.
* **kg367.mp3** Du har ikke mønter nok til spelt.
* **kg368.mp3** Spelt.
* **kg369.mp3** Du har ikke mønter nok til æbler.
* **kg370.mp3** Æbler.
* **kg371.mp3** Du har ikke mønter nok til ribs.
* **kg372.mp3** Ribs.
* **kg373.mp3** Du har ikke mønter nok til solbær.
* **kg374.mp3** Solbær.
* **kg375.mp3** Du har ikke mønter nok til stikkelsbær.
* **kg376.mp3** Stikkelsbær.
* **kg377.mp3** Du har ikke mønter nok til hindbær.
* **kg378.mp3** Hindbær.
* **kg379.mp3** Du har ikke mønter nok til mel.
* **kg380.mp3** Mel.
* **kg381.mp3** Du har ikke mønter nok til brød.
* **kg382.mp3** Brød.
* **kg383.mp3** Du har ikke mønter nok til æblemost.
* **kg384.mp3** Æblemost.
* **kg385.mp3** Du har ikke mønter nok til smør.
* **kg386.mp3** Smør.
* **kg387.mp3** Du har ikke mønter nok til ost.
* **kg388.mp3** Ost.
* **kg389.mp3** Du har ikke mønter nok til uld.
* **kg390.mp3** Uld.
* **kg391.mp3** Du har ikke mønter nok til bacon.
* **kg392.mp3** Bacon.
* **kg393.mp3** Her plukker du æbler.
* **kg394.mp3** Gården
* **kg395.mp3** Bistade.
* **kg396.mp3** Insekthotel.
* **kg397.mp3** Vilde bier og biller flytter ind i Skovkanten.
* **kg398.mp3** Insekthotel står nu på gården.
* **kg399.mp3** Regnsky.
* **kg400.mp3** Alt, der vokser i et område, bliver klar med det samme.
* **kg401.mp3** Regnsky står nu på gården.
* **kg402.mp3** Kartoffelkasse.
* **kg403.mp3** Kartoffelkasse står nu på gården.
* **kg404.mp3** De spiser bladlusene på alle dine marker.
* **kg405.mp3** Blomsterkrukker.
* **kg406.mp3** Bier og sommerfugle kigger forbi.
* **kg407.mp3** Blomsterkrukker står nu på gården.
* **kg408.mp3** Fugleskræmsel.
* **kg409.mp3** Fugleskræmsel står nu på gården.
* **kg410.mp3** Fuglebad.
* **kg411.mp3** Fuglene drikker og bader her.
* **kg412.mp3** Mange fugle spiser larver.
* **kg413.mp3** Fuglebad står nu på gården.
* **kg414.mp3** Bænk.
* **kg415.mp3** Sæt dig og lyt til fuglene.
* **kg416.mp3** Bænk står nu på gården.
* **kg417.mp3** Juletræ med lys.
* **kg418.mp3** Det står på gården i december.
* **kg419.mp3** Juletræ står nu på gården.
* **kg420.mp3** Din bog.
* **kg421.mp3** Her ligger alt, du høster.
* **kg422.mp3** Resten kan du sælge.
* **kg423.mp3** Træk stykkerne derhen, hvor de skal.
* **kg424.mp3** Hvede til at så igen.
* **kg425.mp3** Ny opgave.
* **kg426.mp3** Plant et gult æbletræ.
* **kg427.mp3** Vælg et æbletræ.
* **kg428.mp3** Køb en mark mere.
* **kg429.mp3** Fuglekasser.
* **kg430.mp3** Mejser og musvitter flytter ind og spiser larver og små insekter.
* **kg431.mp3** Så kommer der færre bladlus.
* **kg432.mp3** I gaven nederst til venstre ligger regnskyer og en kartoffelkasse.
* **kg433.mp3** Brug dem, når du vil.
* **kg434.mp3** Æbletræet er plantet.
* **kg435.mp3** Det skal vokse.
* **kg436.mp3** Nu kan du renovere den gamle mølle.
* **kg437.mp3** Nu kan du renovere det gamle mosteri.
* **kg438.mp3** Vælg en sort.
* **kg439.mp3** To forskellige sorter giver flere æbler.
* **kg440.mp3** Nu har du to sorter.
* **kg441.mp3** Du fik mønter med det samme!
* **kg442.mp3** Dem køber du frø for.
* **kg443.mp3** Sådan passer man en økologisk gård.
* **kg444.mp3** Kom med ud og se kortet!
* **kg445.mp3** Ottos gave til dig.
* **kg446.mp3** Tak, fordi du kigger forbi gården.
* **kg447.mp3** Alt, du gør på gården, giver erfaring.
* **kg448.mp3** Kom igen i morgen.
* **kg449.mp3** Se den lille kløver i græsset.
* **kg450.mp3** Tryk på den, hvis du vil have et spørgsmål.
* **kg451.mp3** Det er gratis.
* **kg452.mp3** Ny sort afprøvet!
* **kg453.mp3** Så blomster i striben.
* **kg454.mp3** Træk med fingeren og gå på opdagelse på din gård.
* **kg455.mp3** Knib fingrene sammen, så ser du mere af den.
* **kg456.mp3** En mark mere.
* **kg457.mp3** Tryk på køb.
* **kg458.mp3** Ny mark.
* **kg459.mp3** Tryk på den og så.
* **kg460.mp3** Godt klaret!
* **kg461.mp3** Butikken.
* **kg462.mp3** Her planter du æbletræer og bærbuske.
* **kg463.mp3** To æblesorter giver flere æbler.

Flere replikker, som test_flow fandt (hjælpere, dine ting, plager, bær, sorter):

* **kg464.mp3** Eng.
* **kg465.mp3** Hjælpere.
* **kg466.mp3** Regnsky, mariehøns og kasser, når du ikke vil vente.
* **kg467.mp3** Regnsky ligger nu i dine ting nederst til venstre.
* **kg468.mp3** Ting til gården.
* **kg469.mp3** Samme afgrøde to gange gør jorden træt.
* **kg470.mp3** Se ormemåleren.
* **kg471.mp3** Så kløver, så bliver jorden glad igen.
* **kg472.mp3** Dine ting.
* **kg473.mp3** Tryk på en for at høre, hvad den gør.
* **kg474.mp3** Regnskyen.
* **kg475.mp3** Alt, der vokser her, bliver klar med det samme.
* **kg476.mp3** Tomater kan du dyrke, når du har renoveret drivhuset.
* **kg477.mp3** Bladlus!
* **kg478.mp3** Mariehønsene bor i blomsterstriberne og i insekthotellet.
* **kg479.mp3** Så blomster i striberne, eller køb et insekthotel i butikken.
* **kg480.mp3** Rap rap!
* **kg481.mp3** Ænderne svømmer i den lille sø.
* **kg482.mp3** Såsæd og foder ligger stadig i laden.
* **kg483.mp3** Fuglekasserne er færdige.
* **kg484.mp3** Stuehuset.
* **kg485.mp3** Her står bogen med alt, du har lært.
* **kg486.mp3** Vælg en bærbusk.
* **kg487.mp3** Prøv forskellige slags.
* **kg488.mp3** Solbær er plantet.
* **kg489.mp3** Et bistade giver flere bær.
* **kg490.mp3** Her er dagens julegave.
* **kg491.mp3** Leveret!
* **kg492.mp3** Pynt til gården.
* **kg493.mp3** Hver ting får sin egen plads.
* **kg494.mp3** En gammel hvedeart.
* **kg495.mp3** Tåler meget regn.
* **kg496.mp3** Giver mindre, men sælges dyrere.
* **kg497.mp3** Solbær er fulde af C-vitamin.
* **kg498.mp3** Hvede bliver til mel og brød.
* **kg499.mp3** Første høst giver et kløverblad.
* **kg500.mp3** Skift afgrøde bagefter, så jorden ikke bliver træt.
* **kg501.mp3** Se den på gården.

### kg502 til kg541 (40 filer, 12/12 2026): bogen har nu 39 kort

* **kg502.mp3** Din bog. Du har samlet nul af niogtredive kort.
  * I spillet: Din bog. Du har samlet 0 af 39 kort.
* **kg503.mp3** Din bog. Du har samlet ét af niogtredive kort.
  * I spillet: Din bog. Du har samlet 1 af 39 kort.
* **kg504.mp3** Din bog. Du har samlet to af niogtredive kort.
  * I spillet: Din bog. Du har samlet 2 af 39 kort.
* **kg505.mp3** Din bog. Du har samlet tre af niogtredive kort.
  * I spillet: Din bog. Du har samlet 3 af 39 kort.
* **kg506.mp3** Din bog. Du har samlet fire af niogtredive kort.
  * I spillet: Din bog. Du har samlet 4 af 39 kort.
* **kg507.mp3** Din bog. Du har samlet fem af niogtredive kort.
  * I spillet: Din bog. Du har samlet 5 af 39 kort.
* **kg508.mp3** Din bog. Du har samlet seks af niogtredive kort.
  * I spillet: Din bog. Du har samlet 6 af 39 kort.
* **kg509.mp3** Din bog. Du har samlet syv af niogtredive kort.
  * I spillet: Din bog. Du har samlet 7 af 39 kort.
* **kg510.mp3** Din bog. Du har samlet otte af niogtredive kort.
  * I spillet: Din bog. Du har samlet 8 af 39 kort.
* **kg511.mp3** Din bog. Du har samlet ni af niogtredive kort.
  * I spillet: Din bog. Du har samlet 9 af 39 kort.
* **kg512.mp3** Din bog. Du har samlet ti af niogtredive kort.
  * I spillet: Din bog. Du har samlet 10 af 39 kort.
* **kg513.mp3** Din bog. Du har samlet elleve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 11 af 39 kort.
* **kg514.mp3** Din bog. Du har samlet tolv af niogtredive kort.
  * I spillet: Din bog. Du har samlet 12 af 39 kort.
* **kg515.mp3** Din bog. Du har samlet tretten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 13 af 39 kort.
* **kg516.mp3** Din bog. Du har samlet fjorten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 14 af 39 kort.
* **kg517.mp3** Din bog. Du har samlet femten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 15 af 39 kort.
* **kg518.mp3** Din bog. Du har samlet seksten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 16 af 39 kort.
* **kg519.mp3** Din bog. Du har samlet sytten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 17 af 39 kort.
* **kg520.mp3** Din bog. Du har samlet atten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 18 af 39 kort.
* **kg521.mp3** Din bog. Du har samlet nitten af niogtredive kort.
  * I spillet: Din bog. Du har samlet 19 af 39 kort.
* **kg522.mp3** Din bog. Du har samlet tyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 20 af 39 kort.
* **kg523.mp3** Din bog. Du har samlet enogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 21 af 39 kort.
* **kg524.mp3** Din bog. Du har samlet toogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 22 af 39 kort.
* **kg525.mp3** Din bog. Du har samlet treogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 23 af 39 kort.
* **kg526.mp3** Din bog. Du har samlet fireogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 24 af 39 kort.
* **kg527.mp3** Din bog. Du har samlet femogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 25 af 39 kort.
* **kg528.mp3** Din bog. Du har samlet seksogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 26 af 39 kort.
* **kg529.mp3** Din bog. Du har samlet syvogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 27 af 39 kort.
* **kg530.mp3** Din bog. Du har samlet otteogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 28 af 39 kort.
* **kg531.mp3** Din bog. Du har samlet niogtyve af niogtredive kort.
  * I spillet: Din bog. Du har samlet 29 af 39 kort.
* **kg532.mp3** Din bog. Du har samlet tredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 30 af 39 kort.
* **kg533.mp3** Din bog. Du har samlet enogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 31 af 39 kort.
* **kg534.mp3** Din bog. Du har samlet toogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 32 af 39 kort.
* **kg535.mp3** Din bog. Du har samlet treogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 33 af 39 kort.
* **kg536.mp3** Din bog. Du har samlet fireogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 34 af 39 kort.
* **kg537.mp3** Din bog. Du har samlet femogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 35 af 39 kort.
* **kg538.mp3** Din bog. Du har samlet seksogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 36 af 39 kort.
* **kg539.mp3** Din bog. Du har samlet syvogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 37 af 39 kort.
* **kg540.mp3** Din bog. Du har samlet otteogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 38 af 39 kort.
* **kg541.mp3** Din bog. Du har samlet niogtredive af niogtredive kort.
  * I spillet: Din bog. Du har samlet 39 af 39 kort.

### kg542 til kg592 (51 filer, 12/12 2026): v0.29 syltehus, gårdbutik og udvidede huse

* **kg542.mp3** Jordbærsyltetøj.
* **kg543.mp3** Du har ikke mønter nok til jordbærsyltetøj.
* **kg544.mp3** Jordbærsyltetøj er færdig. Forædlede varer er meget mere værd.
* **kg545.mp3** Hindbærsyltetøj.
* **kg546.mp3** Du har ikke mønter nok til hindbærsyltetøj.
* **kg547.mp3** Hindbærsyltetøj er færdig. Forædlede varer er meget mere værd.
* **kg548.mp3** Solbærsyltetøj.
* **kg549.mp3** Du har ikke mønter nok til solbærsyltetøj.
* **kg550.mp3** Solbærsyltetøj er færdig. Forædlede varer er meget mere værd.
* **kg551.mp3** Ribsgelé.
* **kg552.mp3** Du har ikke mønter nok til ribsgelé.
* **kg553.mp3** Ribsgelé er færdig. Forædlede varer er meget mere værd.
* **kg554.mp3** Syltehuset koger bær til syltetøj. Syltetøjet sælges i gårdbutikken.
* **kg555.mp3** Det gamle syltehus er slidt, og gryderne er kolde. Renovér det, så kan du lave syltetøj af bærrene.
* **kg556.mp3** Gårdbutikken. Stil varer på hylderne. Kunderne køber dem lidt efter lidt og betaler godt. Hent pengene i kassen.
* **kg557.mp3** Den gamle gårdbutik står tom. Renovér den, så kan du sælge brød, bacon, syltetøj og ost til folk, der kører forbi.
* **kg558.mp3** Kunderne har købt dine varer. Du fik mønter fra kassen.
* **kg559.mp3** Kassen er tom. Når kunderne køber noget, ligger pengene her.
* **kg560.mp3** Laden har ingen varer til butikken. Lav brød, bacon, syltetøj, ost eller most, og gem dem i laden.
* **kg561.mp3** Varerne er lagt tilbage i laden.
* **kg562.mp3** Gårdbutikken har fået flere hylder.
* **kg563.mp3** Gårdbutikken bliver udvidet med flere hylder.
* **kg564.mp3** Alle pladser er i gang. Vent, eller udvid huset.
* **kg565.mp3** Huset er i gang. Vent til det er færdigt, eller udvid huset.
* **kg566.mp3** Det kræver et højere niveau.
* **kg567.mp3** Forædlede varer ligger i kølerummet og fylder ikke.
* **kg568.mp3** Nu er der en plads mere.
* **kg569.mp3** Møllen er udvidet.
* **kg570.mp3** Møllen bliver udvidet med en plads mere.
* **kg571.mp3** Mosteriet er udvidet.
* **kg572.mp3** Mosteriet bliver udvidet med en plads mere.
* **kg573.mp3** Bageriet er udvidet.
* **kg574.mp3** Bageriet bliver udvidet med en plads mere.
* **kg575.mp3** Drivhuset er udvidet.
* **kg576.mp3** Drivhuset bliver udvidet med en plads mere.
* **kg577.mp3** Mejeriet er udvidet.
* **kg578.mp3** Mejeriet bliver udvidet med en plads mere.
* **kg579.mp3** Syltehuset er udvidet.
* **kg580.mp3** Syltehuset bliver udvidet med en plads mere.
* **kg581.mp3** Brød står nu på hylden.
* **kg582.mp3** Bacon står nu på hylden.
* **kg583.mp3** Jordbærsyltetøj står nu på hylden.
* **kg584.mp3** Hindbærsyltetøj står nu på hylden.
* **kg585.mp3** Solbærsyltetøj står nu på hylden.
* **kg586.mp3** Ribsgelé står nu på hylden.
* **kg587.mp3** Æblemost står nu på hylden.
* **kg588.mp3** Smør står nu på hylden.
* **kg589.mp3** Mælk står nu på hylden.
* **kg590.mp3** Æg står nu på hylden.
* **kg591.mp3** Mel står nu på hylden.
* **kg592.mp3** Uld står nu på hylden.

### kg593 til kg680 (88 filer, 13/12 2026): v0.30 kat, hund, ræv, pynt, honning og bogen med 43 kort

* **kg593.mp3** Du har ikke mønter nok til honning.
* **kg594.mp3** Honning.
* **kg595.mp3** Du har ikke mønter nok til honningkager.
* **kg596.mp3** Honningkager.
* **kg597.mp3** Bistade. Bierne bestøver æbletræerne og jordbærrene, så du får fuld høst. Med biavlerdragten kan du tage honningen.
* **kg598.mp3** Gårdkat. Katten bor i laden og jager rotter og mus, så de ikke spiser af kornet.
* **kg599.mp3** Gårdkat står nu på gården.
* **kg600.mp3** Gårdhund. Hunden står vagt ved hønsene og jager ræven væk.
* **kg601.mp3** Gårdhund står nu på gården.
* **kg602.mp3** Biavlerdragt til din landmand. Med den kan du tage honningen fra bistadet uden at blive stukket.
* **kg603.mp3** Gult stuehus. Murene bliver kalket gule.
* **kg604.mp3** Gult stuehus står nu på gården.
* **kg605.mp3** Rødt stuehus. Murene bliver kalket røde.
* **kg606.mp3** Rødt stuehus står nu på gården.
* **kg607.mp3** Blåt stuehus. Murene bliver lyseblå.
* **kg608.mp3** Blåt stuehus står nu på gården.
* **kg609.mp3** Blå lade. Laden bliver malet blå.
* **kg610.mp3** Blå lade står nu på gården.
* **kg611.mp3** Grøn lade. Laden bliver malet grøn.
* **kg612.mp3** Grøn lade står nu på gården.
* **kg613.mp3** Sort lade. Laden bliver tjæret sort, som de gamle lader.
* **kg614.mp3** Sort lade står nu på gården.
* **kg615.mp3** Hvidt stakit. Det står foran stuehuset.
* **kg616.mp3** Hvidt stakit står nu på gården.
* **kg617.mp3** Rosenbue. Roserne klatrer op ad buen.
* **kg618.mp3** Rosenbue står nu på gården.
* **kg619.mp3** Hundehus. Her kan gårdhunden sove, når den har holdt vagt.
* **kg620.mp3** Hundehus står nu på gården.
* **kg621.mp3** Sort kat. Den bor på gården og jager også rotter og mus.
* **kg622.mp3** Sort kat står nu på gården.
* **kg623.mp3** Grå kat. Den sidder ved søen og jager også rotter og mus.
* **kg624.mp3** Grå kat står nu på gården.
* **kg625.mp3** Sort hund. Den løber rundt på gården og holder også vagt mod ræven.
* **kg626.mp3** Sort hund står nu på gården.
* **kg627.mp3** Plettet hund. Den er hvid med sorte pletter og holder også vagt mod ræven.
* **kg628.mp3** Plettet hund står nu på gården.
* **kg629.mp3** Bierne laver honning af nektar fra blomsterne. Passer det? Ja eller nej?
* **kg630.mp3** Bierne suger nektar fra blomsterne og laver den om til honning i bistadet. Biavleren har en dragt på, så bierne ikke stikker.
* **kg631.mp3** Katte på en gård fanger mus og rotter. Passer det? Ja eller nej?
* **kg632.mp3** Gårdkatte holder mus og rotter nede, især i laden og foderrummet.
* **kg633.mp3** Ræven går mest på jagt midt på dagen. Passer det? Ja eller nej?
* **kg634.mp3** Ræven jager mest i skumringen og om natten. Den tager gerne høns og ænder, hvis den kan komme til dem.
* **kg635.mp3** Hvem kan holde vagt, når ræven kommer?
* **kg636.mp3** En gårdhund kan holde vagt. Den gør, når ræven kommer, og så holder ræven sig væk fra hønsene.
* **kg637.mp3** Din bog. Du har samlet nul af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 0 af 43 kort.
* **kg638.mp3** Din bog. Du har samlet ét af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 1 af 43 kort.
* **kg639.mp3** Din bog. Du har samlet to af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 2 af 43 kort.
* **kg640.mp3** Din bog. Du har samlet tre af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 3 af 43 kort.
* **kg641.mp3** Din bog. Du har samlet fire af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 4 af 43 kort.
* **kg642.mp3** Din bog. Du har samlet fem af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 5 af 43 kort.
* **kg643.mp3** Din bog. Du har samlet seks af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 6 af 43 kort.
* **kg644.mp3** Din bog. Du har samlet syv af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 7 af 43 kort.
* **kg645.mp3** Din bog. Du har samlet otte af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 8 af 43 kort.
* **kg646.mp3** Din bog. Du har samlet ni af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 9 af 43 kort.
* **kg647.mp3** Din bog. Du har samlet ti af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 10 af 43 kort.
* **kg648.mp3** Din bog. Du har samlet elleve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 11 af 43 kort.
* **kg649.mp3** Din bog. Du har samlet tolv af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 12 af 43 kort.
* **kg650.mp3** Din bog. Du har samlet tretten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 13 af 43 kort.
* **kg651.mp3** Din bog. Du har samlet fjorten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 14 af 43 kort.
* **kg652.mp3** Din bog. Du har samlet femten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 15 af 43 kort.
* **kg653.mp3** Din bog. Du har samlet seksten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 16 af 43 kort.
* **kg654.mp3** Din bog. Du har samlet sytten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 17 af 43 kort.
* **kg655.mp3** Din bog. Du har samlet atten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 18 af 43 kort.
* **kg656.mp3** Din bog. Du har samlet nitten af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 19 af 43 kort.
* **kg657.mp3** Din bog. Du har samlet tyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 20 af 43 kort.
* **kg658.mp3** Din bog. Du har samlet enogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 21 af 43 kort.
* **kg659.mp3** Din bog. Du har samlet toogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 22 af 43 kort.
* **kg660.mp3** Din bog. Du har samlet treogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 23 af 43 kort.
* **kg661.mp3** Din bog. Du har samlet fireogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 24 af 43 kort.
* **kg662.mp3** Din bog. Du har samlet femogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 25 af 43 kort.
* **kg663.mp3** Din bog. Du har samlet seksogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 26 af 43 kort.
* **kg664.mp3** Din bog. Du har samlet syvogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 27 af 43 kort.
* **kg665.mp3** Din bog. Du har samlet otteogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 28 af 43 kort.
* **kg666.mp3** Din bog. Du har samlet niogtyve af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 29 af 43 kort.
* **kg667.mp3** Din bog. Du har samlet tredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 30 af 43 kort.
* **kg668.mp3** Din bog. Du har samlet enogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 31 af 43 kort.
* **kg669.mp3** Din bog. Du har samlet toogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 32 af 43 kort.
* **kg670.mp3** Din bog. Du har samlet treogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 33 af 43 kort.
* **kg671.mp3** Din bog. Du har samlet fireogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 34 af 43 kort.
* **kg672.mp3** Din bog. Du har samlet femogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 35 af 43 kort.
* **kg673.mp3** Din bog. Du har samlet seksogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 36 af 43 kort.
* **kg674.mp3** Din bog. Du har samlet syvogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 37 af 43 kort.
* **kg675.mp3** Din bog. Du har samlet otteogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 38 af 43 kort.
* **kg676.mp3** Din bog. Du har samlet niogtredive af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 39 af 43 kort.
* **kg677.mp3** Din bog. Du har samlet fyrre af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 40 af 43 kort.
* **kg678.mp3** Din bog. Du har samlet enogfyrre af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 41 af 43 kort.
* **kg679.mp3** Din bog. Du har samlet toogfyrre af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 42 af 43 kort.
* **kg680.mp3** Din bog. Du har samlet treogfyrre af treogfyrre kort.
  * I spillet: Din bog. Du har samlet 43 af 43 kort.

### kg681 til kg690 (10 filer, 13/12 2026): v0.31 pynt i julekalenderen

* **kg681.mp3** Du fik fugleskræmsel til gården.
* **kg682.mp3** Du fik hvidt stakit til gården.
* **kg683.mp3** Du fik fuglebad til gården.
* **kg684.mp3** Du fik rosenbue til gården.
* **kg685.mp3** Du fik blomsterkrukker til gården.
* **kg686.mp3** Du fik rødt stuehus til gården.
* **kg687.mp3** Du fik grøn lade til gården.
* **kg688.mp3** Du fik bænk til gården.
* **kg689.mp3** Du fik hundehus til gården.
* **kg690.mp3** Du fik sort lade til gården.

## Forsiden af pixellearning.dk (8 filer)

* **pl001.mp3** Odderen redder havet
* **pl002.mp3** Tandfeen
* **pl003.mp3** Fodretid i Zoo
* **pl004.mp3** Kløvergården
* **pl005.mp3** Julefrokost på Amager
* **pl006.mp3** Leit for the Party
  * I spillet: Late for the Party
* **pl007.mp3** Nå julefrokosten
* **pl008.mp3** Kommer snart.

## v0.32 (13/12): ikke plads i laden
kg691 Ups, ikke plads i laden.
kg692 Sælg noget i laden, eller byg siloen større.
kg693 Så kan du høste.
kg694 Laden er fuld.
kg695 Sælg noget, eller tryk på Større og byg siloen større.
kg696 Så er der plads til mere høst.
kg697 Siloen er allerede så stor, den kan blive.
