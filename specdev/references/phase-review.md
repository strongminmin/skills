# Phase: Review

## Purpose

Perform the final task-level engineering review after testing has converged, and decide whether the formal task is ready to complete.

Task review does not replace requirement-level integration or acceptance for a parent requirement.

## Inputs

Read:

- `task.md`
- `research.md` as needed
- `plan.md`
- `todo.md`
- `implementation-log.md`
- `test-cases.md`
- `test-report.md`
- `bug-list.md`
- existing `review-notes.md` when revising
- current task state and reflow status
- requirement-solution decisions referenced by the task and plan
- for visual tasks, current design revision/coverage, required baseline matrix, visual test evidence, accepted deviations, and visual defects

## Entry Gate

Review may begin only when:

- required implementation is complete
- the current tested version matches the implementation under review
- testing passed or an explicitly accepted non-blocking limitation is recorded
- no critical or high-severity unresolved defect blocks delivery
- no required defect remains `fixed_pending_retest`
- the bugfix loop is inactive
- no required task artifact is stale
- no active reflow remains incomplete
- visual tasks have a current passing visual comparison for every required baseline, with no unresolved material mismatch or unaccepted visual deviation

Verify coverage against the scope selected under `SKILL.md` Proportionate Verification. Reuse valid evidence under `phase-test.md`; review does not automatically rerun tests or introduce new checklist dimensions. A new concrete defect or risk may require additional verification, with its basis recorded.

If a gate fails, do not manufacture review approval. Return to the earliest phase needed to restore the gate.

## Outputs

Required:

- create or update `review-notes.md`
- update `status.json`

Optional:

- create or update `summary.md`

## Process

1. Record the implementation and test version under review.
2. Verify alignment with task scope and acceptance criteria.
3. Verify alignment with the current plan and documented deviations.
4. Verify that implementation and task-local refinements remain aligned with referenced requirement-solution decisions.
5. Check todo completion and implementation traceability.
6. Evaluate code/design quality, maintainability, compatibility, security, and operational risk as applicable.
7. Check whether bugfixes introduced inconsistency or debt.
8. Classify remaining risks and follow-ups as blocking or non-blocking.
9. For visual tasks, verify that implementation, expected baselines, actual screenshots, diffs, and current design revision all refer to the same scope and version.
10. Record one explicit conclusion.

## Review Conclusions

- `approved`: task is ready to complete
- `approved_with_followups`: task may complete only when follow-ups are explicitly non-blocking and separately tracked
- `needs_followup`: return to an affected task phase
- `blocked_by_unresolved_risk`: remain blocked until the risk is resolved or explicitly accepted by the proper authority

During `specdev goal`, a review finding that requires code or behavior correction invalidates the review and stops approval. Record a stable defect when applicable, route to the earliest affected phase, then require current retest and review evidence. Apply the same two-attempt per-defect budget as test-discovered defects. A non-defect decision or risk blocker stops the complete goal immediately.

## Completion Criteria

Review is complete when:

- the entry gate is verified
- requirement, plan, implementation, and test consistency are assessed
- referenced requirement-solution decisions are current and satisfied
- remaining risks and follow-ups are explicit
- an evidence-based conclusion is recorded
- visual review findings are tied to current expected/actual evidence and stable design IDs

The formal task becomes completed only for `approved` or a valid `approved_with_followups` disposition. For requirement-scoped tasks, notify the parent requirement workflow so it can recompute delivery progress; do not mark the parent requirement completed here.

Once the task state is durably completed, recommend `specdev commit` as the next Git action. The commit is an optional checkpoint rather than a review gate: do not auto-commit, keep unrelated work out, and do not reopen or downgrade the task when the user chooses to commit later. Follow `@references/commit-workflow.md` when the user gives explicit commit intent.

During a current goal execution, the explicit goal request supplies bounded commit intent. Create the atomic task commit after the approving review and stop the goal if its boundary is unsafe or the commit fails.

## Reflow Rule

Any accepted change after review that affects task behavior or evidence invalidates the prior approval. Mark review stale and reflow from the earliest impacted phase before approving again.

## Output Summary

Report:

- review conclusion
- task/plan/test consistency
- main quality findings
- residual risks and tracked follow-ups
- whether the task completed or must return to an earlier phase
- when completed, the recommended `specdev commit` checkpoint and what should remain in that atomic change
