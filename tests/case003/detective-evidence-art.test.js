"use strict";
const {test}=require("node:test"),assert=require("node:assert/strict"),path=require("node:path");
const art=require("../../detective-evidence-art-v1.js"),{verify}=require("../../deployment/verify-detective-evidence-v1.js");
test("all 58 detective materials have unique approved artwork and verified provenance",()=>{
 const approved=verify(path.resolve(__dirname,"../.."));
 assert.equal(Object.keys(art.records).length,58);
 for(const [caseId,count] of [["001",11],["002",26],["003",21]])
  assert.equal(approved.filter(row=>row.caseId===caseId).length,count);
 assert.equal(approved.filter(row=>row.origin==="reviewed-scene-detail").length,13);
 assert.equal(approved.filter(row=>row.origin==="individual-reviewed").length,34);
 assert.equal(approved.filter(row=>row.generator==="openai-imagegen").length,33);
 assert.equal(new Set(approved.map(row=>row.sha256)).size,58);
 assert.equal(art.get("002","old_excursion_ticket").status,"approved");
 assert.equal(art.get("003","glass").status,"approved");
 assert.equal(art.get("002","hale_coat").origin,"individual-reviewed");
 assert.equal(art.get("003","note").origin,"individual-reviewed");
 assert.equal(art.get("003","receipt").origin,"individual-reviewed");
 assert.equal(art.get("003","receipt").sha256,"a94dcc3c596b9c757ab7df6d61e37d1692318cff0017fd397d834ef23ce2b7cc");
 assert.equal(Object.keys(art.records).filter(k=>k.startsWith("002:")).length,26);
 assert.equal(Object.keys(art.records).filter(k=>k.startsWith("003:")).length,21);
 assert(Object.values(art.records).every(row=>row.status==="approved"));
 assert.equal(art.get("003","__proto__"),null);
 assert.equal(art.get("002","../old_excursion_ticket"),null);
 assert(Object.isFrozen(art.records));assert(Object.isFrozen(art.get("002","old_excursion_ticket")));
});
