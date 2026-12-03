/* ============================================================
   TANDFEEN · pladsholder.js (motor, ejes af Fable)
   Spriteregister, temaregister, sceneregister og munden, plus enkle
   PLADSHOLDERE til alt, så spillet kan spilles uden grafikfilerne.
   Opus tegner den rigtige grafik i art.js, art2.js og worlds/ med
   samme navne (OD.def, OD.theme, OD.scene, OD.defMund). De filer
   indlæses senere og vinder. Se KONTRAKT.md. Ret ikke her.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {AW,AH,mkc,R,rr,hex,mod,rng,ell,line,gradV,sp,draw,DARK,INK,YEL,MINT,F}=OD;

/* ---------- sprite-register ---------- */
const SPR=OD.SPR={};
OD.TODO=[];                                  /* navne på pladsholdere, der mangler rigtig grafik */
OD.def=(name,canvas)=>{SPR[name]=canvas;const i=OD.TODO.indexOf(name);if(i>=0)OD.TODO.splice(i,1);return canvas};
const ph=(name,canvas)=>{SPR[name]=canvas;OD.TODO.push(name);return canvas};
const MISSING=draw(12,12,x=>{R(x,0,0,12,12,'#ff3ad0');R(x,2,2,8,8,'#2a0a24');F['?'].rows.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')R(x,4+i,3+j,1,1,'#ff3ad0')})});
/* OD.S(navn, tema): temaets sprites vinder over de fælles. En værdi i theme.sprites kan være et canvas eller et andet spritenavn. */
OD.S=(name,theme)=>{if(name&&name.getContext)return name;const o=theme&&theme.sprites&&theme.sprites[name];if(o)return o.getContext?o:(SPR[o]||SPR[name]||MISSING);return SPR[name]||MISSING};

/* ---------- temaer (baner), scener (skærme) og munden ---------- */
const THEMES=OD.THEMES={};
OD.THEME_TODO=[];
OD.theme=(id,def)=>{def.id=id;THEMES[id]=def;const i=OD.THEME_TODO.indexOf('tema:'+id);if(i>=0)OD.THEME_TODO.splice(i,1)};
const SCENES=OD.SCENES={};
OD.scene=(id,def)=>{def.id=id;def._c=null;SCENES[id]=def;const i=OD.THEME_TODO.indexOf('scene:'+id);if(i>=0)OD.THEME_TODO.splice(i,1)};
/* tegner en scene på kunstlærredet: statisk baggrund (gemt) og let animation */
OD.drawScene=(id,t)=>{const s=SCENES[id];if(!s){R(OD.a,0,0,AW,AH,'#101838');return}if(!s._c)s._c=draw(AW,AH,x=>{if(s.bg)s.bg(x)});OD.a.drawImage(s._c,0,0);if(s.anim)s.anim(OD.a,t)};
OD.defMund=def=>{def._c=null;OD.MUND=def;const i=OD.THEME_TODO.indexOf('mund');if(i>=0)OD.THEME_TODO.splice(i,1)};
/* OD.drawMund(ctx,x,y,ren,t): ren er fire tal fra 0 (beskidt) til 1 (ren) */
OD.drawMund=(ctx,x,y,ren,t)=>{const M=OD.MUND;if(!M._c)M._c=draw(M.w,M.h,c=>M.base(c));ctx.drawImage(M._c,x,y);ctx.save();ctx.translate(x,y);for(let k=0;k<4;k++)if(ren[k]<1)M.plak(ctx,k,ren[k],t);ctx.restore()};

/* små byggeklodser til temaer og scener */
const K=OD.K={
 sky:(x,stops,h=AH)=>gradV(x,0,0,AW,h,stops.map((c,i)=>[i/(stops.length-1),c])),
 band:(x,stops,y0,y1)=>gradV(x,0,y0,AW,y1-y0,stops.map((c,i)=>[i/(stops.length-1),c])),
 floor:(x,stops,seed=41,w=320,h=28)=>{gradV(x,0,0,w,h,stops.map((c,i)=>[i/(stops.length-1),c]));const r=rng(seed);for(let i=0;i<60;i++){x.fillStyle=r()<.5?'rgba(255,255,255,.18)':'rgba(0,0,0,.18)';x.fillRect(r()*w|0,2+(r()*(h-3)|0),1+(r()*2|0),1)}x.fillStyle='rgba(255,255,255,.3)';x.fillRect(0,0,w,1)},
 mix:(c1,c2,t)=>{const A=hex(c1),B=hex(c2);return'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'}
};
function stars(ctx,n,seed,yMax,x0=0,x1=AW){const r=rng(seed);for(let i=0;i<n;i++){const x=x0+(r()*(x1-x0))|0,y=(r()*yMax)|0;R(ctx,x,y,1,1,r()<.3?'#ffd860':(r()<.5?'#ffffff':'#9aa8e0'))}}
function cloud(ctx,cx,cy,w,col){ell(ctx,cx,cy,w/2,3,col);ell(ctx,cx-w*.15,cy-2,w*.28,3,col);ell(ctx,cx+w*.18,cy-1,w*.22,2.5,col);R(ctx,cx-w/2,cy+1,w,2,col)}
function moon(ctx,cx,cy,r){ell(ctx,cx,cy,r+3,r+3,'rgba(255,244,200,.12)');ell(ctx,cx,cy,r,r,'#fff4c8');ell(ctx,cx+r*.3,cy-r*.2,r*.25,r*.25,'#e8dca8')}
/* en række enkle huse med saddeltag og lys i vinduerne. Neutral dansk by: ingen kendte bygninger */
function houses(ctx,seed,x0,x1,baseY,hmin,hvar,col,win){const r=rng(seed);let x=x0;while(x<x1){const w=18+(r()*16|0),h=hmin+(r()*hvar|0),roof=5+(r()*5|0);R(ctx,x,baseY-h,w,h,col);
  for(let j=0;j<roof;j++){const ins=Math.round((roof-j)*(w/2)/roof);R(ctx,x+ins,baseY-h-roof+j,w-2*ins,1,col)}
  if(r()<.6)R(ctx,x+3+(r()*(w-8)|0),baseY-h-roof-2,3,roof,col);
  for(let wy=baseY-h+4;wy<baseY-6;wy+=9)for(let wx=x+3;wx<x+w-5;wx+=7)if(r()<.45)R(ctx,wx,wy,3,4,win);
  x+=w+1+(r()*3|0)}}
OD.drawSnow=(ctx,t,yMax=AH,n=44)=>{const r=rng(1224);ctx.fillStyle='#ffffff';for(let i=0;i<n;i++){const x0=r()*AW,spd=7+r()*12,p=r()*6,y0=r()*yMax;const y=mod(y0+t*spd,yMax),x=mod(x0+Math.sin(t*.8+p)*4,AW);ctx.fillRect(x|0,y|0,r()<.3?2:1,1)}};
Object.assign(OD,{stars,cloud,moon,houses});

/* ---------- fælles HUD-sprites (faste) ---------- */
ph('heart',sp(['.rr.rr.','rwrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#e8283c',w:'#ff9aa8'},'#3a0a14'));
ph('heartOff',sp(['.rr.rr.','rrrrrrr','rrrrrrr','.rrrrr.','..rrr..','...r...'],{r:'#5a2a44'},'#2a1026'));
ph('star',sp(['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],{y:YEL},'#5a3c08'));
ph('starOff',sp(['....y....','....y....','...yyy...','yyyyyyyyy','.yyyyyyy.','..yyyyy..','..yyyyy..','.yyy.yyy.','.y.....y.'],{y:'#3a4266'},'#1a2040'));
ph('hand',sp(['....kk......','...kwwk.....','...kwwk.....','...kwwkkk...','...kwwkwwkk.','.kkkwwkwwkwk','kwwkwwwwwkwk','kwwwwwwwwwwk','.kwwwwwwwwwk','..kwwwwwwwk.','...kwwwwwwk.','....kwwwwk..','....kkkkkk..'],{k:'#1a1a2e',w:'#ffffff'}));

/* ---------- feer (pladsholdere) ---------- */
const FE_COL=[{d:'#b48cff',h:'#ffd84a',w:'#e8dcff'},{d:'#ff8ac0',h:'#7a4a2a',w:'#ffe0f0'},{d:'#7ae8d8',h:'#ff7a4a',w:'#d8fff8'},{d:'#ffcf3b',h:'#2a2a4a',w:'#fff4c8'}];
const fairy=(c,f)=>draw(28,24,x=>{const wh=[7,5,3,5][f];
 ell(x,8,9,6,wh,c.w);ell(x,9,14,4,Math.max(2,wh-2),c.w);R(x,8,9-wh+1,1,1,'#ffffff');
 for(let j=0;j<10;j++)R(x,Math.round(13-j*.45),11+j,Math.round(4+j*.9),1,c.d);R(x,11,20,8,1,'#ffffff');
 R(x,11,21,1,3,'#f4c8a0');R(x,15,21,1,3,'#f4c8a0');
 line(x,16,13,23,11,'#f4c8a0');line(x,23,11,26,7,'#ffffff');R(x,25,5,3,3,YEL);R(x,26,4,1,5,YEL);R(x,24,6,5,1,YEL);
 ell(x,18,8,4,4,'#f4c8a0');ell(x,17,6,4.5,2.6,c.h);R(x,13,6,3,6,c.h);R(x,20,8,1,1,'#2a1a14');R(x,20,10,2,1,'#c8485a')},INK);
for(let i=0;i<4;i++)for(let f=0;f<4;f++)ph('fe'+i+'Fly'+f,fairy(FE_COL[i],f));
/* OD.feFly(i,f) og OD.feStor(i,f): motoren henter feerne her. Stor skaleres op fra Fly, hvis den ikke er tegnet. */
const big={};
OD.feFly=(i,f)=>SPR['fe'+i+'Fly'+(f&3)]||MISSING;
OD.feStor=(i,f)=>{const s=SPR['fe'+i+'Stor'+(f&1)];if(s)return s;const src=OD.feFly(i,(f&1)*2),k='b'+i+(f&1);if(big[k]&&big[k].src===src)return big[k].c;const c=draw(60,52,x=>{x.imageSmoothingEnabled=false;x.drawImage(src,0,0,60,52)});big[k]={src,c};return c};
/* nissehue i juleudgaven */
OD.drawHat=(ctx,x,y,sc=1,stor=false)=>{if(!OD.XMAS)return;const h=OD.S('xmasHat');const ox=stor?28:14,oy=stor?-4:-2,k=stor?2*sc:sc;ctx.drawImage(h,Math.round(x+ox*sc),Math.round(y+oy*sc),h.width*k,h.height*k)};
ph('xmasHat',draw(10,7,x=>{for(let j=0;j<5;j++)R(x,4-Math.min(3,j),j,3+j,1,'#d82a2a');R(x,0,5,10,2,'#f4f4f4');R(x,0,0,2,2,'#f4f4f4')},INK));

/* ---------- ting man samler ---------- */
const tooth=(w,h,face)=>draw(w,h,x=>{rr(x,0,0,w,Math.round(h*.7),3,'#ffffff');R(x,0,Math.round(h*.5),Math.round(w*.38),Math.round(h*.5),'#ffffff');R(x,w-Math.round(w*.38),Math.round(h*.5),Math.round(w*.38),Math.round(h*.5),'#ffffff');R(x,1,1,2,2,'#d8f0ff');R(x,w-2,2,1,Math.round(h*.4),'#c8d8ec');
 if(face){R(x,2,3,1,1,DARK);R(x,w-3,3,1,1,DARK);R(x,3,5,w-6,1,'#e8485a')}},'#3a4a7a');
ph('tand',tooth(8,9,false));
ph('tandGlad',tooth(10,10,true));
ph('tandKlister',draw(20,18,x=>{ell(x,10,9,10,9,'#e87ab0');ell(x,7,6,4,3,'#ffb0d0');x.drawImage(tooth(8,9,true),5,4);R(x,2,12,5,2,'#c04888');R(x,13,13,5,2,'#c04888')},'#6a1a44'));
ph('boerste',draw(16,6,x=>{R(x,0,3,16,2,'#4ab0ff');R(x,0,3,16,1,'#8ad0ff');for(let i=0;i<5;i++)R(x,1+i,0,1,3,i%2?'#ffffff':'#d8f0ff')},'#1a3a6a'));
ph('pasta',draw(14,7,x=>{rr(x,2,0,12,7,2,'#ffffff');R(x,0,2,2,3,'#e8485a');R(x,5,2,7,3,MINT);R(x,13,0,1,7,'#c8d8ec')},'#2a4a6a'));
ph('glimt',sp(['..y..','..y..','yyyyy','..y..','..y..'],{y:'#fff4a0'},'#8a6a10'));
ph('glimtP',sp(['..y..','..y..','yyyyy','..y..','..y..'],{y:'#ffc0e8'},'#8a3a6a'));
ph('noegle',draw(8,10,x=>{ell(x,4,3,3.5,3,GOLD_());R(x,3,2,2,2,'#5a3c08');R(x,3,5,2,5,GOLD_());R(x,5,7,2,1,GOLD_());R(x,5,9,2,1,GOLD_())},'#5a3c08'));
function GOLD_(){return'#f5c518'}
ph('quiz',draw(14,14,x=>{ell(x,7,7,7,7,'#c89418');ell(x,7,7,6,6,YEL);R(x,3,3,3,1,'#fff4c8');F['?'].rows.forEach((r,j)=>{for(let i=0;i<5;i++)if(r[i]==='#')R(x,4+i,3+j,1,1,DARK)})},'#3a2a08'));
ph('checkpoint',draw(10,24,x=>{R(x,4,6,2,18,'#8a94b8');R(x,2,22,6,2,'#6a7498');rr(x,1,0,8,8,3,'#fff4a0');R(x,3,2,4,4,'#ffffff')},'#2a3052'));

/* ---------- farer ---------- */
const germ=(c1,c2)=>draw(12,11,x=>{ell(x,6,6,5.5,5,c1);ell(x,5,4,3,2,c2);R(x,0,3,2,1,c1);R(x,10,2,2,1,c1);R(x,1,9,1,2,c1);R(x,10,9,1,2,c1);R(x,3,4,2,2,'#ffffff');R(x,7,4,2,2,'#ffffff');R(x,4,5,1,1,DARK);R(x,7,5,1,1,DARK);R(x,4,8,4,1,DARK)},'#1a3a1a');
ph('bakterie',germ('#6ad04a','#a8f088'));
ph('bakterie2',germ('#b06ae0','#d8a8ff'));
ph('bolsje',draw(12,8,x=>{ell(x,6,4,4,4,'#e8485a');R(x,5,1,1,6,'#ffffff');R(x,7,1,1,6,'#ffffff');R(x,0,1,2,6,'#ff8a98');R(x,10,1,2,6,'#ff8a98')},'#5a1020'));
ph('slikkepind',draw(8,16,x=>{R(x,3,8,2,8,'#f4f4f4');ell(x,4,4,4,4,'#ff8ac0');ell(x,4,4,2,2,'#ffffff');R(x,4,4,1,1,'#ff8ac0')},'#6a1a44'));
ph('karamel',draw(11,8,x=>{rr(x,0,0,11,8,2,'#b87838');R(x,1,1,9,2,'#e0a868');R(x,2,5,7,1,'#8a5420')},'#4a2408'));
ph('vingummi',draw(10,11,x=>{ell(x,5,3,3,3,'#f0a020');ell(x,5,7,4,4,'#f0a020');R(x,1,1,2,2,'#f0a020');R(x,7,1,2,2,'#f0a020');R(x,4,3,1,1,DARK);R(x,6,3,1,1,DARK);R(x,3,6,2,1,'#ffd070')},'#5a3408'));
const bub=r=>draw(r*2+1,r*2+1,x=>{ell(x,r,r,r,r,'rgba(255,170,90,.85)');ell(x,r,r,r-1.5,r-1.5,'rgba(255,214,160,.9)');R(x,Math.round(r*.5),Math.round(r*.4),2,2,'#ffffff');R(x,r-1,r,1,1,DARK);R(x,r+2,r,1,1,DARK);R(x,r,r+3,2,1,DARK)},'#8a3c10');
ph('boble',bub(5));
ph('bobleStor',bub(8));
const stang=h=>draw(12,h,x=>{for(let j=0;j<h;j++){const k=mod(j,8)<4;R(x,2,j,8,1,k?'#e8485a':'#ffffff');R(x,2,j,2,1,k?'#ff8a98':'#ffffff')}},'#5a1020');
ph('stangTop1',stang(50));ph('stangTop2',stang(84));ph('stangBot1',stang(41));ph('stangBot2',stang(75));
ph('bossBakterie',draw(54,54,x=>{ell(x,27,28,25,24,'#6ad04a');ell(x,20,18,12,8,'#a8f088');for(let k=0;k<10;k++){const an=k/10*6.283;R(x,Math.round(27+Math.cos(an)*25)-1,Math.round(28+Math.sin(an)*24)-1,3,3,'#6ad04a')}
 ell(x,18,24,6,6,'#ffffff');ell(x,36,24,6,6,'#ffffff');R(x,18,24,4,4,DARK);R(x,34,24,4,4,DARK);R(x,16,38,22,3,DARK);R(x,18,41,4,3,'#ffffff');R(x,30,41,4,3,'#ffffff')},'#1a3a1a'));
ph('bossPort',draw(58,98,x=>{rr(x,0,0,58,98,20,'#e8ecff');rr(x,6,10,46,88,16,'#8a6ad0');R(x,28,10,2,88,'#5a3c9a');for(let j=24;j<98;j+=16)R(x,6,j,46,2,'#5a3c9a');ell(x,24,56,2,2,YEL);ell(x,34,56,2,2,YEL)},'#3a2a6a'));

/* ---------- ikoner og klistermærker ---------- */
ph('ikonBoerst',draw(20,20,x=>{R(x,2,10,16,3,'#4ab0ff');for(let i=0;i<7;i++)R(x,3+i,6,1,4,'#ffffff');ell(x,6,4,3,2.5,'#ffffff');ell(x,10,3,2.5,2,'#d8f8ff');R(x,14,2,1,3,MINT);R(x,13,3,3,1,MINT);R(x,16,6,1,3,'#ffffff');R(x,15,7,3,1,'#ffffff')},DARK));
ph('ikonUr',draw(24,18,x=>{ell(x,16,9,8,8,'#ffffff');ell(x,16,9,6.5,6.5,'#2c3a6c');R(x,16,4,1,6,'#ffffff');R(x,16,9,4,1,'#ffffff');R(x,0,13,12,2,'#4ab0ff');for(let i=0;i<5;i++)R(x,1+i,10,1,3,'#ffffff')},DARK));
ph('ikonAlbum',draw(12,12,x=>{rr(x,0,0,12,12,2,'#e87ab0');R(x,2,0,1,12,'#c04888');x.drawImage(SPR.star,3,2,7,7)},DARK));
ph('ikonTand',tooth(10,10,false));
ph('ikonBakterie',germ('#6ad04a','#a8f088'));
ph('wHjem',draw(10,10,x=>{for(let i=0;i<5;i++)R(x,4-i,i,2+2*i,1,'#ffb85a');R(x,1,5,8,5,'#fff4c8');R(x,4,7,2,3,'#8a5420')},DARK));
ph('wBy',draw(10,10,x=>{R(x,0,4,4,6,'#8ab0ff');R(x,5,1,5,9,'#5a86d8');R(x,1,6,1,1,YEL);R(x,6,3,1,1,YEL);R(x,8,6,1,1,YEL)},DARK));
ph('wFe',draw(10,10,x=>{R(x,1,4,2,6,'#ffffff');R(x,7,4,2,6,'#ffffff');R(x,3,6,4,4,'#e8ecff');R(x,1,2,2,2,'#ff8ac0');R(x,7,2,2,2,'#ff8ac0');R(x,4,8,2,2,'#8a6ad0')},DARK));
const MCOL=['#7ae8d8','#b48cff','#5a86d8','#ffb85a','#6ad04a','#4ab0ff','#ff8ac0','#f0a020','#fff4a0'];
for(let i=0;i<9;i++)ph('maerke'+i,draw(24,24,x=>{ell(x,12,12,12,12,'#ffffff');ell(x,12,12,10.5,10.5,MCOL[i]);x.drawImage(tooth(8,9,true),8,7);const g=F[String(i+1)];g.rows.forEach((r,j)=>{for(let k=0;k<5;k++)if(r[k]==='#')R(x,16+k,14+j,1,1,DARK)})}));
ph('maerkeUr',draw(24,24,x=>{ell(x,12,12,12,12,'#ffffff');ell(x,12,12,10.5,10.5,MINT);x.drawImage(SPR.ikonUr,1,4)}));
ph('maerkeTom',draw(24,24,x=>{ell(x,12,12,12,12,'rgba(255,255,255,.25)');ell(x,12,12,10.5,10.5,'#232c58')}));

/* ---------- børsteleg og børsteur ---------- */
ph('boersteStor',draw(72,18,x=>{rr(x,0,8,72,8,4,'#4ab0ff');R(x,2,9,68,2,'#8ad0ff');for(let i=0;i<10;i++)R(x,3+i*2,2,1,6,i%2?'#ffffff':'#d8f0ff');R(x,2,7,22,2,'#2a80d0')}));
ph('pastaTube',draw(44,20,x=>{rr(x,6,2,38,16,4,'#ffffff');R(x,0,7,6,6,'#e8485a');R(x,14,6,24,8,MINT);R(x,42,2,2,16,'#c8d8ec')},'#2a4a6a'));
ph('pastaKlat',draw(7,5,x=>{ell(x,3.5,3,3.5,2.2,'#ffffff');R(x,2,1,3,1,MINT);R(x,3,0,1,1,'#ffffff')}));
ph('boersteMund',draw(34,12,x=>{rr(x,0,6,34,5,2,'#4ab0ff');for(let i=0;i<7;i++)R(x,2+i*2,0,1,6,i%2?'#ffffff':'#d8f0ff')},'#1a3a6a'));
OD.THEME_TODO.push('mund');
OD.MUND={w:200,h:120,_c:null,
 kvarter:[{x:22,y:14,w:76,h:40},{x:102,y:14,w:76,h:40},{x:22,y:66,w:76,h:40},{x:102,y:66,w:76,h:40}],
 base(x){rr(x,0,0,200,120,44,'#e8687a');rr(x,4,4,192,112,40,'#c8485a');rr(x,12,10,176,100,34,'#5a1028');ell(x,100,84,54,22,'#e8788a');
  for(let i=0;i<8;i++){const tx=22+i*19.6,th=30+((i===3||i===4)?6:0);rr(x,tx,14,18,th,5,'#ffffff');R(x,tx+2,16,3,th-6,'#e8f4ff');rr(x,tx,106-th,18,th,5,'#ffffff');R(x,tx+2,108-th,3,th-6,'#e8f4ff')}},
 plak(x,k,ren,t){const q=this.kvarter[k],r=rng(77+k*13),n=Math.ceil((1-ren)*12);x.globalAlpha=.85;for(let i=0;i<12;i++){const px=q.x+4+r()*(q.w-14),py=q.y+4+r()*(q.h-14);if(i<n){R(x,px,py,7,5,'#e8d86a');R(x,px+1,py+1,3,2,'#f4ecA0')}}x.globalAlpha=1;
  const g=Math.ceil((1-ren)*3);for(let i=0;i<g;i++){const gx=q.x+8+i*24,gy=q.y+10+Math.round(Math.sin(t*4+i+k)*3);x.drawImage(SPR.bakterie,gx,gy)}}};

/* ---------- quizbilleder (pladsholdere til de midlertidige quizzer) ---------- */
ph('qAeble',draw(16,16,x=>{ell(x,8,9,7,6.5,'#e8485a');ell(x,5,7,2,2,'#ff9aa8');R(x,8,0,1,4,'#5a3408');R(x,9,1,4,2,'#6ad04a')},INK));
ph('qVand',draw(14,18,x=>{R(x,1,0,12,18,'rgba(200,230,255,.5)');R(x,2,6,10,11,'#5ab0ff');R(x,2,6,10,1,'#a8d8ff');R(x,0,0,1,18,'#ffffff');R(x,13,0,1,18,'#ffffff');R(x,0,17,14,1,'#ffffff')},INK));
ph('qSodavand',draw(10,20,x=>{R(x,3,0,4,4,'#c8ccd8');rr(x,0,4,10,16,3,'#e8485a');R(x,1,9,8,5,'#ffffff');R(x,2,6,1,10,'#ff9aa8')},INK));
ph('qSol',draw(18,18,x=>{for(let k=0;k<8;k++){const an=k/8*6.283;line(x,9,9,Math.round(9+Math.cos(an)*8),Math.round(9+Math.sin(an)*8),YEL)}ell(x,9,9,5,5,YEL);R(x,7,7,2,2,'#fff4c8')},'#8a5a10'));
ph('qSolMaane',draw(26,16,x=>{ell(x,7,8,5,5,YEL);for(let k=0;k<8;k++){const an=k/8*6.283;R(x,Math.round(7+Math.cos(an)*7),Math.round(8+Math.sin(an)*7),1,1,YEL)}ell(x,19,8,6,6,'#fff4c8');ell(x,22,6,5,5,'#2c3a6c')},'#2a2a4a'));
ph('qMaane',draw(16,16,x=>{ell(x,8,8,7.5,7.5,'#fff4c8');ell(x,11,6,6,6,'#141a3a')}));
ph('qGulerod',draw(9,15,x=>{R(x,4,0,1,4,'#3aa04a');R(x,2,1,1,3,'#3aa04a');R(x,6,1,1,3,'#3aa04a');for(let j=0;j<11;j++){const w=Math.max(1,Math.round(7-j*.6));R(x,Math.round(4.5-w/2),4+j,w,1,'#f08a24')}},'#4a2408'));
ph('qPude',draw(22,14,x=>{rr(x,0,2,22,12,5,'#e8ecff');R(x,3,4,10,2,'#ffffff');R(x,0,0,3,3,'#e8ecff');R(x,19,0,3,3,'#e8ecff')},'#3a4a7a'));

/* ---------- pladsholdertemaer til de ni baner ---------- */
const TH=(id,o)=>{OD.THEME_TODO.push('tema:'+id);o.id=id;THEMES[id]=o};
const tiles=(x,c1,c2,s)=>{R(x,0,0,AW,AH,c1);x.fillStyle=c2;for(let i=0;i<AW;i+=s)x.fillRect(i,0,1,AH);for(let j=0;j<AH;j+=s)x.fillRect(0,j,AW,1)};
const night=(x,a,b2,n=60)=>{K.sky(x,[a,b2]);stars(x,n,7,120)};
TH('bad',{col:MINT,bg(x){tiles(x,'#bfe8ec','#a4d4dc',16)},
 layers:[{speed:.5,w:400,h:150,y:0,make(x){rr(x,40,60,90,60,8,'#ffffff');rr(x,46,66,78,20,6,'#d8f0f8');R(x,82,50,6,12,'#c8ccd8');rr(x,50,8,70,44,6,'#8ad0e8');R(x,54,12,62,36,'#d8f8ff');rr(x,240,70,60,82,6,'#f4f4f4');R(x,250,80,40,3,'#ff8ac0')}}],
 ground:{h:28,make(x){tiles(x,'#f4f4f8','#c8d0e0',20);R(x,0,0,320,2,'#ffffff')}},motes:{n:10,col:'rgba(255,255,255,.7)',vy:-8}});
TH('vaerelse',{col:'#b48cff',bg(x){K.sky(x,['#1a2050','#2a3070']);rr(x,200,20,60,50,4,'#0c1430');R(x,204,24,52,42,'#1c2c6a');moon(x,238,40,8);stars(x,12,5,60,204,256)},
 layers:[{speed:.5,w:420,h:152,y:0,make(x){rr(x,30,96,120,56,8,'#5a3c9a');rr(x,36,84,40,20,6,'#e8ecff');rr(x,76,100,74,30,6,'#ff8ac0');rr(x,260,60,50,92,4,'#3a2a6a');for(let j=0;j<4;j++)R(x,264,66+j*22,42,2,'#5a3c9a')}}],
 ground:{h:28,make(x){K.floor(x,['#8a5a34','#6a4424']);for(let i=0;i<320;i+=40)R(x,i,0,1,28,'#5a3818')}},motes:{n:12,col:'rgba(255,244,160,.6)',vy:-4}});
TH('tage',{col:'#8ab0ff',bg(x){night(x,'#0c1238','#2a3a7a',80);moon(x,260,34,12);cloud(x,80,40,50,'#2a3a70');cloud(x,180,70,40,'#2a3a70')},
 layers:[{speed:.3,w:320,h:60,y:108,make(x){houses(x,3,0,320,60,18,22,'#18204a','#ffd860')}},{speed:1,w:320,h:36,y:144,make(x){houses(x,9,0,320,36,10,10,'#0c1230','#ffb85a')}}],
 ground:false,motes:{n:14,col:'rgba(255,255,255,.5)',vy:3,drift:.3}});
TH('gaden',{col:'#ffb85a',bg(x){night(x,'#101840','#3a3a70',50);moon(x,60,30,9)},
 layers:[{speed:.4,w:320,h:100,y:52,make(x){houses(x,21,0,320,100,44,36,'#232a58','#ffd860')}},{speed:.8,w:160,h:70,y:82,make(x){R(x,40,10,2,60,'#0c1230');R(x,36,8,10,3,'#0c1230');ell(x,41,13,3,2,'#fff4a0')}}],
 ground:{h:28,make(x){K.floor(x,['#4a4a68','#3a3a54']);for(let i=0;i<320;i+=12)R(x,i,4+(i%24?0:8),6,1,'#5a5a7a')}}});
TH('parken',{col:'#6ad04a',bg(x){night(x,'#0c1c38','#1c4a50',50);moon(x,250,28,9)},
 layers:[{speed:.4,w:320,h:110,y:42,make(x){const r=rng(5);for(let i=0;i<7;i++){const tx=20+i*46+r()*10;R(x,tx-2,60,4,50,'#2a2018');ell(x,tx,46+r()*10,18+r()*6,22,'#1c4a34')}}}],
 ground:{h:28,make(x){K.floor(x,['#2a6a3a','#1c4a2a'],12)}},motes:{n:10,col:'rgba(200,255,160,.6)',vy:-5}});
TH('havnen',{col:'#4ab0ff',bg(x){night(x,'#0c1438','#24406a',50);moon(x,70,26,9);K.band(x,['#1c3c6a','#0c1c40'],110,152);R(x,60,112,22,1,'#fff4c8');R(x,56,118,30,1,'#8a94b8')},
 layers:[{speed:.3,w:320,h:60,y:52,make(x){houses(x,31,0,320,60,20,18,'#18244e','#ffd860')}},{speed:.6,w:260,h:40,y:96,make(x){rr(x,30,26,60,12,4,'#e8ecff');R(x,58,0,2,26,'#8a94b8');R(x,60,2,16,12,'#e8485a');rr(x,170,28,44,10,4,'#ffb85a')}}],
 ground:{h:28,make(x){K.floor(x,['#5a5a70','#3a3a50']);for(let i=10;i<320;i+=60)R(x,i,0,8,6,'#2a2a3a')}}});
TH('slikskov',{col:'#ff8ac0',bg(x){K.sky(x,['#5a2a7a','#e87ab0','#ffc8a0']);stars(x,30,3,50);cloud(x,70,30,50,'#ffc0e0');cloud(x,230,44,60,'#ffc0e0')},
 layers:[{speed:.4,w:320,h:110,y:42,make(x){const r=rng(8),c=['#ff8ac0','#7ae8d8','#ffcf3b','#b48cff'];for(let i=0;i<8;i++){const tx=16+i*40+r()*10,ty=30+r()*30;R(x,tx-1,ty,3,110-ty,'#f4f4f4');ell(x,tx,ty,12,12,c[i%4]);ell(x,tx,ty,6,6,'#ffffff')}}}],
 ground:{h:28,make(x){K.floor(x,['#ffb0d0','#e87ab0'],5);for(let i=0;i<320;i+=20)ell(x,i+10,0,10,4,'#ffffff')}},motes:{n:12,col:'rgba(255,255,255,.8)',vy:6}});
TH('sodavand',{col:'#f0a020',bg(x){K.sky(x,['#2a1a5a','#c85a3a','#ffb85a']);stars(x,20,4,40);K.band(x,['#ffb85a','#f08a24','#c85a14'],96,180)},
 layers:[{speed:.3,w:320,h:60,y:60,make(x){for(let i=0;i<5;i++){rr(x,20+i*64,10+(i%2)*14,26,50,8,'#e8485a');R(x,24+i*64,22+(i%2)*14,18,10,'#ffffff')}}}],
 ground:{h:28,make(x){gradV(x,0,0,320,28,[[0,'#ffd070'],[1,'#f08a24']]);for(let i=0;i<320;i+=9)R(x,i,i%2,5,1,'#fff4c8')}},motes:{n:24,col:'rgba(255,244,200,.8)',vy:-16,drift:.2}});
TH('slot',{col:'#fff4a0',bg(x){K.sky(x,['#1a1050','#5a3c9a','#b48cff']);stars(x,80,6,110);moon(x,50,30,10)},
 layers:[{speed:.25,w:320,h:120,y:32,make(x){for(let i=0;i<4;i++){const tx=30+i*80;R(x,tx,40+(i%2)*16,22,80,'#e8ecff');for(let j=0;j<12;j++)R(x,tx-2+j,40+(i%2)*16-12+j,26-2*j,1,'#ff8ac0');R(x,tx+8,60+(i%2)*16,6,10,'#8a6ad0')}}}],
 ground:{h:28,make(x){R(x,0,0,320,28,'#e8ecff');for(let i=0;i<320;i+=24)ell(x,i+12,2,14,6,'#ffffff')}},motes:{n:16,col:'rgba(255,244,160,.8)',vy:-5}});

/* ---------- pladsholderscener til skærmene ---------- */
const SC=(id,o)=>{OD.THEME_TODO.push('scene:'+id);o.id=id;o._c=null;SCENES[id]=o};
const twinkle=(ctx,t,seed,n,yMax)=>{const r=rng(seed);for(let i=0;i<n;i++){const x=r()*AW|0,y=r()*yMax|0,p=r()*6;if(Math.sin(t*2.5+p)>.6){R(ctx,x-1,y,3,1,'#fff');R(ctx,x,y-1,1,3,'#fff')}}};
SC('title',{bg(x){night(x,'#0a1034','#2c3c80',90);moon(x,292,84,11);cloud(x,60,60,60,'#27336c');cloud(x,200,84,50,'#27336c');houses(x,11,0,320,150,26,26,'#141c48','#ffd860');houses(x,12,0,320,180,22,16,'#0a1030','#ffb85a')},anim(x,t){twinkle(x,t,33,12,90)}});
SC('select',{bg(x){night(x,'#141a50','#3a3080',70);cloud(x,60,150,90,'#2a2a70');cloud(x,240,160,110,'#2a2a70')},anim(x,t){twinkle(x,t,9,10,AH)}});
SC('map',{bg(x){night(x,'#0c1238','#2a2a70',70);
  rr(x,6,46,102,80,14,'#1c2c5a');rr(x,110,46,102,80,14,'#232a58');rr(x,214,30,102,96,14,'#4a2a7a');
  houses(x,4,14,100,124,10,8,'#2c3c7a','#ffd860');houses(x,5,116,208,124,12,12,'#141c48','#ffd860');
  for(let i=0;i<3;i++){R(x,290+i*8,36,5,18,'#e8ecff');R(x,289+i*8,32,7,4,'#ff8ac0')}
  const P=[[30,104],[60,80],[90,104],[132,80],[162,104],[192,80],[236,104],[266,80],[296,54]];for(let i=0;i<8;i++)for(let k=0;k<=8;k++)R(x,P[i][0]+(P[i+1][0]-P[i][0])*k/8,P[i][1]+(P[i+1][1]-P[i][1])*k/8,2,2,'#fff4a0')},anim(x,t){twinkle(x,t,21,8,44)}});
SC('leg',{bg(x){tiles(x,'#bfe8ec','#a4d4dc',16);R(x,0,156,AW,24,'#8ac4d0')}});
SC('ur',{bg(x){K.sky(x,['#1a2a6a','#3a6ab0']);stars(x,30,8,60);tiles(x,'rgba(0,0,0,0)','rgba(255,255,255,.06)',16)},anim(x,t){twinkle(x,t,5,6,40)}});
SC('album',{bg(x){K.sky(x,['#3a2a6a','#7a4a9a']);rr(x,10,30,300,128,10,'#f4e8d0');R(x,159,30,2,128,'#c8b890')}});
SC('end',{bg(x){K.sky(x,['#1a1050','#5a3c9a','#ffb0d0']);stars(x,70,6,90);for(let i=0;i<5;i++){const tx=96+i*28,h=60+(i===2?30:i%2?10:0);R(x,tx,170-h,20,h,'#e8ecff');for(let j=0;j<12;j++)R(x,tx-2+j,170-h-12+j,24-2*j,1,'#ff8ac0')}R(x,0,168,AW,12,'#ffffff')},anim(x,t){twinkle(x,t,2,14,100)}});
})();
