const run=require('./t3d.cjs');
run('musen',async({p,koer,skud,ok,s,til,navn})=>{await skud('titel');await p.tap('#play');await til(()=>__spil.s.state==='play');await skud('start');
 // rigtig finger: hold nede, og bliv fanget foerste gang
 await p.dispatchEvent('#c','pointerdown',{clientX:300,clientY:200});await til(()=>__spil.s.st[0]==='tell',20);await skud('tell');await til(()=>__spil.s.stun>0,20);ok(navn+' fanget, naar musen lister, mens nogen kigger',(await s()).stun>0);await koer(.3);await skud('fanget');await p.evaluate(()=>dispatchEvent(new Event('pointerup')));await koer(2.6);ok(navn+' tilbage ved skjulet',Math.abs((await s()).x+6.3)<.05);
 // robotten: list kun, naar laeseren i zonen laeser
 let n=0,still=0;for(let i=0;i<900;i++){const q=await s();if(q.state!=='play')break;const safe=q.zone<0||q.st[q.zone]==='read';await p.evaluate(v=>__spil.hold(v),safe&&!q.stun);if(!safe&&!still){still=1;await koer(.5);await skud('stille')}await koer(.1);if(q.stun&&!n){n=1}}
 const q=await s();ok(navn+' robotten naar frem uden at blive fanget',q.state==='end'&&!n);await koer(1.5);await skud('maal');await til(()=>!document.getElementById('end').hidden);await skud('slut');
 const said=await p.evaluate(()=>__g.Snd.said);console.log(said.join(' '));ok(navn+' replikker',['hej','hold','slip','shh','godt','slut'].every(k=>said.includes(k)));
 await p.tap('#again');ok(navn+' igen',await til(()=>__spil.s.state==='play'&&__spil.s.cp===0));
},[['tvaers',844,390],['hoejkant',390,844]]);
