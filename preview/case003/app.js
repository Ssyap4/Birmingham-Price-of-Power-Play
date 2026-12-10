(() => {
  "use strict";

  const $ = id => document.getElementById(id);
  const api = window.BirminghamCase003;
  if (!api) {
    $("briefError").textContent = "Не удалось загрузить материалы дела. Обновите страницу или вернитесь к карте.";
    $("briefError").hidden = false;
    return;
  }
  const {engine, graph: {nodes, contract}, narrative, art, locations, storage, presentation, campaign} = api;
  const {heroes, claims, evidenceTitles, clueFacts, confirmed, flagTitles} = presentation;
  const chapterNames = new Map(contract.chapters.map(({id, title}) => [id, title]));
  const people = {
    clara: ["Клара Хейт", "Владелица заложенного кольца"],
    bell: ["Август Белл", "Владелец мастерской"],
    voss: ["Эдмунд Восс", "Управляющий конторой"],
    ida: ["Ида Меррик", "Бухгалтер"],
    marsh: ["Рубен Марш", "Ночной сторож"],
    darn: ["Феликс Дарн", "Торговец"],
    ash: ["Мириам Эш", "Поверенная"],
    nell: ["Нелл Прайс", "Соседка мастерской"]
  };
  const places = {
    street: "Улицы Ювелирного квартала", workshop: "Мастерская «Чёрный напёрсток»",
    bindery: "Переплётная лавка Нелл", office: "Контора «Медный ключ»",
    "office-back": "Задняя комната конторы", dealer: "Лавка Дарна",
    carrier: "Двор перевозчика", service: "Служебный коридор", watch: "Будка ночного сторожа",
    hideout: "Укрытие сторожа", supplier: "Мастерская поставщика", decision: "Ювелирный квартал",
    "office-private": "Кабинет Восса", ash: "Кабинет Мириам Эш",
    storage: "Кладовая", yard: "Двор мастерских"
  };
  const ui = window.BirminghamDossierUI;
  const labels = ui.labels;
  const statuses = {
    empty: "Здесь можно начать расследование.",
    active: "Можно продолжить сохранённое расследование.",
    finished: "Доступен итог расследования. Можно начать новую попытку.",
    damaged: "Сохранение требует проверки. Замена возможна с подтверждением и резервной копией.",
    unavailable: "Хранилище недоступно."
  };
  const badges = {active: "В работе", finished: "Завершено", damaged: "Требует проверки",
    unavailable: "Недоступно"};
  const store = {
    getItem: key => localStorage.getItem(key),
    setItem: (key, value) => localStorage.setItem(key, value)
  };
  const tabs = [...document.querySelectorAll(".tool-tab")];
  const shortcuts = [...$("quickNav").querySelectorAll("[data-go]")];
  const requested = new URLSearchParams(location.search);
  let hero = Object.hasOwn(heroes, requested.get("hero")) ? requested.get("hero") : "jack";
  let active = null;
  let section = "scene";
  let tool = "evidence";
  let readerY = null;
  let finaleReturn = false;
  let claimOpen = null;
  let dossierBack = null;
  const pendingFinds = new Set();
  const claimSelections = new Map();
  let freshReward = false;
  let chapterChanged = true;

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function button(text, className, action) {
    const node = element("button", text, className);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  }

  function link(text, className, href) {
    const node = element("a", text, className);
    node.href = href;
    return node;
  }

  function show(screen) {
    $("app").dataset.screen = screen;
    $("caseBriefing").hidden = screen !== "briefing";
    $("launch").hidden = screen !== "selection";
    $("game").hidden = screen !== "game";
  }

  function top(target) {
    window.scrollTo({top: 0, behavior: "instant"});
    target?.focus({preventScroll: true});
  }

  function focusAt(target) {
    target.scrollIntoView({block: "start", behavior: "instant"});
    target.focus({preventScroll: true});
  }

  function message(id, text = "") {
    $(id).textContent = text;
    $(id).hidden = !text;
  }

  function attemptId() {
    return Date.now().toString(36) + "-" +
      Array.from(crypto.getRandomValues(new Uint32Array(2)), n => n.toString(36)).join("-");
  }

  function renderHeroes() {
    const archive = campaign.snapshot(store);
    for (const {hero: id, status} of archive.saves) {
      const card = $("heroGallery").querySelector('[data-hero="' + id + '"]');
      card.setAttribute("aria-pressed", String(hero === id));
      card.dataset.saveStatus = status;
      card.querySelector(".hero-save-badge")?.remove();
      if (badges[status]) card.lastElementChild.append(element("small", badges[status], "hero-save-badge"));
    }
    const {status} = archive.saves.find(save => save.hero === hero);
    $("selectedHeroStatus").textContent = heroes[hero][0] + " · " + statuses[status];
    $("resume").hidden = status !== "active" && status !== "finished";
    $("resume").textContent = status === "finished" ? "ОТКРЫТЬ ОТЧЁТ" : "ПРОДОЛЖИТЬ РАССЛЕДОВАНИЕ";
    $("begin").disabled = status === "unavailable";
    $("begin").textContent = status === "damaged" ? "ЗАМЕНИТЬ ПОВРЕЖДЁННУЮ ПОПЫТКУ" :
      status === "empty" ? "НАЧАТЬ НОВОЕ ДЕЛО" : "НАЧАТЬ НОВУЮ ПОПЫТКУ";
    $("caseRewardCount").textContent = archive.rewards.length + " / " + archive.capacity;
    const list = element("ul", undefined, "case-reward-gallery");
    for (const record of archive.rewards) {
      const card = element("li", undefined, "case-reward-entry");
      const seal = element("span", "✦", "case-reward-seal");
      seal.setAttribute("aria-hidden", "true");
      const description = element("div", undefined, "case-reward-description");
      description.append(element("strong", record.title), element("span", record.name));
      card.append(seal, description);
      list.append(card);
    }
    $("caseRewardList").replaceChildren(list.childElementCount ? list :
      element("p", "Знаки появляются после завершения расследования за выбранного героя.", "case-reward-note"));
  }

  function launch() {
    active = null;
    message("launchError");
    show("selection");
    renderHeroes();
    top($("launchTitle"));
  }

  function load(slot, newlyStarted = false) {
    active = slot;
    freshReward = false;
    chapterChanged = true;
    show("game");
    pendingFinds.clear();
    renderScene(newlyStarted ? slot.slot.state.evidence : []);
  }

  function updateNavigation() {
    const showReturn = readerY !== null && section !== "scene";
    for (const control of shortcuts) {
      const target = control.dataset.go;
      if (target === section) control.setAttribute("aria-current", "location");
      else control.removeAttribute("aria-current");
      if(target==="choices")control.textContent=active?.slot.state.ending?"ИТОГ":"ВЫБОР";
      if (target === "scene") {
        control.dataset.returnPoint = String(showReturn);
        control.textContent = showReturn ? "НАЗАД" : "СЦЕНА";
      }
    }
    for (const control of tabs) control.setAttribute("aria-pressed", String(control.dataset.tab === tool));
    const n=pendingFinds.size;
    for(const control of [...shortcuts,...tabs].filter(el=>el.dataset.go==="evidence"||el.dataset.tab==="evidence")){
      control.dataset.unread=String(n>0);control.dataset.unreadCount=String(n);
      if(n)control.setAttribute("aria-label","УЛИКИ · НОВЫХ: "+n);
      else control.removeAttribute("aria-label");
    }
    $("readerReturn").hidden = !showReturn;
    $("toolsReturn").hidden = !showReturn&&!finaleReturn;
    $("toolsReturn").textContent = finaleReturn?"↑ К ИТОГОВОМУ ОТЧЁТУ":ui.copy.returnReading;
  }

  function go(target, clue) {
    if (!active) return;
    if (section === "scene" && target !== "scene") {
      readerY = window.scrollY;
    }
    if(target==="choices"||target==="scene")finaleReturn=false;
    else if(section==="choices"&&active.slot.state.ending)finaleReturn=true;
    section = target;
    if (!["evidence", "deductions"].includes(target)) dossierBack = null;
    $("notice").hidden = true;
    if (target === "scene") {
      const point = readerY;
      readerY = null;
      updateNavigation();
      if (point === null) focusAt($("storyPanel"));
      else {
        window.scrollTo({top: point, behavior: "instant"});
        $("sceneText").focus({preventScroll: true});
      }
      return;
    }
    if (target === "choices") {
      updateNavigation();
      focusAt($("choicesPanel"));
      return;
    }
    tool = target;
    if (target === "evidence") {
      pendingFinds.clear();
      $("sceneFinds").hidden = true;
      $("sceneFindLinks").replaceChildren();
    }
    renderTools();
    updateNavigation();
    const card = clue && Array.from($("toolContent").querySelectorAll("[data-clue],[data-claim-card],[data-journal-entry],[data-person]"))
      .find(node => node.dataset.clue === clue || node.dataset.claimCard === clue || node.dataset.journalEntry === clue || node.dataset.person === clue);
    focusAt(card || $("caseTools"));
  }

  function frame(id, className, alt = "") {
    const img = element("img", undefined, className);
    img.alt = alt;
    img.width = 720;
    img.height = 900;
    img.decoding = "async";
    img.src = art.pathFor(id);
    return img;
  }

  function showArtwork(node) {
    const img = frame(node.id, "", node.title);
    img.id = "sceneArtworkImage";
    $("sceneArtworkImage").replaceWith(img);
    $("artRecovery").hidden = true;
    $("sceneArtwork").hidden = false;
    $("sceneArtChapter").textContent = "ГЛАВА " + node.chapter;
    $("sceneArtPlace").textContent = places[locations[node.id]];
    img.decode().catch(() => {
      if ($("sceneArtworkImage") !== img) return;
      $("sceneArtwork").hidden = true;
      $("artRecovery").hidden = false;
    });
  }

  function speaker(line) {
    const match = /^([^—]{1,35}) — (.+)$/.exec(line);
    if (!match) return null;
    return {name: match[1], text: match[2], id: art.speakerArt(match[1])};
  }

  function portraitCard(id, inScene) {
    const [name, role] = people[id];
    const card = element("div", undefined, inScene ? "scene-participant" : "person-entry");
    const portrait = frame(id, inScene ? "scene-participant-portrait" : "scene-participant-portrait case003-person-photo");
    portrait.addEventListener("error", () => { portrait.hidden = true; });
    const text = element("div", undefined, inScene ? "scene-participant-description" : "person-copy");
    text.append(element("strong", name),
      element("span", role, inScene ? "scene-participant-role" : "person-role"));
    card.append(portrait, text);
    if(inScene){
      card.dataset.person=id;
      const open=button("ЛИЧНОЕ ДЕЛО ↗","scene-participant-open",()=>go("witnesses",id));
      open.setAttribute("aria-label","Открыть досье: "+name);text.append(open);
      ui.participant(card,portrait,text,open);
    }
    return card;
  }

  function renderProse(state) {
    const cast = new Set();
    const lines = narrative.sceneText(state).map(line => {
      const said = speaker(line);
      const paragraph = element("p", said ? undefined : line, "story-paragraph");
      if (said) {
        const spoken = element("span", undefined, "scene-spoken-line");
        spoken.dataset.speaker = said.name;
        spoken.append(element("span", said.name + " — ", "case003-accessible-speaker"),
          document.createTextNode(said.text));
        paragraph.append(spoken);
        if (said.id) cast.add(said.id);
      }
      return paragraph;
    });
    $("sceneCast").replaceChildren(...Array.from(cast, id => portraitCard(id, true)));
    $("sceneCast").hidden = !cast.size;
    $("sceneText").replaceChildren(...lines);
    ui.reader({root:$("game"),story:$("storyPanel"),text:$("sceneText"),art:$("sceneArtwork"),read:$("readScene"),bridge:$("readerBridge"),cast:$("sceneCast"),choices:$("choiceList")});
  }

  function renderFinds(state, gained) {
    for (const id of gained) pendingFinds.add(id);
    const ids = [...pendingFinds].filter(id => state.evidence.includes(id));
    ui.discoveries($("sceneFinds"),$("sceneFinds").querySelector(".scene-finds-title"),$("sceneFindLinks"),ids.map(id=>[id,evidenceTitles[id]]),id=>go("evidence",id));
    $("notice").hidden = !gained.length;
    $("noticeContent").textContent = gained.map(id => evidenceTitles[id]).join(" · ");
    $("noticeJump").onclick = () => go("evidence", gained[0]);
  }

  function explain(action, state) {
    if (action.needEvidence?.some(id => !state.evidence.includes(id))) return "Сначала проверьте соответствующее направление.";
    if (action.needClaims?.some(id => !state.claims.includes(id))) return "Подтвердите необходимый вывод на доске.";
    const missing = action.needFlags?.find(id => !state.flags.includes(id));
    return flagTitles[missing] || "Недоступно после принятого решения.";
  }

  function renderChoices(state) {
    const target = $("choiceList");
    target.replaceChildren();
    $("choicesHeading").textContent = state.ending ? "Отчёт по делу" : "Ваше решение";
    $("choicesHint").hidden = Boolean(state.ending);
    if (state.ending) {
      renderFinale(state, target);
      return;
    }
    const available = new Set(engine.available(state));
    const live = element("div", undefined, "choice-available");
    const locked = element("div", undefined, "choice-locked");
    locked.hidden = true;
    locked.id = "lockedChoices";
    for (const action of nodes[state.node].actions) {
      if (action.hero && action.hero !== state.hero || action.once && state.visited.includes(action.to)) continue;
      const allowed = available.has(action);
      if (action.ending && !allowed) continue;
      const choice = button(undefined, "choice", () => commit({type: "step", id: action.id}));
      choice.dataset.action = action.id;
      choice.classList.toggle("is-danger", Boolean(action.fatal || action.id === "risk"));
      choice.disabled = !allowed;
      const danger=Boolean(action.fatal||action.id==="risk");
      ui.choice(choice,!allowed?"locked":danger?"danger":state.visited.includes(action.to)?"visited":"available");
      choice.append(element("span", action.label, "choice-label"));
      if (!allowed) choice.append(element("small","ПОКА ЗАКРЫТО","choice-locked-note"),element("small", explain(action, state), "choice-detail lock-reason"));
      else if(danger)choice.append(element("small","ОПАСНО · РИСК","choice-risk-note"));
      else if(state.visited.includes(action.to))choice.append(element("small","УЖЕ ПОСЕЩАЛИ","choice-visited-note"));
      (allowed ? live : locked).append(choice);
    }
    target.append(live);
    if (locked.childElementCount) {
      const toggle = button("ПОКАЗАТЬ ЗАКРЫТЫЕ РЕШЕНИЯ", "", () => {
        locked.hidden = !locked.hidden;
        toggle.setAttribute("aria-expanded", String(!locked.hidden));
        toggle.textContent = locked.hidden ? "ПОКАЗАТЬ ЗАКРЫТЫЕ РЕШЕНИЯ" : "СКРЫТЬ ЗАКРЫТЫЕ РЕШЕНИЯ";
      });
      toggle.id = "choice-locked-toggle";
      toggle.setAttribute("aria-controls", locked.id);
      toggle.setAttribute("aria-expanded", "false");
      target.append(toggle, locked);
    }
    if (state.node === "F02" && available.size < nodes.F02.actions.length) {
      target.append(element("p", "Другие решения зависят от подтверждённых выводов и принятых обязательств.", "choices-hint"));
    }
  }

  function finaleArchiveStatus(state) {
    const current=storage.read(store,hero);
    const same=current.status==="finished"&&current.slot.attempt===active.slot.attempt&&current.slot.state.ending===state.ending;
    const record=same&&current.slot.records.find(row=>row.attempt===active.slot.attempt&&row.ending===state.ending);
    const recorded=Boolean(record),reward=Boolean(record&&record.reward==="003:"+hero+":"+state.ending);
    const status=current.status==="unavailable"?"unavailable":current.status==="damaged"?"damaged":recorded&&reward?"verified":"unconfirmed";
    return {status,recorded,reward,message:status==="verified"?"Итог и уникальный знак подтверждены в сохранении героя.":status==="damaged"?"Сохранение повреждено. Запись итога и награды не подтверждена.":status==="unavailable"?"Хранилище недоступно. Запись итога и награды не подтверждена.":"Текущая попытка не совпадает с сохранением. Запись итога и награды не подтверждена."};
  }
  function renderFinale(state, target) {
    const panel = element("section", undefined, "finale-panel");
    panel.id = "finalePanel";
    panel.dataset.ending = state.ending;
    panel.setAttribute("aria-label","Итог Дела №003");
    const archiveCheck=finaleArchiveStatus(state);
    panel.append(element("p", "БИРМИНГЕМ · ДЕЛО №003 ЗАКРЫТО", "finale-eyebrow"),
      element("h4", nodes[state.node].title, "finale-title"),
      element("p", "Герой: "+heroes[hero][0], "finale-subtitle"));
    if (freshReward && archiveCheck.status==="verified") {
      const receipt = element("section", undefined, "finale-new-reward");
      receipt.setAttribute("role", "status");
      receipt.append(element("strong", "✦ ПОЛУЧЕНА НОВАЯ УНИКАЛЬНАЯ НАГРАДА", "finale-new-reward-title"),
        element("p", "Этот исход впервые завершён за выбранного героя."));
      panel.append(receipt);
    }
    const metrics = element("div", undefined, "finale-metrics case003-finale-metrics");
    for (const [label, value] of [["Собрано улик", state.evidence.length],
      ["Доказано выводов", state.claims.length]]) {
      const metric = element("div", undefined, "finale-metric");
      metric.append(element("strong", String(value)), element("span", label));
      metrics.append(metric);
    }
    panel.append(metrics);
    const archive=element("section",undefined,"finale-archive");
    archive.id="finaleArchive";ui.finaleArchive(archive,archiveCheck);panel.append(archive);
    if (state.flags.includes("witnessProtected")) {
      panel.append(element("p", "Свидетель находится под защитой.", "case003-witness-status"));
    }
    if (state.claims.length) {
      const proofs = element("div", undefined, "finale-proved-summary");
      proofs.append(element("strong", "ПОДТВЕРЖДЕНО УЛИКАМИ"));
      for (const id of state.claims) proofs.append(element("span", confirmed(id, state)));
      panel.append(proofs);
    }
    const actions = element("div", undefined, "finale-actions case003-finale-actions");
    actions.append(button("К ВЫБОРУ ГЕРОЯ", "", launch),
      link("ОТКРЫТЬ АРХИВ ДОСТИЖЕНИЙ", "case003-link-button", "../../index.html#campaignAchievements"),
      link("ВЕРНУТЬСЯ К КАРТЕ", "case003-link-button", "../../index.html#district-jewellery"));
    actions.append(button("ПРОСМОТРЕТЬ ХОД ДЕЛА","secondary",()=>{section="choices";go("journal")}));
    archive.after(actions);
    const materials=element("details",undefined,"finale-materials");
    materials.append(element("summary","МАТЕРИАЛЫ ДЕЛА · "+state.evidence.length+" УЛИК"));
    const list=element("ul");
    for(const id of state.evidence){
      const row=element("li");row.append(ui.source(button(evidenceTitles[id],"",()=>{section="choices";go("evidence",id)})));list.append(row);
    }
    materials.append(list);panel.append(materials);
    ui.finale(panel,{title:panel.querySelector(".finale-title"),eyebrow:panel.querySelector(".finale-eyebrow"),subtitle:panel.querySelector(".finale-subtitle"),metrics,actions,details:[materials,panel.querySelector(".finale-proved-summary")]});
    target.append(panel);
  }

  function renderScene(gained = []) {
    const state = active.slot.state;
    const node = nodes[state.node];
    const chapter = "ГЛАВА " + node.chapter;
    const place = places[locations[node.id]];
    section = "scene";
    tool = "evidence";
    readerY = null;
    finaleReturn = false;
    claimOpen = null;
    dossierBack = null;
    claimSelections.clear();
    $("chapterLabel").textContent = chapter;
    $("sceneId").textContent = chapterNames.get(node.chapter);
    $("sceneLocation").textContent = place;
    $("intertitleName").textContent = chapter + " · " + chapterNames.get(node.chapter);
    $("chapterIntertitle").hidden = !chapterChanged || Boolean(state.ending);
    $("sceneTitle").textContent = node.title;
    $("heroName").textContent = heroes[hero][0];
    $("heroPortrait").src = "../../assets/heroes/" + hero + ".webp";
    $("portraitLabel").textContent = state.ending ? "ИТОГ РАССЛЕДОВАНИЯ" : "ИСТОРИЯ ГЕРОЯ";
    $("pulseEvidence").textContent = "Улик: " + state.evidence.length;
    $("pulseProof").textContent = "Выводов: " + state.claims.length;
    $("pulseSafe").hidden = !state.flags.includes("witnessProtected");
    for (const id of ["readingSceneMarker", "decisionSceneMarker"]) $(id).textContent = chapter;
    $("toolsSceneMarker").textContent = chapter + " · " + node.id;
    $("readingScenePlace").textContent = $("decisionSceneTitle").textContent = node.title;
    $("readerBridge").textContent = state.ending ? "К ОТЧЁТУ РАССЛЕДОВАНИЯ ↓" : "К ВАРИАНТАМ ВЫБОРА ↓";
    $("caseUnlockToast").hidden = !freshReward;
    showArtwork(node);
    renderProse(state);
    renderFinds(state, gained);
    renderChoices(state);
    renderTools();
    updateNavigation();
    $("storyPanel").focus({preventScroll: true});
    ($("chapterIntertitle").hidden ? $("storyPanel") : $("chapterIntertitle"))
      .scrollIntoView({block: "start", behavior: "instant"});
    updateReadingProgress();
  }

  function commit(operation) {
    const previous = active.slot.state;
    let result;
    try {
      result = storage.advance(store, hero, active.raw, operation);
    } catch {
      message("saveError", "Решение не сохранено. Вернитесь к выбору героя и откройте актуальную попытку.");
      focusAt($("saveError"));
      return null;
    }
    if (!result.changed) return false;
    active = result;
    message("saveError");
    const state = result.slot.state;
    if (operation.type === "step") {
      freshReward = result.earned;
      chapterChanged = nodes[previous.node].chapter !== nodes[state.node].chapter;
      renderScene(state.evidence.filter(id => !previous.evidence.includes(id)));
    } else {
      $("pulseProof").textContent = "Выводов: " + state.claims.length;
      renderChoices(state);
    }
    return true;
  }

  function evidenceMedia(id) {
    return window.BirminghamDetectiveEvidence.create("003", id, {base:"../../",
      fallback:row=>window.BirminghamCase002EvidenceArt.createKind(row.kind)});
  }
  function evidenceCards(state, target) {
    if (!state.evidence.length) {
      target.append(element("p", "Пока нет найденных улик.", "empty"));
      return;
    }
    target.append(ui.count(element("p", undefined, "deduction-map-summary"), state.evidence.length));
    const list = element("ul", undefined, "evidence-gallery");
    for (const id of state.evidence) {
      const card = element("li", undefined, "evidence-card");
      card.dataset.clue = id;
      card.tabIndex = -1;
      const thumb = evidenceMedia(id);
      thumb.classList.add("evidence-symbol");
      const words = element("div", undefined, "evidence-description");
      words.append(element("strong", evidenceTitles[id]), element("span", clueFacts[id], "evidence-custody"));
      const source = state.visited.find(node => nodes[node]?.grants.includes(id));
      if (source) words.append(element("small", "Получено: " + nodes[source].title, "evidence-origin"));
      if (thumb.dataset.artStatus !== "approved") words.append(element("small", "Условное изображение", "evidence-origin"));
      else if (window.BirminghamDetectiveEvidence.get("003", id).origin === "reviewed-scene-detail") words.append(element("small", "Деталь сцены получения", "evidence-origin"));
      const open = button(ui.copy.board, "evidence-to-board", () => {
        const relevant = contract.claims.filter(c => !state.claims.includes(c.id) &&
          c.alternatives.some(group => group.includes(id)));
        const first = relevant.length === 1 ? relevant[0] : null;
        dossierBack = {section: "evidence", id};
        if (!state.ending) {
          for (const claim of relevant) claimSelections.set(claim.id, new Set([id]));
          claimOpen = first?.id || null;
        }
        go("deductions", first?.id);
      });
      open.setAttribute("aria-label", "Сопоставить улику: " + evidenceTitles[id]);
      ui.card(card, thumb, words, open);
      list.append(card);
    }
    target.append(list);
  }

  function deductionCards(state, target) {
    const list = element("div", undefined, "deduction-gallery");
    for (const {id, alternatives} of contract.claims) {
      const proven = state.claims.includes(id);
      if (!proven && !alternatives.some(group => group.some(clue => state.evidence.includes(clue)))) continue;
      const card = element("section", undefined, "deduction-card");
      card.classList.toggle("is-proven", proven);
      card.dataset.claimCard = id;
      card.tabIndex = -1;
      ui.conclusion(card,{kind:proven?"confirmed":"open",title:claims[id][0],message:proven?confirmed(id,state):null});
      card.querySelector(".detective-ui-result-label").classList.add("deduction-status");
      card.querySelector(".detective-ui-result-text")?.classList.add("deduction-explanation");
      if (proven) {
        const proof = state.history.find(action => action.type === "prove" && action.id === id);
        if (proof) {
          const sources = element("div", undefined, "deduction-sources");
          for (const clue of proof.evidence.filter(clue => state.evidence.includes(clue))) {
            sources.append(ui.source(button(evidenceTitles[clue], "deduction-source", () => {
              dossierBack = {section: "deductions", id};
              go("evidence", clue);
            })));
          }
          card.append(sources);
        }
      }
      if (!proven && !state.ending) {
        const expanded = claimOpen === id;
        const toggle = button(expanded ? "СКРЫТЬ УЛИКИ" : "СОПОСТАВИТЬ УЛИКИ", "deduction-source", () => {
          claimOpen = expanded ? null : id;
          renderTools();
          $("toolContent").querySelector('[data-claim="' + id + '"]')?.focus({preventScroll: true});
        });
        toggle.dataset.claim = id;
        toggle.setAttribute("aria-expanded", String(expanded));
        card.append(toggle);
        if (expanded) card.append(deductionForm(state, id));
      }
      list.append(card);
    }
    if (!list.childElementCount) target.append(element("p", "Пока нет зацепок для сопоставления. Продолжайте расследование.", "empty"));
    else target.append(list);
  }

  function deductionForm(state, id) {
    const box = element("div", undefined, "case003-pair-builder");
    const hint = ui.hint(element("details", undefined, "case003-hint"));
    hint.append(element("summary", "Подсказка"), element("p", claims[id][1]));
    box.append(hint);
    if (!claimSelections.has(id)) claimSelections.set(id, new Set());
    const selected = claimSelections.get(id);
    const required = [...new Set(contract.claims.find(claim => claim.id === id).alternatives.map(group => group.length))];
    const count = element("p", undefined, "pair-instruction");
    const slots = element("div", undefined, "case003-connection-slots");
    slots.setAttribute("aria-live", "polite");
    function selectionSummary() {
      count.textContent = "Выберите " + required.join(" или ") + " улики · выбрано: " + selected.size;
      ui.slots(slots, Math.max(...required), [...selected].map(clue => evidenceTitles[clue]));
    }
    selectionSummary();
    box.append(count, slots);
    const choices = element("div", undefined, "pair-items");
    for (const clue of state.evidence) {
      const copy = element("span", undefined, "pair-item-copy");
      const marker = element("span", "ВЫБРАНО", "pair-item-state");
      marker.hidden = !selected.has(clue);
      copy.append(element("strong", evidenceTitles[clue]), marker);
      const pick = button(undefined, "pair-item", () => {
        if (selected.has(clue)) selected.delete(clue);
        else if (selected.size < Math.max(...required)) selected.add(clue);
        else {
          ui.feedback(feedback,{kind:"hint",title:"Все места заполнены",message:"Снимите одну из выбранных улик."});
          return;
        }
        feedback.hidden = true;
        selectionSummary();
        pick.setAttribute("aria-pressed", String(selected.has(clue)));
        marker.hidden = !selected.has(clue);
        check.disabled = !selected.size;
      });
      pick.dataset.evidence = clue;
      const thumb = evidenceMedia(clue);
      thumb.classList.add("evidence-symbol");
      ui.tile(pick, thumb, copy);
      pick.setAttribute("aria-pressed", String(selected.has(clue)));
      choices.append(pick);
    }
    const feedback = ui.mark(element("div", undefined, "pair-result"), "feedback");
    feedback.setAttribute("role", "status");
    feedback.hidden = true;
    const check = button("ПРОВЕРИТЬ ВЫВОД", "case003-prove", () => {
      const accepted = commit({type: "prove", id, evidence: [...selected]});
      if (accepted) {
        claimOpen = null;
        claimSelections.delete(id);
        renderTools();
        const proved = $("toolContent").querySelector('[data-claim-card="' + id + '"]');
        focusAt(proved || $("toolContent"));
      } else if (accepted === false) {
        ui.feedback(feedback,{kind:selected.size<Math.min(...required)?"partial":"unrelated",
          title:selected.size<Math.min(...required)?"Нужно больше источников":"Попробуйте другую связку",
          message:"Эти улики пока не образуют нужную цепочку. Ошибка не меняет расследование.",sources:[...selected].map(clue=>evidenceTitles[clue])});
        feedback.focus({preventScroll:true});feedback.scrollIntoView({block:"nearest",behavior:"instant"});
      }
    });
    ui.check(check);
    check.disabled = !selected.size;
    check.dataset.prove = id;
    box.append(choices, check, feedback);
    return box;
  }

  function renderTools() {
    const state = active.slot.state;
    const target = $("toolContent");
    target.replaceChildren();
    $("toolsSectionLabel").textContent = labels[tool];
    ui.header($("caseTools"), $("caseTools").querySelector(".scene-tools-context"), $("caseTools").querySelector(".tool-tabs"), $("toolsReturn"));
    if (dossierBack && dossierBack.section !== tool && ["evidence", "deductions"].includes(tool)) {
      target.append(ui.mark(button(dossierBack.section === "evidence" ? "← К УЛИКЕ" : dossierBack.section === "journal" ? "← К ЗАПИСИ" : "← К ВЫВОДУ", "reader-return", () => {
        const back = dossierBack;
        dossierBack = null;
        go(back.section, back.id);
      }), "cross-return"));
    }
    if (tool === "evidence") evidenceCards(state, target);
    if (tool === "deductions") deductionCards(state, target);
    if (tool === "witnesses") {
      const discovered = discoveredPeople(state);
      target.append(element("h3", "Участники расследования"));
      for (const [id, source] of discovered) {
        const card = portraitCard(id, false);card.dataset.person=id;card.tabIndex=-1;
        card.querySelector(".person-copy").append(element("small", "Известен по сцене: " + source, "evidence-origin"));
        target.append(card);
      }
      if (!discovered.size) target.append(element("p", "Здесь появятся знакомые по расследованию.", "empty"));
    }
    if (tool === "journal") journalCards(state, target);
  }

  // Reconstruct only accepted events from an already replay-validated slot.
  // Never infer events from the full graph or persist a second history.
  function replayEntries(state) {
    let cursor = engine.create(state.hero);
    const entries = [{kind: "scene", state: cursor, gained: cursor.evidence.slice()}];
    for (const operation of state.history) {
      const before = cursor;
      if (operation.type === "step") {
        const action = nodes[cursor.node].actions.find(a => a.id === operation.id);
        cursor = engine.step(cursor, operation.id);
        entries.push({kind: "scene", state: cursor, action: action?.label,
          gained: cursor.evidence.filter(id => !before.evidence.includes(id))});
      } else {
        cursor = engine.prove(cursor, operation.id, operation.evidence).state;
        entries.push({kind: "proof", state: cursor, id: operation.id, gained: operation.evidence});
      }
    }
    return entries;
  }

  function discoveredPeople(state) {
      const discovered = new Map();
      for (const entry of replayEntries(state)) {
        if (entry.kind !== "scene") continue;
        for (const line of narrative.sceneText(entry.state)) {
          const person = speaker(line)?.id;
          if (person && !discovered.has(person)) discovered.set(person, nodes[entry.state.node].title);
        }
      }
    return discovered;
  }

  function journalCards(state, target) {
    const people = discoveredPeople(state);
    ui.journalSummary(target,{caseId:"003",scene:nodes[state.node].title,
      description:"Только совершённые действия и подтверждённые выводы. Новые записи первыми.",
      metrics:[[state.evidence.length,"Улик в деле"],[state.claims.length,"Доказанных выводов"],[people.size,"Известных людей"]],
      actions:[["evidence","К УЛИКАМ"],["deductions","К ВЫВОДАМ"],["witnesses","К ЛЮДЯМ"],["choices",state.ending?"К ИТОГУ":"К ТЕКУЩЕМУ ВЫБОРУ"]]
        .map(([where,title])=>[where,title,()=>go(where)]),
      note:"Записи доступны для справки. События нельзя повторить из журнала."});
    const list = element("ol", undefined, "case-journal");
    const entries = replayEntries(state);
    for (let i = entries.length - 1; i >= 0; i--) {
      const entry = entries[i], key = String(i);
      const card = element("li", undefined, "journal-event");
      card.dataset.journalEntry = key;card.tabIndex = -1;
      const title = entry.kind === "proof" ? claims[entry.id][0] : nodes[entry.state.node].title;
      ui.journalEntry(card,{label:"ЗАПИСЬ "+String(i+1).padStart(2,"0"),title,latest:i===entries.length-1});
      if (entry.kind === "proof") card.append(element("p", confirmed(entry.id, entry.state), "journal-event-note"));
      else {
        if (entry.action) card.append(element("p", entry.action, "journal-event-note"));
        card.append(element("small", "Глава " + nodes[entry.state.node].chapter, "evidence-origin"));
      }
      for (const id of entry.gained.filter(id => state.evidence.includes(id))) {
        card.append(ui.source(button(evidenceTitles[id], "journal-source", () => {
          dossierBack = {section: "journal", id: key};go("evidence", id);
        })));
      }
      if (entry.kind === "proof") card.append(ui.source(button("К ВЫВОДУ", "journal-source", () => {
        dossierBack = {section: "journal", id: key};go("deductions", entry.id);
      })));
      list.append(card);
    }
    target.append(list);
  }

  function updateReadingProgress() {
    if ($("game").hidden) return;
    const rect = $("sceneText").getBoundingClientRect();
    const reading = rect.top < innerHeight * 0.65 && rect.bottom > 0;
    $("quickNav").dataset.reading = String(reading);
    $("readingProgress").hidden = !reading;
    if (reading) {
      const value = Math.min(1, Math.max(0, (innerHeight * 0.65 - rect.top) / rect.height));
      $("readingProgressFill").style.transform = "scaleX(" + value + ")";
    }
  }

  $("briefContinue").disabled = false;
  $("briefContinue").addEventListener("click", launch);
  $("backToBriefing").addEventListener("click", () => {
    show("briefing");
    top($("caseBriefing"));
  });
  $("heroGallery").addEventListener("click", event => {
    const card = event.target.closest("[data-hero]");
    if (!card) return;
    hero = card.dataset.hero;
    message("launchError");
    renderHeroes();
  });
  $("resume").addEventListener("click", () => {
    const slot = storage.read(store, hero);
    if (!slot.slot) {
      renderHeroes();
      return;
    }
    load(slot);
    if (slot.status === "finished") go("choices");
  });
  $("begin").addEventListener("click", () => {
    const slot = storage.read(store, hero);
    if (slot.status === "unavailable") return;
    if (slot.status !== "empty" && !confirm(slot.status === "damaged"
      ? "Сохранить повреждённую запись в резерве и начать заново?"
      : "Начать новую попытку? Текущая заменится, полученные награды останутся.")) return;
    let saved;
    try {
      const start = slot.status === "damaged" ? storage.replaceDamaged : storage.begin;
      saved = start(store, hero, slot.raw, attemptId());
    } catch {
      message("launchError", "Не удалось начать. Проверьте доступ к хранилищу и откройте актуальное сохранение.");
      renderHeroes();
      return;
    }
    load(saved, true);
  });

  $("artRetry").addEventListener("click", () => showArtwork(nodes[active.slot.state.node]));
  window.addEventListener("storage",event=>{
    if(!active?.slot.state.ending||event.key!==null&&event.key!==storage.key(hero))return;
    const archive=$("finaleArchive");if(!archive)return;
    const status=finaleArchiveStatus(active.slot.state);ui.finaleArchive(archive,status);
    if(status.status!=="verified"){
      $("finalePanel")?.querySelector(".finale-new-reward")?.remove();
      $("caseUnlockToast").hidden=true;
    }
  });
  $("readScene").addEventListener("click", () => focusAt($("sceneCast").hidden ? $("sceneText") : $("sceneCast")));
  $("readerBridge").addEventListener("click", () => go("choices"));
  $("readerReturn").addEventListener("click", () => go("scene"));
  $("toolsReturn").addEventListener("click", () => go(finaleReturn?"choices":"scene"));
  $("noticeDismiss").addEventListener("click", () => { $("notice").hidden = true; });
  $("rewardOpen").addEventListener("click", () => {
    $("caseUnlockToast").hidden = true;
    go("choices");
  });
  $("rewardDismiss").addEventListener("click", () => { $("caseUnlockToast").hidden = true; });
  $("backToLaunch").addEventListener("click", launch);
  for (const item of shortcuts) item.addEventListener("click", () => go(item.dataset.go));
  for (const item of tabs) item.addEventListener("click", () => go(item.dataset.tab));
  let readingFrame = 0;
  function queueReadingProgress() {
    if (readingFrame) return;
    readingFrame = requestAnimationFrame(() => {
      readingFrame = 0;
      updateReadingProgress();
    });
  }
  window.addEventListener("scroll", queueReadingProgress, {passive: true});
  window.addEventListener("resize", queueReadingProgress);
  window.addEventListener("pageshow", syncSave);
  window.addEventListener("storage", event => {
    if (event.key === null || event.key.startsWith(engine.SAVE_PREFIX)) syncSave();
  });

  function syncSave() {
    if (active && storage.read(store, hero).raw !== active.raw) {
      launch();
      message("launchError", "Сохранение изменилось в другой вкладке. Откройте актуальную попытку.");
    } else if (!$("launch").hidden) renderHeroes();
  }

  window.BirminghamCase002TelegramSafeArea?.bind(window);
  if (requested.get("report") === "1") {
    const slot = storage.read(store, hero);
    if (slot.status === "finished") {
      load(slot);
      go("choices");
    } else launch();
  } else if (requested.has("hero")) launch();
  else {
    const saves = campaign.snapshot(store).saves;
    const latest = status => saves.filter(save => save.status === status)
      .sort((a, b) => b.started - a.started)[0];
    const preferred = latest("active") || latest("finished") || latest("damaged");
    if (preferred) {
      hero = preferred.hero;
      launch();
    }
  }
})();
