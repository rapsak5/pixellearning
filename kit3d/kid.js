// Boern og voksne til 3D-prototyperne. Samme byggeklodser som Skraldehelten, men med valgfrit haar, toej og humoer.
import * as THREE from 'three';
import{std,phys,box,mesh}from'../skraldehelten/js/world.js';
import{blobShadow}from'../skraldehelten/js/cast.js';
const V=(x,y,z)=>new THREE.Vector3(x,y,z),S=(r,a=24,b=18)=>new THREE.SphereGeometry(r,a,b),Lz=(p,n=36)=>new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(...q)),n),Cap=(r,l)=>new THREE.CapsuleGeometry(r,l,6,16);
const smooth=(p,n=24)=>new THREE.SplineCurve(p.map(q=>new THREE.Vector2(...q))).getPoints(n).map(v=>[Math.max(v.x,.0001),v.y]);
const eyeM=phys({color:'#1d0f0a',roughness:.08,clearcoat:1,clearcoatRoughness:.05}),glint=new THREE.MeshBasicMaterial({color:'#fff'}),white=phys({color:'#fff',roughness:.18,clearcoat:1}),lip=std({color:'#a13a30',roughness:.4}),tearM=phys({color:'#8fd3ff',roughness:.05,clearcoat:1,transparent:true,opacity:.85});
const cloth=c=>phys({color:c,roughness:.7,clearcoat:.05,sheen:1,sheenColor:new THREE.Color(c).lerp(new THREE.Color('#fff'),.6),sheenRoughness:.5});
const dk=(c,k=.78)=>'#'+new THREE.Color(c).multiplyScalar(k).getHexString();
export{cloth,dk};

export function makeKid(o={}){o={skin:'#ffc49c',hair:'#7a3a18',style:'kort',top:'#e8483a',pants:'#3d6fb8',shoe:'#fdfdfb',short:false,adult:false,vest:null,s:1,...o};
  const g=new THREE.Group(),body=new THREE.Group();g.add(body);
  const M={top:cloth(o.top),topD:cloth(dk(o.top)),arm:cloth(o.top),pants:cloth(o.pants),skin:phys({color:o.skin,roughness:.5,clearcoat:.18,sheen:.6,sheenColor:new THREE.Color('#ff9a7a')}),hand:phys({color:o.skin,roughness:.5,clearcoat:.18}),shoe:phys({color:o.shoe,roughness:.3,clearcoat:.8}),sole:std({color:'#bfae96'}),hair:phys({color:o.hair,roughness:.5,clearcoat:.4})};
  const A=o.adult,TH=A?1.02:.7,LH=A?.9:.5,HY=LH+TH+.22; // torso- og benlaengde, hovedets hoejde
  const prof=smooth(A?[[0,0],[.2,.01],[.31,.1],[.33,.3],[.31,.6],[.27,.85],[.16,1.0],[0,1.02]]:[[0,0],[.2,.01],[.33,.1],[.37,.26],[.33,.46],[.24,.62],[.15,.69],[0,.7]]);
  const torso=mesh(Lz(prof),M.top,0,LH-.08,0);torso.scale.z=.86;body.add(torso);
  const collar=mesh(new THREE.TorusGeometry(.17,.05,12,28).rotateX(Math.PI/2),M.topD,0,LH+TH-.03,0);body.add(collar);
  if(o.vest){const vm=phys({color:o.vest,roughness:.5}),rf=std({color:'#f4f6f2',metalness:.35,roughness:.22,emissive:'#cfd8c8',emissiveIntensity:.25});const v=mesh(Lz(prof.map(([x,y])=>[x+.018,y]).filter(q=>q[1]>.08&&q[1]<TH-.1)),vm,0,LH-.08,0);v.scale.z=.9;body.add(v);for(const y of[.3,.5]){const r=mesh(new THREE.TorusGeometry(A?.335:.36,.03,8,32).rotateX(Math.PI/2),rf,0,LH-.08+y*(A?1.3:1),0);r.scale.z=.9;body.add(r)}}
  if(o.star){const s=mesh(S(.09),phys({color:o.star,roughness:.3}),0,LH+TH*.45,.3);s.scale.z=.3;body.add(s)}
  // Hoved
  const head=new THREE.Group();head.position.y=HY;if(A)head.scale.setScalar(.8);body.add(head);const sk=mesh(S(.4,40,30),M.skin);sk.scale.set(1.08,.96,1);head.add(sk);
  for(const s of[-1,1]){const e=mesh(S(.095),M.skin,s*.42,-.04,0);e.scale.set(.6,1,.9);head.add(e);const c=mesh(S(.085),new THREE.MeshBasicMaterial({color:'#ff6d5a',transparent:true,opacity:.3,depthWrite:false}),s*.225,-.115,.31,false);c.scale.set(1,.68,.25);c.rotation.y=s*.62;head.add(c)}
  const nose=mesh(S(.055),M.skin,0,-.05,.4);nose.scale.set(1.1,.85,.8);head.add(nose);
  const eyes=[];for(const s of[-1,1]){const e=new THREE.Group();e.position.set(s*.15,.045,.352);e.rotation.y=s*.34;const b=mesh(S(.078),eyeM,0,0,0,false);b.scale.set(.82,1.18,.5);e.add(b);const h=mesh(S(.024,10,8),glint,.022,.045,.036,false);h.scale.z=.5;e.add(h);e.add(mesh(S(.012,8,6),glint,-.022,-.034,.036,false));head.add(e);eyes.push(e)}
  const brows=[];for(const s of[-1,1]){const b=mesh(Cap(.017,.085).rotateZ(Math.PI/2),M.hair,s*.155,.175,.368,false);b.rotation.set(0,s*.35,s*-.12);b.userData.s=s;head.add(b);brows.push(b)}
  const tubeM=(a,b,c)=>mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(...a),V(...b),V(...c)),16,.014,8),lip,0,0,0,false);
  const F={smile:tubeM([-.095,-.135,.372],[0,-.215,.41],[.095,-.135,.372]),sad:tubeM([-.08,-.2,.365],[0,-.135,.41],[.08,-.2,.365]),flat:tubeM([-.07,-.17,.375],[0,-.172,.4],[.07,-.17,.375])};
  const laugh=new THREE.Group();{const s=new THREE.Shape();s.moveTo(-.115,0);s.quadraticCurveTo(0,.03,.115,0);s.bezierCurveTo(.1,-.17,-.1,-.17,-.115,0);const m=mesh(new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,curveSegments:16}),std({color:'#6b1c1c',roughness:.5}),0,-.13,.362,false);m.rotation.x=.2;laugh.add(m);laugh.add(mesh(box(.15,.03,.02,.012),white,0,-.137,.386,false));const t=mesh(S(.05),phys({color:'#ff7d7d'}),0,-.225,.35,false);t.scale.set(1.15,.55,.5);laugh.add(t)}F.laugh=laugh;
  const oh=mesh(S(.045),std({color:'#6b1c1c',roughness:.5}),0,-.175,.385,false);oh.scale.set(1,1.2,.4);F.oh=oh;
  for(const k in F){F[k].visible=false;head.add(F[k])}
  const tears=[];for(const s of[-1,1]){const t=mesh(S(.028,10,8),tearM,s*.17,-.07,.38,false);t.scale.y=1.5;t.visible=false;head.add(t);tears.push(t)}
  // Haar
  const hg=new THREE.Group();head.add(hg);const cap=mesh(new THREE.SphereGeometry(.425,36,18,0,6.2832,0,Math.PI*.5),M.hair);cap.scale.set(1.09,1.0,1.04);cap.rotation.x=-.28;cap.position.y=.035;hg.add(cap);
  const st=o.style;
  if(st==='kort'||st==='rotter'||st==='knold'){for(let i=-3;i<=3;i++){const c=mesh(new THREE.ConeGeometry(.075,.17,8),M.hair,i*.085,.3-Math.abs(i)*.016,.33-Math.abs(i)*.03);c.rotation.set(Math.PI*.84,0,-i*.14);hg.add(c)}}
  if(st==='kort'){for(let i=0;i<14;i++){const a=(i/13-.5)*4.2+Math.PI,c=mesh(new THREE.ConeGeometry(.07,.2,8),M.hair,Math.sin(a)*.41,-.02,Math.cos(a)*.39);c.rotation.set(Math.PI-.3*Math.cos(a),0,.3*Math.sin(a));hg.add(c)}const tuft=mesh(new THREE.ConeGeometry(.07,.2,8),M.hair,.05,.47,.02);tuft.rotation.z=-.5;hg.add(tuft)}
  if(st==='lang'||st==='pande'){const b=mesh(Lz(smooth([[.0,.42],[.3,.36],[.44,.1],[.45,-.25],[.4,-.52],[.3,-.6],[.0,-.6]]),32),M.hair,0,.02,-.1);b.scale.set(1.04,1,.82);hg.add(b);for(const s of[-1,1]){const l=mesh(Cap(.085,.34),M.hair,s*.42,-.2,.1);l.rotation.z=s*.06;hg.add(l)}const fr=mesh(new THREE.SphereGeometry(.43,30,10,0,6.2832,0,Math.PI*.22),M.hair,0,.03,.03);fr.rotation.x=.75;fr.scale.set(1.05,1,1);hg.add(fr)}
  if(st==='rotter'){for(const s of[-1,1]){const p=mesh(S(.15),M.hair,s*.5,.02,-.06);p.scale.set(.85,1.25,.85);p.rotation.z=-s*.5;hg.add(p);const p2=mesh(new THREE.ConeGeometry(.11,.3,12),M.hair,s*.6,-.2,-.06);p2.rotation.z=s*2.75;hg.add(p2);hg.add(mesh(new THREE.TorusGeometry(.07,.028,8,16),phys({color:o.band||'#ff5d8f'}),s*.47,.07,-.05).rotateY(Math.PI/2))}}
  if(st==='knold'){hg.add(mesh(S(.17),M.hair,0,.5,-.1));hg.add(mesh(new THREE.TorusGeometry(.1,.03,8,18).rotateX(Math.PI/2),phys({color:o.band||'#ffd23f'}),0,.4,-.08))}
  if(st==='kroel'){for(let i=0;i<40;i++){const a=i*2.4,y=.02+.44*Math.sqrt(i/40),r=.44*Math.sqrt(1-(y/.47)**2);if(Math.cos(a)>.35&&y<.26)continue;const c=mesh(S(.1+.03*Math.sin(i*7),10,8),M.hair,Math.sin(a)*r*1.05,y,Math.cos(a)*r-.03);hg.add(c)}}
  if(st==='skaeg'){for(let i=-3;i<=3;i++){const c=mesh(S(.09,10,8),M.hair,i*.085,-.24-.04*Math.cos(i*.5),.3-Math.abs(i)*.03);hg.add(c)}for(let i=0;i<12;i++){const a=(i/11-.5)*3.6+Math.PI;hg.add(mesh(S(.09,10,8),M.hair,Math.sin(a)*.42,.02,Math.cos(a)*.4))}}
  // Arme og ben
  const UA=A?.24:.13,FA=A?.2:.1;
  const arm=s=>{const a=new THREE.Group();a.position.set(s*(A?.3:.27),LH+TH-.1,0);const m1=mesh(S(.115),M.arm),m2=mesh(Cap(.092,UA),M.arm,0,-.06-UA/2,0);a.add(m1,m2);const f=new THREE.Group();f.position.y=-.11-UA;const m3=mesh(Cap(.085,FA),o.short?M.skin:M.arm,0,-.02-FA/2,0);f.add(m3);const h=mesh(S(.105),M.hand,0,-.1-FA,0);h.scale.set(.95,1.05,.9);f.add(h);a.add(f);body.add(a);a.userData={f,h,sl:[m1,m2,m3]};return a};
  const leg=s=>{const a=new THREE.Group();a.position.set(s*.155,LH,0);const L=LH-.5;const m1=mesh(Cap(.13,.12+L),M.pants,0,-.1-L/2,0);a.add(m1);const b=mesh(new THREE.CylinderGeometry(.135,.135,.14,20),M.shoe,0,-.33-L,0);a.add(b);const t=mesh(S(.15),M.shoe,0,-.4-L,.065);t.scale.set(.98,.72,1.35);a.add(t);const q=mesh(box(.28,.05,.42,.024,3),M.sole,0,-.475-L,.06);a.add(q);body.add(a);a.userData={m1,shoe:[b,t],sole:q,L};return a};
  const aL=arm(1),aR=arm(-1),lL=leg(1),lR=leg(-1);
  const sha=blobShadow(.62,.6);g.add(sha);g.scale.setScalar(o.s);
  let face='smile';
  const h={g,body,head,hg,eyes,brows,aL,aR,lL,lR,M,o,torso,collar,HY,LH,TH,hero:!!o.hero,t:Math.random()*9,ph:0,speed:0,carry:0,joy:0,wave:0,sit:0,cry:0,sad:0,read:0,reach:0,hand:0,handR:0,shake:0,nod:0,tilt:0,look:0,lean:0,blink:2,shh:0,
    hold(){return V(0,HY+.76,.12)},
    face(f){face=f;for(const k in F)F[k].visible=k===f},
    update(dt){h.t+=dt;const r=Math.min(1,h.speed/3.5);h.ph+=dt*(4+h.speed*2.5);const s=Math.sin(h.ph),c=Math.cos(h.ph),br=Math.sin(h.t*2.2),sit=h.sit,cry=h.cry;
      lL.rotation.x=s*.95*r*(1-sit)-1.5*sit;lR.rotation.x=-s*.95*r*(1-sit)-1.5*sit;lL.rotation.z=.12*sit;lR.rotation.z=-.12*sit;
      body.position.y=Math.abs(c)*.09*r+br*.008*(1-r)+h.joy*Math.abs(Math.sin(h.t*7))*.42-sit*(LH-.16)+(cry?Math.abs(Math.sin(h.t*9))*.02:0);body.rotation.x=.16*r+h.lean+h.sad*.12+cry*.1;body.rotation.z=s*.05*r;body.scale.set(1-br*.006,1+br*.01,1);
      const K=h.carry,w=h.wave,rd=h.read,rc=h.reach,hd=h.hand,fr=1-Math.max(K,cry,rd);
      let lx=(-s*.9*r)*fr-2.85*K-2.1*cry-1.05*rd,rx=(s*.9*r)*fr-2.85*K-2.1*cry-1.05*rd,lz=.32*fr-.16*K+h.joy*2.3+br*.03-.55*cry-.2*rd,rz=-.32*fr+.16*K-h.joy*2.3-br*.03+.55*cry+.2*rd,lf=-.35-.5*r*fr+K*.3-1.5*cry-.9*rd,rf=lf;
      if(w){rz=rz*(1-w)-(2.5+Math.sin(h.t*10)*.38)*w;rx*=1-w;rf=rf*(1-w)-.25*w}
      if(rc){rx=rx*(1-rc)-1.35*rc;rz=rz*(1-rc)-.1*rc;rf=rf*(1-rc)-.1*rc}
      if(hd){lz=lz*(1-hd)+.75*hd;lx*=1-hd;lf=lf*(1-hd)-.15*hd}
      if(h.handR){const q=h.handR;rz=rz*(1-q)-.75*q;rx*=1-q;rf=rf*(1-q)-.15*q}
      if(h.shh){rx=rx*(1-h.shh)-1.9*h.shh;rz=rz*(1-h.shh)+.62*h.shh;rf=rf*(1-h.shh)-1.75*h.shh}
      aL.rotation.x=lx;aR.rotation.x=rx;aL.rotation.z=lz;aR.rotation.z=rz;aL.userData.f.rotation.x=lf;aR.userData.f.rotation.x=rf;
      head.rotation.y=h.look*(1-r)+Math.sin(h.t*.7)*.08*(1-r)*(1-rd)+(h.shake?Math.sin(h.t*11)*.42*h.shake:0);head.rotation.z=Math.sin(h.t*1.1)*.03+(h.joy?Math.sin(h.t*7)*.1:0);head.rotation.x=-.05*r-K*.2-h.joy*.12+h.tilt+h.sad*.2+cry*.16+rd*.36+(h.nod?Math.sin(h.t*9)*.2*h.nod:0);
      h.blink-=dt;const bl=h.blink<.12?Math.abs(h.blink-.06)/.06:1;if(h.blink<0)h.blink=1.6+Math.random()*3;const shut=cry>.5||face==='laugh'&&h.joy>.3?.18:1;for(const e of eyes)e.scale.y=Math.max(.08,bl*shut);
      const sd=Math.max(h.sad,cry);for(const b of brows){const q=b.userData.s;b.rotation.z=q*(-.12+.5*sd-(face==='oh'?.1:0));b.position.y=.175+(face==='oh'?.04:0)+sd*.01}
      for(let i=0;i<2;i++){const t=tears[i];t.visible=cry>.3;if(t.visible){const k=(h.t*.9+i*.5)%1;t.position.y=-.07-k*.22;t.scale.setScalar(.6+.6*Math.sin(k*3.14));t.scale.y*=1.5}}
      sha.material.opacity=.6-Math.max(0,body.position.y)*.6}};
  h.face(o.face||'smile');return h}

// Bold med striber
export function makeBall(r=.27,cols=['#ef4136','#fff','#2f7de1','#fff','#ffc52e','#fff']){const c=document.createElement('canvas');c.width=256;c.height=128;const x=c.getContext('2d');cols.forEach((k,i)=>{x.fillStyle=k;x.fillRect(i*256/cols.length,0,256/cols.length+1,128)});const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const g=new THREE.Group(),m=mesh(S(r,28,20),phys({map:t,roughness:.35}),0,r,0);m.rotation.set(.5,.4,.3);g.add(m);g.add(blobShadow(r*1.5,.5));return{g,m,r}}
