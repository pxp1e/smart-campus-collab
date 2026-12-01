// Room availability logic (Smart Campus)
// (named "config" to avoid clashing with data.js globals in the browser)
const config = typeof require === "function" ? require("./data") : window.SmartCampusData;

function overlaps(aStart, aEnd, bStart, bEnd) {
  // Half-open intervals [start, end): touching endpoints are NOT a conflict
  return aStart < bEnd && bStart < aEnd;
}

function checkAvailability(room, bookings, request, now) {
  const start = new Date(request.start);
  const end = new Date(request.end);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    return { available: false, code: "INVALID_TIME", reason: "Invalid date or time" };
  if (start >= end) return { available: false, code: "START_NOT_BEFORE_END", reason: "Start must be before end" };
  if (start < now) return { available: false, code: "PAST", reason: "Request is in the past" };
  if ((end - start) / 60000 > config.MAX_DURATION_MIN)
    return { available: false, code: "TOO_LONG", reason: `Maximum duration is ${config.MAX_DURATION_MIN} minutes` };
  if (room.blocked) return { available: false, code: "BLOCKED", reason: "Room is blocked" };

  // Copy before sorting so the caller's bookings array is never changed
  const sorted = [...bookings].sort((a, b) => new Date(a.start) - new Date(b.start));
  for (const b of sorted) {
    if (b.roomId !== room.id) continue;
    if (overlaps(start, end, new Date(b.start), new Date(b.end)))
      return { available: false, code: "OVERLAP", reason: `Overlaps booking ${b.id}`,
               conflict: { id: b.id, start: b.start, end: b.end } };
  }
  return { available: true, code: "AVAILABLE", reason: "Available" };
}

if (typeof module !== "undefined") module.exports = { checkAvailability, overlaps };
else window.checkAvailability = checkAvailability;
