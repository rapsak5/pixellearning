import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';
import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';
import{GTAOPass}from'three/addons/postprocessing/GTAOPass.js';
import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{ShaderPass}from'three/addons/postprocessing/ShaderPass.js';
import{build}from'./world.js';
import{makeHero,makeGull,makeBin,makeLitter,makeSack,LIT,KINDS}from'./cast.js';
import{ring,glow,rand}from'./textures.js';
import*as Snd from'./audio.js';
const $=i=>document.getElementById(i),V=(x,y,z)=>new THREE.Vector3(x,y,z),Q=new URLSearchParams(location.search);
const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hi=!touch&&!window.__low;
const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.92;
let dpr=Math.min(devicePixelRatio||1,touch?1.75:2);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.5,120);
const world=build(scene,renderer,hi);
// Cast
const hero=makeHero(),gull=makeGull(),sack=makeSack();scene.add(hero.g,gull.g,sack);
const bins=['mad','plast','papir','glas'].map((k,i)=>{const b=makeBin(k);b.g.position.set(-2.55+i*1.7,0,-2.9);b.g.rotation.y=(1.5-i)*.05;scene.add(b.g);return b});
const spots=[[-1.75,1.25],[1.7,.75],[-.5,2.75],[2.75,2.1],[-2.75,2.65],[1.25,2.75],[2.3,3.9],[-1.6,4.05]],home=()=>{const t=W/H<.9;LS=t?1.62:1.42;items.forEach((o,i)=>o.home.set(spots[i][0]*(t?.94:1),0,t?1.1+(spots[i][1]-.75)*1.75:spots[i][1]))};let LS=1.42;
const items=LIT.map(([n,k],i)=>{const o=makeLitter(n);o.kind=k;o.home=V(spots[i][0],0,spots[i][1]);o.state='sack';o.g.visible=false;o.ph=i*1.3;scene.add(o.g);return o});
const mark=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:ring(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#fff1b0'}));mark.rotation.x=-Math.PI/2;mark.position.y=.03;mark.visible=false;scene.add(mark);
// Particles: one instanced pool for confetti, sparkles and dust
const NP=420,pg=new THREE.InstancedMesh(new THREE.PlaneGeometry(.11,.07),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.4}),NP),parts=[],mm=new THREE.Matrix4(),qq=new THREE.Quaternion(),ee=new THREE.Euler(),cc=new THREE.Color();pg.frustumCulled=false;for(let i=0;i<NP;i++){parts.push({l:0});pg.setMatrixAt(i,mm.makeScale(0,0,0));pg.setColorAt(i,cc.set('#fff'))}scene.add(pg);let pi=0;
function burst(p,n,cols,{v=3.5,up=4,life=1.6,s=1,g=7}={}){for(let i=0;i<n;i++){const k=pi++%NP,a=Math.random()*6.28,r=Math.random()*v;Object.assign(parts[k],{l:life*(.6+Math.random()*.6),x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:up*(.4+Math.random()*.8),r:Math.random()*6,w:(Math.random()-.5)*14,s:s*(.6+Math.random()*.8),g});pg.setColorAt(k,cc.set(cols[Math.random()*cols.length|0]))}pg.instanceColor.needsUpdate=true}
const N2=70,mg=new THREE.BufferGeometry(),mp=new Float32Array(N2*3);for(let i=0;i<N2;i++)mp.set([rand(-8,8),rand(.4,7),rand(-4,8)],i*3);mg.setAttribute('position',new THREE.BufferAttribute(mp,3));const motes=new THREE.Points(mg,new THREE.PointsMaterial({map:glow(),size:.11,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffe2a8'}));scene.add(motes);
// Post: bloom, soft miniature focus, and a grade that wakes up as the yard gets clean
const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));
let ao;if(hi){ao=new GTAOPass(scene,cam,4,4);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:12});ao.blendIntensity=.85;comp.addPass(ao)}
const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.2,.6,1.05);comp.addPass(bloom);comp.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2()},sat:{value:.6},foc:{value:.42},blur:{value:5},warm:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 px;uniform float sat,foc,blur,warm;void main(){float k=smoothstep(.2,.62,abs(u.y-foc))*blur;vec3 c=vec3(0.);if(k<.3)c=texture2D(tDiffuse,u).rgb;else{float t=0.;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.)*k,a=float(i)*2.39996;vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px).rgb;float w=1.+2.*smoothstep(.7,1.,max(s.r,s.g));c+=s*w;t+=w;}c/=t;}
  float l=dot(c,vec3(.3,.58,.12));c=mix(vec3(l)*vec3(.95,.99,1.04),c,sat);c=mix(c,c*c*(3.-2.*c),.42);c+=warm*vec3(.02,.004,-.018);vec2 q=u-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
// Camera: three framings, blended
let W=1,H=1,mode='title',camK=1;const cp=V(0,2,9),ct=V(0,1,0),gp=V(0,0,0),gt=V(0,0,0);
function goal(){const a=W/H,tall=a<.9;if(mode==='play'){const half=a>1.25?4.6:3.62,d=Math.max(11.4,half/(Math.tan(cam.fov*Math.PI/360)*a)),el=tall?.62:.42;gt.set(0,tall?.5:.55,tall?1.75:.45);gp.set(0,gt.y+Math.sin(el)*d,gt.z+Math.cos(el)*d)}
  else{const h=hero.g.position,d=tall?7.9:6.2;gt.set(h.x+(tall?0:mode==='title'?-1.15:0),tall?1.12:mode==='title'?1.35:.98,h.z);gp.set(h.x+(tall?.3:.1),tall?1.35:1.45,h.z+d)}}
function resize(){W=innerWidth;H=innerHeight;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);comp.setPixelRatio(dpr);comp.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();grade.uniforms.px.value.set(1/W,1/H);goal();if(camK===1){cp.copy(gp);ct.copy(gt)}}
addEventListener('resize',resize);
// Tiny tween engine driven by the game clock
const tw=[],ez={io:k=>k*k*(3-2*k),out:k=>1-(1-k)**3,back:k=>1+2.7*(k-1)**3+1.7*(k-1)**2,lin:k=>k};
const tween=(d,f,e='io')=>new Promise(r=>tw.push({t:0,d,f,e:ez[e],r})),wait=d=>tween(d,()=>{});
const arc=(o,a,b,h,d,spin=0)=>tween(d,k=>{o.position.lerpVectors(a,b,k);o.position.y+=Math.sin(k*Math.PI)*h;if(spin)o.rotation.x=k*spin},'lin');
// Game
let state='title',held=null,busy=false,done=0,clean=0,cleanT=0,idle=0,sel=0,miss=0,target=null,run=0,time=0,quiet=0,told=false;
const hud=$('hud');hud.innerHTML=items.map(()=>'<i></i>').join('');
const face=(o,x,z)=>Math.atan2(x-o.position.x,z-o.position.z);
function walk(to,stop=0){return new Promise(r=>{target={p:to.clone(),stop,r}})}
function reset(){home();tw.length=0;run++;held=null;busy=false;done=0;cleanT=0;miss=0;target=null;idle=0;hero.g.position.set(0,0,.9);hero.g.rotation.y=0;hero.carry=hero.joy=hero.speed=0;hero.happy(false);sack.visible=true;sack.position.set(-1.55,0,-.6);sack.scale.setScalar(1);gull.g.position.set(-7,7.5,-3);gull.fly=1;gull.laugh=gull.peck=0;for(const b of bins)b.open=b.hint=b.chew=b.shake=b.hop=0;for(const o of items){o.state='sack';scene.attach(o.g);o.g.visible=false;o.g.scale.setScalar(LS);o.g.rotation.set(0,0,0);o.i.rotation.set(0,0,0);o.i.position.set(0,0,0)}for(const e of hud.children){e.style.background='';e.className=''}$('end').hidden=true}
function shot(m){mode=m;camK=0;goal()}
async function begin(){Snd.start();Snd.sfx.pop();Snd.say('hej');reset();$('title').hidden=true;hud.hidden=false;state='intro';shot('play');const id=run;hero.g.rotation.y=0;hero.wind=.12;
  await wait(.5);const a=gull.g.position.clone(),b=V(-2.35,0,.35);gull.g.rotation.y=face(gull.g,b.x,b.z);await tween(1.5,k=>{gull.g.position.lerpVectors(a,b,k);gull.g.position.y=a.y*(1-k)**1.6;gull.fly=k>.9?(1-k)*10:1},'out');if(id!==run)return;gull.fly=0;gull.g.rotation.y=face(gull.g,sack.position.x,sack.position.z);hero.look=-.6;
  for(let i=0;i<3;i++){await tween(.13,k=>gull.peck=k);Snd.sfx.pop();tween(.2,k=>{const q=Math.sin(k*3.14)*.1;sack.scale.set(1+q,1-q,1+q)});await tween(.16,k=>gull.peck=1-k)}if(id!==run)return;
  Snd.sfx.burst();Snd.say('maage',{queue:true});burst(V(-1.55,.9,-.6),50,['#23262c','#3a3f47','#23262c','#8b8f96'],{v:4,up:5,life:1.1,s:1.7});sack.visible=false;tween(.6,k=>camShake=(1-k)*.12);Snd.sfx.gull();gull.laugh=1;
  await Promise.all(items.map(async(o,i)=>{o.g.visible=true;o.state='fly';const s=V(-1.55,.6,-.6),h=1.5+(i%3)*.6;await arc(o.g,s,o.home,h,.75+i*.06,(i%2?1:-1)*6.2832);o.g.rotation.x=0;o.state='ground';Snd.sfx.step();burst(o.home.clone().setY(.1),5,['#cbb89a','#a8967a'],{v:1.2,up:1,life:.5,s:.9})}));if(id!==run)return;
  await wait(.4);gull.laugh=0;flee();hero.look=0;state='play';idle=9;quiet=0;Snd.say('tryk',{queue:true});pick2()}
let camShake=0;
async function flee(){gull.g.rotation.y=2.4;const a=gull.g.position.clone(),b=V(3.35,2.0,-4.9);b.set(5.4,.0,-1.2);const c=V(3.95,1.86,-2.95);c.set(4.9,0,-2.3);gull.g.rotation.y=face(gull.g,c.x,c.z);await tween(1.3,k=>{gull.g.position.lerpVectors(a,c,k);gull.g.position.y=Math.sin(k*3.14)*2.6;gull.fly=Math.min(1,Math.sin(k*3.14)*4)});gull.fly=0;gull.g.position.y=0;gull.g.rotation.y=-.75}
function pick2(){const l=items.filter(o=>o.state==='ground');sel=l.length?items.indexOf(l[0]):-1}
async function take(o){if(state!=='play'||busy||held||o.state!=='ground')return;busy=true;idle=0;mark.visible=true;mark.position.set(o.home.x,.03,o.home.z);sel=items.indexOf(o);const id=run;await walk(o.home,.42);if(id!==run)return;Snd.sfx.pick();Snd.say('ting_'+o.n);quiet=0;told=false;o.state='held';const a=o.g.position.clone();held=o;hero.happy(true);
  await tween(.3,k=>{hero.carry=k;const h=hero.g.localToWorld(hero.hold());o.g.position.lerpVectors(a,h,k);o.g.position.y+=Math.sin(k*3.14)*.3;hero.g.rotation.y+=(0-hero.g.rotation.y)*k*.4},'out');if(id!==run)return;hero.g.attach(o.g);busy=false;idle=done<2?9:0;miss=0}
async function drop(b){if(state!=='play'||busy||!held)return;busy=true;idle=0;for(const q of bins)q.hint=0;const id=run,o=held,ok=b.kind===o.kind;await walk(V(b.g.position.x,0,-.75),.05);if(id!==run)return;hero.g.rotation.y=Math.PI;
  tween(.22,k=>b.open=k,'back');await wait(.16);scene.attach(o.g);o.g.rotation.set(0,0,0);const s=o.g.position.clone(),m=V(b.g.position.x,1.25,-2.75);Snd.sfx.toss();tween(.25,k=>hero.carry=1-k);tween(.55,k=>o.g.scale.setScalar(LS*(1-k*.4)));await arc(o.g,s,m,1.25,.55,-6.2832);if(id!==run)return;o.g.visible=false;await tween(.12,k=>b.open=1-k);Snd.sfx.chomp();b.chew=1;await wait(.42);b.chew=0;if(id!==run)return;
  if(ok){held=null;o.state='done';done++;cleanT=done/items.length;hud.children[done-1].style.background=KINDS[b.kind][0];hud.children[done-1].className='on';Snd.sfx.good(done);quiet=0;if(done<items.length)Snd.say(done%3===0?'ros_'+(done%2+1):'mums_'+b.kind);burst(V(b.g.position.x,1.8,-2.4),34,[KINDS[b.kind][0],'#fff','#ffd23f','#ff7fa6'],{});tween(.5,k=>b.hop=Math.sin(k*3.14)*.42);tween(.7,k=>hero.joy=Math.sin(k*3.14)*.8);await wait(.5);busy=false;hero.g.rotation.y=.0;if(done<2)idle=9;if(done===items.length)finale();else pick2()}
  else{miss++;Snd.sfx.bad();Snd.say(miss%2?'fejl_1':'fejl_2');quiet=0;told=false;gull.laugh=1;Snd.sfx.gull();tween(.6,k=>b.shake=1-k);hero.happy(false);await wait(.45);b.open=1;o.g.visible=true;o.g.scale.setScalar(LS);hero.g.rotation.y=Math.PI;const h=hero.g.localToWorld(hero.hold());tween(.4,k=>hero.carry=k);await arc(o.g,m,h,1.3,.55,6.2832);o.g.rotation.set(0,0,0);tween(.2,k=>b.open=1-k);if(id!==run)return;hero.g.attach(o.g);hero.g.rotation.y=0;gull.laugh=0;busy=false;idle=9}}
async function finale(){state='end';const id=run;sel=-1;await walk(V(0,0,1.2),.05);if(id!==run)return;hero.g.rotation.y=0;hero.happy(true);hero.wind=.6;Snd.sfx.win();Snd.say('slut');shot('end');hero.joy=1;for(const b of bins)b.hint=0;
  for(let i=0;i<5;i++){burst(V((i%2?1:-1)*2.4,1.2,-.4),44,['#ff5d8f','#ffd23f','#22b573','#2f9be0','#fff','#ff8a3c'],{v:3,up:8,life:2.6,s:1.35,g:5});bins.forEach((b,j)=>setHop(b,j*.09));await wait(.55)}if(id!==run)return;$('end').hidden=false;Snd.say('igen',{queue:true});$('again').focus({preventScroll:true})}
const setHop=(b,d)=>wait(d+.001).then(()=>tween(.42,k=>b.hop=Math.sin(k*3.14)*.4));
// Pointing helper, drawn over the scene
const hand=$('hand'),pv=V(0,0,0);
function hint(){let p=null;for(const b of bins)b.hint=0;if(state==='play'&&!busy&&idle>6){if(held){const b=bins.find(q=>q.kind===held.kind);if(done<2||miss>0||idle>14){b.hint=1;p=pv.copy(b.g.position).add(V(0,.72,.55))}}else if(sel>=0)p=pv.copy(items[sel].home).add(V(0,.3,0))}
  if(p){p.project(cam);hand.style.transform=`translate(${(p.x*.5+.5)*W}px,${(-p.y*.5+.5)*H}px)`}hand.hidden=!p}
// Input
const ray=new THREE.Raycaster(),mo=new THREE.Vector2(),sp=new THREE.Sphere(),bx=new THREE.Box3(),hit=V(0,0,0);
canvas.addEventListener('pointerdown',e=>{Snd.start();mo.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(mo,cam);if(state!=='play')return;let best=null,bd=1e9;if(held){for(const b of bins){const p=b.g.position;bx.min.set(p.x-.85,0,p.z-.7);bx.max.set(p.x+.85,2.3,p.z+.8);if(ray.ray.intersectBox(bx,hit)){const d=Math.abs(hit.x-p.x);if(d<bd){bd=d;best=b}}}if(best)drop(best)}
  else{for(const o of items)if(o.state==='ground'){sp.set(o.home,.62);sp.center.y=.25;const d=ray.ray.distanceToPoint(sp.center);if(d<.72&&d<bd){bd=d;best=o}}if(best)take(best)}});
addEventListener('keydown',e=>{if(state!=='play')return;const l=items.filter(o=>o.state==='ground');if(held&&'1234'.includes(e.key))drop(bins[e.key-1]);else if(!held&&!busy&&l.length&&/Arrow(Left|Right)/.test(e.key)){const i=l.indexOf(items[sel]);sel=items.indexOf(l[(i+(e.key==='ArrowRight'?1:l.length-1))%l.length]);idle=9}else if(!held&&sel>=0&&(e.key==='Enter'||e.key===' ')&&document.activeElement===document.body){e.preventDefault();take(items[sel])}});
$('play').onclick=begin;$('again').onclick=begin;$('snd').onclick=()=>{Snd.start();const o=Snd.toggle();$('snd').setAttribute('aria-pressed',String(!o));$('snd').classList.toggle('off',!o)};
// Loop
let stepT=0;
function step(dt){time+=dt;for(let i=tw.length-1;i>=0;i--){const t=tw[i];if(!t)continue;t.t+=dt;const k=Math.min(1,t.t/t.d);t.f(t.e(k));if(k===1){const j=tw.indexOf(t);if(j>=0)tw.splice(j,1);t.r()}}
  if(state==='play'&&!busy){idle+=dt;if(!Snd.talking())quiet+=dt;if(held&&!told&&quiet>(done<2||miss>0?.9:7)){told=true;quiet=0;Snd.say('hjaelp_'+held.kind)}else if(held&&quiet>12){told=false}else if(!held&&quiet>9){quiet=0;Snd.say('tryk')}}
  if(target){const p=hero.g.position,dx=target.p.x-p.x,dz=target.p.z-p.z,d=Math.hypot(dx,dz);if(d<=target.stop+.03){const r=target.r;target=null;hero.speed=0;r()}else{hero.speed+=(4.6-hero.speed)*Math.min(1,dt*9);const m=Math.min(d-target.stop,hero.speed*dt);p.x+=dx/d*m;p.z+=dz/d*m;let a=Math.atan2(dx,dz)-hero.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));hero.g.rotation.y+=a*Math.min(1,dt*13);stepT-=dt;if(stepT<0){stepT=.19;Snd.sfx.step();burst(V(p.x,.08,p.z),2,['#cbb89a'],{v:.6,up:.8,life:.35,s:.7})}}}
  clean+=(cleanT-clean)*Math.min(1,dt*1.8);if(cleanT===1&&clean>.985)clean=1;world.update(time,state==='title'?1:clean);const gz=state==='title'?1:clean;live.grow.value=gz;
  hero.update(dt);gull.update(dt);const look=held?hero.g.position:hero.g.position;for(const b of bins){b.look.set(look.x,1.4,look.z);b.update(dt)}
  for(const o of items)if(o.state==='ground'){o.i.position.y=.07+Math.abs(Math.sin(time*2.2+o.ph))*.09;o.i.rotation.y=time*.5+o.ph}else if(o.state==='held'){o.i.rotation.y+=dt*1.2;o.i.position.y=0}
  const showM=state==='play'&&(busy&&!held||!held&&sel>=0&&idle>6);mark.visible=showM&&sel>=0;if(mark.visible){const h=items[sel].home;mark.position.set(h.x,.03,h.z);mark.rotation.z=time*.9;mark.scale.setScalar(1+Math.sin(time*5)*.06)}
  for(let i=0;i<NP;i++){const p=parts[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.vx*=1-dt*1.2;p.vz*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03){p.y=.03;p.vy=0;p.vx=p.vz=0}p.r+=p.w*dt*(p.y>.04?1:0);const s=p.l<=0?0:p.s*Math.min(1,p.l*3);qq.setFromEuler(ee.set(p.r,p.r*.7,p.r*.4));mm.compose(V(p.x,p.y,p.z),qq,V(s,s,s));pg.setMatrixAt(i,mm)}pg.instanceMatrix.needsUpdate=true;
  const a=mg.attributes.position;for(let i=0;i<N2;i++){a.array[i*3]+=Math.sin(time*.4+i)*dt*.12;a.array[i*3+1]+=Math.cos(time*.3+i*2)*dt*.08}a.needsUpdate=true;
  goal();if(camK<1)camK=Math.min(1,camK+dt/1.5);const f=camK<1?Math.min(1,dt*3.4):Math.min(1,dt*6);cp.lerp(gp,f);ct.lerp(gt,f);const sw=calm?0:1;cam.position.set(cp.x+Math.sin(time*.35)*.28*sw+(Math.random()-.5)*camShake*sw,cp.y+Math.sin(time*.27)*.12*sw+(Math.random()-.5)*camShake*sw,cp.z);cam.lookAt(ct);
  const u=grade.uniforms;u.sat.value=.76+gz*.36;u.warm.value=gz;u.foc.value=mode==='play'?.42:.5;u.blur.value=(mode==='play'?.0042:.0052)*H;renderer.toneMappingExposure=.87+gz*.09;hint()}
import{live}from'./world.js';
let last=0,slow=0,n=0;const live2=window.__hold;
function frame(t){const dt=Math.min(.05,(t-last)/1000||.016);const raw=t-last;last=t;step(dt);Snd.music();comp.render();
  // Step quality down on slower devices
  if(n++>40&&!document.hidden&&raw<400){slow=slow*.95+raw*.05;if(slow>27){if(ao&&ao.enabled)ao.enabled=false;else if(dpr>1){dpr=Math.max(1,dpr-.35);resize()}else if(renderer.shadowMap.autoUpdate&&bloom.enabled)bloom.enabled=false;n=0;slow=16}}
  requestAnimationFrame(frame)}
reset();gull.g.position.set(1.5,0,.2);gull.fly=0;gull.g.rotation.y=-.6;hero.g.rotation.y=-.38;hero.wind=.62;hero.happy(true);sack.visible=false;resize();step(.016);$('load').hidden=true;$('title').hidden=false;
window.__sk={Snd,cam,step,comp,resize,begin,take,drop,items,bins,hero,renderer,get s(){return{state,busy,held:held&&held.n,done,clean,idle,mode}}};
if(!live2)requestAnimationFrame(frame);
