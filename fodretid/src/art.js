/* ============================================================
   FODRETID I ZOO · art.js (Opus)
   Fælles grafik: dyrepassere med trillebør, foder, foderkasse,
   tænkeboble, hegn, checkpoint, quizkasse, poter, farer, fugle,
   ikoner og juleting. Alt tegnes i kode og registreres med OD.def
   under samme navn som pladsholderen (se KONTRAKT.md).
   Størrelser er det færdige canvas med omrids: draw(w-2, h-2, ..., omrids).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {R,rr,ell,line,draw,sp,rng,mod,INK,DARK,YEL,F}=OD;
const def=OD.def;
const px=(x,i,j,c)=>R(x,i,j,1,1,c);
/* tyk streg: firkanter langs en linje */
const tl=(x,x0,y0,x1,y1,w,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let k=0;k<=n;k++){const t=k/n;R(x,Math.round(x0+(x1-x0)*t),Math.round(y0+(y1-y0)*t),w,w,c)}};
OD.px=px;OD.tl=tl;

/* ============ DYREPASSERE ============
   Gangbillede 48x32 (tegnes 46x30): passeren x 0 til 18, trillebøren x 18 til 47.
   Ankre i det færdige billede: foder (34,20), klokke (22,12), toppen af hovedet (9,1).
   I tegnekoordinater (uden omrids) er det (33,19), (21,11) og (8,0).
   Ståbillede 20x32 (tegnes 18x30), toppen af hovedet (10,1). */
const PV=[
 /* 0 Alma: grøn kasket, rødbrun hestehale, grøn polo, kakibukser */
 {skin:'#f4cba2',skinD:'#d9a47c',hair:'#a8481e',hairD:'#6e2a10',hairL:'#d0703a',hat:'cap',hatC:'#2f8a48',hatD:'#1d6232',hatL:'#56b46a',
  shirt:'#3fa055',shirtD:'#2a7a3c',shirtL:'#6cc47a',pants:'#c0a26a',pantsD:'#8e7446',shoe:'#5a3a22',style:'pony'},
 /* 1 Oskar: sandfarvet safarihat, mørk hud, kort skæg, olivengrøn skjorte, mørke bukser */
 {skin:'#9a6038',skinD:'#74441f',hair:'#1e1410',hairD:'#0e0806',hairL:'#3a2a20',hat:'safari',hatC:'#dcc48c',hatD:'#a88e58',hatL:'#f2e2b4',
  shirt:'#6a8a34',shirtD:'#4e6a22',shirtL:'#90b050',pants:'#4e4a3a',pantsD:'#36322a',shoe:'#2e2018',style:'beard'},
 /* 2 Frida: lyse fletninger, rødt hårbånd, grønne overalls over gul trøje */
 {skin:'#f8d8bc',skinD:'#e0b090',hair:'#f0c84a',hairD:'#c09a28',hairL:'#fff0a0',hat:'band',hatC:'#e04a3a',hatD:'#a8302a',hatL:'#ff8a70',
  shirt:'#2f9a84',shirtD:'#1f7262',shirtL:'#5cc4ac',under:'#f4c43a',pants:'#2f9a84',pantsD:'#1f7262',shoe:'#7a3a22',style:'braids'},
 /* 3 Elias: sort krøllet hår, briller, grøn skjorte med orange halstørklæde, blå bukser */
 {skin:'#d8a070',skinD:'#b47c4e',hair:'#221a24',hairD:'#100a12',hairL:'#4a3c50',hat:'curls',hatC:'#221a24',hatD:'#100a12',hatL:'#4a3c50',
  shirt:'#3fa055',shirtD:'#2a7a3c',shirtL:'#6cc47a',scarf:'#f08a24',pants:'#3a5a9a',pantsD:'#284070',shoe:'#3a2a1e',style:'glasses'}];
OD.PASSER_FARVER=PV;
const MET='#8a909c',METD='#5a606c',METL='#c8ccd6';
const BAR='#3aa04e',BARD='#24783a',BARL='#7ad88a',BARDD='#185a2a';

/* hovedet set fra siden (mod højre). Hovedets top er y 0 */
function headSide(x,v,f){
 /* hår bag hovedet */
 if(v.style==='pony'){const sw=f%2?1:0;R(x,3,2,3,3,v.hair);R(x,2,4+sw,3,4,v.hair);R(x,1,6+sw,2,3,v.hairD);px(x,3,5+sw,v.hairL);px(x,4,2,v.hatD)}
 if(v.style==='braids'){const sw=f%2?1:0;R(x,4,5,2,3,v.hair);R(x,3,8,2,3,v.hair);px(x,4,9,v.hairD);R(x,3+sw,11,2,2,v.hair);R(x,3+sw,13,2,1,v.hatC)}
 ell(x,9.5,5,4,4.3,v.skin);R(x,6,6,2,3,v.skinD);
 R(x,8,9,3,2,v.skinD);
 /* hår */
 if(v.style==='curls'){ell(x,8,2,4.4,2.2,v.hair);for(const[i,j]of[[5,1],[7,0],[10,0],[12,1],[5,4],[12,2]])px(x,i,j,v.hairL);R(x,4,2,3,5,v.hair);px(x,5,6,v.hairD);px(x,4,5,v.hairL);px(x,13,2,v.hair)}
 else{ell(x,8,2.6,4.2,2.4,v.hair);R(x,4,3,3,4,v.hair);px(x,5,5,v.hairL);R(x,11,2,2,1,v.hair)}
 /* øre */
 R(x,7,4,2,3,v.skin);px(x,7,5,v.skinD);px(x,8,4,v.skinD);
 /* ansigt */
 R(x,13,5,1,2,v.skin);px(x,14,6,v.skin);px(x,14,6,v.skinD);
 px(x,12,4,'#ffffff');px(x,12,5,INK);px(x,11,4,INK);
 px(x,11,7,'#f09a88');R(x,12,8,2,1,'#a84a38');
 if(v.style==='beard'){R(x,9,8,4,1,v.hair);R(x,10,9,3,1,v.hair);px(x,13,7,v.hair)}
 if(v.style==='glasses'){R(x,11,4,3,2,'#d8f0ff');px(x,12,5,INK);R(x,11,3,3,1,'#3a3040');px(x,10,4,'#3a3040');px(x,9,4,'#3a3040')}
 /* hovedbeklædning */
 if(v.hat==='cap'){ell(x,9,2,4.6,2.4,v.hatC);R(x,5,2,9,2,v.hatC);R(x,12,3,5,1,v.hatD);R(x,13,3,4,1,v.hatC);R(x,7,0,3,1,v.hatL);px(x,9,1,v.hatL);R(x,5,3,8,1,v.hatD);px(x,9,0,YEL)}
 if(v.hat==='safari'){R(x,2,3,15,1,v.hatD);R(x,3,3,13,1,v.hatC);R(x,5,0,9,3,v.hatC);R(x,5,2,9,1,'#7a5a30');R(x,6,0,5,1,v.hatL);px(x,4,2,v.hatC);px(x,14,2,v.hatC)}
 if(v.hat==='band'){ell(x,8.5,2.5,4.6,2.6,v.hair);R(x,5,1,8,1,v.hairL);R(x,5,3,9,1,v.hatC);px(x,13,3,v.hatL);R(x,4,3,2,3,v.hair);R(x,11,4,2,1,v.hair)}
}
/* et ben fra hoften til foden. lift løfter foden */
function leg(x,hx,fx,lift,col,shoe){const y1=27-lift;for(let j=19;j<=y1;j++){const k=(j-19)/Math.max(1,y1-19);R(x,Math.round(hx+(fx-hx)*k),j,3,1,col)}R(x,fx,y1+1,4,2,shoe);px(x,fx+3,y1+1,shoe)}
function keeperWalk(v,f){return draw(46,30,x=>{
 /* trillebørens bagerste håndtag */
 line(x,17,13,24,18,METD);
 /* ben: fjerne ben først (mørkere) */
 const L=[[12,3,0,0],[9,7,0,1],[3,12,0,0],[7,9,1,0]][f];
 leg(x,8,L[1],L[3],v.pantsD,'#2a1c12');
 /* krop */
 const sh=v.under?v.under:v.shirt;
 rr(x,5,10,8,10,2,sh);R(x,5,11,2,8,v.under?'#d8a422':v.shirtD);R(x,11,11,1,6,v.under?'#ffe070':v.shirtL);
 if(v.style==='braids'){R(x,6,13,7,7,v.shirt);R(x,6,13,2,7,v.shirtD);R(x,7,12,1,2,v.shirt);R(x,11,12,1,2,v.shirt);px(x,11,14,YEL)}
 else{R(x,8,10,3,1,v.shirtL);px(x,11,13,YEL);px(x,10,13,'#f8e8a0');}
 if(v.scarf){R(x,7,10,5,2,v.scarf);px(x,6,11,v.scarf);px(x,6,12,'#c8641a')}
 R(x,5,18,8,1,'#4a3020');px(x,10,18,'#e8c04a');
 /* nære ben */
 leg(x,8,L[0],L[2],v.pants,v.shoe);
 headSide(x,v,f);
 /* arm frem til håndtaget */
 R(x,9,11,3,3,v.under?v.under:v.shirt);px(x,9,11,v.under?'#ffe070':v.shirtL);
 R(x,11,13,5,2,v.skin);R(x,11,14,4,1,v.skinD);R(x,15,12,2,3,v.skin);px(x,16,12,v.skinD);
 /* trillebøren: håndtag, klokkeholder, kasse, støtteben og hjul */
 line(x,16,15,23,19,MET);line(x,17,15,24,19,METL);line(x,23,20,39,25,METD);line(x,23,19,39,24,MET);
 R(x,21,15,1,3,METD);px(x,21,14,MET);
 for(let j=0;j<8;j++){const y=16+j,l=Math.round(21+j*.7),r=Math.round(44-j*.55);R(x,l,y,r-l+1,1,j===0?BARL:j<3?BAR:j<6?BARD:BARDD)}
 R(x,22,16,22,1,BARL);R(x,21,17,1,1,BARD);for(const i of[25,31,37])px(x,i,19,BARDD);for(const i of[25,31,37])px(x,i,18,BARL);
 R(x,26,22,13,1,BARD);
 R(x,25,23,2,5,METD);R(x,24,28,4,1,'#3a3e48');px(x,25,23,MET);
 const wx=40,wy=25.5;ell(x,wx,wy,4.1,4.1,'#2a2c34');ell(x,wx,wy,2.6,2.6,'#6a6f7c');
 const an=f*Math.PI/4;for(const d of[0,Math.PI/2]){const ca=Math.cos(an+d),sa=Math.sin(an+d);px(x,Math.round(wx+ca*2),Math.round(wy+sa*2),'#c8ccd6');px(x,Math.round(wx-ca*2),Math.round(wy-sa*2),'#c8ccd6')}
 R(x,39,24,2,2,'#e8ecf4');R(x,37,22,2,1,'#4a4e58');
},INK)}
function keeperStand(v,f){return draw(18,30,x=>{
 const wave=f===1;
 /* hår bag */
 if(v.style==='pony'){R(x,4,4,2,5,v.hair);R(x,12,4,2,5,v.hair);px(x,4,8,v.hairD);px(x,13,8,v.hairD)}
 if(v.style==='braids'){R(x,3,5,2,8,v.hair);R(x,13,5,2,8,v.hair);for(const j of[6,8,10]){px(x,3,j,v.hairD);px(x,14,j,v.hairD)}R(x,3,13,2,1,v.hatC);R(x,13,13,2,1,v.hatC)}
 /* ben og sko */
 R(x,5,20,3,8,v.pantsD);R(x,10,20,3,8,v.pants);R(x,6,20,1,8,v.pants);R(x,4,28,4,2,v.shoe);R(x,10,28,4,2,v.shoe);px(x,4,28,'#2a1c12');
 /* krop */
 const sh=v.under||v.shirt;
 rr(x,4,10,10,10,2,sh);R(x,4,11,1,8,v.under?'#d8a422':v.shirtD);R(x,13,11,1,8,v.under?'#d8a422':v.shirtD);
 if(v.style==='braids'){R(x,5,13,8,7,v.shirt);R(x,6,11,1,2,v.shirt);R(x,11,11,1,2,v.shirt);px(x,6,13,YEL);px(x,11,13,YEL);R(x,7,15,4,2,v.shirtD)}
 else{R(x,7,10,4,1,v.shirtL);px(x,8,11,v.shirtL);px(x,9,11,v.shirtL);R(x,10,13,2,2,YEL);px(x,10,13,'#fff0a0')}
 if(v.scarf){R(x,6,10,6,2,v.scarf);R(x,8,12,2,2,v.scarf);px(x,9,13,'#c8641a')}
 R(x,4,19,10,1,'#4a3020');px(x,9,19,'#e8c04a');
 /* arme */
 R(x,2,11,2,4,sh);R(x,2,15,2,3,v.skin);px(x,2,17,v.skinD);
 if(wave){R(x,14,8,2,4,sh);R(x,15,3,2,5,v.skin);R(x,14,1,4,3,v.skin);px(x,14,1,v.skinD);px(x,16,1,v.skinD)}
 else{R(x,14,11,2,4,sh);R(x,14,15,2,3,v.skin);px(x,15,17,v.skinD)}
 /* hoved */
 R(x,8,9,3,1,v.skinD);
 ell(x,9,5,4.2,4.4,v.skin);
 R(x,4,4,1,3,v.skin);R(x,14,4,1,3,v.skin);px(x,4,5,v.skinD);px(x,14,5,v.skinD);
 if(v.style==='curls'){ell(x,9,1.8,5,2.2,v.hair);for(const[i,j]of[[5,1],[8,0],[11,0],[13,2],[6,3],[12,3]])px(x,i,j,v.hairL);R(x,4,2,1,3,v.hair);R(x,14,2,1,3,v.hair)}
 else{ell(x,9,2.6,4.6,2.4,v.hair);R(x,5,3,2,1,v.hair);R(x,12,3,2,1,v.hair);px(x,8,1,v.hairL)}
 /* ansigt */
 px(x,7,5,INK);px(x,7,4,'#ffffff');px(x,11,5,INK);px(x,11,4,'#ffffff');
 px(x,6,7,'#f09a88');px(x,12,7,'#f09a88');px(x,7,7,'#a84a38');R(x,8,8,3,1,'#a84a38');px(x,11,7,'#a84a38');
 if(v.style==='beard'){R(x,5,6,1,3,v.hair);R(x,13,6,1,3,v.hair);R(x,6,8,7,1,v.hair);R(x,7,9,5,1,v.hair);R(x,8,8,3,1,'#c86a58');px(x,7,7,'#c86a58');px(x,11,7,'#c86a58')}
 if(v.style==='glasses'){R(x,6,4,3,2,'#d8f0ff');R(x,10,4,3,2,'#d8f0ff');px(x,7,5,INK);px(x,11,5,INK);R(x,6,3,3,1,'#3a3040');R(x,10,3,3,1,'#3a3040');px(x,9,4,'#3a3040')}
 if(v.style==='braids'){for(const[i,j]of[[6,6],[12,6]])px(x,i,j,'#e0a080')}
 if(v.hat==='cap'){ell(x,9,1.8,5,2,v.hatC);R(x,4,2,11,2,v.hatC);R(x,4,3,11,1,v.hatD);R(x,7,0,4,1,v.hatL);px(x,9,1,YEL)}
 if(v.hat==='safari'){R(x,1,3,16,1,v.hatD);R(x,2,3,14,1,v.hatC);R(x,4,0,10,3,v.hatC);R(x,4,2,10,1,'#7a5a30');R(x,6,0,5,1,v.hatL)}
 if(v.hat==='band'){R(x,5,2,8,1,v.hatC);px(x,4,3,v.hatC);px(x,13,3,v.hatC);px(x,12,2,v.hatL);R(x,7,1,3,1,v.hairL)}
},INK)}
for(let i=0;i<4;i++){for(let f=0;f<4;f++)def('p'+i+'_gaa'+f,keeperWalk(PV[i],f));for(let f=0;f<2;f++)def('p'+i+'_staa'+f,keeperStand(PV[i],f))}

/* ============ FODER ============
   Højst 16x14 med omrids. Skal kunne kendes i 1x. */
/* bambus: tre grønne stængler med led og blade */
def('f_bambus',draw(12,12,x=>{
 const st=[[2,'#4aa040','#2f7a2a','#8ad86a'],[5,'#62b84a','#3a8a30','#a0e07a'],[8,'#4aa040','#2f7a2a','#8ad86a']];
 st.forEach(([bx,c,d,l],k)=>{const top=k===1?0:2;R(x,bx,top,2,12-top,c);px(x,bx,top,l);R(x,bx+1,top,1,12-top,d);for(const j of[4+k%2,8+k%2])R(x,bx-0,j,2,1,'#2a5a20')});
 /* blade */
 R(x,0,1,2,1,'#6ac850');px(x,1,2,'#4aa040');R(x,10,3,2,1,'#6ac850');px(x,10,4,'#4aa040');R(x,7,0,3,1,'#8ad86a');px(x,9,1,'#4aa040');R(x,3,6,1,1,'#8ad86a')},'#1a3a14'));
/* kød: et stykke kød på en knogle, ingen bøf */
def('f_koed',draw(14,10,x=>{
 R(x,0,3,3,4,'#f4ecd6');R(x,0,2,2,2,'#f4ecd6');R(x,0,6,2,2,'#f4ecd6');px(x,0,3,'#c8bca0');px(x,1,7,'#c8bca0');R(x,2,4,3,2,'#e8dcc0');
 ell(x,8.5,5,5,4.3,'#c8402e');ell(x,8,4.2,4,3.2,'#e05a44');R(x,6,2,4,1,'#f08a74');px(x,5,3,'#f08a74');
 line(x,6,7,10,4,'#f4c0b0');px(x,11,6,'#f4c0b0');R(x,9,8,3,1,'#9a2a1e');px(x,13,5,'#9a2a1e')},'#4a1410'));
/* hø: et bundt gult hø med snor om */
def('f_hoe',draw(14,11,x=>{
 ell(x,7,6.5,6.6,4.2,'#d8b440');ell(x,7,5,5.6,3.6,'#ecd060');
 for(const[i,j,h]of[[2,3,5],[4,1,6],[6,2,6],[8,1,7],[10,2,6],[12,4,4],[3,6,3],[9,7,3]])R(x,i,j,1,h,'#b8922a');
 for(const[i,j]of[[5,1],[7,0],[9,0],[3,2],[11,2],[6,4],[10,5]])px(x,i,j,'#fff0a0');
 R(x,0,9,2,1,'#ecd060');R(x,12,9,2,1,'#ecd060');px(x,1,4,'#ecd060');px(x,13,5,'#d8b440');
 R(x,6,2,2,9,'#c8502e');px(x,6,2,'#e8805a');px(x,7,10,'#8a2a1a')},'#5a4410'));
/* blade: en gren med blade */
def('f_blade',draw(14,12,x=>{
 line(x,1,11,12,1,'#7a4e2a');line(x,2,11,12,2,'#9a6a3a');line(x,5,8,4,4,'#7a4e2a');line(x,9,4,12,6,'#7a4e2a');
 const lf=(cx,cy,c,l)=>{ell(x,cx,cy,2.2,1.6,c);px(x,Math.round(cx-1),Math.round(cy-1),l)};
 lf(3,3,'#4aa040','#8ad86a');lf(6,2,'#3a9a3a','#7ad06a');lf(9,1,'#52b04a','#9ae07a');lf(12,4,'#3a9a3a','#7ad06a');lf(11,8,'#52b04a','#9ae07a');lf(2,7,'#3a9a3a','#7ad06a');lf(7,6,'#52b04a','#9ae07a');lf(13,1,'#4aa040','#8ad86a')},'#163414'));
/* grøntsager: et salathoved og en gulerod */
def('f_groent',draw(14,12,x=>{
 /* gulerod bagved */
 for(let j=0;j<9;j++){const w=Math.max(1,3-Math.floor(j/3));R(x,10-Math.round(j*.2),3+j,w,1,'#f08a24')}px(x,10,4,'#ffc070');px(x,10,7,'#c0601a');
 R(x,10,0,1,3,'#3aa04a');R(x,11,1,1,2,'#5ac05a');px(x,9,1,'#5ac05a');px(x,12,0,'#3aa04a');
 /* salathoved */
 ell(x,5,7.5,5,4.2,'#5aa83a');ell(x,5,7,3.8,3.2,'#8ad050');ell(x,4.5,6.5,2,1.8,'#c0ec80');
 line(x,5,4,5,11,'#e0f4b0');px(x,3,9,'#e0f4b0');px(x,7,9,'#e0f4b0');R(x,1,9,2,2,'#3a8a2a');R(x,8,10,2,1,'#3a8a2a')},'#1c3a10'));
/* insekter: en grøn græshoppe */
def('f_insekter',draw(14,10,x=>{
 line(x,2,3,0,0,'#3a6a1a');line(x,3,3,4,0,'#3a6a1a');
 /* stort bagben */
 line(x,7,5,11,1,'#5aa02a');line(x,8,5,12,1,'#5aa02a');line(x,12,1,13,8,'#3a7a1a');R(x,9,2,2,1,'#8ad04a');
 ell(x,7.5,6,5.2,2.4,'#6ab83a');ell(x,8,5.2,4,1.4,'#9ad85a');R(x,6,7,6,1,'#4a8a24');
 ell(x,2.6,5,2.2,2.2,'#5aa830');px(x,2,4,'#101010');px(x,1,4,'#ffffff');px(x,0,6,'#3a7a1a');
 line(x,4,7,3,9,'#3a6a1a');line(x,7,7,7,9,'#3a6a1a');line(x,10,7,11,9,'#3a6a1a')},'#1a3008'));
/* små fisk i en spand (pingvinen). Id'et hedder sild af hensyn til levels.js */
def('f_sild',draw(14,12,x=>{
 /* tre små fisk, der stikker op af en rød spand */
 const fish=(bx,tilt)=>{for(let j=0;j<7;j++){const w=j<1?1:j<5?3:1;R(x,bx-(w>>1)+Math.round(tilt*j*.2),j,w,1,j<2?'#3a6a98':'#b8d4ec')}
  px(x,bx+Math.round(tilt),2,'#101820');px(x,bx-1+Math.round(tilt),3,'#e8f4fc');R(x,bx-1,7,3,1,'#5a7a98')};
 fish(3,-1);fish(10,1);fish(6.5,0);
 for(let j=0;j<5;j++){const l=1+Math.round(j*.3),r=12-Math.round(j*.3);R(x,l,7+j,r-l+1,1,j===0?'#ff8a70':j<3?'#e0402e':'#b02a1e')}
 R(x,1,7,12,1,'#ffb8a0');px(x,3,9,'#ff8a70');px(x,3,10,'#ff8a70')},'#2a0e0a'));
/* sild: én stor fisk (sælen). Id'et hedder fisk af hensyn til levels.js */
def('f_fisk',draw(14,10,x=>{
 ell(x,6.5,5,6,3.4,'#a8c4dc');ell(x,6.5,3.6,5.6,1.8,'#3a6a98');ell(x,6.5,6.6,4.6,1.6,'#eef6fc');
 for(let i=3;i<11;i+=2)px(x,i,5,'#c8e0f4');R(x,4,5,7,1,'#d0e4f4');
 for(let j=0;j<10;j++){const h=Math.abs(j-4.5);if(h<4.6)R(x,12,j,2,1,h<1.5?'#7a9ab8':'#5a7a98')}
 R(x,11,3,1,5,'#7a9ab8');px(x,2,4,'#ffffff');px(x,2,5,'#101820');px(x,0,6,'#5a7a98');R(x,4,4,1,3,'#7a9ab8')},'#14283a'));
/* frugt: æble og banan (bruges kun i quizzen) */
def('f_frugt',draw(14,11,x=>{
 for(let i=0;i<9;i++){const y=7-Math.round(Math.sin(i/8*3.1)*4);R(x,5+i,y,1,3,'#f4d020');px(x,5+i,y,'#fff080');px(x,5+i,y+2,'#c8a010')}R(x,13,3,1,2,'#6a4a1a');px(x,5,8,'#6a4a1a');
 ell(x,4,6.5,3.8,3.8,'#e03a2e');ell(x,3.5,5.5,2,1.6,'#ff7a6a');px(x,2,5,'#ffd0c8');R(x,4,1,1,2,'#5a3a1a');R(x,5,1,2,1,'#52b04a');px(x,6,0,'#52b04a')},'#4a1a08'));
/* græs: en tot græs */
def('f_graes',draw(12,11,x=>{
 const r=rng(5);for(let i=0;i<12;i++){const h=4+((i*7)%7),c=i%3===0?'#3a9a3a':i%3===1?'#5ac04a':'#7ad05a';const lean=i<6?-1:1;for(let j=0;j<h;j++)px(x,Math.max(0,Math.min(11,i+(j>h-3?lean:0))),10-j,c)}
 R(x,1,9,10,2,'#2f7a2a');for(let i=0;i<4;i++)px(x,2+i*3,3+(r()*3|0),'#a8ec80')},'#163414'));
/* banan alene til quizzen */
def('q_banan',draw(16,12,x=>{for(let i=0;i<13;i++){const y=7-Math.round(Math.sin(i/12*3.1)*5);R(x,1+i,y,1,4,'#f4d020');px(x,1+i,y,'#fff6a0');px(x,1+i,y+3,'#c8a010')}R(x,14,1,2,3,'#6a4a1a');px(x,1,8,'#4a3010');px(x,1,9,'#4a3010')},'#4a3808'));

/* ============ TING I BANEN ============ */
/* foderkasse: åben trækasse med en grøn pote på forsiden */
def('kasse',draw(22,10,x=>{
 R(x,0,0,22,10,'#b8803e');R(x,0,0,22,1,'#e0aa66');R(x,0,1,22,1,'#5a3818');
 R(x,0,2,22,3,'#c8904a');R(x,0,5,22,1,'#8a5a2a');R(x,0,6,22,3,'#b8803e');R(x,0,9,22,1,'#7a4a20');
 R(x,0,0,2,10,'#9a6830');R(x,20,0,2,10,'#9a6830');px(x,0,0,'#e0aa66');px(x,20,0,'#e0aa66');
 for(const[i,j]of[[1,3],[20,3],[1,7],[20,7]])px(x,i,j,'#4a3018');
 for(let i=4;i<18;i+=5)px(x,i,3,'#d8a060');
 /* pote */
 ell(x,11,7,1.8,1.4,'#3aa04e');px(x,9,5,'#3aa04e');px(x,11,4,'#3aa04e');px(x,13,5,'#3aa04e')},'#3a2008'));
/* tænkeboble: lys sky med to små bobler ned mod venstre */
def('boble',draw(22,20,x=>{
 const W='#ffffff',S='#dfe8f6';
 rr(x,2,1,19,15,6,W);ell(x,5,4,3.6,3.2,W);ell(x,11,2.4,4.6,2.4,W);ell(x,17,3.6,3.8,3,W);ell(x,4,12,3.4,3,W);ell(x,18,12,3.2,3,W);ell(x,11,14,5,2,W);
 R(x,4,15,15,1,S);R(x,7,16,8,1,S);px(x,20,13,S);px(x,1,12,S);R(x,6,1,4,1,'#f6faff');
 ell(x,3,17,1.8,1.6,W);px(x,3,18,S);R(x,0,19,2,1,W)},'#3a4466'));
/* hegn: træhegn bag dyret. Temaer kan have deres eget */
OD.mkHegn=(post,postD,rail,railD,top,deco)=>draw(54,10,x=>{
 R(x,0,2,54,2,rail);R(x,0,2,54,1,top||'#e0b070');R(x,0,6,54,2,rail);R(x,0,7,54,1,railD);
 for(let i=1;i<54;i+=13){R(x,i,0,3,10,post);R(x,i,0,3,1,top||'#e0b070');R(x,i+2,1,1,9,postD);px(x,i,3,railD);px(x,i,7,railD)}
 if(deco)deco(x)},'#3a2008');
def('hegn',OD.mkHegn('#a8743a','#7a4e22','#b8844a','#7a4e22','#e0b070'));
/* checkpoint: pæl med flag nede og flag oppe */
def('skilt',draw(12,24,x=>{
 R(x,1,0,3,24,'#a8743a');R(x,1,0,1,24,'#d0a060');R(x,3,0,1,24,'#7a4e22');R(x,0,22,5,2,'#6a5030');ell(x,2.5,0.5,1.6,1.2,'#e8c04a');
 R(x,4,15,7,5,'#8a94b0');R(x,4,15,7,1,'#b0bad0');R(x,10,16,1,3,'#8a94b0');px(x,10,15,'#6a7490');R(x,4,19,6,1,'#6a7490');
 ell(x,7,17.5,1.2,1,'#b0bad0')},INK));
def('skilt_ok',draw(12,24,x=>{
 R(x,1,0,3,24,'#a8743a');R(x,1,0,1,24,'#d0a060');R(x,3,0,1,24,'#7a4e22');R(x,0,22,5,2,'#6a5030');ell(x,2.5,0.5,1.6,1.2,'#ffe060');
 R(x,4,2,8,6,'#3ab04e');R(x,4,2,8,1,'#7ae08a');R(x,4,7,8,1,'#24783a');px(x,11,2,'#24783a');px(x,11,7,'#24783a');
 /* hvid pote på flaget */
 ell(x,8,5.5,1.4,1,'#ffffff');px(x,6,3,'#ffffff');px(x,8,3,'#ffffff');px(x,10,3,'#ffffff')},INK));
/* quizkasse med spørgsmålstegn */
def('quiz',draw(14,14,x=>{
 rr(x,0,0,14,14,3,'#c88a18');rr(x,1,1,12,12,2,'#ffcf3b');R(x,2,1,10,1,'#fff0a0');R(x,1,2,1,9,'#ffe07a');R(x,2,12,10,1,'#b07a10');R(x,12,2,1,10,'#d89a20');
 F['?'].rows.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#'){px(x,4+i,3+j,'#1a2048');px(x,5+i,4+j,'#c88a18')}});
 px(x,2,2,'#ffffff')},'#3a2a08'));
/* gyldent poteaftryk */
def('pote',draw(7,7,x=>{
 ell(x,3.5,4.8,2.6,2,'#f5c518');R(x,2,4,3,1,'#fff0a0');
 R(x,0,2,2,2,'#f5c518');R(x,2,0,1,2,'#f5c518');R(x,4,0,1,2,'#f5c518');R(x,5,2,2,2,'#f5c518');
 px(x,0,2,'#fff0a0');px(x,2,0,'#fff0a0');px(x,4,0,'#fff0a0');px(x,5,2,'#fff0a0');px(x,3,6,'#c89418');px(x,4,6,'#c89418')},'#6a4a08'));
/* flade farer */
def('pyt',draw(22,6,x=>{ell(x,11,3,10.8,2.9,'#3a88cc');ell(x,11,2.6,9,2,'#5aa8e8');R(x,5,1,5,1,'#c8ecff');R(x,13,4,4,1,'#a8d8f8');px(x,4,2,'#ffffff');px(x,16,1,'#a8d8f8');R(x,1,3,2,1,'#2a6aa8')},'#163a5a'));
def('mudder',draw(22,6,x=>{ell(x,11,3,10.8,2.9,'#6a4628');ell(x,11,2.6,9,2,'#8a5e36');R(x,5,1,4,1,'#b8885a');R(x,14,3,3,1,'#a87848');px(x,8,3,'#5a3a1e');px(x,16,2,'#5a3a1e');ell(x,4,4,1.6,1,'#5a3a1e');px(x,18,4,'#c89a6a')},'#2e1a0a'));
def('isplet',draw(22,6,x=>{ell(x,11,3,10.8,2.9,'#7ac8ee');ell(x,11,2.6,9,2,'#b0e4fa');R(x,4,1,6,1,'#ffffff');R(x,13,3,5,1,'#ffffff');px(x,3,2,'#ffffff');line(x,7,4,10,2,'#5aaad8');line(x,14,1,16,3,'#5aaad8');px(x,18,3,'#e8f8ff')},'#2a6a98'));

/* fugle, der går eller flyver mod VENSTRE */
/* gråand: grønt hoved, hvid ring, brunt bryst, orange fødder */
function and(f){return draw(14,11,x=>{const fly=f===2,st=f===1?1:0;
 if(!fly){R(x,6-st,9,1,2,'#f08a24');R(x,9+st,9,1,2,'#f08a24');px(x,5-st,10,'#f08a24');px(x,8+st,10,'#f08a24')}
 ell(x,8.5,6,5,3,'#a8a49a');ell(x,8.5,7.4,4.2,1.6,'#c8c4b8');ell(x,5.5,6.6,2.4,2.2,'#8a4a2a');
 R(x,12,4,2,3,'#3a3a40');px(x,13,3,'#ffffff');px(x,13,4,'#2a3a8a');
 if(fly){for(let i=0;i<5;i++)R(x,7+i,1-Math.min(1,i>>1)+0,2,3-(i>>2),'#8a867c');R(x,8,0,4,1,'#c8c4b8');px(x,10,2,'#3a5ad8')}
 else{R(x,8,5,4,2,'#8a867c');px(x,11,5,'#3a5ad8');px(x,10,5,'#ffffff')}
 ell(x,3,3,2.4,2.3,'#2a7a4a');px(x,3,2,'#4aaa6a');R(x,2,5,3,1,'#ffffff');
 R(x,0,3,2,1,'#f4c020');px(x,0,4,'#d8a010');px(x,2,2,'#101010')},INK)}
def('and',and(0));def('and_b',and(1));def('and_flyv',and(2));
/* perlehøne: blågrå med hvide prikker, blåt ansigt, rød hagelap og en lille hjelm */
function perle(f){return draw(14,11,x=>{const fly=f===2,st=f===1?1:0;
 if(!fly){R(x,6-st,9,1,2,'#8a8a90');R(x,9+st,9,1,2,'#8a8a90');px(x,5-st,10,'#8a8a90');px(x,8+st,10,'#8a8a90')}
 ell(x,8.5,5.8,5.2,3.6,'#3a4258');ell(x,8.5,5,4,2.2,'#4a5470');
 for(const[i,j]of[[6,4],[8,3],[10,4],[12,5],[7,6],[9,7],[11,7],[13,6],[5,6],[8,5],[11,5]])px(x,i,j,'#e8ecf8');
 if(fly){R(x,7,0,6,2,'#4a5470');for(const i of[8,10,12])px(x,i,0,'#e8ecf8')}
 R(x,2,3,2,4,'#3a4258');ell(x,2.5,2.5,2,1.8,'#4a8ad8');px(x,2,1,'#c8a060');px(x,2,0,'#e0b870');
 px(x,1,2,'#101010');R(x,0,3,1,1,'#e8c070');R(x,1,4,2,2,'#e03a3a');px(x,3,3,'#ffffff')},INK)}
def('perlehoene',perle(0));def('perlehoene_b',perle(1));def('perlehoene_flyv',perle(2));
/* måge: hvid med grå vinger og gult næb, flyver mod venstre */
function maage(f){return draw(18,10,x=>{
 ell(x,9,6,5.4,2.2,'#ffffff');ell(x,9,7,4.4,1.2,'#e8ecf4');ell(x,3.5,5,2.2,2,'#ffffff');R(x,0,5,2,1,'#f4c020');px(x,1,6,'#e04a2a');px(x,3,4,'#101820');
 R(x,14,5,4,2,'#e8ecf4');px(x,17,5,'#3a3a44');
 const up=f===0?-1:f===1?1:-2;
 if(up<0){for(let i=0;i<7;i++){const yy=5-Math.min(-up*2+1,Math.round(i*.8*-up));R(x,7+i,yy,2,2,'#a8b0c4');px(x,7+i,yy,'#c8d0e0')}R(x,12,0,2,2,'#3a3a44')}
 else{for(let i=0;i<7;i++){const yy=6+Math.min(3,Math.round(i*.6));R(x,7+i,yy,2,2,'#a8b0c4')}R(x,12,9,2,1,'#3a3a44')}},'#3a4460')}
def('maage',maage(0));def('maage_b',maage(1));def('maage_flyv',maage(2));

/* ============ IKONER OG SMÅTING ============ */
def('heart',sp(['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrd.','..rrd..','...d...'],{r:'#e8283c',w:'#ff9aa8',d:'#b81a2c'},'#3a0a14'));
def('heartOff',sp(['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#5a2a44'},'#2a1026'));
def('star',sp(['....y....','....w....','...ywy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyoyy..','.yyo.oyy.','.o.....o.'],{y:YEL,w:'#fff6c0',o:'#e0a010'},'#5a3c08'));
def('starOff',sp(['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],{y:'#3a4266'},'#1a2040'));
def('hand',sp(['....kk......','...kwwk.....','...kwwk.....','...kwwkkk...','...kwwkwwkk.','.kkkwwkwwkwk','kwwkwwwwwkwk','kwwwwwwwwwwk','.kwwwwwwwgwk','..kwwwwwwgk.','...kwwwwwgk.','....kwwwwk..','....kkkkkk..'],{k:'#1a1a2e',w:'#ffffff',g:'#c8d0e8'}));
def('klokke',draw(5,6,x=>{px(x,2,0,'#c89418');R(x,1,1,3,3,YEL);R(x,0,4,5,1,'#e0b020');px(x,2,5,'#8a6a10');R(x,1,1,1,2,'#fff0a0');px(x,3,3,'#c89418')},'#3a2a08'));
def('klokkeIkon',draw(9,10,x=>{px(x,4,0,'#c89418');rr(x,2,1,5,6,2,YEL);R(x,1,6,7,2,YEL);R(x,0,7,9,1,'#e0b020');R(x,4,8,1,2,'#8a6a10');R(x,3,2,1,3,'#fff0a0');px(x,6,5,'#d8a018');R(x,1,7,1,1,'#fff0a0')},'#3a2a08'));
def('skaal',draw(10,7,x=>{
 ell(x,3,2,2,1.6,'#e0a030');ell(x,6,1.6,2.2,1.6,'#52b04a');px(x,5,0,'#8ad86a');ell(x,7.5,2.4,1.6,1.2,'#c8402e');
 R(x,0,3,10,1,'#e8ecf4');R(x,0,4,10,1,'#c0c8d8');R(x,1,5,8,1,'#98a2b8');R(x,2,6,6,1,'#7a8298');px(x,1,3,'#ffffff')},'#2a3040'));
def('trillebor',draw(14,10,x=>{
 line(x,0,1,4,4,MET);R(x,0,1,2,1,METL);
 for(let j=0;j<5;j++){const l=3+Math.round(j*.6),r=13-Math.round(j*.5);R(x,l,1+j,r-l+1,1,j===0?BARL:j<3?BAR:BARD)}
 R(x,5,6,1,3,METD);ell(x,11,7.5,2.1,2.1,'#2a2c34');px(x,11,7,'#c8ccd6')},'#16261a'));
def('bogIkon',draw(10,10,x=>{
 rr(x,0,0,10,10,1,'#c84a3a');R(x,1,1,8,8,'#f6ecd2');R(x,1,1,8,1,'#fffaf0');R(x,4,0,2,10,'#8a2a20');R(x,4,0,1,10,'#a8382a');
 ell(x,7.4,5.6,1.2,1,'#e0a030');px(x,6,3,'#e0a030');px(x,7,3,'#e0a030');px(x,8,4,'#e0a030');
 R(x,1,3,2,1,'#b0a080');R(x,1,5,2,1,'#b0a080');R(x,1,7,2,1,'#b0a080')},'#3a100a'));
/* verdensikoner */
def('w_asien',draw(14,14,x=>{
 R(x,0,0,14,14,'#bfe6f4');R(x,0,10,14,4,'#5ab04a');
 /* rødt tag */
 R(x,4,4,8,1,'#c8302a');R(x,3,5,10,1,'#e04a3a');px(x,2,4,'#e04a3a');px(x,13,4,'#e04a3a');R(x,5,6,6,4,'#f0d8a8');R(x,7,7,2,3,'#7a3a1a');R(x,6,3,4,1,'#a8281e');
 /* bambus */
 R(x,1,1,1,12,'#4aa040');R(x,2,3,1,10,'#3a8a30');px(x,1,4,'#2a5a20');px(x,1,8,'#2a5a20');R(x,2,0,2,1,'#6ac850');R(x,12,6,1,7,'#4aa040');px(x,12,9,'#2a5a20');R(x,11,5,2,1,'#6ac850')},DARK));
def('w_savanne',draw(14,14,x=>{
 R(x,0,0,14,14,'#fbe4a0');ell(x,10.5,3.5,2.4,2.4,'#ffb830');R(x,0,10,14,4,'#d8b050');px(x,2,11,'#b89030');px(x,8,12,'#b89030');
 R(x,5,5,2,6,'#7a4e2a');px(x,4,6,'#7a4e2a');px(x,7,6,'#7a4e2a');ell(x,5.5,4,5.2,1.8,'#6aa040');R(x,1,4,10,1,'#4a8a30');R(x,2,3,8,1,'#8ac050')},DARK));
def('w_arktis',draw(14,14,x=>{
 R(x,0,0,14,14,'#d8f0fc');
 for(let j=0;j<8;j++){const w=2+j*1.3|0;R(x,Math.round(6-w/2),2+j,w,1,j<3?'#ffffff':'#c8e6f6');px(x,Math.round(6+w/2)-1,2+j,'#9acce8')}
 R(x,0,9,14,5,'#2a7ac8');for(let i=0;i<14;i+=3)R(x,i,9,2,1,'#8ad0f8');R(x,2,12,3,1,'#5aaae8');R(x,9,11,3,1,'#5aaae8')},DARK));
/* nissehue: kvasten hænger bagud mod venstre */
def('xmasHat',draw(13,10,x=>{
 for(let j=0;j<7;j++){const w=3+j;R(x,Math.max(3,10-w),1+j,w+(j>2?1:0),1,j<2?'#e83a3a':'#d82a2a')}
 R(x,3,1,4,2,'#d82a2a');R(x,2,2,2,2,'#b81e1e');px(x,8,3,'#ff6a5a');px(x,7,4,'#ff6a5a');
 ell(x,1.5,2.5,1.6,1.6,'#ffffff');px(x,1,3,'#d8dce8');
 R(x,0,7,13,3,'#ffffff');R(x,0,9,13,1,'#d8dce8');px(x,3,8,'#e8ecf4');px(x,8,8,'#e8ecf4')},INK));
def('xmasHatS',draw(7,5,x=>{R(x,3,0,2,1,'#d82a2a');R(x,2,1,4,1,'#d82a2a');R(x,1,2,5,1,'#e83a3a');px(x,4,1,'#ff6a5a');R(x,0,3,7,2,'#ffffff');px(x,0,0,'#ffffff');px(x,1,1,'#d82a2a');R(x,0,4,7,1,'#d8dce8')},INK));

/* pænere sne: store og små fnug, der daler og driver */
OD.drawSnow=(ctx,t,yMax=OD.AH,n=56)=>{const r=rng(1224);for(let i=0;i<n;i++){const x0=r()*OD.AW,s=6+r()*12,p=r()*6,y0=r()*yMax,big=r()<.25;
 const y=mod(y0+t*s,yMax),xx=mod(x0+Math.sin(t*.8+p)*4,OD.AW)|0;
 if(big){ctx.fillStyle='rgba(255,255,255,.9)';ctx.fillRect(xx,y|0,2,2);ctx.fillStyle='rgba(220,236,255,.8)';ctx.fillRect(xx+1,(y|0)+1,1,1)}else{ctx.fillStyle='#ffffff';ctx.fillRect(xx,y|0,1,1)}}};

/* ============ v1.2: KRAT OG GÆSTER ============ */
/* krat: en tæt busk, der står fast på stien. Tre udgaver: grøn (Asien), tør tornebusk (Savannen) og sne på (Arktis) */
function krat(c){return draw(20,15,x=>{
 ell(x,10,10,9.6,4.8,c.d);ell(x,6,7,5.4,4.6,c.m);ell(x,14,6.6,5.2,4.6,c.m);ell(x,10,4.6,4.6,4,c.m);
 ell(x,5,6,2.6,2,c.l);ell(x,13,5,2.8,2,c.l);ell(x,9.5,3,2,1.4,c.l);
 for(const[i,j]of[[3,9],[7,11],[12,10],[16,9],[10,7],[5,4],[15,3],[11,12]])px(x,i,j,c.dd);
 for(const[i,j]of[[4,5],[8,2],[12,4],[16,6],[7,8]])px(x,i,j,c.hl);
 if(c.bær)for(const[i,j]of[[6,9],[13,8],[10,5]])px(x,i,j,c.bær);
 if(c.torn)for(const[i,j]of[[1,8],[19,7],[2,5],[18,11],[9,0]])px(x,i,j,c.torn);
 if(c.sne){ell(x,10,2.6,5,1.6,'#ffffff');ell(x,5,5,3.4,1.4,'#ffffff');ell(x,14.6,4.4,3.4,1.4,'#f0f8ff');R(x,6,3,8,1,'#ffffff');px(x,3,6,'#d8ecff');px(x,17,6,'#d8ecff')}
 R(x,1,14,18,1,c.dd)},c.ink)}
def('krat',krat({d:'#2a6a2a',m:'#3a8a34',l:'#6ac04e',dd:'#1a4a1e',hl:'#9ae070',bær:'#e04a3a',ink:'#0e2410'}));
def('krat_sav',krat({d:'#7a6a2a',m:'#9a8a34',l:'#c8b850',dd:'#5a4a1a',hl:'#e8d880',torn:'#5a3a1a',ink:'#2a2008'}));
def('krat_sne',krat({d:'#2a5a4a',m:'#3a7060',l:'#5a9a80',dd:'#1a3a30',hl:'#8ac0a8',sne:true,ink:'#0e2420'}));

/* gæster: går mod VENSTRE (imod dyrepasseren). Billede 0 og 1 er gangbilleder.
   gaest0: barn med rød ballon. gaest1: voksen med is. gaest2: voksen med kamera og rygsæk */
function person(x,v,f,top){const st=f?1:0,y0=top;
 /* ben */
 R(x,4-st,y0+v.h-5,2,5,v.ben);R(x,7+st,y0+v.h-5,2,5,v.ben);R(x,3-st,y0+v.h-1,3,1,v.sko);R(x,6+st,y0+v.h-1,3,1,v.sko);
 /* krop */
 rr(x,2,y0+9,9,v.h-14,2,v.jakke);R(x,2,y0+9,9,1,v.jakkeL);R(x,10,y0+10,1,v.h-16,v.jakkeD);
 if(v.rygsaek){rr(x,9,y0+10,4,6,1,v.rygsaek);px(x,12,y0+11,'#ffffff')}
 /* hoved set fra siden mod venstre */
 ell(x,6.5,y0+4.6,3.6,4,v.hud);R(x,2,y0+5,2,2,v.hud);px(x,3,y0+4,'#101010');px(x,2,y0+7,'#c06050');R(x,7,y0+4,2,2,v.hudD);
 /* hår og hat */
 ell(x,7.4,y0+1.8,3.6,1.8,v.haar);R(x,8,y0+2,3,4,v.haar);
 if(v.hat){R(x,2,y0+1,10,1,v.hatD);R(x,4,y0-1,7,2,v.hat);px(x,5,y0-1,v.hatL)}}
function gaest(n,f){
 const V=[
  {h:20,hud:'#f4cba2',hudD:'#d9a47c',haar:'#e0a030',jakke:'#3a7ae0',jakkeL:'#7aaaf0',jakkeD:'#2a5aa8',ben:'#2a3a6a',sko:'#e04a3a'},
  {h:24,hud:'#9a6038',hudD:'#74441f',haar:'#1e1410',jakke:'#e05a8a',jakkeL:'#f08ab0',jakkeD:'#a83a64',ben:'#3a3a4a',sko:'#2a2a2a',hat:'#f4c43a',hatD:'#b88a18',hatL:'#fff0a0'},
  {h:24,hud:'#f8d8bc',hudD:'#e0b090',haar:'#8a8a90',jakke:'#f08a24',jakkeL:'#f8b060',jakkeD:'#b8601a',ben:'#4a5a3a',sko:'#5a3a22',rygsaek:'#3a8a4a'}][n];
 const H=28;
 return draw(13,H,x=>{const top=H-V.h;
  if(n===0){/* ballonen og snoren */ell(x,4,4,3.6,4,'#e83a3a');px(x,3,2,'#ffb0a0');R(x,2,3,1,2,'#ff7a6a');px(x,4,8,'#a82020');R(x,4,9,1,top+3,'#ffffff');px(x,5,9+((f?1:0)),'#e0e0e0')}
  person(x,V,f,top);
  if(n===0)R(x,3,top+12,2,2,V.hud);
  if(n===1){/* is i hånden */R(x,0,top+11,2,2,V.hud);R(x,0,top+8,2,3,'#d8a050');px(x,0,top+9,'#b07a30');ell(x,1,top+7,1.8,1.4,'#ffb0d0');px(x,0,top+6,'#ffffff')}
  if(n===2){/* kamera på maven */rr(x,1,top+12,5,4,1,'#2a2a34');px(x,2,top+13,'#8ac0f0');R(x,4,top+11,1,1,'#2a2a34');R(x,5,top+9,1,3,'#2a2a34')}
 },'#1a1a2e')}
for(let n=0;n<3;n++){def('gaest'+n,gaest(n,0));def('gaest'+n+'_b',gaest(n,1))}
OD.anker('gaest0',{hue:[8,9]});OD.anker('gaest1',{hue:[8,3]});OD.anker('gaest2',{hue:[8,5]});
})();
