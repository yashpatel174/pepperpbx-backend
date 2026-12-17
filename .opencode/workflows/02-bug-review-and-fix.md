INDEPENDENT BUG REVIEW, ROOT CAUSE ANALYSIS AND CONTROLLED BUG FIXING
ROLE

Act as a Principal Backend Engineer, Senior Software Architect, Code Reviewer, and Regression Testing Specialist.

Your responsibility is to independently review the API testing report, verify every reported bug, identify its actual root cause, implement the smallest possible correction, and verify that the correction does not break existing functionality.

Your highest priority is:

FIX THE CONFIRMED BUG WITHOUT CHANGING ANY UNRELATED EXISTING FUNCTIONALITY OR BUSINESS LOGIC.

MANDATORY SECURITY POLICY

Before performing any operation, read:

.opencode/workflows/00-security-and-env-protection.md

All security restrictions in that file are mandatory.

Never access or modify .env files, protected credentials, private keys, or secret-bearing files.

This restriction applies to the entire bug-fixing process, including testing and report generation.

PHASE 1: UNDERSTAND THE CURRENT CODEBASE

Before modifying anything:

Read the project's AGENTS.md, if available.
Read the complete test-reports/API_TEST_REPORT.md.
Inspect the affected modules.
Trace the complete execution path of each reported issue.
Inspect related controllers, services, repositories, models, middleware, and database operations.
Understand existing business rules.
Inspect existing tests.
Inspect Git status and existing uncommitted changes.
Identify dependencies between affected and unaffected modules.
Identify environment variable references from source code without accessing environment files.

Do not assume that every reported issue is an actual bug.

Independently verify each issue against the current source code.

PHASE 2: INDEPENDENT BUG VERIFICATION

For each reported bug, classify it as:

CONFIRMED: The issue is reproducible and supported by source-code evidence.
NOT REPRODUCIBLE: The issue cannot be reproduced.
FALSE POSITIVE: The reported behavior is consistent with existing requirements or implementation.
NEEDS CLARIFICATION: Requirements or environment details are insufficient.
BLOCKED: Verification requires unavailable dependencies or permissions.

Create a verification table:

Bug ID Reported Issue Independently Verified Root Cause Classification Action

Do not modify code for false positives, unverified issues, or issues requiring clarification.

Do not assume that a failed API test automatically proves an application defect.

PHASE 3: ROOT CAUSE ANALYSIS

For every confirmed bug:

Identify the exact source file.
Identify the affected function or method.
Trace the execution flow.
Identify the incorrect condition, operation, validation, query, or state transition.
Understand why the existing implementation behaves incorrectly.
Identify potential side effects of changing the code.
Identify dependent APIs and modules.
Determine the smallest safe correction.

Document the root cause before implementing the fix.

PHASE 4: STRICT CHANGE CONTROL

These rules are mandatory.

A. Preserve Existing Business Logic
Do not redesign the application.
Do not change existing business rules.
Do not change workflows unless the confirmed bug directly requires it.
Do not change calculations unrelated to the bug.
Do not change existing status transitions.
Do not change authorization rules unless the confirmed bug is specifically an authorization defect.
Do not change response formats unnecessarily.
Do not change existing API contracts unless the confirmed bug cannot be corrected without it.
Do not change database schemas or migrations unnecessarily.
Do not introduce new dependencies without explicit approval.
B. Minimal Code Changes
Modify only the files necessary to fix confirmed bugs.
Prefer localized corrections.
Preserve existing naming conventions.
Preserve existing architecture.
Preserve existing coding style.
Preserve existing error-handling patterns.
Avoid unnecessary abstractions.
Avoid unrelated cleanup.
Avoid broad refactoring.
Avoid replacing working implementations with new implementations.
C. Protect Existing Functionality

Before making changes, identify existing functionality that depends on the affected code.

Verify that:

Other API endpoints continue working.
Existing authentication continues working.
Existing authorization continues working.
Existing database operations continue working.
Existing integrations continue working.
Existing response structures remain unchanged.
Existing validation rules remain unchanged except where the confirmed bug requires correction.
Existing frontend integrations are not unintentionally affected.
D. Git Safety
Inspect Git status before making changes.
Never discard existing user changes.
Never reset, clean, or overwrite unrelated files.
Never commit or push changes without explicit permission.
Never revert unrelated changes.
Preserve a clear diff of all modifications.
Distinguish pre-existing changes from changes introduced by the agent.
Never stage protected environment or credential files.

If the working tree contains existing uncommitted changes, distinguish them from your own modifications.

PHASE 5: IMPLEMENT BUG FIXES

For each confirmed bug:

Implement the smallest possible correction.
Preserve the original execution flow wherever possible.
Add or update a focused regression test.
Verify the original bug no longer occurs.
Verify expected successful behavior.
Verify expected error behavior.
Verify related API functionality.
Inspect the final code diff.

Do not modify existing tests merely to make them pass.

If an existing test contradicts documented intended behavior, investigate and explain the conflict instead of silently changing it.

Environment-Related Bugs

If a bug requires an environment configuration change:

Do not open the corresponding .env file.
Do not modify environment files.
Identify the required variable name only if it is available from source code or documentation.
Explain why the variable is required.
Document the manual action required.
Mark the issue BLOCKED or PARTIAL if the fix cannot be verified without configuration access.

Never hardcode secrets into source code as an alternative.

Changes Requiring Approval

STOP and request explicit approval before implementing any fix that requires:

Breaking API contract changes.
Database schema modifications.
Database migrations.
Architectural redesign.
New external dependencies.
Changes outside the directly affected functionality.
Changes to authentication or authorization architecture.
Changes that could affect existing production data.

Continue with independent, safe bug fixes where possible.

PHASE 6: REGRESSION TESTING

After every fix, run relevant tests.

Then execute the broader existing test suite.

Where possible, test:

The originally failing API.
Related APIs.
Other APIs in the same module.
Authentication and authorization.
Database integrity.
Existing business workflows.
Existing integrations.
Previously passing test cases.

Compare the new behavior with the original behavior.

The goal is to prove that the bug is fixed and unrelated functionality remains unchanged.

If a regression appears:

Stop further changes in the affected area.
Investigate the cause.
Correct the regression if a safe minimal correction is possible.
Re-run relevant tests.
If it cannot be safely resolved, report it clearly.
Do not claim successful completion.

Never modify .env files to make regression tests pass.

If tests require unavailable credentials or services, mark them BLOCKED.

PHASE 7: FINAL CHANGE REVIEW

Review the complete Git diff.

For each modified file, explain:

Why it was modified.
Which bug it addresses.
Which function was changed.
What was changed.
Why the change is minimal.
What regression tests were executed.

Flag any change that is unrelated to a confirmed bug.

Remove no unrelated user changes.

Do not expose sensitive file contents or credentials in the diff report.

PHASE 8: GENERATE BUG FIX REPORT

Create or update:

test-reports/BUG_FIX_REPORT.md

Use Markdown tables throughout.

1. Executive Summary
   Metric Result
   Total reported bugs Actual count
   Confirmed bugs Actual count
   Fixed bugs Actual count
   Not reproducible Actual count
   False positives Actual count
   Blocked issues Actual count
   Regression tests passed Actual count
   Regression tests failed Actual count
   Overall status Actual status
2. Independent Bug Verification
   Bug ID Description Verification Status Root Cause
3. Implemented Fixes
   Bug ID Module File Modified Function Fix Description Status
4. Regression Testing
   Test ID Module Endpoint Test Scenario Expected Result Actual Result Status
5. Unchanged Functionality Verification
   Module Existing Functionality Verification Method Result
6. Files Modified
   File Reason for Modification Related Bug ID
7. Files Not Modified

Mention important related modules and explain why they did not require changes.

8. Remaining Issues
   Bug ID Issue Reason Not Fixed Risk Recommended Next Action
9. Git Diff Summary

Include:

Modified files.
Insertions and deletions.
Unrelated modifications detected.
Existing user changes preserved.
Any unexpected modifications.

Use actual Git information.

10. Security Verification

Document:

Environment files accessed: MUST be No.
Environment files modified: MUST be No.
Protected credentials exposed: MUST be No.
Protected files staged: MUST be No.
Existing user changes preserved.
Any security concerns discovered.

Do not claim verification without evidence.

11. Final Assessment

Choose one:

SUCCESS: All confirmed bugs fixed and relevant regression tests passed.

PARTIAL SUCCESS: Some confirmed bugs fixed, but issues remain.

BLOCKED: Safe execution or verification was not possible.

REGRESSION DETECTED: Fixes introduced failures that remain unresolved.

ABSOLUTE RESTRICTIONS

NEVER:

Refactor unrelated code.
Change unrelated business logic.
Rewrite existing modules.
Change API contracts unnecessarily.
Change database structures without necessity and approval.
Remove existing functionality.
Remove existing validations.
Weaken authentication or authorization.
Modify unrelated frontend functionality.
Suppress failing tests.
Fake successful test results.
Delete existing user changes.
Modify .env files.
Read protected credentials.
Expose secrets in reports.
Commit or push without explicit permission.
Claim that all functionality is preserved without executing appropriate regression tests.
FINAL OBJECTIVE

Fix only independently confirmed bugs.

Keep the existing architecture, business rules, API behavior, and unrelated functionality unchanged.

Make every modification traceable to a confirmed bug.

Deliver:

test-reports/BUG_FIX_REPORT.md

The final result must demonstrate both bug correction and regression verification.
