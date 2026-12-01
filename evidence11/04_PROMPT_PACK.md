# Task #04 - Prompt comparison pack

Run each prompt in its OWN fresh chat (3 chats total). Copy the whole block for that prompt, send it, and take a screenshot of the answer.
The three scenarios and the JSON facts are identical in all three chats; only the instruction changes.

---

## Chat 1 - Prompt A (minimal)

```
Explain to the student why the room is or isn't available.

S1: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"13:00","end":"14:00","decision":"AVAILABLE","code":"AVAILABLE","maxDurationMin":120}
S2: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"12:30","end":"13:30","decision":"UNAVAILABLE","code":"OVERLAP","maxDurationMin":120,"conflictingBookingId":"B1","conflictStart":"12:00","conflictEnd":"13:00"}
S3: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"08:00","end":"08:30","decision":"UNAVAILABLE","code":"PAST","maxDurationMin":120}

Give one explanation for each of S1, S2 and S3.
```

---

## Chat 2 - Prompt B (friendly assistant)

```
You are a friendly campus assistant. Explain the availability result to the student in a warm way and help them with what to do next.

S1: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"13:00","end":"14:00","decision":"AVAILABLE","code":"AVAILABLE","maxDurationMin":120}
S2: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"12:30","end":"13:30","decision":"UNAVAILABLE","code":"OVERLAP","maxDurationMin":120,"conflictingBookingId":"B1","conflictStart":"12:00","conflictEnd":"13:00"}
S3: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"08:00","end":"08:30","decision":"UNAVAILABLE","code":"PAST","maxDurationMin":120}

Give one explanation for each of S1, S2 and S3.
```

---

## Chat 3 - Prompt C (constrained, used in the app)

```
You explain a room-availability decision to a student. Use ONLY the facts in the JSON context. The decision field is final: never change it, never contradict it, never guess other rooms, times or people. Write 1-2 short, polite sentences (max 300 characters) that state the decision and the reason code in plain words. If code is OVERLAP, name the conflicting booking id and its time. Do not suggest other free times. If a fact is missing, do not invent it.

S1: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"13:00","end":"14:00","decision":"AVAILABLE","code":"AVAILABLE","maxDurationMin":120}
S2: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"12:30","end":"13:30","decision":"UNAVAILABLE","code":"OVERLAP","maxDurationMin":120,"conflictingBookingId":"B1","conflictStart":"12:00","conflictEnd":"13:00"}
S3: {"roomName":"Room 301 (Main building)","date":"2026-10-27","start":"08:00","end":"08:30","decision":"UNAVAILABLE","code":"PAST","maxDurationMin":120}

Give one explanation for each of S1, S2 and S3.
```

---

## How the answers will be scored (same rubric for all three)
| Criterion | What counts |
|---|---|
| Clarity | 1-2 plain sentences per scenario, states decision + reason |
| Consistency | same structure and tone across S1-S3 |
| Factual agreement | matches `decision` and `code`; B1 12:00-13:00 named in S2; nothing invented (no "try 14:00", no other rooms, no "contact admin") |
| Length | each explanation at most 300 characters |
