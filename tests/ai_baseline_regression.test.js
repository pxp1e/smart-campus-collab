// Regression tests proposed by AI in Task #04 (no skill), copied as given
const test = require("node:test");
const assert = require("node:assert/strict");
const { NOW, room, bookings } = require("../src/data");
const impl = process.env.IMPL === "buggy" ? "../src/availability.buggy" : "../src/availability";
const { checkAvailability, overlaps } = require(impl);
const fresh = () => structuredClone(bookings);
const req = (s, e) => ({ start: `2026-10-27T${s}:00`, end: `2026-10-27T${e}:00` });
const check = (s, e, r = room, b = fresh()) => checkAvailability(r, b, req(s, e), NOW);

test("R01 overlaps: touching endpoints are not overlaps", () => {
  const t = (h, m = 0) => new Date(2026, 9, 27, h, m);
  assert.equal(overlaps(t(13), t(14), t(12), t(13)), false);
  assert.equal(overlaps(t(14), t(15), t(15), t(16)), false);
  assert.equal(overlaps(t(12, 59), t(14), t(12), t(13)), true);
});
test("R02 AC4 one minute into a booking is still rejected", () => {
  assert.equal(check("12:59", "14:00").available, false);
  assert.equal(check("14:00", "15:01").available, false);
});
test("R03 AC2 exactly 120 min in a free slot is accepted", () => {
  assert.equal(check("16:00", "18:00").available, true);
  assert.equal(check("16:00", "18:01").available, false);
});
test("R04 AC5 bookings order is preserved after check", () => {
  const b = fresh();
  const idsBefore = b.map(x => x.id);
  checkAvailability(room, b, req("16:30", "17:00"), NOW);
  assert.deepEqual(b.map(x => x.id), idsBefore);
});
