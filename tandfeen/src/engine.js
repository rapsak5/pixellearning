/* ============================================================
   TANDFEEN · engine.js (motor, ejes af Fable)
   Den generelle baneafvikler. Kører alle baner ud fra data i
   levels.js og temaer i worlds/. Øvebanens script ligger i tutorial.js
   og bruger de samme ting, fangbokse, HUD og tegning.

   REGLER
     Feen flyver selv mod højre i tre højder. Swipe flytter én højde. Tap er handling (BØRST).
     Mælketand 50 point. Stjernestøv 10. Børste og pasta 20 og et hak i børstemåleren (4 hak).
     Fuld måler: et tap børster alle farer foran feen væk, og måleren tømmes.
     Fare koster et hjerte. Tre hjerter. Nul hjerter: PRØV IGEN fra sidste checkpoint.
     Efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle til næste checkpoint.
     v1.4: de svære baner hjælper senere (level.hjaelp, fx [4,7]).
     Quiz: rigtigt svar giver et ekstra hjerte (højst fem) og 100 point. Forkert koster intet.
     Stjerner: gennemført, mission klaret, højst ét hjerte mistet.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,AH,a,b,R,rr,mod,clamp,rng,draw,DARK,YEL,GOLD,GREEN,RED,MINT,T,P,frame,icon,ic,Z,btn,measure,wrap,st,save,sfx,say,voiceOK,nm,go,blit,OX,SPAWN_X,LEAD,COL,THEMES,K}=OD;
const SAY=OD.SAY,TXT=OD.TXT;
const S=n=>OD.S(n,g&&g.T);
const LY=[58,92,126],CAP=4,GROUND_Y=152,BAR_TOP=20,HB0=-9,HB1=9;
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2};
const LEG_ON=!/[?&]leg=0/.test(location.search);
let g=null;

const DEFAULT={id:'default',bg(x){K.sky(x,['#101840','#3a3a80'])},ground:{h:28,make(x){K.floor(x,['#4a4a68','#3a3a54'])}}};
function themeCache(Th){if(Th._c)return Th._c;const c={};
 c.bg=draw(AW,AH,x=>{if(Th.bg)Th.bg(x);else DEFAULT.bg(x)});
 c.layers=(Th.layers||[]).map(l=>l.make?{c:draw(l.w||AW,l.h||AH,l.make),speed:l.speed||.5,y:l.y||0,w:l.w||AW}:{draw:l.draw,speed:l.speed||.5});
 const gr=Th.ground===false?null:(Th.ground||DEFAULT.ground);c.ground=gr?{c:draw(AW,gr.h||28,gr.make),y:AH-(gr.h||28),speed:gr.speed||1}:null;
 return Th._c=c}

/* ---------- start af en bane ---------- */
function newGame(li){const L=OD.LEVELS[li],Th=THEMES[L.theme]||DEFAULT,W0=OD.WORLDS[L.w];
 g={li,L,T:Th,col:Th.col||W0.col,t:0,dist:0,spd:L.speed[0],lane:1,y:LY[1],hearts:3,blink:0,taender:0,glimt:0,meter:0,score:0,objs:[],parts:[],floats:[],
  inv:0,brush:0,ready:false,paused:false,quiz:null,result:null,retry:null,toast:'',toastT:0,lost:0,freed:0,keys:0,brushes:0,swept:0,exitX:0,shake:0,trail:0,
  rnd:rng((L.seed||1)*101+7),phase:'intro',phaseT:0,guideT:0,progress:0,boss:null,easyN:0,legSent:false,
  tot:{tand:0,trap:0,key:0,brush:0,haz:0}};
 themeCache(Th);
 if(L.script){g.tut=OD.TUTORIALS[L.script](g);g.tut.start()}
 else{g.built=OD.buildLevel(L);g.spawns=g.built.spawns.slice();g.si=0;g.endX=g.built.endX;Object.assign(g.tot,g.built.tot);
  if(L.boss){const kk={key:'key',brush:'brush',tand:'tand',trap:'trap'}[L.boss.need];g.tot[kk]+=L.boss.goal}
  g.cp=snap(0,150);g.cpI=0;
  say(SAY.klar+(L.say?' '+L.say:''))}
 if(OD.onBaneStart)OD.onBaneStart(g);   /* krog til den fælles topscorerliste (scores.js). Tom uden server */
 return g}
function snap(x,dist){let si=0;while(si<g.spawns.length&&g.spawns[si].x<=x)si++;
 return{x,dist,si,n:g.spawns.length,taender:g.taender,glimt:g.glimt,freed:g.freed,keys:g.keys,brushes:g.brushes,swept:g.swept,score:g.score,meter:g.meter,tries:0,boss:g.boss?g.boss.hp:-1}}

/* ---------- missioner ---------- */
function mission(){const L=g.L,m=L.mission;if(!m)return{count:0,goal:1,p:1,ok:true,type:'none'};
 const key={collect:'tand',free:'trap',key:'key',brush:'haz'}[m.type]||'tand';
 const count={tand:g.taender,trap:g.freed,key:g.keys,haz:g.swept}[key],tot=g.tot[key];
 const goal=Math.max(1,m.goal<=1?Math.ceil(m.goal*tot):m.goal);
 return{type:m.type,count,goal,p:clamp(count/goal,0,1),tot,ok:count>=goal}}

/* ---------- ting i banen ---------- */
const praise=s=>{g.toast=s;g.toastT=1.5};
function spark(x,y,c,n=6){for(let i=0;i<n;i++){const an=Math.random()*6.28,v=20+Math.random()*40;g.parts.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:.4+Math.random()*.3,c})}}
function floatTxt(x,y,s,c){g.floats.push({x,y,s,c:c||YEL,t:0})}
function mkItem(k,name,lane,x,vx){const s=S(name);return{k,s,x,y:LY[lane],w:s.width,h:s.height,ph:g.rnd()*6,vx:vx||0,lane}}
function mkHaz(type,lane,x,vx){const d=OD.HAZ[type]||{},s=S(d.spr||type);return{k:'haz',type,s,x,y:LY[lane],by:LY[lane],w:s.width,h:s.height,ph:g.rnd()*6,lanes:[lane],vx:vx||0,bob:d.move==='bob'}}
function mkBarrier(type,top,lanes,x){const d=OD.HAZ[type]||{},s=S((d.barrier||type)+(top?'Top':'Bot')+lanes.length);
 return top?{k:'haz',type,barrier:true,s,x,w:s.width,ny:BAR_TOP,y0:BAR_TOP,y1:LY[lanes[lanes.length-1]]+14,lanes}
           :{k:'haz',type,barrier:true,s,x,w:s.width,ny:GROUND_Y-s.height,y0:LY[lanes[0]]-17,y1:GROUND_Y,lanes}}
function mkTrap(lane,x){const s=S('tandKlister');return{k:'trap',s,x,y:LY[lane],w:s.width,h:s.height,ph:0,vx:0,lane}}
function spawn(s){const x=SPAWN_X-(g.dist-s.at);let o=null;
 if(s.k==='tand')o=mkItem('tand','tand',s.lane,x);
 else if(s.k==='brush')o=mkItem('brush',s.s,s.lane,x);
 else if(s.k==='glimt')o=mkItem('glimt',s.pink?'glimtP':'glimt',s.lane,x);
 else if(s.k==='haz'){const hj=g.L.hjaelp||[2,4];if(g.cp.tries>=hj[1]||(g.cp.tries>=hj[0]&&(g.easyN++%2)))return;   /* hjælp: efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle til næste checkpoint */
  o=s.barrier?mkBarrier(s.type,s.top,s.lanes,x):mkHaz(s.type,s.lane,x,s.vx)}
 else if(s.k==='trap')o=mkTrap(s.lane,x);
 else if(s.k==='key')o=mkItem('key',s.s||'noegle',s.lane,x);
 else if(s.k==='quiz')o={k:'quiz',x,y:LY[s.lane],w:16,h:16,ph:0,lane:s.lane};
 else if(s.k==='cp')o={k:'cp',x,wx:s.x,w:9,h:16};
 if(o){if(s.boss)o.boss=true;g.objs.push(o)}}
function boxOf(o){if(o.barrier)return[o.x+2,o.y0,o.x+o.w-2,o.y1];return[o.x+1,o.y-o.h/2+1,o.x+o.w-1,o.y+o.h/2-1]}

function bossHit(o,kind){const B=g.boss;if(!B||B.win||!o.boss||g.L.boss.need!==kind)return;B.hp++;B.flash=.3;if(B.hp>=B.goal){B.win=.0001;sfx.win();praise(g.L.boss.winTxt||TXT.ros[1]);say(g.L.boss.winSay||'');for(const h of g.objs){if(h.k==='haz')h.fly=true}}}
function collectTand(o){o.dead=true;g.taender++;g.score+=50;if(g.tut)g.tut.onTand(o);bossHit(o,'tand');floatTxt(o.x,o.y-8,'+50');spark(o.x+4,o.y,'#ffffff',5);sfx.pick()}
function collectBrush(o){o.dead=true;g.brushes++;g.score+=20;if(g.brush<=0)g.meter=Math.min(CAP,g.meter+1);if(g.tut)g.tut.onBrushItem(o);bossHit(o,'brush');floatTxt(o.x,o.y-8,'+20',MINT);spark(o.x+6,o.y,MINT,6);sfx.eat()}
function collectGlimt(o){o.dead=true;g.glimt++;g.score+=10;floatTxt(o.x,o.y-8,'+10','#ffe88a');sfx.shell()}
function freeTrap(o){o.dead=true;g.freed++;g.score+=200;floatTxt(o.x,o.y-12,'+200');spark(o.x+10,o.y,'#ffb0d0',14);sfx.free();praise(TXT.tandFri);say(SAY.tandFri);
 const s=S('tandGlad');g.objs.push({k:'free',s,x:o.x+5,y:o.y,w:s.width,h:s.height,t:0});bossHit(o,'trap');if(g.tut&&g.tut.onFree)g.tut.onFree(o)}
function hurt(){if(g.inv>0)return;g.hearts--;g.lost++;g.inv=1.8;g.blink=1.8;g.shake=.3;sfx.hit();spark(OX,g.y,'#ff6a7a',8);
 if(g.hearts<=0){if(g.tut)g.tut.onZero();else{g.retry={t:0};praise('PRØV IGEN');say(SAY.proevIgen);g.objs.forEach(h=>{if(h.k==='haz')h.fly=true})}}}
/* ingen hård game over: hjerterne fyldes, og man starter fra sidste checkpoint */
function restore(){const c=g.cp;c.tries++;g.retry=null;g.hearts=3;g.objs=[];g.dist=c.dist;g.spawns.length=c.n;g.si=c.si;g.easyN=0;
 g.taender=c.taender;g.glimt=c.glimt;g.freed=c.freed;g.keys=c.keys;g.brushes=c.brushes;g.swept=c.swept;g.score=c.score;g.meter=c.meter;g.ready=g.meter>=CAP;g.brush=0;g.inv=1.5;g.blink=1.5;
 if(g.boss){g.boss.hp=Math.max(0,c.boss);g.boss.endX=0}}

function laneMove(d){if(!playing()||g.phase==='out'||g.retry)return;if(g.tut&&!g.tut.canMove())return;const n=clamp(g.lane+d,0,2);if(n!==g.lane){g.lane=n;if(g.tut)g.tut.onLane(n);sfx.move()}}
/* BØRST: en bølge af skum fejer mod højre og tager alle farer med. Måleren tømmes */
function doBrush(){if(!playing()||!g.ready||g.brush>0||g.retry)return false;g.brush=.0001;g.ready=false;g.inv=1.6;sfx.brush();if(g.tut)g.tut.onBrush();return true}
function sweepHaz(o){o.fly=true;g.swept++;g.score+=20;spark(o.x+(o.w>>1),o.barrier?LY[o.lanes[0]]:o.y,'#ffffff',10);spark(o.x+(o.w>>1),o.barrier?LY[o.lanes[0]]:o.y,MINT,6)}
function openQuiz(){g.quiz={pick:-1,done:false,t:0};sfx.ui();say(g.L.quiz.say)}
function answer(i){const q=g.quiz,Q=g.L.quiz;if(!q||q.done||i<0||i>=Q.a.length)return;q.pick=i;q.done=true;q.right=i===Q.ok;if(q.right){g.hearts=Math.min(5,g.hearts+1);g.score+=100;sfx.ok();say(Q.sayOk)}else{sfx.bad();say(Q.sayNo)}}
function closeQuiz(){g.quiz=null;if(g.tut)g.tut.onQuizClose()}
/* banen er fløjet til ende: først børstelegen, så resultatet */
function endLevel(){if(g.legSent)return;g.legSent=true;if(LEG_ON&&OD.startLeg)OD.startLeg(g.li,()=>go('play',finish));else finish()}
/* stjerner: 1 for at gennemføre, 1 for missionen, 1 for at miste højst ét hjerte */
function finish(){if(!g||g.result)return;const m=mission(),crit=[true,g.tut?true:m.ok,g.lost<=1],stars=crit.filter(Boolean).length;g.result={stars,crit,t:0,m};g.legSent=true;
 st.prog[g.li]=Math.max(st.prog[g.li]|0,stars);st.taender+=g.taender;st.boerstet+=g.swept;save();sfx.win();if(OD.onBaneSlut)OD.onBaneSlut(g);
 say(SAY.klaret+' '+SAY.stjerner[stars-1]+(g.L.didSay?' '+SAY.vidsteDu+' '+g.L.didSay:''))}
const playing=()=>OD.scr==='play'&&g&&!g.paused&&!g.quiz&&!g.result;
function backToMap(){st.sel=Math.min(8,g?g.li:0);go('map')}
function again(){const li=g.li;go('play',()=>newGame(li))}
function next(){if(g.li>=8){go('end');return}const li=g.li+1;st.sel=li;go('play',()=>newGame(li))}

/* ---------- boss ----------
   Ingen vold: feen samler ting, og bossen bliver mindre eller åbner sig. */
function bossStart(){const D=g.L.boss;g.phase='boss';g.phaseT=0;g.boss={hp:0,goal:D.goal,t:0,win:0,endX:0,flash:0,rnd:rng((g.L.seed||1)*31+5),pi:0};
 g.cp=snap(1e9,g.dist-40);g.cp.si=g.spawns.length;g.cp.boss=0;sfx.warn();praise(D.name);say(D.say||'')}
function bossFeed(){const B=g.boss,D=g.L.boss;if(B.win||g.si<g.spawns.length)return;
 const Lb=Object.assign({},g.L,{haz:D.haz||g.L.haz,remap:D.remap||{},gap:D.gap==null?3:D.gap,speed:[g.L.speed[1],g.L.speed[1]]});
 const items=[];for(let i=0;i<3;i++)items.push(D.patterns[B.pi++%D.patterns.length]);
 const x0=Math.max(g.dist+LEAD+COL*2,B.endX);const r=OD.buildSection(Lb,items,x0,1,B.rnd,{boss:true});B.endX=r.endX;for(const s of r.spawns)g.spawns.push(s)}

/* ---------- opdatering ---------- */
function runLevel(dt){const L=g.L;g.phaseT+=dt;if(g.guideT>0)g.guideT-=dt;
 if(g.phase==='intro'){if(g.phaseT>3){g.phase='run';g.phaseT=0;g.guideT=7;if(L.mission)say(L.mission.say)}}
 if(g.phase==='out'){if(g.phaseT>.3)g.exitX+=dt*150;if(g.phaseT>2){endLevel();return false}return}
 if(!(g.boss&&g.boss.win))while(g.si<g.spawns.length&&g.dist>=g.spawns[g.si].at){const s=g.spawns[g.si++];if(s.x>g.cp.x||g.cp.x>=1e9)spawn(s)}
 if(g.phase==='run'&&g.si>=g.spawns.length&&g.dist>g.endX){if(L.boss)bossStart();else{g.phase='out';g.phaseT=0}}
 if(g.phase==='boss'){const B=g.boss;B.t+=dt;if(B.flash>0)B.flash-=dt;bossFeed();if(B.win){B.win+=dt;if(B.win>2.4){g.phase='out';g.phaseT=0}}}
 g.progress=mission().p}

function update(dt){
 if(!g)return;if(g.paused||g.quiz||g.result){if(g.quiz)g.quiz.t+=dt;if(g.result)g.result.t+=dt;return}
 g.t+=dt;if(g.inv>0)g.inv-=dt;if(g.blink>0)g.blink-=dt;if(g.toastT>0)g.toastT-=dt;if(g.shake>0)g.shake-=dt;
 if(g.retry){g.retry.t+=dt;if(g.retry.t>1.6)restore();return}
 const L=g.L;
 const target=g.tut?g.tut.speed():g.phase==='out'?120:OD.speedAt(L,g.dist,g.endX)*(g.brush>0?.75:1);
 g.spd+=(target-g.spd)*Math.min(1,dt*3);
 const dx=g.spd*dt;g.dist+=dx;
 g.y+=(LY[g.lane]-g.y)*Math.min(1,dt*16);
 if(g.tut){if(g.tut.update(dt)===false)return}else{if(runLevel(dt)===false)return;if(!g.ready&&g.meter>=CAP&&g.brush<=0&&g.phase!=='out'){g.ready=true;sfx.ok();say(SAY.maalerFuld)}}
 if(g.brush>0){g.brush+=dt;g.meter=CAP*Math.max(0,1-g.brush/.8);if(g.brush>1.1){g.brush=0;g.meter=0;praise(TXT.boerstRos);if(g.tut)g.tut.onBrushEnd()}}
 const wave=g.brush>0?OX+g.brush*300:-1;
 /* objekter. Farer har en mindre fangboks og ting man samler en større, så små fingre har lidt luft */
 const ob=[OX+HB0,g.y-6,OX+HB1,g.y+6];
 for(const o of g.objs){
  if(o.fly){o.x+=dt*150;if(o.barrier){o.ny-=dt*140;o.y0-=dt*140;o.y1-=dt*140}else{o.y-=dt*120;o.by=o.y}if(o.x>AW+30||o.y<-30)o.dead=true;continue}
  o.x-=dx+(o.vx||0)*dt;
  if(o.k==='free'){o.t+=dt;o.x+=dt*(g.spd+50);o.y-=dt*26;if(o.t>3||o.y<-12)o.dead=true;continue}
  if(o.bob)o.y=o.by+Math.sin(g.t*2+o.ph)*3;
  if(o.x+o.w<-24){o.dead=true;continue}
  if(o.k==='cp'){if(!o.hit&&o.x<OX){o.hit=true;g.cp=snap(o.wx,o.wx-300);g.cpI++;sfx.cp();floatTxt(o.x,120,'OK',GREEN)}continue}
  if(o.k==='haz'&&wave>0&&o.x<wave&&o.x<AW+4&&o.x+o.w>OX-24){sweepHaz(o);continue}
  const bb=boxOf(o),pd=o.k==='haz'?-3:3;
  if(bb[0]-pd<ob[2]&&bb[2]+pd>ob[0]&&bb[1]-pd<ob[3]&&bb[3]+pd>ob[1]){
   if(o.k==='tand')collectTand(o);
   else if(o.k==='brush')collectBrush(o);
   else if(o.k==='glimt')collectGlimt(o);
   else if(o.k==='haz')hurt();
   else if(o.k==='trap')freeTrap(o);
   else if(o.k==='key'){o.dead=true;g.keys++;g.score+=50;floatTxt(o.x,o.y-8,'+50');spark(o.x+4,o.y,YEL,8);sfx.pick();bossHit(o,'key')}
   else if(o.k==='quiz'){o.dead=true;spark(o.x+8,o.y,YEL,10);openQuiz()}}
 }
 g.objs=g.objs.filter(o=>!o.dead);
 g.trail-=dt;if(g.trail<=0){g.trail=.12;g.parts.push({x:OX-12+g.exitX,y:g.y+2+Math.random()*6-3,vx:-22,vy:6+Math.random()*8,life:.7,c:Math.random()<.5?'#fff4a0':'#ffffff',dust:true})}
 for(const p of g.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}g.parts=g.parts.filter(p=>p.life>0);
 for(const f of g.floats)f.t+=dt;g.floats=g.floats.filter(f=>f.t<.9);
}

/* ---------- tegning af banen ---------- */
function drawFairy(ctx,x,y,t,sc=1){const s=OD.feFly(st.fe,(t*8|0)%4);ctx.drawImage(s,Math.round(x),Math.round(y),s.width*sc,s.height*sc);OD.drawHat(ctx,Math.round(x),Math.round(y),sc)}
function drawWorld(t){const Th=g.T,C=themeCache(Th);
 a.drawImage(C.bg,0,0);
 for(const l of C.layers){const off=g.dist*l.speed;if(l.draw){l.draw(a,off,g,t);continue}const x0=-Math.round(mod(off,l.w));for(let x=x0;x<AW;x+=l.w)a.drawImage(l.c,x,l.y)}
 if(C.ground){const gx=-Math.round(mod(g.dist*C.ground.speed,AW));a.drawImage(C.ground.c,gx,C.ground.y);a.drawImage(C.ground.c,gx+AW,C.ground.y)}
 if(Th.drawProgress)Th.drawProgress(a,g.progress,g,t);
 if(Th.back)Th.back(a,g,t);
 if(Th.motes){const m=Th.motes,r=rng(m.seed||19);for(let i=0;i<(m.n||20);i++){const px=mod(r()*AW-g.dist*(m.drift==null?.6:m.drift)*(.5+r()),AW),py=2+mod(r()*200+g.t*(m.vy||-6)*(.5+r()),GROUND_Y-4);a.fillStyle=m.col||'rgba(255,255,255,.4)';a.fillRect(px|0,py|0,1,1)}}
 if(OD.XMAS)OD.drawSnow(a,g.t,GROUND_Y);
 if(g.boss&&!g.tut)drawBoss(t);
 for(const o of g.objs){const x=Math.round(o.x);
  if(o.barrier)a.drawImage(o.s,x,Math.round(o.ny));
  else if(o.k==='trap'){const y=Math.round(o.y+Math.sin(g.t*3)*1.5);a.drawImage(o.s,x,y-(o.h>>1));if((g.t*4|0)%2){R(a,x+o.w-3,y-(o.h>>1)-2,1,5,YEL);R(a,x+o.w-5,y-(o.h>>1),5,1,YEL)}}
  else if(o.k==='free'){a.drawImage(o.s,x,Math.round(o.y)-(o.h>>1));if(o.t<1.6)a.drawImage(S('heart'),x+2,Math.round(o.y)-16-Math.round(o.t*4))}
  else if(o.k==='quiz'){const s=S('quiz');a.drawImage(s,x,Math.round(o.y-s.height/2+Math.sin(g.t*3)*2))}
  else if(o.k==='cp'){const s=S('checkpoint');a.drawImage(s,x,GROUND_Y-s.height+2)}
  else a.drawImage(o.s,x,Math.round(o.y-o.h/2+(o.k==='haz'?0:Math.sin(g.t*2.2+o.ph)*1.5)))}
 const fx=OX-15+g.exitX,fy=g.y-13;
 if(g.brush>0){const rad=g.brush*300;for(let k=0;k<3;k++){const rr2=rad-k*14;if(rr2>4)for(let an=-1.1;an<1.1;an+=Math.max(.03,3/rr2)){const px=OX+Math.cos(an)*rr2,py=g.y+Math.sin(an)*rr2*.9;if(py>22&&py<GROUND_Y&&px<AW&&((an*40+k*7|0)%3))R(a,px,py,2,2,k===1?MINT:'#ffffff')}}}
 if(!(g.blink>0&&(g.t*12|0)%2)){const tilt=Math.max(-3,Math.min(3,(LY[g.lane]-g.y)*.25));drawFairy(a,fx,fy+tilt+Math.sin(g.t*5)*1.2,g.t)}
 for(const p of g.parts){if(p.dust)R(a,p.x,p.y,1,1,p.c);else R(a,p.x,p.y,1+(p.life>.3?1:0),1,p.c)}
 if(Th.front)Th.front(a,g,t);
}
function drawBoss(t){const B=g.boss,D=g.L.boss,Th=g.T;
 if(B.win&&Th.bossWin)Th.bossWin(a,Math.min(1,B.win/2.4),g,t);
 if(Th.drawBoss){Th.drawBoss(a,B,g,t);return}
 const s=S(D.spr),k=B.hp/B.goal,inn=Math.max(0,1-B.t/1.4),sc=B.win?Math.max(0,1-B.win/1.2)*(1-.5*k):1-.5*k;if(sc<=.02)return;
 const w=Math.round(s.width*sc),h=Math.round(s.height*sc),cx=D.pos[0]+s.width/2+inn*140,cy=D.pos[1]+s.height/2+Math.sin(t*1.5)*2;
 if(B.flash>0&&(t*20|0)%2)a.globalAlpha=.6;a.drawImage(s,Math.round(cx-w/2),Math.round(cy-h/2),w,h);a.globalAlpha=1}

/* ---------- UI oven på banen ---------- */
function sprFit(s,x,y,box){const sc=Math.max(1,Math.min(2,Math.floor(box/Math.max(s.width,s.height))));b.drawImage(s,Math.round(x+(box-s.width*sc)/2),Math.round(y+(box-s.height*sc)/2),s.width*sc,s.height*sc)}
function bar(x,y,w,h,p,col){rr(b,x,y,w,h,h>>1,DARK);rr(b,x+2,y+2,w-4,h-4,(h-4)>>1,'#222c58');const mw=Math.round((w-4)*clamp(p,0,1));if(mw>0)rr(b,x+2,y+2,mw,h-4,(h-4)>>1,col)}
function hand(x,y,sc=2){const s=S('hand');b.drawImage(s,Math.round(x),Math.round(y),12*sc,13*sc)}
function soundTag(x,y,fn){if(!voiceOK())return;rr(b,x,y,44,34,11,'rgba(18,26,56,.92)');ic('sound',x+8,y+5,2,'#fff');Z(x-4,y-6,52,48,fn)}
function drawHUD(){const L=g.L,W0=OD.WORLDS[L.w];
 for(let i=0;i<Math.max(3,g.hearts);i++)b.drawImage(i<g.hearts?S('heart'):S('heartOff'),12+i*24,9,18,16);
 const hx=Math.max(3,g.hearts)*24+22,ts=S('tand');b.drawImage(ts,hx,5,ts.width*2,ts.height*2);T('x '+g.taender,hx+ts.width*2+6,10,{s:2,o:DARK});
 /* børstemåleren: fem hak */
 sprFit(S('boerste'),6,36,28);rr(b,38,38,112,16,7,DARK);{const pw=106/CAP;for(let i=0;i<CAP;i++){const on=g.meter>i+.01?(g.meter>=i+1?1:g.meter-i):0;rr(b,41+i*pw,41,pw-3,10,4,'#222c58');if(on>0)rr(b,41+i*pw,41,Math.max(3,Math.round((pw-3)*on)),10,4,g.ready&&(g.t*6|0)%2?'#ffffff':MINT)}}
 sprFit(S('ikonBoerst'),152,35,22);
 const lab=W0.short+' '+L.n+'/3  '+L.name,pw=Math.max(192,measure(lab)+26),px=Math.round((W-pw)/2);
 P(px,6,pw,21,'rgba(30,42,74,.9)',8);rr(b,px+6,12,5,9,2,W0.col);T(lab,W/2+6,13,{a:'c'});
 T(String(g.score).padStart(5,'0'),W-42,10,{s:2,a:'r',o:DARK});
 frame(W-34,6,28,24,DARK,'#2c3a6c',8);R(b,W-25,12,3,12,'#fff');R(b,W-18,12,3,12,'#fff');Z(W-42,0,42,38,()=>{g.paused=true;sfx.ui()});
 if(g.tut)return;
 /* hvor langt man er, med checkpoints */
 const bx=256,bw=128;rr(b,bx,31,bw,4,2,'rgba(255,255,255,.3)');const pr=clamp(g.dist/g.endX,0,1);rr(b,bx,31,Math.max(2,Math.round(bw*pr)),4,2,YEL);
 for(const cx of g.built.cps)R(b,bx+Math.round(bw*cx/g.endX),30,2,6,'#fff');
 /* mission: ikon, måler og tal */
 const m=mission(),M=L.mission;
 if(M){P(6,60,150,22,'rgba(18,26,56,.8)',8);sprFit(S(M.icon),9,62,18);bar(32,64,70,14,m.p,m.count>=m.goal?GREEN:g.col);T(m.count+'/'+m.goal,108,67,{c:m.count>=m.goal?GREEN:'#fff'})}
 /* boss: måler der viser, hvor langt man er */
 if(g.boss){const B=g.boss,D=L.boss;P(222,38,196,24,'rgba(18,26,56,.86)',9);sprFit(S(D.icon||D.spr),226,41,18);bar(250,43,128,14,B.hp/B.goal,B.flash>0?'#fff':GREEN);T(B.hp+'/'+B.goal,384,46,{c:'#fff'})}
}
/* billedinstruktion: tokens er spritenavne, '>' er en pil og '!navn' får et kryds */
function guideItems(tokens){return tokens.map(tk=>{if(tk==='>')return{w:12,f:(x,yc)=>ic('right',x,yc-11,2,'#8fa0d8')};const no=tk[0]==='!',s=S(no?tk.slice(1):tk),sc=s.height>18||s.width>30?1:2;
  return{w:s.width*sc,f:(x,yc)=>{b.drawImage(s,x,Math.round(yc-s.height*sc/2),s.width*sc,s.height*sc);if(no){const c=icon('cross',RED,DARK);b.drawImage(c,Math.round(x+s.width*sc/2-c.width),Math.round(yc-c.height),c.width*2,c.height*2)}}}})}
/* en kasse nederst med billeder, tekst og en højttaler, der læser op igen */
function guideBox(items,txt,sayFn,alpha=1){const GAP=12,iw=items.reduce((s,i)=>s+i.w,0)+GAP*Math.max(0,items.length-1),tw=measure(txt||'');
 const pw=Math.max(iw,tw)+40,px=Math.round((W-pw)/2),py=284;b.globalAlpha=alpha;P(px,py,pw,56,'rgba(18,26,56,.92)',14);
 let x=(W-iw)/2;for(const i of items){i.f(Math.round(x),py+21);x+=i.w+GAP}
 T(txt||'',W/2,py+42,{a:'c',c:'#e4eaff'});if(sayFn)soundTag(px-50,py+11,sayFn);b.globalAlpha=1}
function drawGuide(){const M=g.L.mission;if(!M||g.guideT<=0||g.phase!=='run'||g.ready)return;const al=Math.max(0,Math.min(1,g.guideT*2,(7-g.guideT)*3));
 guideBox(guideItems(M.guide||[M.icon]),M.text||'',()=>say(M.say),al)}
function drawReady(){const pu=(g.t*5|0)%2,bx=500,by=196;rr(b,bx,by+4,128,82,18,'#070a1e');frame(bx,by+pu,128,82,OD.KF.knapKant,pu?OD.KF.knapLys:OD.KF.knap,18);
 const s=S('ikonBoerst');b.drawImage(s,bx+64-s.width*1.5,by+pu+6,s.width*3,s.height*3);
 hand(bx+78,by+66+Math.abs(Math.sin(g.t*4))*-8,3);Z(bx-12,by-12,152,110,doBrush)}
function drawUI(t){const L=g.L;
 /* de tre højder */
 LY.forEach((ly,i)=>{const c=i===g.lane?YEL:'rgba(255,255,255,.85)';for(let k=0;k<6;k++)R(b,4+k,ly*2-6+k,1,12-k*2,c)});
 /* advarsler: farer på vej ind fra højre */
 if((g.t*6|0)%2)for(const o of g.objs){if(o.k!=='haz'||o.fly)continue;if(o.x>322)for(const l of o.lanes){rr(b,610,LY[l]*2-13,24,26,7,'#e8283c');T('!',621,LY[l]*2-7,{s:2,c:'#fff'})}}
 for(const f of g.floats)T(f.s,f.x*2,f.y*2-f.t*26,{c:f.c,o:DARK,s:1});
 if(g.tut)g.tut.drawUnder(t);
 drawHUD();
 if(g.tut)g.tut.drawOver(t);else drawGuide();
 if(g.ready&&!g.retry)drawReady();
 if(!g.tut&&g.phase==='intro'){const al=Math.min(1,g.phaseT*3)*Math.min(1,(3-g.phaseT)*3);b.globalAlpha=Math.max(0,al);R(b,0,104,W,116,'rgba(14,20,46,.8)');
  T(OD.WORLDS[L.w].name,W/2,118,{s:2,a:'c',c:OD.WORLDS[L.w].col});const big=measure(L.name,5,2)>W-40?4:5;T(L.name,W/2,144,Object.assign({s:big,a:'c'},TITLE_W));T('KLAR'+(nm()?', '+nm():'')+'?',W/2,194,{s:2,a:'c'});b.globalAlpha=1}
 if(g.retry){R(b,0,0,W,H,'rgba(6,10,28,'+(.45*Math.min(1,g.retry.t*4))+')');for(let i=0;i<3;i++)b.drawImage(S('heart'),W/2-48+i*36,170,27,24)}
 if(g.toastT>0){const yy=128-Math.round(Math.min(1,(1.5-g.toastT)*6)*8);T(g.toast,W/2,yy,{s:measure(g.toast,3)>W-30?2:3,a:'c',c:YEL,o:DARK,ow:2,sh:2})}
 if(g.quiz)drawQuiz(t);
 if(g.result)drawResult();
 if(g.paused){Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');frame(170,88,300,176,YEL,'#141c40',16);T('PAUSE',W/2,104,{s:3,a:'c'});
  [['play','FORTSÆT',()=>{g.paused=false},true],['map','KORTET',backToMap,false],[st.mute?'mute':'sound',st.mute?'LYD FRA':'LYD TIL',OD.toggleMute,false]].forEach(([n,l,f,on],i)=>{const x=192+i*88;btn(x,144,76,70,{icon:n,isc:3,on,fn:f});T(l,x+38,228,{a:'c',c:'#c8d2f0'})})}
}
/* quiz med 2 eller 3 billedsvar */
function quizX(i,n){return Math.round(W/2-(n*128+(n-1)*12)/2)+i*140}
function drawQuiz(t){const q=g.quiz,Q=g.L.quiz,n=Q.a.length;Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');
 frame(78,18,484,326,YEL,'#141c40',16);b.drawImage(S('quiz'),96,32,32,32);T('QUIZBOBLE',140,36,{s:2,c:YEL});b.drawImage(S('heart'),140,54,14,12);T('+1',158,56,{c:'#c8d2f0'});
 if(voiceOK()){rr(b,500,30,44,34,11,'#2c3a6c');ic('sound',508,35,2,'#fff');Z(494,24,56,46,()=>say(q.done?(q.right?Q.sayOk:Q.sayNo):Q.say))}
 T(Q.q,W/2,80,{s:measure(Q.q,2)>460?1:2,a:'c'});
 Q.a.forEach((an,i)=>{const x=quizX(i,n),y=102,w=128,h=128;let bc='#3a4470',fc='#232c58',tc='#fff';
  if(q.done){if(i===Q.ok){bc='#1e7a36';fc='#2e9a4a'}else if(i===q.pick){bc='#8a1a28';fc='#b83848'}else{tc='#7a86b0'}}
  rr(b,x,y+4,w,h,14,'#070a1e');frame(x,y,w,h,bc,fc,14);
  const s=S(an.s),sc=Math.max(1,Math.min(4,Math.floor(108/s.width),Math.floor(72/s.height))),bob=!q.done?Math.round(Math.sin(t*3+i)*2):0;b.globalAlpha=q.done&&i!==Q.ok&&i!==q.pick?.45:1;b.drawImage(s,Math.round(x+w/2-s.width*sc/2),Math.round(y+50-s.height*sc/2)+bob,s.width*sc,s.height*sc);b.globalAlpha=1;
  T(an.n,x+w/2,y+108,{a:'c',c:tc});
  if(q.done&&(i===Q.ok||i===q.pick)){rr(b,x+w-42,y+8,34,30,10,DARK);ic(i===Q.ok?'check':'cross',x+w-(i===Q.ok?36:34),y+13,2,i===Q.ok?GREEN:RED)}
  if(!q.done)Z(x-4,y-4,w+8,h+10,()=>answer(i))});
 if(!q.done){T('TRYK PÅ ET BILLEDE',W/2,252,{a:'c',c:'#c8d2f0'});hand(W/2-12,266+Math.abs(Math.sin(t*4))*-6)}
 else{if(q.right){b.drawImage(S('heart'),W/2-56,244,28,24);T('+1  RIGTIGT!',W/2-20,250,{s:2,c:GREEN})}else{ic('cross',W/2-80,246,2,RED);T('IKKE HELT',W/2-52,250,{s:2,c:'#ff8a98'})}
  wrap(Q.fact,74).slice(0,2).forEach((l,i,ar)=>T(l,W/2,(ar.length>1?270:276)+i*12,{a:'c',c:'#e4eaff'}));btn(250,296,140,34,{icon:'play',label:'VIDERE',fn:closeQuiz})}}
function drawResult(){const r=g.result,L=g.L,M=L.mission;Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');
 frame(96,24,448,316,YEL,'#141c40',16);T('BANE KLARET!',W/2,40,{s:4,a:'c',c:GOLD,o:'#2a2408',ow:2,sh:2,b:1});
 /* tre stjerner: gennemført, mission og hjerter. Ikonet under viser, hvad stjernen er for */
 for(let i=0;i<3;i++){const on=r.crit[i]&&r.t>.3+i*.35,x=W/2-78+i*56;b.drawImage(on?S('star'):S('starOff'),x,82+(on?-Math.round(Math.max(0,.2-(r.t-.3-i*.35))*30):0),44,44);
  const al=r.crit[i]?1:.35;b.globalAlpha=al;if(i===0)ic('flag',x+15,130,1,'#fff',DARK);else if(i===1)sprFit(S(M?M.icon:'ikonTand'),x+12,128,16);else b.drawImage(S('heart'),x+15,131);b.globalAlpha=1}
 const rows=[[S('tand'),'MÆLKETÆNDER',g.tot.tand?g.taender+'/'+g.tot.tand:g.taender],[S('ikonBakterie'),'BØRSTET VÆK',g.swept],[null,'POINT',g.score]];
 rows.forEach(([s,l,v],i)=>{const y=154+i*24;if(s)sprFit(s,146,y-4,22);T(l,176,y,{s:2,c:'#c8d2f0'});T(v,490,y,{s:2,a:'r',c:i===2?YEL:'#fff'})});
 if(L.did){T('VIDSTE DU?',W/2,232,{a:'c',c:YEL});wrap(L.did,70).slice(0,2).forEach((l,i)=>T(l,W/2,246+i*12,{a:'c',c:'#e4eaff'}));soundTag(488,226,()=>say(SAY.vidsteDu+' '+L.didSay))}
 const last=g.li>=8;
 btn(104,280,102,38,{icon:'map',label:'KORTET',sc:1,on:false,fn:backToMap});btn(214,280,102,38,{icon:'replay',label:'IGEN',sc:1,on:false,fn:again});
 btn(324,280,102,38,{icon:'play',label:last?'VIDERE':'NÆSTE BANE',sc:1,fn:next});btn(434,280,102,38,{spr:S('ikonAlbum'),label:'ALBUM',sc:1,on:false,fn:()=>go('album')});
 if(r.t>1.6)hand(390,308+Math.abs(Math.sin(g.t*4+r.t*4))*-6)}

/* ---------- skærmen 'play' ---------- */
OD.screen('play',{
 update,
 draw(t){if(!g)return;const shx=g.shake>0?((g.t*40|0)%2?2:-2):0;drawWorld(t);blit(shx,0);drawUI(t)},
 canSwipe:playing,swipe:laneMove,
 /* tap er handling: BØRST, når måleren er fuld. Ellers hjælper et tap over eller under feen med at skifte højde */
 tapFree(x,y){if(!playing())return;if(g.ready){doBrush();return}const oy=g.y*2;if(y<oy-16)laneMove(-1);else if(y>oy+16)laneMove(1)},
 key(k,e){if(!g||e.repeat)return;
  if(g.quiz){if(g.quiz.done){if(k==='Enter'||k===' ')closeQuiz()}else if('123'.includes(k))answer(+k-1);return}
  if(g.result){if(k==='Enter'||k===' ')next();return}
  if(k==='Escape'||k==='p'||k==='P'){g.paused=!g.paused;return}
  if(g.paused)return;
  if(k==='ArrowUp'||k==='w'||k==='W'){laneMove(-1);e.preventDefault()}
  else if(k==='ArrowDown'||k==='s'||k==='S'){laneMove(1);e.preventDefault()}
  else if(k===' '||k==='Enter'){doBrush();e.preventDefault()}}
});

/* "se fremad" til robotten: hvad kommer, i hvilke højder, og hvornår (sekunder) rammer det feen */
function ahead(){if(!g)return[];const out=[];for(const o of g.objs){if(o.dead||o.fly||o.k==='free'||o.k==='cp')continue;
 const bb=boxOf(o),pd=o.k==='haz'?-3:3;const v=g.spd+(o.vx||0);const tin=((bb[0]-pd)-(OX+HB1))/v,tout=((bb[2]+pd)-(OX+HB0))/v;
 if(tout<0||o.x>AW)continue;
 out.push({k:o.k,type:o.type||'',lanes:o.lanes||[o.lane!=null?o.lane:LY.indexOf(o.by||o.y)],x:o.x,w:o.w,tin,tout,boss:!!o.boss})}
 return out}

Object.assign(OD,{LY,CAP,GROUND_Y,BAR_TOP,LEG_ON,newGame,mission,praise,spark,floatTxt,mkItem,mkHaz,mkBarrier,mkTrap,spawnObj:spawn,laneMove,doBrush,openQuiz,answer,closeQuiz,endLevel,finish,playing,backToMap,again,next,ahead,hand,guideItems,guideBox,soundTag,sprFit,bar,drawFairy,themeCache,TUTORIALS:{}});
Object.defineProperty(OD,'g',{get:()=>g});
})();
