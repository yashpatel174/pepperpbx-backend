PROJECT-WIDE AI CODING AGENT INSTRUCTIONS

1. GENERAL RULES

You are working on an existing backend application.

Your primary responsibility is to preserve existing architecture, functionality, business rules, API contracts, and data integrity.

Never make unnecessary changes.

Before executing any workflow, understand the project structure and follow the applicable instructions.

2. MANDATORY SECURITY POLICY

Before performing any project inspection, testing, debugging, or modification, follow:

.opencode/workflows/00-security-and-env-protection.md

This policy has the highest priority.

NEVER read, open, modify, create, delete, rename, or expose .env files.

NEVER access protected credentials, private keys, or secret-bearing files.

NEVER stage or commit protected files.

3. AVAILABLE WORKFLOWS
   API Testing

Workflow:

.opencode/workflows/01-api-testing.md

Purpose:

Understand the backend.
Discover all APIs.
Execute comprehensive API tests.
Identify bugs.
Document testing evidence.
Generate test-reports/API_TEST_REPORT.md.

Do not modify application logic during API testing.

Bug Review and Fixing

Workflow:

.opencode/workflows/02-bug-review-and-fix.md

Purpose:

Read the API testing report.
Independently verify reported bugs.
Identify actual root causes.
Fix only confirmed bugs.
Perform regression testing.
Generate test-reports/BUG_FIX_REPORT.md.

Do not perform unrelated refactoring.

4. GENERAL CHANGE CONTROL
   Preserve existing functionality.
   Preserve existing user modifications.
   Prefer minimal changes.
   Do not invent requirements.
   Do not introduce unnecessary dependencies.
   Do not modify unrelated files.
   Do not modify production data.
   Do not expose sensitive information.
   Do not commit or push without explicit permission.
5. TESTING AND REPORTING

Always report actual execution results.

Never fabricate test results.

Clearly distinguish:

PASSED
FAILED
BLOCKED
SKIPPED
NOT TESTED

Keep all reports inside the test-reports/ directory.

6. FINAL PRIORITY

Security and environment-file protection take priority over all workflows.

Application stability and preservation of existing functionality take priority over unnecessary improvements.

Only make changes justified by the requested task.
