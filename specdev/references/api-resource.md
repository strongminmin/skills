# API Resource

This document defines how `specdev` captures, normalizes, validates, and refreshes API resources. Users provide API information in natural language; the workflow preserves the source, builds a traceable contract, surfaces missing decisions, and propagates semantic changes to splitting and formal tasks.

## Scope and Target

The MVP normalizes HTTP REST operations into OpenAPI 3.x. GraphQL, WebSocket, RPC, and message/event contracts may be saved as raw evidence, but mark them unsupported for normalized REST validation and create an explicit question or limitation.

Resolve the target requirement in this order:

1. Requirement explicitly named by the user.
2. Active requirement in `.specdev/.local/context.json` when present.
3. The only open requirement that can accept the resource.
4. If still ambiguous, ask one concise question.

API intake requires an initialized project and a target requirement. It does not require Figma.

## Accepted Inputs

Accept one or more operations from:

- user-provided Markdown, tables, or documentation excerpts;
- OpenAPI 3.0/3.1 JSON or YAML;
- Swagger 2.0 with explicit conversion warnings;
- curl commands and HTTP request/response examples;
- code types, SDK signatures, or readable documentation links.

A link becomes content only after an available tool reads it successfully. On read failure, preserve a sanitized no-content attempt at requirement/existing-resource scope, allocate no fake active revision, and block normalization rather than guessing from the title or previous context.

Code types, curl, and examples are evidence, but they do not prove complete fields, requiredness, authorization, or error semantics unless the user identifies them as an authoritative contract.

## Resource Identity

One stable `method + path` operation maps to one `API-*` resource:

- the same normalized method and path creates a new immutable revision;
- a different method or path creates a different resource;
- a method/path rename is a semantic change that may supersede the old resource;
- a document containing multiple operations fans out to multiple resources.

Store a multi-operation source once under `resources/api/sources/<API-SRC-ID>/`. Each operation resource records an immutable source revision and operation pointer in its manifest. Do not copy the operation slice when the stored source is immutable and deterministically addressable.

## Acquisition and Normalization

1. Resolve the requirement and any existing operation identity.
2. Persist the sanitized raw source before interpreting it.
3. Identify operations and allocate stable source/resource IDs.
4. Separate authoritative contract facts from proposals and inference.
5. Generate normalized OpenAPI and a human summary; keep field-level provenance as OpenAPI extensions or manifest metadata.
6. Run syntax, consistency, completeness, provenance, split, and implementation gates.
7. Persist missing or conflicting decisions as requirement questions.
8. Compute source and semantic hashes.
9. Update the common resource manifest; requirement status retains only the resource ID.
10. If the semantic hash changed, invoke cross-layer impact analysis.

Persist usable partial content before asking questions. Never leave the only copy of known API information in chat history.

## Artifact Contract

For `API-001` revision 1:

```text
resources/api/
  sources/
    API-SRC-001/
      manifest.json
      rev-0001.raw.<md|json|yaml|txt>
  API-001/
    manifest.json
    normalized/rev-0001/
      contract.openapi.yaml
      proposal.openapi.yaml
      summary.md
```

- source `manifest.json`: sanitized locator, acquisition mode/time, authority claim, revision paths, limits, and content hashes.
- API resource `manifest.json`: exact source ID/revision/operation pointer, current quality gates, and source/semantic hashes.
- `contract.openapi.yaml`: only provided, confirmed, or semantics-preserving mechanically derived contract content.
- `proposal.openapi.yaml`: inferred schema, recommended defaults, and unconfirmed completion suggestions; create only when proposals exist.
- provenance: store JSON Pointer mappings as `x-specdev-source` extensions or compact manifest metadata instead of a sidecar.
- `summary.md`: purpose, callers, request, response, permission, errors, limits, and questions.
- validation: store machine-readable checks and both readiness gates under `manifest.json.quality.details`.
- semantic changes: store differences, affected consumers, and decisions in the requirement's `CHANGE-*.md` record.

Raw sources and normalized revision directories are immutable. Resolve the active revision through `manifest.json`; do not create a mutable `latest` copy, duplicate operation snapshot, or second `status.json`.

## Source Authority

Classify important fields as:

- `provided`: explicitly present in a user-declared or traceable authoritative source;
- `confirmed`: explicitly confirmed by the user;
- `derived`: mechanically transformed without adding semantics;
- `proposed`: inferred or recommended but unconfirmed;
- `unknown`: no current evidence.

Only `provided` and `confirmed` satisfy business-contract gates. `derived` may satisfy structural checks but cannot establish business meaning. A type, required flag, or complete response schema inferred from a single example remains `proposed`.

Keep proposals out of `contract.openapi.yaml`. When the user confirms one, preserve the answer as new source evidence, create a new revision, move the field to the authoritative contract, and rerun validation.

When sources conflict, preserve both and create a blocking question. Do not silently choose the version that appears more plausible.

## REST/OpenAPI Validation

### Structure and Consistency

- method is a valid HTTP method and path begins with `/`;
- `method + path` is unique within the requirement;
- every templated path parameter is declared and required;
- `$ref` targets resolve and required/property relationships are valid;
- examples conform to declared schemas;
- body, content type, and empty-response semantics are coherent;
- OpenAPI parses successfully, with conversion/loss warnings retained.

### Contract Completeness

Each operation needs:

- method, path, purpose, trigger, and expected caller;
- an explicit authorization/permission conclusion, including an explicit “none” when applicable;
- path/query/header/body inputs with type, requiredness, and important constraints, or an explicit absence;
- at least one success status and response schema/content type, or an explicit empty response;
- known error statuses and error shape, or a visible unresolved decision;
- applicable pagination, idempotency, versioning, timeout, retry, and concurrency semantics.

## Dual Readiness Gates

Maintain these under `manifest.json -> quality.details.gates`:

- `split`: `pass | blocked | not_applicable`
- `implementation`: `pass | blocked | not_applicable`

`split=pass` means method, path, purpose, and operation boundary are clear enough to assign work. `implementation=pass` means the authoritative contract is sufficiently complete and consistent to implement.

When split passes but implementation is blocked:

- set the common resource state to `partial`;
- allow a candidate only when its boundary and acceptance intent remain reliable;
- attach the blocking questions and affected scope;
- do not let the affected formal task enter implementation.

Set the common resource state to `ready` only when all required API quality gates pass. An unsupported protocol or unreadable required source uses `blocked`; a previously usable contract invalidated by a dependency uses `stale`.

`specdev goal` preflight requires every API-dependent candidate to pass the implementation gate before any candidate executes. One blocked implementation contract stops the whole preflight; goal intent does not accept a proposed or incomplete API contract.

## Manifest Extension

Use the common manifest in `resource-model.md` rather than creating a second status schema. Put operation identity in the active revision object's `provider_data`:

```json
{
  "provider_data": {
    "identity": {
      "method": "POST",
      "path": "/orders",
      "operation_id": "createOrder"
    }
  }
}
```

Put the current API gates and validation projection in the manifest-level `quality.details`:

```json
{
  "quality": {
    "result": "PARTIAL",
    "completeness": "partial",
    "checked_at": "<timestamp>",
    "blockers": ["Q-API-003"],
    "warnings": [],
    "details": {
      "gates": {"split": "pass", "implementation": "blocked"},
      "validation": {
        "syntax": "pass",
        "consistency": "pass",
        "completeness": "fail",
        "provenance": "fail"
      }
    }
  }
}
```

The complete manifest contains common identity, revision, source/semantic hash, state, quality, source pointer, and timestamp fields. API identity is repeated per revision for historical diffing; requirement `status.json` stores only active API resource IDs.

## Questions and Blocking

Register API questions in the requirement-wide question store and reference the affected `API-*`, candidate IDs, and formal task IDs. Block the affected scope when:

- method/path or the operation boundary is unknown;
- authorization, request, success response, or error contract has an implementation-critical gap;
- authoritative sources conflict;
- the required protocol is outside MVP support;
- a required proposal remains unconfirmed.

Missing descriptive text or an optional example can remain non-blocking when it does not change an implementation decision. Ask a small batch of the highest-impact questions in natural language.

## Quality Gate

An API resource is `ready` only when:

1. raw source, acquisition time/mode, limitations, and authority are registered;
2. authoritative and proposed contracts are isolated;
3. important fields trace to source evidence;
4. REST/OpenAPI structure, consistency, and required completeness checks pass;
5. no blocking conflict or question remains;
6. `method + path` is unique;
7. semantic hash participates in the requirement split fingerprint;
8. candidate and formal task consumers are traceable.

## Change Classification and Reflow

Compare normalized authoritative contract semantics, ignoring ordering and formatting noise:

| Change class | Split impact | Task impact |
| --- | --- | --- |
| `documentation_only` | `none` | refresh provenance only |
| `compatible_additive` | `refresh` when consumed | reflow actual consumers from `plan` |
| `breaking` | `refresh` or `repartition` | reflow affected tasks from `plan`, or `intake` when behavior/acceptance changed |
| `topology` | `repartition` | rerun boundary/coverage analysis; do not overwrite activated tasks |

Breaking changes include method/path, authorization, required fields, field types, success/error semantics, or removal of a consumed capability. Topology changes add, remove, merge, or split operations.

For every semantic change:

1. update the API resource manifest and compute the semantic change;
2. assess and refresh affected requirement-solution decisions before final split/task impact;
3. refresh or repartition only affected split coverage;
4. update unstarted candidates while preserving IDs when boundaries are unchanged;
5. preserve the activation baseline in task `status.json.origin` and any conditional `source-spec.md`, record the accepted baseline in task state/`task.md`, and reflow from the earliest invalid phase;
6. require an explicit reopen/change-task/deviation choice for completed tasks;
7. invalidate requirement acceptance only when delivered behavior or evidence may no longer match.

If the semantic diff is empty, report a no-op refresh without split or task reflow.

## Completion Report

Tell the user which operations were recognized, where evidence was stored, split/implementation gate results, blocking questions, semantic differences from the prior revision, and any split/task/acceptance impact. Do not expose additional API subcommands.
