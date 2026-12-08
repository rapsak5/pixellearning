/* ============================================================
   TANDFEEN · worlds/w2.js (ejes af Opus)
   VERDEN 2. BYEN OM NATTEN: gaden, parken og havnen.
   En neutral dansk by: farvede gavlhuse, gadelygter, træer og en
   lille havn. Ingen skilte, adresser eller kendte bygninger.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,AH,R,rr,ell,line,rng,gradV,draw}=OD;
const C=OD.TFC,TF=OD.TF,px=TF.px,XM=()=>OD.XMAS;
const nightSky=(x,seed,mx,my)=>{TF.sky(x,['#08102c','#0e1c44','#182e5c','#22406e']);TF.stars(x,110,seed,100);TF.moon(x,mx,my,11)};

/* ---------- GADEN ---------- */
OD.theme('gaden',{col:'#ffb85a',
 bg(x){nightSky(x,41,256,24);TF.cloud(x,170,34,70,'#1a2e5c','#24406e')},
 layers:[
  {speed:.2,w:320,h:80,y:62,make(x){TF.silhouette(x,9,-4,330,80,30,26,'#16244c','#e8b45a',.25)}},
  {speed:.45,w:480,h:118,y:34,make(x){TF.town(x,77,-6,490,118,{night:.35,lit:.5,hmin:56,hvar:34,wmin:30,wvar:16,doors:true,bindP:.15,gavlP:.45,snow:XM(),xmasWin:XM()});
    R(x,0,116,480,2,'#6a6c80')}},
  {speed:.8,w:240,h:110,y:42,make(x){TF.tree(x,40,110,56,3);TF.lamp(x,150,110,58);TF.tree(x,210,110,48,8);
    if(XM())TF.garland(x,40,150,52,6,110)}}],
 ground:{h:28,make(x){R(x,0,0,320,12,'#7a7c90');for(let j=0;j<12;j+=4)for(let i=(j/4%2)*4;i<320;i+=8){R(x,i,j,7,3,'#8a8ca0');px(x,i,j,'#a0a2b4')}R(x,0,0,320,1,'#a8aabc');
  R(x,0,12,320,2,'#a8aab8');R(x,0,14,320,14,'#2e3044');for(let i=0;i<320;i+=32)R(x,i,21,16,2,'#c8c8b8');
  if(XM())for(let i=0;i<320;i+=3)px(x,i,(i*7)%3,'#eef4ff')}},
 motes:{n:10,col:'rgba(255,240,190,.5)',vy:-2,drift:.4}});

/* ---------- PARKEN ---------- */
OD.theme('parken',{col:'#6ad04a',
 bg(x){nightSky(x,52,250,28);
  for(let i=0;i<AW;i++){const h=Math.round(16+Math.sin(i*.05)*5+Math.sin(i*.13)*3);R(x,i,128-h,1,h,'#122a32')}
  for(let i=0;i<40;i++){const r=rng(i+9);ell(x,r()*AW,104+r()*10,8+r()*8,10+r()*6,'#14303a')}},
 layers:[
  {speed:.3,w:320,h:76,y:76,make(x){const r=rng(4);for(let i=0;i<9;i++)TF.tree(x,10+i*36+r()*10,76,40+r()*14,i+20,['#16382e','#1c4434'],'#2a5a40')}},
  {speed:.65,w:420,h:110,y:42,make(x){
    /* dam med månen i vandet */
    ell(x,90,104,46,6,'#14305a');ell(x,90,104,42,4.6,'#1c4478');R(x,80,102,14,1,'#fff2c8');R(x,84,104,8,1,'#cfd8ff');for(let i=56;i<126;i+=9)px(x,i,103,'#5a8ad0');
    for(const[i,c]of[[50,'#3a7a3a'],[128,'#3a7a3a']])for(let k=0;k<5;k++)R(x,i+k*2,92+(k%2)*2,1,12,c);
    TF.tree(x,190,110,70,31,['#1e4a3a','#24563e','#2e6a48']);TF.lamp(x,248,110,44);
    /* bænk */
    R(x,268,94,40,3,'#a8703e');R(x,268,88,40,2,'#8a5a30');R(x,268,84,40,2,'#a8703e');R(x,272,97,2,13,'#3a3048');R(x,302,97,2,13,'#3a3048');R(x,272,84,2,10,'#3a3048');R(x,302,84,2,10,'#3a3048');
    /* v1.4: den glemte madkasse på bænken, med en figenstang og en kiks ved siden af */
    rr(x,277,85,18,9,2,'#d8483a');R(x,277,88,18,1,'#a82e24');R(x,278,86,16,1,'#ff8a7a');R(x,284,87,4,3,'#ffd86a');px(x,285,88,'#a87a1a');
    R(x,297,91,9,3,'#6e3422');R(x,297,91,3,3,'#eef6e0');px(x,300,91,'#9a5434');ell(x,263,108,3,1.6,'#c08a3c');ell(x,263,107.6,2.6,1.2,'#e8bc70');
    TF.tree(x,360,110,58,44,['#1e4a3a','#24563e','#2e6a48']);
    /* blomster og et lille hegn */
    for(let i=0;i<420;i+=7){R(x,i,100,1,10,'#5a5a70');if(i%14===0)R(x,i,102,7,1,'#5a5a70')}
    const r=rng(8);for(let i=0;i<30;i++){const fx=r()*420|0,fy=104+r()*5|0;px(x,fx,fy,['#ff8ab0','#ffd23f','#ffffff','#b48cff'][i%4]);px(x,fx,fy+1,'#2a6a3a')}
  }}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#2e7a40'],[1,'#1c4a2a']]);const r=rng(6);for(let i=0;i<120;i++)px(x,r()*320|0,r()*28|0,r()<.5?'#46a058':'#1a3e24');
  rr(x,0,10,320,10,4,'#a89a80');for(let i=0;i<60;i++)px(x,r()*320|0,11+r()*8|0,r()<.5?'#c8baa0':'#8a7c64');R(x,0,0,320,1,'#5ac070');
  if(XM()){R(x,0,0,320,3,'#eef4ff');for(let i=0;i<80;i++)px(x,r()*320|0,r()*10|0,'#eef4ff')}}},
 motes:{n:16,col:'rgba(220,255,120,.8)',vy:-3,drift:.5,seed:23}});

/* ---------- HAVNEN ---------- */
OD.theme('havnen',{col:'#4ab0ff',
 bg(x){nightSky(x,63,250,24);
  gradV(x,0,102,AW,50,[[0,'#16305a'],[1,'#0c1c3c']]);
  for(let j=104;j<152;j+=3)for(let i=(j*7)%11;i<AW;i+=13)R(x,i,j,4,1,'#2a4a7a');
  for(let j=0;j<12;j++)R(x,244-j%3,106+j*4,12+(j%2)*4,1,'#fff2c8')},
 layers:[
  {speed:.22,w:400,h:70,y:34,make(x){TF.town(x,88,-6,410,70,{night:.35,lit:.55,hmin:24,hvar:20,wmin:18,wvar:8,gavlP:.85,gap:0,snow:XM(),xmasWin:XM(),pal:[['#e8b84a','#3a3a4a'],['#d8583a','#3a3a4a'],['#4a8ad0','#3a3a4a'],['#f0d890','#3a3a4a'],['#e8dcc0','#3a3a4a'],['#6ab08a','#3a3a4a']]});
    R(x,0,68,400,2,'#8a8c98');for(let i=0;i<400;i+=3)px(x,i,69,'#5a5c70');
    for(let i=0;i<400;i+=50){R(x,i+20,58,2,10,'#2a3048');R(x,i+18,56,6,2,'#2a3048');R(x,i+19,57,4,2,'#ffe89a')}
  }},
  {speed:.6,w:330,h:72,y:84,make(x){
    /* sejlbåd */
    R(x,40,46,64,8,'#e8dcc0');R(x,44,54,56,4,'#c8b89a');R(x,40,46,64,2,'#ffffff');R(x,46,58,52,2,'#a83a3a');
    R(x,70,0,2,46,'#8a6a4a');for(let j=0;j<38;j++)R(x,72,4+j,Math.round(j*.7),1,j%2?'#f4f0e6':'#ffffff');for(let j=0;j<30;j++)R(x,69-Math.round(j*.5),14+j,Math.round(j*.5),1,'#e8e2d4');
    px(x,71,0,'#ff5a5a');R(x,48,49,4,3,'#ffd86a');
    /* lille fiskerbåd */
    R(x,200,50,50,8,'#3a7ac8');R(x,204,58,42,3,'#2a5a98');R(x,200,50,50,2,'#8ab8f0');R(x,218,38,16,12,'#fbf7ec');R(x,221,41,4,4,'#ffd86a');R(x,228,41,4,4,'#ffd86a');R(x,218,36,16,2,'#d84a4a');R(x,226,22,1,14,'#5a5a70');
    for(let i=36;i<256;i+=2)if((i/2)%5)px(x,i,61+((i/2)%2),'rgba(160,200,255,.5)');
    if(XM()){TF.garland(x,70,104,4,10,68);R(x,218,36,16,1,'#ffffff')}}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#6a6c80'],[1,'#3a3c50']]);for(let j=3;j<28;j+=6)for(let i=(j%12?0:9);i<320;i+=18){R(x,i,j,17,5,'#5a5c70');R(x,i,j,17,1,'#7a7c90')}R(x,0,0,320,3,'#9a9cac');R(x,0,3,320,1,'#2a2c3c');
  for(const bx of[30,190]){R(x,bx,-0,8,12,'#2a2c3c');R(x,bx-1,0,10,3,'#3a3c50');R(x,bx+1,1,6,1,'#5a5c70')}
  for(let i=38;i<190;i+=2)px(x,i,6+Math.round(Math.sin((i-38)/152*Math.PI)*4),'#c8a870');
  if(XM())R(x,0,0,320,2,'#eef4ff')}},
 motes:{n:10,col:'rgba(200,220,255,.5)',vy:-2,drift:.5}});
})();
