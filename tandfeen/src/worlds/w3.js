/* ============================================================
   TANDFEEN · worlds/w3.js (ejes af Opus)
   VERDEN 3. FEERNES LAND: slikskov (Slikskoven), sodavand
   (Sodavandssøen) og slot (Tandslottet med porten som boss).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,AH,R,rr,ell,line,rng,gradV,draw}=OD;
const C=OD.TFC,TF=OD.TF,px=TF.px,XM=()=>OD.XMAS;
function lolli(x,lx,ly,r,c,stick=40){R(x,lx-1,ly,3,stick,'#fbf7ec');R(x,lx+1,ly,1,stick,'#d8d0e0');ell(x,lx,ly,r+1,r+1,TF.mix(c,'#000000',.25));ell(x,lx,ly,r,r,c);
 for(let a=0;a<12;a+=.12){const rad=a*r/12;px(x,Math.round(lx+Math.cos(a*1.3)*rad),Math.round(ly+Math.sin(a*1.3)*rad),'#ffffff')}px(x,lx-r/2|0,ly-r/2|0,'#ffffff')}
function gumdrop(x,gx,base,w,c){for(let j=0;j<w*.8;j++){const hw=Math.round(w/2*Math.sqrt(1-Math.pow(1-j/(w*.8),2)));R(x,gx-hw,base-w*.8+j,hw*2,1,c)}R(x,gx-w/4,base-w*.7,2,2,'#ffffff');for(let i=0;i<5;i++)px(x,gx-w/3+i*w/7|0,base-w*.4+(i%2)*3|0,'#ffffff')}
function cane(x,cx,base,h){for(let j=0;j<h;j++)R(x,cx,base-j,4,1,(j>>2)%2?'#ff5a92':'#ffffff');for(let a=0;a<Math.PI;a+=.06){const px2=Math.round(cx+5-Math.cos(a)*5),py=Math.round(base-h-Math.sin(a)*6);R(x,px2,py,3,3,((a*10)|0)%2?'#ff5a92':'#ffffff')}}

/* ---------- SLIKSKOVEN ---------- */
OD.theme('slikskov',{col:'#ff8ac0',
 bg(x){TF.sky(x,['#2a1650','#4a2478','#7a3a98','#b05aa8','#e88ab8']);TF.stars(x,80,71,70);
  TF.cloud(x,60,40,70,'#d880c0','#f0a8d8');TF.cloud(x,220,26,90,'#c070b0','#e098d0');
  /* chokoladebakker med glasur */
  for(const[mx,mh,w,col]of[[40,46,1.3,'#7a4a3a'],[140,58,1.1,'#8a5a40'],[250,44,1.4,'#7a4a3a'],[330,52,1.2,'#6a3e30']])for(let j=0;j<mh;j++){const hw=Math.round(j*w);R(x,mx-hw,126-mh+j,hw*2+1,1,j<5?'#ffd6e8':(j===5?'#f6a8c8':col))}
  R(x,0,124,AW,28,'#5a2e48')},
 layers:[
  {speed:.35,w:360,h:110,y:42,make(x){const r=rng(12),cs=['#ff6aa8',C.mint,C.guld,'#b88af0','#ff8a5a'];for(let i=0;i<9;i++)lolli(x,20+i*40+r()*10|0,30+r()*26|0,6+r()*4|0,cs[i%5],80);
    for(let i=0;i<7;i++)gumdrop(x,10+i*52+r()*10|0,110,14+r()*8|0,cs[(i+2)%5])}},
  {speed:.7,w:300,h:96,y:56,make(x){cane(x,40,96,56);lolli(x,150,24,14,'#ff5a9a',72);gumdrop(x,230,96,26,C.mint);gumdrop(x,256,96,18,C.guld);cane(x,280,96,40);
    if(XM())for(const[i,j]of[[150,10],[40,34]])R(x,i-6,j,12,2,'#ffffff')}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#e8b070'],[1,'#b07838']]);const r=rng(3);for(let i=0;i<80;i++){const cx=r()*320|0,cy=6+r()*20|0;px(x,cx,cy,'#8a5020');px(x,cx+1,cy,'#f6d098')}
  R(x,0,0,320,4,'#ffd6e8');for(let i=0;i<320;i+=14){ell(x,i+7,4,4,3,'#ffd6e8')}for(let i=0;i<320;i+=5)px(x,i,1,['#ff5a9a','#7ae0c8','#ffd23f','#ffffff'][(i/5|0)%4])}},
 motes:{n:14,col:'rgba(255,230,250,.85)',vy:5,drift:.4}});

/* ---------- SODAVANDSSØEN ---------- */
OD.theme('sodavand',{col:'#f0a020',
 bg(x){TF.sky(x,['#2a1a5a','#5a2a78','#a04a80','#e07a60','#ffb870'],0,100);TF.stars(x,50,81,50);TF.moon(x,270,26,9);
  for(const[mx,mh,c]of[[30,20,'#8a4a8a'],[120,28,'#7a3a7a'],[220,18,'#8a4a8a'],[300,24,'#7a3a7a']])for(let j=0;j<mh;j++){const hw=Math.round(j*1.6);R(x,mx-hw,100-mh+j,hw*2+1,1,j<3?'#f6c8e8':c);if(j>=3)R(x,mx+1,100-mh+j,hw,1,TF.mix(c,'#1a0a3a',.25));if(j>3&&j%4===0)px(x,mx-hw+2,100-mh+j,'#b878b0')}
  gradV(x,0,100,AW,52,[[0,'#ffb860'],[.4,'#f08a2a'],[1,'#c05a14']]);
  for(let j=102;j<152;j+=4)for(let i=(j*5)%13;i<AW;i+=17)R(x,i,j,5,1,'#ffd08a');for(let j=0;j<10;j++)R(x,264-j%3,104+j*4,14,1,'#fff2c8')},
 layers:[
  {speed:.4,w:360,h:60,y:92,make(x){/* øer af kandis med flasker af sukkerglas */for(const[ix,w]of[[40,60],[200,80]]){ell(x,ix,40,w/2,8,'#f6e8d8');ell(x,ix,38,w/2-4,6,'#ffffff');for(let i=0;i<5;i++){const cx=ix-w/3+i*w/6|0;rr(x,cx,14+(i%2)*6,6,24-(i%2)*6,2,['#a8f0e0','#ffd6e8','#fff2a8'][i%3]);px(x,cx+1,16+(i%2)*6,'#ffffff')}}}},
  {speed:.9,draw(x,off,g,t){/* bobler, der stiger op fra søen */for(let i=0;i<14;i++){const r0=(i*73)%101/101,bx=((i*47-off*.9)%340+340)%340-10,by=150-((t*14*(.6+r0)+i*23)%60),rad=1+(i%3);x.fillStyle='rgba(255,236,200,.75)';x.fillRect(bx|0,by|0,rad,rad);if(rad>1){x.fillStyle='#ffffff';x.fillRect(bx|0,by|0,1,1)}}}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#ffd8a0'],[1,'#e8a868']]);R(x,0,0,320,3,'#fff4e0');for(let i=0;i<320;i+=9)ell(x,i+4,2,4,2,'#ffffff');const r=rng(4);for(let i=0;i<70;i++)px(x,r()*320|0,4+r()*24|0,r()<.5?'#fff2d8':'#d08848')}},
 motes:{n:24,col:'rgba(255,244,210,.85)',vy:-16,drift:.2}});

/* ---------- TANDSLOTTET ---------- */
const PH=OD.PORT_HOLES;
let FRAME=null,DOOR=null,INNER=null;
function portParts(){if(FRAME)return;
 FRAME=draw(58,98,x=>{OD.drawPortFrame(x);x.globalCompositeOperation='destination-out';ell(x,29,38,22,12,'#000');R(x,7,38,44,58,'#000');x.globalCompositeOperation='source-over'},'#2a1a4a');
 INNER=draw(44,70,x=>{ell(x,22,10,22,12,'#fff2b0');R(x,0,10,44,60,'#fff2b0');ell(x,22,30,18,26,'#ffffff')});
 DOOR=draw(22,72,x=>{for(let i=0;i<22;i++){const top=Math.round(12-12*Math.sqrt(Math.max(0,1-Math.pow((22-i)/22,2))));R(x,i,top,1,72-top,i%5===4?C.bla2:C.bla);px(x,i,top,'#8a98ff')}
  for(const by of[22,52]){R(x,0,by,22,3,C.guld2);R(x,0,by,22,1,C.guld);for(let i=2;i<21;i+=6)px(x,i,by+1,'#fff4b0')}R(x,18,34,2,6,C.guld);px(x,18,35,'#7a5410');R(x,21,0,1,72,C.bla2)})}
OD.theme('slot',{col:'#fff4a0',
 bg(x){TF.sky(x,['#100a3a','#22186a','#4a2a8a','#8a5ab8','#c8a0e0']);TF.stars(x,140,91,110);TF.moon(x,286,30,12);
  TF.castle(x,180,116,1,{snow:XM()});
  TF.cloud(x,60,128,120,'#8a70c8','#a890e0');TF.cloud(x,200,134,150,'#8a70c8','#a890e0');TF.cloud(x,320,128,110,'#8a70c8','#a890e0');R(x,0,132,AW,20,'#8a70c8')},
 layers:[
  {speed:.4,w:340,h:60,y:92,make(x){for(const[i,w]of[[40,70],[200,90]]){TF.cloud(x,i,52,w,'#a088d8','#bca8ec')}}},
  {speed:.75,w:260,h:100,y:52,make(x){/* tandhvide søjler med vimpler */for(const sx of[40,170]){R(x,sx,20,14,80,'#fbf7ec');R(x,sx+10,20,4,80,'#d8d0e4');R(x,sx,20,1,80,'#ffffff');ell(x,sx+4,20,4,3,'#fbf7ec');ell(x,sx+10,20,4,3,'#fbf7ec');R(x,sx+6,0,1,18,'#c8c8d8');for(let j=0;j<8;j++)R(x,sx+7,1+j,8-j,1,j%2?C.rosa:C.rosa2);ell(x,sx+7,46,3,3,C.guld);px(x,sx+6,45,'#fff4b0')}}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#fbf7ec'],[1,'#d8c8e8']]);for(let i=0;i<320;i+=16){R(x,i,0,1,28,'#e0d4ec');}for(let j=7;j<28;j+=7)R(x,0,j,320,1,'#e8dcf0');R(x,0,0,320,2,C.guld);R(x,0,2,320,1,C.guld2);for(let i=4;i<320;i+=16)px(x,i,1,'#fff4b0')}},
 motes:{n:18,col:'rgba(255,244,170,.85)',vy:-5,drift:.4},
 /* porten: hvert hul lyser, når en nøgle er samlet. Ved sejren går dørene op */
 drawBoss(x,B,g,t){portParts();const inn=Math.max(0,1-B.t/1.4),X=258+Math.round(inn*140),Y=52;
  const k=B.win?Math.min(1,B.win/1.6):0;
  x.drawImage(INNER,X+7,Y+28);
  const dw=Math.max(0,Math.round(22*(1-k)));if(dw>0){x.drawImage(DOOR,0,0,22,72,X+7,Y+26,dw,72);x.save();x.translate(X+51,Y+26);x.scale(-1,1);x.drawImage(DOOR,0,0,22,72,0,0,dw,72);x.restore()}
  x.drawImage(FRAME,X-1,Y-1);
  for(let i=0;i<PH.length;i++){const[hx,hy]=PH[i],on=i<B.hp;if(on){ell(x,X+hx,Y+hy,3,3,C.guld);ell(x,X+hx-.5,Y+hy-.5,1.5,1.5,'#fff4b0');if(Math.sin(t*6+i)>.3){px(x,X+hx,Y+hy-5,'#ffffff');px(x,X+hx+4,Y+hy-2,'#fff2a8')}}}
  if(B.flash>0&&(t*20|0)%2){x.fillStyle='rgba(255,244,170,.5)';x.fillRect(X,Y+26,58,72)}},
 bossWin(x,k,g,t){const X=258,Y=52;const al=(.18*Math.sin(k*Math.PI)).toFixed(2);for(let r=64;r>0;r-=10)ell(x,X+29,Y+62,r,r*1.1,'rgba(255,244,190,'+al+')');
  for(let i=0;i<10;i++){const an=i/10*6.283+t,d=20+k*40;px(x,X+29+Math.cos(an)*d|0,Y+60+Math.sin(an)*d|0,'#ffffff')}}
});
})();
