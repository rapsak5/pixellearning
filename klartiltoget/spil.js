// Klar til toget. Prototype med oevebanen: stop bag stregen, bolden paa skinnerne, foerst ud og saa ind. Bygget paa Skraldeheltens motor (kit3d).
import{boot,daylight,THREE,Snd,$,V}from'../kit3d/engine.js';
import{makeKid,makeBall}from'../kit3d/kid.js';
import{std,phys,box,mesh,bake,foliage,tube}from'../skraldehelten/js/world.js';
import*as T from'../skraldehelten/js/textures.js';
const{rand,R}=T;
export const LINES={hej:'Hej! Vi skal med toget.',streg:'Gå hen til den gule streg. Tryk, når du vil stoppe.',laengere:'Lidt tættere på. Stop ved den gule streg.',hov:'Hov! Vi stopper før den gule streg. Prøv igen.',streg_ja:'Flot! Her står vi godt, bag den gule streg.',
  bold:'Åh nej! Bolden trillede ned på skinnerne. Hvad vil du gøre?',bold_nej:'Stop! Vi går aldrig ned på skinnerne. Prøv igen.',bold_ja:'Godt! Du sagde det til en voksen. Vi går aldrig ned på skinnerne.',tog:'Nu kommer toget. Bliv stående bag stregen.',
  dor:'Dørene åbner. Tryk på døren, når vi kan gå ind.',vent:'Vent lidt. Først ud, så ind.',ind:'Nu er der plads. Tryk på døren.',tryk:'Tryk på det, du vil gøre.',slut:'God tur! Nu er du klar til toget.',igen:'Vil du spille igen?'};
const G=boot({lines:LINES,music:{S:[[0,7,12],[5,9,12],[7,11,14],[0,4,7]],tempo:.26,root:246.9}}),{scene}=G;G.sat0=.9;G.sat1=.2;
daylight(G,{sky:[[.42,.64,.92],[.2,.48,.86],[.08,.3,.7]],clouds:.55,fog:['#d5e2ea',42,120],sunP:[7,13,10],sun:'#ffe3b8',sunI:3.8,area:16});

// Perron, spor og baggrund
const st=new THREE.Group(),LINE=-1.6,EDGE=-2.4,BED=-1.05;
{const[c,g]=T.canvas(512);g.fillStyle='#9d978b';g.fillRect(0,0,512,512);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=150+R()*20|0;g.fillStyle=`rgb(${v+6},${v+2},${v-8})`;g.fillRect(i*128+3,j*128+3,122,122)}const d=g.getImageData(0,0,512,512);for(let i=0;i<d.data.length;i+=4){const k=(R()-.5)*22;d.data[i]+=k;d.data[i+1]+=k;d.data[i+2]+=k}g.putImageData(d,0,0);const t=T.tex(c);t.repeat.set(10,4.5);
  st.add(mesh(new THREE.BoxGeometry(60,1.2,13),std({map:t,roughness:.92}),0,-.6,EDGE+6.5));st.add(mesh(box(60,.16,.34,.04),std({color:'#f1ede2',roughness:.7}),0,-.07,EDGE+.15));
  st.add(mesh(new THREE.BoxGeometry(60,.012,.3),std({color:'#ffbf00',roughness:.6,emissive:'#a06a00',emissiveIntensity:.45}),0,.008,LINE,false));st.add(mesh(new THREE.BoxGeometry(60,.01,.34),std({color:'#d8d2c2',roughness:.9}),0,.006,EDGE+.5,false));
  // skaerver, sveller og skinner
  const[c2,g2]=T.canvas(256);g2.fillStyle='#6f6a63';g2.fillRect(0,0,256,256);for(let i=0;i<1500;i++){const v=70+R()*90|0;g2.fillStyle=`rgb(${v},${v-4},${v-10})`;g2.beginPath();g2.ellipse(R()*256,R()*256,2+R()*5,2+R()*4,R()*3,0,7);g2.fill()}const t2=T.tex(c2);t2.repeat.set(20,2);
  st.add(mesh(new THREE.BoxGeometry(60,.3,4.6),std({map:t2,roughness:1}),0,BED-.15,-4.5));
  const sl=new THREE.InstancedMesh(box(.3,.12,2.5,.03),std({color:'#5a4a3c',roughness:.9}),70),m=new THREE.Matrix4();for(let i=0;i<70;i++)sl.setMatrixAt(i,m.makeTranslation(-28+i*.8,BED+.05,-4.05));sl.receiveShadow=true;scene.add(sl);
  for(const z of[-3.33,-4.77]){st.add(mesh(new THREE.BoxGeometry(60,.14,.09),std({color:'#8a8f96',metalness:.9,roughness:.3}),0,BED+.18,z));st.add(mesh(new THREE.BoxGeometry(60,.03,.1),std({color:'#dfe4ea',metalness:1,roughness:.15}),0,BED+.26,z))}
  // mur, master og koereledning
  const br=T.brick();for(const k of Object.values(br))k.repeat.set(1/2.2,1/2.2);st.add(mesh(new THREE.BoxGeometry(60,2.3,.5),std({...br,roughness:.9,color:'#d9b9a0'}),0,BED+1.15,-7.1));st.add(mesh(box(60,.14,.7,.04),std({color:'#cfc5b4'}),0,BED+2.35,-7.1));
  const steel=std({color:'#59626b',metalness:.7,roughness:.45});for(const x of[-11,0,11]){st.add(mesh(box(.22,7,.22,.03),steel,x,2.4,-6.5));st.add(mesh(box(.12,.12,2.9,.03),steel,x,5.3,-5.1));st.add(mesh(box(.08,.5,.08,.02),steel,x,5.05,-4.05))}scene.add(tube([[-30,4.8,-4.05],[0,4.8,-4.05],[30,4.8,-4.05]],.018,steel,4));scene.add(tube([[-30,5.6,-4.05],[-16,5.3,-4.05],[-11,5.6,-4.05],[-5.5,5.3,-4.05],[0,5.6,-4.05],[5.5,5.3,-4.05],[11,5.6,-4.05],[16,5.3,-4.05],[30,5.6,-4.05]],.014,steel,80));
  // lamper, ur, baenk og skilt paa perronen
  const lampM=new THREE.MeshStandardMaterial({color:'#fff6d8',emissive:'#ffd58a',emissiveIntensity:.8});for(const x of[-7.5,7.5]){st.add(mesh(new THREE.CylinderGeometry(.07,.09,4.6,12),steel,x,2.3,2.4));st.add(mesh(box(.9,.1,.34,.04),steel,x,4.62,2.1));st.add(mesh(box(.7,.05,.26,.02),lampM,x,4.55,2.0,false))}
  st.add(mesh(new THREE.CylinderGeometry(.06,.08,3.6,12),steel,-4.8,1.8,2.9));const cl=mesh(new THREE.CylinderGeometry(.48,.48,.16,36).rotateX(Math.PI/2),phys({color:'#1c2530',roughness:.3}),-4.8,3.9,2.9);st.add(cl);{const[c3,g3]=T.canvas(256);g3.fillStyle='#fffdf6';g3.beginPath();g3.arc(128,128,124,0,7);g3.fill();g3.strokeStyle='#1c2530';g3.lineCap='round';for(let i=0;i<12;i++){const a=i/12*6.283;g3.lineWidth=i%3?5:10;g3.beginPath();g3.moveTo(128+Math.cos(a)*100,128+Math.sin(a)*100);g3.lineTo(128+Math.cos(a)*116,128+Math.sin(a)*116);g3.stroke()}g3.lineWidth=11;g3.beginPath();g3.moveTo(128,128);g3.lineTo(170,92);g3.stroke();g3.lineWidth=8;g3.beginPath();g3.moveTo(128,128);g3.lineTo(128,40);g3.stroke();g3.strokeStyle='#e8483a';g3.lineWidth=4;g3.beginPath();g3.moveTo(128,128);g3.lineTo(80,170);g3.stroke();st.add(mesh(new THREE.CircleGeometry(.43,36),std({map:T.tex(c3,{rep:false}),roughness:.4}),-4.8,3.9,2.985,false))}
  const wood=std({color:'#b9793f',roughness:.65});const be=new THREE.Group();for(let i=0;i<4;i++)be.add(mesh(box(2.2,.07,.16,.02),wood,0,.6,-.27+i*.19));for(let i=0;i<3;i++)be.add(mesh(box(2.2,.16,.06,.02),wood,0,.83+i*.2,-.4-i*.03));for(const q of[-.9,.9]){be.add(mesh(box(.08,.6,.62,.02),steel,q,.3,0));be.add(mesh(box(.08,.8,.07,.02),steel,q,.95,-.44))}be.position.set(5.6,0,2.2);be.rotation.y=Math.PI;st.add(be);
  // skilt med togpiktogram
  {const[c4,g4]=T.canvas(512,256);g4.fillStyle='#12615a';g4.fillRect(0,0,512,256);g4.fillStyle='#fff';g4.beginPath();g4.roundRect(170,60,172,110,26);g4.fill();g4.fillStyle='#12615a';g4.fillRect(190,80,56,40);g4.fillRect(266,80,56,40);g4.fillStyle='#fff';g4.beginPath();g4.arc(205,188,16,0,7);g4.arc(307,188,16,0,7);g4.fill();g4.fillRect(150,176,212,8);for(const x of[-6.2,6.2]){st.add(mesh(box(.1,3.2,.1,.02),steel,x-.8,1.6,3.4));st.add(mesh(box(.1,3.2,.1,.02),steel,x+.8,1.6,3.4));st.add(mesh(box(2,1,.08,.03),std({map:T.tex(c4,{rep:false}),roughness:.5}),x,2.9,3.4))}}
  // traeer bag muren
  const bark=std({color:'#6b4a35',roughness:1}),cls=[];for(let x=-26;x<=26;x+=4.3){const h=3.2+rand(0,1.6),z=-9.5+rand(-1,1);st.add(tube([[x,BED,z],[x+.1,h*.6,z],[x,h,z]],.25,bark,8));for(let i=0;i<3;i++)cls.push({c:V(x+rand(-1,1),h+rand(.3,1.6),z+rand(-.6,.6)),r:rand(1.5,2.1),n:G.hi?300:190})}scene.add(foliage(cls,.32,['#7fb23a','#93c247','#6a9f33','#5c9438'],false))}
scene.add(bake(st));
// Feltet, man skal stoppe i
const zone=(()=>{const[c,g]=T.canvas(512,256);g.clearRect(0,0,512,256);g.strokeStyle='#fff';g.lineWidth=14;g.setLineDash([34,22]);g.beginPath();g.roundRect(14,14,484,228,40);g.stroke();g.fillStyle='rgba(30,200,105,.62)';g.fill();g.fillStyle='#fff';for(const x of[190,322]){g.beginPath();g.ellipse(x,140,30,52,0,0,7);g.fill();g.beginPath();g.ellipse(x,62,24,20,0,0,7);g.fill()}
  const m=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.1),new THREE.MeshBasicMaterial({map:T.tex(c,{rep:false}),transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(0,.02,-.72);scene.add(m);return m})();
const cross=(()=>{const g=new THREE.Group(),m=new THREE.MeshBasicMaterial({color:'#ff3b30'});for(const r of[-1,1]){const b=new THREE.Mesh(box(1.5,.26,.12,.06),m);b.rotation.z=r*Math.PI/4;g.add(b)}g.visible=false;scene.add(g);return g})();

// Toget
const tr=new THREE.Group(),doors=[];scene.add(tr);
{const body=phys({color:'#f6f3ea',roughness:.3,clearcoat:.8}),teal=phys({color:'#0f7f78',roughness:.3,clearcoat:.9}),dark=phys({color:'#1b232c',roughness:.2,clearcoat:1}),glass=phys({color:'#22303c',roughness:.05,metalness:.4,clearcoat:1,envMapIntensity:1.6}),inside=std({color:'#ffe9c4',emissive:'#ffcf8a',emissiveIntensity:.55,roughness:.9}),floorM=std({color:'#6d747c',roughness:.8}),yel=phys({color:'#ffcf24',roughness:.3});
  const car=(cx,nose)=>{const c=new THREE.Group();c.position.x=cx;const L=8.6,Y0=.14,Hh=2.75,zf=-2.72,zb=-5.38;
    c.add(mesh(box(L,.16,2.7,.05),floorM,0,Y0-.08,-4.05));c.add(mesh(box(L,.3,2.76,.14,4),dark,0,Y0+Hh+.1,-4.05));c.add(mesh(box(L-.3,.14,1.6,.06),std({color:'#aab2b8',metalness:.6,roughness:.4}),0,Y0+Hh+.3,-4.05));c.add(mesh(box(L,Hh,.1,.03),inside,0,Y0+Hh/2,zb+.05));c.add(mesh(box(L+.02,Hh,.06,.02),body,0,Y0+Hh/2,zb));
    for(const q of[-1,1])if(!(nose&&q===nose))c.add(mesh(box(.1,Hh,2.66,.03),body,q*(L/2-.05),Y0+Hh/2,-4.05));
    c.add(mesh(box(L-.4,.62,2.4,.08),dark,0,-.3,-4.05));for(const x of[-2.9,-1.9,1.9,2.9])for(const z of[-3.33,-4.77])c.add(mesh(new THREE.CylinderGeometry(.42,.42,.14,24).rotateX(Math.PI/2),std({color:'#3a4048',metalness:.8,roughness:.4}),x,BED+.69,z));
    const panel=(x0,x1)=>{const w=x1-x0,x=(x0+x1)/2;c.add(mesh(box(w,Hh,.1,.03),body,x,Y0+Hh/2,zf));c.add(mesh(box(w,.34,.03,.01),teal,x,Y0+.62,zf+.06));c.add(mesh(box(w,.07,.03,.01),yel,x,Y0+.88,zf+.06));if(w>.9){c.add(mesh(box(w-.36,1.0,.04,.06),glass,x,Y0+1.72,zf+.06));}};
    panel(-L/2,-3.1);panel(-1.7,1.7);panel(3.1,L/2);
    for(const dx of[-2.4,2.4]){const d={l:[],x:cx+dx,open:0};for(const q of[-1,1]){const lf=new THREE.Group();lf.add(mesh(box(.7,2.3,.07,.03),teal,0,Y0+1.15,0));lf.add(mesh(box(.42,.9,.03,.05),glass,0,Y0+1.6,.04));lf.add(mesh(box(.05,2.3,.09,.02),dark,-q*.33,Y0+1.15,0));lf.position.set(dx+q*.35,0,zf+.03);lf.userData.q=q;lf.userData.x=dx+q*.35;c.add(lf);d.l.push(lf)}c.add(mesh(box(1.5,Hh-2.3,.1,.03),body,dx,Y0+2.3+(Hh-2.3)/2,zf));c.add(mesh(box(1.42,.05,.3,.02),yel,dx,Y0+.02,zf+.12));c.add(mesh(new THREE.CylinderGeometry(.03,.03,2.2,10),yel,dx,Y0+1.1,-3.5));
      const lamp=mesh(box(.3,.08,.04,.02),new THREE.MeshStandardMaterial({color:'#9cff9c',emissive:'#3cff6a',emissiveIntensity:0}),dx,Y0+2.42,zf+.07,false);c.add(lamp);d.lamp=lamp;doors.push(d)}
    if(nose){const n=new THREE.Group();n.position.set(nose*(L/2),0,-4.05);const sh=mesh(new THREE.SphereGeometry(1.36,36,24),body,0,Y0+1.3,0);sh.scale.set(1.15,1.12,1);n.add(sh);const w=mesh(new THREE.SphereGeometry(1.2,30,20),glass,nose*.42,Y0+1.78,0);w.scale.set(1,.62,.96);n.add(w);const tb=mesh(new THREE.SphereGeometry(1.37,36,10,0,6.2832,1.75,.3),teal,0,Y0+1.3,0);tb.scale.set(1.16,1.12,1.005);n.add(tb);for(const z of[-.7,.7]){n.add(mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshStandardMaterial({color:'#fff7d6',emissive:'#ffe9a8',emissiveIntensity:2.2}),nose*1.42,Y0+.75,z,false))}n.add(mesh(box(1.6,.62,2.3,.2),dark,nose*.2,-.3,0));c.add(n)}
    tr.add(c)};
  car(2.4,1);car(-6.6,0);car(-15.6,-1);tr.add(mesh(box(.5,2.4,2.2,.1),dark,-2.1,1.5,-4.05),mesh(box(.5,2.4,2.2,.1),dark,-11.1,1.5,-4.05));tr.traverse(o=>{if(o.isMesh)o.frustumCulled=false})}
const setDoor=k=>{for(const d of doors){d.open=k;for(const l of d.l)l.position.x=l.userData.x+l.userData.q*.66*k;d.lamp.material.emissiveIntensity=k>.5?2:0}};

// Figurer
const kid=(o,x,z,ry=0)=>{const k=makeKid(o);k.g.position.set(x,0,z);k.g.rotation.y=ry;scene.add(k.g);G.actors.push(k);return k};
const hero=kid({hero:true,top:'#2f7de1',pants:'#3a3f55',hair:'#c8572a',style:'kort',star:'#ffd23f',shoe:'#e8483a'},-.5,2.6,Math.PI),
  Vx=kid({adult:true,s:1.12,hair:'#3a2618',style:'lang',top:'#e2574c',pants:'#2a3550',skin:'#f3c4a0'},.5,2.6,Math.PI),
  staff=kid({adult:true,s:1.12,hair:'#2a2a2a',style:'kort',top:'#22313f',pants:'#22313f',skin:'#c68e62',vest:'#ff7a1c'},-14,.4,Math.PI/2),
  P1=kid({adult:true,s:1.1,hair:'#d9d2c6',style:'skaeg',top:'#5c8a3a',pants:'#4a3a2a',skin:'#f1c6a0'},0,0,0),
  P2=kid({hair:'#1d1512',style:'rotter',top:'#ffc933',pants:'#b04a8a',skin:'#b9774a',band:'#2f9be0'},0,0,0);
{const bp=mesh(box(.46,.52,.26,.1,4),phys({color:'#ffc933',roughness:.5}),0,hero.LH+.28,-.36);hero.body.add(bp);hero.body.add(mesh(box(.3,.2,.08,.04),phys({color:'#e8a800',roughness:.5}),0,hero.LH+.2,-.5))}
const pole=mesh(new THREE.CylinderGeometry(.022,.022,2.6,8),std({color:'#d8dde2',metalness:.9,roughness:.3}),0,-1.3,0);pole.visible=false;staff.aR.userData.f.add(pole);
const ball=makeBall(.24,['#ff5d8f','#fff','#22b573','#fff','#ffd23f','#fff']);scene.add(ball.g);
const WIDE={at:V(0,1.15,-1.2),half:5.3,minD:12.4,el:.27,tallEl:.42,tallHalf:4.2},LINEV={at:V(0,.3,.1),half:4.3,minD:10.6,el:.68,tallHalf:3.2},EDGEV={at:V(1.0,-.5,-3.4),d:7.2,el:.5,az:.62,blur:1.2};
let state='title',m1=null,sp=1.15,fails=0,idle=0,opts=null,good=null,doorOK=false,doorTap=null,busy=false;

function choose(list){return new Promise(r=>{G.taps.length=0;G.locked=false;idle=fails?5:0;opts=list;good=list[0];for(const o of list)o.t=G.tap(o.p,()=>{G.taps.length=0;G.locked=true;G.hint=null;opts=null;Snd.sfx.pick();r(o.k)},{ring:true,r:o.r||1.1,y:o.y??.9,rs:o.rs||1.25,ry:o.ry})})}
addEventListener('keydown',e=>{if(opts&&'123'.includes(e.key)&&opts[e.key-1])opts[e.key-1].t.go();if(e.key===' '&&m1==='walk')stopNow()});
function pair(z){hero.g.position.z=z;Vx.g.position.z=z}
let stopR=null;
function stopNow(){if(m1!=='walk')return;const z=hero.g.position.z;hero.speed=Vx.speed=0;if(z>-.1){m1='early';Snd.sfx.no();G.say('laengere');G.tween(1.5,()=>{}).then(()=>{if(m1==='early')m1='walk'})}else{m1='done';stopR(true)}}
G.onDown=()=>{if(state==='play')stopNow()};
G.steps.push((dt,t)=>{zone.material.opacity=m1?.8+.2*Math.sin(t*5):Math.max(0,zone.material.opacity-dt*2);zone.visible=zone.material.opacity>.01;cross.rotation.y=Math.sin(t*3)*.3;
  if(m1==='walk'){const z=hero.g.position.z-sp*dt;pair(z);hero.speed=Vx.speed=sp*2.3;if(z<LINE+.28){m1='over';hero.speed=Vx.speed=0;stopR(false)}G.hint=z<-.15&&fails?V(hero.g.position.x,1.9,z):null}
  if(opts&&!G.locked){idle+=dt;G.hint=idle>6?()=>{const p=typeof good.p==='function'?good.p():good.p;return V(p.x,p.y+(good.hy??1.2),p.z)}:null;if(idle>11&&!Snd.talking()){idle=6.01;G.say('tryk')}}
  if(doorTap&&!G.locked){idle+=dt;G.hint=doorOK&&idle>4?V(0,1.4,-2.5):null}});

function reset(){G.clear();G.taps.length=0;G.locked=true;G.hint=null;opts=null;m1=null;fails=0;sp=1.15;doorOK=false;doorTap=null;busy=false;G.moodT=0;G.mood=0;cross.visible=false;pole.visible=false;
  for(const k of[hero,Vx,staff,P1,P2]){scene.attach(k.g);Object.assign(k,{speed:0,carry:0,joy:0,wave:0,sit:0,cry:0,sad:0,reach:0,shake:0,nod:0,hand:0,handR:0,look:0,lean:0});k.face('smile');k.g.rotation.set(0,Math.PI,0)}
  hero.g.position.set(-.5,0,2.6);Vx.g.position.set(.5,0,2.6);hero.handR=1;Vx.hand=.45;staff.g.position.set(-16,0,.4);tr.position.x=-46;setDoor(0);
  tr.attach(P1.g);tr.attach(P2.g);P1.g.position.set(-.35,.14,-3.6);P2.g.position.set(.4,.14,-4.3);P1.g.rotation.y=P2.g.rotation.y=0;
  ball.g.position.set(4.9,.66,2.25);for(let i=0;i<3;i++)G.dot(i);$('end').hidden=true}

async function begin(){Snd.start();Snd.sfx.pop();reset();$('title').hidden=true;$('hud').hidden=false;state='play';G.view(WIDE);G.say('hej');await G.wait(2.6);await streg();await bold();await tog()}
async function streg(){G.view(LINEV);G.say('streg');await G.wait(1.6);for(;;){m1='walk';const ok=await new Promise(r=>stopR=r);if(ok)break;fails++;sp=Math.max(.75,sp-.2);Snd.sfx.bad();Vx.reach=1;Vx.shake=1;hero.face('oh');G.say('hov');await G.wait(1.1);Vx.reach=0;Vx.shake=0;m1='back';await G.tween(1.6,k=>pair(LINE+.28+k*(1.9-LINE)));hero.face('smile');await G.wait(.9)}
  G.hint=null;hero.joy=.7;hero.face('laugh');Snd.sfx.good(0);G.burst(hero.g.position.clone().setY(1.9),24,['#48e08a','#fff','#ffd23f'],{});G.say('streg_ja');G.dot(0,'#48e08a');G.moodT=.33;await G.wait(1);hero.joy=0;hero.face('smile');m1=null;await G.wait(2.4);fails=0}
async function bold(){G.view(WIDE);await G.wait(.6);const a=ball.g.position.clone(),b=V(3.2,0,1.2);await G.arc(ball.g,a,b,.25,.5);Snd.sfx.pop();hero.look=-1;const roll=G.tween(1.5,k=>{ball.g.position.set(3.2-k*2,0,1.2-k*3.72);ball.m.rotation.z-=.2},'lin');await roll;hero.face('oh');Vx.face('oh');await G.arc(ball.g,V(1.2,0,-2.52),V(1.1,BED+.16,-4.05),.5,.6);Snd.sfx.bump();hero.look=0;
  const home=V(hero.g.position.x,0,hero.g.position.z);
  for(;;){G.view(EDGEV);G.say('bold');await G.wait(3);G.view(WIDE);await G.wait(.7);
    const k=await choose([{k:'voksen',p:Vx.g.position,y:1.5,hy:2.2,r:1.15},{k:'bold',p:()=>ball.g.position,y:.3,hy:.8,ry:BED+.2,r:1.1,rs:1}]);
    if(k==='voksen')break;fails++;hero.handR=0;G.walk(hero,V(.3,0,LINE-.25),{speed:2.6});await G.wait(.75);Snd.sfx.no();Snd.sfx.bad();cross.visible=true;cross.position.set(1.1,1.0,-3.2);G.view(EDGEV);Vx.reach=1;Vx.shake=1;G.say('bold_nej');G.shake=.08;await G.wait(3.4);cross.visible=false;Vx.reach=0;Vx.shake=0;await G.walk(hero,home,{speed:2.6});hero.g.rotation.y=Math.PI;hero.handR=1;hero.face('oh')}
  hero.g.rotation.y=Math.PI+.9;hero.handR=0;hero.wave=1;Vx.g.rotation.y=Math.PI-.9;await G.wait(.9);hero.wave=0;Vx.nod=1;Vx.face('smile');Vx.wave=1;Vx.g.rotation.y=Math.PI+1.2;await G.wait(.8);Vx.nod=0;Vx.wave=0;
  await G.walk(staff,V(1.1,0,LINE+.75),{speed:5});staff.g.rotation.y=Math.PI;pole.visible=true;staff.reach=1;staff.lean=.3;await G.wait(.6);Snd.sfx.pick();const s=ball.g.position.clone();await G.arc(ball.g,s,V(1.1,.5,-1.5),1.6,.8);staff.lean=0;staff.reach=0;pole.visible=false;await G.wait(.2);
  hero.g.rotation.y=Math.PI;Vx.g.rotation.y=Math.PI;await G.arc(ball.g,ball.g.position.clone(),V(hero.g.position.x-.75,0,hero.g.position.z+.1),.8,.6);hero.face('laugh');hero.joy=.6;Snd.sfx.good(2);G.burst(hero.g.position.clone().setY(1.9),24,['#fff','#ffd23f','#ff5d8f'],{});G.say('bold_ja');G.dot(1,'#ffd23f');G.moodT=.66;staff.wave=1;await G.wait(1);hero.joy=0;staff.wave=0;G.walk(staff,V(-16,0,.6),{speed:4.4});await G.wait(3.2);hero.face('smile');hero.handR=1;fails=0}
async function tog(){// stil jer ved siden af doeren
  G.say('tog');Snd.sfx.horn();const z=hero.g.position.z;G.walk(Vx,V(2.5,0,z),{speed:2.2});G.walk(hero,V(1.55,0,z),{speed:2.2}).then(()=>{hero.g.rotation.y=Vx.g.rotation.y=Math.PI});ball.g.visible=false;hero.carry=0;
  await G.wait(.8);Snd.sfx.train(4.2);const x0=-46;await G.tween(4.4,k=>{tr.position.x=x0*(1-k);G.shake=Math.max(G.shake,.05*(1-k))},'out');Snd.sfx.brake();hero.g.rotation.y=Vx.g.rotation.y=Math.PI;await G.wait(.9);Snd.sfx.door();await G.tween(.8,k=>setDoor(k));G.say('dor');
  doorOK=false;idle=0;G.locked=false;let entered=null;const done=new Promise(r=>entered=r);
  doorTap=G.tap(V(0,0,-2.3),async()=>{if(busy)return;if(!doorOK){busy=true;Snd.sfx.no();hero.shake=1;Vx.reach=.6;G.say('vent');await G.wait(1.3);hero.shake=0;Vx.reach=0;busy=false;return}G.taps.length=0;G.locked=true;G.hint=null;Snd.sfx.pick();entered()},{ring:true,r:1.5,y:1.2,rs:1.5,ry:.03});
  await G.wait(1.2);scene.attach(P1.g);scene.attach(P2.g);const out=async(k,x,ex,d)=>{await G.wait(d);await G.walk(k,V(x,0,-1.9),{speed:2.8});k.g.position.y=0;await G.walk(k,V(x*2.2-.4,0,.9),{speed:3.2});G.walk(k,V(ex,0,3.4),{speed:3.6})};
  await Promise.all([out(P1,-.35,-13,0),out(P2,.3,-12,.9)]);
  doorOK=true;idle=0;if(!busy)G.say('ind');await done;doorTap=null;
  hero.handR=0;Vx.hand=0;await Promise.all([G.walk(hero,V(-.3,0,-1.9),{speed:2.6}),G.walk(Vx,V(.4,0,-1.5),{speed:2.6})]);hero.g.position.y=Vx.g.position.y=.14;await Promise.all([G.walk(hero,V(-.3,0,-3.5),{speed:2.2}),G.walk(Vx,V(.4,0,-4.0),{speed:2.2})]);hero.g.rotation.y=Vx.g.rotation.y=0;hero.wave=1;hero.face('laugh');Vx.wave=1;G.dot(2,'#2f9be0');G.moodT=1;Snd.sfx.good(4);await G.wait(1.3);
  state='end';Snd.sfx.door();tr.attach(hero.g);tr.attach(Vx.g);await G.tween(.8,k=>setDoor(1-k));Snd.sfx.win();G.say('slut');for(let i=0;i<4;i++)G.confetti(V((i%2?1:-1)*2.6,1.4,-.6));Snd.sfx.train(4);G.tween(5,k=>{tr.position.x=k*k*52},'lin');await G.wait(2.6);for(let i=0;i<3;i++){G.confetti(V((i-1)*3,1.4,.2));await G.wait(.45)}$('end').hidden=false;G.say('igen',{queue:true});$('again').focus({preventScroll:true})}

$('play').onclick=begin;$('again').onclick=begin;G.hud(3);
reset();G.mood=G.moodT=1;tr.position.x=0;hero.g.position.set(1.7,0,-.3);Vx.g.position.set(2.75,0,-.3);hero.g.rotation.y=.35;Vx.g.rotation.y=.2;hero.wave=1;hero.face('laugh');hero.handR=0;Vx.hand=0;ball.g.visible=true;
G.view({at:V(.5,1.45,-.3),d:7.4,dTall:12.5,el:.1,az:-.2,tallAt:V(2.2,1.9,-.3),blur:1.1},true);
window.__spil={get s(){return{state,m1,z:+hero.g.position.z.toFixed(2),valg:opts&&opts.map(o=>o.k),fails,doorOK,dor:!!doorTap}},vaelg:k=>opts&&opts.find(o=>o.k===k).t.go(),stop:stopNow,dor:()=>{doorTap&&doorTap.go()},begin};
G.go();
