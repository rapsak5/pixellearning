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

   SVÆRHEDSKURVE (v1.3, 4/12 2026: tempoet sat gevaldigt op)
     Øvebanen kører 56 pixels/sek og kan ikke tabes. Bane 2 og 3 blander lette og mellemsvære.
     Verden 2 er mellemsvær med svære bølger. Verden 3 er mest svære mønstre.
     Farten stiger fra 74 til 132 pixels/sek (før 44 til 64). Mindre luft mellem mønstrene.
     Hver bane varer cirka 1,5 til 2 minut.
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

 /* ---------- VERDEN 2: BYEN OM NATTEN ---------- */
 {id:'gaden',w:1,n:1,x:132,y:80,theme:'gaden',seed:4,speed:[84,102],gap:3,
  mission:{type:'collect',goal:.65,icon:'ikonTand',guide:['tand','>','ikonTand','!slikkepind','!boble']},
  haz:{x:'slikkepind',y:'bakterie2',z:'boble',N:'stang'},
  pools:{easy:['tt.tt|.....|.....','.....|ttt..|x....','b.t..|.....|..t.b'],med:['N....|..tt.|.....','x..tt|.....|tt..y','b....|..b..|x....']},
  intro:['.....|.ttt.|.....','tt...|.....|..x..'],
  waves:[{n:11,pool:'easy'},{n:12,pool:'med',quiz:true},{n:12,pool:'med'},{n:9,pool:'hard'}],outro:['.sss.|.....|.....']},

 {id:'parken',w:1,n:2,x:162,y:104,theme:'parken',seed:5,speed:[88,106],gap:3,trap:true,
  mission:{type:'free',goal:.6,icon:'tandKlister',guide:['tandKlister','>','tandGlad','heart']},
  haz:{x:'bakterie',y:'karamel',z:'vingummi'},
  pools:{easy:['a....|.....|..tt.','.....|..a..|x....','..tt.|.....|..a..','b.a..|.....|....b'],med:['x..a.|.....|..tt.','.a...|x....|....y','a....|.....|y..a.']},
  intro:['.....|..a..|.....','.tt..|.....|..x..'],
  waves:[{n:11,pool:'easy'},{n:12,pool:'med',quiz:true},{n:12,pool:'med'},{n:9,pool:'hard'}],outro:['.sss.|.....|.....']},

 {id:'havnen',w:1,n:3,x:192,y:80,theme:'havnen',seed:6,speed:[92,110],gap:3,
  mission:{type:'collect',goal:.65,icon:'ikonTand',guide:['tand','>','ikonTand','!boble','!bakterie2']},
  haz:{x:'bakterie2',y:'boble',z:'bolsje'},
  pools:{easy:['t.t.t|.t.t.|.....','.....|ttt..|x....','b.t..|.....|..t.b'],med:['x..tt|..t..|tt..y','ttt..|.....|x.ttt']},
  intro:['.....|.ttt.|.....','tt...|.....|..x..'],
  waves:[{n:11,pool:'med'},{n:12,pool:'med',quiz:true},{n:10,pool:'hard'}],outro:['.....|.sss.|.....'],
  boss:{spr:'bossBakterie',pos:[240,58],need:'brush',goal:8,icon:'pasta',gap:3,
   patterns:['x....|..b..|.....','.....|x....|..b..','b....|.....|x....','..b..|.....|.....','x....|.....|..b..','.....|..b..|x....']}},

 /* ---------- VERDEN 3: FEERNES LAND ---------- */
 {id:'slikskov',w:2,n:1,x:236,y:104,theme:'slikskov',seed:7,speed:[98,118],gap:3,trap:true,
  mission:{type:'free',goal:.6,icon:'tandKlister',guide:['tandKlister','>','tandGlad','!slikkepind','!karamel']},
  haz:{x:'slikkepind',y:'karamel',z:'vingummi',N:'stang'},
  pools:{easy:['a....|.....|..tt.','.....|..a..|x....','b.a..|.....|....b'],med:['x..a.|.....|..tt.','.....|x..a.|y....','N....|..a..|.tt..'],hard:['x...a..|.......|..tt..y','y..a...|.......|x...a..']},
  intro:['.....|..a..|.....','.tt..|.....|..x..'],
  waves:[{n:11,pool:'med'},{n:12,pool:'med',quiz:true},{n:11,pool:'hard'},{n:9,pool:'hard'}],outro:['.sss.|.....|.....']},

 {id:'sodavand',w:2,n:2,x:266,y:80,theme:'sodavand',seed:8,speed:[102,124],gap:3,
  mission:{type:'brush',goal:10,icon:'ikonBakterie',guide:['boerste','pasta','>','ikonBoerst','>','!boble']},
  haz:{x:'boble',y:'bobleStor',z:'bakterie2'},
  base:false,
  pools:{easy:['b....|..b..|.....','x.x..|.....|..b..','.....|b.b..|x....','x....|..b..|y....','t.t.t|.....|.....','z....|.b...|z....','.....|t.t.t|.....'],
         med:['x...y|..b..|x....','x.y..|.....|z.b..','t.b.t|.....|x...x','b....|.....|x.y..','y....|..b..|z....','.ttt.|.....|.....','b...b|x....|.....','.....|y.x..|b...t'],
         hard:['x..b..y|.......|x..t..z','b...x.|......|z...b.','x.x.x.|......|..b.t.','y...y..|.......|..b...z','tt.tt|.....|.....']},
  intro:['.....|.b.b.|.....','b....|.....|..x..','..b..|.....|.....'],
  waves:[{n:11,pool:'med'},{n:12,pool:'med',quiz:true},{n:11,pool:'hard'},{n:9,pool:'hard'}],outro:['.sss.|.....|.....']},

 {id:'slot',w:2,n:3,x:296,y:54,theme:'slot',seed:9,speed:[108,132],gap:3,key:'noegle',
  mission:{type:'collect',goal:.65,icon:'ikonTand',guide:['tand','>','ikonTand','!bakterie','!karamel']},
  haz:{x:'bakterie',y:'bobleStor',z:'karamel',N:'stang'},remap:{k:'t'},
  pools:{easy:['tt.tt|.....|.....','.....|ttt..|z....','b.t..|.....|..t.b'],med:['z..tt|..t..|tt..y','N....|..tt.|.ttt.'],hard:['x...t..|.......|..tt..y','tt..tt.|x......|..tt...']},
  intro:['.....|.ttt.|.....','tt...|.....|..z..'],
  waves:[{n:11,pool:'med'},{n:12,pool:'hard',quiz:true},{n:11,pool:'hard'},{n:9,pool:'hard'}],outro:['.sss.|.....|.....'],
  boss:{spr:'bossPort',pos:[258,52],need:'key',goal:8,icon:'noegle',gap:3,remap:{},
   patterns:['x....|..k..|.....','.....|x....|..k..','k....|.....|x....','..k..|.....|.....','x....|.....|..k..','.....|..k..|y....']}}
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
