// Faelles motor til 3D-prototyperne. Trukket ud af Skraldehelten: tegning, efterbehandling, kamera, tweens, partikler, tryk og pegehaand.
import * as THREE from 'three';
import{EffectComposer}from'three/addons/postprocessing/EffectComposer.js';
import{RenderPass}from'three/addons/postprocessing/RenderPass.js';
import{UnrealBloomPass}from'three/addons/postprocessing/UnrealBloomPass.js';
import{GTAOPass}from'three/addons/postprocessing/GTAOPass.js';
import{OutputPass}from'three/addons/postprocessing/OutputPass.js';
import{ShaderPass}from'three/addons/postprocessing/ShaderPass.js';
import{live}from'../skraldehelten/js/world.js';
import{ring,glow,rand}from'../skraldehelten/js/textures.js';
import*as Snd from'./audio.js';
export{THREE,Snd,live};
export const $=i=>document.getElementById(i),V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const SKYV='varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';

export function boot({fov=32,lines={},music,exposure=.92}={}){
  const touch=matchMedia('(pointer:coarse)').matches,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,hi=!touch&&!window.__low;
  const canvas=$('c'),renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=exposure;
  let dpr=Math.min(devicePixelRatio||1,touch?1.75:2);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(fov,1,.5,160);
  Snd.setup({lines:(window.__lyd||[]),base:new URL('lyd/',location.href).href,music});
  const G={THREE,scene,cam,renderer,hi,touch,time:0,mood:0,moodT:0,locked:false,actors:[],steps:[],lines,exposure,shake:0,focY:.45,blur:1};
  // Partikler: en faelles pulje til konfetti, glimt og stoev
  const NP=420,pg=new THREE.InstancedMesh(new THREE.PlaneGeometry(.11,.07),new THREE.MeshStandardMaterial({side:THREE.DoubleSide,roughness:.4}),NP),parts=[],mm=new THREE.Matrix4(),qq=new THREE.Quaternion(),ee=new THREE.Euler(),cc=new THREE.Color();pg.frustumCulled=false;for(let i=0;i<NP;i++){parts.push({l:0});pg.setMatrixAt(i,mm.makeScale(0,0,0));pg.setColorAt(i,cc.set('#fff'))}scene.add(pg);let pi=0;
  G.burst=(p,n,cols,{v=3.5,up=4,life=1.6,s=1,g=7}={})=>{for(let i=0;i<n;i++){const k=pi++%NP,a=Math.random()*6.28,r=Math.random()*v;Object.assign(parts[k],{l:life*(.6+Math.random()*.6),x:p.x,y:p.y,z:p.z,vx:Math.cos(a)*r,vz:Math.sin(a)*r,vy:up*(.4+Math.random()*.8),r:Math.random()*6,w:(Math.random()-.5)*14,s:s*(.6+Math.random()*.8),g});pg.setColorAt(k,cc.set(cols[Math.random()*cols.length|0]))}pg.instanceColor.needsUpdate=true};
  G.confetti=(p,n=44)=>G.burst(p,n,['#ff5d8f','#ffd23f','#22b573','#2f9be0','#fff','#ff8a3c'],{v:3,up:8,life:2.6,s:1.35,g:5});
  // Efterbehandling
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:4}),comp=new EffectComposer(renderer,rt);comp.addPass(new RenderPass(scene,cam));
  let ao;if(hi){ao=new GTAOPass(scene,cam,4,4);ao.updateGtaoMaterial({radius:.55,distanceExponent:1.4,thickness:1.2,scale:1.25,samples:12});ao.blendIntensity=.85;comp.addPass(ao)}
  const bloom=new UnrealBloomPass(new THREE.Vector2(4,4),.2,.6,1.05);comp.addPass(bloom);comp.addPass(new OutputPass());
  const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},px:{value:new THREE.Vector2()},sat:{value:.9},foc:{value:.42},blur:{value:5},warm:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform vec2 px;uniform float sat,foc,blur,warm;void main(){float k=smoothstep(.2,.62,abs(u.y-foc))*blur;vec3 c=vec3(0.);if(k<.3)c=texture2D(tDiffuse,u).rgb;else{float t=0.;for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.)*k,a=float(i)*2.39996;vec3 s=texture2D(tDiffuse,u+vec2(cos(a),sin(a))*r*px).rgb;float w=1.+2.*smoothstep(.7,1.,max(s.r,s.g));c+=s*w;t+=w;}c/=t;}
  float l=dot(c,vec3(.3,.58,.12));c=mix(vec3(l)*vec3(.95,.99,1.04),c,sat);c=mix(c,c*c*(3.-2.*c),.42);c+=warm*vec3(.02,.004,-.018);vec2 q=u-.5;c*=1.-dot(q,q)*.42;gl_FragColor=vec4(c,1.);}`});comp.addPass(grade);
  G.comp=comp;G.bloom=bloom;
  // Kamera: et maal ad gangen, der glides imellem
  let W=1,H=1,camK=1,view={at:V(0,1,0),half:4,el:.4};const cp=V(0,2,9),ct=V(0,1,0),gp=V(),gt=V();
  function goal(){const o=view,a=W/H,tall=a<.9,el=tall&&o.tallEl!=null?o.tallEl:o.el??.4,az=o.az||0,at=typeof o.at==='function'?o.at():o.at;let d=o.d?(tall?o.dTall||o.d*1.35:o.d):Math.max(o.minD||0,o.half/(Math.tan(cam.fov*Math.PI/360)*a));if(!o.d&&tall&&o.tallHalf)d=Math.max(o.minD||0,o.tallHalf/(Math.tan(cam.fov*Math.PI/360)*a));
    gt.copy(at);if(tall&&o.tallAt)gt.copy(o.tallAt);gp.set(gt.x+Math.sin(az)*Math.cos(el)*d,gt.y+Math.sin(el)*d,gt.z+Math.cos(az)*Math.cos(el)*d)}
  G.view=(o,cut)=>{view=o;camK=cut?1:0;goal();if(cut){cp.copy(gp);ct.copy(gt)}};
  function resize(){W=innerWidth;H=innerHeight;G.W=W;G.H=H;renderer.setPixelRatio(dpr);renderer.setSize(W,H,false);comp.setPixelRatio(dpr);comp.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix();grade.uniforms.px.value.set(1/W,1/H);goal();if(camK===1){cp.copy(gp);ct.copy(gt)}}
  addEventListener('resize',resize);G.resize=resize;
  // Tweens paa spillets eget ur
  const tw=[],ez={io:k=>k*k*(3-2*k),out:k=>1-(1-k)**3,back:k=>1+2.7*(k-1)**3+1.7*(k-1)**2,lin:k=>k};
  G.run=0;G.tween=(d,f,e='io')=>{const id=G.run;return new Promise(r=>tw.push({t:0,d,f,e:ez[e],r,id}))};G.wait=d=>G.tween(d,()=>{});
  G.arc=(o,a,b,h,d,spin=0)=>G.tween(d,k=>{o.position.lerpVectors(a,b,k);o.position.y+=Math.sin(k*Math.PI)*h;if(spin)o.rotation.x=k*spin},'lin');
  G.clear=()=>{tw.length=0;walkers.length=0;G.run++};
  // Gaa: figurer med {g,speed}
  const walkers=[];let stepT=0;
  G.walk=(a,to,{stop=0,speed=4.2,quiet=false,face}={})=>new Promise(r=>{const i=walkers.findIndex(w=>w.a===a);if(i>=0)walkers.splice(i,1);walkers.push({a,p:to.clone(),stop,speed,quiet,r,face})});
  G.face=(o,x,z)=>Math.atan2(x-o.position.x,z-o.position.z);
  G.turn=(a,y,d=.3)=>{const s=a.g.rotation.y;let q=y-s;q=Math.atan2(Math.sin(q),Math.cos(q));return G.tween(d,k=>a.g.rotation.y=s+q*k)};
  // Tryk: ting i verden, man kan trykke paa
  G.taps=[];const ray=new THREE.Raycaster(),mo=new THREE.Vector2(),c3=V();
  const pos=t=>{const p=typeof t.p==='function'?t.p():t.p;return c3.set(p.x,p.y+(t.y??.6),p.z)};
  canvas.addEventListener('pointerdown',e=>{Snd.start();G.down=true;if(G.onDown)G.onDown(e);if(G.locked)return;mo.set(e.clientX/W*2-1,1-e.clientY/H*2);ray.setFromCamera(mo,cam);let best=null,bd=1e9;for(const t of G.taps){if(t.on2&&!t.on2())continue;const d=ray.ray.distanceToPoint(pos(t));if(d<(t.r||.8)&&d<bd){bd=d;best=t}}if(best)best.go()});
  const up=e=>{G.down=false;if(G.onUp)G.onUp(e)};addEventListener('pointerup',up);addEventListener('pointercancel',up);addEventListener('blur',up);
  G.tap=(p,go,o={})=>{const t={p,go,...o};G.taps.push(t);return t};
  // Ringe paa jorden under det, man kan trykke paa
  const rings=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(1.9,1.9),new THREE.MeshBasicMaterial({map:ring(),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,color:'#fff1b0'}));m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);rings.push(m)}
  // Stoevfnug i lyset
  const N2=70,mg=new THREE.BufferGeometry(),mp=new Float32Array(N2*3);for(let i=0;i<N2;i++)mp.set([rand(-8,8),rand(.4,7),rand(-4,8)],i*3);mg.setAttribute('position',new THREE.BufferAttribute(mp,3));const motes=new THREE.Points(mg,new THREE.PointsMaterial({map:glow(),size:.11,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,color:'#ffe2a8'}));scene.add(motes);G.motes=motes;
  // Pegehaand og undertekst
  const hand=$('hand'),pv=V(),cap=$('cap');let capT=0;G.hint=null;
  G.say=(n,o)=>{Snd.say(n,o);if(cap&&lines[n]&&!Snd.has(n)){cap.textContent=lines[n];cap.hidden=false;capT=Math.max(2.4,lines[n].length*.075)}};
  G.project=p=>{pv.copy(p).project(cam);return[(pv.x*.5+.5)*W,(-pv.y*.5+.5)*H]};
  // HUD-prikker
  const hud=$('hud');G.hud=n=>{hud.innerHTML='<i></i>'.repeat(n)};G.dot=(i,c)=>{const e=hud.children[i];if(!e)return;e.style.background=c||'';e.className=c?'on':''};
  // Loekke
  function step(dt){G.time+=dt;const time=G.time;live.time.value=time;
    for(let i=tw.length-1;i>=0;i--){const t=tw[i];if(!t)continue;if(t.id!==G.run){tw.splice(i,1);continue}t.t+=dt;const k=Math.min(1,t.t/t.d);t.f(t.e(k));if(k===1){const j=tw.indexOf(t);if(j>=0)tw.splice(j,1);t.r()}}
    for(let i=walkers.length-1;i>=0;i--){const w=walkers[i],p=w.a.g.position,dx=w.p.x-p.x,dz=w.p.z-p.z,d=Math.hypot(dx,dz);if(d<=w.stop+.03){walkers.splice(i,1);w.a.speed=0;w.r()}else{w.a.speed+=(w.speed-w.a.speed)*Math.min(1,dt*9);const m=Math.min(d-w.stop,w.a.speed*dt);p.x+=dx/d*m;p.z+=dz/d*m;let a=(w.face??Math.atan2(dx,dz))-w.a.g.rotation.y;a=Math.atan2(Math.sin(a),Math.cos(a));w.a.g.rotation.y+=a*Math.min(1,dt*13);if(!w.quiet&&w.a.hero){stepT-=dt;if(stepT<0){stepT=.19;Snd.sfx.step();if(G.dust)G.burst(V(p.x,.08,p.z),2,[G.dust],{v:.6,up:.8,life:.35,s:.7})}}}}
    G.mood+=(G.moodT-G.mood)*Math.min(1,dt*1.8);live.grow.value=G.mood;
    for(const f of G.steps)f(dt,time);for(const a of G.actors)a.update(dt);
    let ri=0;for(const t of G.taps){if(!t.ring||G.locked||(t.on2&&!t.on2()))continue;const m=rings[ri++];if(!m)break;const p=typeof t.p==='function'?t.p():t.p;m.visible=true;m.position.set(p.x,(t.ry??.03),p.z);m.rotation.z=time*.9+ri;m.scale.setScalar((t.rs||1)*(1+Math.sin(time*5+ri)*.06));m.material.color.set(t.col||'#fff1b0')}for(;ri<rings.length;ri++)rings[ri].visible=false;
    for(let i=0;i<NP;i++){const p=parts[i];if(p.l<=0)continue;p.l-=dt;p.vy-=p.g*dt;p.vx*=1-dt*1.2;p.vz*=1-dt*1.2;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<.03){p.y=.03;p.vy=0;p.vx=p.vz=0}p.r+=p.w*dt*(p.y>.04?1:0);const s=p.l<=0?0:p.s*Math.min(1,p.l*3);qq.setFromEuler(ee.set(p.r,p.r*.7,p.r*.4));mm.compose(pv.set(p.x,p.y,p.z),qq,c3.set(s,s,s));pg.setMatrixAt(i,mm)}pg.instanceMatrix.needsUpdate=true;
    const a=mg.attributes.position;for(let i=0;i<N2;i++){a.array[i*3]+=Math.sin(time*.4+i)*dt*.12;a.array[i*3+1]+=Math.cos(time*.3+i*2)*dt*.08}a.needsUpdate=true;
    goal();if(camK<1)camK=Math.min(1,camK+dt/1.5);const f=camK<1?Math.min(1,dt*3.4):Math.min(1,dt*6);cp.lerp(gp,f);ct.lerp(gt,f);const sw=calm?0:(view.still?.25:1);G.shake=Math.max(0,G.shake-dt*.25);cam.position.set(cp.x+Math.sin(time*.35)*.28*sw+(Math.random()-.5)*G.shake*sw,cp.y+Math.sin(time*.27)*.12*sw+(Math.random()-.5)*G.shake*sw,cp.z);cam.lookAt(ct);
    const u=grade.uniforms,gz=G.mood;u.sat.value=(G.sat0??.8)+gz*(G.sat1??.32);u.warm.value=gz;u.foc.value=view.foc??G.focY;u.blur.value=(view.blur??G.blur)*.0045*H;renderer.toneMappingExposure=G.exposure+gz*.07;
    let p=typeof G.hint==='function'?G.hint():G.hint;if(p&&!G.locked){const[x,y]=G.project(p);hand.style.transform=`translate(${x}px,${y}px)`;hand.hidden=false}else hand.hidden=true;
    if(capT>0){capT-=dt;if(capT<=0&&cap)cap.hidden=true}}
  G.step=step;
  let last=0,slow=0,n=0;
  function frame(t){const dt=Math.min(.05,(t-last)/1000||.016),raw=t-last;last=t;step(dt);Snd.music();comp.render();
    if(n++>40&&!document.hidden&&raw<400){slow=slow*.95+raw*.05;if(slow>27){if(ao&&ao.enabled)ao.enabled=false;else if(dpr>1){dpr=Math.max(1,dpr-.35);resize()}else if(bloom.enabled)bloom.enabled=false;n=0;slow=16}}
    requestAnimationFrame(frame)}
  G.go=()=>{resize();step(.016);$('load').hidden=true;$('title').hidden=false;window.__g=G;G.Snd=Snd;if(!window.__hold)requestAnimationFrame(frame)};
  $('snd').onclick=()=>{Snd.start();const o=Snd.toggle();$('snd').setAttribute('aria-pressed',String(!o));$('snd').classList.toggle('off',!o)};
  return G}

// Lys og himmel
export function daylight(G,{sun='#ffd29a',sunI=4.2,sunP=[-9,14,12],sky=[[1,.78,.52],[.42,.70,.93],[.17,.42,.78]],hemi=['#a9cdf5','#8a5f3c',.85],fog=['#e9c9a4',26,70],env=.62,clouds=.9,area=13}={}){const{scene,renderer,hi}=G;
  const v3=a=>`vec3(${a.map(x=>x.toFixed(3)).join(',')})`;
  const dome=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT:live.time},vertexShader:SKYV,fragmentShader:`varying vec3 d;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=p*2.03+7.;w*=.5;}return a;}
    void main(){float y=max(d.y,0.);vec3 c=mix(${v3(sky[0])},${v3(sky[1])},smoothstep(0.,.42,y));c=mix(c,${v3(sky[2])},smoothstep(.35,1.,y));vec2 p=d.xz/(y+.18)*1.1+uT*.006;float f=smoothstep(.48,.8,fb(p));float s=fb(p+vec2(.12,-.1));c=mix(c,mix(vec3(1.02,.98,.94),vec3(.93,.76,.70),smoothstep(.35,.75,s)),f*${clouds.toFixed(2)});gl_FragColor=vec4(c*1.15,1.);}`}));scene.add(dome);
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:SKYV,fragmentShader:`varying vec3 d;void main(){vec3 c=mix(${v3(sky[0])},${v3(sky[1])},smoothstep(0.,.6,d.y));c=mix(vec3(.30,.27,.20),c,smoothstep(-.08,.06,d.y));float s=max(dot(d,normalize(vec3(-.55,.62,.6))),0.);c+=vec3(1.,.8,.5)*(pow(s,40.)*7.+pow(s,6.)*.5);c+=smoothstep(.93,.96,dot(d,normalize(vec3(.7,.5,.6))))*vec3(.8,.9,1.)*1.6;gl_FragColor=vec4(c,1.);}`})));
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;scene.environmentIntensity=env;
  const s=new THREE.DirectionalLight(sun,sunI);s.position.set(...sunP);s.target.position.set(0,1,-1);s.castShadow=true;s.shadow.mapSize.setScalar(hi?4096:2048);Object.assign(s.shadow.camera,{left:-area,right:area,top:area,bottom:-area*.8,near:1,far:50});s.shadow.bias=-.0004;s.shadow.normalBias=.035;s.shadow.radius=hi?4:2.5;scene.add(s,s.target);
  scene.add(new THREE.HemisphereLight(...hemi));const rim=new THREE.DirectionalLight('#8fb8ff',.7);rim.position.set(8,6,-5);scene.add(rim);if(fog)scene.fog=new THREE.Fog(...fog);return{sun:s,dome}}

export function roomlight(G,{key='#ffe2b8',keyI=3.2,keyP=[-5,9,8],hemi=['#fff1dc','#7a5a40',1.0],env=.5,area=11,tint=[.95,.8,.62]}={}){const{scene,renderer,hi}=G;
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:SKYV,fragmentShader:`varying vec3 d;void main(){vec3 c=mix(vec3(.34,.26,.2),vec3(${tint.join(',')}),smoothstep(-.2,.7,d.y));float s=max(dot(d,normalize(vec3(-.4,.7,.6))),0.);c+=vec3(1.,.85,.6)*(pow(s,30.)*5.+pow(s,5.)*.5);c+=smoothstep(.9,.95,dot(d,normalize(vec3(.6,.3,-.7))))*vec3(.8,.9,1.)*2.;gl_FragColor=vec4(c,1.);}`})));
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;scene.environmentIntensity=env;
  const s=new THREE.DirectionalLight(key,keyI);s.position.set(...keyP);s.target.position.set(0,1,-1);s.castShadow=true;s.shadow.mapSize.setScalar(hi?4096:2048);Object.assign(s.shadow.camera,{left:-area,right:area,top:area,bottom:-area*.8,near:1,far:50});s.shadow.bias=-.0004;s.shadow.normalBias=.035;s.shadow.radius=hi?5:3;scene.add(s,s.target);
  const h=new THREE.HemisphereLight(...hemi);scene.add(h);return{key:s,hemi:h}}
