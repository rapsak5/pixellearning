// Faelles lyd til 3D-prototyperne: musik og effekter laves i kode. Tale er Isabella (ElevenLabs), en fil pr. replik i spillets lyd-mappe.
let A,out,mus,on=true,next=0,beat=0,tune={S:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],tempo:.24,vol:.32,root:261.6},LINES=[],BASE='';
export function setup({lines=[],base='',music}={}){LINES=lines;BASE=base;if(music)tune={...tune,...music}}
export function start(){if(A){A.resume();return}try{A=new(window.AudioContext||window.webkitAudioContext)()}catch{return}out=A.createGain();out.gain.value=.55;const c=A.createDynamicsCompressor();out.connect(c).connect(A.destination);mus=A.createGain();mus.gain.value=tune.vol;mus.connect(out);next=A.currentTime+.2;vo=A.createGain();vo.gain.value=1.5;vo.connect(out);LINES.forEach(load)}
export function toggle(){on=!on;if(out)out.gain.setTargetAtTime(on?.55:0,A.currentTime,.05);return on}
function tone(f,d,{type='sine',to=f,v=.3,at=0,dest=out,a=.005}={}){if(!A)return;const t=A.currentTime+at,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(dest);o.start(t);o.stop(t+d+.05)}
function noise(d,f,{v=.3,at=0,q=1,to=f}={}){if(!A)return;const t=A.currentTime+at,n=A.createBufferSource(),b=A.createBuffer(1,A.sampleRate*d,A.sampleRate),p=b.getChannelData(0);for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;n.buffer=b;const l=A.createBiquadFilter(),g=A.createGain();l.type='bandpass';l.frequency.setValueAtTime(f,t);l.frequency.exponentialRampToValueAtTime(to,t+d);l.Q.value=q;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);n.connect(l).connect(g).connect(out);n.start(t)}
export const sfx={step(){noise(.06,420,{v:.12,q:.8})},tip(){noise(.03,1400,{v:.05,q:2})},pick(){tone(330,.16,{to:720,v:.25,type:'triangle'})},toss(){noise(.3,500,{to:1800,v:.16,q:2})},
  good(n=0){[0,4,7,12].forEach((s,i)=>tone(523*2**((s+Math.min(n,7))/12),.5,{v:.16,at:.1+i*.07,type:'triangle'}))},bad(){tone(240,.2,{to:170,v:.22,type:'triangle'});tone(180,.3,{to:110,v:.22,at:.2,type:'triangle'})},
  pop(){tone(420,.1,{to:900,v:.2})},win(){[0,4,7,12,7,12,16,19].forEach((s,i)=>tone(392*2**(s/12),.6,{v:.2,at:i*.12,type:'triangle'}))},
  shh(){noise(.55,5200,{v:.3,q:.7,to:3800})},squeak(){tone(1500,.09,{to:2300,v:.12});tone(1700,.09,{to:2500,v:.1,at:.11})},bump(){tone(150,.18,{to:70,v:.4});noise(.12,300,{v:.2})},
  cry(){for(let i=0;i<3;i++)tone(620,.22,{to:430,v:.1,at:i*.3,type:'triangle',a:.04})},
  train(d=3){noise(d,90,{v:.55,q:.5,to:140});noise(d,900,{v:.1,q:.4,to:500});tone(70,d,{to:55,v:.3,type:'sawtooth',a:.4})},brake(){noise(1.1,3200,{v:.12,q:6,to:1900})},
  door(){tone(880,.18,{v:.18,type:'triangle'});tone(660,.25,{v:.18,at:.2,type:'triangle'});noise(.5,700,{v:.08,at:.45,to:300})},horn(){tone(370,.5,{v:.2,type:'sawtooth',a:.05});tone(311,.5,{v:.2,type:'sawtooth',a:.05})},
  zip(){noise(.35,900,{v:.18,q:3,to:3600})},rustle(){noise(.25,2200,{v:.12,q:.8,to:1200})},rain(){noise(.6,2600,{v:.05,q:.4})},no(){tone(300,.12,{v:.2,type:'triangle'});tone(250,.18,{v:.2,at:.14,type:'triangle'})}};
export function music(){if(!A||A.state!=='running')return;const S=tune.S;if(next<A.currentTime-1)next=A.currentTime+.1;while(next<A.currentTime+.3){const c=S[(beat>>3)%S.length],p=[0,2,1,2,0,2,1,2][beat%8],w=next-A.currentTime;if(beat%8!==3)tone(tune.root*2**(c[p]/12),.55,{type:'triangle',v:.2,at:w,dest:mus});if(beat%8===0)tone(tune.root/2*2**(c[0]%12/12),.7,{v:.35,at:w,dest:mus});if(beat%16===6||beat%16===10)tone(tune.root*2*2**(c[2]%12/12),.6,{v:.12,at:w,dest:mus});next+=tune.tempo;beat++}}
export function musicVol(v){tune.vol=v;if(mus)mus.gain.setTargetAtTime(v,A.currentTime,.3)}
// Tale: en ny replik stopper den forrige. {queue:true} venter i stedet.
let vo,cur=null,queued=null,ask=0;const clip={};export const said=[];
function load(n){return clip[n]||(clip[n]=fetch(BASE+n+'.mp3').then(r=>{if(!r.ok)throw r.status;return r.arrayBuffer()}).then(b=>A.decodeAudioData(b)).catch(()=>{delete clip[n];return null}))}
function duck(v){mus.gain.setTargetAtTime(v,A.currentTime,.12)}
export const talking=()=>!!cur||!!queued;export const has=n=>LINES.includes(n);
export function hush(){ask++;queued=null;if(cur){const c=cur;cur=null;try{c.stop()}catch{}duck(tune.vol)}}
export async function say(n,{queue=false}={}){said.push(n);if(!A||!has(n))return;if(queue&&cur){queued=n;return}hush();const id=ask,b=await load(n);if(!b||id!==ask)return;const s=A.createBufferSource();s.buffer=b;s.connect(vo);s.onended=()=>{if(cur!==s)return;cur=null;duck(tune.vol);if(queued){const q=queued;queued=null;say(q)}};cur=s;duck(tune.vol*.3);s.start()}
document.addEventListener('visibilitychange',()=>{if(A)document.hidden?A.suspend():A.resume()});
