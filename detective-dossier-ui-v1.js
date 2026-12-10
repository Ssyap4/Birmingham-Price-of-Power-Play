/* Shared detective dossier presentation. No engine, save or reward access. */
(function(root,factory){
 if(typeof module==="object"&&module.exports)module.exports=factory();
 else root.BirminghamDossierUI=factory();
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const labels=Object.freeze({evidence:"УЛИКИ",deductions:"ВЫВОДЫ",witnesses:"ЛЮДИ",journal:"ХОД ДЕЛА"});
 const copy=Object.freeze({count:"СОБРАННЫЕ МАТЕРИАЛЫ: ",check:"ПРОВЕРИТЬ ВЫВОД",board:"НА ДОСКУ",returnReading:"↑ К МЕСТУ ЧТЕНИЯ"});
 function mark(node,role){node.classList.add("detective-ui-"+role);return node;}
 function make(doc,tag,role,value){
  const node=doc.createElement(tag);mark(node,role);
  if(value!==undefined)node.textContent=value;
  return node;
 }
 function count(node,total){mark(node,"count");node.textContent=copy.count+total;return node;}
 function card(node,media,description,action){
  mark(node,"card");mark(media,"media");mark(description,"description");mark(action,"card-action");
  node.append(media,description,action);return node;
 }
 function tile(node,media,description){
  mark(node,"tile");mark(media,"media");mark(description,"tile-copy");
  node.append(media,description);return node;
 }
 function slots(node,n,names,empty=[]){
  if(!Number.isInteger(n)||n<1||n>6||names.length>n)throw Error("Invalid detective slot count");
  mark(node,"slots");node.dataset.slots=String(n);
  node.setAttribute("role","group");node.setAttribute("aria-label","Выбранные улики");
  node.setAttribute("aria-live","polite");
  const doc=node.ownerDocument;
  node.replaceChildren(...Array.from({length:n},(_,i)=>{
   const item=make(doc,"span","slot",names[i]||empty[i]||"УЛИКА "+(i+1));
   item.classList.add("pair-connection-slot");item.classList.toggle("is-filled",Boolean(names[i]));
   return item;
  }));
  return node;
 }
 function check(node){mark(node,"check");node.textContent=copy.check;return node;}
 function header(panel,context,tabs,back){
  mark(panel,"dossier");mark(context,"context");mark(tabs,"tabs");
  if(back)mark(back,"return");
  tabs.setAttribute("aria-label","Разделы досье");
 }
 return Object.freeze({labels,copy,mark,make,count,card,tile,slots,check,header});
});
