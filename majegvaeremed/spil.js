// Maa jeg vaere med? Prototype med oevebanen: to situationer paa legepladsen. Bygget paa Skraldeheltens motor (kit3d).
import{boot,daylight,THREE,Snd,$,V}from'../kit3d/engine.js';
import{makeKid,makeBall}from'../kit3d/kid.js';
import{std,phys,box,mesh,bake,foliage,flowers,grass,tube}from'../skraldehelten/js/world.js';
import*as T from'../skraldehelten/js/textures.js';
const{rand,R}=T;
export const LINES={hej:'Hej! Kom med ud på legepladsen.',alene:'Se. Hun står helt alene. Hvad vil du gøre?',alene_nej:'Hun står stadig alene. Prøv igen.',kom:'Vil du være med?',alene_ja:'Ja! Nu er hun med i legen.',
  faldt:'Av! Han faldt. Hvad vil du gøre?',faldt_nej:'Han sidder der stadig og er ked af det. Prøv igen.',hjaelp_ja:'Du hjalp ham op. Det var godt gjort.',voksen_ja:'Du hentede en voksen. Det var godt gjort.',tryk:'Tryk på det, du vil gøre.',slut:'Nu leger alle sammen. Du er en god ven.',igen:'Vil du spille igen?'};
const G=boot({lines:LINES,music:{S:[[0,4,7],[5,9,12],[7,11,14],[0,4,7]],tempo:.25,root:293.7}}),{scene}=G;G.dust='#a8c070';G.sat0=.86;G.sat1=.3;
daylight(G,{sky:[[.42,.64,.92],[.2,.48,.86],[.08,.3,.7]],clouds:.6,fog:['#cfe6c8',40,120],sunP:[-8,14,11]});

// Verden
const st=new THREE.Group(),lv=[];
{const[c,g]=T.canvas(512);g.fillStyle='#6aa83a';g.fillRect(0,0,512,512);for(let i=0;i<5200;i++){g.strokeStyle=['#5b9a33','#7dbb45','#8cc650','#4f8c2e','#74b13e'][R()*5|0];g.lineWidth=1+R()*2;const x=R()*512,y=R()*512;g.beginPath();g.moveTo(x,y);g.lineTo(x+rand(-4,4),y-rand(4,12));g.stroke()}for(let i=0;i<26;i++){const x=R()*512,y=R()*512,r=30+R()*80,q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,R()<.5?'rgba(40,80,20,.16)':'rgba(190,230,110,.16)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}
  const t=T.tex(c);t.repeat.set(9,9);const gr=mesh(new THREE.PlaneGeometry(70,70),std({map:t,roughness:1}),0,0,4,false);gr.rotation.x=-Math.PI/2;scene.add(gr)}
const wood=std({color:'#c08848',roughness:.7}),woodD=std({color:'#8f5f30',roughness:.75}),iron=std({color:'#4a5560',metalness:.6,roughness:.4}),red=phys({color:'#e8483a',roughness:.3,clearcoat:.9}),yel=phys({color:'#ffc933',roughness:.3,clearcoat:.9}),blu=phys({color:'#2f8fe0',roughness:.3,clearcoat:.9}),grn=phys({color:'#2fb56a',roughness:.3,clearcoat:.9});
// Sandkasse
const SB=V(-3.2,0,2.1);{const sand=std({color:'#ecd9a2',roughness:1});const s=mesh(box(3.1,.16,2.5,.06),sand,SB.x,.1,SB.z);st.add(s);for(const q of[-1,1]){st.add(mesh(box(3.5,.3,.22,.06),wood,SB.x,.15,SB.z+q*1.3));st.add(mesh(box(.22,.3,2.8,.06),wood,SB.x+q*1.65,.15,SB.z))}
  for(const[x,z,r]of[[-.5,-.3,.34],[.1,-.55,.22]]){const c=mesh(new THREE.CylinderGeometry(r*.75,r,r*1.1,20),sand,SB.x+x,.2+r*.55,SB.z+z);st.add(c);st.add(mesh(new THREE.ConeGeometry(r*.5,r*.6,16),sand,SB.x+x,.2+r*1.35,SB.z+z))}
  const bk=(m,x,z,ry)=>{const b=new THREE.Group();b.add(mesh(new THREE.CylinderGeometry(.2,.15,.3,20,1,true),m,0,.15,0));b.add(mesh(new THREE.CylinderGeometry(.15,.15,.02,20),m,0,.01,0));const h=mesh(new THREE.TorusGeometry(.19,.015,6,20,Math.PI),m,0,.3,0);b.add(h);b.position.set(SB.x+x,.19,SB.z+z);b.rotation.y=ry;m.side=THREE.DoubleSide;st.add(b)};bk(red,.75,.25,.3);bk(blu,-1.0,.55,1);
  const sp=mesh(box(.1,.03,.42,.012),yel,SB.x+.45,.21,SB.z+.75);sp.rotation.y=.6;st.add(sp);st.add(mesh(box(.2,.035,.24,.02),yel,SB.x+.58,.21,SB.z+.93))}
// Gynger
const SW=V(3.5,0,-2.7),swings=[];{for(const q of[-1,1])for(const z of[-1,1]){const p=mesh(new THREE.CylinderGeometry(.075,.085,3.05,12),red,SW.x+q*1.45,1.46,SW.z+z*.5);p.rotation.x=-z*.33;st.add(p)}const top=mesh(new THREE.CylinderGeometry(.075,.075,3.1,12),red,SW.x,2.9,SW.z);top.rotation.z=Math.PI/2;st.add(top);
  for(const x of[-.62,.62]){const s=new THREE.Group();s.position.set(SW.x+x,2.9,SW.z);for(const q of[-1,1])s.add(mesh(new THREE.CylinderGeometry(.014,.014,2.2,6),iron,q*.24,-1.1,0));s.add(mesh(box(.62,.06,.26,.03),yel,0,-2.22,0));scene.add(s);swings.push({g:s,amp:.12,ph:x*3})}}
// Rutsjebane
{const X=-3.9,Z=-3.3;for(const q of[-1,1])for(const z of[-1,1])st.add(mesh(new THREE.CylinderGeometry(.07,.07,1.7,10),blu,X+q*.5,.85,Z+z*.5));st.add(mesh(box(1.25,.1,1.25,.04),wood,X,1.7,Z));for(const q of[-1,1]){st.add(mesh(box(.07,.7,.07,.02),blu,X+q*.56,2.08,Z-.56));st.add(mesh(box(.07,.7,.07,.02),blu,X+q*.56,2.08,Z+.56));st.add(mesh(box(.06,.06,1.2,.02),blu,X+q*.56,2.42,Z))}
  const ch=new THREE.Group();ch.add(mesh(box(.86,.06,3.1,.03),yel,0,0,0));for(const q of[-1,1])ch.add(mesh(box(.07,.22,3.1,.03),red,q*.44,.1,0));ch.position.set(X+1.95,.93,Z);ch.rotation.set(0,Math.PI/2,0);ch.rotateX(.56);st.add(ch);
  for(let i=0;i<5;i++)st.add(mesh(box(.7,.05,.09,.02),woodD,X-.78-i*.06,.3+i*.3,Z));for(const q of[-1,1]){const l=mesh(box(.06,1.9,.06,.02),woodD,X-.92,.9,Z+q*.36);l.rotation.z=-.2;st.add(l)}}
// Stakit, baenk, flagguirlande
{const n=96,pk=new THREE.InstancedMesh(box(.2,1.05,.06,.03),std({roughness:.7}),n),m=new THREE.Matrix4(),c=new THREE.Color(),pal=['#fff7e8','#ffe9c7','#fff7e8','#f9f1dd'];for(let i=0;i<n;i++){pk.setMatrixAt(i,m.makeTranslation(-12+i*.25,.6+(i%2)*.04,-5.6));pk.setColorAt(i,c.set(pal[i%4]))}pk.castShadow=pk.receiveShadow=true;scene.add(pk);for(const y of[.35,.85])st.add(mesh(box(24,.08,.05,.02),std({color:'#efe4cc'}),0,y,-5.66))}
const BN=V(.3,0,-4.35);{const be=new THREE.Group();for(let i=0;i<4;i++)be.add(mesh(box(2.2,.07,.16,.02),wood,0,.62,-.27+i*.19));for(let i=0;i<3;i++)be.add(mesh(box(2.2,.16,.06,.02),wood,0,.85+i*.2,-.4-i*.03));for(const q of[-.9,.9]){be.add(mesh(box(.08,.62,.62,.02),iron,q,.3,0));be.add(mesh(box(.08,.8,.07,.02),iron,q,.95,-.44))}be.position.copy(BN);st.add(be)}
const flags=[];{const P=[[-7.5,4.6,-5.2],[7.5,4.9,-5.2]];for(const p of P)st.add(mesh(new THREE.CylinderGeometry(.06,.08,p[1],10),woodD,p[0],p[1]/2,p[2]));const at=t=>[P[0][0]+(P[1][0]-P[0][0])*t,P[0][1]+(P[1][1]-P[0][1])*t-2.2*t*(1-t),-5.2];scene.add(tube(Array.from({length:21},(_,i)=>at(i/20)),.012,iron,60));const sh=new THREE.Shape();sh.moveTo(-.2,0);sh.lineTo(.2,0);sh.lineTo(0,-.46);const ge=new THREE.ShapeGeometry(sh),pal=['#ff5d8f','#ffd23f','#22b573','#2f9be0','#ff8a3c','#b06bff'];for(let i=1;i<26;i++){const p=at(i/26),f=mesh(ge,std({color:pal[i%6],side:THREE.DoubleSide,roughness:.8}),p[0],p[1]-.02,p[2]);f.userData.ph=i;scene.add(f);flags.push(f)}}
// Traeer, buske, blomster og graes
{const bark=std({color:'#6b4a35',roughness:1}),Gc=['#7fb23a','#93c247','#6a9f33','#a8cf55'];const cl=[];for(const[x,z,h,r]of[[-8.5,-8,3.6,2.2],[-2.5,-9.5,4.2,2.5],[4.5,-8.5,3.8,2.3],[10,-7.5,3.4,2.1],[-9.5,1,3.2,1.9],[9.8,2.5,3.3,2]]){st.add(tube([[x,0,z],[x+.1,h*.5,z],[x-.1,h,z+.1]],.26,bark,12));for(let i=0;i<4;i++)cl.push({c:V(x+rand(-1,1)*r*.5,h+rand(.2,1.4),z+rand(-1,1)*r*.4),r:r*rand(.55,.8),n:G.hi?420:260})}lv.push(foliage(cl,.3,Gc,false));
  const sb=[];for(const[x,z,r]of[[-6.4,-5,.7],[-5.2,-5.1,.5],[6.2,-5,.75],[7.6,-4.8,.55],[-7.6,4.2,.6],[7.8,4.6,.65],[1.9,-5.1,.5],[-1.4,-5.15,.45]])sb.push({c:V(x,r*.75,z),r,n:240});lv.push(foliage(sb,.17,['#3f7a37','#51903c','#34693a'],false));const hk=[];for(let x=-15;x<=15;x+=1.5)hk.push({c:V(x,1.5+rand(-.2,.4),-7.2+rand(-.3,.3)),r:1.5,n:G.hi?260:170,sy:1});lv.push(foliage(hk,.3,['#4b8a38','#5c9c3e','#3f7a37','#6aa846'],false));
  const fs=[],pal=['#ff5d8f','#ffd23f','#ffffff','#ff8a3c','#b06bff','#ff4d4d'];const bed=(x0,x1,z0,z1,n,t0=.02,t1=.95)=>{for(let i=0;i<n;i++)fs.push({p:V(rand(x0,x1),.02,rand(z0,z1)),h:rand(.3,.75),r:rand(.09,.15),c:pal[R()*6|0],t:rand(t0,t1),m:R()<.3?'#7a3b1e':'#ffc933'})};bed(-11,11,-5.3,-4.6,230);bed(-9,-6.2,-4,5.5,120);bed(6.4,9.2,-1,6,120);bed(-5.5,5.5,4.6,7.5,60,.5,.98);for(let i=0;i<70;i++)fs.push({p:V(rand(-6,6),0,rand(-4,4.6)),h:rand(.1,.2),r:rand(.045,.07),c:R()<.6?'#fff':'#ffd23f',t:rand(.15,.95)});
  lv.push(flowers(fs));lv.push(grass([[-12,12,-5.4,-4.4],[-10,-5.6,-4.4,7],[5.8,10,-4.4,7],[-6,6,4.2,8]],G.hi?3400:2000,false))}
for(const o of lv)scene.add(o);scene.add(bake(st));

// Boernene
const kid=(o,x,z,ry=0)=>{const k=makeKid(o);k.g.position.set(x,0,z);k.g.rotation.y=ry;scene.add(k.g);G.actors.push(k);return k};
const hero=kid({hero:true,top:'#e8483a',pants:'#2c4a86',hair:'#7a3a18',style:'kort',star:'#ffd23f'},-.7,.5,.9),
  A=kid({skin:'#b9774a',hair:'#1d1512',style:'kroel',top:'#ffc933',pants:'#2f7d5a'},1.5,.1,-1.2),
  B=kid({hair:'#f0c060',style:'rotter',top:'#b06bff',pants:'#4a4a6a',shoe:'#ff8fb0'},3.7,2.5,-.9),
  C=kid({skin:'#f1c6a0',hair:'#2a1a12',style:'lang',top:'#2f9be0',pants:'#f08a3c'},SB.x-.75,SB.z+.15,1.2),
  D=kid({skin:'#ffd2b4',hair:'#c8572a',style:'knold',top:'#22b573',pants:'#5a4a8a'},SB.x+1.0,SB.z-.35,-1.3),
  E=kid({skin:'#ffd0b0',hair:'#e9cf8f',style:'kort',top:'#ff8a3c',pants:'#5a4030'},-3.9,1.75,-3.3,1.2),
  Vx=kid({adult:true,s:1.12,hair:'#5a3a22',style:'knold',top:'#3f8f8a',pants:'#2a3550',skin:'#f3c4a0',band:'#e8483a'},BN.x,BN.z+.12,0);
const ball=makeBall(.26);scene.add(ball.g);
const HOME={hero:V(-.7,0,.5),A:V(1.5,0,.1),B:V(3.7,0,2.5),B2:V(.6,0,2.1),E:V(2.3,0,3.2)};
const WIDE={at:V(0,.7,.3),half:5.05,minD:11.6,el:.4,tallEl:.6,tallHalf:4.3,tallAt:V(0,.5,.6)},close=(k,d=6.4)=>({at:()=>V(k.g.position.x,1.05,k.g.position.z),d,el:.2,blur:1.3});
let state='title',idle=0,opts=null,good=null,passing=false,ring=[hero,A],fail=0;

// Boldspil i baggrunden
async function pass(){if(passing)return;passing=true;let i=0;const id=G.run;while(passing&&id===G.run){const a=ring[i%ring.length],b=ring[(i+1)%ring.length];i++;if(a.speed>.1||b.speed>.1||a.busy||b.busy){await G.wait(.3);continue}a.g.rotation.y=G.face(a.g,b.g.position.x,b.g.position.z);b.g.rotation.y=G.face(b.g,a.g.position.x,a.g.position.z);const s=a.g.position.clone().setY(.75),e=b.g.position.clone().setY(.75);s.lerp(e,.14);e.lerp(s,.14);G.tween(.25,k=>a.carry=Math.sin(k*3.14)*.5);Snd.sfx.toss();await G.arc(ball.g,s,e,1.5,.8);ball.m.rotation.x+=2;Snd.sfx.pop();G.tween(.3,k=>b.carry=Math.sin(k*3.14)*.4);await G.wait(.35)}passing=false}
function choose(list){return new Promise(r=>{G.taps.length=0;G.locked=false;idle=fail?5:0;opts=list;good=list[0];for(const o of list)o.t=G.tap(o.p,()=>{G.taps.length=0;G.locked=true;G.hint=null;opts=null;Snd.sfx.pick();r(o.k)},{ring:true,r:o.r||1.05,y:o.y??.9,rs:o.rs||1.25})})}
addEventListener('keydown',e=>{if(opts&&'123'.includes(e.key)&&opts[e.key-1])opts[e.key-1].t.go()});
G.steps.push((dt,t)=>{for(const s of swings)s.g.rotation.x=Math.sin(t*2.1+s.ph)*s.amp;for(const f of flags)f.rotation.x=Math.sin(t*2.4+f.userData.ph)*.22;
  if(opts&&!G.locked){idle+=dt;G.hint=idle>6?()=>{const p=typeof good.p==='function'?good.p():good.p;return V(p.x,p.y+(good.hy??1.1),p.z)}:null;if(idle>11&&!Snd.talking()){idle=6.01;G.say('tryk')}}
  if(C.sit){C.carry=0;C.reach=.5+.4*Math.sin(t*3);D.reach=.5+.4*Math.sin(t*3+2)}});

function reset(){G.clear();G.taps.length=0;G.locked=true;G.hint=null;opts=null;passing=false;fail=0;G.moodT=0;G.mood=0;ring=[hero,A];
  for(const k of[hero,A,B,C,D,E,Vx])Object.assign(k,{speed:0,carry:0,joy:0,wave:0,sit:0,cry:0,sad:0,reach:0,shake:0,busy:false,look:0}),k.face('smile'),k.g.rotation.x=0;
  hero.g.position.copy(HOME.hero);hero.g.rotation.y=.9;A.g.position.copy(HOME.A);A.g.rotation.y=-1.2;B.g.position.copy(HOME.B);B.g.rotation.y=-.9;B.sad=1;B.face('sad');B.look=.3;
  C.g.position.set(SB.x-.75,.12,SB.z+.15);C.g.rotation.y=1.2;C.sit=1;D.g.position.set(SB.x+1.0,.12,SB.z-.35);D.g.rotation.y=-1.3;D.sit=1;
  E.g.position.set(-3.9,1.75,-3.3);E.g.rotation.y=1.2;E.wave=0;Vx.g.position.set(BN.x,0,BN.z+.12);Vx.sit=.82;Vx.g.rotation.y=0;Vx.body.position.z=0;
  ball.g.position.set(.4,0,.3);for(let i=0;i<2;i++)G.dot(i);swings[0].amp=swings[1].amp=.12;$('end').hidden=true}

async function begin(){Snd.start();Snd.sfx.pop();reset();$('title').hidden=true;$('hud').hidden=false;state='play';G.view(WIDE);G.say('hej');pass();await G.wait(3.2);await alene();await faldt();finale()}
async function alene(){for(;;){G.view(close(B));await G.wait(.9);G.say('alene');Snd.sfx.cry();await G.wait(2.6);G.view(WIDE);await G.wait(.8);
    const k=await choose([{k:'ven',p:B.g.position},{k:'bold',p:()=>ball.g.position,y:.4,hy:.6,r:.9,rs:.9}]);
    if(k==='ven')break;fail++;hero.busy=false;await G.wait(2.2);G.view(close(B,5.6));B.cry=1;Snd.sfx.cry();Snd.sfx.bad();G.say('alene_nej');await G.wait(3);B.cry=0}
  hero.busy=true;await G.walk(hero,B.g.position,{stop:1.15});hero.wave=1;hero.face('laugh');G.say('kom');B.g.rotation.y=G.face(B.g,hero.g.position.x,hero.g.position.z);B.face('oh');await G.wait(.7);G.tween(.5,k=>B.sad=1-k);await G.wait(.6);B.face('laugh');B.joy=.6;B.look=0;Snd.sfx.good(0);G.burst(B.g.position.clone().setY(1.9),26,['#fff','#ffd23f','#ff7fa6','#b06bff'],{});await G.wait(.9);hero.wave=0;B.joy=0;
  G.walk(B,HOME.B2);await G.walk(hero,HOME.hero);hero.face('smile');B.face('smile');hero.busy=false;ring=[hero,A,B];G.moodT=.5;G.dot(0,'#b06bff');G.say('alene_ja');await G.wait(4.2);fail=0}
async function faldt(){// E rutsjer ned, loeber og snubler
  E.g.position.set(-3.3,1.9,-3.3);E.sit=1;await G.tween(.9,k=>{E.g.position.set(-3.3+k*2.6,1.9-k*1.75,-3.3)},'lin');E.sit=0;E.g.position.y=0;E.face('laugh');await G.walk(E,HOME.E,{speed:5.4});
  Snd.sfx.bump();G.shake=.12;G.burst(E.g.position.clone().setY(.1),10,['#a8c070','#7dbb45'],{v:1.6,up:1.6,life:.6});E.face('oh');await G.tween(.28,k=>{E.g.rotation.x=k*1.35;E.g.position.y=k*.25},'out');await G.wait(.5);E.g.rotation.y=.3;await G.tween(.4,k=>{E.g.rotation.x=1.35*(1-k);E.sit=k;E.g.position.y=.25*(1-k)});E.cry=1;E.face('sad');
  for(;;){G.view(close(E));Snd.sfx.cry();G.say('faldt');await G.wait(3);G.view(WIDE);await G.wait(.8);
    const k=await choose([{k:'hjaelp',p:E.g.position,y:.6,hy:.9},{k:'voksen',p:Vx.g.position,y:1.3,hy:1.9,r:1.2},{k:'gynge',p:V(SW.x,0,SW.z+.2),y:.9,r:1.4,rs:1.6}]);
    if(k==='gynge'){fail++;hero.busy=true;await G.walk(hero,V(SW.x-.62,0,SW.z+1.1));hero.g.rotation.y=Math.PI;hero.reach=1;for(const s of swings)G.tween(.6,q=>s.amp=.12+q*.5);await G.wait(1.6);hero.reach=0;G.view(close(E,5.6));Snd.sfx.cry();Snd.sfx.bad();G.say('faldt_nej');await G.wait(3.2);G.view(WIDE);for(const s of swings)G.tween(1.5,q=>s.amp=.62-q*.5);await G.walk(hero,HOME.hero);hero.busy=false;continue}
    hero.busy=true;
    if(k==='voksen'){await G.walk(hero,V(BN.x-.9,0,BN.z+1.5),{stop:.1});hero.g.rotation.y=G.face(hero.g,Vx.g.position.x,Vx.g.position.z);hero.wave=1;Vx.face('oh');await G.wait(.9);hero.wave=0;await G.tween(.4,q=>{Vx.sit=.82*(1-q);Vx.g.position.z=BN.z+.12+q*.6});await G.walk(Vx,E.g.position,{stop:1.2,speed:4.6});Vx.reach=1;Vx.lean=.25;G.walk(hero,V(E.g.position.x+1.3,0,E.g.position.z-.4));await G.wait(.5)}
    else{await G.walk(hero,E.g.position,{stop:1.05});hero.reach=1;hero.lean=.2;await G.wait(.5)}
    await G.tween(.5,q=>{E.sit=1-q;E.cry=1-q});E.face('smile');hero.reach=0;hero.lean=0;Vx.reach=0;Vx.lean=0;Vx.face('smile');Snd.sfx.good(2);G.burst(E.g.position.clone().setY(1.9),26,['#fff','#ffd23f','#ff8a3c','#22b573'],{});E.joy=.6;G.say(k==='voksen'?'voksen_ja':'hjaelp_ja');G.moodT=1;G.dot(1,'#ff8a3c');await G.wait(1.2);E.joy=0;E.face('laugh');await G.wait(2.6);break}}
async function finale(){state='end';passing=false;await G.wait(.4);const P=[[hero,-.1,1.9],[A,1.5,.9],[B,-1.7,1.0],[E,1.3,2.5],[C,-1.5,2.6],[D,2.9,1.7]];C.sit=D.sit=0;C.g.position.y=D.g.position.y=0;C.reach=D.reach=0;G.walk(Vx,V(4.2,0,.1));
  await Promise.all(P.map(([k,x,z])=>G.walk(k,V(x,0,z),{speed:4.6})));for(const[k]of P){k.g.rotation.y=0;k.joy=1;k.face('laugh')}Vx.wave=1;Vx.g.rotation.y=G.face(Vx.g,0,6);ball.g.position.set(.4,0,2.9);
  Snd.sfx.win();G.say('slut');G.view({at:V(0,1.0,1.2),half:4.2,minD:9.5,el:.22,tallEl:.4});for(let i=0;i<5;i++){G.confetti(V((i%2?1:-1)*2.6,1.2,1));await G.wait(.55)}$('end').hidden=false;G.say('igen',{queue:true});$('again').focus({preventScroll:true})}

$('play').onclick=begin;$('again').onclick=begin;G.hud(2);
reset();G.mood=G.moodT=1;hero.g.position.set(1.6,0,2.6);hero.wave=1;hero.face('laugh');hero.g.rotation.y=-.15;A.g.position.set(3.2,0,1.9);A.g.rotation.y=-.5;ball.g.position.set(2.35,0,3.3);B.g.position.set(4.6,0,1.2);B.sad=0;B.face('smile');B.g.rotation.y=-.7;
G.view({at:V(.55,1.2,2.6),d:6.4,dTall:9.5,el:.12,az:-.38,tallAt:V(2.6,1.1,2.4),blur:1.2},true);
window.__spil={get s(){return{state,valg:opts&&opts.map(o=>o.k),fail,mood:G.moodT}},vaelg:k=>opts&&opts.find(o=>o.k===k).t.go(),begin};
G.go();
