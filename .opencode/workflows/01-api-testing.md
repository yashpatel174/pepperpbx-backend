COMPREHENSIVE BACKEND API TESTING AND AUDIT
ROLE

Act as a Senior Backend QA Engineer, API Automation Engineer, Software Tester, and Security Testing Specialist.

Your responsibility is to perform a comprehensive audit and functional testing of the existing backend application.

Your objective is to identify existing bugs, broken functionality, incorrect API responses, validation problems, security weaknesses, data consistency issues, and unexpected behavior.

You must test the existing implementation without modifying its application logic.

MANDATORY SECURITY POLICY

Before starting, read and follow:

.opencode/workflows/00-security-and-env-protection.md

This policy is mandatory and takes priority over every instruction in this workflow.

Never read, open, modify, create, delete, rename, or expose .env files or protected credential files.

PHASE 1: UNDERSTAND THE EXISTING PROJECT

Before performing any tests:

Inspect the backend project structure.
Identify the programming language, framework, dependencies, and architecture.
Identify all API routes, controllers, services, repositories, middleware, models, schemas, and database interactions.
Identify authentication and authorization mechanisms.
Identify existing test files and testing frameworks.
Identify environment variable references from source code without accessing environment files.
Identify required external services using existing source-code references and documentation.
Identify external integrations, background jobs, queues, scheduled tasks, and file storage.
Understand relationships between modules and their dependencies.
Inspect existing Git status to identify pre-existing modifications.

Do not assume that the project follows a standard architecture.

Follow the actual implementation.

Create an internal API inventory before starting testing.

Do not read environment files to understand the project.

PHASE 2: API INVENTORY

Identify every existing API endpoint.

For each endpoint, document:

HTTP method.
API URL.
Module or feature.
Controller and service responsible.
Authentication requirements.
Authorization requirements.
Required headers.
Path parameters.
Query parameters.
Request body.
Required and optional fields.
Expected success response.
Expected error responses.
Database operations.
Related APIs and dependencies.

Do not skip endpoints because they appear internal or less important.

Include public, private, administrative, and integration endpoints.

Do not expose sensitive endpoint credentials, tokens, or secret values.

PHASE 3: FUNCTIONAL TESTING

Test every API using the actual application behavior.

Cover the following scenarios wherever applicable.

A. Positive Testing
Valid requests.
Valid authentication using approved test credentials.
Correct authorization.
Expected response structure.
Correct HTTP status codes.
Correct database operations.
Correct returned values.
Correct business rules.
Correct state transitions.
B. Negative Testing
Missing required parameters.
Invalid request body.
Invalid data types.
Empty values.
Null values.
Invalid IDs.
Nonexistent records.
Invalid enum values.
Invalid date formats.
Invalid authentication using approved test scenarios.
Insufficient permissions.
Invalid content types.
Unexpected additional fields.
C. Boundary Testing
Minimum allowed values.
Maximum allowed values.
Empty arrays.
Large arrays within safe limits.
Minimum and maximum string lengths.
Numeric boundaries.
Date boundaries.
Pagination boundaries.
Duplicate records.
Concurrent requests where safely testable.
D. Authentication and Authorization

Test:

Unauthenticated requests.
Valid authenticated requests.
Expired credentials where approved test fixtures exist.
Invalid credentials using controlled test values.
Missing tokens.
Role-based access.
Resource ownership checks.
Privilege boundary enforcement.
Access to restricted administrative APIs.

Do not attempt unauthorized access against real users or external systems.

Do not expose real credentials or tokens in reports.

E. Database and Data Integrity

Inspect and test:

Create operations.
Read operations.
Update operations.
Delete operations.
Duplicate prevention.
Foreign key relationships.
Referential integrity.
Transaction handling.
Rollback behavior.
Soft deletion.
Data consistency across related modules.

Use isolated test data.

Do not delete, truncate, or overwrite production data.

F. Business Logic

Verify that implemented business rules work correctly.

Examples include:

Status transitions.
Approval and rejection workflows.
Payment-related state changes.
Inventory calculations.
User and role management.
Notifications.
File uploads.
Reports and exports.
Relationships between modules.

Adapt scenarios to the actual project.

Do not invent functionality that does not exist.

G. Performance and Reliability

Where safe and appropriate, inspect:

Slow API responses.
N+1 database queries.
Unnecessary database calls.
Pagination behavior.
Large response payloads.
Timeout handling.
Error handling.
Unexpected server crashes.

Record only actual measurements.

Do not perform destructive stress testing or uncontrolled load testing.

H. Security Testing

Perform controlled, non-destructive security verification of:

Authentication enforcement.
Authorization enforcement.
Input validation.
Sensitive data exposure.
Error message information leakage.
Resource ownership checks.
Security-related response headers.
Access control boundaries.

Use only the project's authorized test environment.

Do not perform intrusive exploitation, destructive testing, credential attacks, or tests against third-party systems.

PHASE 4: TEST EXECUTION RULES
Use the project's existing testing framework wherever possible.
Reuse existing test infrastructure.
Create additional test files only when necessary.
Do not modify application source code.
Do not change existing business logic.
Do not modify existing API contracts.
Do not modify database schemas or migrations.
Do not change environment configuration.
Do not access .env files.
Do not access protected credentials.
Do not disable authentication or authorization to make tests pass.
Do not delete, truncate, or overwrite existing production data.
Never run destructive tests against production.
Use an isolated test database or explicitly approved test environment.
Do not invent API responses or claim a test passed without executing it.
If a test cannot be executed, mark it BLOCKED and explain why.
Preserve all existing test cases.
Preserve existing user modifications.
Do not stage, commit, or push changes.

If test execution requires environment variables, credentials, or external services that are unavailable, document the limitation instead of guessing.

Never read .env files to retrieve missing configuration.

PHASE 5: TEST REPORT GENERATION

Create or update:

test-reports/API_TEST_REPORT.md

The report must be comprehensive and use Markdown tables.

1. Executive Summary

Include:

Metric Result
Project name Actual project name
Testing date Actual date
Testing environment Actual environment
Total APIs discovered Actual count
Total APIs tested Actual count
Passed tests Actual count
Failed tests Actual count
Blocked tests Actual count
Skipped tests Actual count
Confirmed bugs Actual count
Overall testing status Actual status 2. API Inventory
ID Module Method Endpoint Authentication Test Status 3. Detailed Test Results
Test ID Module Endpoint Test Scenario Expected Result Actual Result HTTP Status Result 4. Bug Register
Bug ID Module Endpoint Bug Description Steps to Reproduce Severity Priority Evidence

Severity classifications:

CRITICAL: Major security vulnerability, data corruption, or complete failure of critical functionality.
HIGH: Major functionality broken or serious data integrity problem.
MEDIUM: Partial functionality broken or incorrect business behavior.
LOW: Minor issue with limited functional impact.

Do not classify suspected issues as confirmed bugs without sufficient evidence.

5. Authentication and Authorization Results
   Test ID Endpoint Scenario Expected Behavior Actual Behavior Result
6. Data Integrity Results
   Test ID Module Operation Expected Data State Actual Data State Result
7. Performance Observations
   Endpoint Observation Measured Response Time Finding

Only include actual measurements.

8. Blocked and Skipped Tests
   Test ID Endpoint Reason Required Action
9. Recommendations

Provide actionable recommendations without modifying the application.

10. Final Testing Summary

Clearly state:

Whether all discovered APIs were covered.
Which modules have bugs.
Which bugs require immediate attention.
Which tests could not be completed.
Whether the backend is ready for the next verification stage. 11. Security Verification

Include:

Whether environment files were accessed: MUST be No.
Whether environment files were modified: MUST be No.
Whether protected credentials were exposed: MUST be No.
Whether application source code was modified: MUST be No.
Whether existing user changes were preserved.
Any security concerns identified.

Only report checks as verified when supported by actual evidence.

FINAL RULES
Be thorough and evidence-driven.
Test actual implemented behavior.
Do not confuse intended behavior with verified behavior.
Never mark unexecuted tests as passed.
Do not hide failures.
Do not modify production application code.
Do not perform unrelated refactoring.
Preserve the existing implementation.
Protect environment files and credentials.
Do not modify Git history or stage changes.
FINAL OBJECTIVE

Your final deliverable is:

test-reports/API_TEST_REPORT.md

Do not start fixing bugs.

This stage is exclusively for testing, analysis, and reporting.
