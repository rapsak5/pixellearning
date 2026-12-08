/* ============================================================
   TANDFEEN · screens.js (motor, ejes af Fable)
   Skærmene uden for banen: startskærm med profilkort, vælg din
   tandfe, kort over verdener, tandalbum og slutskærm.
   Baggrundene er scener (OD.scene), som grafikken ejer.
   Nederst: testkrogene i window.__tand.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,AH,a,b,R,rr,mod,rng,measure,T,P,frame,ic,Z,btn,wrap,DARK,YEL,GOLD,RED,GREEN,MINT,st,save,sfx,say,voiceOK,nm,go,blit,hand,KUNDE}=OD;
const S=n=>OD.S(n);
const LV=OD.LEVELS,WD=OD.WORLDS,SAY=OD.SAY,TXT=OD.TXT,FEER=OD.I.feer;
const WICON=['wHjem','wBy','wFe'];
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2},TITLE_Y={c:GOLD,o:'#2a2408',ow:3,sh:3,b:2};
const snow=(t,yMax)=>{if(OD.XMAS)OD.drawSnow(a,t,yMax)};
function soundBtn(x,y){rr(b,x,y+3,44,34,11,'#070a1e');frame(x,y,44,34,'#2c3352','#1c2654',11);ic(st.mute?'mute':'sound',x+8,y+5,2,st.mute?'#8a94b8':'#fff');Z(x-6,y-6,56,48,OD.toggleMute)}
function footer(){const s='PIXELLEARNING.DK  '+OD.VERSION;P(6,338,measure(s)+20,18,'rgba(10,14,36,.8)',6);T(s,16,343,{c:'#aab4dc'})}
const starSum=()=>{let s=0;for(let i=0;i<9;i++)s+=st.prog[i]|0;return s};
/* stor fe på UI-lærredet (dobbelt størrelse) */
function feUI(i,x,y,t,sc=2){const f=OD.feStor(i,(t*4|0));b.drawImage(f,Math.round(x),Math.round(y),f.width*sc,f.height*sc);OD.drawHat(b,Math.round(x),Math.round(y),sc,true)}

/* ============ STARTSKÆRM ============
   Første gang: stor afspilknap. Har telefonen en spiller i forvejen, viser startskærmen
   et profilkort: feen, navnet, banerne og stjernerne. Ny spiller kræver, at man holder den
   røde knap nede (så det ikke sker ved et uheld). Børsteuret har sin egen knap. */
const hasPlayer=()=>!!nm()||Object.keys(st.prog).length>0||st.taender>0;
const HOLD={x:200,y:206,w:240,h:44,sec:1.5};
const conf={open:false,t0:0,done:false};
const inHold=(x,y)=>x>=HOLD.x&&x<HOLD.x+HOLD.w&&y>=HOLD.y&&y<HOLD.y+HOLD.h;
function contGame(){if(!conf.open)go('map')}
function askNew(){conf.open=true;conf.t0=0;conf.done=false;sfx.ui();say(SAY.nySpiller)}
function closeNew(){conf.open=false;conf.t0=0;sfx.ui()}
/* Kundens banner under titlen (v1.2): navy med guldkant, logo og navnet på to linjer ("<NAVN>" og "PRÆSENTERER").
   Vises kun, når kunde.js har et navn eller et logo. Logoet er et billede (sti, vises op til 52 pixels højt) eller en funktion, der tegner højst 24x24. */
function kundeLinje(y){const img=OD.LOGO,fn=typeof KUNDE.logo==='function';if(!KUNDE.navn&&!img&&!fn)return;
 const n=KUNDE.navn?String(KUNDE.navn).toUpperCase():'',p=KUNDE.navn?(KUNDE.praesenterer||'PRÆSENTERER'):'';
 let lw=0,lh=0;if(img){const sc=Math.min(52/img.height,150/img.width);lw=Math.round(img.width*sc);lh=Math.round(img.height*sc)}else if(fn){lw=24;lh=24}
 const s1=n&&measure(n,3)<=330-lw?3:2,w1=n?measure(n,s1):0,w2=p?measure(p,2):0,gap=lw&&n?14:0,tw=lw+gap+Math.max(w1,w2),th=n?(7*s1+(p?6+14:0)):0,bh=Math.max(lh,th)+16,bx=Math.round((W-tw)/2)-14,by=y;
 rr(b,bx,by+4,tw+28,bh,10,'rgba(6,10,28,.55)');frame(bx,by,tw+28,bh,GOLD,'#141a3a',10);R(b,bx+12,by+3,tw+4,1,'rgba(255,255,255,.18)');
 let x=bx+14;const cy=by+bh/2;
 if(img){b.imageSmoothingEnabled=true;b.drawImage(img,x,Math.round(cy-lh/2),lw,lh);b.imageSmoothingEnabled=false}
 else if(fn){b.save();b.translate(x,Math.round(cy-12));try{KUNDE.logo(b)}catch(e){}b.restore()}
 x+=lw+gap;const ty=Math.round(cy-th/2);
 if(n)T(n,x,ty,{s:s1,c:'#ffffff'});if(p)T(p,x,ty+7*s1+6,{s:2,c:GOLD})}
function urKnap(t){const x=536,y=236;btn(x,y,92,78,{spr:S('ikonUr'),isc:3,fn:()=>{if(!conf.open)go('ur')}});const l=TXT.boersteur,w=measure(l)+14;P(x+46-w/2,y+84,w,16,'rgba(14,20,46,.86)',6);T(l,x+46,y+88,{a:'c'})}
function drawProfile(t){const X=96;
 frame(X,232,420,92,'#c89a2a','#141c40',14);R(b,X+14,235,392,2,'rgba(255,255,255,.18)');
 rr(b,X+12,244,118,68,10,'#1d2a5a');{const f=OD.feFly(st.fe,(t*8|0)%4),fy=250+Math.round(Math.sin(t*1.8)*2);b.drawImage(f,X+41,fy,f.width*2,f.height*2);OD.drawHat(b,X+41,fy,2)}
 T(nm()||FEER[st.fe].navn,X+142,246,{s:2});
 const next=LV.findIndex((l,i)=>!(st.prog[i]>0));
 for(let i=0;i<9;i++){const w=LV[i].w,x=X+142+i*20+w*6,y=268,done=st.prog[i]>0;
  if(i===next&&(t*3|0)%2===0)rr(b,x-2,y-2,20,20,6,YEL);
  rr(b,x,y,16,16,5,done?WD[w].col:'#2c3352');
  if(done)b.drawImage(S('star'),x+3,y+3,11,11);else if(i===next)ic('play',x+5,y+3,1,'#fff')}
 b.drawImage(S('star'),X+142,294,22,22);T(starSum()+'/27',X+170,300,{s:2,c:YEL});
 {const ts=S('tand');b.drawImage(ts,X+250,294,ts.width*2,ts.height*2);T(String(st.taender),X+276,300,{s:2})}
 btn(X+342,248,64,62,{icon:'play',isc:4,fn:contGame});
 hand(X+390,300+Math.abs(Math.sin(t*4))*-6)}
function drawConfirm(t){
 Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.78)');
 frame(130,40,380,276,YEL,'#141c40',16);
 T('NY SPILLER?',W/2,58,{s:3,a:'c',c:YEL,o:DARK});
 {const f=OD.feFly(st.fe,0);b.drawImage(f,206,96,f.width*2,f.height*2)}
 ic('right',318,112,3,'#fff');ic('replay',372,104,4,'#fff');
 TXT.nySpiller.forEach((l,i)=>T(l,W/2,166+i*14,{a:'c',c:'#e4eaff'}));
 const f=conf.t0?Math.min(1,(t-conf.t0)/HOLD.sec):0;
 rr(b,HOLD.x,HOLD.y+3,HOLD.w,HOLD.h,10,'#070a1e');frame(HOLD.x,HOLD.y,HOLD.w,HOLD.h,'#5a1018','#2a1020',10);
 if(f>0)rr(b,HOLD.x+2,HOLD.y+2,Math.max(8,(HOLD.w-4)*f),HOLD.h-4,8,RED);
 const lw=measure('HOLD NEDE',2),iw=13*2;ic('replay',W/2-(lw+iw+10)/2,HOLD.y+9,2,'#fff');T('HOLD NEDE',W/2-(lw+iw+10)/2+iw+10,HOLD.y+15,{s:2});
 Z(HOLD.x,HOLD.y,HOLD.w,HOLD.h,()=>{});
 if(!conf.t0)hand(HOLD.x+HOLD.w-20,HOLD.y+36+Math.abs(Math.sin(t*4))*-6);
 OD.soundTag(456,52,()=>say(SAY.nySpiller));
 btn(250,266,140,32,{icon:'back',label:'TILBAGE',on:false,fn:closeNew})}
OD.screen('title',{
 update(){if(!conf.open||!conf.t0||conf.done)return;if(OD.time-conf.t0>=HOLD.sec){conf.done=true;conf.open=false;conf.t0=0;OD.newPlayer();sfx.win();go('select')}},
 press(x,y){if(conf.open&&inHold(x,y)){conf.t0=OD.time;sfx.move()}},
 release(){if(!conf.done)conf.t0=0},
 draw(t){
  const prof=hasPlayer();
  OD.drawScene('title',t);
  /* feen flyver over byen med et spor af stjernestøv */
  {const fx=30+Math.sin(t*.7)*14,fy=66+Math.sin(t*1.6)*5,f=OD.feStor(st.fe,(t*5|0));a.drawImage(f,Math.round(fx),Math.round(fy));OD.drawHat(a,Math.round(fx),Math.round(fy),1,true);
   const r=rng(4);for(let i=0;i<10;i++){const k=mod(t*.9+r(),1);R(a,fx+10-k*40,fy+34+k*14+Math.sin(i+t*3)*3,1,1,k<.5?'#fff4a0':'#ffffff')}}
  snow(t,AH);
  blit();
  T(TXT.titel,W/2,30,Object.assign({s:7,a:'c'},TITLE_W));
  kundeLinje(100);
  footer();
  if(prof){
   Z(0,0,W,H,contGame);
   drawProfile(t);
   btn(416,330,100,24,{icon:'replay',label:'NY',on:false,sc:1,isc:1,fn:askNew});
  }else{
   Z(0,0,W,H,()=>go('select'));
   btn(236,200,168,104,{icon:'play',isc:7,fn:()=>go('select')});
   hand(372,288+Math.abs(Math.sin(t*4))*-8,3);
  }
  urKnap(t);
  soundBtn(W-56,10);
  if(OD.titelEkstra)OD.titelEkstra(t);   /* det fælles tal fra scores.js. Tom uden server */
  if(conf.open)drawConfirm(t)},
 key(k){if(conf.open){if(k==='Escape')closeNew();return}if(k==='Enter'||k===' ')go(hasPlayer()?'map':'select');else if(k==='b'||k==='B')go('ur')}
});

/* ============ VÆLG DIN TANDFE ============ */
const KEYS='ABCDEFGHIJKLMNOPQRSTUVWXYZÆØÅ0123456789 ';
const KROWS=[['Q','W','E','R','T','Y','U','I','O','P','Å'],['A','S','D','F','G','H','J','K','L','Æ','Ø'],['Z','X','C','V','B','N','M',' ','SLET','OK']];
const CARD={x0:22,y:52,w:140,h:178,gap:12};
function typeKey(ch){if(ch==='SLET'){st.name=st.name.slice(0,-1);sfx.move();return}if(ch==='OK'){st.kb=false;sfx.ui();return}if(!KEYS.includes(ch))return;if(ch===' '&&(!st.name||st.name.endsWith(' ')))return;if(st.name.length<10){st.name+=ch;sfx.move()}}
function pickFe(i){st.fe=i;sfx.ui();save();say(FEER[i].say)}
function startMap(){st.name=nm();save();st.kb=false;go('map')}
function drawKb(t){
 Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.62)');
 rr(b,8,138,W-16,218,14,'rgba(16,22,52,.98)');rr(b,8,138,W-16,3,1,YEL);
 T('DIT NAVN',34,152,{c:YEL});frame(34,166,330,38,'#fff','#0a1030',9);
 const w=st.name?T(st.name,46,175,{s:3}):0;if((t*2|0)%2===0)R(b,48+w,175,3,21,YEL);
 T(st.name.length+'/10',374,181,{c:'#8a94b8'});
 KROWS.forEach((row,ri)=>{let x=25;const y=214+ri*44;row.forEach(k=>{const w=k==='SLET'||k==='OK'?77:50;const ok=k==='OK';rr(b,x,y+3,w,40,9,'#070a1e');frame(x,y,w,40,ok?'#8a6a10':'#3a4470',ok?YEL:'#232c58',9);
  if(k===' ')R(b,x+14,y+26,22,2,'#fff');else if(k==='SLET')ic('back',x+w/2-11,y+11,2,'#fff');else if(ok)ic('check',x+w/2-11,y+11,2,DARK);else T(k,x+w/2,y+10,{s:3,a:'c'});
  Z(x-2,y-2,w+4,44,()=>typeKey(k));x+=w+4})})}
OD.screen('select',{
 enter(){say(SAY.vaelgFe)},
 draw(t){
  OD.drawScene('select',t);snow(t,AH);
  blit();
  T(TXT.vaelg.join(' '),W/2,14,{s:3,a:'c',c:'#fff',o:'#151a3c',ow:2,sh:2,b:2});
  for(let i=0;i<4;i++){const x=CARD.x0+i*(CARD.w+CARD.gap),y=CARD.y,sel=i===st.fe;
   rr(b,x,y+4,CARD.w,CARD.h,14,'#070a1e');frame(x,y,CARD.w,CARD.h,sel?YEL:'#3a4470',sel?'#2a3a7a':'#1c2654',14);if(sel)frame(x+2,y+2,CARD.w-4,CARD.h-4,YEL,'#2a3a7a',12);
   feUI(i,x+10,y+12+Math.round(Math.sin(t*2+i*2)*(sel?4:1)),sel?t:0);
   T(FEER[i].navn,x+CARD.w/2,y+124,{s:2,a:'c',c:sel?YEL:'#fff'});T(FEER[i].om||'',x+CARD.w/2,y+148,{a:'c',c:sel?'#fff':'#b8c4e4'});
   if(sel){ic('check',x+CARD.w-30,y+10,2,GREEN,DARK)}
   Z(x-4,y-4,CARD.w+8,CARD.h+8,()=>pickFe(i))}
  P(22,240,340,104,'rgba(14,20,46,.88)',12);T('DIT NAVN',36,252,{c:YEL});
  const blink=(t*2|0)%2===0;frame(36,268,312,36,st.name?'#fff':(blink?YEL:'#fff'),'#0a1030',8);
  if(st.name){const w=T(st.name,48,278,{s:2});if(blink)R(b,50+w,278,2,14,YEL)}else T('TRYK OG SKRIV',48,281,{c:'#7a86b0'});
  T('DU KAN OGSÅ BARE FLYVE AFSTED',36,318,{c:'#9fb0e0'});
  Z(30,262,324,48,()=>{st.kb=true;sfx.ui()});
  btn(384,250,234,84,{icon:'play',isc:5,label:'FLYV',sc:3,fn:startMap});
  hand(580,318+Math.abs(Math.sin(t*4))*-6);
  btn(10,8,52,36,{icon:'back',on:false,fn:()=>go('title')});
  soundBtn(W-56,8);
  if(st.kb)drawKb(t)},
 key(k,e){if(k==='Backspace'){st.name=st.name.slice(0,-1);e.preventDefault()}else if(k==='Enter'){if(st.kb)st.kb=false;else startMap()}else if(k==='Escape')st.kb=false;else if(k==='ArrowLeft'&&!st.kb)pickFe((st.fe+3)%4);else if(k==='ArrowRight'&&!st.kb)pickFe((st.fe+1)%4);else if(k.length===1)typeKey(k.toUpperCase())}
});

/* ============ KORT OVER VERDENER ============
   v1.4 (8/12 2026, Kaspers ønske): alle ni baner er åbne fra start, så man kan hoppe frit mellem dem.
   Feen og hånden peger stadig på den første bane, man ikke har klaret.
   En kunde kan låse dem i rækkefølge igen med laasBaner: true i kunde.js. */
const LAAS_BANER=!!(OD.KUNDE&&OD.KUNDE.laasBaner);
const unlocked=i=>!LAAS_BANER||i===0||st.prog[i-1]>0||st.prog[i]>0;
function startLevel(i,force){if(!force&&!unlocked(i)){st.sel=i;sfx.bad();say(SAY.laast);return}st.sel=i;go('play',()=>OD.newGame(i))}
const WLAB=[118,322,520];
OD.screen('map',{
 enter(){const n=starSum();say(st.prog[8]>0?SAY.altKlaret:n>0?SAY.vaelgBane:SAY.foersteBane)},
 draw(t){
  OD.drawScene('map',t);
  const first=LV.findIndex((l,i)=>unlocked(i)&&!(st.prog[i]>0));
  {const l=LV[first>=0?first:st.sel];OD.drawFairy(a,Math.max(2,l.x-34),l.y-34+Math.sin(t*2)*3,t)}
  snow(t,AH);
  blit();
  T(TXT.kort,W/2,10,{s:3,a:'c',c:'#fff',o:'#151a3c',ow:2,sh:2,b:2});
  if(nm()){P(70,8,measure('HEJ '+nm())+22,22,'rgba(18,24,58,.86)',8);T('HEJ',81,16,{c:YEL});T(nm(),81+measure('HEJ '),16)}
  WD.forEach((w,i)=>{const s=S(WICON[i]),tw=measure(w.name)+s.width*2+26,x=Math.round(WLAB[i]-tw/2),y=40;frame(x,y,tw,26,w.dark,'rgba(14,20,46,.9)',9);b.drawImage(s,x+8,y+13-s.height,s.width*2,s.height*2);T(w.name,x+16+s.width*2,y+10,{c:w.col})});
  LV.forEach((l,i)=>{const x=l.x*2,y=l.y*2,op=unlocked(i),done=st.prog[i]>0,pulse=op&&!done&&(t*3|0)%2===0;
   if(i===st.sel)rr(b,x-19,y-19,38,38,12,'#fff');
   rr(b,x-16,y-16,32,32,10,pulse?YEL:'#0c1430');rr(b,x-13,y-13,26,26,8,op||done?WD[l.w].col:'#3a4266');
   if(op||done){R(b,x-7,y-12,14,2,'rgba(255,255,255,.45)');T(l.n,x,y-6,{s:2,a:'c',c:'#0c1430'})}else ic('lock',x-4,y-5,1,'#9aa2c0');
   for(let k=0;k<(st.prog[i]|0);k++)b.drawImage(S('star'),x-17+k*12,y+17,11,11);
   Z(x-21,y-21,42,42,()=>{st.sel=i;startLevel(i)})});
  if(first>=0){const l=LV[first];hand(l.x*2+2,l.y*2+16+Math.abs(Math.sin(t*4))*-6)}
  const lv=LV[st.sel],open=unlocked(st.sel);
  frame(110,262,420,90,WD[lv.w].dark,'#141c40',12);
  T('VERDEN '+(lv.w+1)+' · BANE '+lv.n+' AF 3',124,272,{c:WD[lv.w].col});T(lv.name,124,288,{s:2});
  for(let k=0;k<3;k++)b.drawImage(k<(st.prog[st.sel]|0)?S('star'):S('starOff'),372+k+k*12,269,11,11);
  wrap(lv.d||'',44).slice(0,2).forEach((l,i)=>T(l,124,312+i*12,{c:'#c8d2f0'}));
  if(open)btn(426,286,94,54,{icon:'play',isc:3,fn:()=>startLevel(st.sel)});
  else{rr(b,426,286,94,54,9,'#2c3352');ic('lock',464,302,2,'#9aa2c0')}
  btn(10,268,92,38,{icon:'back',label:'FE',on:false,sc:1,fn:()=>go('select')});
  btn(10,312,92,38,{spr:S('ikonAlbum'),label:'ALBUM',on:false,sc:1,fn:()=>go('album')});
  btn(538,268,92,38,{spr:S('ikonUr'),isc:1,on:false,fn:()=>go('ur')});
  btn(538,312,92,38,{icon:'home',on:false,fn:()=>go('title')});
  soundBtn(W-56,8)},
 key(k){if(k==='Enter'||k===' ')startLevel(st.sel);else if(k==='ArrowRight')st.sel=Math.min(8,st.sel+1);else if(k==='ArrowLeft')st.sel=Math.max(0,st.sel-1);else if(k==='Escape')go('title')}
});

/* ============ TANDALBUM ============
   Et klistermærke for hver klaret bane og ét for børsteuret. Tryk på et mærke og hør banens Vidste du. */
const album={sel:-1};
const has=i=>i<9?st.prog[i]>0:st.ur>0;
function albumPick(i){album.sel=i;sfx.ui();if(i<9)say(has(i)?SAY.vidsteDu+' '+(LV[i].didSay||''):SAY.albumTom);else say(has(i)?SAY.albumUr:SAY.albumUrTom)}
OD.screen('album',{
 enter(){album.sel=-1;say(SAY.album)},
 draw(t){
  OD.drawScene('album',t);blit();
  T(TXT.album,W/2,14,{s:4,a:'c',c:'#fff',o:'#151a3c',ow:2,sh:2,b:2});
  btn(12,10,110,36,{icon:'map',label:'KORTET',on:false,sc:1,fn:()=>go('map')});
  soundBtn(W-56,10);
  for(let i=0;i<10;i++){const x=64+(i%5)*108,y=74+(i/5|0)*108,own=has(i),sel=album.sel===i;
   if(sel)rr(b,x-6,y-6,84,84,16,YEL);
   const s=own?S(i<9?'maerke'+i:'maerkeUr'):S('maerkeTom'),bob=own?Math.round(Math.sin(t*2+i)*2):0;b.drawImage(s,x,y+bob,72,72);
   if(!own)ic('lock',x+27,y+25,2,'#7a86b0');
   const nmn=i<9?LV[i].name:TXT.boersteur;T(nmn,x+36,y+80,{a:'c',c:own?'#3a2a14':'#8a7a5a'});
   Z(x-8,y-8,88,100,()=>albumPick(i))}
  if(album.sel>=0){const i=album.sel,own=has(i),txt=i<9?(own?LV[i].did||'':''):'';P(60,300,520,50,'rgba(14,20,46,.92)',12);
   if(own&&txt){T('VIDSTE DU?',W/2,308,{a:'c',c:YEL});wrap(txt,70).slice(0,2).forEach((l,k)=>T(l,W/2,322+k*12,{a:'c',c:'#e4eaff'}))}
   else{const m=own?S('maerkeUr'):S('maerkeTom');b.drawImage(m,W/2-60,304,42,42);ic(own?'check':'lock',W/2+10,314,2,own?GREEN:'#9aa2c0')}
   OD.soundTag(10,308,()=>albumPick(i))}},
 key(k){if(k==='Escape'||k==='Backspace'||k==='Enter')go('map')}
});

/* ============ SLUTSKÆRM (efter bane 9) ============ */
OD.screen('end',{
 enter(){st.ended=true;save();sfx.win();say(SAY.slut)},
 draw(t){
  OD.drawScene('end',t);
  for(let i=0;i<7;i++){const s=S('tandGlad'),x=mod(t*(10+i*3)+i*50,AW+40)-20,y=74+i*9+Math.sin(t*2+i)*4;a.drawImage(s,Math.round(x),Math.round(y))}
  {const fy=96+Math.round(Math.sin(t*1.6)*3),f=OD.feStor(st.fe,(t*5|0));a.drawImage(f,8,fy);OD.drawHat(a,8,fy,1,true)}
  snow(t,AH);
  blit();
  T(TXT.slut[0],W/2,16,Object.assign({s:5,a:'c'},TITLE_W));T(TXT.slut[1],W/2,60,Object.assign({s:5,a:'c'},TITLE_Y));
  frame(170,150,340,124,YEL,'#141c40',16);
  const rows=[[S('tand'),'MÆLKETÆNDER',st.taender],[S('ikonBakterie'),'BØRSTET VÆK',st.boerstet],[S('star'),'STJERNER',starSum()+'/27']];
  rows.forEach(([s,l,v],i)=>{const y=168+i*34;OD.sprFit(s,186,y-6,26);T(l,222,y,{s:2,c:'#c8d2f0'});T(v,490,y,{s:2,a:'r',c:YEL})});
  T(TXT.tak+(nm()?', '+nm():'')+'!',W/2,286,{s:2,a:'c',o:DARK});
  btn(180,312,130,38,{icon:'map',label:'KORTET',fn:()=>go('map')});btn(330,312,130,38,{spr:S('ikonAlbum'),label:'ALBUM',on:false,fn:()=>go('album')});
  soundBtn(W-56,10)},
 key(k){if(k==='Enter'||k===' ')go('map')}
});

/* ============ TESTKROGE ============
   window.__tand bruges af robotterne i tools/. Se README. */
window.__tand={
 st,get g(){return OD.g},get scr(){return OD.scr},get fading(){return OD.fading},get xmas(){return OD.XMAS},
 /* pladsholdere, der mangler rigtig grafik: sprites, temaer, scener og munden */
 get todo(){return OD.TODO.concat(OD.THEME_TODO)},
 go,tap:OD.tap,fit:OD.fit,levels:LV,get confirm(){return conf.open},get kunde(){return KUNDE},get sagt(){return OD.sagt},
 /* start bane n (0 til 8), også selv om den er låst */
 start(n){startLevel(n,true)},
 /* slå den automatiske løkke fra og kør selv: step(dt) uden tegning, render() tegner ét billede */
 manual(on){OD.manual=!!on},
 step(dt){OD.tick(dt||1/60)},
 render(){OD.render()},
 /* det robotten kan gøre: skift højde (-1/1), børst, svar på quiz, luk quiz */
 lane:OD.laneMove,brush:OD.doBrush,answer:OD.answer,closeQuiz:OD.closeQuiz,
 /* børsteleg og børsteur */
 get leg(){return OD.leg},legTap:()=>OD.legTap(false),legStroke:()=>OD.legStroke(false),get ur(){return OD.ur},urStart:OD.urStart,
 /* se fremad: [{k,type,lanes,x,w,tin,tout,boss}] */
 ahead:OD.ahead,mission:OD.mission,build:n=>OD.buildLevel(LV[n]),replikker:OD.replikker
};
})();
