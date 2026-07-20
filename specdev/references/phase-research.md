# Phase: Research

## Purpose

Establish the current engineering reality, affected scope, dependencies, and risks before choosing a technical solution.

## Inputs

Read:

- `task.md`
- `source-spec.md` for requirement-scoped provenance when needed
- `.specdev/PROJECT.md`
- relevant current project code, tests, configuration, and documentation
- relevant parent design or API resources
- relevant requirement-solution decisions referenced by `task.md`
- for visual tasks, the current design contract, tokens, assets, coverage, baselines, and traceability named by `task.md`
- relevant accepted knowledge entries, treating them as advisory until verified
- existing `research.md` when revising

Follow the project's repository discovery and tooling rules. Current code and authoritative task inputs take precedence over stale summaries or reflections.

## Outputs

Required:

- create or update `research.md`
- update `status.json`

## Process

1. Restate the research questions implied by the task.
2. Inspect the existing architecture and behavior relevant to the task.
3. Identify affected modules, interfaces, data flows, state transitions, tests, and operational concerns.
4. Trace important dependencies and reuse opportunities.
5. Validate referenced API and design assumptions against available resources.
6. Verify referenced requirement-solution decisions against the task-local code reality; do not silently replace a cross-task decision inside `research.md`.
7. Record evidence, unknowns, constraints, and technical risks.
8. Distinguish confirmed project facts from inference and assumptions.
9. For visual tasks, map design components, variants, tokens, typography, and assets to existing project components/design-system capabilities; identify missing fonts/assets, incompatible layout constraints, and reusable primitives.
10. Produce a conclusion that is specific enough to support planning.

Research should explain what exists and what constrains the solution. It should not prematurely commit to an implementation design.

If current code contradicts a requirement-level decision, block dependent planning, report the evidence, and route the parent solution through change analysis. A task may refine a decision locally but may not silently redefine shared ownership, data, state, or contracts.

## Completion Criteria

Research is complete when:

- relevant current behavior is understood
- impacted areas and dependencies are identified
- major unknowns and risks are documented
- important claims are grounded in project or source evidence
- referenced solution decisions are verified or an explicit parent-solution blocker is recorded
- the remaining uncertainty does not prevent a responsible technical plan
- visual research explains which design primitives can be reused, which require new implementation, and which fidelity risks remain

If a product decision, unavailable dependency, or missing source prevents planning, record the blocker rather than manufacturing a conclusion.

## State Transition

On success:

- mark research completed and current
- set the next phase to `plan`
- when no explicit later target exists, wait for confirmation

When revising existing research:

- preserve still-valid findings
- identify which plan, todo, implementation, test, and review artifacts became stale
- start reflow when downstream decisions are affected

## Output Summary

Report:

- key findings and evidence
- impacted modules and contracts
- risks and unknowns
- next phase: plan
