// Ka' selv (mappen hedder stadig jegkanselv). Prototype med oevebanen: se vejret, find toejet, og tag det paa i den rigtige raekkefoelge. Bygget paa Skraldeheltens motor (kit3d).
import{boot,roomlight,THREE,Snd,$,V}from'../kit3d/engine.js';
import{makeKid}from'../kit3d/kid.js';
import{std,phys,box,mesh,bake,foliage,tube}from'../skraldehelten/js/world.js';
import*as T from'../skraldehelten/js/textures.js';
const{rand,R}=T;
export const LINES={hej:'Hej! Vi skal ud at lege. Men hvad skal du have på?',regn:'Kig ud ad vinduet. Det regner. Hvad skal du have på?',sne:'Kig ud. Nu sner det! Hvad skal du have på?',tryk:'Tryk på det tøj, der passer til vejret.',
  regnbukser:'Regnbukser. Dem starter vi med.',gummistoevler:'Gummistøvler. Så får du ikke våde fødder.',regnjakke:'Regnjakke. Nu kan regnen bare komme.',flyverdragt:'Flyverdragt. Den holder dig varm.',vinterstoevler:'Vinterstøvler. De er dejligt varme.',hue:'Hue. Den holder ørerne varme.',vanter:'Vanter. Dem tager vi på til sidst.',
  nej_regn:'Så bliver du våd. Kig ud ad vinduet. Det regner.',nej_sne:'Så kommer du til at fryse. Kig ud ad vinduet. Det sner.',orden_bukser:'Regnbukserne skal på før støvlerne. Prøv igen.',orden_dragt:'Flyverdragten skal på før støvlerne. Prøv igen.',orden_vanter:'Vanterne skal på til sidst. Ellers er det svært at lyne.',
  klar_regn:'Du er klar! Ud i regnen.',klar_sne:'Du er klar! Ud i sneen.',slut:'Du kan selv! Flot klaret.',igen:'Vil du spille igen?'};
const G=boot({lines:LINES,exposure:1.0,music:{S:[[0,4,7],[7,11,14],[9,12,16],[5,9,12]],tempo:.27,root:261.6}}),{scene}=G;G.sat0=.95;G.sat1=.12;G.blur=.75;G.focY=.5;
scene.background=new THREE.Color('#cfd8e0');const LT=roomlight(G,{key:'#ffe8c8',keyI:2.6,keyP:[-3,9,10],hemi:['#fff3e0','#8a6a50',1.05],env:.55,area:12,tint:[1,.92,.8]});

// Entreen
const st=new THREE.Group(),WZ=-2.3,white=phys({color:'#fbf6ea',roughness:.4,clearcoat:.3}),wood=std({color:'#b9834d',roughness:.6}),woodD=std({color:'#7a4f2c',roughness:.65}),brass=std({color:'#e0b04c',metalness:1,roughness:.25});
{const[c,g]=T.canvas(512);for(let j=0;j<8;j++){let x=-R()*200;while(x<512){const w=140+R()*160,v=R();g.fillStyle=`hsl(${30+v*8} ${38+v*10}% ${56+v*9}%)`;g.fillRect(x,j*64,w-2,62);g.fillStyle='rgba(60,34,16,.45)';g.fillRect(x+w-2,j*64,2,64);x+=w}g.fillStyle='rgba(60,34,16,.45)';g.fillRect(0,j*64+62,512,2)}const t=T.tex(c);t.repeat.set(6,4);const f=mesh(new THREE.PlaneGeometry(30,14),phys({map:t,roughness:.5,clearcoat:.3}),0,0,4.6,false);f.rotation.x=-Math.PI/2;scene.add(f);
  const pl=T.plaster('#f0dcc0');for(const k of Object.values(pl))k.repeat.set(.3,.3);const wallM=std({...pl,roughness:.95}),W=(x0,x1,y0,y1)=>st.add(mesh(new THREE.BoxGeometry(x1-x0,y1-y0,.3),wallM,(x0+x1)/2,(y0+y1)/2,WZ-.15));
  W(-14,.7,0,9);W(3.3,4.2,0,9);W(5.8,14,0,9);W(.7,3.3,0,1.5);W(.7,3.3,3.5,9);W(4.2,5.8,3.1,9);
  const sage=phys({color:'#8fb39a',roughness:.6,clearcoat:.1});for(const[a,b]of[[-14,.55],[3.42,4.08],[5.95,14]]){st.add(mesh(box(b-a,1.15,.06,.02),sage,(a+b)/2,.6,WZ+.03));st.add(mesh(box(b-a,.08,.1,.02),white,(a+b)/2,1.2,WZ+.05));st.add(mesh(box(b-a,.16,.08,.02),white,(a+b)/2,.08,WZ+.05))}st.add(mesh(box(2.6,1.15,.06,.02),sage,2,.6,WZ+.03));st.add(mesh(box(2.9,.1,.34,.03),white,2,1.48,WZ+.1));
  // vindue
  for(const[x,y,w,h]of[[.72,2.5,.14,2.1],[3.28,2.5,.14,2.1],[2,3.5,2.7,.14],[2,1.56,2.7,.1],[2,2.5,.08,2],[2,2.7,2.56,.07]])st.add(mesh(box(w,h,.16,.03),white,x,y,WZ-.02));
  // doermaatte, billede og lampe
  st.add(mesh(box(1.5,.04,.9,.02),std({color:'#7a5a3a',roughness:1}),5,.02,-1.4));
  st.add(mesh(new THREE.CylinderGeometry(.012,.012,1.6,6),brass,.3,5.2,.2,false));st.add(mesh(new THREE.SphereGeometry(.4,28,14,0,6.2832,0,1.6),phys({color:'#f2c14e',roughness:.3,side:THREE.DoubleSide}),.3,4.45,.2));st.add(mesh(new THREE.SphereGeometry(.15,14,10),new THREE.MeshStandardMaterial({color:'#fff1cf',emissive:'#ffcf7a',emissiveIntensity:2.2}),.3,4.3,.2,false));
  // knageraekke, hattehylde og skohylde
  st.add(mesh(box(3.7,.2,.07,.03),wood,-3.03,2.5,WZ+.04));for(const x of[-4.2,-3.03,-1.86]){const p=mesh(new THREE.CylinderGeometry(.03,.03,.24,10).rotateX(Math.PI/2),brass,x,2.5,WZ+.2);st.add(p);st.add(mesh(new THREE.SphereGeometry(.05,12,10),brass,x,2.5,WZ+.33))}
  st.add(mesh(box(3.7,.07,.5,.02),wood,-3.03,3.02,WZ+.25));for(const x of[-4.75,-1.3])st.add(mesh(box(.07,.3,.42,.02),woodD,x,2.86,WZ+.22));
  st.add(mesh(box(3.7,.08,.62,.02),wood,-3.03,.14,WZ+.42));for(const x of[-4.8,-1.25])st.add(mesh(box(.08,.14,.6,.02),woodD,x,.07,WZ+.42))}
scene.add(bake(st));
// Doeren (haengslet i hoejre side)
const door=new THREE.Group();{door.position.set(5.8,0,WZ-.08);const dm=phys({color:'#2f6f8f',roughness:.35,clearcoat:.7});door.add(mesh(box(1.6,3.1,.1,.03),dm,-.8,1.55,0));for(const y of[.75,2.15])door.add(mesh(box(1.1,y<1?1.0:1.2,.04,.03),phys({color:'#28607c',roughness:.35}),-.8,y,.06));door.add(mesh(new THREE.SphereGeometry(.07,14,10),brass,-1.42,1.45,.12));scene.add(door);for(const[x,y,w,h]of[[4.16,1.55,.12,3.2],[5.84,1.55,.12,3.2],[5,3.14,1.8,.12]])scene.add(mesh(box(w,h,.2,.03),white,x,y,WZ-.02))}
// Udenfor: have, himmel, regn og sne
const OUT={};{const o=new THREE.Group();scene.add(o);OUT.sky=new THREE.MeshBasicMaterial({color:'#8e9aa6',fog:false});o.add(new THREE.Mesh(new THREE.PlaneGeometry(60,30),OUT.sky).translateZ(-16).translateY(8));
  OUT.ground=std({color:'#6aa83a',roughness:1});const gr=mesh(new THREE.PlaneGeometry(40,14),OUT.ground,2,-.01,-9.4,false);gr.rotation.x=-Math.PI/2;o.add(gr);
  OUT.leaf=[];const bark=std({color:'#6b4a35',roughness:1});o.add(tube([[1.2,0,-6.5],[1.3,1.6,-6.5],[1.1,3,-6.4]],.2,bark,10));const f1=foliage([[1.2,3.6,-6.5,1.3],[.3,3.1,-6.3,1],[2.1,3.2,-6.6,1.05]].map(a=>({c:V(a[0],a[1],a[2]),r:a[3],n:260})),.26,['#7fb23a','#93c247','#6a9f33'],false);o.add(f1);
  const hk=[];for(let x=-4;x<=10;x+=1.1)hk.push({c:V(x,.7,-8.6+rand(-.2,.2)),r:.95,n:150,sy:.9});const f2=foliage(hk,.22,['#4b8a38','#5c9c3e','#3f7a37'],false);o.add(f2);
  OUT.white=std({color:'#ffffff',roughness:.9});OUT.snow=new THREE.Group();for(const[x,y,z,r,sy]of[[1.2,4.5,-6.5,1.25,.35],[.3,3.8,-6.3,.9,.3],[2.1,3.95,-6.6,.95,.3]]){const q=mesh(new THREE.SphereGeometry(r,20,12),OUT.white,x,y,z);q.scale.y=sy;OUT.snow.add(q)}for(let x=-4;x<=10;x+=1.1){const s=mesh(new THREE.SphereGeometry(.85,14,10),OUT.white,x,1.38,-8.6);s.scale.y=.3;OUT.snow.add(s)}o.add(OUT.snow);
  // nabohus
  const hm=std({color:'#d9624c',roughness:.9});o.add(mesh(box(4.4,2.6,3,.05),std({color:'#f2e3c6',roughness:.9}),7.6,1.3,-12.5));const rf=mesh(new THREE.CylinderGeometry(.01,2.6,1.7,4,1),hm,7.6,3.45,-12.5);rf.rotation.y=Math.PI/4;rf.scale.set(1.2,1,.85);o.add(rf);OUT.roofSnow=mesh(new THREE.CylinderGeometry(.01,2.7,1.75,4,1),OUT.white,7.6,3.52,-12.5);OUT.roofSnow.rotation.y=Math.PI/4;OUT.roofSnow.scale.set(1.2,1,.85);o.add(OUT.roofSnow);
  const NR=420,rg=new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.42,.018),new THREE.MeshBasicMaterial({color:'#dfefff',transparent:true,opacity:.75}),NR),sg=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,6,5),new THREE.MeshBasicMaterial({color:'#fff'}),NR);rg.frustumCulled=sg.frustumCulled=false;o.add(rg,sg);OUT.rain=rg;OUT.sn=sg;OUT.p=Array.from({length:NR},()=>({x:rand(-5,11),y:rand(0,8),z:rand(-11,-2.75),s:rand(.7,1.3),ph:rand(6.3)}));
  // pytter og glas
  OUT.pud=new THREE.Group();for(const[x,z,s]of[[5,-4.4,.9],[2,-4.8,.7],[6.6,-5.6,.6]]){const p=mesh(new THREE.CircleGeometry(s,28),new THREE.MeshPhysicalMaterial({color:'#6d7f8c',roughness:.05,metalness:.3,transparent:true,opacity:.75}),x,.012,z,false);p.rotation.x=-Math.PI/2;p.scale.y=.6;OUT.pud.add(p)}o.add(OUT.pud);
  scene.add(mesh(new THREE.PlaneGeometry(2.5,1.95),new THREE.MeshPhysicalMaterial({color:'#cfe6f2',transparent:true,opacity:.14,roughness:.03,metalness:.1,envMapIntensity:1.5}),2,2.5,WZ-.1,false))}
const mm=new THREE.Matrix4();let weather='regn';
function setWeather(w){weather=w;const sne=w==='sne';OUT.sky.color.set(sne?'#dfe8f0':'#8996a3');OUT.ground.color.set(sne?'#f7fbff':'#5d9a36');OUT.snow.visible=OUT.roofSnow.visible=sne;OUT.rain.visible=!sne;OUT.sn.visible=sne;OUT.pud.visible=!sne;LT.hemi.color.set(sne?'#f2f7ff':'#e9eef2');LT.hemi.intensity=sne?1.15:.95;scene.background.set(sne?'#dfe8f0':'#8996a3')}
G.steps.push((dt,t)=>{const sne=weather==='sne',im=sne?OUT.sn:OUT.rain;for(let i=0;i<OUT.p.length;i++){const p=OUT.p[i];p.y-=dt*(sne?1.1*p.s:11*p.s);if(p.y<0){p.y=8;p.x=rand(-5,11)}const x=p.x+(sne?Math.sin(t*1.2+p.ph)*.3:0);mm.makeTranslation(x,p.y,p.z);im.setMatrixAt(i,mm)}im.instanceMatrix.needsUpdate=true});

// Barnet og toejet, der kan tages paa
const hero=makeKid({hero:true,top:'#3fb5a8',pants:'#8a8fa0',shoe:'#f6f2ea',hair:'#7a4a22',style:'rotter',band:'#ffd23f',star:'#fff'});hero.g.position.set(.3,0,.7);scene.add(hero.g);G.actors.push(hero);
const BASE={top:'#3fb5a8',pants:'#8a8fa0',shoe:'#f6f2ea',hand:hero.o.skin},gear={};
{const hoodM=phys({color:'#ffc400',roughness:.25,clearcoat:1,side:THREE.DoubleSide});const hood=mesh(new THREE.SphereGeometry(.47,30,18,0,6.2832,0,1.9),hoodM,0,.02,-.06);hood.rotation.x=-1.0;hood.scale.set(1.06,1.02,1.02);hood.visible=false;hero.head.add(hood);gear.hood=hood;gear.hoodM=hoodM;
  const hueM=phys({color:'#2fb56a',roughness:.8,clearcoat:0,sheen:1,sheenColor:new THREE.Color('#c9ffd9')}),hat=new THREE.Group();const dome=mesh(new THREE.SphereGeometry(.45,30,16,0,6.2832,0,1.45),hueM,0,.06,-.01);dome.scale.set(1.07,1.02,1.05);dome.rotation.x=-.18;hat.add(dome);const brim=mesh(new THREE.TorusGeometry(.44,.075,10,36).rotateX(Math.PI/2),phys({color:'#27995a',roughness:.8,clearcoat:0}),0,.13,.0);brim.rotation.x=-.18;brim.scale.set(1.07,1,1.05);hat.add(brim);hat.add(mesh(new THREE.SphereGeometry(.13,14,10),phys({color:'#fff',roughness:.9,clearcoat:0}),0,.56,-.1));hat.visible=false;hero.head.add(hat);gear.hat=hat;
  gear.shaft=[];gear.trim=[];for(const l of[hero.lL,hero.lR]){const s=mesh(new THREE.CylinderGeometry(.165,.15,.3,20),hero.M.shoe,0,-.2,0);s.visible=false;l.add(s);gear.shaft.push(s);const t=mesh(new THREE.TorusGeometry(.165,.05,8,20).rotateX(Math.PI/2),phys({color:'#fff3dc',roughness:.95,clearcoat:0}),0,-.06,0);t.visible=false;l.add(t);gear.trim.push(t)}}
const worn=new Set();
function wear(id,on=true){on?worn.add(id):worn.delete(id);const M=hero.M,w=k=>worn.has(k),rain=(m,c,gl)=>{m.color.set(c);m.roughness=gl?.25:.7;m.clearcoat=gl?1:.05;m.sheen=gl?0:1};
  const fly=w('flyverdragt'),jak=w('regnjakke'),buk=w('regnbukser'),gum=w('gummistoevler'),vin=w('vinterstoevler');
  for(const m of[M.top,M.arm])rain(m,fly?'#d6453a':jak?'#ffc400':BASE.top,jak);M.topD.color.set(fly?'#a8322a':jak?'#e0a800':'#2f8c82');rain(M.pants,fly?'#d6453a':buk?'#2f6fd0':BASE.pants,buk&&!fly);rain(M.shoe,gum?'#e8483a':vin?'#7a5230':BASE.shoe,true);M.hand.color.set(w('vanter')?'#2fb56a':BASE.hand);
  const puff=fly?1.14:jak?1.06:1;hero.torso.scale.set(puff,1,.86*puff);for(const a of[hero.aL,hero.aR]){a.userData.sl.forEach(m=>m.scale.set(puff*(fly?1.1:1),1,puff*(fly?1.1:1)));a.userData.h.scale.setScalar(w('vanter')?1.28:1)}for(const l of[hero.lL,hero.lR])l.userData.m1.scale.set(fly?1.18:buk?1.1:1,1,fly?1.18:buk?1.1:1);
  gear.hood.visible=jak;gear.hat.visible=w('hue');gear.shaft.forEach(s=>s.visible=gum||vin);gear.trim.forEach(s=>s.visible=vin)}

// Toejet paa knagerne
const ext=(pts,sx,sy,d,m)=>{const s=new THREE.Shape();pts.forEach(([a,b],i)=>i?s.lineTo(a*sx,b*sy):s.moveTo(a*sx,b*sy));return mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.035,bevelThickness:.035,bevelSegments:3,curveSegments:8}),m)};
const items={},COL=[-4.2,-3.03,-1.86];
function item(id,x,y,build,need){const g=new THREE.Group(),i=new THREE.Group();g.add(i);build(i);i.scale.setScalar(1.22);g.position.set(x,y,WZ+.34);scene.add(g);items[id]={id,g,i,home:V(x,y,WZ+.34),ph:rand(6),busy:false,cy:need}}
{const gl=c=>phys({color:c,roughness:.25,clearcoat:1}),so=c=>phys({color:c,roughness:.85,clearcoat:0,sheen:1,sheenColor:new THREE.Color('#fff')});
  const JK=[[-.5,0],[-.18,0],[-.1,-.08],[.1,-.08],[.18,0],[.5,0],[.74,-.36],[.54,-.48],[.42,-.34],[.42,-1],[-.42,-1],[-.42,-.34],[-.54,-.48],[-.74,-.36]];
  item('flyverdragt',COL[0],2.42,i=>{const m=so('#d6453a');i.add(ext([[-.5,0],[-.16,0],[-.08,-.07],[.08,-.07],[.16,0],[.5,0],[.74,-.34],[.54,-.46],[.42,-.34],[.42,-.8],[.44,-1.5],[.08,-1.5],[0,-.95],[-.08,-1.5],[-.44,-1.5],[-.42,-.8],[-.42,-.34],[-.54,-.46],[-.74,-.34]],.56,.72,.1,m));i.add(mesh(box(.035,.6,.03,.01),std({color:'#fff3dc'}),0,-.36,.15));const h=mesh(new THREE.SphereGeometry(.2,18,12),m,0,.05,.05);h.scale.set(1,.8,.6);i.add(h);for(const s of[-1,1])i.add(mesh(box(.2,.06,.03,.01),std({color:'#e9eef0',metalness:.3,roughness:.3}),s*.13,-.98,.15))},-.6);
  item('regnjakke',COL[1],2.42,i=>{const m=gl('#ffc400');i.add(ext(JK,.6,.92,.09,m));i.add(mesh(box(.03,.8,.03,.01),gl('#e0a800'),0,-.5,.14));const h=mesh(new THREE.SphereGeometry(.21,18,12),m,0,.06,.05);h.scale.set(1,.85,.6);i.add(h);for(const y of[-.3,-.52,-.74])i.add(mesh(new THREE.SphereGeometry(.03,8,6),gl('#2f6fd0'),.06,y,.15))},-.45);
  item('regnbukser',COL[2],2.42,i=>{const m=gl('#2f6fd0');const b=ext([[-.38,0],[.38,0],[.42,-1],[.08,-1],[0,-.4],[-.08,-1],[-.42,-1]],.62,.86,.09,m);b.position.y=-.3;i.add(b);for(const s of[-1,1]){const q=mesh(box(.05,.36,.03,.01),gl('#ffc400'),s*.09,-.14,.06);q.rotation.z=s*.28;i.add(q)}},-.7);
  item('hue',COL[0],3.06,i=>{const m=so('#2fb56a');i.add(mesh(new THREE.SphereGeometry(.24,22,14,0,6.2832,0,1.6),m,0,.06,0));i.add(mesh(new THREE.TorusGeometry(.235,.06,10,28).rotateX(Math.PI/2),so('#27995a'),0,.08,0));i.add(mesh(new THREE.SphereGeometry(.09,12,10),so('#ffffff'),0,.34,0))},.18);
  item('vanter',COL[1],3.06,i=>{const m=so('#2fb56a');for(const s of[-1,1]){const a=mesh(new THREE.SphereGeometry(.14,16,12),m,s*.17,.2,0);a.scale.set(.85,1.3,.6);a.rotation.z=-s*.2;i.add(a);const th=mesh(new THREE.SphereGeometry(.06,10,8),m,s*.31,.16,0);th.scale.y=1.4;th.rotation.z=-s*.7;i.add(th);i.add(mesh(new THREE.CylinderGeometry(.11,.12,.09,14),so('#ffffff'),s*.14,.05,0))}},.18);
  item('solhat',COL[2],3.06,i=>{const m=std({color:'#e9c77a',roughness:.9});i.add(mesh(new THREE.CylinderGeometry(.36,.38,.03,28),m,0,.05,0));i.add(mesh(new THREE.SphereGeometry(.2,20,12,0,6.2832,0,1.6),m,0,.06,0));i.add(mesh(new THREE.CylinderGeometry(.205,.205,.06,24),gl('#e8483a'),0,.1,0))},.15);
  const boots=(i,m,h,trim)=>{for(const s of[-1,1]){const b=new THREE.Group();b.add(mesh(new THREE.CylinderGeometry(.12,.11,h,18),m,0,h/2+.08,0));const t=mesh(new THREE.SphereGeometry(.13,16,12),m,0,.1,.08);t.scale.set(.95,.75,1.5);b.add(t);b.add(mesh(box(.25,.05,.42,.02),std({color:'#3a2c20'}),0,.025,.07));if(trim)b.add(mesh(new THREE.TorusGeometry(.125,.045,8,18).rotateX(Math.PI/2),phys({color:'#fff3dc',roughness:.95,clearcoat:0}),0,h+.08,0));b.position.x=s*.17;b.rotation.y=s*.12;i.add(b)}};
  item('vinterstoevler',COL[0],.19,i=>boots(i,so('#7a5230'),.34,true),.25);item('gummistoevler',COL[1],.19,i=>boots(i,gl('#e8483a'),.4),.25);
  item('sandaler',COL[2],.19,i=>{for(const s of[-1,1]){const b=new THREE.Group();b.add(mesh(box(.22,.05,.42,.03),std({color:'#b9834d'}),0,.03,.05));for(const z of[-.02,.16])b.add(mesh(new THREE.TorusGeometry(.1,.022,8,16,Math.PI),gl('#ff8a3c'),0,.05,z));b.position.x=s*.16;b.rotation.y=s*.12;i.add(b)}},.1)}
const ROUNDS=[{w:'regn',need:['regnbukser','gummistoevler','regnjakke'],col:'#2f6fd0'},{w:'sne',need:['flyverdragt','vinterstoevler','hue','vanter'],col:'#d6453a'}];
const WIDE={at:V(.2,1.62,-.7),half:5.05,minD:8.6,el:.07,tallHalf:3.4,tallAt:V(-1.3,1.7,-.7),tallEl:.1,still:true},WIN={at:V(2,2.45,WZ),d:5.4,dTall:8,el:.02,az:-.12,still:true,blur:.6},DOORV={at:V(4.6,1.25,-2.6),d:7.6,dTall:11,el:.08,az:-.25,blur:.6};
let state='title',round=0,choosing=false,idle=0,fails=0,quiet=0;
const nextOK=()=>{const r=ROUNDS[round];return r.need.find(k=>!worn.has(k)&&order(k)===null)};
function order(id){if(id==='gummistoevler'&&!worn.has('regnbukser'))return'orden_bukser';if(id==='vinterstoevler'&&!worn.has('flyverdragt'))return'orden_dragt';if(id==='vanter'&&ROUNDS[round].need.some(k=>k!=='vanter'&&!worn.has(k)))return'orden_vanter';return null}
let done=null;
async function pick(it){if(!choosing||G.locked||it.busy||worn.has(it.id))return;const r=ROUNDS[round],id=G.run;idle=0;quiet=0;
  if(!r.need.includes(it.id)||order(it.id)){G.locked=true;fails++;Snd.sfx.no();hero.shake=1;hero.face('flat');G.say(r.need.includes(it.id)?order(it.id):'nej_'+r.w);G.tween(.6,k=>{it.i.rotation.z=Math.sin(k*18)*.22*(1-k)});await G.wait(1.5);hero.shake=0;hero.face('smile');G.locked=false;idle=6;return}
  G.locked=true;it.busy=true;Snd.sfx.pick();G.say(it.id);const a=it.g.position.clone(),b=hero.g.position.clone().setY(1.1);b.z+=.3;await G.tween(.6,k=>{it.g.position.lerpVectors(a,b,k);it.g.position.y+=Math.sin(k*3.14)*.7;it.g.scale.setScalar(1-k*.35);it.g.rotation.y=k*6.283},'io');it.g.visible=false;
  Snd.sfx.zip();G.burst(hero.g.position.clone().setY(1.1),22,['#fff',r.col,'#ffd23f'],{v:2.4,up:3.4,life:.9});wear(it.id);const y0=hero.g.rotation.y;hero.joy=.5;await G.tween(.55,k=>hero.g.rotation.y=y0+k*6.2832,'io');hero.g.rotation.y=y0;hero.joy=0;Snd.sfx.good(worn.size);it.busy=false;fails=0;
  if(r.need.every(k=>worn.has(k))){choosing=false;await G.wait(1.7);done()}else{await G.wait(.5);G.locked=false}}
for(const k in items){const it=items[k];G.tap(it.home,()=>pick(it),{y:it.cy,r:.6})}
addEventListener('keydown',e=>{const k=Object.keys(items)['123456789'.indexOf(e.key)];if(k)pick(items[k])});
G.steps.push((dt,t)=>{for(const k in items){const it=items[k];if(!it.busy&&it.g.visible){const hot=choosing&&!G.locked;it.i.rotation.y=Math.sin(t*1.6+it.ph)*(hot?.16:.05);it.i.position.y=hot?Math.abs(Math.sin(t*2.2+it.ph))*.035:0}}
  if(choosing&&!G.locked){idle+=dt;if(!Snd.talking())quiet+=dt;const n=nextOK();G.hint=idle>(fails?1.5:7)&&n?V(items[n].home.x,items[n].home.y+items[n].cy+.25,items[n].home.z):null;if(quiet>12){quiet=0;G.say('tryk')}}else if(!choosing)G.hint=null});

function racks(){for(const k in items){const it=items[k];it.g.visible=true;it.g.position.copy(it.home);it.g.scale.setScalar(1);it.g.rotation.set(0,0,0);it.i.rotation.set(0,0,0);it.busy=false}}
function reset(){G.clear();G.locked=true;G.hint=null;choosing=false;round=0;fails=0;idle=0;G.moodT=0;G.mood=0;worn.clear();wear('x',false);racks();Object.assign(hero,{speed:0,joy:0,wave:0,shake:0,look:0,reach:0});hero.face('smile');hero.g.position.set(.3,0,.7);hero.g.rotation.y=0;door.rotation.y=0;setWeather('regn');for(let i=0;i<2;i++)G.dot(i);$('end').hidden=true}
async function begin(){Snd.start();Snd.sfx.pop();reset();$('title').hidden=true;$('hud').hidden=false;state='play';G.view(WIDE);G.say('hej');await G.wait(3.9);for(round=0;round<ROUNDS.length;round++)await runde(ROUNDS[round]);finale()}
async function runde(r){setWeather(r.w);G.view(WIN);hero.look=.9;G.say(r.w);if(r.w==='regn')Snd.sfx.rain();await G.wait(3.6);hero.look=0;G.view(WIDE);await G.wait(.9);choosing=true;G.locked=false;idle=0;quiet=0;await new Promise(q=>done=q);
  G.locked=true;hero.joy=1;hero.face('laugh');Snd.sfx.win();G.say('klar_'+r.w);G.dot(round,r.col);G.moodT=(round+1)/2;G.confetti(hero.g.position.clone().setY(1.4),30);await G.wait(1.5);hero.joy=0;
  // ud ad doeren
  G.view(DOORV);Snd.sfx.door();G.tween(.7,k=>door.rotation.y=-k*1.75);await G.walk(hero,V(4.9,0,-1.3),{speed:3.6});await G.walk(hero,V(4.9,0,-4.4),{speed:3.2});hero.g.rotation.y=.25;hero.joy=1;for(let i=0;i<3;i++){Snd.sfx.bump();G.burst(hero.g.position.clone().setY(.1),16,r.w==='sne'?['#fff','#eaf4ff']:['#9fc4e8','#dfefff'],{v:2.2,up:3.5,life:.8});await G.wait(.55)}
  if(round===ROUNDS.length-1)return;await G.wait(.4);hero.joy=0;hero.face('smile');await G.walk(hero,V(4.9,0,-1.3),{speed:3.6});G.tween(.6,k=>door.rotation.y=-(1-k)*1.75);G.view(WIDE);await G.walk(hero,V(.3,0,.7),{speed:3.8});hero.g.rotation.y=0;Snd.sfx.zip();G.burst(hero.g.position.clone().setY(1.1),20,['#fff','#ffd23f'],{v:2.4,up:3.4,life:.8});worn.clear();wear('x',false);racks();await G.wait(.8)}
async function finale(){state='end';G.say('slut');for(let i=0;i<4;i++){G.confetti(V(4.9+(i%2?1.1:-1.1),1.6,-3.6));await G.wait(.55)}$('end').hidden=false;G.say('igen',{queue:true});$('again').focus({preventScroll:true})}

$('play').onclick=begin;$('again').onclick=begin;G.hud(2);
reset();G.mood=G.moodT=1;wear('regnjakke');wear('gummistoevler');wear('regnbukser');items.regnjakke.g.visible=items.gummistoevler.g.visible=items.regnbukser.g.visible=false;hero.g.position.set(1.0,0,1.5);hero.g.rotation.y=.3;hero.wave=1;hero.face('laugh');
G.view({at:V(-.3,1.3,.6),d:6.6,dTall:10.5,el:.06,az:-.1,tallAt:V(.9,1.2,.6),still:true,blur:.9},true);
window.__spil={get s(){return{state,round,choosing,locked:G.locked,worn:[...worn],next:choosing?nextOK():null,fails}},tag:k=>{pick(items[k])},items,begin};
G.go();
