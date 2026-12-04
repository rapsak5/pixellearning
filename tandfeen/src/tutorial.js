/* ============================================================
   TANDFEEN · tutorial.js (motor, ejes af Fable)
   Øvebanen Badeværelset. Et script i trin oven på motoren:
   intro, move, tand, fare, maaler (fyld måleren og BØRST), quiz, slut.
   Kan ikke tabes: hjerterne fyldes igen. Teksterne står i indhold.js (oeve).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,b,R,rr,measure,T,ic,icon,DARK,YEL,GREEN,RED,MINT,sfx,say,nm,isTouch,LY,CAP,OX,AW}=OD;
const S=n=>OD.S(n);
const STEP=['intro','move','tand','fare','maaler','quiz','slut'];
const O=OD.I.oeve,TXT=OD.TXT;
const TGT={tand:'tand',maaler:'brush',quiz:'quiz'};
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2};
const NEED_T=4;

OD.TUTORIALS.bad=g=>{
 Object.assign(g,{step:0,stepT:0,got:0,adv:0,nextAt:0,queue:[],visited:new Set(),brushDone:false,retries:0,lastLane:1});
 const cur=()=>STEP[g.step],rnd=g.rnd;
 const sayFor=s=>s==='move'?(isTouch?O.move.sayTouch:O.move.sayKey):s==='maaler'&&g.ready?O.boerst.say:(O[s]&&O[s].say)||'';
 const txtFor=s=>s==='move'?(isTouch?O.move.txt:O.move.txtKey):s==='maaler'&&g.ready?O.boerst.txt:(O[s]&&O[s].txt)||'';
 const advance=d=>{if(!g.adv)g.adv=d};
 function setStep(n){g.step=n;g.stepT=0;g.got=0;g.adv=0;g.nextAt=g.dist+30;const s=STEP[n];if(s==='fare')buildHaz();if(s==='slut')sfx.win();say(sayFor(s))}
 function randLane(){let l;do{l=rnd()*3|0}while(l===g.lastLane&&rnd()<.75);g.lastLane=l;return l}
 function otherLane(){const o=[0,1,2].filter(l=>l!==g.lane);return o[rnd()*2|0]}
 const put=(k,name,lane,dx=0)=>g.objs.push(OD.mkItem(k,name,lane,336+dx));
 const spawnHaz=(type,lane,dx=0)=>g.objs.push(OD.mkHaz(type,lane,336+dx));
 function buildHaz(){const d=g.dist+50;g.queue=[
  {at:d,f(){spawnHaz('bakterie',1);put('glimt','glimt',0,4);put('glimt','glimtP',0,20)}},
  {at:d+170,f(){spawnHaz('bolsje',0);put('glimt','glimt',1,2);put('glimt','glimt',1,18)}},
  {at:d+340,f(){spawnHaz('bakterie',2);put('glimt','glimtP',1,4);put('glimt','glimt',1,20)}},
  {at:d+520,f(){spawnHaz('bolsje',1);spawnHaz('bakterie',0,4);put('glimt','glimt',2,6);put('glimt','glimt',2,22)}}]}

 /* billedinstruktion nederst: forstås uden at kunne læse */
 function items(s,ready){const it=[],add=(w,f)=>it.push({w,f});
  const draw2=(sp,sc,al)=>(x,yc)=>{if(al!=null)b.globalAlpha=al;b.drawImage(sp,x,Math.round(yc-sp.height*sc/2),sp.width*sc,sp.height*sc);b.globalAlpha=1};
  const spr=(sp,sc=2)=>add(sp.width*sc,draw2(sp,sc));
  const slot=(sp,done)=>add(sp.width*2,(x,yc)=>{draw2(sp,2,done?1:.4)(x,yc);if(done){const c=icon('check',GREEN,DARK);b.drawImage(c,x+sp.width*2-9,Math.round(yc+sp.height-7))}});
  const no=sp=>add(sp.width*2,(x,yc)=>{draw2(sp,2)(x,yc);const c=icon('cross',RED,DARK);b.drawImage(c,Math.round(x+sp.width-c.width),Math.round(yc-c.height),c.width*2,c.height*2)});
  const arrow=()=>add(12,(x,yc)=>ic('right',x,yc-11,2,'#8fa0d8'));
  if(s==='move'){add(22,(x,yc)=>ic('up',x,yc-11,2,g.visited.has(0)?GREEN:YEL,DARK));add(24,(x,yc)=>OD.hand(x,yc-13+Math.sin(g.t*3)*7));add(22,(x,yc)=>ic('down',x,yc-11,2,g.visited.has(2)?GREEN:YEL,DARK))}
  else if(s==='tand')for(let i=0;i<NEED_T;i++)slot(S('tand'),i<g.got);
  else if(s==='fare'){no(S('bakterie'));no(S('bolsje'));add(18,(x,yc)=>{b.drawImage(S('heart'),x,yc-8,18,16)})}
  else if(s==='maaler'&&!ready){spr(S('boerste'));spr(S('pasta'));arrow();add(CAP*12+4,(x,yc)=>{rr(b,x,yc-8,CAP*12+4,16,6,DARK);for(let i=0;i<CAP;i++)rr(b,x+3+i*12,yc-5,10,10,3,g.meter>i?MINT:'#222c58')});arrow();spr(S('ikonBoerst'),1)}
  else if(s==='maaler'&&ready){add(26,(x,yc)=>OD.hand(x,yc-12+Math.abs(Math.sin(g.t*5))*-6));spr(S('ikonBoerst'),1);arrow();no(S('bakterie'))}
  else if(s==='quiz'){spr(S('quiz'));arrow();spr(S('heart'));add(measure('+1',2),(x,yc)=>T('+1',x,yc-7,{s:2,c:YEL}))}
  return it}
 function drawGuide(s){
  if(s==='intro'||s==='slut'||g.adv||(s==='maaler'&&g.brushDone))return;
  OD.guideBox(items(s,s==='maaler'&&g.ready),txtFor(s),()=>say(sayFor(s)))}

 return{
  STEP,setStep,get name(){return cur()},
  start(){g.step=0;g.stepT=0;say(O.intro.say)},
  speed(){const s=cur();return s==='slut'?120:(g.ready?24:(g.brush>0?26:56))},
  canMove(){const s=cur();return s!=='intro'&&s!=='slut'},
  onLane(n){g.visited.add(n)},
  onTand(){if(cur()==='tand'){g.got++;if(g.got>=NEED_T){OD.praise(TXT.ros[1]);advance(1.2)}}},
  onBrushItem(){},
  onBrush(){g.brushDone=true},
  onBrushEnd(){advance(1.6)},
  onQuizClose(){setStep(STEP.indexOf('slut'))},
  onZero(){g.hearts=3;OD.praise('PRØV IGEN');say(OD.SAY.proevIgen);g.objs.forEach(h=>{if(h.k==='haz')h.fly=true});if(cur()==='fare'&&g.retries<1){buildHaz();g.queue.forEach(q=>q.at+=120)}g.retries++},
  update(dt){g.stepT+=dt;const s=cur();
   if(g.adv>0){g.adv-=dt;if(g.adv<=0){g.adv=0;setStep(g.step+1);return false}}
   else if(s==='intro'){if(g.stepT>3)setStep(1)}
   else if(s==='move'){if(g.visited.has(0)&&g.visited.has(2)){OD.praise(TXT.ros[0]);advance(1.1)}}
   else if(s==='tand'){if(g.dist>=g.nextAt){put('tand','tand',randLane());g.nextAt=g.dist+90}}
   else if(s==='fare'){while(g.queue.length&&g.dist>=g.queue[0].at)g.queue.shift().f();if(!g.queue.length&&!g.objs.some(o=>o.k==='haz')){OD.praise(TXT.ros[2]);advance(1.2)}}
   else if(s==='maaler'){
    if(!g.brushDone&&!g.ready&&g.dist>=g.nextAt){put('brush',rnd()<.5?'boerste':'pasta',randLane());g.nextAt=g.dist+80}
    /* måleren er fuld: bakterier kommer langsomt ind i de andre højder, så der er noget at børste væk */
    if(!g.brushDone&&g.ready&&g.dist>=g.nextAt){const l=otherLane();spawnHaz('bakterie',l);g.nextAt=g.dist+46}
    if(!g.ready&&!g.brushDone&&g.meter>=CAP){g.ready=true;g.nextAt=g.dist;sfx.ok();say(O.boerst.say)}}
   else if(s==='quiz'){if(!g.objs.some(o=>o.k==='quiz')&&g.dist>=g.nextAt){const l=otherLane();g.objs.push({k:'quiz',x:336,y:LY[l],w:16,h:16,ph:0,lane:l});g.nextAt=g.dist+210}}
   else if(s==='slut'){if(g.stepT>.3)g.exitX+=dt*150;if(g.stepT>2){OD.endLevel();return false}}},
  /* tegnes under HUD: pil over det næste, man skal tage, og pile ved feen */
  drawUnder(){const s=cur();
   if(TGT[s]&&!g.adv&&!(s==='maaler'&&(g.ready||g.brushDone))){const o=g.objs.filter(o=>o.k===TGT[s]&&o.x>OX+6&&o.x<AW-8).sort((p,q)=>p.x-q.x)[0];if(o){const cx=o.x*2+o.w,ty=(o.y-(o.h||10)/2)*2-28-Math.abs(Math.sin(g.t*5))*6;ic('down',cx-11,ty,2,YEL,DARK)}}
   if(s==='move'&&!g.adv){const cx=OX*2,up=!g.visited.has(0),dn=!g.visited.has(2),bob=Math.abs(Math.sin(g.t*5))*5;if(up)ic('up',cx-18,g.y*2-76-bob,4,YEL,DARK);if(dn)ic('down',cx-18,g.y*2+34+bob,4,YEL,DARK)}},
  /* tegnes over HUD: trinprikker, billedinstruktion og intro */
  drawOver(){const s=cur();
   for(let i=1;i<=5;i++)rr(b,286+i*10,31,7,4,2,i<g.step?YEL:i===g.step?'#fff':'rgba(255,255,255,.3)');
   drawGuide(s);
   if(s==='intro'){const al=Math.min(1,g.stepT*3)*Math.min(1,(3-g.stepT)*3);b.globalAlpha=Math.max(0,al);R(b,0,104,W,116,'rgba(14,20,46,.8)');T(TXT.oevebanen,W/2,118,{s:2,a:'c',c:YEL});T(g.L.name,W/2,144,Object.assign({s:measure(g.L.name,5,2)>W-40?4:5,a:'c'},TITLE_W));T('KLAR'+(nm()?', '+nm():'')+'?',W/2,194,{s:2,a:'c'});b.globalAlpha=1}}
 }};
})();
