# Prompt: Independently Verify and Fix Reported PepperPBX Bugs

Source report: `test-reports/API_TEST_REPORT.md`

Bug scope: [ALL CONFIRMED BUGS / BUG IDS / MODULE]

Follow `AGENTS.md` and `.opencode/workflows/02-bug-review-and-fix.md`.

Independently inspect and reproduce each reported issue in an approved isolated environment. Do not assume every failed test is an application defect. Classify each issue as CONFIRMED, NOT REPRODUCIBLE, FALSE POSITIVE, NEEDS CLARIFICATION, or BLOCKED.

For confirmed defects, identify the root cause and implement the smallest safe fix. Preserve API contracts and existing business behavior. Add regression tests that demonstrate the defect and verify the correction.

Do not read or modify `.env*` or protected credentials. Do not change schema/indexes, introduce dependencies, change authentication architecture, modify unrelated modules, or perform production data operations without the required explicit approval.

Run targeted and related regression tests, typecheck/build, and lint where configured. Create `test-reports/BUG_FIX_REPORT.md` using the supplied template. Distinguish verified results from blocked or untested work. Do not commit or push.
