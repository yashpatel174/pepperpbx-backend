# PepperPBX OpenCode Workflow Guide

## 1. What this workflow system does

This system provides a security-first, evidence-based OpenCode instruction pack for the PepperPBX Express/TypeScript/MySQL backend. It separates work into: project audit, API testing, independent bug verification, controlled bug fixing, and regression verification. It is designed to preserve existing architecture, business logic, API contracts, data integrity, and user changes.

## 2. How `AGENTS.md` works

`AGENTS.md` (repo root) is the always-on project instruction file for OpenCode. It defines role, architecture, TypeScript rules, DB/query rules, security/change-control constraints, testing/reporting standards, and references the three workflows. OpenCode project guidance can also be provided via `.opencode/rules/*.md` (this repo's `opencode.jsonc` includes that pattern) and global/project `AGENTS.md` discovery per OpenCode rules.

## 3. How workflow Markdown files are used

The three core workflows under `.opencode/workflows/` are detailed operating procedures:

- `00-security-and-env-protection.md` — mandatory policy, highest priority.
- `01-api-testing.md` — discover/test/audit APIs; no bug fixes.
- `02-bug-review-and-fix.md` — verify bugs, fix only confirmed bugs, regress.

Agents/commands reference these files. The security workflow must be followed before any other action.

## 4. How agents work

Agents are Markdown files in `.opencode/agents/` with YAML frontmatter (at minimum `description`; `mode: subagent` used here). The Markdown body is the agent prompt. OpenCode supports primary/subagent modes and agent configuration; this project uses read-only/test/fix separation to reduce risk.

Project-specific caveat: this environment's installed OpenCode config schema (`opencode.jsonc` here only declares schema + instructions) was not exhaustively validated against runtime agent loading because OpenCode runtime execution was not performed in this task. Agent files follow the documented Markdown agent pattern, but runtime availability should be verified with the installed OpenCode version.

## 5. How commands work

Commands are Markdown files in `.opencode/commands/` with YAML frontmatter (`description`, optional `agent`/`model`/`subtask`). The filename becomes the slash command name (e.g., `api-test.md` => `/api-test`). The body is the prompt template.

Supported-by-docs conventions used: `description`, `agent`. No unsupported fields were added. Runtime invocation was not executed here; mark as NOT VERIFIED until run in the target OpenCode install.

## 6. How security restrictions are enforced

- Security workflow is referenced by `AGENTS.md`, every agent, every command, and this guide.
- Hard rules: never read/open/print/modify `.env*` or protected credentials/keys/tokens; never expose secret values; never use indirect extraction.
- Git safety: inspect status, preserve user changes, no destructive reset/clean, no force-add/commit/push of protected files, no commit/push without explicit permission.
- DB safety: no destructive tests on unidentified/prod DB; use isolated/approved data; clean up only test-created rows; prefer rollback.
- Reports must redact secrets and mark unavailable evidence as BLOCKED/NOT TESTED.

## 7. How API testing works

Use `/api-test` (api-tester) after project audit. Workflow `01-api-testing.md` requires: understand project, discover all real endpoints, assign API IDs, test positive/negative/boundary/auth/authz/CRUD/DB integrity/idempotency/perf/query/security safely, classify results, assign Bug IDs, and write `test-reports/API_TEST_REPORT.md`. No app bug fixes.

## 8. How bug verification works

Use `/bug-review` (bug-investigator) only after `API_TEST_REPORT.md` exists. For every Bug ID: reproduce safely, trace full flow, perform root-cause + dependency/impact analysis, classify (CONFIRMED/NOT REPRODUCIBLE/FALSE POSITIVE/NEEDS CLARIFICATION/BLOCKED). No fixes during review.

## 9. How controlled bug fixing works

Use `/bug-fix` (bug-fixer) only for CONFIRMED bugs. Apply smallest safe change, preserve contracts/architecture/behavior, keep Bug ID traceability, add focused regression tests, and request approval for schema/index/contract/auth-architecture/dependency changes. Update `BUG_FIX_REPORT.md`.

## 10. How regression testing works

Use `/regression-test` (regression-tester). Re-test original bug, run relevant existing tests, run available build/type-check/lint commands, verify related unaffected areas, record actual outcomes. Never fabricate PASS.

## 11. How reports are generated

Reports live in `test-reports/`. Templates/conventions are in `test-reports/README.md`. Use real evidence only; include commands, status codes, redacted request/response summaries, and file references. Use required status labels.

## 12. How to execute each stage

1. `/project-audit` — read-only baseline.
2. `/api-test` — creates/updates `API_TEST_REPORT.md`.
3. `/bug-review` — verifies report bugs (no fixes).
4. `/bug-fix` — fixes CONFIRMED bugs only.
5. `/regression-test` — verifies fixes; updates `BUG_FIX_REPORT.md`.

Manual equivalent: invoke the same agent/command and follow the referenced workflow file.

## 13. How to extend the workflow

- Add a new workflow under `.opencode/workflows/NN-name.md` and reference `00-security-and-env-protection.md`.
- Add matching agent/command Markdown files using supported OpenCode frontmatter.
- Update `.opencode/README.md`, `documentation/OPENCODE_WORKFLOW_GUIDE.md`, and `test-reports/README.md`.
- Keep security/DB/change-control rules consistent across all files.

## 14. Troubleshooting

- **Missing API report**: do not start bug fix; run `/api-test` first.
- **Missing credentials/env**: mark BLOCKED; never read `.env*` or secrets.
- **DB safety unknown**: mark destructive/integrity-write tests BLOCKED.
- **Command/agent not loading**: verify OpenCode version supports `.opencode/agents` and `.opencode/commands` Markdown formats and frontmatter keys; check `opencode.jsonc`/global config; restart/reload OpenCode only if needed for discovery issues (config content changes are hot-reloaded in supported versions, but file discovery may vary by version).
- **Conflicting instruction**: security policy wins.

## Verified vs project-specific

- Verified by OpenCode docs (skill reference): agents/commands are Markdown files with YAML frontmatter; commands in `.opencode/commands/`; agents in `.opencode/agents/`; `opencode.jsonc` supports schema/instructions; config is hot-reloaded.
- Project-specific convention: the exact five-agent/five-command workflow, report filenames, Bug/API ID scheme, and PepperPBX layer rules. These are repository conventions, not OpenCode built-ins.
