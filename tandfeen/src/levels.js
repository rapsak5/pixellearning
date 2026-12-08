/* ============================================================
   TANDFEEN · levels.js (motor, ejes af Fable)
   De ni baner som data: regler, fart, mønstre og sværhedskurve.
   Alle TEKSTER (navn, replikker, quiz, Vidste du) hentes fra
   src/indhold.js og flettes ind nederst. Ret tekster dér.

   FELTER PR. BANE
     id, w (verden 0 til 2), n (1 til 3), x,y (prik på kortet i kunstpixels)
     theme        tema-id (se src/worlds/ og KONTRAKT.md)
     seed         fast tilfældighed, så banen er ens hver gang
     speed        [startfart, topfart] i pixels/sek
     mission      {type, goal, icon, guide}
                  type: collect (mælketænder), free (befri klistrede tænder), brush (farer børstet væk), key (nøgleting)
                  goal: tal under eller lig 1 er en andel af det mulige (0.7 = 70%), ellers et antal
                  guide: billedinstruktion: spritenavne, '>' er en pil, '!navn' er en ting med kryds over
     haz          {x,y,z,N}: hvilke faretyper tegnene betyder (se OD.HAZ i patterns.js)
     trap         true: tegnet a er en tand i klister
     key          spritenavn til tegnet k
     intro, outro faste mønstre. waves: [{n antal mønstre, pool 'easy'|'med'|'hard', quiz:true}]
                  Mellem bølgerne ligger et checkpoint. pools: banens egne mønstre. base:false bruger kun dem.
     remap        bytter tegn i alle mønstre, fx {s:'t'}
     gap          tomme kolonner mellem mønstre (standard 4)
     boss         {spr,pos:[x,y],need:'key'|'brush'|'tand'|'trap',goal,icon,patterns}
     script       'bad': den scriptede øvebane (src/tutorial.js)

     need         sekunder til ét højdeskift, som spaceOut() giver (standard .6). Lavere er sværere
     hjaelp       [a,b]: efter a forsøg samme sted udgår hver anden fare, efter b udgår alle (standard [2,4])
     drift        ganger farten på farer, der driver selv (standard 1)
     haz.x/y/z    kan også være en liste af typer. Så vælges en tilfældig for hver fare

   SVÆRHEDSKURVE (v1.4, 8/12 2026: tre trin. Kaspers ønske)
     Bane 1 til 3 (Hjemme) er relativt nemme og uændrede fra v1.3: øvebanen 56 pixels/sek, derefter 74 til 94,
       lette og mellemsvære mønstre, need .6.
     Bane 4 til 6 (Byen) er noget sværere: 92 til 122 pixels/sek, mellemsvære og svære mønstre, need .52 til .48,
       hjælpen kommer først efter 3 og 5 forsøg, og Kæmpebakterien skal have 10.
       Bane 5 er madpakkebanen med figenstænger, søde kiks og stabler af kiks.
     Bane 7 til 9 (Feernes land) er meget svære, til store børn og voksne: 118 til 156 pixels/sek, svære og
       brutale mønstre, need .42 til .38, kun 2 kolonner luft, farer der driver hurtigere, hjælpen kommer først
       efter 4 og 7 forsøg, og porten skal have 12 nøgler. Bane 9 blander alle farer, også figenstænger og kiks.
     Hver bane varer cirka 1,5 minut.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,I=window.TF_INDHOLD;
const WCOL=[{col:'#7ae8d8',dark:'#2a9a8c'},{col:'#8ab0ff',dark:'#3a5ac0'},{col:'#ff9ad0',dark:'#c04890'}];
OD.WORLDS=I.verdener.map((v,i)=>Object.assign({},v,WCOL[i]));

OD.LEVELS=[
 /* ---------- VERDEN 1: HJEMME ---------- */
 {id:'bad',w:0,n:1,x:30,y:104,theme:'bad',script:'bad',seed:1,speed:[56,56]},

 {id:'vaerelse',w:0,n:2,x:60,y:80,theme:'vaerelse',seed:2,speed:[74,90],gap:3,
  mission:{type:'collect',goal:.6,icon:'ikonTand',guide:['tand','>','ikonTand','!bakterie','!bolsje']},
  haz:{x:'bakterie',y:'bolsje'},
  pools:{easy:['t.t.t|.....|.....','.....|ttt..|.....','..b..|.....|t.t..','b.t..|.....|..t.b']},
  intro:['.....|.ttt.|.....','t.t..|.....|.....','.....|..b..|x....'],
  waves:[{n:12,pool:'easy'},{n:13,pool:'med',quiz:true},{n:12,pool:'easy'},{n:10,pool:'med'}],outro:['.sss.|.....|.....']},

 {id:'tage',w:0,n:3,x:90,y:104,theme:'tage',seed:3,speed:[78,94],gap:3,
  mission:{type:'brush',goal:6,icon:'ikonBakterie',guide:['boerste','pasta','>','ikonBoerst','>','!bakterie']},
  haz:{x:'bakterie',y:'boble',z:'bolsje'},
  base:false,
  pools:{easy:['b....|..b..|.....','x.x..|.....|..b..','.....|b.b..|x....','x....|..b..|y....','..b..|.....|x.x..','t.t.t|.....|.....','y....|.b...|y....','.....|t.t.t|.....'],
         med:['x...y|..b..|x....','x.y..|.....|z.b..','t.b.t|.....|x...x','b....|.....|x.y..','z....|..b..|z....','.ttt.|.....|.....']},
  intro:['.....|.b.b.|.....','b....|.....|..x..','..b..|.....|.....'],
  waves:[{n:12,pool:'easy'},{n:13,pool:'med',quiz:true},{n:12,pool:'med'},{n:10,pool:'med'}],outro:['.sss.|.....|.....']},

 /* ---------- VERDEN 2: BYEN OM NATTEN (v1.4: noget sværere) ---------- */
 {id:'gaden',w:1,n:1,x:132,y:80,theme:'gaden',seed:4,speed:[92,112],gap:3,need:.42,hjaelp:[3,5],
  mission:{type:'collect',goal:.65,icon:'ikonTand',guide:['tand','>','ikonTand','!slikkepind','!boble']},
  haz:{x:'slikkepind',y:'bakterie2',z:'boble',N:'stang'},
  pools:{easy:['tt.tt|.....|.....','.....|ttt..|x....','b.t..|.....|..t.b'],med:['N....|..tt.|.....','x..tt|.....|tt..y','b....|..b..|x....'],hard:['N...tt..N|...t....N|.tt......','x..tt..y|x......y|..tt....','x...t.|x...t.|t...y.','x..t..x|x.....x|t..y..t','z.t.x|y.t.z|t.y.t']},
  intro:['.....|.ttt.|.....','tt...|.....|..x..'],
  waves:[{n:12,pool:'med'},{n:13,pool:'med',quiz:true},{n:13,pool:'hard'},{n:11,pool:'hard'}],outro:['.sss.|.....|.....']},

 /* madpakkebanen (v1.4): figenstænger, søde kiks og stabler af kiks */
 {id:'parken',w:1,n:2,x:162,y:104,theme:'parken',seed:5,speed:[96,116],gap:3,need:.3,hjaelp:[3,5],trap:true,
  mission:{type:'free',goal:.5,icon:'tandKlister',guide:['tandKlister','>','tandGlad','!figenstang','!kiks']},
  haz:{x:'figenstang',y:'kiks',z:'bakterie',N:'kiksestabel'},
  pools:{easy:['a....|.....|..tt.','.....|..a..|x....','..tt.|.....|..a..','b.a..|.....|....b'],
         med:['x..a.|.....|..tt.','.a...|x....|....y','a....|.....|y..a.','N....|..a..|.tt..','y..tt|.....|x..a.'],
         hard:['x...a..|x......|..tt..y','N....a.|N......|a...y..','a.y.a|..y..|x...x','y..a..x|.......|x..tt.y','N...a...N|........N|.tt.....','x..a..x|x.....x|a..y..a','x...a.|x...a.|t...y.','y.t.x|x.t.y|a.z.a']},
  intro:['.....|..a..|.....','.tt..|.....|..x..','..y..|.....|.a...'],
  waves:[{n:12,pool:'med'},{n:13,pool:'med',quiz:true},{n:13,pool:'hard'},{n:11,pool:'hard'}],outro:['.sss.|.....|.....']},

 {id:'havnen',w:1,n:3,x:192,y:80,theme:'havnen',seed:6,speed:[100,122],gap:3,need:.28,hjaelp:[3,5],drift:1.3,
  mission:{type:'collect',goal:.65,icon:'ikonTand',guide:['tand','>','ikonTand','!boble','!bakterie2']},
  haz:{x:'bakterie2',y:'boble',z:'bolsje'},
  pools:{easy:['t.t.t|.t.t.|.....','.....|ttt..|x....','b.t..|.....|..t.b'],med:['x..tt|..t..|tt..y','ttt..|.....|x.ttt'],hard:['x..tt..y|x......y|..tt....','y.t.x.t|..t...t|x...y..','x..t..x|x.....x|t..y..t','y...t.|y...t.|t...x.','x.t.z|y.t.x|t.y.t']},
  intro:['.....|.ttt.|.....','tt...|.....|..x..'],
  waves:[{n:12,pool:'med'},{n:13,pool:'hard',quiz:true},{n:13,pool:'hard'}],outro:['.....|.sss.|.....'],
  boss:{spr:'bossBakterie',pos:[240,58],need:'brush',goal:10,icon:'pasta',gap:3,
   patterns:['x....|..b..|.....','.....|x....|..b..','b....|.....|x....','x.b..|x....|.....','x....|.....|..b..','.....|..b..|x....','y....|y.b..|.....']}},

 /* ---------- VERDEN 3: FEERNES LAND (v1.4: meget svært, til store børn og voksne) ---------- */
 {id:'slikskov',w:2,n:1,x:236,y:104,theme:'slikskov',seed:7,speed:[118,142],gap:2,need:.25,hjaelp:[4,7],trap:true,
  mission:{type:'free',goal:.65,icon:'tandKlister',guide:['tandKlister','>','tandGlad','!slikkepind','!karamel']},
  haz:{x:'slikkepind',y:'karamel',z:'vingummi',N:'stang'},
  pools:{easy:['a....|.....|..tt.','.....|..a..|x....','b.a..|.....|....b'],med:['x..a.|.....|..tt.','.....|x..a.|y....','N....|..a..|.tt..'],
         hard:['x...a..|.......|..tt..y','y..a...|.......|x...a..','N...a..|N......|a...y..'],
         brutal:['x...a...x|x...y...x|a...y...a','a.y.z|.z.x.|y.x.a','N..a..N..t|N.....N...|a..y..t..y']},
  intro:['.....|..a..|.....','.tt..|.....|..x..'],
  waves:[{n:9,pool:'hard'},{n:9,pool:'hard',quiz:true},{n:7,pool:'brutal'},{n:6,pool:'brutal'}],outro:['.sss.|.....|.....']},

 {id:'sodavand',w:2,n:2,x:266,y:80,theme:'sodavand',seed:8,speed:[124,148],gap:2,need:.23,hjaelp:[4,7],drift:1.5,
  mission:{type:'brush',goal:14,icon:'ikonBakterie',guide:['boerste','pasta','>','ikonBoerst','>','!boble']},
  haz:{x:'boble',y:'bobleStor',z:'bakterie2'},
  base:false,
  pools:{easy:['b....|..b..|.....','x.x..|.....|..b..','.....|b.b..|x....','x....|..b..|y....','t.t.t|.....|.....','z....|.b...|z....','.....|t.t.t|.....'],
         med:['x...y|..b..|x....','x.y..|.....|z.b..','t.b.t|.....|x...x','b....|.....|x.y..','y....|..b..|z....','.ttt.|.....|.....','b...b|x....|.....','.....|y.x..|b...t'],
         hard:['x..b..y|.......|x..t..z','b...x.|......|z...b.','x.x.x.|......|..b.t.','y...y..|.......|..b...z','tt.tt|.....|.....','x..b..y|x.....y|..t.b..','z.b.z|..b..|x...x'],
         brutal:['x...b...x|x...y...x|b...y...b','x.y.z|.b.x.|y.x.z','z.b.z.b.z|x.b.x.b.x|b.y.b.y.b','x..b..x..b|y.....y...|...z.....z','y...x...y|..b...b..|x...y...x','x.b.z.t|y.b.x.t|b.y.t.z','tt.b.tt|.......|x.....y']},
  intro:['.....|.b.b.|.....','b....|.....|..x..','..b..|.....|.....'],
  waves:[{n:11,pool:'hard'},{n:11,pool:'hard',quiz:true},{n:8,pool:'brutal'},{n:7,pool:'brutal'}],outro:['.sss.|.....|.....']},

 /* finalen blander det hele: også figenstænger og kiks fra madpakken */
 {id:'slot',w:2,n:3,x:296,y:54,theme:'slot',seed:9,speed:[130,156],gap:2,need:.22,hjaelp:[4,7],drift:1.4,key:'noegle',
  mission:{type:'collect',goal:.7,icon:'ikonTand',guide:['tand','>','ikonTand','!bakterie','!figenstang','!kiks']},
  haz:{x:['bakterie','bakterie2'],y:['bobleStor','kiks'],z:['karamel','figenstang'],N:'stang'},remap:{k:'t'},
  pools:{easy:['tt.tt|.....|.....','.....|ttt..|z....','b.t..|.....|..t.b'],med:['z..tt|..t..|tt..y','N....|..tt.|.ttt.'],hard:['x...t..|.......|..tt..y','tt..tt.|x......|..tt...'],
         brutal:['tt..x..tt|x...x...y|z..tt...y','N..tt..N|N......N|tt..y...']},
  intro:['.....|.ttt.|.....','tt...|.....|..z..'],
  waves:[{n:9,pool:'hard'},{n:7,pool:'brutal',quiz:true},{n:7,pool:'brutal'},{n:6,pool:'brutal'}],outro:['.sss.|.....|.....'],
  boss:{spr:'bossPort',pos:[258,52],need:'key',goal:12,icon:'noegle',gap:2,remap:{},
   patterns:['x....|x.k..|.....','.....|x....|z.k..','k....|.....|x....','y.k..|y....|.....','x....|.....|..k..','z....|..k..|y....','x...k|x....|k...z']}}
];

/* flet teksterne fra indhold.js ind i banerne */
for(const L of OD.LEVELS){const T=I.baner[L.id]||{};
 for(const k of['name','d','say','did','didSay','quiz'])if(T[k]!==undefined)L[k]=T[k];
 if(L.mission&&T.mission)Object.assign(L.mission,T.mission);
 if(L.boss&&T.boss)Object.assign(L.boss,T.boss);
 if(!L.name)L.name=L.id.toUpperCase()}
OD.I=I;OD.SAY=I.say;OD.TXT=I.tekst;
OD.replikker=()=>window.TF_REPLIKKER(I).map(r=>r.tekst);
})();
