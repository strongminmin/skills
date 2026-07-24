# Phase: Bugfix

## Purpose

Resolve recorded test defects, synchronize engineering artifacts when the fix changes design, and return the task to test for mandatory retest.

Bugfix is a conditional loop phase, not a terminal phase and not a required phase for tasks with passing tests.

## Inputs

Read:

- `bug-list.md`
- `test-report.md`
- `test-cases.md`
- `plan.md`
- `todo.md`
- `implementation-log.md`
- current implementation
- referenced requirement-solution decisions when the defect may expose a cross-task design flaw
- for visual defects, the linked design resource/revision, baseline/design IDs, expected/actual/diff evidence, and current visual contract

Do not invent bugfix work when no unresolved defect or explicitly accepted defect report exists.

When running under `specdev goal`, read the parent requirement goal cursor and attempt count for every selected stable defect. If the same unresolved defect already has two completed bugfix attempts, stop the complete goal before changing code.

## Outputs

Required:

- implementation changes for selected defects
- update `bug-list.md`
- update `implementation-log.md`
- update `status.json`

Conditionally required:

- update `plan.md` when the fix changes design or behavior contracts
- update `todo.md` when execution work changes
- update `test-cases.md` when regression coverage must expand
- update `visual-evidence/` with a new actual screenshot or comparison attempt for visual fixes

`test-report.md` is updated with final outcomes during retest, not preemptively declared passing during bugfix.

## Process

1. Select explicit unresolved defects.
2. Move selected records to `in_progress`.
3. reproduce or otherwise validate the failure when possible.
4. record root cause and affected scope.
5. implement the narrowest complete fix consistent with the task design.
6. run engineering self-checks and record them.
7. synchronize plan and todo when technical intent, contracts, state, data, fallback behavior, or risk handling changed.
8. Escalate and refresh the parent solution/change record before continuing when the fix changes shared architecture, ownership, data/state, contracts, delivery, or requirement-level verification.
9. mark implemented fixes `fixed_pending_retest`.
10. For a visual defect, rerender the affected baseline combination at the exact viewport/theme/state and attach the new actual evidence without replacing the previous failed run.
11. hand the task back to `test` with required retest and regression scope.
12. During goal execution, increment the matching stable defect attempt count only after a real fix pass reaches this retest handoff. A failed reproduction, no-op edit, or unavailable environment stops the goal without consuming another attempt.

## Defect Lifecycle

```text
open -> in_progress -> fixed_pending_retest -> closed
```

- Code changes alone may reach only `fixed_pending_retest`.
- Only test/retest evidence may close a defect.
- A failed retest returns the defect to `open` or `in_progress` with new evidence.

## Completion Criteria

A bugfix pass is complete when:

- selected defects have root-cause and fix records
- implementation and self-check evidence are recorded
- plan/todo/test design are synchronized where necessary
- fixed defects are waiting for retest rather than falsely closed
- the task is explicitly returned to `test`
- visual fixes identify the exact baseline combinations that require comparison during retest

The overall task is not complete at the end of bugfix.

Under goal execution, a second failed retest for the same unresolved defect stops the complete goal. Do not perform a third autonomous fix or advance another candidate.

## State Transition

After a successful fix pass:

- keep the bugfix loop active
- set the current/next phase to `test`
- record the retest scope

After retest passes and all required defects close, testing may deactivate the loop and proceed to review. If a bugfix changes upstream artifacts, use forward reflow so tests and any earlier review evidence become current again.

## Output Summary

Report:

- defects addressed and root causes
- fixes and affected modules
- plan/todo synchronization
- self-check evidence
- mandatory next phase: test (retest)
