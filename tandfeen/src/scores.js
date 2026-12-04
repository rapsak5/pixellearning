/* ============================================================
   TANDFEEN · scores.js (motor, ejes af Fable)
   Den fælles topscorerliste og det fælles tal (alle mælketænder,
   alle børn har samlet). Serveren ligger i server/ (Cloudflare Worker).

   OD.SCORES_URL læses fra kunde.js (feltet scores) og er tom som
   standard. Er den tom, sker der INGENTING her: ingen kroge, ingen
   netværkskald, og spillet er præcis som uden denne fil.

   Er den sat:
     * Når en bane starter, beder spillet serveren starte et løb.
     * Ved resultatskærmen sendes point, mælketænder og stjerner.
       Serveren tager selv tid og afviser løb, der ikke kan passe.
     * Startskærmen viser det fælles tal som ikon og tal. Kun når
       serveren har svaret. Der vises aldrig et tal, spillet selv finder på.
   Netværksfejl stopper aldrig spillet. Et resultat, der ikke kunne
   sendes, gemmes og sendes næste gang (højst 10).

   Det eneste, der sendes: et tilfældigt id lavet på telefonen (pid),
   banen, point, mælketænder, stjerner, den valgte fe og det navn,
   barnet selv har skrevet (hvis der er et). Navnet læses aldrig op.
   Gemmes under sin egen nøgle (tandfeen_scores). Ny spiller får nyt id.
   Der er ingen topliste-skærm i spillet endnu.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD;
const raw=String((OD.KUNDE&&OD.KUNDE.scores)||'').trim().replace(/\/+$/,'');
const URL0=/^https?:\/\/\S+$/.test(raw)?raw:'';
OD.SCORES_URL=URL0;
const SC=OD.scores={on:!!URL0,total:null};
if(!URL0)return;

const KEY='tandfeen_scores',FELT='taender',TIMEOUT=8000,HVIL=60000;
const {b,T,P,measure,st}=OD;

/* ---------- id og ventende resultater ---------- */
const D={pid:'',vent:[]};
function nytPid(){let s='';try{const a=new Uint8Array(16);crypto.getRandomValues(a);for(const x of a)s+=x.toString(16).padStart(2,'0')}catch(e){s='';for(let i=0;i<32;i++)s+=(Math.random()*16|0).toString(16)}return s}
const gem=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&/^[a-f0-9]{32}$/.test(s.pid)){D.pid=s.pid;if(Array.isArray(s.vent))D.vent=s.vent.filter(x=>x&&typeof x.run==='string'&&typeof x.pid==='string').slice(-10)}}catch(e){}
if(!D.pid){D.pid=nytPid();gem()}
/* ny spiller på samme telefon: nyt id, så den nye spillers point ikke blandes med den gamles */
{const np=OD.newPlayer;OD.newPlayer=()=>{np();D.pid=nytPid();gem()}}

/* ---------- kald til serveren: giver {status,d} eller null. Kaster aldrig ---------- */
function kald(path,data){try{
 const ac=typeof AbortController==='function'?new AbortController():null,tm=setTimeout(()=>{try{if(ac)ac.abort()}catch(e){}},TIMEOUT);
 const o=data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:true}:{cache:'no-store'};if(ac)o.signal=ac.signal;
 return fetch(URL0+path,o).then(r=>r.json().then(d=>({status:r.status,d}),()=>({status:r.status,d:null}))).catch(()=>null).then(r=>{clearTimeout(tm);return r})}catch(e){return Promise.resolve(null)}}

/* ---------- det fælles tal ---------- */
let sidst=-HVIL;
function setTotal(n){if(typeof n==='number'&&isFinite(n)&&n>=0)SC.total=Math.floor(n)}
function hentTotal(){const nu=Date.now();if(nu-sidst<HVIL)return;sidst=nu;kald('/total').then(r=>{if(r&&r.status===200&&r.d)setTotal(r.d.total);send()})}

/* ---------- løb ---------- */
let cur=null,travl=false;
/* sender ventende resultater ét ad gangen. Et resultat fjernes, når serveren har svaret (også ved afvisning) */
function send(){if(travl||!D.vent.length)return;travl=true;const it=D.vent[0];
 kald('/run/finish',it).then(r=>{travl=false;if(!r||r.status===429||r.status>=500)return;   /* prøv igen senere */
  D.vent=D.vent.filter(x=>x.run!==it.run);gem();if(r.d&&r.d.ok)setTotal(r.d.total);send()})}
OD.onBaneStart=g=>{try{const my={g,pid:D.pid,id:null};cur=my;
 my.p=kald('/run/start',{pid:my.pid,level:g.L.id}).then(r=>{if(r&&r.d&&r.d.ok&&typeof r.d.run==='string')my.id=r.d.run})}catch(e){}};
OD.onBaneSlut=g=>{try{const my=cur;if(!my||my.g!==g||!g.result)return;cur=null;
 const res={pid:my.pid,run:'',score:g.score|0,stars:g.result.stars|0,fig:st.fe|0};res[FELT]=g.taender|0;
 const n=OD.nm();if(n.length>=2)res.name=n;   /* kun det navn, barnet allerede har skrevet */
 my.p.then(()=>{if(!my.id)return;res.run=my.id;D.vent.push(res);D.vent=D.vent.slice(-10);gem();send()})}catch(e){}};

/* ---------- startskærmen: ikon og tal, ingen tekst ----------
   Står under forældreknappen øverst til venstre. Vises kun, når serveren har svaret med et tal over nul. */
const tal=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
OD.titelEkstra=t=>{try{hentTotal();if(!(SC.total>0))return;
 const s=OD.S('tand'),txt=tal(SC.total),x=12,y=72,iw=s.width*2+8,w=iw+measure(txt,2)+26;
 P(x,y,w,30,'rgba(14,20,46,.86)',10);
 b.globalAlpha=.55;b.drawImage(s,x+16,y+6,s.width*2,s.height*2);b.globalAlpha=1;b.drawImage(s,x+8,y+3,s.width*2,s.height*2);
 T(txt,x+iw+16,y+8,{s:2})}catch(e){}};

/* til testene */
Object.defineProperties(SC,{pid:{get:()=>D.pid},vent:{get:()=>D.vent.length}});
hentTotal();
})();
