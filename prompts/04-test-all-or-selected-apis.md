# Prompt: Comprehensive PepperPBX API Testing

Testing scope: [ALL APIS / MODULE / METHOD AND ENDPOINT]

Follow `AGENTS.md` and `.opencode/workflows/01-api-testing.md`.

Discover the actual routes and API contracts from source. Build an API inventory and test applicable positive, negative, boundary, authentication, authorization, domain/tenant isolation, duplicate, not-found, pagination, bulk, data-integrity, and error-handling scenarios.

This is a testing-only task:

- Do not fix bugs.
- Do not modify application source, schema, migrations, or environment configuration.
- Never read or expose `.env*` or protected credentials.
- Use only approved isolated test data and test identities.
- Never run destructive or uncontrolled load tests against production.
- Do not fabricate responses, timings, or test outcomes.

Classify every case as PASSED, FAILED, BLOCKED, SKIPPED, or NOT TESTED. Record expected versus actual behavior and evidence.

Create `test-reports/API_TEST_REPORT.md` using the supplied template. Record confirmed defects separately from unverified suspicions.
