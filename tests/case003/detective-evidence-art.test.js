"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const art=require("../../detective-evidence-art-v1.js"),{verify}=require("../../deployment/verify-detective-evidence-v1.js");
test("shared catalogue covers all detective material IDs with verified individual art or explicit pending status",()=>{
 const approved=verify(path.resolve(__dirname,"../.."));
 assert.equal(Object.keys(art.records).length,58);
 assert.equal(approved.filter(row=>row.caseId==="001").length,11);
 assert(approved.filter(row=>row.origin==="reviewed-scene-detail").length>=15);
 assert.equal(art.get("002","old_excursion_ticket").status,"approved");
 assert.equal(art.get("003","glass").status,"approved");
 assert.equal(art.get("003","receipt").origin,"individual-reviewed");
 assert.equal(art.get("003","receipt").sha256,"a94dcc3c596b9c757ab7df6d61e37d1692318cff0017fd397d834ef23ce2b7cc");
 assert.equal(Object.keys(art.records).filter(k=>k.startsWith("002:")).length,26);
 assert.equal(Object.keys(art.records).filter(k=>k.startsWith("003:")).length,21);
 for(const row of Object.values(art.records))if(row.status==="pending")assert.equal(row.path,undefined);
 assert.equal(art.get("003","__proto__"),null);
 assert.equal(art.get("002","../old_excursion_ticket"),null);
 assert(Object.isFrozen(art.records));assert(Object.isFrozen(art.get("002","old_excursion_ticket")));
});
