# Prompt: Audit the OpenCode Instruction System

Read `AGENTS.md`, `.opencode/README.md`, every file under `.opencode/rules/`, every file under `.opencode/workflows/`, and the prompt library under `prompts/`.

Follow the security rules before inspecting anything. Never read, print, parse, modify, create, delete, rename, move, stage, commit, or expose `.env*` files or protected credential material.

Audit the instruction system for:

1. Missing or broken file references.
2. Contradictions and conflicting requirements.
3. Duplicate policies that should have one authoritative source.
4. Incorrect folder/file naming requirements.
5. Missing architecture, validation, security, MySQL, transaction, testing, or reporting guidance.
6. Workflow gaps and unclear approval boundaries.
7. Prompts that conflict with the permanent rules.

Do not modify application source code. Do not weaken security rules. Make only necessary instruction-document corrections if explicitly authorized; otherwise report proposed changes.

Create `test-reports/OPENCODE_INSTRUCTION_AUDIT.md` with findings, severity, exact file references, and recommendations. Do not claim a rule is enforced by the runtime unless it is actually enforced.
