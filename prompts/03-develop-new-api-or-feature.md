# Prompt: Develop a New PepperPBX API or Feature

Feature: [FEATURE NAME]

Requirement:
[PASTE THE COMPLETE FEATURE REQUIREMENT HERE]

Follow `AGENTS.md` and `.opencode/workflows/03-feature-development.md` from beginning to end. Read all relevant rules and inspect the existing implementation patterns before coding.

Before implementation:

1. Inspect Git status and preserve all pre-existing user changes.
2. Trace similar APIs through route, middleware, controller, validator, service, SQL, types, and error handling.
3. Confirm the API contract, authorization/domain scope, business invariants, and failure cases.
4. Identify required indexes and transaction/concurrency behavior.
5. Identify approval-required changes and ask before proceeding with them.

Implement only the requested scope. Use strict TypeScript, existing project conventions, parameterized SQL, explicit input allowlists, appropriate indexes, and transactions where required. Do not read or modify `.env*` or protected credential material. Do not change schema, API contracts, dependencies, authentication architecture, or unrelated files without the approval required by the rules.

Add appropriate unit, integration, and regression tests. Run the actual repository scripts and report exact outcomes. Create `test-reports/FEATURE_IMPLEMENTATION_REPORT.md` using the supplied template.

Do not commit, push, deploy, or run destructive production operations.
