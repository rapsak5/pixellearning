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
     waves        [{n, valg, valgMin, fare, fareFoer, ekstra, dob, pote, spor, quiz}], checkpoint mellem bølgerne
                  n: antal dyr, der skal fodres. valg: højst så mange kasser at vælge imellem (1 til 3). valgMin: mindst så mange
                  fare: chance for en fare mellem kasse og dyr. fareFoer: chance for en fare før kasserne
                  ekstra: flere farer mellem kasse og dyr (hver med chancen fare).
                  dob: chance for at en fare spærrer to stier. pote: chance for poter hen mod dyret (standard 0.85)
                  spor: poter viser vej til den rigtige kasse. quiz: quizkassen ligger midt i bølgen
     intro, outro faste mønstre (se patterns.js)
     script       'oeve': den scriptede øvebane (tutorial.js)
   Stjerner: gennemført, mindst MAAL af dyrene fodret, højst ét hjerte mistet.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
OD.MAAL=.75;
/* v1.2 (4/12 2026, Kaspers ønske): cirka dobbelt fart, kortere tid til stiskift, flere farer fra bane 2,
   krat, der skal køres uden om, og gæster, der går til side, når klokken ringer. */
const A={x:'pyt',y:'and',z:'krat',w:'gaest'},SV={x:'mudder',y:'perlehoene',z:'krat',w:'gaest'},AR={x:'isplet',y:'maage',z:'krat',w:'gaest'};
OD.LEVELS=[
 /* ---------- VERDEN 1: ASIEN ---------- */
 {id:'asien1',w:0,n:1,x:38,y:98,seed:1,speed:[60,60],script:'oeve',dyr:['rpanda','tiger'],haz:{x:'pyt',y:'and'}},
 {id:'asien2',w:0,n:2,x:68,y:72,seed:2,speed:[84,100],need:.56,dyr:['rpanda','elefant'],haz:A,
  waves:[{n:3,valg:2,fare:.8,fareFoer:.4,spor:true},{n:3,valg:2,fare:.8,fareFoer:.5,ekstra:1,quiz:true,dob:.2},{n:3,valg:2,valgMin:2,fare:.9,fareFoer:.6,ekstra:1,dob:.3}]},
 {id:'asien3',w:0,n:3,x:100,y:96,seed:3,speed:[88,106],need:.54,dyr:['rpanda','tiger','elefant'],haz:A,
  waves:[{n:3,valg:2,fare:.8,fareFoer:.5,ekstra:1},{n:3,valg:3,valgMin:2,fare:.9,fareFoer:.5,ekstra:1,quiz:true,dob:.3},{n:3,valg:3,valgMin:2,fare:.9,fareFoer:.6,ekstra:2,dob:.3}]},
 /* ---------- VERDEN 2: SAVANNEN ---------- */
 {id:'savanne1',w:1,n:1,x:138,y:70,seed:4,speed:[92,110],need:.52,dyr:['giraf','zebra'],haz:SV,
  waves:[{n:3,valg:2,fare:.9,fareFoer:.5,ekstra:1},{n:3,valg:2,valgMin:2,fare:.9,fareFoer:.6,ekstra:1,quiz:true,dob:.3},{n:3,valg:2,valgMin:2,fare:.9,fareFoer:.6,ekstra:2,dob:.3}]},
 {id:'savanne2',w:1,n:2,x:170,y:98,seed:5,speed:[96,116],need:.5,dyr:['abe','flodhest','giraf'],haz:SV,
  waves:[{n:3,valg:2,fare:.9,fareFoer:.5,ekstra:1},{n:3,valg:3,valgMin:2,fare:.9,fareFoer:.6,ekstra:2,quiz:true,dob:.3},{n:3,valg:3,valgMin:2,fare:1,fareFoer:.7,ekstra:2,dob:.4}]},
 {id:'savanne3',w:1,n:3,x:202,y:70,seed:6,speed:[100,120],need:.5,dyr:['giraf','zebra','abe','flodhest'],haz:SV,
  waves:[{n:3,valg:3,valgMin:2,fare:.9,fareFoer:.6,ekstra:1},{n:3,valg:3,valgMin:2,fare:1,fareFoer:.6,ekstra:2,quiz:true,dob:.4},{n:3,valg:3,valgMin:3,fare:1,fareFoer:.7,ekstra:2,dob:.4}]},
 /* ---------- VERDEN 3: ARKTIS OG HAV ---------- */
 {id:'arktis1',w:2,n:1,x:238,y:96,seed:7,speed:[100,122],need:.48,dyr:['pingvin','sael'],haz:AR,
  waves:[{n:3,valg:2,fare:.9,fareFoer:.6,ekstra:1,dob:.2},{n:3,valg:2,valgMin:2,fare:1,fareFoer:.6,ekstra:2,quiz:true,dob:.3},{n:3,valg:2,valgMin:2,fare:1,fareFoer:.7,ekstra:2,dob:.4}]},
 {id:'arktis2',w:2,n:2,x:268,y:68,seed:8,speed:[104,126],need:.47,dyr:['sael','isbjoern'],lokke:['sild'],haz:AR,
  waves:[{n:3,valg:3,valgMin:2,fare:.9,fareFoer:.6,ekstra:1,dob:.3},{n:3,valg:3,valgMin:2,fare:1,fareFoer:.7,ekstra:2,quiz:true,dob:.4},{n:3,valg:3,valgMin:3,fare:1,fareFoer:.7,ekstra:2,dob:.5}]},
 {id:'arktis3',w:2,n:3,x:298,y:94,seed:9,speed:[108,132],need:.45,dyr:['pingvin','sael','isbjoern'],haz:AR,
  waves:[{n:3,valg:3,valgMin:2,fare:1,fareFoer:.6,ekstra:2,dob:.3},{n:3,valg:3,valgMin:3,fare:1,fareFoer:.7,ekstra:2,quiz:true,dob:.4},{n:3,valg:3,valgMin:3,fare:1,fareFoer:.8,ekstra:3,dob:.5}]}
];
})();
