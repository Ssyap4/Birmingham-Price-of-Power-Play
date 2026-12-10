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
 // Shared visual language; caller owns evidence, persistence and navigation.
 function conclusion(node,{kind,title,message,status,sources=[]}){
  const doc=node.ownerDocument;
  mark(node,"conclusion");node.dataset.result=kind;
  node.tabIndex=-1;
  node.append(make(doc,"span","result-label",status||({confirmed:"СВЯЗЬ ПОДТВЕРЖДЕНА",unrelated:"СВЯЗЬ НЕ ПОДТВЕРЖДЕНА",partial:"НУЖНЫ ЕЩЁ ДОКАЗАТЕЛЬСТВА",hint:"ПОДСКАЗКА",error:"НЕ УДАЛОСЬ СОХРАНИТЬ",open:"ОТКРЫТЫЙ ВОПРОС"}[kind]||"ВЫВОД")));
  if(title)node.append(make(doc,"h4","result-title",title));
  if(sources.length)node.append(make(doc,"p","result-sources",sources.join(" + ")));
  if(message)node.append(make(doc,"p","result-text",message));
  return node;
 }
 function feedback(node,model){
  node.replaceChildren();mark(node,"feedback");node.setAttribute("role","status");
  node.setAttribute("aria-live","polite");node.hidden=false;
  return conclusion(node,model);
 }
 function hint(node){mark(node,"hint");return node;}
 function journalSummary(target,{caseId,scene,description,metrics,actions,note}){
  const doc=target.ownerDocument,el=(tag,role,value,cls)=>{
   const n=make(doc,tag,role,value);if(cls)n.classList.add(cls);return n;
  };
  const head=el("header","journal-heading",undefined,"case-journal-heading");
  head.append(el("span","journal-label","АРХИВ РАССЛЕДОВАНИЯ · ДЕЛО №"+caseId,"case-journal-eyebrow"),
   el("h3","journal-title","Ход расследования"),el("p","journal-intro",description,"case-journal-intro"));
  const compass=el("section","journal-compass",undefined,"journal-compass");
  compass.setAttribute("aria-label","Состояние расследования сейчас");
  compass.append(el("span","journal-current","ТЕКУЩАЯ СЦЕНА · "+scene,"journal-compass-kicker"));
  const figures=el("div","journal-metrics",undefined,"journal-compass-stats");
  for(const [number,label] of metrics){
   const cell=el("div","journal-metric",undefined,"journal-compass-stat");
   cell.append(el("strong","metric-value",String(number)),el("span","metric-label",label));figures.append(cell);
  }
  compass.append(figures);
  const links=el("div","journal-actions",undefined,"journal-compass-actions");
  for(const [where,title,handler] of actions){
   const btn=el("button","journal-action",title,"journal-compass-action");
   btn.type="button";btn.dataset.go=where;btn.addEventListener("click",handler);links.append(btn);
  }
  compass.append(links);
  if(note)compass.append(el("p","journal-note",note,"journal-compass-note"));
  target.append(head,compass);
 }
 function journalEntry(node,{label,title,latest=false}){
  const doc=node.ownerDocument;mark(node,"journal-entry");node.tabIndex=-1;
  const h=make(doc,"div","journal-entry-header");h.classList.add("journal-event-header");
  const number=make(doc,"span","journal-entry-label",label);number.classList.add("journal-event-number");h.append(number);
  if(latest){const last=make(doc,"span","journal-last","ПОСЛЕДНЯЯ ЗАПИСЬ");last.classList.add("journal-event-scene");h.append(last);}
  const heading=make(doc,"h4","journal-entry-title",title);heading.classList.add("journal-event-title");
  node.append(h,heading);return node;
 }
 function source(node){mark(node,"source");return node;}
 function reader({root,story,text,art,read,bridge,cast,choices}){
  for(const [role,node] of [["reader",root],["story",story],["prose",text],["frame",art],["read-action",read],["decision-action",bridge],["cast",cast],["choices",choices]])
   if(node)mark(node,role);
  if(text)for(const line of text.querySelectorAll(".scene-spoken-line"))mark(line,"speech");
 }
 function choice(node,state){
  mark(node,"decision");
  node.dataset.readerDecision=state;
  return node;
 }
 function participant(node,portrait,copy,action){
  mark(node,"participant");
  if(portrait)mark(portrait,"participant-photo");
  if(copy)mark(copy,"participant-copy");
  if(action)mark(action,"participant-action");
  return node;
 }
 function discoveries(node,title,links,items,open){
  mark(node,"discoveries");mark(title,"discoveries-title");mark(links,"discoveries-links");
  const doc=node.ownerDocument;
  node.hidden=!items.length;
  title.textContent="НОВЫЕ УЛИКИ · "+items.length;
  links.replaceChildren(...items.map(([id,name])=>{
   const btn=make(doc,"button","discovery-link",name);btn.type="button";btn.classList.add("scene-finds-link");
   btn.dataset.evidenceId=id;btn.setAttribute("aria-label","Открыть новую улику: "+name);
   btn.addEventListener("click",()=>open(id));return btn;
  }));
 }
 // The caller supplies verified archive facts. This component never writes saves.
 function finaleArchive(node,{status,recorded,reward,message}){
  const doc=node.ownerDocument;
  mark(node,"finale-archive");node.dataset.status=status;node.setAttribute("role","status");
  const heading=make(doc,"span","finale-archive-kicker","СТАТУС АРХИВА");
  heading.classList.add("finale-archive-kicker");
  const title=make(doc,"strong","finale-archive-status",status==="verified"?"ОБЕ ЗАПИСИ ПОДТВЕРЖДЕНЫ":status==="damaged"?"АРХИВ ПОВРЕЖДЁН":status==="unavailable"?"ХРАНИЛИЩЕ НЕДОСТУПНО":"ТРЕБУЕТ ПРОВЕРКИ");
  title.classList.add("finale-archive-status");
  const text=make(doc,"p","finale-archive-message",message);
  const checks=make(doc,"div","finale-archive-checks");checks.classList.add("finale-archive-checks");
  for(const [kind,label,ok] of [["result","ЗАПИСЬ ПРОХОЖДЕНИЯ",recorded],["reward","КЛЮЧ УНИКАЛЬНОЙ НАГРАДЫ",reward]]){
   const item=make(doc,"div","finale-archive-check");item.classList.add("finale-archive-check");
   item.dataset.kind=kind;item.dataset.verified=String(Boolean(ok));
   item.append(make(doc,"span","finale-check-label",label),make(doc,"strong","finale-check-value",ok?"НАЙДЕНО":"НЕ ПОДТВЕРЖДЕНО"));
   checks.append(item);
  }
  const note=make(doc,"small","finale-archive-note","Повторный исход за того же героя не даёт второй уникальной награды.");
  note.classList.add("finale-archive-note");
  node.replaceChildren(heading,title,text,checks,note);return node;
 }
 function finale(node,{title,eyebrow,subtitle,metrics,actions,details}){
  mark(node,"finale");
  for(const [role,el] of [["finale-title",title],["finale-eyebrow",eyebrow],["finale-subtitle",subtitle],["finale-metrics",metrics],["finale-actions",actions]]){
   if(el)mark(el,role);
  }
  if(metrics)for(const child of metrics.children)mark(child,"finale-metric");
  if(actions)for(const child of actions.children)mark(child,"finale-action");
  for(const child of details||[])if(child)mark(child,"finale-detail");
  return node;
 }
 return Object.freeze({labels,copy,mark,make,count,card,tile,slots,check,header,conclusion,feedback,hint,journalSummary,journalEntry,source,reader,choice,participant,discoveries,finaleArchive,finale});
});
