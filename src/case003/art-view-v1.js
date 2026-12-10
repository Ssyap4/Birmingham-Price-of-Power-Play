"use strict";
// Read-only art projection; never mutates story state or grants clues.
const {nodes}=require("./graph-v1");
const paths=require("./approved-art");
const speakers={"Клара":"clara","Белл":"bell","Восс":"voss","Ида":"ida","Марш":"marsh","Дарн":"darn","Эш":"ash","Нелл":"nell"};
function pathFor(id){if(!Object.hasOwn(paths,id))throw Error("Unknown approved image: "+id);return "../../"+paths[id];}
function speakerArt(name){return Object.hasOwn(speakers,name)?speakers[name]:null;}
function evidenceArt(s,id){
 if(!s.evidence.includes(id))return null;
 const source=s.visited.find(node=>nodes[node]?.grants.includes(id));
 if(!source)return null;
 return id==="body"?"cole":source;
}
module.exports={pathFor,speakerArt,evidenceArt};
