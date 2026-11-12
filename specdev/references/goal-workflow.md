# Requirement Goal Execution

## Purpose

Run every required candidate in one current approved requirement through the complete formal-task workflow, create one atomic commit after each approving task review, execute requirement acceptance, and commit any residual requirement-level change.

`specdev goal` is a requirement-level orchestration intent. It is not a task phase, a new entity, or a third lifecycle. Requirement and task states remain authoritative.

## Authority and Boundary

An explicit `specdev goal` request authorizes, within the resolved requirement:

- sequential activation of every required candidate in the current approved split;
- autonomous execution of `intake -> research -> plan -> todo -> implement -> test <-> bugfix -> review`;
- dependency healing and task-local forward reflow required to reach an approving review;
- up to two bugfix/retest attempts for one stable unresolved defect;
- one atomic Git commit after each completed task;
- requirement acceptance after all required tasks complete;
- one residual requirement-level commit after passing acceptance when committable changes remain.

It does not authorize:

- approval of a draft or stale split;
- acceptance of a product, design, API, test, security, or visual deviation;
- continued execution after a task, test, review, commit, or environment blocker;
- push, amend, rebase, reset, destructive cleanup, dependency installation, or unrelated writes;
- silent source, solution, split, or task-boundary changes.

Goal execution activates one candidate at a time. It never creates every formal task upfront merely because the split is approved.

## Persisted Requirement Projection

Persist the execution cursor directly in the owning requirement `status.json`:

```json
{
  "goal": {
    "input_fingerprint": "sha256:<hash>",
    "split_revision": 2,
    "candidate_order": ["REQ-001-T01", "REQ-001-T02"],
    "current_candidate_id": "REQ-001-T01",
    "current_task_id": "TASK-003",
    "bugfix_attempts": [
      {
        "task_id": "TASK-003",
        "defect_id": "BUG-001",
        "attempts": 1
      }
    ],
    "started_at": "<timestamp>",
    "stopped_at": null,
    "stop_reason": null
  }
}
```

This projection has no `state` field.

- Requirement `state`, `blockers`, `next_action`, solution, split, and acceptance remain authoritative for requirement progress.
- Formal task `status.json` remains authoritative for task identity, phase state, blockers, and completion.
- Git history remains authoritative for task and requirement commits. Do not persist commit SHAs or commit status in `goal`.
- Derive completed candidates by resolving formal tasks through `status.json.origin` and reading their current review/workflow state. Do not copy completion booleans into the goal projection.
- Keep the current candidate/task pointers while execution is stopped so a later `specdev goal` resumes the same work.
- On a normal end, clear both current pointers, set `stopped_at`, and leave `stop_reason=null`.
- On a stopped run, set `stopped_at`, persist a concrete `stop_reason`, update requirement blockers/next action, and preserve the current pointers.

The projection is optional until a goal preflight passes. Updating it does not introduce a new requirement lifecycle state.

## Whole-Requirement Preflight

Before activating or advancing any task, validate every required candidate. Preflight is all-or-nothing: if one candidate is not ready for autonomous completion, execute none.

Apply `SKILL.md` Proportionate Verification to the selected scope and `phase-test.md` to evidence reuse. Preflight checks readiness for that scope; it does not add generic test dimensions. Existing approved requirements still apply until explicitly revised through the normal workflow.

Require:

1. Project Guard and unambiguous requirement resolution pass.
2. The requirement split is current and explicitly approved.
3. Solution requiredness is current; a required solution is `ready`, or the current assessment is `not_required`.
4. The split input fingerprint matches the current requirement, solution, resource, answer, and accepted-knowledge baseline.
5. Coverage is `PASS`, all required candidates are present, and the hard-dependency graph is acyclic.
6. Candidate scope, acceptance criteria, dependencies, solution decisions, and owned/consumed contracts are sufficient for autonomous execution.
7. No blocking requirement or candidate question remains.
8. Every required design/API resource is current and passes its implementation gate for every affected candidate, not merely its split gate.
9. Every visual candidate has current structured design coverage and an immutable baseline for each required screen/state/theme/viewport combination, with no unaccepted implementation limitation.
10. Every API-dependent candidate has authoritative method/path, authorization, request, success response, error behavior, and other implementation-critical contract fields.
11. Required repository commands, test strategy, build/runtime prerequisites, external services, credentials, and permissions are available or explicitly proven unnecessary.
12. Git is available, no conflict or unresolved index exists, and existing staged/unstaged/untracked changes are either absent or safely attributable to the one task being resumed. Any mixed or unrelated commit boundary blocks the goal.
13. No active source change, stale acceptance evidence, incompatible workspace state, or unresolved completed-task disposition is waiting for a user decision.

Persist preflight blockers in the requirement `blockers` and `next_action`. Do not create the goal projection or activate a task until the complete preflight passes.

Compute `goal.input_fingerprint` from:

- current requirement revision and approved split input fingerprint/revision;
- current solution input/semantic fingerprints or current `not_required` assessment;
- ordered candidate semantic fingerprints and hard dependencies;
- current semantic hashes and implementation-gate results of every required resource;
- resolved blocking answers and applicable accepted-knowledge revisions.

Before each candidate activation and before each task enters `implement`, revalidate the fingerprint and candidate-specific implementation gates. A source-only refresh with unchanged delivery semantics may refresh the fingerprint after normal validation. A semantic, boundary, approval, or implementation-readiness change stops goal execution and routes through the normal change workflow.

## Ordering and Resume

1. Topologically sort required candidates by hard dependencies.
2. Preserve the approved split order or candidate ID order as the deterministic tie-breaker.
3. Persist the resulting order before activating the first candidate.
4. Resolve an existing formal task by `status.json.origin.candidate_id`; never create a duplicate task for the same candidate.
5. Skip already completed candidates only after verifying their current review evidence and resolving any outstanding atomic commit as a commit or safe no-op.
6. Resume an in-progress current task from its earliest missing, stale, blocked, or insufficient phase.
7. Activate the next candidate through intake only after the prior task has an approving review and its atomic commit succeeds or is a verified no-op.

`specdev continue` never resumes a stopped goal implicitly. Require another explicit `specdev goal` request because autonomous multi-phase execution and bounded commit authority must be renewed by direct intent.

## Task Execution

For each candidate:

1. Set `current_candidate_id`; resolve or activate its formal task and set `current_task_id`.
2. Execute the normal phase references and gates through `review`.
3. Treat bugfix as conditional. A passing initial test proceeds directly to review.
4. When test fails, create or update stable defect records, execute bugfix, require retest, and repeat review only after current passing evidence exists.
5. When review identifies a code or behavior defect, record it as a stable defect, invalidate the prior review, route to the earliest affected task phase, then require current test and review evidence again.
6. If implementation or a fix changes shared architecture, ownership, data/state, contracts, delivery, or requirement verification, stop and route the parent solution/change workflow. Do not redesign the requirement silently inside goal execution.
7. After an approving review, run the normal commit workflow under the goal's bounded commit authority.
8. Advance the goal cursor only after the commit succeeds or the commit workflow proves there is no committable task change.

Every task phase executed by goal uses its original completion gate. Goal intent removes intermediate confirmations; it does not weaken evidence, visual, testing, review, security, or change-control requirements.

## Bugfix Budget

Count attempts per stable `(task_id, defect_id)` pair.

```text
test/review defect
  -> bugfix attempt 1 -> retest
  -> bugfix attempt 2 -> retest
  -> still unresolved -> stop goal
```

Rules:

- Increment `attempts` only after a real bugfix pass changes the implementation or produces a documented fix candidate and hands the task to retest.
- A failed reproduction, unavailable environment, repeated command with no new evidence, or no-op edit is not another bugfix attempt; it is a blocker and stops the goal.
- After the second failed retest of the same unresolved defect, perform no third autonomous fix.
- Do not evade the budget by allocating a new defect ID for the same symptom/root-cause scope.
- Remove a counter entry only after current retest evidence closes that defect. The durable defect history remains in `bug-list.md`.
- Reset or replace an exhausted budget only when explicit new user input or material new evidence changes the fix hypothesis or defect identity.

The budget applies to defects discovered during test or review. Product questions, missing resources, external access, environment failure, unsafe Git boundaries, Hook-dependent evidence gaps, and commit failures stop immediately rather than consuming bugfix attempts.

## Stop and Recovery

Stop the complete goal at the first unresolved blocker. Do not activate or advance a later candidate.

On stop:

1. Preserve every valid artifact, test result, defect record, code change, and task phase state.
2. Do not mark the current task completed or approve review without its original gate.
3. Do not commit an incomplete task.
4. Do not reset, stash, discard, or hide its work.
5. Keep the requirement in its actual existing state, normally `approved` before the first task or `delivering` after execution starts.
6. Update requirement blockers and next action, preserve goal pointers and counters, and record `stopped_at`/`stop_reason`.
7. Report the exact recovery action.

A later explicit `specdev goal` request:

1. reruns whole-requirement and current-task preflight;
2. verifies the stored goal fingerprint and ordered candidates against current inputs;
3. resumes the same current task from durable task state;
4. retests user-supplied or externally produced fixes before further bugfix work;
5. clears `stopped_at`/`stop_reason` only when execution actually resumes.

## Acceptance and Final Commit

After every required candidate resolves to a completed formal task with current approving review evidence and an atomic commit or verified commit no-op:

1. clear the current candidate/task pointers;
2. run normal requirement acceptance against the current solution, split, tasks, resources, and end-to-end evidence;
3. stop on blocked, partial, or failed acceptance; do not create or activate an unapproved change task automatically;
4. when acceptance passes, let the normal workflow mark the requirement completed;
5. run one residual requirement-level commit for remaining integration, acceptance, or requirement artifacts when the boundary is atomic and non-empty;
6. stop on a residual commit failure without changing the already valid acceptance conclusion;
7. on success or no-op, set `stopped_at`, keep `stop_reason=null`, and set the normal next action to optional reflection.

Goal completion does not make reflection mandatory and never authorizes Git push.

## Skill Hooks

Goal itself is a meta operation and exposes no new Hook operation. Freeze the Hook configuration once per explicit goal execution pass. Every supported requirement/task operation actually executed inside the goal runs its own `prepare`, `contribute`, `validate`, and `notify` lifecycle around the original operation. Commit remains outside Hook execution.

## Completion Report

Report:

1. requirement and frozen goal fingerprint;
2. ordered candidates and current cursor;
3. tasks completed during this pass;
4. test/review/bugfix outcomes and remaining attempt counts;
5. task commits or verified no-ops, resolved from Git;
6. acceptance and residual commit result when reached;
7. stopped reason and exact recovery action, or successful completion and optional reflection.
