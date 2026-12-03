/* ============================================================
   FODRETID I ZOO · art2.js (Opus)
   Dyrene (venter, blink, glad, nej tak og ikon), quizbilleder
   og baggrundene til skærmene. Alle dyr ser mod VENSTRE.
   De fire store billeder af et dyr har samme størrelse, og hovedet
   står samme sted. "Nej tak": hovedet løftes og drejes lidt væk, og
   øjnene lukkes. "Glad": glade øjne, åben mund, halen op.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {AW,AH,R,rr,ell,line,draw,sp,rng,mod,gradV,INK,DARK,YEL,K}=OD;
const def=OD.def,px=OD.px,tl=OD.tl;
const E='#1a1210',WH='#ffffff',PINK='#f08aa0',MOUTH='#8a2a3a';
/* øjne: åbent (2x2 med glimt), glad (bue) og lukket (streg) */
const eye=(x,ex,ey,m,c=E,big)=>{if(m==='g'){px(x,ex,ey+1,c);px(x,ex+1,ey,c);px(x,ex+2,ey+1,c)}else if(m==='n'||m==='b'){R(x,ex,ey+1,big?3:2,1,c)}else{R(x,ex,ey,2,2,c);px(x,ex,ey,WH);if(big)px(x,ex+1,ey+2,c)}};
const MOODS=['v','b','g','n'];
/* registrerer de fire billeder. fn(m) tegner. anker i det færdige billede */
function dyr(id,fn,anker){const c={v:fn('v'),b:fn('b'),g:fn('g'),n:fn('n')};
 def('a_'+id,c.v);def('a_'+id+'_b',c.b);def('a_'+id+'_glad',c.g);def('a_'+id+'_nej',c.n);OD.anker('a_'+id,anker)}

/* ---------- RØD PANDA ---------- */
dyr('rpanda',m=>draw(34,22,x=>{
 const R1='#c8502a',R2='#e47442',R3='#8e3418',DK='#2a1410',D2='#4a2418',W='#fbf4e6';
 const tu=m==='g'?-2:m==='b'?1:0,dx=m==='n'?1:0,dy=m==='n'?-1:0;
 /* hale med ringe */
 for(let k=0;k<11;k++){const t=k/10,cx=25+t*6.5,cy=13-t*8+tu*t;ell(x,cx,cy,2.7,2.5,(k>>1)%2?R3:R2)}
 px(x,31,4+tu,'#f8a070');
 /* bagben */
 R(x,23,14,3,7,D2);R(x,27,13,3,8,DK);R(x,27,20,4,1,DK);R(x,22,20,4,1,D2);
 /* krop */
 ell(x,18,11,9.4,5,R1);ell(x,18,8.6,8,2.4,R2);R(x,11,14,14,2,DK);px(x,14,8,'#f8a070');px(x,20,7,'#f8a070');
 for(const i of[13,17,21,25])px(x,i,10,'#b04422');
 /* forben */
 R(x,13,13,3,8,D2);R(x,9,13,3,8,DK);R(x,8,20,4,1,DK);R(x,12,20,4,1,D2);
 /* hoved */
 const hx=8+dx,hy=8+dy;
 R(x,hx-6,hy-6,3,1,W);R(x,hx-6,hy-5,4,2,R1);px(x,hx-5,hy-5,DK);R(x,hx-5,hy-4,2,1,DK);px(x,hx-6,hy-7,W);
 R(x,hx+2,hy-6,3,1,W);R(x,hx+1,hy-5,4,2,R1);px(x,hx+3,hy-5,DK);R(x,hx+2,hy-4,2,1,DK);px(x,hx+4,hy-7,W);
 ell(x,hx,hy,6,5,R1);ell(x,hx+1,hy-2,4,2,R2);
 /* hvid maske */
 ell(x,hx-3,hy+2.4,3.4,2.2,W);ell(x,hx+3,hy+2,1.8,1.6,W);R(x,hx-4,hy-3,2,1,W);R(x,hx,hy-3,2,1,W);
 /* "tårer" */
 R(x,hx-3,hy+1,1,2,R3);R(x,hx+1,hy+1,1,2,R3);
 const fx=dx;eye(x,hx-4+fx,hy-1,m);eye(x,hx+fx,hy-1,m);
 R(x,hx-7+fx,hy+2,2,2,DK);px(x,hx-7+fx,hy+2,'#5a3a30');
 if(m==='g'){R(x,hx-5+fx,hy+4,3,2,MOUTH);px(x,hx-4+fx,hy+5,PINK);px(x,hx-1,hy+3,PINK);px(x,hx+3,hy+3,PINK)}
 else if(m==='n'){R(x,hx-4+fx,hy+4,2,1,D2)}
 else{px(x,hx-5,hy+4,D2);px(x,hx-4,hy+5,D2);px(x,hx-3,hy+4,D2)}
},'#1e0c08'),{boble:[8,1],hue:[9,3]});

/* ---------- TIGER ---------- */
dyr('tiger',m=>draw(42,24,x=>{
 const O='#f0862a',O2='#ffa64a',O3='#c86418',C='#fbecd0',S='#2a1a14';
 const tu=m==='g'?-2:m==='b'?2:0,dx=m==='n'?1:0,dy=m==='n'?-1:0;
 /* hale */
 const tp=[[36,11],[38,9],[39,6],[40,3+tu],[39,1+tu]];for(let k=0;k<tp.length-1;k++)tl(x,tp[k][0],tp[k][1],tp[k+1][0],tp[k+1][1],2,O);
 R(x,39,1+tu,2,2,S);px(x,38,6,S);px(x,39,8,S);
 /* bagben */
 R(x,31,15,4,8,O3);R(x,34,14,4,9,O);R(x,30,22,5,1,C);R(x,34,22,5,1,C);
 /* krop */
 ell(x,24,12,13,6.4,O);ell(x,24,9.4,11,3,O2);ell(x,23,16,10,2,C);
 for(const[i,j,h]of[[14,7,5],[18,6,6],[22,6,7],[26,6,6],[30,7,6],[33,8,5]]){R(x,i,j,1,h,S);px(x,i+1,j+h-1,S);px(x,i-1,j,S)}
 R(x,35,9,1,3,S);
 /* forben */
 R(x,15,15,4,8,O3);R(x,11,15,4,8,O);R(x,10,22,5,1,C);R(x,15,22,5,1,C);R(x,11,18,1,1,S);R(x,14,19,1,1,S);
 /* hoved */
 const hx=9+dx,hy=10+dy;
 ell(x,hx-4,hy-6,1.8,1.8,O);ell(x,hx+4,hy-6,1.8,1.8,O);px(x,hx-4,hy-6,S);px(x,hx+4,hy-6,S);px(x,hx-5,hy-7,C);px(x,hx+3,hy-7,C);
 ell(x,hx,hy,7,6,O);ell(x,hx,hy-3,5,2.4,O2);
 /* kinder og snude */
 ell(x,hx-6,hy+2,2.6,3,C);ell(x,hx+6,hy+2,2.4,3,C);ell(x,hx-1,hy+3,4,2.8,C);
 /* striber */
 R(x,hx-1,hy-5,1,3,S);R(x,hx-3,hy-5,1,2,S);R(x,hx+1,hy-5,1,2,S);R(x,hx+5,hy-2,2,1,S);R(x,hx+6,hy,1,1,S);R(x,hx-7,hy-1,2,1,S);
 const fx=dx;eye(x,hx-4+fx,hy-2,m,'#2a1a10');eye(x,hx+1+fx,hy-2,m,'#2a1a10');if(m==='v'){px(x,hx-3+fx,hy-1,'#d8a020');px(x,hx+2+fx,hy-1,'#d8a020')}
 R(x,hx-3+fx,hy+1,3,2,'#e07080');px(x,hx-2+fx,hy+3,S);
 if(m==='g'){R(x,hx-4+fx,hy+4,5,2,MOUTH);R(x,hx-3+fx,hy+5,3,1,PINK)}
 else if(m==='n'){R(x,hx-3+fx,hy+4,3,1,O3)}
 else{px(x,hx-3,hy+4,O3);px(x,hx-1,hy+4,O3)}
 for(const k of[-1,1])px(x,hx-5+(k>0?0:-1),hy+2+k,'#a87850');
},'#1e0e06'),{boble:[9,2],hue:[10,4]});

/* ---------- ELEFANT (asiatisk) ---------- */
dyr('elefant',m=>draw(42,34,x=>{
 const G='#8a92a6',G2='#a6aec0',G3='#6c7488',G4='#565e72',P='#d8a8b0',N='#e8e4d8';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0;
 /* hale */
 const ts=m==='b'?1:0;line(x,40,13,41,22+ts,G3);R(x,40,22+ts,2,3,G4);
 /* bagben */
 R(x,31,22,5,11,G3);R(x,36,21,5,12,G);R(x,36,21,1,12,G2);for(const i of[31,36])R(x,i,32,5,1,G4);for(const i of[32,34,37,39])px(x,i,31,N);
 /* krop */
 ell(x,26,15,14.6,10.4,G);ell(x,26,10,12,4.6,G2);ell(x,27,22,12,3,G3);
 for(const[i,j]of[[20,14],[28,12],[33,16],[24,19],[31,20]])R(x,i,j,2,1,G3);
 /* forben */
 R(x,13,21,5,12,G3);R(x,18,21,6,12,G);R(x,18,21,1,12,G2);for(const i of[13,18])R(x,i,32,6,1,G4);for(const i of[14,16,19,21])px(x,i,31,N);
 /* hoved med to buler i panden */
 const hx=11+dx,hy=11+dy;
 ell(x,hx+1,hy,8,8,G);ell(x,hx-1,hy-6,3.4,2.4,G2);ell(x,hx+3,hy-6,3.4,2.4,G2);R(x,hx,hy-8,1,2,G3);
 /* øre: lille og flad mod hovedet, lyse pletter i kanten */
 const ew=m==='g'?1:0;
 ell(x,hx+7+ew,hy+1,4.6+ew,6.8,G3);ell(x,hx+7.4+ew,hy+.6,3.6+ew,5.6,G);line(x,hx+3,hy-5,hx+3,hy+7,G4);
 for(const[i,j]of[[hx+10+ew,hy-3],[hx+11+ew,hy],[hx+10+ew,hy+4],[hx+9+ew,hy+6]])px(x,i,j,P);
 /* snabel: tyk ved hovedet og smallere ned mod spidsen */
 const sn=m==='g'?[[hx-6,hy+3],[hx-9,hy+7],[hx-10,hy+11],[hx-9,hy+14],[hx-7,hy+13],[hx-6,hy+11]]:m==='n'?[[hx-5,hy+3],[hx-6,hy+9],[hx-6,hy+15],[hx-5,hy+19],[hx-3,hy+20]]:[[hx-6,hy+3],[hx-8,hy+9],[hx-9,hy+15],[hx-9,hy+19],[hx-7,hy+21]];
 const NS=24;for(let k=0;k<=NS;k++){const t=k/NS*(sn.length-1),a=Math.floor(Math.min(t,sn.length-2)),f=t-a,cx=sn[a][0]+(sn[a+1][0]-sn[a][0])*f,cy=sn[a][1]+(sn[a+1][1]-sn[a][1])*f,r=3-k/NS*1.5;ell(x,cx,cy,r,r,G)}
 for(let k=2;k<=NS;k+=3){const t=k/NS*(sn.length-1),a=Math.floor(Math.min(t,sn.length-2)),f=t-a,cx=sn[a][0]+(sn[a+1][0]-sn[a][0])*f,cy=sn[a][1]+(sn[a+1][1]-sn[a][1])*f;px(x,Math.round(cx),Math.round(cy),G3)}
 const tip=sn[sn.length-1];ell(x,tip[0],tip[1],1.6,1.4,G3);px(x,tip[0],tip[1],P);
 ell(x,hx-5,hy+2,2.6,2.6,G);px(x,hx-6,hy+4,P);px(x,hx-4,hy+5,P);
 /* øje */
 eye(x,hx-3+dx,hy-2,m,'#2a1a14');if(m==='v'){px(x,hx-4,hy-3,G4)}
 if(m==='g'){R(x,hx-1,hy+4,3,2,MOUTH);px(x,hx,hy+5,PINK)}else{R(x,hx-1,hy+5,2,1,G4)}
 /* små stødtænder */
 R(x,hx-2,hy+5,1,2,N);
},'#262a36'),{boble:[11,1],hue:[12,3]});

/* ---------- GIRAF ---------- */
dyr('giraf',m=>draw(32,34,x=>{
 const Y='#f2c870',Y2='#fbe2a8',B='#c0682a',B2='#9a4e1c',D='#5a3418',H='#2a1a10';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0,tw=m==='b'?1:0;
 /* hale */
 line(x,30,17,31,25-tw,B2);R(x,30,25-tw,2,3,H);
 /* ben */
 for(const[i,c]of[[16,B2],[19,Y],[26,B2],[29,Y]]){R(x,i,23,2,10,c);R(x,i,30,2,1,Y2);R(x,i,32,2,1,H)}
 /* krop med net-pletter */
 ell(x,23,18,8.6,5.4,Y);
 const pat=(x0,x1,y0,y1)=>{for(let j=y0;j<=y1;j++)for(let i=x0;i<=x1;i++){const a=(i*.55+j*.25),b=(j*.55-i*.2);if(Math.abs(Math.sin(a*1.6))>.42&&Math.abs(Math.sin(b*1.6))>.4)px(x,i,j,B)}};
 x.save();x.beginPath();x.ellipse(23,18,8.2,5,0,0,6.3);x.clip();pat(14,32,12,24);x.restore();
 ell(x,23,22,7,1.4,Y2);
 /* hals */
 const hx=6+dx,hy=6+dy;
 for(let j=0;j<=12;j++){const k=j/12,cx=Math.round(hx+4+k*(16-hx-4)),y=hy+2+Math.round(k*(13-hy-2));R(x,cx-1,y,5,1,Y);px(x,cx+3,y,D)}
 for(const[i,j]of[[hx+5,hy+4],[hx+7,hy+7],[hx+9,hy+10],[hx+11,hy+12],[hx+6,hy+7]])R(x,i,j,2,2,B);
 /* manke */
 for(let j=0;j<10;j++){const k=j/10;px(x,Math.round(hx+7+k*8),hy+1+Math.round(k*10),B2)}
 /* hoved: langt hoved med snude mod venstre */
 ell(x,hx,hy+1,4.4,2.8,Y);ell(x,hx-3,hy+2,2.6,2,Y2);px(x,hx-5,hy+1,D);
 /* horn og ører */
 R(x,hx+1,hy-4,1,3,B2);R(x,hx+3,hy-4,1,3,B2);R(x,hx,hy-5,2,1,H);R(x,hx+3,hy-5,2,1,H);
 R(x,hx+4,hy-1,3,1,Y);px(x,hx+6,hy-2,Y);
 eye(x,hx-1+dx,hy-1,m,H);
 if(m==='g'){R(x,hx-5,hy+3,3,1,MOUTH);R(x,hx-7,hy+3,2,2,'#4a3a6a')}else if(m==='n'){px(x,hx-4,hy+3,D)}else{R(x,hx-5,hy+3,2,1,D)}
 R(x,hx-1,hy+3,3,1,B);
},'#2a1408'),{boble:[6,0],hue:[8,2]});

/* ---------- ZEBRA ---------- */
dyr('zebra',m=>draw(36,28,x=>{
 const W='#fbfbf6',W2='#dcdcd4',S='#22222a',M='#3a3a44';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0,tw=m==='b'?1:0;
 /* hale */
 line(x,34,11,35,19-tw,S);R(x,34,19-tw,2,3,S);
 /* ben med vandrette striber */
 for(const[i,c]of[[13,W2],[16,W],[27,W2],[30,W]]){R(x,i,17,3,10,c);for(let j=18;j<26;j+=2)R(x,i,j,3,1,S);R(x,i,26,3,1,S)}
 /* krop */
 ell(x,22,13,11.6,6,W);ell(x,22,17,9,1.8,W2);
 x.save();x.beginPath();x.ellipse(22,13,11.4,5.8,0,0,6.3);x.clip();
 for(let i=11;i<35;i++){const k=Math.sin(i*1.05);if(k>.35){for(let j=6;j<18;j++){if(i>28){if(Math.sin((j+i)*0.9)>.2)px(x,i,j,S)}else if(j<17-((i*3)%3))px(x,i,j,S)}}}
 x.restore();ell(x,22,17.6,8,1.2,W);
 /* hals */
 const hx=7+dx,hy=5+dy;
 for(let j=hy+2;j<=14;j++){const k=(j-hy-2)/(14-hy-2),x0=Math.round(hx+1+k*5),x1=Math.round(hx+6+k*8);R(x,x0,j,x1-x0+1,1,W);for(let i=x0;i<=x1;i++)if((i+j*.7)%4<1.3)px(x,i,j,S)}
 /* manke */
 for(let j=0;j<11;j++){const k=j/10,cx=Math.round(hx+4+k*9),y=hy-2+Math.round(k*9);R(x,cx,y,2,2,j%2?S:W);px(x,cx+1,y,S)}
 /* hoved: langt hoved, der peger skråt ned mod venstre */
 R(x,hx+1,hy-3,2,3,W);R(x,hx+3,hy-2,2,3,W);px(x,hx+1,hy-3,S);px(x,hx+4,hy-2,S);px(x,hx+2,hy-1,'#f0b0b8');
 ell(x,hx+1,hy+2,3.6,3.4,W);
 for(let k=0;k<=8;k++){const cx=hx-k*.5,cy=hy+3+k*.75;ell(x,cx,cy,2.6-k*.08,2.2,W)}
 for(const[i,j,w]of[[hx-1,hy,4],[hx-2,hy+5,4],[hx-3,hy+7,4],[hx+2,hy+3,2],[hx,hy-1,3]])R(x,i,j,w,1,S);
 ell(x,hx-4,hy+9.6,2.6,2,M);px(x,hx-5,hy+9,'#6a6a78');R(x,hx-3,hy+8,2,1,'#5a5a68');
 eye(x,hx-1+dx,hy+1,m,S);
 if(m==='g'){R(x,hx-6,hy+11,3,1,MOUTH);px(x,hx-5,hy+12,PINK)}else if(m==='n'){px(x,hx-4,hy+11,E)}else{R(x,hx-5,hy+11,2,1,'#5a5a68')}
},'#16161c'),{boble:[7,1],hue:[10,3]});

/* ---------- FLODHEST ---------- */
dyr('flodhest',m=>draw(42,24,x=>{
 const G='#8e7690',G2='#a891a8',G3='#6e5872',P='#e0a8b0',P2='#c88898';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0;
 /* hale */
 const tw=m==='b'?1:0;R(x,40,9+tw,2,2,G3);px(x,41,11+tw,G3);
 /* ben */
 for(const[i,c]of[[13,G3],[18,G],[30,G3],[35,G]]){R(x,i,18,5,5,c);R(x,i,22,5,1,'#4a3a4e');px(x,i+1,21,'#d8d0d8');px(x,i+3,21,'#d8d0d8')}
 /* krop */
 ell(x,26,12,15,8,G);ell(x,26,8,12,3.4,G2);ell(x,25,17,12,2.6,P);
 for(const[i,j]of[[22,8],[30,9],[18,10],[34,12]])px(x,i,j,'#c0a8c0');
 /* hoved: stor snude, øjne og ører oppe på toppen */
 const hx=10+dx,hy=11+dy,op=m==='g';
 ell(x,hx+3,hy-2,6,5.4,G);ell(x,hx+3,hy-4,4,2.4,G2);
 R(x,hx+2,hy-10,2,2,G3);R(x,hx+7,hy-9,2,2,G3);px(x,hx+2,hy-10,P2);px(x,hx+7,hy-9,P2);
 ell(x,hx,hy-6,2.2,2,G);ell(x,hx+5,hy-6,2.2,2,G);
 line(x,hx+9,hy-6,hx+10,hy+5,G3);
 ell(x,hx-3,hy+2,7,4.8,G2);ell(x,hx-3,hy,5.4,2.4,'#b8a2b8');
 if(op){ell(x,hx-3,hy+6,6.4,3,P);ell(x,hx-3,hy+5,5,1.8,MOUTH);R(x,hx-7,hy+5,9,1,'#c04a60');R(x,hx-5,hy+4,5,1,MOUTH)}
 else{ell(x,hx-3,hy+5.6,6.4,1.8,P);R(x,hx-8,hy+5,10,1,G3)}
 R(x,hx-8,hy-2,2,1,G3);R(x,hx-4,hy-3,2,1,G3);px(x,hx-9,hy+1,P2);
 eye(x,hx-1+dx,hy-7,m,'#2a1a20');eye(x,hx+4+dx,hy-7,m,'#2a1a20');
},'#2a1a2a'),{boble:[10,0],hue:[14,3]});

/* ---------- ABE (sidder) ---------- */
dyr('abe',m=>draw(22,28,x=>{
 const B='#8a5a32',B2='#a8743e',B3='#6a4224',F='#f2cfa4',F2='#d8a878';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0,tu=m==='g'?-2:m==='b'?1:0;
 /* hale */
 const tp=[[16,24],[19,23],[21,20],[21,16+tu],[19,13+tu],[18,15+tu]];for(let k=0;k<tp.length-1;k++)tl(x,tp[k][0],tp[k][1],tp[k+1][0],tp[k+1][1],2,B3);
 /* krop */
 ell(x,11,20,6.4,6.6,B);ell(x,10,21,3.8,4.4,F2);ell(x,12,15,5,2.4,B2);
 /* ben */
 ell(x,7,25,3,2,B);ell(x,15,25,3,2,B);R(x,4,26,4,1,F2);R(x,14,26,4,1,F2);
 /* arme */
 if(m==='g'){R(x,3,10,2,8,B);R(x,2,8,3,2,F2);R(x,17,10,2,8,B);R(x,17,8,3,2,F2)}
 else{R(x,4,15,2,8,B);R(x,16,15,2,8,B);R(x,5,22,3,2,F2);R(x,14,22,3,2,F2)}
 /* hoved */
 const hx=10+dx,hy=8+dy;
 ell(x,hx-6,hy,2,2.4,B);ell(x,hx+6,hy,2,2.4,B);ell(x,hx-6,hy,1,1.4,F2);ell(x,hx+6,hy,1,1.4,F2);
 ell(x,hx,hy-1,6,5.8,B);ell(x,hx,hy-4,4,2,B2);
 ell(x,hx-1,hy+1,4.4,4,F);ell(x,hx-3,hy-1,2,2,F);ell(x,hx+1,hy-1,2,2,F);ell(x,hx-1,hy+3,3,2,F);
 eye(x,hx-3+dx,hy-2,m);eye(x,hx+dx,hy-2,m);
 px(x,hx-2+dx,hy+1,F2);px(x,hx-1+dx,hy+1,F2);
 if(m==='g'){R(x,hx-3+dx,hy+3,4,2,MOUTH);px(x,hx-2+dx,hy+4,PINK)}else if(m==='n'){R(x,hx-2+dx,hy+3,2,1,B3)}else{px(x,hx-3,hy+3,B3);R(x,hx-2,hy+4,2,1,B3);px(x,hx,hy+3,B3)}
},'#24140a'),{boble:[8,1],hue:[10,2]});

/* ---------- PINGVIN ---------- */
dyr('pingvin',m=>draw(16,24,x=>{
 const K='#1e2434',K2='#3a4258',W='#f8f8f4',W2='#d8dce4',O='#f08a20';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0,fl=m==='g'?-3:m==='b'?-1:0;
 /* fødder */
 R(x,4,22,4,2,O);R(x,9,22,4,2,O);px(x,4,23,'#c86a10');
 /* krop */
 ell(x,8.5,15,6,7.6,K);ell(x,7.4,16,4.4,6.4,W);ell(x,8,20,3.6,2,W2);ell(x,11,12,2,4,K2);
 /* vinger */
 tl(x,2,11,1,17+fl,2,K);tl(x,13,11,14,17+fl,2,K);
 if(fl){tl(x,2,11,0,9+fl,2,K);tl(x,13,11,15,9+fl,2,K)}
 /* hoved */
 const hx=7+dx,hy=5+dy;
 ell(x,hx,hy,4.4,4.4,K);ell(x,hx+1,hy-2,2.6,1.4,K2);
 /* hvid plet over øjet */
 R(x,hx-1,hy-3,3,1,W);px(x,hx+2,hy-2,W);
 eye(x,hx-2+dx,hy-1,m,'#0a0a12');if(m==='v')px(x,hx-2,hy-1,'#ffffff');
 /* næb */
 if(m==='g'){R(x,hx-6,hy,3,1,O);R(x,hx-6,hy+2,3,1,'#c86a10');R(x,hx-5,hy+1,2,1,'#d04060')}else{R(x,hx-6+dx,hy+1,4,2,O);px(x,hx-6+dx,hy+2,'#c86a10')}
},'#0a0c14'),{boble:[7,0],hue:[8,1]});

/* ---------- SÆL (ligger og løfter hovedet) ---------- */
dyr('sael',m=>draw(38,18,x=>{
 const G='#8a96a8',G2='#aab4c4',G3='#6a7688',W='#d4dce6',S='#5a6474';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0,tf=m==='b'?-1:m==='g'?-2:0;
 /* bagluffer */
 for(const k of[0,1]){line(x,32,12,36,10+tf-k*2,G3);line(x,32,13,37,12+tf-k*2,G3)}R(x,35,8+tf,2,2,G3);
 /* krop */
 ell(x,21,12,12,5,G);ell(x,21,9.4,10,2.4,G2);ell(x,19,15.6,10,1.4,W);
 const r=rng(3);for(let i=0;i<14;i++)px(x,10+(r()*22|0),8+(r()*7|0),S);
 /* forluffe */
 R(x,10,14,5,3,G3);R(x,9,16,4,1,S);
 /* hoved og hals */
 const hx=7+dx,hy=7+dy;
 ell(x,hx+3,hy+4,4,4,G);ell(x,hx,hy,5,4.4,G);ell(x,hx+1,hy-2,3,1.4,G2);
 ell(x,hx-3,hy+2,2.8,2,W);
 eye(x,hx-2+dx,hy-2,m,'#0e1018',true);
 R(x,hx-5,hy+1,2,1,'#2a2a34');
 /* knurhår */
 for(const j of[1,3]){line(x,hx-5,hy+1+j,hx-8,hy+j,'#e8ecf4')}
 if(m==='g'){R(x,hx-4,hy+3,3,1,MOUTH);px(x,hx-3,hy+4,PINK)}else{px(x,hx-3,hy+3,S)}
},'#1c2230'),{boble:[7,0],hue:[8,2]});

/* ---------- ISBJØRN ---------- */
dyr('isbjoern',m=>draw(42,26,x=>{
 const W='#f6f2e4',W2='#fffdf6',W3='#d8d0bc',W4='#bab29c',K='#1a1a22';
 const dx=m==='n'?1:0,dy=m==='n'?-1:0;
 /* bagben */
 R(x,31,15,5,10,W3);R(x,35,14,5,11,W);R(x,30,24,6,1,W4);R(x,35,24,6,1,W4);
 /* krop */
 ell(x,25,12,14,7.6,W);ell(x,25,8,12,3.4,W2);ell(x,25,17,12,2.4,W3);
 for(const[i,j]of[[20,10],[28,9],[33,12],[24,14]])px(x,i,j,W3);
 R(x,38,9,2,2,W3);
 /* forben */
 R(x,15,15,5,10,W3);R(x,10,15,5,10,W);R(x,9,24,6,1,W4);R(x,15,24,6,1,W4);px(x,10,23,W4);px(x,12,23,W4);
 /* hals og hoved */
 const hx=7+dx,hy=10+dy;
 ell(x,hx+5,hy-1,5,4.6,W);
 ell(x,hx,hy,5.6,4.6,W);ell(x,hx+1,hy-2,3.6,2,W2);
 ell(x,hx-4,hy+1.6,3,2.2,W2);
 ell(x,hx+3,hy-4,1.4,1.4,W);px(x,hx+3,hy-4,W4);ell(x,hx-1,hy-4.6,1.4,1.4,W);px(x,hx-1,hy-5,W4);
 eye(x,hx-2+dx,hy-2,m,K);
 R(x,hx-7+dx,hy,2,2,K);px(x,hx-7+dx,hy,'#4a4a5a');
 if(m==='g'){R(x,hx-5+dx,hy+3,3,2,MOUTH);px(x,hx-4+dx,hy+4,PINK)}else if(m==='n'){R(x,hx-4+dx,hy+3,2,1,W4)}else{px(x,hx-5,hy+3,W4);px(x,hx-4,hy+4,W4)}
},'#3a3a4a'),{boble:[7,3],hue:[8,5]});

/* ---------- IKONER (12x12): ansigter forfra ---------- */
const ICO={
 rpanda:x=>{R(x,0,0,3,3,'#c8502a');R(x,7,0,3,3,'#c8502a');px(x,1,1,'#2a1410');px(x,8,1,'#2a1410');ell(x,5,5.6,4.6,4,'#c8502a');ell(x,5,7.2,3,2,'#fbf4e6');R(x,2,3,2,1,'#fbf4e6');R(x,6,3,2,1,'#fbf4e6');R(x,3,5,1,1,E);R(x,6,5,1,1,E);R(x,4,7,2,1,'#2a1410');px(x,1,6,'#fbf4e6');px(x,8,6,'#fbf4e6')},
 tiger:x=>{ell(x,1.5,1.5,1.4,1.4,'#f0862a');ell(x,8.5,1.5,1.4,1.4,'#f0862a');ell(x,5,5.4,4.6,4.4,'#f0862a');ell(x,5,7.4,3.4,2.2,'#fbecd0');R(x,4,1,1,2,'#2a1a14');R(x,5,1,1,2,'#2a1a14');R(x,0,5,2,1,'#2a1a14');R(x,8,5,2,1,'#2a1a14');R(x,3,5,1,1,E);R(x,6,5,1,1,E);R(x,4,7,2,1,'#e07080');px(x,4,8,'#2a1a14');px(x,5,8,'#2a1a14')},
 elefant:x=>{ell(x,1.4,4.4,1.6,3.4,'#6c7488');ell(x,8.6,4.4,1.6,3.4,'#6c7488');ell(x,5,4,3.6,3.6,'#8a92a6');R(x,4,6,2,4,'#8a92a6');R(x,4,9,2,1,'#6c7488');px(x,3,3,E);px(x,6,3,E);px(x,4,1,'#a6aec0');px(x,5,1,'#a6aec0')},
 giraf:x=>{R(x,3,0,1,2,'#9a4e1c');R(x,6,0,1,2,'#9a4e1c');R(x,0,2,2,1,'#f2c870');R(x,8,2,2,1,'#f2c870');ell(x,5,4,3,3,'#f2c870');ell(x,5,7.4,2.4,2.4,'#fbe2a8');px(x,4,2,'#c0682a');px(x,6,5,'#c0682a');R(x,3,4,1,1,E);R(x,6,4,1,1,E);px(x,4,8,'#5a3418');px(x,6,8,'#5a3418')},
 zebra:x=>{R(x,1,0,2,3,'#fbfbf6');R(x,7,0,2,3,'#fbfbf6');px(x,1,0,'#22222a');px(x,8,0,'#22222a');ell(x,5,4.4,3.4,4.4,'#fbfbf6');R(x,3,1,4,1,'#22222a');R(x,4,0,2,1,'#22222a');R(x,3,5,4,1,'#22222a');R(x,2,7,1,1,'#22222a');R(x,7,7,1,1,'#22222a');px(x,2,3,E);px(x,7,3,E);ell(x,5,8.4,2.6,1.6,'#3a3a44');px(x,4,8,'#6a6a78');px(x,6,8,'#6a6a78')},
 flodhest:x=>{R(x,1,0,2,2,'#8e7690');R(x,7,0,2,2,'#8e7690');ell(x,5,4,4,3.4,'#8e7690');ell(x,5,7.4,4.6,2.4,'#a891a8');R(x,3,3,1,1,E);R(x,6,3,1,1,E);R(x,3,7,1,1,'#6e5872');R(x,6,7,1,1,'#6e5872');R(x,2,9,6,1,'#e0a8b0')},
 abe:x=>{ell(x,1,4.6,1.4,1.8,'#8a5a32');ell(x,9,4.6,1.4,1.8,'#8a5a32');ell(x,5,4.6,4,4.4,'#8a5a32');ell(x,5,5.6,3,3,'#f2cfa4');R(x,3,4,1,1,E);R(x,6,4,1,1,E);R(x,4,7,2,1,'#6a4224');px(x,4,0,'#a8743e');px(x,5,0,'#a8743e')},
 pingvin:x=>{ell(x,5,5,4.4,4.6,'#1e2434');ell(x,5,6.6,3,3,'#f8f8f4');R(x,2,2,2,1,'#f8f8f4');R(x,6,2,2,1,'#f8f8f4');R(x,3,4,1,1,E);R(x,6,4,1,1,E);R(x,4,5,2,2,'#f08a20')},
 sael:x=>{ell(x,5,5,4.4,4.4,'#8a96a8');ell(x,5,7,2.8,2,'#d4dce6');R(x,2,3,2,2,E);R(x,6,3,2,2,E);px(x,2,3,'#fff');px(x,6,3,'#fff');R(x,4,6,2,1,'#2a2a34');px(x,1,7,'#e8ecf4');px(x,8,7,'#e8ecf4')},
 isbjoern:x=>{ell(x,1.4,1.6,1.4,1.4,'#f6f2e4');ell(x,8.6,1.6,1.4,1.4,'#f6f2e4');ell(x,5,5.2,4.4,4.2,'#f6f2e4');ell(x,5,7,2.6,2,'#fffdf6');R(x,3,4,1,1,E);R(x,6,4,1,1,E);R(x,4,6,2,1,'#1a1a22');px(x,4,8,'#bab29c');px(x,5,8,'#bab29c')}};
for(const id in ICO)def('i_'+id,draw(10,10,ICO[id],INK));


/* ============ QUIZBILLEDER (højst 36x24) ============ */
const RING='#ffcf3b';
const ring=(x,cx,cy,rx,ry)=>{for(let a=0;a<6.283;a+=.05){px(x,Math.round(cx+Math.cos(a)*rx),Math.round(cy+Math.sin(a)*ry),RING)}};
/* lille elefant, hvor én del er fremhævet med en gul ring */
function miniEl(part){return draw(34,22,x=>{
 const G='#8a92a6',G2='#a6aec0',G3='#6c7488',G4='#565e72';
 line(x,29,8,31,14,G3);R(x,30,14,3,3,G4);
 for(const i of[11,15,22,26])R(x,i,14,4,7,i%2?G3:G);
 ell(x,19,10,10,6.6,G);ell(x,19,7,8,3,G2);
 ell(x,8,8,5.6,5.4,G);ell(x,7,4,2.4,1.6,G2);
 ell(x,12,8,3,4.6,G3);ell(x,12.4,7.6,2.2,3.6,G);px(x,14,5,'#d8a8b0');px(x,14,10,'#d8a8b0');
 if(part==='snabel'){for(let k=0;k<=12;k++){const t=k/12;ell(x,4-t*2+(t>.8?(t-.8)*15:0),11+t*8-(t>.8?(t-.8)*10:0),2.2-t*.8,2.2-t*.8,G)}R(x,3,16,4,3,'#ecd060');px(x,4,15,'#b8922a');px(x,5,17,'#b8922a')}
 else for(let k=0;k<=12;k++){const t=k/12;ell(x,4-t*2,11+t*8,2.2-t*.8,2.2-t*.8,G)}
 R(x,5,6,2,2,E);px(x,5,6,WH);
 if(part==='snabel')ring(x,4,15,4,6.4);
 if(part==='oere')ring(x,12,8,4.6,6.4);
 if(part==='hale')ring(x,30,12,3.4,6);
},'#262a36')}
def('q_snabel',miniEl('snabel'));def('q_oere',miniEl('oere'));def('q_hale',miniEl('hale'));
/* girafhoved med tungen ude i en farve */
function girafTunge(tc,td){return draw(30,22,x=>{
 const Y='#f2c870',Y2='#fbe2a8',B='#c0682a',D='#5a3418',H='#2a1a10';
 for(let j=8;j<22;j++){const k=(j-8)/14;R(x,Math.round(16+k*6),j,7,1,Y);px(x,Math.round(22+k*6),j,D)}
 for(const[i,j]of[[18,12],[21,16],[23,19],[20,18]])R(x,i,j,2,2,B);
 ell(x,15,8,7,4.6,Y);ell(x,8,10,5,3.4,Y2);ell(x,15,6,5,2,Y2);
 R(x,15,1,1,4,'#9a4e1c');R(x,19,1,1,4,'#9a4e1c');R(x,14,0,3,2,H);R(x,18,0,3,2,H);
 R(x,20,4,4,2,Y);px(x,23,3,Y);
 R(x,13,5,2,2,H);px(x,13,5,WH);
 R(x,4,8,2,1,D);R(x,6,12,4,1,D);
 /* tungen */
 const T=[[6,13],[4,15],[2,17],[2,19],[4,20]];for(let k=0;k<T.length-1;k++)tl(x,T[k][0],T[k][1],T[k+1][0],T[k+1][1],2,tc);px(x,5,14,td);px(x,3,18,td);
},'#2a1408')}
def('q_tunge_lilla',girafTunge('#4a3a7a','#2e2456'));def('q_tunge_groen',girafTunge('#4ac040','#2a8a2a'));def('q_tunge_gul',girafTunge('#f4e040','#c8b020'));
/* flodhest i vandet: kun øjne, ører og næsebor over vandet */
def('q_flod_vand',draw(34,22,x=>{
 K.grad(x,0,22,['#bfe8f8','#8fd0ee'],34);
 R(x,0,10,34,12,'#3a8ac8');R(x,0,10,34,1,'#a8dcf8');
 const G='#8e7690',G2='#a891a8';
 ell(x,17,11,9,4,G);ell(x,16,9,7,2.4,G2);ell(x,8,11,4,2.6,G);
 R(x,6,9,2,1,'#5a4a5e');R(x,10,9,2,1,'#5a4a5e');
 ell(x,15,7,1.8,1.8,G);ell(x,20,7,1.8,1.8,G);R(x,14,6,2,2,E);R(x,19,6,2,2,E);px(x,14,6,WH);px(x,19,6,WH);
 R(x,23,5,2,2,G);R(x,26,6,2,2,G);px(x,23,5,'#e0a8b0');
 R(x,0,12,34,10,'#3a8ac8');for(const[i,j,w]of[[2,12,6],[26,12,7],[10,15,9],[22,17,6],[4,19,5]])R(x,i,j,w,1,'#8ad0f8');
 R(x,0,11,4,1,'#ffffff');R(x,30,11,4,1,'#ffffff')},'#1a3a5a'));
/* flodhest oppe i et træ (det forkerte svar) */
def('q_flod_trae',draw(34,22,x=>{
 K.grad(x,0,22,['#cfeefa','#eaf8ff'],34);
 R(x,15,8,4,14,'#7a4e2a');R(x,15,8,1,14,'#9a6a3a');line(x,17,12,26,9,'#7a4e2a');line(x,17,13,26,10,'#7a4e2a');
 ell(x,17,5,13,5,'#4a9a3a');ell(x,13,3,6,3,'#6ab84a');ell(x,24,4,5,3,'#5aa840');
 R(x,0,20,34,2,'#8ac860');
 const G='#8e7690';ell(x,23,9,5,3.4,G);ell(x,19,9,3.4,2.6,'#a891a8');R(x,21,12,2,2,G);R(x,25,12,2,2,G);px(x,21,7,E);R(x,23,6,2,1,G);px(x,17,9,'#5a4a5e')},'#1a3a14'));
/* sælens hoved forfra med lange knurhår */
def('q_knurhaar',draw(34,22,x=>{
 ell(x,17,12,11,9.6,'#8a96a8');ell(x,17,8,8,4,'#aab4c4');ell(x,17,16,7,4.4,'#d4dce6');
 R(x,11,8,4,4,'#0e1018');R(x,19,8,4,4,'#0e1018');px(x,12,8,WH);px(x,20,8,WH);px(x,11,9,'#3a4250');
 R(x,15,13,4,2,'#2a2a34');px(x,16,13,'#5a5a68');R(x,16,15,2,1,'#5a6474');
 for(const j of[0,2,4]){line(x,13,15+j/2,1,12+j,WH);line(x,21,15+j/2,33,12+j,WH)}
 for(const[i,j]of[[13,16],[12,17],[21,16],[22,17]])px(x,i,j,'#5a6474');
 ring(x,7,14,7,4.6);ring(x,27,14,7,4.6)},'#1c2230'));
/* sælens bagluffer */
def('q_saelhale',draw(34,22,x=>{
 ell(x,8,13,10,6,'#8a96a8');ell(x,8,10,8,2.4,'#aab4c4');
 for(const k of[0,1]){const yy=k?16:8;for(let i=0;i<14;i++)R(x,16+i,Math.round(12+(yy-12)*i/13),2,3,'#6a7688')}
 R(x,28,6,4,4,'#6a7688');R(x,28,16,4,4,'#6a7688');for(const j of[6,8,16,18])px(x,31,j,'#3a4250');
 const r=rng(4);for(let i=0;i<8;i++)px(x,2+(r()*14|0),9+(r()*7|0),'#5a6474');
 ring(x,25,13,8,9)},'#1c2230'));
/* isbjørn i tre farver (hudens farve) */
function bjoern(c,c2,ol,hi){return draw(34,20,x=>{
 R(x,22,11,4,8,c2);R(x,26,11,4,8,c);R(x,7,11,4,8,c2);R(x,11,11,4,8,c);
 ell(x,19,9,12,6,c);ell(x,19,6,10,2.2,hi);
 ell(x,6,7,5,4,c);ell(x,8,3,1.4,1.4,c);ell(x,4,3,1.4,1.4,c);ell(x,2,9,2.6,2,c);
 R(x,0,8,2,2,c===('#1e1e26')?'#4a4a58':'#1a1a22');R(x,4,6,2,2,c==='#1e1e26'?'#ffffff':'#1a1a22')},ol)}
def('q_hud_hvid',bjoern('#fbf8ee','#d8d0bc','#5a5a6a','#ffffff'));def('q_hud_sort',bjoern('#1e1e26','#0e0e14','#5a5a6a','#34343e'));def('q_hud_lys',bjoern('#f4b0bc','#d88a98','#6a3a44','#fcc8d0'));


/* ============ LANDSKAB: hjælpere, som også bruges i worlds/ ============ */
const Z=OD.LAND={};
Z.cloud=(x,cx,cy,w,c,c2)=>{ell(x,cx,cy,w/2,Math.max(2,w*.13),c);ell(x,cx-w*.2,cy-w*.08,w*.2,w*.15,c);ell(x,cx+w*.1,cy-w*.13,w*.22,w*.18,c);ell(x,cx+w*.3,cy-w*.02,w*.14,w*.11,c);if(c2)R(x,cx-w/2+4,cy+Math.round(w*.11),w-8,1,c2)};
Z.tree=(x,bx,by,s,P=['#7a4e2a','#2f7a3a','#4a9a42','#7ac25a'])=>{R(x,bx-1,by-s,3,s,P[0]);px(x,bx-1,by-s,'#5a3418');ell(x,bx,by-s-s*.45,s*.85,s*.7,P[1]);ell(x,bx-s*.15,by-s-s*.6,s*.62,s*.5,P[2]);ell(x,bx-s*.3,by-s-s*.8,s*.3,s*.22,P[3])};
Z.bush=(x,cx,by,r,P=['#2f7a3a','#4a9a42','#7ac25a'])=>{ell(x,cx,by-r*.6,r,r*.7,P[0]);ell(x,cx-r*.2,by-r*.8,r*.7,r*.5,P[1]);ell(x,cx-r*.35,by-r,r*.3,r*.2,P[2])};
Z.acacia=(x,bx,by,s,P=['#6a4424','#4a7a2a','#6a9a3a','#9ac258'])=>{line(x,bx,by,bx,by-s*.6,P[0]);line(x,bx+1,by,bx+1,by-s*.6,P[0]);line(x,bx,by-s*.6,bx-s*.5,by-s,P[0]);line(x,bx+1,by-s*.6,bx+s*.6,by-s*.95,P[0]);line(x,bx,by-s*.7,bx+s*.1,by-s,P[0]);
 ell(x,bx,by-s-1,s*1.1,s*.22+1,P[1]);ell(x,bx-s*.2,by-s-2,s*.8,s*.16+1,P[2]);ell(x,bx-s*.4,by-s-2.5,s*.35,1,P[3])};
Z.bamboo=(x,bx,by,h,seed,P=['#4aa040','#2f7a2a','#7ad05a','#2a5a20'])=>{const r=rng(seed);const n=3+(r()*3|0);for(let k=0;k<n;k++){const sx=bx+k*3+(r()*2|0),hh=h*(.7+r()*.3)|0,c=k%2?P[0]:P[1];R(x,sx,by-hh,2,hh,c);px(x,sx,by-hh,P[2]);for(let j=by-hh+5;j<by;j+=6+(r()*3|0))R(x,sx,j,2,1,P[3]);
  for(let l=0;l<3;l++){const ly=by-hh+2+(r()*hh*.5|0),d=r()<.5?-1:1;line(x,sx+(d>0?2:-1),ly,sx+d*5,ly-2,P[2]);line(x,sx+(d>0?2:-1),ly+1,sx+d*4,ly,P[0])}}};
Z.pine=(x,bx,by,h,snow,P=['#2a5a3a','#3a7a4a','#5a3a20'])=>{R(x,bx-1,by-3,2,3,P[2]);for(let j=0;j<h-3;j++){const w=Math.round(1+(j%5)*.6+j*.32);R(x,bx-w,by-h+j,w*2,1,j%5===0&&snow?'#ffffff':j%5<2?P[1]:P[0])}};
Z.rock=(x,cx,by,w,h,P=['#7a7a86','#9a9aa6','#5a5a66'])=>{ell(x,cx,by-h/2,w/2,h/2,P[0]);ell(x,cx-w*.12,by-h*.62,w*.32,h*.28,P[1]);R(x,cx-w/2+2,by-1,w-4,1,P[2])};
Z.hills=(x,y0,y1,amp,f,ph,c,w=AW)=>{for(let i=0;i<w;i++){const h=Math.round(amp*(.55+.3*Math.sin(i*f+ph)+.15*Math.sin(i*f*2.7+ph*1.3)));R(x,i,y0-h,1,y1-y0+h,c)}};
/* gentagelige bakker: frekvensen passer, så de mødes ved kanten */
Z.hillsW=(x,y0,y1,amp,k,ph,c,w=AW)=>{const f=k*6.2832/w;for(let i=0;i<w;i++){const h=Math.round(amp*(.55+.3*Math.sin(i*f+ph)+.15*Math.sin(i*f*3+ph*1.3)));R(x,i,y0-h,1,y1-y0+h,c)}};
Z.flowers=(x,seed,n,y0,y1,w=AW,cols=['#ffffff','#ffd84a','#ff8ab0','#b8a0ff'])=>{const r=rng(seed);for(let i=0;i<n;i++){const fx=2+(r()*(w-4)|0),fy=y0+(r()*(y1-y0)|0),c=cols[r()*cols.length|0];px(x,fx,fy,c);px(x,fx,fy+1,'#3a8a30')}};
Z.tufts=(x,seed,n,y0,y1,c1,c2,w=AW)=>{const r=rng(seed);for(let i=0;i<n;i++){const fx=2+(r()*(w-6)|0),fy=y0+(r()*(y1-y0)|0);px(x,fx,fy,c1);px(x,fx+2,fy,c1);px(x,fx+1,fy-1,c2);px(x,fx+1,fy,c2)}};
Z.fence=(x,y,w,P=['#a8743a','#7a4e22','#e0b070'])=>{R(x,0,y+2,w,2,P[0]);R(x,0,y+2,w,1,P[2]);R(x,0,y+6,w,1,P[0]);for(let i=3;i<w;i+=10){R(x,i,y,2,9,P[0]);px(x,i,y,P[2]);px(x,i+1,y+1,P[1])}};
Z.pavilion=(x,cx,by,w)=>{const h=w*.5|0;R(x,cx-w*.35,by-h,w*.7,h,'#f0dcb0');R(x,cx-w*.35,by-h,2,h,'#c83a2a');R(x,cx+w*.35-2,by-h,2,h,'#c83a2a');R(x,cx-3,by-h*.6,6,h*.6,'#7a3a1a');
 for(let j=0;j<6;j++){const ww=w*.5+j*w*.09;R(x,cx-ww/2,by-h-8+j,ww,1,j<2?'#e04a3a':j<5?'#c8302a':'#8a1e18')}px(x,cx-w*.5-w*.45/2+w*.5/2,by-h-3,'#c8302a');R(x,cx-w*.48,by-h-4,2,1,'#e04a3a');R(x,cx+w*.48-2,by-h-4,2,1,'#e04a3a');R(x,cx-1,by-h-11,2,3,'#e8c04a')};
Z.hut=(x,cx,by,w,h)=>{R(x,cx-w/2+2,by-h*.5,w-4,h*.5,'#d8b890');R(x,cx-w/2+2,by-h*.5,w-4,1,'#a88a60');R(x,cx-2,by-h*.35,4,h*.35,'#6a4a2a');
 for(let j=0;j<h*.6;j++){const ww=Math.round((j/(h*.6))*(w+4));R(x,cx-ww/2,by-h*1.1+j,ww,1,j%3===0?'#a8843a':'#c8a050')}};
Z.iceberg=(x,cx,by,w,h)=>{for(let j=0;j<h;j++){const k=j/h,ww=Math.round(w*(.25+k*.75));R(x,cx-ww/2+Math.round(Math.sin(j*.7)*1.2),by-h+j,ww,1,j<3?'#ffffff':'#dcf0fa');px(x,cx+ww/2-1,by-h+j,'#a8d4ec')}};
Z.sun=(x,cx,cy,r,c='#fff4c8',c2='#fffbe6')=>{ell(x,cx,cy,r+3,r+3,'rgba(255,240,190,.35)');ell(x,cx,cy,r,r,c);ell(x,cx-1,cy-1,r*.6,r*.6,c2)};
/* stien: grus med kantsten. ly er jordlinjen i ground-koordinater */
Z.path=(x,ly,P,seed)=>{const y0=ly-13,y1=ly+4;R(x,0,y0-1,AW,1,P.shade);R(x,0,y0,AW,y1-y0+1,P.path);R(x,0,y0,AW,2,P.light);R(x,0,y1-1,AW,1,P.dark);
 for(let i=0;i<AW;i+=8){R(x,i,y0-2,7,2,P.curb);px(x,i+7,y0-2,P.curbD);R(x,i+3,y1+1,7,2,P.curb);px(x,i+2,y1+1,P.curbD);R(x,i,y0-2,7,1,P.curbL)}
 K.prik(x,seed,70,P.grus,y0+2,y1-1)};
/* jord til en bane: græs, tre stier, tuer og blomster. o: farver og pynt */
Z.ground=o=>({make(x){K.grad(x,0,134,o.grass);K.prik(x,o.seed,320,o.gprik,0,134);
 if(o.under)o.under(x);
 for(const ly of[32,64,96])Z.path(x,ly,o.path,o.seed+ly);
 Z.tufts(x,o.seed+1,26,3,15,o.tuft[0],o.tuft[1]);Z.tufts(x,o.seed+2,14,39,48,o.tuft[0],o.tuft[1]);Z.tufts(x,o.seed+3,14,71,80,o.tuft[0],o.tuft[1]);Z.tufts(x,o.seed+4,18,104,132,o.tuft[0],o.tuft[1]);
 if(o.flowers)for(const[a,b]of[[3,15],[39,48],[71,80],[104,132]])Z.flowers(x,o.seed+a,8,a,b,AW,o.flowers);
 if(o.over)o.over(x);
 if(OD.XMAS&&!o.noSnow){const r=rng(o.seed+99);for(const[a,b]of[[1,16],[38,49],[70,81],[103,133]])for(let i=0;i<9;i++){const sx=4+(r()*300|0),sy=a+(r()*(b-a)|0);ell(x,sx,sy,3+r()*4,1,'#ffffff');px(x,sx-2,sy,'#e0ecf8')}}}});

/* ============ BAGGRUNDE TIL SKÆRMENE (320x180) ============ */
/* startskærm: morgen ved zooens port. Skiltet over porten er tomt */
def('bg_title',draw(AW,AH,x=>{
 K.grad(x,0,124,['#7ec0ee','#a8d8f4','#d8eef4','#fde2b0','#fcc890']);
 Z.sun(x,46,96,11);
 Z.cloud(x,262,24,52,'#ffffff','#f4dcd0');Z.cloud(x,44,36,36,'#fff6ee','#f4dcd0');Z.cloud(x,196,52,26,'#fff8f0');Z.cloud(x,290,64,22,'#fff0e4');
 for(const[bx,by]of[[30,62],[38,66],[288,50]]){px(x,bx,by,'#3a3a5a');px(x,bx-1,by-1,'#3a3a5a');px(x,bx+1,by-1,'#3a3a5a')}
 Z.hillsW(x,112,126,10,2,1,'#9ac8a8');Z.hillsW(x,118,126,8,3,2.4,'#7ab08a');
 /* træer bag hegnet */
 const r=rng(11);for(let i=0;i<14;i++){const bx=6+i*23+(r()*8|0);if(bx>64&&bx<256&&r()<.5)continue;Z.tree(x,bx,120,10+(r()*7|0))}
 /* giraf kigger over hegnet til højre, elefant til venstre */
 const gy=OD.S('a_giraf');x.drawImage(gy,268,84);
 const el=OD.S('a_elefant');x.drawImage(el,14,92);
 /* græs */
 K.grad(x,124,56,['#8ad060','#6ab84a','#58a040']);K.prik(x,7,220,['#a8e080','#4a8a3a','#9ad070'],126,180);
 /* sti op til porten */
 for(let j=0;j<56;j++){const w=54+j*2.2;R(x,160-w/2,124+j,w,1,j%6===0?'#e4cc90':'#f0dcaa');px(x,160-w/2,124+j,'#c8a868');px(x,160+w/2-1,124+j,'#c8a868')}
 K.prik(x,8,60,['#e0c888','#fff0c8'],126,180,AW);
 /* hegn med hæk */
 for(const[a,b]of[[0,78],[242,320]]){for(let i=a;i<b;i+=6)Z.bush(x,i+3,124,6,['#2f7a3a','#4a9a42','#7ac25a']);Z.fence(x,112,b-a,['#a8743a','#7a4e22','#e0b070']);}
 x.save();x.beginPath();x.rect(0,0,78,AH);x.clip();Z.fence(x,112,78);x.restore();x.save();x.beginPath();x.rect(242,0,78,AH);x.clip();x.translate(242,0);Z.fence(x,112,78);x.restore();
 /* porten: to søjler, en bjælke og et tomt skilt */
 for(const px0 of[72,236]){R(x,px0,80,14,48,'#c89a5a');R(x,px0,80,3,48,'#e8c080');R(x,px0+11,80,3,48,'#9a6a32');for(let j=88;j<128;j+=8)R(x,px0,j,14,1,'#a87840');R(x,px0-2,76,18,5,'#7a4e22');R(x,px0-2,76,18,1,'#a8743a');ell(x,px0+7,72,4,3,'#3aa04e');px(x,px0+6,70,'#7ad88a')}
 R(x,80,80,160,5,'#8a5a2a');R(x,80,80,160,1,'#c08848');
 rr(x,108,63,104,19,6,'#6a4220');rr(x,110,65,100,15,5,'#f4e6c4');R(x,112,66,96,2,'#fff8e8');R(x,112,77,96,1,'#d8c49a');
 for(const sx of[116,204]){ell(x,sx,73,2,1.6,'#3aa04e');px(x,sx-2,71,'#3aa04e');px(x,sx,70,'#3aa04e');px(x,sx+2,71,'#3aa04e')}
 /* åbne porte */
 for(const[gx,d]of[[86,1],[234,-1]]){for(let k=0;k<16;k++){const xx=gx+d*k;R(x,xx,86+k*.3,1,40-k*.6,k%4===0?'#4a8a4a':'#2f6a3a')}R(x,Math.min(gx,gx+d*15),88,16,2,'#5aa85a');R(x,Math.min(gx,gx+d*15),112,16,2,'#5aa85a')}
 /* lygter og blomsterkasser */
 for(const lx of[64,252]){R(x,lx,108,2,20,'#3a3a4a');rr(x,lx-2,102,6,7,2,'#ffe7a0');R(x,lx-2,101,6,1,'#3a3a4a')}
 for(const bx of[96,212]){R(x,bx,124,14,5,'#a8743a');R(x,bx,124,14,1,'#d8a468');Z.flowers(x,bx,10,120,124,14,['#ff8ab0','#ffd84a','#ffffff']);for(let i=0;i<14;i+=3)ell(x,bx+i+1,122,2,1.6,'#4a9a42')}
 if(OD.XMAS){for(const px0 of[72,236])R(x,px0-2,75,18,2,'#ffffff');R(x,80,79,160,1,'#ffffff');rr(x,108,62,104,3,1,'#ffffff');
  for(let i=0;i<9;i++){const cx=124+i*9;ell(x,cx,86,2,1.4,'#2f7a3a');px(x,cx,87,['#ff4a4a','#ffd84a','#4ac0ff'][i%3])}
  const r2=rng(5);for(let i=0;i<40;i++)ell(x,r2()*320,128+r2()*50,2+r2()*4,1,'#ffffff')}
}));

/* vælg din dyrepasser: inde i foderkøkkenet */
def('bg_vaelg',draw(AW,AH,x=>{
 /* plankevæg */
 for(let i=0;i<AW;i+=14){R(x,i,0,14,140,(i/14)%2?'#d8a868':'#e0b474');R(x,i,0,1,140,'#b88848');for(let j=10+(i*7)%23;j<140;j+=37)px(x,i+6,j,'#a87838')}
 R(x,0,0,AW,6,'#a8743a');R(x,0,6,AW,1,'#7a4e22');
 /* vimpler i en snor */
 for(let i=0;i<AW;i+=2){const y=10+Math.round(Math.abs(Math.sin(i/320*3.1416*3))*-4+4);px(x,i,y,'#7a4e22')}
 const C=['#e04a3a','#ffd84a','#3aa04e','#4a9ae8','#ff8ab0'];for(let k=0;k<20;k++){const cx=6+k*16,y=10+Math.round(Math.abs(Math.sin(cx/320*3.1416*3))*-4+4);for(let j=0;j<6;j++)R(x,cx-3+j/2,y+1+j,6-j,1,C[k%5])}
 /* gulv */
 R(x,0,140,AW,40,'#b88a58');for(let j=140;j<180;j+=6)R(x,0,j,AW,1,'#a07848');R(x,0,140,AW,2,'#7a5230');K.prik(x,3,80,['#c89a68','#a07040'],142,180);
 /* høballer og kasser i siderne */
 const bale=(bx,by,w,h)=>{R(x,bx,by,w,h,'#e8c850');R(x,bx,by,w,2,'#fff0a0');R(x,bx,by+h-2,w,2,'#c8a030');R(x,bx+4,by,2,h,'#c8502e');R(x,bx+w-6,by,2,h,'#c8502e');K.prik(x,bx,30,['#c8a030','#fff0a0'],by+2,by+h-2,w)};
 bale(2,150,30,14);bale(8,138,24,12);bale(290,152,28,14);
 const crate=(bx,by)=>{x.drawImage(OD.S('kasse'),bx,by)};crate(40,160);crate(262,160);crate(270,148);
 /* spande */
 for(const bx of[60,244]){R(x,bx,162,10,10,'#4a9ae8');R(x,bx,162,10,2,'#a8d8ff');R(x,bx+1,170,8,2,'#2a6ab8');line(x,bx,162,bx+5,158,'#8a909c');line(x,bx+9,162,bx+5,158,'#8a909c')}
 /* skilt med pote over døren */
 rr(x,146,140,28,10,3,'#3aa04e');ell(x,160,146,2,1.4,'#ffffff');px(x,157,143,'#ffffff');px(x,160,142,'#ffffff');px(x,163,143,'#ffffff');
 if(OD.XMAS){for(let k=0;k<20;k++){const cx=6+k*16;ell(x,cx,8,3,1.6,'#2f7a3a');px(x,cx,9,['#ff4a4a','#ffd84a'][k%2])}}
}));

/* kort over haven set skråt oppefra: Asien, Savannen og Arktis og hav */
def('bg_kort',draw(AW,AH,x=>{
 R(x,0,0,AW,AH,'#7ac05a');K.prik(x,9,400,['#8ad06a','#6aa84c','#9ad87a'],0,180);
 /* hæk langs toppen */
 for(let i=0;i<AW;i+=7)Z.bush(x,i+3,30,6,['#2f7a3a','#3f8a3e','#6ab84a']);
 const zone=(x0,x1,c,c2,c3)=>{rr(x,x0,32,x1-x0,90,12,c3);rr(x,x0+1,33,x1-x0-2,88,11,c2);rr(x,x0+3,35,x1-x0-6,84,9,c)};
 zone(8,118,'#8ad066','#5aa044','#3a7a30');zone(120,220,'#ecd488','#c8aa5a','#9a7a38');zone(222,314,'#eef8fc','#b8d8ea','#7aa8c8');
 /* Asien: dam, pavillon og bambus */
 ell(x,88,62,14,7,'#3a8ac8');ell(x,86,61,11,5,'#6ab0e0');R(x,80,59,5,1,'#c8ecff');
 Z.pavilion(x,30,66,22);for(const[bx,by]of[[12,118],[52,112],[106,118],[16,82]])Z.bamboo(x,bx,by,14,bx);
 Z.tree(x,112,84,7);Z.bush(x,54,92,4);
 /* Savannen: vandhul, akacier og klipper */
 ell(x,170,74,13,5.6,'#4a9ad8');ell(x,168,73,10,4,'#8ac8f0');for(const[bx,by]of[[132,104],[208,118],[156,58]])Z.acacia(x,bx,by,9);
 Z.rock(x,188,92,14,8,['#b8986a','#d8b888','#8a6a44']);Z.rock(x,142,118,10,6,['#b8986a','#d8b888','#8a6a44']);Z.hut(x,204,98,14,14);
 /* Arktis og hav: vand med isflager, klipper og en isbjerg */
 rr(x,250,72,46,14,6,'#3a8ac8');rr(x,252,74,42,10,5,'#5aa8e0');R(x,256,76,10,1,'#bfe6ff');R(x,276,80,8,1,'#bfe6ff');
 rr(x,262,77,8,3,1,'#ffffff');rr(x,282,75,6,3,1,'#ffffff');
 Z.iceberg(x,236,70,12,12);Z.rock(x,300,116,14,8,['#8a96a8','#aab4c4','#5a6474']);Z.rock(x,228,118,10,6,['#8a96a8','#aab4c4','#5a6474']);
 for(const[bx,by]of[[284,110],[226,84]])Z.pine(x,bx,by,10,true);
 /* stier mellem banerne */
 const pts=[[38,98],[68,72],[100,96],[138,70],[170,98],[202,70],[238,96],[268,68],[298,94]];
 for(let i=0;i<8;i++){const[a,b]=pts[i],[c,d]=pts[i+1];for(let k=0;k<=28;k++){const t=k/28,pxx=a+(c-a)*t,pyy=b+(d-b)*t+Math.sin(t*3.1416)*4;R(x,pxx-3,pyy-1,6,4,'#c8aa70')}}
 for(let i=0;i<8;i++){const[a,b]=pts[i],[c,d]=pts[i+1];for(let k=0;k<=28;k++){const t=k/28,pxx=a+(c-a)*t,pyy=b+(d-b)*t+Math.sin(t*3.1416)*4;R(x,pxx-2,pyy-1,4,3,'#f4e2b0')}}
 for(const[a,b]of pts){ell(x,a,b+1,9,6,'#c8aa70');ell(x,a,b,8,5,'#f4e2b0')}
 /* indgang nederst til venstre */
 R(x,0,122,AW,58,'#5a9a44');K.prik(x,12,160,['#6aaa50','#4a8a3a'],124,180);for(let i=0;i<AW;i+=9)Z.bush(x,i+4,128,5,['#2f6a34','#3f7a3e','#5aa04a']);
 if(OD.XMAS){const r=rng(31);for(let i=0;i<60;i++)ell(x,r()*320,34+r()*86,1.5+r()*3,1,'#ffffff');for(let i=0;i<AW;i+=7)R(x,i,24,5,1,'#ffffff')}
}));

/* dyrebogen: roligt papir med svage poteaftryk */
def('bg_bog',draw(AW,AH,x=>{
 R(x,0,0,AW,AH,'#f2e6c8');for(let j=0;j<AH;j+=12)R(x,0,j,AW,1,'#e8dab8');K.prik(x,4,160,['#eadcbc','#f8eed6'],0,180);
 const paw=(cx,cy)=>{ell(x,cx,cy,2.4,2,'#e4d4ae');px(x,cx-3,cy-2,'#e4d4ae');px(x,cx-1,cy-4,'#e4d4ae');px(x,cx+1,cy-4,'#e4d4ae');px(x,cx+3,cy-2,'#e4d4ae')};
 for(let i=0;i<9;i++)for(let j=0;j<5;j++)paw(18+i*36+(j%2)*18,22+j*36);
 R(x,0,0,AW,3,'#c8a868');R(x,0,177,AW,3,'#c8a868');
}));

/* slutskærm: aften i zooen, dyrene er mætte */
def('bg_slut',draw(AW,AH,x=>{
 K.grad(x,0,140,['#1e2458','#3a3a7a','#7a4a8a','#d8708a','#f8a868']);
 const r=rng(8);for(let i=0;i<50;i++){const sx=r()*AW|0,sy=r()*70|0;px(x,sx,sy,r()<.3?'#fff6c0':'#ffffff')}
 ell(x,272,30,9,9,'#fff4c8');ell(x,275,28,8,8,'#3a3a7a');
 Z.hillsW(x,118,140,9,2,.5,'#3a4a6a');
 /* silhuetter: træer, girafhus og hegn */
 for(let i=0;i<12;i++){const bx=8+i*28+(r()*10|0);Z.tree(x,bx,140,9+(r()*7|0),['#1e2a3a','#24384a','#2a4252','#30505e'])}
 Z.hut(x,60,140,26,30);R(x,56,128,8,6,'#ffd870');Z.pavilion(x,250,140,26);R(x,246,128,8,6,'#ffd870');
 K.grad(x,140,40,['#3a5a44','#2a4232']);
 /* sti hvor dyrene går */
 R(x,0,160,AW,16,'#8a7a5a');R(x,0,160,AW,1,'#6a5a40');R(x,0,175,AW,1,'#6a5a40');K.prik(x,2,80,['#9a8a6a','#7a6a4a'],161,175);
 for(const lx of[30,110,210,290]){R(x,lx,136,2,24,'#2a2a3a');ell(x,lx+1,134,6,6,'rgba(255,220,140,.25)');rr(x,lx-2,130,6,6,2,'#ffe7a0')}
 if(OD.XMAS){const r2=rng(9);for(let i=0;i<30;i++)ell(x,r2()*320,142+r2()*16,2+r2()*4,1,'#e8f0ff')}
}));

})();
