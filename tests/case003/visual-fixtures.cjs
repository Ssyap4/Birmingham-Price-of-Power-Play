"use strict";
const e=require("../../src/case003/engine-v1"),{contract}=require("../../src/case003/graph-v1");
const take=(s,...ids)=>ids.reduce((v,id)=>e.step(v,id),s);
function proveAll(s){for(const c of contract.claims){const a=c.alternatives.find(a=>a.every(x=>s.evidence.includes(x)));if(a)s=e.prove(s,c.id,a).state;}return s;}
function full(hero){return proveAll(take(e.create(hero),"continue","glass","continue","safe","continue","neighbour","continue","summarize","investigate","office","terms","continue","ida","continue","return","market","dealer","continue","carrier","continue","return","service","watch","continue","return","owner","continue","finish","continue","continue","continue","alibi","continue","continue","witness","continue","object","continue","receipt","cuff","continue","protect","protect","finish","continue"));}
const goods=h=>proveAll(take(full(h),"dealer","leave","secure","secure"));
const cases=[
 ["Z01",take(goods("jack"),"ash","submit","finish","continue"),"public"],
 ["Z02",take(goods("finn"),"finish","continue"),"restore"],
 ["Z03",take(full("eleanor"),"finish","continue"),"murder"],
 ["Z04",take(full("victor"),"voss","agree","dealer","leave","secure","secure","finish","continue"),"deal"],
 ["Z05",take(full("samuel"),"dealer","agree","finish","continue"),"control"],
 ["Z06",take(e.create("jack"),"continue","summarize","investigate","finish","continue","continue","continue","summary","continue","finish","continue","finish","continue"),"report"],
 ["Z07",take(full("finn"),"danger","risk"),"fatal"]
].map(([ending,state,action])=>{
 if(!e.restore(JSON.stringify(state),state.hero)||e.step(state,action).ending!==ending)throw Error(ending);
 return {ending,action,hero:state.hero,slot:{schema:1,attempt:"qa-"+ending,state,records:[]}};
});
console.log(JSON.stringify(cases));
