/* ============================================================
   TANDFEEN · borste.js (motor, ejes af Fable)
   BØRSTELEGEN efter hver bane (skærmen 'leg') og BØRSTEURET fra
   startskærmen (skærmen 'ur'). Begge bruger munden med fire kvarter:
   0 oppe venstre, 1 oppe højre, 2 nede venstre, 3 nede højre.
   Munden tegnes af OD.MUND (pladsholder.js eller art2.js).

   BØRSTELEGEN: først en klat tandpasta (et tap), så børstes hvert
   kvarter med 6 strøg. Kan ikke fejles. Gør barnet ingenting, hjælper
   feen selv efter nogle sekunder, så ingen sidder fast. Under 30 sek.

   BØRSTEURET: 2 minutter, 30 sek. pr. kvarter, stor nedtælling, glad
   melodi i kode og oplæsning ved hvert skift. ?fart=N gør uret N gange
   hurtigere (kun til test).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,AH,a,b,R,rr,mod,clamp,rng,DARK,YEL,GOLD,GREEN,MINT,T,P,frame,ic,Z,btn,measure,st,save,sfx,say,go,blit}=OD;
const S=n=>OD.S(n);
const IL=OD.I.leg,IU=OD.I.ur;
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2};
const snow=()=>{if(OD.XMAS)OD.drawSnow(a,OD.time,AH,30)};
function soundBtn(x,y){rr(b,x,y+3,44,34,11,'#070a1e');frame(x,y,44,34,'#2c3352','#1c2654',11);ic(st.mute?'mute':'sound',x+8,y+5,2,st.mute?'#8a94b8':'#fff');Z(x-6,y-6,56,48,OD.toggleMute)}

/* ---------- munden med børste, pil, fe og glimt ---------- */
function mundView(mx,my,v,t){const M=OD.MUND;
 OD.drawMund(a,mx,my,v.ren,t);
 for(let k=0;k<4;k++){const q=M.kvarter[k];
  /* glimt, når et kvarter er rent */
  if(v.glimt[k]>=0){const r=rng(5+k),n=v.glimt[k]<1.2?9:3;for(let i=0;i<n;i++){const px=mx+q.x+4+r()*(q.w-8),py=my+q.y+4+r()*(q.h-8),ph=r()*6;if(Math.sin(t*7+ph)>.1){R(a,px-2,py,5,1,'#ffffff');R(a,px,py-2,1,5,'#ffffff')}}}}
 if(v.aktiv>=0&&v.aktiv<4){const q=M.kvarter[v.aktiv],x=mx+q.x,y=my+q.y,c=(t*4|0)%2?YEL:'#ffffff';
  R(a,x-2,y-2,q.w+4,2,c);R(a,x-2,y+q.h,q.w+4,2,c);R(a,x-2,y-2,2,q.h+4,c);R(a,x+q.w,y-2,2,q.h+4,c);
  /* børsten bevæger sig frem og tilbage */
  const s=S('boersteMund'),bx=x+2+(q.w-s.width-4)*v.bp,by=y+q.h/2-s.height/2+(v.aktiv>=2?2:-2);a.drawImage(s,Math.round(bx),Math.round(by));
  for(const p of v.parts)R(a,p.x,p.y,p.r,p.r,p.c);
  /* feen står i den side, der børstes, og peger */
  if(v.fe===false)return;const left=v.aktiv%2===0,f=OD.feStor(st.fe,(t*4|0)),fy=my+q.y+q.h/2-30+Math.round(Math.sin(t*3)*3);
  if(left){a.drawImage(f,mx-58,fy);OD.drawHat(a,mx-58,fy,1,true)}else{a.save();a.translate(mx+M.w+58,fy);a.scale(-1,1);a.drawImage(f,0,0);OD.drawHat(a,0,0,1,true);a.restore()}}}
/* pil på UI-lærredet ned mod det aktive kvarter */
function pil(mx,my,k,t){const q=OD.MUND.kvarter[k],cx=(mx+q.x+q.w/2)*2,top=k<2;const bob=Math.abs(Math.sin(t*5))*8;
 if(top)ic('down',cx-18,(my+q.y)*2-44-bob,4,YEL,DARK);else ic('up',cx-18,(my+q.y+q.h)*2+8+bob,4,YEL,DARK)}
function foam(v,mx,my,k){const q=OD.MUND.kvarter[k];for(let i=0;i<6;i++)v.parts.push({x:mx+q.x+8+Math.random()*(q.w-16),y:my+q.y+q.h/2+Math.random()*10-5,vx:Math.random()*30-15,vy:-10-Math.random()*20,life:.5+Math.random()*.3,r:1+(Math.random()*2|0),c:Math.random()<.6?'#ffffff':MINT})}
function stepParts(v,dt){for(const p of v.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}v.parts=v.parts.filter(p=>p.life>0);for(let k=0;k<4;k++)if(v.glimt[k]>=0)v.glimt[k]+=dt}
const newView=()=>({ren:[0,0,0,0],glimt:[-1,-1,-1,-1],aktiv:-1,bp:0,bpT:0,parts:[]});

/* ============ BØRSTELEGEN ============ */
const NEED=6,STROKE=110,MX=60,MY=30;
let L=null;
function startLeg(li,cb){L={li,cb,step:0,t:0,stepT:0,n:0,idle:0,path:0,last:-9,klat:-1,v:newView(),strokes:0,auto:0,doneT:0,sent:false};go('leg')}
function legSay(){const s=L.step;say(s===0?IL.pasta.say:s<=4?IL.kvarter[s-1].say:IL.slut.say)}
function legTxt(){const s=L.step;return s===0?IL.pasta.txt:s<=4?IL.kvarter[s-1].txt:IL.slut.txt}
function legSet(n){L.step=n;L.stepT=0;L.n=0;L.idle=0;L.path=0;L.v.aktiv=n>=1&&n<=4?n-1:-1;L.v.bp=0;if(n===5){st.leg++;save();sfx.win()}legSay()}
function legTap(auto){if(!L||OD.scr!=='leg')return;L.idle=0;if(auto)L.auto++;
 if(L.step===0){if(L.klat<0){L.klat=0;sfx.ok()}}
 else if(L.step<=4)legStroke(auto);
 else if(L.step===5&&L.stepT>1.2)legDone()}
function legStroke(auto){if(!L||L.step<1||L.step>4)return;if(L.t-L.last<.1)return;L.last=L.t;L.idle=0;if(auto)L.auto++;const k=L.step-1,v=L.v;
 L.n++;L.strokes++;v.bpT=L.n%2;v.ren[k]=Math.min(1,L.n/NEED);foam(v,MX,MY,k);sfx.scrub();
 if(L.n>=NEED){v.ren[k]=1;v.glimt[k]=0;sfx.glint();legSet(L.step+1)}}
function legDone(){if(L.sent)return;L.sent=true;const cb=L.cb;if(cb)cb();else go('map')}
OD.screen('leg',{
 enter(){legSay()},
 update(dt){if(!L)return;L.t+=dt;L.stepT+=dt;L.idle+=dt;const v=L.v;stepParts(v,dt);v.bp+=(v.bpT-v.bp)*Math.min(1,dt*14);
  if(L.step===0){if(L.klat>=0){L.klat+=dt;if(L.klat>1.3)legSet(1)}else if(L.idle>6)legTap(true)}
  else if(L.step<=4){if(L.idle>4.5){legStroke(true);L.idle=3.6}}       /* feen hjælper, hvis barnet går i stå */
  else if(L.stepT>3.5)legDone()},
 draw(t){if(!L)return;const s=L.step,v=L.v;
  OD.drawScene('leg',t);
  if(s===0){/* tandpasta: en lille klat på børsten */
   const bs=S('boersteStor'),tu=S('pastaTube'),bx=88,by=92,sq=L.klat>=0&&L.klat<.4?3:0;
   a.drawImage(bs,bx,by,bs.width*2,bs.height*2);
   a.drawImage(tu,bx+26,by-46+sq,tu.width*2,tu.height*2);
   if(L.klat>=0){const ks=S('pastaKlat'),k=Math.min(1,L.klat/.45),kx=bx+20-ks.width+2,ky=by-30+k*(30+4-ks.height*2+4);a.drawImage(ks,Math.round(kx),Math.round(ky),ks.width*2,ks.height*2);if(L.klat>.45&&L.klat<1.1){const r=rng(3);for(let i=0;i<6;i++){const an=r()*6.28,d=(L.klat-.45)*40;R(a,kx+7+Math.cos(an)*d,ky+5+Math.sin(an)*d,1,1,'#ffffff')}}}
   const f=OD.feStor(st.fe,(t*4|0)),fy=70+Math.round(Math.sin(t*3)*3);a.drawImage(f,14,fy);OD.drawHat(a,14,fy,1,true)}
  else{mundView(MX,MY,v,t);
   if(s===5){const f=OD.feStor(st.fe,(t*4|0)),fy=60+Math.round(Math.sin(t*3)*3);a.drawImage(f,0,fy);OD.drawHat(a,0,fy,1,true)}}
  snow();blit();
  if(s===0&&L.klat<0){OD.hand(330,150+Math.abs(Math.sin(t*4))*-10,3);ic('down',236,56-Math.abs(Math.sin(t*5))*6,3,YEL,DARK)}
  if(s>=1&&s<=4){pil(MX,MY,s-1,t);
   /* seks prikker: hvor mange strøg der mangler */
   for(let i=0;i<NEED;i++)rr(b,W/2-NEED*11+i*22,8,16,10,4,i<L.n?MINT:'rgba(14,20,46,.6)');
   /* billedinstruktion: en hånd, der stryger frem og tilbage */
   if(L.n<2){const q=OD.MUND.kvarter[s-1],hx=(MX+q.x+q.w/2)*2+Math.sin(t*5)*50,hy=(MY+q.y+q.h/2)*2+6;OD.hand(hx-12,hy,3)}}
  /* fire små felter viser, hvor langt man er */
  for(let k=0;k<4;k++){const x=16+(k%2)*20,y=12+(k>>1)*16,done=v.ren[k]>=1,act=v.aktiv===k;rr(b,x,y,18,14,4,done?GREEN:act?YEL:'rgba(14,20,46,.6)');if(done)ic('check',x+4,y+3,1,DARK)}
  if(s===5){const m=S('maerke'+L.li),k=Math.min(1,L.stepT*3),sz=Math.round(96*(k<1?k:1+Math.sin(L.stepT*5)*.04));b.drawImage(m,W/2-sz/2,150-sz/2,sz,sz);for(let i=0;i<3;i++)b.drawImage(S('star'),W/2-70+i*50,40+Math.round(Math.sin(t*4+i)*4),40,40)}
  const txt=legTxt();OD.guideBox([],txt,null);const pw=Math.max(0,measure(txt))+40;OD.soundTag(Math.round((W-pw)/2)-50,295,legSay);
  if(s===5&&L.stepT>1.2)btn(W-150,292,120,40,{icon:'play',isc:3,fn:legDone});
  soundBtn(W-56,10)},
 tapFree(){legTap(false)},
 drag(x,y,dx,dy){if(!L)return;L.path+=Math.hypot(dx,dy);if(L.step===0){if(L.path>40){L.path=0;legTap(false)}return}while(L.path>=STROKE){L.path-=STROKE;legStroke(false)}},
 key(k,e){if(e.repeat)return;if(k===' '||k==='Enter'||k.startsWith('Arrow')){legTap(false);e.preventDefault()}}
});

/* ============ BØRSTEURET ============ */
const UR_SEK=120,KV_SEK=30,UX=20,UY=44,BEAT=.3;
/* en lille glad melodi (C-dur). 0 er pause. Spilles med OD.beep, så lydknappen slår den fra */
const N={C:262,D:294,E:330,F:349,G:392,A:440,B:494,c:523,d:587,e:659,g:784};
const MEL=['C','E','G','E','c',0,'G',0,'A','c','A','G','E',0,'G',0,'F','A','c','A','d',0,'c',0,'G','E','D','E','C',0,0,0,
           'E','G','c','G','e',0,'c',0,'d','e','d','c','A',0,'G',0,'F','A','G','E','D','F','E','D','C',0,'G',0,'c',0,0,0];
const BAS=['C','G','F','G'];
let U=null;
function urNew(){U={phase:'klar',t:0,q:-1,v:Object.assign(newView(),{fe:false}),beatT:0,bi:0,noter:0,wl:null,slutT:0,sagt:[]};}
function urLock(on){try{if(on){if(navigator.wakeLock&&!U.wl)navigator.wakeLock.request('screen').then(l=>{if(U)U.wl=l}).catch(()=>{})}else if(U&&U.wl){U.wl.release().catch(()=>{});U.wl=null}}catch(e){}}
function urStart(){if(!U||U.phase!=='klar')return;U.phase='run';sfx.ok();urLock(true);urKvarter(0)}
function urKvarter(q){U.q=q;U.v.aktiv=q;for(let k=0;k<q;k++){U.v.ren[k]=1;if(U.v.glimt[k]<0)U.v.glimt[k]=0}if(q>0)sfx.glint();U.sagt.push(q);say(IU.kvarter[q].say)}
function urPause(on){if(!U)return;if(on&&U.phase==='run'){U.phase='pause';sfx.ui();urLock(false)}else if(!on&&U.phase==='pause'){U.phase='run';sfx.ui();urLock(true)}}
function urHome(){urLock(false);go('title')}
function urAgain(){urLock(false);urNew();say(IU.klar.say)}
function urSay(){if(!U)return;say(U.phase==='klar'?IU.klar.say:U.phase==='slut'?IU.slut.say:IU.kvarter[Math.max(0,U.q)].say)}
OD.screen('ur',{
 enter(){urNew();say(IU.klar.say)},
 update(dt){if(!U)return;const v=U.v;stepParts(v,dt);
  if(U.phase==='run'){U.t+=dt*OD.FART;
   const q=Math.min(3,Math.floor(U.t/KV_SEK));if(q!==U.q&&U.t<UR_SEK)urKvarter(q);
   if(U.t>=UR_SEK){U.t=UR_SEK;U.phase='slut';U.slutT=0;v.aktiv=-1;for(let k=0;k<4;k++){v.ren[k]=1;if(v.glimt[k]<0)v.glimt[k]=0}st.ur++;save();sfx.win();urLock(false);say(IU.slut.say);return}
   v.ren[U.q]=clamp((U.t-U.q*KV_SEK)/KV_SEK,0,.98);
   /* børsten går frem og tilbage af sig selv */
   v.bp=.5+.5*Math.sin(OD.time*6);if(Math.random()<dt*8)foam(v,UX,UY,U.q);
   /* melodien */
   U.beatT+=dt;while(U.beatT>=BEAT){U.beatT-=BEAT;const n=MEL[U.bi%MEL.length];if(n){OD.beep(N[n],.22,'triangle',.05);U.noter++}if(U.bi%8===0)OD.beep(N[BAS[(U.bi/8|0)%4]]/2,.5,'sine',.06);U.bi++}}
  else if(U.phase==='slut')U.slutT+=dt},
 draw(t){if(!U)return;const v=U.v,ph=U.phase;
  OD.drawScene('ur',t);
  mundView(UX,UY,v,t);
  {const f=OD.feStor(st.fe,(t*4|0)),fy=104+Math.round(Math.sin(t*3)*3);a.save();a.translate(312,fy);a.scale(-1,1);a.drawImage(f,0,0);OD.drawHat(a,0,0,1,true);a.restore()}
  snow();blit();
  /* stor nedtælling */
  const left=Math.max(0,Math.ceil(UR_SEK-U.t)),mm=left/60|0,ss=String(left%60).padStart(2,'0');
  frame(452,48,176,74,'#2c3352','rgba(14,20,46,.9)',14);T(mm+':'+ss,540,62,Object.assign({s:6,a:'c'},TITLE_W));
  /* fire felter: hvilket kvarter er vi nået til */
  for(let k=0;k<4;k++){const x=496+(k%2)*46,y=132+(k>>1)*34,done=v.ren[k]>=1,act=U.q===k&&ph!=='slut';rr(b,x,y,42,30,8,done?GREEN:act?((t*4|0)%2?YEL:'#ffffff'):'rgba(14,20,46,.75)');if(done)ic('check',x+10,y+6,2,DARK);else if(act){const pw=Math.round(34*clamp((U.t-k*KV_SEK)/KV_SEK,0,1));rr(b,x+4,y+20,34,6,3,DARK);if(pw>0)rr(b,x+4,y+20,pw,6,3,MINT)}}
  if(ph==='run'||ph==='pause'){pil(UX,UY,U.q,t);const txt=IU.kvarter[U.q].txt;P(40,334,400,22,'rgba(14,20,46,.88)',9);T(txt,240,341,{a:'c',c:'#e4eaff'})}
  T(OD.TXT.boersteur,240,14,{s:3,a:'c',c:'#fff',o:'#151a3c',ow:2,sh:2,b:1});
  btn(12,8,56,44,{icon:'home',isc:2,on:false,fn:urHome});
  if(ph==='run')btn(76,8,56,44,{icon:'pause',isc:2,on:false,fn:()=>urPause(true)});
  soundBtn(W-56,10);OD.soundTag(W-108,10,urSay);
  if(ph==='klar'){R(b,0,60,W,H-60,'rgba(6,10,28,.45)');const pu=(t*3|0)%2;btn(170,150,140,100,{icon:'play',isc:6,fn:urStart});OD.hand(280,236+Math.abs(Math.sin(t*4))*-8,3);
   const s2=S('boersteStor');b.drawImage(s2,330,180,s2.width*2,s2.height*2);const k=S('pastaKlat');b.drawImage(k,346,172,k.width*2,k.height*2);
   P(40,334,400,22,'rgba(14,20,46,.88)',9);T(IU.klar.txt,240,341,{a:'c',c:'#e4eaff'})}
  if(ph==='pause'){Z(0,56,W,H-56,()=>{});R(b,0,56,W,H-56,'rgba(6,10,28,.6)');frame(210,110,220,150,YEL,'#141c40',16);T('PAUSE',W/2,124,{s:3,a:'c'});btn(240,160,76,76,{icon:'play',isc:4,fn:()=>urPause(false)});btn(326,160,76,76,{icon:'home',isc:3,on:false,fn:urHome})}
  if(ph==='slut'){frame(60,244,360,104,YEL,'#141c40',16);for(let i=0;i<3;i++)b.drawImage(S('star'),176+i*48,204+Math.round(Math.sin(t*4+i)*4),40,40);
   const txt=IU.slut.txt;T(txt,240,274,{s:measure(txt,2)>340?1:2,a:'c',c:GOLD});const m=S('maerkeUr');b.drawImage(m,74,278,60,60);
   btn(160,298,110,40,{icon:'home',isc:2,fn:urHome});btn(284,298,110,40,{icon:'replay',isc:2,on:false,fn:urAgain})}},
 key(k,e){if(!U||e.repeat)return;if(k==='Escape'){if(U.phase==='run')urPause(true);else urHome()}else if(k===' '||k==='Enter'){if(U.phase==='klar')urStart();else if(U.phase==='run')urPause(true);else if(U.phase==='pause')urPause(false);else urHome();e.preventDefault()}}
});

Object.assign(OD,{startLeg,legTap,legStroke,urStart,urPause,mundView});
Object.defineProperties(OD,{leg:{get:()=>L},ur:{get:()=>U}});
})();
