(()=>{'use strict';
const root=document.getElementById('caseGame');if(!root)return;
const KEY=()=>'birmingham_case_smol_heath_v1_'+(window.BirminghamHero?.selectedId||'jack'), META=()=>'birmingham_case_v20_findings_'+(window.BirminghamHero?.selectedId||'jack');
const names={envelope:'Конверт D-17',key:'Ключ №17',invoice:'Копия накладной',receipt:'Квитанция',route:'Маршрут станции',ledger:'Двойная ведомость',testimony:'Слова Рида',note:'Записка Артура',witness:'Показания Эвелин',ash:'Обгоревший лист',overheard:'Подслушанный разговор'};
const pairs=[['key','envelope','След склада D-17','Номер ключа и отметка на конверте совпадают. Ты установил склад, связанный с исчезновением Артура.'],['receipt','ledger','Деньги и двойной учёт','Квитанция подтверждает суммы из тайной ведомости. Финансовые операции могли скрывать незаконные выплаты.'],['invoice','route','Путь груза','Накладная и маршрут раскрывают цепочку перевозок к насосной станции.'],['note','witness','Слова Артура','Записка подтверждает рассказ Эвелин: Артур опасался не долга, а второй бухгалтерской книги.'],['testimony','overheard','Две версии разговора','Слова Рида расходятся с услышанным разговором. Его показания требуют дополнительной проверки.'],['ash','ledger','Уничтоженные записи','Обгоревшие страницы и сохранившаяся ведомость указывают на попытку скрыть бухгалтерские следы.']].map(([a,b,title,text])=>({a,b,title,text}));
const read=()=>{try{return JSON.parse(localStorage.getItem(KEY())||'null')}catch{return null}};
function found(){const s=read();return s&&Array.isArray(s.items)?s.items.filter(x=>names[x]):[]}
function saved(){const s=read();try{const f=JSON.parse(localStorage.getItem(META())||'null');if(f&&f.started===s?.started)return f}catch{}return {started:s?.started,deductions:[],reactions:[]}}
function store(title){
 const state=read(),key=META(),hero=window.BirminghamHero?.selectedId||'jack';
 if(!state||state.started==null)return false;
 try{
  const raw=localStorage.getItem(key),existing=raw===null?null:JSON.parse(raw);
  if(raw!==null&&(!existing||typeof existing!=='object'||Array.isArray(existing)))return false;
  const f=existing?.started===state.started?existing:{started:state.started,deductions:[],reactions:[]};
  if(!Array.isArray(f.deductions)||!Array.isArray(f.reactions))return false;
  if(f.deductions.includes(title))return true;
  const data=JSON.stringify({...f,deductions:[...f.deductions,title]});
  localStorage.setItem(key,data);
  if(localStorage.getItem(key)!==data)return false;
 }catch{return false}
 document.dispatchEvent(new CustomEvent('birmingham:case-findings-changed',{detail:{heroId:hero,started:state.started}}));
 return true;
}
function photo(id){const img=document.createElement('img');img.src='assets/evidence-cinematic/'+id+'.webp';img.alt='';img.draggable=false;img.onerror=()=>{img.onerror=null;img.src='assets/case-v17/icon-'+id+'.svg'};return img}
const shade=document.createElement('div');shade.className='v33-shade';shade.hidden=true;shade.innerHTML='<section class="v33-window" role="dialog" aria-modal="true" aria-label="Инвентарь расследования"><header class="v33-head"><div><small>ДЕЛО №001 · БЛИЖНИЙ КРУГ</small><h2>ИНВЕНТАРЬ УЛИК</h2><p>Перетащи улику на подсвеченный предмет. На телефоне — выбери две карточки по очереди.</p></div><button class="v33-close" type="button" aria-label="Закрыть инвентарь">✕</button></header><div class="v33-stats"></div><p class="v33-selection-note" role="status" aria-live="polite"></p><div class="v33-board"></div><div class="v33-solved"><h3>Разгаданные · собранные в выводы</h3><p>Они остаются доступными для повторного сопоставления.</p><div class="v33-solved-board"></div></div><div class="v33-findings"><h3>Установленные связи</h3><div class="v33-findings-list"></div></div></section>';
root.append(shade);
const board=shade.querySelector('.v33-board'), solvedBoard=shade.querySelector('.v33-solved-board'), stats=shade.querySelector('.v33-stats'), findings=shade.querySelector('.v33-findings-list');
const allTiles=()=>shade.querySelectorAll('.v33-tile');
let selected=null,drag=null,suppressClick=false,opener=null;
const match=(a,b)=>pairs.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a));
const selectionNote=shade.querySelector('.v33-selection-note');
const tabs=document.createElement('div');
tabs.className='v33-dossier-tabs';
tabs.setAttribute('role','group');
tabs.setAttribute('aria-label','Разделы досье');
for(const [mode,label] of [['inventory','УЛИКИ'],['deduction','ДОСКА']]){
 const tab=document.createElement('button');tab.type='button';tab.dataset.dossierMode=mode;tab.textContent=label;
 tab.addEventListener('click',()=>{setMode(mode);clear()});tabs.append(tab);
}
shade.querySelector('.v33-head').after(tabs);
function setMode(mode){
 shade.dataset.mode=mode;
 shade.querySelector('.v33-head h2').textContent=mode==='deduction'?'ДОСКА СВЯЗЕЙ':'УЛИКИ ДЕЛА';
 shade.querySelector('.v33-head p').textContent=mode==='deduction'?'Выберите первую улику, затем вторую. Повторное нажатие снимает выбор.':'Рассмотрите найденные материалы. Нажмите на карточку, чтобы сопоставить её на доске.';
 for(const tab of tabs.children)tab.setAttribute('aria-pressed',String(tab.dataset.dossierMode===mode));
}
function tileState(t,status){
 const mark=t.querySelector('.v33-tile-state');
 const label=status==='selected'?'Выбрана':status==='compatible'?'Можно сопоставить':'';
 t.dataset.selection=status;
 mark.textContent=label;mark.hidden=!label;
 t.setAttribute('aria-label','Улика: '+names[t.dataset.id]+(t.dataset.linked==='true'?', связана с выводом':'')+(label?', '+label.toLowerCase():''));
 t.setAttribute('aria-pressed',String(status==='selected'));
}
function clear(){selected=null;allTiles().forEach(t=>{t.classList.remove('v33-selected','v33-compatible','v33-target','v33-dragging');tileState(t,'idle')});selectionNote.textContent='Выберите улику, чтобы увидеть возможные связи.'}
function illuminate(id){
 let count=0;
 allTiles().forEach(t=>{const other=t.dataset.id,compatible=other!==id&&!!match(id,other);t.classList.toggle('v33-selected',other===id);t.classList.toggle('v33-compatible',compatible);tileState(t,other===id?'selected':compatible?'compatible':'idle');if(compatible)count++});
 selectionNote.textContent='Выбрано: '+names[id]+'. '+(count?'Совместимых улик: '+count+'. Выберите карточку с отметкой «Можно сопоставить».':'Пока нет совместимых найденных улик.')+' Повторное нажатие снимает выбор.';
}
function refreshFindings(){const done=new Set(saved().deductions||[]);findings.replaceChildren();for(const p of pairs){if(!done.has(p.title))continue;const article=document.createElement('article');article.innerHTML='<strong>✦ '+p.title+'</strong>';const desc=document.createElement('p');desc.textContent=p.text;article.append(desc);findings.append(article)}if(!findings.children.length){const empty=document.createElement('p');empty.textContent='Пока нет установленных связей. Совмести найденные доказательства.';findings.append(empty)}}
function explain(p,already,committed){const layer=document.createElement('div');layer.className='v33-result-layer';layer.innerHTML='<section class="v33-result" role="alertdialog" aria-modal="true" aria-labelledby="v33ResultTitle"><div class="v33-seal">✦</div><small>ДЕДУКТИВНОЕ ЗАКЛЮЧЕНИЕ</small><h3 id="v33ResultTitle"></h3><div class="v33-result-photos"></div><p></p><div class="v33-result-status"></div><button type="button">ПРОДОЛЖИТЬ РАССЛЕДОВАНИЕ</button></section>';
layer.querySelector('h3').textContent=p.title;layer.querySelector('p').textContent=p.text;const status=layer.querySelector('.v33-result-status');status.dataset.saved=String(committed);status.textContent=!committed?'Не удалось сохранить вывод. Попробуйте сопоставить улики ещё раз.':already?'Связь уже внесена в досье':'Новая связь установлена и сохранена в досье';const photos=layer.querySelector('.v33-result-photos');photos.append(photo(p.a),photo(p.b));const closeResult=()=>close();const resultButton=layer.querySelector('button');if(!committed)resultButton.textContent='ВЕРНУТЬСЯ К УЛИКАМ';resultButton.onclick=committed?closeResult:dismissResult;layer.addEventListener('click',e=>{if(e.target===layer)closeResult()});shade.append(layer);layer.querySelector('button').focus()}
function combine(a,b){if(a===b){clear();return}const p=match(a,b);if(!p){clear();return}const already=(saved().deductions||[]).includes(p.title);const committed=already||store(p.title);explain(p,already,committed)}
function choose(id){if(shade.dataset.mode==='inventory')setMode('deduction');if(selected===id){clear();return}if(selected){if(match(selected,id)){combine(selected,id);return}selected=id;illuminate(id);return}selected=id;illuminate(id)}
function render(){const ids=found();board.replaceChildren();solvedBoard.replaceChildren();clear();const done=new Set(saved().deductions||[]);const solvedIds=new Set(pairs.filter(p=>done.has(p.title)).flatMap(p=>[p.a,p.b]));stats.textContent='Найдено улик: '+ids.length+' / 11    ·    Установлено связей: '+pairs.filter(p=>done.has(p.title)).length+' / '+pairs.length;
for(const id of ids){const tile=document.createElement('button');tile.type='button';tile.className='v33-tile';tile.dataset.id=id;tile.setAttribute('aria-label','Улика: '+names[id]);tile.setAttribute('aria-pressed','false');tile.append(photo(id));const label=document.createElement('span');label.textContent=names[id];tile.append(label);const facts=document.createElement('small');facts.className='v33-clue-fact';facts.textContent=window.BirminghamCase001EvidenceInfo?.(id)?.fact||'';tile.append(facts);const action=document.createElement('small');action.className='v33-clue-action';action.textContent='НА ДОСКУ';tile.append(action);const mark=document.createElement('small');mark.className='v33-tile-state';tile.append(mark);tile.dataset.linked=String(solvedIds.has(id));tileState(tile,'idle');tile.addEventListener('click',()=>{if(suppressClick){suppressClick=false;return}choose(id)});
 tile.addEventListener('pointerdown',e=>{if(e.button!==0||e.pointerType==='touch')return;drag={id,x:e.clientX,y:e.clientY,moved:false,pointer:e.pointerId};tile.setPointerCapture?.(e.pointerId)});
 tile.addEventListener('pointermove',e=>{if(!drag||drag.id!==id||drag.pointer!==e.pointerId)return;if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9){drag.moved=true;illuminate(id);tile.classList.add('v33-dragging');const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.v33-tile');allTiles().forEach(t=>t.classList.toggle('v33-target',t===over&&t.dataset.id!==id&&!!match(id,t.dataset.id)))}});
 tile.addEventListener('pointerup',e=>{if(!drag||drag.id!==id)return;const wasMoved=drag.moved;drag=null;tile.classList.remove('v33-dragging');if(wasMoved){suppressClick=true;const over=document.elementFromPoint(e.clientX,e.clientY)?.closest('.v33-tile');if(over&&over!==tile&&match(id,over.dataset.id))combine(id,over.dataset.id);else clear();setTimeout(()=>suppressClick=false,0)}});
 tile.addEventListener('pointercancel',()=>{drag=null;clear()});(solvedIds.has(id)?solvedBoard:board).append(tile)}
shade.querySelector('.v33-solved').hidden=!solvedBoard.children.length;
if(!ids.length){const p=document.createElement('p');p.className='v33-empty';p.textContent='Пока улик нет. Начни расследование — найденные предметы появятся здесь.';board.append(p)}else if(!board.children.length){const p=document.createElement('p');p.className='v33-empty';p.textContent='Все найденные улики уже участвуют в заключениях. Новые находки появятся здесь.';board.append(p)}refreshFindings()}
function open(mode='inventory',trigger=document.activeElement,clueId=null){opener=trigger;setMode(mode);render();shade.hidden=false;document.body.classList.add('v34-board-open');shade.querySelector('.v33-window').scrollTop=0;const clue=clueId&&[...allTiles()].find(tile=>tile.dataset.id===clueId);if(clue){clue.focus({preventScroll:true});clue.scrollIntoView({block:'nearest',behavior:'instant'})}else shade.querySelector('.v33-close').focus({preventScroll:true})}
function close(){
 shade.querySelector('.v33-result-layer')?.remove();
 shade.hidden=true;document.body.classList.remove('v34-board-open');
 clear();drag=null;suppressClick=false;
 const target=opener;opener=null;
 requestAnimationFrame(()=>{if(!root.hidden&&shade.hidden&&target?.isConnected&&!target.closest('[hidden]'))target.focus({preventScroll:true});});
}
function dismissResult(){
 const layer=shade.querySelector('.v33-result-layer');
 if(!layer)return;
 layer.remove();render();clear();drag=null;suppressClick=false;
 shade.querySelector('.v33-close').focus({preventScroll:true});
}
shade.querySelector('.v33-close').onclick=close;
shade.addEventListener('click',e=>{if(e.target===shade)close()});
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||shade.hidden)return;
 e.preventDefault();e.stopPropagation();
 if(shade.querySelector('.v33-result-layer'))dismissResult();
 else close();
});
shade.addEventListener('keydown',e=>{
 if(e.key!=='Tab'||shade.hidden)return;
 const layer=shade.querySelector('.v33-result-layer');
 const scope=layer||shade.querySelector('.v33-window');
 const focusable=[...scope.querySelectorAll('button:not([disabled])')]
  .filter(btn=>btn.getClientRects().length>0&&!btn.closest('[hidden]'));
 if(!focusable.length)return;
 const first=focusable[0],last=focusable[focusable.length-1];
 if(!scope.contains(document.activeElement)||
   (e.shiftKey&&document.activeElement===first)||
   (!e.shiftKey&&document.activeElement===last)){
  e.preventDefault();
  (e.shiftKey?last:first).focus({preventScroll:true});
 }
});
new MutationObserver(()=>{
 if(root.hidden&&!shade.hidden)close();
}).observe(root,{attributes:true,attributeFilter:['hidden']});
// Capture existing menu actions before legacy dialogs open. Preserve all other tools.
root.addEventListener('click',e=>{const button=e.target.closest('button[data-tool="evidence"],button[data-tool="deduction"]');if(!button)return;e.preventDefault();e.stopImmediatePropagation();const mode=button.dataset.tool==='deduction'?'deduction':'inventory';const trigger=button.classList.contains('case001-board-bridge')?document.querySelector('#case001QuickNav [data-go="'+(mode==='deduction'?'deduction':'evidence')+'"]'):button;open(mode,trigger)},true);
// Sidebar opens the same complete inventory, instead of only a single evidence detail.
root.addEventListener('click',e=>{const tile=e.target.closest('#caseInventory .case-item');if(!tile)return;e.preventDefault();e.stopImmediatePropagation();open('inventory',tile,tile.dataset.evidenceId)},true);
root.addEventListener('keydown',e=>{const tile=e.target.closest('#caseInventory .case-item');if(!tile||!['Enter',' '].includes(e.key))return;e.preventDefault();e.stopImmediatePropagation();open('inventory',tile,tile.dataset.evidenceId)},true);
// Persistent, discoverable button beneath the right-hand evidence collection.
const evidence=document.getElementById('caseInventory');
if(evidence){const bar=document.createElement('div');bar.className='v34-sidebar-actions';bar.innerHTML='<button type="button" class="v34-open-inventory">▤ &nbsp; ОТКРЫТЬ ИНВЕНТАРЬ</button>';evidence.insertAdjacentElement('afterend',bar);bar.querySelector('.v34-open-inventory').addEventListener('click',()=>open('inventory'));}
// Wheel scrolling stays native inside the scrollable panel; no preventDefault trap.
// Endings: dedicated report within the existing case view, covering all six story outcomes.
const endings={endingRescue:['АРТУР СПАСЁН','Артур возвращается к Эвелин. Заговор остаётся нераскрытым.','Спасение человека'],endingEvidence:['ДОКАЗАТЕЛЬСТВА СОХРАНЕНЫ','Артур ранен, но жив. Документы теперь у тебя.','Цена риска'],endingDeal:['СДЕЛКА ЗАКЛЮЧЕНА','Артур спасён. Большая часть доказательств уничтожена.','Цена компромисса'],endingTruth:['ПРАВДА ОБНАРОДОВАНА','Город узнаёт о махинациях. Крейн скрывается, Рид исчезает.','Разоблачение'],endingPower:['ВЛАСТЬ В ТВОИХ РУКАХ','Артур свободен. Документы остаются твоим рычагом влияния.','Влияние и тайна'],endingDeath:['РАССЛЕДОВАНИЕ ОБОРВАНО','Герой погиб. Дело остаётся нераскрытым; собранные материалы сохранены в отчёте.','Гибель детектива']};
const outcome=document.getElementById('caseOutcome');let last='';function endingReport(){if(root.hidden)return;const s=read();if(!s||!endings[s.node]){document.querySelector('.v33-ending-report')?.remove();last='';return}const signature=JSON.stringify([window.BirminghamHero?.selectedId,s.started,s.node,s.items,s.deathCause,saved().deductions]);if(last===signature&&document.querySelector('.v33-ending-report'))return;last=signature;document.querySelector('.v33-ending-report')?.remove();const [title,detail,tag]=endings[s.node];const section=document.createElement('section');section.className='v33-ending-report';const headline=document.createElement('div');headline.className='v33-ending-head';headline.innerHTML='<small>ЗАКЛЮЧЕНИЕ ПО ДЕЛУ №001</small><h3></h3>';headline.querySelector('h3').textContent=title;section.append(headline);const paragraph=document.createElement('p');paragraph.textContent=detail;section.append(paragraph);const metrics=document.createElement('div');metrics.className='v33-ending-metrics';const data=[['ИСХОД',tag],['УЛИК НАЙДЕНО',s.items.length+' / 11'],['СВЯЗЕЙ УСТАНОВЛЕНО',(saved().deductions||[]).length+' / 6']];if(s.node==='endingDeath'){const hero=window.BirminghamHero?.heroes.find(h=>h.id===window.BirminghamHero.selectedId);data.push(['УЧАСТНИК КРУГА',hero?.name||'Участник круга'],['СОСТОЯНИЕ','0 / 100 HP'],['ПРИЧИНА ГИБЕЛИ',s.deathCause||'Опасное столкновение'])}for(const [label,value] of data){const cell=document.createElement('div');const sm=document.createElement('small');sm.textContent=label;const strong=document.createElement('strong');strong.textContent=value;cell.append(sm,strong);metrics.append(cell)}section.append(metrics);outcome.after(section)}
document.addEventListener('birmingham:case-findings-changed',endingReport);
const observer=new MutationObserver(()=>endingReport());observer.observe(document.getElementById('caseChoices'),{childList:true});endingReport();
})();
