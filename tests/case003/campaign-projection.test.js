"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../../src/case003/engine-v1");
const storage = require("../../src/case003/storage-v1");
const {snapshot} = require("../../src/case003/campaign-v1");

test("campaign reads existing slots, retains repeated attempts and counts unique rewards separately", () => {
  const values = new Map();
  const writer = {getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value)};
  const steps = "continue summarize investigate finish continue continue continue summary continue finish continue finish continue report"
    .split(" ");
  let expected = null;
  for (const id of ["k1-first", "k2-repeat"]) {
    let save = storage.begin(writer, "jack", expected, id);
    for (const action of steps) save = storage.advance(writer, "jack", save.raw, {type: "step", id: action});
    expected = save.raw;
  }
  storage.begin(writer, "finn", null, "k3-active");
  values.set(storage.key("eleanor"), "{broken");
  // A structurally valid but forged current state must not contribute rewards.
  const forged = engine.create("victor");
  forged.ending = "Z06";
  values.set(storage.key("victor"), JSON.stringify({schema: 1, attempt: "fake", state: forged,
    records: [{attempt: "fake", ending: "Z06", reward: "003:victor:Z06"}]}));
  const before = [...values];
  const readonly = {getItem: writer.getItem, setItem() { throw Error("Archive must be read only"); }};
  const archive = snapshot(readonly);
  assert.deepEqual(archive.saves.map(row => row.status), ["finished", "active", "damaged", "damaged", "empty"]);
  assert.deepEqual(archive.records.map(row => [row.attempt, row.current]), [["k1-first", false], ["k2-repeat", true]]);
  assert.deepEqual(archive.rewards.map(row => row.reward), ["003:jack:Z06"]);
  assert.equal(archive.capacity, 35);
  assert.deepEqual([...values], before);
  const blocked = snapshot({getItem() { throw Error("unavailable"); }});
  assert.equal(blocked.records.length, 0);
  assert.ok(blocked.saves.every(save => save.status === "unavailable"));
});
