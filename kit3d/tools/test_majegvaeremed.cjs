const run=require('./t3d.cjs');
run('majegvaeremed',async({p,koer,skud,ok,s,navn})=>{await skud('titel');await p.tap('#play');await koer(8.5);ok(navn+' valg 1',(await s()).valg+''==='ven,bold');
 await p.evaluate(()=>__spil.vaelg('bold'));await koer(3.5);await skud('bold');await koer(7.5);ok(navn+' forkert giver nyt valg',(await s()).valg+''==='ven,bold'&&(await s()).fail===1);
 // rigtigt tryk paa skaermen
 const q=await p.evaluate(()=>{const v=__g.taps[0].p.clone();v.y+=.9;return __g.project(v)});await p.touchscreen.tap(q[0],q[1]);await koer(12);await skud('med');
 await koer(8);ok(navn+' valg 2',(await s()).valg+''==='hjaelp,voksen,gynge');await skud('faldt');
 await p.evaluate(()=>__spil.vaelg('gynge'));await koer(5);await skud('gynge');await koer(12);ok(navn+' gynge giver nyt valg',(await s()).valg+''==='hjaelp,voksen,gynge');
 await p.evaluate(k=>__spil.vaelg(k),navn==='tvaers'?'voksen':'hjaelp');await koer(5.5);await skud('hjaelp');await koer(9);await skud('slut');await koer(4);ok(navn+' slut',await p.isVisible('#again')&&(await s()).state==='end');await skud('slut2');
 console.log((await p.evaluate(()=>__g.Snd.said)).join(' '));
 await p.tap('#again');await koer(9);ok(navn+' igen',(await s()).valg+''==='ven,bold');
},[['tvaers',844,390],['hoejkant',390,844]]);
