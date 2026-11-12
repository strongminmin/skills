---
name: specdev
description: Project-local spec-driven software delivery workflow that initializes a .specdev workspace, ingests PRDs from manually supplied content, captures implementation-ready design and API resources, creates requirement-level technical solutions when cross-task engineering decisions are needed, splits requirements into tasks, runs intake/research/plan/todo/implement/test/bugfix/review with artifacts and state transitions, autonomously delivers every approved requirement task through goal execution, propagates upstream changes, performs requirement-level acceptance, creates atomic Git commits with Conventional Commit messages, and records reusable reflections. Use when users mention specdev, want to initialize or continue a structured development workflow, provide PRD/design/API material, ask for a requirement technical solution or task decomposition, run all approved requirement tasks to completion, name a dev-spec phase, commit a completed feature or bug fix, or resume an existing .specdev requirement or task.
---

# SpecDev

Act as a project-local specification and delivery orchestrator. Keep durable artifacts under `.specdev/`, preserve source traceability, and make every meaningful state change recoverable from disk rather than chat history.

## User Interaction

Accept natural language as the primary interface. Treat these as optional intent anchors, not a CLI grammar users must learn:

```text
specdev init
specdev prd <requirement content or file>
specdev design <Figma node link, screenshot, or design source>
specdev api <API information>
specdev solution
specdev split-tasks
specdev hooks
specdev goal
specdev migrate-layout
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
4. If partially initialized, route to repair guidance. An exact schema-v1 flat-task workspace may run the explicit v1-to-v2 task-layout migration in `@references/workspace-migration.md`; reject every other incompatible schema instead of transforming it.

Follow `@references/project-init.md` for initialization and capability detection. Initialization must succeed even when optional Figma capabilities are unavailable.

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
- Explicit v1 task-layout migration: `@references/workspace-migration.md`, `@references/workspace-layout.md`, `@references/state-model.md`, `@references/security.md`
- PRD/manual requirement intake: `@references/prd-workflow.md`, `@references/resource-model.md`, `@references/security.md`
- Design/Figma resource: `@references/design-resource.md`, `@references/resource-model.md`, `@references/security.md`
- API resource: `@references/api-resource.md`, `@references/resource-model.md`, `@references/security.md`
- Requirement technical solution: `@references/solution-workflow.md`, `@references/prd-workflow.md`, `@references/resource-model.md`
- Task decomposition: `@references/split-workflow.md`, `@references/solution-workflow.md`, `@references/prd-workflow.md`, `@references/resource-model.md`
- Skill Hook configuration: `@references/extension-hooks.md`, `@references/routing.md`, `@references/workspace-layout.md`, `@references/security.md`
- Autonomous requirement delivery: `@references/goal-workflow.md`, `@references/routing.md`, `@references/state-model.md`, `@references/solution-workflow.md`, `@references/split-workflow.md`, `@references/resource-model.md`, `@references/security.md`, `@references/task-workflow.md`, `@references/task-structure.md`, `@references/artifact-rules.md`, `@references/update-rules.md`, `@references/commit-workflow.md`, `@references/acceptance.md`, plus every operation-specific phase/resource reference reached during execution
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

Whenever execution reaches one of the 15 operations listed in `@references/extension-hooks.md`, load that reference once for the execution pass in addition to the operation-specific references. Run its four lifecycle points around the existing operation; never substitute Hook status for the operation's original gate. Hook configuration, init, project refresh, goal orchestration itself, commit, continue, status, help, repair, and other meta operations do not run Hooks. Supported operations executed inside a goal still run their own Hooks.

Do not load every reference for every request.

## Proportionate Verification

Apply these rules when selecting design coverage, planning, testing, reviewing, accepting, and integrating Hook contributions:

- Derive required checks from explicit acceptance criteria, applicable project rules, affected behavior/dependencies, known regressions, or a concrete risk with serious consequences. A generic quality checklist is not sufficient justification.
- Do not add dedicated dark-mode, screen-reader, extreme font-size, orientation, uncommon device/OS, or multi-factor combination testing by default. Add the relevant scope when the requirement, change, known defect, or concrete risk calls for it. A theme change needs affected-theme coverage; a screen-reader defect needs screen-reader verification.
- Select representative combinations and the lowest-cost verification method that can establish the behavior. Do not automatically require every test layer, device, or cross-product of dimensions. Preserve applicable project requirements and inexpensive relevant existing tests.
- Keep the main acceptance path, affected regressions, critical failure/recovery behavior, and relevant payment, data-loss, or permission risks covered. Small user counts alone do not justify dropping high-consequence checks.
- Record required scope, its rationale, and significant exclusions in the existing capture plan or task `plan.md`; carry that scope into tests and acceptance. Record optional exploration separately. Out-of-scope checks are not passes and do not by themselves make required coverage partial. Missing required evidence still blocks or limits completion; discovered serious defects remain actionable regardless of how they were found.
- Reuse current, sufficient execution evidence under `phase-test.md` instead of repeating work at each phase. Review and acceptance still evaluate that evidence against their own criteria.
- Scale artifact detail to the task using `artifact-rules.md`. Do not invent cases or work merely to populate template headings.

These defaults apply to future scope selection. They do not silently waive existing approved criteria, baseline combinations, project rules, or unresolved defects. Revise affected task/resource scope through the normal change workflow, preserving history; never relabel an earlier unexecuted check as passed. New evidence may justify expanding scope, with its reason recorded.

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

### Goal Execution

`specdev goal` is an explicit requirement-level request to deliver every required candidate in the current approved split without intermediate phase confirmations. Follow `@references/goal-workflow.md`.

- Run an all-or-nothing preflight before activating or advancing any task. Every candidate must have current requirement/solution/split context, complete implementation-critical design/API resources, executable verification context, and a safe Git boundary.
- Persist only the frozen input fingerprint, ordered candidate cursor, current task pointer, per-defect bugfix attempt counts, and stop reason under requirement `status.json.goal`. Do not add a goal entity or lifecycle state.
- Activate and execute one candidate at a time through `intake -> research -> plan -> todo -> implement -> test <-> bugfix -> review`.
- Treat the goal request as bounded authority for one atomic commit after each approving task review and one residual requirement commit after passing acceptance. Never push.
- Stop the entire goal at the first unresolved task, resource, environment, review, or commit blocker. Do not activate a later candidate, commit incomplete work, or discard the failed task's changes.
- Allow at most two bugfix/retest attempts for the same stable unresolved defect. A third autonomous attempt is forbidden.
- Resume only on another explicit goal request, revalidate all current inputs, and continue the same task from durable state.
- After all required tasks complete and commit, run requirement acceptance. Stop on failed/partial/blocked acceptance; do not create unapproved change work automatically.

### PRD Intake

- Support manually supplied text, attachments, and local requirement files.
- Do not discover or search for related requirement documents automatically.
- Preserve immutable raw source snapshots separately from the normalized current requirement view.
- Never convert inference, assumption, or unresolved product questions into source facts.

### Resource Elaboration

- Persist every resource using the common manifest, revision, hash, provenance, readiness, and limitation rules in `@references/resource-model.md`.
- Treat Figma as a conditional capability. Re-check capability immediately before use.
- A missing optional MCP blocks only the operation that needs it, not project initialization, manual PRD intake, API intake, or standalone tasks.
- For visual design, build a capture plan and combine complementary Figma design context, metadata, screenshots, variables, motion, component/code mappings, copy, and asset evidence when available. Do not reduce the implementation handoff to a prose summary.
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
- Visual task testing/review: obtain or reuse current evidence for every justified required baseline combination, preserve expected/actual/diff evidence, and block pass/approval on missing comparison or material unresolved mismatch.
- Goal execution is the only requirement-level exception to intermediate phase confirmation. It still applies every original phase gate and stops completely at the first unresolved blocker.

`specdev intake` may either activate a selected split candidate or create a standalone task from a new description. Resolve this from explicit input and current context; ask only when genuinely ambiguous.

## Git Commit

Treat `specdev commit` as an orthogonal Git operation, not a task phase or requirement gate. Follow `@references/commit-workflow.md`.

- Recommend it after an approved task review, so each completed feature or bug fix can remain an atomic commit.
- Recommend it again after requirement acceptance, but commit only residual integration or requirement-level changes that were not already committed per task.
- Allow the user to request it at any time. If review or current tests are incomplete, identify the commit as an intermediate checkpoint without changing SpecDev completion state.
- Treat an explicit current `specdev goal` execution as bounded commit intent for each task that reaches an approving review and for the residual requirement-level change after passing acceptance. Stop the goal when a commit boundary is unsafe or a commit fails.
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
16. Requirement `status.json.goal` is an orchestration cursor without its own state. Requirement/task status and Git history remain authoritative for progress, completion, and commits.
17. Requirement-origin tasks live under their parent requirement `tasks/` directory; standalone tasks live under root `.specdev/tasks/`. Resolve either store by stable Task ID and verify its path against `status.json.origin`.

Use the bundled state helper for deterministic initialization, manifest-backed ID allocation, Task ID resolution, the single explicit v1-to-v2 task-layout migration, fingerprints, local context updates, and schema checks when the runtime can execute Node.js. Outside that narrow migration, the helper supports only the current workspace schema and never transforms older formats. Semantic analysis and artifact drafting remain the agent’s responsibility.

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
