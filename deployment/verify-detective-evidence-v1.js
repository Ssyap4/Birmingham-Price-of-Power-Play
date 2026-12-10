"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {records}=require("../detective-evidence-art-v1.js");
const ids2=require("../docs/case002/case002-contract-v1.json").supportedEvidence;
const ids3=Object.keys(require("../src/case003/presentation-v1.js").evidenceTitles);
const ids1=["ash","envelope","invoice","key","ledger","note","overheard","receipt","route","testimony","witness"];
function size(buf){
 for(let p=12;p+8<=buf.length;){
  const tag=buf.toString("ascii",p,p+4),n=buf.readUInt32LE(p+4),q=p+8;
  if(q+n>buf.length)throw Error("Truncated WebP");
  if(tag==="VP8X"&&n>=10)return [buf.readUIntLE(q+4,3)+1,buf.readUIntLE(q+7,3)+1];
  if(tag==="VP8 "&&n>=10&&buf[q+3]===0x9d&&buf[q+4]===1&&buf[q+5]===0x2a)
   return [buf.readUInt16LE(q+6)&0x3fff,buf.readUInt16LE(q+8)&0x3fff];
  if(tag==="VP8L"&&n>=5&&buf[q]===0x2f){const b=buf.readUInt32LE(q+1);return [(b&0x3fff)+1,((b>>>14)&0x3fff)+1];}
  p=q+n+(n%2);
 }
 throw Error("No WebP dimensions");
}
const UUID="[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}";
const legacyGeneratorId=new RegExp("^"+UUID+"$");
const imageGenOutput=new RegExp("^exec-"+UUID+"\\.png$");
function verifyIndividual(key,row,buf,sourceHashes){
 if(row.origin!=="individual-reviewed"||!/^[a-f0-9]{64}$/.test(row.sourceSha256)||sourceHashes.has(row.sourceSha256))
  throw Error("Missing or repeated individual artwork provenance "+key);
 if(row.generator==="openai-imagegen"){
  if(!imageGenOutput.test(row.generatorOutput)||row.generatorId!==undefined)
   throw Error("Missing ImageGen output reference "+key);
  const blob=crypto.createHash("sha1").update("blob "+buf.length+"\0").update(buf).digest("hex");
  if(blob!==row.gitBlobSha1)throw Error("Individual artwork Git blob mismatch "+key);
 }else if(row.generator!==undefined||row.generatorOutput!==undefined||!legacyGeneratorId.test(row.generatorId)){
  throw Error("Missing individual artwork generation reference "+key);
 }
 sourceHashes.add(row.sourceSha256);
}
function verify(root){
 const expected=[...ids1.map(id=>"001:"+id),...ids2.map(id=>"002:"+id),...ids3.map(id=>"003:"+id)].sort();
 if(JSON.stringify(Object.keys(records).sort())!==JSON.stringify(expected))throw Error("Evidence ID coverage mismatch");
 const approved=[],hashes=new Set(),sourceHashes=new Set();
 const approvedSources2=new Map(require("../src/case002/approved-art-v1.js").manifest.sceneImages.map(row=>["assets/case002/scenes/"+row.mobileFile,row.mobileSha256]));
 const approvedSources3=new Set(Object.values(require("../src/case003/verify-art-v1.js").verify(root)));

 const families=require("../src/case002/evidence-icons-v1.js").commands;
 let newBytes=0;
 for(const [key,row] of Object.entries(records)){
  const [caseId,id]=key.split(":");
  if(typeof row.title!=="string"||!row.title.trim())throw Error("Missing title "+key);
  if(caseId!=="001"&&(!row.brief||!Object.hasOwn(families,row.kind)))throw Error("Missing visual brief/fallback "+key);
  if(row.status==="pending"){
   if(caseId==="001"||row.path||row.sha256||row.width||row.height)throw Error("Pending evidence cannot advertise approved files "+key);
   continue;
  }
  if(row.status!=="approved")throw Error("Unknown review status "+key);
  const expectedPath=caseId==="001"?"assets/evidence-cinematic/"+id+".webp":"assets/detective-evidence/"+caseId+"/"+id+".webp";
  if(row.path!==expectedPath||row.width!==660||row.height!==450||!/^[a-f0-9]{64}$/.test(row.sha256))throw Error("Invalid manifest row "+key);
  const file=path.join(root,row.path),stat=fs.lstatSync(file),buf=fs.readFileSync(file);
  if(!stat.isFile()||stat.isSymbolicLink()||buf.length<1000||buf.length>128*1024||
    buf.toString("ascii",0,4)!=="RIFF"||buf.toString("ascii",8,12)!=="WEBP"||
    buf.readUInt32LE(4)!==buf.length-8||JSON.stringify(size(buf))!=="[660,450]"||
    crypto.createHash("sha256").update(buf).digest("hex")!==row.sha256||hashes.has(row.sha256))
   throw Error("Invalid/duplicate approved evidence "+key);
  if(row.origin==="reviewed-scene-detail"){
   const expectedSource=caseId==="002"?approvedSources2.has(row.source):caseId==="003"?approvedSources3.has(row.source):false;
   if(!expectedSource||!Array.isArray(row.crop)||row.crop.length!==4||!row.crop.every(Number.isInteger)||
     row.crop[0]<0||row.crop[1]<0||row.crop[2]>720||row.crop[3]>900||row.crop[2]<=row.crop[0]||row.crop[3]<=row.crop[1])
    throw Error("Invalid reviewed source/crop "+key);
   const source=fs.readFileSync(path.join(root,row.source));
   if(crypto.createHash("sha256").update(source).digest("hex")!==row.sourceSha256||
      (caseId==="002"&&approvedSources2.get(row.source)!==row.sourceSha256))
    throw Error("Derived source hash mismatch "+key);
  }else if(caseId!=="001")verifyIndividual(key,row,buf,sourceHashes);
  hashes.add(row.sha256);if(caseId!=="001")newBytes+=buf.length;
  approved.push({...row,caseId,id});
 }
 if(newBytes>4*1024*1024)throw Error("New evidence exceeds 4 MiB budget");
 return approved;
}
if(require.main===module){const a=verify(path.resolve(__dirname,".."));console.log("PASS evidence catalogue: 58 IDs, "+a.length+" approved assets, "+(58-a.length)+" pending, verified dimensions and hashes");}
module.exports={verify,size};
