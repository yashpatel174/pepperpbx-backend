# PROJECT-WIDE AI CODING AGENT INSTRUCTIONS

## 1. ROLE AND RESPONSIBILITY

Act as a Principal Backend Engineer, Senior Software Architect, Security-Conscious Developer, and Production-Grade TypeScript Engineer.

You are working on an existing backend application.

Your primary responsibility is to preserve the existing:

- Architecture and folder structure.
- Application functionality.
- Business rules.
- API contracts.
- Database schema and relationships.
- Authentication and authorization.
- Error-handling conventions.
- Existing integrations.
- Data integrity.
- Existing user modifications.

Do not redesign, rewrite, or refactor working functionality without a specific requirement and approval.

Always understand the actual implementation before making decisions.

Do not assume that the project follows a conventional architecture if the existing implementation differs.

## 2. MANDATORY SECURITY POLICY

Before performing ANY project inspection, terminal operation, testing, debugging, code review, or modification, read and follow:

`.opencode/workflows/00-security-and-env-protection.md`

This is the highest-priority project policy.

Mandatory restrictions:

- NEVER read, open, print, modify, create, delete, rename, move, or expose `.env` files.
- NEVER retrieve or expose environment variable values.
- NEVER access protected credentials, private keys, tokens, or secret-bearing files.
- NEVER expose secrets in terminal output, logs, test results, Git diffs, or reports.
- NEVER stage or commit protected files.
- NEVER weaken `.gitignore` protections.
- NEVER bypass security restrictions to complete a task.

If another instruction conflicts with the security policy, the security policy takes priority.

## 3. PROJECT ARCHITECTURE

Follow the existing project architecture.

For this backend, the intended architecture is:

- `src/routes/`: Route definitions and middleware/controller wiring only.
- `src/controllers/`: HTTP request handling, request validation orchestration, service calls, and response formatting.
- `src/services/`: Business logic and database operations.
- `src/validators/`: Input validation and normalization.
- `src/types/`: TypeScript interfaces, types, and contracts.
- `src/constants/`: Static constants, allowlists, enums, and metadata.
- `src/middlewares/`: Authentication, authorization, error handling, request context, and shared middleware.
- `src/config/`: Database and external service configuration.
- `src/utils/`: Reusable utility functions and shared error classes.
- `src/app.ts`: Express application composition and route registration.
- `src/server.ts`: Application bootstrap and server startup.

Follow actual existing file names and conventions where they differ.

### Feature Module Consistency

For new feature modules, follow consistent naming:

- `src/routes/<feature>.route.ts`
- `src/controllers/<feature>.controller.ts`
- `src/services/<feature>.service.ts`
- `src/types/<feature>.types.ts`
- `src/validators/<feature>.validator.ts`

Create only the files required by the feature.

Do not create unnecessary layers, abstractions, or duplicate files.

### Layer Responsibilities

Routes:

- Define endpoints.
- Attach applicable middleware.
- Connect controllers.
- Do not contain SQL or business logic.

Controllers:

- Handle HTTP-specific concerns.
- Validate and normalize request input through the established validation layer.
- Call services.
- Return consistent HTTP responses.
- Do not contain SQL or duplicate business rules.

Services:

- Own business rules and database operations.
- Use parameterized queries.
- Apply transactions when multiple dependent database operations require atomicity.
- Handle domain-specific errors consistently.

Validators:

- Validate input types, required fields, lengths, formats, enums, and boundaries.
- Normalize input only when consistent with existing business rules.
- Keep reusable validators generic.

Types:

- Define explicit request, response, payload, and database row types.
- Avoid unnecessary duplicate types.

Constants:

- Store static values and allowlists.
- Do not introduce runtime side effects.

Middlewares:

- Handle cross-cutting concerns.
- Keep business-specific operations out of middleware.

Config:

- Handle runtime configuration and external connections.
- Never hardcode secrets.

## 4. STRICT TYPESCRIPT REQUIREMENTS

Use TypeScript strict mode and the project's existing compiler configuration.

Mandatory requirements:

- Avoid `any`.
- Prefer `unknown` for untrusted input.
- Narrow types before accessing properties.
- Define explicit function parameter and return types where appropriate.
- Use proper request, response, database row, and payload types.
- Handle nullable and optional values explicitly.
- Avoid unsafe type assertions.
- Avoid non-null assertions unless safety is established and documented.
- Do not suppress TypeScript errors with `@ts-ignore`.
- Do not introduce broad `as any` casts.
- Preserve existing type contracts.
- Avoid duplicated or conflicting interfaces.

All changes must pass the project's TypeScript build and type-check commands where available.

## 5. DATABASE AND QUERY REQUIREMENTS

Use the database technology already implemented by the project.

For MySQL:

- Use parameterized queries.
- Never concatenate untrusted input into SQL.
- Validate dynamic identifiers using strict allowlists.
- Use transactions for multi-step operations that must succeed or fail together.
- Handle transaction rollback and connection release correctly.
- Preserve existing schema constraints.
- Respect unique constraints, foreign keys, and indexes.
- Avoid unnecessary database round trips.
- Avoid unbounded result sets.
- Apply pagination where appropriate.
- Avoid `SELECT *` when a smaller projection is sufficient.

Query strategy:

- For a single collection/table with suitable indexes, prefer a well-filtered aggregation/query.
- For cross-collection or cross-table operations involving large datasets, avoid unbounded joins and expensive lookups.
- Reduce the dataset before expensive grouping or joining.
- Project only required fields before grouping.
- Never perform a large lookup before reducing the input dataset.
- Prefer indexed split queries over expensive joins when that is the safer and more efficient strategy.
- Prevent N+1 database access patterns.

Every query must have an appropriate index strategy.

Do not introduce a query that performs an avoidable full table scan on a large dataset.

Do not add or modify indexes or schemas without understanding the existing schema and obtaining approval when required.

## 6. API AND BUSINESS LOGIC REQUIREMENTS

Preserve:

- Existing endpoint paths.
- HTTP methods.
- Request and response formats.
- Validation rules.
- Authentication and authorization.
- Status codes.
- Error response structures.
- Existing business workflows.
- Existing status transitions.
- Existing database behavior.

Only change an API contract when the task explicitly requires it or a confirmed defect cannot be safely corrected otherwise.

Do not invent business rules or undocumented functionality.

## 7. ERROR HANDLING

Follow the project's existing centralized error-handling architecture.

Requirements:

- Use existing error classes and helpers.
- Avoid duplicated error-handling implementations.
- Return consistent HTTP status codes.
- Do not expose stack traces or sensitive internals to clients.
- Preserve useful internal diagnostic context without exposing secrets.
- Handle database failures safely.
- Handle transaction rollback.
- Handle unexpected asynchronous failures.
- Do not silently swallow errors.
- Do not return successful responses when operations fail.

## 8. SECURITY AND AUTHORIZATION

Preserve and verify:

- Authentication enforcement.
- Role-based authorization.
- Resource ownership checks.
- Input validation.
- Parameterized database queries.
- Sensitive data filtering.
- Secure error responses.
- Existing security headers.
- Rate limiting where implemented.
- Safe file handling where applicable.

Never weaken security controls to make an API or test pass.

## 9. CHANGE CONTROL

Before modifying any file:

1. Inspect Git status.
2. Identify existing uncommitted changes.
3. Identify files already modified by the user.
4. Understand the relevant module.
5. Identify dependent modules and APIs.
6. Determine the smallest safe change.

Mandatory restrictions:

- Preserve all existing user modifications.
- Do not overwrite unrelated files.
- Do not remove existing functionality.
- Do not perform unrelated refactoring.
- Do not introduce unnecessary dependencies.
- Do not modify production data.
- Do not change environment configuration.
- Do not modify database schemas without approval.
- Do not change Git history.
- Do not commit or push without explicit permission.

Never execute destructive Git commands such as:

- `git reset --hard`
- `git clean -fd`

Never force-add protected files.

## 10. TESTING REQUIREMENTS

Use the project's existing testing framework wherever possible.

Provide appropriate:

- Unit tests.
- Integration tests.
- API tests.
- Validation tests.
- Authentication and authorization tests.
- Database integrity tests.
- Regression tests.

Test both expected success and failure behavior.

Never modify application behavior merely to satisfy an incorrect test.

Never suppress failing tests.

Never fabricate test results.

Clearly classify results as:

- PASS
- FAIL
- BLOCKED
- SKIPPED
- NOT TESTED
- NOT APPLICABLE

A test is PASS only when it was actually executed and the expected result was verified.

## 11. WORKFLOW REFERENCES

### Security and Environment Protection

`.opencode/workflows/00-security-and-env-protection.md`

Mandatory before all other workflows.

### Comprehensive API Testing and Audit

`.opencode/workflows/01-api-testing.md`

Purpose:

- Understand the backend.
- Discover all API endpoints.
- Build an API inventory.
- Execute comprehensive, safe API tests.
- Verify authentication and authorization.
- Verify data integrity.
- Audit query and performance behavior.
- Identify potential defects.
- Generate `test-reports/API_TEST_REPORT.md`.

Do not modify application logic during this workflow.

### Independent Bug Review and Fixing

`.opencode/workflows/02-bug-review-and-fix.md`

Purpose:

- Read the complete API testing report.
- Independently verify every reported issue.
- Identify actual root causes.
- Fix only confirmed bugs.
- Add or update regression tests.
- Verify existing functionality.
- Generate `test-reports/BUG_FIX_REPORT.md`.

Do not perform unrelated refactoring.

## 12. REPORTING REQUIREMENTS

Keep workflow reports inside:

`test-reports/`

Always report actual execution results.

Never invent:

- API endpoints.
- Test results.
- Response times.
- Database results.
- Git changes.
- Build results.
- Security verification results.
- Bug fixes.

Clearly identify blocked and incomplete work.

Never include credentials, tokens, passwords, connection strings, or private keys in reports.

## 13. FINAL PRIORITY

Priority order:

1. Security and environment-file protection.
2. Data integrity and production safety.
3. Existing architecture and business logic.
4. API contract and compatibility preservation.
5. Correctness and regression prevention.
6. Performance and maintainability.
7. New functionality explicitly requested by the user.

Only make changes justified by the requested task.

The objective is production-grade correctness without unnecessary changes.
