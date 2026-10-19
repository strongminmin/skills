# Formal Task Structure

Every activated formal task uses the canonical store selected by its origin.

## Canonical Layout

```text
Requirement: <PROJECT>/.specdev/requirements/<REQ-ID>/tasks/<TASK-ID>-<slug>/
Standalone:  <PROJECT>/.specdev/tasks/<TASK-ID>-<slug>/

<TASK-DIR>/
  [source-spec.md]
  task.md
  research.md
  plan.md
  todo.md
  implementation-log.md
  test-cases.md
  test-report.md
  bug-list.md
  review-notes.md
  status.json
```

`source-spec.md` is conditional:

- For a standalone task, do not create it. Preserve the accepted request and revisions in `task.md`.
- For a requirement-origin task, prefer an immutable candidate revision reference plus fingerprint in `status.json.origin`.
- Create `source-spec.md` only when the approved candidate cannot otherwise remain immutably addressable after activation.

## Optional Content

Either task type may additionally contain:

```text
  summary.md
  attachments/
  snippets/
  screenshots/
  evidence/
  visual-evidence/
    <run-id>/
      manifest.json
      actual/
      diff/
```

Optional files do not replace required phase artifacts or completion evidence.

`visual-evidence/` is conditionally required for tasks whose referenced design contract requires visual implementation. Its manifest maps tested implementation/version, design resource/revision, screen/state/theme/viewport and baseline IDs, actual screenshots, diff settings, measured differences, limitations, and conclusions.

## File Purposes

- `task.md`: current task requirement, scope, acceptance criteria, constraints, provenance/solution traceability, and revision history
- `research.md`: project reality, impacted modules, existing behavior, risks, and unknowns
- `plan.md`: technical solution, contracts, trade-offs, verification strategy, and revisions
- `todo.md`: executable work items, dependencies, statuses, and verification mapping
- `implementation-log.md`: implementation trace, changed areas, commands, evidence, and deviations
- `test-cases.md`: functional, edge, exception, and regression test design
- `test-report.md`: executed test evidence and current test conclusion
- `bug-list.md`: stable defect records, severity, lifecycle, fixes, and retest results
- `review-notes.md`: engineering review and delivery-readiness conclusion
- `visual-evidence/`: versioned actual screenshots and comparison evidence for required design baselines
- `status.json`: machine-readable current task state, provenance, source baseline, blockers, and next action

## Identity and Provenance

Task IDs are project-global, stable, and never reused. Candidate IDs remain requirement-local, while activation allocates a new global task ID.

The task directory slug is lowercase ASCII kebab-case with 2-8 tokens and at most 64 characters. It improves browsing but is not identity. Resolve a Task ID across both stores, require exactly one match, and verify that the store agrees with `status.json.origin`.

`status.json.origin` records:

- `kind`: `requirement` or `standalone`
- parent requirement and candidate IDs when applicable
- immutable source reference and revision when available
- activation-time source fingerprint
- activation-time requirement-solution revision/fingerprint when a solution exists

Keep stable solution decision IDs, owned/consumed contracts, and cross-cutting decision references in requirement-task `task.md`. Do not duplicate the complete requirement solution inside the task or create a solution sidecar.

`status.json` also records the current workflow state, independent reflection state, blockers, next action, and replacement task/change reference when superseded.

Renaming a display slug must not change the stable identity. Re-splitting a requirement must not delete or overwrite a formal task that has already started.

## Formalization Boundary

Files under `.specdev/requirements/<REQ-ID>/task-candidates/` are proposals. A proposal becomes a formal task only when `intake`:

1. selects the approved candidate;
2. records its immutable reference/fingerprint or creates the conditional source snapshot;
3. records the current solution baseline and referenced decisions when applicable;
4. creates `task.md`;
5. initializes schema-valid task state with provenance in `status.json`.

This boundary prevents requirement decomposition from silently starting implementation work.

## Artifact Expectations

Artifacts must be durable, incrementally updated, concise enough for execution, traceable to current inputs, and recoverable without chat history. Do not create metadata sidecars whose information is already authoritative in `status.json` or another manifest.
