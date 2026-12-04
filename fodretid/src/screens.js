/* ============================================================
   FODRETID I ZOO · screens.js (motoren)
   Skærmene uden for banen: startskærm med profilkort, vælg din
   dyrepasser, kort over haven, dyrebog og slutskærm.
   Nederst: testkrogene i window.__zoo.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,AH,a,b,R,rr,mod,rng,measure,T,P,frame,ic,Z,btn,wrap,DARK,YEL,GOLD,RED,GREEN,st,save,sfx,say,voiceOK,nm,go,blit,hand,sprFit,KUNDE,mkc}=OD;
const S=n=>OD.S(n);
const LV=OD.LEVELS,WD=OD.VERDENER,TX=OD.TXT,DYRIDS=Object.keys(OD.DYR);
const BN=i=>OD.BANER[LV[i].id]||{};
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2},TITLE_Y={c:GOLD,o:'#2a2408',ow:3,sh:3,b:2};
const snow=(t,yMax)=>{if(OD.XMAS)OD.drawSnow(a,t,yMax||AH)};
function soundBtn(x,y){rr(b,x,y+3,44,34,11,'#070a1e');frame(x,y,44,34,'#2c3352','#1c2654',11);ic(st.mute?'mute':'sound',x+8,y+5,2,st.mute?'#8a94b8':'#fff');Z(x-6,y-6,56,48,OD.toggleMute)}
const starSum=()=>{let s=0;for(let i=0;i<9;i++)s+=st.prog[i]|0;return s};
const stickers=()=>DYRIDS.filter(id=>st.dyr[id]>0).length;
/* dyrepasseren stående, med nissehue i december. sc er skalering på UI-lærredet */
function keeperStand(ctx,i,f,x,y,sc=1){const s=S('p'+i+'_staa'+f);ctx.drawImage(s,Math.round(x),Math.round(y),s.width*sc,s.height*sc);
 if(OD.XMAS){const h=S('xmasHat'),A=OD.PA.hovedStaa;ctx.drawImage(h,Math.round(x+(A[0]-(h.width>>1)-1)*sc),Math.round(y+(A[1]-h.height+3)*sc),h.width*sc,h.height*sc)}}

/* ============ STARTSKÆRM ============
   Første gang: en stor afspilknap. Har telefonen en spiller i forvejen, viser
   startskærmen et profilkort: dyrepasseren, banerne, stjernerne og klistermærkerne.
   Ny spiller kræver, at man holder den røde knap nede (så det ikke sker ved et uheld). */
const hasPlayer=()=>st.valgt||Object.keys(st.prog).length>0;
const HOLD={x:200,y:206,w:240,h:44,sec:1.5};
const conf={open:false,t0:0,done:false};
const inHold=(x,y)=>x>=HOLD.x&&x<HOLD.x+HOLD.w&&y>=HOLD.y&&y<HOLD.y+HOLD.h;
function contGame(){if(!conf.open)go(hasPlayer()?'map':'select')}
function askNew(){conf.open=true;conf.t0=0;conf.done=false;sfx.ui();say(TX.say.ny)}
function closeNew(){conf.open=false;conf.t0=0;sfx.ui()}
function drawProfile(t){
 frame(110,196,420,108,'#c89a2a','#141c40',14);R(b,124,199,392,2,'rgba(255,255,255,.18)');
 rr(b,122,206,84,88,10,'#1d2a5a');keeperStand(b,st.passer,(t*1.5|0)%2,134,214+Math.round(Math.sin(t*1.8)),3);
 T(nm(),218,208,{s:2});
 const next=LV.findIndex((l,i)=>!(st.prog[i]>0));
 for(let i=0;i<9;i++){const w=LV[i].w,x=218+i*20+w*6,y=232,done=st.prog[i]>0;
  if(i===next&&(t*3|0)%2===0)rr(b,x-2,y-2,20,20,6,YEL);
  rr(b,x,y,16,16,5,done?WD[w].col:'#2c3352');
  if(done)b.drawImage(S('star'),x+3,y+3,11,11);else if(i===next)ic('play',x+5,y+3,1,'#fff')}
 b.drawImage(S('star'),218,262,22,22);T(starSum()+'/27',246,268,{s:2,c:YEL});
 b.drawImage(S('bogIkon'),330,262,24,24);T(stickers()+'/'+DYRIDS.length,360,268,{s:2});
 btn(444,214,72,72,{icon:'play',isc:4,r:16,fn:contGame});
 hand(498,276+Math.abs(Math.sin(t*4))*-6)}
function drawConfirm(t){
 Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.78)');
 frame(130,40,380,276,YEL,'#141c40',16);
 keeperStand(b,st.passer,0,216,70,3);
 ic('right',318,104,3,'#fff');ic('replay',372,96,4,'#fff');
 b.drawImage(S('star'),250,170,22,22);ic('cross',256,174,1,RED,DARK);b.drawImage(S('bogIkon'),366,170,24,24);ic('cross',373,176,1,RED,DARK);
 const f=conf.t0?Math.min(1,(t-conf.t0)/HOLD.sec):0;
 rr(b,HOLD.x,HOLD.y+3,HOLD.w,HOLD.h,10,'#070a1e');frame(HOLD.x,HOLD.y,HOLD.w,HOLD.h,'#5a1018','#2a1020',10);
 if(f>0)rr(b,HOLD.x+2,HOLD.y+2,Math.max(8,(HOLD.w-4)*f),HOLD.h-4,8,RED);
 const lw=measure('HOLD NEDE',2),iw=13*2;ic('replay',W/2-(lw+iw+10)/2,HOLD.y+9,2,'#fff');T('HOLD NEDE',W/2-(lw+iw+10)/2+iw+10,HOLD.y+15,{s:2});
 Z(HOLD.x,HOLD.y,HOLD.w,HOLD.h,()=>{});
 if(!conf.t0)hand(HOLD.x+HOLD.w-20,HOLD.y+36+Math.abs(Math.sin(t*4))*-6);
 if(voiceOK()){rr(b,456,52,44,34,11,'#2c3a6c');ic('sound',464,57,2,'#fff');Z(450,46,56,46,()=>say(TX.say.ny))}
 btn(250,266,140,36,{icon:'back',on:false,fn:closeNew})}
/* Kunden på skiltet over porten (v1.1): logo og navnet på to linjer ("<NAVN>" og "PRÆSENTERER") i spillets egen skrift.
   Vises kun, når kunde.js har et navn, en tekst eller et logo. Skiltet vokser, så et logo på op til 52 pixels kan være der. */
function kundeLinje(){const img=OD.LOGO,n=KUNDE.navn?String(KUNDE.navn).toUpperCase():'';
 const l1=KUNDE.praesenterer?String(KUNDE.praesenterer).toUpperCase():n,l2=KUNDE.praesenterer?'':(n?'PRÆSENTERER':'');
 if(!img&&!l1)return;
 let lw=0,lh=0;if(img){const sc=Math.min(52/img.height,150/img.width);lw=Math.round(img.width*sc);lh=Math.round(img.height*sc)}
 const s1=l1&&measure(l1,3)<=330-lw?3:2,w1=l1?measure(l1,s1):0,w2=l2?measure(l2,2):0,gap=lw&&l1?14:0,cw=lw+gap+Math.max(w1,w2),tw=Math.max(cw,150),th=l1?(7*s1+(l2?6+14:0)):0,bh=Math.max(lh,th)+16,bw=tw+28,bx=Math.round(W/2-bw/2),by=122;
 /* skiltet: træramme, cremefarvet plade, to små blade i hjørnerne som på porten */
 rr(b,bx+2,by+4,bw,bh,10,'rgba(40,24,8,.45)');frame(bx,by,bw,bh,'#6b4420','#f7ead0',10);rr(b,bx+4,by+4,bw-8,2,1,'rgba(255,255,255,.6)');
 let x=Math.round(W/2-cw/2);const cy=by+bh/2;
 if(img){b.imageSmoothingEnabled=true;b.drawImage(img,x,Math.round(cy-lh/2),lw,lh);b.imageSmoothingEnabled=false;x+=lw+gap}
 const ty=Math.round(cy-th/2);
 if(l1)T(l1,x,ty,{s:s1,c:'#3a2410'});if(l2)T(l2,x,ty+7*s1+6,{s:2,c:'#7a5a30'})}
OD.screen('title',{
 update(){if(!conf.open||!conf.t0||conf.done)return;if(OD.time-conf.t0>=HOLD.sec){conf.done=true;conf.open=false;conf.t0=0;OD.newPlayer();sfx.win();go('select')}},
 press(x,y){if(conf.open&&inHold(x,y)){conf.t0=OD.time;sfx.move()}},
 release(){if(!conf.done)conf.t0=0},
 draw(t){
  const prof=hasPlayer();
  a.drawImage(S('bg_title'),0,0);
  snow(t);
  blit();
  kundeLinje();
  T(TX.vis.titel[0],W/2,32,Object.assign({s:5,a:'c'},TITLE_W));
  T(TX.vis.titel[1],W/2,78,Object.assign({s:5,a:'c'},TITLE_Y));
  Z(0,0,W,H,contGame);
  if(prof){drawProfile(t);btn(430,312,100,30,{icon:'replay',label:'NY',on:false,sc:1,isc:1,fn:askNew})}
  else{const pu=(t*2|0)%2;btn(254,200,132,104,{icon:'play',isc:6,r:28,fn:contGame});if(pu)rr(b,262,206,116,3,1,'rgba(255,255,255,.5)');hand(356,292+Math.abs(Math.sin(t*4))*-8,3)}
  T(OD.VERSION,W-10,348,{a:'r',c:'#ffffff',o:DARK});
  soundBtn(W-56,10);
  if(OD.titelEkstra)OD.titelEkstra(t);   /* det fælles tal fra scores.js. Tom uden server */
  if(conf.open)drawConfirm(t)},
 key(k){if(conf.open){if(k==='Escape')closeNew();return}if(k==='Enter'||k===' ')contGame()}
});

/* ============ VÆLG DIN DYREPASSER ============
   Fire figurer med faste navne, der læses op. Tryk på en figur vælger den. Den store knap går videre. */
const CARD={x:28,y:70,w:136,h:200,gap:150};
function pickKeeper(i){st.passer=i;sfx.ui();save();say(OD.PASSERE[i].say)}
function startMap(){st.valgt=true;save();go('map')}
OD.screen('select',{
 enter(){say(TX.say.vaelg)},
 draw(t){
  a.drawImage(S('bg_vaelg'),0,0);snow(t);blit();
  const tl=TX.vis.vaelg.join(' ');T(tl,W/2,22,Object.assign({s:measure(tl,4,2)>W-120?3:4,a:'c'},TITLE_W));
  for(let i=0;i<4;i++){const x=CARD.x+i*CARD.gap,sel=i===st.passer,y=CARD.y-(sel?4:0);
   rr(b,x,y+5,CARD.w,CARD.h,16,'rgba(7,10,30,.6)');frame(x,y,CARD.w,CARD.h,sel?YEL:'#3a4470',sel?'#24306a':'rgba(26,34,78,.9)',16);if(sel)frame(x+3,y+3,CARD.w-6,CARD.h-6,'#ffe58a','#24306a',13);
   keeperStand(b,i,sel?(t*2|0)%2:0,x+CARD.w/2-40,y+18+(sel?Math.round(Math.sin(t*3)*2):0),4);
   T(OD.PASSERE[i].navn,x+CARD.w/2,y+166,{s:2,a:'c',c:sel?YEL:'#fff'});
   if(sel){rr(b,x+CARD.w-36,y+8,28,26,9,DARK);ic('check',x+CARD.w-33,y+12,2,GREEN)}
   Z(x-6,CARD.y-8,CARD.w+12,CARD.h+14,()=>pickKeeper(i))}
  btn(254,286,132,60,{icon:'play',isc:4,r:18,fn:startMap});
  hand(356,326+Math.abs(Math.sin(t*4))*-6,3);
  soundBtn(W-56,10)},
 key(k){if(k==='Enter'||k===' ')startMap();else if(k==='ArrowLeft')pickKeeper((st.passer+3)%4);else if(k==='ArrowRight')pickKeeper((st.passer+1)%4)}
});

/* ============ KORT OVER HAVEN ============
   Banerne låses op i rækkefølge. */
const unlocked=i=>i===0||st.prog[i-1]>0||st.prog[i]>0;
function startLevel(i,force){if(!force&&!unlocked(i)){st.sel=i;sfx.bad();say(TX.say.laast);return}st.sel=i;go('play',()=>OD.newGame(i))}
const WCX=[64,169,267];
OD.screen('map',{
 enter(){const n=starSum();say(st.prog[8]>0?TX.say.kortSlut:n>0?TX.say.kort:TX.say.kortStart)},
 draw(t){
  a.drawImage(S('bg_kort'),0,0);
  const first=LV.findIndex((l,i)=>unlocked(i)&&!(st.prog[i]>0)),at=LV[first>=0?first:st.sel];
  snow(t,124);
  blit();
  T(TX.vis.kort.join(' '),20,14,Object.assign({s:3},TITLE_W));
  WD.forEach((w,i)=>{const s=S(w.ikon),tw=measure(w.navn)+s.width+22,x=Math.round(WCX[i]*2-tw/2);rr(b,x,81,tw,24,8,'#070a1e');frame(x,78,tw,24,w.dark,'#141c40',8);b.drawImage(s,x+6,81);T(w.navn,x+12+s.width,86,{c:w.col});
   for(let k=0;k<3;k++){const v=st.prog[i*3+k]|0;b.drawImage(v>0?S('star'):S('starOff'),x+tw/2-18+k*13,103,11,11)}});
  LV.forEach((l,i)=>{const x=l.x*2,y=l.y*2,op=unlocked(i),done=st.prog[i]>0,pulse=op&&!done&&(t*3|0)%2===0;
   if(i===st.sel)rr(b,x-17,y-17,34,34,11,'#fff');
   rr(b,x-14,y-14,28,28,9,pulse?YEL:'#0c1430');rr(b,x-12,y-12,24,24,7,op||done?WD[l.w].col:'#3a4266');
   if(op||done){R(b,x-7,y-11,14,2,'rgba(255,255,255,.45)');T(l.n,x,y-6,{a:'c',c:'#0c1430',s:2})}else ic('lock',x-4,y-5,1,'#9aa2c0');
   if(done)for(let k=0;k<(st.prog[i]|0);k++)b.drawImage(S('star'),x-17+k*12,y-27,11,11);
   Z(x-20,y-20,40,40,()=>{st.sel=i;startLevel(i)})});
  keeperStand(b,st.passer,(t*2|0)%2,at.x*2-52,at.y*2-50+Math.round(Math.sin(t*2)),2);
  if(first>=0){const l=LV[first];hand(l.x*2-2,l.y*2+14+Math.abs(Math.sin(t*4))*-6)}
  const lv=LV[st.sel],bn=BN(st.sel),open=unlocked(st.sel),w0=WD[lv.w];
  rr(b,150,263,340,90,12,'#070a1e');frame(150,258,340,92,w0.dark,'#141c40',12);
  T(w0.navn+' '+lv.n+'/3',162,268,{c:w0.col});T(bn.navn||'',162,284,{s:2});
  for(let k=0;k<3;k++)b.drawImage(k<(st.prog[st.sel]|0)?S('star'):S('starOff'),346+k*13,265,11,11);
  wrap(bn.kort||'',34).slice(0,3).forEach((l,i)=>T(l,162,306+i*12,{c:'#c8d2f0'}));
  if(open)btn(398,272,80,66,{icon:'play',isc:4,r:16,fn:()=>startLevel(st.sel)});
  else{rr(b,398,272,80,66,16,'#2c3352');ic('lock',424,290,3,'#9aa2c0')}
  btn(20,268,112,36,{icon:'back',spr:null,on:false,fn:()=>go('select')});{const s=S('p'+st.passer+'_staa0');b.drawImage(s,96,270,s.width,s.height)}
  btn(20,312,112,36,{spr:S('bogIkon'),label:stickers()+'/'+DYRIDS.length,sc:1,on:false,fn:()=>go('bog')});
  btn(508,268,112,36,{icon:'replay',label:'START',sc:1,on:false,fn:()=>go('title')});
  soundBtn(W-56,10)},
 key(k){if(k==='Enter'||k===' ')startLevel(st.sel);else if(k==='ArrowRight')st.sel=Math.min(8,st.sel+1);else if(k==='ArrowLeft')st.sel=Math.max(0,st.sel-1);else if(k==='Escape')go('title')}
});

/* ============ DYREBOGEN ============
   Et klistermærke for hvert dyr, man har fodret. Tryk på et dyr og hør om det. Ingen penge. */
const bog={sel:null};
const SIL={};
function silhouette(name){if(SIL[name])return SIL[name];const s=S(name),c=mkc(s.width,s.height),x=c.getContext('2d');x.drawImage(s,0,0);x.globalCompositeOperation='source-in';x.fillStyle='#b8a888';x.fillRect(0,0,c.width,c.height);return SIL[name]=c}
function bogPick(i){bog.sel=i;sfx.ui();const id=DYRIDS[i];say(st.dyr[id]>0?OD.DYR[id].sayBog:TX.say.bogTom)}
OD.screen('bog',{
 enter(){bog.sel=null;say(TX.say.bog)},
 draw(t){
  a.drawImage(S('bg_bog'),0,0);blit();
  btn(16,12,70,34,{icon:'map',on:false,fn:()=>go('map')});
  T(TX.vis.bog,W/2,16,Object.assign({s:4,a:'c'},TITLE_W));
  b.drawImage(S('bogIkon'),470,14,28,28);T(stickers()+'/'+DYRIDS.length,504,22,{s:2,o:DARK});
  soundBtn(W-56,12);
  const n=DYRIDS.length,cols=n<=10?5:6,rows=Math.ceil(n/cols),cw=Math.floor(600/cols)-8,ch=Math.min(104,Math.floor(222/rows)-8),x0=Math.round((W-cols*(cw+8)+8)/2);
  DYRIDS.forEach((id,i)=>{const D=OD.DYR[id],x=x0+(i%cols)*(cw+8),y=58+(i/cols|0)*(ch+8),got=st.dyr[id]>0,sel=bog.sel===i;
   rr(b,x,y+4,cw,ch,12,'rgba(60,40,10,.35)');frame(x,y,cw,ch,sel?YEL:(got?'#c89a2a':'#b8a888'),got?'#fffaf0':'#e8dcc0',12);
   const s=got?S('a_'+id+(sel&&(t*2|0)%2?'_glad':'')):silhouette('a_'+id),sc=Math.max(1,Math.min(2,Math.floor((cw-12)/s.width),Math.floor((ch-34)/s.height)));
   b.drawImage(s,Math.round(x+cw/2-s.width*sc/2),Math.round(y+(ch-20)/2-s.height*sc/2+4),s.width*sc,s.height*sc);
   if(got)T(D.navn,x+cw/2,y+ch-16,{a:'c',c:'#3a2a10'});else T('?',x+cw/2,y+ch-20,{a:'c',s:2,c:'#9a8a68'});
   Z(x-3,y-3,cw+6,ch+8,()=>bogPick(i))});
  rr(b,20,291,600,60,12,'rgba(60,40,10,.35)');frame(20,288,600,60,'#c89a2a','#141c40',12);
  if(bog.sel==null){b.drawImage(S('skaal'),36,304,36,27);T('TRYK PÅ ET DYR',86,312,{s:2,c:YEL});hand(300,312+Math.abs(Math.sin(t*4))*-6)}
  else{const id=DYRIDS[bog.sel],D=OD.DYR[id],got=st.dyr[id]>0;
   if(got){sprFit(S('i_'+id),32,300,36,3);T(D.navn,78,298,{s:2,c:YEL});wrap(D.bog||'',60).slice(0,2).forEach((l,i)=>T(l,78,318+i*12,{c:'#e4eaff'}));
    D.mad.forEach((m,i)=>{rr(b,474+i*42,300,38,36,9,'#f6f0dc');const s=S('f_'+m.f);b.drawImage(s,Math.round(493+i*42-s.width),Math.round(318-s.height),s.width*2,s.height*2)});
    if(voiceOK()){rr(b,566,301,44,34,11,'#2c3a6c');ic('sound',574,306,2,'#fff');Z(560,295,56,46,()=>say(D.sayBog))}}
   else{T('?',52,304,{s:4,c:'#9a8a68'});b.drawImage(S('skaal'),86,306,36,27);ic('right',132,308,2,'#8fa0d8');b.drawImage(silhouette('a_'+id),156,318-S('a_'+id).height/2|0)}}
 },
 key(k){if(k==='Escape'||k==='Backspace'||k==='Enter')go('map')}
});

/* ============ SLUTSKÆRM (efter bane 9) ============ */
OD.screen('end',{
 enter(){st.ended=true;save();sfx.win();say(TX.say.slut)},
 draw(t){
  a.drawImage(S('bg_slut'),0,0);
  const ids=DYRIDS.filter(id=>st.dyr[id]>0);
  ids.forEach((id,i)=>{const s=S('a_'+id+'_glad'),x=Math.round(AW-mod(t*14+i*(AW+60)/Math.max(1,ids.length),AW+60));a.drawImage(s,x,172-s.height-Math.round(Math.abs(Math.sin(t*5+i))*2));
   const A=OD.ANKER['a_'+id]||{};if(OD.XMAS&&A.hue){const h=S('xmasHatS');a.drawImage(h,x+A.hue[0]-(h.width>>1),172-s.height+A.hue[1]-h.height+1)}});
  snow(t);
  blit();
  T(TX.vis.slut[0],W/2,18,Object.assign({s:5,a:'c'},TITLE_W));T(TX.vis.slut[1],W/2,62,Object.assign({s:5,a:'c'},TITLE_Y));
  frame(160,128,320,118,YEL,'#141c40',16);keeperStand(b,st.passer,(t*2|0)%2,176,146,2);
  const rows=[[S('skaal'),st.fodret],[S('star'),starSum()+'/27'],[S('bogIkon'),stickers()+'/'+DYRIDS.length]];
  rows.forEach(([s,v],i)=>{const y=144+i*32;b.drawImage(s,250,y-2+Math.round((24-s.height*2)/2),s.width*2,s.height*2);T(v,460,y+3,{s:2,a:'r',c:YEL})});
  btn(190,262,120,48,{icon:'map',isc:3,fn:()=>go('map')});btn(330,262,120,48,{spr:S('bogIkon'),isc:3,on:false,fn:()=>go('bog')});
  soundBtn(W-56,10)},
 key(k){if(k==='Enter'||k===' ')go('map')}
});

/* ============ TESTKROGE ============
   window.__zoo bruges af robotterne i tools/. Se README. */
window.__zoo={
 st,get g(){return OD.g},get scr(){return OD.scr},get fading(){return OD.fading},get xmas(){return OD.XMAS},get todo(){return OD.TODO.slice()},
 go,tap:OD.tap,fit:OD.fit,levels:LV,get confirm(){return conf.open},get sagt(){return OD.sagt},
 /* start bane n (0 til 8), også selv om den er låst */
 start(n){startLevel(n,true)},
 /* slå den automatiske løkke fra og kør selv: step(dt) uden tegning, render() tegner ét billede */
 manual(on){OD.manual=!!on},
 step(dt){OD.tick(dt||1/60)},
 render(){OD.render()},
 /* det robotten kan gøre: skift sti (-1/1), ring med klokken, svar på quiz, luk quiz */
 lane:OD.laneMove,ring:OD.ring,answer:OD.answer,closeQuiz:OD.closeQuiz,
 /* se fremad: [{k,type,f,a,bird,lane,x,w,tin,tout}], næste dyr og mission */
 ahead:OD.ahead,next:OD.nextAnimal,mission:OD.mission,build:n=>OD.buildLevel(LV[n]),tjek:n=>OD.tjekBane(LV[n])
};
})();
