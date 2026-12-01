// INSTRUCTOR-STYLE BUGGY VERSION (kept for comparison, do not use in UI)
const { MAX_DURATION_MIN } = require("./data");

function overlaps(aStart, aEnd, bStart, bEnd) {
  // BUG-A: "<=" treats touching endpoints (e.g. 13:00 end / 13:00 start) as a conflict
  return aStart <= bEnd && bStart <= aEnd;
}

function checkAvailability(room, bookings, request, now) {
  const start = new Date(request.start);
  const end = new Date(request.end);

  if (start >= end) return { available: false, reason: "Start must be before end" };
  if (start < now) return { available: false, reason: "Request is in the past" };
  if ((end - start) / 60000 > MAX_DURATION_MIN)
    return { available: false, reason: `Maximum duration is ${MAX_DURATION_MIN} minutes` };
  if (room.blocked) return { available: false, reason: "Room is blocked" };

  // BUG-B: sort() works in place and mutates the caller's bookings array
  const sorted = bookings.sort((a, b) => new Date(a.start) - new Date(b.start));
  for (const b of sorted) {
    if (b.roomId !== room.id) continue;
    if (overlaps(start, end, new Date(b.start), new Date(b.end)))
      return { available: false, reason: `Overlaps booking ${b.id}` };
  }
  return { available: true, reason: "Available" };
}

module.exports = { checkAvailability, overlaps };
