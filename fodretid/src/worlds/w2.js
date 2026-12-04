/* ============================================================
   FODRETID I ZOO · worlds/w2.js (Opus)
   VERDEN 2: SAVANNEN. Temaer til Girafsletten, Vandhullet og Den store slette.
   ============================================================ */
(()=>{'use strict';
const OD=window.OD,{AW,R,rr,ell,line,draw,rng,K}=OD,Z=OD.LAND,px=OD.px;

/* hegn af rå træstammer med reb imellem */
const HEGN_REB=draw(54,10,x=>{for(let i=0;i<54;i+=2){const y=Math.round(2+Math.sin((i%18)/18*3.1416)*2);px(x,i,y,'#d8c08a');px(x,i,y+1,'#a88a5a');const y2=y+4;px(x,i,y2,'#d8c08a');px(x,i,y2+1,'#a88a5a')}
 for(const i of[0,18,36,52]){R(x,i,0,2,10,'#8a6038');px(x,i,0,'#c89a68');R(x,i+1,1,1,9,'#6a4424')}},'#3a2410');

const STI={path:'#f0d6a0',light:'#fae8c4',dark:'#dcbc84',shade:'#a88a40',curb:'#c8a878',curbL:'#e8cfa0',curbD:'#8a6a44',grus:['#dcbc84','#fff0d0','#e0a870']};
const GRAES={grass:['#d8c470','#c8b05c','#b89c4c'],gprik:['#e8d488','#a88a3a','#c8b868'],tuft:['#a8902e','#e8d47a']};

/* ---------- GIRAFSLETTEN: akacier og et højt girafhus med stråtag ---------- */
OD.theme('savanne1',{
 bg(x){K.grad(x,0,46,['#7ec4f0','#bfe2f2','#f8ecc8']);Z.sun(x,250,14,7);Z.cloud(x,80,12,40,'#ffffff','#e8e4d8');Z.hillsW(x,40,46,14,2,1.5,'#d8c8a0');Z.hillsW(x,44,46,8,3,.4,'#c8b888')},
 layers:[
  {speed:.3,w:320,h:44,y:4,make(x){for(const[bx,s]of[[20,14],[110,11],[205,15],[296,10]])Z.acacia(x,bx,44,s);Z.hut(x,160,44,22,34)}},
  {speed:.6,w:320,h:22,y:26,make(x){for(let i=0;i<320;i+=10){const h=4+(i*7)%5;for(let k=0;k<h;k++)px(x,i+(k%3),22-k,k%2?'#b89c4c':'#d8c470')}Z.rock(x,70,22,16,8,['#b8986a','#d8b888','#8a6a44']);Z.rock(x,250,22,12,6,['#b8986a','#d8b888','#8a6a44'])}}],
 ground:Z.ground(Object.assign({seed:41,path:STI,flowers:['#ffffff','#ffb84a']},GRAES)),
 sprites:{hegn:HEGN_REB,krat:'krat_sav'}
});

/* ---------- VANDHULLET: blankt vand med siv, klipper og en flodhest i det fjerne ---------- */
OD.theme('savanne2',{
 bg(x){K.grad(x,0,46,['#88c8f0','#c4e4f2','#f6ecd0']);Z.cloud(x,200,10,46,'#ffffff','#e8e4d8');Z.cloud(x,40,22,26,'#ffffff');Z.hillsW(x,40,46,12,2,3,'#d0c49c')},
 layers:[
  {speed:.28,w:320,h:30,y:18,make(x){
   /* vandhul */
   ell(x,150,22,70,7,'#3a8ac8');ell(x,148,21,64,5,'#5aa8e0');for(const[i,w]of[[110,14],[150,20],[180,10]])R(x,i,20,w,1,'#bfe6ff');
   ell(x,170,21,5,2,'#8e7690');px(x,167,19,'#8e7690');px(x,172,19,'#8e7690');
   for(const sx of[84,92,206,214]){for(let k=0;k<3;k++)line(x,sx+k*2,28,sx+k*2+(k-1),14+k*2,'#6a8a3a')}
   for(const[bx,s]of[[30,12],[270,13]])Z.acacia(x,bx,28,s)}},
  {speed:.6,w:320,h:22,y:26,make(x){Z.rock(x,40,22,22,10,['#b8986a','#d8b888','#8a6a44']);Z.rock(x,200,22,16,8,['#b8986a','#d8b888','#8a6a44']);for(let i=0;i<320;i+=9){const h=3+(i*5)%5;for(let k=0;k<h;k++)px(x,i+(k%2),22-k,k%2?'#a8902e':'#d0bc66')}}},
  /* glimt i vandet */
  {speed:.28,draw(a,off,g,t){a.fillStyle='#ffffff';const ox=-Math.round(off%320);for(let k=0;k<2;k++)for(let i=0;i<5;i++){const xx=ox+k*320+100+i*22,on=((t*3+i)|0)%3===0;if(on)a.fillRect(xx,38+(i%2),2,1)}}}],
 ground:Z.ground(Object.assign({seed:53,path:STI,flowers:['#ffffff','#ffb84a'],over(x){for(const fx of[80,230]){ell(x,fx,118,10,3,'#c8b05c');px(x,fx,116,'#a8902e')}}},GRAES)),
 sprites:{hegn:HEGN_REB,krat:'krat_sav'}
});

/* ---------- DEN STORE SLETTE: eftermiddag, klippeøer, termitboer og et fladt bjerg ---------- */
OD.theme('savanne3',{
 bg(x){K.grad(x,0,46,['#f2b878','#f8d4a0','#fbe8c4']);Z.sun(x,60,26,9,'#fff0c0','#fffae0');
  /* fladt bjerg i det fjerne */
  for(let j=0;j<16;j++){const w=40+j*5;R(x,200-w/2,30+j,w,1,j<3?'#f4f0ec':'#c8a8a0')}Z.hillsW(x,42,46,8,2,2,'#d8b48a')},
 layers:[
  {speed:.3,w:320,h:36,y:10,make(x){for(const[bx,s]of[[50,12],[150,9],[230,13]])Z.acacia(x,bx,36,s,['#5a3a1e','#5a7a2a','#7a9a3a','#a8c25a']);
   Z.rock(x,110,36,30,14,['#a8885a','#c8a87a','#7a5a3a']);Z.rock(x,104,28,14,8,['#a8885a','#c8a87a','#7a5a3a']);Z.rock(x,290,36,22,10,['#a8885a','#c8a87a','#7a5a3a'])}},
  {speed:.6,w:320,h:24,y:24,make(x){for(const tx of[30,180,270]){for(let j=0;j<12;j++){const w=Math.round(2+j*.6);R(x,tx-w,12+j,w*2,1,j%3?'#c08a58':'#a8744a')}px(x,tx,11,'#c08a58')}
   for(let i=0;i<320;i+=8){const h=3+(i*3)%5;for(let k=0;k<h;k++)px(x,i+(k%2),24-k,k%2?'#a8902e':'#d8c470')}}}],
 ground:Z.ground({seed:67,grass:['#dcc06a','#cca856','#bc9448'],gprik:['#ecd488','#a88a3a'],tuft:['#a8862e','#ecd47a'],path:STI,flowers:['#ffffff','#ff8a4a']}),
 sprites:{hegn:HEGN_REB,krat:'krat_sav'}
});
})();
