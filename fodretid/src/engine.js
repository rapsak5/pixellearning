/* ============================================================
   FODRETID I ZOO · engine.js (motoren)
   Baneafvikleren. Kører alle baner ud fra data i levels.js, indhold
   i indhold.js og temaer i worlds/. Øvebanens script ligger i
   tutorial.js og bruger de samme ting, HUD og tegning.

   REGLER
     Trillebøren har plads til én slags foder. En kasse erstatter det gamle.
     Rigtigt foder til dyret: dyret spiser, point, trillebøren tømmes.
     Forkert foder: "Nej tak", ingen straf, man beholder foderet. Tom trillebør: intet sker.
     Farer koster et hjerte. Nul hjerter: PRØV IGEN fra sidste checkpoint. Aldrig game over.
     Tap ringer med klokken: fugle foran flytter sig, og gæster går til side (+20 point hver). Kort pause før næste ring.
     Krat står fast og skal køres uden om.
     Poter fylder potemåleren. Ti poter giver et ekstra hjerte (højst fem) og 100 point.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,H,AW,AH,a,b,R,rr,mod,clamp,rng,draw,DARK,YEL,GOLD,GREEN,RED,T,P,frame,icon,ic,Z,btn,measure,wrap,st,save,sfx,say,sayIdle,voiceOK,nm,go,blit,OX,SPAWN_X,K}=OD;
const S=n=>OD.S(n,g&&g.T);
const LY=[78,110,142],PATH_Y=46,KX=OX-30,BELL_CD=1.3,BELL_R=190,FOOD_IN=[0,22];
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2};
const TX=()=>OD.TXT;
let g=null;

/* ---------- temaer: statiske dele tegnes én gang ---------- */
function themeCache(Th){if(Th._c)return Th._c;const c={};
 c.bg=draw(AW,AH,x=>{if(Th.bg)Th.bg(x);else K.grad(x,0,60,['#bfe3f2','#e8f6e0'])});
 c.layers=(Th.layers||[]).map(l=>l.make?{c:draw(l.w||AW,l.h||AH,l.make),speed:l.speed||.5,y:l.y||0,w:l.w||AW}:{draw:l.draw,speed:l.speed||.5});
 const gr=Th.ground||OD.pladsTema(0,1).ground;c.ground=draw(AW,AH-PATH_Y,gr.make);
 return Th._c=c}

/* ---------- start af en bane ---------- */
function newGame(li){const L=OD.LEVELS[li],Th=OD.THEMES[L.theme||L.id]||OD.pladsTema(L.w,L.n),W0=OD.VERDENER[L.w];
 OD.baneLister(L);
 g={li,L,B:OD.BANER[L.id]||{},T:Th,col:Th.col||W0.col,t:0,dist:0,spd:L.speed[0],lane:1,y:LY[1],hearts:3,blink:0,inv:0,
  carry:null,carryT:9,fed:0,poter:0,poteM:0,poteT:0,tips:[],tipT:0,tip:null,score:0,objs:[],parts:[],floats:[],bellCd:0,ringT:0,walk:0,
  quiz:null,result:null,retry:null,toast:'',toastT:0,lost:0,exitX:0,shake:0,
  rnd:rng((L.seed||1)*101+7),phase:'intro',phaseT:0,guideT:0,progress:0,easyN:0,ai:0,
  tot:{dyr:0,pote:0},fedIds:{},seen:{},saidFugl:false};
 themeCache(Th);
 if(L.script){g.tut=OD.TUTORIALS[L.script](g);g.tut.start()}
 else{g.built=OD.buildLevel(L);g.spawns=g.built.spawns;g.si=0;g.endX=g.built.endX;Object.assign(g.tot,g.built.tot);
  g.cp=snap(0,0);g.cpI=0;
  say(TX().say.klar+' '+(g.B.say||''))}
 if(OD.onBaneStart)OD.onBaneStart(g);   /* krog til den fælles topscorerliste (scores.js). Tom uden server */
 return g}
function snap(x,dist){return{x,dist,fed:g.fed,poter:g.poter,poteM:g.poteM,score:g.score,carry:g.carry,fedIds:Object.assign({},g.fedIds),ai:g.ai,tries:0}}

/* ---------- mission: dyr fodret ---------- */
function mission(){const tot=Math.max(1,g.tot.dyr),goal=Math.max(1,Math.ceil(OD.MAAL*tot));
 return{count:g.fed,tot,goal,p:clamp(g.fed/goal,0,1),ok:g.fed>=goal}}
/* det næste dyr, der skal have mad: {a, f} eller null. Kendes, før dyret er på skærmen */
function nextAnimal(){if(g.tut)return g.tut.next();const A=g.built.animals;while(g.ai<A.length&&(A[g.ai].done||g.dist>A[g.ai].x+70))g.ai++;return A[g.ai]||null}

/* ---------- ting i banen ---------- */
const praise=s=>{g.toast=s;g.toastT=1.5};
function spark(x,y,c,n=6){for(let i=0;i<n;i++){const an=Math.random()*6.28,v=20+Math.random()*40;g.parts.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,life:.4+Math.random()*.3,c})}}
function floatTxt(x,y,s,c){g.floats.push({x,y,s,c:c||YEL,t:0})}
function mkFood(f,lane,x){const s=S('kasse');return{k:'food',f,x,y:LY[lane],w:s.width,h:s.height,lane}}
function mkAnimal(an,f,lane,x,src){const D=OD.DYR[an],s=S('a_'+an);const M=D.mad.find(m=>m.f===f)||D.mad[0];
 return{k:'animal',a:an,f:M.f,D,M,x,y:LY[lane],w:Math.max(24,s.width),h:s.height,lane,state:'vent',sT:0,src}}
function mkHaz(type,lane,x,vx,from){const d=OD.HAZ[type]||{},spr=d.vars?d.vars[g.rnd()*d.vars.length|0]:(d.spr||type),s=S(spr);
 return{k:'haz',type,d,spr,side:!!d.side,x,y:LY[from==null?lane:from],lane,w:s.width,h:s.height,ph:g.rnd()*6,vx:vx||0,bird:!!d.bird,bob:d.move==='bob',flat:!!d.flat,from:from==null?null:from,up:0}}
function mkPote(lane,x){return{k:'pote',x,y:LY[lane],w:9,h:9,lane,ph:x*.1}}
function mkQuiz(lane,x,qid){return{k:'quiz',x,y:LY[lane],w:16,h:16,lane,qid}}
function spawn(s){const x=SPAWN_X-(g.dist-s.at);let o=null;
 if(s.k==='food')o=mkFood(s.f,s.lane,x);
 else if(s.k==='animal'){if(s.done)return;o=mkAnimal(s.a,s.f,s.lane,x,s)}
 else if(s.k==='haz'){if(g.cp.tries>=4||(g.cp.tries>=2&&(g.easyN++%2)))return;   /* hjælp: efter to forsøg samme sted udgår hver anden fare, efter fire udgår alle til næste checkpoint */
  o=mkHaz(s.type,s.lane,x,s.vx,s.from);
  if(o.side)tipOnce('gaest');else if(o.bird){if(!g.saidFugl){g.saidFugl=true;g.fuglT=6;say(TX().say.fugl)}}else if(o.type==='krat')tipOnce('krat')}
 else if(s.k==='pote'){o=mkPote(s.lane,x);tipOnce('poter')}
 else if(s.k==='quiz'){if(g.quizDone)return;o=mkQuiz(s.lane,x,s.qid)}
 else if(s.k==='cp')o={k:'cp',x,wx:s.x,w:14,h:26};
 if(o)g.objs.push(o)}

/* v1.2: korte billedinstruktioner første gang, noget nyt dukker op i en bane (gæster, krat, poter). Én ad gangen */
const TIPS={gaest:()=>['gaest0','>','klokkeIkon'],krat:()=>['!'+((g.T.sprites&&g.T.sprites.krat)||'krat'),'heart'],poter:()=>['pote','pote','pote','>','heart']};
function tipOnce(k){if(g.tut||g.seen['tip_'+k])return;g.seen['tip_'+k]=true;g.tips.push(k)}
function runTips(dt){if(g.tipT>0){g.tipT-=dt;if(g.tipT<=0)g.tip=null;return}if(g.guideT>0||g.fuglT>0||!g.tips.length)return;g.tip=g.tips.shift();g.tipT=5.5;say(TX().say[g.tip])}
/* man tager én kasse pr. række: de andre kasser i samme række lukker, så et hurtigt swipe bagefter ikke bytter foderet */
function pickFood(o){if(o.taken)return;o.taken=true;o.takenT=0;for(const q of g.objs)if(q.k==='food'&&q!==o&&Math.abs(q.x-o.x)<8){q.taken=true;q.takenT=9;q.lukket=true}const was=g.carry;g.carry=o.f;g.carryT=0;sfx.pick();spark(OX+12,g.y-16,'#fff0a0',6);
 const F=OD.FODER[o.f];if(F&&was!==o.f)sayIdle(F.say);if(g.tut)g.tut.onPick(o)}
function feed(o){o.state='glad';o.sT=0;g.fed++;g.score+=100;g.fedIds[o.a]=(g.fedIds[o.a]|0)+1;g.carry=null;g.carryT=0;if(o.src)o.src.done=true;
 floatTxt(o.x+o.w/2-8,o.y-o.h-10,'+100');spark(o.x+o.w/2,o.y-o.h/2,'#ffd0e0',12);sfx.eat();praise(TX().vis.toast.mums);say(o.M.sayTak);if(g.tut)g.tut.onFeed(o)}
function nejTak(o){if(o.state!=='vent'||o.nejSaid)return;o.state='nej';o.sT=0;o.nejSaid=true;sfx.nej();praise(TX().vis.toast.nej);say(o.M.sayNej);if(g.tut)g.tut.onNej(o)}
function hurt(o){if(g.inv>0)return;g.hearts--;g.lost++;g.inv=1.8;g.blink=1.8;g.shake=.25;sfx.hit();spark(OX+12,g.y-6,o&&o.flat?'#a8d8f8':'#ffffff',8);
 if(g.hearts<=0){if(g.tut)g.tut.onZero();else{g.retry={t:0};praise(TX().vis.toast.proev);say(TX().say.proevIgen);clearHaz()}}}
function clearHaz(){for(const h of g.objs)if(h.k==='haz'){if(h.flat)h.dead=true;else h.fly=true}}
/* ingen hård game over: hjerterne fyldes, og man starter fra sidste checkpoint */
function restore(){const c=g.cp;c.tries++;g.retry=null;g.hearts=3;g.objs=[];g.dist=c.dist;g.si=0;g.easyN=0;
 g.fed=c.fed;g.poter=c.poter;g.poteM=c.poteM|0;g.score=c.score;g.carry=c.carry;g.fedIds=Object.assign({},c.fedIds);g.inv=1.5;g.blink=1.5;g.ai=c.ai;
 for(const s of g.spawns)if(s.x>c.x){s.done=false;s.got=false}}

function laneMove(d){if(!playing()||g.phase==='out'||g.retry)return;if(g.tut&&!g.tut.canMove())return;const n=clamp(g.lane+d,0,2);if(n!==g.lane){g.lane=n;if(g.tut)g.tut.onLane(n);sfx.move()}}
/* klokken: fugle foran flytter sig. Virker altid, men holder en kort pause bagefter */
function ring(){if(!playing()||g.retry||g.phase==='out'||g.bellCd>0)return false;if(g.tut&&!g.tut.canRing())return false;g.bellCd=BELL_CD;g.ringT=.7;sfx.bell();let n=0;
 for(const o of g.objs)if(o.k==='haz'&&o.bird&&!o.fly&&o.x+o.w>OX-10&&o.x<OX+BELL_R){o.fly=true;n++;if(!g.tut){g.score+=20;floatTxt(o.x+o.w/2-6,o.y-o.h-6,'+20',GOLD)}}
 if(n)sfx.flap();if(g.tut)g.tut.onRing(n);return true}
function openQuiz(){if(!g.B.quiz)return;g.quiz={pick:-1,done:false,t:0};g.quizDone=true;sfx.ui();say(g.B.quiz.say)}
function answer(i){const q=g.quiz,Q=g.B.quiz;if(!q||q.done||i<0||i>=Q.a.length)return;q.pick=i;q.done=true;q.right=i===Q.ok;if(q.right){g.hearts=Math.min(5,g.hearts+1);g.score+=100;sfx.ok();say(Q.sayOk)}else{sfx.nej();say(Q.sayNo)}}
function closeQuiz(){g.quiz=null;if(g.tut)g.tut.onQuizClose()}
/* stjerner: 1 for at gennemføre, 1 for at fodre de fleste dyr, 1 for at miste højst ét hjerte */
function finish(){const m=mission(),crit=[true,m.ok,g.lost<=1],stars=crit.filter(Boolean).length;
 const nye=Object.keys(g.fedIds).filter(id=>!(st.dyr[id]>0));
 g.result={stars,crit,t:0,m,nye};
 st.prog[g.li]=Math.max(st.prog[g.li]|0,stars);st.poter+=g.poter;st.fodret+=g.fed;for(const id in g.fedIds)st.dyr[id]=(st.dyr[id]|0)+g.fedIds[id];save();sfx.win();if(OD.onBaneSlut)OD.onBaneSlut(g);
 const Sy=TX().say;say(Sy.stjerner[stars]+(nye.length?' '+Sy.nytMaerke:'')+(g.B.sayDid?' '+Sy.vidste+' '+g.B.sayDid:''))}
const playing=()=>OD.scr==='play'&&g&&!g.paused&&!g.quiz&&!g.result;
function backToMap(){st.sel=Math.min(8,g?g.li:0);go('map')}
function again(){const li=g.li;go('play',()=>newGame(li))}
function next(){if(g.li>=8){go('end');return}const li=g.li+1;st.sel=li;go('play',()=>newGame(li))}

/* ti poter: et ekstra hjerte (højst fem) og 100 point. Måleren starter forfra */
function poteFuld(){g.poteM=0;g.score+=100;floatTxt(OX-4,g.y-34,'+100',GOLD);spark(OX+12,g.y-16,GOLD,16);sfx.ok();
 if(g.hearts<5){g.hearts++;g.heartT=1.2;praise(TX().vis.toast.hjerte)}else praise(TX().vis.toast.flot);say(TX().say.poteHjerte)}
/* ---------- opdatering ---------- */
function runLevel(dt){g.phaseT+=dt;if(g.guideT>0)g.guideT-=dt;if(g.phase==='run')runTips(dt);
 if(g.phase==='intro'){if(g.phaseT>3){g.phase='run';g.phaseT=0;g.guideT=7;say(TX().say.mission)}}
 if(g.phase==='out'){if(g.phaseT>.3)g.exitX+=dt*110;if(g.phaseT>2.4){finish();return false}return}
 while(g.si<g.spawns.length&&g.dist>=g.spawns[g.si].at){const s=g.spawns[g.si++];if(s.x>g.cp.x)spawn(s)}
 if(g.phase==='run'&&g.si>=g.spawns.length&&g.dist>g.endX){g.phase='out';g.phaseT=0}
 g.progress=g.tot.dyr?g.fed/g.tot.dyr:0}

function update(dt){
 if(!g)return;if(g.paused||g.quiz||g.result){if(g.quiz)g.quiz.t+=dt;if(g.result)g.result.t+=dt;return}
 g.t+=dt;if(g.inv>0)g.inv-=dt;if(g.blink>0)g.blink-=dt;if(g.toastT>0)g.toastT-=dt;if(g.shake>0)g.shake-=dt;if(g.bellCd>0)g.bellCd-=dt;if(g.ringT>0)g.ringT-=dt;if(g.fuglT>0)g.fuglT-=dt;if(g.poteT>0)g.poteT-=dt;if(g.heartT>0)g.heartT-=dt;g.carryT+=dt;
 if(g.retry){g.retry.t+=dt;if(g.retry.t>1.6)restore();return}
 const target=g.tut?g.tut.speed():g.phase==='out'?90:OD.speedAt(g.L,g.dist,g.endX);
 g.spd+=(target-g.spd)*Math.min(1,dt*3);
 const dx=g.spd*dt;g.dist+=dx;g.walk+=dx;
 g.y+=(LY[g.lane]-g.y)*Math.min(1,dt*14);
 if(g.tut){if(g.tut.update(dt)===false)return}else if(runLevel(dt)===false)return;
 const k0=OX-8,k1=OX+20;
 for(const o of g.objs){
  if(o.fly&&o.side){o.x-=dx;o.ft=(o.ft||0)+dt;o.sy=(o.lane===0?-1:o.lane===2?1:(o.ph>3?1:-1))*Math.min(40,o.ft*90);if(o.ft>.6)o.dead=true;continue}   /* gæsten træder til side og forsvinder */
  if(o.fly){o.x+=dt*50;o.up+=dt*110;if(o.up>150)o.dead=true;continue}
  o.x-=dx+(o.vx||0)*dt;
  if(o.x+o.w<-30){o.dead=true;continue}
  if(o.k==='cp'){if(!o.hit&&o.x<OX){o.hit=true;if(!g.tut){g.cp=snap(o.wx,g.dist);g.cpI++}sfx.cp();floatTxt(o.x-4,o.y0||60,'OK',GREEN)}continue}
  if(o.k==='animal'){o.sT+=dt;if(o.state==='nej'&&o.sT>1.3){o.state='vent';o.sT=0}
   if(!g.tut&&!g.seen[o.a]&&o.x<AW-10){g.seen[o.a]=true;if(!g.saySkip)say(o.M.sayVil)}}
  if(o.k==='food'&&o.taken)o.takenT+=dt;
  if(o.k==='haz'&&o.from!=null){const kk=clamp((300-o.x)/70,0,1);o.y=LY[o.from]+(LY[o.lane]-LY[o.from])*kk}
  /* farer har en mindre fangboks og gode ting en større, så små fingre har lidt luft */
  const pd=o.k==='haz'?-3:3;
  /* en kasse tages kun, når trillebørens næse kører ind i den forfra. Så tager man ikke en kasse ved at skifte sti hen over den */
  if(o.k==='food'){if(o.x<=OX+FOOD_IN[1]&&o.x>=OX+FOOD_IN[0]&&Math.abs(g.y-o.y)<10)pickFood(o);continue}
  if(o.x-pd<k1&&o.x+o.w+pd>k0&&Math.abs(g.y-o.y)<10){
   if(o.k==='animal'){if(o.state!=='glad'&&g.carry){if(g.carry===o.f)feed(o);else nejTak(o)}}
   else if(o.k==='haz')hurt(o);
   else if(o.k==='pote'){o.dead=true;g.poter++;g.score+=10;spark(o.x+4,o.y-8,GOLD,5);sfx.pote();g.poteT=.4;if(!g.tut&&++g.poteM>=10)poteFuld()}
   else if(o.k==='quiz'){for(const q of g.objs)if(q.k==='quiz')q.dead=true;spark(o.x+8,o.y-8,YEL,10);openQuiz()}}
 }
 g.objs=g.objs.filter(o=>!o.dead);
 for(const p of g.parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}g.parts=g.parts.filter(p=>p.life>0);
 for(const f of g.floats)f.t+=dt;g.floats=g.floats.filter(f=>f.t<.9);
}

/* ---------- tegning af banen ---------- */
function drawFoodAt(ctx,f,cx,by,sc=1){const s=S('f_'+f);ctx.drawImage(s,Math.round(cx-s.width*sc/2),Math.round(by-s.height*sc),s.width*sc,s.height*sc)}
function drawKeeper(t){if(g.blink>0&&(g.t*12|0)%2)return;
 const f=(g.walk/7|0)%4,s=S('p'+st.passer+'_gaa'+f),x=Math.round(KX+g.exitX),y=Math.round(g.y-s.height);
 a.drawImage(s,x,y);const PA=OD.PA;
 if(g.carry){const pop=g.carryT<.25?Math.round((1-g.carryT/.25)*-5):0;drawFoodAt(a,g.carry,x+PA.kasse[0],y+PA.kasse[1]+pop)}
 const kl=S('klokke'),sw=g.ringT>0?Math.round(Math.sin(g.ringT*40)*2):0;a.drawImage(kl,x+PA.klokke[0]-(kl.width>>1)+sw,y+PA.klokke[1]-(kl.height>>1));
 if(g.ringT>0){const k=1-g.ringT/.7;a.fillStyle='rgba(255,240,160,'+(1-k)+')';for(let an=-1.2;an<1.2;an+=.12){const r=6+k*22;a.fillRect(Math.round(x+PA.klokke[0]+Math.cos(an)*r),Math.round(y+PA.klokke[1]+Math.sin(an)*r),1,1)}}
 if(OD.XMAS){const h=S('xmasHat');a.drawImage(h,x+PA.hoved[0]-(h.width>>1)-1,y+PA.hoved[1]-h.height+3)}}
function drawAnimal(o,t,isNext){const st8=o.state,base='a_'+o.a;let name=st8==='glad'?base+'_glad':st8==='nej'?base+'_nej':base;
 if(st8==='vent'&&(t*1.6|0)%2&&OD.has(base+'_b'))name=base+'_b';if(!OD.has(name))name=base;
 const s=S(name),hg=S('hegn');
 let x=Math.round(o.x+(o.w-s.width)/2),y=Math.round(o.y+1-s.height);
 a.drawImage(hg,Math.round(o.x+o.w/2-hg.width/2),Math.round(o.y-hg.height-2));
 if(st8==='glad')y-=Math.round(Math.abs(Math.sin(o.sT*9))*(o.sT<1.2?3:0));
 if(st8==='nej')x+=Math.round(Math.sin(o.sT*22)*2);
 a.drawImage(s,x,y);
 const A=OD.ANKER[base]||{};
 if(OD.XMAS&&A.hue){const h=S('xmasHatS');a.drawImage(h,x+A.hue[0]-(h.width>>1),y+A.hue[1]-h.height+1)}
 if(st8==='glad'){const ht=S('heart');for(let i=0;i<2;i++){const k=mod(o.sT*.8+i*.5,1);if(o.sT<3)a.drawImage(ht,Math.round(x+s.width/2-4+(i?7:-7)+Math.sin(k*6)*2),Math.round(y-6-k*14))}
  if(o.sT<1.4)drawFoodAt(a,o.f,x+(A.boble?A.boble[0]:4)-2,y+s.height-1-Math.round(Math.abs(Math.sin(o.sT*9))*2))}
 else{const bo=S('boble'),ax=A.boble?A.boble[0]:Math.round(s.width*.3),ay=A.boble?A.boble[1]:0;
  let bx=x+ax-3,by=Math.max(17,y+ay-bo.height+(isNext?Math.round(Math.sin(t*5)*1.2):0));
  if(st8==='nej')bx+=Math.round(Math.sin(o.sT*22)*-1);
  a.drawImage(bo,bx,by);drawFoodAt(a,o.f,bx+bo.width/2,by+16)}}
function drawObj(o,t){const x=Math.round(o.x);
 if(o.k==='food'){const s=S('kasse');if(o.lukket)a.globalAlpha=.55;drawFoodAt(a,o.f,x+s.width/2,o.y-s.height+5+(o.taken&&o.takenT<.3?-Math.round(o.takenT*20):0));a.drawImage(s,x,Math.round(o.y-s.height));a.globalAlpha=1;
  if(!o.taken&&g.wantF===o.f&&g.carry!==o.f&&(t*3|0)%2){R(a,x+s.width/2-1,o.y-s.height-18,2,4,YEL);R(a,x+s.width/2-2,o.y-s.height-14,4,1,YEL);R(a,x+s.width/2-1,o.y-s.height-13,2,1,YEL)}}
 else if(o.k==='haz'){const d=o.d,base=o.spr||d.spr||o.type;let name=base;
  if(o.fly)name=OD.has(base+'_flyv')?base+'_flyv':base+'_b';else if(!o.flat&&(t*6+o.ph|0)%2)name=base+'_b';if(!OD.has(name))name=base;
  if(o.side&&o.fly)name=base;
  const s=S(name);let y=o.y-s.height;if(o.bob)y+=-9+Math.round(Math.sin(t*3+o.ph)*2);if(o.fly&&!o.side)y-=o.up;if(o.flat)y+=2;if(o.sy)y+=o.sy;
  if(o.side&&o.fly)a.globalAlpha=Math.max(0,1-o.ft/.6);
  a.drawImage(s,x,Math.round(y));
  if(OD.XMAS&&o.side){const A=OD.ANKER[base]||{},h=S('xmasHatS');if(A.hue)a.drawImage(h,x+A.hue[0]-(h.width>>1),Math.round(y)+A.hue[1]-h.height+1)}
  a.globalAlpha=1}
 else if(o.k==='pote'){const s=S('pote');a.drawImage(s,x,Math.round(o.y-s.height-5+Math.sin(t*3+o.ph)*1.5))}
 else if(o.k==='quiz'){const s=S('quiz');a.drawImage(s,x,Math.round(o.y-s.height-4+Math.sin(t*3)*2))}
 else if(o.k==='cp'){const s=S(o.hit?'skilt_ok':'skilt');a.drawImage(s,x,PATH_Y+4-s.height+14)}}
function drawWorld(t){const Th=g.T,C=themeCache(Th);
 a.drawImage(C.bg,0,0);
 for(const l of C.layers){const off=g.dist*l.speed;if(l.draw){l.draw(a,off,g,t);continue}const x0=-Math.round(mod(off,l.w));for(let x=x0;x<AW;x+=l.w)a.drawImage(l.c,x,l.y)}
 {const gx=-Math.round(mod(g.dist,AW));a.drawImage(C.ground,gx,PATH_Y);a.drawImage(C.ground,gx+AW,PATH_Y)}
 if(Th.back)Th.back(a,g,t);
 const nx=nextAnimal();g.wantF=nx?nx.f:null;
 const kl=Math.round((g.y-LY[0])/32);
 for(const o of g.objs)if(o.k==='cp')drawObj(o,t);
 for(let l=0;l<3;l++){
  for(const o of g.objs)if(o.lane===l&&o.k!=='animal'&&o.k!=='cp'&&!(o.k==='haz'&&!o.flat))drawObj(o,t);
  if(kl===l)drawKeeper(t);
  for(const o of g.objs)if(o.lane===l&&o.k==='animal')drawAnimal(o,t,nx&&(o.src?o.src===nx:(o.a===nx.a&&o.state==='vent')));
  for(const o of g.objs)if(o.lane===l&&o.k==='haz'&&!o.flat)drawObj(o,t)}
 for(const p of g.parts)R(a,p.x,p.y,1+(p.life>.3?1:0),1,p.c);
 if(Th.front)Th.front(a,g,t);
 if(OD.XMAS&&Th.sne!==false)OD.drawSnow(a,g.t,AH);
}

/* ---------- UI oven på banen ---------- */
function sprFit(s,x,y,box,max=2){const sc=Math.max(1,Math.min(max,Math.floor(box/Math.max(s.width,s.height))));b.drawImage(s,Math.round(x+(box-s.width*sc)/2),Math.round(y+(box-s.height*sc)/2),s.width*sc,s.height*sc)}
function bar(x,y,w,h,p,col){rr(b,x,y,w,h,h>>1,DARK);rr(b,x+2,y+2,w-4,h-4,(h-4)>>1,'#222c58');const mw=Math.round((w-4)*clamp(p,0,1));if(mw>0)rr(b,x+2,y+2,mw,h-4,(h-4)>>1,col)}
function hand(x,y,sc=2){const s=S('hand');b.drawImage(s,Math.round(x),Math.round(y),s.width*sc,s.height*sc)}
/* ordrekortet øverst: hvad der er i trillebøren, og hvad det næste dyr vil have */
function drawOrder(){const nx=nextAnimal(),ok=nx&&g.carry===nx.f,x0=206,w=228;
 rr(b,x0,5,w,34,11,'#070a1e');frame(x0,3,w,34,ok?'#1e7a36':'#2c3352',ok?'#235c3c':'rgba(24,32,70,.94)',11);
 sprFit(S('trillebor'),x0+5,5,32);
 rr(b,x0+40,7,38,26,7,g.carry?'#f6f0dc':'#1a2248');
 if(g.carry){const pop=g.carryT<.3?1+Math.round((1-g.carryT/.3)*2):0;const s=S('f_'+g.carry);b.drawImage(s,Math.round(x0+59-s.width)-pop,Math.round(20-s.height)-pop,s.width*2+pop*2,s.height*2+pop*2)}
 else{for(let i=0;i<4;i++)R(b,x0+47+i*7,19,4,2,'#3e4a80')}
 if(ok)ic('check',x0+91,11,2,GREEN,DARK);else ic('right',x0+96,9,2,nx?'#8fa0d8':'#3e4a80');
 if(nx){sprFit(S('i_'+nx.a),x0+118,7,26);rr(b,x0+146,22,4,4,2,'#ffffff');rr(b,x0+152,16,6,6,3,'#ffffff');rr(b,x0+160,7,38,26,9,'#ffffff');const s=S('f_'+nx.f);b.drawImage(s,Math.round(x0+179-s.width),Math.round(20-s.height),s.width*2,s.height*2);
  if(voiceOK()){ic('sound',x0+w-28,10,1,'#c8d2f0');Z(x0,0,w,42,()=>{const D=OD.DYR[nx.a],M=D&&D.mad.find(m=>m.f===nx.f);if(M)say(M.sayVil)})}}
 else b.drawImage(S('star'),x0+150,9,22,22)}
function drawHUD(){const L=g.L,W0=OD.VERDENER[L.w];
 for(let i=0;i<Math.max(3,g.hearts);i++){const pop=g.heartT>0&&i===g.hearts-1?Math.round(Math.sin(g.heartT*12)*3+3):0;b.drawImage(i<g.hearts?S('heart'):S('heartOff'),12+i*24-pop,9-pop,18+pop*2,16+pop*2)}
 drawOrder();
 T(String(g.score).padStart(5,'0'),W-42,10,{s:2,a:'r',o:DARK});
 frame(W-34,6,28,24,DARK,'#2c3a6c',8);R(b,W-25,12,3,12,'#fff');R(b,W-18,12,3,12,'#fff');Z(W-46,0,46,40,()=>{g.paused=true;sfx.ui()});
 /* dyr fodret: ikon, måler og tal */
 const m=mission();P(6,32,138,22,'rgba(18,26,56,.8)',8);sprFit(S('skaal'),9,34,18);bar(32,36,62,14,m.count/m.tot,m.ok?GREEN:g.col);T(m.count+'/'+m.tot,100,39,{c:m.ok?GREEN:'#fff'});
 if(g.tut)return;
 /* potemåleren: ti prikker, og et hjerte for enden. Fuld måler giver et ekstra hjerte */
 {const y=57,pu=g.poteT>0?1:0;P(6,y,138,20,'rgba(18,26,56,.8)',8);const ps=S('pote');b.drawImage(ps,10-pu,y+2-pu,ps.width*2+pu*2,ps.height*2+pu*2);
  for(let i=0;i<10;i++)rr(b,32+i*8,y+7,6,6,2,i<g.poteM?GOLD:'#3e4a80');b.drawImage(S(g.hearts<5?'heart':'star'),114,y+3,18,g.hearts<5?16:18)}
 /* hvor langt man er, med checkpoints */
 const bx=450,bw=96;rr(b,bx-14,29,bw+18,13,6,'rgba(18,26,56,.8)');rr(b,bx,34,bw,4,2,'rgba(255,255,255,.3)');const pr=clamp(g.dist/g.endX,0,1);rr(b,bx,34,Math.max(2,Math.round(bw*pr)),4,2,YEL);
 for(const cx of g.built.cps)R(b,bx+Math.round(bw*cx/g.endX),33,2,6,'#fff');
 rr(b,bx-12,31,9,9,3,W0.col);T(String(L.n),bx-10,33,{c:DARK})}
/* klokkeknappen nederst til højre. Hele skærmen virker også som klokke */
function drawBell(t){const bx=552,by=276,rdy=g.bellCd<=0,near=rdy&&g.objs.some(o=>o.k==='haz'&&o.bird&&!o.fly&&o.x>OX&&o.x<OX+BELL_R);
 const pu=near&&(t*5|0)%2?2:0;rr(b,bx,by+4,76,72,24,'#070a1e');frame(bx,by-pu,76,72,rdy?OD.BTN.edge:'#2c3352',rdy?(pu?'#ffe07a':OD.BTN.fill):'#3e4770',24);
 const s=S('klokkeIkon'),sw=g.ringT>0?Math.round(Math.sin(g.ringT*40)*3):0;b.globalAlpha=rdy?1:.45;b.drawImage(s,Math.round(bx+38-s.width*1.5)+sw,Math.round(by-pu+36-s.height*1.5),s.width*3,s.height*3);b.globalAlpha=1;
 if(!rdy){const k=g.bellCd/BELL_CD;rr(b,bx+10,by+60,56,6,3,DARK);rr(b,bx+11,by+61,Math.max(2,Math.round(54*(1-k))),4,2,YEL)}
 if(near)hand(bx+44,by+50+Math.abs(Math.sin(t*5))*-8,3);
 Z(bx-10,by-10,96,94,ring)}
/* billedinstruktion: tokens er spritenavne, '>' er en pil og '!navn' får et kryds */
function guideRow(tokens,cx,yc){const GAP=12,it=tokens.map(tk=>{if(tk==='>')return{w:12,f:(x)=>ic('right',x,yc-11,2,'#8fa0d8')};const no=tk[0]==='!',s=S(no?tk.slice(1):tk),sc=s.height>18||s.width>30?1:2;
  return{w:s.width*sc,f:(x)=>{b.drawImage(s,x,Math.round(yc-s.height*sc/2),s.width*sc,s.height*sc);if(no){const c=icon('cross',RED,DARK);b.drawImage(c,Math.round(x+s.width*sc/2-c.width),Math.round(yc-c.height),c.width*2,c.height*2)}}}});
 const iw=it.reduce((q,i)=>q+i.w,0)+GAP*(it.length-1);let x=cx-iw/2;for(const i of it){i.f(Math.round(x));x+=i.w+GAP}return iw}
function guideBox(tokens,txt,sayTxt){const GAP=12;let iw=-GAP;for(const tk of tokens){if(tk==='>')iw+=12+GAP;else{const s=S(tk[0]==='!'?tk.slice(1):tk);iw+=s.width*(s.height>18||s.width>30?1:2)+GAP}}
 const tw=measure(txt||''),pw=Math.max(iw,tw)+40,px=Math.round((W-pw)/2),py=286;P(px,py,pw,56,'rgba(18,26,56,.92)',14);guideRow(tokens,W/2,py+21);T(txt||'',W/2,py+42,{a:'c',c:'#e4eaff'});
 if(voiceOK()&&sayTxt){const bx=px-50;rr(b,bx,py+11,44,34,11,'rgba(18,26,56,.92)');ic('sound',bx+8,py+16,2,'#fff');Z(bx-4,py+4,52,48,()=>say(sayTxt))}}
function drawGuide(){if(g.phase!=='run')return;
 if(g.guideT>0){b.globalAlpha=clamp(Math.min(g.guideT*2,(7-g.guideT)*3),0,1);const d=g.L._dyr[0];guideBox(['f_'+d.f,'>','i_'+d.a,'heart'],TX().vis.mission,TX().say.mission);b.globalAlpha=1}
 else if(g.fuglT>0){b.globalAlpha=clamp(Math.min(g.fuglT*2,(6-g.fuglT)*3),0,1);const hz=Object.values(g.L.haz||{}).find(n=>{const d=OD.HAZ[n]||{};return d.bird&&!d.side})||'and';guideBox([hz,'>','klokkeIkon'],TX().vis.fugl,TX().say.fugl);b.globalAlpha=1}
 else if(g.tip){b.globalAlpha=clamp(Math.min(g.tipT*2,(5.5-g.tipT)*3),0,1);guideBox(TIPS[g.tip](),TX().vis[g.tip],TX().say[g.tip]);b.globalAlpha=1}}
function drawUI(t){const L=g.L;
 /* de tre stier */
 LY.forEach((ly,i)=>{const c=i===g.lane?YEL:'rgba(255,255,255,.85)';for(let k=0;k<6;k++)R(b,4+k,ly*2-22+k,1,12-k*2,c)});
 /* advarsler: farer på vej ind fra højre */
 if((g.t*6|0)%2)for(const o of g.objs){if(o.k!=='haz'||o.fly)continue;if(o.x>322){rr(b,610,LY[o.lane]*2-29,24,26,7,'#e8283c');T('!',621,LY[o.lane]*2-23,{s:2,c:'#fff'})}}
 for(const f of g.floats)T(f.s,f.x*2,f.y*2-f.t*26,{c:f.c,o:DARK,s:1});
 if(g.tut)g.tut.drawUnder(t);
 drawHUD();
 if(!g.result&&!g.quiz)drawBell(t);
 if(g.tut)g.tut.drawOver(t);else drawGuide();
 if(!g.tut&&g.phase==='intro'){const al=Math.min(1,g.phaseT*3)*Math.min(1,(3-g.phaseT)*3);b.globalAlpha=Math.max(0,al);R(b,0,104,W,116,'rgba(14,20,46,.8)');
  const W0=OD.VERDENER[L.w],nv=g.B.navn||'';T(W0.navn,W/2,118,{s:2,a:'c',c:W0.col});const big=measure(nv,5,2)>W-40?4:5;T(nv,W/2,144,Object.assign({s:big,a:'c'},TITLE_W));
  for(let i=0;i<3;i++)rr(b,W/2-30+i*24,196,14,14,5,i<L.n?W0.col:'#3e4770');b.globalAlpha=1}
 if(g.retry){R(b,0,0,W,H,'rgba(6,10,28,'+(.45*Math.min(1,g.retry.t*4))+')');for(let i=0;i<3;i++)b.drawImage(S('heart'),W/2-48+i*36,170,27,24)}
 if(g.toastT>0){const yy=128-Math.round(Math.min(1,(1.5-g.toastT)*6)*8);T(g.toast,W/2,yy,{s:3,a:'c',c:YEL,o:DARK,ow:2,sh:2})}
 if(g.quiz)drawQuiz(t);
 if(g.result)drawResult();
 if(g.paused){Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');frame(170,88,300,176,YEL,'#141c40',16);T('PAUSE',W/2,104,{s:3,a:'c'});
  [['play','FORTSÆT',()=>{g.paused=false},true],['map','KORTET',backToMap,false],[st.mute?'mute':'sound',st.mute?'LYD FRA':'LYD TIL',OD.toggleMute,false]].forEach(([n,l,f,on],i)=>{const x=192+i*88;btn(x,144,76,70,{icon:n,isc:3,on,fn:f});T(l,x+38,228,{a:'c',c:'#c8d2f0'})})}
}
/* quiz med 2 eller 3 billedsvar */
function quizX(n,i){return(n===2?186:116)+i*140}
function drawQuiz(t){const q=g.quiz,Q=g.B.quiz,n=Q.a.length;Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');
 frame(78,18,484,326,YEL,'#141c40',16);b.drawImage(S('quiz'),96,30,32,32);T('QUIZKASSE',140,34,{s:2,c:YEL});b.drawImage(S('heart'),140,52,14,12);T('+1',160,55,{c:'#c8d2f0'});
 if(voiceOK()){rr(b,500,30,44,34,11,'#2c3a6c');ic('sound',508,35,2,'#fff');Z(494,24,56,46,()=>say(q.done?(q.right?Q.sayOk:Q.sayNo):Q.say))}
 T(Q.q,W/2,80,{s:measure(Q.q,2)>460?1:2,a:'c'});
 Q.a.forEach((an,i)=>{const x=quizX(n,i),y=102,w=128,h=128;let bc='#3a4470',fc='#232c58',tc='#fff';
  if(q.done){if(i===Q.ok){bc='#1e7a36';fc='#2e9a4a'}else if(i===q.pick){bc='#8a1a28';fc='#b83848'}else{tc='#7a86b0'}}
  rr(b,x,y+4,w,h,14,'#070a1e');frame(x,y,w,h,bc,fc,14);
  const s=S(an.s),sc=Math.max(1,Math.min(4,Math.floor(108/s.width),Math.floor(72/s.height))),bob=!q.done?Math.round(Math.sin(t*3+i)*2):0;b.globalAlpha=q.done&&i!==Q.ok&&i!==q.pick?.45:1;b.drawImage(s,Math.round(x+w/2-s.width*sc/2),Math.round(y+50-s.height*sc/2)+bob,s.width*sc,s.height*sc);b.globalAlpha=1;
  T(an.n,x+w/2,y+108,{a:'c',c:tc});
  if(q.done&&(i===Q.ok||i===q.pick)){rr(b,x+w-42,y+8,34,30,10,DARK);ic(i===Q.ok?'check':'cross',x+w-(i===Q.ok?36:34),y+13,2,i===Q.ok?GREEN:RED)}
  if(!q.done)Z(x-4,y-4,w+8,h+10,()=>answer(i))});
 if(!q.done){hand(W/2-12,262+Math.abs(Math.sin(t*4))*-6)}
 else{if(q.right){b.drawImage(S('heart'),W/2-56,244,28,24);T('+1  RIGTIGT!',W/2-20,250,{s:2,c:GREEN})}else{ic('cross',W/2-80,246,2,RED);T('IKKE HELT',W/2-52,250,{s:2,c:'#ff8a98'})}
  wrap(Q.fact,74).slice(0,2).forEach((l,i,ar)=>T(l,W/2,(ar.length>1?270:276)+i*12,{a:'c',c:'#e4eaff'}));btn(250,296,140,34,{icon:'play',label:'VIDERE',fn:closeQuiz})}}
function drawResult(){const r=g.result;Z(0,0,W,H,()=>{});R(b,0,0,W,H,'rgba(6,10,28,.6)');
 frame(96,20,448,324,YEL,'#141c40',16);T('BANE KLARET!',W/2,36,{s:4,a:'c',c:GOLD,o:'#2a2408',ow:2,sh:2,b:1});
 /* tre stjerner: gennemført, dyr fodret og hjerter. Ikonet under viser, hvad stjernen er for */
 for(let i=0;i<3;i++){const on=r.crit[i]&&r.t>.3+i*.35,x=W/2-78+i*56;b.drawImage(on?S('star'):S('starOff'),x,78+(on?-Math.round(Math.max(0,.2-(r.t-.3-i*.35))*30):0),44,44);
  b.globalAlpha=r.crit[i]?1:.35;if(i===0)ic('flag',x+15,126,1,'#fff',DARK);else if(i===1)sprFit(S('skaal'),x+12,124,16,1);else b.drawImage(S('heart'),x+15,127);b.globalAlpha=1}
 const rows=[[S('skaal'),'DYR FODRET',g.fed+'/'+g.tot.dyr],[S('pote'),'POTER',g.tot.pote?g.poter+'/'+g.tot.pote:g.poter],[null,'POINT',g.score]];
 rows.forEach(([s,l,v],i)=>{const y=148+i*22;if(s)b.drawImage(s,150,y-2+Math.round((14-s.height*1.5)/2),Math.round(s.width*1.5),Math.round(s.height*1.5));T(l,176,y,{s:2,c:'#c8d2f0'});T(v,490,y,{s:2,a:'r',c:i===2?YEL:'#fff'})});
 if(r.nye.length){const tw=measure('NYT I DYREBOGEN'),iw=r.nye.length*28,x0=Math.round((W-tw-iw-10)/2);b.drawImage(S('bogIkon'),x0-30,208,24,24);T('NYT I DYREBOGEN',x0,216,{c:YEL});r.nye.forEach((id,i)=>sprFit(S('i_'+id),x0+tw+10+i*28,208,24))}
 if(g.B.did){T('VIDSTE DU?',W/2,240,{a:'c',c:YEL});wrap(g.B.did,70).slice(0,2).forEach((l,i)=>T(l,W/2,252+i*11,{a:'c',c:'#e4eaff'}));
  if(voiceOK()){rr(b,494,236,40,30,10,'#2c3a6c');ic('sound',500,239,2,'#fff');Z(488,230,52,42,()=>say(TX().say.vidste+' '+g.B.sayDid))}}
 const last=g.li>=8;
 btn(104,282,102,42,{icon:'map',sc:1,on:false,fn:backToMap});btn(214,282,102,42,{icon:'replay',sc:1,on:false,fn:again});
 btn(324,282,102,42,{icon:'play',isc:3,fn:next});btn(434,282,102,42,{spr:S('bogIkon'),sc:1,on:false,fn:()=>go('bog')});
 if(r.t>1.6)hand(378,312+Math.abs(Math.sin(g.t*4+r.t*4))*-6)}

/* ---------- skærmen 'play' ---------- */
OD.screen('play',{
 update,
 draw(t){const shx=g.shake>0?((g.t*40|0)%2?2:-2):0;drawWorld(t);blit(shx,0);drawUI(t)},
 canSwipe:playing,swipe:laneMove,
 tapFree(){ring()},
 key(k,e){if(!g||e.repeat)return;
  if(g.quiz){if(g.quiz.done){if(k==='Enter'||k===' ')closeQuiz()}else if('123'.includes(k))answer(+k-1);return}
  if(g.result){if(k==='Enter'||k===' ')next();return}
  if(k==='Escape'||k==='p'||k==='P'){g.paused=!g.paused;return}
  if(g.paused)return;
  if(k==='ArrowUp'||k==='w'||k==='W'){laneMove(-1);e.preventDefault()}
  else if(k==='ArrowDown'||k==='s'||k==='S'){laneMove(1);e.preventDefault()}
  else if(k===' '||k==='Enter'){ring();e.preventDefault()}}
});

/* "se fremad" til robotten: hvad kommer, på hvilken sti, og hvornår (sekunder) når det trillebøren */
function ahead(){if(!g)return[];const out=[];for(const o of g.objs){if(o.dead||o.fly||o.k==='cp')continue;if(o.k==='food'&&o.taken)continue;if(o.k==='animal'&&o.state==='glad')continue;
 const pd=o.k==='haz'?-3:3,v=Math.max(1,g.spd+(o.vx||0));let tin=((o.x-pd)-(OX+20))/v,tout=((o.x+o.w+pd)-(OX-8))/v;
 if(o.k==='food'){tin=(o.x-(OX+FOOD_IN[1]))/v;tout=(o.x-(OX+FOOD_IN[0]))/v}
 if(tout<0||o.x>AW)continue;
 out.push({k:o.k,type:o.type||'',f:o.f||'',a:o.a||'',bird:!!o.bird,lane:o.lane,x:o.x,w:o.w,tin,tout})}
 return out}

Object.assign(OD,{LY,PATH_Y,KX,BELL_CD,newGame,mission,nextAnimal,praise,spark,floatTxt,mkFood,mkAnimal,mkHaz,mkPote,mkQuiz,laneMove,ring,openQuiz,answer,closeQuiz,finish,playing,backToMap,again,next,ahead,hand,guideRow,guideBox,sprFit,drawFoodAt,themeCache,quizX,clearHaz,TUTORIALS:{}});
Object.defineProperty(OD,'g',{get:()=>g});
})();
