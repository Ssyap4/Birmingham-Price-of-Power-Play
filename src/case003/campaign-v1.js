"use strict";

const {contract, nodes} = require("./graph-v1");
const slots = require("./storage-v1");
const {heroes} = require("./presentation-v1");
const capacity = contract.heroes.length * contract.endings.length;

function snapshot(store) {
  const saves = contract.heroes.map(hero => {
    const {status, slot} = slots.read(store, hero);
    return {hero, status, started: Number.parseInt(slot?.attempt.split("-")[0], 36) || 0,
      records: slot?.records || [],
      currentAttempt: slot?.state.ending ? slot.attempt : null};
  });
  const records = saves.flatMap(save => save.records.map(record => ({
    ...record, hero: save.hero, name: heroes[save.hero][0],
    title: nodes[record.ending].title,
    current: record.attempt === save.currentAttempt
  })));
  const rewards = [...new Map(records.map(record => [record.reward, record])).values()];
  return {saves, records, rewards, capacity};
}
module.exports = {snapshot};
