# Requirement Task Split

## Purpose

Convert the current complete requirement and relevant resources into reviewable, self-contained task candidates without prematurely activating development tasks.

## Inputs

Read:

- current `requirement.md` and registered source revisions;
- current `solution.md` when `status.json.solution.state=ready`, or the current `not_required` assessment;
- every required design/API resource whose split gate passes, plus disclosed implementation blockers and limitations;
- relevant optional resources;
- resolved answers and explicit current assumptions;
- applicable accepted project knowledge;
- previous coverage matrix, persisted requirement split state, and candidates when revising.

Do not load unrelated project knowledge or every historical reflection.

Before decomposition, follow `solution-workflow.md` to assess solution requiredness. If required, create or refresh `solution.md` and block splitting while solution state is `missing`, `draft`, `stale`, or `blocked`. Do not ask for a separate command when the split request already authorizes safe prerequisite analysis and artifact creation.

## Readiness Questions

Classify each question as:

- `blocking`: prevents a reliable task boundary, core rule, or acceptance criterion;
- `non_blocking`: permits progress under an explicit assumption;
- `technical_exploration`: belongs in task research/plan and should not block product decomposition by itself;
- `resolved`: has a persisted answer and source.

Block only the affected scope unless the question invalidates the complete requirement.

## Allowed Task Boundaries

- **Frontend page**: at most one page, with its display, interaction, state, permissions, exceptions, and acceptance.
- **Frontend page module**: an independently understandable, deliverable, and testable module within a complex page.
- **Frontend shared component**: genuinely reused across pages with a clear input/output or interaction contract.
- **Backend REST endpoint**: at most one endpoint with trigger, request, response, rules, authorization, errors, and acceptance.
- **Change/integration task**: only when a delivered requirement change or requirement-level acceptance failure cannot be safely represented by reopening an existing task.

Do not create requirement tasks for a local button, field, style, function, database column, code file, test activity, or implementation step.

Continue splitting when a candidate:

- crosses multiple pages or endpoints;
- mixes frontend and backend delivery;
- contains independently deliverable complex page modules whose combined context is too large;
- requires excessive unrelated implementation context.

Merge candidates when the split would destroy a page/endpoint’s necessary context or produce a non-independent local detail.

## Dependencies

Distinguish:

- hard dependency: the task cannot deliver its value without another task;
- recommended order: convenient sequencing only;
- shared constraint: multiple tasks follow the same rule without depending on one another.

The hard-dependency graph must be acyclic. Propagate global permissions, telemetry, notifications, audit, compatibility, performance, security, rollout, and exception requirements to affected candidates or a global constraint section; never leave them unassigned.

## Outputs

Update the requirement directory with:

```text
coverage-matrix.md
open-questions.md
task-candidates/
  <REQ-ID>-T01.md
  <REQ-ID>-T02.md
```

Each candidate contains:

```markdown
# <Candidate ID> <title>

## Task Type and Boundary
## User / Business Value
## Roles
## Trigger and Preconditions
## Scope
## Main Flow
## Business Rules
## State and Data
## Exceptions and Edge Cases
## Permissions and Cross-Cutting Requirements
## Non-Scope
## Hard Dependencies
## Recommended Order
## Acceptance Criteria
## Source and Resource Traceability
## Solution Traceability
## Visual Implementation Contract
## Assumptions
## Open Questions
```

Candidates must be understandable without reopening the full PRD, while referring to stable source/resource IDs for traceability.

`Solution Traceability` records the solution revision/fingerprint, decision IDs implemented by the candidate, contracts owned, contracts consumed, and cross-cutting decision IDs. Omit the section only when solution state is `not_required`.

For every candidate that implements a visual scope, `Visual Implementation Contract` must record the design resource/revision, semantic hash, screen/region/component IDs, required states/themes/viewports, baseline IDs, implementation-gate result, and scoped coverage gaps. Do not replace these references with a prose description of how the design looks.

## Coverage Matrix

Map every atomic source requirement and relevant resource contract to one of:

- candidate task;
- global constraint;
- explicit non-goal;
- open question.

Also record source/resource-to-task relationships used by change impact analysis. Coverage passes only when unassigned items are zero and duplicate/conflicting mappings are resolved or explicitly explained.

When a solution exists, also map every material solution decision ID to one or more candidates, a global constraint, or an explicit non-task delivery decision. Record ownership/consumption edges without rewriting `solution.md` to contain candidate IDs.

For visual resources, map every required screen/state/theme/viewport and baseline to exactly the candidates that implement or verify it. An implementation-only design blocker may remain attached to a candidate, but it must be visible before activation and must block that task from entering `implement` until resolved or explicitly accepted.

## Split State

Record the current split projection directly under requirement `status.json.split`:

```json
{
  "state": "draft",
  "revision": 1,
  "input_fingerprint": "<requirement + resource + answer revisions>",
  "candidate_ids": [],
  "candidate_fingerprints": {
    "REQ-001-T01": "sha256:<canonical-candidate-semantics>"
  },
  "approval": {
    "state": "pending",
    "approved_at": null,
    "approved_by_intent": null,
    "inherited_from_revision": null
  }
}
```

Include the current solution input/semantic fingerprints in `input_fingerprint` when ready. Include the current not-required assessment input/semantic fingerprints when no solution artifact is needed.

Preserve stable candidate IDs when their business boundary remains the same. Mark removed candidates `superseded`; do not reuse their IDs.

Compute each candidate semantic fingerprint from canonical task type/boundary, scope/non-scope, acceptance criteria, hard dependencies, required resources, solution decision/contract IDs, roles, business rules, and cross-cutting constraints. Exclude titles, prose formatting, source pointer ordering, timestamps, and other non-delivery metadata. This map is the reproducible basis for approval inheritance and targeted change analysis.

## Approval and Multi-Intent Requests

After producing a draft, show the candidate map, dependencies, assumptions, blockers, and coverage result. The user may approve the split explicitly or unmistakably request activation of a named candidate.

Split approval binds the candidate map to the current solution semantic fingerprint (or current not-required assessment). Do not add a separate solution-approval file or prompt when the user has reviewed the combined solution summary, task map, dependencies, assumptions, and blockers.

- An activation request for a uniquely identified candidate may approve the current split revision and that candidate in the same action when all split gates pass. Record the natural-language intent as approval evidence.
- “拆任务并激活一个” may continue through intake only when splitting yields exactly one eligible candidate or the request already identifies one.
- `specdev goal` may authorize sequential activation of every required candidate only after the split is already current and approved and the complete all-candidate preflight in `goal-workflow.md` passes. Goal never approves a draft/stale split and activates only one candidate at a time.
- If several candidates are eligible and none is selected, preserve the completed draft, keep approval pending, ask one selection question, and do not activate any task.
- Approval never waives an undisclosed blocker. A waiver must be explicit, scoped, and persisted.
- A later split revision may inherit approval only under the narrow unchanged-candidate rules in `change-propagation.md`.

## Activation Gate

Splitting produces candidates, not formal development tasks. Before activation:

- show the task map, dependencies, assumptions, and blocking issues;
- require an explicit or unmistakable user request to start a candidate;
- record the candidate's immutable revision reference/fingerprint in formal task `status.json.origin`; create `source-spec.md` only when the candidate store cannot preserve an immutable revision;
- preserve the activation-time solution revision/fingerprint in task provenance and copy referenced solution decision IDs into `task.md`;
- create the formal task status and run/complete intake validation.

Under goal execution, repeat candidate-specific implementation-readiness checks immediately before activation even though the whole-requirement preflight already passed. A newly stale or blocked candidate stops the complete goal.

## Quality Gate

Declare split complete only when:

- current inputs are fully registered;
- solution requiredness is current, and a required solution is `ready`;
- each required resource passes its split gate or has an explicit scoped waiver; an implementation-only blocker may remain attached to affected candidates;
- complete requirement analysis precedes decomposition;
- boundary, independence, dependency, and cross-cutting rules pass;
- blocking boundary/acceptance questions are resolved;
- coverage is `PASS`;
- the requirement split-state fingerprint represents current inputs;
- candidates are never activated implicitly; activation occurs only through an explicit or unmistakable request.
