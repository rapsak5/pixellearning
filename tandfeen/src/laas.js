/* ============================================================
   TANDFEEN · laas.js (forældrelås, tilføjet 3/12 2026)
   En blød lås til forældre. Fra som standard, så spillet virker frit
   i venteværelset. Slået til starter spillet med børsteuret. Efter
   to minutters børstning åbner spillet i 10, 15 eller 20 minutter
   (timeglas i hjørnet). Når tiden er gået, gør barnet banen færdig,
   og så sover tandfeen i 1, 2 eller 4 timer.

   Forældreknappen sidder øverst til venstre på startskærmen og på
   sove-skærmen: hold den nede, løs et regnestykke, og skriv pinkoden
   (første gang vælges den). Glemt pinkode: et sværere regnestykke.

   Låsen gemmes i browseren under sin egen nøgle (tandfeen_laas), så
   "Ny spiller" sletter den ikke. Den kan omgås ved at rydde browseren.
   Stilles uret tilbage, tæller låsen fra det seneste tidspunkt, spillet
   har set. Spillet kan ikke se, om barnet børster.

   Kobler sig på motoren med to kroge i core.js: OD.gate (stopper
   skærmskift til spillet) og OD.onTick (holder øje med tiden).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,a,b,R,rr,clamp,draw,DARK,YEL,GOLD,GREEN,RED,MINT,T,P,frame,ic,Z,btn,measure,st,sfx,say,go,blit,ell,hand}=OD;
const S=n=>OD.S(n);
const IL=OD.I.laas,IU=OD.I.ur;
const KEY='tandfeen_laas',SPIL=[10,15,20],PAUSE=[1,2,4],MIN=60000,TIME=3600000;
const L={on:false,pin:'',spil:15,pause:2,aaben:0,sov:0,sidst:0};
let OFF=0;   /* kun til test: forskyder uret */

/* ---------- gem ---------- */
function load(){try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(!s)return;
 L.on=!!s.on;L.pin=/^\d{4}$/.test(s.pin||'')?s.pin:'';L.spil=SPIL.includes(s.spil)?s.spil:15;L.pause=PAUSE.includes(s.pause)?s.pause:2;
 L.aaben=+s.aaben||0;L.sov=+s.sov||0;L.sidst=+s.sidst||0}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify({v:1,on:L.on,pin:L.pin,spil:L.spil,pause:L.pause,aaben:L.aaben,sov:L.sov,sidst:L.sidst}))}catch(e){}}
load();

/* ---------- tid ----------
   now() går aldrig baglæns. Stilles uret tilbage, tæller vi videre fra det seneste
   tidspunkt, spillet har set, med den tid der faktisk går, mens spillet er åbent. */
let lastPerf=performance.now();
function now(){const p=performance.now(),dp=Math.max(0,p-lastPerf);lastPerf=p;const d=Date.now()+OFF;L.sidst=d>=L.sidst?d:L.sidst+dp;return L.sidst}
/* fri: låsen er slået fra. spil: spilletid. sover: låst periode. boerst: venter på børstning */
function status(){if(!L.on)return'fri';const n=now();if(n<L.aaben)return'spil';if(n<L.sov)return'sover';return'boerst'}
function startPeriode(){const n=now();L.aaben=n+L.spil*MIN;L.sov=L.aaben+L.pause*TIME;save()}
function tidTekst(ms){const m=Math.max(0,Math.ceil(ms/MIN)),h=m/60|0,r=m%60;return h?(h+' T'+(r?' '+r+' MIN':'')):(m+' MIN')}
const harSpiller=()=>!!OD.nm()||Object.keys(st.prog).length>0||st.taender>0;

/* ---------- porten ind til spillet ---------- */
const GAME=['select','map','play','album','end','leg'];
let boerstFoerst=false;
OD.gate=(s,fra)=>{if(!L.on||!GAME.includes(s))return s;const k=status();if(k==='spil')return s;
 /* banen må gøres færdig: børsteleg, resultat og slutskærm */
 if((s==='leg'&&fra==='play')||(s==='play'&&fra==='leg')||(s==='end'&&fra==='play'))return s;
 if(k==='sover')return'sover';
 boerstFoerst=true;return'ur'};

let tSave=0,sidstK=null;
OD.onTick=dt=>{tSave+=dt;if(tSave>5){tSave=0;now();save()}
 if(!L.on){sidstK=null;return}
 const k=status();
 if(sidstK==='spil'&&k!=='spil'&&(OD.scr==='play'||OD.scr==='leg'))say(IL.tidSay);
 sidstK=k;
 if(OD.fading||k==='spil')return;
 if(['select','map','album'].includes(OD.scr)){if(k==='boerst')boerstFoerst=true;go(k==='sover'?'sover':'ur')}};
try{addEventListener('pagehide',()=>{now();save()});document.addEventListener('visibilitychange',()=>{now();save()})}catch(e){}

/* spillet starter med børsteuret, når låsen er slået til */
const boot0=OD.boot;
OD.boot=()=>{boot0();if(!L.on)return;const k=status();if(k==='boerst'){boerstFoerst=true;go('ur')}else if(k==='sover')go('sover')};

/* ---------- timeglas ---------- */
const GL={};
function glasSpr(f){const k=Math.round(clamp(f,0,1)*8);if(GL[k])return GL[k];
 return GL[k]=draw(11,17,x=>{const ram='#c89a2a',glas='#cfe0ff',sand=YEL;R(x,0,0,11,2,ram);R(x,0,15,11,2,ram);
  const top=Math.round(k/8*5),bot=Math.round((8-k)/8*5);
  for(let j=0;j<6;j++){R(x,1+j*.8|0,2+j,11-2*(1+j*.8|0),1,j>=6-top?sand:glas)}
  R(x,5,8,1,1,k>0&&k<8?sand:glas);
  for(let j=0;j<6;j++){const i=5-j;R(x,1+i*.8|0,9+j,11-2*(1+i*.8|0),1,j>=6-bot?sand:glas)}},DARK)}
function glasPille(x,y,t){const n=now(),left=L.aaben-n,f=clamp(left/(L.spil*MIN),0,1),slut=left<=0,red=slut||left<2*MIN;
 P(x,y,104,28,'rgba(14,20,46,.9)',9);const g=glasSpr(f);
 if(!slut||(t*3|0)%2===0)b.drawImage(g,x+6,y+3,g.width*1.2|0,g.height*1.2|0);
 T(slut?'TIDEN ER GÅET':tidTekst(left),x+26,y+5,{c:red?'#ffb0b8':'#e4eaff'});
 rr(b,x+26,y+17,72,6,3,'#2c3352');if(f>0)rr(b,x+26,y+17,Math.max(6,72*f),6,3,red?RED:MINT)}
const GLAS_POS={select:[252,312],map:[8,230],album:[12,322],play:[496,32],leg:[468,52],end:[12,12]};
for(const n of Object.keys(GLAS_POS)){const sc=OD.screens[n];if(!sc)continue;const d0=sc.draw;
 sc.draw=function(t){d0.call(this,t);if(!L.on)return;const k=status();if(k==='spil'||n==='play'||n==='leg'){if(k==='fri')return;const p=GLAS_POS[n];glasPille(p[0],p[1],t)}}}

/* ---------- forældreknappen (hold nede i 2 sekunder) ---------- */
const FB={w:52,h:40,sec:2};
let hold={t0:0,x:0,y:0,hint:-9};
function fKnap(x,y,t){const f=hold.t0&&hold.x===x?clamp((OD.time-hold.t0)/FB.sec,0,1):0;
 rr(b,x,y+3,FB.w,FB.h,11,'#070a1e');frame(x,y,FB.w,FB.h,'#2c3352','#1c2654',11);
 if(f>0)rr(b,x+2,y+FB.h-8,(FB.w-4)*f,6,3,YEL);
 ic('lock',x+FB.w/2-9,y+7,2,'#c8d2f0');
 T('VOKSEN',x+FB.w/2,y+FB.h+7,{a:'c',c:'#9fb0e0'});
 if(OD.time-hold.hint<2){P(x+FB.w+8,y+8,measure('HOLD KNAPPEN NEDE')+16,20,'rgba(14,20,46,.92)',7);T('HOLD KNAPPEN NEDE',x+FB.w+16,y+14,{c:YEL})}
 Z(x-4,y-4,FB.w+8,FB.h+20,()=>{hold.hint=OD.time})}
const iKnap=(x,y,px,py)=>px>=x-4&&px<x+FB.w+4&&py>=y-4&&py<y+FB.h+16;
function holdPress(x0,y0,px,py){if(iKnap(x0,y0,px,py)){hold.t0=OD.time;hold.x=x0;hold.y=y0;sfx.move();return true}return false}
function holdTjek(){if(hold.t0&&OD.time-hold.t0>=FB.sec){hold.t0=0;voksenStart()}}

/* lille mærke ved siden af knappen, så en voksen kan se låsens tilstand */
function statusMaerke(x,y,t){if(!L.on)return;const k=status();
 if(k==='spil'){glasPille(x,y+6,t);return}
 P(x,y+6,k==='sover'?40:44,28,'rgba(14,20,46,.9)',9);
 if(k==='sover')maane(x+20,y+20,8);else{const s=S('ikonUr');OD.sprFit(s,x+8,y+9,22)}}
function maane(cx,cy,r,ctx=b){ell(ctx,cx,cy,r,r,'#fff4c0');ell(ctx,cx+r*.45,cy-r*.3,r*.85,r*.85,'#1c2654')}
function sol(cx,cy,r,t,ctx=b){for(let i=0;i<8;i++){const an=i*Math.PI/4+t*.6;R(ctx,cx+Math.cos(an)*(r+4)-2,cy+Math.sin(an)*(r+4)-2,4,4,'#ffcf3b')}ell(ctx,cx,cy,r,r,'#ffe066')}

/* ---------- startskærmen ---------- */
{const TI=OD.screens.title,X=12,Y=8;const{press,release,update,draw:d0}=TI;
 TI.press=function(x,y){if(!window.__tand.confirm&&holdPress(X,Y,x,y))return;if(press)press.call(this,x,y)};
 TI.release=function(){hold.t0=0;if(release)release.call(this)};
 TI.update=function(dt){if(update)update.call(this,dt);holdTjek()};
 TI.draw=function(t){d0.call(this,t);if(window.__tand.confirm)return;fKnap(X,Y,t);statusMaerke(X-4,Y+64,t)}}

/* ---------- børsteuret ---------- */
{const UR=OD.screens.ur;const{enter,update,draw:d0}=UR;
 UR.enter=function(){enter.call(this);if(boerstFoerst&&L.on)say(IL.boerstSay+' '+IU.klar.say);boerstFoerst=false};
 UR.update=function(dt){const f=OD.ur&&OD.ur.phase;update.call(this,dt);const U=OD.ur;if(!U)return;
  if(f==='run'&&U.phase==='slut'&&L.on&&status()==='boerst'){startPeriode();U.laasAaben=true}
  if(U.laasAaben&&!U.laasSagt&&U.slutT>3.4){U.laasSagt=true;say(IL.spilSay)}};
 UR.draw=function(t){d0.call(this,t);const U=OD.ur;if(!U||U.phase!=='slut'||!L.on||status()!=='spil')return;
  btn(452,218,176,92,{icon:'play',isc:6,fn:()=>go(harSpiller()?'map':'select')});hand(592,288+Math.abs(Math.sin(t*4))*-8,3)}}

/* ============ TANDFEEN SOVER ============
   Billede og oplæsning, ingen tekst barnet skal læse. Månen går mod solen.
   Når solen er fremme, kan barnet trykke på børsteuret. */
let sov={sagt:'',hint:0};
OD.screen('sover',{
 enter(){const k=status();sov.sagt=k;say(k==='sover'?IL.soverSay:IL.vaagenSay)},
 update(){const k=status();if(k==='boerst'&&sov.sagt!=='boerst'){sov.sagt='boerst';sfx.win();say(IL.vaagenSay)}
  if(k==='spil'||k==='fri'){if(!OD.fading)go('title')}holdTjek()},
 press(x,y){holdPress(12,8,x,y)},
 release(){hold.t0=0},
 draw(t){const k=status(),vaagen=k!=='sover',n=now();
  OD.drawScene('title',t);
  if(!vaagen)R(a,0,0,AW,180,'rgba(6,8,24,.35)');
  const f=vaagen?OD.feStor(st.fe,(t*5|0)):OD.feStor(st.fe,0),fx=130,fy=vaagen?58+Math.round(Math.sin(t*2)*4):70;
  a.drawImage(f,fx,fy);OD.drawHat(a,fx,fy,1,true);
  blit();
  if(!vaagen){/* Z Z Z stiger op fra feen */
   for(let i=0;i<3;i++){const k2=(t*.5+i/3)%1;T('Z',(fx+44)*2+k2*40+i*6,(fy+6)*2-k2*70,{s:2+i,c:'rgba(255,255,255,'+(1-k2).toFixed(2)+')',o:DARK})}}
  /* månen mod solen: hvor langt der er til, at tandfeen vågner */
  const fr=vaagen?1:clamp((n-L.aaben)/Math.max(1,L.sov-L.aaben),0,1),x0=150,x1=490,y=256;
  rr(b,x0,y-6,x1-x0,12,6,'#1c2654');rr(b,x0,y-6,Math.max(12,(x1-x0)*fr),12,6,vaagen?YEL:'#5e70f6');
  maane(x0-26,y,16);sol(x1+26,y,14,t);
  {const s=S('tand'),mx=x0+(x1-x0)*fr;b.drawImage(s,Math.round(mx-s.width),y-28,s.width*2,s.height*2)}
  if(vaagen){btn(244,288,152,64,{spr:S('ikonUr'),isc:3,fn:()=>go('ur')});hand(368,330+Math.abs(Math.sin(t*4))*-8,3)}
  else T('ÅBNER OM '+tidTekst(L.sov-n),W-16,346,{a:'r',c:'#7a86b0'});
  btn(12,306,56,44,{icon:'home',on:false,fn:()=>go('title')});
  OD.soundTag(W-56,10,()=>say(vaagen?IL.vaagenSay:IL.soverSay));
  fKnap(12,8,t)},
 key(k){if(k==='Escape')go('title')}
});

/* ============ FOR VOKSNE ============
   port: regnestykke. nypin og gentag: vælg pinkode. pin: skriv pinkode.
   glemt: sværere regnestykke, der nulstiller pinkoden. indst: indstillinger. */
const V={fase:'port',svar:'',q:'',ret:0,fejl:0,pin1:'',fra:'title',ryst:-9,besked:'',beskedT:-9};
const rnd=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
function nytStykke(svaer){if(svaer){const x=rnd(12,19),y=rnd(3,9),z=rnd(11,29);V.q=x+' x '+y+' + '+z;V.ret=x*y+z}else{const x=rnd(3,9),y=rnd(3,9);V.q=x+' x '+y;V.ret=x*y}V.svar=''}
function voksenStart(){V.fra=OD.scr==='sover'?'sover':'title';V.fase='port';V.fejl=0;nytStykke(false);sfx.ok();go('voksen')}
function fase(f){V.fase=f;V.svar='';if(f==='port')nytStykke(false);if(f==='glemt')nytStykke(true);sfx.ui()}
function forkert(){V.ryst=OD.time;V.fejl++;sfx.bad();V.svar=''}
function besked(s){V.besked=s;V.beskedT=OD.time}
const maxLen=()=>V.fase==='port'||V.fase==='glemt'?3:4;
function tast(k){if(k==='SLET'){V.svar=V.svar.slice(0,-1);sfx.move();return}if(k==='OK'){ok();return}if(!/^\d$/.test(k))return;if(V.svar.length<maxLen()){V.svar+=k;sfx.move()}
 if(V.svar.length===4&&maxLen()===4)setTimeout(()=>{if(V.svar.length===4)ok()},180)}
function ok(){const s=V.svar;
 if(V.fase==='port'||V.fase==='glemt'){if(+s===V.ret&&s!==''){if(V.fase==='glemt'){L.pin='';save();fase('nypin')}else fase(L.pin?'pin':'nypin')}else{forkert();nytStykke(V.fase==='glemt')}return}
 if(s.length!==4){forkert();return}
 if(V.fase==='nypin'){V.pin1=s;fase('gentag');return}
 if(V.fase==='gentag'){if(s===V.pin1){L.pin=s;save();sfx.ok();fase('indst')}else{forkert();V.fase='nypin';besked('KODERNE VAR IKKE ENS')}return}
 if(V.fase==='pin'){if(s===L.pin){sfx.ok();fase('indst')}else forkert()}}
function luk(){go(V.fra==='sover'&&L.on&&status()!=='spil'?'sover':'title')}
function slaaTil(on){if(on===L.on)return;L.on=on;if(on){L.aaben=0;L.sov=0}save();sfx.ui()}
const OVER={port:['KUN FOR VOKSNE','REGN STYKKET UD'],glemt:['GLEMT PINKODE?','REGN UD, SÅ VÆLGER DU EN NY KODE'],nypin:['VÆLG EN PINKODE','FIRE CIFRE. DEN SKAL BRUGES HVER GANG.'],gentag:['SKRIV KODEN IGEN','FOR AT VÆRE SIKKER'],pin:['SKRIV PINKODEN','']};
const KP=[['1','2','3'],['4','5','6'],['7','8','9'],['SLET','0','OK']];
function drawTaster(){KP.forEach((row,ri)=>row.forEach((k,ci)=>{const x=364+ci*88,y=52+ri*66,w=80,h=58,okk=k==='OK';
 rr(b,x,y+3,w,h,10,'#070a1e');frame(x,y,w,h,okk?'#8a6a10':'#3a4470',okk?YEL:'#232c58',10);
 if(k==='SLET')ic('back',x+w/2-11,y+20,2,'#fff');else if(okk)ic('check',x+w/2-11,y+20,2,DARK);else T(k,x+w/2,y+18,{s:4,a:'c'});
 Z(x-3,y-3,w+6,h+6,()=>tast(k))}))}
function vaelg(x,y,w,label,on,fn){btn(x,y,w,34,{label,sc:1,on,fn})}
function drawIndst(t){const k=status(),n=now();
 T('FORÆLDRELÅS',W/2,14,{s:3,a:'c',c:YEL,o:DARK});
 const rows=[['LÅS',[['TIL',L.on,()=>slaaTil(true)],['FRA',!L.on,()=>slaaTil(false)]]],
  ['SPILLETID EFTER BØRSTNING',SPIL.map(m=>[m+' MIN',L.spil===m,()=>{L.spil=m;if(k==='spil')L.aaben=Math.min(L.aaben,n+m*MIN),L.sov=L.aaben+L.pause*TIME;save();sfx.ui()}])],
  ['LÅST BAGEFTER',PAUSE.map(h=>[h+(h===1?' TIME':' TIMER'),L.pause===h,()=>{L.pause=h;if(L.aaben)L.sov=L.aaben+h*TIME;save();sfx.ui()}])]];
 rows.forEach(([lab,opts],i)=>{const y=52+i*52;T(lab,32,y+13,{c:'#c8d2f0'});opts.forEach(([l,on,fn],j)=>vaelg(300+j*108,y,100,l,on,fn))});
 const st2=k==='fri'?'LÅSEN ER SLÅET FRA. SPILLET ER FRIT.':k==='spil'?'SPILLETID: '+tidTekst(L.aaben-n)+' TILBAGE.':k==='sover'?'TANDFEEN SOVER. ÅBNER OM '+tidTekst(L.sov-n)+'.':'VENTER PÅ, AT BARNET BØRSTER TÆNDER.';
 P(24,212,592,26,'rgba(14,20,46,.9)',8);T(st2,W/2,221,{a:'c',c:'#fff'});
 if(L.on)btn(24,250,200,38,{label:'GIV SPILLETID NU',sc:1,on:false,fn:()=>{startPeriode();sfx.ok();besked('SPILLETID GIVET')}});
 btn(236,250,160,38,{label:'SKIFT KODE',sc:1,on:false,fn:()=>fase('nypin')});
 btn(468,250,148,38,{icon:'check',label:'FÆRDIG',sc:1,fn:luk});
 ['LÅSEN GEMMES I DENNE BROWSER. NY SPILLER SLETTER DEN IKKE.','DEN KAN OMGÅS VED AT RYDDE BROWSEREN. SPILLET KAN IKKE SE, OM BARNET BØRSTER.'].forEach((l,i)=>T(l,W/2,304+i*14,{a:'c',c:'#7a86b0'}))}
OD.screen('voksen',{
 enter(){say(IL.voksenSay)},
 draw(t){R(b,0,0,W,H,'#10163a');for(let i=0;i<40;i++)R(b,(i*97)%W,(i*53)%H,2,2,'rgba(255,255,255,.12)');
  if(V.fase==='indst')drawIndst(t);
  else{const[o1,o2]=OVER[V.fase],dx=OD.time-V.ryst<.35?Math.round(Math.sin(OD.time*60)*6):0;
   T(o1,32,24,{s:3,c:YEL,o:DARK});if(o2)T(o2,32,56,{c:'#c8d2f0'});
   if(V.fase==='port'||V.fase==='glemt'){T(V.q+' =',32,96,{s:4});frame(32+dx,140,200,56,'#fff','#0a1030',10);if(V.svar)T(V.svar,48+dx,154,{s:4});else if((t*2|0)%2===0)R(b,48,152,4,30,YEL)}
   else{for(let i=0;i<4;i++){const x=32+i*70+dx;frame(x,104,60,72,i===V.svar.length?YEL:'#fff','#0a1030',10);if(i<V.svar.length)OD.ell(b,x+30,140,9,9,'#fff')}}
   if(OD.time-V.ryst<1.6)T(V.fase==='nypin'&&OD.time-V.beskedT<2?V.besked:'PRØV IGEN',32,214,{s:2,c:'#ff8a96'});
   if(V.fase==='pin')btn(32,250,180,38,{label:'GLEMT KODE?',sc:1,on:false,fn:()=>fase('glemt')});
   drawTaster()}
  if(OD.time-V.beskedT<2&&V.fase==='indst'){P(W/2-90,180,180,24,'rgba(30,90,60,.95)',8);T(V.besked,W/2,188,{a:'c'})}
  if(V.fase!=='indst')btn(12,306,140,40,{icon:'back',label:'TILBAGE',sc:1,on:false,fn:luk})},
 key(k,e){if(V.fase==='indst'){if(k==='Escape')luk();return}if(/^\d$/.test(k))tast(k);else if(k==='Backspace'){tast('SLET');e.preventDefault()}else if(k==='Enter')tast('OK');else if(k==='Escape')luk()}
});

/* ---------- testkroge ---------- */
window.__tand.laas={L,status,now,startPeriode,get V(){return V},skru(ms){OFF+=ms},tid:tidTekst,
 nulstil(){Object.assign(L,{on:false,pin:'',spil:15,pause:2,aaben:0,sov:0});save()},KEY};
})();
