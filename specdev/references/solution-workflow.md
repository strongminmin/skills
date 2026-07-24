# Requirement Technical Solution

## Contents

1. Purpose and boundary
2. Requiredness
3. Inputs and selective loading
4. Generation process
5. Artifact contract
6. Decision identity and fingerprints
7. State and quality gate
8. Downstream consumption
9. Update and reflow

## Purpose and Boundary

Create a requirement-level technical solution between resource elaboration and task splitting. Use it to define how the complete requirement works across systems, modules, contracts, data, states, shared capabilities, and delivery constraints.

Keep `solution.md` distinct from nearby artifacts:

- `requirement.md` owns product intent, scope, rules, and acceptance.
- Design/API resources own visual and transport facts.
- `solution.md` owns cross-task engineering decisions and decomposition constraints.
- Task `research.md` verifies the local code reality for one task.
- Task `plan.md` owns the implementation approach for one task.
- `coverage-matrix.md` maps solution decisions and source atoms to candidate/formal tasks.

Do not copy complete PRD sections, visual values, OpenAPI fields, file-level todos, or task-local implementation steps into `solution.md`. Cite stable source/resource/decision IDs instead.

## Requiredness

Mark the solution `required` in practice and create `solution.md` when any of these conditions applies:

- more than one system, client, service, or independently owned module must coordinate;
- frontend/backend or producer/consumer contracts require a shared decision;
- the requirement introduces shared data, state, components, infrastructure, or reusable capability;
- database, cache, event, queue, scheduler, idempotency, concurrency, or consistency behavior changes;
- security, permission, performance, compatibility, observability, rollout, fallback, or recovery needs a cross-task design;
- a technical decision determines valid task boundaries or delivery order;
- the user explicitly asks for a requirement technical solution.

Set `state=not_required` and create no file only when all of these are true:

- the work fits one local formal task;
- it changes no shared contract, data model, architecture, infrastructure, or rollout behavior;
- the existing implementation pattern is clear from current project evidence;
- no cross-task engineering decision is needed.

Start a new requirement with `state=unassessed`. Reassess when requirement/resource semantics materially change. `split-tasks` must perform the assessment before decomposition and must create or refresh the solution when required. Do not force the user to invoke a separate command.

## Inputs and Selective Loading

Always read:

- `.specdev/PROJECT.md`;
- requirement `status.json`, current `requirement.md`, and resolved/blocking `open-questions.md`;
- the PRD source manifest and current source revision identities;
- manifests and active normalized contracts for every required design/API resource;
- applicable accepted knowledge entries;
- relevant current code, tests, configuration, and engineering documentation;
- existing `solution.md` when revising it.

Read conditionally:

- raw PRD revisions only to resolve ambiguity, conflict, or source fidelity;
- design tokens, assets, baselines, and traceability only for decisions that depend on them;
- API proposals only when an unresolved contract decision is in scope;
- historical changes or task plans only when they provide evidence for current compatibility or reuse.

Do not load every raw revision, reflection, knowledge entry, repository file, or unrelated resource. Follow project-preferred code discovery tools and inspect the narrowest code paths that can establish the current engineering reality.

## Generation Process

1. Resolve one requirement and validate current source/resource/question state.
2. Assess solution requiredness and persist `not_required` without creating an empty artifact when the simple-work criteria pass.
3. Assemble the current semantic input baseline from requirement revision, resource semantic hashes, resolved answers, applicable knowledge revisions, and relevant code evidence.
4. Inspect the current architecture, behavior, integration boundaries, data/state flows, reusable capabilities, tests, and operational constraints.
5. Separate confirmed project evidence, source facts, engineering inference, assumptions, decisions, and open questions.
6. Define the target cross-task solution using stable decision IDs.
7. Define logical delivery boundaries, contract ownership, consumers, ordering constraints, and end-to-end verification without allocating candidate IDs.
8. Compute input and semantic fingerprints.
9. Update `solution.md` incrementally, preserving still-valid decisions and material revision rationale.
10. Validate the quality gate, then atomically update requirement `status.json.solution`.

Do not create a separate requirement research file. Keep current-system findings and their evidence in `solution.md`.

## Artifact Contract

Create `.specdev/requirements/<REQ-ID>/solution.md` with:

```markdown
# <Requirement title> Technical Solution

## Solution Summary
## Goals, Scope, and Constraints
## Current System and Evidence
## Target Architecture and Boundaries
## End-to-End Control and Data Flow
## Domain Data and State Model
## Interfaces and Integration Contracts
## Module Responsibilities and Reuse
## Failure, Fallback, and Recovery
## Security, Performance, and Observability
## Delivery, Rollout, and Rollback
## Verification and Requirement Acceptance Strategy
## Task Decomposition Constraints
## Decisions and Trade-offs
## Risks, Assumptions, and Open Questions
## Source and Decision Traceability
## Revision History
```

Require the sections to answer:

- which systems/modules participate and who owns each responsibility;
- how the user trigger reaches every relevant component and durable side effect;
- which entities, state transitions, consistency rules, and data ownership rules change;
- which operations/events/contracts are reused, added, owned, and consumed;
- which failures, retries, timeouts, idempotency, degradation, and recovery paths apply;
- which cross-cutting constraints affect several tasks;
- which logical delivery units may run in parallel and which real hard dependencies remain;
- how task-level and requirement-level tests will prove the complete solution.

## Decision Identity and Fingerprints

Assign stable IDs by decision class:

```text
SOL-ARCH-001
SOL-FLOW-001
SOL-DATA-001
SOL-CONTRACT-001
SOL-NFR-001
SOL-DELIVERY-001
```

Decision IDs are requirement-local. Use `<REQ-ID>/<SOL-ID>` when referencing a decision outside its parent requirement; do not add them to the project-global ID allocator.

For each material decision, record the decision, evidence/reason, affected logical boundaries, alternatives/trade-offs, and unresolved risk. Preserve an ID while its meaning remains stable; allocate a new ID when the decision is replaced rather than reusing it for unrelated meaning.

Compute `input_fingerprint` from delivery-relevant requirement/source revisions, active resource semantic hashes, resolved answers, applicable knowledge revisions, and relevant code evidence identifiers.

Compute `semantic_fingerprint` from target boundaries, flows, data/state rules, contracts, shared constraints, delivery behavior, verification strategy, and decomposition constraints. Exclude titles, prose formatting, timestamps, evidence ordering, and revision-history text.

## State and Quality Gate

Persist exactly one machine projection under requirement `status.json.solution`:

```json
{
  "state": "unassessed | not_required | missing | draft | ready | stale | blocked",
  "revision": 0,
  "input_fingerprint": null,
  "semantic_fingerprint": null,
  "artifact": null,
  "reason": null,
  "blockers": []
}
```

Do not add a duplicate `gates.solution` field or a solution sidecar.

Use states as follows:

- `unassessed`: requiredness has not been evaluated against current semantics;
- `not_required`: simple-work criteria pass, `reason` explains the decision, the assessment input/semantic fingerprints are current, and no file exists;
- `missing`: the solution is required but no usable artifact exists;
- `draft`: useful analysis exists, but non-blocking gaps or unresolved decisions remain;
- `ready`: current, internally consistent, traceable, and sufficient for splitting;
- `stale`: a changed input may invalidate at least one solution conclusion;
- `blocked`: a user, source, access, or engineering decision prevents a responsible solution.

Mark `ready` only when:

- the input baseline is current;
- requiredness is justified;
- current-system claims have evidence;
- system/module/data/contract ownership is unambiguous;
- critical flows, failure behavior, and cross-cutting requirements are covered;
- stable decision IDs and source/resource traceability exist;
- decomposition constraints are sufficient for task splitting;
- verification covers task-local and end-to-end behavior;
- no unresolved blocker makes the solution speculative.

`ready` is a quality state, not a separate approval ceremony. Split approval records acceptance of the solution fingerprint together with the candidate map. Keep `draft` or `blocked` when a material trade-off needs a user decision.

For `not_required`, set `revision=0`, `artifact=null`, record a concise requiredness rationale, compute `input_fingerprint` from the assessed semantic baseline, and compute `semantic_fingerprint` from the canonical not-required decision/rationale. Reassess after relevant input changes; do not treat an old omission as permanently valid.

## Downstream Consumption

- `split-tasks`: read the complete current solution when `ready`; include its semantic fingerprint in the split input fingerprint; map decision IDs into candidates and `coverage-matrix.md`.
- task `intake`: read candidate-referenced decisions; record solution revision/fingerprint in requirement-task provenance and decision IDs in `task.md`.
- task `research`: read relevant decisions as target constraints, verify them against local code, and escalate contradictions instead of silently redesigning the requirement.
- task `plan`: read every decision owned or consumed by the task; map local design to those IDs and disclose deviations.
- task `todo`: consume solution constraints through a current task plan; do not reload the whole solution by default.
- task `implement`: normally consume it through plan/todo; read referenced sections directly for shared-contract work or suspected plan divergence.
- task `test`: read decisions that define contract, state, failure, security, performance, or verification behavior for the task.
- task `bugfix`: read it when a defect may reveal a requirement-level design flaw.
- task `review`: verify the task against its referenced solution decisions.
- `goal`: require the current solution/not-required assessment and approved split fingerprint before any task runs; stop when a changed decision invalidates the frozen goal baseline.
- requirement `acceptance`: read the complete current solution and verify cross-task/end-to-end conformance.
- `reflection`: read decisions and observed deviations to extract reusable engineering knowledge.

## Update and Reflow

When PRD, design, API, answers, accepted knowledge, or relevant project evidence changes:

1. Determine whether solution requiredness or any referenced decision may change.
2. Keep the solution current for source-only refreshes or semantic changes outside its traceability scope.
3. Set `unassessed` when a previously `not_required` requirement may now need cross-task design.
4. Set `stale` when an existing solution conclusion may be invalid.
5. Revise the solution before relying on its old fingerprint for split or task routing.
6. Mark split stale only when the refreshed solution changes candidate semantics, ownership, dependencies, coverage, or task boundaries.
7. Reflow tasks from the earliest invalid point: split for boundary/topology, intake for accepted behavior, research for project-reality assumptions, plan for architecture/data/contract/state, todo for execution-only changes, and test for verification-only changes.
8. Require explicit handling for completed tasks under the normal change policy.

Record old/new solution revisions, changed decision IDs, split impact, affected tasks, and earliest invalid phases in the owning `CHANGE-xxx.md` when delivery semantics change.
