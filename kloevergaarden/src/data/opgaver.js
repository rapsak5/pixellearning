/* ============================================================
   KLØVERGÅRDEN · data/opgaver.js
   Ottos opgaver: en kæde af små mål, så der altid er noget at gå
   efter. Én opgave ad gangen. Når den er klaret, trykker man og får
   gaven, og den næste kommer frem.
     maal.type  hvad der tælles (se SIM.opgTal i sim/have.js)
       marker   antal åbne marker (tæller det, man har i forvejen)
       hoest    antal høstede varer af en slags, efter opgaven startede
       saa      antal gange, man har sået en afgrøde
       saelg    mønter tjent på høsten
       trae     antal æbletræer  ·  sorter  antal forskellige sorter  ·  traesort  antal træer af sorten id (v0.22)
       pluk     antal gange, man har plukket æbler
       omraade  et område er åbent  ·  ting  man ejer en ting fra butikken
       dyr      antal dyr af en slags  ·  fodr  antal fodringer
       kort     antal Vidste du-kort i bogen  ·  striber  antal åbne blomsterstriber
       afproev  antal sorter, man har høstet mindst én gang  ·  lever  antal leverede bestillinger  ·  busk  antal bærbuske  ·  buskarter  antal slags bærbuske
     gave       moenter, blade og power {id: n}. Afgrøder låses op med niveauer (KG.NIVEAU)
   Teksten læses op. Hold den kort.
   ============================================================ */
(function (KG) {
  'use strict';
  KG.OPGAVER = [
    { id: 'o1',  tekst: 'Køb en mark mere',          maal: { type: 'marker', n: 5 },                gave: { moenter: 100 } },
    { id: 'o2',  tekst: 'Høst 10 hvede',             maal: { type: 'hoest', id: 'korn', n: 10 },    gave: { moenter: 80, blade: 1 } },
    { id: 'o3',  tekst: 'Så kartofler to gange',     maal: { type: 'saa', id: 'kartoffel', n: 2 },  gave: { power: { regnsky: 1 } } },
    { id: 'o4',  tekst: 'Plant et gult æbletræ',     maal: { type: 'traesort', id: 'aeble2', n: 1 }, gave: { moenter: 150, power: { kasse: 1 } } },
    { id: 'o5',  tekst: 'Tjen 500 mønter',       maal: { type: 'saelg', n: 500 },               gave: { blade: 2 } },
    { id: 'o6',  tekst: 'Få seks marker',            maal: { type: 'marker', n: 6 },                gave: { moenter: 150 } },
    { id: 'o7',  tekst: 'Pluk æbler tre gange',      maal: { type: 'pluk', n: 3 },                  gave: { moenter: 120, power: { regnsky: 1 } } },
    { id: 'o8',  tekst: 'Få en blomsterstribe mere', maal: { type: 'striber', n: 2 },             gave: { blade: 2, power: { bog: 1 } } },
    { id: 'o8b', tekst: 'Afprøv tre forskellige sorter', maal: { type: 'afproev', n: 3 },          gave: { blade: 2 } },
    { id: 'o8c', tekst: 'Lever tre bestillinger',   maal: { type: 'lever', n: 3 },                gave: { moenter: 150, blade: 1 } },
    { id: 'o9',  tekst: 'Så kål',                    maal: { type: 'saa', id: 'kaal', n: 1 },       gave: { moenter: 200 } },
    { id: 'o10', tekst: 'Få fire æbletræer',         maal: { type: 'trae', n: 4 },                  gave: { moenter: 250 } },
    { id: 'o10b', tekst: 'Plant en bærbusk',         maal: { type: 'busk', n: 1 },                  gave: { moenter: 100 } },
    { id: 'o11', tekst: 'Køb et bistade',            maal: { type: 'ting', id: 'bistade' },         gave: { moenter: 200, blade: 2 } },
    { id: 'o12', tekst: 'Få otte marker',            maal: { type: 'marker', n: 8 },                gave: { moenter: 300, power: { kasse: 1 } } },
    { id: 'o13', tekst: 'Få en høne',                maal: { type: 'dyr', id: 'hoens', n: 1 },      gave: { moenter: 150, power: { regnsky: 1 } } },
    { id: 'o14', tekst: 'Få to høns',                maal: { type: 'dyr', id: 'hoens', n: 2 },      gave: { moenter: 200 } },
    { id: 'o15', tekst: 'Giv hønsene mad to gange',  maal: { type: 'fodr', id: 'hoens', n: 2 },     gave: { blade: 2 } },
    { id: 'o16', tekst: 'Så jordbær',                maal: { type: 'saa', id: 'jordbaer', n: 1 },   gave: { moenter: 300 } },
    { id: 'o17', tekst: 'Få en ko',                  maal: { type: 'dyr', id: 'koeer', n: 1 },      gave: { power: { regnsky: 1, bog: 1 } } },
    { id: 'o18', tekst: 'Få ti marker',              maal: { type: 'marker', n: 10 },               gave: { moenter: 500 } },
    { id: 'o18b', tekst: 'Afprøv otte forskellige sorter', maal: { type: 'afproev', n: 8 },         gave: { blade: 3, power: { bog: 1 } } },
    { id: 'o19', tekst: 'Høst 10 jordbær',           maal: { type: 'hoest', id: 'jordbaer', n: 10 }, gave: { blade: 3 } },
    { id: 'o20', tekst: 'Tjen 5000 mønter',      maal: { type: 'saelg', n: 5000 },              gave: { power: { regnsky: 2 } } },
    { id: 'o21', tekst: 'Få seks æbletræer',         maal: { type: 'trae', n: 6 },                  gave: { moenter: 600 } },
    { id: 'o21b', tekst: 'Plant alle fire slags bærbuske', maal: { type: 'buskarter', n: 4 },       gave: { blade: 3 } },
    { id: 'o22', tekst: 'Få tolv marker',            maal: { type: 'marker', n: 12 },               gave: { blade: 3 } },
    { id: 'o23', tekst: 'Få to køer',                maal: { type: 'dyr', id: 'koeer', n: 2 },      gave: { power: { kasse: 2 } } },
    { id: 'o24', tekst: 'Saml otte Vidste du kort',  maal: { type: 'kort', n: 8 },                  gave: { blade: 4 } },
    { id: 'o25', tekst: 'Få fjorten marker',         maal: { type: 'marker', n: 14 },               gave: { power: { regnsky: 2 } } },
    { id: 'o26', tekst: 'Få otte æbletræer',         maal: { type: 'trae', n: 8 },                  gave: { blade: 4 } },
    { id: 'o27', tekst: 'Få seksten marker',         maal: { type: 'marker', n: 16 },               gave: { blade: 5, power: { regnsky: 3 } } },
    { id: 'o28', tekst: 'Afprøv alle sorter',        maal: { type: 'afproev', n: 16 },              gave: { blade: 8 } },
    /* v0.35 (Kaspers ønske 13/12): dobbelt så mange opgaver. Husene, dyrene, butikken og kortene */
    { id: 'o29', tekst: 'Byg møllen',                maal: { type: 'byg', id: 'moelle' },           gave: { moenter: 300 } },
    { id: 'o30', tekst: 'Lav mel i møllen to gange', maal: { type: 'lav', id: 'moelle', n: 2 },     gave: { moenter: 200, blade: 1 } },
    { id: 'o31', tekst: 'Høst 20 kartofler',         maal: { type: 'hoest', id: 'kartoffel', n: 20 }, gave: { moenter: 250 } },
    { id: 'o32', tekst: 'Få tre høns',               maal: { type: 'dyr', id: 'hoens', n: 3 },      gave: { power: { regnsky: 1 } } },
    { id: 'o33', tekst: 'Saml 15 Vidste du kort',    maal: { type: 'kort', n: 15 },                 gave: { blade: 3 } },
    { id: 'o34', tekst: 'Byg bageriet',              maal: { type: 'byg', id: 'bageri' },           gave: { moenter: 400 } },
    { id: 'o35', tekst: 'Bag brød tre gange',        maal: { type: 'lav', id: 'bageri', n: 3 },     gave: { moenter: 300, blade: 1 } },
    { id: 'o36', tekst: 'Pluk bær fem gange',        maal: { type: 'pluk_busk', n: 5 },             gave: { moenter: 250 } },
    { id: 'o37', tekst: 'Lever fem bestillinger',    maal: { type: 'lever', n: 5 },                 gave: { blade: 2, power: { kasse: 1 } } },
    { id: 'o38', tekst: 'Få to får',                 maal: { type: 'dyr', id: 'faar', n: 2 },       gave: { moenter: 300 } },
    { id: 'o39', tekst: 'Så tomater tre gange',      maal: { type: 'saa', id: 'tomat', n: 3 },      gave: { moenter: 250 } },
    { id: 'o40', tekst: 'Byg mosteriet',             maal: { type: 'byg', id: 'mosteri' },          gave: { moenter: 400 } },
    { id: 'o41', tekst: 'Lav most to gange',         maal: { type: 'lav', id: 'mosteri', n: 2 },    gave: { moenter: 300, blade: 1 } },
    { id: 'o42', tekst: 'Få to løbeænder',           maal: { type: 'dyr', id: 'loebeaender', n: 2 }, gave: { power: { regnsky: 1 } } },
    { id: 'o43', tekst: 'Tjen 10000 mønter',     maal: { type: 'saelg', n: 10000 },             gave: { blade: 3 } },
    { id: 'o44', tekst: 'Byg mejeriet',              maal: { type: 'byg', id: 'mejeri' },           gave: { moenter: 500 } },
    { id: 'o45', tekst: 'Lav smør eller ost tre gange', maal: { type: 'lav', id: 'mejeri', n: 3 },  gave: { moenter: 400, blade: 1 } },
    { id: 'o46', tekst: 'Saml 20 Vidste du kort',    maal: { type: 'kort', n: 20 },                 gave: { blade: 3 } },
    { id: 'o47', tekst: 'Få tre køer',               maal: { type: 'dyr', id: 'koeer', n: 3 },      gave: { power: { kasse: 1, regnsky: 1 } } },
    { id: 'o48', tekst: 'Byg gårdbutikken',          maal: { type: 'byg', id: 'gaardbutik' },       gave: { moenter: 500 } },
    { id: 'o49', tekst: 'Tøm kassen i gårdbutikken to gange', maal: { type: 'butik', n: 2 },        gave: { blade: 2 } },
    { id: 'o50', tekst: 'Byg syltehuset',            maal: { type: 'byg', id: 'syltehus' },         gave: { moenter: 500 } },
    { id: 'o51', tekst: 'Kog syltetøj tre gange',    maal: { type: 'lav', id: 'syltehus', n: 3 },   gave: { moenter: 400, blade: 1 } },
    { id: 'o52', tekst: 'Få en gris',                maal: { type: 'dyr', id: 'grise', n: 1 },      gave: { moenter: 400 } },
    { id: 'o53', tekst: 'Lever ti bestillinger',     maal: { type: 'lever', n: 10 },                gave: { blade: 3, power: { kasse: 1 } } },
    { id: 'o54', tekst: 'Saml 25 Vidste du kort',    maal: { type: 'kort', n: 25 },                 gave: { blade: 4 } },
    { id: 'o55', tekst: 'Byg drivhuset',             maal: { type: 'byg', id: 'drivhus' },          gave: { moenter: 600 } },
    { id: 'o56', tekst: 'Dyrk tre gange i drivhuset', maal: { type: 'lav', id: 'drivhus', n: 3 },   gave: { moenter: 400, blade: 1 } },
    { id: 'o57', tekst: 'Høst 50 hvede',             maal: { type: 'hoest', id: 'korn', n: 50 },    gave: { moenter: 400 } },
    { id: 'o58', tekst: 'Få otte bærbuske',          maal: { type: 'busk', n: 8 },                  gave: { blade: 3 } },
    { id: 'o59', tekst: 'Bag brød ti gange',         maal: { type: 'lav', id: 'bageri', n: 10 },    gave: { moenter: 800, blade: 2 } },
    { id: 'o60', tekst: 'Høst 20 gulerødder',        maal: { type: 'hoest', id: 'gulerod', n: 20 }, gave: { moenter: 400 } },
    { id: 'o61', tekst: 'Tjen 25000 mønter',     maal: { type: 'saelg', n: 25000 },             gave: { blade: 5 } },
    { id: 'o62', tekst: 'Få fire får',               maal: { type: 'dyr', id: 'faar', n: 4 },       gave: { blade: 4, power: { regnsky: 2 } } }
  ];
  /* v0.35: når listen er klaret, kører de her på skift for altid. Alle tæller fra, når opgaven starter */
  KG.OPGAVER_IGEN = [
    { id: 'r1',  tekst: 'Høst 30 hvede',             maal: { type: 'hoest', id: 'korn', n: 30 },    gave: { moenter: 250 } },
    { id: 'r2',  tekst: 'Pluk æbler fem gange',      maal: { type: 'pluk', n: 5 },                  gave: { moenter: 250 } },
    { id: 'r3',  tekst: 'Lever tre bestillinger',    maal: { type: 'lever', n: 3 },                 gave: { blade: 1 } },
    { id: 'r4',  tekst: 'Bag brød fem gange',        maal: { type: 'lav', id: 'bageri', n: 5 },     gave: { moenter: 400 } },
    { id: 'r5',  tekst: 'Pluk bær fem gange',        maal: { type: 'pluk_busk', n: 5 },             gave: { moenter: 250 } },
    { id: 'r6',  tekst: 'Giv hønsene mad tre gange', maal: { type: 'fodr', id: 'hoens', n: 3 },     gave: { power: { regnsky: 1 } } },
    { id: 'r7',  tekst: 'Lav mel tre gange',         maal: { type: 'lav', id: 'moelle', n: 3 },     gave: { moenter: 300 } },
    { id: 'r8',  tekst: 'Høst 20 kartofler',         maal: { type: 'hoest', id: 'kartoffel', n: 20 }, gave: { moenter: 250 } },
    { id: 'r9',  tekst: 'Kog syltetøj tre gange',    maal: { type: 'lav', id: 'syltehus', n: 3 },   gave: { moenter: 400 } },
    { id: 'r10', tekst: 'Tøm kassen i gårdbutikken to gange', maal: { type: 'butik', n: 2 },        gave: { blade: 1 } },
    { id: 'r11', tekst: 'Lav smør eller ost tre gange', maal: { type: 'lav', id: 'mejeri', n: 3 },  gave: { moenter: 400 } },
    { id: 'r12', tekst: 'Tjen 5000 mønter',      maal: { type: 'saelg', n: 5000 },              gave: { blade: 2 } }
  ];
  KG.opgave = function (i) { var A = KG.OPGAVER, B = KG.OPGAVER_IGEN; return i < A.length ? A[i] : B[(i - A.length) % B.length]; };
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
