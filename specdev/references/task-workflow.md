# Formal Task Workflow

This document defines how `specdev` runs formal engineering tasks after project initialization. Requirement-origin tasks use their parent requirement `tasks/` directory; standalone tasks use root `.specdev/tasks/`.

- A requirement-origin task records its parent requirement, candidate, immutable source reference, and fingerprint in `status.json.origin`.
- When a requirement solution exists, the task also records its activation-time solution revision/fingerprint and keeps referenced decision IDs in `task.md`.
- A standalone task records `origin.kind=standalone` in `status.json` and creates no provenance sidecar.

A task proposal produced by requirement splitting is not yet a formal task. The `intake` phase promotes an approved proposal into a formal task workspace, captures a stable source snapshot, and initializes task state.

## Canonical Phase Order

```text
intake -> research -> plan -> todo -> implement -> test -> review
                                                    |
                                                    v
                                                 bugfix
                                                    |
                                                    +----> test (retest)
```

`bugfix` is a conditional loop phase. It is not a required pending phase for a task whose tests pass, and it never replaces retest.

`commit` is not part of this phase graph. It is a Git checkpoint that is recommended after an approving review and may also be requested earlier. A successful commit never substitutes for test or review evidence and never advances task state.

## Task Selection

Before running a task phase:

1. Verify that `.specdev/manifest.json` exists and uses a supported schema version.
2. Resolve a single formal task by explicit task ID or path. For an ID, use the bundled resolver across both canonical stores.
3. If the user omitted the task ID, use a valid selected task from `.specdev/.local/context.json` when it exists and fits the request.
4. Otherwise infer it only when exactly one active task is unambiguous from the request and workspace.
5. If multiple tasks could match, stop and ask the user to identify the task. Never select the most recently modified task as a fallback.
6. Read the task's `status.json` and all artifacts required by the requested phase before changing state.

Formal task IDs use the project-global task sequence and do not collide across requirements. The stable ID is authoritative even if a display slug changes; `status.json.origin` is authoritative for parent/candidate linkage.

## Operating Modes

Infer one of the following modes from the request and persisted state:

- `start-task`: create a formal task through `intake`
- `continue-task`: advance an existing task by one appropriate phase
- `run-phase`: execute through an explicitly requested target phase
- `update-task`: revise an existing phase artifact
- `repair-task`: reconstruct missing or inconsistent prerequisites without inventing completion evidence
- `reflow-task`: propagate an upstream revision through affected downstream phases
- `goal-task`: execute one requirement candidate autonomously through review under the current requirement goal cursor

## Phase Routing

### No explicit target phase

When the user does not name a phase:

1. Execute only the next appropriate phase.
2. Complete or block that phase based on its real completion criteria.
3. Set the workflow to `waiting_user_confirmation` after successful completion.
4. Record the recommended next phase in `status.json`.
5. Stop and ask whether to continue.

Do not run the whole task workflow merely because enough information is available.

### Explicit target phase

When the user names a target phase:

1. Record the requested target in `status.json`.
2. Find the earliest missing, stale, or insufficient prerequisite.
3. Heal or execute prerequisites in canonical order.
4. Continue without intermediate confirmation until the requested target is completed or the workflow becomes blocked.
5. Clear the requested target after it is reached or the execution pass is abandoned.

Examples:

- target `plan`: run or repair `intake -> research -> plan`
- target `implement`: run or repair through `todo`, then implement
- target `test`: run or repair through implementation, then test
- target `review`: testing must first satisfy the review gate

An explicit target does not authorize skipping missing reasoning, implementation, or verification evidence.

### Existing phase requested

If the requested phase already has an artifact:

- treat the request as an incremental revision, not recreation
- preserve still-valid content
- update only impacted sections
- record material changes in the artifact's revision history
- start forward reflow when the revision invalidates downstream work

### Continue requests

Requests such as "continue", "next", or "keep going" without a named target advance exactly one phase from the persisted task state. A previous explicit target does not remain active after that execution pass.

### Goal execution

`specdev goal` is the only requirement-level mode that proceeds through multiple task phases and multiple approved candidates without intermediate confirmation. Follow `goal-workflow.md`.

- Apply every original phase input/output gate and heal prerequisites in canonical order.
- Stop the complete goal on the first unresolved blocker; do not advance another candidate.
- Allow at most two bugfix/retest attempts for one stable unresolved defect.
- Require another explicit `specdev goal` request to resume. A generic continue request advances only one task phase and carries no autonomous commit authority.

## Dependency Healing

A later phase may run only when its prerequisites are present, current, and sufficient. When prerequisites are missing or stale:

1. mark the affected phase state accurately
2. reconstruct or refresh the earliest prerequisite
3. continue toward the requested target if one exists

File existence alone is not evidence that a phase completed. Completion requires the artifact content and phase gate described by the corresponding phase reference.

When repairing an inconsistent task, preserve valid evidence and report uncertainty. Do not infer successful tests, completed implementation, or approval from filenames or chat history.

## Visual Task Gate

For a task that references a visual implementation contract:

1. Resolve the exact current design resource/revision and required screen/state/theme/viewport/baseline IDs before `plan`, `implement`, `test`, or `review`. Select scope under `SKILL.md` Proportionate Verification; do not infer a full cross-product matrix from the dimensions listed here.
2. Allow research and safe planning with disclosed partial design evidence, but block `implement` when the design implementation gate is not `pass`, required coverage is incomplete, or the referenced revision is stale.
3. Require `implement` to read the structured design contract and baselines directly rather than depending only on task/plan prose.
4. Require `test` and `review` to use current expected/actual/diff evidence for every required baseline combination.
5. Treat missing required comparison as `blocked` or `partial`; treat material mismatch as a defect and enter bugfix/retest.

An explicit user-approved deviation may waive only named visual dimensions/baselines for named tasks. Persist the decision and risk; never interpret a general request to continue as a waiver.

## Forward Reflow

When an upstream phase changes after the task has progressed:

1. preserve the original highest meaningful phase as the default reflow target
2. record the reflow source, target, reason, and affected phases
3. mark affected downstream phases or artifacts as stale before relying on them
4. revise or re-execute affected phases in dependency order
5. stop when the original meaningful phase has been restored, unless the user requested a different target
6. clear reflow state only after all affected artifacts and evidence are current

Typical impact chain:

```text
task/intake -> research -> plan -> todo -> implement -> test -> review
```

Not every revision invalidates every downstream phase. Record the impact decision and preserve unaffected evidence. However, never leave an artifact silently stale.

If the parent requirement, requirement solution, source task specification, design resource, API contract, or answered open question changes, first determine whether the formal task boundary, referenced solution decisions, or acceptance criteria changed. Affected formal tasks must reflow from the earliest impacted task phase. Do not overwrite an in-progress task with a newly split proposal.

## Test and Bugfix Loop

Testing produces a conclusion of `passed`, `failed`, `blocked`, or `partial`.

- `passed`: the task may enter review if all review gates are satisfied
- `failed`: record defects and enter bugfix
- `blocked`: keep the task blocked with a concrete reason and required action
- `partial`: record unexecuted scope; do not treat it as passed by default

Bug lifecycle:

```text
open -> in_progress -> fixed_pending_retest -> closed
```

A code change may move a bug to `fixed_pending_retest`, never directly to `closed` without retest evidence. A bugfix pass returns the task to `test`; only retest may close the defect and establish a current passing test result.

If a fix changes the technical approach, interface contract, state flow, data shape, fallback behavior, boundary assumption, or risk strategy, synchronize `plan.md`, update affected todo items, and reflow verification evidence.

## Review and Completion Gate

Review may start only when:

- required testing is current and sufficiently converged
- no critical or high-severity unresolved defect blocks delivery
- no defect is waiting for required retest
- the bugfix loop is inactive
- no required upstream or downstream artifact remains stale

A formal task becomes completed only after review records an approving conclusion and all blocking follow-ups are resolved or explicitly moved into separately tracked work. Requirement-scoped task completion does not by itself complete the parent requirement; requirement-level aggregation and acceptance are separate concerns.

After task completion, recommend `specdev commit` for the atomic feature or bug fix. Do not make the commit a completion gate, and do not create it without explicit commit intent. Follow `@references/commit-workflow.md` for staging boundaries, Conventional Commit messages, and the post-commit next action.

During a current goal execution, the explicit goal request supplies bounded commit intent. Run the commit workflow after approving review and do not advance the goal cursor until the commit succeeds or proves a safe no-op. A commit blocker stops the entire goal.

## Failure and Stop Behavior

When a phase cannot complete:

1. preserve all successfully produced evidence
2. do not mark the phase completed
3. record the blocker, affected scope, and recovery action in `status.json`
4. use `waiting_user_confirmation` when a user decision is required
5. use `blocked` for tool, access, environment, dependency, or execution blockers
6. stop at the blocked boundary rather than manufacturing downstream artifacts

When the task is running under `specdev goal`, also persist the stopped goal cursor/reason in the parent requirement and do not activate or advance any later candidate.

Artifact writes must succeed before the corresponding status transition is finalized. Only the coordinating agent may finalize task artifacts and state transitions when multiple agents contribute.
