# Feature contract - "Explain availability" (Practice #11)

**User story.** As a student, I want a short explanation of room availability so I understand the decision.

## Rule zero
The deterministic checker `checkAvailability()` is the only source of truth. The explanation is optional,
is produced only after a decision exists, and can never change, hide or contradict the decision.

## Inputs
| Input | Source | Rules |
|---|---|---|
| `decision` | result of `checkAvailability()` | object with `available` (Boolean), `code` (one of the reason codes below), `reason` (text) |
| `request` | the date/start/end the student entered | strings; may be invalid (that is already reflected in the decision) |
| `room` | `src/data.js` | fictional room id and name only |
| adapter | `mockLlmAdapter` (no network, no API key) | async function `(systemPrompt, context) -> string` |

Reason codes: `AVAILABLE`, `INVALID_TIME`, `START_NOT_BEFORE_END`, `PAST`, `TOO_LONG`, `BLOCKED`, `OVERLAP`.

## Structured context sent to the model (facts only)
`{ roomName, date, start, end, decision: "AVAILABLE"|"UNAVAILABLE", code, conflictingBookingId?, conflictStart?, conflictEnd?, maxDurationMin }`
No names, emails, IDs of people, free text or secrets are ever included.

## Outputs
`{ text, source }` where `source` is `"model"` (adapter answer passed validation) or `"fallback"`
(fixed text built from the decision when the adapter failed, timed out or returned invalid output).

## Acceptance criteria
- **E1** The explanation agrees with the decision: AVAILABLE text never says unavailable; UNAVAILABLE text never says available.
- **E2** It names the actual reason (code) and, for overlaps, the conflicting booking.
- **E3** Concise and respectful: 1-2 sentences, at most 300 characters, no blame.
- **E4** No unsupported claims: no facts that are not in the structured context (no other rooms, times or people).
- **E5** The button is disabled until a decision is shown; pressing it never changes the decision box.
- **E6** Works on desktop and mobile (390 px) without layout overflow.
- Existing **AC1-AC6** and all 16 booking tests keep passing.

## Failure behaviour
| Situation | Behaviour |
|---|---|
| No decision yet / empty input | button disabled; nothing is sent |
| Invalid or unknown decision object | rejected before the adapter is called; fallback text |
| Adapter throws (simulated API failure) | fallback text "Explanation service unavailable..." + deterministic reason |
| Adapter slower than 3 s (timeout) | stop waiting, fallback text |
| Adapter returns empty, too long (> 300 chars) or contradicting text | output rejected, fallback text |
| Very long input strings | decision is already `INVALID_TIME`; context strings are cut to 40 characters |
