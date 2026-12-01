// Fictional data for one room. Fixed "now" so tests are deterministic.
const MAX_DURATION_MIN = 120;
const NOW = new Date("2026-10-27T10:00:00");

const room = { id: "R-301", name: "Room 301 (Main building)", blocked: false };

const bookings = [
  { id: "B1", roomId: "R-301", start: "2026-10-27T12:00:00", end: "2026-10-27T13:00:00" },
  { id: "B2", roomId: "R-301", start: "2026-10-27T09:00:00", end: "2026-10-27T10:30:00" },
  { id: "B3", roomId: "R-301", start: "2026-10-27T15:00:00", end: "2026-10-27T16:00:00" },
];

if (typeof module !== "undefined") module.exports = { MAX_DURATION_MIN, NOW, room, bookings };
else window.SmartCampusData = { MAX_DURATION_MIN, NOW, room, bookings };
