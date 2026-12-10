"use strict";
const fs=require("node:fs"),path=require("node:path"),crypto=require("node:crypto");
const {nodes}=require("./graph-v1");
function read(root,p){return JSON.parse(fs.readFileSync(path.join(root,p),"utf8"));}
function verify(root){
 const plan=read(root,"docs/case003/art-plan-v1.json"),approved=read(root,"docs/case003/art-review-wave1-final.json"),candidate=read(root,"docs/case003/art-candidates-v1.json");
 const expected=[plan.briefing,...plan.portraits,...plan.scenes], ids=new Set(Object.values(nodes).filter(n=>!n.virtual).map(n=>n.id));
 const fail=msg=>{throw Error("Case003 art: "+msg);};
 if(approved.status!=="full-art-approval"||expected.length!==83||plan.portraits.length!==9||plan.scenes.length!==73||ids.size!==73||plan.scenes.some(x=>!ids.has(x.id))||approved.records.length!==83||candidate.candidates.length!==83)fail("coverage");
 if(new Set(expected.map(x=>x.id)).size!==83||new Set(expected.map(x=>x.path)).size!==83)fail("duplicate plan");
 const out={},hashes=new Set();let bytes=0;
 for(const x of expected){
  const r=approved.records.find(y=>y.id===x.id),c=candidate.candidates.find(y=>y.id===x.id);
  if(!r||!c||r.decision!=="art-approved"||r.path!==x.path||c.path!==x.path||r.sha256!==c.sha256||r.gitBlobSha1!==c.gitBlobSha1||r.bytes!==c.bytes||c.width!==720||c.height!==900||c.color!=="RGB"||c.encoding!=="WebP"||!/^assets\/case003\/(briefing|portraits|scenes)\/[a-z0-9-]+\.webp$/.test(x.path))fail("record "+x.id);
  const b=fs.readFileSync(path.join(root,x.path)),sha=crypto.createHash("sha256").update(b).digest("hex"),git=crypto.createHash("sha1").update("blob "+b.length+"\0").update(b).digest("hex");
  if(b.length!==r.bytes||b.length>262144||sha!==r.sha256||git!==r.gitBlobSha1||hashes.has(sha)||b.toString("ascii",0,4)!=="RIFF"||b.toString("ascii",8,12)!=="WEBP")fail("binary "+x.id);
  hashes.add(sha);bytes+=b.length;out[x.id]=x.path;
 }
 if(bytes>13*1024*1024)fail("budget");
 return out;
}
module.exports={verify};
