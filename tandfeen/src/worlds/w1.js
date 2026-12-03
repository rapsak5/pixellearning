/* ============================================================
   TANDFEEN · worlds/w1.js (ejes af Opus)
   VERDEN 1. HJEMME: bad (Badeværelset, øvebane), vaerelse
   (Børneværelset) og tage (Over tagene).
   Feen flyver i højderne y 58, 92 og 126. Bunden starter ved y 152.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,AH,R,rr,ell,line,rng,gradV,draw}=OD;
const C=OD.TFC,TF=OD.TF,px=TF.px,XM=()=>OD.XMAS;

/* ---------- BADEVÆRELSET ---------- */
OD.theme('bad',{col:'#7ae8d8',
 bg(x){TF.tiles(x,0,0,AW,152,'#dcf2ee','#b8dcd6',12,'#ffffff');R(x,0,100,AW,6,C.bla);R(x,0,100,AW,1,'#a8b4ff');for(let i=6;i<AW;i+=12)R(x,i,100,1,6,C.bla2);
  for(let j=106;j<152;j+=12)for(let i=0;i<AW;i+=12)R(x,i,j,12,12,(i/12+j/12)%2?'#c8ece6':'#d4f2ec');TF.tiles(x,0,106,AW,46,'rgba(0,0,0,0)','#b0d8d0',12);
  if(XM())TF.garland(x,0,AW,12,5,64)},
 layers:[{speed:.5,w:480,h:152,y:0,make(x){
  /* spejl og håndvask */
  rr(x,38,18,76,58,6,'#d8b88a');rr(x,41,21,70,52,4,'#e8f8fc');for(let k=0;k<4;k++){line(x,50+k*16,66,64+k*16,26,'#ffffff');line(x,51+k*16,66,65+k*16,26,'#f4fcff')}R(x,41,70,70,3,'#c8dce4');
  rr(x,30,96,92,12,4,'#ffffff');R(x,34,106,84,4,'#e4e2dc');R(x,66,110,20,42,'#f4f2ea');R(x,66,110,2,42,'#ffffff');R(x,84,110,2,42,'#d8d4c8');R(x,62,148,28,4,'#e4e2dc');
  R(x,72,84,8,12,'#a8b4c0');R(x,72,84,16,3,'#a8b4c0');R(x,72,84,16,1,'#d8e0e8');R(x,86,87,2,4,'#a8b4c0');
  /* krus med to tandbørster og en tube */
  R(x,40,82,12,14,C.rosa);R(x,40,82,12,2,C.rosaL);R(x,49,84,2,12,C.rosa2);R(x,42,66,2,17,C.bla);R(x,41,62,4,5,'#ffffff');R(x,47,68,2,15,C.mint2);R(x,46,64,4,5,'#ffffff');
  R(x,96,90,20,6,'#fbf7ec');R(x,99,91,10,4,C.bla);R(x,92,91,4,4,C.bla2);
  /* håndklæde på stang */
  R(x,148,40,40,3,'#c8ccd8');ell(x,148,41,2,2,'#a8b0c0');ell(x,188,41,2,2,'#a8b0c0');rr(x,152,42,32,44,3,C.mint);for(let j=48;j<86;j+=6)R(x,152,j,32,1,C.mint2);R(x,152,78,32,3,'#ffffff');
  /* badekar med and og skum */
  R(x,300,36,1,72,'#c0c8d0');for(let j=0;j<70;j++)R(x,301,38+j,26-Math.round(Math.sin(j/70*3.1)*6),1,(j>>3)%2?C.rosaL:'#ffffff');for(let i=304;i<326;i+=6)R(x,i,38,1,64,'#f0d0e0');
  rr(x,214,108,120,40,8,'#e8eef2');rr(x,214,108,120,36,8,'#ffffff');R(x,214,108,120,4,'#f4f8fa');R(x,222,114,2,26,'#f4f8fa');R(x,220,140,108,2,'#d8e0e6');
  for(const fx of[224,318]){ell(x,fx,148,4,3,C.guld2);ell(x,fx,147,3,2,C.guld)}
  for(let i=218;i<330;i+=7)ell(x,i,108,4,3,'#ffffff');for(let i=222;i<326;i+=11)ell(x,i,104,3,2.4,'#f4fbff');
  TF.rows(x,['..yy....','.yyey...','ooyyy...','..yyyyyy','.yyyyyyy','..yyyyy.'],{y:'#ffd23f',e:'#2a2440',o:'#f08a2a'},264,96,1);
  R(x,322,76,2,32,'#c0c8d0');R(x,316,74,12,4,'#c0c8d0');
  /* vindue med nattehimmel */
  rr(x,376,20,60,56,4,'#fbf7ec');gradV(x,380,24,52,48,[[0,'#0a1630'],[1,'#2a4c80']]);TF.stars(x,14,4,40,380,432);ell(x,418,36,6,6,'#fff2c8');R(x,405,24,2,48,'#fbf7ec');R(x,380,47,52,2,'#fbf7ec');R(x,372,74,68,4,'#e8e2d4');
  /* hylde med flasker */
  R(x,446,58,30,3,'#c8a07a');rr(x,449,46,6,12,2,C.rosa);rr(x,457,42,6,16,2,C.mint);rr(x,465,48,7,10,2,'#ffd86a')}}],
 ground:{h:28,make(x){for(let j=0;j<28;j+=7)for(let i=0;i<320;i+=10)R(x,i,j,10,7,((i/10+j/7)%2)?'#f4f2ec':'#c8d4f8');R(x,0,0,320,2,'#ffffff');R(x,0,2,320,1,'#a8b0d0');for(let i=0;i<320;i+=10)R(x,i,0,1,28,'rgba(120,130,170,.4)')}},
 motes:{n:12,col:'rgba(255,255,255,.85)',vy:-7,drift:.4}});

/* ---------- BØRNEVÆRELSET ---------- */
OD.theme('vaerelse',{col:'#b48cff',
 bg(x){R(x,0,0,AW,152,'#262a62');for(let j=6;j<140;j+=16)for(let i=(j/16%2)*10;i<AW;i+=20){const c='#323878';px(x,i,j,c);px(x,i-1,j,c);px(x,i+1,j,c);px(x,i,j-1,c);px(x,i,j+1,c)}
  for(let i=0;i<AW;i+=8)R(x,i,0,4,4,'#2e3270');R(x,0,140,AW,12,'#e8dcc8');R(x,0,140,AW,2,'#fbf7ec');R(x,0,151,AW,1,'#b8a88a');
  TF.glow(x,160,70,140,'#8a7aff',.25)},
 layers:[{speed:.55,w:560,h:152,y:0,make(x){
  /* vindue med gardiner og måne */
  rr(x,30,18,70,62,4,'#e8dcc8');gradV(x,34,22,62,54,[[0,'#08102c'],[1,'#22447a']]);TF.stars(x,18,7,40,34,96);TF.moon(x,80,36,6);
  for(let k=0;k<4;k++){const bw=10+k*3;R(x,34+k*16,62-k%2*6,bw,14+k%2*6,'#16264a');px(x,38+k*16,66,'#ffd86a')}R(x,64,22,2,54,'#e8dcc8');R(x,34,48,62,2,'#e8dcc8');
  if(XM()){TF.garland(x,30,100,18,3,24);R(x,34,74,62,2,'#f4f8ff')}
  for(const sx of[16,100])for(let j=0;j<74;j++)R(x,sx,12+j,14,1,(j>>2)%2?C.bla:'#4a5ad8');R(x,12,10,122,3,'#c8a07a');
  /* seng med et sovende barn */
  const bx=150,by=104;R(x,bx,by-36,6,84,'#c8905a');R(x,bx+150,by-14,6,62,'#c8905a');R(x,bx,by+22,156,18,'#a8703e');R(x,bx,by+22,156,2,'#d8a070');
  R(x,bx+6,by+8,144,16,'#f6f2ea');for(let j=0;j<20;j++)R(x,bx+46,by+2+j,104,1,(j>>2)%2?'#6ad0b8':C.mint);for(let i=bx+52;i<bx+146;i+=12)for(let j=by+6;j<by+20;j+=8)R(x,i,j,3,3,'#fbf7ec');
  rr(x,bx+8,by-6,44,16,5,'#fbf7ec');R(x,bx+8,by+8,44,2,'#d8d4e8');
  TF.rows(x,['..HHHHHH..','.HHHHHHHH.','HHSSSSSSHH','HSSSSSSSSH','HSLLSSLLSH','.SSSSSSSS.','.SSSpSSSp.','..SSSSSS..'],{H:'#a85a2a',S:'#f6c8a0',L:'#8a5a4a',p:'#ffa0b0'},bx+22,by-10,1);
  R(x,bx+46,by+2,6,6,'#6ad0b8');
  /* z z z */
  for(const[i,j,k]of[[bx+36,by-20,0],[bx+44,by-30,1],[bx+54,by-42,2]]){const s=2+k;for(let q=0;q<s;q++){px(x,i+q,j,'#cfd8ff');px(x,i+q,j+s,'#cfd8ff');px(x,i+s-1-q,j+q,'#cfd8ff')}}
  /* natlampe med glød */
  TF.glow(x,330,86,36,'#ffd86a',.45);R(x,322,78,16,14,'#ffd86a');R(x,324,78,12,2,'#fff2c0');R(x,328,92,4,18,'#c8b8a0');R(x,320,110,20,4,'#a89880');R(x,312,114,36,26,'#c8905a');R(x,312,114,36,2,'#e0b080');R(x,316,124,28,1,'#a8703e');ell(x,330,130,2,2,C.guld);
  /* reol med bøger og legetøj */
  R(x,400,30,80,110,'#8a5a3a');R(x,404,34,72,102,'#5a3a2a');for(const sy of[62,96,130])R(x,404,sy,72,4,'#a8703e');
  const r=rng(5),bc=[C.bla,C.rosa2,C.mint2,C.guld2,'#d84a4a','#8a6ad8'];let bxx=406;while(bxx<472){const w=3+(r()*3|0),h=18+(r()*10|0);R(x,bxx,62-h,w,h,bc[r()*6|0]);px(x,bxx,62-h,'rgba(255,255,255,.5)');bxx+=w+1}
  TF.rows(x,['BB...BB','BBBBBBB','.BEBEB.','.BBnBB.','..BBB..','.BBBBBB','BBbbbBB','.BB.BB.'],{B:'#c8904a',b:'#e8b878',E:'#1a1010',n:'#1a1010'},410,80,2);
  rr(x,446,78,22,18,3,'#d84a4a');R(x,446,84,22,2,'#ffd23f');ell(x,452,110,8,8,C.bla);R(x,446,108,12,2,'#ffffff');rr(x,460,114,14,16,2,C.mint2);R(x,462,116,10,4,'#ffffff');
  /* tegning på væggen og uro med stjerner */
  R(x,506,40,34,28,'#fbf7ec');ell(x,516,52,5,5,'#ffd23f');R(x,510,62,26,4,'#6ad04a');R(x,526,54,8,8,'#d84a4a');for(let j=0;j<4;j++)R(x,526+j,50-j,8-2*j,1,'#a83a3a');
  R(x,250,0,1,20,'#8a8ab0');R(x,232,20,38,1,'#8a8ab0');for(const[i,l]of[[232,10],[251,16],[269,8]]){R(x,i,20,1,l,'#8a8ab0');TF.rows(x,['..y..','.yyy.','yyyyy','.y.y.'],{y:C.guld},i-2,20+l,1)}
  if(XM()){TF.xmasTree(x,372,140,34)}}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#b07a48'],[1,'#7a4e2a']]);for(let j=0;j<28;j+=5)R(x,0,j,320,1,'#6a4224');for(let j=0;j<28;j+=5)for(let i=((j/5)%2)*40;i<320;i+=80)R(x,i,j,1,5,'#6a4224');
  rr(x,90,6,140,20,6,C.rosa2);rr(x,94,9,132,14,4,C.rosa);for(let i=100;i<222;i+=10)R(x,i,14,5,4,'#fbf7ec');R(x,0,0,320,1,'#d8a070')}},
 motes:{n:14,col:'rgba(255,236,160,.6)',vy:-3,drift:.3}});

/* ---------- OVER TAGENE ---------- */
OD.theme('tage',{col:'#8ab0ff',
 bg(x){TF.sky(x,['#08102c','#0e1c44','#1a3060','#26447a','#30528a']);TF.stars(x,150,13,140);TF.moon(x,250,40,16);
  TF.cloud(x,70,46,80,'#1c3060','#26406e');TF.cloud(x,170,74,60,'#1e3462','#2a4678');TF.cloud(x,300,90,70,'#1e3462','#2a4678')},
 layers:[
  {speed:.18,w:320,h:70,y:110,make(x){TF.silhouette(x,3,-4,330,70,18,24,'#14244c','#e8b45a',.22)}},
  {speed:.45,w:400,h:72,y:108,make(x){TF.town(x,31,-6,410,72,{night:.55,lit:.45,hmin:14,hvar:14,wmin:24,wvar:14,gavlP:.3,snow:XM()})}},
  {speed:1,w:360,h:44,y:136,make(x){const r=rng(17);let X=-8;while(X<366){const w=40+(r()*30|0),h=10+(r()*14|0),rh=14+(r()*6|0),top=44-h;
    const wall=['#3a3060','#2e3a6a','#40305a'][r()*3|0],roof=['#5a2a3a','#3a2a4a','#2a3450'][r()*3|0];R(x,X,top,w,h,wall);
    for(let j=0;j<rh;j++){const ins=Math.round((rh-j)*.9);R(x,X-2+ins,top-rh+j,w+4-2*ins,1,j%2?roof:TF.mix(roof,'#000000',.2))}
    for(let i=X+6;i<X+w-4;i+=5)R(x,i,top-rh+2,1,rh-2,TF.mix(roof,'#ffffff',.08));
    if(XM()){for(let j=0;j<2;j++){const ins=Math.round((rh-j)*.9);R(x,X-2+ins,top-rh+j,w+4-2*ins,1,'#eef4ff')}}
    const cx=X+6+(r()*(w-16)|0);R(x,cx,top-rh-6,6,rh,'#6a3a3a');R(x,cx-1,top-rh-7,8,2,'#7a4a4a');
    if(r()<.6){const kx=X+w/2-5|0;R(x,kx,top-rh+3,10,9,wall);for(let j=0;j<5;j++)R(x,kx-1+j,top-rh-2+j,12-2*j,1,roof);R(x,kx+3,top-rh+5,4,5,'#ffd86a');px(x,kx+3,top-rh+5,'#fff2c0')}
    if(r()<.4){R(x,X+w-8,top-rh-12,1,12,'#5a6080');R(x,X+w-12,top-rh-10,9,1,'#5a6080');R(x,X+w-11,top-rh-7,7,1,'#5a6080')}
    X+=w+4+(r()*8|0)}}}],
 ground:false,
 motes:{n:16,col:'rgba(255,255,255,.55)',vy:3,drift:.3}});
})();
