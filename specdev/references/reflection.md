# Reflection and Knowledge

## Purpose

Review the delivery process and extract reusable candidate knowledge without turning one agent’s retrospective into automatic project truth.

## Scope

Support:

- requirement reflection after acceptance/completion;
- standalone task reflection after task review;
- partial/interim reflection when explicitly requested before completion.

Mark interim conclusions clearly and do not promote them automatically.

For requirement reflection, read the current solution decisions, task-level deviations, change records, and acceptance findings. Distinguish a reusable architecture lesson from a one-off requirement decision.

Update the owning requirement/task reflection projection after the reflection artifact succeeds. Reflection state is independent from delivery lifecycle and development phases.

## Reflection Output

Write `.specdev/knowledge/reflections/<REQ-or-TASK-ID>.md` with:

```markdown
# Reflection

## Scope and Delivery Result
## What Went Well
## What Caused Rework or Delay
## Requirement / Design / API Quality Findings
## Architecture and Implementation Findings
## Test and Defect Findings
## Process and Tooling Findings
## Candidate Reusable Knowledge
## Items That Are Context-Specific
## Evidence
## Follow-Ups
```

## Candidate Knowledge

Extract atomic candidates with:

- stable knowledge ID;
- category: project convention, architecture decision, pattern, pitfall, test method, tool guidance;
- applies-to modules/technologies/scenarios;
- source requirement/task/change IDs;
- evidence and counterexamples;
- confidence;
- status: `candidate | accepted | deprecated`;
- created/last-verified timestamps;
- `superseded_by` when replaced.

Store each reusable item once under `.specdev/knowledge/entries/<KNOWLEDGE-ID>.md`. Use frontmatter for stable ID, category, applicability, source IDs, confidence, status, timestamps, and `superseded_by`; keep evidence and counterexamples in the body.

## Promotion

Default knowledge-entry status is `candidate`. Promote the same file in place to `accepted` only when:

- the user explicitly approves it; or
- multiple independent delivery records and direct project evidence support it, and the workflow clearly records the decision.

Never copy an entry between status-specific directories or maintain a separate knowledge index. Never promote temporary product requirements, unverified guesses, credentials, personal data, or one-off workarounds as reusable project knowledge.

## Reuse

For a new requirement/task:

1. Match accepted knowledge by module, stack, scenario, and explicit applicability.
2. Load only the relevant subset.
3. Record used knowledge IDs and revisions in the task/requirement input baseline.
4. Treat knowledge as engineering context, never as authority that overrides the current PRD or current code evidence.
5. Mark a knowledge entry stale/deprecated when current project evidence contradicts it.

Do not read every historical reflection into every new request.
