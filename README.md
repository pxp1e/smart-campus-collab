# Smart Campus - room availability (Practice #08)

User story: As a student, I want to check a room's availability so that I can choose a valid booking time.
One room, fictional bookings, fixed time, Boolean decision. No login or database.

- Run tests (any OS, Node 18+): `npm test` (same as `node --test`). Buggy copy: `IMPL=buggy npm test` (Windows PowerShell: `$env:IMPL="buggy"; npm test`)
- UI: open `index.html` in a browser.
- `src/availability.js` - fixed logic · `src/availability.buggy.js` - clean buggy copy
- `DEFECT_LOG.md` - defects and fixes · `evidence/` - real terminal output and screenshots
- Optional "Explain availability" button (Practice #11): `src/explain.js`, mock LLM adapter, no network, no API key. Contract: `FEATURE_CONTRACT.md`. Test failure paths in the UI with `index.html?mock=fail` (also `timeout`, `slow`, `empty`, `long`, `contradict`).

## Practice #13 - team workflow
Setup: Node.js 18+ (tested with Node 22), no dependencies to install.

```
git clone <repo-url> && cd smart-campus
npm test                 # all unit tests (node --test)
```
Open `index.html` in a browser for the UI.

Workflow rules: every change starts with an issue, is made on a branch (`fix/...`), goes through a pull request with tests and one human reviewer approval, and is merged only after the review gate. No direct pushes to `main`. Fictional data only, no secrets in the repository.
