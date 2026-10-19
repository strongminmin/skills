# Workspace Layout

## Project Root

Locate the nearest parent containing `.specdev/manifest.json`. The `.specdev` workspace belongs to that project root.

Initialization creates only the durable project minimum:

```text
.specdev/
  .gitignore
  manifest.json
  PROJECT.md
  [hooks.json]
```

- `manifest.json`: workspace schema, project identity, initialization state, and monotonic next-ID counters.
- `PROJECT.md`: durable project context for agents and humans.
- `.gitignore`: excludes runtime-local state, atomic-write files, and allocation locks.
- `hooks.json`: optional project-level Skill Hook configuration. Create it only when the first binding is configured; delete it when the last binding is removed. It is not part of initialization validity.

Create `requirements/`, root `tasks/`, requirement `tasks/`, and `knowledge/` only when the matching workflow first needs them. Root `tasks/` is reserved for standalone tasks. Empty feature directories are not part of workspace validity.

Runtime-only selection state may be stored at `.specdev/.local/context.json`. It is disposable, excluded from version control, and never required for workspace validation. Recreate it on demand or ask the user when target selection remains ambiguous.

Git commits create no `.specdev` workspace directory or sidecar. The Git commit, its diff, SHA, message, and optional SpecDev traceability trailers are authoritative; do not duplicate them as `commit.md`, `commit.json`, or status fields.

Hook executions also create no sidecar, event stream, or warning log. Their accepted contributions belong in the existing owning operation artifacts; runtime-only warnings remain in the completion report unless they reveal a real evidence gap recorded by an existing artifact.

Reserve IDs through the helper's serialized manifest allocator. `manifest.json.next_ids` is the only durable counter store. Entity paths are derived from stable IDs and directory names; do not maintain a second entity index.

## Requirement Layout

```text
.specdev/requirements/REQ-001-<slug>/
  status.json
  requirement.md
  [solution.md]
  sources/
    manifest.json
    <source-id>.raw.md
  resources/
    design/<resource-id>/
      manifest.json
      raw/rev-<nnnn>/
      normalized/rev-<nnnn>/
        summary.md
        design-contract.json
        tokens.json
        assets-manifest.json
        visual-baselines.json
    api/<resource-id>/
      manifest.json
      normalized/rev-<nnnn>/
        contract.openapi.yaml
        proposal.openapi.yaml
        summary.md
  open-questions.md
  coverage-matrix.md
  task-candidates/
    <candidate-id>.md
  acceptance/
    acceptance-cases.md
    acceptance-report.md
  changes/
    CHANGE-001.md
```

Raw source snapshots are append-only. `requirement.md` is the normalized current view and must distinguish facts, inferences, assumptions, and unresolved questions.

`solution.md` is conditional. Create it only when cross-task engineering decisions are required; otherwise persist `status.json.solution.state=not_required` and create no placeholder. It owns requirement-level architecture, flows, data/state, contracts, shared constraints, delivery strategy, decision IDs, and decomposition constraints. It does not replace task `research.md` or `plan.md`.

Requirement `status.json` owns current lifecycle, gates, resource IDs, the single solution projection, split state/fingerprint/approval, acceptance, blockers, and next action. It does not duplicate resource revision details; resolve those from each resource manifest.

When `specdev goal` preflight passes, the same requirement `status.json` also owns its frozen goal fingerprint, candidate order, current candidate/task cursor, per-defect bugfix attempt counts, and stop reason. Goal creates no `.specdev/goals/` directory, entity, status file, event log, or lifecycle state. Formal task state and Git history remain authoritative for task progress and commits.

Resource artifacts are conditional. Create `tokens.json`, `assets-manifest.json`, `visual-baselines.json`, and `proposal.openapi.yaml` only when usable content exists or the workflow actually requires them. Represent non-applicability in the resource manifest instead of creating empty files.

## Formal Task Layout

Requirement-origin and standalone tasks have separate canonical stores:

```text
Requirement: .specdev/requirements/REQ-001-<slug>/tasks/TASK-001-<slug>/
Standalone:  .specdev/tasks/TASK-007-<slug>/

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
  visual-evidence/
    <run-id>/
      manifest.json
      actual/
      diff/
  status.json
```

- `status.json.origin` owns task provenance and parent/candidate linkage; do not create `origin.json`.
- The containing store must agree with `status.json.origin`: `requirement` under its exact parent requirement, `standalone` under root `tasks/`.
- Resolve tasks by global Task ID across both stores and require exactly one matching directory.
- Create immutable `source-spec.md` only for a requirement-origin task whose approved candidate cannot be addressed through an immutable revision reference. A standalone task uses `task.md` and its revision history only.
- Requirement task candidates remain under their requirement until activated. A candidate and a formal task must never become two writable copies of the same current state.

## Knowledge Layout

```text
.specdev/knowledge/
  reflections/
  entries/
```

Each knowledge entry keeps `candidate | accepted | deprecated` in frontmatter. Promotion changes status in place; do not copy entries between status-specific directories or maintain a separate knowledge index.

## Naming

- Requirement: `REQ-<global-sequence>-<slug>`
- Formal task: `TASK-<global-sequence>-<slug>`, where the lowercase ASCII slug has 2-8 kebab-case tokens and at most 64 characters
- Requirement candidate: `<REQ-ID>-T<local-sequence>`
- Design resource: `DESIGN-<sequence>`
- API resource: `API-<sequence>`
- Change record: `CHANGE-<sequence>.md`

IDs are stable and never reused. Slugs are display metadata, default to write-once, and may be repaired explicitly for readability without changing the stable ID portion.
