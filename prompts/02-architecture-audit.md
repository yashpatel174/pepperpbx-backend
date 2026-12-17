# Prompt: Verify the Existing PepperPBX Architecture

Follow `AGENTS.md` and `.opencode/workflows/05-code-review.md`. Read the relevant architecture, naming, security, and TypeScript rules first.

Audit the existing backend architecture against the documented structure:

- routes
- controllers
- services
- validators
- types
- middleware
- config
- constants
- utilities
- application bootstrap and route registration

Trace representative existing APIs end-to-end. Verify where SQL, business logic, validation, authentication, authorization, and error handling actually live.

Do not modify application source, schema, migrations, environment files, or credentials. Preserve all existing working-tree changes.

Create `test-reports/ARCHITECTURE_AUDIT_REPORT.md` with:

- actual observed folder structure
- verified request execution flow
- deviations from project instructions
- exact file/function references
- severity and impact
- recommendations
- areas not inspected or not verifiable

Do not refactor or automatically correct deviations.
