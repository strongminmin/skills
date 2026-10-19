# Phase: Intake

## Purpose

Create or revise a formal engineering task with a clear, durable requirement boundary and practical acceptance criteria.

Intake is the only phase that formalizes a task proposal. Requirement splitting alone does not start a development task.

## Inputs

For a requirement-scoped task, read:

- the approved split-task specification
- the parent requirement identity and current revision
- the current requirement solution and candidate-referenced decision IDs when solution state is `ready`
- referenced design, API, assumptions, and open questions needed to understand the task
- for a visual task, the exact design resource/revision, semantic hash, screen/state/viewport/baseline IDs, coverage, and implementation-gate result recorded by the candidate

For a standalone task, use:

- the user's request, issue, PRD excerpt, or attached material
- stated constraints and acceptance expectations

For both task types, verify project initialization and read `.specdev/PROJECT.md` when available.

## Outputs

Required:

- record task provenance directly in `status.json.origin`
- create immutable `source-spec.md` only for a requirement-origin candidate that lacks an immutable addressable revision
- create or update `task.md`
- initialize or update `status.json`
- initialize independent reflection state to `not_started` for a new formal task
- create the formal task directory

For requirement-origin tasks, `status.json.origin` records the parent requirement/candidate, source reference/revision/fingerprint, and solution revision/fingerprint when applicable. For standalone tasks, it records only `kind=standalone`; do not create an empty provenance sidecar or source snapshot.

## Process

1. Resolve the task origin and stable identity.
2. Allocate or resolve the global formal task ID, create requirement-origin tasks under the exact parent requirement `tasks/`, and create standalone tasks under root `.specdev/tasks/`.
3. Capture the objective, user/business value, and task boundary.
4. Record scope and explicit non-goals.
5. Extract practical acceptance criteria.
6. Record dependencies, constraints, assumptions, and unresolved questions.
7. For a requirement-origin task with a solution, copy its revision/fingerprint, implemented decision IDs, owned/consumed contracts, and cross-cutting decision IDs into task provenance/`task.md`.
8. For a visual task, copy exact design scope references and required baseline IDs into `task.md`; preserve the active resource revision/fingerprint in `status.json.origin`.
9. Record unresolved design coverage as a scoped implementation blocker without preventing safe research or planning.
10. For a requirement-origin task, verify that the proposal is self-contained and immutably addressable; create `source-spec.md` only when that guarantee cannot be provided by the candidate store.
11. On activation, write provenance to `status.json.origin`; on revision, preserve the activation baseline and record the accepted change through task/change history.
12. Write or update `task.md` and provenance.
13. Initialize or update task state only after required artifacts have been written successfully.

Do not silently broaden a split task across another page, interface, module, or sibling task. If the proposed boundary is invalid or a blocking product decision prevents useful research, keep intake blocked or waiting for user input.

## Completion Criteria

Intake is complete when:

- the formal task directory and valid state exist
- task identity and origin are recorded
- the goal, scope, and non-goals are clear
- acceptance criteria are sufficient for engineering research
- blocking uncertainties are resolved or explicitly scoped
- requirement-scoped provenance is traceable to a stable source snapshot
- requirement-scoped solution decisions and baseline are traceable when applicable
- visual tasks identify their exact design scope, required baselines, and current implementation-readiness blocker state

File creation alone is not completion.

## State Transition

On success:

- mark intake completed
- set the next phase to `research`
- when no explicit later target exists, set the workflow to `waiting_user_confirmation`

On failure:

- leave intake incomplete
- record whether the task is `waiting_user_confirmation` or `blocked`
- identify the missing decision, source, or repair action

If intake revises an already-progressed task, apply forward reflow from intake to the original meaningful phase.

## Output Summary

Report:

- task ID, origin, and directory
- goal and scope boundary
- acceptance targets
- assumptions or blockers
- next phase: research
