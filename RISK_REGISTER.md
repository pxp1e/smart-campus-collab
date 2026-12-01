# Risk register - Smart Campus Room Availability Checker (Practice #10)

Scale: likelihood 1 unlikely, 2 possible, 3 likely; impact 1 minor, 2 moderate, 3 serious; score = L x I.
Owner of every item: Ganibek Mariya (developer). Evidence files are in `evidence10/`.

| ID | Category | Cause -> event -> consequence | Component | Evidence (label) | L | I | Score | Proposed mitigation | Verification method |
|---|---|---|---|---|---|---|---|---|---|
| R1 | Correctness | No date validation -> invalid string becomes `Invalid Date`, all NaN comparisons are false -> garbage request returns `available: true` (breaks AC1) | src/availability.js `checkAvailability` | `03_challenge_probes.txt` P1: `"abc"/"xyz"` -> available true (CONFIRMED) | 2 | 3 | **6** | Reject `NaN` dates before other checks | Regression test T12 fails before, passes after |
| R2 | Maintainability / agent ops | No package.json and wrong README command -> `npm test` and `node --test tests/` fail -> humans and agents cannot run checks reproducibly | README.md, repo root | `01_baseline_checks.txt`: exit 1 and exit 254 (CONFIRMED) | 3 | 2 | **6** | Add `npm test` script (`node --test`), fix README and test comment | `npm test` exit 0; buggy copy still fails |
| R3 | Agent operations | No AGENTS.md -> agent has no scope, safe commands or review gate -> unreviewed or out-of-scope edits | repo root | `ls AGENTS.md`: no such file (CONFIRMED) | 2 | 2 | 4 | Add AGENTS.md (approved and applied, commit 353b4db) | Review against Task #06 constraints |
| R4 | Reliability (time-dependent) | "Now" is a fixed constant 2026-10-27 10:00 -> in the UI a real past date (28 Oct, today is 10 Nov) is accepted -> AC1 not met in real use | src/data.js `NOW`, index.html | `03_challenge_probes.txt` P3 and `ui_desktop_past_real_date.png` (CONFIRMED, by design for tests) | 2 | 2 | 4 | Inject real clock in UI, keep fixed NOW only in tests | UI test with a real past date -> Unavailable |
| R5 | Maintainability | No linter, formatter, type check or CI -> style/type errors and regressions not caught automatically | repo root | `03_challenge_probes.txt` P7: no config files (CONFIRMED) | 2 | 1 | 2 | Add ESLint + CI workflow running `npm test` | CI run log |
| R6 | Agent operations | Buggy copy `availability.buggy.js` lives in `src/` -> agent edits or imports wrong file | src/ | P9: only imported when `IMPL=buggy` (PLAUSIBLE) | 1 | 2 | 2 | Move to `fixtures/`, mention in AGENTS.md | grep imports; UI loads only availability.js |
| R7 | Correctness (coverage) | No test with bookings of another room -> a refactor could compare all rooms | src/availability.js room filter | P2: behaviour correct today, test missing (PLAUSIBLE) | 1 | 2 | 2 | Add test with booking for R-999 | New test passes |
| R8 | Privacy | Git history holds the author's real name and email -> shared source archive with `.git` exposes them | .git metadata | `git log --format` (CONFIRMED, low); app data has no personal data (P10 app part UNSUPPORTED) | 2 | 1 | 2 | Share source without `.git` or with a no-reply email | `git log` on shared copy |

Rejected AI claims (not entered as risks):
- P4 time-zone flakiness - UNSUPPORTED: 15/15 pass with TZ=UTC, Asia/Almaty, America/New_York.
- P5 XSS through user input - UNSUPPORTED: user input only goes to `textContent`; `innerHTML` renders static fictional booking ids.

## Top two for action
1. **R1** (score 6, correctness, breaks AC1).
2. **R2** (score 6, no reproducible check command; blocks verification of every other change).

## Residual risk after mitigation (Task #08)
| ID | Before | After | Evidence | What remains |
|---|---|---|---|---|
| R1 | L2 x I3 = 6 | L1 x I2 = **2** | T12: fail before (`07a`), pass after (`07b`), full suite 16/16 | Impossible but parseable dates roll over: `2026-11-31` becomes 1 Dec and is accepted (`08c_residual_probe.txt`) |
| R2 | L3 x I2 = 6 | L1 x I2 = **2** | `npm test` exit 0, `node --test` 16/16, buggy copy 8 fail (`07c`) | Not run on Windows here; no CI yet (R5) |
