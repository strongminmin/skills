# Requirement Acceptance

## Purpose

Verify that individually delivered tasks combine into a complete current requirement. Task review alone does not prove cross-page, frontend/backend, global constraint, or end-to-end correctness.

## Preconditions

- Current approved split fingerprint matches current required inputs.
- Requirement solution is current (`ready` when required or `not_required` for the assessed semantic baseline), and the approved split includes that baseline.
- All required formal tasks have reached review with an acceptable conclusion or explicit disposition.
- No active cross-layer change is awaiting synchronization.
- Blocking requirement questions and critical/high defects are resolved or explicitly accepted by the authorized user.
- For visual scopes, required design revisions and baseline matrices are current, and every affected task has passing baseline-linked visual evidence or an explicit scoped disposition.

If preconditions fail, write a blocked acceptance report and list the next actions.

When a requirement solution exists, read it in full before designing or executing acceptance. Use task-level references for local evidence, but verify the solution's cross-task boundaries, contracts, data/state behavior, failure paths, and delivery constraints at requirement level.

Persist the current acceptance projection in requirement `status.json`: state, revision, input fingerprint, report path, and blockers. When a PRD/resource/split/task change invalidates prior evidence, preserve the report but set the projection to `stale`; do not rewrite the old result as `failed`.

## Outputs

```text
acceptance/
  acceptance-cases.md
  acceptance-report.md
```

## Acceptance Cases

Select applicable cases using `SKILL.md` Proportionate Verification and the current requirement scope. The following are candidate areas, not a mandatory checklist for every requirement:

- end-to-end user/business flows;
- conformance to current requirement-solution architecture, decision IDs, ownership, data/state, and delivery constraints;
- frontend/backend contract integration;
- cross-page navigation and shared state;
- cross-page visual consistency, shared-component variants, responsive behavior, themes, and required visual states against current design baselines;
- permissions and role boundaries;
- global business rules and state transitions;
- telemetry, notifications, audit, security, compatibility, performance, and rollout requirements where applicable;
- error, recovery, partial-failure, and regression scenarios;
- source coverage against the current requirement revision.

## Execution Evidence

Distinguish:

```text
executed | manual | simulated | blocked
```

Do not present simulated reasoning as equivalent to executed evidence. Record environment, commands/actions, cases, results, defects, limitations, and relevant task/change IDs.

Reuse functional and visual task evidence when it satisfies `phase-test.md` Evidence Reuse and applies to the current integrated version. Execute only uncovered cross-task contracts, shared state, end-to-end behavior, and material risks; do not repeat complete task suites solely to enter acceptance. Record reused evidence and remaining gaps in the acceptance report.

For visual acceptance, reference the task-level expected/actual/diff manifests rather than duplicating screenshots as a second source of truth. Run additional requirement-level captures only for cross-task or end-to-end combinations not covered by individual task baselines.

## Conclusion

Use:

```text
passed | passed_with_accepted_followups | failed | blocked | partial
```

Requirement status may become completed only for `passed` or an explicitly authorized `passed_with_accepted_followups`, with current solution, split, and task evidence.

After the requirement state is durably completed, recommend `specdev commit` for any remaining integration, acceptance, or requirement-level artifact changes. Commit only the residual atomic change; do not repeat task code that was already committed after review. The Git commit is not an acceptance gate and does not delay requirement completion. Follow `@references/commit-workflow.md` when the user explicitly asks to commit, then recommend optional reflection.

Acceptance failure must create requirement defects/change tasks or reopen/reflow affected tasks. Do not hide cross-task failures inside the acceptance report.

During a current `specdev goal` execution:

- run acceptance automatically only after every required candidate resolves to a completed formal task with current approving review evidence and an atomic commit or verified commit no-op;
- treat the goal request as bounded intent for the residual requirement commit after passing acceptance;
- stop the complete goal on `failed`, `blocked`, or `partial` acceptance;
- do not create, approve, or activate a change task automatically after acceptance failure;
- preserve the acceptance conclusion and require normal impact analysis/user approval before a later explicit goal resume;
- if the residual commit fails after acceptance passed, preserve the valid completed requirement state and stop with a commit recovery action.
