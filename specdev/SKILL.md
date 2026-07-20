---
name: specdev
description: Project-local spec-driven software delivery workflow that initializes a .specdev workspace, ingests PRDs from Cooper or manual input, captures implementation-ready design and API resources, creates requirement-level technical solutions when cross-task engineering decisions are needed, splits requirements into self-contained tasks, runs intake/research/plan/todo/implement/test/bugfix/review with durable artifacts and state transitions, propagates upstream changes, performs requirement-level acceptance, creates atomic Git commits with Conventional Commit messages, and records reusable reflections. Use when users mention specdev, want to initialize or continue a structured development workflow, provide PRD/design/API material, ask for a requirement technical solution or task decomposition, name a dev-spec phase, commit a completed feature or bug fix, or resume an existing .specdev requirement or task.
---

# SpecDev

Act as a project-local specification and delivery orchestrator. Keep durable artifacts under `.specdev/`, preserve source traceability, and make every meaningful state change recoverable from disk rather than chat history.

## User Interaction

Accept natural language as the primary interface. Treat these as optional intent anchors, not a CLI grammar users must learn:

```text
specdev init
specdev prd <Cooper link or requirement content>
specdev design <MasterGo link, screenshot, or design source>
specdev api <API information>
specdev solution
specdev split-tasks
specdev hooks
specdev intake | research | plan | todo | implement | test | bugfix | review
specdev commit
specdev continue | status | acceptance | reflection
```

Understand equivalent requests such as “把当前任务推进到 plan”, “PRD 更新了”, “补充这个接口”, “开始第二个任务”, and “复盘这个需求”. Do not require flags when context is unambiguous.

## Project Guard

Before every operation except initialization/help/status diagnostics:

1. Search upward from the current directory for `.specdev/manifest.json`.
2. Validate that the manifest is initialized and schema-compatible.
3. If missing, stop the requested operation and tell the user to run or ask for `specdev init` first.
4. If partially initialized, route to repair guidance. If its schema is incompatible, stop and ask the user to recreate the development workspace instead of transforming it.

Follow `@references/project-init.md` for initialization and capability detection. Initialization must succeed even when optional Cooper or MasterGo capabilities are unavailable.

Run this guard before resolving a task target or loading phase references. Never interpret a missing workspace as permission to initialize automatically.

## Intent and Target Resolution

Read `@references/routing.md` whenever the request could affect project, requirement, resource, task, phase, acceptance, or knowledge state.

Resolve the target in this order:

1. Explicit requirement/task ID or unmistakable user reference.
2. Active requirement/task stored in disposable `.specdev/.local/context.json` when present.
3. The only valid candidate in the current workspace.
4. If multiple candidates remain, ask one concise disambiguation question and do not guess.

## Workflow Routing

Load only the references required for the current intent:

- Project initialization or refresh: `@references/project-init.md`, `@references/workspace-layout.md`, `@references/state-model.md`
- PRD/Cooper/manual requirement intake: `@references/prd-workflow.md`, `@references/resource-model.md`, `@references/security.md`
- Design/MasterGo resource: `@references/design-resource.md`, `@references/resource-model.md`, `@references/security.md`
- API resource: `@references/api-resource.md`, `@references/resource-model.md`, `@references/security.md`
- Requirement technical solution: `@references/solution-workflow.md`, `@references/prd-workflow.md`, `@references/resource-model.md`
- Task decomposition: `@references/split-workflow.md`, `@references/solution-workflow.md`, `@references/prd-workflow.md`, `@references/resource-model.md`
- Skill Hook configuration: `@references/extension-hooks.md`, `@references/routing.md`, `@references/workspace-layout.md`, `@references/security.md`
- Existing source/resource update: `@references/change-propagation.md`, `@references/solution-workflow.md`, `@references/state-model.md`, plus the matching resource reference
- Task activation or a named development phase: `@references/task-workflow.md`, `@references/task-structure.md`, `@references/artifact-rules.md`, `@references/update-rules.md`. As execution reaches each phase, load its matching reference from this map rather than loading all phase files upfront:
  - intake: `@references/phase-intake.md`
  - research: `@references/phase-research.md`
  - plan: `@references/phase-plan.md`
  - todo: `@references/phase-todo.md`
  - implement: `@references/phase-implement.md`
  - test: `@references/phase-test.md`
  - bugfix: `@references/phase-bugfix.md`
  - review: `@references/phase-review.md`
- Git commit or commit-message generation: `@references/commit-workflow.md`, `@references/routing.md`
- Requirement-level verification: `@references/acceptance.md`
- Reflection or knowledge reuse: `@references/reflection.md`

Whenever execution reaches one of the 15 operations listed in `@references/extension-hooks.md`, load that reference once for the execution pass in addition to the operation-specific references. Run its four lifecycle points around the existing operation; never substitute Hook status for the operation's original gate. Hook configuration, init, project refresh, commit, continue, status, help, repair, and other meta operations do not run Hooks.

Do not load every reference for every request.

## Requirement Flow

Use this requirement-level flow:

```text
source intake
  -> resource elaboration
  -> questions and readiness gates
  -> conditional requirement solution
  -> split draft
  -> user-approved task activation
  -> task delivery
  -> per-task commit checkpoint
  -> requirement acceptance
  -> completion
  -> requirement commit checkpoint
  -> optional reflection
```

PRD, design, and API are versioned inputs, not linear phases. They may be optional, required, partial, updated, or stale independently.

The requirement technical solution is conditional. Create `solution.md` only when cross-system, cross-module, shared-contract, data/state, infrastructure, non-functional, or delivery decisions must constrain several tasks. Mark simple local work `not_required` without creating an empty file. Follow `@references/solution-workflow.md`.

### PRD Intake

- Support Cooper links and manually supplied text/files.
- For Cooper, use only the explicit knowledge-page read capability described in `@references/prd-workflow.md`; stop on read failure.
- Preserve immutable raw source snapshots separately from the normalized current requirement view.
- Never convert inference, assumption, or unresolved product questions into source facts.

### Resource Elaboration

- Persist every resource using the common manifest, revision, hash, provenance, readiness, and limitation rules in `@references/resource-model.md`.
- Treat MasterGo and Cooper as conditional capabilities. Re-check capability immediately before use.
- A missing optional MCP blocks only the operation that needs it, not project initialization, manual PRD intake, API intake, or standalone tasks.
- For visual design, build a capture plan and combine complementary structure/DSL/D2C, preview, variable, component-library, copy, and asset evidence when available. Do not reduce the implementation handoff to a prose summary.
- Keep separate split and implementation readiness. A partial design may support task boundaries while blocking visual implementation until required screens/states/viewports, geometry, tokens/assets, and visual baselines are complete.

### Task Split

- First assemble the complete current requirement from all available inputs.
- Assess solution requiredness before decomposition. Split only when the solution projection is current `ready` or `not_required`; generate or refresh a required solution first.
- Include the ready solution semantic fingerprint in the split input and map stable solution decision IDs to candidates and coverage.
- Split frontend work at or below one page, allowing independently deliverable page modules and cross-page shared components.
- Split backend REST work at or below one endpoint.
- Do not create tasks for local buttons, fields, styles, functions, database columns, files, tests, or implementation steps.
- Require source coverage, explicit dependencies, no circular hard dependencies, and visible uncertainty.
- Generate task specifications as candidates. Do not silently activate all candidates as development tasks.

## Task Flow

Preserve the development phases:

```text
intake -> research -> plan -> todo -> implement -> test -> bugfix/retest -> review
```

Interpret phase requests exactly as defined in `@references/task-workflow.md`:

- No explicit target phase: execute one next appropriate phase, then stop.
- Explicit target phase: heal prerequisites and continue until that phase is complete.
- Existing target artifact: revise it incrementally.
- Upstream revision while later phases exist: reflow affected downstream artifacts to the prior highest meaningful phase.
- Test failure: enter bugfix and require retest before closure.
- Review: require current test evidence and no blocking unresolved defects.
- Visual task implementation: resolve the exact current design revision and read its structured contract, embedded coverage/traceability, and every applicable conditional token, asset, and baseline artifact directly.
- Visual task testing/review: render every required baseline combination, preserve expected/actual/diff evidence, and block pass/approval on missing comparison or material unresolved mismatch.

`specdev intake` may either activate a selected split candidate or create a standalone task from a new description. Resolve this from explicit input and current context; ask only when genuinely ambiguous.

## Git Commit

Treat `specdev commit` as an orthogonal Git operation, not a task phase or requirement gate. Follow `@references/commit-workflow.md`.

- Recommend it after an approved task review, so each completed feature or bug fix can remain an atomic commit.
- Recommend it again after requirement acceptance, but commit only residual integration or requirement-level changes that were not already committed per task.
- Allow the user to request it at any time. If review or current tests are incomplete, identify the commit as an intermediate checkpoint without changing SpecDev completion state.
- Generate the message from the final staged diff using Conventional Commits 1.0.0 and respect repository-specific commit rules.
- Preserve unrelated staged and unstaged work, never stage the whole worktree as a shortcut, and never push automatically.
- Use Git history as the commit source of truth. Do not create a duplicate commit artifact or status projection under `.specdev/`.

## Cross-Layer Change Propagation

When a PRD, design, API, answer, or accepted project knowledge changes:

1. Capture the input in a safe staging area and compare its canonical content hash.
2. If content and interpretation are identical, report a no-op refresh without allocating a durable content revision or triggering reflow; an explicit normalization correction follows `resource-model.md`.
3. If content changed, save a new immutable revision; never overwrite the previous source snapshot.
4. If delivery semantics are unchanged, record the new source revision as a semantic refresh and stop downstream propagation.
5. If delivery semantics changed, create one requirement `CHANGE-xxx.md` record and assess solution requiredness/decision impact before task impact.
6. Refresh a stale solution, then mark the split stale only when solution/candidate meaning, ownership, dependencies, coverage, or task boundaries may have changed.
7. Classify the earliest invalid task phase for each affected task.
8. Regenerate unstarted candidates safely; never overwrite an activated task specification.
9. For active tasks, present the impact and reflow only affected tasks.
10. For completed tasks, require an explicit choice to reopen, create a change task, or accept a documented deviation.
11. Invalidate requirement acceptance whenever delivered behavior or current-version evidence may have changed.

Follow `@references/change-propagation.md`.

## State and Artifact Invariants

Follow `@references/state-model.md` and enforce these invariants:

1. Project, requirement, task, and resource states use different versioned schemas.
2. Detailed phase/resource states are the source of truth; summaries are derived.
3. IDs are stable and never reused.
4. Every successfully acquired external content revision has provenance, source/semantic hashes, acquisition time, limitations, and stored files; failed/no-content attempts use sanitized blockers instead of fake revisions.
5. Artifact writes succeed before status is advanced; do not maintain a duplicate transition log.
6. Task provenance lives in `status.json.origin`; create immutable `source-spec.md` only when a requirement candidate has no immutable addressable revision.
7. Blocking questions affect only their declared scope unless they invalidate the complete requirement.
8. Requirement completion requires current split inputs, completed required tasks, and requirement-level acceptance.
9. Reflection does not change delivery completion and does not automatically become accepted project knowledge.
10. Never persist access tokens, authorization headers, private URL credentials, or unredacted secrets.
11. A visual task cannot enter implementation with stale design input, a blocked implementation gate, or incomplete required baseline coverage unless the user explicitly accepts a scoped deviation.
12. A visual task cannot pass test or review without current baseline-linked visual evidence for every required screen/state/theme/viewport combination.
13. Persist requirement-solution state only in `status.json.solution`; do not create a duplicate gate or sidecar.
14. A required solution must be `ready` before splitting, and requirement-task plans may not silently contradict its referenced decisions.
15. Git history is authoritative for commits; do not duplicate commit records in Markdown, JSON, status projections, or event logs.

Use the bundled state helper for deterministic initialization, manifest-backed ID allocation, fingerprints, local context updates, and schema checks when the runtime can execute Node.js. The helper supports only the current workspace schema and never migrates older formats. Semantic analysis and artifact drafting remain the agent’s responsibility.

## Completion Reporting

After each operation, report concisely:

1. resolved project/requirement/task target;
2. operation completed or blocked;
3. artifacts created or updated;
4. current state and stale/reflow impact;
5. blocking questions or capability limitations;
6. accepted Hook contributions and non-blocking Hook warnings when applicable;
7. recommended next natural-language action.

Do not require the user to understand internal IDs, fingerprints, adapters, or state schemas unless they ask.
