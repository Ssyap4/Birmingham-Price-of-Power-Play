/* Read-only campaign surfaces for the independent Case 003 slots. */
(() => {
  "use strict";
  const api = window.BirminghamCase003;
  if (!api) return;
  const {campaign, presentation: {heroes}} = api;
  const store = {getItem: key => localStorage.getItem(key)};
  const title = "Дело №003 · Цена чужого золота";
  const ids = {campaignAchievements: "campaignThirdCaseAchievements",
    campaignHistory: "campaignThirdCaseHistory"};

  function make(tag, text, className) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function caseLink(text, hero, report) {
    const link = make("a", text, "campaign-003-link");
    const params = new URLSearchParams({hero});
    if (report) params.set("report", "1");
    link.href = "preview/case003/index.html?" + params;
    return link;
  }

  function renderDossiers(box, archive) {
    const cards = [...box.querySelectorAll(".campaign-grid .campaign-card-body")];
    archive.saves.forEach(({hero, status}, index) => {
      const body = cards[index];
      if (!body) return;
      const label = make("h4", title, "campaign-002-card-title");
      label.dataset.caseId = "003";
      const endings = archive.rewards.filter(record => record.hero === hero);
      const note = {active: "Расследование в работе.", finished: "Доступен итог расследования.",
        damaged: "Сохранение требует проверки.", unavailable: "Сохранение недоступно."};
      body.append(label, make("p", endings.length + " / 7 уникальных исходов", "campaign-002-count"));
      if (note[status]) body.append(make("p", note[status], "campaign-002-progress"));
      if (endings.length) {
        const tags = make("div", "", "campaign-tags campaign-002-tags");
        for (const record of endings) tags.append(make("span", "✦ " + record.title, "earned"));
        body.append(tags);
      }
    });
  }

  function renderRewards(box, archive) {
    const group = make("details", "", "campaign-002-fold campaign-002-section");
    group.id = ids.campaignAchievements;
    group.dataset.caseId = "003";
    group.dataset.archiveFold = group.id;
    group.append(make("summary", "ДЕЛО №003 · ЗНАКИ " + archive.rewards.length + " / " + archive.capacity,
      "campaign-002-fold-summary"));
    const body = make("div", "", "campaign-002-fold-body");
    body.append(make("h3", title, "campaign-group-title"));
    if (!archive.rewards.length) {
      body.append(make("p", "Знаки открываются за уникальные исходы каждого героя.", "campaign-intro"));
    }
    const grid = make("div", "", "campaign-reward-grid");
    for (const reward of archive.rewards) {
      const card = make("article", "", "campaign-reward-card earned");
      card.dataset.reward = reward.reward;
      card.append(make("div", "✦", "reward-icon"), make("strong", reward.title),
        make("small", reward.name));
      if (archive.records.some(row => row.reward === reward.reward && row.current)) {
        card.append(caseLink("К ОТЧЁТУ →", reward.hero, true));
      }
      grid.append(card);
    }
    body.append(grid);
    group.append(body);
    box.append(group);
    return body;
  }

  function renderHistory(box, archive) {
    const group = make("section", "", "campaign-002-section campaign-002-history");
    group.id = ids.campaignHistory;
    group.dataset.caseId = "003";
    group.append(make("h3", title, "campaign-group-title"));
    if (!archive.records.length) {
      group.append(make("p", "Завершённых прохождений пока нет.", "campaign-intro"));
    }
    const entries = make("div", "", "campaign-history-list");
    for (const hero of Object.keys(heroes)) {
      const seen = new Set();
      const records = archive.records.filter(record => record.hero === hero).map(record => {
        const repeat = seen.has(record.reward);
        seen.add(record.reward);
        return {...record, repeat};
      });
      for (const record of records.reverse()) {
        const detail = make("details", "", "campaign-attempt");
        detail.dataset.archiveFold = "003:attempt:" + hero + ":" + record.attempt;
        const summary = make("summary", "", "campaign-attempt-summary");
        summary.append(make("strong", record.name), make("span", record.title));
        const body = make("div", "", "campaign-attempt-detail");
        body.append(make("p", record.repeat ? "Повторный исход" : "Получен уникальный знак дела"));
        if (record.current) body.append(caseLink("К ОТЧЁТУ →", hero, true));
        detail.append(summary, body);
        entries.append(detail);
      }
    }
    group.append(entries);
    box.append(group);
    return group;
  }

  document.addEventListener("birmingham:campaign-render", ({detail}) => {
    const {id, box} = detail;
    if (id !== "campaignDossiers" && !Object.hasOwn(ids, id)) return;
    const archive = campaign.snapshot(store);
    if (id === "campaignDossiers") {
      renderDossiers(box, archive);
      return;
    }
    const body = id === "campaignAchievements" ? renderRewards(box, archive) : renderHistory(box, archive);
    if (archive.saves.some(save => ["damaged", "unavailable"].includes(save.status))) {
      body.append(make("p", "Часть сохранений Дела №003 требует проверки или недоступна.", "campaign-002-alert"));
    }
  });
})();
