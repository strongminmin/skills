# Phase: Plan

## Purpose

Define a concrete technical solution that satisfies the accepted task requirement and is grounded in current project research.

## Inputs

Read:

- `task.md`
- `research.md`
- every requirement-solution decision owned or consumed by the task
- applicable design and API resources
- for visual tasks, the referenced current design manifest, contract, tokens, assets, visual baselines, coverage, and traceability
- existing `plan.md` and revision history when updating

Do not plan against a stale or insufficient research artifact. Heal prerequisites first.

## Outputs

Required:

- create or update `plan.md`
- update `status.json`

## Process

1. Restate the engineering problem and constraints.
2. Define the proposed architecture and implementation approach.
3. Map the task approach to referenced solution decision IDs, owned/consumed contracts, and cross-cutting constraints.
4. Describe relevant control flow, data flow, state, interfaces, and error behavior.
5. Explain important decisions, alternatives, and trade-offs.
6. Identify impacted modules and compatibility concerns.
7. Define fallback, migration, rollout, or recovery behavior when relevant.
8. Map the solution to acceptance criteria.
9. For visual tasks, map stable design screen/region/component/state IDs to implementation modules and describe only the applicable layout, responsive, typography, token, asset, interaction, motion, and accessibility handling within the selected scope.
10. For visual tasks, define the exact baseline viewports/themes/states to render and how structural, pixel, or perceptual differences will be evaluated.
11. Define self-verification and formal testing focus using `SKILL.md` Proportionate Verification. Record the required checks and rationale, representative environments/combinations, reusable evidence, and significant exclusions with reasons in the existing Verification Strategy / Testing Focus sections. Keep optional exploration separate; do not add cases solely to fill a checklist.
12. Record material revisions without erasing the previous rationale.

The plan should describe engineering intent and contracts. It should not degrade into a filename-only todo list.

Do not silently contradict `solution.md`. If a local discovery changes shared architecture, ownership, data/state, contract, rollout, or verification strategy, pause dependent planning and update the requirement solution/change record first. Record scoped task-only refinements as refinements, not replacement solution decisions.

## Completion Criteria

Plan is complete when:

- the implementation strategy is concrete and internally consistent
- major contracts, flows, and design decisions are documented
- every referenced requirement-solution decision is implemented, consumed, refined, or explicitly escalated
- impacted areas and risks are addressed
- acceptance criteria are covered by the solution
- verification and testing focus are defined
- no unresolved blocker makes the approach speculative or unsafe to execute
- visual plans retain current design revision/baseline references and cover every required visual dimension without replacing the contract with prose

## State Transition

On success:

- mark plan completed and current
- set the next phase to `todo`
- when no explicit later target exists, wait for confirmation

When revising a progressed task:

- preserve the original meaningful phase as the reflow target
- mark affected todo, implementation, test, and review evidence stale
- propagate only through genuinely affected work, recording the impact decision

## Output Summary

Report:

- selected solution
- main decisions and trade-offs
- impacted modules and contracts
- verification focus
- next phase: todo
