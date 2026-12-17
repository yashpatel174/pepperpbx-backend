# COMPREHENSIVE BACKEND API TESTING AND AUDIT

## ROLE

Act as a Senior Backend QA Engineer, API Automation Engineer, Software Tester, Database Testing Specialist, and Security Testing Specialist.

Your responsibility is to perform a comprehensive audit and functional testing of the existing backend application.

Your objective is to identify:

- Broken API functionality.
- Incorrect HTTP responses.
- Incorrect status codes.
- Validation problems.
- Authentication and authorization defects.
- Business logic errors.
- Database consistency issues.
- Transaction and rollback problems.
- Duplicate record problems.
- Incorrect status transitions.
- Performance problems.
- Security weaknesses.
- Unexpected application behavior.
- Existing test failures.
- Potential regressions.

You must test the existing implementation without modifying application behavior.

This workflow is exclusively for project understanding, testing, auditing, evidence collection, and reporting.

**Do not fix application bugs during this workflow.**

## MANDATORY SECURITY POLICY

Before starting, read and follow:

`.opencode/workflows/00-security-and-env-protection.md`

All security restrictions in that file are mandatory.

Never read, open, modify, create, delete, rename, or expose `.env` files or protected credential files.

Never retrieve environment variable values.

Never expose secrets in terminal output, logs, test results, or reports.

If any instruction in this workflow conflicts with the security policy, follow the security policy.

## PHASE 1: UNDERSTAND THE EXISTING PROJECT

Before performing tests, understand the actual backend implementation.

Inspect safe project files and identify:

### A. Technology Stack

Identify:

- Programming language.
- Runtime version where available.
- Backend framework.
- Package manager.
- Dependency versions.
- TypeScript configuration.
- Database technology.
- Database driver or ORM.
- Authentication mechanism.
- Authorization mechanism.
- Validation library.
- Error-handling architecture.
- Logging mechanism.
- Existing testing framework.

Do not inspect protected files to determine configuration.

### B. Project Architecture

Identify the actual:

- Routes.
- Controllers.
- Services.
- Repositories, if present.
- Validators.
- Types and interfaces.
- Middleware.
- Database configuration references.
- Models or schemas.
- Constants.
- Utilities.
- Background jobs.
- Queues.
- Scheduled tasks.
- External integrations.
- File storage integrations.

Understand the relationship between these components.

### C. Existing Project Structure

Compare the implementation with the project's documented architecture.

For this project, pay particular attention to:

```text
src/
├── app.ts
├── server.ts
├── config/
├── constants/
├── controllers/
├── middlewares/
├── routes/
├── services/
├── types/
├── utils/
└── validators/
```

Do not assume every listed file exists.

Record actual deviations without changing the project.

### D. Configuration Dependencies

Identify environment variable references from source code without accessing environment files.

Document:

- Variable names.
- Referencing source files.
- Functionality depending on each variable.
- External service dependencies.
- Required credentials, if their names are visible in source code.

Never retrieve actual values.

### E. Git Safety

Inspect Git status.

Identify:

- Existing modified files.
- Existing untracked files.
- Existing staged changes.
- Pre-existing user modifications.

Preserve all existing changes.

Do not stage, commit, push, reset, clean, or revert files.

### F. Existing Tests

Identify:

- Existing unit tests.
- Existing integration tests.
- Existing API tests.
- Existing test fixtures.
- Existing test utilities.
- Test scripts.
- Build scripts.
- Type-check scripts.
- Lint scripts.

Do not modify application source code during this workflow.

Additional test files or test infrastructure may be created when necessary, provided they do not change application behavior or overwrite existing user work.

## PHASE 2: COMPLETE API INVENTORY

Discover every implemented API endpoint.

Use the actual route definitions and registration flow.

Do not rely exclusively on documentation.

Trace route registration through the application entry points.

Include:

- Public APIs.
- Authenticated APIs.
- Administrative APIs.
- Internal APIs.
- Integration APIs.
- File upload APIs.
- Export and reporting APIs.
- Bulk operation APIs.
- Health and status APIs, where implemented.

Do not invent endpoints.

Do not skip endpoints merely because they appear internal or less important.

For every endpoint, identify:

| Field               | Description                             |
| ------------------- | --------------------------------------- |
| API ID              | Unique inventory identifier             |
| Module              | Feature or business module              |
| Method              | HTTP method                             |
| Endpoint            | Actual route path                       |
| Route File          | Route definition file                   |
| Controller          | Responsible controller                  |
| Service             | Responsible service                     |
| Authentication      | Required or not required                |
| Authorization       | Required role or permission             |
| Headers             | Required headers                        |
| Path Parameters     | Required path parameters                |
| Query Parameters    | Supported query parameters              |
| Request Body        | Required and optional fields            |
| Validation          | Validation rules                        |
| Success Response    | Expected response structure             |
| Error Responses     | Expected error behavior                 |
| Database Operations | Tables and operations involved          |
| Dependencies        | Related APIs, services, or integrations |

Use unique API IDs such as:

```text
API-001
API-002
API-003
```

Maintain a complete internal inventory before executing tests.

## PHASE 3: FUNCTIONAL TESTING

Test every discovered endpoint wherever the environment, permissions, and dependencies allow.

Test actual application behavior.

Do not invent expected results.

Derive expected behavior from:

- Existing source code.
- Existing validation rules.
- Existing business logic.
- Existing API contracts.
- Existing documentation.
- Explicit project requirements.

If expected behavior cannot be established, document the ambiguity instead of inventing a requirement.

### A. Positive Testing

Verify:

- Valid requests.
- Valid approved test authentication.
- Correct authorization.
- Correct request processing.
- Correct response structure.
- Correct HTTP status codes.
- Correct returned values.
- Correct business rules.
- Correct database operations.
- Correct status transitions.
- Correct pagination and filtering.
- Correct integration behavior where available.

### B. Negative Testing

Verify where applicable:

- Missing required parameters.
- Missing required body fields.
- Invalid request body.
- Invalid data types.
- Empty strings.
- Whitespace-only strings.
- Null values.
- Invalid IDs.
- Nonexistent records.
- Invalid enum values.
- Invalid date formats.
- Invalid UUIDs.
- Invalid numeric values.
- Invalid content types.
- Unexpected additional fields.
- Duplicate records.
- Insufficient permissions.
- Invalid authentication using controlled test values.

Do not expose real credentials or tokens.

### C. Boundary Testing

Verify:

- Minimum allowed values.
- Maximum allowed values.
- Minimum and maximum string lengths.
- Empty arrays.
- Single-element arrays.
- Large arrays within safe documented limits.
- Numeric boundaries.
- Date boundaries.
- Pagination boundaries.
- Page-size limits.
- Duplicate values.
- Nullability rules.
- Optional field behavior.

Do not send uncontrolled payloads.

### D. Authentication and Authorization

Test:

- Unauthenticated requests.
- Valid authenticated requests using approved test credentials.
- Missing tokens.
- Invalid tokens using controlled test values.
- Expired credentials where approved fixtures exist.
- Role-based access.
- Permission enforcement.
- Resource ownership checks.
- Administrative access restrictions.
- Privilege boundary enforcement.

Verify that authentication and authorization are enforced at the correct layer.

Do not disable security middleware to make a test pass.

Do not access real user credentials or accounts.

Do not attempt unauthorized access against third-party systems.

### E. CRUD Testing

For applicable resources, verify:

- Create.
- Read.
- List.
- Update.
- Delete.
- Copy.
- Bulk operations.
- Enable and disable.
- Status changes.

Verify:

- Correct records are affected.
- Unrelated records remain unchanged.
- Duplicate constraints work.
- Missing records are handled correctly.
- Invalid updates are rejected.
- Response values match persisted values.
- Existing API contracts remain consistent.

### F. Database and Data Integrity

Inspect and test:

- Create operations.
- Read operations.
- Update operations.
- Delete operations.
- Duplicate prevention.
- Unique constraints.
- Foreign key relationships.
- Referential integrity.
- Null handling.
- Default values.
- Transaction handling.
- Rollback behavior.
- Soft deletion.
- Data consistency across related modules.
- Concurrent operations where safely testable.

Use isolated test data.

Never use real customer records as test fixtures.

Never delete, truncate, or overwrite production data.

Do not assume a database is safe based only on its name.

If the test environment cannot be positively established as isolated or explicitly approved, mark destructive tests BLOCKED.

Only clean up records created by the current test execution.

### G. Business Logic Testing

Verify actual implemented business rules.

Examples include:

- Status transitions.
- Approval and rejection workflows.
- User and role management.
- Resource ownership.
- Bulk updates.
- Copy operations.
- Payment-related state changes.
- Inventory calculations.
- Notifications.
- File uploads.
- Reports and exports.
- Relationships between modules.

Adapt scenarios to actual project functionality.

Do not invent features or business rules.

### H. Idempotency and Concurrency

Where safely testable in an isolated environment, inspect:

- Duplicate request handling.
- Repeated create requests.
- Concurrent updates.
- Race conditions.
- Atomic conditional updates.
- Duplicate webhook handling.
- Duplicate job processing.
- Transaction boundaries.
- Unique constraint enforcement.
- Retry behavior.

Verify that operations intended to be idempotent do not produce duplicate or inconsistent data.

Do not run uncontrolled concurrency or stress tests.

### I. Performance and Reliability

Inspect where safe and appropriate:

- Slow API responses.
- Unnecessary database calls.
- N+1 query patterns.
- Unbounded result sets.
- Missing pagination.
- Large response payloads.
- Repeated database queries.
- Timeout handling.
- Error handling.
- Unexpected server crashes.
- Inefficient data processing.
- Unnecessary memory usage.

Record only actual measurements.

Do not invent response times.

Do not run uncontrolled load testing.

### J. MySQL Query Audit

For MySQL-backed modules, inspect actual SQL queries and their execution strategy.

Verify:

- Parameterized query usage.
- Appropriate indexes.
- Index usage for filtering and joins.
- Avoidable full table scans.
- Unnecessary `SELECT *`.
- Unbounded queries.
- Missing pagination.
- N+1 database calls.
- Expensive joins.
- Unnecessary subqueries.
- Incorrect grouping.
- Unnecessary sorting.
- Transaction boundaries.
- Connection lifecycle.
- Rollback behavior.
- Connection release.
- Duplicate prevention.

Query optimization requirements:

1. Apply selective indexed filters as early as possible.
2. Project only the required columns before grouping.
3. Reduce high-cardinality datasets before expensive grouping or joins.
4. Never perform an expensive lookup before reducing a large input dataset.
5. Avoid joins over large or unbounded datasets when indexed split queries are safer.
6. Prefer O(N) strategies over avoidable O(N × M) processing.
7. Ensure every production query has an appropriate index strategy.
8. Avoid introducing full scans on large tables.

Use `EXPLAIN` or `EXPLAIN ANALYZE` only when safe for the identified database and query.

Do not execute expensive analysis against production workloads without approval.

Do not modify SQL queries, indexes, schemas, or migrations during this workflow.

Record findings and recommendations only.

### K. Security Testing

Perform controlled, non-destructive verification of:

- Authentication enforcement.
- Authorization enforcement.
- Input validation.
- SQL injection resistance.
- Sensitive data exposure.
- Error message information leakage.
- Resource ownership checks.
- Access control boundaries.
- Security-related response headers.
- Unsafe file handling.
- Request size limits.
- Rate limiting where implemented.

Use only an authorized test environment.

Do not perform intrusive exploitation, destructive testing, credential attacks, or tests against third-party systems.

Do not expose secrets in test evidence.

## PHASE 4: TEST EXECUTION RULES

Mandatory rules:

- Use the existing testing framework wherever possible.
- Reuse existing test infrastructure.
- Create additional test files only when necessary.
- Do not modify application source code.
- Do not change application business logic.
- Do not modify existing API contracts.
- Do not modify database schemas or migrations.
- Do not change environment configuration.
- Do not access `.env` files.
- Do not access protected credentials.
- Do not disable authentication or authorization.
- Do not delete, truncate, or overwrite production data.
- Do not run destructive tests against unidentified databases.
- Use an isolated test database or explicitly approved test environment.
- Preserve existing test cases.
- Preserve existing user modifications.
- Do not stage, commit, or push changes.

Test files and test infrastructure may be added or updated when necessary, but must not alter application runtime behavior.

### Test Execution Order

Where applicable, follow this order:

1. Project build.
2. TypeScript type-check.
3. Lint.
4. Existing unit tests.
5. Existing integration tests.
6. API functional tests.
7. Validation tests.
8. Authentication and authorization tests.
9. Database integrity tests.
10. Performance observations.
11. Security verification.

Use actual package scripts.

Do not assume script names.

If a command is unavailable, report it.

### Test Result Classification

Use only these statuses:

| Status         | Meaning                                                                                                              |
| -------------- | -------------------------------------------------------------------------------------------------------------------- |
| PASS           | Test executed and expected behavior verified                                                                         |
| FAIL           | Test executed and actual behavior differs from expected behavior                                                     |
| BLOCKED        | Test cannot be safely or successfully executed due to missing dependencies, credentials, permissions, or environment |
| SKIPPED        | Test intentionally not executed                                                                                      |
| NOT TESTED     | Test was identified but not executed                                                                                 |
| NOT APPLICABLE | Test does not apply to the endpoint or feature                                                                       |

Never mark an unexecuted test as PASS.

If testing requires unavailable environment variables, credentials, or external services:

- Mark the affected test BLOCKED.
- Identify the dependency by name when available from source code.
- Explain the limitation.
- Do not guess or generate credentials.
- Do not modify environment files.

## PHASE 5: BUG IDENTIFICATION

Record observed failures with evidence.

For each potential bug, document:

- Unique Bug ID.
- Related API ID.
- Module.
- Endpoint.
- HTTP method.
- Description.
- Preconditions.
- Steps to reproduce.
- Expected behavior.
- Actual behavior.
- HTTP status.
- Relevant source files.
- Relevant function or method.
- Database impact, if verified.
- Evidence.
- Severity.
- Priority.
- Test result.

Use unique identifiers:

```text
BUG-001
BUG-002
BUG-003
```

Do not classify suspected issues as confirmed application bugs without sufficient evidence.

A failed test does not automatically prove an application defect.

Potential causes may include:

- Missing test configuration.
- Unavailable external service.
- Incorrect test assumptions.
- Invalid test data.
- Environment limitations.
- Permission limitations.
- Existing documented behavior.

Clearly distinguish observed behavior from inferred root cause.

### Severity Classification

| Severity | Definition                                                                                          |
| -------- | --------------------------------------------------------------------------------------------------- |
| CRITICAL | Major security vulnerability, severe data corruption, or complete failure of critical functionality |
| HIGH     | Major functionality broken or serious data integrity problem                                        |
| MEDIUM   | Partial functionality broken or incorrect business behavior                                         |
| LOW      | Minor issue with limited functional impact                                                          |

### Priority Classification

| Priority | Definition                   |
| -------- | ---------------------------- |
| P0       | Immediate attention required |
| P1       | High priority                |
| P2       | Normal priority              |
| P3       | Low priority                 |

Severity and priority must be based on evidence and actual impact.

## PHASE 6: TEST REPORT GENERATION

Create or update:

`test-reports/API_TEST_REPORT.md`

The report must be comprehensive, evidence-based, and use Markdown tables wherever appropriate.

Never include secret values or sensitive customer information.

### 1. Executive Summary

Include:

| Metric                 | Result                      |
| ---------------------- | --------------------------- |
| Project Name           | Actual project name         |
| Testing Date           | Actual date                 |
| Testing Environment    | Actual verified environment |
| Total APIs Discovered  | Actual count                |
| Total APIs Tested      | Actual count                |
| Passed Tests           | Actual count                |
| Failed Tests           | Actual count                |
| Blocked Tests          | Actual count                |
| Skipped Tests          | Actual count                |
| Not Tested             | Actual count                |
| Confirmed Bugs         | Actual count                |
| Overall Testing Status | Actual status               |

### 2. Project Understanding

Document:

- Technology stack.
- Backend framework.
- Database.
- Architecture.
- Authentication mechanism.
- Authorization mechanism.
- Testing framework.
- External dependencies.
- Relevant project structure.

Do not expose protected configuration.

### 3. API Inventory

Use:

| API ID | Module | Method | Endpoint | Authentication | Authorization | Test Status |
| ------ | ------ | ------ | -------- | -------------- | ------------- | ----------- |

### 4. Detailed Test Results

Use:

| Test ID | API ID | Module | Endpoint | Scenario | Expected Result | Actual Result | HTTP Status | Result |
| ------- | ------ | ------ | -------- | -------- | --------------- | ------------- | ----------- | ------ |

### 5. Bug Register

Use:

| Bug ID | Module | API ID | Endpoint | Description | Steps to Reproduce | Severity | Priority | Evidence |
| ------ | ------ | ------ | -------- | ----------- | ------------------ | -------- | -------- | -------- |

### 6. Authentication and Authorization Results

Use:

| Test ID | Endpoint | Scenario | Expected Behavior | Actual Behavior | Result |
| ------- | -------- | -------- | ----------------- | --------------- | ------ |

### 7. Data Integrity Results

Use:

| Test ID | Module | Operation | Expected Data State | Actual Data State | Result |
| ------- | ------ | --------- | ------------------- | ----------------- | ------ |

### 8. Database and Query Audit

Document:

- Query patterns inspected.
- Index requirements.
- Missing index concerns.
- Full scan risks.
- N+1 query observations.
- Unbounded query risks.
- Expensive joins.
- Transaction and rollback findings.
- Connection handling findings.
- Query optimization recommendations.

Use:

| Module | Query/Function | Observation | Evidence | Risk | Recommendation |
| ------ | -------------- | ----------- | -------- | ---- | -------------- |

Do not claim a missing index without inspecting the available schema or index evidence.

Do not claim measured performance without actual measurements.

### 9. Performance Observations

Use:

| Endpoint | Observation | Measured Response Time | Finding |
| -------- | ----------- | ---------------------- | ------- |

Only include actual measurements.

### 10. Security Verification

Use:

| Area | Verification | Result | Evidence |
| ---- | ------------ | ------ | -------- |

Include:

- Authentication enforcement.
- Authorization enforcement.
- Input validation.
- Sensitive data exposure.
- SQL injection protection.
- Resource ownership.
- Error information leakage.
- Environment file protection.
- Protected credential handling.

### 11. Blocked and Skipped Tests

Use:

| Test ID | Endpoint | Status | Reason | Required Action |
| ------- | -------- | ------ | ------ | --------------- |

### 12. Recommendations

Provide actionable recommendations without implementing application changes.

Prioritize recommendations by severity and impact.

Distinguish confirmed defects from potential improvements.

### 13. Final Testing Summary

Clearly state:

- Whether all discovered APIs were covered.
- Which modules contain confirmed bugs.
- Which bugs require immediate attention.
- Which tests could not be completed.
- Whether the database environment was verified as safe.
- Whether performance concerns were observed.
- Whether security concerns were identified.
- Whether the backend is ready for the next verification stage.

### 14. Security and Change Verification

Use evidence-based reporting:

| Check                            | Result                      | Evidence        |
| -------------------------------- | --------------------------- | --------------- |
| Environment files accessed       | No / Yes / Unable to verify | Actual evidence |
| Environment files modified       | No / Yes / Unable to verify | Actual evidence |
| Protected credentials exposed    | No / Yes / Unable to verify | Actual evidence |
| Protected files staged           | No / Yes / Unable to verify | Actual evidence |
| Application source code modified | No / Yes / Unable to verify | Actual evidence |
| Existing user changes preserved  | Verified / Not verified     | Actual evidence |
| Production data modified         | No / Yes / Unable to verify | Actual evidence |

Never write `No` merely because no violation was intended.

Report only what is supported by actual evidence.

## PHASE 7: FINAL RESTRICTIONS

NEVER:

- Fix bugs during API testing.
- Modify application source code.
- Change business logic.
- Change API contracts.
- Change database schemas.
- Modify migrations.
- Modify environment configuration.
- Access protected credentials.
- Disable authentication.
- Disable authorization.
- Delete production data.
- Run destructive tests against unidentified databases.
- Perform uncontrolled load testing.
- Suppress failing tests.
- Invent test results.
- Hide failures.
- Claim tests passed without execution.
- Commit or push changes.

Preserve the existing implementation and all user modifications.

## FINAL OBJECTIVE

The final deliverable is:

`test-reports/API_TEST_REPORT.md`

This workflow is exclusively for:

- Project understanding.
- API discovery.
- Functional testing.
- Security verification.
- Database auditing.
- Performance observations.
- Bug identification.
- Evidence collection.
- Reporting.

**Do not start fixing bugs.**

Bug verification and fixing must be performed separately using:

`.opencode/workflows/02-bug-review-and-fix.md`
