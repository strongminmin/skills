# Formal Task Artifact Rules

## General Rules

1. Read existing task artifacts before creating or updating them.
2. Prefer incremental updates over duplicate files or full rewrites.
3. Preserve valid history; never silently delete an earlier conclusion.
4. Mark invalidated content as obsolete or superseded when retaining it aids traceability.
5. Add a concise revision entry when a change materially affects meaning or downstream work.
6. Keep artifacts structured, high-density, and useful for execution.
7. Distinguish source facts, project evidence, assumptions, decisions, and unresolved questions.
8. Do not claim execution, testing, or approval evidence that did not occur.
9. Write phase artifacts successfully before finalizing the matching state transition.
10. Chat messages and sub-agent output are advisory until incorporated into durable artifacts by the coordinating agent.
11. Skill Hook output is also a candidate contribution. Only the coordinating agent may accept it into a formal artifact, apply the original gate, or advance owning state.

## Skill Hook Contributions

- Use `extension-hooks.md` for invocation, permissions, return normalization, and warning behavior.
- Do not create one artifact per Hook or Skill. Merge accepted content into the artifact already owned by the current operation.
- Preserve evidence labels and source boundaries when merging; a Hook summary is not proof by itself.
- Hook warnings stay in the operation completion report unless they reveal a real limitation that belongs in an existing artifact section.
- `notify` runs after durable artifact/state writes and cannot revise them. A proposed follow-up remains advisory until the user or core workflow authorizes it.

## Source and Current Requirement

For requirement-origin tasks:

- `status.json.origin` records the parent requirement/candidate, immutable source reference, and activation fingerprint.
- `source-spec.md` preserves the approved split-task snapshot only when the candidate store cannot provide an immutable addressable revision.
- `task.md` represents the current accepted task requirement after explicit revisions.
- `task.md` records the requirement-solution revision/fingerprint, decision IDs implemented, contracts owned/consumed, and cross-cutting decisions when a solution exists.
- When `source-spec.md` exists, do not edit it to make later reality appear to have been part of the original input.
- Keep `status.json.origin` authoritative for parent/candidate linkage and the activation baseline.
- If the parent requirement changes, update `task.md` and use reflow rules; do not silently replace the source snapshot.

For standalone tasks, `status.json.origin.kind` is `standalone` and `task.md` is the current authoritative intake artifact. Do not create `origin.json` or `source-spec.md`.

## Section Applicability

Keep required artifact files and their state contracts. Scale their contents to the task: retain the scope, decisions, acceptance/verification mapping, evidence, conclusion, and meaningful revision history needed to resume work. For small local changes, use short bullets, omit unrelated headings or explain non-applicability in one line, and reference current upstream material instead of copying it. An empty defect set may be recorded as “No defects found in the executed scope” in `bug-list.md` without empty severity/root-cause tables.

The section lists below identify information to cover when applicable, not a quota of analysis or tests. Do not invent edge/failure cases, alternatives, migrations, or visual work to fill headings. Preserve unknowns that materially affect implementation or verification.

## Artifact Sections

### `task.md`

- Identity and Origin
- Background
- Goal
- Scope
- Non-goals
- Acceptance Criteria
- Constraints and Dependencies
- Solution Traceability (requirement-origin tasks with a solution)
- Assumptions / Open Questions
- Revision History

### `research.md`

- Research Scope
- Current Project Context
- Relevant Modules / Files
- Existing Behavior
- Constraints and Dependencies
- Risks / Unknowns
- Evidence and Assumptions
- Research Conclusion
- Revision History

### `plan.md`

- Problem Summary
- Proposed Solution
- Requirement Solution Alignment (requirement-origin tasks with a solution)
- Design Details and Flows
- Interface / Data / State Contracts
- Impacted Modules
- Alternatives and Trade-offs
- Risks and Fallbacks
- Verification Strategy
- Testing Focus
- Revision History

### `todo.md`

- Work Items with Stable IDs
- Dependencies / Ordering
- Acceptance and Verification Mapping
- Item Statuses
- Status Summary
- Revision History

### `implementation-log.md`

- Summary of Changes
- Work Items Addressed
- Files / Modules Touched
- Commands Run
- Verification Results
- Deviations from Plan
- Remaining Work / Notes
- Revision Entries

### `test-cases.md`

- Test Scope
- Preconditions / Environment
- Functional Cases
- Edge Cases
- Failure / Exception Cases
- Regression Focus
- Traceability to Acceptance Criteria
- Revision History

### `test-report.md`

- Tested Version / Input Fingerprint
- Test Environment
- Executed Cases
- Pass / Fail / Not-run Summary
- Evidence
- Defects Found
- Limitations
- Conclusion
- Retest History

### `bug-list.md`

- Bug Records with Stable IDs
- Severity Summary
- Status Summary
- Root Cause and Fix Summary
- Retest Evidence

Each defect should record severity, current status, affected scope, reproduction or evidence, root cause when known, fix reference, and retest result.

### `review-notes.md`

- Review Scope and Version
- Requirement / Plan Consistency
- Test and Defect Gate Check
- Design and Code Quality Notes
- Risks / Follow-ups
- Review Conclusion
- Revision History

## Evidence Strength

Label verification honestly:

- `executed`: a command, automated test, or direct observation was actually performed
- `manual`: a person must or did perform the described check
- `simulated`: reasoning was used because execution was unavailable
- `not_run`: no verification occurred

Simulated reasoning is useful evidence but must not be reported as an executed passing test. A partial or simulated-only report does not satisfy the review gate unless the task explicitly accepts that limitation and records the risk.

## Status Synchronization

`status.json` is the machine-readable current snapshot; Markdown artifacts contain the durable reasoning and evidence behind it.

- Do not mark a phase completed solely because its expected file exists.
- Do not leave a phase completed when its required artifact or evidence is stale.
- Do not maintain contradictory completion facts in multiple writable fields.
- When a write fails, leave the phase incomplete or blocked and record the recovery action.

Do not append a second transition log. Preserve meaningful history in artifact revision sections and version control; `status.json` remains authoritative for routing.

## Brevity Rule

Prefer structured bullets, tables, and concrete evidence over long narrative prose. Brevity must not remove decisions, risks, acceptance traceability, or the information needed to continue the task from disk.
