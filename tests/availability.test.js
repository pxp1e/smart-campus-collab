// Lesson #07 test suite. Run: npm test   (IMPL=buggy to test the buggy copy)
const test = require("node:test");
const assert = require("node:assert/strict");
const { NOW, room, bookings } = require("../src/data");
const impl = process.env.IMPL === "buggy" ? "../src/availability.buggy" : "../src/availability";
const { checkAvailability } = require(impl);

const fresh = () => structuredClone(bookings);
const req = (s, e) => ({ start: `2026-10-27T${s}:00`, end: `2026-10-27T${e}:00` });
const check = (s, e, r = room, b = fresh()) => checkAvailability(r, b, req(s, e), NOW);

test("T01 AC1 rejects start == end", () => {
  assert.equal(check("11:00", "11:00").available, false);
});
test("T02 AC1 rejects start > end", () => {
  assert.equal(check("11:30", "11:00").available, false);
});
test("T03 AC1 rejects request in the past", () => {
  assert.equal(check("08:00", "08:30").available, false);
});
test("T04 AC2 accepts exactly 120 minutes", () => {
  assert.equal(check("16:00", "18:00").available, true);
});
test("T05 AC2 rejects 121 minutes", () => {
  assert.equal(checkAvailability(room, fresh(),
    { start: "2026-10-27T16:00:00", end: "2026-10-27T18:01:00" }, NOW).available, false);
});
test("T06 AC3 rejects blocked room", () => {
  assert.equal(check("11:00", "11:30", { ...room, blocked: true }).available, false);
});
test("T07 AC4 rejects real overlap", () => {
  assert.equal(check("12:30", "13:30").available, false);
});
test("T08 AC4 allows booking that starts when another ends (13:00)", () => {
  assert.equal(check("13:00", "14:00").available, true);
});
test("T09 AC4 allows booking that ends when another starts (15:00)", () => {
  assert.equal(check("14:00", "15:00").available, true);
});
test("T10 AC5 does not modify the bookings array", () => {
  const b = fresh();
  const before = JSON.stringify(b);
  checkAvailability(room, b, req("11:00", "11:30"), NOW);
  assert.equal(JSON.stringify(b), before);
});
test("T11 AC5 returns a Boolean decision", () => {
  assert.equal(typeof check("11:00", "11:30").available, "boolean");
});
test("T12 AC1 rejects invalid or missing date/time strings (risk R1)", () => {
  for (const [s, e] of [["abc", "xyz"], ["2026-10-27T13:00:00", ""], ["2026-10-27T12:30:00", "garbage"]]) {
    const r = checkAvailability(room, fresh(), { start: s, end: e }, NOW);
    assert.equal(r.available, false, `${s} -> ${e} must be rejected`);
  }
});
