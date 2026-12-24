// Musen paa biblioteket. Prototype med oevebanen: hold for at liste, slip naar nogen kigger op. Bygget paa Skraldeheltens motor (kit3d).
import{boot,roomlight,THREE,Snd,$,V}from'../kit3d/engine.js';
import{makeKid}from'../kit3d/kid.js';
import{std,phys,box,mesh,bake,tube}from'../skraldehelten/js/world.js';
import{blobShadow}from'../skraldehelten/js/cast.js';
import*as T from'../skraldehelten/js/textures.js';
const{rand,R}=T;
export const LINES={hej:'Hej! Musen skal aflevere sin bog. Men tys! De andre læser.',hold:'Hold fingeren nede, så lister musen.',slip:'Slip, når nogen kigger op.',shh:'Tys! Musen larmede. Prøv igen.',godt:'Godt! Du stod helt stille.',videre:'Nu læser de igen. List videre.',
  slut:'Sådan! Bogen er afleveret, og ingen blev forstyrret.',igen:'Vil du spille igen?'};
const G=boot({lines:LINES,exposure:.98,music:{S:[[0,3,7],[5,8,12],[7,10,14],[0,3,7]],tempo:.42,vol:.16,root:196}}),{scene}=G;G.sat0=.95;G.sat1=.15;G.blur=.9;
scene.background=new THREE.Color('#1c130e');roomlight(G,{key:'#ffdcae',keyI:2.3,keyP:[-4,10,9],hemi:['#ffe6c4','#5a3c28',.75],env:.45,area:15});scene.fog=new THREE.Fog('#2a1a12',34,90);

// Rummet
const st=new THREE.Group(),wood=std({color:'#8a5a34',roughness:.6}),woodD=std({color:'#5e3a22',roughness:.65}),woodL=std({color:'#b9834d',roughness:.55}),brass=std({color:'#e0b04c',metalness:1,roughness:.25});
{const[c,g]=T.canvas(512);for(let j=0;j<8;j++){let x=-R()*200;while(x<512){const w=140+R()*160,v=R();g.fillStyle=`hsl(${26+v*8} ${42+v*10}% ${34+v*9}%)`;g.fillRect(x,j*64,w-2,62);g.fillStyle='rgba(30,14,6,.5)';g.fillRect(x+w-2,j*64,2,64);x+=w}g.fillStyle='rgba(30,14,6,.5)';g.fillRect(0,j*64+62,512,2)}for(let i=0;i<900;i++){g.strokeStyle=`rgba(${R()<.5?'60,30,10':'255,220,170'},.06)`;g.beginPath();const y=R()*512,x=R()*512;g.moveTo(x,y);g.lineTo(x+40+R()*90,y+R()*3);g.stroke()}
  const t=T.tex(c);t.repeat.set(7,5);const f=mesh(new THREE.PlaneGeometry(44,26),phys({map:t,roughness:.42,clearcoat:.35,clearcoatRoughness:.4}),0,0,4,false);f.rotation.x=-Math.PI/2;scene.add(f);
  // loeber
  const[c2,g2]=T.canvas(256,256);g2.fillStyle='#8f2231';g2.fillRect(0,0,256,256);g2.fillStyle='#d7a64a';g2.fillRect(0,14,256,8);g2.fillRect(0,234,256,8);g2.fillStyle='#6f1726';for(let i=0;i<4;i++){g2.beginPath();g2.moveTo(i*64+32,60);g2.lineTo(i*64+60,128);g2.lineTo(i*64+32,196);g2.lineTo(i*64+4,128);g2.fill()}g2.fillStyle='#d7a64a';for(let i=0;i<4;i++){g2.beginPath();g2.arc(i*64+32,128,9,0,7);g2.fill()}const d=g2.getImageData(0,0,256,256);for(let i=0;i<d.data.length;i+=4){const k=(R()-.5)*26;d.data[i]+=k;d.data[i+1]+=k;d.data[i+2]+=k}g2.putImageData(d,0,0);const t2=T.tex(c2);t2.repeat.set(12,1);
  const rug=mesh(new THREE.PlaneGeometry(22,1.9),std({map:t2,roughness:1}),0,.012,1.25,false);rug.rotation.x=-Math.PI/2;scene.add(rug);
  // bagvaeg og reoler med boeger
  const wall=mesh(new THREE.PlaneGeometry(44,12),std({color:'#2e4a40',roughness:.95}),0,6,-4.4,false);scene.add(wall);
  const cols=['#8f2231','#b5462f','#d7a64a','#2f5d50','#274b6b','#5b3a6b','#c9b79a','#7a4a2b','#3d6b4f','#a8643c','#1f3550','#e0c98f'],N=1500,bk=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),std({roughness:.7}),N),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),cc=new THREE.Color();let n=0;
  for(let u=-6;u<=5;u++){const x0=u*2.6;st.add(mesh(box(.14,4.5,.5,.02),woodD,x0,2.25,-4.05));for(let r=0;r<6;r++){const y=.14+r*.72;st.add(mesh(box(2.6,.07,.48,.01),wood,x0+1.3,y,-4.05));if(r===5)break;let x=x0+.12;while(x<x0+2.5&&n<N){const w=.06+R()*.1,h=.4+R()*.24,lean=R()<.06?.22:0;if(R()<.05){x+=.3;continue}e.set(0,0,-lean);q.setFromEuler(e);m.compose(V(x+w/2+lean*.2,y+.035+h/2,-4.0+R()*.05),q,V(w,h,.32));bk.setMatrixAt(n,m);bk.setColorAt(n,cc.set(cols[R()*cols.length|0]).offsetHSL(0,0,(R()-.5)*.08));n++;x+=w+.008+lean*.25}}}
  bk.count=n;bk.castShadow=bk.receiveShadow=true;scene.add(bk);st.add(mesh(box(34,.3,.6,.05),woodD,0,4.5,-4.05));st.add(mesh(box(34,.14,.5,.03),woodD,0,.07,-4.0));
  // pendler
  const glow=new THREE.MeshStandardMaterial({color:'#fff1cf',emissive:'#ffc46a',emissiveIntensity:2.4});for(const x of[-6.6,-1.4,3.6,8.4]){st.add(mesh(new THREE.CylinderGeometry(.012,.012,2.4,6),brass,x,6.2,-1.6,false));const sh=mesh(new THREE.SphereGeometry(.42,28,14,0,6.2832,0,1.6),phys({color:'#24503f',roughness:.25,side:THREE.DoubleSide}),x,5.0,-1.6);st.add(sh);st.add(mesh(new THREE.SphereGeometry(.16,16,12),glow,x,4.85,-1.6,false))}}
// Borde med laesere
const RX=[-3.8,1.0,5.8],readers=[];
const eyeTex=['#33c46c','#ffc933','#ff4a3d'].map((col,i)=>{const[c,g]=T.canvas(128);g.fillStyle=col;g.beginPath();g.arc(64,64,58,0,7);g.fill();g.strokeStyle='#fff';g.lineWidth=8;g.stroke();g.lineCap='round';g.lineWidth=9;if(i===0){g.beginPath();g.arc(64,52,30,.5,2.64);g.stroke();for(const a of[.9,1.57,2.24]){g.beginPath();g.moveTo(64+Math.cos(a)*32,52+Math.sin(a)*32);g.lineTo(64+Math.cos(a)*43,52+Math.sin(a)*43);g.stroke()}}else{g.fillStyle='#fff';g.beginPath();g.ellipse(64,64,36,i===1?13:25,0,0,7);g.fill();g.fillStyle='#1d0f0a';g.beginPath();g.arc(64,64,i===1?10:15,0,7);g.fill()}return T.tex(c,{rep:false})});
RX.forEach((x,i)=>{const tb=new THREE.Group();tb.add(mesh(box(2.5,.1,1.15,.04),woodL,0,1.0,0));for(const a of[-1,1])for(const b of[-1,1])tb.add(mesh(box(.1,1,.1,.02),woodD,a*1.1,.5,b*.45));tb.add(mesh(box(2.3,.62,.06,.02),woodD,0,.66,.5));
  // lampe og bogstak
  const lx=i===1?-.85:.85;tb.add(mesh(new THREE.CylinderGeometry(.16,.19,.05,20),brass,lx,1.08,-.2));tb.add(mesh(new THREE.CylinderGeometry(.018,.018,.42,8),brass,lx,1.3,-.2));const shd=mesh(new THREE.CylinderGeometry(.13,.13,.52,20,1,false,0,Math.PI).rotateZ(Math.PI/2).rotateX(-.6),phys({color:'#1f7a55',roughness:.2,clearcoat:1,side:THREE.DoubleSide}),lx,1.56,-.16);tb.add(shd);tb.add(mesh(box(.4,.03,.08,.01),new THREE.MeshStandardMaterial({color:'#fff1cf',emissive:'#ffcf7a',emissiveIntensity:3}),lx,1.5,-.14,false));
  for(let k=0;k<3;k++){const b=mesh(box(.5-k*.04,.085,.36,.015),std({color:['#8f2231','#274b6b','#d7a64a'][(k+i)%3],roughness:.6}),-lx*.95,1.09+k*.09,-.1);b.rotation.y=(k-1)*.25;tb.add(b)}
  tb.position.set(x,0,-.55);st.add(tb);const ch=new THREE.Group();ch.add(mesh(box(.8,.08,.75,.03),wood,0,.6,0));ch.add(mesh(box(.8,.9,.08,.03),wood,0,1.15,-.36));for(const a of[-1,1])for(const b of[-1,1])ch.add(mesh(box(.07,.6,.07,.02),woodD,a*.34,.3,b*.3));ch.position.set(x,0,-1.55);st.add(ch);
  const pl=new THREE.PointLight('#ffc27a',7,6.5,1.7);pl.position.set(x+lx,1.9,.1);scene.add(pl);
  const k=makeKid([{hair:'#c8572a',style:'rotter',top:'#2f8fe0',pants:'#4a4a6a',band:'#ffd23f'},{skin:'#b9774a',hair:'#1d1512',style:'kroel',top:'#ffc933',pants:'#2f7d5a'},{adult:true,s:1.02,hair:'#8a8a8a',style:'knold',top:'#8f2231',pants:'#2a2a3a',skin:'#f3c4a0',band:'#d7a64a'}][i]);k.g.position.set(x,i===2?.14:.46,-1.5);k.sit=1;k.read=1;scene.add(k.g);G.actors.push(k);
  const bg=new THREE.Group();const cov=phys({color:['#e8483a','#22b573','#274b6b'][i],roughness:.4});bg.add(mesh(box(.62,.44,.035,.012),cov,0,0,0));bg.add(mesh(box(.56,.4,.05,.01),std({color:'#fff8e6'}),0,0,-.03));bg.position.set(0,k.LH+k.TH*.62,.58);bg.rotation.x=-.5;k.body.add(bg);
  const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:eyeTex[0],depthWrite:false}));sp.scale.setScalar(.8);sp.position.set(x,i===2?2.95:2.5,-1.4);scene.add(sp);
  readers.push({k,x,bg,sp,st:'read',t:3,lookT:0,tell:i===0?1.25:i===1?1.0:.8,look:i===2?1.7:1.5,rd:i===2?[1.8,3]:[2.4,3.8]})});
// Smaa ting i forgrunden og musens bibliotek
const CP=[-7.6,-6.3,-1.5,3.3],GOAL=8.7;
{const stack=(x,z,n,s=1)=>{for(let k=0;k<n;k++){const b=mesh(box(.62*s,.11*s,.44*s,.02),std({color:['#274b6b','#8f2231','#d7a64a','#2f5d50','#5b3a6b'][(k+Math.round(x*3+90))%5],roughness:.6}),x,.06*s+k*.115*s,z);b.rotation.y=rand(-.4,.4);st.add(b)}};stack(-6.3,.1,4);stack(-1.5,.05,5);stack(3.3,.1,3);stack(-4.6,3.3,6,1.3);stack(2.2,3.5,4,1.3);stack(7.3,3.4,7,1.3);stack(-9.4,3.2,5,1.3);
  // musehul til venstre og musens lille reol til hoejre
  const ml=new THREE.Group();ml.add(mesh(box(1.5,1.3,.34,.05),woodL,0,.65,0));for(let r=0;r<3;r++){ml.add(mesh(box(1.36,.04,.3,.01),woodD,0,.1+r*.4,.04));let x=-.6;while(x<.56){const w=.05+R()*.05,h=.2+R()*.12;if(!(r===1&&x>-.12&&x<.12))ml.add(mesh(box(w,h,.2,.008),std({color:['#8f2231','#d7a64a','#2f5d50','#274b6b','#e8483a','#5b3a6b'][R()*6|0],roughness:.6}),x+w/2,.12+r*.4+h/2,.08));x+=w+.012}}ml.add(mesh(new THREE.SphereGeometry(.07,12,10),new THREE.MeshStandardMaterial({color:'#fff1cf',emissive:'#ffc46a',emissiveIntensity:3}),.0,1.42,.05,false));ml.add(mesh(new THREE.ConeGeometry(.2,.2,16,1,true),phys({color:'#e8483a',side:THREE.DoubleSide}),0,1.47,.05));ml.position.set(GOAL+.5,0,.55);ml.rotation.y=-.5;st.add(ml);const gl=new THREE.PointLight('#ffc27a',5,4.5,1.7);gl.position.set(GOAL+.2,1.5,1.2);scene.add(gl)}
scene.add(bake(st));
const slot=mesh(box(.07,.26,.2,.008),phys({color:'#e8483a',roughness:.4}),GOAL+.42,.65,.86);slot.rotation.y=-.5;slot.visible=false;scene.add(slot);

// Musen
const mouse=(()=>{const g=new THREE.Group(),b=new THREE.Group();g.add(b);const fur=phys({color:'#a9906f',roughness:.85,clearcoat:0,sheen:1,sheenColor:new THREE.Color('#f5e2c4'),sheenRoughness:.6}),bel=phys({color:'#f3e3c8',roughness:.85,clearcoat:0}),pink=phys({color:'#ff9fb0',roughness:.5}),eye=phys({color:'#1d0f0a',roughness:.08,clearcoat:1}),wh=new THREE.MeshBasicMaterial({color:'#fff'});
  const body=mesh(new THREE.SphereGeometry(.3,28,22),fur,0,.36,0);body.scale.set(.95,1.18,.9);b.add(body);const be=mesh(new THREE.SphereGeometry(.24,24,18),bel,0,.33,.1);be.scale.set(.85,1.1,.7);b.add(be);
  const head=new THREE.Group();head.position.set(0,.82,.04);b.add(head);const hs=mesh(new THREE.SphereGeometry(.27,28,22),fur);hs.scale.set(1.02,.94,.98);head.add(hs);const sn=mesh(new THREE.ConeGeometry(.15,.3,20),fur,0,-.05,.27);sn.rotation.x=Math.PI/2;head.add(sn);head.add(mesh(new THREE.SphereGeometry(.05,12,10),pink,0,-.05,.43));
  const ears=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.23,.2,-.02);const o=mesh(new THREE.SphereGeometry(.19,22,16),fur);o.scale.z=.22;e.add(o);const i=mesh(new THREE.SphereGeometry(.14,20,14),pink,0,0,.03,false);i.scale.z=.14;e.add(i);e.rotation.y=s*.35;head.add(e);ears.push(e);const y=mesh(new THREE.SphereGeometry(.05,14,10),eye,s*.115,.04,.225,false);y.scale.set(.85,1.15,.6);head.add(y);head.add(mesh(new THREE.SphereGeometry(.015,8,6),wh,s*.115+.015,.065,.262,false));y.userData.s=1;ears.y=ears.y||[];ears.y.push(y);
    for(const a of[-.25,0,.25]){const w=mesh(new THREE.CylinderGeometry(.004,.004,.3,4),wh,s*.2,-.06+a*.12,.33,false);w.rotation.z=Math.PI/2+s*a;w.rotation.y=s*.5;head.add(w)}}
  const arms=[],legs=[];for(const s of[-1,1]){const a=new THREE.Group();a.position.set(s*.22,.56,.06);a.add(mesh(new THREE.CapsuleGeometry(.05,.16,4,10),fur,0,-.1,0));a.add(mesh(new THREE.SphereGeometry(.06,10,8),pink,0,-.22,0));b.add(a);arms.push(a);const l=new THREE.Group();l.position.set(s*.13,.1,0);const f=mesh(new THREE.SphereGeometry(.09,12,10),pink,0,-.05,.07);f.scale.set(.8,.5,1.6);l.add(f);b.add(l);legs.push(l)}
  const tailM=phys({color:'#e89aa6',roughness:.6}),tail=mesh(new THREE.BufferGeometry(),tailM);b.add(tail);
  const book=new THREE.Group();book.add(mesh(box(.3,.38,.07,.015),phys({color:'#e8483a',roughness:.4})));book.add(mesh(box(.26,.34,.08,.01),std({color:'#fff8e6'}),.02,0,0));book.position.set(0,.5,.3);book.rotation.x=-.15;b.add(book);
  g.add(blobShadow(.5,.55));g.scale.setScalar(1.25);
  const o={g,b,head,book,t:0,ph:0,v:0,freeze:0,scare:0,joy:0,update(dt){o.t+=dt;const mv=Math.min(1,o.v/1.2);o.ph+=dt*11*mv;const s=Math.sin(o.ph),fz=o.freeze;
    b.position.y=Math.abs(s)*.05*mv+o.scare*.35*Math.sin(Math.min(1,o.scare)*3.14)+o.joy*Math.abs(Math.sin(o.t*8))*.3;b.rotation.x=.16*mv-.1*fz;b.rotation.z=s*.06*mv;legs[0].rotation.x=s*.8*mv;legs[1].rotation.x=-s*.8*mv;legs[0].position.y=.1+Math.max(0,s)*.07*mv;legs[1].position.y=.1+Math.max(0,-s)*.07*mv;
    for(let i=0;i<2;i++){const q=i?-1:1;arms[i].rotation.x=-1.25+o.joy*-1.6;arms[i].rotation.z=q*(-.5+o.joy*1.4);ears[i].rotation.z=q*(-.15-fz*.35+Math.sin(o.t*2+i)*.04);ears.y[i].scale.y=1.15*(1+fz*.35)}
    head.rotation.x=-.08*mv+fz*-.12;head.rotation.y=fz?Math.sin(o.t*1.3)*.0:Math.sin(o.t*.9)*.12*(1-mv);
    const pts=[];for(let i=0;i<=8;i++){const k=i/8;pts.push(V(Math.sin(o.t*3+k*4)*.08*k*(1-fz),.22+k*k*(.5+fz*.5)+Math.sin(k*3)*.1,-.26-k*.55*(1-fz*.5)))}tail.geometry.dispose();tail.geometry=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),16,.022,6)}};
  scene.add(g);G.actors.push(o);return o})();
const SIDE=Math.PI/2-.55;
const PLAY={at:()=>V(THREE.MathUtils.clamp(mouse.g.position.x+1.3,-6.4,7.2),1.05,-.1),half:4.2,minD:9.4,el:.2,tallEl:.3,tallHalf:3.1,foc:.5};
let state='title',hold=false,stun=0,cp=0,zone=-1,passed=0,taught=0,held=0,idle=0,stillOK=false,tip=0;
G.onDown=()=>{hold=true};G.onUp=()=>{hold=false};addEventListener('keydown',e=>{if(e.key===' '){hold=true;e.preventDefault()}});addEventListener('keyup',e=>{if(e.key===' ')hold=false});

function caught(r){stun=2.3;zone=-1;Snd.sfx.shh();Snd.sfx.squeak();G.say('shh');r.k.shh=1;r.k.face('oh');r.st='shh';r.t=1.9;mouse.scare=.01;G.shake=.06;const x0=mouse.g.position.x,x1=CP[cp];G.tween(.45,k=>mouse.scare=k).then(()=>{mouse.scare=0;mouse.g.rotation.y=-SIDE;mouse.v=3;return G.tween(.9,k=>mouse.g.position.x=x0+(x1-x0)*k)}).then(()=>{mouse.v=0;mouse.g.rotation.y=SIDE})}
G.steps.push((dt,t)=>{if(state!=='play')return;const mx=mouse.g.position.x;stun=Math.max(0,stun-dt);const go=hold&&!stun;
  // laeserne
  let zn=-1;readers.forEach((r,i)=>{if(Math.abs(mx-r.x)<2.4)zn=i});if(stun)zn=-1;if(zn!==zone){zone=zn;if(zn>=0){const r=readers[zn];if(r.st!=='shh'){r.st='read';r.t=taught?rand(.5,1.3):.9}}}
  for(const[i,r]of readers.entries()){r.t-=dt;const k=r.k;if(r.st==='read'){k.read+=(1-k.read)*Math.min(1,dt*6);k.look*=1-Math.min(1,dt*6);k.shh=Math.max(0,k.shh-dt*3);if(r.t<=0){r.st='tell';r.t=r.tell*(taught?1:1.5);if(i===zone){Snd.sfx.rustle();if(!taught)G.say('slip')}}}
    else if(r.st==='tell'){k.read+=(.55-k.read)*Math.min(1,dt*5);if(r.t<=0){r.st='look';r.t=r.look;r.lookT=0;k.face('flat')}}
    else if(r.st==='look'){r.lookT+=dt;k.read+=(.22-k.read)*Math.min(1,dt*8);k.look=Math.sin(r.lookT*3.2)*.55+(mx-r.x)*.12;if(i===zone&&go&&r.lookT>.16){caught(r);return}if(r.t<=0){r.st='read';r.t=rand(...r.rd);k.face('smile');if(i===zone&&!stun){if(!taught){taught=1;G.say('godt');Snd.sfx.good(1)}else if(taught===1&&!Snd.talking()){taught=2;G.say('videre')}}}}
    else if(r.st==='shh'){k.read+=(.2-k.read)*Math.min(1,dt*8);k.look=(mouse.g.position.x-r.x)*.2;if(r.t<=0){r.st='read';r.t=3.2;k.face('smile')}}
    const s=r.st==='read'?0:r.st==='tell'?1:2;if(r.sp.material.map!==eyeTex[s]){r.sp.material.map=eyeTex[s]}const near=i===zone||r.st==='shh';r.sp.material.opacity+=((near?1:.45)-r.sp.material.opacity)*Math.min(1,dt*6);r.sp.scale.setScalar((near?.85:.55)*(1+(s?Math.sin(t*12)*.08:0)));r.bg.rotation.x=-.5-(1-k.read)*.9;r.bg.position.y=k.LH+k.TH*.62-(1-k.read)*.16}
  // musen
  mouse.freeze+=((go?0:1)-mouse.freeze)*Math.min(1,dt*10);if(go){mouse.v=1.4;mouse.g.position.x=Math.min(GOAL,mx+1.4*dt);held+=dt;idle=0;tip-=dt;if(tip<0){tip=.2;Snd.sfx.tip()}}else if(!stun){mouse.v=0;idle+=dt}
  while(cp<CP.length-1&&mouse.g.position.x>=CP[cp+1]){cp++;if(cp>1){G.dot(cp-2,'#ffc933');Snd.sfx.good(cp);G.moodT=(cp-1)/3;G.burst(V(CP[cp],.8,1.2),14,['#ffd23f','#fff'],{v:1.5,up:3,life:.9,s:.7})}}
  $('hold').hidden=!(held<.7&&!hold||idle>6&&!hold);if(idle>9&&!Snd.talking()&&!stun){idle=4;G.say('hold')}
  if(mouse.g.position.x>=GOAL-.01)finale()});

function reset(){G.clear();G.locked=true;hold=false;stun=0;cp=0;zone=-1;taught=0;held=0;idle=0;G.moodT=0;G.mood=0;mouse.g.position.set(CP[0],0,1.2);mouse.g.rotation.y=SIDE;Object.assign(mouse,{v:0,freeze:0,scare:0,joy:0});mouse.book.visible=true;slot.visible=false;
  readers.forEach((r,i)=>{r.st='read';r.t=2.5+i;r.k.read=1;r.k.look=0;r.k.shh=0;r.k.joy=0;r.k.wave=0;r.k.face('smile')});for(let i=0;i<3;i++)G.dot(i);$('end').hidden=true;$('hold').hidden=true}
async function begin(){Snd.start();Snd.sfx.pop();reset();$('title').hidden=true;$('hud').hidden=false;G.view(PLAY);G.say('hej');Snd.sfx.squeak();await G.wait(5.1);G.say('hold');state='play'}
async function finale(){if(state!=='play')return;state='end';hold=false;$('hold').hidden=true;mouse.v=0;mouse.freeze=0;G.dot(2,'#ffc933');G.moodT=1;mouse.g.rotation.y=1.0;await G.wait(.3);const a=mouse.g.localToWorld(V(0,.5,.3)),b=slot.position.clone();slot.visible=true;mouse.book.visible=false;Snd.sfx.pick();await G.tween(.6,k=>{slot.position.lerpVectors(a,b,k);slot.position.y+=Math.sin(k*3.14)*.3});Snd.sfx.pop();
  mouse.g.rotation.y=.1;mouse.joy=1;Snd.sfx.win();Snd.sfx.squeak();G.say('slut');G.view({at:V(GOAL-.6,.9,1.0),d:6.2,el:.14,dTall:9,foc:.5});for(const r of readers){r.st='end';r.k.read=.2;r.k.face('smile');r.k.look=.6}for(let i=0;i<4;i++){G.burst(V(GOAL-.4+(i%2?.8:-.8),1.2,1.2),30,['#ffd23f','#fff','#ff9fb0','#e8483a'],{v:2,up:6,life:2.2,s:1,g:5});await G.wait(.6)}$('end').hidden=false;G.say('igen',{queue:true});$('again').focus({preventScroll:true})}

$('play').onclick=begin;$('again').onclick=begin;G.hud(3);
reset();G.mood=G.moodT=1;mouse.g.position.set(-5.1,0,1.5);mouse.g.rotation.y=.35;readers[0].k.read=.3;readers[0].sp.material.opacity=0;
G.view({at:V(-6.0,.95,.6),d:5.6,dTall:8.5,el:.1,az:-.12,tallAt:V(-5.0,1.0,.6),foc:.5},true);
window.__spil={get s(){return{state,x:+mouse.g.position.x.toFixed(2),cp,zone,stun:+stun.toFixed(2),st:readers.map(r=>r.st),taught}},hold:v=>{hold=v},begin};
G.go();
