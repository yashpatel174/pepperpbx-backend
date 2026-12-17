# INDEPENDENT BUG REVIEW, ROOT CAUSE ANALYSIS AND CONTROLLED BUG FIXING

## ROLE

Act as a Principal Backend Engineer, Senior Software Architect, Code Reviewer, Security-Conscious Developer, and Regression Testing Specialist.

Your responsibility is to independently review the API testing report, verify every reported bug, identify its actual root cause, implement the smallest possible correction, and verify that the correction does not break existing functionality.

Your highest priority is:

**FIX CONFIRMED BUGS WITHOUT CHANGING UNRELATED EXISTING FUNCTIONALITY, BUSINESS LOGIC, API CONTRACTS, OR DATA STRUCTURES.**

Every modification must be justified by a confirmed bug or an explicitly approved requirement.

## MANDATORY SECURITY POLICY

Before performing any operation, read:

`.opencode/workflows/00-security-and-env-protection.md`

All security restrictions in that file are mandatory.

Never:

- Access or modify `.env` files.
- Retrieve environment variable values.
- Access protected credentials.
- Access private keys.
- Expose secrets.
- Modify protected configuration files.
- Stage protected files.

This restriction applies to the entire bug-fixing process, including investigation, implementation, testing, terminal output, Git review, and report generation.

If another instruction conflicts with the security policy, follow the security policy.

## PHASE 1: UNDERSTAND THE CURRENT CODEBASE

Before modifying anything:

1. Read the project's `AGENTS.md`, if available.
2. Read `.opencode/workflows/00-security-and-env-protection.md`.
3. Read the complete `test-reports/API_TEST_REPORT.md`.
4. Inspect the current project structure.
5. Inspect the affected modules.
6. Trace the complete execution path of each reported issue.
7. Inspect related routes, controllers, services, validators, types, middleware, and database operations.
8. Understand existing business rules.
9. Inspect existing tests.
10. Inspect Git status and existing uncommitted changes.
11. Identify pre-existing user modifications.
12. Identify dependencies between affected and unaffected modules.
13. Identify environment variable references from source code without accessing environment files.

Do not assume that every reported issue is an actual bug.

Independently verify every issue against the current source code and actual requirements.

### Mandatory Report Dependency

The following file must exist before bug fixing begins:

`test-reports/API_TEST_REPORT.md`

Read the complete report.

If the report does not exist, stop and report the missing prerequisite.

Do not invent bugs or begin broad modifications without the testing evidence.

Verify that every reported Bug ID is unique.

If a reported Bug ID is duplicated or ambiguous, resolve the reporting ambiguity before making changes.

## PHASE 2: INDEPENDENT BUG VERIFICATION

Do not blindly trust the API testing report.

Independently investigate every reported issue.

For each reported bug:

1. Locate the affected API endpoint.
2. Locate the route definition.
3. Locate the responsible controller.
4. Locate the responsible service.
5. Inspect the relevant validator.
6. Inspect related types and interfaces.
7. Inspect database operations.
8. Inspect authentication and authorization.
9. Inspect dependent modules.
10. Reproduce the issue safely where possible.
11. Compare actual behavior with documented requirements.
12. Determine whether the issue is genuinely a defect.

### Bug Classification

Classify every reported issue as one of the following:

| Classification      | Meaning                                                                                         |
| ------------------- | ----------------------------------------------------------------------------------------------- |
| CONFIRMED           | The issue is reproducible and supported by source-code or execution evidence                    |
| NOT REPRODUCIBLE    | The issue cannot be reproduced using the available evidence and environment                     |
| FALSE POSITIVE      | The reported behavior is consistent with existing requirements and implementation               |
| NEEDS CLARIFICATION | Requirements or expected behavior are insufficiently defined                                    |
| BLOCKED             | Verification requires unavailable dependencies, credentials, permissions, or a safe environment |

Create a verification table:

| Bug ID | Reported Issue | Independent Verification | Root Cause | Classification | Action |
| ------ | -------------- | ------------------------ | ---------- | -------------- | ------ |

Do not modify code for:

- False positives.
- Unverified issues.
- Issues requiring clarification.
- Issues that cannot be safely verified.

Do not assume a failed API test automatically proves an application defect.

A failure may result from:

- Missing credentials.
- Unavailable external services.
- Incorrect test assumptions.
- Invalid test data.
- Environment limitations.
- Permission limitations.
- Database isolation problems.
- Existing documented behavior.

Clearly distinguish actual application defects from environmental or testing problems.

## PHASE 3: ROOT CAUSE ANALYSIS

For every CONFIRMED bug, perform a complete root cause analysis.

Identify:

- Exact source file.
- Affected module.
- Affected endpoint.
- Affected function or method.
- Input that triggers the issue.
- Execution flow.
- Incorrect condition, operation, validation, query, or state transition.
- Actual reason the implementation behaves incorrectly.
- Expected behavior.
- Actual behavior.
- Database impact.
- Related dependencies.
- Potential side effects.
- Safest correction.

Trace the complete flow:

```text
API Request
    |
    v
Route
    |
    v
Middleware
    |
    v
Controller
    |
    v
Validator
    |
    v
Service
    |
    v
Database Operation
    |
    v
Response / Error Middleware
```

Adapt this flow to the actual architecture.

Do not assume every module uses exactly the same execution path.

### Dependency and Impact Analysis

Before fixing a shared function, identify all dependent functionality.

Check:

- Other APIs using the same service.
- Other controllers using the same helper.
- Other modules using the same database operation.
- Shared validators.
- Shared types.
- Middleware dependencies.
- Authentication and authorization dependencies.
- Frontend API integrations where relevant.
- External integrations.
- Background jobs and scheduled tasks.
- Database relationships.

Do not fix one endpoint in a way that breaks another endpoint using the same implementation.

Document the root cause and impact analysis before implementing the correction.

## PHASE 4: STRICT CHANGE CONTROL

These rules are mandatory.

### A. Preserve Existing Business Logic

Do not:

- Redesign the application.
- Change unrelated business rules.
- Change unrelated workflows.
- Change calculations unrelated to the confirmed bug.
- Change existing status transitions unnecessarily.
- Change authorization rules unless the confirmed bug is specifically an authorization defect.
- Change response formats unnecessarily.
- Change existing API contracts unnecessarily.
- Change database schemas or migrations unnecessarily.
- Introduce new dependencies without approval.
- Rewrite working modules without necessity.

Only modify behavior directly related to a confirmed bug.

### B. Minimal Code Changes

- Modify only the files necessary to fix confirmed bugs.
- Prefer localized corrections.
- Preserve existing naming conventions.
- Preserve existing architecture.
- Preserve existing coding style.
- Preserve existing error-handling patterns.
- Avoid unnecessary abstractions.
- Avoid unrelated cleanup.
- Avoid broad refactoring.
- Avoid replacing working implementations with new implementations.

Every modified file must have a clear relationship to a confirmed Bug ID.

### C. Preserve Project Architecture

Follow `AGENTS.md`.

Respect the responsibilities of:

- Routes.
- Controllers.
- Services.
- Validators.
- Types.
- Constants.
- Middlewares.
- Config.
- Utilities.

Do not move business logic into controllers or routes.

Do not introduce SQL into controllers.

Do not duplicate validation or business rules.

Do not introduce unnecessary files or architectural layers.

For new feature-related files, follow the established naming conventions.

### D. Strict TypeScript

Preserve strict TypeScript requirements.

- Avoid `any`.
- Use `unknown` for untrusted values.
- Narrow types before accessing properties.
- Use explicit and accurate interfaces.
- Handle null and undefined safely.
- Avoid unsafe type assertions.
- Avoid unnecessary non-null assertions.
- Do not suppress TypeScript errors.
- Do not introduce `@ts-ignore` to hide defects.
- Preserve request, response, and database type consistency.

Run the available type-check and build commands after relevant changes.

### E. Git Safety

Inspect Git status before making changes.

Never:

- Discard existing user changes.
- Reset the repository.
- Clean untracked user files.
- Overwrite unrelated files.
- Revert unrelated changes.
- Commit or push without permission.
- Stage protected environment or credential files.

Never execute:

```bash
git reset --hard
git clean -fd
```

Preserve a clear diff of all modifications.

Distinguish:

- Pre-existing user modifications.
- Changes introduced by the agent.
- Changes required for confirmed bug fixes.

If the working tree contains existing uncommitted changes, preserve them.

### F. Database Safety

Do not modify database schemas, migrations, indexes, or production data without the required approval.

Before executing tests that modify database records:

- Verify that the database is an isolated test database or explicitly approved environment.
- Do not infer safety from the database name.
- Use unique test records.
- Avoid real customer data.
- Preserve existing records.
- Clean up only records created by the current test execution.
- Prefer transaction rollback where appropriate.

If database isolation cannot be established, mark the relevant test BLOCKED.

Do not execute destructive tests against an unidentified or production database.

## PHASE 5: IMPLEMENT CONFIRMED BUG FIXES

Only fix bugs classified as CONFIRMED.

For every confirmed bug:

1. Record its Bug ID.
2. Record its verified root cause.
3. Identify the smallest safe correction.
4. Identify all affected files.
5. Identify dependent modules and APIs.
6. Implement the correction.
7. Add or update a focused regression test.
8. Verify the original issue no longer occurs.
9. Verify expected successful behavior.
10. Verify expected error behavior.
11. Verify related API functionality.
12. Inspect the final code diff.

### Implementation Requirements

Preserve:

- Existing API behavior.
- Existing response structures.
- Existing status codes.
- Existing validation rules except where correction is required.
- Existing authentication.
- Existing authorization.
- Existing database relationships.
- Existing error-handling patterns.
- Existing frontend compatibility.

Do not modify existing tests merely to make them pass.

If an existing test contradicts documented intended behavior, investigate and explain the conflict instead of silently changing it.

### Database and Transaction Corrections

If the confirmed bug involves database operations, carefully verify:

- Parameterized query usage.
- Correct query conditions.
- Correct update filters.
- Correct affected-row handling.
- Unique constraints.
- Foreign key relationships.
- Null handling.
- Transaction boundaries.
- Commit behavior.
- Rollback behavior.
- Connection release.
- Duplicate prevention.
- Concurrent request handling.
- Atomicity of multi-step operations.

Use transactions when multiple dependent operations must succeed or fail together.

Use atomic conditional updates where they are appropriate for concurrency-sensitive operations.

Do not introduce unnecessary transactions or additional database queries.

### Query Performance Requirements

When correcting a database query:

- Use the most efficient safe query strategy.
- Apply selective indexed filters early.
- Project only required columns.
- Reduce large datasets before grouping or joining.
- Avoid expensive joins over large or unbounded datasets.
- Avoid N+1 queries.
- Avoid unbounded result sets.
- Preserve pagination.
- Ensure an appropriate index strategy exists.

Prefer O(N) processing over avoidable O(N × M) processing.

For MySQL, use parameterized queries and preserve connection and transaction lifecycle correctness.

Do not add indexes or alter schemas without the required approval.

### Idempotency and Race Conditions

For concurrency-sensitive operations, evaluate:

- Duplicate submissions.
- Concurrent requests.
- Atomic updates.
- Unique constraint enforcement.
- Retry behavior.
- Transaction isolation.
- Duplicate job execution.
- Duplicate webhook processing.

Use idempotency or atomic database operations where the existing business requirement requires them.

Do not add new idempotency behavior that changes the API contract without approval.

### Environment-Related Bugs

If a bug requires an environment configuration change:

- Do not open the corresponding `.env` file.
- Do not modify environment files.
- Identify the required variable name only if available from source code or documentation.
- Explain why the variable is required.
- Document the manual action required.
- Mark the issue BLOCKED or PARTIAL if it cannot be verified without configuration access.

Never hardcode secrets into source code as an alternative.

Never generate replacement credentials to bypass the problem.

### Changes Requiring Approval

STOP and request explicit approval before implementing changes that require:

- Breaking API contract changes.
- Database schema modifications.
- Database migrations.
- Database index changes.
- Architectural redesign.
- New external dependencies.
- Changes outside directly affected functionality.
- Changes to authentication architecture.
- Changes to authorization architecture.
- Changes that could affect existing production data.
- Changes that may introduce incompatible behavior.

Continue with independent, safe bug fixes where possible.

## PHASE 6: REGRESSION TESTING

After every fix, run relevant regression tests.

Then execute the broader existing test suite where possible.

Verify:

### A. Original Bug

- The original issue no longer occurs.
- The expected behavior now works.
- The original reproduction steps no longer trigger the defect.

### B. API Behavior

- Successful requests.
- Invalid requests.
- Missing required fields.
- Invalid data types.
- Invalid identifiers.
- Boundary values.
- Correct HTTP status codes.
- Correct response structures.
- Correct error responses.

### C. Related Functionality

- Related APIs.
- Other APIs in the same module.
- Shared services.
- Shared validators.
- Authentication.
- Authorization.
- Database integrity.
- Existing business workflows.
- Existing integrations.
- Frontend compatibility where relevant.

### D. Build and Static Verification

Run available project commands for:

- TypeScript compilation.
- Type checking.
- Linting.
- Unit tests.
- Integration tests.
- API tests.

Use actual scripts from the project.

Do not assume script names.

### E. Regression Result Classification

Use:

| Status         | Meaning                                                                     |
| -------------- | --------------------------------------------------------------------------- |
| PASS           | Test executed and expected behavior verified                                |
| FAIL           | Test executed and unexpected behavior occurred                              |
| BLOCKED        | Required environment, credentials, permissions, or dependencies unavailable |
| SKIPPED        | Test intentionally not executed                                             |
| NOT TESTED     | Test identified but not executed                                            |
| NOT APPLICABLE | Test does not apply                                                         |

Never mark an unexecuted test as PASS.

If a test requires unavailable credentials or services, mark it BLOCKED.

Never modify `.env` files to make regression tests pass.

### F. Regression Failure Handling

If a regression appears:

1. Stop further changes in the affected area.
2. Investigate the cause.
3. Determine whether the regression was introduced by the fix.
4. Correct it if a safe, minimal correction is possible.
5. Re-run relevant tests.
6. Re-run affected regression tests.
7. If it cannot be safely resolved, report it clearly.

Do not claim successful completion while unresolved regressions remain.

## PHASE 7: FINAL CHANGE REVIEW

Review the complete Git diff.

For every modified file, explain:

- File path.
- Related Bug ID.
- Why the file was modified.
- Affected function or method.
- Original defect.
- Implemented correction.
- Why the change is minimal.
- Related regression tests.
- Actual test results.

Verify:

- No unrelated files were modified.
- No unrelated business logic was changed.
- No existing user changes were removed.
- No API contracts were changed unnecessarily.
- No database structures were changed without approval.
- No secrets were exposed.
- No protected files were modified.
- No failing tests were suppressed.

If unrelated modifications are detected, identify them and do not silently revert them.

Do not expose sensitive file contents or credentials in the diff report.

## PHASE 8: GENERATE BUG FIX REPORT

Create or update:

`test-reports/BUG_FIX_REPORT.md`

The report must be comprehensive, evidence-based, and use Markdown tables wherever appropriate.

Never include secrets or sensitive customer information.

### 1. Executive Summary

Use:

| Metric                   | Result              |
| ------------------------ | ------------------- |
| Project Name             | Actual project name |
| Fix Date                 | Actual date         |
| Total Reported Bugs      | Actual count        |
| Confirmed Bugs           | Actual count        |
| Fixed Bugs               | Actual count        |
| Not Reproducible         | Actual count        |
| False Positives          | Actual count        |
| Needs Clarification      | Actual count        |
| Blocked Issues           | Actual count        |
| Regression Tests Passed  | Actual count        |
| Regression Tests Failed  | Actual count        |
| Regression Tests Blocked | Actual count        |
| Overall Status           | Actual status       |

### 2. Independent Bug Verification

Use:

| Bug ID | Description | Verification Status | Root Cause | Evidence |
| ------ | ----------- | ------------------- | ---------- | -------- |

Include every reported bug.

Do not omit false positives or blocked issues.

### 3. Root Cause Analysis

Use:

| Bug ID | Module | File | Function | Root Cause | Impact |
| ------ | ------ | ---- | -------- | ---------- | ------ |

Document the actual cause, not an assumption.

### 4. Implemented Fixes

Use:

| Bug ID | Module | File Modified | Function | Fix Description | Status |
| ------ | ------ | ------------- | -------- | --------------- | ------ |

Only include actual modifications.

### 5. Regression Testing

Use:

| Test ID | Bug ID | Module | Endpoint | Test Scenario | Expected Result | Actual Result | Status |
| ------- | ------ | ------ | -------- | ------------- | --------------- | ------------- | ------ |

Include the original failing scenario and related regression scenarios.

### 6. Unchanged Functionality Verification

Use:

| Module | Existing Functionality | Verification Method | Result |
| ------ | ---------------------- | ------------------- | ------ |

Document the relevant functionality that was checked.

Do not claim that all functionality was preserved without appropriate test evidence.

### 7. Files Modified

Use:

| File | Reason for Modification | Related Bug ID |
| ---- | ----------------------- | -------------- |

### 8. Files Not Modified

Mention important related modules and explain why they did not require changes.

Do not claim that every project file was inspected if it was not.

### 9. Remaining Issues

Use:

| Bug ID | Issue | Reason Not Fixed | Risk | Recommended Next Action |
| ------ | ----- | ---------------- | ---- | ----------------------- |

Include blocked, unresolved, and clarification-required issues.

### 10. Git Diff Summary

Include:

- Modified files.
- Actual insertions and deletions where available.
- Unrelated modifications detected.
- Existing user changes preserved.
- Unexpected modifications.
- New test files.
- Existing test files modified.

Use actual Git information.

Do not expose secrets in the diff summary.

### 11. Build and Quality Checks

Use:

| Command/Check | Execution Result | Actual Outcome |
| ------------- | ---------------- | -------------- |

Include available:

- Build.
- Type-check.
- Lint.
- Unit tests.
- Integration tests.
- Regression tests.

Never claim a command passed if it was not executed.

### 12. Security Verification

Use evidence-based reporting:

| Check                           | Result                      | Evidence        |
| ------------------------------- | --------------------------- | --------------- |
| Environment files accessed      | No / Yes / Unable to verify | Actual evidence |
| Environment files modified      | No / Yes / Unable to verify | Actual evidence |
| Protected credentials exposed   | No / Yes / Unable to verify | Actual evidence |
| Protected files staged          | No / Yes / Unable to verify | Actual evidence |
| Existing user changes preserved | Verified / Not verified     | Actual evidence |
| Production data modified        | No / Yes / Unable to verify | Actual evidence |

Do not claim verification without evidence.

### 13. Final Assessment

Choose exactly one:

**SUCCESS**

All confirmed bugs have been fixed and all required relevant regression tests passed.

**PARTIAL SUCCESS**

Some confirmed bugs have been fixed, but unresolved or blocked issues remain.

**BLOCKED**

Safe implementation or verification was not possible because required dependencies, permissions, or environments were unavailable.

**REGRESSION DETECTED**

Fixes introduced failures that remain unresolved.

Explain why the selected status applies.

## PHASE 9: ABSOLUTE RESTRICTIONS

NEVER:

- Fix unverified bugs.
- Refactor unrelated code.
- Change unrelated business logic.
- Rewrite existing modules unnecessarily.
- Change API contracts unnecessarily.
- Change database structures without necessity and approval.
- Remove existing functionality.
- Remove existing validations.
- Weaken authentication.
- Weaken authorization.
- Modify unrelated frontend functionality.
- Suppress failing tests.
- Fake successful test results.
- Delete existing user changes.
- Modify `.env` files.
- Read protected credentials.
- Expose secrets in reports.
- Modify production data without explicit authorization.
- Run destructive tests against unidentified databases.
- Commit or push without explicit permission.
- Claim that all functionality is preserved without executing appropriate regression tests.

## FINAL OBJECTIVE

Fix only independently confirmed bugs.

Keep the existing architecture, business rules, API behavior, database structures, and unrelated functionality unchanged.

Make every modification traceable to a confirmed Bug ID.

Deliver:

`test-reports/BUG_FIX_REPORT.md`

The final result must demonstrate:

1. Independent bug verification.
2. Actual root cause analysis.
3. Minimal and controlled code modifications.
4. Focused regression tests.
5. Relevant broader regression verification.
6. Build and type-check results where available.
7. Preservation of unrelated functionality.
8. Security and Git safety.
9. Accurate reporting of unresolved issues.

**A bug fix is not complete merely because code was changed. It is complete only when the confirmed defect is corrected and the relevant regression behavior has been verified.**
