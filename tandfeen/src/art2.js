/* ============================================================
   TANDFEEN · art2.js (ejes af Opus)
   Fælles byggeklodser til scener og baner (OD.TF), munden til
   børstelegen og børsteuret (OD.defMund) og scenerne til skærmene
   (title, select, map, leg, ur, album, end). Juleudgaven: sne på
   tagene, juletræ og lyskæder, når OD.XMAS er sandt.
   Byen er en neutral dansk by: ingen skilte, adresser eller kendte bygninger.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {AW,AH,R,rr,ell,line,rng,gradV,draw,K,mod}=OD;
const C=OD.TFC,TF=OD.TF,px=TF.px;
const hex=c=>{const n=parseInt(c.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const rgba=(c,a)=>{const A=hex(c);return'rgba('+A.join(',')+','+a+')'};
const XM=()=>OD.XMAS;

/* ---------- himmel, stjerner, måne, skyer og glød ---------- */
const sky=(x,stops,y0=0,y1=AH)=>gradV(x,0,y0,AW,y1-y0,stops.map((c,i)=>[i/(stops.length-1),c]));
function glow(x,cx,cy,r,col,a=.3){for(let k=r;k>0;k-=2)ell(x,cx,cy,k,k,rgba(col,a*(1-k/r)*.5))}
function stars(x,n,seed,yMax,x0=0,x1=AW){const r=rng(seed);for(let i=0;i<n;i++){const sx=x0+(r()*(x1-x0))|0,sy=(r()*yMax)|0,k=r();
 const c=k<.25?'#fff2b0':k<.6?'#ffffff':'#a8b4f0';px(x,sx,sy,c);if(r()<.08){px(x,sx-1,sy,rgba(c,.5));px(x,sx+1,sy,rgba(c,.5));px(x,sx,sy-1,rgba(c,.5));px(x,sx,sy+1,rgba(c,.5))}}}
function moon(x,cx,cy,r){glow(x,cx,cy,r*3,'#cfd8ff',.35);ell(x,cx,cy,r,r,'#fff2c8');ell(x,cx+r*.15,cy-r*.15,r*.85,r*.85,'#fffbea');
 for(const[dx,dy,rr2]of[[-.35,.25,.22],[.2,.45,.14],[.3,-.3,.12],[-.1,-.45,.1]])ell(x,cx+dx*r,cy+dy*r,rr2*r,rr2*r,'#f0e2b4')}
function cloud(x,cx,cy,w,col,top){const h=w*.16;ell(x,cx,cy,w/2,h,col);ell(x,cx-w*.18,cy-h*.7,w*.24,h*1.1,col);ell(x,cx+w*.12,cy-h*.9,w*.2,h*1.2,col);if(top){ell(x,cx-w*.18,cy-h*1.2,w*.16,h*.5,top);ell(x,cx+w*.12,cy-h*1.5,w*.12,h*.5,top)}}
function twinkle(x,t,seed,n,yMax,x0=0,x1=AW){const r=rng(seed);for(let i=0;i<n;i++){const sx=x0+(r()*(x1-x0))|0,sy=(r()*yMax)|0,p=r()*6;const k=Math.sin(t*2.2+p);if(k>.55){px(x,sx,sy,'#ffffff');if(k>.85){px(x,sx-1,sy,'#cfd8ff');px(x,sx+1,sy,'#cfd8ff');px(x,sx,sy-1,'#cfd8ff');px(x,sx,sy+1,'#cfd8ff')}}}}
function sparkle(x,sx,sy,c='#fff2b0',big){px(x,sx,sy,'#ffffff');for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])px(x,sx+dx,sy+dy,c);if(big)for(const[dx,dy]of[[2,0],[-2,0],[0,2],[0,-2]])px(x,sx+dx,sy+dy,rgba(c,.6))}

/* ---------- huse i en neutral dansk by ----------
   o: {wall, roof, lit (andel tændte vinduer), seed, gavl (gavlen mod gaden), bind (bindingsværk), snow, door, night (0 til 1 mørkere), win (vinduesfarve)} */
const NAT='#14224a';
function house(x,X,base,w,h,o={}){const r=rng(o.seed||1),n=o.night==null?.45:o.night;
 const wall=mix(o.wall||'#d8a860',NAT,n),wall2=mix(o.wall||'#d8a860',NAT,n+.15),roof=mix(o.roof||'#b8483a',NAT,n),roof2=mix(o.roof||'#b8483a',NAT,n+.18),trim=mix('#f4efe6',NAT,n*.7),dark=mix('#1a2040',NAT,.2);
 const top=base-h;
 R(x,X,top,w,h,wall);R(x,X,top,1,h,wall2);R(x,X+w-1,top,1,h,wall2);
 let rt;
 if(o.gavl){const gh=Math.round(w*.5);rt=top-gh;for(let j=0;j<gh;j++){const ins=Math.round((gh-j)*(w/2)/gh);R(x,X+ins-1,top-gh+j,w-2*ins+2,1,roof);R(x,X+ins+1,top-gh+j,Math.max(0,w-2*ins-2),1,wall)}
  if(gh>6){const lw=r()<.5;R(x,X+w/2-2,top-gh/2-1,4,4,trim);R(x,X+w/2-1,top-gh/2,2,2,lw?'#ffd86a':dark)}
  if(o.snow)for(let j=0;j<gh;j++){const ins=Math.round((gh-j)*(w/2)/gh);px(x,X+ins-1,top-gh+j,'#f4f8ff');px(x,X+w-ins,top-gh+j,'#f4f8ff')}}
 else{const rh=o.rh||Math.max(6,Math.round(h*.32));rt=top-rh;for(let j=0;j<rh;j++){const ins=Math.round((rh-j)*.8);R(x,X-1+ins,top-rh+j,w+2-2*ins,1,j%2?roof2:roof)}
  if(o.snow){for(let j=0;j<2;j++){const ins=Math.round((rh-j)*.8);R(x,X-1+ins,top-rh+j,w+2-2*ins,1,'#eef4ff')}for(let i=X;i<X+w;i+=3)px(x,i,top-rh+2,'#dce6f8')}
  if(r()<.7){const cx=X+3+(r()*(w-10)|0);R(x,cx,top-rh-4,4,rh+2,mix('#8a4a3a',NAT,n));R(x,cx-1,top-rh-5,6,2,mix('#a85a4a',NAT,n));if(o.snow)R(x,cx-1,top-rh-6,6,1,'#f4f8ff')}
  if(w>26&&r()<.5){const kx=X+w/2-4|0;R(x,kx,top-rh+1,8,rh-1,wall);for(let j=0;j<4;j++)R(x,kx-1+j,top-rh-3+j,10-2*j,1,roof);R(x,kx+2,top-rh+3,4,4,trim);R(x,kx+3,top-rh+4,2,2,r()<.5?'#ffd86a':dark)}}
 if(o.bind){const tb=mix('#3a2a26',NAT,n*.6);for(let i=X+1;i<X+w-1;i+=6)R(x,i,top,1,h,tb);for(let j=top;j<base;j+=11)R(x,X,j,w,1,tb)}
 /* vinduer med hvide rammer og sprosser */
 const lit=o.lit==null?.35:o.lit,ww=5,wh=7;
 for(let wy=top+4;wy<base-wh-(o.door?3:1);wy+=11)for(let wx=X+3;wx<=X+w-ww-2;wx+=9){if(o.bind&&((wx-X-1)%6===0))continue;
  const on=r()<lit;R(x,wx-1,wy-1,ww+2,wh+2,trim);R(x,wx,wy,ww,wh,on?(o.win||'#ffd86a'):dark);if(on){R(x,wx,wy,ww,1,'#fff2c0');}R(x,wx+2,wy,1,wh,trim);R(x,wx,wy+3,ww,1,trim);
  if(on&&o.xmasWin&&r()<.4){px(x,wx+1,wy+5,'#e83a4a');px(x,wx+3,wy+4,'#3ad46a')}}
 if(o.door){const dx=X+(w/2|0)-3;R(x,dx-1,base-11,8,11,trim);R(x,dx,base-10,6,10,mix(o.door,NAT,n*.7));px(x,dx+4,base-5,C.guld);R(x,dx-2,base-1,10,1,mix('#8a8c98',NAT,n))}
 return rt}
/* en række huse fra x0 til x1. pal: liste af [væg, tag] */
const PAL=[['#e8b84a','#b8483a'],['#c8583a','#5a3a34'],['#e8dcc0','#b8483a'],['#9ab8d8','#4a4a5a'],['#f0d890','#a84a3a'],['#c89a7a','#3a3a4a'],['#e89a6a','#7a3a2a'],['#d8e0c8','#a8483a']];
function town(x,seed,x0,x1,base,o={}){const r=rng(seed);let X=x0;while(X<x1){const w=(o.wmin||22)+(r()*(o.wvar||14)|0),h=(o.hmin||26)+(r()*(o.hvar||20)|0),p=(o.pal||PAL)[r()*(o.pal||PAL).length|0];
 house(x,X,base,w,h,Object.assign({},o,{wall:p[0],roof:p[1],seed:(seed*31+X)|0,gavl:r()<(o.gavlP==null?.35:o.gavlP),bind:r()<(o.bindP||0),door:o.doors?(r()<.5?'#5a3a2a':'#2a5a6a'):null}));X+=w+(o.gap==null?1:o.gap)}}
function silhouette(x,seed,x0,x1,base,hmin,hvar,col,win,lit=.3){const r=rng(seed);let X=x0;while(X<x1){const w=16+(r()*16|0),h=hmin+(r()*hvar|0),roof=5+(r()*5|0);R(x,X,base-h,w,h,col);
 if(r()<.6)for(let j=0;j<roof;j++){const ins=Math.round((roof-j)*(w/2)/roof);R(x,X+ins,base-h-roof+j,w-2*ins,1,col)}else R(x,X+2,base-h-2,w-4,2,col);
 if(r()<.5)R(x,X+3+(r()*(w-8)|0),base-h-roof-1,3,roof,col);
 for(let wy=base-h+4;wy<base-4;wy+=7)for(let wx=X+3;wx<X+w-4;wx+=6)if(r()<lit)R(x,wx,wy,2,3,win);X+=w+(r()*2|0)}}
function lamp(x,lx,base,h=40,on=true){R(x,lx,base-h,2,h,'#2a3048');R(x,lx-1,base-2,4,2,'#2a3048');R(x,lx-3,base-h-1,8,2,'#2a3048');R(x,lx-2,base-h+1,6,4,on?'#ffe89a':'#4a5070');R(x,lx-2,base-h+1,6,1,'#2a3048');if(on){px(x,lx,base-h+2,'#ffffff');glow(x,lx+1,base-h+3,16,'#ffe8a0',.5)}}
function tree(x,tx,base,h,seed,cols=['#1e4a3a','#24563e','#2e6a48'],hi='#4a8a5a'){const r=rng(seed);R(x,tx-1,base-h*.45,3,h*.45,'#3a2a22');px(x,tx-1,base-h*.45,'#4a3a2a');
 for(let i=0;i<8;i++){const bx=tx+(r()-.5)*h*.5,by=base-h*.5-r()*h*.45,rad=h*.14+r()*h*.1;ell(x,bx,by,rad,rad*.9,cols[r()*cols.length|0])}
 for(let i=0;i<14;i++)px(x,tx+(r()-.5)*h*.6|0,base-h*.55-r()*h*.4|0,hi)}
function xmasTree(x,tx,base,h){for(let j=0;j<h;j++){const hw=Math.round(j*.42)+1;R(x,tx-hw,base-h-3+j,hw*2+1,1,(j>>2)%2?'#246a3a':'#2f7a44')}R(x,tx-1,base-3,3,3,'#6a4a26');
 const r=rng(tx);for(let i=0;i<h*.6;i++){const j=4+(r()*(h-4)|0),hw=Math.round(j*.42);px(x,tx+Math.round((r()*2-1)*hw),base-h-3+j,['#ff3a3a','#ffd23f','#3ab4ff','#ffffff'][i%4])}
 for(const[dx,dy]of[[0,-1],[-1,0],[0,0],[1,0],[0,1]])px(x,tx+dx,base-h-4+dy,'#ffd23f')}
function garland(x,x0,x1,y0,sag=4,per=36){const cols=['#ff3a3a','#ffd23f','#3ad46a','#3ab4ff'];for(let i=x0;i<=x1;i++){const t=((i-x0)%per)/per,y=Math.round(y0+sag*Math.sin(t*Math.PI));px(x,i,y,'#22301e');if((i-x0)%5===2)px(x,i,y+1,cols[(i/5|0)%4])}}
/* fliser (badeværelset) */
function tiles(x,x0,y0,w,h,c1,c2,s=10,hi){R(x,x0,y0,w,h,c1);for(let j=y0;j<y0+h;j+=s)R(x,x0,j,w,1,c2);for(let i=x0;i<x0+w;i+=s)R(x,i,y0,1,h,c2);if(hi)for(let j=y0+2;j<y0+h;j+=s)for(let i=x0+2;i<x0+w;i+=s)px(x,i,j,hi)}
/* Tandslottet: hvidt slot med tandformede tårne, rosa spir og guld */
function castle(x,cx,base,s=1,o={}){const W='#fbf7ec',W2='#d8d0e4',W3='#ffffff',Rz=C.rosa2,Rz2='#c05a8e';
 const tower=(tx,tw,th,spire)=>{R(x,tx,base-th,tw,th,W);R(x,tx+tw-Math.max(1,tw/4|0),base-th,Math.max(1,tw/4|0),th,W2);R(x,tx,base-th,1,th,W3);
  /* tandformet top: to små buler */
  ell(x,tx+tw*.28,base-th,tw*.3,tw*.22,W);ell(x,tx+tw*.72,base-th,tw*.3,tw*.22,W);
  if(spire){const sh=Math.round(tw*1.1);for(let j=0;j<sh;j++){const hw=Math.round((j/sh)*(tw/2+1));R(x,tx+tw/2-hw,base-th-sh-1+j,hw*2,1,j%3?Rz:Rz2)}R(x,tx+tw/2,base-th-sh-6,1,6,'#c8c8d8');R(x,tx+tw/2+1,base-th-sh-6,4,3,C.bla);px(x,tx+tw/2,base-th-sh-7,C.guld)}
  for(let wy=base-th+6;wy<base-8;wy+=Math.max(8,tw)){R(x,tx+tw/2-1,wy,3,4,'#ffd86a');px(x,tx+tw/2,wy+4,W)}};
 const k=s;glow(x,cx,base-40*k,60*k,'#e0d0ff',.35);
 tower(cx-34*k|0,12*k|0,52*k|0,true);tower(cx+22*k|0,12*k|0,52*k|0,true);
 R(x,cx-24*k,base-36*k,48*k,36*k,W);R(x,cx-24*k,base-36*k,48*k,1,W3);for(let i=0;i<6;i++)R(x,cx-24*k+i*8*k,base-40*k,5*k,4*k,W);
 tower(cx-8*k|0,16*k|0,66*k|0,true);
 tower(cx-46*k|0,10*k|0,32*k|0,false);tower(cx+36*k|0,10*k|0,32*k|0,false);
 /* port */
 if(!o.noGate){ell(x,cx,base-14*k,7*k,6*k,C.bla2);R(x,cx-7*k,base-14*k,14*k,14*k,C.bla2);ell(x,cx,base-14*k,6*k,5*k,C.bla);R(x,cx-6*k,base-14*k,12*k,14*k,C.bla);R(x,cx,base-19*k,1,19*k,C.bla2);px(x,cx-2,base-8*k,C.guld);px(x,cx+2,base-8*k,C.guld)}
 for(const wx of[-18,12])R(x,cx+wx*k,base-26*k,5*k,7*k,'#ffd86a');
 if(o.snow){R(x,cx-24*k,base-41*k,48*k,1,'#ffffff')}}
Object.assign(TF,{mix,rgba,sky,glow,stars,moon,cloud,twinkle,sparkle,house,town,silhouette,lamp,tree,xmasTree,garland,tiles,castle,PAL,NAT});

/* ============ MUNDEN ============
   Venlig, åben mund set forfra som i et spejl. 10 tænder foroven og 10 forneden.
   Plak er gullige pletter og små søde bakterier, der forsvinder, når man børster. */
const UP=[[26,12,25],[38,13,28],[51,14,31],[65,16,34],[81,19,37],[100,19,37],[119,16,34],[135,14,31],[149,13,28],[162,12,25]];
const LO=[[28,12,22],[40,13,24],[53,14,26],[67,15,28],[82,18,30],[100,18,30],[118,15,28],[133,14,26],[147,13,24],[160,12,22]];
function toothF(x,tx,ty,w,h,down){const W='#fbf8f0',S='#d6dae8',H='#ffffff';rr(x,tx,ty,w,h,4,S);rr(x,tx,ty,w-2,h-1,4,W);R(x,tx+2,ty+(down?4:2),2,h-8,H);
 if(!down){R(x,tx+3,ty+h-3,w-7,1,'#ffffff')}else{R(x,tx+3,ty+2,w-7,1,'#ffffff')}}
const MINI=[draw(9,8,x=>{ell(x,4.5,4.5,4,3.4,'#4ea43a');ell(x,4.5,4.2,3.6,3,'#86d650');R(x,2,3,2,2,'#ffffff');R(x,5,3,2,2,'#ffffff');px(x,2,4,'#1a2a14');px(x,5,4,'#1a2a14');R(x,3,6,3,1,'#4a1a2a');px(x,1,0,'#4ea43a');px(x,7,0,'#4ea43a');px(x,2,1,'#4ea43a');px(x,6,1,'#4ea43a')}),
 draw(9,8,x=>{ell(x,4.5,4.5,4,3.4,'#7a4ac4');ell(x,4.5,4.2,3.6,3,'#b682ee');R(x,2,3,2,2,'#ffffff');R(x,5,3,2,1,'#24123a');px(x,2,4,'#24123a');R(x,3,6,3,1,'#4a1a2a');px(x,4,0,'#7a4ac4');px(x,4,1,'#7a4ac4')})];
const PLAK=[0,1,2,3].map(k=>{const r=rng(91+k*17),q=[{x:22,y:14},{x:102,y:14},{x:22,y:66},{x:102,y:66}][k],out=[];for(let i=0;i<14;i++)out.push([q.x+4+r()*64|0,q.y+(k<2?14:4)+r()*20|0,4+(r()*4|0),2+(r()*3|0)]);return out});
OD.defMund({w:200,h:120,
 kvarter:[{x:22,y:12,w:76,h:42},{x:102,y:12,w:76,h:42},{x:22,y:66,w:76,h:42},{x:102,y:66,w:76,h:42}],
 base(x){
  /* læber */
  rr(x,0,4,200,112,46,'#b83a58');rr(x,0,2,200,112,46,'#e05a74');rr(x,4,0,192,40,30,'#e86a82');R(x,40,2,40,2,'#ff9aac');R(x,130,3,24,2,'#ff9aac');rr(x,60,108,80,4,2,'#f07a90');
  /* mundhule */
  rr(x,9,8,182,102,40,'#4a1028');rr(x,14,14,172,90,36,'#3a0a20');
  /* tunge */
  ell(x,100,96,62,18,'#c84a62');ell(x,100,94,58,16,'#f0788a');ell(x,86,90,26,5,'#ff9aac');R(x,99,84,2,18,'#d85a72');
  /* gummer */
  rr(x,14,8,172,18,9,'#f28aa0');rr(x,16,94,168,16,8,'#f28aa0');
  for(const[tx,w,h]of UP)toothF(x,tx,15+(37-h)*.25|0,w-1,h,false);
  for(const[tx,w,h]of LO)toothF(x,tx,104-h-(30-h)*.3|0,w-1,h,true);
  /* gummen buer ned mellem tænderne */
  for(const[tx,w]of UP){ell(x,tx+w/2-1,15,w/2,4,'#f28aa0');px(x,tx+w/2|0,17,'#ffb0c0')}
  for(const[tx,w]of LO){ell(x,tx+w/2-1,104,w/2,3.5,'#f28aa0')}
  R(x,20,9,160,1,'#ffb0c0');
  /* mundvige */
  ell(x,8,58,4,6,'#8a1a38');ell(x,192,58,4,6,'#8a1a38')},
 plak(x,k,ren,t){const L=PLAK[k],n=Math.ceil((1-ren)*L.length);
  for(let i=0;i<n;i++){const[a,b,w,h]=L[i];x.fillStyle='rgba(226,200,92,.88)';x.fillRect(a,b,w,h);x.fillStyle='rgba(250,236,160,.9)';x.fillRect(a+1,b,Math.max(1,w-3),1)}
  const q=this.kvarter[k],g=Math.ceil((1-ren)*3);for(let i=0;i<g;i++){const gx=q.x+8+i*24,gy=q.y+(k<2?22:6)+Math.round(Math.sin(t*4+i*1.7+k)*3);x.drawImage(MINI[(i+k)%2],gx,gy)}}
});

/* ============ SCENER ============ */
/* ---------- startskærm: natten over en neutral dansk by ---------- */
OD.scene('title',{
 bg(x){sky(x,['#08102c','#0e1c44','#16305e','#22447a','#2c5288'],0,160);stars(x,150,5,110);moon(x,272,40,13);
  cloud(x,150,92,90,'#1e3462','#2a4478');cloud(x,40,104,70,'#1c3060','#26406e');cloud(x,250,76,60,'#1e3462','#2c4a80');
  silhouette(x,8,-4,330,150,24,26,'#142450','#e8b45a',.25);
  town(x,21,-6,330,180,{night:.42,lit:.5,hmin:30,hvar:22,wmin:24,wvar:16,snow:XM(),xmasWin:XM(),doors:true,bindP:.2,gavlP:.4});
  /* gadelygter foran husene */
  for(const lx of[70,190,300])lamp(x,lx,180,30);
  if(XM()){xmasTree(x,150,180,22);garland(x,0,AW,150,4,40)}},
 anim(x,t){twinkle(x,t,33,26,100);
  /* røg fra en skorsten */
  for(let i=0;i<5;i++){const k=mod(t*.25+i/5,1);ell(x,214+k*10+Math.sin(t+i)*2,118-k*26,1+k*3,1+k*2,'rgba(200,210,240,'+(.35*(1-k)).toFixed(2)+')')}}});

/* ---------- vælg din tandfe: rolig nattehimmel ---------- */
OD.scene('select',{
 bg(x){sky(x,['#0a1230','#142250','#24306a','#3a3a80'],0,AH);stars(x,120,9,120);moon(x,300,18,9);
  cloud(x,40,170,140,'#2a3070','#343c84');cloud(x,200,176,180,'#2a3070','#343c84');cloud(x,300,160,90,'#262c66','#323a80');
  R(x,0,172,AW,8,'#2a3070')},
 anim(x,t){twinkle(x,t,9,18,AH)}});

/* ---------- kortet over de tre verdener ---------- */
const DOTS=[[30,104],[60,80],[90,104],[132,80],[162,104],[192,80],[236,104],[266,80],[296,54]];
OD.scene('map',{
 bg(x){sky(x,['#08102c','#0e1c44','#1a2c5c','#22386a'],0,AH);stars(x,90,21,60);moon(x,20,14,6);
  /* verden 1: hjemme. Grøn bakke med huset */
  ell(x,60,118,62,46,'#1e4a3a');ell(x,60,120,58,42,'#2a6a48');ell(x,48,92,30,6,'#348a58');
  house(x,42,72,36,24,{wall:'#e8dcc0',roof:'#c8483a',night:.25,lit:.7,seed:4,door:'#5a3a2a',snow:XM()});
  tree(x,20,92,22,3,['#1e5a3a','#2a7048'],'#5aa070');tree(x,96,90,18,4,['#1e5a3a','#2a7048'],'#5aa070');
  for(let i=0;i<20;i++){const r=rng(i+40);px(x,10+r()*100|0,96+r()*30|0,r()<.5?'#e8e070':'#f6a8c8')}
  /* verden 2: byen om natten med havnen */
  ell(x,162,126,56,46,'#1a2448');ell(x,162,128,52,42,'#26325c');
  town(x,7,114,212,76,{night:.4,lit:.55,hmin:18,hvar:10,wmin:14,wvar:8,snow:XM(),gavlP:.5});
  R(x,174,108,40,24,'#1c3a6a');for(let i=176;i<212;i+=4)px(x,i,110+(i%3),'#5a8ad0');R(x,180,104,14,3,'#e8dcc0');R(x,186,96,1,8,'#8a6a4a');for(let j=0;j<6;j++)R(x,187,97+j,j,1,'#ffffff');
  lamp(x,148,100,14);
  /* verden 3: feernes land. Slikbakker, slikkepinde og Tandslottet */
  ell(x,268,128,58,52,'#5a2a6a');ell(x,268,130,54,48,'#8a3a8a');ell(x,252,96,30,8,'#a85aa0');
  for(const[lx,ly,c]of[[222,90,'#ff6aa8'],[250,72,C.mint],[282,96,C.guld],[312,88,'#b88af0'],[226,118,C.mint]]){R(x,lx,ly,1,14,'#fbf7ec');ell(x,lx,ly,4,4,c);ell(x,lx,ly,2,2,'#ffffff')}
  castle(x,296,52,.5,{snow:XM()});
  /* stien mellem banerne */
  for(let i=0;i<8;i++){const[a,b]=DOTS[i],[c2,d]=DOTS[i+1],n=Math.hypot(c2-a,d-b)/4|0;for(let k=1;k<n;k++){const sx=a+(c2-a)*k/n,sy=b+(d-b)*k/n;R(x,sx|0,sy|0,2,2,'#2a1a0a');R(x,sx|0,(sy|0)-1,2,2,'#ffe28a')}}
  /* bundpanelet */
  gradV(x,0,132,AW,48,[[0,'#16204a'],[1,'#0a1030']]);R(x,0,132,AW,1,'#3a4a8a')},
 anim(x,t){twinkle(x,t,21,10,40);for(let i=0;i<4;i++){const k=Math.sin(t*2+i*1.4);if(k>.3)sparkle(x,250+i*18,58+(i%2)*14,'#ffd6f0')}}});

/* ---------- børstelegen: badeværelset tæt på ---------- */
function bathWall(x,c1,c2,band){tiles(x,0,0,AW,150,c1,c2,12,'#ffffff');R(x,0,84,AW,6,band);R(x,0,84,AW,1,'#ffffff');for(let i=0;i<AW;i+=12)R(x,i,84,1,6,mix(band,'#000000',.25))}
OD.scene('leg',{
 bg(x){bathWall(x,'#d4f0ea','#b0dcd4',C.bla);
  glow(x,160,90,110,'#ffffff',.5);
  /* håndklæde og krog i hjørnerne */
  R(x,8,20,3,3,'#a8b0c0');rr(x,4,23,12,40,3,C.rosa);for(let j=27;j<63;j+=5)R(x,4,j,12,1,C.rosa2);R(x,4,58,12,2,'#ffffff');
  R(x,306,20,3,3,'#a8b0c0');rr(x,302,23,12,40,3,C.mint);for(let j=27;j<63;j+=5)R(x,302,j,12,1,C.mint2);R(x,302,58,12,2,'#ffffff');
  /* vask forneden */
  R(x,0,152,AW,28,'#f4f0e6');R(x,0,152,AW,2,'#ffffff');R(x,0,160,AW,1,'#d8d2c4');gradV(x,0,161,AW,19,[[0,'#e8e2d4'],[1,'#c8c0b0']]);
  R(x,20,140,10,12,C.rosa);R(x,20,140,10,2,C.rosaL);R(x,22,128,2,13,C.bla);R(x,21,125,4,4,'#ffffff');R(x,26,130,2,11,C.mint2);R(x,25,127,4,4,'#ffffff');
  R(x,290,144,18,8,'#fbf7ec');R(x,292,146,12,4,C.bla);R(x,286,145,4,6,C.bla2)}});

/* ---------- børsteuret: badeværelse om aftenen ---------- */
OD.scene('ur',{
 bg(x){sky(x,['#1a2a5a','#24386e'],0,AH);tiles(x,0,0,AW,AH,'#22346a','#1a2a5a',14);for(let j=2;j<AH;j+=14)for(let i=2;i<AW;i+=14)px(x,i,j,'#30458a');
  /* vindue med nattehimmel bag nedtællingen */
  rr(x,226,24,90,78,6,'#3a4c8a');gradV(x,230,28,82,70,[[0,'#08102c'],[1,'#16305e']]);stars(x,20,7,60,232,310);
  glow(x,120,104,100,'#5e70f6',.45);
  R(x,0,166,AW,14,'#2a3a72');R(x,0,166,AW,1,'#4a5ca0');
  for(let i=0;i<10;i++){const r=rng(i+3);sparkle(x,r()*AW|0,4+r()*30|0,'#a8b4ff')}},
 anim(x,t){twinkle(x,t,5,10,40)}});

/* ---------- tandalbummet: en lys opslagstavle ---------- */
OD.scene('album',{
 bg(x){sky(x,['#2a2060','#4a3a8a','#6a4a9a'],0,AH);stars(x,40,4,28);
  rr(x,14,30,292,116,10,'#c89a5a');rr(x,16,32,288,112,9,'#fbf3e0');rr(x,20,36,280,104,7,'#fff8ea');
  for(let j=40;j<140;j+=8)for(let i=24;i<298;i+=8)px(x,i+(j%16?4:0),j,'#f4e8cc');
  /* tape i hjørnerne og små tegninger mellem pladserne */
  for(const[i,j]of[[18,30],[290,30],[18,136],[290,136]]){R(x,i,j,12,5,'rgba(246,168,200,.8)')}
  for(const[i,j,c]of[[78,44,C.guld],[132,128,C.rosa2],[186,44,C.mint2],[240,128,C.bla],[24,86,C.guld],[296,86,C.rosa2]])sparkle(x,i,j,c,true);
  R(x,0,148,AW,32,'#2a2060')}});

/* ---------- slutskærmen ved Tandslottet ---------- */
OD.scene('end',{
 bg(x){sky(x,['#1a1050','#3a2878','#6a3c98','#c070b0','#f0a8c0'],0,AH);stars(x,90,6,90);
  for(let i=0;i<5;i++){const c=['#ff8a8a','#ffd23f','#7ae0c8','#8ab0ff','#c08af0'][i];for(let a=Math.PI;a<Math.PI*2;a+=.006){px(x,160+Math.cos(a)*(150-i*3)|0,184+Math.sin(a)*(120-i*3)|0,rgba(c,.35))}}
  castle(x,160,166,1.6,{snow:XM()});
  cloud(x,40,170,120,'#f4e0f4','#ffffff');cloud(x,270,172,130,'#f4e0f4','#ffffff');R(x,0,170,AW,10,'#f4e0f4');
  cloud(x,60,70,50,'#c8a0d8','#e0c0e8');cloud(x,270,60,60,'#c8a0d8','#e0c0e8')},
 anim(x,t){twinkle(x,t,2,22,100);for(let i=0;i<6;i++){const k=Math.sin(t*2.4+i*1.1);if(k>.4)sparkle(x,110+i*20,70+(i%3)*8,'#ffe8a8',k>.8)}}});
})();
