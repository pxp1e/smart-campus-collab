const test = require("node:test");
const assert = require("node:assert/strict");
const { NOW, room, bookings } = require("../src/data");
const { checkAvailability } = require("../src/availability");

const fresh = () => structuredClone(bookings);
const at = (hm) => `2026-10-27T${hm}:00`;
const check = (s, e, r = room, b = fresh()) => checkAvailability(r, b, { start: at(s), end: at(e) }, NOW);

test("D01 duration 0 minutes is rejected as start not before end", () => {
  const r = check("16:00", "16:00");
  assert.equal(r.available, false);
  assert.equal(r.code, "START_NOT_BEFORE_END");
});
test("D02 duration 120 minutes is available", () => {
  const r = check("16:00", "18:00");
  assert.equal(r.available, true);
  assert.equal(r.code, "AVAILABLE");
});
test("D03 duration 121 minutes: TOO_LONG with requested minutes and latest end time", () => {
  const r = check("16:00", "18:01");
  assert.equal(r.available, false);
  assert.equal(r.code, "TOO_LONG");
  assert.equal(r.reason, "Requested 121 minutes, but the maximum is 120 minutes. Choose an end time no later than 18:00");
});
test("D04 overlap is still unavailable", () => {
  assert.equal(check("12:30", "13:30").code, "OVERLAP");
});
test("D05 blocked room is still unavailable", () => {
  assert.equal(check("11:00", "11:30", { ...room, blocked: true }).code, "BLOCKED");
});
test("D06 adjacent intervals are still available", () => {
  assert.equal(check("13:00", "14:00").available, true);
  assert.equal(check("14:00", "15:00").available, true);
});
test("D07 existing bookings stay unchanged after every check", () => {
  const b = fresh();
  const before = JSON.stringify(b);
  for (const [s, e] of [["16:00", "16:00"], ["16:00", "18:00"], ["16:00", "18:01"], ["12:30", "13:30"]]) check(s, e, room, b);
  assert.equal(JSON.stringify(b), before);
});
test("D08 overrun of a few seconds is still reported as 121 minutes", () => {
  const r = checkAvailability(room, fresh(), { start: at("16:00"), end: "2026-10-27T18:00:20" }, NOW);
  assert.equal(r.code, "TOO_LONG");
  assert.match(r.reason, /^Requested 121 minutes/);
});
test("D09 fallback explanation for TOO_LONG has no double period", async () => {
  const X = require("../src/explain");
  const req = { start: at("16:00"), end: at("18:01") };
  const dec = checkAvailability(room, fresh(), req, NOW);
  const out = await X.explainAvailability(dec, req, room, X.createMockAdapter("fail"));
  assert.ok(!JSON.stringify(out).includes(".."), JSON.stringify(out));
});
