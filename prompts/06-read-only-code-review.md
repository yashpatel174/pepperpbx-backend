# Prompt: Read-only Principal Engineer Code Review

Review scope: [FILES / MODULE / FEATURE / CURRENT DIFF]

Follow `AGENTS.md` and `.opencode/workflows/05-code-review.md`.

Perform a read-only review. Trace affected execution paths and inspect architecture boundaries, TypeScript strictness, validation, mass assignment, authentication, authorization, tenant/domain isolation, parameterized SQL, indexes, query bounds, pagination, transactions, concurrency, idempotency, error handling, logging, tests, and backward compatibility.

Do not modify any file. Do not read `.env*` or protected credential material. Preserve the working tree.

Report findings ordered by severity. Every finding must include exact file/function/line where available, a concrete failure scenario, impact, recommended correction, and a test that would demonstrate the issue. Separate confirmed defects from questions and optional improvements.
