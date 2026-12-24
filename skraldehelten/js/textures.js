// Procedurally painted materials: brick, cobbles, plaster, labels and bin signs.
import * as THREE from 'three';
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const R=rng(20261224);
export const rand=(a=1,b)=>b===undefined?R()*a:a+R()*(b-a);
export function canvas(w,h=w){const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d',{willReadFrequently:true})]}
export function tex(c,{srgb=true,rep=true}={}){const t=new THREE.CanvasTexture(c);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,w,h,r);}
function speckle(g,w,h,a,n){const d=g.getImageData(0,0,w,h),p=d.data;for(let i=0;i<p.length;i+=4){const k=(R()-.5)*a;p[i]+=k;p[i+1]+=k;p[i+2]+=k}g.putImageData(d,0,0);
  for(let i=0;i<n;i++){const x=R()*w,y=R()*h,r=20+R()*90,q=g.createRadialGradient(x,y,0,x,y,r),dark=R()<.5;q.addColorStop(0,dark?'rgba(40,20,10,.08)':'rgba(255,240,210,.08)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)}}
export function normalFrom(hc,k=2){const w=hc.width,h=hc.height,s=hc.getContext('2d').getImageData(0,0,w,h).data,[c,g]=canvas(w,h),o=g.createImageData(w,h),d=o.data;
  const H=(x,y)=>s[(((y+h)%h)*w+(x+w)%w)*4];
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const dx=(H(x-1,y)-H(x+1,y))/255*k,dy=(H(x,y+1)-H(x,y-1))/255*k,l=1/Math.hypot(dx,dy,1),i=(y*w+x)*4;d[i]=(dx*l*.5+.5)*255;d[i+1]=(dy*l*.5+.5)*255;d[i+2]=(l*.5+.5)*255;d[i+3]=255}
  g.putImageData(o,0,0);return tex(c,{srgb:false})}

export function brick(){const S=1024,[c,g]=canvas(S),[hc,hg]=canvas(S);g.fillStyle='#b9aa8c';g.fillRect(0,0,S,S);hg.fillStyle='#303030';hg.fillRect(0,0,S,S);
  const rows=18,n=6,bw=S/n,bh=S/rows,j=6;
  for(let r=0;r<rows;r++)for(let i=-1;i<=n;i++){const x=(i+(r%2)*.5)*bw,id=((i+n)%n)+r*31,q=rng(id*977+5),L=62+q()*14,H=36+q()*9,s=42+q()*18;
    g.fillStyle=`hsl(${H} ${s}% ${L}%)`;rr(g,x+j/2,r*bh+j/2,bw-j,bh-j,4);g.fill();
    g.fillStyle=`rgba(255,240,200,${.1+q()*.12})`;g.fillRect(x+j,r*bh+j/2+1,bw-2*j,4);g.fillStyle='rgba(90,50,20,.18)';g.fillRect(x+j,r*bh+bh-j/2-6,bw-2*j,5);
    const v=190+q()*50|0;hg.fillStyle=`rgb(${v},${v},${v})`;rr(hg,x+j/2,r*bh+j/2,bw-j,bh-j,7);hg.fill()}
  speckle(g,S,S,20,30);speckle(hg,S,S,26,0);return{map:tex(c),normalMap:normalFrom(hc,2.4)}}

export function cobble(){const S=1024,[c,g]=canvas(S),[hc,hg]=canvas(S),[rc,rg]=canvas(S);g.fillStyle='#4b4a3a';g.fillRect(0,0,S,S);hg.fillStyle='#101010';hg.fillRect(0,0,S,S);rg.fillStyle='#fff';rg.fillRect(0,0,S,S);
  for(let i=0;i<5000;i++){g.fillStyle=R()<.4?'rgba(96,128,52,.6)':'rgba(30,26,18,.4)';g.fillRect(R()*S,R()*S,3,3)}
  const rows=14,rh=S/rows;
  for(let r=0;r<rows;r++){let x=-R()*60;const start=x,cells=[];while(x<S+start-40){let w=66+R()*46;if(S+start-(x+w)<50)w=S+start-x;cells.push([x,w]);x+=w}
    for(const[cx,w]of cells){const q=rng(cx*13+r*777|0),L=52+q()*20,h=[34,28,210,20][q()*4|0],s=5+q()*9,v=150+q()*90|0,rt=6+q()*10,ox=(q()-.5)*4;
      for(const off of[0,S]){const X=cx+off+4,Y=r*rh+4+ox,W=w-8,HH=rh-8;
        g.fillStyle=`hsl(${h} ${s}% ${L}%)`;rr(g,X,Y,W,HH,14+rt);g.fill();
        let q2=g.createLinearGradient(0,Y,0,Y+HH);q2.addColorStop(0,'rgba(255,250,235,.28)');q2.addColorStop(.35,'rgba(255,255,255,0)');q2.addColorStop(1,'rgba(30,24,30,.35)');g.fillStyle=q2;rr(g,X,Y,W,HH,14+rt);g.fill();
        for(let k=0;k<7;k++){const t=k/6,z=(v*(.35+.65*Math.sin(t*Math.PI/2)))|0;hg.fillStyle=`rgb(${z},${z},${z})`;rr(hg,X+k*2.6,Y+k*2.6,W-k*5.2,HH-k*5.2,Math.max(4,16+rt-k*2));hg.fill()}
        const ro=110+q()*70|0;rg.fillStyle=`rgb(${ro},${ro},${ro})`;rr(rg,X+3,Y+3,W-6,HH-6,14);rg.fill()}}}
  speckle(g,S,S,30,26);speckle(hg,S,S,20,0);return{map:tex(c),normalMap:normalFrom(hc,3),roughnessMap:tex(rc,{srgb:false})}}

export function plaster(col){const S=512,[c,g]=canvas(S),[hc,hg]=canvas(S);g.fillStyle=col;g.fillRect(0,0,S,S);hg.fillStyle='#888';hg.fillRect(0,0,S,S);
  for(let i=0;i<900;i++){const x=R()*S,y=R()*S,r=4+R()*26;g.fillStyle=R()<.5?'rgba(255,255,255,.035)':'rgba(60,20,10,.035)';hg.fillStyle=R()<.5?'rgba(255,255,255,.05)':'rgba(0,0,0,.05)';for(const q of[g,hg]){q.beginPath();q.ellipse(x,y,r,r*.5,R()*3,0,7);q.fill()}}
  speckle(g,S,S,12,20);speckle(hg,S,S,18,0);return{map:tex(c),normalMap:normalFrom(hc,1.5)}}

export function tiles(){const S=512,[c,g]=canvas(S),[hc,hg]=canvas(S),n=6,m=6,w=S/n,h=S/m;for(let r=0;r<m;r++)for(let i=0;i<n;i++){const q=rng(r*91+i*7+3);g.fillStyle=`hsl(${10+q()*9} ${56+q()*14}% ${40+q()*12}%)`;g.fillRect(i*w,r*h,w,h);
    let a=hg.createLinearGradient(i*w,0,i*w+w,0);a.addColorStop(0,'#111');a.addColorStop(.45,'#eee');a.addColorStop(.85,'#777');a.addColorStop(1,'#111');hg.fillStyle=a;hg.fillRect(i*w,r*h,w,h);
    let b=g.createLinearGradient(0,r*h,0,r*h+h);b.addColorStop(0,'rgba(40,0,0,.45)');b.addColorStop(.25,'rgba(0,0,0,0)');g.fillStyle=b;g.fillRect(i*w,r*h,w,h);hg.fillStyle='rgba(0,0,0,.7)';hg.fillRect(i*w,r*h,w,7)}
  speckle(g,S,S,24,10);return{map:tex(c),normalMap:normalFrom(hc,2.5)}}

export function interior(kind){const[c,g]=canvas(256,320),q=g.createLinearGradient(0,0,0,320);q.addColorStop(0,'#ffcf86');q.addColorStop(1,'#b8672f');g.fillStyle=q;g.fillRect(0,0,256,320);
  g.fillStyle='rgba(120,50,20,.35)';g.fillRect(0,230,256,90);
  const l=g.createRadialGradient(128,95,4,128,95,150);l.addColorStop(0,'#fff6d8');l.addColorStop(.2,'rgba(255,232,170,.8)');l.addColorStop(1,'rgba(255,200,120,0)');g.fillStyle=l;g.fillRect(0,0,256,320);
  g.fillStyle='#d4552f';g.beginPath();g.moveTo(98,95);g.lineTo(158,95);g.lineTo(142,58);g.lineTo(114,58);g.fill();g.fillStyle='#5a2c18';g.fillRect(126,0,3,58);
  if(kind%3!==1){g.fillStyle=['#f6ead4','#dfe7da','#f0c9b4'][kind%3];for(const s of[0,1]){g.save();if(s){g.translate(256,0);g.scale(-1,1)}g.beginPath();g.moveTo(0,0);g.lineTo(84,0);g.quadraticCurveTo(70,170,24,320);g.lineTo(0,320);g.fill();g.fillStyle='rgba(120,70,40,.16)';for(let i=0;i<4;i++)g.fillRect(8+i*15,0,5,290-i*50);g.fillStyle=['#f6ead4','#dfe7da','#f0c9b4'][kind%3];g.restore()}}
  g.fillStyle='#2f3a26';if(kind%4===1){g.fillRect(104,268,48,52);for(let i=0;i<9;i++){g.save();g.translate(128,270);g.rotate((i-4)*.33);g.beginPath();g.ellipse(0,-44,10,46,0,0,7);g.fill();g.restore()}}
  if(kind%4===2){g.fillStyle='#38241c';g.beginPath();g.ellipse(150,284,36,40,0,0,7);g.arc(150,226,24,0,7);g.fill();g.beginPath();g.moveTo(129,218);g.lineTo(132,190);g.lineTo(148,206);g.moveTo(171,218);g.lineTo(168,190);g.lineTo(152,206);g.fill();g.fillStyle='#ffe08a';g.beginPath();g.arc(141,226,4,0,7);g.arc(159,226,4,0,7);g.fill()}
  return tex(c,{rep:false})}

export function blob(){const[c,g]=canvas(128),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.45,'rgba(0,0,0,.6)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c,{rep:false})}
export function glow(){const[c,g]=canvas(128),q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.25,'rgba(255,255,255,.45)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);return tex(c,{rep:false})}
export function ring(){const[c,g]=canvas(256);g.strokeStyle='#fff';g.shadowColor='#fff';g.shadowBlur=22;g.lineWidth=12;g.setLineDash([64,34]);g.lineCap='round';g.beginPath();g.arc(128,128,98,0,7);g.stroke();g.stroke();return tex(c,{rep:false})}
export function gradV(){const[c,g]=canvas(4,128),q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.35,'rgba(0,0,0,.3)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,4,128);return tex(c,{rep:false})}

// Bin signs, drawn from scratch in the national sorting colours.
export function sign(kind,col){const S=512,[c,g]=canvas(S);g.fillStyle=col;g.fillRect(0,0,S,S);g.fillStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(256,256,215,0,7);g.fill();g.fillStyle=g.strokeStyle='#fff';g.lineJoin=g.lineCap='round';g.lineWidth=20;
  const P=(d,f=1)=>{const p=new Path2D(d);f?g.fill(p):g.stroke(p)};
  if(kind==='mad'){P('M250 190c-38-34-122-24-126 66-4 92 60 162 98 162 16 0 24-10 34-10s18 10 34 10c22 0 54-26 76-66-52-6-78-74-34-108-10-52-48-72-82-54z');g.lineWidth=18;P('M254 184c-2-34 8-62 34-84',0);P('M296 124c18-34 60-42 88-30-14 34-54 48-88 30z')}
  if(kind==='plast'){P('M218 74h76a10 10 0 0 1 10 10v44h-96V84a10 10 0 0 1 10-10zM204 144h104c4 34 48 50 48 100v160a34 34 0 0 1-34 34H190a34 34 0 0 1-34-34V244c0-50 44-66 48-100z');g.fillStyle=col;g.beginPath();g.roundRect(180,262,152,104,18);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(226,320,17,0,7);g.arc(262,298,12,0,7);g.arc(286,330,20,0,7);g.fill()}
  if(kind==='papir'){g.save();g.translate(256,262);g.rotate(-.1);g.beginPath();g.roundRect(-140,-150,280,300,14);g.fill();g.fillStyle=col;g.beginPath();g.roundRect(-112,-122,224,46,6);g.fill();g.beginPath();g.roundRect(-112,-54,100,88,6);g.fill();for(let i=0;i<4;i++){g.beginPath();g.roundRect(8,-54+i*26,104,12,6);g.fill()}for(let i=0;i<3;i++){g.beginPath();g.roundRect(-112,58+i*26,224-i*40,12,6);g.fill()}g.restore()}
  if(kind==='glas'){P('M222 70h40v96c0 26 34 40 34 88v150a28 28 0 0 1-28 28h-52a28 28 0 0 1-28-28V254c0-48 34-62 34-88z');P('M322 262h92v22c10 8 16 18 16 34v88a26 26 0 0 1-26 26h-72a26 26 0 0 1-26-26v-88c0-16 6-26 16-34z');g.fillStyle=col;g.beginPath();g.roundRect(212,292,58,70,10);g.roundRect(328,334,80,52,10);g.fill()}
  return tex(c,{rep:false})}

export function news(){const[c,g]=canvas(512,256);g.fillStyle='#efe9da';g.fillRect(0,0,512,256);g.fillStyle='#26231f';g.fillRect(24,20,464,34);g.fillStyle='#7d95a0';g.fillRect(24,72,190,110);g.fillStyle='#e8c069';g.beginPath();g.arc(70,104,16,0,7);g.fill();g.fillStyle='#4d6b52';g.beginPath();g.moveTo(24,182);g.lineTo(100,120);g.lineTo(150,160);g.lineTo(190,132);g.lineTo(214,182);g.fill();g.fillStyle='#8a857c';for(let k=0;k<2;k++)for(let i=0;i<17;i++)g.fillRect(232+k*132,72+i*10,k===0||i%6!==5?120:70,4);for(let i=0;i<5;i++)g.fillRect(24,194+i*10,190,4);return tex(c)}
export function lined(){const[c,g]=canvas(256);g.fillStyle='#fbfaf4';g.fillRect(0,0,256,256);g.fillStyle='#9cc0dc';for(let i=0;i<12;i++)g.fillRect(0,14+i*21,256,3);g.fillStyle='#e58a8a';g.fillRect(40,0,3,256);return tex(c)}
export function shampoo(){const[c,g]=canvas(512,256);g.fillStyle='#ff7fa6';g.fillRect(0,0,512,256);for(const x of[128,384]){g.fillStyle='#fff';g.beginPath();g.ellipse(x,128,86,92,0,0,7);g.fill();g.fillStyle='#37b6c9';for(const[a,b,r]of[[-26,18,24],[18,30,17],[4,-18,30],[40,-14,12],[-38,-24,12]]){g.beginPath();g.arc(x+a,128+b,r,0,7);g.fill();g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.arc(x+a-r*.3,128+b-r*.3,r*.25,0,7);g.fill();g.fillStyle='#37b6c9'}}return tex(c)}
export function tub(){const[c,g]=canvas(512,256);g.fillStyle='#fffdf7';g.fillRect(0,0,512,256);g.fillStyle='#5a7fd6';g.beginPath();g.moveTo(0,150);for(let x=0;x<=512;x+=8)g.lineTo(x,150+Math.sin(x/512*Math.PI*8)*16);g.lineTo(512,256);g.lineTo(0,256);g.fill();for(let i=0;i<6;i++){const x=43+i*85,y=74+(i%2)*20;g.fillStyle='#e23b4e';g.beginPath();g.moveTo(x-24,y-12);g.quadraticCurveTo(x,y-32,x+24,y-12);g.quadraticCurveTo(x+18,y+26,x,y+36);g.quadraticCurveTo(x-18,y+26,x-24,y-12);g.fill();g.fillStyle='#3f9c4d';g.beginPath();g.ellipse(x,y-20,16,6,0,0,7);g.fill();g.fillStyle='#ffd9a0';for(const[a,b]of[[-8,0],[8,2],[0,14]])g.fillRect(x+a,y+b,3,5)}return tex(c)}
export function chalk(){const[c,g]=canvas(512,1024);g.lineWidth=11;g.lineCap='round';const col=['#fff','#ffd3e4','#cfeaff','#fff3b8'];const box=(x,y,n)=>{g.strokeStyle=col[n%4];g.globalAlpha=.75;g.strokeRect(x+R()*5,y+R()*5,150,150);g.fillStyle=col[(n+1)%4];g.font='700 104px "Baloo 2",sans-serif';g.textAlign='center';g.fillText(n,x+75,y+112)};
  box(181,850,1);box(181,692,2);box(103,534,3);box(259,534,4);box(181,376,5);box(103,218,6);box(259,218,7);box(181,60,8);const d=g.getImageData(0,0,512,1024);for(let i=3;i<d.data.length;i+=4)if(R()<.38)d.data[i]*=.25;g.putImageData(d,0,0);return tex(c,{rep:false})}
