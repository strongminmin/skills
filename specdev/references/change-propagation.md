# Cross-Layer Change Propagation

## Purpose

Synchronize PRD, design, API, question, accepted-knowledge, or requirement-solution updates with split candidates and formal tasks without overwriting history or rerunning unrelated work.

## Required Traceability

Every formal task stores its input baseline:

```json
{
  "requirement_revision": 3,
  "solution_revision": 2,
  "solution_fingerprint": "sha256:<hash>",
  "split_revision": 2,
  "resources": {
    "DESIGN-001": 4,
    "API-003": 1
  },
  "knowledge": ["KNOWLEDGE-007@2"]
}
```

The coverage/traceability map connects source atoms, resource sections, and stable solution decision IDs to candidate/formal task IDs and task dependencies.

## Update Process

1. Acquire into a safe staging area and compute the canonical content hash.
2. If content and interpretation are identical, report a no-op refresh without allocating a content revision or invalidating work; route an explicit normalization correction through the resource revision rule.
3. If content changed, persist a new immutable source/resource revision and compute the semantic delta.
4. If delivery semantics are unchanged, record the source revision as a semantic refresh and stop downstream propagation.
5. If delivery semantics changed, create one `changes/CHANGE-xxx.md` containing machine-readable frontmatter plus source difference, impact, decision, and synchronization result sections.
6. Assess whether solution requiredness or any stable solution decision became unassessed/stale; refresh it before final split/task routing.
7. Find directly affected tasks through source/resource/solution traceability.
8. Propagate through hard task dependencies where the contract/value is downstream-relevant.
9. Decide whether solution meaning, task boundaries, candidate semantics, dependencies, or coverage changed; mark split stale only when needed.
10. Determine the earliest invalid phase per task.
11. Present the impact before mutating active implementation or completed delivery state.
12. Reflow approved affected tasks to their prior highest meaningful phase.
13. Mark the requirement acceptance projection stale when delivered behavior or current-version evidence may have changed.

If the requirement has a persisted goal cursor, compare its frozen fingerprint after solution/split/task impact is known. A semantic, boundary, approval, dependency, or implementation-readiness change stops current goal execution and preserves its current candidate/task pointers. A source-only refresh with unchanged delivery semantics may refresh the goal fingerprint after all goal preflight gates still pass. Never let a goal continue against a stale approved split or stale implementation resource.

An upstream update request authorizes acquisition, normalization, and impact analysis, but not active-code mutation, completed-task reopening, or deviation acceptance. After the user explicitly approves the proposed task actions, that approved reflow acts as an explicit execution target and may restore each affected task to its prior highest meaningful phase. The ordinary “one next phase” default does not truncate an approved reflow.

## Earliest Invalid Phase

| Change | Earliest phase or action |
| --- | --- |
| Product goal, scope, role, business rule, acceptance | `intake` |
| New/removed page, endpoint, component, or task boundary | re-run `split` |
| Page structure or interaction changes product behavior | `intake` or `plan` |
| Visual token/style-only change | `plan` or `implement` |
| API path/method/request/response/auth/error contract | `plan` |
| API change alters business behavior or acceptance | `intake` |
| New implementation constraint or project fact | `research` or `plan` |
| Solution architecture, data, state, or integration contract | `plan` |
| Solution ownership, logical boundary, or dependency topology | re-run `split` |
| Solution verification strategy only | `test` |
| Test evidence/case change only | `test` |
| Hash/content unchanged | no reflow |

Choose the earliest phase whose conclusion is no longer valid. Do not always restart from intake.

## Behavior by Task State

- **Unstarted candidate**: regenerate/diff safely while preserving stable IDs where boundaries remain.
- **Intake/research/plan/todo**: revise incrementally and reflow to the prior highest meaningful phase.
- **Implement**: preserve current code, update task/plan/todo and show the implementation delta before applying code changes.
- **Test/review**: mark affected evidence stale; revise implementation if needed and retest before review.
- **Completed**: require the user to reopen, create a change task, or accept a documented deviation. Prefer a change task when historical delivery should remain immutable.

Never delete or silently rewrite an activated/completed task because a new split no longer contains it. Mark it `superseded` with the replacing task/change reference.

Use the Completed branch only when `workflow_state=completed` and the current `review-notes.md` conclusion is `approved` or a valid `approved_with_followups`. Otherwise use the task's actual test/review branch. If workflow state and review evidence conflict, route to repair and do not infer completion.

## Impact Scope

- Block only affected tasks unless a global constraint invalidates the requirement.
- Preserve unaffected parallel tasks.
- A local open question blocks only declared task IDs.
- A changed shared contract may affect indirect dependents; explain the propagation edge.

## Change Record State

Use:

```text
analyzing -> needs_decision -> approved -> reflowing -> synchronized
                              \-> rejected_or_deferred
```

`CHANGE-xxx.md` frontmatter records old/new source/resource/solution revisions, changed solution decision IDs, change classification, split impact, affected tasks, earliest invalid phases, proposed actions, decision state, and acceptance impact. Its body explains the semantic difference, decision, and synchronization evidence.

## Completion Gate

A change is synchronized only when:

- current source/resource revisions are persisted;
- split state matches actual boundary/coverage validity;
- every approved affected task has a current baseline or explicit disposition;
- stale tests/reviews were re-executed or explicitly deferred;
- requirement acceptance is current or correctly marked stale;
- the decision and evidence are recorded.

## Split Approval During Change

- If only source pointers, formatting, or coverage metadata changed and every canonical candidate fingerprint in requirement `status.json.split` is unchanged, a new split revision may inherit approval; record the prior approved revision.
- If candidate scope, acceptance, dependency, requiredness, or semantics changed, the refreshed split needs approval.
- The same explicit impact decision may approve the refreshed split and task reflow when the preview clearly includes both.
- A boundary/topology change always requires renewed split approval.
