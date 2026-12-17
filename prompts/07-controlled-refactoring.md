# Prompt: Controlled PepperPBX Refactoring

Refactoring objective: [DESCRIBE EXACT REFACTOR]

In-scope files/modules: [LIST OR ASK THE AGENT TO IDENTIFY AND CONFIRM]

Follow `AGENTS.md` and `.opencode/workflows/04-controlled-refactoring.md`.

Establish the baseline behavior and available test results before editing. Trace callers, route registration, API consumers, database semantics, middleware order, and imports/exports.

Preserve externally observable behavior, API contracts, business rules, SQL semantics, status codes, error behavior, transaction boundaries, and authorization. Do not mix feature additions or unrelated bug fixes into this refactor.

Ask for approval before architecture, API, schema/index/migration, dependency, authentication, or out-of-scope changes. Never read or modify `.env*` or protected credentials. Preserve pre-existing user changes.

Make small, reviewable changes, run relevant tests before/after where available, and create `test-reports/REFACTOR_REPORT.md` with actual evidence and limitations. Do not commit or push.
