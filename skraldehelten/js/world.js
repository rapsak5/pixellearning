// The courtyard: facades, ground, planting, laundry, lights and sky.
import * as THREE from 'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{RoundedBoxGeometry}from'three/addons/geometries/RoundedBoxGeometry.js';
import*as T from'./textures.js';
const{rand,R}=T,V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const std=(o)=>new THREE.MeshStandardMaterial({roughness:.8,...o});
export const phys=(o)=>new THREE.MeshPhysicalMaterial({roughness:.45,clearcoat:.5,clearcoatRoughness:.35,...o});
export const box=(w,h,d,r=.03,s=2)=>new RoundedBoxGeometry(w,h,d,s,Math.min(r,w/2.01,h/2.01,d/2.01));
export function mesh(g,m,x=0,y=0,z=0,cast=true){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;return o}

// Bake every static mesh in a group into one mesh per material.
export function bake(group){group.updateMatrixWorld(true);const by=new Map();group.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);const k=o.material.uuid+o.castShadow;if(!by.has(k))by.set(k,{m:o.material,c:o.castShadow,l:[]});by.get(k).l.push(g)});
  const out=new THREE.Group();for(const{m,c,l}of by.values()){const q=new THREE.Mesh(mergeGeometries(l),m);q.castShadow=c;q.receiveShadow=true;out.add(q)}return out}

// Leaves and flowers share one shader: wind sway, and growth from the root as the yard gets cleaner.
export const live={time:{value:0},grow:{value:0}};
function living(m,{sway=.05,grow=false,flat=true}={}){m.onBeforeCompile=s=>{s.uniforms.uT=live.time;s.uniforms.uG=live.grow;
  s.vertexShader='uniform float uT,uG;attribute vec3 aBase;attribute float aT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
  ${grow?'float gk=clamp((uG-aT)/.13,0.,1.);gk=gk*gk*(3.-2.*gk)+sin(gk*3.1416)*.16;transformed=aBase+(transformed-aBase)*gk;':''}
  float sw=${sway.toFixed(3)}*clamp(length(transformed-aBase),0.,1.);transformed.x+=sin(uT*1.6+aBase.x*1.3+transformed.y*2.1)*sw;transformed.z+=cos(uT*1.3+aBase.z*1.7+transformed.x*1.9)*sw*.7;`);
  if(flat)s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n normal=normalize(vNormal);nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>`live${sway}${grow}${flat}`;return m}

const leafMat=living(std({vertexColors:true,side:THREE.DoubleSide,roughness:.62,emissive:'#24380a',emissiveIntensity:.35}),{sway:.07});
const leafGrow=living(std({vertexColors:true,side:THREE.DoubleSide,roughness:.62,emissive:'#24380a',emissiveIntensity:.35}),{sway:.05,grow:true});
export function foliage(clusters,size,cols,grow){const P=[],N=[],C=[],B=[],A=[],U=[],c=new THREE.Color(),m=new THREE.Matrix4(),e=new THREE.Euler();
  const L=[[0,0,0],[.36,.42,.05],[0,1,-.08],[0,0,0],[0,1,-.08],[-.36,.42,.05]];
  for(const k of clusters)for(let i=0;i<k.n;i++){const d=V(R()-.5,R()-.5,R()-.5).normalize(),r=k.r*(.62+.38*Math.sqrt(R())),p=d.clone().multiply(V(1,k.sy||.85,1)).multiplyScalar(r).add(k.c);
    c.set(cols[R()*cols.length|0]);c.offsetHSL((R()-.5)*.03,0,(R()-.5)*.07+d.y*.05);e.set(rand(6.3),rand(6.3),rand(6.3));m.makeRotationFromEuler(e);const s=size*rand(.7,1.25),n=d.clone().multiplyScalar(.8).add(V(0,.35,0)).normalize();
    for(const q of L){const v=V(...q).multiplyScalar(s).applyMatrix4(m).add(p);P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);C.push(c.r,c.g,c.b);U.push(0,0);const b=grow?k.root||k.c:k.c;B.push(b.x,b.y,b.z);A.push(k.t||0)}}
  return liveMesh(P,N,C,U,B,A,grow?leafGrow:leafMat,true)}
function liveMesh(P,N,C,U,B,A,mat,cast){const g=new THREE.BufferGeometry();const f=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));f('position',P,3);f('normal',N,3);f('color',C,3);f('uv',U,2);f('aBase',B,3);f('aT',A,1);const o=new THREE.Mesh(g,mat);o.castShadow=cast;o.receiveShadow=true;o.frustumCulled=false;return o}

function flowers(spots){const P=[],N=[],C=[],B=[],A=[],U=[],c=new THREE.Color();
  const tri=(a,b,d,n,col,base,t)=>{for(const v of[a,b,d]){P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);c.set(col);C.push(c.r,c.g,c.b);U.push(0,0);B.push(base.x,base.y,base.z);A.push(t)}};
  for(const s of spots){const b=s.p,h=s.h,top=b.clone().add(V(rand(-.08,.08),h,rand(-.02,.12))),w=.014,up=V(0,.8,.6);
    tri(b.clone().add(V(-w,0,0)),b.clone().add(V(w,0,0)),top,up,'#4e8b2e',b,s.t);tri(b,b.clone().add(V(.14,h*.55,.05)),b.clone().add(V(.02,h*.32,.03)),up,'#5fa336',b,s.t);tri(b,b.clone().add(V(-.13,h*.45,.06)),b.clone().add(V(-.02,h*.28,.03)),up,'#6db03e',b,s.t);
    const n=6,r=s.r,tilt=V(0,.45,.9).normalize(),x=V(1,0,0),y=tilt.clone().cross(x).normalize();
    const at=(a,q,l)=>top.clone().addScaledVector(x,Math.cos(a)*q).addScaledVector(y,Math.sin(a)*q).addScaledVector(tilt,l);
    for(let i=0;i<n;i++){const a=i/n*6.283;const q1=at(a-.42,r*.72,.03),q2=at(a+.42,r*.72,.03),q3=at(a,r*1.12,.015),q0=at(a,0,0);tri(q0,q1,q3,tilt,s.c,b,s.t);tri(q0,q3,q2,tilt,s.c,b,s.t);const e=at(a,r*.3,.045),f=at(a+1.05,r*.3,.045);tri(at(0,0,.07),e,f,tilt,s.m||'#ffc933',b,s.t)}}
  return liveMesh(P,N,C,U,B,A,living(std({vertexColors:true,side:THREE.DoubleSide,roughness:.55,emissive:'#fff',emissiveIntensity:.03}),{sway:.12,grow:true}),false)}
function grass(area,n,grow){const P=[],N=[],C=[],B=[],A=[],U=[],c=new THREE.Color();for(let i=0;i<n;i++){const[x0,x1,z0,z1]=area[R()*area.length|0],b=V(rand(x0,x1),.02,rand(z0,z1)),h=rand(.1,.34),a=rand(6.3),w=.022,l=V(Math.cos(a)*h*.35,h,Math.sin(a)*h*.35),t=grow?rand(.05,.8):0;const q=V(-Math.sin(a)*w,0,Math.cos(a)*w);
    [[b.clone().add(q),'#35591c'],[b.clone().sub(q),'#35591c'],[b.clone().add(l),['#8fbe3c','#a9cc4b','#6fa62f'][R()*3|0]]].forEach(([v,k])=>{P.push(v.x,v.y,v.z);N.push(0,.9,.4);c.set(k);C.push(c.r,c.g,c.b);U.push(0,0);B.push(b.x,b.y,b.z);A.push(t)})}
  return liveMesh(P,N,C,U,B,A,grow?leafGrow:leafMat,false)}

function tube(pts,r,m,seg=40,closed=false){return mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p)),closed),seg,r,8,closed),m)}

function facade({w,h,mat,cols,rows,winW=1.15,winH=1.7,door,seed=0,trim}){const g=new THREE.Group(),s=new THREE.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(w/2,h);s.lineTo(-w/2,h);s.closePath();
  const wins=[];rows.forEach((y,j)=>cols.forEach((x,i)=>{if(door&&j===0&&Math.abs(x-door)<.6)return;wins.push([x,y,i+j*3+seed])}));
  const hole=(x,y,a,b)=>{const p=new THREE.Path();p.moveTo(x-a/2,y);p.lineTo(x-a/2,y+b);p.quadraticCurveTo(x,y+b+.16,x+a/2,y+b);p.lineTo(x+a/2,y);p.closePath();s.holes.push(p)};
  wins.forEach(([x,y])=>hole(x,y,winW,winH));if(door!==undefined)hole(door,.001,1.7,2.65);
  const geo=new THREE.ExtrudeGeometry(s,{depth:.32,bevelEnabled:false,curveSegments:6}),wall=mesh(geo,mat,0,0,-.32);g.add(wall);
  const fr=M.paint,W=winW,H=winH;
  for(const[x,y,k]of wins){const z=-.2;for(const[a,b,c,d]of[[-W/2+.05,H/2,.1,H+.1],[W/2-.05,H/2,.1,H+.1],[0,.05,W,.1],[0,H+.02,W,.14],[0,H/2,.09,H],[0,H*.66,W,.08]])g.add(mesh(box(c,d,.12,.02),fr,x+a,y+b,z));
    const gl=mesh(new THREE.PlaneGeometry(W,H+.12),M.inside[k%M.inside.length],x,y+H/2+.04,-.29,false);g.add(gl);const p=mesh(new THREE.PlaneGeometry(W,H+.1),M.glass,x,y+H/2,-.235,false);g.add(p);
    g.add(mesh(box(W+.26,.1,.34,.03),M.stone,x,y-.05,.02));
    if((k*7+seed)%5<2){g.add(mesh(box(W*.86,.24,.26,.04),M.terracotta,x,y+.13,.13));const q=foliage([{c:V(x,y+.36,.16),r:.2,n:46,sy:.7},{c:V(x-.3,y+.33,.16),r:.17,n:34},{c:V(x+.3,y+.33,.16),r:.17,n:34}],.12,['#4f8f35','#6cad3f','#3c7a34']);q.userData.live=1;g.add(q);
      const f=[];for(let i=0;i<9;i++)f.push({p:V(x+rand(-.42,.42),y+.27,.16+rand(-.06,.1)),h:rand(.16,.36),r:rand(.06,.085),c:['#ff5c7c','#fff4e6','#ffb02e'][(k+i)%3],t:rand(.05,.7)});const fl=flowers(f);fl.userData.live=1;g.add(fl)}}
  g.add(mesh(box(w,.34,.16,.03),trim||M.stone,0,.17,.03));for(const y of rows.slice(1))g.add(mesh(box(w,.13,.12,.03),trim||M.stone,0,y-.42,.02));g.add(mesh(box(w,.3,.42,.06),trim||M.stone,0,h-.02,.08));g.add(mesh(box(w,.13,.3,.04),trim||M.stone,0,h-.26,.04));
  if(door!==undefined){const x=door;for(const q of[-1,1]){g.add(mesh(box(.8,2.55,.12,.03),M.door,x+q*.41,1.3,-.2));g.add(mesh(box(.5,.72,.05,.03),M.doorD,x+q*.41,.6,-.13));g.add(mesh(box(.5,1.05,.03,.02),M.lit,x+q*.41,1.72,-.135));g.add(mesh(box(.04,1.05,.05,.01),M.door,x+q*.41,1.72,-.12));g.add(mesh(box(.5,.04,.05,.01),M.door,x+q*.41,1.72,-.12))}
    g.add(mesh(new THREE.SphereGeometry(.05,16,12),M.brass,x+.09,1.15,-.08));g.add(mesh(box(2.1,.16,.7,.05),M.stone,x,.08,.3));g.add(mesh(box(1.8,.14,.42,.05),M.stone,x,.22,.16));
    g.add(tube([[x,3.35,0],[x,3.5,.2],[x,3.42,.42],[x,3.25,.45]],.025,M.iron,20));g.add(mesh(new THREE.LatheGeometry([[.08,.1],[.25,-.01],[.26,0],[.1,.14],[.02,.16]].map(a=>new THREE.Vector2(...a)),28),M.iron,x,3.12,.45));const b=mesh(new THREE.SphereGeometry(.085,16,12),M.bulb,x,3.08,.45,false);g.add(b)}
  return g}

let M;
export function build(scene,renderer,hi){
  const br=T.brick(),co=T.cobble(),ti=T.tiles();for(const k of Object.values(br))k.repeat.set(1/2.88,1/2.88);for(const k of Object.values(co))k.repeat.set(9,9);
  const pl=(c)=>{const p=T.plaster(c);for(const k of Object.values(p))k.repeat.set(.32,.32);return std({...p,roughness:.92})};for(const k of Object.values(ti))k.repeat.set(9,2);
  M={brick:std({...br,roughness:.88,normalScale:new THREE.Vector2(.8,.8)}),rose:pl('#d98a72'),sage:pl('#e3b25a'),paint:phys({color:'#fbf6ea',roughness:.4,clearcoat:.3}),stone:std({color:'#cfc5b4',roughness:.85}),terracotta:std({color:'#bd5f3c'}),door:phys({color:'#1f6a55',roughness:.35,clearcoat:.8}),doorD:phys({color:'#18594a',roughness:.35}),lit:std({color:'#ffd38c',emissive:'#ff9a3c',emissiveIntensity:.7}),brass:std({color:'#e0b04c',metalness:1,roughness:.25}),iron:std({color:'#2b302f',metalness:.6,roughness:.45}),copper:std({color:'#6fae98',metalness:.35,roughness:.55}),bulb:new THREE.MeshStandardMaterial({color:'#fff2d0',emissive:'#ffb45a',emissiveIntensity:2}),
    glass:new THREE.MeshPhysicalMaterial({color:'#9fc4d6',transparent:true,opacity:.3,roughness:.03,metalness:.2,envMapIntensity:2.2}),inside:[0,1,2,3,4,5,6].map(i=>{const t=T.interior(i);return new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:'#fff',emissiveIntensity:.42,roughness:1})})};
  const st=new THREE.Group(),lv=[];
  // Buildings
  const back=facade({w:18,h:10.4,mat:M.brick,cols:[-6.9,-4.6,-2.3,0,2.3,4.6,6.9],rows:[1.5,4.55,7.55],door:4.6,seed:1});back.position.z=-6;st.add(back);
  const left=facade({w:16,h:8.6,mat:M.rose,cols:[-5.6,-2.8,0,2.8,5.6],rows:[1.5,4.8],seed:4});left.rotation.y=Math.PI/2;left.position.set(-9,0,1.2);st.add(left);
  const right=facade({w:16,h:9.2,mat:M.sage,cols:[-5.6,-2.8,0,2.8,5.6],rows:[1.5,4.8],seed:2});right.rotation.y=-Math.PI/2;right.position.set(9,0,1.2);st.add(right);
  const roof=mesh(new THREE.PlaneGeometry(19,4.4),std({...ti,roughness:.75}),0,11.75,-7.5);roof.rotation.x=-.92;st.add(roof);
  const gutter=mesh(new THREE.CylinderGeometry(.13,.13,18.4,14),M.copper,0,10.35,-5.5);gutter.rotation.z=Math.PI/2;st.add(gutter);
  for(const x of[-5.75,5.75+.0]){st.add(tube([[x,10.3,-5.55],[x,9.9,-5.75],[x,9.4,-5.82],[x,5,-5.82],[x,.3,-5.82],[x,.12,-5.6]],.085,M.copper,60));for(const y of[2.2,5,7.8])st.add(mesh(new THREE.TorusGeometry(.1,.028,8,20),M.copper,x,y,-5.82).rotateX(Math.PI/2))}
  for(const[x,h]of[[-4.2,2],[2.6,2.4]]){st.add(mesh(box(1.1,h,.8,.04),M.brick,x,12.6+h/2,-8));st.add(mesh(box(1.3,.2,1,.05),M.stone,x,12.7+h,-8));for(const q of[-.25,.25])st.add(mesh(new THREE.CylinderGeometry(.13,.17,.5,14),M.terracotta,x+q,13+h,-8))}
  // Ground
  const gr=mesh(new THREE.PlaneGeometry(44,44),std({...co,roughness:.95,normalScale:new THREE.Vector2(1.1,1.1)}),0,0,8,false);gr.rotation.x=-Math.PI/2;scene.add(gr);
  const soil=std({color:'#4a3323',roughness:1});const bed=(x,z,w,d)=>{st.add(mesh(box(w,.16,d,.05),soil,x,.05,z));for(const q of[-1,1]){st.add(mesh(box(w+.16,.24,.13,.04),M.stone,x,.1,z+q*d/2));st.add(mesh(box(.13,.24,d+.1,.04),M.stone,x+q*w/2,.1,z))}};
  bed(-1.1,-5.35,8.6,.95);bed(-7.9,.2,1.7,9.5);bed(8.05,1.2,1.5,9);
  // Shade where walls meet ground
  const ao=new THREE.MeshBasicMaterial({map:T.gradV(),transparent:true,depthWrite:false,color:'#1c1208',opacity:.75});const sh=(w,d,x,z,ry)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),ao);p.rotation.set(-Math.PI/2,0,ry);p.position.set(x,.012,z);scene.add(p)};sh(18,2.6,0,-4.7,0);sh(16,2.4,-7.8,1.2,Math.PI/2);sh(16,2.4,7.8,1.2,-Math.PI/2);
  // Hopscotch, puddles, drain
  const ch=new THREE.Mesh(new THREE.PlaneGeometry(1.7,3.4),new THREE.MeshStandardMaterial({map:T.chalk(),transparent:true,depthWrite:false,roughness:1}));ch.rotation.set(-Math.PI/2,0,-.32);ch.position.set(4.9,.015,1.9);ch.receiveShadow=true;scene.add(ch);
  const pud=(x,z,s)=>{const sp=new THREE.Shape();for(let i=0;i<=40;i++){const a=i/40*6.2832,r=s*(1+.18*Math.sin(a*3+x)+.1*Math.sin(a*5+z));i?sp.lineTo(Math.cos(a)*r*1.5,Math.sin(a)*r):sp.moveTo(r*1.5,0)}const p=mesh(new THREE.ShapeGeometry(sp,20),new THREE.MeshPhysicalMaterial({color:'#5d6a70',roughness:.04,metalness:.35,transparent:true,opacity:.62,envMapIntensity:1.7,depthWrite:false}),x,.017,z,false);p.rotation.x=-Math.PI/2;scene.add(p)};pud(-4.6,2.9,.62);pud(1.7,6,.7);
  st.add(mesh(new THREE.CylinderGeometry(.34,.34,.03,32),std({color:'#5b5f5f',metalness:.7,roughness:.45}),-4.3,.012,.9,false));for(let i=-3;i<4;i++)st.add(mesh(box(.045,.02,.56*Math.cos(i*.4),.01),M.iron,-4.3+i*.085,.022,.9,false));
  // Bicycle against the wall
  const bi=new THREE.Group(),blk=std({color:'#1d1d1f',roughness:.6}),red=phys({color:'#d8402f',roughness:.25,clearcoat:1}),chrome=std({color:'#e8eaec',metalness:1,roughness:.18}),lea=std({color:'#8a5128',roughness:.6});
  for(const x of[-.62,.62]){bi.add(mesh(new THREE.TorusGeometry(.4,.035,10,44),blk,x,.43,0));bi.add(mesh(new THREE.TorusGeometry(.365,.014,8,44),chrome,x,.43,0));bi.add(mesh(new THREE.CylinderGeometry(.04,.04,.1,14).rotateX(Math.PI/2),chrome,x,.43,0));for(let i=0;i<9;i++){const s=mesh(new THREE.CylinderGeometry(.004,.004,.73,4),chrome,x,.43,0,false);s.rotation.z=i/9*Math.PI;bi.add(s)}const f=mesh(new THREE.TorusGeometry(.45,.03,8,24,2.4),red,x,.43,0);f.rotation.z=.3;f.scale.z=1.6;bi.add(f)}
  const bt=(a,b,r,m)=>bi.add(tube([a,[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],b],r,m,4));bt([-.62,.43,0],[-.05,.4,0],.022,red);bt([-.62,.43,0],[-.2,.95,0],.018,red);bt([-.05,.4,0],[-.24,1.05,0],.026,red);bt([-.05,.4,0],[.42,.92,0],.028,red);bt([-.16,.72,0],[.4,1,0],.026,red);bt([.62,.43,0],[.38,1.2,0],.024,red);
  bi.add(tube([[.2,1.27,.3],[.36,1.28,.22],[.42,1.24,0],[.36,1.28,-.22],[.2,1.27,-.3]],.018,chrome,24));bi.add(mesh(box(.3,.08,.2,.04),lea,-.26,1.09,0));bi.add(mesh(new THREE.CylinderGeometry(.21,.16,.26,20,1,true),std({color:'#c79a5b',side:THREE.DoubleSide}),.68,1.16,0));bi.position.set(-6.5,0,-4.2);bi.rotation.set(-.1,.32,0);st.add(bi);
  // Bench and ball
  const wood=std({color:'#b9793f',roughness:.65});const be=new THREE.Group();for(let i=0;i<4;i++)be.add(mesh(box(2,.07,.15,.02),wood,0,.55,-.27+i*.18));for(let i=0;i<3;i++)be.add(mesh(box(2,.15,.06,.02),wood,0,.76+i*.19,-.37-i*.03));for(const q of[-.8,.8]){be.add(mesh(box(.08,.55,.6,.02),M.iron,q,.27,0));be.add(mesh(box(.08,.75,.07,.02),M.iron,q,.85,-.42))}be.position.set(6.4,0,-2.3);be.rotation.y=-.75;st.add(be);
  const ball=mesh(new THREE.SphereGeometry(.27,32,24),phys({color:'#fff',roughness:.35}),5.4,.27,.1);{const[c,g]=T.canvas(256,128);['#ef4136','#fff','#2f7de1','#fff','#ffc52e','#fff'].forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*43,0,43,128)});ball.material.map=T.tex(c);ball.rotation.set(.5,.4,.3)}st.add(ball);
  // Tree
  const bark=std({color:'#6b4a35',roughness:1});st.add(tube([[-6.9,0,3.2],[-6.85,1.2,3.1],[-6.6,2.5,3],[-6.3,3.6,2.9]],.2,bark,30));for(const q of[[-7.6,4.9,3.4],[-5.1,4.9,2.4],[-6.2,5.7,2.2],[-5.9,4.7,4]])st.add(tube([[-6.45,3,2.95],[(-6.4+q[0])/2,3.9,(2.9+q[2])/2],q],.09,bark,16));
  const G=['#7fb23a','#93c247','#6a9f33','#a8cf55'];lv.push(foliage([[-7.7,5.2,3.5,1.35],[-6.3,6.1,2.4,1.5],[-5,5.1,2.4,1.2],[-5.9,4.9,4.2,1.25],[-7.3,6.2,3.1,1.2]].map(a=>({c:V(a[0],a[1],a[2]),r:a[3],n:hi?620:380})),.27,G,false));
  // Shrubs that are there, ivy and flowers that arrive
  const sb=[];for(const[x,z,r]of[[-4.7,-5.3,.5],[2.6,-5.35,.45],[-8,-3.6,.65],[-8.1,3.9,.6],[8.1,-2.4,.6],[8.2,4.7,.55]])sb.push({c:V(x,r*.75,z),r,n:260});lv.push(foliage(sb,.17,['#3f7a37','#51903c','#34693a'],false));
  const iv=[];for(let i=0;i<34;i++){const y=.4+i*.17,x=-8.55+Math.sin(i*.7)*.25+ (i%3)*.3;iv.push({c:V(x+.4,y,-5.88),r:.34,n:38,sy:1,t:i/34*.75,root:V(x+.4,y-.2,-5.95)})}for(let i=0;i<30;i++){const y=.4+i*.16;iv.push({c:V(8.86,y,-3.2+Math.sin(i*.8)*.5),r:.34,n:38,sy:1,t:i/30*.8,root:V(8.95,y-.2,-3.2)})}lv.push(foliage(iv,.135,['#4f9a3c','#66b046','#3d8238'],true));
  const fs=[],pal=['#ff5d8f','#ffd23f','#ffffff','#ff8a3c','#b06bff','#ff4d4d'];const bedF=(x0,x1,z0,z1,n)=>{for(let i=0;i<n;i++)fs.push({p:V(rand(x0,x1),.1,rand(z0,z1)),h:rand(.35,.85),r:rand(.09,.16),c:pal[R()*6|0],t:rand(.02,.85),m:R()<.3?'#7a3b1e':'#ffc933'})};bedF(-5.2,3,-5.7,-5,150);bedF(-8.6,-7.2,-4.2,4.7,130);bedF(7.5,8.6,-3,5.4,110);
  for(let i=0;i<34;i++){const s=R()<.5?-1:1;fs.push({p:V(s*rand(3.9,7),0,rand(4.5,9)),h:rand(.14,.26),r:rand(.05,.08),c:R()<.6?'#fff':'#ffd23f',t:rand(.3,.85)})}
  lv.push(flowers(fs));lv.push(grass([[-5.3,3.1,-5.8,-4.95],[-8.7,-7.1,-4.4,4.8],[7.4,8.7,-3.2,5.5]],hi?2600:1500,false));lv.push(grass([[-8.8,-5,4,10],[5,8.8,5.5,10],[-6.9,-6,-2,4],[6.6,7.3,-2,5]],900,true));
  // Collect living parts from facades before baking the static ones
  st.updateMatrixWorld(true);const mv=[];st.traverse(o=>{if(o.userData.live)mv.push(o)});for(const o of mv){o.geometry.applyMatrix4(o.matrixWorld);const b=o.geometry.attributes.aBase;const v=V(0,0,0);for(let i=0;i<b.count;i++){v.fromBufferAttribute(b,i).applyMatrix4(o.matrixWorld);b.setXYZ(i,v.x,v.y,v.z)}o.removeFromParent()}
  const byM=new Map();for(const o of[...lv,...mv]){const k=o.material.customProgramCacheKey()+o.castShadow;if(!byM.has(k))byM.set(k,{m:o.material,c:o.castShadow,l:[]});byM.get(k).l.push(o.geometry)}for(const{m,c,l}of byM.values()){const q=new THREE.Mesh(mergeGeometries(l),m);q.castShadow=c;q.receiveShadow=true;q.frustumCulled=false;scene.add(q)}
  scene.add(bake(st));
  // Laundry
  const wash=[];const line=(y,z)=>x=>y-.55*(1-(x/9)**2);const L1=line(7.5,-1.6);scene.add(tube(Array.from({length:13},(_,i)=>{const x=-9+i*1.5;return[x,L1(x),-1.6]}),.014,M.iron,60));
  const cloth=(x,w,h,c1,c2,shirt)=>{const[cv,g]=T.canvas(128,128);g.fillStyle=c1;g.fillRect(0,0,128,128);if(c2){g.fillStyle=c2;for(let i=0;i<5;i++)g.fillRect(0,i*26+8,128,12)}let ge;if(shirt){const s=new THREE.Shape();[[-.5,0],[-.18,0],[-.1,-.08],[.1,-.08],[.18,0],[.5,0],[.72,-.3],[.52,-.42],[.4,-.3],[.4,-1],[-.4,-1],[-.4,-.3],[-.52,-.42],[-.72,-.3]].forEach(([a,b],i)=>i?s.lineTo(a*w,b*h):s.moveTo(a*w,b*h));ge=new THREE.ShapeGeometry(s)}else{ge=new THREE.PlaneGeometry(w,h,10,10);ge.translate(0,-h/2,0)}
    const o=mesh(ge,std({map:T.tex(cv),side:THREE.DoubleSide,roughness:.95}),x,L1(x)-.01,-1.6);o.userData.b=ge.attributes.position.array.slice();scene.add(o);wash.push(o);for(const q of[-.36,.36])scene.add(mesh(box(.04,.13,.05,.01),wood,x+q*w,L1(x)+.02,-1.6))};
  cloth(-5.2,1.1,1.25,'#f7f3e8','#3f7fc4',1);cloth(-3.4,1.5,1.3,'#fff6e4');cloth(-1.6,.8,.95,'#f3b53f',null,1);cloth(.2,1.3,1.5,'#e8604c','#fbe9d6');cloth(2,.9,1.05,'#7cc0b0',null,1);cloth(3.8,1.4,1.2,'#f4efe2','#e88ba0');cloth(5.5,1,1.2,'#4c74b8',null,1);
  // String lights
  const bulbs=[],bm=new THREE.MeshStandardMaterial({color:'#fff0cf',emissive:'#ffae4a',emissiveIntensity:.15});const strings=[[-9,6.2,3.6,9,6.6,-1,1.5],[-9,6.6,-1.2,9,6.1,4.2,1.6]];for(const[x0,y0,z0,x1,y1,z1,s]of strings){const at=t=>[x0+(x1-x0)*t,y0+(y1-y0)*t-s*4*t*(1-t)*.5,z0+(z1-z0)*t];scene.add(tube(Array.from({length:21},(_,i)=>at(i/20)),.012,M.iron,80));for(let i=1;i<18;i++)bulbs.push(at(i/18))}
  const bi2=new THREE.InstancedMesh(new THREE.SphereGeometry(.085,14,10),bm,bulbs.length),cap=new THREE.InstancedMesh(new THREE.CylinderGeometry(.035,.045,.09,8),M.iron,bulbs.length),mm=new THREE.Matrix4();bulbs.forEach((b,i)=>{bi2.setMatrixAt(i,mm.makeTranslation(b[0],b[1]-.14,b[2]));cap.setMatrixAt(i,mm.makeTranslation(b[0],b[1]-.04,b[2]))});scene.add(bi2,cap);
  // Sky
  const sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{uT:live.time},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float a=0.,w=.5;for(int i=0;i<5;i++){a+=w*n(p);p=p*2.03+7.;w*=.5;}return a;}
    void main(){float y=max(d.y,0.);vec3 c=mix(vec3(1.,.78,.52),vec3(.42,.70,.93),smoothstep(0.,.42,y));c=mix(c,vec3(.17,.42,.78),smoothstep(.35,1.,y));vec2 p=d.xz/(y+.18)*1.1+uT*.006;float f=smoothstep(.48,.8,fb(p));float s=fb(p+vec2(.12,-.1));c=mix(c,mix(vec3(1.02,.98,.94),vec3(.93,.76,.70),smoothstep(.35,.75,s)),f*.9);gl_FragColor=vec4(c*1.15,1.);}`}));scene.add(sky);
  // Reflections
  const es=new THREE.Scene();es.add(new THREE.Mesh(new THREE.SphereGeometry(20,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 d;void main(){vec3 c=mix(vec3(.95,.66,.42),vec3(.42,.66,1.),smoothstep(0.,.6,d.y));c=mix(vec3(.30,.25,.20),c,smoothstep(-.08,.06,d.y));if(abs(d.x)>.62&&d.y<.45&&d.y>0.)c=vec3(.72,.5,.34);float s=max(dot(d,normalize(vec3(-.55,.62,.6))),0.);c+=vec3(1.,.8,.5)*(pow(s,40.)*7.+pow(s,6.)*.5);c+=smoothstep(.93,.96,dot(d,normalize(vec3(.7,.5,.6))))*vec3(.8,.9,1.)*1.6;gl_FragColor=vec4(c,1.);}`})));
  const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(es,.02).texture;scene.environmentIntensity=.62;
  const sun=new THREE.DirectionalLight('#ffd29a',4.2);sun.position.set(-9,14,12);sun.target.position.set(0,1,-1);sun.castShadow=true;sun.shadow.mapSize.setScalar(hi?4096:2048);Object.assign(sun.shadow.camera,{left:-13,right:13,top:13,bottom:-10,near:1,far:45});sun.shadow.bias=-.0004;sun.shadow.normalBias=.035;sun.shadow.radius=hi?4:2.5;scene.add(sun,sun.target);
  scene.add(new THREE.HemisphereLight('#a9cdf5','#8a5f3c',.85));const rim=new THREE.DirectionalLight('#8fb8ff',.7);rim.position.set(8,6,-5);scene.add(rim);
  const warm=new THREE.PointLight('#ff9d45',0,14,1.6);warm.position.set(0,4.6,.8);scene.add(warm);scene.fog=new THREE.Fog('#e9c9a4',26,70);
  return{sun,update(t,clean){live.time.value=t;bm.emissiveIntensity=.15+clean*5.2*(clean>.98?1:.35);warm.intensity=clean>.98?34:0;
    for(const o of wash){const p=o.geometry.attributes.position,b=o.userData.b;for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1];p.array[i*3+2]=Math.sin(t*1.8+x*2.4+o.position.x)*.13*-y+Math.sin(t*2.7+y*3)*.04*-y+.1*-y}p.needsUpdate=true;o.geometry.computeVertexNormals()}}}}
export{flowers,grass,tube,living};
