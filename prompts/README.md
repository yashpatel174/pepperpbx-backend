# PepperPBX OpenCode Prompt Library

These prompts are ready to paste into OpenCode. They select the corresponding workflow and require the agent to read the project instructions first.

## Recommended order for initial setup

1. `01-instruction-audit.md`
2. `02-architecture-audit.md`

## Daily development prompts

- `03-develop-new-api-or-feature.md`
- `04-test-all-or-selected-apis.md`
- `05-review-and-fix-reported-bugs.md`
- `06-read-only-code-review.md`
- `07-controlled-refactoring.md`

## Usage

Paste the complete prompt into OpenCode and replace bracketed placeholders such as `[FEATURE NAME]` or `[ENDPOINT]` with the task details.

Prompts do not grant permission to bypass the security policy, access `.env*`, modify database schema, deploy, commit, or perform destructive operations. Explicit approval remains required wherever the rules say so.
