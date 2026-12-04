/* ============================================================
   FODRETID I ZOO · tutorial.js (motoren)
   Øvebanen (bane 1). Et script i trin oven på motoren:
   intro, move, hent, fodr, valg, fare, klokke, quiz, slut.
   Bruger banens to første dyr (levels.js): dyr 1 i hent og fodr, dyr 2 i valg.
   Teksterne står i indhold.js (OD.TXT.vis.tut og OD.TXT.say.tut).
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const {W,b,R,rr,measure,T,P,ic,Z,DARK,YEL,GREEN,sfx,say,voiceOK,isTouch,LY,OX,AW}=OD;
const STEP=['intro','move','hent','fodr','valg','fare','klokke','quiz','slut'];
const TITLE_W={c:'#ffffff',o:'#151a3c',ow:3,sh:3,b:2};
const FART=60;

OD.TUTORIALS.oeve=g=>{
 const L=g.L,d0=L._dyr[0],d1=L._dyr[1]||L._dyr[0],hz=L.haz||{},PYT=hz.x||'pyt',FUGL=hz.y||'and';
 const V=()=>OD.TXT.vis.tut,SY=()=>OD.TXT.say.tut,TO=()=>OD.TXT.vis.toast;
 Object.assign(g,{step:0,stepT:0,adv:0,nextAt:0,queue:[],visited:new Set(),lastLane:1,valgFed:false,rang:false,tryN:0,retries:0,waitT:0});
 g.tot.dyr=2;
 const S=()=>STEP[g.step],rnd=g.rnd;
 const visFor=s=>s==='move'?(isTouch?V().move:V().moveKey):s==='klokke'?(isTouch?V().klokke:V().klokkeKey):V()[s];
 const sayFor=s=>s==='move'?(isTouch?SY().move:SY().moveKey):s==='klokke'?(isTouch?SY().klokke:SY().klokkeKey):SY()[s];
 const advance=d=>{if(!g.adv)g.adv=d};
 function setStep(n){g.step=n;g.stepT=0;g.adv=0;g.tryN=0;g.waitT=0;g.nextAt=g.dist+30;g.queue=[];const s=STEP[n];
  if(s==='valg')cycle();if(s==='fare')buildHaz();if(s==='slut')sfx.win();say(sayFor(s))}
 /* hjælp til de mindste: efter to forgæves forsøg kommer tingen på den sti, man selv kører på. Så kan ingen sidde fast */
 function otherLane(){if(g.tryN++>=2)return g.lane;const o=[0,1,2].filter(l=>l!==g.lane);return o[rnd()*2|0]}
 const has=(k,fn)=>g.objs.some(o=>o.k===k&&!o.fly&&(!fn||fn(o)));
 /* valg: to kasser at vælge imellem og så dyr 2. Gentages, til dyret har fået det rigtige */
 function cycle(){const let3=g.tryN++>=2,d=g.dist+40,la=let3?g.lane:rnd()*3|0,lb=(la+1+(rnd()*2|0))%3,lc=let3?la:rnd()*3|0;
  g.queue=[{at:d,f(){g.objs.push(OD.mkFood(d1.f,la,336));g.objs.push(OD.mkFood(d0.f,lb,336))}},{at:d+170,f(){g.objs.push(OD.mkAnimal(d1.a,d1.f,lc,336))}}]}
 /* fare: tre pytter, der ligger på den sti, man kører på */
 function buildHaz(){const d=g.dist+60;g.queue=[0,150,300].map(dx=>({at:d+dx,f(){g.objs.push(OD.mkHaz(PYT,g.lane,336,0,null))}}))}
 const runQueue=()=>{while(g.queue.length&&g.dist>=g.queue[0].at)g.queue.shift().f()};
 const TGT={hent:o=>o.k==='food'&&!o.taken&&o.f===d0.f,fodr:o=>o.k==='animal'&&o.state!=='glad',valg:o=>g.carry===d1.f?(o.k==='animal'&&o.state!=='glad'):(o.k==='food'&&!o.taken&&o.f===d1.f),quiz:o=>o.k==='quiz'};

 function drawGuide(s){if(s==='intro'||s==='slut'||g.adv)return;const txt=visFor(s),st2=sayFor(s);
  if(s==='move'){const pw=Math.max(110,measure(txt))+40,px=Math.round((W-pw)/2),py=286;P(px,py,pw,56,'rgba(18,26,56,.92)',14);
   ic('up',W/2-46,py+10,2,g.visited.has(0)?GREEN:YEL,DARK);OD.hand(W/2-12,py+8+Math.sin(g.t*3)*7);ic('down',W/2+28,py+10,2,g.visited.has(2)?GREEN:YEL,DARK);T(txt,W/2,py+42,{a:'c',c:'#e4eaff'});
   if(voiceOK()){const bx=px-50;rr(b,bx,py+11,44,34,11,'rgba(18,26,56,.92)');ic('sound',bx+8,py+16,2,'#fff');Z(bx-4,py+4,52,48,()=>say(st2))}return}
  const tok={hent:['kasse','f_'+d0.f,'>','trillebor'],fodr:['f_'+d0.f,'>','i_'+d0.a,'heart'],valg:['i_'+d1.a,'>','f_'+d1.f,'!f_'+d0.f],fare:['!'+PYT,'heart'],klokke:[FUGL,'>','klokkeIkon'],quiz:['quiz','>','heart']}[s];
  OD.guideBox(tok,txt,st2)}

 return{
  STEP,setStep,get name(){return S()},
  start(){setStep(0)},
  next(){const s=S();return s==='hent'||s==='fodr'?d0:s==='valg'&&!g.valgFed?d1:null},
  speed(){const s=S();if(s==='slut')return 90;
   if(s==='klokke'){let nx=999;for(const o of g.objs)if(o.k==='haz'&&o.bird&&!o.fly)nx=Math.min(nx,o.x);if(nx<OX+50)return 0;if(nx<OX+90)return 16}
   return FART},
  canMove(){const s=S();return s!=='intro'&&s!=='slut'},
  canRing(){const s=S();return s!=='intro'&&s!=='slut'},
  onLane(n){g.visited.add(n)},
  onPick(o){if(S()==='hent'&&o.f===d0.f){OD.praise(TO().saadan);advance(1.1)}},
  onFeed(o){if(S()==='fodr')advance(2);else if(S()==='valg'){g.valgFed=true;g.queue=[];advance(2)}},
  onNej(){},
  onRing(n){if(S()==='klokke'&&n>0){g.rang=true;OD.praise(TO().ding);advance(1.6)}},
  onQuizClose(){setStep(8)},
  onZero(){g.hearts=3;OD.praise(TO().proev);say(OD.TXT.say.proevIgen);OD.clearHaz();if(S()==='fare'){if(g.retries<1){buildHaz();g.queue.forEach(q=>q.at+=80)}else g.queue=[];g.retries++}},
  update(dt){g.stepT+=dt;const s=S();g.progress=g.fed/2;
   if(g.adv>0){g.adv-=dt;if(g.adv<=0){g.adv=0;setStep(g.step+1);return false}}
   else if(s==='intro'){if(g.stepT>3)setStep(1)}
   else if(s==='move'){if(g.visited.has(0)&&g.visited.has(2)){OD.praise(TO().flot);advance(1.1)}else if(g.stepT>25)advance(.5)}
   else if(s==='hent'){if(!has('food',o=>!o.taken)&&g.dist>=g.nextAt){g.objs.push(OD.mkFood(d0.f,otherLane(),336));g.nextAt=g.dist+200}}
   else if(s==='fodr'){if(g.carry!==d0.f)g.carry=d0.f;if(!has('animal')&&g.dist>=g.nextAt){g.objs.push(OD.mkAnimal(d0.a,d0.f,otherLane(),336));g.nextAt=g.dist+260}}
   else if(s==='valg'){runQueue();if(!g.valgFed&&!g.queue.length&&!has('animal')&&!has('food',o=>!o.taken))cycle()}
   else if(s==='fare'){runQueue();if(!g.queue.length&&!has('haz')){OD.praise(TO().godt);advance(1.2)}}
   else if(s==='klokke'){if(g.spd<4&&!g.rang){g.waitT+=dt;if(g.waitT>10)OD.ring()}if(!g.rang&&!has('haz',o=>o.bird)&&g.dist>=g.nextAt){for(let l=0;l<3;l++)g.objs.push(OD.mkHaz(FUGL,l,336+(l%2)*6,0,null));g.nextAt=g.dist+120}}
   else if(s==='quiz'){if(!has('quiz')&&g.dist>=g.nextAt){for(let l=0;l<3;l++)g.objs.push(OD.mkQuiz(l,336,1));g.nextAt=g.dist+240}}
   else if(s==='slut'){if(g.stepT>.3)g.exitX+=dt*110;if(g.stepT>2.4){OD.finish();return false}}},
  /* tegnes under HUD: pil over det næste, man skal køre ind i, og pile ved dyrepasseren */
  drawUnder(){const s=S();
   if(TGT[s]&&!g.adv){const o=g.objs.filter(o=>TGT[s](o)&&o.x>OX+6&&o.x<AW-8).sort((p,q)=>p.x-q.x)[0];if(o){const cx=o.x*2+o.w,ty=(o.y-(o.k==='animal'?o.h+24:o.h+16))*2-22-Math.abs(Math.sin(g.t*5))*6;ic('down',cx-9,Math.max(44,ty),2,YEL,DARK)}}
   if(s==='move'&&!g.adv){const cx=OX*2-10,up=!g.visited.has(0),dn=!g.visited.has(2),bob=Math.abs(Math.sin(g.t*5))*5;if(up)ic('up',cx-18,g.y*2-108-bob,4,YEL,DARK);if(dn)ic('down',cx-18,g.y*2+6+bob,4,YEL,DARK)}},
  /* tegnes over HUD: trinprikker, billedinstruktion og intro */
  drawOver(){const s=S();
   rr(b,450,29,100,13,6,'rgba(18,26,56,.8)');for(let i=1;i<=7;i++)rr(b,446+i*12,33,8,5,2,i<g.step?YEL:i===g.step?'#fff':'rgba(255,255,255,.3)');
   drawGuide(s);
   if(s==='intro'){const al=Math.min(1,g.stepT*3)*Math.min(1,(3-g.stepT)*3);b.globalAlpha=Math.max(0,al);R(b,0,104,W,116,'rgba(14,20,46,.8)');T(OD.TXT.vis.oevebane,W/2,118,{s:2,a:'c',c:YEL});T(g.B.navn||'',W/2,144,Object.assign({s:5,a:'c'},TITLE_W));b.globalAlpha=1}}
 }};
})();
