# Phase: Todo

## Purpose

Translate the technical plan into an ordered, traceable set of executable engineering work items.

## Inputs

Read:

- `task.md`
- `plan.md`
- for visual tasks, the current design references and baseline matrix named by the plan
- existing `todo.md` when revising

The plan must be current and sufficient before todo is completed.

Consume requirement-solution decisions through the current task plan. Do not reload or duplicate the complete `solution.md` unless a referenced decision is ambiguous or the plan/solution fingerprints disagree.

## Outputs

Required:

- create or update `todo.md`
- update `status.json`

## Process

1. Break the plan into discrete work items with stable IDs.
2. Describe the intended outcome of each item, not only a file operation.
3. Map items to relevant modules or areas where known.
4. Record ordering and dependencies.
5. Map acceptance criteria and verification expectations to work items.
6. Include implementation, migration, telemetry, documentation, and cleanup work when required by the plan.
7. For visual tasks, include work for the design dimensions and verification actually required by the plan. Group closely related small edits; do not create a separate item for every visual dimension when it adds no independently useful work or verification.
8. Link visual work items to stable design IDs and required baseline IDs instead of only naming screenshots or code files.
9. Assign an initial status to every item.
10. Check that completing the set would implement the full current plan.

Do not create requirement-level sibling tasks here. `todo.md` decomposes one formal engineering task into implementation work; it does not redo PRD task splitting.

## Completion Criteria

Todo is complete when:

- all planned work is represented by actionable items
- item order and dependencies are understandable
- acceptance and verification coverage is visible
- no required work is hidden in narrative notes
- implementation can start with minimal ambiguity
- visual tasks cover every required design dimension and baseline combination recorded by the plan

## State Transition

On success:

- mark todo completed and current
- set the next phase to `implement`
- when no explicit later target exists, wait for confirmation

If plan revisions affect execution:

- update only impacted work items where possible
- preserve completed-item history
- mark implementation and downstream evidence stale when already-executed work must change

## Output Summary

Report:

- work-item count
- critical path and dependencies
- acceptance/verification mapping
- next phase: implement
