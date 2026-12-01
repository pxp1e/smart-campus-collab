// Practice #11 - tests for the optional "Explain availability" feature. Run: npm test
const test = require("node:test");
const assert = require("node:assert/strict");
const { NOW, room, bookings } = require("../src/data");
const { checkAvailability } = require("../src/availability");
const X = require("../src/explain");

const fresh = () => structuredClone(bookings);
const req = (s, e, day = "2026-10-27") => ({ start: `${day}T${s}:00`, end: `${day}T${e}:00` });
const decide = (r, rm = room) => checkAvailability(rm, fresh(), r, NOW);
const explain = (dec, r, mode = "ok", opts = {}) =>
  X.explainAvailability(dec, r, room, X.createMockAdapter(mode, 5), { timeoutMs: 200, ...opts });

test("X01 available slot -> model text says available, decision unchanged", async () => {
  const r = req("13:00", "14:00"); const dec = decide(r); const before = JSON.stringify(dec);
  const out = await explain(dec, r);
  assert.equal(dec.code, "AVAILABLE");
  assert.equal(out.source, "model");
  assert.match(out.text, /is available/);
  assert.doesNotMatch(out.text, /unavailable|not available/i);
  assert.equal(JSON.stringify(dec), before);
});

test("X02 overlap -> names conflicting booking B1 and its time", async () => {
  const r = req("12:30", "13:30"); const dec = decide(r); const out = await explain(dec, r);
  assert.equal(dec.code, "OVERLAP");
  assert.equal(out.source, "model");
  assert.match(out.text, /B1 \(12:00-13:00\)/);
});

test("X03 blocked room -> explanation says blocked", async () => {
  const r = req("11:00", "11:30"); const dec = decide(r, { ...room, blocked: true }); const out = await explain(dec, r);
  assert.equal(dec.code, "BLOCKED");
  assert.match(out.text, /blocked/);
});

test("X04 invalid time -> INVALID_TIME, explanation says not valid", async () => {
  const r = { start: "abc", end: "xyz" }; const dec = decide(r); const out = await explain(dec, r);
  assert.equal(dec.code, "INVALID_TIME");
  assert.equal(dec.available, false);
  assert.match(out.text, /not valid/);
});

test("X05 past time -> PAST, explanation says in the past", async () => {
  const r = req("08:00", "08:30"); const dec = decide(r); const out = await explain(dec, r);
  assert.equal(dec.code, "PAST");
  assert.match(out.text, /in the past/);
});

test("X06 empty input -> no valid decision, adapter is never called", async () => {
  let called = false;
  const spy = async () => { called = true; return "x"; };
  const out = await X.explainAvailability(null, {}, room, spy);
  assert.equal(out.source, "fallback");
  assert.equal(called, false);
});

test("X07 very long input -> INVALID_TIME and context strings are cut to 40 chars", async () => {
  const long = "2026-10-27T13:00:00" + "A".repeat(10000);
  const r = { start: long, end: long }; const dec = decide(r);
  let seen;
  const spy = async (p, ctx) => { seen = ctx; return "The date or time you entered is not valid, so the request is unavailable."; };
  const out = await X.explainAvailability(dec, r, room, spy);
  assert.equal(dec.code, "INVALID_TIME");
  assert.ok(JSON.stringify(seen).length < 400);
  assert.ok(out.text.length <= X.MAX_TEXT);
});

test("X08 timeout -> fallback text, decision unchanged", async () => {
  const r = req("13:00", "14:00"); const dec = decide(r); const before = JSON.stringify(dec);
  const t0 = Date.now();
  const out = await explain(dec, r, "timeout", { timeoutMs: 100 });
  assert.equal(out.source, "fallback");
  assert.equal(out.error, "timeout");
  assert.ok(Date.now() - t0 < 1000, "must not wait for the slow model");
  assert.equal(JSON.stringify(dec), before);
});

test("X09 simulated API failure -> fallback with deterministic reason", async () => {
  const r = req("12:30", "13:30"); const dec = decide(r); const out = await explain(dec, r, "fail");
  assert.equal(out.source, "fallback");
  assert.match(out.text, /Explanation service unavailable\. .*Overlaps booking B1/);
});

test("X10 contradicting model output is rejected", async () => {
  for (const [s, e] of [["13:00", "14:00"], ["12:30", "13:30"]]) {
    const r = req(s, e); const dec = decide(r); const out = await explain(dec, r, "contradict");
    assert.equal(out.source, "fallback");
    assert.equal(out.error, "contradicts decision");
  }
});

test("X11 empty and too long model output are rejected", async () => {
  const r = req("13:00", "14:00"); const dec = decide(r);
  assert.equal((await explain(dec, r, "empty")).error, "empty output");
  assert.equal((await explain(dec, r, "long")).error, "output too long");
});

test("X12 context holds only whitelisted facts (no bookings list, no personal data)", () => {
  const r = req("12:30", "13:30"); const dec = decide(r);
  const ctx = X.buildContext(dec, r, room, 120);
  assert.deepEqual(Object.keys(ctx).sort(), ["code", "conflictEnd", "conflictStart", "conflictingBookingId",
    "date", "decision", "end", "maxDurationMin", "roomName", "start"]);
});

test("X13 (review F4) negative phrasings are rejected for an AVAILABLE decision", () => {
  const ctx = { roomName: "Room 301", date: "2026-10-27", start: "13:00", end: "14:00",
    decision: "AVAILABLE", code: "AVAILABLE", maxDurationMin: 120 };
  for (const t of ["Room 301 isn't available right now.", "Sorry, Room 301 is not free at this time.",
                   "Room 301 is no longer available."])
    assert.equal(X.validateOutput(t, ctx), "contradicts decision", t);
  // a correct explanation must still be accepted
  assert.equal(X.validateOutput("Room 301 is available because no existing booking overlaps this time.", ctx), null);
});
