// Kend maskinerne: indhold. Laves af gen_data.py (Claudes arbejdsmappe) ud fra maskiner.py. Motoren er Kend Dyrenes.
// En maskine er med, naar helfiguren staar i assets/grafik.js (laves af tools/grafik.py ud fra manifest.json).
// Navne og fakta er Claudes bud og ikke fagligt gennemgaaet.
window.KD = window.KD || {};
KD.SPIL = 'maskiner';
KD.ASSETS = 'assets/';
KD.LYDMAPPE = 'assets/07_audio/';

// Kategorierne: id, dansk, engelsk, tysk, finalescene
KD.KAT = [["byggepladsen", "Byggepladsen", "Building site", "Die Baustelle", "byggepladsen"], ["byen", "Byen", "In town", "In der Stadt", "byen"], ["bondegaarden", "Bondegården", "On the farm", "Auf dem Bauernhof", "bondegaarden"], ["udrykning", "Udrykning", "Emergency", "Im Einsatz", "udrykning"], ["vaerktoej", "Værktøj", "Tools", "Werkzeug", "vaerkstedet"], ["havnen", "Havnen", "The harbour", "Der Hafen", "havnen"], ["lufthavnen", "Lufthavnen", "The airport", "Der Flughafen", "lufthavnen"], ["skinner", "Skinner", "On the rails", "Auf Schienen", "banegaarden"]];

// id, kategori, navn, bestemt form, ubestemt form, engelsk, engelsk med a/an, tysk, tysk akkusativ, tysk ubestemt, niveau, stoerrelse, zone, fakta
KD.RAA = [["gravko", "byggepladsen", "Gravko", "gravkoen", "en gravko", "Excavator", "an excavator", "Bagger", "den Bagger", "ein Bagger", 1, "kaempe", "jord", "Gravkoen kører på larvefødder og graver med en stor skovl for enden af armen."], ["taarnkran", "byggepladsen", "Tårnkran", "tårnkranen", "en tårnkran", "Tower crane", "a tower crane", "Baukran", "den Baukran", "ein Baukran", 1, "kaempe", "jord", "Tårnkranen er højere end husene. Føreren sidder helt oppe i et lille hus på toppen."], ["betonbil", "byggepladsen", "Betonbil", "betonbilen", "en betonbil", "Cement mixer", "a cement mixer", "Betonmischer", "den Betonmischer", "ein Betonmischer", 1, "stor", "jord", "Tromlen på betonbilen drejer hele tiden, så betonen ikke bliver hård på vejen."], ["bulldozer", "byggepladsen", "Bulldozer", "bulldozeren", "en bulldozer", "Bulldozer", "a bulldozer", "Planierraupe", "die Planierraupe", "eine Planierraupe", 1, "stor", "jord", "Bulldozeren skubber jord og sten med det store blad foran."], ["tipvogn", "byggepladsen", "Tipvogn", "tipvognen", "en tipvogn", "Dump truck", "a dump truck", "Kipplaster", "den Kipplaster", "ein Kipplaster", 1, "stor", "jord", "Tipvognen kan løfte ladet, så jord og grus glider ud bagi."], ["minigraver", "byggepladsen", "Minigraver", "minigraveren", "en minigraver", "Mini excavator", "a mini excavator", "Minibagger", "den Minibagger", "ein Minibagger", 2, "mellem", "jord", "Minigraveren er så lille, at den kan komme ind i en have og grave."], ["rendegraver", "byggepladsen", "Rendegraver", "rendegraveren", "en rendegraver", "Backhoe loader", "a backhoe loader", "Baggerlader", "den Baggerlader", "ein Baggerlader", 2, "stor", "jord", "Rendegraveren har en skovl foran og en gravearm bagpå. Føreren drejer sædet rundt."], ["hjulgraver", "byggepladsen", "Hjulgraver", "hjulgraveren", "en hjulgraver", "Wheeled excavator", "a wheeled excavator", "Mobilbagger", "den Mobilbagger", "ein Mobilbagger", 2, "stor", "jord", "Hjulgraveren er en gravemaskine på hjul, så den kan køre på vejen."], ["hjullaesser", "byggepladsen", "Hjullæsser", "hjullæsseren", "en hjullæsser", "Wheel loader", "a wheel loader", "Radlader", "den Radlader", "ein Radlader", 2, "stor", "jord", "Hjullæsseren løfter grus og sand i en bred skovl. Den knækker på midten, når den drejer."], ["dumper", "byggepladsen", "Dumper", "dumperen", "en dumper", "Articulated dumper", "an articulated dumper", "Dumper", "den Dumper", "ein Dumper", 2, "kaempe", "jord", "Dumperen kører med jord over mudrede byggepladser. Den knækker på midten, når den drejer."], ["mobilkran", "byggepladsen", "Mobilkran", "mobilkranen", "en mobilkran", "Mobile crane", "a mobile crane", "Autokran", "den Autokran", "ein Autokran", 2, "kaempe", "jord", "Mobilkranen kører selv hen til byggepladsen og sætter støtteben ud, før den løfter."], ["vejtromle", "byggepladsen", "Vejtromle", "vejtromlen", "en vejtromle", "Road roller", "a road roller", "Straßenwalze", "die Straßenwalze", "eine Straßenwalze", 2, "stor", "jord", "Vejtromlen har store tunge tromler i stedet for hjul og gør asfalten flad."], ["asfaltudlaegger", "byggepladsen", "Asfaltudlægger", "asfaltudlæggeren", "en asfaltudlægger", "Asphalt paver", "an asphalt paver", "Straßenfertiger", "den Straßenfertiger", "ein Straßenfertiger", 2, "stor", "jord", "Asfaltudlæggeren lægger varm asfalt ud i en jævn stribe bag sig."], ["betonpumpe", "byggepladsen", "Betonpumpe", "betonpumpen", "en betonpumpe", "Concrete pump", "a concrete pump", "Betonpumpe", "die Betonpumpe", "eine Betonpumpe", 2, "kaempe", "jord", "Betonpumpen har en lang foldet arm, der pumper beton højt op."], ["teleskoplaesser", "byggepladsen", "Teleskoplæsser", "teleskoplæsseren", "en teleskoplæsser", "Telehandler", "a telehandler", "Teleskoplader", "den Teleskoplader", "ein Teleskoplader", 2, "stor", "jord", "Teleskoplæsseren kan skyde armen ud og løfte paller højt op."], ["bus", "byen", "Bus", "bussen", "en bus", "Bus", "a bus", "Bus", "den Bus", "ein Bus", 1, "kaempe", "jord", "Bussen kører den samme rute og stopper ved stoppestederne."], ["bil", "byen", "Bil", "bilen", "en bil", "Car", "a car", "Auto", "das Auto", "ein Auto", 1, "mellem", "jord", "En bil har fire hjul og plads til hele familien."], ["cykel", "byen", "Cykel", "cyklen", "en cykel", "Bicycle", "a bicycle", "Fahrrad", "das Fahrrad", "ein Fahrrad", 1, "lille", "jord", "Cyklen kører på dine ben. Der er ingen motor."], ["skraldebil", "byen", "Skraldebil", "skraldebilen", "en skraldebil", "Bin lorry", "a bin lorry", "Müllauto", "das Müllauto", "ein Müllauto", 1, "stor", "jord", "Skraldebilen tømmer skraldespandene og presser affaldet sammen bagi."], ["lastbil", "byen", "Lastbil", "lastbilen", "en lastbil", "Lorry", "a lorry", "Lastwagen", "den Lastwagen", "ein Lastwagen", 2, "stor", "jord", "Lastbilen kører varer ud til butikkerne."], ["taxa", "byen", "Taxa", "taxaen", "en taxa", "Taxi", "a taxi", "Taxi", "das Taxi", "ein Taxi", 2, "mellem", "jord", "Taxaen har et lille skilt på taget, der lyser, når den er ledig."], ["ladcykel", "byen", "Ladcykel", "ladcyklen", "en ladcykel", "Cargo bike", "a cargo bike", "Lastenrad", "das Lastenrad", "ein Lastenrad", 2, "mellem", "jord", "Ladcyklen har en stor kasse foran, hvor børn eller indkøb kan sidde."], ["varevogn", "byen", "Varevogn", "varevognen", "en varevogn", "Van", "a van", "Lieferwagen", "den Lieferwagen", "ein Lieferwagen", 2, "stor", "jord", "Varevognen har plads til pakker og værktøj bagi."], ["motorcykel", "byen", "Motorcykel", "motorcyklen", "en motorcykel", "Motorbike", "a motorbike", "Motorrad", "das Motorrad", "ein Motorrad", 2, "mellem", "jord", "Motorcyklen har to hjul og en motor. Man skal have hjelm på."], ["knallert", "byen", "Knallert", "knallerten", "en knallert", "Moped", "a moped", "Mofa", "das Mofa", "ein Mofa", 2, "lille", "jord", "Knallerten er en lille motorcykel, der kører langsommere."], ["loebehjul", "byen", "Løbehjul", "løbehjulet", "et løbehjul", "Scooter", "a scooter", "Tretroller", "den Tretroller", "ein Tretroller", 2, "lille", "jord", "På løbehjulet sparker man sig frem med den ene fod."], ["fejemaskine", "byen", "Fejemaskine", "fejemaskinen", "en fejemaskine", "Road sweeper", "a road sweeper", "Kehrmaschine", "die Kehrmaschine", "eine Kehrmaschine", 2, "stor", "jord", "Fejemaskinen har runde koste, der drejer rundt og fejer gaden ren."], ["sneplov", "byen", "Sneplov", "sneploven", "en sneplov", "Snowplough", "a snowplough", "Schneepflug", "den Schneepflug", "ein Schneepflug", 2, "stor", "jord", "Sneploven skubber sne væk fra vejen og strør salt eller grus bagefter."], ["brandbil", "udrykning", "Brandbil", "brandbilen", "en brandbil", "Fire engine", "a fire engine", "Feuerwehrauto", "das Feuerwehrauto", "ein Feuerwehrauto", 1, "stor", "jord", "Brandbilen har vand, slanger og stiger med, når den kører ud til en brand."], ["ambulance", "udrykning", "Ambulance", "ambulancen", "en ambulance", "Ambulance", "an ambulance", "Krankenwagen", "den Krankenwagen", "ein Krankenwagen", 1, "stor", "jord", "Ambulancen kører syge og tilskadekomne hurtigt på hospitalet."], ["politibil", "udrykning", "Politibil", "politibilen", "en politibil", "Police car", "a police car", "Polizeiauto", "das Polizeiauto", "ein Polizeiauto", 1, "mellem", "jord", "Politibilen har blå blink på taget og en sirene."], ["stigevogn", "udrykning", "Stigevogn", "stigevognen", "en stigevogn", "Turntable ladder", "a turntable ladder", "Drehleiter", "die Drehleiter", "eine Drehleiter", 2, "kaempe", "jord", "Stigevognen har en lang stige, der kan dreje rundt og nå højt op på et hus."], ["politimotorcykel", "udrykning", "Politimotorcykel", "politimotorcyklen", "en politimotorcykel", "Police motorbike", "a police motorbike", "Polizeimotorrad", "das Polizeimotorrad", "ein Polizeimotorrad", 2, "mellem", "jord", "Politimotorcyklen kan komme hurtigt frem i tæt trafik."], ["kranbil", "udrykning", "Kranbil", "kranbilen", "en kranbil", "Recovery truck", "a recovery truck", "Abschleppwagen", "den Abschleppwagen", "ein Abschleppwagen", 2, "stor", "jord", "Kranbilen hjælper biler, der er gået i stykker, og trækker dem på værksted."], ["redningshelikopter", "udrykning", "Redningshelikopter", "redningshelikopteren", "en redningshelikopter", "Rescue helicopter", "a rescue helicopter", "Rettungshubschrauber", "den Rettungshubschrauber", "ein Rettungshubschrauber", 2, "stor", "luft", "Redningshelikopteren kan lande tæt på der, hvor der er brug for hjælp."], ["redningsbaad", "udrykning", "Redningsbåd", "redningsbåden", "en redningsbåd", "Lifeboat", "a lifeboat", "Seenotrettungsboot", "das Seenotrettungsboot", "ein Seenotrettungsboot", 2, "stor", "vand", "Redningsbåden sejler ud i storm og hjælper folk på havet."], ["akutlaegebil", "udrykning", "Akutlægebil", "akutlægebilen", "en akutlægebil", "Emergency doctor car", "an emergency doctor car", "Notarztauto", "das Notarztauto", "ein Notarztauto", 2, "mellem", "jord", "Akutlægebilen kører en læge ud til syge, før ambulancen er fremme."], ["traktor", "bondegaarden", "Traktor", "traktoren", "en traktor", "Tractor", "a tractor", "Traktor", "den Traktor", "ein Traktor", 1, "stor", "jord", "Traktoren har store baghjul og kan trække alle de andre maskiner på marken."], ["mejetaersker", "bondegaarden", "Mejetærsker", "mejetærskeren", "en mejetærsker", "Combine harvester", "a combine harvester", "Mähdrescher", "den Mähdrescher", "ein Mähdrescher", 1, "kaempe", "jord", "Mejetærskeren høster kornet og skiller kernerne fra halmen."], ["gyllevogn", "bondegaarden", "Gyllevogn", "gyllevognen", "en gyllevogn", "Slurry tanker", "a slurry tanker", "Güllefass", "das Güllefass", "ein Güllefass", 1, "stor", "jord", "Gyllevognen kører gylle fra dyrene ud på marken som gødning."], ["plov", "bondegaarden", "Plov", "ploven", "en plov", "Plough", "a plough", "Pflug", "den Pflug", "ein Pflug", 1, "mellem", "jord", "Ploven vender jorden, så den er klar til at blive sået."], ["harve", "bondegaarden", "Harve", "harven", "en harve", "Harrow", "a harrow", "Egge", "die Egge", "eine Egge", 2, "mellem", "jord", "Harven gør jorden fin og jævn efter ploven."], ["saamaskine", "bondegaarden", "Såmaskine", "såmaskinen", "en såmaskine", "Seed drill", "a seed drill", "Sämaschine", "die Sämaschine", "eine Sämaschine", 2, "mellem", "jord", "Såmaskinen lægger frøene i lige rækker i jorden."], ["marksproejte", "bondegaarden", "Marksprøjte", "marksprøjten", "en marksprøjte", "Field sprayer", "a field sprayer", "Feldspritze", "die Feldspritze", "eine Feldspritze", 2, "stor", "jord", "Marksprøjten har lange arme, der foldes ud over marken."], ["ballepresser", "bondegaarden", "Ballepresser", "ballepresseren", "en ballepresser", "Baler", "a baler", "Ballenpresse", "die Ballenpresse", "eine Ballenpresse", 2, "mellem", "jord", "Ballepresseren samler halm og hø og ruller det til store baller."], ["finsnitter", "bondegaarden", "Finsnitter", "finsnitteren", "en finsnitter", "Forage harvester", "a forage harvester", "Feldhäcksler", "den Feldhäcksler", "ein Feldhäcksler", 2, "kaempe", "jord", "Finsnitteren hakker majs og græs i små stykker til køernes foder."], ["minilaesser", "bondegaarden", "Minilæsser", "minilæsseren", "en minilæsser", "Farm loader", "a farm loader", "Hoflader", "den Hoflader", "ein Hoflader", 2, "mellem", "jord", "Minilæsseren er lille og stærk og kører foder og halm rundt i stalden."], ["fodervogn", "bondegaarden", "Fodervogn", "fodervognen", "en fodervogn", "Feed mixer wagon", "a feed mixer wagon", "Futtermischwagen", "den Futtermischwagen", "ein Futtermischwagen", 2, "stor", "jord", "Fodervognen blander køernes foder og lægger det ud foran dem."], ["kartoffeloptager", "bondegaarden", "Kartoffeloptager", "kartoffeloptageren", "en kartoffeloptager", "Potato harvester", "a potato harvester", "Kartoffelroder", "den Kartoffelroder", "ein Kartoffelroder", 2, "stor", "jord", "Kartoffeloptageren graver kartoflerne op og ryster jorden af."], ["malkerobot", "bondegaarden", "Malkerobot", "malkerobotten", "en malkerobot", "Milking robot", "a milking robot", "Melkroboter", "den Melkroboter", "ein Melkroboter", 2, "stor", "jord", "Køerne går selv ind i malkerobotten, når de vil malkes."], ["hammer", "vaerktoej", "Hammer", "hammeren", "en hammer", "Hammer", "a hammer", "Hammer", "den Hammer", "ein Hammer", 1, "mellem", "jord", "Med hammeren slår man søm i træ."], ["skruetraekker", "vaerktoej", "Skruetrækker", "skruetrækkeren", "en skruetrækker", "Screwdriver", "a screwdriver", "Schraubenzieher", "den Schraubenzieher", "ein Schraubenzieher", 1, "mellem", "jord", "Skruetrækkeren drejer skruer i og ud."], ["tang", "vaerktoej", "Tang", "tangen", "en tang", "Pliers", "a pair of pliers", "Zange", "die Zange", "eine Zange", 1, "mellem", "jord", "Tangen kan holde fast og klippe ståltråd over."], ["haandsav", "vaerktoej", "Håndsav", "håndsaven", "en håndsav", "Handsaw", "a handsaw", "Handsäge", "die Handsäge", "eine Handsäge", 1, "stor", "jord", "Håndsaven har skarpe tænder og saver træ, når man trækker den frem og tilbage."], ["tommestok", "vaerktoej", "Tommestok", "tommestokken", "en tommestok", "Folding rule", "a folding rule", "Zollstock", "den Zollstock", "ein Zollstock", 1, "mellem", "jord", "Tommestokken kan foldes ud, så man kan måle, hvor langt noget er."], ["boremaskine", "vaerktoej", "Boremaskine", "boremaskinen", "en boremaskine", "Drill", "a drill", "Bohrmaschine", "die Bohrmaschine", "eine Bohrmaschine", 2, "mellem", "jord", "Boremaskinen laver huller i væggen med et bor, der drejer rundt."], ["skruemaskine", "vaerktoej", "Skruemaskine", "skruemaskinen", "en skruemaskine", "Cordless screwdriver", "a cordless screwdriver", "Akkuschrauber", "den Akkuschrauber", "ein Akkuschrauber", 2, "mellem", "jord", "Skruemaskinen har et batteri og skruer skruer i meget hurtigt."], ["vinkelsliber", "vaerktoej", "Vinkelsliber", "vinkelsliberen", "en vinkelsliber", "Angle grinder", "an angle grinder", "Winkelschleifer", "den Winkelschleifer", "ein Winkelschleifer", 2, "mellem", "jord", "Vinkelsliberen har en rund skive, der drejer meget hurtigt og kan skære i metal."], ["stiksav", "vaerktoej", "Stiksav", "stiksaven", "en stiksav", "Jigsaw", "a jigsaw", "Stichsäge", "die Stichsäge", "eine Stichsäge", 2, "mellem", "jord", "Stiksaven har en lille klinge, der går op og ned, så man kan save buede former."], ["rundsav", "vaerktoej", "Rundsav", "rundsaven", "en rundsav", "Circular saw", "a circular saw", "Kreissäge", "die Kreissäge", "eine Kreissäge", 2, "mellem", "jord", "Rundsaven har en rund klinge med tænder og saver lige snit."], ["vaterpas", "vaerktoej", "Vaterpas", "vaterpasset", "et vaterpas", "Spirit level", "a spirit level", "Wasserwaage", "die Wasserwaage", "eine Wasserwaage", 2, "stor", "jord", "Vaterpasset har en lille luftboble, der viser, om noget hænger helt lige."], ["skruenoegle", "vaerktoej", "Skruenøgle", "skruenøglen", "en skruenøgle", "Spanner", "a spanner", "Schraubenschlüssel", "den Schraubenschlüssel", "ein Schraubenschlüssel", 2, "mellem", "jord", "Skruenøglen passer om en møtrik og kan skrue den fast."], ["containerskib", "havnen", "Containerskib", "containerskibet", "et containerskib", "Container ship", "a container ship", "Containerschiff", "das Containerschiff", "ein Containerschiff", 1, "kaempe", "vand", "Containerskibet sejler tusindvis af containere over havet."], ["faerge", "havnen", "Færge", "færgen", "en færge", "Ferry", "a ferry", "Fähre", "die Fähre", "eine Fähre", 1, "kaempe", "vand", "Færgen sejler biler og mennesker over vandet."], ["sejlbaad", "havnen", "Sejlbåd", "sejlbåden", "en sejlbåd", "Sailing boat", "a sailing boat", "Segelboot", "das Segelboot", "ein Segelboot", 1, "stor", "vand", "Sejlbåden bliver skubbet frem af vinden i sejlet."], ["fiskekutter", "havnen", "Fiskekutter", "fiskekutteren", "en fiskekutter", "Fishing boat", "a fishing boat", "Fischkutter", "den Fischkutter", "ein Fischkutter", 1, "stor", "vand", "Fiskekutteren sejler ud med net og kommer hjem med fisk."], ["slaebebaad", "havnen", "Slæbebåd", "slæbebåden", "en slæbebåd", "Tugboat", "a tugboat", "Schlepper", "den Schlepper", "ein Schlepper", 2, "stor", "vand", "Slæbebåden er lille men meget stærk. Den trækker store skibe ind i havnen."], ["containerkran", "havnen", "Containerkran", "containerkranen", "en containerkran", "Container crane", "a container crane", "Containerbrücke", "die Containerbrücke", "eine Containerbrücke", 2, "kaempe", "jord", "Containerkranen løfter containere af og på skibene."], ["straddle_carrier", "havnen", "Straddle carrier", "straddle carrieren", "en straddle carrier", "Straddle carrier", "a straddle carrier", "Van Carrier", "den Van Carrier", "ein Van Carrier", 2, "stor", "jord", "Straddle carrieren kører hen over en container på lange ben og løfter den op."], ["reachstacker", "havnen", "Reachstacker", "reachstackeren", "en reachstacker", "Reach stacker", "a reach stacker", "Containerstapler", "den Containerstapler", "ein Containerstapler", 2, "stor", "jord", "Reachstackeren griber en container med en lang arm og stabler den."], ["gaffeltruck", "havnen", "Gaffeltruck", "gaffeltrucken", "en gaffeltruck", "Forklift", "a forklift", "Gabelstapler", "den Gabelstapler", "ein Gabelstapler", 2, "mellem", "jord", "Gaffeltrucken løfter paller på to lange gafler."], ["fly", "lufthavnen", "Fly", "flyet", "et fly", "Aeroplane", "an aeroplane", "Flugzeug", "das Flugzeug", "ein Flugzeug", 1, "kaempe", "jord", "Flyet har vinger og motorer og flyver folk til andre lande."], ["helikopter", "lufthavnen", "Helikopter", "helikopteren", "en helikopter", "Helicopter", "a helicopter", "Hubschrauber", "den Hubschrauber", "ein Hubschrauber", 1, "stor", "luft", "Helikopteren har en stor propel på taget og kan lette lige op."], ["lufthavnsbrandbil", "lufthavnen", "Lufthavnsbrandbil", "lufthavnsbrandbilen", "en lufthavnsbrandbil", "Airport fire engine", "an airport fire engine", "Flughafen-Feuerwehrauto", "das Flughafen-Feuerwehrauto", "ein Flughafen-Feuerwehrauto", 1, "stor", "jord", "Lufthavnsbrandbilen er ekstra stor og kan sprøjte skum langt ud."], ["bagagetog", "lufthavnen", "Bagagetog", "bagagetoget", "et bagagetog", "Baggage train", "a baggage train", "Gepäckzug", "den Gepäckzug", "ein Gepäckzug", 1, "stor", "jord", "Bagagetoget er en lille traktor med vogne, der kører kufferterne ud til flyet."], ["flyslaeber", "lufthavnen", "Flyslæber", "flyslæberen", "en flyslæber", "Pushback tug", "a pushback tug", "Flugzeugschlepper", "den Flugzeugschlepper", "ein Flugzeugschlepper", 2, "mellem", "jord", "Flyslæberen er lav og stærk og skubber flyet baglæns væk fra gaten."], ["trappebil", "lufthavnen", "Trappebil", "trappebilen", "en trappebil", "Stair truck", "a stair truck", "Treppenwagen", "den Treppenwagen", "ein Treppenwagen", 2, "stor", "jord", "Trappebilen kører en trappe hen til flyets dør."], ["cateringbil", "lufthavnen", "Cateringbil", "cateringbilen", "en cateringbil", "Catering truck", "a catering truck", "Cateringwagen", "den Cateringwagen", "ein Cateringwagen", 2, "stor", "jord", "Cateringbilen løfter sin kasse op og bringer mad og drikke ind i flyet."], ["tankbil", "lufthavnen", "Tankbil", "tankbilen", "en tankbil", "Fuel tanker", "a fuel tanker", "Tankwagen", "den Tankwagen", "ein Tankwagen", 2, "stor", "jord", "Tankbilen fylder brændstof på flyet."], ["afisningsbil", "lufthavnen", "Afisningsbil", "afisningsbilen", "en afisningsbil", "De-icing truck", "a de-icing truck", "Enteisungsfahrzeug", "das Enteisungsfahrzeug", "ein Enteisungsfahrzeug", 2, "stor", "jord", "Afisningsbilen sprøjter is og sne af flyets vinger om vinteren."], ["lufthavnsbus", "lufthavnen", "Lufthavnsbus", "lufthavnsbussen", "en lufthavnsbus", "Apron bus", "an apron bus", "Vorfeldbus", "den Vorfeldbus", "ein Vorfeldbus", 2, "stor", "jord", "Lufthavnsbussen er bred og lav og kører passagerer ud til flyet."], ["baandvogn", "lufthavnen", "Båndvogn", "båndvognen", "en båndvogn", "Belt loader", "a belt loader", "Förderbandwagen", "den Förderbandwagen", "ein Förderbandwagen", 2, "mellem", "jord", "Båndvognen har et rullende bånd, der kører kufferterne op i flyets mave."], ["damplokomotiv", "skinner", "Damplokomotiv", "damplokomotivet", "et damplokomotiv", "Steam locomotive", "a steam locomotive", "Dampflok", "die Dampflok", "eine Dampflok", 1, "kaempe", "jord", "Damplokomotivet brænder kul og laver damp, der får hjulene til at dreje."], ["intercitytog", "skinner", "Intercitytog", "intercitytoget", "et intercitytog", "Intercity train", "an intercity train", "Intercity", "den Intercity", "ein Intercity", 1, "kaempe", "jord", "Intercitytoget kører hurtigt mellem de store byer."], ["metro", "skinner", "Metro", "metroen", "en metro", "Metro train", "a metro train", "U-Bahn", "die U-Bahn", "eine U-Bahn", 1, "stor", "jord", "Metroen kører mest under jorden, og mange metrotog kører helt uden fører."], ["godstog", "skinner", "Godstog", "godstoget", "et godstog", "Goods train", "a goods train", "Güterzug", "den Güterzug", "ein Güterzug", 1, "kaempe", "jord", "Godstoget trækker mange vogne med varer i stedet for passagerer."], ["diesellokomotiv", "skinner", "Diesellokomotiv", "diesellokomotivet", "et diesellokomotiv", "Diesel locomotive", "a diesel locomotive", "Diesellok", "die Diesellok", "eine Diesellok", 2, "stor", "jord", "Diesellokomotivet har en stor motor og kan trække tunge vogne."], ["s_tog", "skinner", "S-tog", "S-toget", "et S-tog", "Suburban train", "a suburban train", "S-Bahn", "die S-Bahn", "eine S-Bahn", 2, "kaempe", "jord", "S-toget kører ofte og stopper på mange små stationer."], ["letbane", "skinner", "Letbane", "letbanen", "en letbane", "Tram", "a tram", "Straßenbahn", "die Straßenbahn", "eine Straßenbahn", 2, "stor", "jord", "Letbanen kører på skinner midt i byen og får strøm fra en ledning over sig."], ["draesine", "skinner", "Dræsine", "dræsinen", "en dræsine", "Draisine", "a draisine", "Draisine", "die Draisine", "eine Draisine", 2, "lille", "jord", "Dræsinen er en lille vogn på skinner, som man selv pumper eller træder frem."], ["skinnegraver", "skinner", "Skinnegraver", "skinnegraveren", "en skinnegraver", "Road-rail excavator", "a road-rail excavator", "Zweiwegebagger", "den Zweiwegebagger", "ein Zweiwegebagger", 2, "stor", "jord", "Skinnegraveren har både hjul og små skinnehjul, så den kan køre på vejen og på sporet."]];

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

// Et niveau kan spilles, naar det har mindst to aktive maskiner. Niveau 3 (finalen) bruger alle de aktive maskiner fra 1 og 2.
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
    welcome: 'Hello! Let\'s get to know the machines.', choose_category: 'Which machines do you want to find?',
    round_complete: 'Well done! Do you want to find more machines?', learn: 'Tap a machine.',
    finale: 'Now all the machines are together. Can you find them again?',
    wrong_01: 'That\'s not quite right. Try again.', wrong_02: 'Try listening one more time.', hint: 'Can you see the machine here?',
    choose_level: 'How hard should it be? Choose a level.', level_done: 'Well done! You finished the level and got a star.',
    locked: 'This one opens when you finish the level before.',
    try_language: 'You\'re really good! Would you like to try the names in Danish or German?',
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
  if (KD.SPROG === 'en') t = 'Yes, that\'s right! It\'s ' + kdSmaa(d.enUbest) + '.';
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
