# PepperPBX OpenCode Engineering System

A project instruction pack for the existing PepperPBX Express 5 + TypeScript (strict) + MySQL backend.

## Installation

1. Back up your current `AGENTS.md` and `.opencode/` directory.
2. Extract this ZIP into the **backend repository root**.
3. Review `AGENTS.md` and `opencode.jsonc` against the actual repository before enabling the system.
4. Keep the existing application source, package files, migrations, database, and environment files untouched.
5. Start OpenCode from the repository root.

This package contains instructions and report templates only. It does not include application code, dependencies, credentials, migrations, or database data.

## OpenCode layout

- `AGENTS.md`: repository-wide instructions loaded as project guidance.
- `.opencode/agents/`: reusable specialist agents.
- `.opencode/commands/`: reusable slash commands.
- `.opencode/workflows/`: detailed end-to-end workflow prompts.
- `.opencode/rules/`: focused engineering standards.
- `test-reports/templates/`: report templates. Actual reports are created from these templates by workflows.

OpenCode's preferred project locations are `.opencode/agents/<name>.md` and `.opencode/commands/<name>.md`. The Markdown agent body is the agent prompt. Command files provide reusable prompt templates.

## Recommended execution order

1. `/baseline-audit` — read-only project discovery and baseline.
2. `/security-audit` — read-only security review.
3. `/api-inventory` — discover and document existing API contracts.
4. `/test-api` — test without changing application logic.
5. `/fix-confirmed-bugs` — independently verify and fix confirmed defects only.
6. `/regression-test` — verify fixes and surrounding functionality.
7. `/release-readiness` — final read-only release assessment.

For a new endpoint, use `/implement-api` after the design and contract have been approved.

## Important operating model

- `AGENTS.md` is the always-on policy. Workflow files are invoked when their task is requested.
- Specialist agents are helpers, not a substitute for the root policy.
- A report is evidence, not proof by itself. Reproduce findings before fixing.
- If a command, script, test, or tool might access protected files or production data, do not run it until its effects are understood and safe.
- Never claim a check passed unless it was actually executed and its output supports the claim.

## Project facts encoded in this pack

The supplied architecture describes:

- `src/app.ts` for Express composition and `src/server.ts` for bootstrap.
- `src/config/db.ts` for MySQL pool/connection setup.
- `src/routes/index.ts` as route aggregator.
- Feature layers named `*.route.ts`, `*.controller.ts`, `*.service.ts`, `*.types.ts`, and `*.validator.ts`.
- SQL/business logic in services; controllers handle HTTP concerns only.
- `src/middlewares/`, `src/constants/`, `src/utils/`, and `src/validators/`.

These are the target conventions from the supplied architecture. If the checked-out repository materially differs, report the discrepancy and ask before performing architecture-wide moves. Do not silently reshape the project to match a diagram.

## Customization required

Confirm actual npm scripts, test framework, database version, authentication middleware, route prefix, and test-environment strategy from safe source files. Do not invent commands or assume test credentials. No `.env*` file may be opened to perform this confirmation.
