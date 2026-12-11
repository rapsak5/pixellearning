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
    { id: 'o28', tekst: 'Afprøv alle sorter',        maal: { type: 'afproev', n: 16 },              gave: { blade: 8 } }
  ];
})(typeof window !== 'undefined' ? (window.KG = window.KG || {}) : (globalThis.KG = globalThis.KG || {}));
