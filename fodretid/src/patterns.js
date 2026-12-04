/* ============================================================
   FODRETID I ZOO · patterns.js (motoren)
   Banebyggeren. Ingen tegning her.

   En bane bygges af OPGAVER: først en kolonne med foderkasser, så en
   pause, måske en fare, og så dyret, der skal have foderet. Byggeren
   sørger for, at der altid er tid til at nå det rigtige foder og det
   rigtige dyr med ét swipe ad gangen, uanset hvilken sti man står på.

   Banen er kolonner a 16 pixels med tre felter (øverste, midterste, nederste sti).
   TEGN
     .        tom
     1 til 6  foderkasse: banens foderliste (dyrenes foder i rækkefølge, derefter lokke)
     a til d  dyr: banens dyr i rækkefølge
     p        pote (point)
     q        quizkasse (sættes på alle tre stier, så den ikke kan misses)
     x y z w  banens faretyper (level.haz.x, .y, .z, .w)
   Faste mønstre kan skrives i level.intro og level.outro, fx '..1..|.....|......a'.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{rng,clamp}=OD;
const COL=16,START=420,OX=92,SPAWN_X=336,LEAD=SPAWN_X-OX,CPGAP=9;
const NEED=.75;      /* sekunder til ét stiskift for et lille barn: se, forstå, swipe */
const PASS=52;       /* pixels en ting fylder omkring trillebøren, mens den passerer */

/* ---------- faretyper ----------
   spr: spritenavn (ellers typens navn). bird: flytter sig, når klokken ringer.
   cross: krydser fra nabostien, før den når frem. vx: kommer selv imod (pixels/sek). move:'bob' flyver og gynger. flat: ligger på stien. */
const HAZ=OD.HAZ={
 pyt:{flat:true},
 mudder:{flat:true},
 isplet:{flat:true},
 and:{bird:true,cross:true},
 perlehoene:{bird:true,vx:10},
 maage:{bird:true,vx:24,move:'bob'},
 /* v1.2: krat står fast og skal køres uden om. Gæster går imod en og træder til side, når klokken ringer */
 krat:{},
 gaest:{bird:true,side:true,vx:12,vars:['gaest0','gaest1','gaest2']}
};
OD.defHazard=(name,def)=>{HAZ[name]=def};

/* banens dyr og foder som lister. dyr: 'rpanda' eller {a:'elefant',f:'hoe'} */
function lists(L){if(L._dyr)return L;
 L._dyr=(L.dyr||[]).map(d=>{const a=typeof d==='string'?d:d.a,D=OD.DYR[a];if(!D)throw new Error('ukendt dyr i '+L.id+': '+a);
  const f=(typeof d==='object'&&d.f)||D.mad[0].f,M=D.mad.find(m=>m.f===f);if(!M||!OD.FODER[f])throw new Error('ukendt foder til '+a+': '+f);return{a,f,M}});
 L._foder=[...new Set([...L._dyr.map(d=>d.f),...(L.lokke||[])])];return L}

const speedAt=(L,dist,len)=>{const s=Array.isArray(L.speed)?L.speed:[L.speed,L.speed];return s[0]+(s[1]-s[0])*clamp(dist/(len||1),0,1)};
const empty=()=>({c:['.','.','.']});
const isHaz=ch=>ch==='x'||ch==='y'||ch==='z'||ch==='w';
/* antal tomme kolonner, der giver tid til m stiskift ved banens topfart */
const gap=(L,m)=>Math.ceil((m*(L.need||NEED)*L.speed[1]+PASS)/COL);

/* én opgave: kasser, måske en fare, dyret */
function opgave(L,wv,rnd,S){const out=[],push=n=>{for(let i=0;i<n;i++)out.push(empty())};
 const nd=L._dyr.length;let k;do{k=rnd()*nd|0}while(nd>1&&k===S.last&&(S.rep>=1||rnd()<.6));S.rep=k===S.last?S.rep+1:0;S.last=k;
 const d=L._dyr[k],fi=L._foder.indexOf(d.f);
 const lc=rnd()*3|0;let la;do{la=rnd()*3|0}while(la===S.la&&rnd()<.7);S.la=la;
 const hk=Object.keys(L.haz||{}).filter(isHaz);
 const fare=(m)=>{if(!hk.length)return false;const two=rnd()<(wv.dob||0),c=empty();const l1=rnd()*3|0;c.c[l1]=hk[rnd()*hk.length|0];if(two){const l2=(l1+1+(rnd()*2|0))%3;c.c[l2]=hk[rnd()*hk.length|0]}
  push(gap(L,two?2:1)-(m||0));out.push(c);return true};
 /* fare før kasserne */
 if(rnd()<(wv.fareFoer||0))fare();
 /* kolonnen med kasser: den rigtige og måske nogle lokkekasser */
 const pre=gap(L,2),nv=clamp(1+(rnd()*(wv.valg||1)|0)+((wv.valgMin||1)-1),1,Math.min(3,L._foder.length));
 for(let i=0;i<pre;i++){const c=empty();if(wv.spor&&i>=pre-4&&i<pre-1)c.c[lc]='p';out.push(c)}
 const cc=empty();cc.c[lc]=String(fi+1);
 if(nv>1){const andre=L._foder.map((f,i)=>i).filter(i=>i!==fi);const lanes=[0,1,2].filter(l=>l!==lc);
  for(let i=0;i<nv-1&&andre.length;i++){const li=rnd()*lanes.length|0,ai=rnd()*andre.length|0;cc.c[lanes.splice(li,1)[0]]=String(andre.splice(ai,1)[0]+1)}}
 out.push(cc);
 /* fare mellem kasse og dyr, og fra v1.2 ekstra farer (ekstra: højst så mange, hver med samme chance) */
 if(rnd()<(wv.fare||0))fare();
 for(let e=0;e<(wv.ekstra||0);e++)if(rnd()<(wv.fare||0))fare();
 const mid=gap(L,2),medPote=rnd()<(wv.pote==null?.85:wv.pote);
 for(let i=0;i<mid;i++){const c=empty();if(medPote&&i>=mid-4&&i<mid-1)c.c[la]='p';out.push(c)}
 const ac=empty();ac.c[la]='abcd'[k];out.push(ac);push(3);
 return out}

/* fast mønster -> kolonner */
function fromPattern(p){const rows=p.split('|');const n=Math.max(...rows.map(r=>r.length));const out=[];
 for(let i=0;i<n;i++)out.push({c:[0,1,2].map(l=>(rows[l]||'')[i]||'.')});return out}

/* hele banen som kolonner */
function expand(L,rnd){lists(L);const cols=[],S={last:-1,rep:0,la:-1};
 const add=a=>{for(const c of a)cols.push(c)};
 for(const p of L.intro||[]){add(fromPattern(p));add([empty(),empty(),empty()])}
 (L.waves||[]).forEach((wv,wi)=>{
  if(wi>0){for(let i=0;i<CPGAP;i++)cols.push(empty());cols.push({c:['.','.','.'],cp:true});for(let i=0;i<3;i++)cols.push(empty())}
  for(let i=0;i<wv.n;i++){
   if(wv.quiz&&i===(wv.n>>1)){for(let j=0;j<4;j++)cols.push(empty());cols.push({c:['q','q','q']});for(let j=0;j<3;j++)cols.push(empty())}
   add(opgave(L,wv,rnd,S))}});
 for(const p of L.outro||[]){add(fromPattern(p))}
 for(let i=0;i<6;i++)cols.push(empty());
 return cols}

/* kolonner -> ting, der skal sendes ind. at er den distance, hvor tingen dukker op i højre side. */
function spawnsFrom(cols,L,x0,len,rnd){lists(L);const out=[],hz=L.haz||{},tot={dyr:0,pote:0};let qid=0;
 cols.forEach((col,i)=>{const x=x0+i*COL,spd=speedAt(L,x,len);
  const add=(o,vx=0)=>{o.x=x;o.vx=vx;o.at=x-LEAD*spd/(spd+vx);out.push(o)};
  if(col.cp){add({k:'cp'});return}
  if(col.c.includes('q'))qid++;
  for(let l=0;l<3;l++){const ch=col.c[l];
   if(ch>='1'&&ch<='6'){const f=L._foder[+ch-1];if(f)add({k:'food',lane:l,f})}
   else if(ch>='a'&&ch<='d'){const d=L._dyr[ch.charCodeAt(0)-97];if(d){tot.dyr++;add({k:'animal',lane:l,a:d.a,f:d.f})}}
   else if(ch==='p'){tot.pote++;add({k:'pote',lane:l})}
   else if(ch==='q')add({k:'quiz',lane:l,qid});
   else if(isHaz(ch)&&hz[ch]){const d=HAZ[hz[ch]]||{};const o={k:'haz',type:hz[ch],lane:l};
    if(d.cross){const free=[l-1,l+1].filter(m=>m>=0&&m<=2&&!isHaz(col.c[m]));o.from=free.length?free[rnd()*free.length|0]:null}
    add(o,d.vx||0)}}});
 out.sort((p,q)=>p.at-q.at);return{spawns:out,tot}}

/* OD.buildLevel(level): hele banen som en liste af ting med tidspunkter. Samme bane hver gang (seed). */
function buildLevel(L){const rnd=rng((L.seed||1)*7919+13);
 const cols=expand(L,rnd);
 const endX=START+cols.length*COL+30;
 const{spawns,tot}=spawnsFrom(cols,L,START,endX,rnd);
 let t=0;for(let d=0;d<endX;d+=8)t+=8/speedAt(L,d,endX);
 return{cols,spawns,tot,endX,seconds:Math.round(t),cps:spawns.filter(s=>s.k==='cp').map(s=>s.x),
  animals:spawns.filter(s=>s.k==='animal').sort((p,q)=>p.x-q.x)}}

/* OD.tjekBane(level): finder fejl i en bygget bane. Tom liste = banen kan klares og alle dyr kan få mad.
   1) Før hvert dyr ligger en kasse med dets foder, efter det forrige dyr, og langt nok væk til to stiskift.
   2) Mellem den rigtige kasse og dyret ligger ingen andre kasser.
   3) Hver fare lader mindst én sti være fri, og der er plads nok før og efter til at skifte sti. */
function tjekBane(L){const B=buildLevel(L),fejl=[],g2=gap(L,2)-1,g1=gap(L,1)-1;let lastA=-1,lastH=-99,lastHn=0;
 B.cols.forEach((col,i)=>{const hz=[0,1,2].filter(l=>isHaz(col.c[l])&&(L.haz||{})[col.c[l]]);
  if(hz.length===3)fejl.push('kolonne '+i+': alle tre stier er spærret');
  if(hz.length){if(i-lastH<(hz.length>1?g2:g1)&&lastH>=0)fejl.push('kolonne '+i+': for kort afstand fra forrige fare');lastH=i;lastHn=hz.length}
  for(let l=0;l<3;l++){const ch=col.c[l];if(ch>='a'&&ch<='d'){const d=L._dyr[ch.charCodeAt(0)-97];if(!d)continue;const want=String(L._foder.indexOf(d.f)+1);
    let fi=-1;for(let j=i-1;j>lastA;j--){const c=B.cols[j].c;if(c.includes(want)){fi=j;break}if(c.some(q=>q>='1'&&q<='6')){fejl.push('kolonne '+i+': en anden kasse ligger mellem '+d.f+' og '+d.a);break}}
    if(fi<0)fejl.push('kolonne '+i+': '+d.a+' har ingen kasse med '+d.f+' før sig');
    else if(i-fi<g2)fejl.push('kolonne '+i+': for kort fra kassen til '+d.a);
    if(i-lastH<g2&&lastH>fi)fejl.push('kolonne '+i+': for kort fra faren til '+d.a);
    lastA=i}}});
 return fejl}

Object.assign(OD,{COL,START,OX,SPAWN_X,LEAD,NEED,expand,spawnsFrom,buildLevel,speedAt,tjekBane,baneLister:lists,baneGap:gap});
})();
