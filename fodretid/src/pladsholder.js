/* ============================================================
   FODRETID I ZOO · pladsholder.js (motoren)
   1) Registre: sprites (OD.def, OD.S), ankre (OD.anker) og temaer (OD.theme).
   2) Pladsholdergrafik til ALT, motoren bruger, så spillet kan spilles,
      før den rigtige grafik er tegnet. Grafikken ligger i art.js, art2.js
      og worlds/ og overskriver pladsholderne ved at bruge samme navn.
   Navne, størrelser og ankre står i KONTRAKT.md.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {AW,AH,mkc,R,rr,hex,mod,rng,ell,line,gradV,sp,draw,DARK,INK,YEL,F}=OD;

/* ---------- sprite-register ---------- */
const SPR=OD.SPR={};
OD.TODO=[];                                  /* navne, der stadig er pladsholdere */
OD.def=(name,canvas)=>{SPR[name]=canvas;const i=OD.TODO.indexOf(name);if(i>=0)OD.TODO.splice(i,1);return canvas};
const ph=(name,canvas)=>{SPR[name]=canvas;OD.TODO.push(name);return canvas};
const MISSING=draw(8,8,x=>{R(x,0,0,8,8,'#ff00ff');R(x,0,0,4,4,'#000');R(x,4,4,4,4,'#000')});
/* OD.S(navn, tema): temaets sprites vinder over de fælles. En værdi i theme.sprites kan være et canvas eller et andet spritenavn. */
OD.S=(name,theme)=>{if(name&&name.getContext)return name;const o=theme&&theme.sprites&&theme.sprites[name];if(o)return o.getContext?o:(SPR[o]||SPR[name]||MISSING);return SPR[name]||MISSING};
OD.has=name=>!!SPR[name];
/* ankre i en sprite: OD.anker('a_giraf',{boble:[x,y],hue:[x,y]}) */
const ANKER=OD.ANKER={};
OD.anker=(name,o)=>{ANKER[name]=Object.assign(ANKER[name]||{},o)};
/* faste ankre i dyrepasserens billeder (se KONTRAKT.md) */
OD.PA={kasse:[34,20],klokke:[22,12],hoved:[9,1],hovedStaa:[10,1]};

/* ---------- tema-register og hjælpere ---------- */
const THEMES=OD.THEMES={};
OD.theme=(id,def)=>{def.id=id;THEMES[id]=def};
const K=OD.K={
 /* lodret farveforløb med raster i hele bredden */
 grad:(x,y0,h,cols,w=AW)=>gradV(x,0,y0,w,h,cols.map((c,i)=>[i/(cols.length-1),c])),
 /* små prikker (græs, grus, sne) */
 prik:(x,seed,n,cols,y0,y1,w=AW)=>{const r=rng(seed);for(let i=0;i<n;i++){x.fillStyle=cols[r()*cols.length|0];x.fillRect(r()*w|0,y0+(r()*(y1-y0)|0),1+(r()*2|0),1)}},
 mix:(c1,c2,t)=>{const A=hex(c1),B=hex(c2);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
};

/* ---------- fælles småting ---------- */
ph('heart',sp(['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#e8283c',w:'#ff9aa8'},'#3a0a14'));
ph('heartOff',sp(['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#5a2a44'},'#2a1026'));
ph('star',sp(['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],{y:YEL},'#5a3c08'));
ph('starOff',sp(['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],{y:'#3a4266'},'#1a2040'));
ph('hand',sp(['....kk......','...kwwk.....','...kwwk.....','...kwwkkk...','...kwwkwwkk.','.kkkwwkwwkwk','kwwkwwwwwkwk','kwwwwwwwwwwk','.kwwwwwwwwwk','..kwwwwwwwk.','...kwwwwwwk.','....kwwwwk..','....kkkkkk..'],{k:'#1a1a2e',w:'#ffffff'}));
ph('quiz',draw(14,14,x=>{rr(x,0,0,14,14,3,'#c89418');rr(x,1,1,12,12,2,YEL);R(x,2,1,10,1,'#ffe88a');R(x,2,12,10,1,'#b88410');F['?'].rows.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')R(x,4+i,3+j,1,1,DARK)})},'#3a2a08'));
ph('pote',draw(7,7,x=>{ell(x,3.5,4.6,2.6,2.2,'#f5c518');R(x,0,1,2,2,'#f5c518');R(x,2,0,1,2,'#f5c518');R(x,4,0,1,2,'#f5c518');R(x,5,1,2,2,'#f5c518');R(x,3,4,1,1,'#fff0a0')},'#6a4a08'));
ph('klokke',draw(5,6,x=>{R(x,2,0,1,1,'#c89418');R(x,1,1,3,3,YEL);R(x,0,4,5,1,YEL);R(x,2,5,1,1,'#8a6a10');R(x,1,1,1,2,'#fff0a0')},'#3a2a08'));
ph('klokkeIkon',draw(9,10,x=>{R(x,4,0,1,1,'#c89418');rr(x,2,1,5,6,2,YEL);R(x,1,6,7,2,YEL);R(x,0,7,9,1,'#e0b020');R(x,4,8,1,2,'#8a6a10');R(x,3,2,1,3,'#fff0a0')},'#3a2a08'));
ph('skaal',draw(10,7,x=>{R(x,0,2,10,2,'#d8dce8');R(x,1,4,8,2,'#a8b0c4');R(x,2,6,6,1,'#7a8298');R(x,2,0,6,2,'#c88a3a');R(x,3,0,2,1,'#e8b060')},'#2a3040'));
ph('trillebor',draw(14,10,x=>{for(let j=0;j<5;j++)R(x,3+(j>>1),1+j,10-(j>>1)*2+1,1,'#4a9a5a');R(x,0,1,4,1,'#8a8f9c');ell(x,11,7.5,2,2,'#30343c');R(x,5,6,1,3,'#8a8f9c')},'#16261a'));
ph('bogIkon',draw(10,10,x=>{rr(x,0,0,10,10,1,'#c84a3a');R(x,1,1,8,8,'#f6ecd2');R(x,4,0,1,10,'#8a2a20');ell(x,7,5,1.6,1.6,'#e0a030');R(x,2,3,1,1,'#7a6a4a');R(x,2,6,1,1,'#7a6a4a')},'#3a100a'));
ph('xmasHat',draw(13,10,x=>{for(let j=0;j<7;j++)R(x,5-Math.min(4,j),1+j,3+j,1,'#d82a2a');R(x,1,2,3,2,'#d82a2a');R(x,0,8,11,2,'#f4f4f4');ell(x,1,1.5,1.5,1.5,'#f4f4f4')},INK));
ph('xmasHatS',draw(7,5,x=>{R(x,3,0,2,1,'#d82a2a');R(x,2,1,4,1,'#d82a2a');R(x,1,2,5,2,'#d82a2a');R(x,0,4,7,1,'#f4f4f4');R(x,5,0,2,1,'#f4f4f4')},INK));
OD.drawSnow=(ctx,t,yMax=AH,n=48)=>{const r=rng(1224);ctx.fillStyle='#ffffff';for(let i=0;i<n;i++){const x0=r()*AW,s=7+r()*12,p=r()*6,y0=r()*yMax;const y=mod(y0+t*s,yMax),x=mod(x0+Math.sin(t*.8+p)*4,AW);ctx.fillRect(x|0,y|0,r()<.3?2:1,1)}};

/* ---------- dyrepassere ---------- */
const PV=[{skin:'#f0c8a0',cap:'#2f7a44',shirt:'#3f9a50',pants:'#6a5a3a',hair:'#7a4a20'},
          {skin:'#b87a4a',cap:'#d8a020',shirt:'#3f9a50',pants:'#4a5a7a',hair:'#201810'},
          {skin:'#f4d4b4',cap:'#c84a3a',shirt:'#3f9a50',pants:'#6a5a3a',hair:'#e0b040'},
          {skin:'#8a5a38',cap:'#3a6ac8',shirt:'#3f9a50',pants:'#4a4a52',hair:'#181410'}];
for(let i=0;i<4;i++){const v=PV[i];
 for(let f=0;f<4;f++)ph('p'+i+'_gaa'+f,draw(46,30,x=>{
  const lg=[[5,9,10,10],[3,10,9,10],[5,9,10,10],[7,6,10,9]][f],bob=f%2;
  R(x,lg[0],19,3,lg[2],v.pants);R(x,lg[1],19,3,lg[3],v.pants);R(x,lg[0],18+lg[2],4,1,'#3a2a1a');R(x,lg[1],18+lg[3],4,1,'#3a2a1a');
  R(x,5,9+bob,7,10,v.shirt);R(x,5,9+bob,7,1,'#6ac87a');
  R(x,10,12+bob,9,2,v.skin);
  ell(x,8,5+bob,3.6,3.8,v.skin);R(x,4,3+bob,3,4,v.hair);R(x,4,0+bob,8,3,v.cap);R(x,11,2+bob,3,1,v.cap);R(x,10,5+bob,1,1,INK);
  line(x,17,13,22,15,'#8a8f9c');
  for(let j=0;j<7;j++){const ins=Math.round(j*.5);R(x,22+ins,14+j,22-2*ins,1,j===0?'#7ad08a':'#4a9a5a')}
  line(x,25,21,39,25,'#6a6f7c');R(x,26,21,1,8,'#8a8f9c');
  ell(x,40,25.5,3.6,3.6,'#30343c');ell(x,40,25.5,1.4,1.4,'#b0b4c0');
 },INK));
 for(let f=0;f<2;f++)ph('p'+i+'_staa'+f,draw(18,30,x=>{
  R(x,5,20,3,9,v.pants);R(x,10,20,3,9,v.pants);R(x,4,29,4,1,'#3a2a1a');R(x,10,29,4,1,'#3a2a1a');
  R(x,5,9,8,11,v.shirt);R(x,5,9,8,1,'#6ac87a');R(x,8,11,2,2,YEL);
  R(x,3,10,2,8,v.skin);if(f)R(x,13,3,2,8,v.skin);else R(x,13,10,2,8,v.skin);
  ell(x,9,5,3.8,3.8,v.skin);R(x,5,3,1,4,v.hair);R(x,12,3,1,4,v.hair);R(x,5,0,8,3,v.cap);R(x,4,2,10,1,v.cap);R(x,7,5,1,1,INK);R(x,10,5,1,1,INK);R(x,8,7,2,1,'#b04a3a');
 },INK))}

/* ---------- foder ---------- */
ph('f_bambus',draw(12,12,x=>{for(const[bx,c]of[[2,'#5ab04a'],[5,'#7ad05a'],[8,'#4a9a3a']]){R(x,bx,1,2,11,c);R(x,bx,4,2,1,'#2f6a24');R(x,bx,8,2,1,'#2f6a24')}R(x,0,2,2,1,'#7ad05a');R(x,10,3,2,1,'#7ad05a');R(x,4,0,2,1,'#7ad05a')},'#1c3a14'));
ph('f_koed',draw(12,9,x=>{ell(x,7,4.5,4.6,4,'#d8483a');ell(x,7,4,2,1.6,'#f09080');R(x,0,3,3,2,'#f4f0e0');R(x,0,2,1,4,'#f4f0e0')},'#4a1410'));
ph('f_hoe',draw(14,9,x=>{ell(x,7,6,6.6,3.6,'#e8c850');ell(x,7,4,4.4,3,'#f0d870');for(const[a,c]of[[2,3],[5,1],[9,2],[11,4]])R(x,a,c,1,3,'#b89a30')},'#5a4810'));
ph('f_blade',draw(12,11,x=>{line(x,1,10,10,2,'#7a5230');for(const[a,c]of[[2,5],[5,2],[8,0],[6,6],[9,4]])ell(x,a+1,c+1.5,1.8,1.4,'#52b04a');R(x,6,3,1,1,'#8ae070')},'#1c3a14'));
ph('f_frugt',draw(13,10,x=>{ell(x,4,6,3.6,3.6,'#e04838');R(x,4,1,1,2,'#5a3a1a');R(x,5,1,2,1,'#52b04a');R(x,2,4,1,2,'#ff8a7a');for(let i=0;i<6;i++)R(x,7+i,7-Math.round(Math.sin(i/5*3.1)*3),1,3,'#f4d020')},'#4a2a08'));
ph('f_graes',draw(12,9,x=>{for(let i=0;i<12;i++){const h=3+((i*7)%6);R(x,i,9-h,1,h,i%2?'#6ac85a':'#4aa040')}},'#1c3a14'));
ph('f_sild',draw(12,8,x=>{for(const oy of[0,4]){ell(x,5+oy/2,2+oy,4,1.6,'#9ac8e8');R(x,9+oy/2,1+oy,2,3,'#6a9ac8');R(x,2+oy/2,1+oy,1,1,INK)}},'#1a3a5a'));
ph('f_fisk',draw(14,8,x=>{ell(x,6,4,5.6,3.4,'#7a9ab8');ell(x,6,5.4,4,1.6,'#d8e4ee');for(let i=0;i<3;i++){R(x,11+i,3-i,1,2+i*2,'#5a7a98')}R(x,2,3,1,1,INK)},'#1a2a3a'));

/* ---------- ting i banen ---------- */
ph('kasse',draw(22,10,x=>{R(x,0,0,22,10,'#b8844a');R(x,0,0,22,2,'#d8a468');R(x,0,5,22,1,'#8a5a2a');R(x,0,9,22,1,'#8a5a2a');R(x,3,2,1,8,'#8a5a2a');R(x,18,2,1,8,'#8a5a2a');R(x,2,0,18,1,'#5a3a1a')},'#3a2008'));
ph('boble',draw(22,20,x=>{rr(x,0,0,22,16,5,'#ffffff');R(x,2,14,18,1,'#dfe6f4');ell(x,5,17,1.8,1.4,'#ffffff');R(x,1,19,2,1,'#ffffff')},'#3a4466'));
ph('hegn',draw(54,10,x=>{R(x,0,2,54,2,'#a8743a');R(x,0,6,54,2,'#a8743a');for(let i=1;i<54;i+=13){R(x,i,0,3,10,'#8a5a2a');R(x,i,0,3,1,'#c89458')}},'#3a2008'));
ph('skilt',draw(12,24,x=>{R(x,1,0,2,24,'#c8ccd8');R(x,3,12,8,6,'#8a94a8');R(x,0,23,5,1,'#6a7080')},INK));
ph('skilt_ok',draw(12,24,x=>{R(x,1,0,2,24,'#c8ccd8');R(x,3,1,8,6,'#52c060');R(x,5,3,4,2,'#d8ffd8');R(x,0,23,5,1,'#6a7080')},INK));
const flad=(n,c,c2)=>ph(n,draw(22,6,x=>{ell(x,11,3,10.6,2.8,c);ell(x,8,2.4,4,1,c2);R(x,14,4,3,1,c2)},OD.shade(c,-.45)));
flad('pyt','#4a9ad8','#a8d8f8');flad('mudder','#7a5230','#a87a4a');flad('isplet','#a8dcf4','#ffffff');
function fugl(n,w,c,c2,nb,prik){
 const mk=(f)=>draw(w,11,x=>{const fly=f===2;
  ell(x,w*.55,6,w*.36,3.4,c);ell(x,w*.55,7.4,w*.26,1.8,c2);ell(x,3.5,3.5,2.6,2.6,c);R(x,0,4,2,1,nb);R(x,3,3,1,1,INK);
  if(prik)for(let i=0;i<5;i++)R(x,6+i*2,4+(i%2)*2,1,1,'#fff');
  if(fly){for(let i=0;i<5;i++)R(x,6+i,2-Math.min(2,i),3,2,c2)}else{R(x,7,4,5,2,OD.shade(c,-.2))}
  if(!fly){R(x,w*.45+(f?1:-1),9,1,2,nb);R(x,w*.65+(f?-1:1),9,1,2,nb)}},INK);
 ph(n,mk(0));ph(n+'_b',mk(1));ph(n+'_flyv',mk(2))}
fugl('and',14,'#8a6a3a','#d8c8a0','#f0a020');fugl('perlehoene',14,'#5a6278','#8a92a8','#e04838',true);
{const mk=f=>draw(18,10,x=>{ell(x,9,6,5.6,2.4,'#ffffff');ell(x,3.5,5,2.4,2.2,'#ffffff');R(x,0,5,2,1,'#f0a020');R(x,3,4,1,1,INK);const up=f?-1:1;for(let i=0;i<7;i++)R(x,7+i,6+up*Math.min(4,i)-(up>0?0:1),3,2,'#a8b0c4');R(x,14,5,4,2,'#e8ecf4')},'#3a4460');
 ph('maage',mk(0));ph('maage_b',mk(1));ph('maage_flyv',mk(1))}

/* ---------- verdensikoner ---------- */
ph('w_asien',draw(14,14,x=>{R(x,3,0,2,14,'#5ab04a');R(x,8,2,2,12,'#7ad05a');R(x,3,5,2,1,'#2f6a24');R(x,8,8,2,1,'#2f6a24');R(x,5,2,3,1,'#7ad05a');R(x,10,4,3,1,'#5ab04a');R(x,0,7,3,1,'#7ad05a')},DARK));
ph('w_savanne',draw(14,14,x=>{R(x,6,6,2,8,'#7a5230');ell(x,7,4,6.6,3,'#8ab04a');R(x,1,3,12,1,'#a8c85a');ell(x,11,1.5,1.5,1.5,'#f4d020')},DARK));
ph('w_arktis',draw(14,14,x=>{for(let j=0;j<9;j++){const w=2+j;R(x,7-w/2,j,w,1,j<3?'#ffffff':'#cfe8f8')}R(x,0,9,14,5,'#3a8ad8');for(let i=0;i<14;i+=3)R(x,i,9,2,1,'#bfe6ff')},DARK));

/* ---------- dyr ----------
   Alle ser mod venstre. Tre billeder pr. dyr (venter, glad, nej tak) og et ikon. */
const DV={
 rpanda:{w:26,h:16,c:'#c8582a',c2:'#f6ead8',c3:'#3a1a10',leg:4,ear:1,maske:1,hale:'#e89a5a'},
 tiger:{w:36,h:20,c:'#f09030',c2:'#fbe6c8',c3:'#2a1a10',leg:6,ear:1,striber:1,hale:'#f09030'},
 elefant:{w:42,h:32,c:'#8a92a4',c2:'#a8b0c0',c3:'#5a6274',leg:10,ear:2,snabel:1,hr:8},
 giraf:{w:30,h:34,c:'#f0c860',c2:'#fbe8b0',c3:'#a86a2a',leg:11,ear:1,hals:1,pletter:1,hr:3.6},
 abe:{w:16,h:20,c:'#7a5230',c2:'#e8c8a0',c3:'#3a2410',plan:'op',ear:1,hale:'#7a5230'},
 flodhest:{w:40,h:20,c:'#9a8296',c2:'#c8b0c0',c3:'#5a4a5a',leg:5,ear:1,hr:7},
 zebra:{w:32,h:24,c:'#f4f4f4',c2:'#ffffff',c3:'#20202a',leg:9,ear:1,striber:1,hale:'#20202a'},
 pingvin:{w:13,h:20,c:'#20283a',c2:'#f6f6f6',c3:'#f0a020',plan:'op',naeb:1},
 sael:{w:30,h:12,c:'#7a8698',c2:'#b0bac8',c3:'#3a4250',plan:'lig'},
 isbjoern:{w:38,h:22,c:'#f6f4ea',c2:'#ffffff',c3:'#20202a',leg:7,ear:1,hr:6}};
function mkDyr(d,mood){const {w,h}=d,nej=mood==='nej',glad=mood==='glad',sh=nej?1:0;
 return draw(w,h,x=>{let hx,hy,hr;
  const ansigt=()=>{const ex=Math.round(hx-hr*.3)+sh,ey=Math.round(hy-hr*.2);
   if(d.maske)ell(x,hx+sh,hy+1,hr-.6,hr-1.6,d.c2);
   if(glad){R(x,ex-1,ey,1,1,INK);R(x,ex,ey-1,1,1,INK);R(x,ex+1,ey,1,1,INK);R(x,Math.round(hx-hr*.7),Math.round(hy+hr*.35),3,2,'#e0506a')}
   else if(nej){R(x,ex-1,ey,3,1,INK);R(x,Math.round(hx-hr*.5),Math.round(hy+hr*.5),3,1,INK)}
   else{R(x,ex,ey-1,1,2,INK)}
   if(!d.naeb&&!d.snabel)R(x,Math.round(hx-hr)+sh,Math.round(hy+hr*.1),1,1,INK)};
  if(d.plan==='op'){const cx=w/2+1,ry=h*.33,cy=h-ry-2;hr=d.hr||Math.min(w*.36,4.2);hx=w/2-.5;hy=hr+.5;
   if(d.hale)for(let i=0;i<5;i++)R(x,w-2-(i>2?1:0),cy+2-i,1,2,d.hale);
   ell(x,cx,cy,w*.38,ry,d.c);ell(x,cx-1.5,cy+.5,w*.24,ry*.74,d.c2);
   R(x,cx-4,h-2,3,2,d.c3);R(x,cx+1,h-2,3,2,d.c3);
   ell(x,hx+sh,hy,hr,hr,d.c);if(d.ear){R(x,hx+hr-1+sh,hy-1,2,2,d.c2)}
   if(d.naeb){ell(x,hx-.5+sh,hy+.6,hr*.6,hr*.7,d.c2);R(x,Math.round(hx-hr-1)+sh,Math.round(hy),3,2,d.c3)}else ell(x,hx-1+sh,hy+1,hr*.7,hr*.6,d.c2);
   ansigt();return}
  if(d.plan==='lig'){const ry=h*.36;hr=h*.3;hx=hr+1;hy=h-ry-hr*.9;
   ell(x,w*.55,h-ry-.5,w*.42,ry,d.c);ell(x,w*.5,h-ry*.6,w*.3,ry*.5,d.c2);
   for(let i=0;i<4;i++)R(x,w-4+i,h-5-i,1,3,d.c3);R(x,8,h-2,5,2,d.c3);
   ell(x,hx+sh,hy,hr,hr,d.c);R(x,Math.round(hx-hr)+sh,Math.round(hy+1),2,1,d.c3);ansigt();return}
  const leg=d.leg,ry=d.ry||Math.max(4,(h-leg)*(d.hals?.26:.4)),rx=w*.33,cx=w-rx-2.5,cy=h-leg-ry+1;
  hr=d.hr||Math.max(3.4,ry*.72);hx=hr+(d.snabel?3:1);hy=d.hals?hr+1:Math.max(hr,cy-ry*.45);
  if(d.hale)for(let i=0;i<6;i++)R(x,w-2,cy-2+i,1,1,d.hale);
  for(const lx of[cx-rx+1,cx-rx+5,cx+rx-7,cx+rx-3])R(x,lx,h-leg-1,3,leg+1,lx===cx-rx+5||lx===cx+rx-7?d.c3==='#20202a'&&d.striber?d.c:OD.shade(d.c,-.18):d.c);
  ell(x,cx,cy,rx,ry,d.c);ell(x,cx,cy+ry*.45,rx*.75,ry*.45,d.c2);
  if(d.hals){for(let j=Math.round(hy);j<cy;j++){const k=(j-hy)/(cy-hy);R(x,Math.round(hx+1+k*(cx-rx-hx+1)),j,4,1,d.c)}}
  else R(x,Math.round(hx),Math.round(hy-1),Math.max(1,Math.round(cx-rx-hx+3)),Math.round(ry*.9),d.c);
  if(d.striber)for(let sx=Math.round(cx-rx+3);sx<cx+rx-1;sx+=4)R(x,sx,Math.round(cy-ry*.8),1,Math.round(ry*1.2),d.c3);
  if(d.pletter){const r=rng(w*h);for(let i=0;i<10;i++)R(x,Math.round(cx-rx+2+r()*(rx*2-5)),Math.round(cy-ry+1+r()*(ry*1.5)),2,2,d.c3);for(let j=Math.round(hy)+3;j<cy-2;j+=4){const k=(j-hy)/(cy-hy);R(x,Math.round(hx+2+k*(cx-rx-hx+1)),j,2,2,d.c3)}}
  if(d.ear===2)ell(x,hx+hr*.7+sh,hy,hr*.6,hr*.95,d.c3);
  ell(x,hx+sh,hy,hr,hr*.92,d.c);
  if(d.ear===1){R(x,Math.round(hx+hr*.3)+sh,Math.round(hy-hr-1),2,2,d.c3==='#20202a'?d.c:d.c3);R(x,Math.round(hx-hr*.5)+sh,Math.round(hy-hr-1),2,2,d.c3==='#20202a'?d.c:d.c3)}
  if(d.snabel){for(let j=0;j<h-hy-3;j++)R(x,Math.round(hx-hr-1+(glad&&j>h-hy-8?-1:0))+sh,Math.round(hy+j),3,1,d.c);R(x,Math.round(hx-hr+2)+sh,Math.round(hy+hr*.6),2,1,'#f4f0e0')}
  ansigt()},INK)}
for(const id in DV){const d=DV[id];ph('a_'+id,mkDyr(d));ph('a_'+id+'_glad',mkDyr(d,'glad'));ph('a_'+id+'_nej',mkDyr(d,'nej'));
 ph('i_'+id,draw(10,10,x=>{if(d.ear===2){ell(x,1.5,5,1.5,3,d.c3);ell(x,8.5,5,1.5,3,d.c3)}else if(d.ear){R(x,1,0,2,2,d.c);R(x,7,0,2,2,d.c)}ell(x,5,5.5,4,4,d.c);if(d.maske||d.plan)ell(x,5,6.5,2.6,2.4,d.c2);R(x,3,4,1,2,INK);R(x,6,4,1,2,INK);R(x,4,7,2,1,d.naeb?d.c3:INK);if(d.striber){R(x,1,5,1,1,d.c3);R(x,8,5,1,1,d.c3);R(x,4,1,2,1,d.c3)}},INK));
 /* hue-anker: toppen af hovedet i ventebilledet (med omrids) */
 const hr=d.plan==='op'?(d.hr||Math.min(d.w*.36,4.2)):d.plan==='lig'?d.h*.3:(d.hr||Math.max(3.4,(d.ry||Math.max(4,(d.h-d.leg)*(d.hals?.26:.4)))*.72));
 const hx=d.plan==='op'?d.w/2-.5:d.plan==='lig'?hr+1:hr+(d.snabel?3:1);
 const hy=d.plan==='op'?hr+.5:d.plan==='lig'?d.h-d.h*.36-hr*.9:(d.hals?hr+1:Math.max(hr,(d.h-d.leg-(d.ry||Math.max(4,(d.h-d.leg)*.4))+1)-(d.ry||Math.max(4,(d.h-d.leg)*.4))*.45));
 OD.anker('a_'+id,{hue:[Math.round(hx+1),Math.round(hy-hr+1)],boble:[Math.round(hx+1),Math.max(0,Math.round(hy-hr))]})}

/* ---------- baggrunde til skærmene ---------- */
function sky(ctx,cx,cy,w,col){ell(ctx,cx,cy,w/2,3,col);ell(ctx,cx-w*.15,cy-2,w*.28,3,col);ell(ctx,cx+w*.18,cy-1,w*.22,2.5,col);R(ctx,cx-w/2,cy+1,w,2,col)}
function trae(ctx,bx,by,s,c1,c2){R(ctx,bx-1,by-s,3,s,'#7a5230');ell(ctx,bx,by-s-s*.5,s*.8,s*.7,c1);ell(ctx,bx-s*.25,by-s-s*.7,s*.4,s*.35,c2)}
ph('bg_title',draw(AW,AH,x=>{
 K.grad(x,0,120,['#f8b878','#fbd89a','#fdeec0','#d8f0f8']);
 ell(x,58,92,15,15,'#fff4c8');ell(x,58,92,11,11,'#fffbe6');sky(x,250,26,50,'#ffffff');sky(x,120,18,34,'#fff6e8');
 const r=rng(5);for(let i=0;i<9;i++)trae(x,10+i*38+r()*10,122,14+r()*10,'#5aa04a','#7ac05a');
 K.grad(x,120,60,['#8ac860','#6fb050','#5a9a44']);K.prik(x,7,160,['#a8e080','#4a8a3a'],122,180);
 /* sti op til porten */
 for(let j=0;j<60;j++){const w=40+j*1.6;R(x,160-w/2,120+j,w,1,j%7===0?'#d8c48a':'#e8d6a0')}
 /* hegn og port */
 for(let i=0;i<AW;i+=10){if(i>108&&i<212)continue;R(x,i+3,98,2,24,'#8a5a2a')}R(x,0,102,110,2,'#a8743a');R(x,212,102,108,2,'#a8743a');R(x,0,112,110,2,'#a8743a');R(x,212,112,108,2,'#a8743a');
 R(x,106,70,8,54,'#a8743a');R(x,206,70,8,54,'#a8743a');R(x,106,70,8,2,'#d8a468');R(x,206,70,8,2,'#d8a468');
 rr(x,100,62,120,16,5,'#8a5a2a');rr(x,103,64,114,11,4,'#d8a468');
}));
ph('bg_vaelg',draw(AW,AH,x=>{K.grad(x,0,110,['#bfe3f2','#e8f6e0']);sky(x,60,20,40,'#fff');sky(x,240,28,46,'#fff');
 for(let i=0;i<10;i++)trae(x,6+i*34,112,16+(i%3)*5,'#5aa04a','#7ac05a');K.grad(x,110,70,['#8ac860','#5a9a44']);R(x,0,144,AW,36,'#e8d6a0');R(x,0,144,AW,1,'#c8b078');K.prik(x,3,90,['#d8c48a','#f4e6b8'],146,180)}));
ph('bg_kort',draw(AW,AH,x=>{R(x,0,0,AW,AH,'#7ab85a');K.prik(x,9,300,['#8ac86a','#6aa84c'],0,180);
 const zone=(x0,x1,c,c2)=>{rr(x,x0,34,x1-x0,88,10,c2);rr(x,x0+2,36,x1-x0-4,84,8,c)};
 zone(12,116,'#9ad070','#5a9a44');zone(118,220,'#e0cc80','#b09a4a');zone(222,312,'#e4f2fa','#9ac4dc');
 const pts=[[38,98],[68,72],[100,96],[138,70],[170,98],[202,70],[238,96],[268,68],[298,94]];
 for(let i=0;i<8;i++){const[a,b]=pts[i],[c,d]=pts[i+1];for(let k=0;k<=20;k++){const px=a+(c-a)*k/20,py=b+(d-b)*k/20;R(x,px-2,py-1,4,3,'#f0e2b0')}}
 R(x,0,124,AW,56,'#5a9a44')}));
ph('bg_bog',draw(AW,AH,x=>{R(x,0,0,AW,AH,'#f0e4c4');for(let j=0;j<AH;j+=12)R(x,0,j,AW,1,'#e4d6b0');K.prik(x,4,120,['#e8dab8','#f8eed4'],0,180)}));
ph('bg_slut',draw(AW,AH,x=>{K.grad(x,0,120,['#2a2a5a','#5a4a8a','#c8688a','#f8a868']);const r=rng(8);for(let i=0;i<40;i++)R(x,r()*AW|0,r()*60|0,1,1,'#fff');
 ell(x,250,34,10,10,'#fff4c8');for(let i=0;i<9;i++)trae(x,10+i*38+r()*10,122,14+r()*10,'#2f5a3a','#3f7a4a');K.grad(x,120,60,['#4a7a44','#2f5a34'])}));

/* ---------- pladsholdertemaer ----------
   Samme id som banen. Verdenens fil (worlds/w1.js osv.) overskriver dem. */
const PAL=[
 {sky:['#bfe3f2','#e8f6e0'],far:['#4a9a4a','#6ab85a'],grass:['#7ac060','#62a84e'],path:'#e8d6a0',edge:'#c8b078',prik:['#8ad070','#559a44'],form:'bambus'},
 {sky:['#f6d48a','#fbeec2'],far:['#8a9a4a','#a8b05a'],grass:['#d0b860','#bca24e'],path:'#f0deb0',edge:'#c8a868',prik:['#e0cc78','#a89040'],form:'akacie'},
 {sky:['#a8d4f0','#e6f4fc'],far:['#cfe8f8','#ffffff'],grass:['#f2f8fc','#dcecf6'],path:'#bcd6e6',edge:'#8ab0c8',prik:['#ffffff','#c4dcea'],form:'isbjerg'}];
OD.pladsTema=(w,n)=>{const p=PAL[w];return{
 bg(x){K.grad(x,0,60,p.sky)},
 layers:[{speed:.3,w:320,h:44,y:6,make(x){const r=rng(w*10+n);
   for(let i=0;i<8;i++){const bx=i*40+r()*16;
    if(p.form==='bambus'){for(let k=0;k<3;k++){R(x,bx+k*5,6+r()*8,2,40,p.far[k%2]);R(x,bx+k*5-3,12+k*6,5,2,p.far[1])}}
    else if(p.form==='akacie'){R(x,bx+8,24,2,20,'#7a5230');ell(x,bx+9,22,13,4,p.far[i%2])}
    else{for(let j=0;j<24;j++)R(x,bx+12-j/2,20+j,j+2,1,j<6?p.far[1]:p.far[0])}}}}],
 ground:{make(x){K.grad(x,0,134,[p.grass[0],p.grass[1]]);K.prik(x,w*7+n,260,p.prik,0,134);
   for(const ly of[32,64,96]){R(x,0,ly-14,AW,18,p.path);R(x,0,ly-14,AW,1,p.edge);R(x,0,ly+3,AW,1,p.edge);K.prik(x,ly+n,40,[p.edge,'#ffffff'],ly-12,ly+2)}}}}};
[['asien',0],['savanne',1],['arktis',2]].forEach(([id,w])=>{for(let n=1;n<=3;n++)OD.theme(id+n,OD.pladsTema(w,n))});
})();
