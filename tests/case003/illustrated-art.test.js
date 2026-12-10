"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const {verify}=require("../../src/case003/verify-art-v1");
const {nodes,contract}=require("../../src/case003/graph-v1");
const e=require("../../src/case003/engine-v1");
const {createRequire}=require("node:module"),fs=require("node:fs"),vm=require("node:vm");
const root=path.resolve(__dirname,"../..");
const approved=verify(root);
const artPath=path.join(root,"src/case003/art-view-v1.js"),mod={exports:{}},req=createRequire(artPath);
vm.runInThisContext("(function(require,module,exports){"+fs.readFileSync(artPath,"utf8")+"\n})")(id=>id==="./approved-art"?approved:req(id),mod,mod.exports);
const art=mod.exports;
test("all approved blobs verify and every playable node resolves exact portrait scene",()=>{
 assert.equal(Object.keys(approved).length,83);
 for(const n of Object.values(nodes)){if(n.virtual)continue;assert.equal(art.pathFor(n.id),"../../assets/case003/scenes/case003-"+n.id.toLowerCase()+".webp");}
 assert.throws(()=>art.pathFor("F03"));assert.throws(()=>art.pathFor("__proto__"));
});
test("art projection is read only and cannot reveal an uncollected clue",()=>{
 let s=e.create("jack");assert.equal(art.evidenceArt(s,"receipt"),"P01");assert.equal(art.evidenceArt(s,"cuff"),null);const before=JSON.stringify(s);
 for(const x of contract.evidence)art.evidenceArt(s,x.id);
 assert.equal(JSON.stringify(s),before);
 s=e.step(s,"continue");assert.equal(art.evidenceArt(s,"body"),"cole");
 s=e.step(s,"glass");assert.equal(art.evidenceArt(s,"glass"),"A02");
 assert.equal(art.evidenceArt(s,"sound"),null);
 assert.equal(art.speakerArt("Клара"),"clara");assert.equal(art.speakerArt("Вы"),null);assert.equal(art.speakerArt("Коул"),null);
});
