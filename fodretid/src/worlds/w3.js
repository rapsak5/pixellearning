/* ============================================================
   FODRETID I ZOO · worlds/w3.js (Opus)
   VERDEN 3: ARKTIS OG HAV. Temaer til Pingvinbugten, Ishavet og Isbjørnens kyst.
   Pingviner lever ikke i Arktis. Derfor er Pingvinbugten en klippekyst
   uden isflager og isbjørne i baggrunden.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,R,rr,ell,line,draw,rng,K}=OD,Z=OD.LAND,px=OD.px;

/* iskant: isblokke med sne på toppen */
const HEGN_IS=draw(54,10,x=>{for(let i=0;i<54;i+=9){const h=7+(i/9%2);rr(x,i,10-h,8,h,2,'#bfe4f6');R(x,i+1,10-h+1,2,h-2,'#ffffff');R(x,i+6,10-h+2,1,h-3,'#8ac4e4');R(x,i,10-h,8,2,'#ffffff')}},'#2a5a80');
/* stendige til klippekysten */
const HEGN_STEN=draw(54,10,x=>{const r=rng(4);for(let i=0;i<54;i+=7){const w=7+(r()*2|0);ell(x,i+3,6,w/2,3.6,'#8a8a92');ell(x,i+2,5,w/3,1.6,'#aeaeb8');px(x,i+4,8,'#5a5a66')}for(let i=2;i<54;i+=12){ell(x,i+5,2.4,3,2,'#9a9aa4');px(x,i+4,1,'#c8c8d0')}},'#2a2a36');

const STI_SNE={path:'#b8cce2',light:'#cddcee',dark:'#9cb2cc',shade:'#90acc8',curb:'#6e8098',curbL:'#94a6bc',curbD:'#4a5a70',grus:['#a2b6d0','#e4eef8','#90a6c2']};
const STI_SAND={path:'#ece2c8',light:'#f8f0dc',dark:'#d8ccac',shade:'#7a7a80',curb:'#9a9aa2',curbL:'#c0c0c8',curbD:'#5a5a66',grus:['#d8ccac','#fffaf0','#b8b0a0']};
const SNE={grass:['#f4fafe','#e4f0f8','#d4e6f2'],gprik:['#ffffff','#c8dcec','#e8f2fa'],tuft:['#b8d0e4','#ffffff'],noSnow:true};

/* hav med bølger i horisonten */
function hav(x,y,c=['#3a8ac8','#2a6aa8']){K.grad(x,y,46-y,c);for(let j=y+2;j<46;j+=3)for(let i=(j*7)%11;i<AW;i+=14)R(x,i,j,4,1,'#8ad0f8')}
/* glimt på vandet */
const glimt=y=>({speed:.15,draw(a,off,g,t){a.fillStyle='#ffffff';for(let i=0;i<8;i++){const xx=Math.round(((i*41-off)%320+320)%320);if(((t*2.4+i*.7)|0)%3===0)a.fillRect(xx,y+(i%3)*2,3,1)}}});

/* ---------- PINGVINBUGTEN: klippekyst og åbent hav ---------- */
OD.theme('arktis1',{
 bg(x){K.grad(x,0,34,['#9ad4f4','#c8ecfa','#e8f8fc']);Z.cloud(x,60,10,40,'#ffffff','#d8ecf6');Z.cloud(x,220,16,30,'#ffffff','#d8ecf6');hav(x,32)},
 layers:[glimt(36),
  {speed:.3,w:320,h:26,y:22,make(x){const P=['#7a7a86','#9a9aa6','#4a4a56'];for(const[cx,w,h]of[[40,40,18],[66,22,12],[170,50,22],[205,24,12],[290,34,16]]){Z.rock(x,cx,26,w,h,P);ell(x,cx-w*.2,26-h+2,w*.15,1,'#ffffff')}
   for(let i=0;i<320;i+=6)px(x,i,25,'#ffffff')}},
  {speed:.6,w:320,h:16,y:32,make(x){for(let i=0;i<320;i+=11)Z.rock(x,i+5,16,10+(i%4),5+(i%3),['#8a8a92','#aeaeb8','#5a5a66'])}}],
 ground:Z.ground({seed:71,grass:['#b8c0c4','#a8b0b6','#98a2a8'],gprik:['#c8d0d4','#7a848a','#d8dcdc'],tuft:['#7a848a','#c8d0d4'],path:STI_SAND,
  over(x){const r=rng(5);for(let i=0;i<18;i++){const sx=4+(r()*312|0),sy=[8,44,76,110,120][i%5];ell(x,sx,sy,2+r()*2,1.2,'#8a8a92');px(x,sx-1,sy-1,'#c8c8d0')}}}),
 sprites:{hegn:HEGN_STEN,krat:'krat_sne'}
});

/* ---------- ISHAVET: isflager og isbjerge på havet ---------- */
OD.theme('arktis2',{
 bg(x){K.grad(x,0,30,['#a8d8f4','#d4eefa','#eef8fc']);Z.cloud(x,140,8,50,'#ffffff','#dcecf6');hav(x,28,['#2a7ac0','#1e5a98']);Z.iceberg(x,60,40,28,22);Z.iceberg(x,250,42,20,16)},
 layers:[glimt(34),
  {speed:.35,w:320,h:16,y:30,make(x){for(const[cx,w]of[[30,30],[130,44],[220,26],[290,22]]){rr(x,cx-w/2,8,w,5,2,'#ffffff');R(x,cx-w/2+1,12,w-2,2,'#a8d4ec');R(x,cx-w/2+3,9,w/3,1,'#e8f6ff')}}}],
 ground:Z.ground(Object.assign({seed:83,path:STI_SNE,
  over(x){for(const fx of[50,180,280]){ell(x,fx,8,10,3,'#ffffff');ell(x,fx+2,9,8,1.6,'#e0eef8')}}},SNE)),
 sprites:{hegn:HEGN_IS,krat:'krat_sne'}
});

/* ---------- ISBJØRNENS KYST: sne, isbjerge og nordlys over havet ---------- */
OD.theme('arktis3',{
 bg(x){K.grad(x,0,40,['#2a3a7a','#3e5c9a','#7ea6d4','#bcdcf0']);
  /* nordlys */
  for(let i=0;i<AW;i++){const y=17+Math.round(Math.sin(i*.03)*4+Math.sin(i*.011+1)*3);for(let k=0;k<8;k++){x.fillStyle=k<3?'rgba(120,255,170,.45)':'rgba(90,220,200,.22)';x.fillRect(i,y+k,1,1)}}
  const r=rng(6);for(let i=0;i<24;i++)px(x,r()*AW|0,r()*14|0,'#ffffff');
  Z.hillsW(x,38,46,10,2,.3,'#e8f4fc');Z.hillsW(x,42,46,6,3,1.7,'#d4e8f6')},
 layers:[
  {speed:.3,w:320,h:30,y:16,make(x){for(const[cx,w,h]of[[40,26,20],[150,34,26],[260,22,16]])Z.iceberg(x,cx,30,w,h);}},
  {speed:.6,w:320,h:16,y:32,make(x){for(let i=0;i<320;i+=18){ell(x,i+9,14,10,4,'#ffffff');ell(x,i+7,13,6,2,'#f4fbff');px(x,i+15,15,'#c8dcec')}}}],
 ground:Z.ground(Object.assign({seed:97,path:STI_SNE,
  over(x){for(const fx of[70,200]){ell(x,fx,118,12,3,'#ffffff');ell(x,fx+3,119,8,1.6,'#d8e8f4')}}},SNE)),
 sprites:{hegn:HEGN_IS,krat:'krat_sne'}
});
})();
