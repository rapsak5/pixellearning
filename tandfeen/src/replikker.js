/* ============================================================
   TANDFEEN · replikker.js (motor, ejes af Fable)
   Finder alle tekster, der læses op, i TF_INDHOLD: felter, hvis navn
   starter med "say" eller slutter på "Say", og alt inde i dem.
   Bruges af spillet (OD.replikker), af tools/replikker.cjs og af test_stemme.
   ============================================================ */
(function(root){'use strict';
function alle(I){const out=[],seen=new Set();
 const isSay=k=>/^say/.test(k)||/Say$/.test(k);
 const walk=(v,path,on)=>{if(typeof v==='string'){if(on&&v.trim()&&!seen.has(v)){seen.add(v);out.push({tekst:v,hvor:path})}return}
  if(Array.isArray(v)){v.forEach((x,i)=>walk(x,path+'['+i+']',on));return}
  if(v&&typeof v==='object')for(const k of Object.keys(v))walk(v[k],path?path+'.'+k:k,on||isSay(k))};
 walk(I,'',false);return out}
if(typeof module!=='undefined'&&module.exports)module.exports=alle;else root.TF_REPLIKKER=alle;
})(typeof window!=='undefined'?window:this);
