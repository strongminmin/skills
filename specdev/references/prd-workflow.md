# PRD and Requirement Intake

## Purpose

Create a traceable requirement from Cooper or manual source material while keeping immutable source facts separate from normalized analysis.

## Supported Inputs

- `cooper`: a user-provided Cooper knowledge-base page link or explicit resource/share ID.
- `manual`: text, attachments, or local requirement files explicitly supplied by the user.

Do not invent a third discovery source or search for related documents automatically.

## Cooper Contract

Before reading:

1. Re-check that the Cooper read capability is callable.
2. Extract the knowledge-page resource/share ID from the provided link.
3. Read only the user-specified knowledge page using `Cooper.readContent`, with knowledge-page `appId=4`.
4. Do not call Cooper search, recent resources, directory browsing, ordinary document reads, creation, or modification capabilities.

Stop and report the exact blocker when:

- the link cannot produce a usable resource/share ID;
- Cooper is unavailable or unauthorized;
- the page does not exist or is inaccessible;
- the returned body is empty or incomplete.

Never infer the PRD body from its URL, title, old chat context, or related documents after a read failure.

## Persistence

On the first usable source, lazily create the requirement directory, allocate the requirement ID, and initialize a schema-valid `status.json` with title, lifecycle/gates, resource IDs, solution `unassessed`, split `not_started`, empty blockers, next action, acceptance `not_started`, and reflection `not_started`.

For each source revision:

```text
sources/
  manifest.json
  SRC-001-r1.raw.md
  SRC-001-r2.raw.md
```

Record:

- source ID and mode;
- sanitized original link or attachment name;
- external resource/share ID;
- title and available section headings;
- complete range read;
- acquisition timestamp;
- content hash and revision;
- limitations and failures.

Raw snapshots are append-only. Never silently replace revision 1 with revision 2.

## Manual Sources

- Treat user-provided material as authoritative within its stated scope.
- Preserve existing requirement/section IDs.
- Generate stable `SRC-001`, `SRC-002`, ... IDs for unnumbered atomic requirements.
- Register multiple materials separately so their facts do not become indistinguishable.
- When the user supplies only a delta such as “新增强制确认步骤”, allocate a separate manual source ID and persist it as a scoped amendment; never label it a complete replacement snapshot.
- An amendment manifest records at least `snapshot_kind: amendment`, `base_source_id`, `base_revision`, and `affected_sections`. It may amend several sources only when every baseline is explicit.
- A later complete document may supersede or consolidate an amendment only after equivalence and coverage are verified.

## Failed Acquisition Identity

- If Cooper fails before any usable content exists and no requirement has been created, do not allocate an empty requirement or source revision solely for the unreadable link. Update the safe capability diagnostic and report the blocker.
- If a target requirement already exists, append a sanitized failed-attempt event and set the PRD gate to `blocked` or `failed` as appropriate; do not create a content revision.
- Content later pasted by the user is a manual source. Treat it as the same logical source as a Cooper document only when the user or evidence establishes equivalence; otherwise keep separate source IDs.

## Normalized `requirement.md`

After reading every available registered source, produce or update:

```markdown
# <Requirement title>

## Source Inventory
## Product Goal and Success Signals
## Users and Stakeholders
## End-to-End Flow
## Functional Requirements
## Business Rules and State Transitions
## Pages, Modules, and Shared Components
## Backend Interfaces and Other System Boundaries
## Permissions and Cross-Cutting Requirements
## Non-Functional Requirements
## Explicit Non-Goals
## Facts
## Inferences
## Assumptions
## Conflicts and Open Questions
## Revision History
```

Do not start task decomposition before this current complete view exists.

## Update Semantics

When a PRD/source is updated:

1. Capture and sanitize the acquisition in a staging area.
2. Compare its canonical content hash with the active source.
3. If identical, report a no-op refresh without a content revision.
4. If changed, save a new raw revision and compare semantic content.
5. Increment the source revision whenever canonical source content changes; increment the requirement entity/normalized revision only when requirement meaning changes.
6. Update `requirement.md` incrementally and preserve revision history.
7. Route semantic deltas to `change-propagation.md`, assessing whether solution requiredness or decisions became unassessed/stale before split/task impact.
8. Do not overwrite active task specifications directly.

## Completion Gate

PRD intake is ready when:

- all explicitly supplied materials were read or their limitations were disclosed;
- raw sources and provenance are persisted;
- the normalized requirement is complete enough for resource/readiness analysis;
- facts, inferences, assumptions, conflicts, and questions remain distinguishable;
- requirement status and next action are updated.
