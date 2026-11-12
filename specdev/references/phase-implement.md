# Phase: Implement

## Purpose

Execute the current plan and todo items, record the implementation trace, and perform engineering self-verification.

## Inputs

Read:

- `task.md`
- `research.md` as needed for context
- `plan.md`
- `todo.md`
- referenced requirement-solution sections when implementing a shared contract or when plan alignment is in doubt
- for visual tasks, the referenced current design manifest, design contract, tokens, assets manifest, visual baselines, coverage, and traceability
- existing `implementation-log.md` when continuing or revising

Do not implement from a stale plan or incomplete todo without first healing the task artifacts.

For a visual task, do not start or continue implementation when the referenced design revision is stale, required baseline coverage is incomplete, or `quality.details.gates.implementation` is not `pass`. Continue only after resolving the blocker or recording an explicit user-approved scoped deviation.

## Outputs

Required:

- project code/configuration/documentation changes within the authorized task scope
- create or update `implementation-log.md`
- update `todo.md` item statuses
- update `status.json`

Conditionally required:

- update `plan.md` if implementation changes technical intent or contracts
- update `task.md` only when an accepted requirement change occurred
- create or update `visual-evidence/<run-id>/manifest.json` and actual screenshots for visual self-verification

## Process

1. Execute current todo items in dependency order.
2. Keep item statuses aligned with real progress.
3. Record meaningful changes and affected modules.
4. Record commands and evidence without exposing secrets.
5. Run relevant self-checks where available:
   - formatting or lint
   - type checking
   - unit tests
   - build
   - targeted smoke validation
6. Record executed, failed, blocked, and not-run checks honestly.
7. Reconcile implementation discoveries with the plan.
8. If a material deviation is necessary, update the plan and affected todo items before claiming completion.
9. If a deviation changes shared architecture, ownership, data/state, contracts, cross-cutting behavior, rollout, or requirement verification, stop dependent work and update the parent solution/change record before proceeding.
10. For visual tasks, resolve the exact current design revision and implement against structured values and stable design IDs, not `summary.md` alone.
11. Use captured tokens, fonts, copy, components, variants, overrides, and assets. Do not approximate an available source value from a preview image.
12. Implement every required state, interaction, theme, and responsive viewport in the baseline matrix.
13. Obtain current renders for the required baseline combinations at their exact viewport/theme/state and save actual screenshots plus available structural, pixel, or perceptual diffs under `visual-evidence/`. Reuse sufficient existing evidence when the validity conditions in `phase-test.md` hold.
14. Record mismatches, unavailable comparisons, and accepted deviations. A material unresolved mismatch is an implementation blocker, not a cosmetic follow-up.

Implementation self-checks follow the planned scope. Their current execution evidence may be reused by the formal test phase under `phase-test.md`; test must still assess coverage and record its own conclusion. Do not repeat a build, test, or capture merely because a phase changed.

## Completion Criteria

Implement is complete when:

- all required todo items for the current scope are completed or explicitly dispositioned
- the intended implementation is present at a meaningful, testable level
- implementation changes and deviations are recorded
- relevant self-verification was attempted and documented
- no unresolved implementation blocker prevents formal testing
- visual tasks match the referenced design scope at a meaningful testable level, include current screenshot evidence for every required baseline combination, and have no unresolved material visual mismatch

Do not mark implement completed merely because some code changed.

## State Transition

On success:

- mark implement completed and current
- set the next phase to `test`
- when no explicit later target exists, wait for confirmation

If implementation changes the plan:

- record a plan revision
- reconcile todo items
- treat prior verification evidence as stale where appropriate

## Output Summary

Report:

- completed work and affected modules
- self-verification results
- deviations and plan synchronization
- remaining risks
- next phase: test
