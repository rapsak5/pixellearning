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

## v0.33 (13/12): 57 nye Vidste du-kort og bogen med 100 kort
kg698 Hvad hedder koens unge?
kg699 Koens unge hedder en kalv.
kg700 Fårets unge hedder et lam, og hønens unge er en kylling.
kg701 Grisens unger hedder pattegrise.
kg702 Passer det?
kg703 Ja eller nej?
kg704 De dier hos soen, til de er nogle uger gamle.
kg705 Anden har svømmehud mellem tæerne.
kg706 Svømmehuden virker som små padler.
kg707 Så kan anden svømme hurtigt.
kg708 Hvad er hø?
kg709 Tørret græs, sne eller mel?
kg710 Hø er græs, der er slået og tørret i solen.
kg711 Køer og får spiser det om vinteren.
kg712 Hvad laver man smør af?
kg713 Fløde, æg eller honning?
kg714 Smør laves af fløden fra mælken.
kg715 Fløden bliver rørt, til den bliver til smør.
kg716 De fleste ugler jager om natten.
kg717 De fleste ugler jager i mørket.
kg718 De fanger mus og andre små dyr.
kg719 Det er hanen, der galer.
kg720 Hanen galer, især tidligt om morgenen.
kg721 Hønen galer ikke, men den kagler, når den har lagt et æg.
kg722 De fleste lam bliver født om foråret.
kg723 De fleste lam bliver født om foråret, når græsset begynder at gro.
kg724 Hvad er halm?
kg725 Kornets tørre stængler, græs eller uld?
kg726 Halm er de tørre stængler fra kornet, når kernerne er høstet.
kg727 Dyrene ligger blødt på halm.
kg728 Brød hæver, fordi der er gær i dejen.
kg729 Gær er små svampe, der laver luftbobler i dejen.
kg730 Så bliver brødet luftigt.
kg731 Inde i et æble er der kerner.
kg732 Kernerne er æbletræets frø.
kg733 Planter man en kerne, kan der vokse et nyt træ op.
kg734 Hvilken tomat er moden?
kg735 Den lille, den grønne eller den røde?
kg736 Tomaten er moden, når den er rød.
kg737 Grønne tomater er ikke færdige endnu.
kg738 Regnormen hjælper jorden.
kg739 Regnormen graver gange, så luft og vand kommer ned i jorden.
kg740 Den spiser gamle blade og gør dem til muld.
kg741 Bierne kan godt lide kløverblomster.
kg742 Kløveren har masser af nektar.
kg743 Derfor summer det af bier på en mark med kløver i blomst.
kg744 Svalen bygger sin rede inde i stalden.
kg745 Landsvalen bygger en rede af mudder og strå oppe under loftet i stalde og lader.
kg746 Hvad hedder hundens unge?
kg747 Hundens unge hedder en hvalp.
kg748 Kattens unge hedder en killing.
kg749 Hvilken del af kartoffelplanten spiser vi?
kg750 Blomsten, knolden eller bladene?
kg751 Vi spiser knolden, der vokser nede i jorden.
kg752 Resten af kartoffelplanten må man ikke spise.
kg753 Hvor bor honningbierne?
kg754 I et bistade, i hønsehuset eller i insekthotellet?
kg755 Honningbierne bor i et bistade.
kg756 Biavleren passer på dem og tager noget af honningen.
kg757 Hvor mange maver har koen?
kg758 En, to eller fire?
kg759 Koen har fire maver.
kg760 Den største hedder vommen, og her laver bakterier græsset om til mad.
kg761 Hvor mange dage skal et hønseæg ruges?
kg762 Syv, enogtyve eller hundrede?
kg763 Hønen ruger på ægget i 21 dage.
kg764 Så pikker kyllingen hul i skallen og kommer ud.
kg765 I et bistade er der kun én dronning.
kg766 Der er kun én dronning, og det er kun hende, der lægger æg.
kg767 Om sommeren kan hun lægge op til 2.000 æg om dagen.
kg768 Find den, der ikke er en fugl.
kg769 Bien er et insekt.
kg770 Hønen, anden og løbeanden er fugle med fjer og næb.
kg771 Svalen flyver til Afrika om vinteren.
kg772 Svalerne flyver til det sydlige Afrika, hvor der er insekter om vinteren.
kg773 I foråret kommer de tilbage.
kg774 Tårnfalken kan stå næsten stille i luften.
kg775 Tårnfalken basker med vingerne og står stille over marken, mens den kigger efter mus.
kg776 Så styrtdykker den.
kg777 Hvor meget mælk giver en dansk malkeko om dagen?
kg778 Tre liter, tredive liter eller tre hundrede liter?
kg779 En dansk malkeko giver omkring 30 liter mælk om dagen.
kg780 Det er over 11.000 kilo på et år.
kg781 En mariehøne kan spise næsten en bladlus i minuttet.
kg782 En voksen mariehøne kan spise op mod en bladlus i minuttet.
kg783 Derfor er den god at have i marken.
kg784 Hønen har tænder.
kg785 Hønen har ingen tænder.
kg786 Den sluger små sten, der knuser maden i kråsen.
kg787 En honningbi dør, når den stikker et menneske.
kg788 Biens brod har modhager og sidder fast i huden.
kg789 Derfor dør bien.
kg790 Hvepse og humlebier kan stikke flere gange.
kg791 Hvor mange øjne har en bi?
kg792 To, fem eller otte?
kg793 Bien har fem øjne.
kg794 To store på siden af hovedet og tre små oppe på toppen.
kg795 Hvor mange liter mælk skal der til et kilo ost?
kg796 En, ti eller halvtreds?
kg797 Der skal cirka 10 liter mælk til at lave et kilo ost.
kg798 Der skal omkring 20 liter mælk til et kilo smør.
kg799 Smørret laves af fløden.
kg800 Fra 20 liter mælk får man fløde nok til et kilo smør.
kg801 Koen bruger mange timer om dagen på at tygge drøv.
kg802 En ko tygger drøv 5 til 8 timer om dagen.
kg803 Det gør den tit, mens den ligger ned.
kg804 De små prikker uden på jordbærret er nødder.
kg805 Jordbærret er ikke et rigtigt bær.
kg806 De små prikker udenpå er nødder, og det røde er en opsvulmet blomsterbund.
kg807 Tomaten er et bær.
kg808 Tomaten er et bær, fordi den har saftigt frugtkød med mange frø indeni.
kg809 Grønne kartofler er sunde at spise.
kg810 Kartofler, der har ligget i lys, bliver grønne og giftige.
kg811 Smid dem ud, og gem kartofler et mørkt sted.
kg812 Hvad laver man havregryn af?
kg813 Havre, rug eller byg?
kg814 Havregryn er havrekerner, der er valset flade.
kg815 Af rug bager vi rugbrød.
kg816 Dansk holstein er en sort og hvid ko.
kg817 Dansk holstein er sortbroget, altså sort og hvid.
kg818 Det er den mest almindelige malkeko i Danmark.
kg819 Der er flere grise end mennesker i Danmark.
kg820 Der er omkring 12 millioner grise i Danmark.
kg821 Det er dobbelt så mange som mennesker.
kg822 En so går med sine unger i tre måneder, tre uger og tre dage.
kg823 Det er omkring 115 dage.
kg824 Så føder soen mange pattegrise på én gang.
kg825 Hvem lærte danskerne at dyrke kartofler?
kg826 Tyske bønder, vikinger eller romere?
kg827 Omkring 1759 kom tyske familier til den jyske hede.
kg828 De lærte danskerne at dyrke kartofler og blev kaldt kartoffeltyskere.
kg829 Gulerødder har altid været orange.
kg830 Før i tiden var mange gulerødder lilla, gule eller hvide.
kg831 De orange blev først almindelige for nogle hundrede år siden.
kg832 Hvor kommer æblet Ingrid Marie fra?
kg833 Fyn, England eller Amerika?
kg834 Ingrid Marie blev fundet på Fyn i 1910 og er opkaldt efter en lille pige.
kg835 Det er et af de mest kendte danske æbler.
kg836 Den ældste kendte danske æblesort hedder Gråsten.
kg837 Gråsten er over 300 år gammel og kommer fra Gråsten Slot i Sønderjylland.
kg838 Hvor meget af Danmark er landbrug?
kg839 En tiendedel, over halvdelen eller det hele?
kg840 Omkring 60 procent af Danmark er landbrug.
kg841 Det er mere end i noget andet nordisk land.
kg842 Hvor mange bier kan der bo i et bistade om sommeren?
kg843 Hundrede, fem tusind eller tres tusind?
kg844 Om sommeren kan der være op til 60.000 bier i et bistade.
kg845 Om vinteren er der omkring 20.000.
kg846 En arbejderbi lever kun nogle få uger om sommeren.
kg847 Om sommeren lever en arbejderbi kun 3 til 6 uger.
kg848 Bierne fra efteråret kan leve hele vinteren.
kg849 Bierne danser for at vise hinanden, hvor blomsterne er.
kg850 Bien laver en logredans i bistadet.
kg851 Dansen viser de andre bier vej til maden.
kg852 Sommerfuglen smager med fødderne.
kg853 Sommerfuglen har smagssanser på benene.
kg854 Når den lander, kan den smage, om bladet er godt at lægge æg på.
kg855 Koen har fortænder i overmunden.
kg856 Koen har ingen fortænder foroven, kun en hård plade.
kg857 Sådan er det hos alle drøvtyggere undtagen kamelerne.
kg858 Hvor mange regnorme kan der være under en kvadratmeter græsmark?
kg859 Tre, tredive eller tusind?
kg860 I en økologisk græsmark kan der være op til 1.000 regnorme under en kvadratmeter.
kg861 De vejer mere end alle andre dyr i jorden.
kg862 Tårnfalken kan se, hvor musene har tisset.
kg863 Musetis lyser i ultraviolet lys, som tårnfalken kan se.
kg864 Så ved den, hvor musene løber.
kg865 Ost bliver lavet med noget, der hedder løbe.
kg866 Løbe får mælken til at stivne, så den kan blive til ost.
kg867 Den kommer oprindeligt fra kalvens mave.
kg868 Meget af hveden bliver sået om efteråret.
kg869 Vinterhvede sås om efteråret og spirer før vinteren.
kg870 Den bliver høstet næste sommer.
kg871 Danske malkekøer giver mere mælk end køer i resten af EU.
kg872 I 2024 gav en dansk ko i snit over 10.000 kilo mælk.
kg873 Det er mest i hele EU.
kg874 En dansk malkeko giver mælk i omkring tre år.
kg875 En dansk malkeko bliver i snit omkring fem år og giver mælk i cirka tre af dem.
kg876 Honningen er færdig, når der er under 20 procent vand i den.
kg877 Bierne vifter med vingerne, så vandet fordamper fra nektaren.
kg878 Når der er under 20 procent vand tilbage, er honningen færdig.
kg879 Omkring hver tiende ko og kalv i Danmark er økologisk.
kg880 I 2025 var cirka hver tiende ko og kalv i Danmark økologisk.
kg881 Økologiske køer skal på græs om sommeren.
kg882 Du har samlet 0 af 100 kort.
kg883 Du har samlet 1 af 100 kort.
kg884 Du har samlet 2 af 100 kort.
kg885 Du har samlet 3 af 100 kort.
kg886 Du har samlet 4 af 100 kort.
kg887 Du har samlet 5 af 100 kort.
kg888 Du har samlet 6 af 100 kort.
kg889 Du har samlet 7 af 100 kort.
kg890 Du har samlet 8 af 100 kort.
kg891 Du har samlet 9 af 100 kort.
kg892 Du har samlet 10 af 100 kort.
kg893 Du har samlet 11 af 100 kort.
kg894 Du har samlet 12 af 100 kort.
kg895 Du har samlet 13 af 100 kort.
kg896 Du har samlet 14 af 100 kort.
kg897 Du har samlet 15 af 100 kort.
kg898 Du har samlet 16 af 100 kort.
kg899 Du har samlet 17 af 100 kort.
kg900 Du har samlet 18 af 100 kort.
kg901 Du har samlet 19 af 100 kort.
kg902 Du har samlet 20 af 100 kort.
kg903 Du har samlet 21 af 100 kort.
kg904 Du har samlet 22 af 100 kort.
kg905 Du har samlet 23 af 100 kort.
kg906 Du har samlet 24 af 100 kort.
kg907 Du har samlet 25 af 100 kort.
kg908 Du har samlet 26 af 100 kort.
kg909 Du har samlet 27 af 100 kort.
kg910 Du har samlet 28 af 100 kort.
kg911 Du har samlet 29 af 100 kort.
kg912 Du har samlet 30 af 100 kort.
kg913 Du har samlet 31 af 100 kort.
kg914 Du har samlet 32 af 100 kort.
kg915 Du har samlet 33 af 100 kort.
kg916 Du har samlet 34 af 100 kort.
kg917 Du har samlet 35 af 100 kort.
kg918 Du har samlet 36 af 100 kort.
kg919 Du har samlet 37 af 100 kort.
kg920 Du har samlet 38 af 100 kort.
kg921 Du har samlet 39 af 100 kort.
kg922 Du har samlet 40 af 100 kort.
kg923 Du har samlet 41 af 100 kort.
kg924 Du har samlet 42 af 100 kort.
kg925 Du har samlet 43 af 100 kort.
kg926 Du har samlet 44 af 100 kort.
kg927 Du har samlet 45 af 100 kort.
kg928 Du har samlet 46 af 100 kort.
kg929 Du har samlet 47 af 100 kort.
kg930 Du har samlet 48 af 100 kort.
kg931 Du har samlet 49 af 100 kort.
kg932 Du har samlet 50 af 100 kort.
kg933 Du har samlet 51 af 100 kort.
kg934 Du har samlet 52 af 100 kort.
kg935 Du har samlet 53 af 100 kort.
kg936 Du har samlet 54 af 100 kort.
kg937 Du har samlet 55 af 100 kort.
kg938 Du har samlet 56 af 100 kort.
kg939 Du har samlet 57 af 100 kort.
kg940 Du har samlet 58 af 100 kort.
kg941 Du har samlet 59 af 100 kort.
kg942 Du har samlet 60 af 100 kort.
kg943 Du har samlet 61 af 100 kort.
kg944 Du har samlet 62 af 100 kort.
kg945 Du har samlet 63 af 100 kort.
kg946 Du har samlet 64 af 100 kort.
kg947 Du har samlet 65 af 100 kort.
kg948 Du har samlet 66 af 100 kort.
kg949 Du har samlet 67 af 100 kort.
kg950 Du har samlet 68 af 100 kort.
kg951 Du har samlet 69 af 100 kort.
kg952 Du har samlet 70 af 100 kort.
kg953 Du har samlet 71 af 100 kort.
kg954 Du har samlet 72 af 100 kort.
kg955 Du har samlet 73 af 100 kort.
kg956 Du har samlet 74 af 100 kort.
kg957 Du har samlet 75 af 100 kort.
kg958 Du har samlet 76 af 100 kort.
kg959 Du har samlet 77 af 100 kort.
kg960 Du har samlet 78 af 100 kort.
kg961 Du har samlet 79 af 100 kort.
kg962 Du har samlet 80 af 100 kort.
kg963 Du har samlet 81 af 100 kort.
kg964 Du har samlet 82 af 100 kort.
kg965 Du har samlet 83 af 100 kort.
kg966 Du har samlet 84 af 100 kort.
kg967 Du har samlet 85 af 100 kort.
kg968 Du har samlet 86 af 100 kort.
kg969 Du har samlet 87 af 100 kort.
kg970 Du har samlet 88 af 100 kort.
kg971 Du har samlet 89 af 100 kort.
kg972 Du har samlet 90 af 100 kort.
kg973 Du har samlet 91 af 100 kort.
kg974 Du har samlet 92 af 100 kort.
kg975 Du har samlet 93 af 100 kort.
kg976 Du har samlet 94 af 100 kort.
kg977 Du har samlet 95 af 100 kort.
kg978 Du har samlet 96 af 100 kort.
kg979 Du har samlet 97 af 100 kort.
kg980 Du har samlet 98 af 100 kort.
kg981 Du har samlet 99 af 100 kort.
kg982 Du har samlet 100 af 100 kort.

## v0.35 (13/12): Ottos opgaver og slid
kg983 Høst 10 hvede.
kg984 Så kartofler to gange.
kg985 Tjen 500 mønter.
kg986 Få seks marker.
kg987 Pluk æbler tre gange.
kg988 Få en blomsterstribe mere.
kg989 Afprøv tre forskellige sorter.
kg990 Lever tre bestillinger.
kg991 Så kål.
kg992 Få fire æbletræer.
kg993 Plant en bærbusk.
kg994 Køb et bistade.
kg995 Få otte marker.
kg996 Få to høns.
kg997 Giv hønsene mad to gange.
kg998 Så jordbær.
kg999 Få en ko.
kg1000 Få ti marker.
kg1001 Afprøv otte forskellige sorter.
kg1002 Høst 10 jordbær.
kg1003 Tjen 5000 mønter.
kg1004 Få seks æbletræer.
kg1005 Plant alle fire slags bærbuske.
kg1006 Få tolv marker.
kg1007 Få to køer.
kg1008 Saml otte Vidste du kort.
kg1009 Få fjorten marker.
kg1010 Få otte æbletræer.
kg1011 Få seksten marker.
kg1012 Afprøv alle sorter.
kg1013 Byg møllen.
kg1014 Lav mel i møllen to gange.
kg1015 Høst 20 kartofler.
kg1016 Få tre høns.
kg1017 Saml 15 Vidste du kort.
kg1018 Byg bageriet.
kg1019 Bag brød tre gange.
kg1020 Pluk bær fem gange.
kg1021 Lever fem bestillinger.
kg1022 Få to får.
kg1023 Så tomater tre gange.
kg1024 Byg mosteriet.
kg1025 Lav most to gange.
kg1026 Få to løbeænder.
kg1027 Tjen 10000 mønter.
kg1028 Byg mejeriet.
kg1029 Lav smør eller ost tre gange.
kg1030 Saml 20 Vidste du kort.
kg1031 Få tre køer.
kg1032 Byg gårdbutikken.
kg1033 Tøm kassen i gårdbutikken to gange.
kg1034 Byg syltehuset.
kg1035 Kog syltetøj tre gange.
kg1036 Få en gris.
kg1037 Lever ti bestillinger.
kg1038 Saml 25 Vidste du kort.
kg1039 Byg drivhuset.
kg1040 Dyrk tre gange i drivhuset.
kg1041 Høst 50 hvede.
kg1042 Få otte bærbuske.
kg1043 Bag brød ti gange.
kg1044 Høst 20 gulerødder.
kg1045 Tjen 25000 mønter.
kg1046 Få fire får.
kg1047 Høst 30 hvede.
kg1048 Pluk æbler fem gange.
kg1049 Bag brød fem gange.
kg1050 Giv hønsene mad tre gange.
kg1051 Lav mel tre gange.
kg1052 Det var æbletræets sidste høst.
kg1053 Det er blevet for gammelt og er gået ud.
kg1054 Fæld det, og plant et nyt.
kg1055 Det var buskens sidste høst.
kg1056 Den er blevet for gammel og er gået ud.
kg1057 Grav den op, og plant en ny.
kg1058 Æbletræet er blevet for gammelt og er gået ud.
kg1059 Fæld det, så kan du plante et nyt.
kg1060 Busken er blevet for gammel og er gået ud.
kg1061 Grav den op, så kan du plante en ny.
kg1062 Såsæd, foder og det, du skal bruge til bestillinger og husene, ligger stadig i laden.

## V3.17 (24/12 2026): kløverspørgsmål med flere valg

* **kg1190.mp3** Hvad beskytter biavlerens dragt mod? Sneen, bierne eller regnen?
* **kg1191.mp3** Hvem fanger mus og rotter på gården? Koen, grisen, katten eller anden?
* **kg1192.mp3** Hvad spiser mariehønen helst? Æbler, bladlus eller mælk?
* **kg1193.mp3** Hvad er sommerfuglen, før den får vinger? En frø, en snegl eller en larve?
* **kg1194.mp3** Hvem er lige blevet klippet? Koen, det lodne får eller det korthårede får?
* **kg1195.mp3** Hvad laver bierne af blomsternes saft? Mælk, æblemost eller honning?
* **kg1196.mp3** Hvem får unger, der hedder pattegrise? Fåret, grisen, hønen eller koen?
* **kg1197.mp3** Hvem har svømmehud mellem tæerne? Hønen, katten, anden eller fåret?
* **kg1198.mp3** Hvornår jager de fleste ugler? Når solen skinner, når det er nat, eller når det regner?
* **kg1199.mp3** Hvornår galer hanen især? Midt om dagen, tidligt om morgenen eller når det sner?
* **kg1200.mp3** Hvornår bliver de fleste lam født? Om vinteren, om efteråret eller om foråret?
* **kg1201.mp3** Hvad får brødet til at hæve? Sten, sne eller gær?
* **kg1202.mp3** Hvad er der inde i et æble? Mønter, et æg eller kerner?
* **kg1203.mp3** Hvem graver gange, så jorden får luft og vand? Hønen, regnormen eller bien?
* **kg1204.mp3** Hvem kommer flyvende til kløverens blomster? Katten, hunden eller bierne?
* **kg1205.mp3** Hvor bygger landsvalen sin rede? I jorden, i søen eller inde i stalden?
* **kg1206.mp3** Hvor flyver svalen hen om vinteren? Op til isen, til Afrika eller ingen steder?
* **kg1207.mp3** Hvor mange bladlus kan en mariehøne spise på en dag? En, tre eller tredive?
* **kg1208.mp3** En voksen mariehøne spiser mellem tyve og fyrre bladlus om dagen.
* **kg1209.mp3** Hvor mange gange kan en honningbi stikke et menneske? En gang, ti gange eller hundrede gange?
* **kg1210.mp3** Hvor meget mælk skal der til et kilo smør? To liter, tyve liter eller to hundrede liter?
* **kg1211.mp3** Hvor mange timer om dagen tygger koen drøv? En time, omkring syv timer eller hele døgnet?
* **kg1212.mp3** Hvilken af dem er et bær? Guleroden, kartoflen eller tomaten?
* **kg1213.mp3** Hvem er en dansk holstein? Den røde ko, den sorte og hvide ko eller fåret?
* **kg1214.mp3** Hvad er der flest af i Danmark? Køer, mennesker eller grise?
* **kg1215.mp3** Hvor længe har soen sine unger i maven? En uge, knap fire måneder eller to år?
* **kg1216.mp3** Hvad er en Gråsten? En ko, et gammelt dansk æble eller en gulerod?
* **kg1217.mp3** Hvor længe lever en arbejderbi om sommeren? En dag, nogle få uger eller ti år?
* **kg1218.mp3** Hvad kommer man i mælken, når man laver ost? Sten, løbe eller sne?
* **kg1219.mp3** Hvornår bliver det meste af hveden sået? Om sommeren, om efteråret eller midt om vinteren?
* **kg1220.mp3** Hvor giver køerne mest mælk? I Tyskland, i Italien eller i Danmark?
* **kg1221.mp3** Hvor længe giver en dansk malkeko mælk? En uge, omkring tre år eller tyve år?
* **kg1222.mp3** Hvordan får bierne vandet ud af honningen? De lægger den i sneen, de vifter med vingerne, eller de hælder den i søen?
* **kg1223.mp3** Hvor mange ud af ti køer er økologiske? Ti, fem eller en?
* **kg1224.mp3** Hvad er der mest af i salat? Mælk, mel eller vand?
* **kg1225.mp3** Hvem er agurken i familie med? Løget, græskarret eller æblet?
* **kg1226.mp3** Hvornår høster man græskar? Om foråret, om vinteren eller om efteråret?
* **kg1227.mp3** Hvad bager man af rugmel? Rugbrød, honningkager eller ost?
* **kg1228.mp3** Rugbrød laves af groft rugmel, vand og salt. Surdejen får brødet til at hæve og giver den syrlige smag.
* **kg1229.mp3** Hvad laver man af havre? Ost, havregryn eller æblemost?
* **kg1230.mp3** Hele havrekernen bliver valset flad til havregryn. Derfor er havregryn fuldkorn. Danskerne spiser cirka seks kilo hver om året.
* **kg1231.mp3** Hvad er Clara Frijs? En ko, et æble eller en pære?
* **kg1232.mp3** Hvor mange surkirsebærtræer skal der til, før man får bær? Et træ, tre træer eller ti træer?
* **kg1233.mp3** Hvor mange køer af racen jysk kvæg er der tilbage? To, et par hundrede eller en million?
* **kg1234.mp3** Hvor kan dansk landfår klare sig? Nede i søen, oppe på isen eller ude i klitterne?
* **kg1235.mp3** Hvad ligger dyrene blødt på? Sten, halm eller mønter?
* **kg1236.mp3** Hvem hjælper med at bestøve æbler og kløver? Sneglen, hunden eller de vilde bier?
* **kg1237.mp3** Hvad er der i en grøntkasse fra gården? Garn, sten eller grøntsager?
* **kg1238.mp3** Hvilken fisk er akut truet? Ålen, aborren eller skallen?
* **kg1239.mp3** Ålen er akut truet. Lystfiskere må ikke fange ål, hverken i havet eller i søer og åer.
* **kg1240.mp3** Hvor lang skal en gedde være, før man må tage den med hjem? Ti, tredive eller tres centimeter?
* **kg1241.mp3** Er gedden kortere, skal den sættes ud igen. Gedden er også fredet fra femtende marts til tredivte april.
  * I spillet: Er gedden kortere, skal den sættes ud igen. Gedden er også fredet fra 15. marts til 30. april.
* **kg1242.mp3** Hvor lang skal en sandart være, før man må tage den med hjem? Tredive, halvtreds eller firs centimeter?
  * I spillet: Hvor lang skal en sandart være, før man må tage den med hjem? 30, 50 eller 80 centimeter?
* **kg1243.mp3** Sandarten skal være mindst halvtreds centimeter. Den er fredet hele maj.
  * I spillet: Sandarten skal være mindst 50 centimeter. Den er fredet hele maj.
* **kg1244.mp3** Hvor kommer signalkrebsen fra? Italien, Nordamerika eller Danmark?
* **kg1245.mp3** Den blev sat ud i Danmark i nittenhalvfjerdserne. Nu er den invasiv og kan smitte vores egen flodkrebs med krebsepest.
  * I spillet: Den blev sat ud i Danmark i 1970’erne. Nu er den invasiv og kan smitte vores egen flodkrebs med krebsepest.
* **kg1246.mp3** Hvem hører naturligt hjemme i Danmark? Signalkrebsen, minken eller flodkrebsen?
* **kg1247.mp3** Alle de andre krebs i danske søer og åer kommer fra andre lande.
* **kg1248.mp3** Hvilken svamp er dødeligt giftig? Grøn fluesvamp, kantarel eller Karl Johan?
* **kg1249.mp3** Grøn fluesvamp er dødeligt giftig. Spis aldrig en svamp, før en voksen, der kender svampe, har tjekket den.
* **kg1250.mp3** Vilde svampe skal varmes, før man spiser dem.
* **kg1251.mp3** Mange vilde svampe giver ondt i maven, hvis man spiser dem rå.
* **kg1252.mp3** Fra hvilken alder skal man have fisketegn for at fiske med stang? Fra atten år, fra fem år eller aldrig?
  * I spillet: Fra hvilken alder skal man have fisketegn for at fiske med stang? Fra 18 år, fra 5 år eller aldrig?
* **kg1253.mp3** Fra man er atten, til man får folkepension. Net og ruser kræver et fritidsfiskertegn, og det kan man få fra tolv år.
  * I spillet: Fra man er 18, til man får folkepension. Net og ruser kræver et fritidsfiskertegn, og det kan man få fra 12 år.
* **kg1254.mp3** Hvordan er røgen, når man koldrøger en fisk? Brændende varm, kølet af eller våd?
* **kg1255.mp3** Røgen køler af, før den når fisken. Ved varmrøgning er der femoghalvfjerds til halvfems grader, så fisken bliver varm hele vejen igennem.
  * I spillet: Røgen køler af, før den når fisken. Ved varmrøgning er der 75 til 90 grader, så fisken bliver varm hele vejen igennem.
* **kg1256.mp3** Hvilket træ er bedst til røgning? Bøg, gran eller fyr?
* **kg1257.mp3** Hårdt træ som bøg og el er bedst til røgning. Gran og fyr er ikke gode til det.
* **kg1258.mp3** Minken hører naturligt hjemme i Danmark.
* **kg1259.mp3** Minken kommer fra Nordamerika. De vilde mink stammer fra dyr, der er sluppet ud fra minkfarme.
* **kg1260.mp3** Hvad spiser odderen? Gulerødder, brød eller fisk?
* **kg1261.mp3** Odderen lever ved rent vand og spiser fisk, krebs og frøer.
* **kg1262.mp3** Hvad kan man lave af tagrør? Ost, et tag eller mønter?
* **kg1263.mp3** Tagrør vokser i rørskove ved søer og fjorde. Før i tiden blev de høstet om vinteren, når isen kunne bære.
* **kg1264.mp3** Hvad fanger vandflagermusen over søen? Gulerødder, insekter eller æbler?
* **kg1265.mp3** Om natten flyver den lavt hen over søen og kan tage insekter lige fra vandoverfladen.
* **kg1266.mp3** Hvad skal der ske med nyt brænde, før man fyrer med det? Det skal i søen, det skal ud i sneen, eller det skal tørre under tag?
* **kg1267.mp3** Nyfældet træ skal tørre cirka et år under tag, til der kun er atten til tyve procent vand tilbage. Vådt brænde ryger og forurener mere.
  * I spillet: Nyfældet træ skal tørre cirka et år under tag, til der kun er 18 til 20 procent vand tilbage. Vådt brænde ryger og forurener mere.
* **kg1268.mp3** Hvor mange gange om året bliver en økologisk gård mindst kontrolleret? Aldrig, en gang eller halvtreds gange?
* **kg1269.mp3** Økologiske gårde bliver kontrolleret mindst én gang om året. Nogle af besøgene kommer uden at være meldt.
