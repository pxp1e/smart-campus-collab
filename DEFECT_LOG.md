# Defect log - Practice work #08 (Smart Campus room availability)

Baseline: commit `Baseline: Practice #06 code + Lesson #07 tests`, result **7 pass / 4 fail**
(see `evidence/01_baseline_tests.txt`). Fixed time NOW = 2026-10-27 10:00. Room R-301.
Existing bookings: B1 12:00-13:00, B2 09:00-10:30, B3 15:00-16:00.

| Test ID | Input (request) | Expected | Actual (baseline) | Suspected cause | Bug |
|---|---|---|---|---|---|
| T04 | 16:00-18:00 (120 min) | available: true | false, "Overlaps booking B3" | B3 ends 16:00; `<=` counts touching end as overlap | BUG-A |
| T08 | 13:00-14:00 | available: true | false, "Overlaps booking B1" | B1 ends 13:00; `aStart <= bEnd` is true when equal | BUG-A |
| T09 | 14:00-15:00 | available: true | false, "Overlaps booking B3" | B3 starts 15:00; `bStart <= aEnd` is true when equal | BUG-A |
| T10 | 11:00-11:30, check array after call | bookings unchanged (B1, B2, B3) | order changed to B2, B1, B3 | `bookings.sort()` sorts in place (mutation) | BUG-B |

## Fixes (one small change each, separate branches)

| Bug | Line before | Line after | Verify |
|---|---|---|---|
| BUG-A | `return aStart <= bEnd && bStart <= aEnd;` | `return aStart < bEnd && bStart < aEnd;` | `evidence/02_after_bug_a.txt` → 10/11 (only T10 fails) |
| BUG-B | `const sorted = bookings.sort(...)` | `const sorted = [...bookings].sort(...)` | `evidence/03_after_bug_b_full.txt` → 11/11 |

Clean buggy copy kept in `src/availability.buggy.js`; `IMPL=buggy` still fails 4 tests
(`evidence/04_clean_buggy_copy_still_fails.txt`), which proves the tests detect both bugs.
