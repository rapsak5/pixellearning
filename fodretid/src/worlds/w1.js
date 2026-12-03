/* ============================================================
   FODRETID I ZOO · worlds/w1.js (Opus)
   VERDEN 1: ASIEN. Temaer til Pandastien, Bambuslunden og Tigerskoven.
   Et tema er kun tegning (se KONTRAKT.md). Stierne har jordlinjer i
   y 32, 64 og 96 i ground. Himlen ses kun fra y 0 til 46.
   Landskabshjælperne ligger i OD.LAND (art2.js).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,R,rr,ell,line,draw,rng,K}=OD,Z=OD.LAND,px=OD.px;

/* bambushegn: lodrette stænger bundet sammen */
const HEGN_BAMBUS=draw(54,10,x=>{for(let i=0;i<54;i+=3){const h=i%6?9:10;R(x,i,10-h,2,h,i%6?'#5aa840':'#4a9a38');px(x,i,10-h,'#8ad86a');px(x,i+1,10-h+4,'#2f6a24')}
 R(x,0,3,54,1,'#a8743a');R(x,0,7,54,1,'#a8743a');for(let i=1;i<54;i+=9){px(x,i,3,'#e0b070');px(x,i,7,'#e0b070')}},'#1a3a14');

const STI={path:'#ecd8a6',light:'#f8ecc8',dark:'#d8c08a',shade:'#4a8a3a',curb:'#c8c0b0',curbL:'#e8e2d4',curbD:'#8a8478',grus:['#d8c08a','#fff4d8','#c8b080']};
const STI_SKOV={path:'#e0c898',light:'#f0dcb4',dark:'#c8ac78',shade:'#2f6a30',curb:'#a8a090',curbL:'#c8c2b4',curbD:'#6a6458',grus:['#c8ac78','#f4e4c0','#b89a68']};

/* fjerne bjerge i dis */
function bjerge(x,c1,c2,y=44){Z.hillsW(x,y-6,46,22,2,.8,c1);Z.hillsW(x,y,46,14,3,2.2,c2)}

/* ---------- PANDASTIEN (øvebanen): morgen, bambus og en rød pavillon ---------- */
OD.theme('asien1',{
 bg(x){K.grad(x,0,46,['#8ccff2','#bfe6f6','#e4f6ec']);Z.sun(x,60,18,7);Z.cloud(x,170,12,40,'#ffffff','#dcecf4');Z.cloud(x,280,20,30,'#ffffff','#dcecf4');bjerge(x,'#b4d4d0','#9cc6b8')},
 layers:[
  {speed:.3,w:320,h:40,y:8,make(x){for(const bx of[10,74,150,232,290])Z.bamboo(x,bx,40,24,bx);Z.pavilion(x,118,40,34);Z.tree(x,200,40,9,['#7a4e2a','#3a8a3e','#5aaa48','#8ad06a'])}},
  {speed:.6,w:320,h:22,y:26,make(x){for(let i=0;i<320;i+=16)Z.bush(x,i+8,22,7+(i%3),['#3a8a3e','#52a248','#86cc66']);for(const bx of[40,180,260])Z.bamboo(x,bx,22,20,bx+3)}}],
 ground:Z.ground({seed:11,grass:['#86c860','#70b450','#5ea444'],gprik:['#9ad870','#5a9a40','#a8e080'],tuft:['#4a9a38','#8ad86a'],path:STI,flowers:['#ffffff','#ffd84a','#ff8ab0']}),
 sprites:{hegn:HEGN_BAMBUS}
});

/* ---------- BAMBUSLUNDEN: tæt bambus i flere lag ---------- */
OD.theme('asien2',{
 bg(x){K.grad(x,0,46,['#a8dcec','#d0eee8','#e8f6e0']);Z.cloud(x,90,14,34,'#ffffff','#dcecf0');Z.cloud(x,240,10,44,'#ffffff','#dcecf0');bjerge(x,'#b8d8c4','#a0caa8')},
 layers:[
  {speed:.22,w:320,h:44,y:4,make(x){for(let bx=4;bx<310;bx+=22)Z.bamboo(x,bx,44,30,bx*7,['#8ac88a','#6aac6e','#b8e4b0','#5a9a5e'])}},
  {speed:.45,w:320,h:40,y:10,make(x){for(let bx=8;bx<306;bx+=30)Z.bamboo(x,bx,40,32,bx*3);
   for(const lx of[60,190]){R(x,lx,8,1,6,'#5a3a1a');rr(x,lx-3,14,7,8,3,'#e04a3a');R(x,lx-2,15,5,1,'#ff8a70');R(x,lx-3,22,7,1,'#a8281e')}}},
  {speed:.7,w:320,h:22,y:26,make(x){for(let i=0;i<320;i+=12)Z.bush(x,i+6,22,6,['#2f7a3a','#4a9a42','#7ac25a'])}}],
 ground:Z.ground({seed:23,grass:['#7cc05c','#66ac4a','#559a40'],gprik:['#8ad06a','#4a8a3a'],tuft:['#3f8a34','#7ac25a'],path:STI,flowers:['#ffffff','#ff8ab0'],
  under(x){for(let i=6;i<320;i+=40){R(x,i,8,1,8,'#4a9a38');R(x,i+2,6,1,10,'#3a8a30')}}}),
 sprites:{hegn:HEGN_BAMBUS}
});

/* ---------- TIGERSKOVEN: jungle med store træer, lianer og et vandfald ---------- */
OD.theme('asien3',{
 bg(x){K.grad(x,0,46,['#8ac8d8','#b8e0d0','#d8eecc']);bjerge(x,'#8ab8a0','#6aa080');
  /* vandfald i klippen */
  rr(x,214,14,30,32,4,'#6a7a6a');rr(x,216,16,26,30,3,'#8a9a88');R(x,224,16,9,30,'#cfeefa');R(x,226,16,2,30,'#ffffff');R(x,230,18,1,28,'#9ad4f0');ell(x,228,45,10,2,'#ffffff')},
 layers:[
  {speed:.3,w:320,h:46,y:0,make(x){const P=['#5a3a1e','#1f5a30','#2f7a3a','#4a9a42'];for(const[bx,s]of[[20,14],[96,16],[170,13],[280,15]]){Z.tree(x,bx,46,s,P);for(let k=0;k<3;k++){const vx=bx-8+k*7;for(let j=46-s*2;j<46-s*.6;j++)if((j+k)%3)px(x,vx+Math.round(Math.sin(j*.4+k)),j,'#2f6a24')}}}},
  {speed:.6,w:320,h:24,y:24,make(x){for(let i=0;i<320;i+=14)Z.bush(x,i+7,24,8,['#1f5a30','#2f7a3a','#5aa048']);for(const bx of[50,150,250]){ell(x,bx,20,6,3,'#3a8a3e');for(let k=-2;k<=2;k++)line(x,bx,22,bx+k*4,14,'#4aa040')}}}],
 ground:Z.ground({seed:37,grass:['#5ea84a','#4c963c','#3e8432'],gprik:['#6ab850','#2f6a28','#7ac25a'],tuft:['#2f7a2a','#6ab850'],path:STI_SKOV,flowers:['#ff8a40','#ffd84a'],
  over(x){for(const fx of[60,190,290]){ell(x,fx,110,6,3,'#2f7a2a');ell(x,fx-2,109,3,1.6,'#4aa040')}}}),
 sprites:{hegn:OD.mkHegn('#8a5a2a','#5a3418','#9a6a3a','#5a3418','#c89458')}
});
})();
