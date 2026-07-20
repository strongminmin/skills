# Formal Task Update Rules

## General Update Procedure

When updating a task artifact:

1. identify the formal task and read its current state
2. preserve existing intent unless the user or parent requirement explicitly changes it
3. update only affected sections where practical
4. add a revision note for material changes
5. determine which downstream artifacts or evidence became stale
6. synchronize state only after artifact updates succeed

Typical dependency chain for a requirement-origin task:

```text
requirement solution -> task -> research -> plan -> todo -> implementation -> test -> review
```

Use the requirement solution only when one exists; standalone tasks start at `task`.

Bugfix may also affect `plan`, `todo`, implementation evidence, tests, and review.

## Target-Phase Semantics

### No explicit phase

If the user provides new information without naming a phase:

- apply it to the next appropriate phase when possible
- complete only one phase
- stop after that phase
- set the next action and ask whether to continue

Do not implicitly execute all later phases.

### Explicit phase

If the user names a target phase:

- treat it as the requested execution target
- heal missing, stale, or insufficient prerequisites first
- execute sequentially through the target
- stop when the target is completed or the workflow becomes blocked

### Existing phase revision

If the named phase already exists:

- treat the request as feedback or revision
- preserve still-valid content
- do not recreate the artifact from scratch unless most of it is invalid
- begin forward reflow when downstream meaning or evidence changes

## Staleness and Impact

A downstream artifact is stale when an upstream change may invalidate its decisions, work, or evidence. Record staleness before relying on the artifact again.

Examples:

- acceptance criteria change -> research, plan, todo, implementation, tests, and review may be affected
- project research changes -> plan and all execution artifacts may be affected
- technical design changes -> todo, implementation, tests, and review may be affected
- implementation deviation -> plan, todo, test scope, and review may be affected
- test-case change alone -> implementation need not change, but test results may become stale
- bugfix changes a contract -> plan, todo, implementation log, tests, and review are affected

Not every upstream edit requires full re-execution. Record why an artifact is unaffected when that decision is non-obvious.

## Forward Reflow

If a task is at a later phase and an upstream phase changes:

1. capture the original highest meaningful phase as the default reflow target
2. update the upstream artifact
3. mark affected downstream phases stale
4. record reflow source, target, reason, and affected phases
5. revise or re-execute affected phases in order
6. restore the task to the original meaningful phase unless the user requested another target
7. clear reflow only when all affected artifacts and evidence are current

Examples:

- current `test`, revise `plan`:
  - revise `plan.md`
  - revise `todo.md`
  - reconcile implementation and `implementation-log.md`
  - refresh test cases and test results
  - stop at a current `test` result
- current `review`, revise `research`:
  - propagate through plan, todo, implementation, test, and review

Do not patch the upstream document and leave downstream state claiming completion against old assumptions.

## Parent Requirement or Source-Spec Changes

For requirement-scoped tasks, a change to the parent PRD, design resource, API contract, answered question, requirement solution, or split-task proposal requires impact analysis.

- Keep the formal task's activation baseline in `status.json.origin` unchanged; when a conditional `source-spec.md` exists, keep it immutable.
- Update `task.md` only after the new task requirement is accepted.
- Record the parent/source revision that caused the change.
- Preserve the activation-time solution baseline; record the accepted current solution revision and changed decision IDs in `task.md`/change history rather than rewriting origin.
- Reflow from the earliest affected task phase.
- Never overwrite active work with a regenerated task proposal.
- If the new split removes, merges, or replaces the task, mark it superseded or create explicit change work; do not delete its history.

## Requirement Changes During a Task

When the accepted task requirement changes:

1. update `task.md`
2. re-evaluate project research
3. revise the technical plan
4. revise executable work items
5. reconcile implementation
6. redesign and rerun affected tests
7. repeat review if prior approval is no longer current

If a question remains unresolved, scope the blocker to affected work. Unaffected work may continue only when doing so cannot create misleading completion claims.

## Dependency Healing

If a requested phase depends on a missing, stale, or insufficient artifact:

- reconstruct or refresh the earliest prerequisite first
- preserve valid existing material
- do not infer completion from filenames
- do not invent execution or test evidence
- report uncertainty that cannot be repaired from available sources

## Bugfix-Triggered Design Synchronization

Update `plan.md` when a fix changes any of the following:

- technical approach
- interface contract
- state machine or control flow
- data model or payload shape
- fallback or error behavior
- boundary assumption
- risk handling strategy

If any change affects shared architecture, ownership, data/state, contracts, cross-task constraints, rollout, or requirement acceptance strategy, update the parent `solution.md` before treating the task plan as current.

When design synchronization is required:

- add a plan revision entry
- update affected todo items
- record the deviation and fix in `implementation-log.md`
- mark prior test/review evidence stale as appropriate

## Retest Rule

Never close a defect merely because code changed.

```text
open -> in_progress -> fixed_pending_retest -> closed
```

After a fix:

- hand the task back to `test`
- rerun the failed case and relevant regression scope
- record retest evidence
- close the defect only if retest confirms the fix
- keep the bugfix loop active while required retest remains

## Status and Write Discipline

- Write or update the durable phase artifact first.
- Validate that the phase completion criteria are met.
- Then update `status.json` to the new current state.
- If an artifact write or validation fails, do not finalize the transition.
- Keep blockers and next action concrete.
- Only the coordinating agent may finalize artifacts and state transitions when multiple agents contribute.

Artifact consistency takes priority over parallel execution speed.
