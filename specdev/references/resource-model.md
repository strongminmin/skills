# Resource Model

This document defines the common contract for requirement resources such as PRDs, design sources, API contracts, research attachments, and later resource types.

Resources are evidence for a requirement. They are not workflow phases, and they must not be folded into one linear requirement state machine. A requirement may collect several resource types in parallel while each resource keeps its own lifecycle and quality state.

## Directory Contract

Store each independently traceable source in its own resource directory:

```text
.specdev/requirements/REQ-001-<slug>/resources/
  design/
    DESIGN-001/
      manifest.json
      raw/
        rev-0001/
      normalized/
        rev-0001/
  api/
    API-001/
      manifest.json
      raw/
        rev-0001/
      normalized/
        rev-0001/
```

Rules:

1. `raw/rev-<nnnn>/` is an immutable snapshot of what the provider or user supplied.
2. `normalized/rev-<nnnn>/` contains the agent-readable and machine-readable interpretation derived from the matching raw revision.
3. Never overwrite an existing revision. Refreshing or correcting a source creates the next revision.
4. `manifest.json` is the resource's machine-readable index and may be updated atomically after a new revision passes validation.
5. Do not use a mutable `latest` copy as a second source of truth. Resolve the active revision from `manifest.json`.
6. Resource IDs are stable. If a new source represents a different document, design scope, or API contract, allocate a new resource ID instead of reusing an unrelated resource.

## Resource Manifest

Use this shape as the common minimum. Resource-specific references may add acquisition/identity fields under each revision's `provider_data` and current validation projections under manifest-level `quality.details`.

```json
{
  "schema_version": 1,
  "resource_id": "DESIGN-001",
  "requirement_id": "REQ-001",
  "kind": "design",
  "title": "Order creation page",
  "provider": "mastergo",
  "requiredness": "required",
  "approval_status": "draft",
  "state": "ready",
  "active_revision": 2,
  "revisions": [
    {
      "revision": 1,
      "captured_at": "2026-07-15T08:00:00Z",
      "source_locator": {
        "type": "mastergo_selection",
        "canonical_ref": "document:<id>/node:<id>"
      },
      "acquisition_mode": "mcp",
      "provider_data": {},
      "raw_path": "raw/rev-0001",
      "normalized_path": "normalized/rev-0001",
      "source_hash": "sha256:<hash>",
      "semantic_hash": "sha256:<hash>",
      "state": "superseded",
      "superseded_by": 2
    },
    {
      "revision": 2,
      "captured_at": "2026-07-15T09:00:00Z",
      "source_locator": {
        "type": "mastergo_selection",
        "canonical_ref": "document:<id>/node:<id>"
      },
      "acquisition_mode": "mcp",
      "provider_data": {},
      "raw_path": "raw/rev-0002",
      "normalized_path": "normalized/rev-0002",
      "source_hash": "sha256:<hash>",
      "semantic_hash": "sha256:<hash>",
      "state": "ready",
      "superseded_by": null
    }
  ],
  "quality": {
    "result": "PASS",
    "completeness": "complete",
    "checked_at": "2026-07-15T09:00:00Z",
    "blockers": [],
    "warnings": [],
    "details": {}
  },
  "last_updated": "2026-07-15T09:00:00Z"
}
```

Do not store credentials, access tokens, authorization headers, or sensitive query parameters in the manifest.

## State Vocabulary

Resource `state` is one of:

- `acquiring`: acquisition started but no usable normalized revision exists yet.
- `partial`: a usable snapshot exists, but required fields or scopes are missing.
- `ready`: the active revision passed its applicable quality gates.
- `blocked`: acquisition or normalization cannot proceed without user or environment action.
- `stale`: the provider source or a dependency changed and the active normalized revision is no longer trustworthy.
- `superseded`: another resource or revision intentionally replaced this one.

`requiredness` is one of `required`, `optional`, `not_applicable`, or `unknown`. Do not make design or API resources globally mandatory. Derive requiredness from the PRD, affected task types, and explicit user decisions.

`approval_status` is independent of acquisition quality and is one of `unknown`, `draft`, `reviewed`, or `approved`. A technically complete snapshot may still represent a draft design or unapproved API contract.

## No-Content Acquisition Attempts

Do not manufacture an active revision when preflight/read fails before any usable content is captured.

- Before a resource manifest exists, record a sanitized blocker in requirement `status.json` and set the affected resource gate to `blocked` or `failed`; allocate no resource/content revision.
- For an existing resource, keep the previous active revision intact and append a manifest-level `acquisition_attempts` entry with attempt ID, timestamp, acquisition mode, sanitized locator, outcome, limitation/error class, and retry action.
- Attempt records contain no raw authorization error, secret, content hash, or normalized path when no content exists.
- A partial but usable capture may create an active `partial` revision with real raw/normalized evidence and hashes.

`active_revision` always identifies a usable partial/ready/stale revision. It is never a fake zero revision for a failed preflight.

## Evidence and Uncertainty

Normalized content must keep the following classes distinguishable:

- `fact`: directly supported by the active raw snapshot.
- `inference`: interpretation derived from one or more facts.
- `assumption`: a provisional choice made to continue analysis.
- `question`: information that requires confirmation.

Every important normalized fact should carry a stable source pointer such as a PRD section, design node, variable ID, API operation, or raw artifact path. Never convert an inference or assumption into a source fact.

When sources conflict:

- PRD is authoritative for product scope, roles, business rules, and acceptance intent.
- Approved design is authoritative for observable visual layout, visual states, design tokens, and assets.
- Approved API contract is authoritative for transport-level request and response behavior.
- A conflict that crosses these boundaries becomes an open question; do not silently choose one source.

## Requirement Resource References

Requirement `status.json` lists active resource IDs without copying resource state, hashes, quality, or blockers:

```json
{
  "resources": {
    "design": ["DESIGN-001"],
    "api": ["API-001"]
  }
}
```

Derive readiness, requiredness, blockers, combined semantic fingerprints, and revision history from the referenced manifests when routing or splitting. Do not synchronize a second writable projection.

## Revision and Hash Rules

Maintain two durable hashes with different meanings:

1. `source_hash`: hashes the canonical raw snapshot and detects provider-level changes.
2. `semantic_hash`: hashes only delivery-relevant normalized semantics and excludes timestamps, provider noise, formatting, and local paths.

Only a changed `semantic_hash` can trigger solution, split, or task reflow. A changed source hash with an unchanged semantic hash is recorded as a refresh without downstream invalidation.

When creating a revision:

1. Capture and sanitize raw input in a temporary staging directory.
2. Compute the canonical source hash and compare it with the active revision.
3. If source and normalized meaning are identical, discard staging, report the no-op refresh, and allocate no content revision.
4. If changed, allocate the next revision number and atomically promote the immutable raw snapshot.
5. Normalize it into the matching normalized revision.
6. Run resource-specific quality gates and compute the semantic hash.
7. Update only the resource `manifest.json`; requirement status already owns the resource ID reference.
8. Mark the previous revision `superseded` only after the new revision becomes usable.

A changed source hash with an unchanged semantic hash still produces a traceable resource revision, but does not trigger split/task reflow.

An explicit correction to normalization may create a new resource revision even when the source hash is identical. Reuse the immutable raw snapshot with a clear `normalization_correction` reason, compute the new semantic hash, and propagate only if delivery semantics changed.

## Change-Propagation Impact Result

Each resource adapter must classify semantic changes and return this impact result. It is a resource contract, not a Skill Hook:

```json
{
  "semantic_change": true,
  "classes": ["layout", "interaction"],
  "solution_impact": "stale",
  "affected_solution_decision_ids": ["SOL-FLOW-001"],
  "split_impact": "refresh",
  "affected_candidate_ids": ["REQ-001-T02"],
  "affected_task_ids": ["TASK-003"],
  "recommended_reflow_from": "intake",
  "reason": "The observable checkout confirmation flow changed"
}
```

`split_impact` is one of:

- `none`: no requirement or delivery semantics changed.
- `refresh`: existing candidate boundaries remain valid, but their content or acceptance details must be refreshed.
- `repartition`: page, module, component, or interface boundaries changed; rerun task splitting and coverage checks.

`solution_impact` is one of:

- `none`: no requirement-level engineering decision or requiredness assessment changed;
- `reassess`: a previously not-required/unassessed solution may now be required;
- `stale`: one or more current solution conclusions may be invalid and must be refreshed before split/task routing.

Propagation rules:

- Refresh a required stale solution before deciding final split/task impact; use stable solution decision IDs to narrow the affected scope.
- Unstarted candidate tasks may be regenerated, preserving their stable IDs when the boundary is unchanged.
- Started tasks must never be silently overwritten. Keep the activation baseline in `status.json.origin` intact, preserve any conditional `source-spec.md`, record the new accepted baseline in task state/`task.md`, and invoke dev-spec forward reflow from the earliest impacted phase.
- Completed tasks require an explicit decision to reopen them or create a change task.
- Removed or merged candidates are marked `superseded`; do not delete their history.
