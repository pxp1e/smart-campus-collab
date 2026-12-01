# AGENTS.md - Smart Campus Room Availability Checker

## Scope
- One fictional room (R-301), fictional bookings in `src/data.js`. No login, no database, no network calls.
- Preserve acceptance criteria AC1-AC6:
  AC1 reject start >= end, past and invalid times; AC2 max 120 min; AC3 reject blocked room;
  AC4 reject overlaps, allow touching endpoints; AC5 Boolean decision, booking data unchanged;
  AC6 clear UI feedback on desktop and mobile.

## Files
- Allowed to edit: `src/availability.js`, `src/data.js` (fictional data only), `src/explain.js`, `index.html`, `tests/`, `README.md`, `FEATURE_CONTRACT.md`.
- The explanation feature uses only the mock adapter; a real LLM API or API keys need human approval and must never be in client code.
- Do not edit: `src/availability.buggy.js` (test fixture), `evidence/`, `evidence10/`, `.git/`.

## Safe commands
- `npm test` (same as `node --test`) - must pass before proposing acceptance.
- `node --check src/*.js`, `git status`, `git diff`.

## Forbidden
- No secrets, tokens, passwords or real personal data in code, data or commits.
- No external deployments, no publishing, no new network services or dependencies without approval.
- No `git push`, force-push, history rewrite or deleting tests to make them pass.

## Review gates
- Work on a separate branch; one small change per commit.
- Show the diff and real `npm test` output before asking for acceptance; never claim tests passed without output.
- A human (Ganibek Mariya) approves every merge.
