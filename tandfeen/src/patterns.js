/* ============================================================
   TANDFEEN · patterns.js (motor, ejes af Fable)
   Mønstersproget og banebyggeren. Ingen tegning her.

   ET MØNSTER er tre rækker tegn, én pr. højde (top|midt|bund).
   Hver kolonne er 16 pixels bane. Eksempel:  'x..tt|..b..|N....'

   TEGN
     .  tom
     t  mælketand
     b  tandbørste eller tandpasta (fylder børstemåleren)
     s  stjernestøv (små point)
     a  tand, der sidder fast i klister. Flyv ind i den for at befri den
     k  nøgleting (banens key, fx gyldne nøgler)
     q  quizboble
     x y z  banens tre faretyper (level.haz.x, .y, .z). En liste af typer giver en tilfældig af dem
     N  barriere (level.haz.N). Sæt N i de højder, der spærres.
        Skal røre top eller bund: N i midten alene bliver til midt+bund.
   Tegn, banen ikke har noget til, bliver til tomme felter.

   spaceOut() retter alt til bagefter, så banen altid kan klares.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{rng,clamp}=OD;
const COL=16,START=380,OX=92,SPAWN_X=336,LEAD=SPAWN_X-OX,CPGAP=12;
const NEED=.6;       /* sekunder til ét skift af højde: reaktion og flyvetur. v1.3: .6 (før .8). v1.4: banen kan sætte sin egen med level.need */
const BLOCK=40;      /* pixels en fare fylder omkring feen, mens den passerer */

/* ---------- faretyper ----------
   spr: spritenavn. move: 'bob' gynger op og ned. vx: driver selv mod feen (pixels/sek).
   barrier: spærrer højder fra top eller bund (sprites <navn>Top1, Top2, Bot1, Bot2). */
const HAZ=OD.HAZ={
 bakterie:{spr:'bakterie',move:'bob'},
 bakterie2:{spr:'bakterie2',vx:22},
 bolsje:{spr:'bolsje'},
 slikkepind:{spr:'slikkepind'},
 karamel:{spr:'karamel'},
 vingummi:{spr:'vingummi',move:'bob'},
 boble:{spr:'boble',vx:14,move:'bob'},
 bobleStor:{spr:'bobleStor',vx:26},
 stang:{barrier:'stang'},
 /* madpakken (v1.4): figenstænger og søde kiks. Kiksestablen er en barriere som slikstangen */
 figenstang:{spr:'figenstang'},
 kiks:{spr:'kiks',move:'bob'},
 kiksestabel:{barrier:'kiksestabel'}
};
OD.defHazard=(name,def)=>{HAZ[name]=def};

/* ---------- fælles puljer ----------
   Bruger kun de generelle tegn, så de virker i alle baner. Banen kan lægge egne
   mønstre oveni med level.pools = {easy:[...],med:[...],hard:[...]}.
   Et ! foran et mønster betyder, at det ikke må spejles op/ned. */
const POOLS=OD.POOLS={
 easy:['t.t.t|.....|.....','.....|t.t.t|.....','t....|..t..|....t','x....|..tt.|.....','..ss.|x....|.....','.....|..b..|.....',
       'b.s..|.....|y....','.....|.tt..|x....','b....|.....|..t.t','t.t..|.....|..b.s','..t..|.b...|.....','.....|x....|.ttt.'],
 med:['x....|.tt..|....y','x....|..t..|..ts.','N....|..b..|.ttt.','t.t.t|.....|x....','..tt.|y....|....b','x..b.|.....|y....',
      'ttt..|.....|x.b..','x.t.t|.....|..s.s','.t.t.|x....|.....','b....|y....|..t..','.....|z.tt.|.....','y....|..a..|.....',
      'x..t..x|.......|..t..t.','N...tt|...t..|......','t.x.t.|......|.y....'],
 hard:['x......|...tt..|......y','N.....|N..t..|..tt..','x...x..|..t....|tt.....','t.t.t.t|x......|.b.s.b.','N......|..tt...|......N',
       'z..a...|.......|..ss..x','x..b..y|.......|..t....','y.....|..tt..|x.....','k..x..|...k..|z....k','x....y..|.....b..|..tt....',
       'x...t...x|..t...t..|t...x...t','N...N...|..t...t.|.t...t..','x.x.x.x|.......|.t.t.t.','tt.x.tt|.......|y..tt..','N.....N.....|...tt.....tt|.ss...ss....'],
 /* brutal (v1.4, bane 7 til 9): to af tre højder spærret ad gangen, og den frie højde skifter hele tiden.
    spaceOut() giver stadig tid til hvert skift, men kun lige præcis banens need. Til store børn og voksne. */
 brutal:['x...t...x|x...y...x|t...y...t','t...y...t|x...y...x|x...t...x','x.y.z|.z.x.|y.x.z','x.t.z.t|y.t.x.t|t.y.t.z','N...t...N|N...y...N|t...y...t',
         'x..z..y..x|...z.....x|x.....y...','x.x.t.y.y|x.x.t.y.y|t.t.z.t.t','y...x...y...x|..t...t...t..|x...y...x...y','x.y.x.y.x|.t...t...|y.x.y.x.y',
         'N..t..N..t|N.....N...|t..y..t..y','z.t.z.t.z|x.t.x.t.x|t.y.t.y.t','x..b..x..b|y.....y...|...z.....z','tx.ty.tz|x.ty.tz.|.ty.tz.t','k..x..k|x..k..y|y.....x']
};

const split=p=>{let s=p,noflip=false;if(s[0]==='!'){noflip=true;s=s.slice(1)}const rows=s.split('|');const n=Math.max(...rows.map(r=>r.length));return{rows:[0,1,2].map(i=>(rows[i]||'').padEnd(n,'.')),noflip}};
const empty=()=>({c:['.','.','.']});
const isHaz=ch=>ch==='x'||ch==='y'||ch==='z'||ch==='N';

/* mønstre -> kolonner. items: mønstre, 'c' (checkpoint) eller 'q' (quizboble) */
function colsFrom(items,L,rnd){const cols=[],gap=L.gap==null?4:L.gap,rm=L.remap||{},hz=L.haz||{};
 for(const it of items){
  if(it==='c'){for(let i=0;i<CPGAP;i++)cols.push(empty());cols.push({c:['.','.','.'],cp:true});for(let i=0;i<4;i++)cols.push(empty());continue}
  if(it==='q'){const c=empty();c.c[rnd()*3|0]='q';cols.push(c);for(let i=0;i<gap+2;i++)cols.push(empty());continue}
  const p=split(it);let rows=p.rows;if(!p.noflip&&rnd()<.5)rows=[rows[2],rows[1],rows[0]];
  for(let i=0;i<rows[0].length;i++){const c=[0,1,2].map(l=>{let ch=rows[l][i];if(rm[ch])ch=rm[ch];
    if(isHaz(ch)&&!hz[ch])ch='.';
    if(ch==='a'&&!L.trap)ch='t';if(ch==='k'&&!L.key)ch='s';return ch});
   /* barrierer skal røre top eller bund */
   if(c[1]==='N'&&c[0]!=='N'&&c[2]!=='N')c[2]='N';
   cols.push({c})}
  for(let i=0;i<gap;i++)cols.push(empty())}
 return cols}

/* spaceOut: sørger for at alt kan klares.
   1) Der er altid mindst én fri højde i hver kolonne.
   2) Uanset hvilken sikker højde man var i ved sidste fare, kan man nå en fri højde
      med ét swipe ad gangen ved banens topfart. Ellers skubbes faren længere ud. */
function spaceOut(cols,L){const v=Array.isArray(L.speed)?L.speed[1]:L.speed;const need=Math.ceil(((L.need||NEED)*(v+14*(L.drift||1))+BLOCK)/COL);   /* v1.4: need og drift kan sættes pr. bane */
 const out=[];let Rset=[0,1,2],last=-99;
 for(const col of cols){
  if(col.cp){Rset=[0,1,2];last=-99;out.push(col);continue}
  let B=[0,1,2].filter(l=>isHaz(col.c[l]));
  if(B.length===3){const keep=Rset.includes(1)?1:Rset[0];col.c[keep]='.';B=B.filter(l=>l!==keep)}
  if(B.length){const free=[0,1,2].filter(l=>!B.includes(l));
   let m=0;for(const r of Rset)m=Math.max(m,Math.min(...free.map(l=>Math.abs(l-r))));
   for(let k=out.length-last;k<m*need;k++)out.push(empty());
   const moves=Math.floor((out.length-last)/need);
   Rset=free.filter(l=>Rset.some(r=>Math.abs(l-r)<=moves));
   last=out.length}
  out.push(col)}
 return out}

const speedAt=(L,dist,len)=>{const s=Array.isArray(L.speed)?L.speed:[L.speed,L.speed];return s[0]+(s[1]-s[0])*clamp(dist/(len||1),0,1)};

/* kolonner -> ting, der skal sendes ind. at er den distance, hvor tingen dukker op i højre side. */
function spawnsFrom(cols,L,x0,len,rnd,extra){const out=[],hz=L.haz||{},tot={tand:0,trap:0,key:0,brush:0,haz:0};
 cols.forEach((col,i)=>{const x=x0+i*COL,spd=speedAt(L,x,len);
  const add=(o,vx=0)=>{o.x=x;o.vx=vx;o.at=x-LEAD*spd/(spd+vx);if(extra)Object.assign(o,extra);out.push(o)};
  if(col.cp){add({k:'cp'});return}
  const N=[0,1,2].filter(l=>col.c[l]==='N');
  if(N.length){const top=N.filter(l=>l===0||(l===1&&N.includes(0))),bot=N.filter(l=>!top.includes(l));tot.haz++;
   if(top.length)add({k:'haz',type:hz.N,barrier:true,top:true,lanes:top});if(bot.length)add({k:'haz',type:hz.N,barrier:true,top:false,lanes:bot})}
  for(let l=0;l<3;l++){const ch=col.c[l];
   if(ch==='t'){tot.tand++;add({k:'tand',lane:l})}
   else if(ch==='b'){tot.brush++;add({k:'brush',lane:l,s:rnd()<.5?'boerste':'pasta'})}
   else if(ch==='s')add({k:'glimt',lane:l,pink:rnd()<.33});
   else if(ch==='a'){tot.trap++;add({k:'trap',lane:l})}
   else if(ch==='k'){tot.key++;add({k:'key',lane:l,s:L.key})}
   else if(ch==='q')add({k:'quiz',lane:l});
   else if(ch==='x'||ch==='y'||ch==='z'){const ty=Array.isArray(hz[ch])?hz[ch][rnd()*hz[ch].length|0]:hz[ch];   /* v1.4: en liste giver en tilfældig af typerne */
    const d=HAZ[ty]||{};tot.haz++;add({k:'haz',type:ty,lane:l,lanes:[l]},(d.vx||0)*(L.drift||1))}}});
 out.sort((p,q)=>p.at-q.at);return{spawns:out,tot}}

/* rækkefølgen af mønstre i en bane: intro, bølger fra puljerne og outro */
function expand(L,rnd){const out=[...(L.intro||[])];
 (L.waves||[]).forEach((w,wi)=>{if(wi>0)out.push('c');
  const own=(L.pools&&L.pools[w.pool])||[];const pool=L.base===false&&own.length?own:[...POOLS[w.pool],...own,...own];let lastP=null;
  for(let i=0;i<w.n;i++){if(w.quiz&&i===(w.n>>1))out.push('q');let pick;do{pick=pool[rnd()*pool.length|0]}while(pick===lastP&&pool.length>1);out.push(pick);lastP=pick}});
 return[...out,...(L.outro||[])]}

/* OD.buildLevel(level): hele banen som en liste af ting med tidspunkter. Samme bane hver gang (seed). */
function buildLevel(L){const rnd=rng((L.seed||1)*7919+13);
 const cols=spaceOut(colsFrom(expand(L,rnd),L,rnd),L);
 const endX=START+cols.length*COL+30;
 const{spawns,tot}=spawnsFrom(cols,L,START,endX,rnd);
 let t=0;for(let d=0;d<endX;d+=8)t+=8/speedAt(L,d,endX);
 return{cols,spawns,tot,endX,seconds:Math.round(t),cps:spawns.filter(s=>s.k==='cp').map(s=>s.x)}}
/* et ekstra stykke bane (bruges af bossen): mønstre fra x0 og frem */
function buildSection(L,items,x0,len,rnd,extra){const cols=spaceOut(colsFrom(items,L,rnd),L);const r=spawnsFrom(cols,L,x0,len,rnd,extra);r.endX=x0+cols.length*COL;return r}

Object.assign(OD,{COL,START,OX,SPAWN_X,LEAD,spaceOut,colsFrom,spawnsFrom,expand,buildLevel,buildSection,speedAt});
})();
