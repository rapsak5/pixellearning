# Kend maskinerne: kilde til design-md og spillets data.js
# felter: id, da, da_best, da_ubest, en, en_ubest, de, de_akk, de_ubest, niveau, str, zone, fakta
K = []
def m(kat, *a): K.append((kat,)+a)

KAT = [
 ('byggepladsen','Byggepladsen','Building site','Die Baustelle','byggepladsen'),
 ('byen','Byen','In town','In der Stadt','byen'),
 ('bondegaarden','Bondegården','On the farm','Auf dem Bauernhof','bondegaarden'),
 ('udrykning','Udrykning','Emergency','Im Einsatz','udrykning'),
 ('vaerktoej','Værktøj','Tools','Werkzeug','vaerkstedet'),
 ('havnen','Havnen','The harbour','Der Hafen','havnen'),
 ('lufthavnen','Lufthavnen','The airport','Der Flughafen','lufthavnen'),
 ('skinner','Skinner','On the rails','Auf Schienen','banegaarden'),
 ('baade','Både','Boats','Boote','havet'),
 ('forsvaret','Forsvaret','The military','Militär','oevelsesterraenet'),
]

B='byggepladsen'
m(B,'gravko','Gravko','gravkoen','en gravko','Excavator','an excavator','Bagger','den Bagger','ein Bagger',1,'kaempe','jord','Gravkoen kører på larvefødder og graver med en stor skovl for enden af armen.')
m(B,'taarnkran','Tårnkran','tårnkranen','en tårnkran','Tower crane','a tower crane','Baukran','den Baukran','ein Baukran',1,'kaempe','jord','Tårnkranen er højere end husene. Føreren sidder helt oppe i et lille hus på toppen.')
m(B,'betonbil','Betonbil','betonbilen','en betonbil','Cement mixer','a cement mixer','Betonmischer','den Betonmischer','ein Betonmischer',1,'stor','jord','Tromlen på betonbilen drejer hele tiden, så betonen ikke bliver hård på vejen.')
m(B,'bulldozer','Bulldozer','bulldozeren','en bulldozer','Bulldozer','a bulldozer','Planierraupe','die Planierraupe','eine Planierraupe',1,'stor','jord','Bulldozeren skubber jord og sten med det store blad foran.')
m(B,'tipvogn','Tipvogn','tipvognen','en tipvogn','Dump truck','a dump truck','Kipplaster','den Kipplaster','ein Kipplaster',1,'stor','jord','Tipvognen kan løfte ladet, så jord og grus glider ud bagi.')
m(B,'minigraver','Minigraver','minigraveren','en minigraver','Mini excavator','a mini excavator','Minibagger','den Minibagger','ein Minibagger',2,'mellem','jord','Minigraveren er så lille, at den kan komme ind i en have og grave.')
m(B,'rendegraver','Rendegraver','rendegraveren','en rendegraver','Backhoe loader','a backhoe loader','Baggerlader','den Baggerlader','ein Baggerlader',2,'stor','jord','Rendegraveren har en skovl foran og en gravearm bagpå. Føreren drejer sædet rundt.')
m(B,'hjulgraver','Hjulgraver','hjulgraveren','en hjulgraver','Wheeled excavator','a wheeled excavator','Mobilbagger','den Mobilbagger','ein Mobilbagger',2,'stor','jord','Hjulgraveren er en gravemaskine på hjul, så den kan køre på vejen.')
m(B,'hjullaesser','Hjullæsser','hjullæsseren','en hjullæsser','Wheel loader','a wheel loader','Radlader','den Radlader','ein Radlader',2,'stor','jord','Hjullæsseren løfter grus og sand i en bred skovl. Den knækker på midten, når den drejer.')
m(B,'dumper','Dumper','dumperen','en dumper','Articulated dumper','an articulated dumper','Dumper','den Dumper','ein Dumper',2,'kaempe','jord','Dumperen kører med jord over mudrede byggepladser. Den knækker på midten, når den drejer.')
m(B,'mobilkran','Mobilkran','mobilkranen','en mobilkran','Mobile crane','a mobile crane','Autokran','den Autokran','ein Autokran',2,'kaempe','jord','Mobilkranen kører selv hen til byggepladsen og sætter støtteben ud, før den løfter.')
m(B,'vejtromle','Vejtromle','vejtromlen','en vejtromle','Road roller','a road roller','Straßenwalze','die Straßenwalze','eine Straßenwalze',2,'stor','jord','Vejtromlen har store tunge tromler i stedet for hjul og gør asfalten flad.')
m(B,'asfaltudlaegger','Asfaltudlægger','asfaltudlæggeren','en asfaltudlægger','Asphalt paver','an asphalt paver','Straßenfertiger','den Straßenfertiger','ein Straßenfertiger',2,'stor','jord','Asfaltudlæggeren lægger varm asfalt ud i en jævn stribe bag sig.')
m(B,'betonpumpe','Betonpumpe','betonpumpen','en betonpumpe','Concrete pump','a concrete pump','Betonpumpe','die Betonpumpe','eine Betonpumpe',2,'kaempe','jord','Betonpumpen har en lang foldet arm, der pumper beton højt op.')
m(B,'teleskoplaesser','Teleskoplæsser','teleskoplæsseren','en teleskoplæsser','Telehandler','a telehandler','Teleskoplader','den Teleskoplader','ein Teleskoplader',2,'stor','jord','Teleskoplæsseren kan skyde armen ud og løfte paller højt op.')

B='byen'
m(B,'bus','Bus','bussen','en bus','Bus','a bus','Bus','den Bus','ein Bus',1,'kaempe','jord','Bussen kører den samme rute og stopper ved stoppestederne.')
m(B,'bil','Bil','bilen','en bil','Car','a car','Auto','das Auto','ein Auto',1,'mellem','jord','En bil har fire hjul og plads til hele familien.')
m(B,'cykel','Cykel','cyklen','en cykel','Bicycle','a bicycle','Fahrrad','das Fahrrad','ein Fahrrad',1,'lille','jord','Cyklen kører på dine ben. Der er ingen motor.')
m(B,'skraldebil','Skraldebil','skraldebilen','en skraldebil','Bin lorry','a bin lorry','Müllauto','das Müllauto','ein Müllauto',1,'stor','jord','Skraldebilen tømmer skraldespandene og presser affaldet sammen bagi.')
m(B,'lastbil','Lastbil','lastbilen','en lastbil','Lorry','a lorry','Lastwagen','den Lastwagen','ein Lastwagen',2,'stor','jord','Lastbilen kører varer ud til butikkerne.')
m(B,'taxa','Taxa','taxaen','en taxa','Taxi','a taxi','Taxi','das Taxi','ein Taxi',2,'mellem','jord','Taxaen har et lille skilt på taget, der lyser, når den er ledig.')
m(B,'ladcykel','Ladcykel','ladcyklen','en ladcykel','Cargo bike','a cargo bike','Lastenrad','das Lastenrad','ein Lastenrad',2,'mellem','jord','Ladcyklen har en stor kasse foran, hvor børn eller indkøb kan sidde.')
m(B,'varevogn','Varevogn','varevognen','en varevogn','Van','a van','Lieferwagen','den Lieferwagen','ein Lieferwagen',2,'stor','jord','Varevognen har plads til pakker og værktøj bagi.')
m(B,'motorcykel','Motorcykel','motorcyklen','en motorcykel','Motorbike','a motorbike','Motorrad','das Motorrad','ein Motorrad',2,'mellem','jord','Motorcyklen har to hjul og en motor. Man skal have hjelm på.')
m(B,'knallert','Knallert','knallerten','en knallert','Moped','a moped','Mofa','das Mofa','ein Mofa',2,'lille','jord','Knallerten er en lille motorcykel, der kører langsommere.')
m(B,'loebehjul','Løbehjul','løbehjulet','et løbehjul','Scooter','a scooter','Tretroller','den Tretroller','ein Tretroller',2,'lille','jord','På løbehjulet sparker man sig frem med den ene fod.')
m(B,'fejemaskine','Fejemaskine','fejemaskinen','en fejemaskine','Road sweeper','a road sweeper','Kehrmaschine','die Kehrmaschine','eine Kehrmaschine',2,'stor','jord','Fejemaskinen har runde koste, der drejer rundt og fejer gaden ren.')
m(B,'sneplov','Sneplov','sneploven','en sneplov','Snowplough','a snowplough','Schneepflug','den Schneepflug','ein Schneepflug',2,'stor','jord','Sneploven skubber sne væk fra vejen og strør salt eller grus bagefter.')

B='udrykning'
m(B,'brandbil','Brandbil','brandbilen','en brandbil','Fire engine','a fire engine','Feuerwehrauto','das Feuerwehrauto','ein Feuerwehrauto',1,'stor','jord','Brandbilen har vand, slanger og stiger med, når den kører ud til en brand.')
m(B,'ambulance','Ambulance','ambulancen','en ambulance','Ambulance','an ambulance','Krankenwagen','den Krankenwagen','ein Krankenwagen',1,'stor','jord','Ambulancen kører syge og tilskadekomne hurtigt på hospitalet.')
m(B,'politibil','Politibil','politibilen','en politibil','Police car','a police car','Polizeiauto','das Polizeiauto','ein Polizeiauto',1,'mellem','jord','Politibilen har blå blink på taget og en sirene.')
m(B,'stigevogn','Stigevogn','stigevognen','en stigevogn','Turntable ladder','a turntable ladder','Drehleiter','die Drehleiter','eine Drehleiter',2,'kaempe','jord','Stigevognen har en lang stige, der kan dreje rundt og nå højt op på et hus.')
m(B,'politimotorcykel','Politimotorcykel','politimotorcyklen','en politimotorcykel','Police motorbike','a police motorbike','Polizeimotorrad','das Polizeimotorrad','ein Polizeimotorrad',2,'mellem','jord','Politimotorcyklen kan komme hurtigt frem i tæt trafik.')
m(B,'kranbil','Kranbil','kranbilen','en kranbil','Recovery truck','a recovery truck','Abschleppwagen','den Abschleppwagen','ein Abschleppwagen',2,'stor','jord','Kranbilen hjælper biler, der er gået i stykker, og trækker dem på værksted.')
m(B,'redningshelikopter','Redningshelikopter','redningshelikopteren','en redningshelikopter','Rescue helicopter','a rescue helicopter','Rettungshubschrauber','den Rettungshubschrauber','ein Rettungshubschrauber',2,'stor','luft','Redningshelikopteren kan lande tæt på der, hvor der er brug for hjælp.')
m(B,'redningsbaad','Redningsbåd','redningsbåden','en redningsbåd','Lifeboat','a lifeboat','Seenotrettungsboot','das Seenotrettungsboot','ein Seenotrettungsboot',2,'stor','vand','Redningsbåden sejler ud i storm og hjælper folk på havet.')
m(B,'akutlaegebil','Akutlægebil','akutlægebilen','en akutlægebil','Emergency doctor car','an emergency doctor car','Notarztauto','das Notarztauto','ein Notarztauto',2,'mellem','jord','Akutlægebilen kører en læge ud til syge, før ambulancen er fremme.')

B='bondegaarden'
m(B,'traktor','Traktor','traktoren','en traktor','Tractor','a tractor','Traktor','den Traktor','ein Traktor',1,'stor','jord','Traktoren har store baghjul og kan trække alle de andre maskiner på marken.')
m(B,'mejetaersker','Mejetærsker','mejetærskeren','en mejetærsker','Combine harvester','a combine harvester','Mähdrescher','den Mähdrescher','ein Mähdrescher',1,'kaempe','jord','Mejetærskeren høster kornet og skiller kernerne fra halmen.')
m(B,'gyllevogn','Gyllevogn','gyllevognen','en gyllevogn','Slurry tanker','a slurry tanker','Güllefass','das Güllefass','ein Güllefass',1,'stor','jord','Gyllevognen kører gylle fra dyrene ud på marken som gødning.')
m(B,'plov','Plov','ploven','en plov','Plough','a plough','Pflug','den Pflug','ein Pflug',1,'mellem','jord','Ploven vender jorden, så den er klar til at blive sået.')
m(B,'harve','Harve','harven','en harve','Harrow','a harrow','Egge','die Egge','eine Egge',2,'mellem','jord','Harven gør jorden fin og jævn efter ploven.')
m(B,'saamaskine','Såmaskine','såmaskinen','en såmaskine','Seed drill','a seed drill','Sämaschine','die Sämaschine','eine Sämaschine',2,'mellem','jord','Såmaskinen lægger frøene i lige rækker i jorden.')
m(B,'marksproejte','Marksprøjte','marksprøjten','en marksprøjte','Field sprayer','a field sprayer','Feldspritze','die Feldspritze','eine Feldspritze',2,'stor','jord','Marksprøjten har lange arme, der foldes ud over marken.')
m(B,'ballepresser','Ballepresser','ballepresseren','en ballepresser','Baler','a baler','Ballenpresse','die Ballenpresse','eine Ballenpresse',2,'mellem','jord','Ballepresseren samler halm og hø og ruller det til store baller.')
m(B,'finsnitter','Finsnitter','finsnitteren','en finsnitter','Forage harvester','a forage harvester','Feldhäcksler','den Feldhäcksler','ein Feldhäcksler',2,'kaempe','jord','Finsnitteren hakker majs og græs i små stykker til køernes foder.')
m(B,'minilaesser','Minilæsser','minilæsseren','en minilæsser','Farm loader','a farm loader','Hoflader','den Hoflader','ein Hoflader',2,'mellem','jord','Minilæsseren er lille og stærk og kører foder og halm rundt i stalden.')
m(B,'fodervogn','Fodervogn','fodervognen','en fodervogn','Feed mixer wagon','a feed mixer wagon','Futtermischwagen','den Futtermischwagen','ein Futtermischwagen',2,'stor','jord','Fodervognen blander køernes foder og lægger det ud foran dem.')
m(B,'kartoffeloptager','Kartoffeloptager','kartoffeloptageren','en kartoffeloptager','Potato harvester','a potato harvester','Kartoffelroder','den Kartoffelroder','ein Kartoffelroder',2,'stor','jord','Kartoffeloptageren graver kartoflerne op og ryster jorden af.')
m(B,'malkerobot','Malkerobot','malkerobotten','en malkerobot','Milking robot','a milking robot','Melkroboter','den Melkroboter','ein Melkroboter',2,'stor','jord','Køerne går selv ind i malkerobotten, når de vil malkes.')

B='vaerktoej'
m(B,'hammer','Hammer','hammeren','en hammer','Hammer','a hammer','Hammer','den Hammer','ein Hammer',1,'mellem','jord','Med hammeren slår man søm i træ.')
m(B,'skruetraekker','Skruetrækker','skruetrækkeren','en skruetrækker','Screwdriver','a screwdriver','Schraubenzieher','den Schraubenzieher','ein Schraubenzieher',1,'mellem','jord','Skruetrækkeren drejer skruer i og ud.')
m(B,'tang','Tang','tangen','en tang','Pliers','a pair of pliers','Zange','die Zange','eine Zange',1,'mellem','jord','Tangen kan holde fast og klippe ståltråd over.')
m(B,'haandsav','Håndsav','håndsaven','en håndsav','Handsaw','a handsaw','Handsäge','die Handsäge','eine Handsäge',1,'stor','jord','Håndsaven har skarpe tænder og saver træ, når man trækker den frem og tilbage.')
m(B,'tommestok','Tommestok','tommestokken','en tommestok','Folding rule','a folding rule','Zollstock','den Zollstock','ein Zollstock',1,'mellem','jord','Tommestokken kan foldes ud, så man kan måle, hvor langt noget er.')
m(B,'boremaskine','Boremaskine','boremaskinen','en boremaskine','Drill','a drill','Bohrmaschine','die Bohrmaschine','eine Bohrmaschine',2,'mellem','jord','Boremaskinen laver huller i væggen med et bor, der drejer rundt.')
m(B,'skruemaskine','Skruemaskine','skruemaskinen','en skruemaskine','Cordless screwdriver','a cordless screwdriver','Akkuschrauber','den Akkuschrauber','ein Akkuschrauber',2,'mellem','jord','Skruemaskinen har et batteri og skruer skruer i meget hurtigt.')
m(B,'vinkelsliber','Vinkelsliber','vinkelsliberen','en vinkelsliber','Angle grinder','an angle grinder','Winkelschleifer','den Winkelschleifer','ein Winkelschleifer',2,'mellem','jord','Vinkelsliberen har en rund skive, der drejer meget hurtigt og kan skære i metal.')
m(B,'stiksav','Stiksav','stiksaven','en stiksav','Jigsaw','a jigsaw','Stichsäge','die Stichsäge','eine Stichsäge',2,'mellem','jord','Stiksaven har en lille klinge, der går op og ned, så man kan save buede former.')
m(B,'rundsav','Rundsav','rundsaven','en rundsav','Circular saw','a circular saw','Kreissäge','die Kreissäge','eine Kreissäge',2,'mellem','jord','Rundsaven har en rund klinge med tænder og saver lige snit.')
m(B,'vaterpas','Vaterpas','vaterpasset','et vaterpas','Spirit level','a spirit level','Wasserwaage','die Wasserwaage','eine Wasserwaage',2,'stor','jord','Vaterpasset har en lille luftboble, der viser, om noget hænger helt lige.')
m(B,'skruenoegle','Skruenøgle','skruenøglen','en skruenøgle','Spanner','a spanner','Schraubenschlüssel','den Schraubenschlüssel','ein Schraubenschlüssel',2,'mellem','jord','Skruenøglen passer om en møtrik og kan skrue den fast.')

B='havnen'
m(B,'containerskib','Containerskib','containerskibet','et containerskib','Container ship','a container ship','Containerschiff','das Containerschiff','ein Containerschiff',1,'kaempe','vand','Containerskibet sejler tusindvis af containere over havet.')
m(B,'faerge','Færge','færgen','en færge','Ferry','a ferry','Fähre','die Fähre','eine Fähre',1,'kaempe','vand','Færgen sejler biler og mennesker over vandet.')
m(B,'sejlbaad','Sejlbåd','sejlbåden','en sejlbåd','Sailing boat','a sailing boat','Segelboot','das Segelboot','ein Segelboot',1,'stor','vand','Sejlbåden bliver skubbet frem af vinden i sejlet.')
m(B,'fiskekutter','Fiskekutter','fiskekutteren','en fiskekutter','Fishing boat','a fishing boat','Fischkutter','den Fischkutter','ein Fischkutter',1,'stor','vand','Fiskekutteren sejler ud med net og kommer hjem med fisk.')
m(B,'slaebebaad','Slæbebåd','slæbebåden','en slæbebåd','Tugboat','a tugboat','Schlepper','den Schlepper','ein Schlepper',2,'stor','vand','Slæbebåden er lille men meget stærk. Den trækker store skibe ind i havnen.')
m(B,'containerkran','Containerkran','containerkranen','en containerkran','Container crane','a container crane','Containerbrücke','die Containerbrücke','eine Containerbrücke',2,'kaempe','jord','Containerkranen løfter containere af og på skibene.')
m(B,'straddle_carrier','Straddle carrier','straddle carrieren','en straddle carrier','Straddle carrier','a straddle carrier','Van Carrier','den Van Carrier','ein Van Carrier',2,'stor','jord','Straddle carrieren kører hen over en container på lange ben og løfter den op.')
m(B,'reachstacker','Reachstacker','reachstackeren','en reachstacker','Reach stacker','a reach stacker','Containerstapler','den Containerstapler','ein Containerstapler',2,'stor','jord','Reachstackeren griber en container med en lang arm og stabler den.')
m(B,'gaffeltruck','Gaffeltruck','gaffeltrucken','en gaffeltruck','Forklift','a forklift','Gabelstapler','den Gabelstapler','ein Gabelstapler',2,'mellem','jord','Gaffeltrucken løfter paller på to lange gafler.')

B='lufthavnen'
m(B,'fly','Fly','flyet','et fly','Aeroplane','an aeroplane','Flugzeug','das Flugzeug','ein Flugzeug',1,'kaempe','jord','Flyet har vinger og motorer og flyver folk til andre lande.')
m(B,'helikopter','Helikopter','helikopteren','en helikopter','Helicopter','a helicopter','Hubschrauber','den Hubschrauber','ein Hubschrauber',1,'stor','luft','Helikopteren har en stor propel på taget og kan lette lige op.')
m(B,'lufthavnsbrandbil','Lufthavnsbrandbil','lufthavnsbrandbilen','en lufthavnsbrandbil','Airport fire engine','an airport fire engine','Flughafen-Feuerwehrauto','das Flughafen-Feuerwehrauto','ein Flughafen-Feuerwehrauto',1,'stor','jord','Lufthavnsbrandbilen er ekstra stor og kan sprøjte skum langt ud.')
m(B,'bagagetog','Bagagetog','bagagetoget','et bagagetog','Baggage train','a baggage train','Gepäckzug','den Gepäckzug','ein Gepäckzug',1,'stor','jord','Bagagetoget er en lille traktor med vogne, der kører kufferterne ud til flyet.')
m(B,'flyslaeber','Flyslæber','flyslæberen','en flyslæber','Pushback tug','a pushback tug','Flugzeugschlepper','den Flugzeugschlepper','ein Flugzeugschlepper',2,'mellem','jord','Flyslæberen er lav og stærk og skubber flyet baglæns væk fra gaten.')
m(B,'trappebil','Trappebil','trappebilen','en trappebil','Stair truck','a stair truck','Treppenwagen','den Treppenwagen','ein Treppenwagen',2,'stor','jord','Trappebilen kører en trappe hen til flyets dør.')
m(B,'cateringbil','Cateringbil','cateringbilen','en cateringbil','Catering truck','a catering truck','Cateringwagen','den Cateringwagen','ein Cateringwagen',2,'stor','jord','Cateringbilen løfter sin kasse op og bringer mad og drikke ind i flyet.')
m(B,'tankbil','Tankbil','tankbilen','en tankbil','Fuel tanker','a fuel tanker','Tankwagen','den Tankwagen','ein Tankwagen',2,'stor','jord','Tankbilen fylder brændstof på flyet.')
m(B,'afisningsbil','Afisningsbil','afisningsbilen','en afisningsbil','De-icing truck','a de-icing truck','Enteisungsfahrzeug','das Enteisungsfahrzeug','ein Enteisungsfahrzeug',2,'stor','jord','Afisningsbilen sprøjter is og sne af flyets vinger om vinteren.')
m(B,'lufthavnsbus','Lufthavnsbus','lufthavnsbussen','en lufthavnsbus','Apron bus','an apron bus','Vorfeldbus','den Vorfeldbus','ein Vorfeldbus',2,'stor','jord','Lufthavnsbussen er bred og lav og kører passagerer ud til flyet.')
m(B,'baandvogn','Båndvogn','båndvognen','en båndvogn','Belt loader','a belt loader','Förderbandwagen','den Förderbandwagen','ein Förderbandwagen',2,'mellem','jord','Båndvognen har et rullende bånd, der kører kufferterne op i flyets mave.')

B='skinner'
m(B,'damplokomotiv','Damplokomotiv','damplokomotivet','et damplokomotiv','Steam locomotive','a steam locomotive','Dampflok','die Dampflok','eine Dampflok',1,'kaempe','jord','Damplokomotivet brænder kul og laver damp, der får hjulene til at dreje.')
m(B,'intercitytog','Intercitytog','intercitytoget','et intercitytog','Intercity train','an intercity train','Intercity','den Intercity','ein Intercity',1,'kaempe','jord','Intercitytoget kører hurtigt mellem de store byer.')
m(B,'metro','Metro','metroen','en metro','Metro train','a metro train','U-Bahn','die U-Bahn','eine U-Bahn',1,'stor','jord','Metroen kører mest under jorden, og mange metrotog kører helt uden fører.')
m(B,'godstog','Godstog','godstoget','et godstog','Goods train','a goods train','Güterzug','den Güterzug','ein Güterzug',1,'kaempe','jord','Godstoget trækker mange vogne med varer i stedet for passagerer.')
m(B,'diesellokomotiv','Diesellokomotiv','diesellokomotivet','et diesellokomotiv','Diesel locomotive','a diesel locomotive','Diesellok','die Diesellok','eine Diesellok',2,'stor','jord','Diesellokomotivet har en stor motor og kan trække tunge vogne.')
m(B,'s_tog','S-tog','S-toget','et S-tog','Suburban train','a suburban train','S-Bahn','die S-Bahn','eine S-Bahn',2,'kaempe','jord','S-toget kører ofte og stopper på mange små stationer.')
m(B,'letbane','Letbane','letbanen','en letbane','Tram','a tram','Straßenbahn','die Straßenbahn','eine Straßenbahn',2,'stor','jord','Letbanen kører på skinner midt i byen og får strøm fra en ledning over sig.')
m(B,'draesine','Dræsine','dræsinen','en dræsine','Draisine','a draisine','Draisine','die Draisine','eine Draisine',2,'lille','jord','Dræsinen er en lille vogn på skinner, som man selv pumper eller træder frem.')
m(B,'skinnegraver','Skinnegraver','skinnegraveren','en skinnegraver','Road-rail excavator','a road-rail excavator','Zweiwegebagger','den Zweiwegebagger','ein Zweiwegebagger',2,'stor','jord','Skinnegraveren har både hjul og små skinnehjul, så den kan køre på vejen og på sporet.')

B='baade'
m(B,'robaad','Robåd','robåden','en robåd','Rowing boat','a rowing boat','Ruderboot','das Ruderboot','ein Ruderboot',1,'mellem','vand','I robåden sidder man med ryggen fremad og trækker årerne gennem vandet.')
m(B,'motorbaad','Motorbåd','motorbåden','en motorbåd','Motorboat','a motorboat','Motorboot','das Motorboot','ein Motorboot',1,'stor','vand','Motorbåden har en motor bagpå og kan sejle så hurtigt, at det sprøjter.')
m(B,'tankskib','Tankskib','tankskibet','et tankskib','Tanker','a tanker','Tanker','den Tanker','ein Tanker',1,'kaempe','vand','Tankskibet har store tanke inde i skroget og sejler olie og brændstof over havet.')
m(B,'krydstogtskib','Krydstogtskib','krydstogtskibet','et krydstogtskib','Cruise ship','a cruise ship','Kreuzfahrtschiff','das Kreuzfahrtschiff','ein Kreuzfahrtschiff',1,'kaempe','vand','Krydstogtskibet er som et flydende hotel med pool, restauranter og tusindvis af gæster.')
m(B,'sejlskib','Sejlskib','sejlskibet','et sejlskib','Tall ship','a tall ship','Großsegler','den Großsegler','ein Großsegler',1,'kaempe','vand','Sejlskibet har tre høje master og mange sejl. Sådan så skibene ud i gamle dage.')
m(B,'kajak','Kajak','kajakken','en kajak','Kayak','a kayak','Kajak','den Kajak','ein Kajak',2,'lille','vand','I kajakken sidder man helt nede i båden og padler med en pagaj, der har blad i begge ender.')
m(B,'jolle','Jolle','jollen','en jolle','Dinghy','a dinghy','Jolle','die Jolle','eine Jolle',2,'lille','vand','Jollen er en lille sejlbåd til én person. Mange børn lærer at sejle i en jolle.')
m(B,'katamaran','Katamaran','katamaranen','en katamaran','Catamaran','a catamaran','Katamaran','den Katamaran','ein Katamaran',2,'stor','vand','Katamaranen har to smalle skrog ved siden af hinanden, så den ligger meget roligt.')
m(B,'gummibaad','Gummibåd','gummibåden','en gummibåd','Inflatable boat','an inflatable boat','Schlauchboot','das Schlauchboot','ein Schlauchboot',2,'mellem','vand','Gummibåden er fyldt med luft, så den bliver oven på vandet.')
m(B,'vandscooter','Vandscooter','vandscooteren','en vandscooter','Water scooter','a water scooter','Wassermotorrad','das Wassermotorrad','ein Wassermotorrad',2,'lille','vand','På vandscooteren sidder man som på en motorcykel og kører hen over vandet.')
m(B,'luftpudebaad','Luftpudebåd','luftpudebåden','en luftpudebåd','Hovercraft','a hovercraft','Luftkissenboot','das Luftkissenboot','ein Luftkissenboot',2,'stor','vand','Luftpudebåden svæver på en pude af luft og kan køre både på vand og på land.')
m(B,'isbryder','Isbryder','isbryderen','en isbryder','Icebreaker','an icebreaker','Eisbrecher','den Eisbrecher','ein Eisbrecher',2,'kaempe','vand','Isbryderen har en tyk og stærk bov, der knuser isen, så andre skibe kan komme igennem.')
m(B,'hjuldamper','Hjuldamper','hjuldamperen','en hjuldamper','Paddle steamer','a paddle steamer','Raddampfer','den Raddampfer','ein Raddampfer',2,'stor','vand','Hjuldamperen har store hjul med skovle på siden, der drejer rundt og skubber den frem.')
m(B,'sandsuger','Sandsuger','sandsugeren','en sandsuger','Dredger','a dredger','Saugbagger','den Saugbagger','ein Saugbagger',2,'stor','vand','Sandsugeren suger sand op fra havbunden gennem et langt rør.')
m(B,'vindmoelleskib','Vindmølleskib','vindmølleskibet','et vindmølleskib','Wind turbine ship','a wind turbine ship','Errichterschiff','das Errichterschiff','ein Errichterschiff',2,'kaempe','vand','Vindmølleskibet stiller sig op på lange ben på havbunden og bygger vindmøller ude på havet.')

B='forsvaret'
m(B,'kampvogn','Kampvogn','kampvognen','en kampvogn','Tank','a tank','Kampfpanzer','den Kampfpanzer','ein Kampfpanzer',1,'stor','jord','Kampvognen kører på brede larvefødder og har tykke plader af stål, der beskytter dem, der sidder indeni.')
m(B,'jagerfly','Jagerfly','jagerflyet','et jagerfly','Fighter jet','a fighter jet','Kampfjet','den Kampfjet','ein Kampfjet',1,'stor','luft','Jagerflyet er så hurtigt, at det kan flyve hurtigere end lyden.')
m(B,'transportfly','Transportfly','transportflyet','et transportfly','Transport plane','a transport plane','Transportflugzeug','das Transportflugzeug','ein Transportflugzeug',1,'kaempe','jord','Transportflyet har en stor klap bagi, så biler og lastbiler kan køre lige ind i flyet.')
m(B,'militaerhelikopter','Militærhelikopter','militærhelikopteren','en militærhelikopter','Transport helicopter','a transport helicopter','Transporthubschrauber','den Transporthubschrauber','ein Transporthubschrauber',1,'stor','luft','Den store militærhelikopter har to propeller og kan løfte en bil i et reb under sig.')
m(B,'militaerlastbil','Militærlastbil','militærlastbilen','en militærlastbil','Army truck','an army truck','Militärlaster','den Militärlaster','ein Militärlaster',1,'stor','jord','Militærlastbilen har store hjul og kan køre gennem mudder og dybe vandpytter.')
m(B,'mandskabsvogn','Pansret mandskabsvogn','den pansrede mandskabsvogn','en pansret mandskabsvogn','Armoured personnel carrier','an armoured personnel carrier','Schützenpanzer','den Schützenpanzer','ein Schützenpanzer',2,'stor','jord','Den pansrede mandskabsvogn har otte hjul og kører soldater sikkert frem bag tykke plader.')
m(B,'minerydder','Minerydder','minerydderen','en minerydder','Mine clearer','a mine clearer','Minenräumpanzer','den Minenräumpanzer','ein Minenräumpanzer',2,'stor','jord','Minerydderen har en tromle med kæder foran, der slår på jorden og gør vejen sikker.')
m(B,'bjaergningskampvogn','Bjærgningskampvogn','bjærgningskampvognen','en bjærgningskampvogn','Recovery tank','a recovery tank','Bergepanzer','den Bergepanzer','ein Bergepanzer',2,'stor','jord','Bjærgningskampvognen har en kran og et stærkt spil og trækker andre køretøjer fri, når de sidder fast.')
m(B,'brolaegger','Brolægger','brolæggeren','en brolægger','Bridge layer','a bridge layer','Brückenleger','den Brückenleger','ein Brückenleger',2,'stor','jord','Brolæggeren har en sammenfoldet bro på ryggen og kan lægge den ud over en å på få minutter.')
m(B,'terraenbil','Terrænbil','terrænbilen','en terrænbil','Army off-roader','an army off-roader','Geländewagen','den Geländewagen','ein Geländewagen',2,'mellem','jord','Terrænbilen er lille og stærk og kan køre, hvor der ingen vej er.')
m(B,'radarfly','Radarfly','radarflyet','et radarfly','Radar plane','a radar plane','Radarflugzeug','das Radarflugzeug','ein Radarflugzeug',2,'kaempe','luft','Radarflyet har en stor rund skive på ryggen, der drejer rundt og holder øje med himlen langt væk.')
m(B,'tankfly','Tankfly','tankflyet','et tankfly','Tanker plane','a tanker plane','Tankflugzeug','das Tankflugzeug','ein Tankflugzeug',2,'kaempe','luft','Tankflyet kan fylde brændstof på andre fly, mens de flyver.')
m(B,'fregat','Fregat','fregatten','en fregat','Frigate','a frigate','Fregatte','die Fregatte','eine Fregatte',2,'kaempe','vand','Fregatten er et stort gråt skib med radar på masten og plads til en helikopter bagpå.')
m(B,'ubaad','Ubåd','ubåden','en ubåd','Submarine','a submarine','U-Boot','das U-Boot','ein U-Boot',2,'kaempe','vand','Ubåden kan dykke ned og sejle under vandet i mange dage.')
m(B,'militaerambulance','Militærambulance','militærambulancen','en militærambulance','Army ambulance','an army ambulance','Sanitätsfahrzeug','das Sanitätsfahrzeug','ein Sanitätsfahrzeug',2,'stor','jord','Militærambulancen har panser og kører syge og sårede hurtigt hen til en læge.')
