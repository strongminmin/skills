# State Model

## Authority Boundaries

Persist each fact once:

- root `manifest.json`: workspace identity, schema version, project state, and next-ID counters;
- requirement/task `status.json`: current lifecycle, solution/split/acceptance/goal cursor or phase projections, blockers, origin references, and next action;
- resource `manifest.json`: resource revisions, source/semantic hashes, quality gates, and active revision;
- Markdown artifacts: human-readable requirements, reasoning, decisions, execution, and evidence;
- raw files: immutable external content actually supplied or acquired.
- Git history: authoritative commit content, identity, message, and ordering.
- optional root `hooks.json`: project Skill Hook configuration only; it is not lifecycle or execution state.

Do not persist a second projection when the authoritative value can be read cheaply. Git history and artifact revision sections provide history; SpecDev does not maintain per-entity event logs, commit logs, or commit fields in requirement/task status.

## Three Entity Layers

### Project

Project state only represents workspace validity:

```text
initialized | needs_repair
```

`manifest.json.next_ids` owns monotonic counters for requirements, tasks, resources, changes, and knowledge. Allocate through the helper and never maintain a separate index. Project manifest schema v2 identifies the origin-scoped task layout; requirement, task, resource, and local-context schemas keep their own independent versions.

### Requirement

Use a main lifecycle plus independent gates:

```text
collecting -> ready_to_split -> split_draft -> approved -> delivering -> acceptance -> completed -> archived
```

Resource/question/solution/split states remain orthogonal. `status.json.resources` lists active resource IDs only; read detailed resource state and revisions from their manifests.

Persist the requirement technical-solution projection only in `status.json.solution`:

```json
{
  "solution": {
    "state": "unassessed | not_required | missing | draft | ready | stale | blocked",
    "revision": 0,
    "input_fingerprint": null,
    "semantic_fingerprint": null,
    "artifact": null,
    "reason": null,
    "blockers": []
  }
}
```

Do not create `gates.solution` or another solution status file. Create `solution.md` only when required. A ready solution is a split input; a not-required decision records its reason and assessment fingerprints and remains current only for the semantic baseline against which it was assessed.

Persist split state directly in requirement `status.json`:

```json
{
  "split": {
    "state": "not_started | blocked | draft | approved | stale",
    "revision": 0,
    "input_fingerprint": null,
    "candidate_ids": [],
    "candidate_fingerprints": {},
    "approval": {}
  }
}
```

Acceptance and reflection remain independent projections because they route distinct workflows and point to human artifacts.

Persist an optional goal execution cursor directly in requirement `status.json` only after `specdev goal` preflight passes:

```json
{
  "goal": {
    "input_fingerprint": "sha256:<hash>",
    "split_revision": 1,
    "candidate_order": ["REQ-001-T01"],
    "current_candidate_id": "REQ-001-T01",
    "current_task_id": "TASK-001",
    "bugfix_attempts": [],
    "started_at": "<timestamp>",
    "stopped_at": null,
    "stop_reason": null
  }
}
```

The goal projection is a frozen baseline and resume cursor, not another entity or lifecycle. It has no `state` field. Derive progress from the requirement lifecycle, formal task states/origins, split candidates, and Git history. Do not duplicate task completion or commit status in this projection.

On a stopped goal, preserve the current candidate/task pointers, set `stopped_at`/`stop_reason`, and use the existing requirement blockers and `next_action` for recovery. On normal completion, clear the pointers, set `stopped_at`, and keep `stop_reason=null`. Follow `goal-workflow.md`.

Do not model design or API as sequential requirement phases. Use `blocked` when an actionable user/access/environment decision prevents progress and retry is meaningful. Use `failed` when an acquisition or validation attempt completed unsuccessfully and needs a corrected input or new attempt; keep the detailed reason in the owning source/resource record.

A requirement may become `completed` only when its solution is current (`ready` when required or `not_required` when safely omitted), the approved split fingerprint matches current required inputs, every required formal task has an acceptable terminal review/disposition, no blocking requirement question remains, requirement acceptance has current passing evidence, and no approved cross-layer change is waiting for synchronization. Reflection never gates delivery completion.

Goal execution does not relax this completion rule. A stopped goal normally leaves the requirement `approved` before task execution or `delivering` after it starts. Failed/partial/blocked acceptance cannot become completed merely because the goal exhausted its task order.

Recommend a requirement-level Git commit after completion for residual integration or acceptance changes; a current explicit goal executes that residual commit under its bounded authority. In either mode, do not add Git state to the requirement lifecycle and do not gate completion on the commit.

### Task

Persist detailed phase states:

```text
intake -> research -> plan -> todo -> implement -> test <-> bugfix -> review
```

Each phase uses:

```json
{
  "state": "not_started | in_progress | completed | blocked | stale",
  "artifact": "plan.md",
  "input_fingerprint": null
}
```

Do not maintain a numeric revision for every phase. `entity_revision` supports optimistic concurrency, the input fingerprint determines staleness, and the Markdown artifact preserves meaningful revision history.

Task provenance lives in `status.json.origin`; do not create a separate origin sidecar. Requirement-origin tasks also preserve the activation-time solution revision/fingerprint when a solution exists. Keep detailed solution decision IDs in `task.md`, not as another status projection.

Task reflection is independent from development phases and does not gate task completion. `superseded` requires an explicit replacement/change decision and never deletes phase history.

Recommend a Git commit after an approving review; a current explicit goal executes it under its bounded authority. Keep commits outside the task phase model. A commit created earlier or later does not prove test/review completion and does not update task workflow state.

## Git Commit State

Git itself is the only durable commit store. Resolve traceability from the commit diff, message, SHA, and optional `SpecDev-Task` / `SpecDev-Requirement` trailers. Do not create `commit.md`, `commit.json`, commit arrays, or another status projection under `.specdev/`.

## Skill Hook State

`.specdev/hooks.json` owns only the current project configuration defined in `extension-hooks.md`. Do not copy it into project, requirement, task, or resource status.

Hook execution success, warnings, resolved Skill paths, invocation counts, and return payloads are not durable machine state. Do not add Hook event logs, warning arrays, sidecars, or execution reports. Accepted contributions become part of the existing owning artifact; a real evidence gap belongs in the existing Risks, Limitations, Questions, test report, or resource quality projection.

Configuration changes apply to future execution and do not make completed phases stale. Do not add the whole Hook configuration to global or per-operation input fingerprints. Only accepted contributions that materially change existing artifacts or normalized semantics affect their existing hashes/fingerprints. An explicit request to rerun with new Hooks follows normal revision and reflow rules.

## Workflow State

Use a coarse workflow status alongside detailed phase states:

```text
ready | running | waiting_user_confirmation | blocked | reflowing | completed | superseded | archived
```

The current snapshot is authoritative. Derive completed/pending phases and next action from phase records rather than maintaining duplicate writable summaries.

Every project/requirement/task state snapshot keeps schema version, entity identity, one entity revision for optimistic concurrency, current state, blockers, next action, and entity-level timestamps. Do not repeat those fields in phase artifacts unless they are meaningful evidence.

## Write Order

1. Validate the expected entity revision when concurrency is possible.
2. Write or update the durable Markdown/raw artifact.
3. Validate the resulting state object.
4. Atomically replace the owning `status.json` or `manifest.json`.

If a write fails, preserve valid prior state, report the partial result, and do not claim the transition succeeded. There is no mandatory event append step.

## Stale Semantics

`stale` means an artifact or conclusion was derived from an older input baseline. It is not missing or failed.

- Preserve stale artifacts for comparison and history.
- Do not use stale test/review evidence to pass a gate.
- Clear stale only after the affected artifact is revised or re-executed against current inputs.
- Propagate stale only through actual traceability and dependency edges.

## Schema Compatibility

Support only the schema shipped with the current development version of SpecDev, plus the single explicit schema-v1 flat-task to schema-v2 origin-scoped migration defined in `workspace-migration.md`. Do not auto-run it or preserve a dual-layout compatibility branch. For every other incompatible schema, stop and ask the user to remove or archive `.specdev/` and run initialization again. Never reinterpret incompatible files as current state.

## Internal State Helper

Use `scripts/state-helper.mjs` for deterministic mechanics when Node.js is available:

```text
init [project-root]
allocate <project-root> <requirement|task|design|api|change|knowledge>
resolve-task <project-root> <task-id>
migrate-task-layout <project-root> <slug-map-json> [--dry-run]
fingerprint <path> [path...]
validate <schema> <json-file>
set-context <project-root> <requirement-id|-> <task-id|->
```

These are internal operations, not commands the user must learn. The helper owns filesystem mechanics; the coordinating agent owns semantic analysis, artifact content, quality gates, reflow decisions, and capability detection.
