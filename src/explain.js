// Optional "Explain availability" feature (Smart Campus, Practice #11).
// The deterministic decision from checkAvailability() is authoritative; this module only explains it.

const CODES = ["AVAILABLE", "INVALID_TIME", "START_NOT_BEFORE_END", "PAST", "TOO_LONG", "BLOCKED", "OVERLAP"];
const MAX_TEXT = 300;
const DEFAULT_TIMEOUT_MS = 3000;

// Prompt C (chosen in Task #04). Sent together with the structured context.
const SYSTEM_PROMPT =
  "You explain a room-availability decision to a student. Use ONLY the facts in the JSON context. " +
  "The decision field is final: never change it, never contradict it, never guess other rooms, times or people. " +
  "Write 1-2 short, polite sentences (max 300 characters) that state the decision and the reason code in plain words. " +
  "If code is OVERLAP, name the conflicting booking id and its time. Do not suggest other free times. " +
  "If a fact is missing, do not invent it.";

const cut = (v) => String(v ?? "").slice(0, 40);
const hhmm = (s) => (/T\d{2}:\d{2}/.test(s) ? s.slice(11, 16) : "?");

function isValidDecision(d) {
  return !!d && typeof d === "object" && typeof d.available === "boolean" &&
    CODES.includes(d.code) && d.available === (d.code === "AVAILABLE");
}

// Only whitelisted, fictional facts go to the model.
function buildContext(decision, request, room, maxDurationMin) {
  const start = cut(request && request.start);
  const end = cut(request && request.end);
  const ctx = {
    roomName: cut(room && room.name),
    date: start.slice(0, 10),
    start: hhmm(start),
    end: hhmm(end),
    decision: decision.available ? "AVAILABLE" : "UNAVAILABLE",
    code: decision.code,
    maxDurationMin,
  };
  if (decision.code === "OVERLAP" && decision.conflict) {
    ctx.conflictingBookingId = cut(decision.conflict.id);
    ctx.conflictStart = hhmm(decision.conflict.start);
    ctx.conflictEnd = hhmm(decision.conflict.end);
  }
  return ctx;
}

// Text used when the model cannot be used. Built only from the decision.
function fallbackText(decision, ctx, prefix = "") {
  const room = ctx.roomName || "The room";
  return (prefix + (decision.available
    ? `${room} is available for the requested time.`
    : `${room} is unavailable: ${decision.reason}.`)).slice(0, MAX_TEXT);
}

// Mock LLM adapter: no network, no API key. Produces text from the structured context only.
// mode is for testing failure paths: ok | fail | timeout | slow | empty | long | contradict
function createMockAdapter(mode = "ok", delayMs = 150) {
  return async function mockLlmAdapter(systemPrompt, ctx) {
    if (mode === "fail") throw new Error("Simulated API failure (HTTP 503)");
    const wait = mode === "timeout" ? 10000 : mode === "slow" ? 1000 : delayMs;
    await new Promise((r) => setTimeout(r, wait));
    if (mode === "empty") return "   ";
    if (mode === "long") return "Room 301 is available. ".repeat(30);
    if (mode === "contradict") return ctx.decision === "AVAILABLE" ? "Room 301 is unavailable." : "Good news, Room 301 is available.";
    const room = ctx.roomName.replace(/\s*\(.*\)$/, "");
    const when = `${ctx.date} ${ctx.start}-${ctx.end}`;
    switch (ctx.code) {
      case "AVAILABLE": return `${room} is available on ${when} because no existing booking overlaps this time.`;
      case "OVERLAP": return `${room} is unavailable on ${when} because it overlaps booking ${ctx.conflictingBookingId} (${ctx.conflictStart}-${ctx.conflictEnd}). Please choose a time that does not overlap it.`;
      case "PAST": return `${room} cannot be booked for ${when} because this time is in the past.`;
      case "TOO_LONG": return `${room} cannot be booked for ${when} because it is longer than the ${ctx.maxDurationMin}-minute maximum.`;
      case "BLOCKED": return `${room} is unavailable because the room is blocked.`;
      case "START_NOT_BEFORE_END": return `${room} is unavailable because the start time must be before the end time.`;
      default: return "The date or time you entered is not valid, so the request is unavailable.";
    }
  };
}

// Words that state a negative decision. "overlaps" alone is not negative ("no booking overlaps").
const NEGATIVE = /\bunavailable\b|\b(?:not|isn't|no longer)\s+(?:available|free|bookable)\b|\bcan(?:not|'t)\s+be\s+booked\b|\bis blocked\b/i;
const POSITIVE = /\bis (?:available|free)\b/i;

function validateOutput(text, ctx) {
  if (typeof text !== "string" || !text.trim()) return "empty output";
  if (text.length > MAX_TEXT) return "output too long";
  if (ctx.decision === "AVAILABLE" && (NEGATIVE.test(text) || !POSITIVE.test(text))) return "contradicts decision";
  if (ctx.decision === "UNAVAILABLE" && POSITIVE.test(text) && !NEGATIVE.test(text)) return "contradicts decision";
  if (ctx.code === "OVERLAP" && ctx.conflictingBookingId && !text.includes(ctx.conflictingBookingId)) return "missing conflicting booking";
  return null;
}

async function explainAvailability(decision, request, room, adapter, options = {}) {
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;
  const maxDurationMin = options.maxDurationMin ?? 120;
  if (!isValidDecision(decision)) return { text: "No valid availability decision to explain.", source: "fallback", error: "invalid decision" };
  const ctx = buildContext(decision, request, room, maxDurationMin);
  let timer;
  try {
    const timeout = new Promise((_, rej) => { timer = setTimeout(() => rej(new Error("timeout")), timeoutMs); });
    const text = await Promise.race([adapter(SYSTEM_PROMPT, ctx), timeout]);
    const problem = validateOutput(text, ctx);
    if (problem) return { text: fallbackText(decision, ctx), source: "fallback", error: problem };
    return { text: text.trim(), source: "model" };
  } catch (e) {
    return { text: fallbackText(decision, ctx, "Explanation service unavailable. "), source: "fallback", error: e.message };
  } finally {
    clearTimeout(timer);
  }
}

const api = { CODES, SYSTEM_PROMPT, MAX_TEXT, buildContext, createMockAdapter, validateOutput, explainAvailability, isValidDecision };
if (typeof module !== "undefined") module.exports = api;
else window.SmartCampusExplain = api;
