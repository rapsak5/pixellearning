/* ============================================================
   TANDFEEN · art.js (ejes af Opus)
   Feer, ting, farer, ikoner, klistermærker og quizbilleder.
   Alt er tegnet i kode (16-bit pixelstil som odderen). Navne og
   størrelser følger KONTRAKT.md afsnit 3. Farver fra moodboardet:
   natblå, creme, guld, blå accent #5E70F6, rosa og mint.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {R,rr,ell,line,sp,draw,rng,F}=OD;
const def=OD.def;
const OUT='#1c1a34';
const C=OD.TFC={navy:'#112840',deep:'#0a1630',creme:'#fefcf6',guld:'#ffd23f',guld2:'#e8a81a',guld3:'#fff2a8',bla:'#5e70f6',bla2:'#3a48c8',blaL:'#a8b4ff',rosa:'#f6a8c8',rosa2:'#e07aa8',rosaL:'#ffd6e8',mint:'#7ae0c8',mint2:'#3fb89c',mintL:'#c8fff0',out:OUT};
const px=(x,i,j,c)=>{x.fillStyle=c;x.fillRect(i,j,1,1)};
/* drejet ellipse. pow under 2 giver spidse ender (blade, vinger) */
function rel(x,cx,cy,rx,ry,an,col,pow=2){const ca=Math.cos(an),sa=Math.sin(an),m=Math.ceil(Math.max(rx,ry))+1;x.fillStyle=col;
 for(let j=Math.floor(cy-m);j<=cy+m;j++)for(let i=Math.floor(cx-m);i<=cx+m;i++){const dx=i+.5-cx,dy=j+.5-cy,u=dx*ca+dy*sa,v=-dx*sa+dy*ca;if(Math.pow(Math.abs(u)/rx,pow)+Math.pow(Math.abs(v)/ry,2)<=1)x.fillRect(i,j,1,1)}}
/* tegner tegnrækker direkte ind i et lærred */
function rows(x,rws,pal,ox=0,oy=0,k=1){rws.forEach((r,j)=>{for(let i=0;i<r.length;i++){const c=pal[r[i]];if(c){x.fillStyle=c;x.fillRect(ox+i*k,oy+j*k,k,k)}}})}
OD.TF={rel,rows,px,OUT};

/* ============ TANDFEERNE ============
   Fire feer, der kan kendes fra hinanden på hud, hår, kjole, vinger og det, de holder.
   Tegnes i 28x24 (Fly) og i dobbelt størrelse med ekstra detaljer (Stor). */
const FE=[
 {skin:'#f9d6b8',skin2:'#e6ae8c',hair:'#f6efd8',hair2:'#d2c49c',hair3:'#ffffff',dress:'#5e70f6',dress2:'#3a48c8',dress3:'#a8b4ff',trim:'#ffd23f',wing:'#d4e8ff',wing2:'#7ea4f0',wing3:'#ffffff',style:'lang',wt:'rund',item:'maane',acc:'#ffd23f'},
 {skin:'#c68a5e',skin2:'#9e6640',hair:'#3a2418',hair2:'#1e100a',hair3:'#6e4a32',dress:'#f6a8c8',dress2:'#d6729e',dress3:'#ffd8ea',trim:'#ffffff',wing:'#ffe4f2',wing2:'#ec98c4',wing3:'#ffffff',style:'knolde',wt:'sommerfugl',item:'stjerne',acc:'#ffd23f'},
 {skin:'#f6d0ae',skin2:'#dea684',hair:'#e2722e',hair2:'#a8481a',hair3:'#ffa868',dress:'#7ae0c8',dress2:'#36aa8e',dress3:'#d0fff2',trim:'#ffffff',wing:'#dcfff2',wing2:'#7ed8bc',wing3:'#ffffff',style:'hestehale',wt:'blad',item:'boerste',acc:'#3fb89c',freckle:true},
 {skin:'#8e5838',skin2:'#683c22',hair:'#2a1c24',hair2:'#140c12',hair3:'#5a4250',dress:'#ffd23f',dress2:'#dc9c1c',dress3:'#fff3b0',trim:'#ffffff',wing:'#fff2d0',wing2:'#f0c070',wing3:'#ffffff',style:'krus',wt:'lang',item:'tand',acc:'#f6a8c8'}];
OD.FE_LOOK=FE;
const WING={rund:{a:[6.6,3.9,2],b:[4.6,2.8,2]},sommerfugl:{a:[6,4.8,2],b:[4.8,3.8,2]},blad:{a:[7.2,3.4,1.35],b:[5,2.4,1.35]},lang:{a:[7.8,2.6,2],b:[6.4,2,2]}};
const WANG=[-1.0,-.42,.16,-.42];
const ITEM={
 stjerne:['..g..','.ggg.','ggwgg','.ggg.','.g.g.'],
 maane:['.ggg.','gg..w','g....','gg...','.ggg.'],
 tand:['.www.','wwwww','wwwws','.wsws','.w..s'],
 boerste:['w.w.w','wwwww','.mmm.']};
function fairy(x,p,f,s,ox,oy){
 const E=(cx,cy,rx,ry,c)=>ell(x,ox+cx*s,oy+cy*s,rx*s,ry*s,c);
 const Q=(i,j,w,h,c)=>R(x,ox+i*s,oy+j*s,w*s,h*s,c);
 const P=(i,j,c)=>Q(i,j,1,1,c);
 const D=(i,j,c)=>{if(s>1)R(x,ox+i,oy+j,1,1,c)};               /* fin pixel, kun i stor udgave */
 const L=(x0,y0,x1,y1,c)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))*s||1;for(let k=0;k<=n;k++)R(x,ox+Math.round((x0+(x1-x0)*k/n)*s),oy+Math.round((y0+(y1-y0)*k/n)*s),s,s,c)};
 const W=(cx,cy,rx,ry,an,c,pw)=>rel(x,ox+cx*s,oy+cy*s,rx*s,ry*s,an,c,pw);
 const wt=WING[p.wt],sx=13,sy=11;
 /* vinger: øverste og nederste, vinkel efter billedet */
 const wing=(a,dim,isLow)=>{const an=Math.atan2(Math.sin(a),-Math.cos(a)),[rx,ry,pw]=dim,cx=sx-Math.cos(a)*(rx-.6),cy=sy+Math.sin(a)*(rx-.6);
  W(cx,cy,rx,ry,an,p.wing2,pw);W(cx+Math.cos(a)*.2,cy-.2,rx-1,ry-1,an,p.wing,pw);
  W(cx-Math.cos(a)*1.2,cy+Math.sin(a)*1.2-.4,rx*.5,Math.max(.8,ry*.32),an,p.wing3,pw);
  if(p.wt==='sommerfugl'){E(cx-Math.cos(a)*2,cy+Math.sin(a)*2,1.1,1.1,p.dress3);if(s>1)E(cx-Math.cos(a)*2,cy+Math.sin(a)*2,.5,.5,'#ffffff')}
  if(s>1){/* årer i vingen */const n=rx*2*.8;for(let k=2;k<n;k+=1){const xx=ox+(sx-Math.cos(a)*k/2)*2,yy=oy+(sy+Math.sin(a)*k/2)*2;if(k%3)R(x,Math.round(xx),Math.round(yy),1,1,p.wing2)}}};
 const a=WANG[f];
 wing(a+.95,wt.b,true);wing(a,wt.a,false);
 /* langt hår og hestehale ligger bag kroppen */
 const bob=[0,1,1,0][f];
 if(p.style==='lang'){for(let j=0;j<9;j++){const x0=Math.round(15.5-j*.55-(j>4?bob*.5:0)),w=Math.max(2,5-Math.floor(j/3));Q(x0,6+j,w,1,p.hair);P(x0,6+j,p.hair2)}
  if(s>1)for(let j=0;j<16;j+=2)D(Math.round((14.6-j*.28)*2),14+j,p.hair3)}
 if(p.style==='hestehale'){E(13,5,2.4,1.7,p.hair);E(11.2,7+bob*.4,2,2.2,p.hair);E(10.2,9.4+bob*.6,1.4,1.6,p.hair);P(10,8+bob,p.hair2);P(11,10+bob,p.hair2);Q(14,4,1,2,C.mint2)}
 if(p.style==='krus'){E(17.4,6.2,5.6,5.1,p.hair);for(let k=0;k<11;k++){const an=Math.PI*.55+k*.27,r=5.1;E(17.4+Math.cos(an)*r*1.04,6.2+Math.sin(an)*r*-1,1.3,1.3,p.hair)}}
 /* ben (svæver bagud) */
 const leg=(x0,y0,x1,y1)=>{L(x0,y0,x1,y1,p.skin);P(x1-1,y1,p.dress2);P(x1,y1,p.dress2)};
 leg(14,19,12,22);leg(16,19,15,22);
 /* skørt, der flagrer bagud */
 for(let j=0;j<6;j++){const x0=Math.round(15-j*.95+(j===5?bob*.5:0)),x1=Math.round(20+j*.2);Q(x0,14+j,x1-x0,1,p.dress);P(x0,14+j,p.dress2);if(j>1)P(x0+1,14+j,p.dress2);P(x1-1,14+j,p.dress3)}
 {const x0=Math.round(15-5*.95),x1=21;for(let i=x0;i<x1;i++)if((i+f)%2===0)P(i,19,p.trim)}
 if(s>1){/* små stjerner på kjolen */for(const[i,j]of[[30,32],[24,35],[34,36],[28,38],[20,37]])D(i,j,p.dress3)}
 /* bagerste arm, krop og ærme */
 L(16,12,14,14,p.skin2);
 Q(16,11,4,3,p.dress);P(19,11,p.dress3);Q(15,14,5,1,p.dress2);
 /* hoved */
 E(18.5,7.4,4.3,4.1,p.skin2);E(18.9,7.1,3.9,3.7,p.skin);
 /* hår ovenpå */
 E(17.8,5.4,4.4,2.6,p.hair);E(15.8,7.2,2.6,3.4,p.hair);
 Q(14,4,8,1,p.hair);Q(14,5,7,1,p.hair);P(21,5,p.hair2);P(22,5,p.hair);
 P(16,4,p.hair3);P(17,3,p.hair3);if(s>1){D(36,8,p.hair3);D(38,7,p.hair3);D(40,8,p.hair3)}
 if(p.style==='knolde'){E(15.2,3.2,2.3,2.2,p.hair);E(19.6,2.3,2.1,2,p.hair);P(15,2,p.hair3);P(19,1,p.hair3);P(16,4,C.rosa2);P(18,3,C.rosa2)}
 if(p.style==='krus'){for(const[i,j]of[[15,3],[18,2],[20,3],[13,7],[14,10]])P(i,j,p.hair3);P(21,4,p.hair)}
 if(p.style==='lang')P(15,9,p.hair2);
 /* pynt i håret */
 if(p.item==='maane'){P(16,3,C.guld);P(15,4,C.guld)}
 else if(p.item==='stjerne'){P(17,2,C.guld)}
 else if(p.item==='tand'){P(15,4,C.rosa);P(14,3,C.rosa);P(16,3,C.rosa);P(15,3,'#ffffff')}
 /* ansigt */
 P(21,6,OUT);P(21,7,OUT);if(s===1&&p.style==='krus')P(20,7,'#f4eadc');if(s>1){D(43,12,'#ffffff');D(44,11,OUT);D(41,11,OUT)}
 P(22,9,'#ff9aac');P(23,8,p.skin);
 P(21,10,'#c84a62');if(s>1){D(44,20,'#c84a62');D(43,21,'#e87a8a')}
 if(p.freckle){P(20,9,p.skin2);if(s>1){D(46,17,p.skin2);D(39,19,p.skin2)}}
 /* forreste arm med pust-ærme */
 E(18.8,12,1.4,1.2,p.dress3);P(18,12,p.dress);
 Q(20,12,2,1,p.skin);P(22,11,p.skin);P(23,11,p.skin);
 /* tryllestav eller tandbørste */
 if(p.item==='boerste'){L(23,11,24,5,C.mint2);rows(x,ITEM.boerste,{w:'#ffffff',m:C.mint},ox+22*s,oy+2*s,s)}
 else{L(23,11,25,6,p.item==='tand'?C.rosa:'#fff4d0');rows(x,ITEM[p.item],{g:C.guld,w:p.item==='tand'?'#ffffff':'#fffbe0',s:'#c8cce0'},ox+23*s,oy+1*s,s);if(s>1)D(49,5,'#ffffff')}
}
for(let i=0;i<4;i++){
 for(let f=0;f<4;f++)def('fe'+i+'Fly'+f,draw(28,24,x=>fairy(x,FE[i],f,1,0,0),OUT));
 for(let k=0;k<2;k++)def('fe'+i+'Stor'+k,draw(58,50,x=>fairy(x,FE[i],k?2:0,2,1,1),OUT));
}
/* nissehue (juleudgaven) */
def('xmasHat',draw(10,7,x=>{for(let j=0;j<5;j++){const w=3+j*1.5|0;R(x,9-w-Math.max(0,3-j),j,w,1,'#d8283a')}R(x,3,2,3,1,'#ff5a62');R(x,5,1,2,1,'#ff5a62');R(x,0,5,10,2,'#f4f4f4');R(x,0,5,10,1,'#ffffff');px(x,3,6,'#d4dce8');px(x,7,6,'#d4dce8');ell(x,1.5,1.5,1.5,1.5,'#ffffff')},OUT));

/* ============ TING MAN SAMLER ============ */
const TP={h:'#ffffff',W:'#fbf7ec',w:'#e2e0ee',s:'#b4b8d8',e:'#2a2440',m:'#c0485a',p:'#ffa8b8'};
const TOOTH=['.hhWWWw.','hWWWWWWw','hWWWWWWs','WWWWWWWs','WWWWWWss','wWWWWWss','.wWWWws.','.wWs.ws.','.ws...s.'];
const TFACE=['.hhWWWw.','hWWWWWWw','hWeWWeWs','WWeWWeWs','WpWWWWps','wWWmmWss','.wWWWws.','.wWs.ws.','.ws...s.'];
def('tand',sp(TOOTH,TP,OUT));
def('tandGlad',sp(['..hhWWWw..','.hWWWWWWw.','hWWWWWWWWs','WWeWWWWeWs','WWeWWWWeWs','WpWmWWmWps','wWWWmmWWss','.wWWWWWWs.','.wWWs.wWs.','..ws...s..'],TP,OUT));
def('tandKlister',draw(20,18,x=>{const G='#f27cb4',G2='#d0508e',G3='#ffb8d8';
 rows(x,TFACE,Object.assign({},TP,{m:'#7a2a44'}),6,1);
 ell(x,10,12.5,9.5,5,G2);ell(x,10,12,9,4.4,G);R(x,2,13,2,5,G);R(x,15,14,2,4,G);R(x,9,15,2,3,G2);
 ell(x,6,10.5,2.6,1.2,G3);px(x,13,11,G3);px(x,14,11,G3);px(x,2,16,G3);px(x,15,16,G3);
 R(x,4,7,1,4,G);R(x,15,6,1,5,G);px(x,15,5,G3);px(x,4,6,G3)},OUT));
def('boerste',draw(16,6,x=>{for(let i=0;i<6;i++)R(x,1+i,0,1,3,i%2?C.mintL:'#ffffff');R(x,0,3,8,2,C.bla);R(x,8,3,8,3,C.bla);R(x,0,3,16,1,C.blaL);R(x,10,4,5,1,C.mint);R(x,0,5,8,1,C.bla2);px(x,15,5,C.bla2)},OUT));
def('pasta',draw(14,7,x=>{R(x,0,1,3,5,C.bla);R(x,0,1,3,1,C.blaL);R(x,3,0,9,7,'#fbf7ec');R(x,3,0,9,1,'#ffffff');R(x,5,2,6,3,C.bla);R(x,6,3,4,1,C.mint);R(x,3,6,9,1,'#c8cce0');R(x,12,0,2,7,'#d4d8e8');px(x,12,1,'#a8acc4');px(x,12,3,'#a8acc4');px(x,12,5,'#a8acc4')},OUT));
const spark=(c1,c2)=>sp(['..a..','..b..','abwba','..b..','..a..'],{a:c1,b:c2,w:'#ffffff'},'#5a4a20');
def('glimt',spark('#ffd23f','#fff2a8'));
def('glimtP',sp(['..a..','..b..','abwba','..b..','..a..'],{a:'#f08ac0',b:'#ffd0e8',w:'#ffffff'},'#6a2a50'));
def('noegle',draw(8,10,x=>{ell(x,4,3,3.6,3.2,C.guld2);ell(x,4,2.8,3,2.6,C.guld);R(x,3,2,2,2,'#7a5410');px(x,2,1,C.guld3);R(x,3,6,2,4,C.guld);R(x,5,7,2,1,C.guld);R(x,5,9,2,1,C.guld);px(x,3,6,C.guld3);R(x,4,6,1,4,C.guld2)},'#5a3c08'));
def('quiz',draw(14,14,x=>{ell(x,7,7,7,7,C.blaL);ell(x,7,7,6,6,C.bla);ell(x,8,8,5,5,C.bla2);ell(x,7,7,4.6,4.6,C.bla);
 F['?'].rows.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')R(x,5+i,3+j,1,1,C.creme)});R(x,2,3,1,2,'#ffffff');R(x,3,2,2,1,'#ffffff');px(x,11,10,C.blaL)},'#141a4a'));
def('checkpoint',draw(10,24,x=>{R(x,4,9,2,13,'#5a6488');R(x,4,9,1,13,'#8a94b8');R(x,2,21,6,3,'#4a5274');R(x,2,21,6,1,'#7a84a8');
 R(x,1,2,8,1,'#2a3050');R(x,2,1,6,1,'#2a3050');R(x,4,0,2,1,C.guld);
 R(x,1,3,8,6,'#2a3050');R(x,2,3,6,5,'#ffd86a');R(x,3,4,4,3,'#fff6c8');px(x,4,5,'#ffffff');R(x,4,3,2,5,'#e8a81a');R(x,4,4,2,3,'#fff6c8');R(x,1,8,8,1,'#2a3050')},'#14182e'));

/* ============ FARER ============ */
function germ(x,G,G2,G3,ey,wink){ell(x,6,6,5,4.6,G2);ell(x,6,5.6,4.6,4.2,G);
 for(const[i,j]of[[0,4],[11,4],[1,9],[10,9],[6,10]])R(x,i,j,1,1,G2);line(x,4,2,3,0,G2);line(x,8,2,9,0,G2);px(x,3,0,G3);px(x,9,0,G3);
 ell(x,4.5,3.5,2,1,G3);
 R(x,2,5,3,3,'#ffffff');R(x,7,5,3,3,'#ffffff');R(x,2,6,1,2,ey);R(x,7,6,1,2,ey);
 if(wink){R(x,7,5,3,3,G);R(x,7,6,3,1,ey)}
 R(x,4,8,4,1,'#4a1a2a');px(x,6,9,'#ff7a90');px(x,5,9,'#ff7a90');px(x,1,7,'#ff9ab0');px(x,10,7,'#ff9ab0')}
def('bakterie',draw(12,11,x=>germ(x,'#86d650','#4ea43a','#c4f49a','#1a2a14',false),'#1a3a14'));
def('bakterie2',draw(12,11,x=>{germ(x,'#b682ee','#7a4ac4','#e0c4ff','#24123a',true);px(x,6,0,'#7a4ac4');px(x,6,1,'#7a4ac4');px(x,5,0,'#7a4ac4')},'#2a0e44'));
def('bolsje',draw(12,8,x=>{const Y='#ffd23f',Y2='#e8a81a';for(let j=0;j<8;j++){const w=Math.abs(j-3.5)<1?2:Math.abs(j-3.5)<3?3:2;R(x,0,j,w,1,j%2?Y2:Y);R(x,12-w,j,w,1,j%2?Y2:Y)}
 ell(x,6,4,3.6,3.7,'#c8283a');ell(x,6,3.8,3.2,3.2,'#ef3e52');for(let k=-3;k<4;k+=2)line(x,6+k-1,1,6+k+1,7,'#ffffff');ell(x,6,4,3.6,3.7,'rgba(0,0,0,0)');R(x,4,1,2,1,'#ffc8d0');R(x,2,1,1,6,Y2);R(x,9,1,1,6,Y2)},'#5a1020'));
def('slikkepind',draw(8,16,x=>{R(x,3,8,2,8,'#f4f0e8');R(x,4,8,1,8,'#c8c4d0');ell(x,4,4,4,4,'#ff6aa8');
 for(let a=0;a<9;a+=.25){const r=a*.42;px(x,Math.round(4+Math.cos(a*1.6)*r),Math.round(4+Math.sin(a*1.6)*r),'#ffffff')}px(x,2,1,'#ffffff');px(x,1,2,'#ffe0ee')},'#6a1a44'));
def('karamel',draw(11,8,x=>{rr(x,0,0,11,8,2,'#a8641e');rr(x,0,0,11,6,2,'#c8823a');R(x,1,1,9,2,'#e8a860');R(x,2,1,3,1,'#ffd8a0');R(x,9,4,1,4,'#c8823a');px(x,9,7,'#e8a860');R(x,1,6,7,1,'#8a4e14');px(x,3,4,'#e8a860')},'#4a2408'));
def('vingummi',draw(10,11,x=>{const O='#ff6a3a',L='#ffb88a',D='#d0401e';ell(x,2,1.5,1.4,1.4,O);ell(x,8,1.5,1.4,1.4,O);ell(x,5,3.4,3.4,2.8,O);ell(x,5,8,3.8,3.2,O);
 ell(x,1.4,6.6,1.2,1.4,O);ell(x,8.6,6.6,1.2,1.4,O);ell(x,2.6,10,1.6,1,D);ell(x,7.4,10,1.6,1,D);ell(x,5,8.4,2,2,L);px(x,3,3,'#3a1208');px(x,6,3,'#3a1208');R(x,4,5,2,1,D);px(x,3,1,'#ffd8c0');R(x,2,2,2,1,L)},'#5a1808'));
function bubble(r){return draw(r*2+1,r*2+1,x=>{ell(x,r,r,r,r,'#ff9a5a');ell(x,r,r,r-1,r-1,'#ffcf9a');ell(x,r+.6,r+.8,r-2.2,r-2.2,'#ffe2c4');
 R(x,Math.round(r*.45),Math.round(r*.4),2,2,'#ffffff');px(x,Math.round(r*.45)+2,Math.round(r*.4)-1,'#ffffff');px(x,Math.round(r*1.5),Math.round(r*1.5),'#ffffff');
 const e=r>6?2:1;R(x,r-2,r,1,e,'#7a3010');R(x,r+2,r,1,e,'#7a3010');R(x,r-1,r+e+1,3,1,'#c85a2a');
 const q=rng(r);for(let i=0;i<r;i++)px(x,Math.round(r+(q()-.5)*r*1.2),Math.round(r+(q()-.5)*r*1.2),'#fff6e8')},'#8a3c10')}
def('boble',bubble(5));
def('bobleStor',bubble(8));
/* slikstænger: stribet rosa og hvid, runde i den frie ende */
function stang(h,top){return draw(12,h,x=>{if(top)rr(x,1,-8,10,h+8,5,'#ffffff');else rr(x,1,0,10,h+8,5,'#ffffff');
 x.globalCompositeOperation='source-atop';for(let j=-12;j<h+12;j++)for(let i=0;i<12;i++)if((((j+i*.7)|0)%10+10)%10<5)R(x,i,j,1,1,'#ff5a92');
 R(x,8,0,3,h,'rgba(60,0,40,.22)');R(x,2,0,2,h,'rgba(255,255,255,.45)');x.globalCompositeOperation='source-over'},'#5a1030')}
def('stangTop1',stang(50,true));def('stangTop2',stang(84,true));def('stangBot1',stang(41,false));def('stangBot2',stang(75,false));
/* madpakken (v1.4): figenstang i åbent papir, sød kiks og en stabel kiks som barriere */
def('figenstang',draw(17,9,x=>{const B='#6e3422',B2='#4a2014',B3='#9a5434',W='#eef6e0',G='#5aa84a';
 rr(x,3,1,13,7,2,B2);rr(x,3,1,13,6,2,B);R(x,5,2,10,1,B3);R(x,6,2,3,1,'#c07a4e');
 for(const[i,j]of[[7,4],[10,3],[12,5],[9,6],[14,4],[6,6]])px(x,i,j,'#e8c890');
 /* papiret er trukket halvt af */
 R(x,0,1,6,7,W);R(x,0,1,6,1,'#ffffff');R(x,0,7,6,1,'#c8d4b8');R(x,1,3,4,1,G);R(x,1,5,3,1,G);px(x,6,2,W);px(x,6,4,W);px(x,6,6,W);px(x,0,0,W);px(x,2,0,W);px(x,4,0,W);px(x,1,8,W);px(x,3,8,W)},'#2a1008'));
def('kiks',draw(12,12,x=>{const K='#e8bc70',K2='#c08a3c',K3='#f8dc9c';
 ell(x,6,6,5.6,5.6,K2);for(let k=0;k<12;k++){const an=k/12*6.283;ell(x,6+Math.cos(an)*5,6+Math.sin(an)*5,1.2,1.2,K2)}
 ell(x,6,5.7,4.8,4.8,K);ell(x,4.6,4,2.4,1.4,K3);
 for(const[i,j]of[[4,5],[7,5],[5,8],[8,8],[6,3],[3,7]])px(x,i,j,'#9a6a28');px(x,9,6,'#9a6a28')},'#4a2c08'));
function kiksestabel(h){return draw(12,h,x=>{for(let j=0;j<h;j+=5){const o=((j/5)|0)%3-1;rr(x,1+o,j,10,5,2,'#c08a3c');rr(x,1+o,j,10,4,2,'#e8bc70');R(x,3+o,j+1,5,1,'#f8dc9c');px(x,4+o,j+2,'#9a6a28');px(x,8+o,j+2,'#9a6a28')}
 x.globalCompositeOperation='source-atop';R(x,9,0,3,h,'rgba(60,30,0,.2)');x.globalCompositeOperation='source-over'},'#4a2c08')}
def('kiksestabelTop1',kiksestabel(50));def('kiksestabelTop2',kiksestabel(84));def('kiksestabelBot1',kiksestabel(41));def('kiksestabelBot2',kiksestabel(75));
/* kæmpebakterien: drillesyg, ikke uhyggelig */
def('bossBakterie',draw(54,54,x=>{const G='#86d650',G2='#4ea43a',G3='#c4f49a';
 line(x,20,10,15,2,G2);line(x,21,10,16,2,G2);line(x,34,10,39,2,G2);line(x,33,10,38,2,G2);ell(x,15,2,2,2,G3);ell(x,39,2,2,2,G3);
 for(let k=0;k<14;k++){const an=k/14*6.283+.2;ell(x,27+Math.cos(an)*21,30+Math.sin(an)*20,3.2,3.2,G2)}
 ell(x,4,34,4,3,G2);ell(x,50,24,4,3,G2);ell(x,4,33,3,2,G);ell(x,50,23,3,2,G);
 ell(x,27,30,22,21,G2);ell(x,27,29,21,20,G);ell(x,18,17,8,4,G3);ell(x,15,16,3,1.6,'#ffffff');
 for(const[i,j,r]of[[38,40,2],[12,38,1.6],[42,18,1.4],[30,46,1.4]])ell(x,i,j,r,r,G2);
 ell(x,19,26,6,7,'#ffffff');ell(x,35,26,6,7,'#ffffff');ell(x,17,28,3,3.6,'#1a2a14');ell(x,33,28,3,3.6,'#1a2a14');R(x,16,25,2,2,'#ffffff');R(x,32,25,2,2,'#ffffff');
 line(x,13,17,22,15,'#2a5a20');line(x,13,18,22,16,'#2a5a20');line(x,32,15,41,17,'#2a5a20');line(x,32,16,41,18,'#2a5a20');
 ell(x,27,39,10,5.5,'#4a1a2a');ell(x,27,36.2,10.5,3.6,G);ell(x,29,42,4,2.2,'#ff7a90');R(x,22,38,3,3,'#ffffff');R(x,30,38,3,3,'#ffffff');
 ell(x,11,35,3,2,'#ffa0b4');ell(x,43,35,3,2,'#ffa0b4')},'#1a3a14'));
/* Tandslottets port: lukket. Seks huller til nøgler i buen */
const PORT_HOLES=OD.PORT_HOLES=[[10,30],[16,18],[24,11],[34,11],[42,18],[48,30]];
OD.drawPortFrame=(x)=>{const S='#f4eee0',S2='#d8cfc0',S3='#ffffff';
 R(x,0,26,58,72,S);ell(x,29,28,29,27,S);R(x,0,26,1,72,S2);R(x,57,26,1,72,S2);
 for(let j=34;j<98;j+=8){R(x,0,j,6,1,S2);R(x,52,j,6,1,S2)}for(let j=38;j<98;j+=8){R(x,3,j-4,1,4,S2);R(x,55,j-4,1,4,S2)}
 ell(x,20,8,6,2,S3);R(x,0,94,58,4,S2);
 for(const[i,j]of PORT_HOLES){ell(x,i,j,3,3,'#a89a88');ell(x,i,j,2,2,'#4a3a5a')}};
OD.drawPortDoor=(x,ox,w,side)=>{/* en dørfløj fra (ox, 34) med bredden w. side -1 venstre, 1 højre */
 const B=C.bla,B2=C.bla2,BL='#8a98ff';R(x,ox,34,w,64,B);for(let i=ox+4;i<ox+w;i+=5)R(x,i,34,1,64,B2);R(x,ox,34,w,1,BL);
 R(x,ox,48,w,3,C.guld2);R(x,ox,48,w,1,C.guld);R(x,ox,78,w,3,C.guld2);R(x,ox,78,w,1,C.guld);
 for(let i=ox+2;i<ox+w-1;i+=6){px(x,i,49,'#fff4b0');px(x,i,79,'#fff4b0')}
 const kx=side<0?ox+w-4:ox+2;if(w>6){R(x,kx,60,2,6,C.guld);px(x,kx,61,'#7a5410')}};
def('bossPort',draw(58,98,x=>{OD.drawPortFrame(x);ell(x,29,38,22,12,C.bla);OD.drawPortDoor(x,7,22,-1);OD.drawPortDoor(x,29,22,1);
 ell(x,29,38,22,12,C.bla);for(let i=11;i<51;i+=5)R(x,i,28,1,10,C.bla2);R(x,8,30,42,1,'#8a98ff');R(x,29,26,1,72,C.bla2);ell(x,29,26.5,4,2.4,C.guld);px(x,29,25,'#fff4b0')},'#2a1a4a'));

/* ============ HUD, IKONER OG PYNT ============ */
def('heart',sp(['.rr.rr.','rwrrrrr','rrrrrrd','.rrrrd.','..rrd..','...d...'],{r:'#ef3a56',w:'#ffb0c0',d:'#c0203c'},'#3a0a18'));
def('heartOff',sp(['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#4a3466'},'#1e1236'));
def('star',sp(['....y....','...yyy...','...ywy...','yyyywyyyy','.yyyyyyo.','..yyyyo..','..yyyyo..','.yyo.yyo.','.yo...yo.'],{y:'#ffd23f',w:'#fff6c0',o:'#e8a81a'},'#5a3c08'));
def('starOff',sp(['....y....','...yyy...','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.yy...yy.'],{y:'#3a4270'},'#1a2040'));
def('hand',sp(['....kk......','...kwwk.....','...kwwk.....','...kwwkkk...','...kwwkwwkk.','.kkkwwkwwkwk','kwwkwwwwwkwk','kwwwwwwwwwwk','.kwwwwwwwwsk','..kwwwwwwsk.','...kwwwwwsk.','....kbbbbk..','....kkkkkk..'],{k:'#1a1a2e',w:'#ffffff',s:'#d4dcf0',b:C.bla}));
def('ikonBoerst',draw(20,20,x=>{for(let k=0;k<3;k++)line(x,2+k,17,12+k,7,k===0?C.blaL:k===1?C.bla:C.bla2);line(x,4,16,7,13,C.mint);
 line(x,13,6,16,3,'#fbf7ec');line(x,14,6,17,3,'#fbf7ec');for(let i=0;i<4;i++){line(x,12+i,4-i+2,12+i,4-i,'#ffffff')}
 ell(x,11,4,3,2.6,'#ffffff');ell(x,16,8,2.4,2.2,'#ffffff');ell(x,8,7,1.6,1.6,'#ffffff');ell(x,15,2,1.4,1.4,C.mintL);px(x,10,3,C.mintL);px(x,16,8,C.mintL);
 R(x,17,13,1,3,C.guld);R(x,16,14,3,1,C.guld)},'#141a3a'));
def('ikonUr',draw(24,18,x=>{ell(x,16,9,8,8,C.bla2);ell(x,16,9,7,7,C.bla);ell(x,16,9,5.6,5.6,C.creme);R(x,16,4,1,6,C.navy);R(x,16,9,4,1,C.navy);px(x,16,9,'#e83a4a');
 for(const[i,j]of[[16,4],[21,9],[16,14],[11,9]])px(x,i,j,C.bla2);R(x,10,1,3,2,C.guld);R(x,20,1,3,2,C.guld);
 R(x,0,13,13,3,C.bla);R(x,0,13,13,1,C.blaL);R(x,8,14,4,1,C.mint);for(let i=0;i<5;i++)R(x,1+i,10,1,3,i%2?C.mintL:'#ffffff');ell(x,3,9,2,1.4,'#ffffff')},'#141a3a'));
def('ikonAlbum',draw(12,12,x=>{rr(x,0,0,12,12,2,C.rosa2);rr(x,1,0,11,11,2,C.rosa);R(x,1,0,2,12,'#c05a88');rows(x,['.ww.','wwww','wwww','w.w.'],{w:'#ffffff'},5,3);px(x,10,1,C.guld);px(x,9,2,C.guld)},'#141a3a'));
def('ikonTand',sp(['.hWWWWw.','hWWWWWWw','WWWWWWWs','WWWWWWWs','wWWWWWss','.wWWWws.','.wWs.ws.','.ws...s.'],TP,OUT));
def('ikonBakterie',draw(10,10,x=>{ell(x,5,5.5,4.4,4,'#4ea43a');ell(x,5,5.2,4,3.6,'#86d650');line(x,3,2,2,0,'#4ea43a');line(x,7,2,8,0,'#4ea43a');R(x,2,4,2,2,'#ffffff');R(x,6,4,2,2,'#ffffff');px(x,2,5,'#1a2a14');px(x,6,5,'#1a2a14');R(x,4,7,3,1,'#4a1a2a');px(x,3,3,'#c4f49a')},'#1a3a14'));
def('wHjem',draw(10,10,x=>{for(let i=0;i<5;i++)R(x,4-i,i,2+2*i,1,i===4?'#a83a3a':'#d84a4a');R(x,1,5,8,5,C.creme);R(x,1,5,8,1,'#d8d0c0');R(x,2,6,2,2,'#ffd86a');R(x,6,7,2,3,C.bla);px(x,7,8,C.guld);R(x,6,1,1,2,'#7a4a3a')},'#141a3a'));
def('wBy',draw(10,10,x=>{R(x,0,4,4,6,'#6a7ab8');R(x,4,1,6,9,C.bla);R(x,0,4,4,1,'#9aa8e8');R(x,4,1,6,1,C.blaL);for(const[i,j]of[[1,6],[5,3],[8,3],[5,6],[8,7],[2,8]])px(x,i,j,C.guld);ell(x,1.5,1.2,1.2,1.2,'#fff4c8')},'#141a3a'));
def('wFe',draw(10,10,x=>{R(x,1,4,8,6,'#fbf7ec');R(x,3,2,4,8,'#ffffff');for(let j=0;j<3;j++){R(x,1+j*0,4-j,2,1,C.rosa2);R(x,7,4-j,2,1,C.rosa2)}for(let j=0;j<3;j++)R(x,3+j,2-j+0,4-2*j,1,C.rosa2);
 px(x,4,0,C.guld);R(x,4,7,2,3,C.bla);px(x,4,4,C.guld);px(x,5,4,C.guld);R(x,1,9,8,1,'#d8d0e0')},'#141a3a'));
/* klistermærker: rundt mærke med hvid kant og et lille billede pr. bane */
function maerke(bg,bg2,fn){return draw(24,24,x=>{ell(x,12,12.5,12,11.5,'rgba(10,14,36,.35)');ell(x,12,12,11.6,11.6,'#ffffff');ell(x,12,12,10,10,bg2);ell(x,12,11.4,9.6,9.4,bg);
 x.save();fn(x);x.restore();R(x,6,4,3,1,'rgba(255,255,255,.7)');R(x,5,5,1,2,'rgba(255,255,255,.7)')})}
const M=[
 /* 0 badeværelset: krus med to tandbørster */
 ['#9ae8e0','#5ac8bc',x=>{R(x,8,11,8,8,C.rosa);R(x,8,11,8,1,C.rosaL);R(x,14,12,2,7,C.rosa2);R(x,9,6,2,6,C.bla);R(x,8,4,4,3,'#ffffff');R(x,13,7,2,5,C.mint2);R(x,12,5,4,3,'#ffffff');px(x,9,4,C.mintL);px(x,13,5,C.mintL)}],
 /* 1 børneværelset: pude med en tand */
 ['#b8a8ff','#8a78e0',x=>{rr(x,4,11,16,8,3,'#8ab0ff');rr(x,4,11,16,6,3,'#c8d8ff');R(x,6,13,5,1,'#ffffff');const O={};for(const k in TP)O[k]='#4a3a8a';for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1]])rows(x,TOOTH.slice(0,7),O,8+dx,5+dy);rows(x,TOOTH.slice(0,7),TP,8,5);ell(x,16,7,2,2,'#fff4c8');ell(x,17,6,1.6,1.6,'#b8a8ff')}],
 /* 2 over tagene: tag, skorsten og måne */
 ['#7a90e8','#4a5cc0',x=>{for(let j=0;j<6;j++)R(x,5+j,13-j+3,14-2*j,1,'#c84a4a');R(x,5,16,14,4,'#e8d8b8');R(x,8,17,2,2,'#ffd86a');R(x,14,17,2,2,'#ffd86a');R(x,15,9,2,4,'#8a4a3a');ell(x,8,7,2.6,2.6,'#fff4c8');ell(x,9,6,2,2,'#7a90e8')}],
 /* 3 gaden: gadelygte */
 ['#ffc070','#e8902a',x=>{R(x,11,9,2,11,'#3a4060');R(x,9,19,6,2,'#3a4060');R(x,9,6,6,1,'#3a4060');R(x,10,7,4,3,'#fff4b0');R(x,11,5,2,1,'#3a4060');ell(x,12,8,4,3,'rgba(255,250,200,.35)')}],
 /* 4 parken: træ */
 ['#9ae07a','#5ab04a',x=>{R(x,11,13,2,7,'#7a4a2a');ell(x,12,10,6,5,'#2f8a44');ell(x,11,9,4.6,3.8,'#46a85a');px(x,9,8,'#8ad87a');px(x,14,11,'#e83a4a');px(x,10,12,'#e83a4a');R(x,6,19,12,1,'#46a85a')}],
 /* 5 havnen: sejlbåd */
 ['#7ac8f0','#3a90d0',x=>{R(x,12,5,1,11,'#5a3a2a');for(let j=0;j<9;j++)R(x,13,6+j,Math.round(j*.6)+1,1,'#ffffff');for(let j=0;j<8;j++)R(x,11-Math.round(j*.5),8+j,Math.round(j*.5),1,'#f6f2ea');R(x,6,16,13,2,'#d84a4a');R(x,7,18,11,1,'#a83a3a');R(x,4,19,16,1,'#ffffff')}],
 /* 6 slikskoven: slikkepind */
 ['#ffb0d8','#e878b0',x=>{R(x,11,12,2,8,'#ffffff');ell(x,12,9,5,5,'#ff5a9a');for(let a=0;a<9;a+=.3){const r=a*.5;px(x,Math.round(12+Math.cos(a*1.6)*r),Math.round(9+Math.sin(a*1.6)*r),'#ffffff')}}],
 /* 7 sodavandssøen: bobler */
 ['#ffc890','#f08a3a',x=>{for(const[i,j,r]of[[9,13,4],[15,9,3],[15,16,2],[8,6,1.6]]){ell(x,i,j,r,r,'#ff9a5a');ell(x,i,j,r-1,r-1,'#ffe2c4');px(x,Math.round(i-r/2),Math.round(j-r/2),'#ffffff')}}],
 /* 8 tandslottet: slot */
 ['#d8c0ff','#a080e0',x=>{R(x,7,10,10,9,'#ffffff');R(x,5,8,4,11,'#fbf7ec');R(x,15,8,4,11,'#fbf7ec');for(let j=0;j<4;j++){R(x,7-j+0,7-j+1,0,0,'#fff');}
  for(let j=0;j<3;j++){R(x,5+j,7-j,4-2*j,1,C.rosa2);R(x,15+j,7-j,4-2*j,1,C.rosa2)}R(x,10,5,4,5,'#ffffff');for(let j=0;j<2;j++)R(x,10+j,4-j,4-2*j,1,C.rosa2);R(x,11,15,2,4,C.bla);px(x,11,7,C.guld);px(x,12,2,C.guld)}]];
M.forEach(([bg,bg2,fn],i)=>def('maerke'+i,maerke(bg,bg2,fn)));
def('maerkeUr',maerke('#7ae0c8','#3fb89c',x=>{ell(x,14,10,5,5,C.bla2);ell(x,14,10,4,4,C.creme);R(x,14,7,1,4,C.navy);R(x,14,10,3,1,C.navy);R(x,4,15,10,2,C.bla);for(let i=0;i<4;i++)R(x,5+i,12,1,3,i%2?C.mintL:'#ffffff');px(x,18,15,C.guld);px(x,6,6,C.guld)}));
def('maerkeTom',draw(24,24,x=>{ell(x,12,12,11.6,11.6,'rgba(120,100,60,.35)');ell(x,12,12,10,10,'#e8dcc0');for(let k=0;k<24;k++){if(k%2)continue;const an=k/24*6.283;R(x,Math.round(12+Math.cos(an)*10.5),Math.round(12+Math.sin(an)*10.5),1,1,'#b8a880')}}));

/* ============ BØRSTELEG OG BØRSTEUR ============ */
def('boersteStor',draw(70,16,x=>{
 /* hoved med børster opad (klatten lander ved 10,2 med omrids) */
 rr(x,0,8,24,6,3,C.bla);R(x,1,8,22,1,C.blaL);R(x,2,13,20,1,C.bla2);
 for(let i=0;i<10;i++){const tx=2+i*2;R(x,tx,1,2,7,i%2?C.mintL:'#ffffff');px(x,tx+1,1,i%2?'#9ae8d8':'#e8eef8');R(x,tx,7,2,1,'#d4dcec')}
 R(x,23,10,8,3,C.bla);R(x,23,10,8,1,C.blaL);
 rr(x,30,7,40,9,4,C.bla);R(x,32,8,36,2,C.blaL);R(x,31,14,38,1,C.bla2);rr(x,44,9,18,5,2,C.mint);R(x,46,10,14,1,C.mintL);for(let i=47;i<60;i+=3)R(x,i,12,1,1,C.mint2);ell(x,66,11,1.4,1.4,C.bla2)},'#141a3a'));
def('pastaTube',draw(42,18,x=>{R(x,0,7,3,5,'#ffffff');R(x,0,7,3,1,'#ffffff');R(x,3,5,4,9,C.bla);R(x,3,5,4,1,C.blaL);
 for(let i=0;i<32;i++){const h=16-Math.round(Math.max(0,i-22)*.5);R(x,7+i,(18-h)>>1,1,h,'#fbf7ec')}
 R(x,7,1,22,1,'#ffffff');R(x,9,5,18,8,C.bla);R(x,9,5,18,1,C.blaL);R(x,12,8,12,2,C.mint);R(x,11,10,14,1,C.mint2);
 ell(x,18,8,2,2,'#ffffff');rows(x,['.ww.','wwww','.ww.'],{w:'#ffffff'},20,7);R(x,7,15,24,1,'#c8cce0');
 R(x,38,1,4,16,'#d4d8e8');for(let j=2;j<16;j+=2)R(x,38,j,4,1,'#a8acc4')},'#141a3a'));
def('pastaKlat',draw(5,3,x=>{R(x,0,1,5,2,'#ffffff');R(x,1,0,3,1,'#ffffff');R(x,1,1,3,1,C.mint);px(x,2,0,'#ffffff');R(x,0,2,5,1,'#e0f4f0')},'#2a4a6a'));
def('boersteMund',draw(32,10,x=>{rr(x,0,5,12,4,2,C.bla);for(let i=0;i<5;i++)R(x,1+i*2,0,2,5,i%2?C.mintL:'#ffffff');R(x,12,6,6,2,C.bla);rr(x,17,5,15,5,2,C.bla);R(x,18,5,13,1,C.blaL);R(x,21,7,7,1,C.mint)},'#141a3a'));

/* ============ QUIZBILLEDER ============ */
def('qBoerste',draw(26,12,x=>{rr(x,0,6,10,4,2,C.bla);for(let i=0;i<4;i++)R(x,1+i*2,2,2,4,i%2?C.mintL:'#ffffff');ell(x,5,1.6,3,1.6,'#ffffff');R(x,4,1,2,1,C.mint);R(x,10,7,4,2,C.bla);rr(x,13,6,13,5,2,C.bla);R(x,14,6,11,1,C.blaL);R(x,17,8,6,1,C.mint)},'#141a3a'));
def('qSke',draw(12,22,x=>{ell(x,6,5,5,5.6,'#a8b0c4');ell(x,6,5,4.4,5,'#d8dcec');ell(x,6.4,5.8,3,3.6,'#b8bed4');R(x,3,2,2,2,'#ffffff');R(x,5,10,2,10,'#c0c6d8');R(x,5,10,1,10,'#e8ecf6');ell(x,6,19.5,2,2.2,'#c0c6d8');px(x,5,19,'#e8ecf6')},'#2a3048'));
def('qVoksen',draw(22,22,x=>{rr(x,1,15,20,7,4,C.bla);R(x,3,15,16,1,C.blaL);R(x,9,13,4,4,'#e6ae8c');ell(x,11,8,5.6,6.2,'#f2c4a0');
 ell(x,11,3.6,6.4,3.4,'#6a3e24');R(x,5,3,2,8,'#6a3e24');R(x,15,3,2,8,'#6a3e24');R(x,7,5,8,1,'#6a3e24');px(x,9,2,'#8a5a3a');
 R(x,8,8,1,2,OUT);R(x,13,8,1,2,OUT);R(x,9,12,4,1,'#c84a62');px(x,8,11,'#c84a62');px(x,13,11,'#c84a62');px(x,7,11,'#ffa0b0');px(x,14,11,'#ffa0b0');R(x,9,17,4,1,C.creme);px(x,11,18,C.creme)},'#2a1a14'));
def('qBamse',draw(20,22,x=>{const B='#c8904a',B2='#a06a2a',L='#f0c890';ell(x,4,3,2.6,2.6,B);ell(x,16,3,2.6,2.6,B);ell(x,4,3,1.2,1.2,L);ell(x,16,3,1.2,1.2,L);
 ell(x,10,16,6.5,5.5,B);ell(x,10,16.6,3.6,3.4,L);ell(x,3,14,2.4,2,B);ell(x,17,14,2.4,2,B);ell(x,5,20,2.6,1.6,B2);ell(x,15,20,2.6,1.6,B2);
 ell(x,10,8,6.6,5.8,B);ell(x,10,10,3,2.2,L);R(x,9,9,2,1,'#3a2010');px(x,10,10,'#3a2010');R(x,7,6,1,2,'#1a1010');R(x,12,6,1,2,'#1a1010');R(x,8,13,4,1,C.rosa2);px(x,10,14,C.rosa2);px(x,6,4,'#e0b070')},'#3a2010'));
function tandBue(x,ox,oy,n,up){for(let i=0;i<n;i++){const an=Math.PI*(up?1:0)+(i+.5)/n*Math.PI*(up?1:1)*(up?1:1);const a2=up?Math.PI+(i+.5)/n*Math.PI:(i+.5)/n*Math.PI;
  const cx=ox+11+Math.cos(a2)*10,cy=oy+(up?8:2)+Math.sin(a2)*7;ell(x,cx,cy,2.2,2.2,'#f08aa8');}
 for(let i=0;i<n;i++){const a2=up?Math.PI+(i+.5)/n*Math.PI:(i+.5)/n*Math.PI;const cx=ox+11+Math.cos(a2)*10,cy=oy+(up?8:2)+Math.sin(a2)*7;R(x,Math.round(cx-1),Math.round(cy-1),2,3,'#ffffff');px(x,Math.round(cx),Math.round(cy+1),'#c8cce0')}}
def('qTi',draw(24,12,x=>{tandBue(x,1,1,10,true)},'#5a1a2a'));
def('qTyve',draw(24,22,x=>{tandBue(x,1,1,10,true);tandBue(x,1,11,10,false)},'#5a1a2a'));
def('qSol',draw(18,18,x=>{for(let k=0;k<8;k++){const an=k/8*6.283;line(x,9,9,Math.round(9+Math.cos(an)*8.4),Math.round(9+Math.sin(an)*8.4),C.guld2)}ell(x,9,9,5.4,5.4,C.guld2);ell(x,9,9,4.8,4.8,C.guld);
 px(x,7,8,'#7a4a10');px(x,11,8,'#7a4a10');R(x,8,11,3,1,'#c86a10');px(x,6,10,'#ffa070');px(x,12,10,'#ffa070');R(x,6,6,2,1,C.guld3)},'#7a5010'));
def('qMaane',draw(16,16,x=>{ell(x,8,8,7.4,7.4,'#fff2c0');ell(x,11,6,6,6,'rgba(0,0,0,0)');x.globalCompositeOperation='destination-out';ell(x,11.5,5.5,6,6,'#000');x.globalCompositeOperation='source-over';px(x,4,9,'#e8d8a0');px(x,5,12,'#e8d8a0');px(x,13,13,C.guld);px(x,14,3,'#ffffff')},'#3a3a6a'));
def('qSolMaane',draw(26,16,x=>{x.drawImage(OD.S('qSol'),-1,-1,18,18);x.globalCompositeOperation='destination-out';ell(x,19,8,7,7,'#000');x.globalCompositeOperation='source-over';
 ell(x,19,8,6.4,6.4,'#fff2c0');x.globalCompositeOperation='destination-out';ell(x,21.6,6,5,5,'#000');x.globalCompositeOperation='source-over';px(x,16,10,'#e8d8a0');px(x,24,13,C.guld);px(x,23,2,'#ffffff')},'#3a3a6a'));
def('qGulerod',draw(12,20,x=>{for(const[a,b,c,d]of[[6,6,4,0],[6,6,7,1],[6,6,2,2],[6,6,9,3]])line(x,a,b,c,d,'#3aa04a');px(x,4,0,'#6ad070');px(x,7,1,'#6ad070');
 for(let j=0;j<14;j++){const w=Math.max(1,Math.round(8-j*.56));R(x,Math.round(6-w/2),6+j,w,1,'#f08a24')}R(x,4,7,1,6,'#ffb85a');for(const[i,j]of[[3,9],[7,11],[4,14],[6,16]])R(x,i,j,2,1,'#c06414')},'#4a2408'));
def('qVand',draw(14,18,x=>{R(x,1,0,12,18,'#dcecff');R(x,2,5,10,12,'#5ab0ff');R(x,2,5,10,1,'#a8dcff');R(x,2,6,10,1,'#7cc4ff');R(x,3,8,1,7,'#a8dcff');px(x,8,10,'#ffffff');px(x,6,13,'#ffffff');
 R(x,1,0,1,18,'#ffffff');R(x,12,0,1,18,'#c8d8f0');R(x,1,17,12,1,'#c8d8f0');R(x,2,1,1,3,'#ffffff')},'#2a3a5a'));
def('qSodavand',draw(12,22,x=>{R(x,4,0,4,2,'#c83a3a');R(x,4,0,4,1,'#ff6a6a');R(x,4,2,4,4,'#e8f0f8');R(x,4,2,1,4,'#ffffff');for(let j=0;j<3;j++)R(x,3-j,6+j,6+2*j,1,'#ff8a2a');
 rr(x,0,9,12,13,3,'#ff8a2a');R(x,1,12,10,5,'#ffffff');R(x,3,14,6,1,C.bla);R(x,1,9,2,11,'#ffb070');for(const[i,j]of[[8,10],[5,19],[9,18],[6,7]])px(x,i,j,'#ffe0c0')},'#5a2a08'));
def('qMaage',draw(24,15,x=>{ell(x,12,8,7,4,'#ffffff');ell(x,17,5,3.4,3,'#ffffff');R(x,20,5,4,2,'#ffc030');px(x,20,6,'#e89010');R(x,18,4,1,1,OUT);
 for(let i=0;i<9;i++)R(x,4+i,6-Math.round(Math.sin(i/8*3.14)*5),3,2,'#9aa4b8');R(x,4,6,3,1,'#5a6478');R(x,0,8,6,2,'#ffffff');R(x,0,9,3,1,'#9aa4b8');R(x,10,12,1,3,'#ffc030');R(x,13,12,1,3,'#ffc030');R(x,9,14,3,1,'#ffc030');R(x,12,14,3,1,'#ffc030');ell(x,12,9.5,5,1.6,'#e4e8f0')},'#2a3048'));
def('qKrabbe',draw(22,14,x=>{const Rd='#e8483a',Rd2='#b02a20';ell(x,11,8,7,4.2,Rd2);ell(x,11,7.6,6.4,3.6,Rd);ell(x,9,6,3,1.2,'#ff8a7a');
 for(let k=0;k<3;k++){line(x,5,9+k,1,11+k,Rd2);line(x,17,9+k,21,11+k,Rd2)}ell(x,3,3,2.6,2.2,Rd);ell(x,19,3,2.6,2.2,Rd);px(x,3,1,'#2a0a08');px(x,19,1,'#2a0a08');R(x,3,0,1,1,Rd);
 R(x,8,2,1,3,Rd2);R(x,13,2,1,3,Rd2);R(x,7,1,2,2,'#ffffff');R(x,13,1,2,2,'#ffffff');px(x,7,2,'#1a0a08');px(x,14,2,'#1a0a08');R(x,9,9,4,1,'#7a1a14')},'#3a0a08'));
def('qNarhval',draw(26,13,x=>{const G='#8a9ab8',G2='#5a6a8a',L='#d8e0ee';ell(x,10,7,8.5,4.6,G2);ell(x,10,6.6,8,4.2,G);ell(x,11,9,6,2,L);
 for(let i=0;i<4;i++){R(x,0,4+i,2+i,1,G2)}R(x,0,8,3,1,G2);R(x,0,9,2,1,G2);
 for(const[i,j]of[[6,4],[9,3],[12,5],[8,6],[14,3],[4,6]])px(x,i,j,G2);R(x,15,6,1,1,OUT);R(x,14,9,3,1,'#5a3a4a');ell(x,8,11,2.2,1,G2);
 for(let i=0;i<9;i++){const yy=6-Math.round(i*.45);R(x,17+i,yy,1,2,'#fbf7ec');if(i%2)px(x,17+i,yy+1,'#b8ae94')}px(x,25,2,'#ffffff')},'#1e2638'));
def('qKlat',draw(26,12,x=>{rr(x,0,7,10,4,2,C.bla);for(let i=0;i<4;i++)R(x,1+i*2,3,2,4,i%2?C.mintL:'#ffffff');R(x,4,1,3,2,'#ffffff');px(x,5,1,C.mint);R(x,10,8,4,2,C.bla);rr(x,13,7,13,5,2,C.bla);R(x,14,7,11,1,C.blaL);R(x,17,9,6,1,C.mint)},'#141a3a'));
def('qMeget',draw(26,20,x=>{rr(x,0,15,10,4,2,C.bla);for(let i=0;i<4;i++)R(x,1+i*2,11,2,4,i%2?C.mintL:'#ffffff');R(x,10,16,4,2,C.bla);rr(x,13,15,13,5,2,C.bla);R(x,14,15,11,1,C.blaL);
 for(let j=0;j<5;j++){ell(x,6+(j%2?2:-1),11-j*2.2,7-j,2.4,'#ffffff');R(x,2+j,11-j*2.2|0,7-j,1,C.mint)}ell(x,7,1.4,2,1.4,'#ffffff')},'#141a3a'));
def('qNyTand',draw(20,20,x=>{ell(x,10,16,9.6,4,'#e07090');ell(x,10,15.4,9,3.4,'#f6a0b4');rows(x,TOOTH.slice(0,6),TP,6,7);ell(x,10,15,4.4,1.4,'#f6a0b4');
 for(const[i,j]of[[3,4],[16,3],[18,9],[2,10]]){px(x,i,j,'#ffffff');px(x,i-1,j,C.guld);px(x,i+1,j,C.guld);px(x,i,j-1,C.guld);px(x,i,j+1,C.guld)}},'#5a1a2a'));
def('qAeble',draw(16,16,x=>{ell(x,8,9.4,7,6.4,'#c82a3a');ell(x,7.6,9,6.4,5.8,'#ef3e52');ell(x,5,7,2,2,'#ff9aa8');R(x,8,1,1,4,'#6a3a10');ell(x,11,2.4,2.4,1.2,'#46b04a');px(x,10,2,'#8ae07a')},'#4a0a14'));
def('qPude',draw(22,14,x=>{rr(x,0,2,22,12,5,'#d8dcf4');rr(x,0,1,22,11,5,'#f4f6ff');R(x,3,4,10,2,'#ffffff');R(x,0,0,3,3,'#f4f6ff');R(x,19,0,3,3,'#f4f6ff');R(x,0,11,3,3,'#d8dcf4');R(x,19,11,3,3,'#d8dcf4');
 for(const[i,j]of[[6,8],[11,6],[16,9]])px(x,i,j,C.blaL)},'#3a4a7a'));
})();
