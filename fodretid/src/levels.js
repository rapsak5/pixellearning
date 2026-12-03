/* ============================================================
   FODRETID I ZOO · levels.js (motoren)
   De ni baner som data: fart, dyr, farer og sværhedsgrad.
   Navne, replikker, quiz og "Vidste du?" står i indhold.js (OD.BANER[id]).

   FELTER PR. BANE
     id           også tema-id (worlds/) og nøgle i OD.BANER
     w, n         verden 0 til 2 og bane 1 til 3
     x, y         plads på kortet (320x180)
     seed         fast tilfældighed, så banen er ens hver gang
     speed        [startfart, topfart] i pixels/sek
     need         sekunder, byggeren giver til ét stiskift (standard 0.75). Lavere = tættere bane
     dyr          banens dyr: 'rpanda' eller {a:'elefant', f:'hoe'}. Uden f bruges dyrets første foder i OD.DYR
     lokke        ekstra foder, der kun er til at vælge forkert (foder-id)
     haz          {x, y, z}: banens faretyper (se OD.HAZ i patterns.js)
     waves        [{n, valg, valgMin, fare, fareFoer, dob, pote, spor, quiz}], checkpoint mellem bølgerne
                  n: antal dyr, der skal fodres. valg: højst så mange kasser at vælge imellem (1 til 3). valgMin: mindst så mange
                  fare: chance for en fare mellem kasse og dyr. fareFoer: chance for en fare før kasserne
                  dob: chance for at en fare spærrer to stier. pote: chance for poter hen mod dyret (standard 0.6)
                  spor: poter viser vej til den rigtige kasse. quiz: quizkassen ligger midt i bølgen
     intro, outro faste mønstre (se patterns.js)
     script       'oeve': den scriptede øvebane (tutorial.js)
   Stjerner: gennemført, mindst MAAL af dyrene fodret, højst ét hjerte mistet.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
OD.MAAL=.75;
OD.LEVELS=[
 /* ---------- VERDEN 1: ASIEN ---------- */
 {id:'asien1',w:0,n:1,x:38,y:98,seed:1,speed:[44,44],script:'oeve',dyr:['rpanda','tiger'],haz:{x:'pyt',y:'and'}},
 {id:'asien2',w:0,n:2,x:68,y:72,seed:2,speed:[46,52],dyr:['rpanda','elefant'],haz:{x:'pyt',y:'and'},
  waves:[{n:4,valg:1,fare:0,spor:true},{n:4,valg:2,fare:.3,quiz:true},{n:4,valg:2,fare:.5}]},
 {id:'asien3',w:0,n:3,x:100,y:96,seed:3,speed:[48,56],dyr:['rpanda','tiger','elefant'],haz:{x:'pyt',y:'and'},
  waves:[{n:4,valg:2,fare:.3},{n:5,valg:2,valgMin:2,fare:.5,quiz:true},{n:4,valg:3,fare:.6,dob:.2}]},
 /* ---------- VERDEN 2: SAVANNEN ---------- */
 {id:'savanne1',w:1,n:1,x:138,y:70,seed:4,speed:[50,58],dyr:['giraf','zebra'],haz:{x:'mudder',y:'perlehoene'},
  waves:[{n:4,valg:2,fare:.3},{n:5,valg:2,valgMin:2,fare:.5,quiz:true},{n:4,valg:2,valgMin:2,fare:.6,fareFoer:.2}]},
 {id:'savanne2',w:1,n:2,x:170,y:98,seed:5,speed:[52,60],dyr:['abe','flodhest','giraf'],haz:{x:'mudder',y:'perlehoene'},
  waves:[{n:4,valg:2,fare:.4},{n:5,valg:3,valgMin:2,fare:.6,quiz:true,dob:.2},{n:5,valg:3,valgMin:2,fare:.7,fareFoer:.3,dob:.3}]},
 {id:'savanne3',w:1,n:3,x:202,y:70,seed:6,speed:[54,62],dyr:['giraf','zebra','abe','flodhest'],haz:{x:'mudder',y:'perlehoene'},
  waves:[{n:4,valg:3,valgMin:2,fare:.5},{n:5,valg:3,valgMin:2,fare:.7,fareFoer:.3,quiz:true,dob:.3},{n:5,valg:3,valgMin:3,fare:.8,fareFoer:.4,dob:.4}]},
 /* ---------- VERDEN 3: ARKTIS OG HAV ---------- */
 {id:'arktis1',w:2,n:1,x:238,y:96,seed:7,speed:[54,62],need:.7,dyr:['pingvin','sael'],haz:{x:'isplet',y:'maage'},
  waves:[{n:4,valg:2,fare:.5},{n:5,valg:2,valgMin:2,fare:.7,fareFoer:.3,quiz:true,dob:.2},{n:5,valg:2,valgMin:2,fare:.8,fareFoer:.4,dob:.3}]},
 {id:'arktis2',w:2,n:2,x:268,y:68,seed:8,speed:[56,64],need:.66,dyr:['sael','isbjoern'],lokke:['sild'],haz:{x:'isplet',y:'maage'},
  waves:[{n:4,valg:3,valgMin:2,fare:.6,fareFoer:.2},{n:5,valg:3,valgMin:2,fare:.8,fareFoer:.4,quiz:true,dob:.3},{n:5,valg:3,valgMin:3,fare:.8,fareFoer:.5,dob:.4}]},
 {id:'arktis3',w:2,n:3,x:298,y:94,seed:9,speed:[58,68],need:.62,dyr:['pingvin','sael','isbjoern'],haz:{x:'isplet',y:'maage'},
  waves:[{n:5,valg:3,valgMin:2,fare:.7,fareFoer:.3,dob:.2},{n:5,valg:3,valgMin:3,fare:.8,fareFoer:.5,quiz:true,dob:.4},{n:5,valg:3,valgMin:3,fare:.9,fareFoer:.6,dob:.5}]}
];
})();
