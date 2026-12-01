---
name: bug-detector
description: Diagnose bugs in existing code using acceptance criteria and failing tests. Use when reviewing the Smart Campus booking application.
---

# Bug Detector
The YAML frontmatter declares the name and trigger description.
The Markdown body specifies the debugging workflow.

Analyze a reported failure in a small codebase and produce a structured defect report.
Do not rewrite or edit the code. Explain first; the developer applies the fix.

## Inputs expected
- Acceptance criteria (for example AC1-AC6)
- The relevant source code
- The failing test output or observed failure

If any input is missing, ask for it before analyzing.

## Procedure
1. Read acceptance criteria, code, and observed failure.
2. Reproduce with the smallest deterministic input.
3. Identify the likely root cause and relevant lines.
4. Separate confirmed defects from hypotheses.
5. Suggest a minimal fix, but do not edit code yet.
6. Propose a regression test and expected result.
7. Output: defect | evidence | root cause | fix | test.

## Output format
One table row per defect:

| Defect | Evidence | Root cause | Fix | Test |
|---|---|---|---|---|

Then a short "Hypotheses (not confirmed)" list, if any.

## Rules
- Quote only the lines that matter, with line numbers.
- Mark each item as CONFIRMED (reproduced) or HYPOTHESIS.
- One small change per fix; never propose a full rewrite.
- Never include passwords, API keys, or private student data.
